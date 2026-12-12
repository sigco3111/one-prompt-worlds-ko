// 顔の描画：頭部の形・陰影・耳・目・眉・鼻・口・しわ・首
// 座標は「頭部ローカル」：原点＝両目の中心、u は右、v は下。頭部グループに translate/scale を掛けて配置する。
'use strict';
const U = require('./util');
const { n, clamp, lerp, smooth, mix, lighten, shade, INK, INK2, curve, taper, el, path, line } = U;

// ---- 形の計算 ----
function geom(g) {
  const yaw = g.yaw, cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const W = g.W, sk = g.sk, chinY = g.chinY, jy = g.jy, jw = g.jw, cw = g.cw, crown = g.crown;
  const Rx = W * 1.12;
  const Rz0 = 40 * W / 34;
  const Rz = (v) => Rz0 - Math.max(0, v - 10) * 0.12;
  const surfZ = (u, v) => Rz(v) * Math.sqrt(Math.max(0, 1 - (u / Rx) * (u / Rx)));
  // 顔の表面の点を投影（z は表面からの出っ張り）
  const P = (u, v, z = 0) => [u * cosY + (surfZ(u, v) + z) * sinY, v];
  const Dc = Rz(chinY) * 0.92;
  const dd = (v) => Dc * Math.pow(smooth((v - 6) / (chinY - 6)), 1.2);
  // 輪郭の点（顎のあたりは顔の向きへずれる）
  const O = (u, v) => [u + dd(v) * (1 - 0.55 * Math.min(1, Math.abs(u) / W)) * sinY, v];
  // 輪郭の制御点（右側、上から下）
  const sag = g.sag || 0, fat = g.fat || 0;
  const side = [
    [sk, -10],
    [W + (sk - W) * 0.35, -1],
    [W, 7],
    [lerp(W, jw, 0.55) + fat * 1.5, lerp(7, jy, 0.55)],
    [jw + sag * 1.2, jy + sag * 1.5],
    [lerp(jw, cw, 0.5) + sag * 2.2 + fat * 2, lerp(jy, chinY - 3.5, 0.55) + sag * 2],
    [cw + sag * 0.6, chinY - 3.5],
    [cw * 0.45, chinY - 0.7],
  ];
  const skull = [
    [sk, -10], [sk * 1.01, -27], [sk * 0.9, -44], [sk * 0.6, crown + 5], [0, crown],
  ];
  // 頭の輪郭（閉じた点列）：頭頂→右側→顎→左側→頭頂
  const pts = [];
  pts.push([0, crown]);
  for (let i = skull.length - 2; i >= 0; i--) pts.push(skull[i]);
  for (let i = 1; i < side.length; i++) pts.push(O(side[i][0], side[i][1]));
  pts.push(O(0, chinY));
  for (let i = side.length - 1; i >= 1; i--) pts.push(O(-side[i][0], side[i][1]));
  for (let i = 0; i < skull.length - 1; i++) pts.push([-skull[i][0], skull[i][1]]);
  // 左右の輪郭の幅（v における半幅：顔の線を補間）
  const prof = [[-44, sk * 0.9], [-27, sk * 1.01], [-10, sk], [-1, side[1][0]], [7, W], [side[3][1], side[3][0]], [jy, side[4][0]], [side[5][1], side[5][0]], [chinY - 3.5, side[6][0]], [chinY - 0.7, cw * 0.45], [chinY, 0]];
  const halfW = (v) => {
    if (v <= prof[0][0]) return prof[0][1];
    for (let i = 1; i < prof.length; i++) {
      if (v <= prof[i][0]) { const t = (v - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]); return lerp(prof[i - 1][1], prof[i][1], t); }
    }
    return 0;
  };
  // 頭のまわりの輪（帽子の縁など）。vc=正面の高さ, vs=側面の高さ, r=半径, z0=正面の出
  const ring = (r, vc, vs, k = 13, rz) => {
    rz = rz || r * 1.08;
    const out = [];
    for (let i = 0; i <= k; i++) {
      const phi = -Math.PI / 2 + (Math.PI * i) / k; // 見えている角度
      const th = phi - yaw;                           // 頭に固定した角度
      const x = r * Math.sin(th) * cosY + rz * Math.cos(th) * sinY;
      const v = vs + (vc - vs) * Math.cos(th);
      out.push([x, v]);
    }
    return out;
  };
  return { yaw, cosY, sinY, W, sk, chinY, jy, jw, cw, crown, P, O, dd, Dc, pts, halfW, ring, surfZ, Rz };
}

// 点列を投影
const PP = (G, arr, z = 0) => arr.map((q) => G.P(q[0], q[1], q[2] !== undefined ? q[2] : z));

