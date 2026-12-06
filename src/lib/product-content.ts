import { toStringArray } from "@/lib/data/seed-products";
import { site } from "@/lib/site";
import { productSubCategoryLabel } from "@/lib/product-taxonomy";
import {
  brandingMethodsOf,
  brandingMethodBySlug,
  useCaseBySlug,
} from "@/lib/taxonomy";
import type { Product } from "@/types/database";

/**
 * Per-product buying-guide content, composed from the structured fields the
 * catalogue already carries (materials, sizes, customizations, use_cases,
 * MOQ, lead time) plus the ordering facts published site-wide (sampling in
 * 7–10 days, 30/70 T/T, FOB/CIF/DDP, third-party inspections).
 *
 * Every sentence is derived from data or from facts already stated on the
 * FAQ and market pages — no functional claims (waterproof ratings, thermal
 * hours) are invented here, so what a buyer reads on a product page matches
 * what they read everywhere else.
 *
 * The generators run at render time over all 737 catalogue rows, so every
 * product page ships the same section set: features, applications, sourcing
 * terms and a wholesale FAQ (also emitted as FAQPage structured data).
 */

export type ProductFeature = string;

export type ProductApplication = {
  title: string;
  sentence: string;
  href: string;
};

export type SourcingRow = { label: string; value: string };

export type ProductFaq = { question: string; answer: string };

/** Branding method titles derived from the product's customizations data. */
export function brandingTitlesOf(product: Product): string[] {
  return brandingMethodsOf(toStringArray(product.customizations))
    .filter((slug) => slug !== "other")
    .map((slug) => brandingMethodBySlug[slug]?.title ?? slug);
}

/**
 * The second description paragraph: how an order runs, from written spec to
 * shipment. Complements the catalogue copy (structure + use cases + custom
 * options + MOQ/lead time) without repeating it.
 */
export function productOrderingNote(): string {
  return `Ordering this model runs like every product in our catalogue: confirm the specification in writing, approve a physical sample, add your branding, and ship. Progress photos are sent at the cutting, sewing and packing stages, third-party inspections are welcome before shipment, and our team stays on one message thread from quotation to delivery.`;
}

/**
 * 4–6 feature bullets built only from facts the product row carries.
 */
export function productFeatureBullets(product: Product): ProductFeature[] {
  const materials = toStringArray(product.materials);
  const sizes = toStringArray(product.sizes);
  const methods = brandingTitlesOf(product);

  const bullets: ProductFeature[] = [];

  if (materials.length > 0) {
    bullets.push(`Constructed in ${materials[0].toLowerCase()}`);
  }
  if (sizes.length > 0) {
    bullets.push(
      sizes.length === 1
        ? `Made in one proven size (${sizes[0]})`
        : `Available in ${sizes.length} size options, from ${sizes[0]} onwards`,
    );
  }
  if (methods.length > 0) {
    bullets.push(
      `Branding through ${methods
        .slice(0, 3)
        .map((title) => title.toLowerCase())
        .join(", ")}, colour-matched to your Pantone references`,
    );
  }
  if (product.moq > 0) {
    bullets.push(
      `Order from ${product.moq.toLocaleString("en-US")} pieces — colours can be mixed within one order to reach the MOQ`,
    );
  }
  if (product.lead_time_days > 0) {
    bullets.push(
      `${product.lead_time_days}-day standard production after the pre-production sample is approved`,
    );
  }
  bullets.push(
    "Sample approval before bulk, photo updates at three production stages and pre-shipment inspection",
  );

  return bullets.slice(0, 6);
}

/**
 * 2–4 real application scenarios from the product's use-case tags, each
 * naming the buyer type the market page already profiles.
 */
