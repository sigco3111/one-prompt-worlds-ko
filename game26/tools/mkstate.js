// 自動プレイで途中まで進めた保存データをつくる（ブラウザの確認用）
// 使い方: node tools/mkstate.js <方針> <seed> <月> <出力.json> [--until=council|war|end]
const RF4 = require('./load.js');
require('../js/goals.js');
const { act } = require('./bot.js');
const { Sim, data: D } = RF4;
const [pol, seed, months, out] = process.argv.slice(2);
const until = (process.argv.find(a => a.startsWith('--until=')) || '').split('=')[1];
const S = Sim.newGame(+seed);
S.tut = 99;
for (let d = 0; d < +months * D.MONTH && S.phase === 'play'; d += 10) {
  act(S, pol);
  Sim.step(S, 10);
  if (until === 'council' && S.council) break;
  if (until === 'war' && Sim.isWar(S, 'player', 'march') && S.armies.some(a => a.owner === 'player' && a.mode === 'siege')) break;
}
S.ev = [];
require('fs').writeFileSync(out, Sim.save(S));
console.log('day', S.day, 'phase', S.phase, 'sphere', Sim.sphere(S, 'player').length, 'L', S.c.rievel.L, 'routes', Sim.routesOf(S, 'player').length);
