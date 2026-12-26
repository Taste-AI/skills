#!/usr/bin/env node
/**
 * wireframe.js — extract a page's layout skeleton, stripped of text and color.
 *
 *   npm i playwright && npx playwright install chromium
 *   node wireframe.js https://example.com --width 1440 --out example
 *
 * Outputs: <out>.svg   (wireframe diagram)
 *          <out>.txt   (indented component tree)
 *          <out>.json  (raw pruned tree, if you want to render it yourself)
 */

const fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const url = args.find(a => !a.startsWith('--'));
if (!url) {
  console.error('usage: node wireframe.js <url> [--width 1440] [--out name] [--min-area 0.0004] [--depth 10]');
  process.exit(1);
}
const flag = (name, def) => {
  const i = args.indexOf('--' + name);
  return i > -1 && args[i + 1] ? args[i + 1] : def;
};
const WIDTH    = +flag('width', 1440);
const OUT      = flag('out', 'wireframe');
const MIN_AREA = +flag('min-area', 0.0004);   // fraction of page area
const MAX_DEPTH= +flag('depth', 10);
const WAIT     = flag('wait', 'networkidle');  // load|domcontentloaded for sites that never go network-idle
const SETTLE   = +flag('settle', 0);

/* ------------------------------------------------------------------ */
/* 1. Runs inside the page: walk the DOM, keep geometry + semantics    */
/* ------------------------------------------------------------------ */

function extractInPage({ minAreaFrac, maxDepth }) {
  const de = document.documentElement;
  const PAGE = { w: de.scrollWidth, h: de.scrollHeight };
  const MIN_AREA = minAreaFrac * PAGE.w * PAGE.h;

  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'LINK', 'META', 'BR', 'HR', 'OPTION']);

  const BY_ROLE = {
    banner: 'header', navigation: 'nav', main: 'main', contentinfo: 'footer',
    complementary: 'aside', search: 'search', dialog: 'modal', alertdialog: 'modal',
    tablist: 'tabs', menu: 'menu', menubar: 'menu', table: 'table', grid: 'table',
    list: 'list', button: 'button', link: 'link', img: 'media',
    textbox: 'field', combobox: 'field', searchbox: 'field', checkbox: 'field', radio: 'field',
  };
  const BY_TAG = {
    HEADER: 'header', NAV: 'nav', MAIN: 'main', ASIDE: 'aside', FOOTER: 'footer',
    FORM: 'form', TABLE: 'table', DIALOG: 'modal', SECTION: 'section', ARTICLE: 'article',
    UL: 'list', OL: 'list', IFRAME: 'embed', OBJECT: 'embed',
    IMG: 'media', PICTURE: 'media', VIDEO: 'media', CANVAS: 'media', SVG: 'icon',
    BUTTON: 'button', INPUT: 'field', SELECT: 'field', TEXTAREA: 'field', LABEL: 'label',
  };

  const cls = el => (el.getAttribute('class') || '').trim();

  function kindOf(el) {
    const tag = el.tagName.toUpperCase();
    const role = (el.getAttribute('role') || '').toLowerCase();
    if (BY_ROLE[role]) return BY_ROLE[role];
    if (BY_TAG[tag]) return BY_TAG[tag];
    if (/^H[1-6]$/.test(tag)) return 'heading';
    if (tag === 'A') return /\b(btn|button|cta)\b/i.test(cls(el)) ? 'button' : 'link';
    return null;                                 // generic container
  }

  // text that belongs to *this* element, not a descendant
  const ownText = el => Array.from(el.childNodes)
    .filter(n => n.nodeType === 3)
    .map(n => n.textContent)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  function walk(el, depth, sd) {
    if (SKIP.has(el.tagName.toUpperCase())) return [];
    if (depth > 80) return [];                     // runaway-nesting guard

    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return [];

    const r = el.getBoundingClientRect();
    const box = {
      x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY),
      w: Math.round(r.width), h: Math.round(r.height),
    };
    if (box.w < 3 || box.h < 3) return [];
    if (box.y > PAGE.h + 200 || box.x > PAGE.w + 200) return [];   // parked off-canvas

    const kind = kindOf(el);
    const text = ownText(el);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4 || 16;

    // leaves: don't descend into icons/media/fields
    const atomic = kind === 'icon' || kind === 'media' || kind === 'field' || kind === 'embed';
    const atCap = sd >= maxDepth;
    let kids = [];
    if (!atomic && !atCap) {
      const src = el.shadowRoot
        ? [...el.shadowRoot.children, ...el.children]   // pierce shadow DOM
        : [...el.children];
      // the budget counts structural levels; pass-through wrappers are free,
      // else deeply-nested themes exhaust it before reaching any content
      const structural = kind !== null || src.length >= 2;
      kids = src.flatMap(c => walk(c, depth + 1, sd + (structural ? 1 : 0)));
    }

    const node = {
      kind, tag: el.tagName.toLowerCase(), box, depth: sd,
      lines: text ? Math.max(1, Math.round(box.h / lh)) : 0,
      pinned: cs.position === 'fixed' || cs.position === 'sticky',
      flow: cs.display.includes('grid') ? 'grid'
          : cs.display.includes('flex') ? (cs.flexDirection.startsWith('row') ? 'row' : 'col')
          : null,
      // signature for repeat detection: shape + structure, never content
      sig: [kind || 'box', cls(el).split(/\s+/)[0] || '', box.w, box.h,
            kids.map(k => k.kind || 'box').join('.')].join('|'),
      kids,
    };

    const semantic = kind !== null;
    const textLeaf = node.lines > 0 && kids.length === 0;
    const container = kids.length >= 2 && box.w * box.h >= MIN_AREA;
    // a lone child that doesn't fill its wrapper means the wrapper is the real
    // slot (card footprint, gutter); only co-extensive wrappers are pass-through
    const framing = kids.length === 1 && box.w * box.h >= MIN_AREA
      && (Math.abs(kids[0].box.h - box.h) > 4 || Math.abs(kids[0].box.w - box.w) > 4);
    // hitting the budget must truncate the subtree, never delete it
    const truncated = atCap && el.children.length > 0 && box.w * box.h >= MIN_AREA;
    if (truncated) node.truncated = true;

    // the pruning rule: anything that isn't one of these dissolves,
    // and its children get promoted to the parent's level
    if (semantic || textLeaf || container || framing || truncated) return [node];
    return kids;
  }

  return { page: PAGE, tree: walk(document.body, 0, 0) };
}

