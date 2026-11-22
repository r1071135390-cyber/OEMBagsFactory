/**
 * Quality audit for the rewritten product copy.
 *
 * Flags the failure modes the optimisation brief calls out explicitly:
 *  - lowercase material names ("A pvc bag ...")
 *  - a bag listed with every possible closure at once
 *  - invented performance claims (waterproof rating, hours of insulation, litres)
 *  - placeholder-ish sentences
 *
 * A litre figure is only an invention when the product's own record does not
 * publish it, so the check compares the copy against the source data.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { PRODUCT_OVERRIDES } from "../../src/lib/data/seed-product-overrides.ts";
import { PRODUCT_SUB_CATEGORIES } from "../../src/lib/product-taxonomy.ts";

const ROOT = process.cwd();

/** The hand-written seed products, read straight from the TS module. */
function loadHandwritten() {
  const file = path.join(ROOT, "src", "lib", "data", "seed-products.ts");
  const source = fs.readFileSync(file, "utf8");
  const start = source.indexOf("export const SEED_PRODUCTS");
  const spread = source.indexOf("...SEED_ALI_PRODUCTS", start);
  const block = source.slice(start, spread) + "\n];";
  const sandbox = { console };
  vm.createContext(sandbox);
  vm.runInContext(
    block.replace("export const SEED_PRODUCTS: Product[] =", "const SEED_PRODUCTS =") +
      "\nglobalThis.__P = SEED_PRODUCTS;",
    sandbox,
  );
  return sandbox.__P;
}

const sources = new Map();
for (const product of loadHandwritten()) sources.set(product.slug, product);
for (const product of JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
)) {
  sources.set(product.slug, product);
}

/** The litre figures a product's own record publishes. */
function sourceLitres(product) {
  const text = sourceText(product);
  return new Set(
    [...text.matchAll(/(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/gi)].map((m) => m[1]),
  );
}

/** Everything a product's own record says. */
function sourceText(product) {
  return [
    product.name,
    product.source_title,
    product.summary,
    product.description,
    ...(product.sizes ?? []),
  ]
    .filter(Boolean)
    .join(" · ");
}

const rows = Object.entries(PRODUCT_OVERRIDES).map(([slug, o]) => {
  const source = sources.get(slug) ?? {};
  return {
    slug,
    name: o.name ?? "",
    description: o.description ?? "",
    subcategory: o.subcategory ?? "",
    litres: sourceLitres(source),
    claimsWaterproof: /\bwater[\s-]?proof/i.test(sourceText(source)),
  };
});

const issues = new Map();

function flag(rule, slug, detail) {
  if (!issues.has(rule)) issues.set(rule, []);
  issues.get(rule).push({ slug, detail });
}

const MATERIALS = [
  "canvas",
  "non-woven",
  "paper",
  "felt",
  "pu",
  "pvc",
  "eva",
  "tpu",
  "nylon",
  "oxford",
  "polyester",
  "cotton",
  "jute",
  "denim",
  "satin",
  "memory fabric",
  "corrugated board",
  "aluminium foil",
];

for (const row of rows) {
  const d = row.description;

  const m = d.match(/^A\s+([a-z][a-z-]*)\s+bag\b/);
  if (m && MATERIALS.includes(m[1])) {
    flag("lowercase-material", row.slug, m[1]);
  }

  const closures = d.match(/closure/gi)?.length ?? 0;
  if (closures >= 2) {
    flag("closure-overload", row.slug, `${closures} closures`);
  }

  // Every litre figure in the copy must be published by the source record.
  for (const match of d.matchAll(/(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/gi)) {
    if (!row.litres.has(match[1])) {
      flag("invented-capacity", row.slug, `${match[1]} — ${d.slice(0, 70)}`);
    }
  }
  if (/\bholds \d+\s*(l|kg|pound)\b/i.test(d)) {
    flag("invented-capacity", row.slug, d.slice(0, 70));
  }

  if (/\b(\d+\s*hours?|keeps .* for \d+)/i.test(d)) {
    flag("invented-insulation-hours", row.slug, d.slice(0, 70));
  }

  // A waterproof claim is only an invention when the product's own record
  // does not make it.
  if (
    /\bwaterproof\b/i.test(d) &&
    !/\b(water-?resistant|pvc|clear|transparent|tpu|eva|sealed|laminat)/i.test(d) &&
    !row.claimsWaterproof
  ) {
    flag("bare-waterproof-claim", row.slug, d.slice(0, 80));
  }

  if (/\b(perfect|amazing|best quality|top quality|world-?class|high-?end luxury)\b/i.test(d)) {
    flag("hype-word", row.slug, d.slice(0, 70));
  }

  if (d.length < 40) {
    flag("too-short", row.slug, d);
  }

  if (!row.name || row.name.length < 3) {
    flag("missing-name", row.slug, "");
  }
}

const subSlugs = new Set(PRODUCT_SUB_CATEGORIES.map((s) => s.slug));
for (const row of rows) {
  if (!row.subcategory) flag("missing-subcategory", row.slug, "");
  else if (!subSlugs.has(row.subcategory))
    flag("unknown-subcategory", row.slug, row.subcategory);
}

console.log(`audited ${rows.length} products\n`);
for (const [rule, list] of [...issues.entries()].sort(
  (a, b) => b[1].length - a[1].length,
)) {
  console.log(`## ${rule}: ${list.length}`);
  for (const item of list.slice(0, 8)) {
    console.log(`   ${item.slug}${item.detail ? ` — ${item.detail}` : ""}`);
  }
  if (list.length > 8) console.log(`   … +${list.length - 8} more`);
  console.log("");
}
if (issues.size === 0) console.log("no issues");
