// しおまち便 ― 解法探索とボット（設計・検証用）
//   node tools/solve.js [day|all] [--v]
// 方針：
//   optimal … 状態探索（港・荷の状態ごとに最も早い時刻だけ残す）。出航時刻は「それより前に出るより早く着く」ものだけを候補にする。
//   naive   … 依頼の並び順に、いま出られるならすぐ出る（潮を見ない人）。
//   bars    … 依頼の並び順に、潮の暦でいちばん早く着く出航時刻を選ぶ（一件ずつ最善）。
//   greedy  … いま動ける行き先のうち、いちばん早く着ける所へ行く（順番も時刻も目先で選ぶ）。
// ボットが知る情報：航路の到着時刻（ゲームの予測線・潮の暦と同じ）。途中の港で待つ工夫は optimal だけが使う。
const path = require('path');
const base = path.join(__dirname, '..', 'js');
for (const f of ['core.js', 'world.js', 'sim.js', 'days.js']) require(path.join(base, f));
const SM = globalThis.SM;
SM.W.prepare();
const U = SM.U, Sim = SM.Sim, W = SM.W;

function key(st) { return st.node + '|' + Object.keys(st.req).sort().map((k) => st.req[k][0]).join('') + (st.landed ? 'L' : ''); }
function score(ctx, st) {
  const s = Sim.summary(ctx, st);
  return { s, v: s.mainDone * 1e6 + s.sideDone * 1e4 - (s.finish - ctx.day.start) / 100 };
}

function departures(ctx, st, target) {
  const canWait = Sim.canWait(ctx, st.node);
  const sch = Sim.schedule(ctx, st.node, target, st.t, ctx.end, canWait);
  const out = [];
  let bestA = Infinity;
  for (const s of sch) {
    if (s.arrive < 0) continue;
    if (s.arrive < bestA) { out.push(s); bestA = s.arrive; }
  }
  // ここで受け取れる荷ができあがるのを待ってから出る案も入れる
  for (const r of ctx.day.requests) {
    if (st.req[r.id] !== 'wait' || r.from !== st.node || !r.ready || r.ready <= st.t) continue;
    const s = sch.find((x) => x.dep >= r.ready && x.arrive >= 0);
    if (s && out.indexOf(s) < 0) out.push(s);
  }
  return out;
}

function targetsOf(ctx, st, withCoves) {
  const T = new Set();
  for (const r of ctx.day.requests) {
    const s = st.req[r.id];
    if (s === 'wait') T.add(r.from);
    if (s === 'carry') T.add(r.to);
  }
  for (const tr of ctx.day.treasures || []) if (!st.tre[tr.id] && tr.node) T.add(tr.node);
  if (withCoves) for (const k in ctx.nodes) { const n = ctx.nodes[k]; if (n.kind === 'cove' || n.kind === 'sandbar' || n.kind === 'port') T.add(k); }
  T.delete(st.node);
  return [...T];
}

function optimal(ctx, opts) {
  opts = opts || {};
  const st0 = Sim.newState(ctx);
  const best = {};
  const open = [{ st: st0, hist: [] }];
  best[key(st0)] = st0.t;
  let bestRes = { st: st0, hist: [], sc: score(ctx, st0) };
  let bestAll = null;
  let n = 0;
  while (open.length) {
    open.sort((a, b) => a.st.t - b.st.t);
    const cur = open.shift();
    if (best[key(cur.st)] < cur.st.t) continue;
    n++;
    const sc = score(ctx, cur.st);
    if (sc.v > bestRes.sc.v) bestRes = { st: cur.st, hist: cur.hist, sc };
    if (sc.s.all && (!bestAll || sc.s.finish < bestAll.sc.s.finish)) bestAll = { st: cur.st, hist: cur.hist, sc };
    if (sc.s.all) continue;
    for (const tg of targetsOf(ctx, cur.st, true)) {
      for (const d of departures(ctx, cur.st, tg)) {
        const r = Sim.sail(ctx, cur.st, tg, d.dep);
        if (!r.ok) continue;
        const k = key(r.st);
        if (best[k] != null && best[k] <= r.st.t) continue;
        best[k] = r.st.t;
        open.push({ st: r.st, hist: cur.hist.concat([{ to: tg, dep: d.dep, arr: r.st.t, via: r.plan.legs.map((g) => g.to).join('>') }]) });
      }
    }
    if (n > (opts.limit || 200000)) break;
  }
  return { best: bestRes, all: bestAll, expanded: n };
}

// 依頼の並び順に動くボット
function ordered(ctx, mode) {
  let st = Sim.newState(ctx);
  const hist = [];
  const order = ctx.day.requests.slice().sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
  for (let guard = 0; guard < 40; guard++) {
    // 次の目的地：並び順で最初の未完了の依頼
    let tg = null;
    for (const r of order) {
      const s = st.req[r.id];
      if (s === 'wait') { tg = r.from; break; }
      if (s === 'carry') { tg = r.to; break; }
    }
    if (!tg) break;
    if (tg === st.node) { // 受け取りの準備待ち
      const r = Sim.wait(ctx, st, Math.min(ctx.end, st.t + 10));
      if (!r.ok) break; st = r.st; continue;
    }
    const sch = Sim.schedule(ctx, st.node, tg, st.t, ctx.end, Sim.canWait(ctx, st.node)).filter((s) => s.arrive >= 0);
    if (!sch.length) break;
    let pick;
    if (mode === 'naive') pick = sch[0];
    else pick = sch.reduce((a, b) => (b.arrive < a.arrive ? b : a));
    const r = Sim.sail(ctx, st, tg, pick.dep);
    if (!r.ok) break;
    hist.push({ to: tg, dep: pick.dep, arr: r.st.t, via: r.plan.legs.map((g) => g.to).join('>') });
    st = r.st;
  }
  return { st, hist, sc: score(ctx, st) };
}

function greedy(ctx) {
  let st = Sim.newState(ctx);
  const hist = [];
  for (let guard = 0; guard < 40; guard++) {
    let bestMove = null;
    for (const tg of targetsOf(ctx, st, false)) {
      const sch = Sim.schedule(ctx, st.node, tg, st.t, ctx.end, Sim.canWait(ctx, st.node)).filter((s) => s.arrive >= 0);
      for (const s of sch) if (!bestMove || s.arrive < bestMove.arrive) bestMove = { tg, dep: s.dep, arrive: s.arrive };
    }
    if (!bestMove) break;
    const r = Sim.sail(ctx, st, bestMove.tg, bestMove.dep);
    if (!r.ok) break;
    hist.push({ to: bestMove.tg, dep: bestMove.dep, arr: r.st.t, via: r.plan.legs.map((g) => g.to).join('>') });
    st = r.st;
    if (Sim.summary(ctx, st).all) break;
  }
  return { st, hist, sc: score(ctx, st) };
}

module.exports = { optimal, ordered, greedy, score };
