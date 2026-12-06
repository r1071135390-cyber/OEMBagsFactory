import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/data/products";
import { PRODUCT_MAIN_CATEGORIES } from "@/lib/product-taxonomy";
import { INDUSTRIES, USE_CASES } from "@/lib/taxonomy";
import { blogPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

/**
 * Sitemap for the public marketing site.
 *
 * The markets and industries landing pages are the main organic entry
 * points, so they are listed before the catalogue. Product pages are
 * appended from the live product list so a new product is indexed as soon
 * as it is added.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: {
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/products", priority: 0.9, changeFrequency: "weekly" },
    { path: "/use-cases", priority: 0.9, changeFrequency: "monthly" },
    { path: "/industries", priority: 0.9, changeFrequency: "monthly" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
    { path: "/inquiry", priority: 0.8, changeFrequency: "monthly" },
  ];

  const routes: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const family of PRODUCT_MAIN_CATEGORIES) {
    routes.push({
      url: absoluteUrl(`/products/category/${family.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const useCase of USE_CASES) {
    routes.push({
      url: absoluteUrl(`/use-cases/${useCase.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const industry of INDUSTRIES) {
    routes.push({
      url: absoluteUrl(`/industries/${industry.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const post of blogPosts) {
    routes.push({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(`${post.updatedAt}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  const products = await getAllProducts();
  for (const product of products) {
    // Product pages report their own last-modified date from the record;
    // falling back to the build date only when the row has no timestamp.
    const productDate = product.created_at ? new Date(product.created_at) : now;
    routes.push({
      url: absoluteUrl(`/products/${product.slug}`),
      lastModified: Number.isNaN(productDate.valueOf()) ? now : productDate,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return routes;
}
