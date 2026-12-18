// 五日目の灯籠のできあがり時刻を変えて、何個まで届けられるかを見る（設計用）
const { optimal, ordered, greedy } = require('./solve_lib.js');
const SM = globalThis.SM, U = SM.U, Sim = SM.Sim, W = SM.W;
const day = SM.DAYS[4];
const base = JSON.parse(JSON.stringify(day.requests));
function trial(label, patch) {
  day.requests = JSON.parse(JSON.stringify(base));
  for (const r of day.requests) { if (patch[r.id] !== undefined) r.ready = patch[r.id]; if (patch[r.id + 'from']) r.from = patch[r.id + 'from']; }
  const ctx = Sim.makeCtx(day);
  const o = optimal(ctx);
  const b = o.best;
  const show = (res) => res.hist.map((h) => U.fmt(h.dep) + '→' + W.nodes[h.to].name + U.fmt(h.arr) + '[' + h.via + ']').join(' ');
  console.log(label, 'best: side ' + b.sc.s.sideDone + '/4 finish ' + U.fmt(b.sc.s.finish), o.all ? 'ALL ' + U.fmt(o.all.sc.s.finish) : '');
  console.log('   ', show(o.all || b));
  const nv = ordered(ctx, 'bars');
  console.log('    bars side ' + nv.sc.s.sideDone + ' main ' + nv.sc.s.mainDone + ' | greedy side ' + greedy(ctx).sc.s.sideDone);
}
trial('l5@shiomi 15:00', { l5from: 'shiomi', l5: 900 });
trial('l5@shiomi 16:00', { l5from: 'shiomi', l5: 960 });
trial('l5@shiomi 16:30', { l5from: 'shiomi', l5: 990 });
trial('l5@funa none', { l5: null });
