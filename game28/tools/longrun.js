// 長い自動対戦：node tools/longrun.js <fac> <turns> [seed]  統一後の国力と海外への広がりを見る
const { load } = require('./load');
const TT = load(); require('./bot');
const W = TT.W, D = TT.D;
const fac = process.argv[2] || 'oda', turns = +(process.argv[3] || 160), seed = +(process.argv[4] || 7919);
const S = W.newGame(fac, { seed });
TT.BOT.setup(S);
const f = S.factions[fac];
let tmax = 0, tsum = 0;
for (let t = 1; t <= turns; t++) {
  const t0 = Date.now();
  TT.BOT.play(S);
  const rr = TT.T.endTurn(S);
  for (const r of rr) if (r.type === 'victory' || r.type === 'win') console.log('VICTORY', t, W.dateStr(t), JSON.stringify(r).slice(0, 120));
  const dt = Date.now() - t0; tsum += dt; tmax = Math.max(tmax, dt);
  if (t % (turns > 200 ? 40 : 20) === 0 || t === turns) {
    const own = W.citiesOf(S, fac);
    const nonJp = own.filter(c => c.cul !== 'jp' && c.cul !== 'ry').length;
    const rank = Object.values(S.factions).filter(g => g.alive && !g.over).sort((a, b) => D.blocPower(S, b.id) - D.blocPower(S, a.id)).slice(0, 5).map(g => g.s + ':' + Math.round(D.blocPower(S, g.id)) + '/' + g.stat.cities).join(' ');
    const b = TT.E.budget(S, f);
    console.log(`   収入 金${Math.round(b.gold)}（交易${Math.round(b.trade)} 貢納${Math.round(b.tribute)}） 維持${Math.round(b.upGold)} 糧${Math.round(b.food)}/${Math.round(b.upFood)} 交易路${S.routes.filter(r => r.fac === fac).length} 平均人口${(f.stat.pop / f.stat.cities).toFixed(1)}`);
    console.log(`t${t} ${W.dateStr(t)} 都市${own.length}(外地${nonJp}) 人口${Math.round(f.stat.pop)} 兵${Math.round(f.stat.men)} 金${Math.round(f.gold)} 文物${Object.keys(f.techs).length} | 上位 ${rank}`);
  }
  if (!f.alive) { console.log('滅亡', t); break; }
}
console.log('feats', JSON.stringify(S.feats[fac] || {}), 'turn ms avg', (tsum / turns).toFixed(1), 'max', tmax);
