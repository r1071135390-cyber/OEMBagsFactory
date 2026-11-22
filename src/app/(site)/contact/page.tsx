import Link from "next/link";
import { site } from "@/lib/site";
import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${site.legalName} for a bag sourcing and branding quotation. Email ${site.email} or reach our sales team on ${site.phone}.`,
  path: "/contact",
});

const channels = [
  {
    label: "Sales enquiries",
    value: site.email,
    href: `mailto:${site.email}`,
    note: "Fastest route to a quotation. We reply within one working day.",
  },
  {
    label: "Phone & WhatsApp",
    value: site.phone,
    href: `tel:${site.phone.replace(/\s/g, "")}`,
    note: site.workingHours,
  },
  {
    label: "Office address",
    value: site.address,
    href: null,
    note: "Visits by appointment — we run tours during production hours.",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to the people who source your bags"
        lead="Send a brief, ask for our audit reports, or arrange a visit. Every enquiry reaches a product manager directly."
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <div className="space-y-3">
              {channels.map((channel) => {
                const content = (
                  <>
                    <p className="text-sm font-semibold uppercase tracking-wider text-muted">
                      {channel.label}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-ink">
                      {channel.value}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {channel.note}
                    </p>
                  </>
                );
                return channel.href ? (
                  <a
                    key={channel.label}
                    href={channel.href}
                    className="block rounded-xl border border-line bg-white p-6 transition-colors hover:border-brand"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={channel.label}
                    className="rounded-xl border border-line bg-white p-6"
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-line bg-surface-alt p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
                Response times
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Quotation</dt>
                  <dd className="font-semibold text-ink">Within 24 hours</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Sample dispatch</dt>
                  <dd className="font-semibold text-ink">7–10 days</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Audit documents</dt>
                  <dd className="font-semibold text-ink">Same day</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-white p-8">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Start a quotation
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              The RFQ form asks for the details we actually need to price a bag
              order — product, quantity, material and branding method.
            </p>
            <Link href="/inquiry" className="btn btn-primary mt-6 w-full">
              Open the RFQ form
            </Link>
            <Link href="/products" className="btn btn-outline mt-3 w-full">
              Browse the catalogue first
            </Link>

            <div className="mt-8 border-t border-line pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-ink">
                Payment terms
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                30% deposit on order confirmation, 70% balance against pre-shipment
                photos, by T/T. Trade Assurance and credit terms are available for
                buyers with an established order history.
              </p>
            </div>

            <div className="mt-6 border-t border-line pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-ink">
                Shipping
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                FOB Ningbo/Shanghai, CIF, DDP or delivery to your nominated
                forwarder. Air freight for samples and express consolidation for
                bulk orders.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