// ---- 肌の色 ----
function skinSet(g) {
  const b = g.skin;
  return {
    base: b,
    light: lighten(b, 0.32),
    mid: shade(mix(b, '#b06a48', 0.12), 0.1),
    shadeC: shade(mix(b, '#8a4a30', 0.35), 0.32),
    deep: shade(mix(b, '#6a3020', 0.4), 0.55),
    blush: mix(b, g.female ? '#d0606a' : '#c85a48', 0.65),
    lip: g.lip,
    ear: mix(b, '#c86a58', 0.16),
  };
}

// ---- 首 ----
function drawNeck(ctx) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  const nw = g.neckW;
  const sx = G.dd(G.chinY) * 0.45 * G.sinY;
  const top = G.jy - 6;
  const L = [[-nw + sx * 0.5, top], [-nw - 0.3 + sx, G.chinY + 8], [-nw - 2 + sx, 70], [-nw - 9 + sx, 90], [-nw - 16 + sx, 100]];
  const R = L.map((q) => [2 * sx - q[0] + (q[1] === top ? 0 : 0), q[1]]).reverse();
  const d = curve(L, false, 0.8).replace(/^M/, 'M') + 'L' + n(R[0][0]) + ' ' + n(R[0][1]) + curve(R, false, 0.8).replace(/^M[^C]*/, '') + 'Z';
  let s = path(d, doc.lin([[0, shade(sk.base, 0.28)], [0.45, sk.mid], [1, sk.base]], 0, 0, 0.3, 1), { stroke: INK, 'stroke-width': 0.8 });
  // 顎の下の影
  const sh = [G.O(-G.jw * 0.95, G.jy), G.O(-G.cw, G.chinY - 2), G.O(0, G.chinY + 0.5), G.O(G.cw, G.chinY - 2), G.O(G.jw * 0.95, G.jy),
    [G.O(G.jw, G.jy)[0], G.chinY + 14], [sx, G.chinY + 19], [G.O(-G.jw, G.jy)[0], G.chinY + 12]];
  s += path(curve(sh, true, 0.8), doc.blob(sk.deep), { opacity: 0.55 });
  // 喉・筋
  if (!g.female && g.age >= 16) s += path(curve([[sx - 1.6, G.chinY + 13], [sx + 0.4, G.chinY + 11.5], [sx + 2, G.chinY + 14.5], [sx + 0.2, G.chinY + 17]], true), sk.light, { opacity: 0.25 });
  if (g.age > 45 || g.thin > 0.5) {
    const o = clamp((g.age - 40) / 40, 0.15, 0.5);
    s += line(curve([[sx - nw * 0.75, G.chinY + 4], [sx - nw * 0.35, G.chinY + 18], [sx - 3, 82]]), sk.shadeC, 0.7, { opacity: o });
    s += line(curve([[sx + nw * 0.75, G.chinY + 4], [sx + nw * 0.35, G.chinY + 18], [sx + 3, 82]]), sk.shadeC, 0.7, { opacity: o });
  }
  // 右側の影
  s += path(d, doc.lin([[0, sk.deep, 0], [0.55, sk.deep, 0], [1, sk.deep, 0.4]], 0, 0, 1, 0));
  return s;
}

// ---- 耳 ----
function drawEar(ctx, s) {
  const { g, G } = ctx;
  const sk = ctx.skinC;
  const top = g.earTop, bot = g.earBot;
  const near = s * G.sinY < 0; // 手前側の耳
  const ex = g.earW * (1 + (near ? 1 : -1) * Math.abs(G.sinY) * 1.6);
  const x0 = s * (G.sk * G.cosY - 1.5) - 3 * G.sinY;
  const X = (dx) => x0 + s * dx;
  const h = bot - top;
  const outer = [[X(-1.5), top + 1], [X(ex * 0.55), top - 0.6], [X(ex * 0.95), top + h * 0.18], [X(ex), top + h * 0.42], [X(ex * 0.72), top + h * 0.72],
    [X(ex * 0.45), bot - 1.2], [X(ex * 0.15), bot + 0.4], [X(-1.8), bot - 2.5]];
  let o = path(curve(outer, true, 0.9), ctx.doc.lin([[0, lighten(sk.ear, 0.12)], [1, shade(sk.ear, 0.25)]], 0, 0, s > 0 ? 1 : 0.2, 1), { stroke: INK, 'stroke-width': 0.75 });
  // 内側の線（耳輪・対耳輪）と耳甲介の影
  o += line(curve([[X(ex * 0.3), top + 2.2], [X(ex * 0.7), top + h * 0.2], [X(ex * 0.72), top + h * 0.45], [X(ex * 0.45), top + h * 0.7]]), INK2, 0.55, { opacity: 0.7 });
  o += path(curve([[X(ex * 0.1), top + h * 0.3], [X(ex * 0.42), top + h * 0.35], [X(ex * 0.45), top + h * 0.62], [X(ex * 0.08), top + h * 0.68]], true), sk.deep, { opacity: 0.35 });
  return o;
}

