"""Parse the html-mode Alibaba detail pages into a normalised product JSON.

Reads data/ali-html/<id>.html plus data/ali-group-products.json and writes
data/ali-products.json with one entry per product:

    id, slug, title, groupId, groupName, summary, description,
    gallery (main product images), detailImages (supplier description images),
    attributes {name: value}, price {min, max, ladder}, moq, leadTimeDays,
    material, size, features

Usage: python scripts/ali-parse-details.py
"""
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "ali-group-products.json")
HTML_DIR = os.path.join(ROOT, "data", "ali-html")
OUT = os.path.join(ROOT, "data", "ali-products.json")

GROUPS = {
    968146390: "Insulated cooler bag",
    968477080: "Paper shopping bag",
    968505871: "Non woven bag",
    968515445: "Canvas cotton tote bag",
    968770071: "Dress suit cover bag",
    968794035: "Shopping bag",
    969293591: "Foldable shopping bag",
    969307993: "Mesh shopping bag",
    969749187: "Backpack",
    969777945: "Drawstring bag",
    969792352: "Makeup cosmetic bag",
    970920395: "PVC shopping bag",
    974035602: "Crossbody sling bag",
}


def strip_tags(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = (s.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
          .replace("&quot;", '"').replace("&#39;", "'").replace("&nbsp;", " "))
    return re.sub(r"\s+", " ", s).strip()


def slugify(text, maxlen=64):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-").lower()
    if len(text) > maxlen:
        text = text[:maxlen].rsplit("-", 1)[0]
    return text or "product"


def parse_html(txt):
    out = {}

    # ---- title
    m = re.search(r"<h1[^>]*>(.*?)</h1>", txt, re.S)
    title = strip_tags(m.group(1)) if m else ""

    # ---- gallery thumbnails (background-image:url(//s.alicdn.com/@scNN/kf/H..._80x80.jpg))
    gallery = []
    for g in re.findall(
            r'background-image:url\((//s\.alicdn\.com/@sc\d\d/kf/H[0-9a-zA-Z]+\.(?:jpg|png|jpeg|webp))_80x80\.jpg\)',
            txt):
        u = "https:" + g
        if u not in gallery:
            gallery.append(u)

    # ---- supplier description images (module_description -> imageSetDetails)
    detail_images = []
    i = txt.find('"imageSetDetails"')
    if i > 0:
        seg = txt[i:]
        j = seg.find('"details":[')
        endm = re.search(r'"videoId"', seg[j:])
        end = j + endm.start() if endm else len(seg)
        for u in re.findall(r'"url":"(https://[^"]+)"', seg[j:end]):
            if u not in detail_images:
                detail_images.append(u)

    # ---- attribute table (name/value pairs in document order)
    names = [(m.start(), strip_tags(m.group(1)))
             for m in re.finditer(r'data-testid="module-attribute-name-text">([^<]*)<', txt)]
    vals = [(m.start(), strip_tags(m.group(1)))
            for m in re.finditer(r'data-testid="module-attribute-value-text">([^<]*)<', txt)]
    attrs = {}
    ni = 0
    for pos, n in names:
        while ni < len(vals) and vals[ni][0] < pos:
            ni += 1
        v = vals[ni][1] if ni < len(vals) else ""
        if n and n not in attrs:
            attrs[n] = v
    out["attributes"] = attrs

    # ---- key attributes (3-column block) merge (fills gaps)
    for m in re.finditer(
            r'<p class="[^"]*id-break-words[^"]*" title="([^"]{2,40})">(?:</p>|</div>).*?'
            r'data-testid="module-attribute-value-text">([^<]*)<', txt, re.S):
        k, v = strip_tags(m.group(1)), strip_tags(m.group(2))
        if k and v and k not in attrs:
            attrs[k] = v

    # ---- product description bullets
    desc_parts = []
    i = txt.find('"productDescription"')
    if i > 0:
        seg = txt[i:i + 8000]
        for t in re.findall(r'\{"type":"text","text":"((?:[^"\\]|\\.)*)"\}', seg):
            t = t.encode().decode("unicode_escape")
            t = strip_tags(t)
            if t:
                desc_parts.append(t)
    out["descriptionBullets"] = desc_parts

    # ---- price ladder
    prices = []
    m = re.search(r'"productLadderPrices":\[(.*?)\]', txt, re.S)
    if m:
        for pm in re.finditer(r'"dollarPrice":([0-9.]+),"formatPrice":"\$([0-9.]+)"'
                              r'(?:,"localMax":"([^"]*)","localMin":"([^"]*)")?', m.group(1)):
            prices.append({
                "price": float(pm.group(1)),
                "min": pm.group(4),
                "max": pm.group(3),
            })
    out["prices"] = prices
    m2 = re.search(r'"formatLadderPrice":"([^"]+)"', txt)
    out["priceRange"] = m2.group(1) if m2 else ""

    # ---- moq
    moq = None
    m3 = re.search(r'"formatMinOrderQuantity":"([0-9,]+)\s*([A-Za-z]+)"', txt)
    if m3:
        moq = int(m3.group(1).replace(",", ""))
    out["moq"] = moq

    # ---- delivery time
    lead = None
    m4 = re.search(r'"Delivery time"\s*</div>.*?data-testid="module-attribute-value-text">([^<]*)<', txt, re.S)
    if m4:
        dm = re.search(r"(\d+)\s*-\s*(\d+)", strip_tags(m4.group(1)))
        if dm:
            lead = int(dm.group(2))
        else:
            dm = re.search(r"(\d+)", strip_tags(m4.group(1)))
            if dm:
                lead = int(dm.group(1))
    out["leadTimeDays"] = lead

    out["title"] = title
    out["gallery"] = gallery
    out["detailImages"] = detail_images
    return out


def main():
    items = json.load(open(SRC, encoding="utf-8"))
    products = []
    missing = []
    for pid, item in items.items():
        path = os.path.join(HTML_DIR, "%s.html" % pid)
        if not os.path.exists(path) or os.path.getsize(path) < 50000:
            missing.append(pid)
            continue
        txt = open(path, encoding="utf-8", errors="replace").read()
        p = parse_html(txt)
        gid = item.get("groupId")
        p["id"] = pid
        p["groupId"] = gid
        p["groupName"] = GROUPS.get(gid, "")
        p["moqText"] = item.get("moq", "")
        p["fobPrice"] = item.get("fobPriceWithoutUnit", "")
        p["listUrl"] = item.get("url", "")
        p["subject"] = item.get("subject", "")
        if not p["title"]:
            p["title"] = item.get("subject", "")
        p["slug"] = slugify(p["title"])
        products.append(p)

    seen = {}
    for p in products:
        s = p["slug"]
        if s in seen:
            seen[s] += 1
            p["slug"] = "%s-%d" % (s, seen[s])
        else:
            seen[s] = 1

    json.dump(products, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("parsed:", len(products), "missing:", len(missing))
    if missing:
        print("missing ids:", missing[:20])
    with_img = sum(1 for p in products if p["gallery"])
    with_det = sum(1 for p in products if p["detailImages"])
    with_attr = sum(1 for p in products if p["attributes"])
    with_price = sum(1 for p in products if p["prices"])
    print("gallery:%d detail:%d attrs:%d price:%d" % (with_img, with_det, with_attr, with_price))


if __name__ == "__main__":
    main()
