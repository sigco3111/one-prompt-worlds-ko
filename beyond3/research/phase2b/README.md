# LUMEN REEL Beyond — Phase 2B 研究フォルダ

全 20 夜の設計とバランス研究のための、ゲーム本体から切り離した資料・シミュレーター・試作の置き場です。
**ここにあるコードは公開ゲームから読み込まれません。** ゲーム本体（`beyond3/index.html`・`beyond3/js/`）と保存データには触れません。

> 攻略・内部の数値を多く含む研究資料です。トップページや README には載せないでください。

## 資料の状態（2026-12-02、Phase 2B 終了時）

| 区分 | 中身 | どこに書いてあるか |
|---|---|---|
| **決定済みの基本方針** | 制作者が Phase 2B の指示書で決めた固定条件：全 20 夜・初回 90〜120 分・3 本から 4 本へ・海路 3 本・光学装置の構築が成長の中心・クリア後は記録だけを引き継ぐ など | [DECISION_SUMMARY.md](DECISION_SUMMARY.md) 0.1 |
| **研究による推奨案（未承認）** | 最大 4 本リール、1 本のリールに同じ部品は 4 つまで、所有数による値上がり、集光器、新しい船と海況、各夜の必要光量、終盤の成長上限 など。**どれも制作者の承認前の設計候補** | [DECISION_SUMMARY.md](DECISION_SUMMARY.md) 0.2、各資料 |
| **未検証** | 人間にとっての面白さ・操作感・爽快感・プレイ時間。推奨どおりの部品構成での通しの検証 など | [DECISION_SUMMARY.md](DECISION_SUMMARY.md) 0.3・10 章 |

数値はすべてボット（自動プレイ）によるシミュレーションの結果か、それをもとにした暫定値です。

## 設計資料（読む順）

| # | 資料 | 内容 |
|---|---|---|
| ⑨ | [DECISION_SUMMARY.md](DECISION_SUMMARY.md) | 制作者が採否を決めるための要約（最初に読む） |
| ① | [GAME_DESIGN_MASTER.md](GAME_DESIGN_MASTER.md) | 完成形の全体設計 |
| ② | [CAMPAIGN_DESIGN.md](CAMPAIGN_DESIGN.md) | 全 20 夜の設計表 |
| ③ | [PROGRESSION_DESIGN.md](PROGRESSION_DESIGN.md) | 成長と経済 |
| ④ | [COMPONENT_DESIGN.md](COMPONENT_DESIGN.md) | 光学部品 |
| ⑤ | [SHIP_DESIGN.md](SHIP_DESIGN.md) | 船と海況 |
| ⑥ | [BALANCE_SIMULATION.md](BALANCE_SIMULATION.md) | シミュレーションの方法と結果、**設計変更の記録（14 章）** |
| ⑦ | [COLLECTION_AND_REPLAY_DESIGN.md](COLLECTION_AND_REPLAY_DESIGN.md) | 実績・図鑑・称号・再プレイ |
| ⑧ | [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) | 次の実装フェーズの段取り |

設計案ごとの設定値は [params/PARAMS.md](params/PARAMS.md)、実験の一覧は [data/INDEX.md](data/INDEX.md)。

## ファイル

