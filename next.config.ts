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
