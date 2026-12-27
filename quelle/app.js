'use strict';
{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ICON = { back: 'M15 5l-7 7 7 7', undo: 'M7 5L3 9l4 4M3 9h12a5 5 0 010 10h-4', redo: 'M17 5l4 4-4 4M21 9H9a5 5 0 000 10h4', inside: 'M4 4h16v16H4zM8 15c2-6 4 2 8-6', pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', close: 'M6 6l12 12M18 6L6 18', sliders: 'M2 8h13M19 8h3M2 16h3M9 16h13M15 8a2 2 0 104 0 2 2 0 10-4 0M5 16a2 2 0 104 0 2 2 0 10-4 0', dots: 'M5 12h.01M12 12h.01M19 12h.01', brush: 'M21 3.600a1.700 1.700 0 00-2.500 0L10 12l2.500 2.500L21 6a1.700 1.700 0 000-2.400zM13.500 8.500L16 11M9.500 12.700a3 3 0 00-4.200 1.800c-.5 1.700-.3 3-2.300 4.300 2.500 1.700 6.500 1.700 8-.3a3 3 0 00.300-3.900z', bucket: 'M8 3l9 8-6.500 7a2 2 0 01-2.800 0L3 13.300a2 2 0 010-2.800L9.500 4.400M3 11.500h14M20 14c1.300 1.800 2 2.800 2 4a2 2 0 01-4 0c0-1.200.7-2.200 2-4z', eraser: 'M8 19l-4.300-4.300a2 2 0 010-2.800l8.200-8.200a2 2 0 012.800 0l5.600 5.600a2 2 0 010 2.800L13.400 19zM8.500 8l8 8', dropper: 'M4 20l1-4 8-8 3 3-8 8zM12 7l5 5M14 6l2-2a2.500 2.500 0 014 4l-2 2', palette: 'M12 3a9 9 0 100 18c2 0 2-1 1.500-2.500S14 16 16 16h2a3 3 0 003-3c0-6-4-10-9-10zM7.500 11h.01M10 7.500h.01M14.500 7.500h.01', heart: 'M12 20C5 15 3 12 3 9a4 4 0 019-2 4 4 0 019 2c0 3-2 6-9 11z', ring: 'M4 12a8 8 0 1016 0 8 8 0 10-16 0', clock: 'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 7v5l3 2', star: 'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z', smudge: 'M9 13V5a2 2 0 014 0v6l5 1a2 2 0 012 2c0 4-2 7-6 7-3 0-5-2-8-6a2 2 0 013-2', fur: 'M4 8c3-3 5 3 8 0s5 3 8 0M4 13c3-3 5 3 8 0s5 3 8 0M4 18c3-3 5 3 8 0s5 3 8 0', spark: 'M12 3c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z', grid: 'M4 4h16v16H4zM4 12h16M12 4v16', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7' };
document.querySelectorAll('[data-i]').forEach(b => b.insertAdjacentHTML('afterbegin', `<svg class="ic" viewBox="0 0 24 24"><path d="${ICON[b.dataset.i]}"/></svg>`));
let toastT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2800); };

// ---------- Werkzeuge ----------
// tip: Form der Stiftspitze, flow: Farbauftrag je Stempel, ps/pa: Einfluss des Drucks auf Größe/Deckung
// g: Gruppe im Pinselmenü, sh: Form des Symbols, shape/hair: gestempelte Formen und Härchen, grain p-…: Muster
const TOOLS = [
  { id: 'fill', name: 'Füllen', op: 100 },
  { id: 'pencil', g: 'sketch', name: 'Buntstift', tip: 'soft', flow: .5, gap: .14, ps: .35, pa: .85, grain: 'fine', size: 22, op: 90, blend: 'multiply', tilt: 1 },
  { id: 'crayon', g: 'sketch', sh: 'pencil', name: 'Wachsmaler', tip: 'hard', flow: .75, gap: .1, ps: .2, pa: .6, grain: 'wax', size: 40, op: 95, blend: 'multiply', tilt: 1 },
  { id: 'marker', g: 'sketch', name: 'Filzstift', tip: 'hard', flow: 1, gap: .07, ps: 0, pa: 0, size: 34, op: 80, blend: 'multiply' },
  { id: 'high', g: 'sketch', sh: 'marker', name: 'Textmarker', tip: 'hard', flow: 1, gap: .07, ps: 0, pa: 0, size: 60, op: 40, blend: 'multiply' },
  { id: 'chalk', g: 'sketch', name: 'Pastellkreide', tip: 'hard', flow: .8, gap: .1, ps: .25, pa: .5, grain: 'coarse', size: 50, op: 100, tilt: 1 },
  { id: 'liner', g: 'sketch', sh: 'pick', name: 'Fineliner', tip: 'hard', flow: 1, gap: .08, ps: .25, pa: 0, size: 7, op: 100 },
  { id: 'brush', g: 'paint', name: 'Borstenpinsel', tip: 'bristle', flow: .75, gap: .05, ps: .9, pa: .3, size: 44, op: 100, dir: 1 },
  { id: 'round', g: 'paint', sh: 'brush', name: 'Rundpinsel', tip: 'soft', flow: .8, gap: .06, ps: .85, pa: .2, size: 44, op: 100 },
  { id: 'oil', g: 'paint', sh: 'brush', name: 'Ölfarbe', hair: { n: 16, len: .5, w: .05, spread: .12 }, flow: 1, gap: .1, ps: .5, pa: 0, size: 70, op: 100 },
  { id: 'water', g: 'paint', name: 'Aquarell', tip: 'wash', flow: .11, gap: .1, ps: .5, pa: .6, grain: 'wash', size: 90, op: 75, blend: 'multiply' },
  { id: 'air', g: 'paint', name: 'Airbrush', tip: 'air', flow: .09, gap: .08, ps: .1, pa: 1, size: 150, op: 100 },
  { id: 'smudge', g: 'blend', sh: 'chalk', name: 'Verwischen', smudge: 1, flow: 1, gap: .1, ps: .2, pa: 0, size: 70, op: 100 },
  { id: 'shadow', g: 'blend', sh: 'air', name: 'Schatten', color: '#241c3a', tip: 'air', flow: .05, gap: .08, ps: .1, pa: 1, size: 150, op: 60, blend: 'multiply' },
  { id: 'light', g: 'blend', sh: 'air', name: 'Licht', color: '#ffffff', tip: 'air', flow: .06, gap: .08, ps: .1, pa: 1, size: 130, op: 80 },
  { id: 'fade', g: 'blend', sh: 'eraser', name: 'Verblassen', color: '#ffffff', tip: 'air', flow: .05, gap: .08, ps: .1, pa: 1, size: 140, op: 100, erase: 1 },
  { id: 'fur', g: 'fur', sh: 'brush', name: 'Fell', hair: { n: 5, len: .55, w: .022, spread: .5, bend: .3 }, flow: 1, gap: .09, ps: .4, pa: 0, size: 80, op: 100 },
  { id: 'locks', g: 'fur', sh: 'brush', name: 'Haare', hair: { n: 4, len: 1.1, w: .02, spread: .12, bend: .12 }, flow: 1, gap: .1, ps: .4, pa: 0, size: 70, op: 100 },
  { id: 'grass', g: 'fur', sh: 'brush', name: 'Gras', hair: { n: 4, len: .8, w: .035, spread: .45, bend: .35, up: 1 }, flow: 1, gap: .12, ps: .3, pa: 0, size: 90, op: 100 },
  { id: 'glitter', g: 'fx', name: 'Glitzer', tip: 'hard', scatter: 1, flow: 1, gap: .12, ps: .2, pa: 0, size: 70, op: 100 },
  { id: 'stars', g: 'fx', sh: 'glitter', name: 'Sterne', shape: 'star', flow: 1, gap: .95, ps: .3, pa: 0, size: 64, op: 100 },
  { id: 'hearts', g: 'fx', sh: 'glitter', name: 'Herzen', shape: 'heart', flow: 1, gap: .95, ps: .3, pa: 0, size: 60, op: 100 },
  { id: 'snow', g: 'fx', sh: 'glitter', name: 'Schneeflocken', shape: 'flake', flow: 1, gap: 1.05, ps: .3, pa: 0, size: 70, op: 100 },
  { id: 'bubbles', g: 'fx', sh: 'glitter', name: 'Seifenblasen', shape: 'bubble', flow: 1, gap: .8, ps: .3, pa: 0, size: 70, op: 100 },
  ...[['dots', 'Punkte'], ['stripes', 'Streifen'], ['check', 'Karo'], ['hearts', 'Herzchen'], ['stars', 'Sternchen'], ['waves', 'Wellen'], ['scales', 'Schuppen']].map(([k, name]) => ({ id: 'p-' + k, g: 'pat', sh: 'marker', name, tip: 'hard', grain: 'p-' + k, flow: 1, gap: .07, ps: .2, pa: 0, size: 130, op: 100 })),
  { id: 'eraser', name: 'Radierer', tip: 'hard', flow: 1, gap: .07, ps: .4, pa: 0, size: 50, op: 100, erase: 1 },
  { id: 'pick', name: 'Pipette', op: 100 }
];
const GROUPS = [['recent', 'Zuletzt', 'clock'], ['fav', 'Favoriten', 'star'], ['sketch', 'Skizze', 'pen'], ['paint', 'Malen', 'brush'], ['blend', 'Mischen', 'smudge'], ['fur', 'Haare und Fell', 'fur'], ['fx', 'Effekte', 'spark'], ['pat', 'Muster', 'grid']];
const FILLS = [['solid', 'Einfarbig'], ['linear', 'Verlauf'], ['radial', 'Kreisverlauf'], ['wash', 'Aquarell'], ['coarse', 'Kreide'], ['p-dots', 'Punkte'], ['p-stripes', 'Streifen'], ['p-check', 'Karo'], ['p-hearts', 'Herzchen'], ['p-stars', 'Sternchen'], ['p-waves', 'Wellen'], ['p-scales', 'Schuppen']];
const PALS = [
  ['Regenbogen', '#c81d3c #ec4b32 #f58a26 #fcc22d #f1e04c #9bc83c #33a457 #1ba7a0 #2389d0 #3155b4 #6d3fa8 #c13d92'], ['Pastell', '#f7b8c4 #fbcbb5 #fde2b3 #fbf3b8 #dbeeb7 #b9e4c4 #b2e5e0 #b5daf2 #bdc8f1 #d0bdee #e9bfe6 #f3d9e4'],
  ['Blumenwiese', '#8f1d3f #c9315f #ec6a8c #f8a9b3 #fcd9cf #f9c74f #f08c2e #6b8f3a #3f6b34 #9dbf6b #7d5ba6 #b79ad3'], ['Meerestiefe', '#07203f #0d3b66 #14599d #2a80bf #57abd6 #94d0e6 #cdebf0 #0c6b6b #1f9e92 #6fcab8 #f4d9a8 #ee7f63'],
  ['Herbstwald', '#4a1c14 #7a2a1a #a83f1d #d1622a #e8923a #f2be56 #c6a13b #8a8432 #5b6328 #3c4322 #6d4a2f #a87c54'], ['Nordlicht', '#10122e #20255c #38379a #6248c4 #9a5fd8 #d47fe0 #0f6f73 #1fa98c #5bdba0 #b3f2b2 #e9f7c4 #f4fbff'],
  ['Haut und Haar', '#fbe3d0 #f3cba9 #e3ab80 #c98a5e #a56a42 #7c4a2d #55301e #351d14 #161013 #7a3b1b #c98b3c #ecd08d'], ['Edelsteine', '#6a0f2f #a3123f #d63c6b #46157a #6f2bb0 #0f2f86 #1c5fd0 #0b6b4b #15a06b #c98a07 #f2bd2c #eef0f7'],
  ['Eiscreme', '#7c4a3a #b98068 #f0d3b8 #fff1dc #f9a8b8 #f26d85 #c9e8b4 #82cda4 #9fdcf0 #ffe07a #ffb35c #cfa8e8'], ['Wüstenabend', '#3a1b3f #6b2a55 #a53a5e #d8555a #f27f57 #f9ae68 #fbd68f #e6b98a #c08a63 #8c5f4a #4f5b72 #8fa3b0'],
  ['Graustufen', '#000000 #1c1c1f #36363b #505057 #6b6b73 #878790 #a2a2aa #bbbbc2 #d2d2d7 #e4e4e8 #f2f2f5 #ffffff'], ['Neon', '#ff1f5a #ff5a1f #ff9d00 #ffe600 #b6ff00 #3dff5c #00ffc3 #00d5ff #1f7bff #6a3dff #c41fff #ff1fd1']
].map(([n, c]) => [n, c.split(' ')]);
let S = { tool: 'fill', color: '#ec4b32', color2: '#fcc22d', pal: 0, inside: true, penOnly: false, fill: 'solid', set: {}, recent: [], base: null, shade: 50, brush: 'pencil', rb: [], fav: [], grp: 'sketch', my: [], lefty: false };
try { S = { ...S, ...JSON.parse(localStorage.getItem('malbuch') || '{}') }; } catch { }
if (!S.base) S.base = S.color; if (!TOOLS.some(t => t.id === S.tool)) S.tool = 'fill'; if (S.tool === 'pick') S.tool = 'fill';
if (TOOLS.find(t => t.id === S.tool).g) S.brush = S.tool; if (!FILLS.some(f => f[0] === S.fill)) S.fill = 'solid';
const keep = () => { try { localStorage.setItem('malbuch', JSON.stringify(S)); } catch { } };
const tool = () => TOOLS.find(t => t.id === S.tool) || TOOLS[0];
const cfg = () => { const t = tool(); return S.set[t.id] ||= { size: t.size || 40, op: t.op }; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexOf = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

// Texturen
const noise = (n, f) => { const c = mk(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), R = rng(99); for (let i = 0; i < n * n; i++) im.data[i * 4 + 3] = f(R, i % n, i / n | 0); x.putImageData(im, 0, 0); return c; };
const smooth = (n, cell, seed) => { const R = rng(seed), g = n / cell, v = Array.from({ length: g * g }, R), e = t => t * t * (3 - 2 * t); return (x, y) => { const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, a = e(X - i), b = e(Y - j), q = (p, r) => v[(r % g) * g + p % g]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
const n2 = smooth(256, 2, 1), n4 = smooth(256, 4, 2), n32 = smooth(256, 32, 3), n64 = smooth(256, 64, 4);
const GRAIN = { fine: noise(256, (R, x, y) => clamp(70 + (n2(x, y) * .6 + R() * .4) * 260, 0, 255)), coarse: noise(256, (R, x, y) => clamp(((n4(x, y) * .55 + n2(x, y) * .45) - .3) * 900, 0, 255)), wash: noise(256, (R, x, y) => clamp(120 + (n32(x, y) * .5 + n64(x, y) * .5) * 150 + n2(x, y) * 14, 0, 255)) };
GRAIN.wax = noise(256, (R, x, y) => clamp(((n4(x, y) * .4 + n2(x, y) * .6) - .22) * 620, 0, 255));
const PATH = { star: new Path2D(), heart: new Path2D('M0 .42C-.75 -.05 -.42 -.5 -.14 -.42Q0 -.38 0 -.2Q0 -.38 .14 -.42C.42 -.5 .75 -.05 0 .42Z') };
for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .22 : .5; PATH.star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } PATH.star.closePath();
const tile = (n, f) => { const c = mk(n, n), x = c.getContext('2d'); x.lineWidth = 9; f(x, n); return c; }, put = (x, p, X, Y, s, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); x.fill(PATH[p]); x.restore(); };
Object.assign(GRAIN, {
  'p-dots': tile(64, x => { for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a, b, 10, 0, TAU); x.fill(); } }), 'p-stripes': tile(48, x => { x.beginPath(); for (const d of [-48, 0, 48]) { x.moveTo(d - 12, 60); x.lineTo(d + 60, -12); } x.lineWidth = 15; x.stroke(); }),
  'p-check': tile(64, x => { x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); }), 'p-hearts': tile(80, x => { put(x, 'heart', 20, 20, 32); put(x, 'heart', 60, 60, 32); }), 'p-stars': tile(80, x => { put(x, 'star', 20, 20, 34); put(x, 'star', 60, 60, 34, .3); }),
  'p-waves': tile(64, x => { x.lineWidth = 8; for (const y of [16, 48]) { x.beginPath(); x.moveTo(-32, y); for (let i = 0; i < 4; i++) x.quadraticCurveTo(-16 + i * 32, y + (i % 2 ? 15 : -15), i * 32, y); x.stroke(); } }),
  'p-scales': tile(64, x => { x.lineWidth = 6; for (const [a, b] of [[32, 0], [0, 32], [64, 32], [32, 64], [0, -32], [64, -32]]) { x.beginPath(); x.arc(a, b, 32, 0, Math.PI); x.stroke(); } })
});
const tips = {};
function tipFor(kind, color) {
  const key = kind + color; if (tips.key === key) return tips.c;
  const n = 128, c = mk(n, n), x = c.getContext('2d'), [r, g, b] = rgb(color), col = a => `rgba(${r},${g},${b},${a})`;
  if (kind === 'bristle') { const R = rng(5); x.fillStyle = col(.5); x.beginPath(); x.ellipse(64, 64, 26, 60, 0, 0, TAU); x.fill(); for (let i = 0; i < 90; i++) { const y = (R() * 2 - 1) * 60, w = 26 * Math.sqrt(1 - (y / 62) ** 2); x.fillStyle = col(.35 + R() * .65); x.beginPath(); x.arc(64 + (R() * 2 - 1) * w, 64 + y, 1.5 + R() * 4, 0, TAU); x.fill(); } }
  else { const G = x.createRadialGradient(64, 64, 0, 64, 64, 63), st = { hard: [[0, 1], [.93, 1], [1, 0]], soft: [[0, 1], [.55, .9], [1, 0]], air: [[0, 1], [.25, .72], [.5, .32], [.75, .08], [1, 0]], wash: [[0, .75], [.7, .85], [.9, 1], [1, 0]] }[kind]; st.forEach(([o, a]) => G.addColorStop(o, col(a))); x.fillStyle = G; x.fillRect(0, 0, n, n); }
  tips.key = key; return tips.c = c;
}

