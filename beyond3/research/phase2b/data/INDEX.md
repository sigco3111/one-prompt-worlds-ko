# 実験の一覧（data/）

> `node summarize.js --all` が `experiments.json` から作る一覧です。新しい実験は `experiments.json` に 1 件足し、`--tag` にその ID を使う。

| 実験 ID | 内容 | 区分 | 種 | ゲーム数 | 実行の設定 | 要約 |
|---|---|---|---|---|---|---|
| `baseline` | 現行 5 夜（Phase 2A の決まり）の基準値 | 基準値 | 1000＋7919g | 8 方策 × 50（通常・荒海） | `node run.js --rules current5 --n 50 --tag baseline`（荒海は `--hard` を足す） | [SUMMARY.md](baseline/SUMMARY.md) |
| `econ` | 経済の比較（初案の夜） | 設計の途中（推奨案の数値ではない） | 1000＋7919g | 6 方策 × 24 | コマンドを直接実行（SUMMARY.md の「再生成のコマンド」） | [SUMMARY.md](econ/SUMMARY.md) |
| `zoro` | ゾロ目・ゼンマイの決まりの比較（初案の夜） | 設計の途中（推奨案の数値ではない） | 1000＋7919g | 6 方策 × 24 | `jobs/zoro1.json` | [SUMMARY.md](zoro/SUMMARY.md) |
| `mono` | 同じ部品の偏りへの対策の比較（初案の夜） | 設計の途中（推奨案の数値ではない） | 1000＋7919g | 6 方策 × 24 | `jobs/mono1.json`・`jobs/mono2.json` | [SUMMARY.md](mono/SUMMARY.md) |
| `rec` | 推奨の経済での比較（新部品・ゾロ目・ゼンマイ・5 本目・荒海） | 設計の途中（推奨の経済） | 1000＋7919g | 4〜6 方策 × 20 | `jobs/rec2.json`・`jobs/parts2.json`・`jobs/final3.json` の rec の行 | [SUMMARY.md](rec/SUMMARY.md) |
| `final` | 最終検証（推奨案 4 本・5 本案） | 最終（推奨案の根拠） | 500000＋7919g（設計に使っていない種） | 7 方策 × 100（最適化型 30）、荒海 7 方策 × 50 | `jobs/final3.json`（recA4）・`jobs/final2.json`（recB5）。recA4 の単純型は `jobs/final.json` で終わっていた分 | [SUMMARY.md](final/SUMMARY.md) |
| `final_plan` | 推奨案どおりの通しの検証（recPlan：集光器だけ・1.5 倍、第 4・8 夜の調整） | 最終（推奨案の通しの検証） | 500000＋7919g（final と同じ） | 7 方策 × 100（最適化型 30）、荒海 7 方策 × 50 | `jobs/next_recplan.json`（`--parallel 15` で実行） | [SUMMARY.md](final_plan/SUMMARY.md) |