// ---- 目 ----
function eyeShape(g, s) {
  const e = g.eye;
  const es = e.sep * s, ew = e.w;
  let eh = e.h;
  if (g.expr === 'smile') eh *= 0.88;
  if (g.expr === 'stern') eh *= 0.94;
  const innerX = es - s * ew, outerX = es + s * ew;
  const tilt = e.tilt;
  const X = (t) => lerp(innerX, outerX, t);
  const mono = e.lid === 'mono';
  const hood = e.lid === 'hooded' ? 1 : 0;
  const droop = (g.sag || 0) * 0.9 + hood * 0.5;
  const iy = 0.4 + (mono ? 0.5 : 0);
  const upper = [
    [innerX, iy],
    [X(0.18), -eh * (mono ? 0.55 : 0.8) + 0.1],
    [X(0.48), -eh * (mono ? 0.98 : 1.06)],
    [X(0.8), -eh * 0.72 - tilt * 0.8 + droop * 0.6],
    [outerX, -tilt],
  ];
  const lowerLift = g.expr === 'smile' ? 0.75 : 1;
  const lower = [
    [outerX, -tilt],
    [X(0.78), eh * 0.42 * lowerLift - tilt * 0.75],
    [X(0.45), eh * 0.6 * lowerLift],
    [X(0.16), eh * 0.42 * lowerLift + 0.2],
    [innerX, iy],
  ];
  return { upper, lower, es, ew, eh, innerX, outerX, X, tilt, mono, hood, droop, iy };
}