export function productApplications(
  product: Product,
): ProductApplication[] {
  const buyers = toStringArray(product.use_cases)
    .map((slug) => useCaseBySlug[slug])
    .filter((useCase) => useCase !== undefined)
    .slice(0, 4);

  return buyers.map((useCase) => {
    const who = useCase.whoBuys
      .slice(0, 2)
      .map((buyer) => buyer.toLowerCase())
      .join(" and ");
    return {
      title: useCase.title,
      sentence: `Typically ordered by ${who} for ${useCase.title
        .toLowerCase()
        .replace(/ bags$/, "")} programmes.`,
      href: `/use-cases/${useCase.slug}`,
    };
  });
}

/**
 * The procurement facts a wholesale buyer checks before sending a brief.
 * Per-product values (MOQ, lead time) come from the row; the rest are the
 * site-wide ordering terms already published on the FAQ page.
 */
export function productSourcingRows(product: Product): SourcingRow[] {
  const methods = brandingTitlesOf(product);

  return [
    {
      label: "MOQ",
      value: `${product.moq.toLocaleString("en-US")} pcs per style, colours can be mixed`,
    },
    {
      label: "Sampling",
      value: "7–10 days from approved artwork, physical sample",
    },
    {
      label: "Production",
      value:
        product.lead_time_days > 0
          ? `${product.lead_time_days} days after sample approval`
          : "Confirmed in the quotation",
    },
    {
      label: "Branding",
      value:
        methods.length > 0
          ? `${methods.join(", ")} — Pantone-matched, confirmed in writing`
          : "Logo printing and colour matching — confirmed in writing",
    },
    {
      label: "Packing",
      value: "Poly-bagging and carton packing; retail-ready packaging on request",
    },
    { label: "Payment", value: "30% deposit, 70% balance by T/T" },
    { label: "Shipping", value: "FOB, CIF or DDP, or to your forwarder" },
  ];
}

/**
 * The wholesale questions a buyer asks about this exact model. Answers reuse
 * the product's own numbers plus the site-wide ordering facts.
 */
export function productWholesaleFaqs(product: Product): ProductFaq[] {
  const name = product.name;
  const methods = brandingTitlesOf(product);
  const methodPhrase =
    methods.length > 0 ? methods.join(", ").toLowerCase() : "logo printing";

  return [
    {
      question: `What is the minimum order for the ${name}?`,
      answer: `MOQ is ${product.moq.toLocaleString(
        "en-US",
      )} pieces, and colours can be mixed within one order to reach it. Short runs carry a higher unit price because setup costs amortise over fewer units.`,
    },
    {
      question: "Can I add my own logo, and how is the colour matched?",
      answer: `Yes. Branding is applied through ${methodPhrase}, colour-matched to your Pantone references. Artwork is confirmed in writing before sampling, and a print test runs on the actual fabric before bulk production.`,
    },
    {
      question: "How long does sampling and production take?",
      answer: `A physical sample takes 7–10 days from approved artwork. Bulk production for this model is ${product.lead_time_days} days after the pre-production sample is approved, with progress photos at cutting, sewing and packing.`,
    },
    {
      question: "Can I get a sample before committing to bulk?",
      answer:
        "Yes — every order is sampled first. You approve the pre-production sample before mass production begins, and third-party inspections are welcome before shipment.",
    },
    {
      question: "What are the payment and shipping terms?",
      answer:
        "Payment is 30% deposit with order confirmation and 70% balance before shipment, by T/T. We ship FOB, CIF or DDP, or to your nominated freight forwarder, and can consolidate orders into one container.",
    },
  ];
}

/**
 * Keyword-consistent lead sentence for the meta description, reusing the
 * facts a buyer filters on (already handled by productMetaDescription).
 */
export function productKeywordLine(product: Product): string {
  const sub = product.subcategory
    ? productSubCategoryLabel(product.subcategory).toLowerCase()
    : "bag";
  const methods = brandingTitlesOf(product);
  const methodPhrase =
    methods.length > 0 ? methods[0].toLowerCase() : "custom logo printing";

  return `A ready-made ${sub} from our ${site.sourcingBase} sourcing base, finished with ${methodPhrase} before export packing.`;
}
