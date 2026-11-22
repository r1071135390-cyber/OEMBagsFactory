import Link from "next/link";
import { getImageProps } from "next/image";
import { getAllProducts, getProducts } from "@/lib/data/products";
import { processSteps, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { USE_CASES } from "@/lib/taxonomy";
import { MarketCard } from "@/components/market-card";
import { ProductCard } from "@/components/product-card";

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
  description: site.description,
  path: "/",
});

export default async function HomePage() {
  const featured = await getProducts({ featuredOnly: true, limit: 6 });
  const rows = await getAllProducts();

  // Art direction: the desktop banner is 2.4:1 with a blank centre panel for
  // the headline; the mobile banner is 2:3 portrait with the same idea.
  const bannerDesktop = getImageProps({
    src: "/banner-hero.jpg",
    alt: "Custom bag products arranged around a blank centre panel",
    width: 2400,
    height: 1000,
    sizes: "100vw",
  }).props;
  const { srcSet: bannerMobileSrcSet, ...bannerMobileProps } = getImageProps({
    src: "/banner-hero-mobile.jpg",
    alt: "Custom bag products arranged around a blank centre panel",
    width: 1000,
    height: 1500,
    sizes: "100vw",
  }).props;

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
      {/* Hero — product banner with the headline sitting in the blank centre */}
      <section className="relative isolate aspect-[2/3] overflow-hidden bg-brand-light md:aspect-[12/5]">
        <picture className="absolute inset-0 block">
          <source media="(min-width: 768px)" srcSet={bannerDesktop.srcSet} />
          <source media="(max-width: 767px)" srcSet={bannerMobileSrcSet} />
          <img
            {...bannerMobileProps}
            alt="Custom bag products arranged around a blank centre panel"
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </picture>

        <div className="container-page relative flex h-full items-center justify-center py-16 text-center md:py-20">
          <div className="max-w-[92%] md:max-w-[72%]">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-brand md:text-xs lg:text-sm">
              Bags for business, retail &amp; promotion
            </p>
            <h1 className="mt-3 text-2xl font-bold leading-[1.15] tracking-tight text-ink md:text-[1.75rem] lg:text-4xl xl:text-5xl">
              Ready-made bags, custom logo solutions &amp; wholesale sourcing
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
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/90">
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