function drawEye(ctx, s) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  const e = g.eye;
  const E = eyeShape(g, s);
  const z = -1.5;
  if (g.closedEye === s) return closedEye(ctx, s, E, z);
  const up = PP(G, E.upper, z), lo = PP(G, E.lower, z);
  const eyeD = curve(up, false, 0.9) + curve(lo, false, 0.9).replace(/^M[^C]*/, '') + 'Z';
  let o = '';
  // 眼窩の影
  const deep = g.socket;
  const sc = G.P(E.es + s * 0.8, -3.2);
  o += el('ellipse', { cx: sc[0], cy: sc[1], rx: E.ew * 1.55, ry: E.eh * 1.5 + 2.2, fill: doc.blob(sk.shadeC), opacity: n(0.18 + deep * 0.3) });
  const ic = G.P(E.innerX - s * 1.6, -2);
  o += el('ellipse', { cx: ic[0], cy: ic[1], rx: 2.6, ry: 4, fill: doc.blob(sk.shadeC), opacity: n(0.15 + deep * 0.25) });
  // 白目
  const cid = doc.clip(path(eyeD));
  let inner = path(eyeD, doc.lin([[0, '#c9bba8'], [0.45, '#ece3d4'], [1, '#e2d6c4']], 0, 0, 0, 1));
  // 虹彩
  const ec = G.P(E.es, 0, z);
  const gx = -G.yaw * 6 * (1 - Math.abs(s * 0) ) + g.gaze[0];
  const ir = Math.min(E.eh * 1.02, 3.9) * (g.child ? 1.12 : 1);
  const icx = ec[0] + gx, icy = -E.eh * 0.12 + g.gaze[1];
  const iris = g.iris;
  inner += el('circle', { cx: icx, cy: icy, r: ir, fill: doc.rad([[0, lighten(iris, 0.35)], [0.55, iris], [0.88, shade(iris, 0.45)], [1, shade(iris, 0.75)]], 0.5, 0.5, 0.5, 0.6, 0.7) });
  inner += el('circle', { cx: icx, cy: icy, r: ir * 0.42, fill: '#140c08' });
  // 上まぶたの影
  inner += path(eyeD, doc.lin([[0, '#3a2418', 0.55], [0.5, '#3a2418', 0.08], [1, '#3a2418', 0]], 0, 0, 0, 1));
  inner += el('circle', { cx: icx - ir * 0.38, cy: icy - ir * 0.38, r: ir * 0.27, fill: '#fffaf0', opacity: 0.9 });
  o += el('g', { 'clip-path': cid }, inner);
  // 目頭
  const car = G.P(E.innerX + s * 0.9, E.iy - 0.1, z);
  o += el('ellipse', { cx: car[0], cy: car[1], rx: 0.9, ry: 0.6, fill: '#c98f82', opacity: 0.8 });
  // 上まぶたの線（まつげの線）
  const lw = g.female ? 1.55 : 1.25;
  o += path(taper(up, (t) => lw * (0.35 + 0.85 * Math.sin(Math.PI * (0.12 + 0.82 * t)))), '#24150d', { opacity: 0.92 });
  if (g.female) {
    // まつげ
    let la = '';
    for (let i = 0; i < 4; i++) {
      const t = 0.55 + i * 0.13;
      const a = U.qpt(up[2], up[3], up[4], Math.min(1, (t - 0.48) / 0.52));
      la += 'M' + n(a[0]) + ' ' + n(a[1]) + 'l' + n(s * (0.9 + i * 0.25)) + ' ' + n(-1.1 - i * 0.1);
    }
    o += line(la, '#24150d', 0.45, { opacity: 0.8 });
  }
  // 二重の線（まぶたのひだ）
  const cr = E.mono ? 0.9 : E.hood ? 1.1 : e.crease;
  const creasePts = [
    [E.X(0.2), -E.eh * 0.9 - cr * 0.7],
    [E.X(0.5), -E.eh * 1.06 - cr],
    [E.X(0.85), -E.eh * 0.72 - E.tilt * 0.8 - cr * 0.65 + E.droop],
    [E.outerX + s * 0.8, -E.tilt + 0.6 + E.droop * 0.8],
  ];
  const cp = PP(G, E.mono ? creasePts.slice(1) : creasePts, z);
  o += line(curve(cp), INK2, 0.6, { opacity: E.mono ? 0.3 : 0.65 });
  if (E.hood || g.sag > 0.3) {
    // かぶさるまぶた
    const hp = PP(G, [[E.X(0.35), -E.eh * 1.1 - cr * 0.6], [E.X(0.7), -E.eh * 0.95 - cr * 0.3 + E.droop * 0.5], [E.outerX + s * 1.2, -E.tilt + 0.9 + E.droop]], z);
    o += line(curve(hp), sk.shadeC, 0.8, { opacity: 0.45 });
  }
  // 下まぶた
  o += line(curve(lo.slice(0, 4)), INK2, 0.5, { opacity: 0.55 });
  // 涙袋・目の下
  const age = g.age;
  if (age > 30 || g.expr === 'smile') {
    const k = clamp((age - 30) / 35, 0.1, 1);
    const ub = PP(G, [[E.X(0.85), E.eh * 0.9 - E.tilt * 0.5 + 0.8], [E.X(0.5), E.eh * 1.35 + 0.9], [E.X(0.15), E.eh * 0.95 + 0.7]], z);
    o += line(curve(ub), sk.shadeC, 0.6, { opacity: n(0.18 + 0.35 * k) });
    if (age > 52) {
      const ub2 = PP(G, [[E.X(0.9), E.eh * 1.5 + 1.5], [E.X(0.5), E.eh * 2.1 + 2.3], [E.X(0.1), E.eh * 1.5 + 1.6]], z);
      o += line(curve(ub2), sk.shadeC, 0.6, { opacity: n(0.2 + 0.25 * k) });
    }
  }
  // 目尻のしわ
  if (age > 40) {
    const k = clamp((age - 40) / 30, 0, 1);
    let cf = '';
    for (let i = 0; i < 3; i++) {
      const a = G.P(E.outerX + s * 1.8, -E.tilt + (i - 1) * 1.6);
      cf += 'M' + n(a[0]) + ' ' + n(a[1]) + 'l' + n(s * 3.2 * G.cosY) + ' ' + n((i - 1) * 1.2);
    }
    o += line(cf, sk.shadeC, 0.5, { opacity: n(0.2 + 0.35 * k) });
  }
  return o;
}

// 閉じた目（失明した目）：くぼんだ眼窩と、閉じたまぶたの線
function closedEye(ctx, s, E, z) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  let o = '';
  const sc = G.P(E.es + s * 0.6, -2.4);
  o += el('ellipse', { cx: sc[0], cy: sc[1], rx: E.ew * 1.5, ry: E.eh * 1.5 + 2, fill: doc.blob(sk.shadeC), opacity: 0.5 });
  const lid = PP(G, [[E.innerX, E.iy], [E.X(0.3), E.eh * 0.3], [E.X(0.65), E.eh * 0.32 - E.tilt * 0.4], [E.outerX, -E.tilt + 0.4]], z);
  o += path(taper(lid, (t) => 0.95 * Math.sin(Math.PI * (0.1 + 0.8 * t)) + 0.2), '#3a2216', { opacity: 0.85 });
  const cr = PP(G, [[E.X(0.15), -E.eh * 0.5], [E.X(0.5), -E.eh * 0.9], [E.X(0.9), -E.eh * 0.4 - E.tilt * 0.6]], z);
  o += line(curve(cr), sk.shadeC, 0.7, { opacity: 0.6 });
  const lo = PP(G, [[E.X(0.85), E.eh * 1.1], [E.X(0.5), E.eh * 1.5], [E.X(0.15), E.eh * 1.1]], z);
  o += line(curve(lo), sk.shadeC, 0.6, { opacity: 0.45 });
  return o;
}

