"""Batch white-background conversion for product images.

Pipeline
--------
1. template crop    : the paxdun studio shots (-01) carry a certification strip
                      (rows 17-38) and a promo banner (from row 733).  Both are
                      cut off first, so no banner text can reach the cut-out.
2. matting          : rembg `birefnet-general-lite` produces the alpha mask on
                      the *untouched* picture.  Matting first is essential: a
                      colour based ink detector cannot tell a magenta print
                      patch on the fabric from a magenta promo badge, and it
                      cannot tell a coloured woven handle from a coloured
                      headline.  Patching the ink away therefore ate the
                      product artwork.  The matting network keeps the print
                      and the handles and drops the poster furniture itself.
3. mask cleanup     : the surviving blobs are cleaned, the poster chrome is
                      dropped and the caption band is removed.  Holes are left
                      alone: a see-through gap between a tote handle and its
                      body is background, not a print the matte lost.
4. blob selection   : promotional text is made of thin strokes, so it vanishes
                      under a morphological opening.  Bleeding graphics, corner
                      labels and the poster background are rejected as well.
5. layout           : the surviving foreground is trimmed to its bounding box,
                      padded evenly and centred on a pure white 1000x1000
                      canvas.  Cropping to the product also removes any title
                      or caption that sat outside the product.
6. fallback         : if the cut-out is degenerate the original picture is
                      letterboxed onto a white square.

Usage
-----
  python scripts/whiten-images.py --out data/pilot5           # dry run to a folder
  python scripts/whiten-images.py --apply                      # overwrite public/images
  python scripts/whiten-images.py --apply --workers 4          # full speed
"""
import argparse
import json
import os

import numpy as np
import onnxruntime as ort
from PIL import Image
from rembg import new_session, remove

try:
    from scipy import ndimage
except ImportError:  # pragma: no cover
    ndimage = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMGDIR = os.path.join(ROOT, "public", "images")

# Factory / industry scene shots keep their original look: they carry the
# "we really own the equipment" narrative and lose meaning as cut-outs.
NON_PRODUCT = {
    "hero-factory.jpg",
    "capability-printing.jpg",
    "industry-ecommerce.jpg",
    "industry-fashion.jpg",
    "industry-outdoor.jpg",
    "industry-promotional.jpg",
    "stage-material.jpg",
    "stage-packing.jpg",
}

OUT_SIZE = 1000
MATTE_SIZE = 1024       # rembg input cap, keeps the batch fast
WHITE = (255, 255, 255)

ALPHA_CUT = 128          # faint halo pixels are noise, not product
ALPHA_FLOOR = 24         # fallback threshold when the matte is very soft
SOLID_RATIO = 0.22       # a blob must keep this share of itself after opening
MIN_AREA = 0.0004        # absolute floor, as a share of the frame
MIN_FG = 0.004           # below this the cut-out counts as degenerate
KEEP_RATIO = 0.15        # a blob must be this big relative to the main product
MAX_AREA = 0.45          # a blob bigger than this is the poster background
GROUP_GAP = 0.035        # vertical gap that separates a band from the next
MODEL = "birefnet-general-lite"

WORKER_SESSION = None

# paxdun studio template (800x800): logo strip on top, promo banner at the bottom
STRIP_TOP = 42
BANNER_TOP = 733

# Posters that show several products at once cannot be cut out as a whole:
# the copy that runs across the sheet sits on the product itself.  Such a
# picture is cropped to the one cell that carries no copy.
CROP_OVERRIDES = {
    # 2x2 collage of blue bag details; one quadrant is a usable product shot
    "paxdun/non-woven-shopping-bag-03.webp": (4, 404, 396, 796),
    # 2x2 collage of warehouse cartons; the top right quadrant is a clean
    # shot of an open printing box
    "paxdun/foldable-shopping-bag-02.webp": (404, 4, 796, 396),
}

