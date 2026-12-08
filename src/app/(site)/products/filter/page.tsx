import { Suspense } from "react";
import { Catalogue, CatalogueSkeleton } from "@/components/catalogue";
import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/seo";

/** Filtered views are variants of the catalogue page, so they canonicalise to it. */
export const metadata = pageMetadata({
  title: "Product catalogue",
  description:
    "Browse the full bag range — 11 bag families and 65 bag types, from canvas totes and non-woven shoppers to backpacks, cooler bags and paper bags. Ready-made stock styles, custom branding and full private-label sourcing. MOQ from 100 pieces.",
  path: "/products",
});

/**
 * Filtered and paged catalogue (`/products/filter?material=canvas&page=2`).
 * This route has no static file, so it is the one catalogue view that runs
 * in the Worker.
 */
export default function ProductsFilterPage({
  searchParams,
}: PageProps<"/products/filter">) {
  return (
    <>
      <PageHero
        eyebrow="Catalogue"
        title="Ready-made bags, custom branding and sourcing"
        lead="Every bag below is available as a ready-made style with your logo applied, or as a fully developed private-label bag. Start from the bag family and type, then narrow it down by material, use case, client industry, business model and branding method."
      />

      <section className="section">
        <div className="container-page">
          <Suspense fallback={<CatalogueSkeleton />}>
            <Catalogue params={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
