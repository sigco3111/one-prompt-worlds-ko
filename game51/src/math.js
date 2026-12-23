// 小さな数学ライブラリ（シミュレーション・姿勢計算・モデル生成で共用。three.js に依存しない）
export const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = t => { t = sat(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const wrapPi = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
export const approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);

// ── ベクトル（配列 [x,y,z]）
export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vmul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const vmad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vlen = a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
export const vdist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vnorm = a => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vlerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// a を軸 n に垂直な成分だけにして正規化
export const vperp = (a, n) => { const d = vdot(a, n); return vnorm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]); };

// ── クォータニオン [x,y,z,w]
export const qid = () => [0, 0, 0, 1];
export const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qinv = q => [-q[0], -q[1], -q[2], q[3]];
export const qnorm = q => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
export const qaxis = (ax, ang) => { const s = Math.sin(ang / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
export const qrot = (q, v) => {
  const x = q[0], y = q[1], z = q[2], w = q[3], a = v[0], b = v[1], c = v[2];
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
};
export const qslerp = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1;
  if (d < 0) { d = -d; s = -1; }
  let u, v;
  if (d > 0.9995) { u = 1 - t; v = t * s; }
  else { const th = Math.acos(d), si = Math.sin(th); u = Math.sin((1 - t) * th) / si; v = Math.sin(t * th) / si * s; }
  return qnorm([a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v, a[3] * u + b[3] * v]);
};
// yaw(Y)→pitch(X)→roll(Z) の順（度）。pitch 正 = 前屈
export const qypr = (y, p, r) => qmul(qmul(qaxis([0, 1, 0], y * DEG), qaxis([1, 0, 0], p * DEG)), qaxis([0, 0, 1], r * DEG));
// 単位ベクトル a を b に向ける最短回転
export const qfromTo = (a, b) => {
  const d = vdot(a, b);
  if (d < -0.99999) { const ax = Math.abs(a[0]) < 0.9 ? vperp([1, 0, 0], a) : vperp([0, 1, 0], a); return qaxis(ax, PI); }
  const c = vcross(a, b); return qnorm([c[0], c[1], c[2], 1 + d]);
};
// 直交基底（X,Y,Z 列）からクォータニオン
export const qbasis = (X, Y, Z) => {
  const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2];
  const tr = m00 + m11 + m22; let s;
  if (tr > 0) { s = 0.5 / Math.sqrt(tr + 1); return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
};
// Y 軸を dir、Z 軸を edge に向ける回転（武器の向き：Y=刃先方向、Z=刃の向き）
export const qBlade = (dir, edge) => { const Y = vnorm(dir), Z = vperp(edge, Y), X = vcross(Y, Z); return qbasis(X, Y, Z); };
// 軸 n まわりのひねり成分
export const qtwist = (q, n) => { const p = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; const t = [n[0] * p, n[1] * p, n[2] * p, q[3]]; const l = Math.hypot(t[0], t[1], t[2], t[3]); return l < 1e-6 ? qid() : [t[0] / l, t[1] / l, t[2] / l, t[3] / l]; };

// 決定的乱数
export const rng = seed => { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.state = () => a; f.set = s => { a = s >>> 0; }; return f; };

// 単調3次補間（時刻 xs は昇順）。端は接線0 = 緩やかに出入りする
export function pchipTangents(xs, ys) {
  const n = xs.length, m = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i];
    const d0 = (ys[i] - ys[i - 1]) / h0, d1 = (ys[i + 1] - ys[i]) / h1;
    if (d0 * d1 > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d0 + w2 / d1); }
  }
  return m;
}
export const hermite = (y0, y1, m0, m1, h, t) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1; };
// 線分同士の最短距離（毎フレームの武器判定用）
export function segSegDist(p1, q1, p2, q2, out) {
  const d1 = vsub(q1, p1), d2 = vsub(q2, p2), r = vsub(p1, p2), a = vdot(d1, d1), e = vdot(d2, d2), f = vdot(d2, r);
  let s, t;
  if (a < 1e-9 && e < 1e-9) { s = t = 0; }
  else if (a < 1e-9) { s = 0; t = sat(f / e); }
  else {
    const c = vdot(d1, r);
    if (e < 1e-9) { t = 0; s = sat(-c / a); }
    else {
      const b = vdot(d1, d2), den = a * e - b * b;
      s = den > 1e-9 ? sat((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = sat(-c / a); } else if (t > 1) { t = 1; s = sat((b - c) / a); }
    }
  }
  const x = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], y = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  if (out) { out.s = s; out.t = t; out.p = x; out.q = y; }
  return vdist(x, y);
}