# Pictures that need their own extraction rule instead of the neural matte.
#
# `ali-food-digital-pouch.jpg` is a 4x4 poster of pet food pouches.  Every
# cell carries a white "数码印刷" badge plate and the sheet prints a huge
# title straight across the products, so both overlays sit on top of the
# artwork and no colour rule can separate them from it.
#
# The teal coffee pouch in the third row is a flat teal surface, which makes
# it recoverable: the plates that cover its two shoulders are repainted with
# the body colour of their own row, and the left edge that the badge hides
# completely is recovered by mirroring the visible right edge.
FOOD_POSTER = "ali-food-digital-pouch.jpg"
FOOD_CELL = (100, 940, 400, 1600)   # the teal pouch cell, poster coordinates
FOOD_BADGE = (100, 958, 200, 1132)  # white badge plate, left shoulder
FOOD_WASH = (252, 968, 372, 1136)   # translucent plate, right shoulder
FOOD_RING = 14                      # width of the anti-alias fringe, in pixels

# A promotional badge printed *on top of* the product is made of the same
# pixels as the product, so no colour rule can separate it from the artwork.
# Where this happens the badge is removed explicitly: the box limits where
# the ink may sit and the rule decides which pixels are ink.
PATCHES = {
    # red "LOGO / custom print" badge on the front tote
    "ali-canvas-tote-custom-logo.jpg": [
        {"box": (488, 618, 612, 704), "rule": "red"},
    ],
    # white "mufei pai / lightweight 20-35L" caption on the jacket
    "ali-backpack-hiking-lightweight.jpg": [
        {"box": (1290, 1600, 1860, 1875), "rule": "light"},
    ],
}


# ---------------------------------------------------------------- helpers
def disk(r):
    r = int(r)
    y, x = np.ogrid[slice(-r, r + 1), slice(-r, r + 1)]
    return (x * x + y * y) <= r * r


def nearest_fill(rgb, ink):
    """Replace every ink pixel with the colour of the nearest clean pixel."""
    if ndimage is None or not ink.any():
        return rgb
    dist, idx = ndimage.distance_transform_edt(ink, return_distances=True,
                                               return_indices=True)
    out = rgb.copy()
    out[ink] = rgb[idx[0][ink], idx[1][ink]]
    return out


def patch_badges(im, patches):
    """Erase a promotional badge that was printed on top of the product.

    A badge and the product share the same pixels, so the matte cannot tell
    them apart.  The badge is therefore removed before matting: the box says
    where the ink may sit, the rule says what counts as ink and the hole is
    filled with the nearest clean colour.
    """
    for p in patches:
        x0, y0, x1, y1 = p["box"]
        x0, y0 = max(0, x0), max(0, y0)
        x1, y1 = min(im.width, x1), min(im.height, y1)
        if x1 - x0 < 4 or y1 - y0 < 4:
            continue
        region = np.asarray(im.crop((x0, y0, x1, y1)).convert("RGB")).astype(np.int16)
        r, g, b = region[:, :, 0], region[:, :, 1], region[:, :, 2]

        if p["rule"] == "red":
            ink = (r - g > 15) & (r - b > 15) & (r > 130)
        elif p["rule"] == "light_teal":
            # A white caption printed on a coloured product: the glyphs are the
            # near-white pixels that sit right next to the product colour, while
            # the pale background further away is left alone.
            mx = np.maximum(np.maximum(r, g), b)
            mn = np.minimum(np.minimum(r, g), b)
            teal = (g > 140) & (b > 140) & (r < g - 30) & (r < b - 15)
            light = (mn >= 228) & ((mx - mn) < 32)
            if not teal.any():
                continue
            near = ndimage.distance_transform_edt(~teal) <= 6
            ink = light & near
        else:
            # white caption on a dark jacket: neutral, bright and thin
            mx = np.maximum(np.maximum(r, g), b)
            mn = np.minimum(np.minimum(r, g), b)
            ink = (mn >= 225) & ((mx - mn) < 30)

        if not ink.any():
            continue
        ink = ndimage.binary_dilation(ink, structure=disk(2))
        region = nearest_fill(region, ink)
        im.paste(Image.fromarray(np.clip(region, 0, 255).astype("uint8"), "RGB"),
                 (x0, y0))
    return im


def crop_override(im, rel):
    """Cut a poster down to the one cell that carries no copy."""
    box = CROP_OVERRIDES.get(rel)
    if not box:
        return im
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(im.width, x1), min(im.height, y1)
    return im.crop((x0, y0, x1, y1))


