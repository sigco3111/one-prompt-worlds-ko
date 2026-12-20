/* 家系樹 ― 共通ユーティリティ（乱数・六角格子・小物）
   ブラウザでも node でも読み込めるよう、グローバル KJ に載せる。 */
(function (root) {
  'use strict';
  const KJ = root.KJ = root.KJ || {};
  const U = KJ.U = {};

  // ---- 乱数 -------------------------------------------------------------
  U.mulberry32 = function (a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // 状態に乱数の種を持たせ、保存・復帰しても同じ続きになるようにする
  U.rnd = function (S) {
    let a = S.rng | 0; a = (a + 0x6D2B79F5) | 0; S.rng = a;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  U.hash = function () {
    let h = 2166136261 >>> 0;
    for (let k = 0; k < arguments.length; k++) {
      const s = String(arguments[k]);
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      h ^= 0x9e; h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  // 引数から決まる乱数列（同じ親の組なら同じ実になる）
  U.hrand = function () { return U.mulberry32(U.hash.apply(null, arguments)); };
  U.pick = function (r, arr) { return arr[Math.floor(r() * arr.length) % arr.length]; };

  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  U.easeOut = (t) => { t = U.clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); };
  U.easeOutBack = (t) => { t = U.clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  // ---- 六角格子（odd-r 配置・とがった上向き）-----------------------------
  // 軸座標 (q, r) の6方向：東, 北東, 北西, 西, 南西, 南東
  U.DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  U.offToAx = (c, r) => [c - ((r - (r & 1)) >> 1), r];
  U.axToOff = (q, r) => [q + ((r - (r & 1)) >> 1), r];
  U.axDist = (aq, ar, bq, br) => (Math.abs(aq - bq) + Math.abs(aq + ar - bq - br) + Math.abs(ar - br)) / 2;

  U.deepCopy = (o) => JSON.parse(JSON.stringify(o));
})(typeof window !== 'undefined' ? window : globalThis);
