// ゲーム本体のルール（js/campaign.js）の出どころを一か所で決める（gen_campaign.js・engine_match.js・flow_match.js が使う）
//   土台：Phase 2B の推奨案 recPlan（recA4 ＋ colOnly+col15+ease48。research/phase2b/params/recPlan.json）。書き換えない。
//   上書き：Phase 3F で制作者が承認した変更（research/phase3f/IMPROVEMENT_PLAN.md 0 節、2026-12-04）。
//     rotF  … 鏡の回転。1 回の照射で 1 個めは無料、2 個めからは 1 個ごとにゼンマイ 1（RULES.rot = { cost: 1, free: 1 }）
//     col20 … 集光器の倍率を 2 にする（RULES.colMul）
//   上書きの名前は、研究用の変更案（research/phase3f/rules3f.js）と同じ。研究用エンジンとの突き合わせに、そのまま使える。
//   切り戻し：OVERRIDE を '' にして gen_campaign.js を実行すると、recPlan（v0.3）の campaign.js に戻る。
//   回転だけを外すなら 'col20'、毎回ゼンマイ 1 にするなら 'rot1+col20'（研究用の変更案の名前）。
'use strict';
const path = require('path');
const P = module.exports = {};
P.OVERRIDE = 'rotF+col20';
P.RULES3F = path.join(__dirname, '..', 'research', 'phase3f', 'rules3f.js');
// 研究用のルールセットを作る（require のキャッシュにある rulesets.js を使う。突き合わせの道具は、読み直したあとに呼ぶ）
P.rules = function () { return require(P.RULES3F).get3f(P.OVERRIDE); };