# ------------------------------------------------------- food poster pouch
def largest_component(mask):
    """Keep only the biggest connected blob of a boolean mask."""
    if ndimage is None:
        return mask
    lab, n = ndimage.label(mask)
    if n == 0:
        return mask
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    return lab == (int(np.argmax(sizes)) + 1)


def food_poster_pouch(im):
    """Extract the teal coffee pouch from the pet food poster.

    The pouch is a stand-up bag with a flat teal surface.  Two plates of the
    poster lie on top of it: the white "数码印刷" badge on the left shoulder
    and a translucent plate that washes out the right shoulder.  Both are
    repainted with the body colour of their own row, which restores the
    surface.  The badge hides the left edge of the shoulder completely, so
    that edge is recovered by mirroring the visible right edge.

    Returns the repaired picture and the pouch silhouette.
    """
    x0, y0, x1, y1 = FOOD_CELL
    reg = np.asarray(im.crop(FOOD_CELL).convert("RGB")).astype(np.int16)
    r, g, b = reg[:, :, 0], reg[:, :, 1], reg[:, :, 2]

    # the saturated teal of the pouch body and the washed out teal of the
    # shoulder, which is still teal but far too light
    sat = (g > 150) & (b > 150) & (r < g - 40) & (r < b - 20)
    pale = (g > 170) & (b > 170) & (r >= 110) & (r < g - 8)
    comp = largest_component(sat | pale)

    # symmetry axis, taken from the rows where no plate covers the pouch
    rows = [y for y in range(comp.shape[0]) if comp[y].any()]
    clean = [y for y in rows if y >= 260]
    if clean:
        lefts = [int(np.nonzero(comp[y])[0].min()) for y in clean]
        rights = [int(np.nonzero(comp[y])[0].max()) for y in clean]
        shift = int(round(min(lefts) + max(rights)))
        width = comp.shape[1]
        flipped = np.zeros_like(comp)
        for i in range(width):
            j = shift - i
            if 0 <= j < width:
                flipped[:, i] = comp[:, j]
        comp = comp | flipped

    out = reg.copy()
    for bx0, by0, bx1, by1 in (FOOD_BADGE, FOOD_WASH):
        for y in range(max(0, by0 - y0), min(reg.shape[0], by1 - y0)):
            cols = np.nonzero(sat[y])[0]
            if len(cols) == 0:
                continue
            base = np.median(reg[y][cols].astype(np.float32), axis=0)
            lo = max(0, bx0 - x0)
            hi = max(0, bx1 - x0)
            out[y][lo:hi] = base.astype(np.int16)

    # The silhouette of the pouch is anti-aliased against the white poster, so
    # its outermost pixels are a blend of both and read as a grey fringe once
    # the cut-out sits on white.  The body colour is solid further inside, so
    # the fringe takes the colour of the nearest solid pixel.  Only the outer
    # ring is touched, which leaves the artwork printed on the pouch intact.
    rr, gg, bb = out[:, :, 0], out[:, :, 1], out[:, :, 2]
    solid = (gg > 150) & (bb > 150) & (rr < gg - 60) & (rr < bb - 42)
    if solid.any() and ndimage is not None:
        dist = ndimage.distance_transform_edt(comp)
        fringe = comp & (dist <= FOOD_RING) & ~solid
        if fringe.any():
            idx = ndimage.distance_transform_edt(~solid, return_distances=True,
                                                 return_indices=True)[1]
            out[fringe] = out[idx[0][fringe], idx[1][fringe]]

    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"), "RGB"), comp


def band_crop(im, is_studio):
    """Cut the certification strip and the promo banner off a studio shot."""
    if not is_studio:
        return im, None
    h = im.size[1]
    if h < 200:
        return im, None
    a = np.asarray(im.convert("RGB"))
    dark = a.min(axis=2) < 215
    frac = dark.mean(axis=1)

    bottom = h
    while bottom > 0 and frac[bottom - 1] > 0.85:
        bottom -= 1
    if bottom < 0.8 * h:
        bottom = h

    top = STRIP_TOP if h >= 800 else int(STRIP_TOP * h / 800)
    if top >= bottom:
        return im, None
    return im.crop((0, top, im.size[0], bottom)), (top, bottom)


# ---------------------------------------------------------------- mask work
def blob_stats(mask):
    """Label the mask and measure every blob."""
    if ndimage is None:
        return None
    lab, n = ndimage.label(mask)
    if n == 0:
        return None
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    objs = ndimage.find_objects(lab)
    return lab, n, sizes, objs


