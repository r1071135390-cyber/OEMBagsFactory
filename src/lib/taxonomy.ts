/**
 * Single source of truth for the catalogue taxonomy.
 *
 * Seven filter dimensions:
 *   1. Materials      -> derived from products.materials
 *   2. Bag family     -> products.main_category (level 1 of the product axis)
 *   3. Bag type       -> products.subcategory     (level 2 of the product axis)
 *   4. Use case       -> products.use_cases        (jsonb)
 *   5. Client industry -> products.industries      (jsonb)
 *   6. Business model -> products.business_models  (jsonb)
 *   7. Branding method -> derived from products.customizations
 *
 * The product axis itself lives in `@/lib/product-taxonomy`; the legacy flat
 * `PRODUCT_CATEGORIES` list below is kept only so old links and stored rows
 * can still be labelled.
 *
 * Slugs are the stored values; all display copy lives here so pages,
 * components and the query layer never drift apart.
 */

import {
  PRODUCT_MAIN_CATEGORIES,
  PRODUCT_SUB_CATEGORIES,
  productMainCategoryBySlug,
  productSubCategoryBySlug,
} from "@/lib/product-taxonomy";

export type UseCase = {
  slug: string;
  number: string;
  title: string;
  lead: string;
  whoBuys: string[];
  purchaseDrivers: string[];
  typicalTerms: {
    moq: string;
    leadTime: string;
    sample: string;
    payment: string;
  };
  howTheyBuy: string[];
  image: string;
  isCatalogueMarket: boolean;
  /** How well this market matches our current supply chain. */
  fit: MarketFit;
  /** One of the three markets we actively push first. */
  priority: boolean;
  /** Long-tail phrases this landing page should answer for. */
  searchTerms: string[];
  /** Question / answer pairs rendered as FAQPage structured data. */
  faqs: { question: string; answer: string }[];
};

/**
 * How a market fits our supply chain today.
 *   core       - strongest ground, catalogue ready
 *   strong     - we build for it routinely
 *   specialist - needs its own product line and process
 *   later      - worth studying, not yet a priority
 *   on-hold    - compliance or engineering hurdles keep it out for now
 */
export type MarketFit = "core" | "strong" | "specialist" | "later" | "on-hold";

export const MARKET_FIT_LABELS: Record<MarketFit, string> = {
  core: "Best fit",
  strong: "Strong fit",
  specialist: "Specialist line",
  later: "Later phase",
  "on-hold": "Not a priority",
};

export type ProcurementModel = {
  slug: string;
  key: string;
  title: string;
  summary: string;
  includes: string[];
  bestFor: string[];
  /** Position in the order we recommend rolling these out (1 = first). */
  rolloutOrder: number;
};

export type BusinessModel = {
  slug: string;
  key: string;
  title: string;
  summary: string;
  drivers: string[];
  exampleProducts: string[];
};

export type Industry = {
  slug: string;
  title: string;
  summary: string;
  /** Who buys from us inside this industry. */
  whoBuys: string[];
  /** What actually decides the order for this industry. */
  purchaseDrivers: string[];
  /** Commercial terms this industry usually starts from. */
  typicalTerms: {
    moq: string;
    leadTime: string;
    sample: string;
    payment: string;
  };
  /** Long-tail search phrases this landing page is written to answer. */
  searchTerms: string[];
  /** Question / answer pairs rendered as FAQPage structured data. */
  faqs: { question: string; answer: string }[];
  /** Market (use case) slugs that overlap with this industry. */
  relatedMarkets: string[];
};

export type BrandingMethod = {
  slug: string;
  title: string;
};

/**
 * The product-category axis — which physical bag the buyer orders.
 *
 * Distinct from the material axis (`MATERIALS`, derived from a product's
 * free-text `materials` list) and from use cases (why the bag is bought).
 */
export type ProductCategory = {
  slug: string;
  title: string;
  description: string;
};

