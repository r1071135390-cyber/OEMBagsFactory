/**
 * Per-family buying-guide content for the level-1 category pages.
 *
 * Every entry is bespoke copy for one bag family: an intro that frames the
 * buying decision, capability highlights, buyer FAQs (also emitted as
 * FAQPage schema) and internal links to guides, markets and subcategories.
 *
 * Facts published here (MOQ bands, sampling in 7–10 days, production in
 * 25–35 days, branding methods, packing options) mirror the numbers on the
 * FAQ, about and blog pages — one source of truth a buyer can cross-check.
 */

export type CategoryGuideFaq = { question: string; answer: string };

export type CategoryGuide = {
  /** Intro paragraphs shown directly under the family hero. */
  intro: string[];
  /** Capability bullets shown beside the intro. */
  highlights: string[];
  /** Buyer FAQs — also emitted as FAQPage schema. */
  faqs: CategoryGuideFaq[];
  /** Related guides, markets and subcategories for internal linking. */
  links: { label: string; path: string }[];
};

export const categoryGuides: Record<string, CategoryGuide> = {
  "tote-bags": {
    intro: [
      "Tote bags are the highest-volume format in custom bag programmes — the shape buyers default to for retail merchandise, conference giveaways, supermarket reuse schemes and gift-with-purchase. This family covers cotton and canvas carry-alls, low-cost non-woven totes, foldable packables and jute, all produced to be branded rather than sold blank.",
      "MOQ starts at 100 pieces for cotton and canvas catalogue models and 500 pieces for printed non-woven runs, with colours mixed inside one order to reach it. A physical sample ships in 7–10 days from approved artwork, bulk production runs 25–35 days, and retail-ready packing — hang tags, barcodes, poly-bags — runs on the same line as the bags.",
    ],
    highlights: [
      "Cotton canvas in 8–16 oz, plus GRS-certified recycled blends",
      "Screen print up to 8 Pantone spot colours, embroidery, heat transfer and woven labels",
      "Flat, rope, shoulder-drop and padded webbing handles",
      "Retail-ready packing with barcode and hang-tag service",
    ],
    faqs: [
      {
        question: "What is the MOQ for wholesale tote bags?",
        answer:
          "MOQ starts at 100 pieces for cotton and canvas catalogue models and 500 pieces for printed non-woven totes. Colours can be mixed within one order to reach the MOQ.",
      },
      {
        question: "Which tote material takes the best printed logo?",
        answer:
          "Cotton canvas takes fine detail and up to 8 spot colours cleanly and survives repeated washing; non-woven suits bold one- to three-colour logos at the lowest unit cost; jute and PP woven cover eco and heavy-duty programmes.",
      },
      {
        question: "Can I order tote bags in my own GSM and colour?",
        answer:
          "Yes. Custom weaves, dyed-to-Pantone colours and recycled blends are all available, and the exact fabric weight and colour reference is confirmed on the pre-production sample before bulk production starts.",
      },
      {
        question: "How fast are samples and bulk production?",
        answer:
          "A physical sample takes 7–10 days from approved artwork. Bulk production runs 25–35 days after the pre-production sample is approved, with progress photos at cutting, sewing and packing.",
      },
    ],
    links: [
      { label: "Canvas tote buying guide", path: "/blog/custom-canvas-tote-bags-with-logo-guide" },
      { label: "Fashion & retail programme", path: "/use-cases/fashion-retail" },
      { label: "Promotional merchandise programme", path: "/use-cases/promotional" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "shopping-bags": {
    intro: [
      "Reusable shopping bags replace single-use carriers at supermarket checkouts, market stalls and retail promotions — and they are bought by the tens of thousands per programme. This family covers PP woven carriers, laminated non-woven totes, grocery and trolley formats, each engineered around load weight and print area rather than fashion.",
      "Programme pricing starts at 500 pieces for printed non-woven and laminated styles, with sizes and colours mixed within one order. Chain and franchise rollouts ship consolidated into full containers, packed in bales or cartons with barcode labelling ready for warehouse intake.",
    ],
    highlights: [
      "PP woven from 90–150 gsm for heavy grocery loads",
      "Matte or gloss lamination with full-surface print",
      "Loop, handle and trolley formats for in-store use",
      "Container consolidation for chain and franchise rollouts",
    ],
    faqs: [
      {
        question: "Which material is strongest for heavy grocery loads?",
        answer:
          "PP woven bags carry the heaviest loads at the lowest cost — laminated on one or both sides for a printed surface. Laminated non-woven covers mid-weight programmes where a softer look matters.",
      },
      {
        question: "What is the MOQ for reusable shopping bags?",
        answer:
          "500 pieces for printed non-woven and laminated styles, with sizes and colours mixed within one order to reach it.",
      },
      {
        question: "Can laminated shopping bags take full-colour print?",
        answer:
          "Yes. Laminated surfaces carry full-surface print including photographic artwork and gradients, applied at the lamination stage or by heat transfer.",
      },
      {
        question: "How are chain rollouts packed and shipped?",
        answer:
          "Bale or carton packing with barcode labels, mixed-SKU consolidation and retail-ready or bulk presentation — all confirmed before container loading.",
      },
    ],
    links: [
      { label: "Reusable & eco shopping programme", path: "/use-cases/reusable-shopping" },
      { label: "Retail store & wholesale programme", path: "/use-cases/retail-store" },
      { label: "Industries we supply", path: "/industries" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "drawstring-bags": {
    intro: [
      "Drawstring bags are the cheapest branded item per unit — cinch-close, lightweight and handed out by the hundred at trade shows, fun runs, gyms and schools. The format looks simple but fails predictably: under-weight fabric and unreinforced corners are the two failure points on cheap runs, so specification matters more than design.",
      "MOQ starts at 100 pieces for cotton and standard catalogue models and 500 pieces for printed non-woven runs. One-colour artwork is the cost-efficient zone below 1,000 pieces; heat transfer covers full-colour and photographic prints without screen setup.",
    ],
    highlights: [
      "Non-woven PP, 210D–420D polyester, cotton and satin formats",
      "Box-stitched eyelets or metal grommets on orders above 1,000 pcs",
      "Single-draw, double-draw, zip-top and cord-lock closures",
      "Water-resistant coatings for sport and outdoor kits",
    ],
    faqs: [
      {
        question: "What is the MOQ for drawstring bags?",
        answer:
          "100 pieces for cotton and standard catalogue models, 500 pieces for printed non-woven styles. Colours mix within one order to reach the MOQ.",
      },
      {
        question: "Which material suits gym and sport kits?",
        answer:
          "210D–420D polyester or oxford with a water-resistant coating — strong enough for shoes, towels and bottles, with a cord-lock closure so the bag stays shut in a kit pile.",
      },
      {
        question: "Why do cheap cinch bags fail at the corners?",
        answer:
          "The cord pulls the whole load through the eyelets, so unreinforced corners tear first. Ask for box-stitched eyelets or metal grommets on orders above 1,000 pieces — the biggest durability upgrade per unit cost.",
      },
      {
        question: "Can I print a multi-colour logo?",
        answer:
          "Screen printing handles up to 8 Pantone-matched spot colours; heat transfer covers full-colour and photographic artwork. Both are colour-tested on the actual fabric before bulk production.",
      },
    ],
    links: [
      { label: "Drawstring MOQ & logo guide", path: "/blog/wholesale-drawstring-bags-moq-guide" },
      { label: "Drawstring backpacks", path: "/products/filter?product=drawstring-backpacks" },
      { label: "Gym drawstring bags", path: "/products/filter?product=gym-drawstring-bags" },
      { label: "Events & races programme", path: "/use-cases/events-organisations" },
    ],
  },

  backpacks: {
    intro: [
      "Backpacks are the highest-value format in this catalogue — everyday daypacks, commuter and laptop packs, school bags and outdoor travel styles. Buyers come here for private-label programmes where the brand lives on the bag for years, which makes fabric quality, hardware and stitching spec the real decisions.",
      "MOQ starts at 100 pieces for catalogue models, with colour and fabric variants mixed within one order. Custom tech packs, reference samples and bespoke hardware are all accepted; development starts from your drawings or a sample bag and lands on a pre-production sample you approve before mass production.",
    ],
    highlights: [
      "RPET and recycled nylon options for eco ranges",
      "Water-resistant shells and reinforced stress points",
      "Padded laptop compartments sized 13–17 inches",
      "Custom hardware, zip pulls and lining colours",
    ],
    faqs: [
      {
        question: "What is the MOQ for backpacks?",
        answer:
          "100 pieces for standard catalogue models, with colour and fabric variants mixed within one order. Custom designs from a tech pack are quoted individually, with tooling costs listed separately.",
      },
      {
        question: "Can you produce from my own tech pack?",
        answer:
          "Yes — we develop from tech packs, reference images or a sample bag, and confirm the pattern, materials and hardware on a physical pre-production sample.",
      },
      {
        question: "How is water resistance handled?",
        answer:
          "Water-repellent coatings on polyester and nylon shells, lined seams on travel styles, and rain covers on hiking formats — chosen to match the programme's weather exposure.",
      },
      {
        question: "What is the sample and production timeline?",
        answer:
          "Catalogue-based samples take 7–10 days; bespoke developments run longer and are quoted per design. Bulk production is 25–35 days after the pre-production sample is approved.",
      },
    ],
    links: [
      { label: "Travel & tourism programme", path: "/use-cases/travel-tourism" },
      { label: "Business & electronics programme", path: "/use-cases/business-tech" },
      { label: "Laptop backpacks", path: "/products/filter?product=laptop-backpacks" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "duffel-sports-bags": {
    intro: [
      "Duffels and sports bags carry team kit, gym loads and weekend travel — wide mouths, heavy fabrics and branding that survives being thrown on a bus floor. This family covers gym and barrel formats, team-issued kit bags, weekender travel duffels and foldable styles that ship flat.",
      "Team programmes mix sizes and player names within one order; retail programmes colour-match body fabrics to seasonal palettes. MOQ starts at 100 pieces for catalogue models, with samples in 7–10 days and bulk in 25–35 days.",
    ],
    highlights: [
      "600D–900D oxford with PU coating for wet pitches",
      "Shoe and wet compartments separated from dry kit",
      "Body colours dyed to Pantone for club and team kit",
      "Names, numbers and crest printing per player",
    ],
    faqs: [
      {
        question: "What is the MOQ for duffel and sports bags?",
        answer:
          "100 pieces for catalogue models; team orders mix sizes and name printing within the same order to reach it.",
      },
      {
        question: "How is waterproofing handled?",
        answer:
          "PU-coated oxford shells with water-resistant zips keep kit dry in rain, and welded or lined seams are available on wet-compartment builds — ultrasonic welding runs at partner lines.",
      },
      {
        question: "Can you print player names and numbers?",
        answer:
          "Yes — club crests, player names and numbers are printed or heat-pressed per unit and priced into the line rather than added as an afterthought.",
      },
      {
        question: "Are foldable duffels worth it for freight?",
        answer:
          "Yes — they collapse flat for shipping and storage, which cuts freight volume on large programmes. Spec the base stiffness so the bag keeps its shape in use.",
      },
    ],
    links: [
      { label: "Sports & fitness programme", path: "/use-cases/sports-fitness" },
      { label: "Travel & tourism programme", path: "/use-cases/travel-tourism" },
      { label: "Team kit bags", path: "/products/filter?product=team-bags" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "cooler-insulated-bags": {
    intro: [
      "Insulated bags hold temperature for lunch programmes, picnic retail and food delivery — the value is in the lining, not the logo. This family covers cooler bags and cases, school and office lunch carriers, insulated shopping totes, picnic bags, food delivery formats and cooler backpacks.",
      "Food-contact linings use food-grade PEVA or foil laminate, wipe-clean for daily service. MOQ starts at 100 pieces for standard catalogue models and mixes sizes within one order — a lunch-bag programme and a delivery-bag trial can share the same line.",
    ],
    highlights: [
      "Food-grade PEVA and foil laminates, wipe-clean",
      "8–12 mm insulated liners for 60–90 minute holds",
      "Six-can lunch sizes through 60-litre delivery bags",
      "Backpack, tote and trolley carrying formats",
    ],
    faqs: [
      {
        question: "What is the MOQ for insulated bags?",
        answer:
          "100 pieces for standard catalogue models, with sizes mixed within one order. Food-grade film pouches start at 3,000 pieces.",
      },
      {
        question: "How long do the bags hold temperature?",
        answer:
          "8–12 mm PEVA-laminated liners hold temperature for 60–90 minutes — typical for lunch and urban delivery routes. Thicker builds and foil-faced liners extend the window.",
      },
      {
        question: "Are the linings food-safe?",
        answer:
          "Linings use food-grade PEVA or foil laminate, and REACH and California Prop 65 compliance documentation is supplied on request.",
      },
      {
        question: "Can you brand an insulated shell?",
        answer:
          "Yes — screen print and heat transfer both work on insulated shells, and the print is colour-tested on the actual laminate before bulk production.",
      },
    ],
    links: [
      { label: "Food delivery programme", path: "/use-cases/food-delivery" },
      { label: "Food delivery platforms industry", path: "/industries/food-delivery-platforms" },
      { label: "Restaurants & catering industry", path: "/industries/restaurants-catering" },
      { label: "Cooler backpacks", path: "/products/filter?product=cooler-backpacks" },
    ],
  },

  "cosmetic-toiletry-bags": {
    intro: [
      "Cosmetic and toiletry bags are gift-with-purchase staples for beauty brands, amenity lines for hotels and retail products in their own right. The family covers flat cosmetic pouches, structured makeup organisers, dopp-kit wash bags, wet/dry travel styles and professional beauty cases.",
      "Materials run from soft nylon and microfibre to quilted cotton and TPU-lined panels, with water-resistant interiors as standard on wash styles. MOQ starts at 100 pieces for catalogue models, and hotel or GWP programmes mix sizes within one order to reach it.",
    ],
    highlights: [
      "Water-resistant PEVA and TPU linings on wash styles",
      "Wet/dry separated compartments for damp kit",
      "Quilted, printed and woven-label panel finishes",
      "Hotel amenity and GWP pack sizes, mixed per order",
    ],
    faqs: [
      {
        question: "What is the MOQ for cosmetic and toiletry bags?",
        answer:
          "100 pieces for catalogue models. Hotel amenity and gift-with-purchase programmes mix pouch sizes and colourways within one order to reach the MOQ.",
      },
      {
        question: "Which fabrics and linings are used?",
        answer:
          "Nylon, microfibre and quilted cotton shells with water-resistant PEVA or TPU linings, plus clear PVC panels for visibility on amenity kits.",
      },
      {
        question: "How do you print fine detail on small panels?",
        answer:
          "Heat transfer handles fine multi-colour detail on small panels; embroidery suits premium quilted builds; woven labels and zipper pulls carry the brand on minimal designs.",
      },
      {
        question: "What is the sample and production timeline?",
        answer:
          "Samples take 7–10 days from approved artwork; bulk production runs 25–35 days after pre-production sample approval, packed retail-ready or in bulk cartons.",
      },
    ],
    links: [
      { label: "Cosmetic & toiletry OEM guide", path: "/blog/custom-cosmetic-toiletry-bags-oem-guide" },
      { label: "Cosmetic pouches", path: "/products/filter?product=cosmetic-pouches" },
      { label: "Travel wash bags", path: "/products/filter?product=travel-wash-bags" },
      { label: "Beauty & personal care programme", path: "/use-cases/beauty-care" },
    ],
  },

  "laptop-tech-bags": {
    intro: [
      "Laptop and tech bags are bought as corporate gifts, IT rollout kit and electronics retail — the spec that matters is protection: padded walls sized to the device, a shell that shrugs off rain, and an interior that holds chargers and documents without chaos.",
      "The family covers sleeves in felt, PU and nylon, shoulder and tote formats for documents, tablet folios and hard and soft organiser cases. MOQ starts at 100 pieces for catalogue models, with corporate embroidery and device sizing confirmed on the pre-production sample.",
    ],
    highlights: [
      "Padded walls sized for 13, 14, 15.6 and 17-inch devices",
      "EVA foam and plush lining for drop protection",
      "Water-repellent shells and YKK-grade zips",
      "Embroidery for corporate and IT-rollout branding",
    ],
    faqs: [
      {
        question: "What is the MOQ for laptop bags and sleeves?",
        answer:
          "100 pieces for standard catalogue models, with sizes mixed within one order for corporate rollouts.",
      },
      {
        question: "How is device protection specified?",
        answer:
          "Closed-cell EVA or foam padding with a plush lining, sized to the device diagonal — the fit is confirmed on a physical sample with your actual device.",
      },
      {
        question: "Which branding method suits corporate programmes?",
        answer:
          "Embroidery is the default for corporate programmes because it survives daily commuter use; woven labels and heat transfer suit softer shells and finer detail.",
      },
      {
        question: "Can sleeves be made for a custom device size?",
        answer:
          "Yes — send the device model or dimensions and the pattern is adjusted, then confirmed on the pre-production sample before bulk.",
      },
    ],
    links: [
      { label: "Business & electronics programme", path: "/use-cases/business-tech" },
      { label: "Laptop sleeves", path: "/products/filter?product=laptop-sleeves" },
      { label: "Electronics organizer bags", path: "/products/filter?product=electronics-organizer-bags" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "travel-organizer-bags": {
    intro: [
      "Travel organisers turn a suitcase into a system — packing cubes, garment carriers, shoe bags, laundry sacks and cable rolls. Buyers are travel retail, airline amenity programmes and luggage brands adding accessories to a range.",
      "Sets mix sizes within one order — three packing cubes, a shoe bag and a laundry sack count as one line. MOQ starts at 100 pieces for catalogue models, with private-label trims and retail-ready set packing on the same line.",
    ],
    highlights: [
      "Mesh and ripstop nylon in mixed-size sets",
      "Compression zips on packing cubes",
      "Private-label trims, pulls and labels",
      "Retail-ready set packing with barcodes",
    ],
    faqs: [
      {
        question: "What is the MOQ for organiser sets?",
        answer:
          "100 pieces per catalogue model; sets mix sizes within one order, so a five-piece set can hit the MOQ as a single line.",
      },
      {
        question: "Can I change the set composition?",
        answer:
          "Yes — cube sizes, mesh panels and zip positions are configurable, and the set composition is confirmed on the pre-production sample.",
      },
      {
        question: "Which materials are used?",
        answer:
          "Ripstop nylon and polyester mesh, with water-resistant coatings on laundry and shoe styles.",
      },
      {
        question: "How are sets packed for retail?",
        answer:
          "Retail-ready — poly-bagged with barcodes and insert cards — or bulk-packed for kit programmes, confirmed before container loading.",
      },
    ],
    links: [
      { label: "Travel & tourism programme", path: "/use-cases/travel-tourism" },
      { label: "Packing cubes", path: "/products/filter?product=packing-cubes" },
      { label: "Industries we supply", path: "/industries" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "paper-bags": {
    intro: [
      "Paper bags are the checkout and gifting format for retail, boutiques and food service — kraft for a natural retail look, art and Dupont paper for boutiques, rigid and foil-finished bags for premium brands, and grease-resistant kraft for takeaway.",
      "MOQ starts at 500 pieces for printed paper styles, with sizes mixed within one order. FSC-certified stocks are available, handles come twisted, flat or rope, and luxury finishes — hot foil, embossing, spot UV — run at partner print lines.",
    ],
    highlights: [
      "FSC-certified kraft and art paper stocks",
      "Twisted, flat and rope handles",
      "Full-colour offset print with Pantone matching",
      "Hot foil, emboss and spot UV on luxury builds",
    ],
    faqs: [
      {
        question: "What is the MOQ for printed paper bags?",
        answer:
          "500 pieces for printed paper styles, with sizes mixed within one order to reach the MOQ.",
      },
      {
        question: "Are FSC-certified papers available?",
        answer:
          "Yes — FSC-certified kraft and art paper stocks are available, and certification documentation is supplied with the order.",
      },
      {
        question: "Which finishes suit premium retail?",
        answer:
          "Hot foil stamping, embossing and spot UV on rigid and laminated builds, plus rope handles and reinforced bases for premium presentation.",
      },
      {
        question: "Are there food-safe paper options?",
        answer:
          "Yes — grease-resistant and windowed kraft formats for bakery and takeaway, made with food-appropriate papers.",
      },
    ],
    links: [
      { label: "Gifts & festive programme", path: "/use-cases/gift-festive" },
      { label: "Retail store & wholesale programme", path: "/use-cases/retail-store" },
      { label: "Luxury paper bags", path: "/products/filter?product=luxury-paper-bags" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },

  "specialty-functional-bags": {
    intro: [
      "Specialty bags solve specific jobs — mesh bags that breathe for produce and kit, clear PVC for wet weather and events, waterproof wet bags, pet carriers, tool rolls and automotive organisers. Specification drives everything: the material, seam method and hardware are chosen for the job before the design starts.",
      "MOQ starts at 100 pieces for catalogue models. Technical requirements — mesh aperture, weld strength, MOLLE webbing layout, load ratings — are confirmed on the pre-production sample, and ultrasonic welding and hot-press lines run at partner factories for seam-critical builds.",
    ],
    highlights: [
      "Mesh apertures sized to produce, kit or laundry",
      "Ultrasonic-welded waterproof seams for wet bags",
      "MOLLE webbing and custom hardware on tactical builds",
      "Load-rated webbing and reinforcement on tool bags",
    ],
    faqs: [
      {
        question: "What is the MOQ for specialty bags?",
        answer:
          "100 pieces for catalogue models; technical customisations are quoted per design with tooling costs listed separately.",
      },
      {
        question: "How are waterproof seams made?",
        answer:
          "Ultrasonic welding and hot-press seams run at partner lines for wet bags and water-holding formats, and the seam spec is sample-tested before bulk production.",
      },
      {
        question: "Can tactical hardware be customised?",
        answer:
          "Yes — webbing layout, buckles, snaps and pullers are specified in the tech pack and matched on the physical sample.",
      },
      {
        question: "Is load testing available?",
        answer:
          "Load and seam tests run on the pre-production sample, and third-party inspection before shipment is welcome.",
      },
    ],
    links: [
      { label: "Supply capabilities", path: "/about#capabilities" },
      { label: "Pet products programme", path: "/use-cases/pet" },
      { label: "Tools & industrial programme", path: "/use-cases/tools-industrial" },
      { label: "Wholesale FAQ", path: "/faq" },
    ],
  },
};
