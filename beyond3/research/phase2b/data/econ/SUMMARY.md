# 実験 `econ`：経済の比較（初案の夜）

> `node summarize.js --tag econ` が作った要約です。**区分：設計の途中（推奨案の数値ではない）**。
> 夜ごとの主要な値は同じフォルダの `nightly.csv`（1 行＝条件・方策・夜）。条件ごとの詳しい集計（`<条件>.json`・`.csv`）は GitHub に入れていない（下のコマンドで作り直せる）。ゲームごとの記録（`raw/`）は GitHub に入れていない。

全 20 夜の初案（現行の経済のまま、U は data/calib/try1.json）に、経済の変更案を一つずつ足して比べた（BALANCE_SIMULATION.md 5・6 章）。

## 条件

| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |
|---|---|---|---|---|---|---:|---|
| `camp20A4@try1-coinDown_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `coinDown` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-rmEsc_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `rmEsc` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flame4_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flame4` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+lv4_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+lv4` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+lens4_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+lens4` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | — | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20B5@try1-upx+flotC_normal` | 全 20 夜の初案・5 本（`camp20B5`） | `data/calib/try1.json` | `upx+flotC` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |

## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）

| 変更案 | 内容 |
|---|---|
| `coinDown` | `R.coin = { boat: 2, fast: 2, fog: 2, cargo: 2, twin: 3, flotBoat: 0.5 };` |
| `rmEsc` | コマを外す値段が回数ごとに上がる |
| `upx` | 強化の値段＝部品の値段 × 今の段階（Lv1→2 は 1 倍、Lv2→3 は 2 倍） |
| `flame4` | `R.maxlv = { flame: n => n >= 13 ? 4 : 3, lens: 3 };` |
| `flotC` | 船団の報酬は小舟ごとでなく、全部を港へ帰したときに 3 貨 |
| `lv4` | `R.maxlv = { flame: n => n >= 13 ? 4 : 3, lens: n => n >= 13 ? 4 : 3 };` |
| `lens4` | `R.maxlv = { flame: 3, lens: n => n >= 13 ? 4 : 3 };` |

## 主な結果

- 初回突破率：第 4〜20 夜の平均。ゾロ目・2 列以上：第 13〜20 夜の照射に占める割合の平均。残金：第 19 夜のあとの工房を出たときの貨幣。光：第 20 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。
- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。

| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `camp20A4@try1-coinDown_normal` | 基本型 | 24/24 | 76% | 8.9 | 10.4 | 42% | 9% | 323 | 912 | 10% |
| `camp20A4@try1-coinDown_normal` | A 光量増幅 | 24/24 | 99% | 0.1 | 1.5 | 88% | 46% | 225 | 2,592 | 26% |
| `camp20A4@try1-coinDown_normal` | B 光路制御 | 24/24 | 98% | 0.3 | 1.4 | 78% | 23% | 234 | 2,340 | 26% |
| `camp20A4@try1-coinDown_normal` | C ゾロ目特化 | 10/24 | 83% | 9.6 | 8.5 | 98% | 74% | 260 | 2,022 | 29% |
| `camp20A4@try1-coinDown_normal` | D 種火成長 | 24/24 | 99% | 0.3 | 1.3 | 69% | 24% | 232 | 1,845 | 22% |
| `camp20A4@try1-coinDown_normal` | 混成 | 24/24 | 99% | 0.3 | 2.3 | 89% | 55% | 223 | 3,615 | 32% |
| `camp20A4@try1-coinDown_normal` | **構築型の平均**（A・B・C・D・mixed） | 106/120 | 96% | 2.2 | 3.0 | 84% | 44% | 235 | 2,483 | 27% |
| `camp20A4@try1-rmEsc_normal` | 基本型 | 24/24 | 78% | 7.5 | 12.1 | 41% | 8% | 524 | 891 | 10% |
| `camp20A4@try1-rmEsc_normal` | A 光量増幅 | 24/24 | 99% | 0.1 | 0.7 | 80% | 41% | 425 | 3,213 | 28% |
| `camp20A4@try1-rmEsc_normal` | B 光路制御 | 24/24 | 99% | 0.3 | 0.8 | 73% | 18% | 434 | 2,196 | 26% |
| `camp20A4@try1-rmEsc_normal` | C ゾロ目特化 | 14/24 | 85% | 7.8 | 7.5 | 96% | 66% | 452 | 1,368 | 28% |
| `camp20A4@try1-rmEsc_normal` | D 種火成長 | 24/24 | 97% | 0.6 | 0.9 | 62% | 19% | 441 | 1,590 | 25% |
| `camp20A4@try1-rmEsc_normal` | 混成 | 24/24 | 99% | 0.3 | 1.2 | 92% | 63% | 426 | 3,978 | 36% |
| `camp20A4@try1-rmEsc_normal` | **構築型の平均**（A・B・C・D・mixed） | 110/120 | 96% | 1.8 | 2.2 | 81% | 41% | 436 | 2,469 | 29% |
| `camp20A4@try1-upx+flame4_normal` | 基本型 | 23/24 | 76% | 8.5 | 11.9 | 39% | 7% | 494 | 864 | 9% |
| `camp20A4@try1-upx+flame4_normal` | A 光量増幅 | 24/24 | 98% | 0.3 | 0.8 | 83% | 38% | 370 | 2,328 | 28% |
| `camp20A4@try1-upx+flame4_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.5 | 69% | 21% | 358 | 2,514 | 26% |
| `camp20A4@try1-upx+flame4_normal` | C ゾロ目特化 | 16/24 | 86% | 6.8 | 7.5 | 94% | 57% | 398 | 1,404 | 29% |
| `camp20A4@try1-upx+flame4_normal` | D 種火成長 | 24/24 | 98% | 0.5 | 1.8 | 58% | 16% | 377 | 1,701 | 25% |
| `camp20A4@try1-upx+flame4_normal` | 混成 | 24/24 | 98% | 0.3 | 1.0 | 93% | 58% | 393 | 3,744 | 34% |
| `camp20A4@try1-upx+flame4_normal` | **構築型の平均**（A・B・C・D・mixed） | 112/120 | 96% | 1.6 | 2.5 | 79% | 38% | 379 | 2,338 | 28% |
| `camp20A4@try1-upx+flotC+lv4_normal` | 基本型 | 22/24 | 76% | 8.6 | 11.9 | 40% | 7% | 353 | 882 | 9% |
| `camp20A4@try1-upx+flotC+lv4_normal` | A 光量増幅 | 24/24 | 99% | 0.3 | 0.8 | 82% | 38% | 225 | 2,346 | 28% |
| `camp20A4@try1-upx+flotC+lv4_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.4 | 68% | 20% | 173 | 2,580 | 26% |
| `camp20A4@try1-upx+flotC+lv4_normal` | C ゾロ目特化 | 20/24 | 90% | 3.8 | 7.5 | 92% | 53% | 209 | 1,242 | 29% |
| `camp20A4@try1-upx+flotC+lv4_normal` | D 種火成長 | 24/24 | 98% | 0.4 | 1.6 | 57% | 16% | 197 | 1,944 | 24% |
| `camp20A4@try1-upx+flotC+lv4_normal` | 混成 | 24/24 | 98% | 0.3 | 0.8 | 92% | 58% | 244 | 3,789 | 34% |
| `camp20A4@try1-upx+flotC+lv4_normal` | **構築型の平均**（A・B・C・D・mixed） | 116/120 | 97% | 1.0 | 2.4 | 78% | 37% | 209 | 2,380 | 28% |
| `camp20A4@try1-upx+flotC_normal` | 基本型 | 22/24 | 75% | 9.1 | 12.5 | 39% | 7% | 379 | 867 | 9% |
| `camp20A4@try1-upx+flotC_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 1.1 | 82% | 39% | 263 | 2,682 | 28% |
| `camp20A4@try1-upx+flotC_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.5 | 70% | 20% | 250 | 2,277 | 25% |
| `camp20A4@try1-upx+flotC_normal` | C ゾロ目特化 | 17/24 | 85% | 7.1 | 8.4 | 94% | 57% | 273 | 1,350 | 28% |
| `camp20A4@try1-upx+flotC_normal` | D 種火成長 | 23/24 | 97% | 0.9 | 1.8 | 59% | 17% | 275 | 1,593 | 24% |
| `camp20A4@try1-upx+flotC_normal` | 混成 | 24/24 | 98% | 0.4 | 1.1 | 93% | 59% | 274 | 3,267 | 34% |
| `camp20A4@try1-upx+flotC_normal` | **構築型の平均**（A・B・C・D・mixed） | 112/120 | 96% | 1.7 | 2.8 | 80% | 38% | 267 | 2,234 | 28% |
| `camp20A4@try1-upx+lens4_normal` | 基本型 | 23/24 | 76% | 8.6 | 12.5 | 39% | 7% | 506 | 846 | 9% |
| `camp20A4@try1-upx+lens4_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 1.0 | 82% | 39% | 389 | 2,673 | 28% |
| `camp20A4@try1-upx+lens4_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.3 | 69% | 19% | 335 | 2,520 | 26% |
| `camp20A4@try1-upx+lens4_normal` | C ゾロ目特化 | 22/24 | 89% | 3.7 | 7.4 | 93% | 54% | 352 | 1,242 | 29% |
| `camp20A4@try1-upx+lens4_normal` | D 種火成長 | 24/24 | 98% | 0.3 | 1.7 | 58% | 17% | 366 | 1,701 | 24% |
| `camp20A4@try1-upx+lens4_normal` | 混成 | 24/24 | 98% | 0.3 | 1.0 | 92% | 58% | 396 | 3,690 | 34% |
| `camp20A4@try1-upx+lens4_normal` | **構築型の平均**（A・B・C・D・mixed） | 118/120 | 97% | 0.9 | 2.5 | 79% | 37% | 368 | 2,365 | 28% |
| `camp20A4@try1-upx_normal` | 基本型 | 22/24 | 75% | 9.1 | 12.5 | 39% | 7% | 515 | 867 | 9% |
| `camp20A4@try1-upx_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 1.1 | 82% | 39% | 398 | 2,691 | 28% |
| `camp20A4@try1-upx_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 1.4 | 70% | 20% | 386 | 2,412 | 25% |
| `camp20A4@try1-upx_normal` | C ゾロ目特化 | 19/24 | 86% | 6.8 | 8.0 | 94% | 57% | 409 | 1,296 | 29% |
| `camp20A4@try1-upx_normal` | D 種火成長 | 23/24 | 97% | 1.0 | 1.8 | 59% | 17% | 413 | 1,584 | 24% |
| `camp20A4@try1-upx_normal` | 混成 | 24/24 | 98% | 0.4 | 1.1 | 93% | 59% | 410 | 3,267 | 34% |
| `camp20A4@try1-upx_normal` | **構築型の平均**（A・B・C・D・mixed） | 114/120 | 96% | 1.7 | 2.7 | 80% | 38% | 403 | 2,250 | 28% |
| `camp20A4@try1_normal` | 基本型 | 24/24 | 78% | 7.5 | 12.1 | 41% | 8% | 524 | 891 | 10% |
| `camp20A4@try1_normal` | A 光量増幅 | 24/24 | 99% | 0.1 | 0.8 | 84% | 43% | 430 | 2,916 | 28% |
| `camp20A4@try1_normal` | B 光路制御 | 24/24 | 99% | 0.3 | 0.8 | 74% | 19% | 438 | 2,268 | 26% |
| `camp20A4@try1_normal` | C ゾロ目特化 | 15/24 | 85% | 7.7 | 7.2 | 96% | 66% | 454 | 1,404 | 29% |
| `camp20A4@try1_normal` | D 種火成長 | 24/24 | 97% | 0.7 | 0.8 | 62% | 19% | 445 | 1,519 | 24% |
| `camp20A4@try1_normal` | 混成 | 24/24 | 99% | 0.3 | 1.2 | 92% | 63% | 426 | 4,011 | 35% |
| `camp20A4@try1_normal` | **構築型の平均**（A・B・C・D・mixed） | 111/120 | 96% | 1.8 | 2.2 | 82% | 42% | 439 | 2,424 | 29% |
| `camp20B5@try1-upx+flotC_normal` | 基本型 | 24/24 | 78% | 7.1 | 11.0 | 12% | 1% | 366 | 1,232 | 10% |
| `camp20B5@try1-upx+flotC_normal` | A 光量増幅 | 24/24 | 99% | 0.3 | 0.8 | 51% | 13% | 230 | 2,486 | 29% |
| `camp20B5@try1-upx+flotC_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 0.9 | 34% | 4% | 217 | 2,682 | 31% |
| `camp20B5@try1-upx+flotC_normal` | C ゾロ目特化 | 15/24 | 88% | 5.3 | 5.7 | 72% | 19% | 221 | 1,581 | 30% |
| `camp20B5@try1-upx+flotC_normal` | D 種火成長 | 24/24 | 99% | 0.2 | 1.2 | 27% | 4% | 233 | 1,971 | 28% |
| `camp20B5@try1-upx+flotC_normal` | 混成 | 24/24 | 98% | 0.5 | 1.1 | 62% | 25% | 244 | 3,321 | 33% |
| `camp20B5@try1-upx+flotC_normal` | **構築型の平均**（A・B・C・D・mixed） | 111/120 | 97% | 1.2 | 1.9 | 49% | 13% | 229 | 2,408 | 30% |

## 再生成のコマンド

作業フォルダ `beyond3/research/phase2b/`。結果は `data/econ/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。

```powershell
node run.js --rules camp20A4 --calib try1 --variant coinDown --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant rmEsc --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant upx+flame4 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+lv4 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant upx+flotC --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant upx+lens4 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --variant upx --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20A4 --calib try1 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
node run.js --rules camp20B5 --calib try1 --variant upx+flotC --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag econ
```

そのあと `node summarize.js --tag econ` でこの要約と nightly.csv を作り直す。
