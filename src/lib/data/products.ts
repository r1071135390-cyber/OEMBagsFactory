import { unstable_cache } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { SEED_PRODUCTS, toStringArray } from "@/lib/data/seed-products";
import { PRODUCT_OVERRIDES } from "@/lib/data/seed-product-overrides";
import { LEGACY_CATEGORY_ALIASES } from "@/lib/data/legacy-category-aliases";
import { productSubCategoryBySlug } from "@/lib/product-taxonomy";
import { brandingMethodsOf, materialTagsOf } from "@/lib/taxonomy";
import type { Product } from "@/types/database";

export type ProductQuery = {
  material?: string | string[];
  /** Main category (level 1) slug. */
  category?: string | string[];
  /** Subcategory (level 2) slug. */
  product?: string | string[];
  use?: string | string[];
  industry?: string | string[];
  model?: string | string[];
  method?: string | string[];
  featuredOnly?: boolean;
  limit?: number;
};

export type FacetCounts = Record<string, Record<string, number>>;

function toList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  const raw = Array.isArray(value) ? value : [value];
  return raw
    .flatMap((entry) => entry.split(","))
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function matchesAny(values: string[], wanted: string[]): boolean {
  if (wanted.length === 0) return true;
  return values.some((value) => wanted.includes(value));
}

/**
 * Resolve the requested subcategory values onto the new axis.
 *
 * A value that is a live subcategory slug is kept as is. A value that only
 * exists in the legacy category table is expanded into every subcategory the
 * old category was spread over, so old filter URLs keep returning the same
 * products.
 */
function resolveSubcategories(values: string[]): string[] {
  const out: string[] = [];
  for (const value of values) {
    if (productSubCategoryBySlug[value]) {
      if (!out.includes(value)) out.push(value);
      continue;
    }
    const alias = LEGACY_CATEGORY_ALIASES[value];
    if (alias) {
      for (const target of alias) {
        if (!out.includes(target)) out.push(target);
      }
      continue;
    }
    if (!out.includes(value)) out.push(value);
  }
  return out;
}

/**
 * Wholesale-marketplace English replaced with the site's own phrasing.
 * Keys are the exact strings shipped in the catalogue data; the mapping is
 * applied to every row (seed and Supabase) in `applyOverrides`, so product
 * pages, cards and meta descriptions all read the same clean copy.
 */
const CUSTOMIZATION_COPY: Record<string, string> = {
  "Accept Customized Logo": "Custom Logo Available",
  "Customized Logo Acceptable": "Custom Logo Available",
  "Custom colour: Customized Color": "Custom Colours Available",
  "Customized Desgin Accepted": "Custom Design Available",
  "Customized Designs Supported": "Custom Design Available",
};

/**
 * Clean one `customizations` entry. Strings not in the map fall through to a
 * conservative word-level fix — the standalone "Customized" option inside
 * structured lists ("Closure: Zipper, Customized, Top handle").
 */
function normalizeCustomization(value: string): string {
  const mapped = CUSTOMIZATION_COPY[value];
  if (mapped) return mapped;
  return value.replace(/\bCustomized\b/g, "Custom closure");
}

/**
 * Apply the optimised product copy and the two-level product axis.
 *
 * The seed catalogue and the Supabase table are both normalised here, so the
 * catalogue, the filters and the product pages always read the same axis.
 */
function applyOverrides(rows: Product[]): Product[] {
  const out: Product[] = [];
  for (const row of rows) {
    const customizations = toStringArray(row.customizations).map(
      normalizeCustomization,
    );
    // Two source strings can map onto the same clean label.
    const uniqueCustomizations = [...new Set(customizations)];

    const override = PRODUCT_OVERRIDES[row.slug];
    if (!override) {
      out.push({
        ...row,
        customizations: uniqueCustomizations,
      });
      continue;
    }
    if (override.published === false) continue;
    const { auxiliary_categories: auxiliary, ...copy } = override;
    // The published flag steers this branch and is not part of the copy.
    delete copy.published;
    out.push({
      ...row,
      customizations: uniqueCustomizations,
      ...copy,
      product_categories: auxiliary ?? [],
    });
  }
  return out;
}

/**
 * AND across dimensions, OR inside a dimension.
 */
