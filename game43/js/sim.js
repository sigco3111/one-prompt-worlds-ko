/* しおまち便 ― 潮と航海のルール（描画に依存しない。node でも動く）
 *
 * 時刻はすべて「0時からの分」（整数）。
 * 潮：flow(t) = S·cos θ（＋が満ち潮）、height(t) = A·sin θ、θ = 2π(t−φ)/P
 *   満ち潮がいちばん強いのが t=φ、そこから P/4 後が満潮（潮止まり）、
 *   P/2 後に引き潮がいちばん強く、3P/4 後が干潮（潮止まり）。
 */
(function (root) {
  'use strict';
  const SM = root.SM || (root.SM = {});
  const U = SM.U, W = SM.W;

  const Sim = {};
  Sim.VMIN = 36;     // ふつうの海で逆潮のときの最低速度（px/時）
  Sim.VPASS = 40;    // 瀬戸で、これより遅くなると進めない（px/時）
  Sim.TMAX = 1800;   // 表の長さ（分）
  Sim.SLOT = 10;     // 出航時刻の刻み（分）

  // ───────── 一日の準備 ─────────
  Sim.makeCtx = function (day, opts) {
    opts = opts || {};
    const tide = day.tide;
    const ctx = {
      day: day,
      P: tide.P, phi: tide.phi, S: tide.S || 1, A: tide.A || 1,
      v0: opts.v0 || day.boat.v0,
      start: day.start, end: day.end,
      nodes: {}, adj: {}, edges: {},
      flow: new Float32Array(Sim.TMAX), height: new Float32Array(Sim.TMAX),
      cache: {}
    };
    for (let t = 0; t < Sim.TMAX; t++) {
      const th = U.TAU * (t - ctx.phi) / ctx.P;
      ctx.flow[t] = ctx.S * Math.cos(th);
      ctx.height[t] = ctx.A * Math.sin(th);
    }
    const open = new Set(day.nodes);
    for (const k of day.nodes) { ctx.nodes[k] = W.nodes[k]; ctx.adj[k] = []; }
    for (const e of W.edges) {
      if (!open.has(e.a) || !open.has(e.b)) continue;
      if (day.closedEdges && day.closedEdges.indexOf(e.id) >= 0) continue;
      ctx.edges[e.id] = e;
      ctx.adj[e.a].push({ e: e.id, to: e.b, dir: 1 });
      ctx.adj[e.b].push({ e: e.id, to: e.a, dir: -1 });
    }
    return ctx;
  };

  Sim.flowAt = (ctx, t) => ctx.flow[U.clamp(Math.floor(t), 0, Sim.TMAX - 1)];
  Sim.heightAt = (ctx, t) => ctx.height[U.clamp(Math.floor(t), 0, Sim.TMAX - 1)];
  // 連続時刻（描画用）
  Sim.flowF = (ctx, t) => ctx.S * Math.cos(U.TAU * (t - ctx.phi) / ctx.P);
  Sim.heightF = (ctx, t) => ctx.A * Math.sin(U.TAU * (t - ctx.phi) / ctx.P);

  // 潮止まり（満潮・干潮）の時刻一覧
  Sim.slacks = function (ctx, t0, t1) {
    const out = [];
    const q = ctx.P / 4;
    // 満潮：φ + P/4 + kP、干潮：φ + 3P/4 + kP
    let k = Math.floor((t0 - ctx.phi) / ctx.P) - 1;
    for (; ; k++) {
      const hi = ctx.phi + q + k * ctx.P, lo = ctx.phi + 3 * q + k * ctx.P;
      if (hi > t1 && lo > t1) break;
      if (hi >= t0 && hi <= t1) out.push({ t: Math.round(hi), type: 'high' });
      if (lo >= t0 && lo <= t1) out.push({ t: Math.round(lo), type: 'low' });
    }
    out.sort((a, b) => a.t - b.t);
    return out;
  };

  // 航路上の潮（進行方向に沿った成分。＋なら追い潮）
  Sim.along = function (ctx, e, dir, t) {
    return e.C * e.fl * dir * Sim.flowAt(ctx, t);
  };

  // ───────── 一本の航路を進む ─────────
  // 戻り値 {t1, blocked:null | {reason, t, s, frac}, ratio(平均の速さ倍率)}
  Sim.travel = function (ctx, eid, dir, t0) {
    const key = eid + (dir > 0 ? '+' : '-');
    let tab = ctx.cache[key];
    if (!tab) tab = ctx.cache[key] = new Array(Sim.TMAX);
    if (t0 >= 0 && t0 < Sim.TMAX && tab[t0]) return tab[t0];
    const r = Sim.integrate(ctx, eid, dir, t0, null);
    if (t0 >= 0 && t0 < Sim.TMAX) tab[t0] = r;
    return r;
  };

  // samples を渡すと、毎分の位置 s を記録する（アニメーション用）
  Sim.integrate = function (ctx, eid, dir, t0, samples) {
    const e = W.edgeById[eid];
    const L = e.len;
    const v0 = ctx.v0;
    let s = 0, t = t0, k = 0;
    const strait = e.kind === 'strait';
    let wPos = -1, shPos = -1;
    if (e.whirl) wPos = (dir > 0 ? e.whirl.at : 1 - e.whirl.at) * L;
    if (e.shoal) shPos = (dir > 0 ? e.shoal.at : 1 - e.shoal.at) * L;
    let wDone = wPos < 0, shDone = shPos < 0;
    let minRatio = 99, sumRatio = 0;
    if (samples) samples.push(0);
    while (true) {
      if (t >= Sim.TMAX - 1 || k > 900) return { t1: -1, blocked: { reason: 'long', t: t, s: s, frac: s / L } };
      const c = e.C * e.fl * dir * ctx.flow[t];
      let v = v0 + c;
      if (strait && v < Sim.VPASS) return { t1: -1, blocked: { reason: 'strong', t: t, s: s, frac: s / L } };
      if (v < Sim.VMIN) v = Sim.VMIN;
      const ds = v / 60;
      const r = v / v0;
      if (r < minRatio) minRatio = r;
      sumRatio += r;
      // 渦・浅瀬の地点を通る瞬間の確認
      if (!wDone && s + ds >= wPos) {
        if (Math.abs(e.C * ctx.flow[t]) > e.whirl.max) return { t1: -1, blocked: { reason: 'whirl', t: t, s: wPos, frac: wPos / L } };
        wDone = true;
      }
      if (!shDone && s + ds >= shPos) {
        if (ctx.height[t] < e.shoal.h) return { t1: -1, blocked: { reason: 'shoal', t: t, s: shPos, frac: shPos / L } };
        shDone = true;
      }
      if (s + ds >= L) {
        const fr = (L - s) / ds;
        k += 1;
        const t1 = t0 + Math.max(1, Math.ceil(k - 1 + fr - 1e-9));
        if (samples) { while (samples.length < t1 - t0) samples.push(Math.min(L, s + ds * (samples.length - k + 1))); samples.push(L); }
        return { t1: t1, blocked: null, ratio: sumRatio / k, minRatio: minRatio };
      }
      s += ds; t += 1; k += 1;
      if (samples) samples.push(s);
    }
  };

  // ───────── 港・砂州の条件 ─────────
  Sim.canDepart = function (ctx, node, t) {
    const n = W.nodes[node];
    if (n.dry != null && Sim.heightAt(ctx, t) < n.dry) return { ok: false, reason: 'dry' };
    return { ok: true };
  };
  Sim.canArrive = function (ctx, node, t) {
    const n = W.nodes[node];
    const h = Sim.heightAt(ctx, t);
    if (n.dry != null && h < n.dry) return { ok: false, reason: 'dry' };
    if (n.kind === 'sandbar' && h > n.land) return { ok: false, reason: 'sunken' };
    return { ok: true };
  };
  Sim.canPass = function (ctx, node, t) {
    const n = W.nodes[node];
    const h = Sim.heightAt(ctx, t);
    if (n.dry != null && h < n.dry) return { ok: false, reason: 'dry' };
    if (n.kind === 'sandbar' && h < n.pass) return { ok: false, reason: 'bar' };
    return { ok: true };
  };
  // その場で待てるか（錨地）
  Sim.canWait = function (ctx, node) {
    return !!W.nodes[node].anchor;
  };

  // ───────── いちばん早く着く航路（途中では待たない）─────────
  Sim.MAXDEPTH = 7;
  Sim.route = function (ctx, from, to, dep) {
    if (from === to) return null;
    const cd = Sim.canDepart(ctx, from, dep);
    if (!cd.ok) return { ok: false, reason: cd.reason, legs: [] };
    let best = null;
    const visited = {}; visited[from] = true;
    const path = [];
    const limit = Sim.TMAX - 2;
    function dfs(node, t, depth) {
      const adj = ctx.adj[node];
      for (let i = 0; i < adj.length; i++) {
        const a = adj[i];
        if (visited[a.to]) continue;
        const tr = Sim.travel(ctx, a.e, a.dir, t);
        if (tr.blocked) continue;
        const t1 = tr.t1;
        if (t1 > limit) continue;
        if (best && t1 >= best.arrive) continue;
        const leg = { e: a.e, dir: a.dir, t0: t, t1: t1, from: node, to: a.to, ratio: tr.ratio };
        if (a.to === to) {
          if (!Sim.canArrive(ctx, a.to, t1).ok) continue;
          best = { ok: true, arrive: t1, legs: path.concat([leg]) };
          continue;
        }
        if (depth + 1 >= Sim.MAXDEPTH) continue;
        if (!Sim.canPass(ctx, a.to, t1).ok) continue;
        visited[a.to] = true; path.push(leg);
        dfs(a.to, t1, depth + 1);
        path.pop(); visited[a.to] = false;
      }
    }
    dfs(from, dep, 0);
    return best || { ok: false, reason: 'none', legs: [] };
  };

  // 潮を無視した最短距離の道（行けないときの予測線に使う）
  Sim.shortestPath = function (ctx, from, to) {
    const dist = {}, prev = {}, done = {};
    for (const k in ctx.nodes) dist[k] = Infinity;
    dist[from] = 0;
    while (true) {
      let u = null, best = Infinity;
      for (const k in ctx.nodes) if (!done[k] && dist[k] < best) { best = dist[k]; u = k; }
      if (u == null || u === to) break;
      done[u] = true;
      for (const a of ctx.adj[u]) {
        const d = dist[u] + W.edgeById[a.e].len;
        if (d < dist[a.to]) { dist[a.to] = d; prev[a.to] = { from: u, e: a.e, dir: a.dir }; }
      }
    }
    if (dist[to] === Infinity) return null;
    const legs = [];
    let cur = to;
    while (cur !== from) { const p = prev[cur]; legs.unshift({ e: p.e, dir: p.dir, from: p.from, to: cur }); cur = p.from; }
    return legs;
  };

  // 行けないとき：最短距離の道をたどり、どこで止まるか
  Sim.partial = function (ctx, from, to, dep) {
    const legs = Sim.shortestPath(ctx, from, to);
    if (!legs) return null;
    const cd = Sim.canDepart(ctx, from, dep);
    if (!cd.ok) return { legs: [], stop: { reason: cd.reason, node: from, t: dep } };
    let t = dep;
    const out = [];
    for (let i = 0; i < legs.length; i++) {
      const g = legs[i];
      const tr = Sim.travel(ctx, g.e, g.dir, t);
      if (tr.blocked) {
        out.push({ e: g.e, dir: g.dir, from: g.from, to: g.to, t0: t, t1: tr.blocked.t, cut: tr.blocked.frac });
        return { legs: out, stop: { reason: tr.blocked.reason, e: g.e, frac: tr.blocked.frac, t: tr.blocked.t } };
      }
      out.push({ e: g.e, dir: g.dir, from: g.from, to: g.to, t0: t, t1: tr.t1, ratio: tr.ratio });
      t = tr.t1;
      const last = i === legs.length - 1;
      const chk = last ? Sim.canArrive(ctx, g.to, t) : Sim.canPass(ctx, g.to, t);
      if (!chk.ok) return { legs: out, stop: { reason: chk.reason, node: g.to, t: t } };
    }
    return { legs: out, stop: null, arrive: t };
  };

  // 出航時刻ごとの到着（潮の暦の棒グラフ）
  Sim.schedule = function (ctx, from, to, tNow, tEnd, canWaitHere) {
    const out = [];
    const first = tNow;
    const slots = [first];
    if (canWaitHere) {
      let s = Math.ceil((tNow + 1) / Sim.SLOT) * Sim.SLOT;
      for (; s <= tEnd; s += Sim.SLOT) slots.push(s);
    }
    for (const d of slots) {
      const r = Sim.route(ctx, from, to, d);
      if (r && r.ok && r.arrive <= tEnd) out.push({ dep: d, arrive: r.arrive, dur: r.arrive - d, ratio: Sim.planRatio(r) });
      else out.push({ dep: d, arrive: -1, dur: -1, reason: r ? (r.ok ? 'late' : r.reason) : 'none' });
    }
    return out;
  };
  Sim.planRatio = function (r) {
    let sum = 0, n = 0;
    for (const g of r.legs) { sum += (g.ratio || 1) * (g.t1 - g.t0); n += g.t1 - g.t0; }
    return n ? sum / n : 1;
  };

  // ───────── 一日の状態 ─────────
  Sim.newState = function (ctx) {
    const day = ctx.day;
    const st = { day: day.id, t: day.start, node: day.startNode, req: {}, doneAt: {}, tre: {}, track: [], ended: false, landed: false };
    for (const r of day.requests) st.req[r.id] = r.from ? 'wait' : 'carry';
    Sim.arriveAt(ctx, st, st.node, st.t, [], true);
    return st;
  };
  Sim.reqDef = (ctx, id) => ctx.day.requests.find((r) => r.id === id);

  // 時刻 t にノード node に着いた（または通った）ときの出来事
  Sim.arriveAt = function (ctx, st, node, t, events, stop) {
    const day = ctx.day;
    for (const r of day.requests) {
      const s = st.req[r.id];
      if (s === 'carry' && r.to === node && (r.until == null || t <= r.until)) {
        st.req[r.id] = 'done'; st.doneAt[r.id] = t;
        events.push({ type: 'deliver', id: r.id, node: node, t: t });
      }
    }
    for (const r of day.requests) {
      const s = st.req[r.id];
      if (s === 'wait' && r.from === node && t >= (r.ready || 0) && (r.until == null || t <= r.until)) {
        st.req[r.id] = 'carry';
        events.push({ type: 'pickup', id: r.id, node: node, t: t });
      }
    }
    Sim.checkTreasures(ctx, st, node, null, t, events);
  };

  Sim.treasureOk = function (ctx, tr, t) {
    const c = tr.cond || {};
    const h = Sim.heightAt(ctx, t), f = Sim.flowAt(ctx, t) / ctx.S;
    if (c.hMax != null && h > c.hMax) return false;
    if (c.hMin != null && h < c.hMin) return false;
    if (c.slack != null && Math.abs(f) > c.slack) return false;
    if (c.flowMin != null && Math.abs(f) < c.flowMin) return false;
    if (c.flood && f <= 0) return false;
    if (c.ebb && f >= 0) return false;
    if (c.tMin != null && t < c.tMin) return false;
    if (c.tMax != null && t > c.tMax) return false;
    return true;
  };
  Sim.checkTreasures = function (ctx, st, node, edge, t, events) {
    const list = ctx.day.treasures || [];
    for (const tr of list) {
      if (st.tre[tr.id]) continue;
      if (node && tr.node !== node) continue;
      if (edge && tr.edge !== edge) continue;
      if (!node && !edge) continue;
      if (Sim.treasureOk(ctx, tr, t)) {
        st.tre[tr.id] = t;
        events.push({ type: 'treasure', id: tr.id, node: node, edge: edge, t: t });
      }
    }
  };

  // 期限切れ
  Sim.expire = function (ctx, st, t, events) {
    for (const r of ctx.day.requests) {
      const s = st.req[r.id];
      if ((s === 'wait' || s === 'carry') && r.until != null && t > r.until) {
        st.req[r.id] = 'late';
        events.push({ type: 'late', id: r.id, t: r.until });
      }
    }
  };

  // 待つ（この場で時間を進める）
  Sim.wait = function (ctx, st0, until) {
    const st = U.deepClone(st0);
    const events = [];
    if (until <= st.t) return { ok: true, st: st, events: events };
    if (!Sim.canWait(ctx, st.node)) return { ok: false, reason: 'noanchor' };
    if (until > ctx.end) return { ok: false, reason: 'sunset' };
    const t0 = st.t;
    for (let t = t0 + 1; t <= until; t++) {
      Sim.expire(ctx, st, t, events);
      // 待っているあいだに受け取れるようになる荷・見つかるふしぎ
      for (const r of ctx.day.requests) {
        if (st.req[r.id] === 'wait' && r.from === st.node && t >= (r.ready || 0) && (r.until == null || t <= r.until)) {
          st.req[r.id] = 'carry'; events.push({ type: 'pickup', id: r.id, node: st.node, t: t });
        }
      }
      Sim.checkTreasures(ctx, st, st.node, null, t, events);
    }
    st.track.push({ wait: true, node: st.node, t0: t0, t1: until });
    st.t = until;
    return { ok: true, st: st, events: events };
  };

  // 出航（待ってから航路をたどる）
  Sim.sail = function (ctx, st0, target, dep) {
    let st = st0, events = [];
    if (dep < st0.t) dep = st0.t;
    if (dep > st0.t) {
      const w = Sim.wait(ctx, st0, dep);
      if (!w.ok) return w;
      st = w.st; events = w.events;
    } else st = U.deepClone(st0);
    const plan = Sim.route(ctx, st.node, target, dep);
    if (!plan || !plan.ok) return { ok: false, reason: plan ? plan.reason : 'none' };
    if (plan.arrive > ctx.end) return { ok: false, reason: 'sunset' };
    for (let i = 0; i < plan.legs.length; i++) {
      const g = plan.legs[i];
      const e = W.edgeById[g.e];
      // 航路の上のふしぎ（渦の瀬戸は渦の地点、それ以外は航路のなかほど）
      const tw = e.whirl ? Sim.whirlTime(ctx, g) : Math.round((g.t0 + g.t1) / 2);
      if (tw != null) Sim.checkTreasures(ctx, st, null, g.e, tw, events);
      for (let t = g.t0 + 1; t <= g.t1; t++) Sim.expire(ctx, st, t, events);
      st.track.push({ e: g.e, dir: g.dir, t0: g.t0, t1: g.t1, from: g.from, to: g.to });
      st.t = g.t1; st.node = g.to;
      events.push({ type: i === plan.legs.length - 1 ? 'arrive' : 'pass', node: g.to, t: g.t1 });
      Sim.arriveAt(ctx, st, g.to, g.t1, events, i === plan.legs.length - 1);
    }
    return { ok: true, st: st, events: events, plan: plan };
  };

  // 航路で渦の地点を通る時刻
  Sim.whirlTime = function (ctx, g) {
    const e = W.edgeById[g.e];
    if (!e.whirl) return null;
    const samples = [];
    Sim.integrate(ctx, g.e, g.dir, g.t0, samples);
    const wPos = (g.dir > 0 ? e.whirl.at : 1 - e.whirl.at) * e.len;
    for (let i = 0; i < samples.length; i++) if (samples[i] >= wPos) return g.t0 + Math.max(0, i - 1);
    return g.t1;
  };

  // ───────── 結果 ─────────
  Sim.summary = function (ctx, st) {
    let main = 0, mainDone = 0, side = 0, sideDone = 0, finish = ctx.day.start;
    for (const r of ctx.day.requests) {
      if (r.main) { main++; if (st.req[r.id] === 'done') mainDone++; }
      else { side++; if (st.req[r.id] === 'done') sideDone++; }
      if (st.req[r.id] === 'done') finish = Math.max(finish, st.doneAt[r.id]);
    }
    const tre = Object.keys(st.tre).length;
    return { main, mainDone, side, sideDone, finish, tre, allMain: mainDone === main, all: mainDone === main && sideDone === side };
  };

  SM.Sim = Sim;
  if (typeof module !== 'undefined' && module.exports) module.exports = SM;
})(typeof window !== 'undefined' ? window : globalThis);
