// Layout grid reader & verifier for Taste Director.
//
//   node grid.js read <N> <N> [<N>]            fit a shared column grid from measured box trees (<N>.json), emit
//                                              layout/grid.json and per-reference SVG/PNG drawings
//   node grid.js check [index.html] [--widths 390,768,1024,1280,1440] [--grid layout/grid.json] [--overlay out.png] [--json]
//                                              verify a built page against the grid across one or more viewport widths:
//                                              off-grid edges, horizontal overflow, text clipping, text collisions,
//                                              empty bands, broken images, and unloaded fonts. Writes structured JSON to
//                                              layout/violations.json (and appends summary records to layout/checks.jsonl).
//   node grid.js check-frame [layout/frame.json] [--shot frame.png] [--overlay out.png] [--json]
//                                              run the same check on a Figma frame geometry export (tools/frame_export.js)
//
// LAYOUT_DATA holds <N>.json, the measured box tree each wireframe was drawn from (default /workdir/context/layout).
const fs = require('fs'), path = require('path');
const DATA = process.env.LAYOUT_DATA || (fs.existsSync('/workdir/context/layout') ? '/workdir/context/layout' : path.join(__dirname, '..', 'layout'));
const OUT = process.env.LAYOUT_OUT || 'layout';
const DEFAULT_W = 1440;

function loadPlaywright() {
  const os = require('os');
  const candidates = [
    process.env.PW_PATH,
    'playwright',
    'playwright-core',
    '/usr/local/lib/node_modules/playwright',
    '/opt/homebrew/lib/node_modules/playwright',
  ].filter(Boolean);
  const npxDir = path.join(os.homedir(), '.npm', '_npx');
  if (fs.existsSync(npxDir)) {
    for (const d of fs.readdirSync(npxDir)) {
      const p = path.join(npxDir, d, 'node_modules', 'playwright');
      if (fs.existsSync(p)) candidates.push(p);
    }
  }
  for (const mod of candidates) {
    try { return require(mod); } catch (_) { /* try next */ }
  }
  throw new Error('Playwright not found. Install playwright or set PW_PATH to its module path.');
}

function findChromiumExecutable() {
  const os = require('os');
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    '/opt/ms-playwright',
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
  ].filter(Boolean);
  const targets = new Set(['chrome-headless-shell', 'headless_shell', 'chrome', 'Google Chrome for Testing', 'Chromium']);
  function walk(dir, depth) {
    if (depth > 5 || !fs.existsSync(dir)) return null;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return null; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isFile() && targets.has(e.name)) return p;
      if (e.isDirectory()) {
        const hit = walk(p, depth + 1);
        if (hit) return hit;
      }
    }
    return null;
  }
  for (const r of roots) {
    const hit = walk(r, 0);
    if (hit) return hit;
  }
  return null;
}

