// プレイヤーの代わりに遊ぶ簡単な自動操作（人の上手な遊び方の近似。楽しさの代わりにはならない）
const BOT = {};
BOT.setup = function (S) { S._bot = { tries: {} }; };
BOT.play = function (S, opt) {
  opt = opt || {};
  const TT = globalThis.TT, W = TT.W, E = TT.E, D = TT.D, AI = TT.AI;
  const P = S.player, f = S.factions[P];
  if (!f || !f.alive) return;
  const rep = [];
  // 申し出への返事
  for (const o of S.offers.slice()) {
    if (o.type === 'vassal') D.answer(S, o, true, rep);
    else if (o.type === 'peace') D.answer(S, o, (W.rel(S, o.from, P).wt || 0) > 8 || D.blocPower(S, o.from) > D.blocPower(S, P), rep);
    else D.answer(S, o, false, rep);
  }
  W.updateStats(S);
  // 交易路
  const slots = E.routeSlots(S, f);
  let have = S.routes.filter(r => r.fac === P).length;
  if (have < slots && f.gold > 60) {
    let best = null;
    for (const c of W.citiesOf(S, P)) { const cs = E.routeCandidates(S, f, c.i); if (cs[0] && (!best || cs[0].val > best.val)) best = cs[0]; }
    if (best) E.openRoute(S, P, best);
  }
  // 外交：臣従の要求・併合・宣戦
  const nb = D.neighbors(S, P);
  for (const o in nb) {
    const g = S.factions[o];
    if (!g || !g.alive || g.over) continue;
    // opt.gifts：目隠しの試遊の人と同じく、贈り物で友好を上げてから臣従を求める
    if (opt.gifts && f.gold > 120 && W.rel(S, P, o).op < 80 && D.vassalChance(S, P, o) < 0.5 && !(S._bot.gift && S._bot.gift[o] > S.turn - 2)) { (S._bot.gift = S._bot.gift || {})[o] = S.turn; D.gift(S, P, o, 50); }
    if (D.vassalChance(S, P, o) > (opt.gifts ? 0.15 : 0.25) && !(S._bot.tries[o] > S.turn - 4)) { S._bot.tries[o] = S.turn; D.demandVassal(S, P, o, rep); }
  }
  for (const vid in S.factions) { const v = S.factions[vid]; if (v.alive && v.over === P && !D.canAnnex(S, P, vid)) D.annex(S, P, vid, rep); }
  const wars = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive);
  const myP = D.blocPower(S, P);
  // 主力（いちばん大きな軍）が海を渡れるか
  const main = W.armiesOf(S, P).sort((a, b) => W.men(b) - W.men(a))[0];
  const seaOK = !!main && W.canSail(S, main) && W.men(main) >= f.stat.men * 0.3;
  const landTarget = Object.keys(nb).some(o => nb[o] === 'land' && S.factions[o] && S.factions[o].alive && !W.sameBloc(S, P, o) && W.rel(S, P, o).st === 'peace' && myP / Math.max(0.5, D.blocPower(S, o)) >= 1.3);
  if (wars.length) S._bot.lastWar = S.turn;
  if (wars.length < (S.turn < 16 ? 1 : (opt.maxWars || (f.stat.cities > 80 ? 3 : 2)))) {
    let best = null, bs = 0;
    for (const o in nb) {
      const g = S.factions[o];
      if (!g || !g.alive || W.sameBloc(S, P, o)) continue;
      const r = W.rel(S, P, o);
      if (r.st !== 'peace') continue;
      if ((opt.landOnly || !seaOK) && nb[o] !== 'land') continue;
      const ratio = myP / Math.max(0.5, D.blocPower(S, o));
      // 長く戦がなければ、互角の相手にも挑む（人なら時機を選んで大国とも戦う）
      if (ratio < (S.turn - (S._bot.lastWar || 0) > 8 ? 1.0 : 1.3)) continue;
      const sc = Math.min(ratio, 4) * (nb[o] === 'land' ? 1 : 0.4) * (g.stat.pop + 5);
      if (sc > bs) { bs = sc; best = o; }
    }
    if (best) D.declare(S, P, best, rep);
  }
  // 内政・徴兵・軍
  AI.economy(S, f, false);
  // 戦の最中は、金の許すかぎり兵を集める（兵糧は金でも買える）
  const atWar = Object.keys(f.rel).some(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive);
  // 陸で攻める相手がなく、海を渡る準備の最中は、兵を増やさず金を船にまわす
  const fleetPrep = !atWar && !landTarget && main && W.cap(S, main) < W.men(main);
  if (!fleetPrep) AI.recruit(S, f, atWar && f.gold > 200 ? f.stat.men + f.gold / 40 : 0);
  // 船：海の向こうの敵がいるか、陸で攻める相手がいなくなったら、主力に船をつける
  const enemiesSea = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && nb[o] !== 'land');
  if ((enemiesSea.length || (!wars.length && !landTarget)) && f.gold > 150 && main && W.cap(S, main) < W.men(main)) {
    const here = main.at < TT.GRAPH.NC && S.cities[main.at].owner === P && S.cities[main.at].sea >= 0 && W.hasB(S.cities[main.at], 'port');
    if (here) {
      const c = S.cities[main.at];
      const k = E.canShip(S, f, c, 'heavy') ? 'light' : 'heavy';
      const need = Math.ceil((W.men(main) - W.cap(S, main)) * 1000 / TT.SHIPS[k].cap);
      E.buildShips(S, P, main.at, k, Math.min(need, Math.floor((f.gold - 100) / E.shipCost(S, f, c, k))));
    } else if (!main.path.length && !(opt.noPortMove)) {
      // いちばん近い港へ
      let best = -1, bt = 1e9;
      for (const c of W.citiesOf(S, P)) {
        if (c.sea < 0 || !W.hasB(c, 'port')) continue;
        const pth = E.path(S, main, c.i);
        if (pth && pth.t < bt) { bt = pth.t; best = c.i; }
      }
      if (best >= 0) E.order(S, main.id, best);
    }
  }
  AI.military(S, f, false, { reach: 1.6, always: true });
  return rep;
};
module.exports = BOT;
globalThis.TT.BOT = BOT;
