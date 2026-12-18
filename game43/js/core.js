/* しおまち便 ― 共通の道具（数学・乱数・ノイズ・時刻の書式）
 * ブラウザでは window.SM、node では globalThis.SM に載せる。 */
(function (root) {
  'use strict';
  const SM = root.SM || (root.SM = {});

  const U = {};
  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.invLerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
  U.smooth = (t) => t * t * (3 - 2 * t);
  U.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  U.easeIn = (t) => t * t * t;
  U.easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  U.easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  U.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  U.TAU = Math.PI * 2;

  // 乱数（mulberry32）
  U.rng = function (seed) {
    let a = seed >>> 0;
    const f = function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.range = (a0, b0) => a0 + (b0 - a0) * f();
    f.int = (a0, b0) => Math.floor(a0 + (b0 - a0 + 1) * f());
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    return f;
  };
  U.hashStr = function (s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  // 値ノイズ（2D、なめらか）
  U.makeNoise = function (seed) {
    const r = U.rng(seed);
    const N = 256, perm = new Uint8Array(N * 2), val = new Float32Array(N);
    for (let i = 0; i < N; i++) { perm[i] = i; val[i] = r(); }
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    for (let i = 0; i < N; i++) perm[N + i] = perm[i];
    const v = (ix, iy) => val[perm[(perm[ix & 255] + iy) & 511] & 255];
    function n2(x, y) {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = v(ix, iy), b = v(ix + 1, iy), c = v(ix, iy + 1), d = v(ix + 1, iy + 1);
      return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
    }
    n2.fbm = function (x, y, oct) {
      let s = 0, amp = 0.5, f = 1, norm = 0;
      for (let i = 0; i < (oct || 4); i++) { s += amp * n2(x * f, y * f); norm += amp; amp *= 0.5; f *= 2.03; }
      return s / norm;
    };
    return n2;
  };

  // 時刻（分）→「7:05」
  U.fmt = function (min) {
    const m = Math.round(min);
    const h = Math.floor(m / 60), mm = ((m % 60) + 60) % 60;
    return h + ':' + (mm < 10 ? '0' : '') + mm;
  };
  // 所要時間（分）→「1時間20分」
  U.fmtDur = function (min) {
    const m = Math.max(0, Math.round(min));
    const h = Math.floor(m / 60), mm = m % 60;
    if (h === 0) return mm + "분";
    if (mm === 0) return h + "시간";
    return h + "시간 " + mm + "분";
  };

  // 色
  U.hex = function (h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  U.rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  U.mix = (c1, c2, t) => [U.lerp(c1[0], c2[0], t), U.lerp(c1[1], c2[1], t), U.lerp(c1[2], c2[2], t)];

  // 折れ線：長さと位置
  U.polyLen = function (pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return cum;
  };
  U.polyAt = function (pts, cum, s) {
    const L = cum[cum.length - 1];
    if (s <= 0) { const dx = pts[1][0] - pts[0][0], dy = pts[1][1] - pts[0][1]; return [pts[0][0], pts[0][1], Math.atan2(dy, dx)]; }
    if (s >= L) { const n = pts.length; const dx = pts[n - 1][0] - pts[n - 2][0], dy = pts[n - 1][1] - pts[n - 2][1]; return [pts[n - 1][0], pts[n - 1][1], Math.atan2(dy, dx)]; }
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    const t = (s - cum[lo]) / (cum[hi] - cum[lo] || 1);
    const x = pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t;
    const y = pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t;
    return [x, y, Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0])];
  };
  // Catmull-Rom で通過点をなめらかにつなぐ
  U.spline = function (ctrl, perSeg) {
    const out = [];
    const n = ctrl.length;
    const P = (i) => ctrl[U.clamp(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const k = Math.max(4, Math.round(perSeg || segLen / 8));
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push([ctrl[n - 1][0], ctrl[n - 1][1]]);
    return out;
  };

  U.deepClone = (o) => JSON.parse(JSON.stringify(o));

  SM.U = U;
  if (typeof module !== 'undefined' && module.exports) module.exports = SM;
})(typeof window !== 'undefined' ? window : globalThis);