async function launchChromium() {
  const { chromium } = loadPlaywright();
  const explicit = process.env.CHROME_PATH || process.env.BROWSER_CHECK_EXECUTABLE || undefined;
  const opts = { args: ['--no-sandbox'], executablePath: explicit };
  try {
    return await chromium.launch(opts);
  } catch (err) {
    if (explicit || !/Executable doesn't exist/i.test(err.message)) throw err;
    const found = findChromiumExecutable();
    if (found) return await chromium.launch({ args: ['--no-sandbox'], executablePath: found });
    throw err;
  }
}
// Used when layout/grid.json is not present or does not define a given viewport width.
function materialGridForWidth(w) {
  if (w <= 599) return { cols: 4, gutter: 16, margin: 16, content: w - 32, source: 'material-default' };
  if (w <= 904) return { cols: 8, gutter: 24, margin: 32, content: w - 64, source: 'material-default' };
  if (w <= 1239) {
    const content = Math.min(840, w - 64);
    return { cols: 12, gutter: 24, margin: Math.round((w - content) / 2), content, source: 'material-default' };
  }
  if (w <= 1439) return { cols: 12, gutter: 24, margin: 200, content: w - 400, source: 'material-default' };
  const content = 1040;
  return { cols: 12, gutter: 24, margin: Math.round((w - content) / 2), content, source: 'material-default' };
}

function resolveGrid(width, gridFile) {
  const file = gridFile || path.join(OUT, 'grid.json');
  if (fs.existsSync(file)) {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (raw.breakpoints && raw.breakpoints[String(width)]) {
      const b = raw.breakpoints[String(width)];
      const content = b.content ?? (width - 2 * b.margin);
      const margin = b.margin ?? Math.round((width - content) / 2);
      return { cols: b.cols, gutter: b.gutter, margin, content, source: file };
    }
    if (typeof raw.cols === 'number' && width === DEFAULT_W) {
      return { cols: raw.cols, gutter: raw.gutter, margin: raw.margin, content: raw.content, source: file };
    }
  }
  return materialGridForWidth(width);
}

const flat = a => (a || []).flat(Infinity).filter(n => n && n.box);
const junk = n => /cky|cookie|consent|onetrust/i.test(n.sig || '') || (n.kind === 'icon' && n.box.w >= DEFAULT_W * 0.9 && n.box.h >= 600);
const kids = n => flat(n.kids).filter(k => !junk(k) && k.box.w >= 8 && k.box.h >= 8);
const bottom = n => Math.max(n.box.y + n.box.h, ...kids(n).map(bottom));
const stacked = ks => ks.every((k, i) => i === 0 || k.box.y >= ks[i - 1].box.y + ks[i - 1].box.h - 8);

const ext = k => bottom(k) - k.box.y;
const laid = new WeakSet();
function cut(n, min) {
  const h = ext(n), all = kids(n).filter(k => k.box.w >= min * DEFAULT_W && k.box.h >= 30).sort((a, b) => a.box.y - b.box.y);
  let pins = all.filter(k => k.pinned), ks = all.filter(k => !k.pinned);
  if (min >= 0.85 && ks.length >= 2 && !stacked(ks)) {
    const over = (a, b) => Math.min(a.box.y + ext(a), b.box.y + ext(b)) - Math.max(a.box.y, b.box.y) > 8;
    const lay = ks.filter(k => ks.some(o => o !== k && over(k, o) && ext(o) >= 3 * ext(k)));
    if (lay.length && lay.length < ks.length) { lay.forEach(k => laid.add(k)); pins = [...pins, ...lay]; ks = ks.filter(k => !lay.includes(k)); }
  }
  let groups = [];
  for (const k of ks) { const g = groups[groups.length - 1]; if (g && k.box.y < g.end - 8) { g.m.push(k); g.end = Math.max(g.end, k.box.y + k.box.h); } else groups.push({ m: [k], y: k.box.y, end: k.box.y + k.box.h }); }
  if (min < 0.85) groups = groups.reduce((a, g) => { const p = a[a.length - 1]; if (p && (g.end - g.y < 200 || p.end - p.y < 200)) { p.m.push(...g.m); p.end = Math.max(p.end, g.end); } else a.push(g); return a; }, []);
  if (groups.length === 1 && groups[0].m.length === 1 && ext(ks[0]) >= 0.6 * h) { const in_ = bands(ks[0]); return in_.length === 1 && !pins.length ? null : [...pins, ...in_]; }
  if (groups.length >= 2) return [...pins, ...groups.flatMap(g => g.m.length === 1 ? bands(g.m[0]) : [{ box: { x: 0, y: g.y, w: DEFAULT_W, h: g.end - g.y }, kids: g.m }])];
  return null;
}
const bands = n => (ext(n) > 1400 && (cut(n, 0.85) || cut(n, 0.5))) || [n];

function has(n) {
  const s = { headings: [], text: 0, media: [], buttons: 0, fields: 0 };
  (function walk(m) {
    if (m.kind === 'heading') s.headings.push({ lines: m.lines || 1, line: Math.round(m.box.h / (m.lines || 1)) });
    else if (m.kind === 'media' || m.kind === 'embed') { if (m.box.w >= 60 && m.box.h >= 60) s.media.push(`${m.box.w}x${m.box.h}`); }
    else if (m.kind === 'button') s.buttons++;
    else if (m.kind === 'field') s.fields++;
    else if (m.lines && !kids(m).length) s.text += m.lines;
    kids(m).forEach(walk);
  })(n);
  return s;
}
const say = s => [s.headings.length && `${s.headings.length} heading${s.headings.length > 1 ? 's' : ''} (${s.headings.map(h => `${h.lines} line${h.lines > 1 ? 's' : ''} of ${h.line}px`).slice(0, 3).join(', ')})`,
  s.text && `${s.text} text lines`, s.media.length && `${s.media.length} picture${s.media.length > 1 ? 's' : ''} (${s.media.slice(0, 3).join(', ')})`,
  s.buttons && `${s.buttons} button${s.buttons > 1 ? 's' : ''}`, s.fields && `${s.fields} field${s.fields > 1 ? 's' : ''}`].filter(Boolean).join(', ') || 'empty';

const down = n => { let k; while ((k = kids(n)).length === 1 && k[0].box.w >= 0.8 * n.box.w && kids(k[0]).length) n = k[0]; return n; };
function rowsOf(n, depth = 0) {
  const c = down(n), ks = kids(c).filter(k => k.box.w >= 24 && k.box.h >= 12).sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
  if (!ks.length) return [[c]];
  if (depth < 3 && ks.length >= 2 && ks.every(k => k.box.w >= 0.8 * c.box.w) && stacked(ks)) return ks.flatMap(k => rowsOf(k, depth + 1));
  const rows = [];
  for (const k of ks) {
    const r = rows.find(r => r.some(o => Math.min(o.box.y + o.box.h, k.box.y + k.box.h) - Math.max(o.box.y, k.box.y) > 0.3 * Math.min(o.box.h, k.box.h)));
    r ? r.push(k) : rows.push([k]);
  }
  return rows.map(r => r.sort((a, b) => a.box.x - b.box.x));
}

function fitGrid(cells) {
  const mode = xs => { const c = {}; xs.forEach(x => c[x] = (c[x] || 0) + 1); return xs.length ? +Object.entries(c).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0] : null; };
  const inner = cells.filter(c => c.x > 4 && c.x + c.w < DEFAULT_W - 4);
  if (!inner.length) throw new Error('Cannot fit grid: no measurable inner boxes in reference');
  const margin = mode(inner.map(c => c.x).filter(x => x < DEFAULT_W / 4)) ?? 48, right = mode(inner.map(c => c.x + c.w).filter(x => x > 0.75 * DEFAULT_W)) ?? DEFAULT_W - margin;
  const cw = right - margin;
  if (cw <= 0) throw new Error(`Cannot fit grid: invalid content width (${cw}px)`);
  let best = null;
  for (const cols of [12, 16, 10, 8, 6]) for (let g = 0; g <= 64; g++) {
    const col = (cw - g * (cols - 1)) / cols; if (col < 20) continue;
    const L = [...Array(cols)].map((_, i) => margin + i * (col + g)), R = L.map(x => x + col);
    const near = (v, a) => Math.min(...a.map(e => Math.abs(e - v)));
    const err = inner.reduce((s, c) => s + near(c.x, L) + near(c.x + c.w, R), 0) / (2 * inner.length);
    const score = err * (cols === 12 ? 1 : 1.3) + (g === 0 ? 2 : 0);
    if (!best || score < best.score - 1e-9) best = { cols, gutter: g, margin, content: cw, err: +err.toFixed(1), score };
  }
  if (!best) throw new Error(`Cannot fit grid: no valid column candidate for content width ${cw}px`);
  delete best.score; return best;
}
const lines = g => { const col = (g.content - g.gutter * (g.cols - 1)) / g.cols; const L = [...Array(g.cols)].map((_, i) => g.margin + i * (col + g.gutter)); return { L, R: L.map(x => x + col) }; };
const nearest = (v, a) => a.reduce((b, e, i) => Math.abs(e - v) < Math.abs(a[b] - v) ? i : b, 0);
function span(x, w, from, to) {
  const fx = v => to.margin + (v - from.margin) / from.content * to.content, { L, R } = lines(to);
  const bl = x <= 4, br = x + w >= DEFAULT_W - 4;
  let s = nearest(fx(x), L) + 1, e = nearest(fx(x + w), R) + 1; if (e < s) e = s;
  return { cols: [bl ? 1 : s, br ? to.cols : e], bleed: bl && br ? 'both' : bl ? 'left' : br ? 'right' : undefined };
}

