# 実験 `rec`：推奨の経済での比較（新部品・ゾロ目・ゼンマイ・5 本目・荒海）

> `node summarize.js --tag rec` が作った要約です。**区分：設計の途中（推奨の経済）**。
> 夜ごとの主要な値は同じフォルダの `nightly.csv`（1 行＝条件・方策・夜）。条件ごとの詳しい集計（`<条件>.json`・`.csv`）は GitHub に入れていない（下のコマンドで作り直せる）。ゲームごとの記録（`raw/`）は GitHub に入れていない。

推奨の経済で較正し直した recA4・recB5 に、変更案を一つずつ足した（BALANCE_SIMULATION.md 9〜12 章）。

## 条件

| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |
|---|---|---|---|---|---|---:|---|
| `recA4-col15_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `col15` | 通常 | B・mixed・Bcol | 20 | 1000＋7919g |
| `recA4-glow1_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `glow1` | 通常 | A・D・Dglow | 20 | 1000＋7919g |
| `recA4-glowKeep_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `glowKeep` | 通常 | D・Dglow | 20 | 1000＋7919g |
| `recA4-h13_hard` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `h13` | 荒海 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recA4-hB_hard` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `hB` | 荒海 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recA4-hC_hard` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `hC` | 荒海 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recA4-noNew_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `noNew` | 通常 | basic・A・B・C・D・mixed | 20 | 1000＋7919g |
| `recA4-tok_z0_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `tok_z0` | 通常 | A・B・C・D・mixed | 20 | 1000＋7919g |
| `recA4-wild13_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `wild13` | 通常 | A・C・mixed・Cwild | 20 | 1000＋7919g |
| `recA4-wind3_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `wind3` | 通常 | A・B・C・D・mixed | 20 | 1000＋7919g |
| `recA4-z_add_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `z_add` | 通常 | A・B・C・D・mixed | 20 | 1000＋7919g |
| `recA4_hard` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | — | 荒海 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recA4_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | — | 通常 | basic・A・B・C・D・mixed・Bcol・Dglow | 20 | 1000＋7919g |
| `recB5-b5at11_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | `b5at11` | 通常 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5-b5empty_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | `b5empty` | 通常 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5-hold3_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | `hold3` | 通常 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5-z5x2_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | `z5x2` | 通常 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5-z5x4_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | `z5x4` | 通常 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5_hard` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | — | 荒海 | basic・A・C・mixed | 20 | 1000＋7919g |
| `recB5_normal` | 推奨の経済・5 本（`recB5`） | `data/calib/recB5.json` | — | 通常 | basic・A・B・C・D・mixed | 20 | 1000＋7919g |

## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）

| 変更案 | 内容 |
|---|---|
| `col15` | 改訂案：集光器は集めた光を 1.5 倍にして渡す |
| `glow1` | 改訂案：蓄光石は通った光を全部ためる（半分でなく） |
| `glowKeep` | 蓄光石の光を夜をまたいで持ち越す |
| `h13` | `R.hardMul = 1.3;` |
| `hB` | 荒海の別案：必要光量 1.3 倍＋灯（失敗までの余裕）が 2 |
| `hC` | 荒海の別案：必要光量 1.3 倍＋カモメの群れが 1 羽ずつ多い |
| `noNew` | 新部品なし（集光器・蓄光石・万華鏡を並べない） |
| `tok_z0` | ゾロ目でゼンマイが戻らない |
| `wild13` | 万華鏡（どの種類ともそろう）を第 13 夜から並べる |
| `wind3` | 自然に巻き戻るのが 3 手番に 1 つ（現行 2） |
| `z_add` | 複数列のゾロ目を掛け算でなく足し算（2 列で ×5、3 列で ×7） |
| `b5at11` | `R.reelAt[5] = 11; RS.applyNights(R, R.U);` |
| `b5empty` | 5 本目が 4 本目と同じく部品 2 つで届く（空き 6） |
| `hold3` | `R.maxHolds = 3;` |
| `z5x2` | 5 本のゾロ目を ×2 |
| `z5x4` | 5 本のゾロ目を ×4 |

## 主な結果

- 初回突破率：第 4〜20 夜の平均。ゾロ目・2 列以上：第 13〜20 夜の照射に占める割合の平均。残金：第 19 夜のあとの工房を出たときの貨幣。光：第 20 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。
- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。

| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `recA4-col15_normal` | B 光路制御 | 20/20 | 98% | 0.4 | 2.2 | 49% | 5% | 143 | 1,407 | 22% |
| `recA4-col15_normal` | 混成 | 20/20 | 97% | 0.5 | 2.9 | 59% | 8% | 120 | 1,795 | 22% |
| `recA4-col15_normal` | B（集光器を好む） | 20/20 | 98% | 0.5 | 2.5 | 54% | 6% | 150 | 1,359 | 22% |
| `recA4-col15_normal` | **構築型の平均**（B・mixed） | 40/40 | 98% | 0.4 | 2.5 | 54% | 7% | 132 | 1,601 | 22% |
| `recA4-glow1_normal` | A 光量増幅 | 20/20 | 97% | 0.5 | 2.5 | 40% | 4% | 128 | 1,340 | 22% |
| `recA4-glow1_normal` | D 種火成長 | 19/20 | 95% | 1.5 | 3.8 | 26% | 1% | 162 | 1,150 | 23% |
| `recA4-glow1_normal` | D（蓄光石を好む） | 18/20 | 95% | 2.6 | 3.3 | 23% | 1% | 186 | 1,067 | 22% |
| `recA4-glow1_normal` | **構築型の平均**（A・D） | 39/40 | 96% | 1.0 | 3.1 | 33% | 2% | 145 | 1,245 | 22% |
| `recA4-glowKeep_normal` | D 種火成長 | 20/20 | 96% | 1.0 | 4.1 | 29% | 2% | 163 | 1,120 | 23% |
| `recA4-glowKeep_normal` | D（蓄光石を好む） | 20/20 | 95% | 1.7 | 3.0 | 28% | 1% | 195 | 1,105 | 23% |
| `recA4-h13_hard` | 基本型 | 17/20 | 59% | 17.6 | 20.4 | 22% | 1% | 235 | 1,040 | 5% |
| `recA4-h13_hard` | A 光量増幅 | 20/20 | 88% | 2.9 | 6.1 | 45% | 4% | 127 | 1,611 | 19% |
| `recA4-h13_hard` | C ゾロ目特化 | 18/20 | 67% | 10.6 | 11.8 | 73% | 22% | 85.8 | 2,247 | 23% |
| `recA4-h13_hard` | 混成 | 20/20 | 90% | 2.0 | 6.8 | 67% | 10% | 102 | 2,337 | 19% |
| `recA4-h13_hard` | **構築型の平均**（A・C・mixed） | 58/60 | 82% | 5.1 | 8.2 | 61% | 12% | 105 | 2,065 | 21% |
| `recA4-hB_hard` | 基本型 | 10/20 | 48% | 25.0 | 9.5 | 22% | 2% | 271 | 1,090 | 6% |
| `recA4-hB_hard` | A 光量増幅 | 20/20 | 84% | 4.8 | 3.1 | 52% | 6% | 132 | 1,859 | 19% |
| `recA4-hB_hard` | C ゾロ目特化 | 15/20 | 68% | 14.5 | 6.0 | 76% | 20% | 106 | 2,169 | 25% |
| `recA4-hB_hard` | 混成 | 20/20 | 84% | 3.9 | 3.6 | 65% | 11% | 87.8 | 1,990 | 20% |
| `recA4-hB_hard` | **構築型の平均**（A・C・mixed） | 55/60 | 79% | 7.7 | 4.2 | 64% | 12% | 108 | 2,006 | 21% |
| `recA4-hC_hard` | 基本型 | 9/20 | 56% | 21.6 | 19.0 | 20% | 1% | 236 | 1,011 | 6% |
| `recA4-hC_hard` | A 光量増幅 | 19/20 | 83% | 4.7 | 7.7 | 44% | 3% | 106 | 1,419 | 19% |
| `recA4-hC_hard` | C ゾロ目特化 | 17/20 | 63% | 12.8 | 13.6 | 69% | 19% | 69.1 | 1,908 | 23% |
| `recA4-hC_hard` | 混成 | 20/20 | 82% | 4.5 | 8.3 | 57% | 10% | 105 | 1,466 | 19% |
| `recA4-hC_hard` | **構築型の平均**（A・C・mixed） | 56/60 | 76% | 7.3 | 9.8 | 56% | 10% | 93.2 | 1,598 | 20% |
| `recA4-noNew_normal` | 基本型 | 19/20 | 77% | 7.5 | 13.4 | 17% | 1% | 212 | 969 | 7% |
| `recA4-noNew_normal` | A 光量増幅 | 20/20 | 97% | 0.6 | 1.9 | 45% | 4% | 122 | 1,511 | 24% |
| `recA4-noNew_normal` | B 光路制御 | 20/20 | 99% | 0.2 | 1.7 | 49% | 5% | 137 | 1,408 | 23% |
| `recA4-noNew_normal` | C ゾロ目特化 | 20/20 | 89% | 2.5 | 8.6 | 68% | 16% | 67.7 | 1,434 | 25% |
| `recA4-noNew_normal` | D 種火成長 | 20/20 | 98% | 0.5 | 3.3 | 29% | 1% | 163 | 1,185 | 23% |
| `recA4-noNew_normal` | 混成 | 20/20 | 98% | 0.3 | 2.6 | 58% | 9% | 84.6 | 1,851 | 24% |
| `recA4-noNew_normal` | **構築型の平均**（A・B・C・D・mixed） | 100/100 | 96% | 0.8 | 3.6 | 50% | 7% | 115 | 1,478 | 24% |
| `recA4-tok_z0_normal` | A 光量増幅 | 20/20 | 96% | 0.9 | 5.3 | 32% | 2% | 142 | 1,196 | 24% |
| `recA4-tok_z0_normal` | B 光路制御 | 20/20 | 96% | 1.1 | 4.4 | 41% | 3% | 150 | 1,253 | 25% |
| `recA4-tok_z0_normal` | C ゾロ目特化 | 19/20 | 71% | 7.9 | 12.7 | 58% | 12% | 96.7 | 1,151 | 26% |
| `recA4-tok_z0_normal` | D 種火成長 | 19/20 | 94% | 2.0 | 5.5 | 25% | 1% | 170 | 1,122 | 23% |
| `recA4-tok_z0_normal` | 混成 | 20/20 | 93% | 1.4 | 6.8 | 45% | 7% | 113 | 1,450 | 26% |
| `recA4-tok_z0_normal` | **構築型の平均**（A・B・C・D・mixed） | 98/100 | 90% | 2.7 | 6.9 | 40% | 5% | 134 | 1,234 | 25% |
| `recA4-wild13_normal` | A 光量増幅 | 20/20 | 97% | 0.6 | 2.6 | 42% | 5% | 140 | 1,281 | 23% |
| `recA4-wild13_normal` | C ゾロ目特化 | 20/20 | 84% | 3.5 | 9.3 | 84% | 31% | 83.2 | 1,437 | 25% |
| `recA4-wild13_normal` | 混成 | 20/20 | 97% | 0.5 | 2.3 | 61% | 11% | 110 | 2,176 | 23% |
| `recA4-wild13_normal` | C（万華鏡を好む） | 20/20 | 86% | 3.2 | 7.6 | 82% | 33% | 91.8 | 1,638 | 26% |
| `recA4-wild13_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 93% | 1.5 | 4.7 | 62% | 16% | 111 | 1,631 | 23% |
| `recA4-wind3_normal` | A 光量増幅 | 20/20 | 95% | 1.1 | 5.0 | 40% | 4% | 133 | 1,353 | 24% |
| `recA4-wind3_normal` | B 光路制御 | 20/20 | 97% | 0.6 | 3.6 | 48% | 4% | 141 | 1,264 | 24% |
| `recA4-wind3_normal` | C ゾロ目特化 | 20/20 | 77% | 5.7 | 10.1 | 63% | 15% | 95.6 | 1,140 | 26% |
| `recA4-wind3_normal` | D 種火成長 | 19/20 | 94% | 1.9 | 5.0 | 27% | 1% | 161 | 1,114 | 24% |
| `recA4-wind3_normal` | 混成 | 20/20 | 95% | 1.0 | 5.1 | 57% | 10% | 112 | 1,561 | 25% |
| `recA4-wind3_normal` | **構築型の平均**（A・B・C・D・mixed） | 99/100 | 91% | 2.0 | 5.8 | 47% | 7% | 129 | 1,286 | 25% |
| `recA4-z_add_normal` | A 光量増幅 | 20/20 | 99% | 0.3 | 2.1 | 46% | 2% | 124 | 1,428 | 22% |
| `recA4-z_add_normal` | B 光路制御 | 20/20 | 97% | 0.6 | 2.1 | 53% | 3% | 145 | 1,384 | 21% |
| `recA4-z_add_normal` | C ゾロ目特化 | 19/20 | 84% | 4.0 | 9.0 | 67% | 11% | 106 | 1,356 | 23% |
| `recA4-z_add_normal` | D 種火成長 | 20/20 | 96% | 1.4 | 3.8 | 29% | 1% | 184 | 1,158 | 23% |
| `recA4-z_add_normal` | 混成 | 20/20 | 98% | 0.4 | 3.0 | 57% | 6% | 110 | 1,545 | 23% |
| `recA4-z_add_normal` | **構築型の平均**（A・B・C・D・mixed） | 99/100 | 95% | 1.3 | 4.0 | 50% | 5% | 134 | 1,374 | 22% |
| `recA4_hard` | 基本型 | 10/20 | 53% | 23.6 | 19.2 | 21% | 2% | 249 | 1,052 | 6% |
| `recA4_hard` | A 光量増幅 | 18/20 | 83% | 6.1 | 9.3 | 49% | 5% | 125 | 1,701 | 18% |
| `recA4_hard` | C ゾロ目特化 | 16/20 | 65% | 13.8 | 14.4 | 73% | 18% | 64.8 | 2,088 | 22% |
| `recA4_hard` | 混成 | 20/20 | 83% | 4.9 | 9.1 | 59% | 9% | 104 | 2,817 | 19% |
| `recA4_hard` | **構築型の平均**（A・C・mixed） | 54/60 | 77% | 8.2 | 10.9 | 61% | 11% | 97.9 | 2,202 | 20% |
| `recA4_normal` | 基本型 | 20/20 | 69% | 9.9 | 16.7 | 19% | 1% | 232 | 800 | 7% |
| `recA4_normal` | A 光量増幅 | 20/20 | 97% | 0.5 | 2.5 | 40% | 3% | 130 | 1,320 | 22% |
| `recA4_normal` | B 光路制御 | 20/20 | 99% | 0.3 | 1.8 | 51% | 5% | 137 | 1,446 | 23% |
| `recA4_normal` | C ゾロ目特化 | 20/20 | 80% | 4.6 | 9.3 | 70% | 15% | 127 | 1,134 | 24% |
| `recA4_normal` | D 種火成長 | 20/20 | 96% | 1.0 | 4.0 | 29% | 2% | 165 | 1,106 | 23% |
| `recA4_normal` | 混成 | 20/20 | 98% | 0.4 | 2.7 | 58% | 7% | 114 | 1,416 | 23% |
| `recA4_normal` | B（集光器を好む） | 20/20 | 98% | 0.4 | 2.2 | 50% | 5% | 146 | 1,569 | 22% |
| `recA4_normal` | D（蓄光石を好む） | 20/20 | 96% | 1.7 | 3.1 | 29% | 1% | 194 | 1,119 | 23% |
| `recA4_normal` | **構築型の平均**（A・B・C・D・mixed） | 100/100 | 94% | 1.3 | 4.1 | 50% | 6% | 134 | 1,284 | 23% |
| `recB5-b5at11_normal` | 基本型 | 19/20 | 77% | 7.9 | 13.7 | 6% | 0% | 212 | 1,624 | 7% |
| `recB5-b5at11_normal` | A 光量増幅 | 20/20 | 98% | 0.4 | 2.2 | 12% | 0% | 73.4 | 2,526 | 25% |
| `recB5-b5at11_normal` | C ゾロ目特化 | 20/20 | 85% | 3.2 | 9.3 | 33% | 3% | 63.7 | 2,181 | 24% |
| `recB5-b5at11_normal` | 混成 | 20/20 | 98% | 0.3 | 2.1 | 25% | 1% | 68.5 | 2,752 | 24% |
| `recB5-b5at11_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 94% | 1.3 | 4.5 | 23% | 1% | 68.5 | 2,486 | 24% |
| `recB5-b5empty_normal` | 基本型 | 20/20 | 69% | 10.0 | 16.5 | 6% | 0% | 166 | 1,617 | 7% |
| `recB5-b5empty_normal` | A 光量増幅 | 20/20 | 96% | 0.6 | 2.7 | 9% | 0% | 76.5 | 2,335 | 23% |
| `recB5-b5empty_normal` | C ゾロ目特化 | 20/20 | 75% | 6.5 | 11.5 | 30% | 2% | 63.2 | 1,904 | 22% |
| `recB5-b5empty_normal` | 混成 | 20/20 | 96% | 0.8 | 3.5 | 18% | 1% | 66.5 | 2,415 | 21% |
| `recB5-b5empty_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 89% | 2.6 | 5.9 | 19% | 1% | 68.7 | 2,218 | 22% |
| `recB5-hold3_normal` | 基本型 | 19/20 | 76% | 8.0 | 14.4 | 6% | 0% | 192 | 1,582 | 7% |
| `recB5-hold3_normal` | A 光量増幅 | 20/20 | 97% | 0.5 | 2.3 | 12% | 0% | 85.7 | 2,381 | 24% |
| `recB5-hold3_normal` | C ゾロ目特化 | 20/20 | 80% | 4.7 | 10.1 | 35% | 3% | 73.1 | 1,995 | 23% |
| `recB5-hold3_normal` | 混成 | 20/20 | 98% | 0.3 | 3.2 | 23% | 1% | 65.0 | 2,414 | 23% |
| `recB5-hold3_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 92% | 1.8 | 5.2 | 23% | 1% | 74.6 | 2,263 | 23% |
| `recB5-z5x2_normal` | 基本型 | 20/20 | 71% | 9.2 | 14.7 | 5% | 0% | 193 | 1,625 | 7% |
| `recB5-z5x2_normal` | A 光量増幅 | 20/20 | 97% | 0.5 | 2.6 | 9% | 0% | 79.9 | 2,576 | 23% |
| `recB5-z5x2_normal` | C ゾロ目特化 | 20/20 | 79% | 5.5 | 10.5 | 28% | 2% | 58.2 | 1,990 | 23% |
| `recB5-z5x2_normal` | 混成 | 20/20 | 98% | 0.4 | 3.3 | 18% | 1% | 57.6 | 2,673 | 23% |
| `recB5-z5x2_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 91% | 2.1 | 5.4 | 18% | 1% | 65.2 | 2,413 | 23% |
| `recB5-z5x4_normal` | 基本型 | 20/20 | 74% | 8.3 | 14.8 | 6% | 0% | 193 | 1,632 | 7% |
| `recB5-z5x4_normal` | A 光量増幅 | 20/20 | 98% | 0.4 | 2.4 | 16% | 1% | 80.2 | 2,525 | 24% |
| `recB5-z5x4_normal` | C ゾロ目特化 | 20/20 | 84% | 3.6 | 9.5 | 38% | 3% | 86.5 | 1,955 | 24% |
| `recB5-z5x4_normal` | 混成 | 20/20 | 98% | 0.3 | 2.9 | 28% | 1% | 73.1 | 2,535 | 23% |
| `recB5-z5x4_normal` | **構築型の平均**（A・C・mixed） | 60/60 | 93% | 1.4 | 4.9 | 28% | 2% | 79.9 | 2,338 | 24% |
| `recB5_hard` | 基本型 | 18/20 | 55% | 21.2 | 19.4 | 8% | 0% | 187 | 2,262 | 5% |
| `recB5_hard` | A 光量増幅 | 19/20 | 83% | 6.2 | 10.0 | 14% | 0% | 77.6 | 2,791 | 19% |
| `recB5_hard` | C ゾロ目特化 | 17/20 | 57% | 16.6 | 16.0 | 41% | 4% | 70.4 | 2,231 | 21% |
| `recB5_hard` | 混成 | 20/20 | 78% | 5.5 | 11.1 | 24% | 1% | 43.8 | 2,940 | 18% |
| `recB5_hard` | **構築型の平均**（A・C・mixed） | 56/60 | 72% | 9.4 | 12.4 | 26% | 2% | 63.9 | 2,654 | 19% |
| `recB5_normal` | 基本型 | 19/20 | 76% | 8.0 | 14.4 | 6% | 0% | 192 | 1,582 | 7% |
| `recB5_normal` | A 光量増幅 | 20/20 | 97% | 0.5 | 2.3 | 12% | 0% | 85.7 | 2,381 | 24% |
| `recB5_normal` | B 光路制御 | 20/20 | 99% | 0.2 | 2.3 | 22% | 1% | 77.3 | 2,806 | 24% |
| `recB5_normal` | C ゾロ目特化 | 20/20 | 80% | 4.7 | 10.1 | 35% | 3% | 73.1 | 1,995 | 23% |
| `recB5_normal` | D 種火成長 | 20/20 | 99% | 0.2 | 3.7 | 6% | 0% | 98.0 | 2,158 | 24% |
| `recB5_normal` | 混成 | 20/20 | 98% | 0.3 | 3.2 | 23% | 1% | 65.0 | 2,414 | 23% |
| `recB5_normal` | **構築型の平均**（A・B・C・D・mixed） | 100/100 | 95% | 1.2 | 4.3 | 20% | 1% | 79.8 | 2,351 | 24% |

