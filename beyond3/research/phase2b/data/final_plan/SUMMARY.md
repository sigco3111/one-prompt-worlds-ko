# 実験 `final_plan`：推奨案どおりの通しの検証（recPlan：集光器だけ・1.5 倍、第 4・8 夜の調整）

> `node summarize.js --tag final_plan` が作った要約です。**区分：最終（推奨案の通しの検証）**。
> 夜ごとの主要な値は同じフォルダの `nightly.csv`（1 行＝条件・方策・夜）。条件ごとの夜ごとの集計（`<条件>.json`）も GitHub に入れている。ゲームごとの記録（`raw/`）は GitHub に入れていない。

final（recA4）と同じ種・試行数で、推奨案どおりの設定（recA4 ＋ colOnly＋col15＋ease48、`params/recPlan.json`）を通しで遊ばせた。recA4 との比較は `COMPARE_recA4.md`。

## 条件

| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |
|---|---|---|---|---|---|---:|---|
| `recA4-colOnly+col15+ease48_hard` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `colOnly+col15+ease48` | 荒海 | simple・basic・A・B・C・D・mixed | 50 | 500000＋7919g |
| `recA4-colOnly+col15+ease48_normal` | 推奨の経済・4 本（`recA4`） | `data/calib/recA4.json` | `colOnly+col15+ease48` | 通常 | simple・basic・A・B・C・D・mixed・opt | 100・30 | 500000＋7919g |

## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）

| 変更案 | 内容 |
|---|---|
| `colOnly` | 新部品は集光器だけ（第 9 夜）。推奨の部品構成は colOnly+col15 |
| `col15` | 改訂案：集光器は集めた光を 1.5 倍にして渡す |
| `ease48` | 推奨の調整：第 4 夜の U を 13、第 8 夜を 40 に（recA4 の較正値は 16・50。night_sweep.js で決めた） |

## 主な結果

- 初回突破率：第 4〜20 夜の平均。ゾロ目・2 列以上：第 13〜20 夜の照射に占める割合の平均。残金：第 19 夜のあとの工房を出たときの貨幣。光：第 20 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。
- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。

| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `recA4-colOnly+col15+ease48_hard` | 単純型 | 0/50 | 18% | 18.2 | 6.0 | — | — | — | — | 8% |
| `recA4-colOnly+col15+ease48_hard` | 基本型 | 37/50 | 51% | 22.7 | 20.5 | 23% | 2% | 229 | 1,074 | 5% |
| `recA4-colOnly+col15+ease48_hard` | A 光量増幅 | 49/50 | 82% | 5.0 | 9.8 | 47% | 4% | 105 | 1,719 | 19% |
| `recA4-colOnly+col15+ease48_hard` | B 光路制御 | 50/50 | 87% | 3.4 | 8.1 | 61% | 9% | 134 | 1,947 | 18% |
| `recA4-colOnly+col15+ease48_hard` | C ゾロ目特化 | 45/50 | 63% | 12.7 | 14.2 | 72% | 21% | 77.9 | 1,791 | 22% |
| `recA4-colOnly+col15+ease48_hard` | D 種火成長 | 43/50 | 77% | 7.6 | 12.2 | 35% | 2% | 149 | 1,457 | 18% |
| `recA4-colOnly+col15+ease48_hard` | 混成 | 50/50 | 81% | 4.8 | 9.5 | 59% | 11% | 93.5 | 2,217 | 19% |
| `recA4-colOnly+col15+ease48_hard` | **構築型の平均**（A・B・C・D・mixed） | 237/250 | 78% | 6.7 | 10.7 | 55% | 9% | 112 | 1,826 | 19% |
| `recA4-colOnly+col15+ease48_normal` | 単純型 | 0/100 | 10% | 18.4 | 7.2 | 3% | 0% | — | — | 8% |
| `recA4-colOnly+col15+ease48_normal` | 基本型 | 96/100 | 75% | 7.3 | 15.5 | 18% | 1% | 209 | 856 | 7% |
| `recA4-colOnly+col15+ease48_normal` | A 光量増幅 | 100/100 | 98% | 0.3 | 1.9 | 39% | 2% | 135 | 1,416 | 24% |
| `recA4-colOnly+col15+ease48_normal` | B 光路制御 | 100/100 | 99% | 0.2 | 1.5 | 53% | 6% | 143 | 1,569 | 24% |
| `recA4-colOnly+col15+ease48_normal` | C ゾロ目特化 | 99/100 | 86% | 3.6 | 7.7 | 68% | 15% | 105 | 1,239 | 26% |
| `recA4-colOnly+col15+ease48_normal` | D 種火成長 | 99/100 | 97% | 0.9 | 2.3 | 30% | 1% | 177 | 1,184 | 24% |
| `recA4-colOnly+col15+ease48_normal` | 混成 | 100/100 | 99% | 0.3 | 2.2 | 58% | 9% | 111 | 1,823 | 24% |
| `recA4-colOnly+col15+ease48_normal` | 最適化（内部情報） | 30/30 | 100% | 0.0 | 0.7 | 74% | 20% | 109 | 2,697 | 33% |
| `recA4-colOnly+col15+ease48_normal` | **構築型の平均**（A・B・C・D・mixed） | 498/500 | 96% | 1.0 | 3.1 | 49% | 7% | 134 | 1,446 | 24% |

## 再生成のコマンド

作業フォルダ `beyond3/research/phase2b/`。結果は `data/final_plan/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。

```powershell
node run.js --rules recA4 --variant colOnly+col15+ease48 --policies simple,basic,A,B,C,D,mixed --n 50 --seed0 500000 --hard --tag final_plan
node run.js --rules recA4 --variant colOnly+col15+ease48 --policies simple,basic,A,B,C,D,mixed,opt --n 100 --seed0 500000 --tag final_plan
```

そのあと `node summarize.js --tag final_plan` でこの要約と nightly.csv を作り直す。