function reference(n) {
  const j = JSON.parse(fs.readFileSync(path.join(DATA, `${n}.json`), 'utf8'));
  const root = { box: { x: 0, y: 0, w: DEFAULT_W, h: j.dims.h }, kids: j.tree };
  let bs = bands(root).filter(b => bottom(b) - b.box.y >= 30).sort((a, b) => a.box.y - b.box.y);
  bs = bs.map(b => ({ node: b, y: b.box.y, h: bottom(b) - b.box.y, pinned: !!b.pinned, over: laid.has(b), kind: b.kind, sig: (b.sig || '').split('|')[1] || '',
    rows: rowsOf(b).map(r => r.map(c => ({ x: c.box.x, y: c.box.y, w: c.box.w, h: c.box.h, kind: c.kind || 'box', has: has(c) }))) }));
  const out = [];
  for (const b of bs) {
    const p = out[out.length - 1];
    const shape = x => JSON.stringify(x.rows.slice(0, 1).map(r => r.map(c => Math.round(c.w / 40))));
    if (p && p.sig && p.sig === b.sig && Math.abs(p.h1 - b.h) < 0.06 * b.h && shape(p) === shape(b)) { p.repeat++; p.h = b.y + b.h - p.y; if (p.repeat === 2) p.rows.push(...b.rows); }
    else out.push({ ...b, h1: b.h, repeat: 1 });
  }
  const grid = fitGrid(out.flatMap(b => b.rows.flat()));
  let hero = false;
  out.forEach((b, i) => {
    b.id = `${n}.${i + 1}`;
    const s = has(b.node);
    b.role = b.kind === 'header' || b.kind === 'nav' ? 'header' : b.kind === 'footer' ? 'footer' : b.h < 90 ? 'bar' : !hero && s.headings.length ? (hero = true, 'first screen') : 'section';
    b.summary = say(s); b.has = s;
    b.rows.forEach(r => r.forEach(c => Object.assign(c, span(c.x, c.w, grid, grid), { says: say(c.has) })));
    delete b.node;
  });
  return { n, url: j.url, height: j.dims.h, grid, blocks: out };
}

const plain = s => [s.headings.length && `${s.headings.length} heading${s.headings.length > 1 ? 's' : ''} (${s.headings.map(h => `${h.lines} line${h.lines > 1 ? 's' : ''}`).slice(0, 3).join(', ')})`,
  s.text && `${s.text} text lines`, s.media.length && `${s.media.length} picture${s.media.length > 1 ? 's' : ''}`,
  s.buttons && `${s.buttons} button${s.buttons > 1 ? 's' : ''}`, s.fields && `${s.fields} field${s.fields > 1 ? 's' : ''}`].filter(Boolean).join(', ') || 'empty';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function draw(r, g) {
  const k = 1 / 3, { L, R } = lines(g), X = v => v * k, parts = []; let y = 30;
  const H = r.blocks.reduce((s, b) => s + Math.max(28, b.h * k) + 10, 40);
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${DEFAULT_W * k}" height="${Math.round(H)}" font-family="Menlo,monospace" font-size="9">`, `<rect width="100%" height="100%" fill="#fff"/>`);
  L.forEach((x, i) => parts.push(`<rect x="${X(x)}" y="0" width="${X(R[i] - x)}" height="${Math.round(H)}" fill="#e4002b" fill-opacity=".06"/><text x="${X(x) + 2}" y="10" fill="#e4002b">${i + 1}</text>`));
  for (const b of r.blocks) {
    const h = Math.max(28, b.h * k);
    parts.push(`<rect x="0" y="${y}" width="${DEFAULT_W * k}" height="${h}" fill="none" stroke="#212121" stroke-width="1"/><text x="4" y="${y + 11}" fill="#212121" font-weight="700">${b.id} ${esc(b.role)}${b.repeat > 1 ? ' x' + b.repeat : ''}</text>`);
    for (const row of b.rows) for (const c of row) {
      const x0 = c.bleed === 'left' || c.bleed === 'both' ? 0 : L[c.cols[0] - 1], x1 = c.bleed === 'right' || c.bleed === 'both' ? DEFAULT_W : R[c.cols[1] - 1];
      const cy = y + (c.y - b.y) * k, ch = Math.max(10, Math.min(c.h * k, y + h - cy)), pic = c.has.media.length && !c.has.text && !c.has.headings.length;
      parts.push(`<rect x="${X(x0)}" y="${cy}" width="${X(x1 - x0)}" height="${ch}" fill="#002bba" fill-opacity="${pic ? .28 : .1}" stroke="#002bba" stroke-width="1"/><text x="${X(x0) + 3}" y="${cy + 21 > y + h ? cy + 9 : cy + 21}" fill="#002bba">${c.cols[0]}-${c.cols[1]} ${esc(c.says).slice(0, Math.max(6, Math.floor(X(x1 - x0) / 5.6) - 6))}</text>`);
    }
    y += h + 10;
  }
  return parts.join('\n') + '\n</svg>';
}

