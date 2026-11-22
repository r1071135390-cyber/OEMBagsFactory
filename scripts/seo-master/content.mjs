/**
 * Name and copy generation for the SEO master table.
 *
 * Rules from the optimisation brief:
 *
 *   - A product name states material + structure + use. It never states a
 *     marketing claim.
 *   - Descriptions follow: material + structure + use case + customisation.
 *   - No specification is invented. Every number, material and feature in
 *     the copy comes from the product's own record.
 */

import { materialPhrase, parseSpecs } from "./classify.mjs";

/** Human label for each subcategory, singular, used in product names. */
export const SUB_SINGULAR = {
  "canvas-tote-bags": "Canvas Tote Bag",
  "cotton-tote-bags": "Cotton Tote Bag",
  "non-woven-tote-bags": "Non-Woven Tote Bag",
  "foldable-tote-bags": "Foldable Tote Bag",
  "jute-tote-bags": "Jute Tote Bag",
  "structured-tote-bags": "Structured Tote Bag",
  "reusable-shopping-bags": "Reusable Shopping Bag",
  "grocery-bags": "Grocery Bag",
  "supermarket-bags": "Supermarket Bag",
  "pp-woven-bags": "PP Woven Shopping Bag",
  "laminated-shopping-bags": "Laminated Shopping Bag",
  "canvas-shopping-bags": "Canvas Shopping Bag",
  "non-woven-shopping-bags": "Non-Woven Shopping Bag",
  "drawstring-backpacks": "Drawstring Backpack",
  "gym-drawstring-bags": "Gym Drawstring Bag",
  "cotton-drawstring-bags": "Cotton Drawstring Bag",
  "non-woven-drawstring-bags": "Non-Woven Drawstring Bag",
  "drawstring-pouches": "Drawstring Pouch",
  "shoe-bags": "Shoe Bag",
  "casual-backpacks": "Casual Backpack",
  "business-backpacks": "Business Backpack",
  "laptop-backpacks": "Laptop Backpack",
  "school-backpacks": "School Backpack",
  "travel-backpacks": "Travel Backpack",
  "hiking-backpacks": "Hiking Backpack",
  "gym-duffel-bags": "Gym Duffel Bag",
  "sports-bags": "Sports Bag",
  "travel-duffel-bags": "Travel Duffel Bag",
  "team-bags": "Team Bag",
  "foldable-duffel-bags": "Foldable Duffel Bag",
  "cooler-bags": "Cooler Bag",
  "lunch-bags": "Lunch Bag",
  "insulated-shopping-bags": "Insulated Shopping Bag",
  "picnic-bags": "Picnic Bag",
  "food-delivery-bags": "Food Delivery Bag",
  "cooler-backpacks": "Cooler Backpack",
  "cosmetic-pouches": "Cosmetic Pouch",
  "makeup-bags": "Makeup Bag",
  "toiletry-bags": "Toiletry Bag",
  "travel-wash-bags": "Travel Wash Bag",
  "beauty-organizer-bags": "Beauty Organizer Bag",
  "laptop-sleeves": "Laptop Sleeve",
  "laptop-bags": "Laptop Bag",
  "tablet-sleeves": "Tablet Sleeve",
  "electronics-organizer-bags": "Electronics Organizer Bag",
  "cable-organizer-bags": "Cable Organizer Bag",
  "packing-cubes": "Packing Cube",
  "travel-organizers": "Travel Organizer",
  "garment-bags": "Garment Bag",
  "laundry-bags": "Laundry Bag",
  "shoe-organizers": "Shoe Organizer",
  "kraft-paper-bags": "Kraft Paper Bag",
  "retail-paper-bags": "Retail Paper Bag",
  "gift-paper-bags": "Gift Paper Bag",
  "luxury-paper-bags": "Luxury Paper Bag",
  "food-paper-bags": "Food Paper Bag",
  "mesh-bags": "Mesh Bag",
  "pvc-bags": "PVC Bag",
  "wet-bags": "Wet Bag",
  "pet-bags": "Pet Bag",
  "tool-bags": "Tool Bag",
  "automotive-storage-bags": "Automotive Storage Bag",
  "crossbody-sling-bags": "Crossbody Bag",
  "waist-running-bags": "Waist Bag",
  "gun-tactical-pouches": "Tactical Pouch",
};

/**
 * Secondary keyword patterns per main category. `{T}` is the SUBCATEGORY
 * title in plural form, so the pattern reads as a real search phrase:
 * "Custom Canvas Tote Bags", "Wholesale Canvas Tote Bags".
 */
