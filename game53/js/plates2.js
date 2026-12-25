/* 夜光図譜 — 図版のつづき（二の海〜四の海の生きものと、くらげ・いか） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU, D = YZ.DRAW;

  /* ==================== 二の海 ==================== */
  D.kelp = function (p, v) {
    const pts = p.bez(6, 0, 46, v ? 18 : -16, 96, v ? 4 : 8, 18), W = t => 30 * Math.sin(Math.PI * Math.pow(U.clamp(t * .94 + .05, 0, 1), .62)) * (1 + .1 * Math.sin(t * 34)) + 1.5;
    p.taper(pts, 0, W, { lw: 1.1, fill: p.grad(0, 0, 98, 0, [['#7a8a1c'], ['#b8d63c'], ['#eaffa0']]), glow: p.grad(0, 0, 98, 0, [['rgba(120,170,20,.42)'], ['rgba(170,230,60,.3)'], ['rgba(40,60,0,.05)']]) });
    p.line(p.poly(pts), { lw: 1.2, col: 'rgba(60,80,0,.7)', glow: 'rgba(210,255,110,.4)' });
    for (let i = 2; i < 17; i++) { const q = pts[i], w = W(i / 18) * .42; for (const s of [-1, 1]) p.line(c => { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + 4, q[1] + s * w * .7, q[0] + 9, q[1] + s * w); }, { lw: .7, fine: true, col: 'rgba(60,80,0,.45)' }); }
    p.shape(c => c.ellipse(1, 0, 10.5, 8.6, 0, 0, TAU), { lw: 1.3, fill: p.rad(-2, -3, 12, [['#fbffd8'], ['#d2f060'], ['#6c8a18']]), glow: 'rgba(200,255,90,.75)' });
    p.lamp(0, 0, 4, '#e8ff9a', { halo: 5 });
  };

  D.comb = function (p, v) {
    const rx = 29, ry = 47;
    for (const s of [-1, 1]) { const t = p.bez(s * 14, 14, s * 34, 44, s * (20 + v * 8), 62, 14); p.line(p.poly(t), { lw: 1, col: 'rgba(180,240,255,.8)', glow: 'rgba(120,220,255,.35)' }); for (let i = 3; i < 14; i++) p.line(c => { c.moveTo(t[i][0], t[i][1]); c.lineTo(t[i][0] + s * 8, t[i][1] + 5); }, { lw: .6, fine: true, col: 'rgba(180,240,255,.5)' }); }
    p.shape(c => { c.moveTo(0, -ry); c.bezierCurveTo(rx * 1.25, -ry, rx * 1.3, 20, rx * .62, 40); c.quadraticCurveTo(0, 53, -rx * .62, 40); c.bezierCurveTo(-rx * 1.3, 20, -rx * 1.25, -ry, 0, -ry); }, { lw: 1.4, cover: .72, fill: p.rad(-8, -16, 62, [['rgba(220,250,255,.62)'], ['rgba(90,190,220,.42)'], ['rgba(30,90,150,.5)']]), glow: 'rgba(40,130,170,.22)' });
    p.shape(c => { c.moveTo(-6, -14); c.quadraticCurveTo(0, -24, 6, -14); c.quadraticCurveTo(9, 16, 4, 40); c.lineTo(-4, 40); c.quadraticCurveTo(-9, 16, -6, -14); }, { lw: .8, li: .6, cover: .3, fill: 'rgba(255,220,240,.4)', glow: 'rgba(255,160,220,.2)' });
    const hues = ['255,90,120', '255,190,80', '190,255,110', '90,255,210', '100,180,255', '190,120,255'];
    for (const k of [-.92, -.55, -.18, .18, .55, .92]) for (let i = 0; i < 20; i++) {
      const t = i / 19, y = U.lerp(-ry * .86, ry * .72, t), w = rx * 1.08 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 2) / (ry * 1.06), 2))) * k, h = hues[(i + v * 2) % 6];
      p.line(c => { c.moveTo(w - 2.6, y - .6); c.quadraticCurveTo(w, y + 1, w + 2.6, y - .6); }, { lw: 1.5, fine: i % 2 === 1, li: .95, col: 'rgba(' + h + ',.95)', glow: 'rgba(' + h + ',.8)' });
    }
    p.lamp(0, -ry + 5, 3, '#dffcff', { halo: 4 });
  };

  D.nocti = function (p, v) {
    const R = p.rng, n = [1, 2, 3][v];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + v, d = n > 1 ? 9 : 0, x = Math.cos(a) * d, y = Math.sin(a) * d, r = n > 1 ? 5.4 : 8.4;
      p.shape(c => c.arc(x, y, r, 0, TAU), { lw: .9, li: .75, cover: .5, fill: p.rad(x - 2, y - 2, r, [['rgba(235,250,255,.95)'], ['rgba(80,170,255,.8)'], ['rgba(20,60,190,.7)']]), glow: p.rad(x, y, r, [['#fff'], ['rgba(70,170,255,.95)'], ['rgba(10,60,220,.35)']]) });
      for (let k = 0; k < 5; k++) { const b = k / 5 * TAU + R(); p.line(c => { c.moveTo(x, y); c.lineTo(x + Math.cos(b) * r * .8, y + Math.sin(b) * r * .8); }, { lw: .5, fine: true, col: 'rgba(255,255,255,.4)' }); }
      p.line(c => { c.moveTo(x + r, y); c.quadraticCurveTo(x + r + 5, y + 2, x + r + 6, y + 7); }, { lw: .7, li: .6, col: 'rgba(140,200,255,.7)' });
      p.halo(x, y, r * 2.8, 'rgba(50,140,255,1)', .5);
    }
  };

  D.basket = function (p, v) {
    const H = 232, bend = v ? 14 : -12, cx = t => bend * Math.sin(t * Math.PI * .8), W = t => U.lerp(9, 31, Math.pow(t, .62)) * (1 - .06 * Math.sin(t * 26));
    for (let i = -7; i <= 7; i++) p.line(c => { c.moveTo(i * .9, -14); c.quadraticCurveTo(i * 2.2, -2, i * 3.2 + p.rng.range(-2, 2), 9); }, { lw: .8, li: .75, col: 'rgba(230,245,255,.8)', glow: 'rgba(160,210,240,.25)' });
    const L = [], R = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = -10 - t * H; L.push([cx(t) - W(t), y]); R.push([cx(t) + W(t), y]); }
    p.shape(c => { p.poly(L)(c); for (let i = 30; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); }, { lw: 1.4, cover: .7, fill: p.grad(-30, 0, 30, 0, [['rgba(120,170,200,.5)'], ['rgba(225,245,255,.42)'], ['rgba(120,170,200,.5)']]), glow: p.grad(0, 0, 0, -H, [['rgba(60,120,160,.10)'], ['rgba(140,210,240,.32)']]) });
    const at = (u, t) => [cx(t) + (u * 2 - 1) * W(t) * Math.cos((u - .5) * .5), -10 - t * H];
    // 中の二匹の海老
    for (const s of [-1, 1]) p.at(cx(.55) + s * 7, -10 - .52 * H + s * 14, s * .4, .9, () => { p.shape(c => { c.moveTo(-9, 0); c.quadraticCurveTo(-4, -8, 6, -4); c.quadraticCurveTo(11, 0, 5, 3); c.quadraticCurveTo(-3, 5, -9, 0); }, { lw: .9, fill: '#ff9a8a', glow: 'rgba(255,130,110,.75)' }); p.line(c => { c.moveTo(6, -3); c.quadraticCurveTo(15, -9, 20, -5); }, { lw: .6, col: '#ffb8a8' }); });
    for (let i = 0; i < 9; i++) p.line(c => { for (let k = 0; k <= 20; k++) { const q = at(i / 8, k / 20); c[k ? 'lineTo' : 'moveTo'](q[0], q[1]); } }, { lw: .9, li: .8, fine: i % 2 === 1, col: 'rgba(240,250,255,.9)', glow: 'rgba(170,225,255,.42)' });
    for (let k = 1; k < 26; k++) p.line(c => { const t = k / 26; for (let i = 0; i <= 8; i++) { const q = at(i / 8, t); c[i ? 'lineTo' : 'moveTo'](q[0], q[1] + 2.6 * Math.sin(i / 8 * Math.PI)); } }, { lw: .8, li: .7, fine: k % 2 === 0, col: 'rgba(240,250,255,.8)', glow: 'rgba(170,225,255,.34)' });
    for (const s of [0, 1]) for (let k = -6; k < 26; k += 3) p.line(c => { let on = false; for (let i = 0; i <= 8; i++) { const t = (k + i * 1.1) / 26, u = s ? i / 8 : 1 - i / 8; if (t < 0 || t > 1) { on = false; continue; } const q = at(u, t); c[on ? 'lineTo' : 'moveTo'](q[0], q[1]); on = true; } }, { lw: 1.3, li: .6, col: 'rgba(250,255,255,.75)', glow: 'rgba(200,240,255,.3)' });
    p.shape(c => c.ellipse(cx(1), -10 - H, W(1), 8, 0, 0, TAU), { lw: 1.3, fill: 'rgba(210,235,250,.8)', glow: 'rgba(210,240,255,.75)' });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.dot(cx(1) + Math.cos(a) * W(1) * .55, -10 - H + Math.sin(a) * 4, 1.5, { fine: true, col: 'rgba(60,100,130,.8)' }); }
    p.lamp(cx(.6), -10 - .6 * H, 4.6, '#eaf8ff', { halo: 6, a: .8 });
  };

  D.ascid = function (p, v) {
    const f = v ? 1 : -1;
    p.taper(p.bez(0, 8, -f * 9, -34, 0, -72, 14), 11, 8, { fill: p.grad(-6, 0, 6, 0, [['#a8527a'], ['#ffd0e4'], ['#a8527a']]), glow: 'rgba(200,90,140,.18)' });
    for (let i = 1; i < 9; i++) p.line(c => { c.moveTo(-5, -i * 8); c.quadraticCurveTo(0, -i * 8 + 3, 5, -i * 8); }, { lw: .6, fine: true });
    // 奥の口の中
    p.shape(c => { c.moveTo(-f * 26, -84); c.bezierCurveTo(-f * 20, -128, f * 26, -142, f * 44, -120); c.bezierCurveTo(f * 34, -104, f * 34, -92, f * 46, -76); c.bezierCurveTo(f * 26, -60, -f * 18, -58, -f * 26, -84); }, { lw: 1.5, fill: p.rad(f * 10, -98, 46, [['#fff4ec'], ['#ff9cc4', .5], ['#a03a70']]), glow: p.rad(f * 12, -98, 44, [['rgba(255,230,240,.95)'], ['rgba(255,130,180,.5)'], ['rgba(120,20,70,.1)']]) });
    p.engrave((u, w) => { const a = U.lerp(-.7, .8, w); return [f * U.lerp(-20, 34, u), -98 + Math.sin(a) * U.lerp(18, 26, u)]; }, u => .3 + .5 * (1 - u), 7, { w: .9, seg: 10, col: 'rgba(140,30,80,.4)' });
    // 上くちびる・下くちびる
    p.taper(U.spline([[-f * 27, -86], [-f * 20, -116], [f * 2, -134], [f * 26, -135], [f * 47, -121]], 6), 0, t => 7 + 8 * Math.sin(t * Math.PI), { lw: 1.4, fill: p.grad(0, -140, 0, -90, [['#fff'], ['#ffbfdc']]), glow: 'rgba(255,180,215,.4)' });
    p.taper(U.spline([[-f * 27, -82], [-f * 12, -64], [f * 12, -58], [f * 34, -64], [f * 48, -75]], 6), 0, t => 7 + 7 * Math.sin(t * Math.PI), { lw: 1.4, fill: p.grad(0, -84, 0, -54, [['#ffd6e8'], ['#e88ab4']]), glow: 'rgba(255,170,210,.35)' });
    for (let i = 0; i < 6; i++) { const t = i / 5; p.dot(f * U.lerp(-10, 38, t), U.lerp(-126, -124, t) - 5 * Math.sin(t * 3.1), 1.6, { fine: true, col: 'rgba(200,80,130,.6)', glow: 'rgba(255,200,230,.7)' }); }
    p.lamp(-f * 2, -96, 5, '#ffe4f0', { halo: 5 });
  };

  /* ==================== 三の海 ==================== */
  D.salp = function (p, v) {
    p.shape(c => { c.moveTo(-30, -9); c.bezierCurveTo(-22, -22, 20, -23, 31, -10); c.quadraticCurveTo(26, 0, 31, 11); c.bezierCurveTo(20, 23, -22, 21, -30, 9); c.quadraticCurveTo(-25, 0, -30, -9); }, { lw: 1.2, cover: .6, fill: p.grad(0, -22, 0, 22, [['rgba(220,240,255,.55)'], ['rgba(120,170,220,.28)'], ['rgba(200,220,255,.5)']]), glow: 'rgba(90,120,190,.18)' });
    for (let i = 0; i < 6; i++) { const x = -20 + i * 8.4, h = 17.5 - Math.abs(i - 2.5) * 1.1; p.line(c => { c.moveTo(x - 2, -h); c.quadraticCurveTo(x + 7, 0, x - 2, h); }, { lw: 1.5, li: .75, col: 'rgba(235,245,255,.85)', glow: 'rgba(180,200,255,.45)' }); }
    p.shape(c => c.ellipse(-19, 7, 7.4, 6, .4, 0, TAU), { lw: 1, fill: p.rad(-20, 6, 8, [['#fff0c8'], ['#ff9a44'], ['#c8441c']]), glow: p.rad(-19, 7, 8, [['#fff'], ['rgba(255,140,50,.95)'], ['rgba(200,50,10,.5)']]) });
    p.halo(-19, 7, 24, 'rgba(255,130,50,1)', .55); p.line(c => { c.moveTo(-12, 5); c.quadraticCurveTo(8, 10, 24, -6); }, { lw: 1, fine: true, col: 'rgba(255,190,140,.8)', glow: 'rgba(255,170,100,.4)' });
    p.lamp(-19, 7, 3, '#ffd8a0', { halo: 4 });
  };

  D.port = function (p) {
    p.shape(c => c.arc(0, 0, 18, 0, TAU), { lw: 1.5, fill: p.grad(0, -18, 0, 18, [['#d8b070'], ['#6a4420']]), glow: 'rgba(90,60,20,.3)' });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39; p.dot(Math.cos(a) * 15, Math.sin(a) * 15, 1.5, { col: '#fff0c8', li: .9 }); }
    p.shape(c => c.arc(0, 0, 12, 0, TAU), { lw: 1.2, fill: p.rad(-3, -3, 15, [['#fffef0'], ['#ffdf90'], ['#f0a040']]), glow: p.rad(0, 0, 12, [['#fff'], ['rgba(255,215,130,.95)'], ['rgba(255,170,60,.6)']]) });
    p.line(c => { c.moveTo(-8, 5); c.quadraticCurveTo(-10, -5, -2, -9.5); }, { lw: 1.4, fine: true, col: 'rgba(255,255,255,.8)' });
    if (p.m === 0) { const c = p.c, g = c.createRadialGradient(0, 0, 0, 0, 0, 7); g.addColorStop(0, 'rgba(0,0,255,.8)'); g.addColorStop(1, 'rgba(0,0,255,0)'); p.lighter(() => { c.fillStyle = g; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); }); }
  };

  D.gorgon = function (p, v) {
    const R = p.rng, segs = [], tips = [];
    const grow = (x, y, a, len, w, d, curl) => {
      const n = 7, pts = [[x, y]]; let b = a; for (let i = 0; i < n; i++) { b += curl * (d === 0 ? .52 : .07); x += Math.sin(b) * len / n; y -= Math.cos(b) * len / n; pts.push([x, y]); }
      segs.push({ pts, w0: w, w1: w * .74, d }); if (d === 0) { tips.push([x, y]); return; }
      const s = R.range(.36, .56); grow(x, y, b - s, len * R.range(.72, .84), w * .7, d - 1, -1); grow(x, y, b + s, len * R.range(.72, .84), w * .7, d - 1, 1);
    };
    const cy = -72; for (let i = 0; i < 5; i++) { const a = U.lerp(-1.75, 1.75, i / 4) + (v - .5) * .12; grow(Math.sin(a) * 9, cy - Math.cos(a) * 9, a, 36, 9.5, 3, 0); }
    p.taper([[0, 8], [-3, -30], [0, cy + 4]], 13, 10, { fill: '#7a2a5c', lw: 1.2 });
    segs.sort((a, b) => a.d - b.d); const col = ['#ffd0e8', '#ff9cd0', '#e8589c', '#a83478'];
    for (const s of segs) { if (s.d === 0) p.line(p.poly(s.pts), { lw: Math.max(1.3, s.w0 * .8), li: .9, col: col[0], glow: 'rgba(255,140,200,.55)' }); else p.taper(s.pts, s.w0, s.w1, { lw: 1.05, fill: col[s.d], glow: ['', 'rgba(255,110,180,.42)', 'rgba(230,70,150,.3)', 'rgba(160,40,110,.22)'][s.d] }); if (s.d > 0) for (let i = 1; i < 7; i++) p.dot(s.pts[i][0], s.pts[i][1], .8, { fine: true, col: 'rgba(255,235,245,.8)' }); }
    p.shape(c => { for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 13 + 2.4 * Math.cos(a * 5); c[i ? 'lineTo' : 'moveTo'](Math.cos(a - 1.57) * r, cy + Math.sin(a - 1.57) * r); } }, { lw: 1.3, fill: p.rad(0, cy, 15, [['#fff0f8'], ['#ff8ac4'], ['#9a2c6c']]), glow: 'rgba(255,130,200,.75)' });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; p.line(c => { c.moveTo(0, cy); c.lineTo(Math.cos(a) * 13, cy + Math.sin(a) * 13); }, { lw: 1, fine: true }); }
    tips.forEach((t, i) => { if (i % 2 === 0) p.lamp(t[0], t[1], 1.7, '#ffd8ee', { a: .6, halo: 3 }); }); p.lamp(0, cy, 4.4, '#ffe4f2', { halo: 5 });
  };

  D.atolla = function (p, v) {
    const n = 18;
    for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, x = t * 44, L = 34 + 16 * Math.cos(t * 2) + (i % 2) * 8; p.line(c => { c.moveTo(x, 12); c.bezierCurveTo(x * 1.16, 12 + L * .4, x * 1.02 + 6 * Math.sin(i * 2.1), 12 + L * .7, x * 1.1 + 8 * Math.sin(i * 1.3 + v), 12 + L); }, { lw: 1.6, li: .85, col: 'rgba(230,120,210,.85)', glow: 'rgba(200,90,255,.4)' }); }
    p.line(c => { c.moveTo(14, 14); c.bezierCurveTo(30, 40, 2, 58, 26, 88); }, { lw: 2.4, col: '#ff9ad8', glow: 'rgba(255,130,220,.6)' });
    p.shape(c => { c.moveTo(-50, 8); for (let i = 0; i < 16; i++) { const a = U.lerp(-50, 50, (i + .5) / 16), b = U.lerp(-50, 50, (i + 1) / 16); c.quadraticCurveTo(a, 25 - Math.abs(a) * .12, b, 8); } c.bezierCurveTo(48, -8, 38, -14, 30, -16); c.bezierCurveTo(26, -44, -26, -44, -30, -16); c.bezierCurveTo(-38, -14, -48, -8, -50, 8); }, { lw: 1.5, cover: .92, fill: p.rad(0, -14, 56, [['#ffc4ea'], ['#b0408c', .45], ['#4a1a6c']]), glow: p.rad(0, -4, 54, [['rgba(255,150,220,.55)'], ['rgba(150,60,220,.34)'], ['rgba(80,20,160,.12)']]) });
    p.shape(c => c.ellipse(0, -14, 31, 7, 0, 0, Math.PI), { lw: 1.2, cover: .1, fill: 'rgba(80,10,80,.3)' });
    p.engrave((u, w) => { const x = (w * 2 - 1); return [x * U.lerp(15, 30, u), U.lerp(-37 + x * x * 12, -16, u)]; }, (u, w) => .3 + .55 * Math.abs(w - .4), 12, { w: 1.1, seg: 8 });
    for (let i = 0; i < 16; i++) { const x = U.lerp(-47, 47, (i + .5) / 16); p.lamp(x, 7 + 5 * (1 - Math.pow(x / 47, 2)), 2.5, i % 2 ? '#b8a0ff' : '#ff9ae4', { a: .85, halo: 3.4 }); }
    p.lamp(0, -24, 4, '#ffd8f4', { halo: 5, a: .7 });
  };

  /* ==================== 四の海 ==================== */
  D.tube = function (p, v) {
    const R = p.rng, n = [5, 6, 7][v], list = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; list.push({ x: t * 26 + R.range(-3, 3), a: t * .34 + R.range(-.06, .06), h: 118 - Math.abs(t) * 34 + R.range(-12, 12), z: R() }); }
    list.sort((a, b) => b.h - a.h);
    for (const q of list) {
      const ex = q.x + Math.sin(q.a) * q.h, ey = -Math.cos(q.a) * q.h, pts = p.bez(q.x * .6, 8, q.x, -q.h * .5, ex, ey, 12), ang = q.a * 1.3;
      p.at(ex, ey, ang, 1, () => {
        p.shape(c => { c.moveTo(-3, 4); c.bezierCurveTo(-17, -10, -13, -36, 0, -46); c.bezierCurveTo(13, -36, 17, -10, 3, 4); c.closePath(); }, { lw: 1.2, fill: p.grad(0, 0, 0, -46, [['#8a1424'], ['#f0383c'], ['#ffb09a']]), glow: p.grad(0, 0, 0, -46, [['rgba(120,10,10,.2)'], ['rgba(255,60,50,.5)'], ['rgba(255,160,130,.75)']]) });
        for (let i = -4; i <= 4; i++) p.line(c => { c.moveTo(i * .5, 2); c.quadraticCurveTo(i * 3.4, -18, i * 1.6, -42 + Math.abs(i) * 3); }, { lw: .8, fine: true, li: .9, col: 'rgba(90,0,16,.5)', glow: 'rgba(255,120,100,.28)' });
        p.lamp(0, -30, 2.8, '#ffc8b8', { halo: 4, a: .7 });
      });
      p.taper(pts, 11, 9.4, { lw: 1.2, fill: p.grad(ex - 6, 0, ex + 6, 0, [['#9a8a90'], ['#fff6ee'], ['#a8989c']]), glow: 'rgba(120,90,90,.16)' });
      for (let i = 1; i < 12; i++) { const s = pts[i]; p.line(c => { c.moveTo(s[0] - 5, s[1] + 1); c.quadraticCurveTo(s[0], s[1] + 3.4, s[0] + 5, s[1] + 1); }, { lw: .8, fine: true, col: 'rgba(80,60,70,.55)' }); }
    }
  };

  D.harp = function (p, v) {
    const N = 13, Y = x => -46 - 12 * Math.pow(Math.abs(x) / 100, 2) * (v ? 1 : -.6);
    for (let i = -3; i <= 3; i++) p.taper(p.bez(0, -6, i * 9, -2, i * 13, 9, 7), 4, 1, { lw: .9, fill: '#8a92b8' });
    p.taper([[0, 4], [1, -22], [0, -48]], 9, 7, { lw: 1.2, fill: p.grad(-5, 0, 5, 0, [['#6a7098'], ['#f4f8ff'], ['#6a7098']]), glow: 'rgba(150,170,230,.25)' });
    for (let i = 0; i < N; i++) {
      const x = U.lerp(-100, 100, i / (N - 1)), y0 = Y(x), h = 122 - 46 * Math.pow(Math.abs(x) / 100, 1.7), top = y0 - h;
      p.taper([[x, y0], [x * 1.01, y0 - h * .5], [x, top + 4]], 3.4, 1.9, { lw: .9, fill: p.grad(0, y0, 0, top, [['#7a86b4'], ['#f6faff']]), glow: p.grad(0, y0, 0, top, [['rgba(110,130,210,.3)'], ['rgba(210,225,255,.7)']]) });
      for (let k = 1; k < 9; k++) p.line(c => { const yy = y0 - h * k / 10; c.moveTo(x - 3, yy); c.lineTo(x + 3, yy - 1.6); }, { lw: .6, fine: true, col: 'rgba(60,70,110,.5)' });
      p.lamp(x, top, 5 - Math.abs(x) * .012, '#e8f0ff', { edge: '#8a9ae0', halo: 3.2, a: .85 });
    }
    p.taper(U.spline([[-104, Y(-104)], [-50, Y(-50)], [0, Y(0)], [50, Y(50)], [104, Y(104)]], 8), 0, t => 4 + 5 * Math.sin(t * Math.PI), { lw: 1.2, fill: p.grad(-104, 0, 104, 0, [['#7a86b4'], ['#ffffff'], ['#7a86b4']]), glow: 'rgba(170,190,255,.4)' });
  };

  D.osedax = function (p, v) {
    const R = p.rng; for (let i = 0; i < 3; i++) {
      const t = i - 1, x = t * 17, h = 56 + (i === 1 ? 14 : 0) + v * 6, ex = x + t * 10, pts = p.bez(x * .5, 6, x + t * 3, -h * .5, ex, -h, 10);
      p.taper(pts, 6, 4.4, { lw: 1, fill: p.grad(ex - 3, 0, ex + 3, 0, [['#a84a68'], ['#ffd6dc'], ['#a84a68']]), glow: 'rgba(200,80,110,.2)' });
      for (const a of [-.95, -.34, .3, .92]) { const L = 30 + R.range(-3, 3), q = p.bez(ex, -h, ex + Math.sin(a) * L * .7, -h - Math.cos(a) * L * .5, ex + Math.sin(a * 1.5) * L, -h - Math.cos(a) * L * .96, 10); for (let k = 2; k < 11; k++) for (const s of [-1, 1]) { const dx = q[k][0] - q[k - 1][0], dy = q[k][1] - q[k - 1][1], l = Math.hypot(dx, dy) || 1; p.line(c => { c.moveTo(q[k][0], q[k][1]); c.lineTo(q[k][0] - dy / l * s * 5 + dx / l * 3, q[k][1] + dx / l * s * 5 + dy / l * 3); }, { lw: .8, fine: true, li: .9, col: 'rgba(255,190,200,.9)', glow: 'rgba(255,110,140,.35)' }); } p.taper(q, 5, 1.6, { lw: 1, fill: p.grad(0, -h, 0, -h - 32, [['#e0486c'], ['#ffd0d4']]), glow: 'rgba(255,100,130,.5)' }); }
      p.lamp(ex, -h, 3.6, '#ffdce2', { halo: 5, a: .8 });
    }
  };

  D.snail = function (p, v) {
    // 足とうろこ
    p.shape(c => { c.moveTo(-38, 4); c.quadraticCurveTo(-34, -12, -10, -12); c.lineTo(26, -11); c.quadraticCurveTo(44, -9, 44, 2); c.quadraticCurveTo(0, 9, -38, 4); }, { lw: 1.3, fill: '#5a2c34' });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const x = -34 + i * 7 + (r % 2) * 3.5, y = 1 - r * 4.6; p.shape(c => { c.moveTo(x - 4, y - 3); c.quadraticCurveTo(x, y + 6, x + 4, y - 3); c.closePath(); }, { lw: .9, fill: p.grad(0, y - 4, 0, y + 4, [['#ffe9b0'], ['#a06a24']]), glow: 'rgba(255,190,80,.3)' }); }
    p.line(c => { c.moveTo(40, -4); c.quadraticCurveTo(50, -14, 47, -21); }, { lw: 2, col: '#8a4a4c' }); p.line(c => { c.moveTo(35, -6); c.quadraticCurveTo(42, -18, 38, -25); }, { lw: 2, col: '#8a4a4c' });
    // 殻
    const cx = -4, cy = -36, R0 = 32, sp = a => R0 * Math.exp(-a * .2);
    p.shape(c => c.arc(cx, cy, R0, 0, TAU), { lw: 1.5, fill: p.rad(cx - 8, cy - 10, 40, [['#fff2c0'], ['#d89a3c', .5], ['#5a3418']]), glow: p.rad(cx, cy, 32, [['rgba(255,210,110,.6)'], ['rgba(160,90,20,.2)']]) });
    p.line(c => { for (let i = 0; i <= 90; i++) { const a = i / 90 * 13, r = sp(a), x = cx + Math.cos(a + .6) * r, y = cy + Math.sin(a + .6) * r; c[i ? 'lineTo' : 'moveTo'](x, y); } }, { lw: 2, col: 'rgba(70,36,14,.85)', glow: 'rgba(255,220,130,.75)' });
    for (let i = 0; i < 44; i++) { const a = i / 44 * 11.2 + .5, r0 = sp(a), r1 = sp(a + TAU) * 1.04; p.line(c => { c.moveTo(cx + Math.cos(a + .6) * r0 * .97, cy + Math.sin(a + .6) * r0 * .97); c.lineTo(cx + Math.cos(a + .82) * r1, cy + Math.sin(a + .82) * r1); }, { lw: .8, fine: true, li: .8, col: 'rgba(90,48,16,.5)' }); }
    p.lamp(cx, cy, 4.4, '#ffeab0', { halo: 5 });
  };

  /* ==================== 特別な仲間 ==================== */
  D.jelly = function (p) {
    for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1, x = t * 25, L = 30 + 10 * Math.cos(i * 1.9); p.line(c => { c.moveTo(x, 6); c.bezierCurveTo(x * 1.1, 16, x * .92 + 3 * Math.sin(i * 2), 24, x * 1.02 + 4 * Math.sin(i * 1.4), 6 + L); }, { lw: .9, li: .75, col: 'rgba(190,255,220,.75)', glow: 'rgba(90,255,170,.35)' }); }
    p.shape(c => { c.moveTo(-29, 5); c.bezierCurveTo(-30, -32, 30, -32, 29, 5); c.quadraticCurveTo(0, 13, -29, 5); }, { lw: 1.3, cover: .7, fill: p.rad(0, -6, 32, [['rgba(235,255,245,.72)'], ['rgba(110,230,180,.42)'], ['rgba(40,130,140,.55)']]), glow: p.rad(0, 2, 32, [['rgba(120,255,190,.5)'], ['rgba(40,170,120,.22)'], ['rgba(20,90,90,.1)']]) });
    for (let i = -5; i <= 5; i++) p.line(c => { c.moveTo(i * 1.4, -21); c.quadraticCurveTo(i * 4.6, -12, i * 5.2, 7); }, { lw: .7, fine: true, li: .85, col: 'rgba(230,255,240,.7)', glow: 'rgba(140,255,200,.28)' });
    p.shape(c => c.ellipse(0, -1, 7.5, 4.6, 0, 0, TAU), { lw: .9, cover: .5, fill: 'rgba(240,255,240,.8)', glow: 'rgba(180,255,210,.6)' });
    for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1; p.lamp(t * 27, 6.5 + 3.4 * (1 - t * t), 1.7, '#b8ffd8', { a: .95, halo: 3.4 }); }
  };
  D.squid = function (p) {
    for (let i = 0; i < 6; i++) { const t = i / 5 * 2 - 1; p.line(c => { c.moveTo(-12, t * 3.4); c.bezierCurveTo(-20, t * 6, -26, t * 4 + 2 * Math.sin(i * 2), -34, t * 7.4); }, { lw: 1.7, col: '#8f9cff', glow: 'rgba(100,130,255,.4)' }); if (i % 2 === 0) p.lamp(-33.5, t * 7.4, 1.4, '#cfe0ff', { a: .9, halo: 3 }); }
    p.shape(c => { c.moveTo(33, 0); c.quadraticCurveTo(22, -14, 9, -13); c.quadraticCurveTo(14, 0, 9, 13); c.quadraticCurveTo(22, 14, 33, 0); }, { lw: 1.1, fill: p.grad(8, 0, 33, 0, [['#4c58c8'], ['#cfd8ff']]), glow: 'rgba(90,120,255,.45)' });
    p.shape(c => { c.moveTo(33, 0); c.bezierCurveTo(22, -7, 0, -8.6, -10, -6.6); c.quadraticCurveTo(-13, 0, -10, 6.6); c.bezierCurveTo(0, 8.6, 22, 7, 33, 0); }, { lw: 1.2, fill: p.grad(0, -8, 0, 8, [['#3a3c9c'], ['#8a9cff'], ['#dfe6ff']]), glow: 'rgba(60,90,230,.4)' });
    p.shape(c => c.arc(-9.5, -1, 4.2, 0, TAU), { lw: 1, fill: '#fff', glow: 'rgba(220,235,255,.8)' }); p.dot(-9, -1, 2.1, { col: '#101038', li: .8 });
    const R = p.rng; for (let i = 0; i < 13; i++) p.lamp(R.range(-3, 25), R.range(-1, 5.4) * (1 - i * .02), 1, '#bcd4ff', { a: .9, halo: 3 });
  };
})(typeof window !== 'undefined' ? window : globalThis);
