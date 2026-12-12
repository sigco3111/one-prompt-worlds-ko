// 難しさの比べ：node tools/compare.js [turns] [seeds]
// 5つの勢力を同じ自動操作（bot.js）で遊ばせ、都市の数・失った都市・功業の時期を並べる
const { execFileSync } = require('child_process');
const path = require('path');
const turns = +(process.argv[2] || 80), seeds = +(process.argv[3] || 3);
const facs = (process.argv[4] || 'oda,shimazu,ming,ottoman,portugal').split(',');
const botOpt = { gifts: process.argv.includes('--gifts') };
const { load } = require('./load');
const TT = load(); require('./bot');
const W = TT.W;
const out = [];
for (const fac of facs) {
  for (let seed = 1; seed <= seeds; seed++) {
    const S = W.newGame(fac, { seed: seed * 7919 });
    TT.BOT.setup(S);
    const f = S.factions[fac];
    const c0 = f.stat.cities, p0 = Math.round(f.stat.pop);
    const snap = {};
    let lost = 0, lost40 = 0, minR = 99, dead = -1;
    for (let t = 1; t <= turns; t++) {
      const rep = (TT.BOT.play(S, botOpt) || []).concat(TT.T.endTurn(S));
      for (const r of rep) if (r.type === 'capture' && r.from === fac) { lost++; if (t <= 40) lost40++; }
      if (!f.alive && dead < 0) dead = t;
      if ([20, 40, 60, 80, 120].includes(t)) snap[t] = W.citiesOf(S, fac).length + '/' + Object.values(S.factions).filter(g => g.alive && g.over === fac).reduce((s, g) => s + g.stat.cities, 0);
      // 最も強い敵（戦争中）との力の比
      if (t <= 20) {
        const TD = TT.D;
        const my = TD.blocPower(S, fac);
        for (const o in f.rel) if (f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive) minR = Math.min(minR, my / Math.max(0.5, TD.blocPower(S, o)));
      }
      if (!f.alive) break;
    }
    const feats = S.feats[fac] || {};
    out.push({ fac, seed, c0, p0, snap, lost, minR: minR === 99 ? '-' : minR.toFixed(2), dead, pop: Math.round(f.stat.pop), men: Math.round(f.stat.men), feats });
    const fs = Object.entries(feats).sort((a, b) => a[1] - b[1]).map(([k, v]) => k + '@' + v).join(' ');
    console.log([fac, seed, 'start', c0, 'cities(own/vassal) t20', snap[20], 't40', snap[40], 't60', snap[60], 't80', snap[80], 'lost<=t40', lost40, 'lost', lost, 'minRatio<=t20', out[out.length - 1].minR, dead >= 0 ? 'DEAD@' + dead : '', '|', fs].join(' '));
  }
}
