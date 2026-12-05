# LUMEN REEL Beyond ― Phase 3F-1 研究：光学部品の個性と構築戦略の多様化

全 20 夜の骨格（v0.3）はそのままに、**鏡の回転**と**集光器の倍率**を中心に、部品ごとの個性と構築の幅を調べた研究の一式です。

- **ゲーム本体は変更していません**（`beyond3/` の `research/` 以外・`game4/` は作業開始時と同じ。確認方法は「本体が変わっていないことの確認」）。
- 結論から読むなら [DECISION_SUMMARY.md](DECISION_SUMMARY.md)。

## 追記（2026-12-05）：Phase 3F-2 で実装しました

- 承認された仕様（変更案 `rotF+col20`・U1〜U6）を、ゲーム本体 **v0.4** に実装しました。コミットは段階 1 `134aa3c`、段階 2 `95fef81`、段階 3 `9bdb616`。
- ゲーム本体の計算と進行は、この研究用エンジン（`engine3f.js`・`runner3f.js`・`bots3f.js`、変更案 `rotF+col20`）と突き合わせて一致を確かめました。結果は [../../VERIFICATION.md](../../VERIFICATION.md) の「Phase 3F-2」の節にあります。
- 研究用のコードと、この一式の数字（シミュレーションの結果）は書き換えていません。下の「状態（2026-12-04）」と本文は、承認の時点の記録として残しています（「ゲーム本体は変更していません」は Phase 3F-1 の時点のことです）。
- 人のプレイによる評価（操作の楽しさ・難しさ、回転の値段と集光器の倍率の再調整）は、**まだ行っていません**。

## 状態（2026-12-04）

| 項目 | 状態 |
|---|---|
| Phase 3F-1（研究・シミュレーション） | **完了** |
| 研究の推奨案 | **制作者が、Phase 3F-2 の実装仕様として承認**（2026-12-04） |
| Phase 3F-2（ゲーム本体への実装） | **未着手**。次回の実装指示を待つ |
| 人のプレイによる評価（操作の楽しさ・難しさ） | **未実施**。承認は実装仕様の承認で、面白さの検証が済んだという意味ではない |

承認された仕様（詳しくは ⑥文書 A〜C 章）：

- **鏡の回転**：採用。その照射のみ。1 個めは無料、2 個め以降はゼンマイ 1 個。直接タップを基本とする。ゾロ目は回転の前の刻印の向きで判定。設定値 `RULES.rot = { cost: 1, free: 1 }`。
- **集光器**：×1.5 から ×2 へ。設定値 `RULES.colMul = 2`。×3 は今回は不採用（将来の比較候補）。
- **UI の改善**：Dots が見つけた 6 件（U1〜U6）の修正を採用。
- ほか（全 20 夜・5 章、最大 4 本リール、同種部品 4 個制限、レンズ・プリズム・炎・種火の性能、リール圧縮、価格、ゾロ目の倍率、船の必要光量、通常・荒海）は維持。実績・図鑑・称号は Phase 4 へ延期。
- 回転の値段と集光器の倍率は、人のプレイ評価のあとで再調整する可能性があるので、設定値で変えられる構造にする。

### 次回の実装（Phase 3F-2）を始めるときに読む資料

| 順 | 資料 | 読む所 |
|---|---|---|
| 1 | ⑥ [DECISION_SUMMARY.md](DECISION_SUMMARY.md) | A〜E 章：制作者の決定、承認された仕様、採用しない案、未検証事項、実装の段階 |
| 2 | ⑤ [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md) | 全体。0 章（状態）、2 章（ルールの正確な定義）、3 章（段階）、4 章（対象のソース）、5 章（回帰テスト。U1 の検査・回転の検査）、11 章（作業の順） |
| 3 | ④ [UI_AND_INTERACTION_DESIGN.md](UI_AND_INTERACTION_DESIGN.md) | 1〜7 節（回転の操作・表示・細部の規則・演出）、9 節（U1〜U6 の原因と直し方） |
| 4 | `engine3f.js`・`selftest.js`・`proto/optics.js`・`proto/optics_test.js` | 本体の計算との突き合わせ（変更案 `rotF+col20`） |
| 必要なとき | ②③①文書、`proto/mirror_rotation.html` | 根拠の数字、構築の見本、研究の本文、操作の試作 |

