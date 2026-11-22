"""Repair the truncated drink bottle in the cooler picnic bag product shot.

What went wrong
---------------
The white-background conversion of this picture cut the glass bottle open.  In
the original poster two drink cans stand in front of the bottle, the neural
matte dropped them, and the cut it left behind sliced the bottle along the
left edge of the front can: everything right of x = 924 was painted over with
background white, so the bottle lost its right wall.

Geometry (measured on the shipped 1000x1000 image)
---------------------------------------------------
The bottle is a symmetrical glass bottle.  Every row that is still intact
proves it, e.g. y=400: left wall 785, right wall 956 -> axis 870.5; y=440:
782 / 959 -> 870.5; y=350: 797 / 944 -> 870.5.  The true right wall is
therefore

    R(y) = 2 * 870.5 - L(y)

with L(y) the left wall the matte left completely untouched.

Repair
------
Only the rows the can actually damaged are touched.  Each of them is rebuilt
from two pieces:

* the wall itself is a copy of the wall of an intact row (row 450), shifted
  so that its glass edge lands on R(y).  The wall of a glass bottle is a
  bright refraction band that fades into the background, and reusing an
  intact row keeps that band identical over the whole repaired height;
* the few pixels between the cut and the wall are a 1:1 horizontal copy of
  the glass just left of the cut, so the condensation texture continues
  without rescaling.

The lime slices live at x = 824..938 on rows 340..445 and are never touched:
the repair starts below them.
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public", "images", "ali-cooler-picnic-large.jpg")
DST = os.path.join(ROOT, "public", "images", "ali-cooler-picnic-large-v2.jpg")

AXIS = 870.5      # measured symmetry axis of the bottle
CUT = 924         # the column the matte sliced the bottle off at
REF_ROW = 450     # a row whose wall is intact and whose lime is gone
REF_X0 = 928      # first column of the reference wall band
REF_LEN = 33      # length of the reference band (928..960, 960 is background)
SEAM = 20         # width of the blend that hides the splice

img = Image.open(SRC).convert("RGB")
a = np.asarray(img).astype(np.float64)
H, W, _ = a.shape
lum = a.max(axis=2)
content = lum < 250
# a single blown-out pixel inside the glass must not break the wall scan
solid = content.copy()
solid[1:-1] |= content[:-2] | content[2:]


def left_wall(y):
    """Leftmost pixel of the bottle at row y (scanning left from the axis)."""
    x = int(AXIS)
    while x > 0 and solid[y, x]:
        x -= 1
    return x + 1


def right_end(y):
    """Rightmost pixel that is not background on row y."""
    x = W - 1
    while x > 0 and not content[y, x]:
        x -= 1
    return x


reference = a[REF_ROW, REF_X0:REF_X0 + REF_LEN]

out = a.copy()
repaired = 0
for y in range(H):
    L = left_wall(y)
    if L <= 0 or L >= AXIS:
        continue
    R = int(round(2 * AXIS - L))
    if R <= CUT + 1 or R > W - 3:
        continue
    # only the rows the can really cut need work
    if right_end(y) >= R - 2:
        continue

    delta = R - CUT
    # the wall, taken from an intact row and shifted onto R(y)
    for x in range(R - REF_LEN + 2, R + 2):
        k = x - R + REF_LEN - 2
        if 0 <= k < REF_LEN:
            out[y, x] = reference[k]
    # the few pixels between the cut and the wall: a 1:1 copy of the glass
    for x in range(CUT + 1, R - REF_LEN + 2):
        src = int(min(max(x - delta, 0), W - 1))
        val = a[y, src]
        if x < CUT + 1 + SEAM and content[y, x] and lum[y, x] > 205:
            w = (x - CUT) / float(SEAM)
            w = w * w * (3.0 - 2.0 * w)     # smoothstep
            val = (1.0 - w) * a[y, x] + w * val
        out[y, x] = val
    repaired += 1

Image.fromarray(np.clip(out, 0, 255).astype("uint8"), "RGB").save(
    DST, "JPEG", quality=92, subsampling=1, optimize=True)
print(f"repaired rows: {repaired} -> {DST}")
