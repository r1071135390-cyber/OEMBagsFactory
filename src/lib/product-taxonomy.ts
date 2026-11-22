/**
 * The product classification axis — two levels, one owner each.
 *
 *   Level 1 (main)      the bag family the buyer is shopping for
 *   Level 2 (sub)       the specific structure / material / use
 *
 * Rules that keep the axis clean:
 *
 *   1. Every product has exactly ONE main category and ONE subcategory.
 *      Both live on the product row (`main_category`, `subcategory`).
 *   2. `product_categories` holds only AUXILIARY cross-links — related
 *      subcategories that are not the product's own classification. They
 *      drive internal linking and related-product blocks, never the
 *      canonical topic of the URL.
 *   3. Industry applications stay out of this axis. They live in
 *      `use_cases` / `industries` and get their own pages.
 *
 * The 11 main categories and their subcategories follow the SEO
 * restructuring plan (OEMBagsFactory 优化策略 2026-11-22). Subcategories
 * marked `extension` were added because the live catalogue holds real
 * products the original list had no home for — they are deliberately
 * kept visible here rather than forced into a wrong bucket.
 */

export type ProductSubCategory = {
  slug: string;
  title: string;
  description: string;
  /** True when the subcategory was added beyond the original plan list. */
  extension?: boolean;
};

export type ProductMainCategory = {
  slug: string;
  title: string;
  description: string;
  subcategories: ProductSubCategory[];
};

