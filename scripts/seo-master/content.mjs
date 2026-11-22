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
import {
  PHRASE_KINDS,
  capitalizePhrase,
  qualifierPhrases,
  wordSet,
} from "./vocabulary.mjs";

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
 * Closure values that describe something other than how the bag closes.
 * A top handle is a carry, an open top has no closure at all.
 */
const NON_CLOSURE_VALUES = new Set([
  "top handle", "shoulder", "open", "open top", "none", "no closure",
  "other", "durable", "pull on", "string",
]);

/** Closures read from a single published closure value. */
const CLOSURE_SPEC_RULES = [
  ["zip closure", /\bzip(?:per)?s?\b/i],
  ["drawstring closure", /\bdrawstring\b|\bcinch\b/i],
  ["magnetic closure", /\bmagnetic\b/i],
  ["hook-and-loop closure", /\bvelcro\b|\bhook[\s-]*(?:and|&)[\s-]*loop\b/i],
  ["buckle closure", /\bbuckle\b/i],
  ["snap closure", /\bsnap\b|\bpress stud\b/i],
  ["button closure", /\bbutton\b/i],
  ["clasp closure", /\bclasp\b/i],
];

/** Closures the product's own title states outright. */
const CLOSURE_TITLE_RULES = [
  ["zip closure", /\bzip(?:per)?\s+closure\b/i],
  ["drawstring closure", /\bdrawstring\s+closure\b/i],
  ["magnetic closure", /\bmagnetic\s+closure\b/i],
  [
    "hook-and-loop closure",
    /\b(?:velcro|hook[\s-]*(?:and|&)[\s-]*loop)\s+closure\b/i,
  ],
  ["buckle closure", /\bbuckle\s+closure\b/i],
  ["snap closure", /\bsnap\s+closure\b/i],
  ["button closure", /\bbutton\s+closure\b/i],
  ["clasp closure", /\bclasp\s+closure\b/i],
];

/**
 * Structural facts extracted from the product's own title and specification
 * block. Only attributes that describe how the bag is built are kept —
 * marketing adjectives from the source marketplace are dropped.
 *
 * Every rule here matches a single, verifiable attribute. The rules that
 * describe how the bag closes live in CLOSURE_SPEC_RULES and
 * CLOSURE_TITLE_RULES and are extracted separately.
 */
