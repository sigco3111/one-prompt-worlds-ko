/* 夜光図譜 — 巨きなものたちの図版と、沈んだ客船・フクロウナギ */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU, D = YZ.DRAW;
  const B = YZ.BIG = {};

  /* ==================== I 島を背負うもの（海亀） ==================== */
  const TS = YZ.TURTLE = { rx: 470, ry: 330 };
  TS.P = (f, v) => [-Math.cos(f) * TS.rx * (1 - .05 * (1 - v)), -Math.pow(Math.max(0, Math.sin(f)), .9) * TS.ry * v + 34 * (1 - v) * Math.sin(f)];
  B.tBody = function (p) {
    const P = TS.P, st = Math.PI / 5, R = p.rng;
    const cell = cs => { const o = []; for (let i = 0; i < cs.length; i++) { const a = cs[i], b = cs[(i + 1) % cs.length]; for (let k = 0; k < 7; k++) o.push(P(U.clamp(U.lerp(a[0], b[0], k / 7), .001, Math.PI - .001), U.lerp(a[1], b[1], k / 7))); } return o; };
    // 背中の森（奥）
    const plants = [['fan', .62, .62, .72], ['lily', .86, .74, .74], ['coral', 1.08, .7, .8], ['pen', 1.3, .72, .7], ['lily', 1.52, .86, .8], ['coral', 1.72, .66, .9], ['fan', 1.98, .68, .74], ['lily', 2.2, .68, .66], ['anem', 2.42, .7, .8], ['coral', 2.62, .5, .8], ['anem', .4, .6, .9]];
    for (const q of plants) { const a = P(q[1], 1), rot = (q[1] - Math.PI / 2) * .72; p.at(a[0], a[1] + 12, rot, q[2], () => D[q[0]](p, 0)); }
    // 腹側
    p.shape(c => { const a = P(.02, 0), b = P(Math.PI - .02, 0); c.moveTo(a[0], a[1]); c.bezierCurveTo(-300, 96, 300, 104, b[0], b[1]); c.quadraticCurveTo(0, 20, a[0], a[1]); }, { lw: 2.4, fill: p.grad(0, 0, 0, 90, [['#c8a878'], ['#5a4a52']]), glow: 'rgba(120,80,40,.14)' });
    p.engrave((u, w) => [U.lerp(-430, 430, u), 14 + w * 52 * Math.sin(u * Math.PI) + 12 * Math.sin(u * Math.PI)], u => .75 * Math.sin(u * Math.PI), 6, { w: 2.2, seg: 30 });
    const draw = (cs, tone, big) => {
      const pts = cell(cs); let cx = 0, cy = 0; pts.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= pts.length; cy /= pts.length; let rad = 0; pts.forEach(q => { rad = Math.max(rad, U.dist(cx, cy, q[0], q[1])); });
      const cols = [['#ffe0a4', '#d88a3c', '#6a3440'], ['#ffd890', '#b8702e', '#4c2c44'], ['#e8f0b0', '#7a9a58', '#2c4450']][tone];
      p.shape(p.poly(pts, true), { lw: 3.2, fill: p.rad(cx, cy, rad, cols.map(c => [c])), glow: p.rad(cx, cy, rad, [['rgba(255,190,90,.34)'], ['rgba(180,90,30,.12)'], ['rgba(255,170,80,.30)']]), glowLine: 'rgba(255,214,130,.95)' });
      const m = big ? 6 : 3; for (let k = 1; k <= m; k++) { const s = 1 - k / (m + 1.2); p.line(p.poly(pts.map(q => [cx + (q[0] - cx) * s, cy + (q[1] - cy) * s]), true), { lw: 1.5, fine: k % 2 === 0, li: .8, col: 'rgba(60,24,30,.5)', glow: 'rgba(255,190,100,' + (.1 + .06 * (k % 2)) + ')' }); }
      if (big) for (let i = 0; i < 26; i++) { const q = pts[Math.floor(i / 26 * pts.length)], s0 = .2 + R() * .2, s1 = .6 + R() * .3; p.line(c => { c.moveTo(cx + (q[0] - cx) * s0, cy + (q[1] - cy) * s0); c.lineTo(cx + (q[0] - cx) * s1, cy + (q[1] - cy) * s1); }, { lw: 1.7, fine: true, li: .8, col: 'rgba(80,30,34,.45)', glow: 'rgba(255,200,120,.16)' }); }
    };
    for (let k = 0; k <= 5; k++) draw([[(k - .5) * st, .74], [k * st, .6], [(k + .5) * st, .74], [(k + .5) * st, 1], [(k - .5) * st, 1]], k % 2, true);
    for (let k = 0; k < 5; k++) draw([[k * st, .2], [(k + 1) * st, .2], [(k + 1) * st, .6], [(k + .5) * st, .74], [k * st, .6]], (k + 1) % 2, true);
    for (let k = 0; k < 13; k++) { const s = Math.PI / 13; draw([[k * s, 0], [(k + 1) * s, 0], [(k + 1) * s, .2], [k * s, .2]], 2, false); }
    // 苔と砂
    for (let i = 0; i < 90; i++) { const f = R.range(.25, 2.9), a = P(f, R.range(.93, 1.0)); p.line(c => { c.moveTo(a[0], a[1] + 2); c.quadraticCurveTo(a[0] + R.range(-5, 5), a[1] - 9, a[0] + R.range(-9, 9), a[1] - R.range(10, 22)); }, { lw: 2, li: .8, col: 'rgba(130,190,120,.9)', glow: 'rgba(120,220,150,.25)' }); }
  };
  const tHead = open => p => {
    p.shape(c => { c.moveTo(-96, -66); c.bezierCurveTo(-10, -92, 84, -128, 168, -112); c.bezierCurveTo(238, -98, 288, -54, 290, -16); c.quadraticCurveTo(290, 12, 262, 26); c.lineTo(232, 18); c.quadraticCurveTo(184, 44, 118, 56); c.quadraticCurveTo(20, 74, -96, 70); c.closePath(); }, { lw: 3.2, fill: p.grad(0, -120, 0, 70, [['#8fb0a0'], ['#c8b088'], ['#e8d0a4']]), glow: p.rad(180, -40, 190, [['rgba(255,190,110,.24)'], ['rgba(60,60,40,.05)']]) });
    p.engrave((u, w) => [U.lerp(-90, 60, u), U.lerp(-62, 62, w) - 18 * u * (1 - w)], u => .85 * (1 - u), 12, { w: 2.2, seg: 14 });
    for (let i = 0; i < 6; i++) p.line(c => { const x = -80 + i * 24; c.moveTo(x, -64 - i * 6); c.quadraticCurveTo(x + 20, 0, x, 64); }, { lw: 1.8, fine: true, li: .7, col: 'rgba(60,40,40,.4)' });
    // 頭の板
    const pl = [[[78, -112], [122, -118], [134, -84], [104, -66], [72, -82]], [[122, -118], [172, -112], [186, -80], [158, -64], [134, -84]], [[172, -112], [222, -92], [232, -62], [186, -80]], [[222, -92], [272, -52], [262, -34], [232, -62]], [[72, -82], [104, -66], [106, -34], [66, -40]], [[104, -66], [134, -84], [158, -64], [150, -34], [106, -34]], [[66, -40], [106, -34], [112, 6], [62, 6]], [[106, -34], [150, -34], [160, 4], [112, 6]]];
    pl.forEach((q, i) => p.shape(p.poly(q, true), { lw: 2, fill: ['#b8c8a0', '#d8b880', '#a8b894'][i % 3], glow: 'rgba(80,50,20,.12)', glowLine: 'rgba(255,205,130,.5)' }));
    p.line(c => { c.moveTo(287, 0); c.bezierCurveTo(256, 24, 214, 26, 176, 6); }, { lw: 3.4, col: '#3a2430' });
    p.dot(272, -24, 3.4, { col: '#3a2430' });
    if (open) { p.shape(c => c.ellipse(206, -36, 25, 24, 0, 0, TAU), { lw: 3, fill: p.rad(200, -42, 28, [['#fff8d8'], ['#ffc860'], ['#8a4a20']]), glow: p.rad(206, -36, 25, [['rgba(255,240,190,.9)'], ['rgba(255,180,70,.6)']]) }); p.shape(c => c.ellipse(209, -35, 11, 14, 0, 0, TAU), { lw: 0, fill: '#1a0e1c' }); p.dot(204, -42, 4.4, { col: '#fff', glow: '#fff' }); p.line(c => { c.moveTo(178, -46); c.quadraticCurveTo(206, -70, 234, -44); }, { lw: 3.4, col: '#4a3038' }); }
    else { p.line(c => { c.moveTo(178, -36); c.quadraticCurveTo(206, -14, 234, -36); }, { lw: 4, col: '#3a2430' }); for (let i = 1; i < 4; i++) p.line(c => { c.moveTo(182 + i * 2, -38 - i * 6); c.quadraticCurveTo(206, -20 - i * 9, 230 - i * 2, -38 - i * 6); }, { lw: 1.6, fine: true, col: 'rgba(60,36,44,.5)' }); }
  };
  B.tHead0 = tHead(false); B.tHead1 = tHead(true);
  const flipper = (L, W) => p => {
    const top = U.spline([[20, -W * .28], [-L * .22, -W * .46], [-L * .58, -W * .32], [-L * .88, W * .06], [-L, W * .34]], 10), bot = U.spline([[-L, W * .34], [-L * .74, W * .42], [-L * .42, W * .34], [-L * .16, W * .34], [24, W * .34]], 10);
    p.shape(c => { p.poly(top)(c); bot.forEach(q => c.lineTo(q[0], q[1])); c.bezierCurveTo(70, W * .3, 66, -W * .26, 20, -W * .28); c.closePath(); }, { lw: 3, fill: p.grad(0, -W * .4, 0, W * .4, [['#6a9088'], ['#b8b088'], ['#7a6a60']]), glow: p.grad(20, 0, -L, 0, [['rgba(120,90,40,.12)'], ['rgba(255,190,100,.26)']]) });
    const R = p.rng; for (let r = 0; r < 6; r++) for (let i = 0; i < 13; i++) { const u = (i + .5 * (r % 2)) / 13, a = top[Math.floor(u * (top.length - 1))], b = bot[Math.floor((1 - u) * (bot.length - 1))], t = (r + .5) / 6, x = U.lerp(a[0], b[0], t), y = U.lerp(a[1], b[1], t), s = L / 34 * (1 - u * .45); p.shape(c => { for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + .3 + R() * .2; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(an) * s * 1.2, y + Math.sin(an) * s * .72); } c.closePath(); }, { lw: 1.4, li: .8, cover: .9, fill: ['#a8b890', '#8aa894', '#c8b484'][(i + r) % 3], glow: 'rgba(60,40,10,.1)', glowLine: 'rgba(255,205,130,.34)' }); }
  };
  B.tFlipF = flipper(440, 190); B.tFlipB = flipper(220, 120);

  /* ==================== II 時を巻くもの（オウムガイ） ==================== */
  const NT = YZ.NAUT = { R: 620, k: .42, a0: Math.PI }; NT.b = -Math.log(NT.k) / TAU;
  NT.r = t => NT.R * Math.exp(-NT.b * t); NT.at = (t, m) => { const r = NT.r(t) * (m === undefined ? 1 : m), a = NT.a0 + t; return [Math.cos(a) * r, Math.sin(a) * r]; };
  B.nShell = function (p) {
    const at = NT.at, body = 1.95, end = 15.6;
    p.shape(c => { const a = at(0); c.moveTo(a[0], a[1]); for (let i = 1; i <= 120; i++) { const q = at(i / 120 * TAU); c.lineTo(q[0], q[1]); } c.closePath(); }, { lw: 5, fill: p.rad(-60, -80, 640, [['#fff8ea'], ['#f4dcc0'], ['#b88a80']]), glow: 'rgba(80,60,70,.12)' });
    // 房（奥ほど小さく、時代ごとに色がちがう）
    const hue = [[255, 176, 190], [255, 220, 150], [150, 230, 210], [150, 190, 255], [220, 170, 255]]; let t = body, k = 0;
    while (t < end) {
      const w = .30, t1 = t + w, c0 = hue[k % 5], cc = 'rgba(' + c0.join(',') + ',';
      const wall = .955, inn = u => at(u + TAU, 1.05), out = u => at(u, wall), s0 = [out(t), at(t - .13, .70), inn(t)], s1 = [out(t1), at(t1 - .13, .70), inn(t1)];
      const mid = at((t + t1) / 2 - .06, .71), rr = NT.r(t) * .3;
      p.shape(c => { c.moveTo(s0[0][0], s0[0][1]); for (let i = 1; i <= 6; i++) { const q = out(U.lerp(t, t1, i / 6)); c.lineTo(q[0], q[1]); } c.quadraticCurveTo(s1[1][0], s1[1][1], s1[2][0], s1[2][1]); for (let i = 5; i >= 0; i--) { const q = inn(U.lerp(t, t1, i / 6)); c.lineTo(q[0], q[1]); } c.quadraticCurveTo(s0[1][0], s0[1][1], s0[0][0], s0[0][1]); c.closePath(); },
        { lw: Math.max(1.1, 3.6 * NT.r(t) / 500), fill: p.rad(mid[0], mid[1], rr * 1.7, [['rgba(255,250,242,.95)'], [cc + '.86)', .5], ['rgba(' + c0.map(v => Math.round(v * .46)).join(',') + ',.95)']]), glow: p.rad(mid[0], mid[1], rr * 1.8, [[cc + '.40)'], [cc + '.16)', .55], [cc + '.03)']]), glowLine: cc + '.8)' });
      for (let i = 1; i < 6; i++) { const f = i / 6; p.line(c => { const a = at(U.lerp(t, t1, f), .93), b = at(U.lerp(t, t1, f) + TAU, 1.1), m = at(U.lerp(t, t1, f) - .13, .70); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); }, { lw: Math.max(.8, 1.7 * NT.r(t) / 500), fine: true, li: .62, col: 'rgba(120,70,100,.28)' }); }
      p.dot(at(t, .66)[0], at(t, .66)[1], Math.max(1.6, 7 * NT.r(t) / 500), { col: '#8a4a5c', glow: 'rgba(255,240,200,.8)' });
      t = t1; k++;
    }
    p.line(c => { for (let i = 0; i <= 200; i++) { const q = at(U.lerp(body, end, i / 200), .66); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } }, { lw: 3, li: .8, col: 'rgba(138,74,92,.7)', glow: 'rgba(255,225,170,.55)' });
    // 住房と炎の縞
    p.shape(c => { const a = at(0, 1); c.moveTo(a[0], a[1]); for (let i = 1; i <= 50; i++) { const q = at(i / 50 * body); c.lineTo(q[0], q[1]); } const m = at(body - .13, .7), e = at(body + TAU, 1.05); c.quadraticCurveTo(m[0], m[1], e[0], e[1]); for (let i = 49; i >= 0; i--) { const q = at(i / 50 * body + TAU, 1.0); c.lineTo(q[0], q[1]); } c.closePath(); }, { lw: 4, fill: p.rad(-140, -220, 520, [['#fffaf0'], ['#ffe8cc'], ['#d8a890']]), glow: 'rgba(120,80,60,.14)', glowLine: 'rgba(255,220,170,.7)' });
    for (let i = 0; i < 15; i++) { const u = .1 + i / 15 * (body - .16), w = .052; p.shape(c => { const a = at(u - w), b = at(u + w), m = at(u + .10, .72), e = at(u + .02 + (i % 2) * .05, .52 + .07 * (i % 3)); c.moveTo(a[0], a[1]); c.quadraticCurveTo(at(u - w * .4, .8)[0], at(u - w * .4, .8)[1], e[0], e[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.closePath(); }, { lw: 2, fill: p.rad(0, 0, 640, [['#e89a6c', .3], ['#b8482c'], ['#7a2424']]), glow: 'rgba(255,110,60,.30)', glowLine: 'rgba(255,170,110,.55)' }); }
    p.engrave((u, w) => at(u * body, U.lerp(.99, .47, w)), (u, w) => .42 + .5 * Math.abs(w - .35), 16, { w: 2.4, seg: 40, li: .8 });
    p.line(c => { for (let i = 0; i <= 160; i++) { const q = at(i / 160 * TAU, .985); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } }, { lw: 5, col: 'rgba(70,40,50,.6)', glow: 'rgba(255,225,180,.6)' });
  };
  const nHead = open => p => {
    const R = p.rng, n = 24;
    if (open) for (const layer of [0, 1]) for (let i = layer; i < n; i += 2) { const t = i / (n - 1), a = U.lerp(2.35, 4.25, t) + R.range(-.05, .05), L = 210 + 70 * Math.sin(t * Math.PI) + R.range(-26, 26), y0 = U.lerp(150, -96, t), x0 = -20 - 26 * Math.sin(t * Math.PI), pts = p.bez(x0, y0, x0 + Math.cos(a) * L * .6, y0 + Math.sin(a) * L * .3, x0 + Math.cos(a + .35 * Math.sin(i)) * L, y0 + Math.sin(a + .35 * Math.sin(i)) * L * .9, 16); p.taper(pts, 21, 5, { lw: 2.4, fill: p.grad(x0, 0, x0 - L, 0, [['#c8684c'], ['#ffc49c'], ['#fff0dc']]), glow: p.grad(x0, 0, x0 - L, 0, [['rgba(120,50,30,.15)'], ['rgba(255,170,110,.5)']]) }); for (let k = 2; k < 15; k += 2) p.line(c => { const q = pts[k], w = U.lerp(9, 3, k / 16); c.moveTo(q[0], q[1] - w); c.quadraticCurveTo(q[0] - 3, q[1], q[0], q[1] + w); }, { lw: 1.4, fine: true, col: 'rgba(120,50,40,.5)' }); p.lamp(pts[16][0], pts[16][1], 4.4, '#fff0d0', { a: .7, halo: 3 }); }
    p.shape(c => { c.moveTo(70, -176); c.bezierCurveTo(-10, -170, -74, -110, -66, -40); c.bezierCurveTo(-60, 40, -44, 110, 40, 178); c.bezierCurveTo(90, 120, 110, -80, 70, -176); }, { lw: 3.6, fill: p.grad(-60, -170, 90, 170, [['#a8402c'], ['#e88a5c'], ['#ffe0c0']]), glow: 'rgba(180,80,40,.2)' });
    for (let i = 0; i < 9; i++) p.shape(c => { const y = -146 + i * 26; c.moveTo(-46 - 14 * Math.sin(i / 9 * 3.1), y); c.quadraticCurveTo(10, y + 18, 78, y - 4); c.quadraticCurveTo(10, y + 30, -46 - 14 * Math.sin(i / 9 * 3.1), y + 9); }, { lw: 1.4, li: .7, cover: .5, fill: 'rgba(255,240,220,.62)', glow: 'rgba(255,200,150,.14)' });
    p.engrave((u, w) => [U.lerp(-52, 80, u) , U.lerp(-150, 160, w) + 10 * Math.sin(u * 3)], u => .55 * (1 - u) + .14, 18, { w: 1.8, seg: 12 });
    if (open) { p.shape(c => c.ellipse(6, 24, 42, 42, 0, 0, TAU), { lw: 3.6, fill: p.rad(0, 16, 46, [['#fffbe8'], ['#ffd890'], ['#a8542c']]), glow: p.rad(6, 24, 42, [['rgba(255,245,210,.9)'], ['rgba(255,180,90,.5)']]) }); p.shape(c => c.ellipse(-2, 24, 10, 17, 0, 0, TAU), { lw: 0, fill: '#1a0c14' }); p.dot(-10, 12, 6, { col: '#fff', glow: '#fff' }); }
    else { p.shape(c => c.ellipse(6, 24, 42, 40, 0, 0, TAU), { lw: 3, fill: '#c8684c' }); p.line(c => { c.moveTo(-34, 24); c.quadraticCurveTo(6, 50, 46, 22); }, { lw: 4.4, col: '#4a1c1c' }); }
  };
  B.nHead0 = nHead(false); B.nHead1 = nHead(true);

  /* ==================== III 帯をひくもの（竜宮の使い） ==================== */
  B.rStrip = function (p) { // 512×220 をくり返して長い体にする。上の60が背びれ
    const L = 512;
    for (let i = -1; i < 33; i++) { const x = i * 16; p.shape(c => { c.moveTo(x, 62); c.quadraticCurveTo(x + 2, 24, x - 10 + 4 * Math.sin(i * TAU / 8), 4); c.quadraticCurveTo(x + 16, 22, x + 17, 62); c.closePath(); }, { lw: 1.8, li: .9, cover: .8, fill: p.grad(0, 0, 0, 62, [['#ffd0a8'], ['#ff5a48'], ['#b82440']]), glow: p.grad(0, 0, 0, 62, [['rgba(255,190,140,.8)'], ['rgba(255,70,60,.45)'], ['rgba(120,10,30,.1)']]) }); }
    p.shape(c => c.rect(-8, 60, L + 16, 152), { lw: 3, fill: p.grad(0, 60, 0, 212, [['#7a90c0'], ['#e8f0ff', .28], ['#ffffff', .46], ['#b0c0e4', .72], ['#5a689c']]), glow: p.grad(0, 60, 0, 212, [['rgba(60,80,180,.10)'], ['rgba(170,200,255,.34)', .4], ['rgba(60,80,180,.08)']]) });
    p.engrave((u, w) => [u * L, 64 + w * 144], (u, w) => .2 + .62 * Math.pow(Math.abs(w - .42) * 1.7, 1.4), 22, { w: 2, seg: 8 });
    for (let i = 0; i < 8; i++) { const x = 32 + i * 64; p.line(c => { c.moveTo(x, 66); c.bezierCurveTo(x + 22, 100, x - 20, 150, x + 6, 206); }, { lw: 5, li: .6, col: 'rgba(40,50,110,.42)', glow: 'rgba(130,160,255,.2)' }); for (let k = 0; k < 5; k++) p.dot(x + 32 + 7 * Math.sin(k * 2 + i), 84 + k * 27, 3, { fine: true, li: .9, col: 'rgba(60,80,150,.7)', glow: 'rgba(190,215,255,.8)' }); }
    p.line(c => { c.moveTo(-8, 138); c.lineTo(L + 8, 138); }, { lw: 3, li: .9, col: 'rgba(50,60,120,.6)', glow: 'rgba(210,228,255,.95)' });
    for (let i = 0; i < 16; i++) p.lamp(16 + i * 32, 138, 4.4, '#dfeaff', { a: .8, halo: 3 });
  };
  const rHead = open => p => {
    // 冠
    for (let i = 0; i < 9; i++) { const t = i / 8, q = p.bez(-10 - t * 60, -66, -10 - t * 130, -210 - 90 * Math.sin(t * 3), -70 - t * 190, -330 + t * 190, 20); p.taper(q, 6.5, 2, { lw: 1.6, fill: p.grad(0, -70, 0, -330, [['#b82440'], ['#ff6a50'], ['#ffd8a8']]), glow: p.grad(0, -70, 0, -330, [['rgba(140,10,30,.2)'], ['rgba(255,90,70,.6)'], ['rgba(255,220,160,.9)']]) }); const e = q[20]; p.shape(c => c.ellipse(e[0], e[1], 7, 13, .7 - t, 0, TAU), { lw: 1.4, fill: '#ffe0b0', glow: 'rgba(255,220,150,.9)' }); }
    // 腹びれの櫂
    for (const s of [0, 1]) { const q = p.bez(-40 - s * 14, 74, -30 - s * 40, 190, 34 - s * 90, 262 - s * 20, 20); p.taper(q, 6, 3, { lw: 1.6, fill: '#ff6a50', glow: 'rgba(255,90,70,.5)' }); const e = q[20]; p.shape(c => c.ellipse(e[0], e[1], 12, 24, -.5, 0, TAU), { lw: 1.8, fill: '#ff9a78', glow: 'rgba(255,150,110,.8)' }); }
    p.shape(c => { c.moveTo(-120, -81); c.bezierCurveTo(-80, -86, -30, -90, 30, -66); c.bezierCurveTo(84, -44, 118, -10, 124, 22); c.quadraticCurveTo(126, 44, 100, 50); c.quadraticCurveTo(86, 80, 40, 76); c.bezierCurveTo(-20, 82, -70, 80, -120, 77); c.bezierCurveTo(-176, 70, -206, 40, -206, -2); c.bezierCurveTo(-206, -44, -176, -74, -120, -81); c.closePath(); }, { lw: 3.4, fill: p.grad(0, -84, 0, 80, [['#7a90c0'], ['#f0f6ff', .35], ['#d0dcf8', .7], ['#6a78a8']]), glow: p.grad(0, -84, 0, 80, [['rgba(60,80,180,.1)'], ['rgba(180,205,255,.36)'], ['rgba(60,80,180,.08)']]) });
    p.engrave((u, w) => [U.lerp(-200 + 74 * Math.pow(Math.abs(w - .5) * 2, 2.4), 60, u), U.lerp(-72, 70, w) + 12 * u * (.5 - w)], (u, w) => (.3 + .6 * Math.abs(w - .4)) * (1 - u * .7), 16, { w: 2, seg: 20 });
    p.line(c => { c.moveTo(-34, -76); c.bezierCurveTo(-78, -30, -72, 40, -30, 74); }, { lw: 3, col: 'rgba(40,50,110,.6)', glow: 'rgba(170,200,255,.6)' });
    p.line(c => { c.moveTo(122, 26); c.quadraticCurveTo(92, 34, 78, 54); }, { lw: 3.4, col: '#2a2c5c' });
    if (open) { p.shape(c => c.arc(44, -10, 27, 0, TAU), { lw: 3, fill: p.rad(38, -16, 30, [['#ffffff'], ['#cfe4ff'], ['#4a68b8']]), glow: p.rad(44, -10, 27, [['rgba(255,255,255,.9)'], ['rgba(150,195,255,.7)']]) }); p.shape(c => c.arc(48, -9, 12, 0, TAU), { lw: 0, fill: '#0c1034' }); p.dot(43, -15, 4.6, { col: '#fff', glow: '#fff' }); }
    else { p.shape(c => c.arc(44, -10, 26, 0, TAU), { lw: 2.6, fill: '#a8b8e0' }); p.line(c => { c.moveTo(18, -8); c.quadraticCurveTo(44, 10, 70, -8); }, { lw: 4, col: '#2a2c5c' }); }
  };
  B.rHead0 = rHead(false); B.rHead1 = rHead(true);

  /* ==================== IV 夜をのむもの（くじら） ==================== */
  const WH = YZ.WHALE;
  B.wBody = function (p) {
    const P = WH.P, R = p.rng, N = 90, out = []; const sq = i => 1 - Math.pow(1 - i / N, 2.2); for (let i = 0; i <= N; i++) out.push(P(sq(i), 0)); for (let i = N; i >= 0; i--) out.push(P(sq(i), 1));
    p.shape(c => { const a = P(.30, 0); c.moveTo(a[0] - 120, a[1] + 60); c.quadraticCurveTo(a[0] - 110, a[1] - 70, a[0] - 190, a[1] - 92); c.quadraticCurveTo(a[0] - 40, a[1] - 100, a[0] + 90, a[1] - 10); }, { lw: 5, fill: '#2c3466', glow: 'rgba(60,50,120,.12)' });
    p.shape(p.poly(out, true), { lw: 6, fill: p.grad(0, -440, 0, 450, [['#141a44'], ['#2c3a7c', .34], ['#5a5a9c', .56], ['#c8b4c8', .74], ['#f4e4dc']]), glow: p.grad(0, -440, 0, 450, [['rgba(30,40,130,.18)'], ['rgba(60,40,120,.06)'], ['rgba(255,170,150,.12)']]) });
    // 体にそう彫り
    p.engrave((u, w) => P(U.lerp(.01, .997, 1 - Math.pow(1 - u, 1.25)), w), (u, w) => { const b = w < .5 ? .26 + .7 * Math.pow(1 - w * 1.9, 2) : .12; return (b * (.7 + .3 * Math.sin(u * 40)) + (w > .86 ? .4 : 0)) * (1 - .8 * U.smooth(.86, 1, u)); }, 54, { w: 4.4, seg: 90, li: .85 });
    // 背中の星図
    const stars = []; for (let i = 0; i < 130; i++) { const s = R.range(.08, .97), v = .05 + .44 * Math.pow(R(), .8), q = P(s, v); if (stars.some(k => U.dist(k[0], k[1], q[0], q[1]) < 62)) continue; stars.push([q[0], q[1], R()]); }
    stars.forEach((a, i) => { let bst = null, bd = 250; stars.forEach((b, j) => { if (j <= i) return; const d = U.dist(a[0], a[1], b[0], b[1]); if (d < bd && R() < .7) { bd = d; bst = b; } }); if (bst) p.line(c => { c.moveTo(a[0], a[1]); c.lineTo(bst[0], bst[1]); }, { lw: 2.2, li: .55, col: 'rgba(200,215,255,.5)', glow: 'rgba(150,180,255,.6)' }); });
    stars.forEach(s => { const r = 4 + s[2] * 7; p.lamp(s[0], s[1], r, s[2] > .75 ? '#ffe0b0' : '#dfe8ff', { a: .95, halo: 4 }); if (s[2] > .7) for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; p.line(c => { c.moveTo(s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r); c.lineTo(s[0] + Math.cos(a) * r * 3, s[1] + Math.sin(a) * r * 3); }, { lw: 2, col: '#fff', glow: 'rgba(255,240,210,.9)' }); } });
    // 口と、のどの畝
    const mouth = U.spline([[1, .5], [.93, .54], [.86, .57], [.81, .62], [.785, .71]].map(q => P(q[0], q[1])), 12); 
    for (let i = 0; i < 17; i++) { const v0 = U.lerp(.64, .985, i / 16), pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40, s = U.lerp(.985 - .07 * Math.pow(i / 16, .6), .36 + .10 * Math.abs(i / 16 - .4), u), v = U.lerp(U.lerp(.56, .97, i / 16), v0, U.smooth(0, .4, u)); pts.push(P(s, v)); } p.taper(pts, 0, t => 11 * Math.sin(Math.PI * Math.pow(t, .7)) + 2, { lw: 2, li: .9, fill: 'rgba(90,50,90,.55)', glow: p.grad(1500, 0, -500, 0, [['rgba(255,190,150,.65)'], ['rgba(255,120,120,.5)'], ['rgba(120,60,140,.05)']]) }); }
    p.line(p.poly(mouth), { lw: 9, col: '#0c0e2c', glow: 'rgba(120,130,220,.25)' }); p.line(p.poly(mouth.map(q => [q[0] - 4, q[1] - 14])), { lw: 3, fine: true, col: 'rgba(200,210,255,.5)' });
    // 額のこぶとフジツボ
    for (let i = 0; i < 26; i++) { const q = P(R.range(.86, .985), R.range(.04, .4)), r = R.range(9, 17); p.shape(c => c.arc(q[0], q[1], r, 0, TAU), { lw: 2.4, fill: p.rad(q[0] - 3, q[1] - 4, r, [['#6a78b8'], ['#28305c']]), glow: 'rgba(80,90,190,.2)' }); }
    for (let i = 0; i < 40; i++) { const g = i < 22, q = g ? P(R.range(.93, .985), R.range(.6, .9)) : P(R.range(.70, .80), R.range(.9, .99)), r = R.range(7, 15); p.shape(c => c.arc(q[0], q[1], r, 0, TAU), { lw: 2, fill: '#f0e8d8', glow: 'rgba(255,220,180,.14)' }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; p.line(c => { c.moveTo(q[0] + Math.cos(a) * r * .35, q[1] + Math.sin(a) * r * .35); c.lineTo(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r); }, { lw: 1.3, fine: true }); } p.dot(q[0], q[1], r * .3, { col: '#3a2a3c' }); }
    // 目のまわりのしわ
    for (let i = 1; i < 6; i++) p.line(c => c.ellipse(WH.eye[0], WH.eye[1], 60 + i * 15, 38 + i * 11, 0, .2, 2.9), { lw: 2.4, fine: i % 2 === 0, li: .7, col: 'rgba(16,18,50,.5)' });
  };
  B.wFluke = function (p) {
    const half = s => { p.shape(c => { c.moveTo(30, 0); c.bezierCurveTo(-60, s * 20, -190, s * 80, -300, s * 230); c.bezierCurveTo(-330, s * 276, -372, s * 300, -400, s * 296); c.bezierCurveTo(-352, s * 210, -330, s * 90, -250, s * 14); c.quadraticCurveTo(-150, s * -10, 30, 0); }, { lw: 5, fill: p.grad(0, 0, -400, s * 290, [['#1c2456'], ['#4a4a90'], ['#c0b0d0']]), glow: p.grad(0, 0, -400, s * 290, [['rgba(30,40,130,.1)'], ['rgba(150,150,255,.35)']]) }); p.engrave((u, w) => { const a = [U.lerp(0, -390, u), s * (U.lerp(4, 285, Math.pow(u, 1.5)))], b = [U.lerp(0, -330, u), s * U.lerp(0, 40, u)]; return [U.lerp(a[0], b[0], w), U.lerp(a[1], b[1], w)]; }, (u, w) => .3 + .5 * (1 - w), 16, { w: 3, seg: 26 }); for (let i = 0; i < 7; i++) p.lamp(-90 - i * 44, s * (28 + i * i * 5), 5, '#dfe8ff', { halo: 4 }); };
    half(-1); half(1); p.shape(c => { c.moveTo(170, -34); c.quadraticCurveTo(20, -26, -40, 0); c.quadraticCurveTo(20, 26, 170, 34); c.closePath(); }, { lw: 0, fill: '#1c2456' });
  };
  B.wFlip = function (p) {
    const top = U.spline([[40, -110], [-180, -96], [-460, 0], [-720, 150], [-880, 260]], 16), bot = U.spline([[-880, 260], [-700, 262], [-430, 190], [-160, 128], [60, 120]], 16);
    p.shape(c => { p.poly(top)(c); bot.forEach((q, i) => c.lineTo(q[0], q[1] + 9 * Math.sin(i * .9) * (1 - i / bot.length))); c.bezierCurveTo(150, 90, 130, -90, 40, -110); c.closePath(); }, { lw: 5, fill: p.grad(0, -110, -300, 260, [['#1c2456'], ['#48488c'], ['#d8c8d8']]), glow: p.grad(0, -110, -880, 260, [['rgba(30,40,130,.08)'], ['rgba(150,150,255,.3)']]) });
    p.engrave((u, w) => { const a = top[Math.floor(u * (top.length - 1))], b = bot[Math.floor((1 - u) * (bot.length - 1))]; return [U.lerp(a[0], b[0], w), U.lerp(a[1], b[1], w)]; }, (u, w) => .2 + .7 * Math.pow(1 - w, 1.6), 20, { w: 3.6, seg: 40 });
    for (let i = 0; i < 9; i++) { const a = top[Math.floor((i + 1) / 10 * (top.length - 1))]; p.lamp(a[0] + 10, a[1] + 38 - i * 2, 6.4 - i * .3, i % 3 ? '#dfe8ff' : '#ffe0b0', { halo: 4 }); p.shape(c => c.arc(a[0], a[1] + 4, 12 - i * .6, 0, TAU), { lw: 2.4, fill: '#3c4684' }); }
  };
  const wEye = open => p => {
    if (!open) { p.shape(c => c.ellipse(0, 0, 58, 36, 0, 0, TAU), { lw: 4, fill: '#2a2f66' }); p.line(c => { c.moveTo(-58, 2); c.quadraticCurveTo(0, 36, 58, 0); }, { lw: 6, col: '#0a0c26' }); for (let i = 1; i < 4; i++) p.line(c => { c.moveTo(-54, -4 - i * 6); c.quadraticCurveTo(0, 20 - i * 13, 54, -6 - i * 6); }, { lw: 2, fine: true, col: 'rgba(200,210,255,.4)' }); return; }
    p.shape(c => c.ellipse(0, 0, 60, 44, 0, 0, TAU), { lw: 5, fill: '#0a0c26' });
    p.shape(c => c.ellipse(0, 0, 45, 40, 0, 0, TAU), { lw: 3, fill: p.rad(0, 0, 45, [['#1a0c20', .3], ['#ff9a4c', .5], ['#ffd890', .72], ['#6a3060']]), glow: p.rad(0, 0, 45, [['rgba(0,0,0,1)', .32], ['rgba(255,150,70,.95)', .5], ['rgba(255,220,150,.9)', .72], ['rgba(90,40,120,.4)']]) });
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.line(c => { c.moveTo(Math.cos(a) * 19, Math.sin(a) * 17); c.lineTo(Math.cos(a) * 41, Math.sin(a) * 36); }, { lw: 1.6, fine: true, col: 'rgba(90,30,40,.5)' }); }
    p.shape(c => c.ellipse(0, 0, 18, 17, 0, 0, TAU), { lw: 0, fill: '#08040f' }); p.dot(-13, -14, 8, { col: '#fff', glow: '#fff' }); p.dot(10, 11, 3.4, { col: 'rgba(255,240,220,.9)', glow: 'rgba(255,240,220,.9)' });
    p.line(c => { c.moveTo(-64, -4); c.quadraticCurveTo(0, -58, 64, -6); }, { lw: 7, col: '#1c2456' });
  };
  B.wEye0 = wEye(false); B.wEye1 = wEye(true);

  /* ==================== フクロウナギ ==================== */
  B.gUp = function (p) { // 頭と上あご、細い尾
    const tail = U.spline([[-10, 6], [-90, 0], [-190, 26], [-290, -14], [-380, 20], [-430, 6]], 10);
    p.taper(tail, 58, t => 58 * Math.pow(1 - t, 1.25) + 2.4, { lw: 2.2, fill: p.grad(0, -30, 0, 34, [['#3a1c48'], ['#8a4a80'], ['#28123a']]), glow: 'rgba(160,60,140,.14)' });
    p.engrave((u, w) => { const q = tail[Math.floor(u * (tail.length - 1))], r = 27 * Math.pow(1 - u, 1.25); return [q[0], q[1] + (w * 2 - 1) * r]; }, (u, w) => .7 * (1 - w), 7, { w: 1.6, seg: 40 });
    for (const s of [0, 1]) p.lamp(tail[tail.length - 1][0] - s * 9, tail[tail.length - 1][1] + s * 5, 6 - s * 2, '#ff9ad0', { halo: 4 });
    p.shape(c => { c.moveTo(-34, 26); c.bezierCurveTo(-40, -22, 10, -46, 62, -44); c.bezierCurveTo(120, -40, 168, -14, 186, 10); c.quadraticCurveTo(120, 4, 60, 14); c.quadraticCurveTo(10, 20, -34, 26); }, { lw: 2.6, fill: p.grad(0, -46, 0, 26, [['#2c1440'], ['#7a3c78'], ['#c07aa8']]), glow: 'rgba(180,70,150,.2)' });
    p.engrave((u, w) => [U.lerp(-28, 170, u), U.lerp(-36, 12, w) + 10 * Math.pow(u, 2) - 2], (u, w) => .8 * (1 - w), 9, { w: 1.7, seg: 18 });
    for (let i = 0; i < 12; i++) { const x = 66 + i * 10, y = 13 - i * .4; p.shape(c => { c.moveTo(x - 3, y - 2); c.lineTo(x, y + 7); c.lineTo(x + 3, y - 2); }, { lw: .9, fill: '#fff4e8', glow: 'rgba(255,230,240,.3)' }); }
    p.shape(c => c.arc(140, -16, 11, 0, TAU), { lw: 2, fill: p.rad(138, -18, 12, [['#fff'], ['#ffd0ea'], ['#c04a90']]), glow: 'rgba(255,170,220,.8)' }); p.dot(142, -15, 4.8, { col: '#1c0820', li: .8 });
  };
  B.gLow = function (p) { // 下あごと袋
    p.shape(c => { c.moveTo(-34, -4); c.bezierCurveTo(-30, 90, 40, 168, 110, 150); c.bezierCurveTo(168, 132, 190, 60, 188, 0); c.quadraticCurveTo(90, 22, -34, -4); }, { lw: 2.6, cover: .66, fill: p.rad(80, 50, 130, [['rgba(255,190,220,.30)'], ['rgba(170,80,140,.5)'], ['rgba(60,20,70,.82)']]), glow: p.rad(80, 60, 120, [['rgba(255,120,190,.22)'], ['rgba(120,30,100,.06)']]) });
    p.engrave((u, w) => { const a = U.lerp(-28, 184, w); return [a + (76 - a) * .34 * u, U.lerp(0, 146 * Math.sqrt(Math.max(0, 1 - Math.pow((a - 80) / 116, 2))), u)]; }, (u, w) => .25 + .55 * Math.abs(w - .5), 15, { w: 1.5, seg: 16 });
    p.taper(U.spline([[-34, -4], [50, 14], [140, 10], [190, -4]], 8), 0, t => 7 + 3 * Math.sin(t * 3), { lw: 2, fill: '#a85a94', glow: 'rgba(220,100,180,.3)' });
    for (let i = 0; i < 14; i++) { const x = 56 + i * 9.6; p.shape(c => { c.moveTo(x - 3, 10); c.lineTo(x, 0); c.lineTo(x + 3, 10); }, { lw: .9, fill: '#fff4e8' }); }
  };

  /* ==================== 沈んだ客船 ==================== */
  B.ship = function (p) {
    const R = p.rng;
    // 帆柱と張り線
    for (const x of [-520, 500]) { p.taper([[x, -60], [x + 6, -230], [x - 4, -410]], 12, 5, { lw: 2.2, fill: '#5a5068' }); p.taper([[x - 40, -330], [x + 44, -336]], 6, 6, { lw: 1.6, fill: '#5a5068' }); }
    for (const q of [[-524, -408, -730, 0], [-524, -408, -340, -200], [496, -408, 742, -10], [496, -408, 300, -200], [-524, -408, 496, -408]]) p.line(c => { c.moveTo(q[0], q[1]); c.quadraticCurveTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + 26, q[2], q[3]); }, { lw: 1.8, li: .7, col: 'rgba(150,140,170,.7)' });
    // 煙突
    for (let i = 0; i < 3; i++) { const x = -190 + i * 150; p.shape(c => { c.moveTo(x - 36, -210); c.lineTo(x - 50, -372); c.lineTo(x + 22, -376); c.lineTo(x + 36, -210); c.closePath(); }, { lw: 3, fill: p.grad(x - 50, 0, x + 36, 0, [['#7a2c30'], ['#e08a5c'], ['#5a2430']]), glow: 'rgba(120,50,30,.10)' }); p.shape(c => { c.moveTo(x - 47, -336); c.lineTo(x - 50, -374); c.lineTo(x + 22, -378); c.lineTo(x + 25, -340); c.closePath(); }, { lw: 2.4, fill: '#28222e' }); p.engrave((u, w) => [x - 44 + w * 72 - u * 8, U.lerp(-216, -330, u)], (u, w) => .3 + .6 * Math.abs(w - .4), 9, { w: 2, seg: 8 }); }
    // 上部構造
    const deck = (x0, x1, y0, y1, c0) => { p.shape(c => c.rect(x0, y0, x1 - x0, y1 - y0), { lw: 2.8, fill: p.grad(0, y0, 0, y1, [[c0], ['#8a8094']]), glow: 'rgba(90,80,100,.10)' }); for (let y = y0 + 9; y < y1; y += 9) p.line(c => { c.moveTo(x0, y); c.lineTo(x1, y); }, { lw: 1.1, fine: true, li: .5, col: 'rgba(40,36,60,.3)' }); for (let x = x0 + 12; x < x1; x += 24) p.line(c => { c.moveTo(x, y0); c.lineTo(x, y0 - 13); }, { lw: 1.4, li: .7, col: '#6a6078' }); p.line(c => { c.moveTo(x0, y0 - 13); c.lineTo(x1, y0 - 13); }, { lw: 1.8, li: .8, col: '#6a6078' }); };
    deck(-300, 170, -216, -150, '#efe6dc'); deck(-470, 372, -150, -74, '#f4ece0'); deck(-620, 530, -74, 0, '#efe6dc');
    // 船体
    p.shape(c => { c.moveTo(-742, -16); c.quadraticCurveTo(0, 26, 748, -30); c.quadraticCurveTo(712, 60, 690, 200); c.lineTo(-560, 206); c.quadraticCurveTo(-700, 190, -742, -16); }, { lw: 4, fill: p.grad(0, -20, 0, 206, [['#30304e'], ['#262440', .52], ['#8a3c34', .56], ['#4c2430']]), glow: 'rgba(60,50,90,.10)' });
    p.engrave((u, w) => [U.lerp(-726 + w * 130, 736 - w * 48, u), U.lerp(-6, 200, w) + 24 * Math.sin(u * Math.PI) * (1 - w)], (u, w) => .3 + .4 * w, 18, { w: 2, seg: 40 });
    for (let i = 0; i < 60; i++) { const x = R.range(-660, 680), y = R.range(70, 190); p.line(c => { c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + 18, x - 2, y + R.range(20, 60)); }, { lw: 2.6, fine: true, li: .6, col: 'rgba(200,110,70,.35)' }); }
    // 裂け目
    p.shape(c => { c.moveTo(250, -4); c.lineTo(276, 44); c.lineTo(244, 88); c.lineTo(290, 140); c.lineTo(262, 206); c.lineTo(330, 206); c.lineTo(322, 130); c.lineTo(296, 84); c.lineTo(318, 40); c.lineTo(292, -8); c.closePath(); }, { lw: 3, fill: '#07060f' });
    for (const q of YZ.SHIP_PORTS) p.shape(c => c.arc(q[0], q[1], 17, 0, TAU), { lw: 1.6, fill: '#14122a' });
  };

  /* ==================== 石になったもの ==================== */
  B.flower = function (p) { // 石の花：ウニのなかまの化石。五枚の花びらの先（290）に、紋の灯がはまる
    const R = p.rng, rim = a => 344 + 9 * Math.cos(a * 5) + 5 * Math.sin(a * 13 + 1) + 4 * Math.sin(a * 29), P = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    const ring = k => c => { for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, q = P(rim(a) * k, a); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.closePath(); };
    p.shape(ring(1), { lw: 4.4, cover: .9, fill: p.rad(-70, -90, 450, [['#fff3dc'], ['#ecca9c', .42], ['#b98660', .78], ['#6a4234']]), glow: p.rad(0, 0, 350, [['rgba(255,190,120,.34)'], ['rgba(190,100,60,.14)', .5], ['rgba(110,60,40,.10)']]), glowLine: 'rgba(255,214,150,.7)' });
    p.engrave((u, v) => P(58 + u * (rim(v * TAU) * .95 - 60), v * TAU), (u, v) => .14 + .46 * U.sat(.5 - .5 * Math.cos(v * TAU - 2.4)) + .34 * u * u, 168, { w: 1.7, seg: 14, li: .72 });
    p.line(ring(.952), { lw: 2, li: .7, col: 'rgba(90,50,38,.6)', glow: 'rgba(255,210,150,.35)' });
    // 花びらのあいだの いぼ
    for (let i = 0; i < 5; i++) for (let k = 0; k < 34; k++) { const r = 96 + 224 * Math.sqrt(R()), a = (i + .5) * TAU / 5 + (R() - .5) * .62 * (r / 330), q = P(r, a), z = R.range(2.6, 6.4); p.shape(c => c.arc(q[0], q[1], z, 0, TAU), { lw: 1.3, li: .75, fill: '#f4dcb8', glow: 'rgba(255,214,160,.22)' }); p.dot(q[0] - z * .2, q[1] - z * .2, z * .34, { fine: true, col: '#8a5a44', glow: 'rgba(255,240,210,.5)' }); }
    // 五枚の花びら
    const hw = t => 52 * Math.pow(Math.sin(Math.PI * Math.pow(t, .74)), .82), X = t => 46 + t * 212;
    for (let i = 0; i < 5; i++) p.at(0, 0, i * TAU / 5, 1, () => {
      const petal = k => c => { c.moveTo(X(0), 0); for (let j = 1; j < 30; j++) c.lineTo(X(j / 30), -hw(j / 30) * k); c.lineTo(X(1), 0); for (let j = 29; j > 0; j--) c.lineTo(X(j / 30), hw(j / 30) * k); c.closePath(); };
      p.shape(petal(1), { lw: 3.4, fill: p.grad(46, 0, 258, 0, [['#fff0d2'], ['#f6ae90', .45], ['#c65a68']]), glow: p.grad(46, 0, 258, 0, [['rgba(255,226,170,.62)'], ['rgba(255,130,110,.44)'], ['rgba(214,70,100,.30)']]), glowLine: 'rgba(255,214,170,.9)' });
      p.shape(petal(.56), { lw: 2, li: .8, fill: p.grad(46, 0, 258, 0, [['#fff8e6'], ['#ffd2b0'], ['#e48a80']]), glow: 'rgba(255,190,150,.20)' });
      for (let j = 1; j < 24; j++) { const t = j / 24, x = X(t), h = hw(t); for (const s of [-1, 1]) { p.line(c => { c.moveTo(x - 3, s * h * .94); c.lineTo(x + 3, s * h * .60); }, { lw: 2, li: .8, col: 'rgba(120,48,56,.62)', glow: 'rgba(255,200,170,.4)' }); p.dot(x - 3, s * h * .90, 2.4, { col: '#6a2c34', glow: 'rgba(255,230,190,.8)' }); p.dot(x + 3, s * h * .63, 2, { col: '#6a2c34', glow: 'rgba(255,230,190,.7)' }); } }
      p.line(c => { c.moveTo(X(.03), 0); for (let j = 1; j < 30; j++) c.lineTo(X(j / 30), j % 2 ? 3 : -3); }, { lw: 1.6, li: .7, col: 'rgba(130,60,60,.6)', glow: 'rgba(255,220,180,.4)' });
      // 灯のはまる うけざら
      p.shape(c => c.arc(290, 0, 43, 0, TAU), { lw: 3.2, fill: p.rad(286, -6, 46, [['#3a2020'], ['#6e4438', .7], ['#e0b48c']]), glow: 'rgba(255,170,100,.16)', glowLine: 'rgba(255,214,150,.8)' });
      for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; p.dot(290 + Math.cos(a) * 36, Math.sin(a) * 36, 2, { col: '#f4d8b0', glow: 'rgba(255,230,180,.8)' }); }
    });
    // まんなかの星
    p.shape(c => { for (let i = 0; i <= 10; i++) { const q = P(i % 2 ? 25 : 48, i * TAU / 10); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.closePath(); }, { lw: 3, fill: p.rad(-6, -8, 48, [['#fffbe8'], ['#ffd89a'], ['#c07a54']]), glow: 'rgba(255,214,150,.6)', glowLine: 'rgba(255,240,200,1)' });
    for (let i = 0; i < 5; i++) { const q = P(27, i * TAU / 5); p.dot(q[0], q[1], 4, { col: '#6a3230', glow: '#fff0cc' }); } p.lamp(0, 0, 10, '#ffe6ac', { a: .8, halo: 3 });
    for (const q of [[2.05, 344, 2.3, 190], [-2.5, 346, -2.2, 236], [.42, 345, .22, 262], [-1.0, 345, -1.22, 214]]) { const a = P(q[1], q[0]), b = P(q[3], q[2]), pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push([U.lerp(a[0], b[0], t) + R.range(-9, 9) * (t > 0 ? 1 : 0), U.lerp(a[1], b[1], t) + R.range(-9, 9) * (t > 0 ? 1 : 0)]); } p.taper(pts, 6, .8, { lw: 1, fill: '#3a201c', li: .8 }); }
  };
  B.arrow = function (p) { // 石の矢：まっすぐな貝の化石。口（0）から先（716）まで、房のまんなかが一直線にならぶ
    const L = 716, R = p.rng, hw = x => U.lerp(86, 6, Math.pow(U.sat(x / L), .94)) + 1.6 * Math.sin(x * .055);
    const cone = k => c => { c.moveTo(0, -hw(0) * k); for (let i = 1; i <= 60; i++) c.lineTo(i / 60 * L, -hw(i / 60 * L) * k); for (let i = 60; i >= 0; i--) c.lineTo(i / 60 * L, hw(i / 60 * L) * k); c.closePath(); };
    p.shape(cone(1), { lw: 4.4, cover: .9, fill: p.grad(0, -86, 0, 86, [['#5e463e'], ['#dcc09a', .28], ['#fff4de', .44], ['#c4966e', .72], ['#4e342e']]), glow: 'rgba(130,80,46,.16)', glowLine: 'rgba(255,214,160,.7)' });
    const hue = [[255, 196, 140], [255, 232, 186], [214, 226, 236], [255, 172, 150], [236, 214, 255]]; let x = 30, k = 0;
    while (x < L - 26) {
      const w = U.lerp(48, 15, x / L), x1 = x + w, a = hw(x) * .84, b = hw(x1) * .84, h = hue[k % 5], c0 = h.join(','), y0 = x, by = w * .66;
      p.shape(c => { c.moveTo(y0, -a); c.quadraticCurveTo(y0 + by, 0, y0, a); c.lineTo(x1, b); c.quadraticCurveTo(x1 + by, 0, x1, -b); c.closePath(); }, { lw: 2.6, fill: p.rad(y0 + w * .9, -a * .24, a * 1.15 + 8, [['rgba(255,252,244,.96)'], ['rgba(' + c0 + ',.9)', .5], ['rgba(' + h.map(v => Math.round(v * .42)).join(',') + ',.96)']]), glow: p.rad(y0 + w * .9, 0, a * 1.1 + 8, [['rgba(' + c0 + ',.60)'], ['rgba(' + c0 + ',.18)', .55], ['rgba(' + c0 + ',.04)']]), glowLine: 'rgba(' + c0 + ',.9)' });
      for (let i = 1; i < 4; i++) p.line(c => { const X = y0 + w * i / 4, d = U.lerp(a, b, i / 4); c.moveTo(X, -d); c.quadraticCurveTo(X + by, 0, X, d); }, { lw: 1.3, fine: true, li: .55, col: 'rgba(110,60,50,.28)' });
      x = x1; k++;
    }
    // 房をつらぬく一本の管
    const tube = []; for (let i = 0; i <= 90; i++) tube.push([26 + i / 90 * (L - 40), 0]); p.taper(tube, 13, t => U.lerp(13, 3, t) * (1 + .26 * Math.sin(t * 92)), { lw: 2, fill: '#fff6e0', glow: 'rgba(255,240,200,.85)' });
    p.engrave((u, v) => { const X = u * L; return [X, (v * 2 - 1) * hw(X) * .985]; }, (u, v) => .16 + .74 * Math.pow(Math.abs(v - .42) * 1.75, 1.5), 20, { w: 2, seg: 44, li: .85 });
    for (let i = 0; i < 26; i++) { const X = R.range(20, L - 60), v = R.range(-.96, .96), l = R.range(10, 34); p.line(c => { c.moveTo(X, v * hw(X)); c.lineTo(X + l, v * hw(X + l)); }, { lw: 1.4, fine: true, li: .6, col: 'rgba(70,40,34,.4)' }); }
    // 口
    p.shape(c => c.ellipse(0, 0, 30, 88, 0, 0, TAU), { lw: 4.4, fill: p.rad(6, 0, 86, [['#120a12'], ['#34201e', .62], ['#a87c60']]), glow: p.rad(0, 0, 70, [['rgba(255,190,110,.34)'], ['rgba(0,0,0,0)']]), glowLine: 'rgba(255,226,176,.95)' });
    p.line(c => c.ellipse(4, 0, 19, 66, 0, 0, TAU), { lw: 2, li: .7, col: 'rgba(230,190,150,.5)', glow: 'rgba(255,220,170,.4)' });
    for (const q of [[214, -1, 26], [470, 1, 20], [596, -1, 12]]) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([q[0] + i * 7 + R.range(-5, 5), q[1] * (hw(q[0]) - i / 6 * q[2] * 2.2)]); p.taper(pts, 5, .8, { lw: 1, fill: '#34201c', li: .8 }); }
  };

  /* ==================== 刷る ==================== */
  YZ.printBig = function () {
    const A = new YZ.Atlas(4096, 3072, 1);
    A.usePacker();
    const add = (k, w, h, ax, ay, ss) => A.add(k, w, h, ax, ay, 311 + k.length * 7, p => B[k](p), ss);
    add('wBody', 3720, 1010, 1775 / 3720, 530 / 1010, .86);
    add('nShell', 1250, 1130, .516, .5, 1.08); add('ship', 1560, 660, .5, .655, 1.06); add('tBody', 1060, 640, .5, .8, 1.2);
    add('rHead0', 480, 660, .7, .53, 1.12); add('rHead1', 480, 660, .7, .53, 1.12); add('nHead1', 470, 560, .72, .5, 1.05); add('wFluke', 600, 640, .7, .5, .86);
    add('nHead0', 210, 380, .4, .5, 1.05); add('wFlip', 1040, 420, .86, .3, .82); add('rStrip', 512, 220, 0, 0, 1.3);
    add('tHead0', 410, 214, .25, .62, 1.2); add('tHead1', 410, 214, .25, .62, 1.2); add('tFlipF', 520, 210, .87, .46, 1.2); add('gLow', 240, 190, .16, .06, 1.3);
    add('wEye0', 180, 130, .5, .5, 1.5); add('wEye1', 180, 130, .5, .5, 1.5); add('tFlipB', 300, 140, .78, .46, 1.2); add('gUp', 660, 120, .7, .5, 1.3);
    add('flower', 744, 744, .5, .5, .92); add('arrow', 800, 196, 46 / 800, .5, 1.1);
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);