export const PRODUCT_TAXONOMY: ProductMainCategory[] = [
  {
    slug: "tote-bags",
    title: "Tote Bags",
    description:
      "Everyday carry totes built for branding, retail and gifting — the highest-volume custom bag format.",
    subcategories: [
      {
        slug: "canvas-tote-bags",
        title: "Canvas Tote Bags",
        description:
          "Cotton canvas totes with reinforced handles, the workhorse format for screen printing and embroidery.",
      },
      {
        slug: "cotton-tote-bags",
        title: "Cotton Tote Bags",
        description:
          "Plain-weave cotton totes for retail merchandise, giveaways and light-gauge printing.",
      },
      {
        slug: "non-woven-tote-bags",
        title: "Non-Woven Tote Bags",
        description:
          "Spun-bond non-woven totes — low unit cost, laminated or stitched, for bulk promotional runs.",
      },
      {
        slug: "foldable-tote-bags",
        title: "Foldable Tote Bags",
        description:
          "Totes that roll or fold flat for packing into shipment cartons and conference goodie bags.",
      },
      {
        slug: "jute-tote-bags",
        title: "Jute Tote Bags",
        description:
          "Natural jute and burlap totes with rope handles, for eco and rustic gift programmes.",
      },
      {
        slug: "structured-tote-bags",
        title: "Structured Tote Bags",
        description:
          "Boxed-base and gusseted totes that hold their shape on the shelf or on the stand.",
      },
    ],
  },
  {
    slug: "shopping-bags",
    title: "Shopping Bags",
    description:
      "Carry bags bought for the shopping use case — grocery runs, supermarket promotions and reusable retail programmes.",
    subcategories: [
      {
        slug: "reusable-shopping-bags",
        title: "Reusable Shopping Bags",
        description:
          "Reusable carry bags for campaigns, market stalls and eco substitutions of single-use plastic.",
      },
      {
        slug: "grocery-bags",
        title: "Grocery Bags",
        description:
          "Grocery carrier formats sized for supermarket checkouts and produce departments.",
      },
      {
        slug: "supermarket-bags",
        title: "Supermarket Bags",
        description:
          "Handle and trolley bags built for supermarket chains and in-store merchandising.",
      },
      {
        slug: "pp-woven-bags",
        title: "PP Woven Bags",
        description:
          "Woven polypropylene carry bags — the strongest, lowest-cost reusable option at volume.",
      },
      {
        slug: "laminated-shopping-bags",
        title: "Laminated Shopping Bags",
        description:
          "Laminated shopping totes with a printed surface that resists moisture and scuffing.",
      },
      {
        slug: "canvas-shopping-bags",
        title: "Canvas Shopping Bags",
        description:
          "Canvas shopping totes in heavy canvas for retail reuse programmes and boutique brands.",
        extension: true,
      },
      {
        slug: "non-woven-shopping-bags",
        title: "Non-Woven Shopping Bags",
        description:
          "Printed non-woven shopping bags for supermarkets, events and mass-market promotions.",
        extension: true,
      },
    ],
  },
  {
    slug: "drawstring-bags",
    title: "Drawstring Bags",
    description:
      "Cinch-close bags with a cord closure — cheap to produce, easy to hand out in bulk.",
    subcategories: [
      {
        slug: "drawstring-backpacks",
        title: "Drawstring Backpacks",
        description:
          "Drawstring packs with shoulder cords, the classic promotional give-away format.",
      },
      {
        slug: "gym-drawstring-bags",
        title: "Gym Drawstring Bags",
        description:
          "Sport and gym sack formats for training kits, towels and team handouts.",
      },
      {
        slug: "cotton-drawstring-bags",
        title: "Cotton Drawstring Bags",
        description:
          "Cotton and cotton-canvas cinch bags with cord or ribbon closures.",
      },
      {
        slug: "non-woven-drawstring-bags",
        title: "Non-Woven Drawstring Bags",
        description:
          "Non-woven and PP cinch bags for the cheapest bulk giveaway runs.",
      },
      {
        slug: "shoe-bags",
        title: "Shoe Bags",
        description:
          "Drawstring shoe carriers in non-woven, oxford and polyester for retail and travel use.",
      },
      {
        slug: "drawstring-pouches",
        title: "Drawstring Pouches",
        description:
          "Small cinch pouches for jewellery, gifts and trinket packs.",
        extension: true,
      },
    ],
  },
  {
    slug: "backpacks",
    title: "Backpacks",
    description:
      "Two-strap carry bags for work, school, commuting and outdoor use.",
    subcategories: [
      {
        slug: "casual-backpacks",
        title: "Casual Backpacks",
        description:
          "Everyday daypacks with padded straps and front pockets.",
      },
      {
        slug: "business-backpacks",
        title: "Business Backpacks",
        description:
          "Anti-theft and roll-top commuters built for laptop carry and corporate use.",
      },
      {
        slug: "laptop-backpacks",
        title: "Laptop Backpacks",
        description:
          "Backpacks with a padded, sized laptop compartment and organised interior.",
      },
      {
        slug: "school-backpacks",
        title: "School Backpacks",
        description:
          "Student and junior backpacks sized for classroom and campus use.",
      },
      {
        slug: "travel-backpacks",
        title: "Travel Backpacks",
        description:
          "Expandable and cabin-size travel packs for tours, hiking and carry-on programmes.",
      },
      {
        slug: "hiking-backpacks",
        title: "Hiking Backpacks",
        description:
          "Outdoor packs with capacity ratings, rain covers and technical suspension.",
      },
    ],
  },
  {
    slug: "duffel-sports-bags",
    title: "Duffel & Sports Bags",
    description:
      "Wide-mouth carry-all bags for the gym, the pitch and the weekend trip.",
    subcategories: [
      {
        slug: "gym-duffel-bags",
        title: "Gym Duffel Bags",
        description:
          "Squat, barrel and holdall formats for fitness kits and club bulk orders.",
      },
      {
        slug: "sports-bags",
        title: "Sports Bags",
        description:
          "General sports carry bags for team kit, tournaments and leisure brands.",
      },
      {
        slug: "travel-duffel-bags",
        title: "Travel Duffel Bags",
        description:
          "Weekender and holdall duffels with shoe compartments and trolley sleeves.",
      },
      {
        slug: "team-bags",
        title: "Team Bags",
        description:
          "Team-issued kit bags with printed club or squad branding.",
      },
      {
        slug: "foldable-duffel-bags",
        title: "Foldable Duffel Bags",
        description:
          "Duffels that fold flat for storage and shipping, then spring back into shape.",
      },
    ],
  },
  {
    slug: "cooler-insulated-bags",
    title: "Cooler & Insulated Bags",
    description:
      "Thermal bags that hold temperature — lunch carriers, picnic bags and delivery totes.",
    subcategories: [
      {
        slug: "cooler-bags",
        title: "Cooler Bags",
        description:
          "Insulated cooler bags and cases with foil or PEVA lining.",
      },
      {
        slug: "lunch-bags",
        title: "Lunch Bags",
        description:
          "Lunch carriers for school, office and staff meal programmes.",
      },
      {
        slug: "insulated-shopping-bags",
        title: "Insulated Shopping Bags",
        description:
          "Insulated tote formats that combine carrying capacity with temperature control.",
      },
      {
        slug: "picnic-bags",
        title: "Picnic Bags",
        description:
          "Large picnic carriers with wipe-clean linings for outdoor and event use.",
      },
      {
        slug: "food-delivery-bags",
        title: "Food Delivery Bags",
        description:
          "Insulated delivery bags for takeaway, pizza and catering runs.",
      },
      {
        slug: "cooler-backpacks",
        title: "Cooler Backpacks",
        description:
          "Backpack formats with an insulated compartment for drinks and meals on the move.",
        extension: true,
      },
    ],
  },
  {
    slug: "cosmetic-toiletry-bags",
    title: "Cosmetic & Toiletry Bags",
    description:
      "Makeup and wash bags for beauty brands, salons, hotels and gift sets.",
    subcategories: [
      {
        slug: "cosmetic-pouches",
        title: "Cosmetic Pouches",
        description:
          "Soft cosmetic pouches for sample sets, travel kits and gift-with-purchase.",
      },
      {
        slug: "makeup-bags",
        title: "Makeup Bags",
        description:
          "Makeup and brush organisers with compartments for beauty brands.",
      },
      {
        slug: "toiletry-bags",
        title: "Toiletry Bags",
        description:
          "Dopp-kit style wash bags with zips and grab handles for travel.",
      },
      {
        slug: "travel-wash-bags",
        title: "Travel Wash Bags",
        description:
          "Wet/dry separated wash bags that keep damp kit away from dry items.",
      },
      {
        slug: "beauty-organizer-bags",
        title: "Beauty Organizer Bags",
        description:
          "Case and box formats for professional beauty tool storage.",
      },
    ],
  },
  {
    slug: "laptop-tech-bags",
    title: "Laptop & Tech Bags",
    description:
      "Padded carriers for laptops, tablets and the cables that go with them.",
    subcategories: [
      {
        slug: "laptop-sleeves",
        title: "Laptop Sleeves",
        description:
          "Padded sleeves in felt, PU and nylon for device protection.",
      },
      {
        slug: "laptop-bags",
        title: "Laptop Bags",
        description:
          "Totes and shoulder bags sized to carry a laptop with room for documents.",
      },
      {
        slug: "tablet-sleeves",
        title: "Tablet Sleeves",
        description:
          "Fitted sleeves and folios for tablets and large-screen devices.",
      },
      {
        slug: "electronics-organizer-bags",
        title: "Electronics Organizer Bags",
        description:
          "Hard and soft cases for earphones, cameras and other small devices.",
      },
      {
        slug: "cable-organizer-bags",
        title: "Cable Organizer Bags",
        description:
          "Roll-up and pouch formats that keep chargers and cables tidy.",
      },
    ],
  },
  {
    slug: "travel-organizer-bags",
    title: "Travel & Organizer Bags",
    description:
      "Packing, garment and storage bags that organise a case, a wardrobe or a trip.",
    subcategories: [
      {
        slug: "packing-cubes",
        title: "Packing Cubes",
        description:
          "Compression and packing cubes that split a case into ordered compartments.",
      },
      {
        slug: "travel-organizers",
        title: "Travel Organizers",
        description:
          "Cable rolls, pouches and hanging organisers for travel and carry-on use.",
      },
      {
        slug: "garment-bags",
        title: "Garment Bags",
        description:
          "Suit, dress and coat carriers for dry cleaners, bridal and tailoring.",
      },
      {
        slug: "laundry-bags",
        title: "Laundry Bags",
        description:
          "Washing bags for shoes and delicates that need a separate wash.",
      },
      {
        slug: "shoe-organizers",
        title: "Shoe Organizers",
        description:
          "Shoe storage bags and organisers for travel and wardrobe use.",
      },
    ],
  },
  {
    slug: "paper-bags",
    title: "Paper Bags",
    description:
      "Printed paper carry bags for retail, gifting and food take-away.",
    subcategories: [
      {
        slug: "kraft-paper-bags",
        title: "Kraft Paper Bags",
        description:
          "Unbleached kraft carry bags with reinforced flat or rope handles.",
      },
      {
        slug: "retail-paper-bags",
        title: "Retail Paper Bags",
        description:
          "Dupont and art paper bags for boutique and checkout use.",
      },
      {
        slug: "gift-paper-bags",
        title: "Gift Paper Bags",
        description:
          "Present and gift bags with ribbon, foil and rigid bases.",
      },
      {
        slug: "luxury-paper-bags",
        title: "Luxury Paper Bags",
        description:
          "Rigid, magnetic and foil-finished paper bags for premium retail.",
      },
      {
        slug: "food-paper-bags",
        title: "Food Paper Bags",
        description:
          "Grease-resistant and windowed kraft bags for food and bakery use.",
      },
    ],
  },
  {
    slug: "specialty-functional-bags",
    title: "Specialty & Functional Bags",
    description:
      "Purpose-built bags for technical jobs — mesh, clear PVC, pets, tools and vehicles.",
    subcategories: [
      {
        slug: "mesh-bags",
        title: "Mesh Bags",
        description:
          "Air-permeable mesh carry bags for produce, market shopping, kit and laundry.",
      },
      {
        slug: "pvc-bags",
        title: "PVC Bags",
        description:
          "Clear and translucent PVC carry bags for wet weather and events.",
      },
      {
        slug: "wet-bags",
        title: "Wet Bags",
        description:
          "Waterproof and wet/dry separated bags for outdoor and marine use.",
      },
      {
        slug: "pet-bags",
        title: "Pet Bags",
        description:
          "Carriers, outing packs and treat pouches for the pet trade.",
      },
      {
        slug: "tool-bags",
        title: "Tool Bags",
        description:
          "Reinforced tool carriers, pouches and tactical rigs for trades and outdoor gear.",
      },
      {
        slug: "automotive-storage-bags",
        title: "Automotive Storage Bags",
        description:
          "Boot organisers, seat-back storage and interior organisers for car accessories.",
      },
      {
        slug: "crossbody-sling-bags",
        title: "Crossbody & Sling Bags",
        description:
          "Shoulder and crossbody formats worn hands-free for commuting and travel.",
        extension: true,
      },
      {
        slug: "waist-running-bags",
        title: "Waist & Running Bags",
        description:
          "Waist packs and belt bags for running, cycling and festival use.",
        extension: true,
      },
      {
        slug: "gun-tactical-pouches",
        title: "Gun & Tactical Pouches",
        description:
          "Holsters, MOLLE pouches and rifle slings for tactical and hunting brands.",
        extension: true,
      },
    ],
  },
];

