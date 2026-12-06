import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // NOTE: `cacheComponents` (Cache Components / PPR) is intentionally OFF.
  // It requires the Node.js runtime — Next.js does not guarantee it on other
  // server-side runtimes. The Cloudflare Workers runtime is not Node, and the
  // cache signal coordination never settles there, which hangs the Worker and
  // returns a 500 on every prerendered route. Data caching is handled with
  // `unstable_cache` instead, which works on Workers via the KV incremental
  // cache binding.
  /**
   * Image optimization is OFF. The Cloudflare Images binding counts every
   * unique (source, width, quality, format) combination against a small free
   * monthly quota ("Free unique transformations by account has been
   * exhausted", error 9422). With 700+ catalogue images and several responsive
   * widths each, the quota runs out almost immediately and /_next/image starts
   * returning 500s for every uncached combination — visibly broken product
   * photos. Source images are already well compressed (1000x1000 webp/jpg,
   * 35-80 KB), so serving them directly is safe and removes the dependency.
   */
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /**
   * The apex domain is the canonical origin. `www` is served by the same
   * Worker (it is attached as a second custom domain) and permanently
   * redirected to the apex so search engines only ever see one host.
   */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.oembagsfactory.com" }],
        destination: "https://oembagsfactory.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
