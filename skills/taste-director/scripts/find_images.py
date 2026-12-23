#!/usr/bin/env python3
"""Find photos for every image slot in one go, then pick by number.

Search (one call for all slots):
  python3 find_images.py search research/images/slots.json
  slots.json: [{"slot": "hero", "query": "potter's hands shaping clay on a wheel",
                "orientation": "wide", "kind": "photo"}, ...]
    orientation: wide | tall | square | any   (default any)
    kind: photo | illustration | any           (default photo)
  Searches Openverse (free-licence images, no key), downloads up to 8 candidates per slot
  in parallel, drops broken or small files, and writes numbered contact sheets:
  research/images/sheet-1.png, sheet-2.png, ... Open the sheets, then pick.
  A query that finds too little is tried again with fewer words (never below two).
  A source that answers "too many requests" is skipped for the rest of the run,
  never waited on, and the report names it.
  Without Pillow there are no sheets: open the candidate files it lists instead.
  Exit code 3 means no image source could be reached (no internet, blocked
  egress): follow the playbook's fallback instead of retrying.

Pick:
  python3 find_images.py pick hero=3 studio=1 [--duotone "#2B3625,#DED1C0"] [--grain 0.06] [--treat hero]
  Copies each chosen candidate to assets/<slot>.jpg (max 2000 px), optionally
  with a duotone (dark,light) or grain treatment (both need Pillow), and writes
  research/images/credits.json (source page, creator, licence).
  Without --treat, --duotone/--grain apply to every slot in the call, so run
  pick separately for untreated slots or list only the backdrop slots in --treat.

A second search with new queries for some slots replaces only those slots' candidates.
"""
import json, os, re, shutil, ssl, sys, urllib.error, urllib.parse, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from itertools import zip_longest

try:
    from PIL import Image, ImageDraw, ImageFont, ImageOps
except ImportError:
    Image = None

try:
    import certifi
    SSL_CTX = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    SSL_CTX = None

ROOT = os.environ.get("IMG_ROOT", "research/images")
ASSETS = os.environ.get("IMG_ASSETS", "assets")
UA = "taste-director/0.1 (design research; contact via tastelabs.com)"
PER_SLOT = 8
MIN_SIDE = 600
# A source that answers 429 once is skipped for the rest of the run.
LIMITED = set()
MAX_BYTES = 15 * 1024 * 1024
MAX_PIXELS = 50_000_000
SLOT_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")


# Image sources. Each is one function (query, limit, kind) -> list of candidates
# {url, w, h, title, page, creator, license, license_url}; it raises RateLimited when the
# source says to slow down. To add or remove a source, add or remove its function and its
# entry in PROVIDERS. Results are shown in this order, interleaved.


def openverse(q, n, kind):
    """Openverse: free-licence images, no key."""
    p = {
        "q": q,
        "page_size": n,
        "mature": "false",
        "extension": "jpg,png,webp",
        "license_type": "commercial,modification",
    }
    if kind in ("photo", "illustration"):
        p["category"] = "photograph" if kind == "photo" else "illustration,digitized_artwork"
    d = json.loads(get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(p)))
    out = []
    for r in d.get("results", []):
        url = r.get("url") or ""
        if (r.get("filetype") or "").lower() == "svg" or urllib.parse.urlparse(url).path.lower().endswith(".svg"):
            continue
        out.append({"url": url, "w": r.get("width"), "h": r.get("height"),
                    "title": r.get("title"), "page": r.get("foreign_landing_url"),
                    "creator": r.get("creator"),
                    "license": _format_openverse_license(r.get("license"), r.get("license_version")),
                    "license_url": r.get("license_url") or ""})
    return out


PROVIDERS = [openverse]


def _validate_slot(slot):
    if not isinstance(slot, str) or not SLOT_RE.match(slot) or ".." in slot:
        raise ValueError(f"invalid slot name: {slot!r} (use letters, digits, ., _, -)")
    return slot


def _format_openverse_license(lic, ver):
    code = (lic or "").strip().lower()
    ver = (ver or "").strip()
    if not code:
        return ""
    if code == "cc0":
        return f"CC0 {ver}".strip()
    if code == "pdm":
        return "Public Domain Mark"
    if code == "by" or code.startswith("by-"):
        return f"CC {code.upper()} {ver}".strip()
    return f"{code.upper()} {ver}".strip()


class Unreachable(Exception):
    """The host could not be reached at all: no DNS, no route, refused or blocked egress."""


class RateLimited(Exception):
    """The source said to slow down (HTTP 429)."""


def get(url, timeout=20, max_bytes=None):
    """One attempt, no retries: a rate-limited or failing source is skipped, never waited on."""
    host = urllib.parse.urlparse(url).hostname or ""
    try:
        return _get_once(url, timeout, max_bytes)
    except urllib.error.HTTPError as e:
        if e.code == 429:
            raise RateLimited(f"{host}: HTTP 429") from e
        raise
    except urllib.error.URLError as e:
        if isinstance(e.reason, ssl.SSLError):
            raise
        raise Unreachable(f"{host}: {e.reason}") from e


