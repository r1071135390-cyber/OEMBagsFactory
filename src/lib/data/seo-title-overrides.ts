/**
 * Search Console–driven SEO title overrides.
 *
 * Source: GSC Performance export 2026-12-06. These slugs already rank in the
 * top 20 for specific commercial queries ("oem waterproof wash bag" at 3.5,
 * "oem toiletry bag with handles" at 3.7, "oem nylon makeup bag" at 5.7 …)
 * but the ranking titles do not contain the ranking phrase. Weaving the
 * query into the <title> lifts CTR without touching the on-page H1, which
 * stays the human-readable product name.
 *
 * Applied only to the <title> tag in generateMetadata — the page H1 keeps
 * the catalogue name.
 */
export const seoTitleOverrides: Record<string, string> = {
  "waterproof-wet-dry-toiletry-pouch":
    "OEM Waterproof Wash Bag — Wet/Dry Toiletry Pouch",
  "hanging-toiletry-bag-large-capacity-travel-wash-bag-cosmetic-case-fron":
    "OEM Toiletry Bag with Handles | Hanging Travel Wash Bag",
  "pink-nylon-travel-makeup-bag-cosmetic-toiletry-case-double-compartment":
    "OEM Nylon Makeup Bag — Double-Zip Cosmetic Case",
  "nylon-eco-friendly-mesh-cosmetic-bag-zipper-closure-foldable-travel-st":
    "OEM Nylon Cosmetic Pouch — Foldable Zipper Closure",
  "quilted-heart-pattern-large-water-resistant-cosmetic-makeup-bag-set-bo":
    "Double-Zip Makeup Bag OEM | Quilted Cosmetic Bag Set",
  "waterproof-oxford-sports-duffel":
    "OEM Sports Travel Bag — Waterproof Oxford Duffel",
  "oxford-cloth-insulated-cooler-bag":
    "OEM Oxford Cooler Bag Manufacturer — Leakproof Insulated",
  "childrens-oxford-backpack":
    "Oxford Initials Backpack — OEM Children's School Bag",
};
