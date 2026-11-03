import Image from "next/image";
import Link from "next/link";
import { industries } from "@/lib/site";
import { PageHero } from "@/components/page-hero";

export const metadata = {
  title: "Industries we serve",
  description:
    "Custom bag manufacturing for fashion brands, e-commerce and retail, promotional and corporate gift programmes, and outdoor and travel brands.",
};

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

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Industries"
        title="We build bags for these four industries"
        lead="Different industries need different things — a retail chain needs barcoded and packed units, a clothing brand needs colour matched across seasons. Tell us your sector and we will tell you what we do best in it."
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
                <Link href="/inquiry" className="btn btn-outline mt-7">
                  Request {item.title.toLowerCase()} quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MOQ & lead time by industry */}
      <section className="section bg-surface-alt">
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
            Need something that is not listed? We also produce promotional bags,
            laptop sleeves, cooler bags and travel gear —{" "}
            <Link href="/products" className="font-semibold text-brand hover:text-brand-dark">
              browse the catalogue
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
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/90">
              Share a reference bag, target quantity and delivery date. We will
              come back with material options, MOQ and an indicative price
              within one working day.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/inquiry" className="btn bg-white text-brand hover:bg-white/90">
              Request a quote
            </Link>
            <Link href="/#capabilities" className="btn btn-ghost-light">
              See our capabilities
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
