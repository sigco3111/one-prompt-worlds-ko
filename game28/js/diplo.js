// 天下大洋 1565 ― 外交（プレイヤーとAIの共通の判断）
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E;
  const D = TT.D = {};

  // 勢力の力（軍＋守備兵）。陣営の力は臣従国を含む
  D.power = function (S, fid) { const f = S.factions[fid]; return f && f.alive ? (f.stat.men + f.stat.gar * 0.5 + 0.5) : 0.5; };
  D.blocPower = function (S, fid) {
    const top = W.top(S, fid);
    let p = 0;
    for (const id in S.factions) { const f = S.factions[id]; if (f.alive && W.top(S, id) === top) p += D.power(S, id); }
    return p;
  };
  // 外交の腕（実権者の外交）
  D.skill = function (S, fid) { const r = W.realOf(S, fid); return r ? r.D : 50; };

  // 隣り合う勢力（陸路・海峡、または近い海でつながる港）
  D.neighbors = function (S, fid) {
    if (S._nbTurn !== S.turn) { S._nb = {}; S._nbTurn = S.turn; }
    if (S._nb[fid]) return S._nb[fid];
    const GR = TT.GRAPH;
    const set = {};
    for (const c of S.cities) {
      if (c.owner !== fid) continue;
      for (const e of GR.adj[c.i]) {
        if (e.to < GR.NC && (e.k === 'land' || e.k === 'strait')) { const o = S.cities[e.to].owner; if (o !== fid) set[o] = 'land'; }
        if (e.k === 'port') {
          // 港から海域を2つまで
          const s0 = e.to;
          const seas = [s0];
          for (const e2 of GR.adj[s0]) if (e2.k === 'sea' && GR.kind[e2.to] === 's') seas.push(e2.to);
          for (const s of seas) for (const e3 of GR.adj[s]) if (e3.k === 'port' && e3.to < GR.NC) { const o = S.cities[e3.to].owner; if (o !== fid && !set[o]) set[o] = 'sea'; }
        }
      }
    }
    S._nb[fid] = set;
    return set;
  };

  // ---------- 行為 ----------
  D.gift = function (S, a, b, gold) {
    const fa = S.factions[a], fb = S.factions[b];
    if (fa.gold < gold) return '금이 부족하다';
    fa.gold -= gold; fb.gold += gold;
    const r = W.rel(S, a, b);
    // 相手の国の大きさに比べた額で効く。1年のうちに重ねて贈ると効き目は薄れる
    let gain = Math.min(20, gold * 8 / (fb.stat.pop * 2 + 40)) * (0.8 + D.skill(S, a) / 250);
    if (r.gt !== undefined && S.turn - r.gt < 4) gain *= 0.4;
    r.gt = S.turn;
    r.op = Math.min(100, r.op + Math.max(1, Math.round(gain)));
    return '';
  };
  D.declare = function (S, a, b, rep) {
    const r = W.rel(S, a, b);
    if (r.st === 'war') return '이미 전쟁 중';
    const fa = S.factions[a], fb = S.factions[b];
    if (fb.over === a) return '신속국과는 싸울 수 없다';
    if (fa.over === b) return '종주와는 싸울 수 없다';
    const broke = r.st === 'ally' || r.st === 'truce';
    if (broke) fa.prestige -= 15;
    r.st = 'war'; r.t = 0; r.op = Math.min(r.op, -50); r.wt = 0;
    if (rep) rep.push({ type: 'war', a, b, broke });
    W.log(S, `${fa.s}(이)가 ${fb.s}에 선전했다`, { kind: 'war' });
    // 守る側の同盟国（AI）が加わる
    for (const cid in fb.rel) {
      const rr = fb.rel[cid];
      if (rr.st !== 'ally' || cid === a) continue;
      const fc = S.factions[cid];
      if (!fc || !fc.alive || cid === S.player) continue;
      if (W.allied(S, cid, a)) continue;
      if (W.rand(S) < 0.6) {
        const r2 = W.rel(S, cid, a);
        if (r2.st !== 'war') { r2.st = 'war'; r2.op = Math.min(r2.op, -30); if (rep) rep.push({ type: 'war', a: cid, b: a, join: b }); }
      }
    }
    return '';
  };
  // 和睦の受け入れ（b がAI）
  D.peaceChance = function (S, a, b) {
    const r = W.rel(S, a, b);
    const pa = D.blocPower(S, a), pb = D.blocPower(S, b);
    let s = 0.15 + (r.wt || 0) * 0.03 + Math.max(0, pa / pb - 1) * 0.35 + (D.skill(S, a) - 50) / 200;
    // 本拠が攻められている
    const fb = S.factions[b];
    const capC = S.cities[fb.cap];
    if (capC && capC.siege) s += 0.3;
    if (pb > pa * 2) s -= 0.4;
    return Math.max(0, Math.min(0.95, s));
  };
  D.makePeace = function (S, a, b, rep) {
    const r = W.rel(S, a, b);
    r.st = 'truce'; r.t = 10; r.op = Math.max(r.op, -10); r.wt = 0;
    if (rep) rep.push({ type: 'peace', a, b });
    W.log(S, `${S.factions[a].s}(와)과 ${S.factions[b].s}(이)가 화목했다`, { kind: 'peace' });
    // 互いの領内にいる軍は退く
    for (const id in S.armies) {
      const ar = S.armies[id];
      if (ar.at < TT.GRAPH.NC) {
        const ow = S.cities[ar.at].owner;
        if ((ar.fac === a && W.top(S, ow) === W.top(S, b)) || (ar.fac === b && W.top(S, ow) === W.top(S, a))) TT.T.retreat(S, ar, rep || []);
      }
    }
  };
  D.proposePeace = function (S, a, b, rep) {
    if (!W.atWar(S, a, b)) return '전쟁 중이 아니다';
    if (b === S.player) { S.offers.push({ type: 'peace', from: a, t: S.turn }); return 'sent'; }
    if (W.rand(S) < D.peaceChance(S, a, b)) { D.makePeace(S, a, b, rep); return ''; }
    return '거절당했다';
  };
  D.allyChance = function (S, a, b) {
    const r = W.rel(S, a, b);
    if (r.st === 'war') return 0;
    let s = (r.op - 10) / 80 + (D.skill(S, a) - 50) / 200;
    // 共通の敵
    for (const c in S.factions[a].rel) if (S.factions[a].rel[c].st === 'war' && W.atWar(S, b, c)) s += 0.35;
    if (D.blocPower(S, a) > D.blocPower(S, b)) s += 0.1;
    return Math.max(0, Math.min(0.95, s));
  };
  D.proposeAlly = function (S, a, b, rep) {
    const r = W.rel(S, a, b);
    if (r.st === 'ally') return '이미 동맹 중';
    if (r.st === 'war') return '전쟁 중';
    if (W.rand(S) < D.allyChance(S, a, b)) {
      r.st = 'ally'; r.t = 0; r.op = Math.max(r.op, 40);
      if (rep) rep.push({ type: 'ally', a, b });
      W.log(S, `${S.factions[a].s}(와)과 ${S.factions[b].s}(이)가 동맹했다`, { kind: 'ally' });
      return '';
    }
    r.op -= 3;
    return '거절당했다';
  };
  D.breakAlly = function (S, a, b) {
    const r = W.rel(S, a, b);
    if (r.st !== 'ally') return '';
    r.st = 'peace'; r.op -= 30;
    S.factions[a].prestige -= 5;
    return '';
  };
  // b の都市の近く（半径 R）にいる a の陣営の軍の力。遠くの大軍は脅しにならない
  D.NEAR_R = 5;
  D.nearPower = function (S, a, b) {
    const GR = TT.GRAPH, R2 = D.NEAR_R * D.NEAR_R;
    const top = W.top(S, a);
    const pts = [];
    for (const c of S.cities) if (c.owner === b) pts.push(c.i);
    if (!pts.length) return 0;
    let p = 0;
    for (const id in S.armies) {
      const ar = S.armies[id];
      if (W.top(S, ar.fac) !== top) continue;
      const x = GR.rx[ar.at], y = GR.ry[ar.at];
      for (const n of pts) { const dx = GR.rx[n] - x, dy = GR.ry[n] - y; if (dx * dx + dy * dy <= R2) { p += W.men(ar); break; } }
    }
    return p;
  };
  // 臣従の要求。近くの軍の力、威信、関係、戦の形勢で決まる（だれが要求しても同じ式）
  D.vassalChance = function (S, a, b) {
    const fb = S.factions[b], fa = S.factions[a];
    if (b === S.player) return 0;
    if (fb.over || W.top(S, a) === b) return 0;
    const near = D.nearPower(S, a, b) + D.power(S, a) * 0.1;
    const ratio = near / Math.max(0.5, D.power(S, b));
    const r = W.rel(S, a, b);
    const big = Math.max(1, fb.stat.cities - 1);
    let need = 2.6 * Math.sqrt(big) - (D.skill(S, a) - 50) / 30 - Math.max(0, fa.prestige) / 60;
    need = Math.max(1.2, need);
    if (W.atWar(S, a, b)) need *= 0.8;
    // 差が大きいほど受けやすいが、すぐには頭打ちにならない（兵が勝っていても断る家はある）
    let s = (ratio - need) / Math.max(ratio, need) * 0.9 + r.op / 400;
    if (fb.reg === 'jp' && fa.reg === 'jp' && fb.stat.cities <= 2) s += 0.1; // 戦国の国衆は大勢力になびきやすい
    if (fb.ind) s += 0.15;
    if (fb.stat.cities > 2) s -= Math.min(0.4, 0.07 * (fb.stat.cities - 2)); // 大きな家ほど頭を下げない
    const capC = S.cities[fb.cap];
    if (capC && capC.siege && W.top(S, capC.siege.fac) === W.top(S, a)) s += 0.25;
    return Math.max(0, Math.min(0.75, s));
  };
  D.askWait = function (S, a, b) { const r = W.rel(S, a, b); return Math.max(0, (r.ask || -99) + 4 - S.turn); };
  D.demandVassal = function (S, a, b, rep) {
    const w = D.askWait(S, a, b);
    if (w > 0) return `막 거절당했다(남은 ${w}계절)`;
    if (W.rand(S) < D.vassalChance(S, a, b)) { D.makeVassal(S, b, a, rep); return ''; }
    const r = W.rel(S, a, b); r.op -= 10; r.ask = S.turn;
    return '거절당했다(우호 −10. 4계절 동안 다시 구할 수 없다)';
  };
  D.makeVassal = function (S, v, over, rep) {
    const fv = S.factions[v];
    fv.over = over; fv.vassalSince = S.turn;
    W.updateStats && W.updateStats(S);
    const r = W.rel(S, v, over);
    r.st = 'peace'; r.t = 0; r.op = Math.max(r.op, 30);
    // 臣従国の戦争は、宗主の敵とだけ続ける
    for (const c in fv.rel) {
      if (c === over) continue;
      const rr = fv.rel[c];
      if (rr.st === 'war' && !W.atWar(S, over, c)) { rr.st = 'truce'; rr.t = 6; }
      if (rr.st === 'ally') rr.st = 'peace';
    }
    if (rep) rep.push({ type: 'vassal', v, over });
    W.log(S, `${fv.s}(이)가 ${S.factions[over].s}에 신속했다`, { kind: 'vassal' });
  };
  D.annexCost = function (S, a, b) {
    const fx = E.fx(S, S.factions[a]);
    return Math.round((S.factions[b].stat.pop * 12 + 60) * (1 - (fx.annex || 0)));
  };
  D.ANNEX_WAIT = 12; // 臣従してから3年
  D.ANNEX_GAP = 4;   // 併合は1年に1度まで
  D.canAnnex = function (S, a, b) {
    const fb = S.factions[b], fa = S.factions[a];
    if (fb.over !== a) return '신속국이 아니다';
    const t = S.turn - (fb.vassalSince || 0);
    if (t < D.ANNEX_WAIT) return `신속 후 3년이 지나야 한다(남은 ${D.ANNEX_WAIT - t}계절)`;
    const g = S.turn - (fa.lastAnnex === undefined ? -99 : fa.lastAnnex);
    if (g < D.ANNEX_GAP) return `병합은 1년에 1번까지(남은 ${D.ANNEX_GAP - g}계절)`;
    if (W.rel(S, a, b).op < 0) return '관계가 나쁘다(선물로 관계를 올린다)';
    if (S.factions[a].gold < D.annexCost(S, a, b)) return `금이 부족하다(${D.annexCost(S, a, b)})`;
    return '';
  };
  D.annex = function (S, a, b, rep) {
    const why = D.canAnnex(S, a, b);
    if (why) return why;
    const fa = S.factions[a], fb = S.factions[b];
    fa.gold -= D.annexCost(S, a, b);
    fa.lastAnnex = S.turn;
    const sp = (TT.CULTURES[fa.cul] || {}).sp;
    for (const c of S.cities) if (c.owner === b) {
      c.owner = a; c.loyal = Math.max(c.loyal, 55); c.taken = S.turn - 4;
      c.integ = Math.min(c.integ === undefined ? 1 : c.integ, W.sphereOf(c) === sp ? 0.8 : 0.35);
    }
    for (const id in S.armies) if (S.armies[id].fac === b) S.armies[id].fac = a;
    for (const pid in S.people) { const p = S.people[pid]; if (p.alive && p.fac === b) { p.fac = a; if (p.role === 'R' || p.role === 'G' || p.role === 'H') p.role = ''; } }
    for (const r of S.routes) if (r.fac === b) r.fac = a;
    fa.gold += Math.max(0, fb.gold); fa.food += Math.max(0, fb.food); fa.guns += fb.guns; fa.horses += fb.horses; fa.cannons += fb.cannons; fa.elephants += fb.elephants;
    for (const t in fb.techs) if (!fa.techs[t]) fa.techs[t] = S.turn + 1;
    fb.alive = false;
    for (const fid in S.factions) if (S.factions[fid].over === b) S.factions[fid].over = a;
    E.invalidate(fa);
    if (rep) rep.push({ type: 'annex', a, b });
    W.log(S, `${fa.s}(이)가 ${fb.s}(을)를 병합했다`, { kind: 'annex' });
    return '';
  };

  // プレイヤーへの申し出に答える
  D.answer = function (S, offer, yes, rep) {
    S.offers = S.offers.filter(o => o !== offer);
    const P = S.player;
    if (!S.factions[offer.from] || !S.factions[offer.from].alive) return;
    if (offer.type === 'vassal' && yes) D.makeVassal(S, offer.from, P, rep);
    if (offer.type === 'peace' && yes && W.atWar(S, offer.from, P)) D.makePeace(S, offer.from, P, rep);
    if (offer.type === 'ally' && yes) { const r = W.rel(S, offer.from, P); if (r.st !== 'war') { r.st = 'ally'; r.op = Math.max(r.op, 40); } }
    if (!yes) { const r = W.rel(S, offer.from, P); r.op -= 5; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
