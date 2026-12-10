// REALMFORGE IV — REALMS ／ ほかの勢力の考え（交易・軍・外交・使者）と、世界の出来事
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data;
  const Sim = RF4.Sim;
  const { GOODS, GOOD_IDS, FACTIONS, FACTION_IDS, CITIES, CITY_IDS, WALL_MUL, MONTH } = D;
  const rnd = S => Sim.rnd(S);
  const pk = Sim.pk;

  const AIS = FACTION_IDS.filter(f => f !== 'player');
  const month = S => Math.floor(S.day / MONTH);

  // ---------------------------------------------------------------- 交易
  function scoreTrade(S, f, h, c, ndF, ndP, path) {
    const p = S.c[c].owner;
    const q = Sim.cargoCap(S, f, h, path);
    let bs = null, bsv = 0, bb = null, bbv = 0;
    GOOD_IDS.forEach(g => {
      const a = Math.min(q, Sim.avail(S, f, g, ndF));
      if (a > 2) {
        const v = a * (Sim.priceFor(S, p, g, a, ndP) - Sim.price(S, f, g, ndF));
        if (v > bsv) { bsv = v; bs = g; }
      }
      const b = Math.min(q, Sim.avail(S, p, g, ndP));
      if (b > 2 && g !== bs) {
        const v = b * (Sim.price(S, f, g, ndF) - Sim.priceFor(S, p, g, -b, ndP));
        if (v > bbv) { bbv = v; bb = g; }
      }
    });
    const days = Sim.pathDays(path, 'caravan');
    return { sell: bs, buy: bb, total: bsv + bbv - days * 0.6, days };
  }
  function planRoutes(S, f, init) {
    const F = S.f[f];
    if (!F.alive) return;
    const mine = Sim.routesOf(S, f);
    // 割に合わなくなった路をたたむ
    if (!init && (S.day + AIS.indexOf(f) * 7) % 60 < MONTH) {
      const ndF = Sim.needs(S, f);
      mine.forEach(r => {
        const p = S.c[r.to].owner;
        if (r.blocked && S.day - r.born > 90) { Sim.closeRoute(S, r.id); return; }
        if (!r.path) return;
        const sc = scoreTrade(S, f, r.home, r.to, ndF, Sim.needs(S, p), r.path);
        if (sc.total < 4 && S.day - r.born > 60) Sim.closeRoute(S, r.id);
        else if (sc.sell !== r.sell || sc.buy !== r.buy) { r.sell = sc.sell; r.buy = sc.buy; }
      });
    }
    const cap = Sim.caravanCap(S, f);
    if (Sim.routesOf(S, f).length >= cap) return;
    const ndF = Sim.needs(S, f);
    let best = null, bestP = null;
    const homes = Sim.citiesOf(S, f);
    const ndCache = {};
    CITY_IDS.forEach(c => {
      const p = S.c[c].owner;
      if (p === f) return;
      if (!Sim.tradeOk(S, f, p).ok) return;
      if (Sim.rel(S, f, p) < -10) return;
      if (S.routes.some(r => r.owner === f && r.to === c)) return;
      const ndP = ndCache[p] || (ndCache[p] = Sim.needs(S, p));
      homes.forEach(h => {
        const path = Sim.findPath(S, h, c, f, 'caravan');
        if (!path || path.length > 4) return;
        const sc = scoreTrade(S, f, h, c, ndF, ndP, path);
        sc.h = h; sc.c = c; sc.p = p;
        if (p === 'player') { if (!bestP || sc.total > bestP.total) bestP = sc; }
        else if (!best || sc.total > best.total) best = sc;
      });
    });
    // プレイヤーへの交易の申し出
    if (!init && bestP && bestP.total > 14 && (!best || bestP.total > best.total * 0.9) && S.unlock.build) {
      const last = F.ai.lastOffer.player || -999;
      if (S.day - last > 150 && Sim.rel(S, f, 'player') >= 0 && S.reqs.filter(q => q.kind === 'trade').length < 1 && !S.routes.some(r => r.owner === f && S.c[r.to].owner === 'player')) {
        F.ai.lastOffer.player = S.day;
        Sim.addReq(S, { kind: 'trade', from: f, home: bestP.h, to: bestP.c, sell: bestP.sell, buy: bestP.buy, until: S.day + 75 });
        return;
      }
    }
    if (best && best.total > 8) Sim.openRoute(S, f, best.h, best.c, best.sell, best.buy, init);
  }

  // ---------------------------------------------------------------- 軍
  function desiredTroops(S, f) {
    const P = FACTIONS[f];
    let t = 0;
    Sim.citiesOf(S, f).forEach(c => { t += 3 + S.c[c].L * 2.5 + S.c[c].walls; });
    t *= 0.6 + P.aggr * 0.45;
    const war = Sim.enemiesOf(S, f).length > 0;
    if (war || S.f[f].ai.intent) t *= 1.25;
    else if (Sim.threatened(S, f)) t *= 1.15;
    if (f === 'march') t *= 1 + Math.min(0.4, month(S) / 90);
    // 狙われている国は、相手の兵力に見合うだけ集めようとする
    const mi = S.f.march.ai.intent;
    if (f !== 'march' && S.f.march.alive && (Sim.isWar(S, f, 'march') || (mi && mi.target === f))) {
      t = Math.max(t, Sim.troopsOf(S, 'march') * 0.45);
    }
    return t;
  }
  function recruitAI(S, f) {
    const F = S.f[f];
    const have = Sim.troopsOf(S, f);
    const want = desiredTroops(S, f);
    if (have >= want) return;
    const merc = f === 'republic' || f === 'elves' || FACTIONS[f].minor;
    const atWar = Sim.enemiesOf(S, f).length > 0;
    let n = Math.min(atWar && F.gold > 400 ? 8 : 4, Math.ceil(want - have));
    // どの都市に置くか：囲まれそう・前線・都
    const cs = Sim.citiesOf(S, f).filter(c => !Sim.sieged(S, c));
    if (!cs.length) return;
    const en = Sim.enemiesOf(S, f);
    cs.sort((a, b) => frontScore(S, f, b, en) - frontScore(S, f, a, en));
    for (const c of cs) {
      if (n <= 0) break;
      const room = Math.floor(Sim.garCap(S, c) - S.c[c].gar);
      let k = Math.min(n, room);
      if (k <= 0) continue;
      const costG = D.RECRUIT.gold * (merc && F.stock.arms < 5 ? 2 : 1);
      const reserve = 40;
      k = Math.min(k, Math.floor((F.gold - reserve) / costG));
      if (!(merc && F.stock.arms < 5)) k = Math.min(k, Math.floor(F.stock.arms / D.RECRUIT.arms));
      if (k <= 0) continue;
      F.gold -= costG * k;
      if (!(merc && F.stock.arms < 5)) F.stock.arms -= D.RECRUIT.arms * k;
      S.c[c].gar += k;
      n -= k;
    }
  }
  // 脅かされた国は城壁を築く
  function fortify(S, f) {
    const F = S.f[f];
    if (!Sim.threatened(S, f)) return;
    const en = Sim.enemiesOf(S, f);
    const cs = Sim.citiesOf(S, f).filter(c => S.c[c].walls < 3 && !Sim.sieged(S, c));
    if (!cs.length) return;
    cs.sort((a, b) => frontScore(S, f, b, en) - frontScore(S, f, a, en));
    const c = cs[0];
    const cost = 150 * (S.c[c].walls + 1);
    if (F.gold >= cost + 150 && F.stock.timber >= 20) {
      F.gold -= cost; F.stock.timber -= 20; S.c[c].walls++;
      if (S.known[c]) Sim.news(S, '「' + CITIES[c].name + '」이 성벽을 두껍게 했다', 'build', [c], 1);
    }
  }
  function frontScore(S, f, c, en) {
    let s = CITIES[c].capital ? 2 : 0;
    en.forEach(e => Sim.citiesOf(S, e).forEach(x => { const p = Sim.findPath(S, c, x, f, 'army'); if (p && p.length <= 2) s += 3; }));
    const it = S.f[f].ai.intent;
    if (it && it.city) { const p = Sim.findPath(S, c, it.city, f, 'army'); if (p) s += 6 - Math.min(6, p.length); }
    return s;
  }
  function spareAt(S, f, c) {
    let s = Math.max(0, S.c[c].gar - Sim.minGar(S, c) - (Sim.sieged(S, c) ? 99 : 0));
    S.armies.forEach(a => { if (a.owner === f && a.at === c && a.mode === 'idle') s += a.troops; });
    return s;
  }
  function defenseOf(S, cid) {
    const c = S.c[cid], o = c.owner;
    let d = c.gar * Sim.quality(S, o, cid);
    S.armies.forEach(a => { if (a.at === cid && a.mode === 'station') d += a.troops * a.q; });
    S.armies.forEach(a => { if (a.mode === 'march' && a.target === cid && Sim.friendly(S, a.owner, o)) d += a.troops * a.q; });
    return d;
  }
  function wallOf(S, cid) { return WALL_MUL[S.c[cid].walls] * (CITIES[cid].land === 'mountain' ? 1.15 : 1); }
  function launch(S, f, from, n, target) {
    // まず待機中の軍勢を使う
    let left = n;
    S.armies.forEach(a => {
      if (left <= 0) return;
      if (a.owner === f && a.at === from && a.mode === 'idle') {
        const r = Sim.redirectArmy(S, a.id, target);
        if (r.ok) left -= a.troops;
      }
    });
    if (left >= 1) {
      const k = Math.min(Math.floor(left), Math.floor(S.c[from].gar - Sim.minGar(S, from)));
      if (k >= 1) Sim.marchArmy(S, f, from, k, target);
    }
  }
  function offensive(S, f) {
    const en = Sim.enemiesOf(S, f);
    if (!en.length) return;
    const F = S.f[f];
    const P = FACTIONS[f];
    const qf = P.quality;
    // 攻めに出ている軍勢がいれば、それで足りるか
    const busy = S.armies.filter(a => a.owner === f && (a.mode === 'siege' || (a.mode === 'march' && a.target && S.c[a.target].owner !== f && !Sim.friendly(S, f, S.c[a.target].owner))));
    const targets = [];
    en.forEach(e => {
      const w = S.war[pk(f, e)];
      const offensiveRole = (w && w.by === f) || P.aggr >= 0.5;
      const enemyAtMyGates = S.armies.some(a => a.owner === e && (a.mode === 'siege' || a.mode === 'march') && a.target && S.c[a.target].owner === f);
      const strongEnough = Sim.blocPower(S, f) > Sim.power(S, e) * 1.25;
      Sim.citiesOf(S, e).forEach(t => {
        const reclaim = S.c[t].origin === f;
        if (!offensiveRole && !reclaim) {
          // 守る側でも、はっきり勝っているときだけ反撃する
          if (P.aggr < 0.1 || !(e === 'march' || e === 'player') || enemyAtMyGates || !strongEnough) return;
        }
        if (!offensiveRole && reclaim && enemyAtMyGates) return;
        let des = 1;
        if (reclaim) des += 1.5;
        if (F.ai.intent && F.ai.intent.city === t) des += 1.5;
        if (F.ai.goal === t) des += 1.5;
        if (CITIES[t].capital && CITIES[t].f === e) des += 0.3;
            // ねらいの都市を取ったあとは、しばらく守りを固める（取り返しだけは行う）
        if (F.ai.consolidate > S.day && !reclaim) return;
        targets.push({ t, e, des });
      });
    });
    // 諸侯会議を阻む戦：辺境伯はリーヴェル家の都市だけを狙う（道がなければ道をひらく都市）
    if (f === 'march' && S.council && !S.council.done && Sim.isWar(S, f, 'player')) {
      const mineP = targets.filter(x => x.e === 'player');
      const reach = mineP.filter(x => Sim.citiesOf(S, f).some(h => Sim.findPath(S, h, x.t, f, 'army')));
      let keep;
      if (reach.length) keep = reach;
      else keep = targets.filter(x => Sim.citiesOf(S, f).some(h => { const p = Sim.findPath(S, h, x.t, f, 'army'); return p && p.length <= 2; }));
      keep.forEach(x => { if (x.t === 'rievel') x.des += 3; });
      targets.length = 0;
      keep.forEach(x => targets.push(x));
    }
    if (!targets.length) return;
    // すでに囲んでいるなら援軍を足す
    busy.forEach(a => {
      if (a.mode !== 'siege') return;
      const t = a.at;
      let A = 0; S.armies.forEach(x => { if (x.mode === 'siege' && x.at === t && x.owner === f) A += x.troops * x.q; });
      const need = Math.sqrt(wallOf(S, t)) * defenseOf(S, t) * 1.2;
      if (A < need) {
        const add = (need - A) / qf + 1;
        const h = nearestWithSpare(S, f, t, add * 0.5);
        if (h) launch(S, f, h.c, Math.min(h.spare, add), t);
      }
    });
    if (busy.length >= (f === 'march' ? 2 : 1)) return;
    let best = null;
    targets.forEach(x => {
      if (busy.some(a => a.target === x.t || a.at === x.t)) return;
      const need = Math.sqrt(wallOf(S, x.t)) * defenseOf(S, x.t) * 1.35 / qf + 1;
      const h = nearestWithSpare(S, f, x.t, need);
      if (!h) return;
      const sc = x.des / (1 + h.days / 25) / (1 + need / 40);
      if (!best || sc > best.sc) best = { ...x, need, h, sc };
    });
    if (!best) return;
    let n = Math.min(best.h.spare, best.need * 1.4);
    launch(S, f, best.h.c, n, best.t);
  }
  function nearestWithSpare(S, f, target, need) {
    let best = null;
    Sim.citiesOf(S, f).forEach(c => {
      const sp = spareAt(S, f, c);
      if (sp < need) return;
      const p = Sim.findPath(S, c, target, f, 'army');
      if (!p) return;
      const d = Sim.pathDays(p, 'army');
      if (!best || d < best.days) best = { c, spare: sp, days: d };
    });
    return best;
  }
  // 囲まれた自分・味方の都市を助ける
  function relief(S, f) {
    const P = FACTIONS[f];
    // 諸侯会議を阻む戦では、同盟国がリーヴェルに兵を送る（一度だけ）
    if (S.council && !S.council.done && Sim.isAlly(S, f, 'player') && Sim.isWar(S, 'player', 'march') && !S.f[f].ai.sentCouncil) {
      const h = nearestWithSpare(S, f, 'rievel', 3);
      if (h && h.c !== 'rievel') {
        S.f[f].ai.sentCouncil = true;
        launch(S, f, h.c, Math.max(3, Math.floor(h.spare * 0.5)), 'rievel');
        Sim.news(S, '「' + FACTIONS[f].name + '」이 회의를 지키기 위해 리벨로 병사를 보냈다', 'army', ['rievel'], 2);
      }
    }
    const sieges = {};
    S.armies.forEach(a => { if (a.mode === 'siege') (sieges[a.at] = sieges[a.at] || []).push(a); });
    for (const cid in sieges) {
      const o = S.c[cid].owner;
      const mineOrFriend = o === f || Sim.friendly(S, f, o);
      if (!mineOrFriend) continue;
      if (o !== f && rnd(S) > 0.25 + P.honor * 0.5) continue;
      const att = sieges[cid].filter(a => Sim.isWar(S, a.owner, o));
      if (!att.length) continue;
      // 援けるには、攻め手と戦争状態になる必要がある
      if (o !== f && !att.every(a => Sim.isWar(S, f, a.owner))) continue;
      let A = 0; att.forEach(a => { A += a.troops * a.q; });
      const Dd = defenseOf(S, cid);
      const w = wallOf(S, cid);
      if (w * Dd * Dd > A * A * 1.2) continue; // 持ちこたえる
      const needD = Math.sqrt(A * A / w) * 1.25 - Dd;
      const h = nearestWithSpare(S, f, cid, Math.max(2, needD * 0.6 / P.quality));
      if (!h || h.c === cid) continue;
      launch(S, f, h.c, Math.min(h.spare, needD / P.quality + 2), cid);
    }
  }

  // ---------------------------------------------------------------- 辺境伯の野心
  function chooseWarTarget(S, f) {
    const m = month(S);
    const myP = Sim.power(S, f);
    const opts = [];
    AIS.concat(['player']).forEach(t => {
      if (t === f || !S.f[t].alive) return;
      if (Sim.friendly(S, f, t) || Sim.isWar(S, f, t) || Sim.inTruce(S, f, t)) return;
      if (S.f[t].overlord && S.f[t].overlord !== 'player') return;
      // 近いか
      let near = null, nd = Infinity;
      Sim.citiesOf(S, t).forEach(tc => Sim.citiesOf(S, f).forEach(mc => {
        const p = Sim.findPath(S, mc, tc, f, 'army');
        if (p) { const d = Sim.pathDays(p, 'army'); if (d < nd) { nd = d; near = tc; } }
      }));
      if (!near || nd > 40) return;
      const weak = myP / Math.max(1, Sim.blocPower(S, t, f));
      let des = 0;
      if (t === 'celesta') des = m < 16 ? 3 : 1.2;
      else if (t === 'dwarves') des = m >= 11 ? 1.6 + (S.c.celesta.owner === f ? 0.8 : 0) : 0;
      else if (t === 'milden') des = m >= 20 ? 1.0 : 0;
      else if (t === 'harst') des = m >= 20 ? 1.0 : 0;
      else if (t === 'republic') des = m >= 30 ? 0.5 : 0;
      else if (t === 'elves') des = m >= 30 ? 0.4 : 0;
      else if (t === 'player') {
        const sp = Sim.sphere(S, 'player').length;
        if (S.council) des = 10;
        else if (m >= 24 && (sp >= 4 || S.f.player.gold >= 600)) des = 1.2 + (sp - 4) * 0.3;
        else if (m >= 30) des = 0.6;
      }
      if (des <= 0) return;
      if (Sim.rel(S, f, t) > 30) des *= 0.4;
      if (weak < 1.25 && !(t === 'player' && S.council)) return;
      opts.push({ t, city: near, sc: des * Math.min(weak, 3) / (1 + nd / 40), weak });
    });
    opts.sort((a, b) => b.sc - a.sc);
    return opts[0] || null;
  }
  function ambition(S, f) {
    const F = S.f[f], P = FACTIONS[f];
    if (P.aggr < 0.5 || F.overlord) return;
    const ai = F.ai;
    const en = Sim.enemiesOf(S, f);
    if (ai.intent) return;
    if (en.length >= 2) return;
    if (en.length === 1 && !(month(S) >= 48 && Sim.power(S, f) > Sim.blocPower(S, en[0], f) * 2)) return;
    if (S.day < 150 || S.day < ai.cooldown) return;
    const t = chooseWarTarget(S, f);
    if (!t) return;
    const lead = 45 + Math.floor(rnd(S) * 30);
    ai.intent = { target: t.t, city: t.city, since: S.day, declare: S.day + lead };
    Sim.news(S, '「' + FACTIONS[f].name + '」이 「' + FACTIONS[t.t].short + '」(' + CITIES[t.city].name + ')을 노리고 있다', 'intent', [t.city], t.t === 'player' ? 3 : 2);
    Sim.ev(S, { t: 'intent', f, target: t.t, city: t.city });
    if (t.t === 'player') {
      const gold = Math.round(120 + month(S) * 6);
      Sim.addReq(S, { kind: 'ultimatum', from: f, gold, until: ai.intent.declare - 3 });
    }
  }
  function checkIntent(S, f) {
    const F = S.f[f], ai = F.ai;
    if (!ai.intent || S.day < ai.intent.declare) return;
    const it = ai.intent;
    ai.intent = null;
    const t = it.target;
    if (!S.f[t].alive || Sim.friendly(S, f, t) || Sim.isWar(S, f, t)) return;
    // 諸侯会議を阻むときは、辺境伯は和約を破ってでも攻めてくる
    const crown = t === 'player' && f === 'march' && S.council && !S.council.done;
    if (Sim.inTruce(S, f, t)) {
      if (!crown) return;
      delete S.truce[pk(f, t)];
      Sim.news(S, '변경백은 화약을 깼다. 대관만은 허락지 않겠다고', 'war', ['rievel'], 3);
    }
    const weak = Sim.power(S, f) / Math.max(1, Sim.blocPower(S, t, f));
    if (weak < 1.05 && !(t === 'player' && S.council)) {
      Sim.news(S, '「' + FACTIONS[f].short + '」은 「' + FACTIONS[t].short + '」의 방어를 보고 병사를 물렸다', 'intent', [it.city], 2);
      ai.cooldown = S.day + 90;
      return;
    }
    S.reqs = S.reqs.filter(q => !(q.kind === 'ultimatum' && q.from === f));
    Sim.declareWar(S, f, t, it.why || '');
    ai.goal = it.city;
    offensive(S, f);
  }

  // ---------------------------------------------------------------- 外交
  function diplomacy(S, f) {
    const F = S.f[f], P = FACTIONS[f];
    const m = month(S);
    // 和睦
    Sim.enemiesOf(S, f).forEach(e => {
      const w = S.war[pk(f, e)];
      if (!w) return;
      const months = (S.day - w.since) / MONTH;
      const ratio = Sim.blocPower(S, f) / Math.max(1, Sim.blocPower(S, e));
      const iAmAggr = w.by === f;
      const lostMine = Sim.citiesOf(S, e).filter(c => S.c[c].origin === f).length;
      const sieging = S.armies.some(a => a.owner === f && a.mode === 'siege' && S.c[a.at].owner === e);
      const beingSieged = S.armies.some(a => a.owner === e && a.mode === 'siege' && S.c[a.at].owner === f);
      if (e === 'player') {
        if (S.reqs.some(q => q.kind === 'peace' && q.from === f)) return;
        if (S.reqs.some(q => q.kind === 'surrender' && q.from === f)) return;
        let terms = null, want = false;
        if (iAmAggr) {
          if (ratio < 0.75 && months >= 4) { want = true; terms = { gold: Math.round(Math.min(F.gold * 0.3, 200)), payer: f }; }
          else if (months >= 12 && !sieging) { want = true; }
          else if (F.ai.goal && S.c[F.ai.goal].owner === f && months >= 3 && !S.council) { want = true; terms = null; }
        } else {
          if (ratio < 0.7 && months >= 3) { want = true; terms = { gold: Math.round(Math.min(F.gold * 0.35, 250)), payer: f }; }
          else if (months >= 8 && !beingSieged) want = true;
        }
        if (S.council && f === 'march' && ratio > 0.5) want = false;
        if (want && rnd(S) < 0.5) Sim.addReq(S, { kind: 'peace', from: f, terms, until: S.day + 60 });
        return;
      }
      // AI どうし
      if (iAmAggr) {
        const gotGoal = (F.ai.goal && S.c[F.ai.goal].owner === f) || F.ai.consolidate > S.day;
        if ((gotGoal && months >= 2 && !sieging && rnd(S) < 0.4) || (ratio < 0.8 && months >= 4 && rnd(S) < 0.4) || (months >= 14 && !sieging && rnd(S) < 0.3)) {
          const eRatio = 1 / ratio;
          if (eRatio < 1.3 || lostMine > 0 || rnd(S) < 0.5) {
            Sim.makePeace(S, f, e, ratio < 0.8 ? { gold: Math.round(Math.min(F.gold * 0.3, 150)), payer: f } : null);
            F.ai.cooldown = Math.max(F.ai.cooldown, S.day + 200 + Math.floor(rnd(S) * 120));
            F.ai.goal = null;
          }
        }
      } else if (FACTIONS[f].minor && beingSieged && ratio < 0.35 && rnd(S) < 0.35) {
        // 小さな町は降る
        Sim.makePeace(S, e, f, { vassal: f, lord: e });
      }
    });
    if (!F.alive || F.overlord) return;
    // AI どうしの同盟
    if (m >= 8) {
      AIS.forEach(o => {
        if (o === f || o < f || !S.f[o].alive || S.f[o].overlord) return;
        if (o === 'march' || f === 'march') return;
        if (Sim.isAlly(S, f, o) || Sim.isWar(S, f, o)) return;
        if (Sim.alliesOf(S, f).length >= 2 || Sim.alliesOf(S, o).length >= 2) return;
        if (Sim.rel(S, f, o) >= 45 && (Sim.threatened(S, f) || Sim.threatened(S, o)) && rnd(S) < 0.22) Sim.makeAlliance(S, f, o);
      });
    }
    // 小さな町が大きな国の庇護に入る
    if (P.minor && Sim.threatened(S, f) && m >= 10) {
      let best = null;
      AIS.concat(['player']).forEach(o => {
        if (o === f || o === 'march' || !S.f[o].alive || S.f[o].overlord) return;
        if (Sim.isWar(S, f, o)) return;
        const r = Sim.rel(S, f, o);
        if (r < 45) return;
        if (Sim.power(S, o) < Sim.power(S, f) * 1.5) return;
        if (!best || r > best.r) best = { o, r };
      });
      if (best) {
        if (best.o === 'player') {
          if (S.unlock.ally && !S.reqs.some(q => q.kind === 'vassalOffer' && q.from === f)) Sim.addReq(S, { kind: 'vassalOffer', from: f, until: S.day + 90 });
        } else if (rnd(S) < 0.12) Sim.makeVassal(S, best.o, f);
      }
    }
  }

  // ---------------------------------------------------------------- プレイヤーへの使者
  function requests(S, f) {
    const F = S.f[f];
    if (!F.alive || f === 'march' && Sim.rel(S, f, 'player') < 20) return;
    if (Sim.isWar(S, f, 'player')) return;
    if (S.reqs.filter(q => q.kind === 'aid' || q.kind === 'defend' || q.kind === 'ally').length >= 2) return;
    const last = F.ai.lastReq.any || -999;
    if (S.day - last < 150) return;
    const r = Sim.rel(S, f, 'player');
    const nd = Sim.needs(S, f);
    const cap = Sim.capitalOf(S, f);
    if (!cap || !S.known[cap] && !Sim.routesOf(S, 'player').some(x => S.c[x.to].owner === f)) return;
    const P = S.f.player;
    // 援軍（味方・友好の国が囲まれている）
    if (S.unlock.war && r >= 25) {
      const sieged = Sim.citiesOf(S, f).find(c => Sim.sieged(S, c));
      const it = S.f.march.ai.intent;
      const city = sieged || (it && it.target === f ? it.city : null);
      if (city && Sim.findPath(S, Sim.capitalOf(S, 'player'), city, 'player', 'army')) {
        const n = Math.max(4, Math.min(10, Math.round(Sim.troopsOf(S, 'player') * 0.5) || 4));
        F.ai.lastReq.any = S.day;
        Sim.addReq(S, { kind: 'defend', from: f, city, n, gold: 40 + n * 8, until: S.day + 75 });
        return;
      }
    }
    // 同盟の申し出
    if (S.unlock.ally && !Sim.isAlly(S, f, 'player') && !F.overlord && r >= 40 && Sim.threatened(S, f) && !Sim.enemiesOf(S, 'player').some(e => Sim.isAlly(S, f, e))) {
      F.ai.lastReq.any = S.day;
      Sim.addReq(S, { kind: 'ally', from: f, until: S.day + 75 });
      return;
    }
    // 物資の頼み
    if (r >= -5 && S.unlock.build) {
      const opts = ['grain', 'arms', 'timber', 'cloth', 'crystal'].map(g => ({ g, w: Sim.want(S, f, g, nd) })).filter(x => x.w >= 3 && (P.stock[x.g] >= 10 || x.g === 'grain'));
      if (opts.length) {
        const x = opts[Math.floor(rnd(S) * opts.length)];
        const base = GOODS[x.g].base;
        const n = Math.max(10, Math.round(Math.min(40, Math.max(15, 60 / base)) / 5) * 5);
        F.ai.lastReq.any = S.day;
        Sim.addReq(S, { kind: 'aid', from: f, g: x.g, n, city: cap, gold: Math.round(n * base * 1.5), rel: 10, until: S.day + 100 });
      }
    }
  }

  // ---------------------------------------------------------------- 世界の出来事
  const EVENTS = [
    { k: 'harvest', cities: ['milden', 'marea', 'torn', 'harst'], g: 'grain', m: 0.35, months: 4, txt: c => '「' + c + '」에 흉작이 들었다. 밀을 거둘 수 없다' },
    { k: 'bumper', cities: ['milden', 'rievel', 'marea'], g: 'grain', m: 1.7, months: 3, txt: c => '「' + c + '」은 풍작. 밀이 넘쳐난다' },
    { k: 'mine', cities: ['duran', 'khazmar', 'galvan'], g: 'iron', m: 0.35, months: 4, txt: c => '「' + c + '」에서 갱도가 무너졌다. 철을 캘 수 없다' },
    { k: 'sheep', cities: ['harst', 'brennick'], g: 'wool', m: 0.3, months: 4, txt: c => '「' + c + '」에서 양의 병이 돌았다. 양모가 나오지 않는다' },
    { k: 'festival', fac: ['elves', 'republic', 'dwarves'], g: 'cloth', add: 8, months: 4, txt: c => '「' + c + '」에서 대축제가 열린다. 직물이 날개 돋친 듯 팔린다' },
    { k: 'forge', fac: ['dwarves', 'march'], g: 'arms', add: 10, months: 3, txt: c => '「' + c + '」이 무구를 사들이고 있다' }
  ];
  function worldEvent(S) {
    if (month(S) < 5) return;
    if (rnd(S) > 0.16) return;
    const e = EVENTS[Math.floor(rnd(S) * EVENTS.length)];
    if (e.cities) {
      const cs = e.cities.filter(c => S.c[c] && !(S.c[c].evMul && S.c[c].evMul.until > S.day));
      if (!cs.length) return;
      const c = cs[Math.floor(rnd(S) * cs.length)];
      S.c[c].evMul = { g: e.g, m: e.m, until: S.day + e.months * MONTH, k: e.k };
      Sim.news(S, e.txt(CITIES[c].name), 'world', [c], 2);
      Sim.ev(S, { t: 'world', k: e.k, city: c, g: e.g });
    } else {
      const fs = e.fac.filter(f => S.f[f].alive && !(S.f[f].fest && S.f[f].fest.until > S.day));
      if (!fs.length) return;
      const f = fs[Math.floor(rnd(S) * fs.length)];
      S.f[f].fest = { g: e.g, add: e.add, until: S.day + e.months * MONTH, k: e.k };
      const c = Sim.capitalOf(S, f);
      Sim.news(S, e.txt(CITIES[c].name), 'world', [c], 2);
      Sim.ev(S, { t: 'world', k: e.k, city: c, g: e.g });
    }
  }

  // ---------------------------------------------------------------- まとめ
  function monthlyAI(S) {
    worldEvent(S);
    AIS.forEach(f => {
      if (!S.f[f].alive) return;
      planRoutes(S, f);
      recruitAI(S, f);
      if (f !== 'march') fortify(S, f);
      ambition(S, f);
      diplomacy(S, f);
      if (S.f[f].alive) requests(S, f);
    });
  }
  // 諸侯会議を阻む本隊：道をふさぐ町の脇を抜け、まっすぐリーヴェルへ（一度だけ）
  function councilStrike(S) {
    const C = S.council;
    if (!C || C.done || C.strike || !S.f.march.alive) return;
    if (!Sim.isWar(S, 'march', 'player') || S.day < C.start + 25) return;
    if (S.c.rievel.owner !== 'player') return;
    // 出る町：リーヴェルにいちばん早く着く町。ほかの町の余った兵の7割を本隊に集める
    let best = null;
    Sim.citiesOf(S, 'march').forEach(c => {
      const p = Sim.findPath(S, c, 'rievel', 'march', 'force');
      if (!p) return;
      const days = Sim.pathDays(p, 'army');
      if (!best || days < best.days) best = { c, days: Math.round(days) };
    });
    C.strike = true;
    if (!best) return;
    let n = 0;
    Sim.citiesOf(S, 'march').forEach(c => {
      if (Sim.sieged(S, c)) return;
      const k = Math.floor(Math.max(0, S.c[c].gar - Sim.minGar(S, c) - 1) * 0.7);
      if (k > 0) { S.c[c].gar -= k; n += k; }
    });
    if (n < 4) { S.c[best.c].gar += n; return; }
    // リーヴェルの守りを見て傭兵を雇い足す（いまの守りでぎりぎり持ちこたえるくらいまで。上限あり）
    const q = Sim.quality(S, 'march', best.c);
    const fc = Sim.siegeForecast(S, 'march', 1, q, 'rievel');
    const want = Math.ceil(0.9 * Math.sqrt(fc.wall) * fc.defense / q);
    const hire = Math.max(0, Math.min(want - n, 8 + Math.floor(S.day / MONTH / 3)));
    n += hire;
    S.c[best.c].gar += n;
    const r = Sim.marchArmy(S, 'march', best.c, n, 'rievel', true);
    if (!r.ok) return;
    C.strikeId = r.army.id;
    Sim.news(S, '변경백의 본대(병사 ' + n + (hire ? '·그중 용병 ' + hire : '') + ')가 길을 막는 읍 옆을 빠져 리벨로 향하고 있다. 약 ' + best.days + '일 후 도착', 'intent', ['rievel'], 3);
    Sim.ev(S, { t: 'strike', id: r.army.id, n, hire, days: best.days, from: best.c });
  }
  function daily(S) {
    councilStrike(S);
    const d = S.day % MONTH;
    AIS.forEach((f, i) => {
      if (!S.f[f].alive) return;
      checkIntent(S, f);
      if (d === (i * 3 + 7) % MONTH || d === (i * 3 + 22) % MONTH) offensive(S, f);
      if (S.day % 5 === i % 5) relief(S, f);
    });
  }

  RF4.AI = { monthly: monthlyAI, daily, planRoutes, offensive, relief, chooseWarTarget, desiredTroops, scoreTrade, EVENTS };
})(typeof window !== 'undefined' ? window : globalThis);