export const USE_CASES: UseCase[] = [
  {
    slug: "food-delivery",
    number: "01",
    title: "Food delivery & food service",
    lead: "Bags built to keep food hot or cold, survive a delivery route and arrive intact.",
    whoBuys: [
      "Delivery platforms",
      "Restaurants and catering chains",
      "Food courier companies",
      "Supermarkets and grocery delivery",
    ],
    purchaseDrivers: [
      "Insulation performance",
      "Leak and tear resistance",
      "Faster rider turnaround",
      "Print quality at volume",
    ],
    typicalTerms: {
      moq: "200 – 500 pcs",
      leadTime: "25 – 35 days",
      sample: "7 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Rolling framework orders with monthly repeats",
      "Seasonal spikes around festivals and promotions",
    ],
    image: "/images/ali-cooler-pizza-delivery.jpg",
    isCatalogueMarket: true,
    fit: "specialist",
    priority: false,
    searchTerms: [
      "custom pizza delivery bags",
      "insulated food delivery backpacks",
      "grocery delivery insulated bags",
      "takeout insulated bags for restaurants",
    ],
    faqs: [
      {
        question: "How long do insulated delivery bags keep food hot?",
        answer:
          "Our 8–12 mm PEVA-laminated liners hold temperature for 60–90 minutes, which covers a typical urban delivery route. Thicker builds and foil-faced liners extend that window for long-distance runs.",
      },
      {
        question: "Can you match the delivery bag we already use?",
        answer:
          "Yes. Send a sample or the internal dimensions and we reproduce the shell, the gusset, the liner thickness and the closure so it fits your existing packing station and rider process.",
      },
      {
        question: "What is the minimum order for delivery bags?",
        answer:
          "MOQ starts at 200 pieces per model for insulated carriers, and mixed sizes count towards the same MOQ. We can hold liner and shell stock so repeat fleet orders ship faster.",
      },
    ],
  },
  {
    slug: "promotional",
    number: "02",
    title: "Advertising & promotional merchandise",
    lead: "Print-ready bags that carry a brand into every street, trade show and giveaway drop.",
    whoBuys: [
      "Advertising and print agencies",
      "Corporate procurement teams",
      "Trade show and exhibition organisers",
      "Promotional product distributors",
    ],
    purchaseDrivers: [
      "Print quality and colour matching",
      "Volume pricing",
      "Delivery deadline",
      "Low minimum order for trial runs",
    ],
    typicalTerms: {
      moq: "100 – 500 pcs",
      leadTime: "15 – 25 days",
      sample: "5 – 7 days, digital proof first",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Quote per campaign or event",
      "Repeat seasonal orders for the same client",
    ],
    image: "/images/industry-promotional.jpg",
    isCatalogueMarket: true,
    fit: "core",
    priority: true,
    searchTerms: [
      "custom promotional bags wholesale",
      "logo canvas tote bags bulk",
      "trade show giveaway bags supplier",
      "branded giveaway bag manufacturer",
    ],
    faqs: [
      {
        question: "What is the minimum order for printed promotional bags?",
        answer:
          "MOQ starts at 100 pieces per model for canvas and non-woven totes. Below that the unit cost per print setup is hard to justify, so we would normally point you at a stock model with your own branding.",
      },
      {
        question: "How do you match my brand colour?",
        answer:
          "We print to your Pantone reference and send a physical strike-off or a production sample before the run. For multi-colour artwork we separate the colours and confirm each one on the actual fabric, because cotton and non-woven absorb ink differently.",
      },
      {
        question: "Can you hit a giveaway deadline?",
        answer:
          "Yes. Give us the date and we work backwards from it: digital proof at D-10, sample at D-7, artwork approval at D-5 and production from D-4. Air freight or courier covers the final days when the date is fixed.",
      },
    ],
  },
  {
    slug: "fashion-retail",
    number: "03",
    title: "Fashion & retail bags",
    lead: "Retail-ready bags with the silhouette, handle and finish a label needs to sell on.",
    whoBuys: [
      "Bag and fashion brands",
      "Fashion e-commerce stores",
      "Boutiques and department stores",
      "Independent designers",
    ],
    purchaseDrivers: [
      "Silhouette and design development",
      "Material and hardware quality",
      "Packaging and presentation",
      "Consistent colour across reorders",
    ],
    typicalTerms: {
      moq: "200 – 500 pcs",
      leadTime: "30 – 45 days",
      sample: "10 – 15 days, pre-production sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Seasonal collection drops",
      "Private label programmes with staggered deliveries",
    ],
    image: "/images/industry-fashion.jpg",
    isCatalogueMarket: true,
    fit: "core",
    priority: true,
    searchTerms: [
      "private label bag manufacturer",
      "custom fashion tote bags supplier",
      "brand bag OEM supplier China",
      "custom retail bags bulk order",
    ],
    faqs: [
      {
        question: "Can you develop a bag to our own design?",
        answer:
          "Yes. Send a sketch, a photograph of a bag you like, or an existing sample. Our pattern-making team turns it into a cut, stitched pre-production sample so you can judge the silhouette and handle before the run.",
      },
      {
        question: "How do you keep colour consistent between seasons?",
        answer:
          "We keep the dyed fabric and the print screens on file for your programme, so a reorder in the next season comes from the same batch. For a new colour we run a lab dip or a strike-off first.",
      },
      {
        question: "Do you ship retail-ready packaging?",
        answer:
          "Yes. We poly-bag each piece, insert your hang tag and size label, apply your barcode and pack to your carton specification, so the goods reach your warehouse ready to sell.",
      },
    ],
  },
  {
    slug: "travel-tourism",
    number: "04",
    title: "Travel & tourism bags",
    lead: "Carry-on compliant, weather resistant bags for airlines, hotels and tour operators.",
    whoBuys: [
      "Travel gear brands",
      "Tour and travel agencies",
      "Hotels and resorts",
      "Outdoor and leisure retailers",
    ],
    purchaseDrivers: [
      "Carry-on size compliance",
      "Water resistance and durability",
      "Comfort and weight distribution",
      "Packing efficiency",
    ],
    typicalTerms: {
      moq: "200 – 300 pcs",
      leadTime: "30 – 40 days",
      sample: "10 – 12 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Programme buys around travel seasons",
      "Bulk orders for hotel and resort partners",
    ],
    image: "/images/ali-duffel-travel-expandable.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom travel duffel bags wholesale",
      "weekender bag bulk supplier",
      "hotel amenity bags manufacturer",
      "travel backpack OEM factory",
    ],
    faqs: [
      {
        question: "Can you make carry-on compliant bags?",
        answer:
          "Yes. We work to the published external dimensions of the airline and add a tolerance for the measurement method, so a 55×40×23 cm duffel passes the sizer. We also make the bag fold down so it fits in the overhead locker when empty.",
      },
      {
        question: "How do you make a bag water resistant?",
        answer:
          "We use PU-coated or PVC-laminated fabric with taped seams on the body, and add water-repellent finishing to the zips and threads. For higher pressure we bond a TPU layer to the base panel.",
      },
      {
        question: "Do you supply hotel and resort amenity programs?",
        answer:
          "Yes. We run the full pack — the bag, the insert card, the welcome note and the box — and ship it to your property or to a fulfilment house as one consignment.",
      },
    ],
  },
  {
    slug: "sports-fitness",
    number: "05",
    title: "Sports & fitness bags",
    lead: "Ventilated, reinforced bags for gym members, clubs and team programmes.",
    whoBuys: [
      "Sportswear brands",
      "Gyms and fitness studios",
      "Sports clubs and academies",
      "Event and race organisers",
    ],
    purchaseDrivers: [
      "Ventilation and sweat resistance",
      "Shoe compartment and separation",
      "Team colour matching",
      "Durability under repeated use",
    ],
    typicalTerms: {
      moq: "200 – 500 pcs",
      leadTime: "30 – 40 days",
      sample: "10 – 12 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Team and club orders with name printing",
      "Repeat orders every sports season",
    ],
    image: "/images/ali-duffel-gym-foldable.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom gym bags wholesale",
      "sports team duffel supplier",
      "yoga mat bag manufacturer",
      "drawstring sports bag bulk",
    ],
    faqs: [
      {
        question: "How do you handle ventilation and sweat?",
        answer:
          "We use mesh panels on the back and along the base, and add a vented shoe compartment so wet trainers do not sit against the main body. The lining is a wipe-clean poly that does not hold odour.",
      },
      {
        question: "Can you print team names and numbers?",
        answer:
          "Yes. Screen print, heat transfer and embroidery all work on sports fabric. Send the roster as a spreadsheet and we apply each name and number to the right piece before packing.",
      },
      {
        question: "What is the minimum order for team bags?",
        answer:
          "MOQ starts at 200 pieces per model. For team orders we treat the whole set as one order, so a squad of 20 in 5 colours still qualifies for the standard MOQ.",
      },
    ],
  },
  {
    slug: "beauty-care",
    number: "06",
    title: "Beauty & personal care bags",
    lead: "Soft structured pouches and gift bags that protect formulas and present a brand well.",
    whoBuys: [
      "Beauty and cosmetics brands",
      "Skincare and haircare labels",
      "Beauty salons and studios",
      "Gift and set manufacturers",
    ],
    purchaseDrivers: [
      "Soft structure that fits small items",
      "Lining and inner pocket detail",
      "Gift set presentation",
      "Private label look and feel",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "25 – 35 days",
      sample: "8 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Gift set programmes shipped in stages",
      "Regular reorder cycles for best sellers",
    ],
    image: "/images/ali-pouch-wetdry-toiletry.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom cosmetic bags wholesale",
      "makeup pouches bulk",
      "custom toiletry bags for hotels",
      "skincare set packaging pouches",
    ],
    faqs: [
      {
        question: "Can the pouch be sized to fit our exact product?",
        answer:
          "Yes. Send the product dimensions and we cut a pattern to fit, including the gusset depth and a closure sized to your carton. That removes the extra space that makes a pouch look cheap.",
      },
      {
        question: "Which decoration methods suit beauty packaging?",
        answer:
          "Screen print for flat artwork, foil stamping and embossing for metallic finishes, and soft-touch lamination for a premium hand feel. We can sample two finish options for you to compare.",
      },
      {
        question: "Is the minimum order small enough for a product launch?",
        answer:
          "MOQ starts at 300 pieces per style. For sampling and launch phases we also offer unbranded development units so you can test sell before committing to the printed run.",
      },
    ],
  },
  {
    slug: "pet",
    number: "07",
    title: "Pet products & pet travel",
    lead: "Ventilated carriers, outing packs and storage bags developed to a buyer brief.",
    whoBuys: [
      "Pet product brands",
      "Pet stores and e-commerce shops",
      "Pet care service providers",
      "Veterinary and grooming chains",
    ],
    purchaseDrivers: [
      "Ventilation and safety detail",
      "Cleanable, odour resistant lining",
      "Load rating and hardware strength",
      "Brand-consistent styling",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "35 – 50 days",
      sample: "12 – 15 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "New product development from a specification",
      "Reorders once a specification is approved",
    ],
    image: "/images/capability-printing.jpg",
    isCatalogueMarket: false,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom pet carrier bags wholesale",
      "pet travel bag manufacturer",
      "dog walking pouch bulk supplier",
      "pet treat pouch OEM",
    ],
    faqs: [
      {
        question: "Are pet carriers safe for airline and travel use?",
        answer:
          "We build carriers with a rigid or semi-rigid base, mesh ventilation panels and secure zips with clip fasteners, so they hold their shape during transit. Airline pet carriers need the printed size and ventilation label on each bag, which we can apply.",
      },
      {
        question: "Can you match a bag we already sell?",
        answer:
          "Yes. Send a sample or the size and feature list and we reproduce the shell, the base, the ventilation panel and the closure, so your customers get the same product they already know.",
      },
      {
        question: "What is the minimum order for pet bags?",
        answer:
          "MOQ starts at 300 pieces per model. Most pet programmes start as a specification rather than a catalogue item, so we develop a pattern first and then quote the run.",
      },
    ],
  },
  {
    slug: "business-tech",
    number: "08",
    title: "Business, office & electronics",
    lead: "Padded laptop and document carriers built for daily commuting and corporate gifting.",
    whoBuys: [
      "Corporate procurement departments",
      "Computer accessory brands",
      "Office supply distributors",
      "Corporate gift suppliers",
    ],
    purchaseDrivers: [
      "Laptop compartment padding and fit",
      "Low profile, professional styling",
      "Brand gifting unit cost",
      "Device protection in transit",
    ],
    typicalTerms: {
      moq: "200 – 500 pcs",
      leadTime: "25 – 35 days",
      sample: "7 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Corporate gift programmes with logo finishing",
      "Annual employee gift refresh cycles",
    ],
    image: "/images/ali-laptop-puffer-macbook.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom laptop bags wholesale",
      "laptop sleeve bulk supplier",
      "corporate gift laptop bag manufacturer",
      "tech organizer bag OEM",
    ],
    faqs: [
      {
        question: "How do you size the laptop compartment?",
        answer:
          "Send the device dimensions and we cut the sleeve to that size plus 10–15 mm of clearance, with a bound edge so the device does not slide out. We can build the compartment to hold a 14\", 15.6\" or 16\" screen.",
      },
      {
        question: "What is the minimum order for corporate gift bags?",
        answer:
          "MOQ starts at 200 pieces per model. We can hold a single decoration setup on file for your programme, so annual employee-gift refreshes reuse the same screens and cost less.",
      },
      {
        question: "Can you brand it without looking like a giveaway?",
        answer:
          "Yes. We use a debossed or embroidered logo on the body rather than a print, and the material can be soft-touch PU, felt or waxed canvas. Send the logo file and we will suggest the finish that reads as a product rather than merchandise.",
      },
    ],
  },
  {
    slug: "school-kids",
    number: "09",
    title: "School, kids & education",
    lead: "Lightweight school bags, lunch bags and activity totes sized for young users.",
    whoBuys: [
      "Schools and education groups",
      "Stationery brands",
      "Kids and baby product brands",
      "Parent gift channels",
    ],
    purchaseDrivers: [
      "Light weight and child comfort",
      "Washing and stain resistance",
      "School colour and crest matching",
      "Safety and compliance detail",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "25 – 35 days",
      sample: "7 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Termly and termly repeat orders",
      "Bulk school programme orders before term starts",
    ],
    image: "/images/ali-canvas-tote-blank.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom school bags wholesale",
      "kids backpack bulk supplier",
      "school activity bag manufacturer",
      "lunch bag wholesale OEM",
    ],
    faqs: [
      {
        question: "Are the school bags light enough for young children?",
        answer:
          "We build the body in 300D or 400D polyester with light padding and bound edges, so an empty school bag typically stays under 400 g. We can lighten it further with a mesh back panel if the age group is younger.",
      },
      {
        question: "Can you print the school crest or colour-match it?",
        answer:
          "Yes. Send the crest as a vector file and we print or embroider it, and we can dye the fabric to your school colour and hold that dye batch for repeat term orders.",
      },
      {
        question: "How do you handle a whole-school order?",
        answer:
          "We sort by size and colour into individual cartons per classroom or year group, and apply a barcode or name label to each bag. Tell us how you want the delivery packed and we will match it.",
      },
    ],
  },
  {
    slug: "medical-professional",
    number: "10",
    title: "Medical & professional use",
    lead: "Cleanable organisers and kit bags developed around clinical and field requirements.",
    whoBuys: [
      "Medical supply companies",
      "First aid and emergency organisations",
      "Hospitals and clinics",
      "Outdoor rescue teams",
    ],
    purchaseDrivers: [
      "Cleanability and infection control",
      "Content layout and pocket access",
      "High visibility colour coding",
      "Durability in demanding conditions",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "35 – 50 days",
      sample: "12 – 15 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Tender and framework contracts",
      "Specification driven repeat production",
    ],
    image: "/images/capability-printing.jpg",
    isCatalogueMarket: false,
    fit: "on-hold",
    priority: false,
    searchTerms: [
      "medical equipment bag manufacturer",
      "first aid bag bulk supplier",
      "nurse work bag wholesale",
      "clinical organizer bag OEM",
    ],
    faqs: [
      {
        question: "Can the bag be wiped clean and disinfected?",
        answer:
          "Yes. We use welded or taped seams, coated PU or PVC fabric and closed-cell foam so there is no fabric to absorb fluid. There is no thread-through seam anywhere on the wipe-clean versions.",
      },
      {
        question: "Can you colour-code the bags for different teams?",
        answer:
          "Yes. We use high-visibility base colours and colour-coded zips, pulls and internal dividers so a ward, team or grade can be told apart at a glance, and we print the code on the patch.",
      },
      {
        question: "Is this market a priority for you?",
        answer:
          "Not yet — it is marked as a later phase for our supply programme because it depends on the compliance requirement of each programme. We still review the specification and can quote, but we confirm the testing and documentation needs before we commit.",
      },
    ],
  },
  {
    slug: "tools-industrial",
    number: "11",
    title: "Tools & industrial work",
    lead: "Reinforced tool carriers and parts organisers that survive site conditions.",
    whoBuys: [
      "Tool and hardware brands",
      "Industrial supply distributors",
      "Maintenance and repair services",
      "Site contractor buyers",
    ],
    purchaseDrivers: [
      "Load rating and base reinforcement",
      "Tool pocket layout and access",
      "Abrasion resistant base fabric",
      "Attachment and belt compatibility",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "35 – 50 days",
      sample: "12 – 15 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Distributor volume contracts",
      "Specification driven repeat production",
    ],
    image: "/images/stage-material.jpg",
    isCatalogueMarket: false,
    fit: "later",
    priority: false,
    searchTerms: [
      "tool bags wholesale",
      "electrician tool bags bulk",
      "industrial tool pouches",
      "technician backpack supplier",
    ],
    faqs: [
      {
        question: "How strong are the tool bags?",
        answer:
          "We use abrasion-resistant base fabric, reinforced base panels and heavy-duty zips, then load-test the seams to the rating you specify. For overhead and site work we build with a rigid frame and a moulded base.",
      },
      {
        question: "Can you match a tool brand's existing bag?",
        answer:
          "Yes. Send a sample or a spec sheet and we reproduce the pocket layout, handle system, attachment loops and dimensions so your technicians keep the same habits.",
      },
      {
        question: "What is the minimum order for tool bags?",
        answer:
          "MOQ starts at 300 pieces per model. This market sits in a later phase for us, so we confirm the specification and compliance requirements before quoting.",
      },
    ],
  },
  {
    slug: "events-organisations",
    number: "12",
    title: "Events, races & organisations",
    lead: "Participant kit bags, staff totes and souvenir bags made for a fixed event date.",
    whoBuys: [
      "Event and festival companies",
      "Race and competition organisers",
      "Conference and association organisers",
      "Tour and camp operators",
    ],
    purchaseDrivers: [
      "Hard event deadline",
      "Bulk quantity per participant",
      "Numbering and name identification",
      "Cost control at high unit counts",
    ],
    typicalTerms: {
      moq: "100 – 1,000 pcs",
      leadTime: "15 – 25 days",
      sample: "5 – 7 days, digital proof first",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "One-off per event with repeat annual orders",
      "Per participant quantity calculations",
    ],
    image: "/images/ali-canvas-tote-logo.jpg",
    isCatalogueMarket: true,
    fit: "core",
    priority: true,
    searchTerms: [
      "custom bags for trade shows",
      "event drawstring bags bulk",
      "conference tote bags with logo",
      "race participant bags bulk",
    ],
    faqs: [
      {
        question: "Can you hit a fixed event date?",
        answer:
          "Yes. We plan backwards from your event date: digital proof at D-20, physical sample at D-15, artwork sign-off at D-12 and production from D-11, with air freight or courier for the last week.",
      },
      {
        question: "Can one bag hold the participant kit?",
        answer:
          "Yes. A 38×42 cm canvas tote with a zip closure and an internal slip pocket holds a printed programme, a notebook, a bottle and a lanyard. We add a foam divider when the kit has breakable items.",
      },
      {
        question: "What if participant numbers change after the order?",
        answer:
          "Tell us before production starts and we adjust quantities against the same MOQ. On event runs we also keep 5% over-production as spare at no extra charge.",
      },
    ],
  },
  {
    slug: "retail-store",
    number: "13",
    title: "Retail store & wholesale buyers",
    lead: "Stock-ready bags for gift stores, shops and distributors who resell what we make.",
    whoBuys: [
      "Gift and souvenir stores",
      "Supermarket and convenience chains",
      "Apparel and lifestyle retailers",
      "Wholesale distributors",
    ],
    purchaseDrivers: [
      "Unit price at volume",
      "Consistent restock and style repeat",
      "Retail-ready packing and barcodes",
      "Low risk trial quantities",
    ],
    typicalTerms: {
      moq: "100 – 500 pcs",
      leadTime: "20 – 30 days",
      sample: "7 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Blank or house-brand stock replenishment",
      "Trial orders that scale into standing reorders",
    ],
    image: "/images/industry-ecommerce.jpg",
    isCatalogueMarket: true,
    fit: "core",
    priority: false,
    searchTerms: [
      "wholesale bags for retail stores",
      "bulk shopping bags supplier",
      "gift shop bag wholesale",
      "private label bags for retailers",
    ],
    faqs: [
      {
        question: "Can you ship blank or house-brand stock?",
        answer:
          "Yes. We run unbranded production in your colours and pack in your cartons, or we apply your house brand label. Blank stock is the fastest route for shops that test a category before committing to a print run.",
      },
      {
        question: "How do you keep the unit price low at volume?",
        answer:
          "We keep the specification simple — one material, one size, one decoration method — and hold the fabric and hardware in stock. That removes most of the setup cost, so the price per piece drops as the quantity rises.",
      },
      {
        question: "Can you supply barcodes and retail-ready packing?",
        answer:
          "Yes. We poly-bag each piece, apply your barcode or EAN label, and pack to your carton size with the correct assortment so the goods go straight onto your shelf.",
      },
    ],
  },
  {
    slug: "reusable-shopping",
    number: "14",
    title: "Reusable & eco shopping bags",
    lead: "Reusable carry bags built to replace single-use plastic, in recycled and certified materials.",
    whoBuys: [
      "Supermarket and grocery chains",
      "Sustainability and environmental campaigns",
      "Retail brands running reuse schemes",
      "City and campus reuse programmes",
    ],
    purchaseDrivers: [
      "Reusable strength and seam quality",
      "Recycled or certified material story",
      "Cost per use versus single-use plastic",
      "Minimum order for a printed reuse message",
    ],
    typicalTerms: {
      moq: "500 – 3,000 pcs",
      leadTime: "25 – 35 days",
      sample: "7 – 10 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Campaign-driven orders tied to an environmental event",
      "Store rollouts across many branches",
    ],
    image: "/images/ali-canvas-tote-shopping.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom reusable grocery bags",
      "eco shopping bag manufacturer",
      "recycled cotton shopping bags",
      "foldable reusable bag wholesale",
    ],
    faqs: [
      {
        question: "How many times can a reusable bag be washed?",
        answer:
          "A cotton canvas bag with reinforced seams lasts several hundred wash cycles in a domestic machine. We test to a defined cycle count for your programme and can quote the GRS-certified cotton if you need a documented recycled-content claim.",
      },
      {
        question: "Do the bags fold down for easy storage?",
        answer:
          "Yes. We make the gusset collapse when the bag is empty, so a shopper can fold it into a third of its size. There is a fold-out build and a stitched-flat fold; we recommend the fold-out for the longest life.",
      },
      {
        question: "What is the minimum order for a reuse campaign?",
        answer:
          "MOQ starts at 500 pieces per model and goes up in 1,000-piece steps for printed versions. Store rollout programmes usually run in the thousands, and we can stagger delivery across branches.",
      },
    ],
  },
  {
    slug: "gift-festive",
    number: "15",
    title: "Gifts, festive & gift-set bags",
    lead: "Presentation bags and pouches that carry a gift, a set or a seasonal message.",
    whoBuys: [
      "Gift and promotional product companies",
      "Corporate gifting programmes",
      "Wedding and party organisers",
      "E-commerce gift-set sellers",
    ],
    purchaseDrivers: [
      "Fit to the gift or set inside",
      "Festive colour, print and finish",
      "Price per unit at high volume",
      "Bundling with other gift items",
    ],
    typicalTerms: {
      moq: "300 – 1,000 pcs",
      leadTime: "20 – 30 days",
      sample: "7 – 10 days, digital proof first",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Seasonal peaks before Christmas, Mother's Day and Valentine's Day",
      "Gift-with-purchase and set programmes",
    ],
    image: "/images/ali-canvas-tote-premium.jpg",
    isCatalogueMarket: true,
    fit: "strong",
    priority: false,
    searchTerms: [
      "custom gift bags bulk",
      "festival gift bag manufacturer",
      "gift set packaging pouches",
      "corporate gift bag supplier",
    ],
    faqs: [
      {
        question: "Can you size the bag to fit the gift exactly?",
        answer:
          "Yes. Send the dimensions of the item or the gift set and we cut the pattern to fit, including the gusset depth and the closure. A correctly sized bag is what makes a gift programme look deliberate rather than improvised.",
      },
      {
        question: "What finishes work for a festive run?",
        answer:
          "Foil stamping, embossing, spot gloss and soft-touch lamination all hold up on paper and non-woven gift bags. We can also print a metallic ink and match the festive colour to your Pantone reference.",
      },
      {
        question: "Can you handle a seasonal deadline?",
        answer:
          "Yes. Christmas, Mother's Day and Valentine's Day peaks are planned in advance. Book the production slot before the season starts and we hold the material and the print setup ready for your run.",
      },
    ],
  },
  {
    slug: "special-uses",
    number: "16",
    title: "Special & emerging bag uses",
    lead: "Niche formats for specific jobs — camera, music, outdoor, baby and home storage.",
    whoBuys: [
      "Photography and music accessory brands",
      "Outdoor and hobby equipment makers",
      "Baby and lifestyle product brands",
      "Home and auto accessory suppliers",
    ],
    purchaseDrivers: [
      "Format specific to the activity",
      "Padding, protection and compartment layout",
      "Low volume with high specification",
      "Compliance for safety-related use",
    ],
    typicalTerms: {
      moq: "300 – 500 pcs",
      leadTime: "35 – 50 days",
      sample: "12 – 15 days, paid sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "New development from a written specification",
      "Reorders once a niche specification is approved",
    ],
    image: "/images/ali-nonwoven-drawstring.jpg",
    isCatalogueMarket: false,
    fit: "later",
    priority: false,
    searchTerms: [
      "custom camera bags manufacturer",
      "musical instrument bags supplier",
      "baby changing bags bulk",
      "special purpose bag factory",
    ],
    faqs: [
      {
        question: "Can you develop a completely custom bag?",
        answer:
          "Yes. That is most of the work we do. Send a sketch, a photo or a bag you already own and our pattern-making team turns it into a cut, stitched sample for approval.",
      },
      {
        question: "What is the minimum order for a niche bag?",
        answer:
          "MOQ starts at 300 pieces per model. Below that we would normally recommend a standard model with your own branding and dimensions adjusted, which keeps the unit price sensible.",
      },
      {
        question: "Do you handle safety-related testing?",
        answer:
          "For safety-related use we review the specification first, then use certified materials and document the construction. This market sits in a later phase for us, so we confirm requirements before quoting.",
      },
    ],
  },
  {
    slug: "automotive-storage",
    number: "17",
    title: "Automotive & car storage",
    lead: "Boot, trunk, seat-back and glove-box organisers that keep a car tidy and protect what goes in it.",
    whoBuys: [
      "Automotive accessory brands",
      "Car accessory distributors and wholesalers",
      "Vehicle trim and interior suppliers",
      "Automotive chemical and maintenance brands",
    ],
    purchaseDrivers: [
      "Exact fit to a specific vehicle or boot shape",
      "Abrasion and tear resistance against sharp edges",
      "Water-resistant lining for spills and damp",
      "Visibility through mesh or clear panels",
      "Brand visibility inside a premium cabin",
    ],
    typicalTerms: {
      moq: "500 pcs",
      leadTime: "30 – 40 days",
      sample: "10 – 15 days, pattern sample",
      payment: "30% deposit, 70% before shipment",
    },
    howTheyBuy: [
      "Model-specific programmes launched with a vehicle platform",
      "Universal organiser lines sold through accessory distributors",
    ],
    image: "/images/paxdun/luggage-cover-01.webp",
    isCatalogueMarket: true,
    fit: "specialist",
    priority: false,
    searchTerms: [
      "custom car organiser bags manufacturer",
      "automotive interior storage bags bulk",
      "car boot organiser bag supplier",
      "custom car seat back organiser bags",
    ],
    faqs: [
      {
        question: "Can you make an organiser that fits a specific car model?",
        answer:
          "Yes. Send the boot or console dimensions, or a template of the trim panel, and we cut the pattern to fit with the fixings positioned where the vehicle needs them. Model-specific work starts at 500 pieces per model.",
      },
      {
        question: "What material survives a boot environment?",
        answer:
          "We use 1680D ballistic nylon, 600D polyester and PVC-laminated tarpaulin for the outer shell, with an Oxford lining inside. All three handle sharp edges, abrasion and the temperature swings a parked car goes through in summer.",
      },
      {
        question: "Can you supply these with private-label branding only?",
        answer:
          "Yes. Most automotive accessory orders are white-label: your woven label, your embroidered logo and your hangtag on a bag we build to your specification. We do not put our own branding on the product.",
      },
    ],
  },
];

