import Link from "next/link";
import {
  buildCatalogueHref,
  toggleValue,
  type CatalogueState,
} from "@/lib/catalogue-query";
import { FILTER_DIMENSIONS, type FilterOption } from "@/lib/taxonomy";
import type { FacetCounts } from "@/lib/data/products";

/**
 * Filter toolbar for the catalogue.
 *
 * Every option is a plain <Link>, so the URL is the only state — no client
 * component, no hydration, and any filtered view can be shared as-is.
 */
export function CatalogueFilters({
  state,
  counts,
  total,
}: {
  state: CatalogueState;
  counts: FacetCounts;
  total: number;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">
          Filter the catalogue
          <span className="ml-2 font-normal text-muted">
            {total} product{total === 1 ? "" : "s"}
          </span>
        </p>
        <Link
          href="/products"
          className="text-xs font-semibold text-brand hover:text-brand-dark"
        >
          Reset all filters
        </Link>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FILTER_DIMENSIONS.map((dimension, index) => {
          const selected = state[dimension.key];
          const bucket = counts[dimension.key] ?? {};
          const open = index < 2;

          return (
            <details
              key={dimension.key}
              open={open}
              className="group rounded-lg border border-line bg-surface-alt"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-ink">
                <span className="flex items-center gap-2">
                  {dimension.label}
                  {selected.length > 0 && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">
                      {selected.length}
                    </span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="text-xs text-muted transition-transform group-open:rotate-180"
                >
                  ▾
                </span>
              </summary>

              <div className="border-t border-line px-4 py-3">
                {selected.length > 0 && (
                  <Link
                    href={buildCatalogueHref(state, {
                      [dimension.key]: [],
                    })}
                    className="mb-2.5 inline-block text-xs font-semibold text-brand hover:text-brand-dark"
                  >
                    Clear {dimension.label.toLowerCase()}
                  </Link>
                )}

                {dimension.groups ? (
                  <div className="space-y-3">
                    {dimension.groups.map((group) => {
                      const visible = group.options.filter(
                        (option) =>
                          selected.includes(option.value) ||
                          (bucket[option.value] ?? 0) > 0,
                      );
                      if (visible.length === 0) return null;
                      return (
                        <div key={group.label}>
                          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                            {group.label}
                          </p>
                          <ul className="flex flex-wrap gap-1.5">
                            {visible.map((option) => (
                              <OptionChip
                                key={option.value}
                                option={option}
                                count={bucket[option.value] ?? 0}
                                selected={selected.includes(option.value)}
                                href={buildCatalogueHref(state, {
                                  [dimension.key]: toggleValue(
                                    selected,
                                    option.value,
                                  ),
                                })}
                              />
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {dimension.options
                      .filter(
                        (option) =>
                          selected.includes(option.value) ||
                          (bucket[option.value] ?? 0) > 0,
                      )
                      .map((option) => (
                        <OptionChip
                          key={option.value}
                          option={option}
                          count={bucket[option.value] ?? 0}
                          selected={selected.includes(option.value)}
                          href={buildCatalogueHref(state, {
                            [dimension.key]: toggleValue(selected, option.value),
                          })}
                        />
                      ))}
                  </ul>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function OptionChip({
  option,
  count,
  selected,
  href,
}: {
  option: FilterOption;
  count: number;
  selected: boolean;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
          selected
            ? "border-brand bg-brand text-white"
            : "border-line bg-white text-muted hover:border-brand hover:text-brand"
        }`}
      >
        {option.label}
        <span className={selected ? "text-white/70" : "text-muted/70"}>
          {count}
        </span>
      </Link>
    </li>
  );
}
