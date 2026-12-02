// 比較用のグラフ（charts/*.svg）を集計データから作る
//   node charts.js
// どのグラフも、同じ値を Markdown の表としても資料に載せている（色だけに頼らないため）。
'use strict';
const fs = require('fs'), path = require('path');
const { lineChart } = require('./svgchart.js');
const D = path.join(__dirname, 'data'), OUT = path.join(__dirname, 'charts');
fs.mkdirSync(OUT, { recursive: true });
// 条件ごとの JSON（data/<tag>/<名前>.json）を読む。ない実験（GitHub には要約だけを入れた econ・zoro・mono など）は、
// summarize.js が作った data/<tag>/nightly.csv から、同じ形（agg.nights）に組み立てる
const csvCache = {};
function fromNightly(tag, name) {
  if (!(tag in csvCache)) {
    const f = path.join(D, tag, 'nightly.csv');
    csvCache[tag] = null;
    if (fs.existsSync(f)) {
      const [head, ...lines] = fs.readFileSync(f, 'utf8').trim().split(/\r?\n/);
      const cols = head.split(',');
      csvCache[tag] = lines.map(l => { const v = l.split(','); const o = {}; cols.forEach((c, i) => { o[c] = v[i]; }); return o; });
    }
  }
  const rows = (csvCache[tag] || []).filter(r => r.condition + '_' + r.policy === name).sort((a, b) => a.night - b.night);
  if (!rows.length) return null;
  const NUM = new Set(['condition', 'rules', 'variant', 'mode', 'policy']);
  return { agg: { nights: rows.map(r => { const o = {}; for (const k in r) if (!NUM.has(k)) o[k] = r[k] === '' ? null : +r[k]; return o; }) } };
}
const load = (tag, name) => { const f = path.join(D, tag, name + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fromNightly(tag, name); };
const POL = [['basic', '基本型'], ['A', 'A 光量増幅'], ['B', 'B 光路制御'], ['C', 'C ゾロ目'], ['D', 'D 種火'], ['mixed', '混成']];
const SLOT = { basic: 0, A: 1, B: 2, C: 3, D: 4, mixed: 5 };
const nightsX = n => Array.from({ length: n }, (_, i) => String(i + 1));
const CH = [{ from: 0, to: 3, label: '第1章', k: 0 }, { from: 4, to: 7, label: '第2章', k: 1 }, { from: 8, to: 11, label: '第3章', k: 0 }, { from: 12, to: 15, label: '第4章', k: 1 }, { from: 16, to: 19, label: '第5章', k: 0 }];
const pct = v => Math.round(v * 100);
// 「夜のあとの工房」の値は、最後の夜にはない（工房がない）ので描かない
const SHOP_AFTER = ['coinsAfterShop', 'spentParts', 'spentUpg', 'spentWick', 'spentZen', 'spentRemove', 'spentReroll', 'buys', 'upgrades', 'swaps'];
const trimLast = (metric, vals) => SHOP_AFTER.includes(metric) ? vals.map((v, i) => i === vals.length - 1 ? null : v) : vals;
const made = [];
function save(name, svg) { fs.writeFileSync(path.join(OUT, name + '.svg'), svg); made.push(name); }
function byPolicy(tag, prefix, metric, f) {
  return POL.map(([k, label]) => { const d = load(tag, prefix + '_' + k); return d ? { name: label, slot: SLOT[k], values: trimLast(metric, d.agg.nights.map(r => r.reached ? f(r[metric]) : null)) } : null; }).filter(Boolean);
}
const avgOf = (tag, prefix, metric, pols, f) => {
  const ds = pols.map(k => load(tag, prefix + '_' + k)).filter(Boolean);
  if (!ds.length) return null;
  const NN = ds[0].agg.nights.length;
  return trimLast(metric, Array.from({ length: NN }, (_, i) => f(ds.reduce((a, d) => a + (d.agg.nights[i][metric] || 0), 0) / ds.length)));
};
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'charts.json'), 'utf8'));
for (const c of CFG) {
  try {
    if (c.kind === 'policy') {
      const series = byPolicy(c.tag, c.prefix, c.metric, c.pct ? pct : (v => v));
      if (!series.length) continue;
      save(c.name, lineChart({ title: c.title, sub: c.sub, x: nightsX(series[0].values.length), series: series, log: c.log, yMin: c.yMin, yMax: c.yMax, yFmt: c.pct ? (v => v + '%') : null, xLabel: '夜', bands: series[0].values.length === 20 ? CH : null }));
    } else if (c.kind === 'compare') {
      const series = c.series.map((s, k) => { const v = avgOf(s.tag, s.prefix, c.metric, c.pols || ['A', 'B', 'C', 'D', 'mixed'], c.pct ? pct : (x => x)); return v ? { name: s.name, slot: s.slot != null ? s.slot : k, values: v, dash: s.dash } : null; }).filter(Boolean);
      if (!series.length) continue;
      save(c.name, lineChart({ title: c.title, sub: c.sub, x: nightsX(series[0].values.length), series: series, log: c.log, yMin: c.yMin, yMax: c.yMax, yFmt: c.pct ? (v => v + '%') : null, xLabel: '夜', bands: series[0].values.length === 20 ? CH : null }));
    } else if (c.kind === 'calib') {
      const series = c.series.map((s, k) => { const f = path.join(D, 'calib', s.id + '.json'); if (!fs.existsSync(f)) return null; const d = JSON.parse(fs.readFileSync(f, 'utf8')); return { name: s.name, slot: s.slot != null ? s.slot : k, values: d.U.map(u => u == null ? null : u) }; }).filter(Boolean);
      if (!series.length) continue;
      save(c.name, lineChart({ title: c.title, sub: c.sub, x: nightsX(20), series: series, log: c.log, xLabel: '夜', bands: CH }));
    }
  } catch (e) { console.log('作れなかった：' + c.name + ' ' + e.message); }
}
console.log('作ったグラフ：' + made.join(', '));