| ファイル | 役割 |
|---|---|
| `engine.js` | 研究用ルールエンジン。現行 `js/sim.js` を写して一般化（リール 3〜5 本、ゾロ目の倍率と重なり方、ゼンマイ、経済、新部品・新しい船） |
| `verify_compat.js` | 研究用エンジンを現行ルールの設定にしたとき、`sim.js` と状態が完全に一致することの検証 |
| `rulesets.js` | ルールセット（現行 5 夜・全 20 夜の初案・推奨の経済の 4 本案 `recA4`・5 本案 `recB5`）と、一つずつ変える実験の変更案（`RS.VARIANTS`） |
| `bots.js` | 8 つの方策（単純・基本・A 光量増幅・B 光路制御・C ゾロ目特化・D 種火成長・混成・高度な最適化） |
| `runner.js` | 通しプレイと計測（夜ごとの記録、失敗した挑戦と成功した挑戦を分けて集計） |
| `run.js` | 実行の入口（結果を `data/<実験ID>/` へ。同じ名前の結果があると止まる） |
| `batch.js` | 複数の条件を並列に走らせる（設定は `jobs/*.json`） |
| `calibrate.js` | 夜ごとの「光の単位 U」の較正（狙いの初回突破率に合わせる。結果は `data/calib/`） |
| `night_sweep.js` | 1 つの夜の U を変えたときの突破率（第 4・8 夜の調整に使った） |
| `summarize.js` | 実験ごとの要約（`data/<実験ID>/SUMMARY.md`・`nightly.csv`）と実験の一覧（`data/INDEX.md`） |
| `experiments.json` | 実験 ID の登録簿（内容・区分・種・試行数・実行の設定） |
| `export_params.js` | 設計案ごとの設定値を `params/` に書き出す |
| `report.js`・`compare.js`・`table.js` | 集計から Markdown の表を作る（方策ごとの詳細／条件どうしの比較／夜ごとの指標） |
| `analyze_final.js` | 最終検証の分析（方策ごとの成績・夜の種類ごとの得意不得意・船の種類ごとの難破率・構築の完成時期・実績の目安）。ゲームごとの記録（`raw/`）を使う |
| `campaign_table.js` | 全 20 夜の設計表（CAMPAIGN_DESIGN.md の表の元） |
| `a4b5.js` | 4 本案と 5 本案の比較表 |
| `compare_plan.js` | 2 つの最終検証（同じ種）を夜ごとに比べる表（recA4 と recPlan の比較 `data/final_plan/COMPARE_recA4.md`） |
| `playtime.js` | プレイ時間の見積もり（推定） |
| `charts.js`・`svgchart.js`・`charts.json` | 比較用のグラフ（SVG）を `charts/` に作る |
| `jobs/` | 実行したバッチの設定（再現用）と、次に回す候補（`next_*.json`） |
| `params/` | 設計案ごとの設定値（夜ごとの船・必要光量・カモメ・品ぞろえ、経済の数値） |
| `data/` | 集計と要約（下の「データの置き場所」） |
| `logs/` | 代表的なプレイログ |
| `charts/` | 比較用のグラフ |
| `proto/` | 5 本リールの画面試作（`reel5.html`・`proto.js`）、撮影（`shoot.py`）、実寸（`measure.json`）、代表的な画像（`screenshots/`） |

## データの置き場所（`data/`）

実験ごとに **実験 ID のフォルダ** を分けています。ID と内容は [data/INDEX.md](data/INDEX.md)（`experiments.json` から作る）。

| フォルダ | 中身 | 種 | 試行数 | GitHub に入れているもの |
|---|---|---|---|---|
| `baseline/` | 現行 5 夜（Phase 2A の決まり）の基準値 | 1000＋7919g | 8 方策 × 50（通常・荒海） | 夜ごとの集計（各 `*.json`）・`nightly.csv`・`SUMMARY.md`・方策ごとの表（`report.md`・`tables_normal.md`・`tables_hard.md`） |
| `calib/` | 夜ごとの U の較正結果（`try1`＝初案、`recA4`＝推奨案 4 本、`recB5`＝5 本案） | 1000＋7919g | 6 方策 × 12〜16 の集団 | すべて（`rulesets.js` が読む） |
| `econ/`・`zoro/`・`mono/` | 設計の途中の比較（初案の夜。**推奨案の数値ではない**） | 1000＋ | 6 方策 × 24 | `SUMMARY.md`・`nightly.csv` |
| `rec/` | 推奨の経済での比較（新部品・ゾロ目・ゼンマイ・5 本目・荒海） | 1000＋ | 4〜6 方策 × 20 | `SUMMARY.md`・`nightly.csv` |
| `final_plan/` | **推奨案どおりの通しの検証**（`recPlan`）と、`recA4` との比較（`COMPARE_recA4.md`） | **500000＋7919g（final と同じ）** | 7 方策 × 100（最適化型 30）、荒海 7 方策 × 50 | 夜ごとの集計（各 `*.json`）・`nightly.csv`・`SUMMARY.md`・比較と分析の表・`playtime_*.json` |
| `final/` | **最終検証**（推奨案の土台 `recA4` と 5 本案 `recB5`）と分析 | **500000＋7919g（設計に使っていない種）** | 7 方策 × 100（最適化型 30）、荒海 7 方策 × 50 | 夜ごとの集計（各 `*.json`）・`nightly.csv`・`SUMMARY.md`・分析の表（`analysis_*.md`・`a4b5.md`・`campaign_*.md`・`t_*.md`）・`playtime_*.json` |
| `exp_table1.md`・`rec_table.md`・`ui_measure.md` | 資料に載せた比較表 | | | すべて |

