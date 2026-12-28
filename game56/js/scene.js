/* 舞台・町・題字の場面を描く。座標は 1280×720。 */
(function (root) {
  'use strict';
  const A = root.Art, { mk, bench, TAU } = A;
  const W = 1280, H = 720, INK = '#150e17';
  const MINCHO = '"Noto Serif KR","Nanum Myeongjo","Malgun Gothic","Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","BIZ UDPMincho",serif';
  const GOTHIC = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Yu Gothic UI","Hiragino Sans","Noto Sans JP","Meiryo",sans-serif';
  const CLS = ['#6fb7a6', '#dca94a', '#dd4a32'];
  const PAL = {
    toro: { sky: ['#123c4c', '#2a7278', '#e9a65a'], far: '#1d5a63', mid: '#143f49', near: '#0f2a33', lamp: '#58c4bd', paper: ['#d9f1dc', '#6fb9ac'], glow: '88,196,189' },
    osumi: { sky: ['#2c1838', '#7a3265', '#f0a487'], far: '#6b2f5c', mid: '#4a2144', near: '#2c1530', lamp: '#e27ab0', paper: ['#fde3ea', '#d487ae'], glow: '226,122,176' },
    tetsu: { sky: ['#0b1230', '#1f3470', '#d4643f'], far: '#24386f', mid: '#162450', near: '#0d1532', lamp: '#6f95f0', paper: ['#dfe8ff', '#7b97dc'], glow: '111,149,240' },
    ookage: { sky: ['#07050d', '#1d1433', '#5b3a5c'], far: '#1a1330', mid: '#120d22', near: '#0a0713', lamp: '#b691f0', paper: ['#e6dbf6', '#8169b0'], glow: '182,145,240' }
  };
  let RS = 2; /* 描画の細かさ */
  const caches = {};
  function setScale(s) { if (Math.abs(s - RS) > .01) { RS = s; for (const k in caches) delete caches[k]; } }
  function layer(key, w, h, f) { if (caches[key]) return caches[key]; const c = mk(w * RS, h * RS), x = c.getContext('2d'); x.scale(RS, RS); f(x); return (caches[key] = c); }
  const lin = (x, x0, y0, x1, y1, cs) => { const g = x.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (cs.length - 1), Array.isArray(c) ? c[1] : c)); return g; };
  function rng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function glowSprite(rgb) { return layer('glow' + rgb, 128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},.95)`); g.addColorStop(.25, `rgba(${rgb},.42)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); }
  function glow(ctx, x, y, r, rgb, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a === undefined ? 1 : Math.max(0, Math.min(1, a)); ctx.drawImage(glowSprite(rgb), x - r, y - r, r * 2, r * 2); ctx.restore(); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function paperShade(x) { x.shadowColor = 'rgba(0,0,0,.42)'; x.shadowBlur = 14 * RS; x.shadowOffsetY = 5 * RS; }
  function hills(x, y, amp, col, seed, h) { const r = rng(seed), p = [[-40, h || H, 1]]; for (let i = 0; i <= 9; i++) p.push([-30 + i * 150, y - r() * amp]); p.push([W + 40, h || H, 1]); A.smooth(x, p); x.fillStyle = col; x.fill(); }
  function mist(x, y, w, h, col) { x.fillStyle = col; rr(x, y[0], y[1], w, h, h / 2); x.fill(); }
  /* 切り絵の家。lit は窓の明かり */
  function house(x, bx, by, w, h, col, win, seed) {
    const r = rng(seed || 7), e = w * .13;
    x.fillStyle = col; x.fillRect(bx, by - h, w, h);
    A.smooth(x, [[bx - e, by - h + 4, 1], [bx + w * .12, by - h - w * .14], [bx + w * .24, by - h - w * .28, 1], [bx + w * .76, by - h - w * .28, 1], [bx + w * .88, by - h - w * .14], [bx + w + e, by - h + 4, 1]]); x.fill();
    if (!win) return;
    const n = Math.max(1, Math.round(w / 34)), rows = Math.max(1, Math.round(h / 46));
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      if (r() < .22) continue; const cw = w / n, wx = bx + i * cw + cw * .22, wy = by - h + 12 + j * (h - 10) / rows, ww = cw * .56, wh = Math.min(26, h / rows * .56);
      x.fillStyle = win; x.fillRect(wx, wy, ww, wh); x.fillStyle = col; x.fillRect(wx + ww / 2 - .8, wy, 1.6, wh); x.fillRect(wx, wy + wh * .48, ww, 1.4);
    }
  }
  function grain(x, w, h, a, seed) { const r = rng(seed || 3); for (let i = 0; i < w * h / 260; i++) { x.fillStyle = r() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; const px = r() * w, py = r() * h, l = 4 + r() * 26; x.fillRect(px, py, l, .6); } }

  const BG = {
    toro: x => {
      const P = PAL.toro; x.fillStyle = lin(x, 0, 0, 0, 350, P.sky); x.fillRect(0, 0, W, H);
      mist(x, [-60, 150], 420, 16, 'rgba(255,235,200,.16)'); mist(x, [220, 178], 520, 12, 'rgba(255,235,200,.13)'); mist(x, [840, 130], 560, 18, 'rgba(255,235,200,.13)');
      x.save(); paperShade(x); hills(x, 300, 70, P.far, 5); hills(x, 338, 34, '#19505a', 12); x.restore();
      x.fillStyle = lin(x, 0, 340, 0, 446, ['#d8a05a', '#2c6b70', '#123640']); x.fillRect(0, 346, W, 110);
      const r = rng(9); for (let i = 0; i < 90; i++) { const y = 350 + r() * 90; x.fillStyle = r() < .5 ? 'rgba(255,214,140,.32)' : 'rgba(10,36,44,.34)'; rr(x, r() * W, y, 20 + r() * 90, 1.6 + (y - 350) / 50, 1); x.fill(); }
      x.save(); paperShade(x); for (const [a, w, h, s] of [[-30, 120, 88, 3], [96, 86, 60, 4], [1120, 110, 78, 8], [1030, 84, 56, 9]]) house(x, a, 372, w, h, P.mid, 'rgba(244,190,96,.8)', s);
      x.strokeStyle = P.near; x.lineWidth = 10; x.beginPath(); x.moveTo(500, 382); x.quadraticCurveTo(640, 316, 780, 382); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(500, 362); x.quadraticCurveTo(640, 294, 780, 362); x.stroke(); for (let i = 0; i <= 8; i++) { const t = i / 8, X = 500 + 280 * t, Y = 382 - 66 * 2 * t * (1 - t); x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - 20); x.stroke(); }
      x.restore();
      const g = bench(x, P.near); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const bx = s < 0 ? -6 + i * 21 : W + 6 - i * 21, l = 120 + r() * 150 - i * 9; g.taper([[bx, -8, 2.6], [bx - s * 12, l * .5, 1.8], [bx - s * (22 + r() * 16), l, .5]]); for (let j = 1; j < 9; j++) { const yy = l * j / 9; g.taper([[bx - s * 12 * j / 6, yy, 1.6], [bx - s * (12 * j / 6 + 12), yy + 15, .4]]); } }
    },
    osumi: x => {
      const P = PAL.osumi; x.fillStyle = lin(x, 0, 0, 0, 440, P.sky); x.fillRect(0, 0, W, H);
      mist(x, [120, 210], 700, 20, 'rgba(255,220,225,.13)'); mist(x, [620, 176], 700, 14, 'rgba(255,220,225,.13)');
      x.save(); paperShade(x); for (let i = 0; i < 9; i++) house(x, 380 + i * 62, 440, 58, 70 + (i * 37 % 50), P.far, 'rgba(255,196,130,.55)', 20 + i);
      for (const [a, w, h, s] of [[-60, 210, 236, 2], [140, 150, 170, 5], [1010, 150, 180, 6], [1150, 210, 246, 7]]) house(x, a, 440, w, h, P.mid, 'rgba(255,184,120,.72)', s); x.restore();
      const cols = [['#d9577f', '#f6c9b0'], ['#f0c15a', '#a5437f'], ['#5a3a86', '#f0c15a'], ['#efe0e6', '#d9577f'], ['#a5437f', '#f6d7e4']];
      x.save(); paperShade(x); x.strokeStyle = P.near; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(640, 104, W, 60); x.stroke();
      [28, 92, 156, 1100, 1164, 1228].forEach((X, i) => { const c = cols[i % 5], top = 64 + 38 * (1 - Math.pow((X - 640) / 640, 2)), l = 150 + (i * 53 % 90); x.fillStyle = c[0]; x.fillRect(X, top, 40, l); x.shadowColor = 'transparent'; x.fillStyle = c[1]; for (let y = 10; y < l - 8; y += 26) { if (i % 3 === 0) { x.beginPath(); x.arc(X + 20, top + y + 8, 8, 0, TAU); x.fill(); x.fillStyle = c[0]; x.beginPath(); x.arc(X + 20, top + y + 8, 4, 0, TAU); x.fill(); x.fillStyle = c[1]; } else if (i % 3 === 1) { x.beginPath(); x.moveTo(X + 20, top + y - 4); x.lineTo(X + 34, top + y + 8); x.lineTo(X + 20, top + y + 20); x.lineTo(X + 6, top + y + 8); x.fill(); } else x.fillRect(X + 4, top + y, 32, 7); } paperShade(x); });
      x.restore();
    },
    tetsu: x => {
      const P = PAL.tetsu; x.fillStyle = lin(x, 0, 0, 0, 460, P.sky); x.fillRect(0, 0, W, H);
      const r = rng(31); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(230,236,255,${.2 + r() * .6})`; x.beginPath(); x.arc(r() * W, r() * 260, .6 + r() * 1.3, 0, TAU); x.fill(); }
      for (const [a, b, w, h] of [[-80, 214, 560, 22], [260, 246, 620, 15], [820, 190, 560, 20], [980, 226, 420, 12]]) mist(x, [a, b], w, h, 'rgba(255,170,130,.16)');
      const roof = (y, amp, col, line, seed) => { const q = rng(seed); let X = -60; x.save(); paperShade(x); while (X < W + 40) { const w = 170 + q() * 150, h = amp * (.7 + q() * .6); A.smooth(x, [[X - 14, y + 30, 1], [X + w * .2, y - h * .45], [X + w * .34, y - h, 1], [X + w * .66, y - h, 1], [X + w * .8, y - h * .45], [X + w + 14, y + 30, 1], [X + w, H, 1], [X, H, 1]]); x.fillStyle = col; x.fill(); x.save(); x.shadowColor = 'transparent'; x.clip(); x.strokeStyle = line; x.lineWidth = 2; for (let k = -2; k < 14; k++) { x.beginPath(); x.moveTo(X + w * .34 + (k - 1) * w * .06, y - h); x.quadraticCurveTo(X + w * .2 + k * w * .07, y - h * .4, X - 30 + k * (w + 60) / 11, y + 40); x.stroke(); } x.restore(); x.fillRect(X + w * .33, y - h - 7, w * .34, 9); X += w * .92; } x.restore(); };
      roof(340, 60, P.far, 'rgba(10,18,46,.4)', 4); roof(392, 74, P.mid, 'rgba(90,120,200,.26)', 14);
      x.fillStyle = P.near; x.fillRect(620, 206, 10, 140); x.beginPath(); x.moveTo(596, 224); x.lineTo(654, 214); x.lineTo(654, 234); x.fill(); x.fillRect(596, 200, 58, 5);
      roof(452, 44, P.near, 'rgba(110,140,220,.2)', 22);
    },
    ookage: x => {
      const P = PAL.ookage; x.fillStyle = lin(x, 0, 0, 0, 450, P.sky); x.fillRect(0, 0, W, H);
      x.save(); paperShade(x); const g = bench(x, P.far); for (const s of [-1, 1]) { const c = 640 + s * 520; for (let i = 0; i < 4; i++) { const w = 220 - i * 40, y = 440 - i * 86; g.poly([[c - w / 2, y], [c + w / 2, y], [c + w * .4, y - 60], [c - w * .4, y - 60]]); g.body([[c - w * .66, y - 52, 1], [c - w * .3, y - 74], [c, y - 84], [c + w * .3, y - 74], [c + w * .66, y - 52, 1], [c, y - 60]]); } } x.restore();
      const r = rng(77);
      for (let k = 0; k < 7; k++) { x.strokeStyle = 'rgba(200,170,240,.14)'; x.lineWidth = 1; const y = 40 + k * 46, sag = 40 + r() * 30; x.beginPath(); x.moveTo(-10, y); x.quadraticCurveTo(640, y + sag * 2, W + 10, y); x.stroke(); for (let i = 0; i < 30; i++) { const t = (i + r() * .6) / 30, X = t * W, Y = y + sag * 4 * t * (1 - t) + 5, z = 2 + r() * 2.6; const gr = x.createRadialGradient(X, Y, 0, X, Y, z * 5); gr.addColorStop(0, `rgba(255,214,140,${.28 + r() * .3})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.fillRect(X - z * 5, Y - z * 5, z * 10, z * 10); x.fillStyle = 'rgba(255,226,160,.8)'; x.beginPath(); x.ellipse(X, Y, z * .8, z, 0, 0, TAU); x.fill(); } }
      hills(x, 420, 26, P.near, 41);
    }
  };
  function duelBG(id) {
    return layer('bg' + id, W, H, x => {
      BG[id](x); const P = PAL[id];
      /* 舞台の床と、手もとの暗がり */
      x.save(); paperShade(x); x.shadowOffsetY = -4 * RS; x.fillStyle = lin(x, 0, 430, 0, 462, ['#5a3322', '#2c1814']); x.fillRect(-20, 430, W + 40, 40); x.restore();
      x.fillStyle = 'rgba(255,210,150,.22)'; x.fillRect(0, 430, W, 1.6);
      x.fillStyle = lin(x, 0, 446, 0, 720, ['#1c1119', '#120b13']); x.fillRect(0, 446, W, 274);
      for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,220,180,.014)'; x.fillRect(0, 446 + i * 24, W, 1); }
      const v = x.createRadialGradient(640, 260, 280, 640, 300, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,4,12,.62)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
      grain(x, W, 440, .018, 11);
    });
  }

  /* ---------- 幕（思い紙） ---------- */
  function paperPanel(key, w, h, c0, c1) {
    return layer('paper' + key, w, h, x => {
      const g = x.createRadialGradient(w * .5, h * .6, 10, w * .5, h * .55, w * .72); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const r = rng(w + h); for (let i = 0; i < 260; i++) { x.strokeStyle = r() < .6 ? 'rgba(255,255,255,.13)' : 'rgba(90,50,30,.08)'; x.lineWidth = .5 + r() * .8; const a = r() * w, b = r() * h, t = r() * TAU, l = 6 + r() * 34; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(t) * l * .5 + 4, b + Math.sin(t) * l * .5, a + Math.cos(t + .5) * l, b + Math.sin(t + .5) * l); x.stroke(); }
    });
  }
  function frame(ctx, x, y, w, h, floor) {
    floor = floor || 436;
    ctx.fillStyle = '#1a0f12'; ctx.fillRect(x - 11, y - 11, w + 22, 11); ctx.fillRect(x - 11, y + h, w + 22, 11); ctx.fillRect(x - 11, y - 11, 11, h + 22); ctx.fillRect(x + w, y - 11, 11, h + 22);
    ctx.strokeStyle = 'rgba(232,150,84,.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(x - 7, y - 7, w + 14, h + 14);
    ctx.fillStyle = '#c4873e'; for (const [a, b] of [[x - 11, y - 11], [x + w - 3, y - 11], [x - 11, y + h - 3], [x + w - 3, y + h - 3]]) { ctx.fillRect(a, b, 14, 3); ctx.fillRect(a, b, 3, 14); ctx.fillRect(a + 11, b, 3, 14); ctx.fillRect(a, b + 11, 14, 3); }
    ctx.fillStyle = '#1a0f12'; ctx.fillRect(x + 20, y + h + 11, 14, Math.max(0, floor - (y + h + 11))); ctx.fillRect(x + w - 34, y + h + 11, 14, Math.max(0, floor - (y + h + 11)));
  }
  /* 行灯。near は人形への近さ */
  function andon(ctx, x, y, s, rgb, t, power) {
    const f = .92 + .08 * Math.sin(t * 9 + x) + .04 * Math.sin(t * 23 + x);
    glow(ctx, x, y - 34 * s, 92 * s * f * (power || 1), rgb, .85);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = `rgba(${rgb},.9)`; rr(ctx, -15, -56, 30, 44, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,240,.85)'; ctx.beginPath(); ctx.ellipse(0, -32, 7 * f, 12 * f, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0f12'; ctx.fillRect(-17, -59, 34, 5); ctx.fillRect(-17, -14, 34, 5); ctx.fillRect(-17, -59, 3, 59); ctx.fillRect(14, -59, 3, 59); ctx.fillRect(-1, -56, 1.6, 44); ctx.fillRect(-15, -36, 30, 1.4);
    ctx.beginPath(); ctx.arc(0, -59, 8, Math.PI, 0); ctx.lineWidth = 2; ctx.strokeStyle = '#1a0f12'; ctx.stroke(); ctx.restore();
  }
  const REP = [[1, 2, 3], [5, 4, 6], [8, 9, 7]];
  /* 思い紙にうつる影。mix は [小物, 並, 大物] の思いこみ */
  function beliefShadow(ctx, cx, by, hh, mix, seen, t, a, vague) {
    /* まだ読まれていないうちは、形にならないもや。灯を寄せると、ここから姿が立ち上がる */
    if (vague > .01) fogShadow(ctx, cx, by, hh * .8, t, a * vague * .75, true); a *= 1 - (vague || 0); if (a < .02) return;
    const so = mix.slice().sort((p, q) => q - p), amp = Math.max(.08, .8 - (so[0] - so[1]) * 4); /* 迷っているほど、影がゆらいで入れかわる */
    const w = [0, 1, 2].map(i => Math.pow(Math.max(0, mix[i]), 1.5) * (1 + amp * .7 * Math.sin(t * (1.1 + i * .37) + i * 2.1)));
    const top = Math.max(...w), sum = w.reduce((p, c) => p + c, 0) || 1;
    const size = [.6, .84, 1.04];
    for (const i of [0, 1, 2].sort((p, q) => w[p] - w[q])) {
      const al = a * Math.min(.9, Math.pow(w[i] / sum, .8) * (w[i] === top ? 1.25 : .62)); if (al < .02) continue;
      const r = REP[i].find(q => !seen.includes(q)) || REP[i][0], sway = Math.sin(t * 1.3 + i) * .015;
      A.drawCreature(ctx, r, cx + Math.sin(t * .7 + i * 2) * 4, by, hh * size[i] * (1 + Math.sin(t * 5.3 + i) * .006), { soft: w[i] === top && mix[i] > .5 ? 2.2 : 4.5, a: al, rot: sway, col: '#2a1220' });
    }
  }
  /* 相手の幕。何がうつるかは、見る者には分からない */
  function fogShadow(ctx, cx, by, hh, t, a, plain) {
    ctx.save(); ctx.globalAlpha = a; const im = layer('fog', 200, 200, x => { const g = x.createRadialGradient(100, 100, 6, 100, 100, 100); g.addColorStop(0, 'rgba(24,14,32,.9)'); g.addColorStop(.55, 'rgba(24,14,32,.5)'); g.addColorStop(1, 'rgba(24,14,32,0)'); x.fillStyle = g; x.fillRect(0, 0, 200, 200); });
    for (let i = 0; i < 9; i++) { const u = i / 9 * TAU + t * .22, R = hh * .23 * (1 + .25 * Math.sin(t * .9 + i * 1.7)), s = hh * (.42 + .1 * Math.sin(t * 1.2 + i)); ctx.drawImage(im, cx + Math.cos(u) * R * 1.15 - s / 2, by - hh * .44 + Math.sin(u) * R * .95 - s / 2, s, s); }
    if (plain) { ctx.restore(); return; }
    ctx.globalAlpha = a * .8; ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = `600 ${hh * .34}px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('？', cx, by - hh * .43 + Math.sin(t * 1.4) * 3); ctx.restore();
  }

  const L = { px: 205, ox: 705, y: 134, w: 370, h: 262, floor: 436, ropeY: 34 };
  function lampPos(i, n) { const gap = Math.min(39, 890 / (n - 1)), x0 = 640 - gap * (n - 1) / 2, x = x0 + i * gap, u = (x - 640) / 500; return [x, 22 + 26 * (1 - u * u)]; }
  function drawRope(ctx, v, t) {
    const n = v.total, P = PAL[v.opp];
    ctx.strokeStyle = '#140c12'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = -1; i <= n; i++) { const p = lampPos(i, n); i < 0 ? ctx.moveTo(p[0], p[1] - 9) : ctx.lineTo(p[0], p[1] - 9); } ctx.stroke();
    for (let i = 0; i < n; i++) {
      const [x, y] = lampPos(i, n), mine = i < v.lights, f = v.flip && v.flip[i] ? v.flip[i] : 0, sw = Math.sin(t * 1.2 + i * .6) * 1.2, near = v.stake && !v.settled && ((mine && i >= v.lights - v.stake) || (!mine && i < v.lights + v.stake));
      const rgb = mine ? '255,178,76' : P.glow, pulse = near ? .75 + .25 * Math.sin(t * 5) : 1;
      glow(ctx, x + sw, y + 7, 24 + f * 40, rgb, .62 * pulse + f);
      ctx.fillStyle = mine ? '#ffc56a' : P.lamp; ctx.globalAlpha = pulse; ctx.beginPath(); ctx.ellipse(x + sw, y + 7, 9.6, 12, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,240,.55)'; ctx.beginPath(); ctx.ellipse(x + sw, y + 9, 4, 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a0f12'; ctx.fillRect(x + sw - 5, y - 6.6, 10, 3); ctx.fillRect(x + sw - 4, y + 17.6, 8, 2.6); ctx.strokeStyle = 'rgba(60,20,10,.35)'; ctx.lineWidth = .8; for (const k of [1, 7, 13]) { ctx.beginPath(); ctx.ellipse(x + sw, y + k, 9, 1.6, 0, 0, Math.PI); ctx.stroke(); }
    }
    /* 折り返しの札：ここを越えていれば勝ち */
    const a = lampPos(Math.ceil(n / 2) - 1, n), b = lampPos(Math.ceil(n / 2), n), X = n % 2 ? a[0] - 20 : (a[0] + b[0]) / 2; ctx.fillStyle = '#e8d8b0'; ctx.fillRect(X - 1, a[1] - 14, 2, 40);
  }
  function drawTags(ctx, v, t) {
    const n = v.acts, w = 90, x0 = 640 - n * w / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w + 3, y = 71, g = v.log[i], cur = i + 1 === v.act, last = i === n - 1; ctx.save();
      if (cur) { glow(ctx, x + 42, y + 23, 72, '255,190,100', .4 + .1 * Math.sin(t * 3)); }
      ctx.fillStyle = g ? (g.win === 'p' ? '#f0d6a0' : g.win === 'o' ? '#6d6377' : '#a89d92') : cur ? '#fff0c9' : 'rgba(240,226,196,.2)'; rr(ctx, x, y, 84, 45, 3); ctx.fill();
      if (last) { ctx.strokeStyle = '#dd4a32'; ctx.lineWidth = 2; ctx.stroke(); }
      if (g) {
        const dark = g.win === 'o' ? '#1b1220' : '#3a2016';
        const mini = (r, X, flip) => { if (r) { A.drawCreature(ctx, r, X, y + 32, 28, { flip, col: dark }); } else { ctx.fillStyle = dark; ctx.globalAlpha = .55; ctx.font = `600 18px ${GOTHIC}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('？', X, y + 20); ctx.globalAlpha = 1; } };
        if (!g.p && v.mine && v.mine[i]) { ctx.globalAlpha = .34; mini(v.mine[i], x + 22); ctx.globalAlpha = 1; } else mini(g.p, x + 22); /* 伏せた自分の人形は、うっすらと */ mini(g.o, x + 62, true);
        ctx.fillStyle = dark; ctx.font = `700 12px ${GOTHIC}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(g.win ? (g.win === 'p' ? '＋' : '－') + g.moved : '무승부', x + 42, y + 43);
        if (g.raisedP) { ctx.fillStyle = '#dd4a32'; ctx.beginPath(); ctx.arc(x + 7, y + 7, 3.6, 0, TAU); ctx.fill(); } if (g.raisedO) { ctx.fillStyle = '#2c5fb8'; ctx.beginPath(); ctx.arc(x + 77, y + 7, 3.6, 0, TAU); ctx.fill(); }
      } else { ctx.fillStyle = cur ? '#4a2014' : 'rgba(255,240,210,.7)'; ctx.font = `600 ${last ? 15 : 17}px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(last ? '마지막 막 ×2' : '一二三四五六七八九'[i] + '막', x + 42, y + 23); }
      ctx.restore();
    }
  }
  function numeral(ctx, r, x, y, s, a, col) { ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${s}px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,246,220,.92)'; ctx.strokeText(r, x, y); ctx.fillStyle = col || CLS[r <= 3 ? 0 : r <= 6 ? 1 : 2]; ctx.fillText(r, x, y); ctx.restore(); }
  /* v の中身は main.js が動かす。ここは描くだけ */
  function drawDuel(ctx, v, t) {
    const P = PAL[v.opp], sh = v.shake || 0;
    ctx.save(); if (sh) ctx.translate(Math.sin(t * 71) * sh, Math.cos(t * 83) * sh);
    ctx.drawImage(duelBG(v.opp), 0, 0, W, H);
    if (v.opp === 'ookage') { ctx.save(); ctx.globalAlpha = .5 * v.enter; root.Cast.draw(ctx, 'ookage', 640, 470, 520, { noEyes: true, flat: '#05030a', t }); ctx.restore(); }
    drawRope(ctx, v, t); drawTags(ctx, v, t);
    for (const side of ['p', 'o']) {
      const s = v[side], x = side === 'p' ? L.px : L.ox, mine = side === 'p', cx = x + L.w / 2;
      const lv = s.lv, rgb = mine ? '255,170,72' : P.glow;
      glow(ctx, cx, L.y + L.h * .6, 250 + lv * 60, rgb, (.28 + lv * .13) * s.on);
      ctx.save(); ctx.beginPath(); ctx.rect(x, L.y, L.w, L.h); ctx.clip();
      ctx.drawImage(paperPanel(mine ? 'p' : v.opp, L.w, L.h, mine ? '#ffe9b4' : P.paper[0], mine ? '#e58f3c' : P.paper[1]), x, L.y, L.w, L.h);
      ctx.fillStyle = `rgba(20,10,20,${.55 - .42 * s.on - .05 * lv})`; ctx.fillRect(x, L.y, L.w, L.h);
      const fl = .03 * Math.sin(t * 11 + x) + .02 * Math.sin(t * 27); if (s.on > .2) { ctx.fillStyle = `rgba(255,240,200,${Math.max(0, .06 + fl)})`; ctx.fillRect(x, L.y, L.w, L.h); }
      const hh = 150 + lv * 54, by = L.y + L.h - 14;
      if (s.shadow > .01) { if (mine) beliefShadow(ctx, cx + 14, by, hh, v.mix, v.face ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(r => r !== v.face) : v.seenP, t, s.shadow * (1 - s.reveal), v.vague || 0); else fogShadow(ctx, cx, by, hh * 1.05, t, s.shadow * (1 - s.reveal)); }
      if (s.reveal > .01 && s.rank) {
        const k = (170 + s.rank * 7) * (1 + s.grow * .16) * (.8 + .2 * s.reveal);
        A.drawCreature(ctx, s.rank, cx + (mine ? 1 : -1) * s.push * 40, by + s.fall * 40, k, { a: s.reveal * (1 - s.fall * .75), flip: !mine, rot: (mine ? -1 : 1) * s.fall * .5, col: '#1c0d18' });
      }
      ctx.restore(); frame(ctx, x, L.y, L.w, L.h);
      if (s.reveal > .3 && s.rank) numeral(ctx, s.rank, mine ? x + 40 : x + 42, L.y + 44, 62, s.reveal * (1 - s.fall * .45));
      if (s.veil > .01) { ctx.save(); ctx.globalAlpha = s.veil; ctx.fillStyle = '#221522'; ctx.fillRect(x, L.y, L.w, L.h * s.veil); ctx.fillStyle = 'rgba(255,220,170,.8)'; ctx.font = `600 26px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (s.veil > .8) ctx.fillText(s.veilText, cx, L.y + L.h / 2); ctx.restore(); }
      /* 行灯と、手前の小さな本物 */
      const pupX = mine ? x + 108 : x + L.w - 108, lx = mine ? x - 6 + lv * 26 : x + L.w + 6 - lv * 26;
      if (s.card > .01) {
        ctx.save(); ctx.globalAlpha = s.card; const y0 = L.floor - 6 + (1 - s.card) * 30;
        if (mine) { ctx.strokeStyle = '#1a0f12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pupX, y0); ctx.lineTo(pupX, y0 - 20); ctx.stroke(); glow(ctx, pupX, y0 - 34, 58, '255,190,100', .7); A.drawCreature(ctx, v.myRank, pupX, y0 - 9, 76, { col: '#ffe6b0' }); A.drawCreature(ctx, v.myRank, pupX, y0 - 10, 71, { col: '#24101c' }); }
        else { ctx.fillStyle = '#1a0f12'; rr(ctx, pupX - 24, y0 - 56, 48, 56, 5); ctx.fill(); ctx.strokeStyle = P.lamp; ctx.lineWidth = 1.5; ctx.strokeRect(pupX - 19, y0 - 51, 38, 46); ctx.beginPath(); ctx.rect(pupX - 19, y0 - 51, 38, 46); ctx.clip(); ctx.globalAlpha *= .8; ctx.lineWidth = 1.2; for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 5; gx++) for (const gr of [9, 5]) { ctx.beginPath(); ctx.arc(pupX - 19 + gx * 9.5 + (gy % 2) * 4.75 - 2, y0 - 46 + gy * 9.5, gr, Math.PI, TAU); ctx.stroke(); } }
        ctx.restore();
      }
      if (s.on > .05) andon(ctx, lx, L.floor, 1 + lv * .06, rgb, t, s.on * (1 + lv * .25));
    }
    /* 仕込みが効いた幕から、いまの幕へ伸びる糸 */
    if (v.thread && v.thread.a > .01) {
      const h = v.thread, n = v.acts, sx = h.act ? 640 - n * 45 + (h.act - 1) * 90 + 45 : 0, sy = h.act ? 117 : 440, ex = L.px + L.w * .55, ey = L.y + 96, u = h.a; ctx.save(); ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 3.4; ctx.shadowColor = 'rgba(255,90,60,.9)'; ctx.shadowBlur = 12; ctx.setLineDash([420 * u, 900]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx, sy + 70, ex + 60, ey - 70, ex, ey); ctx.stroke(); ctx.setLineDash([]); if (h.act) { ctx.strokeRect(sx - 43, 70, 86, 47); } if (u > .9) { ctx.beginPath(); ctx.arc(ex, ey, 6, 0, TAU); ctx.fillStyle = '#ff5a3c'; ctx.fill(); } ctx.restore();
    }
    /* かけ灯 */
    if (v.stakeA > .01) {
      ctx.save(); ctx.globalAlpha = v.stakeA; { const g = ctx.createRadialGradient(640, 290, 10, 640, 290, 92); g.addColorStop(0, 'rgba(20,8,14,.72)'); g.addColorStop(1, 'rgba(20,8,14,0)'); ctx.fillStyle = g; ctx.fillRect(560, 200, 160, 200); } const n = v.stake, cy = 306;
      glow(ctx, 640, cy, 64 + n * 7, '255,150,70', .75); ctx.fillStyle = '#ffe2a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 14px ${MINCHO}`; ctx.fillText('걸린 등불', 640, cy - 62);
      ctx.font = `700 ${54 + v.stakeP * 26}px ${MINCHO}`; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(60,16,10,.75)'; ctx.strokeText(n, 640, cy - 18); ctx.fillText(n, 640, cy - 18);
      const cols = Math.min(6, n); for (let i = 0; i < n; i++) { const X = 640 + (i % 6 - (Math.min(6, n - (i / 6 | 0) * 6) - 1) / 2) * 17, Y = cy + 34 + (i / 6 | 0) * 24, f = Math.sin(t * 10 + i * 2) * 1.4; glow(ctx, X, Y - 4, 17, '255,150,60', .8); ctx.fillStyle = '#ffcf72'; ctx.beginPath(); ctx.moveTo(X, Y - 13 - f); ctx.quadraticCurveTo(X + 7, Y - 2, X, Y + 4); ctx.quadraticCurveTo(X - 7, Y - 2, X, Y - 13 - f); ctx.fill(); }
      ctx.restore();
    }
    root.Cast.draw(ctx, 'koyori', 112 - (1 - v.enter) * 220, L.floor + 4, 158, { t, mood: v.moodP, tilt: v.tiltP, look: [.5, -.1], lean: v.leanP || 0 });
    const oh = { toro: 268, osumi: 330, tetsu: 286, ookage: 372 }[v.opp], big = v.opp === 'ookage';
    ctx.save(); if (big) ctx.globalAlpha = .96; root.Cast.draw(ctx, v.opp, (big ? 1168 : 1176) + (1 - v.enter) * 330, L.floor + 6, oh * (1 + (v.oppGrow || 0)), { t: t + 3, mood: v.moodO, tilt: v.tiltO, look: v.lookO, lean: v.leanO || 0 }); ctx.restore();
    drawParts(ctx, v.parts, t); ctx.restore();
  }

  /* ---------- 粒（炎と紙片） ---------- */
  function drawParts(ctx, ps, t) {
    for (const p of ps) {
      if (p.wait > 0) continue; const u = p.age / p.life;
      if (p.kind === 'flame') { const e = u * u * (3 - 2 * u), x = p.x0 + (p.x1 - p.x0) * e, y = p.y0 + (p.y1 - p.y0) * e - Math.sin(u * Math.PI) * p.arc; glow(ctx, x, y, 34, p.rgb, .95); ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.ellipse(x, y, 4.4, 7, 0, 0, TAU); ctx.fill(); }
      else if (p.kind === 'paper') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.age * p.sp)); ctx.globalAlpha = Math.min(1, (1 - u) * 2.4); ctx.fillStyle = p.col; ctx.beginPath(); ctx.moveTo(-p.s, -p.s * .5); ctx.lineTo(p.s, -p.s * .3); ctx.lineTo(p.s * .6, p.s * .6); ctx.lineTo(-p.s * .7, p.s * .5); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'mote') glow(ctx, p.x, p.y, p.s, p.rgb, .8 * Math.sin(u * Math.PI));
    }
  }
  function stepParts(ps, dt) { for (const p of ps) { if (p.wait > 0) { p.wait -= dt; continue; } p.age += dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vx *= Math.pow(.4, dt); p.r += (p.vr || 0) * dt; } if (p.age >= p.life && !p.dead) { p.dead = true; if (p.done) p.done(); } } for (let i = ps.length - 1; i >= 0; i--) if (ps[i].dead) ps.splice(i, 1); }

  /* ---------- 題字の場面 ---------- */
  function drawTitle(ctx, v, t) {
    ctx.drawImage(layer('title', W, H, x => {
      x.fillStyle = lin(x, 0, 0, 0, H, ['#120a1c', '#2a1730', '#3d1f26']); x.fillRect(0, 0, W, H); const r = rng(4);
      x.save(); paperShade(x); for (let i = 0; i < 9; i++) house(x, -40 + i * 156, 590, 130, 90 + r() * 90, '#1c1024', null, i + 1); x.restore();
      x.fillStyle = lin(x, 0, 588, 0, 720, ['#6a3a22', '#241210']); x.fillRect(0, 588, W, 140); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 600 + i * i * 1.7 + i * 6, W, 1.6); } grain(x, W, H, .02, 21);
    }), 0, 0, W, H);
    const x = 392, y = 62, w = 648, h = 500, k = v.near;
    glow(ctx, 716, 380, 620, '255,150,60', .4 + k * .25);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(paperPanel('title', w, h, '#fff0c0', '#e07d34'), x, y, w, h);
    ctx.fillStyle = `rgba(40,10,20,${.34 - k * .3})`; ctx.fillRect(x, y, w, h);
    const m = v.tiger, hh = 250 + k * 235;
    if (m > .01) A.drawCreature(ctx, 8, x + w * .5, y + h - 10, hh * 1.18, { soft: 2.2, a: m * .92, col: '#2a1018', rot: Math.sin(t * .8) * .008 });
    if (m < .99) A.drawCreature(ctx, 1, x + w * .5, y + h - 10, hh * .62, { soft: 2.2, a: (1 - m) * .92, col: '#2a1018' });
    ctx.restore(); frame(ctx, x, y, w, h, 634);
    andon(ctx, 236 + k * 74, 640, 1.7, '255,170,72', t, 1.1); root.Cast.draw(ctx, 'koyori', 138, 660, 236, { t, look: [.5, -.2], mood: m < .5 ? 'wide' : 'calm' });
    drawParts(ctx, v.parts, t);
  }

  /* ---------- 結びのあと ---------- far: 灯と小さな姿の離れぐあい 0〜1 */
  function drawEnd(ctx, v, t) {
    ctx.drawImage(duelBG('ookage'), 0, 0, W, H); ctx.fillStyle = 'rgba(8,4,14,.5)'; ctx.fillRect(0, 0, W, H);
    const x = 300, y = 26, w = 680, h = 400, k = v.far, gy = 552; glow(ctx, 640, 260, 620, '190,150,240', .3 + k * .1);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(paperPanel('end', w, h, '#f6ecff', '#8a70b8'), x, y, w, h); ctx.fillStyle = `rgba(255,214,150,${k * .28})`; ctx.fillRect(x, y, w, h);
    /* 灯から遠ざかるほど、影は小さく、ほんとうの形になる */
    const s = 520 * Math.pow(1 - k, 1.8) + 130, by = y + h + 150 * Math.pow(1 - k, 1.8) - 40 * k, m = Math.max(0, Math.min(1, (k - .35) / .3)), sx = 640 + 60 * k + Math.sin(t * 1.6) * 6 * k;
    if (m < 1) { ctx.globalAlpha = .95 * (1 - m); root.Cast.draw(ctx, 'ookage', sx, by, s, { t, flat: '#1b1026', noEyes: k > .12, mood: v.mood, look: [-.4, .5] }); }
    if (m > 0) { ctx.globalAlpha = .9 * m; root.Cast.draw(ctx, 'himushi', sx, by, s, { t, flat: '!#2a1a34', noEyes: true }); } ctx.restore();
    frame(ctx, x, y, w, h, 512);
    ctx.fillStyle = lin(ctx, 0, 490, 0, 720, ['#4a2e3c', '#140c16']); ctx.fillRect(0, 500, W, 220); ctx.fillStyle = 'rgba(255,210,170,.18)'; ctx.fillRect(0, 500, W, 1.5);
    andon(ctx, 470 - k * 130, gy, 1.7, '255,190,110', t, 1.2);
    if (v.moth > .01) { ctx.save(); ctx.globalAlpha = v.moth; const mx = 540 + k * 150, my = gy - 12 + Math.sin(t * 2.1) * 7; glow(ctx, mx, my - 46, 130, '255,230,190', .5); root.Cast.draw(ctx, 'himushi', mx, my, 118, { t, mood: v.mood, look: v.look || [-.3, .1] }); ctx.restore(); }
    root.Cast.draw(ctx, 'koyori', 196, gy + 4, 176, { t, look: [.5, -.2], mood: v.moodP || 'calm' });
    if (v.show > .01) { ctx.save(); ctx.globalAlpha = v.show; const X = 432, Y = gy + 4 - v.show * 8; glow(ctx, X, Y - 30, 90, '255,200,120', .9); A.drawCreature(ctx, 1, X, Y, 92, { col: '#ffe6b0' }); A.drawCreature(ctx, 1, X, Y - 1, 86, {}); ctx.restore(); }
    drawParts(ctx, v.parts, t);
  }

  /* ---------- とばり坂の町 ---------- */
  const STOPS = [[250, 560], [590, 452], [900, 330], [1068, 172]];
  const TIERS = [
    { y: 640, hs: [[20, 96, 74], [120, 110, 96], [236, 88, 62], [330, 120, 88], [456, 84, 66]] },
    { y: 520, hs: [[430, 92, 84], [528, 118, 104], [652, 90, 76], [748, 108, 90]] },
    { y: 392, hs: [[738, 84, 74], [826, 112, 92], [944, 86, 70], [1036, 96, 84]] },
    { y: 262, hs: [[960, 74, 52], [1130, 76, 56]] }
  ];
  function drawTown(ctx, v, t) {
    const dawn = v.dawn || 0;
    ctx.drawImage(layer('townsky', W, H, x => { x.fillStyle = lin(x, 0, 0, 0, H, ['#0a0818', '#1b1a3e', '#4a3560', '#7d4a56']); x.fillRect(0, 0, W, H); const r = rng(8); for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(230,230,255,${.15 + r() * .5})`; x.beginPath(); x.arc(r() * W, r() * 420, .5 + r() * 1.2, 0, TAU); x.fill(); } mist(x, [-60, 210], 520, 20, 'rgba(255,220,220,.07)'); mist(x, [180, 250], 560, 14, 'rgba(255,220,220,.06)'); mist(x, [-20, 330], 380, 16, 'rgba(255,220,220,.07)'); }), 0, 0, W, H);
    if (dawn > 0) { ctx.save(); ctx.globalAlpha = dawn; ctx.drawImage(layer('towndawn', W, H, x => { x.fillStyle = lin(x, 0, 0, 0, H, ['#4a6fa8', '#e7a7a0', '#ffd68e', '#fff0c4']); x.fillRect(0, 0, W, H); const g = x.createRadialGradient(330, 470, 10, 330, 470, 420); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.14, 'rgba(255,240,190,.9)'); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (const q of [[-60, 180, 560, 24], [240, 230, 620, 16], [-30, 300, 420, 18], [560, 130, 500, 18]]) mist(x, q, q[2], q[3], 'rgba(255,255,255,.35)'); }), 0, 0, W, H); ctx.restore(); }
    if (v.shadow > .01) { ctx.save(); ctx.globalAlpha = v.shadow * (.88 + .05 * Math.sin(t * .8)); root.Cast.draw(ctx, 'ookage', 1068, 330, 420, { t, flat: '#05030a', mood: v.eye || 'calm', look: [-.5, .4] }); ctx.restore(); }
    for (let i = 3; i >= 0; i--) {
      const T = TIERS[i], lit = v.lit[i];
      ctx.drawImage(layer('tier' + i, W, H, x => { x.save(); paperShade(x); const col = ['#171029', '#1d1533', '#241a3d', '#2a1f45'][i]; const L0 = T.hs[0][0] - 60; A.smooth(x, [[i === 0 ? -60 : L0 - 260, H + 40, 1], [i === 0 ? -60 : L0 - 130, T.y + 90 + (i ? 40 : 0)], [L0, T.y + 6], [L0 + 180, T.y - 6], [W * .75 + 60, T.y - 4], [W + 60, T.y - 30], [W + 60, H + 40, 1]]); x.fillStyle = col; x.fill(); if (i === 3) { const g = bench(x, col); for (let k = 0; k < 3; k++) { const w = 92 - k * 20, y = 262 - k * 42; g.poly([[1068 - w / 2, y], [1068 + w / 2, y], [1068 + w * .42, y - 36], [1068 - w * .42, y - 36]]); g.body([[1068 - w * .72, y - 30, 1], [1068 - w * .3, y - 44], [1068, y - 52], [1068 + w * .3, y - 44], [1068 + w * .72, y - 30, 1], [1068, y - 36]]); } } T.hs.forEach(([a, w, h], j) => house(x, a, T.y + 4, w, h, col, 'rgba(70,66,110,.55)', i * 9 + j + 3)); x.restore(); }), 0, 0, W, H);
      if (lit > .01) {
        ctx.save(); ctx.globalAlpha = Math.min(1, lit); ctx.drawImage(layer('tierlit' + i, W, H, x => { T.hs.forEach(([a, w, h], j) => { const r = rng(i * 9 + j + 3); const n = Math.max(1, Math.round(w / 34)), rows = Math.max(1, Math.round(h / 46)); for (let q = 0; q < rows; q++) for (let k = 0; k < n; k++) { if (r() < .22) continue; const cw = w / n, wx = a + k * cw + cw * .22, wy = T.y + 4 - h + 12 + q * (h - 10) / rows, ww = cw * .56, wh = Math.min(26, h / rows * .56); x.fillStyle = '#ffc262'; x.shadowColor = 'rgba(255,170,70,.95)'; x.shadowBlur = 16 * RS; x.fillRect(wx, wy, ww, wh); x.shadowBlur = 0; x.fillStyle = 'rgba(60,24,16,.8)'; x.fillRect(wx + ww / 2 - .8, wy, 1.6, wh); x.fillRect(wx, wy + wh * .48, ww, 1.4); } }); if (i === 3) for (let k = 0; k < 3; k++) { x.fillStyle = '#ffd27a'; x.shadowColor = 'rgba(255,190,90,1)'; x.shadowBlur = 20 * RS; x.fillRect(1054, 236 - k * 42, 28, 16); } }), 0, 0, W, H); ctx.restore();
        T.hs.forEach(([a, w], j) => { for (let k = 0; k < 3; k++) { const X = a + (k + .5) * w / 3, Y = T.y + 14 + Math.sin(k + j) * 4; glow(ctx, X, Y, 20 + 3 * Math.sin(t * 3 + k + j * 2), '255,170,80', .55 * lit); ctx.globalAlpha = lit; ctx.fillStyle = '#ffd18a'; ctx.beginPath(); ctx.ellipse(X, Y, 4, 5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } });
      }
    }
    /* 坂道と立ちどころ */
    ctx.save(); ctx.setLineDash([3, 11]); ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,224,170,.5)'; ctx.beginPath(); ctx.moveTo(60, 676); ctx.bezierCurveTo(160, 690, 260, 660, 250, 600); ctx.bezierCurveTo(360, 560, 560, 560, 590, 492); ctx.bezierCurveTo(680, 440, 880, 440, 900, 370); ctx.bezierCurveTo(960, 320, 1060, 310, 1068, 240); ctx.stroke(); ctx.restore();
    if (v.koyori) root.Cast.draw(ctx, 'koyori', v.koyori[0], v.koyori[1], 74, { t, look: [.4, -.4] });
    drawParts(ctx, v.parts, t);
  }
  /* ---------- 札（手もとの人形）と小さな絵 ---------- */
  function cardFace(r) {
    const c = mk(116 * 2, 160 * 2), x = c.getContext('2d'); x.scale(2, 2); const k = r <= 3 ? 0 : r <= 6 ? 1 : 2;
    rr(x, 0, 0, 116, 160, 7); x.clip(); const g = x.createRadialGradient(58, 92, 6, 58, 86, 104); g.addColorStop(0, '#fff2c8'); g.addColorStop(.6, '#f5c471'); g.addColorStop(1, '#d6823a'); x.fillStyle = g; x.fillRect(0, 0, 116, 160); grain(x, 116, 160, .05, r + 2);
    A.drawCreature(x, r, 58, 128, 84, {}); x.fillStyle = '#1a0f12'; x.fillRect(0, 134, 116, 26); x.fillStyle = '#ffe6b4'; x.font = `600 14px ${MINCHO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(root.Rules.NAMES[r], 58, 147.5);
    x.fillStyle = CLS[k]; x.beginPath(); x.moveTo(0, 0); x.lineTo(46, 0); x.lineTo(40, 40); x.lineTo(0, 44); x.fill(); x.fillStyle = '#fff8e4'; x.font = `700 29px ${MINCHO}`; x.fillText(r, 20, 22); x.strokeStyle = '#1a0f12'; x.lineWidth = 4; rr(x, 1, 1, 114, 158, 6); x.stroke(); return c;
  }
  function mini(r, s, col, back) { const c = mk(s * 2, s * 2), x = c.getContext('2d'); x.scale(2, 2); if (back) { x.fillStyle = back; x.fillRect(0, 0, s, s); } A.drawCreature(x, r, s / 2, s * .92, s * .84, { col }); return c; }
  /* 見立て絵 */
  function portrait(rank, from, title, by) {
    const P = PAL[from], c = mk(260 * 2, 340 * 2), x = c.getContext('2d'); x.scale(2, 2);
    x.fillStyle = '#efe3c8'; x.fillRect(0, 0, 260, 340); grain(x, 260, 340, .05, rank * 7 + 1); x.save(); rr(x, 16, 16, 228, 250, 114); x.clip(); x.fillStyle = lin(x, 0, 16, 0, 266, P.sky); x.fillRect(0, 0, 260, 280); const g = x.createRadialGradient(130, 160, 10, 130, 160, 130); g.addColorStop(0, `rgba(255,236,190,.95)`); g.addColorStop(1, `rgba(${P.glow},0)`); x.fillStyle = g; x.fillRect(0, 0, 260, 280);
    A.drawCreature(x, rank, 130, 246, rank === 1 ? 130 : 186, {}); x.restore(); x.strokeStyle = '#3a2016'; x.lineWidth = 2; rr(x, 16, 16, 228, 250, 114); x.stroke(); x.strokeRect(5, 5, 250, 330);
    if (title) { x.fillStyle = '#3a2016'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 24px ${MINCHO}`; x.fillText(title, 130, 291); if (by) { x.font = `600 14px ${MINCHO}`; x.fillStyle = '#8a4a30'; x.fillText(by + ' 장', 130, 317); } } return c;
  }
  root.Scene = { W, H, L, PAL, CLS, MINCHO, GOTHIC, STOPS, setScale, drawDuel, drawTitle, drawTown, drawEnd, stepParts, lampPos, cardFace, mini, portrait, glow, andon, drawParts, layer };
})(window);
