// LUMEN REEL Beyond — Phase 2B 研究用の通しプレイと計測
// 進行の決まりは flow.js と同じ（夜のはじめに状態を写し取り、失敗したら写しへ戻して差し入れ、工房を開く）。
// ただし乱数は「夜・挑戦回数・用途（舟の配置・回転・品ぞろえ・カモメ）」ごとに独立させる（engine.js の R.compat=false）。
'use strict';
const E = require('./engine.js');
const B = require('./bots.js');
const RN = {};
const MAX_ATTEMPTS = 8;

function newRec() { return { swaps: 0, buys: 0, upgrades: 0, spentParts: 0, spentUpg: 0, spentWick: 0, spentZen: 0, spentRemove: 0, spentReroll: 0, wickBuys: 0, zenBuys: 0, removes: 0, bought: {} }; }
function buildOf(S) {
  const parts = {}, lv = {}; let blanks = 0, cells = 0, emberMax = 0, emberSum = 0, embers = 0;
  for (const r of S.reels) for (const c of r.strip) {
    cells++;
    if (c.t === 'blank') { blanks++; continue; }
    parts[c.t] = (parts[c.t] || 0) + 1;
    if (c.lv > 1) lv[c.t] = (lv[c.t] || 0) + (c.lv - 1);
    if (c.t === 'ember') { embers++; emberSum += c.n; if (c.n > emberMax) emberMax = c.n; }
  }
  return { reels: S.reels.length, lens: S.reels.map(r => r.strip.length), cells: cells, blanks: blanks, parts: parts, lvUps: lv, src: S.src, maxTokens: S.maxTokens, emberMax: emberMax, emberAvg: embers ? emberSum / embers : 0 };
}

