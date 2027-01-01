/* 絵筆。なめらかな曲線の図形・陰影・自然物を描くための道具 */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen = {};
  const TAU = Math.PI * 2;
  P.INK = '#3d2c50';
  // 点列をなめらかな曲線でつなぐ（Catmull-Rom）
  P.path = (c, p, closed = true, ten = 0.5) => {
    const n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    const g = i => closed ? p[(i + n) % n] : p[KM.clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), k = ten / 3 * 1;
      c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]);
    }
    if (closed) c.closePath();
  };
  P.shape = (c, p, fill, ink, lw = 3, closed = true, ten = 1) => { P.path(c, p, closed, ten); P.fs(c, fill, ink, lw); };
  P.fs = (c, fill, ink, lw = 3) => { if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  P.poly = (c, p, fill, ink, lw) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); P.fs(c, fill, ink, lw); };
  P.ell = (c, x, y, rx, ry, fill, ink, lw, rot = 0, a0 = 0, a1 = TAU) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, a0, a1); P.fs(c, fill, ink, lw); };
  P.rr = (c, x, y, w, h, r, fill, ink, lw) => { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); P.fs(c, fill, ink, lw); };
  P.line = (c, p, ink, lw = 3, ten = 1) => { P.path(c, p, false, ten); P.fs(c, null, ink, lw); };
  P.seg = (c, x0, y0, x1, y1, ink, lw = 3) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); P.fs(c, null, ink, lw); };
  P.q = (c, x0, y0, cx, cy, x1, y1, ink, lw = 3) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); P.fs(c, null, ink, lw); };
  P.lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; };
  P.rg = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; };
  P.hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  P.mix = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = s => Math.round(KM.lerp(x >> s & 255, y >> s & 255, k)); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); };
  P.at = (c, x, y, s, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) { if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s, s); } f(c); c.restore(); };
  P.clip = (c, pathFn, f) => { c.save(); pathFn(); c.clip(); f(); c.restore(); };
  // 影つきの切り絵レイヤー（背景の事前描画専用）
  P.cut = (c, f, blur = 18, dy = -4, col = 'rgba(40,20,60,.35)') => { c.save(); c.shadowColor = col; c.shadowBlur = blur * (c._s || 1); c.shadowOffsetY = dy * (c._s || 1); f(); c.restore(); };

  // ---- 光のにじみ（色ごとに一度だけ作って使いまわす） ----
  const glows = {};
  P.glowSprite = col => glows[col] || (glows[col] = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
    c.fillStyle = P.rg(c, 64, 64, 0, 64, [0, P.hex(col, .95)], [.18, P.hex(col, .55)], [.45, P.hex(col, .2)], [1, P.hex(col, 0)]); c.fillRect(0, 0, 128, 128); return cv;
  })());
  P.glow = (c, x, y, r, col = '#ffd98a', a = 1, add = true) => {
    if (a <= 0.01 || r <= 0) return; const o = c.globalCompositeOperation, al = c.globalAlpha;
    if (add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * KM.clamp(a, 0, 1);
    c.drawImage(P.glowSprite(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = al; c.globalCompositeOperation = o;
  };
  P.star = (c, x, y, r, n = 5, k = .5, rot = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  P.spark = (c, x, y, r, col, a = 1) => { const al = c.globalAlpha; c.globalAlpha = al * a; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, q = i % 2 ? r * .16 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q); } c.fill(); c.globalAlpha = al; };
  // 校章：だれも名前を知らない、五つのツノの形
  P.crest = (c, x, y, r, fill, ink, lw = 2) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .58 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } P.shape(c, p, fill, ink, lw, true, .72); };

  // ---- しずくの印（四つの性質） ----
  P.qIcon = (c, q, x, y, r, col) => {
    const k = KM.Q[q], f = col || k.col; c.save(); c.translate(x, y); c.scale(r / 20, r / 20);
    if (q === 'L') { c.fillStyle = f; c.beginPath(); c.arc(0, 0, 8.5, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.beginPath(); c.moveTo(-2.4, -11.5); c.lineTo(0, i % 2 ? -16 : -19.5); c.lineTo(2.4, -11.5); c.fill(); c.restore(); } }
    else if (q === 'H') { P.shape(c, [[0, -19], [6, -9], [13, 1], [11, 13], [0, 18], [-11, 13], [-13, 1], [-7, -4], [-4, -10]], f); P.shape(c, [[0, -4], [6, 6], [4, 13], [-4, 13], [-6, 6]], 'rgba(255,245,205,.75)'); }
    else if (q === 'W') { P.shape(c, [[-13, 16], [13, 16], [15, 12], [9, -5], [-9, -5], [-15, 12]], f, null, 0, true, .55); P.ell(c, 0, -10, 6.5, 6.5, null, f, 4); }
    else { P.ell(c, -8, 11, 6.5, 5, f, null, 0, -.3); P.ell(c, 10, 7, 6.5, 5, f, null, 0, -.3); P.seg(c, -2.5, 10, -2.5, -13, f, 3.4); P.seg(c, 15.5, 6, 15.5, -17, f, 3.4); P.poly(c, [[-4, -14], [17, -18.5], [17, -11], [-4, -6.5]], f); }
    c.restore();
  };

  // ---- 自然と建物 ----
  P.cloud = (c, x, y, w, h, top, bot, rnd, n = 7) => {
    const pts = []; for (let i = 0; i <= n; i++) { const k = i / n, e = Math.sin(k * Math.PI); pts.push([x - w / 2 + w * k, y - h * e * (.65 + rnd() * .5) - (i % 2 ? h * .12 : 0)]); }
    c.beginPath(); c.moveTo(x - w / 2, y);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - h * .28; c.quadraticCurveTo(KM.lerp(a[0], mx, .3), my, b[0], b[1]); }
    c.quadraticCurveTo(x, y + h * .3, x - w / 2, y); c.closePath(); c.fillStyle = P.lg(c, 0, y - h * 1.2, 0, y + h * .2, top, bot); c.fill();
  };
  P.hill = (c, pts, bottom, fill) => { c.beginPath(); P.path(c, pts, false, 1); c.lineTo(pts[pts.length - 1][0], bottom); c.lineTo(pts[0][0], bottom); c.closePath(); c.fillStyle = fill; c.fill(); };
  P.leafBlob = (c, x, y, r, cols, rnd, n = 22) => {
    for (let k = 0; k < cols.length; k++) for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * (1 - k * .16), s = r * rnd.r(.16, .3) * (1 - k * .18);
      P.ell(c, x + Math.cos(a) * d - k * r * .12, y + Math.sin(a) * d * .82 - k * r * .16, s, s * .84, cols[k]);
    }
  };
  P.leaves = (c, x, y, w, h, cols, rnd, n) => { for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, s = rnd.r(5, 12), a = rnd.r(-1, 1); c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = rnd.pick(cols); c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .7, s, 0); c.quadraticCurveTo(0, s * .7, -s, 0); c.fill(); c.restore(); } };
  P.tree = (c, x, y, h, trunk, cols, rnd) => {
    P.shape(c, [[x - h * .06, y], [x - h * .035, y - h * .3], [x - h * .05, y - h * .6], [x + h * .05, y - h * .6], [x + h * .035, y - h * .3], [x + h * .07, y]], trunk);
    P.leafBlob(c, x, y - h * .72, h * .3, cols, rnd, 20); P.leafBlob(c, x - h * .2, y - h * .58, h * .19, cols, rnd, 14); P.leafBlob(c, x + h * .2, y - h * .6, h * .2, cols, rnd, 14);
  };
  P.pine = (c, x, y, h, col, col2) => { for (let i = 0; i < 4; i++) { const w = h * (.16 + i * .075), t = y - h + i * h * .22; P.shape(c, [[x, t], [x + w * .55, t + h * .22], [x + w, t + h * .34], [x, t + h * .3], [x - w, t + h * .34], [x - w * .55, t + h * .22]], i % 2 ? col2 : col, null, 0, true, .8); } P.rr(c, x - h * .025, y - h * .06, h * .05, h * .08, 2, '#4a3548'); };
  P.grass = (c, x0, x1, y, h, cols, rnd, n) => { for (let i = 0; i < n; i++) { const x = rnd.r(x0, x1), g = h * rnd.r(.5, 1.1), b = rnd.r(-.4, .4) * g, yy = y + rnd.r(0, h * .5); c.fillStyle = rnd.pick(cols); c.beginPath(); c.moveTo(x - 2.4, yy); c.quadraticCurveTo(x, yy - g * .6, x + b, yy - g); c.quadraticCurveTo(x + 2, yy - g * .5, x + 2.4, yy); c.fill(); } };
  P.flower = (c, x, y, r, col, mid = '#ffe9a8', n = 5, rot = 0) => { for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; P.ell(c, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, r * .36, col, null, 0, a); } P.ell(c, x, y, r * .3, r * .3, mid); };
  P.stones = (c, x, y, w, h, cols, line, rnd, rowH = 26) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = line; c.fillRect(x, y, w, h);
    for (let r = 0, yy = y; yy < y + h; r++, yy += rowH) { let xx = x - rnd() * rowH * 1.6; while (xx < x + w) { const ww = rowH * rnd.r(1.3, 2.5); P.rr(c, xx + 1.4, yy + 1.4, ww - 2.8, rowH - 2.8, 5, rnd.pick(cols)); xx += ww; } } c.restore();
  };
  P.planks = (c, x, y, w, h, cols, line, rnd, pw = 44, horiz = false) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const L = horiz ? h : w; for (let k = 0; k < L; k += pw) {
      c.fillStyle = rnd.pick(cols); horiz ? c.fillRect(x, y + k, w, pw) : c.fillRect(x + k, y, pw, h); c.strokeStyle = line; c.lineWidth = 2; c.beginPath(); horiz ? (c.moveTo(x, y + k), c.lineTo(x + w, y + k)) : (c.moveTo(x + k, y), c.lineTo(x + k, y + h)); c.stroke();
      c.globalAlpha = .25; c.lineWidth = 1.2; for (let j = 0; j < 3; j++) { const o = rnd.r(6, pw - 6); c.beginPath(); if (horiz) { const a = x + rnd() * w * .6; c.moveTo(a, y + k + o); c.quadraticCurveTo(a + 80, y + k + o + rnd.r(-5, 5), a + 170, y + k + o); } else { const a = y + rnd() * h * .6; c.moveTo(x + k + o, a); c.quadraticCurveTo(x + k + o + rnd.r(-5, 5), a + 60, x + k + o, a + 130); } c.stroke(); } c.globalAlpha = 1;
    } c.restore();
  };
  // とがりアーチの形
  P.gothic = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * .62); c.quadraticCurveTo(x + w * .04, y + w * .2, x + w / 2, y); c.quadraticCurveTo(x + w * .96, y + w * .2, x + w, y + w * .62); c.lineTo(x + w, y + h); c.closePath(); };
  P.arch = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); };
  // 紙のざらつき
  let grain;
  P.grain = (c, x, y, w, h, a = .05) => {
    if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 256; const g = grain.getContext('2d'), im = g.createImageData(256, 256), r = KM.rng(7); for (let i = 0; i < im.data.length; i += 4) { const v = r() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = r() * 60; } g.putImageData(im, 0, 0); }
    c.save(); c.globalAlpha = a * 4; c.fillStyle = c.createPattern(grain, 'repeat'); c.globalCompositeOperation = 'soft-light'; c.fillRect(x, y, w, h); c.restore();
  };
  P.vignette = (c, x, y, w, h, col = '40,20,70', a = .4) => { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(w / 2, h / 2); c.fillStyle = P.rg(c, 0, 0, .55, 1.42, `rgba(${col},0)`, `rgba(${col},${a})`); c.fillRect(-1, -1, 2, 2); c.restore(); };
  P.shadow = (c, x, y, rx, ry, a = .25) => { c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = P.rg(c, 0, 0, 0, 1, `rgba(35,18,55,${a})`, `rgba(35,18,55,${a * .75})`, 'rgba(35,18,55,0)'); c.fillRect(-1, -1, 2, 2); c.restore(); };
  // 空島の学校の遠景シルエット
  P.schoolFar = (c, x, y, s, wall, roof, lit) => {
    P.at(c, x, y, s, 0, () => {
      const tw = (x, w, h, r) => { P.poly(c, [[x, 0], [x, -h], [x + w, -h], [x + w, 0]], wall); P.shape(c, [[x - w * .2, -h + 2], [x + w * .3, -h - r * .55], [x + w / 2, -h - r], [x + w * .7, -h - r * .55], [x + w * 1.2, -h + 2]], roof, null, 0, true, .5); if (lit) for (let i = 0; i < Math.floor(h / 42); i++) { P.gothic(c, x + w * .34, -h + 16 + i * 40, w * .32, 18); c.fillStyle = lit; c.fill(); } };
      tw(-120, 46, 90, 50); tw(70, 50, 110, 60); P.poly(c, [[-90, 0], [-90, -70], [90, -70], [90, 0]], wall); P.poly(c, [[-98, -68], [-78, -104], [80, -104], [98, -68]], roof); tw(-30, 60, 170, 80); tw(120, 34, 200, 60); tw(-160, 30, 60, 40);
      if (lit) for (let i = 0; i < 6; i++) { P.gothic(c, -80 + i * 28, -56, 12, 24); c.fillStyle = lit; c.fill(); }
    });
  };
})();
