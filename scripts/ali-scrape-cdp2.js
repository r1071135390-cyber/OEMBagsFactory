// Scrape Alibaba product detail pages by attaching to an ALREADY RUNNING
// Chrome instance (the user's own browser session, which is not challenged by
// Alibaba's bot filter).
//
// Why attach instead of spawning: a freshly spawned Chrome profile gets
// slider-CAPTCHA'd within minutes of hammering the site. The long-lived
// profile keeps a warm, trusted session.
//
// Only new tabs are opened; the user's existing tabs are never touched.
//
// Usage: node scripts/ali-scrape-cdp2.js [port] [concurrency] [limit]
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = Number(process.argv[2] || 9333);
const CONCURRENCY = Number(process.argv[3] || 4);
const LIMIT = Number(process.argv[4] || 0);
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data", "ali-group-products.json");
const OUTDIR = path.join(ROOT, "data", "ali-cdp");
const LOG = path.join(ROOT, "data", "ali-cdp.log");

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
  if (descRoot) {
    descRoot.querySelectorAll("img").forEach(i => { if (i.src && !descImgs.includes(i.src)) descImgs.push(i.src); });
  }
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
    captcha: /drag the slider|verify to ensure normal access|captcha/i.test(body),
  };
})()`;

async function scrapeOne(cdp, url, outFile) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await cdp.send("Page.navigate", { url });
    } catch (e) {
      await sleep(1200);
      continue;
    }
    await sleep(2600);
    // Lazy-loaded description images only appear once the page is scrolled.
    try {
      await cdp.send("Runtime.evaluate", {
        expression:
          "window.scrollTo(0, document.body.scrollHeight);" +
          "document.querySelectorAll('[data-module-name=\"module_description\"] img').length",
        returnByValue: true,
      });
    } catch (e) {}
    await sleep(1800);

    let res;
    try {
      res = await cdp.send("Runtime.evaluate", { expression: EXTRACT, returnByValue: true });
    } catch (e) {
      await sleep(1200);
      continue;
    }
    if (res.exceptionDetails) {
      await sleep(1200);
      continue;
    }
    let data = res.result ? res.result.value : null;
    if (typeof data === "string") data = JSON.parse(data);
    if (!data) continue;
    if (data.captcha) {
      // Drop this tab, let the worker pick up a fresh one later.
      return false;
    }
    if (data.title && data.attributes && Object.keys(data.attributes).length > 0) {
      fs.writeFileSync(outFile, JSON.stringify(data), "utf8");
      return true;
    }
    await sleep(1500);
  }
  return false;
}

async function main() {
  if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true });

  let up = false;
  for (let i = 0; i < 20; i++) {
    try { await httpJson("/json/version"); up = true; break; } catch (e) { await sleep(400); }
  }
  if (!up) { console.error("chrome not listening on " + PORT); process.exit(1); }
  console.log("attached to chrome on " + PORT);

  const items = JSON.parse(fs.readFileSync(SRC, "utf8"));
  const list = Object.entries(items).map(([pid, it]) => {
    let url = it.url || "";
    if (url.startsWith("//")) url = "https:" + url;
    return [pid, url + "?language=en"];
  }).filter(([pid]) => {
    const f = path.join(OUTDIR, pid + ".json");
    if (!(fs.existsSync(f) && fs.statSync(f).size > 500)) return true;
    try {
      const d = JSON.parse(fs.readFileSync(f, "utf8"));
      // Re-scrape captures that came back in Chinese.
      return Object.keys(d.attributes || {}).some(k => /[一-鿿]/.test(k));
    } catch (e) { return true; }
  });
  const todo = LIMIT ? list.slice(0, LIMIT) : list;
  console.log("todo", todo.length, "concurrency", CONCURRENCY);

  let cursor = 0;
  let ok = 0, bad = 0;
  const total = todo.length;

  async function runWorker() {
    let target = null;
    let cdp = null;
    const openWorker = async () => {
      if (cdp) { cdp.close(); cdp = null; }
      target = await newTab();
      cdp = new CDP(target.webSocketDebuggerUrl);
      await cdp.ready;
      await cdp.send("Page.enable");
      await cdp.send("Runtime.enable");
      await cdp.send("Network.enable");
      await cdp.send("Network.setExtraHTTPHeaders", {
        headers: { "Accept-Language": "en-US,en;q=0.9" },
      });
      await cdp.send("Emulation.setLocaleOverride", { locale: "en-US" });
    };
    await openWorker();

    while (true) {
      const idx = cursor++;
      if (idx >= todo.length) break;
      const [pid, url] = todo[idx];
      const out = path.join(OUTDIR, pid + ".json");
      const t0 = Date.now();
      let good = false;
      try {
        good = await scrapeOne(cdp, url, out);
      } catch (e) {
        console.error("scrape error", pid, e.message);
      }
      if (good) ok++; else bad++;
      fs.appendFileSync(
        LOG,
        `${good ? "OK " : "BAD"} ${pid} ${Date.now() - t0}ms ${url}\n`,
      );
      const n = ok + bad;
      if (n % 25 === 0 || !good) {
        console.log(
          `${n}/${total} ok=${ok} bad=${bad} ${good ? "OK " : "BAD"} ${pid} ${Date.now() - t0}ms`,
        );
      }
      // A challenged tab stays challenged; recycle it before the next product.
      if (!good) {
        try { await cdp.send("Page.navigate", { url: "about:blank" }); } catch (e) {}
        await sleep(1500);
        try { await openWorker(); } catch (e) {}
      }
    }
    if (cdp) cdp.close();
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, runWorker));
  console.log("DONE ok=" + ok + " bad=" + bad);
}

main().catch(e => { console.error(e); process.exit(1); });
