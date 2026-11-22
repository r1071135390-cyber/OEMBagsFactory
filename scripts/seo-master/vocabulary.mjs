/**
 * Vocabulary used to name a product after what it actually is.
 *
 * A product name has to do two jobs at once: read like a product a buyer
 * would search for, and tell this product apart from its siblings in the
 * same subcategory. The source marketplace titles rarely help — they repeat
 * the same marketing words on every listing ("reusable", "eco friendly",
 * "capacity"), so the word that appears most often is the word that
 * distinguishes nothing.
 *
 * The vocabulary is therefore curated rather than harvested:
 *
 *   - SPEC_QUALIFIERS  — published specification values mapped to the
 *                        phrase they earn in a name. These are facts.
 *   - ATTRIBUTE_WORDS  — title words that name a real attribute of the bag.
 *   - OBJECT_WORDS     — title words that name what the bag is for.
 *   - COMPOUND_WORDS   — hyphenated attributes that stay one phrase.
 *
 * The rarity pass in buildTokenStats() then shows how often each candidate
 * is shared inside one subcategory, so the namer can prefer a word that
 * actually separates two products.
 */

/** Words that must never appear in a product name. */
export const BANNED_NAME_WORDS = [
  "oem", "odm", "manufacturer", "factory", "supplier", "wholesale", "custom",
  "customized", "customised", "cheap", "best", "top", "high quality",
  "hot selling", "bsci", "sgs", "eco-friendly", "eco friendly", "recycled",
  "free sample", "100%", "price", "promotional", "business", "gift",
  "fashion", "shopping", "travel", "daily", "portable", "durable",
  "waterproof", "lightweight", "fashionable", "new", "hot", "2025", "2026",
  "reusable", "water-resistant", "water repellent", "eco", "friendly",
  "environment", "environmental", "customize", "customise", "personalized",
  "personalised", "print", "printed", "printing", "logo", "advertising",
  "advertisement", "promotion", "promotions", "packaging", "package",
  "sample", "samples", "supplier", "wholesales", "delivery", "wholesaleprice",
  "inch", "inches", "cm", "capacity", "size", "weight", "quantity", "order",
  "pcs", "piece", "pieces", "brand", "name",
];

/** Generic bag vocabulary that never helps to tell two products apart. */
export const NOISE_TOKENS = new Set([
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
  "stain", "ribbon", "colorful", "velvet", "sturdy", "portable",
  "protective", "dustproof", "breathable", "dust", "cover", "protector",
  "wrap", "pet", "puppy", "dog", "cat", "tool", "wrench", "gun", "rifle",
  "ammo", "tactical", "military", "shooting", "hunting", "huntingbag",
  "handle", "handles", "blank", "birthday",
  "halloween", "easter", "anniversary", "corporate", "conference", "meeting",
  "shopping", "supermarket", "market", "store", "mall", "retailer",
  "promotion", "promotions", "packaging", "package", "series", "grade",
  "stock", "batch", "item", "items", "goods", "product", "products",
  // Filler that names no attribute of the bag itself.
  "lining", "liner", "use", "used", "design", "cute", "front", "long",
  "capacity", "size", "color", "colour", "weight", "brand", "name",
  "packaging", "printing", "method", "sale", "sample", "time", "unit",
  "items", "quantity", "minimum", "order", "pcs", "inch", "advertising",
  "advertisement", "shopper", "embroidery", "embroideryprint", "duty",
  "modernstyle", "fashiontrend", "fashionable", "trend", "style",
]);

/** Material words that already identify the fabric, not the product type. */
export const MATERIAL_TOKENS = new Set([
  "cotton", "canvas", "polyester", "nylon", "oxford", "non", "woven",
  "nonwoven", "jute", "hessian", "burlap", "kraft", "paper", "dupont",
  "pu", "pvc", "vinyl", "felt", "mesh", "silk", "linen", "muslin", "eva",
  "peva", "tpu", "corduroy", "aluminium", "aluminum", "foil", "leather",
  "waterproof", "recycled", "organic", "poly", "cloth", "fabric", "textile",
  "ripstop", "satin", "denim", "fleece", "tweed", "suede", "fur",
]);

