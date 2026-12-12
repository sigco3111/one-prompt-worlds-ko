// 天下大洋 1565 ― コンピュータの勢力（内政・徴兵・軍の動き・外交）
// プレイヤーの「委任」もここを使う。対プレイヤーの包囲網や、プレイヤーに合わせた強化はしない。
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, B = TT.B, D = TT.D;
  const AI = TT.AI = {};

  // 好戦度（0〜1）
  AI.AGGR = {
    oda: 0.7, takeda: 0.75, uesugi: 0.6, mori: 0.65, shimazu: 0.65, hojo: 0.45, otomo: 0.5, ryuzoji: 0.6, chosokabe: 0.6,
    date: 0.55, miyoshi: 0.5, asakura: 0.3, ashikaga: 0.05, honganji: 0.3, imagawa: 0.35, saito: 0.35, matsudaira: 0.55, satake: 0.5,
    ming: 0.12, joseon: 0.05, tumed: 0.55, chahar: 0.5, kazakh: 0.5, bukhara: 0.55, yarkand: 0.35, sibir: 0.3,
    mughal: 0.75, toungoo: 0.75, ottoman: 0.7, safavid: 0.5, russia: 0.6, spain: 0.5, portugal: 0.3, france: 0.4, england: 0.35,
    hre: 0.35, poland: 0.45, sweden: 0.5, denmark: 0.45, venice: 0.2, papal: 0.08, malta: 0.05, genoa: 0.15, florence: 0.3,
    saadi: 0.5, crimea: 0.5, ayutthaya: 0.4, bijapur: 0.5, golconda: 0.45, ahmadnagar: 0.5, vijayanagara: 0.35, bengal: 0.5,
    aceh: 0.45, le: 0.5, mac: 0.45,
  };
  AI.aggr = (f) => AI.AGGR[f.id] !== undefined ? AI.AGGR[f.id] : (f.ind ? 0.05 : 0.4);

  // ---------- 命令の段階 ----------
  AI.orders = function (S, rep) {
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (!f.alive) continue;
      const isP = fid === S.player;
      if (isP) {
        if (f.auto.build) AI.economy(S, f, true);
        AI.military(S, f, true);
        continue;
      }
      AI.economy(S, f, false);
      AI.recruit(S, f);
      AI.military(S, f, false);
    }
  };

  // ---------- 内政 ----------
  AI.economy = function (S, f, playerAuto) {
    const b = f._budget || E.budget(S, f);
    const reserve = 30 + (b.upGold || 0) * 2;
    const cities = W.citiesOf(S, f.id).sort((x, y) => y.pop - x.pop);
    for (const c of cities) {
      if (playerAuto && !c.auto && !f.auto.build) continue;
      if (c.build || c.siege) continue;
      if (c.slots.indexOf(null) < 0) continue;
      if (f.gold < reserve + 50) break;
      const pick = AI.pickBuilding(S, f, c, b);
      if (!pick) continue;
      if (f.gold - E.bCost(S, f, c, pick) < reserve) continue;
      E.build(S, f.id, c.i, pick);
    }
  };
  AI.pickBuilding = function (S, f, c, b) {
    const has = k => W.countB(c, k);
    const cand = [];
    const add = (k, s) => { if (!E.canBuild(S, f, c, k)) cand.push([k, s]); };
    const foodTight = (b.food || 0) < (b.upFood || 0) * 1.1;
    const border = AI.isBorder(S, f, c);
    add('farm', (foodTight ? 9 : 4) - has('farm') * 2);
    add('town', 3.5 - has('town') * 0.4);
    add('market', 7 - has('market') * 4 + c.goods.length);
    add('workshop', 3 + c.goods.length * 2 - has('workshop') * 4);
    add('castle', (border ? 7 : 2) - has('castle') * 3 + (f.cap === c.i ? 2 : 0));
    add('barracks', (f.cap === c.i ? 5 : 2) - has('barracks') * 5);
    add('temple', (c.loyal < 50 ? 8 : 2) - has('temple') * 3);
    add('academy', 3 + (f.cap === c.i ? 2 : 0) - has('academy') * 4);
    if (E.canGuns(f)) add('smithy', 5 - has('smithy') * 2);
    add('pasture', ((TT.CULTURES[c.cul] || {}).sp === 'so' ? 7 : 2) - has('pasture') * 2);
    if (c.sea >= 0) { add('port', 6); add('shipyard', AI.aggr(f) > 0.4 ? 2 : 1); }
    add('foundry', 4 - has('foundry') * 3);
    add('stable_e', 4 - has('stable_e') * 3);
    add('citadel', f.cap === c.i ? 6 : 2);
    if (!cand.length) return null;
    cand.sort((x, y) => y[1] - x[1]);
    if (cand[0][1] <= 0) return null;
    return cand[0][0];
  };
  AI.isBorder = function (S, f, c) {
    for (const e of TT.GRAPH.adj[c.i]) if (e.to < TT.GRAPH.NC && (e.k === 'land' || e.k === 'strait') && S.cities[e.to].owner !== f.id) return true;
    return false;
  };

  // ---------- 徴兵 ----------
  AI.recruit = function (S, f, wantOverride) {
    const b = f._budget || E.budget(S, f);
    const foodIn = (b.food || 0) / ([0.6, 0.85, 1.85, 0.7][W.season(S.turn)] || 1);
    // 兵の数の目安：兵糧の収入と、戦のときは蓄えの金（兵糧は金でも買える）
    const atWar = Object.keys(f.rel).some(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive);
    // 収入のうち、平時は45%、戦時は75%を兵の維持にあてる目安（どの勢力も同じ）
    const incomeWant = (b.gold || 0) * (atWar ? 0.75 : 0.45) / 3.3;
    const want = wantOverride || Math.max(2, Math.max(foodIn * 0.95, incomeWant) + (atWar ? Math.max(0, f.gold - 300) / 60 : 0));
    const have = f.stat.men || 0;
    if (have >= want) return;
    if (f.gold < 60 + (b.upGold || 0)) return;
    // 主力の軍のいる都市、なければ本拠
    let a = W.armiesOf(S, f.id).filter(x => x.at < TT.GRAPH.NC && S.cities[x.at].owner === f.id && x.prog === 0 && W.men(x) < W.supplyCap(S, x) * 0.85).sort((x, y) => W.men(y) - W.men(x))[0];
    const ci = a ? a.at : f.cap;
    const c = S.cities[ci];
    if (!c || c.owner !== f.id || c.siege) return;
    let budget = Math.min(f.gold - 40 - (b.upGold || 0), (want - have) * 40);
    // 動員が尽きて金が余っていれば雇い兵
    if (f.man < 2 && f.gold > 300 + (b.upGold || 0) * 4) {
      const m = Math.min(E.mercMax(S, f, c), Math.ceil(want - have));
      if (m > 0) E.hire(S, f.id, ci, m, a && a.id);
    }
    if (f.man < 1) return;
    const mix = W.startMix(f);
    const order = ['inf', 'gun', 'cav', 'elite'].sort((x, y) => (mix[y] || 0) - (mix[x] || 0));
    let guard = 0;
    const iters = 6 + Math.ceil((f.stat.cities || 1) / 3);
    while (budget > 30 && guard++ < iters) {
      let k = W.rand(S) < 0.5 ? order[0] : W.pick(S, order);
      if (f.cannons >= 2 && W.rand(S) < 0.2) k = 'art';
      if (f.elephants >= 4 && W.rand(S) < 0.2) k = 'ele';
      let n = k === 'art' || k === 'ele' ? Math.min(6, E.maxRecruit(S, f, c, k)) : Math.min(2, E.maxRecruit(S, f, c, k));
      if (n <= 0) { k = 'inf'; n = Math.min(2, E.maxRecruit(S, f, c, 'inf')); }
      if (n <= 0) break;
      const cost = E.unitCost(S, f, k) * n;
      if (E.recruit(S, f.id, ci, k, n, a && a.id)) break;
      budget -= cost;
    }
  };

  // ---------- 軍 ----------
  // 都市の守りの強さ（攻め手の見積もり用）
  AI.cityDefense = function (S, c) {
    const defs = W.armiesAt(S, c.i).filter(a => W.sameBloc(S, a.fac, c.owner) || W.allied(S, a.fac, c.owner));
    const gov = c.gov && S.people[c.gov];
    return B.side(S, defs, { fac: c.owner, men: c.gar, q: 30 }, { defending: true, govL: gov ? gov.L : 0 });
  };
  AI.military = function (S, f, playerAuto, opt) {
    const reach = (opt && opt.reach) || 1;
    const GR = TT.GRAPH;
    let armies = W.armiesOf(S, f.id).filter(a => a.prog === 0);
    if (playerAuto) armies = armies.filter(a => a.auto || f.auto.army);
    if (!armies.length) return;
    // 同じ場所の軍は合流
    if (!playerAuto) {
      const byNode = {};
      for (const a of armies) (byNode[a.at] = byNode[a.at] || []).push(a);
      for (const n in byNode) {
        const arr = byNode[n];
        if (arr.length < 2) continue;
        arr.sort((x, y) => W.men(y) - W.men(x));
        for (let i = 1; i < arr.length; i++) if (!arr[i].path.length && W.men(arr[0]) + W.men(arr[i]) <= W.supplyCap(S, arr[0])) E.merge(S, arr[0].id, arr[i].id);
      }
      armies = W.armiesOf(S, f.id).filter(a => a.prog === 0);
    }
    const enemies = AI.enemiesOf(S, f.id);
    // 守り：包囲されている自国の都市
    const threatened = W.citiesOf(S, f.id).filter(c => c.siege);
    for (const c of threatened) {
      const enemyHere = W.armiesAt(S, c.i).filter(a => W.hostile(S, f.id, a.fac));
      const ePow = B.side(S, enemyHere).power;
      const helper = armies.filter(a => !a._busy && W.men(a) > 0.5).map(a => ({ a, p: E.path(S, a, c.i) })).filter(o => o.p && o.p.t <= 1.6).sort((x, y) => x.p.t - y.p.t)[0];
      if (helper && B.side(S, [helper.a]).power >= ePow * 0.8) { helper.a.path = helper.p.nodes; helper.a.target = c.i; helper.a._busy = true; }
    }
    if (!enemies.length) {
      // 平時：本拠か国境の都市に戻る
      for (const a of armies) {
        if (a._busy || a.path.length) continue;
        if (a.at >= GR.NC || S.cities[a.at].owner !== f.id) { const p = E.path(S, a, f.cap); if (p) a.path = p.nodes; }
      }
      for (const a of armies) a._busy = false;
      return;
    }
    // 攻め：敵の都市を見積もって選ぶ
    const targets = [];
    const top = W.top(S, f.id);
    for (const c of S.cities) {
      if (!enemies.includes(c.owner) && !enemies.includes(W.top(S, c.owner))) continue;
      if (!W.hostile(S, f.id, c.owner)) continue;
      // 前線：自陣営の都市と陸路・海峡で隣り合う都市（または港どうし）
      let front = false;
      for (const e of GR.adj[c.i]) {
        if (e.to < GR.NC && (e.k === 'land' || e.k === 'strait') && W.top(S, S.cities[e.to].owner) === top) { front = true; break; }
      }
      c._front = front;
      targets.push(c);
    }
    for (const a of armies) {
      if (a._busy) { a._busy = false; continue; }
      const men = W.men(a);
      if (men < 1.2 && !(a.u.art + a.u.ele)) continue;
      // すでに目的地に向かっているなら続ける（ときどき見直す）
      if (a.path.length && a.target >= 0 && W.rand(S) < 0.75) {
        const tc = a.target < GR.NC ? S.cities[a.target] : null;
        if (tc && W.hostile(S, f.id, tc.owner)) continue;
      }
      // いま敵の城を囲んでいるなら続ける
      if (a.at < GR.NC && W.hostile(S, f.id, S.cities[a.at].owner)) continue;
      const A = B.side(S, [a]);
      let best = null, bs = -Infinity;
      for (const c of targets) {
        const dx = GR.rx[c.i] - GR.rx[a.at], dy = GR.ry[c.i] - GR.ry[a.at];
        if (dx * dx + dy * dy > 225) continue; // 遠すぎる
        const Dd = AI.cityDefense(S, c);
        const est = B.estimate(S, A, Dd, c.wall * 0.6);
        if (est < 1.3) continue;
        const p = E.path(S, a, c.i);
        if (!p || p.t > (c._front ? 2.5 : 1.25) * reach) continue;
        const val = (c.pop + 5) * (S.factions[c.owner].cap === c.i ? 1.4 : 1) * (c.goods.length * 0.2 + 1) * (c._front ? 1.5 : 1);
        const sc = Math.min(est, 3) * val / (1 + p.t * 2.5);
        if (sc > bs) { bs = sc; best = { c, p }; }
      }
      if (best && (opt && opt.always || W.rand(S) < 0.15 + AI.aggr(f) * 0.8)) { a.path = best.p.nodes; a.target = best.c.i; continue; }
      // 攻め先がない：本拠に戻って兵を集める
      if (!a.path.length && a.at !== f.cap && W.rand(S) < 0.3) { const p = E.path(S, a, f.cap); if (p) { a.path = p.nodes; a.target = f.cap; } }
    }
  };
  AI.enemiesOf = function (S, fid) {
    const out = [];
    const top = W.top(S, fid);
    for (const id in S.factions) {
      const g = S.factions[id];
      if (!g.alive || id === fid) continue;
      if (W.hostile(S, fid, id)) out.push(id);
    }
    void top;
    return out;
  };

  // ---------- 外交 ----------
  AI.diplomacy = function (S, rep) {
    const P = S.player;
    const ids = Object.keys(S.factions).filter(id => S.factions[id].alive);
    for (const id of ids) {
      const f = S.factions[id];
      if (!f.alive || id === P) continue;
      const myP = D.blocPower(S, id);
      const nb = D.neighbors(S, id);
      // 和睦：負けている戦争
      for (const o in f.rel) {
        const r = f.rel[o];
        if (r.st !== 'war' || !S.factions[o] || !S.factions[o].alive) continue;
        const theirP = D.blocPower(S, o);
        const losing = theirP > myP * 1.4 || (r.wt || 0) > 16;
        if (losing && W.rand(S) < 0.12) {
          if (o === P) { if (!S.offers.some(x => x.from === id)) S.offers.push({ type: 'peace', from: id, t: S.turn }); }
          else if (W.rand(S) < D.peaceChance(S, id, o) + 0.2) D.makePeace(S, id, o, rep);
        }
      }
      // 臣従の申し出：圧倒的な隣国へ
      if (!f.over && f.stat.cities <= 4) {
        for (const o in nb) {
          const g = S.factions[o];
          if (!g || !g.alive || g.over) continue;
          if (nb[o] !== 'land' && !W.atWar(S, id, o)) continue; // 海の向こうへは戦の最中だけ
          const ratio = (D.nearPower(S, o, id) + D.power(S, o) * 0.1) / Math.max(0.5, D.power(S, id));
          const r = W.rel(S, id, o);
          const need = 4 * Math.sqrt(Math.max(1, f.stat.cities));
          if (ratio < need || r.op < -40) continue;
          // 威信の高い相手ほど申し出を受けやすい（プレイヤーもAIも同じ規則）
          const pr = (f.ind ? 0.03 : 0.015) * (W.atWar(S, id, o) ? 3 : 1) * (1 + Math.max(0, g.prestige) / 40);
          if (W.rand(S) >= pr) continue;
          if (o === P) { if (!S.offers.some(x => x.from === id)) S.offers.push({ type: 'vassal', from: id, t: S.turn }); }
          else if (W.rand(S) < 0.5) D.makeVassal(S, id, o, rep);
          break;
        }
      }
      // 併合：長く臣従している国
      for (const vid in S.factions) {
        const v = S.factions[vid];
        if (!v.alive || v.over !== id || vid === P) continue;
        if (S.turn - (v.vassalSince || 0) > 24 && W.rand(S) < 0.04 && !D.canAnnex(S, id, vid)) D.annex(S, id, vid, rep);
      }
      // 宣戦
      if (f.over) continue;
      const wars = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive).length;
      if (wars >= 2) continue;
      const ag = AI.aggr(f);
      if (W.rand(S) > ag * 0.07) continue;
      let best = null, bs = 0;
      for (const o in nb) {
        const g = S.factions[o];
        if (!g || !g.alive || W.sameBloc(S, id, o)) continue;
        const r = W.rel(S, id, o);
        if (r.st !== 'peace') continue;
        if (o === P && S.turn < 8) continue; // 序盤は新たにプレイヤーへ宣戦しない
        const ratio = myP / Math.max(0.5, D.blocPower(S, o));
        if (ratio < 1.6) continue;
        const sc = ratio * (1 - r.op / 100) * (nb[o] === 'land' ? 1 : 0.5) * (g.stat.pop + 5);
        if (sc > bs) { bs = sc; best = o; }
      }
      if (best) D.declare(S, id, best, rep);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