const STRUCTURE_RULES = [
  ["rope handles", /\brope handle|\brope carry|\bjute handle/i],
  ["webbing handles", /\bwebbing handle|\bwebbing carry|\bwebbing strap/i],
  ["reinforced handles", /\breinforced handle|\breinforced carry|\bbar[\s-]?tack/i],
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
  ["zip pocket", /\bzip(?:per)?(?:ed)?\s+pocket\b/i],
  ["pocket", /\bpocket\b/i],
  ["expandable", /\bexpandable|\bexpands\b/i],
  ["foldable", /\bfoldable|\bfold[\s-]?away|\bfoldable design/i],
  ["laminated", /\blaminat/i],
  ["quilted", /\bquilt/i],
  [
    "insulated",
    /\binsulated\b|\bthermal\b(?!\s*(?:print|transfer|decorat))|\bfoil[\s-]?lining\b|\bpeva\s+liner\b/i,
  ],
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
 *
 * Only single-valued fields are read. A field that lists several options is
 * the manufacturer's menu, not a fact about this product.
 */
const STRUCTURE_SPEC_FIELDS = [
  "style",
  "feature",
  "interior",
  "carrying system",
  "number of compartments",
];

/**
 * The curated word lists live in vocabulary.mjs so the namer and the
 * vocabulary can never drift apart.
 */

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

/** Acronyms that take "a", not "an". */
const CONSONANT_SOUND_ACRONYMS = new Set(["pvc", "pu", "eva", "peva", "tpu", "pet"]);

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

/**
 * The value of a published field, but only when it names one option.
 *
 * The marketplace fills several spec fields with the whole menu the factory
 * offers ("Zipper, Button, HOOK&LOOP, …"). A menu is not a fact about this
 * product, so the field is dropped instead of guessed at.
 */
function singleValue(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (/[,;|]/.test(text)) return "";
  return text;
}

/** A published field split into the options it lists. */
function optionList(value) {
  const raw = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  return raw
    .split(/[,;|]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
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
 * plain dimensions and inch lengths. Each is turned into a phrase that can be
 * dropped into a sentence without overstating the value.
 *
 * A field that lists several options is the manufacturer's size menu, not a
 * size for this product, so nothing is published for it. Litre capacities
 * are read by capacityPhrase() instead — they are a different fact.
 */
export function sizePhrase(value) {
  const text = singleValue(value);
  if (!text) return "";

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

  return "";
}

/**
 * The published capacity of a product, quoted the way the source states it.
 *
 * A capacity field that holds a size band ("Medium") is not a capacity, and a
 * field that lists several litre options is the manufacturer's capacity menu.
 * Neither is published.
 */
export function capacityPhrase(value) {
  const text = singleValue(value);
  if (!text) return "";

  const below = text.match(/^below\s*(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i);
  if (below) {
    return `a capacity up to ${below[1]} litres`;
  }

  const range = text.match(
    /(\d+(?:\.\d+)?)\s*[-–—~]\s*(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i,
  );
  if (range) {
    return `a capacity of ${range[1]} to ${range[2]} litres`;
  }

  const litres = text.match(/(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i);
  if (litres) {
    return `a ${litres[1]} litre capacity`;
  }

  return "";
}

/**
 * The size published for this product.
 *
 * Only a single published option counts. A field that lists several sizes is
 * the manufacturer's size menu, and naming the first of them would state a
 * size this product does not have.
 */
function resolveSize(specs, rawTitle, product) {
  const specSize = singleValue(specs.size);
  if (specSize) {
    const phrase = sizePhrase(specSize);
    if (phrase) return phrase;
  }

  const titleDimension = dimensionFromText(rawTitle);
  if (titleDimension) return `${titleDimension} size`;

  const sizes = optionList(product.sizes);
  if (sizes.length === 1) {
    const phrase = sizePhrase(sizes[0]);
    if (phrase) return phrase;
  }

  return "";
}

/**
 * The capacity published for this product.
 *
 * The source publishes it either in the capacity field or in the size list.
 * A single litre figure is used; a menu of litre options is not.
 */
function resolveCapacity(specs, product) {
  const specCapacity = singleValue(specs.capacity);
  if (specCapacity) {
    const phrase = capacityPhrase(specCapacity);
    if (phrase) return phrase;
  }

  const sizes = optionList(product.sizes);
  if (sizes.length === 1) {
    const phrase = capacityPhrase(sizes[0]);
    if (phrase) return phrase;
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

/**
 * The category name in lower case for use inside a sentence.
 *
 * Material acronyms keep their capitals — a PVC bag, never a "pvc bag".
 */
function lowerBase(sub) {
  const singular = SUB_SINGULAR[sub] ?? "Bag";
  return singular
    .split(" ")
    .map((word) => {
      const lower = word.toLowerCase();
      return CONSONANT_SOUND_ACRONYMS.has(lower) ? word.toUpperCase() : lower;
    })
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
 * Rank the candidate phrases of a product for use in its name.
 *
 * Two forces decide the order:
 *
 *   - Kind. A structural fact ("Anti-Theft", "Insulated") names a product
 *     better than a component ("Soft-Handle") and a component better than the
 *     way it closes. PHRASE_KINDS holds that order.
 *   - Rarity. A phrase most of the siblings in the same subcategory share
 *     tells a buyer nothing, so it never leads the name however strong its
 *     kind is.
 *
 * @param {Array<{phrase: string, kind: string}>} phrases
 * @param {string} sub   the subcategory slug
 * @param {object} stats  rarity tables from buildTokenStats()
 */
export function rankPhrases(phrases, sub, stats) {
  const counts = stats?.bySub?.get(sub);
  const size = stats?.subSize?.get(sub) ?? 0;
  const total = stats?.total ?? 0;

  return phrases
    .map((entry) => {
      const key = entry.phrase.toLowerCase();
      const count = counts?.get(key) ?? 1;
      const share = size ? count / size : 0;
      const kind = PHRASE_KINDS[entry.kind] ?? 15;
      // A phrase shared by most of the subcategory separates nothing, so it
      // is pushed behind every phrase that does separate.
      const effective = kind + (share > 0.4 ? 50 : 0);
      return { ...entry, count, share, effective };
    })
    .filter((entry) => {
      // A phrase the whole catalogue shares is a marketplace default, not a
      // fact about this product. "Geometric" as a pattern type sits on almost
      // half of the listings, so naming a product after it would state
      // nothing and mislead the buyer.
      const globalShare = total ? (stats.global.get(entry.phrase.toLowerCase()) ?? 0) / total : 0;
      return globalShare <= 0.4;
    })
    .sort(
      (a, b) =>
        a.effective - b.effective ||
        a.count - b.count ||
        a.phrase.localeCompare(b.phrase),
    );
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
 * The capacity figure a product publishes, in the form used in a name.
 *
 * Only a single published value counts. A capacity field that lists several
 * litre options is the manufacturer's menu, not this product's capacity.
 *
 * @returns {string} e.g. "36L", or "" when nothing is published
 */
export function capacityFigure(specs, product) {
  const candidates = [singleValue(specs.capacity)];
  const sizes = optionList(product.sizes);
  if (sizes.length === 1) candidates.push(sizes[0]);

  for (const value of candidates) {
    // Anchored, exact single figures only. A range ("20-37 litre") is the
    // factory's size run, not this product's capacity, and taking its first
    // or last number would publish a capacity the product does not have.
    const match = String(value ?? "")
      .trim()
      .match(/^(\d+(?:\.\d+)?)\s*l(?:itre|iter)?\b/i);
    if (match) return `${match[1]}L`;
  }
  return "";
}

/**
 * The phrases that may name this product.
 *
 * A phrase that repeats a word of the category name is dropped: "Foldable
 * Foldable Tote Bag" says nothing twice.
 *
 * @param {object} product  the product record
 * @param {string} sub      the subcategory slug
 * @returns {Array<{phrase: string, kind: string}>}
 */
export function namePhrases(product, sub) {
  const base = SUB_SINGULAR[sub] ?? "Bag";
  const baseWords = wordSet(base);

  return qualifierPhrases(product, parseSpecs(product.description)).filter(
    (entry) => {
      const words = wordSet(entry.phrase);
      if (!words.size) return false;
      for (const token of words) {
        if (baseWords.has(token)) return false;
      }
      return true;
    },
  );
}

/**
 * Build a unique, factual product name.
 *
 * The name is assembled from the product's own record only:
 *
 *     [structure] [material] [category] [capacity]
 *
 * Every part is a published specification value or a word of the source
 * title. Nothing is invented and no marketing claim is used. When a name is
 * already taken, the next distinguishing phrase is used; a catalogue model
 * number is the last resort.
 *
 * @param {object} product   the product record
 * @param {string} sub       the subcategory slug
 * @param {Set<string>} used names already taken in this run
 * @param {object} stats     rarity tables from buildTokenStats()
 */
export function buildName(product, sub, used, stats) {
  const base = SUB_SINGULAR[sub] ?? "Bag";
  const specs = parseSpecs(product.description);
  const material = materialPhrase(product.materials, specs.material);

  // A product may not carry two materials from different families, so the
  // material prefix is only used when it agrees with the base name.
  const materialUsable = material !== "Mixed" && materialAgrees(material, base);

  const ranked = rankPhrases(namePhrases(product, sub), sub, stats);
  const prefixes = ranked.filter((entry) => entry.kind !== "litre");
  const litres = ranked.filter((entry) => entry.kind === "litre");

  const capacity = capacityFigure(specs, product);
  const litreOptions = [...new Set([capacity, ...litres.map((e) => e.phrase)])].filter(
    (value) => value && /^\d+(\.\d+)?L$/.test(value),
  );

  const candidates = [];
  const push = (value) => {
    if (value && !candidates.includes(value)) candidates.push(value);
  };

  // Tier 1 — the distinguishing phrase, the material and the category.
  for (const entry of prefixes) {
    if (materialUsable && !overlaps(entry.phrase, material)) {
      push(`${entry.phrase} ${material} ${base}`);
    }
  }
  // Tier 2 — the capacity, the way the trade names these bags.
  for (const litre of litreOptions) {
    push(`${litre} ${base}`);
    if (materialUsable && !overlaps(litre, material)) {
      push(`${litre} ${material} ${base}`);
    }
  }
  // Tier 3 — the distinguishing phrase on its own.
  for (const entry of prefixes) {
    push(`${entry.phrase} ${base}`);
  }
  // Tier 4 — two phrases together separate what one phrase cannot.
  for (let i = 0; i < prefixes.length; i += 1) {
    for (let j = i + 1; j < prefixes.length; j += 1) {
      const first = prefixes[i].phrase;
      const second = prefixes[j].phrase;
      if (overlaps(first, second)) continue;
      const combined = `${first} ${second} ${base}`;
      if (combined.split(/\s+/).length > 6) continue;
      push(combined);
    }
  }
  // Tier 5 — the material on its own.
  if (materialUsable) push(`${material} ${base}`);
  // Tier 6 — the bare category.
  push(base);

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
 * The closure the product states for itself.
 *
 * The marketplace publishes "Closure Type" either as one value ("Zipper") or
 * as the whole menu the factory offers ("Zipper, Button, HOOK&LOOP, …").
 * Only the single value is a fact about this product; the menu is dropped.
 * A title that names the closure outright is trusted as well.
 */
function closureFact(specs, title) {
  for (const [label, pattern] of CLOSURE_TITLE_RULES) {
    if (pattern.test(title)) return label;
  }

  const value = String(specs["closure type"] ?? "").trim();
  if (!value || value.includes(",")) return "";
  if (NON_CLOSURE_VALUES.has(value.toLowerCase())) return "";

  for (const [label, pattern] of CLOSURE_SPEC_RULES) {
    if (pattern.test(value)) return label;
  }
  return "";
}

/**
 * Structural attributes of the product, taken from the title and the
 * specification block. Marketing adjectives are deliberately excluded.
 *
 * Only single-valued spec fields are read. A field that lists several options
 * is the manufacturer's menu, not a fact about this product.
 */
export function structureFacts(product) {
  const specs = parseSpecs(product.description);
  const title = product.source_title || product.name || "";
  const haystack = [
    product.name,
    product.source_title,
    specs.material,
    ...STRUCTURE_SPEC_FIELDS.map((field) => singleValue(specs[field])),
  ]
    .filter(Boolean)
    .join(" · ");

  const facts = [];
  const closure = closureFact(specs, title);
  if (closure) facts.push(closure);

  // A published lining material means the bag is lined.
  if (singleValue(specs["lining material"])) facts.push("lined interior");

  for (const [label, pattern] of STRUCTURE_RULES) {
    // A zip pocket is already a pocket — do not say both.
    if (label === "pocket" && facts.includes("zip pocket")) continue;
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
  "button closure": "a button closure",
  "clasp closure": "a clasp closure",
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
  const base = lowerBase(sub);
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
  const size = resolveSize(specs, rawTitle, product);
  const capacity = resolveCapacity(specs, product);
  // A hand-written lead often states the capacity itself. Saying it twice
  // reads as padding, so the capacity is dropped when the lead has it.
  const leadHasCapacity = Boolean(
    options.lead && /\d\s*l(?:itre|iter)?\b/i.test(options.lead),
  );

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
    sentence1 = bits.length
      ? `${articleFor(subject)} ${subject} with ${joinList(bits)}.`
      : `${articleFor(subject)} ${subject}.`;
  }

  // Sentence 2 — the published size and capacity.
  const capacityText = leadHasCapacity ? "" : capacity;
  let sentence2 = "";
  if (size && capacityText) {
    sentence2 = `Offered in ${size}, with ${capacityText}.`;
  } else if (size) {
    sentence2 = `Offered in ${size}.`;
  } else if (capacityText) {
    sentence2 = `Offered with ${capacityText}.`;
  }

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
    const candidate = `${capitalizePhrase(material.split(" "))} ${plural}`;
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