// ---------- Dokument ----------
const lay = () => mk(W, H), cv = {}, cx = {};
let doc = null, lab, regs, undoS = [], redoS = [], bytes = 0;
function layers() { if (cv.paint) return; for (const n of ['lines', 'paint', 'base', 'stroke', 'tmp']) { cv[n] = lay(); cx[n] = cv[n].getContext('2d'); } }
// Flächen zwischen den Linien erkennen: zusammenhängende helle Pixel, danach ein paar Pixel unter die Linie wachsen
function findRegions(ctx, w, h, grow = 4) {
  const d = ctx.getImageData(0, 0, w, h).data, N = w * h, lab = new Int32Array(N), bar = new Uint8Array(N), q = new Int32Array(N), regs = [null];
  for (let i = 0; i < N; i++) bar[i] = d[i * 4 + 3] > 95 ? 1 : 0;
  let e = 0;
  for (let p = 0; p < N; p++) { if (bar[p] || lab[p]) continue;
    const id = regs.length, s = e; let x0 = w, y0 = h, x1 = 0, y1 = 0, sx = 0, sy = 0; lab[p] = id; q[e++] = p;
    for (let i = s; i < e; i++) { const a = q[i], x = a % w, y = (a - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; sx += x; sy += y;
      if (x && !bar[a - 1] && !lab[a - 1]) { lab[a - 1] = id; q[e++] = a - 1; } if (x < w - 1 && !bar[a + 1] && !lab[a + 1]) { lab[a + 1] = id; q[e++] = a + 1; }
      if (y && !bar[a - w] && !lab[a - w]) { lab[a - w] = id; q[e++] = a - w; } if (y < h - 1 && !bar[a + w] && !lab[a + w]) { lab[a + w] = id; q[e++] = a + w; } }
    if (e - s < 40) { for (let i = s; i < e; i++) { lab[q[i]] = 0; bar[q[i]] = 1; } e = s; continue; }
    regs.push({ x0, y0, x1, y1, n: e - s, cx: sx / (e - s), cy: sy / (e - s) }); }
  let cur = [], nx; for (let i = 0; i < e; i++) { const a = q[i], x = a % w; if ((x && bar[a - 1]) || (x < w - 1 && bar[a + 1]) || (a >= w && bar[a - w]) || (a < N - w && bar[a + w])) cur.push(a); }
  for (let g = 0; g < grow; g++) { nx = []; for (const a of cur) { const x = a % w, id = lab[a]; const t = b => { if (!lab[b]) { lab[b] = id; nx.push(b); } }; if (x) t(a - 1); if (x < w - 1) t(a + 1); if (a >= w) t(a - w); if (a < N - w) t(a + w); } cur = nx; }
  for (const r of regs) if (r) { r.x0 = Math.max(0, r.x0 - grow); r.y0 = Math.max(0, r.y0 - grow); r.x1 = Math.min(w - 1, r.x1 + grow); r.y1 = Math.min(h - 1, r.y1 + grow); }
  return { lab, regs };
}
function regionAt(x, y) { x |= 0; y |= 0; for (let r = 0; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H && lab[Y * W + X]) return lab[Y * W + X]; } return 0; }
let maskC = { id: 0 };
function maskOf(id) { if (maskC.id === id) return maskC; const r = regs[id], w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer);
  for (let j = 0; j < h; j++) { let p = (r.y0 + j) * W + r.x0, o = j * w; for (let i = 0; i < w; i++) if (lab[p + i] === id) d[o + i] = 0xff000000; } x.putImageData(im, 0, 0); return maskC = { id, c, r, w, h }; }