## 再生成のコマンド

作業フォルダ `beyond3/research/phase2b/`。結果は `data/rec/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。

```powershell
node run.js --rules recA4 --variant col15 --policies B,mixed,Bcol --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant glow1 --policies A,D,Dglow --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant glowKeep --policies D,Dglow --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant h13 --policies basic,A,C,mixed --n 20 --seed0 1000 --hard --tag rec
node run.js --rules recA4 --variant hB --policies basic,A,C,mixed --n 20 --seed0 1000 --hard --tag rec
node run.js --rules recA4 --variant hC --policies basic,A,C,mixed --n 20 --seed0 1000 --hard --tag rec
node run.js --rules recA4 --variant noNew --policies basic,A,B,C,D,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant tok_z0 --policies A,B,C,D,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant wild13 --policies A,C,mixed,Cwild --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant wind3 --policies A,B,C,D,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --variant z_add --policies A,B,C,D,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recA4 --policies basic,A,C,mixed --n 20 --seed0 1000 --hard --tag rec
node run.js --rules recA4 --policies basic,A,B,C,D,mixed,Bcol,Dglow --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --variant b5at11 --policies basic,A,C,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --variant b5empty --policies basic,A,C,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --variant hold3 --policies basic,A,C,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --variant z5x2 --policies basic,A,C,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --variant z5x4 --policies basic,A,C,mixed --n 20 --seed0 1000 --tag rec
node run.js --rules recB5 --policies basic,A,C,mixed --n 20 --seed0 1000 --hard --tag rec
node run.js --rules recB5 --policies basic,A,B,C,D,mixed --n 20 --seed0 1000 --tag rec
```

そのあと `node summarize.js --tag rec` でこの要約と nightly.csv を作り直す。