- 各条件の `*.json` は `{ rules, variant, hard, policy, n, seed0, seedStep, meta, agg }`。`agg.nights` が夜ごとの集計、`meta` が実行のコマンド・日時・コミット・使った U。
- `nightly.csv` は 1 行＝条件・方策・夜。主要な 28 指標（初回突破率・やり直し・難破・貨幣・購入・空きコマ・光・ゾロ目・ずらし・単調さなど）。
- 名前：`<ルールセット>[@較正][-変更案]_<normal|hard>_<方策>`。

## GitHub に入れていないもの

研究データが増え続けないように、次は `.gitignore`（このフォルダ専用）で追跡から外しています。どれもコマンドで作り直せます。

| 外したもの | 場所 | 作り直し方 |
|---|---|---|
| ゲームごとの記録（1 条件 100〜330 KB） | `data/<実験ID>/raw/*.games.json` | `run.js`・`batch.js` を同じ条件で実行 |
| 実験の条件ごとの詳しい集計（`econ`・`zoro`・`mono`・`rec`） | `data/<実験ID>/*.json`・`*.csv` | 同上（要約と `nightly.csv` は GitHub にある） |
| 条件ごとの 55 列の CSV（`baseline`・`final` も） | `data/<実験ID>/*.csv` | 同上（主要な列は `nightly.csv`） |
| 各条件の 1 ゲーム目のプレイログ | `data/<実験ID>/logs/` | `--log` をつけて実行 |
| バッチ・較正の実行記録 | `data/*.log` | — |
| 撮影の全画像（22 枚） | `proto/shots/` | `python proto/shoot.py` |
| ZIP | `*.zip` | — |

### 完全版のアーカイブ（ローカル保管）

整理前の研究フォルダをすべて収めた ZIP を、GitHub の外に保管しています。

- 場所：`C:\DevelopmentEnvironment\ONE_PROMPT_WORLDS_ARCHIVE\LUMEN_REEL_BEYOND_PHASE2B_RESEARCH_FULL.zip`（リポジトリと同じ階層の別フォルダ。GitHub には入れない）
- 大きさ：10,270,818 バイト（9.8 MB。展開すると 639 ファイル・37.2 MB）、SHA-256：`2821ab95f46dcd7bc7367a332f23e093258e9b076293896e7ae2c3f3ba1cfd8d`
- 中身：設計資料・研究用コード・最終検証の生データ（ゲームごとの記録）・各実験の詳しい結果・全プレイログ・グラフ・検証画像 22 枚。ZIP の中の `ARCHIVE_README.md` に、古い条件の結果と最終結果の区別と、全ファイルの一覧（SHA-256）があります。

推奨案どおりの通しの検証（`final_plan`、2026-12-02）で増えた生データは、**完全版とは別の ZIP** に保管しています（完全版は整理前の状態で、このデータは入っていない）。

- 場所：`C:\DevelopmentEnvironment\ONE_PROMPT_WORLDS_ARCHIVE\LUMEN_REEL_BEYOND_PHASE2B_RECPLAN_RAW.zip`
- 大きさ：598,898 バイト（0.6 MB。展開すると 70 ファイル・4.2 MB）、SHA-256：`6cb11f60b79492c80afdce263107304a9f875cb8efa642156b98a16b220e6e21`
- 中身：`data/final_plan/` のゲームごとの記録（`raw/`）・プレイログ（`logs/`）・55 列の CSV・実行記録と、要約・比較の表。ZIP の中の `ARCHIVE_README.md` に条件と使い方。

