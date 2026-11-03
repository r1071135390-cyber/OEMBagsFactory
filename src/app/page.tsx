import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/data/products";
import { processSteps, productionStages, site } from "@/lib/site";
import { ProductCard } from "@/components/product-card";

const stats = [
  { value: site.founded.toString(), label: "Established" },
  { value: site.employees.toString(), label: "Production staff" },
  { value: site.factoryArea, label: "Factory area" },
  { value: site.monthlyCapacity, label: "Monthly capacity" },
];

const equipment = [
  { item: "Automatic platen cutting machines", count: "6" },
  { item: "CNC cutting systems", count: "3" },
  { item: "Sewing stations", count: "40+" },
  { item: "Screen printing carousel (8 colour)", count: "4" },
  { item: "Computerised embroidery machines", count: "6" },
  { item: "Heat transfer presses", count: "8" },
  { item: "Ultrasonic welding & hot press lines", count: "5" },
  { item: "Pattern-making tables", count: "12" },
];

const certifications = [
  "ISO 9001 quality system",
  "BSCI social compliance audit",
  "GRS recycled material certification",
  "REACH & California Prop 65 compliant",
  "SEDEX / SMETA 4-pillar verified",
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

export default async function HomePage() {
  const featured = await getProducts({ featuredOnly: true, limit: 6 });

  return (
    <>
      {/* Hero — blue background, copy left, image right */}
      <section className="bg-brand-soft">
        <div className="container-page grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/85">
              OEM bag manufacturer since {site.founded}
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-white md:text-5xl">
              Custom bags manufactured
              <br className="hidden sm:block" /> for brands and distributors
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90">
              {site.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/inquiry"
                className="btn bg-white text-brand hover:bg-white/90"
              >
                Get a quote in 24 hours
              </Link>
              <Link href="/products" className="btn btn-ghost-light">
                View catalogue
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-7 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs uppercase tracking-wider text-white/75">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-white">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-2xl">
            <Image
              src="/images/hero-factory.jpg"
              alt="Bag factory floor with sewing stations and finished canvas bags"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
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

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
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

      {/* Capabilities — production stages */}
      <section id="capabilities" className="section scroll-mt-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Capabilities</p>
            <h2 className="section-title mt-3">
              Everything we do, under one roof
            </h2>
            <p className="section-lead mt-4">
              {site.factoryArea} of production floor in Hangzhou with{" "}
              {site.employees} staff and {site.monthlyCapacity} of monthly
              capacity. Material, decoration, assembly and packing are all
              handled internally, so nothing slips between subcontractors.
            </p>
          </div>

          <div className="mt-14 space-y-16">
            {productionStages.map((item, index) => (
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
                  <h3 className="section-title mt-2">{item.title}</h3>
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
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equipment table + compliance */}
      <section className="section bg-surface-alt">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-eyebrow">Equipment</p>
            <h2 className="section-title mt-3">Our production equipment</h2>
            <p className="section-lead mt-4">
              In-house machinery means we control timing, tolerances and
              re-runs — we never wait on an external factory to be free.
            </p>
            <div className="mt-8 overflow-hidden rounded-xl border border-line bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface-alt text-left">
                    <th className="px-5 py-3 font-semibold text-ink">Machine</th>
                    <th className="px-5 py-3 text-right font-semibold text-ink">
                      Units
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {equipment.map((row) => (
                    <tr key={row.item} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 text-muted">{row.item}</td>
                      <td className="px-5 py-3 text-right font-semibold text-ink">
                        {row.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <p className="section-eyebrow">Compliance</p>
            <h2 className="section-title mt-3">Audited and certified</h2>
            <p className="section-lead mt-4">
              We hold current third-party audits and can supply the reports
              directly to your compliance team before you place a first order.
            </p>
            <ul className="mt-8 space-y-3">
              {certifications.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-lg border border-line bg-white px-4 py-3.5 text-sm text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white"
                  >
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/inquiry" className="btn btn-primary mt-8">
              Ask for our audit reports
            </Link>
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
