// ルールセット：現行（5 夜）と、全 20 夜の設計案
// どの数値も「研究用の候補」。ゲーム本体には使われない。
'use strict';
const RS = {};

// ---------- 共通の部品・経済（現行の値） ----------
RS.basePrice = { flame: 3, up: 2, down: 2, lens: 6, prism: 7, ember: 5, col: 8, wild: 10, glow: 7 };
RS.currentPool = n => { const p = ['flame', 'flame', 'lens', 'up', 'down']; if (n >= 2) p.push('prism', 'lens'); if (n >= 3) p.push('ember', 'ember', 'prism'); return p; };

// ---------- 現行の 5 夜（sim.js の LR.NIGHTS と同じ） ----------
const CUR_NIGHTS = [
  { name: '凪の夜', ships: [[0, 'boat', 3], [1, 'boat', 3], [3, 'boat', 4], [4, 'boat', 4], [6, 'boat', 5], [6, 'boat', 5], [8, 'cargo', 8], [9, 'boat', 6]], gulls: [] },
  { name: 'うねりの夜', ships: [[0, 'boat', 7], [0, 'boat', 6], [2, 'fast', 3], [3, 'boat', 9], [4, 'cargo', 13], [6, 'boat', 10], [6, 'fast', 4], [8, 'boat', 10], [9, 'boat', 10], [10, 'fast', 5], [11, 'boat', 11]], gulls: [] },
  { name: '霧の夜', ships: [[0, 'boat', 10], [0, 'fog', 5], [2, 'boat', 12], [3, 'fog', 6], [4, 'fast', 7], [5, 'cargo', 20], [7, 'fog', 8], [7, 'boat', 14], [9, 'boat', 14], [10, 'fog', 9], [11, 'fast', 8], [12, 'boat', 16]], gulls: [[4, 1], [9, 1]] },
  { name: '風の夜', ships: [[0, 'boat', 18], [0, 'fast', 9], [1, 'fog', 10], [3, 'boat', 22], [4, 'cargo', 30], [5, 'fast', 12], [6, 'fog', 13], [8, 'boat', 26], [8, 'boat', 22], [10, 'fog', 15], [11, 'fast', 14], [12, 'boat', 30], [13, 'fog', 16]], gulls: [[3, 1], [7, 1], [11, 1]] },
  { name: '嵐の夜', ships: [[0, 'boat', 30], [0, 'fog', 16], [1, 'fast', 16], [3, 'boat', 36], [4, 'fog', 20], [5, 'liner', 110], [6, 'fast', 18], [8, 'boat', 40], [9, 'fog', 22], [11, 'fast', 20], [12, 'boat', 44], [14, 'fog', 24]], gulls: [[2, 1], [6, 2], [10, 1], [13, 1]] },
];
RS.current = function (compat) {
  return {
    id: 'current5', compat: compat !== false, DIST: 6, src0: 1, tokens0: 3, coins0: 0,
    startReels: ['F___F___', '_L___F__', '__F___L_'], addReel: { 3: '_F___L__' },
    nights: CUR_NIGHTS.map((d, i) => Object.assign({ reels: i >= 3 ? 4 : 3 }, d)),
    price: Object.assign({}, RS.basePrice), maxlv: { flame: 3, lens: 3 },
    wick: { cap: 4, price: lv => 10 + lv * 8 }, zen: { cap: 6, price: lv => 6 + lv * 4 },
    remove: { price: 4, min: 5 }, reroll: 1, pool: RS.currentPool,
    zoro: { mult: { 3: 2, 4: 3, 5: 3 }, stack: 'mul' }, tokens: {}, hardMul: 1.5, emberMax: 9,
  };
};

// 研究の実行では乱数を用途ごとに独立させる（compat=false）。ルールの数値は現行と同じ
RS.current5 = () => Object.assign(RS.current(false), { id: 'current5' });

