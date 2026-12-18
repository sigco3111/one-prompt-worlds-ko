// 潮の時刻（φ）を動かして、日ごとの解き方の違いを見る（設計用）
//   node tools/sweep.js <day> [step分]
const path = require('path');
const base = path.join(__dirname, '..', 'js');
for (const f of ['core.js', 'world.js', 'sim.js', 'days.js']) require(path.join(base, f));
const SM = globalThis.SM;
SM.W.prepare();
const { optimal, ordered, greedy } = require('./solve_lib.js');
const U = SM.U, Sim = SM.Sim;
const dayId = +process.argv[2];
const step = +(process.argv[3] || 30);
const def = SM.DAYS.find((d) => d.id === dayId);
for (let phi = 0; phi < 480; phi += step) {
  const day = Object.assign({}, def, { tide: Object.assign({}, def.tide, { phi: phi }) });
  const ctx = Sim.makeCtx(day);
  const o = optimal(ctx);
  const g = greedy(ctx), b = ordered(ctx, 'bars'), n = ordered(ctx, 'naive');
  const f = (r) => r ? (r.sc.s.mainDone + '/' + r.sc.s.main + '+' + r.sc.s.sideDone + '/' + r.sc.s.side + '@' + U.fmt(r.sc.s.finish)) : '—';
  const sl = Sim.slacks(ctx, day.start, day.end).map((s) => U.fmt(s.t) + (s.type === 'high' ? '満' : '干')).join(' ');
  console.log('φ=' + U.fmt(phi).padEnd(5), sl.padEnd(22), 'opt', f(o.best).padEnd(14), 'all', (o.all ? U.fmt(o.all.sc.s.finish) : '—').padEnd(6), 'grd', f(g).padEnd(14), 'bars', f(b).padEnd(14), 'naive', f(n));
}
