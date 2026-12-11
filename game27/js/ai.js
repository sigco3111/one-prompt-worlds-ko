// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 国々の思惑（AI）
// 遊ぶ人と同じ関数（Sim.build / recruit / order / diplo …）だけを使って動く。
(function (root) {
  'use strict';
  const MM = root.MM, D = MM.DATA;
  const AI = MM.AI = {};
  const W = () => MM.World;
  const R = S => MM.rand(S);

  // 新しい君主への猶予：はじめの2年（8季）は、遊ぶ人から手を出さないかぎり、その都市を攻めない・宣戦しない
  AI.GRACE = 8;
  const graceOn = (S, f, g) => g === S.player && S.turn < AI.GRACE && !(S.fac[f].mem.hitBy && S.fac[f].mem.hitBy[g]);
  AI.turn = function (S, f) {
    const Sim = MM.Sim;
    const F = S.fac[f]; if (!F || !F.alive) return;
    const M = Sim.mods(S, f);
    const own = [];
    S.cities.forEach((c, ci) => { if (c.o === f) own.push(ci); });
    if (!own.length) return;
    const c = { S, f, F, M, fd: Sim.FD[f], own, inc: Sim.income(S, f, M) };
    c.nb = neighbors(S, f, own);
    diplomacy(c);
    c.enemies = Sim.enemies(S, f);
    learn(c);
    military(c);
    build(c);
    if (S.turn % 2 === (MM.hashStr(f) & 1)) trade(c);
  };

  function neighbors(S, f, own) {
    const set = new Set();
    for (const ci of own) for (const l of W().adj[ci]) { const o = S.cities[l.to].o; if (o !== f) set.add(o); }
    return set;
  }

  // ---------------- 外交 ----------------
  function diplomacy(c) {
    const Sim = MM.Sim, { S, f, F, fd } = c;
    const ev = S._ev;
    const pf = Sim.power(S, f);
    // 和睦
    for (const g of Sim.enemies(S, f)) {
      const will = Sim.peaceWill(S, f, g);
      if (will < 0) continue;
      if (g === S.player) { if (will > 6 && R(S) < 0.4) Sim.propose(S, f, 'peace'); continue; }
      if (Sim.peaceWill(S, g, f) >= -8) Sim.endWar(S, f, g, ev);
    }
    // 臣下を併合
    for (const v of Sim.vassalsOf(S, f)) {
      if (v === S.player || F.env <= 0) continue;
      const cd = Sim.canDiplo(S, f, v, 'annex');
      if (cd.ok && cd.accept && Sim.cityCount(S, v) <= 3 && R(S) < 0.05) Sim.diplo(S, f, v, 'annex');
    }
    // 自分が臣下なら、宗主が弱ったら離れる
    if (S.lord[f]) {
      const l = S.lord[f];
      if (S.fac[l] && Sim.power(S, l) < pf * 0.8 && R(S) < 0.2) Sim.diplo(S, f, l, 'release');
      return;
    }
    // 臣従を求める
    if (F.env > 0) {
      for (const g of c.nb) {
        if (g === 'free' || S.lord[g] || Sim.allied(S, f, g) || !S.fac[g].alive) continue;
        if (Sim.cityCount(S, g) > Math.max(3, Sim.cityCount(S, f) * 0.4)) continue;
        const ratio = pf / Math.max(1, Sim.power(S, g));
        if (ratio < 4 || R(S) > fd.pers.aggr * 0.12) continue;
        if (g === S.player) {
          if (S.turn >= 8 && (!F.mem.dem || S.turn - F.mem.dem > 16)) { Sim.propose(S, f, 'tribute'); F.mem.dem = S.turn; }
        } else Sim.diplo(S, f, g, 'tribute');
        break;
      }
    }
    // 臣従をことわられた
    if (F.mem.refused != null && S.turn - F.mem.refused <= 1) {
      F.mem.refused = null;
      if (R(S) < fd.pers.aggr && Sim.canDiplo(S, f, S.player, 'war').ok) Sim.declareWar(S, f, S.player, ev);
    }
    // 同盟
    if (F.env > 0 && R(S) < 0.25) {
      const mine = Sim.enemies(S, f);
      for (const g in S.fac) {
        if (g === f || !S.fac[g].alive || Sim.allied(S, f, g) || Sim.atWar(S, f, g) || S.lord[g]) continue;
        const common = mine.some(e => Sim.atWar(S, g, e));
        const rel = Sim.rel(S, f, g);
        // ねらう国・ねらわれている国とは組まない。好戦的な国は共通の敵がいるときだけ
        if ((fd.aim && fd.aim.includes(g)) || (Sim.FD[g] && Sim.FD[g].aim && Sim.FD[g].aim.includes(f))) continue;
        if (fd.pers.aggr >= 0.75 && !common) continue;
        if (rel < (common ? 30 : 55)) continue;
        if (g === S.player) { if (R(S) < 0.3) Sim.propose(S, f, 'ally'); break; }
        const cd = Sim.canDiplo(S, f, g, 'ally');
        if (cd.ok && Sim.alliesOf(S, f).length < 2) { Sim.diplo(S, f, g, 'ally'); break; }
      }
    }
    // 宣戦
    const wars = Sim.enemies(S, f).length;
    const cool = F.mem.lastWar != null && S.turn - F.mem.lastWar < (fd.horde ? 5 : 10);
    if (!cool && (wars === 0 || (wars === 1 && R(S) < 0.25 * fd.pers.aggr))) {
      const field = S.armies.filter(a => a.f === f).reduce((s, a) => s + Sim.armyStr(S, a), 0);
      let best = null, bs = 0;
      for (const g of c.nb) {
        if (g === 'free' || !S.fac[g].alive) continue;
        const cd = Sim.canDiplo(S, f, g, 'war');
        if (!cd.ok || Sim.allied(S, f, g) || S.lord[g] === f) continue;
        if (graceOn(S, f, g)) continue;
        const aim = fd.aim && fd.aim.includes(g);
        const rel = Sim.rel(S, f, g);
        if (rel > (aim ? 40 : 10)) continue;
        const pg = Math.max(1, Sim.power(S, g));
        const ratio = (field + pf * 0.3) / pg;
        if (ratio < (aim ? (fd.horde ? 1.1 : 1.4) : 2.2)) continue;
        const s = ratio * (aim ? 2 : 1) * (1 - rel / 100) * (g === S.player ? 0.8 : 1);
        if (s > bs) { bs = s; best = g; }
      }
      if (best && R(S) < fd.pers.aggr * 0.045 * (fd.aim && fd.aim.includes(best) ? 2.2 : 1) * (fd.horde ? 2 : 1)) { Sim.declareWar(S, f, best, ev); F.mem.lastWar = S.turn; }
    }
    // 贈り物（商いの国は強い隣国と仲よくする）
    if (F.env > 0 && F.gold > 160 && R(S) < fd.pers.trade * 0.25) {
      let best = null, bp = 0;
      for (const g of c.nb) {
        if (g === 'free' || g === S.player || !S.fac[g].alive || Sim.atWar(S, f, g)) continue;
        const pg = Sim.power(S, g);
        if (pg > pf * 0.8 && Sim.rel(S, f, g) < 45 && pg > bp) { bp = pg; best = g; }
      }
      if (best) Sim.diplo(S, f, best, 'gift');
    }
    // 独立勢力の説得
    if (F.env > 0 && F.gold > 150 && R(S) < 0.2) {
      for (const ci of c.own) for (const l of W().adj[ci]) {
        if (S.cities[l.to].o !== 'free') continue;
        const cp = Sim.canPersuade(S, f, l.to);
        if (cp.ok && cp.chance >= 0.4) { Sim.persuade(S, f, l.to); return; }
      }
    }
  }

  // ---------------- 学ぶ ----------------
  function learn(c) {
    const Sim = MM.Sim, { S, f, F, fd } = c;
    if ((F.prog[fd.sp] || 0) < D.TIERS[2]) { F.focus = fd.sp; return; }
    if (Sim.canStudy(S, f, F.focus) && (F.prog[F.focus] || 0) < D.TIERS[2]) return;
    let best = null, bp = -1;
    for (const sp of D.spheres) {
      if (!Sim.canStudy(S, f, sp.id)) continue;
      const p = F.prog[sp.id] || 0; if (p >= D.TIERS[2]) continue;
      if (p > bp) { bp = p; best = sp.id; }
    }
    if (best) F.focus = best;
  }

  // ---------------- 普請 ----------------
  function frontier(S, f, ci) {
    let s = 0;
    for (const l of W().adj[ci]) {
      const o = S.cities[l.to].o;
      if (o === f) continue;
      if (o === 'free') s += 0.5;
      else if (MM.Sim.atWar(S, f, o)) s += 2;
      else if (!MM.Sim.friendly(S, f, o)) s += 0.7;
    }
    return s;
  }
  function build(c) {
    const Sim = MM.Sim, { S, f, F, M, fd } = c;
    const reserve = c.enemies.length ? 70 : 35;
    const order = c.own.slice().sort((a, b) => S.cities[b].pop - S.cities[a].pop);
    for (const ci of order) {
      const city = S.cities[ci];
      if (city.job || city.sg) continue;
      if (F.gold < reserve + 25) break;
      const e = Sim.cityEcon(S, ci, M);
      const fr = frontier(S, f, ci);
      let best = null, bs = 0;
      for (const t of ['farm', 'pasture', 'workshop', 'market', 'barracks', 'academy', 'temple', 'port', 'wall']) {
        const cb = Sim.canBuild(S, f, ci, t, M);
        if (!cb.ok || F.gold - cb.cost < reserve) continue;
        let v = 0;
        const pop = city.pop;
        switch (t) {
          case 'farm': v = 18 + pop * 0.4 + (c.inc.food < 4 ? 30 : 0); break;
          case 'pasture': v = (e.terr === 'steppe' || e.terr === 'plains' ? 22 : 8) + (M.goods.has('horse') ? 0 : 25) + (c.inc.food < 4 ? 15 : 0); break;
          case 'workshop': v = 24 + (cb.lv === 2 ? 12 : 0); break;
          case 'market': v = 20 + pop * 0.5 + fd.pers.trade * 22; break;
          case 'barracks': v = 10 + fr * 10 + fd.pers.aggr * 14; break;
          case 'academy': v = 12 + city.cul * 0.25; break;
          case 'temple': v = 10 + Math.max(0, 70 - city.loyal) * 0.8 + city.cul * 0.08; break;
          case 'port': v = 16 + fd.pers.trade * 24; break;
          case 'wall': v = fr * 14 + (F.cap === ci ? 10 : 0) - 6; break;
        }
        v = v * (1 + R(S) * 0.25) / Math.pow(cb.cost, 0.7);
        if (v > bs) { bs = v; best = t; }
      }
      if (best) Sim.build(S, f, ci, best);
    }
    // 金が余れば都に大建築
    const cap = F.cap;
    if (cap != null && S.cities[cap] && S.cities[cap].o === f && F.gold > 420 + reserve && !c.enemies.length) {
      const cb = Sim.canBuild(S, f, cap, 'monument', M);
      if (cb.ok) Sim.build(S, f, cap, 'monument');
    }
  }

  // ---------------- 交易 ----------------
  function trade(c) {
    const Sim = MM.Sim, { S, f, F, M } = c;
    let tries = 0;
    for (const ci of c.own) {
      if (tries >= 2) break;
      if (Sim.tradeFree(S, ci, M) <= 0) continue;
      tries++;
      const list = Sim.tradeTargets(S, f, ci);
      if (!list.length) continue;
      // よその国を少しひいきする（仲が良くなる）
      list.forEach(t => { t.s = t.inc * (t.o !== f ? 1.15 : 1) * (1 + R(S) * 0.15); });
      list.sort((a, b) => b.s - a.s);
      Sim.openTrade(S, f, ci, list[0].b);
    }
  }

  // ---------------- 軍事 ----------------
  function estDef(S, ci) {
    const Sim = MM.Sim, c = S.cities[ci];
    let d = c.gar * 1.1;
    for (const a of S.armies) if (a.at === ci && a.f === c.o && a.att == null) d += Sim.armyStr(S, a);
    return d * (1 + 0.3 * c.wall);
  }
  function bestUnits(S, f, ci, M, fd) {
    const Sim = MM.Sim, out = [];
    for (const u of D.units) {
      if (!Sim.unitOk(S, f, ci, u.id, M).ok) continue;
      const q = u.atk * 0.55 + u.def * 0.45;
      let s = q / Math.sqrt(u.cost) * (u.sp ? 1.1 : 1) * (1 + (u.spd - 2) * 0.04 * fd.pers.aggr);
      out.push({ u: u.id, s: s * (0.95 + R(S) * 0.1) });
    }
    out.sort((a, b) => b.s - a.s);
    return out.map(x => x.u);
  }

  function military(c) {
    const Sim = MM.Sim, { S, f, F, M, fd } = c;
    const Wd = W();
    let arms = S.armies.filter(a => a.f === f);
    // 同じ都市で止まっている軍勢はまとめる（攻めの最中は別）
    const byCity = new Map();
    for (const a of arms) {
      if (a.path.length || a.att != null) continue;
      if (byCity.has(a.at)) Sim.merge(S, byCity.get(a.at).id, a.id); else byCity.set(a.at, a);
    }
    arms = S.armies.filter(a => a.f === f);
    // 兵の数の目安
    const totPop = c.own.reduce((s, ci) => s + S.cities[ci].pop, 0);
    const troops = arms.reduce((s, a) => s + Sim.armyTroops(a), 0);
    const foodCap = (c.inc.foodIn * 0.95 + F.food / 12) / 0.22;
    const atWar = c.enemies.length > 0;
    // 維持費が収入のある割合に収まるように
    const gross = c.inc.tax + c.inc.trade + c.inc.tribIn;
    const goldCap = gross * (atWar ? 0.55 : 0.4) / (9 * Sim.UPKEEP);
    const want = Math.min(foodCap, goldCap, (8 + Math.sqrt(Math.max(0, gross)) * 3) * (0.4 + fd.pers.aggr * 0.8) * (atWar ? 1.3 : 1) * (fd.horde ? 1.5 : 1));
    // 自分の都市に向かってくる敵
    const threats = new Map();
    for (const a of S.armies) {
      if (a.f === f || !Sim.atWar(S, f, a.f)) continue;
      const tgt = a.att != null ? a.att : (a.path.length ? a.path[a.path.length - 1] : null);
      if (tgt != null && S.cities[tgt].o === f) threats.set(tgt, (threats.get(tgt) || 0) + Sim.armyStr(S, a));
    }
    if (troops < want && F.gold > (atWar ? 30 : 70) && c.inc.gold > 2) {
      // 募る都市：脅かされている都市、つぎに前線で兵舎の強い順
      const tv = ci => (threats.has(ci) ? 100 : 0) + frontier(S, f, ci) * 2 + Sim.lvOf(S.cities[ci], 'barracks');
      const cand = c.own.filter(ci => !S.cities[ci].sg).sort((a, b) => tv(b) - tv(a));
      let need = want - troops;
      for (const ci of cand.slice(0, 3)) {
        if (need <= 0.5 || F.gold < 25) break;
        const ul = bestUnits(S, f, ci, M, fd);
        if (!ul.length) continue;
        const info = Sim.recruitInfo(S, f, ci);
        let k = Math.min(need, info.left, (F.gold - 15) / Sim.U[ul[0]].cost);
        if (k < 0.6) continue;
        const k1 = ul.length > 1 ? k * 0.6 : k;
        const r1 = Sim.recruit(S, f, ci, ul[0], k1);
        if (r1.ok) need -= r1.k;
        if (ul.length > 1 && k - k1 >= 0.6) { const r2 = Sim.recruit(S, f, ci, ul[1], k - k1); if (r2.ok) need -= r2.k; }
      }
      arms = S.armies.filter(a => a.f === f);
    }
    // 攻める先
    const idle = arms.filter(a => !a.path.length && a.att == null);
    const busyGoals = new Set(arms.filter(a => a.goal != null).map(a => a.goal));
    for (const a of idle) {
      const str = Sim.armyStr(S, a);
      if (str < 1.5) continue;
      // 守りが先
      let def = null, dbest = 0;
      for (const [ci, ts] of threats) {
        if (ci === a.at) { def = -1; break; }
        const p = Sim.findPath(S, f, a.at, ci, { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) });
        if (!p || p.turns > 2.2) continue;
        const v = ts / (1 + p.turns);
        if (v > dbest && str > ts * 0.4) { dbest = v; def = ci; }
      }
      if (def === -1) continue;
      if (def != null) { Sim.order(S, a.id, def); continue; }
      // 攻める
      let best = null, bv = 0;
      for (let ci = 0; ci < D.cities.length; ci++) {
        const o = S.cities[ci].o;
        if (o === f) continue;
        const isFree = o === 'free';
        if (!isFree && !Sim.atWar(S, f, o)) continue;
        if (!isFree && graceOn(S, f, o)) continue;
        if (isFree && fd.pers.aggr < 0.35 && !atWar) continue;
        const dx = Wd.cityPos[ci].x - Wd.cityPos[a.at].x, dy = Wd.cityPos[ci].y - Wd.cityPos[a.at].y;
        if (dx * dx + dy * dy > 40 * 40) continue;
        const d = estDef(S, ci);
        if (str < d * (isFree ? 1.5 : 1.25)) continue;
        const p = Sim.findPath(S, f, a.at, ci, { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) });
        if (!p || p.turns > 6) continue;
        const city = S.cities[ci];
        let v = (4 + Math.sqrt(city.pop) * 2 + (D.cities[ci].g && !M.goods.has(D.cities[ci].g) ? 4 : 0) + (!isFree && S.fac[o].cap === ci ? 4 : 0)) / (1.5 + p.turns) / (0.5 + d / str);
        if (busyGoals.has(ci)) v *= 1.3;
        if (fd.aim && fd.aim.includes(o)) v *= 1.3;
        if (isFree) v *= 0.7;
        if (v > bv) { bv = v; best = ci; }
      }
      if (best != null) {
        const pv = Sim.preview(S, f, [a], best);
        if (pv.ratio >= (S.cities[best].o === 'free' ? 1.7 : 1.5)) { Sim.order(S, a.id, best); busyGoals.add(best); continue; }
      }
      // 行くあてがなければ、戦の前線へ寄せる
      if (atWar) {
        let fr = null, fb = 0;
        for (const ci of c.own) { const s = frontier(S, f, ci); if (s > fb) { fb = s; fr = ci; } }
        if (fr != null && fr !== a.at && R(S) < 0.6) Sim.order(S, a.id, fr);
      }
    }
    // 包囲が長びいて勝ち目がない軍勢は引く
    for (const a of arms) {
      if (a.att == null) continue;
      const tgt = a.att;
      const mine = S.armies.filter(x => x.f === f && x.att === tgt);
      const pv = Sim.preview(S, f, mine, tgt);
      if (pv.ratio < 0.8) for (const x of mine) { x.att = null; Sim.order(S, x.id, x.from); }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
