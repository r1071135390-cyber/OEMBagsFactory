import type { Metadata } from "next";
import { siteUrl } from "@/lib/env";
import { site } from "@/lib/site";

/**
 * Structured-data helpers for the public marketing pages.
 *
 * The markets and industries pages are search landing pages, so every one of
 * them ships a BreadcrumbList, a CollectionPage/ItemList and an FAQPage.
 * Keeping the builders here means the shape stays identical across all of
 * them and the absolute URLs always match `metadataBase`.
 */

export function absoluteUrl(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Default social card image — the homepage banner, which carries the brand
 * line and the product range in one frame.
 */
export const ogImage = "/banner.jpg";

/**
 * Per-page `<head>` metadata for the public marketing pages.
 *
 * Next.js replaces `openGraph` as a whole block when a page declares it, so a
 * partial block silently loses `og:type` and `og:site_name` from the root
 * layout. Every page therefore goes through this helper and emits a complete
 * Open Graph card: canonical URL, absolute `og:url` and a shareable image.
 *
 * `path` must be the query-free path — `/products` rather than
 * `/products?industry=retail` — so filtered catalogue URLs collapse onto a
 * single canonical page instead of competing with each other.
 */
export function pageMetadata(options: {
  /** Short page title. Omit on the homepage to keep the site default. */
  title?: string;
  description: string;
  path: string;
  /** Absolute path of the share image. Defaults to the homepage banner. */
  image?: string;
  keywords?: string[];
  /** Social card title. Defaults to the page title plus the brand name. */
  ogTitle?: string;
}): Metadata {
  const { title, description, path, image = ogImage, keywords, ogTitle } = options;
  const socialTitle =
    ogTitle ?? (title ? `${title} | ${site.name}` : `${site.name} — ${site.tagline}`);

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: socialTitle,
      description,
      url: path,
      images: [{ url: image, alt: socialTitle }],
    },
  };
}

export function breadcrumbList(
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqPage(
  faqs: { question: string; answer: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function itemList(
  name: string,
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function collectionPage(
  name: string,
  description: string,
  path: string,
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: {
      "@type": "WebSite",
      name: site.name,
      url: siteUrl,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
      })),
    },
  };
}

/**
 * Meta description for the market / industry landing pages.
 *
 * These pages target a narrow keyword, so the description leads with that
 * keyword and follows with the two facts a buyer filters on — MOQ and lead
 * time — instead of repeating the on-page lead paragraph. Titles such as
 * "Reusable & eco shopping bags" already end in the word "bags", so it is
 * dropped before the phrase is reused.
 */
export function landingDescription(options: {
  title: string;
  moq: string;
  leadTime: string;
}): string {
  const title = options.title.replace(/\s+bags$/i, "").toLowerCase();
  return `Ready-made and custom-branded ${title} sourced in China. MOQ ${options.moq}, ${options.leadTime} lead time, private label with your own logo.`;
}

export function productJsonLd(product: {
  name: string;
  slug: string;
  summary: string;
  description: string;
  imageUrl: string;
  category: string;
  subCategory?: string;
  moq: number;
  leadTimeDays: number;
  unitPrice: number | null;
  currency: string;
}): Record<string, unknown> {
  const offer: Record<string, unknown> = {
    "@type": "Offer",
    availability: "https://schema.org/InStock",
    priceCurrency: product.currency,
    eligibleQuantity: {
      "@type": "QuantitativeValue",
      minValue: product.moq,
      unitText: "pieces",
    },
    deliveryLeadTime: {
      "@type": "QuantitativeValue",
      minValue: product.leadTimeDays,
      maxValue: product.leadTimeDays,
      unitCode: "DAY",
    },
    seller: { "@type": "Organization", name: site.legalName },
  };

  if (product.unitPrice !== null) {
    offer.price = product.unitPrice;
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.summary,
    image: [absoluteUrl(product.imageUrl)],
    category: product.subCategory
      ? `${product.category} > ${product.subCategory}`
      : product.category,
    url: absoluteUrl(`/products/${product.slug}`),
    brand: { "@type": "Brand", name: site.name },
    offers: offer,
  };
}

export function organization(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalName,
    alternateName: site.name,
    url: siteUrl,
    email: site.email,
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      addressCountry: "CN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: site.email,
      telephone: site.phone,
      availableLanguage: ["English", "Chinese"],
    },
  };
}
