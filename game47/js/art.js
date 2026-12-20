/* 家系樹 ― 絵（芽の子・木・アイコン）。すべてコードで描く。 */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D;
  const A = KJ.A = {};
  const TAU = Math.PI * 2;

  // ---- 色 -----------------------------------------------------------------
  A.hsl = (h, s, l, a) => (a === undefined ? `hsl(${h},${s}%,${l}%)` : `hsla(${h},${s}%,${l}%,${a})`);
  A.flower = (id) => D.FLOWERS.find((f) => f.id === id) || D.FLOWERS[0];
  A.flowerCol = (id, dl, a) => { const f = A.flower(id); return A.hsl(f.h, f.s, U.clamp(f.l + (dl || 0), 0, 100), a); };
  // 体の色：芽吹き族らしい緑を中心に、いにしえの血筋は少し違う色になる
  A.body = (hue, dl, ds) => A.hsl(hue, 44 + (ds || 0), 54 + (dl || 0));
  const kidHas = (k, t) => k.traits.indexOf(t) >= 0;
  const comboOf = (k) => (k.traits.length === 2 ? D.comboOf(k.traits[0], k.traits[1]) : null);
  A.comboOf = comboOf;

  // ---- 葉のかたち（原点が付け根、+x 方向に伸びる）---------------------------
  A.leafPath = function (ctx, shape, len, wid) {
    ctx.beginPath();
    switch (shape) {
      case 'heart':
        ctx.moveTo(len, 0);
        ctx.bezierCurveTo(len * 0.62, -wid * 0.55, len * 0.18, -wid * 1.25, len * 0.06, -wid * 0.55);
        ctx.quadraticCurveTo(0, -wid * 0.2, len * 0.14, 0);
        ctx.quadraticCurveTo(0, wid * 0.2, len * 0.06, wid * 0.55);
        ctx.bezierCurveTo(len * 0.18, wid * 1.25, len * 0.62, wid * 0.55, len, 0);
        break;
      case 'pointed':
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.38, -wid * 0.95, len, 0);
        ctx.quadraticCurveTo(len * 0.38, wid * 0.95, 0, 0);
        break;
      case 'long':
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(len * 0.3, -wid * 0.55, len * 1.0, -wid * 0.45, len * 1.32, 0);
        ctx.bezierCurveTo(len * 1.0, wid * 0.45, len * 0.3, wid * 0.55, 0, 0);
        break;
      case 'fern': {
        // 中央の筋に小葉がならぶ
        ctx.moveTo(0, 0);
        const n = 5;
        for (let i = 0; i <= n; i++) {
          const x = len * (0.15 + 0.8 * i / n), w = wid * (1 - i / (n + 1.5)) * 0.95;
          ctx.lineTo(x - len * 0.05, 0);
          ctx.quadraticCurveTo(x, -w * 1.2, x + len * 0.08, -w * 0.1);
        }
        ctx.lineTo(len, 0);
        for (let i = n; i >= 0; i--) {
          const x = len * (0.15 + 0.8 * i / n), w = wid * (1 - i / (n + 1.5)) * 0.95;
          ctx.lineTo(x + len * 0.08, w * 0.1);
          ctx.quadraticCurveTo(x, w * 1.2, x - len * 0.05, 0);
        }
        ctx.closePath();
        break;
      }
      case 'maple': {
        const lobes = 5;
        ctx.moveTo(0, 0);
        for (let i = 0; i < lobes; i++) {
          const a0 = -0.95 + (i / (lobes - 1)) * 1.9;
          const L = len * (i === 2 ? 1 : i === 1 || i === 3 ? 0.85 : 0.6);
          const ax = Math.cos(a0) * L, ay = Math.sin(a0) * L * (wid / len) * 1.9;
          const am = a0 + 0.24;
          ctx.quadraticCurveTo(Math.cos(a0 - 0.24) * L * 0.55, Math.sin(a0 - 0.24) * L * 0.55 * (wid / len) * 1.9, ax, ay);
          ctx.quadraticCurveTo(Math.cos(am) * L * 0.5, Math.sin(am) * L * 0.5 * (wid / len) * 1.9, Math.cos(a0 + 0.47) * L * 0.36, Math.sin(a0 + 0.47) * L * 0.36 * (wid / len) * 1.9);
        }
        ctx.closePath();
        break;
      }
      default: // round
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(len * 0.2, -wid * 1.15, len * 0.95, -wid * 1.0, len, 0);
        ctx.bezierCurveTo(len * 0.95, wid * 1.0, len * 0.2, wid * 1.15, 0, 0);
    }
  };

  function drawLeaf(ctx, shape, x, y, ang, len, wid, fill, vein) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    A.leafPath(ctx, shape, len, wid);
    ctx.fillStyle = fill; ctx.fill();
    if (vein) {
      ctx.strokeStyle = vein; ctx.lineWidth = Math.max(0.6, wid * 0.12);
      ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.lineTo(len * (shape === 'long' ? 1.15 : 0.85), 0); ctx.stroke();
    }
    ctx.restore();
  }

  function flowerShape(ctx, x, y, r, petals, col, center, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = col;
    for (let i = 0; i < petals; i++) {
      ctx.save(); ctx.rotate((i / petals) * TAU);
      ctx.beginPath(); ctx.ellipse(r * 0.55, 0, r * 0.55, r * 0.36, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function spiral(ctx, x, y, r0, turns, dir, ang) {
    ctx.beginPath();
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = ang + dir * t * turns * TAU;
      const rr = r0 * (1 - t * 0.85);
      const px = x + Math.cos(a) * rr * (1 - t) + dir * t * r0 * 0.6, py = y + Math.sin(a) * rr - t * r0 * 0.4;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // =====================================================================
  //  芽の子
  // =====================================================================
  // (x, y) は足もと。s=1 でおよそ 52px の背丈。
  A.kid = function (ctx, k, x, y, s, o) {
    o = o || {};
    const t = o.t || 0;
    const L = k.looks || {};
    const hue = L.hue || 110;
    const size = (L.size || 1) * s;
    const ph = o.phase || 0;
    const combo = comboOf(k);
    const has = (tr) => kidHas(k, tr);
    const hop = o.hop || 0; // 0..1 跳ねる
    const bob = (o.still ? 0 : Math.sin(t * 2.2 + ph) * 0.8) - hop * 7;
    const sway = o.still ? 0 : Math.sin(t * 1.7 + ph * 1.3) * 0.12;
    const blink = !o.still && ((t * 0.6 + ph * 3.1) % 4.2) < 0.11;
    const face = o.face || 1;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.scale(size * face, size);
    // 影
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(40,25,10,0.22)';
      ctx.beginPath(); ctx.ellipse(0, 0, 13 - hop * 3, 3.6 - hop, 0, 0, TAU); ctx.fill();
    }
    ctx.translate(0, bob);
    const bodyCol = A.body(hue), shade = A.body(hue, -14, 2), hi = A.body(hue, 16, 4), line = A.hsl(hue, 38, 26);
    const plump = has('succ') ? 1.6 : 0;
    // 光る花の光（体の後ろ）
    const glowing = has('glow');
    if (glowing && !o.noGlow) {
      const fc = A.flower(L.flower);
      const pulse = 0.55 + Math.sin(t * 2.6 + ph) * 0.12;
      const g = ctx.createRadialGradient(2, -46, 2, 2, -46, 30);
      g.addColorStop(0, A.hsl(fc.h, 90, 88, 0.5 * pulse));
      g.addColorStop(1, A.hsl(fc.h, 90, 80, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(2, -46, 30, 0, TAU); ctx.fill();
    }
    // 足（長い根の子は根の足）
    if (has('root')) {
      ctx.strokeStyle = combo === 'spring' ? '#8fb7c6' : '#a87a4f';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.6;
      for (const [dx, ex, ey] of [[-5, -10, 3], [-2, -4, 5], [2, 4, 5], [5, 11, 2.5]]) {
        ctx.beginPath(); ctx.moveTo(dx, -6); ctx.quadraticCurveTo(dx + (ex - dx) * 0.3, -1, ex, ey); ctx.stroke();
      }
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(8, -5); ctx.quadraticCurveTo(15, -2, 18, 2 + Math.sin(t * 2 + ph)); ctx.stroke();
    } else {
      ctx.fillStyle = shade;
      const step = o.walk ? Math.sin(o.walk * TAU) * 1.6 : 0;
      ctx.beginPath(); ctx.ellipse(-5, -3 + step * 0.4, 3.4, 3.6, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, -3 - step * 0.4, 3.4, 3.6, 0, 0, TAU); ctx.fill();
    }
    // 腕（巻きひげの子は巻きひげ）
    if (has('tendril')) {
      const vineGlow = combo === 'vine';
      ctx.strokeStyle = vineGlow ? '#e8f7a0' : A.hsl(hue + 10, 48, 40);
      ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      if (vineGlow) { ctx.shadowColor = '#f4ffb0'; ctx.shadowBlur = 6; }
      spiral(ctx, -12, -20, 7, 1.4, -1, sway * 2);
      spiral(ctx, 12, -20, 7, 1.4, 1, Math.PI - sway * 2);
      ctx.shadowBlur = 0;
      if (vineGlow) {
        ctx.fillStyle = '#fbffd8';
        ctx.beginPath(); ctx.arc(-17, -27, 1.6, 0, TAU); ctx.arc(17, -27, 1.6, 0, TAU); ctx.fill();
      }
    } else {
      ctx.fillStyle = shade;
      ctx.save(); ctx.translate(-11.5 - plump, -18); ctx.rotate(-0.5 + sway);
      ctx.beginPath(); ctx.ellipse(-2, 0, 4.6, 2.8, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(11.5 + plump, -18); ctx.rotate(0.5 - sway);
      ctx.beginPath(); ctx.ellipse(2, 0, 4.6, 2.8, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    // 体（たね形）
    const bw = 12.2 + plump, top = -35;
    const bp = new Path2D();
    bp.moveTo(0, top);
    bp.bezierCurveTo(bw * 0.95, top, bw + 0.8, -20, bw * 0.9, -9);
    bp.bezierCurveTo(bw * 0.75, -3.5, -bw * 0.75, -3.5, -bw * 0.9, -9);
    bp.bezierCurveTo(-bw - 0.8, -20, -bw * 0.95, top, 0, top);
    bp.closePath();
    const bg = ctx.createLinearGradient(-bw, top, bw, -4);
    bg.addColorStop(0, hi); bg.addColorStop(0.45, bodyCol); bg.addColorStop(1, shade);
    ctx.fillStyle = bg; ctx.fill(bp);
    ctx.save(); ctx.clip(bp);
    // 模様
    if (L.pattern === 'spots') {
      ctx.fillStyle = A.body(hue, 14, -6, 0.55);
      for (const [px, py, pr] of [[-6, -12, 2.2], [5, -9, 1.8], [8, -16, 1.5], [-9, -20, 1.4], [2, -28, 1.3]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill(); }
    } else if (L.pattern === 'stripe') {
      ctx.strokeStyle = A.body(hue, -10, 4, 0.45); ctx.lineWidth = 2.2;
      for (const px of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(px, top - 2); ctx.quadraticCurveTo(px * 1.4, -18, px, -2); ctx.stroke(); }
    }
    if (L.rare) {
      const rg = ctx.createLinearGradient(-bw, top, bw, 0);
      rg.addColorStop(0, 'rgba(255,240,180,0)'); rg.addColorStop(0.5 + Math.sin(t * 1.3 + ph) * 0.3, 'rgba(255,250,215,0.55)'); rg.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = rg; ctx.fillRect(-bw - 2, top - 2, bw * 2 + 4, 40);
    }
    // 下側の影
    ctx.fillStyle = A.body(hue, -22, 0, 0.18);
    ctx.beginPath(); ctx.ellipse(2, -4, bw, 6, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = line; ctx.lineWidth = 1.1; ctx.stroke(bp);
    // とげ（背中と頭）
    if (has('thorn')) {
      ctx.fillStyle = '#b04a3a';
      for (const [px, py, a] of [[-bw * 0.92, -21, -2.4], [-bw * 0.8, -12, -2.7], [bw * 0.92, -21, -0.75], [bw * 0.8, -12, -0.45], [-4, top + 0.5, -1.9], [4, top + 0.5, -1.25]]) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(0, -1.6); ctx.lineTo(4.4, 0); ctx.lineTo(0, 1.6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    // 顔
    const ey = -21;
    ctx.fillStyle = '#2b1d1a'; ctx.strokeStyle = '#2b1d1a';
    const eye = L.eyes || 'round';
    if (blink || eye === 'sleepy') {
      ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6.4, ey); ctx.quadraticCurveTo(-4.4, ey + (blink ? 0.6 : 1.6), -2.4, ey); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.4, ey); ctx.quadraticCurveTo(4.4, ey + (blink ? 0.6 : 1.6), 6.4, ey); ctx.stroke();
    } else if (eye === 'smile') {
      ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6.4, ey + 0.8); ctx.quadraticCurveTo(-4.4, ey - 1.8, -2.4, ey + 0.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.4, ey + 0.8); ctx.quadraticCurveTo(4.4, ey - 1.8, 6.4, ey + 0.8); ctx.stroke();
    } else if (eye === 'dot') {
      ctx.beginPath(); ctx.arc(-4.4, ey, 1.35, 0, TAU); ctx.arc(4.4, ey, 1.35, 0, TAU); ctx.fill();
    } else {
      const er = eye === 'sparkle' ? 2.5 : 2.2;
      ctx.beginPath(); ctx.ellipse(-4.4, ey, er * 0.9, er, 0, 0, TAU); ctx.ellipse(4.4, ey, er * 0.9, er, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-3.7, ey - 0.9, 0.85, 0, TAU); ctx.arc(5.1, ey - 0.9, 0.85, 0, TAU); ctx.fill();
      if (eye === 'sparkle') { ctx.beginPath(); ctx.arc(-5, ey + 0.8, 0.5, 0, TAU); ctx.arc(3.8, ey + 0.8, 0.5, 0, TAU); ctx.fill(); }
    }
    // ほお
    ctx.fillStyle = 'rgba(240,120,110,0.32)';
    ctx.beginPath(); ctx.ellipse(-8, -17, 2.6, 1.5, 0, 0, TAU); ctx.ellipse(8, -17, 2.6, 1.5, 0, 0, TAU); ctx.fill();
    if (L.pattern === 'freckle') {
      ctx.fillStyle = A.body(hue, -26, 0, 0.6);
      for (const [px, py] of [[-9, -18.5], [-7.4, -16.4], [7.4, -16.4], [9, -18.5]]) { ctx.beginPath(); ctx.arc(px, py, 0.55, 0, TAU); ctx.fill(); }
    }
    // 口
    ctx.strokeStyle = '#5a2c24'; ctx.lineWidth = 1.0; ctx.lineCap = 'round';
    ctx.beginPath();
    if (o.happy) { ctx.moveTo(-2.2, -16.8); ctx.quadraticCurveTo(0, -14.2, 2.2, -16.8); }
    else if (o.sad) { ctx.moveTo(-1.8, -15.6); ctx.quadraticCurveTo(0, -16.8, 1.8, -15.6); }
    else { ctx.moveTo(-1.6, -16.6); ctx.quadraticCurveTo(0, -15.3, 1.6, -16.6); }
    ctx.stroke();
    // 多肉の葉のロゼット（頭のつけね）
    if (has('succ')) {
      const sc = combo === 'spring' ? 'rgba(130,210,230,0.92)' : '#6cc4a2';
      const sl = combo === 'spring' ? 'rgba(220,250,255,0.9)' : '#a6e6cc';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.62;
        ctx.save(); ctx.translate(0, top + 1.5); ctx.rotate(a);
        ctx.fillStyle = sc; ctx.beginPath(); ctx.ellipse(5.2, 0, 5.4, 2.7, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = sl; ctx.beginPath(); ctx.ellipse(6, -0.9, 2.6, 0.9, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      if (combo === 'spring') {
        const dy = Math.sin(t * 2 + ph) * 1.5;
        A.dropShape(ctx, 12, top - 4 + dy, 3.2, '#7fd6f0', '#e8fbff');
      }
    }
    // 茎と葉
    const stemTop = top - 9;
    ctx.strokeStyle = A.hsl(hue, 40, 36); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, top + 1); ctx.quadraticCurveTo(sway * 8, top - 5, sway * 10, stemTop); ctx.stroke();
    const leafC = A.hsl(hue + 6, 52, 44), leafV = A.hsl(hue + 6, 46, 64);
    const lshape = L.leaf || 'round';
    const ll = lshape === 'long' ? 11 : lshape === 'maple' ? 9 : 10;
    const lw = lshape === 'long' ? 3.2 : lshape === 'pointed' ? 4 : 4.8;
    drawLeaf(ctx, lshape, sway * 9, top - 4, Math.PI + 0.55 + sway, ll, lw, leafC, leafV);
    drawLeaf(ctx, lshape, sway * 9, top - 4, -0.55 + sway, ll, lw, leafC, leafV);
    // 頭のてっぺん：綿毛・光る花・ふつうの花
    const hx = sway * 10, hy = stemTop;
    const fc = A.flower(L.flower);
    if (has('fluff')) {
      const fire = combo === 'firefly';
      ctx.save(); ctx.translate(hx, hy - 6);
      const pr = 9;
      const fg = ctx.createRadialGradient(0, 0, 1, 0, 0, pr);
      fg.addColorStop(0, fire ? 'rgba(255,250,200,0.95)' : 'rgba(255,255,255,0.95)');
      fg.addColorStop(0.7, fire ? 'rgba(255,236,150,0.55)' : 'rgba(250,248,240,0.55)');
      fg.addColorStop(1, 'rgba(255,255,255,0)');
      if (fire) { ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 10; }
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = fire ? 'rgba(255,240,170,0.8)' : 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.6;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + t * 0.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * pr * 0.95, Math.sin(a) * pr * 0.95); ctx.stroke();
      }
      ctx.fillStyle = A.hsl(hue, 30, 40); ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill();
      if (fire) {
        for (let i = 0; i < 4; i++) {
          const a = t * 0.8 + i * 1.7 + ph;
          ctx.fillStyle = 'rgba(255,245,170,' + (0.6 + Math.sin(t * 3 + i) * 0.3) + ')';
          ctx.beginPath(); ctx.arc(Math.cos(a) * 12, Math.sin(a) * 8 - 3, 1.2, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
      // 小さな花はそえるだけ
      flowerShape(ctx, hx + 6, hy + 2, 3, 5, A.flowerCol(L.flower), '#fff6c0', 0.3);
    } else if (glowing) {
      const pulse = 0.85 + Math.sin(t * 2.6 + ph) * 0.15;
      ctx.save();
      ctx.shadowColor = A.hsl(fc.h, 95, 85); ctx.shadowBlur = 14 * pulse;
      flowerShape(ctx, hx, hy - 3, 7.5, 6, A.hsl(fc.h, Math.min(fc.s, 70), Math.max(fc.l, 86)), '#fffbe0', t * 0.15);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,240,' + (0.65 * pulse) + ')';
      ctx.beginPath(); ctx.arc(hx, hy - 3, 2.4, 0, TAU); ctx.fill();
    } else {
      flowerShape(ctx, hx + 1, hy - 1, 4, 5, A.flowerCol(L.flower), A.flowerCol(L.flower, -18), 0.2);
    }
    // 巻きひげ（茎から）
    if (has('tendril')) {
      ctx.strokeStyle = combo === 'vine' ? '#eefaa8' : A.hsl(hue + 10, 48, 42);
      ctx.lineWidth = 1.2;
      if (combo === 'vine') { ctx.shadowColor = '#f4ffb0'; ctx.shadowBlur = 5; }
      spiral(ctx, hx + 2, hy + 3, 5, 1.6, 1, -1.2);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  };

  A.dropShape = function (ctx, x, y, r, col, hi) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.55);
    ctx.bezierCurveTo(r * 0.5, -r * 0.8, r, -r * 0.2, r, r * 0.25);
    ctx.arc(0, r * 0.25, r, 0, Math.PI);
    ctx.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.8, 0, -r * 1.55);
    ctx.closePath();
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, hi || '#e8fbff'); g.addColorStop(0.55, col || '#5cc6ea'); g.addColorStop(1, '#2f8fbf');
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-r * 0.35, 0, r * 0.22, r * 0.38, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
  };

  // =====================================================================
  //  木（芽の子が根を下ろした姿）
  // =====================================================================
  // growth: 0.45（植えたて）〜 1.25（古木）。(x,y) が根もと。
  const treeCache = new Map();
  A.treeGrowth = function (age, wild) {
    // 世代の経過で育つ
    if (wild) return age <= 0 ? 0.5 : age === 1 ? 0.62 : age < 4 ? 0.8 : 0.95;
    return age <= 0 ? 0.55 : age === 1 ? 0.75 : age === 2 ? 0.9 : age < 5 ? 1.0 : 1.12;
  };
  A.tree = function (ctx, k, x, y, s, o) {
    o = o || {};
    const g = o.growth || 1;
    const key = k.id + '|' + g.toFixed(2) + '|' + (o.lush ? 1 : 0) + '|' + (o.dry ? 1 : 0);
    let spr = treeCache.get(key);
    if (!spr) { spr = renderTree(k, g, o); treeCache.set(key, spr); if (treeCache.size > 400) treeCache.delete(treeCache.keys().next().value); }
    const t = o.t || 0;
    const ph = (U.hash(k.id) % 1000) / 159;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    // 影
    ctx.fillStyle = 'rgba(30,20,10,0.2)';
    ctx.beginPath(); ctx.ellipse(4 * g, 0, 30 * g, 7 * g, 0, 0, TAU); ctx.fill();
    // 光る花の木は根もとを照らす
    if (kidHas(k, 'glow')) {
      const fc = A.flower(k.looks.flower);
      const gl = ctx.createRadialGradient(0, -40 * g, 4, 0, -40 * g, 70 * g);
      gl.addColorStop(0, A.hsl(fc.h, 90, 85, 0.28 + Math.sin(t * 1.6 + ph) * 0.06));
      gl.addColorStop(1, A.hsl(fc.h, 90, 80, 0));
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -40 * g, 70 * g, 0, TAU); ctx.fill();
    }
    const sw = o.still ? 0 : Math.sin(t * 0.9 + ph) * 0.018;
    ctx.rotate(sw);
    ctx.drawImage(spr.cv, -spr.ox, -spr.oy, spr.w, spr.h);
    ctx.restore();
    // 綿毛の木からは種が舞う
    if (kidHas(k, 'fluff') && !o.still) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      const fire = comboOf(k) === 'firefly';
      for (let i = 0; i < 3; i++) {
        const tt = (t * 0.12 + i / 3 + ph) % 1;
        const fx = Math.sin(tt * 6 + i) * 12 + tt * 40 * (i % 2 ? 1 : -1), fy = -70 * g - tt * 50;
        ctx.globalAlpha = (1 - tt) * 0.9;
        ctx.fillStyle = fire ? '#fff3a8' : '#ffffff';
        ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 4); ctx.stroke();
      }
      ctx.restore();
    }
  };

  function renderTree(k, g, o) {
    const W = 200, H = 220, ox = 100, oy = 200;
    const cv = mkCanvas(W * 2, H * 2);
    const ctx = cv.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(ox, oy);
    const r = U.hrand(k.id, 'tree');
    const L = k.looks;
    const hue = L.hue;
    const has = (tr) => kidHas(k, tr);
    const combo = comboOf(k);
    const Hh = 92 * g;
    const leafShape = L.leaf || 'round';
    const lush = !!o.lush, dry = !!o.dry;
    const barkH = 28 + (hue - 100) * 0.08;
    const bark = A.hsl(barkH, 26, 34), barkHi = A.hsl(barkH, 24, 48), barkDk = A.hsl(barkH, 28, 22);
    // 根
    if (has('root')) {
      ctx.strokeStyle = combo === 'spring' ? '#7fa9b8' : barkDk; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i / 5) - 0.5;
        ctx.lineWidth = (3.5 - Math.abs(a) * 2) * g + 0.8;
        ctx.beginPath(); ctx.moveTo(a * 6 * g, -4 * g);
        ctx.quadraticCurveTo(a * 22 * g, 2 * g, a * 46 * g + (r() - 0.5) * 6, 4 * g + r() * 3);
        ctx.stroke();
      }
    }
    // 幹
    const trunkTop = -Hh * 0.5;
    if (has('succ')) {
      // とっくり形の幹（水をたくわえる）
      ctx.beginPath();
      ctx.moveTo(-7 * g, 0);
      ctx.bezierCurveTo(-16 * g, -Hh * 0.12, -15 * g, -Hh * 0.36, -4 * g, trunkTop);
      ctx.lineTo(4 * g, trunkTop);
      ctx.bezierCurveTo(15 * g, -Hh * 0.36, 16 * g, -Hh * 0.12, 7 * g, 0);
      ctx.closePath();
      const tg = ctx.createLinearGradient(-15 * g, 0, 15 * g, 0);
      tg.addColorStop(0, barkHi); tg.addColorStop(0.6, bark); tg.addColorStop(1, barkDk);
      ctx.fillStyle = combo === 'spring' ? A.hsl(195, 30, 50) : tg; ctx.fill();
      if (combo === 'spring') { ctx.fillStyle = 'rgba(200,245,255,0.35)'; ctx.beginPath(); ctx.ellipse(-4 * g, -Hh * 0.22, 4 * g, 9 * g, 0, 0, TAU); ctx.fill(); }
    } else {
      ctx.beginPath();
      ctx.moveTo(-6 * g, 0);
      ctx.quadraticCurveTo(-3 * g, -Hh * 0.25, -2.6 * g + (r() - 0.5) * 4, trunkTop);
      ctx.lineTo(2.6 * g, trunkTop);
      ctx.quadraticCurveTo(3 * g, -Hh * 0.25, 6 * g, 0);
      ctx.closePath();
      const tg = ctx.createLinearGradient(-6 * g, 0, 6 * g, 0);
      tg.addColorStop(0, barkHi); tg.addColorStop(0.5, bark); tg.addColorStop(1, barkDk);
      ctx.fillStyle = tg; ctx.fill();
    }
    // 枝
    ctx.strokeStyle = bark; ctx.lineCap = 'round';
    const branches = [];
    const nb = 3 + Math.floor(r() * 2);
    for (let i = 0; i < nb; i++) {
      const a = -Math.PI / 2 + (i / (nb - 1) - 0.5) * 1.6 + (r() - 0.5) * 0.3;
      const len = Hh * (0.22 + r() * 0.12);
      const bx = Math.cos(a) * len, by = trunkTop + Math.sin(a) * len;
      ctx.lineWidth = 2.2 * g + 0.6;
      ctx.beginPath(); ctx.moveTo(0, trunkTop + 4 * g);
      if (has('thorn')) { ctx.lineTo(bx * 0.5 + (r() - 0.5) * 6, (trunkTop + by) / 2); ctx.lineTo(bx, by); }
      else ctx.quadraticCurveTo(bx * 0.3, trunkTop - 6 * g, bx, by);
      ctx.stroke();
      branches.push([bx, by]);
      if (has('thorn')) {
        ctx.fillStyle = '#9c3f33';
        for (let j = 0; j < 3; j++) {
          const tx = bx * (0.3 + j * 0.25), ty = trunkTop + (by - trunkTop) * (0.3 + j * 0.25);
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 4 * Math.sign(bx || 1), ty - 3); ctx.lineTo(tx + 1, ty + 1); ctx.fill();
        }
      }
    }
    // 葉むら
    const cx = 0, cy = -Hh * 0.68, cr = Hh * 0.34;
    const sat = dry ? 25 : lush ? 58 : 48;
    const lc = (dl, a) => A.hsl(hue + (r() - 0.5) * 10, sat, 40 + dl, a);
    const clusters = [];
    const nc = 7 + Math.floor(g * 5);
    for (let i = 0; i < nc; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * cr * 0.75;
      clusters.push([cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d * 0.85, cr * (0.42 + r() * 0.22)]);
    }
    for (const b of branches) clusters.push([b[0] * 1.1, b[1] - 4, cr * 0.45]);
    clusters.sort((p, q) => p[1] - q[1]);
    if (leafShape === 'long') {
      // 柳のように垂れる
      for (let i = 0; i < 22; i++) {
        const a = (i / 21 - 0.5) * 2.4;
        const sx = Math.sin(a) * cr * 1.0, sy = cy - cr * 0.55 + Math.abs(a) * 8;
        ctx.strokeStyle = lc(i % 2 ? 2 : 10, 0.95); ctx.lineWidth = 3 * g + 0.6;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx * 1.25, sy + cr * 0.6, sx * 1.15 + (r() - 0.5) * 6, sy + cr * (1.0 + r() * 0.5));
        ctx.stroke();
      }
      ctx.fillStyle = lc(4); ctx.beginPath(); ctx.ellipse(cx, cy - cr * 0.35, cr * 1.0, cr * 0.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = lc(14, 0.8); ctx.beginPath(); ctx.ellipse(cx - cr * 0.2, cy - cr * 0.5, cr * 0.6, cr * 0.25, 0, 0, TAU); ctx.fill();
    } else if (leafShape === 'pointed') {
      // とがった葉：針葉樹のような層
      for (let i = 0; i < 4; i++) {
        const yy = cy + cr * 0.8 - i * cr * 0.55, ww = cr * (1.25 - i * 0.24);
        ctx.fillStyle = lc(-2 + i * 5);
        ctx.beginPath(); ctx.moveTo(cx - ww, yy); ctx.quadraticCurveTo(cx, yy + 6, cx + ww, yy); ctx.lineTo(cx, yy - cr * 0.95); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lc(12 + i * 4, 0.6);
        ctx.beginPath(); ctx.moveTo(cx - ww * 0.5, yy - 2); ctx.lineTo(cx, yy - cr * 0.9); ctx.lineTo(cx - ww * 0.05, yy - 2); ctx.closePath(); ctx.fill();
      }
    } else {
      // 丸みのある葉むら（葉の形で縁どる）
      for (const [px, py, pr] of clusters) {
        ctx.fillStyle = lc(-6); ctx.beginPath(); ctx.arc(px + 2, py + 3, pr, 0, TAU); ctx.fill();
      }
      for (const [px, py, pr] of clusters) {
        ctx.fillStyle = lc(2); ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
        ctx.fillStyle = lc(12, 0.85); ctx.beginPath(); ctx.arc(px - pr * 0.3, py - pr * 0.35, pr * 0.55, 0, TAU); ctx.fill();
      }
      // 縁に葉の形
      const edge = 18 + Math.floor(g * 10);
      for (let i = 0; i < edge; i++) {
        const c = clusters[Math.floor(r() * clusters.length)];
        const a = r() * TAU;
        const lx = c[0] + Math.cos(a) * c[2] * 0.95, ly = c[1] + Math.sin(a) * c[2] * 0.95;
        drawLeaf(ctx, leafShape, lx, ly, a, 9 * g + 3, (leafShape === 'fern' ? 3.6 : 3.4) * g + 1.2, lc(r() < 0.5 ? 6 : 16), null);
      }
    }
    // 花
    const fc = A.flower(L.flower);
    const nf = dry ? 1 : 5 + Math.floor(g * 6) + (lush ? 6 : 0);
    for (let i = 0; i < nf; i++) {
      const c = clusters[Math.floor(r() * clusters.length)];
      const a = r() * TAU, d = r() * c[2] * 0.9;
      const fx = c[0] + Math.cos(a) * d, fy = c[1] + Math.sin(a) * d * 0.9;
      if (has('glow')) {
        ctx.save(); ctx.shadowColor = A.hsl(fc.h, 95, 88); ctx.shadowBlur = 9;
        flowerShape(ctx, fx, fy, 3.6 * g + 1.4, 6, A.hsl(fc.h, Math.min(fc.s, 70), Math.max(fc.l, 88)), '#fffbe0', r() * 3);
        ctx.restore();
      } else {
        flowerShape(ctx, fx, fy, 2.6 * g + 1.2, 5, A.flowerCol(L.flower), A.flowerCol(L.flower, -20), r() * 3);
      }
    }
    // 巻きひげの木はつるを垂らす
    if (has('tendril')) {
      ctx.strokeStyle = combo === 'vine' ? '#e6f8a0' : A.hsl(hue + 12, 46, 36);
      ctx.lineWidth = 1.4;
      if (combo === 'vine') { ctx.shadowColor = '#f0ffa8'; ctx.shadowBlur = 6; }
      for (let i = 0; i < 4; i++) {
        const sx = cx + (i - 1.5) * cr * 0.55, sy = cy + cr * 0.4;
        const len = cr * (0.6 + r() * 0.6);
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx + 4, sy + len * 0.3, sx - 4, sy + len * 0.6, sx + 2, sy + len);
        ctx.stroke();
        spiral(ctx, sx + 2, sy + len + 2, 3.5, 1.4, i % 2 ? 1 : -1, 0);
      }
      ctx.shadowBlur = 0;
      if (combo === 'vine') {
        ctx.fillStyle = '#fbffd8';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + (i - 1.5) * cr * 0.55 + 2, cy + cr * 1.2, 1.6, 0, TAU); ctx.fill(); }
      }
    }
    // 綿毛の木は綿毛のまり
    if (has('fluff')) {
      const fire = combo === 'firefly';
      for (let i = 0; i < 4 + Math.floor(g * 3); i++) {
        const c = clusters[Math.floor(r() * clusters.length)];
        const px = c[0] + (r() - 0.5) * c[2], py = c[1] - c[2] * 0.6;
        const pr = 4 * g + 2;
        if (fire) { ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 8; }
        ctx.fillStyle = fire ? 'rgba(255,246,190,0.92)' : 'rgba(255,255,255,0.92)';
        ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.5;
        for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * pr * 1.3, py + Math.sin(a) * pr * 1.3); ctx.stroke(); }
      }
    }
    // 多肉の木の根もとにロゼット
    if (has('succ')) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        ctx.save(); ctx.translate(Math.cos(a) * 9 * g, -2); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = combo === 'spring' ? 'rgba(130,210,230,0.95)' : '#5fb896';
        ctx.beginPath(); ctx.ellipse(0, -4 * g, 3 * g + 1, 6 * g + 1.5, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    // いにしえの木は苔むした印
    if (k.ancient) {
      ctx.fillStyle = 'rgba(120,160,90,0.55)';
      ctx.beginPath(); ctx.ellipse(-3 * g, -Hh * 0.18, 3 * g, 6 * g, 0.2, 0, TAU); ctx.fill();
    }
    return { cv, w: W, h: H, ox, oy };
  }

  function mkCanvas(w, h) {
    if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    return null;
  }
  A.mkCanvas = mkCanvas;

  // =====================================================================
  //  アイコン（DOM でも使えるよう data URL にする）
  // =====================================================================
  A.drawIcon = function (ctx, id, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    switch (id) {
      case 'tendril':
        ctx.strokeStyle = '#4f8a3a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-6, 10); ctx.quadraticCurveTo(-8, -2, 0, -4); ctx.stroke();
        spiral(ctx, 1, -4, 7, 1.5, 1, 0.5);
        ctx.fillStyle = '#7cbf5a'; ctx.beginPath(); ctx.ellipse(-4, 4, 4, 2.2, -0.8, 0, TAU); ctx.fill();
        break;
      case 'glow': {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
        g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(1, 'rgba(255,240,160,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
        flowerShape(ctx, 0, 0, 8, 6, '#fbf6dc', '#ffd84a', 0.2);
        break;
      }
      case 'fluff':
        ctx.fillStyle = 'rgba(240,236,226,1)'; ctx.beginPath(); ctx.arc(0, -2, 8.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#b9ae98'; ctx.lineWidth = 0.9;
        for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(Math.cos(a) * 8.5, -2 + Math.sin(a) * 8.5); ctx.stroke(); }
        ctx.strokeStyle = '#6f8f4a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 11); ctx.stroke();
        break;
      case 'root':
        ctx.strokeStyle = '#9b6b40'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 0); ctx.stroke();
        ctx.lineWidth = 2;
        for (const [ex, ey] of [[-9, 9], [-3, 11], [4, 11], [9, 7]]) { ctx.beginPath(); ctx.moveTo(0, -1); ctx.quadraticCurveTo(ex * 0.4, 3, ex, ey); ctx.stroke(); }
        ctx.fillStyle = '#5cc6ea'; A.dropShape(ctx, 7, -7, 2.6, '#5cc6ea');
        break;
      case 'succ':
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU;
          ctx.save(); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#5db893' : '#79d0ac';
          ctx.beginPath(); ctx.ellipse(0, -6, 3.6, 6.4, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        ctx.fillStyle = '#c8f2df'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
        break;
      case 'thorn':
        ctx.strokeStyle = '#7a3a2c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-9, 9); ctx.quadraticCurveTo(0, 0, 9, -9); ctx.stroke();
        ctx.fillStyle = '#c4523f';
        for (const [px, py, a] of [[-5, 5, -2.2], [-1, 1, 0.8], [3, -3, -2.2], [6, -6, 0.8]]) {
          ctx.save(); ctx.translate(px, py); ctx.rotate(a);
          ctx.beginPath(); ctx.moveTo(0, -1.8); ctx.lineTo(6, 0); ctx.lineTo(0, 1.8); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        break;
      case 'vine':
        ctx.shadowColor = '#f0ffa0'; ctx.shadowBlur = 6;
        ctx.strokeStyle = '#d8f07a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-4, -11); ctx.quadraticCurveTo(-8, 0, 0, 2); ctx.stroke();
        spiral(ctx, 0, 3, 7, 1.4, 1, 0);
        ctx.fillStyle = '#fffbd0'; ctx.beginPath(); ctx.arc(-4, -10, 3, 0, TAU); ctx.fill();
        break;
      case 'firefly':
        ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(255,246,190,1)'; ctx.beginPath(); ctx.arc(0, -1, 7.5, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#d6b54a'; ctx.lineWidth = 0.8;
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(Math.cos(a) * 7.5, -1 + Math.sin(a) * 7.5); ctx.stroke(); }
        ctx.fillStyle = '#fff6a0';
        for (const [px, py] of [[-9, -8], [9, -6], [8, 8]]) { ctx.beginPath(); ctx.arc(px, py, 1.6, 0, TAU); ctx.fill(); }
        break;
      case 'spring':
        A.dropShape(ctx, 0, 1, 7, '#5cc6ea', '#effcff');
        ctx.strokeStyle = '#9b6b40'; ctx.lineWidth = 1.8;
        for (const [ex, ey] of [[-9, 11], [0, 12], [9, 11]]) { ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(ex * 0.5, 10, ex, ey); ctx.stroke(); }
        break;
      case 'drop':
        A.dropShape(ctx, 0, 2, 7.5);
        break;
      case 'seed': {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
        g.addColorStop(0, 'rgba(255,250,210,0.9)'); g.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
        ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, 1, 5, 7, 0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#c99a62'; ctx.beginPath(); ctx.ellipse(-1.5, -1, 1.6, 3, 0.3, 0, TAU); ctx.fill();
        break;
      }
      case 'water':
        A.dropShape(ctx, 0, 2, 7.5, '#4fb6e0');
        break;
      case 'waterEmpty':
        ctx.save(); ctx.translate(0, 2);
        ctx.beginPath(); ctx.moveTo(0, -11.6); ctx.bezierCurveTo(3.7, -6, 7.5, -1.5, 7.5, 1.9); ctx.arc(0, 1.9, 7.5, 0, Math.PI); ctx.bezierCurveTo(-7.5, -1.5, -3.7, -6, 0, -11.6); ctx.closePath();
        ctx.fillStyle = 'rgba(120,90,60,0.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,90,60,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
        break;
      case 'home':
        ctx.fillStyle = '#7fb050'; ctx.beginPath(); ctx.moveTo(-11, 9); ctx.quadraticCurveTo(0, -6, 11, 9); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4f7f34'; ctx.beginPath(); ctx.arc(0, -4, 6, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 7); ctx.stroke();
        break;
      case 'tree':
        ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#6fae52'; ctx.beginPath(); ctx.arc(-4, -3, 6, 0, TAU); ctx.arc(4, -4, 6, 0, TAU); ctx.arc(0, -8, 6, 0, TAU); ctx.fill();
        break;
      case 'tablet':
        ctx.fillStyle = '#a39686'; ctx.beginPath(); ctx.moveTo(-7, 11); ctx.lineTo(-7, -6); ctx.quadraticCurveTo(0, -13, 7, -6); ctx.lineTo(7, 11); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#6e6356'; ctx.lineWidth = 1.2;
        for (const yy of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(-4, yy); ctx.lineTo(4, yy); ctx.stroke(); }
        break;
      case 'keep':
        ctx.fillStyle = '#e88a6a'; ctx.beginPath(); ctx.arc(0, 2, 7.5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffd3bf'; ctx.beginPath(); ctx.arc(-2.5, -0.5, 2.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#5c7a34'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(2, -9, 5, -10); ctx.stroke();
        break;
      default:
        ctx.fillStyle = '#999'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  const iconURLs = {};
  A.iconURL = function (id, size) {
    size = size || 24;
    const key = id + '@' + size;
    if (iconURLs[key]) return iconURLs[key];
    const c = mkCanvas(size * 2, size * 2);
    if (!c) return '';
    const ctx = c.getContext('2d');
    A.drawIcon(ctx, id, size, size, size * 2);
    iconURLs[key] = c.toDataURL();
    return iconURLs[key];
  };
  A.iconHTML = (id, size, title) => `<img class="ic" src="${A.iconURL(id, size || 22)}" width="${size || 22}" height="${size || 22}" alt="${title || ''}" title="${title || ''}">`;

  // 子の肖像（DOM のカード用）
  A.portrait = function (canvas, k, o) {
    o = o || {};
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (o.bg !== false) {
      const g = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.5, w * 0.7);
      g.addColorStop(0, o.bg || 'rgba(255,248,230,0.9)'); g.addColorStop(1, 'rgba(255,248,230,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    const s = (h / 80) * (o.zoom || 1);
    A.kid(ctx, k, w / 2, h * 0.86, s, { t: o.t || 0, phase: 0, still: !o.t, happy: o.happy, shadow: true });
  };
  A.portraitURL = function (k, size, o) {
    const c = mkCanvas(size * 2, size * 2);
    if (!c) return '';
    A.portrait(c, k, o);
    return c.toDataURL();
  };
  A.clearCaches = function () { treeCache.clear(); };
})(typeof window !== 'undefined' ? window : globalThis);
