import Link from "next/link";
import { breadcrumbList, faqPage, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";

/**
 * Site-wide FAQ — the ten questions every wholesale buyer asks before
 * sending a brief. The numbers (MOQ, sampling, lead time, payment) mirror
 * the facts already published on the market, industry and product pages,
 * so the answer a buyer reads here is the answer they read everywhere.
 */
const SITE_FAQS = [
  {
    question: "What is your minimum order quantity?",
    answer:
      "MOQ starts at 100 pieces for canvas bags and most catalogue models, 500 pieces for printed non-woven and paper bag styles, and 3,000 pieces for food-grade film pouches. Colours can be mixed within one order to reach the MOQ.",
  },
  {
    question: "How long does sampling take?",
    answer:
      "A physical sample of a catalogue style takes 7–10 days from approved artwork. Fully custom developments can take 10–15 days depending on tooling, lining and hardware.",
  },
  {
    question: "How long is the production lead time?",
    answer:
      "Standard production runs 25–35 days after the pre-production sample is approved, depending on order size and complexity. We confirm the exact schedule in the quotation.",
  },
  {
    question: "Can you print or embroider my logo?",
    answer:
      "Yes. Screen printing, embroidery, heat transfer, woven labels, rubber patches and sublimation are all available, colour-matched to your Pantone references.",
  },
  {
    question: "What artwork format do you need?",
    answer:
      "Vector files work best — AI, PDF or EPS with text converted to outlines. High-resolution images (300 dpi) can be used for simpler prints, and our team redraws artwork into print-ready files when needed.",
  },
  {
    question: "Can I get a sample before bulk production?",
    answer:
      "Yes, we always sample first. You approve a pre-production sample before mass production begins, and photo updates are sent at the cutting, sewing and packing stages.",
  },
  {
    question: "Can you make bags in custom sizes and materials?",
    answer:
      "Yes. Every catalogue model can be resized or re-made in different materials — cotton canvas, recycled PET, non-woven PP, coated kraft paper or food-grade film — with custom GSM, lining, pockets and closures.",
  },
  {
    question: "Do you have certifications or test reports?",
    answer:
      "Our production partners can provide ISO 9001 quality management, GRS recycled-content certification and REACH / California Prop 65 test documentation on request. Third-party inspections before shipment can also be arranged.",
  },
  {
    question: "How do you ship, and can you deliver to my door?",
    answer:
      "We ship by express, air or sea under FOB, CIF or DDP terms, or to your nominated freight forwarder. Multiple orders can be consolidated into one container to reduce freight cost.",
  },
  {
    question: "What are your payment terms?",
    answer:
      "30% deposit with order confirmation and 70% balance before shipment, by T/T. Trade Assurance and credit terms are available for established buyers.",
  },
];

export const metadata = pageMetadata({
  title: "Frequently asked questions",
  description:
    "MOQ from 100 pcs, 7–10 day sampling, 25–35 day production, custom logo printing and embroidery, FOB/CIF/DDP shipping and 30/70 T/T payment — the ten questions wholesale bag buyers ask most, answered.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" },
        ])}
      />
      <JsonLd data={faqPage(SITE_FAQS)} />

      <PageHero
        eyebrow="FAQ"
        title="Frequently asked questions"
        lead="The ten questions wholesale buyers ask before sending a brief — MOQ, sampling, lead time, branding, artwork, testing, shipping and payment. Anything else, just ask and we will answer within one working day."
      />

      <section className="section">
        <div className="container-page">
          <div className="mx-auto max-w-3xl divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {SITE_FAQS.map((faq, index) => (
              <div key={faq.question} className="px-6 py-5 md:px-8">
                <h2 className="flex items-baseline gap-3 text-base font-semibold text-ink md:text-lg">
                  <span className="shrink-0 text-sm font-bold text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {faq.question}
                </h2>
                <p className="mt-3 pl-8 text-sm leading-relaxed text-muted md:pl-9">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-xl border border-line bg-surface-alt p-6 text-center md:p-8">
            <p className="text-base font-semibold text-ink">
              Have a question that is not on this list?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Send your brief — quantity, artwork and target date — and we
              reply with material options, MOQ and an indicative price within
              one working day.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/inquiry" className="btn btn-primary">
                Get a quote in 24 hours
              </Link>
              <Link href="/products" className="btn btn-outline">
                Browse catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
