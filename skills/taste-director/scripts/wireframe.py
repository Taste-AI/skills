#!/usr/bin/env python3
"""Draw a page's layout as boxes from its full-page screenshot (needs Pillow, no internet).

  python3 wireframe.py research/refs/layout-full.png --out research/components/wireframe

First it splits the page into bands, runs of rows that share one background colour,
split again at tall empty gaps. Then it cuts each band at empty gaps, across and
down, until nothing splits. A box with many colours is drawn as media; any other
box is drawn as text lines. Sizes are given at 1440 px wide, whatever the
screenshot's width.

Writes:
  <out>.svg        the boxes, with no text or colour
  <out>.txt        the same boxes as an indented list, one numbered band per section
  <out>-check.png  the screenshot with the bands and boxes outlined on it, to check the drawing

The boxes have no names (it cannot tell a heading from a button): name the bands
from the extraction's `sections`. Exit code 2 means Pillow is missing or the image
cannot be read.
"""
import argparse
import sys
from collections import Counter
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    print("wireframe.py needs Pillow: run `pip install pillow` and try again", file=sys.stderr)
    sys.exit(2)

WORK_W = 240       # the screenshot is read at this width: 1 px here is 6 px at 1440
OUT_W = 1440
K = OUT_W / WORK_W
TOL = 18           # two colours closer than this on every channel count as one background
MIN_BAND = 7       # 40 px at 1440: a shorter run of one colour joins the band above
BAND_GAP = 16      # 96 px at 1440: an empty run this tall starts a new band
CUT_GAP = 3        # 18 px at 1440: an empty gap this wide or tall splits a box
MAX_DEPTH = 8


def dist(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]), abs(a[2] - b[2]))