/**
 * Title words that name a real attribute of the bag.
 *
 * The list is deliberately narrow. Anything not named here cannot become a
 * qualifier, which keeps marketplace filler out of the names.
 */
export const ATTRIBUTE_WORDS = new Set([
  // print, pattern and graphic
  "geometric", "letter", "animal", "prints", "houndstooth", "cartoon",
  "striped", "embroidered", "fruit", "candy", "thread", "ostrich",
  "alligator", "leopard", "crocodile", "camouflage", "camo", "solid",
  "stone", "landscape", "characters", "diamond", "lattice", "panelled",
  "lichee", "saffiano", "retro", "checkerboard", "checkered", "gingham",
  "herringbone", "plaid", "floral", "polka", "galaxy", "rainbow",
  "dachshund", "dinosaur", "unicorn", "monkey", "penguin", "bunny", "chick",
  "carrot", "apple", "strawberry", "cherry", "santa", "princess", "tiara",
  "wand", "sequined", "patchwork", "boucle", "jacquard", "graphic",
  // shape and form
  "rounded", "corner", "boxy", "cylindrical", "octagonal", "oval",
  "rectangular", "square", "round", "dome", "clamshell", "compact",
  "oversized", "stubby", "wide", "narrow", "tall", "short", "thick", "thin",
  "heavy", "ultralight", "egg", "bucket", "cylinder", "wristlet", "clutch",
  "vanity", "briefcase", "knapsack", "rucksack", "duffel", "duffle",
  "bookbag", "totebag", "flat", "contoured", "half", "moon",
  // handle, carry and fastening
  "rope", "webbing", "loop", "flexiloop", "strap", "shoulder",
  "buckle", "magnetic", "clasp", "grommet", "grommets", "rivet", "button",
  "snap", "chain", "chains", "tassel", "tassels", "sealed", "welded",
  // function and build
  "leakproof", "insulated", "thermal", "cooler", "padded", "quilt",
  "quilted", "reflective", "foldable", "folding", "expandable", "convertible",
  "detachable", "adjustable", "removable", "reinforced", "laminated",
  "transparent", "translucent", "opaque", "rfid", "charging", "usb",
  "trolley", "wheel", "wheels", "caster", "bonding", "embossed", "vintage",
  "coated", "spunlace", "spunbond", "organza", "wale", "woven",
  "structured", "gusset", "gusseted", "cushioned", "ventilated", "sleeved",
  "suspended", "stitched", "bonded", "laminated", "waterless",
  // surface and finish
  "holographic", "glossy", "metallic", "laser", "smoky", "smokey", "frosted",
  "clear", "zippered", "stripe", "iridescent",
  // components
  "bamboo", "window", "hanging", "hanger", "hook",
]);

/**
 * Title words that name what the bag is for.
 *
 * They earn a place in a name only when nothing else distinguishes the
 * product, because a use word often repeats the subcategory.
 */
export const OBJECT_WORDS = new Set([
  "hammock", "saddle", "apron", "glove", "sock", "bento", "hamper",
  "carrier", "umbrella", "shoe", "laundry", "diaper", "picnic",
  "camping", "hiking", "trekking", "fishing",
  // occasions and purposes the trade names a bag after
  "beach", "jewelry", "suit", "closet", "clothes", "clothing", "favor",
  "festival", "party", "wedding", "christmas", "swimming", "pool", "shower",
  "takeaway", "yoga",
]);

/**
 * Hyphenated attributes that stay one phrase in a name.
 *
 * "Anti-Theft Backpack" reads as one attribute; "Anti Backpack" does not.
 */
