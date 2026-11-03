import { NextResponse } from "next/server";
import { getProducts } from "@/lib/data/products";

/**
 * Public catalogue API. Used by the storefront integrations and the admin
 * dashboard to read published products without scraping the HTML.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? undefined;
  const limitRaw = searchParams.get("limit");
  const limit = limitRaw ? Number(limitRaw) : undefined;

  const products = await getProducts({
    category,
    limit: Number.isFinite(limit) ? limit : undefined,
  });

  return NextResponse.json({ products });
}
