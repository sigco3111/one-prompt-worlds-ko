/*
 * ヒバナ（緋花）— 刀
 * 東の島から来た若い女剣士。正眼の構え。速い縦斬りと、弾いてからの一撃が持ち味。
 * 技のキー：t=フレーム（60fps）、腕は胸の中心まわりの球座標 [方位, 仰角, 距離]、刃の向き [方位, 仰角]
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  HN.CHARS = HN.CHARS || {};

  // 刃の進む向き（刃筋）：水平の振り（方位が減る＝右→左）
  const tanL = (az) => [-Math.cos(az * HN.DEG), 0, Math.sin(az * HN.DEG)];
  const tanR = (az) => [Math.cos(az * HN.DEG), 0, -Math.sin(az * HN.DEG)];
  // 縦の振り（仰角が減る＝上→下）
  const tanD = (el) => [0, -Math.cos(el * HN.DEG), Math.sin(el * HN.DEG)];
  const tanU = (el) => [0, Math.cos(el * HN.DEG), -Math.sin(el * HN.DEG)];
  HN.tan = { L: tanL, R: tanR, D: tanD, U: tanU };

  HN.CHARS.hibana = {
    id: 'hibana',
    dims: {
      ankleH: 0.075, thigh: 0.415, shin: 0.40, hipDrop: 0.06, hipW: 0.088,
      spine: 0.11, chest: 0.15, neck: 0.19, neckZ: -0.004, headY: 0.075, headC: 0.10,
      clavX: 0.025, clavY: 0.158, clavZ: 0.0, shoulderX: 0.163,
      upperArm: 0.275, foreArm: 0.245, gripX: 0.012, gripY: 0.078, gripZ: 0.0, ballFwd: 0.13,
      pivot: 'C', bodyR: 0.27,
    },
    weapons: {
      R: { kind: 'katana', hitFrom: 0.14, hitTo: 0.78, radius: 0.035, len: 0.78 },
    },
    move: { fwd: 1.85, back: 1.55, side: 1.65, dash: 4.7, ssLen: 17, ssDist: 1.0, bstep: 1.2 },
    ai: { persona: { aggr: 1.0, guard: 1.0, parry: 1.5, ss: 1.0 }, range: 1.75, prefer: { V: 1.2, H: 1.0, '6V': 0.4, K: 0.6, '4H': 0.4 } },
    // 正眼（中段）：右足前、切っ先は相手の喉元
    stance: {
      hip: [0.0, -0.065, -0.02], hipR: [4, -18, 0], spine: [3, 6, 0], chest: [2, 8, 0], head: [0, 4, 0],
      fL: [-0.13, 0, -0.17, -28, 0], fR: [0.07, 0, 0.21, -6, 0],
      hR: [-4, -40, 0.40], bR: [-2, 22], eR: [0, -1, 0.2], pR: [0.55, -0.7, -0.35],
      gl: 0.125, wL: 1,
      hL: [10, -55, 0.4], bL: [0, 0], eL: [0, -1, 0], pL: [-0.6, -0.7, -0.3],
    },
    // ガード：刀を斜めに立てて受ける
    guard: {
      hip: [0.0, -0.09, -0.04], chest: [0, 4, 0],
      hR: [-12, -18, 0.36], bR: [-30, 62], eR: [0.3, 0.1, 1], pR: [0.6, -0.4, -0.4],
    },

    // 勝ち：血振りして、刀を下げる
    winKeys: (S) => [
      { t: 10, e: 'out', hip: [0, -0.1, 0.0], chest: [4, -16, -4], hR: [-30, -10, 0.5], bR: [-60, -10], eR: [0, -1, 0], wL: 0, hL: [-40, -50, 0.3], bL: [-40, -40] },
      { t: 18, e: 'out3', chest: [6, 14, 4], hR: [55, -35, 0.5], bR: [80, -45], eR: [0, -1, 0] },
      { t: 40, e: 'io', hip: [0, -0.02, 0.0], hipR: [0, -10, 0], spine: [0, 0, 0], chest: [-4, 4, 0], head: [-6, -6, 0], hR: [40, -55, 0.42], bR: [40, -55], fL: [-0.1, 0, -0.08, -15, 0], fR: [0.1, 0, 0.1, 0, 0], hL: [-30, -60, 0.28] },
      { t: 120, e: 'io', head: [-4, -10, 0] },
    ],
    makeMoves(stance, L) {
      const S = HN.stanceObj(stance);
      const B = (t, dz, ex) => HN.backToStance(stance, t, dz, ex);
      const fR = (dz, dx) => [S.fR[0] + (dx || 0), 0, S.fR[2] + dz, S.fR[3], 0];
      const fL = (dz, dx) => [S.fL[0] + (dx || 0), 0, S.fL[2] + dz, S.fL[3], 0];
      const M = {};

      // ---- 横一文字（H）：右から左への水平斬り ----
      M.H = {
        name: '가로 일자 베기', cmd: 'H', len: 40, track: 30, w: 'mid', swing: 9,
        keys: [
          { t: 6, e: 'out', hip: [0.03, -0.09, -0.06], hipR: [6, 14, 0], spine: [2, 10, 0], chest: [0, 24, 4], head: [0, -10, 0], hR: [70, -6, 0.32], bR: [150, 10], eR: tanL(150), pR: [0.7, -0.5, -0.4] },
          { t: 11, e: 'in', hip: [0.01, -0.1, 0.0], hipR: [5, 4, 0], chest: [0, 14, 3], hR: [50, -8, 0.42], bR: [100, 4], eR: tanL(100) },
          { t: 14, e: 'lin', root: [0, 0.14], hip: [-0.02, -0.11, 0.06], hipR: [6, -14, 0], spine: [4, -6, 0], chest: [2, -12, -2], head: [0, 6, 0], hR: [5, -12, 0.53], bR: [15, -2], eR: tanL(15), fR: fR(0.19), fL: fL(0.09) },
          { t: 18, e: 'out', hip: [-0.03, -0.11, 0.07], hipR: [6, -26, 0], spine: [5, -10, 0], chest: [2, -30, -4], hR: [-55, -12, 0.46], bR: [-95, -5], eR: tanL(-95) },
          { t: 26, e: 'io', hR: [-48, -16, 0.43], bR: [-75, -2], chest: [2, -24, -3], hipR: [5, -22, 0] },
          B(40, 0.14),
        ],
        hits: [{ from: 12, to: 17, dmg: 16, kind: 'H', adv: [-6, 4], react: 'M', kb: 0.3, w: 'mid', ch: { react: 'H', adv: [-6, 10] } }],
        next: { H: { from: 6, to: 26, at: 19, id: 'HH' } },
        trail: [9, 19],
      };
      // ---- 返し（H,H）：左から右への逆の水平 ----
      M.HH = {
        name: '받아치기', cmd: 'H,H', len: 38, track: 20, w: 'mid', swing: 6, hidden: true,
        keys: [
          { t: 4, e: 'out', hR: [-62, -8, 0.42], bR: [-130, 8], eR: tanR(-130), chest: [0, -32, -4], hipR: [5, -24, 0] },
          { t: 9, e: 'in', hR: [-30, -8, 0.5], bR: [-60, 4], eR: tanR(-60), chest: [0, -12, -2] },
          { t: 11, e: 'lin', root: [0, 0.08], hR: [10, -10, 0.54], bR: [10, 0], eR: tanR(10), chest: [2, 10, 2], hipR: [5, 6, 0], fR: fR(0.1), fL: fL(-0.02) },
          { t: 15, e: 'out', hR: [55, -10, 0.45], bR: [95, -4], eR: tanR(95), chest: [2, 30, 4], hipR: [6, 16, 0] },
          { t: 24, e: 'io', hR: [48, -14, 0.42], bR: [80, -2], chest: [2, 24, 3] },
          B(38, 0.08),
        ],
        hits: [{ from: 9, to: 14, dmg: 14, kind: 'H', adv: [-8, 2], react: 'M', kb: 0.35, w: 'mid' }],
        trail: [6, 16],
      };
      // ---- 唐竹（V）：真っ向の縦斬り ----
      M.V = {
        name: '정수리 가르기', cmd: 'V', len: 44, track: 8, w: 'mid', swing: 12,
        charge: { at: 7, to: 'VC' },
        keys: [
          { t: 7, e: 'out', hip: [0, -0.06, -0.05], hipR: [-2, -10, 0], spine: [-4, 2, 0], chest: [-10, 4, 0], head: [-4, 0, 0], hR: [-4, 62, 0.3], bR: [-4, 125], eR: tanD(125), pR: [0.5, 0.0, -0.6] },
          { t: 12, e: 'in', hR: [-2, 72, 0.34], bR: [-2, 98], eR: tanD(98) },
          { t: 16, e: 'lin', root: [0, 0.16], hip: [0, -0.12, 0.06], hipR: [8, -16, 0], spine: [6, 4, 0], chest: [14, 4, 0], head: [4, 0, 0], hR: [-2, 5, 0.56], bR: [-2, 18], eR: tanD(18), pR: [0.55, -0.7, -0.35], fR: fR(0.21), fL: fL(0.1) },
          { t: 20, e: 'out', hip: [0, -0.14, 0.07], spine: [8, 2, 0], chest: [18, 2, 0], hR: [-2, -32, 0.5], bR: [-2, -28], eR: tanD(-28) },
          { t: 30, e: 'io', hR: [-2, -36, 0.46], bR: [-2, -18], chest: [14, 2, 0] },
          B(44, 0.16),
        ],
        hits: [{ from: 14, to: 19, dmg: 22, kind: 'V', adv: [-10, 2], react: 'M', kb: 0.3, w: 'mid', ch: { react: 'stagger', adv: [-10, 12] } }],
        next: { V: { from: 8, to: 28, at: 24, id: 'VV' } },
        trail: [11, 21],
      };
      // ---- 逆袈裟（V,V）：右下から左上へ斬り上げ ----
      M.VV = {
        name: '역 비스듬 베기', cmd: 'V,V', len: 42, track: 12, w: 'heavy', swing: 7, hidden: true,
        keys: [
          { t: 5, e: 'out', hR: [40, -40, 0.42], bR: [60, -45], eR: [-0.6, 0.8, 0], chest: [6, 20, 6], hipR: [4, 10, 0], hip: [0, -0.13, 0.0] },
          { t: 10, e: 'in', hR: [20, -20, 0.52], bR: [30, -15], eR: [-0.6, 0.8, 0.2], chest: [4, 10, 2] },
          { t: 13, e: 'lin', root: [0, 0.12], hR: [-10, 20, 0.52], bR: [-20, 30], eR: [-0.6, 0.7, -0.3], chest: [-4, -12, -4], hipR: [4, -10, 0], hip: [0, -0.08, 0.04], fR: fR(0.17), fL: fL(0.06) },
          { t: 17, e: 'out', hR: [-35, 45, 0.42], bR: [-50, 70], eR: [-0.3, 0.3, -0.9], chest: [-8, -24, -6] },
          { t: 28, e: 'io', hR: [-25, 30, 0.4], bR: [-30, 55], chest: [-4, -16, -4] },
          B(42, 0.12),
        ],
        hits: [{ from: 10, to: 16, dmg: 18, kind: 'V', adv: [-12, 6], react: 'H', kb: 0.55, w: 'heavy', ringout: true }],
        trail: [7, 18],
      };
      // ---- 前蹴り（K）----
      M.K = {
        name: '앞차기', cmd: 'K', len: 30, track: 20, w: 'light', swing: 0,
        keys: [
          { t: 5, e: 'out', hip: [0, -0.04, -0.05], hipR: [-4, -10, 0], chest: [-4, 6, 0], fR: [0.06, 0.22, 0.24, -6, -10], hRd: [0, 4, -0.02] },
          { t: 10, e: 'out3', hip: [0, -0.03, -0.02], hipR: [-10, -6, 0], spine: [-6, 0, 0], chest: [-14, 4, 0], fR: [0.04, 0.6, 0.7, 0, -55] },
          { t: 13, e: 'lin' },
          { t: 19, e: 'io', fR: [0.06, 0.22, 0.3, -6, -10], chest: [-4, 6, 0], hipR: [-2, -14, 0] },
          B(30, 0.06),
        ],
        hits: [{ from: 9, to: 14, dmg: 10, kind: 'K', limb: 'legR', adv: [1, 6], react: 'M', kb: 0.6, guard: 16, w: 'light' }],
      };
      // ---- 突き（→V）：踏み込んで一直線 ----
      M['6V'] = {
        name: '두 손 찌르기', cmd: '→+V', len: 46, track: 4, w: 'heavy', swing: 15,
        keys: [
          { t: 8, e: 'out', hip: [0, -0.08, -0.08], hipR: [4, -24, 0], chest: [2, 14, 0], hR: [8, -30, 0.25], bR: [2, 6], eR: [0, -1, 0], fR: fR(-0.03) },
          { t: 15, e: 'in', hR: [2, -20, 0.35], bR: [0, 4] },
          { t: 18, e: 'lin', root: [0, 0.42], hip: [0, -0.15, 0.1], hipR: [8, -30, 0], spine: [8, 0, 0], chest: [6, 20, 0], hR: [0, -10, 0.62], bR: [0, 0], fR: fR(0.57), fL: fL(0.22) },
          { t: 22, e: 'out', root: [0, 0.48], hR: [0, -8, 0.64], bR: [0, -2] },
          { t: 32, e: 'io', hR: [0, -22, 0.5], bR: [0, 6] },
          B(46, 0.48),
        ],
        hits: [{ from: 16, to: 22, dmg: 24, kind: 'T', adv: [-12, 4], react: 'H', kb: 0.75, w: 'heavy', ringout: true, ch: { react: 'down' } }],
        trail: [14, 23],
      };
      // ---- 踏み込み袈裟（→H）：右上から左下へ大きく ----
      M['6H'] = {
        name: '내딛고 비스듬 베기', cmd: '→+H', len: 50, track: 22, w: 'heavy', swing: 16,
        keys: [
          { t: 8, e: 'out', hip: [0.02, -0.07, -0.06], hipR: [2, 16, 0], chest: [-6, 26, 6], hR: [45, 50, 0.32], bR: [140, 50], eR: [-0.2, 0.7, 0.7], pR: [0.7, 0.1, -0.4] },
          { t: 15, e: 'in', hR: [35, 55, 0.4], bR: [60, 85], eR: [-0.4, 0.3, 0.85] },
          { t: 20, e: 'lin', root: [0, 0.5], hip: [-0.02, -0.15, 0.1], hipR: [10, -18, 0], spine: [8, -6, 0], chest: [12, -16, -6], hR: [-5, 0, 0.58], bR: [-20, 0], eR: [-0.7, -0.7, 0.1], pR: [0.55, -0.7, -0.35], fR: fR(0.67, 0.03), fL: fL(0.29) },
          { t: 24, e: 'out', hR: [-40, -35, 0.48], bR: [-60, -45], eR: [-0.2, -0.8, -0.5], chest: [16, -28, -8] },
          { t: 34, e: 'io', hR: [-35, -40, 0.45], bR: [-45, -35], chest: [12, -20, -5] },
          B(50, 0.5),
        ],
        hits: [{ from: 18, to: 24, dmg: 26, kind: 'V', adv: [-14, 4], react: 'H', kb: 0.6, w: 'heavy', ringout: true, ch: { react: 'down' } }],
        trail: [15, 25],
      };
      // ---- 引き斬り（←H）：下がりながら水平 ----
      M['4H'] = {
        name: '끌어 베기', cmd: '←+H', len: 40, track: 35, w: 'mid', swing: 8,
        keys: [
          { t: 5, e: 'out', root: [0, -0.12], hR: [60, -10, 0.34], bR: [130, 6], eR: tanL(130), chest: [0, 20, 3], hipR: [6, 10, 0], fL: fL(-0.25) },
          { t: 11, e: 'in', root: [0, -0.3], hR: [40, -10, 0.46], bR: [80, 2], eR: tanL(80) },
          { t: 14, e: 'lin', root: [0, -0.36], hR: [-5, -12, 0.54], bR: [0, -2], eR: tanL(0), chest: [2, -14, -2], hipR: [6, -12, 0], fR: fR(-0.29), fL: fL(-0.33) },
          { t: 18, e: 'out', hR: [-55, -12, 0.46], bR: [-95, -5], eR: tanL(-95), chest: [2, -28, -4] },
          { t: 26, e: 'io', hR: [-48, -16, 0.43], bR: [-75, -2] },
          B(40, -0.36),
        ],
        hits: [{ from: 12, to: 17, dmg: 14, kind: 'H', adv: [-6, 4], react: 'M', kb: 0.35, w: 'mid' }],
        trail: [9, 19],
      };
      // ---- 斬り上げ（←V）：低く沈んでから真上へ（浮かせ）----
      M['4V'] = {
        name: '올려 베기', cmd: '←+V', len: 52, track: 10, w: 'heavy', swing: 14,
        keys: [
          { t: 8, e: 'out', hip: [0, -0.2, -0.04], hipR: [10, -14, 0], spine: [12, 0, 0], chest: [10, 6, 0], hR: [5, -60, 0.4], bR: [5, -50], eR: tanU(-50) },
          { t: 14, e: 'in', hR: [3, -50, 0.48], bR: [3, -30], eR: tanU(-30) },
          { t: 18, e: 'lin', root: [0, 0.2], hip: [0, -0.06, 0.06], hipR: [-4, -14, 0], spine: [-4, 0, 0], chest: [-8, 4, 0], hR: [0, 10, 0.55], bR: [0, 40], eR: tanU(40), fR: fR(0.24) , fL: fL(0.12) },
          { t: 22, e: 'out', hip: [0, 0.0, 0.05], hR: [0, 55, 0.48], bR: [0, 95], eR: tanU(95), chest: [-12, 4, 0], spine: [-6, 0, 0] },
          { t: 34, e: 'io', hR: [0, 40, 0.42], bR: [0, 75], chest: [-6, 4, 0] },
          B(52, 0.2),
        ],
        hits: [{ from: 15, to: 21, dmg: 18, kind: 'V', adv: [-16, 0], react: 'launch', launch: 5.4, kb: 0.2, w: 'heavy' }],
        trail: [12, 23],
      };
      // ---- 回り込み胴（横移動中に H）----
      M.ssH = {
        name: '돌아들어 몸통 베기', cmd: '좌우 이동 중 H', len: 40, track: 60, w: 'mid', swing: 7,
        keys: [
          { t: 4, e: 'out', hR: [60, -15, 0.36], bR: [120, -4], eR: tanL(120), chest: [0, 20, 3], hipR: [6, 10, 0], hip: [0, -0.12, -0.02] },
          { t: 9, e: 'in', hR: [35, -18, 0.46], bR: [70, -6], eR: tanL(70) },
          { t: 12, e: 'lin', root: [0, 0.12], hR: [-5, -18, 0.54], bR: [-10, -8], eR: tanL(-10), chest: [4, -16, -2], hipR: [6, -16, 0], hip: [0, -0.14, 0.05], fR: fR(0.15), fL: fL(0.06) },
          { t: 16, e: 'out', hR: [-55, -16, 0.46], bR: [-95, -8], eR: tanL(-95), chest: [4, -30, -4] },
          { t: 26, e: 'io', hR: [-45, -20, 0.42], bR: [-70, -6] },
          B(40, 0.12),
        ],
        hits: [{ from: 10, to: 15, dmg: 16, kind: 'H', adv: [-6, 6], react: 'M', kb: 0.4, w: 'mid', ch: { react: 'stagger' } }],
        trail: [7, 17],
      };
      // ---- 溜め唐竹（V 長押し）：ガード不能 ----
      M.VC = {
        name: '모아 정수리 가르기', cmd: 'V 길게 누르기', len: 70, track: 6, w: 'heavy', swing: 37, glow: [4, 42], hidden: false,
        keys: [
          { t: 10, e: 'out', hip: [0, -0.04, -0.08], hipR: [-4, -10, 0], spine: [-6, 0, 0], chest: [-14, 4, 0], head: [-4, 0, 0], hR: [-4, 75, 0.28], bR: [-4, 135], eR: tanD(135), pR: [0.5, 0.1, -0.6] },
          { t: 34, e: 'io', hip: [0, -0.07, -0.09], chest: [-16, 4, 0], hR: [-4, 78, 0.27], bR: [-4, 140] },
          { t: 38, e: 'in', hR: [-2, 70, 0.36], bR: [-2, 100], eR: tanD(100) },
          { t: 41, e: 'lin', root: [0, 0.28], hip: [0, -0.16, 0.08], hipR: [10, -16, 0], spine: [8, 4, 0], chest: [18, 4, 0], hR: [-2, 0, 0.58], bR: [-2, 10], eR: tanD(10), pR: [0.55, -0.7, -0.35], fR: fR(0.39), fL: fL(0.17) },
          { t: 45, e: 'out', hR: [-2, -38, 0.5], bR: [-2, -35], eR: tanD(-35), chest: [22, 2, 0] },
          { t: 56, e: 'io', hR: [-2, -40, 0.46], bR: [-2, -25] },
          B(70, 0.28),
        ],
        hits: [{ from: 39, to: 45, dmg: 42, kind: 'X', adv: [0, 0], react: 'down', kb: 0.85, w: 'heavy', ringout: true }],
        trail: [36, 46],
      };
      // ---- 投げ（H+G）：つかみ ----
      M.throw = {
        name: '발걸어 넘기기', cmd: 'H+G', len: 44, w: 'light', swing: 0,
        throw: { from: 8, to: 12, range: 1.05 }, throwTo: 'throwHit',
        keys: [
          { t: 6, e: 'out', root: [0, 0.1], wL: 0, hL: [5, -8, 0.55], bL: [0, 0], eL: [0, -1, 0], hR: [30, -38, 0.35], bR: [40, -20], eR: [0, -1, 0], chest: [6, -10, 0], hipR: [4, -20, 0], fR: fR(0.12) },
          { t: 12, e: 'io' },
          B(44, 0.1, { wL: 1 }),
        ],
      };
      M.throwHit = {
        name: '발걸어 넘기기', len: 58, w: 'heavy', hidden: true,
        hold: (t) => [0, t < 30 ? 0.52 : 0.52 + (t - 30) * 0.004],
        impact: { at: 33, dmg: 24, kb: 0.55 },
        keys: [
          { t: 6, e: 'out', wL: 0, hL: [0, -12, 0.36], bL: [0, 0], hR: [30, -38, 0.35], bR: [40, -20], chest: [-4, -14, 0], hip: [0, -0.06, 0.02] },
          { t: 18, e: 'io', root: [0, 0.12], fL: [-0.16, 0, 0.36, -10, 0], hipR: [0, -22, 0], chest: [0, -20, -2] },
          { t: 28, e: 'in', fR: [0.1, 0.3, 0.6, 0, 10], chest: [18, -10, 0], spine: [10, 0, 0], hL: [0, -30, 0.42] },
          { t: 34, e: 'out', fR: [0.12, 0.22, -0.08, 0, 30], chest: [28, -6, 0], hip: [0, -0.16, 0.06], hL: [-10, -55, 0.46] },
          { t: 44, e: 'io', fR: fR(-0.12), chest: [14, -6, 0] },
          B(58, 0.12, { wL: 1 }),
        ],
      };
      // ---- 奥義「緋華一閃」（H+V・気が満ちたとき）----
      M.super = {
        name: '오의·비화일섬', cmd: 'H+V(기가 가득 찼을 때)', len: 100, track: 40, w: 'heavy', swing: 10,
        keys: [
          { t: 4, e: 'out', hip: [0, -0.2, -0.05], hipR: [6, 30, 0], chest: [10, 30, 4], hR: [70, -45, 0.32], bR: [150, -10], eR: tanL(150) },
          { t: 10, e: 'in', root: [0, 0.8], hip: [0, -0.18, 0.1], hR: [40, -30, 0.45], bR: [90, -10], eR: tanL(90), fR: fR(0.9), fL: fL(0.6) },
          { t: 13, e: 'lin', root: [0, 1.25], hR: [-30, -15, 0.55], bR: [-40, -5], eR: tanL(-40), chest: [6, -20, -4], fR: fR(1.45), fL: fL(1.0) },
          { t: 18, e: 'out', root: [0, 1.3], hR: [-60, -10, 0.45], bR: [-100, 0], eR: tanL(-100), chest: [4, -26, -4] },
          { t: 24, e: 'out', hR: [45, 45, 0.4], bR: [80, 80], eR: [-0.5, 0.2, 0.8], chest: [-4, 20, 4] },
          { t: 28, e: 'lin', hR: [-30, -20, 0.55], bR: [-40, -30], eR: [-0.7, -0.6, 0], chest: [10, -20, -4], root: [0, 1.38], fR: fR(1.55) },
          { t: 34, e: 'out', hR: [40, -15, 0.5], bR: [75, -10], eR: tanR(75), chest: [4, 24, 4] },
          { t: 40, e: 'lin', hR: [-40, 10, 0.55], bR: [-65, 20], eR: tanL(-65), chest: [2, -22, -4] },
          { t: 52, e: 'io', hip: [0, -0.04, -0.06], hR: [0, 72, 0.3], bR: [0, 132], eR: tanD(132), chest: [-14, 2, 0], pR: [0.5, 0.1, -0.6] },
          { t: 58, e: 'lin', root: [0, 1.55], hip: [0, -0.18, 0.08], hR: [0, -25, 0.56], bR: [0, -25], eR: tanD(-25), chest: [22, 2, 0], pR: [0.55, -0.7, -0.35], fR: fR(1.78), fL: fL(1.35) },
          { t: 72, e: 'io', hR: [45, -40, 0.4], bR: [80, -40], chest: [10, 16, 2] },
          B(100, 1.55),
        ],
        hits: [
          { from: 11, to: 15, dmg: 14, kind: 'H', adv: [-20, 30], react: 'stagger', kb: 0.05, w: 'heavy' },
          { from: 26, to: 29, dmg: 8, kind: 'V', adv: [-20, 30], react: 'M', kb: 0.02, w: 'mid', req: 0 },
          { from: 32, to: 35, dmg: 8, kind: 'H', adv: [-20, 30], react: 'M', kb: 0.02, w: 'mid', req: 0 },
          { from: 38, to: 41, dmg: 8, kind: 'H', adv: [-20, 30], react: 'M', kb: 0.02, w: 'mid', req: 0 },
          { from: 56, to: 60, dmg: 26, kind: 'V', adv: [-30, 0], react: 'down', kb: 0.9, w: 'heavy', ringout: true, req: 0 },
        ],
        trail: [8, 62],
      };
      return M;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
