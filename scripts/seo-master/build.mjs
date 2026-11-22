/**
 * Build the SEO product master table for the whole catalogue.
 *
 * Outputs:
 *   data/seo-master.json     one row per product with the 18 fields from the
 *                            optimisation brief
 *   data/category-map.json   old flat category -> new two-level axis
 *
 * Usage: node --experimental-strip-types --no-warnings scripts/seo-master/build.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";

import { HANDWRITTEN } from "./handwritten.mjs";
import { classifySubcategory, materialPhrase } from "./classify.mjs";
import { buildTokenStats } from "./vocabulary.mjs";
import {
  APPLICATION_LABELS,
  articleFor,
  buildDescription,
  buildName,
  buildSeo,
  customizationFacts,
  filterStructure,
  namePhrases,
  rankPhrases,
  structureFacts,
} from "./content.mjs";

const ROOT = process.cwd();
const TAXONOMY = path.join(ROOT, "src", "lib", "product-taxonomy.ts");

/** Read the new taxonomy straight from the TS module. */
async function loadTaxonomy() {
  const module = await import(pathToFileURL(TAXONOMY).href);
  return module.PRODUCT_TAXONOMY;
}

/** Read the hand-written seed products. */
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

const taxonomy = await loadTaxonomy();
const subToMain = new Map();
const subTitle = new Map();
const mainTitle = new Map();
for (const main of taxonomy) {
  mainTitle.set(main.slug, main.title);
  for (const sub of main.subcategories) {
    subToMain.set(sub.slug, main.slug);
    subTitle.set(sub.slug, sub.title);
  }
}

const handwritten = loadHandwritten();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

/** Collect the old flat categories each product used. */
const OLD_CATEGORIES = [
  "canvas-tote-bags", "tote-bags", "non-woven-bags", "paper-bags",
  "drawstring-bags", "shopping-bags", "backpacks", "duffel-bags",
  "insulated-bags", "cosmetic-bags", "laptop-bags", "travel-bags",
  "beach-bags", "running-bags", "organizer-bags", "gift-bags",
  "food-packaging", "bread-bags", "tool-bags", "pet-bags",
  "automotive-storage-bags", "gun-holster-bags", "garment-bags",
  "mesh-bags", "pvc-bags", "crossbody-bags",
];

/** Readable application list for one product. */
function applicationText(product) {
  return (product.use_cases ?? [])
    .map((slug) => APPLICATION_LABELS[slug] ?? slug.replace(/-/g, " "))
    .slice(0, 3)
    .join(", ");
}

/**
 * The opening sentence for a hand-written product. Its summary already
 * states material and construction, so it is reused minus the marketing tail.
 */
function handwrittenLead(product) {
  const summary = String(product.summary ?? "").split(" — ")[0].trim();
  if (!summary) return "";
  const body = summary.replace(/\s*[.!]+$/, "").trim();
  if (!body) return "";
  if (/^(?:a|an|the)\b/i.test(body)) return `${body}.`;
  // The summary starts mid-sentence in many cases, so the first word is
  // lower-cased before an article is attached. Acronyms and brand names keep
  // their capitals.
  const words = body.split(/\s+/);
  const first = words[0];
  const keepsCapitals = /^[A-Z]{2,}/.test(first) || /^[A-Z][a-z]+[A-Z]/.test(first);
  if (!keepsCapitals) words[0] = first.toLowerCase();
  const text = words.join(" ");
  return `${articleFor(text)} ${text}.`;
}

const rows = [];
const usedNames = new Set();
const matchStats = new Map();

