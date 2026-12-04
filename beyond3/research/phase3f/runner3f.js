// LUMEN REEL Beyond — Phase 3F 研究用の通しプレイと計測
// 進行の決まりは Phase 2B の runner.js と同じ（夜のはじめに写し、失敗したら写しへ戻して差し入れ、工房）。
// 足したもの：鏡の回転（操作と効果の計測）、集光器の効果の計測（集光器が素通しガラスだったら、との比較）、圧縮・置き換えた部品の種類
'use strict';
const E = require('./engine3f.js');
const B3 = require('./bots3f.js');
const B = require('../phase2b/bots.js');
const RN = require('../phase2b/runner.js');
const R3 = {};
const MAX_ATTEMPTS = 8;
const newRec = () => Object.assign(RN.newRec(), { removedT: {}, replacedT: {} });
const stripStr = r => r.strip.map(c => c.t === 'blank' ? '_' : ({ flame: 'F', lens: 'L', up: 'U', down: 'D', prism: 'P', ember: 'E', col: 'C' })[c.t] + (c.lv > 1 ? c.lv : '') + (c.t === 'ember' ? c.n : '')).join(' ');
R3.stripStr = stripStr;
const buildOf = S => Object.assign(RN.buildOf(S), { strips: S.reels.map(stripStr) });
R3.buildOf = buildOf;
const tot = e => e[0] + e[1] + e[2];

