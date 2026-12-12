// 衣装の共通部品：胴体・襟・襞襟・毛皮・鎖・ボタン・文様・背景
// 胴体まわりは絶対座標（viewBox 200×250）。
'use strict';
const U = require('./util');
const { n, clamp, lerp, mix, lighten, shade, INK, INK2, curve, poly, taper, el, path, line } = U;

// 胴体の基準点
function anchors(ctx) {
  const { g, G, S, hx, hy, rng } = ctx;
  const sx = G.dd(G.chinY) * 0.45 * G.sinY;
  const bx = hx + S * sx;
  const ny = hy + S * (g.chinY + 15);
  const nwA = g.neckW * S;
  const shW = (g.female ? 63 : g.child ? 55 : 76 + rng.range(-3, 5)) + (g.fat || 0) * 5;
  const shY = ny + (g.female ? 15 : g.child ? 14 : 11);
  return { bx, ny, nwA, shW, shY, turn: G.sinY, chinA: hy + S * g.chinY, jawA: hy + S * g.jy };
}

// 胴体の輪郭。neck: 首まわりの点列（左→右）。なければ首の付け根を通る浅い曲線。
function torso(ctx, o = {}) {
  const B = ctx.B;
  const shW = o.shW || B.shW;
  const sy = B.shY + (o.dy || 0);
  const gap = o.gap !== undefined ? o.gap : 2.5;
  const t = B.turn;
  const lx = B.bx - shW * (1 - t * 0.15), rx = B.bx + shW * (1 + t * 0.15);
  const nw = B.nwA + gap;
  const neck = o.neck || [[B.bx - nw, B.ny - 7], [B.bx, B.ny + 3], [B.bx + nw, B.ny - 7]];
  const left = [[-14, 252], [-14, sy + 44], [lx - 8, sy + 16], [lx + 7, sy + 1], [B.bx - nw - 14, B.ny + 1], neck[0]];
  const right = [neck[neck.length - 1], [B.bx + nw + 14, B.ny + 1], [rx - 7, sy + 1], [rx + 8, sy + 16], [214, sy + 44], [214, 252]];
  const pts = left.concat(neck.slice(1, -1), right);
  return { d: curve(pts, false, 0.8) + 'Z', lx, rx, sy, pts };
}

// 布の塗り：本体＋右側の影＋頭の落とす影
function cloth(ctx, d, color, o = {}) {
  const { doc } = ctx;
  let s = path(d, o.fill || doc.fab(color, o.k || 1), { stroke: INK, 'stroke-width': o.sw || 0.8 });
  if (o.pattern) s += path(d, o.pattern, { opacity: o.patOp || 0.7 });
  s += path(d, doc.lin([[0, '#1a0f08', 0], [0.55, '#1a0f08', 0], [1, '#1a0f08', 0.32]], 0, 0, 1, 0.1));
  return s;
}
// 頭の下に落ちる影（胸元）
function headShadow(ctx, op = 0.35) {
  const B = ctx.B;
  return el('ellipse', { cx: B.bx + 4, cy: B.ny + 8, rx: B.nwA + 18, ry: 12, fill: ctx.doc.blob('#1a0f08'), opacity: op });
}
// ひだの線（影と光）
function folds(ctx, list, c) {
  let s = '';
  for (const f of list) {
    s += line(curve(f.pts), shade(c, 0.55), f.w || 1.6, { opacity: f.op || 0.35 });
    if (f.hl) s += line(curve(f.pts.map((q) => [q[0] - 1.6, q[1]])), lighten(c, 0.4), 0.8, { opacity: 0.25 });
  }
  return s;
}
// 簡単なひだを自動で作る
function autoFolds(ctx, c, k = 4, area) {
  const { rng, B } = ctx;
  const list = [];
  const x0 = area ? area[0] : 8, x1 = area ? area[1] : 192, y0 = area ? area[2] : B.shY + 18;
  for (let i = 0; i < k; i++) {
    const x = lerp(x0, x1, (i + 0.5 + rng.range(-0.3, 0.3)) / k);
    const side = x < B.bx ? -1 : 1;
    list.push({ pts: [[x, y0 + rng.range(0, 14)], [x + side * rng.range(1, 5), y0 + 30], [x + side * rng.range(2, 9), 252]], op: rng.range(0.18, 0.35), w: rng.range(1.2, 2.4), hl: rng.chance(0.6) });
  }
  return folds(ctx, list, c);
}