export type ProductSubCategoryRecord = ProductSubCategory & {
  parentSlug: string;
  parentTitle: string;
};

export const PRODUCT_SUB_CATEGORIES: ProductSubCategoryRecord[] =
  PRODUCT_TAXONOMY.flatMap((main) =>
    main.subcategories.map((sub) => ({
      ...sub,
      parentSlug: main.slug,
      parentTitle: main.title,
    })),
  );

export const PRODUCT_MAIN_CATEGORIES = PRODUCT_TAXONOMY;

export const productMainCategoryBySlug: Record<string, ProductMainCategory> =
  Object.fromEntries(PRODUCT_TAXONOMY.map((item) => [item.slug, item]));

export const productSubCategoryBySlug: Record<string, ProductSubCategoryRecord> =
  Object.fromEntries(PRODUCT_SUB_CATEGORIES.map((item) => [item.slug, item]));

/** The main category a subcategory belongs to. */
export function mainCategoryOf(subSlug: string): string | undefined {
  return productSubCategoryBySlug[subSlug]?.parentSlug;
}

/** "Tote Bags / Canvas Tote Bags" — the breadcrumb pair for a product. */
export function categoryPathOf(subSlug: string): string {
  const sub = productSubCategoryBySlug[subSlug];
  if (!sub) return "";
  return `${sub.parentTitle} / ${sub.title}`;
}

export function productMainCategoryLabel(slug: string): string {
  return productMainCategoryBySlug[slug]?.title ?? slug.replace(/-/g, " ");
}

export function productSubCategoryLabel(slug: string): string {
  return productSubCategoryBySlug[slug]?.title ?? slug.replace(/-/g, " ");
}
