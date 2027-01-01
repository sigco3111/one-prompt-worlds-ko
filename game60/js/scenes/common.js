/* 場面に共通する空・雲海・地面など */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen, X0 = -140, X1 = 1420, BW = 1560, sin = Math.sin;
  const B = KM.bg = {};
  B.SKY = {
    day: ['#5fb2ea', '#a6dbf5', '#eefaf6'], dusk: ['#5d55a8', '#e58a86', '#ffd9a0'], night: ['#0e0f33', '#1f2358', '#3d4487'], dawn: ['#6272c4', '#e9a3c0', '#ffe3bd']
  };
  B.CLOUD = { day: ['#ffffff', '#cfe6f7'], dusk: ['#ffe9cf', '#d58fa6'], night: ['#6470b4', '#343a7c'], dawn: ['#fff4ec', '#d9a5c8'] };
  B.sky = (c, tod, y = 720, star = [760, 74]) => { const s = B.SKY[tod]; c.fillStyle = P.lg(c, 0, 0, 0, y, s[0], [.55, s[1]], [1, s[2]]); c.fillRect(X0, 0, BW, y); if (KM.S && KM.F('starUp') && tod !== 'day') { P.glow(c, star[0], star[1], 62, KM.starCol(), 1); P.spark(c, star[0], star[1], 17, '#ffffff'); P.ell(c, star[0], star[1], 4.6, 4.6, '#fff'); } };
  // 空に かえった子の色は、なにを貸したかで変わる
  KM.starCol = () => ({ H: '#ffb98a', S: '#a8fff0', L: '#fff6b8' })[KM.S && KM.S.gift && KM.S.gift.q] || '#ffe9a0';
  B.moon = (c, x, y, r) => { P.glow(c, x, y, r * 5, '#cfd8ff', .5); P.ell(c, x, y, r, r, P.rg(c, x - r * .3, y - r * .3, 0, r * 1.3, '#fffdf0', '#dfe3ff')); P.ell(c, x + r * .3, y - r * .2, r * .2, r * .16, 'rgba(150,160,220,.35)'); P.ell(c, x - r * .2, y + r * .35, r * .14, r * .12, 'rgba(150,160,220,.3)'); };
  B.sun = (c, x, y, r, col = '#fff0b8') => { P.glow(c, x, y, r * 6, col, .75); P.ell(c, x, y, r, r, '#fffbe6'); };
  B.clouds = (c, tod, y, n, seed, sc = 1, a = 1) => { const r = KM.rng(seed), k = B.CLOUD[tod]; c.save(); c.globalAlpha = a; for (let i = 0; i < n; i++) P.cloud(c, r.r(X0, X1), y + r.r(-26, 26) * sc, r.r(150, 330) * sc, r.r(34, 70) * sc, k[0], k[1], r, 6); c.restore(); };
  // 雲海（空の島々のあいだを埋める雲の海）
  B.sea = (c, tod, y, seed) => {
    const k = B.CLOUD[tod], r = KM.rng(seed); c.fillStyle = P.lg(c, 0, y, 0, 720, P.mix(k[0], k[1], .5), k[1]); c.fillRect(X0, y, BW, 720 - y);
    for (let l = 0; l < 4; l++) { c.globalAlpha = .55 + l * .13; for (let i = 0; i < 9; i++) P.cloud(c, X0 + (i + r()) * BW / 8.5 - 60, y + 14 + l * 38 + r.r(-8, 8), r.r(190, 330) * (1 + l * .2), r.r(30, 52) * (1 + l * .22), P.mix(k[0], k[1], l * .12), P.mix(k[1], B.SKY[tod][1], .22), r, 7); } c.globalAlpha = 1;
  };
  // 浮き島
  B.isle = (c, x, y, w, top, rock, seed, trees) => {
    const r = KM.rng(seed), p = [[x - w / 2, y], [x - w * .42, y + w * .1]]; for (let i = 1; i < 6; i++) p.push([x - w * .42 + w * .84 * i / 6, y + w * (.16 + sin(i / 6 * Math.PI) * .26 + r.r(-.05, .05))]); p.push([x + w * .42, y + w * .1], [x + w / 2, y]);
    P.shape(c, p, P.lg(c, 0, y, 0, y + w * .42, rock, P.mix(rock, '#2a2048', .35)), null, 0, true, .7); P.shape(c, [[x - w / 2, y + 2], [x - w * .3, y - w * .05], [x, y - w * .07], [x + w * .3, y - w * .05], [x + w / 2, y + 2], [x, y + w * .06]], top); if (trees) for (let i = 0; i < trees; i++) P.pine(c, x - w * .3 + r() * w * .6, y - w * .03, w * r.r(.14, .24), P.mix(top, '#1f4a4a', .45), P.mix(top, '#1f4a4a', .3));
  };
  B.GR = { day: ['#8fce6a', '#5fa85a', '#3f8250'], dusk: ['#a9b062', '#72904f', '#4a6c4c'], night: ['#7fae72', '#4f8560', '#386650'], dawn: ['#a5c97a', '#6fa868', '#4a7f58'] };
  B.ground = (c, tod, pts, seed, bottom = 720) => { const g = B.GR[tod], ys = pts.map(p => p[1]), y = Math.min(...ys); P.hill(c, pts, bottom, P.lg(c, 0, y, 0, y + 240, g[0], [.4, g[1]], [1, g[2]])); };
  // 揺れる小鳥や葉（場面の生命感）
  B.birds = (c, t, y, n, col = 'rgba(70,50,95,.7)') => { for (let i = 0; i < n; i++) { const x = ((t * (16 + i * 3) + i * 330) % 1700) - 180, yy = y + i * 22 + sin(t * .7 + i) * 14, w = sin(t * 7 + i * 2) * 6; P.line(c, [[x - 12, yy - w], [x - 5, yy - 3 - w * .3], [x, yy], [x + 5, yy - 3 - w * .3], [x + 12, yy - w]], col, 2.6); } };
  B.motes = (c, t, n, x, y, w, h, col = 'rgba(255,240,190,.8)', r = 2.2) => { for (let i = 0; i < n; i++) { const a = i * 2.399, px = x + ((sin(a * 3.1) * .5 + .5) * w + t * (4 + i % 5) * 1.6) % w, py = y + ((Math.cos(a * 5.3) * .5 + .5) * h + sin(t * .6 + a) * 16); c.globalAlpha = .25 + .35 * (sin(t * 1.3 + a * 4) * .5 + .5); P.ell(c, px, py, r, r, col); } c.globalAlpha = 1; };
  B.beam = (c, pts, a = .16, col = '255,240,200') => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = P.lg(c, pts[0][0], pts[0][1], pts[2][0], pts[2][1], `rgba(${col},${a})`, `rgba(${col},0)`); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore(); };
  // 飛び船
  B.ship = (c, x, y, s, t, o = {}) => P.at(c, x, y + sin(t * 1.1) * 5, s, sin(t * .8) * .02, () => {
    const I = P.INK; P.shape(c, [[-150, -250], [-90, -318], [0, -340], [96, -318], [160, -250], [92, -190], [0, -172], [-86, -190]], P.lg(c, 0, -340, 0, -172, '#fff2d2', '#f0b877', '#c9785c'), I, 3.4); for (const k of [-.62, -.22, .22, .62]) P.q(c, k * 40, -339 + Math.abs(k) * 6, k * 170, -254, k * 40, -174 - Math.abs(k) * 6, 'rgba(120,60,70,.4)', 3); P.crest(c, 6, -256, 30, '#e2604f', I, 3);
    for (const k of [-96, -40, 40, 100]) P.seg(c, k * .82, -190 + Math.abs(k) * -.12, k, -62, '#7a5540', 3); P.shape(c, [[-150, -66], [-60, -56], [60, -56], [156, -74], [128, -14], [84, 14], [-80, 14], [-124, -14]], P.lg(c, 0, -66, 0, 14, '#b9764a', '#7b4636'), I, 3.4, true, .7); P.line(c, [[-140, -44], [-50, -36], [60, -36], [146, -50]], '#f3cf8a', 5); for (let i = 0; i < 4; i++) { P.ell(c, -66 + i * 42, -14, 9, 9, o.lit ? '#ffe59a' : '#9fd3ea', I, 2.6); if (o.lit) P.glow(c, -66 + i * 42, -14, 34, '#ffd98a', .7); }
    P.at(c, 160, -40, 1, t * 7, () => { for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); P.ell(c, 0, -20, 6, 20, '#f3e2b4', I, 2.4); } }); P.ell(c, 160, -40, 6, 6, '#8b5a3a', I, 2.4); P.shape(c, [[-150, -66], [-196, -92 + sin(t * 3) * 5], [-190, -58], [-140, -44]], '#e2604f', I, 3, true, .7);
  });
  // 手前の草むら
  B.frontGrass = (c, tod, seed, y = 706) => { const g = B.GR[tod], r = KM.rng(seed); P.grass(c, X0, X1, y, 44, [g[1], g[2], P.mix(g[2], '#1d2c48', .3)], r, 190); };
  // 上手から下手へ渡る飾りひもの旗
  B.bunting = (c, x0, y0, x1, y1, sag, n, cols) => { P.q(c, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1, '#6b4a54', 2.4); for (let i = 1; i < n; i++) { const k = i / n, x = KM.lerp(KM.lerp(x0, (x0 + x1) / 2, k), KM.lerp((x0 + x1) / 2, x1, k), k), m = (y0 + y1) / 2 + sag * 2, y = KM.lerp(KM.lerp(y0, m, k), KM.lerp(m, y1, k), k); P.poly(c, [[x - 10, y], [x + 10, y], [x, y + 22]], cols[i % cols.length]); } };
})();
