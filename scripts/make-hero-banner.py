"""Compose the hero banner images from the white-background product renders.

The reference layout (``public/banner.jpg``) puts a row of small product tiles
across the top, a row across the bottom and a few oversized products on the
left and right, leaving the middle free for the headline.  The headline itself
is a real HTML element in the page, so the picture that ships must not carry
any baked-in text.

Two files are produced:

  public/banner-hero.jpg          2400x1000  desktop banner
  public/banner-hero-mobile.jpg   1000x1500  portrait banner

Both are written to ``public/`` (not ``public/images/``) so the white
background pipeline (``scripts/whiten-images.py``) never touches them.

The backdrop is a flat studio colour with a soft white pool in the middle, so
the banner can be tiled against the page background on very wide screens
without a visible seam.

Usage
-----
  python scripts/make-hero-banner.py
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMGDIR = os.path.join(ROOT, "public", "images")

# ---------------------------------------------------------------------------
# layout
# ---------------------------------------------------------------------------
DESK_W, DESK_H = 2400, 1000

DESK_TILE = 150
DESK_TILE_GAP = 22
DESK_ROW_MARGIN = 26

MOB_W, MOB_H = 1000, 1500
MOB_TILE = 170
MOB_TILE_GAP = 22
MOB_ROW_MARGIN = 26

# light blue studio backdrop — matches --brand-light (e8f1fb) on the page
BG_TOP = (236, 243, 252)
BG_BOTTOM = (221, 233, 249)

# ---------------------------------------------------------------------------
# product picks
# ---------------------------------------------------------------------------
TOP_TILES = [
    "paxdun/foldable-backpack-01.webp",
    "paxdun/outdoor-sports-waist-bag-01.webp",
    "paxdun/pvc-cosmetic-bag-01.webp",
    "paxdun/non-woven-drawstring-bag-01.webp",
    "paxdun/duffel-travel-bag-01.webp",
    "ali-canvas-tote-shopping.jpg",
    "paxdun/childrens-backpacks-01.webp",
    "ali-canvas-tote-ribbon.jpg",
    "paxdun/student-backpack-01.webp",
    "paxdun/non-woven-shopping-bag-01.webp",
]

BOTTOM_TILES = [
    "paxdun/structured-canvas-shopping-bag-03.webp",
    "paxdun/duffel-travel-bag-01.webp",
    "paxdun/pvc-cosmetic-bag-02.webp",
    "ali-pouch-wetdry-toiletry.jpg",
    "paxdun/reflective-fabric-shopping-bag-03.webp",
    "ali-paper-solid-colour.jpg",
    "paxdun/lulu-waist-bag-01.webp",
    "ali-cooler-pizza-delivery.jpg",
    "paxdun/sneaker-shoe-washing-bag-01.webp",
    "paxdun/eva-insulin-cooling-case-01.webp",
]

MOB_TILES = [
    "paxdun/foldable-backpack-01.webp",
    "paxdun/duffel-travel-bag-01.webp",
    "paxdun/pvc-cosmetic-bag-01.webp",
    "ali-canvas-tote-shopping.jpg",
    "paxdun/childrens-backpacks-01.webp",
    "paxdun/eva-insulin-cooling-case-01.webp",
    "paxdun/student-backpack-01.webp",
    "ali-canvas-tote-ribbon.jpg",
]

# oversized products that frame the headline
BIG_LEFT = "product-canvas-tote.jpg"
SMALL_LEFT = "ali-canvas-tote-shopping.jpg"
BIG_RIGHT = "product-rolltop-backpack.jpg"
SMALL_RIGHT = "product-travel-duffel.jpg"


# ---------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------
def load_rgba(rel):
    """Load a product render and lift the white studio background off it."""
    path = os.path.join(IMGDIR, rel)
    if not os.path.exists(path):
        raise SystemExit("missing product image: " + rel)
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    mn = a.min(axis=2)

    # near-white candidates, then keep only the ones connected to the border
    cand = mn >= 235
    lab, _ = ndimage.label(cand)
    border = np.unique(
        np.concatenate([lab[0, :], lab[-1, :], lab[:, 0], lab[:, -1]])
    )
    border = border[border != 0]
    connected = np.isin(lab, border) if border.size else np.zeros_like(cand)

    # opaque core
    alpha = np.full(mn.shape, 255, dtype=np.float32)
    # soft ramp for background connected near-white pixels
    ramp = np.clip((246.0 - mn) / 11.0, 0.0, 1.0)
    alpha = np.where(connected, ramp * 255.0, alpha)

    # un-premultiply against the white backdrop so no grey halo survives
    al = alpha / 255.0
    rgb = a.astype(np.float32)
    safe = np.maximum(al, 1e-3)[..., None]
    rgb = np.where(al[..., None] > 0.03, (rgb - (1.0 - al[..., None]) * 255.0) / safe, rgb)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)

    out = np.dstack([rgb, alpha.astype(np.uint8)])
    return Image.fromarray(out, "RGBA")


def content_box(im):
    a = np.asarray(im)[:, :, 3]
    ys, xs = np.where(a > 12)
    if len(xs) == 0:
        return im
    return im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def fit(im, box_w, box_h):
    """Scale an RGBA image to fit inside a box, keeping the aspect ratio."""
    w, h = im.size
    k = min(box_w / w, box_h / h)
    return im.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)


def rounded_mask(size, radius, value=255):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=value)
    return m


def make_bg(w, h, pool_w=0.32, pool_h=0.42):
    """Blue studio backdrop with a soft white pool behind the headline."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(
        ((xx - w / 2) / (w * pool_w)) ** 2 + ((yy - h * 0.5) / (h * pool_h)) ** 2
    )
    g = (np.clip(1.0 - d, 0, 1) ** 1.25) * 0.92
    top = np.array(BG_TOP, dtype=np.float32)[None, None, :]
    bottom = np.array(BG_BOTTOM, dtype=np.float32)[None, None, :]
    ramp = (yy / max(h - 1, 1))[..., None]
    base = top * (1 - ramp) + bottom * ramp
    img = base * (1 - g[..., None]) + 255.0 * g[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")


def paste_tile(base, x, y, size, rel, radius=22, pad=18):
    """Draw one product tile: soft shadow, white card, product on top."""
    shadow = rounded_mask((size, size), radius, 40).filter(ImageFilter.GaussianBlur(10))
    base.paste(Image.new("RGB", (size, size), (116, 130, 156)), (x - 1, y + 4), shadow)
    card = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    card.putalpha(rounded_mask((size, size), radius))
    base.paste(card, (x, y), card)
    # hairline edge so the card stays readable on the white pool
    ImageDraw.Draw(base).rounded_rectangle(
        (x, y, x + size - 1, y + size - 1), radius=radius, outline=(219, 226, 238), width=2
    )
    prod = content_box(load_rgba(rel))
    prod = fit(prod, size - pad * 2, size - pad * 2)
    base.paste(prod, (x + (size - prod.size[0]) // 2, y + (size - prod.size[1]) // 2), prod)


def paste_product(base, rel, box_w, box_h, cx, bottom):
    """Paste a cut-out product, anchored at its horizontal centre and bottom edge."""
    prod = content_box(load_rgba(rel))
    prod = fit(prod, box_w, box_h)
    base.paste(prod, (int(cx - prod.size[0] / 2), int(bottom - prod.size[1])), prod)


# ---------------------------------------------------------------------------
# builders
# ---------------------------------------------------------------------------
def build_desktop():
    base = make_bg(DESK_W, DESK_H).convert("RGBA")

    grid_w = 10 * DESK_TILE + 9 * DESK_TILE_GAP
    x0 = (DESK_W - grid_w) // 2
    for i, rel in enumerate(TOP_TILES):
        paste_tile(base, x0 + i * (DESK_TILE + DESK_TILE_GAP), DESK_ROW_MARGIN, DESK_TILE, rel)

    bot_y = DESK_H - DESK_ROW_MARGIN - DESK_TILE
    for i, rel in enumerate(BOTTOM_TILES):
        paste_tile(base, x0 + i * (DESK_TILE + DESK_TILE_GAP), bot_y, DESK_TILE, rel)

    # oversized products framing the headline, clustered tight against the outer
    # edges so the middle band stays wide enough for the headline and the CTA
    floor = bot_y - 30
    paste_product(base, BIG_LEFT, 280, 400, 150, floor)
    paste_product(base, BIG_RIGHT, 280, 400, DESK_W - 150, floor)
    paste_product(base, SMALL_LEFT, 170, 170, 95, floor)
    paste_product(base, SMALL_RIGHT, 170, 170, DESK_W - 95, floor)

    return base.convert("RGB")


def build_mobile():
    base = make_bg(MOB_W, MOB_H).convert("RGBA")

    grid_w = 4 * MOB_TILE + 3 * MOB_TILE_GAP
    x0 = (MOB_W - grid_w) // 2
    for i, rel in enumerate(MOB_TILES[:4]):
        x = x0 + i * (MOB_TILE + MOB_TILE_GAP)
        paste_tile(base, x, MOB_ROW_MARGIN, MOB_TILE, rel, radius=20, pad=16)
    for i, rel in enumerate(MOB_TILES[4:]):
        x = x0 + i * (MOB_TILE + MOB_TILE_GAP)
        paste_tile(base, x, MOB_H - MOB_ROW_MARGIN - MOB_TILE, MOB_TILE, rel, radius=20, pad=16)

    return base.convert("RGB")


def main():
    out_dir = os.path.join(ROOT, "public")

    desk = build_desktop()
    desk_path = os.path.join(out_dir, "banner-hero.jpg")
    desk.save(desk_path, "JPEG", quality=88, optimize=True, progressive=True)
    print("wrote", desk_path, desk.size, os.path.getsize(desk_path) // 1024, "KB")

    mob = build_mobile()
    mob_path = os.path.join(out_dir, "banner-hero-mobile.jpg")
    mob.save(mob_path, "JPEG", quality=88, optimize=True, progressive=True)
    print("wrote", mob_path, mob.size, os.path.getsize(mob_path) // 1024, "KB")


if __name__ == "__main__":
    sys.exit(main())