// 1 回の夜の挑戦
R3.playAttempt = function (S, R, pk, ctx, attempt, log) {
  E.startNight(S, R, attempt);
  const night = S.night, out = { night: night, attempt: attempt, ok: false, turns: 0, wrecks: 0, coinsShips: 0, guided: 0, boats: 0, cargo: 0, cargoParts: [], T: [], wt: {}, rt: {} };
  const P = B3.POLICY[pk];
  for (let turn = 0; turn < 120; turn++) {
    const t0 = S.tokens;
    const holds = B3.holds(S, R, pk, ctx);
    const nh = holds.filter(Boolean).length;
    E.spin(S, R, holds);
    const choice = B3.act(S, R, pk);
    // 局面の分析（Phase 2B と同じ見方：何もしなくても足りるか、調整で良くなるか、ゼンマイが足りないか）
    const sr = choice.search && !choice.casual ? choice.search : B3.search(S, R, S.tokens, 0, 2);
    const zero = sr.zero, bestE = sr.ev;
    let shortage = false;
    if (S.tokens < 3 && (bestE.lost > 0 || S.tokens === 0)) {
      const more = B3.search(S, R, S.tokens + 3, 0, 2);
      shortage = more.ev.guided > bestE.guided || more.ev.lost < bestE.lost;
    }
    const zT = tot(zero.exits), bT = tot(bestE.exits);
    const improved = bestE.guided > zero.guided || bestE.lost < zero.lost;
    // 回転の分析：回転を使わない場合の最善（noFlip）と比べる
    const rot = { mv: 0, rg: 0, rl: 0, ru: 0, rc: 0, rz: 0, rmiss: 0 };
    const usedSearch = choice.search;
    if (R.rot && usedSearch) {
      rot.mv = E.flippable(E.windowOf(S), R).length;
      const nf = usedSearch.noFlip;
      if (choice.flips && nf) {
        rot.rg = Math.max(0, usedSearch.ev.guided - nf.ev.guided);
        rot.rl = Math.max(0, nf.ev.lost - usedSearch.ev.lost);
        rot.ru = Math.max(0, usedSearch.ev.used - nf.ev.used);
        rot.rc = (usedSearch.ev.guided >= nf.ev.guided && usedSearch.ev.lost <= nf.ev.lost && usedSearch.cost < nf.cost) ? 1 : 0;
      }
      // ゼンマイ不足：あと 2 つあれば、回転でもっと救えた・難破を防げた
      if (rot.mv > 0 && S.tokens < 2 * R.rot.cost + 1 && P.night !== 'none') {
        const more = (P.night === 'human' || P.night === 'casual') ? B3.searchHuman(S, R, S.tokens + 2, P.zoroNudge || 0) : B3.search(S, R, S.tokens + 2, P.zoroNudge || 0, 2);
        if (more.flipN > 0 && (more.ev.guided > usedSearch.ev.guided || more.ev.lost < usedSearch.ev.lost)) rot.rmiss = 1;
      }
    }
    // 集光器の分析：ずらし・回転を確定した窓で、集光器が素通しガラスだった場合と比べる（照射の前に見こみで比べる）
    const col = { cw: 0, cg: 0, cu: 0 };
    {
      const win = E.windowOf(S, choice.offs);
      for (const c of win) for (const x of c) if (x.t === 'col' && !x.gull) col.cw++;
      if (col.cw) {
        const blank = { t: 'blank', lv: 1 };
        const win2 = win.map(c => c.map(x => (x.t === 'col' && !x.gull) ? blank : x));
        const a = E.hitLanes(S, E.compute(win, S.src, R, choice.flips).exits, false), b = E.hitLanes(S, E.compute(win2, S.src, R, choice.flips).exits, false);
        col.cg = a.guided.length - b.guided.length; col.cu = a.used - b.used;
      }
    }
    const ev = E.fire(S, R, choice.offs, choice.flips);
    const nudge = choice.offs.reduce((a, b) => a + Math.abs(b), 0);
    const ex = ev.res.exits;
    if (ev.flipN && R.mzoro === 'eff') { const z0 = E.compute(ev.win, S.src, R, 0).zoro.length; if (ev.res.zoro.length > z0) rot.rz = 1; }
    // 集光器 → プリズム／レンズ：集めた光が、うしろの列のプリズム・レンズを通ったか
    let c2p = 0, c2l = 0, cm = 0, cp = 0;
    if (col.cw) {
      const cols = ev.res.cols;
      for (let c = 0; c < cols.length; c++) {
        if (!cols[c].merges.length) continue;
        cm += cols[c].merges.length; for (const m of cols[c].merges) cp += m.p;
        const row = cols[c].merges[0].to;
        for (let c2 = c + 1; c2 < cols.length; c2++) {
          const cell = ev.win[c2][row];
          if (cols[c2].links[row].p > 0 && !cell.gull) { if (cell.t === 'prism') c2p = 1; if (cell.t === 'lens') c2l = 1; }
        }
      }
    }
    const rec = {
      raw: zT, adj: tot(ex), min: Math.min(ex[0], ex[1], ex[2]), max: Math.max(ex[0], ex[1], ex[2]),
      rawNoZ: tot(zero.raw), noZ: tot(ev.res.raw), zr: ev.res.zoro.length, zm: ev.res.zmul,
      used: ev.used, surplus: ev.stars, guided: ev.guided.length, boats: ev.boats, hold: nh, nudge: nudge,
      tok0: t0, gain: ev.tokens, short: shortage ? 1 : 0,
      noAdj: !improved ? 1 : 0, improved: improved ? 1 : 0, redis: improved && bT <= zT * 1.05 ? 1 : 0, amp: improved && bT > zT * 1.05 ? 1 : 0,
      ships: S.ships.length + ev.guided.length,
      // Phase 3F
      fl: ev.flipN, flTok: ev.flipCost, mv: rot.mv, rg: rot.rg, rl: rot.rl, ru: rot.ru, rc: rot.rc, rz: rot.rz, rmiss: rot.rmiss,
      cw: col.cw, cg: col.cg, cu: col.cu, cm: cm, cp: cp, c2p: c2p, c2l: c2l,
    };
    out.T.push(rec);
    out.coinsShips += ev.coins; out.guided += ev.guided.length; out.boats += ev.boats;
    for (const sh of ev.guided) out.rt[sh.type] = (out.rt[sh.type] || 0) + 1;
    if (log) log.push(`  手番${turn + 1} 固定${nh} ずらし[${choice.offs.join(',')}]${ev.flipN ? ' 回転' + ev.flipN : ''} 光 ${ex.join('/')}（何もしない ${zero.exits.join('/')}）ゾロ目${ev.res.zoro.length}列×${ev.res.zmul} 救助${ev.guided.map(x => x.type).join(',') || '-'} 貨+${ev.coins} ゼンマイ${S.tokens}`);
    for (let k = 0; k < ev.cargo; k++) {
      E.seedShop(S, R, 500 + attempt * 40 + out.cargo);
      const saved = S.offers;
      const offers = E.rollOffers(S, R, 3).map(o => o.t);
      S.offers = saved;
      const t = B3.cargo(S, R, pk, ctx, offers);
      out.cargo++; if (t) out.cargoParts.push(t);
    }
    const adv = E.advance(S, R);
    out.turns++; out.wrecks += adv.wrecks.length;
    for (const sh of adv.wrecks) out.wt[sh.type] = (out.wt[sh.type] || 0) + 1;
    if (log && adv.wrecks.length) log.push(`    難破：${adv.wrecks.map(x => x.type).join(',')}（残りの灯 ${S.hearts}）`);
    if (adv.failed) return out;
    if (adv.over) { out.ok = true; return out; }
  }
  return out;
};