// ---- 眉 ----
function drawBrow(ctx, s) {
  const { doc, g, G, rng } = ctx;
  const b = g.brow;
  if (b.none) return '';
  const e = g.eye;
  const es = e.sep * s;
  const inDrop = g.expr === 'stern' ? 1.3 : g.expr === 'smile' ? -0.4 : 0;
  const ctr = [
    [es - s * e.w * 0.98, -b.h + inDrop + 0.3],
    [es - s * e.w * 0.35, -b.h - b.arch * 0.55 - b.ang * 0.2],
    [es + s * e.w * 0.3, -b.h - b.arch - b.ang * 0.55],
    [es + s * e.w * 0.95, -b.h - b.arch * 0.6 - b.ang * 0.85 + 0.6],
    [es + s * e.w * 1.32, -b.h - b.ang + 1.9 + (g.sag || 0) * 1.5],
  ];
  // 中心線を細かく
  const fine = [];
  const raw = PP(G, ctr, 1);
  for (let i = 0; i < raw.length - 1; i++) {
    for (let k = 0; k < 2; k++) {
      const t = k / 2;
      const p0 = raw[Math.max(0, i - 1)], p1 = raw[i], p2 = raw[i + 1], p3 = raw[Math.min(raw.length - 1, i + 2)];
      const t2 = t * t, t3 = t2 * t;
      fine.push([0, 1].map((j) => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  fine.push(raw[raw.length - 1]);
  const bt = b.th;
  const wfn = g.female ? (t) => bt * (0.45 + 0.6 * Math.sin(Math.PI * (0.12 + 0.8 * t))) : (t) => bt * (1.05 - 0.75 * t) * (t < 0.08 ? 0.75 : 1);
  let o = path(taper(raw, wfn), b.color, { opacity: g.female ? 0.6 : 0.5 });
  // 毛の流れ
  const N = Math.round(5 + bt * 2.2);
  const dark = shade(b.color, 0.25);
  let d = '';
  for (let i = 0; i < N; i++) {
    const t = (i + rng.f() * 0.8) / N;
    const idx = t * (fine.length - 1);
    const i0 = Math.floor(idx), i1 = Math.min(fine.length - 1, i0 + 1);
    const p = [lerp(fine[i0][0], fine[i1][0], idx - i0), lerp(fine[i0][1], fine[i1][1], idx - i0)];
    const dir = [fine[i1][0] - fine[i0][0], fine[i1][1] - fine[i0][1]];
    const dl = Math.hypot(dir[0], dir[1]) || 1;
    const tx = dir[0] / dl, ty = dir[1] / dl;
    const w = wfn(t);
    const off = (rng.f() - 0.5) * w * 0.9;
    const bx = p[0] - ty * off, by = p[1] + tx * off + w * 0.35;
    // 眉頭は上向き、眉尻は流れに沿う
    const up = t < 0.22 ? 0.85 : t < 0.45 ? 0.45 : 0.15;
    const vx = tx * (1 - up) , vy = ty * (1 - up) - up;
    const L = (g.female ? 1.6 : 2.2) + w * 0.6;
    d += 'M' + n(bx) + ' ' + n(by) + 'q' + n(vx * L * 0.5 + tx * 0.3) + ' ' + n(vy * L * 0.5) + ' ' + n(vx * L) + ' ' + n(vy * L + 0.25);
  }
  o += line(d, dark, g.female ? 0.4 : 0.5, { opacity: 0.85 });
  return o;
}

// ---- 鼻 ----
function drawNose(ctx) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  const no = g.nose;
  const nl = no.len, nw = no.w, pr = no.proj;
  const zr = (t) => {
    switch (no.bridge) {
      case 'aquiline': return lerp(2, pr, t) + no.hump * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (t < 0.95 ? 1 : 0.6);
      case 'low': return lerp(0.4, pr * 0.85, Math.pow(t, 1.7));
      case 'snub': return lerp(1.5, pr, Math.pow(t, 0.8));
      default: return lerp(1.5, pr, Math.pow(t, 1.1));
    }
  };
  const tipV = nl + (no.bridge === 'aquiline' ? 0.8 : no.bridge === 'snub' ? -0.8 : 0);
  let o = '';
  const sv = -1.5;
  // 鼻の右側（影側）の面
  const ridge = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; ridge.push([0.9, lerp(sv, tipV - 2, t), zr(t)]); }
  const sideP = [[no.w * 0.4 + 1.5, sv + 1, 0], [no.w * 0.55, nl * 0.5, pr * 0.25], [nw * 0.95, nl - 3.2, pr * 0.25], [nw * 0.8, nl - 0.5, pr * 0.4]];
  const shadeShape = PP(G, ridge).concat(PP(G, sideP.slice().reverse()));
  o += path(curve(shadeShape, true, 0.7), doc.lin([[0, sk.shadeC, 0.5], [1, sk.shadeC, 0.05]], 0, 0, 1, 0.2), { opacity: n(0.6 + g.socket * 0.25) });
  // 鼻筋の光
  const hl = [];
  for (let i = 1; i <= 5; i++) { const t = 0.15 + i * 0.14; hl.push([-0.9, lerp(sv, tipV - 2, t), zr(t)]); }
  o += line(curve(PP(G, hl)), sk.light, 1.3, { opacity: 0.4 });
  // 輪郭（奥側の稜線）
  const fs = G.sinY >= 0 ? 1 : -1;
  const ay = Math.abs(G.yaw);
  const rl = [];
  for (let i = 1; i <= 6; i++) { const t = i / 6.4; rl.push([fs * 1.2, lerp(sv + 1, tipV - 1.5, t), zr(t)]); }
  o += line(curve(PP(G, rl)), INK2, 0.6, { opacity: n(clamp(0.2 + ay * 2.6, 0.2, 0.8)) });
  // 鼻先
  const tip = G.P(0, tipV - 1.6, pr);
  o += el('ellipse', { cx: tip[0] + 1, cy: tip[1] + 1.5, rx: nw * 0.6, ry: 2.4, fill: doc.blob(sk.shadeC), opacity: 0.35 });
  o += el('ellipse', { cx: tip[0] - 0.8, cy: tip[1] - 0.3, rx: nw * 0.32, ry: 1.7, fill: doc.blob(sk.light), opacity: 0.55 });
  // 小鼻
  for (const s of [-1, 1]) {
    const far = s * G.sinY > 0;
    const k = far ? 1 - ay * 1.2 : 1;
    const al = PP(G, [[s * nw * 0.72, nl - 4.6, pr * 0.3], [s * nw * 1.02 * k, nl - 2.2, pr * 0.28], [s * nw * 0.88 * k, nl + 0.7, pr * 0.32], [s * nw * 0.42, nl + 1.6, pr * 0.5]]);
    o += line(curve(al), INK2, s > 0 ? 0.8 : 0.7, { opacity: s > 0 ? 0.85 : 0.7 });
    const ns = G.P(s * nw * 0.45 * k, nl + 0.9, pr * 0.5);
    o += el('ellipse', { cx: ns[0], cy: ns[1], rx: 1.5 * k + 0.2, ry: 0.75, transform: 'rotate(' + n(s * 12) + ' ' + n(ns[0]) + ' ' + n(ns[1]) + ')', fill: '#3a1d12', opacity: 0.72 });
  }
  // 鼻の下の影
  const ub = G.P(0.8, nl + 3, pr * 0.25);
  o += el('ellipse', { cx: ub[0], cy: ub[1], rx: nw * 1.05, ry: 2, fill: doc.blob(sk.shadeC), opacity: 0.32 });
  return o;
}

// ---- 口 ----
function drawMouth(ctx) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  const m = g.mouth;
  const mv = m.v, mw = m.w;
  let ul = m.ul, ll = m.ll;
  if (g.age > 55) { ul *= 0.75; ll *= 0.85; }
  const cy = g.expr === 'smile' ? -1.3 : g.expr === 'stern' ? 1.0 : 0.25;
  const lz = (u) => 2.5 * (1 - (u / mw) * (u / mw));
  const Q = (u, v) => G.P(u, v, lz(u));
  const mline = [Q(-mw, mv + cy), Q(-mw * 0.55, mv + 0.45 + cy * 0.3), Q(-mw * 0.18, mv), Q(0, mv + 0.25), Q(mw * 0.18, mv), Q(mw * 0.55, mv + 0.45 + cy * 0.3), Q(mw, mv + cy)];
  const upTop = [Q(mw, mv + cy), Q(mw * 0.6, mv - ul * 0.72), Q(mw * 0.2, mv - ul * 1.05), Q(0, mv - ul * 0.72), Q(-mw * 0.2, mv - ul * 1.05), Q(-mw * 0.6, mv - ul * 0.72), Q(-mw, mv + cy)];
  const loBot = [Q(mw, mv + cy), Q(mw * 0.55, mv + ll * 0.82), Q(0, mv + ll), Q(-mw * 0.55, mv + ll * 0.82), Q(-mw, mv + cy)];
  let o = '';
  // 人中
  const ph = G.P(0, mv - ul - 2.6, 2.5);
  o += el('ellipse', { cx: ph[0] - 0.6, cy: ph[1], rx: 2.2, ry: 3, fill: doc.blob(sk.light), opacity: 0.3 });
  o += line(curve([G.P(1.6, g.nose.len + 2.8, 2), G.P(2.1, mv - ul - 0.6, 2.3)]), sk.shadeC, 0.6, { opacity: 0.35 });
  const lip = g.lip;
  o += path(curve(mline, false, 0.9) + curve(upTop, false, 0.9).replace(/^M[^C]*/, '') + 'Z', shade(lip, 0.18), { opacity: 0.88 });
  o += path(curve(mline, false, 0.9) + curve(loBot, false, 0.9).replace(/^M[^C]*/, '') + 'Z', doc.lin([[0, lighten(lip, 0.15)], [1, shade(lip, 0.2)]], 0, 0, 0.6, 1), { opacity: 0.9 });
  const lh = Q(-mw * 0.25, mv + ll * 0.45);
  o += el('ellipse', { cx: lh[0], cy: lh[1], rx: mw * 0.32, ry: ll * 0.25, fill: doc.blob(lighten(lip, 0.5)), opacity: 0.45 });
  o += line(curve(mline, false, 0.9), '#3d1a12', 0.85, { opacity: 0.9 });
  // 口角
  for (const s of [-1, 1]) {
    const c = Q(s * mw, mv + cy);
    o += line('M' + n(c[0]) + ' ' + n(c[1]) + 'l' + n(s * 1.1) + ' ' + n(g.expr === 'smile' ? -0.7 : 0.5), '#3d1a12', 0.6, { opacity: 0.6 });
  }
  // 下唇の下の影・顎の光
  const us = G.P(0.6, mv + ll + 2.3, 2);
  o += el('ellipse', { cx: us[0], cy: us[1], rx: mw * 0.7, ry: 1.8, fill: doc.blob(sk.shadeC), opacity: 0.38 });
  const ch = G.P(-2, G.chinY - 6.5, 1);
  o += el('ellipse', { cx: ch[0], cy: ch[1], rx: 6, ry: 3.5, fill: doc.blob(sk.light), opacity: 0.3 });
  if (g.chinCleft) o += line(curve([G.P(0.3, G.chinY - 7), G.P(0.5, G.chinY - 3.5)]), sk.shadeC, 0.6, { opacity: 0.5 });
  return o;
}

// ---- 頬・しわ・陰影 ----
function drawShading(ctx) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  let o = '';
  const B = (u, v, rx, ry, c, op, z = 0) => { const p = G.P(u, v, z); return el('ellipse', { cx: p[0], cy: p[1], rx, ry, fill: doc.blob(c), opacity: n(op) }); };
  // 額の光・頬骨の光
  o += B(-7, -26, 15, 9, sk.light, 0.45);
  o += B(-16, 8, 8, 5, sk.light, 0.28 + g.cheekbone * 0.15);
  // 頬の赤み
  const bl = g.blushK;
  o += B(-16, 17, 9, 6.5, sk.blush, bl);
  o += B(16, 17, 8, 6, sk.blush, bl * 0.8);
  // 頬のこけ
  const hollow = clamp(g.thin * 0.6 + (g.age - 50) / 50, 0, 0.8);
  if (hollow > 0.05) {
    o += B(20, 24, 6, 9, sk.shadeC, hollow * 0.55);
    o += B(-21, 24, 5, 8, sk.shadeC, hollow * 0.35);
  }
  // こめかみ
  o += B(29, -14, 7, 12, sk.shadeC, 0.35);
  o += B(-30, -14, 5, 10, sk.shadeC, 0.18);
  // 顎の線の影
  const jl = [G.O(G.jw * 0.98, G.jy - 4), G.O(G.cw * 1.1, G.chinY - 4), G.O(0, G.chinY - 1)];
  o += line(curve(jl), sk.shadeC, 4, { opacity: 0.22 });
  return o;
}

