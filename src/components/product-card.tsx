import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/database";
import { toStringArray } from "@/lib/data/seed-products";

function formatPrice(product: Product): string {
  if (product.unit_price === null) return "Quote on request";
  return `From $${product.unit_price.toFixed(2)} / pc`;
}

export function ProductCard({ product }: { product: Product }) {
  const materials = toStringArray(product.materials);
  const customizations = toStringArray(product.customizations);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-surface-alt"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-ink">
            <Link href={`/products/${product.slug}`} className="hover:text-brand">
              {product.name}
            </Link>
          </h3>
          <span className="shrink-0 rounded-full bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand">
            MOQ {product.moq}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {product.summary}
        </p>

        {materials.length > 0 && (
          <p className="mt-3 text-xs text-muted">
            <span className="font-semibold text-ink">Material:</span>{" "}
            {materials[0]}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
          <div>
            <dt className="text-muted">Lead time</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {product.lead_time_days} days
            </dd>
          </div>
          <div>
            <dt className="text-muted">Price</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {formatPrice(product)}
            </dd>
          </div>
        </dl>

        {customizations.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {customizations.slice(0, 3).map((item) => (
              <li
                key={item}
                className="rounded border border-line bg-surface-alt px-2 py-0.5 text-[11px] text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark"
        >
          View details & request quote
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
