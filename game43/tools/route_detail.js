// しおまち便 ― ボットの手順を、通った港・待ち・受け渡しの順に書き出す（攻略メモ用）
//   node tools/route_detail.js [optimal|bars]
const path = require('path');
const base = path.join(__dirname, '..', 'js');
for (const f of ['core.js', 'world.js', 'sim.js', 'days.js']) require(path.join(base, f));
const SM = globalThis.SM; SM.W.prepare();
const Sim = SM.Sim, W = SM.W;
const plans = require('./results/plans.json');
const which = process.argv[2] || 'optimal';
const f = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  let st = Sim.newState(ctx);
  const out = [];
  for (const s of plans[day.id][which].steps) {
    const r = Sim.sail(ctx, st, s.to, s.dep);
    if (!r.ok) { out.push('失敗 ' + s.to); break; }
    if (s.dep > st.t) out.push(W.nodes[st.node].name + 'で ' + f(s.dep) + ' まで待つ');
    const legs = r.plan.legs.map((g) => W.nodes[g.to].name + ' ' + f(g.t1));
    out.push(f(s.dep) + ' 出航 → ' + legs.join(' → '));
    for (const ev of r.events) {
      if (ev.type === 'pickup' || ev.type === 'deliver') out.push('    ' + (ev.type === 'pickup' ? '受取 ' : '届け ') + Sim.reqDef(ctx, ev.id).name + '（' + W.nodes[ev.node].name + ' ' + f(ev.t) + '）');
      if (ev.type === 'treasure') out.push('    ふしぎ ' + ev.id + ' ' + f(ev.t));
    }
    st = r.st;
  }
  console.log('■ ' + day.title + '「' + day.name + '」 ' + which);
  console.log(out.join('\n'));
}
