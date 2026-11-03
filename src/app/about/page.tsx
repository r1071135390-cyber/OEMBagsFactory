import Link from "next/link";
import { faqs, site } from "@/lib/site";
import { PageHero } from "@/components/page-hero";

export const metadata = {
  title: "About us",
  description:
    "OEM Bags Factory is a Hangzhou-based bag manufacturer established in 2009, producing custom totes, backpacks and duffel bags for brands worldwide.",
};

const milestones = [
  { year: "2009", event: "Founded as a 20-person canvas workshop in Hangzhou." },
  { year: "2013", event: "First export client in Europe; capacity reaches 500,000 bags a year." },
  { year: "2017", event: "Screen printing and embroidery brought fully in-house." },
  { year: "2020", event: "RPET recycled fabric programme launched for retail buyers." },
  { year: "2023", event: "BSCI and ISO 9001 certification; second production building opened." },
  { year: "2026", event: "Capacity reaches 60,000 bags a month with 180 staff." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={`A bag factory that answers its own emails`}
        lead={`${site.legalName} has been making custom bags since ${site.founded}. We are a manufacturer, not a trading company — the people who quote your order are the people who run the production floor.`}
        image="/images/hero-factory.jpg"
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="section-title">Why buyers stay with us</h2>
            <p className="section-lead mt-4">
              In this industry the usual problems are slow replies, samples that
              do not match the bulk production, and quality that drifts on the
              third order. We built the factory around removing those three
              problems specifically.
            </p>
            <div className="mt-8 space-y-5">
              {[
                {
                  title: "One team from quote to shipment",
                  body: "Your contact is a product manager who sits with the production floor. No handoffs to a separate export department that has never seen your bag.",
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
            <h2 className="section-title">Milestones</h2>
            <ol className="mt-8 space-y-0">
              {milestones.map((item) => (
                <li
                  key={item.year}
                  className="flex gap-5 border-t border-line py-5 last:border-b"
                >
                  <span className="w-14 shrink-0 text-sm font-bold text-brand">
                    {item.year}
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    {item.event}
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
                90 minutes from Shanghai Pudong airport, 25 minutes from
                Hangzhou Xiaoshan airport.
              </p>
            </div>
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
