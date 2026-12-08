import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { curateShowcase, getAllProducts } from "@/lib/data/products";
import { toStringArray } from "@/lib/data/seed-products";
import {
  INDUSTRIES,
  MARKET_FIT_LABELS,
  USE_CASES,
  productCategoryLabel,
  useCaseBySlug,
} from "@/lib/taxonomy";
import {
  breadcrumbList,
  faqPage,
  itemList,
  landingDescription,
  pageMetadata,
} from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { MarketCard } from "@/components/market-card";
import { ProductCard } from "@/components/product-card";
import { PageHero } from "@/components/page-hero";

export async function generateStaticParams() {
  return USE_CASES.map((useCase) => ({ slug: useCase.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/use-cases/[slug]">) {
  const { slug } = await params;
  const useCase = useCaseBySlug[slug];
  if (!useCase) return { title: "Market not found" };

  const title = `Custom bags for ${useCase.title.toLowerCase()} — wholesale supplier`;
  const description = landingDescription({
    title: useCase.title,
    moq: useCase.typicalTerms.moq,
    leadTime: useCase.typicalTerms.leadTime,
  });

  return pageMetadata({
    title,
    description,
    path: `/use-cases/${useCase.slug}`,
    image: useCase.image,
    ogTitle: `Custom bags for ${useCase.title.toLowerCase()} | OEM Bags Factory`,
  });
}

export default function UseCasePage({ params }: PageProps<"/use-cases/[slug]">) {
  return (
    <Suspense fallback={<UseCaseSkeleton />}>
      <UseCaseDetail params={params} />
    </Suspense>
  );
}

async function UseCaseDetail({
  params,
}: {
  params: PageProps<"/use-cases/[slug]">["params"];
}) {
  const { slug } = await params;
  const useCase = useCaseBySlug[slug];
  if (!useCase) {
    notFound();
  }

  const rows = await getAllProducts();
  const products = rows.filter((product) =>
    toStringArray(product.use_cases).includes(useCase.slug),
  );
  // The grid shows a curated cross-section of the market's catalogue; the
  // full set stays reachable through the catalogue filter link below it.
  const showcase = curateShowcase(products, 16);

  const countFor = (target: string) =>
    rows.filter((product) =>
      toStringArray(product.use_cases).includes(target),
    ).length;

  // The bag-type axis, derived from the models in this market.
  const categoryCounts = new Map<string, number>();
  for (const product of products) {
    const sub = product.subcategory;
    if (!sub) continue;
    categoryCounts.set(sub, (categoryCounts.get(sub) ?? 0) + 1);
  }
  const marketCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => slug);

  const index = USE_CASES.findIndex((item) => item.slug === useCase.slug);
  const related = [
    USE_CASES[(index + 1) % USE_CASES.length],
    USE_CASES[(index + 2) % USE_CASES.length],
    USE_CASES[(index + 3) % USE_CASES.length],
  ];

  // Industries whose landing page points back at this market.
  const relatedIndustries = INDUSTRIES.filter((industry) =>
    industry.relatedMarkets.includes(useCase.slug),
  ).slice(0, 4);

  const termRows = [
    { label: "Typical MOQ", value: useCase.typicalTerms.moq },
    { label: "Lead time", value: useCase.typicalTerms.leadTime },
    { label: "Sample", value: useCase.typicalTerms.sample },
    { label: "Payment", value: useCase.typicalTerms.payment },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Markets", path: "/use-cases" },
          { name: useCase.title, path: `/use-cases/${useCase.slug}` },
        ])}
      />
      <JsonLd data={faqPage(useCase.faqs)} />
      <JsonLd
        data={itemList(
          `Bags for the ${useCase.title.toLowerCase()} market`,
          showcase.map((product) => ({
            name: product.name,
            path: `/products/${product.slug}`,
          })),
        )}
      />

      <PageHero
        eyebrow={`Market ${useCase.number}`}
        title={useCase.title}
        lead={useCase.lead}
        image={useCase.image}
      />

      {/* Breadcrumb + fit strip */}
      <div className="border-b border-line bg-white">
        <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-3 py-4 text-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-muted">
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/use-cases" className="hover:text-brand">
              Markets
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{useCase.title}</span>
          </nav>
          <span className="text-muted">Supply chain fit</span>
          <span className="rounded-full bg-brand-light px-3.5 py-1.5 text-sm font-medium text-brand">
            {MARKET_FIT_LABELS[useCase.fit]}
          </span>
          {useCase.priority && (
            <span className="rounded-full bg-brand px-3.5 py-1.5 text-sm font-medium text-white">
              Priority market
            </span>
          )}
          <span className="text-muted">
            {products.length} model{products.length === 1 ? "" : "s"} in the
            catalogue
          </span>
        </div>
      </div>

      {/* Who buys */}
      <section className="section">
        <div className="container-page">
          <p className="section-eyebrow">Who buys</p>
          <h2 className="section-title mt-3">
            The buyers in this market
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {useCase.whoBuys.map((buyer) => (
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

      {/* Typical products */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Typical products</p>
          <h2 className="section-title mt-3">
            {products.length > 0
              ? `${products.length} model${products.length === 1 ? "" : "s"} we already build for this market`
              : "Made to order in this market"}
          </h2>

          {products.length > 0 ? (
            <>
              <p className="section-lead mt-4">
                Every model can be adapted to your own size, material and
                branding. Send us the one that is closest and we will quote
                the difference.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {showcase.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Link
                href={`/products/filter?use=${useCase.slug}`}
                className="mt-8 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark"
              >
                View all {products.length} models in the catalogue →
              </Link>
            </>
          ) : (
            <div className="mt-8 rounded-xl border border-line bg-white p-6 md:p-10">
              <p className="text-base leading-relaxed text-muted">
                We do not keep stock models for this market yet, because every
                project here starts from a specification rather than a
                catalogue item. Send us your brief and our sampling team will
                develop a bag to match it — including structure, lining,
                hardware and decoration.
              </p>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { title: "Materials", value: "Canvas, non-woven, coated paper, food-grade film" },
                  { title: "Structure", value: "Custom patterns, pockets, liners and closures" },
                  { title: "Decoration", value: "Screen print, embroidery, heat transfer, sublimation" },
                  { title: "MOQ from", value: useCase.typicalTerms.moq },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-line bg-surface-alt p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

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

      {/* Product-category axis for this market */}
      {marketCategories.length > 0 && (
        <section className="section">
          <div className="container-page">
            <p className="section-eyebrow">Bag types</p>
            <h2 className="section-title mt-3">
              Which bags buyers in this market order
            </h2>
            <p className="section-lead mt-4">
              Every bag below sits in exactly one bag type, so nothing is
              counted twice. Pick the format closest to your brief and we will
              adjust size, material and branding.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {marketCategories.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/products/filter?product=${slug}`}
                    className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    {productCategoryLabel(slug)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Purchase drivers */}
      <section className="section bg-surface-alt">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-eyebrow">What drives the purchase</p>
            <h2 className="section-title mt-3">
              What buyers in this market actually prioritise
            </h2>
            <ul className="mt-7 space-y-3">
              {useCase.purchaseDrivers.map((driver) => (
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

            <p className="section-eyebrow mt-10">How they buy</p>
            <ul className="mt-4 space-y-2.5">
              {useCase.howTheyBuy.map((item) => (
                <li key={item} className="text-sm leading-relaxed text-muted">
                  <span aria-hidden="true" className="mr-1.5 text-brand">
                    ·
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SEO long-tail phrases this page answers for */}
      {useCase.searchTerms.length > 0 && (
        <section className="section">
          <div className="container-page">
            <p className="section-eyebrow">Common briefs</p>
            <h2 className="section-title mt-3">
              What buyers in this market usually ask for
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {useCase.searchTerms.map((term) => (
                <li
                  key={term}
                  className="rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted"
                >
                  {term}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQ */}
      {useCase.faqs.length > 0 && (
        <section className="section bg-surface-alt">
          <div className="container-page">
            <p className="section-eyebrow">FAQ</p>
            <h2 className="section-title mt-3">
              {useCase.title} bag questions, answered
            </h2>
            <div className="mt-10 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
              {useCase.faqs.map((faq) => (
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
      )}

      {/* Client industries that buy in this market */}
      {relatedIndustries.length > 0 && (
        <section className="section">
          <div className="container-page">
            <p className="section-eyebrow">Client industries</p>
            <h2 className="section-title mt-3">
              Who buys bags in this market
            </h2>
            <p className="section-lead mt-4">
              The same market looks different depending on which side of the
              trade you are on. These industries order in this market most
              often.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {relatedIndustries.map((industry) => (
                <li key={industry.slug}>
                  <Link
                    href={`/industries/${industry.slug}`}
                    className="flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand"
                  >
                    <h3 className="text-base font-semibold text-ink">
                      {industry.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                      {industry.summary}
                    </p>
                    <span className="mt-auto pt-4 text-sm font-semibold text-brand">
                      Read the {industry.title.toLowerCase()} page →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-brand-soft">
        <div className="container-page py-14 md:py-20">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Get a quote for {useCase.title.toLowerCase()}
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
            <Link
              href={`/products/filter?use=${useCase.slug}`}
              className="btn btn-ghost-light"
            >
              Filter the catalogue
            </Link>
          </div>
        </div>
      </section>

      {/* Related markets */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Related markets</p>
          <h2 className="section-title mt-3">Buyers in nearby markets</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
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
    </>
  );
}

function UseCaseSkeleton() {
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
