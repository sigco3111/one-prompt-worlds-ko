// Phase 3F エンジンの自己検査
//   node selftest.js [窓の数=20000]
// ① 変更案なし（v03）のとき、拡張した E.compute が Phase 2B の E.compute と同じ結果になる
// ② 速い計算 E.fast が、E.compute と同じ（出る光・ゾロ目の列数・育つ種火の数）になる。回転・ゾロ目の数え方・集光器の倍率を変えても同じ
// ③ 回転の決まり：端の段・カモメ・ゼンマイの消費・A2（反転が残る）
'use strict';
const E = require('./engine3f.js');
const RS = require('./rules3f.js');
const N = +(process.argv[2] || 20000);
let s = 12345;
const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TYPES = ['blank', 'flame', 'lens', 'up', 'down', 'prism', 'ember', 'col'];
function randCell() {
  const t = TYPES[Math.floor(rnd() * TYPES.length)], c = E.cell(t, (t === 'flame' || t === 'lens') ? 1 + Math.floor(rnd() * 3) : 1);
  if (t === 'ember') c.n = 1 + Math.floor(rnd() * 9);
  if (rnd() < 0.05) c.gull = true;
  return c;
}
// 同じ種類が並びやすい窓も混ぜる（ゾロ目の検査のため）
function randWin(n) {
  const win = [];
  const rowT = [0, 1, 2].map(() => rnd() < 0.35 ? TYPES[1 + Math.floor(rnd() * 7)] : null);
  for (let c = 0; c < n; c++) win.push([0, 1, 2].map(r => { const cell = randCell(); if (rowT[r] && rnd() < 0.9) { cell.t = (rowT[r] === 'up' && rnd() < 0.3) ? 'down' : rowT[r]; if (cell.t === 'ember' && !cell.n) cell.n = 3; delete cell.gull; } return cell; }));
  return win;
}
let fail = 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, msg) => { if (!ok) { fail++; if (fail < 12) console.log('  不一致：' + msg); } };

// ①
const R0 = RS.get3f('');
let n1 = 0;
for (let i = 0; i < N; i++) {
  const win = randWin(rnd() < 0.3 ? 3 : 4), src = 1 + Math.floor(rnd() * 7);
  const a = E.base3f.compute(win, src, R0), b = E.compute(win, src, R0, 0);
  check(eq(a, b), '① 窓 ' + i); n1++;
}
console.log(`① 拡張した計算と Phase 2B の計算（変更案なし）：${n1} 窓、不一致 ${fail}`);

// ②
const f0 = fail;
const VARS = ['', 'col30', 'col20', 'col25', 'rot1', 'rot1+mzAny', 'rot1+mzEff', 'rot1+mzEff+col30', 'rotP'];
let n2 = 0;
const o = {};
for (const v of VARS) {
  const R = RS.get3f(v);
  check(E.fastOk(R), '② fastOk ' + v);
  for (let i = 0; i < N / 2; i++) {
    const win = randWin(rnd() < 0.3 ? 3 : 4), src = 1 + Math.floor(rnd() * 7);
    let flips = 0;
    if (R.rot) for (const b of E.flippable(win, R)) if (rnd() < 0.5) flips |= 1 << b;
    const a = E.compute(win, src, R, flips);
    E.fast(win, src, R, flips, o);
    check(a.exits[0] === o.e0 && a.exits[1] === o.e1 && a.exits[2] === o.e2 && a.zoro.length === o.zn && a.grow.length === o.grow && a.zmul === o.zmul, `② ${v || '（なし）'} 窓 ${i}`);
    n2++;
  }
}
console.log(`② 速い計算と通常の計算（${VARS.length} とおりの変更案）：${n2} 窓、不一致 ${fail - f0}`);

