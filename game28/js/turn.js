// 天下大洋 1565 ― 季節の進行（移動・合戦・攻城・経済・人物・外交・偉業）
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, B = TT.B;
  const T = TT.T = {};

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  T.hash = hash;

  // 1季を進める。戻り値は報告の配列
  T.endTurn = function (S) {
    const rep = S.reports = [];
    S.battles = [];
    if (TT.AI) TT.AI.orders(S, rep);
    T.movement(S, rep);
    T.sieges(S, rep);
    T.supply(S, rep);
    T.economy(S, rep);
    T.cities(S, rep);
    for (const fid in S.factions) { const f = S.factions[fid]; if (f.alive) E.techStep(S, f, rep); }
    E.checkRoutes(S);
    T.diplomacyUpkeep(S, rep);
    if (TT.AI) TT.AI.diplomacy(S, rep);
    T.people(S, rep);
    S.turn++;
    if (W.season(S.turn) === 0) T.newYear(S, rep);
    if (TT.EV) TT.EV.run(S, rep);
    W.assignGovernors(S);
    for (const id in S.armies) { const a = S.armies[id]; if (!a.gen) E.autoGeneral(S, a); if (W.men(a) <= 0.05 && W.shipCount(a) === 0 && a.u.art + a.u.ele === 0) { if (a.gen) S.people[a.gen].army = null; delete S.armies[id]; } }
    W.updateStats(S);
    T.feats(S, rep);
    T.history(S);
    return rep;
  };

  // ---------- 移動 ----------
  T.edge = function (a, b) {
    for (const e of TT.GRAPH.adj[a]) if (e.to === b) return e;
    return null;
  };
  T.movement = function (S, rep) {
    const ids = Object.keys(S.armies);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(W.rand(S) * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    for (const id of ids) { const a = S.armies[id]; if (a) { a.stop = false; a.trail = [a.at]; } }
    for (let step = 0; step < 4; step++) {
      for (const id of ids) {
        const a = S.armies[id];
        if (!a || a.stop || !a.path.length) continue;
        T.advance(S, a, 0.25, rep);
      }
    }
  };
  T.advance = function (S, a, dt, rep) {
    const GR = TT.GRAPH;
    let budget = dt;
    const sp = E.speed(S, a);
    while (budget > 1e-6 && a.path.length && !a.stop) {
      const next = a.path[0];
      const e = T.edge(a.at, next);
      if (!e) { a.path = []; break; }
      // 進めるかを確かめ直す（和睦などで通れなくなることがある）
      if (next < GR.NC) {
        const ow = S.cities[next].owner;
        if (!W.passable(S, a.fac, ow)) { a.path = []; a.prog = 0; break; }
      }
      if ((e.k === 'sea' || e.k === 'port') && !W.canSail(S, a) && a.at < GR.NC) { a.path = []; a.prog = 0; break; }
      if (e.k === 'ocean' && !W.canOcean(S, a)) { a.path = []; a.prog = 0; break; }
      const spd = (e.k === 'land' || e.k === 'strait') ? sp.land : sp.sea;
      const need = (1 - a.prog) * e.len / spd;
      if (need <= budget) {
        budget -= need;
        const from = a.at;
        a.at = next; a.prog = 0; a.path.shift();
        a.trail && a.trail.push(next);
        T.arrive(S, a, from, rep);
      } else {
        a.prog += budget * spd / e.len;
        budget = 0;
      }
    }
  };
  // ある点に着いたとき：敵의 군がいれば戦い、敵の城なら止まる
  T.arrive = function (S, a, from, rep) {
    const GR = TT.GRAPH;
    const n = a.at;
    const here = W.armiesAt(S, n).filter(b => b !== a && W.hostile(S, a.fac, b.fac));
    if (n < GR.NC) {
      const c = S.cities[n];
      const enemyCity = W.hostile(S, a.fac, c.owner);
      if (enemyCity) {
        a.stop = true;
        if (!a.path.length || true) a.path = [];
        return;
      }
      if (here.length) {
        // 味方の都市を囲む敵、または通り道にいる敵と戦う
        T.fieldBattle(S, [a], here, n, from, rep);
        a.stop = true;
      }
    } else if (GR.kind[n] === 's') {
      const fleets = here.filter(b => W.shipCount(b) > 0);
      if (fleets.length) {
        const res = B.naval(S, [a], fleets);
        res.node = n; res.attF = a.fac; res.defF = fleets[0].fac; res.attIds = [a.id]; res.defIds = fleets.map(b => b.id);
        rep.push(Object.assign({ type: 'naval' }, res));
        S.battles.push(Object.assign({ type: 'naval' }, res));
        if (res.win === 'def') { a.at = from; a.path = []; a.stop = true; }
        else for (const b of fleets) { b.path = []; }
        for (const b of [a].concat(fleets)) if (W.shipCount(b) === 0 && b.at >= GR.NC) T.destroy(S, b, rep, '바다에 가라앉았다');
      }
    }
  };
  // 野戦
  T.fieldBattle = function (S, atts, defs, node, from, rep) {
    const res = B.fight(S, atts, defs, {});
    res.node = node; res.attF = atts[0].fac; res.defF = defs[0].fac;
    res.attIds = atts.map(a => a.id); res.defIds = defs.map(a => a.id);
    res.attGen = atts[0].gen; res.defGen = defs[0].gen;
    rep.push(Object.assign({ type: 'battle' }, res));
    S.battles.push(Object.assign({ type: 'battle' }, res));
    T.slain(S, res, rep);
    const wf = S.factions[res.win === 'att' ? res.attF : res.defF];
    if (wf && res.win !== 'draw') wf.prestige += 1;
    if (res.win === 'att') { for (const d of defs) T.retreat(S, d, rep); }
    else { for (const a of atts) { if (from !== undefined && from !== null) { a.at = from; a.prog = 0; } a.path = []; } }
    return res;
  };
  // 退却：隣の自陣営の都市へ。なければ壊滅
  T.retreat = function (S, a, rep) {
    const GR = TT.GRAPH;
    a.path = []; a.prog = 0;
    let best = -1, bd = Infinity;
    for (const e of GR.adj[a.at]) {
      if (e.to >= GR.NC) continue;
      const ow = S.cities[e.to].owner;
      if (!W.sameBloc(S, a.fac, ow) && !W.allied(S, a.fac, ow)) continue;
      if (W.armiesAt(S, e.to).some(b => W.hostile(S, a.fac, b.fac))) continue;
      if (e.k === 'port') continue;
      if (e.len < bd) { bd = e.len; best = e.to; }
    }
    if (best >= 0) { a.at = best; a.stop = true; a.q = Math.max(20, a.q - 5); }
    else T.destroy(S, a, rep, '퇴로가 끊겨 괴멸했다');
  };
  T.destroy = function (S, a, rep, why) {
    if (!S.armies[a.id]) return;
    if (a.gen) {
      const p = S.people[a.gen];
      if (p) { p.army = null; if (W.rand(S) < 0.25) T.kill(S, p, rep, '전사'); }
    }
    rep.push({ type: 'destroyed', fac: a.fac, node: a.at, why, men: W.men(a) });
    delete S.armies[a.id];
  };
  T.slain = function (S, res, rep) {
    if (!res.slain) return;
    for (const pid of res.slain) { const p = S.people[pid]; if (p && p.alive) T.kill(S, p, rep, '전사'); }
  };

  // ---------- 攻城 ----------
  T.sieges = function (S, rep) {
    const GR = TT.GRAPH;
    const byNode = {};
    for (const id in S.armies) { const a = S.armies[id]; if (a.prog === 0 && a.at < GR.NC) (byNode[a.at] = byNode[a.at] || []).push(a); }
    for (const c of S.cities) {
      // 同じ季のうちに滅んだ勢力의 군（消された軍）は数えない
      const present = (byNode[c.i] || []).filter(a => S.armies[a.id] && S.factions[a.fac].alive);
      const atts0 = present.filter(a => W.hostile(S, a.fac, c.owner) && W.men(a) + a.u.art > 0);
      if (!atts0.length) {
        if (c.siege) c.siege = null;
        continue;
      }
      // いちばん強い攻め手の陣営
      const pw = {};
      for (const a of atts0) { const k = W.top(S, a.fac); pw[k] = (pw[k] || 0) + W.men(a); }
      const leadTop = Object.keys(pw).sort((x, y) => pw[y] - pw[x])[0];
      const atts = atts0.filter(a => W.top(S, a.fac) === leadTop);
      const lead = atts.slice().sort((x, y) => W.men(y) - W.men(x))[0].fac;
      const defs = present.filter(a => !W.hostile(S, a.fac, c.owner) && (W.sameBloc(S, a.fac, c.owner) || W.allied(S, a.fac, c.owner)));
      if (!c.siege || c.siege.by !== lead) c.siege = { by: lead, t: 0 };
      c.siege.t++;
      const A = B.side(S, atts);
      const wm = W.wallMax(S, c);
      const before = c.wall;
      // 城攻め：囲むだけで城は少しずつ崩れる（土塁を崩し、堀を埋める）。兵が多いほど、大砲があるほど速い
      const dmg = wm * 0.15 + Math.min(wm * 0.25, A.men * 0.6) + A.siege * 0.4;
      c.wall = Math.max(0, Math.round(c.wall - dmg));
      if (c.siege.t >= 2) {
        c.gar = Math.round(c.gar * 0.85 * 10) / 10;
        for (const d of defs) for (const k of ['inf', 'gun', 'cav', 'elite']) d.u[k] = Math.round(d.u[k] * 0.9 * 100) / 100;
      }
      const gov = c.gov && S.people[c.gov];
      const gar = { fac: c.owner, men: c.gar, q: 30 + W.countB(c, 'barracks') * 10 };
      const D = B.side(S, defs, gar, { defending: true, govL: gov ? gov.L : 0 });
      const est = B.estimate(S, A, D, c.wall);
      const siegeRep = { type: 'siege', city: c.i, att: lead, def: c.owner, t: c.siege.t, wall: c.wall, wall0: before, wm, est };
      // 開城：圧倒的な兵力差
      // 開城：兵力の差が大きいと城兵は降る（攻め手の大将の外交が高いほど早い）
      const loyalBonus = c.loyal < 30 ? 0.7 : 1;
      const ag = atts[0].gen && S.people[atts[0].gen];
      const persuade = 1 + (ag ? (ag.D - 50) / 150 : 0);
      const sr = A.men * persuade / Math.max(0.3, c.gar * (1 + c.wall / 120) * loyalBonus);
      if (!defs.length && A.men >= 1.5 && (sr >= 4 || (c.siege.t >= 2 && sr >= 2.5 && W.rand(S) < 0.4))) {
        siegeRep.result = 'surrender';
        rep.push(siegeRep);
        T.capture(S, c, lead, 'surrender', rep);
        continue;
      }
      const isPlayer = atts.some(a => a.fac === S.player);
      const hold = isPlayer && atts.every(a => a.hold);
      const go = !hold && (c.siege.t === 1 ? est >= 3 : (est >= 1.5 || (c.wall <= 0 && est >= 0.9) || (c.siege.t >= 5 && est >= 1.1)));
      if (!go) { siegeRep.result = 'siege'; rep.push(siegeRep); continue; }
      const res = B.fight(S, atts, defs, { wall: c.wall, gar, govL: gov ? gov.L : 0, govT: gov ? gov.t : '' });
      res.node = c.i; res.attF = lead; res.defF = c.owner; res.attIds = atts.map(a => a.id); res.defIds = defs.map(a => a.id);
      res.attGen = atts[0].gen; res.defGen = defs.length ? defs[0].gen : c.gov; res.assault = true; res.city = c.i;
      c.gar = Math.max(0, Math.round((c.gar - (res.garLoss || 0)) * 10) / 10);
      rep.push(Object.assign({ type: 'battle' }, res));
      S.battles.push(Object.assign({ type: 'battle' }, res));
      T.slain(S, res, rep);
      if (res.win === 'att') {
        for (const d of defs) T.destroy(S, d, rep, '성과 함께 항복했다');
        T.capture(S, c, lead, 'assault', rep);
      }
    }
  };

  // 都市の奪取
  T.capture = function (S, c, fid, how, rep) {
    const GR = TT.GRAPH;
    const old = c.owner;
    const fo = S.factions[old], fn = S.factions[fid];
    c.owner = fid; c.siege = null; c.taken = S.turn; c.loyal = how === 'surrender' ? 45 : 35;
    c.pop = Math.round(c.pop * (how === 'surrender' ? 0.97 : 0.92) * 10) / 10;
    if (c.build) { if (c.slots[c.build.slot] && c.slots[c.build.slot][0] === '_') c.slots[c.build.slot] = null; c.build = null; }
    c.wall = Math.max(c.wall, Math.round(W.wallMax(S, c) * 0.3));
    c.gar = Math.round(W.garMax(S, c) * 0.25 * 10) / 10;
    c.unrest = 0;
    c.integ = W.sphereOf(c) === (TT.CULTURES[fn.cul] || {}).sp ? Math.max(0.85, c.integ || 0) : 0;
    // 城主
    if (c.gov) {
      const p = S.people[c.gov];
      c.gov = null;
      if (p) { p.at = null; T.captured(S, p, fid, rep); }
    }
    // 残っている旧主의 군（港の船団など）は退く
    for (const a of W.armiesAt(S, c.i)) if (a.fac !== fid && !W.sameBloc(S, a.fac, fid) && !W.allied(S, a.fac, fid)) T.retreat(S, a, rep);
    E.invalidate(fo); E.invalidate(fn);
    S.routes = S.routes.filter(r => !(r.fac === old && r.a === c.i));
    fn.prestige += fo.cap === c.i ? 5 : 2;
    rep.push({ type: 'capture', city: c.i, from: old, to: fid, how });
    W.log(S, `${fn.s}(이)가 ${c.n}(을)를 ${how === 'surrender' ? '개성시켰다' : '함락시켰다'}(${fo.s}(으)로부터)`, { fac: fid, city: c.i, kind: 'capture' });
    // 本拠を失った
    if (fo.cap === c.i) {
      const rest = W.citiesOf(S, old);
      if (rest.length) {
        rest.sort((x, y) => y.pop - x.pop);
        fo.cap = rest[0].i;
        fo.prestige -= 10;
        rep.push({ type: 'capital', fac: old, city: rest[0].i });
      }
    }
    if (!W.citiesOf(S, old).length) T.eliminate(S, fo, fid, rep);
  };
  // 捕らえた人物：登用か、逃げるか
  T.captured = function (S, p, fid, rep) {
    const fo = S.factions[p.fac];
    if (fo && fo.ruler === p.id && W.citiesOf(S, fo.id).length > 0) { p.at = null; return; }
    if (W.rand(S) < 0.4 && p.role !== 'R') {
      const old = p.fac;
      p.fac = fid; p.role = ''; p.loy = 50;
      rep.push({ type: 'recruit', person: p.id, from: old, to: fid });
    }
  };
  // 勢力の滅亡
  T.eliminate = function (S, f, by, rep) {
    const fb = S.factions[by];
    rep.push({ type: 'fall', fac: f.id, by });
    W.log(S, `${f.n}(은)는 멸망했다`, { fac: f.id, kind: 'fall' });
    for (const pid in S.people) {
      const p = S.people[pid];
      if (!p.alive || p.fac !== f.id) continue;
      p.army = null; p.at = null;
      if (W.rand(S) < (f.ind ? 0.75 : 0.55)) { p.fac = by; p.role = ''; p.loy = 55; }
      else p.fac = null; // 浪人
    }
    W.killFaction(S, f);
    if (fb) fb.prestige += 5;
  };

  // ---------- 経済 ----------
  // 大軍の補給：上限を超えた分は季ごとに8%ずつ逃げる（どの勢力も同じ）
  T.supply = function (S, rep) {
    for (const id in S.armies) {
      const a = S.armies[id], m = W.men(a), cap = W.supplyCap(S, a);
      if (m <= cap) continue;
      const k = 1 - (m - cap) * 0.08 / m;
      for (const u of ['inf', 'gun', 'cav', 'elite']) a.u[u] *= k;
      if (a.fac === S.player) rep.push({ type: 'warn', txt: `${a.gen && S.people[a.gen] ? S.people[a.gen].n + '의 군' : '군세'}이 너무 커서 병량이 이어지지 않아 병사가 달아나고 있다(상한 ${Math.round(cap) / 10}만)` });
    }
  };
  T.economy = function (S, rep) {
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (!f.alive) continue;
      E.invalidate(f);
      const b = E.budget(S, f);
      f._lastGold = b.gold; f._budget = b;
      f.gold += b.gold - b.upGold;
      f.food += b.food - b.upFood;
      f.guns += b.guns; f.horses += b.horses; f.cannons += b.cannons; f.elephants += b.elephants;
      f.man = Math.min(b.manCap, f.man + b.man);
      const pop = f.stat.pop || 1;
      f.food = Math.min(f.food, pop * 6 + 60);
      f.guns = Math.min(f.guns, 60000 + pop * 400);
      f.horses = Math.min(f.horses, 60000 + pop * 400);
      if (f.gold < 0) {
        for (const a of W.armiesOf(S, fid)) for (const k of ['inf', 'gun', 'cav', 'elite']) a.u[k] = Math.round(a.u[k] * 0.95 * 100) / 100;
        for (const c of W.citiesOf(S, fid)) c.loyal = Math.max(0, c.loyal - 3);
        if (fid === S.player) rep.push({ type: 'warn', txt: '금이 부족해 병사가 달아나고 있다' });
      }
      // 兵糧が足りなければ、金で買い入れる（1につき金2）
      if (f.food < 0 && f.gold > 0) {
        const buy = Math.min(-f.food, f.gold / 2);
        f.food += buy; f.gold -= buy * 2;
        if (fid === S.player && buy > 5) rep.push({ type: 'info', txt: `병량 ${Math.round(buy)}을 금 ${Math.round(buy * 2)}(으)로 사들였다` });
      }
      if (f.food < -0.5) {
        for (const a of W.armiesOf(S, fid)) for (const k of ['inf', 'gun', 'cav', 'elite']) a.u[k] = Math.round(a.u[k] * 0.93 * 100) / 100;
        f.food = 0;
        if (fid === S.player) rep.push({ type: 'warn', txt: '병량이 떨어져 병사가 굶주리고 있다' });
      }
    }
  };
  // 都市：人口・民心・建設・守備兵・城壁
  T.cities = function (S, rep) {
    for (const c of S.cities) {
      const f = S.factions[c.owner];
      const fx = E.fx(S, f);
      // 建設
      if (c.build) {
        c.build.left--;
        if (c.build.left <= 0) {
          c.slots[c.build.slot] = c.build.b;
          if (c.owner === S.player) rep.push({ type: 'built', city: c.i, b: c.build.b });
          if (c.build.b === 'castle' || c.build.b === 'citadel') c.wall = Math.min(W.wallMax(S, c), c.wall + 25);
          c.build = null;
        }
      }
      // 人口
      const nb = b => W.countB(c, b);
      let cap = c.popCap + nb('farm') * 1.5 + (nb('workshop') + nb('temple') + nb('market')) * 0.5 + nb('town') * 2;
      if (fx.jokamachi && (nb('castle') || nb('citadel'))) cap += 1;
      cap *= 1 + (fx.popCap || 0);
      c.capNow = cap;
      const want = Math.min(10, c.nslot + Math.floor(Math.max(0, c.pop - (c.pop0 || c.pop)) / 8));
      while (c.slots.length < want) c.slots.push(null);
      const gov = c.gov && S.people[c.gov];
      let gr = 0.016 * (1 + (fx.growth || 0)) * (gov && gov.t === 'admin' ? 1.2 : 1);
      if (c.siege) gr = -0.01;
      if (c.pop < cap) c.pop = Math.round((c.pop + (cap - c.pop) * gr + 0.02) * 100) / 100;
      else c.pop = Math.round((c.pop - (c.pop - cap) * 0.05) * 100) / 100;
      // 民心
      let tgt = 62 + nb('temple') * (12 + (fx.templePlus || 0)) + (fx.loyal || 0) + (gov ? (gov.A - 50) / 5 : -5);
      if (S.turn - c.taken < 8) tgt -= 25 * (1 - (S.turn - c.taken) / 8);
      const fsp = (TT.CULTURES[f.cul] || {}).sp;
      if (W.sphereOf(c) !== fsp) tgt -= Math.max(0, 10 - (fx.tolerance || 0) * 0.5);
      if (c.integ < 1) {
        tgt -= 22 * (1 - c.integ);
        c.integ = Math.min(1, c.integ + 0.02 + nb('temple') * 0.008 + nb('academy') * 0.008 + (fx.tolerance ? 0.015 : 0) + (gov ? gov.A / 10000 : 0));
      }
      const n = f.stat.cities || 1;
      if (n > 40) tgt -= Math.min(20, (n - 40) / 6);
      if (f.cap === c.i) tgt += 10;
      tgt = Math.max(5, Math.min(100, tgt));
      c.loyal = Math.round((c.loyal + (tgt - c.loyal) * 0.25) * 10) / 10;
      c.unrest = c.loyal < 15 ? (c.unrest || 0) + 1 : 0;
      // 守備兵と城壁
      if (!c.siege) {
        const gm = W.garMax(S, c);
        c.gar = Math.min(gm, Math.round((c.gar + gm * 0.2 + 0.1) * 10) / 10);
        c.wall = Math.min(W.wallMax(S, c), c.wall + 8);
      }
      // 反乱（長く民心が低い）
      if (c.unrest >= 3 && f.cap !== c.i && W.rand(S) < 0.25) T.revolt(S, c, rep);
    }
  };
  T.revolt = function (S, c, rep) {
    const old = c.owner;
    const fid = 'reb_' + c.id + '_' + S.turn;
    const f = W.mkFaction(fid, { n: c.n + '의 일괴', s: c.n + '일괴', c: '#6b6b6b', cap: c.id, cul: c.cul, elite: 'guard', diff: 5, reg: '', gold: 30, tech: '', ships: [0, 0, 0], d: '' });
    f.ind = true; f.cap = c.i;
    S.factions[fid] = f;
    const p = W.addPerson(S, { n: c.n + '의 일괴 두목', fac: fid, born: W.year(S.turn) - 35, L: 45, A: 30, D: 25, style: W.styleOf(c.cul), role: 'R' });
    f.ruler = p.id;
    c.owner = fid; c.unrest = 0; c.loyal = 50; c.taken = S.turn;
    if (c.gov) { const g = S.people[c.gov]; if (g) g.at = null; c.gov = null; }
    W.setRel(S, fid, old, 'war', 0, -60);
    rep.push({ type: 'revolt', city: c.i, from: old });
    W.log(S, `${c.n}에서 일괴가 일어나 ${S.factions[old].s}의 지배를 벗어났다`, { kind: 'revolt', city: c.i });
  };

  // ---------- 外交の時間経過 ----------
  T.diplomacyUpkeep = function (S, rep) {
    const seen = new Set();
    for (const a in S.factions) {
      const fa = S.factions[a];
      if (!fa.alive) continue;
      for (const b in fa.rel) {
        const r = fa.rel[b];
        if (seen.has(r)) continue;
        seen.add(r);
        if (r.st === 'truce') { r.t--; if (r.t <= 0) { r.st = 'peace'; r.t = 0; } }
        if (r.op > 0) r.op = Math.max(0, r.op - 1); else if (r.op < 0) r.op = Math.min(0, r.op + 1);
        if (r.st === 'war') r.wt = (r.wt || 0) + 1; else r.wt = 0;
      }
    }
  };

  // ---------- 人物 ----------
  T.people = function (S, rep) {
    const y = W.year(S.turn), s = W.season(S.turn);
    for (const pid in S.people) {
      const p = S.people[pid];
      if (!p.alive) continue;
      const ds = hash(p.id) % 4;
      if (y > p.death || (y === p.death && s >= ds)) T.kill(S, p, rep, '병사');
    }
  };
  T.kill = function (S, p, rep, why) {
    if (!p.alive) return;
    p.alive = false; p.diedT = S.turn; p.why = why;
    if (p.army && S.armies[p.army]) S.armies[p.army].gen = null;
    if (p.at !== null && p.at !== undefined && S.cities[p.at] && S.cities[p.at].gov === p.id) S.cities[p.at].gov = null;
    p.army = null; p.at = null;
    const f = S.factions[p.fac];
    if (f && f.alive) {
      if (f.ruler === p.id) { rep.push({ type: 'death', person: p.id, fac: f.id, ruler: true, why }); T.succeed(S, f, p, rep); }
      else {
        if (f.regent === p.id) f.regent = null;
        if (f.heir === p.id) f.heir = null;
        if (p.hist || f.id === S.player) rep.push({ type: 'death', person: p.id, fac: f.id, why });
      }
    }
  };
  T.succeed = function (S, f, old, rep) {
    const y = W.year(S.turn);
    const alive = pid => pid && S.people[pid] && S.people[pid].alive && S.people[pid].fac === f.id;
    let nw = null;
    if (alive(f.heir)) nw = S.people[f.heir];
    else {
      // 世継ぎのデータがなければ、一門から新しい当主が立つ（家臣が家を継ぐことはしない）
      const cul = f.cul;
      const rs = (S.people[old.id] && S.people[old.id].style) || W.styleOf(cul);
      nw = W.addPerson(S, { n: W.genName(S, f), fac: f.id, born: y - 18 - W.ri(S, 0, 20), L: 40 + W.ri(S, 0, 30), A: 40 + W.ri(S, 0, 30), D: 40 + W.ri(S, 0, 30), style: rs, role: 'R' });
    }
    if (f.heir === nw.id) f.heir = null;
    if (f.regent === nw.id) f.regent = null;
    nw.role = 'R';
    f.ruler = nw.id;
    // 幼い当主には後見を立てる
    if (W.age(S, nw) < 16 && !alive(f.regent)) {
      const c = Object.values(S.people).filter(p => p.alive && p.fac === f.id && p.id !== nw.id && y >= p.appear).sort((a, b) => (b.A + b.D) - (a.A + a.D));
      if (c[0]) { f.regent = c[0].id; c[0].role = 'G'; }
    }
    // 次の世継ぎ：同じ勢力の若い人物で役割H（史実の後継者データ）
    const h = Object.values(S.people).find(p => p.alive && p.fac === f.id && p.role === 'H' && p.id !== nw.id);
    if (h) f.heir = h.id;
    rep.push({ type: 'succession', fac: f.id, old: old.id, nw: nw.id });
    W.log(S, `${f.n}: ${old.n}(이)가 세상을 떠나 ${nw.n}(이)가 뒤를 이었다`, { fac: f.id, kind: 'succession' });
  };
  // 春：元服・登場
  T.newYear = function (S, rep) {
    const y = W.year(S.turn);
    for (const pid in S.people) {
      const p = S.people[pid];
      if (!p.alive || p.appear !== y) continue;
      if (p.fac && S.factions[p.fac] && !S.factions[p.fac].alive) {
        // 主家が滅んでいたら、旧本拠の持ち主に仕える
        const f0 = S.factions[p.fac];
        const cap = S.cities[f0.cap];
        p.fac = cap ? cap.owner : null;
      }
      if (p.fac === S.player) rep.push({ type: 'appear', person: p.id });
    }
    // 実権の移り変わり（後見が実権を返す）
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (!f.alive || !f.regent) continue;
      const r = S.people[f.ruler];
      if (r && W.age(S, r) >= 18 && !f.regentHold) {
        const g = S.people[f.regent];
        if (g && g.alive && W.rand(S) < 0.25) {
          f.regent = null; if (g.role === 'G') g.role = '';
          if (fid === S.player) rep.push({ type: 'regent_end', fac: fid, person: g.id });
        }
      }
    }
  };

  // ---------- 偉業 ----------
  T.FEATS = [
    { id: 'joraku', n: '상락', d: '교토를 아국이나 신속국이 다스렸다', test: (S, f) => W.sameBloc(S, W.cityOf(S, 'kyo').owner, f.id), jp: true },
    { id: 'kinai', n: '기내 제패', d: '교토·이시야마·사카이·이모리야마·간논지를 아국이나 신속국이 다스렸다', test: (S, f) => ['kyo', 'ishiyama', 'sakai', 'iimori', 'kannonji'].every(id => W.sameBloc(S, W.cityOf(S, id).owner, f.id)), jp: true },
    { id: 'c20', n: '20성의 주인', d: '20개 도시를 다스렸다', test: (S, f) => f.stat.cities >= 20 },
    { id: 'japan', n: '천하 통일', d: '일본의 모든 도시를 아국이나 신속국이 다스렸다', test: (S, f) => TT.CITIES_JP.every(r => r[9] !== 'jp' || W.sameBloc(S, W.cityOf(S, r[0]).owner, f.id)) },
    { id: 'nanban', n: '남만과의 교역', d: '유럽 세력의 도시나 지도 바깥의 교역지와 교역로를 맺었다', test: (S, f) => S.routes.some(r => r.fac === f.id && (r.off || (TT.CULTURES[S.factions[S.cities[r.b].owner].cul] || {}).sp === 'eu')), notFor: 'eu' },
    { id: 'overseas', n: '바다를 넘어', d: '본거지와 다른 대륙·섬의 도시를 손에 넣었다', test: (S, f) => T.overseas(S, f) },
    { id: 'goods10', n: '희귀품 수집', d: '10종의 특산품을 손에 넣었다', test: (S, f) => Object.keys(E.goodsOf(S, f)).length >= 10 },
    { id: 'goods20', n: '만국의 산물', d: '20종의 특산품을 손에 넣었다', test: (S, f) => Object.keys(E.goodsOf(S, f)).length >= 20 },
    { id: 'sphere4', n: '네 문화', d: '4개 문화권의 문물을 몸에 익혔다', test: (S, f) => new Set(Object.keys(f.techs).map(t => TT.TECHS[t].s)).size >= 4 },
    { id: 'c50', n: '50성의 제국', d: '50개 도시를 다스렸다', test: (S, f) => f.stat.cities >= 50 },
    { id: 'c100', n: '100성의 대제국', d: '100개 도시를 다스렸다', test: (S, f) => f.stat.cities >= 100 },
    { id: 'world', n: '세계 통일', d: '모든 도시를 아국이나 신속국이 다스렸다', test: (S, f) => S.cities.every(c => W.sameBloc(S, c.owner, f.id)) },
  ];
  T.overseas = function (S, f) {
    const GR = TT.GRAPH;
    const cap = S.cities[f.cap];
    if (!cap) return false;
    // 本拠から陸路（海峡を含む）でつながらない都市を持っているか
    if (!f._landSet || f._landSetTurn !== S.turn) {
      const seen = new Uint8Array(GR.NC);
      const st = [cap.i]; seen[cap.i] = 1;
      while (st.length) { const n = st.pop(); for (const e of GR.adj[n]) { if ((e.k === 'land' || e.k === 'strait') && !seen[e.to]) { seen[e.to] = 1; st.push(e.to); } } }
      f._landSet = seen; f._landSetTurn = S.turn;
    }
    return S.cities.some(c => c.owner === f.id && !f._landSet[c.i]);
  };
  T.feats = function (S, rep) {
    const f = S.factions[S.player];
    if (!f || !f.alive) { if (!S.over) { S.over = true; rep.push({ type: 'gameover' }); } return; }
    const got = S.feats[S.player] = S.feats[S.player] || {};
    for (const ft of T.FEATS) {
      if (got[ft.id] !== undefined) continue;
      if (ft.jp && f.reg !== 'jp') continue;
      if (ft.notFor && (TT.CULTURES[f.cul] || {}).sp === ft.notFor) continue;
      if (ft.test(S, f)) {
        got[ft.id] = S.turn;
        f.prestige += 10;
        rep.push({ type: 'feat', feat: ft.id });
        if (ft.id === 'world') { S.won = true; }
      }
    }
  };
  // 推移の記録（グラフ用）
  T.history = function (S) {
    const f = S.factions[S.player];
    if (!f) return;
    S.hist.push({ t: S.turn, c: f.stat.cities, p: Math.round(f.stat.pop), m: Math.round(f.stat.men), g: Math.round(f.gold) });
    if (S.hist.length > 2000) S.hist.shift();
  };
})(typeof window !== 'undefined' ? window : globalThis);