段階は 0（変更前の回帰テスト）→ 1（UI）→ 2（集光器 2 倍）→ 3（鏡の回転）。コミットは段階ごとに分けます。各段階を一貫して進めるか、個別に進めるかは、次回の実装指示で決まります。

## 文書

| # | 文書 | 内容 |
|---|---|---|
| ⑥ | [DECISION_SUMMARY.md](DECISION_SUMMARY.md) | **制作者の決定と承認された仕様**（A〜F 章）。研究時点の要約（九つの問いへの答えと、推奨した 1 案） |
| ① | [OPTICAL_COMPONENT_RESEARCH.md](OPTICAL_COMPONENT_RESEARCH.md) | 研究の本文。鏡の回転・集光器・ほかの部品・シミュレーターの拡張と限界。11 章に制作者の決定の追記 |
| ② | [BALANCE_COMPARISON.md](BALANCE_COMPARISON.md) | 実験 1〜6 の結果（現行・回転だけ・集光器だけ・両方・レンズ特化との比較・最終検証）。研究時点のまま |
| ③ | [BUILD_ARCHETYPES.md](BUILD_ARCHETYPES.md) | 構築戦略ごとの具体的なリール構成・操作・得意な船・苦手な船、光学回路の見本 |
| ④ | [UI_AND_INTERACTION_DESIGN.md](UI_AND_INTERACTION_DESIGN.md) | 承認された回転の操作と表示、細部の規則、Dots が見つけた UI の課題 |
| ⑤ | [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md) | **次回の実装で使う改修計画**（承認された仕様・対象ソース・順序・回帰テスト・試遊項目） |

文書の中では、**研究結果**（ボットによるシミュレーション）・**設計者の推奨**・**制作者の決定**（日付つき）・**未検証事項**を分けて書いています。研究時点の数字と記録は、承認に合わせて書きかえていません。

## 研究コード

Phase 2B のエンジンとボット（`../phase2b/engine.js`・`bots.js`・`runner.js`・`rulesets.js`）を**読み込んで拡張**しています。Phase 2B のファイルは 1 行も変えていません（このフォルダのコードが、読み込んだあとに関数を差し替えます）。

| ファイル | 役割 |
|---|---|
| `engine3f.js` | 光の計算と照射に、鏡の回転（`flips`）と鏡のゾロ目の数え方（`R.mzoro`）を足す。探索用の速い計算 `E.fast` |
| `rules3f.js` | 変更案（`rotF`・`rot1`・`rot2`・`rot0`・`rotP`・`mzAny`・`mzEff`・`mMerge`・`col20`・`col25`・`col30`・`colP12`・`colP16`）と、ボットの癖を切り分けるための設定（`botNC`・`botStrict`）。基準は Phase 2B の `recPlan`（＝現行 v0.3） |
| `bots3f.js` | 方策。Phase 2B の方策に、圧縮を使う型・鏡を軸にする型・集光器を軸にする型・適応型と、操作のしかた（全探索・現実的・危ないときだけ）を足す |
| `runner3f.js` | 通しプレイと集計。回転・集光器の働きを手番ごとに記録する |
| `run3f.js`・`batch3f.js` | 1 条件の実行と、設定ファイル（`jobs/*.json`）による並列実行 |
| `summarize3f.js`・`compare3f.js`・`focus3f.js` | 集計表（`data/<実験ID>/SUMMARY.md`。`--merge` で複数の実験を 1 枚に）、変更案どうしの比較表（`data/COMPARE_*.md`。同じ種どうしの差と標準誤差つき）、重点の夜ごとの表（`data/FOCUS_*.md`） |
| `builds.js`・`nighttest.js`・`nt_summary.js` | 構築を固定して、夜ごとに変更案を比べる試験（同じ構築・同じ種）と、そのまとめ（`data/NIGHTTEST_SUMMARY.md`） |
| `circuits.js` | 代表的な光学回路の比較表（`data/circuits/CIRCUITS.md`）と光路の図（`charts/circuit_*.svg`） |
| `charts3f.js` | 代表的なグラフ（`charts/final_*.svg`・`rot_cost_*.svg`・`col_multiplier_*.svg`）。折れ線の描き方は Phase 2B の `svgchart.js` を読みこんで使う |
| `selftest.js`・`verify3f.js` | 拡張したエンジンが現行と同じ結果になることの確認 |
| `proto/` | 鏡の回転の操作を触って確かめる、独立の試作ページ（本体とは別） |

