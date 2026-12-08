import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts } from "@/lib/data/products";
import {
  PRODUCT_MAIN_CATEGORIES,
  productMainCategoryBySlug,
} from "@/lib/product-taxonomy";
import { breadcrumbList, collectionPage, faqPage, pageMetadata } from "@/lib/seo";
import { categoryGuides } from "@/lib/category-content";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";

/**
 * Landing page for one bag family (level 1 of the product axis).
 *
 * The family page answers "which bag family am I looking at?", lists the
 * bag types inside it and shows the products that are live right now. Every
 * bag type links into the filtered catalogue, which keeps the catalogue the
 * single place where a bag is actually picked.
 */

/** Products previewed on the family page. */
const PREVIEW = 12;

export function generateStaticParams() {
  return PRODUCT_MAIN_CATEGORIES.map((family) => ({ slug: family.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/category/[slug]">) {
  const { slug } = await params;
  const family = productMainCategoryBySlug[slug];
  if (!family) return { title: "Category not found" };

  return pageMetadata({
    title: `${family.title} — wholesale and custom branded`,
    description: `${family.description} Buy ready-made ${family.title.toLowerCase()} or order them with your own logo, material and decoration. MOQ from 100 pieces, samples in 7–10 days, worldwide shipping.`,
    path: `/products/category/${family.slug}`,
  });
}

export default async function CategoryPage({
  params,
}: PageProps<"/products/category/[slug]">) {
  const { slug } = await params;
  const family = productMainCategoryBySlug[slug];
  if (!family) notFound();
  const guide = categoryGuides[slug];

  const rows = await getAllProducts();
  const products = rows.filter((product) => product.main_category === slug);

  const types = family.subcategories
    .map((sub) => ({
      ...sub,
      count: products.filter((product) => product.subcategory === sub.slug)
        .length,
    }))
    .filter((sub) => sub.count > 0);

  const preview = products.slice(0, PREVIEW);

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: family.title, path: `/products/category/${family.slug}` },
        ])}
      />
      <JsonLd
        data={collectionPage(
          `${family.title} — wholesale and custom branded`,
          family.description,
          `/products/category/${family.slug}`,
          types.map((sub) => ({
            name: sub.title,
            path: `/products/filter?product=${sub.slug}`,
          })),
        )}
      />
      {guide && <JsonLd data={faqPage(guide.faqs)} />}

      <PageHero
        eyebrow="Bag family"
        title={`${family.title} — ready-made, branded and private label`}
        lead={family.description}
      />

      {/* Buying guide: intro paragraphs + capability highlights */}
      {guide && (
        <section className="border-b border-line bg-white">
          <div className="container-page grid gap-10 py-10 md:py-12 lg:grid-cols-[1fr_360px]">
            <div>
              {guide.intro.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="text-sm leading-relaxed text-muted [&:not(:first-child)]:mt-4"
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="rounded-xl border border-line bg-surface-alt p-6">
              <p className="text-sm font-semibold text-ink">
                What this family offers
              </p>
              <ul className="mt-4 space-y-2.5">
                {guide.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white"
                    >
                      ✓
                    </span>
                    <span className="text-muted">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Bag types inside the family */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-10 md:py-12">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
            Bag types in {family.title}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {types.map((sub) => (
              <li key={sub.slug}>
                <Link
                  href={`/products/filter?product=${sub.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-alt px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-brand hover:text-brand"
                >
                  {sub.title}
                  <span className="text-xs text-muted/70">{sub.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Products in the family */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Catalogue</p>
              <h2 className="section-title mt-3">
                {products.length} {family.title.toLowerCase()} in the catalogue
              </h2>
            </div>
            <Link
              href={`/products/filter?category=${family.slug}`}
              className="text-sm font-semibold text-brand hover:text-brand-dark"
            >
              Filter the catalogue →
            </Link>
          </div>

          {preview.length === 0 ? (
            <p className="mt-10 text-sm text-muted">
              No published products in this family yet — send us a brief and we
              will quote the bag from scratch.
            </p>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {preview.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {products.length > preview.length && (
                <div className="mt-10">
                  <Link href={`/products/filter?category=${family.slug}`} className="btn btn-outline">
                    See all {products.length} {family.title.toLowerCase()}
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Related guides and markets */}
      {guide && (
        <section className="border-t border-line bg-white">
          <div className="container-page py-10 md:py-12">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
              Related guides and markets
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {guide.links.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="inline-flex items-center rounded-full border border-line bg-surface-alt px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-brand hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Buyer FAQ */}
      {guide && (
        <section className="section bg-surface-alt">
          <div className="container-page max-w-4xl">
            <p className="section-eyebrow">FAQ</p>
            <h2 className="section-title mt-3">
              {family.title}: buyer questions
            </h2>
            <dl className="mt-9 space-y-3">
              {guide.faqs.map((faq) => (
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
              Ask about {family.title.toLowerCase()}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
