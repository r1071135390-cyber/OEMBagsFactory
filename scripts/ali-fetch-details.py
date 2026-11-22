"""Fetch every Alibaba product detail page (html mode) through the Jina reader proxy.

html mode is ~25x faster than markdown mode (2s vs 50s per page) and still
exposes the full SSR payload: gallery thumbnails, the attribute table, the
price ladder, MOQ and the supplier description images.

Usage: python scripts/ali-fetch-details.py [max_items]
"""
import json
import os
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "ali-group-products.json")
OUT = os.path.join(ROOT, "data", "ali-html")
LOG = os.path.join(ROOT, "data", "ali-details.log")

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")


def jina(url, out, mode="html", retries=4):
    headers = ["-H", "x-respond-with: " + mode,
               "-H", "x-no-cache: true",
               "-H", "x-timeout: 45",
               "-H", "x-return-format: html",
               "-H", "Accept: */*"]
    for attempt in range(retries):
        cmd = ["curl.exe", "-sL", "--max-time", "120", "-A", UA] + headers + \
              ["https://r.jina.ai/" + url, "-o", out]
        try:
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                           timeout=180)
        except Exception:
            pass
        size = os.path.getsize(out) if os.path.exists(out) else 0
        if size > 50000:
            head = open(out, encoding="utf-8", errors="replace").read(8000)
            if "punish" not in head and "验证码" not in head:
                return True, size
        time.sleep(3 + attempt * 4)
    size = os.path.getsize(out) if os.path.exists(out) else 0
    return False, size


def product_url(item):
    url = item.get("url") or ""
    if url.startswith("//"):
        url = "https:" + url
    if url.startswith("/"):
        url = "https://www.alibaba.com" + url
    if "product-detail" in url:
        return url
    pid = item.get("id")
    slug = re.sub(r"[^A-Za-z0-9]+", "-", item.get("subject", "product")).strip("-")
    slug = "-".join(slug.split("-")[:8]) or "product"
    return "https://www.alibaba.com/product-detail/%s_%s.html" % (slug, pid)


def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    os.makedirs(OUT, exist_ok=True)
    items = json.load(open(SRC, encoding="utf-8"))
    todo = []
    for pid, item in items.items():
        out = os.path.join(OUT, "%s.html" % pid)
        if os.path.exists(out) and os.path.getsize(out) > 50000:
            continue
        todo.append((pid, item, out))
    if limit:
        todo = todo[:limit]
    print("todo:", len(todo), "of", len(items), flush=True)

    done = [0]
    fails = [0]

    def work(job):
        pid, item, out = job
        url = product_url(item)
        t0 = time.time()
        ok, size = jina(url, out)
        dt = int(time.time() - t0)
        done[0] += 1
        if not ok:
            fails[0] += 1
        status = "OK " if ok else "FAIL"
        with open(LOG, "a", encoding="utf-8") as fh:
            fh.write("%s %s %8d bytes %3ds %s\n" % (status, pid, size, dt, url))
        if done[0] % 20 == 0 or not ok:
            print("%4d/%d %s %s %d bytes %ds" % (done[0], len(todo), status, pid, size, dt),
                  flush=True)
        return ok

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(work, todo))

    print("DONE ok=%d fail=%d" % (done[0] - fails[0], fails[0]))


if __name__ == "__main__":
    main()
