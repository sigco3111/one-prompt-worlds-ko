// 4 本案（recA4）と 5 本案（recB5）の比較表（最終検証のデータから）
//   node a4b5.js [--tag final]
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rulesets.js');
const ARG = process.argv.slice(2);
const TAG = (i => i >= 0 ? ARG[i + 1] : 'final')(ARG.indexOf('--tag'));
const load = (r, p, m) => { const f = path.join(__dirname, 'data', TAG, `${r}_${m || 'normal'}_${p}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const P5 = ['A', 'B', 'C', 'D', 'mixed'];
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function stats(r) {
  const d = Object.fromEntries(P5.concat(['basic', 'simple', 'opt']).map(p => [p, load(r, p)]).filter(x => x[1]));
  const ds = P5.map(p => d[p]).filter(Boolean);
  const av = (ns, k) => mean(ds.map(x => mean(ns.map(n => { const v = x.agg.nights[n - 1]; return typeof k === 'function' ? k(v) : v[k]; }))));
  const R = RS.get(r);
  const pt = (() => { const f = path.join(__dirname, 'data', TAG, 'playtime_' + r + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; })();
  return {
    cleared: ds.reduce((a, x) => a + x.agg.cleared, 0) + '/' + ds.reduce((a, x) => a + x.n, 0),
    basicCleared: d.basic ? d.basic.agg.cleared + '/' + d.basic.n : '-',
    ft: Object.fromEntries(['basic'].concat(P5).filter(p => d[p]).map(p => [p, Math.round(100 * mean(rng(13, 20).map(n => d[p].agg.nights[n - 1].firstTry)))])),
    zoro: Math.round(100 * av(rng(13, 20), 'zoroRate')), z2: Math.round(100 * av(rng(13, 20), 'z2')),
    zoroBy: Object.fromEntries(P5.filter(p => d[p]).map(p => [p, Math.round(100 * mean(rng(13, 20).map(n => d[p].agg.nights[n - 1].zoroRate)))])),
    adj12: Math.round(av([12], 'adjMed')), adj16: Math.round(av([16], 'adjMed')), adj20: Math.round(av([20], 'adjMed')), p90_20: Math.round(av([20], 'adjP90')), max20: Math.round(av([20], 'adjMax')),
    buys13_16: av(rng(13, 16), r => r.buys + r.upgrades).toFixed(1), buys17_19: av(rng(17, 19), r => r.buys + r.upgrades).toFixed(1),
    swaps13: av([13], 'swaps').toFixed(1), swaps14_19: av(rng(14, 19), 'swaps').toFixed(1),
    coins16: Math.round(av([16], 'coinsAfterShop')), coins19: Math.round(av([19], 'coinsAfterShop')),
    mono: Math.round(100 * av(rng(13, 20), 'monotony')), noAdj: Math.round(100 * av(rng(13, 20), 'noAdjRate')), short: Math.round(100 * av(rng(13, 20), 'shortRate')), full: Math.round(100 * av(rng(13, 20), 'fullTokRate')),
    multi: Math.round(100 * av(rng(13, 20), 'multiRescue')), boats: av(rng(13, 20), 'maxBoats').toFixed(1),
    cells: av([20], 'cells').toFixed(0), U20: R.U[19], U13: R.U[12],
    time: pt ? pt.rows.map(x => x.name + ' ' + x.total.toFixed(0) + ' 分').join('・') : '-',
    turns: Math.round(av(rng(1, 20), 'turns') * 20),
  };
}
const a = stats('recA4'), b = stats('recB5');
const rows = [
  ['完走（構築型 5 方策）', a.cleared, b.cleared], ['完走（基本型）', a.basicCleared, b.basicCleared],
  ['初回突破率 第 13〜20 夜（基本型・A・B・C・D・混成）', Object.values(a.ft).join('・'), Object.values(b.ft).join('・')],
  ['光の単位 U（第 13 夜・第 20 夜）', a.U13 + '・' + a.U20, b.U13 + '・' + b.U20],
  ['補正後の光の中央値（第 12・16・20 夜）', a.adj12 + '・' + a.adj16 + '・' + a.adj20, b.adj12 + '・' + b.adj16 + '・' + b.adj20],
  ['第 20 夜の上位 10%・最大（平均）', a.p90_20 + '・' + a.max20, b.p90_20 + '・' + b.max20],
  ['ゾロ目の率（第 13〜20 夜）・2 列以上', a.zoro + '%・' + a.z2 + '%', b.zoro + '%・' + b.z2 + '%'],
  ['ゾロ目の率：A・B・C・D・混成', Object.values(a.zoroBy).join('・'), Object.values(b.zoroBy).join('・')],
  ['工房での購入＋強化（回／夜）第 13〜16 夜・第 17〜19 夜', a.buys13_16 + '・' + a.buys17_19, b.buys13_16 + '・' + b.buys17_19],
  ['無料の入れ替え（回）第 13 夜のあと・第 14〜19 夜', a.swaps13 + '・' + a.swaps14_19, b.swaps13 + '・' + b.swaps14_19],
  ['工房のあとの残金（第 16・19 夜）', a.coins16 + '・' + a.coins19, b.coins16 + '・' + b.coins19],
  ['単調さの目安・無補正で十分（第 13〜20 夜）', a.mono + '%・' + a.noAdj + '%', b.mono + '%・' + b.noAdj + '%'],
  ['ゼンマイ：満タン・不足（第 13〜20 夜）', a.full + '%・' + a.short + '%', b.full + '%・' + b.short + '%'],
  ['2 隻以上を同時（第 13〜20 夜）・1 回で帰した舟の最大', a.multi + '%・' + a.boats, b.multi + '%・' + b.boats],
  ['コマの数（第 20 夜）', a.cells, b.cells],
  ['プレイ時間の推定', a.time, b.time],
];
console.log('| 項目 | 4 本（推奨案） | 5 本（第 13 夜に 5 本目） |');
console.log('|---|---|---|');
for (const r of rows) console.log(`| ${r[0]} | ${r[1]} | ${r[2]} |`);
