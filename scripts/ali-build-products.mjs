/**
 * Build a normalised product catalogue from the scraped Alibaba International
 * store data.
 *
 * Inputs
 *   data/ali-group-products.json  listing metadata (group, MOQ, price, images)
 *   data/ali-cdp/<id>.json        detail page scrape (title, attributes, images)
 *
 * Output
 *   data/ali-products.json        one entry per product with taxonomy already
 *                                 mapped onto the site's own slug vocabulary.
 *
 * The output is the single source of truth for the image downloader and the
 * seed generator, so both stay in sync automatically.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const GROUP_FILE = path.join(ROOT, "data", "ali-group-products.json");
const DETAIL_DIR = path.join(ROOT, "data", "ali-cdp");
const OUT_FILE = path.join(ROOT, "data", "ali-products.json");

/* ------------------------------------------------------------------ *
 * Store group -> site taxonomy
 * ------------------------------------------------------------------ */

/**
 * Each Alibaba product group maps onto the categories the site already
 * understands. The first entry is the primary category, the rest are
 * secondary categories the product also belongs to.
 */
const GROUP_CATEGORIES = {
  968146390: ["insulated-bags", "food-packaging"],
  968477080: ["paper-bags", "gift-bags"],
  968505871: ["non-woven-bags", "shopping-bags"],
  968515445: ["canvas-tote-bags", "tote-bags"],
  968770071: ["garment-bags", "organizer-bags"],
  968794035: ["shopping-bags", "tote-bags"],
  969293591: ["shopping-bags", "tote-bags"],
  969307993: ["mesh-bags", "shopping-bags"],
  969749187: ["backpacks", "laptop-bags"],
  969777945: ["drawstring-bags", "gift-bags"],
  969792352: ["cosmetic-bags", "organizer-bags"],
  970920395: ["pvc-bags", "shopping-bags"],
  974035602: ["crossbody-bags", "travel-bags"],
};

/**
 * Extra categories inferred from the product wording, so a "canvas" cooler
 * bag also lands in the canvas category.
 */
const KEYWORD_CATEGORIES = [
  [/\bcooler\b|\binsulated\b|\bthermal\b|\bice[- ]?pack\b/i, "insulated-bags"],
  [/\bgarment\b|\bsuit\b|\bdress\b|\bcoat\b/i, "garment-bags"],
  [/\bmesh\b/i, "mesh-bags"],
  [/\bpvc\b|\btransparent\b|\bclear\b/i, "pvc-bags"],
  [/\bsling\b|\bcrossbody\b|\bchest bag\b/i, "crossbody-bags"],
  [/\bnon-?woven\b|\bsb\b|\bss\b/i, "non-woven-bags"],
  [/\bkraft\b|\bpaper bag\b|\bpaper\b/i, "paper-bags"],
  [/\bcanvas\b/i, "canvas-tote-bags"],
  [/\btote\b|\btote bag\b/i, "tote-bags"],
  [/\bbackpack\b|\bback pack\b|\brucksack\b/i, "backpacks"],
  [/\blaptop\b|\bcomputer bag\b/i, "laptop-bags"],
  [/\bdrawstring\b|\bcinch\b/i, "drawstring-bags"],
  [/\bcosmetic\b|\bmakeup\b|\btoiletry\b|\bvanity\b/i, "cosmetic-bags"],
  [/\bgift\b|\bpresent\b/i, "gift-bags"],
  [/\bduffel\b|\bsports? bag\b|\bgym bag\b/i, "duffel-bags"],
  [/\bbeach\b/i, "beach-bags"],
  [/\btravel\b|\btrolley\b|\bluggage\b/i, "travel-bags"],
  [/\bshopping\b|\bsupermarket\b|\bgrocery\b/i, "shopping-bags"],
  [/\bpet\b|\bdog\b|\bcat\b/i, "pet-bags"],
  [/\btool\b|\btoolbox\b/i, "tool-bags"],
  [/\bbread\b|\bbakery\b/i, "bread-bags"],
  [/\bfood\b|\btakeaway\b|\bsnack\b|\bcoffee\b/i, "food-packaging"],
  [/\bpackag(e|ing)\b|\bzipper bag\b|\bziplock\b/i, "food-packaging"],
  [/\borganizer\b|\bpouch\b|\bstorage\b/i, "organizer-bags"],
];

