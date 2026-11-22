"""
Download the Alibaba product images into public/images/ali/.

The storefront serves hot-linked Alibaba CDN URLs, but the site's own image
pipeline cannot optimise remote hosts, and Cloudflare Workers caps the number
of static files per deployment. So every product gets a small, locally owned
set:

    1.webp ... N.webp    main shots (product photography)
    d1.webp ... dN.webp  detail shots (the description graphics)

The detail shots are wide marketing panels, so they are capped at 900px to
keep the deployment small.

Usage:
    python scripts/ali-download-images.py [max_main] [max_detail]
"""

import io
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRODUCTS = os.path.join(ROOT, "data", "ali-products.json")
OUT_DIR = os.path.join(ROOT, "public", "images", "ali")
MANIFEST = os.path.join(ROOT, "data", "ali-images.json")

MAX_MAIN = int(sys.argv[1]) if len(sys.argv) > 1 else 6
MAX_DETAIL = int(sys.argv[2]) if len(sys.argv) > 2 else 8
MAIN_MAX = 900
DETAIL_MAX = 900
QUALITY = 76
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}


def fetch(url, tries=3):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=45) as response:
                return response.read()
        except Exception:
            if attempt == tries - 1:
                return None
            time.sleep(1.5 * (attempt + 1))
    return None


def to_webp(raw, max_size):
    """Flatten onto white, downscale, and re-encode as WebP."""
    image = Image.open(io.BytesIO(raw))
    image.load()

    if image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGBA")
        flat = Image.new("RGB", image.size, (255, 255, 255))
        flat.paste(image, mask=image.split()[-1])
        image = flat
    elif image.mode != "RGB":
        image = image.convert("RGB")

    image.thumbnail((max_size, max_size), Image.LANCZOS)

    buffer = io.BytesIO()
    image.save(buffer, format="WEBP", quality=QUALITY, method=4)
    return buffer.getvalue()


def download_set(urls, folder, prefix, max_size, slug):
    """Download a numbered image set; returns the saved relative paths."""
    saved = []
    for index, url in enumerate(urls, start=1):
        name = f"{prefix}{index}.webp"
        target = os.path.join(folder, name)
        relative = f"/images/ali/{slug}/{name}"
        if os.path.exists(target) and os.path.getsize(target) > 1024:
            saved.append(relative)
            continue

        raw = fetch(url)
        if not raw:
            continue
        try:
            payload = to_webp(raw, max_size)
        except Exception:
            continue
        with open(target, "wb") as handle:
            handle.write(payload)
        saved.append(relative)
    return saved


def product_task(product):
    slug = product["slug"]
    folder = os.path.join(OUT_DIR, slug)
    os.makedirs(folder, exist_ok=True)

    main_urls = (product.get("main_images") or product.get("images") or [])[:MAX_MAIN]
    detail_urls = (product.get("detail_images") or [])[:MAX_DETAIL]

    saved = download_set(main_urls, folder, "", MAIN_MAX, slug)
    saved += download_set(detail_urls, folder, "d", DETAIL_MAX, slug)

    return slug, saved


def main():
    products = json.load(open(PRODUCTS, encoding="utf8"))
    os.makedirs(OUT_DIR, exist_ok=True)

    manifest = {}
    if os.path.exists(MANIFEST):
        manifest = json.load(open(MANIFEST, encoding="utf8"))

    done = 0
    failed = 0
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {pool.submit(product_task, product): product for product in products}
        for future in as_completed(futures):
            slug, saved = future.result()
            if saved:
                manifest[slug] = saved
            else:
                failed += 1
            done += 1
            if done % 25 == 0:
                print(f"{done}/{len(products)} products, {failed} empty", flush=True)
                with open(MANIFEST, "w", encoding="utf8") as handle:
                    json.dump(manifest, handle)

    with open(MANIFEST, "w", encoding="utf8") as handle:
        json.dump(manifest, handle)

    total = sum(len(v) for v in manifest.values())
    print(f"done: {len(manifest)} products, {total} images, {failed} without images")


if __name__ == "__main__":
    main()
