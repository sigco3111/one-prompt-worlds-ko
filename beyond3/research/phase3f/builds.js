// 構築戦略の見本（代表的なリール構成）。nighttest.js が、構築を固定して夜ごとに遊ばせるのに使う。
// 書き方：1 本のリールを空白区切りで。F F2 F3＝炎、L L2 L3＝レンズ（×2・×3・×4）、U＝上向きの鏡、D＝下向きの鏡、P＝プリズム、
//         E9＝種火（数字は育った大きさ）、C＝集光器、_＝素通しガラス
// どれも「1 本のリールに同じ部品は 4 つまで」「リールは最短 5 コマ」を守る。並び順は、試験の前に夜ごとに無料の入れ替えで整える（nighttest.js）。
// cost は buildCost() が計算する目安（部品をすべて工房で買い、強化・灯芯・ゼンマイ・圧縮の代金を払ったときの合計。積み荷でもらう分は引いていない）
'use strict';
const E = require('./engine3f.js');
const BU = {};
const LET = { F: 'flame', L: 'lens', U: 'up', D: 'down', P: 'prism', E: 'ember', C: 'col', _: 'blank' };
BU.parse = function (str) {
  return str.trim().split(/\s+/).map(tok => {
    const t = LET[tok[0]], num = tok.length > 1 ? +tok.slice(1) : 0;
    const c = E.cell(t, (t === 'flame' || t === 'lens') && num ? num : 1);
    if (t === 'ember') c.n = num || 1;
    return c;
  });
};
BU.reels = build => build.reels.map(s => ({ strip: BU.parse(s), pos: 0 }));
// 構築の値段の目安
BU.cost = function (R, build) {
  const own = {}, start = 32;
  let coins = 0, cells = 0;
  const all = [].concat(...build.reels.map(s => BU.parse(s)));
  // 値上がりは「同じ部品を持っている数」で決まる。安い順に買ったとして数える
  for (const c of all) {
    cells++;
    if (c.t === 'blank') continue;
    const k = own[c.t] || 0;
    coins += Math.round(R.price[c.t] * (1 + (R.ownScale || 0) * k)); own[c.t] = k + 1;
    for (let lv = 1; lv < c.lv; lv++) coins += R.upPrice ? R.upPrice(R.price[c.t], lv) : R.price[c.t];
  }
  const removes = Math.max(0, start - cells);
  coins += removes * (typeof R.remove.price === 'function' ? 4 : R.remove.price);
  for (let lv = 0; lv < build.src - 1; lv++) coins += R.wick.price(lv);
  for (let lv = 0; lv < build.tok - 3; lv++) coins += R.zen.price(lv);
  return { coins: coins, cells: cells, removes: removes, parts: own };
};

// ---------- 終盤（第 14〜20 夜）の見本。灯芯 7・ゼンマイ 6 ----------
BU.LATE = {
  C1: { name: 'C1 レンズ特化・圧縮 4（制作者の最終構築に近い）', src: 7, tok: 6, reels: [
    'L3 L3 L3 L3 E9 P E9', 'L3 L3 L3 L3 E9 P F3', 'L3 L3 L3 L3 E9 P P', 'L3 L3 L2 L2 E9 P F3'] },
  C1x: { name: 'C1x レンズ 4 個 × 5 コマ（圧縮 12）', src: 7, tok: 6, reels: [
    'L3 L3 L3 L3 P', 'L3 L3 L3 L3 E9', 'L3 L3 L3 L3 P', 'L3 L3 L3 L3 E9'] },
  C2: { name: 'C2 種火成長型', src: 7, tok: 6, reels: [
    'E9 E9 E9 E9 F3 P L2', 'E9 E9 E9 L3 L3 P F3', 'L3 L3 L3 L3 P P E9', 'L3 L3 L3 P P L2 E9'] },
  C3: { name: 'C3 集光増幅型（集光器 → レンズ）', src: 7, tok: 6, reels: [
    'E9 E9 E9 F3 F3 P L3', 'C C C L3 L3 E9 P', 'L3 L3 L3 L3 P P E9', 'L3 L3 L3 L3 P P F3'] },
  C4: { name: 'C4 集光・再分配型（集光器 → プリズム）', src: 7, tok: 6, reels: [
    'E9 E9 F3 L3 L3 P P', 'C C C C L3 P', 'P P P P L3 L3', 'L3 L3 L3 L3 P P E9'] },
  C5: { name: 'C5 鏡による光路制御型', src: 7, tok: 6, reels: [
    'E9 E9 F3 L3 L3 U D', 'L3 L3 L3 U D P E9', 'L3 L3 L3 U D P P', 'L3 L3 L3 L3 U D P'] },
  C6: { name: 'C6 光学回路混成型（鏡・集光器・プリズム・レンズ・種火）', src: 7, tok: 6, reels: [
    'E9 E9 F3 L3 D U P', 'C C L3 L3 U D P', 'L3 L3 L3 P P C E9', 'L3 L3 L3 L3 P P D'] },
  C7: { name: 'C7 プリズム圧縮型（ボットが見つけた構築）', src: 7, tok: 6, reels: [
    'P P P P L3', 'P P P P L3', 'P P P P L3', 'P P P P L3'] },
  C8: { name: 'C8 鏡＋プリズム（鏡を軸にしたボットの構築）', src: 7, tok: 6, reels: [
    'P U P P P', 'P P P P U U', 'U P P P P U', 'P P U P P U U'] },
  C9: { name: 'C9 集光器＋プリズムの連鎖（集光器を軸にしたボットの構築）', src: 7, tok: 6, reels: [
    'C P C P C P', 'C E9 P P P', 'C C P C P C P', 'P P P P C C'] },
  D1: { name: 'D1 Dots の最終構築に近い（レンズ 11・種火 7・プリズム 4・集光器 2、24 コマ）', src: 7, tok: 6, reels: [
    'E9 E9 E9 L3 L3 P', 'E9 E9 L3 L3 L3 C', 'L3 L3 L3 E9 P C', 'L3 L2 L2 E9 P P'] },
};
// リールの長さの比較（レンズ 4 個を含む 5〜8 コマ。残りはプリズム・種火・炎・プリズムの順に足す）
BU.LEN = {};
for (const n of [5, 6, 7, 8]) {
  const extra = ['P', 'E9', 'F3', 'P'].slice(0, n - 4).join(' ');
  BU.LEN['L' + n] = { name: `レンズ 4 個 × ${n} コマ`, src: 7, tok: 6, reels: [0, 1, 2, 3].map(() => 'L3 L3 L3 L3 ' + extra) };
}
// 異種部品を組み合わせる 5〜8 コマ（レンズ 2・プリズム 2 を核に、種火・炎・レンズ・プリズムの順に足す）
for (const n of [5, 6, 7, 8]) {
  const extra = ['E9', 'F3', 'L3', 'P'].slice(0, n - 4).join(' ');
  BU.LEN['M' + n] = { name: `レンズ 2・プリズム 2 ＋ 異種 × ${n} コマ`, src: 7, tok: 6, reels: [0, 1, 2, 3].map(() => ('L3 L3 P P ' + extra).trim()) };
}

