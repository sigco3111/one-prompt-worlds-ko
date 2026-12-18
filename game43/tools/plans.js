// しおまち便 ― ボットの手順を JSON に書き出す（playthrough.py が実際のクリックで再現する）
//   node tools/plans.js > tools/results/plans.json
const { optimal, ordered } = require('./solve_lib.js');
const SM = globalThis.SM, Sim = SM.Sim;
const out = {};
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  const o = optimal(ctx);
  const best = o.all || o.best;
  const bars = ordered(ctx, 'bars');
  const pick = (res) => ({ steps: res.hist.map((h) => ({ to: h.to, dep: h.dep, arr: h.arr })), main: res.sc.s.mainDone, side: res.sc.s.sideDone, finish: res.sc.s.finish });
  out[day.id] = { optimal: pick(best), bars: pick(bars) };
}
console.log(JSON.stringify(out, null, 1));