def select_blobs(mask, radius):
    """Keep the product, drop promo text, bleeding graphics and background."""
    if ndimage is None or not mask.any():
        return mask, 0

    st = disk(radius)
    opened = ndimage.binary_opening(mask, structure=st)
    lab, n, sizes, objs = blob_stats(mask)
    if lab is None:
        return mask, 0

    core = ndimage.sum(opened, lab, range(1, n + 1))
    h, w = mask.shape

    def touches_edge(ys, xs):
        edges = 0
        if ys.start <= 1:
            edges += 1
        if ys.stop >= h - 1:
            edges += 1
        if xs.start <= 1:
            edges += 1
        if xs.stop >= w - 1:
            edges += 1
        return edges

    keep = np.zeros(n, dtype=bool)
    for i in range(n):
        area = sizes[i]
        if area < MIN_AREA * mask.size:
            continue
        if area > MAX_AREA * mask.size:
            continue
        if core[i] < SOLID_RATIO * area:
            continue
        ys, xs = objs[i]
        if touches_edge(ys, xs) >= 2:
            continue
        keep[i] = True

    if not keep.any():
        # relax: allow blobs that bleed off the edge, keep the big solid ones
        for i in range(n):
            area = sizes[i]
            if area < MIN_AREA * mask.size or area > MAX_AREA * mask.size:
                continue
            if core[i] < SOLID_RATIO * area:
                continue
            keep[i] = True
    if not keep.any():
        return mask, 0

    areas = [sizes[i] for i in range(n) if keep[i]]
    amax = max(areas)
    out = np.zeros_like(mask)
    kept = 0
    for i in range(n):
        if keep[i] and sizes[i] >= KEEP_RATIO * amax:
            out |= (lab == (i + 1))
            kept += 1
    return out, kept


def drop_caption_band(mask):
    """Remove poster text that sits in its own horizontal band.

    A Chinese promo title or a price strip is a wide, short run of blobs that
    is separated from the product by a clear vertical gap.  The product band
    is the one that carries the bulk of the ink, so every other band goes.
    """
    if ndimage is None or not mask.any():
        return mask, 0

    rows = mask.any(axis=1)
    h = len(rows)
    gap = max(2, int(GROUP_GAP * h))

    bands = []
    start = None
    blank = 0
    for y in range(h):
        if rows[y]:
            if start is None:
                start = y
            blank = 0
        else:
            if start is not None:
                blank += 1
                if blank >= gap:
                    bands.append((start, y - blank))
                    start = None
                    blank = 0
    if start is not None:
        bands.append((start, h))
    if len(bands) <= 1:
        return mask, 0

    ink = [mask[a:b].sum() for a, b in bands]
    best = max(range(len(bands)), key=lambda i: ink[i])
    if ink[best] < 0.25 * mask.sum():
        return mask, 0

    out = np.zeros_like(mask)
    out[bands[best][0]:bands[best][1]] = mask[bands[best][0]:bands[best][1]]
    return out, len(bands)


def modal_coverage(pixels, levels=24):
    """Share of a blob that sits on its single most common colour.

    The colour is bucketed before counting: anti-aliased glyph edges and JPEG
    noise would otherwise split a flat panel into a dozen near-identical
    shades and hide the panel behind the noise.
    """
    if len(pixels) == 0:
        return 0.0
    q = pixels // levels
    keys = (q[:, 0].astype(np.int32) << 16) | (q[:, 1].astype(np.int32) << 8) | q[:, 2]
    counts = np.bincount(keys)
    return counts.max() / len(keys)