// --- hand-written catalogue ------------------------------------------------
for (const product of handwritten) {
  const assignment = HANDWRITTEN[product.slug];
  if (!assignment) {
    console.warn(`no assignment for hand-written product: ${product.slug}`);
    continue;
  }
  const sub = assignment.sub;
  const main = sub ? subToMain.get(sub) : null;
  const name = assignment.name;

  const material = product.materials?.[0] ?? materialPhrase(product.materials);
  const structure = filterStructure(structureFacts(product), name);
  const options = product.materials?.slice(1, 3).join(", ") ?? "";
  const customisations = customizationFacts(product.customizations);

  const seo = buildSeo(
    product,
    name,
    sub,
    main,
    sub ? subTitle.get(sub) : undefined,
  );

  rows.push({
    product_id: product.id,
    current_url: `/products/${product.slug}`,
    current_name: product.name,
    new_name: name,
    main_category: main ? mainTitle.get(main) : "— Retire from main catalogue",
    main_slug: main ?? "",
    subcategory: sub ? subTitle.get(sub) : "— Retire from main catalogue",
    sub_slug: sub ?? "",
    material,
    structure: [structure.join(", "), options].filter(Boolean).join(" | "),
    application: applicationText(product),
    customization: customisations.join(", "),
    primary_keyword: seo.primary,
    secondary_keywords: seo.secondaries.join(" | "),
    seo_title: seo.seoTitle,
    meta_description: seo.metaDescription,
    h1: seo.h1,
    description: buildDescription(product, name, sub, {
      lead: handwrittenLead(product),
      structure,
      customisations,
    }),
    internal_links: "",
    action: assignment.action,
    old_categories: (product.product_categories || []).join(" | "),
    source: "hand-written",
    keep_url: true,
    sort_order: product.sort_order ?? 0,
  });
  usedNames.add(name.toLowerCase());
}

// --- scraped catalogue ------------------------------------------------------
// Pass one collects the candidate phrases of every product so the rarity
// tables can be built. A phrase that most of the products in a subcategory
// share separates nothing, so the namer must know that before it names
// anything.
const aliClassified = ali.map((product) => {
  const { sub, matched } = classifySubcategory(product);
  const phrases = namePhrases(product, sub);
  return { product, sub, matched, phrases };
});
const phraseStats = buildTokenStats(
  aliClassified.map(({ sub, phrases }) => ({ sub, phrases })),
);

// The facts that survive the rarity pass, per product. Two rows whose
// surviving facts match are one product listed twice.
const phraseSets = new Map();
for (const { product, sub, phrases } of aliClassified) {
  phraseSets.set(
    product.id,
    new Set(
      rankPhrases(phrases, sub, phraseStats).map((entry) =>
        entry.phrase.toLowerCase(),
      ),
    ),
  );
}

for (const { product, sub, matched } of aliClassified) {
  const main = subToMain.get(sub);
  matchStats.set(matched, (matchStats.get(matched) ?? 0) + 1);

  const name = buildName(product, sub, usedNames, phraseStats);
  const seo = buildSeo(
    product,
    name,
    sub,
    main,
    subTitle.get(sub),
  );
  const structure = filterStructure(structureFacts(product), name);
  const description = buildDescription(product, name, sub, { structure });

  const material =
    product.materials?.filter(Boolean).slice(0, 2).join(", ") ||
    materialPhrase(product.materials);
  const customisations = customizationFacts(product.customizations);

  rows.push({
    product_id: product.id,
    current_url: `/products/${product.slug}`,
    current_name: product.name,
    new_name: name,
    main_category: mainTitle.get(main),
    main_slug: main,
    subcategory: subTitle.get(sub),
    sub_slug: sub,
    material,
    structure: structure.join(", "),
    application: applicationText(product),
    customization: customisations.join(", "),
    primary_keyword: seo.primary,
    secondary_keywords: seo.secondaries.join(" | "),
    seo_title: seo.seoTitle,
    meta_description: seo.metaDescription,
    h1: seo.h1,
    description,
    internal_links: "",
    action: "revise",
    old_categories: (product.product_categories || []).join(" | "),
    source: "ali",
    keep_url: true,
    sort_order: product.sort_order ?? 0,
  });
}

// --- exhausted names become sibling merges -----------------------------------
/**
 * A product whose every candidate name is already taken by a sibling of the
 * same subcategory states nothing the sibling does not state. When such a
 * sibling also carries every distinguishing fact this product carries, the
 * two rows are one product listed twice under different marketing words —
 * the optimisation brief calls for exactly this to be merged, not for the
 * second listing to receive a catalogue model number.
 */