async function cmdRead(ns) {
  const gi = ns.indexOf('--grid'); const forced = gi >= 0 ? ns.splice(gi, 2)[1] : null;
  const refs = ns.map(reference);
  const base = forced ? refs.find(r => String(r.n) === String(forced)) : refs.slice().sort((a, b) => a.grid.err - b.grid.err)[0], g = base.grid;
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'grid.json'), JSON.stringify({ from: base.n, ...g }, null, 1));
  const col = (g.content - g.gutter * (g.cols - 1)) / g.cols, { L } = lines(g);
  console.log(`each reference's own grid, read from its boxes:`);
  refs.forEach(r => console.log(`  reference ${r.n} (${r.url}): ${r.grid.cols} columns, gutter ${r.grid.gutter}px, margin ${r.grid.margin}px (boxes within ${r.grid.err}px of the lines on average)`));
  console.log(`\nSHARED GRID for your page: reference ${base.n}'s, the one its boxes follow most closely (to use another's, run read again with --grid N).`);
  console.log(`  ${g.cols} columns of ${col.toFixed(1)}px, gutter ${g.gutter}px, margin ${g.margin}px, content ${g.content}px wide on a ${DEFAULT_W}px page`);
  console.log(`  column start lines at x = ${L.map(x => Math.round(x)).join(', ')}`);
  console.log(`  in CSS: a row is display:grid; grid-template-columns:repeat(${g.cols},1fr); column-gap:${g.gutter}px; margin:0 ${g.margin}px; a cell is grid-column: <first> / <last + 1>; a cell that bleeds runs to the window's edge`);
  console.log(`\nBelow, every reference's blocks with their cells as columns of the SHARED grid, so a block from one reference and a block from another are in the same units. Only the composition is given (which columns, what a cell holds, how many screens a block takes): sizes are yours to set for your own content.`);
  for (const r of refs) {
    console.log(`\n== reference ${r.n}: ${r.url}, ${(r.height / 900).toFixed(1)} screens ==`);
    for (const b of r.blocks) {
      b.rows.forEach(row => row.forEach(c => Object.assign(c, span(c.x, c.w, r.grid, g), { says: plain(c.has) })));
      console.log(`block ${b.id}  ${b.role}${b.repeat > 1 ? `, repeated x${b.repeat} (first two shown)` : ''}${b.pinned ? ', pinned' : ''}${b.over ? ', lies over the block below it' : ''}  ${(b.h / 900).toFixed(2)} screens  ${plain(b.has)}`);
      b.rows.forEach((row, i) => {
        console.log(`  row ${i + 1}: ` + row.map(c => `[${c.cols[0]}-${c.cols[1]}${c.bleed ? ` bleeds ${c.bleed}` : ''}: ${c.says}${c.says === 'empty' && c.w * c.h > 60000 ? ' (the wireframe caught nothing here: look at the full page)' : ''}]`).join('  '));
        const used = new Set(row.flatMap(c => [...Array(c.cols[1] - c.cols[0] + 1)].map((_, i) => c.cols[0] + i)));
        if (row.length && used.size <= 0.6 * g.cols && Math.max(...row.map(c => c.h)) > 200) console.log(`    (columns ${[...Array(g.cols)].map((_, i) => i + 1).filter(i => !used.has(i)).join(',')} hold nothing in the wireframe: the full page says whether they are empty)`);
      });
    }
    fs.writeFileSync(path.join(OUT, `on-grid-${r.n}.svg`), draw(r, g));
  }
  try {
    const b = await launchChromium(), p = await b.newPage({ viewport: { width: 480, height: 600 }, deviceScaleFactor: 2 });
    for (const r of refs) { await p.setContent(`<body style="margin:0">${fs.readFileSync(path.join(OUT, `on-grid-${r.n}.svg`), 'utf8')}</body>`); await p.screenshot({ path: path.join(OUT, `on-grid-${r.n}.png`), fullPage: true }); }
    await b.close();
    console.log(`\ndrawings: ${refs.map(r => path.join(OUT, `on-grid-${r.n}.png`)).join(', ')} (each reference's blocks drawn on the shared grid, columns numbered; pictures are the darker cells). Open them.`);
  } catch (e) { console.log(`\ndrawings: ${refs.map(r => path.join(OUT, `on-grid-${r.n}.svg`)).join(', ')}`); }
}