### 方策（ボット）

| 記号 | 名前 | 構築 | 操作 |
|---|---|---|---|
| `basic` `A` `B` `C` `D` `mixed` | Phase 2B の方策（基本・光量増幅・光路制御・ゾロ目特化・種火成長・混成） | Phase 2B のまま（圧縮はほとんどしない） | Phase 2B のまま（回転がある条件では回転も探す） |
| `H` | 人間型：レンズ特化＋圧縮 4 | レンズを優先。第 14 夜から 4 コマだけ圧縮（制作者の記録に合わせた） | 現実的 |
| `Hc` | 人間型（危ないときだけ操作） | H と同じ | 危ないときだけ |
| `Dt` | Dots 型：光路制御＋圧縮 8 | 三海路へ行き渡らせる。8 コマ圧縮 | 現実的 |
| `M` `Mh` `Mc` | 鏡を軸にする型 | 鏡を 8 個以上持ち続ける | 全探索・現実的・危ないときだけ |
| `Mn` `Mhn` | 鏡を軸にする型（集光器は足さない） | M と同じ。集光器を買わない・積み荷でも選ばない（切り分け用） | 全探索・現実的 |
| `K` `Kh` | 集光器を軸にする型 | 集光器を 6 個まで優先して持つ | 全探索・現実的 |
| `X` `Xh` | 適応型 | 好みなし。次の夜の船の並びに合わせて選ぶ。8 コマ圧縮 | 全探索・現実的 |
| `Xo` `Ho` | 圧縮の上限なし（参考） | 最短 5 コマまで圧縮する | 全探索 |

操作のしかた：

- **全探索**（研究用）：窓に見えている情報だけを使い、各リール −2〜+2 のずらしと 2 個までの回転をすべて試す。次の出目は知らない。
- **現実的**：何もしない／1 本を 1〜2 コマ／2 本を 1 コマずつ／鏡を 1〜2 個回す／1 本ずらして鏡 1 個、の中から選ぶ。
- **危ないときだけ**：次の手番で難破する船がいるときだけ、1 本を 1 コマずらすか、鏡を 1 個回す。

どの方策も、画面に出ている情報（窓・船・次の夜の予告）だけを使います。ただし人間よりずっと正確で、疲れません。**ボットの成績は人間の成績の予測ではありません**（①文書 6 章）。

## 実験と ID

