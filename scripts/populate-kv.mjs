// Copies the build-time data cache (`.open-next/cache/__fetch`, what
// `unstable_cache` produces) into the remote KV namespace. Run after
// `opennextjs-cloudflare build`, before or after `wrangler deploy`.
//
// Only the fetch entries are written. The page entries are prerendered pages
// that are served as static assets, so their KV copies are never read, and the
// Workers Free plan allows 1,000 KV writes per day for the whole account.
//
// `opennextjs-cloudflare deploy` and `upload` do this with one
// `wrangler kv bulk put` process per batch of 25 entries. The cache is about
// 250 MB, so each batch uploads about 8 MB, and wrangler gives up on an API
// request after 10 seconds without retrying. On a slow uplink every batch
// timed out and the Worker was never uploaded. This writes the same keys and
// values through the Cloudflare API from one process, in smaller batches, with
// a longer timeout and retries.
//
// Needs CLOUDFLARE_API_TOKEN (Workers KV Storage: Edit). Set
// CLOUDFLARE_ACCOUNT_ID when the token can access more than one account.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { unstable_readConfig } from "wrangler";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = path.join(root, ".open-next", "cache");
const BINDING = "NEXT_INC_CACHE_KV";
// Same defaults as OpenNext's `computeCacheKey`.
const DEFAULT_PREFIX = "incremental-cache";

// Encoded size of one API request (values are base64, 4/3 of the file size).
const BATCH_BYTES = 3 * 1024 * 1024;
const CONCURRENCY = 3;
const TIMEOUT_MS = 180_000;
const ATTEMPTS = 5;
const API = "https://api.cloudflare.com/client/v4";

const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) {
  console.error("populate-kv: CLOUDFLARE_API_TOKEN is not set");
  process.exit(1);
}

// Every request is retried: on an unstable link a connection or a large
// upload can fail half-way.
async function cf(method, pathname, body) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(`${API}${pathname}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const data = await response.json();
      if (!data.success) {
        const error = new Error(`${method} ${pathname}: ${response.status} ${JSON.stringify(data.errors)}`);
        // A rejected request stays rejected: only rate limits are worth retrying.
        error.retryable = response.status === 429 || response.status >= 500;
        throw error;
      }
      return data.result;
    } catch (error) {
      if (attempt >= ATTEMPTS || error.retryable === false) throw error;
      console.log(`populate-kv: attempt ${attempt} failed (${error.message}), retrying`);
      await new Promise((resolve) => setTimeout(resolve, 5000 * attempt));
    }
  }
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
  );
}

// Same key derivation as OpenNext's `getCacheAssets` and `computeCacheKey`.
const prefix = process.env.NEXT_INC_CACHE_KV_PREFIX ?? DEFAULT_PREFIX;
const entries = listFiles(cacheDir)
  .map((fullPath) => {
    const relative = path.relative(cacheDir, fullPath).split(path.sep).join("/");
    const isFetch = relative.startsWith("__fetch");
    const [buildId, ...keyParts] = (
      isFetch ? relative.slice("__fetch".length) : relative.slice(0, -".cache".length)
    ).split("/");
    const hash = createHash("sha256").update(`/${keyParts.join("/")}`).digest("hex");
    return {
      key: `${prefix}/${buildId}/${hash}.${isFetch ? "fetch" : "cache"}`,
      fullPath,
      isFetch,
    };
  })
  .filter((entry) => entry.isFetch)
  .sort((a, b) => Number(b.key.endsWith(".fetch")) - Number(a.key.endsWith(".fetch")));

if (entries.length === 0) {
  console.error("populate-kv: no fetch cache entries in .open-next/cache");
  process.exit(1);
}

const batches = [];
let batch = [];
let batchBytes = 0;
for (const entry of entries) {
  const item = { key: entry.key, value: readFileSync(entry.fullPath).toString("base64"), base64: true };
  if (batch.length > 0 && batchBytes + item.value.length > BATCH_BYTES) {
    batches.push(batch);
    batch = [];
    batchBytes = 0;
  }
  batch.push(item);
  batchBytes += item.value.length;
}
if (batch.length > 0) batches.push(batch);

const accountId =
  process.env.CLOUDFLARE_ACCOUNT_ID ??
  (await (async () => {
    const accounts = await cf("GET", "/accounts");
    if (accounts.length !== 1) {
      console.error("populate-kv: token can access several accounts, set CLOUDFLARE_ACCOUNT_ID");
      process.exit(1);
    }
    return accounts[0].id;
  })());
// wrangler normalises `wrangler.jsonc` and names the namespace field `id`.
const namespaceId = unstable_readConfig({
  config: path.join(root, "wrangler.jsonc"),
}).kv_namespaces.find((namespace) => namespace.binding === BINDING)?.id;
if (!namespaceId) {
  console.error(`populate-kv: no KV namespace bound to ${BINDING} in wrangler.jsonc`);
  process.exit(1);
}
const bulk = `/accounts/${accountId}/storage/kv/namespaces/${namespaceId}/bulk`;

console.log(
  `populate-kv: ${entries.length} fetch cache entries, ${batches.length} batches`,
);

async function put(items) {
  await cf("PUT", bulk, JSON.stringify(items));
}

let next = 0;
let written = 0;
const started = Date.now();
async function worker() {
  while (next < batches.length) {
    const items = batches[next];
    next += 1;
    await put(items);
    written += items.length;
    console.log(`populate-kv: ${written}/${entries.length} entries written`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// Read back: every key of this build must be in the namespace.
const expected = new Set(entries.map((entry) => entry.key));
const found = new Set();
let cursor = "";
do {
  const page = await cf("GET", `${bulk.replace("/bulk", "/keys")}?limit=1000&cursor=${encodeURIComponent(cursor)}`);
  for (const item of page.keys) if (expected.has(item.name)) found.add(item.name);
  cursor = page.list_complete ? "" : page.cursor;
} while (cursor);

const missing = expected.size - found.size;
console.log(
  `populate-kv: ${found.size}/${expected.size} entries in the namespace, ${missing} missing, ` +
    `${Math.round((Date.now() - started) / 1000)} s`,
);
if (missing > 0) process.exit(1);
