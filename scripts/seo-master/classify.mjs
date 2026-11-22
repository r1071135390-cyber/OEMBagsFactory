/**
 * Classify a scraped catalogue product into the two-level product axis.
 *
 * The classifier reads the product's own title and material list. The
 * scraped "Application" field is a keyword list assembled by the source
 * marketplace, so it is deliberately NOT used for matching — otherwise
 * every bag that lists "Supermarket" in its application tags would be
 * classified as a grocery bag.
 *
 * Rules are ordered and the first match wins.
 */

/** Normalise a string for keyword matching. */
export function norm(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9%\s./+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Product spec sheet extracted from the scraped description.
 * The scraper stores a "Key specifications — …" paragraph with
 * semicolon-separated fields.
 */
export function parseSpecs(description) {
  const text = String(description ?? "");
  const marker = text.indexOf("Key specifications");
  if (marker === -1) return {};
  const tail = text.slice(marker);
  const end = tail.indexOf("\n\n");
  const body = end === -1 ? tail : tail.slice(0, end);
  const specs = {};
  for (const part of body.split(";")) {
    const idx = part.indexOf(":");
    if (idx === -1) continue;
    // The "Key specifications" label precedes the first field, so the first
    // key arrives as "key specifications — size". Strip the label or the
    // first field of every sheet would be unreadable.
    const key = part
      .slice(0, idx)
      .trim()
      .toLowerCase()
      .replace(/^key specifications\s*[-—–]\s*/, "");
    const value = part.slice(idx + 1).trim();
    if (key && value) specs[key] = value;
  }
  return specs;
}

/**
 * Shorthand: does the text contain any of the needles?
 *
 * A needle is matched on word boundaries. Plain substring matching let
 * "cat" match "rpet" and "certification", "pet" match "competitive" and
 * "sack" match "backpack", which filed real products under the wrong axis.
 */
const has = (text, needles) =>
  needles.some((needle) => containsTerm(text, needle));

/**
 * Word-boundary match of a single term.
 *
 * The term may contain spaces, slashes, hyphens or ampersands. Only letters
 * and digits block the match, so "non-woven" and "hook & loop" still match.
 */
function containsTerm(text, term) {
  const needle = term.trim();
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(text);
}

/**
 * Ordered rules.
 *
 * Each rule is [subcategory slug, matcher]. A matcher receives
 * { title, mat, style, closure, capacity } where
 *   title   — normalised product title
 *   mat     — normalised material list
 *   style   — normalised spec style
 *   closure — normalised spec closure type
 */
const RULES = [
  // ---- shoe & laundry ----------------------------------------------------
  [
    "shoe-bags",
    ({ title }) =>
      has(title, ["shoe bag", "shoe storage bag", "shoe cover", "shoe carrier"]) &&
      // A backpack with a shoe compartment is still a backpack, so the shoe
      // wording only decides the axis when a bag is the head product.
      !has(title, ["backpack", "rucksack"]),
  ],
  [
    "laundry-bags",
    ({ title }) =>
      has(title, ["laundry bag", "laundry basket bag", "washing bag", "sneaker washing", "shoe washing"]),
  ],

  // ---- garment & travel organisation ------------------------------------
  [
    "garment-bags",
    ({ title }) =>
      has(title, [
        "garment bag",
        "garment cover",
        "suit bag",
        "suit cover",
        "dress bag",
        "clothing cover",
        "apparel cover",
        "blazer bag",
        "gown bag",
      ]),
  ],
  [
    "packing-cubes",
    ({ title }) =>
      has(title, ["packing cube", "compression cube", "packing organizer", "packing organiser"]) &&
      // A travel backpack that bundles packing cubes is a backpack first.
      !has(title, ["backpack", "rucksack"]),
  ],
  [
    "travel-organizers",
    ({ title }) =>
      has(title, [
        "luggage cover",
        "luggage protector",
        "travel organizer",
        "travel organiser",
        "passport holder",
        "cable roll",
        "travel pouch",
      ]),
  ],
  [
    "shoe-organizers",
    ({ title }) => has(title, ["shoe organizer", "shoe organiser", "shoe storage bag", "shoe rack bag"]),
  ],

  // ---- cooler & insulated ------------------------------------------------
  [
    "cooler-backpacks",
    ({ title }) => has(title, ["cooler backpack", "insulated backpack", "backpack cooler"]),
  ],
  [
    "lunch-bags",
    ({ title }) => has(title, ["lunch bag", "lunch box bag", "lunch cooler", "bento bag", "lunch tote"]),
  ],
  [
    "picnic-bags",
    ({ title }) => has(title, ["picnic bag", "picnic basket bag", "picnic cooler", "picnic tote"]),
  ],
  [
    "food-delivery-bags",
    ({ title }) =>
      has(title, ["delivery bag", "delivery backpack", "takeout bag", "take away bag", "courier bag", "pizza bag"]),
  ],
  [
    "insulated-shopping-bags",
    ({ title }) =>
      has(title, ["insulated tote", "insulated shopping bag", "thermal tote", "thermal shopping bag"]) ||
      (has(title, ["insulated", "thermal", "cooler"]) &&
        has(title, ["tote", "shopping", "carry bag"]) &&
        !has(title, ["lunch", "picnic", "delivery"])),
  ],
  [
    "cooler-bags",
    ({ title }) =>
      has(title, ["cooler bag", "cooler tote", "insulated bag", "insulated tote", "thermal bag", "cooling bag"]),
  ],

  // ---- cosmetic & toiletry ----------------------------------------------
  [
    "travel-wash-bags",
    ({ title }) =>
      has(title, ["wet dry", "wet/dry", "double chamber", "separated wet", "dry and wet"]),
  ],
  [
    "makeup-bags",
    ({ title }) => has(title, ["makeup bag", "make up bag", "makeup case", "brush bag", "brush case", "brush holder"]),
  ],
  [
    "beauty-organizer-bags",
    ({ title }) =>
      has(title, ["beauty organizer", "beauty organiser", "cosmetics organizer", "cosmetics organiser", "salon case", "makeup organizer", "makeup organiser"]),
  ],
  [
    "toiletry-bags",
    ({ title }) => has(title, ["toiletry", "dopp kit", "wash bag", "vanity bag", "wash pouch"]),
  ],
  [
    "cosmetic-pouches",
    ({ title }) => has(title, ["cosmetic", "makeup", "make up", "beauty bag", "cosmetics case"]),
  ],

  // ---- laptop & tech -----------------------------------------------------
  [
    "laptop-sleeves",
    ({ title }) =>
      has(title, ["laptop sleeve", "macbook sleeve", "notebook sleeve", "laptop case", "computer sleeve", "laptop pouch"]),
  ],
  [
    "tablet-sleeves",
    ({ title }) => has(title, ["tablet sleeve", "ipad sleeve", "ipad case", "tablet case", "tablet cover"]),
  ],
  [
    "cable-organizer-bags",
    ({ title }) =>
      has(title, ["cable organizer", "cable organiser", "cable pouch", "cable bag", "charger bag", "charging pouch", "accessory organizer", "accessory organiser"]),
  ],
  [
    "electronics-organizer-bags",
    ({ title }) =>
      has(title, ["earphone", "earbud", "headphone case", "electronics case", "electronics organizer", "electronics organiser", "device case", "charger case", "camera case"]),
  ],
  [
    "laptop-backpacks",
    ({ title }) => has(title, ["backpack", "rucksack", "back pack"]) && has(title, ["laptop", "computer", "macbook", "usb"]),
  ],
  [
    "laptop-bags",
    ({ title }) => has(title, ["laptop", "macbook", "computer"]) && has(title, ["tote", "bag", "sleeve", "carrier"]),
  ],

  // ---- backpacks ---------------------------------------------------------
  [
    "hiking-backpacks",
    ({ title }) =>
      has(title, ["backpack", "rucksack", "back pack"]) &&
      has(title, ["hiking", "trekking", "mountaineering", "camping", "outdoor backpack", "rifle"]),
  ],
  [
    "school-backpacks",
    ({ title }) =>
      has(title, ["backpack", "rucksack"]) &&
      has(title, ["school", "student", "kids", "children", "junior", "schoolbag", "school bag"]),
  ],
  [
    "business-backpacks",
    ({ title }) =>
      has(title, ["backpack", "rucksack"]) &&
      has(title, ["anti-theft", "anti theft", "roll top", "roll-top", "business", "commuter", "sleeve", "usb"]),
  ],
  [
    "travel-backpacks",
    ({ title }) =>
      has(title, ["backpack", "rucksack"]) &&
      has(title, ["travel", "carry on", "carry-on", "cabin", "weekend", "hiking trip", "convertible"]),
  ],
  [
    "drawstring-backpacks",
    ({ title }) =>
      has(title, ["drawstring", "cinch"]) && has(title, ["backpack", "shoulder bag", "back pack"]),
  ],
  [
    "casual-backpacks",
    ({ title }) => has(title, ["backpack", "rucksack", "back pack", "daypack", "day pack"]),
  ],

  // ---- drawstring family -------------------------------------------------
  [
    "gym-drawstring-bags",
    ({ title }) =>
      has(title, ["drawstring", "cinch"]) &&
      has(title, ["gym", "sport", "sweat", "fitness", "workout", "training", "sporty"]),
  ],
  [
    "cotton-drawstring-bags",
    ({ title, mat }) =>
      has(title, ["drawstring", "cinch"]) && has(mat, ["cotton", "canvas", "muslin", "linen"]),
  ],
  [
    "non-woven-drawstring-bags",
    ({ title, mat }) =>
      has(title, ["drawstring", "cinch"]) && has(mat, ["non woven", "non-woven", "nonwoven", "polypropylene", "pp "]),
  ],
  [
    "drawstring-pouches",
    ({ title }) => has(title, ["drawstring", "cinch"]),
  ],

  // ---- duffel & sports ---------------------------------------------------
  [
    "team-bags",
    ({ title }) => has(title, ["team bag", "team kit bag", "squad bag", "club bag", "training kit bag"]),
  ],
  [
    "foldable-duffel-bags",
    ({ title }) =>
      has(title, ["duffel", "duffle", "holdall"]) && has(title, ["foldable", "fold away", "fold-away", "folding"]),
  ],
  [
    "gym-duffel-bags",
    ({ title }) =>
      has(title, ["duffel", "duffle", "holdall"]) &&
      has(title, ["gym", "fitness", "workout", "training", "squash"]),
  ],
  [
    "travel-duffel-bags",
    ({ title }) =>
      has(title, ["duffel", "duffle", "holdall", "weekender"]) &&
      has(title, ["travel", "weekend", "trip", "airport"]),
  ],
  [
    "sports-bags",
    ({ title }) =>
      has(title, ["duffel", "duffle", "holdall", "sports bag", "sport bag", "training bag", "yoga mat"]),
  ],

  // ---- paper bags --------------------------------------------------------
  [
    "food-paper-bags",
    ({ title }) =>
      has(title, ["kraft"]) && has(title, ["food", "snack", "bakery", "bread", "self seal", "self-seal", "window", "burger", "takeaway"]),
  ],
  [
    "kraft-paper-bags",
    ({ title }) => has(title, ["kraft"]),
  ],
  [
    "luxury-paper-bags",
    ({ title }) => has(title, ["paper"]) && has(title, ["luxury", "magnetic", "rigid", "premium", "high-end"]),
  ],
  [
    "gift-paper-bags",
    ({ title }) => has(title, ["paper"]) && has(title, ["gift", "present", "ribbon", "christmas"]),
  ],
  [
    "retail-paper-bags",
    ({ title }) => has(title, ["paper bag", "paper tote", "paper carry", "dupont", "art paper", "card paper", "paper shopping"]),
  ],

  // ---- specialty ---------------------------------------------------------
  [
    "gun-tactical-pouches",
    ({ title }) =>
      has(title, ["holster", "gun bag", "gun case", "rifle sling", "rifle bag", "mole ", "molle", "tactical", "ammo"]),
  ],
  [
    "tool-bags",
    ({ title }) =>
      has(title, ["tool bag", "tool pouch", "tool roll", "tool organizer", "tool organiser", "tool kit bag", "carpenter"]),
  ],
  [
    "pet-bags",
    // Only a real pet carrier counts. A tote printed with a dog or a cat is
    // still a tote, so an animal print alone must not decide the axis.
    ({ title }) =>
      has(title, [
        "pet carrier",
        "pet bag",
        "pet backpack",
        "pet pouch",
        "dog carrier",
        "dog bag",
        "dog backpack",
        "dog pouch",
        "cat carrier",
        "cat bag",
        "cat backpack",
        "cat pouch",
      ]),
  ],
  [
    "automotive-storage-bags",
    ({ title }) =>
      has(title, ["automotive", "car organizer", "car organiser", "seat back", "seatback", "trunk organizer", "boot organizer", "vehicle organizer", "car storage"]),
  ],
  [
    "waist-running-bags",
    ({ title }) => has(title, ["waist bag", "waist pack", "fanny pack", "belt bag", "running belt", "waist pouch"]),
  ],
  [
    "crossbody-sling-bags",
    ({ title }) => has(title, ["crossbody", "cross body", "sling bag", "chest bag", "shoulder bag"]),
  ],
  [
    "wet-bags",
    // A wet bag is a bag built to hold wet clothes. A bag that merely says
    // "waterproof" is a material claim, not a wet-and-dry compartment.
    ({ title }) =>
      has(title, [
        "wet bag",
        "wet/dry bag",
        "dry/wet bag",
        "wet and dry bag",
        "wet & dry bag",
        "two compartment wet",
      ]),
  ],
  [
    "mesh-bags",
    ({ title, mat }) => has(title, ["mesh", "net bag", "net tote"]) || has(mat, ["mesh"]),
  ],
  [
    "pvc-bags",
    ({ title, mat }) => has(title, ["pvc", "vinyl", "transparent tote", "clear tote"]) || has(mat, ["pvc", "vinyle"]),
  ],

  // ---- tote family -------------------------------------------------------
  [
    "jute-tote-bags",
    ({ title, mat }) =>
      has(mat, ["jute", "hessian", "burlap"]) ||
      (has(title, ["jute", "hessian", "burlap"]) &&
        !has(mat, ["canvas", "cotton", "polyester", "non woven", "non-woven"])),
  ],
  [
    "foldable-tote-bags",
    ({ title }) =>
      has(title, ["tote"]) && has(title, ["foldable", "fold away", "fold-away", "folding", "fold up"]),
  ],
  [
    "structured-tote-bags",
    ({ title }) =>
      has(title, ["tote"]) &&
      has(title, ["structured", "gusset", "box base", "boxed base", "board base", "reinforced base", "bottom"]),
  ],
  [
    "non-woven-tote-bags",
    ({ title, mat }) =>
      has(title, ["tote"]) && has(mat, ["non woven", "non-woven", "nonwoven", "polypropylene", "pp "]),
  ],
  [
    "canvas-tote-bags",
    ({ title, mat }) => has(title, ["tote"]) && has(mat, ["canvas"]),
  ],
  [
    "cotton-tote-bags",
    ({ title, mat }) => has(title, ["tote"]) && has(mat, ["cotton", "muslin", "linen"]),
  ],

  // ---- shopping family ---------------------------------------------------
  [
    "pp-woven-bags",
    ({ title, mat }) => {
      // The word "woven" sits inside "non-woven", so every woven needle has
      // to exclude the non-woven material before it can match.
      const nonWoven =
        has(title, ["non woven", "non-woven", "nonwoven"]) ||
        has(mat, ["non woven", "non-woven", "nonwoven"]);
      if (nonWoven) return false;
      return (
        has(title, ["pp woven", "pp shopping", "woven shopping", "woven bag", "woven tote"]) ||
        (has(mat, ["pp woven", "polypropylene"]) && has(title, ["bag", "tote"]))
      );
    },
  ],
  [
    "grocery-bags",
    ({ title }) => has(title, ["grocery bag", "grocery tote", "grocery carrier"]),
  ],
  [
    "supermarket-bags",
    ({ title }) => has(title, ["supermarket", "trolley bag", "trolley bag"]),
  ],
  [
    "laminated-shopping-bags",
    ({ title }) => has(title, ["laminated", "lamination"]) && has(title, ["shopping", "carry bag", "tote"]),
  ],
  [
    "non-woven-shopping-bags",
    ({ title, mat }) =>
      has(title, ["shopping bag", "shopping tote", "carry bag", "shopper bag"]) &&
      has(mat, ["non woven", "non-woven", "nonwoven", "polypropylene", "pp "]),
  ],
  [
    "canvas-shopping-bags",
    ({ title, mat }) =>
      has(title, ["shopping bag", "shopping tote", "carry bag", "shopper bag"]) && has(mat, ["canvas"]),
  ],
  [
    "reusable-shopping-bags",
    ({ title }) => has(title, ["shopping bag", "shopping tote", "shopper bag", "reusable bag", "carry bag"]),
  ],
];

/**
 * Group id fallback. Each scraped group is a coherent shelf in the source
 * shop, so it maps onto one subcategory when no keyword rule fires.
 */
const GROUP_FALLBACK = {
  969777945: "drawstring-pouches",
  968505871: "non-woven-tote-bags",
  968794035: "canvas-tote-bags",
  969307993: "mesh-bags",
  969749187: "casual-backpacks",
  969792352: "cosmetic-pouches",
  968515445: "canvas-tote-bags",
  968146390: "cooler-bags",
  969293591: "reusable-shopping-bags",
  974035602: "crossbody-sling-bags",
  968770071: "garment-bags",
  970920395: "pvc-bags",
  968477080: "kraft-paper-bags",
};

/**
 * @returns {{sub: string, matched: string}} the subcategory slug and the
 *   rule that produced it ("rule:<slug>", "group:<id>" or "fallback").
 */
export function classifySubcategory(product) {
  const specs = parseSpecs(product.description);
  const title = norm(`${product.name} ${product.source_title ?? ""}`);
  const mat = norm((product.materials || []).join(" "));
  const style = norm(specs.style);
  // The published field is "Closure Type". A value that lists several options
  // is the manufacturer's menu, so it is not a fact about this product.
  const closureValue = String(specs["closure type"] ?? "");
  const closure = norm(
    closureValue.includes(",") ? "" : closureValue,
  );

  const context = { title, mat, style, closure };

  for (const [sub, matcher] of RULES) {
    if (matcher(context)) return { sub, matched: `rule:${sub}` };
  }

  const group = product.group_id;
  if (GROUP_FALLBACK[group]) {
    return { sub: GROUP_FALLBACK[group], matched: `group:${group}` };
  }
  return { sub: "reusable-shopping-bags", matched: "fallback" };
}

/**
 * Material phrase used in the new product name. Scraped material strings are
 * noisy ("100% Cotton/Canvas", "Non woven/Non-woven"), so they are collapsed
 * into one canonical phrase.
 */
const MATERIAL_PHRASES = [
  [/non[-\s]?woven|nonwoven|spun[-\s]?bond|polypropylene|pp film/i, "Non-Woven"],
  [/cotton canvas|cotton\/canvas/i, "Cotton Canvas"],
  [/canvas/i, "Canvas"],
  [/cotton|muslin/i, "Cotton"],
  [/jute|hessian|burlap/i, "Jute"],
  [/kraft/i, "Kraft Paper"],
  [/dupont/i, "DuPont Paper"],
  [/pvc|vinyle/i, "PVC"],
  [/pu leather|polyurethane/i, "PU"],
  [/oxford/i, "Oxford"],
  [/felt/i, "Felt"],
  [/nylon/i, "Nylon"],
  [/polyester/i, "Polyester"],
  [/mesh/i, "Mesh"],
  [/alumini?um foil/i, "Aluminium Foil"],
  [/corduroy/i, "Corduroy"],
  [/leather/i, "Leather"],
  [/paper/i, "Paper"],
  [/tpu/i, "TPU"],
  [/eva/i, "EVA"],
];

/**
 * Resolve the canonical material phrase of a product.
 *
 * The marketplace publishes a structured "Material" field in the spec sheet.
 * That field names the main material of the product, so it wins over the
 * material list, which often lists every available option — "100% Cotton|
 * Canvas" for a cotton bag with an optional canvas panel would otherwise be
 * read as a canvas product.
 */
export function materialPhrase(materials, specMaterial) {
  if (specMaterial) {
    const phrase = phraseFromMaterial(specMaterial);
    if (phrase !== "Mixed") return phrase;
  }
  return phraseFromMaterial((materials || []).join(", "));
}

/** Match one material text against the canonical phrase table. */
function phraseFromMaterial(text) {
  for (const [pattern, phrase] of MATERIAL_PHRASES) {
    if (pattern.test(text)) return phrase;
  }
  return "Mixed";
}
