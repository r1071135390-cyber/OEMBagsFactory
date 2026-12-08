import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { curateShowcase, getAllProducts } from "@/lib/data/products";
import { toStringArray } from "@/lib/data/seed-products";
import {
  INDUSTRIES,
  industryBySlug,
  useCaseBySlug,
} from "@/lib/taxonomy";
import {
  breadcrumbList,
  faqPage,
  industryDescription,
  itemList,
  pageMetadata,
} from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { MarketCard } from "@/components/market-card";
import { ProductCard } from "@/components/product-card";
import { PageHero } from "@/components/page-hero";

export async function generateStaticParams() {
  return INDUSTRIES.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/industries/[slug]">) {
  const { slug } = await params;
  const industry = industryBySlug[slug];
  if (!industry) return { title: "Industry not found" };

  const title = `Custom bags for ${industry.title.toLowerCase()} — wholesale supplier`;
  const description = industryDescription({
    title: industry.title,
    moq: industry.typicalTerms.moq,
    leadTime: industry.typicalTerms.leadTime,
  });

  return pageMetadata({
    title,
    description,
    path: `/industries/${industry.slug}`,
    ogTitle: `Custom bags for ${industry.title.toLowerCase()} | OEM Bags Factory`,
  });
}

export default function IndustryPage({ params }: PageProps<"/industries/[slug]">) {
  return (
    <Suspense fallback={<IndustrySkeleton />}>
      <IndustryDetail params={params} />
    </Suspense>
  );
}

