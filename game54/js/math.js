/* 月まで、みずきり ― 数学の小道具
   座標系：x=東、y=上、z=南（北は -z）。方位 h は北が 0、東が +90°。 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M = {};

  M.TAU = Math.PI * 2;
  M.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  M.sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  M.lerp = (a, b, t) => a + (b - a) * t;
  M.smooth = (a, b, v) => { const t = M.sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  M.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  M.wrap = a => { a = (a + Math.PI) % M.TAU; if (a < 0) a += M.TAU; return a - Math.PI; };
  M.dampAng = (a, b, k, dt) => a + M.wrap(b - a) * (1 - Math.exp(-k * dt));
  M.dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  M.heading = (dx, dz) => Math.atan2(dx, -dz);
  M.dirX = h => Math.sin(h);
  M.dirZ = h => -Math.cos(h);
  M.easeOut = t => 1 - Math.pow(1 - M.sat(t), 3);
  M.easeIO = t => { t = M.sat(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  M.backOut = t => { t = M.sat(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  M.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  function hash3(x, y, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  M.noise3 = function (x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let u = x - xi, v = y - yi, w = z - zi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const L = M.lerp;
    return L(
      L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
  };

  /* 4x4 行列（列優先） */
  M.mul = function (a, b, o) {
    o = o || new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b0 + a[r + 4] * b1 + a[r + 8] * b2 + a[r + 12] * b3;
    }
    return o;
  };
  M.persp = function (fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f);
    return o;
  };
  M.norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  M.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  M.dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  M.lookAt = function (e, c, up) {
    const f = M.norm([c[0] - e[0], c[1] - e[1], c[2] - e[2]]);
    const s = M.norm(M.cross(f, up)), u = M.cross(s, f), o = new Float32Array(16);
    o[0] = s[0]; o[4] = s[1]; o[8] = s[2];
    o[1] = u[0]; o[5] = u[1]; o[9] = u[2];
    o[2] = -f[0]; o[6] = -f[1]; o[10] = -f[2];
    o[12] = -M.dot(s, e); o[13] = -M.dot(u, e); o[14] = M.dot(f, e); o[15] = 1;
    return o;
  };
  /* 位置・回転（Y→X→Z）・拡大 */
  M.trs = function (x, y, z, ry, rx, rz, sx, sy, sz) {
    const cy = Math.cos(ry || 0), Sy = Math.sin(ry || 0), cx = Math.cos(rx || 0), Sx = Math.sin(rx || 0), cz = Math.cos(rz || 0), Sz = Math.sin(rz || 0);
    if (sx === undefined) sx = 1; if (sy === undefined) sy = sx; if (sz === undefined) sz = sx;
    const o = new Float32Array(16);
    o[0] = (cy * cz + Sy * Sx * Sz) * sx; o[1] = cx * Sz * sx; o[2] = (-Sy * cz + cy * Sx * Sz) * sx;
    o[4] = (-cy * Sz + Sy * Sx * cz) * sy; o[5] = cx * cz * sy; o[6] = (Sy * Sz + cy * Sx * cz) * sy;
    o[8] = Sy * cx * sz; o[9] = -Sx * sz; o[10] = cy * cx * sz;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1;
    return o;
  };
  M.xf = (m, x, y, z) => {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w];
  };

  if (typeof module !== 'undefined') module.exports = MK;
})(typeof window !== 'undefined' ? window : globalThis);
