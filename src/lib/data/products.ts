import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { SEED_PRODUCTS } from "@/lib/data/seed-products";
import type { Product } from "@/types/database";

export type ProductQuery = {
  category?: string;
  featuredOnly?: boolean;
  limit?: number;
};

function applyFilters(rows: Product[], query: ProductQuery): Product[] {
  let result = rows;
  if (query.category && query.category !== "all") {
    result = result.filter((p) => p.category === query.category);
  }
  if (query.featuredOnly) {
    result = result.filter((p) => p.featured);
  }
  return query.limit ? result.slice(0, query.limit) : result;
}

/**
 * Product catalogue query. Falls back to the bundled seed catalogue when
 * Supabase is not configured so the site still builds and renders locally.
 */
export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return applyFilters(SEED_PRODUCTS, query);
  }
  return getProductsCached(query);
}

async function getProductsCached(query: ProductQuery = {}): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const supabase = createPublicClient();
  let builder = supabase
    .from("products")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (query.category && query.category !== "all") {
    builder = builder.eq("category", query.category as Product["category"]);
  }
  if (query.featuredOnly) {
    builder = builder.eq("featured", true);
  }
  if (query.limit) {
    builder = builder.limit(query.limit);
  }

  const { data, error } = await builder;
  if (error) {
    console.error("[products] Supabase query failed, using seed catalogue:", error.message);
    return applyFilters(SEED_PRODUCTS, query);
  }
  return applyFilters((data ?? []) as Product[], query);
}

/**
 * Single product by slug.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
  return getProductBySlugCached(slug);
}

async function getProductBySlugCached(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error(`[products] lookup failed for ${slug}:`, error.message);
    return null;
  }
  return (data as Product | null) ?? null;
}

/**
 * Every distinct category currently present in the catalogue.
 */
export async function getCategories(): Promise<string[]> {
  const products = await getProducts();
  return Array.from(new Set(products.map((p) => p.category)));
}
