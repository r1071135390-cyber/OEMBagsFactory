import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Filtered catalogue views are built in the Worker on every request,
        // and each filter combination is a different URL. They canonicalise to
        // /products, so crawlers get the same content from the static page.
        disallow: ["/admin", "/admin/", "/pi/", "/products/filter"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.domain,
  };
}