const SECONDARY_PATTERNS = {
  "tote-bags": ["Custom {T}", "Wholesale {T}", "Branded {T}"],
  "shopping-bags": ["Reusable {T}", "Custom Logo {T}", "Wholesale {T}"],
  "drawstring-bags": ["Custom {T}", "Logo Printed {T}", "Wholesale {T}"],
  "backpacks": ["Custom {T}", "Wholesale {T}", "Branded {T}"],
  "duffel-sports-bags": ["Custom {T}", "Bulk {T}", "Printed {T}"],
  "cooler-insulated-bags": ["Insulated {T}", "Custom Logo {T}", "Wholesale {T}"],
  "cosmetic-toiletry-bags": ["Custom {T}", "Private Label {T}", "Wholesale {T}"],
  "laptop-tech-bags": ["Custom {T}", "Padded {T}", "Branded {T}"],
  "travel-organizer-bags": ["Custom {T}", "Travel {T}", "Wholesale {T}"],
  "paper-bags": ["Custom {T}", "Printed {T}", "Wholesale {T}"],
  "specialty-functional-bags": ["Custom {T}", "Heavy-Duty {T}", "Bulk {T}"],
};

/** Readable application labels keyed by the use-case slugs. */
export const APPLICATION_LABELS = {
  "food-delivery": "Food delivery",
  promotional: "Promotional merchandise",
  "fashion-retail": "Fashion retail",
  "travel-tourism": "Travel and tourism",
  "sports-fitness": "Sports and fitness",
  "beauty-care": "Beauty and personal care",
  pet: "Pet brands and accessories",
  "business-tech": "Business and technology",
  "school-kids": "School and kids",
  "medical-professional": "Medical and professional",
  "tools-industrial": "Tools and industrial",
  "events-organisations": "Events and organisations",
  "retail-store": "Retail store",
  "reusable-shopping": "Reusable shopping",
  "gift-festive": "Gifting and festive",
  "special-uses": "Specialised uses",
  "automotive-storage": "Automotive storage",
};

/** Lower-case application phrases used inside product descriptions. */
const USE_PHRASES = {
  "food-delivery": "food delivery and takeaway",
  promotional: "promotional merchandise programmes",
  "fashion-retail": "retail collections and private-label ranges",
  "travel-tourism": "travel and outdoor programmes",
  "sports-fitness": "sports, gym and club kit",
  "beauty-care": "beauty and skincare brands",
  pet: "pet brands and accessories",
  "business-tech": "corporate gifting and business travel",
  "school-kids": "school and campus programmes",
  "medical-professional": "clinical and professional use",
  "tools-industrial": "tool and industrial storage",
  "events-organisations": "events and exhibitions",
  "retail-store": "retail and in-store merchandising",
  "reusable-shopping": "reusable shopping programmes",
  "gift-festive": "gifting and festive packaging",
  "special-uses": "specialised and one-off projects",
  "automotive-storage": "automotive and vehicle storage",
};

/**
 * Structural facts extracted from the product's own title and specification
 * block. Only attributes that describe how the bag is built are kept —
 * marketing adjectives from the source marketplace are dropped.
 */
const STRUCTURE_RULES = [
  ["zip closure", /\bzip(?:per)?\b(?!\s*lock)|closure:\s*zip/i],
  ["drawstring closure", /\bdrawstring\b|\bcinch\b/i],
  ["buckle closure", /\bbuckle\b/i],
  ["snap closure", /\bsnap\b|\bpress stud\b|\bbutton\b/i],
  ["magnetic closure", /\bmagnetic\b/i],
  ["hook-and-loop closure", /\bvelcro\b|\bhook-and-loop\b|\bhook\s*&\s*loop\b/i],
  ["rope handles", /\brope handle|\brope carry|\bjute handle/i],
  ["webbing handles", /\bwebbing handle|\bwebbing carry|\bwebbing strap/i],
  ["reinforced handles", /\breinforced\b|\bbar[\s-]?tack/i],
  ["shoulder strap", /\bshoulder strap/i],
  ["trolley sleeve", /\btrolley sleeve/i],
  ["reinforced base", /\breinforced base|\bboxed base|\bflat base|\bsquare base/i],
  ["gusseted body", /\bgusset/i],
  ["padded back panel", /\bair[\s-]?cushion|\bback panel|\bshoulder pad/i],
  [
    "foam padding",
    /\bfoam\s*(?:padding|back|panel|liner)|\beva\s*(?:foam|back|panel)|\bpeva\s*(?:liner|foam|back)|\bpuffer\b/i,
  ],
  ["mesh panel", /\bmesh\s*(?:panel|pocket|side|section|back)\b/i],
  ["lined interior", /\blining\b|\blined\b/i],
  ["divider pockets", /\bdivider\b|\bcompartmental/i],
  ["zip pocket", /\bpocket/i],
  ["expandable", /\bexpandable|\bexpands\b/i],
  ["foldable", /\bfoldable|\bfold[\s-]?away|\bfoldable design/i],
  ["laminated", /\blaminat/i],
  ["quilted", /\bquilt/i],
  ["insulated", /\binsulated|\bthermal\b|\bfoil[\s-]?lining|\bpeva liner/i],
  ["water-resistant", /\bwater[\s-]?resistant|\bwater[\s-]?repellent|\bcoated waterproof/i],
  ["transparent", /\btransparent\b|\bclear\b/i],
  ["reflective", /\breflective/i],
  ["shoe compartment", /\bshoe compartment|\bventilated shoe/i],
  ["wheel set", /\bwheel\b|\btrolley\b/i],
];

