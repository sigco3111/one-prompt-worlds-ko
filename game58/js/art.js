/* 絵：ものの描画。どのものにも、どの性質でも重ね描きできるようにしてある */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

  // ざらっとした絵の具の質感
  let grainCv = null;
  function grain() {
    if (grainCv) return grainCv;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256), r = rng(77);
    const lo = new Float32Array(33 * 33); for (let i = 0; i < lo.length; i++) lo[i] = r();
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const u = i / 8, v = j / 8, iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv;
      const g = (a, b) => lo[((b % 32) * 33) + (a % 32)];
      const n = lerp(lerp(g(iu, iv), g(iu + 1, iv), fu), lerp(g(iu, iv + 1), g(iu + 1, iv + 1), fu), fv);
      const q = (r() * 0.65 + n * 0.55);
      const k = (j * 256 + i) * 4, d = q > 0.6 ? 255 : 0;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = d; im.data[k + 3] = Math.abs(q - 0.6) * 150;
    }
    x.putImageData(im, 0, 0);
    return (grainCv = c);
  }
  const pats = new WeakMap();
  function grainPat(ctx) { let p = pats.get(ctx); if (!p) { p = ctx.createPattern(grain(), 'repeat'); pats.set(ctx, p); } return p; }

  // 点列をなめらかに閉じる
  function blob(ctx, pts, open) {
    const n = pts.length;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const p0 = pts[open ? Math.max(0, i - 1) : (i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (!open) ctx.closePath();
  }
  const ell = (cx, cy, rx, ry, n, wob) => { const o = []; for (let i = 0; i < n; i++) { const a = Math.PI + i / n * TAU, k = wob ? 1 + (hash(i * 3.1 + wob) - 0.5) * 0.16 : 1; o.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return o; };
  const E = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); };

  /* 立体感のある塗り：上からの光、下の影、紙のざらつき */
  function solid(ctx, pathFn, c, b, o) {
    o = o || {};
    ctx.save();
    pathFn(ctx);
    const g = ctx.createLinearGradient(b[0], b[1], b[0] + b[2] * 0.35, b[1] + b[3]);
    const warm = [255, 244, 214], cool = [58, 48, 92];
    g.addColorStop(0, css(mix(c, warm, o.hi === undefined ? 0.26 : o.hi)));
    g.addColorStop(0.45, css(c));
    g.addColorStop(1, css(mix(c, cool, o.lo === undefined ? 0.3 : o.lo)));
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    ctx.globalAlpha = (o.grain === undefined ? 0.16 : o.grain); ctx.fillStyle = grainPat(ctx);
    ctx.fillRect(b[0] - 10, b[1] - 10, b[2] + 20, b[3] + 20);
    ctx.globalAlpha = 1;
    if (o.inner) o.inner(ctx);
    ctx.restore();
  }

  // ---- 性質による色の変化 ----
  function tint(v, nat, base) {
    let c = base;
    const ex = k => Math.max(0, v[k] - (nat[k] ? 1 : 0));
    const st = ex('stone'); if (st > 0) { const l = lum(c); c = mix(c, [l * 0.5 + 66, l * 0.5 + 68, l * 0.5 + 76], st * 0.9); }
    const wa = ex('water'); if (wa > 0) c = mix(c, [104, 172, 205], wa * 0.46);
    const pl = ex('plant'); if (pl > 0) c = mix(c, [126, 164, 92], pl * 0.28);
    const li = ex('light'); if (li > 0) c = mix(c, [255, 222, 120], li * 0.6);
    return c;
  }

  // ---- 個々のもの（原点は足もと中央） ----
  const P = {};
  const C = {
    wool: hex('#f4ead6'), woolSh: hex('#d9c6ae'), sheepSkin: hex('#e9b9a0'), dark: hex('#4a3b45'),
    rock: hex('#9a96a0'), moss: hex('#7f9a5e'), pudding: hex('#eab98c'), cloud: hex('#f3f1ea'), cloudFlat: hex('#b9c3d6'),
    moon: hex('#f8e6a4'), moonOff: hex('#6d6d86'), wood: hex('#a77a55'), woodD: hex('#7c5642'), roof: hex('#c0604c'), wall: hex('#efdcb8'),
    leaf: hex('#6f9b55'), leafD: hex('#4c7a4a'), straw: hex('#dcb564'), bread: hex('#d49a5a'), bronze: hex('#8f9a74'), bird: hex('#5a8fb5'),
    river: hex('#5c9fbd'), cliff: hex('#c39a76'), skin: hex('#f3cfae'), ink: hex('#3a2c35'),
  };

  P.sheep = {
    outline: () => ell(4, -46, 52, 34, 14), eye: null, door: [12, -14, 0.9], top: [6, -80], mouth: [-52, -40], bb: [-60, -84, 116, 84],
    draw(ctx, k) {
      const v = k.v, f = v.fluffy, col = k.col, sleep = 1 - v.living;
      const dy = sleep * 12;
      ctx.save(); ctx.translate(0, dy);
      const step = k.walk ? Math.sin(k.t * 14) * 5 : 0;
      ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = css(col(C.dark));
      [[-24, step], [-8, -step], [22, step], [38, -step]].forEach(([x, s]) => { ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x + s, -4 - dy * (sleep ? 1 : 0)); ctx.stroke(); });
      const rx = lerp(40, 46, f), ry = lerp(22, 29, f);
      if (f > 0.02) {
        const n = 13, w = col(C.wool), wd = col(C.woolSh);
        for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; ctx.fillStyle = css(Math.sin(a) > 0.15 ? wd : w); E(ctx, 6 + Math.cos(a) * rx * 1.02, -46 + Math.sin(a) * ry * 1.02, 15 * f + Math.sin(k.t * 1.6 + i) * 0.7, 14 * f); ctx.fill(); }
      }
      solid(ctx, c => E(c, 6, -46, rx, ry), mix(col(C.sheepSkin), col(C.wool), f), [-44, -78, 100, 64], { lo: 0.2 });
      if (f > 0.3) { ctx.strokeStyle = css(col(C.woolSh), 0.9 * f); ctx.lineWidth = 2.6; [[-14, -56], [10, -62], [32, -50], [2, -40], [24, -34], [-20, -36]].forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(x, y, 7, 0.4 + i, 3.6 + i); ctx.stroke(); }); }
      // 顔
      ctx.save(); ctx.translate(-46, -52 + sleep * 10 + (k.walk ? Math.sin(k.t * 14) * 1.5 : Math.sin(k.t * 1.3) * 1.2)); ctx.rotate(sleep * -0.25);
      ctx.fillStyle = css(col(mix(C.dark, [90, 72, 80], 0.4))); E(ctx, 16, -8, 11, 5, -0.5); ctx.fill();
      solid(ctx, c => E(c, -2, 2, 15, 19, 0.28), col(C.dark), [-18, -18, 34, 40], { lo: 0.1, hi: 0.2 });
      if (f > 0.02) { ctx.fillStyle = css(col(C.wool)); [[2, -15, 9], [-6, -13, 7], [10, -11, 7]].forEach(q => { E(ctx, q[0], q[1], q[2] * f, q[2] * f * 0.85); ctx.fill(); }); }
      eyes(ctx, -7, -2, 9, 4.4, k, 1);
      ctx.restore(); ctx.restore();
    },
  };
  P.cloud = {
    outline: () => ell(0, -36, 82, 30, 18), eye: [-6, -34, 30, 8], door: [30, -10, 0.9], top: [0, -70], mouth: [-4, -20], bb: [-88, -74, 176, 76],
    draw(ctx, k) {
      const f = k.v.fluffy, c = k.col(mix(C.cloudFlat, C.cloud, f)), sh = k.col(mix(hex('#8f9bb8'), hex('#c3cce0'), f));
      if (f > 0.02) {
        const q = [[-60, -22, 24], [-34, -40, 30], [0, -48, 34], [36, -40, 29], [62, -22, 23], [-20, -20, 28], [22, -20, 28]];
        q.forEach(([x, y, r], i) => { ctx.fillStyle = css(sh); E(ctx, x, y + 5, r * f, r * f * 0.9); ctx.fill(); });
        q.forEach(([x, y, r], i) => { ctx.fillStyle = css(mix(c, sh, i > 4 ? 0.35 : 0)); E(ctx, x, y - 2 + Math.sin(k.t * 0.9 + i) * 1.2, r * f * 0.94, r * f * 0.84); ctx.fill(); });
        ctx.save(); ctx.globalAlpha = 0.5 * f; ctx.strokeStyle = css(sh); ctx.lineWidth = 3; ctx.lineCap = 'round';
        [[-30, -36, 12], [10, -44, 14], [40, -30, 10]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 3.4, 5.6); ctx.stroke(); }); ctx.restore();
      }
      if (f < 0.98) { ctx.save(); ctx.globalAlpha = 1 - f; solid(ctx, x => E(x, 0, -34, 80, 17), c, [-80, -52, 160, 36]); ctx.fillStyle = 'rgba(255,255,255,.5)'; E(ctx, -26, -42, 34, 4, -0.05); ctx.fill(); ctx.restore(); }
    },
  };
  const rockPts = [[-64, -6], [-58, -52], [-34, -86], [4, -98], [40, -84], [62, -48], [66, -8], [30, 0], [-30, 0]];
  P.rock = {
    outline: () => rockPts, eye: [-6, -56, 32, 10], door: [6, 0, 1.15], top: [4, -98], mouth: [-4, -34], bb: [-66, -100, 134, 102],
    draw(ctx, k) {
      const st = k.v.stone, w = 1 - st, wob = Math.sin(k.t * 5) * 3 * w;
      const pts = rockPts.map(([x, y]) => [x * (1 + w * 0.04) - wob * (y / 98), y * (1 - w * 0.12) + Math.abs(wob) * 0.6 * (y / 98)]);
      solid(ctx, c => blob(c, pts), k.col(mix(C.pudding, C.rock, st)), [-66, -100, 134, 102], {
        inner(c) {
          c.globalAlpha = st; c.fillStyle = css(k.col(mix(C.rock, [255, 250, 240], 0.32))); c.beginPath(); c.moveTo(-50, -56); c.lineTo(-28, -84); c.lineTo(8, -94); c.lineTo(-6, -64); c.closePath(); c.fill();
          c.fillStyle = css(k.col(mix(C.rock, [60, 52, 88], 0.28))); c.beginPath(); c.moveTo(20, -60); c.lineTo(70, -56); c.lineTo(74, 4); c.lineTo(34, 4); c.closePath(); c.fill();
          c.fillStyle = css(k.col(C.moss)); E(c, -8, -98, 40, 14, -0.06); c.fill(); E(c, 34, -88, 20, 10, 0.4); c.fill();
          c.strokeStyle = css(k.col(hex('#6a6574')), 0.7); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-40, -34); c.lineTo(-20, -28); c.lineTo(-12, -12); c.stroke();
          c.globalAlpha = w * 0.8; c.fillStyle = 'rgba(150,84,40,.7)'; E(c, 0, -86, 54, 18); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; E(c, -28, -62, 8, 16, 0.4); c.fill(); c.globalAlpha = 1;
        },
      });
    },
  };
  P.moon = {
    outline: () => ell(0, -58, 57, 57, 18), eye: [-4, -64, 34, 10], door: [4, -6, 1.1], top: [0, -114], mouth: [-4, -40], bb: [-58, -116, 116, 116],
    draw(ctx, k) {
      const c = mix(C.moonOff, C.moon, k.v.light);
      solid(ctx, x => E(x, 0, -58, 56, 56), k.col(c), [-56, -114, 112, 112], {
        lo: 0.16, inner(x) { x.fillStyle = css(k.col(mix(c, hex('#b08a5a'), 0.32)), 0.75);[[-22, -78, 13, 10], [18, -46, 17, 13], [-14, -32, 8, 6], [26, -86, 7, 6], [-38, -52, 6, 7]].forEach(q => { E(x, q[0], q[1], q[2], q[3]); x.fill(); }); },
      });
    },
  };
  P.lantern = {
    outline: () => [[-24, 0], [-14, -44], [-30, -56], [-26, -92], [-8, -112], [8, -112], [26, -92], [30, -56], [14, -44], [24, 0]], eye: [-2, -74, 20, 7], door: [0, 0, 0.8], top: [0, -118], mouth: [0, -56], bb: [-34, -122, 68, 122],
    draw(ctx, k) {
      const st = k.col(mix(C.pudding, hex('#a8a29a'), k.v.stone)), B = [-34, -120, 68, 120];
      solid(ctx, c => { c.beginPath(); c.moveTo(-24, 0); c.lineTo(-18, -10); c.lineTo(-9, -14); c.lineTo(-8, -46); c.lineTo(8, -46); c.lineTo(9, -14); c.lineTo(18, -10); c.lineTo(24, 0); c.closePath(); }, st, B);
      ctx.fillStyle = css(mix(hex('#4b4658'), hex('#ffe08a'), k.v.light)); ctx.fillRect(-19, -88, 38, 34);
      if (k.v.light > 0.05) { const g = ctx.createRadialGradient(0, -70, 1, 0, -70, 20); g.addColorStop(0, `rgba(255,255,230,${k.v.light})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(-19, -88, 38, 34); }
      solid(ctx, c => { c.beginPath(); c.rect(-26, -56, 52, 8); c.rect(-21, -90, 5, 36); c.rect(16, -90, 5, 36); c.rect(-2.5, -90, 5, 36); }, st, B);
      solid(ctx, c => blob(c, [[-36, -88], [-20, -100], [-6, -112], [0, -122], [6, -112], [20, -100], [36, -88], [0, -84]]), st, B);
    },
  };
  P.hut = {
    outline: () => [[-52, 0], [-52, -60], [-66, -66], [-30, -104], [0, -122], [30, -104], [66, -66], [52, -60], [52, 0]], eye: [-2, -76, 34, 9], door: [0, 0, 1], top: [0, -122], mouth: [-2, -50], bb: [-68, -126, 136, 128],
    draw(ctx, k) {
      const h = k.v.house;
      if (h < 0.99) { ctx.save(); ctx.globalAlpha = 1 - h; solid(ctx, c => { c.beginPath(); c.rect(-52, -92, 104, 92); }, k.col(C.wood), [-52, -92, 104, 92]); ctx.strokeStyle = css(k.col(C.woodD)); ctx.lineWidth = 3; [-28, -2, 24].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -90); ctx.lineTo(x + 2, -2); ctx.stroke(); }); ctx.strokeRect(-50, -90, 100, 88); ctx.restore(); }
      if (h > 0.01) {
        ctx.save(); ctx.globalAlpha = h;
        solid(ctx, c => { c.beginPath(); c.rect(26, -118, 14, 34); }, k.col(C.woodD), [26, -118, 14, 34]);
        solid(ctx, c => { c.beginPath(); c.moveTo(-50, 0); c.lineTo(-53, -66); c.lineTo(0, -104); c.lineTo(53, -66); c.lineTo(50, 0); c.closePath(); }, k.col(C.wall), [-53, -104, 106, 104], { lo: 0.2 });
        ctx.strokeStyle = css(k.col(C.wood)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-49, -2); ctx.lineTo(-51, -62); ctx.moveTo(49, -2); ctx.lineTo(51, -62); ctx.moveTo(-50, -34); ctx.lineTo(-20, -34); ctx.moveTo(22, -34); ctx.lineTo(50, -34); ctx.stroke();
        solid(ctx, c => blob(c, [[-68, -60], [-34, -92], [-4, -124], [4, -124], [34, -92], [68, -60], [56, -56], [0, -96], [-56, -56]]), k.col(C.roof), [-68, -126, 136, 72]);
        ctx.strokeStyle = css(k.col(hex('#8c4238')), 0.6); ctx.lineWidth = 2; [[-44, -72], [-28, -88], [-12, -104], [44, -72], [28, -88], [12, -104]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0.3, 2.6); ctx.stroke(); });
        ctx.restore(); door(ctx, 0, 0, 1, h, k);
        win(ctx, 0, -76, 9, h, k); smoke(ctx, 33, -122, k.t, h);
      }
    },
  };
  P.flower = {
    outline: () => [[-22, 0], [-24, -24], [-10, -40], [-26, -62], [-8, -88], [14, -86], [26, -62], [10, -40], [24, -22], [20, 0]], eye: [0, -62, 14, 5.5], door: [0, 0, 0.62], top: [0, -88], mouth: [0, -52], bb: [-30, -90, 60, 90],
    draw(ctx, k) {
      const p = k.v.plant, sway = Math.sin(k.t * 1.5) * 0.05 * (k.v.living > 0.5 ? 2.5 : 1), droop = k.droop || 0;
      ctx.save(); ctx.rotate(sway); ctx.lineCap = 'round';
      ctx.strokeStyle = css(k.col(mix(C.woodD, C.leafD, p))); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -26, 0, -52 + droop * 14); ctx.stroke();
      if (p > 0.02) { ctx.fillStyle = css(k.col(C.leaf)); E(ctx, -13, -16, 15 * p, 7 * p, 0.5); ctx.fill(); E(ctx, 13, -24, 15 * p, 7 * p, -0.5); ctx.fill(); }
      ctx.translate(0, -60 + droop * 22); ctx.rotate(droop * 1.1);
      if (p > 0.02) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; ctx.fillStyle = css(k.col(i % 2 ? hex('#e9798a') : hex('#f191a0'))); E(ctx, Math.cos(a) * 15 * p, Math.sin(a) * 15 * p, 14 * p, 10 * p, a); ctx.fill(); }
      solid(ctx, c => E(c, 0, 0, 11, 11), k.col(mix(C.woodD, hex('#f5c65a'), p)), [-11, -11, 22, 22]);
      ctx.restore();
    },
  };
  P.tree = {
    outline: () => [[-16, 0], [-16, -62], [-66, -76], [-84, -118], [-60, -166], [-14, -202], [34, -196], [74, -156], [86, -112], [62, -74], [18, -62], [18, 0]], eye: [0, -118, 44, 11], door: [1, 0, 0.8], top: [0, -204], mouth: [0, -90], bb: [-90, -208, 180, 208],
    draw(ctx, k) {
      const p = k.v.plant;
      solid(ctx, c => blob(c, [[-24, 0], [-15, -20], [-13, -70], [-34, -112], [-26, -116], [-4, -86], [6, -130], [14, -128], [13, -84], [34, -108], [40, -102], [18, -62], [16, -20], [26, 0]]), k.col(C.wood), [-30, -130, 70, 130]);
      ctx.strokeStyle = css(k.col(C.woodD), 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.quadraticCurveTo(-8, -34, -2, -58); ctx.moveTo(7, -14); ctx.lineTo(6, -40); ctx.stroke();
      if (p > 0.02) {
        const q = [[-46, -104, 40], [44, -102, 42], [0, -92, 40], [-34, -146, 40], [36, -146, 40], [2, -168, 38], [0, -128, 46]];
        ctx.save(); ctx.translate(0, -60); ctx.scale(p, p); ctx.translate(0, 60); ctx.globalAlpha = Math.min(1, p * 2);
        q.forEach(([x, y, r], i) => { ctx.fillStyle = css(k.col(C.leafD)); E(ctx, x + 3, y + 6, r, r * 0.86); ctx.fill(); });
        q.forEach(([x, y, r], i) => { const s = Math.sin(k.t * 0.9 + i) * 1.4; solid(ctx, c => E(c, x + s, y, r * 0.94, r * 0.8), k.col(mix(C.leaf, C.leafD, i < 3 ? 0.35 : 0)), [x - r, y - r, r * 2, r * 2], { hi: 0.3, lo: 0.34 }); });
        ctx.fillStyle = css(k.col(mix(C.leaf, [255, 240, 170], 0.45)), 0.8);
        for (let i = 0; i < 26; i++) { E(ctx, (hash(i) - 0.5) * 140, -96 - hash(i + 40) * 92, 4, 2.4, hash(i + 9) * 3); ctx.fill(); }
        ctx.restore();
      }
    },
  };
  P.scare = {
    outline: () => [[-8, 0], [-10, -34], [-26, -46], [-46, -78], [-44, -88], [-16, -84], [-20, -108], [-8, -128], [10, -128], [20, -108], [16, -84], [44, -88], [46, -78], [26, -46], [10, -34], [8, 0]], eye: [0, -103, 16, 5.5], door: [0, -22, 0.7], top: [0, -130], mouth: [0, -92], bb: [-50, -132, 100, 132],
    draw(ctx, k) {
      const p = k.v.plant, sw = k.v.living > 0.5 ? Math.sin(k.t * 5) * 0.12 : Math.sin(k.t * 1.1) * 0.02;
      ctx.strokeStyle = css(k.col(C.woodD)); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke();
      ctx.save(); ctx.translate(0, -74); ctx.rotate(sw); ctx.translate(0, 74);
      ctx.beginPath(); ctx.moveTo(-42, -82); ctx.lineTo(42, -82); ctx.stroke();
      if (p > 0.05) { ctx.strokeStyle = css(k.col(C.straw)); ctx.lineWidth = 2.6; for (let i = 0; i < 9; i++) [[-44, -82, -1], [44, -82, 1]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * (12 + hash(i) * 6), y - 10 + i * 2.6); ctx.stroke(); }); }
      solid(ctx, c => blob(c, [[-40, -90], [-14, -94], [14, -94], [40, -90], [40, -74], [20, -70], [26, -30], [-26, -30], [-20, -70], [-40, -74]]), k.col(hex('#5f86a0')), [-40, -94, 80, 64]);
      ctx.fillStyle = css(k.col(hex('#e2a14e'))); ctx.fillRect(4, -58, 13, 13);
      ctx.strokeStyle = css(k.col(C.straw)); ctx.lineWidth = 2.6; if (p > 0.05) for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 4, -32); ctx.lineTo(-25 + i * 4.6, -18 - hash(i) * 6); ctx.stroke(); }
      solid(ctx, c => E(c, 0, -104, 18, 17), k.col(mix(C.wall, C.straw, 0.5 * p)), [-18, -121, 36, 34]);
      if (k.v.living < 0.5) { ctx.strokeStyle = css(C.ink); ctx.lineWidth = 2.4; [[-7, -106], [7, -106]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke(); }); }
      solid(ctx, c => blob(c, [[-34, -113], [-14, -120], [-4, -138], [10, -136], [16, -119], [34, -112], [0, -108]]), k.col(hex('#c98f4e')), [-34, -138, 68, 30]);
      ctx.restore();
    },
  };
  P.bread = {
    outline: () => [[-46, -4], [-46, -26], [-28, -46], [4, -50], [32, -42], [47, -22], [46, -3], [0, 0]], eye: [0, -26, 26, 7.5], door: [2, 0, 0.6], top: [2, -50], mouth: [0, -14], bb: [-48, -52, 96, 52],
    draw(ctx, k) {
      const f = 1 - k.v.stone, st = k.v.stone * (1 - 0.7 * Math.min(1, k.v.fluffy));
      solid(ctx, c => blob(c, [[-46, -4], [-46, -26 - f * 6], [-28, -46 - f * 10], [4, -50 - f * 12], [32, -42 - f * 10], [47, -22 - f * 6], [46, -3], [0, 0]]), k.col(mix(hex('#e9b56c'), hex('#8d7d72'), st)), [-48, -62, 96, 62]);
      ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = css(k.col(mix(hex('#f7dba0'), hex('#5f5450'), st))); [[-24, -38], [2, -42], [26, -34]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x - 5, y - f * 8 - 3); ctx.lineTo(x + 6, y + 9 - f * 8); ctx.stroke(); });
      if (f > 0.3 || k.v.fluffy > 0.5) { ctx.save(); ctx.globalAlpha = 0.6; smoke(ctx, -10, -58, k.t, 1); smoke(ctx, 16, -56, k.t + 0.7, 1); ctx.restore(); }
    },
  };
  P.bell = {
    outline: () => [[-36, -6], [-30, -20], [-24, -56], [-8, -74], [8, -74], [24, -56], [30, -20], [36, -6], [0, -2]], eye: [0, -40, 20, 7], door: [0, -4, 0.62], top: [0, -80], mouth: [0, -22], bb: [-38, -82, 76, 82],
    draw(ctx, k) {
      const st = k.v.stone, sw = k.v.sound > 0.4 && k.v.fluffy < 0.5 ? Math.sin(k.t * 7) * 0.2 : k.v.sound > 0.4 ? Math.sin(k.t * 7) * 0.05 : 0;
      ctx.save(); ctx.translate(0, -80); ctx.rotate(sw); ctx.translate(0, 80);
      ctx.fillStyle = css(k.col(hex('#6b5a48'))); E(ctx, -sw * 40, -3, 7, 8); ctx.fill();
      solid(ctx, c => blob(c, [[-37, -5], [-30, -16], [-26, -48], [-13, -70], [0, -75], [13, -70], [26, -48], [30, -16], [37, -5], [0, -10]]), k.col(mix(C.pudding, hex('#c79a4c'), st)), [-38, -76, 76, 74], { hi: 0.4 });
      ctx.strokeStyle = css(k.col(hex('#8a6430')), 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-28, -20); ctx.quadraticCurveTo(0, -26, 28, -20); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = css(k.col(hex('#a87c3a'))); ctx.beginPath(); ctx.arc(0, -80, 7, 0, TAU); ctx.stroke(); ctx.restore();
    },
  };
  P.bird = {
    outline: () => ell(2, -24, 27, 19, 12), eye: null, door: [4, -6, 0.42], top: [0, -44], mouth: [-30, -28], bb: [-38, -48, 78, 48],
    draw(ctx, k) {
      const c = k.col(C.bird), fly = k.v.sky * (k.v.living), wing = fly > 0.3 ? Math.sin(k.t * 9) : 0.2;
      ctx.fillStyle = css(mix(c, [40, 40, 90], 0.3)); ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(44, -36); ctx.lineTo(42, -22); ctx.closePath(); ctx.fill();
      if (fly < 0.4 && k.v.living > 0.5) { ctx.strokeStyle = css(k.col(hex('#d48a3a'))); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(-2, 0); ctx.moveTo(8, -8); ctx.lineTo(8, 0); ctx.stroke(); }
      solid(ctx, q => E(q, 0, -24, 27, 19, 0.05), c, [-28, -44, 56, 40]);
      ctx.fillStyle = css(k.col(hex('#f3e4c8'))); E(ctx, -6, -16, 17, 10, 0.2); ctx.fill();
      ctx.fillStyle = css(k.col(hex('#e8a13f'))); const op = k.v.sound > 0.4 ? 3 + Math.abs(Math.sin(k.t * 8)) * 6 : 0; ctx.beginPath(); ctx.moveTo(-24, -34); ctx.lineTo(-41, -30 - op * 0.4); ctx.lineTo(-25, -27); ctx.closePath(); ctx.fill(); if (op) { ctx.beginPath(); ctx.moveTo(-24, -29); ctx.lineTo(-38, -25 + op * 0.5); ctx.lineTo(-24, -23); ctx.closePath(); ctx.fill(); }
      eyes(ctx, -14, -32, 0, 4.6, k, 1);
      ctx.save(); ctx.translate(6, -28); ctx.scale(1, wing); ctx.fillStyle = css(mix(c, [30, 30, 90], 0.25)); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(4, -34, 26, -30); ctx.quadraticCurveTo(22, -6, 8, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    },
  };
  P.boat = {
    outline: () => [[-74, -34], [-50, -4], [50, -4], [74, -34], [30, -36], [26, -82], [-26, -82], [-30, -36]], eye: [-46, -22, 0, 6], door: [0, -12, 0.75], top: [0, -88], mouth: [-46, -10], bb: [-76, -92, 152, 92],
    draw(ctx, k) {
      const h = k.v.house, bob = k.v.water > 0.5 ? Math.sin(k.t * 1.6) * 0.03 : 0; ctx.save(); ctx.rotate(bob);
      if (h > 0.02) { ctx.save(); ctx.globalAlpha = h; solid(ctx, c => { c.beginPath(); c.rect(-28, -70, 56, 44); }, k.col(C.wall), [-28, -70, 56, 44]); solid(ctx, c => blob(c, [[-38, -66], [-20, -84], [20, -84], [38, -66], [0, -72]]), k.col(hex('#5f8f8a')), [-38, -88, 76, 24]); ctx.restore(); win(ctx, -12, -50, 7, h, k); win(ctx, 12, -50, 7, h, k); }
      solid(ctx, c => { c.beginPath(); c.moveTo(-76, -38); c.quadraticCurveTo(-60, -2, -40, -2); c.lineTo(40, -2); c.quadraticCurveTo(60, -2, 76, -38); c.quadraticCurveTo(0, -24, -76, -38); c.closePath(); }, k.col(C.wood), [-76, -38, 152, 38]);
      ctx.strokeStyle = css(k.col(C.woodD)); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-64, -20); ctx.quadraticCurveTo(0, -8, 64, -20); ctx.stroke(); ctx.restore();
      if (k.v.water > 0.4) { ctx.strokeStyle = 'rgba(190,226,238,.9)'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = -5; i <= 5; i++) ctx.lineTo(i * 15, -2 + Math.sin(i * 1.7 + k.t * 3) * 3); ctx.stroke(); }
    },
  };
  P.snail = {
    outline: () => [[-54, -6], [-40, -24], [-18, -40], [-6, -74], [22, -82], [46, -62], [50, -26], [40, -4]], eye: null, door: [22, -8, 0.62], top: [20, -84], mouth: [-46, -26], bb: [-60, -86, 116, 86],
    draw(ctx, k) {
      const h = k.v.house, body = k.col(hex('#d9b98f')), a = k.v.living;
      solid(ctx, c => blob(c, [[-50, -34], [-56, -18], [-50, -4], [0, 0], [46, 0], [58, -4], [30, -14], [-20, -16], [-34, -36]]), body, [-58, -42, 116, 42]);
      ctx.strokeStyle = css(body); ctx.lineWidth = 5; ctx.lineCap = 'round'; const wg = Math.sin(k.t * 2) * 2; ctx.beginPath(); ctx.moveTo(-46, -30); ctx.lineTo(-54 + wg, -30 - 26 * a); ctx.moveTo(-40, -32); ctx.lineTo(-36 + wg, -32 - 24 * a); ctx.stroke();
      if (a > 0.3) { [[-54 + wg, -58], [-36 + wg, -58]].forEach(([x, y]) => { ctx.fillStyle = '#fffaf0'; E(ctx, x, y, 6, 6); ctx.fill(); ctx.fillStyle = css(C.ink); E(ctx, x - 1.5, y, 3, 3.4); ctx.fill(); }); }
      if (h > 0.02) { ctx.save(); ctx.translate(20, -8); ctx.scale(h, h); solid(ctx, c => E(c, 0, -34, 34, 38), k.col(hex('#c77f63')), [-34, -72, 68, 76]); ctx.strokeStyle = css(k.col(hex('#8c4a3c'))); ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 44; i++) { const q = i / 44 * 13, r = 28 - i * 0.6; ctx.lineTo(Math.cos(q) * r, -36 + Math.sin(q) * r * 1.08); } ctx.stroke(); ctx.restore(); door(ctx, 22, -5, 0.5, h, k); }
    },
  };
  P.fish = {
    outline: () => ell(-4, -28, 36, 21, 12), eye: null, door: [4, -10, 0.42], top: [-2, -50], mouth: [-38, -24], bb: [-46, -54, 98, 54],
    draw(ctx, k) {
      const c = k.col(hex('#e58a5c')), w = Math.sin(k.t * (k.v.living > 0.5 ? 6 : 0)) * 0.22; ctx.save(); ctx.rotate(k.v.water > 0.5 ? Math.sin(k.t * 2) * 0.06 : 0.05);
      ctx.save(); ctx.translate(28, -28); ctx.rotate(w); ctx.fillStyle = css(mix(c, [120, 40, 60], 0.25)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -20, 26, -20); ctx.quadraticCurveTo(18, 0, 26, 18); ctx.quadraticCurveTo(12, 14, 0, 4); ctx.fill(); ctx.restore();
      ctx.fillStyle = css(mix(c, [120, 40, 60], 0.2)); ctx.beginPath(); ctx.moveTo(-14, -46); ctx.quadraticCurveTo(4, -62, 16, -44); ctx.fill();
      solid(ctx, q => E(q, -4, -28, 36, 21), c, [-40, -50, 74, 44]);
      ctx.strokeStyle = css(mix(c, [255, 240, 210], 0.5), 0.9); ctx.lineWidth = 2.4; [[2, -34], [12, -26], [2, -20], [18, -34]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, -1.2, 1.2); ctx.stroke(); });
      eyes(ctx, -24, -32, 0, 5.4, k, 1); ctx.restore();
    },
  };

  // ---- 地形のもの ----
  P.river = {
    outline: () => [[-150, -4], [-132, -12], [-60, -14], [40, -13], [132, -12], [150, -4], [158, 26], [150, 62], [60, 68], [-60, 68], [-150, 62], [-158, 26]], eye: [-40, 14, 60, 12], door: [30, 48, 1], top: [0, -14], mouth: [-40, 38], bb: [-160, -16, 320, 86], big: 1.2,
    draw(ctx, k) {
      const w = k.v.water, up = k.flood || 0;
      ctx.save(); // 川底
      const bed = [[-150, -2], [-60, -8], [60, -8], [150, -2], [166, 40], [170, 80], [-170, 80], [-166, 40]];
      if (k.v.sky < 0.02) solid(ctx, c => blob(c, bed), hex('#8d7a5f'), [-170, -8, 340, 90], { lo: 0.4 });
      const s = Math.max(0.001, w); ctx.translate(0, (1 - w) * 40); ctx.scale(lerp(0.85, 1, up) * lerp(0.4, 1, s), s);
      const top = -4 - up * 12, pts = [[-156, top + 6], [-100, top + Math.sin(k.t * 1.4) * 2], [0, top - 2], [100, top + Math.cos(k.t * 1.3) * 2], [156, top + 6], [170, 40], [160, 82], [0, 86], [-160, 82], [-170, 40]];
      if (w > 0.02) solid(ctx, c => blob(c, pts), k.col(mix(hex('#6fb0c6'), C.river, up)), [-170, -20, 340, 104], {
        lo: 0.34, inner(c) {
          c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = -4 + hash(i) * 84, sp = 26 + up * 44, x = ((hash(i + 50) * 360 + k.t * sp * (0.6 + hash(i + 9))) % 360) - 180, l = 14 + hash(i + 4) * 34; c.strokeStyle = `rgba(236,248,250,${0.2 + hash(i + 7) * 0.4})`; c.lineWidth = 2 + hash(i + 2) * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 4, x + l, y); c.stroke(); }
        },
      });
      ctx.restore();
    },
  };
  P.steps = {
    outline: () => [[-120, 4], [-90, -8], [-60, 2], [-34, -10], [0, 2], [34, -10], [60, 2], [90, -8], [120, 4], [90, 16], [0, 16], [-90, 16]], eye: [0, -2, 22, 6], door: [0, 12, 0.4], top: [0, -12], mouth: [0, 8], bb: [-124, -14, 248, 34],
    draw(ctx, k) {
      const sub = k.sub || 0; ctx.save(); ctx.globalAlpha = 1 - sub * 0.62;
      [-96, -32, 32, 96].forEach((x, i) => { const y = 6 + (i % 2) * 5 + sub * 9; solid(ctx, c => blob(c, [[x - 27, y + 6], [x - 22, y - 9], [x, y - 13], [x + 22, y - 9], [x + 27, y + 6], [x, y + 14]]), k.col(mix(C.pudding, hex('#a9a299'), k.v.stone)), [x - 28, y - 14, 56, 28]); });
      ctx.restore();
    },
  };
  const cliffPts = [[-215, 6], [-206, -70], [-188, -120], [-196, -168], [-170, -204], [-60, -208], [80, -206], [240, -208], [300, -206], [300, 90], [-215, 90]];
  P.cliff = {
    outline: () => [[-212, 0], [-204, -70], [-188, -120], [-194, -168], [-170, -204], [-60, -208], [80, -206], [205, -206], [205, 0]], eye: [-120, -140, 70, 20], door: [-130, 2, 1.7], top: [-60, -208], mouth: [-120, -84], bb: [-216, -212, 520, 310], big: 1.6,
    draw(ctx, k) {
      const st = k.v.stone, up = k.v.sky, pts = cliffPts.map(([x, y]) => [x, up > 0.02 && y > 0 ? y * (1 - up) + 10 * up : y]);
      solid(ctx, c => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }, k.col(mix(C.pudding, C.cliff, st)), [-216, -210, 520, 300], {
        lo: 0.36, inner(c) {
          c.globalAlpha = 0.6; for (let i = 0; i < 9; i++) { const y = -186 + i * 24; c.strokeStyle = css(k.col(mix(C.cliff, i % 2 ? hex('#8a5f56') : hex('#f0d2a2'), 0.45))); c.lineWidth = 6 + hash(i) * 8; c.beginPath(); c.moveTo(-220, y + 6); c.bezierCurveTo(-120, y - 10 + hash(i + 3) * 22, 60, y + 12, 310, y - 2); c.stroke(); }
          c.globalAlpha = 1; c.fillStyle = css(k.col(hex('#97a95c'))); c.beginPath(); c.moveTo(-220, -214); c.lineTo(310, -214); c.lineTo(310, -190); for (let i = 26; i >= 0; i--) c.lineTo(-206 + i * 20, -190 + (i % 2 ? 8 : -2)); c.closePath(); c.fill();
        },
      });
    },
  };
  // 傾いた岩山（終盤）
  const peakPts = [[-150, 0], [-168, -90], [-120, -190], [-90, -290], [-30, -400], [10, -420], [44, -392], [70, -300], [130, -210], [170, -96], [176, 0]];
  P.peak = {
    outline: () => peakPts, eye: [0, -230, 74, 20], door: [0, -4, 2], top: [6, -420], mouth: [0, -170], bb: [-176, -424, 352, 430], big: 2.4,
    draw(ctx, k) {
      const st = k.v.stone, w = (1 - st), wob = Math.sin(k.t * 4) * 9 * w;
      const pts = peakPts.map(([x, y]) => [x * (1 + w * 0.08) - wob * (y / 420), y * (1 - w * 0.16)]);
      solid(ctx, c => { blob(c, pts); }, k.col(mix(C.pudding, hex('#8a8090'), st)), [-176, -424, 352, 430], {
        lo: 0.4, inner(c) {
          c.globalAlpha = 0.8 * st + 0.12; c.fillStyle = css(k.col(mix(hex('#8a8090'), [255, 246, 232], 0.3))); c.beginPath(); c.moveTo(-150, -100); c.lineTo(-90, -290); c.lineTo(-10, -430); c.lineTo(-24, -300); c.lineTo(-70, -200); c.lineTo(-84, -80); c.closePath(); c.fill();
          c.fillStyle = css(k.col(mix(hex('#8a8090'), [50, 40, 80], 0.34))); c.beginPath(); c.moveTo(40, -420); c.lineTo(200, -100); c.lineTo(200, 10); c.lineTo(70, 10); c.lineTo(96, -140); c.lineTo(40, -260); c.closePath(); c.fill();
          c.globalAlpha = 1; c.strokeStyle = css(k.col(hex('#5b5266')), 0.5 * st); c.lineWidth = 4; [[-60, -260, -30, -200, -46, -150], [20, -330, 36, -270, 14, -220], [-20, -110, 10, -80, 0, -30]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.stroke(); });
          c.fillStyle = css(k.col(hex('#f2f0ee')), 0.9 * st); c.beginPath(); c.moveTo(-60, -350); c.lineTo(-30, -372); c.lineTo(-10, -350); c.lineTo(14, -378); c.lineTo(34, -352); c.lineTo(60, -366); c.lineTo(30, -440); c.lineTo(-20, -440); c.closePath(); c.fill();
        },
      });
    },
  };

  // ---- 人 ----
  const PEOPLE = {
    me: { robe: '#d8574a', trim: '#f4d9a0', hat: 'hood', skin: '#f3cfae', hair: '#5b3d38' },
    kid: { robe: '#e8b23e', trim: '#fff1c8', hat: 'leaf', skin: '#e9bd94', hair: '#3f3033' },
    girl: { robe: '#6fa6a0', trim: '#f4e4c0', hat: 'braids', skin: '#f3cfae', hair: '#8a5a3a' },
    granny: { robe: '#8a6fa3', trim: '#e6d6ea', hat: 'bun', skin: '#ecc7a8', hair: '#e9e4de' },
    farmer: { robe: '#7f955a', trim: '#e7dba8', hat: 'straw', skin: '#d9a77e', hair: '#4b3a34' },
    baker: { robe: '#efe6d4', trim: '#c96f56', hat: 'puff', skin: '#f0c6a2', hair: '#7a4b34' },
    gardener: { robe: '#5e8f6a', trim: '#f2d2c0', hat: 'scarf', skin: '#e9bd94', hair: '#5b3d38' },
    ringer: { robe: '#4f6590', trim: '#e9c86c', hat: 'cap', skin: '#ecc7a8', hair: '#d8d2c8' },
  };
  Object.keys(PEOPLE).forEach(id => {
    const Q = PEOPLE[id], s = id === 'kid' ? 0.84 : id === 'granny' ? 0.9 : id === 'girl' ? 0.94 : 1;
    const sc = p => p.map(([x, y]) => [x * s, y * s]);
    P[id] = {
      person: true, outline: () => sc([[-24, 0], [-19, -30], [-18, -52], [-14, -70], [0, -78], [14, -70], [18, -52], [19, -30], [24, 0]]), eye: null, door: [2 * s, 0, 0.42 * s], top: [0, -78 * s], mouth: [-3 * s, -46 * s], bb: [-26 * s, -84 * s, 52 * s, 84 * s],
      draw(ctx, k) {
        ctx.save(); ctx.scale(s, s);
        const v = k.v, slp = 1 - v.living, wk = k.walk ? Math.sin(k.t * 13) : 0, col = k.col;
        const robe = col(hex(Q.robe)), trim = col(hex(Q.trim)), skin = col(hex(Q.skin)), hair = col(hex(Q.hair));
        ctx.fillStyle = css(col(C.dark)); E(ctx, -7 + wk * 5, -2, 7, 4.5); ctx.fill(); E(ctx, 8 - wk * 5, -2, 7, 4.5); ctx.fill();
        ctx.rotate(wk * 0.05 + (k.lean || 0));
        const br = Math.sin(k.t * 2.1) * 0.6;
        solid(ctx, c => blob(c, [[-23, -4], [-17, -26], [-12, -45 + br], [0, -50 + br], [12, -45 + br], [17, -26], [23, -4], [0, 0]]), robe, [-24, -50, 48, 50]);
        ctx.strokeStyle = css(trim); ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-21, -7); ctx.quadraticCurveTo(0, -1, 21, -7); ctx.stroke();
        // 腕
        const arm = k.arms || 0; ctx.strokeStyle = css(mix(robe, [40, 30, 60], 0.14)); ctx.lineWidth = 8.5;
        [[-1, 0], [1, 1]].forEach(([sd]) => { const ax = sd * (15 + arm * 7), ay = -24 - arm * 34 + (arm > 0.3 ? Math.sin(k.t * 11 + sd) * 3 : 0); ctx.beginPath(); ctx.moveTo(sd * 11, -38); ctx.quadraticCurveTo(sd * 18, -32 - arm * 8, ax, ay); ctx.stroke(); ctx.fillStyle = css(skin); E(ctx, ax, ay, 4.4, 4.4); ctx.fill(); });
        // 頭
        ctx.save(); ctx.translate(0, -58 + slp * 3 + br); ctx.rotate(slp * 0.3 + (k.tilt || 0));
        if (Q.hat === 'hood') solid(ctx, c => blob(c, [[-17, 10], [-19, -6], [-8, -20], [8, -27], [20, -30], [17, -12], [18, 8], [0, 15]]), robe, [-20, -30, 40, 46]);
        else { ctx.fillStyle = css(hair); E(ctx, 1, -3, 17, 17); ctx.fill(); }
        solid(ctx, c => E(c, -1, 1, 13.6, 13), skin, [-15, -12, 28, 26], { lo: 0.1, grain: 0.08 });
        if (Q.hat !== 'hood') { ctx.fillStyle = css(hair); ctx.beginPath(); ctx.arc(0, -3, 15.5, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(4, -5, -15, -3); ctx.fill(); }
        else { ctx.fillStyle = css(hair); ctx.beginPath(); ctx.moveTo(-13, -3); ctx.quadraticCurveTo(-2, -16, 12, -4); ctx.quadraticCurveTo(0, -7, -13, -3); ctx.fill(); }
        ctx.fillStyle = 'rgba(226,110,96,.4)'; E(ctx, -9, 5, 3.4, 2.3); ctx.fill(); E(ctx, 8, 5, 3.4, 2.3); ctx.fill();
        eyes(ctx, -1 + (k.look || 0) * 2, 0, 9, 2.7, k, 0);
        ctx.strokeStyle = css(C.ink); ctx.lineWidth = 1.7; ctx.fillStyle = css(hex('#8c3f3a')); ctx.beginPath();
        if (k.talk > 0.05) { E(ctx, -1, 7.4, 3, 1.2 + k.talk * 3.4); ctx.fill(); } else if (k.mood === 'sad') { ctx.arc(-1, 9.5, 3, 3.6, 5.8); ctx.stroke(); } else if (k.mood === 'o') { E(ctx, -1, 7.6, 2.4, 3); ctx.fill(); } else { ctx.arc(-1, 5, 3.4, 0.4, 2.7); ctx.stroke(); }
        if (Q.hat === 'leaf') { ctx.fillStyle = css(col(C.leaf)); E(ctx, 4, -19, 10, 5, -0.7); ctx.fill(); ctx.strokeStyle = css(col(C.leafD)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1, -13); ctx.lineTo(8, -23); ctx.stroke(); }
        if (Q.hat === 'braids') { ctx.fillStyle = css(hair);[[-16, 8], [-17, 16], [16, 8], [17, 16]].forEach(([x, y]) => { E(ctx, x, y, 4.6, 5.2); ctx.fill(); }); ctx.fillStyle = css(trim); E(ctx, -17, 21, 3, 2.4); ctx.fill(); E(ctx, 17, 21, 3, 2.4); ctx.fill(); }
        if (Q.hat === 'bun') { solid(ctx, c => E(c, 2, -21, 8, 7), hair, [-6, -28, 16, 14], { grain: 0.05 }); }
        if (Q.hat === 'straw') { solid(ctx, c => blob(c, [[-28, -9], [-10, -15], [-6, -26], [8, -26], [12, -15], [28, -9], [0, -4]]), col(C.straw), [-28, -27, 56, 24]); ctx.strokeStyle = css(col(hex('#b0563f'))); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -14); ctx.quadraticCurveTo(1, -11, 12, -14); ctx.stroke(); }
        if (Q.hat === 'puff') { ctx.fillStyle = css(col(hex('#fffaf0')));[[-8, -20, 9], [3, -24, 11], [12, -18, 8], [2, -16, 11]].forEach(q => { E(ctx, q[0], q[1], q[2], q[2] * 0.85); ctx.fill(); }); ctx.fillStyle = css(trim); ctx.fillRect(-13, -14, 27, 4); }
        if (Q.hat === 'scarf') { ctx.fillStyle = css(trim); ctx.beginPath(); ctx.moveTo(-17, -4); ctx.quadraticCurveTo(0, -30, 18, -4); ctx.quadraticCurveTo(0, -14, -17, -4); ctx.fill(); E(ctx, 18, -3, 5, 3.6, 0.6); ctx.fill(); }
        if (Q.hat === 'cap') { solid(ctx, c => blob(c, [[-17, -7], [-14, -20], [2, -24], [15, -19], [17, -7], [0, -10]]), robe, [-17, -24, 34, 18]); ctx.fillStyle = css(trim); E(ctx, 1, -24, 3.4, 3.4); ctx.fill(); ctx.fillStyle = css(hair); ctx.beginPath(); ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-1, 24, 8, 8); ctx.quadraticCurveTo(-1, 13, -9, 8); ctx.fill(); }
        ctx.restore();
        if (id === 'me') horn(ctx, k.horn || 0);
        if (id === 'farmer') { ctx.strokeStyle = css(C.woodD); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(24, -2); ctx.lineTo(21, -66); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#8d8f98'; ctx.beginPath(); ctx.moveTo(12, -68); ctx.lineTo(28, -65); ctx.stroke(); }
        ctx.restore();
      },
    };
  });
  function horn(ctx, up) {
    ctx.save(); ctx.translate(lerp(21, -8, up), lerp(-15, -50, up)); ctx.rotate(lerp(0.15, -0.45, up)); ctx.scale(1.05, 1.05);
    solid(ctx, c => { c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(-10, -1, -18, -14); c.lineTo(-27, -7); c.quadraticCurveTo(-14, 9, 5, 2); c.closePath(); }, hex('#d9a441'), [-27, -14, 32, 22], { hi: 0.5 });
    ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.ellipse(-22.5, -10.5, 6.6, 3.4, -0.68, 0, TAU); ctx.fill(); ctx.restore();
  }

  P.giant = { person: false, bb: [-220, -330, 440, 330], top: [0, -330], mouth: [0, -100], outline: () => [], door: [0, 0, 1], draw() { } };

  // ---- 共通の部品 ----
  function eyes(ctx, x, y, gap, r, k, white) {
    const slp = 1 - k.v.living, bl = k.blink || 0, open = clamp((1 - slp * 1.05) * (1 - bl), 0, 1), lx = (k.look || 0) * r * 0.3;
    (gap ? [-gap / 2, gap / 2] : [0]).forEach(d => {
      if (open < 0.2) { ctx.strokeStyle = white ? '#fff7e8' : css(C.ink); ctx.lineWidth = Math.max(1.6, r * 0.42); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x + d, y - r * 0.4, r * 0.85, 0.5, 2.64); ctx.stroke(); return; }
      if (white) { ctx.fillStyle = '#fffaf0'; E(ctx, x + d, y, r, r * 1.08 * open); ctx.fill(); ctx.fillStyle = css(C.ink); E(ctx, x + d - r * 0.18 + lx, y + r * 0.1, r * 0.55, r * 0.68 * open); ctx.fill(); ctx.fillStyle = '#fff'; E(ctx, x + d - r * 0.34 + lx, y - r * 0.2, r * 0.18, r * 0.2 * open); ctx.fill(); }
      else { ctx.fillStyle = css(C.ink); E(ctx, x + d, y, r * 0.82, r * 1.12 * open); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; E(ctx, x + d - r * 0.25, y - r * 0.4, r * 0.26, r * 0.3 * open); ctx.fill(); }
    });
  }
  function door(ctx, x, y, s, a, k) {
    if (a < 0.02) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); ctx.globalAlpha *= a;
    ctx.fillStyle = css(k.col ? mix(C.woodD, [40, 24, 20], 0.35) : C.woodD); ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -30); ctx.arc(0, -30, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = css(hex('#b4713f')); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-14, -30); ctx.arc(0, -30, 14, Math.PI, 0); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,30,.6)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-5, -42); ctx.moveTo(5, 0); ctx.lineTo(5, -42); ctx.stroke();
    ctx.fillStyle = '#f0c860'; E(ctx, 9, -18, 2.4, 2.4); ctx.fill(); ctx.restore();
  }
  function win(ctx, x, y, r, a, k) {
    if (a < 0.02) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = css(C.woodD); E(ctx, x, y, r + 2.4, r + 2.4); ctx.fill(); ctx.fillStyle = '#ffe3a0'; E(ctx, x, y, r, r); ctx.fill();
    ctx.strokeStyle = css(C.woodD); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); ctx.restore();
  }
  function smoke(ctx, x, y, t, a) {
    ctx.save(); for (let i = 0; i < 3; i++) { const p = (t * 0.32 + i / 3) % 1; ctx.fillStyle = `rgba(255,252,244,${0.6 * (1 - p) * a})`; E(ctx, x + Math.sin(p * 6 + i) * 5, y - p * 36, 3.5 + p * 8, 3 + p * 7); ctx.fill(); } ctx.restore();
  }
  function note(ctx, x, y, s, a, c, two) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    E(ctx, 0, 0, 5, 3.8, -0.4); ctx.fill(); ctx.beginPath(); ctx.moveTo(4.4, -1); ctx.lineTo(4.4, -20); if (two) { ctx.lineTo(17, -23); ctx.lineTo(17, -4); } else ctx.quadraticCurveTo(12, -16, 11, -9); ctx.stroke(); if (two) { E(ctx, 12.6, -3, 5, 3.8, -0.4); ctx.fill(); }
    ctx.restore();
  }
  function resample(pts, step) {
    const out = []; let acc = 0; const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = acc; while (d < L) { out.push([lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L), Math.atan2(b[1] - a[1], b[0] - a[0])]); d += step; } acc = d - L; }
    return out;
  }
  const cache = {};
  function edge(sp, step) { const key = sp + step; return cache[key] || (cache[key] = resample(P[sp].outline(), step)); }

  /* ---- 一つのものを、いまの性質で描く ----
     v：性質の強さ（0〜1）、o：向き・瞬き・地面までの距離など */
  const NAT = {};
  function natOf(sp) { if (!NAT[sp]) { NAT[sp] = {}; root.World.ATTRS.forEach(k => (NAT[sp][k] = (' ' + root.World.SPECIES[sp].a + ' ').indexOf(' ' + k + ' ') >= 0)); } return NAT[sp]; }

  function draw(ctx, sp, v, t, o) {
    o = o || {};
    const p = P[sp], nat = natOf(sp), big = p.big || 1, B = p.bb;
    const ex = k => nat[k] ? 0 : clamp(v[k], 0, 1.2);
    const k = Object.assign({ v, t, col: c => tint(v, nat, c) }, o);
    const liv = ex('living'), fl = ex('fluffy'), st = ex('stone'), wa = ex('water'), pl = ex('plant'), ho = ex('house'), li = clamp(v.light, 0, 1.2), so = clamp(v.sound, 0, 1) * (nat.living && v.living < 0.5 ? 0 : 1), fk = p.person ? 0.66 : 1;
    ctx.save();
    const cx = B[0] + B[2] / 2, cy = B[1] + B[3] / 2;
    if (li > 0.02 && !o.noGlow) {
      const R = Math.max(B[2], Math.min(B[3], 240)) * 0.95 + 20; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, R), pu = 0.36 + Math.sin(t * 2.2) * 0.04;
      g.addColorStop(0, `rgba(255,214,120,${pu * li})`); g.addColorStop(0.5, `rgba(255,190,90,${pu * 0.4 * li})`); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; E(ctx, cx, cy, R, R); ctx.fill(); ctx.restore();
    }
    const act = o.still ? 0 : 1;
    if (liv > 0.02) { // 命をもらったものは、足をはやして弾む
      const ph = Math.sin(t * 6 + (o.seed || 0)); const lift = 15 * Math.min(1, big) * liv;
      ctx.save(); ctx.strokeStyle = css(k.col(hex('#7a5648'))); ctx.lineWidth = 7 * big; ctx.lineCap = 'round';
      [-1, 1].forEach(s => { const fx = cx + s * B[2] * 0.17, up = Math.max(0, s * ph) * 9 * act; const base = Math.min(0, B[1] + B[3]); ctx.beginPath(); ctx.moveTo(fx, base - lift - 4); ctx.lineTo(fx + s * 2, base - up - 3 * big); ctx.lineTo(fx - 7 * big + s * 2, base - up - 2 * big); ctx.stroke(); });
      ctx.restore(); ctx.translate(0, -lift - Math.abs(ph) * 3 * act); ctx.rotate(ph * 0.025 * act);
    }
    if (so > 0.3 && !p.person && sp !== 'bell' && !P[sp].big) { const b = 1 + Math.sin(t * 7.33) * 0.035 * so; ctx.scale(2 - b, b); }
    if (st > 0.5 || (nat.living && v.living < 0.5)) k.walk = false;
    if (fl > 0.02) {
      const step = 17 * big, col = mix(k.col(o.tone || [236, 220, 206]), [255, 250, 240], 0.72);
      edge(sp, step).forEach((q, i) => { const r = (13 + hash(i) * 5) * big * fl * fk; ctx.fillStyle = css(mix(col, [150, 130, 160], q[1] > cy ? 0.24 : 0.08)); E(ctx, q[0] + Math.sin(t * 1.5 + i) * 0.8, q[1], r, r * 0.92); ctx.fill(); });
    }
    p.draw(ctx, k);
    // 重ね描き（形の内側）
    if (fl > 0.02 || st > 0.02 || wa > 0.02 || pl > 0.02) {
      ctx.save(); blob(ctx, p.outline()); ctx.clip();
      if (st > 0.02) {
        ctx.strokeStyle = `rgba(66,60,78,${0.55 * st})`; ctx.lineWidth = 2.2 * big; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) { let x = B[0] + hash(i + 11) * B[2], y = B[1] + hash(i + 31) * B[3]; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (hash(i * 7 + j) - 0.5) * 34 * big; y += (6 + hash(i * 5 + j) * 14) * big; ctx.lineTo(x, y); } ctx.stroke(); }
        for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? `rgba(255,255,255,${0.32 * st})` : `rgba(50,46,66,${0.3 * st})`; E(ctx, B[0] + hash(i + 3) * B[2], B[1] + hash(i + 77) * B[3], 2 * big, 1.6 * big); ctx.fill(); }
      }
      if (wa > 0.02) { const g = ctx.createLinearGradient(0, B[1], 0, B[1] + B[3]); g.addColorStop(0, 'rgba(120,190,220,0)'); g.addColorStop(1, `rgba(70,140,190,${0.5 * wa})`); ctx.fillStyle = g; ctx.fillRect(B[0], B[1], B[2], B[3]); ctx.fillStyle = `rgba(255,255,255,${0.5 * wa})`; E(ctx, B[0] + B[2] * 0.3, B[1] + B[3] * 0.3, 4 * big, 10 * big, 0.4); ctx.fill(); }
      ctx.restore();
    }
    if (fl > 0.02) {
      const step = 26 * big, col = mix(k.col(o.tone || [236, 220, 206]), [255, 250, 240], 0.78);
      if (sp === 'river') for (let i = 0; i < 46; i++) { const x = B[0] + 14 + ((i * 0.618) % 1) * (B[2] - 28), y = B[1] + 6 + (i / 46) * (B[3] - 8), r = (17 + hash(i) * 9) * fl; ctx.fillStyle = css(mix(col, [168, 196, 220], 0.12 + hash(i + 9) * 0.2)); E(ctx, x, y + Math.sin(t * 1.4 + i) * 1.5, r * 1.25, r * 0.8); ctx.fill(); }
      edge(sp, step).forEach((q, i) => { const r = (10 + hash(i + 5) * 5) * big * fl * fk; ctx.fillStyle = css(col, 0.96); E(ctx, lerp(q[0], cx, 0.12), lerp(q[1], cy, 0.12), r, r * 0.9); ctx.fill(); });
      ctx.strokeStyle = `rgba(190,165,160,${0.7 * fl})`; ctx.lineWidth = 2 * big; edge(sp, step * 2).forEach((q, i) => { ctx.beginPath(); ctx.arc(lerp(q[0], cx, 0.14), lerp(q[1], cy, 0.14), 5 * big, i, i + 2.8); ctx.stroke(); });
    }
    if (ho > 0.02) {
      const [dx, dy, ds] = p.door; door(ctx, dx, dy, ds, ho, k); const [tx, ty] = p.top;
      const hs = Math.max(0.55, Math.min(1.5, ds)); if (p.person) { ctx.save(); ctx.translate(tx, ty + 12); ctx.scale(ho, ho); solid(ctx, c => { c.beginPath(); c.moveTo(-34, 15); c.lineTo(-3, -19); c.lineTo(3, -19); c.lineTo(34, 15); c.quadraticCurveTo(0, 8, -34, 15); }, C.roof, [-34, -19, 68, 36]); ctx.restore(); } ctx.save(); ctx.translate(tx + 12 * hs, ty + 6); ctx.scale(ho * hs, ho * hs); solid(ctx, c => { c.beginPath(); c.rect(-6, -22, 12, 26); }, C.roof, [-6, -22, 12, 26]); ctx.fillStyle = css(mix(C.roof, [60, 30, 40], 0.4)); ctx.fillRect(-8, -25, 16, 5); ctx.restore(); smoke(ctx, tx + 12 * hs, ty - 22 * hs, t, ho);
      if (ds > 0.5) win(ctx, dx + 34 * ds, dy - 40 * ds, 7 * ds, ho, k);
    }
    if (pl > 0.02) {
      const q = edge(sp, 15 * big).filter(e => e[1] < cy + B[3] * 0.22);
      q.forEach((e, i) => { const a = Math.atan2(e[1] - cy, e[0] - cx) + Math.sin(t * 1.4 + i) * 0.08, L = (10 + hash(i) * 10) * big * pl; ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(a); ctx.fillStyle = css(mix(C.leaf, i % 3 ? C.leafD : [176, 196, 96], hash(i + 2) * 0.6)); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(L * 0.5, -6 * big * pl, L, 0); ctx.quadraticCurveTo(L * 0.5, 6 * big * pl, -3, 0); ctx.fill(); ctx.restore();
        if (i % 4 === 1) { ctx.fillStyle = i % 8 === 1 ? '#f3a0ae' : '#fff2c0'; for (let j = 0; j < 5; j++) { E(ctx, e[0] + Math.cos(j * 1.257) * 4 * big * pl, e[1] - 3 * big + Math.sin(j * 1.257) * 4 * big * pl, 3 * big * pl, 3 * big * pl); ctx.fill(); } ctx.fillStyle = '#e8a33c'; E(ctx, e[0], e[1] - 3 * big, 2.2 * big * pl, 2.2 * big * pl); ctx.fill(); } });
    }
    if (p.eye && (liv > 0.02)) { ctx.save(); ctx.globalAlpha = clamp(liv * 1.4, 0, 1); eyes(ctx, p.eye[0], p.eye[1], p.eye[2], p.eye[3] * Math.min(1, 0.3 + liv), k, 1); ctx.restore(); }
    if (so > 0.05) {
      if (p.eye && !nat.sound && sp !== 'bell') { ctx.fillStyle = '#7b3436'; const m = 3 + Math.abs(Math.sin(t * 7.33)) * 7; E(ctx, p.mouth[0], p.mouth[1], 6 * big, m * big * so); ctx.fill(); ctx.fillStyle = '#e88a86'; E(ctx, p.mouth[0], p.mouth[1] + m * big * 0.5, 3.6 * big, m * big * 0.36 * so); ctx.fill(); }
      const mf = sp === 'bell' && (v.fluffy > 0.5 || v.stone < 0.5); // 鐘は、かたくないと くぐもる
      if (!o.noFx) for (let i = 0; i < 3; i++) { const q = (t * 0.42 + i / 3) % 1; note(ctx, p.mouth[0] + (i - 1) * 20 * big + Math.sin(q * 5 + i) * 10, p.top[1] - 2 - q * (mf ? -26 : 46) + (mf ? 74 : 0), 0.9 * Math.sqrt(big) * (mf ? 0.7 : 1), Math.sin(q * Math.PI) * so, mf ? '#8b8496' : ['#fff6d8', '#ffd98a', '#ffe9f0'][i], i === 1); }
    }
    if (v.living < 0.5 && nat.living && !o.noFx) { for (let i = 0; i < 2; i++) { const q = (t * 0.3 + i / 2) % 1, s = 5 + q * 7, x = p.mouth[0] + 14 + q * 18, y = p.top[1] - q * 24 + 6; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI) * 0.95})`; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x + s / 2, y - s / 2); ctx.lineTo(x - s / 2, y + s / 2); ctx.lineTo(x + s / 2, y + s / 2); ctx.stroke(); } }
    if (wa > 0.05 && !o.noFx) {
      const gd = o.ground || 0, n = Math.round((gd > 40 ? 16 : 6) * Math.sqrt(big) * (gd > 40 ? Math.max(1, B[2] / 90) : 1)); ctx.strokeStyle = `rgba(150,208,232,${0.85 * wa})`; ctx.lineCap = 'round';
      const y0 = B[1] + B[3] - 6;
      for (let i = 0; i < n; i++) { const q = (t * (gd > 40 ? 1.3 : 0.8) + hash(i)) % 1, x = B[0] + (0.12 + hash(i + 20) * 0.76) * B[2]; if (gd > 40) { ctx.lineWidth = 2.4; const y = y0 + q * gd; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 1, y + 15); ctx.stroke(); } else { ctx.fillStyle = `rgba(130,196,226,${0.9 * wa * (1 - q * 0.6)})`; const y = lerp(cy, y0 + 6, q * q); E(ctx, x, y, 3 * Math.sqrt(big), 4.4 * Math.sqrt(big)); ctx.fill(); } }
      if (gd < 40 && !p.big) { ctx.fillStyle = `rgba(120,186,216,${0.4 * wa})`; E(ctx, cx, 2, B[2] * 0.62, 7); ctx.fill(); }
    }
    if (v.mine > 0.02) { // イオ：持ち主の色のリボン
      const [tx, ty] = p.top; ctx.save(); ctx.translate(tx - 6, ty + 10); ctx.scale(v.mine, v.mine); ctx.fillStyle = o.mineCol || '#d8574a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -14, -17, 0); ctx.quadraticCurveTo(-16, 12, 0, 0); ctx.quadraticCurveTo(16, -14, 17, 0); ctx.quadraticCurveTo(16, 12, 0, 0); ctx.fill(); ctx.fillStyle = '#fff1c8'; E(ctx, 0, 0, 3.4, 3.8); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  const SCALE = { '-3': 0.3, '-2': 0.4, '-1': 0.56, '0': 1, '1': 1.6, '2': 2.25 };
  const scaleOf = e => SCALE[clamp(e.size - e.base, -3, 2)];
  // 状態スナップショット（スケッチ・願いごとの絵用）
  function visOf(s) { const v = { mine: s.mine ? 1 : 0 }; root.World.ATTRS.forEach(k => (v[k] = s.a[k] ? 1 : 0)); return v; }
  function thumb(ctx, s, x, y, w, h, t, o) {
    const p = P[s.sp] || null, v = visOf(s);
    if (s.sp === 'giant') { root.Giant.thumb(ctx, s, x, y, w, h, t || 0); return; }
    const B = p.bb, k = scaleOf(s), fit = Math.min(w / Math.max(B[2] + 30, 110), h / Math.max(B[3] + 34, 104)), sc = fit * (k > 1 ? 1.12 : k < 1 ? 0.55 : 0.84);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (v.sky > 0.5) { ctx.fillStyle = 'rgba(150,190,220,.5)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,255,255,.6)'; E(ctx, x + w * 0.22, y + h * 0.82, w * 0.2, 4); ctx.fill(); E(ctx, x + w * 0.8, y + h * 0.7, w * 0.16, 3); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(150,166,104,.45)'; ctx.fillRect(x, y + h * 0.84, w, h * 0.16); }
    if (v.light > 0.5) { ctx.fillStyle = 'rgba(70,60,110,.4)'; ctx.fillRect(x, y, w, h); }
    ctx.translate(x + w / 2 - (B[0] + B[2] / 2) * sc, y + h * (v.sky > 0.5 ? 0.66 : 0.9) + (B[3] > 0 && B[1] + B[3] > 4 ? -(B[1] + B[3]) * sc : 0)); ctx.scale(sc, sc);
    draw(ctx, s.sp, v, t || 1.3, Object.assign({ ground: v.sky > 0.5 ? 60 : 0, flood: 1 }, o || {}));
    ctx.restore();
  }

  root.Art = { TAU, hex, mix, css, lum, clamp, lerp, rng, hash, grain, grainPat, blob, ell, E, solid, tint, P, draw, thumb, visOf, scaleOf, eyes, note, door, win, smoke, C, edge };
})(window);
