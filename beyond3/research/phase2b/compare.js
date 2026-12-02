// 条件どうしを比べる表（data/<tag>/ の集計から）
//   node compare.js --tag econ --metrics firstTry,blanks,coinsAfterShop,adjMed [--nights 4,6,8,...] [--avg]（方策を平均して 1 行に）[--policies A,B]
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', 'econ'), METRICS = opt('--metrics', 'firstTry').split(','), AVG = ARG.includes('--avg');
const POLS = opt('--policies', null), MD = ARG.includes('--md');
const ORDER = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt', 'Bcol', 'Dglow', 'Cwild'];
const dir = path.join(__dirname, 'data', TAG);
let files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(d => d.agg && d.policy);
if (POLS) files = files.filter(d => POLS.split(',').includes(d.policy));
const NN = files[0].agg.nights.length;
const nights = (opt('--nights', null) || Array.from({ length: NN }, (_, i) => i + 1).join(',')).split(',').map(Number);
const groupOf = d => `${d.rules}${d.variant ? '-' + d.variant : ''}_${d.hard ? 'hard' : 'normal'}`;
const groups = {};
for (const d of files) (groups[groupOf(d)] = groups[groupOf(d)] || []).push(d);
const val = (r, m) => { const v = m.split('.').reduce((o, k) => o == null ? o : o[k], r); return typeof v === 'number' ? v : 0; };
const f = (m, v) => /Rate|firstTry|z2|usedShare|monotony|blankRate/.test(m) ? Math.round(v * 100) + '' : (Math.abs(v) >= 100 ? Math.round(v) + '' : v.toFixed(1));
for (const m of METRICS) {
  console.log(`\n## ${m}（夜 ${nights.join(',')}）`);
  const head = ['条件', '方策', '完走', ...nights.map(n => '夜' + n), '平均'];
  console.log(MD ? '| ' + head.join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|' : head.join('\t'));
  for (const g of Object.keys(groups).sort()) {
    const ds = groups[g].sort((a, b) => ORDER.indexOf(a.policy) - ORDER.indexOf(b.policy));
    const rows = AVG ? [{ policy: '平均(' + ds.map(d => d.policy).join(',') + ')', ds: ds }] : ds.map(d => ({ policy: d.policy, ds: [d] }));
    for (const row of rows) {
      const per = nights.map(n => row.ds.reduce((a, d) => a + val(d.agg.nights[n - 1] || {}, m), 0) / row.ds.length);
      const all = Array.from({ length: NN }, (_, i) => row.ds.reduce((a, d) => a + val(d.agg.nights[i], m), 0) / row.ds.length);
      const cl = row.ds.reduce((a, d) => a + d.agg.cleared, 0) + '/' + row.ds.reduce((a, d) => a + d.agg.n, 0);
      const cells = [g, row.policy, cl, ...per.map(v => f(m, v)), f(m, all.reduce((a, b) => a + b, 0) / all.length)];
      console.log(MD ? '| ' + cells.join(' | ') + ' |' : cells.join('\t'));
    }
  }
}
