import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/database";
import { toStringArray } from "@/lib/data/seed-products";
import { getUseCaseLabel } from "@/lib/taxonomy";

function formatPrice(product: Product): string {
  if (product.unit_price === null) return "Quote on request";
  return `From $${product.unit_price.toFixed(2)} / pc`;
}

export function ProductCard({ product }: { product: Product }) {
  const materials = toStringArray(product.materials);
  const customizations = toStringArray(product.customizations);
  const useCases = toStringArray(product.use_cases);
  const primaryUseCase = useCases[0];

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
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug text-ink sm:text-base">
            <Link href={`/products/${product.slug}`} className="hover:text-brand">
              {product.name}
            </Link>
          </h3>
          <span className="shrink-0 rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-semibold text-brand sm:px-2.5 sm:py-1 sm:text-xs">
            MOQ {product.moq}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
          {product.summary}
        </p>

        {primaryUseCase && (
          <p className="mt-3">
            <Link
              href={`/use-cases/${primaryUseCase}`}
              className="inline-block rounded bg-brand-light px-2 py-0.5 text-[10px] font-semibold text-brand hover:bg-brand hover:text-white sm:text-[11px]"
            >
              {getUseCaseLabel(primaryUseCase)}
            </Link>
          </p>
        )}

        {materials.length > 0 && (
          <p className="mt-3 text-[11px] text-muted sm:text-xs">
            <span className="font-semibold text-ink">Material:</span>{" "}
            {materials[0]}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[10px] sm:gap-3 sm:pt-4 sm:text-xs">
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
                className="rounded border border-line bg-surface-alt px-1.5 py-0.5 text-[10px] text-muted sm:px-2 sm:text-[11px]"
              >
                {item}
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark sm:text-sm"
        >
          View details &amp; request quote
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