/**
 * Spec-sheet fields that describe how the bag is built. The scraper stores
 * them as "Key specifications — Closure Type: Zipper; Lining Material: …".
 * The field names below are the ones the marketplace actually publishes.
 */
const STRUCTURE_SPEC_FIELDS = [
  "closure type",
  "feature",
  "interior",
  "lining material",
  "carrying system",
  "number of compartments",
];

/** Words that must never appear in a product name. */
const BANNED_NAME_WORDS = [
  "oem", "odm", "manufacturer", "factory", "supplier", "wholesale", "custom",
  "customized", "customised", "cheap", "best", "top", "high quality",
  "hot selling", "bsci", "sgs", "eco-friendly", "eco friendly", "recycled",
  "free sample", "100%", "price", "promotional", "business", "gift",
  "fashion", "shopping", "travel", "daily", "portable", "durable",
  "waterproof", "lightweight", "fashionable", "new", "hot", "2025", "2026",
];

/** Generic bag vocabulary that never helps to tell two products apart. */
const NOISE_TOKENS = new Set([
  "bag", "bags", "pouch", "pouches", "tote", "totes", "pack", "packs", "case",
  "cases", "sack", "sacks", "holder", "holders", "backpack", "backpacks",
  "sleeve", "sleeves", "cover", "covera", "carryall", "purse", "basket",
  "shopping", "carry", "organizer", "organiser", "storage", "for", "with",
  "the", "and", "from", "your", "our", "this", "that", "type", "style",
  "fashion", "fashionable", "trend", "trendy", "modern", "classic", "casual",
  "simple", "basic", "high", "quality", "best", "top", "new", "hot", "sale",
  "cheap", "wholesale", "custom", "customized", "customised", "customize",
  "logo", "printed", "print", "printing", "personalized", "personalised",
  "wholesaleprice", "us", "piece", "pieces", "pcs", "pc", "set", "sets",
  "large", "small", "medium", "mini", "big", "extra", "super", "nice",
  "good", "multi", "multi-function", "multifunction", "multipurpose",
  "eco", "friendly", "environment", "environmental", "recycle", "recycled",
  "premium", "luxury", "luxurious", "elegant", "fashionstyle", "fine",
  "drawstring", "cinch", "cord", "string", "inch", "inches", "cm", "size",
  "layer", "double", "single", "net", "color", "colour", "multicolor",
  "pattern", "theme", "outdoor", "indoor", "unisex", "mens", "womens",
  "boys", "girls", "women", "men", "kids", "childrens", "children", "adult",
  "gift", "gifts", "travel", "business", "promotional",
  "wholesales", "factory", "manufacturer", "supplier", "oem", "odm",
  "stain", "ribbon", "colorful", "velvet", "beach", "sturdy", "portable",
  "protective", "dustproof", "breathable", "dust", "cover", "protector",
  "wrap", "pet", "puppy", "dog", "cat", "tool", "wrench", "gun", "rifle",
  "ammo", "tactical", "military", "shooting", "hunting", "huntingbag",
  "handle", "handles", "blank", "wedding", "christmas", "birthday",
  "halloween", "easter", "anniversary", "corporate", "conference", "meeting",
  "shopping", "supermarket", "market", "store", "mall", "retailer",
  "promotion", "promotions", "packaging", "package", "series", "grade",
  "stock", "batch", "item", "items", "goods", "product", "products",
]);

/** Material words that already identify the fabric, not the product type. */
const MATERIAL_TOKENS = new Set([
  "cotton", "canvas", "polyester", "nylon", "oxford", "non", "woven",
  "nonwoven", "jute", "hessian", "burlap", "kraft", "paper", "dupont",
  "pu", "pvc", "vinyl", "felt", "mesh", "silk", "linen", "muslin", "eva",
  "peva", "tpu", "corduroy", "aluminium", "aluminum", "foil", "leather",
  "waterproof", "recycled", "organic", "poly", "cloth", "fabric", "textile",
  "ripstop", "satin", "denim", "fleece", "tweed", "suede", "fur",
]);

/** Material phrase -> adjective used in sentences. */
const MATERIAL_ADJECTIVE = {
  "Non-Woven": "non-woven",
  "Cotton Canvas": "cotton canvas",
  Canvas: "canvas",
  Cotton: "cotton",
  Jute: "jute",
  "Kraft Paper": "kraft paper",
  "DuPont Paper": "paper",
  PVC: "PVC",
  PU: "PU",
  Oxford: "oxford",
  Felt: "felt",
  Nylon: "nylon",
  Polyester: "polyester",
  Mesh: "mesh",
  "Aluminium Foil": "aluminium foil",
  Corduroy: "corduroy",
  Leather: "leather",
  Paper: "paper",
  TPU: "TPU",
  EVA: "EVA",
};

/**
 * Material families. Two materials from the same family can be combined in
 * one product name; two from different "hard" families cannot (a jute tote
 * is not a cotton tote).
 */