def quant(c):
    return (c[0] // 8 * 8, c[1] // 8 * 8, c[2] // 8 * 8)


def find_bands(px, w, h):
    rows = []
    for y in range(h):
        row = [px[x, y] for x in range(w)]
        bg = Counter(quant(c) for c in row).most_common(1)[0][0]
        rows.append((bg, sum(1 for c in row if dist(c, bg) > TOL) / w))
    runs, start = [], 0
    for y in range(1, h + 1):
        if y == h or dist(rows[y][0], rows[start][0]) > TOL:
            runs.append([start, y, rows[start][0]])
            start = y
    merged = []
    for r in runs:
        if merged and (r[1] - r[0] < MIN_BAND or dist(r[2], merged[-1][2]) <= TOL):
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    bands = []
    for s, e, bg in merged:
        cur, empty = s, 0
        for y in range(s, e):
            empty = empty + 1 if rows[y][1] < 0.004 else 0
            if empty == BAND_GAP and y - empty + 1 - cur > MIN_BAND:
                bands.append((cur, y - empty + 1, bg))
                cur = y - empty + 1
        bands.append((cur, e, bg))
    return [b for b in bands if b[1] - b[0] >= 2]


def spans(flags):
    out, start, empty = [], None, 0
    for i, f in enumerate(flags + [False] * CUT_GAP):
        if f:
            start = i if start is None else start
            empty = 0
        else:
            empty += 1
            if start is not None and empty == CUT_GAP:
                out.append((start, i - CUT_GAP + 1))
                start = None
    return out


def cut(px, x0, y0, x1, y1, depth):
    bg = Counter(quant(px[x, y]) for y in range(y0, y1) for x in range(x0, x1)).most_common(1)[0][0]
    ink = lambda x, y: dist(px[x, y], bg) > TOL
    rows = [any(ink(x, y) for x in range(x0, x1)) for y in range(y0, y1)]
    if not any(rows):
        return None
    top, bottom = rows.index(True), len(rows) - rows[::-1].index(True)
    y0, y1, rows = y0 + top, y0 + bottom, rows[top:bottom]
    cols = [any(ink(x, y) for y in range(y0, y1)) for x in range(x0, x1)]
    left, right = cols.index(True), len(cols) - cols[::-1].index(True)
    x0, x1 = x0 + left, x0 + right
    node = {"box": (x0, y0, x1, y1), "kids": []}
    if depth < MAX_DEPTH and y1 - y0 > 2 and x1 - x0 > 2:
        for parts, across in ((spans(rows), True), (spans(cols[left:right]), False)):
            if len(parts) > 1:
                for a, b in parts:
                    kid = cut(px, x0, y0 + a, x1, y0 + b, depth + 1) if across else cut(px, x0 + a, y0, x0 + b, y1, depth + 1)
                    if kid:
                        node["kids"].append(kid)
                if node["kids"]:
                    return node
                break
    colours = Counter(quant(px[x, y]) for y in range(y0, y1) for x in range(x0, x1))
    inked = sum(n for c, n in colours.items() if dist(c, bg) > TOL) / ((x1 - x0) * (y1 - y0))
    tall = (y1 - y0) * K > 160
    node["kind"] = "media" if (len(colours) > 40 and inked > 0.35) or (tall and inked > 0.6) else "text"
    node["lines"] = sum(1 for i, r in enumerate(rows) if r and (i == 0 or not rows[i - 1])) if node["kind"] == "text" else 0
    return node


def at1440(box):
    x0, y0, x1, y1 = (round(v * K) for v in box)
    return x0, y0, x1 - x0, y1 - y0


def draw(nodes, svg, txt, outline, depth=1):
    for n in nodes:
        x, y, w, h = at1440(n["box"])
        ind = "  " * depth
        if n["kids"]:
            if depth <= 2:
                svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#999"/>')
            txt.append(f"{ind}group  {w}x{h} at {x},{y}")
            draw(n["kids"], svg, txt, outline, depth + 1)
        elif n["kind"] == "media":
            svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f0f0f0" stroke="#888"/>')
            svg.append(f'<path d="M{x} {y}L{x + w} {y + h}M{x + w} {y}L{x} {y + h}" stroke="#bbb" fill="none"/>')
            txt.append(f"{ind}media  {w}x{h} at {x},{y}")
            outline.append(("media", n["box"]))
        else:
            lines = max(1, n["lines"])
            lh = h / lines
            for j in range(min(lines, 30)):
                lw = w * (0.6 if j == lines - 1 and lines > 1 else 1)
                svg.append(f'<rect x="{x}" y="{y + j * lh + lh * 0.2:.1f}" width="{lw:.1f}" height="{max(2, lh * 0.55):.1f}" fill="#cfcfcf" rx="1"/>')
            txt.append(f"{ind}text  {w}x{h} at {x},{y}, {lines} line{'s' if lines > 1 else ''}")
            outline.append(("text", n["box"]))


def main():
    ap = argparse.ArgumentParser(description="Draw a page's layout as boxes from its full-page screenshot.")
    ap.add_argument("image", help="the full-page screenshot, for example research/refs/layout-full.png")
    ap.add_argument("--out", default="wireframe", help="output path without extension")
    a = ap.parse_args()
    try:
        im = Image.open(a.image).convert("RGB")
    except Exception as e:
        print(f"cannot read {a.image}: {e}", file=sys.stderr)
        return 2
    small = im.resize((WORK_W, max(1, round(im.height * WORK_W / im.width))), Image.BILINEAR)
    px = small.load()
    height = round(small.height * K)
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {OUT_W} {height}" width="{OUT_W}" height="{height}">',
           '<rect width="100%" height="100%" fill="#fff"/>']
    txt, bands, outline = [f"from a {im.width}x{im.height} screenshot, sizes scaled to {OUT_W} px wide"], find_bands(px, small.width, small.height), []
    for i, (s, e, bg) in enumerate(bands, 1):
        node = cut(px, 0, s, small.width, e, 1)
        y, h = round(s * K), round((e - s) * K)
        svg.append(f'<rect x="0" y="{y}" width="{OUT_W}" height="{h}" fill="none" stroke="#333" stroke-width="2"/>')
        txt.append(f"band {i}  y {y}, {h} px tall, background #{bg[0]:02x}{bg[1]:02x}{bg[2]:02x}")
        if node:
            draw(node["kids"] or [node], svg, txt, outline)
    svg.append("</svg>")
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    Path(f"{out}.svg").write_text("\n".join(svg))
    Path(f"{out}.txt").write_text("\n".join(txt) + "\n")

    scale = 720 / im.width
    check = im.resize((720, max(1, round(im.height * scale))), Image.BILINEAR)
    pen = ImageDraw.Draw(check)
    f = im.width / WORK_W * scale
    for kind, (x0, y0, x1, y1) in outline:
        pen.rectangle([x0 * f, y0 * f, x1 * f, y1 * f], outline=(230, 0, 120) if kind == "media" else (0, 110, 255), width=2)
    for s, e, _ in bands:
        pen.rectangle([0, s * f, check.width - 1, e * f], outline=(0, 0, 0), width=3)
    check.save(f"{out}-check.png")
    print(f"{len(bands)} bands, {len(outline)} boxes from a {im.width}x{im.height} screenshot: "
          f"{out}.svg, {out}.txt, {out}-check.png")
    return 0


if __name__ == "__main__":
    sys.exit(main())