// stroke -> tmp (Körnung, Flächenmaske) -> paint, nur im geänderten Rechteck
function compose(k, x0, y0, x1, y1) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); const m = k.mask; if (m) { x0 = Math.max(x0, m.r.x0); y0 = Math.max(y0, m.r.y0); x1 = Math.min(x1, m.r.x1 + 1); y1 = Math.min(y1, m.r.y1 + 1); }
  const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return; const b = k.box; b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1);
  const T = cx.tmp, P = cx.paint; for (const c of [T, P]) { c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.clearRect(x0, y0, w, h); }
  T.drawImage(cv.stroke, x0, y0, w, h, x0, y0, w, h); T.globalCompositeOperation = 'destination-in';
  if (k.t.grain) { T.fillStyle = T.createPattern(GRAIN[k.t.grain], 'repeat'); T.fillRect(x0, y0, w, h); }
  if (m) T.drawImage(m.c, m.r.x0, m.r.y0);
  P.drawImage(cv.base, x0, y0, w, h, x0, y0, w, h); P.globalAlpha = k.op; P.globalCompositeOperation = k.t.erase ? 'destination-out' : k.t.blend || 'source-over'; P.drawImage(cv.tmp, x0, y0, w, h, x0, y0, w, h);
  T.restore(); P.restore(); redraw();
}
const newStroke = (t, reg) => ({ t: t.id === 'fill' && GRAIN[S.fill] ? { ...t, grain: S.fill } : t, op: cfg().op / 100, mask: reg ? maskOf(reg) : null, box: [W, H, 0, 0] });
function commit(k) {
  const [x, y, X, Y] = k.box, w = X - x, h = Y - y; cx.stroke.clearRect(0, 0, W, H); if (w <= 0 || h <= 0) return;
  push({ x, y, im: cx.base.getImageData(x, y, w, h) }); cx.base.clearRect(x, y, w, h); cx.base.drawImage(cv.paint, x, y, w, h, x, y, w, h); changed();
}
function cancel(k) { holdOff(); if (k.pick || k.wait) return; cx.stroke.clearRect(0, 0, W, H); cx.paint.clearRect(0, 0, W, H); cx.paint.drawImage(cv.base, 0, 0); redraw(); }
function push(u) { undoS.push(u); bytes += u.im.data.length; redoS.forEach(r => bytes -= r.im.data.length); redoS = []; while (undoS.length > 1 && (bytes > 140e6 || undoS.length > 80)) bytes -= undoS.shift().im.data.length; hist(); }
function swap(from, to) { if (stroke || !from.length) return; const u = from.pop(), w = u.im.width, h = u.im.height, old = cx.paint.getImageData(u.x, u.y, w, h); for (const n of ['paint', 'base']) cx[n].putImageData(u.im, u.x, u.y); to.push({ x: u.x, y: u.y, im: old }); hist(); changed(); redraw(); }
const undo = () => swap(undoS, redoS), redo = () => swap(redoS, undoS), hist = () => { $('undo').disabled = !undoS.length; $('redo').disabled = !redoS.length; };

// ---------- Malen ----------
let stroke = null;
function stamp(k, x, y, p, tilt, ang) {
  const t = k.t, c = k.cx || cx.stroke; let s = k.size * (1 - t.ps + t.ps * p) * (t.tilt ? 1 + tilt * 2.2 : 1); s = Math.max(1.2, s); const a = t.flow * (1 - t.pa + t.pa * p) * (t.tilt ? 1 - tilt * .55 : 1);
  if (t.smudge) smear(k, x, y, s);
  else if (t.hair) { const o = t.hair, B = k.rgb ||= rgb(k.color); c.lineCap = 'round'; for (let i = 0; i < o.n; i++) { const q = Math.random() * TAU, r = Math.sqrt(Math.random()) * s / 2, a = (o.up ? -Math.PI / 2 : ang) + (Math.random() - .5) * 2 * o.spread, L = s * o.len * (.6 + Math.random() * .5), l = Math.random(), f = l > .6 ? (l - .6) * .9 : (.6 - l) * .6, m = l > .6 ? 255 : 0, X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r, b = a + (Math.random() - .5) * 2 * (o.bend || 0);
    c.strokeStyle = hexOf(B.map(v => v + (m - v) * f)); c.lineWidth = Math.max(1.3, s * o.w * (.6 + Math.random() * .8)); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * L * .5, Y + Math.sin(a) * L * .5, X + Math.cos(b) * L, Y + Math.sin(b) * L); c.stroke(); } }
  else if (t.shape) { const z = s * (.55 + Math.random() * .45), B = k.rgb ||= rgb(k.color), l = Math.random() * .35, m = Math.random() > .5 ? 255 : 0, q = Math.random() * TAU, j = Math.random() * s * .3; c.save(); c.translate(x + Math.cos(q) * j, y + Math.sin(q) * j); c.scale(z, z); c.fillStyle = c.strokeStyle = hexOf(B.map(v => v + (m - v) * l)); c.lineCap = 'round';
    if (PATH[t.shape]) { c.rotate((Math.random() - .5) * .9); c.fill(PATH[t.shape]); }
    else if (t.shape === 'flake') { c.rotate(q); c.lineWidth = .07; c.beginPath(); for (let i = 0; i < 6; i++) { const C = Math.cos(i * TAU / 6), D = Math.sin(i * TAU / 6); c.moveTo(0, 0); c.lineTo(C * .48, D * .48); for (const e of [-1, 1]) { c.moveTo(C * .28, D * .28); c.lineTo(Math.cos(i * TAU / 6 + e * .4) * .43, Math.sin(i * TAU / 6 + e * .4) * .43); } } c.stroke(); }
    else { c.lineWidth = .06; c.globalAlpha = .22; c.beginPath(); c.arc(0, 0, .45, 0, TAU); c.fill(); c.globalAlpha = 1; c.stroke(); c.beginPath(); c.arc(0, 0, .3, -2.6, -1.7); c.stroke(); } c.restore(); }
  else if (t.scatter) { for (let i = 0; i < 3; i++) { const q = Math.random() * TAU, r = Math.sqrt(Math.random()) * s / 2, z = Math.random() ** 2 * s * .09 + 1.4, l = Math.random(), base = rgb(k.color), mix = l > .72 ? 255 : 0, f = l > .72 ? .65 : l * .45; c.fillStyle = hexOf(base.map(v => v + (mix - v) * f)); c.beginPath(); const X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r; if (l > .9) { c.moveTo(X, Y - z * 2.4); c.quadraticCurveTo(X, Y, X + z * 2.4, Y); c.quadraticCurveTo(X, Y, X, Y + z * 2.4); c.quadraticCurveTo(X, Y, X - z * 2.4, Y); c.quadraticCurveTo(X, Y, X, Y - z * 2.4); } else c.arc(X, Y, z, 0, TAU); c.fill(); } }
  else { c.globalAlpha = clamp(a, 0, 1); if (t.dir) { c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(k.tip, -s / 2, -s / 2, s, s); c.restore(); } else c.drawImage(k.tip, x - s / 2, y - s / 2, s, s); c.globalAlpha = 1; }
  const r = s * (t.hair ? .55 + t.hair.len * 1.15 : .62) + 3, d = k.dirty; d[0] = Math.min(d[0], x - r); d[1] = Math.min(d[1], y - r); d[2] = Math.max(d[2], x + r); d[3] = Math.max(d[3], y + r); return Math.max(.8, s * t.gap);
}
// Verwischen: Farbe unter der Spitze aufnehmen, mitnehmen und weich wieder ablegen
function smear(k, x, y, s) {
  const n = Math.ceil(k.size), z = n / 2, m = k.mask, first = !k.sm; if (first) { for (const q of ['sm', 'fl', 'db']) k[q] = mk(n, n).getContext('2d'); k.tp = tipFor('soft', '#000000'); }
  const f = k.fl, ox = x - z, oy = y - z; f.globalCompositeOperation = 'source-over'; f.fillStyle = '#fff'; f.fillRect(0, 0, n, n); f.drawImage(k.from || cv.base, -ox, -oy); f.drawImage((k.cx || cx.stroke).canvas, -ox, -oy); if (m) { f.globalCompositeOperation = 'destination-in'; f.drawImage(m.c, m.r.x0 - ox, m.r.y0 - oy); }
  k.sm.globalAlpha = first ? 1 : .16; k.sm.drawImage(f.canvas, 0, 0); if (first) return;
  const d = k.db; d.globalCompositeOperation = 'copy'; d.drawImage(k.sm.canvas, 0, 0); d.globalCompositeOperation = 'destination-in'; d.drawImage(k.tp, z - s / 2, z - s / 2, s, s); const c = k.cx || cx.stroke; c.globalAlpha = .7; c.drawImage(d.canvas, ox, oy); c.globalAlpha = 1;
}
const flush = k => { compose(k, ...k.dirty); k.dirty = [W, H, 0, 0]; };
function curve(k, a, m, b) { // quadratische Kurve a -> b mit Kontrollpunkt m, gleichmäßig gestempelt
  const n = Math.max(2, Math.ceil((Math.hypot(m.x - a.x, m.y - a.y) + Math.hypot(b.x - m.x, b.y - m.y)) / 1.5)); let px = a.x, py = a.y;
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * a.x + 2 * u * t * m.x + t * t * b.x, y = u * u * a.y + 2 * u * t * m.y + t * t * b.y, d = Math.hypot(x - px, y - py); k.left -= d; if (d) k.ang = Math.atan2(y - py, x - px); if (k.left <= 0) k.left = stamp(k, x, y, a.p + (b.p - a.p) * t, a.t + (b.t - a.t) * t, k.ang); px = x; py = y; }
}
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, p: (a.p + b.p) / 2, t: (a.t + b.t) / 2 });
function begin(q) {
  const t = tool(); if (t.id === 'pick') { pick(q); stroke = { pick: 1 }; return; }
  const onPage = q.x >= 0 && q.y >= 0 && q.x < W && q.y < H, reg = (S.inside || t.id === 'fill') && onPage ? regionAt(q.x, q.y) : 0;
  if ((S.inside || t.id === 'fill') && !reg) { if (t.id !== 'fill') stroke = { wait: 1 }; return; } const k = stroke = newStroke(t, reg);
  if (t.id === 'fill') { k.a = q; fillPaint(k, q); return; }
  Object.assign(k, { size: cfg().size, color: t.color || (t.erase ? '#000000' : S.color), tip: t.tip && !t.scatter ? tipFor(t.tip, t.color || (t.erase ? '#000000' : S.color)) : null, last: q, m: q, left: 0, ang: 0, dirty: [W, H, 0, 0] }); k.left = stamp(k, q.x, q.y, q.p, q.t, 0); flush(k);
}
function extend(q) { const k = stroke; if (!k) return; if (k.wait) { stroke = null; begin(q); return; } if (k.pick) return pick(q); if (k.t.id === 'fill') { if (grad()) k.b = q; return; } if (Math.hypot(q.x - k.last.x, q.y - k.last.y) < .7) return; const m = mid(k.last, q); curve(k, k.m, k.last, m); k.m = m; k.last = q; }
function frame() { const k = stroke; if (!k || k.pick || k.wait) return; if (k.t.id === 'fill') { if (k.b) fillPaint(k, k.b); } else if (k.dirty[2]) flush(k); }
const grad = () => S.fill === 'linear' || S.fill === 'radial';
function end() { holdOff(); const k = stroke; stroke = null; if (k?.pick) { S.tool = S.last || S.brush; keep(); ui(); } if (!k || k.pick || k.wait) return; if (k.t.id !== 'fill') { curve(k, k.m, k.last, k.last); if (k.dirty[2]) flush(k); } if (!k.t.erase && !k.t.color && !k.t.smudge) remember(S.color); commit(k); }
function fillPaint(k, q) { const c = cx.stroke, r = k.mask.r, a = k.a, drag = Math.hypot(q.x - a.x, q.y - a.y) > 12; let f = S.color;
  if (S.fill === 'linear') f = drag ? c.createLinearGradient(a.x, a.y, q.x, q.y) : c.createLinearGradient(0, r.y0, 0, r.y1);
  if (S.fill === 'radial') f = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, drag ? Math.hypot(q.x - a.x, q.y - a.y) : Math.max(r.x1 - r.x0, r.y1 - r.y0) * .6);
  if (grad()) { f.addColorStop(0, S.color); f.addColorStop(1, S.color2); } c.clearRect(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1); c.fillStyle = f; c.fillRect(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1); compose(k, r.x0, r.y0, r.x1 + 1, r.y1 + 1); }
function pick(q) { if (q.x < 0 || q.y < 0 || q.x >= W || q.y >= H) return; const d = cx.paint.getImageData(q.x | 0, q.y | 0, 1, 1).data, a = d[3] / 255; setColor(hexOf([0, 1, 2].map(i => d[i] * a + 255 * (1 - a)))); }

