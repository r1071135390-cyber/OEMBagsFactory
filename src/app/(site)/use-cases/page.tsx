import Link from "next/link";
import {
  BUSINESS_MODELS,
  PROCUREMENT_MODELS,
  USE_CASES,
} from "@/lib/taxonomy";
import { PRODUCT_MAIN_CATEGORIES } from "@/lib/product-taxonomy";
import { getAllProducts } from "@/lib/data/products";
import { breadcrumbList, collectionPage, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { MarketCard } from "@/components/market-card";
import { PageHero } from "@/components/page-hero";

export const metadata = pageMetadata({
  title: "Markets we supply for",
  description:
    "The 17 bag markets we supply — promotional, events, private label, retail, food delivery, beauty, travel and more — plus the 5 business models and 5 procurement models behind every order.",
  path: "/use-cases",
  keywords: [
    "bag markets",
    "bag suppliers by market",
    "wholesale bag supplier China",
    "bag sourcing partner",
    "custom bag supplier",
  ],
});

export default async function UseCasesPage() {
  const rows = await getAllProducts();

  const counts: Record<string, number> = {};
  for (const useCase of USE_CASES) {
    counts[useCase.slug] = rows.filter((product) =>
      Array.isArray(product.use_cases)
        ? (product.use_cases as string[]).includes(useCase.slug)
        : false,
    ).length;
  }

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Markets", path: "/use-cases" },
        ])}
      />
      <JsonLd
        data={collectionPage(
          "Bag markets we supply for",
          "The 17 bag markets we supply, from promotional products and events to private label, food delivery and travel retail.",
          "/use-cases",
          USE_CASES.map((useCase) => ({
            name: useCase.title,
            path: `/use-cases/${useCase.slug}`,
          })),
        )}
      />

      <PageHero
        eyebrow="Markets"
        title="The bags we supply, by the market they are bought for"
        lead="A tote bag for a trade show, a delivery backpack for a courier fleet and a branded gift pouch for a cosmetics label are three different businesses. Here is how we map them."
        image="/images/industry-ecommerce.jpg"
      />

      {/* How to read this map */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 md:py-14">
          <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">
            Start from the market, not from the bag
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
            Most buyers start by searching for a bag shape — a tote, a
            backpack, a pouch. That is the wrong entry point. The same canvas
            tote is a promotional product for one buyer, a retail shopping bag
            for another and a gift bag for a third, and each of them has its
            own MOQ, its own decoration method, its own packaging and its own
            delivery schedule.
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
            So we organise our catalogue by market first. Pick the market that
            matches what you are actually buying bags for, and the page tells
            you who buys in it, what they prioritise, the commercial terms we
            usually start from, the bag formats that fit, and the questions we
            are asked most. Every market page links to the client industries
            that order in it and to the models already in our catalogue.
          </p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Who buys", detail: "The roles that place the order" },
              { label: "What drives it", detail: "The spec points that decide the order" },
              { label: "Typical terms", detail: "MOQ, lead time, samples, payment" },
              { label: "Formats", detail: "Which bag shapes fit this market" },
            ].map((item) => (
              <li
                key={item.label}
                className="rounded-lg border border-line bg-surface-alt p-4"
              >
                <p className="text-sm font-semibold text-brand">{item.label}</p>
                <p className="mt-1 text-sm text-muted">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Procurement models */}
      <section className="section">
        <div className="container-page">
          <p className="section-eyebrow">Procurement models</p>
          <h2 className="section-title mt-3">
            The five ways buyers actually order bags
          </h2>
          <p className="section-lead mt-4">
            A market tells you who buys. A procurement model tells you how they
            buy — and that is what decides whether you need a price list, a
            sample, a development brief or a delivery deadline. We roll these
            out in the order shown.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROCUREMENT_MODELS.map((model) => (
              <article
                key={model.slug}
                className="flex h-full flex-col rounded-xl border border-line bg-white p-6"
              >
                <p className="section-eyebrow">
                  Model {model.key} · Step {model.rolloutOrder}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-ink">
                  {model.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {model.summary}
                </p>

                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand">
                  What it includes
                </p>
                <ul className="mt-2 space-y-1.5">
                  {model.includes.map((item) => (
                    <li key={item} className="text-sm text-muted">
                      <span aria-hidden="true" className="mr-1.5 text-brand">
                        ·
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand">
                  Best for
                </p>
                <ul className="mt-2 space-y-1.5">
                  {model.bestFor.map((item) => (
                    <li key={item} className="text-sm text-muted">
                      <span aria-hidden="true" className="mr-1.5 text-brand">
                        ·
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Business models */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Business models</p>
          <h2 className="section-title mt-3">
            Behind every order there are only five kinds of business
          </h2>
          <p className="section-lead mt-4">
            Knowing which model you are buying from changes what you should
            ask us for: a price list, a sample, a development brief or a
            delivery deadline.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_MODELS.map((model) => (
              <article
                key={model.slug}
                className="flex h-full flex-col rounded-xl border border-line bg-white p-6"
              >
                <p className="section-eyebrow">Model {model.key}</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">
                  {model.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {model.summary}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {model.drivers.map((driver) => (
                    <li key={driver} className="text-sm text-muted">
                      <span aria-hidden="true" className="mr-1.5 text-brand">
                        ·
                      </span>
                      {driver}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/products?model=${model.slug}`}
                  className="mt-auto pt-5 text-sm font-semibold text-brand hover:text-brand-dark"
                >
                  View products in this model →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The markets */}
      <section className="section">
        <div className="container-page">
          <p className="section-eyebrow">{USE_CASES.length} markets</p>
          <h2 className="section-title mt-3">
            Every market we supply, and who buys from it
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((useCase) => (
              <MarketCard
                key={useCase.slug}
                useCase={useCase}
                productCount={counts[useCase.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Product categories — the second axis */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <p className="section-eyebrow">Bag families</p>
          <h2 className="section-title mt-3">
            Or start from the bag you want to order
          </h2>
          <p className="section-lead mt-4">
            Markets answer why a bag is bought. Bag families answer which bag it
            is. Every product sits in exactly one family and one bag type, so
            the catalogue never shows the same model twice.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCT_MAIN_CATEGORIES.map((family) => (
              <Link
                key={family.slug}
                href={`/products/category/${family.slug}`}
                className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-shadow hover:shadow-lg"
              >
                <h3 className="text-base font-semibold leading-snug text-ink group-hover:text-brand">
                  {family.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {family.description}
                </p>
                <p className="mt-auto pt-4 text-xs font-semibold text-brand">
                  Browse this family →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Cross-axis link */}
      <section className="border-t border-line bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-6 py-10">
          <div className="max-w-2xl">
            <p className="section-eyebrow">By client industry</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-ink">
              Buying as an agency, a retailer, a label or a gift company?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The same market looks different depending on who you are. Open the
              industry that matches your side of the trade.
            </p>
          </div>
          <Link href="/industries" className="btn btn-outline">
            See the 17 client industries
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-soft">
        <div className="container-page py-14 md:py-20">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Tell us the market you are in and we will send a spec sheet
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/90">
            Send a reference bag, a photo or a written brief. We reply with
            materials, structure, MOQ and a price within one working day.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/inquiry"
              className="btn bg-white text-brand hover:bg-white/90"
            >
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
