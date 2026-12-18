// 航路の所要時間を、出航時刻ごとに表で見る（設計用）
// node tools/analyze.js <phi> <from> <to> [v0] [S] [A] [nodes,...]
const path = require('path');
const base = path.join(__dirname, '..', 'js');
require(path.join(base, 'core.js'));
require(path.join(base, 'world.js'));
require(path.join(base, 'sim.js'));
const SM = globalThis.SM;
SM.W.prepare();
const U = SM.U, Sim = SM.Sim;

const [phiS, from, to, v0S, SS, AS, nodesS] = process.argv.slice(2);
const phi = /:/.test(phiS) ? (+phiS.split(':')[0]) * 60 + (+phiS.split(':')[1]) : +phiS;
const day = {
  id: 0, start: 360, end: 1110, startNode: from,
  tide: { P: 480, phi: phi, S: SS ? +SS : 1, A: AS ? +AS : 1 },
  boat: { v0: v0S ? +v0S : 180 },
  nodes: nodesS ? nodesS.split(',') : Object.keys(SM.W.nodes),
  requests: []
};
const ctx = Sim.makeCtx(day);
const sl = Sim.slacks(ctx, 360, 1110).map((s) => U.fmt(s.t) + (s.type === 'high' ? '満' : '干')).join(' ');
console.log('潮止まり:', sl);
for (let d = 360; d <= 1100; d += 20) {
  const r = Sim.route(ctx, from, to, d);
  const f = Sim.flowAt(ctx, d), h = Sim.heightAt(ctx, d);
  const tag = (f >= 0 ? '満' : '引') + Math.abs(f).toFixed(2) + ' h' + h.toFixed(2);
  if (r && r.ok) {
    const via = r.legs.map((g) => g.to).join('>');
    console.log(U.fmt(d), tag, '→', U.fmt(r.arrive), '(' + (r.arrive - d) + '分)', 'x' + Sim.planRatio(r).toFixed(2), via);
  } else {
    const p = Sim.partial(ctx, from, to, d);
    console.log(U.fmt(d), tag, '→ ×', r ? r.reason : '', p && p.stop ? p.stop.reason : '');
  }
}
