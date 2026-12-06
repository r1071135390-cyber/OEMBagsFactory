import Link from "next/link";
import Image from "next/image";
import { getAllProducts } from "@/lib/data/products";
import { processSteps, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { USE_CASES } from "@/lib/taxonomy";
import { MarketCard } from "@/components/market-card";
import { ProductCard } from "@/components/product-card";

/**
 * The hero keeps the original banner composition — ten product tiles along
 * the top, ten along the bottom, and two large shots at the left and right
 * edges (20 + 2) — with the headline on the blank centre panel. Every shot
 * is a real catalogue photo on white, hand-picked from the newest listings;
 * shots with marketplace text or watermarks were left out.
 */
const HERO_TILE_TOP = [
  { src: "/images/ali-canvas-tote-premium.jpg", alt: "Premium cotton canvas tote bag" },
  { src: "/images/ali-backpack-expandable-air.jpg", alt: "Expandable airline backpack" },
  { src: "/images/ali-mesh-beach-bag-rose.jpg", alt: "Rose mesh beach tote bag" },
  { src: "/images/ali-duffel-travel-expandable.jpg", alt: "Expandable travel duffel bag" },
  { src: "/images/ali-cooler-picnic-large-v2.jpg", alt: "Large insulated cooler picnic bag" },
  { src: "/images/ali-cooler-pizza-delivery.jpg", alt: "Insulated pizza delivery bag" },
  { src: "/images/ali-laptop-puffer-macbook.jpg", alt: "Puffer laptop sleeve for MacBook" },
  { src: "/images/ali-nonwoven-laminated.jpg", alt: "Laminated non-woven shopping bag" },
  { src: "/images/ali-mesh-beach-bag-royal-blue.jpg", alt: "Royal blue mesh beach bag" },
  { src: "/images/ali-food-window-kraft.jpg", alt: "Kraft paper food pouch with window" },
];

const HERO_TILE_BOTTOM = [
  { src: "/images/ali-laptop-tote-15-6.jpg", alt: "15.6 inch laptop tote bag" },
  { src: "/images/product-travel-duffel.jpg", alt: "Travel duffel bag" },
  { src: "/images/ali-paper-black-card.jpg", alt: "Black kraft paper shopping bag" },
  { src: "/images/product-canvas-tote.jpg", alt: "Custom canvas tote bag" },
  { src: "/images/ali-paper-solid-colour.jpg", alt: "Solid colour paper gift bag" },
  { src: "/images/ali-backpack-hiking-lightweight.jpg", alt: "Lightweight hiking backpack" },
  { src: "/images/ali-duffel-gym-foldable.jpg", alt: "Foldable gym duffel bag" },
  { src: "/images/ali-mesh-beach-bag-yellow.jpg", alt: "Yellow mesh beach bag" },
  { src: "/images/ali-food-matte-snack.jpg", alt: "Matte snack food pouch" },
  { src: "/images/ali-nonwoven-drawstring.jpg", alt: "Non-woven drawstring backpack" },
];

const HERO_LARGE = [
  { src: "/images/ali-canvas-tote-shopping.jpg", side: "left", alt: "Canvas shopping tote with printed logo" },
  { src: "/images/ali-backpack-travel-waterproof.jpg", side: "right", alt: "Waterproof travel backpack" },
] as const;

const stats = (catalogueSize: number) => [
  { value: catalogueSize.toLocaleString("en-US"), label: "Ready-made models" },
  { value: "100 pcs", label: "MOQ on catalogue styles" },
  { value: "25–35 days", label: "Standard lead time" },
  { value: site.sourcingBase, label: "Sourcing base" },
];

const turnaround = [
  {
    title: "Sampling",
    value: "7–10 days",
    note: "From approved artwork to a physical sample in your hands.",
  },
  {
    title: "Production",
    value: "25–35 days",
    note: "Standard lead time after the pre-production sample is signed off.",
  },
  {
    title: "Photo updates",
    value: "3 stages",
    note: "Cutting, sewing and packing — so you see the order before it ships.",
  },
];

export const metadata = pageMetadata({
  title: "Wholesale Bags & Custom Logo Bags",
  description:
    "Source ready-made wholesale bags from Yiwu, China. Custom logo printing, embroidery, quality inspection and bulk order management for businesses, retailers and promotional buyers.",
  path: "/",
});

/**
 * The twelve products shown under "Products our buyers order most": the
 * long-running best sellers of each family, ordered for a balanced shelf —
 * totes first, then promo and retail packaging, then travel, fitness and
 * lifestyle families.
 */
const BEST_SELLER_SLUGS = [
  "heavy-canvas-tote",
  "custom-logo-canvas-tote",
  "laminated-non-woven-carry-bag",
  "printed-kraft-paper-carry-bag",
  "large-insulated-cooler-picnic-bag",
  "insulated-cooler-backpack",
  "oxford-student-backpack",
  "waterproof-oxford-sports-duffel",
  "canvas-yoga-mat-carry-bag",
  "waterproof-nylon-fitness-duffel",
  "clear-pvc-cosmetic-pouch",
  "large-capacity-mesh-beach-tote",
];

export default async function HomePage() {
  const rows = await getAllProducts();
  const bySlug = new Map(rows.map((product) => [product.slug, product]));
  const featured = BEST_SELLER_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (product) => product !== undefined,
  );

  const marketCounts: Record<string, number> = {};
  for (const useCase of USE_CASES) {
    marketCounts[useCase.slug] = rows.filter((product) =>
      Array.isArray(product.use_cases)
        ? (product.use_cases as string[]).includes(useCase.slug)
        : false,
    ).length;
  }

  return (
    <>
      {/* Hero — the original banner composition rebuilt with real catalogue
          photos: ten tiles top, ten bottom, two large shots at the sides
          (20 + 2), headline on the blank centre panel */}
      <section className="relative isolate aspect-[2/3] overflow-hidden bg-brand-light md:aspect-[12/5]">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(55%_75%_at_50%_50%,rgba(255,255,255,0.92),transparent_72%)]"
        />

        {/* Desktop tiles — 10 top, 10 bottom */}
        <div aria-hidden className="absolute inset-x-0 top-0 hidden grid-cols-10 gap-2 p-2 md:grid">
          {HERO_TILE_TOP.map((image) => (
            <HeroTile key={image.src} src={image.src} alt={image.alt} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 hidden grid-cols-10 gap-2 p-2 md:grid">
          {HERO_TILE_BOTTOM.map((image) => (
            <HeroTile key={image.src} src={image.src} alt={image.alt} />
          ))}
        </div>

        {/* Desktop large shots at the left and right edges. No transform on
            the wrapper — a transformed parent would isolate the multiply
            blend from the banner backdrop. */}
        {HERO_LARGE.map((image) => (
          <div
            key={image.src}
            aria-hidden
            className={`absolute hidden h-[68%] w-[13%] top-[16%] md:block ${
              image.side === "left" ? "left-0" : "right-0"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 13vw"
              // White-background product photo on the light banner: multiply
              // turns the white box transparent so the shot floats like in
              // the original banner artwork.
              className="object-contain mix-blend-multiply"
            />
          </div>
        ))}

        {/* Mobile tiles — 4 top, 4 bottom */}
        <div aria-hidden className="absolute inset-x-0 top-0 grid grid-cols-4 gap-2 p-3 md:hidden">
          {HERO_TILE_TOP.slice(0, 4).map((image) => (
            <HeroTile key={image.src} src={image.src} alt={image.alt} mobile />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 grid grid-cols-4 gap-2 p-3 md:hidden">
          {HERO_TILE_BOTTOM.slice(0, 4).map((image) => (
            <HeroTile key={image.src} src={image.src} alt={image.alt} mobile />
          ))}
        </div>

        <div className="container-page relative flex h-full items-center justify-center py-16 text-center md:py-20">
          <div className="max-w-[92%] md:max-w-[72%]">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-brand md:text-xs lg:text-sm">
              Bags for business, retail &amp; promotion
            </p>
            <h1 className="mt-3 text-2xl font-bold leading-[1.15] tracking-tight text-ink md:text-[1.75rem] lg:text-4xl xl:text-5xl">
              Wholesale bags and custom logo solutions for businesses
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted md:text-[0.95rem] lg:text-base">
              Canvas, non-woven, paper and insulated bags sourced in{" "}
              {site.sourcingBase} and supplied wholesale — with your own logo
              applied, or developed into a new style for promotional campaigns,
              events, private-label brands and retail chains.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/inquiry" className="btn btn-primary">
                Get a quote in 24 hours
              </Link>
              <Link href="/use-cases" className="btn btn-outline">
                Browse by market
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sourcing facts */}
      <section className="border-b border-line bg-surface-alt">
        <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-5 py-8 sm:grid-cols-4">
          {stats(rows.length).map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs uppercase tracking-wider text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1 text-xl font-bold text-ink">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Featured products */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Best sellers</p>
              <h2 className="section-title mt-3">
                Products our buyers order most
              </h2>
            </div>
            <Link href="/products" className="text-sm font-semibold text-brand hover:text-brand-dark">
              View all products →
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by market */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="section-eyebrow">Markets</p>
              <h2 className="section-title mt-3">
                Browse bags by the market they are made for
              </h2>
              <p className="section-lead mt-4">
                A trade show tote, a courier delivery backpack and a branded
                gift pouch are three different businesses. Pick the market you
                buy in and see what we make for it.
              </p>
            </div>
            <Link
              href="/use-cases"
              className="text-sm font-semibold text-brand hover:text-brand-dark"
            >
              See all {USE_CASES.length} markets →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {USE_CASES.map((useCase) => (
              <MarketCard
                key={useCase.slug}
                useCase={useCase}
                productCount={marketCounts[useCase.slug] ?? 0}
                compact
              />
            ))}
          </div>
        </div>
      </section>

      {/* How we work — six steps */}
      <section id="process" className="section bg-surface-alt scroll-mt-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="section-eyebrow">How we work</p>
            <h2 className="section-title mt-3">
              From brief to shipment in six steps
            </h2>
            <p className="section-lead mt-4">
              No black boxes. You know which stage your order is in, who owns it,
              and what happens next — and you get photo evidence at every
              handover.
            </p>
            <Link
              href="/about#capabilities"
              className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark"
            >
              See what we can source →
            </Link>
          </div>

          <ol className="mt-12 space-y-0">
            {processSteps.map((item) => (
              <li
                key={item.step}
                className="grid gap-6 border-t border-line py-10 md:grid-cols-[7rem_1fr_1fr] md:gap-10"
              >
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-2">
                  <span className="text-3xl font-bold tracking-tight text-brand">
                    {item.step}
                  </span>
                  <span className="hidden h-px flex-1 w-10 bg-line md:block" />
                </div>
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {turnaround.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-line bg-white p-6 text-center"
              >
                <p className="text-sm font-semibold uppercase tracking-wider text-muted">
                  {item.title}
                </p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-brand">
                  {item.value}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-soft">
        <div className="container-page flex flex-col items-start justify-between gap-8 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Ready to get a quotation?
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white">
              Send a reference image or a rough idea. We will tell you what it
              takes to make it, and what it costs, before you commit anything.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/inquiry" className="btn bg-white text-brand hover:bg-white/90">
              Request a quote
            </Link>
            <Link href="/products" className="btn btn-ghost-light">
              Browse catalogue
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/** One white product tile of the hero collage. */
function HeroTile({
  src,
  alt,
  mobile = false,
}: {
  src: string;
  alt: string;
  mobile?: boolean;
}) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-line/60">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={mobile ? "25vw" : "(min-width: 768px) 10vw"}
        className="object-contain p-1.5 md:p-2"
      />
    </div>
  );
}