// Stift 3 Sekunden still halten: Farbe unter der Spitze übernehmen, der begonnene Strich verschwindet wieder
const HOLD = 3000; let hold = null; const holdOff = () => { if (!hold) return; clearTimeout(hold.a); clearTimeout(hold.b); hold = null; $('hold').hidden = true; };
function colorUnder(q, id) { // häufigste Farbe rund um die Spitze, nur aus derselben Fläche und ohne den gerade begonnenen Strich
  const n = 13, x0 = clamp(Math.round(q.x) - 6, 0, W - n), y0 = clamp(Math.round(q.y) - 6, 0, H - n), d = cx.base.getImageData(x0, y0, n, n).data, m = new Map(); let best = null;
  for (let i = 0; i < n * n; i++) { const a = d[i * 4 + 3]; if (a < 40 || id && lab[(y0 + (i / n | 0)) * W + x0 + i % n] !== id) continue; const v = [0, 1, 2].map(j => d[i * 4 + j] * a / 255 + 255 - a), k = v.map(z => z >> 4).join(); const b = m.get(k) || { n: 0, s: [0, 0, 0] }; b.n++; v.forEach((z, j) => b.s[j] += z); m.set(k, b); if (!best || b.n > best.n) best = b; }
  return best && hexOf(best.s.map(z => z / best.n));
}
function holdOn(e, q) {
  holdOff(); const k = stroke; if (!k || k.pick || k.wait) return; const col = colorUnder(q, regionAt(q.x, q.y)), me = hold = { x: e.clientX, y: e.clientY };
  me.a = setTimeout(() => { if (hold !== me || stroke !== k || !col) return; const o = $('hold'); o.style.left = me.x + 'px'; o.style.top = me.y + 'px'; o.style.setProperty('--h', col); o.hidden = false; }, 600);
  me.b = setTimeout(() => { if (hold !== me) return; holdOff(); if (stroke !== k) return; if (!col) return toast('Hier ist noch keine Farbe.'); cancel(k); stroke = null; setColor(col); toast('Farbe übernommen.'); }, HOLD);
}

// ---------- Ansicht und Gesten ----------
const view = $('view'), vx = view.getContext('2d'); let T = { x: 0, y: 0, s: 1, r: 0 }, need = false, dpr = 1;
const redraw = () => { if (need) return; need = true; requestAnimationFrame(draw); };
function draw() { need = false; if (!doc) return; frame(); need = false; vx.setTransform(1, 0, 0, 1, 0, 0); vx.clearRect(0, 0, view.width, view.height); const c = Math.cos(T.r) * T.s * dpr, s = Math.sin(T.r) * T.s * dpr; vx.setTransform(c, s, -s, c, T.x * dpr, T.y * dpr);  vx.fillStyle = '#fff'; vx.fillRect(0, 0, W, H); vx.imageSmoothingQuality = 'high'; vx.drawImage(cv.paint, 0, 0); vx.drawImage(cv.lines, 0, 0); }
function fit() { // hochkant: neben Leiste und Ecken, damit nichts vom Bild verdeckt ist; quer passt es ohnehin dazwischen
  const w = view.clientWidth, b = view.clientHeight - $('dock').offsetHeight - 10, t0 = Math.max(10, parseFloat(getComputedStyle($('tl')).paddingTop) + 4), a = $('side').offsetWidth + 8, t = $('tl').offsetHeight + 8, s0 = Math.min((w - 20) / W, (b - t0) / H), free = (w - W * s0) / 2 > Math.max(a, $('tr').offsetWidth);
  T = free ? { r: 0, s: s0, x: (w - W * s0) / 2, y: t0 } : { r: 0, s: Math.min((w - a - 10) / W, (b - t) / H) }; if (!free) { T.x = S.lefty ? (w - a + 10 - W * T.s) / 2 : a + (w - a - 10 - W * T.s) / 2; T.y = t + (b - t - H * T.s) / 2; } redraw(); }
function resize() { if (!doc) return; dpr = Math.min(devicePixelRatio || 1, 2); view.width = view.clientWidth * dpr; view.height = view.clientHeight * dpr; fit(); }
addEventListener('resize', resize);
const toDoc = (X, Y) => { const x = X - T.x, y = Y - T.y, c = Math.cos(T.r) / T.s, s = Math.sin(T.r) / T.s; return { x: x * c + y * s, y: -x * s + y * c }; };
const tiltOf = e => { if (e.altitudeAngle != null) return 90 - e.altitudeAngle * 180 / Math.PI; const r = Math.PI / 180, t = v => Math.tan(clamp(v || 0, -89, 89) * r); return Math.atan(Math.hypot(t(e.tiltX), t(e.tiltY))) / r; };
// Stifte ohne Drucksensor (Apple Pencil USB-C) melden evtl. dauerhaft 0: dann mit mittlerem Druck malen
const sample = e => { const q = toDoc(e.clientX, e.clientY), pen = e.pointerType === 'pen'; if (pen && e.pressure > 0) zeroP = false; q.p = pen && !(zeroP && !e.pressure) ? clamp(Math.pow(e.pressure || .1, .75), .06, 1) : .62; q.t = pen ? clamp((tiltOf(e) - 42) / 28, 0, 1) : 0; return q; };
// Handballen: Berührungen während und kurz nach einem Stiftstrich sowie sehr große Auflageflächen
let penDown = false, penT = -1e9, zeroP = true; const penBusy = () => penDown || performance.now() - penT < 450, isPalm = e => penBusy() || S.penOnly && Math.max(e.width || 0, e.height || 0) > 90;
const P = new Map(); let drawer = null, gest = null, tap = null;
const two = () => { const [a, b] = [...P.values()]; return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y), a: Math.atan2(b.y - a.y, b.x - a.x) } : { x: a.x, y: a.y, d: 1, a: 0 }; };
view.addEventListener('pointerdown', e => {
  e.preventDefault(); closeMenus(); try { view.setPointerCapture(e.pointerId); } catch { }
  if (e.pointerType === 'pen') { if (!S.penSeen) { S.penSeen = S.penOnly = true; keep(); ui(); toast('Apple Pencil erkannt: Finger verschieben jetzt das Bild.'); } const palm = gest && tap ? { t: tap.t, T: gest.T } : null; P.clear(); gest = tap = null; if (stroke) { if (penDown) end(); else cancel(stroke); }
    // Hat der Handballen das Bild kurz vor dem Stift verschoben, zurück zur alten Ansicht
    if (palm && e.timeStamp - palm.t < 600) { T = palm.T; redraw(); } 
    penDown = true; penT = performance.now(); drawer = e.pointerId; stroke = null; const q = sample(e); begin(q); holdOn(e, q); return; }
  if (e.pointerType === 'touch' && isPalm(e)) return;
  P.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (P.size === 1) tap = { t: e.timeStamp, n: 1, m: 0 }; else if (tap) tap.n = Math.max(tap.n, P.size);
  if (P.size === 1 && !S.penOnly && !e.button) { drawer = e.pointerId; const q = sample(e); begin(q); holdOn(e, q); }
  else { if (stroke) { cancel(stroke); stroke = null; } drawer = null; gest = { ...two(), T: { ...T } }; }
});
view.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' || e.pointerType === 'pen') hover(e);
  if (hold && e.pointerId === drawer && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) holdOff();
  if (e.pointerId === drawer && stroke) { for (const q of [...(e.getCoalescedEvents?.() || []), e]) extend(sample(q)); const o = P.get(e.pointerId); if (o) { o.x = e.clientX; o.y = e.clientY; } redraw(); return; }
  const o = P.get(e.pointerId); if (!o) return; if (tap) tap.m += Math.hypot(e.clientX - o.x, e.clientY - o.y); o.x = e.clientX; o.y = e.clientY; if (!gest) return;
  const g = two(), G = gest.T, z = P.size > 1 ? clamp(G.s * g.d / gest.d, .1, 10) / G.s : 1; let da = P.size > 1 ? g.a - gest.a : 0, r = G.r + da; if (Math.abs(Math.atan2(Math.sin(r), Math.cos(r))) < .09) { r = 0; da = -G.r; }
  const c = Math.cos(da) * z, s = Math.sin(da) * z, x = G.x - gest.x, y = G.y - gest.y; T = { s: G.s * z, r, x: g.x + x * c - y * s, y: g.y + x * s + y * c }; redraw();
});
const up = e => {
  if (e.pointerId === drawer) { drawer = null; if (penDown) { penDown = false; penT = performance.now(); end(); } else if (e.type === 'pointercancel') { if (stroke) cancel(stroke); stroke = null; } else end(); P.delete(e.pointerId); return; }
  if (!P.delete(e.pointerId)) return; if (P.size) { gest = { ...two(), T: { ...T } }; return; } gest = null;
  if (tap && tap.n > 1 && tap.m < 18 && e.timeStamp - tap.t < 350) tap.n === 2 ? undo() : redo(); tap = null;
};
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(n, up);
// Kommt das Loslassen nie an (App-Wechsel, Mitteilung), Strich behalten und Eingabe freigeben
const release = () => { if (drawer != null) { drawer = null; penDown = false; end(); } P.clear(); gest = tap = null; }; addEventListener('blur', release);
// Aufliegende Hand darf keine Werkzeuge oder Regler auslösen, der Stift selbst schon
let lastType = ''; $('editor').addEventListener('pointerdown', e => { lastType = e.pointerType; }, true);
$('editor').addEventListener('touchstart', e => { if (e.target !== view && lastType === 'touch' && penBusy()) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false });
 view.addEventListener('pointerleave', () => $('cursor').hidden = true);
function hover(e) { const t = tool(), c = $('cursor'); if (!t.size) { c.hidden = true; return; } c.hidden = false; c.style.width = c.style.height = Math.max(4, cfg().size * T.s) + 'px'; c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }
view.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) { const z = clamp(T.s * Math.exp(-e.deltaY * .01), .1, 10) / T.s; T.x = e.clientX + (T.x - e.clientX) * z; T.y = e.clientY + (T.y - e.clientY) * z; T.s *= z; } else { T.x -= e.deltaX; T.y -= e.deltaY; } redraw(); }, { passive: false });
for (const n of ['touchstart', 'touchmove', 'touchend']) view.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); view.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!doc || e.target.tagName === 'INPUT') return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } });

