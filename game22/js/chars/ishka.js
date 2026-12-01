/*
 * イシュカ — 槍
 * 砂の国から来た槍の舞い手。間合いの外から突き、近づかれる前に払う。懐は苦手。
 * 突きは後ろの手が柄を滑り（gl が縮む）、大きな払いは片手で槍を回す。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  HN.CHARS = HN.CHARS || {};

  HN.CHARS.ishka = {
    id: 'ishka',
    dims: {
      ankleH: 0.078, thigh: 0.445, shin: 0.43, hipDrop: 0.062, hipW: 0.092,
      spine: 0.115, chest: 0.155, neck: 0.2, neckZ: -0.004, headY: 0.077, headC: 0.10,
      clavX: 0.025, clavY: 0.165, clavZ: 0.0, shoulderX: 0.17,
      upperArm: 0.29, foreArm: 0.258, gripX: 0.012, gripY: 0.078, gripZ: 0.0, ballFwd: 0.135,
      pivot: 'C', bodyR: 0.27,
    },
    weapons: {
      R: { kind: 'spear', hitFrom: 0.55, hitTo: 1.8, radius: 0.045, len: 1.8 },
    },
    move: { fwd: 1.75, back: 1.65, side: 1.6, dash: 4.5, ssLen: 18, ssDist: 0.95, bstep: 1.4 },
    ai: { persona: { aggr: 0.95, guard: 1.0, parry: 1.0, ss: 1.1 }, range: 2.45, keepAway: 1, prefer: { V: 1.8, H: 1.0, K: 0.9, '4H': 0.9, '6V': 0.5 } },
    // 左足前、右手は腰、穂先は相手の胸へ
    stance: {
      hip: [0.0, -0.08, -0.04], hipR: [4, 22, 0], spine: [3, -6, 0], chest: [2, -10, 0], head: [0, -6, 0],
      fL: [-0.12, 0, 0.27, 6, 0], fR: [0.13, 0, -0.22, 32, 0],
      hR: [120, -58, 0.32], bR: [-8, 12], eR: [0, -1, 0], pR: [0.6, -0.5, -0.5],
      gl: -0.45, wL: 1,
      hL: [-60, -20, 0.38], bL: [-60, -20], eL: [0, -1, 0], pL: [-0.5, -0.7, -0.2],
    },
    guard: {
      hip: [0.0, -0.1, -0.06], chest: [2, -4, 0],
      hR: [60, -30, 0.3], bR: [-35, 55], eR: [0.3, 0, 1], gl: -0.4, pR: [0.7, -0.3, -0.4],
    },

    // 勝ち：槍を頭上で回して、立てて持つ
    winKeys: (S) => [
      { t: 12, e: 'out', wL: 0, hL: [-60, -30, 0.3], hR: [10, 50, 0.38], bR: [-80, 10], eR: [0, 0, 1], chest: [-6, 10, 0] },
      { t: 24, e: 'io', hR: [-10, 50, 0.38], bR: [80, 10] },
      { t: 40, e: 'io', hip: [0, -0.02, 0], hipR: [0, 10, 0], spine: [-2, 0, 0], chest: [-4, -6, 0], head: [-6, 8, 0], hR: [55, -5, 0.34], bR: [10, 86], eR: [-1, 0, 0], hL: [-40, -55, 0.3], fL: [-0.12, 0, 0.06, 10, 0], fR: [0.1, 0, -0.08, 20, 0] },
      { t: 120, e: 'io', head: [-8, 12, 0] },
    ],
    makeMoves(stance) {
      const S = HN.stanceObj(stance);
      const tn = HN.tan;
      const B = (t, dz, ex) => HN.backToStance(stance, t, dz, ex);
      const fR = (dz, dx) => [S.fR[0] + (dx || 0), 0, S.fR[2] + dz, S.fR[3], 0];
      const fL = (dz, dx) => [S.fL[0] + (dx || 0), 0, S.fL[2] + dz, S.fL[3], 0];
      const M = {};

      // ---- 直突き（→V）：いちばん長い突き。後ろの手が柄を滑る ----
      M['6V'] = {
        name: '곧은 찌르기', cmd: '→+V', len: 38, track: 3, w: 'mid', swing: 9,
        keys: [
          { t: 6, e: 'out', hip: [0, -0.1, -0.07], chest: [2, -16, 0], hR: [125, -60, 0.28], bR: [-7, 8], gl: -0.5 },
          { t: 11, e: 'in', hR: [100, -50, 0.34], gl: -0.42 },
          { t: 14, e: 'lin', root: [0, 0.3], hip: [0, -0.13, 0.08], hipR: [6, -6, 0], spine: [6, 0, 0], chest: [6, 8, 0], hR: [10, -30, 0.55], bR: [-2, 4], gl: -0.12, fL: fL(0.4), fR: fR(0.18) },
          { t: 18, e: 'out', root: [0, 0.34], hR: [5, -28, 0.58], gl: -0.1 },
          { t: 27, e: 'io', hR: [60, -48, 0.4], gl: -0.35, bR: [-6, 8] },
          B(38, 0.34),
        ],
        hits: [{ from: 12, to: 18, dmg: 14, kind: 'T', adv: [-8, 4], react: 'M', kb: 0.45, w: 'mid' }],
        next: { V: { from: 8, to: 26, at: 20, id: '6VV' } },
        trail: [10, 19],
      };
      M['6VV'] = {
        name: '2단 찌르기', cmd: '→+V,V', len: 44, track: 3, w: 'heavy', swing: 6, hidden: true,
        keys: [
          { t: 5, e: 'out', hR: [90, -55, 0.36], gl: -0.4, chest: [2, -10, 0] },
          { t: 10, e: 'lin', root: [0, 0.32], hR: [5, -25, 0.6], bR: [-2, 2], gl: -0.08, chest: [8, 10, 0], hip: [0, -0.15, 0.09], fL: fL(0.44), fR: fR(0.24) },
          { t: 14, e: 'out', hR: [3, -24, 0.62] },
          { t: 26, e: 'io', hR: [60, -48, 0.42], gl: -0.35 },
          B(44, 0.32),
        ],
        hits: [{ from: 8, to: 14, dmg: 15, kind: 'T', adv: [-10, 2], react: 'H', kb: 0.7, w: 'heavy', ringout: true }],
        trail: [6, 15],
      };
      // ---- 薙ぎ払い（H）：片手で大きく ----
      M.H = {
        name: '휩쓸기', cmd: 'H', len: 46, track: 40, w: 'mid', swing: 11,
        keys: [
          { t: 7, e: 'out', hip: [0.03, -0.11, -0.06], hipR: [4, 36, 0], chest: [2, 30, 3], hR: [95, -18, 0.36], bR: [140, 4], eR: tn.L(140), wL: 0, hL: [-60, -20, 0.38], bL: [-60, -20] },
          { t: 13, e: 'in', hipR: [4, 18, 0], chest: [2, 14, 2], hR: [70, -16, 0.46], bR: [85, 2], eR: tn.L(85) },
          { t: 17, e: 'lin', root: [0, 0.14], hip: [-0.02, -0.12, 0.06], hipR: [6, -8, 0], chest: [4, -16, -3], hR: [10, -16, 0.56], bR: [5, -2], eR: tn.L(5), hL: [-80, -10, 0.45], fL: fL(0.18) },
          { t: 22, e: 'out', hipR: [6, -26, 0], chest: [4, -34, -4], hR: [-45, -18, 0.48], bR: [-90, -4], eR: tn.L(-90), hL: [-110, 0, 0.42] },
          { t: 32, e: 'io', chest: [2, -20, -2], hR: [-30, -30, 0.4], bR: [-50, 4] },
          B(46, 0.14),
        ],
        hits: [{ from: 15, to: 22, dmg: 16, kind: 'H', adv: [-8, 2], react: 'M', kb: 0.4, w: 'mid' }],
        next: { H: { from: 8, to: 30, at: 24, id: 'HH' } },
        trail: [12, 23],
      };
      M.HH = {
        name: '되돌려 휩쓸기', cmd: 'H,H', len: 44, track: 25, w: 'heavy', swing: 7, hidden: true,
        keys: [
          { t: 5, e: 'out', wL: 0, hR: [-55, -14, 0.46], bR: [-130, 4], eR: tn.R(-130), chest: [4, -36, -4], hipR: [6, -28, 0] },
          { t: 10, e: 'in', hR: [-30, -14, 0.52], bR: [-60, 0], eR: tn.R(-60), chest: [4, -16, -2] },
          { t: 13, e: 'lin', root: [0, 0.1], hR: [20, -14, 0.56], bR: [20, -2], eR: tn.R(20), chest: [4, 14, 2], hipR: [6, 14, 0], hL: [-70, -10, 0.42], fL: fL(0.12) },
          { t: 18, e: 'out', hR: [70, -16, 0.46], bR: [110, -4], eR: tn.R(110), chest: [4, 32, 4], hipR: [6, 30, 0] },
          { t: 28, e: 'io', hR: [55, -30, 0.4], bR: [70, 0] },
          B(44, 0.1),
        ],
        hits: [{ from: 11, to: 18, dmg: 14, kind: 'H', adv: [-12, 2], react: 'H', kb: 0.6, w: 'heavy', ringout: true }],
        trail: [8, 19],
      };
      // ---- 打ち下ろし（V）----
      M.V = {
        name: '내려치기', cmd: 'V', len: 48, track: 8, w: 'mid', swing: 13,
        charge: { at: 8, to: 'VC' },
        keys: [
          { t: 8, e: 'out', hip: [0, -0.06, -0.06], chest: [-10, -4, 0], hR: [30, 40, 0.24], bR: [-2, 60], eR: tn.D(60), gl: -0.35, pR: [0.6, 0.1, -0.5] },
          { t: 14, e: 'in', hR: [25, 50, 0.28], bR: [-2, 72], eR: tn.D(72) },
          { t: 19, e: 'lin', root: [0, 0.16], hip: [0, -0.14, 0.06], chest: [12, -4, 0], spine: [6, 0, 0], hR: [10, -10, 0.42], bR: [-2, -12], eR: tn.D(-12), pR: [0.6, -0.5, -0.5], fL: fL(0.22), fR: fR(0.08) },
          { t: 23, e: 'out', hR: [8, -25, 0.44], bR: [-2, -26], eR: tn.D(-26), chest: [16, -4, 0] },
          { t: 34, e: 'io', hR: [20, -40, 0.38], bR: [-4, -8] },
          B(48, 0.16),
        ],
        hits: [{ from: 17, to: 23, dmg: 20, kind: 'V', adv: [-10, 2], react: 'M', kb: 0.35, w: 'mid', ch: { react: 'stagger' } }],
        trail: [14, 24],
      };
      // ---- 蹴り離し（K）：前の足で突き放す ----
      M.K = {
        name: '차서 밀어내기', cmd: 'K', len: 32, track: 18, w: 'light', swing: 0,
        keys: [
          { t: 5, e: 'out', hipR: [-4, 10, 0], chest: [-6, -6, 0], fL: [-0.1, 0.25, 0.3, 4, -10], hRd: [0, 3, -0.02] },
          { t: 11, e: 'out3', hipR: [-10, 6, 0], spine: [-6, 0, 0], chest: [-14, -6, 0], fL: [-0.08, 0.58, 0.72, 0, -55] },
          { t: 14, e: 'lin' },
          { t: 20, e: 'io', fL: [-0.1, 0.22, 0.32, 4, -10], chest: [-4, -8, 0] },
          B(32, 0.04),
        ],
        hits: [{ from: 10, to: 15, dmg: 9, kind: 'K', limb: 'legL', adv: [2, 6], react: 'M', kb: 0.9, guard: 14, w: 'light' }],
      };
      // ---- 後退薙ぎ（←H）：跳び退りながら払う ----
      M['4H'] = {
        name: '물러서며 휩쓸기', cmd: '←+H', len: 44, track: 40, w: 'mid', swing: 10,
        keys: [
          { t: 6, e: 'out', root: [0, -0.25], hip: [0, -0.05, -0.05], hipR: [4, 30, 0], chest: [2, 26, 3], hR: [80, -30, 0.36], bR: [120, -6], eR: tn.L(120), wL: 0, hL: [-60, -10, 0.4], bL: [-60, -10], fR: fR(-0.3), fL: fL(-0.2) },
          { t: 12, e: 'in', root: [0, -0.5], hR: [55, -30, 0.46], bR: [70, -8], eR: tn.L(70) },
          { t: 16, e: 'lin', root: [0, -0.55], hR: [0, -30, 0.56], bR: [-5, -10], eR: tn.L(-5), chest: [4, -16, -3], hipR: [6, -10, 0], fL: fL(-0.5), fR: fR(-0.6) },
          { t: 21, e: 'out', hR: [-50, -28, 0.48], bR: [-95, -10], eR: tn.L(-95), chest: [4, -32, -4] },
          { t: 30, e: 'io', hR: [-30, -34, 0.4], bR: [-50, 0] },
          B(44, -0.55),
        ],
        hits: [{ from: 14, to: 21, dmg: 14, kind: 'H', adv: [-6, 4], react: 'M', kb: 0.4, w: 'mid' }],
        trail: [11, 22],
      };
      // ---- 掬い上げ（←V）：浮かせ ----
      M['4V'] = {
        name: '떠 올리기', cmd: '←+V', len: 50, track: 10, w: 'heavy', swing: 14,
        keys: [
          { t: 8, e: 'out', hip: [0, -0.2, -0.04], spine: [12, 0, 0], chest: [10, -8, 0], hR: [50, -70, 0.3], bR: [-4, -35], eR: tn.U(-35), gl: -0.4 },
          { t: 14, e: 'in', hR: [40, -62, 0.36], bR: [-3, -20], eR: tn.U(-20) },
          { t: 18, e: 'lin', root: [0, 0.2], hip: [0, -0.06, 0.05], spine: [-4, 0, 0], chest: [-8, -6, 0], hR: [25, -20, 0.42], bR: [-2, 35], eR: tn.U(35), gl: -0.35, fL: fL(0.24) },
          { t: 22, e: 'out', hR: [20, 5, 0.36], bR: [-2, 65], eR: tn.U(65), chest: [-12, -6, 0] },
          { t: 34, e: 'io', hR: [20, -10, 0.34], bR: [-2, 45] },
          B(50, 0.2),
        ],
        hits: [{ from: 16, to: 21, dmg: 17, kind: 'V', adv: [-14, 0], react: 'launch', launch: 5.2, kb: 0.25, w: 'heavy' }],
        trail: [13, 23],
      };
      // ---- 旋回薙ぎ（→H）：体ごと回す大払い ----
      M['6H'] = {
        name: '선회 휩쓸기', cmd: '→+H', len: 60, track: 30, w: 'heavy', swing: 18,
        keys: [
          { t: 10, e: 'out', ry: 30, hip: [0.03, -0.14, -0.08], hipR: [6, 40, 0], chest: [2, 34, 4], hR: [100, -20, 0.36], bR: [160, 0], eR: tn.L(160), wL: 0, hL: [-70, -10, 0.4], bL: [-70, -10] },
          { t: 18, e: 'in', ry: 15, hR: [80, -18, 0.48], bR: [110, -2], eR: tn.L(110) },
          { t: 22, e: 'lin', root: [0, 0.32], ry: -15, hR: [10, -18, 0.58], bR: [10, -4], eR: tn.L(10), chest: [4, -16, -3], hipR: [6, -8, 0], fL: fL(0.42), fR: fR(0.2) },
          { t: 27, e: 'out', ry: -45, hR: [-55, -18, 0.48], bR: [-110, -6], eR: tn.L(-110), chest: [4, -38, -5], hipR: [6, -30, 0] },
          { t: 40, e: 'io', ry: -25, hR: [-35, -30, 0.4], bR: [-70, 0] },
          B(60, 0.32),
        ],
        hits: [{ from: 20, to: 27, dmg: 24, kind: 'H', adv: [-14, 0], react: 'down', kb: 0.8, w: 'heavy', ringout: true }],
        trail: [16, 28],
      };
      // ---- 低払い（横移動中 H）----
      M.ssH = {
        name: '낮게 쓸기', cmd: '좌우 이동 중 H', len: 42, track: 70, w: 'mid', swing: 8,
        keys: [
          { t: 4, e: 'out', hip: [0, -0.16, -0.03], hipR: [4, 28, 0], chest: [2, 26, 3], hR: [90, -30, 0.36], bR: [130, -10], eR: tn.L(130), wL: 0, hL: [-60, -20, 0.38], bL: [-60, -20] },
          { t: 9, e: 'in', hR: [60, -30, 0.48], bR: [75, -12], eR: tn.L(75) },
          { t: 13, e: 'lin', root: [0, 0.12], hip: [0, -0.18, 0.05], hipR: [6, -10, 0], chest: [6, -16, -3], hR: [5, -28, 0.56], bR: [0, -14], eR: tn.L(0), fL: fL(0.15) },
          { t: 18, e: 'out', chest: [6, -32, -4], hR: [-50, -28, 0.48], bR: [-95, -12], eR: tn.L(-95) },
          { t: 28, e: 'io', hR: [-30, -32, 0.4], bR: [-50, -4] },
          B(42, 0.12),
        ],
        hits: [{ from: 11, to: 17, dmg: 15, kind: 'H', adv: [-6, 6], react: 'M', kb: 0.45, w: 'mid', ch: { react: 'stagger' } }],
        trail: [8, 18],
      };
      // ---- 溜め大突き（V 長押し）：ガード不能の踏み込み ----
      M.VC = {
        name: '유성 찌르기', cmd: 'V 길게 누르기', len: 74, track: 5, w: 'heavy', swing: 40, glow: [6, 46],
        keys: [
          { t: 10, e: 'out', hip: [0, -0.16, -0.12], hipR: [4, 40, 0], chest: [4, -24, 0], hR: [130, -55, 0.3], bR: [-4, 6], gl: -0.5, fR: fR(-0.08) },
          { t: 34, e: 'io', hip: [0, -0.18, -0.13], chest: [4, -26, 0] },
          { t: 40, e: 'in', root: [0, 0.3], hR: [90, -45, 0.36], gl: -0.42 },
          { t: 44, e: 'lin', root: [0, 1.05], hip: [0, -0.18, 0.12], hipR: [8, -10, 0], spine: [8, 0, 0], chest: [8, 10, 0], hR: [5, -25, 0.6], bR: [-2, 2], gl: -0.08, fL: fL(1.2), fR: fR(0.8) },
          { t: 49, e: 'out', root: [0, 1.12], hR: [3, -24, 0.62] },
          { t: 60, e: 'io', hR: [60, -48, 0.42], gl: -0.35 },
          B(74, 1.12),
        ],
        hits: [{ from: 42, to: 49, dmg: 40, kind: 'X', adv: [0, 0], react: 'down', kb: 0.9, w: 'heavy', ringout: true }],
        trail: [40, 50],
      };
      // ---- 投げ（H+G）：柄で押さえて足を刈る ----
      M.throw = {
        name: '자루 걸기', cmd: 'H+G', len: 46, w: 'light', swing: 0,
        throw: { from: 8, to: 12, range: 1.1 }, throwTo: 'throwHit',
        keys: [
          { t: 8, e: 'out', root: [0, 0.12], hR: [50, -30, 0.38], bR: [-80, 0], gl: -0.4, eR: [0, -1, 0], chest: [6, 10, 0], fL: fL(0.12) },
          { t: 12, e: 'io' },
          B(46, 0.12),
        ],
      };
      M.throwHit = {
        name: '자루 걸기', len: 56, w: 'heavy', hidden: true,
        hold: (t) => [0, t < 28 ? 0.55 : 0.55 + (t - 28) * 0.006],
        impact: { at: 30, dmg: 23, kb: 0.7 },
        keys: [
          { t: 6, e: 'out', hR: [30, -20, 0.5], bR: [-85, 0], gl: -0.4, chest: [8, 6, 0] },
          { t: 18, e: 'io', root: [0, 0.1], fR: [0.1, 0.25, 0.4, 0, 0], chest: [4, 4, 0] },
          { t: 26, e: 'in', fR: [0.12, 0.2, -0.1, 0, 20], hR: [20, -30, 0.6], chest: [16, 0, 0], hip: [0, -0.16, 0.06] },
          { t: 34, e: 'out', fR: fR(-0.05), hR: [25, -40, 0.55], chest: [10, 0, 0] },
          B(56, 0.1),
        ],
      };
      // ---- 奥義「千本突き」----
      const th = (t, d) => [
        { t, e: 'in', hR: [95, -50, 0.36], gl: -0.42, chest: [2, -10, 0] },
        { t: t + 3, e: 'lin', hR: [8 + d, -28 + d * 0.5, 0.58], bR: [-2 + d * 0.4, 2 + d * 0.3], gl: -0.1, chest: [6, 8, 0] },
      ];
      M.super = {
        name: '오의·천 번 찌르기', cmd: 'H+V(기가 가득 찼을 때)', len: 96, track: 30, w: 'heavy', swing: 8,
        keys: [
          { t: 6, e: 'out', hip: [0, -0.16, -0.06], hR: [130, -58, 0.28], bR: [-4, 6], gl: -0.5, chest: [4, -20, 0] },
          { t: 11, e: 'lin', root: [0, 0.45], hR: [5, -26, 0.6], bR: [-2, 2], gl: -0.08, chest: [8, 10, 0], hip: [0, -0.15, 0.1], fL: fL(0.55), fR: fR(0.3) },
          ...th(16, -6), ...th(22, 6), ...th(28, -3), ...th(34, 4), ...th(40, 0),
          { t: 52, e: 'out', ry: 30, hR: [100, -20, 0.38], bR: [160, 0], eR: tn.L(160), wL: 0, hL: [-70, -10, 0.4], bL: [-70, -10], chest: [2, 34, 4], hipR: [6, 40, 0] },
          { t: 58, e: 'lin', ry: -15, root: [0, 0.6], hR: [10, -18, 0.58], bR: [10, -4], eR: tn.L(10), chest: [4, -16, -3], hipR: [6, -8, 0], fL: fL(0.72), fR: fR(0.45) },
          { t: 63, e: 'out', ry: -45, hR: [-55, -18, 0.48], bR: [-110, -6], eR: tn.L(-110), chest: [4, -38, -5] },
          { t: 76, e: 'io', ry: -20, hR: [-35, -30, 0.4], bR: [-70, 0] },
          B(96, 0.6),
        ],
        hits: [
          { from: 9, to: 13, dmg: 10, kind: 'T', adv: [-20, 40], react: 'stagger', kb: 0.02, w: 'mid' },
          { from: 18, to: 20, dmg: 5, kind: 'T', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 24, to: 26, dmg: 5, kind: 'T', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 30, to: 32, dmg: 5, kind: 'T', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 36, to: 38, dmg: 5, kind: 'T', adv: [-20, 40], react: 'M', kb: 0.0, w: 'light', req: 0 },
          { from: 42, to: 44, dmg: 6, kind: 'T', adv: [-20, 40], react: 'stagger', kb: 0.0, w: 'mid', req: 0 },
          { from: 56, to: 63, dmg: 26, kind: 'H', adv: [-30, 0], react: 'down', kb: 1.0, w: 'heavy', ringout: true, req: 0 },
        ],
        trail: [8, 64],
      };
      // 突きを V（基本）に、打ち下ろしを →V に入れ替える（槍の基本は突き）
      const thrust = M['6V'], over = M.V;
      thrust.cmd = 'V'; thrust.charge = { at: 8, to: 'VC' }; delete over.charge; over.cmd = '→+V';
      M.V = thrust; M['6V'] = over; M['6VV'].cmd = 'V,V';
      return M;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