const MODEL_NAME = / Model \d+$/;
const setContains = (superset, subset) => {
  for (const key of subset) if (!superset.has(key)) return false;
  return true;
};
const factMerged = new Set();
for (const row of rows) {
  if (row.source !== "ali" || !MODEL_NAME.test(row.new_name)) continue;

  const own = phraseSets.get(row.product_id) ?? new Set();
  const canonical = rows
    .filter(
      (other) =>
        other !== row &&
        other.source === "ali" &&
        other.sub_slug === row.sub_slug &&
        !MODEL_NAME.test(other.new_name) &&
        setContains(phraseSets.get(other.product_id) ?? new Set(), own),
    )
    .sort((a, b) => {
      const aSet = phraseSets.get(a.product_id) ?? new Set();
      const bSet = phraseSets.get(b.product_id) ?? new Set();
      // The closest sibling wins: the same fact set first, then the smallest
      // superset, then the earliest listing.
      return (
        (aSet.size === own.size ? 0 : 1) - (bSet.size === own.size ? 0 : 1) ||
        aSet.size - bSet.size ||
        (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );
    })[0];

  if (canonical) {
    row.new_name = canonical.new_name;
    row.seo_title = canonical.seo_title;
    row.meta_description = canonical.meta_description;
    row.h1 = canonical.h1;
    row.description = canonical.description;
    row.action = "merge";
    row.merge_target = canonical.current_url;
    row.merge_target_name = canonical.new_name;
    factMerged.add(row.current_url);
  }
}

// --- duplicate detection ----------------------------------------------------
/**
 * Two products are treated as duplicates when they sit in the same
 * subcategory and their significant title words match. The first row in
 * sort order keeps the URL; the rest are merged into it.
 */
function signature(row) {
  return row.sub_slug;
}
function titleKey(row) {
  return String(row.current_name ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (token) =>
        token.length >= 3 &&
        ![
          "bag", "bags", "pouch", "tote", "pack", "case", "sack", "custom",
          "customized", "customized", "wholesale", "logo", "print", "printed",
          "printing", "with", "for", "high", "quality", "new", "hot", "eco",
          "friendly", "recycled", "fashion", "promotional", "gift", "travel",
          "business", "daily", "portable", "durable", "lightweight",
        ].includes(token),
    )
    .sort()
    .join("-");
}
const seen = new Map();
for (const row of [...rows].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))) {
  // A row already merged on facts is resolved; it neither merges again nor
  // becomes the canonical of another listing.
  if (factMerged.has(row.current_url)) continue;
  const key = `${signature(row)}::${titleKey(row)}`;
  if (!key || key.endsWith("::")) continue;
  if (seen.has(key)) {
    const canonical = seen.get(key);
    row.action = row.action === "retire" ? "retire" : "merge";
    row.merge_target = canonical.current_url;
    row.merge_target_name = canonical.new_name;
  } else {
    seen.set(key, row);
  }
}

// --- internal links: siblings inside the same subcategory --------------------
const bySub = new Map();
for (const row of rows) {
  if (!row.sub_slug) continue;
  if (!bySub.has(row.sub_slug)) bySub.set(row.sub_slug, []);
  bySub.get(row.sub_slug).push(row);
}
for (const [sub, siblings] of bySub) {
  for (let i = 0; i < siblings.length; i++) {
    const row = siblings[i];
    const others = siblings
      .filter((_, index) => index !== i)
      .slice(0, 3)
      .map((s) => s.current_url);
    const categoryLink = `/products?product=${sub}`;
    row.internal_links = [...others, categoryLink].join(" | ");
  }
}

// --- old category -> new axis map -------------------------------------------
const categoryMap = {};
for (const old of OLD_CATEGORIES) {
  const targets = new Map();
  for (const row of rows) {
    if (!row.old_categories.split(" | ").includes(old)) continue;
    if (!row.sub_slug) continue;
    targets.set(row.sub_slug, (targets.get(row.sub_slug) ?? 0) + 1);
  }
  const sorted = [...targets.entries()].sort((a, b) => b[1] - a[1]);
  categoryMap[old] = {
    label: old.replace(/-/g, " "),
    primary_target: sorted[0]?.[0] ?? "",
    primary_target_title: sorted[0] ? subTitle.get(sorted[0][0]) : "",
    main_category: sorted[0] ? mainTitle.get(subToMain.get(sorted[0][0])) : "",
    distribution: sorted.map(([slug, count]) => ({
      sub: slug,
      title: subTitle.get(slug),
      main: mainTitle.get(subToMain.get(slug)),
      count,
    })),
  };
}

