// REALMFORGE I — TOWN ／ 共通の小道具（乱数・補間など）。ブラウザと node の両方で読める。
(function (root) {
  'use strict';
  const RF = root.RF = root.RF || {};

  // 種つきの乱数（mulberry32）
  RF.rng = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };

  // 整数座標から 0〜1 の決まった値を得る
  RF.hash2 = function (x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 1, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  };
  RF.hash3 = function (x, y, z, s) {
    return RF.hash2(x + Math.imul(z | 0, 7919), y + Math.imul(z | 0, 104729), s);
  };

  // なめらかな値ノイズ
  RF.noise = function (x, y, scale, seed) {
    const fx = x / scale, fy = y / scale;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    let tx = fx - x0, ty = fy - y0;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const a = RF.hash2(x0, y0, seed), b = RF.hash2(x0 + 1, y0, seed);
    const c = RF.hash2(x0, y0 + 1, seed), d = RF.hash2(x0 + 1, y0 + 1, seed);
    return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
  };

  RF.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  RF.lerp = function (a, b, t) { return a + (b - a) * t; };
})(typeof window !== 'undefined' ? window : globalThis);