export const COMPOUND_WORDS = new Map([
  ["anti-theft", "Anti-Theft"],
  ["die-cut", "Die-Cut"],
  ["heat-sealed", "Heat-Sealed"],
  ["roll-top", "Roll-Top"],
  ["trolley-sleeve", "Trolley-Sleeve"],
  ["lock-bottom", "Lock-Bottom"],
  ["fold-away", "Fold-Away"],
  ["double-layer", "Double-Layer"],
  ["wide-mouth", "Wide-Mouth"],
  ["top-handle", "Top-Handle"],
  ["shoulder-strap", "Shoulder-Strap"],
  ["drawstring-cinch", "Drawstring-Cinch"],
  ["zip-closure", "Zip-Closure"],
  ["hook-and-loop", "Hook-and-Loop"],
  ["rope-handle", "Rope-Handle"],
  ["jute-bottom", "Jute-Bottom"],
  ["double-wall", "Double-Wall"],
  ["vacuum-insulated", "Vacuum-Insulated"],
  ["zip-around", "Zip-Around"],
  ["magnetic-closure", "Magnetic-Closure"],
  ["die-cut", "Die-Cut"],
  ["d-cut", "D-Cut"],
  ["quick-dry", "Quick-Dry"],
  ["full-length", "Full-Length"],
  ["multi-pocket", "Multi-Pocket"],
  ["bamboo-handle", "Bamboo-Handle"],
  ["hanger-hole", "Hanger-Hole"],
  ["zip-top", "Zip-Top"],
  ["sand-free", "Sand-Free"],
  ["suit-cover", "Suit-Cover"],
  ["clear-window", "Clear-Window"],
]);

/**
 * Published specification values mapped to the phrase they earn in a name.
 *
 * Only single-valued fields qualify. A field that lists the whole menu the
 * factory offers is not a fact about this product. The tables below hold the
 * values the marketplace actually publishes, read from the spec sheet of
 * every scraped product.
 */
export const SPEC_QUALIFIERS = {
  "pattern type": {
    geometric: "Geometric-Print",
    letter: "Letter-Print",
    "animal prints": "Animal-Print",
    houndstooth: "Houndstooth",
    cartoon: "Cartoon-Print",
    striped: "Striped",
    embroidered: "Embroidered",
    candy: "Candy-Print",
    fruit: "Fruit-Print",
    thread: "Thread-Print",
    ostrich: "Ostrich-Print",
    alligator: "Alligator-Print",
    leopard: "Leopard-Print",
    crocodile: "Crocodile-Print",
    camouflage: "Camouflage",
    solid: "Solid-Print",
    dot: "Dot-Print",
    stone: "Stone-Print",
    landscape: "Landscape-Print",
    characters: "Character-Print",
    "diamond lattice": "Diamond-Lattice",
    panelled: "Panelled",
    lichee: "Lychee-Print",
    saffiano: "Saffiano-Print",
    retro: "Retro-Print",
    checkerboard: "Checkerboard",
    custom: "",
    customized: "",
    none: "",
    other: "",
  },
  handle: {
    "soft handle": "Soft-Handle",
    "rope handle": "Rope-Handle",
    rope: "Rope-Handle",
    long: "Long-Handle",
    "long handle": "Long-Handle",
    "short handle": "Short-Handle",
    "hand length handle": "Hand-Handle",
    "shoulder length handle": "Shoulder-Handle",
    "pp webbing": "Webbing-Handle",
    "die cut handle": "Die-Cut-Handle",
    "flexiloop handle": "Flexiloop-Handle",
    "reinforced handles": "Reinforced-Handle",
    ribbon: "Ribbon-Handle",
    "zip top": "Zip-Top",
  },
  "carrying system": {
    "arcuate shoulder strap": "Arcuate-Shoulder",
    "shoulder straps": "Shoulder-Strap",
    "physiological curve back": "Curved-Back",
    "air cushion belt": "Air-Cushion",
    "resin mesh": "Resin-Mesh",
  },
  type: {
    softback: "Softback",
    "internal frame": "Internal-Frame",
    insulated: "Insulated",
    thermal: "Thermal",
    "2 persons": "Two-Person",
    "4 persons": "Four-Person",
    "garment cover": "Garment-Cover",
  },
  interior: {
    "interior slot pocket": "Slot-Pocket",
    "interior compartment": "Compartment",
    "zipper pocket": "Zip-Pocket",
    "computer interlayer": "Computer-Sleeve",
  },
  style: {
    "soft-loop": "Soft-Loop",
    "rope handle": "Rope-Handle",
    foldable: "Foldable",
    folding: "Foldable",
  },
  "closure type": {
    zipper: "Zip-Closure",
    zippers: "Zip-Closure",
    "zipper & hasp": "Zip-Closure",
    zip: "Zip-Closure",
    magnet: "Magnetic-Closure",
    "magnetic closure": "Magnetic-Closure",
    buckle: "Buckle-Closure",
    "buckle closure": "Buckle-Closure",
    "snap closure": "Snap-Closure",
    "snap button": "Snap-Closure",
    button: "Button-Closure",
    "button closure": "Button-Closure",
    clasp: "Clasp-Closure",
    "clasp closure": "Clasp-Closure",
    "hook&loop": "Hook-and-Loop",
    "hook and loop": "Hook-and-Loop",
    velcro: "Hook-and-Loop",
    "hook-and-loop closure": "Hook-and-Loop",
    "drawstring closure": "Drawstring-Closure",
  },
  feature: {
    "anti-theft": "Anti-Theft",
    foldable: "Foldable",
  },
};