// 1 つの夜（成功するまで再挑戦し、夜明けの工房まで）
R3.playNight = function (S, R, pk, rnd, NN, log) {
  const night = S.night;
  const nrec = { night: night, attempts: 0, failed: [], start: buildOf(S), coinsStart: S.coins, gift: 0, shopRetry: newRec() };
  let snap = JSON.stringify(S), done = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    nrec.attempts++;
    if (log) log.push(`第${night}夜 ${R.nights[night - 1].name || ''}（挑戦 ${attempt + 1}）灯芯${S.src} ゼンマイ上限${S.maxTokens} 貨${S.coins} リール ${S.reels.map(stripStr).join(' | ')}`);
    const a = R3.playAttempt(S, R, pk, { rnd: rnd }, attempt, log);
    if (a.ok) { done = a; break; }
    nrec.failed.push({ turns: a.turns, wrecks: a.wrecks, coinsShips: a.coinsShips, guided: a.guided, wt: a.wt, T: a.T });
    if (log) log.push(`  → 失敗（${a.turns} 手番）。夜のはじめに戻って再挑戦`);
    const tries = S.retries + 1, gift = E.retryGift(R, S);
    const T = JSON.parse(snap);
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, T);
    S.retries = tries; S.tryN = (S.tryN || 0) + 1; S.coins += gift; nrec.gift += gift;
    E.seedShop(S, R, 100 + attempt); E.rollOffers(S, R);
    B3.shop(S, R, pk, { rnd: rnd, rec: nrec.shopRetry, upcoming: night });
    snap = JSON.stringify(S);
  }
  if (!done) { nrec.stuck = true; return nrec; }
  const bonus = E.nightBonus(R, S);
  S.coins += bonus;
  Object.assign(nrec, { ok: true, turns: done.turns, wrecks: done.wrecks, wt: done.wt, rt: done.rt, coinsShips: done.coinsShips, dawn: bonus, guided: done.guided, boats: done.boats, cargo: done.cargo, cargoParts: done.cargoParts, T: done.T, hearts: S.hearts, end: buildOf(S), coinsEnd: S.coins });
  if (night >= NN) return nrec;
  const rec = newRec();
  E.seedShop(S, R, 0); E.rollOffers(S, R);
  B3.shop(S, R, pk, { rnd: rnd, rec: rec, upcoming: night + 1 });
  nrec.shop = rec; nrec.coinsAfterShop = S.coins;
  if (log) log.push(`  工房：購入${rec.buys}（${Object.keys(rec.bought).map(t => t + rec.bought[t]).join(' ') || '-'}）強化${rec.upgrades} 入れ替え${rec.swaps} 灯芯${rec.wickBuys} ゼンマイ${rec.zenBuys} 圧縮${rec.removes}（${Object.keys(rec.removedT || {}).map(t => t + rec.removedT[t]).join(' ') || '-'}）→ 残り${S.coins}貨`);
  S.night++; S.tryN = 0;
  return nrec;
};
R3.rndFor = (seed, pk) => B.prng(seed * 13 + 5 + B3.ORDER.indexOf(pk) * 101);