def drop_chrome(mask, rgb):
    """Drop the graphic furniture of a marketing poster.

    Three shapes are responsible: the wide title bar that sits above the
    product, the rounded callout labels that float beside it and the small
    caption pills at the bottom.  All of them are flat panels - one solid
    colour with a little text on top - so they are easy to spot:

    * a single colour bucket covers most of the blob,
    * the blob is a wide rectangle that fills its own bounding box,
    * and it is clearly smaller than the product it annotates.
    """
    if ndimage is None or not mask.any():
        return mask, 0

    lab, n, sizes, objs = blob_stats(mask)
    if lab is None:
        return mask, 0

    amax = max(sizes)
    dropped = 0
    out = np.zeros_like(mask)
    for i in range(n):
        ys, xs = objs[i]
        area = sizes[i]
        bw, bh = xs.stop - xs.start, ys.stop - ys.start
        aspect = max(bw, bh) / max(1, min(bw, bh))
        solid = area / float(bw * bh)
        sel = lab[ys, xs] == (i + 1)
        pixels = rgb[ys, xs][sel]
        flat = modal_coverage(pixels)
        # a panel: flat colour, wide, filled, and clearly smaller than the product
        if (flat > 0.55 and aspect >= 1.6 and solid >= 0.65
                and area < 0.6 * amax):
            dropped += 1
            continue
        out |= (lab == (i + 1))
    if dropped == 0:
        return mask, 0
    return out, dropped


def crop_flat_bars(im):
    """Trim a solid colour strip that runs along the top or the bottom edge.

    Posters carry a promo banner on the bottom edge ("Fast Sampling - Prompt
    Shipment") and sometimes a solid header on top.  Those strips are one flat
    colour across the full width, which is easy to recognise.
    """
    a = np.asarray(im.convert("RGB"))
    h, w, _ = a.shape
    keys = (a[:, :, 0].astype(np.int32) << 16) | (a[:, :, 1].astype(np.int32) << 8) | a[:, :, 2]
    flat = np.array([np.bincount(row).max() / w for row in keys])

    top = 0
    while top < h and flat[top] > 0.9:
        top += 1
    bottom = h
    while bottom > top and flat[bottom - 1] > 0.9:
        bottom -= 1

    if top >= bottom:
        return im, None
    if top < 0.02 * h and bottom > 0.98 * h:
        return im, None
    return im.crop((0, top, w, bottom)), (top, bottom)


# ---------------------------------------------------------------- assessment
def skin_share(rgb, mask):
    """Share of the cut-out that looks like bare skin."""
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    skin = (r > 95) & (g > 40) & (b > 20) & (r > g) & (r > b) & ((r - g) > 15) & ((r - b) > 15)
    total = mask.sum()
    if total == 0:
        return 0.0
    return float((skin & mask).sum()) / total


def is_degenerate(mask, rgb):
    """True when the cut-out carries no credible product.

    A cut-out that is a handful of thin strokes is a failed matte, not a
    product: keeping the original picture is better than shipping the mess.
    """
    if not mask.any():
        return True
    lab, n, sizes, objs = blob_stats(mask)
    if lab is None:
        return True
    biggest = max(sizes)
    if biggest < 0.02 * mask.size:
        return True
    # The fill ratio is measured against the box of the blob itself, not
    # against the box of the whole mask.  A poster that shows six pouches
    # side by side has a mask that spans the frame, but every pouch is a
    # solid shape - comparing the biggest pouch against the frame would
    # report it as a scatter of strokes and throw the picture away.
    i = int(np.argmax(sizes))
    ys, xs = objs[i]
    h = ys.stop - ys.start
    w = xs.stop - xs.start
    fill = biggest / float(max(1, h * w))
    if fill < 0.18:
        return True
    return False


# ---------------------------------------------------------------- output
def save_square(img, out_path):
    ext = os.path.splitext(out_path)[1].lower()
    if ext in (".jpg", ".jpeg"):
        img.save(out_path, "JPEG", quality=92, subsampling=1, optimize=True)
    elif ext == ".webp":
        img.save(out_path, "WEBP", quality=90, method=5)
    else:
        img.save(out_path)