// ======================================================================
// 全 20 夜のキャンペーン（研究用の設計案）
// 船の必要光量は「相対値 × その夜の光の単位 U」。U は calibrate.js が、狙いの初回突破率に合わせて夜ごとに決める。
// { abs: 数 } は「昔の夜と同じ数値の船」（成長を実感させるための再登場）。U に関係なく固定
// ======================================================================
const ROLE_TARGET = { learn: 0.97, release: 0.95, discover: 0.9, build: 0.87, mid: 0.85, challenge: 0.76, finale: 0.72, final: 0.65 };
RS.ROLE_TARGET = ROLE_TARGET;
// 基本型（危ないときだけ 1 コマずらす・組み替えは少し）の初回突破率の下限。初めての人が何度も足止めされないように
RS.BASIC_FLOOR = { learn: 0.9, release: 0.8, discover: 0.6, build: 0.55, mid: 0.5, challenge: 0.4, finale: 0.35, final: 0.3 };
const abs = v => ({ abs: v });
RS.CAMP_TPL = [
  // ---- 第 1 章 灯台の目覚め（3 本リール） ----
  { name: '凪の夜', en: 'Calm Night', ch: 1, role: 'learn', sea: '凪', fixed: CUR_NIGHTS[0] },
  { name: 'うねりの夜', en: 'Night of Swells', ch: 1, role: 'learn', sea: 'うねり', fixed: CUR_NIGHTS[1] },
  { name: '霧の夜', en: 'Night of Fog', ch: 1, role: 'discover', sea: '霧・カモメ', fixed: CUR_NIGHTS[2] },
  { name: '潮騒の夜', en: 'Night of the Roaring Tide', ch: 1, role: 'finale', sea: '風・カモメ',
    tpl: [[0, 'boat', 1.8], [0, 'fast', 0.9], [1, 'fog', 1.0], [3, 'boat', 2.2], [4, 'cargo', 3.0], [5, 'fast', 1.2], [6, 'fog', 1.3], [8, 'boat', 2.6], [8, 'boat', 2.2], [10, 'fog', 1.5], [11, 'fast', 1.4], [12, 'boat', 3.0]],
    gulls: [[3, 1], [7, 1], [11, 1]] },
  // ---- 第 2 章 霧を照らす光（4 本リール） ----
  { name: '歯車の夜', en: 'Night of the Fourth Gear', ch: 2, role: 'release', sea: '凪',
    tpl: [[0, 'boat', 1.5], [0, 'boat', 1.5], [2, 'boat', 2.0], [3, 'cargo', 2.5], [4, 'fast', 1.0], [5, 'boat', 2.0], [6, 'boat', 2.0], [7, 'boat', 2.5], [8, 'cargo', 3.0], [9, 'fast', 1.2], [10, 'boat', 2.5], [11, 'boat', 3.0]], gulls: [] },
  { name: '双子の帆の夜', en: 'Night of Twin Sails', ch: 2, role: 'discover', sea: '薄霧・カモメ',
    tpl: [[0, 'boat', 1.5], [1, 'twin', 3.0], [3, 'fog', 1.0], [4, 'boat', 2.0], [5, 'fast', 1.0], [6, 'cargo', 2.5], [7, 'twin', 3.5], [8, 'fog', 1.2], [9, 'boat', 2.5], [10, 'fast', 1.2], [12, 'boat', 2.5]], gulls: [[6, 1]] },
  { name: '深い霧の夜', en: 'Night of Deep Fog', ch: 2, role: 'mid', sea: '濃霧・カモメ',
    tpl: [[0, 'fog', 1.0], [0, 'boat', 1.5], [2, 'fog', 1.2], [3, 'boat', 2.0], [4, 'fog', 1.3], [5, 'cargo', 3.0], [6, 'fast', 1.2], [7, 'fog', 1.5], [8, 'boat', 2.5], [9, 'fog', 1.6], [10, 'twin', 3.5], [11, 'fast', 1.3], [12, 'fog', 1.8]], gulls: [[4, 1], [9, 1]] },
  { name: 'ひかり丸の夜', en: 'Night of the Hikari-maru', ch: 2, role: 'finale', sea: '嵐・カモメ',
    tpl: [[0, 'boat', 2.0], [0, 'fog', 1.0], [1, 'fast', 1.0], [3, 'boat', 2.4], [4, 'fog', 1.3], [5, 'liner', 7.3], [6, 'fast', 1.2], [8, 'boat', 2.6], [9, 'fog', 1.5], [11, 'fast', 1.3], [12, 'boat', 2.9], [14, 'fog', 1.6]],
    gulls: [[2, 1], [6, 2], [10, 1], [13, 1]] },
  // ---- 第 3 章 光学装置の発展 ----
  { name: '集光の夜', en: 'Night of Gathering Light', ch: 3, role: 'release', sea: '凪',
    tpl: [[0, 'boat', 1.5], [0, 'boat', 0, abs(14)], [1, 'fog', 0, abs(9)], [2, 'boat', 2.0], [3, 'cargo', 2.5], [4, 'fog', 1.3], [5, 'boat', 2.0], [6, 'boat', 0, abs(22)], [6, 'fog', 0, abs(13)], [7, 'cargo', 3.0], [8, 'boat', 2.5], [9, 'fast', 1.2], [10, 'fog', 1.5], [11, 'boat', 2.5], [12, 'boat', 3.0]], gulls: [] },
  { name: '船団の夜', en: 'Night of the Convoy', ch: 3, role: 'discover', sea: '凪・カモメ',
    tpl: [[0, 'flot', 0.5, { k: 4 }], [1, 'boat', 2.0], [2, 'fog', 1.2], [3, 'flot', 0.6, { k: 5 }], [4, 'boat', 2.0], [5, 'cargo', 3.0], [6, 'fast', 1.2], [7, 'flot', 0.6, { k: 5 }], [8, 'boat', 2.5], [9, 'fog', 1.4], [10, 'flot', 0.7, { k: 6 }], [11, 'twin', 3.5], [12, 'boat', 2.5]], gulls: [[5, 1]] },
  { name: '潮目の夜', en: 'Night of the Turning Tide', ch: 3, role: 'build', sea: '霧・カモメ',
    tpl: [[0, 'boat', 2.0], [0, 'fog', 1.2], [2, 'twin', 3.5], [3, 'boat', 2.2], [4, 'cargo', 3.0], [5, 'fast', 1.2], [6, 'fog', 1.4], [7, 'flot', 0.6, { k: 5 }], [8, 'boat', 2.5], [9, 'twin', 4.0], [10, 'fast', 1.3], [11, 'fog', 1.6], [12, 'boat', 3.0]], gulls: [[3, 1], [8, 1]] },
  { name: '嵐の前触れ', en: 'Omen of the Storm', ch: 3, role: 'finale', sea: '嵐・カモメ',
    tpl: [[0, 'boat', 2.0], [0, 'fast', 1.1], [1, 'fog', 1.3], [2, 'twin', 4.0], [3, 'boat', 2.5], [4, 'fog', 1.5], [5, 'cargo', 3.0], [6, 'fast', 1.3], [7, 'flot', 0.7, { k: 5 }], [8, 'fog', 1.7], [9, 'boat', 2.8], [10, 'twin', 4.5], [11, 'fast', 1.4], [12, 'fog', 1.8], [13, 'boat', 3.0]],
    gulls: [[2, 1], [5, 1], [8, 2], [11, 1]] },
  // ---- 第 4 章 嵐を越える灯台 ----
  { name: '大潮の夜', en: 'Night of the Spring Tide', ch: 4, role: 'release', sea: '凪',
    tpl: [[0, 'boat', 1.5], [0, 'boat', 1.5], [0, 'flot', 0.5, { k: 6 }], [1, 'boat', 0, abs(30)], [2, 'cargo', 2.5], [3, 'flot', 0.6, { k: 6 }], [4, 'boat', 2.0], [4, 'boat', 2.0], [5, 'fog', 0, abs(16)], [6, 'fast', 1.0], [7, 'flot', 0.6, { k: 8 }], [8, 'boat', 2.5], [9, 'cargo', 3.0], [10, 'boat', 2.5], [11, 'flot', 0.7, { k: 8 }]], gulls: [] },
  { name: '双胴船団の夜', en: 'Night of the Twin Convoys', ch: 4, role: 'mid', sea: '霧・カモメ',
    tpl: [[0, 'twin', 3.5], [1, 'boat', 2.0], [2, 'flot', 0.6, { k: 6 }], [3, 'fog', 1.4], [4, 'twin', 4.0], [5, 'cargo', 3.0], [6, 'fast', 1.3], [7, 'flot', 0.7, { k: 6 }], [8, 'fog', 1.6], [9, 'twin', 4.5], [10, 'boat', 2.8], [11, 'fast', 1.4], [12, 'flot', 0.8, { k: 6 }], [13, 'boat', 3.0]], gulls: [[4, 1], [10, 1]] },
  { name: '嵐の夜', en: 'Night of the Storm', ch: 4, role: 'challenge', sea: '嵐・カモメ多数',
    tpl: [[0, 'boat', 2.2], [0, 'fog', 1.4], [1, 'fast', 1.3], [2, 'fog', 1.5], [3, 'boat', 2.6], [4, 'twin', 4.5], [5, 'fast', 1.4], [6, 'fog', 1.7], [7, 'cargo', 3.0], [8, 'boat', 3.0], [9, 'fog', 1.8], [10, 'fast', 1.5], [11, 'flot', 0.8, { k: 6 }], [12, 'fog', 2.0], [13, 'boat', 3.2], [14, 'fast', 1.6]],
    gulls: [[1, 1], [4, 2], [7, 1], [10, 2], [13, 1]] },
  { name: '星降る凪', en: 'Starfall Calm', ch: 4, role: 'release', sea: '凪',
    tpl: [[0, 'flot', 0.5, { k: 8 }], [0, 'boat', 0, abs(44)], [1, 'boat', 2.0], [2, 'flot', 0.6, { k: 8 }], [3, 'fog', 0, abs(24)], [4, 'boat', 2.0], [5, 'cargo', 2.5], [6, 'flot', 0.6, { k: 10 }], [7, 'boat', 2.5], [8, 'twin', 3.5], [9, 'flot', 0.7, { k: 10 }], [10, 'boat', 2.5], [11, 'cargo', 3.0], [12, 'flot', 0.8, { k: 10 }]], gulls: [] },
  // ---- 第 5 章 海を導く大灯台 ----
  { name: '霧の大船団', en: 'Great Convoy in the Fog', ch: 5, role: 'challenge', sea: '濃霧・カモメ',
    tpl: [[0, 'fog', 1.4], [0, 'flot', 0.7, { k: 6 }], [1, 'boat', 2.5], [2, 'fog', 1.6], [3, 'flot', 0.8, { k: 6 }], [4, 'twin', 4.5], [5, 'fog', 1.8], [6, 'cargo', 3.0], [7, 'flot', 0.8, { k: 8 }], [8, 'fog', 2.0], [9, 'fast', 1.5], [10, 'boat', 3.0], [11, 'fog', 2.1], [12, 'flot', 0.9, { k: 8 }], [13, 'twin', 5.0]], gulls: [[3, 1], [9, 1]] },
  { name: '灯台守の宴', en: "Keepers' Feast", ch: 5, role: 'release', sea: '凪',
    tpl: [[0, 'flot', 0.6, { k: 10 }], [0, 'boat', 2.0], [1, 'boat', 0, abs(40)], [2, 'flot', 0.6, { k: 10 }], [3, 'boat', 2.0], [4, 'cargo', 2.5], [5, 'flot', 0.7, { k: 10 }], [6, 'twin', 3.5], [7, 'boat', 2.5], [8, 'flot', 0.7, { k: 12 }], [9, 'boat', 2.5], [10, 'fog', 1.5], [11, 'flot', 0.8, { k: 12 }]], gulls: [] },
  { name: '大嵐の前夜', en: 'Eve of the Tempest', ch: 5, role: 'challenge', sea: '嵐・カモメ多数',
    tpl: [[0, 'boat', 2.5], [0, 'fog', 1.6], [1, 'twin', 4.5], [2, 'fast', 1.5], [3, 'fog', 1.8], [4, 'flot', 0.8, { k: 8 }], [5, 'boat', 3.0], [6, 'fog', 2.0], [7, 'twin', 5.0], [8, 'fast', 1.6], [9, 'cargo', 3.0], [10, 'fog', 2.2], [11, 'flot', 0.9, { k: 8 }], [12, 'boat', 3.3], [13, 'fast', 1.7], [14, 'fog', 2.3]],
    gulls: [[2, 1], [5, 2], [9, 1], [12, 2]] },
  { name: 'ひかり丸の帰還', en: 'Return of the Hikari-maru', ch: 5, role: 'final', sea: '大嵐・カモメ多数',
    tpl: [[0, 'boat', 2.5], [0, 'fog', 1.6], [1, 'flot', 0.8, { k: 8 }], [2, 'fast', 1.5], [3, 'twin', 4.5], [4, 'fog', 1.8], [5, 'liner', 9.0], [6, 'flot', 0.9, { k: 8 }], [7, 'fast', 1.6], [8, 'fog', 2.0], [9, 'twin', 5.0], [10, 'boat', 3.0], [11, 'flot', 1.0, { k: 10 }], [12, 'fog', 2.2], [13, 'boat', 3.3], [14, 'fast', 1.8]],
    gulls: [[2, 1], [6, 2], [10, 1], [13, 2]] },
];
// 見やすい数に丸める
RS.nice = function (v) { if (v < 1) return 1; if (v < 100) return Math.round(v); if (v < 1000) return Math.round(v / 5) * 5; return Math.round(v / 50) * 50; };
// 相対値の表と U から、夜の定義（engine.js の形）を作る
RS.materialize = function (t, U, reels, R) {
  const head = { name: t.name, en: t.en, ch: t.ch, role: t.role, sea: t.sea, reels: reels };
  if (t.fixed) return Object.assign(head, { U: null, ships: t.fixed.ships.map(e => e.slice()), gulls: t.fixed.gulls.map(g => g.slice()) });
  // R.twinScale：双胴船の相対値に掛ける数（初案は 1。推奨案は 2.2＝初案では易しすぎたため）
  const ships = t.tpl.map(e => { const o = e[3] || {}; const k = (e[1] === 'twin' && R && R.twinScale) ? R.twinScale : 1; const need = o.abs != null ? o.abs : RS.nice(e[2] * k * U); return o.k ? [e[0], e[1], need, { k: o.k }] : [e[0], e[1], need]; });
  return Object.assign(head, { U: U, ships: ships, gulls: (t.gulls || []).map(g => g.slice()) });
};
// 夜 n に新しく加わるもの（表示用）。手書きのラベルではなく、ルールセットの設定から求める（設定と資料が食い違わないように）
//   いつ使えるかは研究用エンジンの決まりどおり：リール＝その夜のはじめ、灯芯の上限＝その夜の前の工房から、
//   部品＝その夜のあとの工房から（品ぞろえ R.pool(n) は第 n 夜を越えたあとの工房で使う）、船・カモメ＝その夜に初めて現れる
const JA_PART = { flame: '炎', lens: 'レンズ', up: '上の鏡', down: '下の鏡', prism: 'プリズム', ember: '種火', col: '集光器', glow: '蓄光石', wild: '万華鏡' };
const JA_SHIP = { boat: '小舟', fast: '早舟', fog: '霧の船', cargo: '貨物船', liner: 'ひかり丸', twin: '双胴船', flot: '船団' };
RS.unlocksOf = function (R, n) {
  const out = [], at = k => R.nights[k - 1];
  if (n > 1 && at(n).reels > at(n - 1).reels) out.push(at(n).reels + ' 本目のリール');
  const cap = k => typeof R.wick.cap === 'function' ? R.wick.cap(k) : R.wick.cap;
  if (n > 1 && cap(n) > cap(n - 1)) out.push('灯芯の上限 ' + cap(n) + '（この夜の前の工房から）');
  const lv = (t, k) => typeof R.maxlv[t] === 'function' ? R.maxlv[t](k) : R.maxlv[t];
  for (const t of ['flame', 'lens']) if (n > 1 && lv(t, n) > lv(t, n - 1)) out.push(JA_PART[t] + 'の強化 Lv' + lv(t, n) + '（この夜のあとの工房から）');
  if (R.pool) { const prev = new Set(n > 1 ? R.pool(n - 1) : []); const now = [...new Set(R.pool(n))].filter(t => !prev.has(t)); if (now.length) out.push(now.map(t => JA_PART[t] || t).join('・') + (n > 1 ? '（この夜のあとの工房から）' : '')); }
  const seen = new Set(); for (let k = 1; k < n; k++) at(k).ships.forEach(e => seen.add(e[1]));
  const ships = [...new Set(at(n).ships.map(e => e[1]))].filter(t => !seen.has(t));
  if (ships.length) out.push(ships.map(t => JA_SHIP[t]).join('・'));
  if (at(n).gulls.length && !R.nights.slice(0, n - 1).some(d => d.gulls.length)) out.push('カモメ');
  return out;
};
// 部品の品ぞろえ（夜ごと）
RS.campPool = R => n => {
  const p = RS.currentPool(n).slice();
  if (R.parts.col && n >= R.parts.col) p.push('col', 'col');
  if (R.parts.glow && n >= R.parts.glow) p.push('glow', 'glow');
  if (R.parts.wild && n >= R.parts.wild) p.push('wild');
  return p;
};
// 4 本案（A4）の土台。U は較正の結果（data/calib/<id>.json）があればそれを使う
RS.campBase = function (id, opts) {
  opts = opts || {};
  const R = {
    id: id, compat: false, DIST: 6, src0: 1, tokens0: 3, coins0: 0,
    startReels: ['F___F___', '_L___F__', '__F___L_'], addReel: { 3: '_F___L__', 4: '_F___L__' },
    price: Object.assign({}, RS.basePrice), maxlv: { flame: 3, lens: 3 },
    wick: { cap: n => n <= 8 ? 4 : n <= 12 ? 5 : 6, price: lv => 10 + lv * 8 }, zen: { cap: 6, price: lv => 6 + lv * 4 },
    remove: { price: 4, min: 5 }, reroll: 1,
    zoro: { mult: { 3: 2, 4: 3, 5: 3 }, stack: 'mul' }, tokens: {}, hardMul: 1.5, emberMax: 9,
    parts: { col: 9, glow: 11, wild: 0 },
    reelAt: { 4: 5, 5: 0 },   // 4 本目・5 本目のリールが加わる夜（0 は加わらない）
    coin: {}, glowRate: 0.5, glowResetNight: true, calibId: id,
  };
  Object.assign(R, opts);
  R.pool = RS.campPool(R);
  RS.applyNights(R, opts.U || RS.loadU(R.calibId));
  return R;
};
RS.reelsAt = (R, n) => 3 + (R.reelAt[4] && n >= R.reelAt[4] ? 1 : 0) + (R.reelAt[5] && n >= R.reelAt[5] ? 1 : 0);
RS.applyNights = function (R, U) {
  R.U = U.slice();
  R.nights = RS.CAMP_TPL.map((t, i) => RS.materialize(t, U[i], RS.reelsAt(R, i + 1), R));
};
// U の初期値（較正の前の当て推量）
RS.U0 = [null, null, null, 10, 12, 14, 16, 15, 20, 22, 25, 28, 32, 36, 40, 45, 50, 55, 60, 60];
// 較正の結果（data/calib/<id>.json）の U を読む。ファイルがないときは U0（当て推量）を返す。
//   mode = 'required'：ないと止める（run.js の --calib）。'warn'：知らせてから U0（推奨案のルールセット）。省略：黙って U0（較正の前の初案）
RS.loadU = function (id, mode) {
  const f = require('path').join(__dirname, 'data', 'calib', id + '.json');
  if (!require('fs').existsSync(f)) {
    if (mode === 'required') throw new Error('較正の結果がない：data/calib/' + id + '.json');
    if (mode === 'warn') console.error('注意：data/calib/' + id + '.json がないので、U は当て推量（RS.U0）のまま');
    return RS.U0.slice();
  }
  return JSON.parse(require('fs').readFileSync(f, 'utf8')).U;
};
RS.camp20A4 = () => RS.campBase('camp20A4');
// 5 本案（B5）：第 13 夜に 5 本目（無料・章の節目の報酬として）。ゾロ目の倍率は 5 本でも 3 倍のまま
RS.camp20B5 = () => RS.campBase('camp20B5', { reelAt: { 4: 5, 5: 13 } });

