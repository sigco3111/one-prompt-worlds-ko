// Phase 3F 研究用シミュレーションの実行
//   node run3f.js --variant rot1+col30 --policies A,B,H,M --n 24 [--hard] [--seed0 1000] [--tag 実験ID] [--log] [--force] [--nights 20]
// 基準のルールは v03（Phase 2B の推奨案 recPlan ＝ 公開中の v0.3）。--variant は rules3f.js の変更案（「+」でつなぐ。なしは現行のまま）
// 結果：data/<tag>/<名前>.json（夜ごとの集計 agg と実行の記録 meta）、data/<tag>/raw/<名前>.games.json（ゲームごとの記録）、
//       data/<tag>/logs/（--log なら 1 ゲーム目のプレイログ）。<名前> は v03[-変更案]_<normal|hard>_<方策>
// 種：ゲーム g の種は seed0 + g * 7919（Phase 2B と同じ）。設計の比較は seed0=1000、最終の確認は別の seed0（700000）で行う
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rules3f.js');
const R3 = require('./runner3f.js');
const B3 = require('./bots3f.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const N = +opt('--n', 20), SEED0 = +opt('--seed0', 1000), HARD = ARG.includes('--hard'), NIGHTS = +opt('--nights', 0);
const POLS = opt('--policies', 'A,B,H,Dt,M,K,X').split(','), TAG = opt('--tag', 'misc'), LOG = ARG.includes('--log'), FORCE = ARG.includes('--force');
const VARIANT = opt('--variant', '') || '';
const R = RS.get3f(VARIANT === 'base' ? '' : VARIANT);
if (!/^[\w.@+-]+$/.test(TAG)) { console.error('実験 ID（--tag）に使えるのは英数字と . @ + - _ だけ：' + TAG); process.exit(1); }
for (const pk of POLS) if (!B3.POLICY[pk]) { console.error('方策がない：' + pk); process.exit(1); }
const dir = path.join(__dirname, 'data', TAG);
const vname = R.variant3f ? '-' + R.variant3f : '';
const nameOf = pk => `v03${vname}_${HARD ? 'hard' : 'normal'}_${pk}`;
const clash = POLS.filter(pk => fs.existsSync(path.join(dir, nameOf(pk) + '.json')));
if (clash.length && !FORCE) { console.error(`同じ名前の結果がすでにある（data/${TAG}/${clash.map(nameOf).join('.json, ')}.json）。別の --tag を使うか、上書きするなら --force。`); process.exit(1); }
fs.mkdirSync(path.join(dir, 'raw'), { recursive: true });
let commit = null;
try {
  const cp = require('child_process');
  commit = cp.execSync('git rev-parse HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch (e) { /* git がなくても動く */ }
const NN = NIGHTS ? Math.min(NIGHTS, R.nights.length) : R.nights.length;
for (const pk of POLS) {
  const t0 = Date.now(), games = [], name = nameOf(pk);
  for (let g = 0; g < N; g++) {
    const game = R3.playGame(R, SEED0 + g * 7919, HARD, pk, { log: LOG && g === 0, nights: NN });
    if (game.log) { fs.mkdirSync(path.join(dir, 'logs'), { recursive: true }); fs.writeFileSync(path.join(dir, 'logs', `${name}_seed${game.seed}.txt`), game.log.join('\n') + '\n'); }
    games.push(game);
  }
  const ag = R3.aggregate(games, NN);
  const compact = games.map(g => ({ seed: g.seed, cleared: g.cleared, stuck: g.stuck, retries: g.retries, wrecks: g.wrecks, bestShot: g.bestShot, zoros: g.zoros, guided: g.guided, boats: g.guidedBoats, final: g.final,
    nights: g.nights.map(x => ({ n: x.night, ok: !!x.ok, att: x.attempts, wr: x.wrecks, tu: x.turns, cs: x.coinsShips, c0: x.coinsStart, c1: x.coinsAfterShop, parts: x.start.parts, cells: x.start.cells, lens: x.start.lens, src: x.start.src, tok: x.start.maxTokens,
      strips: (x.night % 5 === 0 || x.night === 8 || x.night === 12) ? x.start.strips : undefined,
      best: x.T ? Math.max(0, ...x.T.map(t => t.adj)) : 0, fl: x.T ? x.T.reduce((a, t) => a + t.fl, 0) : 0, z: x.T ? x.T.filter(t => t.zr > 0).length : 0, rm: ((x.shop && x.shop.removes) || 0) + x.shopRetry.removes,
      failed: x.failed.map(f => ({ tu: f.turns, wr: f.wrecks })) })) }));
  const meta = { exp: TAG, command: `node run3f.js${R.variant3f ? ' --variant ' + R.variant3f : ''} --policies ${pk} --n ${N} --seed0 ${SEED0}${HARD ? ' --hard' : ''}${NIGHTS ? ' --nights ' + NIGHTS : ''} --tag ${TAG}`, generatedAt: new Date().toISOString(), node: process.version, commit: commit, base: 'recA4+' + RS.BASE_VARIANT, U: R.U || null };
  const head = { rules: 'v03', variant: R.variant3f, hard: HARD, policy: pk, policyName: B3.POLICY[pk].name, n: N, seed0: SEED0, seedStep: 7919, nights: NN };
  fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(Object.assign({}, head, { meta: meta, agg: ag })));
  fs.writeFileSync(path.join(dir, 'raw', name + '.games.json'), JSON.stringify(Object.assign({}, head, { games: compact })));
  const ft = ag.nights.map(r => Math.round(r.firstTry * 100));
  const t3 = ag.totals3f;
  console.log(`${name.padEnd(40)} 完走 ${ag.cleared}/${N}${Object.keys(ag.stuckAt).length ? '（行き詰まり ' + JSON.stringify(ag.stuckAt) + '）' : ''} | 初回% ${ft.join(' ')} | やり直し ${ag.totals.retries.toFixed(2)} 難破 ${ag.totals.wrecks.toFixed(1)} | 最大光 中央 ${ag.totals.bestShotMed} | 回転 ${t3.flips.toFixed(0)} 圧縮 ${t3.removes.toFixed(1)} 鏡 ${t3.finalMirrors.toFixed(1)} 集光 ${t3.finalCols.toFixed(1)} レンズ ${t3.finalLens.toFixed(1)} | ゾロ目 ${(100 * t3.zoroShots / Math.max(1, t3.shots)).toFixed(0)}% | ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
}