/**
 * The five ways buyers actually order bags.
 *
 * This is a different axis from BUSINESS_MODELS: those describe who the bag
 * ends up with, these describe how the order is placed. `rolloutOrder` keeps
 * the recommended sequence A -> B -> E -> C -> D.
 */
export const PROCUREMENT_MODELS: ProcurementModel[] = [
  {
    slug: "ready-made-logo",
    key: "A",
    title: "Ready-made bag + logo customisation",
    summary:
      "Pick an existing style and add your print, embroidery, label or packaging. Lowest cost, fastest route to market.",
    includes: [
      "Screen print, embroidery, woven label",
      "Stock colours with Pantone matching",
      "Optional poly-bagging, hang tags and barcodes",
    ],
    bestFor: [
      "Advertising and gift agencies",
      "Corporate procurement teams",
      "Event and exhibition organisers",
    ],
    rolloutOrder: 1,
  },
  {
    slug: "ready-made-bulk",
    key: "B",
    title: "Ready-made bag + bulk supply",
    summary:
      "Buy the catalogue as it is, packed and barcoded for resale, and reorder the same style all year.",
    includes: [
      "Unbranded or house-brand stock",
      "Retail-ready or bulk packing",
      "Consistent repeat colours and sizes",
    ],
    bestFor: [
      "Wholesale distributors",
      "Gift and souvenir stores",
      "Retail and supermarket chains",
    ],
    rolloutOrder: 2,
  },
  {
    slug: "bundle-gifting",
    key: "E",
    title: "Bag + gift set bundle",
    summary:
      "The bag travels with other promotional products — bottles, notebooks, packaging — as one delivery.",
    includes: [
      "Bag matched to the set it carries",
      "Coordinated colour across the bundle",
      "One supplier, one delivery, one packing list",
    ],
    bestFor: [
      "Gift and promotional product companies",
      "Event and campaign agencies",
      "Corporate gifting programmes",
    ],
    rolloutOrder: 3,
  },
  {
    slug: "ready-made-colour-detail",
    key: "C",
    title: "Ready-made bag + specified colour or detail",
    summary:
      "Same shape, different specification: your colour, your handle, your zip, your size.",
    includes: [
      "Pantone colour matching",
      "Custom handles, zips, hardware and lining",
      "Different dimensions on the same base style",
    ],
    bestFor: [
      "Brand buyers with a defined colourway",
      "Retailers with house colours",
      "Corporate buyers needing consistency",
    ],
    rolloutOrder: 4,
  },
  {
    slug: "full-custom",
    key: "D",
    title: "Full custom development",
    summary:
      "New pattern, new materials, new hardware, built to your tech pack with tooling kept for repeat production.",
    includes: [
      "Pattern making from your tech pack",
      "Custom materials, hardware and trims",
      "Moulds and tooling for repeat production",
    ],
    bestFor: [
      "Established brands launching a new line",
      "Large corporate programmes",
      "Retailers with a proprietary range",
    ],
    rolloutOrder: 5,
  },
];

