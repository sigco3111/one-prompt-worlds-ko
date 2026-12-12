// 自動対戦の計測：node tools/sim.js --fac oda --turns 80 --seed 1 [--bot] [--quiet]
const { load } = require('./load');
const TT = load();
const W = TT.W;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const fac = opt('fac', 'oda'), turns = +opt('turns', 40), seed = +opt('seed', 1), bot = !!opt('bot', false), quiet = !!opt('quiet', false);
const t0 = Date.now();
const S = W.newGame(bot ? fac : '__none__', { seed });
if (!bot) { S.factions.__none__ = undefined; delete S.factions.__none__; }
console.log('newGame ms', Date.now() - t0, 'factions', Object.keys(S.factions).length, 'cities', S.cities.length, 'armies', Object.keys(S.armies).length);
if (bot) { require('./bot'); TT.BOT.setup(S); }
const tt = Date.now();
const tally = { cap: 0, lost: 0, vas: 0, annex: 0 };
for (let i = 0; i < turns; i++) {
  const brep = bot ? (TT.BOT.play(S) || []) : [];
  const rep = brep.concat(TT.T.endTurn(S));
  if (bot) for (const r of rep) {
    if (r.type === 'capture' && r.to === fac) tally.cap++;
    if (r.type === 'capture' && r.from === fac) tally.lost++;
    if (r.type === 'vassal' && r.over === fac) tally.vas++;
    if (r.type === 'annex' && r.a === fac) tally.annex++;
  }
  if (!quiet) {
    const caps = rep.filter(r => r.type === 'capture');
    const ev = rep.filter(r => r.type === 'event' || r.type === 'fall' || r.type === 'succession' || r.type === 'vassal');
    const line = [W.dateStr(S.turn - 1), 'cap', caps.length, 'battles', rep.filter(r => r.type === 'battle').length];
    for (const r of ev) line.push(r.type + ':' + (r.ev || r.fac || r.v || ''));
    if (caps.length || ev.length) console.log(line.join(' '));
  }
}
console.log('turn ms avg', ((Date.now() - tt) / turns).toFixed(1));
const rows = Object.values(S.factions).filter(f => f.alive && !f.ind).map(f => [f.id, f.stat.cities, Math.round(f.stat.pop), Math.round(f.stat.men), Math.round(f.gold), f.over || '', Object.keys(f.techs).length]);
rows.sort((a, b) => b[1] - a[1]);
for (const r of rows.slice(0, +opt('top', 30))) console.log(r.join('\t'));
const dead = Object.values(S.factions).filter(f => !f.alive && !f.ind).map(f => f.id);
console.log('dead', dead.join(' '));
const indAlive = Object.values(S.factions).filter(f => f.alive && f.ind).length;
console.log('independents alive', indAlive);
if (bot) console.log('TALLY', JSON.stringify(tally));
if (bot) { const f = S.factions[fac]; console.log('PLAYER', fac, 'cities', f.stat.cities, 'pop', Math.round(f.stat.pop), 'men', Math.round(f.stat.men), 'feats', JSON.stringify(S.feats[fac] || {})); }
