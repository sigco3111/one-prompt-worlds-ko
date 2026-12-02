// 集計データ（data/<tag>/*.json）から Markdown の表を作る
//   node report.js --tag baseline [--md 出力ファイル]
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', 'baseline'), MD = opt('--md', null);
const ORDER = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt', 'Bcol', 'Dglow', 'Cwild'];
const dir = path.join(__dirname, 'data', TAG);
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(d => d.agg && d.policy);
const groups = {};
for (const d of files) { const k = `${d.rules}${d.variant ? '-' + d.variant : ''}_${d.hard ? 'hard' : 'normal'}`; (groups[k] = groups[k] || []).push(d); }
const pct = x => Math.round(x * 100);
const f1 = x => (x == null || isNaN(x)) ? '-' : (Math.abs(x) >= 100 ? Math.round(x).toString() : x.toFixed(1));
const out = [];
for (const k of Object.keys(groups).sort()) {
  const ds = groups[k].sort((a, b) => ORDER.indexOf(a.policy) - ORDER.indexOf(b.policy));
  const NN = ds[0].agg.nights.length;
  out.push(`\n### ${k}（各 ${ds[0].n} ゲーム、種 ${ds[0].seed0}+7919g）\n`);
  out.push('| 方策 | 完走 | 初回突破%（夜ごと） | やり直し | 難破 | 最大光（中央） | 総手番 | 最終：灯芯/ゼンマイ/空きコマ/コマ数 |');
  out.push('|---|---:|---|---:|---:|---:|---:|---|');
  for (const d of ds) {
    const a = d.agg, t = a.totals;
    out.push(`| ${d.policyName}（${d.policy}） | ${a.cleared}/${a.n} | ${a.nights.map(r => r.reached ? pct(r.firstTry) : '-').join(' ')} | ${t.retries.toFixed(2)} | ${t.wrecks.toFixed(1)} | ${t.bestShotMed} | ${t.turns.toFixed(0)} | ${t.finalSrc.toFixed(1)}/${t.finalTok.toFixed(1)}/${t.finalBlanks.toFixed(1)}/${t.finalCells.toFixed(0)} |`);
  }
  const metrics = [
    ['初回突破%', r => pct(r.firstTry)], ['やり直し', r => r.retries.toFixed(2)], ['難破（公式）', r => r.wrecksOfficial.toFixed(2)], ['難破（失敗した挑戦）', r => r.wrecksFailed.toFixed(2)], ['手番（成功）', r => f1(r.turns)],
    ['船の報酬', r => f1(r.coinsShips)], ['夜明け', r => f1(r.dawn)], ['差し入れ', r => f1(r.gift)], ['夜の開始時の貨', r => f1(r.coinsStart)],
    ['部品購入', r => f1(r.spentParts)], ['強化', r => f1(r.spentUpg)], ['灯芯', r => f1(r.spentWick)], ['ゼンマイ', r => f1(r.spentZen)], ['圧縮', r => f1(r.spentRemove)], ['品替え', r => f1(r.spentReroll)], ['工房後の残金', r => f1(r.coinsAfterShop)],
    ['購入数', r => f1(r.buys)], ['強化数', r => f1(r.upgrades)], ['無料の入れ替え', r => f1(r.swaps)], ['積み荷', r => f1(r.cargo)],
    ['リール数', r => f1(r.reels)], ['コマ数', r => f1(r.cells)], ['空きコマ', r => f1(r.blanks)], ['灯芯', r => f1(r.src)], ['ゼンマイ上限', r => f1(r.maxTokens)], ['種火の最大', r => f1(r.emberMax)],
    ['光：無補正の中央', r => f1(r.rawMed)], ['光：補正後の中央', r => f1(r.adjMed)], ['光：下位10%', r => f1(r.adjP10)], ['光：上位10%', r => f1(r.adjP90)], ['光：最大', r => f1(r.adjMax)],
    ['いちばん弱い海路（中央）', r => f1(r.minMed)], ['いちばん強い海路（中央）', r => f1(r.maxMed)], ['ゾロ目なしの中央', r => f1(r.noZMed)], ['ゾロ目ありの中央', r => f1(r.zMed)],
    ['ゾロ目の率%', r => pct(r.zoroRate)], ['2 列以上のゾロ目%', r => pct(r.z2)], ['固定を使った手番%', r => pct(r.holdRate)], ['固定時の光（中央）', r => f1(r.holdAdjMed)], ['ずらした手番%', r => pct(r.nudgeRate)],
    ['ゼンマイ消費/手番', r => r.tokensSpent.toFixed(2)], ['ゼンマイ回復（報酬）/手番', r => r.tokensGain.toFixed(2)], ['満タンで始まる手番%', r => pct(r.fullTokRate)], ['ゼンマイ不足%', r => pct(r.shortRate)],
    ['無補正で足りる局面%', r => pct(r.noAdjRate)], ['調整で良くなる局面%', r => pct(r.improvedRate)], ['└配分で良くなる%', r => pct(r.redisRate)], ['└増幅で良くなる%', r => pct(r.ampRate)],
    ['救助に使われた光%', r => pct(r.usedShare)], ['余剰光（中央）', r => f1(r.surplusMed)], ['2 隻以上を同時%', r => pct(r.multiRescue)], ['同時救助の最大', r => f1(r.maxSimul)], ['単調さの目安%', r => pct(r.monotony)],
  ];
  for (const d of ds) {
    out.push(`\n#### ${k}：${d.policyName}（${d.policy}）\n`);
    out.push('| 項目 | ' + Array.from({ length: NN }, (_, i) => '夜' + (i + 1)).join(' | ') + ' |');
    out.push('|---|' + '---:|'.repeat(NN));
    for (const [label, f] of metrics) out.push(`| ${label} | ${d.agg.nights.map(r => r.reached ? f(r) : '-').join(' | ')} |`);
    const p = d.agg.totals.final;
    out.push(`\n最終の部品（平均）：${Object.keys(p).sort().map(t => t + ' ' + p[t].toFixed(1)).join('、')}`);
  }
}
const text = out.join('\n') + '\n';
if (MD) fs.writeFileSync(MD, text);
else process.stdout.write(text);