// 1 回の夜の挑戦。返り値：成功／失敗と、その挑戦の手番ごとの計測
RN.buildOf = buildOf; RN.newRec = newRec;
RN.playAttempt = function (S, R, pk, ctx, attempt, log) {
  E.startNight(S, R, attempt);
  const night = S.night, out = { night: night, attempt: attempt, ok: false, turns: 0, wrecks: 0, coinsShips: 0, guided: 0, boats: 0, cargo: 0, cargoParts: [], T: [], wt: {}, rt: {} };
  for (let turn = 0; turn < 120; turn++) {
    const t0 = S.tokens;
    const holds = B.holds(S, R, pk, ctx);
    const nh = holds.filter(Boolean).length;
    E.spin(S, R, holds);
    const choice = B.offs(S, R, pk);
    // 局面の分析（方策とは別に、ずらしの全探索で「無補正でも足りるか」「再配分で良くなるか」を調べる）
    const sr = choice.search || B.search(S, R, S.tokens, 0, 2);
    const zero = sr.zero, bestE = sr.ev;
    let shortage = false;
    if (S.tokens < 3 && (bestE.lost > 0 || S.tokens === 0)) {
      const more = B.search(S, R, S.tokens + 3, 0, 2);
      shortage = more.ev.guided > bestE.guided || more.ev.lost < bestE.lost;
    }
    const tot = e => e[0] + e[1] + e[2];
    const zT = tot(zero.res.exits), bT = tot(bestE.res.exits);
    const improved = bestE.guided > zero.guided || bestE.lost < zero.lost;
    const ev = E.fire(S, R, choice.offs);
    const cost = choice.offs.reduce((a, b) => a + Math.abs(b), 0);
    const ex = ev.res.exits;
    const rec = {
      raw: zT, adj: tot(ex), min: Math.min(ex[0], ex[1], ex[2]), max: Math.max(ex[0], ex[1], ex[2]),
      rawNoZ: tot(zero.res.raw), noZ: tot(ev.res.raw), zr: ev.res.zoro.length, zm: ev.res.zmul,
      used: ev.used, surplus: ev.stars, guided: ev.guided.length, boats: ev.boats, hold: nh, nudge: cost,
      tok0: t0, gain: ev.tokens, short: shortage ? 1 : 0,
      noAdj: !improved ? 1 : 0, improved: improved ? 1 : 0, redis: improved && bT <= zT * 1.05 ? 1 : 0, amp: improved && bT > zT * 1.05 ? 1 : 0,
      ships: S.ships.length + ev.guided.length,
    };
    out.T.push(rec);
    out.coinsShips += ev.coins; out.guided += ev.guided.length; out.boats += ev.boats;
    for (const sh of ev.guided) out.rt[sh.type] = (out.rt[sh.type] || 0) + 1;
    if (log) log.push(`  手番${turn + 1} 固定${nh} ずらし[${choice.offs.join(',')}] 光 ${ex.join('/')}（無補正 ${zero.res.exits.join('/')}）ゾロ目${ev.res.zoro.length}列×${ev.res.zmul} 救助${ev.guided.map(x => x.type).join(',') || '-'} 貨+${ev.coins} ゼンマイ${S.tokens}`);
    for (let k = 0; k < ev.cargo; k++) {
      E.seedShop(S, R, 500 + attempt * 40 + out.cargo);
      const saved = S.offers;
      const offers = E.rollOffers(S, R, 3).map(o => o.t);
      S.offers = saved;
      const t = B.cargo(S, R, pk, ctx, offers);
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

// 1 つの夜（成功するまで再挑戦し、夜明けの工房まで）。返り値は夜の記録。S は進む
RN.playNight = function (S, R, pk, rnd, NN, log) {
  const night = S.night;
  const nrec = { night: night, attempts: 0, failed: [], start: buildOf(S), coinsStart: S.coins, gift: 0, shopRetry: newRec() };
  let snap = JSON.stringify(S), done = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    nrec.attempts++;
    if (log) log.push(`第${night}夜 ${R.nights[night - 1].name || ''}（挑戦 ${attempt + 1}）灯芯${S.src} ゼンマイ上限${S.maxTokens} 貨${S.coins} リール ${S.reels.map(r => r.strip.map(c => c.t === 'blank' ? '_' : c.t[0].toUpperCase() + (c.lv > 1 ? c.lv : '') + (c.t === 'ember' ? c.n : '')).join('')).join(' | ')}`);
    const a = RN.playAttempt(S, R, pk, { rnd: rnd }, attempt, log);
    if (a.ok) { done = a; break; }
    nrec.failed.push({ turns: a.turns, wrecks: a.wrecks, coinsShips: a.coinsShips, guided: a.guided, wt: a.wt, T: a.T });
    if (log) log.push(`  → 失敗（${a.turns} 手番）。夜のはじめに戻って再挑戦`);
    // やり直し（flow.js の F.retry と同じ：夜のはじめへ戻し、差し入れを渡して工房を開く）
    const tries = S.retries + 1, gift = E.retryGift(R, S);
    const T = JSON.parse(snap);
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, T);
    S.retries = tries; S.tryN = (S.tryN || 0) + 1; S.coins += gift; nrec.gift += gift;
    E.seedShop(S, R, 100 + attempt); E.rollOffers(S, R);
    B.shop(S, R, pk, { rnd: rnd, rec: nrec.shopRetry, upcoming: night });
    snap = JSON.stringify(S);
  }
  if (!done) { nrec.stuck = true; return nrec; }
  const bonus = E.nightBonus(R, S);
  S.coins += bonus;
  Object.assign(nrec, { ok: true, turns: done.turns, wrecks: done.wrecks, wt: done.wt, rt: done.rt, coinsShips: done.coinsShips, dawn: bonus, guided: done.guided, boats: done.boats, cargo: done.cargo, cargoParts: done.cargoParts, T: done.T, hearts: S.hearts, end: buildOf(S), coinsEnd: S.coins });
  if (night >= NN) return nrec;
  // 夜明けの工房（次の夜へ）
  const rec = newRec();
  E.seedShop(S, R, 0); E.rollOffers(S, R);
  B.shop(S, R, pk, { rnd: rnd, rec: rec, upcoming: night + 1 });
  nrec.shop = rec; nrec.coinsAfterShop = S.coins;
  if (log) log.push(`  工房：購入${rec.buys} 強化${rec.upgrades} 入れ替え${rec.swaps} 灯芯${rec.wickBuys} ゼンマイ${rec.zenBuys} 圧縮${rec.removes} 品替え${rec.spentReroll}貨 → 残り${S.coins}貨`);
  S.night++; S.tryN = 0;
  return nrec;
};
RN.rndFor = (seed, pk) => B.prng(seed * 13 + 5 + B.ORDER.indexOf(pk) * 101);
RN.newState = function (R, seed, hard) { const S = E.newGame(R, seed, hard); E.seedShop(S, R, 0); E.rollOffers(S, R); return S; };

// 1 ゲーム（全夜）。opts = { log: true で代表ログ, nights: 何夜まで }
RN.playGame = function (R, seed, hard, pk, opts) {
  opts = opts || {};
  const S = RN.newState(R, seed, hard), rnd = RN.rndFor(seed, pk);
  const NN = Math.min(opts.nights || R.nights.length, R.nights.length);
  const game = { seed: seed, policy: pk, hard: !!hard, cleared: false, stuck: 0, nights: [], log: opts.log ? [] : null };
  for (let night = 1; night <= NN; night++) {
    const nrec = RN.playNight(S, R, pk, rnd, NN, game.log);
    game.nights.push(nrec);
    if (nrec.stuck) { game.stuck = night; break; }
    if (night === NN) game.cleared = NN === R.nights.length;
  }
  game.final = buildOf(S); game.retries = S.retries; game.wrecks = S.wrecks; game.bestShot = S.bestShot; game.zoros = S.zoros; game.guided = S.guided; game.stars = S.stars;
  return game;
};

// ---------- 集計 ----------
const q = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
RN.q = q; RN.mean = mean;
// games（同じ方策・ルールの複数ゲーム）を夜ごとにまとめる
RN.aggregate = function (games, NN) {
  const out = { n: games.length, cleared: games.filter(g => g.cleared).length, stuckAt: {}, nights: [] };
  for (const g of games) if (g.stuck) out.stuckAt[g.stuck] = (out.stuckAt[g.stuck] || 0) + 1;
  for (let n = 1; n <= NN; n++) {
    const ns = games.map(g => g.nights[n - 1]).filter(Boolean);
    const ok = ns.filter(x => x.ok);
    const T = [].concat(...ok.map(x => x.T));
    const TF = [].concat(...ns.map(x => [].concat(...x.failed.map(f => f.T))));
    const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
    const zt = T.filter(t => t.zr > 0), nzt = T.filter(t => t.zr === 0);
    const shopOf = x => x.shop || newRec();
    const r = {
      night: n, reached: ns.length, cleared: ok.length,
      firstTry: ns.length ? ns.filter(x => x.ok && x.attempts === 1).length / ns.length : 0,
      attempts: mean(ns.map(x => x.attempts)), retries: mean(ns.map(x => x.attempts - 1)),
      wrecksOfficial: mean(ok.map(x => x.wrecks)), wrecksFailed: mean(ns.map(x => sum(x.failed, f => f.wrecks))),
      turns: mean(ok.map(x => x.turns)), turnsAll: mean(ns.map(x => (x.ok ? x.turns : 0) + sum(x.failed, f => f.turns))),
      coinsShips: mean(ok.map(x => x.coinsShips)), dawn: mean(ok.map(x => x.dawn)), gift: mean(ns.map(x => x.gift)),
      coinsStart: mean(ns.map(x => x.coinsStart)), coinsEnd: mean(ok.map(x => x.coinsEnd)), coinsAfterShop: mean(ok.filter(x => x.shop).map(x => x.coinsAfterShop)),
      spentParts: mean(ok.map(x => shopOf(x).spentParts + x.shopRetry.spentParts)), spentUpg: mean(ok.map(x => shopOf(x).spentUpg + x.shopRetry.spentUpg)),
      spentWick: mean(ok.map(x => shopOf(x).spentWick + x.shopRetry.spentWick)), spentZen: mean(ok.map(x => shopOf(x).spentZen + x.shopRetry.spentZen)),
      spentRemove: mean(ok.map(x => shopOf(x).spentRemove + x.shopRetry.spentRemove)), spentReroll: mean(ok.map(x => shopOf(x).spentReroll + x.shopRetry.spentReroll)),
      buys: mean(ok.map(x => shopOf(x).buys + x.shopRetry.buys)), upgrades: mean(ok.map(x => shopOf(x).upgrades + x.shopRetry.upgrades)), swaps: mean(ok.map(x => shopOf(x).swaps + x.shopRetry.swaps)),
      cargo: mean(ok.map(x => x.cargo)),
      // 夜の開始時の構築
      src: mean(ns.map(x => x.start.src)), maxTokens: mean(ns.map(x => x.start.maxTokens)), reels: mean(ns.map(x => x.start.reels)),
      cells: mean(ns.map(x => x.start.cells)), blanks: mean(ns.map(x => x.start.blanks)), blankRate: mean(ns.map(x => x.start.blanks / x.start.cells)),
      emberMax: mean(ns.map(x => x.start.emberMax)), emberMaxEnd: mean(ok.map(x => x.end.emberMax)),
      parts: (() => { const p = {}; for (const x of ns) for (const t in x.start.parts) p[t] = (p[t] || 0) + x.start.parts[t] / ns.length; return p; })(),
      lvUps: (() => { const p = {}; for (const x of ns) for (const t in x.start.lvUps) p[t] = (p[t] || 0) + x.start.lvUps[t] / ns.length; return p; })(),
      // 光（成功した挑戦の手番）
      rawMed: q(T.map(t => t.raw), 0.5), adjMed: q(T.map(t => t.adj), 0.5), adjP10: q(T.map(t => t.adj), 0.1), adjP90: q(T.map(t => t.adj), 0.9), adjMax: T.length ? Math.max(...T.map(t => t.adj)) : 0,
      minMed: q(T.map(t => t.min), 0.5), maxMed: q(T.map(t => t.max), 0.5),
      noZMed: q(nzt.map(t => t.adj), 0.5), zMed: q(zt.map(t => t.adj), 0.5), z2: T.filter(t => t.zr >= 2).length / Math.max(1, T.length),
      zoroRate: zt.length / Math.max(1, T.length), zMulMed: q(zt.map(t => t.zm), 0.5),
      holdRate: T.filter(t => t.hold > 0).length / Math.max(1, T.length), holdAdjMed: q(T.filter(t => t.hold > 0).map(t => t.adj), 0.5),
      nudgeRate: T.filter(t => t.nudge > 0).length / Math.max(1, T.length), tokensSpent: mean(T.map(t => t.hold + t.nudge)), tokensGain: mean(T.map(t => t.gain)), tok0: mean(T.map(t => t.tok0)),
      fullTokRate: 0, shortRate: T.filter(t => t.short).length / Math.max(1, T.length),
      noAdjRate: T.filter(t => t.noAdj).length / Math.max(1, T.length), improvedRate: T.filter(t => t.improved).length / Math.max(1, T.length),
      redisRate: T.filter(t => t.redis).length / Math.max(1, T.length), ampRate: T.filter(t => t.amp).length / Math.max(1, T.length),
      usedShare: sum(T, t => t.used) / Math.max(1, sum(T, t => t.adj)), surplusMed: q(T.map(t => t.surplus), 0.5),
      multiRescue: T.filter(t => t.guided >= 2).length / Math.max(1, T.length), maxSimul: mean(ok.map(x => Math.max(0, ...x.T.map(t => t.guided + 0)))),
      maxBoats: mean(ok.map(x => Math.max(0, ...x.T.map(t => t.boats)))),
      failedTurnsAdjMed: q(TF.map(t => t.adj), 0.5),
    };
    r.wreckTypes = {}; r.rescueTypes = {};
    for (const x of ns) {
      for (const w of [x.wt || {}].concat(x.failed.map(f => f.wt || {}))) for (const t in w) r.wreckTypes[t] = (r.wreckTypes[t] || 0) + w[t] / ns.length;
      for (const t in (x.rt || {})) r.rescueTypes[t] = (r.rescueTypes[t] || 0) + x.rt[t] / Math.max(1, ok.length);
    }
    r.fullTokRate = T.filter(t => t.tok0 >= (ns[0] ? ns[0].start.maxTokens : 3)).length / Math.max(1, T.length);
    // 単調さの目安：調整しても結果が変わらず、しかも光の大半が余る手番の割合
    r.monotony = T.filter(t => t.noAdj && t.used < 0.35 * t.adj).length / Math.max(1, T.length);
    out.nights.push(r);
  }
  out.totals = {
    retries: mean(games.map(g => g.retries)), wrecks: mean(games.map(g => g.wrecks)), bestShot: mean(games.map(g => g.bestShot)), bestShotMed: q(games.map(g => g.bestShot), 0.5),
    zoros: mean(games.map(g => g.zoros)), guided: mean(games.map(g => g.guided)),
    turns: mean(games.map(g => g.nights.reduce((a, x) => a + (x.turns || 0) + x.failed.reduce((b, f) => b + f.turns, 0), 0))),
    final: (() => { const p = {}; for (const g of games) for (const t in g.final.parts) p[t] = (p[t] || 0) + g.final.parts[t] / games.length; return p; })(),
    finalSrc: mean(games.map(g => g.final.src)), finalTok: mean(games.map(g => g.final.maxTokens)), finalBlanks: mean(games.map(g => g.final.blanks)), finalCells: mean(games.map(g => g.final.cells)),
    finalEmberMax: mean(games.map(g => g.final.emberMax)),
  };
  return out;
};

module.exports = RN;