// ---------- Bedienung ----------
const SH = { fill: 'M8 30L20 18L34 32V80H8ZM20 18V6', pencil: 'M10 80V30L20 4L30 30V80Z', marker: 'M8 80V34L14 24V10L26 5V24L32 34V80Z', brush: 'M14 80V44L10 36C8 22 16 14 20 3C24 14 32 22 30 36L26 44V80Z', water: 'M15 80V48L7 38C5 24 14 22 20 6C26 22 35 24 33 38L25 48V80Z', air: 'M12 80V36L17 28V8H23V28L28 36V80Z', chalk: 'M9 80V12Q20 5 31 9V80Z', glitter: 'M9 80V32H15V20L20 6L25 20V32H31V80Z', eraser: 'M7 80V14Q7 6 14 6H26Q33 6 33 14V80Z', pick: 'M15 80V40H11V32H15V12Q20 2 25 12V32H29V40H25V80Z' };
const TIPY = { fill: 40, pencil: 15, marker: 24, brush: 36, water: 38, air: 28, chalk: 80, glitter: 20, eraser: 32, pick: 14 };
const BODY = { fill: '#8fa1b8', pencil: 'C', marker: '#f1f1f4', brush: '#b4713a', water: '#4a74ac', air: '#a9b0bd', chalk: 'C', glitter: '#e7c64f', eraser: '#3e78c8', pick: '#c9d3de' };
const toolPic = (t, col) => { const k = t.sh || t.id, id = 'c-' + t.id; return `<svg class="tp" viewBox="0 0 40 80"><clipPath id="${id}"><path d="${SH[k]}"/></clipPath><g clip-path="url(#${id})"><rect width="40" height="80" fill="${BODY[k] === 'C' ? col : BODY[k]}"/>${k === 'pencil' ? '<path d="M0 34H40V12L20 0L0 12Z" fill="#ecc99a"/>' : ''}<rect width="40" height="${TIPY[k]}" fill="${k === 'eraser' ? '#f29cab' : col}"/>${k === 'brush' || k === 'water' ? '<rect y="42" width="40" height="13" fill="#c8ccd4"/>' : ''}<rect x="25" width="15" height="80" fill="#0002"/><rect x="11" width="4" height="80" fill="#fff5"/></g></svg>`; };
const DEMO = ['#ff8a3d', '#f2555a', '#ffd23f', '#3ecf8e', '#4aa8ff', '#b07bff', '#ff7ac0'];
// Strichprobe im Pinselmenü, gemalt mit demselben Pinsel wie im Bild
function demo(t, i) {
  const w = 300, h = 84, c = mk(w, h), g = c.getContext('2d'), o = mk(w, h), O = o.getContext('2d'), col = t.color || DEMO[i % DEMO.length], z = clamp(t.size * .55, 7, 46), k = { t, cx: g, size: z, color: col, tip: t.tip && !t.scatter ? tipFor(t.tip, col) : null, left: 0, ang: 0, dirty: [0, 0, 0, 0] };
  if (t.smudge || t.erase || t.id === 'shadow' || t.id === 'light') { O.fillStyle = '#ff8a3d'; O.fillRect(20, 16, 130, 52); O.fillStyle = '#4aa8ff'; O.fillRect(150, 16, 130, 52); }
  if (t.smudge) { const f = mk(w, h), F = f.getContext('2d'); F.drawImage(o, 0, 0); k.from = f; k.size = 40; }
  const n = 14; let a = null; for (let j = 0; j <= n; j++) { const u = j / n, q = { x: t.smudge ? 100 + u * 110 : 34 + u * (w - 74), y: h / 2 + Math.sin(u * 9) * (t.smudge ? 6 : 11), p: .35 + Math.sin(u * 3.1) * .6, t: 0 }; if (a) curve(k, a, mid(a, q), q); else stamp(k, q.x, q.y, q.p, 0, 0); a = q; }
  if (t.grain) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = g.createPattern(GRAIN[t.grain], 'repeat'); if (t.g === 'pat') g.scale(.6, .6); g.fillRect(0, 0, 600, 200); }
  O.globalCompositeOperation = t.erase ? 'destination-out' : t.smudge || t.id === 'shadow' || t.id === 'light' ? 'source-atop' : 'source-over'; O.globalAlpha = t.op / 100; O.drawImage(c, 0, 0); return o;
}
function demoFill([id], i) { const c = mk(300, 84), x = c.getContext('2d'), a = DEMO[i % 7], b = DEMO[(i + 4) % 7]; x.fillStyle = a; if (id === 'linear' || id === 'radial') { const g = id === 'linear' ? x.createLinearGradient(20, 0, 280, 0) : x.createRadialGradient(150, 42, 0, 150, 42, 130); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; } x.beginPath(); x.roundRect ? x.roundRect(20, 10, 260, 64, 18) : x.rect(20, 10, 260, 64); x.fill(); if (GRAIN[id]) { x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(GRAIN[id], 'repeat'); if (id[1] === '-') x.scale(.6, .6); x.fillRect(0, 0, 600, 200); } return c; }
const demos = new Map(), shown = (id, f) => { if (!demos.has(id)) demos.set(id, f()); return demos.get(id); };
const svg = n => `<svg class="ic" viewBox="0 0 24 24"><path d="${ICON[n]}"/></svg>`;
function row(t, i, on, go, pic) { const d = document.createElement('div'), b = document.createElement('button'); d.className = 'br'; b.className = 'bt'; b.innerHTML = (pic || '') + `<span>${t.name}</span>`; b.setAttribute('aria-pressed', on); b.onclick = go; d.append(b); return { d, b }; }
function brushList() {
  $('bcats').innerHTML = GROUPS.map(([id, n, ic]) => `<button data-g="${id}" aria-pressed="${id === S.grp}">${svg(ic)}<span>${n}</span></button>`).join(''); $('bname').textContent = GROUPS.find(g => g[0] === S.grp)[1];
  const l = S.grp === 'recent' ? S.rb.map(id => TOOLS.find(t => t.id === id)).filter(Boolean) : S.grp === 'fav' ? TOOLS.filter(t => S.fav.includes(t.id)) : TOOLS.filter(t => t.g === S.grp), box = $('blist'); box.replaceChildren(); box.scrollTop = 0;
  if (!l.length) box.innerHTML = `<p>${S.grp === 'fav' ? 'Tippe bei einem Pinsel auf den Stern, dann findest du ihn hier.' : 'Hier erscheinen die Pinsel, mit denen du gemalt hast.'}</p>`;
  for (const t of l) { const i = TOOLS.indexOf(t), { d, b } = row(t, i, S.brush === t.id && tool().g, () => { S.tool = S.brush = t.id; keep(); closeMenus(); ui(); }, toolPic(t, t.color || DEMO[i % DEMO.length])); b.dataset.t = t.id; b.append(shown(t.id, () => demo(t, i)));
    const f = document.createElement('button'); f.className = 'fv'; f.innerHTML = svg('star'); f.setAttribute('aria-label', t.name + ' als Favorit'); f.setAttribute('aria-pressed', S.fav.includes(t.id)); f.onclick = () => { S.fav = S.fav.includes(t.id) ? S.fav.filter(x => x !== t.id) : [...S.fav, t.id]; keep(); brushList(); }; d.append(f); box.append(d); }
}
function fillList() { $('flist').replaceChildren(...FILLS.map((f, i) => { const { d, b } = row({ name: f[1] }, i, S.fill === f[0], () => { S.fill = f[0]; S.tool = 'fill'; keep(); closeMenus(); ui(); if (grad()) toast('Tippen oder in der Fläche ziehen. Der Verlauf nutzt die letzten zwei Farben.'); }); b.dataset.f = f[0]; b.append(shown('f' + f[0], () => demoFill(f, i))); return d; })); }
$('bcats').onclick = e => { const b = e.target.closest('button'); if (b) { S.grp = b.dataset.g; keep(); brushList(); } };
// Erstes Tippen wählt das Werkzeug, nochmaliges Tippen öffnet die Auswahl
const toggle = (id, fill) => { const h = $(id).hidden; closeMenus(); if (h) { fill?.(); $(id).hidden = false; } };
$('brushGo').onclick = () => { if (tool().g || !S.seenB) { S.seenB = 1; S.tool = S.brush; if (!['recent', 'fav'].includes(S.grp)) S.grp = tool().g; toggle('brushes', brushList); } else { closeMenus(); S.tool = S.brush; } keep(); ui(); };
$('fillGo').onclick = () => { if (S.tool === 'fill') toggle('fills', fillList); else { closeMenus(); S.tool = 'fill'; } keep(); ui(); };
$('eraseGo').onclick = () => { closeMenus(); S.tool = 'eraser'; keep(); ui(); };
$('pickGo').onclick = () => { closeMenus(); if (S.tool === 'pick') S.tool = S.last || S.brush; else { S.tool = 'pick'; toast('Tippe im Bild auf die Farbe, die du aufnehmen willst.'); } ui(); };

// Regler: senkrecht links für Größe und Deckkraft, waagerecht unten für heller und dunkler
function slider(id, get, set, text, done) {
  const el = $(id), vert = el.classList.contains('v'); let act = null; el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100); el.innerHTML = '<i></i><b></b>';
  const sync = () => { const v = clamp(get(), 0, 100); el.style.setProperty('--p', v / 100); el.setAttribute('aria-valuenow', Math.round(v)); el.setAttribute('aria-valuetext', text()); }, off = () => el.getAttribute('aria-disabled') === 'true';
  const at = e => { const r = el.getBoundingClientRect(), m = 14; set(100 * clamp(vert ? (r.bottom - m - e.clientY) / (r.height - 2 * m) : (e.clientX - r.left - m) / (r.width - 2 * m), 0, 1)); sync(); const t = $('tipv'); t.textContent = text(); t.hidden = !vert; const q = el.getBoundingClientRect(), k = $('side').getBoundingClientRect(); t.style.top = q.top + m + (1 - get() / 100) * (q.height - 2 * m) + 'px'; t.style.left = S.lefty ? k.left - 12 + 'px' : k.right + 12 + 'px'; t.style.transform = S.lefty ? 'translate(-100%,-50%)' : 'translateY(-50%)'; };
  el.onpointerdown = e => { if (off() || act != null || e.pointerType === 'touch' && penBusy()) return; e.preventDefault(); act = e.pointerId; try { el.setPointerCapture(act); } catch { } at(e); }; el.onpointermove = e => { if (e.pointerId === act) at(e); };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId !== act) return; act = null; $('tipv').hidden = true; $('cursor').hidden = true; done?.(); keep(); };
  el.onkeydown = e => { const d = { ArrowUp: 2, ArrowRight: 2, ArrowDown: -2, ArrowLeft: -2 }[e.key]; if (d && !off()) { e.preventDefault(); set(clamp(get() + d, 0, 100)); sync(); $('cursor').hidden = true; keep(); } }; return sync;
}
const toSize = v => Math.round(2 * Math.pow(130, v / 100)), toV = s => Math.log(s / 2) / Math.log(130) * 100;
const probe = () => { const c = $('cursor'); c.hidden = false; c.style.width = c.style.height = cfg().size * T.s + 'px'; c.style.left = '50%'; c.style.top = '45%'; };
const syncs = [slider('size', () => toV(cfg().size), v => { cfg().size = toSize(v); probe(); }, () => String(cfg().size)), slider('op', () => cfg().op, v => cfg().op = Math.max(5, Math.round(v)), () => cfg().op + ' %'),
  slider('shade', () => S.shade, v => { S.shade = Math.abs(v - 50) < 3 ? 50 : v; S.color = shaded(); useColor(); ui(); }, () => S.shade === 50 ? 'Grundfarbe' : S.shade < 50 ? 'heller' : 'dunkler')];
const shaded = () => { const m = S.shade < 50 ? 255 : 0, f = Math.abs(S.shade - 50) / 50 * .92; return hexOf(rgb(S.base).map(v => v + (m - v) * f)); };
// Wer eine Farbe wählt, will malen: vom Radierer zurück zum letzten Werkzeug
const useColor = () => { if (S.tool === 'eraser' || S.tool === 'pick') S.tool = S.last || S.brush; };

