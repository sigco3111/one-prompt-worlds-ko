// 研究用シミュレーションの実行
//   node run.js --rules current5 --policies simple,basic,A,B,C,D,mixed,opt --n 40 [--hard] [--seed0 1000] [--tag 実験ID] [--variant a+b] [--calib 名前] [--log] [--force]
// 結果（実験 ID ごとのフォルダ。同じ名前の結果があると止まる。上書きするときだけ --force）：
//   data/<tag>/<名前>.json           夜ごとの集計（agg）と実行の記録（meta：コマンド・日時・コミット・使った U）。GitHub に入れる候補
//   data/<tag>/<名前>.csv            夜ごとの表（55 列）
//   data/<tag>/raw/<名前>.games.json ゲームごとの記録（再生成できる大きなデータ。GitHub には入れない）
//   data/<tag>/logs/                 --log なら 1 ゲーム目の詳しいプレイログ
//   <名前> は <ルールセット>[@較正][-変更案]_<normal|hard>_<方策>
// 種：ゲーム g の種は seed0 + g * 7919。設計調整は seed0=1000、最終の再検証は別の seed0（例 500000）で行う。
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rulesets.js');
const RN = require('./runner.js');
const B = require('./bots.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const RULES = opt('--rules', 'current5'), N = +opt('--n', 20), SEED0 = +opt('--seed0', 1000), HARD = ARG.includes('--hard');
const POLS = opt('--policies', B.ORDER.join(',')).split(','), TAG = opt('--tag', 'misc'), LOG = ARG.includes('--log'), FORCE = ARG.includes('--force');
const VARIANT = opt('--variant', null);
const R = RS.get(RULES, VARIANT);
const CALIB = opt('--calib', null);   // 別の較正結果（data/calib/<名前>.json）の U を使う
if (CALIB) { RS.applyNights(R, RS.loadU(CALIB, 'required')); R.id = R.id + '@' + CALIB; }
if (!/^[\w.@+-]+$/.test(TAG)) { console.error('実験 ID（--tag）に使えるのは英数字と . @ + - _ だけ：' + TAG); process.exit(1); }
const dir = path.join(__dirname, 'data', TAG);
const nameOf = pk => `${R.id}${VARIANT ? '-' + VARIANT : ''}_${HARD ? 'hard' : 'normal'}_${pk}`;
// 上書きの防止：始める前に、同じ名前の結果がないか確かめる
const clash = POLS.filter(pk => fs.existsSync(path.join(dir, nameOf(pk) + '.json')));
if (clash.length && !FORCE) {
  console.error(`同じ名前の結果がすでにある（data/${TAG}/${clash.map(nameOf).join('.json, ') + '.json'}）。別の --tag（実験 ID）を使うか、上書きするなら --force をつける。`);
  process.exit(1);
}
fs.mkdirSync(path.join(dir, 'raw'), { recursive: true });
// 実行の記録（どのコード・どの U で作った結果か）
let commit = null;
try {
  const cp = require('child_process');
  commit = cp.execSync('git rev-parse HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  const dirty = cp.execSync('git status --porcelain -- .', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\n').filter(l => /\.(js|json)$/.test(l.trim()) && !/(^|[\/ ])data\//.test(l)).length;
  if (dirty) commit += '（研究フォルダのコードに未コミットの変更あり）';
} catch (e) { /* git がなくても動く */ }
const NN = R.nights.length;
const fmt = (x, d) => x == null ? '' : (typeof x === 'number' ? x.toFixed(d == null ? 1 : d) : String(x));
for (const pk of POLS) {
  const t0 = Date.now(), games = [];
  const name = nameOf(pk);
  for (let g = 0; g < N; g++) {
    const game = RN.playGame(R, SEED0 + g * 7919, HARD, pk, { log: LOG && g === 0 });
    if (game.log) { fs.mkdirSync(path.join(dir, 'logs'), { recursive: true }); fs.writeFileSync(path.join(dir, 'logs', `${TAG}_${name}_seed${game.seed}.txt`), game.log.join('\n') + '\n'); }
    games.push(game);
  }
  const ag = RN.aggregate(games, NN);
  const compact = games.map(g => ({ seed: g.seed, cleared: g.cleared, stuck: g.stuck, retries: g.retries, wrecks: g.wrecks, bestShot: g.bestShot, zoros: g.zoros, guided: g.guided, final: g.final,
    nights: g.nights.map(x => ({ n: x.night, ok: !!x.ok, att: x.attempts, wr: x.wrecks, tu: x.turns, cs: x.coinsShips, dawn: x.dawn, gift: x.gift, c0: x.coinsStart, c1: x.coinsAfterShop, sw: x.shop ? x.shop.swaps : 0, src: x.start.src, tok: x.start.maxTokens, bl: x.start.blanks, em: x.start.emberMax,
      best: x.T ? Math.max(0, ...x.T.map(t => t.adj)) : 0, failed: x.failed.map(f => ({ tu: f.turns, wr: f.wrecks })) })) }));
  const meta = { exp: TAG, command: `node run.js --rules ${RULES}${CALIB ? ' --calib ' + CALIB : ''}${VARIANT ? ' --variant ' + VARIANT : ''} --policies ${pk} --n ${N} --seed0 ${SEED0}${HARD ? ' --hard' : ''} --tag ${TAG}`, generatedAt: new Date().toISOString(), node: process.version, commit: commit,
    calib: CALIB ? 'data/calib/' + CALIB + '.json' : (R.calibId && fs.existsSync(path.join(__dirname, 'data', 'calib', R.calibId + '.json')) ? 'data/calib/' + R.calibId + '.json' : null), U: R.U || null };
  const head = { rules: R.id, variant: VARIANT, hard: HARD, policy: pk, policyName: B.POLICY[pk].name, n: N, seed0: SEED0, seedStep: 7919 };
  fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(Object.assign({}, head, { meta: meta, agg: ag })));
  fs.writeFileSync(path.join(dir, 'raw', name + '.games.json'), JSON.stringify({ rules: head.rules, variant: VARIANT, hard: HARD, policy: pk, n: N, seed0: SEED0, seedStep: 7919, games: compact }));
  const cols = ['night', 'reached', 'firstTry', 'retries', 'wrecksOfficial', 'wrecksFailed', 'turns', 'coinsShips', 'dawn', 'gift', 'coinsStart', 'spentParts', 'spentUpg', 'spentWick', 'spentZen', 'spentRemove', 'spentReroll', 'coinsAfterShop', 'buys', 'upgrades', 'swaps', 'cargo',
    'reels', 'cells', 'blanks', 'src', 'maxTokens', 'emberMax', 'rawMed', 'adjMed', 'adjP10', 'adjP90', 'adjMax', 'minMed', 'maxMed', 'noZMed', 'zMed', 'zoroRate', 'z2', 'zMulMed', 'holdRate', 'nudgeRate', 'tokensSpent', 'tokensGain', 'shortRate', 'fullTokRate',
    'noAdjRate', 'improvedRate', 'redisRate', 'ampRate', 'usedShare', 'multiRescue', 'maxSimul', 'maxBoats', 'monotony'];
  const csv = [cols.join(',')].concat(ag.nights.map(r => cols.map(c => fmt(r[c], 3)).join(','))).join('\n') + '\n';
  fs.writeFileSync(path.join(dir, name + '.csv'), csv);
  const ft = ag.nights.map(r => Math.round(r.firstTry * 100));
  console.log(`${name.padEnd(34)} 完走 ${ag.cleared}/${N}${Object.keys(ag.stuckAt).length ? '（行き詰まり ' + JSON.stringify(ag.stuckAt) + '）' : ''} | 初回突破% ${ft.join(' ')} | やり直し ${ag.totals.retries.toFixed(2)} 難破 ${ag.totals.wrecks.toFixed(1)} | 最大光 中央 ${ag.totals.bestShotMed} | 手番 ${ag.totals.turns.toFixed(0)} | ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
}