def _get_once(url, timeout, max_bytes):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout, context=SSL_CTX) as r:
        if max_bytes is not None:
            cl = r.headers.get("Content-Length")
            if cl and cl.isdigit() and int(cl) > max_bytes:
                raise ValueError(f"response too large ({cl} bytes)")
            chunks, total = [], 0
            while True:
                chunk = r.read(65536)
                if not chunk:
                    break
                total += len(chunk)
                if total > max_bytes:
                    raise ValueError(f"response exceeded {max_bytes} bytes")
                chunks.append(chunk)
            return b"".join(chunks)
        return r.read()


def fits(w, h, orientation):
    if not w or not h:
        return True
    r = w / h
    return {"wide": r >= 1.15, "tall": r <= 0.87, "square": 0.75 <= r <= 1.33}.get(orientation, True)


def fetch(job):
    path, c = job
    try:
        data = get(c["url"], timeout=25, max_bytes=MAX_BYTES)
        with open(path, "wb") as f:
            f.write(data)
        if Image is None:
            if not (data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n"):
                raise ValueError("not a JPEG or PNG")
            if c.get("w") and c.get("h") and min(c["w"], c["h"]) < MIN_SIDE:
                raise ValueError(f"too small {(c['w'], c['h'])}")
            return c
        with Image.open(path) as im:
            w, h = im.size
            if min(w, h) < MIN_SIDE:
                raise ValueError(f"too small {(w, h)}")
            if w * h > MAX_PIXELS:
                raise ValueError(f"too many pixels {(w, h)}")
            im.load()
            im = ImageOps.exif_transpose(im).convert("RGB")
            if max(im.size) > 1600:
                im.thumbnail((1600, 1600))
            im.save(path, "JPEG", quality=88)
            c["w"], c["h"] = im.size
        return c
    except Exception as e:
        if os.path.exists(path):
            os.remove(path)
        return {**c, "error": _reason(e)}


def _reason(e):
    if isinstance(e, urllib.error.HTTPError):
        return f"HTTP {e.code}"
    if isinstance(e, ValueError) and str(e).startswith("too small"):
        return "too small"
    return type(e).__name__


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
    if Image is None:
        return []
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
                with Image.open(c["file"]) as im:
                    im = im.copy()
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
    with open(slots_file) as f:
        slots = json.load(f)
    for s in slots:
        _validate_slot(s.get("slot"))
    os.makedirs(os.path.join(ROOT, "cand"), exist_ok=True)
    idx_path = os.path.join(ROOT, "index.json")
    if os.path.exists(idx_path):
        with open(idx_path) as f:
            index = json.load(f)
    else:
        index = {}

    def lookup(q, k):
        found, errors, tried, unreachable = [], [], 0, 0
        for provider in PROVIDERS:
            name = provider.__name__
            if name in LIMITED:
                continue
            tried += 1
            try:
                found += [{**c, "src": name} for c in provider(q, 20, k)]
            except RateLimited:
                LIMITED.add(name)
                errors.append(f"{name}: rate-limited")
            except Unreachable as e:
                unreachable += 1
                errors.append(f"unreachable ({str(e)[:80]})")
            except Exception as e:
                errors.append(f"{name}: {type(e).__name__}: {str(e)[:80]}")
        return found, errors, tried > 0 and unreachable == tried

    def find(s):
        q, o, k = s["query"], s.get("orientation", "any"), s.get("kind", "photo")
        found, errors, offline = lookup(q, k)
        # The sources need every word to match, so a precise query often finds almost
        # nothing: drop words from the end, keeping two so the subject stays specific.
        words = q.split()
        while not offline and len(found) < 3 and len(words) > 2:
            words = words[:-1]
            more, errs, offline = lookup(" ".join(words), k)
            if more:
                q = " ".join(words)
            found += more
            errors += errs
        seen, keep = set(), []
        # interleave sources so each gets a chance in the first tiles
        by_src = [[c for c in found if c["src"] == p.__name__] for p in PROVIDERS]
        mixed = [c for row in zip_longest(*by_src) for c in row if c]
        for c in mixed:
            if c.get("url") and c["url"] not in seen:
                seen.add(c["url"]); keep.append(c)
        # the slot's orientation first; others can still be cropped with object-fit
        keep.sort(key=lambda c: not fits(c.get("w"), c.get("h"), o))
        return s, q, keep[:PER_SLOT + 4], errors, offline

    with ThreadPoolExecutor(2) as ex:
        results = list(ex.map(find, slots))
    if results and all(offline for *_, offline in results):
        print("No image source could be reached (no internet or blocked egress):")
        print("\n".join(sorted({e for *_, errs, _ in results for e in errs})))
        print("Do not retry. Use the playbook's fallback for every image slot.")
        sys.exit(3)
    report, listing = [], []
    for s, used_q, cands, errors, _ in results:
        slot = _validate_slot(s["slot"])
        cand_dir = os.path.join(ROOT, "cand")
        pat = re.compile(rf"^{re.escape(slot)}-\d+\.jpg$")
        for f in os.listdir(cand_dir):
            if pat.match(f):
                os.remove(os.path.join(cand_dir, f))
        jobs = [(os.path.join(cand_dir, f"{slot}-{i}.jpg"), c) for i, c in enumerate(cands)]
        with ThreadPoolExecutor(8) as ex:
            got = list(ex.map(fetch, jobs))
        ok = [dict(c, file=p) for (p, _), c in zip(jobs, got) if "error" not in c]
        for p in [c["file"] for c in ok[PER_SLOT:]]:
            os.remove(p)
        ok = ok[:PER_SLOT]
        for n, c in enumerate(ok, 1):
            c["n"] = n
            listing.append(f"  {slot}={n}  {c['file']}  {c['src']} {c.get('w')}x{c.get('h')}")
        index[slot] = {"query": used_q, "orientation": s.get("orientation", "any"),
                       "kind": s.get("kind", "photo"), "candidates": ok}
        notes = []
        if used_q != s["query"]:
            notes.append(f"searched as \"{used_q}\"")
        failed = Counter(c["error"] for c in got if "error" in c)
        if failed and not ok:
            notes.append("downloads failed: " + ", ".join(f"{n} {why}" for why, n in failed.items()))
        if errors:
            notes.append("search errors: " + "; ".join(errors))
        report.append(f"{slot}: {len(ok)} candidates" + (f" ({'; '.join(notes)})" if notes else ""))
    if LIMITED:
        report.append(f"rate-limited for now: {', '.join(sorted(LIMITED))} (try again in a few minutes, or use the playbook's next source)")
    with open(idx_path, "w") as f:
        json.dump(index, f, indent=1)
    names = sheets(index)
    print("\n".join(report))
    if names:
        print("Contact sheets (open each, then pick by number):")
        print("\n".join(names))
    else:
        print("Pillow is not installed, so there are no contact sheets. Open each candidate, then pick by number:")
        print("\n".join(listing))


def hexrgb(h):
    h = h.strip().lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def pick(args):
    duo = grain = treat = None
    picks = []
    it = iter(args)
    for a in it:
        if a == "--duotone":
            duo = [hexrgb(x) for x in next(it).split(",")]
        elif a == "--grain":
            grain = float(next(it))
        elif a == "--treat":
            treat = {s.strip() for s in next(it).split(",") if s.strip()}
        else:
            picks.append(a)
    with open(os.path.join(ROOT, "index.json")) as f:
        index = json.load(f)
    os.makedirs(ASSETS, exist_ok=True)
    cred_path = os.path.join(ROOT, "credits.json")
    if os.path.exists(cred_path):
        with open(cred_path) as f:
            credits = json.load(f)
    else:
        credits = {}
    for p in picks:
        slot, n = p.split("=", 1)
        slot = _validate_slot(slot)
        c = next((c for c in index[slot]["candidates"] if c["n"] == int(n)), None)
        if c is None:
            sys.exit(f"{slot} has no candidate #{n}")
        if Image is None:
            if duo or grain:
                print(f"{slot}: Pillow is not installed, so no duotone or grain was applied")
            out = os.path.join(ASSETS, slot + os.path.splitext(c["file"])[1])
            shutil.copyfile(c["file"], out)
            credits[slot] = {k: c.get(k) for k in ("title", "page", "creator", "license", "license_url", "src")} | {"file": out}
            with open(cred_path, "w") as f:
                json.dump(credits, f, indent=1)
            print(f"{slot} <- #{n} {c['src']} {(c.get('title') or '')[:60]} -> {out}")
            continue
        im = Image.open(c["file"]).convert("RGB")
        im.thumbnail((2000, 2000))
        apply_fx = treat is None or slot in treat
        if apply_fx and duo:
            im = ImageOps.colorize(ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1), duo[0], duo[1])
        if apply_fx and grain:
            noise = Image.effect_noise(im.size, 64).convert("RGB")
            im = Image.blend(im, noise, grain)
        out = os.path.join(ASSETS, f"{slot}.jpg")
        im.save(out, "JPEG", quality=86)
        credits[slot] = {k: c.get(k) for k in ("title", "page", "creator", "license", "license_url", "src")} | {"file": out}
        with open(cred_path, "w") as f:
            json.dump(credits, f, indent=1)
        print(f"{slot} <- #{n} {c['src']} {(c.get('title') or '')[:60]} -> {out}")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "search":
        search(sys.argv[2])
    elif len(sys.argv) >= 3 and sys.argv[1] == "pick":
        pick(sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