// 東アジアの交差する襟（着る人の左身頃が上：見る人には「y」の形）。layers は内側→外側 [{color, w}]。
// 返り値 {back, front, X, top, und}
function crossCollar(ctx, layers, o = {}) {
  const { B, doc } = ctx;
  const sk = ctx.skinC;
  const X = [B.bx + (o.dx || 0) + B.turn * 6 - 2, B.ny + (o.depth || 28)];
  const nIn = B.nwA * (o.open || 0.55);
  const T0 = [B.bx + nIn, B.ny - 11], U0 = [B.bx - nIn, B.ny - 11];
  // 上前の縁：T0 → X → 下へ
  const dT = [X[0] - T0[0], X[1] - T0[1]], lT = Math.hypot(dT[0], dT[1]);
  const uT = [dT[0] / lT, dT[1] / lT];
  const T1 = [X[0] + uT[0] * (252 - X[1]) / uT[1], 252];
  const nT = [-uT[1], uT[0]]; // 右下向き（身頃の側）
  if (nT[0] < 0) { nT[0] *= -1; nT[1] *= -1; }
  const dU = [X[0] - U0[0], X[1] - U0[1]], lU = Math.hypot(dU[0], dU[1]);
  const uU = [dU[0] / lU, dU[1] / lU];
  const nU = [uU[1], -uU[0]];
  if (nU[0] > 0) { nU[0] *= -1; nU[1] *= -1; }
  const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  let front = '', back = '';
  // 首の後ろに回る襟
  let tot = 0; for (const L of layers) tot += L.w;
  const outerC = layers[layers.length - 1].color;
  back += line(curve([[U0[0] - tot * 0.7, U0[1] + 3], [B.bx, B.ny - 17], [T0[0] + tot * 0.7, T0[1] + 3]]), shade(outerC, 0.3), tot + 1.5, { 'stroke-linecap': 'butt' });
  // V の内側（肌）
  front += path(poly([add(U0, uU, -2), add(T0, uT, -2), X], true), doc.lin([[0, shade(sk.base, 0.35)], [1, sk.mid]], 0, 0, 0, 1));
  // 下前の襟（交点の少し先まで）
  let off = 0;
  const und = [], top = [];
  for (let i = 0; i < layers.length; i++) {
    const L = layers[i];
    const a0 = add(add(U0, uU, -3), nU, off), a1 = add(add(X, uU, 6), nU, off);
    const b0 = add(a0, nU, L.w), b1 = add(a1, nU, L.w);
    und.push({ a0, a1, b0, b1, L });
    const c0 = add(add(T0, uT, -3), nT, off), c1 = add(T1, nT, off);
    top.push({ c0, c1, d0: add(c0, nT, L.w), d1: add(c1, nT, L.w), L });
    off += L.w;
  }
  const band = (p0, p1, q1, q0, c) => path(poly([p0, p1, q1, q0], true), doc.lin([[0, lighten(c, 0.12)], [1, shade(c, 0.22)]], 0, 0, 1, 0.3), { stroke: shade(c, 0.55), 'stroke-width': 0.5 });
  for (let i = und.length - 1; i >= 0; i--) { const u = und[i]; front += band(u.a0, u.a1, u.b1, u.b0, u.L.color); }
  for (let i = top.length - 1; i >= 0; i--) { const t = top[i]; front += band(t.c0, t.c1, t.d1, t.d0, t.L.color); }
  // 縁の影
  const last = top[top.length - 1];
  front += line(poly([last.d0, last.d1]), '#1a0f08', 1.4, { opacity: 0.25 });
  front += line(poly([top[0].c0, top[0].c1]), '#1a0f08', 0.8, { opacity: 0.35 });
  return { back, front, X, top, und, uT, nT };
}

