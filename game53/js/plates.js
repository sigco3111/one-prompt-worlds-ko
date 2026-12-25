/* 夜光図譜 — 生きものの図版。すべてコードで描く（外部画像なし） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU;
  const D = YZ.DRAW = {};

  /* ==================== 一の海 ==================== */
  D.lily = function (p, v) {
    const R = p.rng, bend = [-10, 4, 14][v], arms = 11 + v;
    const stem = p.bez(0, 8, bend, -70, 0, -134, 18);
    // 根
    for (let i = -2; i <= 2; i++) p.taper(p.bez(i * 1.5, -4, i * 8, 0, i * 13 + R.range(-3, 3), 9, 6), 4, 1, { lw: .9, fill: '#7a3b34' });
    p.taper(stem, 8.5, 5.5, { fill: p.grad(-5, 0, 5, 0, [['#8a4438'], ['#f0a070'], ['#a4503c']]), lw: 1.1, glow: 'rgba(120,48,20,.35)' });
    for (let i = 1; i < 18; i++) { const q = stem[i], w = U.lerp(4.4, 3, i / 18); p.line(c => { c.moveTo(q[0] - w, q[1] - 1); c.quadraticCurveTo(q[0], q[1] + 2.4, q[0] + w, q[1] - 1); }, { lw: .9, fine: true, col: 'rgba(60,18,20,.6)' }); }
    for (let i = 0; i < 4; i++) { const q = stem[3 + i * 3], s = i % 2 ? 1 : -1; p.taper(p.bez(q[0] + s * 3, q[1], q[0] + s * 13, q[1] - 2, q[0] + s * 15, q[1] + 8, 7), 2, .7, { lw: .8, fill: '#c0684c' }); }
    // 腕（奥 → 手前）
    const order = []; for (let i = 0; i < arms; i++) order.push(i); order.sort((a, b) => Math.abs(b - (arms - 1) / 2) - Math.abs(a - (arms - 1) / 2));
    for (const i of order) {
      const t = i / (arms - 1) * 2 - 1, a = t * 1.32, len = 66 - Math.abs(t) * 9 + R.range(-4, 4);
      const bx = Math.sin(a) * 7, by = -138 - Math.cos(a) * 4;
      const mx = bx + Math.sin(a * 1.25) * len * .62, my = by - Math.cos(a * 1.15) * len * .55;
      const ex = bx + Math.sin(a * .92) * len * 1.05, ey = by - Math.cos(a * .8) * len;
      const arm = p.bez(bx, by, mx, my, ex, ey, 15);
      for (let k = 2; k < 15; k++) {
        const q = arm[k], q0 = arm[k - 1], dx = q[0] - q0[0], dy = q[1] - q0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, L = 9.5 * Math.sin(Math.PI * Math.pow(k / 16, .7)) + 2;
        for (const s of [-1, 1]) p.line(c => { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + nx * s * L * .6 + dx / l * 2, q[1] + ny * s * L * .6 + dy / l * 2, q[0] + nx * s * L + dx / l * 6, q[1] + ny * s * L + dy / l * 6); },
          { lw: .95, li: .62, col: 'rgba(255,' + (150 + k * 6) + ',' + (90 + k * 8) + ',.95)', glow: 'rgba(255,130,60,.42)' });
      }
      p.taper(arm, 4.2, 1.3, { lw: 1, fill: p.grad(0, -140, 0, -205, [['#e0683e'], ['#ffc27c'], ['#fff0c0']]), glow: 'rgba(255,140,70,.55)' });
      p.lamp(ex, ey, 2.1, '#ffd9a0', { a: .7, halo: 3 });
    }
    // 萼
    p.shape(c => { c.moveTo(-9, -146); c.quadraticCurveTo(-8, -130, 0, -126); c.quadraticCurveTo(8, -130, 9, -146); c.quadraticCurveTo(0, -153, -9, -146); }, { fill: p.rad(0, -142, 12, [['#fff1c8'], ['#ff9a58'], ['#a4442c']]), glow: 'rgba(255,170,90,.9)' });
    p.lamp(0, -143, 4.2, '#ffd08a', { halo: 4.5 });
  };

  D.coral = function (p, v) {
    const R = p.rng, segs = [], tips = [];
    const grow = (x, y, a, len, w, d) => {
      const bx = x + Math.sin(a) * len, by = y - Math.cos(a) * len, cx = x + Math.sin(a + R.range(-.35, .35)) * len * .5, cy = y - Math.cos(a) * len * .5;
      segs.push({ pts: p.bez(x, y, cx, cy, bx, by, 7), w0: w, w1: w * .74, d });
      if (d === 0) { tips.push([bx, by, w]); return; }
      const n = d > 2 ? 2 : (R() < .55 ? 2 : 3), sp = R.range(.42, .66);
      for (let i = 0; i < n; i++) grow(bx, by, a * .86 + U.lerp(-sp, sp, n > 1 ? i / (n - 1) : .5) + R.range(-.13, .13), len * R.range(.74, .9), w * .76, d - 1);
    };
    const base = [[-.55, 30], [0, 34], [.58, 30]];
    base.forEach((b, i) => grow((i - 1) * 7, 4, b[0] + (v - 1) * .08, b[1], 12.5, 3));
    segs.sort((a, b) => b.d - a.d);
    const paths = [];
    for (const s of segs) {
      paths.push(c => {
        const n = s.pts.length, L = [], Q = [];
        for (let i = 0; i < n; i++) {
          const a = s.pts[Math.max(0, i - 1)], b = s.pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = U.lerp(s.w0, s.w1, i / (n - 1)) * .5;
          L.push([s.pts[i][0] - dy * w, s.pts[i][1] + dx * w]); Q.push([s.pts[i][0] + dy * w, s.pts[i][1] - dx * w]);
        }
        c.moveTo(L[0][0], L[0][1]); L.forEach(q => c.lineTo(q[0], q[1])); for (let i = n - 1; i >= 0; i--) c.lineTo(Q[i][0], Q[i][1]); c.closePath();
      });
      const e = s.pts[s.pts.length - 1]; paths.push(c => c.arc(e[0], e[1], s.w1 * .52, 0, TAU));
    }
    const fill = p.grad(0, 0, 0, -140, [['#6d1f45'], ['#e0466c'], ['#ff8f8c'], ['#ffe0c4']]);
    p.union(paths, { fill, lw: 1.25 });
    if (p.m === 2) paths.forEach(f => p.shape(f, { lw: 0, cover: 0, glow: p.grad(0, 0, 0, -140, [['rgba(60,0,20,.1)'], ['rgba(255,60,90,.24)'], ['rgba(255,140,120,.42)']]) }));
    // ポリプの点と陰の彫り
    for (const s of segs) for (let i = 1; i < s.pts.length - 1; i++) {
      const q = s.pts[i], w = U.lerp(s.w0, s.w1, i / 6) * .5;
      p.line(c => { c.moveTo(q[0] + w * .15, q[1] + 1.5); c.lineTo(q[0] + w * .9, q[1] - .5); }, { lw: .8, fine: true, li: .8, col: 'rgba(80,10,40,.5)' });
      if (R() < .5) p.dot(q[0] - w * .4, q[1], .9, { fine: true, li: .9, col: 'rgba(255,240,220,.8)', glow: 'rgba(255,190,170,.5)' });
    }
    tips.forEach(t => p.lamp(t[0], t[1], 2.5 + t[2] * .1, '#ffb0a0', { a: .5, halo: 2.8 }));
  };

  D.anem = function (p, v) {
    const R = p.rng, hue = v ? ['#0d6a6c', '#46d0b4', '#d8fff0'] : ['#3d5a9c', '#7fd0e8', '#eafcff'];
    const tent = (n, y, len, spread, w, front) => {
      for (let i = 0; i < n; i++) {
        const t = (i + .5) / n * 2 - 1, a = t * spread + R.range(-.08, .08), L = len * R.range(.86, 1.1) * (1 - Math.abs(t) * .18), x0 = t * 25;
        const pts = p.bez(x0, y + (front ? 5 * (1 - t * t) : -4 * (1 - t * t)), x0 + Math.sin(a) * L * .55, y - L * .66, x0 + Math.sin(a * 1.35) * L, y - Math.cos(a) * L * .92, 12);
        p.taper(pts, w, w * .42, { lw: 1, fill: p.grad(0, y, 0, y - L, [[hue[0]], [hue[1]], [hue[2]]]), glow: p.grad(0, y, 0, y - L, [['rgba(0,0,0,0)'], ['rgba(60,200,180,.32)'], ['rgba(160,255,230,.75)']]) });
        const e = pts[12]; p.lamp(e[0], e[1], w * .42, hue[2], { a: .7, halo: 3 });
      }
    };
    tent(11, -52, 50, 1.2, 6.4, false);
    p.shape(c => { c.moveTo(-23, 4); c.bezierCurveTo(-20, -18, -22, -34, -30, -50); c.quadraticCurveTo(0, -62, 30, -50); c.bezierCurveTo(22, -34, 20, -18, 23, 4); c.closePath(); }, { fill: p.grad(-28, 0, 28, 0, [[hue[0]], [hue[1]], [hue[0]]]), glow: 'rgba(20,90,90,.28)' });
    p.engrave((u, w) => [U.lerp(-1, 1, w) * U.lerp(29, 21, Math.min(1, u * 1.2)), U.lerp(-50, 2, u)], (u, w) => .35 + .5 * Math.abs(w - .42), 13, { w: 1.1, seg: 10 });
    p.shape(c => c.ellipse(0, -51, 30, 9, 0, 0, TAU), { fill: p.rad(0, -51, 30, [[hue[2]], [hue[1]], [hue[0]]]), glow: p.rad(0, -51, 30, [['rgba(200,255,240,.9)'], ['rgba(70,220,190,.35)'], ['rgba(0,0,0,0)']]) });
    p.lamp(0, -52, 4.4, '#d8fff0', { halo: 5 });
    tent(9, -49, 42, 1.32, 6.8, true);
  };

  D.fan = function (p, v) {
    const R = p.rng, N = 17, H = 192, rays = [];
    const rad = t => H * (.86 + .14 * Math.cos(t * 2.2)) * (1 - .24 * t * t);
    for (let i = 0; i < N; i++) { const t = i / (N - 1) * 2 - 1, a = t * .98, L = rad(t) * R.range(.95, 1.03), pts = []; for (let k = 0; k <= 16; k++) { const s = k / 16, aa = a * Math.pow(s, .55) + Math.sin(s * 9 + i * 1.7) * .025; pts.push([Math.sin(aa) * L * s, -Math.cos(aa * .82) * L * s]); } rays.push(pts); }
    // 膜
    p.shape(c => { c.moveTo(0, 0); rays[0].forEach(q => c.lineTo(q[0], q[1])); rays.forEach(r => c.lineTo(r[16][0], r[16][1])); for (let k = 16; k >= 0; k--) c.lineTo(rays[N - 1][k][0], rays[N - 1][k][1]); c.closePath(); },
      { cover: .72, lw: 0, fill: p.rad(0, -90, 130, [['rgba(214,150,255,.62)'], ['rgba(150,80,220,.5)'], ['rgba(70,30,130,.42)']]), glow: p.rad(0, -100, 120, [['rgba(190,110,255,.36)'], ['rgba(60,20,120,.06)']]) });
    const col = 'rgba(236,200,255,.95)', gl = 'rgba(190,110,255,.5)';
    for (let k = 3; k <= 16; k++) for (let i = 0; i < N - 1; i++) { if (R() < .16) continue; const a = rays[i][k], b = rays[i + 1][Math.max(1, k - (i % 2 ? 1 : 0))]; p.line(c => { c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.5, b[0], b[1]); }, { lw: .85, fine: true, li: .85, col: 'rgba(220,180,255,.75)', glow: 'rgba(150,80,230,.34)' }); }
    rays.forEach((r, i) => { p.line(p.poly(r), { lw: i % 4 === 0 ? 2.3 : 1.25, li: .9, col, glow: gl }); });
    p.taper([[0, 8], [1, -10], [0, -26]], 11, 5, { fill: '#6a34a0', lw: 1.1 });
    rays.forEach((r, i) => { const q = r[16]; p.lamp(q[0], q[1], 1.9, '#e8c4ff', { a: .6, halo: 3 }); if (i % 3 === 1) { const m = r[9]; p.lamp(m[0], m[1], 2.1, '#f4dcff', { a: .7, halo: 4 }); } });
    p.halo(0, -108, 74, 'rgba(200,130,255,1)', .32);
  };

  D.pen = function (p, v) {
    const ax = p.bez(0, 10, v ? 12 : -8, -80, v ? -4 : 8, -178, 26);
    p.taper(ax.slice(0, 9), 10, 7, { fill: p.grad(-6, 0, 6, 0, [['#8a5a18'], ['#ffd98a'], ['#8a5a18']]) });
    for (let k = 25; k >= 7; k--) {
      const q = ax[k], t = (k - 7) / 18, L = 38 * Math.sin(Math.PI * Math.pow(U.clamp(t * .9 + .08, 0, 1), .75)) + 5;
      for (const s of [-1, 1]) {
        const tipx = q[0] + s * L, tipy = q[1] - L * .62;
        p.shape(c => { c.moveTo(q[0], q[1] + 4); c.quadraticCurveTo(q[0] + s * L * .62, q[1] + 5, tipx, tipy); c.quadraticCurveTo(q[0] + s * L * .42, q[1] - L * .34 - 2, q[0], q[1] - 5); c.closePath(); },
          { lw: 1, fill: p.grad(q[0], 0, tipx, 0, [['#c87a1c'], ['#ffd05a'], ['#fff3b8']]), glow: p.grad(q[0], 0, tipx, 0, [['rgba(90,40,0,.2)'], ['rgba(255,190,60,.55)']]) });
        for (let j = 1; j < 5; j++) { const u = j / 5; p.line(c => { c.moveTo(q[0] + s * L * u * .8, q[1] + 3 - L * .3 * u * u); c.lineTo(q[0] + s * L * (u * .86 + .1), q[1] - L * .5 * u - 4); }, { lw: .7, fine: true, col: 'rgba(120,60,0,.5)' }); }
        p.lamp(tipx, tipy, 1.5, '#fff0b0', { a: .6, halo: 3 });
      }
    }
    p.taper(ax.slice(6), 6, 2, { fill: '#fff0b0', lw: 1, glow: 'rgba(255,200,90,.7)' });
    p.lamp(ax[25][0], ax[25][1] - 2, 3, '#fff0b0', { halo: 4 });
  };

  /* ==================== 仲間 ==================== */
  D.fish = function (p, v) {
    const c1 = ['#2a5f9e', '#2f7f9a', '#4a58b0'][v], c2 = ['#bfeaff', '#c8fff0', '#d8dcff'][v];
    p.shape(c => { c.moveTo(-13, 0); c.lineTo(-23, -8.5); c.quadraticCurveTo(-19, 0, -23, 8.5); c.closePath(); }, { lw: .7, fill: c1, glow: 'rgba(60,140,220,.25)' });
    p.shape(c => { c.moveTo(-3, -7); c.quadraticCurveTo(-7, -12.5, -11, -11); c.lineTo(-8, -5); c.closePath(); }, { lw: .6, fill: c1 });
    p.shape(c => { c.moveTo(-15, 0); c.bezierCurveTo(-8, -9.5, 8, -10.5, 17, -4); c.quadraticCurveTo(21.5, -.5, 17.5, 3); c.bezierCurveTo(8, 9.5, -6, 8, -15, 0); c.closePath(); }, { lw: .85, fill: p.grad(0, -9, 0, 9, [[c1], ['#7cc4ea'], [c2]]), glow: 'rgba(40,110,190,.38)' });
    for (let i = 0; i < 4; i++) p.line(c => { c.moveTo(6 - i * 5, -6); c.quadraticCurveTo(3 - i * 5, 0, 6 - i * 5, 5); }, { lw: .5, fine: true, col: 'rgba(10,40,90,.45)' });
    p.shape(c => c.arc(13, -2.2, 3.7, 0, TAU), { lw: .8, fill: '#f6fdff', glow: 'rgba(190,240,255,.8)' });
    p.dot(13.9, -2.2, 1.9, { col: '#0a1630', li: .8 }); if (p.m === 2) { p.c.fillStyle = '#000'; p.c.beginPath(); p.c.arc(13.9, -2.2, 1.9, 0, TAU); p.c.fill(); }
    for (let i = 0; i < 6; i++) p.lamp(9 - i * 4, 4.9 - Math.abs(i - 1.6) * .75, 1.05, '#d8f6ff', { a: .95, halo: 3 });
  };

  /** 主人公：ちいさなチョウチンアンコウ。v 0=ふつう 1=まばたき 2=よろこび */
  D.anko = function (p, v) {
    const body = p.rad(8, -10, 46, [['#ffb27c'], ['#d8604c', .4], ['#7a2a50', .78], ['#43183f']]);
    // 尾びれ・背びれ
    p.shape(c => { c.moveTo(-24, 1); c.quadraticCurveTo(-36, -13, -43, -13); c.quadraticCurveTo(-37, 0, -42, 14); c.quadraticCurveTo(-34, 12, -24, 5); c.closePath(); }, { lw: 1.1, fill: p.grad(-24, 0, -43, 0, [['#c8564c'], ['#ffb488']]), glow: 'rgba(255,110,60,.18)' });
    for (let i = -1; i <= 1; i++) p.line(c => { c.moveTo(-26, 2 + i * 2); c.lineTo(-39, i * 8); }, { lw: .7, fine: true });
    p.shape(c => { c.moveTo(-6, -23); c.quadraticCurveTo(-13, -34, -22, -30); c.quadraticCurveTo(-20, -22, -18, -16); c.closePath(); }, { lw: 1, fill: '#d86a54' });
    // 胴
    p.shape(c => { c.moveTo(-27, 2); c.bezierCurveTo(-25, -20, -6, -29, 11, -25); c.bezierCurveTo(27, -21, 35, -8, 32, 6); c.bezierCurveTo(29, 20, 12, 28, -4, 26); c.bezierCurveTo(-19, 24, -27, 14, -27, 2); c.closePath(); }, { lw: 1.5, fill: body, glow: p.rad(10, -12, 40, [['rgba(255,140,70,.42)'], ['rgba(120,30,40,.1)'], ['rgba(0,0,0,0)']]) });
    p.engrave((u, w) => { const a = U.lerp(2.2, 5.3, u), r = U.lerp(.72, .96, w); return [2 + Math.cos(a) * 28 * r, 1 - Math.sin(a) * -25 * r]; }, u => .8 * (1 - Math.abs(u - .5)), 4, { w: .9, col: 'rgba(60,10,40,.45)' });
    p.shape(c => { c.moveTo(-14, 22); c.quadraticCurveTo(6, 30, 26, 14); c.quadraticCurveTo(8, 19, -14, 22); }, { lw: 0, fill: 'rgba(255,220,180,.28)' });
    // 口
    p.line(c => { c.moveTo(32, 5); if (v === 2) c.quadraticCurveTo(24, 17, 12, 9); else c.quadraticCurveTo(25, 12, 15, 8.5); }, { lw: 1.7, col: '#3a1030' });
    if (v !== 2) for (const q of [[28, 7.2], [22, 9.4]]) p.shape(c => { c.moveTo(q[0] - 1.8, q[1] + .4); c.lineTo(q[0], q[1] - 4); c.lineTo(q[0] + 1.8, q[1] - .3); c.closePath(); }, { lw: .6, fill: '#fff8ea' });
    p.shape(c => c.ellipse(8, 6, 4.4, 2.6, 0, 0, TAU), { lw: 0, fill: 'rgba(255,150,130,.65)' });
    // 目
    if (v === 0) {
      p.shape(c => c.ellipse(16, -7.5, 9.2, 9.8, 0, 0, TAU), { lw: 1.4, fill: p.rad(14, -10, 12, [['#ffffff'], ['#fff3d8'], ['#ffcf8a']]), glow: 'rgba(255,220,160,.5)' });
    } else if (v === 1) p.line(c => { c.moveTo(7.5, -6.5); c.quadraticCurveTo(16, -2, 24.5, -7); }, { lw: 2, col: '#3a1030' });
    else p.line(c => { c.moveTo(8, -5); c.quadraticCurveTo(16, -16, 24, -5.5); }, { lw: 2.2, col: '#3a1030' });
    // 胸びれ
    p.shape(c => { c.moveTo(-3, 6); c.quadraticCurveTo(-17, 5, -20, 15); c.quadraticCurveTo(-11, 19, -2, 13); c.closePath(); }, { lw: 1.1, fill: p.grad(-3, 0, -20, 0, [['#d8604c'], ['#ffc08e']]) });
    for (let i = 0; i < 3; i++) p.line(c => { c.moveTo(-5, 8 + i * 1.6); c.lineTo(-17, 9 + i * 3); }, { lw: .6, fine: true });
  };
  D.pupil = function (p) { p.shape(c => c.arc(0, 0, 4.9, 0, TAU), { lw: 0, fill: '#1c0c24' }); p.dot(1.6, -1.9, 1.7, { col: '#fff', glow: '#fff', li: 1 }); p.dot(-1.6, 1.6, .8, { col: 'rgba(255,220,180,.8)' }); };
  D.lantern = function (p) {
    p.shape(c => { c.moveTo(-3, -9); c.quadraticCurveTo(0, -12, 3, -9); c.lineTo(2.4, -7); c.lineTo(-2.4, -7); c.closePath(); }, { lw: .9, fill: '#8a3a30' });
    p.shape(c => c.ellipse(0, 1.5, 8.6, 9.2, 0, 0, TAU), { lw: 1.1, ink: 'rgba(150,60,20,.8)', fill: p.rad(-1.5, -.5, 10, [['#fffdf0'], ['#ffe39a', .5], ['#ff9c3c']]), glow: p.rad(0, 1, 10, [['#fff'], ['#ffd27a'], ['#ff8a30']]) });
    for (const x of [-4.6, 0, 4.6]) p.line(c => { c.moveTo(x * .5, -7); c.quadraticCurveTo(x * 1.5, 1.5, x * .5, 10.4); }, { lw: .7, col: 'rgba(190,90,30,.55)' });
  };

  /* ==================== 紋の灯・とざし ==================== */
  /** 紋の灯の台：花びらの輪と、暗い皿。まんなかの炎は wick を重ねる */
  D.lamp = function (p) {
    const gold = '#ffd98a';
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, x = Math.cos(a) * 26.5, y = Math.sin(a) * 26.5; p.shape(c => c.ellipse(x, y, 6.2, 5, a, 0, TAU), { lw: 1.1, li: .8, fill: '#c98a3c', ink: 'rgba(80,40,10,.8)', glow: 'rgba(255,190,90,.5)' }); }
    p.shape(c => c.arc(0, 0, 22.5, 0, TAU), { cover: .96, lw: 2, fill: p.rad(0, 0, 23, [['#fff0c0'], ['#eab058'], ['#7a4a18']]), glow: p.rad(0, 0, 22, [['#fff'], ['rgba(255,190,90,.8)'], ['rgba(120,60,10,.25)']]) });
    p.line(c => c.arc(0, 0, 18.4, 0, TAU), { lw: .8, li: .55, col: 'rgba(80,40,10,.8)' });
  };
  const FLAME = c => { c.moveTo(1, -16); c.bezierCurveTo(4.6, -9.5, 9.6, -4, 9.6, 3.6); c.bezierCurveTo(9.6, 9.6, 5.4, 13, 0, 13); c.bezierCurveTo(-5.4, 13, -9.6, 9.6, -9.6, 3.8); c.bezierCurveTo(-9.6, -.4, -7, -2.6, -6, -7); c.bezierCurveTo(-4, -5.2, -2.8, -4.4, -1.8, -5.4); c.bezierCurveTo(-.2, -7.4, -.4, -12, 1, -16); c.closePath(); };
  /** 炎：線画のうちは「まだ火のない炎」、灯ると金いろに燃える */
  D.wick = function (p) {
    p.shape(FLAME, { cover: .5, lw: 2.1, ink: 'rgba(140,60,10,.7)', fill: p.grad(0, -16, 0, 13, [['#fffbe8'], ['#ffdf8c'], ['#ff9a3a']]), glow: p.grad(0, -16, 0, 13, [['#fff'], ['#ffe6a6'], ['#ffae4a']]) });
    if (p.m === 0) { const c = p.c; p.lighter(() => { c.fillStyle = 'rgba(0,0,255,.30)'; c.beginPath(); FLAME(c); c.fill(); }); }
    p.shape(c => c.ellipse(0, 6.6, 3.4, 4.6, 0, 0, TAU), { cover: 0, lw: 1, li: .5, fill: '#fffef4', ink: 'rgba(255,170,70,.5)', glow: '#fff' });
  };
  /** とざしの紋章：かぎ穴のある、まるい錠 */
  D.seal = function (p) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.cos(a) * 40, y = Math.sin(a) * 40; p.shape(c => c.ellipse(x, y, 7.4, 6, a, 0, TAU), { lw: 1.2, li: .8, fill: '#8a5a8e', ink: 'rgba(40,16,50,.8)', glow: 'rgba(230,160,240,.35)' }); }
    p.shape(c => c.arc(0, 0, 37, 0, TAU), { cover: 1, lw: 2.6, fill: p.rad(0, 0, 38, [['#e8c0ee'], ['#9a62a8'], ['#4a2a5c']]), glow: p.rad(0, 0, 37, [['rgba(255,225,255,.8)'], ['rgba(200,130,220,.35)'], ['rgba(0,0,0,0)']]) });
    p.line(c => c.arc(0, 0, 31, 0, TAU), { lw: 1, li: .6, col: 'rgba(40,16,50,.8)' });
    p.shape(c => { c.arc(0, -5, 8.6, Math.PI * .72, Math.PI * 2.28); c.lineTo(8.4, 17); c.lineTo(-8.4, 17); c.closePath(); }, { cover: 1, lw: 2.2, fill: '#241230', ink: 'rgba(255,225,170,.8)', glow: 'rgba(0,0,0,0)' });
  };
  D.finger = function (p, v) {
    const pts = p.bez(0, 6, v ? 16 : -14, -80, v ? -10 : 12, -168, 22);
    p.taper(pts, 34, t => 34 * (1 - t * .72) * (1 + .06 * Math.sin(t * 30)), { lw: 1.4, fill: p.grad(0, 0, 0, -170, [['#4a2c6a'], ['#b07ad0'], ['#ffe2f4']]), glow: p.grad(0, 0, 0, -170, [['rgba(0,0,0,0)'], ['rgba(200,120,230,.28)'], ['rgba(255,210,240,.6)']]) });
    p.engrave((u, w) => { const q = pts[Math.round(u * 22)], r = 17 * (1 - u * .72); return [q[0] + (w * 2 - 1) * r, q[1]]; }, (u, w) => .75 * Math.abs(w - .35), 6, { w: 1.2, seg: 22 });
    for (let i = 2; i < 20; i += 2) { const q = pts[i], r = 17 * (1 - i / 22 * .72); p.shape(c => c.ellipse(q[0] + (v ? -1 : 1) * r * .5, q[1], r * .3, r * .2, 0, 0, TAU), { lw: .8, fill: '#ffe8f6', glow: 'rgba(255,200,240,.35)' }); }
    p.lamp(pts[22][0], pts[22][1] + 3, 4, '#ffe2f4', { a: .6 });
  };

  /* ==================== 刷る ==================== */
  YZ.printPlates = function () {
    const A = new YZ.Atlas(4096, 2048, 2);
    const K = YZ.KINDS;
    for (const k in K) {
      if (!D[k] || k === 'lamp') continue;
      const n = Math.max(1, k === 'anko' ? 3 : K[k].vars), ss = { fish: 3.4, anko: 3, jelly: 2.6, squid: 2.8, nocti: 2 }[k];
      for (let v = 0; v < n; v++) A.add(k + v, K[k].w * 1.12, K[k].h * 1.1, K[k].ax, K[k].ay, 77 + v * 131 + k.length * 17, p => D[k](p, v), ss);
    }
    A.add('pupil', 14, 14, .5, .5, 1, p => D.pupil(p), 4); A.add('lantern', 30, 30, .5, .5, 1, p => D.lantern(p), 4);
    A.add('lamp', 68, 68, .5, .5, 1, p => D.lamp(p), 2.6); A.add('wick', 26, 36, .5, .53, 1, p => D.wick(p), 3.2); A.add('seal', 98, 98, .5, .5, 1, p => D.seal(p), 2.2);
    for (let v = 0; v < 2; v++) A.add('finger' + v, 80, 186, .5, .95, 9 + v, p => D.finger(p, v), 1.7);
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);