// ---------- 中盤（第 8〜12 夜）の見本。灯芯 4〜5・ゼンマイ 5、32 コマ（圧縮なし） ----------
BU.MID = {
  m1: { name: 'm1 レンズ中心（炎とレンズ。制作者の第 10 夜に近い）', src: 5, tok: 5, reels: [
    'F3 F3 F2 L2 L2 E6 P F2', 'L2 L2 F3 F2 E6 P P L', 'L2 L2 L F2 E6 P P F2', 'L2 L F2 F E6 P P F'] },
  m2: { name: 'm2 鏡による光路制御（m1 の炎 4 つを鏡に）', src: 5, tok: 5, reels: [
    'F3 F3 U L2 L2 E6 P D', 'L2 L2 F3 U E6 P P L', 'L2 L2 L D E6 P P F2', 'L2 L U D E6 P P F'] },
  m3: { name: 'm3 集光器入り（m1 の炎 3 つを集光器に）', src: 5, tok: 5, reels: [
    'F3 F3 F2 L2 L2 E6 P F2', 'L2 L2 C C E6 P P L', 'L2 L2 L C E6 P P F2', 'L2 L F2 F E6 P P F'] },
  m4: { name: 'm4 鏡＋集光器（m1 の炎 5 つを鏡 3・集光器 2 に）', src: 5, tok: 5, reels: [
    'F3 F3 U L2 L2 E6 P D', 'L2 L2 C C E6 P P L', 'L2 L2 L D E6 P P F2', 'L2 L F2 F E6 P P F'] },
  m5: { name: 'm5 プリズム中心', src: 5, tok: 5, reels: [
    'F3 F3 F2 L2 P E6 P P', 'L2 L2 P P E6 P P L', 'L2 P P F2 E6 P P F2', 'L2 L P P E6 P P F'] },
};
// ---------- 序盤（第 4・6 夜）の見本。3 本（第 4 夜）と 4 本（第 6 夜） ----------
BU.EARLY = {
  e1: { name: 'e1 炎とレンズ（第 4 夜、3 本）', src: 3, tok: 3, reels: ['F2 F F L _ P F _', 'L F F _ L P _ F', 'L2 F _ L _ F E3 _'] },
  e2: { name: 'e2 鏡 3 つ入り（e1 の空き 3 つに鏡。2 貨 × 3）', src: 3, tok: 3, reels: ['F2 F F L U P F _', 'L F F D L P _ F', 'L2 F U L _ F E3 _'] },
  e3: { name: 'e3 鏡 6 つ（e1 の空きをすべて鏡に）', src: 3, tok: 3, reels: ['F2 F F L U P F D', 'L F F D L P U F', 'L2 F U L D F E3 U'] },
  f1: { name: 'f1 炎とレンズ（第 6 夜、4 本）', src: 4, tok: 4, reels: ['F2 F2 F L2 E4 P F _', 'L2 F F _ L P P F', 'L2 F _ L L F E4 P', '_ F _ _ P L _ L'] },
  f2: { name: 'f2 鏡 4 つ入り（f1 の空き 4 つに鏡）', src: 4, tok: 4, reels: ['F2 F2 F L2 E4 P F U', 'L2 F F D L P P F', 'L2 F U L L F E4 P', 'D F _ _ P L _ L'] },
};
BU.ALL = Object.assign({}, BU.LATE, BU.LEN, BU.MID, BU.EARLY);
module.exports = BU;
