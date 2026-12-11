// 世界を AI だけで走らせて、ようすを見る（遊ぶ人の国も AI が動かす）
// node tools/sim_run.js [player] [seed] [turns] [--quiet]
const MM = require('./load.js');
MM.ensureWorld();
const D = MM.DATA, Sim = MM.Sim;
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const quiet = process.argv.includes('--quiet');
const player = args[0] || 'kamakura';
const seed = +(args[1] || 12345);
const turns = +(args[2] || 80);
const t0 = Date.now();
const S = Sim.newGame(player, seed);
let battles = 0, caps = 0, wars = 0;
const tTurn = [];
for (let t = 0; t < turns && !S.over; t++) {
  const s0 = Date.now();
  MM.AI.turn(S, S.player);
  for (const p of S.pending.slice()) Sim.answer(S, p.id, p.kind === 'peace' || p.kind === 'ally');
  const r = Sim.endTurn(S);
  tTurn.push(Date.now() - s0);
  battles += r.battles.length;
  caps += r.battles.filter(b => b.res === 'win' || b.res === 'surrender').length;
  wars += r.ev.filter(e => e.k === 'war').length;
  if (!quiet && (S.turn % 20 === 0 || S.over)) report();
}
function report() {
  console.log('==== ' + MM.dateStr(S.turn) + ' (turn ' + S.turn + ') battles ' + battles + ' captures ' + caps + ' wars ' + wars);
  const rk = Sim.ranking(S).slice(0, 14);
  for (const x of rk) {
    const F = S.fac[x.f];
    const tr = S.armies.filter(a => a.f === x.f).reduce((s, a) => s + Sim.armyTroops(a), 0);
    const inc = F.lastInc || {};
    console.log((x.f + '            ').slice(0, 12), 'c', String(x.nc).padStart(2), 'score', String(x.s).padStart(4), 'gold', String(Math.round(F.gold)).padStart(5), 'inc', String(inc.gold).padStart(4), 'food', String(Math.round(F.food)).padStart(4), '(' + inc.food + ')', 'troops', MM.fmt1(tr).padStart(5), 'boons', Sim.boons(S, x.f), 'title', D.titles[F.title].n, 'wars', Sim.enemies(S, x.f).join(','));
  }
  const dead = Object.keys(S.fac).filter(f => !S.fac[f].alive);
  console.log('dead:', dead.join(' '), '| free cities', S.cities.filter(c => c.o === 'free').length, '| trades', S.trades.length);
}
if (quiet) report();
console.log('player', player, 'over', JSON.stringify(S.over), 'ms', Date.now() - t0, 'max turn ms', Math.max(...tTurn), 'avg', Math.round(tTurn.reduce((a, b) => a + b, 0) / tTurn.length));
const imp = S.log.filter(l => l.imp >= 1).slice(-25);
if (!quiet) for (const l of imp) console.log(MM.dateStr(l.t), l.text);
