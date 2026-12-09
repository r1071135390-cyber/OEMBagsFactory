// OpenNext configuration for Cloudflare Workers.
// https://opennext.js.org/cloudflare
import { defineCloudflareConfig, getCloudflareContext } from "@opennextjs/cloudflare";
import { computeCacheKey } from "@opennextjs/cloudflare/overrides/internal";
import kvIncrementalCache, {
  BINDING_NAME,
  PREFIX_ENV_NAME,
} from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
} from "@opennextjs/aws/types/overrides.js";

type Kv = { get(key: string): Promise<string | null>; put(key: string, value: string): Promise<void> };

// KV is used instead of R2 because R2 is not enabled on this Cloudflare
// account. Workers KV is included on the free plan, which allows 1,000 KV
// writes per day for the whole account: more than that and every write fails.
// So cache writes are counted in a KV key and stopped near the limit, which
// also keeps the failed writes out of the logs.
const DAILY_WRITE_BUDGET = 900;
// The counter is read and written once per this many cache writes; writes in
// between are counted per Worker instance.
const COUNTER_BLOCK = 10;
const COUNTER_KEY = "kv-write-counter";

type Day = { date: string; base: number | null; pending: number; announced: boolean };
// Counts on the Worker instance, which may handle only a share of the traffic:
// the counter in KV is therefore an approximation.
let day: Day = { date: "", base: 0, pending: 0, announced: false };

async function readCounter(kv: Kv): Promise<number> {
  try {
    return Number((await kv.get(COUNTER_KEY)) ?? 0) || 0;
  } catch {
    return 0;
  }
}

async function flushCounter(kv: Kv): Promise<void> {
  try {
    const total = (await readCounter(kv)) + day.pending + 1;
    await kv.put(COUNTER_KEY, String(total));
    day.base = total;
    day.pending = 0;
  } catch {
    // Writes are refused from here on today; stop before the cache writes fail.
    day.base = DAILY_WRITE_BUDGET;
  }
}

class BudgetedKvIncrementalCache implements IncrementalCache {
  readonly name = kvIncrementalCache.name;
  get = kvIncrementalCache.get.bind(kvIncrementalCache);
  delete = kvIncrementalCache.delete.bind(kvIncrementalCache);

  async set<CacheType extends CacheEntryType = "cache">(
    key: string,
    value: CacheValue<CacheType>,
    cacheType?: CacheType,
  ): Promise<void> {
    const kv = getCloudflareContext().env[BINDING_NAME];
    if (!kv) return kvIncrementalCache.set(key, value, cacheType);

    const date = new Date().toISOString().slice(0, 10);
    if (day.date !== date) day = { date, base: null, pending: 0, announced: false };
    if (day.base === null) day.base = await readCounter(kv);
    if (day.base + day.pending >= DAILY_WRITE_BUDGET) {
      if (!day.announced) {
        day.announced = true;
        console.warn("KV daily write budget reached, cache writes are skipped until 00:00 UTC");
      }
      return;
    }
    day.pending += 1;

    const kvKey = computeCacheKey(key, {
      prefix: getCloudflareContext().env[PREFIX_ENV_NAME],
      buildId: process.env.OPEN_NEXT_BUILD_ID,
      cacheType,
    });
    try {
      await kv.put(kvKey, JSON.stringify({ value, lastModified: Date.now() }));
    } catch {
      // A failed cache write only costs performance on the next request.
    }
    if (day.pending % COUNTER_BLOCK === 0) await flushCounter(kv);
  }
}

export default defineCloudflareConfig({
  incrementalCache: new BudgetedKvIncrementalCache(),
});