const MATERIAL_FAMILY = {
  cotton: "natural",
  linen: "natural",
  muslin: "natural",
  jute: "natural",
  hessian: "natural",
  burlap: "natural",
  silk: "natural",
  canvas: "fabric",
  felt: "fabric",
  mesh: "fabric",
  corduroy: "fabric",
  ripstop: "fabric",
  non: "fabric",
  woven: "fabric",
  polyester: "synthetic",
  nylon: "synthetic",
  oxford: "synthetic",
  pu: "film",
  pvc: "film",
  tpu: "film",
  eva: "film",
  peva: "film",
  paper: "sheet",
  kraft: "sheet",
  aluminium: "sheet",
  aluminum: "sheet",
  foil: "sheet",
  leather: "hide",
};

/** Descriptors that may be used to tell two products in a family apart. */
const DESCRIPTOR_WORDS = new Set([
  "black", "white", "red", "blue", "green", "pink", "yellow", "brown",
  "grey", "gray", "beige", "navy", "purple", "orange", "khaki", "silver",
  "gold", "plaid", "striped", "floral", "camo", "camouflage", "two", "tone",
  "blank", "recycled", "reusable", "foldable", "folding", "waterproof",
  "lightweight", "heavy", "thick", "thin", "extra", "large", "small",
  "medium", "mini", "big", "jumbo", "leather", "metal", "aluminium",
  "aluminum", "bamboo", "wheat", "straw", "palm", "vintage", "retro",
  "classic", "printed", "plain", "natural", "soft", "hard", "square",
  "round", "oval", "vertical", "horizontal", "tall", "wide", "compact",
]);

/** Acronyms that take "a", not "an". */
const CONSONANT_SOUND_ACRONYMS = new Set(["pvc", "pu", "eva", "peva", "tpu", "pet"]);

