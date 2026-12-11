// 何本かの種で世界を走らせ、要点だけを並べる
// node tools/world_stats.js [player] [seeds...]
const MM = require('./load.js');
MM.ensureWorld();
const D = MM.DATA, Sim = MM.Sim;
const player = process.argv[2] || 'kamakura';
const seeds = process.argv.slice(3).map(Number);
if (!seeds.length) seeds.push(1, 2, 3, 4);
for (const seed of seeds) {
  const S = Sim.newGame(player, seed);
  const snap = {};
  let caps = 0;
  for (let t = 0; t < 80 && !S.over; t++) {
    MM.AI.turn(S, S.player);
    for (const p of S.pending.slice()) Sim.answer(S, p.id, p.kind === 'peace' || p.kind === 'ally');
    const r = Sim.endTurn(S);
    caps += r.battles.filter(b => b.res === 'win' || b.res === 'surrender').length;
    if (S.turn === 20 || S.turn === 40 || S.turn === 80) snap[S.turn] = { dead: Object.keys(S.fac).filter(f => !S.fac[f].alive).length, mongol: Sim.cityCount(S, 'mongol'), caps };
  }
  const rk = Sim.ranking(S).slice(0, 6).map(x => x.f + ':' + x.nc).join(' ');
  const dead = Object.keys(S.fac).filter(f => !S.fac[f].alive);
  const ann = S.log.filter(l => l.text.includes('に併合された')).length, fell = S.log.filter(l => l.text.endsWith('は滅んだ。')).length;
  console.log('seed', seed, JSON.stringify(snap), '| top', rk, '| dead', dead.length, '(annex ' + ann + ' / fall ' + fell + ')', dead.join(','));
}
