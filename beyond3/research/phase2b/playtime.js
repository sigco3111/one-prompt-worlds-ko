// プレイ時間の見積もり（推定。人間による実測ではない）
//   node playtime.js --tag final [--rules camp20A4] [--md]
// シミュレーションの手番数・挑戦回数・工房の操作数に、1 操作あたりの時間（下の表）を掛けて足す。
// 演出の長さは js/main.js の実際の値から：リールの回転 0.6＋0.3×(本数−1) 秒、ずらし 0.11 秒、ゾロ目の帯 1.5 秒、同時救助の帯 1.4 秒。
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', 'final'), RULES = opt('--rules', 'camp20A4'), MD = ARG.includes('--md');
const dir = path.join(__dirname, 'data', TAG);
const load = pk => { const f = fs.readdirSync(dir).find(x => x.startsWith(RULES + '_normal_' + pk + '.json') || x === `${RULES}_normal_${pk}.json`); return f ? JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) : null; };
// 遊び方ごとの時間（秒）。think＝手番ごとの判断（光の見こみを見てずらす）、shopBase＝工房の基本、perBuy・perSwap＝1 操作、lab＝試し照射 1 回
const PROFILES = {
  standard: { name: '標準的な進行', data: 'mixed', think: 5.0, shopBase: 25, perBuy: 7, perSwap: 3, labPerShop: 1, lab: 8, introNew: 15, intro: 5 },
  expert: { name: '習熟者（2 周目以降）', data: 'mixed', think: 2.5, shopBase: 10, perBuy: 3, perSwap: 1.5, labPerShop: 0, lab: 6, introNew: 4, intro: 2 },
  builder: { name: '工房でじっくり構築', data: 'mixed', think: 6.0, shopBase: 45, perBuy: 10, perSwap: 4, labPerShop: 4, lab: 9, introNew: 15, intro: 5 },
  retry: { name: '再挑戦が多い', data: 'basic', think: 5.0, shopBase: 25, perBuy: 7, perSwap: 3, labPerShop: 1, lab: 8, introNew: 15, intro: 5 },
};
const FIXED = { title: 60, tutorial: 90, dawn: 5, chapter: 25, ending: 150, retryOverhead: 10, fireAnim: 2.2, advance: 0.8, zoroBanner: 1.5, multiBanner: 1.0 };
const NEW_NIGHTS = [1, 2, 3, 5, 6, 9, 10, 11, 13];   // 新しい要素が出る夜（説明を読む時間を足す）
const CHAPTER_END = [4, 8, 12, 16, 20];
const rows = [];
for (const key of Object.keys(PROFILES)) {
  const P = PROFILES[key], d = load(P.data);
  if (!d) { console.log('データがない：' + P.data); continue; }
  const NN = d.agg.nights.length;
  let total = FIXED.title + FIXED.tutorial, play = 0, shop = 0, show = 0, retry = 0;
  const perNight = [];
  for (let n = 1; n <= NN; n++) {
    const r = d.agg.nights[n - 1];
    const reels = r.reels || 3;
    const turnT = P.think + (0.6 + 0.3 * (reels - 1)) + FIXED.fireAnim + FIXED.advance + r.zoroRate * FIXED.zoroBanner + r.multiRescue * FIXED.multiBanner;
    const tPlay = r.turns * turnT;
    const failedTurns = r.turnsAll - r.turns;
    const tRetry = failedTurns * turnT + r.retries * (FIXED.retryOverhead + P.shopBase * 0.6);
    const tShop = n < NN ? P.shopBase + (r.buys + r.upgrades) * P.perBuy + r.swaps * P.perSwap + P.labPerShop * P.lab : 0;
    const tShow = (NEW_NIGHTS.includes(n) ? P.introNew : P.intro) + FIXED.dawn + (CHAPTER_END.includes(n) ? FIXED.chapter : 0) + (n === NN ? FIXED.ending : 0);
    play += tPlay; retry += tRetry; shop += tShop; show += tShow;
    perNight.push(Math.round((tPlay + tRetry + tShop + tShow) / 6) / 10);
  }
  total += play + retry + shop + show;
  rows.push({ key: key, name: P.name, data: P.data, total: total / 60, play: play / 60, retry: retry / 60, shop: shop / 60, show: (show + FIXED.title + FIXED.tutorial) / 60, perNight: perNight });
}
if (MD) {
  console.log('| 遊び方 | 元にした方策 | 合計（分） | 夜の手番 | 再挑戦 | 工房 | 演出・説明 |');
  console.log('|---|---|---:|---:|---:|---:|---:|');
  for (const r of rows) console.log(`| ${r.name} | ${r.data} | ${r.total.toFixed(0)} | ${r.play.toFixed(0)} | ${r.retry.toFixed(0)} | ${r.shop.toFixed(0)} | ${r.show.toFixed(0)} |`);
  console.log('\n| 夜 | ' + rows.map(r => r.name).join(' | ') + ' |');
  console.log('|---:|' + rows.map(() => '---:').join('|') + '|');
  for (let n = 0; n < rows[0].perNight.length; n++) console.log(`| ${n + 1} | ${rows.map(r => r.perNight[n].toFixed(1)).join(' | ')} |`);
} else for (const r of rows) console.log(`${r.name}（${r.data}）合計 ${r.total.toFixed(0)} 分：手番 ${r.play.toFixed(0)}・再挑戦 ${r.retry.toFixed(0)}・工房 ${r.shop.toFixed(0)}・演出 ${r.show.toFixed(0)} | 夜ごと（分）${r.perNight.join(' ')}`);
fs.writeFileSync(path.join(dir, 'playtime_' + RULES + '.json'), JSON.stringify({ profiles: PROFILES, fixed: FIXED, rows: rows }, null, 1));