/**
 * The product-category axis — what the buyer physically orders.
 *
 * Use cases answer "why am I buying a bag"; these answer "which bag".
 * A product can sit in several categories at once.
 */
export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    slug: "canvas-tote-bags",
    title: "Canvas tote bags",
    description:
      "Cotton canvas totes for printing, retail and gifting — the highest-volume custom bag format.",
  },
  {
    slug: "tote-bags",
    title: "Tote bags",
    description:
      "Totes in any material — canvas, non-woven, paper or fabric — for shopping, carrying and gifting.",
  },
  {
    slug: "non-woven-bags",
    title: "Non-woven bags",
    description:
      "Spun-bond and laminated non-woven carry bags, the everyday choice for shopping and events.",
  },
  {
    slug: "paper-bags",
    title: "Paper bags",
    description:
      "Kraft, duplex and art paper carry and gift bags for retail, food and packaging.",
  },
  {
    slug: "drawstring-bags",
    title: "Drawstring bags",
    description:
      "Drawstring and cinch bags for sports, events and low-cost giveaways.",
  },
  {
    slug: "shopping-bags",
    title: "Shopping bags",
    description:
      "Reusable and foldable shopping bags for supermarkets, retail and eco campaigns.",
  },
  {
    slug: "backpacks",
    title: "Backpacks",
    description:
      "Roll-top, expandable and padded backpacks for work, travel and school.",
  },
  {
    slug: "duffel-bags",
    title: "Duffel bags",
    description:
      "Weekenders and sports duffels for travel, gym and team programmes.",
  },
  {
    slug: "insulated-bags",
    title: "Insulated bags",
    description:
      "Cooler and insulated delivery bags built for food service and events.",
  },
  {
    slug: "cosmetic-bags",
    title: "Cosmetic bags",
    description:
      "Makeup and toiletry pouches for beauty brands, salons and gift sets.",
  },
  {
    slug: "laptop-bags",
    title: "Laptop bags",
    description:
      "Padded sleeves and totes for laptops, tablets and corporate gifting.",
  },
  {
    slug: "travel-bags",
    title: "Travel bags",
    description:
      "Travel and outdoor bags for tour operators, hotels and travel brands.",
  },
  {
    slug: "beach-bags",
    title: "Beach bags",
    description:
      "Oversized canvas and polyester beach totes for resorts, beach clubs and summer campaigns.",
  },
  {
    slug: "running-bags",
    title: "Running bags",
    description:
      "Waist packs, fanny packs and light running carriers for running brands and race organisers.",
  },
  {
    slug: "organizer-bags",
    title: "Organizer bags",
    description:
      "Pouches and organisers for storage, packing and product contents.",
  },
  {
    slug: "gift-bags",
    title: "Gift bags",
    description:
      "Gift bags, presentation carriers and gift-set packaging for festive, wedding, retail and corporate gift programmes.",
  },
  {
    slug: "food-packaging",
    title: "Food packaging",
    description:
      "Pouches and food-grade carriers for takeaways, snacks and retail food.",
  },
  {
    slug: "bread-bags",
    title: "Bread bags",
    description:
      "Bread, bakery and pastry bags in kraft paper, window film and grease-resistant formats for bakeries and retail bread programmes.",
  },
  {
    slug: "tool-bags",
    title: "Tool bags",
    description:
      "Reinforced tool carriers and pouches for trades and industrial work.",
  },
  {
    slug: "pet-bags",
    title: "Pet bags",
    description:
      "Carriers, outing packs and treat pouches for the pet trade.",
  },
  {
    slug: "automotive-storage-bags",
    title: "Automotive storage bags",
    description:
      "Boot organisers, seat-back storage and interior organisers for car accessories.",
  },
  {
    slug: "gun-holster-bags",
    title: "Gun holster bags",
    description:
      "Tactical holsters, MOLLE pouches, rifle slings and EDC waist packs for gun retailers, hunting brands and tactical gear labels.",
  },
  {
    slug: "garment-bags",
    title: "Garment bags",
    description:
      "Suit, dress and coat carriers for dry cleaners, bridal shops, tailoring and business travel.",
  },
  {
    slug: "mesh-bags",
    title: "Mesh bags",
    description:
      "Air-permeable mesh carry bags for produce, market shopping, sports kit and laundry.",
  },
  {
    slug: "pvc-bags",
    title: "PVC bags",
    description:
      "Clear and translucent PVC carry bags for wet weather, promotions, retail and events.",
  },
  {
    slug: "crossbody-bags",
    title: "Crossbody bags",
    description:
      "Sling, crossbody and chest bags for travel, commuting and hands-free carry.",
  },
];