// 丸い襟（盤領）：首を囲む帯。返り値は首まわりの点列と描画
function roundNeck(ctx, color, o = {}) {
  const { B, doc } = ctx;
  const w = o.w || 3.2;
  const nw = B.nwA + 2;
  const y = B.ny - (o.up || 8);
  const neck = [[B.bx - nw - 1, y - 6], [B.bx - nw * 0.6, y + 4], [B.bx, y + 7], [B.bx + nw * 0.6, y + 4], [B.bx + nw + 1, y - 6]];
  const band = curve(neck, false, 0.9);
  const s = line(band, shade(color, 0.3), w + 1.4, { 'stroke-linecap': 'butt' }) + line(band, color, w, { 'stroke-linecap': 'butt', opacity: 0.9 }) +
    line(curve(neck.map((q) => [q[0], q[1] + w * 0.5 + 0.4])), INK, 0.5, { opacity: 0.6 });
  // 内側の白い襟
  const inner = o.inner ? path(poly([[B.bx - 4, y + 5], [B.bx, y + 12], [B.bx + 4, y + 5], [B.bx + 1, y + 6]], true), o.inner, { stroke: INK2, 'stroke-width': 0.4 }) : '';
  return { neck, s, inner };
}

// 襞襟（ラフ）：{back, front}
function ruff(ctx, o = {}) {
  const { B, doc } = ctx;
  const r = o.size || 6;
  const cx = B.bx + B.turn * 3, cy = B.ny - (o.up !== undefined ? o.up : 9);
  // 首まわりの輪（内側の楕円と、ひだの山が並ぶ外側の楕円）
  const rxi = B.nwA + 0.5, ryi = 2.6 + r * 0.2;
  const rx = rxi + r + 2.2, ry = ryi + r * 0.95;
  const c = o.color || '#f1ece0';
  const N = o.n || Math.round(13 + r * 1.1);
  const E = (a, k) => [cx - Math.cos(a) * lerp(rxi, rx, k), cy + Math.sin(a) * lerp(ryi, ry, k)];
  // 前半分：外側は山の連なり、内側は首の線
  let edge = 'M' + n(E(0, 0)[0]) + ' ' + n(E(0, 0)[1]) + 'L' + n(E(0, 1)[0]) + ' ' + n(E(0, 1)[1]);
  let fold = '', hi = '';
  for (let i = 0; i < N; i++) {
    const a0 = Math.PI * (i / N), a1 = Math.PI * ((i + 1) / N), am = (a0 + a1) / 2;
    const p1 = E(a1, 1), pm = E(am, 1.22);
    edge += 'Q' + n(pm[0]) + ' ' + n(pm[1]) + ' ' + n(p1[0]) + ' ' + n(p1[1]);
    // ひだの折り目（外の谷から内へ）と、山の明るい線
    const q0 = E(a1, 0.98), q1 = E(a1 - 0.02, 0.15);
    if (i < N - 1) fold += 'M' + n(q0[0]) + ' ' + n(q0[1]) + 'Q' + n(lerp(q0[0], q1[0], 0.5) + Math.cos(am) * 0.8) + ' ' + n(lerp(q0[1], q1[1], 0.5)) + ' ' + n(q1[0]) + ' ' + n(q1[1]);
    const h0 = E(am, 1.12), h1 = E(am, 0.4);
    hi += 'M' + n(h0[0]) + ' ' + n(h0[1]) + 'L' + n(h1[0]) + ' ' + n(h1[1]);
  }
  for (let i = 12; i >= 0; i--) { const q = E(Math.PI * (i / 12), 0); edge += 'L' + n(q[0]) + ' ' + n(q[1]); }
  edge += 'Z';
  let front = path(edge, doc.lin([[0, lighten(c, 0.3)], [1, shade(c, 0.22)]], 0, 0, 0.2, 1), { stroke: shade(c, 0.5), 'stroke-width': 0.5 });
  front += line(fold, shade(c, 0.42), 0.55, { opacity: 0.8 });
  front += line(hi, '#ffffff', 0.7, { opacity: 0.45 });
  // 後ろ半分（首の後ろ）
  const bpts = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI + Math.PI * (i / 10); bpts.push([cx - Math.cos(a) * (rx + r * 0.1), cy + Math.sin(a) * (ry * 0.55 + r * 0.25)]); }
  const back = path(curve(bpts, false) + 'L' + n(cx + rx * 0.5) + ' ' + n(cy + 2) + 'L' + n(cx - rx * 0.5) + ' ' + n(cy + 2) + 'Z', shade(c, 0.3), { stroke: shade(c, 0.5), 'stroke-width': 0.5 });
  // 内側の影
  front += el('ellipse', { cx, cy: cy + 1, rx: rxi, ry: ryi + 0.8, fill: doc.blob('#2a1a12'), opacity: 0.3 });
  return { back, front, cx, cy, rx, ry };
}

