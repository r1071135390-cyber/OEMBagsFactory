import { Suspense } from "react";
import Link from "next/link";
import { getProducts } from "@/lib/data/products";
import { SEED_CATEGORIES } from "@/lib/data/seed-products";
import { ProductCard } from "@/components/product-card";
import { PageHero } from "@/components/page-hero";

export const metadata = {
  title: "Product catalogue",
  description:
    "Browse our custom manufacturing range: totes, backpacks, duffel bags, laptop sleeves and cooler bags. MOQ from 100 pieces.",
};

type SearchParams = PageProps<"/products">["searchParams"];

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <PageHero
        eyebrow="Catalogue"
        title="Custom bag catalogue"
        lead="Every model below can be produced in your own material, colour and branding. Prices shown are indicative FOB unit prices before branding and freight."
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
  const category = typeof params.category === "string" ? params.category : "all";

  const products = await getProducts({ category });

  return (
    <>
      <nav className="flex flex-wrap gap-2" aria-label="Product categories">
        {SEED_CATEGORIES.map((item) => {
          const active = item.value === category;
          return (
            <Link
              key={item.value}
              href={
                item.value === "all"
                  ? "/products"
                  : `/products?category=${item.value}`
              }
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-muted hover:border-brand hover:text-brand"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {products.length === 0 ? (
        <div className="mt-16 rounded-xl border border-dashed border-line bg-surface-alt px-6 py-16 text-center">
          <p className="text-base font-semibold text-ink">
            No products in this category yet
          </p>
          <p className="mt-2 text-sm text-muted">
            Send us a brief and we will quote a custom design from scratch.
          </p>
          <Link href="/inquiry" className="btn btn-primary mt-6">
            Request a quote
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted">
            Showing {products.length} product{products.length === 1 ? "" : "s"}
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex flex-wrap gap-2">
        {SEED_CATEGORIES.map((item) => (
          <div
            key={item.value}
            className="h-9 w-28 rounded-full bg-surface-alt"
          />
        ))}
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