export const BUSINESS_MODELS: BusinessModel[] = [
  {
    slug: "retail-consumer",
    key: "A",
    title: "Retail consumer",
    summary:
      "Sold to individual buyers as a finished product. Design, brand and price drive the sale.",
    drivers: [
      "Product design and silhouette",
      "Brand story and imagery",
      "Retail price positioning",
      "Customer reviews",
    ],
    exampleProducts: [
      "Fashion and retail totes",
      "Travel and duffel bags",
      "Gym and toiletry bags",
    ],
  },
  {
    slug: "corporate-promotion",
    key: "B",
    title: "Corporate advertising & promotion",
    summary:
      "Bought in bulk to carry a brand at an event, in a campaign or as a staff gift.",
    drivers: [
      "Bulk quantity pricing",
      "Print quality and colour matching",
      "Delivery deadline",
      "Customisation service",
    ],
    exampleProducts: [
      "Logo canvas totes",
      "Non-woven shopping bags",
      "Event and drawstring bags",
    ],
  },
  {
    slug: "brand-product",
    key: "C",
    title: "Brand product",
    summary:
      "Sold by the customer as part of their own brand range, so quality and MOQ matter most.",
    drivers: [
      "Style development",
      "Material and build quality",
      "Brand labelling and packaging",
      "Minimum order quantity",
    ],
    exampleProducts: [
      "Gift and pouch programmes",
      "Backpack and laptop ranges",
      "Beach and duffel collections",
    ],
  },
  {
    slug: "professional-functional",
    key: "D",
    title: "Professional functional",
    summary:
      "Bought because the bag has to do a specific job well under real working conditions.",
    drivers: [
      "Function and structure",
      "Durability and service life",
      "Specialised requirement fit",
      "Testing and compliance",
    ],
    exampleProducts: [
      "Insulated delivery backpacks",
      "Pizza delivery bags",
      "Food sealing and vacuum bags",
    ],
  },
  {
    slug: "packaging-accessory",
    key: "E",
    title: "Packaging & accessory",
    summary:
      "Not the main product, but the bag or pouch that presents and carries it.",
    drivers: [
      "Fit to the packaged item",
      "Visual presentation",
      "Unit cost control",
      "Volume purchasing",
    ],
    exampleProducts: [
      "Food pouches and kraft bags",
      "Paper gift bags",
      "Beauty and jewellery pouches",
    ],
  },
];

