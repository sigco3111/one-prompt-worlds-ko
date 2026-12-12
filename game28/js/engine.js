// 天下大洋 1565 ― ルールの中心（経済・建設・徴兵・移動の経路・交易・文物・外交の命令）
(function (G) {
  const TT = G.TT;
  const W = TT.W;
  const E = TT.E = {};

  // ---------- 文物と特産品の効果 ----------
  // 勢力の効果の合計（文物＋持っている特産品）
  E.fx = function (S, f) {
    if (f._fxTurn === S.turn && f._fx) return f._fx;
    const fx = {};
    const add = o => { for (const k in o) fx[k] = (fx[k] || 0) + o[k]; };
    for (const t in f.techs) add(TT.TECHS[t].fx);
    const goods = E.goodsOf(S, f);
    for (const g in goods) add(TT.GOODS[g].fx);
    f._fx = fx; f._fxTurn = S.turn;
    return fx;
  };
  // 手にしている特産品：{ 品: 'own' | 'trade' }
  E.goodsOf = function (S, f) {
    if (f._gTurn === S.turn && f._goods) return f._goods;
    const g = {};
    for (const c of S.cities) if (c.owner === f.id) for (const k of c.goods) g[k] = 'own';
    for (const r of S.routes) {
      if (r.fac !== f.id) continue;
      for (const k of E.routeGoods(S, r)) if (!g[k]) g[k] = 'trade';
    }
    f._goods = g; f._gTurn = S.turn;
    return g;
  };
  E.invalidate = function (f) { f._fxTurn = -1; f._gTurn = -1; };
  E.canGuns = (f) => !!(f.techs.teppo || f.techs.huoqi || f.techs.cannon);

  // ---------- 施設 ----------
  E.bName = function (S, b, c) {
    const d = TT.BUILDINGS[b];
    const cul = TT.CULTURES[c ? c.cul : 'eu'] || TT.CULTURES.eu;
    if (b === 'citadel' && c) {
      const f = S.factions[c.owner];
      if (f && f.techs.tenshu) return '천수각';
      if (f && f.techs.starfort) return '성형 요새';
    }
    return (d.names && d.names[cul.bld]) || d.n;
  };
  E.bCost = function (S, f, c, b) {
    let cost = TT.BUILDINGS[b].cost;
    const g = c.gov && S.people[c.gov];
    if (g && g.t === 'admin') cost *= 0.8;
    if (g) cost *= 1 - (g.A - 50) / 500;
    return Math.round(cost);
  };
  // 建てられるか：理由の文字列（空なら建てられる）
  E.canBuild = function (S, f, c, b, slot) {
    const d = TT.BUILDINGS[b];
    if (!d) return '불명';
    if (c.owner !== f.id) return '아국의 도시가 아니다';
    if (c.build) return '건설 중';
    if (c.siege) return '포위되어 있다';
    if (slot !== undefined && slot !== null && c.slots[slot]) return '구획이 차 있다';
    if (c.slots.indexOf(null) < 0) return '빈 구획이 없다';
    if (d.coast && c.sea < 0) return '바다에 접해 있지 않다';
    if (d.max && W.countB(c, b) >= d.max) return '더 이상 지을 수 없다';
    if (b === 'smithy' && !E.canGuns(f)) return '철포 기술이 없다';
    if (d.req) {
      if (d.req.tech === 'citadel') { if (!(f.techs.tenshu || f.techs.sinan || f.techs.starfort)) return '문물 「천수각」 「장려한 건축」 「성형 요새」 중 하나가 필요'; }
      else if (d.req.tech && !f.techs[d.req.tech]) return '문물 「' + TT.TECHS[d.req.tech].n + '」 필요';
      if (d.req.good && !E.goodsOf(S, f)[d.req.good]) return '특산품 「' + TT.GOODS[d.req.good].n + '」 필요';
      if (d.req.b && !W.hasB(c, d.req.b)) return TT.BUILDINGS[d.req.b].n + '필요';
    }
    if (f.gold < E.bCost(S, f, c, b)) return '금이 부족하다';
    return '';
  };
  E.build = function (S, fid, ci, b, slot) {
    const f = S.factions[fid], c = S.cities[ci];
    const why = E.canBuild(S, f, c, b, slot);
    if (why) return why;
    if (slot === undefined || slot === null || c.slots[slot]) slot = c.slots.indexOf(null);
    const cost = E.bCost(S, f, c, b);
    f.gold -= cost;
    c.build = { b, slot, left: (b === 'citadel' || b === 'shipyard') ? 2 : 1 };
    c.slots[slot] = '_' + b; // 건설 중
    return '';
  };
  E.demolish = function (S, fid, ci, slot) {
    const c = S.cities[ci];
    if (c.owner !== fid || !c.slots[slot] || c.slots[slot][0] === '_') return '철거할 수 없다';
    c.slots[slot] = null;
    return '';
  };

  // ---------- 経済 ----------
  const SEASON_FOOD = [0.6, 0.85, 1.85, 0.7];
  E.cityYield = function (S, c) {
    const f = S.factions[c.owner];
    const fx = E.fx(S, f);
    const lf = c.unrest > 0 ? 0.3 : 0.55 + 0.45 * c.loyal / 100;
    const gov = c.gov && S.people[c.gov];
    const gm = 1 + (gov ? (gov.A - 50) / 250 + (gov.t === 'trade' ? 0.15 : 0) : -0.05);
    const nb = b => W.countB(c, b);
    let gold = c.pop * 1.1 + nb('market') * 10 + nb('port') * 8 * (1 + (fx.portGold || 0)) + nb('citadel') * 8 + nb('town') * 4;
    gold += nb('workshop') * (6 + 5 * c.goods.length) * (1 + (fx.work || 0));
    if (fx.jokamachi && (nb('castle') || nb('citadel'))) gold += 5;
    const ig = c.integ === undefined ? 1 : c.integ;
    gold *= lf * gm * (1 + (fx.gold || 0)) * (0.5 + 0.5 * ig);
    let food = (c.pop * 0.75 + nb('farm') * 10 + nb('pasture') * (3 + (fx.pastureFood || 0))) * (1 + (fx.food || 0)) * lf;
    let guns = 0, horses = 0, cannons = 0, elephants = 0;
    if (E.canGuns(f)) guns = nb('smithy') * 120 * (1 + (fx.gunMul || 0));
    horses = nb('pasture') * 150 * (1 + (fx.horse || 0));
    if (W.sphereOf(c) === 'so') horses += c.pop * 30;
    if (f.techs.cannon || f.techs.huoqi) cannons = nb('foundry') * 4 * (1 + (fx.canMul || 0));
    if (f.techs.elephants && E.goodsOf(S, f).elephant) elephants = nb('stable_e') * 8;
    const cul = TT.CULTURES[c.cul] || TT.CULTURES.eu;
    const man = (c.pop * cul.mob * 0.1 * lf + nb('barracks') * 0.6) * (0.3 + 0.7 * ig);
    return { gold, food, guns, horses, cannons, elephants, man };
  };
  // 勢力の収支（1季）
  E.budget = function (S, f) {
    const b = { gold: 0, food: 0, guns: 0, horses: 0, cannons: 0, elephants: 0, man: 0, trade: 0, tribute: 0, upGold: 0, upFood: 0, manCap: 0 };
    const sf = SEASON_FOOD[W.season(S.turn)];
    for (const c of S.cities) {
      if (c.owner !== f.id) continue;
      const y = E.cityYield(S, c);
      b.gold += y.gold; b.food += y.food * sf; b.guns += y.guns; b.horses += y.horses; b.cannons += y.cannons; b.elephants += y.elephants; b.man += y.man;
      b.manCap += c.pop * (TT.CULTURES[c.cul] || TT.CULTURES.eu).mob * (0.3 + 0.7 * (c.integ === undefined ? 1 : c.integ));
    }
    for (const r of S.routes) if (r.fac === f.id && !r.off) b.trade += r.val;
    b.gold += b.trade;
    // 臣従国からの貢納
    const fx = E.fx(S, f);
    for (const fid in S.factions) {
      const v = S.factions[fid];
      if (v.alive && v.over === f.id) b.tribute += (v._lastGold || 0) * 0.15 * (1 + (fx.tribute || 0));
    }
    b.gold += b.tribute;
    if (f.over) b.gold *= 0.85;
    // 維持費
    for (const id in S.armies) {
      const a = S.armies[id];
      if (a.fac !== f.id) continue;
      const g = a.gen && S.people[a.gen];
      const sup = g && g.t === 'supply' ? 0.8 : 1;
      const eliteUp = TT.UNITS.elite.up * (1 - (fx.eliteUp || 0));
      b.upGold += (a.u.inf * TT.UNITS.inf.up + a.u.gun * TT.UNITS.gun.up + a.u.cav * TT.UNITS.cav.up + a.u.elite * eliteUp + a.u.art * TT.UNITS.art.up + a.u.ele * TT.UNITS.ele.up) * sup;
      b.upGold += (a.ships.light * TT.SHIPS.light.up + a.ships.heavy * TT.SHIPS.heavy.up + a.ships.galleon * TT.SHIPS.galleon.up) * 0.6;
      const node = a.at;
      const home = node < TT.GRAPH.NC && S.cities[node].owner === f.id;
      b.upFood += W.men(a) * (home ? 1.0 : 1.4) * sup + a.u.ele * 0.05;
    }
    b.net = b.gold - b.upGold;
    return b;
  };

  // ---------- 徴兵 ----------
  // 1千人（大砲・象は1門/1頭）あたりの費用
  E.unitCost = function (S, f, k) {
    const u = TT.UNITS[k];
    const fx = E.fx(S, f);
    let cost = u.cost;
    if (k === 'cav') cost *= 1 - (fx.cavCost || 0);
    return Math.round(cost);
  };
  // 編成できる最大数
  E.maxRecruit = function (S, f, c, k) {
    if (c.owner !== f.id) return 0;
    const cost = E.unitCost(S, f, k);
    let n = Math.floor(f.gold / cost);
    if (k === 'art') return Math.min(n, Math.floor(f.cannons));
    if (k === 'ele') return Math.min(n, Math.floor(f.elephants));
    n = Math.min(n, Math.floor(f.man));
    if (k === 'gun') n = Math.min(n, Math.floor(f.guns / 1000));
    if (k === 'cav') n = Math.min(n, Math.floor(f.horses / 1000));
    if (k === 'elite') {
      const e = TT.ELITES[f.elite] || {};
      if (e.need && e.need.guns) n = Math.min(n, Math.floor(f.guns / e.need.guns));
      if (e.need && e.need.horses) n = Math.min(n, Math.floor(f.horses / e.need.horses));
      // 精鋭は兵舎か城がある都市で
      if (!W.hasB(c, 'barracks') && !W.hasB(c, 'castle') && !W.hasB(c, 'citadel')) return 0;
    }
    return Math.max(0, n);
  };
  // 都市で兵を編成する。既存の軍（そこにいる）に加えるか、新しい軍を作る
  E.recruit = function (S, fid, ci, k, n, armyId) {
    const f = S.factions[fid], c = S.cities[ci];
    if (!c || c.owner !== fid) return '아국의 도시가 아니다';
    if (c.siege) return '포위되어 있다';
    n = Math.min(n, E.maxRecruit(S, f, c, k));
    if (n <= 0) return '편성할 수 없다';
    const cost = E.unitCost(S, f, k) * n;
    f.gold -= cost;
    if (k === 'art') f.cannons -= n;
    else if (k === 'ele') f.elephants -= n;
    else {
      f.man -= n;
      if (k === 'gun') f.guns -= n * 1000;
      if (k === 'cav') f.horses -= n * 1000;
      if (k === 'elite') {
        const e = TT.ELITES[f.elite] || {};
        if (e.need && e.need.guns) f.guns -= n * e.need.guns;
        if (e.need && e.need.horses) f.horses -= n * e.need.horses;
      }
    }
    let a = armyId && S.armies[armyId];
    if (!a || a.at !== ci || a.prog > 0) a = W.armiesAt(S, ci).find(x => x.fac === fid && x.prog === 0 && W.men(x) + n <= W.supplyCap(S, x));
    const fx = E.fx(S, f);
    const q0 = 30 + W.countB(c, 'barracks') * 10 + (fx.recruitQ || 0);
    if (!a) { a = W.newArmy(S, fid, ci, {}, {}); a.q = q0; E.autoGeneral(S, a); }
    const men0 = W.men(a);
    a.u[k] = Math.round((a.u[k] + n) * 100) / 100;
    if (k !== 'art' && k !== 'ele') a.q = Math.round((a.q * men0 + q0 * n) / Math.max(0.01, men0 + n));
    return '';
  };
  // 雇い兵（牢人・傭兵）。動員の枠を使わず金で雇う。市場のある都市で、季ごとに数に限りがある
  E.MERC_COST = 55;
  E.mercMax = function (S, f, c) {
    if (c.owner !== f.id || c.siege) return 0;
    const mk = W.countB(c, 'market');
    if (!mk) return 0;
    const lim = Math.floor(c.pop * 0.05 + mk * 1.5) - (c.mercT === S.turn ? c.mercN : 0);
    return Math.max(0, Math.min(lim, Math.floor(f.gold / E.MERC_COST)));
  };
  E.hire = function (S, fid, ci, n, armyId) {
    const f = S.factions[fid], c = S.cities[ci];
    if (!c || c.owner !== fid) return '아국의 도시가 아니다';
    n = Math.min(n, E.mercMax(S, f, c));
    if (n <= 0) return '고용할 자가 없다(시장 필요. 계절마다 상한 있음)';
    f.gold -= n * E.MERC_COST;
    if (c.mercT !== S.turn) { c.mercT = S.turn; c.mercN = 0; }
    c.mercN += n;
    let a = armyId && S.armies[armyId];
    if (!a || a.at !== ci || a.prog > 0) a = W.armiesAt(S, ci).find(x => x.fac === fid && x.prog === 0 && W.men(x) + n <= W.supplyCap(S, x));
    if (!a) { a = W.newArmy(S, fid, ci, {}, {}); a.q = 35; E.autoGeneral(S, a); }
    const men0 = W.men(a);
    a.u.inf = Math.round((a.u.inf + n) * 100) / 100;
    a.q = Math.round((a.q * men0 + 35 * n) / Math.max(0.01, men0 + n));
    return '';
  };
  // 船の建造
  E.shipCost = function (S, f, c, k) {
    let cost = TT.SHIPS[k].cost;
    const fx = E.fx(S, f);
    if (fx.shipCost) cost *= 1 - fx.shipCost;
    if (W.hasB(c, 'shipyard')) cost *= 0.75;
    return Math.round(cost);
  };
  E.canShip = function (S, f, c, k) {
    if (c.owner !== f.id) return '아국의 도시가 아니다';
    if (c.sea < 0) return '바다에 접해 있지 않다';
    if (!W.hasB(c, 'port')) return '항구가 필요';
    if (f.haikin) return '해금 때문에 큰 선단은 만들 수 없다';
    const d = TT.SHIPS[k];
    if (d.req && d.req.b && !W.hasB(c, d.req.b)) return '조선소가 필요';
    if (d.req && d.req.tech && !f.techs[d.req.tech]) return '문물 「' + TT.TECHS[d.req.tech].n + '」 필요';
    if (f.gold < E.shipCost(S, f, c, k)) return '금이 부족하다';
    return '';
  };
  E.buildShips = function (S, fid, ci, k, n) {
    const f = S.factions[fid], c = S.cities[ci];
    let done = 0;
    for (let i = 0; i < n; i++) {
      if (E.canShip(S, f, c, k)) break;
      f.gold -= E.shipCost(S, f, c, k);
      done++;
    }
    if (!done) return E.canShip(S, f, c, k) || '만들 수 없다';
    let a = W.armiesAt(S, ci).find(x => x.fac === fid && x.prog === 0 && W.men(x) + n <= W.supplyCap(S, x));
    if (!a) { a = W.newArmy(S, fid, ci, {}, {}); E.autoGeneral(S, a); }
    a.ships[k] += done;
    return '';
  };
  E.disband = function (S, aid, part) {
    const a = S.armies[aid];
    if (!a) return;
    const f = S.factions[a.fac];
    if (!part) {
      // 兵の一部は動員の枠に戻る
      f.man += W.men(a) * 0.5;
      if (a.gen) { const p = S.people[a.gen]; if (p) p.army = null; }
      delete S.armies[aid];
    }
  };

  // 将の自動割り当て（いなければ空いている家臣から）
  E.freePeople = function (S, fid) {
    const y = W.year(S.turn);
    return Object.values(S.people).filter(p => p.alive && p.fac === fid && y >= p.appear && !p.army);
  };
  E.autoGeneral = function (S, a) {
    if (a.gen) return;
    const f = S.factions[a.fac];
    const free = E.freePeople(S, a.fac).filter(p => (p.id !== f.ruler || W.armiesOf(S, a.fac).length <= 1) && (p.at === null || p.at === undefined || p.id === f.ruler));
    if (!free.length) return;
    free.sort((x, y) => y.L - x.L);
    E.setGeneral(S, a, free[0].id);
  };
  E.setGeneral = function (S, a, pid) {
    if (a.gen) { const o = S.people[a.gen]; if (o) o.army = null; }
    a.gen = null;
    if (!pid) return;
    const p = S.people[pid];
    if (!p) return;
    if (p.army && S.armies[p.army]) S.armies[p.army].gen = null;
    // 城主を兼ねていたら外す
    if (p.at !== null && p.at !== undefined) { const c = S.cities[p.at]; if (c && c.gov === p.id) c.gov = null; p.at = null; }
    p.army = a.id; a.gen = p.id;
  };
  E.setGovernor = function (S, ci, pid) {
    const c = S.cities[ci];
    if (c.gov) { const o = S.people[c.gov]; if (o) o.at = null; }
    c.gov = null;
    if (!pid) return;
    const p = S.people[pid];
    if (p.army && S.armies[p.army]) S.armies[p.army].gen = null;
    p.army = null;
    if (p.at !== null && p.at !== undefined) { const o = S.cities[p.at]; if (o && o.gov === p.id) o.gov = null; }
    p.at = ci; c.gov = pid;
  };

  // 軍の合流・分割
  E.merge = function (S, aid, bid) {
    const a = S.armies[aid], b = S.armies[bid];
    if (!a || !b || a.fac !== b.fac || a.at !== b.at || a.prog || b.prog) return '같은 장소에 있지 않다';
    const ma = W.men(a), mb = W.men(b);
    for (const k in a.u) a.u[k] = Math.round((a.u[k] + b.u[k]) * 100) / 100;
    for (const k in a.ships) a.ships[k] += b.ships[k];
    a.q = Math.round((a.q * ma + b.q * mb) / Math.max(0.01, ma + mb));
    if (!a.gen && b.gen) { E.setGeneral(S, a, b.gen); }
    else if (b.gen) { const p = S.people[b.gen]; if (p) p.army = null; }
    delete S.armies[bid];
    return '';
  };
  // 分割：割合 r（0〜1）の兵と船を新しい軍に
  E.split = function (S, aid, r, shipsToo) {
    const a = S.armies[aid];
    if (!a || a.prog) return null;
    const b = W.newArmy(S, a.fac, a.at, {}, {});
    for (const k in a.u) {
      const v = k === 'art' || k === 'ele' ? Math.floor(a.u[k] * r) : Math.round(a.u[k] * r * 10) / 10;
      b.u[k] = v; a.u[k] = Math.round((a.u[k] - v) * 100) / 100;
    }
    if (shipsToo) for (const k in a.ships) { const v = Math.floor(a.ships[k] * r); b.ships[k] = v; a.ships[k] -= v; }
    b.q = a.q;
    E.autoGeneral(S, b);
    return b;
  };

  // ---------- 経路 ----------
  E.speed = function (S, a) {
    const f = S.factions[a.fac];
    const fx = E.fx(S, f);
    const g = a.gen && S.people[a.gen];
    let land = TT.LAND_SPEED * (1 + (fx.landSpd || 0));
    const men = W.men(a);
    if (men > 0 && a.u.cav / men > 0.6) land *= 1.25;
    if (a.u.art > 0 || a.u.ele > 0) land *= 0.9;
    if (g && g.t === 'supply') land *= 1.25;
    let sea = TT.SEA_SPEED * (1 + (fx.seaSpd || 0));
    if (g && g.t === 'sail') sea *= 1.4;
    return { land, sea };
  };
  // 経路：ダイクストラ。戻り値は通る点の列（今いる点は含まない）と所要の季数
  E.path = function (S, a, dest, opt) {
    opt = opt || {};
    const GR = TT.GRAPH;
    const N = GR.N;
    const sp = E.speed(S, a);
    const sail = W.canSail(S, a), ocean = W.canOcean(S, a);
    const dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
    const start = a.at;
    dist[start] = 0;
    // 単純な二分ヒープ
    const hk = [], hv = [];
    const push = (k, v) => { hk.push(k); hv.push(v); let i = hk.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hv[p] <= hv[i]) break; [hk[p], hk[i]] = [hk[i], hk[p]]; [hv[p], hv[i]] = [hv[i], hv[p]]; i = p; } };
    const pop = () => { const k = hk[0], v = hv[0]; const lk = hk.pop(), lv = hv.pop(); if (hk.length) { hk[0] = lk; hv[0] = lv; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hk.length) break; if (c + 1 < hk.length && hv[c + 1] < hv[c]) c++; if (hv[c] >= hv[i]) break; [hk[c], hk[i]] = [hk[i], hk[c]]; [hv[c], hv[i]] = [hv[i], hv[c]]; i = c; } } return [k, v]; };
    push(start, 0);
    while (hk.length) {
      const [n, d] = pop();
      if (d > dist[n]) continue;
      if (n === dest) break;
      // 敵の都市の先へは進まない（そこで止まって攻める）
      if (n !== start && n < GR.NC && W.hostile(S, a.fac, S.cities[n].owner)) continue;
      for (const e of GR.adj[n]) {
        const m = e.to;
        let cost;
        if (e.k === 'land' || e.k === 'strait') cost = e.len / sp.land;
        else if (e.k === 'port') { if (!sail) continue; cost = e.len / sp.sea + 0.1; }
        else if (e.k === 'sea') { if (!sail) continue; cost = e.len / sp.sea; }
        else if (e.k === 'ocean') { if (!ocean) continue; cost = e.len / sp.sea; }
        else continue;
        if (m < GR.NC) {
          const ow = S.cities[m].owner;
          if (!W.passable(S, a.fac, ow)) continue;
        } else if (GR.kind[m] === 'x') continue;
        const nd = d + cost;
        if (nd < dist[m]) { dist[m] = nd; prev[m] = n; push(m, nd); }
      }
    }
    if (!isFinite(dist[dest])) return null;
    const out = [];
    let n = dest;
    while (n !== start) { out.push(n); n = prev[n]; }
    out.reverse();
    return { nodes: out, t: dist[dest] };
  };
  // 移動の命令
  E.order = function (S, aid, dest) {
    const a = S.armies[aid];
    if (!a) return '군이 없다';
    if (a.prog > 0) return '이동 중';
    if (dest === a.at) { a.path = []; a.target = -1; return ''; }
    const p = E.path(S, a, dest);
    if (!p) return '그곳에는 갈 수 없다';
    a.path = p.nodes; a.target = dest; a.eta = p.t;
    return '';
  };

  // ---------- 交易路 ----------
  E.routeGoods = function (S, r) {
    if (r.off) {
      const o = TT.TERRAIN.OFFMAP.find(x => x.id === r.b);
      return o ? o.goods : [];
    }
    const c = S.cities[r.b];
    return c ? c.goods : [];
  };
  E.routeSlots = function (S, f) {
    const fx = E.fx(S, f);
    // 枠は市場と港の数の平方根で増える（大国ほど1本ずつを選ぶ）
    let mp = 0;
    for (const c of S.cities) if (c.owner === f.id) mp += W.countB(c, 'market') + W.countB(c, 'port');
    let n = 1 + Math.floor(1.6 * Math.sqrt(mp)) + (fx.routes || 0);
    const r = f.ruler && S.people[f.ruler];
    if (r && r.t === 'trade') n += 1;
    return n;
  };
  // 交易路の候補：自国の都市（市場か港）から、平和な相手の都市（市場か港）へ
  E.routeCandidates = function (S, f, fromCi) {
    const GR = TT.GRAPH;
    const from = S.cities[fromCi];
    if (!from || from.owner !== f.id) return [];
    const hasMk = W.hasB(from, 'market'), hasPort = W.hasB(from, 'port');
    if (!hasMk && !hasPort) return [];
    const out = [];
    // 陸路（市場どうし）：グラフ上の距離
    const dl = E.graphDist(fromCi, false, 26);
    const ds = hasPort && !(f.haikin) ? E.graphDist(fromCi, true, 90) : null;
    for (const c of S.cities) {
      if (c.i === fromCi) continue;
      if (W.hostile(S, f.id, c.owner)) continue;
      if (S.routes.some(r => r.fac === f.id && r.a === fromCi && r.b === c.i)) continue;
      let kind = null, d = Infinity;
      if (hasMk && (W.hasB(c, 'market') || W.hasB(c, 'port')) && isFinite(dl[c.i])) { kind = 'land'; d = dl[c.i]; }
      if (ds && W.hasB(c, 'port') && isFinite(ds[c.i]) && (kind === null || ds[c.i] < d * 0.8)) { kind = 'sea'; d = ds[c.i]; }
      if (!kind) continue;
      out.push({ a: fromCi, b: c.i, kind, d, val: E.routeValue(S, f, from, c, d, kind) });
    }
    // 地図の外の交易地
    if (ds) {
      const ocean = f.techs.oceanic || f.techs.galleon || f.techs.monsoon;
      for (const o of TT.TERRAIN.OFFMAP) {
        const ni = GR.index[o.id];
        if (!isFinite(ds[ni])) continue;
        if (!ocean) continue;
        if (S.routes.some(r => r.fac === f.id && r.b === o.id)) continue;
        out.push({ a: fromCi, b: o.id, off: true, kind: 'sea', d: ds[ni], val: E.offValue(S, f, o, ds[ni]) });
      }
    }
    out.sort((x, y) => y.val - x.val);
    return out;
  };
  E.graphDist = function (src, sea, maxD) {
    const GR = TT.GRAPH;
    const d = new Float64Array(GR.N).fill(Infinity);
    d[src] = 0;
    const q = [src];
    // 小さなグラフなので単純な緩和で十分
    let it = 0;
    while (q.length && it++ < 200000) {
      const n = q.shift();
      for (const e of GR.adj[n]) {
        if (!sea && e.k !== 'land' && e.k !== 'strait') continue;
        if (sea && e.k === 'land') continue;
        if (sea && e.k === 'strait') continue;
        if (sea && n !== src && n < GR.NC) continue; // 港から港へは海を通る
        const nd = d[n] + e.len;
        if (nd > maxD) continue;
        if (nd < d[e.to]) { d[e.to] = nd; q.push(e.to); }
      }
    }
    return d;
  };
  E.routeValue = function (S, f, from, to, d, kind) {
    const fx = E.fx(S, f);
    const mine = E.goodsOf(S, f);
    let v = 3 + Math.min(d, 40) * (kind === 'sea' ? 0.12 : 0.18);
    for (const g of to.goods) v += TT.GOODS[g].v * (mine[g] === 'own' ? 0.2 : 0.6) * ((g === 'pepper' || g === 'spice') ? 1 + (fx.spiceVal || 0) : 1);
    if (to.owner !== f.id) v *= 1.2;
    if (W.sphereOf(to) !== W.sphereOf(from)) v *= 1.15;
    v *= 1 + (fx.trade || 0) + (kind === 'land' ? (fx.landTrade || 0) : 0);
    if (W.hasB(to, 'market')) v *= 1.1;
    v *= 0.7;
    return Math.round(v * 10) / 10;
  };
  E.offValue = function (S, f, o, d) {
    const fx = E.fx(S, f);
    let v = 8 + Math.min(d, 90) * 0.08;
    for (const g of o.goods) v += TT.GOODS[g].v * 0.8;
    v *= 1 + (fx.trade || 0);
    if (o.owner !== f.id) v *= 0.8;
    return Math.round(v * 10) / 10;
  };
  E.openRoute = function (S, fid, cand) {
    const f = S.factions[fid];
    if (S.routes.filter(r => r.fac === fid).length >= E.routeSlots(S, f)) return '교역로 한도가 가득 참';
    if (f.gold < 20) return '금이 부족하다(20)';
    f.gold -= 20;
    S.routes.push({ id: 'r' + (S.nextId++), fac: fid, a: cand.a, b: cand.b, kind: cand.kind, off: !!cand.off, val: cand.val, d: cand.d, since: S.turn });
    E.invalidate(f);
    return '';
  };
  E.closeRoute = function (S, rid) {
    const r = S.routes.find(x => x.id === rid);
    S.routes = S.routes.filter(x => x.id !== rid);
    if (r) E.invalidate(S.factions[r.fac]);
  };
  // 交易路の見直し（戦争・都市の喪失で止まる）
  E.checkRoutes = function (S) {
    S.routes = S.routes.filter(r => {
      const f = S.factions[r.fac];
      if (!f || !f.alive) return false;
      const a = S.cities[r.a];
      if (!a || a.owner !== r.fac) return false;
      if (!r.off) {
        const b = S.cities[r.b];
        if (!b) return false;
        if (W.hostile(S, r.fac, b.owner)) { r.paused = true; return true; }
        r.paused = false;
        r.val = E.routeValue(S, f, a, b, r.d, r.kind);
      } else {
        const o = TT.TERRAIN.OFFMAP.find(x => x.id === r.b);
        r.val = E.offValue(S, f, o, r.d);
      }
      return true;
    });
  };

  // ---------- 文物（交流度） ----------
  E.xpGain = function (S, f) {
    const g = {};
    const fx = E.fx(S, f);
    for (const c of S.cities) {
      if (c.owner !== f.id) continue;
      const sp = W.sphereOf(c);
      g[sp] = (g[sp] || 0) + 0.5 + c.pop * 0.02;
      const ac = W.countB(c, 'academy');
      if (ac) g[sp] += ac * 3 * (1 + (fx.learn || 0));
    }
    for (const r of S.routes) {
      if (r.fac !== f.id || r.paused) continue;
      let sp;
      if (r.off) { const o = TT.TERRAIN.OFFMAP.find(x => x.id === r.b); sp = o && (o.owner === 'spain' || o.owner === 'portugal') ? 'eu' : 'eu'; }
      else sp = W.sphereOf(S.cities[r.b]);
      g[sp] = (g[sp] || 0) + 1.6;
      // 相手が別の文化圏の勢力なら、その勢力の文化圏も少し
      if (!r.off) { const o = S.factions[S.cities[r.b].owner]; const osp = (TT.CULTURES[o.cul] || {}).sp; if (osp && osp !== sp) g[osp] = (g[osp] || 0) + 0.6; }
    }
    return g;
  };
  // 次に覚える文物
  E.nextTech = function (f, sp) {
    const list = Object.keys(TT.TECHS).filter(t => TT.TECHS[t].s === sp).sort((a, b) => TT.TECHS[a].t - TT.TECHS[b].t);
    return list.find(t => !f.techs[t]) || null;
  };
  E.techStep = function (S, f, rep) {
    const g = E.xpGain(S, f);
    for (const sp in g) {
      f.xp[sp] = (f.xp[sp] || 0) + g[sp];
      for (;;) {
        const t = E.nextTech(f, sp);
        if (!t) break;
        const need = TT.TECH_PTS[TT.TECHS[t].t - 1];
        if (f.xp[sp] < need) break;
        f.techs[t] = S.turn + 1;
        E.invalidate(f);
        if (rep) rep.push({ type: 'tech', fac: f.id, tech: t });
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
