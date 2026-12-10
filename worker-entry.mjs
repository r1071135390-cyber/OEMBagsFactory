// Entry point of the Worker: a thin layer in front of the OpenNext handler.
//
// /products/filter is rendered by the Worker on every request and each filter
// combination is a different URL. Crawlers enumerate these combinations, and
// on the Workers Free plan most of those requests exceed the 10 ms CPU limit
// and fail with a 503. The page canonicalises to /products, so crawlers get
// this short page instead, which costs no CPU. Visitors are not affected.
import worker, {
  BucketCachePurge,
  DOQueueHandler,
  DOShardedTagCache,
} from "./.open-next/worker.js";

const FILTER_PATH = "/products/filter";
// The Apple crawler sends "Applebot/0.1; +http://www.apple.com/go/applebot".
const CRAWLER_UA = /bot|crawl|spider|slurp|curl|wget|python|headless|preview|fetcher/i;

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<title>Product catalogue</title>
</head>
<body>
<h1>Product catalogue</h1>
<p>Filtered catalogue views are not available to crawlers. See the full catalogue at
<a href="/products">/products</a>.</p>
</body>
</html>
`;

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === FILTER_PATH || pathname.startsWith(`${FILTER_PATH}/`)) {
      if (CRAWLER_UA.test(request.headers.get("user-agent") ?? "")) {
        return new Response(PAGE, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "x-robots-tag": "noindex, follow",
          },
        });
      }
    }
    return worker.fetch(request, env, ctx);
  },
  // The durable object classes must stay exported under these names.
  BucketCachePurge,
  DOQueueHandler,
  DOShardedTagCache,
};