/**
 * Which kind of phrase a candidate is, strongest first.
 *
 * A structural fact ("Anti-Theft", "Insulated") names the product better than
 * a component ("Soft-Handle") and a component better than the way it closes.
 * The order below decides which phrase leads the name and which one only
 * breaks a tie.
 */
export const PHRASE_KINDS = {
  feature: 0,
  type: 1,
  carry: 2,
  pattern: 3,
  compound: 4,
  litre: 5,
  attribute: 6,
  object: 7,
  interior: 8,
  style: 9,
  handle: 10,
  closure: 11,
  // Variant facts. They state which listing of a shared design this is, not
  // how the bag is built, so every structural phrase ranks ahead of them.
  colour: 12,
  size: 13,
  weight: 14,
};

/** The phrase kind each published specification field earns. */
const SPEC_KIND = {
  "pattern type": "pattern",
  feature: "feature",
  type: "type",
  "carrying system": "carry",
  interior: "interior",
  style: "style",
  handle: "handle",
  "closure type": "closure",
};

/** Acronyms that keep their capitals in a name. */
export const ACRONYMS = new Set([
  "pp", "pu", "pvc", "eva", "peva", "tpu", "pet", "abs", "rfid", "usb",
  "uv", "diy", "ykk", "a4", "3d", "hd", "cpu", "gpu",
]);

/**
 * Colour words that name the published colourway of a bag.
 *
 * Multi-word names come first so "hot pink" wins before "pink". Words that
 * double as a use ("wine" tote) or a print motif are left out on purpose —
 * a colour in a name has to be a colour, not an application.
 */
const COLOUR_PHRASES = [
  ["milky white", "Milky-White"],
  ["hot pink", "Hot-Pink"],
  ["light blue", "Light-Blue"],
  ["light green", "Light-Green"],
  ["light grey", "Light-Grey"],
  ["light gray", "Light-Grey"],
  ["dark blue", "Dark-Blue"],
  ["dark green", "Dark-Green"],
  ["black", "Black"], ["white", "White"], ["red", "Red"], ["blue", "Blue"],
  ["navy", "Navy"], ["green", "Green"], ["yellow", "Yellow"], ["orange", "Orange"],
  ["pink", "Pink"], ["purple", "Purple"], ["grey", "Grey"], ["gray", "Grey"],
  ["brown", "Brown"], ["beige", "Beige"], ["khaki", "Khaki"], ["natural", "Natural"],
  ["ivory", "Ivory"], ["cream", "Cream"], ["gold", "Gold"], ["silver", "Silver"],
  ["colorful", "Colorful"], ["colourful", "Colorful"],
];