function drawWrinkles(ctx) {
  const { g, G } = ctx;
  const sk = ctx.skinC;
  const wr = g.wr;
  let o = '';
  const no = g.nose, m = g.mouth;
  // ほうれい線
  const smileK = g.expr === 'smile' ? 0.2 : 0;
  const nlo = 0.08 + wr * 0.5 + smileK + (g.fat * 0.15);
  for (const s of [-1, 1]) {
    const far = s * G.sinY > 0 ? 0.7 : 1;
    const pts = [[s * (no.w + 1.8), no.len - 1.5, 1], [s * (no.w + 3.6), no.len + 4.5, 1], [s * (m.w + 2.6), m.v + 1.5 + wr * 2, 1.5]];
    if (wr > 0.6) pts.push([s * (m.w + 3.2), m.v + 6, 1]);
    o += line(curve(PP(G, pts)), sk.shadeC, 0.8, { opacity: n(nlo * far) });
  }
  // 額のしわ
  if (wr > 0.22) {
    const k = Math.min(4, 1 + Math.round(wr * 3.2));
    for (let i = 0; i < k; i++) {
      const v = -21.5 - i * 4.3;
      const pts = [];
      for (let j = 0; j <= 5; j++) { const u = -15 + j * 6; pts.push([u, v + Math.sin(j * 1.3 + i) * 0.7 + Math.abs(u) * 0.05]); }
      o += line(curve(PP(G, pts)), sk.shadeC, 0.6, { opacity: n(0.12 + wr * 0.32) });
    }
  }
  // 眉間
  if (g.expr === 'stern' || wr > 0.5) {
    const k = (g.expr === 'stern' ? 0.3 : 0) + wr * 0.3;
    for (const s of [-1, 1]) o += line(curve(PP(G, [[s * 2.4, -12.5], [s * 1.8, -8.5], [s * 2.2, -5.2]])), sk.shadeC, 0.6, { opacity: n(k) });
  }
  // 口の両脇（マリオネット線）・顎のたるみ
  if (wr > 0.55) {
    for (const s of [-1, 1]) o += line(curve(PP(G, [[s * (m.w + 1), m.v + 3], [s * (m.w + 1.5), m.v + 8], [s * (m.w + 3.5), G.chinY - 4]])), sk.shadeC, 0.6, { opacity: n((wr - 0.45) * 0.7) });
  }
  if (g.fat > 0.4) {
    const p = [G.O(-G.cw * 1.4, G.chinY + 2.5), G.O(0, G.chinY + 4.5), G.O(G.cw * 1.4, G.chinY + 2.5)];
    o += line(curve(p), sk.shadeC, 0.7, { opacity: 0.4 });
  }
  return o;
}

