// 代表的なグラフ（charts/*.svg）を、集計データ（data/<実験ID>/*.json）から作る
//   node charts3f.js
// どのグラフも、同じ値を Markdown の表としても資料に載せている（色だけに頼らないため）。
// 折れ線の描き方は Phase 2B の svgchart.js をそのまま使う（読みこむだけ。Phase 2B のファイルは変えない）。
'use strict';
const fs = require('fs'), path = require('path');
const { lineChart } = require('../phase2b/svgchart.js');
const D = path.join(__dirname, 'data'), OUT = path.join(__dirname, 'charts');
fs.mkdirSync(OUT, { recursive: true });
const load = (tag, variant, hard, pol) => {
  const f = path.join(D, tag, `v03${variant ? '-' + variant : ''}_${hard ? 'hard' : 'normal'}_${pol}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
};
const made = [];
const save = (name, svg) => { fs.writeFileSync(path.join(OUT, name + '.svg'), svg); made.push(name); };
const nightsX = Array.from({ length: 20 }, (_, i) => String(i + 1));
const CH = [{ from: 0, to: 3, label: '第1章', k: 0 }, { from: 4, to: 7, label: '第2章', k: 1 }, { from: 8, to: 11, label: '第3章', k: 0 }, { from: 12, to: 15, label: '第4章', k: 1 }, { from: 16, to: 19, label: '第5章', k: 0 }];
const NAME = { basic: '基本', Hc: 'レンズ寄り（少操作）', H: 'レンズ寄り', Dt: 'Dots 型', M: '鏡を軸', Mh: '鏡を軸（現実的）', Mc: '鏡を軸（少操作）', K: '集光器を軸', Kh: '集光器を軸（現実的）', X: '好みなし', Xh: '好みなし（現実的）', A: '光量増幅', B: '光路制御', mixed: '混成' };

// ---------- 1. 最終の検証：夜ごとの初回突破率（現行 と 推奨案） ----------
function firstTry(name, hard, pols, title, sub) {
  const series = [];
  pols.forEach((p, i) => {
    const a = load('final_base', '', hard, p), b = load('final_free', 'rotF+col20', hard, p);
    if (!a || !b) return;
    const val = d => d.agg.nights.map(r => (r.reached ? Math.round(r.firstTry * 100) : null));
    series.push({ name: NAME[p] + '：現行', slot: i, values: val(a), dash: true });
    series.push({ name: NAME[p] + '：推奨案', slot: i, values: val(b) });
  });
  if (series.length) save(name, lineChart({ title: title, sub: sub, x: nightsX, series: series, yMin: 0, yMax: 100, yLabel: '初回突破率（％）', bands: CH }));
}
firstTry('final_firsttry_normal', false, ['basic', 'Hc', 'Mh'], '最終の検証（通常）：夜ごとの初回突破率', '点線＝現行 v0.3、実線＝推奨案（鏡の回転は 1 個めが無料 ＋ 集光器 2 倍）。調整に使っていない種で 60 ゲーム');
firstTry('final_firsttry_hard', true, ['Hc', 'Mh', 'H'], '最終の検証（荒海）：夜ごとの初回突破率', '点線＝現行 v0.3、実線＝推奨案（鏡の回転は 1 個めが無料 ＋ 集光器 2 倍）。調整に使っていない種で 50 ゲーム');

// ---------- 2. 集光器の倍率：やり直しと、最後の夜の所持数 ----------
{
  const X = ['1.5 倍（現行）', '2 倍', '2.5 倍', '3 倍'], V = [['exp1_base', ''], ['exp3_col', 'col20'], ['exp3_col', 'col25'], ['exp3_col', 'col30']];
  const pols = ['basic', 'Hc', 'H', 'K', 'X'];
  const mk = f => pols.map((p, i) => ({ name: NAME[p], slot: i, values: V.map(([t, v]) => { const d = load(t, v, false, p); return d ? f(d) : null; }) })).filter(s => s.values.some(v => v != null));
  const a = mk(d => d.agg.totals.retries), b = mk(d => d.agg.totals3f.finalCols);
  if (a.length) save('col_multiplier_retries', lineChart({ title: '集光器の倍率と、やり直しの回数（通常）', sub: '1 ゲーム 20 夜の合計の平均。同じ種 24 ゲーム', x: X, series: a, yMin: 0, yLabel: 'やり直し（回）' }));
  if (b.length) save('col_multiplier_owned', lineChart({ title: '集光器の倍率と、最後の構築に残る集光器の数（通常）', sub: '第 20 夜を越えたときの所持数の平均。同じ種 24 ゲーム', x: X, series: b, yMin: 0, yLabel: '集光器（個）' }));
}

// ---------- 3. 回転の費用：鏡を軸にした構築のやり直しと難破 ----------
{
  const X = ['回転なし（現行）', 'ゼンマイ 2', 'ゼンマイ 1', '1 個めは無料', '無料'], V = [['exp1_base', ''], ['exp2_mirror', 'rot2'], ['exp2_mirror', 'rot1'], ['exp2d_free', 'rotF'], ['exp2_mirror', 'rot0']];
  const pols = ['M', 'Mh', 'H', 'X'];
  const mk = f => pols.map((p, i) => ({ name: NAME[p], slot: i, values: V.map(([t, v]) => { const d = load(t, v, false, p); return d ? f(d) : null; }) })).filter(s => s.values.some(v => v != null));
  const a = mk(d => d.agg.totals.retries), b = mk(d => d.agg.totals.wrecks);
  if (a.length) save('rot_cost_retries', lineChart({ title: '回転の費用と、やり直しの回数（通常）', sub: '1 ゲーム 20 夜の合計の平均。同じ種 24 ゲーム', x: X, series: a, yMin: 0, yLabel: 'やり直し（回）' }));
  if (b.length) save('rot_cost_wrecks', lineChart({ title: '回転の費用と、難破の数（通常）', sub: '1 ゲーム 20 夜の合計の平均。同じ種 24 ゲーム', x: X, series: b, yMin: 0, yLabel: '難破（隻）' }));
}

// ---------- 4. 最終の検証：夜ごとの光の中央値（現行 と 推奨案） ----------
{
  const series = [];
  ['Hc', 'H', 'Mh', 'K'].forEach((p, i) => {
    const a = load('final_base', '', false, p), b = load('final_free', 'rotF+col20', false, p);
    if (!a || !b) return;
    const val = d => d.agg.nights.map(r => (r.reached ? r.adjMed : null));
    series.push({ name: NAME[p] + '：現行', slot: i, values: val(a), dash: true });
    series.push({ name: NAME[p] + '：推奨案', slot: i, values: val(b) });
  });
  if (series.length) save('final_light_normal', lineChart({ title: '最終の検証（通常）：1 手番の光の中央値', sub: 'ゾロ目の倍率を含む。点線＝現行 v0.3、実線＝推奨案。縦軸は対数', x: nightsX, series: series, log: true, yLabel: '光（中央値）', bands: CH }));
}
console.log('charts/：' + (made.length ? made.join(', ') : '（データがまだない）'));