/** Word-boundary test for a colour needle. */
const colourMatch = (text, needle) =>
  new RegExp(`(^|\\s)${needle}(\\s|$)`).test(text);

/**
 * The published colourway of the product.
 *
 * A single colour spec value is a fact; a menu of colours or the marketplace
 * default "Customized Color" is not. The title is the fallback.
 */
function colourPhrase(text, specColour) {
  const spec = String(specColour ?? "")
    .toLowerCase()
    .replace(/[.\s]+$/, "")
    .trim();
  if (spec && !/custom|multi|assorted|mixed|as picture|as shown/.test(spec)) {
    for (const [needle, phrase] of COLOUR_PHRASES) {
      if (colourMatch(spec, needle)) return phrase;
    }
  }
  for (const [needle, phrase] of COLOUR_PHRASES) {
    if (colourMatch(text, needle)) return phrase;
  }
  return "";
}

/**
 * The published size band of the product.
 *
 * Only a single published value counts — a size menu is the factory's range,
 * not this product's size. Inch figures are ignored: the source fills
 * "Size: 5 inch" on garment bags and totes where no such dimension exists,
 * and a dimension in a name is a specification, not a name.
 */
function sizeQualifier(value) {
  const text = String(value ?? "")
    .toLowerCase()
    .replace(/[.\s]+$/, "")
    .trim();
  if (!text || /[,;|]/.test(text)) return "";
  if (/^extra\s*large/.test(text)) return "Extra-Large";
  if (/^mini\b|^max length/.test(text)) return "Mini";
  if (/^large\b/.test(text)) return "Large";
  if (/^medium\b/.test(text)) return "Medium";
  if (/^small\b/.test(text)) return "Small";
  return "";
}

/**
 * The published fabric weight of the product, e.g. "90G".
 *
 * Drawstring pouches are listed by weight in the trade, and it is often the
 * only fact that separates two of them. A field that lists several weights
 * is a menu and never qualifies.
 */
function weightQualifier(value) {
  const text = String(value ?? "")
    .toLowerCase()
    .replace(/[.\s]+$/, "")
    .trim();
  const match = text.match(/^(\d+(?:\.\d+)?)\s*g\b/);
  return match ? `${match[1]}G` : "";
}

/**
 * A litre figure such as "36l" or "20.5l".
 *
 * Capacity is the one number that carries meaning in a product name: it tells
 * a buyer the scale of the bag. Dimensions, denier, weight and piece counts
 * are specifications and stay in the spec fields.
 */
const LITRE_TOKEN = /^(\d+(?:\.\d+)?)l$/;

