import { Suspense } from "react";
import { getProducts } from "@/lib/data/products";
import { InquiryForm } from "./inquiry-form";

import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a quote",
  description:
    "Send your bag specification, quantity and delivery date. We reply with material options, MOQ and an indicative price within one working day.",
  path: "/inquiry",
});

type SearchParams = PageProps<"/inquiry">["searchParams"];

export default function InquiryPage({ searchParams }: PageProps<"/inquiry">) {
  return (
    <section className="section">
      <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <p className="section-eyebrow">RFQ</p>
          <h1 className="section-title mt-3">Request a quotation</h1>
          <p className="section-lead mt-4">
            Tell us what you need. The more detail you share — quantity,
            material, branding method and target date — the more accurate our
            first quote will be.
          </p>

          <div className="mt-9">
            <Suspense fallback={<FormSkeleton />}>
              <FormSection searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line bg-surface-alt p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
              What happens next
            </h2>
            <ol className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
              <li>
                <span className="font-semibold text-ink">1. We review it.</span>{" "}
                A product manager checks feasibility, material availability and
                capacity — usually the same day.
              </li>
              <li>
                <span className="font-semibold text-ink">2. You get a quote.</span>{" "}
                Specification, unit price, tooling cost, MOQ and lead time.
              </li>
              <li>
                <span className="font-semibold text-ink">3. Sampling.</span> A
                physical sample in 7–10 days if the quote works for you.
              </li>
              <li>
                <span className="font-semibold text-ink">4. Production.</span>{" "}
                After the sample is approved, mass production starts with photo
                updates at each stage.
              </li>
            </ol>

            <div className="mt-6 border-t border-line pt-5 text-sm">
              <p className="font-semibold text-ink">Prefer to talk?</p>
              <a
                href={`mailto:${site.email}`}
                className="mt-1 block font-medium text-brand hover:text-brand-dark"
              >
                {site.email}
              </a>
              <p className="mt-1 text-muted">{site.phone}</p>
              <p className="mt-1 text-muted">{site.workingHours}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

async function FormSection({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const productSlug = typeof params.product === "string" ? params.product : "";
  const products = await getProducts();

  return (
    <InquiryForm
      defaultProductSlug={productSlug}
      productOptions={products.map((product) => ({
        slug: product.slug,
        name: product.name,
        moq: product.moq,
      }))}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-12 rounded-lg bg-surface-alt" />
        ))}
      </div>
      <div className="h-12 rounded-lg bg-surface-alt" />
      <div className="h-32 rounded-lg bg-surface-alt" />
    </div>
  );
}