// 毛皮のふち：中心線 pts、幅 w
function fur(ctx, pts, w, color, o = {}) {
  const { rng, doc } = ctx;
  const d = taper(pts, () => w);
  let s = path(d, doc.lin([[0, lighten(color, 0.25)], [0.5, color], [1, shade(color, 0.45)]], 0, 0, 0.4, 1), { stroke: shade(color, 0.5), 'stroke-width': 0.5 });
  // 毛並み
  let dk = '', lt = '';
  const N = Math.round((o.n || pts.length * 5) * 0.6 * (ctx.lite || 1));
  for (let i = 0; i < N; i++) {
    const t = rng.f();
    const idx = t * (pts.length - 1), i0 = Math.floor(idx), i1 = Math.min(pts.length - 1, i0 + 1);
    const p = [lerp(pts[i0][0], pts[i1][0], idx - i0), lerp(pts[i0][1], pts[i1][1], idx - i0)];
    const off = (rng.f() - 0.5) * w;
    const tx = pts[i1][0] - pts[i0][0], ty = pts[i1][1] - pts[i0][1];
    const L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L;
    const x = p[0] + nx * off, y = p[1] + ny * off;
    const seg = 'M' + n(x) + ' ' + n(y) + 'l' + n(nx * 2 + (rng.f() - 0.5) * 1.5) + ' ' + n(ny * 2 + 1.2);
    if (rng.f() < 0.45) lt += seg; else dk += seg;
  }
  s += line(dk, shade(color, 0.5), 0.6, { opacity: 0.7 }) + line(lt, lighten(color, 0.45), 0.55, { opacity: 0.6 });
  return s;
}

