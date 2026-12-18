// しおまち便 ― 解法探索とボットの実行（設計・検証用）
//   node tools/solve.js [day|all] [--v]
const { optimal, ordered, greedy } = require('./solve_lib.js');
const SM = globalThis.SM;
const U = SM.U, Sim = SM.Sim, W = SM.W;
function show(ctx, name, res) {
  if (!res) { console.log('  ' + name.padEnd(8), '（全件達成なし）'); return; }
  const s = res.sc.s;
  const route = res.hist.map((h) => (h.dep > (h.prevArr || 0) ? '' : '') + U.fmt(h.dep) + '→' + W.nodes[h.to].name + U.fmt(h.arr)).join('  ');
  console.log('  ' + name.padEnd(8), '本便' + s.mainDone + '/' + s.main, '寄り道' + s.sideDone + '/' + s.side, '最後の配達' + U.fmt(s.finish), 'ふしぎ' + s.tre);
  if (verbose) console.log('           ' + route);
}

const args = process.argv.slice(2);
const verbose = args.includes('--v');
const which = args.find((a) => !a.startsWith('--')) || 'all';
for (const day of SM.DAYS) {
  if (which !== 'all' && String(day.id) !== which) continue;
  const ctx = Sim.makeCtx(day);
  const sl = Sim.slacks(ctx, day.start, day.end).map((s) => U.fmt(s.t) + (s.type === 'high' ? '満' : '干')).join(' ');
  console.log('■ ' + day.title + '「' + day.name + '」 潮止まり ' + sl);
  const t0 = Date.now();
  const o = optimal(ctx);
  show(ctx, 'optimal', o.best);
  show(ctx, 'all最速', o.all);
  show(ctx, 'greedy', greedy(ctx));
  show(ctx, 'bars', ordered(ctx, 'bars'));
  show(ctx, 'naive', ordered(ctx, 'naive'));
  console.log('  （探索 ' + o.expanded + ' 状態, ' + (Date.now() - t0) + 'ms）');
}