## 再現の手順

### 実行環境

- Node.js 18 以降（研究では v24.13.1、Windows 11）。外部のパッケージは使わない（`npm install` は要らない）。
- 作業フォルダは `beyond3/research/phase2b/`。`verify_compat.js` だけは本体の `beyond3/js/sim.js` を読む（変更はしない）。
- 画面の撮影だけ Python と Playwright（Edge）。
- 研究開始時のコミット：`94519d7adfa5aa9ebc4626a0b04b317bc2d05394`（`data/start_commit.txt`）。本体のハッシュ（`git ls-files -s beyond3 game4` から研究フォルダを除いたものの SHA-1）：`data/body_hash_start.txt`。

### 1. エンジンが現行のゲームと同じか

```powershell
node verify_compat.js 40
```

### 2. 最終検証を作り直す（8 並列で 1 時間弱）

保存されている `final` を上書きしないように、別の実験 ID に書き出して比べます。

```powershell
node batch.js jobs/final.json --tag final_repro
```

`jobs/final.json` は最終検証の全条件（`recA4`・`recB5`、7 方策 × 100・最適化型 30・荒海 7 方策 × 50、種 500000）。研究中は途中で止めて、残りを `final2.json`・`final3.json` で実行しました（同じ条件）。

1 条件だけ確かめるとき（約 3 分）：

```powershell
node run.js --rules recA4 --policies B --n 100 --seed0 500000 --tag final_repro
```

`data/final_repro/recA4_normal_B.json` の `agg` は `data/final/recA4_normal_B.json` の `agg` と一致します（乱数は種から決まり、ゲームごとに独立）。

### 3. 他の実験を作り直す

各実験の `SUMMARY.md` の「再生成のコマンド」か、`jobs/*.json`（[data/INDEX.md](data/INDEX.md) の「実行の設定」）を実行します。研究中に作った結果は、2026-12-02 に全 253 条件の 1 ゲーム目を今のコードで計算し直し、すべて一致することを確かめました。

### 4. 要約・表・グラフを作り直す

```powershell
node summarize.js --all
```

```powershell
node analyze_final.js --tag final --rules recA4 > data/final/analysis_recA4_normal.md
```

```powershell
node campaign_table.js --rules recA4 --tag final > data/final/campaign_recA4.md
```

```powershell
node a4b5.js > data/final/a4b5.md
```

```powershell
node playtime.js --tag final --rules recA4 --md
```

```powershell
node charts.js
```

```powershell
node export_params.js
```

- `analyze_final.js` だけはゲームごとの記録（`data/final/raw/`）を使うので、先に 2 で最終検証を作り直す（GitHub には入っていない）。
- `charts.js` は、条件ごとの JSON がない実験（`econ`・`zoro`・`mono`）では `nightly.csv`（小数 6 桁）から描くので、GitHub の中身だけで同じグラフができます。ただし `econ_surplus.svg` は、マウスを重ねたときに出る数値が 3 か所で小数第 1 位が 0.1 違います（ちょうど .x5 の値の丸めの違い。点と線の位置は同じ）。元の JSON（完全版の ZIP）から描くと完全に同じになります。
- 2026-12-02 に、GitHub に入れる中身だけを別の場所へ取り出して、上のコマンド（`analyze_final.js` を除く）で要約・表・グラフ・設定値が同じに作り直せること、`verify_compat.js` の一致、最終検証の 1 条件（`recA4`・B・100 ゲーム）と `econ` の 1 条件が保存した結果と同じになることを確かめました。

### 集計の方法

- ゲーム g の種は `seed0 + 7919 × g`。ゲームは互いに独立。
- 夜ごとの値は、その夜に着いたゲームの平均（`reached` がその数）。
  - 初回突破率（`firstTry`）：その夜に初めて挑んで 1 回で越えたゲームの割合。
  - 難破・手番・貨幣・購入（公式の成績）：成功した挑戦だけで数える。失敗した挑戦は `wrecksFailed` などに分けて数える。
  - 光（`adjMed`・`adjP10`・`adjP90`・`adjMax`）：成功した挑戦の全手番の、ずらし・固定のあとの光（三海路の合計）の分位点。
  - ゾロ目の割合（`zoroRate`）・2 列以上（`z2`）：成功した挑戦の全手番のうち、ゾロ目が成立した手番の割合。
