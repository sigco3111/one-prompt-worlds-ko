/* 月まで、みずきり ― 湖の配置と、場所の問い合わせ（描画に依存しない）
   ここでの n は「北へどれだけ」。読み込み時に z = -n へ直す。 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M;
  const W = MK.World = {};

  W.SHALLOW = 7;          // 岸からこの距離までは「着いた」とみなす
  W.FULL = 12;            // 月が満ちるのに要る灯の数（島の灯＋浮き灯籠の群れ）

  /* 灯のある島。look は描画側の造形名 */
  W.islands = [
    { id: 'start', name: '떨어진 바위', e: 0, n: 0, r: 9, look: 'start' },
    { id: 'frog', omen: '작은 섬 그림자', name: '개구리 작은섬', e: 6, n: 108, r: 17, look: 'frog', lamp: true, tall: 9 },
    { id: 'sakura', omen: '꽃 내음', name: '벚꽃섬', e: -148, n: 204, r: 19, look: 'sakura', lamp: true, tall: 17 },
    { id: 'bamboo', omen: '잎 스치는 소리', name: '대나무섬', e: 158, n: 226, r: 19, look: 'bamboo', lamp: true, tall: 19 },
    { id: 'lotus', omen: '큰 잎 그늘', name: '연근섬', e: -268, n: 396, r: 18, look: 'lotus', lamp: true, tall: 14 },
    { id: 'wheel', omen: '물방울', name: '물레방아섬', e: 272, n: 402, r: 20, look: 'wheel', lamp: true, tall: 19 },
    { id: 'nap', omen: '누군가의 숨소리', name: '잠든섬', e: 4, n: 424, r: 23, look: 'nap', lamp: true, tall: 12 },
    { id: 'light', omen: '높은 탑', name: '등대바위', e: -118, n: 650, r: 15, look: 'light', lamp: true, tall: 30 },
    { id: 'ice', omen: '차가운 바람', name: '얼음 사당', e: 142, n: 664, r: 17, look: 'ice', lamp: true, tall: 22 },
    { id: 'whirl', omen: '물의 울림', name: '소용돌이 가마', e: -322, n: 604, r: 17, look: 'whirl', lamp: true, tall: 15 },
    { id: 'chime', omen: '가냘픈 음색', name: '풍경섬', e: 352, n: 604, r: 17, look: 'chime', lamp: true, tall: 18 },
    { id: 'ura', omen: '달이 닿지 않는 기슭', name: '뒷면 작은섬', e: 74, n: -172, r: 14, look: 'ura', lamp: true, tall: 10 },
    { id: 'cape', name: '달맞이 곶', e: 0, n: 866, r: 23, look: 'cape', tall: 18 }
  ];
  /* 休める岩。石が戻るだけの中継地 */
  W.rests = [
    { id: 'r1', name: '도리이 바위', e: -14, n: 268, r: 7, look: 'restTorii' },
    { id: 'r2', name: '소나무 바위', e: -128, n: 330, r: 6.5, look: 'restPine' },
    { id: 'r3', name: '소나무 바위', e: 136, n: 346, r: 6.5, look: 'restPine' },
    { id: 'r4', name: '쌍둥이 바위', e: -214, n: 508, r: 6.5, look: 'restTwin' },
    { id: 'r5', name: '소나무 바위', e: 268, n: 528, r: 6.5, look: 'restPine' },
    { id: 'r6', name: '쌍둥이 바위', e: 14, n: 566, r: 7, look: 'restTwin' },
    { id: 'r7', name: '도리이 바위', e: 0, n: 744, r: 7, look: 'restTorii' },
    { id: 'r8', name: '소나무 바위', e: 40, n: -76, r: 6, look: 'restPine' }
  ];

  /* 鳥居：くぐると勢いが戻る。h は向き（くぐる方向、度） */
  W.gates = [
    { e: -72, n: 158, h: -42 }, { e: 86, n: 172, h: 53 }, { e: -8, n: 196, h: 0 },
    { e: -214, n: 300, h: -30 }, { e: 218, n: 316, h: 32 }, { e: 0, n: 340, h: 0 },
    { e: -60, n: 520, h: -28 }, { e: 78, n: 516, h: 38 }, { e: 0, n: 660, h: 0 },
    { e: -268, n: 500, h: -28 }, { e: 312, n: 500, h: 24 }, { e: 0, n: 806, h: 0 }
  ];

  /* はすの葉が浮く場所 */
  W.lilies = [
    { e: -206, n: 302, r: 30 }, { e: -238, n: 344, r: 28 }, { e: -176, n: 356, r: 26 },
    { e: -290, n: 330, r: 26 }, { e: -80, n: 392, r: 24 }, { e: 60, n: 470, r: 22 }
  ];
  /* 葦の原：低い石は勢いを失う */
  W.reeds = [
    { e: -250, n: 366, r: 13 }, { e: -272, n: 364, r: 13 }, { e: -230, n: 376, r: 12 },
    { e: 214, n: 276, r: 13 }, { e: -52, n: 236, r: 12 }, { e: 40, n: 316, r: 12 }
  ];
  /* 氷の板 */
  W.ices = [
    { e: 74, n: 590, r: 27 }, { e: 118, n: 608, r: 30 }, { e: 172, n: 606, r: 28 },
    { e: 204, n: 640, r: 24 }, { e: 92, n: 700, r: 26 }, { e: 48, n: 726, r: 22 }, { e: 190, n: 700, r: 22 }
  ];
  /* うず：石をとらえ、押すと放つ */
  W.whirls = [
    { e: -262, n: 548, r: 13 }, { e: -346, n: 548, r: 13 }, { e: -226, n: 634, r: 13 },
    { e: -390, n: 640, r: 12 }, { e: -34, n: 604, r: 12 }, { e: 60, n: 372, r: 11 }
  ];
  /* 流れ：水ぐるまが回ると動き出す。制御点 [e,n] */
  W.currents = [
    { w: 13, pts: [[262, 368], [214, 344], [168, 392], [110, 420], [52, 398], [-6, 384], [-70, 420], [-104, 500], [-96, 580], [-114, 626]] },
    { w: 12, pts: [[290, 430], [322, 480], [326, 540], [346, 580]] },
    { w: 12, pts: [[178, 252], [220, 280], [262, 330], [272, 376]] },
    { w: 12, pts: [[-150, 230], [-190, 262], [-196, 330], [-236, 382]] },
    { w: 12, pts: [[-282, 420], [-318, 476], [-306, 540], [-318, 580]] },
    { w: 13, pts: [[60, 128], [100, 156], [120, 200], [146, 214]] }
  ];

  /* 岩。固まりで置く */
  const rockSeeds = [
    // 竹→水車の早瀬
    [170.7, 260.8, 3.1], [176.8, 277.7, 3], [183.7, 296.5, 3.1], [190.5, 315.3, 3], [197.4, 334, 3.2], [226, 338, 3.6], [240, 356, 2.8], [250, 300, 3],
    // 桜のまわり
    [-96, 168, 3], [-116, 160, 2.4], [-104, 196, 2.6], [-84, 214, 3],
    // 眠り島の西と東
    [-46, 352, 3], [-60, 370, 2.6], [36, 356, 2.4],
    // 風鈴の島を囲む岩
    [318, 574, 4.2], [334, 566, 4], [352, 562, 4.4], [370, 566, 4], [386, 576, 4.2], [396, 594, 4], [312, 592, 4], [398, 614, 4],
    [310, 612, 4],
    // 灯台のまわり
    [-140, 612, 3.6], [-94, 618, 3.2], [-150, 640, 3], [-84, 648, 3.4],
    // うずの釜
    [-300, 566, 3], [-340, 574, 3.2], [-284, 590, 2.6],
    // 北の海
    [-40, 700, 3], [40, 690, 2.8], [-60, 760, 3.2], [58, 780, 3], [-24, 800, 2.4], [26, 812, 2.6],
    // 南
    [22, -120, 2.4], [96, -132, 2.8], [58, -118, 2.4], [-40, 52, 2.6], [46, 60, 2.8], [-52, 88, 2.2]
  ];
  W.rocks = rockSeeds.map((s, i) => ({ i, e: s[0], n: s[1], r: s[2], hgt: s[2] * 1.25 + .6 }));

  /* 月のしずく：道しるべを兼ねる。[始点, 終点, 数, ふくらみ] */
  const dropLines = [
    [[2, 24], [5, 84], 5, 0],
    [[-14, 128], [-124, 188], 7, 14], [[26, 128], [136, 210], 7, -14],
    [[4, 132], [-12, 254], 6, 0],
    [[30, -20], [66, -154], 7, 10],
    [[-160, 230], [-256, 372], 8, -26], [[170, 252], [262, 376], 8, 22],
    [[-10, 282], [2, 396], 6, 0],
    [[-134, 222], [-126, 320], 4, 0], [[-118, 344], [-20, 416], 5, 12],
    [[146, 250], [138, 336], 4, 0], [[130, 356], [28, 418], 5, -12],
    [[8, 452], [14, 556], 5, 6],
    [[6, 580], [-102, 640], 6, 10], [[24, 580], [126, 654], 6, -16],
    [[-268, 420], [-216, 498], 4, 0], [[-220, 520], [-308, 592], 5, -14],
    [[276, 426], [268, 518], 4, 0], [[272, 540], [330, 632], 6, -40],
    [[-104, 662], [-6, 740], 6, 12], [[128, 680], [8, 744], 6, 16],
    [[0, 756], [0, 842], 5, 0]
  ];
  W.drops = [];
  dropLines.forEach((L, li) => {
    const [a, b, n, bulge] = L, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? .5 : i / (n - 1), s = Math.sin(t * Math.PI) * bulge;
      W.drops.push({ i: W.drops.length, line: li, e: a[0] + dx * t + dy / l * s, n: a[1] + dy * t - dx / l * s, y: 1.1 });
    }
  });

  /* 浮き灯籠の群れ：石を近くに通すと灯り、そろうと空へのぼる。並びは石の性質に合わせてある。 [e,n,(高さ)] */
  const arc = (c, r, as) => as.map(a => [c[0] + r * Math.sin(a * Math.PI / 180), c[1] + r * Math.cos(a * Math.PI / 180)]);
  W.groups = [
    { id: 'line', p: [[-2, 146], [-7, 176], [-12, 222]] },
    { id: 'arc', p: arc([-148, 204], 41, [28, -8, -44, -80, -116]) },
    { id: 'sky', p: [[-204, 296, 5.6], [-216, 324, 6], [-236, 348, 5.6]] },
    { id: 'rocks', p: [[173.7, 269.2], [180.2, 287.1], [187.1, 305.9], [194, 324.6]] },
    { id: 'whirl', p: [[-229, 552], [-254, 586], [-297, 536], [-256, 512]] },
    { id: 'stream', p: [[110, 420], [52, 398], [-70, 420], [-104, 500], [-96, 580]] },
    { id: 'ice', p: [[74, 590], [120, 606], [170, 604], [204, 638]] }
  ];
  W.floats = [];
  W.groups.forEach((g, gi) => { g.i = gi; g.f = g.p.map(p => { const f = { i: W.floats.length, g: gi, e: p[0], n: p[1], y: p[2] || 0 }; W.floats.push(f); return f; }); });
  W.FLOAT_R = 4.6;        // この距離を通れば灯る

  /* 湖の外縁（楕円）。出ると石は霧にのまれる */
  W.bound = { e: 0, n: 340, re: 500, rn: 640 };

  /* 大なまずが泳ぐ道すじ（目覚めたあと） */
  W.napPath = [[4, 424], [30, 470], [40, 520], [-10, 562], [-46, 600], [-30, 640], [10, 668], [22, 700]];
  W.napDrop = 'r6';

  // ---- z への変換と前計算 ----
  function z(o) { o.x = o.e; o.z = -o.n; return o; }
  [W.islands, W.rests, W.gates, W.lilies, W.reeds, W.ices, W.whirls, W.rocks, W.drops, W.floats].forEach(a => a.forEach(z));
  W.gates.forEach(g => { g.rad = g.h * Math.PI / 180; g.half = 5.2; });
  W.byId = {};
  W.islands.forEach(o => { o.kind = 'island'; W.byId[o.id] = o; });
  W.rests.forEach(o => { o.kind = 'rest'; W.byId[o.id] = o; });
  W.lands = W.islands.concat(W.rests);
  W.lamps = W.islands.filter(o => o.lamp);

  function catmull(p, seg) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        const f = j => .5 * ((2 * b[j]) + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1].slice());
    return out;
  }
  W.catmull = catmull;
  W.currents.forEach(c => {
    const s = catmull(c.pts, 10);
    c.s = s.map((p, i) => {
      const q = s[Math.min(s.length - 1, i + 1)], o = s[Math.max(0, i - 1)];
      return { x: p[0], z: -p[1], h: M.heading(q[0] - o[0], -(q[1] - o[1])) };
    });
  });
  W.currents.forEach(c => { const xs = c.s.map(p => p.x), zs = c.s.map(p => p.z); c.bb = [Math.min(...xs) - c.w, Math.max(...xs) + c.w, Math.min(...zs) - c.w, Math.max(...zs) + c.w]; });
  W.napS = catmull(W.napPath, 12).map(p => ({ x: p[0], z: -p[1] }));

  /* はすの葉を1枚ずつ置く */
  W.pads = [];
  (function () {
    const R = M.rng(54);
    W.lilies.forEach((f, fi) => {
      const tries = f.r * f.r * .9;
      for (let i = 0; i < tries; i++) {
        const a = R() * M.TAU, d = Math.sqrt(R()) * f.r, r = 2 + R() * 1.7;
        const x = f.x + Math.cos(a) * d, zz = f.z + Math.sin(a) * d;
        if (W.pads.some(p => M.dist(p.x, p.z, x, zz) < (p.r + r) * .92)) continue;
        W.pads.push({ i: W.pads.length, f: fi, x, z: zz, r, a: R() * M.TAU, bud: R() < .28 });
      }
    });
  })();

  /* ---- 問い合わせ ---- */
  W.newState = () => ({ lit: {}, broken: {}, current: false, clear: false, napAwake: false, touched: { start: true }, fl: {}, grp: {} });

  /* 目覚めた後の眠り島は、北の休み場へ移る */
  W.pos = function (o, st) {
    if (o.id === 'nap' && st && st.napAwake) return W._napHome || (W._napHome = { x: 22, z: -712 });
    return o;
  };
  W.landAt = function (x, zz, st, pad) {
    for (const o of W.lands) {
      const p = W.pos(o, st);
      if (M.dist(x, zz, p.x, p.z) < o.r + (pad === undefined ? W.SHALLOW : pad)) return o;
    }
    return null;
  };
  W.padAt = function (x, zz) {
    for (const f of W.lilies) {
      if (M.dist(x, zz, f.x, f.z) > f.r + 5) continue;
      let best = null, bd = 1.3;
      for (const p of W.pads) { const d = M.dist(x, zz, p.x, p.z) - p.r; if (d < bd) { bd = d; best = p; } }
      if (best) return best;
    }
    return null;
  };
  const within = (list, pad) => (x, zz) => { for (const f of list) if (M.dist(x, zz, f.x, f.z) < f.r + (pad || 0)) return f; return null; };
  W.iceAt = within(W.ices, 0);
  W.reedAt = within(W.reeds, 0);
  W.whirlAt = within(W.whirls, 1.5);
  W.currentAt = function (x, zz, st) {
    if (!st || !st.current) return null;
    let best = null, bd = 1e9;
    for (const c of W.currents) { if (x < c.bb[0] || x > c.bb[1] || zz < c.bb[2] || zz > c.bb[3]) continue; for (const s of c.s) {
      const d = M.dist(x, zz, s.x, s.z);
      if (d < c.w && d < bd) { bd = d; best = s; }
    } }
    return best;
  };
  W.outside = function (x, zz) {
    const b = W.bound; return Math.hypot((x - b.e) / b.re, (-zz - b.n) / b.rn) > 1;
  };
  W.litCount = st => Object.keys(st.lit).length + Object.keys(st.grp).length;
  W.TOTAL = W.lamps.length + W.groups.length;

  if (typeof module !== 'undefined') module.exports = MK;
})(typeof window !== 'undefined' ? window : globalThis);
