/*
 * ガルムント — 大剣
 * 北の滅びた騎士団の最後の騎士。重く、遅く、届く。一撃で流れを変える。
 * 一部の技は出だしに「鎧」（軽い攻撃でひるまない）がある。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  HN.CHARS = HN.CHARS || {};
  const T = () => HN.tan;

  HN.CHARS.garmund = {
    id: 'garmund',
    dims: {
      ankleH: 0.085, thigh: 0.48, shin: 0.46, hipDrop: 0.07, hipW: 0.11,
      spine: 0.13, chest: 0.18, neck: 0.21, neckZ: -0.01, headY: 0.08, headC: 0.11,
      clavX: 0.03, clavY: 0.18, clavZ: 0.0, shoulderX: 0.215,
      upperArm: 0.32, foreArm: 0.285, gripX: 0.014, gripY: 0.088, gripZ: 0.0, ballFwd: 0.15,
      pivot: 'C', bodyR: 0.36,
    },
    weapons: {
      R: { kind: 'greatsword', hitFrom: 0.22, hitTo: 1.36, radius: 0.055, len: 1.36 },
    },
    move: { fwd: 1.5, back: 1.3, side: 1.35, dash: 4.0, ssLen: 19, ssDist: 0.88, bstep: 1.0 },
    hpMul: 1.15, guardMul: 0.8, dmgMul: 1.12,
    ai: { persona: { aggr: 0.8, guard: 1.3, parry: 0.8, ss: 0.7 }, range: 2.15, armorVs: 1, prefer: { H: 1.2, K: 1.2, V: 0.6, '6V': 0.8, '6H': 0.6, '4H': 0.6 } },
    // 前に左足、右腰に剣を構え、切っ先は相手へ
    stance: {
      hip: [0.0, -0.1, -0.03], hipR: [6, 20, 0], spine: [4, -6, 0], chest: [4, -12, 0], head: [0, -6, 0],
      fL: [-0.15, 0, 0.27, 4, 0], fR: [0.17, 0, -0.25, 32, 0],
      hR: [24, -42, 0.40], bR: [-6, 20], eR: [0, -1, 0.1], pR: [0.6, -0.6, -0.4],
      gl: 0.17, wL: 1,
      hL: [-10, -55, 0.4], bL: [0, 0], eL: [0, -1, 0], pL: [-0.6, -0.6, -0.3],
    },
    guard: {
      hip: [0.0, -0.12, -0.05], chest: [2, -4, 0],
      hR: [10, -10, 0.36], bR: [-40, 58], eR: [0.4, 0.1, 1], pR: [0.7, -0.3, -0.4],
    },

    // 勝ち：大剣を前の地面に突き立て、柄頭に両手を重ねる
    winKeys: (S) => [
      { t: 16, e: 'out', hR: [0, 30, 0.3], bR: [0, 70], eR: [0, 0, 1], chest: [-10, 0, 0] },
      { t: 30, e: 'in', hip: [0, -0.04, 0.02], hipR: [0, 0, 0], spine: [4, 0, 0], chest: [4, 0, 0], head: [-4, 0, 0], hR: [0, -18, 0.46], bR: [0, -86], eR: [0, 0, 1], gl: 0.12, fL: [-0.16, 0, 0.0, 0, 0], fR: [0.16, 0, 0.0, 0, 0] },
      { t: 120, e: 'io', head: [-8, 0, 0], chest: [0, 0, 0] },
    ],
    makeMoves(stance) {
      const S = HN.stanceObj(stance);
      const tn = T();
      const B = (t, dz, ex) => HN.backToStance(stance, t, dz, ex);
      const fR = (dz, dx) => [S.fR[0] + (dx || 0), 0, S.fR[2] + dz, S.fR[3], 0];
      const fL = (dz, dx) => [S.fL[0] + (dx || 0), 0, S.fL[2] + dz, S.fL[3], 0];
      const M = {};

      // ---- 薙ぎ払い（H）：体ごとひねる大きな水平 ----
      M.H = {
        name: '휩쓸기', cmd: 'H', len: 54, track: 35, w: 'heavy', swing: 14, speed: 1.12,
        keys: [
          { t: 10, e: 'out', hip: [0.04, -0.13, -0.08], hipR: [6, 40, 0], spine: [4, 14, 0], chest: [2, 34, 4], head: [0, -20, 0], hR: [78, -6, 0.34], bR: [160, 8], eR: tn.L(160), pR: [0.8, -0.3, -0.3] },
          { t: 16, e: 'in', hip: [0.02, -0.14, 0.0], hipR: [6, 22, 0], chest: [2, 22, 2], hR: [62, -8, 0.46], bR: [110, 2], eR: tn.L(110) },
          { t: 20, e: 'lin', root: [0, 0.22], hip: [-0.02, -0.16, 0.08], hipR: [8, -10, 0], spine: [6, -8, 0], chest: [4, -16, -3], head: [0, 10, 0], hR: [8, -14, 0.6], bR: [10, -4], eR: tn.L(10), pR: [0.6, -0.6, -0.4], fL: fL(0.3), fR: fR(0.12) },
          { t: 25, e: 'out', hip: [-0.04, -0.15, 0.08], hipR: [8, -34, 0], spine: [6, -14, 0], chest: [4, -38, -5], hR: [-62, -14, 0.5], bR: [-110, -8], eR: tn.L(-110) },
          { t: 36, e: 'io', hR: [-55, -22, 0.46], bR: [-85, -14], chest: [6, -30, -4], hipR: [6, -26, 0] },
          B(54, 0.22),
        ],
        hits: [{ from: 18, to: 24, dmg: 28, kind: 'H', adv: [-7, 2], react: 'H', kb: 0.55, kbB: 0.55, w: 'heavy', ringout: true, guard: 30 }],
        next: { H: { from: 10, to: 36, at: 30, id: 'HH' } },
        trail: [15, 26],
      };
      M.HH = {
        name: '되돌려 휩쓸기', cmd: 'H,H', len: 56, track: 25, w: 'heavy', swing: 8, hidden: true,
        keys: [
          { t: 6, e: 'out', hR: [-72, -10, 0.44], bR: [-150, 4], eR: tn.R(-150), chest: [2, -40, -5], hipR: [6, -34, 0] },
          { t: 12, e: 'in', hR: [-40, -12, 0.54], bR: [-70, 0], eR: tn.R(-70), chest: [2, -16, -2] },
          { t: 15, e: 'lin', root: [0, 0.1], hR: [12, -14, 0.6], bR: [15, -4], eR: tn.R(15), chest: [4, 14, 3], hipR: [6, 10, 0], fL: fL(0.12), fR: fR(0.05) },
          { t: 20, e: 'out', hR: [62, -14, 0.5], bR: [110, -8], eR: tn.R(110), chest: [4, 36, 5], hipR: [8, 28, 0] },
          { t: 34, e: 'io', hR: [55, -24, 0.46], bR: [80, -16], chest: [4, 28, 4] },
          B(56, 0.1),
        ],
        hits: [{ from: 13, to: 19, dmg: 22, kind: 'H', adv: [-10, 0], react: 'down', kb: 0.6, kbB: 0.55, w: 'heavy', ringout: true, guard: 28 }],
        trail: [10, 21],
      };
      // ---- 兜割り（V）：振りかぶって叩きつける ----
      M.V = {
        name: '투구 가르기', cmd: 'V', len: 60, track: 6, w: 'heavy', swing: 18, speed: 1.08,
        charge: { at: 9, to: 'VC' },
        keys: [
          { t: 12, e: 'out', hip: [0, -0.06, -0.07], hipR: [-4, 10, 0], spine: [-6, 0, 0], chest: [-14, 0, 0], head: [-6, 0, 0], hR: [8, 66, 0.28], bR: [6, 140], eR: tn.D(140), pR: [0.6, 0.2, -0.6] },
          { t: 19, e: 'in', hR: [4, 76, 0.34], bR: [3, 100], eR: tn.D(100) },
          { t: 24, e: 'lin', root: [0, 0.24], hip: [0, -0.18, 0.1], hipR: [10, -6, 0], spine: [10, 0, 0], chest: [18, -2, 0], head: [6, 0, 0], hR: [0, 0, 0.6], bR: [0, 6], eR: tn.D(6), pR: [0.6, -0.6, -0.4], fL: fL(0.32), fR: fR(0.12) },
          { t: 28, e: 'out', hip: [0, -0.22, 0.12], spine: [14, 0, 0], chest: [24, 0, 0], hR: [0, -42, 0.52], bR: [0, -40], eR: tn.D(-40) },
          { t: 42, e: 'io', hR: [2, -44, 0.5], bR: [0, -36], chest: [20, 0, 0] },
          B(60, 0.24),
        ],
        hits: [{ from: 22, to: 28, dmg: 36, kind: 'V', adv: [-11, 4], react: 'H', kb: 0.65, kbB: 0.6, w: 'heavy', ringout: true, guard: 38, ch: { react: 'down' } }],
        trail: [18, 29], quake: 28,
      };
      // ---- 肩当て（K）：体ごとぶつかる。ガードを大きく削る ----
      M.K = {
        name: '어깨치기', cmd: 'K', len: 42, track: 18, w: 'mid', swing: 0, armor: [3, 14],
        keys: [
          { t: 6, e: 'out', hip: [0, -0.14, -0.06], hipR: [6, 40, 0], chest: [8, 30, 6], hRd: [20, -6, -0.08], bRd: [10, -10] },
          { t: 14, e: 'out3', root: [0, 0.55], hip: [0, -0.16, 0.1], hipR: [8, 55, 4], spine: [10, 10, 0], chest: [14, 34, 8], fL: fL(0.6), fR: fR(0.42) },
          { t: 20, e: 'lin', root: [0, 0.62] },
          { t: 30, e: 'io', hipR: [6, 30, 0], chest: [6, 10, 2] },
          B(42, 0.62),
        ],
        hits: [{ from: 12, to: 18, dmg: 14, kind: 'K', limb: 'body', adv: [2, 8], react: 'H', kb: 0.6, kbB: 0.5, guard: 34, w: 'mid' }],
      };
      // ---- 旋風（→H）：踏み込みながらの大回し。出だしに鎧 ----
      M['6H'] = {
        name: '선풍', cmd: '→+H', len: 66, track: 30, w: 'heavy', swing: 22, armor: [6, 24],
        keys: [
          { t: 12, e: 'out', hip: [0.05, -0.16, -0.1], hipR: [8, 55, 0], spine: [6, 18, 0], chest: [4, 40, 6], head: [0, -30, 0], ry: 20, hR: [85, -10, 0.34], bR: [175, 4], eR: tn.L(175), pR: [0.8, -0.3, -0.3] },
          { t: 22, e: 'in', ry: 10, hR: [70, -12, 0.5], bR: [125, 0], eR: tn.L(125), chest: [4, 26, 4], hipR: [8, 30, 0] },
          { t: 26, e: 'lin', root: [0, 0.4], ry: -20, hip: [-0.02, -0.18, 0.1], hR: [10, -16, 0.62], bR: [15, -6], eR: tn.L(15), chest: [6, -14, -4], hipR: [8, -6, 0], spine: [8, -6, 0], fL: fL(0.5), fR: fR(0.3) },
          { t: 31, e: 'out', ry: -50, hR: [-70, -16, 0.52], bR: [-125, -8], eR: tn.L(-125), chest: [6, -40, -6], hipR: [8, -34, 0] },
          { t: 46, e: 'io', ry: -30, hR: [-60, -26, 0.48], bR: [-95, -18], chest: [6, -30, -4] },
          B(66, 0.4),
        ],
        hits: [{ from: 24, to: 31, dmg: 30, kind: 'H', adv: [-14, 0], react: 'down', kb: 0.8, kbB: 0.6, w: 'heavy', ringout: true, guard: 40 }],
        trail: [20, 33],
      };
      // ---- 突進突き（→V）：鎧つきで踏み込む ----
      M['6V'] = {
        name: '돌진 찌르기', cmd: '→+V', len: 58, track: 5, w: 'heavy', swing: 18, armor: [6, 20],
        keys: [
          { t: 10, e: 'out', hip: [0, -0.12, -0.1], hipR: [4, 30, 0], chest: [4, 20, 0], hR: [20, -30, 0.26], bR: [2, 4], eR: [0, -1, 0] },
          { t: 18, e: 'in', root: [0, 0.3], hR: [10, -22, 0.36], bR: [0, 2] },
          { t: 23, e: 'lin', root: [0, 0.85], hip: [0, -0.18, 0.12], hipR: [8, 10, 0], spine: [10, 0, 0], chest: [8, 0, 0], hR: [0, -12, 0.66], bR: [0, -2], fL: fL(0.95), fR: fR(0.62) },
          { t: 28, e: 'out', root: [0, 0.92], hR: [0, -10, 0.68] },
          { t: 40, e: 'io', hR: [8, -28, 0.5], bR: [-4, 10] },
          B(58, 0.92),
        ],
        hits: [{ from: 21, to: 28, dmg: 28, kind: 'T', adv: [-14, 2], react: 'H', kb: 0.85, w: 'heavy', ringout: true, guard: 30 }],
        trail: [18, 29],
      };
      // ---- 引き薙ぎ（←H）----
      M['4H'] = {
        name: '당겨 휩쓸기', cmd: '←+H', len: 52, track: 35, w: 'heavy', swing: 12,
        keys: [
          { t: 8, e: 'out', root: [0, -0.2], hR: [74, -10, 0.36], bR: [150, 4], eR: tn.L(150), chest: [2, 30, 4], hipR: [6, 34, 0], fR: fR(-0.25) },
          { t: 15, e: 'in', root: [0, -0.4], hR: [55, -12, 0.48], bR: [100, 0], eR: tn.L(100) },
          { t: 19, e: 'lin', root: [0, -0.46], hR: [0, -14, 0.6], bR: [0, -4], eR: tn.L(0), chest: [4, -14, -3], hipR: [6, -10, 0], fL: fL(-0.4), fR: fR(-0.55) },
          { t: 24, e: 'out', hR: [-62, -14, 0.5], bR: [-110, -8], eR: tn.L(-110), chest: [4, -34, -5] },
          { t: 34, e: 'io', hR: [-55, -22, 0.46], bR: [-85, -14] },
          B(52, -0.46),
        ],
        hits: [{ from: 17, to: 23, dmg: 22, kind: 'H', adv: [-8, 2], react: 'H', kb: 0.5, kbB: 0.5, w: 'heavy', guard: 24 }],
        trail: [14, 25],
      };
      // ---- 跳ね上げ（←V）：浮かせ ----
      M['4V'] = {
        name: '튕겨 올리기', cmd: '←+V', len: 62, track: 10, w: 'heavy', swing: 16,
        keys: [
          { t: 10, e: 'out', hip: [0, -0.24, -0.06], hipR: [10, 20, 0], spine: [14, 0, 0], chest: [12, 6, 0], hR: [18, -64, 0.42], bR: [10, -55], eR: tn.U(-55) },
          { t: 18, e: 'in', hR: [10, -54, 0.5], bR: [5, -34], eR: tn.U(-34) },
          { t: 22, e: 'lin', root: [0, 0.22], hip: [0, -0.08, 0.08], hipR: [-4, 4, 0], spine: [-4, 0, 0], chest: [-8, 0, 0], hR: [2, 10, 0.6], bR: [0, 42], eR: tn.U(42), fL: fL(0.3), fR: fR(0.12) },
          { t: 27, e: 'out', hip: [0, -0.02, 0.06], hR: [0, 56, 0.5], bR: [0, 100], eR: tn.U(100), chest: [-14, 0, 0], spine: [-6, 0, 0] },
          { t: 42, e: 'io', hR: [0, 42, 0.44], bR: [0, 78], chest: [-8, 0, 0] },
          B(62, 0.22),
        ],
        hits: [{ from: 20, to: 26, dmg: 22, kind: 'V', adv: [-18, 0], react: 'launch', launch: 5.6, kb: 0.25, w: 'heavy' }],
        trail: [16, 28],
      };
      // ---- 回り薙ぎ（横移動中 H）----
      M.ssH = {
        name: '돌며 휩쓸기', cmd: '좌우 이동 중 H', len: 50, track: 70, w: 'heavy', swing: 10,
        keys: [
          { t: 6, e: 'out', hR: [72, -16, 0.38], bR: [140, -4], eR: tn.L(140), chest: [2, 30, 4], hipR: [6, 30, 0], hip: [0, -0.16, -0.02] },
          { t: 13, e: 'in', hR: [50, -18, 0.5], bR: [90, -6], eR: tn.L(90) },
          { t: 17, e: 'lin', root: [0, 0.14], hR: [-5, -20, 0.6], bR: [-10, -10], eR: tn.L(-10), chest: [6, -18, -3], hipR: [8, -14, 0], hip: [0, -0.18, 0.06], fL: fL(0.2), fR: fR(0.08) },
          { t: 22, e: 'out', hR: [-62, -18, 0.5], bR: [-110, -10], eR: tn.L(-110), chest: [6, -36, -5] },
          { t: 34, e: 'io', hR: [-50, -24, 0.46], bR: [-80, -12] },
          B(50, 0.14),
        ],
        hits: [{ from: 15, to: 21, dmg: 22, kind: 'H', adv: [-12, 2], react: 'H', kb: 0.55, w: 'heavy', ringout: true, guard: 26 }],
        trail: [12, 23],
      };
      // ---- 溜め大断（V 長押し）：ガード不能・鎧つき ----
      M.VC = {
        name: '대베기', cmd: 'V 길게 누르기', len: 80, track: 6, w: 'heavy', swing: 44, glow: [6, 48], armor: [4, 46],
        keys: [
          { t: 14, e: 'out', hip: [0, -0.05, -0.1], hipR: [-6, 10, 0], spine: [-8, 0, 0], chest: [-18, 0, 0], head: [-6, 0, 0], hR: [8, 78, 0.27], bR: [6, 150], eR: tn.D(150), pR: [0.6, 0.2, -0.6] },
          { t: 40, e: 'io', hip: [0, -0.08, -0.11], chest: [-20, 0, 0], hR: [8, 80, 0.26], bR: [6, 154] },
          { t: 45, e: 'in', hR: [4, 74, 0.36], bR: [3, 104], eR: tn.D(104) },
          { t: 49, e: 'lin', root: [0, 0.36], hip: [0, -0.2, 0.12], hipR: [10, -6, 0], spine: [12, 0, 0], chest: [22, 0, 0], hR: [0, 0, 0.62], bR: [0, 4], eR: tn.D(4), pR: [0.6, -0.6, -0.4], fL: fL(0.45), fR: fR(0.2) },
          { t: 53, e: 'out', hip: [0, -0.24, 0.13], hR: [0, -45, 0.52], bR: [0, -44], eR: tn.D(-44), chest: [26, 0, 0] },
          { t: 66, e: 'io', hR: [2, -46, 0.5], bR: [0, -38] },
          B(80, 0.36),
        ],
        hits: [{ from: 47, to: 53, dmg: 52, kind: 'X', adv: [0, 0], react: 'down', kb: 1.0, w: 'heavy', ringout: true }],
        trail: [44, 54], quake: 53,
      };
      // ---- 投げ（H+G）：つかんで頭突き、突き放す ----
      M.throw = {
        name: '철투구', cmd: 'H+G', len: 48, w: 'light', swing: 0,
        throw: { from: 10, to: 14, range: 1.15 }, throwTo: 'throwHit',
        keys: [
          { t: 8, e: 'out', root: [0, 0.12], wL: 0, hL: [0, -6, 0.6], bL: [0, 0], eL: [0, -1, 0], hR: [40, -45, 0.36], bR: [50, -35], eR: [0, -1, 0], chest: [8, -14, 0], hipR: [4, 6, 0], fL: fL(0.15) },
          { t: 14, e: 'io' },
          B(48, 0.12, { wL: 1 }),
        ],
      };
      M.throwHit = {
        name: '철투구', len: 60, w: 'heavy', hidden: true,
        hold: (t) => [0, t < 26 ? 0.62 - Math.min(t, 10) * 0.012 : 0.5 + (t - 26) * 0.01],
        impact: { at: 27, dmg: 26, kb: 0.75 },
        keys: [
          { t: 6, e: 'out', wL: 0, hL: [0, -6, 0.42], bL: [0, 0], hR: [40, -45, 0.36], bR: [50, -35], chest: [-4, -10, 0] },
          { t: 20, e: 'in', chest: [-18, -6, 0], spine: [-8, 0, 0], head: [-16, 0, 0], hip: [0, -0.06, -0.06] },
          { t: 26, e: 'out3', chest: [20, -6, 0], spine: [10, 0, 0], head: [22, 0, 0], hip: [0, -0.12, 0.06], hL: [0, -10, 0.55], root: [0, 0.1] },
          { t: 36, e: 'io', hL: [0, -20, 0.62], chest: [12, -6, 0] },
          B(60, 0.1, { wL: 1 }),
        ],
      };
      // ---- 奥義「天崩」：跳び上がって叩き割る ----
      M.super = {
        name: '오의·천붕', cmd: 'H+V(기가 가득 찼을 때)', len: 104, track: 30, w: 'heavy', swing: 10,
        keys: [
          { t: 6, e: 'out', hip: [0, -0.2, -0.06], hipR: [6, 40, 0], chest: [8, 34, 4], hR: [80, -30, 0.34], bR: [160, -10], eR: tn.L(160) },
          { t: 12, e: 'lin', root: [0, 0.55], hR: [10, -14, 0.62], bR: [15, -6], eR: tn.L(15), chest: [4, -14, -3], hipR: [8, -10, 0], fL: fL(0.65), fR: fR(0.4) },
          { t: 17, e: 'out', hR: [-65, -14, 0.5], bR: [-115, -8], eR: tn.L(-115), chest: [4, -36, -5] },
          { t: 26, e: 'io', hR: [-50, 20, 0.46], bR: [-80, 40], eR: tn.R(-80), chest: [2, -20, -2] },
          { t: 31, e: 'lin', hR: [40, -10, 0.58], bR: [80, -6], eR: tn.R(80), chest: [4, 24, 4] },
          { t: 46, e: 'out', hip: [0, -0.24, -0.04], hR: [10, 70, 0.3], bR: [6, 145], eR: tn.D(145), chest: [-16, 0, 0], pR: [0.6, 0.2, -0.6] },
          { t: 54, e: 'io', hip: [0, 0.1, 0.04], hR: [6, 80, 0.32], bR: [4, 120] },
          { t: 60, e: 'lin', root: [0, 0.75], hip: [0, -0.24, 0.14], hR: [0, -30, 0.58], bR: [0, -30], eR: tn.D(-30), chest: [28, 0, 0], spine: [12, 0, 0], pR: [0.6, -0.6, -0.4], fL: fL(0.85), fR: fR(0.55) },
          { t: 76, e: 'io', hR: [2, -44, 0.5], bR: [0, -40] },
          B(104, 0.75),
        ],
        hits: [
          { from: 10, to: 15, dmg: 16, kind: 'H', adv: [-20, 40], react: 'stagger', kb: 0.05, w: 'heavy' },
          { from: 29, to: 33, dmg: 16, kind: 'H', adv: [-20, 40], react: 'stagger', kb: 0.05, w: 'heavy', req: 0 },
          { from: 58, to: 62, dmg: 38, kind: 'V', adv: [-30, 0], react: 'down', kb: 1.1, w: 'heavy', ringout: true, req: 0 },
        ],
        trail: [8, 64], quake: 61,
      };
      return M;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
