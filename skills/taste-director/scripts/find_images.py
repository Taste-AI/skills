#!/usr/bin/env python3
"""Find photos for every image slot in one go, then pick by number.

Search (one call for all slots):
  python3 find_images.py search research/images/slots.json
  slots.json: [{"slot": "hero", "query": "potter's hands shaping clay on a wheel",
                "orientation": "wide", "kind": "photo"}, ...]
    orientation: wide | tall | square | any   (default any)
    kind: photo | illustration | any           (default photo)
  Searches Wikimedia Commons and Openverse (free-licence photos, no key), downloads up
  to 8 candidates per slot in parallel, drops broken or small files, and writes
  numbered contact sheets: research/images/sheet-1.png, sheet-2.png, ...
  Open the sheets, then pick.

Pick:
  python3 find_images.py pick hero=3 studio=1 [--duotone "#2B3625,#DED1C0"] [--grain 0.06]
  Copies each chosen candidate to assets/<slot>.jpg (max 2000 px), optionally
  with a duotone (dark,light) or grain treatment, and writes
  research/images/credits.json (source page, creator, licence).

A second search with new queries for some slots replaces only those slots' candidates.
"""
import json, os, sys, shutil, subprocess, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

try:
    from PIL import Image, ImageDraw, ImageFont, ImageOps
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--user", "pillow"], check=False)
    from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.environ.get("IMG_ROOT", "research/images")
ASSETS = os.environ.get("IMG_ASSETS", "assets")
UA = "taste-creative-director/0.1 (design research; contact via tastelabs.com)"
PER_SLOT = 8
MIN_SIDE = 700


def get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def commons(q, n):
    p = {"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
         "gsrsearch": f"{q} filetype:bitmap", "gsrlimit": n, "prop": "imageinfo",
         "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1280}
    d = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)))
    out = []
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 99))
    for pg in pages:
        ii = (pg.get("imageinfo") or [{}])[0]
        if ii.get("mime") not in ("image/jpeg", "image/png"):
            continue
        md = ii.get("extmetadata", {})
        val = lambda k: (md.get(k) or {}).get("value", "")
        out.append({"src": "commons", "url": ii.get("thumburl") or ii.get("url"),
                    "w": ii.get("width"), "h": ii.get("height"), "title": pg["title"],
                    "page": ii.get("descriptionurl"), "creator": val("Artist")[:200],
                    "license": val("LicenseShortName")})
    return out


def openverse(q, n, kind, orientation):
    p = {"q": q, "page_size": n, "mature": "false"}
    if kind in ("photo", "illustration"):
        p["category"] = "photograph" if kind == "photo" else "illustration,digitized_artwork"
    d = json.loads(get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(p)))
    return [{"src": "openverse", "url": r.get("url"), "w": r.get("width"), "h": r.get("height"),
             "title": r.get("title"), "page": r.get("foreign_landing_url"),
             "creator": r.get("creator"), "license": f"CC {r.get('license','').upper()} {r.get('license_version') or ''}".strip()}
            for r in d.get("results", [])]


def fits(w, h, orientation):
    if not w or not h:
        return True
    r = w / h
    return {"wide": r >= 1.15, "tall": r <= 0.87, "square": 0.75 <= r <= 1.33}.get(orientation, True)


def fetch(job):
    path, c = job
    try:
        data = get(c["url"], timeout=25)
        with open(path, "wb") as f:
            f.write(data)
        im = Image.open(path)
        im.load()
        im = ImageOps.exif_transpose(im).convert("RGB")
        if min(im.size) < MIN_SIDE:
            raise ValueError(f"too small {im.size}")
        if max(im.size) > 1600:
            im.thumbnail((1600, 1600))
        im.save(path, "JPEG", quality=88)
        c["w"], c["h"] = im.size
        return c
    except Exception as e:
        if os.path.exists(path):
            os.remove(path)
        return {"error": f"{type(e).__name__}: {str(e)[:80]}", **c}