export const INDUSTRIES: Industry[] = [
  {
    slug: "food-delivery-platforms",
    title: "Food delivery platforms",
    summary:
      "Courier networks that need standardised, insulated carriers for every dispatch.",
    whoBuys: [
      "Platform supply chain managers",
      "Franchise operations directors",
      "Third-party logistics partners",
      "Packaging engineers",
    ],
    purchaseDrivers: [
      "Heat retention over a 30-minute route",
      "A single spec that fits every courier",
      "Wipe-clean food-grade liners",
      "Cost per dispatch, not per order",
      "Failure rates and replacement cycles",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "insulated delivery bag manufacturer",
      "food courier backpack supplier",
      "thermal delivery bag bulk",
      "pizza delivery bag wholesale",
    ],
    faqs: [
      {
        question: "How long do insulated delivery bags keep food hot?",
        answer:
          "Our 8–12 mm PEVA-laminated insulated liners hold temperature for 60–90 minutes, which covers a typical urban delivery route. Thicker builds and foil-faced liners extend that window for long-distance runs.",
      },
      {
        question: "Can every courier use the same bag specification?",
        answer:
          "Yes. Most platforms standardise on one bag across the whole fleet, which is why we produce to a fixed spec: same dimensions, same liner, same webbing, same branding position. Fleet-wide replacement is a single order for us.",
      },
      {
        question: "What is the minimum order for delivery bags?",
        answer:
          "MOQ starts at 300 pieces per model for insulated carriers, and mixed sizes count towards the same MOQ. We can hold liner and shell stock to make repeat fleet orders ship faster.",
      },
    ],
    relatedMarkets: ["food-delivery", "restaurants-catering", "business-tech"],
  },
  {
    slug: "restaurants-catering",
    title: "Restaurants & catering",
    summary:
      "Chains, delivery kitchens and catering teams buying for service and take-away.",
    whoBuys: [
      "Restaurant group operations managers",
      "Catering and event food suppliers",
      "Take-away franchise owners",
      "Central kitchen purchasing teams",
    ],
    purchaseDrivers: [
      "Food-grade, leak-proof construction",
      "Dishwasher and hand-wash durability",
      "Consistent branding on every order",
      "Fast replenishment between seasons",
      "Unit cost that survives a franchise model",
    ],
    typicalTerms: {
      moq: "200 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "custom food packaging bags for restaurants",
      "take away bag manufacturer bulk",
      "custom catering bags with logo",
      "kraft paper carry bags wholesale",
    ],
    faqs: [
      {
        question: "Are the bags food safe for direct food contact?",
        answer:
          "Yes. Insulated and paper food carriers use food-grade liners and kraft that are certified for direct food contact. We can supply the material declarations and food-contact test reports with the shipment.",
      },
      {
        question: "Can you match our existing bag size and shape?",
        answer:
          "Yes. Send a sample or the dimensions of the bag you use now and our pattern team reproduces it — same gusset, same handle drop, same closure — so it fits your existing packing line.",
      },
      {
        question: "How do you handle seasonal ordering?",
        answer:
          "We hold your fabric and print plates on file, so a repeat order only needs the artwork confirmation. Repeat runs typically ship within 25 days and can be split into smaller batches if your launch date is fixed.",
      },
    ],
    relatedMarkets: ["food-delivery", "retail-store", "reusable-shopping"],
  },
  {
    slug: "advertising-agencies",
    title: "Advertising agencies",
    summary:
      "Agencies who specify branded merchandise and manage print on behalf of clients.",
    whoBuys: [
      "Account managers",
      "Print and production buyers",
      "Brand experience studios",
      "Procurement freelancers",
    ],
    purchaseDrivers: [
      "Brand-exact colour and placement",
      "Fast sampling inside a campaign deadline",
      "Flexible quantities across client projects",
      "One supplier for several client brands",
      "Clear costing for client markup",
    ],
    typicalTerms: {
      moq: "100 pcs",
      leadTime: "20–30 days",
      sample: "7 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "custom promotional bags for agencies",
      "branded merchandise supplier",
      "screen printed tote bags wholesale",
      "custom giveaway bags with logo",
    ],
    faqs: [
      {
        question: "Can you produce for several client brands in one order?",
        answer:
          "Yes. Different logos, colours and quantities of the same model can share a production run, which keeps the unit price low. Mixed branding is included in the MOQ count.",
      },
      {
        question: "How quickly can you turn around a sample?",
        answer:
          "Seven days for standard models with print artwork. For a brand-new structure we need 10 days because a pattern has to be cut first. We can also supply a digital mock-up before the physical sample.",
      },
      {
        question: "Do you supply proofing before production?",
        answer:
          "Yes. Every order goes through a pre-production sample. We photograph it against your artwork and send the photo with the measurement sheet for sign-off before mass production starts.",
      },
    ],
    relatedMarkets: ["promotional", "events-organisations", "gift-festive"],
  },
  {
    slug: "corporate-procurement",
    title: "Corporate procurement",
    summary:
      "In-house buyers sourcing gifting, onboarding and conference merchandise.",
    whoBuys: [
      "Corporate procurement officers",
      "HR and people teams",
      "Event and internal comms managers",
      "Sustainability and ESG leads",
    ],
    purchaseDrivers: [
      "Compliance with internal buying policies",
      "Consistent quality across many recipients",
      "Audit-ready social compliance documents",
      "Recycled and FSC-certified materials",
      "Delivery deadlines around fixed events",
    ],
    typicalTerms: {
      moq: "200 pcs",
      leadTime: "25–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "corporate merchandise bags supplier",
      "custom onboarding kits bags",
      "eco friendly conference bags wholesale",
      "branded employee gifts bags",
    ],
    faqs: [
      {
        question: "Can you send compliance documents before we order?",
        answer:
          "Yes. We hold current ISO 9001, BSCI and SEDEX/SMETA 4-pillar audits, plus GRS and FSC chain-of-custody certificates where recycled or FSC paper is used. The reports go straight to your compliance team.",
      },
      {
        question: "Do you offer recycled and sustainable options?",
        answer:
          "Yes — RPET non-woven, GRS-certified recycled canvas, FSC kraft and recycled cotton are all available. We can build a fully documented sustainable specification for your buyers.",
      },
      {
        question: "How do you handle delivery for a fixed event date?",
        answer:
          "We plan backwards from your event date: sampling at D-30, artwork sign-off at D-25, production from D-24 and air freight or courier for the final 5–7 days. That gives us roughly three weeks of float.",
      },
    ],
    relatedMarkets: ["promotional", "gift-festive", "events-organisations"],
  },
  {
    slug: "event-organisers",
    title: "Event organisers",
    summary:
      "Conference, race and festival organisers buying participant kit bags.",
    whoBuys: [
      "Conference and expo organisers",
      "Race and sports event teams",
      "Festival production managers",
      "Sponsor activation agencies",
    ],
    purchaseDrivers: [
      "Delivery before doors open",
      "Sponsor logo placement on every bag",
      "Capacity for attendee volumes",
      "Comfortable to carry around all day",
      "One kit bag holding several giveaway items",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "25–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "conference delegate bags bulk",
      "event giveaway bags with logo",
      "race finish goody bags",
      "festival participant kit bags",
    ],
    faqs: [
      {
        question: "Can one bag hold a conference kit?",
        answer:
          "Yes. A 38×42 cm canvas tote with a zip closure and internal slip pocket holds a printed programme, a notebook, a bottle and a lanyard. We can add a foam divider if the kit has breakable items.",
      },
      {
        question: "How do you handle multiple sponsor logos?",
        answer:
          "We print in clearly separated positions so each sponsor is legible — normally the event mark on the front, one sponsor on each side, and sponsors on the gusset or inside flap. Artwork templates are sent with the quotation.",
      },
      {
        question: "What if attendee numbers change after the order?",
        answer:
          "Tell us before production starts and we adjust quantities against the same MOQ. We also keep 5% over-production as spare at no extra charge on event runs.",
      },
    ],
    relatedMarkets: ["events-organisations", "promotional", "special-uses"],
  },
  {
    slug: "fashion-brands",
    title: "Fashion brands",
    summary:
      "Labels selling their own bag lines, from canvas totes to structured pouches.",
    whoBuys: [
      "Accessory designers and brands",
      "Head of product teams",
      "Sourcing and merchandising managers",
      "Boutique retail chains",
    ],
    purchaseDrivers: [
      "Look and feel that matches the collection",
      "Seasonal colour accuracy across drops",
      "Retail-ready packaging and hang tags",
      "Low MOQ for capsule collections",
      "Private-label labelling and care tags",
    ],
    typicalTerms: {
      moq: "100 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "private label bag manufacturer",
      "fashion brand tote bags supplier",
      "custom handbag production China",
      "custom accessory packaging bags",
    ],
    faqs: [
      {
        question: "Can we develop a bag from our own design?",
        answer:
          "Yes. Send a tech pack, sketches or even a photo of the bag you want and our pattern-making team converts it into a production-ready pattern, then builds a pre-production sample for approval.",
      },
      {
        question: "How small can a capsule run be?",
        answer:
          "100 pieces per colourway is the usual starting point for canvas and non-woven styles. Below that, sampling and setup cost per unit becomes the dominant cost, so we would advise a different route such as a standard model with your branding.",
      },
      {
        question: "Do you support retail-ready packaging?",
        answer:
          "Yes — hang tags, size and colour labels, care labels, poly-bags, barcode stickers and colour boxes. We can print your own packaging design and pack the finished order so it goes straight to your distribution centre.",
      },
    ],
    relatedMarkets: ["fashion-retail", "travel-tourism", "gift-festive"],
  },
  {
    slug: "retail-ecommerce",
    title: "Retail & e-commerce",
    summary:
      "Shops and marketplaces that need retail-ready stock or packaging for online orders.",
    whoBuys: [
      "E-commerce category managers",
      "Marketplace sellers",
      "Retail buying teams",
      "Fulfilment and operations managers",
    ],
    purchaseDrivers: [
      "Unit cost at volume",
      "Consistent stock across reorder cycles",
      "Barcode and label accuracy",
      "Mixed SKUs shipped in one container",
      "Predictable lead times for peak season",
    ],
    typicalTerms: {
      moq: "200 pcs",
      leadTime: "25–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "wholesale shopping bag supplier",
      "custom non woven bag bulk order",
      "ecommerce packaging bags manufacturer",
      "private label retail bag wholesale",
    ],
    faqs: [
      {
        question: "Can you ship several SKUs in one container?",
        answer:
          "Yes. We consolidate different styles and colours into one container with a full packing list, which usually costs less per unit than separate shipments.",
      },
      {
        question: "How do you handle reorders?",
        answer:
          "We keep your material and print plates on file, so a reorder only needs a written confirmation. Reorders typically ship within 25 days and, on stable specs, at the original price.",
      },
      {
        question: "Do you apply barcodes and SKU labels?",
        answer:
          "Yes. We apply your barcode or QR labels per carton and per unit, along with colour and size labels, and mark cartons to your own packing-list format.",
      },
    ],
    relatedMarkets: ["retail-store", "reusable-shopping", "fashion-retail"],
  },
  {
    slug: "beauty-brands",
    title: "Beauty brands",
    summary:
      "Skincare, cosmetics and salon brands buying pouches and gift set packaging.",
    whoBuys: [
      "Skincare and cosmetics brands",
      "Salon and spa supply buyers",
      "Gift set and sampling managers",
      "E-commerce packaging buyers",
    ],
    purchaseDrivers: [
      "Presentation that matches the brand",
      "Soft-touch, matte and foil finishes",
      "Pouches that fit the exact product size",
      "Small runs for launches and sets",
      "Cleanable, presentable interiors",
    ],
    typicalTerms: {
      moq: "200 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "cosmetic pouch manufacturer",
      "custom beauty bag packaging",
      "skincare gift set pouch wholesale",
      "custom zip pouch private label",
    ],
    faqs: [
      {
        question: "Can the pouch be sized to fit our exact product?",
        answer:
          "Yes. Send the product dimensions and we cut a pattern to fit, including the gusset depth and a closure sized to your carton. That removes the extra space that makes a pouch look cheap.",
      },
      {
        question: "Which decoration methods suit beauty packaging?",
        answer:
          "Screen print for flat artwork, foil stamping and embossing for metallic finishes, and soft-touch lamination for a premium hand feel. We can sample two finish options for you to compare.",
      },
      {
        question: "Is the minimum order small enough for a product launch?",
        answer:
          "MOQ starts at 200 pieces per style. For sampling and launch phases we also offer unbranded development units so you can test sell before committing to the printed run.",
      },
    ],
    relatedMarkets: ["beauty-care", "gift-festive", "fashion-retail"],
  },
  {
    slug: "sports-brands",
    title: "Sports brands",
    summary:
      "Equipment and apparel labels supplying gym, training and club bag programmes.",
    whoBuys: [
      "Sportswear brand sourcing teams",
      "Gym and club operators",
      "Team and league merchandise buyers",
      "Outdoor equipment labels",
    ],
    purchaseDrivers: [
      "Abrasion and tear resistance",
      "Reinforced stress points and zips",
      "Reflective or branded visibility",
      "Sizes from gym day-pack to weekender",
      "Weather-resistant, quick-dry fabrics",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "gym bag manufacturer bulk",
      "custom sports duffel bag supplier",
      "ripstop backpack private label",
      "sports team duffel bags wholesale",
    ],
    faqs: [
      {
        question: "Which fabrics last for gym and outdoor use?",
        answer:
          "Ripstop nylon, 600D and 900D polyester with PU backing are our standard choices, and we reinforce handles, zips and base seams. For climbing or marine work we can move to heavier Cordura.",
      },
      {
        question: "Can you add our club or team badge?",
        answer:
          "Yes — embroidery, woven labels, rubber patches, sublimation printing and reflective print are all available. Give us a vector file and we will send a stitched or printed proof for approval.",
      },
      {
        question: "Do you produce a range of sizes in one run?",
        answer:
          "Yes. A single order can span several sizes or models of the same family, which is how most brands launch a bag range without paying setup costs five times.",
      },
    ],
    relatedMarkets: ["sports-fitness", "travel-tourism", "gift-festive"],
  },
  {
    slug: "travel-hospitality",
    title: "Travel & hospitality",
    summary:
      "Hotels, resorts and tour operators buying luggage and guest amenity bags.",
    whoBuys: [
      "Hotel and resort procurement teams",
      "Tour and excursion operators",
      "Cruise and hospitality groups",
      "Guest amenity programme managers",
    ],
    purchaseDrivers: [
      "Guest-facing finish and branding",
      "Durability for repeated handling",
      "Launderable or wipe-clean interiors",
      "Small-batch luxury runs",
      "Consistent colour across property portfolios",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "hotel amenity bag manufacturer",
      "custom guest amenity bags wholesale",
      "travel pouch supplier private label",
      "resort beach bag manufacturer",
    ],
    faqs: [
      {
        question: "Can you produce a small luxury run for a boutique property?",
        answer:
          "Yes. We can work with runs of 300 pieces with premium hardware, edge binding and foil or embossed branding, so a single boutique hotel can have its own amenity line.",
      },
      {
        question: "Can the bags be washed or wiped down?",
        answer:
          "Canvas and non-woven bodies with sealed interiors can be wiped clean; we can specify washable liners and removable accessories for hotel laundry cycles.",
      },
      {
        question: "Can you keep the same colour across several properties?",
        answer:
          "Yes. We batch colours against a master Pantone reference and hold the dye lot, so a second property ordered later still matches the first.",
      },
    ],
    relatedMarkets: ["travel-tourism", "events-organisations", "gift-festive"],
  },
  {
    slug: "gift-companies",
    title: "Gift companies",
    summary:
      "Gift and promotional product houses bundling bags into curated product sets.",
    whoBuys: [
      "Gift and hamper companies",
      "Promotional product distributors",
      "Corporate gifting programmes",
      "Souvenir and keepsake brands",
    ],
    purchaseDrivers: [
      "Wholesale pricing and margin",
      "Coordinating with other gift items",
      "Mix-and-match set flexibility",
      "Seasonal catalogue deadlines",
      "Gift-grade packaging and presentation",
    ],
    typicalTerms: {
      moq: "200 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "gift bag bulk supplier",
      "wholesale tote bags for gift sets",
      "promotional gift bag manufacturer",
      "custom souvenir bag wholesale",
    ],
    faqs: [
      {
        question: "Can we mix models within one order?",
        answer:
          "Yes. Gift sets usually combine a tote, a pouch and a small accessory bag. Mixed models count towards a shared MOQ, and we pack the finished sets so you can drop them straight into hampers.",
      },
      {
        question: "What are your wholesale price breaks?",
        answer:
          "Pricing is per model and quantity. The bands start at 200, 500, 1,000, 3,000 and 5,000 pieces — we quote the band your planned volume falls into, and hold that band on repeat orders.",
      },
      {
        question: "Can you print a client logo rather than ours?",
        answer:
          "Yes. All bags are unbranded until you ask for your own artwork, so there is no reseller marking on the product.",
      },
    ],
    relatedMarkets: ["gift-festive", "promotional", "reusable-shopping"],
  },
  {
    slug: "tech-accessories",
    title: "Tech accessories",
    summary:
      "Laptop, tablet and device accessory brands building sleeves and cases.",
    whoBuys: [
      "Consumer electronics brands",
      "Accessory startups",
      "E-commerce tech retailers",
      "Corporate device programmes",
    ],
    purchaseDrivers: [
      "Exact device fit and padding",
      "Slim, laptop-safe profiles",
      "Soft-touch and technical finishes",
      "Low profile for screen printing",
      "Protective but presentable structure",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "laptop sleeve manufacturer bulk",
      "custom tech pouch supplier",
      "laptop bag private label manufacturer",
      "cable and accessory pouch wholesale",
    ],
    faqs: [
      {
        question: "How do you make sure the sleeve fits the device?",
        answer:
          "We build to the exact millimetre dimensions you give us, including the padding thickness and the opening style. Send the device spec or the retail box and we will match it.",
      },
      {
        question: "Can you add a cable and accessory pouch?",
        answer:
          "Yes. We can produce matching cable rolls, charger pouches and organiser bags in the same material and colour so the set reads as one product family.",
      },
      {
        question: "What is the MOQ for laptop sleeves?",
        answer:
          "300 pieces per model and colourway. Below that we would suggest starting with a standard model and your branding, then moving to a custom structure once the SKU is proven.",
      },
    ],
    relatedMarkets: ["business-tech", "travel-tourism", "school-kids"],
  },
  {
    slug: "education",
    title: "Education",
    summary:
      "Schools, campuses and stationery brands buying for students and staff.",
    whoBuys: [
      "School and campus procurement teams",
      "Stationery and art supply brands",
      "Book publishers",
      "Education merchandise distributors",
    ],
    purchaseDrivers: [
      "Durability for daily student use",
      "Print that survives frequent washing",
      "Safe, non-toxic materials",
      "Low cost per unit at school volume",
      "Sizes for children and adults",
    ],
    typicalTerms: {
      moq: "300 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "school bag manufacturer bulk",
      "custom canvas book bag supplier",
      "student tote bag wholesale",
      "art portfolio bag manufacturer",
    ],
    faqs: [
      {
        question: "Are the materials safe for children?",
        answer:
          "Yes. We use non-toxic dyes and REACH and California Prop 65 compliant materials, and can supply the test reports with the order for your school or authority requirements.",
      },
      {
        question: "Can you make book bags and art portfolio bags?",
        answer:
          "Yes. Book bags with buckles and inner straps, portfolio folders and zip cases for art supplies are all standard patterns we already hold.",
      },
      {
        question: "Do you support school year cycles?",
        answer:
          "Yes. Most school programmes order against a fixed intake date, so we schedule production backwards from it and can hold your material stock over the summer for a September delivery.",
      },
    ],
    relatedMarkets: ["school-kids", "promotional", "business-tech"],
  },
  {
    slug: "retail-stores",
    title: "Retail stores",
    summary:
      "Shops and chains buying stock to put on their own shelves, replenishing by the season.",
    whoBuys: [
      "Independent store owners",
      "Chain buying and merchandising teams",
      "Department store buyers",
      "Pop-up and market stall operators",
    ],
    purchaseDrivers: [
      "Retail-ready finish and packaging",
      "Margin per unit at shelf price",
      "Seasonal colour and quantity changes",
      "Store-ready presentation with tags",
      "Small test orders before a season",
    ],
    typicalTerms: {
      moq: "100 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "custom tote bags for retail stores",
      "store display bag wholesale",
      "private label reusable bag supplier",
      "custom shopping bag shop order",
    ],
    faqs: [
      {
        question: "Can I order a small test run before committing to a season?",
        answer:
          "Yes. MOQ starts at 100 pieces, so you can test one colourway and one style before ordering a full season. Many stores reorder the winning style at 1,000 pieces or more.",
      },
      {
        question: "Can the bags arrive ready to put on the shelf?",
        answer:
          "Yes. We supply hang tags, barcode labels and poly-bagged units, packed in cartons marked for your store allocation, so staff can put them straight on the floor.",
      },
      {
        question: "Do you offer a branded display stand or POS material?",
        answer:
          "We can produce simple POS items such as counter bags, shelf-edge bags and fabric display totes in the same material and colour as the bag programme.",
      },
    ],
    relatedMarkets: ["retail-store", "reusable-shopping", "fashion-retail"],
  },
  {
    slug: "sustainability-programs",
    title: "Sustainability programmes",
    summary:
      "Campaigns and eco initiatives replacing single-use plastic with reusable bag formats.",
    whoBuys: [
      "Municipal and city sustainability teams",
      "Corporate ESG and sustainability leads",
      "Environmental campaign organisers",
      "Refill and circular-economy programmes",
    ],
    purchaseDrivers: [
      "Verified recycled or certified content",
      "Documented chain of custody",
      "Lifespan and reuse testing",
      "No plastic in liners or trims",
      "Public reporting of impact per unit",
    ],
    typicalTerms: {
      moq: "500 pcs",
      leadTime: "30–35 days",
      sample: "10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "recycled bag manufacturer bulk",
      "sustainable reusable bag supplier",
      "GRS certified canvas bag wholesale",
      "eco friendly tote bag manufacturer",
    ],
    faqs: [
      {
        question: "Can you prove the recycled content?",
        answer:
          "Yes. GRS and FSC chain-of-custody certificates cover the recycled fibre and the paper we use, and we can supply transaction certificates for a specific shipment so your reporting team can audit the claim.",
      },
      {
        question: "Are the bags free of plastic?",
        answer:
          "Yes — recycled canvas, RPET non-woven and FSC kraft with cotton or paper handles and no plastic film. We can also supply unbleached and undyed options with a lower footprint.",
      },
      {
        question: "Can you report the environmental impact per unit?",
        answer:
          "Yes. We can provide material weights and an estimated CO2e and water figure per bag, calculated from the actual bill of materials for your specification.",
      },
    ],
    relatedMarkets: ["reusable-shopping", "retail-store", "promotional"],
  },
  {
    slug: "hobby-specialty",
    title: "Hobby & specialty",
    summary:
      "Boutique makers in photography, travel, outdoor and hobby niches buying small branded runs.",
    whoBuys: [
      "Small brand founders",
      "Etsy and marketplace sellers",
      "Photography and craft businesses",
      "Specialty retail and maker shops",
    ],
    purchaseDrivers: [
      "Small order quantities",
      "One-off custom structure",
      "Fast turn for seasonal or trending products",
      "Low tooling cost",
      "Personalised or small-batch variants",
    ],
    typicalTerms: {
      moq: "100 pcs",
      leadTime: "25–30 days",
      sample: "7–10 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "small batch custom bag manufacturer",
      "custom camera bag supplier",
      "handmade brand tote bags wholesale",
      "bespoke bag production small run",
    ],
    faqs: [
      {
        question: "Can I order 100 pieces with a fully custom design?",
        answer:
          "Yes. With 100 pieces the pattern and print setup are still worth it if you sell through. Below that we would normally recommend a standard model with your own branding and dimensions adjusted.",
      },
      {
        question: "How fast can you turn a seasonal product around?",
        answer:
          "Standard sampling is 7–10 days and production 25–30 days. For trend-led products we can hold your material in stock once approved, so a repeat run ships in about two weeks.",
      },
      {
        question: "Can you make a structure nobody else makes?",
        answer:
          "Yes. That is most of the work we do. Send a sketch, a photo or a bag you already own and our pattern-making team turns it into a cut, stitched sample.",
      },
    ],
    relatedMarkets: ["special-uses", "travel-tourism", "gift-festive"],
  },
  {
    slug: "automotive-accessories",
    title: "Automotive accessories",
    summary:
      "Accessory brands and distributors buying storage, covers and organisers for the vehicle interior and boot.",
    whoBuys: [
      "Automotive accessory brand managers",
      "Car accessory importers and distributors",
      "Vehicle trim and interior suppliers",
      "Auto detailing and maintenance product brands",
    ],
    purchaseDrivers: [
      "Fit to a specific vehicle platform",
      "Wear and tear resistance in a boot environment",
      "Visual quality — it sits inside a customer's car",
      "Private-label packaging and hangtags",
      "Consistency across a multi-model product range",
    ],
    typicalTerms: {
      moq: "500 pcs",
      leadTime: "30–40 days",
      sample: "10–15 days",
      payment: "30% deposit, 70% before shipment",
    },
    searchTerms: [
      "car accessory bag manufacturer",
      "custom car boot organiser supplier",
      "automotive interior accessory bags bulk",
      "private label car accessory bags",
    ],
    faqs: [
      {
        question: "Do you produce model-specific car accessories?",
        answer:
          "Yes. Give us the boot or console dimensions, or a trim template, and we cut the pattern to fit with fixings positioned for that vehicle. Model-specific runs start at 500 pieces per model and we keep the pattern on file for reorders.",
      },
      {
        question: "What material should an automotive organiser use?",
        answer:
          "1680D ballistic nylon for abrasion, 600D polyester for weight, or PVC-laminated tarpaulin where water resistance matters. We line the inside with Oxford so a wet umbrella or a spilled drink does not reach the car lining.",
      },
      {
        question: "Can you ship a full accessory range as one order?",
        answer:
          "Yes. Organisers, seat-back storage, luggage covers and cosmetic pouches can be packed into one consolidated shipment with a single carton count and one set of shipping documents, which is what accessory distributors usually need.",
      },
    ],
    relatedMarkets: ["automotive-storage", "travel-tourism", "special-uses"],
  },
];