async function IndustryDetail({
  params,
}: {
  params: PageProps<"/industries/[slug]">["params"];
}) {
  const { slug } = await params;
  const industry = industryBySlug[slug];
  if (!industry) {
    notFound();
  }

  const rows = await getAllProducts();
  const products = rows.filter((product) =>
    toStringArray(product.industries).includes(industry.slug),
  );
  // The grid shows a curated cross-section of the industry's catalogue; the
  // full set stays reachable through the catalogue filter link below it.
  const showcase = curateShowcase(products, 16);

  const countFor = (target: string) =>
    rows.filter((product) =>
      toStringArray(product.industries).includes(target),
    ).length;

  const index = INDUSTRIES.findIndex((item) => item.slug === industry.slug);
  const relatedIndustries = [
    INDUSTRIES[(index + 1) % INDUSTRIES.length],
    INDUSTRIES[(index + 2) % INDUSTRIES.length],
    INDUSTRIES[(index + 3) % INDUSTRIES.length],
  ];

  const relatedMarkets = industry.relatedMarkets
    .map((marketSlug) => useCaseBySlug[marketSlug])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const termRows = [
    { label: "Typical MOQ", value: industry.typicalTerms.moq },
    { label: "Lead time", value: industry.typicalTerms.leadTime },
    { label: "Sample", value: industry.typicalTerms.sample },
    { label: "Payment", value: industry.typicalTerms.payment },
  ];

  return (
    <>
      <JsonLd data={breadcrumbList([
        { name: "Home", path: "/" },
        { name: "Industries", path: "/industries" },
        { name: industry.title, path: `/industries/${industry.slug}` },
      ])} />
      <JsonLd
        data={faqPage(industry.faqs)}
      />
      <JsonLd
        data={itemList(
          `Bags for the ${industry.title.toLowerCase()} industry`,
          showcase.map((product) => ({
            name: product.name,
            path: `/products/${product.slug}`,
          })),
        )}
      />

      <PageHero
        eyebrow="Client industry"
        title={`${industry.title} bags`}
        lead={`${industry.summary} We supply canvas, non-woven, paper and insulated bags for this industry with your own logo, materials and packaging — MOQ from ${industry.typicalTerms.moq}, ${industry.typicalTerms.leadTime} lead time.`}
      />

      {/* Breadcrumb + key facts strip */}
      <div className="border-b border-line bg-white">
        <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-3 py-4 text-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-muted">
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/industries" className="hover:text-brand">
              Industries
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{industry.title}</span>
          </nav>
          <span className="text-muted">
            {products.length} model{products.length === 1 ? "" : "s"} in the
            catalogue
          </span>
        </div>
      </div>

      {/* Who buys in this industry */}
      <section className="section">
        <div className="container-page">
          <p className="section-eyebrow">Who buys</p>
          <h2 className="section-title mt-3">
            Who orders bags in the {industry.title.toLowerCase()} industry
          </h2>
          <p className="section-lead mt-4">
            Every industry buys for a different reason. These are the roles we
            quote for most often in {industry.title.toLowerCase()}, and what
            they usually need the bag to do.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {industry.whoBuys.map((buyer) => (
              <li
                key={buyer}
                className="rounded-full bg-brand-light px-4 py-2 text-sm font-medium text-brand"
              >
                {buyer}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Products for this industry */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Bags we build</p>
          <h2 className="section-title mt-3">
            {products.length > 0
              ? `${products.length} model${products.length === 1 ? "" : "s"} we already build for ${industry.title.toLowerCase()}`
              : "Made to order for this industry"}
          </h2>

          {products.length > 0 ? (
            <>
              <p className="section-lead mt-4">
                Each model can be adapted to your own size, material and
                branding. Send us the one closest to your brief and we will
                quote the difference.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {showcase.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Link
                href={`/products/filter?industry=${industry.slug}`}
                className="mt-8 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark"
              >
                View all {products.length} {industry.title.toLowerCase()} models
                in the catalogue →
              </Link>
            </>
          ) : (
            <div className="mt-8 rounded-xl border border-line bg-white p-6 md:p-10">
              <p className="text-base leading-relaxed text-muted">
                We do not keep stock models for this industry yet, because most
                projects here start from a specification rather than a
                catalogue item. Send us your brief and our sampling team will
                develop a bag to match it — structure, lining, hardware and
                decoration.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/inquiry" className="btn btn-primary">
                  Start a brief
                </Link>
                <Link href="/products" className="btn btn-outline">
                  Browse ready-made models
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Purchase drivers + terms */}
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-eyebrow">What drives the purchase</p>
            <h2 className="section-title mt-3">
              What {industry.title.toLowerCase()} buyers actually prioritise
            </h2>
            <ul className="mt-7 space-y-3">
              {industry.purchaseDrivers.map((driver) => (
                <li
                  key={driver}
                  className="flex items-start gap-3 rounded-lg border border-line bg-white px-4 py-3.5 text-sm text-muted"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-[11px] font-bold text-brand"
                  >
                    ✓
                  </span>
                  {driver}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="section-eyebrow">Typical terms</p>
            <h2 className="section-title mt-3">How we usually work</h2>
            <dl className="mt-7 divide-y divide-line rounded-xl border border-line bg-white px-5">
              {termRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <dt className="text-sm text-muted">{row.label}</dt>
                  <dd className="text-sm font-semibold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>

            <p className="section-eyebrow mt-10">Common briefs</p>
            <h3 className="mt-2 text-lg font-semibold text-ink">
              What buyers in this industry usually ask for
            </h3>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {industry.searchTerms.map((term) => (
                <li
                  key={term}
                  className="rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted"
                >
                  {term}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">FAQ</p>
          <h2 className="section-title mt-3">
            {industry.title} bag questions, answered
          </h2>
          <div className="mt-10 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {industry.faqs.map((faq) => (
              <div key={faq.question} className="px-6 py-5">
                <h3 className="text-base font-semibold text-ink">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related markets */}
      {relatedMarkets.length > 0 && (
        <section className="section">
          <div className="container-page">
            <p className="section-eyebrow">Related markets</p>
            <h2 className="section-title mt-3">
              The bag markets this industry buys in
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedMarkets.map((item) => (
                <MarketCard
                  key={item.slug}
                  useCase={item}
                  productCount={countFor(item.slug)}
                  compact
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related industries */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Related industries</p>
          <h2 className="section-title mt-3">
            Other client industries we supply
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedIndustries.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/industries/${item.slug}`}
                  className="flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand"
                >
                  <h3 className="text-base font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.summary}
                  </p>
                  <span className="mt-auto pt-4 text-sm font-semibold text-brand">
                    Read the {item.title.toLowerCase()} page →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-soft">
        <div className="container-page py-14 md:py-20">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Get a quote for {industry.title.toLowerCase()} bags
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white">
            Send your quantity, artwork and target date. We reply with a
            material recommendation, MOQ and an FOB price within one working
            day.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/inquiry"
              className="btn bg-white text-brand hover:bg-white/90"
            >
              Request a quote
            </Link>
            <Link href="/use-cases" className="btn btn-ghost-light">
              Browse by market
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function IndustrySkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-64 bg-brand-light" />
      <div className="container-page py-14">
        <div className="h-10 w-2/3 rounded bg-surface-alt" />
        <div className="mt-8 h-64 rounded-xl border border-line bg-surface-alt" />
      </div>
    </div>
  );
}
