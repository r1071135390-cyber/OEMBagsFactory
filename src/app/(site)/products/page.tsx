import { Catalogue } from "@/components/catalogue";
import { CatalogueQueryRedirect } from "@/components/catalogue-query-redirect";
import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Product catalogue",
  description:
    "Browse the full bag range — 11 bag families and 65 bag types, from canvas totes and non-woven shoppers to backpacks, cooler bags and paper bags. Ready-made stock styles, custom branding and full private-label sourcing. MOQ from 100 pieces.",
  path: "/products",
});

/**
 * The unfiltered catalogue. It must not read `searchParams`, so that it is
 * prerendered at build time and served as a static file without running the
 * Worker; filtered and paged views live on `/products/filter`.
 */
export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow="Catalogue"
        title="Ready-made bags, custom branding and sourcing"
        lead="Every bag below is available as a ready-made style with your logo applied, or as a fully developed private-label bag. Start from the bag family and type, then narrow it down by material, use case, client industry, business model and branding method."
      />

      <section className="section">
        <div className="container-page">
          <Catalogue params={{}} />
        </div>
      </section>

      <CatalogueQueryRedirect />
    </>
  );
}
