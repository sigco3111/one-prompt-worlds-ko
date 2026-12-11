// 遊ぶ人の国を、方針を変えた AI に任せて 80 季まわし、結果をくらべる
// node tools/strategy_compare.js [国id,...] [種,...]
//   passive  : 何もしない（季節を進めるだけ）
//   econ     : 交易好き・戦嫌い（pers.trade 1.0 / aggr 0.08）
//   military : 戦好き・交易は少し（pers.trade 0.2 / aggr 0.95）
//   default  : その国の本来の性格
// AI が使えるのは、遊ぶ人と同じ Sim の関数だけ。使者の申し出は、和睦・同盟だけ受ける。
const MM = require('./load.js');
MM.ensureWorld();
const Sim = MM.Sim;
const facs = (process.argv[2] || 'kamakura,song,mongol,khwarazm,france,venice').split(',');
const seeds = (process.argv[3] || '1,2,3').split(',').map(Number);
const POL = {
  passive: null,
  econ: { trade: 1.0, aggr: 0.08 },
  military: { trade: 0.2, aggr: 0.95 },
  default: 'keep'
};
const rows = [];
for (const f of facs) {
  for (const pol of Object.keys(POL)) {
    const agg = { title: 0, nc: 0, score: 0, ng: 0, nb: 0, won: 0, lost: 0, taken: 0, peaceful: 0, routes: 0, gold: 0, dead: 0, t2: 0 };
    for (const seed of seeds) {
      const S = Sim.newGame(f, seed);
      const fd = Sim.FD[f], pers0 = Object.assign({}, fd.pers);
      if (POL[pol] && POL[pol] !== 'keep') Object.assign(fd.pers, POL[pol]);
      for (let t = 0; t < 80 && !S.over; t++) {
        if (POL[pol]) MM.AI.turn(S, S.player);
        for (const p of S.pending.slice()) Sim.answer(S, p.id, p.kind === 'peace' || p.kind === 'ally');
        Sim.endTurn(S);
      }
      Object.assign(fd.pers, pers0);
      const F = S.fac[f], sc = Sim.score(S, f), st = S.stats;
      agg.title += F.title; agg.nc += sc.nc; agg.score += sc.total; agg.ng += sc.ng; agg.nb += sc.nb;
      agg.won += st.battlesWon; agg.lost += st.battlesLost; agg.taken += st.taken; agg.peaceful += st.peaceful; agg.routes += st.routes;
      agg.gold += F.gold; agg.dead += F.alive ? 0 : 1; agg.t2 += F.title >= 2 ? 1 : 0;
    }
    const n = seeds.length, r = { f, pol };
    for (const k in agg) r[k] = Math.round(agg[k] / n * 10) / 10;
    rows.push(r);
    console.log(JSON.stringify(r));
  }
}