/** Use cases implied by product wording. */
const KEYWORD_USE_CASES = [
  [/\bsupermarket\b|\bgrocery\b/i, "reusable-shopping"],
  [/\badvertis|\bpromotional\b|\bmarketing\b/i, "promotional"],
  [/\bshopping\b|\bretail\b|\bstore\b/i, "retail-store"],
  [/\bfashion\b|\bwomen\b|\bmen\b|\bbrand\b/i, "fashion-retail"],
  [/\btravel\b|\btourist\b|\btraveler\b/i, "travel-tourism"],
  [/\bsport|\bgym\b|\bfitness\b|\byoga\b/i, "sports-fitness"],
  [/\bbeauty\b|\bcosmetic\b|\bsalon\b|\bmakeup\b/i, "beauty-care"],
  [/\bdog\b|\bcat\b|\bpet\b/i, "pet"],
  [/\blaptop\b|\bcomputer\b|\btech\b|\belectronic/i, "business-tech"],
  [/\bschool\b|\bstudent\b|\bchildren\b|\bkids\b/i, "school-kids"],
  [/\bhospital\b|\bmedical\b|\bnurse\b/i, "medical-professional"],
  [/\btool\b|\bindustrial\b|\bworkshop\b/i, "tools-industrial"],
  [/\bexhibition\b|\bevent\b|\bconference\b|\btrade show\b/i, "events-organisations"],
  [/\bgift\b|\bfestival\b|\bchristmas\b|\bwedding\b/i, "gift-festive"],
  [/\bautomotive\b|\bcar\b|\bseat\b/i, "automotive-storage"],
  [/\bcustom\b|\bprivate label\b|\bown brand\b/i, "special-uses"],
];

/** Industries implied by product wording. */
const KEYWORD_INDUSTRIES = [
  [/\badvertis|\bpromotional\b/i, "advertising-agencies"],
  [/\bcorporate\b|\bcompany\b|\benterprise\b/i, "corporate-procurement"],
  [/\bsupermarket\b|\bgrocery\b|\bconvenience\b/i, "retail-stores"],
  [/\bfashion\b|\bapparel\b|\bclothing\b/i, "fashion-brands"],
  [/\bsports?\b|\bgym\b|\bfitness\b/i, "sports-brands"],
  [/\btour\b|\btravel\b|\bhotel\b/i, "travel-hospitality"],
  [/\bgift\b|\bfestival\b/i, "gift-companies"],
  [/\blaptop\b|\bcomputer\b|\btech\b/i, "tech-accessories"],
  [/\bschool\b|\beducation\b|\bstudent\b/i, "education"],
  [/\brestaurant\b|\btakeaway\b|\bcoffee\b|\bfood\b|\bcatering\b/i, "restaurants-catering"],
  [/\bfood delivery\b|\bdelivery\b/i, "food-delivery-platforms"],
  [/\bbeauty\b|\bcosmetic\b|\bmakeup\b/i, "beauty-brands"],
  [/\becommerce\b|\bonline shop\b/i, "retail-ecommerce"],
  [/\bevent\b|\bexhibition\b/i, "event-organisers"],
  [/\beco\b|\brecycl|\benvironment\b|\bsustainab/i, "sustainability-programs"],
  [/\bpet\b|\bdog\b|\bcat\b/i, "hobby-specialty"],
];

/** Business model inferred from product wording. */
const KEYWORD_BUSINESS_MODELS = [
  [/\bcustom logo\b|\bprivate label\b|\bown brand\b|\boem\b|\bodm\b/i, "brand-product"],
  [/\bpromotional\b|\badvertis|\bgift\b|\bmerchandise\b/i, "corporate-promotion"],
  [/\bretail\b|\bconsumer\b|\bonline shop\b/i, "retail-consumer"],
  [/\bprofessional\b|\bheavy duty\b|\bindustrial\b|\bwork\b|\btool\b/i, "professional-functional"],
  [/\bpackag/i, "packaging-accessory"],
];

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

function uniq(list) {
  return Array.from(new Set(list.filter(Boolean)));
}

/** Collect keyword hits for a rule list, keeping the rule order. */
function matchRules(rules, text) {
  const hits = [];
  for (const [pattern, slug] of rules) {
    if (pattern.test(text) && !hits.includes(slug)) hits.push(slug);
  }
  return hits;
}

