# 実験 `mono`：同じ部品の偏りへの対策の比較（初案の夜）

> `node summarize.js --tag mono` が作った要約です。**区分：設計の途中（推奨案の数値ではない）**。
> 夜ごとの主要な値は同じフォルダの `nightly.csv`（1 行＝条件・方策・夜）。条件ごとの詳しい集計（`<条件>.json`・`.csv`）は GitHub に入れていない（下のコマンドで作り直せる）。ゲームごとの記録（`raw/`）は GitHub に入れていない。

1 本のリールに同じ部品の上限（cap3・cap4）と、持つほど値上がり（own）を比べた（BALANCE_SIMULATION.md 8 章）。

## 条件

| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |
|---|---|---|---|---|---|---:|---|
| `camp20A4@try1-upx+flotC+cap3_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+cap3` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+cap4+own` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+cap4_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+cap4` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20A4@try1-upx+flotC+own_normal` | 全 20 夜の初案・4 本（`camp20A4`） | `data/calib/try1.json` | `upx+flotC+own` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | 全 20 夜の初案・5 本（`camp20B5`） | `data/calib/try1.json` | `upx+flotC+b5strip+cap4` | 通常 | basic・A・B・C・D・mixed | 24 | 1000＋7919g |

## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）

| 変更案 | 内容 |
|---|---|
| `upx` | 強化の値段＝部品の値段 × 今の段階（Lv1→2 は 1 倍、Lv2→3 は 2 倍） |
| `flotC` | 船団の報酬は小舟ごとでなく、全部を港へ帰したときに 3 貨 |
| `cap3` | `R.capPerReel = 3;` |
| `cap4` | 1 本のリールに同じ部品は 4 つまで |
| `own` | 同じ部品を多く持つほど値段が上がる（1 つ持つごとに +12%） |
| `b5strip` | 5 本目は部品 6 つ入りで届く（空きは 2 つ） |

## 主な結果

- 初回突破率：第 4〜20 夜の平均。ゾロ目・2 列以上：第 13〜20 夜の照射に占める割合の平均。残金：第 19 夜のあとの工房を出たときの貨幣。光：第 20 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。
- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。

| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `camp20A4@try1-upx+flotC+cap3_normal` | 基本型 | 17/24 | 62% | 15.1 | 16.6 | 17% | 1% | 370 | 825 | 7% |
| `camp20A4@try1-upx+flotC+cap3_normal` | A 光量増幅 | 24/24 | 99% | 0.2 | 1.8 | 41% | 3% | 219 | 1,392 | 24% |
| `camp20A4@try1-upx+flotC+cap3_normal` | B 光路制御 | 24/24 | 98% | 0.8 | 1.7 | 44% | 3% | 225 | 1,515 | 23% |
| `camp20A4@try1-upx+flotC+cap3_normal` | C ゾロ目特化 | 24/24 | 91% | 2.5 | 6.5 | 46% | 7% | 187 | 1,350 | 29% |
| `camp20A4@try1-upx+flotC+cap3_normal` | D 種火成長 | 22/24 | 96% | 1.6 | 2.7 | 32% | 2% | 234 | 1,170 | 24% |
| `camp20A4@try1-upx+flotC+cap3_normal` | 混成 | 24/24 | 98% | 0.4 | 2.0 | 59% | 9% | 209 | 1,749 | 26% |
| `camp20A4@try1-upx+flotC+cap3_normal` | **構築型の平均**（A・B・C・D・mixed） | 118/120 | 96% | 1.1 | 2.9 | 44% | 5% | 215 | 1,435 | 25% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | 基本型 | 17/24 | 71% | 12.9 | 14.0 | 19% | 1% | 301 | 900 | 7% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | A 光量増幅 | 24/24 | 93% | 1.4 | 5.1 | 40% | 2% | 173 | 1,326 | 22% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | B 光路制御 | 23/24 | 96% | 1.3 | 3.6 | 56% | 6% | 194 | 1,647 | 21% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | C ゾロ目特化 | 23/24 | 79% | 6.6 | 10.4 | 70% | 18% | 161 | 1,530 | 26% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | D 種火成長 | 22/24 | 94% | 1.8 | 4.7 | 31% | 1% | 220 | 1,134 | 23% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | 混成 | 24/24 | 93% | 1.4 | 3.8 | 63% | 11% | 159 | 1,764 | 24% |
| `camp20A4@try1-upx+flotC+cap4+own_normal` | **構築型の平均**（A・B・C・D・mixed） | 116/120 | 91% | 2.5 | 5.5 | 52% | 8% | 181 | 1,480 | 23% |
| `camp20A4@try1-upx+flotC+cap4_normal` | 基本型 | 21/24 | 67% | 12.2 | 15.4 | 26% | 2% | 380 | 779 | 7% |
| `camp20A4@try1-upx+flotC+cap4_normal` | A 光量増幅 | 24/24 | 98% | 0.3 | 0.9 | 59% | 6% | 209 | 2,268 | 24% |
| `camp20A4@try1-upx+flotC+cap4_normal` | B 光路制御 | 24/24 | 98% | 0.4 | 2.2 | 56% | 5% | 228 | 1,716 | 23% |
| `camp20A4@try1-upx+flotC+cap4_normal` | C ゾロ目特化 | 23/24 | 87% | 3.5 | 7.7 | 68% | 17% | 198 | 1,491 | 28% |
| `camp20A4@try1-upx+flotC+cap4_normal` | D 種火成長 | 23/24 | 98% | 0.9 | 1.6 | 48% | 3% | 233 | 1,638 | 23% |
| `camp20A4@try1-upx+flotC+cap4_normal` | 混成 | 24/24 | 97% | 0.7 | 1.7 | 73% | 16% | 200 | 3,294 | 28% |
| `camp20A4@try1-upx+flotC+cap4_normal` | **構築型の平均**（A・B・C・D・mixed） | 118/120 | 96% | 1.2 | 2.8 | 61% | 9% | 214 | 2,081 | 25% |
| `camp20A4@try1-upx+flotC+own_normal` | 基本型 | 19/24 | 71% | 12.8 | 13.2 | 21% | 1% | 284 | 756 | 7% |
| `camp20A4@try1-upx+flotC+own_normal` | A 光量増幅 | 24/24 | 94% | 1.2 | 3.8 | 47% | 3% | 183 | 1,620 | 22% |
| `camp20A4@try1-upx+flotC+own_normal` | B 光路制御 | 24/24 | 95% | 1.1 | 3.5 | 60% | 7% | 185 | 1,692 | 23% |
| `camp20A4@try1-upx+flotC+own_normal` | C ゾロ目特化 | 12/24 | 75% | 12.5 | 11.3 | 93% | 54% | 231 | 918 | 25% |
| `camp20A4@try1-upx+flotC+own_normal` | D 種火成長 | 23/24 | 91% | 2.5 | 5.3 | 32% | 1% | 224 | 1,251 | 24% |
| `camp20A4@try1-upx+flotC+own_normal` | 混成 | 24/24 | 93% | 1.5 | 3.9 | 66% | 19% | 180 | 1,524 | 23% |
| `camp20A4@try1-upx+flotC+own_normal` | **構築型の平均**（A・B・C・D・mixed） | 107/120 | 89% | 3.8 | 5.6 | 60% | 17% | 200 | 1,401 | 23% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | 基本型 | 24/24 | 80% | 6.8 | 10.4 | 7% | 0% | 374 | 1,203 | 9% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | A 光量増幅 | 24/24 | 99% | 0.1 | 0.6 | 20% | 1% | 198 | 2,250 | 29% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | B 光路制御 | 24/24 | 100% | 0.0 | 0.8 | 21% | 1% | 212 | 2,124 | 28% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | C ゾロ目特化 | 24/24 | 90% | 1.9 | 6.5 | 36% | 4% | 211 | 1,440 | 29% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | D 種火成長 | 24/24 | 99% | 0.2 | 0.8 | 14% | 0% | 208 | 2,016 | 27% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | 混成 | 24/24 | 98% | 0.3 | 1.2 | 39% | 3% | 205 | 2,280 | 31% |
| `camp20B5@try1-upx+flotC+b5strip+cap4_normal` | **構築型の平均**（A・B・C・D・mixed） | 120/120 | 97% | 0.5 | 2.0 | 26% | 2% | 207 | 2,022 | 29% |

## 再生成のコマンド

作業フォルダ `beyond3/research/phase2b/`。結果は `data/mono/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。

```powershell
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+cap3 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag mono
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+cap4+own --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag mono
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+cap4 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag mono
node run.js --rules camp20A4 --calib try1 --variant upx+flotC+own --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag mono
node run.js --rules camp20B5 --calib try1 --variant upx+flotC+b5strip+cap4 --policies basic,A,B,C,D,mixed --n 24 --seed0 1000 --tag mono
```

そのあと `node summarize.js --tag mono` でこの要約と nightly.csv を作り直す。