// 1 ゲーム（全夜）
R3.playGame = function (R, seed, hard, pk, opts) {
  opts = opts || {};
  const S = RN.newState(R, seed, hard), rnd = R3.rndFor(seed, pk);
  const NN = Math.min(opts.nights || R.nights.length, R.nights.length);
  const game = { seed: seed, policy: pk, hard: !!hard, cleared: false, stuck: 0, nights: [], log: opts.log ? [] : null };
  for (let night = 1; night <= NN; night++) {
    const nrec = R3.playNight(S, R, pk, rnd, NN, game.log);
    game.nights.push(nrec);
    if (nrec.stuck) { game.stuck = night; break; }
    if (night === NN) game.cleared = NN === R.nights.length;
  }
  game.final = buildOf(S); game.retries = S.retries; game.wrecks = S.wrecks; game.bestShot = S.bestShot; game.zoros = S.zoros; game.guided = S.guided; game.guidedBoats = S.guidedBoats; game.stars = S.stars;
  return game;
};

// ---------- 集計（Phase 2B の集計に、Phase 3F の指標 ext を足す） ----------
const mean = RN.mean, q = RN.q;
R3.aggregate = function (games, NN) {
  const out = RN.aggregate(games, NN);
  const sumObj = (arr, f) => { const p = {}; for (const x of arr) { const o = f(x) || {}; for (const t in o) p[t] = (p[t] || 0) + o[t] / Math.max(1, arr.length); } return p; };
  for (let n = 1; n <= NN; n++) {
    const ns = games.map(g => g.nights[n - 1]).filter(Boolean), ok = ns.filter(x => x.ok);
    const T = [].concat(...ok.map(x => x.T)), L = Math.max(1, T.length);
    const TA = T.concat(...ns.map(x => [].concat(...x.failed.map(f => f.T))));   // 失敗した挑戦も含む全手番
    const cnt = f => T.filter(f).length / L;
    const fl = T.filter(t => t.fl > 0), cwT = T.filter(t => t.cw > 0);
    const shopOf = x => x.shop || {};
    out.nights[n - 1].ext = {
      turnsN: T.length,
      // 操作の内訳（成功した挑戦の手番に占める割合）
      actNone: cnt(t => !t.nudge && !t.fl), actNudge: cnt(t => t.nudge > 0 && !t.fl), actFlip: cnt(t => !t.nudge && t.fl > 0), actBoth: cnt(t => t.nudge > 0 && t.fl > 0), actHold: cnt(t => t.hold > 0),
      tokHold: mean(T.map(t => t.hold)), tokNudge: mean(T.map(t => t.nudge)), tokFlip: mean(T.map(t => t.flTok)), tokGain: mean(T.map(t => t.gain)),
      // 鏡の回転
      mirrorSeen: cnt(t => t.mv > 0), flips: mean(T.map(t => t.fl)), flipTurns: fl.length / L,
      rotGuided: cnt(t => t.rg > 0), rotGuidedN: mean(T.map(t => t.rg)), rotSaved: cnt(t => t.rl > 0), rotCheaper: cnt(t => t.rc > 0), rotZoro: cnt(t => t.rz > 0), rotMiss: cnt(t => t.rmiss > 0),
      rotLight: mean(fl.map(t => t.ru)), rotNoGain: T.filter(t => t.mv > 0 && !t.fl).length / Math.max(1, T.filter(t => t.mv > 0).length),
      rotAllTurns: TA.length ? TA.filter(t => t.fl > 0).length / TA.length : 0,
      // 集光器
      colSeen: cwT.length / L, colMerge: cnt(t => t.cm > 0), colHelp: cnt(t => t.cg > 0), colHurt: cnt(t => t.cg < 0), colMoreUsed: cnt(t => t.cw > 0 && t.cg === 0 && t.cu > 0), colLessUsed: cnt(t => t.cw > 0 && t.cg === 0 && t.cu < 0),
      colToPrism: cnt(t => t.c2p > 0), colToLens: cnt(t => t.c2l > 0), colLight: mean(T.filter(t => t.cm > 0).map(t => t.cp)),
      // 光
      usedMed: q(T.map(t => t.used), 0.5), usedMean: mean(T.map(t => t.used)), adjMean: mean(T.map(t => t.adj)),
      // 構築（夜の開始時）
      stripLen: mean(ns.map(x => x.start.cells / x.start.reels)), minStrip: mean(ns.map(x => Math.min.apply(null, x.start.lens))),
      lensShare: mean(ns.map(x => (x.start.parts.lens || 0) / x.start.cells)), mirrors: mean(ns.map(x => (x.start.parts.up || 0) + (x.start.parts.down || 0))), cols: mean(ns.map(x => x.start.parts.col || 0)),
      hasMirror: ns.filter(x => (x.start.parts.up || 0) + (x.start.parts.down || 0) > 0).length / Math.max(1, ns.length), hasCol: ns.filter(x => (x.start.parts.col || 0) > 0).length / Math.max(1, ns.length),
      // 工房（夜明けの工房＋再挑戦の工房）
      removes: mean(ok.map(x => (shopOf(x).removes || 0) + x.shopRetry.removes)),
      removedT: sumObj(ok, x => { const p = {}; for (const o of [shopOf(x).removedT, x.shopRetry.removedT]) for (const t in (o || {})) p[t] = (p[t] || 0) + o[t]; return p; }),
      replacedT: sumObj(ok, x => { const p = {}; for (const o of [shopOf(x).replacedT, x.shopRetry.replacedT]) for (const t in (o || {})) p[t] = (p[t] || 0) + o[t]; return p; }),
      boughtT: sumObj(ok, x => { const p = {}; for (const o of [shopOf(x).bought, x.shopRetry.bought]) for (const t in (o || {})) p[t] = (p[t] || 0) + o[t]; return p; }),
      cargoT: sumObj(ok, x => { const p = {}; for (const t of (x.cargoParts || [])) p[t] = (p[t] || 0) + 1; return p; }),
    };
  }
  const done = games.filter(g => g.cleared);
  out.totals3f = {
    guidedBoats: mean(games.map(g => g.guidedBoats)), bestShotP90: q(games.map(g => g.bestShot), 0.9), bestShotMax: games.length ? Math.max.apply(null, games.map(g => g.bestShot)) : 0,
    finalCells: mean(games.map(g => g.final.cells)), removes: mean(games.map(g => g.nights.reduce((a, x) => a + ((x.shop && x.shop.removes) || 0) + x.shopRetry.removes, 0))),
    flips: mean(games.map(g => g.nights.reduce((a, x) => a + (x.T ? x.T.reduce((b, t) => b + t.fl, 0) : 0), 0))),
    shots: mean(games.map(g => g.nights.reduce((a, x) => a + (x.T ? x.T.length : 0), 0))),
    zoroShots: mean(games.map(g => g.nights.reduce((a, x) => a + (x.T ? x.T.filter(t => t.zr > 0).length : 0), 0))),
    finalMirrors: mean(games.map(g => (g.final.parts.up || 0) + (g.final.parts.down || 0))), finalCols: mean(games.map(g => g.final.parts.col || 0)), finalLens: mean(games.map(g => g.final.parts.lens || 0)),
    clearedRetries: mean(done.map(g => g.retries)), clearedWrecks: mean(done.map(g => g.wrecks)),
  };
  return out;
};

module.exports = R3;