// ③ 回転の決まり
const f1 = fail;
const R1 = RS.get3f('rot1');
const g = t => E.cell(t), W = rows => rows[0].map((_, c) => rows.map(row => g(row[c])));   // rows：段ごとの並び → 列ごとの窓
{
  // 上の段の上向きの鏡は素通し。回すと下向きになって中の段へ移る（2 列目・3 列目は素通しガラス＝ゾロ目にならない窓で確かめる）
  const win = W([['up', 'blank', 'blank'], ['blank', 'blank', 'blank'], ['blank', 'blank', 'blank']]);
  check(eq(E.compute(win, 5, R1, 0).exits, [5, 5, 5]), '③ 端の段の上向きは素通し');
  check(eq(E.compute(win, 5, R1, E.bit(0, 0)).exits, [0, 10, 5]), '③ 端の段の上向きを回すと下へ');
  // 鏡でない場所・カモメのいる鏡のビットは無視（ゼンマイも減らない）
  const blankReel = () => ({ strip: [g('blank'), g('blank'), g('blank'), g('blank'), g('blank')], pos: 0 });
  const mk = strip => ({ reels: [{ strip: strip, pos: 0 }, blankReel(), blankReel()], src: 5, tokens: 3, maxTokens: 3, ships: [], guided: 0, guidedBoats: 0, coins: 0, stars: 0, bestShot: 0, zoros: 0 });
  const S = mk([g('up'), g('flame'), g('down'), g('blank'), g('blank')]);
  S.reels[0].strip[2].gull = true;
  const ev = E.fire(S, R1, [0, 0, 0], E.bit(0, 0) | E.bit(0, 1) | E.bit(0, 2) | E.bit(1, 1));
  check(ev.flipN === 1 && ev.cost === 1 && S.tokens === 2, '③ 回せるのは鏡だけ・カモメのいる鏡は回せない');
  check(S.reels[0].strip[0].t === 'up', '③ A1：照射のあと向きは元に戻る');
  // ずらしと回転を同時に：消費は合計
  const S2 = mk([g('flame'), g('up'), g('blank'), g('blank'), g('blank')]);
  const ev2 = E.fire(S2, R1, [1, 0, 0], E.bit(0, 0));   // 1 コマずらすと鏡が上の段に来る → それを回す
  check(ev2.cost === 2 && ev2.flipN === 1 && S2.tokens === 1, '③ ずらし 1 ＋ 回転 1 ＝ ゼンマイ 2');
  // rotF：1 個めは無料、2 個めからゼンマイ 1。ずらしの費用とは別に数える
  const RF = RS.get3f('rotF');
  const SF = mk([g('up'), g('down'), g('up'), g('blank'), g('blank')]);
  const evF1 = E.fire(SF, RF, [0, 0, 0], E.bit(0, 0));
  check(evF1.flipN === 1 && evF1.cost === 0 && SF.tokens === 3, '③ rotF：1 個めは無料');
  const evF2 = E.fire(SF, RF, [0, 0, 0], E.bit(0, 0) | E.bit(0, 1) | E.bit(0, 2));
  check(evF2.flipN === 3 && evF2.cost === 2 && SF.tokens === 1, '③ rotF：3 個回すとゼンマイ 2');
  const SF2 = mk([g('flame'), g('up'), g('blank'), g('blank'), g('blank')]);
  const evF3 = E.fire(SF2, RF, [1, 0, 0], E.bit(0, 0));
  check(evF3.cost === 1 && evF3.flipN === 1 && SF2.tokens === 2, '③ rotF：ずらし 1 ＋ 無料の回転 ＝ ゼンマイ 1');
  check(E.flipCost(R1, 2) === 2 && E.flipCost(RF, 0) === 0 && E.flipCost(RS.get3f(''), 3) === 0, '③ 費用の数え方（rot1・rotF・回転なし）');
  // A2：反転が残る
  const RP = RS.get3f('rotP');
  const S3 = mk([g('up'), g('blank'), g('blank'), g('blank'), g('blank')]);
  E.fire(S3, RP, [0, 0, 0], E.bit(0, 0));
  check(S3.reels[0].strip[0].t === 'down', '③ A2：反転が部品に残る');
  // ゾロ目の数え方
  const zw = W([['up', 'up', 'down', 'up'], ['flame', 'lens', 'flame', 'lens'], ['blank', 'blank', 'blank', 'blank']]);
  check(E.compute(zw, 1, RS.get3f('rot1'), 0).zoro.length === 0, '③ home：上・下が混ざるとそろわない');
  check(E.compute(zw, 1, RS.get3f('rot1'), E.bit(2, 0)).zoro.length === 0, '③ home：回してもそろわない');
  check(E.compute(zw, 1, RS.get3f('rot1+mzAny'), 0).zoro.length === 1, '③ any：鏡どうしは向きを問わずそろう');
  check(E.compute(zw, 1, RS.get3f('rot1+mzEff'), 0).zoro.length === 0 && E.compute(zw, 1, RS.get3f('rot1+mzEff'), E.bit(2, 0)).zoro.length === 1, '③ eff：回してそろえられる');
  // 鏡を 1 種類として数える
  const RM = RS.get3f('mMerge'), SM = { reels: [{ strip: [g('up'), g('up'), g('down'), g('down'), g('blank'), g('blank')], pos: 0 }] };
  check(E.placeOk(R0, SM, 0, 4, 'up') === true && E.placeOk(RM, SM, 0, 4, 'up') === false, '③ mMerge：上 2・下 2 で鏡 4 つ（5 つ目は置けない）');
  check(E.price(R0, 'up', SM) === Math.round(2 * 1.24) && E.price(RM, 'up', SM) === Math.round(2 * 1.48), '③ mMerge：値上がりも鏡の合計で');
}
console.log(`③ 回転の決まり：不一致 ${fail - f1}`);
console.log(fail ? `失敗 ${fail}` : 'すべて一致');
process.exit(fail ? 1 : 0);
