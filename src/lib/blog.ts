/**
 * Blog content layer.
 *
 * Posts are stored as structured blocks rather than markdown files, so the
 * article page stays one consistent renderer, every image ships a real alt
 * string and the FAQ blocks feed the FAQPage schema directly. Paragraph text
 * supports inline internal links with `[label](/path)` — the renderer only
 * accepts hrefs that start with "/".
 *
 * Facts published here (MOQ, sampling, lead time, branding methods, payment)
 * mirror the numbers on the FAQ, market and industry pages — one source of
 * truth a buyer can cross-check from any page.
 */

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "table"; head: string[]; rows: string[][] };

export type BlogFaq = { question: string; answer: string };

export type BlogPost = {
  slug: string;
  /** H1 and the headline of the Article schema. */
  title: string;
  /** <title> tag — keyword first, brand last. */
  metaTitle: string;
  metaDescription: string;
  /** Card + Open Graph description. */
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  category: string;
  readingMinutes: number;
  /** Featured image, also used as the og:image. */
  image: string;
  imageAlt: string;
  blocks: BlogBlock[];
  faqs: BlogFaq[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "custom-cosmetic-toiletry-bags-oem-guide",
    title: "Custom cosmetic and toiletry bags: an OEM guide for beauty and travel brands",
    metaTitle: "Custom Cosmetic & Toiletry Bags: OEM Manufacturing Guide",
    metaDescription:
      "How to order custom cosmetic bags and toiletry bags: fabrics and linings, wet/dry construction, MOQ from 100 pcs, branding for small panels, 7–10 day sampling and 25–35 day production.",
    excerpt:
      "Fabrics, linings, construction details, MOQ and branding options for custom cosmetic and toiletry bags — the decisions behind beauty gift-with-purchase sets, hotel amenities and travel retail programmes.",
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-08",
    category: "Buying guides",
    readingMinutes: 6,
    image: "/images/ali-pouch-wetdry-toiletry.jpg",
    imageAlt:
      "Custom toiletry pouch with wet and dry separated compartments for beauty and travel programmes",
    blocks: [
      {
        type: "p",
        text: "Cosmetic and toiletry bags earn their place in a brand line differently from any other bag format. A tote competes on price per impression; a makeup pouch competes on how it feels on a hotel counter and whether the lining survives a leaked bottle. Beauty buyers, hotel procurement teams and travel retail brands all ask the same five questions — material, lining, construction, MOQ and how a logo prints on a panel this small. This guide answers them in the order a factory does, for [custom cosmetic and toiletry bags](/products/category/cosmetic-toiletry-bags).",
      },
      { type: "h2", text: "Where these bags are used — and what that demands" },
      {
        type: "ul",
        items: [
          "Beauty gift-with-purchase — a pouch that carries a brand's finish quality at a giveaway price; fine detail and colour accuracy matter more than volume.",
          "Hotel amenity kits — compact, wipe-clean, often with a clear PVC window for contents; ordered in mixed sizes within one programme.",
          "Travel retail and accessories ranges — dopp kits and hanging wash bags sold as products, so construction and hardware have to justify a retail price tag.",
          "Salon and professional kits — brush organisers and tool cases with compartments sized to the instruments they hold.",
        ],
      },
      {
        type: "table",
        head: ["Material", "Best for", "Notes"],
        rows: [
          [
            "Nylon / microfibre",
            "GWP sets and travel wash bags",
            "Light, takes water-resistant coating, heat transfer prints cleanly",
          ],
          [
            "Quilted cotton",
            "Premium retail and boutique programmes",
            "Structured feel, embroidery-friendly, higher perceived value",
          ],
          [
            "TPU / PEVA lined panels",
            "Dopp kits and wet/dry styles",
            "Wipe-clean interiors that contain leaks; the lining is the product",
          ],
          [
            "Clear PVC",
            "Hotel amenity and security-friendly kits",
            "Contents visible, welded or sewn seams, pairs with a brand zip pull",
          ],
        ],
      },
      {
        type: "image",
        src: "/images/ali-pouch-wetdry-toiletry.jpg",
        alt: "Toiletry pouch with wet and dry separated compartments produced for a custom OEM order",
        caption:
          "A wet/dry toiletry pouch — the construction buyers mean when they ask for a wash bag that separates damp kit from dry.",
      },
      { type: "h2", text: "Construction details that separate good from cheap" },
      {
        type: "ul",
        items: [
          "Wet/dry separation — a lined compartment that holds a damp swimsuit or a leaked bottle away from everything else; the single most-requested feature on travel wash bags.",
          "Water-resistant linings — PEVA or TPU panels on the interior, wipe-clean and seam-sealed on wet styles; a lining that beads water is what makes a dopp kit feel professional.",
          "Zip quality and pulls — a bag opened fifty times a trip dies at the zip; ask for smooth-running zips with branded pulls rather than the cheapest closed-end.",
          "Base structure — flat pouches pack flat for GWP sets; gusseted and boxed bases stand on a hotel counter. Decide which presentation you are selling.",
        ],
      },
      { type: "h2", text: "MOQ and order structure" },
      {
        type: "p",
        text: "MOQ starts at 100 pieces for catalogue models, and hotel amenity and GWP programmes mix pouch sizes and colourways within one order to reach it — three hundred flat pouches and one hundred dopp kits count as one line. The cost drivers are the same six behind [custom canvas totes](/blog/custom-canvas-tote-bags-with-logo-guide): material, size, branding method, print colours, finishing extras and quantity. Send those six with the brief and the indicative price comes back within one working day.",
      },
      { type: "h2", text: "Branding on a small panel" },
      {
        type: "p",
        text: "A cosmetic pouch gives you less print area than any other format in the catalogue, so the method decides whether a detailed logo reads or smudges. Heat transfer handles fine multi-colour detail on nylon and microfibre panels. Embroidery suits quilted cotton builds and reads premium up close. Woven labels on the seam and branded zipper pulls carry the identity on designs that stay deliberately quiet — the standard treatment on hotel amenity kits.",
      },
      { type: "h2", text: "From brief to shipment" },
      {
        type: "ul",
        items: [
          "Day 0 — brief received; material and lining options, MOQ and indicative price within one working day.",
          "Day 7–10 — physical sample approved: fabric, lining, compartment layout and branding placement.",
          "Day 25–35 — bulk production after sample sign-off, with progress photos at cutting, sewing and packing.",
          "Packing — retail-ready with insert cards and barcodes, or bulk poly-bagged for amenity distribution; shipped FOB, CIF or DDP.",
        ],
      },
      {
        type: "p",
        text: "Browse the [cosmetic and toiletry bag family](/products/category/cosmetic-toiletry-bags) — including [cosmetic pouches](/products/filter?product=cosmetic-pouches), [toiletry bags](/products/filter?product=toiletry-bags) and [travel wash bags](/products/filter?product=travel-wash-bags) — see the [beauty and personal care programme](/use-cases/beauty-care), or send quantities, artwork and target date through the [quote form](/inquiry). The [full FAQ](/faq) covers certifications, shipping and payment terms, and the [drawstring MOQ guide](/blog/wholesale-drawstring-bags-moq-guide) covers the other end of the price spectrum.",
      },
    ],
    faqs: [
      {
        question: "What is the MOQ for custom cosmetic and toiletry bags?",
        answer:
          "MOQ starts at 100 pieces for catalogue models. Hotel amenity and gift-with-purchase programmes mix pouch sizes and colourways within one order to reach it.",
      },
      {
        question: "Which fabrics work best for wash bags?",
        answer:
          "Nylon and microfibre shells with water-resistant PEVA or TPU linings are the standard for wash styles; quilted cotton suits premium retail builds; clear PVC panels suit hotel amenity kits.",
      },
      {
        question: "How do you print a detailed logo on a small panel?",
        answer:
          "Heat transfer reproduces fine multi-colour detail on nylon and microfibre panels; embroidery suits quilted builds; woven labels and branded zipper pulls carry the brand on minimal designs.",
      },
      {
        question: "Can I mix pouch sizes in one order?",
        answer:
          "Yes — hotel and GWP programmes routinely mix flat pouches, makeup organisers and dopp kits within one order, with each size counted towards the same MOQ.",
      },
      {
        question: "How long do sampling and production take?",
        answer:
          "Physical samples take 7–10 days from approved artwork, including the compartment layout and branding placement. Bulk production runs 25–35 days after the pre-production sample is approved.",
      },
    ],
  },
  {
    slug: "wholesale-drawstring-bags-moq-guide",
    title: "Wholesale drawstring bags: sizes, MOQ and custom logo guide",
    metaTitle: "Wholesale Drawstring Bags: MOQ & Custom Logo Guide",
    metaDescription:
      "How to order wholesale drawstring bags: materials, sizes, MOQ from 100 pcs, screen printing vs heat transfer, sampling in 7–10 days and 25–35 day production.",
    excerpt:
      "Materials, sizes, MOQ and branding options for wholesale drawstring bags — the decisions a bulk buyer makes before ordering cinch bags for events, gyms, schools and retail programmes.",
    publishedAt: "2026-12-06",
    updatedAt: "2026-12-06",
    category: "Buying guides",
    readingMinutes: 6,
    image: "/images/ali-nonwoven-drawstring.jpg",
    imageAlt:
      "Wholesale drawstring bags in non-woven and polyester with custom logo printing",
    blocks: [
      {
        type: "p",
        text: "The drawstring bag is the cheapest branded item you can put on a shoulder — and the easiest wholesale order to under-specify. Cinch bags for a trade show, a school fun run and a gym kit drop look identical in a product photo but need different fabric weights, closures and print methods. This guide covers the decisions behind [wholesale drawstring bags](/products/category/drawstring-bags): material, size, MOQ, branding and the order timeline.",
      },
      { type: "h2", text: "Material: match the fabric to the programme" },
      {
        type: "p",
        text: "Four materials cover almost every drawstring programme, and the choice drives both unit cost and perceived quality:",
      },
      {
        type: "table",
        head: ["Material", "Best for", "Notes"],
        rows: [
          [
            "Non-woven PP",
            "Mass giveaways at 500 pcs and up",
            "Lowest cost, laminated or plain, takes screen print and heat transfer cleanly",
          ],
          [
            "Cotton / cotton canvas",
            "Retail merchandise and eco programmes",
            "Natural look, screen printed or blank; premium feel at a mid price",
          ],
          [
            "210D–420D polyester / oxford",
            "Sport and gym kits, outdoor events",
            "Stronger, water-resistant coatings available, handles heavy logos",
          ],
          [
            "Satin / microfibre",
            "Gift packaging and jewellery pouches",
            "Small formats, drawstring ribbon closures",
          ],
        ],
      },
      {
        type: "image",
        src: "/images/ali-nonwoven-drawstring.jpg",
        alt: "Non-woven drawstring backpack with reinforced corner stitching for bulk promotional orders",
        caption:
          "Non-woven drawstring backpacks — the volume format for event and campaign giveaways.",
      },
      { type: "h2", text: "Sizes and construction details that matter" },
      {
        type: "ul",
        items: [
          "Standard backpack format runs 35–45 cm tall — tall enough for A4 collateral and a hoodie, short enough to stay light.",
          "Shoe-bag formats run 35–40 cm long and narrow; gym and club orders usually want a separate shoe compartment or a wet pocket.",
          "Corner reinforcement is the failure point on cheap cinch bags — ask for box-stitched eyelets or metal grommets on orders above 1,000 pcs.",
          "Closure options: single-draw, double-draw (straps double as shoulder cords), zip-top, or cord-lock toggles for gym bags.",
        ],
      },
      { type: "h2", text: "MOQ and pricing drivers" },
      {
        type: "p",
        text: "MOQ for drawstring styles starts at 100 pieces for cotton and standard catalogue models and 500 pieces for printed non-woven runs, with colours mixed within one order to reach the MOQ. Setup cost — screens for each print colour — is the main short-run penalty, so one-colour artwork is the cost-efficient zone under 1,000 pieces.",
      },
      {
        type: "p",
        text: "The cost drivers are the same six that price [custom canvas totes](/blog/custom-canvas-tote-bags-with-logo-guide): fabric weight, size, branding method, number of print colours, finishing extras and order quantity. Send those six with your brief and you get an indicative price within one working day.",
      },
      { type: "h2", text: "Branding: screen print vs heat transfer" },
      {
        type: "p",
        text: "Non-woven and polyester take both methods well. Screen printing wins on bold one- to three-colour logos and stays the cheapest at volume — up to 8 Pantone-matched spot colours. Heat transfer wins on multi-colour or photographic artwork and gradients. Embroidery suits cotton drawstring pouches and premium kits; woven labels and rubber patches cover retail-ready presentation. Artwork is confirmed in writing before sampling, and a print test runs on the actual fabric.",
      },
      { type: "h2", text: "Order timeline: brief to shipment" },
      {
        type: "ul",
        items: [
          "Day 0 — brief received; material options, MOQ and indicative price within one working day.",
          "Day 7–10 — physical sample approved: fabric, size, closure and print placement.",
          "Day 25–35 — bulk production after sample sign-off, with progress photos at cutting, sewing and packing.",
          "Shipping — FOB, CIF or DDP, or to your nominated forwarder; orders can be consolidated into one container.",
        ],
      },
      {
        type: "p",
        text: "Browse the [drawstring bag families](/products/category/drawstring-bags) — including [drawstring backpacks](/products/category/drawstring-backpacks), [cotton drawstring bags](/products/category/cotton-drawstring-bags) and [non-woven drawstring bags](/products/category/non-woven-drawstring-bags) — or send quantity, artwork and target date through the [quote form](/inquiry). The [full FAQ](/faq) covers certifications, shipping and payment terms.",
      },
    ],
    faqs: [
      {
        question: "What is the MOQ for wholesale drawstring bags?",
        answer:
          "MOQ starts at 100 pieces for cotton and standard catalogue models and 500 pieces for printed non-woven styles. Colours can be mixed within one order to reach the MOQ.",
      },
      {
        question: "Which material should I choose for event giveaways?",
        answer:
          "Non-woven PP for mass handouts at the lowest unit cost, 210D–420D polyester for sport and gym kits that need strength, and cotton canvas when the bag should read as retail merchandise rather than a giveaway.",
      },
      {
        question: "Can I print a multi-colour logo on drawstring bags?",
        answer:
          "Yes. Screen printing handles up to 8 Pantone-matched spot colours, and heat transfer covers full-colour or photographic artwork. Both are colour-tested on the actual fabric before bulk production.",
      },
      {
        question: "How fast can I get samples and bulk production?",
        answer:
          "Physical samples take 7–10 days from approved artwork. Bulk production runs 25–35 days after the pre-production sample is approved, with progress photos at cutting, sewing and packing stages.",
      },
    ],
  },
  {
    slug: "custom-canvas-tote-bags-with-logo-guide",
    title: "Custom canvas tote bags with logo: a wholesale buyer's guide",
    metaTitle: "Custom Canvas Tote Bags with Logo: Wholesale Buyer's Guide",
    metaDescription:
      "How to order custom canvas tote bags with your logo: MOQ from 100 pcs, screen printing vs embroidery, artwork specs, 7–10 day sampling and 25–35 day production.",
    excerpt:
      "MOQ, GSM weights, branding methods, artwork files and the sampling-to-shipment timeline — everything a wholesale buyer needs before ordering custom canvas tote bags with a printed or embroidered logo.",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-01",
    category: "Buying guides",
    readingMinutes: 7,
    image: "/images/ali-canvas-tote-custom-logo.jpg",
    imageAlt:
      "Custom canvas tote bags with a printed logo produced in a wholesale manufacturing run",
    blocks: [
      {
        type: "p",
        text: "The canvas tote is the most-ordered custom bag in the promotional and retail trade — and the easiest project to get wrong. Pick the wrong GSM weight and the bag slumps on the shelf; approve artwork at 72 dpi and the logo prints soft; skip a print wash test and the branding fades after three uses. This guide walks through the decisions a wholesale buyer makes when ordering [custom canvas tote bags with a logo](/products/category/canvas-tote-bags), in the order a factory actually asks for them.",
      },
      { type: "h2", text: "Why brands choose canvas tote bags" },
      {
        type: "p",
        text: "Cotton canvas hits the balance buyers keep coming back for: a natural look that reads as sustainable, a print surface that takes screen ink cleanly, and a structure strong enough for daily carry. It is the workhorse format for retail merchandise, conference giveaways and supermarket reuse programmes alike.",
      },
      {
        type: "ul",
        items: [
          "Print quality — the woven surface holds fine lines and up to 8 spot colours in screen printing, unlike the fuzzy edge non-woven gives.",
          "Perceived value — a 12 oz canvas tote feels like retail merchandise, not a giveaway, so brands can resell it or use it as a premium gift.",
          "Reusable lifespan — hundreds of carries per bag, which keeps your logo in public view long after an event ends.",
          "Material options — natural, dyed, GRS-certified recycled cotton blends and custom GSM weaves are all available from our production partners.",
        ],
      },
      {
        type: "image",
        src: "/images/ali-canvas-tote-blank.jpg",
        alt: "Blank natural cotton canvas tote bag with reinforced stitched handles before branding",
        caption:
          "A blank 12 oz canvas tote — the base model most logo programmes start from.",
      },
      { type: "h2", text: "MOQ and wholesale pricing: what moves the unit cost" },
      {
        type: "p",
        text: "MOQ for canvas tote bags starts at 100 pieces, and colours can be mixed within one order to reach it — 50 natural and 50 black counts as one line. Below 500 pieces you are paying for short-run setup, so the unit price is visibly higher; the sweet spot for most promotional programmes sits between 500 and 5,000 pieces.",
      },
      {
        type: "p",
        text: "Six variables drive the quote a factory sends back. When you brief us, state these and you will get an indicative price within one working day:",
      },
      {
        type: "table",
        head: ["Cost driver", "What to specify"],
        rows: [
          ["Fabric weight", "8–12 oz for light retail use, 12–16 oz for heavy daily carry"],
          ["Size and structure", "Flat tote vs gusseted or boxed base; handle length (hand carry vs shoulder)"],
          ["Branding method", "Screen print, embroidery, heat transfer or woven label — see the comparison below"],
          ["Number of print colours", "Each spot colour adds a screen; 1–2 colours is the cost-efficient zone"],
          ["Finishing extras", "Inside pockets, zip or button closure, lining, bottom inserts, hang tags"],
          ["Order quantity", "Setup cost amortises fast from 500 pcs upward"],
        ],
      },
      { type: "h2", text: "Screen printing vs embroidery vs heat transfer" },
      {
        type: "p",
        text: "The branding method decides both the look and a large share of the unit cost. For canvas, the decision usually comes down to artwork style and order size rather than fabric compatibility — canvas accepts all three methods cleanly.",
      },
      {
        type: "table",
        head: ["Method", "Best for", "Colour handling", "Durability"],
        rows: [
          [
            "Screen printing",
            "Bold logos and text on orders from 100 pcs",
            "Up to 8 Pantone-matched spot colours",
            "Excellent — survives repeated washing",
          ],
          [
            "Embroidery",
            "Premium retail totes and small logo marks",
            "Thread colours, no screens needed",
            "Best — outlasts the bag itself",
          ],
          [
            "Heat transfer",
            "Full-colour artwork, gradients and photo prints",
            "Unlimited CMYK from one transfer",
            "Good — flexes with the fabric, may dull after heavy washes",
          ],
        ],
      },
      {
        type: "p",
        text: "Every method is colour-matched to your Pantone references at our partner print lines, and a print colour test runs on the actual fabric before the full [branding stage](/about#capabilities) begins. Woven labels, rubber patches and sublimation are available when a tote needs a different treatment.",
      },
      {
        type: "image",
        src: "/images/capability-printing.jpg",
        alt: "Screen printing station applying a Pantone-matched logo onto canvas tote bags in production",
        caption:
          "Screen printing at an 8-colour partner line — the default branding method for canvas totes.",
      },
      { type: "h2", text: "Artwork requirements: what to send and what to avoid" },
      {
        type: "p",
        text: "Most first-round delays come from artwork, not production. Send these with your brief and sampling starts days earlier:",
      },
      {
        type: "ul",
        items: [
          "Vector files — AI, PDF or EPS with text converted to outlines, at true print size.",
          "High-resolution raster (300 dpi at print size) works for simpler prints; we redraw artwork into print-ready files when needed.",
          "Pantone codes for every colour, instead of screen RGB values that shift between monitors.",
          "Print area marked on a bag outline — a logo that looks small on an A4 mock-up can oversized the front panel of a 38 cm tote.",
        ],
      },
      { type: "h2", text: "From sample to shipment: the production timeline" },
      {
        type: "p",
        text: "A first order of custom canvas totes runs on a predictable schedule. Sampling takes 7–10 days from approved artwork; bulk production takes 25–35 days after the pre-production sample is signed off.",
      },
      {
        type: "ul",
        items: [
          "Day 0 — brief received; material options, MOQ and indicative price back within one working day.",
          "Day 1–3 — quotation confirmed, artwork prepared for print, deposit paid (30% T/T with order).",
          "Day 7–10 — physical sample delivered for approval: fabric, size, print placement and colours.",
          "Day 10 — pre-production sample approved; bulk production starts.",
          "Day 25–35 — production and final QC complete; balance settled and goods shipped FOB, CIF or DDP, or to your nominated forwarder.",
        ],
      },
      {
        type: "image",
        src: "/images/stage-packing.jpg",
        alt: "Finished canvas tote bags being folded and carton-packed for wholesale shipment",
        caption:
          "Packing and container loading — retail-ready or bulk cartons, with barcode labelling on request.",
      },
      { type: "h2", text: "Quality checklist before you approve bulk production" },
      {
        type: "p",
        text: "The pre-production sample is your leverage point — changes are cheap on a sample and expensive on 5,000 finished bags. Before signing off, check:",
      },
      {
        type: "ul",
        items: [
          "Fabric weight matches the quotation — weigh the sample; 12 oz should measure close to 12 oz, not 'close to 10'.",
          "Handle stitching — box-and-cross stitching at the attachment point is what stops handles tearing under load.",
          "Print adhesion and wash fastness — ask for a washed test swatch of your actual print.",
          "Colour against Pantone — check in daylight, not under office lighting.",
          "Dimensions and handle drop measured, not eyeballed, against the spec sheet.",
          "Carton markings, poly-bagging and any retail-ready labelling agreed before packing starts.",
        ],
      },
      {
        type: "p",
        text: "On bulk orders we send progress photos at cutting, sewing and packing stages, so issues surface while they are still fixable. Third-party inspections (SGS, TÜV or your own inspector) are welcome before shipment.",
      },
      {
        type: "p",
        text: "Ready to brief your first order? Browse the [canvas tote bags](/products/category/canvas-tote-bags) and [tote bag families](/products/category/tote-bags), check the [full FAQ](/faq) for certification, shipping and payment terms, or send your quantity, artwork and target date through the [quote form](/inquiry) — we reply with material options and an indicative price within one working day.",
      },
    ],
    faqs: [
      {
        question: "What is the MOQ for custom canvas tote bags with a logo?",
        answer:
          "MOQ starts at 100 pieces for canvas totes, and colours can be mixed within one order to reach it. Short runs below 500 pieces carry a higher unit price because setup costs amortise over fewer units.",
      },
      {
        question: "How much does a printed canvas tote bag cost?",
        answer:
          "The unit price depends on fabric weight, size, branding method, number of print colours, finishing extras and order quantity. Send the six specifications in this guide and we reply with an indicative price within one working day.",
      },
      {
        question: "Which branding method is best for canvas?",
        answer:
          "Screen printing for bold Pantone-matched logos at the best cost, embroidery for a premium retail look on smaller marks, and heat transfer for full-colour or photographic artwork. All three work cleanly on cotton canvas.",
      },
      {
        question: "What artwork files do you need to print my logo?",
        answer:
          "Vector files — AI, PDF or EPS with text converted to outlines — at true print size, plus Pantone codes for each colour. High-resolution 300 dpi images can be used for simpler prints, and we redraw artwork into print-ready files when needed.",
      },
      {
        question: "Can I get a sample before bulk production?",
        answer:
          "Yes. A physical sample of a catalogue style takes 7–10 days from approved artwork. You approve the pre-production sample before mass production begins, and progress photos are sent at cutting, sewing and packing stages.",
      },
    ],
  },
];

export const blogPostBySlug: Record<string, BlogPost> = Object.fromEntries(
  blogPosts.map((post) => [post.slug, post]),
);

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Anchor id for a heading block — stable, lowercase, hyphenated. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
