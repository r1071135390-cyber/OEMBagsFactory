import Link from "next/link";
import { MARKET_FIT_LABELS, type UseCase } from "@/lib/taxonomy";

/**
 * One market (use case) card. Used on the /use-cases hub, the home page
 * "Browse by market" block and the related-markets strip on a market page.
 */
export function MarketCard({
  useCase,
  productCount,
  compact = false,
}: {
  useCase: UseCase;
  productCount: number;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/use-cases/${useCase.slug}`}
      className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-shadow hover:shadow-lg"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="section-eyebrow">Market {useCase.number}</p>
        {useCase.priority && (
          <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Priority market
          </span>
        )}
      </div>

      <h3 className="mt-2 text-base font-semibold leading-snug text-ink group-hover:text-brand">
        {useCase.title}
      </h3>

      {!compact && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
          {useCase.lead}
        </p>
      )}

      {!compact && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {useCase.whoBuys.slice(0, 3).map((buyer) => (
            <li
              key={buyer}
              className="rounded border border-line bg-surface-alt px-2 py-0.5 text-[11px] text-muted"
            >
              {buyer}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <span className="rounded border border-line bg-surface-alt px-2 py-0.5 text-[11px] font-medium text-muted">
          {MARKET_FIT_LABELS[useCase.fit]}
        </span>
        <span className="text-xs font-semibold text-brand">
          {useCase.isCatalogueMarket && productCount > 0
            ? `${productCount} product${productCount === 1 ? "" : "s"} in this market →`
            : "Made to order in this market →"}
        </span>
      </div>
    </Link>
  );
}
