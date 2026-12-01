/*
 * 刃鳴 HANARI — 技の定義を組み立てる共通部分と、全員共通のやられ・ガード動作
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const L = HN.PL;

  // 体のカプセル（リグ空間）: 頭・胴・腿・すね・上腕
  HN.hurtCaps = function (rig) {
    const J = rig.J, D = rig.D;
    const r = D.bodyR || 0.25;
    return [
      { a: J.head, b: J.head, r: 0.115, part: 'head' },
      { a: J.pelvis, b: J.chestTop, r: r * 0.62, part: 'body' },
      { a: J.hipL, b: J.kneeL, r: 0.075, part: 'leg' },
      { a: J.hipR, b: J.kneeR, r: 0.075, part: 'leg' },
      { a: J.kneeL, b: J.ankleL, r: 0.06, part: 'leg' },
      { a: J.kneeR, b: J.ankleR, r: 0.06, part: 'leg' },
      { a: J.shL, b: J.elL, r: 0.06, part: 'arm' },
      { a: J.shR, b: J.elR, r: 0.06, part: 'arm' },
    ];
  };

  // キャラ定義の makeMoves を実行して技表を作る
  HN.buildMoves = function (def, stance) {
    if (!def.makeMoves) return {};
    const out = def.makeMoves(stance, HN.PL, def);
    for (const k in out) {
      const m = out[k];
      m.id = k;
      if (!(m.anim instanceof HN.AnimDef)) m.anim = new HN.AnimDef(k, m.keys, { len: m.len, frame: m.frame });
    }
    return out;
  };

  // 構えの値を取り出す（作者向け）
  HN.stanceObj = function (stance) {
    const o = {};
    for (const k of HN.PKEYS) {
      const n = HN.PDIM[k];
      o[k] = n === 1 ? stance[L[k]] : Array.from(stance.slice(L[k], L[k] + n));
    }
    return o;
  };
  // 構えに戻るキー（踏み込んだ分 dz を足して）
  HN.backToStance = function (stance, t, dz, extra, e) {
    const o = HN.stanceObj(stance);
    o.t = t; o.e = e || 'io';
    o.root = [0, dz || 0];
    o.fL = o.fL.slice(); o.fR = o.fR.slice();
    o.fL[2] += dz || 0; o.fR[2] += dz || 0;
    o.ry = 0;
    return Object.assign(o, extra || {});
  };

  // ---- 共通のやられ・ガード ----
  // 腕は「構えからの差分」（hRd・bRd）で書くので、どの武器でも破綻しにくい
  HN.buildReactions = function (def, stance) {
    const S = HN.stanceObj(stance);
    const two = S.wL > 0.5;
    const A = (name, keys, opt) => new HN.AnimDef(name, keys, Object.assign({ frame: 'root' }, opt || {}));
    const back = (t, extra, e) => Object.assign(HN.backToStance(stance, t, 0), extra || {}, { e: e || 'io' });
    const freeL = two ? {} : { hLd: [0, 0, 0] };
    const R = {};
    // 軽い被弾（頭が後ろへ）
    R.hitL = A('hitL', [
      { t: 3, e: 'out', hipd: [0, -0.015, -0.05], hipRd: [-4, 6, 0], spine: [-6, 0, 0], chest: [-12, 8, 4], head: [-18, 12, 6], hRd: [12, 10, -0.05], bRd: [15, 12] },
      { t: 10, e: 'io', hipd: [0, -0.02, -0.03], spine: [-2, 0, 0], chest: [-6, 4, 2], head: [-6, 5, 2], hRd: [6, 4, -0.03], bRd: [8, 6] },
      back(20),
    ], { len: 20 });
    // 胴への被弾（体が折れる）
    R.hitM = A('hitM', [
      { t: 3, e: 'out', hipd: [0, -0.04, -0.07], hipRd: [6, -6, 0], spine: [14, 0, 0], chest: [16, -6, -3], head: [14, -4, 0], hRd: [-6, -14, -0.08], bRd: [-10, -20] },
      { t: 12, e: 'io', hipd: [0, -0.05, -0.05], spine: [8, 0, 0], chest: [8, -2, 0], head: [6, 0, 0], hRd: [-3, -8, -0.05], bRd: [-6, -10] },
      back(24),
    ], { len: 24 });
    // 重い被弾（後ろへよろける）
    R.hitH = A('hitH', [
      { t: 4, e: 'out', hipd: [0, -0.05, -0.12], hipRd: [-8, 14, 4], spine: [-10, 4, 0], chest: [-18, 14, 8], head: [-20, 14, 8], hRd: [25, 25, -0.08], bRd: [40, 30], fLd: [-0.02, 0, -0.18], fRd: [0, 0, -0.05] },
      { t: 14, e: 'io', hipd: [0, -0.08, -0.06], hipRd: [4, 8, 2], spine: [6, 2, 0], chest: [4, 6, 2], head: [4, 4, 0], hRd: [8, 6, -0.04], bRd: [15, 10], fRd: [0, 0, -0.22] },
      back(34),
    ], { len: 34 });
    // カウンターでよろめく（大きな隙）
    R.stagger = A('stagger', [
      { t: 5, e: 'out', hipd: [0.03, -0.06, -0.1], hipRd: [-6, 20, 8], spine: [-8, 8, 4], chest: [-16, 18, 10], head: [-16, 16, 10], hRd: [35, 20, -0.1], bRd: [55, 30], fLd: [-0.05, 0, -0.2] },
      { t: 18, e: 'io', hipd: [0.05, -0.12, -0.05], hipRd: [10, 10, 6], spine: [12, 4, 0], chest: [10, 8, 6], head: [10, 6, 2], hRd: [10, -20, -0.1], bRd: [10, -30], fRd: [0.05, 0, -0.3] },
      { t: 34, e: 'io', hipd: [0.0, -0.09, 0.0], spine: [6, 0, 0], chest: [4, 2, 0], hRd: [4, -10, -0.05], bRd: [4, -15] },
      back(46),
    ], { len: 46 });
    // ガード（受け）：ガードの構えに差分を足す
    const GS = HN.stanceObj(HN.compileStance(Object.assign({}, def.stance, def.guard || {})));
    const add = (base, d) => { const o = {}; for (const k in base) o[k] = Array.isArray(base[k]) ? base[k].slice() : base[k]; for (const k in d) { if (Array.isArray(d[k])) o[k] = o[k].map((v, i) => v + (d[k][i] || 0)); else o[k] = d[k]; } return o; };
    R.block = A('block', [
      Object.assign(add(GS, { hip: [0, -0.01, -0.04], chest: [-5, 0, 0], hR: [4, 6, -0.06], bR: [6, 8] }), { t: 2, e: 'out' }),
      Object.assign(add(GS, {}), { t: 9, e: 'io' }),
    ], { len: 12 });
    R.blockH = A('blockH', [
      Object.assign(add(GS, { hip: [0, -0.04, -0.09], hipR: [-4, 6, 0], chest: [-9, 4, 0], hR: [8, 10, -0.1], bR: [12, 14], fR: [0, 0, -0.06] }), { t: 3, e: 'out' }),
      Object.assign(add(GS, {}), { t: 14, e: 'io' }),
    ], { len: 18 });
    // 弾かれた（武器が跳ね上がり、大きくのけぞる）
    R.parried = A('parried', [
      { t: 5, e: 'out', hipd: [0, -0.02, -0.12], hipRd: [-10, 16, 0], spine: [-12, 6, 0], chest: [-20, 16, 6], head: [-14, 10, 6], hR: [40, 55, 0.42], bR: [60, 110], eR: [0, 1, 0], wL: two ? 0.0 : S.wL, hL: [-40, 10, 0.4], bL: [-30, 30], fLd: [0, 0, -0.18] },
      { t: 22, e: 'io', hipd: [0, -0.06, -0.08], spine: [-6, 4, 0], chest: [-10, 10, 4], head: [-6, 6, 2], hR: [30, 40, 0.4], bR: [40, 95], hL: [-35, 0, 0.38] },
      Object.assign(back(40), { e: 'io' }),
    ], { len: 40 });
    // ガードを崩された
    R.crush = A('crush', [
      { t: 6, e: 'out', hipd: [0.04, -0.09, -0.14], hipRd: [-6, 28, 6], spine: [-6, 10, 4], chest: [-14, 26, 10], head: [-10, 18, 6], hR: [80, 20, 0.45], bR: [110, 40], eR: [1, 0, 0], wL: 0, hL: [-50, -10, 0.42], bL: [-40, 0], fLd: [-0.05, 0, -0.25] },
      { t: 26, e: 'io', hipd: [0.03, -0.12, -0.08], spine: [10, 6, 2], chest: [6, 14, 6], head: [6, 6, 2], hR: [60, -10, 0.42], bR: [80, 0], hL: [-40, -20, 0.38] },
      Object.assign(back(50), { e: 'io' }),
    ], { len: 50 });
    // 弾いた側（鋭く払う）
    R.parry = A('parry', [
      { t: 3, e: 'out3', hipd: [0, -0.04, 0.02], chest: [2, -16, -4], hRd: [-35, 25, 0.06], bRd: [-60, 35] },
      { t: 9, e: 'io', chest: [2, -10, -2], hRd: [-25, 18, 0.04], bRd: [-40, 25] },
      back(18),
    ], { len: 18 });
    // 鍔迫り（弾き合う）
    R.clash = A('clash', [
      { t: 3, e: 'out', hipd: [0, -0.03, -0.08], chest: [-8, 6, 2], hRd: [10, 20, -0.06], bRd: [20, 35] },
      back(20),
    ], { len: 20 });
    // 浮き（空中）
    R.air = A('air', [
      { t: 6, e: 'out', hipd: [0, 0.0, -0.05], hipR: [-30, 0, 0], spine: [-14, 0, 0], chest: [-14, 6, 0], head: [-20, 0, 0], hR: [40, 30, 0.45], bR: [70, 60], wL: 0, hL: [-40, 25, 0.42], bL: [-50, 30], fL: [-0.12, 0.15, -0.25, -10, 30], fR: [0.12, 0.05, 0.25, 10, 20] },
      { t: 30, e: 'io', hipR: [-60, 0, 0], spine: [-10, 0, 0], chest: [-10, 0, 0], head: [-10, 0, 0], fL: [-0.12, 0.25, 0.1, -10, 30], fR: [0.12, 0.35, 0.3, 10, 20] },
    ], { len: 30 });
    // 倒れる→寝た姿勢
    const lying = { hip: [0, -0.78, -0.35], hipR: [-84, 0, 0], spine: [-4, 0, 0], chest: [-4, 0, 0], head: [-10, 0, 0], look: 0.2, hR: [70, -20, 0.48], bR: [100, -10], eR: [0, 0, 1], wL: 0, hL: [-70, -20, 0.48], bL: [-100, -10], eL: [0, 0, 1], fL: [-0.16, 0, 0.35, -15, -10], fR: [0.16, 0, 0.42, 15, -10], pR: [0.3, -1, 0], pL: [-0.3, -1, 0] };
    R.down = A('down', [
      { t: 4, e: 'out', hip: [0, -0.3, -0.15], hipR: [-30, 0, 0], chest: [-10, 0, 0], head: [-10, 0, 0], hR: [50, 10, 0.45], bR: [80, 20], wL: 0, hL: [-50, 10, 0.45], bL: [-80, 20], fL: [-0.15, 0, 0.1, -10, 0], fR: [0.15, 0, 0.18, 10, 0] },
      Object.assign({ t: 14, e: 'in' }, lying),
      Object.assign({ t: 18, e: 'out' }, lying, { hip: [0, -0.74, -0.35] }),
      Object.assign({ t: 30, e: 'io' }, lying),
    ], { len: 30 });
    R.getup = A('getup', [
      Object.assign({ t: 1 }, lying),
      { t: 10, e: 'io', hip: [0, -0.55, -0.15], hipR: [-30, 0, 0], spine: [20, 0, 0], chest: [20, 0, 0], head: [10, 0, 0], look: 0.6, hR: [40, -40, 0.4], bR: [40, -10], hL: [-40, -40, 0.4], fL: [-0.16, 0, 0.0, -15, 0], fR: [0.16, 0.0, 0.2, 15, 0] },
      { t: 20, e: 'io', hip: [0, -0.3, 0.0], hipR: [10, -10, 0], spine: [16, 4, 0], chest: [10, 6, 0], head: [0, 0, 0], look: 1, hRd: [10, -20, -0.05], bRd: [10, -20], wL: S.wL },
      back(34),
    ], { len: 34 });
    // KO（ゆっくり崩れる）
    R.ko = A('ko', [
      { t: 8, e: 'out', hipd: [0, -0.08, -0.12], hipR: [-12, 10, 4], spine: [-10, 0, 0], chest: [-18, 10, 6], head: [-24, 10, 8], hRd: [30, 30, -0.05], bRd: [50, 40], wL: 0, hL: [-40, 10, 0.4], bL: [-40, 0] },
      { t: 26, e: 'in', hip: [0, -0.5, -0.25], hipR: [-40, 6, 0], chest: [-14, 4, 0], head: [-14, 0, 0], look: 0.3, hR: [60, 0, 0.45], bR: [90, 0], fL: [-0.15, 0, 0.1, -10, 0], fR: [0.15, 0, 0.25, 10, 0] },
      Object.assign({ t: 40, e: 'out' }, lying, { hip: [0, -0.74, -0.42] }),
      Object.assign({ t: 60, e: 'io' }, lying, { hip: [0, -0.78, -0.42], look: 0 }),
    ], { len: 60 });
    // 投げられる（つかまれてよろける）→ 実際の投げは技側の同期で上書き
    R.thrown = A('thrown', [
      { t: 6, e: 'out', hipd: [0, -0.04, 0.05], chest: [10, 0, 0], head: [10, 0, 0], hRd: [-10, -20, -0.1], bRd: [-10, -20] },
      { t: 30, e: 'io', hipd: [0, -0.1, -0.1], chest: [-20, 0, 0], head: [-20, 0, 0] },
    ], { len: 30 });
    // 投げ抜け
    R.teched = A('teched', [
      { t: 4, e: 'out', hipd: [0, -0.04, -0.1], chest: [-8, 0, 0], hRd: [10, 10, -0.06], bRd: [10, 10], fLd: [0, 0, -0.12] },
      back(22),
    ], { len: 22 });
    // リングアウト（落ちながらもがく）
    R.fall = A('fall', [
      { t: 8, e: 'out', hipR: [-20, 0, 0], chest: [-30, 0, 0], head: [-20, 0, 0], hR: [70, 50, 0.5], bR: [90, 70], wL: 0, hL: [-70, 50, 0.5], bL: [-90, 70], fL: [-0.15, 0.2, -0.2, 0, 20], fR: [0.15, 0.1, 0.2, 0, 20] },
      { t: 20, e: 'io', hipR: [-40, 0, 0], chest: [-20, 0, 0], hR: [60, 70, 0.5], hL: [-60, 70, 0.5], fL: [-0.15, 0.4, 0.0, 0, 20], fR: [0.15, 0.3, 0.3, 0, 20] },
      { t: 40, e: 'io', hipR: [-60, 0, 0], chest: [-25, 0, 0], hR: [80, 40, 0.5], hL: [-80, 40, 0.5] },
    ], { len: 40 });
    // 勝ち（キャラごとの決めポーズ、なければ共通）
    if (def.winKeys) R.win = A('win', def.winKeys(S), { len: 120 });
    else R.win = A('win', [
      { t: 18, e: 'io', hip: [0, -0.02, 0], spine: [-2, 0, 0], chest: [-4, 0, 0], head: [-6, 0, 0], hRd: [30, -15, -0.05], bRd: [50, -40] },
      { t: 120, e: 'io' },
    ], { len: 120 });
    // 負け（膝をつく）
    R.lose = A('lose', [
      { t: 20, e: 'io', hip: [0, -0.42, -0.05], hipR: [10, -10, 0], spine: [14, 0, 0], chest: [16, 0, 0], head: [20, 0, 0], look: 0.2, hR: [30, -55, 0.45], bR: [20, -70], wL: 0, hL: [-20, -50, 0.35], bL: [-20, -60], fL: [-0.12, 0, -0.32, -10, 50], fR: [0.12, 0, 0.25, 0, 0] },
      { t: 60, e: 'io', hip: [0, -0.45, -0.06], spine: [16, 0, 0], chest: [18, 0, 0], head: [24, 0, 0] },
    ], { len: 60 });
    return R;
  };
})(typeof window !== 'undefined' ? window : globalThis);