const palettes = () => S.my.length ? [...PALS, ['Meine Farben', S.my]] : PALS;
const dots = l => l.map(h => `<button data-c="${h}" style="--c:${h}" aria-label="Farbe ${h}" role="radio" aria-checked="${h === S.base || h === S.color}"></button>`).join('');
function ui() {
  const t = tool(), c = cfg(); if (S.tool !== 'eraser' && S.tool !== 'pick') S.last = S.tool; if (S.pal >= palettes().length) S.pal = 0;
  for (const [id, on] of [['brushGo', !!t.g], ['fillGo', t.id === 'fill'], ['eraseGo', t.id === 'eraser'], ['pickGo', t.id === 'pick']]) $(id).setAttribute('aria-pressed', on); $('brushGo').setAttribute('aria-label', 'Pinsel: ' + TOOLS.find(x => x.id === S.brush).name);
  $('size').setAttribute('aria-disabled', !t.size); $('op').setAttribute('aria-disabled', t.id === 'pick'); syncs.forEach(f => f());
  $('inside').setAttribute('aria-checked', S.inside); $('pen').setAttribute('aria-checked', S.penOnly); $('lefty').setAttribute('aria-checked', S.lefty); $('editor').classList.toggle('lefty', S.lefty);
  $('editor').style.setProperty('--col', S.color); $('editor').style.setProperty('--base', S.base); $('cur').classList.toggle('two', t.id === 'fill' && grad()); $('cur').style.setProperty('--c2', S.color2);
  $('sw').innerHTML = dots(palettes()[S.pal][1]); $('recent').innerHTML = dots(S.recent); $('recL').hidden = $('recent').hidden = !S.recent.length; $('myAdd').textContent = S.my.includes(S.color) ? 'Gemerkt ✓' : 'Farbe merken'; if (!$('pals').hidden) palPanel();
}
// Beim Verlauf rückt die bisherige Farbe an die zweite Stelle
function setColor(h) { useColor(); if (h !== S.color) { if (S.tool === 'fill' && grad()) S.color2 = S.color; S.color = h; } S.base = h; S.shade = 50; keep(); ui(); hsv = toHsv(h); wheel(); }
function remember(h) { const b = tool().g && S.brush; if (b && S.rb[0] !== b) { S.rb = [b, ...S.rb.filter(x => x !== b)].slice(0, 8); keep(); } if (S.recent[0] === h) return; S.recent = [h, ...S.recent.filter(x => x !== h)].slice(0, 12); keep(); ui(); }
for (const id of ['sw', 'recent']) $(id).onclick = e => { const h = e.target.dataset.c; if (h) setColor(h); };
const goPal = d => { const n = palettes().length; S.pal = (S.pal + n + d) % n; keep(); ui(); toast(palettes()[S.pal][0]); }; $('palPrev').onclick = () => goPal(-1); $('palNext').onclick = () => goPal(1);
$('sw').onpointerdown = e => { $('sw').x0 = e.clientX; }; $('sw').onpointerup = e => { const d = e.clientX - $('sw').x0; if (Math.abs(d) > 60) goPal(d < 0 ? 1 : -1); };

// Farbmenü: fertige Paletten, eigene Farben, Farbe der Linien
let ptab = 'pal'; const LINES = ['#5b3a29', '#7a2a5e', '#1c3f7a', '#1d5a3a', '#8f1d3f', '#6b6b73', '#b39ddb', '#ffffff'];
function palPanel() {
  document.querySelectorAll('#ptabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === ptab)); const top = $('pbody').scrollTop, card = (n, l, i) => `<section${i === S.pal ? ' class="on"' : ''}><div class="dots" data-i2="${i}">${dots(l)}</div><button data-pal="${i}">${n}</button></section>`;
  $('pbody').innerHTML = ptab === 'pal' ? (S.recent.length ? `<section><div class="dots">${dots(S.recent)}</div><small>Zuletzt benutzt</small></section>` : '') + PALS.map(([n, l], i) => card(n, l, i)).join('')
    : ptab === 'my' ? (S.my.length ? card('Meine Farben', S.my, PALS.length) : '<p>Hier sammelst du deine Lieblingsfarben. Sie erscheinen dann auch unten in der Farbleiste.</p>') + `<button class="wide" data-my="1"><i></i>${S.my.includes(S.color) ? 'Aktuelle Farbe entfernen' : 'Aktuelle Farbe merken'}</button>`
    : `<p>Färbt alle Linien in diesem Bild.</p><section><div class="dots"><button data-l="" style="--c:#141414" aria-label="Schwarz" role="radio" aria-checked="${!doc?.lc}"></button>${LINES.map(h => `<button data-l="${h}" style="--c:${h}" aria-label="Linien ${h}" role="radio" aria-checked="${doc?.lc === h}"></button>`).join('')}</div></section><button class="wide" data-l="cur"><i></i>Aktuelle Farbe nehmen</button>`; $('pbody').scrollTop = top;
}
const myToggle = () => { if (S.my.includes(S.color)) S.my = S.my.filter(h => h !== S.color); else if (S.my.length >= 24) return toast('Es passen höchstens 24 eigene Farben hinein.'); else S.my = [...S.my, S.color]; keep(); ui(); };
$('palGo').onclick = () => toggle('pals', palPanel); $('ptabs').onclick = e => { const b = e.target.closest('button'); if (b) { ptab = b.dataset.p; $('pbody').scrollTop = 0; palPanel(); } }; $('myAdd').onclick = myToggle;
$('pbody').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, i = b.closest('[data-i2]')?.dataset.i2; if (d.my) myToggle(); else if (d.pal) { S.pal = +d.pal; keep(); ui(); } else if (d.l != null) { doc.lc = d.l === 'cur' ? S.color : d.l || null; tint(); changed(); redraw(); palPanel(); } else if (d.c) { if (i) S.pal = +i; setColor(d.c); } };
const tint = () => { const x = cx.lines; x.save(); x.globalCompositeOperation = 'source-in'; x.fillStyle = doc.lc || '#141414'; x.fillRect(0, 0, W, H); x.restore(); };
$('inside').onclick = () => { S.inside = !S.inside; keep(); ui(); };
$('pen').onclick = () => { S.penOnly = !S.penOnly; S.penSeen = true; keep(); ui(); };
$('lefty').onclick = () => { S.lefty = !S.lefty; keep(); ui(); fit(); };
$('undo').onclick = undo; $('redo').onclick = redo; $('fit').onclick = () => { closeMenus(); fit(); };
const closeMenus = () => { for (const m of ['menu', 'mixer', 'sets', 'brushes', 'fills', 'pals']) $(m).hidden = true; $('clear').textContent = 'Alles löschen'; };
$('more').onclick = () => toggle('menu'); $('setGo').onclick = () => toggle('sets'); $('cur').onclick = () => toggle('mixer', () => { hsv = toHsv(S.color); wheel(); });
$('clear').onclick = e => { if (e.target.textContent !== 'Wirklich löschen?') { e.target.textContent = 'Wirklich löschen?'; return; } closeMenus(); push({ x: 0, y: 0, im: cx.base.getImageData(0, 0, W, H) }); for (const n of ['paint', 'base']) cx[n].clearRect(0, 0, W, H); changed(); redraw(); };
let hsv = [0, 1, 1];
function toHsv(h) { const [r, g, b] = rgb(h).map(v => v / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : hsv?.[0] || 0, M ? d / M : 0, M]; }
const fromHsv = ([h, s, v]) => hexOf([5, 3, 1].map(n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }));
// Farbrad: außen der Farbton, innen Sättigung (waagerecht) und Helligkeit (senkrecht), auf die Kreisform gezogen
const RAD = 240, R1 = 232, R0 = 182, RI = 164; let ringC = null, diskC = null, diskH = -1;
const spot = (x, X, Y, col) => { x.beginPath(); x.arc(X, Y, 19, 0, TAU); x.fillStyle = col; x.fill(); x.lineWidth = 9; x.strokeStyle = '#0006'; x.stroke(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); };
function wheel() {
  if ($('mixer').hidden && ringC) return; const x = $('wheel').getContext('2d'), n = RAD * 2;
  if (!ringC) { ringC = mk(n, n); const r = ringC.getContext('2d'); for (let i = 0; i < 360; i++) { r.beginPath(); r.arc(RAD, RAD, (R1 + R0) / 2, (i - 90.8) * TAU / 360, (i - 89) * TAU / 360); r.lineWidth = R1 - R0; r.strokeStyle = fromHsv([i, 1, 1]); r.stroke(); } }
  if (diskH !== hsv[0]) { diskH = hsv[0]; const m = 110, c = mk(m, m), X = c.getContext('2d'), im = X.createImageData(m, m), P = rgb(fromHsv([hsv[0], 1, 1])); for (let j = 0; j < m; j++) { const y = (j + .5) / m * 2 - 1, q = Math.sqrt(1 - y * y), v = (1 - y) / 2; for (let i = 0; i < m; i++) { const s = clamp((((i + .5) / m * 2 - 1) / q + 1) / 2, 0, 1), o = (j * m + i) * 4; for (let a = 0; a < 3; a++) im.data[o + a] = v * (255 + (P[a] - 255) * s); im.data[o + 3] = 255; } } X.putImageData(im, 0, 0); diskC = c; }
  x.clearRect(0, 0, n, n); x.drawImage(ringC, 0, 0); x.save(); x.beginPath(); x.arc(RAD, RAD, RI, 0, TAU); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(diskC, RAD - RI, RAD - RI, RI * 2, RI * 2); x.restore();
  const a = (hsv[0] - 90) * TAU / 360, y = 1 - 2 * hsv[2], q = Math.sqrt(Math.max(0, 1 - y * y)); spot(x, RAD + Math.cos(a) * (R0 + R1) / 2, RAD + Math.sin(a) * (R0 + R1) / 2, fromHsv([hsv[0], 1, 1])); spot(x, RAD + (hsv[1] * 2 - 1) * q * RI, RAD + y * RI, S.color); if (document.activeElement !== $('hex')) $('hex').value = S.color.slice(1);
}
const mix = () => { useColor(); S.color = S.base = fromHsv(hsv); S.shade = 50; keep(); ui(); wheel(); }; let wPart = null;
const wAt = e => { const r = $('wheel').getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * 2 - 1) * RAD, y = ((e.clientY - r.top) / r.height * 2 - 1) * RAD; wPart ||= Math.hypot(x, y) > (R0 + RI) / 2 ? 'ring' : 'disk'; if (wPart === 'ring') hsv[0] = (Math.atan2(y, x) * 360 / TAU + 450) % 360; else { const Y = clamp(y / RI, -1, 1), q = Math.sqrt(Math.max(1e-4, 1 - Y * Y)); hsv = [hsv[0], clamp((x / RI / q + 1) / 2, 0, 1), (1 - Y) / 2]; } mix(); };
$('wheel').onpointerdown = e => { if (e.pointerType === 'touch' && penBusy()) return; try { $('wheel').setPointerCapture(e.pointerId); } catch { } wPart = null; wAt(e); }; $('wheel').onpointermove = e => { if (e.buttons && wPart) wAt(e); }; $('wheel').onpointerup = $('wheel').onpointercancel = () => { wPart = null; };
$('hex').oninput = e => { const m = /^#?([0-9a-f]{6})$/i.exec(e.target.value.trim()); if (m) { hsv = toHsv('#' + m[1]); mix(); S.color = S.base = '#' + m[1].toLowerCase(); keep(); ui(); } };

// ---------- Speichern: sofort lokal (IndexedDB), danach in den privaten Cloud-Speicher der Seite ----------
let idb = null, db = null, assets = null, dl = null, works = new Map(), cloudRead = false; const mem = new Map();
const idbOpen = new Promise(r => { try { const q = indexedDB.open('malbuch', 1); q.onupgradeneeded = () => q.result.createObjectStore('works', { keyPath: 'id' }); q.onsuccess = () => r(idb = q.result); q.onerror = q.onblocked = () => r(null); } catch { r(null); } });
const loc = (mode, f) => new Promise((ok, no) => { if (!idb) return no(new Error('kein lokaler Speicher')); const q = f(idb.transaction('works', mode).objectStore('works')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
// Blobs als ArrayBuffer ablegen: ältere Safari-Versionen speichern Blobs unzuverlässig
const blobOf = (c, type = 'image/png', q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Bild konnte nicht erzeugt werden')), type, q));
const bmp = async src => { const b = src instanceof ArrayBuffer ? new Blob([src], { type: 'image/png' }) : src, u = URL.createObjectURL(b); try { const i = new Image(); i.src = u; await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } };
const getAsset = async id => { const r = await fetch('/_blob/' + id); if (!r.ok) throw new Error('Datei ' + r.status); return r.blob(); };
let saveT, cloudT, dirty = false, saving = null; let warned = false; const status = t => { $('saved').textContent = t; if (/^Nicht|fehl/.test(t)) { if (!warned) toast(t); warned = true; } else if (t) warned = false; };
function changed() { dirty = true; doc.rev++; status(''); clearTimeout(saveT); saveT = setTimeout(save, 1200); }
function thumb() { const c = mk(300, 400), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 400); x.imageSmoothingQuality = 'high'; x.drawImage(cv.paint, 0, 0, 300, 400); x.drawImage(cv.lines, 0, 0, 300, 400); return blobOf(c, 'image/jpeg', .85); }
async function save() {
  clearTimeout(saveT); while (saving) await saving; if (!doc || !dirty || stroke) { if (doc && dirty && stroke) saveT = setTimeout(save, 800); return; }
  const d = doc, rev = d.rev; saving = (async () => { try {
    const [pb, tb] = await Promise.all([blobOf(cv.paint), thumb()]), rec = { id: d.id, motif: d.motif, name: d.name, updated: Date.now(), paint: await pb.arrayBuffer(), thumb: await tb.arrayBuffer(), lines: d.lines || null, lc: d.lc || null, cloud: works.get(d.id)?.cloud || null, synced: false };
    works.set(d.id, { ...rec, paint: null, lines: null }); mem.set(d.id, rec); if (doc === d && d.rev === rev) dirty = false;
    let ok = true; try { await loc('readwrite', s => s.put(rec)); if (mem.get(d.id) === rec) mem.delete(d.id); } catch { ok = false; }
    if (doc === d) status(ok ? 'Gespeichert' : db ? '' : 'Nicht gespeichert: Speicher gesperrt'); clearTimeout(cloudT); cloudT = setTimeout(sync, 12000);
  } catch (e) { console.warn(e); status('Speichern fehlgeschlagen'); } })(); await saving; saving = null;
}
const recOf = async id => mem.get(id) || await loc('readonly', s => s.get(id)).catch(() => null);
let syncing = false, again = false;
async function sync() {
  clearTimeout(cloudT); if (!db || !assets || !cloudRead) return; if (syncing) { again = true; return; } syncing = true;
  try { for (const w of [...works.values()]) { if (w.synced) continue; const r = await recOf(w.id); if (!r || !works.has(w.id)) continue; const old = w.cloud || {}, u = async (b, t) => (await assets.upload(new Blob([b], { type: t }))).id;
      const cloud = { paint: await u(r.paint, 'image/png'), thumb: await u(r.thumb, 'image/jpeg'), lines: old.lines || (r.lines ? await u(r.lines, 'image/png') : null) };
      if (!works.has(w.id)) { for (const a of Object.values(cloud)) if (a) assets.delete(a).catch(() => { }); continue; }
      await db.doc('works/' + w.id).set({ motif: r.motif, name: r.name, updated: r.updated, lc: r.lc || null, ...cloud }); for (const a of [old.paint, old.thumb]) if (a) assets.delete(a).catch(() => { });
      const now = works.get(w.id); if (now) { now.cloud = cloud; now.synced = now.updated === r.updated; } const cur = await recOf(w.id); if (cur) { cur.cloud = cloud; cur.synced = cur.updated === r.updated; if (!mem.has(w.id)) await loc('readwrite', s => s.put(cur)).catch(() => { }); } }
    note(); } catch (e) { console.warn('Cloud', e); note('Cloud-Sicherung gerade nicht möglich. Deine Bilder bleiben auf diesem Gerät.'); clearTimeout(cloudT); cloudT = setTimeout(sync, 60000); } syncing = false; if (again) { again = false; sync(); }
}
const note = t => $('cloudNote').textContent = t || (db && assets ? 'Bilder werden auf diesem Gerät und privat in deinem Claude-Konto gespeichert.' : 'Bilder werden auf diesem Gerät gespeichert.');
async function initCloud() {
  if (!window.claude?.use) return; claude.use('downloads').then(d => dl = d).catch(() => { }); [db, assets] = await Promise.all([claude.use('db'), claude.use('assets')].map(p => p.catch(() => null))); if (!db) return;
  try { const s = await db.collection('works').get(); if (s.metadata?.fromCache) return; for (const d of s.docs) { const v = d.data(), l = works.get(d.id); const cloud = { paint: v.paint, thumb: v.thumb, lines: v.lines || null }; if (!l || v.updated > l.updated) works.set(d.id, { id: d.id, motif: v.motif, name: v.name, updated: v.updated, lc: v.lc || null, cloud, synced: true, remote: true }); else l.cloud = cloud; } cloudRead = true; note(); showWorks(); sync(); } catch (e) { console.warn('Cloud', e); }
}
addEventListener('visibilitychange', () => { if (document.hidden) { release(); save().then(sync); } }); addEventListener('pagehide', () => { release(); save(); });

// ---------- Öffnen ----------
async function open(o) {
  toast('Bild wird vorbereitet …'); await new Promise(r => setTimeout(r, 40)); await save();
  try { layers(); let r = o.id && works.get(o.id), full = null, lines = o.lines || null, paint = null;
    if (r) { if (r.remote) { paint = await getAsset(r.cloud.paint); if (r.cloud.lines) lines = await (await getAsset(r.cloud.lines)).arrayBuffer(); } else { full = await recOf(r.id); if (!full) throw new Error('Datensatz fehlt'); paint = full.paint; lines = full.lines; } }
    const img = paint && await bmp(paint), L = lines ? await bmp(lines) : Art.render(r ? r.motif : o.motif, W, true);
    for (const n in cx) cx[n].clearRect(0, 0, W, H); cx.lines.drawImage(L, 0, 0); if (img) for (const n of ['paint', 'base']) cx[n].drawImage(img, 0, 0);
    ({ lab, regs } = findRegions(cx.lines, W, H)); maskC = { id: 0 }; undoS = []; redoS = []; bytes = 0; dirty = false; hist();
    doc = { id: r ? r.id : 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), motif: r ? r.motif : o.motif, name: r ? r.name : o.name, lines, lc: r?.lc || null, rev: 0 }; if (doc.lc) tint();
    $('title').textContent = doc.name; status(''); $('gallery').hidden = true; $('editor').hidden = false; $('toast').hidden = true; closeMenus(); ui(); resize(); hot();
  } catch (e) { console.warn(e); toast('Das Bild ließ sich nicht öffnen. Prüfe die Verbindung und versuch es noch einmal.'); }
}
$('back').onclick = async () => { await save(); doc = null; $('editor').hidden = true; $('gallery').hidden = false; closeMenus(); showWorks(); hot(); sync(); };
// Datei übergeben: in Claude über dessen Dialog, auf dem iPad über das Teilen-Menü, sonst als Download
async function give(name, b, ok) {
  if (dl) { try { await dl.save({ filename: name, data: b }); toast(ok); } catch (e) { if (e.code !== 'declined') toast('Speichern ist hier nicht möglich.'); } return; }
  if (window.claude?.use) { toast('Speichern ist in dieser Ansicht nicht verfügbar.'); return; }
  const f = new File([b], name, { type: b.type }); if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); toast(ok); return; } catch (e) { if (e.name === 'AbortError') return; if (e.name === 'NotAllowedError' && !$('rdy').open) { $('rdyYes').onclick = () => { $('rdy').close(); give(name, b, ok); }; $('rdy').showModal(); return; } } }
  const l = document.createElement('a'), u = URL.createObjectURL(b); l.download = name; l.href = u; l.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast(ok);
}
$('rdyNo').onclick = () => $('rdy').close();
const out = async (name, c) => give(name, await blobOf(c), 'Bild übergeben.');
const flat = p => { const c = lay(), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); if (p) x.drawImage(cv.paint, 0, 0); x.drawImage(cv.lines, 0, 0); return c; }, fn = () => doc.name.replace(/[^\wäöüÄÖÜß -]/g, '') || 'Bild';
$('exPng').onclick = () => { closeMenus(); out(fn() + '.png', flat(1)); }; $('exLines').onclick = () => { closeMenus(); out(fn() + ' Linien.png', flat(0)); };

