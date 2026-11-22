import { Suspense } from "react";
import Link from "next/link";
import {
  facetCounts,
  filterProducts,
  getAllProducts,
} from "@/lib/data/products";
import {
  buildCatalogueHref,
  countActive,
  readCatalogueState,
  toggleValue,
  type CatalogueState,
} from "@/lib/catalogue-query";
import {
  businessModelLabel,
  brandingMethodLabel,
  getUseCaseLabel,
  industryLabel,
  materialLabel,
  productCategoryLabel,
} from "@/lib/taxonomy";
import { ProductCard } from "@/components/product-card";
import { CatalogueFilters } from "@/components/catalogue-filters";
import { PageHero } from "@/components/page-hero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Product catalogue",
  description:
    "Browse the full bag range — 11 bag families and 65 bag types, from canvas totes and non-woven shoppers to backpacks, cooler bags and paper bags. Ready-made stock styles, custom branding and full private-label sourcing. MOQ from 100 pieces.",
  path: "/products",
});

type SearchParams = PageProps<"/products">["searchParams"];

/** Products shown per catalogue page. */
const PER_PAGE = 48;

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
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
            <Catalogue searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function Catalogue({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const state = readCatalogueState(params);

  const rows = await getAllProducts();
  const filtered = filterProducts(rows, {
    material: state.material,
    category: state.category,
    product: state.product,
    use: state.use,
    industry: state.industry,
    model: state.model,
    method: state.method,
  });
  const counts = facetCounts(rows, {
    material: state.material,
    category: state.category,
    product: state.product,
    use: state.use,
    industry: state.industry,
    model: state.model,
    method: state.method,
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const requested = Number(
    Array.isArray(params.page) ? params.page[0] : params.page,
  );
  const page =
    Number.isFinite(requested) && requested >= 1
      ? Math.min(Math.floor(requested), totalPages)
      : 1;
  const products = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const firstShown = filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1;
  const lastShown = Math.min(page * PER_PAGE, filtered.length);

  return (
    <>
      <CatalogueFilters state={state} counts={counts} total={filtered.length} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {filtered.length === 0
            ? `No products match these filters`
            : `Showing ${firstShown}-${lastShown} of ${filtered.length} products`}
        </p>
        {countActive(state) > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {renderActiveChips(state)}
            <Link
              href="/products"
              className="text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Clear all
            </Link>
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-line bg-surface-alt px-6 py-16 text-center">
          <p className="text-base font-semibold text-ink">
            No products match these filters
          </p>
          <p className="mt-2 text-sm text-muted">
            Widen the selection, or send us a brief and we will quote a custom
            design from scratch.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="btn btn-outline">
              Clear filters
            </Link>
            <Link href="/inquiry" className="btn btn-primary">
              Request a quote
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalPages > 1 && (
            <Pager state={state} page={page} totalPages={totalPages} />
          )}
        </>
      )}
    </>
  );
}

/** Catalogue pager; filter links deliberately drop the page parameter. */
function Pager({
  state,
  page,
  totalPages,
}: {
  state: CatalogueState;
  page: number;
  totalPages: number;
}) {
  const href = (target: number) => {
    const base = buildCatalogueHref(state);
    if (target <= 1) return base;
    return `${base}${base.includes("?") ? "&" : "?"}page=${target}`;
  };

  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const windowEnd = Math.min(totalPages, windowStart + 4);
  const pages: number[] = [];
  for (let index = windowStart; index <= windowEnd; index += 1) pages.push(index);

  return (
    <nav
      aria-label="Catalogue pages"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 && (
        <Link
          href={href(page - 1)}
          rel="prev"
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink hover:border-brand hover:text-brand"
        >
          Previous
        </Link>
      )}
      {windowStart > 1 && (
        <Link
          href={href(1)}
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink hover:border-brand hover:text-brand"
        >
          1
        </Link>
      )}
      {windowStart > 2 && (
        <span className="px-1 text-sm text-muted">…</span>
      )}
      {pages.map((target) => (
        <Link
          key={target}
          href={href(target)}
          aria-current={target === page ? "page" : undefined}
          className={`rounded-lg border px-4 py-2 text-sm ${
            target === page
              ? "border-brand bg-brand text-white"
              : "border-line bg-white text-ink hover:border-brand hover:text-brand"
          }`}
        >
          {target}
        </Link>
      ))}
      {windowEnd < totalPages - 1 && (
        <span className="px-1 text-sm text-muted">…</span>
      )}
      {windowEnd < totalPages && (
        <Link
          href={href(totalPages)}
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink hover:border-brand hover:text-brand"
        >
          {totalPages}
        </Link>
      )}
      {page < totalPages && (
        <Link
          href={href(page + 1)}
          rel="next"
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink hover:border-brand hover:text-brand"
        >
          Next
        </Link>
      )}
    </nav>
  );
}

function renderActiveChips(state: CatalogueState) {
  const chips: { key: keyof CatalogueState; value: string; label: string }[] = [];

  for (const value of state.material) {
    chips.push({ key: "material", value, label: materialLabel(value) });
  }
  for (const value of state.category) {
    chips.push({ key: "category", value, label: productCategoryLabel(value) });
  }
  for (const value of state.product) {
    chips.push({ key: "product", value, label: productCategoryLabel(value) });
  }
  for (const value of state.use) {
    chips.push({ key: "use", value, label: getUseCaseLabel(value) });
  }
  for (const value of state.industry) {
    chips.push({ key: "industry", value, label: industryLabel(value) });
  }
  for (const value of state.model) {
    chips.push({ key: "model", value, label: businessModelLabel(value) });
  }
  for (const value of state.method) {
    chips.push({ key: "method", value, label: brandingMethodLabel(value) });
  }

  return chips.map((chip) => (
    <Link
      key={`${chip.key}-${chip.value}`}
      href={buildCatalogueHref(state, {
        [chip.key]: toggleValue(state[chip.key], chip.value),
      })}
      className="inline-flex items-center gap-1.5 rounded-full border border-brand bg-brand-light px-3 py-1 text-xs font-medium text-brand"
    >
      {chip.label}
      <span aria-hidden="true">×</span>
    </Link>
  ));
}

function CatalogueSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-40 rounded-xl border border-line bg-surface-alt" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-96 rounded-xl border border-line bg-surface-alt"
          />
        ))}
      </div>
    </div>
  );
}