def compose(rgb, mask, out_path):
    """Trim to the foreground, pad evenly, centre on a pure white square.

    `rgb` holds the colours of the *untouched* picture, not the cut-out
    rembg returns.  A naive cut-out replaces the colour of every background
    pixel with black, so compositing it paints black into every spot where
    the matte is unsure - the see-through gap under a tote handle turns into
    a black arch.  The mask is applied to the original colours instead.
    """
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return None, 0.0
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    fg_area = (x1 - x0) * (y1 - y0) / mask.size
    if fg_area < MIN_FG:
        return None, fg_area

    pad = int(0.045 * max(x1 - x0, y1 - y0))
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(rgb.shape[1], x1 + pad)
    y1 = min(rgb.shape[0], y1 + pad)

    crop_rgb = rgb[y0:y1, x0:x1].astype(np.float32)
    crop_a = mask[y0:y1, x0:x1].astype(np.float32)
    comp = crop_rgb * crop_a[..., None] + 255.0 * (1.0 - crop_a[..., None])
    canvas = Image.fromarray(np.clip(comp, 0, 255).astype("uint8"), "RGB")

    side = max(canvas.size)
    square = Image.new("RGB", (side, side), WHITE)
    square.paste(canvas, ((side - canvas.width) // 2, (side - canvas.height) // 2))
    save_square(square.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS), out_path)
    return (x0, y0, x1, y1), fg_area


def letterbox(im, out_path):
    """Fallback: keep the whole picture, centred on a white square."""
    flat = im.convert("RGB")
    flat.thumbnail((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
    canvas = Image.new("RGB", (OUT_SIZE, OUT_SIZE), WHITE)
    canvas.paste(flat, ((OUT_SIZE - flat.width) // 2, (OUT_SIZE - flat.height) // 2))
    save_square(canvas, out_path)


# ---------------------------------------------------------------- per file
def whiten(src, session, out_path, is_studio, rel=""):
    im = Image.open(src).convert("RGB")

    # the food poster needs its own rule: the copy of the sheet lies on top
    # of the products, so the pouch is rebuilt from its own surface colour
    if rel == FOOD_POSTER:
        pouch, mask = food_poster_pouch(im)
        rgb = np.asarray(pouch)
        bbox, fg = compose(rgb, mask, out_path)
        if bbox is None:
            letterbox(im, out_path)
            return {"status": "letterbox", "fg": round(fg, 3), "file": rel}
        return {"status": "ok", "blobs": 1, "bands": 0, "band": None,
                "chrome": 0, "bars": None, "bbox": bbox, "fg": round(fg, 3),
                "skin": round(skin_share(rgb, mask), 3), "file": rel}

    # The badge boxes are given in the coordinates of the original picture, so
    # the badges are erased before any crop happens.  Patching afterwards
    # would read the box in the cropped frame and silently land on nothing.
    im = patch_badges(im, PATCHES.get(rel, []))
    # the overrides work on the original pixels, so they run before the resize
    im = crop_override(im, rel)
    # rembg cost grows with the input, and the output is 1000px anyway
    if max(im.size) > MATTE_SIZE:
        k = MATTE_SIZE / max(im.size)
        im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
    im, bars = crop_flat_bars(im)
    im, band = band_crop(im, is_studio)

    # The matte is computed on the untouched picture.  A colour based ink
    # detector cannot tell a magenta print patch on the fabric from a magenta
    # promo badge, so patching the ink away first ate the product artwork.
    cut = remove(im.convert("RGBA"), session=session,
                 alpha_matting=False, post_process_mask=False)
    alpha = np.asarray(cut.getchannel("A"))

    mask = alpha > ALPHA_CUT
    if not mask.any():
        mask = alpha > ALPHA_FLOOR

    radius = max(3, min(im.size) // 220)
    mask, blobs = select_blobs(mask, radius)
    mask, bands = drop_caption_band(mask)

    # The colours come from the untouched picture, never from the cut-out
    # rembg returns: a naive cut-out paints every background pixel black.
    rgb = np.asarray(im)
    mask, chrome = drop_chrome(mask, rgb)

    info = {"status": "ok", "blobs": blobs, "bands": bands, "band": band,
            "chrome": chrome, "bars": bars}

    if is_degenerate(mask, rgb):
        info["status"] = "kept"
        info["fg"] = 0.0
        letterbox(im, out_path)
        return info

    bbox, fg = compose(rgb, mask, out_path)
    if bbox is None:
        letterbox(im, out_path)
        info["status"] = "letterbox"
        info["fg"] = round(fg, 3)
        return info
    info["bbox"] = bbox
    info["fg"] = round(fg, 3)
    info["skin"] = round(skin_share(rgb, mask), 3)
    return info


# Pictures that are not product photographs at all: a step-by-step
# illustration and a washing machine scene.  Cutting them up would destroy
# the information they carry, so they keep their original look.
SKIP = {
    "paxdun/non-woven-shopping-bag-04.webp",
    "paxdun/190t-polyester-grocery-foldable-shopping-bag-04.webp",
    # a designed lifestyle composite: the beach scene and the headline banner
    # are part of the artwork, cutting them up would destroy the picture
    "ali-mesh-beach-bag-lifestyle.jpg",
    # the drink bottle in this shot was cut open by an earlier matte run and
    # has been repaired by hand; re-running the matte would break it again
    "ali-cooler-picnic-large-v2.jpg",
}

# ---------------------------------------------------------------- driver
def collect_targets(only, limit, shard=0, shards=1):
    targets = []
    for dirpath, _, files in os.walk(IMGDIR):
        for f in sorted(files):
            if not f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                continue
            if dirpath == IMGDIR and f in NON_PRODUCT:
                continue
            rel = os.path.relpath(os.path.join(dirpath, f), IMGDIR).replace("\\", "/")
            if rel in SKIP:
                continue
            if only and not rel.startswith(only):
                continue
            targets.append(rel)
    targets.sort()
    if shards > 1:
        targets = [t for i, t in enumerate(targets) if i % shards == shard]
    if limit:
        targets = targets[:limit]
    return targets


def run_one(args):
    rel, out_path, apply_in_place, session = args
    src = os.path.join(IMGDIR, rel.replace("/", os.sep))
    if apply_in_place:
        out = src
    else:
        out = out_path
    try:
        r = whiten(src, session, out, rel.startswith("paxdun/") and "-01." in rel, rel)
    except Exception as e:  # noqa: BLE001
        r = {"status": "error", "error": repr(e)}
    r["file"] = rel
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "data", "pilot5"))
    ap.add_argument("--apply", action="store_true", help="overwrite public/images in place")
    ap.add_argument("--only", default="")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--threads", type=int, default=4, help="onnxruntime intra-op threads")
    ap.add_argument("--resume", action="store_true",
                    help="skip files that are already present in --out")
    ap.add_argument("--shard", type=int, default=0, help="index of this shard")
    ap.add_argument("--shards", type=int, default=1, help="total number of shards")
    ap.add_argument("--model", default=MODEL, help="rembg model name")
    args = ap.parse_args()

    targets = collect_targets(args.only, args.limit, args.shard, args.shards)
    if not targets:
        print("no targets")
        return

    # One session for the whole run.  Running several images in parallel was
    # measured to be slower: four BiRefNet copies fight over the same four
    # cores and each one ends up slower than the single image would be.
    #
    # The CPU memory arena is switched off on purpose.  With the default
    # arena the session reserves 10.8 GB of working set (17.5 GB of private
    # commit) for a 1024x1024 swin transformer and never gives it back, which
    # starves the rest of the machine.  Without the arena the same run stays
    # at a flat 407 MB and is not measurably slower (18.1s vs 17.1s per
    # image), because the model allocates the same buffers on every pass.
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = args.threads
    opts.inter_op_num_threads = 1
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    session = new_session(args.model, sess_opts=opts)

    # A resumed run skips the files that are already converted.
    done = set()
    if args.resume:
        for f in os.listdir(args.out) if os.path.isdir(args.out) else []:
            if f.lower().endswith(".jpg"):
                done.add(f)

    report = []
    for i, rel in enumerate(targets, 1):
        if args.apply:
            out = rel
        else:
            out = os.path.join(args.out, rel.replace("/", "__").rsplit(".", 1)[0] + ".jpg")
            os.makedirs(os.path.dirname(out), exist_ok=True)
        if not args.apply and os.path.basename(out) in done:
            continue
        r = run_one((rel, out, args.apply, session))
        report.append(r)
        print(f"[{i}/{len(targets)}] {r['file']:58s} {r.get('status'):9s} "
              f"fg={r.get('fg')} blobs={r.get('blobs')} chrome={r.get('chrome')}", flush=True)

    suffix = "" if args.shards == 1 else f"-{args.shard}"
    rp = os.path.join(ROOT, "data", f"whiten-report{suffix}.json")
    json.dump(report, open(rp, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    ok = sum(1 for r in report if r.get("status") == "ok")
    bad = sum(1 for r in report if r.get("status") != "ok")
    print(f"\n{ok} ok, {bad} fallback/error -> {rp}")


if __name__ == "__main__":
    main()
