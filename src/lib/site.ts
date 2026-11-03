/**
 * Static site configuration for oembagsfactory.
 * Company copy lives here so it can be replaced by `site_settings` rows later.
 */
export const site = {
  name: "OEM Bags Factory",
  legalName: "OEM Bags Factory Co., Ltd.",
  domain: "oembagsfactory.com",
  tagline: "Custom bag manufacturing for brands and distributors",
  description:
    "OEM bag factory producing custom totes, backpacks, duffel bags, laptop sleeves and cooler bags. Low MOQ, in-house sampling, 25–35 day lead time.",
  email: "info@oembagsfactory.com",
  phone: "+86 138 0000 0000",
  whatsapp: "+86 138 0000 0000",
  address: "No. 88 Industrial Avenue, Xiaoshan District, Hangzhou, Zhejiang, China",
  workingHours: "Mon – Sat, 09:00 – 18:00 (GMT+8)",
  factoryArea: "12,000 m²",
  employees: 180,
  monthlyCapacity: "60,000 pcs",
  founded: 2009,
} as const;

export const navigation = [
  { href: "/products", label: "Products" },
  { href: "/industries", label: "Industries" },
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const productionStages = [
  {
    title: "Material sourcing",
    summary:
      "Canvas, RPET, recycled nylon, non-woven and genuine leather — sourced from audited mills and held in our own stock.",
    points: ["RPET and GRS certified options", "Colour matching from Pantone", "Custom GSM and weave"],
    image: "/images/stage-material.jpg",
  },
  {
    title: "Cutting & sewing",
    summary:
      "Automatic cutting, CNC cutting and 40+ sewing stations running in parallel, with dedicated lines per product family.",
    points: ["Automatic platen cutter", "40 sewing stations", "In-line QC at each station"],
    image: "/images/hero-factory.jpg",
  },
  {
    title: "Branding",
    summary:
      "Screen printing, embroidery, heat transfer, woven labels, rubber patches and sublimation — all under one roof.",
    points: ["Up to 8 spot colours", "3D puff and appliqué", "Pantone colour matched"],
    image: "/images/capability-printing.jpg",
  },
  {
    title: "Assembly & packing",
    summary:
      "Final assembly, folding, poly-bagging, carton packing and container loading handled by our export packing team.",
    points: ["Retail-ready or bulk packing", "Barcode and label service", "Container loading supervision"],
    image: "/images/stage-packing.jpg",
  },
] as const;

export const industries = [
  {
    title: "Fashion & apparel",
    summary:
      "Collection bags for clothing brands — canvas totes, garment carriers and shopping bags that match your seasonal drops.",
    points: ["Colour-matched across seasons", "Hang tags and size labelling", "Low MOQ for capsule runs"],
    image: "/images/industry-fashion.jpg",
  },
  {
    title: "E-commerce & retail",
    summary:
      "Fulfilment-ready bags for online stores and retail chains, packed and barcoded so they go straight to your warehouse.",
    points: ["Retail-ready packaging", "Barcode and labelling service", "Mixed SKUs in one container"],
    image: "/images/industry-ecommerce.jpg",
  },
  {
    title: "Promotional & corporate gifts",
    summary:
      "Branded merchandise programmes for gift suppliers and corporate buyers, from a single promo run to seasonal campaigns.",
    points: ["Embroidery and woven labels", "Multi-colour campaigns", "Short sampling turnaround"],
    image: "/images/industry-promotional.jpg",
  },
  {
    title: "Outdoor & travel",
    summary:
      "Roll-top backpacks, duffels and cooler bags built for outdoor and travel brands, in recycled and weather-resistant fabrics.",
    points: ["RPET and recycled nylon", "Water-resistant finishes", "Reinforced stress points"],
    image: "/images/industry-outdoor.jpg",
  },
] as const;

export const processSteps = [
  {
    step: "01",
    title: "Send your brief",
    description:
      "Share a reference image, target specification or simply a category and budget. We reply with material options, MOQ and an indicative price.",
  },
  {
    step: "02",
    title: "Quotation & sampling",
    description:
      "You receive a detailed quotation with specs, artwork requirements and tooling costs. A physical sample follows within 7–10 days.",
  },
  {
    step: "03",
    title: "Artwork & tooling",
    description:
      "We build your print or embroidery file, confirm placement and approve the pre-production sample before anything goes to mass production.",
  },
  {
    step: "04",
    title: "Mass production",
    description:
      "Your order enters the production line with a dedicated supervisor. Progress photos are sent at cutting, sewing and packing stages.",
  },
  {
    step: "05",
    title: "Quality control",
    description:
      "Final inspection covers stitching strength, print adhesion, colour against the approved sample, dimensions and carton marking.",
  },
  {
    step: "06",
    title: "Shipping & after-sales",
    description:
      "We arrange air, sea or express freight, provide full packing lists and stay on hand for any after-sales adjustments.",
  },
] as const;

export const faqs = [
  {
    question: "What is your minimum order quantity?",
    answer:
      "MOQ starts at 100 pieces for simple tote styles, 200–300 pieces for backpacks and structured bags, and 500 pieces for printed felt sleeves. We can mix colours within one order to hit the MOQ.",
  },
  {
    question: "How long does production take?",
    answer:
      "Standard production is 25–35 days after the pre-production sample is approved, depending on order size and complexity. Sampling itself takes 7–10 days.",
  },
  {
    question: "Can you produce to my own design?",
    answer:
      "Yes. We work from your tech pack, reference images or even a sample bag. Our pattern-making team converts the design into a production-ready pattern.",
  },
  {
    question: "Do you offer custom packaging?",
    answer:
      "Yes — poly-bagging, hang tags, colour boxes, barcode labelling and retail-ready presentation are all available, including your own printed packaging.",
  },
  {
    question: "What payment terms do you accept?",
    answer:
      "30% deposit with order confirmation and 70% balance against the pre-shipment photo, by T/T. Trade Assurance and credit terms are available for established buyers.",
  },
  {
    question: "Can you ship directly to my warehouse?",
    answer:
      "Yes. We ship FOB, CIF, DDP or to your nominated forwarder, and can consolidate multiple orders into one container to reduce your freight cost.",
  },
] as const;
