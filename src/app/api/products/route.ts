import { NextResponse } from "next/server";
import { getProducts } from "@/lib/data/products";

/**
 * Public catalogue API. Used by the storefront integrations and the admin
 * dashboard to read published products without scraping the HTML.
 *
 * Every filter accepts a comma separated list, e.g.
 *   /api/products?use=promotional,beauty-care&model=corporate-promotion
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const list = (key: string) => {
    const raw = searchParams.get(key);
    if (!raw) return undefined;
    const values = raw
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    return values.length > 0 ? values : undefined;
  };
  const limitRaw = searchParams.get("limit");
  const limit = limitRaw ? Number(limitRaw) : undefined;

  const products = await getProducts({
    material: list("material"),
    category: list("category"),
    product: list("product"),
    use: list("use"),
    industry: list("industry"),
    model: list("model"),
    method: list("method"),
    limit: Number.isFinite(limit) ? limit : undefined,
  });

  return NextResponse.json({ products });
}
