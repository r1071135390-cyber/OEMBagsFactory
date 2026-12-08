import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/data/products";
import { toStringArray } from "@/lib/data/seed-products";
import { industries } from "@/lib/site";
import { INDUSTRIES } from "@/lib/taxonomy";
import { breadcrumbList, collectionPage, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";

export const metadata = pageMetadata({
  title: "Client industries we serve",
  description:
    "Custom and wholesale bags for advertising agencies, corporate procurement, event organisers, fashion brands, retailers, beauty labels, gift companies and more — 17 client industries across 17 bag markets.",
  path: "/industries",
});

const engagement = [
  {
    title: "Fashion & apparel",
    moq: "100 pcs",
    lead: "25–30 days",
  },
  {
    title: "E-commerce & retail",
    moq: "200 pcs",
    lead: "25–35 days",
  },
  {
    title: "Promotional & corporate gifts",
    moq: "100 pcs",
    lead: "20–30 days",
  },
  {
    title: "Outdoor & travel",
    moq: "300 pcs",
    lead: "30–35 days",
  },
];

export default async function IndustriesPage() {
  const rows = await getAllProducts();

  const counts = new Map<string, number>();
  for (const industry of INDUSTRIES) {
    counts.set(
      industry.slug,
      rows.filter((product) =>
        toStringArray(product.industries).includes(industry.slug),
      ).length,
    );
  }

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries" },
        ])}
      />
      <JsonLd
        data={collectionPage(
          "Client industries we serve",
          "The 17 client industries we supply custom and wholesale bags for.",
          "/industries",
          INDUSTRIES.map((industry) => ({
            name: industry.title,
            path: `/industries/${industry.slug}`,
          })),
        )}
      />

      <PageHero
        eyebrow="Client industries"
        title="Who buys bags from us, and what each one needs"
        lead="The same canvas tote is a giveaway for an agency, a stock line for a gift shop and a private-label product for a fashion label. Tell us which side you buy from and we will show you the bags, materials and terms that fit."
        image="/images/industry-fashion.jpg"
      />

      {/* Industry blocks — image left, text right */}
      <section className="section">
        <div className="container-page space-y-16">
          {industries.map((item, index) => (
            <div
              key={item.title}
              className={`grid items-center gap-10 md:grid-cols-2 ${
                index % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface-alt">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="section-eyebrow">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="section-title mt-2">{item.title}</h2>
                <p className="section-lead mt-3">{item.summary}</p>
                <ul className="mt-5 space-y-2.5">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand"
                      >
                        ✓
                      </span>
                      <span className="text-ink">{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={`/industries/${item.slug}`} className="btn btn-outline">
                    {item.title} guide
                  </Link>
                  <Link href="/inquiry" className="btn btn-primary">
                    Request {item.title.toLowerCase()} quote
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* All client industries — the taxonomy axis */}
      <section className="section bg-surface-alt">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Client industries</p>
            <h2 className="section-title mt-3">
              {INDUSTRIES.length} industries we supply
            </h2>
            <p className="section-lead mt-4">
              Every industry buys for a different reason — an agency buys on
              deadline, a retailer buys on unit price, a label buys on quality.
              Open an industry to see the catalogue filtered to it.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {INDUSTRIES.map((industry) => {
              const count = counts.get(industry.slug) ?? 0;
              return (
                <article
                  key={industry.slug}
                  className="flex flex-col rounded-xl border border-line bg-white transition-colors hover:border-brand"
                >
                  <div className="flex items-start justify-between gap-3 p-5 pb-0">
                    <h3 className="text-base font-semibold text-ink">
                      <Link
                        href={`/industries/${industry.slug}`}
                        className="hover:text-brand"
                      >
                        {industry.title}
                      </Link>
                    </h3>
                    <span className="shrink-0 rounded-full bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2.5 px-5 text-sm leading-relaxed text-muted">
                    {industry.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4 px-5 pb-5 pt-0 text-sm">
                    <Link
                      href={`/industries/${industry.slug}`}
                      className="font-semibold text-brand hover:text-brand-dark"
                    >
                      Industry guide →
                    </Link>
                    <Link
                      href={`/products/filter?industry=${industry.slug}`}
                      className="text-muted hover:text-brand"
                    >
                      {count} product{count === 1 ? "" : "s"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* MOQ & lead time by industry */}
      <section className="section">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Typical terms</p>
            <h2 className="section-title mt-3">MOQ and lead time by sector</h2>
            <p className="section-lead mt-4">
              These are the numbers most orders in each sector start from. Mixed
              colours count towards the MOQ, and the balance is due against the
              pre-shipment photo.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-xl border border-line bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-alt text-left">
                  <th className="px-5 py-3 font-semibold text-ink">Industry</th>
                  <th className="px-5 py-3 font-semibold text-ink">MOQ</th>
                  <th className="px-5 py-3 font-semibold text-ink">Lead time</th>
                </tr>
              </thead>
              <tbody>
                {engagement.map((row) => (
                  <tr key={row.title} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 font-medium text-ink">{row.title}</td>
                    <td className="px-5 py-3.5 text-muted">{row.moq}</td>
                    <td className="px-5 py-3.5 text-muted">{row.lead}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-5 text-sm text-muted">
            Need something that is not listed? We also produce canvas totes,
            non-woven shoppers, kraft paper carry bags, food pouches and
            insulated delivery bags —{" "}
            <Link
              href="/use-cases"
              className="font-semibold text-brand hover:text-brand-dark"
            >
              browse by market
            </Link>{" "}
            or send us a brief directly.
          </p>
        </div>
      </section>

      <section className="bg-brand-soft">
        <div className="container-page flex flex-col items-start justify-between gap-7 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Tell us your industry
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white">
              Share a reference bag, target quantity and delivery date. We will
              come back with material options, MOQ and an indicative price
              within one working day.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/inquiry"
              className="btn bg-white text-brand hover:bg-white/90"
            >
              Request a quote
            </Link>
            <Link href="/about#capabilities" className="btn btn-ghost-light">
              See our capabilities
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
