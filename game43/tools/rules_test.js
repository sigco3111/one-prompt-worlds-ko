// しおまち便 ― 規則の確認（潮・航路・港の条件・ふしぎの見つけやすさ）
//   node tools/rules_test.js
// ゲーム本体と同じ js/sim.js を読み込み、決まりごとが設計どおりに働くかを調べる。
const path = require('path');
const base = path.join(__dirname, '..', 'js');
for (const f of ['core.js', 'world.js', 'sim.js', 'days.js']) require(path.join(base, f));
const SM = globalThis.SM;
SM.W.prepare();
const U = SM.U, Sim = SM.Sim, W = SM.W;

let pass = 0, fail = 0;
function check(name, ok, info) {
  if (ok) pass++; else fail++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  … ' + info : ''));
}
const fmt = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');

// 1) ひらけた航路では「先に出た舟が先に着く」（待っても早くはならない）
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  let bad = 0, n = 0;
  for (const e of W.edges) {
    if (e.kind !== 'open' || e.shoal || e.whirl) continue;
    for (const dir of [1, -1]) {
      let prev = -1;
      for (let t = day.start; t < day.end; t++) {
        const r = Sim.travel(ctx, e.id, dir, t);
        if (r.blocked) continue;
        n++;
        if (r.t1 < prev) bad++;
        prev = r.t1;
      }
    }
  }
  check('day' + day.id + ' ひらけた航路は追い越しが起きない', bad === 0, n + ' 通り中 ' + bad + ' 件');
}

// 2) 瀬戸は逆潮が強いと通れず、潮がゆるむと通れる
{
  const day = SM.DAYS[0], ctx = Sim.makeCtx(day);
  const straits = W.edges.filter((e) => e.kind === 'strait' && !e.whirl);
  for (const e of straits) {
    let blocked = 0, open = 0;
    for (const dir of [1, -1]) for (let t = day.start; t < day.end; t += 5) {
      const r = Sim.travel(ctx, e.id, dir, t);
      if (r.blocked && r.blocked.reason === 'strong') blocked++; else if (!r.blocked) open++;
    }
    check('瀬戸「' + (e.name || e.id) + '」は時刻で通れたり通れなかったりする', blocked > 0 && open > 0, '通れる ' + open + '／逆潮で通れない ' + blocked);
  }
}

// 3) 渦の瀬戸は潮止まりの前後だけ通れる
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  for (const e of W.edges.filter((x) => x.whirl)) {
    if (!day.nodes.includes(e.a) || !day.nodes.includes(e.b)) continue;
    const okT = [];
    for (const dir of [1, -1]) for (let t = day.start; t < day.end; t++) {
      const r = Sim.travel(ctx, e.id, dir, t);
      if (!r.blocked) okT.push({ t, dir, f: Math.abs(Sim.flowAt(ctx, t) / ctx.S) });
    }
    const allNearSlack = okT.every((o) => {
      // 渦の地点を通るときの流れが小さいこと
      const tw = Sim.whirlTime(ctx, { e: e.id, dir: o.dir, t0: o.t, t1: Sim.travel(ctx, e.id, o.dir, o.t).t1 });
      return Math.abs(e.C * Sim.flowAt(ctx, tw)) <= e.whirl.max + 1e-9;
    });
    const share = okT.length / (2 * (day.end - day.start));
    check('day' + day.id + ' 渦「' + (e.name || e.id) + '」は潮のゆるむ時だけ通れる', okT.length > 0 && allNearSlack && share < 0.5, '通れる出航時刻の割合 ' + (share * 100).toFixed(1) + '%');
  }
}

// 4) 塩浜の港は干潮で干上がり、鈴の砂州は潮位で役目が変わる
{
  const day = SM.DAYS[2], ctx = Sim.makeCtx(day);
  let dry = 0, wet = 0, land = 0, sunk = 0, bar = 0, over = 0;
  for (let t = day.start; t < day.end; t++) {
    const h = Sim.heightAt(ctx, t);
    const d = Sim.canDepart(ctx, 'shio', t).ok;
    if (!d) { dry++; if (h >= W.nodes.shio.dry) wet = -1e9; } else wet++;
    const a = Sim.canArrive(ctx, 'suzu', t).ok, p = Sim.canPass(ctx, 'suzu', t).ok;
    if (a) land++; else sunk++;
    if (p) over++; else bar++;
    if (a && h > W.nodes.suzu.land) sunk = -1e9;
    if (p && h < W.nodes.suzu.pass) bar = -1e9;
  }
  check('三日目 塩浜の港は潮位が低いと出入りできない', dry > 0 && wet > 0, '干上がり ' + dry + ' 分');
  check('三日目 砂州は引くと舟をつけられ、満ちると越えられる', land > 0 && sunk > 0 && over > 0 && bar > 0, '上陸できる ' + land + ' 分／越えられる ' + over + ' 分');
}

// 5) 各日のふしぎが見つけられるか（荷は考えず、港で待つ・出航するを全部ためす）
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  const found = {};
  const seen = new Set();
  let q = [Sim.newState(ctx)];
  let steps = 0;
  while (q.length && steps < 40000) {
    const nq = [];
    for (const st of q) {
      steps++;
      for (const id in st.tre) found[id] = found[id] || st.tre[id];
      const k = st.node + '|' + Math.floor(st.t / 10) + '|' + Object.keys(st.tre).sort().join(',');
      if (seen.has(k)) continue;
      seen.add(k);
      if (st.t + 10 <= ctx.end && Sim.canWait(ctx, st.node)) { const w = Sim.wait(ctx, st, st.t + 10); if (w.ok) nq.push(w.st); }
      for (const to of day.nodes) {
        if (to === st.node) continue;
        const r = Sim.sail(ctx, st, to, st.t);
        if (r.ok) nq.push(r.st);
      }
    }
    q = nq;
  }
  for (const tr of day.treasures || []) {
    check('day' + day.id + ' ふしぎ「' + tr.w + '」は見つけられる', found[tr.id] != null, found[tr.id] != null ? 'はじめて見つかる時刻 ' + fmt(found[tr.id]) : '見つからない');
  }
}

// 6) 本便は、潮の暦の★どおりに一件ずつ回るだけで届く（遅くなっても負けにはならない）
const { ordered, optimal } = require('./solve_lib.js');
for (const day of SM.DAYS) {
  const ctx = Sim.makeCtx(day);
  const b = ordered(ctx, 'bars');
  const o = optimal(ctx);
  const best = o.all || o.best;
  check('day' + day.id + ' ★どおりの手順で本便が届く', b.sc.s.allMain, '本便 ' + b.sc.s.mainDone + '/' + b.sc.s.main + '、寄り道 ' + b.sc.s.sideDone + '/' + b.sc.s.side);
  check('day' + day.id + ' すべての荷を三つ星の目安までに届けられる', best.sc.s.all && best.sc.s.finish <= day.par, '最善 ' + fmt(best.sc.s.finish) + '／目安 ' + fmt(day.par));
}

console.log('\n' + pass + ' 件合格、' + fail + ' 件不合格');
process.exit(fail ? 1 : 0);
