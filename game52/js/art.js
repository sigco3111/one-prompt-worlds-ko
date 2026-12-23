'use strict';
/* ほねおこし ― 絵。すべて Canvas 2D の線と面で描き、起動時に1枚の大きな紙（atlas）へまとめる。 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W;
  const A = HO.A = {};
  const INK = '#3a2722', TAU = U.TAU;
  const IV = { hi: '#fff6df', a: '#f1e4c6', b: '#d8c29a', c: '#a98a67', d: '#6f5443' };
  A.IV = IV;

  /* ---- atlas ---- */
  const S = A.SCALE = 2;                       // 1 world px = 2 atlas px
  const map = A.uv = {};
  let cv, cx, px = 4, py = 4, rowH = 0;
  const SIZE = 2048;
  function cell(name, w, h, draw, sc) {        // w,h は world px。原点は左上。uv と大きさを覚える
    sc = sc || S;
    const pw = Math.ceil(w * sc), ph = Math.ceil(h * sc);
    if (px + pw + 4 > SIZE) { px = 4; py += rowH + 6; rowH = 0; }
    if (py + ph > SIZE) throw new Error('atlas があふれた: ' + name);
    cx.save(); cx.beginPath(); cx.rect(px, py, pw, ph); cx.clip(); cx.translate(px, py); cx.scale(sc, sc);
    draw(cx, w, h); cx.restore();
    map[name] = Object.assign([px / SIZE, py / SIZE, (px + pw) / SIZE, (py + ph) / SIZE], { w, h });
    px += pw + 6; rowH = Math.max(rowH, ph);
  }
  const path = (c, p, close) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); if (close !== false) c.closePath(); };
  /* なめらかな閉じた形 */
  const blob = A.blob = (c, p) => { const n = p.length / 2; c.beginPath(); for (let i = 0; i < n; i++) { const a = i * 2, b = ((i + 1) % n) * 2; const mx = (p[a] + p[b]) / 2, my = (p[a + 1] + p[b + 1]) / 2; if (i === 0) c.moveTo((p[(n - 1) * 2] + p[0]) / 2, (p[(n - 1) * 2 + 1] + p[1]) / 2); c.quadraticCurveTo(p[a], p[a + 1], mx, my); } c.closePath(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
  const rad = (c, x, y, r, st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
  const speck = (c, x, y, w, h, n, col, seed, rr) => { const r = U.rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + r() * w, y + r() * h, (rr || 0.7) * (0.5 + r()), 0, TAU); c.fill(); } };
  /* 先が細くなる線（骨・角・枝） */
  const taper = A.taper = (c, pts, w0, w1) => {
    const n = 22, L = [], R = [], P = [];
    const q = pts.length / 2;
    for (let i = 0; i <= n; i++) { const t = i / n * (q - 1), k = Math.min(q - 2, t | 0), f = t - k; const g = (o) => { const a = pts[Math.max(0, k - 1) * 2 + o], b = pts[k * 2 + o], d = pts[(k + 1) * 2 + o], e = pts[Math.min(q - 1, k + 2) * 2 + o]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; P.push([g(0), g(1)]); }
    for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = U.lerp(w0, w1, i / n) / 2; const nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([P[i][0] + nx, P[i][1] + ny]); R.push([P[i][0] - nx, P[i][1] - ny]); }
    c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); R.reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath();
  };
  /* 両はしがふくらんだ骨 */
  const bone = A.bone = (c, x0, y0, x1, y1, w, kn) => {
    const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); kn = kn || w * 0.8;
    c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath();
    c.arc(0, -kn * 0.45, kn * 0.62, Math.PI * 0.45, Math.PI * 1.85); c.lineTo(kn * 0.8, -w * 0.4); c.lineTo(l - kn * 0.8, -w * 0.4);
    c.arc(l, -kn * 0.45, kn * 0.62, Math.PI * 1.15, Math.PI * 0.45); c.arc(l, kn * 0.45, kn * 0.62, -Math.PI * 0.45, Math.PI * 0.85); c.lineTo(l - kn * 0.8, w * 0.4); c.lineTo(kn * 0.8, w * 0.4);
    c.arc(0, kn * 0.45, kn * 0.62, Math.PI * 0.15, -Math.PI * 0.45 + TAU); c.closePath(); c.restore();
  };
  const ivory = A.ivory = (c, x0, y0, x1, y1, lw) => { c.fillStyle = lin(c, x0, y0, x1, y1, [[0, IV.hi], [0.25, IV.a], [0.65, IV.b], [1, IV.c]]); c.fill(); if (lw !== 0) { c.lineWidth = lw || 1.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };

  /* ---- 椎骨 ---- */
  const vert = (c, L, T, v, mode) => {
    // 上の面が y=8、中心 x=w/2
    c.translate(L * 0.62, 8);
    const spike = T * (1.15 + 0.25 * v);
    const body = () => blob(c, [-L * .50, -1, -L * .30, .4, 0, 1.2, L * .30, .4, L * .50, -1, L * .535, T * .30, L * .50, T * .92, L * .28, T * .74, 0, T * .64, -L * .28, T * .74, -L * .50, T * .92, -L * .535, T * .30]);
    const under = () => { c.beginPath(); c.moveTo(-L * .22, T * .55); c.quadraticCurveTo(-L * .16, T * 1.0, -L * .02 - v * 4, T * .7 + spike); c.quadraticCurveTo(L * .06, T * 1.0, L * .20, T * .55); c.closePath(); };
    if (mode === 'ghost') { c.globalAlpha = .9; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.setLineDash([5, 5]); body(); c.stroke(); under(); c.stroke(); return; }
    if (mode === 'lit') {
      c.save(); body(); c.clip(); c.fillStyle = lin(c, 0, -2, 0, T, [[0, 'rgba(255,255,255,.95)'], [.16, 'rgba(255,255,255,.62)'], [.55, 'rgba(255,255,255,.20)'], [1, 'rgba(255,255,255,.05)']]); c.fillRect(-L, -6, L * 2, T * 2); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(0, T * .34, T * .20, 0.4, TAU * .92); c.stroke(); c.beginPath(); c.moveTo(-L * .36, T * .34); c.lineTo(-T * .30, T * .34); c.moveTo(T * .30, T * .34); c.lineTo(L * .36, T * .34); c.stroke();
      return;
    }
    under(); c.fillStyle = lin(c, 0, T * .4, 0, T * 1.9, [[0, IV.c], [1, IV.d]]); c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-L * .12, T * .8); c.lineTo(-L * .03 - v * 4, T * .55 + spike); c.stroke();
    body(); c.fillStyle = lin(c, 0, -2, 0, T, [[0, '#fffaf0'], [.12, IV.hi], [.38, IV.a], [.72, IV.b], [1, IV.c]]); c.fill();
    c.save(); body(); c.clip();
    c.fillStyle = lin(c, -L * .54, 0, -L * .34, 0, [[0, 'rgba(90,60,40,.55)'], [1, 'rgba(90,60,40,0)']]); c.fillRect(-L, 0, L * .7, T * 2);
    c.fillStyle = lin(c, L * .54, 0, L * .34, 0, [[0, 'rgba(90,60,40,.45)'], [1, 'rgba(90,60,40,0)']]); c.fillRect(L * .3, 0, L, T * 2);
    speck(c, -L * .5, T * .2, L, T * .7, 26, 'rgba(110,78,54,.40)', 11 + v * 7);
    c.strokeStyle = 'rgba(96,64,46,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-L * (.30 - v * .1), T * .12); c.lineTo(-L * (.26 - v * .1), T * .36); c.lineTo(-L * (.31 - v * .1), T * .55); c.stroke();
    c.restore();
    c.lineWidth = 1.7; c.strokeStyle = INK; body(); c.stroke();
    c.beginPath(); c.arc(0, T * .34, T * .20, 0, TAU); c.fillStyle = IV.c; c.fill(); c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.arc(-T * .03, T * .30, T * .11, 0, TAU); c.fillStyle = IV.d; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-L * .42, 2.6); c.quadraticCurveTo(0, 4.4, L * .42, 2.6); c.stroke();
  };
  A.VERT = [[75, 20], [83, 25], [93, 31], [97, 35], [95, 35], [91, 31]];

  /* ---- まとめて描く ---- */
  A.build = function () {
    cv = A.canvas = document.createElement('canvas'); cv.width = cv.height = SIZE; cx = cv.getContext('2d'); px = py = 4; rowH = 0;
    /* 光・粒 */
    cell('glow', 64, 64, (c) => { c.fillStyle = rad(c, 32, 32, 32, [[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.62)'], [.45, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(0, 0, 64, 64); });
    cell('dot', 16, 16, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(8, 8, 7, 0, TAU); c.fill(); });
    cell('px', 8, 8, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8); });
    map.px = Object.assign([map.px[0] + 5 / SIZE, map.px[1] + 5 / SIZE, map.px[2] - 5 / SIZE, map.px[3] - 5 / SIZE], { w: 8, h: 8 });
    cell('ring', 96, 96, (c) => { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 9; c.beginPath(); c.arc(48, 48, 41, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke(); });
    cell('streak', 96, 10, (c) => { c.fillStyle = lin(c, 0, 0, 96, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.ellipse(48, 5, 48, 2.2, 0, 0, TAU); c.fill(); });
    cell('star', 30, 30, (c) => { c.translate(15, 15); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 14, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); });
    cell('dust', 44, 44, (c) => { c.fillStyle = rad(c, 22, 22, 22, [[0, 'rgba(255,255,255,.75)'], [.55, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(0, 0, 44, 44); });
    cell('note', 22, 26, (c) => { c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.save(); c.translate(8, 20); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 6.4, 4.6, 0, 0, TAU); c.fill(); c.restore(); c.lineWidth = 2; c.beginPath(); c.moveTo(13.4, 18.5); c.lineTo(13.4, 3); c.quadraticCurveTo(15, 9, 20, 10.5); c.stroke(); });
    for (let i = 0; i < 4; i++) cell('chunk' + i, 24, 24, (c) => { const r = U.rng(40 + i * 9), p = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, q = 7 + r() * 4.4; p.push(12 + Math.cos(a) * q, 12 + Math.sin(a) * q); } path(c, p); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.36)'; c.beginPath(); c.arc(16, 18, 10, 0, TAU); c.fill(); c.restore(); path(c, p); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.2; c.stroke(); });
    cell('shard', 22, 30, (c) => { path(c, [11, 1, 18, 11, 13, 29, 5, 14]); c.fillStyle = lin(c, 4, 0, 18, 30, [[0, '#fff'], [1, 'rgba(255,255,255,.35)']]); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(11, 1); c.lineTo(12, 14); c.lineTo(13, 29); c.stroke(); });
    /* 椎骨 */
    A.VERT.forEach(([L, T], k) => {
      for (let v = 0; v < 2; v++) cell(`v${k}_${v}`, L * 1.24, T * 2.3 + 12, (c) => vert(c, L, T, v, ''));
      cell(`l${k}`, L * 1.24, T * 2.3 + 12, (c) => vert(c, L, T, 0, 'lit'));
    });
    cell('ghost', 97 * 1.24, 35 * 2.3 + 12, (c) => vert(c, 97, 35, 0, 'ghost'));
    /* あばら・手足 */
    cell('rib', 96, 190, (c) => { taper(c, [70, 6, 84, 60, 66, 128, 14, 184], 17, 4); c.fillStyle = lin(c, 90, 0, 20, 180, [[0, IV.b], [.4, IV.a], [1, IV.c]]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(255,250,235,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(74, 16); c.quadraticCurveTo(86, 70, 60, 128); c.stroke(); }, 1.6);
    cell('claw', 330, 210, (c) => {
      const st = () => ivory(c, 0, 0, 40, 210, 2.2);
      bone(c, 26, 26, 130, 84, 24, 26); st(); bone(c, 138, 92, 226, 66, 20, 21); st(); bone(c, 140, 102, 224, 82, 13, 15); st();
      [[236, 70, 292, 34, 316, 58], [240, 78, 304, 84, 318, 112], [236, 86, 286, 130, 288, 162], [228, 88, 238, 146, 222, 178]].forEach((q) => { bone(c, q[0], q[1], q[2], q[3], 11, 12); st(); taper(c, [q[2], q[3], (q[2] + q[4]) / 2 + 6, (q[3] + q[5]) / 2 - 4, q[4], q[5]], 14, 1.5); c.fillStyle = lin(c, q[2], q[3], q[4], q[5], [[0, IV.b], [1, '#5b4338']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); });
    }, 1.5);
    /* 岩 */
    for (let i = 0; i < 2; i++) cell('rock' + i, 128, 128, (c) => {
      c.translate(64, 64); const r = U.rng(310 + i * 5), p = []; const n = 11; for (let k = 0; k < n; k++) { const a = k / n * TAU, q = 52 + r() * 9; p.push(Math.cos(a) * q, Math.sin(a) * q); }
      path(c, p); c.fillStyle = lin(c, -40, -60, 40, 60, [[0, i ? '#77659a' : '#5a6075'], [.45, i ? '#473a66' : '#2b3044'], [1, '#12131f']]); c.fill(); c.save(); c.clip();
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; c.beginPath(); c.moveTo(p[k * 2], p[k * 2 + 1]); c.lineTo(p[j * 2], p[j * 2 + 1]); c.lineTo(p[k * 2] * .35 + 6, p[k * 2 + 1] * .35 - 4); c.closePath(); const li = (-p[k * 2] - p[k * 2 + 1]) / 100; c.fillStyle = li > 0 ? `rgba(190,205,245,${li * .22})` : `rgba(0,0,8,${-li * .32})`; c.fill(); }
      speck(c, -60, -60, 120, 120, 50, 'rgba(255,255,255,.10)', 5 + i, 1.2);
      c.restore(); path(c, p); c.strokeStyle = '#0a0a12'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = i ? 'rgba(255,196,96,.9)' : 'rgba(158,178,235,.55)'; c.lineWidth = i ? 2.4 : 1.6; c.beginPath(); c.moveTo(-30, -34); c.lineTo(-12, -14); c.lineTo(-18, 6); c.lineTo(4, 22); c.lineTo(-2, 40); c.moveTo(-12, -14); c.lineTo(14, -22); c.lineTo(34, -8); c.moveTo(4, 22); c.lineTo(28, 26); c.stroke();
    });
    cell('gate', 176, 176, (c) => {
      c.translate(88, 88); c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.fillStyle = rad(c, -26, -30, 130, [[0, '#7d7f92'], [.5, '#4a4b60'], [1, '#1c1c2a']]); c.fill(); c.strokeStyle = '#0c0c14'; c.lineWidth = 4; c.stroke();
      speck(c, -70, -70, 140, 140, 120, 'rgba(255,255,255,.08)', 3, 1.4); speck(c, -70, -70, 140, 140, 90, 'rgba(0,0,0,.18)', 9, 1.6);
      c.strokeStyle = 'rgba(8,8,16,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.moveTo(48, 0); c.arc(0, 0, 48, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(210,214,240,.25)'; c.lineWidth = 1.2; c.beginPath(); c.arc(1, 1.6, 70, 0, TAU); c.moveTo(49, 1.6); c.arc(1, 1.6, 48, 0, TAU); c.stroke();
      // うずまく竜
      const sp = (o, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 1.9 + 1.0, r = 8 + 32 * t; c.lineTo(Math.cos(a) * r + o, Math.sin(a) * r + o); } c.stroke(); };
      sp(1.2, 7, 'rgba(210,214,240,.22)'); sp(0, 6.4, 'rgba(10,10,20,.82)'); for (let i = 6; i < 90; i += 7) { const t = i / 90, a = t * TAU * 1.9 + 1.0, r = 8 + 32 * t; c.strokeStyle = 'rgba(210,214,240,.4)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3)); c.lineTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3)); c.stroke(); }
    }, 1.8);
    /* 水晶・はじけ石・こはく */
    const HUE = [['#dffcff', '#6fe6f2', '#1c7f9c'], ['#f4e6ff', '#b79af5', '#5a45a8'], ['#ffe6f3', '#f59ac4', '#a04486']];
    HUE.forEach((h, i) => cell('cry' + i, 72, 72, (c) => {
      c.translate(36, 66); const pr = (x, a, l, w) => { c.save(); c.translate(x, 0); c.rotate(a); const p = [-w, 0, -w, -l + w * 1.3, -w * .1, -l, w, -l + w * 1.6, w, 0]; path(c, p); c.fillStyle = lin(c, -w, -l, w, 0, [[0, h[0]], [.45, h[1]], [1, h[2]]]); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke(); path(c, [-w * .1, -l, w * .2, -l + w * 2.2, w * .1, 0, w, 0, w, -l + w * 1.6]); c.fillStyle = 'rgba(20,20,80,.22)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(-w * .1, -l); c.lineTo(w * .2, -l + w * 2.2); c.lineTo(w * .1, 0); c.stroke(); c.restore(); };
      pr(-13, -.55, 34, 6); pr(14, .5, 38, 6.5); pr(-5, -.17, 50, 8); pr(6, .14, 60, 8.5);
    }));
    cell('blast', 60, 60, (c) => { c.translate(30, 30); const p = []; const r = U.rng(8); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, q = 21 + r() * 4; p.push(Math.cos(a) * q, Math.sin(a) * q); } blob(c, p); c.fillStyle = rad(c, -5, -6, 28, [[0, '#6b3a35'], [.6, '#3b1c22'], [1, '#1b0c12']]); c.fill(); c.strokeStyle = '#12070b'; c.lineWidth = 2.4; c.stroke(); });
    cell('blastG', 60, 60, (c) => { c.translate(30, 30); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-3, -3); c.lineTo(4, -14); c.moveTo(-3, -3); c.lineTo(-2, 8); c.lineTo(-10, 15); c.moveTo(-2, 8); c.lineTo(11, 11); c.moveTo(4, -2); c.lineTo(15, -3); c.stroke(); });
    cell('amb0', 26, 26, (c) => { blob(c, [13, 3, 21, 9, 21, 17, 13, 23, 5, 18, 5, 9]); c.fillStyle = rad(c, 10, 9, 15, [[0, '#fff0b8'], [.35, '#ffc04a'], [1, '#c4610f']]); c.fill(); c.strokeStyle = '#6e2f08'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(9.5, 8.6, 2.6, 1.7, -.6, 0, TAU); c.fill(); });
    cell('amb1', 46, 46, (c) => { blob(c, [23, 3, 36, 8, 43, 21, 38, 36, 23, 43, 8, 37, 3, 22, 9, 9]); c.fillStyle = rad(c, 17, 15, 28, [[0, '#fff3c4'], [.35, '#ffbf45'], [1, '#b8540b']]); c.fill(); c.strokeStyle = '#6e2f08'; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(90,40,10,.55)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(25, 25, 7, 3.2, .5, 0, TAU); c.moveTo(19, 21); c.lineTo(13, 18); c.moveTo(31, 28); c.lineTo(37, 31); c.moveTo(22, 28); c.lineTo(20, 34); c.moveTo(29, 22); c.lineTo(32, 16); c.stroke(); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(15, 13, 5, 2.8, -.6, 0, TAU); c.fill(); });
    /* 土に埋もれた小さなもの */
    cell('fo0', 30, 26, (c) => { c.strokeStyle = 'rgba(255,240,210,.9)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .32, r = 1 + i * .27; c.lineTo(15 + Math.cos(a) * r, 13 + Math.sin(a) * r); } c.stroke(); });
    cell('fo1', 34, 20, (c) => { c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(3, 16); c.quadraticCurveTo(18, 12, 31, 3); for (let i = 1; i < 7; i++) { const x = 3 + i * 4, y = 16 - i * 1.8; c.moveTo(x, y); c.lineTo(x + 1, y - 7 + i * .5); c.moveTo(x, y); c.lineTo(x + 5, y + 4 - i * .4); } c.stroke(); });
    cell('fo2', 28, 26, (c) => { c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(14, 23); c.quadraticCurveTo(14 + i * 4, 12, 14 + i * 3.4, 5 + Math.abs(i)); c.stroke(); } c.beginPath(); c.arc(14, 14, 11, Math.PI * .95, TAU * 1.025); c.stroke(); });
    cell('fo3', 34, 14, (c) => { bone(c, 6, 7, 28, 7, 4, 6); c.fillStyle = 'rgba(240,226,196,.9)'; c.fill(); });
    /* 草・花・きのこ */
    for (let i = 0; i < 3; i++) cell('grass' + i, 34, 30, (c) => { const r = U.rng(60 + i); for (let k = 0; k < 9; k++) { const x = 5 + k * 2.9, h = 12 + r() * 15, b = (r() - .5) * 11; taper(c, [x, 30, x + b * .4, 30 - h * .6, x + b, 30 - h], 2.8, .5); c.fillStyle = ['#7c8238', '#a79a44', '#565f2c', '#c4a94e'][(r() * 4) | 0]; c.fill(); } });
    cell('flower', 20, 34, (c) => { c.strokeStyle = '#6d7a38'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(10, 34); c.quadraticCurveTo(7, 22, 10, 11); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.fillStyle = '#ffe9d2'; c.beginPath(); c.ellipse(10 + Math.cos(a) * 4.4, 9 + Math.sin(a) * 4.4, 3.6, 2.3, a, 0, TAU); c.fill(); } c.fillStyle = '#f0a63a'; c.beginPath(); c.arc(10, 9, 2.6, 0, TAU); c.fill(); });
    cell('mush', 34, 32, (c) => { const m = (x, h, w) => { c.fillStyle = '#d9e9dd'; taper(c, [x, 32, x - 1, 32 - h * .5, x, 32 - h], 4, 2.6); c.fill(); c.beginPath(); c.moveTo(x - w, 33 - h); c.quadraticCurveTo(x, 33 - h - w * 1.7, x + w, 33 - h); c.quadraticCurveTo(x, 36 - h, x - w, 33 - h); c.fillStyle = lin(c, 0, 33 - h - w, 0, 36 - h, [[0, '#ffffff'], [1, '#9adfd2']]); c.fill(); c.strokeStyle = '#2c5b5b'; c.lineWidth = 1; c.stroke(); }; m(12, 20, 9); m(24, 12, 6.5); m(5, 8, 4); });
    /* 風車・天幕・立て札・木 */
    cell('mill', 150, 250, (c) => {
      path(c, [48, 250, 58, 84, 92, 84, 102, 250]); c.fillStyle = lin(c, 46, 0, 104, 0, [[0, '#c99a78'], [.35, '#8b5f5a'], [1, '#3b2737']]); c.fill(); c.strokeStyle = '#241722'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(30,16,26,.35)'; c.lineWidth = 1.2; for (let y = 104; y < 250; y += 17) { c.beginPath(); c.moveTo(50, y); c.lineTo(100, y); c.stroke(); }
      path(c, [50, 88, 75, 50, 100, 88]); c.fillStyle = lin(c, 50, 0, 100, 0, [[0, '#d0674a'], [1, '#4c2134']]); c.fill(); c.strokeStyle = '#241722'; c.stroke();
      [[75, 128], [73, 178]].forEach((q) => { c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.fill(); c.strokeStyle = '#241722'; c.lineWidth = 2; c.stroke(); }); path(c, [64, 250, 64, 222, 75, 212, 86, 222, 86, 250]); c.fillStyle = '#2b1a25'; c.fill();
    });
    cell('sails', 220, 220, (c) => { c.translate(110, 110); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .2); c.strokeStyle = '#2c1c26'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -106); c.stroke(); path(c, [2, -26, 26, -30, 24, -102, 2, -104]); c.fillStyle = lin(c, 0, -100, 26, 0, [[0, 'rgba(255,236,204,.96)'], [1, 'rgba(226,168,128,.94)']]); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#4a2f35'; c.stroke(); for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(2, -26 - k * 15.5); c.lineTo(25.4, -29 - k * 15); c.stroke(); } c.restore(); } c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fillStyle = '#4a2f35'; c.fill(); });
    cell('tent', 130, 86, (c) => { path(c, [10, 84, 58, 10, 72, 10, 122, 84]); c.fillStyle = lin(c, 10, 0, 122, 0, [[0, '#f2d39a'], [.5, '#cf9a62'], [1, '#7a4a45']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); path(c, [44, 84, 63, 22, 80, 84]); c.fillStyle = '#3a2029'; c.fill(); path(c, [44, 84, 63, 22, 54, 84]); c.fillStyle = '#e5b87c'; c.fill(); c.stroke(); c.strokeStyle = '#8c5b44'; c.lineWidth = 3; c.beginPath(); c.moveTo(65, 12); c.lineTo(65, 1); c.stroke(); c.fillStyle = '#d8504a'; path(c, [65, 1, 84, 5, 65, 10]); c.fill(); });
    cell('tree', 150, 180, (c) => { taper(c, [76, 180, 72, 130, 80, 84, 70, 46], 16, 5); c.fillStyle = '#4a2c30'; c.fill(); taper(c, [76, 120, 96, 96, 112, 70], 7, 2.5); c.fill(); const r = U.rng(4); for (let i = 0; i < 120; i++) { const a = r() * TAU, q = Math.sqrt(r()); const x = 76 + Math.cos(a) * 58 * q, y = 60 + Math.sin(a) * 46 * q; c.fillStyle = ['#8a4a35', '#c06a3c', '#e09448', '#a4563a'][(U.clamp(1.4 - (y / 60) + (x < 76 ? .5 : 0) + r(), 0, 2.99)) | 0]; c.beginPath(); c.ellipse(x, y, 8 + r() * 6, 5 + r() * 4, r() * 3, 0, TAU); c.fill(); } });
    /* 掘りあてもの（48x48、中心 24,24） */
    const ol = (c, w) => { c.strokeStyle = INK; c.lineWidth = w || 2; c.lineJoin = 'round'; c.stroke(); };
    const FD = {
      spade: (c) => { c.rotate(.5); taper(c, [0, -19, 0, 4], 4.4, 4.4); c.fillStyle = '#a8713f'; c.fill(); ol(c); path(c, [-7, -20, 7, -20, 7, -16, -7, -16]); c.fillStyle = '#c98f55'; c.fill(); ol(c); blob(c, [-9, 3, 9, 3, 9, 12, 0, 22, -9, 12]); c.fillStyle = lin(c, -9, 0, 9, 0, [[0, '#d7dee2'], [1, '#7f8c98']]); c.fill(); ol(c); },
      vane: (c) => { c.strokeStyle = '#5b4a52'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 21); c.lineTo(0, 4); c.moveTo(-16, 14); c.lineTo(16, 14); c.stroke(); blob(c, [-17, -13, -9, -3, 2, -6, 8, -18, 14, -17, 16, -11, 12, -4, 6, 6, -6, 7, -14, 0]); c.fillStyle = lin(c, 0, -18, 0, 8, [[0, '#ffbe5c'], [1, '#c8642e']]); c.fill(); ol(c); blob(c, [8, -20, 11, -23, 14, -20, 15, -16, 9, -16]); c.fillStyle = '#d8453c'; c.fill(); ol(c, 1.4); path(c, [15, -14, 21, -12, 15, -10]); c.fillStyle = '#ffd98a'; c.fill(); ol(c, 1.4); c.fillStyle = INK; c.beginPath(); c.arc(12, -13.5, 1.5, 0, TAU); c.fill(); },
      bell: (c) => { blob(c, [-6, -13, 6, -13, 14, 2, 16, 13, 0, 17, -16, 13, -14, 2]); c.fillStyle = lin(c, -15, 0, 15, 0, [[0, '#e79a62'], [1, '#a2502f']]); c.fill(); ol(c); c.strokeStyle = '#ffe0b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 5); for (let i = 0; i < 6; i++) c.lineTo(-8 + i * 4.2, i % 2 ? 5 : 1); c.stroke(); c.beginPath(); c.arc(0, -17, 4, 0, TAU); c.strokeStyle = '#d8453c'; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(0, 18, 3.4, 0, TAU); c.fillStyle = '#5b3a30'; c.fill(); },
      scale: (c) => { c.rotate(-.25); c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-7, 13, -19, -4); c.lineTo(-13, -9); c.lineTo(-10, -17); c.lineTo(-4, -14); c.lineTo(0, -22); c.lineTo(4, -14); c.lineTo(10, -17); c.lineTo(13, -9); c.lineTo(19, -4); c.quadraticCurveTo(7, 13, 0, 22); c.closePath(); c.fillStyle = lin(c, -12, -18, 12, 18, [[0, '#ffd7a0'], [.45, '#f08a86'], [1, '#6a78c8']]); c.fill(); ol(c); c.strokeStyle = 'rgba(255,250,235,.7)'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-10 + i, 10 - i * 7); c.quadraticCurveTo(0, 17 - i * 7, 10 - i, 10 - i * 7); c.stroke(); } },
      dice: (c) => { path(c, [0, -19, 17, -10, 0, 0, -17, -10]); c.fillStyle = '#f0e6d2'; c.fill(); ol(c); path(c, [-17, -10, 0, 0, 0, 20, -17, 10]); c.fillStyle = '#b8ab98'; c.fill(); ol(c); path(c, [17, -10, 0, 0, 0, 20, 17, 10]); c.fillStyle = '#8f8576'; c.fill(); ol(c); c.fillStyle = INK; [[-12, -2], [-5, 12], [-8.5, 5]].forEach((q) => { c.beginPath(); c.ellipse(q[0], q[1], 1.7, 2.3, 0, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(-8, -10); c.quadraticCurveTo(0, -4, 8, -10); c.strokeStyle = '#c8402f'; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#c8402f'; c.beginPath(); c.arc(-4, -13, 1.6, 0, TAU); c.arc(4, -13, 1.6, 0, TAU); c.fill(); },
      gear: (c) => { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = (i % 5) < 3 ? 20 : 14.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = lin(c, -14, -14, 14, 14, [[0, '#d99a5a'], [1, '#7c4a33']]); c.fill(); ol(c); c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fillStyle = '#2c1c22'; c.fill(); ol(c); c.strokeStyle = 'rgba(255,230,190,.5)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 11, 3.4, 5); c.stroke(); },
      fish: (c) => { blob(c, [-14, 0, -6, -10, 8, -9, 19, 0, 8, 9, -6, 10]); c.fillStyle = lin(c, -10, -10, 14, 10, [[0, '#d8fbff'], [.5, '#7fd6e8'], [1, '#7c7ce0']]); c.fill(); ol(c); path(c, [-12, 0, -22, -10, -19, 0, -22, 10]); c.fillStyle = '#a5e6f2'; c.fill(); ol(c); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-8, -2); c.lineTo(3, -7); c.lineTo(8, 6); c.moveTo(3, -7); c.lineTo(-3, 7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(12, -2, 1.9, 0, TAU); c.fill(); },
      tablet: (c) => { path(c, [-17, -16, 13, -19, 18, 8, 10, 18, -15, 17]); c.fillStyle = lin(c, 0, -18, 0, 18, [[0, '#c9c3cf'], [1, '#837c92']]); c.fill(); ol(c); c.strokeStyle = 'rgba(58,39,34,.75)'; c.lineWidth = 1.3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-13, -10 + i * 7); c.lineTo(i === 3 ? 0 : 12, -11 + i * 7); c.stroke(); } c.fillStyle = '#8a3b2c'; [[-9, -9], [-3, -5], [4, -11], [9, -3], [-8, 5], [0, 2], [7, 7], [-8, 11]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], 1.9, 0, TAU); c.fill(); }); },
      jar: (c) => { blob(c, [-7, -10, 7, -10, 13, -2, 13, 17, 0, 20, -13, 17, -13, -2]); c.fillStyle = 'rgba(190,232,214,.55)'; c.fill(); ol(c); path(c, [-7, -19, 7, -19, 7, -11, -7, -11]); c.fillStyle = '#b98455'; c.fill(); ol(c); c.strokeStyle = '#fffdf2'; c.lineWidth = 1.2; [[-4, 11], [5, 6], [-2, 1]].forEach((q) => { for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(a) * 5, q[1] + Math.sin(a) * 5); c.stroke(); } }); },
      print: (c) => { blob(c, [-18, -12, 0, -18, 17, -13, 19, 6, 9, 18, -12, 17, -19, 5]); c.fillStyle = lin(c, 0, -18, 0, 18, [[0, '#d6c79a'], [1, '#97835a']]); c.fill(); ol(c); c.fillStyle = 'rgba(64,46,32,.8)'; blob(c, [-6, 3, 0, 0, 6, 3, 6, 10, 0, 13, -6, 10]); c.fill(); [[-8, -4, -.5], [0, -8, 0], [8, -4, .5]].forEach((q) => { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); path(c, [-2.6, 4, 0, -6, 2.6, 4]); c.fill(); c.restore(); }); },
      lamp: (c) => { c.strokeStyle = '#4a3a3e'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -11, 9, Math.PI, 0); c.stroke(); path(c, [-10, -11, 10, -11, 12, 12, -12, 12]); c.fillStyle = rad(c, 0, 3, 16, [[0, '#fff3b8'], [.5, '#ffb84e'], [1, '#a8562c']]); c.fill(); ol(c); path(c, [-14, 12, 14, 12, 12, 19, -12, 19]); c.fillStyle = '#6d5560'; c.fill(); ol(c); path(c, [-11, -15, 11, -15, 11, -10, -11, -10]); c.fillStyle = '#6d5560'; c.fill(); ol(c); c.lineWidth = 1.8; c.strokeStyle = INK; c.beginPath(); c.moveTo(-4, -10); c.lineTo(-5, 12); c.moveTo(4, -10); c.lineTo(5, 12); c.stroke(); },
      shell: (c) => { c.beginPath(); c.moveTo(-15, 0); c.bezierCurveTo(-17, 14, -8, 21, 0, 21); c.bezierCurveTo(8, 21, 17, 14, 15, 0); [[10, -5], [6, 2], [1, -6], [-4, 2], [-9, -5]].forEach((q) => c.lineTo(q[0], q[1])); c.closePath(); c.fillStyle = lin(c, -14, 0, 14, 12, [[0, '#fff3dc'], [1, '#cfa97c']]); c.fill(); ol(c); c.fillStyle = 'rgba(232,142,92,.8)'; [[-7, 8, 2.6], [3, 13, 3], [9, 6, 2]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }); c.save(); c.translate(7, -13); c.rotate(.6); path(c, [-7, 3, -3, -5, 4, -6, 7, 1, 1, 4]); c.fillStyle = '#f3dfbe'; c.fill(); ol(c); c.restore(); }
    };
    for (const k in FD) cell('f_' + k, 50, 50, (c) => { c.translate(25, 25); FD[k](c); });
    cell('shelf', 118, 74, (c) => { const w = (x, y, a, b, s) => { path(c, [x, y, x + a, y, x + a, y + b, x, y + b]); c.fillStyle = s || lin(c, 0, y, 0, y + b, [[0, '#c48b58'], [1, '#84523a']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }; w(5, 6, 108, 62, 'rgba(48,30,34,.55)'); w(3, 4, 5, 70); w(110, 4, 5, 70); w(1, 34, 116, 5); w(1, 65, 116, 5); w(0, 2, 118, 5); });
    cell('egg', 90, 110, (c) => { c.beginPath(); c.moveTo(45, 4); c.bezierCurveTo(74, 6, 86, 48, 86, 70); c.bezierCurveTo(86, 96, 66, 107, 45, 107); c.bezierCurveTo(24, 107, 4, 96, 4, 70); c.bezierCurveTo(4, 48, 16, 6, 45, 4); c.fillStyle = rad(c, 34, 42, 78, [[0, '#fffdf2'], [.45, '#e9e3d0'], [1, '#8e93a4']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.save(); c.clip(); c.fillStyle = 'rgba(214,150,84,.45)';[[30, 30, 9], [62, 48, 12], [24, 72, 11], [56, 86, 9], [44, 14, 5], [74, 76, 6]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }); c.restore(); });
    cell('nest', 190, 50, (c) => { const r = U.rng(23); for (let i = 0; i < 60; i++) { const x = 14 + r() * 162, y = 26 + r() * 20 - 14 * Math.pow((x - 95) / 90, 2) * -1; taper(c, [x - 24, y + (r() - .5) * 10, x, y - 4, x + 24, y + (r() - .5) * 10], 4, 2); c.fillStyle = ['#6b4c3a', '#8f6b4c', '#4a322b', '#b08a60'][(r() * 4) | 0]; c.fill(); } });
    return cv;
  };

  /* ---- 竜の頭（大きいので別の紙） world の原点 = SK.x, SK.y ---- */
  const SK = A.SK = { x: 330, y: 3080, w: 960, h: 640, s: 1.7 };
  A.skull = function (top) {
    const c0 = document.createElement('canvas'); c0.width = SK.w * SK.s; c0.height = SK.h * SK.s * 2; const c = c0.getContext('2d');
    const draw = (lit) => {
      c.save(); c.scale(SK.s, SK.s); if (lit) c.translate(0, SK.h); c.translate(-SK.x, -SK.y); c.lineJoin = 'round';
      const topLine = top.filter((p) => p.x < 1215);
      const shape = () => { c.beginPath(); c.moveTo(1262, 3372); c.quadraticCurveTo(1246, 3350, 1214, 3349); topLine.forEach((p) => c.lineTo(p.x, p.y)); [[384, 3510, 372, 3530], [372, 3552, 398, 3566], [430, 3578, 470, 3572], [560, 3556, 650, 3560], [740, 3562, 800, 3580], [840, 3596, 884, 3624], [930, 3640, 966, 3614], [1000, 3584, 1040, 3580], [1096, 3560, 1130, 3500], [1156, 3456, 1206, 3446], [1262, 3436, 1262, 3372]].forEach((q) => c.quadraticCurveTo(q[0], q[1], q[2], q[3])); c.closePath(); };
      const socket = () => blob(c, [830, 3420, 872, 3394, 926, 3402, 948, 3438, 930, 3476, 884, 3490, 842, 3468]);
      const fen = () => blob(c, [640, 3478, 700, 3448, 762, 3448, 780, 3478, 750, 3516, 690, 3524, 646, 3508]);
      const nos = () => blob(c, [436, 3520, 470, 3506, 506, 3508, 500, 3528, 464, 3538]);
      if (lit) {
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); topLine.forEach((p, i) => i ? c.lineTo(p.x, p.y + 5) : c.moveTo(p.x, p.y + 5)); c.stroke();
        c.lineWidth = 3; socket(); c.stroke(); fen(); c.stroke(); nos(); c.stroke(); c.beginPath(); c.moveTo(1180, 3400); c.quadraticCurveTo(1040, 3380, 980, 3440); c.quadraticCurveTo(960, 3520, 1010, 3560); c.moveTo(600, 3466); c.quadraticCurveTo(540, 3490, 520, 3540); c.stroke(); c.restore(); return;
      }
      const iv = (y0, y1, dk) => { c.fillStyle = lin(c, 0, y0, 0, y1, dk ? [[0, '#c4ab84'], [.5, '#93775a'], [1, '#4c382f']] : [[0, '#fff8e8'], [.3, '#efe0c0'], [.7, '#c9b088'], [1, '#8a6c50']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); };
      // 奥の角
      taper(c, [1060, 3336, 1130, 3262, 1230, 3200, 1262, 3118], 46, 3); iv(3110, 3340, true);
      // 下あご
      c.beginPath(); c.moveTo(1052, 3560); c.quadraticCurveTo(1030, 3640, 940, 3680); c.quadraticCurveTo(780, 3704, 620, 3672); c.quadraticCurveTo(480, 3650, 424, 3622); c.quadraticCurveTo(410, 3600, 440, 3598); c.quadraticCurveTo(600, 3622, 760, 3632); c.quadraticCurveTo(900, 3640, 960, 3590); c.quadraticCurveTo(1000, 3550, 1052, 3560); c.closePath(); iv(3560, 3700);
      const tooth = (x, y, h, w, dir) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .2, y + dir * h * .5, x + w * .4, y + dir * h); c.quadraticCurveTo(x + w, y + dir * h * .4, x + w, y); c.closePath(); c.fillStyle = lin(c, 0, y, 0, y + dir * h, [[0, '#e4d2ac'], [1, '#fffdf4']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); };
      for (let i = 0; i < 9; i++) tooth(468 + i * 42, 3606 + i * 3.2, 26 + (i % 3) * 6, 9, -1);
      // 頭
      shape(); iv(3320, 3620);
      c.save(); shape(); c.clip(); const r = U.rng(909);
      c.fillStyle = 'rgba(120,84,58,.18)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(420 + r() * 780, 3360 + r() * 250, 8 + r() * 34, 4 + r() * 12, r() * 3, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(88,58,42,.55)'; c.lineWidth = 2.2;[[1004, 3322, 990, 3360, 1010, 3392, 996, 3430], [760, 3374, 748, 3404, 762, 3430], [600, 3446, 604, 3476, 588, 3500, 600, 3530], [1120, 3344, 1104, 3400, 1116, 3440]].forEach((q) => { path(c, q, false); c.stroke(); });
      c.strokeStyle = 'rgba(255,252,240,.8)'; c.lineWidth = 5; c.beginPath(); topLine.forEach((p, i) => i ? c.lineTo(p.x, p.y + 7) : c.moveTo(p.x, p.y + 7)); c.stroke();
      c.fillStyle = rad(c, 890, 3452, 150, [[0, 'rgba(84,54,40,.62)'], [.5, 'rgba(96,64,46,.34)'], [1, 'rgba(96,64,46,0)']]); c.fillRect(700, 3290, 380, 330); c.fillStyle = rad(c, 706, 3492, 130, [[0, 'rgba(84,54,40,.45)'], [1, 'rgba(96,64,46,0)']]); c.fillRect(560, 3350, 290, 280);
      c.restore();
      const hole = (f) => { f(); c.fillStyle = '#170d13'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#8f7053'; c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); };
      hole(socket); hole(fen); hole(nos);
      c.strokeStyle = 'rgba(255,248,226,.75)'; c.lineWidth = 7; c.beginPath(); c.moveTo(822, 3412); c.quadraticCurveTo(880, 3374, 952, 3404); c.stroke();
      for (let i = 0; i < 9; i++) tooth(444 + i * 41, 3570 - Math.sin(i / 8 * 3) * 8, 30 + ((i + 1) % 3) * 9, 10, 1);
      // 手前の角・ほお
      taper(c, [1010, 3340, 1090, 3292, 1160, 3216, 1168, 3110], 58, 3); iv(3100, 3350); c.strokeStyle = 'rgba(110,78,54,.6)'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const t = .12 + i * .12; const x = U.lerp(1030, 1164, Math.pow(t, .8)), y = U.lerp(3336, 3130, Math.pow(t, 1.25)); c.beginPath(); c.moveTo(x - 20 + i * 2, y - 12); c.quadraticCurveTo(x, y + 6, x + 20 - i * 2.4, y + 10); c.stroke(); }
      taper(c, [1080, 3560, 1160, 3580, 1236, 3560], 34, 3); iv(3540, 3600);
      c.restore();
    };
    draw(false); draw(true); return c0;
  };

  /* ---- 毎こま描く、生きているもの ---- */
  const dcv = A.dyn = document.createElement('canvas'); dcv.width = 1024; dcv.height = 512; const dc = dcv.getContext('2d');
  A.CELL = 128; const DS = 2;                     // 1ます 128×128 world px
  A.dynUV = (i) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 256; return [(x + 1) / 1024, (y + 1) / 512, (x + 255) / 1024, (y + 255) / 512]; };
  A.clearDyn = () => { dc.setTransform(1, 0, 0, 1, 0, 0); dc.clearRect(0, 0, 1024, 512); };
  A.into = (i, f, flip) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 256; dc.save(); dc.beginPath(); dc.rect(x, y, 256, 256); dc.clip(); dc.setTransform(flip ? -DS : DS, 0, 0, DS, x + 128, y + 128); f(dc); dc.restore(); };

  /* 掘り手トト。原点は体の中心、足もとは y=+20 */
  A.toto = function (c, s) {
    const t = s.t, run = s.run, ph = s.ph, air = s.air, look = s.look;
    const bob = run ? Math.abs(Math.sin(ph)) * 2.2 : Math.sin(t * 2.2) * .7; const lean = U.clamp(s.vx * .0009, -.2, .2) * 1;
    c.save(); c.translate(0, 14 - bob); c.lineJoin = 'round'; c.lineCap = 'round';
    // 足
    const leg = (o, col) => { const a = air ? (o ? .7 : -.35) : run ? Math.sin(ph + (o ? Math.PI : 0)) * .85 : (o ? .12 : -.12); const lift = air ? 3 : run ? Math.max(0, Math.cos(ph + (o ? Math.PI : 0))) * 5 : 0; const fx = Math.sin(a) * 9 + (o ? 2 : -3), fy = 6 + bob - lift; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(o ? 2 : -3, -6); c.lineTo(fx, fy - 4); c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.fillStyle = '#7a4630'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx - 4.5, fy - 4); c.lineTo(fx + 3, fy - 4); c.quadraticCurveTo(fx + 8.4, fy - 1, fx + 7.4, fy + 1.6); c.lineTo(fx - 4.5, fy + 1.6); c.closePath(); c.fill(); c.stroke(); };
    leg(true, '#33415f'); leg(false, '#3f5075');
    c.rotate(lean);
    // せなかの袋
    blob(c, [-15, -26, -7, -29, -5, -12, -8, -5, -15, -7, -18, -16]); c.fillStyle = '#9a6a40'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    // 胴
    blob(c, [-9, -27, 8, -27, 11, -10, 8, -3, -8, -3, -11, -10]); c.fillStyle = lin(c, -10, -28, 11, -3, [[0, '#5b74a8'], [1, '#33456e']]); c.fill(); c.stroke();
    c.strokeStyle = '#e2b55a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8.5, -9); c.lineTo(9, -9); c.stroke();
    // 首まき
    c.fillStyle = '#d8453f'; c.strokeStyle = INK; c.lineWidth = 1.5; blob(c, [-10, -30, 0, -32, 11, -30, 10, -23, 0, -21, -9, -23]); c.fill(); c.stroke();
    // 頭
    const hx = 1.5, hy = -40 + (run ? Math.sin(ph * 2) * .6 : 0);
    c.beginPath(); c.ellipse(hx, hy + 1.5, 12.5, 11.5, 0, 0, TAU); c.fillStyle = '#f7d6b2'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(232,120,90,.5)'; c.beginPath(); c.ellipse(hx + 8.6, hy + 5.6, 2.4, 1.6, 0, 0, TAU); c.fill();
    const by = s.blink ? .5 : 2.5; c.fillStyle = '#2b1d22'; c.beginPath(); c.ellipse(hx + 5 + look[0] * 1.2, hy + 2 + look[1] * 1.4, 1.5, by, 0, 0, TAU); c.ellipse(hx + 10 + look[0] * .8, hy + 2 + look[1] * 1.4, 1.3, by, 0, 0, TAU); c.fill();
    if (s.happy) { c.strokeStyle = '#2b1d22'; c.lineWidth = 1.3; c.beginPath(); c.arc(hx + 7.4, hy + 5.4, 2.6, .2, 2.7); c.stroke(); }
    // 兜（ヘルメット）
    c.beginPath(); c.moveTo(hx - 14, hy); c.quadraticCurveTo(hx - 15, hy - 16, hx, hy - 16.5); c.quadraticCurveTo(hx + 14, hy - 16, hx + 14.5, hy - 3); c.quadraticCurveTo(hx + 18, hy - 2.4, hx + 18, hy - .4); c.lineTo(hx + 1, hy - 1.4); c.quadraticCurveTo(hx - 6, hy + 1, hx - 7, hy + 6); c.quadraticCurveTo(hx - 13, hy + 6, hx - 14, hy); c.closePath();
    c.fillStyle = lin(c, hx - 10, hy - 16, hx + 6, hy + 5, [[0, '#ffe08a'], [.5, '#f0ac3c'], [1, '#b4661f']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke();
    c.strokeStyle = 'rgba(140,76,24,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx - 3, hy - 16); c.quadraticCurveTo(hx + 2, hy - 9, hx + 2, hy - 2); c.stroke();
    c.beginPath(); c.arc(hx + 11, hy - 9.4, 4.4, 0, TAU); c.fillStyle = '#fff6cf'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    // つるはしと腕
    const base = Math.atan2(s.aim[1], s.aim[0]); let a = base; const w = s.swing;
    if (s.dig) a = base + (w > .5 ? U.lerp(.55, -1.25, (1 - w) * 2 * .55) : U.lerp(-1.25, .5, U.smooth(0, 1, 1 - w * 2)) * .8) - .15; else a = run ? -.95 + Math.sin(ph) * .12 : -1.12;
    c.save(); c.translate(4, -19); c.rotate(a);
    c.strokeStyle = INK; c.lineWidth = 5.4; c.beginPath(); c.moveTo(-4, 0); c.lineTo(29, 0); c.stroke(); c.strokeStyle = '#a8713f'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(22, -17); c.quadraticCurveTo(34, -6, 32, 0); c.quadraticCurveTo(34, 7, 25, 17); c.quadraticCurveTo(28, 6, 26, 0); c.quadraticCurveTo(28, -7, 22, -17); c.closePath(); c.fillStyle = lin(c, 22, -16, 34, 16, [[0, '#f3f6ff'], [.5, '#a9b6cf'], [1, '#64708f']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, 1); c.stroke(); c.strokeStyle = '#4b6192'; c.lineWidth = 4.2; c.stroke(); c.beginPath(); c.arc(11, .6, 3.4, 0, TAU); c.fillStyle = '#f7d6b2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
    c.restore(); c.restore();
  };
  /* まるまったアンモナイト（回る） */
  A.shell = function (c, r, ang, eye) {
    c.save(); c.rotate(ang); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = rad(c, -r * .3, -r * .35, r * 1.5, [[0, '#fff0cc'], [.45, '#e8a860'], [1, '#8a4630']]); c.fill(); c.strokeStyle = INK; c.lineWidth = r * .11; c.stroke();
    c.strokeStyle = 'rgba(80,36,28,.85)'; c.lineWidth = r * .10; c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * TAU * 2.2, q = r * (.06 + .92 * Math.pow(t, 1.25)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke();
    c.strokeStyle = 'rgba(80,36,28,.45)'; c.lineWidth = r * .06; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * .62, Math.sin(a) * r * .62); c.quadraticCurveTo(Math.cos(a + .12) * r * .8, Math.sin(a + .12) * r * .8, Math.cos(a + .1) * r * .95, Math.sin(a + .1) * r * .95); c.stroke(); }
    c.restore();
  };
  /* 仲間の骨たち。原点は体の中心、だいたい ±45 */
  A.pal = {
    mon(c, s) { // アンモナイト
      const w = Math.sin(s.t * 3) * 2; c.save(); c.translate(0, s.hop);
      for (let i = 0; i < 5; i++) { taper(c, [14, 12, 24 + i * 2, 14 + i * 2, 30 + Math.sin(s.t * 4 + i) * 3, 4 + i * 5], 5, 1.4); c.fillStyle = '#f0b9a0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke(); }
      A.shell(c, 21, -.4 + w * .02, false); c.beginPath(); c.arc(20, 6, 6.6, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(22, 6, s.blink ? .8 : 3, 0, TAU); c.fillStyle = '#221620'; c.fill(); c.restore();
    },
    chiki(c, s) { // 三葉虫
      c.save(); c.translate(0, 12 + s.hop); for (let i = 0; i < 7; i++) { const a = Math.sin(s.ph * 2 + i * 1.1) * 3; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-20 + i * 6, 2); c.lineTo(-22 + i * 6 + a, 10); c.stroke(); }
      for (let i = 0; i < 8; i++) { const x = -24 + i * 5.4, h = 10 + 7 * Math.sin((i + 1.2) / 9 * Math.PI); c.beginPath(); c.ellipse(x, 2, 5.4, h, .12, Math.PI, TAU); c.lineTo(x + 5, 4); c.lineTo(x - 5, 4); c.closePath(); c.fillStyle = i % 2 ? IV.a : IV.b; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); }
      c.beginPath(); c.ellipse(20, 2, 12, 16, 0, Math.PI, TAU); c.lineTo(32, 5); c.lineTo(9, 5); c.closePath(); ivory(c, 0, -14, 0, 6, 1.5); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(28, -6); c.quadraticCurveTo(38, -18, 44, -14 + Math.sin(s.t * 6) * 3); c.moveTo(25, -9); c.quadraticCurveTo(32, -24, 38, -24 + Math.sin(s.t * 6 + 1) * 3); c.stroke(); c.beginPath(); c.arc(23, -3, 4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(24.4, -3, s.blink ? .6 : 2, 0, TAU); c.fillStyle = '#221620'; c.fill(); c.restore();
    },
    hyui(c, s) { // 始祖鳥
      const f = s.fly ? Math.sin(s.t * 13) : Math.sin(s.t * 2) * .12 - .9; c.save(); c.translate(0, s.hop - 2);
      const wing = (o) => { c.save(); c.translate(-2, -4); c.rotate(-.2 + f * .75 * (o ? .85 : 1)); c.globalAlpha = o ? .75 : 1; for (let i = 0; i < 7; i++) { taper(c, [-6 - i * 5, -2 - i * 2.2, -10 - i * 6.2, 8 - i * 2, -12 - i * 7, 19 - i * 2.4], 5, 1.5); c.fillStyle = ['#7fd0c4', '#e9dfc3', '#f2a35e'][i % 3]; c.fill(); c.strokeStyle = 'rgba(58,39,34,.8)'; c.lineWidth = .9; c.stroke(); } bone(c, 0, 0, -20, -10, 4.4, 5); ivory(c, 0, -10, 0, 4, 1.2); bone(c, -20, -10, -42, -16, 3.6, 4); ivory(c, 0, -18, 0, -6, 1.2); c.restore(); };
      wing(true); taper(c, [-6, 4, -22, 8, -44, 4 + Math.sin(s.t * 5) * 3], 6, 1.2); ivory(c, 0, 0, 0, 10, 1.2); for (let i = 0; i < 6; i++) { taper(c, [-20 - i * 4, 6, -28 - i * 4, 0, -34 - i * 4, -2], 3, .8); c.fillStyle = i % 2 ? '#7fd0c4' : '#f2a35e'; c.fill(); }
      blob(c, [-10, -6, 4, -9, 12, -2, 6, 8, -8, 9, -14, 2]); ivory(c, 0, -8, 0, 9, 1.4); c.strokeStyle = 'rgba(80,50,36,.6)'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-8 + i * 5, -5); c.quadraticCurveTo(-5 + i * 5, 2, -8 + i * 5, 7); c.stroke(); }
      if (!s.fly) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 8); c.lineTo(-4, 20); c.lineTo(2, 21); c.moveTo(3, 7); c.lineTo(4, 20); c.lineTo(10, 21); c.stroke(); }
      taper(c, [8, -4, 16, -12, 20, -18], 6, 5); ivory(c, 0, -18, 0, -2, 1.2); blob(c, [14, -26, 24, -28, 32, -22, 44, -18, 32, -15, 22, -13, 14, -18]); ivory(c, 0, -28, 0, -13, 1.4); c.beginPath(); c.moveTo(30, -18.4); c.lineTo(43, -17.8); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(24, -21.4, 3.4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.arc(25, -21.4, s.blink ? .5 : 1.8, 0, TAU); c.fillStyle = '#221620'; c.fill();
      wing(false); c.restore();
    },
    gon(c, s) { // パキケファロサウルス
      const k = s.ph; c.save(); c.translate(-4, s.hop); const leg = (x, o) => { const a = s.run ? Math.sin(k + o) * .6 : .1; c.save(); c.translate(x, 2); c.rotate(a); bone(c, 0, 0, 5, 10, 5, 6); ivory(c, -4, 0, 8, 10, 1.3); bone(c, 5, 11, -1, 20, 4, 5); ivory(c, -4, 10, 8, 20, 1.2); bone(c, -1, 21, 8, 22, 3, 4); ivory(c, 0, 18, 0, 24, 1.1); c.restore(); };
      leg(-8, Math.PI); taper(c, [-10, -4, -28, -6, -48, -16 + Math.sin(s.t * 4) * 3], 11, 1.5); ivory(c, 0, -14, 0, 4, 1.4); blob(c, [-16, -10, 2, -16, 14, -10, 12, 2, -4, 8, -16, 2]); ivory(c, 0, -16, 0, 8, 1.5); c.strokeStyle = 'rgba(80,50,36,.65)'; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-10 + i * 5, -11); c.quadraticCurveTo(-6 + i * 5, -2, -10 + i * 5, 5); c.stroke(); }
      leg(-2, 0); bone(c, 12, -2, 18, 6, 3, 4); ivory(c, 0, -4, 0, 8, 1); taper(c, [8, -10, 18, -16, 22, -24], 9, 8); ivory(c, 0, -24, 0, -8, 1.3);
      blob(c, [16, -26, 40, -28, 48, -20, 44, -14, 28, -13, 18, -17]); ivory(c, 0, -28, 0, -13, 1.4); c.beginPath(); c.ellipse(26, -27, 12, 11.5, -.15, Math.PI, TAU); c.closePath(); c.fillStyle = lin(c, 14, -38, 38, -26, [[0, '#ffd9b0'], [1, '#d8733c']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();[[15, -26], [19, -23], [38, -28]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], 2.1, 0, TAU); c.fillStyle = IV.hi; c.fill(); c.lineWidth = 1; c.stroke(); });
      c.beginPath(); c.arc(33, -21.6, 3.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(34.2, -21.4, s.blink ? .5 : 1.8, 0, TAU); c.fillStyle = '#221620'; c.fill(); c.restore();
    },
    ruu(c, s) { // 首長竜
      const q = Math.sin(s.t * 2.4); c.save(); c.translate(-4, s.hop + 4); const fin = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a + q * .28); taper(c, [0, 0, -5, l * .5, -14, l], 9, 2.5); ivory(c, 0, 0, 0, l, 1.2); c.strokeStyle = 'rgba(80,50,36,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, l * .3); c.lineTo(-11, l * .9); c.stroke(); c.restore(); };
      c.globalAlpha = .8; fin(8, 2, -.25, 22); fin(-14, 2, .1, 18); c.globalAlpha = 1; taper(c, [-16, 0, -30, 2, -46, -4 + q * 4], 11, 1.6); ivory(c, 0, -6, 0, 6, 1.3); blob(c, [-20, -6, -2, -12, 16, -8, 20, 0, 8, 9, -12, 9, -22, 3]); ivory(c, 0, -12, 0, 9, 1.5); c.strokeStyle = 'rgba(80,50,36,.6)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-14 + i * 5.4, -8); c.quadraticCurveTo(-10 + i * 5.4, 0, -14 + i * 5.4, 7); c.stroke(); }
      taper(c, [14, -5, 27, -14, 27 + q * 2, -30, 36, -44 + q], 10, 6); ivory(c, 14, -44, 38, -4, 1.3); c.strokeStyle = 'rgba(80,50,36,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const t = i / 6; const x = U.lerp(20, 33, t) + Math.sin(t * 3) * 4, y = U.lerp(-8, -40, t); c.beginPath(); c.moveTo(x - 4, y - 1); c.lineTo(x + 4, y + 1); c.stroke(); }
      c.save(); c.translate(36, -46 + q); blob(c, [-7, -5, 4, -8, 14, -4, 21, 0, 12, 4, 0, 5, -7, 2]); ivory(c, 0, -8, 0, 5, 1.4); c.beginPath(); c.arc(4, -2.4, 3.1, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.arc(5, -2.3, s.blink ? .5 : 1.7, 0, TAU); c.fillStyle = '#221620'; c.fill(); c.restore(); fin(12, 5, -.5, 25); fin(-10, 6, -.05, 21); c.restore();
    },
    poro(c, s) { // 剣竜。背の板がハープになる
      c.save(); c.translate(-2, s.hop + 2); const leg = (x, o, h) => { const a = s.run ? Math.sin(s.ph + o) * .45 : 0; c.save(); c.translate(x, 0); c.rotate(a); bone(c, 0, 0, 1, h * .5, 5.4, 6); ivory(c, -4, 0, 6, h, 1.2); bone(c, 1, h * .55, 1, h, 4.6, 5.4); ivory(c, -4, 0, 6, h, 1.2); c.restore(); };
      leg(-14, 2, 19); leg(14, 4.2, 17); taper(c, [-18, -4, -34, 0, -50, -6 + Math.sin(s.t * 3) * 3], 12, 2); ivory(c, 0, -10, 0, 6, 1.3);[[-42, -4, -46, -17], [-47, -5, -55, -14]].forEach((p) => { taper(c, p, 4, .8); ivory(c, 0, p[3], 0, p[1], 1); });
      const pl = ['#ffb27a', '#ffd68a', '#a8e0c8', '#8cc8f0', '#c8a8f0', '#f2a0c0']; for (let i = 0; i < 6; i++) { const x = -21 + i * 7.6, y = -11 - 6 * Math.sin((i + .6) / 6 * Math.PI), h = 13 + 9 * Math.sin((i + .8) / 6.4 * Math.PI), sh = (s.ring || 0) * Math.sin(s.t * 40 + i) * 1.4; c.save(); c.translate(x + sh, y); c.rotate(-.35 + i * .11); path(c, [-5, 3, -6.4, -h * .45, 0, -h, 6.4, -h * .45, 5, 3]); c.fillStyle = lin(c, 0, -h, 0, 3, [[0, '#fff'], [.4, pl[i]], [1, IV.c]]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.restore(); }
      blob(c, [-22, -4, -8, -16, 8, -16, 22, -6, 18, 4, -2, 7, -20, 5]); ivory(c, 0, -16, 0, 7, 1.5); c.strokeStyle = 'rgba(80,50,36,.55)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-14 + i * 5.6, -11); c.quadraticCurveTo(-10 + i * 5.6, -2, -14 + i * 5.6, 5); c.stroke(); } leg(-8, 0, 20); leg(19, 2.4, 17);
      taper(c, [18, -5, 28, -3, 34, 1], 9, 7); ivory(c, 0, -8, 0, 5, 1.2); blob(c, [28, -4, 38, -5, 48, 1, 46, 6, 34, 7, 28, 3]); ivory(c, 0, -5, 0, 7, 1.4); c.beginPath(); c.arc(37, -.6, 3, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.1; c.stroke(); c.beginPath(); c.arc(38, -.4, s.blink ? .5 : 1.6, 0, TAU); c.fillStyle = '#221620'; c.fill(); c.restore();
    },
    baby(c, s) { // ちび竜
      const q = Math.sin(s.t * 9), z = Math.sin(s.t * 3); c.save(); c.translate(0, s.hop); const wing = (o) => { c.save(); c.translate(-2, -8); c.rotate((o ? -.2 : 0) - .5 + q * .55); path(c, [2, 2, -6, -20, -20, -38, -26, -24, -38, -24, -34, -12, -44, -6, -30, -2, -18, 4]); c.fillStyle = o ? '#c65a48' : '#f07a5c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.restore(); }; wing(true); taper(c, [-4, 5, -20, 16, -38, 12 + z * 5, -50, 0 + z * 7], 14, 1.8); c.fillStyle = '#f3b95e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
      blob(c, [-12, -8, 4, -12, 14, -4, 12, 8, -2, 13, -13, 7]); c.fillStyle = lin(c, 0, -12, 0, 13, [[0, '#ffdf8f'], [1, '#e08a3e']]); c.fill(); c.stroke(); blob(c, [4, -24, 14, -31, 27, -28, 36, -20, 50, -18, 52, -10, 38, -7, 20, -6, 6, -11]); c.fillStyle = lin(c, 0, -31, 0, -7, [[0, '#ffe6a4'], [1, '#e8984a']]); c.fill(); c.stroke(); taper(c, [10, -26, -1, -31, -10, -30], 6, 1); c.fillStyle = IV.a; c.fill(); c.stroke(); taper(c, [16, -29, 7, -37, -3, -38], 6, 1); c.fill(); c.stroke();
      c.beginPath(); c.arc(24, -20, 5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.arc(25.6, -20, s.blink ? .7 : 2.9, 0, TAU); c.fillStyle = '#28324f'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(26.6, -21.4, 1, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(50, -11); c.quadraticCurveTo(42, -8.6, 33, -10.6); c.stroke(); wing(false); c.restore();
    }
  };

  /* ---- 題字：骨の線で書いた「ほねおこし」。1画ずつの点列（100×100 のます） ---- */
  A.TITLE = [
    [[[50,8],[35,10],[29,20],[35,28],[50,30],[66,27],[71,19],[65,10],[50,8]],[[12,53],[88,53]],[[36,38],[36,53]],[[66,38],[66,53]],[[50,66],[33,70],[29,80],[36,90],[51,92],[66,88],[71,78],[65,70],[50,66]]],
    [[[12,10],[12,49],[41,49],[41,10]],[[12,29],[41,29]],[[59,10],[59,49],[88,49],[88,10]],[[59,29],[88,29]],[[12,74],[88,74]],[[36,63],[36,91]],[[65,63],[65,91]]],
    [[[8,19],[28,19],[28,73]],[[36,19],[56,19],[56,73]],[[72,12],[72,90]],[[72,49],[88,49]],[[91,12],[91,90]]],
    [[[50,13],[32,17],[28,29],[35,41],[50,44],[65,40],[72,28],[66,17],[50,13]],[[12,61],[88,61]],[[50,62],[50,91]]],
    [[[13,21],[57,21],[57,75]],[[83,12],[83,91]]]
  ];
  A.logo = function (cvs, w, h) {
    cvs.width = w; cvs.height = h; const c = cvs.getContext('2d'); const u = w / 5.3; const s = u / 100;
    const st = (o, f) => A.TITLE.forEach((ch, i) => { c.save(); c.translate(u * .14 + i * u * .995 + (i > 1 ? u * .12 : 0), h * .08 + Math.sin(i * 1.7) * u * .035); c.rotate((i - 2) * .012); c.scale(s, s); ch.forEach((k, j) => f(k, i, j)); c.restore(); });
    const curve = (k) => { c.beginPath(); c.moveTo(k[0][0], k[0][1]); if (k.length === 2) c.lineTo(k[1][0], k[1][1]); else { for (let i = 1; i < k.length - 1; i++) { const e = i === k.length - 2; const mx = e ? k[i + 1][0] : (k[i][0] + k[i + 1][0]) / 2, my = e ? k[i + 1][1] : (k[i][1] + k[i + 1][1]) / 2; c.quadraticCurveTo(k[i][0], k[i][1], mx, my); } } };
    const knob = (k, r) => { [[k[0], k[1]], [k[k.length - 1], k[k.length - 2]]].forEach(([p, q]) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]); for (const d of [-1, 1]) { const x = p[0] + Math.cos(a + d * 1.15) * 5.2, y = p[1] + Math.sin(a + d * 1.15) * 5.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(20,6,16,.55)'; c.shadowBlur = 16 * s; c.shadowOffsetY = 5 * s; st(0, (k) => { c.strokeStyle = c.fillStyle = '#2f1a22'; c.lineWidth = 17; curve(k); c.stroke(); knob(k, 8.4); }); c.shadowColor = 'transparent';
    st(0, (k) => { c.strokeStyle = c.fillStyle = '#c69a6a'; c.lineWidth = 11; curve(k); c.stroke(); knob(k, 5.6); });
    st(0, (k) => { c.save(); c.translate(-.6, -1.3); c.strokeStyle = c.fillStyle = '#f8ecd0'; c.lineWidth = 8.2; curve(k); c.stroke(); knob(k, 4.5); c.restore(); });
    st(0, (k) => { c.save(); c.translate(-1.4, -2.6); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; curve(k); c.stroke(); c.restore(); });
  };
})(window);