/** Split a phrase into lower-case word tokens. */
function wordSet(text) {
  return new Set(
    String(text ?? "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );
}

/** Do the two phrases share at least one significant word? */
function overlaps(a, b) {
  const wb = wordSet(b);
  for (const token of wordSet(a)) {
    if (wb.has(token)) return true;
  }
  return false;
}

/**
 * The material adjective for a product. Falls back to the first listed
 * material when the phrase table has no match, and to "" when nothing is
 * known — copy must never invent a material.
 */
export function materialAdjective(materials, specMaterial) {
  const phrase = materialPhrase(materials, specMaterial);
  if (phrase !== "Mixed") return MATERIAL_ADJECTIVE[phrase] ?? phrase.toLowerCase();
  const first = (materials ?? []).find(Boolean);
  if (!first) return "";
  const clean = String(first).trim().toLowerCase();
  if (!clean || clean.length > 24 || /[^a-z\s-]/.test(clean)) return "";
  return clean;
}

/** Shorten a size string to a readable dimension. */
function formatSize(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  const dimension = text.match(
    /(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)(?:\s*[x×*]\s*(\d+(?:\.\d+)?))?/i,
  );
  if (dimension) {
    const parts = [dimension[1], dimension[2], dimension[3]].filter(Boolean);
    if (parts.some((part) => Number(part) > 500)) return "";
    return `${parts.join(" × ")} cm`;
  }
  const litres = text.match(/(\d+(?:\.\d+)?)\s*(?:l|litre|liter)\b/i);
  if (litres) return `${litres[1]}L`;
  return "";
}

/** Read a dimension straight out of the raw title. */
function dimensionFromText(text) {
  const match = String(text ?? "").match(
    /(\d{1,3}(?:\.\d+)?)\s*[x×*]\s*(\d{1,3}(?:\.\d+)?)(?:\s*[x×*]\s*(\d{1,3}(?:\.\d+)?))?\s*cm/i,
  );
  if (!match) return "";
  const parts = [match[1], match[2], match[3]].filter(Boolean);
  if (parts.some((part) => Number(part) > 500)) return "";
  return `${parts.join(" × ")} cm`;
}

/**
 * The published size of a product, quoted the way the source states it.
 *
 * The marketplace publishes size bands ("Medium(30-50cm)", "Large(>50cm)"),
 * plain dimensions, litre capacities and inch lengths. Each is turned into a
 * phrase that can be dropped into a sentence without overstating the value.
 */
export function sizePhrase(values) {
  const list = (Array.isArray(values) ? values : [values])
    .filter(Boolean)
    .flatMap((value) => String(value).split(/[,;|]/))
    .map((value) => value.trim())
    .filter(Boolean);
  for (const text of list) {
    if (!text) continue;

    const band = text.match(
      /^(.+?)\s*\(\s*(\d+(?:\.\d+)?)\s*[-–—~]\s*(\d+(?:\.\d+)?)\s*cm\s*\)$/i,
    );
    if (band) {
      return `${lowerArticle(band[1])} ${band[1].toLowerCase()} size (${band[2]}–${band[3]} cm)`;
    }

    const over = text.match(/^(.+?)\s*\(\s*>\s*(\d+(?:\.\d+)?)\s*cm\s*\)$/i);
    if (over) {
      return `${lowerArticle(over[1])} ${over[1].toLowerCase()} size (over ${over[2]} cm)`;
    }

    const under = text.match(/^(.+?)\s*\(\s*max[^)]*?<\s*(\d+(?:\.\d+)?)\s*cm\s*\)$/i);
    if (under) {
      return `${lowerArticle(under[1])} ${under[1].toLowerCase()} size (under ${under[2]} cm)`;
    }

    const dimension = text.match(
      /(\d+(?:\.\d+)?)\s*[dwlh]?\s*[x×*]\s*(\d+(?:\.\d+)?)(?:\s*[dwlh]?\s*[x×*]\s*(\d+(?:\.\d+)?))?\s*(cm|mm|inch(?:es)?|in|centimet(?:er|re)s?|met(?:er|re)s?)?/i,
    );
    if (dimension) {
      const parts = [dimension[1], dimension[2], dimension[3]].filter(Boolean);
      if (!parts.some((part) => Number(part) > 500)) {
        const unit = dimension[4] ? unitPhrase(dimension[4]) : "";
        return unit ? `${parts.join(" × ")} ${unit} size` : `${parts.join(" × ")} size`;
      }
    }

    const litreRange = text.match(
      /(\d+(?:\.\d+)?)\s*[-–—~]\s*(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i,
    );
    if (litreRange) {
      return `a capacity of ${litreRange[1]} to ${litreRange[2]} litres`;
    }

    const belowLitres = text.match(/^below\s*(\d+(?:\.\d+)?)\s*l(?:itre|iter)?/i);
    if (belowLitres) {
      return `a capacity up to ${belowLitres[1]} litres`;
    }

    const litres = text.match(/(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i);
    if (litres) {
      return `a ${litres[1]} litre capacity`;
    }

    const belowInches = text.match(/^below\s*(\d+(?:\.\d+)?)\s*(?:inch|inches|in)\b/i);
    if (belowInches) {
      return `a size under ${belowInches[1]} inches`;
    }

    const inches = text.match(/(\d+(?:\.\d+)?)\s*(?:inch|inches|in)\b/i);
    if (inches) {
      return `a ${inches[1]} inch size`;
    }

    const label = text.match(/^(extra\s+large|large|medium|small|mini|xl)\b/i);
    if (label) {
      return `${lowerArticle(label[1])} ${label[1].toLowerCase()} size`;
    }
  }
  return "";
}

/** The article for a phrase inside a sentence, in lower case. */
function lowerArticle(phrase) {
  return articleFor(phrase).toLowerCase();
}

/** Normalise a dimension unit to the form used in the copy. */
function unitPhrase(unit) {
  const lower = String(unit).toLowerCase();
  if (lower.startsWith("cm") || lower.startsWith("centimet")) return "cm";
  if (lower.startsWith("mm")) return "mm";
  if (lower.startsWith("met")) return "m";
  return "inch";
}

/** Capitalise a token list into a readable phrase. */
function titleCase(tokens) {
  return tokens
    .map((token) =>
      token
        .split(/[-/]/)
        .map((part) =>
          part.length <= 3 && part !== "pet" && part !== "eco"
            ? part.toUpperCase()
            : part.charAt(0).toUpperCase() + part.slice(1),
        )
        .join("-"),
    )
    .join(" ");
}

/** The English article for a phrase. */
export function articleFor(phrase) {
  const first = String(phrase ?? "").trim().split(/\s+/)[0] ?? "";
  const lower = first.toLowerCase();
  if (!lower) return "A";
  if (CONSONANT_SOUND_ACRONYMS.has(lower)) return "A";
  if (lower.startsWith("uni") || lower.startsWith("usu") || lower.startsWith("use")) {
    return "A";
  }
  return "aeiou".includes(lower[0]) ? "An" : "A";
}

/**
 * Pull a distinguishing feature phrase out of the raw title so two products
 * in the same subcategory do not end up with the same name.
 *
 * Only structural features qualify. Dimensions and capacities are weak
 * identifiers, so they are used as a name suffix instead.
 */
export function featurePhrase(product, sub, base = "") {
  const text = String(product.name ?? "");
  const lower = text.toLowerCase();

  const candidates = [
    ["Roll-Top", /roll[\s-]?top/],
    ["Foldable", /foldable|fold[\s-]?away|folding/],
    ["Insulated", /insulated|thermal|cooler/],
    ["Water-Resistant", /water[\s-]?resistant|water[\s-]?repellent/],
    ["Structured", /structured|gusset|box(?:ed)?[\s-]?base/],
    ["Laminated", /laminat/],
    ["Jute-Bottom", /jute[\s-]?bottom|hessian/],
    ["Rope-Handle", /rope[\s-]?handle|rope[\s-]?carry/],
    ["Reinforced", /reinforced|bar[\s-]?tack|heavy[\s-]?duty/],
    ["Padded", /padded|cushioned|air[\s-]?cushion/],
    ["Reflective", /reflective/],
    ["Transparent", /transparent|\bclear\b/],
    ["Magnetic", /magnetic/],
    ["Quilted", /quilted/],
    ["Expandable", /expandable/],
  ];

  const baseWords = wordSet(base);
  const subWords = wordSet(sub);

  for (const [label, pattern] of candidates) {
    if (!pattern.test(lower)) continue;
    const labelWords = wordSet(label);
    // Skip the label when the subcategory or the base name already says it.
    let redundant = false;
    for (const token of labelWords) {
      if (baseWords.has(token) || subWords.has(token)) {
        redundant = true;
        break;
      }
    }
    if (redundant) continue;
    return label;
  }

  return "";
}

/**
 * Extract the meaningful, type-free words from the source title. They are
 * the only honest way to tell two same-subcategory products apart.
 *
 * A colour, shape or finish word is preferred because it is unambiguous. A
 * generic noun from the raw listing is only used when no descriptor exists.
 */
export function distinguishingWords(product, sub, feature, base = "") {
  const source = String(product.source_title || product.name || "");
  const tokens = source
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const featureWords = wordSet(feature);
  const subWords = wordSet(sub);
  const baseWords = wordSet(base);

  const descriptors = [];
  const generic = [];
  for (const token of tokens) {
    if (token.length < 3) continue;
    if (featureWords.has(token)) continue;
    if (MATERIAL_TOKENS.has(token)) continue;
    if (BANNED_NAME_WORDS.includes(token)) continue;
    if (/^\d+$/.test(token)) continue;
    if (NOISE_TOKENS.has(token)) continue;
    if (descriptors.includes(token) || generic.includes(token)) continue;
    // The category name already carries these words — repeating them would
    // produce "Foldable Reusable Cotton Canvas Foldable Tote Bag".
    if (subWords.has(token) || baseWords.has(token)) continue;
    if (DESCRIPTOR_WORDS.has(token)) {
      if (descriptors.length < 2) descriptors.push(token);
      continue;
    }
    // A noun that is not part of the category vocabulary can still identify
    // a product, e.g. "hammock", "saddle", "picnic".
    if (generic.length < 2) generic.push(token);
  }

  const picked = descriptors.length ? descriptors : generic;
  return picked.slice(0, 2);
}

/**
 * Every material family present in a phrase. A phrase that mixes families
 * ("cotton canvas") is a blend and may be combined with any category; a
 * phrase with one family conflicts with a category of a different family.
 */
function familiesOf(phrase) {
  const families = new Set();
  for (const token of wordSet(phrase)) {
    const family = MATERIAL_FAMILY[token];
    if (family) families.add(family);
  }
  return families;
}

/**
 * Can the material be used together with the category name?
 *
 * A jute tote is not a cotton tote, so the material prefix is dropped when
 * the two come from different families. Blends and unknown materials are
 * always allowed.
 */
export function materialAgrees(material, base) {
  if (!material) return false;
  if (overlaps(material, base)) return false;
  const materialFamilies = familiesOf(material);
  const baseFamilies = familiesOf(base);
  if (materialFamilies.size !== 1 || baseFamilies.size !== 1) return true;
  return materialFamilies.has(baseFamilies.values().next().value);
}

/**
 * Build a unique, factual product name.
 *
 * @param {object} product  the product record
 * @param {string} sub      the subcategory slug
 * @param {Set<string>} used  names already taken in this run
 */
export function buildName(product, sub, used) {
  const base = SUB_SINGULAR[sub] ?? "Bag";
  const specs = parseSpecs(product.description);
  const material = materialPhrase(product.materials, specs.material);
  const feature = featurePhrase(product, sub, base);

  const words = distinguishingWords(product, sub, feature, base);
  const qualifier = words.length ? titleCase(words) : "";

  const rawTitle = product.source_title || product.name || "";
  const size =
    formatSize(specs.size) ||
    dimensionFromText(rawTitle) ||
    formatSize(product.sizes?.[0]);
  const capacity = formatSize(specs.capacity);

  // A product may not carry two materials from different families, so the
  // material prefix is only used when it agrees with the base name.
  const materialUsable = material !== "Mixed" && materialAgrees(material, base);

  const candidates = [];
  if (feature && !overlaps(feature, base)) {
    candidates.push(`${feature} ${base}`);
    if (materialUsable && !overlaps(feature, material)) {
      candidates.push(`${feature} ${material} ${base}`);
    }
  }
  if (materialUsable && !overlaps(material, qualifier)) {
    candidates.push(`${material} ${base}`);
  }
  if (qualifier) {
    candidates.push(`${qualifier} ${base}`);
    if (feature && !overlaps(feature, qualifier) && !overlaps(feature, base)) {
      candidates.push(`${feature} ${qualifier} ${base}`);
    }
    if (materialUsable && !overlaps(material, qualifier)) {
      candidates.push(`${qualifier} ${material} ${base}`);
    }
  }
  candidates.push(base);
  if (size) candidates.push(`${base} ${size}`);
  if (capacity) candidates.push(`${base} ${capacity}`);
  if (size && qualifier) candidates.push(`${qualifier} ${base} ${size}`);

  for (const candidate of candidates) {
    if (!used.has(candidate.toLowerCase())) {
      used.add(candidate.toLowerCase());
      return candidate;
    }
  }

  // Last resort: a catalogue model number keeps the name unique and honest.
  let model = 1;
  for (const entry of used) {
    if (entry.startsWith(`${base.toLowerCase()} model `)) model += 1;
  }
  const fallback = `${base} Model ${String(model).padStart(2, "0")}`;
  used.add(fallback.toLowerCase());
  return fallback;
}

/**
 * Structural attributes of the product, taken from the title and the
 * specification block. Marketing adjectives are deliberately excluded.
 */
export function structureFacts(product) {
  const specs = parseSpecs(product.description);
  const haystack = [
    product.name,
    product.source_title,
    specs.style,
    specs.material,
    ...STRUCTURE_SPEC_FIELDS.map((field) => specs[field]),
  ]
    .filter(Boolean)
    .join(" · ");

  const facts = [];
  for (const [label, pattern] of STRUCTURE_RULES) {
    if (pattern.test(haystack) && !facts.includes(label)) facts.push(label);
  }
  return facts.slice(0, 4);
}

/**
 * Drop structural facts that the new product name already states — the copy
 * must not say the same thing twice.
 */
export function filterStructure(facts, name) {
  const nameWords = wordSet(name);
  return (facts ?? []).filter((fact) => {
    const factWords = wordSet(fact);
    for (const token of factWords) {
      if (nameWords.has(token)) return false;
    }
    return true;
  });
}

/** Join a list of phrases into a readable English list. */
function joinList(items) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Readable noun phrases for the structural labels. */
const STRUCTURE_PHRASES = {
  foldable: "a foldable design",
  expandable: "an expandable design",
  laminated: "a laminated finish",
  quilted: "a quilted panel",
  insulated: "an insulated lining",
  transparent: "a transparent panel",
  reflective: "a reflective strip",
  "water-resistant": "a water-resistant finish",
  "mesh panel": "a mesh panel",
  "lined interior": "a lined interior",
  "gusseted body": "a gusseted body",
  "zip pocket": "a zip pocket",
  "divider pockets": "divider pockets",
  "reinforced base": "a reinforced base",
  "reinforced handles": "reinforced handles",
  "shoulder strap": "a shoulder strap",
  "trolley sleeve": "a trolley sleeve",
  "padded back panel": "a padded back panel",
  "foam padding": "foam padding",
  "shoe compartment": "a shoe compartment",
  "wheel set": "a wheel set",
  "zip closure": "a zip closure",
  "drawstring closure": "a drawstring closure",
  "buckle closure": "a buckle closure",
  "snap closure": "a snap closure",
  "magnetic closure": "a magnetic closure",
  "hook-and-loop closure": "a hook-and-loop closure",
  "rope handles": "rope handles",
  "webbing handles": "webbing handles",
};

/** Normalise the raw customisation strings into short English phrases. */
export function customizationFacts(customizations) {
  const out = [];
  for (const raw of customizations ?? []) {
    const text = String(raw);
    const lower = text.toLowerCase();
    let label = "";
    if (lower.includes("embroidery") || lower.includes("embroider")) {
      label = "embroidery";
    } else if (lower.includes("woven label") || lower.includes("label")) {
      label = "woven labels";
    } else if (lower.includes("patch") || lower.includes("badge")) {
      label = "patches and badges";
    } else if (lower.includes("heat transfer")) {
      label = "heat transfer";
    } else if (lower.includes("sublimation")) {
      label = "sublimation printing";
    } else if (lower.includes("colour") || lower.includes("color")) {
      label = "colour matching";
    } else if (lower.includes("size") || lower.includes("dimension")) {
      label = "custom sizing";
    } else if (
      lower.includes("screen") ||
      lower.includes("print") ||
      lower.includes("logo") ||
      lower.includes("artwork") ||
      lower.includes("silk")
    ) {
      label = "logo printing";
    } else if (lower.includes("handle") || lower.includes("hardware")) {
      label = "handle and hardware options";
    } else if (lower.includes("zip pull") || lower.includes("zipper")) {
      label = "zip pull options";
    } else if (lower.includes("packag")) {
      label = "custom packaging";
    }
    if (label && !out.includes(label)) out.push(label);
  }
  return out.slice(0, 4);
}

/**
 * Build a factual product description.
 *
 * @param {object} product the product record
 * @param {string} name    the new product name
 * @param {string} sub     the subcategory slug
 * @param {object} options { lead, structure, customisations }
 */
export function buildDescription(product, name, sub, options = {}) {
  const base = (SUB_SINGULAR[sub] ?? "Bag").toLowerCase();
  const specs = parseSpecs(product.description);
  const material = materialAdjective(product.materials, specs.material);

  const structure = filterStructure(
    options.structure?.length ? options.structure : structureFacts(product),
    name,
  );
  const customisations = options.customisations ?? customizationFacts(product.customizations);

  const usePhrases = (product.use_cases ?? [])
    .map((slug) => USE_PHRASES[slug])
    .filter(Boolean)
    .slice(0, 3);

  const rawTitle = product.source_title || product.name || "";
  const size = sizePhrase([
    specs.size,
    dimensionFromText(rawTitle),
    ...(product.sizes ?? []),
  ]);
  const capacity = formatSize(specs.capacity);

  // Sentence 1 — material and structure.
  let sentence1;
  if (options.lead) {
    sentence1 = options.lead;
  } else {
    // The material is only stated when it agrees with the category name —
    // a jute tote is not a cotton tote.
    const useMaterial = material && materialAgrees(material, SUB_SINGULAR[sub] ?? "Bag");
    const subject = useMaterial ? `${material} ${base}` : base;
    const bits = structure.map((fact) => STRUCTURE_PHRASES[fact] ?? fact);
    if (capacity && !bits.some((bit) => overlaps(bit, base))) bits.push(`${capacity} capacity`);
    sentence1 = bits.length
      ? `${articleFor(subject)} ${subject} with ${joinList(bits)}.`
      : `${articleFor(subject)} ${subject}.`;
  }

  // Sentence 2 — the published size.
  const sentence2 = size ? `Offered in ${size}.` : "";

  // Sentence 3 — where it is used.
  const sentence3 = usePhrases.length
    ? `Suitable for ${joinList(usePhrases)}.`
    : "Suitable for wholesale and promotional bag programmes.";

  // Sentence 4 — what can be branded and the order terms.
  // A sample MOQ of one or two pieces is a marketplace artefact, not a
  // wholesale order term, so it is not published.
  const moq = Number(product.moq);
  const moqText = Number.isFinite(moq) && moq >= 5 ? `MOQ ${moq} pieces per colour` : "";
  const leadDays = Number(product.lead_time_days);
  const leadText =
    Number.isFinite(leadDays) && leadDays > 0 ? `${leadDays} day lead time` : "";
  const customText = customisations.length ? joinList(customisations) : "logo printing";
  const terms = [moqText, leadText].filter(Boolean);
  const sentence4 = terms.length
    ? `Custom options include ${customText}, with ${joinList(terms)}.`
    : `Custom options include ${customText}.`;

  return [sentence1, sentence2, sentence3, sentence4].filter(Boolean).join(" ");
}

/** Cut a sentence at a word boundary without leaving dangling words. */
function trimSentence(text, max) {
  if (text.length <= max) return text;
  let cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  if (space > 40) cut = cut.slice(0, space);
  cut = cut.replace(/[\s,;:.—-]+$/, "");
  cut = cut.replace(/\b(and|or|for|with|the|a|an|to|in|of|by)$/i, "");
  return `${cut.replace(/[\s,;:.—-]+$/, "")}.`;
}

/** SEO title, meta description and keyword set for one product. */
export function buildSeo(product, name, sub, mainCategory, subTitle) {
  const material = materialAdjective(product.materials, parseSpecs(product.description).material);
  const singular = SUB_SINGULAR[sub] ?? "Bag";
  const plural = subTitle ?? singular;

  const pattern =
    SECONDARY_PATTERNS[mainCategory] ?? SECONDARY_PATTERNS["specialty-functional-bags"];
  const secondaries = pattern
    .map((template) => template.replace("{T}", plural))
    .filter((keyword) => keyword.trim().length > 3);

  if (material && !overlaps(material, plural)) {
    const candidate = `${titleCase(material.split(" "))} ${plural}`;
    if (!secondaries.some((keyword) => keyword.toLowerCase() === candidate.toLowerCase())) {
      secondaries.push(candidate);
    }
  }

  const brand = "OEMBagsFactory";
  const suffix = ` | ${brand}`;
  const titleBudget = 60 - suffix.length;
  let seoTitle = `${name}${suffix}`;
  if (seoTitle.length > 60) {
    const trimmed = name.slice(0, titleBudget);
    const cut = trimmed.lastIndexOf(" ");
    seoTitle = `${(cut > 20 ? trimmed.slice(0, cut) : trimmed).trim()}${suffix}`;
  }

  if (!sub) {
    return {
      primary: name,
      secondaries: [],
      seoTitle: name.length > 60 ? name.slice(0, 57) : name,
      metaDescription: trimSentence(
        `${name} is being retired from the main catalogue.`,
        155,
      ),
      h1: name,
    };
  }

  const useText = (product.use_cases ?? [])
    .slice(0, 2)
    .map((slug) => USE_PHRASES[slug] ?? slug.replace(/-/g, " "))
    .join(" and ");
  const subject =
    material && materialAgrees(material, singular)
      ? `${material} ${singular.toLowerCase()}`
      : singular.toLowerCase();
  const moq = Number(product.moq);
  const moqText = Number.isFinite(moq) && moq >= 5 ? `MOQ ${moq} pieces per colour.` : "";

  const segments = [
    `${name} — ${subject} for ${useText || "wholesale and promotional programmes"}.`,
    moqText,
    "Ready-made wholesale stock or custom logo runs.",
  ].filter(Boolean);

  let metaDescription = "";
  for (const segment of segments) {
    const candidate = metaDescription ? `${metaDescription} ${segment}` : segment;
    if (candidate.length <= 155) {
      metaDescription = candidate;
      continue;
    }
    if (!metaDescription) {
      metaDescription = trimSentence(segment, 155);
    }
    break;
  }

  return {
    primary: name,
    secondaries,
    seoTitle,
    metaDescription,
    h1: name,
  };
}

export { materialPhrase, parseSpecs };