// ---------- Stift-Test: zeigt, was das Gerät wirklich meldet ----------
{ const c = $('ptC'), x = c.getContext('2d'); let R, last;
  const show = () => { const s = R.n > 3 ? R.n / Math.max(.05, R.ms / 1000) : 0, row = (ok, a, b) => `<li class="${ok ? 'ok' : ''}"><b>${a}</b><span>${b}</span></li>`;
    $('ptL').innerHTML = row(R.pen, 'Stift erkannt', R.pen ? 'ja' : R.touch ? 'nur Finger erkannt' : 'noch nicht') + row(R.hi - R.lo > .15, 'Druck', R.pen ? `${Math.round(R.p * 100)} % (bisher ${Math.round(R.lo * 100)} bis ${Math.round(R.hi * 100)} %)` : 'leicht und fest drücken') + row(R.tilt > 45, 'Neigung', R.pen ? `${Math.round(R.t)}° (höchstens ${Math.round(R.tilt)}°)` : 'Stift flach halten') + row(s > 50, 'Messpunkte', s ? Math.round(s) + ' pro Sekunde' : 'länger malen') + row(R.pen && !R.cut, 'Abbrüche', R.cut || (R.pen ? 'keine' : 'noch nicht geprüft')); };
  $('ptGo').onclick = () => { closeMenus(); R = { pen: 0, touch: 0, lo: 1, hi: 0, p: 0, t: 0, tilt: 0, n: 0, ms: 0, cut: 0 }; last = null; x.clearRect(0, 0, c.width, c.height); show(); $('pt').showModal(); }; $('ptNo').onclick = () => $('pt').close();
  const pos = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * c.width / b.width, (e.clientY - b.top) * c.height / b.height]; };
  c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { } if (e.pointerType === 'pen') { if (!R.pen) { R.pen = 1; S.penSeen = S.penOnly = true; keep(); ui(); } } else { R.touch = 1; if (last?.pen) return; } last = { id: e.pointerId, pen: e.pointerType === 'pen', q: pos(e), at: e.timeStamp }; show(); });
  c.addEventListener('pointermove', e => { if (!last || e.pointerId !== last.id) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) { const [X, Y] = pos(q); if (last.pen) { R.p = q.pressure; if (q.pressure > 0) { R.lo = Math.min(R.lo, q.pressure); R.hi = Math.max(R.hi, q.pressure); zeroP = false; } R.t = tiltOf(q); R.tilt = Math.max(R.tilt, R.t); } R.n++; x.lineCap = 'round'; x.strokeStyle = last.pen ? '#e0344a' : '#8fa1b8'; x.lineWidth = last.pen ? 2 + q.pressure * 26 : 8; x.beginPath(); x.moveTo(...last.q); x.lineTo(X, Y); x.stroke(); last.q = [X, Y]; } R.ms += e.timeStamp - last.at; last.at = e.timeStamp; show(); });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { if (e.pointerId !== last?.id) return; if (last.pen && n === 'pointercancel') R.cut++; last = null; show(); });
  for (const n of ['touchstart', 'touchmove']) c.addEventListener(n, e => e.preventDefault(), { passive: false }); }

