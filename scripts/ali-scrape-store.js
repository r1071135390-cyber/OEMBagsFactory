// Scrape Alibaba store product detail pages.
//
// Alibaba's bot filter blocks a cold navigation straight to
// www.alibaba.com/product-detail/... (slider CAPTCHA). A navigation that
// originates from the store's own listing page is accepted, and once the
// session is "warm" further in-site navigations are accepted too.
//
// So each worker tab:
//   1. opens the store group listing page for a product group (warm-up)
//   2. then enters each product detail page of that group from inside the
//      page's own context (in-page location.href), which is accepted
//   3. scrolls so lazy-loaded description images appear
//   4. writes data/ali-cdp/<productId>.json
//
// Use the Chrome instance that runs with --lang=en-US, otherwise the detail
// pages come back in Chinese.
//
// Usage: node scripts/ali-scrape-store.js [port] [concurrency] [limit]
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = Number(process.argv[2] || 9334);
const CONCURRENCY = Number(process.argv[3] || 3);
const LIMIT = Number(process.argv[4] || 0);
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data", "ali-group-products.json");
const OUTDIR = path.join(ROOT, "data", "ali-cdp");
const LOG = path.join(ROOT, "data", "ali-cdp.log");

const STORE_GROUP = {
  968146390: "Insulated_cooler_bag",
  968477080: "Paper_shopping_bag",
  968505871: "Non_woven_bag",
  968515445: "Canvas_cotton_tote_bag",
  968770071: "Dress_Suit_cover_bag",
  968794035: "Shopping_bag",
  969293591: "Foldable_shopping_bag",
  969307993: "Mesh_shopping_bag",
  969749187: "Backpack",
  969777945: "Drawstring_bag",
  969792352: "Makeup_cosmetic_bag",
  970920395: "PVC_shopping_bag",
  974035602: "Crossbody_bag_sling_bag",
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function httpJson(p, method = "GET") {
  const res = await fetch(`http://127.0.0.1:${PORT}${p}`, { method });
  return res.json();
}

async function newTab() {
  try {
    return await httpJson("/json/new?about:blank", "PUT");
  } catch (e) {
    return await httpJson("/json/new?about:blank");
  }
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl, { maxPayload: 256 * 1024 * 1024 });
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.on("open", res);
      this.ws.on("error", rej);
    });
    this.ws.on("message", (raw) => {
      const msg = JSON.parse(raw.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error("timeout " + method));
        }
      }, 30000);
    });
  }
  close() { try { this.ws.close(); } catch (e) {} }
}

const EXTRACT = `(() => {
  const t = s => (s || "").replace(/\\s+/g, " ").trim();
  const gal = [...document.querySelectorAll('[data-testid="main-image-thumbnail"]')]
    .map(e => (e.style.backgroundImage.match(/url\\(["']?([^"')]+)/) || [])[1])
    .filter(Boolean).map(u => u.startsWith("//") ? "https:" + u : u);
  const names = [...document.querySelectorAll('[data-testid="module-attribute-name-text"]')].map(e => t(e.textContent));
  const vals  = [...document.querySelectorAll('[data-testid="module-attribute-value-text"]')].map(e => t(e.textContent));
  const attrs = {};
  names.forEach((n, i) => { if (n && !(n in attrs)) attrs[n] = vals[i] || ""; });
  const descImgs = [];
  const descRoot = document.querySelector('[data-module-name="module_description"], [data-module-name="module_structure_description"]');
  if (descRoot) descRoot.querySelectorAll("img").forEach(i => { if (i.src && !descImgs.includes(i.src)) descImgs.push(i.src); });
  const allImgs = [...document.querySelectorAll("img")].map(i => i.src)
    .filter(s => /alicdn\\.com\\/(kf|imgextra)\\/H[0-9a-zA-Z]+\\.(jpg|png|jpeg|webp)/.test(s));
  const bullets = [];
  const pd = document.querySelector('[data-module-name="module_description"]');
  if (pd) {
    pd.querySelectorAll("p, li").forEach(e => {
      const s = t(e.textContent);
      if (s.length > 25 && !bullets.includes(s)) bullets.push(s);
    });
  }
  const body = t(document.body.innerText);
  return {
    title: t((document.querySelector("h1") || {}).innerText),
    gallery: [...new Set(gal)],
    attributes: attrs,
    detailImages: descImgs,
    allImages: [...new Set(allImgs)],
    bullets: bullets.slice(0, 30),
    bodyText: body.slice(0, 8000),
    captcha: /drag the slider|verify to ensure normal access/i.test(body),
  };
})()`;

const HAS_CJK = /[\u4e00-\u9fff]/;

async function readBody(cdp) {
  const res = await cdp.send("Runtime.evaluate", { expression: EXTRACT, returnByValue: true });
  if (res.exceptionDetails) return null;
  let data = res.result ? res.result.value : null;
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch (e) { return null; }
  }
  return data;
}

