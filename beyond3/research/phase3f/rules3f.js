// Phase 3F のルールセットと変更案（Phase 2B の rulesets.js を読みこみ、プロセスの中でだけ変更案を足す）
//   基準：v03 ＝ Phase 2B の推奨案 recPlan（recA4 ＋ colOnly+col15+ease48）＝ 公開中の v0.3 のルール
//   変更案は「+」でつなぐ（例 rot1+mzAny+col30）。どれも研究用の候補で、ゲーム本体には使われない
'use strict';
const RS = require('../phase2b/rulesets.js');
const V3 = {
  // ---- 研究 A：鏡の回転 ----
  rot1: R => { R.rot = { cost: 1 }; },                       // A1：その照射だけ反転。鏡 1 個につきゼンマイ 1
  rot2: R => { R.rot = { cost: 2 }; },                       // A1：ゼンマイ 2
  rotF: R => { R.rot = { cost: 1, free: 1 }; },              // 中間の案：1 手番に 1 個めは無料、2 個めからゼンマイ 1
  rot0: R => { R.rot = { cost: 0 }; },                       // 参考：ゼンマイなしで回せる（上限の目安。採用候補ではない）
  rotP: R => { R.rot = { cost: 1, persist: true }; R.mirrorMerged = true; if (!R.mzoro || R.mzoro === 'home') R.mzoro = 'eff'; },   // A2：反転が部品に残る
  mzAny: R => { R.mzoro = 'any'; },                          // 鏡どうしは向きを問わずゾロ目になる
  mzEff: R => { R.mzoro = 'eff'; },                          // 回転したあとの向きでゾロ目を数える（回してそろえられる）
  mMerge: R => { R.mirrorMerged = true; },                   // 上向き・下向きを「鏡」1 種類として数える（4 つまで・値上がり）
  // ---- 研究 B：集光器の倍率（現行 1.5） ----
  col20: R => { R.colMul = 2; },
  col25: R => { R.colMul = 2.5; },
  col30: R => { R.colMul = 3; },
  // ---- 参考：集光器の値段（現行 8）。倍率を上げたときの調整の余地を見るためだけの案 ----
  colP12: R => { R.price = Object.assign({}, R.price, { col: 12 }); },
  colP16: R => { R.price = Object.assign({}, R.price, { col: 16 }); },
  // ---- 切り分け用（ルールではなくボットの設定）：買い物と並べ替えの評価では、回転を数えない。夜の操作では回転を使う ----
  botNC: R => { R.rotCoverOff = true; },
  // ---- 切り分け用（ボットの設定）：回転は、導ける船が増えるか難破を防げるときだけ使う ----
  botStrict: R => { R.rotStrict = true; },
};
for (const k in V3) if (!RS.VARIANTS[k]) RS.VARIANTS[k] = V3[k];
RS.V3 = V3;
RS.BASE_VARIANT = 'colOnly+col15+ease48';
// name：'v03'（現行）。variant：Phase 3F の変更案
RS.get3f = function (variant) {
  const R = RS.get('recA4', RS.BASE_VARIANT + (variant ? '+' + variant : ''));
  R.id = 'v03';
  R.variant3f = variant || '';
  return R;
};
module.exports = RS;
