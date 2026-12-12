// プレイヤー勢力の季ごとの様子を出す：node tools/trace.js --fac oda --turns 20
const { load } = require('./load');
const TT = load(); require('./bot');
const W = TT.W, E = TT.E;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fac = opt('fac', 'oda'), turns = +opt('turns', 20), seed = +opt('seed', 1);
const S = W.newGame(fac, { seed });
TT.BOT.setup(S);
const f = S.factions[fac];
for (let i = 0; i < turns; i++) {
  const brep = TT.BOT.play(S) || [];
  const b = E.budget(S, f);
  const rep = brep.concat(TT.T.endTurn(S));
  const wars = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive);
  const arm = W.armiesOf(S, fac).map(a => `${TT.GRAPH.names[a.at]}:${W.men(a).toFixed(1)}${a.path.length ? '→' + TT.GRAPH.names[a.path[a.path.length - 1]] : ''}`).join(' ');
  const sieges = S.cities.filter(c => c.siege && W.top(S, c.siege.fac) === fac).map(c => `${c.n}(壁${c.wall}/守${c.gar.toFixed(1)} t${c.siege.t})`).join(' ');
  const ev = rep.filter(r => ['capture', 'battle', 'vassal', 'annex', 'war', 'peace', 'assault'].includes(r.type) && JSON.stringify(r).includes('"' + fac + '"')).map(r => r.type + (r.city !== undefined ? ':' + S.cities[r.city].n : '') + (r.win ? ':' + r.win : '')).join(' ');
  console.log(`${W.dateStr(S.turn - 1)} 都市${f.stat.cities} 金${Math.round(f.gold)}(+${Math.round(b.gold - b.upGold)}) 糧${Math.round(f.food)}(${Math.round(b.food - b.upFood)}) 兵${f.stat.men.toFixed(1)} 動員${f.man.toFixed(1)}/${b.manCap.toFixed(0)} 交易${S.routes.filter(r => r.fac === fac).length} 戦:${wars.join(',')}`);
  console.log('   軍 ' + arm + (sieges ? ' | 包囲 ' + sieges : '') + (ev ? ' | ' + ev : ''));
}