export const BRANDING_METHODS: BrandingMethod[] = [
  { slug: "custom-colour", title: "Custom colour" },
  { slug: "screen-print", title: "Screen print" },
  { slug: "offset-flexo", title: "Offset / flexo print" },
  { slug: "digital-print", title: "Digital print" },
  { slug: "embroidery", title: "Embroidery" },
  { slug: "heat-transfer", title: "Heat transfer" },
  { slug: "sublimation", title: "Sublimation" },
  { slug: "woven-label", title: "Woven label" },
  { slug: "patch-badge", title: "Patch & badge" },
  {
    slug: "foil-emboss-lamination",
    title: "Foil, emboss & lamination",
  },
  { slug: "handles-hardware", title: "Handles & hardware" },
  { slug: "custom-structure", title: "Custom structure" },
  { slug: "other", title: "Other finishing" },
];

export const MATERIALS: { value: string; label: string }[] = [
  { value: "cotton-canvas", label: "Cotton canvas" },
  { value: "polyester-canvas", label: "Polyester canvas" },
  { value: "poly-cotton-canvas", label: "Poly-cotton canvas" },
  { value: "non-woven", label: "Non-woven" },
  { value: "felt", label: "Felt" },
  { value: "dupont-paper", label: "DuPont paper" },
  { value: "pu", label: "PU" },
  { value: "pvc", label: "PVC" },
  { value: "eva", label: "EVA foam" },
  { value: "tpu", label: "TPU" },
  { value: "satin", label: "Satin" },
  { value: "oxford", label: "Oxford" },
  { value: "memory-fabric", label: "Memory fabric" },
  { value: "cardboard", label: "Cardboard" },
  { value: "aluminium-foil", label: "Aluminium foil" },
];

