/* 夜光図譜 — 共通の小道具（数学・乱数・補間）。Node からも読めるよう DOM には触れない */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U = {};

  U.TAU = Math.PI * 2;
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.smooth = (a, b, v) => { const t = U.sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  /** 指数減衰で近づける（フレーム時間に依存しない追従） */
  U.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  U.dist = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; return Math.sqrt(dx * dx + dy * dy); };
  U.angDiff = (a, b) => { let d = (b - a) % U.TAU; if (d > Math.PI) d -= U.TAU; if (d < -Math.PI) d += U.TAU; return d; };
  U.dampAng = (a, b, k, dt) => a + U.angDiff(a, b) * (1 - Math.exp(-k * dt));

  U.easeOut = t => 1 - Math.pow(1 - U.sat(t), 3);
  U.easeIn = t => { t = U.sat(t); return t * t * t; };
  U.easeInOut = t => { t = U.sat(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  U.easeOutBack = t => { t = U.sat(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  U.easeOutElastic = t => {
    t = U.sat(t); if (t === 0 || t === 1) return t;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (U.TAU / 3)) + 1;
  };

  /** 種つき乱数（mulberry32） */
  U.rng = function (seed) {
    let a = seed >>> 0;
    const f = function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    f.range = (lo, hi) => lo + (hi - lo) * f();
    f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
    f.pick = arr => arr[Math.floor(f() * arr.length)];
    f.sign = () => f() < .5 ? -1 : 1;
    return f;
  };

  U.hash2 = function (x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  U.noise2 = function (x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = U.hash2(xi, yi), b = U.hash2(xi + 1, yi), c = U.hash2(xi, yi + 1), d = U.hash2(xi + 1, yi + 1);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  };
  U.fbm2 = function (x, y, oct) {
    let s = 0, a = .5, n = 0;
    for (let i = 0; i < (oct || 4); i++) { s += a * U.noise2(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= .5; }
    return s / n;
  };

  /** 線分と点の最短距離（t は線分上の割合） */
  U.segDist = function (px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? U.sat(((px - ax) * dx + (py - ay) * dy) / l2) : 0;
    const x = ax + dx * t - px, y = ay + dy * t - py;
    return { d: Math.sqrt(x * x + y * y), t };
  };

  /** Catmull-Rom で点列を滑らかな折れ線にする */
  U.spline = function (pts, step) {
    const out = [];
    const P = i => pts[U.clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const n = Math.max(2, Math.ceil(U.dist(p1[0], p1[1], p2[0], p2[1]) / (step || 20)));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([
          .5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          .5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    const last = pts[pts.length - 1];
    out.push([last[0], last[1]]);
    return out;
  };
  /** 折れ線を距離で引ける形にする */
  U.polyline = function (pts) {
    const s = new Float32Array(pts.length);
    for (let i = 1; i < pts.length; i++) s[i] = s[i - 1] + U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    const len = s[pts.length - 1];
    return {
      pts, s, len,
      at(d) {
        d = U.clamp(d, 0, len);
        let lo = 0, hi = pts.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= d) lo = m; else hi = m; }
        const t = s[hi] > s[lo] ? (d - s[lo]) / (s[hi] - s[lo]) : 0;
        const a = pts[lo], b = pts[hi];
        return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
      }
    };
  };

  U.hex = function (h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };
  U.css = function (c, a) {
    return 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + (a === undefined ? 1 : a) + ')';
  };
  U.mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /** 二分ヒープ（時刻の早い順に取り出す） */
  U.Heap = class {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(v) {
      const a = this.a; a.push(v);
      let i = a.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (a[p].t <= a[i].t) break; const q = a[p]; a[p] = a[i]; a[i] = q; i = p; }
    }
    pop() {
      const a = this.a, top = a[0], last = a.pop();
      if (a.length) {
        a[0] = last; let i = 0;
        for (;;) {
          const l = i * 2 + 1, r = l + 1; let m = i;
          if (l < a.length && a[l].t < a[m].t) m = l;
          if (r < a.length && a[r].t < a[m].t) m = r;
          if (m === i) break;
          const q = a[m]; a[m] = a[i]; a[i] = q; i = m;
        }
      }
      return top;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
