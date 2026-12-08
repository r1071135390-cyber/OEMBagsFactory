// Runs after `opennextjs-cloudflare build`.
//
// OpenNext keeps prerendered pages inside the Worker bundle, so every page
// view still invokes the Worker. This copies prerendered HTML into
// `.open-next/assets`; wrangler serves matching assets before the Worker runs,
// so those pages are answered by Cloudflare's static layer with no Worker
// invocation (requires `assets.html_handling` other than "none").
//
// The Workers Free plan allows 20,000 static asset files per version. Content
// pages are copied first, then the product pages (newest first). If the
// catalogue outgrows the budget, the remaining product pages are rendered by
// the Worker on demand.
//
// Source of truth for what is safe to copy: `.next/prerender-manifest.json`.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import path from "node:path";

const root = path.join(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")),
  "..",
);
const serverApp = path.join(root, ".next", "server", "app");
const assets = path.join(root, ".open-next", "assets");

// Workers Free plan: 20,000 static asset files per Worker version.
const MAX_FILES = 20000;
// Room for build-to-build variation in the number of _next chunks.
const MARGIN = 3;

// Not user-facing pages (route handlers), served by the Worker.
const SKIP = new Set(["/_not-found", "/icon.png"]);

/**
 * Prerendered files that are not HTML pages. Next writes them as
 * `<route>.body`; they keep their real name in `.open-next/assets`.
 */
const FILES = new Map([
  ["/robots.txt", ".body"],
  ["/sitemap.xml", ".body"],
]);

function countFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).reduce(
    (sum, entry) =>
      sum + (entry.isDirectory() ? countFiles(path.join(dir, entry.name)) : 1),
    0,
  );
}

/**
 * Finds the build output file for a route. Next writes static routes either
 * flat next to their folder (`faq.html`, `products/<slug>.html`) or inside
 * the dynamic `[...]` folder of the parent (`products/[slug]/<slug>.html`).
 */
function findFile(route, ext) {
  const segments = route.split("/").filter(Boolean);
  let dir = serverApp;
  for (let i = 0; i < segments.length; i += 1) {
    const flat = path.join(dir, segments.slice(i).join("/") + ext);
    if (existsSync(flat)) return flat;
    const next = path.join(dir, segments[i]);
    if (existsSync(next) && statSync(next).isDirectory()) {
      dir = next;
      continue;
    }
    const dynamic = readdirSync(dir).find(
      (name) => name.startsWith("[") && statSync(path.join(dir, name)).isDirectory(),
    );
    if (!dynamic) return null;
    dir = path.join(dir, dynamic);
  }
  // Last segment rendered inside a dynamic folder: `[slug]/<slug>.html`.
  const last = path.join(dir, segments.at(-1) + ext);
  if (existsSync(last)) return last;
  const index = path.join(dir, `index${ext}`);
  return existsSync(index) ? index : null;
}

const targetOf = (route) =>
  path.join(
    assets,
    FILES.has(route) ? route : route === "/" ? "index.html" : `${route}.html`,
  );

function copyPage(route) {
  const html = findFile(route, FILES.get(route) ?? ".html");
  if (!html) return false;
  const target = targetOf(route);
  mkdirSync(path.dirname(target), { recursive: true });
  cpSync(html, target);
  return true;
}

const manifest = JSON.parse(
  readFileSync(path.join(root, ".next", "prerender-manifest.json"), "utf-8"),
);
const routes = Object.keys(manifest.routes).filter((route) => !SKIP.has(route));
const contentRoutes = routes.filter((route) => !route.startsWith("/products/"));
const productRoutes = routes
  .filter((route) => route.startsWith("/products/"))
  .sort((a, b) => Number(b.match(/-(\d+)$/)?.[1] ?? 0) - Number(a.match(/-(\d+)$/)?.[1] ?? 0));

const missing = [];
// Re-runnable: drop the copies from a previous run so they do not count twice.
for (const route of routes) rmSync(targetOf(route), { force: true });

let copiedContent = 0;
for (const route of contentRoutes) {
  if (copyPage(route)) copiedContent += 1;
  else missing.push(route);
}

let budget = MAX_FILES - MARGIN - countFiles(assets);
let copiedProducts = 0;
for (const route of productRoutes) {
  if (budget <= 0) break;
  if (copyPage(route)) {
    copiedProducts += 1;
    budget -= 1;
  } else missing.push(route);
}

const total = countFiles(assets);
console.log(
  `static assets: ${copiedContent + copiedProducts} pages copied (${copiedContent} of ` +
    `${contentRoutes.length} content pages, ${copiedProducts} of ${productRoutes.length} ` +
    `product pages); ${total}/${MAX_FILES} asset files`,
);
if (total > MAX_FILES) {
  console.error("static assets: ERROR asset file count exceeds the Workers Free plan limit");
  process.exit(1);
}
if (missing.length) console.log(`static assets: no html for ${missing.length} routes:`, missing);