- 「構築型の平均」は A・B・C・D・混成の 5 方策の平均。最適化型（乱数の先読みを使う）は上限の目安で、設計の判断には使っていない。
- 定義の詳細は [BALANCE_SIMULATION.md](BALANCE_SIMULATION.md) 3 章。

### 最終結果を生成した条件

最終検証は 3 つ。**推奨案どおりの設定は `recPlan`（`data/final_plan/`）** です。`recA4` はその土台（部品と第 4・8 夜だけが違う）、`recB5` は 5 本案。

| 項目 | **推奨案どおり（`recPlan`）** | 推奨案の土台（`recA4`） | 5 本案（`recB5`） |
|---|---|---|---|
| ルールセット | `RS.recA4` ＋ 変更案 `colOnly+col15+ease48`（設定値は `params/recPlan.json`） | `rulesets.js` の `RS.recA4` | `RS.recB5`（第 13 夜に 5 本目、部品 6 つ入り） |
| U（夜ごとの光の単位） | `data/calib/recA4.json`、ただし第 4 夜 13・第 8 夜 40 | `data/calib/recA4.json`（第 4 夜 16・第 8 夜 50） | `data/calib/recB5.json` |
| 新部品 | **集光器だけ**（第 9 夜のあとの工房から、集めて 1.5 倍）。蓄光石なし | 集光器（集めるだけ＝1 倍）と蓄光石（第 11 夜のあと） | `recA4` と同じ |
| 種・試行数 | 500000＋7919g。単純・基本・A・B・C・D・混成は各 100、最適化型 30。荒海は最適化型を除く 7 方策 × 50 | 同じ | 同じ |
| 実行の設定 | `jobs/next_recplan.json`（`--parallel 15`） | `jobs/final3.json`（単純型は `jobs/final.json` で終わっていた分） | `jobs/final2.json` |
| 結果 | `data/final_plan/`（`SUMMARY.md`・`COMPARE_recA4.md`・`analysis_recPlan_*.md`・`campaign_recPlan.md`） | `data/final/`（`SUMMARY.md`・`analysis_recA4_*.md`） | `data/final/`（`analysis_recB5_*.md`・`a4b5.md`） |

**recA4 と recPlan の違い**：研究中の最終検証（`recA4`）は、工房に「集めるだけ」の集光器と蓄光石が並び、第 4・8 夜が較正値のままでした。推奨どおりの組み合わせを、同じ種・同じ試行数で通しで確かめたのが `recPlan` です（比較は `data/final_plan/COMPARE_recA4.md`、要点は `BALANCE_SIMULATION.md` 13.5）。

recPlan を作り直すとき：

```powershell
node batch.js jobs/next_recplan.json --tag final_plan_repro --parallel 15
```

```powershell
node compare_plan.js --a final:recA4 --b final_plan:recA4-colOnly+col15+ease48 --la recA4 --lb recPlan > data/final_plan/COMPARE_recA4.md
```

比較表のうち「集光器を最後まで持っていたゲーム」の列だけはゲームごとの記録（`data/final_plan/raw/`、GitHub には入れていない。別の ZIP にある）を使う。ないときは「（ゲームごとの記録なし）」と出る。

## 今後の実験の進め方（上書きしない・増やしすぎない）

