/*
 * リオ — 双剣
 * 南の港町の若い船乗り。二振りの曲刀で懐へ飛び込み、手数で押し切る。間合いは短い。
 * 右手は右肩まわり、左手は左肩まわりの球座標で、左右を別々に動かす。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  HN.CHARS = HN.CHARS || {};

  HN.CHARS.rio = {
    id: 'rio',
    dims: {
      ankleH: 0.078, thigh: 0.43, shin: 0.42, hipDrop: 0.062, hipW: 0.095,
      spine: 0.115, chest: 0.16, neck: 0.2, neckZ: -0.005, headY: 0.078, headC: 0.105,
      clavX: 0.028, clavY: 0.165, clavZ: 0.0, shoulderX: 0.185,
      upperArm: 0.29, foreArm: 0.255, gripX: 0.012, gripY: 0.078, gripZ: 0.0, ballFwd: 0.135,
      pivot: 'R', bodyR: 0.28,
    },
    weapons: {
      R: { kind: 'saber', hitFrom: 0.1, hitTo: 0.62, radius: 0.035, len: 0.62 },
      L: { kind: 'saber', hitFrom: 0.1, hitTo: 0.62, radius: 0.035, len: 0.62 },
    },
    move: { fwd: 2.1, back: 1.8, side: 1.95, dash: 5.3, ssLen: 14, ssDist: 1.15, bstep: 1.35 },
    hpMul: 1.0,
    ai: { persona: { aggr: 1.35, guard: 0.75, parry: 0.8, ss: 1.5 }, range: 1.3, prefer: { H: 1.6, '6H': 1.0, K: 0.7, V: 0.6, ssH: 0.6 } },
    // 低く構え、右の刀を前、左の刀は逆手ぎみに腰へ
    stance: {
      hip: [0.0, -0.12, -0.02], hipR: [6, -14, 0], spine: [6, 4, 0], chest: [6, 8, 0], head: [-2, 4, 0],
      fL: [-0.14, 0, -0.2, -30, 0], fR: [0.1, 0, 0.25, -10, 0],
      hR: [-8, -30, 0.44], bR: [-4, 14], eR: [0, -1, 0.1], pR: [0.6, -0.7, -0.3],
      gl: 0, wL: 0,
      hL: [-20, -50, 0.36], bL: [-150, -35], eL: [0, -1, 0], pL: [-0.6, -0.6, -0.3],
    },
    guard: {
      hip: [0.0, -0.14, -0.04], chest: [2, 2, 0],
      hR: [-20, -5, 0.36], bR: [-50, 55], eR: [0.4, 0, 1], hL: [20, -5, 0.36], bL: [50, 55], eL: [-0.4, 0, 1],
    },

    // 勝ち：二刀を肩にかついで、にやり
    winKeys: (S) => [
      { t: 12, e: 'out', hR: [50, 10, 0.4], bR: [120, 30], eR: [0, 1, 0], hL: [-50, 10, 0.4], bL: [-120, 30], eL: [0, 1, 0], chest: [-4, 0, 0] },
      { t: 30, e: 'io', hip: [0, -0.03, 0], hipR: [0, 0, 0], spine: [-4, 0, 0], chest: [-8, 0, 0], head: [-10, 8, 4], hR: [40, 50, 0.24], bR: [170, 40], eR: [0, 1, 0], hL: [-40, 50, 0.24], bL: [-170, 40], eL: [0, 1, 0], fL: [-0.16, 0, -0.04, -20, 0], fR: [0.14, 0, 0.06, 15, 0] },
      { t: 120, e: 'io', head: [-12, 4, 6] },
    ],
    makeMoves(stance) {
      const S = HN.stanceObj(stance);
      const tn = HN.tan, tL = tn.L, tR = tn.R, tD = tn.D, tU = tn.U;
      const B = (t, dz, ex) => HN.backToStance(stance, t, dz, ex);
      const fR = (dz, dx) => [S.fR[0] + (dx || 0), 0, S.fR[2] + dz, S.fR[3], 0];
      const fL = (dz, dx) => [S.fL[0] + (dx || 0), 0, S.fL[2] + dz, S.fL[3], 0];
      const M = {};
      const both = ['blade', 'bladeL'];

      // ---- 双つ斬り（H）：右、左と続けて ----
      M.H = {
        name: '쌍베기', cmd: 'H', len: 36, track: 30, w: 'light', swing: 5, speed: 0.95,
        keys: [
          { t: 4, e: 'out', chest: [2, 20, 3], hipR: [6, -2, 0], hR: [55, -8, 0.32], bR: [120, 6], eR: tL(120), hL: [-30, -30, 0.32], bL: [-120, -10], eL: tR(-120) },
          { t: 9, e: 'lin', root: [0, 0.12], chest: [2, -12, -2], hipR: [6, -20, 0], hR: [-25, -12, 0.5], bR: [-35, -4], eR: tL(-35), fR: fR(0.15), fL: fL(0.06) },
          { t: 12, e: 'out', hR: [-50, -14, 0.42], bR: [-90, -8], eR: tL(-90), hL: [-55, -8, 0.36], bL: [-115, 2], eL: tR(-115) },
          { t: 15, e: 'lin', chest: [2, 14, 2], hipR: [6, 0, 0], hL: [15, -10, 0.5], bL: [35, -4], eL: tR(35) },
          { t: 19, e: 'out', hL: [45, -12, 0.42], bL: [95, -6], eL: tR(95), hR: [-30, -24, 0.4], bR: [-50, 0] },
          { t: 26, e: 'io', hL: [20, -30, 0.38], bL: [60, -10] },
          B(36, 0.12),
        ],
        hits: [
          { from: 7, to: 10, dmg: 8, kind: 'H', adv: [-2, 10], react: 'L', kb: 0.12, w: 'light' },
          { from: 13, to: 17, dmg: 8, kind: 'H', limb: 'bladeL', adv: [-4, 6], react: 'M', kb: 0.22, w: 'light' },
        ],
        next: { H: { from: 8, to: 26, at: 20, id: 'HH' } },
        trail: [5, 18],
      };
      M.HH = {
        name: '연속 칼날', cmd: 'H,H', len: 40, track: 25, w: 'light', swing: 4, hidden: true, speed: 0.9,
        keys: [
          { t: 4, e: 'out', hR: [-50, -6, 0.38], bR: [-110, 6], eR: tR(-110), chest: [2, -18, -3] },
          { t: 8, e: 'lin', root: [0, 0.08], hR: [20, -10, 0.5], bR: [30, -2], eR: tR(30), chest: [2, 10, 2], fR: fR(0.1) },
          { t: 11, e: 'out', hR: [50, -12, 0.42], bR: [100, -6], eR: tR(100), hL: [40, 0, 0.36], bL: [100, 6], eL: tL(100) },
          { t: 14, e: 'lin', hL: [-10, -10, 0.5], bL: [-30, -4], eL: tL(-30), chest: [2, -14, -2] },
          { t: 18, e: 'out', hL: [-50, -12, 0.42], bL: [-95, -6], eL: tL(-95) },
          { t: 28, e: 'io', hR: [20, -24, 0.42], bR: [30, 4], hL: [-30, -30, 0.36], bL: [-80, -10] },
          B(40, 0.08),
        ],
        hits: [
          { from: 6, to: 10, dmg: 7, kind: 'H', adv: [-2, 10], react: 'L', kb: 0.1, w: 'light' },
          { from: 12, to: 16, dmg: 7, kind: 'H', limb: 'bladeL', adv: [-4, 8], react: 'M', kb: 0.2, w: 'light' },
        ],
        next: { H: { from: 8, to: 28, at: 22, id: 'HHH' } },
        trail: [4, 17],
      };
      M.HHH = {
        name: '제비 돌려베기', cmd: 'H,H,H', len: 50, track: 20, w: 'heavy', swing: 7, hidden: true,
        keys: [
          { t: 6, e: 'out', chest: [4, 30, 4], hipR: [6, 20, 0], hR: [70, 10, 0.34], bR: [140, 20], eR: tL(140), hL: [10, 10, 0.32], bL: [130, 20], eL: tL(130) },
          { t: 11, e: 'lin', root: [0, 0.2], chest: [6, -20, -4], hipR: [8, -24, 0], hR: [-20, -10, 0.52], bR: [-30, -6], eR: tL(-30), hL: [-40, -10, 0.52], bL: [-50, -6], eL: tL(-50), fR: fR(0.26), fL: fL(0.12) },
          { t: 16, e: 'out', chest: [6, -40, -5], hR: [-60, -14, 0.44], bR: [-110, -10], eR: tL(-110), hL: [-80, -14, 0.44], bL: [-130, -10], eL: tL(-130) },
          { t: 32, e: 'io', chest: [4, -20, -2], hR: [-20, -30, 0.42], bR: [-30, 0], hL: [-50, -40, 0.36], bL: [-110, -20] },
          B(50, 0.2),
        ],
        hits: [{ from: 9, to: 15, dmg: 14, kind: 'H', limbs: both, adv: [-14, 2], react: 'H', kb: 0.6, w: 'heavy', ringout: true }],
        trail: [6, 17],
      };
      // ---- 交差斬り（V）：両刀を振り下ろして交差 ----
      M.V = {
        name: '교차 베기', cmd: 'V', len: 42, track: 8, w: 'mid', swing: 9,
        charge: { at: 7, to: 'VC' },
        keys: [
          { t: 7, e: 'out', hip: [0, -0.08, -0.05], chest: [-10, 4, 0], hR: [30, 55, 0.3], bR: [30, 115], eR: tD(115), hL: [-30, 55, 0.3], bL: [-30, 115], eL: tD(115), pR: [0.6, 0.1, -0.5], pL: [-0.6, 0.1, -0.5] },
          { t: 13, e: 'lin', root: [0, 0.16], hip: [0, -0.15, 0.06], chest: [12, 0, 0], hR: [-15, 0, 0.5], bR: [-20, 5], eR: [-0.4, -0.9, 0.1], hL: [15, 0, 0.5], bL: [20, 5], eL: [0.4, -0.9, 0.1], pR: [0.6, -0.7, -0.3], pL: [-0.6, -0.6, -0.3], fR: fR(0.2), fL: fL(0.1) },
          { t: 17, e: 'out', chest: [18, 0, 0], hR: [-35, -35, 0.44], bR: [-40, -35], hL: [35, -35, 0.44], bL: [40, -35] },
          { t: 28, e: 'io', hR: [-25, -40, 0.4], bR: [-25, -20], hL: [25, -45, 0.38], bL: [30, -30] },
          B(42, 0.16),
        ],
        hits: [{ from: 11, to: 17, dmg: 18, kind: 'V', limbs: both, adv: [-6, 3], react: 'M', kb: 0.3, w: 'mid', ch: { react: 'stagger' } }],
        trail: [8, 18],
      };
      // ---- 回し蹴り（K）----
      M.K = {
        name: '돌려차기', cmd: 'K', len: 38, track: 25, w: 'mid', swing: 0,
        keys: [
          { t: 5, e: 'out', hip: [0, -0.06, 0], hipR: [0, 30, 0], chest: [-4, 20, 0], fR: [0.25, 0.3, 0.05, 40, 0] },
          { t: 10, e: 'in', hipR: [-10, -10, -10], spine: [-4, 0, -6], chest: [-14, -10, -8], fR: [0.3, 0.75, 0.45, 70, -20] },
          { t: 13, e: 'lin', hipR: [-12, -40, -14], chest: [-16, -30, -10], fR: [-0.05, 0.85, 0.7, 90, -20] },
          { t: 16, e: 'out', hipR: [-10, -55, -12], fR: [-0.3, 0.7, 0.5, 100, -10] },
          { t: 24, e: 'io', hipR: [2, -20, 0], spine: [0, 0, 0], chest: [0, 0, 0], fR: [0.0, 0.2, 0.3, 0, 0] },
          B(38, 0.08),
        ],
        hits: [{ from: 11, to: 16, dmg: 12, kind: 'K', limb: 'legR', adv: [-4, 6], react: 'H', kb: 0.55, guard: 16, w: 'mid' }],
      };
      // ---- 飛び込み斬り（→H）----
      M['6H'] = {
        name: '뛰어들어 베기', cmd: '→+H', len: 44, track: 20, w: 'mid', swing: 9,
        keys: [
          { t: 5, e: 'out', hip: [0, -0.18, -0.04], chest: [14, 10, 0], hR: [45, -20, 0.34], bR: [110, -4], eR: tL(110), hL: [-40, -30, 0.32], bL: [-130, -10] },
          { t: 11, e: 'in', root: [0, 0.6], hip: [0, -0.16, 0.08], fR: fR(0.7), fL: fL(0.45) },
          { t: 14, e: 'lin', root: [0, 0.85], chest: [8, -14, -3], hipR: [6, -22, 0], hR: [-30, -12, 0.52], bR: [-40, -6], eR: tL(-40), fR: fR(1.0), fL: fL(0.65) },
          { t: 18, e: 'out', hR: [-55, -14, 0.44], bR: [-95, -8], eR: tL(-95) },
          { t: 30, e: 'io', chest: [6, -4, 0], hR: [-20, -26, 0.42], bR: [-30, 4] },
          B(44, 0.85),
        ],
        hits: [{ from: 12, to: 17, dmg: 14, kind: 'H', adv: [-6, 4], react: 'M', kb: 0.35, w: 'mid' }],
        trail: [10, 19],
      };
      // ---- 跳び斬り（→V）----
      M['6V'] = {
        name: '도약 베기', cmd: '→+V', len: 54, track: 10, w: 'heavy', swing: 15,
        keys: [
          { t: 6, e: 'out', hip: [0, -0.2, -0.04], chest: [10, 0, 0], hR: [10, -40, 0.3], hL: [-10, -40, 0.3] },
          { t: 13, e: 'out', root: [0, 0.4], hip: [0, 0.18, 0.05], chest: [-12, 0, 0], hR: [20, 60, 0.3], bR: [15, 120], eR: tD(120), hL: [-20, 60, 0.3], bL: [-15, 120], eL: tD(120), fR: [0.1, 0.35, 0.35, 0, 30], fL: [-0.12, 0.3, 0.05, 0, 30], pR: [0.6, 0.1, -0.5], pL: [-0.6, 0.1, -0.5] },
          { t: 20, e: 'in', root: [0, 0.65], hip: [0, -0.05, 0.08], fR: fR(0.8), fL: fL(0.55) },
          { t: 22, e: 'lin', root: [0, 0.7], hip: [0, -0.22, 0.1], chest: [18, 0, 0], hR: [5, -20, 0.5], bR: [5, -15], eR: tD(-15), hL: [-5, -20, 0.5], bL: [-5, -15], eL: tD(-15), pR: [0.6, -0.7, -0.3], pL: [-0.6, -0.6, -0.3] },
          { t: 34, e: 'io', hR: [10, -40, 0.42], bR: [10, -30], hL: [-10, -45, 0.4], bL: [-10, -30] },
          B(54, 0.7),
        ],
        hits: [{ from: 18, to: 24, dmg: 22, kind: 'V', limbs: both, adv: [-12, 0], react: 'down', kb: 0.6, w: 'heavy', ringout: true }],
        trail: [14, 25],
      };
      // ---- 引き旋風（←H）----
      M['4H'] = {
        name: '당겨 선풍', cmd: '←+H', len: 46, track: 35, w: 'mid', swing: 8,
        keys: [
          { t: 6, e: 'out', root: [0, -0.2], chest: [2, 28, 4], hipR: [6, 14, 0], hR: [60, -10, 0.32], bR: [130, 0], eR: tL(130), hL: [0, -10, 0.3], bL: [120, 0], eL: tL(120), fR: fR(-0.25) },
          { t: 12, e: 'lin', root: [0, -0.42], chest: [4, -22, -4], hipR: [8, -24, 0], hR: [-30, -14, 0.5], bR: [-45, -6], eR: tL(-45), hL: [-50, -14, 0.5], bL: [-60, -6], eL: tL(-60), fL: fL(-0.45), fR: fR(-0.5) },
          { t: 17, e: 'out', chest: [4, -38, -5], hR: [-60, -16, 0.42], bR: [-110, -8], eR: tL(-110), hL: [-85, -16, 0.42], bL: [-130, -8], eL: tL(-130) },
          { t: 30, e: 'io', hR: [-20, -28, 0.42], bR: [-30, 4], hL: [-40, -40, 0.36], bL: [-100, -10] },
          B(46, -0.42),
        ],
        hits: [{ from: 10, to: 16, dmg: 12, kind: 'H', limbs: both, adv: [-6, 4], react: 'M', kb: 0.35, w: 'mid' }],
        trail: [7, 18],
      };
      // ---- 昇り双牙（←V）：浮かせ ----
      M['4V'] = {
        name: '올려치는 쌍아', cmd: '←+V', len: 50, track: 10, w: 'heavy', swing: 11,
        keys: [
          { t: 7, e: 'out', hip: [0, -0.24, -0.04], spine: [14, 0, 0], chest: [10, 0, 0], hR: [10, -70, 0.36], bR: [10, -60], eR: tU(-60), hL: [-10, -70, 0.36], bL: [-10, -60], eL: tU(-60) },
          { t: 12, e: 'in', hR: [6, -55, 0.44], bR: [6, -35], eR: tU(-35), hL: [-6, -55, 0.44], bL: [-6, -35], eL: tU(-35) },
          { t: 15, e: 'lin', root: [0, 0.2], hip: [0, -0.04, 0.06], spine: [-6, 0, 0], chest: [-10, 0, 0], hR: [0, 10, 0.5], bR: [0, 45], eR: tU(45), hL: [0, 10, 0.5], bL: [0, 45], eL: tU(45), fR: fR(0.25), fL: fL(0.12) },
          { t: 19, e: 'out', hip: [0, 0.03, 0.06], chest: [-14, 0, 0], hR: [5, 55, 0.42], bR: [5, 100], eR: tU(100), hL: [-5, 55, 0.42], bL: [-5, 100], eL: tU(100) },
          { t: 32, e: 'io', hR: [10, 30, 0.4], bR: [10, 70], hL: [-10, 30, 0.38], bL: [-10, 70] },
          B(50, 0.2),
        ],
        hits: [{ from: 13, to: 19, dmg: 15, kind: 'V', limbs: both, adv: [-14, 0], react: 'launch', launch: 5.0, kb: 0.25, w: 'heavy' }],
        trail: [10, 21],
      };
      // ---- 回転斬り（横移動中 H）----
      M.ssH = {
        name: '회전 베기', cmd: '좌우 이동 중 H', len: 40, track: 80, w: 'mid', swing: 5,
        keys: [
          { t: 4, e: 'out', hip: [0, -0.16, -0.02], chest: [2, 24, 3], hipR: [6, 10, 0], hR: [60, -16, 0.32], bR: [125, -6], eR: tL(125), hL: [0, -16, 0.3], bL: [115, -6], eL: tL(115) },
          { t: 10, e: 'lin', root: [0, 0.14], chest: [4, -18, -3], hipR: [8, -18, 0], hR: [-25, -16, 0.5], bR: [-35, -8], eR: tL(-35), hL: [-45, -16, 0.5], bL: [-55, -8], eL: tL(-55), fR: fR(0.18), fL: fL(0.08) },
          { t: 14, e: 'out', chest: [4, -34, -5], hR: [-55, -18, 0.44], bR: [-105, -10], eR: tL(-105), hL: [-80, -18, 0.42], bL: [-125, -10], eL: tL(-125) },
          { t: 26, e: 'io', hR: [-15, -28, 0.42], bR: [-25, 4], hL: [-35, -42, 0.36], bL: [-110, -20] },
          B(40, 0.14),
        ],
        hits: [
          { from: 8, to: 13, dmg: 8, kind: 'H', adv: [-6, 6], react: 'M', kb: 0.2, w: 'light' },
          { from: 10, to: 15, dmg: 8, kind: 'H', limb: 'bladeL', adv: [-6, 6], react: 'M', kb: 0.3, w: 'light' },
        ],
        trail: [5, 16],
      };
      // ---- 溜め双牙（V 長押し）：ガード不能の両手突き ----
      M.VC = {
        name: '쌍아', cmd: 'V 길게 누르기', len: 64, track: 6, w: 'heavy', swing: 36, glow: [6, 40],
        keys: [
          { t: 10, e: 'out', hip: [0, -0.2, -0.1], chest: [6, 0, 0], hR: [60, -50, 0.28], bR: [10, -10], eR: [0, -1, 0], hL: [-60, -50, 0.28], bL: [-10, -10], eL: [0, -1, 0] },
          { t: 32, e: 'io', hip: [0, -0.22, -0.11] },
          { t: 36, e: 'in', root: [0, 0.3] },
          { t: 40, e: 'lin', root: [0, 0.95], hip: [0, -0.16, 0.12], chest: [12, 0, 0], hR: [-10, -15, 0.58], bR: [-5, -5], hL: [10, -15, 0.58], bL: [5, -5], fR: fR(1.1), fL: fL(0.75) },
          { t: 45, e: 'out', root: [0, 1.0] },
          { t: 54, e: 'io', hR: [-10, -30, 0.44], bR: [-5, 10], hL: [-20, -50, 0.36], bL: [-120, -30] },
          B(64, 1.0),
        ],
        hits: [{ from: 38, to: 45, dmg: 36, kind: 'X', limbs: both, adv: [0, 0], react: 'down', kb: 0.85, w: 'heavy', ringout: true }],
        trail: [36, 46],
      };
      // ---- 投げ（H+G）：つかんで膝、蹴り飛ばす ----
      M.throw = {
        name: '무릎차기 내리찍기', cmd: 'H+G', len: 42, w: 'light', swing: 0,
        throw: { from: 7, to: 11, range: 1.0 }, throwTo: 'throwHit',
        keys: [
          { t: 7, e: 'out', root: [0, 0.12], chest: [6, -8, 0], hL: [5, -10, 0.55], bL: [-150, -40], fR: fR(0.1) },
          { t: 11, e: 'io' },
          B(42, 0.12),
        ],
      };
      M.throwHit = {
        name: '무릎차기 내리찍기', len: 54, w: 'heavy', hidden: true,
        hold: (t) => [0, t < 26 ? 0.5 : 0.5 + (t - 26) * 0.01],
        impact: { at: 29, dmg: 22, kb: 0.85 },
        keys: [
          { t: 6, e: 'out', hL: [0, -5, 0.4], chest: [4, -6, 0] },
          { t: 12, e: 'out3', fR: [0.08, 0.45, 0.32, 0, 10], chest: [10, -4, 0], hip: [0, -0.04, 0.03] },
          { t: 16, e: 'io', fR: [0.08, 0.15, 0.2, 0, 0] },
          { t: 20, e: 'out3', fR: [0.08, 0.45, 0.32, 0, 10], chest: [10, -4, 0] },
          { t: 25, e: 'in', fR: [0.06, 0.25, 0.25, 0, -10], chest: [-4, 0, 0] },
          { t: 29, e: 'out3', fR: [0.06, 0.6, 0.72, 0, -55], chest: [-14, 0, 0], hL: [0, -20, 0.5] },
          { t: 36, e: 'io', fR: [0.06, 0.2, 0.32, 0, 0] },
          B(54, 0.06),
        ],
      };
      // ---- 奥義「乱れ燕」----
      const rs = (t) => [{ t: t - 3, e: 'out', hR: [55, 12, 0.34], bR: [120, 22], eR: tL(120), chest: [2, 18, 2] }, { t, e: 'lin', hR: [-30, -10, 0.5], bR: [-55, -10], eR: tL(-55), chest: [4, -16, -3] }];
      const ls = (t) => [{ t: t - 3, e: 'out', hL: [-55, 12, 0.34], bL: [-120, 22], eL: tR(-120), chest: [2, -18, -2] }, { t, e: 'lin', hL: [30, -10, 0.5], bL: [55, -10], eL: tR(55), chest: [4, 16, 3] }];
      M.super = {
        name: '오의·난무하는 제비', cmd: 'H+V(기가 가득 찼을 때)', len: 100, track: 40, w: 'heavy', swing: 6,
        keys: [
          { t: 4, e: 'out', hip: [0, -0.2, -0.06], chest: [12, 10, 0], hR: [50, -20, 0.34], bR: [120, -4], eR: tL(120), hL: [-50, -20, 0.34], bL: [-120, -4], eL: tR(-120) },
          { t: 10, e: 'lin', root: [0, 1.0], hR: [-30, -12, 0.52], bR: [-40, -6], eR: tL(-40), hL: [30, -12, 0.52], bL: [40, -6], eL: tR(40), fR: fR(1.15), fL: fL(0.8) },
          ...rs(18), ...ls(24), ...rs(30), ...ls(36), ...rs(42),
          { t: 52, e: 'out', hip: [0, -0.06, -0.05], chest: [-10, 0, 0], hR: [30, 55, 0.3], bR: [30, 115], eR: tD(115), hL: [-30, 55, 0.3], bL: [-30, 115], eL: tD(115), pR: [0.6, 0.1, -0.5], pL: [-0.6, 0.1, -0.5] },
          { t: 58, e: 'lin', root: [0, 1.2], hip: [0, -0.16, 0.06], chest: [16, 0, 0], hR: [-25, -20, 0.5], bR: [-30, -15], eR: [-0.4, -0.9, 0.1], hL: [25, -20, 0.5], bL: [30, -15], eL: [0.4, -0.9, 0.1], pR: [0.6, -0.7, -0.3], pL: [-0.6, -0.6, -0.3], fR: fR(1.35), fL: fL(1.0) },
          { t: 72, e: 'io', hR: [-25, -40, 0.42], bR: [-25, -20], hL: [25, -45, 0.38], bL: [30, -30] },
          B(100, 1.2),
        ],
        hits: [
          { from: 8, to: 12, dmg: 10, kind: 'H', adv: [-20, 40], react: 'stagger', kb: 0.02, w: 'mid' },
          { from: 16, to: 19, dmg: 5, kind: 'H', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 22, to: 25, dmg: 5, kind: 'H', limb: 'bladeL', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 28, to: 31, dmg: 5, kind: 'H', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 34, to: 37, dmg: 5, kind: 'H', limb: 'bladeL', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 40, to: 43, dmg: 6, kind: 'H', adv: [-20, 40], react: 'stagger', kb: 0.0, w: 'mid', req: 0 },
          { from: 56, to: 62, dmg: 24, kind: 'V', limbs: both, adv: [-30, 0], react: 'down', kb: 1.0, w: 'heavy', ringout: true, req: 0 },
        ],
        trail: [6, 62],
      };
      return M;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