| ID | 内容 | 設定 | 種 |
|---|---|---|---|
| `exp1_base` | 実験 1：現行 v0.3 の基準値（全方策） | `jobs/exp1_base.json` | 1000＋7919g、各 24 |
| `exp2_mirror` | 実験 2：鏡の回転だけ（値段 1・2・0、ゾロ目の数え方、持続） | `jobs/exp2_mirror.json` | 同上 |
| `exp2b_botnc`・`exp2c_strict` | 実験 2 の切り分け：ボットの買い物の評価で回転を数えない／回転を「導ける船が増えるときだけ」使う | `jobs/exp2b_botnc.json`・`jobs/exp2c_strict.json` | 同上 |
| `exp2d_free` | 実験 2 の追加：回転の値段を「1 手番に 1 個めは無料、2 個めからゼンマイ 1」（`rotF`）にする。通常と荒海 | `jobs/exp2d_free.json` | 同上 |
| `exp3_col` | 実験 3：集光器の倍率だけ（2・2.5・3） | `jobs/exp3_col.json` | 同上 |
| `exp3b_colprice` | 実験 3 の補足：3 倍のまま値段を 12・16 にする | `jobs/exp3b_colprice.json` | 同上 |
| `exp4_both` | 実験 4：回転と集光器の両方 | `jobs/exp4_both.json` | 同上 |
| `exp_hard` | 荒海での比較（現行・回転だけ・集光器だけ・両方） | `jobs/exp_hard.json` | 同上 |
| `nt_early4`・`nt_early6`・`nt_mid`・`nt_mid2`・`nt_len`・`nt_late_plain`・`nt_late_col`・`nt_late_mir`・`nt_late_mix`・`nt_late_mix2`・`nt_noarr_c5`・`nt_noarr_c6`・`nt_free_early`・`nt_free_mid`・`nt_free_late`・`nt_free_mix` | 構築を固定した夜の試験（序盤・中盤・リールの長さ・終盤。`noarr` と `free` は並びを同じにした比較。`free` は `rotF` を含む） | 下の手順 | 1000＋7919g、各 100 |
| `final_base`・`final_free`・`final_freerot`・`final_col` | **実験 6：最終検証**。現行／**推奨案（回転は 1 個めが無料 ＋ 集光器 2 倍。`rotF+col20`）**／回転だけ（`rotF`）／集光器 2 倍だけ。通常 60 ゲーム・荒海 50 ゲーム | `jobs/final.json`・`jobs/final_free.json`・`jobs/final_mn.json` | **700000**＋7919g（調整に使っていない種） |
| `final`・`final_rot`・`final_strict`・`final_alt` | 実験 6 の比較：制作者の基本案（回転は毎回ゼンマイ 1 ＋ 集光器 2 倍。`rot1+col20`）／その回転だけ（`rot1`）／回転を控えめに使うボット／参考（`rot1` ＋ 集光器 3 倍） | `jobs/final.json` | 同上 |
| `circuits` | 光学回路の見本 | `node circuits.js` | — |

実験 5（レンズ特化との比較）は、実験 1〜4 と最終検証の結果を方策どうしで並べたもの（`data/COMPARE_*.md`、②文書 4〜6 章）と、構築を固定した夜の試験（③文書）です。

## 再現の手順

Node.js（v24 で確認）だけで動きます。作業フォルダはこのフォルダ。