1. 実験 ID を決める（例：`2027-01_wick8`）。`experiments.json` に 1 件足す（内容・区分・種・試行数）。
2. `jobs/<実験ID>.json` を書く（`"tag": "<実験ID>"`）。ルールの変更は `rulesets.js` の変更案（`RS.VARIANTS`）として足し、既存の変更案とルールセットは変えない。
3. `node batch.js jobs/<実験ID>.json` を実行する。結果は `data/<実験ID>/` に書かれ、**同じ名前の結果があると止まる**（上書きするときだけ `--force`）。
4. `node summarize.js --tag <実験ID>` で `SUMMARY.md` と `nightly.csv` を作る。GitHub に入るのはこの 2 つだけ（条件ごとの JSON・ゲームごとの記録・ログは `.gitignore` で外れる）。基準にする実験だけ、`.gitignore` に例外を足して条件ごとの JSON も入れる。
5. 較正は `node calibrate.js --rules <ルールセット> --id <新しい名前>`。既存の `data/calib/*.json` は上書きしない（`--force` が要る。途中で別の較正が同じファイルを書いたときは、別の名前で保存して知らせる）。
6. 設計を変えたら [BALANCE_SIMULATION.md](BALANCE_SIMULATION.md) 14 章に 1 行足す（変更・問題・狙い・結果・副作用）。

## 乱数と種（研究用シミュレーター固有の条件）

- 現行のゲームは一本の乱数（`S.rs`）を、舟の配置・回転・品ぞろえ・カモメで順に使います。
  そのため、購入や救助の違いで、その後の出目や舟の配置まで変わってしまいます。
- 研究用エンジンは `R.compat=false` のとき、乱数を **用途ごと・夜ごと・挑戦ごとに独立** させます。
  - 舟の海路（lane）・回転（spin）・カモメ（gull）：`hash(種, 夜, 挑戦回数, 用途)` から夜のはじめに作り直す
  - 工房の品ぞろえ（shop）：夜明けの工房は `hash(種, 夜, 1000)`、再挑戦の工房は `hash(種, 夜, 1100+回数)`、積み荷は `hash(種, 夜, 1500+…)`
  - これで、同じ種なら方策が違っても「第 n 夜の初回の舟の配置」は同じになり、方策の差だけを比べられます。
  - 回転の乱数は夜の中では消費順に依存します（固定したリールは乱数を使わない＝現行と同じ）。
- `R.compat=true` にすると `sim.js` と同じ一本の乱数を同じ順で使い、`verify_compat.js` で完全一致を確かめています（40 ゲーム・26,730 回の比較）。
- 種：ゲーム g の種は `seed0 + 7919 × g`。設計の調整は `seed0 = 1000`、最終案の再検証は **別の種** `seed0 = 500000` で行いました。
- ボットの判断に使う乱数（組み替えの候補の選び方など）は、ゲームの乱数とは別（`seed × 13 + 5 + 方策番号 × 101`）。

## 代表的なプレイログ（`logs/`）

手番ごとの固定・ずらし・光・救助と、工房の操作が書かれています。

| ログ | 内容 |
|---|---|
| `final_recA4_normal_basic_seed500000.txt` | 推奨案 4 本・基本型。**失敗と再挑戦** を含んで完走 |
| `final_recA4_normal_simple_seed500000.txt` | 推奨案 4 本・単純型（ずらしを使わない）。**行き詰まり**（ゲームオーバー） |
| `final_recA4_normal_B_seed500000.txt` | 推奨案 4 本・B 光路制御。再挑戦なしで完走 |
| `final_recA4_normal_C_seed500000.txt` | 推奨案 4 本・C ゾロ目特化。ゾロ目で大きな光 |
| `final_recB5_normal_C_seed500000.txt` | 5 本案・C ゾロ目特化（5 本目のリール） |
| `baseline_current5_normal_A_seed1000.txt` | 現行 5 夜・A 光量増幅 |

ほかの方策・条件のログは完全版の ZIP にあり、`--log` をつけて実行すると `data/<実験ID>/logs/` に作られます。

## 画面試作（`proto/`）

- `reel5.html`・`proto.js`：5 本リールの配置を、現行の配置計算と調整案で描き比べる独立した試作（ゲーム本体は読み込まない）。
- `screenshots/`：代表的な撮影 7 枚（360×740 の 4 本・5 本・5 本調整案・工房 5 本、375×667 と 390×844 の 5 本調整案、PC 1280×720 の工房 5 本）。実寸は `measure.json` と `data/ui_measure.md`。
- 全 22 枚（4 機種 × 盤面・工房、PC）は `python proto/shoot.py` で `proto/shots/` に作り直せます（完全版の ZIP にも入っています）。