// Structured verdict rules shared across rendered HTML viewports and Figma frames.
function verdict(m, g, width = DEFAULT_W) {
  const { L, R } = lines(g), px = v => Math.round(v);
  const near = (v, a) => a.reduce((best, e) => Math.abs(e - v) < Math.abs(best - v) ? e : best, a[0]);

  const violations = {
    overflow: [],
    text_clipping: [],
    text_outside_window: [],
    text_collisions: [],
    empty_bands: [],
    broken_images: [],
    unloaded_fonts: [],
  };
  const warnings = {
    off_grid: [],
    running_strips: [],
    display_clipping: [],
    small_text: [],
  };

  if (m.width > width + 1) {
    violations.overflow.push({
      scroll_width: px(m.width),
      viewport_width: width,
      overflow_px: px(m.width - width),
      message: `page is ${px(m.width)}px wide: overflows ${width}px viewport by ${px(m.width - width)}px`,
    });
  }

  for (const i of m.items) {
    const l = near(i.x, [0, ...L]);
    i.left = [i.x, ...(i.box || [])].some(x => Math.abs(x - near(x, [0, ...L])) <= 4);
    if (!i.left) {
      warnings.off_grid.push({
        kind: i.kind,
        edge: 'left',
        label: i.t,
        y: px(i.y),
        actual_px: px(i.x),
        nearest_line_px: px(l),
        delta_px: px(i.x - l),
        message: `${i.kind} "${i.t}" at y ${px(i.y)}: left edge ${px(i.x)}px, nearest column line ${px(l)}px (${px(i.x - l)}px off)`,
      });
    }
    if (i.kind === 'picture') {
      const r = near(i.x + i.w, [width, ...R]);
      i.right = Math.abs(i.x + i.w - r) <= 4;
      if (!i.right) {
        warnings.off_grid.push({
          kind: 'picture',
          edge: 'right',
          label: i.t,
          y: px(i.y),
          actual_px: px(i.x + i.w),
          nearest_line_px: px(r),
          delta_px: px(i.x + i.w - r),
          message: `picture "${i.t}" at y ${px(i.y)}: right edge ${px(i.x + i.w)}px, nearest column end ${px(r)}px (${px(i.x + i.w - r)}px off)`,
        });
      }
    }
  }

  const onLine = m.items.length ? Math.round(100 * m.items.filter(i => i.left).length / m.items.length) : 100;

  const cov = m.cover.slice().sort((a, b) => a[0] - b[0]);
  let end = 0;
  for (const [a, z] of [...cov, [m.height, m.height]]) {
    if (a - end >= 420) {
      violations.empty_bands.push({
        y_start: px(end),
        y_end: px(a),
        height_px: px(a - end),
        message: `empty band: nothing but ground from y ${px(end)} to ${px(a)} (${px(a - end)}px)`,
      });
    }
    end = Math.max(end, z);
  }

  m.clipped.slice(0, 10).forEach(s => violations.text_clipping.push(s));
  m.off.forEach(s => violations.text_outside_window.push(s));
  m.over.forEach(s => violations.text_collisions.push(s));
  m.broken.forEach(s => violations.broken_images.push(s));
  (m.fonts || []).forEach(s => violations.unloaded_fonts.push(s));

  m.strips.slice(0, 6).forEach(s => warnings.running_strips.push(s));
  m.big.slice(0, 6).forEach(s => warnings.display_clipping.push(s));
  (m.small || []).slice(0, 10).forEach(s => warnings.small_text.push(s));

  const fails = [
    ...violations.overflow.map(v => v.message),
    ...violations.empty_bands.map(v => v.message),
    ...violations.text_clipping.map(s => `cut off: ${s}`),
    ...violations.text_outside_window.map(s => `text outside the window: ${s}`),
    ...violations.text_collisions.map(s => `text over text: ${s}`),
    ...violations.broken_images.map(s => `picture does not load: ${s}`),
    ...violations.unloaded_fonts.map(s => `unloaded font: ${s}`),
  ];
  const warns = [
    ...warnings.off_grid.slice(0, 14).map(v => `off the grid: ${v.message}`),
    ...(warnings.off_grid.length > 14 ? [`...and ${warnings.off_grid.length - 14} more off the grid`] : []),
    ...warnings.running_strips.map(s => `full-width strip runs past edge (fine only if intentional): ${s}`),
    ...warnings.display_clipping.map(s => `display type is cut (fine only if intentional): ${s}`),
    ...warnings.small_text.map(s => `tiny text (<11px): ${s}`),
  ];

  return { L, R, fails, warns, violations, warnings, onLine };
}

function writeReport(page, viewports, asJson) {
  fs.mkdirSync(OUT, { recursive: true });
  const totalFails = viewports.reduce((s, v) => s + v.fail_count, 0);
  const totalWarns = viewports.reduce((s, v) => s + v.warn_count, 0);
  const report = {
    status: totalFails ? 'FAIL' : 'PASS',
    page,
    checked_at: new Date().toISOString(),
    summary: { fail_count: totalFails, warn_count: totalWarns, viewports_checked: viewports.length },
    viewports,
  };
  fs.writeFileSync(path.join(OUT, 'violations.json'), JSON.stringify(report, null, 2) + '\n');
  for (const v of viewports) {
    fs.appendFileSync(path.join(OUT, 'checks.jsonl'), JSON.stringify({
      at: report.checked_at,
      page,
      width: v.width,
      on_line: v.on_line_pct,
      items: v.items_checked,
      fails: v.fails,
      warns: v.warns,
    }) + '\n');
  }
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const v of viewports) {
      console.log(`=== viewport ${v.width}px (${v.grid.cols} cols, gutter ${v.grid.gutter}px, margin ${v.grid.margin}px, content ${v.grid.content}px, source: ${v.grid.source}) ===`);
      v.fails.forEach(s => console.log('FAIL  ' + s));
      v.warns.forEach(s => console.log('look  ' + s));
      console.log(`${v.on_line_pct}% of ${v.items_checked} text blocks and pictures start on a column line.`);
    }
    console.log(totalFails
      ? `LAYOUT CHECK: FAIL (${totalFails} to fix, ${totalWarns} to look at) -> ${path.join(OUT, 'violations.json')}`
      : `LAYOUT CHECK: PASS (${totalWarns} to look at) -> ${path.join(OUT, 'violations.json')}`);
  }
  process.exit(totalFails ? 1 : 0);
}

