// Motive: jedes Motiv ist eine Funktion, die in 1536 x 2048 Einheiten zeichnet.
// Prinzip: jede Form wird weiß gefüllt und schwarz umrandet, spätere Formen verdecken frühere.
const W = 1536, H = 2048, TAU = Math.PI * 2;
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const Art = (() => {
  let c, k = 1;
  const lw = w => { const t = c.getTransform(); c.lineWidth = w * k / Math.hypot(t.a, t.b); };
  const p2 = d => d instanceof Path2D ? d : new Path2D(d);
  const S = (d, w = 5) => { d = p2(d); c.fill(d); lw(w); c.stroke(d); return d; };     // Form
  const L = (d, w = 4) => { lw(w); c.stroke(p2(d)); };                                  // nur Linie
  const oval = (x, y, a, b, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, TAU); return p; };
  const O = (x, y, r, w) => S(oval(x, y, r, r), w);
  const at = (x, y, r, s, f) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, Math.abs(s)); f(); c.restore(); };
  const inside = (d, f) => { c.save(); c.clip(p2(d)); f(); c.restore(); };
  const petalD = (l, w) => `M0 0C${w} ${-l * .3} ${w * .9} ${-l * .75} 0 ${-l}C${-w * .9} ${-l * .75} ${-w} ${-l * .3} 0 0Z`;
  const roundD = (l, w) => `M0 0C${w * .5} ${-l * .2} ${w * 1.25} ${-l} 0 ${-l}C${-w * 1.25} ${-l} ${-w * .5} ${-l * .2} 0 0Z`;
  const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };

  const leaf = (l, w, n = 4) => {
    const d = petalD(l, w); S(d);
    inside(d, () => { L(`M0 0L0 ${-l}`); for (let i = 1; i <= n; i++) { const y = -l * i / (n + 1.6);
      L(`M0 ${y}Q${w * .5} ${y - l * .06} ${w} ${y - l * .2}M0 ${y}Q${-w * .5} ${y - l * .06} ${-w} ${y - l * .2}`, 3.5); } });
  };
  const flower = (r, kind, n) => {
    const ring = (n, l, w, f, off = 0) => { for (let i = 0; i < n; i++) at(0, 0, (i + off) / n * TAU, 1, () => f(l, w)); };
    const pr = (l, w) => { S(roundD(l, w)); S(roundD(l * .72, w * .5), 4); };
    const pp = (l, w) => { S(petalD(l, w)); L(`M0 ${-l * .4}L0 ${-l * .82}`, 3.5); };
    if (kind === 0) { ring(n, r, r * 3.4 / n, pr); O(0, 0, r * .3); for (let i = 0; i < 8; i++) O(Math.cos(i / 8 * TAU) * r * .2, Math.sin(i / 8 * TAU) * r * .2, r * .055, 3); O(0, 0, r * .1, 4); }
    if (kind === 1) { ring(n + 4, r, r * 2.6 / n, pp); ring(n + 4, r * .72, r * 2 / n, pp, .5); O(0, 0, r * .27); O(0, 0, r * .15, 4); }
    if (kind === 2) { [1, .8, .6, .42].forEach((s, i) => ring(6 - (i > 2), r * s, r * s * .72, (l, w) => S(roundD(l, w)), i * .5)); O(0, 0, r * .15); }
    if (kind === 3) { ring(5, r, r * .78, (l, w) => { S(roundD(l, w)); L(`M0 ${-l * .3}L0 ${-l * .7}M0 ${-l * .3}L${l * .13} ${-l * .62}M0 ${-l * .3}L${-l * .13} ${-l * .62}`, 3.5); }); ring(5, r * .34, r * .16, (l, w) => S(petalD(l, w), 4), .5); O(0, 0, r * .12); }
  };
  const cloud = s => { S(`M${-150 * s} 0C${-215 * s} 0 ${-215 * s} ${-85 * s} ${-135 * s} ${-82 * s}C${-125 * s} ${-160 * s} ${-20 * s} ${-165 * s} 0 ${-105 * s}C${45 * s} ${-150 * s} ${125 * s} ${-125 * s} ${118 * s} ${-70 * s}C${200 * s} ${-75 * s} ${200 * s} 0 ${140 * s} 0Z`);
    L(`M${-95 * s} ${-35 * s}q${35 * s} ${-45 * s} ${75 * s} ${-5 * s}M${30 * s} ${-32 * s}q${30 * s} ${-38 * s} ${62 * s} 0`); };
  const star = (r, n = 5, q = .45) => { const a = []; for (let i = 0; i < n * 2; i++) { const s = i % 2 ? r * q : r, t = i / n / 2 * TAU - TAU / 4; a.push([Math.cos(t) * s, Math.sin(t) * s]); } S(poly(a), 4.5); };
  const wave = (y, a, len, ph) => { let d = `M-20 ${H + 20}L-20 ${y}`; for (let x = -20 - ph; x < W + len; x += len) d += `C${x + len * .3} ${y - a} ${x + len * .7} ${y - a} ${x + len} ${y}`; return d + `L${W + len} ${H + 20}Z`; };
  const fir = (h, n = 4) => { S(`M${-h * .05} 0h${h * .1}v${-h * .15}h${-h * .1}Z`); for (let i = 0; i < n; i++) { const y = -h * (.12 + i * .2), w = h * (.27 - i * .045);
    S(`M${-w} ${y}Q${-w * .5} ${y + h * .05} 0 ${y}Q${w * .5} ${y + h * .05} ${w} ${y}Q${w * .25} ${y - h * .14} 0 ${y - h * .32}Q${-w * .25} ${y - h * .14} ${-w} ${y}Z`); } };
  const scales = (x0, y0, x1, y1, r, inner) => { let o = 0; for (let y = y1; y > y0 - r; y -= r * .62, o ^= 1) { } o = 0;
    for (let y = y0; y < y1 + r; y += r * .62, o ^= 1) for (let x = x0 - r + o * r; x < x1 + r; x += r * 2) { O(x, y0 + y1 - y, r); if (inner) O(x, y0 + y1 - y, r * .55, 3.5); } };

  function mandala(seed) {
    const R = rng(seed), base = [6, 8, 10, 12][R() * 4 | 0], cx = W / 2, cy = H / 2;
    let r1 = 1330, last = -1;
    while (r1 > 130) {
      const h = Math.min(r1 * .45, 95 + R() * 120), r0 = r1 - h; let t; do t = R() * 8 | 0; while (t === last); last = t;
      const n = Math.max(1, Math.round(TAU * r1 / (h * (t === 4 ? .8 : 1.05)) / base)) * base, w = TAU * r0 / n;
      O(cx, cy, r1);
      if (h > 60) O(cx, cy, r1 - 14, 4);
      const ring = (f, off = 0) => { for (let i = 0; i < n; i++) at(cx, cy, (i + off) / n * TAU, 1, () => { c.translate(0, -r0); f(); }); };
      const hh = h - 16, m = w * .62;
      if (t === 0) ring(() => { S(petalD(hh, m)); S(petalD(hh * .66, m * .5), 4); O(0, -hh * .3, hh * .07, 3.5); });
      if (t === 1) ring(() => { S(oval(0, 0, w * .5, hh)); S(oval(0, 0, w * .34, hh * .7), 4); S(oval(0, 0, w * .17, hh * .4), 4); });
      if (t === 2) { ring(() => S(petalD(hh, m * .9)), .5); ring(() => { S(roundD(hh * .82, m * .7)); L(`M0 0L0 ${-hh * .55}`, 3.5); O(0, -hh * .55, hh * .08, 3.5); }); }
      if (t === 3) { ring(() => S(poly([[0, -hh], [w * .5, -hh / 2], [0, 0], [-w * .5, -hh / 2]]))); ring(() => S(poly([[0, -hh * .75], [w * .26, -hh / 2], [0, -hh * .25], [-w * .26, -hh / 2]]), 4)); }
      if (t === 4) ring(() => { const q = Math.min(hh / 2, w * .5); O(0, -hh / 2, q); O(0, -hh / 2, q * .6, 4); O(0, -hh / 2, q * .24, 4); });
      if (t === 5) ring(() => leaf(hh, m * .85, 3));
      if (t === 6) { ring(() => S(petalD(hh, m * 1.1))); ring(() => { S(petalD(hh * .7, m * .9)); S(petalD(hh * .42, m * .45), 4); }, .5); }
      if (t === 7) ring(() => { S(`M${-w / 2} 0Q${-w / 2} ${-hh * .7} 0 ${-hh}Q${w / 2} ${-hh * .7} ${w / 2} 0Z`); S(`M${-w * .3} 0Q${-w * .3} ${-hh * .5} 0 ${-hh * .72}Q${w * .3} ${-hh * .5} ${w * .3} 0Z`, 4); O(0, -hh * .25, w * .1, 3.5); });
      r1 = r0;
    }
    O(cx, cy, r1); at(cx, cy, 0, 1, () => flower(r1 * .92, R() * 3 | 0, base > 8 ? 8 : base));
  }

  function bluetenmeer() {
    const R = rng(21), f = [];
    for (let i = 0; i < 6000 && f.length < 46; i++) { const r = i < 60 ? 235 - R() * 50 : i < 900 ? 130 + R() * 40 : 75 + R() * 30, x = R() * W, y = R() * H;
      if (f.every(q => Math.hypot(q.x - x, q.y - y) > (q.r + r) * .93)) f.push({ x, y, r, a: R() * TAU, k: R() * 4 | 0, n: 7 + (R() * 3 | 0) }); }
    for (const q of f) for (let i = 0; i < 6; i++) at(q.x, q.y, q.a + i / 6 * TAU, 1, () => leaf(q.r * 1.5, q.r * .42));
    for (const q of f) at(q.x, q.y, q.a, 1, () => flower(q.r, q.k, q.n));
  }
  function schmetterling() {
    const R = rng(5);
    for (const [x, y, r, k] of [[150, 170, 190, 0], [1390, 190, 200, 2], [140, 1850, 220, 1], [1400, 1840, 210, 3], [770, 1930, 170, 0], [770, 110, 140, 1]]) { for (let i = 0; i < 7; i++) at(x, y, i / 7 * TAU + .3, 1, () => leaf(r * 1.7, r * .4)); at(x, y, R(), 1, () => flower(r, k, 8)); }
    const up = 'M0 -60C120 -420 420 -640 640 -560C760 -500 700 -160 520 -20C360 80 120 60 0 20Z', lo = 'M0 10C160 40 420 40 500 220C560 400 420 640 300 640C220 640 200 520 150 430C90 320 20 200 0 90Z';
    for (const s of [1, -1]) { c.save(); c.translate(W / 2, H / 2 - 20); c.scale(s, 1);
      S(lo, 7); S(up, 7);
      inside(lo, () => { at(18, 40, 0, .84, () => S(lo)); at(300, 300, -.5, 1, () => { S(oval(0, 0, 90, 125)); S(oval(0, 0, 58, 85)); O(0, 10, 32); }); at(150, 190, -.7, 1, () => S(petalD(150, 40))); for (let i = 0; i < 6; i++) O(470 - i * 30, 330 + i * 52, 15, 4); L('M20 100Q160 140 230 240M30 160Q130 260 220 360'); });
      inside(up, () => { at(15, -20, 0, .86, () => S(up)); for (const [a, l, w] of [[.5, 430, 62], [.82, 560, 70], [1.13, 540, 62], [1.42, 420, 46]]) at(25, -30, a, 1, () => { S(petalD(l, w)); S(petalD(l * .74, w * .5), 4); O(0, -l * .82, 13, 4); }); at(520, -430, 0, 1, () => { O(0, 0, 58); O(0, 0, 34, 4); O(0, 0, 14, 4); }); for (let i = 0; i < 5; i++) O(650 - i * 24, -350 + i * 72, 17, 4); });
      L('M10 -190C30 -330 110 -430 190 -450', 6); O(200, -455, 17); c.restore(); }
    at(W / 2, H / 2 - 20, 0, 1, () => { S('M0 -120C44 -110 40 60 26 210C18 320 6 370 0 380C-6 370 -18 320 -26 210C-40 60 -44 -110 0 -120Z', 6); for (let i = 0; i < 8; i++) L(`M${-30 + i * 2} ${10 + i * 40}q${30 - i * 2} 18 ${60 - i * 4} 0`); O(0, -150, 46, 6); O(-18, -158, 10, 4); O(18, -158, 10, 4); });
  }
  function eule() {
    const R = rng(8); O(1090, 470, 380, 6); O(1090, 470, 345); for (const [x, y, r] of [[960, 300, 50], [1240, 380, 70], [1290, 610, 40], [1130, 210, 28]]) O(x, y, r, 4);
    for (const [x, y, r] of [[170, 200, 75], [420, 110, 45], [120, 560, 45], [330, 380, 38], [1420, 1010, 55], [130, 980, 60], [1400, 90, 45], [600, 230, 36]]) at(x, y, R(), 1, () => star(r));
    const body = 'M768 470C1130 460 1230 800 1190 1160C1160 1480 960 1640 768 1640C576 1640 376 1480 346 1160C306 800 406 460 768 470Z';
    S('M620 1560L560 1900L700 1860L768 1930L836 1860L976 1900L916 1560Z'); L('M690 1600L665 1865M768 1600V1920M846 1600L871 1865');
    S(body, 7); inside(body, () => scales(360, 960, 1180, 1660, 62, true));
    for (const s of [1, -1]) { c.save(); c.translate(768, 0); c.scale(s, 1); const w = 'M400 860C500 1060 470 1420 270 1600C230 1400 220 1080 330 900Z'; S(w, 7); inside(w, () => { for (let i = 0; i < 7; i++) at(400 - i * 12, 1690 - i * 105, .12, 1, () => { for (let j = 0; j < 4; j++) { S(roundD(-190, 42).replace(/^/, `M0 0`), 4.5); c.translate(-62, -8); } }); }); c.restore(); }
    const head = 'M400 420C470 500 560 505 768 505C976 505 1066 500 1136 420C1190 560 1210 760 1130 890C1040 1010 880 1010 768 1090C656 1010 496 1010 406 890C326 760 346 560 400 420Z'; S(head, 7);
    inside(head, () => { for (let i = 0; i < 9; i++) at(768, 760, (i - 4) * .17, 1, () => S(petalD(300, 34))); });
    for (const x of [590, 946]) { for (let i = 0; i < 16; i++) at(x, 760, i / 16 * TAU, 1, () => S(roundD(195, 38))); O(x, 760, 128, 6); O(x, 760, 96); O(x, 760, 56); O(x + 18, 742, 17, 4); }
    S('M768 800C820 830 812 900 768 960C724 900 716 830 768 800Z', 6); L('M768 815V940');
    S('M-20 1690C300 1640 500 1720 800 1680C1100 1640 1300 1720 1560 1660V1770C1300 1810 1100 1750 800 1790C500 1820 300 1750 -20 1800Z', 6); L('M40 1735C250 1700 420 1760 640 1740M900 1725C1100 1700 1250 1755 1480 1710');
    for (const x of [650, 886]) for (let i = -1; i < 2; i++) S(oval(x + i * 46, 1690, 25, 62, i * -.12));
    for (const [x, a, s] of [[120, -.5, 1], [260, 2.6, 1], [1330, .5, 1], [1180, 2.7, .9], [1450, 2.3, .9], [420, 2.9, .8]]) at(x, 1730, a, s, () => leaf(260, 80));
  }
  function katze() {
    const R = rng(3); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) at(x * 300 + (y % 2) * 150, y * 290, 0, 1, () => { S('M0 -150Q30 -30 150 0Q30 30 0 150Q-30 30 -150 0Q-30 -30 0 -150Z'); O(0, 0, 34, 4); });
    S('M330 2080C330 1700 480 1560 768 1560C1056 1560 1206 1700 1206 2080Z', 7);
    for (let i = 0; i < 5; i++) L(`M${400 + i * 20} ${1780 + i * 60}Q768 ${1900 + i * 60} ${1136 - i * 20} ${1780 + i * 60}`);
    const head = 'M330 900C290 700 280 480 330 400C440 430 560 520 610 610C710 580 826 580 926 610C976 520 1096 430 1206 400C1256 480 1246 700 1206 900C1300 1080 1290 1330 1130 1480C1020 1590 890 1640 768 1640C646 1640 516 1590 406 1480C246 1330 236 1080 330 900Z'; S(head, 8);
    for (const s of [1, -1]) { c.save(); c.translate(768, 0); c.scale(s, 1); S('M400 800C425 680 420 560 402 495C330 530 270 590 235 660C300 700 350 745 400 800Z'); S('M385 740C390 660 388 610 378 565C340 590 312 622 295 655C330 680 360 705 385 740Z', 4);
      S('M90 1110C150 1000 290 990 360 1080C320 1190 170 1210 90 1110Z', 7); S(oval(228, 1095, 74, 82)); S(oval(228, 1095, 27, 68)); O(205, 1062, 13, 4); L('M80 1130C140 1240 330 1230 390 1070', 5);
      for (let i = 0; i < 3; i++) at(440 - i * 22, 1290 + i * 80, 1.25 + i * .22, 1, () => S(petalD(-190, 26)));
      L(`M210 1370Q420 1330 640 1370M210 1400Q420 1410 620 1480M200 1430Q380 1480 560 1590`, 5); for (const [x, y] of [[120, 1360], [165, 1395], [125, 1420]]) O(x, y, 9, 3.5); c.restore(); }
    S('M768 1200C850 1190 860 1240 768 1300C676 1240 686 1190 768 1200Z', 6); L('M768 1300V1360C740 1430 640 1420 620 1370M768 1360C796 1430 896 1420 916 1370', 6);
    at(768, 1090, 0, 1, () => { for (const a of [-.62, .62, -.3, .3, 0]) at(0, 0, a, 1, () => { S(petalD(300, 48)); S(petalD(200, 24), 4); }); O(0, 0, 34); });
    [[430, 640, 95, 1], [1106, 640, 95, 1], [580, 560, 115, 3], [956, 560, 115, 3], [768, 520, 150, 2]].forEach(([x, y, r, k]) => { for (let i = 0; i < 4; i++) at(x, y, i * 1.57 + .6, 1, () => leaf(r * 1.55, r * .4, 3)); at(x, y, R(), 1, () => flower(r, k, 7)); });
  }
  function wal() {
    const R = rng(4); for (let i = 0; i < 24; i++) at(R() * W, R() * 620, R(), 1, () => star(22 + R() * 34));
    at(260, 420, 0, 1, () => cloud(1.25)); at(1300, 330, 0, 1, () => cloud(1.1));
    S(wave(1000, 90, 260, 80)); S(wave(1080, 90, 300, 0));
    for (let i = -2; i <= 2; i++) S(`M590 800C${590 + i * 40} 640 ${590 + i * 95} 560 ${590 + i * 130} ${620 + Math.abs(i) * 60}C${600 + i * 90} ${600 + Math.abs(i) * 40} ${600 + i * 40} 660 606 800Z`);
    const b = 'M130 1130C130 850 420 770 690 790C980 810 1130 970 1220 900C1270 860 1230 760 1180 690C1280 690 1350 740 1365 800C1400 740 1460 700 1530 710C1500 800 1440 900 1380 960C1330 1180 1130 1450 740 1450C360 1450 130 1370 130 1130Z'; S(b, 8);
    inside(b, () => { const belly = 'M100 1190C400 1290 800 1290 1150 1180L1100 1500H100Z'; S(belly, 6); inside(belly, () => { for (let i = 0; i < 9; i++) L(`M${150 + i * 115} 1180Q${210 + i * 100} 1360 ${330 + i * 85} 1470`); });
      for (const [x, y, r] of [[560, 900, 52], [690, 960, 68], [840, 920, 48], [950, 1040, 62], [820, 1080, 44], [1080, 1070, 40], [600, 1080, 48], [720, 850, 28], [480, 1000, 30]]) { O(x, y, r); O(x, y, r * .55, 4); } L('M1200 900Q1290 960 1390 950M1230 860Q1300 910 1410 900'); });
    S('M560 1240C600 1400 720 1520 850 1540C860 1420 790 1290 690 1230Z', 7); L('M620 1270Q690 1400 800 1490M660 1255Q740 1380 830 1450');
    O(330, 1110, 40, 6); O(330, 1110, 22); O(322, 1102, 8, 3.5); L('M135 1160Q260 1230 420 1200', 6);
    for (let i = 0; i < 6; i++) { const w = wave(1450 + i * 105, 85, 250 + i * 20, i % 2 * 130); S(w, 6); inside(w, () => { c.translate(0, 34); L(wave(1450 + i * 105, 85, 250 + i * 20, i % 2 * 130)); }); }
  }
  function fische() {
    const R = rng(12);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 185, h = 500 + R() * 700; let l = '', r = ''; for (let y = 0; y <= 8; y++) { const X = x + Math.sin(y * 1.1 + i) * 45, w = 44 * (1 - y / 8.6), Y = 2060 - y * h / 8; l += `L${X - w} ${Y}`; r = `L${X + w} ${Y}` + r; } S('M' + (l + r).slice(1) + 'Z'); L('M' + Array.from({ length: 8 }, (_, y) => `${x + Math.sin(y * 1.1 + i) * 45} ${2060 - y * h / 8}`).join('L')); }
    for (let i = 0; i < 38; i++) { const r = 14 + R() * 42; O(R() * W, R() * 1700, r); }
    const fish = () => { S('M260 0C360 -170 480 -210 520 -190C470 -80 470 80 520 190C480 210 360 170 260 0Z', 6); for (let i = -2; i < 3; i++) L(`M300 ${i * 12}Q400 ${i * 45} 480 ${i * 65}`);
      S('M-150 -170C-60 -330 130 -310 200 -120Z', 6); L('M-90 -180L-40 -262M-10 -190L40 -280M70 -170L120 -240'); S('M-60 170C0 290 110 270 130 130Z', 6); L('M-10 180L20 240M60 165L85 220');
      const b = 'M-370 10C-280 -200 60 -270 300 0C60 260 -280 210 -370 10Z'; S(b, 7); inside(b, () => { c.rotate(Math.PI / 2); scales(-260, -330, 260, 170, 48, false); c.rotate(-Math.PI / 2); });
      const h = 'M-150 -400Q-70 0 -150 400H-400V-400Z'; inside(b, () => S(h, 6)); O(-240, -40, 40, 6); O(-240, -40, 20); L('M-360 40Q-310 70 -270 50'); at(-40, 40, 2, 1, () => { S(petalD(130, 50)); L('M0 -20L0 -100', 3.5); }); };
    at(640, 430, .08, 1.05, fish); at(930, 1010, -.1, -1.2, fish); at(560, 1560, .12, .95, fish); at(1300, 240, 0, .45, fish); at(1240, 1640, .1, -.5, fish);
  }
  function berge() {
    at(1010, 520, 0, 1, () => { for (let i = 0; i < 22; i++) at(0, 0, i / 22 * TAU, 1, () => S(petalD(i % 2 ? 470 : 390, 58))); O(0, 0, 215, 6); O(0, 0, 170); O(0, 0, 110); });
    at(300, 330, 0, 1, () => cloud(1.4)); at(1290, 860, 0, 1, () => cloud(1.1)); at(700, 160, 0, 1, () => cloud(.8));
    const mt = (x, y, w, h) => { S(poly([[x - w, y + 500], [x - w, y], [x - w * .45, y - h * .5], [x - w * .3, y - h * .47], [x, y - h], [x + w * .28, y - h * .55], [x + w * .42, y - h * .58], [x + w, y], [x + w, y + 500]]), 6);
      S(poly([[x, y - h], [x + w * .2, y - h * .68], [x + w * .1, y - h * .62], [x + w * .03, y - h * .72], [x - w * .05, y - h * .6], [x - w * .12, y - h * .7], [x - w * .2, y - h * .64]])); L(`M${x} ${y - h * .5}L${x + w * .12} ${y - h * .3}L${x + w * .04} ${y}M${x - w * .3} ${y - h * .3}L${x - w * .4} ${y}M${x + w * .45} ${y - h * .35}L${x + w * .5} ${y}`); };
    mt(260, 1150, 480, 560); mt(1260, 1150, 520, 480); mt(760, 1180, 520, 720);
    const hills = [['M-20 1180Q300 1000 700 1160T1560 1100', 60], ['M-20 1330Q500 1150 900 1320T1560 1270', 0], ['M-20 1520Q400 1340 800 1490T1560 1440', 1], ['M-20 1740Q500 1560 1000 1720T1560 1680', 2]];
    hills.forEach(([d, t], i) => { const p = d + 'V2100H-20Z'; S(p, 6); inside(p, () => { if (i === 1) for (let j = 1; j < 9; j++) { c.save(); c.translate(0, j * 38); L(d); c.restore(); } if (i === 2) for (let j = 0; j < 18; j++) L(`M${j * 95 - 60} 1380Q${j * 95 - 10} 1560 ${j * 110 - 130} 1760`); if (i === 3) scales(0, 1760, W, 2060, 60, true); });
      if (i === 0) for (const [x, y, h] of [[90, 1170, 210], [200, 1140, 260], [330, 1130, 200], [1200, 1200, 240], [1330, 1180, 290], [1460, 1160, 220]]) at(x, y, 0, 1, () => fir(h));
      if (i === 2) for (const [x, y, h] of [[180, 1530, 420], [1380, 1530, 470], [1180, 1560, 330]]) at(x, y, 0, 1, () => fir(h)); });
    S('M640 1500V1360H900V1500Z', 6); S('M600 1370L770 1230L940 1370Z', 6); L('M640 1337H900M690 1296H850'); S('M740 1500V1410H800V1500Z'); S('M665 1395H720V1445H665ZM825 1395H880V1445H825Z'); S('M840 1290V1220H880V1322Z');
    [[150, 1900, 120, 1], [420, 1960, 100, 0], [1130, 1940, 110, 3], [1400, 1880, 130, 1], [780, 1970, 95, 2]].forEach(([x, y, r, q], i) => { L(`M${x} ${y}V2060`, 7); for (const a of [-.9, .9]) at(x, y + r * .9, a, 1, () => leaf(r * 1.5, r * .38, 3)); at(x, y, i, 1, () => flower(r, q, 8)); });
  }
  function altstadt() {
    const R = rng(31); at(1180, 270, 0, 1, () => { O(0, 0, 150, 6); O(0, 0, 118); for (let i = 0; i < 16; i++) at(0, 0, i / 16 * TAU, 1, () => { c.translate(0, -165); S(petalD(75, 20)); }); }); at(330, 300, 0, 1, () => cloud(1.3)); at(790, 190, 0, 1, () => cloud(.8));
    const house = (x, y, w, h, t) => { S(`M${x} ${y}V${y - h}H${x + w}V${y}Z`, 6); const T = y - h, e = 22;
      let roof; if (t === 0) roof = `M${x - e} ${T}L${x + w / 2} ${T - w * .8}L${x + w + e} ${T}Z`; else if (t === 1) roof = `M${x - e} ${T}L${x + w * .15} ${T - w * .55}H${x + w * .85}L${x + w + e} ${T}Z`; else roof = `M${x} ${T}V${T - 60}H${x + w * .17}V${T - 130}H${x + w * .34}V${T - 200}H${x + w * .66}V${T - 130}H${x + w * .83}V${T - 60}H${x + w}V${T}Z`;
      if (t === 1) S(`M${x + w * .62} ${T - w * .4}V${T - w * .8}H${x + w * .78}V${T - w * .4}Z`);
      S(roof, 6); inside(roof, () => { if (t < 2) scales(x - 40, T - w * .85, x + w + 40, T - 10, 24, false); else O(x + w / 2, T - 105, 38); }); S(roof === 0 ? '' : `M${x - e} ${T}H${x + w + e}V${T + 20}H${x - e}Z`);
      const cols = w > 230 ? 3 : 2, cw = w / cols, rows = Math.floor((h - 190) / 140); for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const X = x + cw * q + cw * .24, Y = T + 55 + r * 140, ww = cw * .52; S(r % 2 === t % 2 ? `M${X} ${Y + 90}V${Y + 20}Q${X + ww / 2} ${Y - 18} ${X + ww} ${Y + 20}V${Y + 90}Z` : `M${X} ${Y}h${ww}v90h${-ww}Z`); L(`M${X + ww / 2} ${Y + 2}V${Y + 90}M${X} ${Y + 45}h${ww}`); S(`M${X - 10} ${Y + 90}h${ww + 20}v14h${-ww - 20}Z`, 4); }
      const dx = x + w / 2; S(`M${dx - 38} ${y}V${y - 105}Q${dx} ${y - 150} ${dx + 38} ${y - 105}V${y}Z`, 6); L(`M${dx} ${y - 128}V${y}`); O(dx + 14, y - 52, 6, 4); };
    let y = 1130; for (const [hs, w0] of [[330, 250], [440, 280], [470, 330]]) { let x = -60 - R() * 80, i = R() * 3 | 0; while (x < W) { const w = w0 * (.75 + R() * .4); house(x, y, w, hs + 60 + (R() * 3 | 0) * 70, i++ % 3); x += w + 6; } y += 390; }
    S('M-20 1905H1560V2070H-20Z', 6); inside('M-20 1905H1560V2070H-20Z', () => scales(0, 1920, W, 2070, 42, false));
    for (const x of [130, 770, 1400]) { S(`M${x - 9} 1960V1640H${x + 9}V1960Z`); S(`M${x - 34} 1640L${x - 46} 1550H${x + 46}L${x + 34} 1640Z`); S(`M${x - 56} 1550L${x} 1500L${x + 56} 1550Z`); S(`M${x - 34} 1985L${x - 18} 1950H${x + 18}L${x + 34} 1985Z`); }
  }
  function ballone() {
    const bal = (t) => { L('M-70 270L-48 380M70 270L48 380M-20 285L-16 380M20 285L16 380'); S('M-58 375H58L46 465H-46Z', 6); L('M-54 400H54M-50 430H50M-18 375L-14 465M18 375L14 465'); const b = 'M0 -320C210 -320 300 -170 290 -30C280 110 130 190 80 290H-80C-130 190 -280 110 -290 -30C-300 -170 -210 -320 0 -320Z'; S(b, 7);
      inside(b, () => { for (const s of [1, .62, .24]) L(`M0 -320C${270 * s} -250 ${330 * s} 60 ${75 * s} 290M0 -320C${-270 * s} -250 ${-330 * s} 60 ${-75 * s} 290`, 5); S('M-320 -110Q0 -10 320 -110V20Q0 130 -320 20Z', 6);
        for (let i = -4; i < 5; i++) at(i * 70, 28 - i * i * 4.5, 0, 1, () => { if (t === 0) { O(0, -20, 32); O(0, -20, 15, 4); } else if (t === 1) { S(poly([[0, -70], [34, -20], [0, 30], [-34, -20]])); O(0, -20, 11, 4); } else { S('M0 25C-60 -20 -35 -65 0 -35C35 -65 60 -20 0 25Z'); } }); S('M-200 -300Q0 -190 200 -300V-400H-200Z'); }); L('M-80 290H80', 7); };
    for (const [x, y, s] of [[250, 230, 1], [1300, 160, 1], [1330, 1000, 1.2], [180, 1060, 1], [760, 1260, .9]]) at(x, y, 0, 1, () => cloud(s));
    at(690, 620, 0, 1.45, () => bal(0)); at(1230, 560, 0, .72, () => bal(1)); at(250, 640, 0, .55, () => bal(2)); at(1130, 1220, 0, .62, () => bal(2)); at(330, 1330, 0, .7, () => bal(1));
    for (const [x, y] of [[960, 250], [1040, 210], [1000, 300], [560, 1470]]) L(`M${x - 40} ${y}q20 -30 40 0q20 -30 40 0`, 6);
    ['M-20 1640Q350 1480 800 1620T1560 1560', 'M-20 1780Q500 1610 950 1760T1560 1700', 'M-20 1920Q400 1800 900 1900T1560 1850'].forEach((d, i) => { const p = d + 'V2100H-20Z'; S(p, 6); inside(p, () => { if (i === 0) for (let j = 0; j < 20; j++) L(`M${j * 90} 1500L${j * 100 - 100} 1900`); if (i === 1) for (let j = 1; j < 6; j++) { c.save(); c.translate(0, j * 34); L(d); c.restore(); } if (i === 2) scales(0, 1880, W, 2070, 48, true); }); if (i < 2) for (const x of i ? [1200, 1330] : [120, 230, 900]) at(x, i ? 1760 : 1620, 0, 1, () => fir(i ? 260 : 190)); });
  }
  function sukkulente() {
    const N = 330; for (let i = N; i > 2; i--) { const r = 66 * Math.sqrt(i), a = i * 2.39996, l = 120 + r * .34, w = l * .62; at(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, a + TAU / 4, 1, () => { c.translate(0, l * .62); const d = `M0 0C${w} ${-l * .1} ${w * 1.15} ${-l * .85} 0 ${-l}C${-w * 1.15} ${-l * .85} ${-w} ${-l * .1} 0 0Z`; S(d); at(0, -l * .2, 0, .72, () => S(d, 4)); }); }
    at(W / 2, H / 2, 0, 1, () => flower(70, 2, 6));
  }
  function pilzwald() {
    const R = rng(17); for (let i = 0; i < 9; i++) { const x = i * 195 + R() * 40 - 30, w = 36 + R() * 34; S(`M${x - w} 1700Q${x - w * .6} 900 ${x - w} -20H${x + w}Q${x + w * .6} 900 ${x + w * 1.2} 1700Z`, 6); for (let j = 0; j < 7; j++) { const y = 80 + j * 200 + R() * 90; if (j % 3 === 1) { S(oval(x, y, 17, 30)); O(x, y, 8, 3.5); } else L(`M${x - w * .4} ${y}q12 60 0 120M${x + w * .3} ${y + 40}q-10 60 2 110`); } }
    S('M-20 1480Q400 1360 800 1460T1560 1420V2100H-20Z', 6);
    for (let i = 0; i < 12; i++) at(R() * W, 1500 + R() * 60, (R() - .5) * 1.2, 1, () => { L('M0 0Q20 -200 0 -400', 5); for (let j = 1; j < 9; j++) for (const s of [1, -1]) at(8, -j * 44, s * 1.05, 1, () => S(petalD(130 - j * 12, 17), 4)); });
    const pilz = (r, h, t) => { S(`M${-r * .26} 0Q${-r * .13} ${-h * .5} ${-r * .2} ${-h}H${r * .2}Q${r * .13} ${-h * .5} ${r * .26} 0Q0 ${r * .12} ${-r * .26} 0Z`, 6); L(`M${-r * .1} ${-h * .1}V${-h * .5}M${r * .06} ${-h * .15}V${-h * .45}`); S(`M${-r * .2} ${-h * .8}Q0 ${-h * .68} ${r * .2} ${-h * .8}L${r * .3} ${-h * .62}Q${r * .15} ${-h * .5} 0 ${-h * .56}Q${-r * .15} ${-h * .5} ${-r * .3} ${-h * .62}Z`);
      S(oval(0, -h, r * .95, r * .2), 6); inside(oval(0, -h, r * .95, r * .2), () => { for (let i = -9; i < 10; i++) L(`M0 ${-h - r * .3}L${i * r * .13} ${-h + r * .3}`, 3.5); }); const d = `M${-r} ${-h}C${-r} ${-h - r * 1.25} ${r} ${-h - r * 1.25} ${r} ${-h}C${r * .5} ${-h - r * .16} ${-r * .5} ${-h - r * .16} ${-r} ${-h}Z`; S(d, 7);
      inside(d, () => { if (t) for (let i = -3; i < 4; i++) at(i * r * .29, -h - r * .06, i * .2, 1, () => { S(petalD(r * .8, r * .13)); S(petalD(r * .5, r * .06), 4); }); else for (const [x, y, q] of [[-.05, .62, .19], [-.52, .42, .15], [.45, .48, .17], [-.25, .28, .1], [.18, .27, .11], [.72, .2, .09], [-.8, .16, .08], [.2, .84, .07], [-.35, .74, .07]]) { O(x * r, -h - y * r, q * r); O(x * r, -h - y * r, q * r * .55, 3.5); } }); };
    at(280, 1660, -.08, 1, () => pilz(230, 420, 1)); at(1250, 1640, .08, 1, () => pilz(260, 480, 0)); at(1000, 1740, .05, 1, () => pilz(150, 260, 1)); at(720, 1830, -.03, 1, () => pilz(390, 700, 0)); at(330, 1880, -.1, 1, () => pilz(160, 230, 0)); at(1200, 1900, .06, 1, () => pilz(190, 260, 1));
    for (let i = 0; i < 26; i++) at(i * 62, 2070, (R() - .5) * .7, 1, () => i % 4 ? S(petalD(190 + R() * 130, 24)) : leaf(300, 65)); for (const [x, y, r] of [[120, 1930, 70], [560, 1970, 75], [980, 1960, 70], [1430, 1940, 80]]) at(x, y, x, 1, () => flower(r, x % 3, 7));
  }
  function herz() {
    const R = rng(9), pts = [], hx = t => 16 * Math.sin(t) ** 3, hy = t => -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), cx = W / 2, cy = H / 2 - 40;
    for (const [s, n] of [[40, 40], [23, 22]]) for (let i = 0; i < n; i++) { const t = (i + .5) / n * TAU, x = hx(t) * s, y = hy(t) * s, dx = hx(t + .01) * s - x, dy = hy(t + .01) * s - y, l = Math.hypot(dx, dy) || 1; for (const q of [38, -38]) { const p = [cx + x + dy / l * q, cy + y - dx / l * q]; if (pts.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 45)) pts.push(p); } }
    for (let i = 0; i < 5000; i++) { const p = [R() * (W + 200) - 100, R() * (H + 200) - 100]; if (pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 96)) pts.push(p); }
    pts.forEach((p, i) => { let cell = [[-200, -200], [W + 200, -200], [W + 200, H + 200], [-200, H + 200]]; pts.forEach((q, j) => { if (i === j || Math.hypot(p[0] - q[0], p[1] - q[1]) > 600) return; const nx = q[0] - p[0], ny = q[1] - p[1], m = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, f = a => a[0] * nx + a[1] * ny - m, o = []; cell.forEach((a, h) => { const b = cell[(h + 1) % cell.length], fa = f(a), fb = f(b); if (fa <= 0) o.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); cell = o; }); if (cell.length > 2) S(poly(cell), 7); });
    for (const s of [40, 23]) { const p = new Path2D(); for (let i = 0; i <= 120; i++) p.lineTo(cx + hx(i / 120 * TAU) * s, cy + hy(i / 120 * TAU) * s); p.closePath(); L(p, 16); }
  }
  function wellen() {
    at(W / 2, 560, 0, 1, () => { for (let i = 0; i < 28; i++) at(0, 0, i / 28 * TAU, 1, () => S(petalD(i % 2 ? 900 : 760, 85))); O(0, 0, 390, 7); O(0, 0, 340); for (let i = 0; i < 16; i++) at(0, 0, i / 16 * TAU, 1, () => { S(petalD(330, 60)); S(petalD(220, 32), 4); }); O(0, 0, 90); O(0, 0, 50); });
    at(230, 230, 0, 1, () => cloud(1.2)); at(1320, 300, 0, 1, () => cloud(1.2)); let o = 0; for (let y = 1010; y < H + 180; y += 92, o ^= 1) for (let x = -o * 160; x < W + 200; x += 320) { [158, 124, 90, 56, 24].forEach((r, i) => O(x, y, r, i ? 5 : 7)); }
  }
  function schildkroete() {
    const R = rng(6); for (let i = 0; i < 30; i++) { const r = 16 + R() * 40; O(R() * W, R() * 1500, r); }
    for (const [x, y, s] of [[90, 2060, 1], [330, 2080, .75], [1230, 2080, .8], [1450, 2060, 1.1], [760, 2090, .55]]) at(x, y, 0, s, () => { for (let i = -3; i < 4; i++) at(0, 0, i * .27, 1, () => { S(`M-24 0C-40 -200 20 -320 0 -${520 - Math.abs(i) * 70}C60 -${540 - Math.abs(i) * 70} 40 -200 28 0Z`); for (let j = 1; j < 5; j++) O(8, -j * 85, 9, 3.5); }); });
    at(W / 2, 930, .16, 1, () => { const fl = (d, n) => { S(d, 7); inside(d, () => { scales(-800, -700, 800, 800, 40, false); }); };
      fl('M-40 520L0 680L40 520Z'); for (const s of [1, -1]) { c.save(); c.scale(s, 1); fl('M230 -330C420 -470 640 -380 690 -60C700 0 660 10 630 -30C560 -140 460 -170 340 -150Z'); fl('M230 360C340 420 430 540 400 660C390 700 350 690 330 660C280 580 200 520 150 470Z'); c.restore(); }
      S('M0 -780C110 -780 150 -680 130 -580C115 -500 80 -460 70 -420H-70C-80 -460 -115 -500 -130 -580C-150 -680 -110 -780 0 -780Z', 7); S('M0 -740L50 -690L30 -620H-30L-50 -690Z'); L('M-30 -620L-60 -520M30 -620L60 -520M50 -690L118 -700M-50 -690L-118 -700'); for (const x of [-92, 92]) { O(x, -650, 25); O(x, -650, 11, 4); }
      const sh = 'M0 -470C270 -470 420 -230 410 40C400 330 200 540 0 580C-200 540 -400 330 -410 40C-420 -230 -270 -470 0 -470Z'; S(sh, 8); inside(sh, () => { for (let i = 0; i < 22; i++) at(0, 40, i / 22 * TAU, 1, () => L('M0 0V-700', 5)); at(0, 8, 0, .84, () => S(sh, 6));
        inside(sh, () => { const hex = (x, y, r) => { for (const [q, w] of [[1, 6], [.7, 4], [.36, 4]]) S(poly([0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i / 6 * TAU) * r * q, y + Math.sin(i / 6 * TAU) * r * q])), w); }; const r = 132; for (const X of [-1, 1]) for (const Y of [-1, 0, 1, 2]) hex(X * r * 1.5, (Y - .25) * r * 1.732 - 10, r * .99); for (const Y of [-2, -1, 0, 1, 2]) hex(0, (Y + .25) * r * 1.732 - 10, r * .99); }); }); });
  }
  const list = [
    ['bluetenmeer', 'Blütenmeer', 'Blumen und Natur', bluetenmeer], ['katze', 'Blumenkatze', 'Tiere', katze], ['mandala-7', 'Sternmandala', 'Mandalas', () => mandala(7)], ['schildkroete', 'Schildkröte', 'Tiere', schildkroete],
    ['altstadt', 'Altstadt', 'Reise', altstadt], ['sukkulente', 'Sukkulente', 'Blumen und Natur', sukkulente], ['eule', 'Nachteule', 'Tiere', eule], ['ballone', 'Ballonfahrt', 'Reise', ballone],
    ['mandala-19', 'Blattmandala', 'Mandalas', () => mandala(19)], ['schmetterling', 'Schmetterling', 'Tiere', schmetterling], ['berge', 'Berghütte', 'Reise', berge], ['wal', 'Walgesang', 'Tiere', wal],
    ['herz', 'Herzmosaik', 'Muster', herz], ['pilzwald', 'Pilzwald', 'Blumen und Natur', pilzwald], ['mandala-42', 'Rosettenmandala', 'Mandalas', () => mandala(42)], ['wellen', 'Sonne und Wellen', 'Muster', wellen],
    ['fische', 'Fischschwarm', 'Tiere', fische], ['mandala-88', 'Bogenmandala', 'Mandalas', () => mandala(88)]
  ].map(([id, name, cat, draw]) => ({ id, name, cat, draw }));
  const get = id => list.find(m => m.id === id) || (/^mandala-\d+$/.test(id) ? { id, name: 'Zufallsmandala', cat: 'Mandalas', draw: () => mandala(+id.slice(8)) } : null);
  // Zeichnet ein Motiv in ein Canvas der Breite w. alpha=true: schwarze Linien auf transparent.
  function render(id, w, alpha) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * H / W);
    c = cv.getContext('2d', { willReadFrequently: !!alpha }); k = Math.max(w / W, .26); // Vorschaubilder: Linien etwas kräftiger
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#000'; c.lineJoin = c.lineCap = 'round';
    c.save(); c.scale(w / W, w / W); get(id).draw(); c.restore();
    if (alpha) toAlpha(c, cv.width, cv.height);
    return cv;
  }
  function toAlpha(c, w, h) { const im = c.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = 255 - d[i]; d[i] = d[i + 1] = d[i + 2] = 16; } c.putImageData(im, 0, 0); }
  const h = { S, L, O, at, inside, petalD, roundD, poly, oval, leaf, flower, star, wave, scales, mandala, p2, ctx: () => c, fill: d => { c.save(); c.fillStyle = '#000'; c.fill(p2(d)); c.restore(); } };
  const add = l => list.unshift(...l.map(([id, name, cat, draw]) => ({ id, name, cat, draw })));
  return { list, get, render, toAlpha, h, add };
})();