/** Split a phrase into lower-case word tokens. */
export function wordSet(text) {
  return new Set(
    String(text ?? "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );
}

/**
 * Capitalise a single word for use in a name.
 *
 * Only true acronyms keep their capitals; every other word reads as an
 * ordinary word, so a title that says "gym" does not become "GYM".
 */
export function phraseCase(token) {
  const lower = String(token ?? "").toLowerCase();
  if (!lower) return "";
  if (ACRONYMS.has(lower)) return lower.toUpperCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/**
 * Capitalise a list of words into a readable phrase.
 *
 * Hyphenated parts keep their own capitals, so "non-woven" becomes
 * "Non-Woven" and "Anti-Theft" stays "Anti-Theft".
 */
export function capitalizePhrase(words) {
  return words
    .map((token) =>
      String(token)
        .split("-")
        .map((part) => phraseCase(part))
        .join("-"),
    )
    .filter(Boolean)
    .join(" ");
}

/** Normalise a published specification value for lookup. */
function specKey(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[.\s]+$/, "")
    .trim();
}

/**
 * The published specification fields that describe how the bag is built.
 *
 * A field that lists several options is the manufacturer's menu, not a fact
 * about this product, so it never produces a qualifier.
 */
const SPEC_FIELDS = Object.keys(SPEC_QUALIFIERS);

/**
 * Every candidate name fragment the product's own record offers.
 *
 * Specification values come first because they are structured facts; the
 * title is the fallback for listings that publish no useful specification.
 *
 * Each phrase is returned with the kind it has, so the namer can lead with
 * the strongest fact and keep the weak ones for tie-breaking.
 *
 * @param {object} product the product record
 * @param {object} specs   the parsed specification block
 * @returns {Array<{phrase: string, kind: string}>}
 */
export function qualifierPhrases(product, specs) {
  const out = [];
  const seen = new Set();
  const covered = new Set();

  const push = (phrase, kind) => {
    if (!phrase) return;
    const key = phrase.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ phrase, kind });
    for (const token of wordSet(phrase)) covered.add(token);
  };

  for (const field of SPEC_FIELDS) {
    const raw = specs[field];
    if (!raw || /[,;|]/.test(String(raw))) continue;
    const value = specKey(raw);
    if (!value) continue;
    push(SPEC_QUALIFIERS[field][value], SPEC_KIND[field] ?? "attribute");
  }

  const title = String(product.source_title || product.name || "").toLowerCase();
  const flatTitle = title.replace(/[\s_]+/g, " ").trim();

  // Hyphenated attributes stay whole. The source writes many of them with a
  // space ("die cut handle"), so both spellings match and the matched words
  // are removed before the colour scan — "sand free" is not the colour sand.
  let colourSource = flatTitle;
  for (const [needle, phrase] of COMPOUND_WORDS) {
    const spaced = needle.replace(/-/g, " ");
    if (flatTitle.includes(needle) || flatTitle.includes(spaced)) {
      push(phrase, "compound");
      colourSource = colourSource.split(spaced).join(" ").split(needle).join(" ");
    }
  }

  for (const token of title.split(/[^a-z0-9]+/)) {
    if (token.length < 3) continue;
    if (covered.has(token)) continue;
    if (NOISE_TOKENS.has(token)) continue;
    if (MATERIAL_TOKENS.has(token)) continue;
    if (BANNED_NAME_WORDS.includes(token)) continue;

    // A litre figure tells a buyer the scale of the bag, so it stays a name
    // word. Every other number is a specification and stays in the spec
    // fields — "36L 30x14x47cm Laptop Backpack" is not a product name.
    const litre = token.match(LITRE_TOKEN);
    if (litre) {
      push(`${litre[1]}L`, "litre");
      continue;
    }
    if (/\d/.test(token)) continue;

    if (ATTRIBUTE_WORDS.has(token)) {
      push(phraseCase(token), "attribute");
      continue;
    }
    if (OBJECT_WORDS.has(token)) push(phraseCase(token), "object");
  }

  // Variant facts. Colour, size band and weight do not describe how the bag
  // is built, so they rank behind every structural phrase and only separate
  // two products when the structure alone cannot.
  push(colourPhrase(colourSource, specs.color), "colour");
  push(sizeQualifier(specs.size), "size");
  push(weightQualifier(specs.weight), "weight");

  return out;
}

/**
 * How common each candidate fragment is, overall and inside one subcategory.
 *
 * A fragment that most of the products in a subcategory share tells a buyer
 * nothing, so the rarity pass in the namer prefers the rarer ones.
 *
 * @param {Array<{sub: string, phrases: Array<{phrase: string}>}>} entries
 */
export function buildTokenStats(entries) {
  const global = new Map();
  const bySub = new Map();
  const subSize = new Map();

  for (const { sub, phrases } of entries) {
    subSize.set(sub, (subSize.get(sub) ?? 0) + 1);
    if (!bySub.has(sub)) bySub.set(sub, new Map());
    const bucket = bySub.get(sub);
    for (const entry of phrases) {
      const key = entry.phrase.toLowerCase();
      global.set(key, (global.get(key) ?? 0) + 1);
      bucket.set(key, (bucket.get(key) ?? 0) + 1);
    }
  }

  return { global, bySub, subSize, total: entries.length };
}