fs.writeFileSync(
  path.join(ROOT, "data", "seo-master.json"),
  JSON.stringify(rows, null, 2),
  "utf8",
);
fs.writeFileSync(
  path.join(ROOT, "data", "category-map.json"),
  JSON.stringify(categoryMap, null, 2),
  "utf8",
);

// --- taxonomy with live product counts --------------------------------------
const subCounts = new Map();
for (const row of rows) {
  if (!row.sub_slug) continue;
  subCounts.set(row.sub_slug, (subCounts.get(row.sub_slug) ?? 0) + 1);
}
const taxonomyOut = taxonomy.map((main) => ({
  slug: main.slug,
  title: main.title,
  description: main.description,
  count: main.subcategories.reduce(
    (total, sub) => total + (subCounts.get(sub.slug) ?? 0),
    0,
  ),
  subcategories: main.subcategories.map((sub) => ({
    slug: sub.slug,
    title: sub.title,
    description: sub.description,
    extension: Boolean(sub.extension),
    count: subCounts.get(sub.slug) ?? 0,
  })),
}));
fs.writeFileSync(
  path.join(ROOT, "data", "taxonomy.json"),
  JSON.stringify(taxonomyOut, null, 2),
  "utf8",
);

console.log(`rows: ${rows.length} (hand-written ${handwritten.length} + ali ${ali.length})`);
const bySubCount = new Map();
for (const row of rows) {
  bySubCount.set(row.sub_slug, (bySubCount.get(row.sub_slug) ?? 0) + 1);
}
console.log("distribution:");
for (const [slug, count] of [...bySubCount.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${slug || "(retire)"}: ${count}`);
}
const actions = new Map();
for (const row of rows) {
  actions.set(row.action, (actions.get(row.action) ?? 0) + 1);
}
console.log("actions:", Object.fromEntries(actions));

// --- QA ---------------------------------------------------------------------
const qa = {
  duplicateNames: [],
  longSeoTitles: [],
  longMeta: [],
  shortDescriptions: [],
  bannedInName: [],
  longNames: [],
  repeatedWords: [],
};
const nameSeen = new Map();
for (const row of rows) {
  // A merged row deliberately carries the name of the listing it merges
  // into, so shared names are only a defect between published products.
  if (row.action === "merge") continue;
  const key = row.new_name.toLowerCase();
  if (nameSeen.has(key)) qa.duplicateNames.push(row.new_name);
  else nameSeen.set(key, row);
  if (row.seo_title.length > 60) qa.longSeoTitles.push(row.new_name);
  if (row.meta_description.length > 160) qa.longMeta.push(row.new_name);
  if (row.description.length < 80) qa.shortDescriptions.push(row.new_name);
  if (/(?<![\w-])(oem|odm|factory|manufacturer|supplier|cheapest|best|top)(?![\w-])/i.test(row.new_name)) {
    qa.bannedInName.push(row.new_name);
  }
  if (row.new_name.split(/\s+/).length > 6) qa.longNames.push(row.new_name);
  // A repeated word means two copy rules fought each other.
  if (/\b(\w+)\s+\1\b/i.test(row.description) || /\b(\w+)\s+\1\b/i.test(row.new_name)) {
    qa.repeatedWords.push(row.new_name);
  }
}
console.log("qa:", {
  duplicateNames: qa.duplicateNames.length,
  longSeoTitles: qa.longSeoTitles.length,
  longMeta: qa.longMeta.length,
  shortDescriptions: qa.shortDescriptions.length,
  bannedInName: qa.bannedInName.length,
  longNames: qa.longNames.length,
  repeatedWords: qa.repeatedWords.length,
});
if (qa.duplicateNames.length) console.log("  dup:", qa.duplicateNames.slice(0, 10));
if (qa.longMeta.length) console.log("  long meta:", qa.longMeta.slice(0, 10));
if (qa.shortDescriptions.length) console.log("  short desc:", qa.shortDescriptions.slice(0, 10));
if (qa.bannedInName.length) console.log("  banned:", qa.bannedInName.slice(0, 10));
if (qa.longNames.length) console.log("  long name:", qa.longNames.slice(0, 10));
if (qa.repeatedWords.length) console.log("  repeated:", qa.repeatedWords.slice(0, 10));

console.log("rule hits:");
for (const [rule, count] of [...matchStats.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${rule}: ${count}`);
}