// 金の鎖
function chain(ctx, pts, o = {}) {
  const c = o.color || '#c9a24a';
  const d = curve(pts, false);
  return line(d, shade(c, 0.5), (o.w || 1.6) + 0.8, {}) + line(d, c, o.w || 1.6, { 'stroke-dasharray': (o.dash || '2.2 0.9') }) + line(d, lighten(c, 0.6), 0.5, { 'stroke-dasharray': '1 2.1', opacity: 0.8 });
}
// 点線で粒を並べる（真珠・ボタン・宝石の列）。丸い端の長さ0の破線が粒になる
function beads(d, step, r, color, o = {}) {
  const da = { 'stroke-dasharray': '0 ' + U.nf(step) };
  if (o.offset) da['stroke-dashoffset'] = U.nf(o.offset);
  let s = line(d, o.edge || shade(color, 0.45), r * 2 + 0.6, Object.assign({ opacity: 0.85 }, da));
  s += line(d, color, r * 2, da);
  s += line(d, o.hi || lighten(color, 0.7), r * 0.75, Object.assign({ transform: 'translate(' + U.nf(-r * 0.35) + ' ' + U.nf(-r * 0.4) + ')', opacity: 0.9 }, da));
  return s;
}
// 真珠の連
function pearls(ctx, pts, o = {}) {
  const r = o.r || 1.1;
  return U.fine(() => beads(U.poly(pts.filter((q, i) => i % 2 === 0 || i === pts.length - 1)), r * 2.1, r, o.color || '#e8e0cf', { edge: '#8a806e', hi: '#fffdf6' }));
}
// 曲線を点列に（滑らかにしてからサンプリング）
function sampleCurve(pts, k = 24) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(N - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((m) => 0.5 * ((2 * p1[m]) + (-p0[m] + p2[m]) * t + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * t2 + (-p0[m] + 3 * p1[m] - 3 * p2[m] + p3[m]) * t3)));
    }
  }
  out.push(pts[N - 1]);
  return out;
}
// ボタン（縦）
function buttons(ctx, x0, y0, x1, y1, k, color) {
  if (k < 2) return jewel(ctx, x0, y0, 1.3, color, { setting: false });
  const L = Math.hypot(x1 - x0, y1 - y0), step = L / (k - 1);
  const e = 1 + 0.05 / L;
  return U.fine(() => beads('M' + n(x0) + ' ' + n(y0) + 'l' + n((x1 - x0) * e) + ' ' + n((y1 - y0) * e), step, 1.3, color));
}
// 宝石
function jewel(ctx, x, y, r, color, o = {}) {
  const { doc } = ctx;
  let s = '';
  if (o.setting !== false) s += el('circle', { cx: x, cy: y, r: r + 0.9, fill: doc.metal('#c9a24a'), stroke: INK, 'stroke-width': 0.35 });
  s += el('circle', { cx: x, cy: y, r, fill: doc.rad([[0, lighten(color, 0.55)], [0.5, color], [1, shade(color, 0.55)]], 0.5, 0.5, 0.5, 0.35, 0.3) });
  s += el('circle', { cx: x - r * 0.35, cy: y - r * 0.35, r: r * 0.28, fill: '#fff', opacity: 0.75 });
  return s;
}