/* ------------------------------------------------------------------ */
/* 2. Node side: collapse repeated siblings, render SVG + tree         */
/* ------------------------------------------------------------------ */

function collapseRepeats(nodes) {
  const out = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.kids = collapseRepeats(n.kids || []);
    let run = 1;
    while (i + run < nodes.length && nodes[i + run].sig === n.sig) run++;
    if (run >= 3) n.repeat = run;      // label the run, but keep every member:
    out.push(n);                       // siblings differ in position, not shape
    for (let k = 1; k < run; k++) {
      nodes[i + k].kids = collapseRepeats(nodes[i + k].kids || []);
      out.push(nodes[i + k]);
    }
    i += run - 1;
  }
  return out;
}

const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));

function toSVG(root, page) {
  const parts = [];
  const GRAY = d => `hsl(0 0% ${Math.min(20 + d * 7, 62)}%)`;
  const LANDMARK = new Set(['header', 'nav', 'main', 'aside', 'footer', 'form', 'section', 'article', 'modal']);

  const draw = n => {
    const { x, y, w, h } = n.box;
    const kind = n.kind || 'box';
    const stroke = GRAY(n.depth);
    const strong = LANDMARK.has(kind);

    if (kind === 'media' || kind === 'embed') {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f0f0f0" stroke="#888"/>`);
      parts.push(`<path d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}" stroke="#bbb" fill="none"/>`);
    } else if (n.lines > 0 && !(n.kids || []).length) {
      // text → placeholder bars, last one short, like a real wireframe
      const lh = h / n.lines;
      for (let i = 0; i < Math.min(n.lines, 40); i++) {
        const bw = i === n.lines - 1 && n.lines > 1 ? w * 0.55 : w;
        const bh = Math.max(2, lh * 0.55);
        parts.push(`<rect x="${x}" y="${(y + i * lh + lh * 0.2).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${kind === 'heading' ? '#9a9a9a' : '#cfcfcf'}" rx="1"/>`);
      }
    } else {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${stroke}"`
        + ` stroke-width="${strong ? 2 : 1}"${strong ? '' : ' stroke-dasharray="4 3"'}/>`);
    }

    if (kind !== 'box' || n.repeat) {
      const label = esc(kind) + (n.repeat ? ` ×${n.repeat}` : '') + (n.pinned ? ' 📌' : '');
      parts.push(`<text x="${x + 4}" y="${y + 13}">${label}</text>`);
    }
    (n.kids || []).forEach(draw);
  };
  root.forEach(draw);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${page.w} ${page.h}" width="${page.w}" height="${page.h}" font-family="ui-monospace,monospace" font-size="11" fill="#555">
<rect width="100%" height="100%" fill="#fff"/>
${parts.join('\n')}
</svg>`;
}

function toTree(nodes, indent = '') {
  return nodes.map(n => {
    const kind = n.kind || 'box';
    const meta = [
      `${n.box.w}×${n.box.h}`,
      n.flow, n.pinned && 'pinned',
      n.repeat && `repeat×${n.repeat}`,
      n.lines && !(n.kids || []).length && `${n.lines} line${n.lines > 1 ? 's' : ''}`,
    ].filter(Boolean).join(' ');
    return `${indent}${kind}  (${meta})\n` + toTree(n.kids || [], indent + '  ');
  }).join('');
}

/* ------------------------------------------------------------------ */

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 } });
  await page.goto(url, { waitUntil: WAIT, timeout: 60000 });
  if (SETTLE) await page.waitForTimeout(SETTLE);

  // trigger lazy-loaded content, then settle back at the top
  await page.evaluate(async () => {
    // pages that add content as you scroll never reach their end, so the walk stops at 40000 px
    for (let y = 0; y < Math.min(document.body.scrollHeight, 40000); y += 800) {
      scrollTo(0, y);
      await new Promise(r => setTimeout(r, 120));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(600);

  const { page: dims, tree } = await page.evaluate(extractInPage, {
    minAreaFrac: MIN_AREA, maxDepth: MAX_DEPTH,
  });
  await browser.close();

  const pruned = collapseRepeats(tree);
  // a page that kept growing leaves no element big enough to count: write nothing, so it reads as not measured
  if (!pruned.length) { console.log(`no components measured, ${dims.w}×${dims.h}px`); return; }
  fs.writeFileSync(`${OUT}.svg`, toSVG(pruned, dims));
  fs.writeFileSync(`${OUT}.txt`, toTree(pruned));
  fs.writeFileSync(`${OUT}.json`, JSON.stringify({ url, dims, tree: pruned }, null, 2));

  const count = t => t.reduce((a, n) => a + 1 + count(n.kids || []), 0);
  console.log(`${OUT}.svg · ${OUT}.txt · ${OUT}.json — ${count(pruned)} components, ${dims.w}×${dims.h}px`);
})();