// ---------- 推奨案（研究の結果を反映した経済）。較正の結果は data/calib/recA4.json・recB5.json ----------
// 変えたこと：強化の値段＝部品の値段×今の段階、船団は全隻で 3 貨（1 隻ごとの貨幣なし）、1 本のリールに同じ部品は 4 つまで、
// 同じ部品を多く持つほど値段が上がる（1 つにつき +12%）、灯芯の上限 4→5（第 9 夜）→6（第 13 夜）→7（第 17 夜）、双胴船の必要光量を初案の 2.2 倍
RS.recEconomy = R => { R.upPrice = (p, lv) => p * lv; R.coin = Object.assign({}, R.coin, { flotBoat: 0, flot: 3 }); R.capPerReel = 4; R.ownScale = 0.12; R.twinScale = 2.2; R.wick.cap = n => n <= 8 ? 4 : n <= 12 ? 5 : n <= 16 ? 6 : 7; };
RS.recA4 = () => { const R = RS.campBase('recA4', { U: RS.U0.slice() }); RS.recEconomy(R); R.calibId = 'recA4'; RS.applyNights(R, RS.loadU('recA4', 'warn')); return R; };
// 5 本案：第 13 夜に 5 本目（部品 6 つ入り）。ゾロ目の倍率は 5 本でも 3 倍
RS.recB5 = () => { const R = RS.campBase('recB5', { U: RS.U0.slice(), reelAt: { 4: 5, 5: 13 } }); RS.recEconomy(R); R.addReel[4] = 'FLF_LFL_'; R.calibId = 'recB5'; RS.applyNights(R, RS.loadU('recB5', 'warn')); return R; };