// ---- 文様（pattern） ----
function pattern(...a) { return U.fine(() => patternImpl(...a)); }
function patternImpl(ctx, kind, c, bgc, size = 14, rotDeg = 0) {
  const { doc } = ctx;
  const id = doc.id();
  let m = '';
  const s = size;
  switch (kind) {
    case 'dots': m = el('circle', { cx: s / 2, cy: s / 2, r: s * 0.09, fill: c }) + el('circle', { cx: 0, cy: 0, r: s * 0.09, fill: c }) + el('circle', { cx: s, cy: s, r: s * 0.09, fill: c }); break;
    case 'cintamani': // 三つの玉と波（オスマン）
      m = [[0.3, 0.25], [0.5, 0.25], [0.4, 0.42]].map((q) => el('circle', { cx: q[0] * s, cy: q[1] * s, r: s * 0.08, fill: c })).join('') +
        line('M' + n(0.15 * s) + ' ' + n(0.7 * s) + 'q' + n(0.12 * s) + ' ' + n(-0.12 * s) + ' ' + n(0.25 * s) + ' 0t' + n(0.25 * s) + ' 0', c, s * 0.05) +
        line('M' + n(0.15 * s) + ' ' + n(0.82 * s) + 'q' + n(0.12 * s) + ' ' + n(-0.12 * s) + ' ' + n(0.25 * s) + ' 0t' + n(0.25 * s) + ' 0', c, s * 0.05);
      break;
    case 'ogee': // 花のオジー
      m = path('M' + n(s / 2) + ' 0C' + n(s * 0.85) + ' ' + n(s * 0.25) + ' ' + n(s * 0.85) + ' ' + n(s * 0.75) + ' ' + n(s / 2) + ' ' + n(s) + 'C' + n(s * 0.15) + ' ' + n(s * 0.75) + ' ' + n(s * 0.15) + ' ' + n(s * 0.25) + ' ' + n(s / 2) + ' 0Z', 'none', { stroke: c, 'stroke-width': s * 0.05 }) +
        el('circle', { cx: s / 2, cy: s / 2, r: s * 0.12, fill: c }) + el('circle', { cx: 0, cy: s / 2, r: s * 0.07, fill: c }) + el('circle', { cx: s, cy: s / 2, r: s * 0.07, fill: c });
      break;
    case 'cloud': // 雲文（中国・朝鮮）
      m = path('M' + n(s * 0.2) + ' ' + n(s * 0.55) + 'a' + n(s * 0.1) + ' ' + n(s * 0.1) + ' 0 1 1 ' + n(s * 0.2) + ' 0a' + n(s * 0.1) + ' ' + n(s * 0.1) + ' 0 1 1 ' + n(s * 0.2) + ' 0', 'none', { stroke: c, 'stroke-width': s * 0.05 }) +
        path('M' + n(s * 0.7) + ' ' + n(s * 0.05) + 'a' + n(s * 0.08) + ' ' + n(s * 0.08) + ' 0 1 1 ' + n(s * 0.16) + ' 0', 'none', { stroke: c, 'stroke-width': s * 0.05 });
      break;
    case 'diamond':
      m = path('M' + n(s / 2) + ' ' + n(s * 0.1) + 'L' + n(s * 0.9) + ' ' + n(s / 2) + 'L' + n(s / 2) + ' ' + n(s * 0.9) + 'L' + n(s * 0.1) + ' ' + n(s / 2) + 'Z', 'none', { stroke: c, 'stroke-width': s * 0.05 }) + el('circle', { cx: s / 2, cy: s / 2, r: s * 0.07, fill: c });
      break;
    case 'stripe':
      m = el('rect', { x: 0, y: 0, width: s * 0.35, height: s, fill: c }) + el('rect', { x: s * 0.55, y: 0, width: s * 0.1, height: s, fill: c, opacity: 0.6 });
      break;
    case 'flower': // 小花
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; m += el('circle', { cx: s / 2 + Math.cos(a) * s * 0.13, cy: s / 2 + Math.sin(a) * s * 0.13, r: s * 0.08, fill: c }); }
      m += el('circle', { cx: 0, cy: 0, r: s * 0.05, fill: c }) + el('circle', { cx: s, cy: s, r: s * 0.05, fill: c });
      break;
    case 'check':
      m = el('rect', { x: 0, y: 0, width: s / 2, height: s / 2, fill: c }) + el('rect', { x: s / 2, y: s / 2, width: s / 2, height: s / 2, fill: c });
      break;
    case 'wave': // 青海波風
      m = path('M0 ' + n(s) + 'a' + n(s / 2) + ' ' + n(s / 2) + ' 0 0 1 ' + n(s) + ' 0M' + n(s * 0.18) + ' ' + n(s) + 'a' + n(s * 0.32) + ' ' + n(s * 0.32) + ' 0 0 1 ' + n(s * 0.64) + ' 0', 'none', { stroke: c, 'stroke-width': s * 0.05 });
      break;
    default:
      m = el('circle', { cx: s / 2, cy: s / 2, r: s * 0.1, fill: c });
  }
  doc.add('<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + n(s) + '" height="' + n(s) + '"' + (rotDeg ? ' patternTransform="rotate(' + n(rotDeg) + ')"' : '') + '>' +
    (bgc ? el('rect', { width: s, height: s, fill: bgc }) : '') + m + '</pattern>');
  return 'url(#' + id + ')';
}

