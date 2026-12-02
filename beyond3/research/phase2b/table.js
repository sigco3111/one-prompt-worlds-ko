// 夜ごとの指標を「行＝指標、列＝夜」の Markdown 表にする（複数の方策は平均）
//   node table.js --tag baseline --prefix current5_normal --pols A,B,C,D,mixed [--set econ|light|growth|play|all]
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', 'baseline'), PREFIX = opt('--prefix', 'current5_normal'), POLS = opt('--pols', 'A,B,C,D,mixed').split(','), SET = opt('--set', 'all');
const ds = POLS.map(p => { const f = path.join(__dirname, 'data', TAG, PREFIX + '_' + p + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }).filter(Boolean);
if (!ds.length) { console.log('データがない'); process.exit(1); }
const NN = ds[0].agg.nights.length;
const av = k => Array.from({ length: NN }, (_, i) => { const v = ds.map(d => d.agg.nights[i]).filter(r => r && r.reached).map(r => typeof k === 'function' ? k(r) : r[k]).filter(x => x != null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
const P = v => v == null ? '-' : Math.round(v * 100) + '%';
const N = v => v == null ? '-' : (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.abs(v) >= 100 ? Math.round(v).toString() : (Math.round(v * 10) / 10).toString());
const SETS = {
  play: [['初回突破率', 'firstTry', P], ['やり直し（回）', 'retries', N], ['難破：公式（成功した挑戦）', 'wrecksOfficial', N], ['難破：失敗した挑戦', 'wrecksFailed', N], ['手番（成功した挑戦）', 'turns', N], ['手番（失敗も含む）', 'turnsAll', N]],
  growth: [['リール数', 'reels', N], ['コマ数（全リール）', 'cells', N], ['空きコマ（素通しガラス）', 'blanks', N], ['空きコマの割合', 'blankRate', P], ['灯芯', 'src', N], ['ゼンマイの上限', 'maxTokens', N], ['種火の最大（夜のはじめ）', 'emberMax', N], ['種火の最大（夜の終わり）', 'emberMaxEnd', N],
    ['炎の数', r => (r.parts.flame || 0), N], ['レンズの数', r => (r.parts.lens || 0), N], ['鏡（上下）の数', r => (r.parts.up || 0) + (r.parts.down || 0), N], ['プリズムの数', r => (r.parts.prism || 0), N], ['種火の数', r => (r.parts.ember || 0), N], ['集光器の数', r => (r.parts.col || 0), N], ['蓄光石の数', r => (r.parts.glow || 0), N],
    ['強化の段数（炎）', r => (r.lvUps.flame || 0), N], ['強化の段数（レンズ）', r => (r.lvUps.lens || 0), N]],
  econ: [['船の報酬', 'coinsShips', N], ['夜明けの報酬', 'dawn', N], ['失敗時の差し入れ', 'gift', N], ['夜のはじめの手持ち', 'coinsStart', N], ['積み荷（部品）', 'cargo', N],
    ['（夜のあとの工房）部品の購入', 'spentParts', N], ['　強化', 'spentUpg', N], ['　灯芯', 'spentWick', N], ['　ゼンマイ', 'spentZen', N], ['　コマの圧縮', 'spentRemove', N], ['　品ぞろえの変更', 'spentReroll', N], ['　工房のあとの残金', 'coinsAfterShop', N], ['　購入数', 'buys', N], ['　強化数', 'upgrades', N], ['　無料の入れ替え', 'swaps', N]],
  light: [['無補正の光（三海路の合計・中央値）', 'rawMed', N], ['補正後の光（中央値）', 'adjMed', N], ['補正後：下位 10%', 'adjP10', N], ['補正後：上位 10%', 'adjP90', N], ['補正後：最大', 'adjMax', N],
    ['いちばん弱い海路（中央値）', 'minMed', N], ['いちばん強い海路（中央値）', 'maxMed', N], ['ゾロ目なしの照射（中央値）', 'noZMed', N], ['ゾロ目ありの照射（中央値）', 'zMed', N], ['ゾロ目の率', 'zoroRate', P], ['2 列以上のゾロ目の率', 'z2', P], ['ゾロ目の倍率（中央値）', 'zMulMed', N],
    ['固定を使った手番', 'holdRate', P], ['固定した手番の光（中央値）', 'holdAdjMed', N], ['ずらした手番', 'nudgeRate', P], ['救助に使われた光の割合', 'usedShare', P], ['余った光（中央値）', 'surplusMed', N], ['失敗した挑戦の光（中央値）', 'failedTurnsAdjMed', N]],
  judge: [['ゼンマイ：手番のはじめの数', 'tok0', N], ['ゼンマイ：消費／手番', 'tokensSpent', N], ['ゼンマイ：報酬で戻る数／手番', 'tokensGain', N], ['ゼンマイ：満タンで始まる手番', 'fullTokRate', P], ['ゼンマイ不足の手番', 'shortRate', P],
    ['無補正でも十分な局面', 'noAdjRate', P], ['調整で結果が良くなる局面', 'improvedRate', P], ['└配分（総量を増やさず）で良くなる', 'redisRate', P], ['└増幅で良くなる', 'ampRate', P], ['2 隻以上を同時に救った手番', 'multiRescue', P], ['同時救助の最大（夜ごと）', 'maxSimul', N], ['単調さの目安', 'monotony', P]],
};
const sets = SET === 'all' ? Object.keys(SETS) : SET.split(',');
const out = [];
for (const s of sets) {
  out.push('| 項目 | ' + Array.from({ length: NN }, (_, i) => '夜' + (i + 1)).join(' | ') + ' |');
  out.push('|---|' + '---:|'.repeat(NN));
  for (const [label, k, f] of SETS[s]) out.push(`| ${label} | ${av(k).map(f).join(' | ')} |`);
  out.push('');
}
process.stdout.write(out.join('\n'));
