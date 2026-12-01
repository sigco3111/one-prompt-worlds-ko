// CPU どうしの対戦で、勝率・技の使われ方・コンボの長さなどを調べる
//   node tools/sim.js [charA] [charB] [levelA] [levelB] [matches]
const HN = require('./hn_node.js');
const [, , ca = 'hibana', cb = 'hibana', la = '2', lb = '2', nm = '20'] = process.argv;
function run(a, b, lva, lvb, seed, opt) {
  const bt = new HN.Battle(HN.CHARS[a], HN.CHARS[b], { skipIntro: true, koLen: 30, stage: { shape: 'square', radius: 5.6 } });
  const ai = [new HN.AI(bt.F[0], +lva, { seed: seed * 2 + 1 }), new HN.AI(bt.F[1], +lvb, { seed: seed * 2 + 2 })];
  let frames = 0, maxStun = 0, stunRun = [0, 0];
  while (bt.phase !== 'over' && frames < 60 * 60 * 6) {
    bt.step([ai[0].think(bt), ai[1].think(bt)]);
    frames++;
    for (let i = 0; i < 2; i++) {
      const f = bt.F[i];
      const locked = ['hit', 'air', 'block', 'crush', 'parried', 'down', 'thrown'].includes(f.state);
      stunRun[i] = locked ? stunRun[i] + 1 : 0;
      if (stunRun[i] > maxStun && f.state !== 'down') maxStun = stunRun[i];
    }
  }
  return { winner: bt.matchWinner, frames, stats: bt.stats, maxStun, rounds: bt.round };
}
const N = +nm;
const agg = { wins: [0, 0], frames: 0, ko: 0, rounds: 0, hits: [0, 0], blocks: [0, 0], parries: [0, 0], clashes: 0, throws: [0, 0], ringouts: [0, 0], maxCombo: 0, maxStun: 0, use: [{}, {}], dmg: [{}, {}] };
const t0 = Date.now();
for (let s = 0; s < N; s++) {
  const r = run(ca, cb, la, lb, s + 1);
  if (r.winner >= 0) agg.wins[r.winner]++;
  agg.frames += r.frames; agg.rounds += r.rounds;
  for (const k of ['hits', 'blocks', 'parries', 'throws', 'ringouts']) for (let i = 0; i < 2; i++) agg[k][i] += r.stats[k][i];
  agg.clashes += r.stats.clashes;
  agg.maxCombo = Math.max(agg.maxCombo, ...r.stats.maxCombo);
  agg.maxStun = Math.max(agg.maxStun, r.maxStun);
  for (let i = 0; i < 2; i++) { for (const k in r.stats.moveUse[i]) agg.use[i][k] = (agg.use[i][k] || 0) + r.stats.moveUse[i][k]; for (const k in r.stats.dmgBy[i]) agg.dmg[i][k] = (agg.dmg[i][k] || 0) + r.stats.dmgBy[i][k]; }
}
console.log(`${ca}(Lv${la}) vs ${cb}(Lv${lb}) x${N}  ${(Date.now() - t0) / 1000}s`);
console.log('wins', agg.wins, 'avg match sec', (agg.frames / N / 60).toFixed(1), 'avg rounds', (agg.rounds / N).toFixed(2));
console.log('per match: hits', agg.hits.map((x) => (x / N).toFixed(1)), 'blocks', agg.blocks.map((x) => (x / N).toFixed(1)), 'parries', agg.parries.map((x) => (x / N).toFixed(2)), 'throws', agg.throws.map((x) => (x / N).toFixed(2)), 'ringouts', agg.ringouts, 'clashes', (agg.clashes / N).toFixed(2));
console.log('max combo', agg.maxCombo, 'max lock frames', agg.maxStun);
console.log('use A', JSON.stringify(agg.use[0]));
console.log('dmg A', JSON.stringify(agg.dmg[0]));
