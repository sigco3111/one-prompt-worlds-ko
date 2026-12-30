/* 山のひと：顔・腕・手 */
(function (root) {
  'use strict';
  const { TAU, hex, mix, css, clamp, lerp, hash, blob, E, solid, note, smoke } = root.Art;
  const SK = hex('#b79683'), SKD = hex('#8f7270'), MOSS = hex('#7d9a5c'), MOSSD = hex('#557549'), INK = hex('#3a2c35');

  function make() {
    return {
      x: 640, y: 284, scale: 0.92, awake: 0, lid: 0, look: [640, 480], lx: 0, ly: 0, brow: 0, browT: 0, tilt: 0, tiltT: 0, bob: 0, blink: 0, nextBlink: 2,
      mouth: 'rest', mw: 0, mo: 0, ear: 0, blush: 0.4, happy: 0, strain: 0, strainT: 0, shift: 0, hidden: false,
      hands: [0, 1].map(i => ({ side: i ? 1 : -1, reach: 0, reachT: 0, x: 0, y: 0, tx: 0, ty: 0, curl: 0, curlT: 0, point: 0, pointT: 0, press: 0 })),
      vis: null, tap: 0,
    };
  }
  function pal(g, base) { return root.Art.tint(g.vis, { living: true }, g.amb ? mix(base, g.amb, g.ambK || 0) : base); }

  function update(g, dt) {
    const sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
    g.lid = sm(g.lid, g.awake * (g.vis && g.vis.living < 0.5 ? 0 : 1), 5);
    const dx = (g.look[0] - g.x) / 420, dy = (g.look[1] - (g.y - 20)) / 260;
    g.lx = sm(g.lx, clamp(dx, -1, 1), 9); g.ly = sm(g.ly, clamp(dy, -1, 1), 9);
    g.brow = sm(g.brow, g.browT, 8); g.tilt = sm(g.tilt, g.tiltT, 5); g.strain = sm(g.strain, g.strainT, 6);
    g.happy = sm(g.happy, g.mouth === 'smile' || g.mouth === 'laugh' ? 1 : 0, 7);
    g.nextBlink -= dt; if (g.nextBlink < 0) { g.blink = 1; g.nextBlink = 2.4 + Math.random() * 3.5; }
    g.blink = Math.max(0, g.blink - dt * 6.5);
    const mt = { rest: [0.5, 0.02], smile: [1, 0.06], laugh: [1.05, 0.62], o: [0.4, 0.55], puzz: [0.42, 0.1], flat: [0.6, 0.02], sing: [0.55, 0.5 + Math.sin(performance.now() / 130) * 0.25], strain: [0.8, 0.12] }[g.mouth] || [0.5, 0];
    g.mw = sm(g.mw, mt[0], 10); g.mo = sm(g.mo, mt[1], 12); g.ear = Math.max(0, g.ear - dt * 0.9);
    g.hands.forEach(h => {
      h.reach = sm(h.reach, h.reachT, h.reachT ? 10 : 6.5); h.x = sm(h.x, h.tx, 13); h.y = sm(h.y, h.ty, 13); h.curl = sm(h.curl, h.curlT, 14); h.point = sm(h.point, h.pointT, 14); h.press = Math.max(0, h.press - dt * 4);
    });
  }

  // ---- 頭（原点は顔の中心） ----
  function head(ctx, g, t) {
    const v = g.vis, c = b => pal(g, b), a = g.awake;
    const sk = c(SK), skd = c(SKD), mo = c(MOSS), mod = c(MOSSD), hairF = 1 + v.fluffy * 0.32;
    // 森のような髪（うしろ）
    const bumps = []; for (let i = 0; i < 15; i++) { const q = Math.PI * (1.09 - i / 14 * 1.18); bumps.push([Math.cos(q) * 212, -26 - Math.sin(q) * 150, 40 + hash(i) * 22]); }
    if (v.fluffy > 0.02) bumps.forEach((b, i) => { ctx.fillStyle = css(mix(mo, [255, 250, 240], 0.7), v.fluffy); E(ctx, b[0] * 1.06, b[1] * 1.1, b[2] * hairF * 1.12, b[2] * hairF); ctx.fill(); });
    bumps.forEach((b, i) => { ctx.fillStyle = css(mod); E(ctx, b[0], b[1] + 5, b[2] * hairF, b[2] * 0.92 * hairF); ctx.fill(); });
    // 耳
    [-1, 1].forEach(s => { ctx.save(); ctx.translate(s * 214, 6); ctx.rotate(s * (0.18 + g.ear * 0.24 * Math.max(0, Math.sin(t * 11)))); ctx.scale(1 + g.ear * 0.12, 1 + g.ear * 0.12); solid(ctx, x => E(x, s * 10, 0, 36, 50, s * 0.2), sk, [-30, -50, 80, 100]); ctx.fillStyle = css(mix(skd, [190, 96, 90], 0.3), 0.75); E(ctx, s * 14, 4, 18, 30, s * 0.2); ctx.fill(); ctx.restore(); });
    // 顔
    const face = [[-196, -40], [-172, -112], [-104, -152], [0, -164], [104, -152], [172, -112], [196, -40], [200, 48], [170, 134], [92, 184], [0, 196], [-92, 184], [-170, 134], [-200, 48]];
    solid(ctx, x => blob(x, face), sk, [-200, -164, 400, 360], {
      lo: 0.34, hi: 0.22, inner(x) {
        x.globalAlpha = 0.34; for (let i = 0; i < 6; i++) { x.strokeStyle = css(i % 2 ? mix(sk, [255, 238, 214], 0.4) : skd); x.lineWidth = 5 + hash(i) * 7; x.lineCap = 'round'; x.beginPath(); const y = -134 + i * 15 + (i > 3 ? 120 + i * 16 : 0); x.moveTo(-190, y + 14); x.bezierCurveTo(-70, y - 14, 70, y + 12, 190, y + 4); x.stroke(); }
        x.globalAlpha = 0.5; for (let i = 0; i < 30; i++) { x.fillStyle = css(skd); E(x, (hash(i) - 0.5) * 360, -140 + hash(i + 60) * 250, 2 + hash(i + 5) * 3, 2 + hash(i + 8) * 2); x.fill(); }
        x.globalAlpha = 1; const bl = g.blush * (0.35 + 0.65 * a); [-1, 1].forEach(s => { const q = x.createRadialGradient(s * 128, 50, 2, s * 128, 50, 50); q.addColorStop(0, `rgba(232,112,92,${0.6 * bl})`); q.addColorStop(1, 'rgba(232,112,92,0)'); x.fillStyle = q; x.fillRect(s * 128 - 54, -4, 108, 108); });
        if (v.stone > 0.02) { x.strokeStyle = `rgba(66,60,78,${0.6 * v.stone})`; x.lineWidth = 4; for (let i = 0; i < 8; i++) { let px = (hash(i + 2) - 0.5) * 360, py = -140 + hash(i + 9) * 280; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (hash(i * 4 + j) - 0.5) * 60; py += 12 + hash(i + j) * 22; x.lineTo(px, py); } x.stroke(); } }
        if (v.water > 0.02) { x.strokeStyle = `rgba(190,232,248,${0.8 * v.water})`; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 8; i++) { const q = (t * 0.55 + hash(i)) % 1, px = -170 + i * 48; x.beginPath(); x.moveTo(px, -130 + q * 300); x.lineTo(px, -108 + q * 300); x.stroke(); } }
      },
    });
    // 苔のひげ
    const beard = []; for (let i = 0; i < 13; i++) { const q = -0.04 + i / 12 * 1.08; const ang = Math.PI * q; beard.push([Math.cos(ang) * 172, 74 + Math.sin(ang) * 112, 30 + hash(i + 30) * 16]); }
    beard.forEach((b, i) => { ctx.fillStyle = css(mod); E(ctx, b[0], b[1] + 5, b[2] * hairF, b[2] * 0.9 * hairF); ctx.fill(); });
    beard.forEach((b, i) => { ctx.fillStyle = css(mix(mo, [255, 250, 240], v.fluffy * 0.6)); E(ctx, b[0], b[1] - 1, b[2] * 0.88 * hairF, b[2] * 0.78 * hairF); ctx.fill(); });
    // 口
    const mw = 26 + g.mw * 46, op = g.mo * 44 + (v.sound > 0.5 ? 14 + Math.sin(t * 7.33) * 12 : 0), my = 104, curve = g.mouth === 'puzz' ? -6 : g.mouth === 'strain' ? -10 : 10 + g.happy * 16;
    ctx.lineCap = 'round';
    if (op > 4) { ctx.fillStyle = css(hex('#6d2f36')); ctx.beginPath(); ctx.moveTo(-mw, my - 4); ctx.quadraticCurveTo(0, my + curve * 0.4, mw, my - 4); ctx.quadraticCurveTo(mw * 0.7, my + op + curve, 0, my + op + curve); ctx.quadraticCurveTo(-mw * 0.7, my + op + curve, -mw, my - 4); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#d9837c'; E(ctx, 0, my + op + curve + 4, mw * 0.6, op * 0.6); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = css(mix(skd, INK, 0.5)); ctx.lineWidth = 6; if (op <= 4) { ctx.beginPath(); if (g.mouth === 'strain') { ctx.moveTo(-mw, my); for (let i = 1; i <= 6; i++) ctx.lineTo(-mw + i * mw / 3, my + (i % 2 ? -5 : 4)); } else { ctx.moveTo(-mw, my - 4); ctx.quadraticCurveTo(0, my + curve, mw, my - 4); } ctx.stroke(); }
    // 鼻
    solid(ctx, x => blob(x, [[-40, 46], [-46, 24], [-28, 0], [-12, -22], [12, -22], [28, 0], [46, 24], [40, 46], [0, 58]]), mix(sk, [226, 140, 116], 0.24 * (0.3 + a * 0.7)), [-46, -22, 92, 80], { hi: 0.36, lo: 0.4 });
    ctx.fillStyle = css(mo); E(ctx, -4, -16, 14, 5, -0.1); ctx.fill();
    // 目
    const lid = clamp(g.lid * (1 - g.blink) - g.strain * 0.45, 0, 1);
    [-1, 1].forEach(s => {
      const ex = s * 86, ey = -34; ctx.fillStyle = css(skd, 0.55); E(ctx, ex, ey + 3, 43, 40); ctx.fill();
      if (lid > 0.04) {
        ctx.save(); E(ctx, ex, ey, 35, 35); ctx.clip(); ctx.fillStyle = css(mix([255, 250, 238], g.amb || [255, 250, 238], (g.ambK || 0) * 0.5)); ctx.fillRect(ex - 40, ey - 40, 80, 80);
        const px = ex + g.lx * 15, py = ey + g.ly * 13; ctx.fillStyle = css(hex('#6b4a34')); E(ctx, px, py, 20, 20); ctx.fill(); ctx.fillStyle = css(hex('#2c2028')); E(ctx, px, py, 13, 13); ctx.fill(); ctx.fillStyle = '#fff'; E(ctx, px - 6, py - 8, 5.6, 6); ctx.fill(); E(ctx, px + 6, py + 6, 2.6, 2.6); ctx.fill();
        const top = lerp(ey + 38, ey - 42 + g.happy * 6, lid); ctx.fillStyle = css(mix(sk, skd, 0.4)); ctx.fillRect(ex - 40, ey - 60, 80, Math.max(0, top - ey + 60)); E(ctx, ex, top, 40, 8); ctx.fill();
        if (g.happy > 0.05) { E(ctx, ex, ey + 50 - g.happy * 12, 44, 20); ctx.fill(); }
        ctx.restore(); ctx.strokeStyle = css(mix(skd, INK, 0.35)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, ey, 36, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      }
      if (lid <= 0.12) { ctx.strokeStyle = css(mix(skd, INK, 0.55 * (0.35 + 0.65 * a))); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex, ey - 10, 32, 0.45, Math.PI - 0.45); ctx.stroke(); }
      // まゆ
      ctx.save(); ctx.translate(ex, ey - 56 - g.brow * 14 + g.strain * 16); ctx.rotate(s * (0.1 - g.brow * 0.12 + g.strain * 0.4) + (g.mouth === 'puzz' ? 0.2 : 0)); [[-34, 4, 15], [-14, -3, 19], [10, -4, 19], [32, 3, 14]].forEach((b, i) => { ctx.fillStyle = css(mod); E(ctx, b[0], b[1] + 4, b[2] * hairF, 13); ctx.fill(); }); [[-34, 4, 15], [-14, -3, 19], [10, -4, 19], [32, 3, 14]].forEach((b, i) => { ctx.fillStyle = css(mo); E(ctx, b[0], b[1], b[2] * 0.92 * hairF, 11); ctx.fill(); }); ctx.restore();
    });
    // 髪（まえ）
    const tone = mix(mo, [255, 250, 240], v.fluffy * 0.6);
    bumps.slice(1, 14).forEach((b, i) => { solid(ctx, x => E(x, b[0] * 0.95, b[1] * 0.98 - 2, b[2] * 0.86 * hairF, b[2] * 0.72 * hairF), mix(tone, mod, i % 3 === 1 ? 0.3 : 0), [b[0] - b[2], b[1] - b[2], b[2] * 2, b[2] * 2], { hi: 0.28, lo: 0.3 }); });
    // ちいさな木立と巣
    [[-120, -168, 1], [-74, -196, 1.3], [112, -176, 1.15], [148, -140, 0.85], [30, -206, 0.9]].forEach(([x, y, s], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(x / 700 + Math.sin(t * 0.9 + i) * 0.02); ctx.scale(s, s); ctx.fillStyle = css(c(hex('#7b5745'))); ctx.fillRect(-3, -8, 6, 16); [[0, 17, 24], [-13, 13, 20], [-25, 9, 17]].forEach(([yy, w, h]) => { ctx.fillStyle = css(mix(mod, [30, 60, 60], 0.15)); ctx.beginPath(); ctx.moveTo(-w, yy - 4); ctx.lineTo(0, yy - h - 4); ctx.lineTo(w, yy - 4); ctx.quadraticCurveTo(0, yy + 3, -w, yy - 4); ctx.fill(); }); ctx.restore(); });
    if (v.plant > 0.02) for (let i = 0; i < 24; i++) { const q = Math.PI * (1.04 - i / 23 * 1.08), r = 168 + hash(i) * 40, x = Math.cos(q) * r * 1.12, y = -34 - Math.sin(q) * r * 0.86, s = (6 + hash(i + 3) * 5) * v.plant; ctx.fillStyle = ['#f3a0ae', '#fff2c0', '#c9a7e0'][i % 3]; for (let j = 0; j < 5; j++) { E(ctx, x + Math.cos(j * 1.257 + i) * s, y + Math.sin(j * 1.257 + i) * s, s * 0.75, s * 0.75); ctx.fill(); } ctx.fillStyle = '#e8a33c'; E(ctx, x, y, s * 0.6, s * 0.6); ctx.fill(); }
    if (v.house > 0.02) { root.Art.door(ctx, -4, -100, 1.35, v.house, {}); root.Art.win(ctx, 56, -132, 11, v.house, {}); smoke(ctx, 66, -214, t, v.house); solid(ctx, x => { x.beginPath(); x.rect(56, -226, 20, 40 * v.house); }, hex('#c0604c'), [56, -226, 20, 40]); }
    if (v.mine > 0.02) { ctx.save(); ctx.translate(-66, -168); ctx.rotate(-0.16); ctx.scale(3 * v.mine, 3 * v.mine); ctx.fillStyle = '#d8574a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -14, -17, 0); ctx.quadraticCurveTo(-16, 12, 0, 0); ctx.quadraticCurveTo(16, -14, 17, 0); ctx.quadraticCurveTo(16, 12, 0, 0); ctx.fill(); ctx.fillStyle = '#fff1c8'; E(ctx, 0, 0, 3.4, 3.8); ctx.fill(); ctx.restore(); }
    if (g.strain > 0.05) { ctx.fillStyle = `rgba(170,222,240,${g.strain})`; for (let i = 0; i < 4; i++) { const q = (t * 1.1 + i / 4) % 1, s = i % 2 ? 1 : -1; E(ctx, s * (150 + q * 60), -110 - Math.sin(q * 3.1) * 46 + q * 60, 6, 9, s * 0.6); ctx.fill(); } }
    if (v.sound > 0.05) for (let i = 0; i < 4; i++) { const q = (t * 0.34 + i / 4) % 1; note(ctx, (i - 1.5) * 90, 40 - q * 220, 2, Math.sin(q * Math.PI) * v.sound, '#fff3cf', i % 2); }
    if (v.living < 0.5) for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i / 3) % 1, s = 12 + q * 20, x = 150 + q * 60, y = -120 - q * 90; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x + s / 2, y - s / 2); ctx.lineTo(x - s / 2, y + s / 2); ctx.lineTo(x + s / 2, y + s / 2); ctx.stroke(); }
  }

  // ---- 手（原点は手のひらの中心、指は下向き） ----
  function hand(ctx, g, h) {
    const s = h.side, sk = pal(g, SK), skd = pal(g, SKD), cu = h.curl, pt = h.point;
    ctx.save(); ctx.scale(s, 1);
    const F = [[-34, 28, 46, 0.2], [-12, 36, 52, 0.06], [12, 36, 50, -0.08], [33, 28, 42, -0.24]];
    const finger = (x, y, L, a, w, shade) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); const b = [-w / 2, -8, w, L + 16]; solid(ctx, c => { c.beginPath(); c.roundRect(-w / 2, -10, w, L + 10, w / 2); }, shade ? mix(sk, skd, 0.35) : sk, b, { hi: 0.3, lo: 0.34 }); ctx.fillStyle = css(mix(sk, [255, 240, 226], 0.45), 0.8); E(ctx, 0, L - 11, w * 0.28, 5); ctx.fill(); ctx.restore(); };
    // 親指
    finger(-44, -6, lerp(46, 40, cu), lerp(0.85, -0.12, cu), 25, true);
    F.forEach(([x, y, L, a], i) => { const isP = i === 1, k = isP ? cu * (1 - pt) : Math.max(cu, pt); finger(x, y, lerp(L, isP && pt > 0.3 ? L : L * 0.52, k) + (isP ? pt * 14 : 0), a * (1 - k) + (i - 1.5) * -0.05 * k, 25, false); });
    solid(ctx, c => blob(c, [[-46, -22], [-28, -44], [28, -44], [46, -20], [46, 20], [28, 42], [-28, 42], [-48, 18]]), sk, [-48, -44, 96, 86], { hi: 0.3, lo: 0.3 });
    ctx.fillStyle = css(pal(g, MOSS)); E(ctx, -4, -34, 34, 12); ctx.fill(); E(ctx, 18, -26, 18, 8, 0.4); ctx.fill();
    ctx.restore();
  }
  function shoulder(g, h) { return [g.x + h.side * 300 * g.scale, g.y + 190 * g.scale]; }
  function elbow(g, h) { const S = shoulder(g, h), d = (h.x - S[0]) * h.side, k = g.scale / 0.92; return [S[0] + h.side * (150 * k + d * 0.45), clamp(h.y - 70 * k - Math.max(0, d) * 0.3, g.y - 230 * k, g.y + 20 * k)]; }
  function limb(ctx, g, a, b, w1, w2, base) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang);
    solid(ctx, c => { c.beginPath(); c.arc(0, 0, w1 / 2, Math.PI / 2, Math.PI * 1.5); c.lineTo(L, -w2 / 2); c.arc(L, 0, w2 / 2, -Math.PI / 2, Math.PI / 2); c.closePath(); }, base, [-w1 / 2, -w1 / 2, L + w1, w1], { hi: 0.2, lo: 0.32 });
    ctx.fillStyle = css(pal(g, MOSS), 0.9); for (let i = 0; i < 3; i++) { E(ctx, L * (0.12 + i * 0.26), -w1 * 0.3 * (Math.cos(ang) > 0 ? 1 : -1), 26, 10); ctx.fill(); }
    ctx.restore();
  }

  function drawBack(ctx, g, t) {
    if (g.hidden) return;
    g.hands.forEach(h => { if (h.reach < (g.noRest ? 0.3 : 0.03)) return; const S = shoulder(g, h), e = elbow(g, h), k = h.reach; limb(ctx, g, S, [lerp(S[0], e[0], k), lerp(S[1], e[1], k)], 104 * g.scale, 92 * g.scale, pal(g, SK)); });
    const v = g.vis; ctx.save();
    ctx.translate(g.x + (g.strain > 0.1 ? Math.sin(t * 37) * 2.4 * g.strain : 0), g.y + g.shift + Math.sin(t * 1.15) * 3 * g.awake + g.bob - v.sky * 46);
    const gs = g.scale * (1 + (g.grow || 0) * 0.16); ctx.scale(gs, gs); ctx.rotate(g.tilt * 0.09);
    if (v.light > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(0, -10, 60, 0, -10, 400); q.addColorStop(0, `rgba(255,214,130,${0.42 * v.light})`); q.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = q; E(ctx, 0, -10, 400, 400); ctx.fill(); ctx.restore(); }
    head(ctx, g, t); ctx.restore();
  }
  // 丘のふちにかけた指
  function restFingers(ctx, g, h, t, ridge) {
    const k = 1 - clamp(h.reach * 3, 0, 1); if (k < 0.02) return;
    const x = g.x + h.side * 318 * g.scale, y = ridge(x) + (1 - k) * 40 + (g.shift > 40 ? g.shift : 0), tap = g.tap ? Math.max(0, Math.sin(t * 7.33 + h.side)) * 7 * g.tap : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(h.side * g.scale, g.scale); const sk = pal(g, SK);
    [[-54, 6, 0.16], [-20, 0, 0.05], [15, 0, -0.05], [49, 7, -0.16]].forEach(([fx, fy, a], i) => { ctx.save(); ctx.translate(fx, fy - 14 - (i % 2 ? tap : tap * 0.4)); ctx.rotate(a); solid(ctx, c => { c.beginPath(); c.roundRect(-16, -14, 32, 54 * k + 4, 16); }, sk, [-16, -14, 32, 60], { hi: 0.32, lo: 0.36 }); ctx.fillStyle = css(mix(sk, [255, 240, 226], 0.45), 0.75); E(ctx, 0, 54 * k - 22, 9, 7); ctx.fill(); ctx.restore(); });
    ctx.restore();
  }
  function drawFront(ctx, g, t) {
    if (g.hidden) return;
    g.hands.forEach(h => {
      if (h.reach < 0.03) return; const S = shoulder(g, h), e = elbow(g, h), k = h.reach, el = [lerp(S[0], e[0], k), lerp(S[1], e[1], k)];
      const rx = g.x + h.side * 318 * g.scale, hx = lerp(rx, h.x, k), hy = lerp(S[1] - 70 * g.scale, h.y, k) + h.press * 12, sc = 1.16 * g.scale / 0.92;
      ctx.save(); ctx.globalAlpha = g.noRest ? clamp((k - 0.28) * 6, 0, 1) : clamp((k - 0.05) * 7, 0, 1); const ang = Math.atan2(hy - el[1], hx - el[0]) - Math.PI / 2, wr = [hx + Math.sin(ang) * 34 * sc, hy - Math.cos(ang) * 34 * sc];
      limb(ctx, g, el, wr, 92 * g.scale, 62 * g.scale, pal(g, SK)); ctx.translate(hx, hy); ctx.rotate(ang * 0.7); ctx.scale(sc, sc * (1 - h.press * 0.1)); hand(ctx, g, h); ctx.restore();
    });
  }

  function drawRest(ctx, g, t, ridge) { if (!g.hidden && !g.noRest) g.hands.forEach(h => restFingers(ctx, g, h, t, ridge)); }

  // 小さくなった山のひと（全身）
  function small(ctx, g, x, y, s, t, o) {
    o = o || {}; const sk = pal(g, SK), v = g.vis, dance = o.dance || 0, wk = o.walk ? Math.sin(t * 9) : 0;
    ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 3.66)) * 19 * dance); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3.66) * 0.14 * dance + wk * 0.03);
    [-1, 1].forEach(q => solid(ctx, c => E(c, q * 26 + wk * 6 * q, -8 - Math.max(0, q * wk) * 6, 19, 12), mix(sk, pal(g, SKD), 0.3), [-50, -22, 100, 26]));
    const arm = (o.arms || 0) + dance * (0.5 + Math.sin(t * 4.6) * 0.4);
    [-1, 1].forEach(q => limb(ctx, g, [q * 44, -78], [q * (72 + arm * 6), -46 - arm * 74], 30, 22, sk));
    solid(ctx, c => blob(c, [[-50, -12], [-58, -50], [-42, -94], [0, -106], [42, -94], [58, -50], [50, -12], [0, -4]]), sk, [-58, -106, 116, 104]);
    ctx.fillStyle = css(pal(g, MOSS)); for (let i = 0; i < 9; i++) { E(ctx, -48 + i * 12, -30 + (i % 2) * 7 + Math.abs(i - 4) * -2, 12, 10); ctx.fill(); }
    ctx.save(); ctx.translate(0, -146); ctx.scale(0.36, 0.36); ctx.rotate(Math.sin(t * 2.3 + 0.6) * 0.06 * dance + g.tilt * 0.12); head(ctx, g, t); ctx.restore(); ctx.restore();
  }
  function thumb(ctx, s, x, y, w, h, t) {
    const g = make(); g.vis = root.Art.visOf(s); g.awake = 1; g.lid = s.a.living ? 1 : 0; g.mouth = 'smile'; g.mw = 0.8; g.happy = 0.4; g.lx = 0; g.ly = 0.1;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const k = Math.min(w / 540, h / 470) * (s.size > 3 ? 1.2 : s.size < 3 ? 0.55 : 1); ctx.translate(x + w / 2, y + h * 0.6); ctx.scale(k, k); head(ctx, g, t); ctx.restore();
  }
  root.Giant = { make, update, drawBack, drawFront, drawRest, small, thumb, head, hand, limb, pal, SK, SKD, MOSS, MOSSD };
})(window);
