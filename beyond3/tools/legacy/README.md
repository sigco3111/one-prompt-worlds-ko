# tools/legacy：v0.1・v0.2（5 夜版）のための検証道具

ここの 3 つは、Phase 1・Phase 2A（5 夜版）の決まりを確かめるために作った道具です。
Phase 3（全 20 夜）で `js/sim.js` と `js/flow.js` を作り直したため、いまの版では動かしても意味のある結果になりません。
記録として残しています。

| ファイル | 何を確かめたか |
|---|---|
| `regress.js` | 原版 game4 と Beyond の進行（Phase 1 の決まり／`--2a` で Phase 2A の決まり）が、同じ種・同じ入力で一致するか |
| `headless.js` | 原版 game4 のページを node の上で動かす土台（`regress.js` が使う） |
| `balance.js` | 入れ替えの無料化（Phase 2A）が遊びにどう影響するか |

## 当時の結果を再現するには

5 夜版の最後の姿には、タグ `beyond3-v0.2-phase2a`（コミット `94519d7`）が付いています。
そのタグを別の作業フォルダに取り出し、そこで当時の場所（`beyond3/tools/`）から動かしてください。

```
git worktree add ../lrb-v02 beyond3-v0.2-phase2a
cd ../lrb-v02
node beyond3/tools/regress.js 40 1
node beyond3/tools/regress.js 40 1 --2a
```

いまの版の検証は、`tools/` の `campaign_test.js`・`engine_match.js`・`flow_match.js`・`workshop_test.js`・`migrate_test.py`・`playthrough.py` で行います（`beyond3/VERIFICATION.md` を参照）。