// ---------- Alle Bilder als Datei sichern und wieder laden ----------
const b64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no(f.error); f.readAsDataURL(b instanceof Blob ? b : new Blob([b])); });
const unb64 = t => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
const isImg = b => { const a = new Uint8Array(b, 0, 3); return a[0] === 137 && a[1] === 80 || a[0] === 255 && a[1] === 216; };
$('bakOut').onclick = async () => { const l = [...works.values()]; if (!l.length) return toast('Es gibt noch keine Bilder zum Sichern.'); $('bakOut').disabled = true; toast('Sicherung wird erstellt …');
  try { const parts = ['{"app":"malbuch","v":1,"works":['], miss = []; let n = 0;
    for (const w of l) { try { let q = w.remote ? null : await recOf(w.id); if (!q) { if (!w.cloud) throw new Error('fehlt'); q = { paint: await getAsset(w.cloud.paint), thumb: await getAsset(w.cloud.thumb), lines: w.cloud.lines ? await getAsset(w.cloud.lines) : null }; }
      parts.push((n++ ? ',' : '') + JSON.stringify({ id: w.id, motif: w.motif, name: w.name, updated: w.updated, lc: w.lc || null, paint: await b64(q.paint), thumb: await b64(q.thumb), lines: q.lines ? await b64(q.lines) : null })); } catch (e) { console.warn(e); miss.push(w.name); } }
    if (!n) throw new Error('leer'); parts.push(']}'); const d = new Date(), t = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-');
    await give(`Malbuch-Sicherung ${t}.json`, new Blob(parts, { type: 'application/json' }), miss.length ? `${n} Bilder gesichert. Nicht dabei: ${miss.join(', ')}.` : n === 1 ? '1 Bild gesichert.' : n + ' Bilder gesichert.');
  } catch (e) { console.warn(e); toast('Die Sicherung ließ sich nicht erstellen.'); } $('bakOut').disabled = false; };
$('bakIn').onclick = () => $('bakFile').click();
$('bakFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('Sicherung wird geladen …'); let j; try { j = JSON.parse(await f.text()); if (j.app !== 'malbuch' || !Array.isArray(j.works)) throw 0; } catch { return toast('Das ist keine Malbuch-Sicherung.'); }
  let n = 0, old = 0, bad = 0; for (const w of j.works) { try { if (!/^b[a-z0-9]{6,30}$/.test(w.id) || typeof w.motif !== 'string' || typeof w.name !== 'string' || !(w.updated > 0)) throw new Error('Format'); const have = works.get(w.id); if (have && have.updated >= w.updated) { old++; continue; }
      const rec = { id: w.id, motif: w.motif, name: w.name.slice(0, 80), updated: w.updated, lc: /^#[0-9a-f]{6}$/.test(w.lc) ? w.lc : null, paint: unb64(w.paint), thumb: unb64(w.thumb), lines: w.lines ? unb64(w.lines) : null, cloud: have?.cloud || null, synced: false }; if (![rec.paint, rec.thumb, ...(rec.lines ? [rec.lines] : [])].every(isImg) || !rec.lines && !Art.get(rec.motif)) throw new Error('Bild');
      await loc('readwrite', s => s.put(rec)); works.set(rec.id, { ...rec, paint: null, lines: null }); n++; } catch (x) { console.warn(x); bad++; } }
  showWorks(); sync(); toast([n === 1 ? '1 Bild geladen.' : n + ' Bilder geladen.', old && `${old} schon vorhanden.`, bad && `${bad} nicht lesbar.`].filter(Boolean).join(' ')); };

// ---------- Eigenes Bild ----------
let src = null, impMode = 'photo', impT;
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { src = await bmp(f); const c = fitImg(96), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; if (l > 225 || l < 40) n++; } setImp(n / (d.length / 4) > .72 ? 'line' : 'photo'); $('imp').showModal(); } catch { toast('Dieses Bild kann nicht gelesen werden.'); } };
const fitImg = w => { const h = Math.round(w * H / W), c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true }), iw = src.naturalWidth, ih = src.naturalHeight, s = impMode === 'photo' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(src, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s); return c; };
function blur(a, w, h, r) { const o = new Float32Array(a.length); for (let pass = 0; pass < 2; pass++) { const run = (n, m, st, ln) => { for (let j = 0; j < m; j++) { let s = 0; const at = i => clamp(i, 0, n - 1) * st + j * ln; for (let i = -r; i <= r; i++) s += a[at(i)]; for (let i = 0; i < n; i++) { o[at(i)] = s / (2 * r + 1); s += a[at(i + r + 1)] - a[at(i - r)]; } } a.set(o); }; run(w, h, 1, w); run(h, w, w, 1); } return a; }
function toLines(w, preview) { const c = fitImg(w), h = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data, N = w * h, g = new Float32Array(N), k = w / W, det = $('impDet').value / 100; for (let i = 0; i < N; i++) g[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
  let v; if (impMode === 'line') { const th = .3 + det * .5; v = i => clamp((th - g[i]) * 8 + .5, 0, 1); } else { const a = blur(g.slice(), w, h, Math.max(1, Math.round(3 * k))), b = blur(g.slice(), w, h, Math.max(2, Math.round(9 * k))), th = .05 - det * .042; v = i => clamp((b[i] - a[i] - th) * 60, 0, 1); }
  for (let i = 0; i < N; i++) { const a = v(i) * 255; if (preview) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255 - a; d[i * 4 + 3] = 255; } else { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 16; d[i * 4 + 3] = a; } } x.putImageData(im, 0, 0); return c; }
const prev = () => { const c = toLines(384, true); $('impPrev').getContext('2d').drawImage(c, 0, 0); }; function setImp(m) { impMode = m; document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); prev(); }
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setImp(b.dataset.m)); $('impDet').oninput = () => { clearTimeout(impT); impT = setTimeout(prev, 60); }; $('impNo').onclick = () => $('imp').close();
$('impYes').onclick = async () => { const c = toLines(W, false), b = await blobOf(c); $('imp').close(); src = null; open({ motif: 'eigenes', name: 'Eigenes Bild', lines: await b.arrayBuffer() }); };

// ---------- Galerie ----------
let cat = 'Alle'; const cats = ['Alle', ...new Set(Art.list.map(m => m.cat))], pics = new Map();
// Vorschaubilder erst zeichnen, wenn sie in Sichtweite kommen
const see = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { see.unobserve(e.target); const id = e.target.dataset.m; if (!pics.has(id)) pics.set(id, Art.render(id, 400)); e.target.replaceChildren(pics.get(id)); } }, { rootMargin: '500px' });
$('cats').innerHTML = cats.map(c => `<button>${c}</button>`).join(''); $('cats').onclick = e => { if (e.target.tagName === 'BUTTON') { cat = e.target.textContent; showMotifs(); } };
const card = (name, go) => { const d = document.createElement('div'), b = document.createElement('button'), p = document.createElement('span'), n = document.createElement('span'); d.className = 'card'; p.className = 'pic'; n.className = 'n'; n.textContent = name; b.append(p, n); b.onclick = go; d.append(b); return { d, p }; };
const extra = (name, color, path, go) => { const c = card(name, go); c.d.classList.add('new'); c.p.style.background = color; c.p.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`; return c.d; };
function showMotifs() { document.querySelectorAll('#cats button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat)); const g = $('motifs'); g.replaceChildren();
  if (cat === 'Alle') g.append(extra('Eigenes Bild oder Foto', '#1b7fa8', 'M3 6h4l2-2h6l2 2h4v13H3zM12 16.5a4 4 0 100-8 4 4 0 000 8z', () => $('file').click()));
  if (cat === 'Alle' || cat === 'Mandalas') g.append(extra('Zufallsmandala', '#e0344a', 'M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0M12 9c-3-3-2-6 0-7 2 1 3 4 0 7zM12 15c-3 3-2 6 0 7 2-1 3-4 0-7zM9 12c-3-3-6-2-7 0 1 2 4 3 7 0zM15 12c3-3 6-2 7 0-1 2-4 3-7 0z', () => open({ motif: 'mandala-' + (100 + Math.random() * 1e6 | 0), name: 'Zufallsmandala' })));
  see.disconnect(); for (const m of Art.list) if (cat === 'Alle' || m.cat === cat) { const c = card(m.name, () => open({ motif: m.id, name: m.name })); c.p.dataset.m = m.id; g.append(c.d); see.observe(c.p); } }
let urls = [];
async function showWorks() { const l = [...works.values()].sort((a, b) => b.updated - a.updated); $('mine').hidden = !l.length; $('heroGo').textContent = l.length ? 'Weitermalen' : 'Losmalen'; const g = $('works'), old = urls; urls = []; g.replaceChildren();
  for (const w of l) { const c = card(w.name, () => open({ id: w.id })), i = new Image(); i.alt = ''; if (w.thumb) { const u = URL.createObjectURL(new Blob([w.thumb], { type: 'image/jpeg' })); urls.push(u); i.src = u; } else if (w.cloud) i.src = '/_blob/' + w.cloud.thumb; c.p.append(i);
    const x = document.createElement('button'); x.className = 'del'; x.textContent = 'Löschen'; x.setAttribute('aria-label', w.name + ' löschen'); x.onclick = async () => { if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'Wirklich?'; setTimeout(() => { x.classList.remove('sure'); x.textContent = 'Löschen'; }, 3000); return; }
      try { if (w.cloud && db) { await db.doc('works/' + w.id).delete(); for (const a of Object.values(w.cloud)) if (a) assets?.delete(a).catch(() => { }); } works.delete(w.id); mem.delete(w.id); await loc('readwrite', s => s.delete(w.id)).catch(() => { }); showWorks(); } catch { toast('Löschen fehlgeschlagen. Versuch es später noch einmal.'); } }; c.d.append(x); g.append(c.d); }
  old.forEach(URL.revokeObjectURL, URL); }
$('heroGo').onclick = () => { const l = [...works.values()].sort((a, b) => b.updated - a.updated)[0]; open(l ? { id: l.id } : { motif: 'lagerfeuer', name: 'Am Lagerfeuer' }); };
function hero() { const w = 768, ln = Art.render('mandala-42', w, true), h = ln.height, x = ln.getContext('2d'), f = findRegions(x, w, h, 2), pal = ['#e0344a', '#ffffff', '#1b7fa8', '#f58a26', '#8fd0c8', '#7a2a5e', '#ffdf6b', '#0d3b66', '#f7a9b3', '#33a457'].map(rgb), o = $('heroArt'); o.width = w; o.height = Math.round(w * .82); const c = mk(w, h), X = c.getContext('2d'), im = X.createImageData(w, h);
  const col = f.regs.map(r => r && pal[Math.round(Math.hypot(r.cx - w / 2, r.cy - h / 2) / 9 + r.n / 900) % pal.length]); for (let i = 0; i < w * h; i++) { const q = col[f.lab[i]]; if (q) { im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; } } X.putImageData(im, 0, 0); const O = o.getContext('2d'), y = -(h - o.height) / 2; O.drawImage(c, 0, y); O.drawImage(ln, 0, y); }
const hot = () => window.claude?.hot?.snapshot?.(() => ({ open: doc && works.has(doc.id) ? doc.id : null }));

async function start(d) {
  ui(); showMotifs(); hero(); await idbOpen; try { for (const r of await loc('readonly', s => s.getAll())) works.set(r.id, { ...r, paint: null, lines: null }); } catch { } showWorks(); navigator.storage?.persist?.().catch(() => { });
  if (d?.open && works.has(d.open)) open({ id: d.open }); hot(); initCloud();
}
window.claude?.hot?.ready ? claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
