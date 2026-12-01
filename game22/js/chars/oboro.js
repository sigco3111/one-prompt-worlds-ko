/*
 * オボロ（鐘守）— 大太刀
 * 鐘ヶ峰の頂で鐘を守る面の剣士。ヒバナの流派の源流にあたる太刀筋を使う（技の組み立てはヒバナと同じ系統）。
 * 体が大きく、太刀が長い（大太刀「鳴神」）。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const base = HN.CHARS.hibana;
  HN.CHARS.oboro = Object.assign({}, base, {
    id: 'oboro',
    boss: true,
    dims: {
      ankleH: 0.082, thigh: 0.46, shin: 0.445, hipDrop: 0.066, hipW: 0.1,
      spine: 0.125, chest: 0.17, neck: 0.2, neckZ: -0.006, headY: 0.08, headC: 0.105,
      clavX: 0.028, clavY: 0.172, clavZ: 0.0, shoulderX: 0.2,
      upperArm: 0.31, foreArm: 0.275, gripX: 0.013, gripY: 0.082, gripZ: 0.0, ballFwd: 0.145,
      pivot: 'C', bodyR: 0.31,
    },
    move: { fwd: 1.8, back: 1.6, side: 1.7, dash: 4.6, ssLen: 17, ssDist: 1.0, bstep: 1.25 },
    ai: { persona: { aggr: 1.0, guard: 1.1, parry: 1.6, ss: 1.0 }, range: 2.0, prefer: { V: 1.0, H: 1.2, '6V': 0.8, '4H': 0.6, K: 0.5, '6H': 0.6 } },
    // 下段の構え：切っ先を下げ、相手を誘う
    stance: {
      hip: [0.0, -0.08, -0.02], hipR: [4, -16, 0], spine: [3, 6, 0], chest: [2, 8, 0], head: [4, 4, 0],
      fL: [-0.14, 0, -0.2, -28, 0], fR: [0.08, 0, 0.24, -6, 0],
      hR: [-2, -48, 0.40], bR: [-2, -8], eR: [0, -1, 0.2], pR: [0.55, -0.7, -0.35],
      gl: 0.14, wL: 1,
      hL: [10, -55, 0.4], bL: [0, 0], eL: [0, -1, 0], pL: [-0.6, -0.7, -0.3],
    },
    guard: {
      hip: [0.0, -0.1, -0.04], chest: [0, 4, 0],
      hR: [-12, -18, 0.38], bR: [-30, 62], eR: [0.3, 0.1, 1], pR: [0.6, -0.4, -0.4],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