/** Number of pieces from strings like "2 pieces", "100 bags", "1 bag". */
function parseMoq(text) {
  if (!text) return null;
  const match = /(\d[\d,]*)\s*(?:pieces?|pcs?|bags?|sets?|units?|pcs)/i.exec(text);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** "15-20 Days" -> 20, "25 Days" -> 25. */
function parseLeadTime(text) {
  if (!text) return null;
  const match = /(\d+)\s*(?:-|to)?\s*(\d+)?\s*day/i.exec(text);
  if (!match) return null;
  const value = match[2] ? Number(match[2]) : Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Tiered prices look like "$0.66 200-499 bags $0.65 500-999 bags".
 * We keep the first tier, which is the price at the listed MOQ.
 *
 * The quantity range may itself contain a dash, so the lookahead accepts
 * "200-499 bags" as well as "5,000 pieces".
 */
const TIER_PRICE =
  /\$\s*([\d.]+)\s+([\d,]{1,12})(?:-[\d,]{1,12})?\s*(?:pieces?|bags?|sets?|pcs|units?)\b/i;

function parseFirstPrice(bodyText) {
  if (!bodyText) return null;
  const marker = bodyText.indexOf("Key attributes");
  const head = marker > 0 ? bodyText.slice(0, marker) : bodyText.slice(0, 3000);
  const match = TIER_PRICE.exec(head);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Listing cards only carry a price range string such as "$3.45-3.56".
 */
function parseRangePrice(value) {
  if (!value) return null;
  const match = /([\d.]+)/.exec(String(value));
  if (!match) return null;
  const number = Number(match[1]);
  return Number.isFinite(number) && number > 0 ? number : null;
}

/** Material line -> the site's own 5-value product category. */
function categoryOf(material, groupId, title) {
  const text = `${material || ""} ${title || ""}`.toLowerCase();
  const groupCategories = GROUP_CATEGORIES[groupId] || [];
  if (/paper|kraft|dupont/.test(text)) return "paper-bag";
  if (/non-?woven|\bsb\b|\bss\b/.test(text)) return "non-woven-bag";
  if (/canvas/.test(text)) return "canvas-bag";
  if (groupCategories.includes("insulated-bags") && !/canvas|non-?woven/.test(text)) {
    return "fabric-bag";
  }
  if (groupCategories.includes("food-packaging") && !/canvas|non-?woven/.test(text)) {
    return "fabric-bag";
  }
  return "fabric-bag";
}

/**
 * The store often lists a bare "Canvas" with no fibre named, so the canvas
 * family is resolved from the product title first and then from the store
 * group, whose product line already implies the fibre.
 */
const CANVAS_FAMILY_BY_GROUP = {
  968505871: "Cotton Canvas",
  968515445: "Cotton Canvas",
  968794035: "Cotton Canvas",
  969792352: "Cotton Canvas",
};

function canvasFamily(title, groupId) {
  const text = title || "";
  if (/poly-?cotton/i.test(text)) return "Poly-Cotton Canvas";
  if (/polyester/i.test(text)) return "Polyester Canvas";
  if (/cotton/i.test(text)) return "Cotton Canvas";
  return CANVAS_FAMILY_BY_GROUP[groupId] || "Cotton Canvas";
}

/**
 * Material names the store uses that belong to a material the site already
 * offers, but writes differently.
 */
const MATERIAL_ALIASES = {
  pp: "Non-woven",
  polypropylene: "Non-woven",
};

function normalizeMaterial(value) {
  const clean = String(value).replace(/\s+/g, " ").trim();
  const alias = MATERIAL_ALIASES[clean.toLowerCase()];
  return alias || clean;
}

/** Material line -> free-text material list used by the seed. */
function materialsOf(attributes, title, groupId) {
  const materials = [];
  const material = attributes.Material || attributes["Material Type"];
  if (material) {
    const value = String(material).trim();
    if (/^canvas$/i.test(value)) {
      materials.push(canvasFamily(title, groupId));
    } else {
      materials.push(normalizeMaterial(value));
    }
  }
  const secondary = attributes["Secondary Material"] || attributes["Lining Material"];
  if (secondary) materials.push(normalizeMaterial(secondary));
  const titleMaterial = /\b(cotton canvas|polyester canvas|poly-?cotton canvas|non-?woven|pp non-?woven|kraft paper|dupont paper|oxford fabric|nylon|polyester|pu leather|pvc|nylon mesh|jute|burlap|canvas|felt|ripstop|600d|420d|210d|nonwoven)\b/i.exec(
    title || "",
  );
  if (titleMaterial && !materials.some((m) => m.toLowerCase().includes(titleMaterial[1].toLowerCase()))) {
    materials.push(titleMaterial[1]);
  }
  return uniq(materials.map((m) => m.replace(/\s+/g, " ").trim())).slice(0, 4);
}

function sizesOf(attributes) {
  const sizes = [];
  for (const key of ["Size", "Capacity", "Dimension", "Product Size"]) {
    const value = attributes[key];
    if (value) {
      for (const part of String(value).split(/[,/]| and /i)) {
        const clean = part.trim();
        if (clean && clean.length < 60) sizes.push(clean);
      }
    }
  }
  return uniq(sizes).slice(0, 5);
}

function customizationsOf(attributes, bodyText) {
  const customizations = [];
  const push = (value) => {
    const clean = String(value).replace(/\s+/g, " ").trim();
    if (clean && clean.length < 60) customizations.push(clean);
  };
  if (attributes["Logo"]) push(attributes["Logo"]);
  if (attributes["Printing"]) push(attributes["Printing"]);
  if (attributes["Design"]) push(attributes["Design"]);
  if (attributes["Color"]) push(`Custom colour: ${attributes["Color"]}`);
  if (attributes["Handle"]) push(`Handle: ${attributes["Handle"]}`);
  if (attributes["Closure Type"]) push(`Closure: ${attributes["Closure Type"]}`);
  const optionMatch = /Customization options\((\d+)\)/i.exec(bodyText || "");
  if (optionMatch && Number(optionMatch[1]) > 0) push("Custom logo / artwork");
  return uniq(customizations).slice(0, 6);
}

function summaryOf(name, attributes, price, moq) {
  const material = attributes.Material ? String(attributes.Material) : "";
  const bits = [];
  if (material) bits.push(material.toLowerCase());
  bits.push("custom-made bag");
  if (price !== null) bits.push(`from US$${price.toFixed(2)} per piece`);
  else bits.push("factory-direct pricing");
  if (moq) bits.push(`MOQ ${moq}`);
  return `${name} — ${bits.join(", ")}. Made to order with logo, colour and size customisation.`;
}

function descriptionOf(name, attributes, groupId, price, moq, leadTime) {
  const rows = Object.entries(attributes)
    .filter(([key]) => key !== "Model Number" && key !== "Place of Origin")
    .slice(0, 10)
    .map(([key, value]) => `${key}: ${value}`);

  const lines = [];
  lines.push(
    `${name} produced by our own factory for wholesale and OEM programmes, with logo printing, colour matching and size adjustments available on request.`,
  );
  if (rows.length > 0) {
    lines.push(`Key specifications — ${rows.join("; ")}.`);
  }
  if (moq) {
    lines.push(`Minimum order quantity ${moq} pieces per colour.`);
  }
  if (price !== null) {
    lines.push(
      `Indicative factory price starts at US$${price.toFixed(2)} per piece and reduces with volume.`,
    );
  }
  if (leadTime) {
    lines.push(`Typical lead time is ${leadTime} days after artwork approval.`);
  }
  lines.push(
    "Share your target specification and artwork for a written quotation, sample plan and production schedule.",
  );
  return lines.join("\n\n");
}

/* ------------------------------------------------------------------ *
 * Main
 * ------------------------------------------------------------------ */

const groups = JSON.parse(fs.readFileSync(GROUP_FILE, "utf8"));
const groupEntries = Array.isArray(groups) ? groups : Object.values(groups);

const products = [];
const usedSlugs = new Map();
let missingDetail = 0;

for (const entry of groupEntries) {
  const id = String(entry.id);
  const detailPath = path.join(DETAIL_DIR, `${id}.json`);

  // A product without a detail capture still ships: the store listing already
  // carries the English title, MOQ, price tier and the main images.
  let detail = null;
  if (fs.existsSync(detailPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(detailPath, "utf8"));
      if (parsed && !parsed.captcha && parsed.title && Object.keys(parsed.attributes || {}).length) {
        detail = parsed;
      }
    } catch {
      // A malformed capture is treated as "no detail page" and falls back
      // to the store listing data.
    }
  }
  if (!detail) missingDetail += 1;

  const attributes = detail ? detail.attributes || {} : {};
  const groupId = Number(entry.groupId);
  const listingTitle = String(entry.subject || "").replace(/\s+/g, " ").trim();
  const rawTitle = (detail ? String(detail.title) : listingTitle).replace(/\s+/g, " ").trim();

  // Alibaba titles are keyword-stuffed; trim the tail while keeping the
  // product identity readable.
  let name = rawTitle;
  if (name.length > 110) {
    const cut = name.slice(0, 110);
    const lastDash = cut.lastIndexOf(" - ");
    name = lastDash > 40 ? cut.slice(0, lastDash) : cut;
  }
  name = name.replace(/[,\s]+$/, "");

  const baseSlug = slugify(name) || `product-${id}`;
  const seen = usedSlugs.get(baseSlug) || 0;
  usedSlugs.set(baseSlug, seen + 1);
  const slug = seen === 0 ? baseSlug : `${baseSlug}-${seen + 1}`;

  const material = attributes.Material || attributes["Material Type"] || "";
  const text = `${name} ${material} ${Object.values(attributes).join(" ")}`;

  const groupCategories = GROUP_CATEGORIES[groupId] || [];
  const categories = uniq([
    ...groupCategories,
    ...matchRules(KEYWORD_CATEGORIES, text),
  ]).slice(0, 5);

  const useCases = uniq([
    ...matchRules(KEYWORD_USE_CASES, text),
    ...(groupCategories.includes("insulated-bags") ? ["food-delivery"] : []),
    ...(groupCategories.includes("cosmetic-bags") ? ["beauty-care"] : []),
    ...(groupCategories.includes("garment-bags") ? ["travel-tourism"] : []),
    ...(groupCategories.includes("mesh-bags") ? ["reusable-shopping"] : []),
  ]).slice(0, 6);

  const industries = uniq(matchRules(KEYWORD_INDUSTRIES, text)).slice(0, 5);

  const businessModels = uniq([
    ...matchRules(KEYWORD_BUSINESS_MODELS, text),
    "brand-product",
  ]).slice(0, 4);

  const bodyText = (detail && detail.bodyText) || "";
  const moq =
    parseMoq(bodyText.match(/Min\. order:\s*([\d,]+)\s*\w+/i)?.[1]) ??
    parseMoq(entry.moq) ??
    100;
  const leadTime =
    parseLeadTime(attributes["Delivery time"] || attributes["Lead Time"]) ??
    parseLeadTime(bodyText.match(/Delivery time:\s*([\d\- ]+Days?)/i)?.[1]) ??
    30;
  const price =
    parseFirstPrice(bodyText) ??
    parseRangePrice(entry.fobPriceWithoutUnit) ??
    parseRangePrice(entry.priceFrom);

  const mainImage =
    (entry.imageUrlList && entry.imageUrlList[0] && entry.imageUrlList[0].original) ||
    (entry.skuImg && entry.skuImg[0]) ||
    "";
  const extraMain = (entry.imageUrlList || [])
    .slice(1, 6)
    .map((img) => img.original)
    .filter(Boolean);

  const normaliseUrl = (url) => {
    const full = url.startsWith("//") ? `https:${url}` : url;
    return /^https?:\/\/.*\.(jpg|jpeg|png|webp)(\?|$)/i.test(full) ? full : "";
  };

  // Main shots (product photography) and detail shots (the description
  // graphics) are kept apart so the image downloader can size them
  // differently and the product page can label them.
  const mainImages = uniq([mainImage, ...extraMain]).map(normaliseUrl).filter(Boolean);
  const detailImages = uniq((detail && detail.detailImages) || [])
    .map(normaliseUrl)
    .filter(Boolean);
  const gallery = [...mainImages, ...detailImages];

  products.push({
    id,
    slug,
    name,
    source_title: rawTitle,
    group_id: groupId,
    category: categoryOf(material, groupId, name),
    summary: summaryOf(name, attributes, price, moq),
    description: descriptionOf(name, attributes, groupId, price, moq, leadTime),
    materials: materialsOf(attributes, name, groupId),
    sizes: sizesOf(attributes),
    customizations: customizationsOf(attributes, bodyText),
    use_cases: useCases,
    industries,
    business_models: businessModels,
    product_categories: categories,
    moq,
    lead_time_days: leadTime,
    unit_price: price,
    currency: "USD",
    images: gallery,
    main_images: mainImages,
    detail_images: detailImages,
    main_image: mainImage.startsWith("//") ? `https:${mainImage}` : mainImage,
  });
}

products.sort((a, b) => a.slug.localeCompare(b.slug));

fs.writeFileSync(OUT_FILE, JSON.stringify(products, null, 2), "utf8");

const withPrice = products.filter((p) => p.unit_price !== null).length;
const totalImages = products.reduce((sum, p) => sum + p.images.length, 0);
console.log(
  `parsed ${products.length} products (missing detail: ${missingDetail}) -> ${OUT_FILE}`,
);
console.log(`  with price: ${withPrice}`);
console.log(`  total images: ${totalImages} (avg ${(totalImages / Math.max(products.length, 1)).toFixed(1)})`);
const byCategory = {};
for (const p of products) byCategory[p.category] = (byCategory[p.category] || 0) + 1;
console.log("  by category:", byCategory);