async function measureViewport(pageObj, width, height) {
  await pageObj.setViewportSize({ width, height });
  await pageObj.waitForTimeout(250);
  return pageObj.evaluate(() => {
    const rect = e => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
    const tag = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 48);
    const shown = e => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
    const srHidden = e => {
      for (let a = e; a && a !== document.body; a = a.parentElement) {
        if (a.matches && a.matches('.sr-only, .visually-hidden, .skip, .skip-link, .skip-to-content, a[href="#main"], a[href="#content"]')) {
          const r = a.getBoundingClientRect();
          if (r.right <= 0 || r.bottom <= 0 || (r.width <= 2 && r.height <= 2)) return true;
        }
        const c = getComputedStyle(a);
        if (c.clip === 'rect(0px, 0px, 0px, 0px)' || (c.clipPath && c.clipPath.includes('inset(50%)'))) return true;
        if (c.overflow === 'hidden') {
          const r = a.getBoundingClientRect();
          if (r.width <= 2 && r.height <= 2) return true;
        }
      }
      return false;
    };
    const out = { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, blocks: {}, cells: {}, clipped: [], strips: [], big: [], imgs: document.querySelectorAll('img,video,picture').length, off: [], broken: [], small: [], fonts: [], cover: [], over: [] };
    document.querySelectorAll('[data-block]').forEach(e => out.blocks[e.dataset.block] = rect(e));
    document.querySelectorAll('[data-cell]').forEach(e => {
      const pic = e.matches('img,video,picture,canvas') ? e : e.querySelector('img,video,picture,canvas');
      out.cells[e.dataset.cell] = { ...rect(e), picture: !!pic || getComputedStyle(e).backgroundImage.includes('url('), pic: pic ? rect(pic) : null };
    });
    const texts = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (!n.textContent.trim()) continue;
      const e = n.parentElement; if (!e || !shown(e) || srHidden(e) || e.closest('script,style,noscript,[aria-hidden="true"]')) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 2 && q.height > 2) texts.push({ e, x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height, t: n.textContent.trim().slice(0, 40) });
    }
    const fams = {}, clipSeen = new Set(), clippedEls = new Set();
    for (const e of new Set(texts.map(t => t.e))) {
      const c = getComputedStyle(e), fs = parseFloat(c.fontSize);
      if (fs < 11) out.small.push(`${tag(e)} ${fs}px "${e.textContent.trim().slice(0, 30)}"`);
      const fam = c.fontFamily.split(',')[0].trim().replace(/["']/g, ''); fams[fam] = `${c.fontStyle} ${c.fontWeight} 16px "${fam}"`;
    }
    const clipOf = e => { for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') return a; } return null; };
    for (const t of texts) {
      const a = clipOf(t.e); if (!a) continue;
      const q = a.getBoundingClientRect(), bx = q.left + scrollX + a.clientLeft, by = q.top + scrollY + a.clientTop, bw = a.clientWidth, bh = a.clientHeight;
      const ix = Math.min(t.x + t.w, bx + bw) - Math.max(t.x, bx), iy = Math.min(t.y + t.h, by + bh) - Math.max(t.y, by);
      if (ix <= 0 || iy <= 0) { clippedEls.add(t.e); continue; }
      const overX = Math.max(bx - t.x, t.x + t.w - bx - bw, 0), overY = Math.max(by - t.y, t.y + t.h - by - bh, 0);
      if (overX <= 3 && overY <= 3) continue;
      clippedEls.add(t.e); if (clipSeen.has(a)) continue; clipSeen.add(a);
      const size = parseFloat(getComputedStyle(t.e).fontSize), s = `"${t.t}" (${Math.round(size)}px type) is cut by ${Math.round(Math.max(overX, overY))}px at y ${Math.round(t.y)} by ${tag(a)}`;
      (overX > 3 && bw >= innerWidth - 2 ? out.strips : size >= 48 ? out.big : out.clipped).push(s);
    }
    const declared = new Set([...document.fonts].map(f => f.family.replace(/["']/g, '')));
    const sys = /^(system-ui|sans-serif|serif|monospace|ui-|-apple|BlinkMac|Segoe|Helvetica|Arial|Georgia|Times|Courier|Menlo|Consolas|Roboto$|inherit)/i;
    for (const [fam] of Object.entries(fams)) {
      if (declared.has(fam)) { if (![...document.fonts].some(f => f.family.replace(/["']/g, '') === fam && f.status === 'loaded')) out.fonts.push(`"${fam}" is declared but no file of it loaded: the text is shown in a fallback face`); }
      else if (!sys.test(fam)) out.fonts.push(`"${fam}" is used but never declared with @font-face: the text is shown in a fallback face`);
    }
    for (const t of texts) if (!clippedEls.has(t.e) && (t.x < -1 || t.x + t.w > innerWidth + 1)) { const s = `"${t.t}" runs from ${Math.round(t.x)} to ${Math.round(t.x + t.w)}px`; if (out.off.length < 8 && !out.off.includes(s)) out.off.push(s); }
    for (let i = 0; i < texts.length && out.over.length < 8; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], c = texts[j]; if (a.e === c.e || a.e.contains(c.e) || c.e.contains(a.e)) continue;
      const ay = a.y + 0.22 * a.h, ah = 0.6 * a.h, cy = c.y + 0.22 * c.h, ch = 0.6 * c.h;
      const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(ay + ah, cy + ch) - Math.max(ay, cy);
      if (ix > 4 && iy > 3 && ix * iy > 0.4 * Math.min(a.w * ah, c.w * ch)) { out.over.push(`"${a.t}" and "${c.t}" at y ${Math.round(a.y)}, x ${Math.round(Math.max(a.x, c.x))}`); break; }
    }
    document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth && shown(i)) out.broken.push(i.getAttribute('src')); });
    for (const t of texts) out.cover.push([t.y, t.y + t.h]);
    document.querySelectorAll('img,video,canvas,svg,picture,hr,input,button,[data-picture]').forEach(e => { const r = rect(e); if (r.w > 8 && r.h > 1 && shown(e)) out.cover.push([r.y, r.y + r.h]); });
    document.querySelectorAll('body *').forEach(e => { const c = getComputedStyle(e); if (c.backgroundImage.includes('url(')) { const r = rect(e); if (r.w > 60 && r.h > 20) out.cover.push([r.y, r.y + r.h]); } });
    const seen = new Set(); out.items = [];
    for (const t of texts) {
      let e = t.e; while (e && getComputedStyle(e).display.startsWith('inline')) e = e.parentElement;
      if (!e || seen.has(e)) continue; seen.add(e);
      const al = getComputedStyle(e).textAlign; if (al === 'center' || al === 'right' || al === 'end') continue;
      const rg = document.createRange(); rg.selectNodeContents(e); const q = rg.getBoundingClientRect();
      const box = []; for (let a = e; a && a !== document.body; a = a.parentElement) { const z = a.getBoundingClientRect(); if (z.width < innerWidth - 8 && q.left - z.left >= 0 && q.left - z.left <= 64) box.push(z.left + scrollX); }
      if (q.width >= 20 && q.height >= 8) out.items.push({ kind: 'text', x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height, box, t: e.textContent.trim().slice(0, 36) });
    }
    document.querySelectorAll('img,video,picture,canvas,[data-picture]').forEach(e => { const r = rect(e); if (r.w >= 80 && r.h >= 60 && shown(e)) out.items.push({ kind: 'picture', ...r, t: tag(e) }); });
    return out;
  });
}

async function cmdCheck(args) {
  const flag = k => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const asJson = flag('--json');
  const overlay = opt('--overlay');
  const gridFile = opt('--grid');
  const widthsArg = opt('--widths');
  const widths = widthsArg
    ? widthsArg.split(',').map(s => parseInt(s.trim(), 10)).filter(n => Number.isFinite(n) && n > 0)
    : [DEFAULT_W];
  const page = path.resolve(args[0] || 'index.html');

  const b = await launchChromium();
  const p = await b.newPage({ viewport: { width: widths[0], height: 900 } });
  await p.goto('file://' + page, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);

  const viewports = [];
  for (const w of widths) {
    const g = resolveGrid(w, gridFile);
    const h = w <= 599 ? 844 : 900;
    const m = await measureViewport(p, w, h);
    const { L, R, fails, warns, violations, warnings, onLine } = verdict(m, g, w);

    if (overlay && (widths.length === 1 || w === DEFAULT_W || w === widths[widths.length - 1])) {
      const outPath = widths.length === 1 ? overlay : overlay.replace(/(\.[^.]+)$/, `-${w}$1`);
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      await p.evaluate(({ L, R, items }) => {
        const prev = document.getElementById('__grid_overlay__'); if (prev) prev.remove();
        const d = document.createElement('div'); d.id = '__grid_overlay__';
        d.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${document.documentElement.scrollHeight}px;pointer-events:none;z-index:99999`;
        L.forEach((x, i) => { const c = document.createElement('div'); c.style.cssText = `position:absolute;top:0;bottom:0;left:${x}px;width:${R[i] - x}px;background:rgba(228,0,43,.07);box-shadow:inset 1px 0 rgba(228,0,43,.45),inset -1px 0 rgba(228,0,43,.45)`; d.appendChild(c); });
        for (const i of items) { const c = document.createElement('div'); c.style.cssText = `position:absolute;left:${i.x - 3}px;top:${i.y}px;width:3px;height:${i.h}px;background:${i.left ? 'rgba(0,150,90,.9)' : 'rgba(255,120,0,.95)'}`; d.appendChild(c); }
        document.body.appendChild(d);
      }, { L, R, items: m.items });
      await p.screenshot({ path: outPath, fullPage: true });
      await p.evaluate(() => { const prev = document.getElementById('__grid_overlay__'); if (prev) prev.remove(); });
    }

    viewports.push({
      width: w,
      grid: g,
      on_line_pct: onLine,
      items_checked: m.items.length,
      fail_count: fails.length,
      warn_count: warns.length,
      violations,
      warnings,
      fails,
      warns,
    });
  }

  await b.close();
  writeReport(page, viewports, asJson);
}

// The same check on a Figma frame: frame.json is the geometry of the `page` frame's visible nodes, as tools/frame_export.js
// returns it.
async function cmdCheckFrame(args) {
  const flag = k => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const asJson = flag('--json');
  const overlay = opt('--overlay'), shot = opt('--shot'), gridFile = opt('--grid');
  const file = path.resolve(args[0] || path.join(OUT, 'frame.json'));
  const f = JSON.parse(fs.readFileSync(file, 'utf8'));
  const w = f.width || DEFAULT_W;
  const g = resolveGrid(w, gridFile);
  const ns = f.nodes.map((r, i) => Array.isArray(r) ? { i, parent: r[0], type: r[1], name: r[2], x: r[3], y: r[4], w: r[5], h: r[6], flags: r[7] || '', size: r[8] || 0, t: r[9] || '' }
    : { i, parent: r.parent, type: r.type, name: r.name, x: r.x, y: r.y, w: r.w, h: r.h, flags: r.flags || '', size: r.fontSize || 0, t: r.text || '' });
  const up = n => { const a = []; for (let p = ns[n.parent]; p; p = ns[p.parent]) a.push(p); return a; };
  const m = { width: w, height: f.height, clipped: [], strips: [], big: [], off: [], over: [], broken: [], fonts: [], small: [], cover: [], items: [] };
  const texts = ns.filter(n => n.type === 'TEXT' && n.t && n.w > 2 && n.h > 2), cutSet = new Set(), seen = new Set();
  for (const n of ns) if (n.parent >= 0 && n.w > 0 && !up(n).some(a => a.parent >= 0 && a.flags.includes('c') && a.x + a.w <= w + 1)) m.width = Math.max(m.width, Math.round(n.x + n.w));
  for (const t of texts) {
    const a = up(t).find(a => a.parent >= 0 && a.flags.includes('c')); if (!a) continue;
    const ix = Math.min(t.x + t.w, a.x + a.w) - Math.max(t.x, a.x), iy = Math.min(t.y + t.h, a.y + a.h) - Math.max(t.y, a.y);
    if (ix <= 0 || iy <= 0) { cutSet.add(t); continue; }
    const overX = Math.max(a.x - t.x, t.x + t.w - a.x - a.w, 0), overY = Math.max(a.y - t.y, t.y + t.h - a.y - a.h, 0);
    if (overX <= 3 && overY <= 3) continue;
    cutSet.add(t); if (seen.has(a)) continue; seen.add(a);
    const s = `"${t.t}" (${Math.round(t.size)}px type) is cut by ${Math.round(Math.max(overX, overY))}px at y ${Math.round(t.y)} by ${a.name}`;
    (overX > 3 && a.w >= w - 2 ? m.strips : t.size >= 48 ? m.big : m.clipped).push(s);
  }
  for (const t of texts) if (!cutSet.has(t) && (t.x < -1 || t.x + t.w > w + 1)) { const s = `"${t.t}" runs from ${Math.round(t.x)} to ${Math.round(t.x + t.w)}px`; if (m.off.length < 8 && !m.off.includes(s)) m.off.push(s); }
  for (let i = 0; i < texts.length && m.over.length < 8; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], c = texts[j];
    const ay = a.y + 0.22 * a.h, ah = 0.6 * a.h, cy = c.y + 0.22 * c.h, ch = 0.6 * c.h;
    const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(ay + ah, cy + ch) - Math.max(ay, cy);
    if (ix > 4 && iy > 3 && ix * iy > 0.4 * Math.min(a.w * ah, c.w * ch)) { m.over.push(`"${a.t}" and "${c.t}" at y ${Math.round(a.y)}, x ${Math.round(Math.max(a.x, c.x))}`); break; }
  }
  const drawn = /^(VECTOR|LINE|ELLIPSE|STAR|POLYGON|BOOLEAN_OPERATION)$/;
  for (const n of ns) if (n.parent >= 0 && (n.type === 'TEXT' ? !!n.t : n.flags.includes('p') || drawn.test(n.type) || (n.type === 'RECTANGLE' && Math.min(n.w, n.h) <= 4)) && n.w > 8 && n.h > 1) m.cover.push([n.y, n.y + n.h]);
  for (const t of texts) {
    if (t.flags.includes('m') || t.flags.includes('r')) continue;
    const box = up(t).filter(a => a.parent >= 0 && a.w < w - 8 && t.x - a.x >= 0 && t.x - a.x <= 64).map(a => a.x);
    if (t.w >= 20 && t.h >= 8) m.items.push({ kind: 'text', x: t.x, y: t.y, w: t.w, h: t.h, box, t: t.t.slice(0, 36) });
  }
  for (const n of ns) if (n.parent >= 0 && n.flags.includes('p') && n.w >= 80 && n.h >= 60) m.items.push({ kind: 'picture', x: n.x, y: n.y, w: n.w, h: n.h, t: n.name });
  const { L, R, fails, warns, violations, warnings, onLine } = verdict(m, g, w);
  if (overlay) {
    const b = await launchChromium(), p = await b.newPage({ viewport: { width: w, height: 900 } });
    const img = shot && fs.existsSync(shot) ? `<img src="data:image/${/\.jpe?g$/i.test(shot) ? 'jpeg' : 'png'};base64,${fs.readFileSync(shot).toString('base64')}" style="display:block;width:${w}px;height:${f.height}px">` : '';
    await p.setContent(`<body style="margin:0;position:relative;width:${w}px;height:${f.height}px;background:#fff">${img}</body>`);
    await p.evaluate(({ L, R, items, H }) => {
      const d = document.createElement('div'); d.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${H}px;pointer-events:none;z-index:99999`;
      L.forEach((x, i) => { const c = document.createElement('div'); c.style.cssText = `position:absolute;top:0;bottom:0;left:${x}px;width:${R[i] - x}px;background:rgba(228,0,43,.07);box-shadow:inset 1px 0 rgba(228,0,43,.45),inset -1px 0 rgba(228,0,43,.45)`; d.appendChild(c); });
      for (const i of items) { const c = document.createElement('div'); c.style.cssText = `position:absolute;left:${i.x - 3}px;top:${i.y}px;width:3px;height:${i.h}px;background:${i.left ? 'rgba(0,150,90,.9)' : 'rgba(255,120,0,.95)'}`; d.appendChild(c); }
      document.body.appendChild(d);
    }, { L, R, items: m.items, H: f.height });
    await p.screenshot({ path: overlay, fullPage: true }); await b.close();
  }
  writeReport(file, [{
    width: w,
    grid: g,
    on_line_pct: onLine,
    items_checked: m.items.length,
    fail_count: fails.length,
    warn_count: warns.length,
    violations,
    warnings,
    fails,
    warns,
  }], asJson);
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'read') cmdRead(rest).catch(e => { console.error(e.message); process.exit(2); });
else if (cmd === 'check') cmdCheck(rest).catch(e => { console.error(e.message); process.exit(2); });
else if (cmd === 'check-frame') cmdCheckFrame(rest).catch(e => { console.error(e.message); process.exit(2); });
else { console.error('node grid.js read <N> <N> [<N>] | check [index.html] [--widths 390,768,1024,1280,1440] [--grid layout/grid.json] [--overlay out.png] [--json] | check-frame [layout/frame.json] [--shot frame.png] [--overlay out.png] [--json]'); process.exit(2); }