/** Open the store group listing page so the session becomes trusted. */
async function warmUp(cdp, groupId) {
  const group = STORE_GROUP[groupId];
  const warm = group
    ? `https://xmyahongda.en.alibaba.com/productgrouplist-${groupId}/${group}.html`
    : "https://xmyahongda.en.alibaba.com/";
  await cdp.send("Page.navigate", { url: warm });
  await sleep(4600);
}

/** Enter the detail page from the current page's own context. */
async function enterDetail(cdp, url) {
  await cdp.send("Runtime.evaluate", {
    expression: `window.location.href = ${JSON.stringify(url)};`,
    returnByValue: true,
  });
  await sleep(4300);
}

async function scrollThrough(cdp) {
  for (let i = 0; i < 5; i++) {
    try {
      await cdp.send("Runtime.evaluate", { expression: "window.scrollBy(0, window.innerHeight)" });
    } catch (e) {}
    await sleep(620);
  }
  try {
    await cdp.send("Runtime.evaluate", { expression: "window.scrollTo(0, document.body.scrollHeight)" });
  } catch (e) {}
  await sleep(1400);
}

async function scrapeOne(cdp, url, groupId, outFile) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) await warmUp(cdp, groupId);
      await enterDetail(cdp, url);
    } catch (e) {
      await sleep(1500);
      continue;
    }
    await scrollThrough(cdp);

    const data = await readBody(cdp);
    if (!data || data.captcha) { await sleep(2000); continue; }
    if (!data.title || !Object.keys(data.attributes || {}).length) { await sleep(1500); continue; }
    // Chinese captures are useless for the English site; retry to get an English one.
    if (HAS_CJK.test(data.title) && attempt < 2) { await sleep(1200); continue; }
    fs.writeFileSync(outFile, JSON.stringify(data), "utf8");
    return true;
  }
  return false;
}

async function main() {
  if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true });

  let up = false;
  for (let i = 0; i < 20; i++) {
    try { await httpJson("/json/version"); up = true; break; } catch (e) { await sleep(400); }
  }
  if (!up) { console.error("no chrome on " + PORT); process.exit(1); }
  console.log("attached on " + PORT);

  const items = JSON.parse(fs.readFileSync(SRC, "utf8"));

  // Group the work so one warm-up serves a whole product group.
  const byGroup = new Map();
  const all = Object.entries(items).map(([pid, it]) => {
    let url = it.url || "";
    if (url.startsWith("//")) url = "https:" + url;
    return { pid, groupId: Number(it.groupId), url: url + "?language=en" };
  });
  for (const job of all) {
    const file = path.join(OUTDIR, job.pid + ".json");
    if (fs.existsSync(file) && fs.statSync(file).size > 500) {
      try {
        const d = JSON.parse(fs.readFileSync(file, "utf8"));
        const bad = d.captcha || !d.title || !Object.keys(d.attributes || {}).length;
        const cjk = Object.keys(d.attributes || {}).some((k) => HAS_CJK.test(k));
        const noDesc = !(d.detailImages || []).length;
        if (!bad && !cjk && !noDesc) continue;
      } catch (e) {}
    }
    if (!byGroup.has(job.groupId)) byGroup.set(job.groupId, []);
    byGroup.get(job.groupId).push(job);
  }

  const groups = [...byGroup.entries()];
  const pending = groups.reduce((n, [, v]) => n + v.length, 0);
  console.log("groups to work:", groups.length, "pending:", pending);
  if (LIMIT > 0) {
    // Cap the number of pending products so a trial run stays short.
    let budget = LIMIT;
    for (const entry of groups) {
      if (budget <= 0) {
        entry[1].length = 0;
        continue;
      }
      if (entry[1].length > budget) entry[1].length = budget;
      budget -= entry[1].length;
    }
    console.log("limit applied:", LIMIT);
  }

  let ok = 0, bad = 0;
  let groupCursor = 0;

  async function runWorker() {
    const target = await newTab();
    const cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Network.setExtraHTTPHeaders", {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    await cdp.send("Emulation.setLocaleOverride", { locale: "en-US" });

    while (true) {
      const gi = groupCursor++;
      if (gi >= groups.length) break;
      const [groupId, jobs] = groups[gi];
      try {
        await warmUp(cdp, groupId);
      } catch (e) {
        console.error("warmup failed", groupId, e.message);
      }
      for (const job of jobs) {
        const out = path.join(OUTDIR, job.pid + ".json");
        const t0 = Date.now();
        let good = false;
        try {
          good = await scrapeOne(cdp, job.url, groupId, out);
        } catch (e) {
          console.error("scrape error", job.pid, e.message);
        }
        if (good) ok++; else bad++;
        fs.appendFileSync(LOG, `${good ? "OK " : "BAD"} ${job.pid} ${Date.now() - t0}ms ${job.url}\n`);
        const n = ok + bad;
        if (n % 20 === 0 || !good) {
          console.log(`${n} ok=${ok} bad=${bad} ${good ? "OK " : "BAD"} ${job.pid} ${Date.now() - t0}ms`);
        }
      }
    }
    cdp.close();
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, runWorker));
  console.log("DONE ok=" + ok + " bad=" + bad);
}

main().catch(e => { console.error(e); process.exit(1); });
