'use strict';
/* ほねおこし ― 共通の小道具（DOM に触れない。node からも読める） */
(function (root) {
  const HO = root.HO = root.HO || {};
  const U = HO.U = {};
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.smooth = (a, b, v) => { const t = U.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  U.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  U.hyp = Math.hypot;
  U.TAU = Math.PI * 2;
  U.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /* 点列を通る曲線を、一定の間隔で取り直す */
  U.curve = function (pts, step) {
    const raw = [];
    const P = [];
    const n = pts.length;
    P.push([2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]);
    for (const p of pts) P.push(p);
    P.push([2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]);
    const knotS = [0];
    let s = 0, px = pts[0][0], py = pts[0][1];
    raw.push([px, py, 0]);
    for (let i = 1; i < P.length - 2; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2];
      // 求心型 Catmull-Rom（急な曲がりでも膨らまない）
      const t0 = 0;
      const t1 = t0 + Math.sqrt(U.hyp(b[0] - a[0], b[1] - a[1]));
      const t2 = t1 + Math.sqrt(U.hyp(c[0] - b[0], c[1] - b[1]));
      const t3 = t2 + Math.sqrt(U.hyp(d[0] - c[0], d[1] - c[1]));
      const N = 48;
      for (let j = 1; j <= N; j++) {
        const t = t1 + (t2 - t1) * j / N;
        const f = (k) => {
          const A1 = (t1 - t) / (t1 - t0) * a[k] + (t - t0) / (t1 - t0) * b[k];
          const A2 = (t2 - t) / (t2 - t1) * b[k] + (t - t1) / (t2 - t1) * c[k];
          const A3 = (t3 - t) / (t3 - t2) * c[k] + (t - t2) / (t3 - t2) * d[k];
          const B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2;
          const B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3;
          return (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2;
        };
        const x = f(0), y = f(1);
        s += U.hyp(x - px, y - py);
        px = x; py = y;
        raw.push([x, y, s]);
      }
      knotS.push(s);
    }
    const out = [];
    const total = s;
    const m = Math.max(2, Math.round(total / step));
    let j = 0;
    for (let i = 0; i <= m; i++) {
      const q = total * i / m;
      while (j < raw.length - 2 && raw[j + 1][2] < q) j++;
      const A = raw[j], B = raw[j + 1];
      const f = B[2] > A[2] ? (q - A[2]) / (B[2] - A[2]) : 0;
      out.push({ x: A[0] + (B[0] - A[0]) * f, y: A[1] + (B[1] - A[1]) * f, s: q, tx: 0, ty: 0 });
    }
    for (let i = 0; i <= m; i++) {
      const A = out[Math.max(0, i - 1)], B = out[Math.min(m, i + 1)];
      const l = U.hyp(B.x - A.x, B.y - A.y) || 1;
      out[i].tx = (B.x - A.x) / l; out[i].ty = (B.y - A.y) / l;
    }
    return { pts: out, len: total, knotS, step: total / m };
  };
  U.segDist = function (px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return U.hyp(px - ax - dx * t, py - ay - dy * t);
  };
  /* 0〜255 の列を、同じ値の続きをまとめて文字列にする（保存用） */
  U.packBytes = function (a) {
    const out = [];
    let i = 0;
    while (i < a.length) {
      const v = a[i];
      let n = 1;
      while (n < 255 && i + n < a.length && a[i + n] === v) n++;
      out.push(n, v);
      i += n;
    }
    let s = '';
    for (let k = 0; k < out.length; k += 8190) s += String.fromCharCode.apply(null, out.slice(k, k + 8190));
    return btoa(s);
  };
  U.unpackBytes = function (str, a) {
    const s = atob(str);
    let p = 0;
    for (let i = 0; i + 1 < s.length; i += 2) {
      const n = s.charCodeAt(i), v = s.charCodeAt(i + 1);
      for (let k = 0; k < n && p < a.length; k++) a[p++] = v;
    }
    return p === a.length;
  };
})(typeof window !== 'undefined' ? window : globalThis);