// ---- 背景 ----
const BG = {
  jp: ['#ddd1b3', '#b8a67f'], ry: ['#cfc09c', '#a6926a'], cn: ['#d3c49e', '#a8946a'], kr: ['#d0c9aa', '#a29b77'], vn: ['#cdbd95', '#a08a60'],
  mn: ['#bcae8f', '#857456'], st: ['#b5a88a', '#7f7052'],
  ot: ['#acb19a', '#6c735f'], pe: ['#a3b3a6', '#5d7167'], ar: ['#c3a983', '#8a6f4f'], ka: ['#97917d', '#57534a'],
  inm: ['#869e7c', '#4b6650'], inh: ['#9aa070', '#5d6a42'], sea: ['#b78d5c', '#7a5534'], ms: ['#a3916a', '#615437'], af: ['#c6a675', '#8b6941'],
  eus: ['#4c463a', '#1d1a15'], euc: ['#56625a', '#252b26'], eun: ['#4e6373', '#1f2933'], eue: ['#5c4c35', '#291f16'],
};
// 同じ文化圏の中でも背景の色に幅を持たせる（人物ごとに決まる）
const BGV = {
  jp: [['#ddd1b3', '#b8a67f'], ['#d4d2bf', '#959a7f'], ['#dccaa6', '#a8875a'], ['#cfc8b8', '#8c8475'], ['#d9c6a8', '#9b7b5d'], ['#c9cdbd', '#7f8a7a']],
  cn: [['#d3c49e', '#a8946a'], ['#cfc8b0', '#8f8a70'], ['#d6c2a0', '#9a7652']],
  ry: [['#cfc09c', '#a6926a'], ['#c8c4aa', '#8e8f70']],
  kr: [['#d0c9aa', '#a29b77'], ['#cbcdb8', '#8a917c']],
  eus: [['#4c463a', '#1d1a15'], ['#3e3a34', '#141210'], ['#54493a', '#231c14']],
  eun: [['#4e6373', '#1f2933'], ['#4a5a52', '#1c2621'], ['#5a5248', '#221e1a']],
  euc: [['#56625a', '#252b26'], ['#4e5a66', '#1f262e'], ['#5a4e44', '#26201b']],
  ot: [['#acb19a', '#6c735f'], ['#a8a690', '#6a6250'], ['#9fb0a8', '#5d6e6a']],
  inm: [['#869e7c', '#4b6650'], ['#a39a72', '#5f5638'], ['#8c9aa0', '#4c5a62']],
  inh: [['#9aa070', '#5d6a42'], ['#b08c5c', '#6e4f30'], ['#a08a8a', '#5e4848']],
};
function background(ctx, key) {
  const { doc, rng } = ctx;
  const vr = BGV[key];
  const p = ctx.bg || (vr ? vr[U.hashStr(ctx.g.id + ':bg') % vr.length] : BG[key] || BG.eus);
  const c1 = mix(p[0], rng.pick(['#c8b08a', '#9aa088', '#a09090']), rng.range(0, 0.12));
  const c2 = p[1];
  const dark = U.hex2rgb(c2).reduce((a, b) => a + b, 0) < 200;
  let s = el('rect', { width: 200, height: 250, fill: doc.lin([[0, c1], [1, c2]], 0, 0, 0.7, 1) });
  // 頭のうしろのほのかな明かり
  s += el('ellipse', { cx: ctx.hx + 18, cy: ctx.hy - 10, rx: 95, ry: 105, fill: doc.blob(lighten(c1, dark ? 0.25 : 0.35)), opacity: dark ? 0.55 : 0.5 });
  // 周辺減光
  s += el('rect', { width: 200, height: 250, fill: doc.rad([[0, '#000', 0], [0.65, '#000', 0], [1, '#140c06', dark ? 0.55 : 0.35]], 0.5, 0.45, 0.75) });
  return s;
}

module.exports = { anchors, torso, cloth, headShadow, folds, autoFolds, crossCollar, roundNeck, ruff, fur, chain, beads, pearls, sampleCurve, buttons, jewel, pattern, background, BG };
