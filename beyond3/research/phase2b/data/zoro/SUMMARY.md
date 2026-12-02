# 実験 `zoro`：ゾロ目・ゼンマイの決まりの比較（初案の夜）

> `node summarize.js --tag zoro` が作った要約です。**区分：設計の途中（推奨案の数値ではない）**。
> 夜ごとの主要な値は同じフォルダの `nightly.csv`（1 行＝条件・方策・夜）。条件ごとの詳しい集計（`<条件>.json`・`.csv`）は GitHub に入れていない（下のコマンドで作り直せる）。ゲームごとの記録（`raw/`）は GitHub に入れていない。

強化の値段×段階・船団は全隻で 3 貨（upx+flotC）を土台に、ゾロ目とゼンマイの決まりを一つずつ変えた（BALANCE_SIMULATION.md 7 章）。

## 条件

| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |
|---|---|---|---|---|---|---:|---|
| `camp20A4@try1-upx+flotC+tok_z0_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+tok_z0` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+z_add_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+z_add` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+z_cap9` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+z_lv_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+z_lv` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+z_row_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+z_row` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |

## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）

| 変更案 | 内容 |
|---|---|
| `upx` | 強化の値段＝部品の値段 × 今の段階（Lv1→2 は 1 倍、Lv2→3 は 2 倍） |
| `flotC` | 船団の報酬は小舟ごとでなく、全部を港へ帰したときに 3 貨 |
| `tok_z0` | ゾロ目でゼンマイが戻らない |
| `z_add` | 複数列のゾロ目を掛け算でなく足し算（2 列で ×5、3 列で ×7） |
| `z_cap9` | 掛け算のまま、上限 ×9 |
| `z_lv` | 炎・レンズは強化の段階までそろわないとゾロ目にならない |
| `z_row` | 倍率がそろった列の海路だけに効く |

## 主な結果

- 初回突破率：第 4〜20 夜の平均。ゾロ目・2 列以上：第 13〜20 夜の照射に占める割合の平均。残金：第 19 夜のあとの工房を出たときの貨幣。光：第 20 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。
- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。

| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `camp20A4@try1-upx+flotC+tok_z0_normal` | 基本型 | 22/24 | 75% | 9.1 | 12.5 | 39% | 7% | 379 | 867 | 9% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | A 光量増幅 | 24/24 | 96% | 0.9 | 3.7 | 73% | 33% | 265 | 2,187 | 31% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | B 光路制御 | 24/24 | 97% | 0.7 | 3.0 | 61% | 12% | 244 | 1,809 | 30% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | C ゾロ目特化 | 11/24 | 76% | 12.1 | 9.8 | 88% | 52% | 262 | 1,404 | 29% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | D 種火成長 | 21/24 | 93% | 3.6 | 4.7 | 48% | 14% | 270 | 1,416 | 27% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | 混成 | 24/24 | 92% | 2.0 | 4.8 | 80% | 46% | 265 | 2,808 | 35% |
| `camp20A4@try1-upx+flotC+tok_z0_normal` | **構築型の平均**（A・B・C・D・mixed） | 104/120 | 91% | 3.9 | 5.2 | 70% | 31% | 261 | 1,925 | 30% |
| `camp20A4@try1-upx+flotC+z_add_normal` | 基本型 | 22/24 | 74% | 8.8 | 13.3 | 35% | 6% | 375 | 810 | 8% |
| `camp20A4@try1-upx+flotC+z_add_normal` | A 光量増幅 | 24/24 | 99% | 0.1 | 0.8 | 86% | 31% | 276 | 2,160 | 25% |
| `camp20A4@try1-upx+flotC+z_add_normal` | B 光路制御 | 24/24 | 99% | 0.1 | 1.2 | 69% | 12% | 254 | 2,169 | 26% |
| `camp20A4@try1-upx+flotC+z_add_normal` | C ゾロ目特化 | 8/24 | 70% | 13.8 | 11.0 | 94% | 48% | 248 | 1,530 | 26% |
| `camp20A4@try1-upx+flotC+z_add_normal` | D 種火成長 | 24/24 | 98% | 0.6 | 2.1 | 56% | 13% | 268 | 1,674 | 23% |
| `camp20A4@try1-upx+flotC+z_add_normal` | 混成 | 24/24 | 99% | 0.3 | 1.1 | 90% | 51% | 267 | 2,415 | 31% |
| `camp20A4@try1-upx+flotC+z_add_normal` | **構築型の平均**（A・B・C・D・mixed） | 104/120 | 93% | 3.0 | 3.2 | 79% | 31% | 263 | 1,990 | 26% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | 基本型 | 22/24 | 75% | 9.1 | 12.5 | 39% | 7% | 378 | 852 | 9% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 0.8 | 85% | 42% | 267 | 2,808 | 28% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.3 | 70% | 19% | 247 | 2,592 | 25% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | C ゾロ目特化 | 11/24 | 83% | 8.4 | 6.9 | 95% | 56% | 276 | 1,629 | 28% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | D 種火成長 | 23/24 | 97% | 0.9 | 2.0 | 61% | 15% | 272 | 1,632 | 24% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | 混成 | 24/24 | 99% | 0.3 | 1.3 | 91% | 58% | 277 | 3,516 | 33% |
| `camp20A4@try1-upx+flotC+z_cap9_normal` | **構築型の平均**（A・B・C・D・mixed） | 106/120 | 95% | 1.9 | 2.5 | 81% | 38% | 268 | 2,435 | 28% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | 基本型 | 24/24 | 77% | 7.5 | 11.3 | 40% | 9% | 371 | 864 | 10% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | A 光量増幅 | 24/24 | 99% | 0.5 | 1.5 | 77% | 45% | 271 | 2,106 | 27% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 0.9 | 75% | 20% | 251 | 2,403 | 27% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | C ゾロ目特化 | 4/24 | 81% | 9.8 | 7.7 | 96% | 61% | 347 | 2,106 | 28% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | D 種火成長 | 24/24 | 98% | 0.7 | 1.9 | 62% | 25% | 284 | 1,728 | 24% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | 混成 | 24/24 | 99% | 0.4 | 1.3 | 90% | 61% | 306 | 2,187 | 33% |
| `camp20A4@try1-upx+flotC+z_lv_normal` | **構築型の平均**（A・B・C・D・mixed） | 100/120 | 95% | 2.3 | 2.7 | 80% | 42% | 292 | 2,106 | 28% |
| `camp20A4@try1-upx+flotC+z_row_normal` | 基本型 | 14/24 | 68% | 15.1 | 15.2 | 22% | 2% | 370 | 946 | 8% |
| `camp20A4@try1-upx+flotC+z_row_normal` | A 光量増幅 | 24/24 | 93% | 1.4 | 3.8 | 33% | 10% | 239 | 1,530 | 23% |
| `camp20A4@try1-upx+flotC+z_row_normal` | B 光路制御 | 23/24 | 95% | 1.7 | 4.1 | 39% | 4% | 258 | 1,365 | 22% |
| `camp20A4@try1-upx+flotC+z_row_normal` | C ゾロ目特化 | 6/24 | 71% | 12.6 | 5.2 | 92% | 60% | 276 | 1,944 | 26% |
| `camp20A4@try1-upx+flotC+z_row_normal` | D 種火成長 | 23/24 | 95% | 1.7 | 4.7 | 11% | 1% | 244 | 1,228 | 24% |
| `camp20A4@try1-upx+flotC+z_row_normal` | 混成 | 24/24 | 96% | 1.0 | 3.3 | 73% | 33% | 283 | 1,452 | 22% |
| `camp20A4@try1-upx+flotC+z_row_normal` | **構築型の平均**（A・B・C・D・mixed） | 100/120 | 90% | 3.7 | 4.2 | 50% | 21% | 260 | 1,504 | 24% |
| `camp20A4@try1-upx+flotC_normal` | 基本型 | 22/24 | 75% | 9.1 | 12.5 | 39% | 7% | 379 | 867 | 9% |
| `camp20A4@try1-upx+flotC_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 1.1 | 82% | 39% | 263 | 2,682 | 28% |
| `camp20A4@try1-upx+flotC_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.5 | 70% | 20% | 250 | 2,277 | 25% |
| `camp20A4@try1-upx+flotC_normal` | C ゾロ目特化 | 17/24 | 85% | 7.1 | 8.4 | 94% | 57% | 273 | 1,350 | 28% |
| `camp20A4@try1-upx+flotC_normal` | D 種火成長 | 23/24 | 97% | 0.9 | 1.8 | 59% | 17% | 275 | 1,593 | 24% |
| `camp20A4@try1-upx+flotC_normal` | 混成 | 24/24 | 98% | 0.4 | 1.1 | 93% | 59% | 274 | 3,267 | 34% |
| `camp20A4@try1-upx+flotC_normal` | **構築型の平均**（A・B・C・D・mixed） | 112/120 | 96% | 1.7 | 2.8 | 80% | 38% | 267 | 2,234 | 28% |

## 再生成のコマンド

作業フォルダ `beyond3/research/phase2b/`。結果は `data/zoro/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。

```powershell
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+tok_z0 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+z_add --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+z_cap9 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+z_lv --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+z_row --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
node run.js --rules camp20A4 --calib try1 --variant upx+flotC --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag zoro
```

そのあと `node summarize.js --tag zoro` でこの要約と nightly.csv を作り直す。
