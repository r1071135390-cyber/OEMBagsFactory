// OpenNext configuration for Cloudflare Workers.
// https://opennext.js.org/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";

export default defineCloudflareConfig({
  // KV is used instead of R2 because R2 is not enabled on this Cloudflare
  // account. Workers KV is included on the free plan.
  incrementalCache: kvIncrementalCache,
});
