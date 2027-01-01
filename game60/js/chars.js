/* 登場人物の絵。足もとが (0,0)、上がマイナス。e = いまの状態
 * e.t 時刻 / e.mood 表情 / e.talk 口を動かす / e.look 視線 / e.wand 杖をあげる(0-1) / e.L e.H e.W e.S しずくの量 */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen, INK = P.INK, C = KM.chars = {};
  const sin = Math.sin, TAU = Math.PI * 2;

  // ---- 顔 ----
  const blinkAt = (t, seed) => { const k = (t * .27 + seed * 1.7) % 1; return k < .035 ? 1 : (k > .06 && k < .085 && seed % 2 > 1) ? 1 : 0; };
  function eye(c, x, y, r, m, e, o, side) {
    const lk = (e.look || 0) * r * .28, col = o.eye || '#5b3d2a';
    if (blinkAt(e.t, o.seed) && m !== 'surprise') { P.q(c, x - r * .7, y + r * .1, x, y + r * .5, x + r * .7, y + r * .1, INK, r * .3); return; }
    if (m === 'happy' || m === 'laugh') { P.q(c, x - r * .8, y + r * .35, x, y - r * .95, x + r * .8, y + r * .35, INK, r * .32); return; }
    if (m === 'relax' || m === 'sleep') { P.q(c, x - r * .8, y, x, y + r * .8, x + r * .8, y, INK, r * .3); return; }
    if (m === 'pain') { P.line(c, [[x - side * r * .7, y - r * .6], [x + side * r * .5, y], [x - side * r * .7, y + r * .6]], INK, r * .3, 0.01); return; }
    const big = m === 'surprise', rx = r * (big ? .78 : .72), ry = r * (big ? 1.12 : m === 'sleepy' || m === 'doubt' ? .62 : 1);
    P.ell(c, x, y, rx + r * .16, ry + r * .14, '#fffdf8', big ? INK : 'rgba(61,44,80,.28)', r * (big ? .14 : .1));
    P.ell(c, x + lk, y + r * .06, rx * (big ? .6 : .92), ry * (big ? .55 : .9), col);
    P.ell(c, x + lk, y + r * .1, rx * (big ? .32 : .5), ry * (big ? .32 : .55), '#241733');
    P.ell(c, x + lk - r * .24, y - r * .36, r * .24, r * .28, '#fff'); P.ell(c, x + lk + r * .24, y + r * .38, r * .11, r * .13, 'rgba(255,255,255,.8)');
    P.q(c, x - rx - r * .2, y - ry * .62, x, y - ry * 1.42, x + rx + r * .2, y - ry * .62, INK, r * .28);
    if (m === 'sleepy' || m === 'doubt') { c.fillStyle = o.skin; c.fillRect(x - rx * 1.3, y - ry * 1.8, rx * 2.6, ry * .95); P.seg(c, x - rx * 1.2, y - ry * .8, x + rx * 1.2, y - ry * .8, INK, r * .26); }
  }
  function mouth(c, x, y, r, m, e, o) {
    const mute = e.S === 0 && o.voiced, tk = e.talk ? Math.abs(sin(e.t * 15)) * .8 + .2 : 0, red = '#a8434f';
    const open = (w, h) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * .18, x + w, y); c.quadraticCurveTo(x + w * .8, y + h, x, y + h); c.quadraticCurveTo(x - w * .8, y + h, x - w, y); c.closePath(); P.fs(c, red, INK, r * .2); P.clip(c, () => { c.beginPath(); c.ellipse(x, y + h, w * .7, h * .5, 0, 0, TAU); }, () => { }); P.ell(c, x, y + h * .78, w * .5, h * .22, '#f08d8d'); };
    if (tk > .05 && !['pain'].includes(m)) return open(r * (.42 + tk * .22), r * (.3 + tk * .6));
    if (m === 'happy') return open(r * .72, r * .8);
    if (m === 'laugh') return open(r * .9, r * 1.1);
    if (m === 'surprise') return P.ell(c, x, y + r * .25, r * .34, r * .46, red, INK, r * .2);
    if (m === 'sad') return P.q(c, x - r * .5, y + r * .4, x, y - r * .1, x + r * .5, y + r * .4, INK, r * .22);
    if (m === 'angry') return P.line(c, [[x - r * .6, y + r * .25], [x - r * .2, y], [x + r * .2, y + r * .2], [x + r * .6, y]], INK, r * .22);
    if (m === 'cold' || m === 'pain') return P.line(c, [[x - r * .7, y + r * .1], [x - r * .35, y - r * .1], [x, y + r * .15], [x + r * .35, y - r * .1], [x + r * .7, y + r * .1]], INK, r * .22);
    if (m === 'doubt' || m === 'think') return P.q(c, x - r * .4, y + r * .15, x, y, x + r * .5, y - r * .05, INK, r * .22);
    if (m === 'proud') return P.q(c, x - r * .55, y - r * .05, x + r * .1, y + r * .5, x + r * .7, y - r * .2, INK, r * .22);
    if (mute && e.talk) return open(r * .5, r * .6);
    P.q(c, x - r * .55, y, x, y + r * .55, x + r * .55, y, INK, r * .22);
  }
  function face(c, x, y, r, e, o) {
    let m = e.mood || 'smile'; const gap = o.gap || r * 1.75;
    if (e.H === 0) m = 'cold'; else if (e.H >= 3 && o.warmMood !== false && !e.mood) m = 'surprise';
    const ch = o.cheek || 'rgba(255,120,110,.38)', hot = e.H >= 2;
    P.ell(c, x - gap * 1.12, y + r * .95, r * .55, r * .34, e.H === 0 ? 'rgba(120,170,255,.5)' : hot || m === 'shy' ? 'rgba(255,90,80,.6)' : ch);
    P.ell(c, x + gap * 1.12, y + r * .95, r * .55, r * .34, e.H === 0 ? 'rgba(120,170,255,.5)' : hot || m === 'shy' ? 'rgba(255,90,80,.6)' : ch);
    eye(c, x - gap * .62, y, r, m, e, o, -1); eye(c, x + gap * .62, y, r, m, e, o, 1);
    if (o.brow !== false) {
      const by = y - r * 1.75, bw = r * .62, k = { angry: [.45, -.1], sad: [-.4, .1], cold: [-.35, .05], surprise: [0, -.45], doubt: [.25, 0], proud: [.12, -.15], pain: [.35, 0] }[m] || [0, 0], bc = o.browCol || INK, lw = o.browW || r * .24;
      for (const s of [-1, 1]) { const cx = x + s * gap * .64, d = (m === 'doubt' && s > 0) ? -.4 : k[0]; P.q(c, cx - s * bw, by + r * (d + k[1]), cx, by + r * (k[1] - .18), cx + s * bw, by + r * (-d * .4 + k[1]), bc, lw); }
    }
    mouth(c, x, y + r * (o.mouthY || 1.45), r * (o.mouthS || 1), m, e, o);
  }
  C.face = face;
  const shiver = e => e.H === 0 ? sin(e.t * 38) * 1.4 : 0;
  // 杖
  function wand(c, x, y, rot, e) { P.at(c, x, y, 1, rot, () => { P.line(c, [[0, 4], [1, -16], [-1, -34], [2, -48]], '#6b4630', 5); P.line(c, [[0, 4], [1, -16], [-1, -34], [2, -48]], '#9a6a45', 2); P.ell(c, 2, -52, 5.5, 5.5, '#dff6ff', INK, 1.8); P.glow(c, 2, -52, 18 + (e.wand || 0) * 34, '#fff0b0', .5 + (e.wand || 0) * .5); }); }

  // ---- 生徒の体（制服は共通） ----
  function pupilBody(c, e, o) {
    const br = sin(e.t * 2.1 + o.seed) * 1.2, w = e.wand || 0, dk = o.robeD, md = o.robe;
    // くつ
    for (const s of [-1, 1]) { P.shape(c, [[s * 8, -30], [s * 24, -30], [s * 24, -10], [s * 33, -3], [s * 30, 1], [s * 6, 1]], '#6d4636', INK, 2.6, true, .7); P.seg(c, s * 9, -22, s * 23, -22, '#94634a', 3); }
    // ローブ
    const L = -48 + sin(e.t * 1.6) * 1.5, R = 48 + sin(e.t * 1.6 + 1) * 1.5;
    P.shape(c, [[-20, -114 + br], [20, -114 + br], [31, -88], [39, -55], [R, -23], [24, -17], [0, -21], [-24, -17], [L, -23], [-39, -55], [-31, -88]], P.lg(c, -46, 0, 46, 0, P.mix(md, '#ffffff', .1), md, dk), INK, 3);
    P.line(c, [[L + 3, -30], [-24, -24], [0, -28], [24, -24], [R - 3, -30]], '#f3e2b4', 3.6);
    P.shape(c, [[-9, -110 + br], [9, -110 + br], [11, -60], [8, -24], [-8, -24], [-11, -60]], '#fbf1dc', INK, 2, true, .6);
    for (let i = 0; i < 3; i++) P.ell(c, 0, -92 + i * 18, 2.4, 2.4, '#d9a441');
    // 腕（左）
    const la = o.armL || 0; P.at(c, -26, -100 + br, 1, .16 + la + sin(e.t * 2.1) * .02, () => { P.shape(c, [[-8, -6], [8, -4], [13, 30], [11, 44], [-15, 44], [-14, 28]], P.lg(c, -14, 0, 12, 0, md, dk), INK, 2.8); P.line(c, [[-14, 40], [0, 42], [11, 40]], '#f3e2b4', 3); P.ell(c, -2, 50, 7.5, 7.5, o.skin, INK, 2.4); if (o.holdL) o.holdL(c, e); });
    // えりとマフラー
    P.shape(c, [[-25, -112 + br], [0, -104 + br], [25, -112 + br], [22, -124 + br], [-22, -124 + br]], o.scarf, INK, 2.6);
    P.shape(c, [[10, -112 + br], [22, -112 + br], [27 + sin(e.t * 2.4) * 3, -84], [30 + sin(e.t * 2.4) * 5, -70], [17 + sin(e.t * 2.4) * 4, -70], [13, -88]], P.mix(o.scarf, '#40203a', .16), INK, 2.4);
    P.crest(c, -17, -96 + br, 7, '#ffdf7e', INK, 1.6);
    // 腕（右）
    P.at(c, 26, -100 + br, 1, -.16 - w * 1.9 - (o.armR || 0), () => { P.shape(c, [[-8, -4], [8, -6], [14, 28], [15, 44], [-11, 44], [-13, 30]], P.lg(c, -12, 0, 15, 0, md, dk), INK, 2.8); P.line(c, [[-11, 40], [0, 42], [14, 40]], '#f3e2b4', 3); if (o.wand) wand(c, 4, 52, 2.7 - (1 - w) * .45, e); P.ell(c, 2, 50, 7.5, 7.5, o.skin, INK, 2.4); });
    return br;
  }

  // ノエ：主人公。岬の灯台の子
  C.noe = (c, e) => {
    const o = { seed: 1, skin: '#ffdcbf', robe: '#4c5fa8', robeD: '#33407c', scarf: '#e2604f', eye: '#3f7a6a', wand: true, voiced: true }, H = '#eda356', HD = '#c97a37';
    c.translate(shiver(e), 0); const br = pupilBody(c, e, o), y = -158 + br;
    P.shape(c, [[-46, y - 6], [-40, y - 38], [-12, y - 54], [20, y - 52], [44, y - 32], [48, y + 4], [41, y + 28], [24, y + 36], [-26, y + 36], [-42, y + 26]], HD, INK, 3);
    for (const s of [-1, 1]) P.ell(c, s * 41, y + 6, 7, 9, o.skin, INK, 2.4);
    P.shape(c, [[-39, y - 8], [-30, y - 34], [0, y - 42], [30, y - 34], [39, y - 8], [35, y + 18], [18, y + 33], [0, y + 37], [-18, y + 33], [-35, y + 18]], P.lg(c, -20, y - 30, 20, y + 40, '#ffe7cf', '#ffd3b0'), INK, 3);
    face(c, 0, y + 7, 10.5, e, o);
    c.fillStyle = 'rgba(200,110,70,.5)'; for (const [a, b] of [[-24, 21], [-19, 24], [24, 21], [19, 24]]) { c.beginPath(); c.arc(a, y + b, 1.4, 0, TAU); c.fill(); }
    P.shape(c, [[-46, y - 2], [-44, y - 30], [-22, y - 52], [8, y - 56], [36, y - 42], [47, y - 14], [45, y + 3], [36, y - 15], [27, y - 6], [18, y - 24], [6, y - 8], [-4, y - 26], [-16, y - 7], [-26, y - 21], [-36, y - 4], [-41, y + 6]], P.lg(c, 0, y - 56, 0, y, '#ffc477', H), INK, 3, true, .7);
    P.shape(c, [[2, y - 50], [-6, y - 66], [6, y - 78 + sin(e.t * 3) * 2], [22, y - 74], [10, y - 66], [18, y - 52]], H, INK, 2.8, true, .8);
    P.q(c, -28, y - 36, -14, y - 48, 6, y - 48, 'rgba(255,240,200,.7)', 4);
  };
  C.noe.bust = [0, -150, 1];

  // コルネ：几帳面な優等生
  C.corne = (c, e) => {
    const o = { seed: 2, skin: '#ffe3d2', robe: '#4c5fa8', robeD: '#33407c', scarf: '#3fae9c', eye: '#7b58c4', voiced: true, armL: -.75, holdL: () => P.at(c, 6, 46, 1, .8, () => { P.rr(c, -16, -20, 32, 40, 4, '#a7445c', INK, 2.6); P.rr(c, -11, -14, 22, 12, 2, '#ffe9b8'); P.seg(c, -12, 16, 13, 16, '#ffe9b8', 2.5); }) }, H = '#c3a6ec', HD = '#9677cc';
    c.translate(shiver(e), 0); const sw = sin(e.t * 2) * .05;
    for (const s of [-1, 1]) P.at(c, s * 46, -164, [s, 1], 0, () => { c.rotate(sw * s + .04); let yy = 0; for (let i = 0; i < 4; i++) { const r = 19 - i * 3.6; P.shape(c, [[-r, yy - 7], [r, yy - 12], [r * .95, yy + 8], [-r * .8, yy + 13]], i % 2 ? HD : H, INK, 2.8); P.q(c, -r * .5, yy + 2, 0, yy + 3, r * .6, yy - 3, 'rgba(255,255,255,.45)', 2.6); yy += 16 - i; } P.shape(c, [[-4, yy - 6], [6, yy - 8], [3, yy + 8]], H, INK, 2.4); });
    const br = pupilBody(c, e, o), y = -160 + br;
    P.shape(c, [[-45, y], [-42, y - 32], [-20, y - 50], [20, y - 50], [42, y - 32], [45, y], [38, y + 26], [20, y + 36], [-20, y + 36], [-38, y + 26]], HD, INK, 3);
    for (const s of [-1, 1]) P.ell(c, s * 39, y + 7, 6, 8, o.skin, INK, 2.4);
    P.shape(c, [[-37, y - 8], [-29, y - 34], [0, y - 41], [29, y - 34], [37, y - 8], [32, y + 18], [16, y + 32], [0, y + 36], [-16, y + 32], [-32, y + 18]], P.lg(c, -20, y - 30, 20, y + 40, '#fff0e4', '#ffdac6'), INK, 3);
    face(c, 0, y + 7, 10.2, e, Object.assign(o, { browW: 3.4, browCol: '#6b4a9c' }));
    for (const s of [-1, 1]) P.ell(c, s * 11.5, y + 7, 13.5, 13.5, 'rgba(200,235,255,.16)', '#b8863b', 2.4); P.q(c, -2.5, y + 5, 0, y + 3, 2.5, y + 5, '#b8863b', 2.4);
    P.shape(c, [[-44, y + 4], [-43, y - 28], [-22, y - 50], [4, y - 54], [28, y - 47], [43, y - 26], [44, y + 4], [36, y - 12], [22, y - 22], [2, y - 24], [-8, y - 34], [-16, y - 22], [-34, y - 10]], P.lg(c, 0, y - 54, 0, y - 4, '#dcc7fb', H), INK, 3, true, .9);
    P.q(c, 6, y - 43, 24, y - 38, 33, y - 24, 'rgba(255,255,255,.55)', 4);
    for (const s of [-1, 1]) P.at(c, s * 43, y - 22, [s, 1], 0, () => { P.shape(c, [[0, 0], [12, -11], [15, 4]], o.scarf, INK, 2.2, true, .5); P.shape(c, [[0, 0], [-9, -13], [-12, 1]], o.scarf, INK, 2.2, true, .5); P.ell(c, 0, 0, 4, 4, '#ffe08a', INK, 1.8); });
  };
  C.corne.bust = [0, -150, 1];

  // ドン：こけむした石の子
  C.don = (c, e) => {
    const S1 = '#b9b3c4', S2 = '#8f88a2', S3 = '#a39db3', b = sin(e.t * 1.5) * 1.6, fly = e.W === 0, fl = fly ? sin(e.t * 5) * .28 : 0;
    c.translate(shiver(e), 0);
    const stone = (p, f) => P.shape(c, p, f, INK, 3, true, .8);
    for (const s of [-1, 1]) stone([[s * 14, -34], [s * 48, -36], [s * 54, -8], [s * 44, 2], [s * 14, 2], [s * 9, -14]], P.lg(c, 0, -34, 0, 0, S3, S2));
    P.at(c, -66, -116 + b, 1, .12 + (fly ? 1.0 + fl : 0), () => { stone([[-16, -14], [10, -18], [16, 8], [8, 30], [-14, 28], [-20, 6]], S3); stone([[-19, 28], [10, 26], [15, 50], [-2, 62], [-22, 52]], S1); });
    P.at(c, 66, -116 + b, 1, -.12 - (fly ? 1.0 + fl : 0), () => { stone([[16, -14], [-10, -18], [-16, 8], [-8, 30], [14, 28], [20, 6]], S2); stone([[19, 28], [-10, 26], [-15, 50], [2, 62], [22, 52]], S3); });
    stone([[-52, -122 + b], [-22, -140 + b], [26, -139 + b], [55, -118 + b], [66, -78], [56, -38], [24, -24], [-26, -24], [-57, -40], [-65, -80]], P.lg(c, -60, -140, 60, -20, '#cbc5d4', S1, S2));
    P.line(c, [[-38, -58], [-24, -50], [-28, -36]], 'rgba(80,65,110,.35)', 3); P.line(c, [[42, -96], [34, -84], [44, -74]], 'rgba(80,65,110,.35)', 3);
    c.fillStyle = 'rgba(255,255,255,.22)'; for (const [x, y, r] of [[-34, -104, 7], [-44, -84, 4], [18, -48, 5], [-8, -118, 4]]) { c.beginPath(); c.arc(x, y + b, r, 0, TAU); c.fill(); }
    // 小さすぎるケープと校章
    P.shape(c, [[-47, -132 + b], [0, -122 + b], [47, -132 + b], [55, -108 + b], [28, -98 + b], [0, -96 + b], [-28, -98 + b], [-55, -108 + b]], P.lg(c, -50, 0, 50, 0, '#5d70bb', '#3a4889'), INK, 3); P.line(c, [[-52, -111 + b], [-28, -102 + b], [0, -100 + b], [28, -102 + b], [52, -111 + b]], '#f3e2b4', 3.4); P.crest(c, 0, -112 + b, 8, '#ffdf7e', INK, 1.8);
    const y = -166 + b * 1.4;
    stone([[-46, y + 2], [-38, y - 26], [-10, y - 37], [24, y - 34], [45, y - 14], [48, y + 14], [32, y + 34], [-4, y + 39], [-36, y + 30]], P.lg(c, -30, y - 30, 30, y + 40, '#d3cddb', S1, S3));
    face(c, 1, y + 6, 8.6, e, { seed: 3, skin: S1, eye: '#4b8f5a', gap: 25, brow: true, browCol: '#6f9a58', browW: 5, cheek: 'rgba(255,150,140,.32)', mouthY: 1.5, voiced: true });
    P.shape(c, [[-46, y - 8], [-40, y - 30], [-12, y - 42], [24, y - 40], [46, y - 20], [47, y - 8], [36, y - 14], [30, y - 4], [20, y - 20], [6, y - 14], [-6, y - 22], [-16, y - 10], [-26, y - 18], [-34, y - 4], [-40, y - 10]], P.lg(c, 0, y - 42, 0, y, '#a9cf72', '#6fa355'), INK, 2.8, true, .8);
    P.q(c, 10, y - 38, 12, y - 50, 9 + sin(e.t * 1.8) * 2, y - 58, '#5c8f49', 3.4); const fx = 9 + sin(e.t * 1.8) * 2, open = 1 + (e.L > 0 ? .35 : 0);
    P.flower(c, fx, y - 63, 11 * open, e.H === 0 ? '#bcd7ff' : '#ff9db0', '#ffe27a', 5, e.t * .1);
  };
  C.don.bust = [0, -160, .92];

  // カラ：からっぽの、ちいさな生きもの。五つのやわらかいツノ
  C.kara = (c, e) => {
    const lit = KM.clamp(e.glow || 0, 0, 3), full = (e.L > 0 ? 1 : 0) + (e.H > 0 ? .5 : 0) + (e.S > 0 ? .3 : 0) + (e.W > 0 ? .5 : 0), col = e.lcol || '#ffe08a', t = e.t;
    const hop = e.mood === 'happy' ? Math.abs(sin(t * 6)) * 14 : sin(t * 1.9) * 6, y = -48 - hop - (e.W === 0 ? 10 : 0), sq = 1 + sin(t * 1.9 + 1) * .03;
    const w = i => sin(t * 2.3 + i * 1.3) * 2.4;
    const pts = [[0 + w(0) * .8, -47 + w(0)], [15, -20], [42 + w(1), -17 + w(2)], [25, 6], [28 + w(3), 36], [0, 24], [-28 + w(4), 36], [-25, 6], [-42 + w(5), -17 + w(1)], [-15, -20]];
    c.translate(0, y); c.scale(1 / sq, sq); if (e.mood === 'happy') c.rotate(sin(t * 6) * .12);
    if (lit > 0) { P.glow(c, 0, 0, 90 + lit * 45, col, .55 + lit * .12); }
    const a = c.globalAlpha, tint = lit > 0 ? P.mix('#e9f4ff', col.length === 7 ? col : '#ffe08a', KM.clamp(.35 + lit * .22, 0, .95)) : '#dfeeff';
    c.globalAlpha = a * KM.clamp(.5 + full * .22, .5, 1); P.shape(c, pts, P.rg(c, -8, -12, 4, 54, lit > 0 ? '#fffdf0' : '#ffffff', tint, lit > 0 ? P.mix(tint, '#ffb347', .25) : '#a9c2ec'), null, 0, true, 1.05);
    c.globalAlpha = a * .92; P.shape(c, pts, null, lit > 0 ? P.mix(INK, '#a8632a', .55) : '#6d7fb5', 2.8, true, 1.05);
    c.globalAlpha = a * .7; P.q(c, -9, -30, -3, -36, 2, -37, '#fff', 4); P.ell(c, -31, -14, 4, 2.6, '#fff'); c.globalAlpha = a;
    const m = e.mood || 'smile', lk = (e.look || 0) * 3;
    if (blinkAt(t, 5)) { for (const s of [-1, 1]) P.q(c, s * 10 - 5, -2, s * 10, 1, s * 10 + 5, -2, INK, 2.6); }
    else if (m === 'happy' || m === 'relax') { for (const s of [-1, 1]) P.q(c, s * 10 - 5.5, m === 'happy' ? 1 : -3, s * 10, m === 'happy' ? -8 : 3, s * 10 + 5.5, m === 'happy' ? 1 : -3, INK, 3); }
    else for (const s of [-1, 1]) { P.ell(c, s * 10 + lk, -3, 4.8, m === 'surprise' ? 8 : 6.8, '#2a1d40'); P.ell(c, s * 10 + lk - 1.6, -5.6, 1.9, 2.2, '#fff'); if (m === 'sad') P.q(c, s * 15, -12, s * 11, -14, s * 6, -16, '#5a4a80', 2.2); }
    for (const s of [-1, 1]) P.ell(c, s * 18, 5, 5, 3, e.H === 0 ? 'rgba(130,170,240,.55)' : 'rgba(255,130,120,.55)');
    if (e.talk || m === 'happy' || m === 'surprise') P.ell(c, 0, 8, 3.4, e.talk ? 2 + Math.abs(sin(t * 15)) * 4 : 4, '#a8434f', INK, 2); else if (m === 'sad') P.q(c, -4, 10, 0, 6, 4, 10, INK, 2.4); else P.q(c, -4, 6, 0, 10, 4, 6, INK, 2.4);
    if (e.flower) { P.flower(c, 18, -30, 16.5, INK, INK, 5, .3); P.flower(c, 18, -30, 13, '#ffffff', '#ffb938', 5, .3); }
  };
  C.kara.bust = [0, -62, 1.45];

  // バルト先生：ひげの大先生
  C.balto = (c, e) => {
    const b = sin(e.t * 1.3) * 1.6, R = '#4f8a6b', RD = '#2f5d4c', SK = '#f6cfa9'; c.translate(shiver(e), 0);
    P.shape(c, [[-34, -196 + b], [34, -196 + b], [58, -150], [68, -80], [80, -4], [40, 3], [0, -2], [-40, 3], [-80, -4], [-68, -80], [-58, -150]], P.lg(c, -80, 0, 80, 0, P.mix(R, '#ffffff', .12), R, RD), INK, 3.2);
    P.line(c, [[-78, -14], [-40, -7], [0, -12], [40, -7], [78, -14]], '#eec767', 5); for (let i = 0; i < 5; i++) P.crest(c, -56 + i * 28, -26 + Math.abs(i - 2) * 2, 5.5, '#eec767');
    P.shape(c, [[-60, -72], [-20, -66], [20, -66], [62, -72], [62, -60], [20, -54], [-20, -54], [-61, -60]], '#8b5a3a', INK, 2.6); P.rr(c, -10, -73, 20, 20, 4, '#f0c75e', INK, 2.4);
    P.at(c, -50, -172 + b, 1, .22, () => { P.shape(c, [[-14, -10], [14, -6], [22, 50], [16, 74], [-20, 74], [-22, 48]], P.lg(c, -20, 0, 20, 0, R, RD), INK, 3); P.ell(c, -2, 82, 11, 10, SK, INK, 2.6); });
    P.at(c, 50, -172 + b, 1, -.22 - (e.wand || 0) * 1.5, () => { P.shape(c, [[14, -10], [-14, -6], [-22, 50], [-16, 74], [20, 74], [22, 48]], P.lg(c, -20, 0, 20, 0, R, RD), INK, 3); if (e.wand) wand(c, 4, 86, 2.6, e); P.ell(c, 2, 82, 11, 10, SK, INK, 2.6); });
    const y = -222 + b;
    P.shape(c, [[-40, y - 4], [-30, y - 34], [0, y - 42], [30, y - 34], [40, y - 4], [34, y + 26], [0, y + 38], [-34, y + 26]], P.lg(c, -30, y - 30, 30, y + 30, '#ffe0c0', SK), INK, 3);
    for (const s of [-1, 1]) P.ell(c, s * 41, y + 2, 7, 10, SK, INK, 2.6);
    face(c, 0, y - 1, 9, e, { seed: 4, skin: SK, eye: '#4a5f94', gap: 29, brow: true, browCol: '#8d7a70', browW: 7, voiced: true, mouthY: 3.4 });
    // ひげ
    const tk = e.talk ? Math.abs(sin(e.t * 14)) * 5 : 0;
    P.shape(c, [[-42, y + 2], [-30, y + 14], [-10, y + 15], [0, y + 20], [10, y + 15], [30, y + 14], [42, y + 2], [50, y + 38], [38, y + 72], [16, y + 100 + tk], [0, y + 114 + tk], [-16, y + 100 + tk], [-38, y + 72], [-50, y + 38]], P.lg(c, -40, y, 40, y + 90, '#d9c6b2', '#ab9484', '#8a7468'), INK, 3);
    for (const [a, d, f] of [[-26, 30, 66], [-10, 34, 88], [8, 34, 90], [25, 30, 66]]) P.q(c, a, y + d, a * .8 - 4, y + (d + f) / 2, a * .5, y + f, 'rgba(90,65,65,.35)', 3);
    P.shape(c, [[-30, y + 26 + tk * .3], [-14, y + 14], [0, y + 19], [14, y + 14], [30, y + 26 + tk * .3], [12, y + 27], [0, y + 25], [-12, y + 27]], '#e8d9c8', INK, 2.6); P.shape(c, [[-9, y + 4], [0, y - 4], [9, y + 4], [10, y + 13], [0, y + 17], [-10, y + 13]], '#f2b68f', INK, 2.4); if (e.talk || e.mood === 'happy' || e.mood === 'laugh') P.ell(c, 0, y + 33, 8, 3 + tk, '#a8434f', INK, 2.4);
    // ぼうしと小鳥
    P.shape(c, [[-64, y - 24], [-30, y - 34], [0, y - 37], [30, y - 34], [64, y - 24], [44, y - 40], [0, y - 48], [-44, y - 40]], RD, INK, 3); P.shape(c, [[-37, y - 38], [-26, y - 78], [-6, y - 112], [26, y - 128], [44, y - 118], [26, y - 106], [30, y - 74], [37, y - 38], [0, y - 48]], P.lg(c, -36, 0, 40, 0, P.mix(R, '#ffffff', .1), RD), INK, 3, true, .8);
    P.line(c, [[-34, y - 46], [0, y - 56], [35, y - 46]], '#eec767', 6); P.at(c, -30, y - 46 + sin(e.t * 4) * 1.2, 1, 0, () => { P.shape(c, [[-16, -4], [-6, -20], [8, -18], [12, -6], [4, 3], [-10, 3]], '#ffb35c', INK, 2.4); P.poly(c, [[-15, -9], [-25, -6], [-14, -3]], '#e2604f', INK, 2); P.ell(c, -8, -11, 2, 2.4, INK); P.q(c, 0, -10, 6, -6, 10, -11, INK, 2); });
  };
  C.balto.bust = [0, -212, .92];

  // オルガ校長：小さな体に大きなぼうし
  C.olga = (c, e) => {
    const b = sin(e.t * 1.7) * 1.4, R = '#9a5fae', RD = '#6a3a86', SK = '#ffdcc6'; c.translate(shiver(e), 0);
    P.shape(c, [[-24, -84 + b], [24, -84 + b], [42, -46], [52, -3], [22, 2], [0, -1], [-22, 2], [-52, -3], [-42, -46]], P.lg(c, -50, 0, 50, 0, P.mix(R, '#ffffff', .15), R, RD), INK, 3); P.line(c, [[-49, -12], [-22, -7], [0, -10], [22, -7], [49, -12]], '#ffd98a', 4);
    P.at(c, -30, -70 + b, 1, .35, () => { P.shape(c, [[-8, -6], [8, -4], [11, 26], [-13, 26]], R, INK, 2.6); P.ell(c, -1, 31, 6.5, 6.5, SK, INK, 2.2); P.ell(c, -1, 40, 9, 9, null, '#d9a441', 3); for (const [x, y, r] of [[-9, 50, .4], [-1, 54, 0], [8, 50, -.4]]) P.at(c, x, y, 1, r, () => { P.seg(c, 0, -4, 0, 16, '#e9b95a', 3.4); P.seg(c, 0, 14, 6, 14, '#e9b95a', 3); P.seg(c, 0, 8, 5, 8, '#e9b95a', 3); }); });
    P.at(c, 30, -70 + b, 1, -.35 - (e.wand || 0) * 1.6, () => { P.shape(c, [[8, -6], [-8, -4], [-11, 26], [13, 26]], RD, INK, 2.6); if (e.wand) wand(c, 2, 34, 2.6, e); P.ell(c, 1, 31, 6.5, 6.5, SK, INK, 2.2); });
    const y = -108 + b; P.ell(c, 0, y - 8, 40, 36, '#efeaf4', INK, 3); for (const s of [-1, 1]) P.ell(c, s * 39, y + 6, 12, 14, '#efeaf4', INK, 2.6);
    P.shape(c, [[-33, y - 6], [-24, y - 28], [0, y - 34], [24, y - 28], [33, y - 6], [27, y + 18], [0, y + 29], [-27, y + 18]], P.lg(c, -20, y - 30, 20, y + 30, '#fff0e2', SK), INK, 3);
    face(c, 0, y + 2, 8, e, { seed: 6, skin: SK, eye: '#8a5a2e', gap: 25, browCol: '#c9bfd4', browW: 4, voiced: true, mouthY: 2 });
    for (const s of [-1, 1]) P.ell(c, s * 15.5, y + 2, 12, 12, 'rgba(210,240,255,.2)', '#d9a441', 2.4); P.ell(c, 0, y + 9, 4, 3.4, '#f7b99a', INK, 2);
    P.shape(c, [[-78, y - 16], [-36, y - 30], [0, y - 33], [36, y - 30], [78, y - 16], [48, y - 40], [0, y - 48], [-48, y - 40]], RD, INK, 3); P.shape(c, [[-38, y - 36], [-32, y - 70], [-18, y - 104], [-34, y - 126], [-10, y - 122], [14, y - 98], [30, y - 68], [38, y - 36], [0, y - 48]], P.lg(c, -36, 0, 36, 0, P.mix(R, '#ffffff', .18), RD), INK, 3, true, .85);
    P.line(c, [[-35, y - 44], [0, y - 57], [35, y - 44]], '#ffd98a', 6); P.crest(c, 0, y - 62, 11, '#ffdf7e', INK, 2.4);
  };
  C.olga.bust = [0, -112, 1.05];

  // ジュジュ料理長：火トカゲ
  C.juju = (c, e) => {
    const b = sin(e.t * (e.H < 2 ? 1 : 2.6)) * (e.H < 2 ? 1 : 2.4), K = e.H >= 2 ? '#f2803f' : e.H === 1 ? '#c98463' : '#93a0c4', KD = P.mix(K, '#6a2030', .35); if (e.H < 2 && !e.mood) e.mood = e.H ? 'sleepy' : 'sleep';
    P.shape(c, [[24, -34], [58, -26], [86, -48], [92, -78], [100, -74], [98, -40], [66, -6], [22, -8]], P.lg(c, 20, 0, 100, 0, K, KD), INK, 3);
    if (e.H >= 1) P.at(c, 97, -80, [.6 + e.H * .28, .6 + e.H * .28], sin(e.t * 7) * .12, () => { const f = sin(e.t * 17) * 3; P.glow(c, 0, -14, 60, '#ff9a4a', .6); P.shape(c, [[-13, 4], [-16, -12], [-6, -26], [2, -46 + f], [8, -26], [16, -14], [12, 4], [0, 9]], '#ff9a3d', INK, 2.4); P.shape(c, [[-6, 3], [-6, -10], [1, -24 + f], [7, -9], [6, 3]], '#ffe28a'); });
    for (const s of [-1, 1]) P.shape(c, [[s * 10, -30], [s * 30, -30], [s * 34, -8], [s * 42, 0], [s * 8, 1]], K, INK, 2.8);
    P.shape(c, [[-30, -122 + b], [30, -122 + b], [44, -80], [42, -30], [0, -20], [-42, -30], [-44, -80]], P.lg(c, -44, 0, 44, 0, P.mix(K, '#ffffff', .15), K, KD), INK, 3);
    P.shape(c, [[-26, -112 + b], [26, -112 + b], [35, -78], [33, -36], [0, -28], [-33, -36], [-35, -78]], '#fffaf0', INK, 2.6); P.rr(c, -16, -72, 32, 22, 6, '#f3e6d2', INK, 2.2);
    P.at(c, -38, -112 + b, 1, .5, () => { P.shape(c, [[-9, -6], [9, -4], [10, 34], [-9, 36]], K, INK, 2.8); P.ell(c, 0, 40, 10, 9, K, INK, 2.6); });
    P.at(c, 38, -112 + b, 1, -1.2 - (e.wand || 0) + sin(e.t * 3) * .08, () => { P.shape(c, [[-9, -4], [9, -6], [9, 36], [-10, 34]], K, INK, 2.8); P.seg(c, 0, 10, 0, 74, '#a06a42', 6); P.ell(c, 0, 82, 11, 15, '#c78a58', INK, 2.6); P.ell(c, 0, 40, 10, 9, K, INK, 2.6); });
    const y = -150 + b; P.shape(c, [[-40, y - 12], [-24, y - 34], [24, y - 34], [40, y - 12], [54, y + 12], [36, y + 32], [0, y + 38], [-36, y + 32], [-54, y + 12]], P.lg(c, 0, y - 34, 0, y + 36, P.mix(K, '#ffffff', .22), K), INK, 3);
    P.ell(c, 0, y + 22, 34, 13, P.mix(K, '#fff0c8', .5)); face(c, 0, y - 4, 10, e, { seed: 7, skin: K, eye: '#e0a11d', gap: 38, brow: false, mouthY: 2.3, mouthS: 1.6, warmMood: false, cheek: 'rgba(255,220,120,.4)' }); for (const s of [-1, 1]) P.ell(c, s * 6, y + 10, 1.8, 1.4, INK);
    P.shape(c, [[-26, y - 30], [-32, y - 54], [-44, y - 76], [-26, y - 92], [-6, y - 84], [8, y - 96], [26, y - 86], [44, y - 78], [34, y - 54], [27, y - 30], [0, y - 36]], P.lg(c, -40, 0, 40, 0, '#ffffff', '#e7e0ee'), INK, 3); P.line(c, [[-29, y - 44], [0, y - 50], [30, y - 44]], '#e2604f', 5);
  };
  C.juju.bust = [0, -150, .98];

  // 門の石像（ガル・ゴル）
  C.gar = (c, e, o) => {
    const S = o.lit, D = P.mix(S, '#3b3060', .4), b = sin(e.t * 1.4 + o.seed) * 1; const ft = e.W === 0 ? sin(e.t * 9) * .3 : 0;
    for (const s of [-1, 1]) P.at(c, s * 26, -74, [s, 1], -ft, () => P.shape(c, [[0, 6], [16, -26], [46, -40], [40, -20], [52, -14], [40, 0], [46, 10], [26, 10], [8, 20]], D, INK, 2.8, true, .6));
    P.shape(c, [[-28, -78], [28, -78], [40, -36], [42, -2], [-42, -2], [-40, -36]], P.lg(c, -40, 0, 40, 0, P.mix(S, '#ffffff', .2), S, D), INK, 3); for (const s of [-1, 1]) { P.shape(c, [[s * 10, -44], [s * 24, -44], [s * 26, -8], [s * 34, 1], [s * 8, 1]], S, INK, 2.8); P.seg(c, s * 17, -6, s * 17, 0, INK, 2); P.seg(c, s * 24, -6, s * 25, 0, INK, 2); }
    const y = -100 + b; for (const s of [-1, 1]) P.shape(c, o.ear ? [[s * 22, y - 22], [s * 46, y - 34], [s * 38, y - 2]] : [[s * 14, y - 26], [s * 26, y - 56], [s * 38, y - 14]], D, INK, 2.8, true, .6);
    P.shape(c, [[-38, y - 8], [-26, y - 32], [0, y - 37], [26, y - 32], [38, y - 8], [42, y + 14], [26, y + 32], [0, y + 35], [-26, y + 32], [-42, y + 14]], P.lg(c, -30, y - 30, 30, y + 34, P.mix(S, '#ffffff', .28), S), INK, 3);
    face(c, 0, y - 4, 8.6, e, { seed: o.seed, skin: S, eye: o.eye, gap: 28, browCol: D, browW: 6, cheek: 'rgba(120,90,160,.2)', mouthY: 2.2, mouthS: 1.25, voiced: false }); P.ell(c, 0, y + 7, 6, 4, D, INK, 2); if (!e.talk && !['happy', 'laugh', 'surprise'].includes(e.mood)) for (const s of [-1, 1]) P.poly(c, [[s * 9 - 3, y + 17], [s * 9 + 3, y + 17], [s * 9, y + 24]], '#fffbe8', INK, 1.8);
  };
  C.gal = (c, e) => C.gar(c, e, { seed: 8, lit: '#b5aac6', eye: '#d08a2e', ear: true }); C.gal.bust = [0, -96, 1.2];
  C.gol = (c, e) => C.gar(c, e, { seed: 9, lit: '#a3b0c4', eye: '#3f8fa8', ear: false }); C.gol.bust = [0, -96, 1.2];

  // カエル（小さいの・ぬし）
  C.frog = (c, e) => {
    const K = '#8cc95a', D = '#5a9a45', b = Math.abs(sin(e.t * 1.8 + (e.seed || 0))) * 2, puff = (e.talk || e.S >= 2) ? Math.abs(sin(e.t * 9)) * 9 : 2;
    for (const s of [-1, 1]) P.shape(c, [[s * 12, -14], [s * 34, -18], [s * 36, -4], [s * 42, 1], [s * 14, 1]], D, INK, 2.6);
    P.shape(c, [[-26, -30 - b], [0, -38 - b], [26, -30 - b], [32, -12], [20, 0], [-20, 0], [-32, -12]], P.lg(c, 0, -38, 0, 0, '#b6e07a', K, D), INK, 2.8); P.ell(c, 0, -9, 17, 8 + puff * .5, '#f2f6c4', null); if (puff > 3) P.ell(c, 0, -8, 13 + puff, 7 + puff * .8, '#f7f9d6', INK, 2);
    for (const s of [-1, 1]) { P.ell(c, s * 14, -39 - b, 10, 10, K, INK, 2.6); P.ell(c, s * 14, -40 - b, 6.4, 7, '#fff', INK, 1.4); P.ell(c, s * 14 + (e.look || 0) * 2, -39 - b, 3.4, 4.6, INK); }
    P.q(c, -17, -20 - b, 0, -13 - b, 17, -20 - b, INK, 2.6); for (const s of [-1, 1]) P.ell(c, s * 21, -20 - b, 4, 2.6, 'rgba(255,130,120,.5)');
  };
  C.frog.bust = [0, -28, 1.9];
  C.nushi = (c, e) => {
    const K = '#5fa58a', D = '#38705f', b = sin(e.t * 1.1) * 2.4, puff = e.talk || e.S >= 1 && e.sing ? Math.abs(sin(e.t * 5)) : 0;
    for (const s of [-1, 1]) P.shape(c, [[s * 34, -46], [s * 92, -58], [s * 104, -20], [s * 116, 0], [s * 40, 2]], P.lg(c, 0, -58, 0, 0, K, D), INK, 3.4);
    P.shape(c, [[-78, -84 - b], [-40, -114 - b], [40, -114 - b], [78, -84 - b], [92, -38], [62, 0], [-62, 0], [-92, -38]], P.lg(c, 0, -114, 0, 0, '#93cfae', K, D), INK, 3.4);
    for (const [x, y, r] of [[-60, -64, 8], [-70, -42, 6], [62, -66, 9], [72, -40, 5], [0, -104, 7], [22, -100, 5]]) P.ell(c, x, y - b, r, r * .8, 'rgba(40,90,75,.4)');
    P.shape(c, [[-46, -46], [0, -56], [46, -46], [54, -20], [30, -4], [-30, -4], [-54, -20]], '#eef2cf'); if (puff > .05) P.ell(c, 0, -30, 40 + puff * 20, 24 + puff * 16, '#f7f9d6', INK, 2.8);
    for (const s of [-1, 1]) { P.ell(c, s * 42, -118 - b, 26, 25, K, INK, 3.2); const sl = e.mood === 'surprise' || e.mood === 'happy' ? 1 : .55; P.clip(c, () => { c.beginPath(); c.ellipse(s * 42, -119 - b, 18, 18, 0, 0, TAU); }, () => { P.ell(c, s * 42, -119 - b, 18, 18, '#fff7d8'); P.ell(c, s * 42 + (e.look || 0) * 5, -115 - b, 9, 11, INK); P.ell(c, s * 42 - 3, -120 - b, 3, 3.4, '#fff'); c.fillStyle = K; c.fillRect(s * 42 - 20, -140 - b, 40, 38 * (1 - sl)); }); P.ell(c, s * 42, -119 - b, 18, 18, null, INK, 2.8); }
    P.q(c, -56, -74 - b, 0, -56 - b + puff * 8, 56, -74 - b, INK, 3.6); for (const s of [-1, 1]) { P.ell(c, s * 64, -72 - b, 9, 5, 'rgba(255,140,120,.45)'); P.q(c, s * 30, -62 - b, s * 40, -52 - b, s * 52, -44 - b, '#e9e4c4', 4); }
    P.shape(c, [[-34, -138 - b], [0, -146 - b], [34, -138 - b], [20, -131 - b], [0, -134 - b], [-20, -131 - b]], '#5c9a55', INK, 2.8); for (let i = 0; i < 5; i++) P.at(c, 0, -142 - b, 1, (i - 2) * .5, () => P.shape(c, [[-7, 0], [-6, -14], [0, -26], [6, -14], [7, 0]], i % 2 ? '#ffc2d4' : '#ffe0ea', INK, 2)); 
  };
  C.nushi.bust = [0, -86, .92];

  // ふたご
  const twin = (c, e, o) => {
    c.translate(shiver(e), 0); const b = Math.abs(sin(e.t * 2.6 + o.seed)) * 3;
    for (const s of [-1, 1]) P.shape(c, [[s * 5, -18], [s * 17, -18], [s * 18, -5], [s * 23, 0], [s * 4, 1]], '#6d4636', INK, 2.4); P.shape(c, [[-17, -70 - b], [17, -70 - b], [28, -34], [30, -14], [0, -10], [-30, -14], [-28, -34]], P.lg(c, -28, 0, 28, 0, P.mix(o.col, '#ffffff', .25), o.col), INK, 2.8); P.line(c, [[-28, -26], [0, -22], [28, -26]], '#fff3d4', 3.4);
    for (const s of [-1, 1]) P.at(c, s * 20, -62 - b, 1, -s * .4 + sin(e.t * 3 + s) * .1, () => { P.shape(c, [[-6, -4], [6, -4], [7, 20], [-7, 20]], o.col, INK, 2.4); P.ell(c, 0, 24, 5.5, 5.5, '#ffdcc0', INK, 2); });
    const y = -94 - b; P.shape(c, [[-33, y - 4], [-24, y - 27], [0, y - 33], [24, y - 27], [33, y - 4], [27, y + 20], [0, y + 29], [-27, y + 20]], P.lg(c, 0, y - 30, 0, y + 30, '#ffe9d6', '#ffd4b4'), INK, 2.8); face(c, 0, y + 4, 8.6, e, { seed: o.seed, skin: '#ffdcc0', eye: '#4a3a7a', gap: 24, voiced: true });
    for (const s of [-1, 1]) P.shape(c, [[s * 26, y - 14], [s * 36, y - 4], [s * 33, y + 16], [s * 26, y + 8]], '#8a5a3c', INK, 2.4); P.shape(c, [[-22, y - 16], [-8, y - 8], [4, y - 16], [16, y - 9], [24, y - 18], [0, y - 28]], '#8a5a3c', INK, 2.2); P.shape(c, [[-37, y - 12], [-31, y - 36], [0, y - 50], [31, y - 36], [37, y - 12], [0, y - 21]], P.lg(c, -30, 0, 30, 0, P.mix(o.hat, '#ffffff', .25), o.hat), INK, 2.8); P.line(c, [[-37, y - 13], [0, y - 22], [37, y - 13]], '#fff3d4', 7); P.ell(c, 0, y - 53, 8.5, 8, '#fff3d4', INK, 2.4);
  };
  C.pam = (c, e) => twin(c, e, { seed: 11, col: '#e9a93f', hat: '#e2604f' }); C.pam.bust = [0, -88, 1.4];
  C.pom = (c, e) => twin(c, e, { seed: 12, col: '#55a3c9', hat: '#3f6fc0' }); C.pom.bust = [0, -88, 1.4];

  // パン屋のマルタさん（町の人）
  C.marta = (c, e) => {
    c.translate(shiver(e), 0); const b = sin(e.t * 1.9) * 1.5; P.shape(c, [[-30, -126 + b], [30, -126 + b], [48, -80], [60, -6], [0, 2], [-60, -6], [-48, -80]], P.lg(c, -60, 0, 60, 0, '#e58a72', '#c25d53'), INK, 3); P.shape(c, [[-22, -118 + b], [22, -118 + b], [30, -60], [38, -12], [0, -7], [-38, -12], [-30, -60]], '#fff7e6', INK, 2.6);
    for (const s of [-1, 1]) P.at(c, s * 36, -114 + b, 1, -s * .3, () => { P.shape(c, [[-9, -6], [9, -6], [12, 40], [-12, 40]], '#d97766', INK, 2.8); P.ell(c, 0, 46, 9, 8.5, '#ffd9bd', INK, 2.4); });
    const y = -156 + b; P.ell(c, 0, y - 42, 21, 18, '#8a4b34', INK, 2.8); P.shape(c, [[-42, y], [-32, y - 32], [0, y - 41], [32, y - 32], [42, y], [34, y + 26], [0, y + 36], [-34, y + 26]], P.lg(c, 0, y - 30, 0, y + 34, '#ffe9d4', '#ffd0ae'), INK, 3); face(c, 0, y + 4, 9.4, e, { seed: 13, skin: '#ffd9bd', eye: '#6b4226', gap: 29, voiced: true }); P.shape(c, [[-43, y + 2], [-34, y - 33], [0, y - 43], [34, y - 33], [43, y + 2], [28, y - 18], [0, y - 26], [-28, y - 18]], '#a35c3e', INK, 2.8); P.line(c, [[-36, y - 22], [0, y - 36], [36, y - 22]], '#fff3d4', 7);
  };
  C.marta.bust = [0, -148, .98];

  // アカリグイ：灯りを のみこむもの
  C.gui = (c, e) => {
    const t = e.t, n = e.full === undefined ? 1 : e.full, w = (i, k = 7) => sin(t * 1.1 + i * 1.7) * k, sc = .5 + n * .5; c.scale(sc, sc);
    const pts = [[w(0), -330 + w(1)], [66, -236], [176 + w(2), -226 + w(3)], [150, -110], [196 + w(4), -6], [80, -14], [0, 4], [-80, -14], [-196 + w(5), -6], [-150, -110], [-176 + w(6), -226 + w(7)], [-66, -236]];
    P.shape(c, pts, P.rg(c, 0, -150, 20, 260, '#4a3d86', '#2b2156', '#17102f'), '#0d0820', 5, true, 1.05);
    c.globalAlpha = .35; P.shape(c, pts.map(([x, y]) => [x * .86, -150 + (y + 150) * .86]), null, '#8f7fe0', 3, true, 1.05); c.globalAlpha = 1;
    const g = Math.round((e.lights === undefined ? 26 : e.lights)), rnd = KM.rng(5); for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 105, x = Math.cos(a) * d + sin(t * .7 + i) * 6, y = -128 + Math.sin(a) * d * .9 + sin(t * .9 + i * 2) * 6, r = rnd.r(16, 34), cl = rnd.pick(['#ffd98a', '#ffb870', '#fff0c0', '#a8e4ff', '#ffc2d8']); if (i < g) { P.glow(c, x, y, r * 1.5, cl, .34 + sin(t * 3 + i) * .12); P.ell(c, x, y, 3, 3, '#fffbe6'); } }
    const m = e.mood, by = -212, lk = (e.look || 0) * 12; for (const s of [-1, 1]) { P.ell(c, s * 38 + lk * .4, by, 23, m === 'sad' || m === 'relax' ? 13 : 27, '#f3eeff', '#0d0820', 4); P.ell(c, s * 38 + lk, by + 3, 9, m === 'sad' || m === 'relax' ? 9 : 13, '#2a1d50'); P.ell(c, s * 38 + lk - 3, by - 3, 3.4, 4, '#fff'); if (m === 'sad') P.q(c, s * 62, by - 20, s * 40, by - 30, s * 18, by - 36, '#8f7fe0', 5); }
    const op = e.eat ? 1 : e.talk ? Math.abs(sin(t * 7)) * .5 : .12; P.ell(c, lk * .5, by + 52, 26 + op * 20, 5 + op * 34, '#0d0820', '#8f7fe0', 3.4);
  };
  C.gui.bust = [0, -210, .62];

  // 海をゆく母さん
  C.mother = (c, e) => {
    c.translate(shiver(e), 0); const b = sin(e.t * 1.9) * 1.5; P.shape(c, [[-30, -140 + b], [30, -140 + b], [46, -90], [50, -30], [0, -24], [-50, -30], [-46, -90]], P.lg(c, -50, 0, 50, 0, '#4a7f9e', '#2f5876'), INK, 3); for (const s of [-1, 1]) P.shape(c, [[s * 6, -32], [s * 28, -32], [s * 30, -6], [s * 36, 0], [s * 4, 1]], '#5b3a30', INK, 2.8); P.line(c, [[-46, -78], [0, -70], [46, -78]], '#8b5a3a', 7); for (let i = 0; i < 4; i++) P.ell(c, i % 2 ? 9 : -9, -120 + (i >> 1) * 26, 3.4, 3.4, '#ffdf7e', INK, 1.4);
    for (const s of [-1, 1]) P.at(c, s * 35, -128 + b, 1, s > 0 ? -2.3 + sin(e.t * 4) * .2 : .3, () => { P.shape(c, [[-10, -6], [10, -6], [12, 42], [-12, 42]], '#3f6f8d', INK, 2.8); P.ell(c, 0, 48, 9, 9, '#f7c9a0', INK, 2.4); });
    const y = -170 + b; P.shape(c, [[-46, y + 34], [-48, y - 10], [-30, y - 38], [30, y - 38], [48, y - 10], [52, y + 40], [34, y + 52], [-32, y + 50]], '#c97a37', INK, 3); P.shape(c, [[-37, y], [-28, y - 30], [0, y - 38], [28, y - 30], [37, y], [30, y + 24], [0, y + 35], [-30, y + 24]], '#ffd9b8', INK, 3); face(c, 0, y + 5, 9.6, e, { seed: 14, skin: '#ffd9b8', eye: '#3f7a6a', gap: 28, voiced: true }); P.shape(c, [[-38, y - 2], [-30, y - 30], [0, y - 40], [32, y - 28], [38, y], [20, y - 18], [-6, y - 22], [-24, y - 10]], '#eda356', INK, 2.8); P.shape(c, [[-50, y - 22], [-34, y - 44], [0, y - 56], [34, y - 44], [50, y - 22], [0, y - 34]], '#2f4f78', INK, 3); P.crest(c, 0, y - 42, 8, '#ffdf7e', INK, 1.8);
  };
  C.mother.bust = [0, -160, .95];
})();