// 名前でルールセットを得る。variant は「一つだけ変える」実験の名前（RS.VARIANTS）
RS.VARIANTS = {
  // ---- ゾロ目（一つずつ） ----
  z_add: R => { R.zoro.stack = 'add'; },                 // 複数列のゾロ目を掛け算でなく足し算（2 列で ×5、3 列で ×7）
  z_cap9: R => { R.zoro.cap = 9; },                      // 掛け算のまま、上限 ×9
  z_row: R => { R.zoro.scope = 'row'; },                 // 倍率がそろった列の海路だけに効く
  z5x2: R => { R.zoro.mult[5] = 2; },                    // 5 本のゾロ目を ×2
  z5x4: R => { R.zoro.mult[5] = 4; },                    // 5 本のゾロ目を ×4
  z4x2: R => { R.zoro.mult[4] = 2; R.zoro.mult[5] = 2; },
  z_lv: R => { R.zoro.matchLv = true; },                 // 炎・レンズは強化の段階までそろわないとゾロ目にならない
  // ---- レンズの強さ（一つずつ） ----
  lensP8: R => { R.price.lens = 8; },
  own: R => { R.ownScale = 0.12; },                       // 同じ部品を多く持つほど値段が上がる（1 つ持つごとに +12%）
  cap4: R => { R.capPerReel = 4; },                        // 1 本のリールに同じ部品は 4 つまで
  cap3: R => { R.capPerReel = 3; },
  lensLv2: R => { R.maxlv = { flame: 3, lens: 2 }; },
  // ---- ゼンマイ（一つずつ） ----
  tok_z0: R => { R.tokens.zoro = 0; },                   // ゾロ目でゼンマイが戻らない
  tok_m0: R => { R.tokens.multi = 0; },                  // 2 隻以上を同時に救ってもゼンマイが戻らない
  tok_cap1: R => { R.tokens.bonusCap = 1; },             // 1 回の照射で戻るのは 1 つまで
  wind3: R => { R.tokens.half = 3; },                    // 自然に巻き戻るのが 3 手番に 1 つ（現行 2）
  zen4: R => { R.zen.cap = 4; },
  zen8: R => { R.zen.cap = 8; },
  // ---- 部品 ----
  noNew: R => { R.parts = { col: 0, glow: 0, wild: 0 }; R.pool = RS.campPool(R); },   // 新部品なし（集光器・蓄光石・万華鏡を並べない）
  colOnly: R => { R.parts = { col: 9, glow: 0, wild: 0 }; R.pool = RS.campPool(R); },   // 新部品は集光器だけ（第 9 夜）。推奨の部品構成は colOnly+col15
  glowOnly: R => { R.parts = { col: 0, glow: 11, wild: 0 }; R.pool = RS.campPool(R); },   // 新部品は蓄光石だけ（第 11 夜）
  wild13: R => { R.parts.wild = 13; R.pool = RS.campPool(R); },   // 万華鏡（どの種類ともそろう）を第 13 夜から並べる
  glowKeep: R => { R.glowResetNight = false; },          // 蓄光石の光を夜をまたいで持ち越す
  col15: R => { R.colMul = 1.5; },                       // 改訂案：集光器は集めた光を 1.5 倍にして渡す
  glow1: R => { R.glowRate = 1.0; },                     // 改訂案：蓄光石は通った光を全部ためる（半分でなく）
  // ---- 成長と経済 ----
  rmEsc: R => { R.remove.price = k => 4 + 2 * k; },      // コマを外す値段が回数ごとに上がる
  rmMin6: R => { R.remove.min = 6; },
  wick4: R => { R.wick.cap = 4; },                       // 灯芯の上限を 4 のまま
  wick5: R => { R.wick.cap = n => n <= 8 ? 4 : 5; },
  lens4: R => { R.maxlv = { flame: 3, lens: n => n >= 13 ? 4 : 3 }; },
  flame4: R => { R.maxlv = { flame: n => n >= 13 ? 4 : 3, lens: 3 }; },
  coinUp: R => { R.coin = { boat: 3, fast: 4, fog: 4, cargo: 3, twin: 5 }; },
  coinDown: R => { R.coin = { boat: 2, fast: 2, fog: 2, cargo: 2, twin: 3, flotBoat: 0.5 }; },
  offer5: R => { R.offerCount = 5; },
  flotC: R => { R.coin = Object.assign({}, R.coin, { flotBoat: 0, flot: 3 }); },   // 船団の報酬は小舟ごとでなく、全部を港へ帰したときに 3 貨
  lv4: R => { R.maxlv = { flame: n => n >= 13 ? 4 : 3, lens: n => n >= 13 ? 4 : 3 }; },
  upx: R => { R.upPrice = (p, lv) => p * lv; },                 // 強化の値段＝部品の値段 × 今の段階（Lv1→2 は 1 倍、Lv2→3 は 2 倍）
  upx15: R => { R.upPrice = (p, lv) => Math.round(p * (1 + 0.5 * (lv - 1))); },   // 1 倍、1.5 倍
  r4at6: R => { R.reelAt[4] = 6; RS.applyNights(R, R.U); },
  // ---- リール ----
  b5at11: R => { R.reelAt[5] = 11; RS.applyNights(R, R.U); },
  b5at15: R => { R.reelAt[5] = 15; RS.applyNights(R, R.U); },
  b5strip: R => { R.addReel[4] = 'FLF_LFL_'; },            // 5 本目は部品 6 つ入りで届く（空きは 2 つ）
  b5empty: R => { R.addReel[4] = '_F___L__'; },           // 5 本目が 4 本目と同じく部品 2 つで届く（空き 6）
  hold3: R => { R.maxHolds = 3; },
  hold2: R => { R.maxHolds = 2; },
  // ---- 夜の必要光量 ----
  ease48: R => { const U = R.U.slice(); U[3] = 13; U[7] = 40; RS.applyNights(R, U); },   // 推奨の調整：第 4 夜の U を 13、第 8 夜を 40 に（recA4 の較正値は 16・50。night_sweep.js で決めた）
  // ---- 荒海 ----
  h13: R => { R.hardMul = 1.3; },
  h17: R => { R.hardMul = 1.7; },
  hB: R => { R.hardMul = 1.3; R.hardHearts = 2; },              // 荒海の別案：必要光量 1.3 倍＋灯（失敗までの余裕）が 2
  hC: R => { R.hardMul = 1.3; R.hardGull = 1; },                // 荒海の別案：必要光量 1.3 倍＋カモメの群れが 1 羽ずつ多い
};
RS.get = function (name, variant) {
  const f = RS[name];
  if (typeof f !== 'function') throw new Error('ルールセットがない: ' + name);
  const R = f();
  if (variant) {
    for (const v of variant.split('+')) {
      const fn = RS.VARIANTS[v];
      if (!fn) throw new Error('変更案がない: ' + v);
      fn(R);
    }
  }
  return R;
};

module.exports = RS;
