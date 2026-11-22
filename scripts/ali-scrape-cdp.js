// Scrape Alibaba product detail pages via a local CDP-driven Chrome.
//
// Direct curl / Jina requests hit Alibaba's slider CAPTCHA; a real Chrome
// instance renders the SSR payload without it. The browser is forced to
// en-US and the page is scrolled so lazy-loaded description images appear.
// Each product is written to data/ali-cdp/<productId>.json.
//
// Several tabs are driven in parallel inside the same browser to keep the
// total wall-clock time reasonable.
//
// Usage: node scripts/ali-scrape-cdp.js [maxItems] [concurrency]
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9334;
const PROFILE = "C:\\Users\\Administrator\\.cache\\chrome-ali-profile-en";
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data", "ali-group-products.json");
const OUTDIR = path.join(ROOT, "data", "ali-cdp");
const LOG = path.join(ROOT, "data", "ali-cdp.log");

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function httpJson(p, method = "GET") {
  const res = await fetch(`http://127.0.0.1:${PORT}${p}`, { method });
  return res.json();
}

// Newer Chrome requires PUT for /json/new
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
      }, 120000);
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
    captcha: /drag the slider|verify to ensure normal access/i.test(body),
  };
})()`;

async function scrapeOne(cdp, url, outFile, tries = 4) {
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      await cdp.send("Page.navigate", { url });
    } catch (e) {
      await sleep(1500);
      continue;
    }
    await sleep(3200);
    // scroll to the bottom so lazy-loaded description images are fetched
    try {
      await cdp.send("Runtime.evaluate", {
        expression: "window.scrollTo(0, document.body.scrollHeight)", returnByValue: true,
      });
    } catch (e) {}
    await sleep(2600);
    for (let w = 0; w < 10; w++) {
      let n = 0;
      try {
        const r = await cdp.send("Runtime.evaluate", {
          expression: `document.querySelectorAll('[data-testid="module-attribute-name-text"]').length`,
          returnByValue: true,
        });
        n = (r.result && r.result.value) || 0;
      } catch (e) {}
      if (n > 0) break;
      await sleep(1000);
    }
    let res;
    try {
      res = await cdp.send("Runtime.evaluate", { expression: EXTRACT, returnByValue: true });
    } catch (e) {
      await sleep(2000);
      continue;
    }
    if (res.exceptionDetails) {
      await sleep(2000);
      continue;
    }
    let data = res.result ? res.result.value : null;
    if (typeof data === "string") data = JSON.parse(data);
    if (data && !data.captcha && data.attributes && Object.keys(data.attributes).length > 0) {
      fs.writeFileSync(outFile, JSON.stringify(data), "utf8");
      return true;
    }
    await sleep(3000 + attempt * 3000);
  }
  return false;
}

async function main() {
  const limit = Number(process.argv[2] || 0);
  const concurrency = Number(process.argv[3] || 4);
  if (!fs.existsSync(PROFILE)) fs.mkdirSync(PROFILE, { recursive: true });
  if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true });

  const chrome = spawn(CHROME, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    "--no-first-run", "--no-default-browser-check",
    "--disable-blink-features=AutomationControlled",
    "--lang=en-US",
    "--window-size=1400,1000",
    "about:blank",
  ], { detached: true, stdio: "ignore" });
  chrome.unref();

  let up = false;
  for (let i = 0; i < 40; i++) {
    try { await httpJson("/json/version"); up = true; break; } catch (e) { await sleep(500); }
  }
  if (!up) { console.error("chrome did not start"); process.exit(1); }
  console.log("chrome up");

  const items = JSON.parse(fs.readFileSync(SRC, "utf8"));
  const list = Object.entries(items).map(([pid, it]) => {
    let url = it.url || "";
    if (url.startsWith("//")) url = "https:" + url;
    return [pid, url + "?language=en"];
  }).filter(([pid]) => {
    const f = path.join(OUTDIR, pid + ".json");
    if (!(fs.existsSync(f) && fs.statSync(f).size > 500)) return true;
    // re-scrape files captured before the locale fix (Chinese attributes)
    try {
      const d = JSON.parse(fs.readFileSync(f, "utf8"));
      return Object.keys(d.attributes || {}).some(k => /[一-鿿]/.test(k));
    } catch (e) { return true; }
  });
  const todo = limit ? list.slice(0, limit) : list;
  console.log("todo", todo.length, "concurrency", concurrency);

  // Open one tab per worker and drive them in parallel.
  const workers = [];
  for (let i = 0; i < concurrency; i++) {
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
    workers.push(cdp);
  }
  console.log("cdp attached", workers.length);

  let cursor = 0;
  let ok = 0, bad = 0;
  const total = todo.length;

  async function runWorker(cdp) {
    while (true) {
      const idx = cursor++;
      if (idx >= todo.length) return;
      const [pid, url] = todo[idx];
      const out = path.join(OUTDIR, pid + ".json");
      const t0 = Date.now();
      let good = false;
      try {
        good = await scrapeOne(cdp, url, out);
      } catch (e) {
        console.error("scrape error", pid, e.message);
        try { await cdp.send("Page.navigate", { url: "about:blank" }); } catch (e2) {}
      }
      if (good) ok++; else bad++;
      fs.appendFileSync(LOG, `${good ? "OK " : "BAD"} ${pid} ${Date.now() - t0}ms ${url}\n`);
      const n = ok + bad;
      if (n % 20 === 0 || !good) {
        console.log(`${n}/${total} ok=${ok} bad=${bad} ${good ? "OK " : "BAD"} ${pid} ${Date.now() - t0}ms`);
      }
    }
  }

  await Promise.all(workers.map(runWorker));
  workers.forEach(c => c.close());
  console.log("DONE ok=" + ok + " bad=" + bad);
}

main().catch(e => { console.error(e); process.exit(1); });
