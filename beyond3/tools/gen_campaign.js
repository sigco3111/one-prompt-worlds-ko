// 全 20 夜の設定（js/campaign.js）を、Phase 2B の推奨案 recPlan に Phase 3F の上書きを重ねて作る
//   node beyond3/tools/gen_campaign.js            … js/campaign.js を書き出す
//   node beyond3/tools/gen_campaign.js --check    … 今の js/campaign.js が「recPlan ＋ 上書き」と同じかを確かめるだけ（書き換えない）
// recPlan＝研究用ルールセット recA4 ＋ 変更案 colOnly+col15+ease48（research/phase2b/params/recPlan.json と同じ。書き換えない）。
// 上書き＝tools/ruleplan.js の OVERRIDE（Phase 3F で承認された変更。研究用の変更案 research/phase3f/rules3f.js と同じ名前）。
// 夜の名前のうち第 9 夜だけは、集光器が使えるのが第 10 夜からであることに合わせて名前を変えた（CAMPAIGN_IMPLEMENTATION.md）。
'use strict';
const fs = require('fs'), path = require('path');
const PLAN = require('./ruleplan.js');
const R = PLAN.rules();
const OUT = path.join(__dirname, '..', 'js', 'campaign.js');

const RENAME = { 9: { name: '灯芯の夜', en: 'Night of the Brighter Wick' } };
const nights = R.nights.map((d, i) => {
  const n = i + 1, rn = RENAME[n] || {};
  return {
    name: rn.name || d.name, en: rn.en || d.en, ch: d.ch, role: d.role, sea: d.sea, reels: d.reels, U: d.U == null ? null : d.U,
    ships: d.ships.map(e => e[3] && e[3].k ? [e[0], e[1], e[2], e[3].k] : [e[0], e[1], e[2]]),
    gulls: d.gulls.map(g => [g[0], g[1]]),
  };
});
const wickCap = R.nights.map((_, i) => R.wick.cap(i + 1));
const pool = [];
let prev = [];
for (let n = 1; n <= R.nights.length; n++) {
  const p = R.pool(n);
  if (p.length !== prev.length || p.some((t, k) => t !== prev[k])) {
    if (prev.some((t, k) => p[k] !== t)) throw new Error('品ぞろえが前の夜の続きになっていない');
    pool.push({ from: n, add: p.slice(prev.length) });
  }
  prev = p;
}
const rules = {
  capPerReel: R.capPerReel, ownScale: R.ownScale, upgradeByLevel: true,
  price: { flame: R.price.flame, lens: R.price.lens, up: R.price.up, down: R.price.down, prism: R.price.prism, ember: R.price.ember, col: R.price.col },
  maxLv: { flame: R.maxlv.flame, lens: R.maxlv.lens }, wickCap: wickCap, wickPrice: [10, 8], zenCap: R.zen.cap, zenPrice: [6, 4],
  removePrice: R.remove.price, minStrip: R.remove.min, rerollPrice: R.reroll, offerCount: 4,
  coin: { boat: 2, fast: 3, fog: 3, cargo: 2, liner: 0, twin: 4, flot: R.coin.flot, flotBoat: R.coin.flotBoat },
  speed: { boat: 1, fast: 2, fog: 1, cargo: 1, liner: 0.5, twin: 0.5, flot: 1 },
  colMul: R.colMul, rot: R.rot ? { cost: R.rot.cost, free: R.rot.free || 0 } : undefined, zoroMult: R.zoro.mult, emberMax: R.emberMax, gullShoo: 3, dist: R.DIST,
  tokens: { start: R.tokens0, multi: 1, zoro: 1, windEvery: 2 }, src0: R.src0, coins0: R.coins0, hearts: 3,
  hardMul: R.hardMul, retryGift: [5, 3], dawn: [3, 1],
  startReels: R.startReels, addReel: R.addReel, pool: pool,
};
const CH = [
  { n: 1, from: 1, to: 4 }, { n: 2, from: 5, to: 8 }, { n: 3, from: 9, to: 12 }, { n: 4, from: 13, to: 16 }, { n: 5, from: 17, to: 20 },
];
const body = `// LUMEN REEL Beyond — 全 20 夜のキャンペーンの設定（Phase 3）
// 数値は Phase 2B の推奨案 recPlan（research/phase2b/params/recPlan.json）に、Phase 3F の上書き（${PLAN.OVERRIDE || 'なし'}）を重ねたもの。
// tools/gen_campaign.js が作った（上書きは tools/ruleplan.js）。
// プレイテストで調整するときは、ゲームのコードではなく、このファイル（または gen_campaign.js）を直す。
//   RULES.capPerReel：1 本のリールに置ける同じ部品の数（null で制限なし）
//   RULES.ownScale：同じ部品を 1 つ持つごとの新規購入の値上がり（0 で値上がりなし）
//   RULES.colMul：集光器が集めた光にかける倍率（説明文と刻印も、この値から作る）
//   RULES.rot：鏡の回転（{ cost, free }：1 回の照射で free 個までは無料、それより多いと 1 個ごとにゼンマイ cost）。無ければ回転なし
//   NIGHTS[n].ships：[出現の手番, 種類, 必要光量（船団は 1 隻ぶん）, 船団の隻数]。U は必要光量の物差し（記録用）
// ブラウザでは window.LRC、node では module.exports として使う。
(function (root) {
  'use strict';
  const C = {};
  C.RULES = ${JSON.stringify(rules, null, 1).replace(/\n/g, '\n  ')};
  C.CHAPTERS = ${JSON.stringify(CH)};
  C.NIGHTS = [
${nights.map(d => '    ' + JSON.stringify(d)).join(',\n')}
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  else root.LRC = C;
})(typeof window !== 'undefined' ? window : globalThis);
`;
if (process.argv.includes('--check')) {
  const cur = fs.readFileSync(OUT, 'utf8').replace(/\r/g, '');
  const same = cur === body;
  console.log(same ? 'js/campaign.js は recPlan ＋ 上書き（' + PLAN.OVERRIDE + '）と同じ' : 'js/campaign.js が recPlan ＋ 上書き（' + PLAN.OVERRIDE + '）と違う（手で調整したか、研究側が変わった）');
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(OUT, body);
console.log('書き出し：js/campaign.js（' + nights.length + ' 夜）');