export function filterProducts(rows: Product[], query: ProductQuery): Product[] {
  const material = toList(query.material);
  const category = toList(query.category);
  const product = resolveSubcategories(toList(query.product));
  const use = toList(query.use);
  const industry = toList(query.industry);
  const model = toList(query.model);
  const method = toList(query.method);

  let result = rows;
  if (material.length > 0) {
    result = result.filter((p) =>
      matchesAny(materialTagsOf(toStringArray(p.materials)), material),
    );
  }
  if (category.length > 0) {
    result = result.filter((p) =>
      matchesAny(toList(p.main_category ?? undefined), category),
    );
  }
  if (product.length > 0) {
    result = result.filter((p) =>
      matchesAny(toList(p.subcategory ?? undefined), product),
    );
  }
  if (use.length > 0) {
    result = result.filter((p) => matchesAny(toStringArray(p.use_cases), use));
  }
  if (industry.length > 0) {
    result = result.filter((p) => matchesAny(toStringArray(p.industries), industry));
  }
  if (model.length > 0) {
    result = result.filter((p) =>
      matchesAny(toStringArray(p.business_models), model),
    );
  }
  if (method.length > 0) {
    result = result.filter((p) =>
      matchesAny(brandingMethodsOf(toStringArray(p.customizations)), method),
    );
  }
  if (query.featuredOnly) {
    result = result.filter((p) => p.featured);
  }
  return query.limit ? result.slice(0, query.limit) : result;
}

/**
 * Option counts for every filter dimension.
 *
 * A dimension's own selection is excluded from its counts, so the numbers
 * answer "how many would I get if I also picked this?" instead of collapsing
 * to the current result size.
 */
export function facetCounts(
  rows: Product[],
  query: ProductQuery,
): FacetCounts {
  const dimensions: (keyof ProductQuery)[] = [
    "material",
    "category",
    "product",
    "use",
    "industry",
    "model",
    "method",
  ];

  const counts: FacetCounts = {};
  for (const dimension of dimensions) {
    const withoutSelf = { ...query, [dimension]: undefined };
    const subset = filterProducts(rows, withoutSelf);
    const bucket: Record<string, number> = {};

    for (const product of subset) {
      if (dimension === "material") {
        for (const value of materialTagsOf(toStringArray(product.materials))) {
          bucket[value] = (bucket[value] ?? 0) + 1;
        }
      } else if (dimension === "category") {
        const value = product.main_category;
        if (value) bucket[value] = (bucket[value] ?? 0) + 1;
      } else if (dimension === "product") {
        const value = product.subcategory;
        if (value) bucket[value] = (bucket[value] ?? 0) + 1;
      } else if (dimension === "use") {
        for (const value of toStringArray(product.use_cases)) {
          bucket[value] = (bucket[value] ?? 0) + 1;
        }
      } else if (dimension === "industry") {
        for (const value of toStringArray(product.industries)) {
          bucket[value] = (bucket[value] ?? 0) + 1;
        }
      } else if (dimension === "model") {
        for (const value of toStringArray(product.business_models)) {
          bucket[value] = (bucket[value] ?? 0) + 1;
        }
      } else if (dimension === "method") {
        for (const value of brandingMethodsOf(toStringArray(product.customizations))) {
          bucket[value] = (bucket[value] ?? 0) + 1;
        }
      }
    }
    counts[dimension] = bucket;
  }
  return counts;
}

/**
 * Related products ranked by taxonomy overlap.
 */