def font(size):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def sheets(index):
    """One row per slot, numbered tiles; 4 slots per sheet so each tile stays readable."""
    for f in os.listdir(ROOT):
        if f.startswith("sheet-"):
            os.remove(os.path.join(ROOT, f))
    slots = list(index)
    tw, th, pad, head = 300, 220, 10, 34
    f_big, f_small = font(22), font(14)
    names = []
    for s in range(0, len(slots), 4):
        group = slots[s:s + 4]
        W = pad + PER_SLOT * (tw + pad)
        H = pad + len(group) * (head + th + 22 + pad)
        sheet = Image.new("RGB", (W, H), "white")
        d = ImageDraw.Draw(sheet)
        y = pad
        for slot in group:
            info = index[slot]
            d.text((pad, y + 4), f"{slot}  ·  “{info['query']}”  ({info['orientation']})", fill="black", font=f_big)
            y += head
            x = pad
            for c in info["candidates"]:
                im = Image.open(c["file"])
                im.thumbnail((tw, th))
                sheet.paste(im, (x + (tw - im.width) // 2, y + (th - im.height) // 2))
                d.rectangle([x, y + th + 2, x + 34, y + th + 22], fill="black")
                d.text((x + 6, y + th + 3), str(c["n"]), fill="white", font=f_small)
                d.text((x + 42, y + th + 4), f"{c['src']} {c['w']}×{c['h']}", fill="#555", font=f_small)
                x += tw + pad
            if not info["candidates"]:
                d.text((pad, y + th // 2), "no usable results: search again with other words", fill="#b00", font=f_small)
            y += th + 22 + pad
        name = os.path.join(ROOT, f"sheet-{s // 4 + 1}.png")
        sheet.save(name)
        names.append(name)
    return names


def search(slots_file):
    slots = json.load(open(slots_file))
    os.makedirs(os.path.join(ROOT, "cand"), exist_ok=True)
    idx_path = os.path.join(ROOT, "index.json")
    index = json.load(open(idx_path)) if os.path.exists(idx_path) else {}

    def find(s):
        q, o, k = s["query"], s.get("orientation", "any"), s.get("kind", "photo")
        found, errors = [], []
        for fn in (lambda: openverse(q, 20, k, o), lambda: commons(q, 20)):
            try:
                found += fn()
            except Exception as e:
                errors.append(f"{type(e).__name__}: {str(e)[:80]}")
        seen, keep = set(), []
        # interleave sources so both get a chance in the first tiles
        ov = [c for c in found if c["src"] == "openverse"]
        cm = [c for c in found if c["src"] == "commons"]
        for c in [x for pair in zip(ov, cm) for x in pair] + ov[len(cm):] + cm[len(ov):]:
            if c.get("url") and c["url"] not in seen:
                seen.add(c["url"]); keep.append(c)
        # the slot's orientation first; others can still be cropped with object-fit
        keep.sort(key=lambda c: not fits(c.get("w"), c.get("h"), o))
        return s, keep[:PER_SLOT + 4], errors

    with ThreadPoolExecutor(4) as ex:
        results = list(ex.map(find, slots))
    report = []
    for s, cands, errors in results:
        slot = s["slot"]
        for f in os.listdir(os.path.join(ROOT, "cand")):
            if f.startswith(slot + "-"):
                os.remove(os.path.join(ROOT, "cand", f))
        jobs = [(os.path.join(ROOT, "cand", f"{slot}-{i}.jpg"), c) for i, c in enumerate(cands)]
        with ThreadPoolExecutor(8) as ex:
            got = list(ex.map(fetch, jobs))
        ok = [dict(c, file=p) for (p, _), c in zip(jobs, got) if "error" not in c][:PER_SLOT]
        for n, c in enumerate(ok, 1):
            c["n"] = n
        index[slot] = {"query": s["query"], "orientation": s.get("orientation", "any"),
                       "kind": s.get("kind", "photo"), "candidates": ok}
        report.append(f"{slot}: {len(ok)} candidates" + (f" (search errors: {'; '.join(errors)})" if errors else ""))
    json.dump(index, open(idx_path, "w"), indent=1)
    names = sheets(index)
    print("\n".join(report))
    print("Contact sheets (open each, then pick by number):")
    print("\n".join(names))


def hexrgb(h):
    h = h.strip().lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def pick(args):
    duo = grain = None
    picks = []
    it = iter(args)
    for a in it:
        if a == "--duotone":
            duo = [hexrgb(x) for x in next(it).split(",")]
        elif a == "--grain":
            grain = float(next(it))
        else:
            picks.append(a)
    index = json.load(open(os.path.join(ROOT, "index.json")))
    os.makedirs(ASSETS, exist_ok=True)
    cred_path = os.path.join(ROOT, "credits.json")
    credits = json.load(open(cred_path)) if os.path.exists(cred_path) else {}
    for p in picks:
        slot, n = p.split("=")
        c = next(c for c in index[slot]["candidates"] if c["n"] == int(n))
        im = Image.open(c["file"]).convert("RGB")
        im.thumbnail((2000, 2000))
        if duo:
            im = ImageOps.colorize(ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1), duo[0], duo[1])
        if grain:
            import random
            noise = Image.effect_noise(im.size, 64).convert("RGB")
            im = Image.blend(im, noise, grain)
        out = os.path.join(ASSETS, f"{slot}.jpg")
        im.save(out, "JPEG", quality=86)
        credits[slot] = {k: c.get(k) for k in ("title", "page", "creator", "license", "src")} | {"file": out}
        print(f"{slot} <- #{n} {c['src']} {c.get('title','')[:60]} -> {out}")
    json.dump(credits, open(cred_path, "w"), indent=1)


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "search":
        search(sys.argv[2])
    elif len(sys.argv) >= 3 and sys.argv[1] == "pick":
        pick(sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