```
node selftest.js                       # 拡張したエンジンの確認（現行と同じ計算・回転の規則）
node verify3f.js                       # Phase 2B の通しプレイ（recPlan）と一致することの確認（6 方策 × 4 ゲーム）
node ../../tools/engine_match.js 3     # ゲーム本体（js/sim.js）と研究用エンジンの一致（Phase 2B からある確認）
node batch3f.js jobs/exp1_base.json    # 実験 1（以下、jobs/ の設定ごとに同じ）
node summarize3f.js --tags exp2_mirror --base exp1_base
node compare3f.js --tags exp1_base,exp2_mirror,exp2b_botnc,exp2c_strict,exp2d_free,exp3_col,exp3b_colprice,exp4_both --out COMPARE_normal
node compare3f.js --tags exp_hard,exp2d_free --hard --out COMPARE_hard
node batch3f.js jobs/final.json        # 実験 6（最終検証。1 時間半ほど）
node batch3f.js jobs/final_free.json   # 実験 6 の続き（推奨案 rotF+col20 と rotF だけ）
node batch3f.js jobs/final_mn.json     # 実験 6 の切り分け（鏡を軸・集光器は足さない）
node compare3f.js --tags final_base,final_free,final_freerot,final_col,final,final_rot,final_strict,final_alt --out COMPARE_final
node compare3f.js --tags final_base,final_free,final_freerot,final,final_alt --hard --out COMPARE_final_hard
node focus3f.js --tags final_base,final_free,final_freerot,final_col,final,final_alt --policies basic,Hc,H,Dt,M,Mh,Mhn,K,X --out FOCUS_final
node focus3f.js --tags final_base,final_free,final_freerot,final,final_alt --hard --policies basic,Hc,H,Dt,M,Mh,Mhn,K,X --out FOCUS_final_hard
node summarize3f.js --tags final_base,final_free,final_freerot,final_col,final,final_rot,final_strict,final_alt --merge SUMMARY_final   # 条件ごとの詳しい表（data/SUMMARY_final.md）
node nighttest.js --set late --builds C5,C8 --nights 14,15,16,18,20 --variants base,rot1,rot2 --ops opH,opS,opC --n 100 --tag nt_late_mir
node nt_summary.js                     # 夜の試験のまとめ（data/NIGHTTEST_SUMMARY.md）
node circuits.js
node charts3f.js                       # 代表的なグラフ（charts/）
node proto/optics_test.js              # 試作ページの光の計算が研究用エンジンと同じことの確認
```

- 同じ ID のフォルダに結果があると、上書きせずに止まります（`--force` で上書き）。
- 1 条件 24 ゲームは、16 スレッドの PC で 1.5〜5 分（15 条件を並べて走らせる）。実験 1〜4 と荒海で合わせて 1 時間半ほど、最終検証（3 つの設定の合計 133 条件）でさらに 2 時間半ほど。

## データの扱い

Phase 2B と同じ方針です。

- **リポジトリに入れるもの**：文書、研究コード、設定（`jobs/`）、種、各実験の集計表（`data/<ID>/SUMMARY.md`、`data/SUMMARY_final.md`、`data/COMPARE_*.md`、`data/FOCUS_*.md`、`data/NIGHTTEST_SUMMARY.md`、夜の試験の表）、最終検証の条件ごとの集計（`data/final*/`）、光学回路の見本（`data/circuits/`）、光路の図と代表的なグラフ（`charts/`）、試作ページ。
- **リポジトリに入れないもの**（`.gitignore`）：ゲームごとの記録（`data/*/raw/`）、プレイログ（`data/*/logs/`）、条件ごとの詳しい集計 JSON、実行記録。
- **完全版のアーカイブ**：上の「入れないもの」を含む `data/` 全体を、リポジトリの外の `C:\DevelopmentEnvironment\ONE_PROMPT_WORLDS_ARCHIVE\LUMEN_REEL_BEYOND_PHASE3F_RAW.zip` に保管しています（1,065 ファイル、展開すると約 105 MB、ZIP は約 17 MB）。

## 本体が変わっていないことの確認

- 作業開始時のコミット：`data/start_commit.txt`（`970cb25`）。
- 作業開始時の本体のハッシュ：`data/body_hash_start.txt`。`beyond3/` で次を実行した値です（`research/` を除いた `beyond3/` と `game4/` の、Git が追跡する全ファイルの内容から作る）。

```
git ls-files -s -- . ':!research' ../game4 | git hash-object --stdin
```

- 研究の終了時に同じ値になること、`git status` に出る変更が `beyond3/research/phase3f/` だけであることを確かめています（①文書 9 章）。

## 読めなかった資料

- Dots の原資料（`LUMEN_REEL_BEYOND_PHASE3_PLAYTEST.md`・`_ANALYSIS.md`・`_EVIDENCE.zip`・ログ）は、作業環境にありませんでした。依頼文に書かれた要約だけを使っています。**原資料は確認していません**。
- 制作者の検証ログは、第 13 夜までの 3 本（`lumen-reel-beyond-log-20261202-*.json`）を読みました。第 14 夜以降の記録はありません。