export function getRelatedProducts(
  rows: Product[],
  product: Product,
  limit = 3,
): Product[] {
  const useCases = toStringArray(product.use_cases);
  const industries = toStringArray(product.industries);
  const models = toStringArray(product.business_models);
  const auxiliary = toStringArray(product.product_categories);

  const scored = rows
    .filter((candidate) => candidate.slug !== product.slug)
    .map((candidate) => {
      let score = 0;
      score += overlap(toStringArray(candidate.use_cases), useCases) * 3;
      score += overlap(toStringArray(candidate.business_models), models) * 2;
      score += overlap(toStringArray(candidate.industries), industries) * 1;
      score += overlap(toStringArray(candidate.product_categories), auxiliary) * 1;
      if (
        candidate.subcategory &&
        candidate.subcategory === product.subcategory
      ) {
        score += 3;
      }
      if (
        candidate.main_category &&
        candidate.main_category === product.main_category
      ) {
        score += 2;
      }
      return { candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return scored.slice(0, limit).map((entry) => entry.candidate);
  }

  const sameCategory = rows.filter(
    (candidate) =>
      candidate.slug !== product.slug &&
      candidate.subcategory &&
      candidate.subcategory === product.subcategory,
  );
  if (sameCategory.length > 0) return sameCategory.slice(0, limit);

  return rows.filter((candidate) => candidate.slug !== product.slug).slice(0, limit);
}

function overlap(a: string[], b: string[]): number {
  return a.filter((value) => b.includes(value)).length;
}

/**
 * The whole published catalogue. Single cached entry point so the seed and
 * Supabase paths behave identically.
 *
 * `unstable_cache` is used instead of the `"use cache"` directive: Cache
 * Components requires the Node.js runtime and hangs the Cloudflare Workers
 * runtime. The fetch cache is backed by the KV incremental cache binding, so
 * the catalogue is still served from cache on Workers.
 */
const getAllProductsCached = unstable_cache(
  async (): Promise<Product[]> => {
    if (!isSupabaseConfigured()) {
      return applyOverrides(SEED_PRODUCTS);
    }

    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error(
        "[products] Supabase query failed, using seed catalogue:",
        error.message,
      );
      return applyOverrides(SEED_PRODUCTS);
    }
    return applyOverrides((data ?? []) as Product[]);
  },
  ["products"],
  { revalidate: 3600, tags: ["products"] },
);

export async function getAllProducts(): Promise<Product[]> {
  return getAllProductsCached();
}

/**
 * Product catalogue query. Falls back to the bundled seed catalogue when
 * Supabase is not configured so the site still builds and renders locally.
 */
export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  return filterProducts(await getAllProducts(), query);
}

/**
 * A balanced selection of up to `limit` products, spread across bag types.
 *
 * Landing pages (markets, industries) used to render every matching model —
 * several hundred ProductCards and a matching ItemList — which pushed those
 * pages past 3 MB and made the crawler time out. The showcase keeps the
 * shelf readable and the page light; a "view the whole catalogue" link hands
 * the long tail back to the filtered catalogue page.
 */
export function curateShowcase(products: Product[], limit = 16): Product[] {
  if (products.length <= limit) return products;

  const byType = new Map<string, Product[]>();
  for (const product of products) {
    const key = product.subcategory || product.main_category || "other";
    const bucket = byType.get(key);
    if (bucket) bucket.push(product);
    else byType.set(key, [product]);
  }

  // Largest bag types first so the mix mirrors what the market actually buys.
  const groups = [...byType.values()].sort((a, b) => b.length - a.length);
  const picked: Product[] = [];
  let round = 0;
  while (picked.length < limit) {
    let added = false;
    for (const group of groups) {
      if (picked.length >= limit) break;
      const next = group[round];
      if (next) {
        picked.push(next);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}

/**
 * Single product by slug.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return applyOverrides(SEED_PRODUCTS).find((p) => p.slug === slug) ?? null;
  }
  return getProductBySlugCached(slug);
}

/**
 * Per-slug cached lookups. `unstable_cache` keys the entry on the callback
 * identity plus the given key parts, so each slug gets its own cached
 * function (memoised to avoid rebuilding it on every request).
 */
const productBySlugCaches = new Map<
  string,
  () => Promise<Product | null>
>();

function getProductBySlugCached(slug: string): Promise<Product | null> {
  let cached = productBySlugCaches.get(slug);
  if (!cached) {
    cached = unstable_cache(
      async (): Promise<Product | null> => {
        const supabase = createPublicClient();
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("slug", slug)
          .eq("published", true)
          .maybeSingle();

        if (error) {
          console.error(`[products] lookup failed for ${slug}:`, error.message);
          // A transient Supabase failure must not 404 a live product. The
          // full catalogue cache (DB rows from the last successful fetch)
          // covers every listing; the seed catalogue is the final fallback.
          const catalogue = await getAllProductsCached();
          return catalogue.find((p) => p.slug === slug) ?? null;
        }
        const row = (data as Product | null) ?? null;
        if (!row) return null;
        return applyOverrides([row])[0] ?? null;
      },
      ["product", slug],
      { revalidate: 3600, tags: ["products", `product:${slug}`] },
    );
    productBySlugCaches.set(slug, cached);
  }
  return cached();
}

/**
 * Every main category currently present in the catalogue.
 */
export async function getCategories(): Promise<string[]> {
  const products = await getProducts();
  return Array.from(
    new Set(products.map((p) => p.main_category).filter((value): value is string => Boolean(value))),
  );
}