// ---- 頭部（皮膚の土台）----
function drawHeadBase(ctx) {
  const { doc, g, G } = ctx;
  const sk = ctx.skinC;
  const d = curve(G.pts, true, 0.95);
  const hid = doc.id();
  doc.add(path(d, undefined, { id: hid }).replace('fill="none" ', ''));
  ctx.headUse = '#' + hid;
  ctx.headClip = doc.clip(el('use', { href: '#' + hid }));
  let o = el('use', { href: '#' + hid, fill: doc.rad([[0, sk.light], [0.42, sk.base], [0.8, sk.mid], [1, sk.shadeC]], 0.42, 0.42, 0.68, 0.33, 0.3) });
  let sh = el('use', { href: '#' + hid, fill: doc.lin([[0, sk.deep, 0], [0.5, sk.deep, 0], [1, sk.deep, 0.42]], 0, 0, 1, 0.15) });
  sh += drawShading(ctx);
  if (ctx.scalp) sh += ctx.scalp;
  o += el('g', { 'clip-path': ctx.headClip }, sh);
  o += el('use', { href: '#' + hid, fill: 'none', stroke: INK, 'stroke-width': 0.9 });
  return o;
}

function drawFace(ctx) {
  let o = '';
  o += drawWrinkles(ctx);
  o += drawBrow(ctx, -1) + drawBrow(ctx, 1);
  o += drawEye(ctx, -1) + drawEye(ctx, 1);
  o += drawNose(ctx);
  o += drawMouth(ctx);
  // ほくろ等
  for (const mk of ctx.g.marks || []) {
    const p = ctx.G.P(mk[0], mk[1], mk[3] || 0);
    o += el('circle', { cx: p[0], cy: p[1], r: mk[2], fill: '#4a2a1c', opacity: 0.85 });
  }
  return o;
}

module.exports = { geom, PP, skinSet, drawNeck, drawEar, drawHeadBase, drawFace, eyeShape };