/**
 * Ordered keyword rules mapping a free-text material line onto a material
 * slug. The first matching rule wins, so specific fabrics are checked before
 * the generic canvas families.
 *
 * Accessories (webbing, lining, cord…) never make a bag "polyester canvas",
 * so the negative lookaheads keep those qualifiers out.
 */
const MATERIAL_RULES: { slug: string; pattern: RegExp }[] = [
  { slug: "poly-cotton-canvas", pattern: /poly-?cotton/ },
  { slug: "dupont-paper", pattern: /dupont/ },
  { slug: "aluminium-foil", pattern: /aluminium|aluminum|al\/pe/ },
  { slug: "cardboard", pattern: /card/ },
  {
    slug: "non-woven",
    pattern: /non[-\s]?woven(?![-\s]*(lining|webbing|handles?))/,
  },
  { slug: "oxford", pattern: /oxford/ },
  { slug: "felt", pattern: /felt/ },
  { slug: "eva", pattern: /\beva\b/ },
  { slug: "tpu", pattern: /\btpu\b/ },
  { slug: "pvc", pattern: /\bpvc\b/ },
  { slug: "pu", pattern: /\bpu\b/ },
  { slug: "satin", pattern: /\bsatin\b/ },
  { slug: "memory-fabric", pattern: /memory (fabric|foam)|shape-?memory/ },
  {
    slug: "cotton-canvas",
    pattern: /\bcotton\b(?![-\s]*(webbing|lining|cord|rope|thread|twill|blend|handles?))/,
  },
  {
    slug: "polyester-canvas",
    pattern:
      /\bpolyester\b(?![-\s]*(webbing|lining|cord|thread|handles?|strap|drawstring|spandex|chenille|tape))/,
  },
];

/**
 * The material slug a single free-text material line belongs to.
 */
export function materialSlugOf(text: string): string | undefined {
  const lower = text.toLowerCase();
  const hit = MATERIAL_RULES.find((rule) => rule.pattern.test(lower));
  return hit?.slug;
}

/**
 * Normalise a product's `materials` array into material slugs.
 */
export function materialTagsOf(materials: string[]): string[] {
  const tags: string[] = [];
  for (const raw of materials) {
    const slug = materialSlugOf(raw);
    if (slug && !tags.includes(slug)) tags.push(slug);
  }
  return tags;
}

/**
 * Ordered keyword rules. The first matching rule wins, so the order below is
 * significant: specific techniques are checked before the generic catch-alls.
 */
const BRANDING_RULES: { slug: string; pattern: RegExp }[] = [
  {
    slug: "custom-colour",
    pattern: /custom (felt |ribbon |rope )?colou?r|pantone colou?r/,
  },
  { slug: "screen-print", pattern: /screen print|silk-screen|silk screen/ },
  { slug: "offset-flexo", pattern: /offset print|flexo print/ },
  {
    slug: "digital-print",
    pattern:
      /digital print|full-colour print|full-surface|full-body|spot colour print|multi-colour print|printed film|matte soft-touch/,
  },
  { slug: "embroidery", pattern: /embroidery/ },
  { slug: "heat-transfer", pattern: /heat transfer/ },
  { slug: "sublimation", pattern: /sublimation/ },
  { slug: "woven-label", pattern: /woven label/ },
  { slug: "patch-badge", pattern: /patch/ },
  {
    slug: "foil-emboss-lamination",
    pattern: /foil|embossing|lamination|matte finish|edge binding/,
  },
  {
    slug: "custom-structure",
    pattern:
      /pocket|insert|size tab|custom size|custom thickness|seal|lining|window|ventilation/,
  },
  {
    slug: "handles-hardware",
    pattern:
      /handle|ribbon|cord|zip|closure|stud|notch|notched|valve|die-cut/,
  },
];

/**
 * Normalise a product's `customizations` array into branding method slugs.
 * Every product always maps to at least one method (fallback: "other").
 */
export function brandingMethodsOf(customizations: string[]): string[] {
  const matched: string[] = [];
  for (const raw of customizations) {
    const text = raw.toLowerCase();
    const hit = BRANDING_RULES.find((rule) => rule.pattern.test(text));
    const slug = hit ? hit.slug : "other";
    if (!matched.includes(slug)) matched.push(slug);
  }
  if (matched.length === 0) matched.push("other");
  return matched;
}

export const useCaseBySlug: Record<string, UseCase> = Object.fromEntries(
  USE_CASES.map((item) => [item.slug, item]),
);

export const industryBySlug: Record<string, Industry> = Object.fromEntries(
  INDUSTRIES.map((item) => [item.slug, item]),
);

export const businessModelBySlug: Record<string, BusinessModel> =
  Object.fromEntries(BUSINESS_MODELS.map((item) => [item.slug, item]));

export const brandingMethodBySlug: Record<string, BrandingMethod> =
  Object.fromEntries(BRANDING_METHODS.map((item) => [item.slug, item]));

export const procurementModelBySlug: Record<string, ProcurementModel> =
  Object.fromEntries(PROCUREMENT_MODELS.map((item) => [item.slug, item]));

export const productCategoryBySlug: Record<string, ProductCategory> =
  Object.fromEntries(PRODUCT_CATEGORIES.map((item) => [item.slug, item]));

function humanise(slug: string): string {
  return slug.replace(/-/g, " ");
}

export function getUseCaseLabel(slug: string): string {
  return useCaseBySlug[slug]?.title ?? humanise(slug);
}

export function industryLabel(slug: string): string {
  return industryBySlug[slug]?.title ?? humanise(slug);
}

export function businessModelLabel(slug: string): string {
  return businessModelBySlug[slug]?.title ?? humanise(slug);
}

export function brandingMethodLabel(slug: string): string {
  return brandingMethodBySlug[slug]?.title ?? humanise(slug);
}

export function productCategoryLabel(slug: string): string {
  return (
    productSubCategoryBySlug[slug]?.title ??
    productMainCategoryBySlug[slug]?.title ??
    productCategoryBySlug[slug]?.title ??
    humanise(slug)
  );
}

export function procurementModelLabel(slug: string): string {
  return procurementModelBySlug[slug]?.title ?? humanise(slug);
}

const materialLabelBySlug: Record<string, string> = Object.fromEntries(
  MATERIALS.map((item) => [item.value, item.label]),
);

export function materialLabel(slug: string): string {
  return materialLabelBySlug[slug] ?? humanise(slug);
}

export type FilterOption = { value: string; label: string };

export type FilterOptionGroup = {
  label: string;
  options: FilterOption[];
};

export type FilterDimension = {
  key:
    | "material"
    | "category"
    | "product"
    | "use"
    | "industry"
    | "model"
    | "method";
  param: string;
  label: string;
  options: FilterOption[];
  /** Set when the options belong to groups, e.g. bag types under a family. */
  groups?: FilterOptionGroup[];
};

/**
 * The bag-type options, grouped under their bag family so 65 subcategories
 * stay readable in the filter bar.
 */
const BAG_TYPE_GROUPS: FilterOptionGroup[] = PRODUCT_MAIN_CATEGORIES.map(
  (family) => ({
    label: family.title,
    options: PRODUCT_SUB_CATEGORIES.filter(
      (sub) => sub.parentSlug === family.slug,
    ).map((sub) => ({ value: sub.slug, label: sub.title })),
  }),
);

export const FILTER_DIMENSIONS: FilterDimension[] = [
  {
    key: "material",
    param: "material",
    label: "Materials",
    options: MATERIALS.map((item) => ({
      value: item.value,
      label: item.label,
    })),
  },
  {
    key: "category",
    param: "category",
    label: "Bag family",
    options: PRODUCT_MAIN_CATEGORIES.map((item) => ({
      value: item.slug,
      label: item.title,
    })),
  },
  {
    key: "product",
    param: "product",
    label: "Bag type",
    options: PRODUCT_SUB_CATEGORIES.map((item) => ({
      value: item.slug,
      label: item.title,
    })),
    groups: BAG_TYPE_GROUPS,
  },
  {
    key: "use",
    param: "use",
    label: "Use case",
    options: USE_CASES.map((item) => ({
      value: item.slug,
      label: item.title,
    })),
  },
  {
    key: "industry",
    param: "industry",
    label: "Client industry",
    options: INDUSTRIES.map((item) => ({
      value: item.slug,
      label: item.title,
    })),
  },
  {
    key: "model",
    param: "model",
    label: "Business model",
    options: BUSINESS_MODELS.map((item) => ({
      value: item.slug,
      label: `${item.key}. ${item.title}`,
    })),
  },
  {
    key: "method",
    param: "method",
    label: "Branding method",
    options: BRANDING_METHODS.map((item) => ({
      value: item.slug,
      label: item.title,
    })),
  },
];
