import Image from "next/image";
import Link from "next/link";
import {
  certifications,
  equipment,
  faqs,
  productionStages,
  site,
} from "@/lib/site";
import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "OEM Bags Factory is a Yiwu-based bag sourcing and branding partner, supplying ready-made canvas, non-woven, paper and insulated bags wholesale and finishing them with customer logos for brands, promotional campaigns and retailers.",
  path: "/about",
});

const sourcingSteps = [
  {
    title: "Brief",
    body: "Send a reference image, a spec or a category and a budget. We reply with material options, MOQ and an indicative price.",
  },
  {
    title: "Match",
    body: "We shortlist catalogue models against your brief, or put your own design into development with a production partner.",
  },
  {
    title: "Sample",
    body: "A physical sample follows within 7–10 days, with size, colour and artwork confirmed in writing before you approve it.",
  },
  {
    title: "Brand",
    body: "Screen printing, embroidery, heat transfer, woven labels, rubber patches or sublimation are applied to the approved sample.",
  },
  {
    title: "Bulk",
    body: "Your order runs at the partner mill assigned to it, with progress photos at cutting, sewing and packing stages.",
  },
  {
    title: "Ship",
    body: "We arrange air, sea or express freight, provide full packing lists and stay on hand for any after-sales adjustments.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={`A bag sourcing partner that answers its own emails`}
        lead={`${site.legalName} sources ready-made bags from vetted production partners in ${site.sourcingBase}, supplies them wholesale, and finishes them with your own logo. One contact, written confirmations, and no guesswork about where the bag came from.`}
        image="/images/hero-factory.jpg"
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="section-title">Why buyers stay with us</h2>
            <p className="section-lead mt-4">
              In this industry the usual problems are slow replies, samples that
              do not match the bulk production, and quality that drifts on the
              third order. We built our sourcing model around removing those
              three problems specifically.
            </p>
            <div className="mt-8 space-y-5">
              {[
                {
                  title: "One team from quote to shipment",
                  body: "Your contact is a product manager who tracks the order with the mill that runs it. No handoffs to a separate export department that has never seen your bag.",
                },
                {
                  title: "Samples that match production",
                  body: "The pre-production sample is checked against the approved artwork and spec, and the same pattern and settings carry into mass production.",
                },
                {
                  title: "Written confirmation at every stage",
                  body: "Artwork proof, colour reference, packing list and inspection report all arrive in writing before you are asked to pay the balance.",
                },
              ].map((item) => (
                <div key={item.title} className="border-l-2 border-brand pl-5">
                  <h3 className="text-base font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="section-title">How an order runs</h2>
            <ol className="mt-8 space-y-0">
              {sourcingSteps.map((item, index) => (
                <li
                  key={item.title}
                  className="flex gap-5 border-t border-line py-5 last:border-b"
                >
                  <span className="w-14 shrink-0 text-sm font-bold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    <strong className="font-semibold text-ink">{item.title}. </strong>
                    {item.body}
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-xl border border-line bg-surface-alt p-6">
              <p className="text-sm font-semibold text-ink">Where we are</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {site.address}
              </p>
              <p className="mt-2 text-sm text-muted">
                Around 1.5 hours from Hangzhou Xiaoshan International Airport,
                with Yiwu airport nearby for domestic connections.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Supply capabilities */}
      <section id="capabilities" className="section scroll-mt-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Supply capabilities</p>
            <h2 className="section-title mt-3">
              One partner across the whole bag programme
            </h2>
            <p className="section-lead mt-4">
              Material selection, production, branding, assembly and packing
              are coordinated by our own team across a vetted production network
              in {site.sourcingBase}. You brief us once; we handle the rest and
              stay accountable for the finished bag.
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

      {/* Equipment + compliance */}
      <section className="section bg-surface-alt">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-eyebrow">Capacity</p>
            <h2 className="section-title mt-3">Partner capacity we can book</h2>
            <p className="section-lead mt-4">
              We place orders with specialist partner mills and decoration
              houses. The table below is the capacity we can commit to for your
              programme — we reserve it against your order rather than selling
              it on.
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
                    <tr key={row.item} className="border-b border-line last:border-b-0">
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
              Our partner mills and decoration houses hold current third-party
              audits, and we can supply the reports directly to your compliance
              team before you place a first order.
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
            <Link href="/contact" className="btn btn-primary mt-8">
              Ask for our audit reports
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-surface-alt">
        <div className="container-page max-w-4xl">
          <p className="section-eyebrow">FAQ</p>
          <h2 className="section-title mt-3">Questions buyers ask us most</h2>
          <dl className="mt-9 space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-line bg-white p-6"
              >
                <dt className="text-base font-semibold text-ink">
                  {faq.question}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
          <Link href="/inquiry" className="btn btn-primary mt-10">
            Ask us something else
          </Link>
        </div>
      </section>
    </>
  );
}
