import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/products";
import { PRODUCT_MERGE_TARGETS } from "@/lib/data/seed-product-overrides";
import { categoryLabel, toStringArray } from "@/lib/data/seed-products";
import {
  productMainCategoryLabel,
  productSubCategoryLabel,
} from "@/lib/product-taxonomy";
import {
  businessModelLabel,
  getUseCaseLabel,
  industryLabel,
  productCategoryLabel,
} from "@/lib/taxonomy";
import {
  breadcrumbList,
  pageMetadata,
  productJsonLd,
  productMetaDescription,
} from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  return pageMetadata({
    title: product.name,
    description: productMetaDescription({
      name: product.name,
      summary: product.summary,
      moq: product.moq,
      leadTimeDays: product.lead_time_days,
      customizations: product.customizations,
    }),
    path: `/products/${product.slug}`,
    image: product.image_url,
  });
}

export default function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({
  params,
}: {
  params: PageProps<"/products/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    // A merged listing keeps its URL: the buyer's old link resolves to the
    // canonical product instead of a not-found page.
    const target = PRODUCT_MERGE_TARGETS[slug];
    if (target) permanentRedirect(`/products/${target}`);
    notFound();
  }

  const gallery = toStringArray(product.gallery);
  // Detail panels are stored as "d1.webp", "d2.webp", ... beside the main
  // product photos, so they can be shown in their own section below.
  const detailImages = gallery.filter(isDetailImage);
  const mainImages = gallery.filter((src) => !isDetailImage(src));
  const images =
    mainImages.length > 0
      ? mainImages
      : gallery.length > 0
        ? gallery
        : [product.image_url];
  const materials = toStringArray(product.materials);
  const sizes = toStringArray(product.sizes);
  const customizations = toStringArray(product.customizations);
  const useCases = toStringArray(product.use_cases);
  const industries = toStringArray(product.industries);
  const businessModels = toStringArray(product.business_models);
  const productCategories = toStringArray(product.product_categories);
  const mainCategory = product.main_category ?? "";
  const subCategory = product.subcategory ?? "";
  const mainCategoryName = mainCategory
    ? productMainCategoryLabel(mainCategory)
    : categoryLabel(product.category);
  const subCategoryName = subCategory
    ? productSubCategoryLabel(subCategory)
    : "";
  const categoryName = mainCategoryName;

  const related = getRelatedProducts(await getAllProducts(), product, 3);

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          ...(mainCategory
            ? [
                {
                  name: mainCategoryName,
                  path: `/products/category/${mainCategory}`,
                },
              ]
            : []),
          { name: product.name, path: `/products/${product.slug}` },
        ])}
      />
      <JsonLd
        data={productJsonLd({
          name: product.name,
          slug: product.slug,
          summary: product.summary,
          description: product.description,
          imageUrl: product.image_url,
          category: categoryName,
          subCategory: subCategoryName,
          moq: product.moq,
          leadTimeDays: product.lead_time_days,
          unitPrice: product.unit_price,
          currency: product.currency,
          material: materials[0],
          sku: product.slug,
        })}
      />
      {/* Gallery comes first, then the descriptive content */}
      <section className="border-b border-line bg-surface-alt">
        <div className="container-page py-12 md:py-16">
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Link href="/products" className="hover:text-brand">
              Products
            </Link>
            {mainCategory && (
              <>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/products/category/${mainCategory}`}
                  className="hover:text-brand"
                >
                  {mainCategoryName}
                </Link>
              </>
            )}
            {subCategory && (
              <>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/products?product=${subCategory}`}
                  className="hover:text-brand"
                >
                  {subCategoryName}
                </Link>
              </>
            )}
            <span aria-hidden="true">/</span>
            <span className="text-ink">{product.name}</span>
          </nav>

          <div className="grid gap-4 sm:grid-cols-2">
            {images.map((src, index) => (
              <div
                key={src}
                className={`relative aspect-square overflow-hidden rounded-xl border border-line bg-white ${
                  images.length === 1 ? "sm:col-span-2 sm:aspect-[16/9]" : ""
                }`}
              >
                <Image
                  src={src}
                  alt={index === 0 ? product.name : `${product.name} view ${index + 1}`}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Text content */}
          <div>
            <p className="section-eyebrow">{categoryName}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {product.description || product.summary}
            </p>

            {(useCases.length > 0 ||
              industries.length > 0 ||
              businessModels.length > 0 ||
              productCategories.length > 0 ||
              subCategoryName) && (
              <div className="mt-7 space-y-4">
                {subCategoryName && (
                  <TaxonomyGroup
                    label="Bag type"
                    items={[
                      {
                        key: subCategory,
                        label: subCategoryName,
                        href: `/products?product=${subCategory}`,
                      },
                    ]}
                  />
                )}
                {productCategories.length > 0 && (
                  <TaxonomyGroup
                    label="Related bag types"
                    items={productCategories.map((slug) => ({
                      key: slug,
                      label: productCategoryLabel(slug),
                      href: `/products?product=${slug}`,
                    }))}
                  />
                )}
                {useCases.length > 0 && (
                  <TaxonomyGroup
                    label="Use case"
                    items={useCases.map((slug) => ({
                      key: slug,
                      label: getUseCaseLabel(slug),
                      href: `/use-cases/${slug}`,
                    }))}
                  />
                )}
                {industries.length > 0 && (
                  <TaxonomyGroup
                    label="Client industry"
                    items={industries.map((slug) => ({
                      key: slug,
                      label: industryLabel(slug),
                      href: `/industries/${slug}`,
                    }))}
                  />
                )}
                {businessModels.length > 0 && (
                  <TaxonomyGroup
                    label="Business model"
                    items={businessModels.map((slug) => ({
                      key: slug,
                      label: businessModelLabel(slug),
                      href: `/products?model=${slug}`,
                    }))}
                  />
                )}
              </div>
            )}

            {materials.length > 0 && (
              <div className="mt-9">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
                  Materials
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {materials.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-lg border border-line bg-white px-4 py-2.5 text-sm text-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-light text-[10px] font-bold text-brand"
                      >
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sizes.length > 0 && (
              <div className="mt-9">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
                  Available sizes
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {sizes.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-surface-alt px-3.5 py-1.5 text-sm text-muted"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {customizations.length > 0 && (
              <div className="mt-9">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
                  Customization options
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {customizations.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-brand-light px-3.5 py-1.5 text-sm font-medium text-brand"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted">
                  Not listed? We can develop a fully custom size, material and
                  decoration — send us your spec or a reference bag.
                </p>
              </div>
            )}
          </div>

          {/* Specification panel */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-line bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
                Specification
              </h2>

              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Unit price</dt>
                  <dd className="font-semibold text-ink">
                    {product.unit_price === null
                      ? "Quote on request"
                      : `$${product.unit_price.toFixed(2)} / pc`}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">MOQ</dt>
                  <dd className="font-semibold text-ink">{product.moq} pcs</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Lead time</dt>
                  <dd className="font-semibold text-ink">
                    {product.lead_time_days} days
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Currency</dt>
                  <dd className="font-semibold text-ink">{product.currency}</dd>
                </div>
                {product.capacity_per_month !== null && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted">Monthly capacity</dt>
                    <dd className="font-semibold text-ink">
                      {product.capacity_per_month.toLocaleString()} pcs
                    </dd>
                  </div>
                )}
              </dl>

              <Link
                href={`/inquiry?product=${product.slug}`}
                className="btn btn-primary mt-6 w-full"
              >
                Request a quote for this product
              </Link>
              <p className="mt-3 text-center text-xs leading-relaxed text-muted">
                Final price depends on material, quantity and branding method.
                We reply within one working day.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {detailImages.length > 0 && (
        <section className="border-t border-line bg-surface-alt">
          <div className="container-page py-12 md:py-16">
            <p className="section-eyebrow">Product details</p>
            <h2 className="section-title mt-2">
              Construction, material and finishing
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {detailImages.map((src, index) => (
                <div
                  key={src}
                  className="relative overflow-hidden rounded-xl border border-line bg-white p-3"
                >
                  <Image
                    src={src}
                    alt={`${product.name} detail ${index + 1}`}
                    width={900}
                    height={900}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="h-auto w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section bg-surface-alt">
          <div className="container-page">
            <h2 className="section-title">Related products</h2>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/**
 * Detail panels are stored as "d1.webp", "d2.webp", ... beside the main
 * product photos of the same product.
 */
function isDetailImage(src: string): boolean {
  return /\/d\d+\.[a-z0-9]+$/i.test(src);
}

function TaxonomyGroup({
  label,
  items,
}: {
  label: string;
  items: { key: string; label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className="inline-block rounded-full bg-brand-light px-3.5 py-1.5 text-sm font-medium text-brand hover:bg-brand hover:text-white"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <section className="border-b border-line bg-surface-alt">
        <div className="container-page py-12 md:py-16">
          <div className="mb-8 h-4 w-56 rounded bg-surface-alt" />
          <div className="aspect-square w-full rounded-xl border border-line bg-white sm:aspect-[16/9]" />
        </div>
      </section>
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="h-3 w-28 rounded bg-surface-alt" />
            <div className="mt-4 h-10 w-2/3 rounded bg-surface-alt" />
            <div className="mt-5 h-24 w-full rounded bg-surface-alt" />
          </div>
          <div className="rounded-xl border border-line bg-white p-6">
            <div className="h-4 w-32 rounded bg-surface-alt" />
            <div className="mt-4 h-40 w-full rounded bg-surface-alt" />
          </div>
        </div>
      </section>
    </div>
  );
}
