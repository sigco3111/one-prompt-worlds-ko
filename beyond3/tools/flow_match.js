// 進行（js/flow.js）と研究用の通しプレイ（research/phase2b/runner.js）の一致、手番ごとの保存からの再開（Phase 3A・3C。Phase 3F-2 で --3f を追加）
//   node beyond3/tools/flow_match.js [ゲーム数=2] [--policies basic,A,B,C,D,mixed] [--seed0 500000] [--hard] [--saveload] [--3f]
// ルールセットは、ゲームと同じ recPlan ＋ Phase 3F の上書き（tools/ruleplan.js）。
// --3f：Phase 3F の通しプレイ（research/phase3f/runner3f.js と bots3f.js。既定の方策 M,Mh,X,H,Dt,K）。鏡の回転は F.toggleFlip で行う。
// ① 研究用エンジンで、研究用の方策（bots.js）が全 20 夜を遊ぶ（runner.js そのまま）
// ② 同じ方策の判断を、画面と同じ進行の操作（F.toggleHold・F.spin・F.nudge・F.fire・F.openCargo・F.cellAction・F.buyWick・F.retry・F.leaveShop …）で
//    ゲーム本体に行わせる。工房では、方策が写しの上で行った操作を記録して、同じ順に F の操作として行う
// 夜ごとの成否・挑戦の回数・手番・難破・夜のはじめと工房のあとの貨幣・夜明けの構成と、最後の状態が同じかを比べる。
// --saveload：保存が起きるたびに、保存した文字列から新しい G を作り直して続ける（ブラウザを閉じて開き直すのと同じ）。
'use strict';
const path = require('path'), Module = require('module');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const MODE3F = ARG.includes('--3f');
const N = +(ARG.find(a => /^\d+$/.test(a)) || 2), POLS = opt('--policies', MODE3F ? 'M,Mh,X,H,Dt,K' : 'basic,A,B,C,D,mixed').split(','), SEED0 = +opt('--seed0', 500000);
const HARD = ARG.includes('--hard'), SAVELOAD = ARG.includes('--saveload');
const PLAN = require('./ruleplan.js');
const RDIR = path.join(__dirname, '..', 'research', 'phase2b'), R3DIR = path.join(__dirname, '..', 'research', 'phase3f'), ENGINE = path.join(RDIR, 'engine.js');
const LR = require('../js/sim.js'), F = require('../js/flow.js');

// ---- ゲーム本体の sim.js を engine.js の形にする（engine_match.js と同じ）。方策の工房の操作をここで記録する
const REC = { on: false, ops: [] };
function gameEngine() {
  const E = {};
  E.seedNight = (S, R, a) => LR.seedNight(S, a); E.seedShop = (S, R, tag) => LR.seedShop(S, tag);
  E.cell = LR.cell; E.strip = LR.strip; E.newGame = (R, seed, hard) => LR.newGame(seed, hard); E.startNight = (S, R, a) => LR.startNight(S, a);
  E.speed = (R, type) => LR.SHIP[type].speed; E.spawn = S => LR.spawn(S); E.cellAt = LR.cellAt; E.windowOf = LR.windowOf;
  E.spin = (S, R, holds) => LR.spin(S, holds);
  E.compute = (win, src) => Object.assign(LR.compute(win, src), { glow: [] });
  E.hitLanes = LR.hitLanes; E.coinOf = (R, sh) => LR.SHIP[sh.type].coin;
  E.fire = (S, R, offs) => { const ev = LR.fire(S, offs); ev.res.glow = []; return ev; };
  E.advance = S => LR.advance(S); E.owned = LR.owned; E.price = (R, t, S) => S ? LR.price(S, t) : LR.PRICE[t]; E.reelCount = LR.reelCount;
  E.placeOk = (R, S, c, i, t) => LR.capOk(S, c, i, t); E.swapOk = (R, S, a, b, c, d) => LR.swapOk(S, a, b, c, d);
  E.placeCost = (R, S, cell, t) => LR.placeCost(S, cell, t); E.maxLv = (R, S, t) => LR.maxLv(t);
  E.wickPrice = (R, S) => LR.wickPrice(S); E.zenPrice = (R, S) => LR.zenPrice(S); E.removePrice = () => LR.REMOVE_PRICE;
  E.offerPool = (R, S) => LR.offerPool(S); E.placeResult = (R, S, cell, t) => LR.placeResult(cell, t);
  E.canRemove = (R, S, c) => LR.canRemove(S, c); E.nightBonus = (R, S) => LR.nightBonus(S); E.retryGift = (R, S) => LR.retryGift(S.tryN || 0);
  // 記録する操作（工房で方策が実際に行ったもの。評価のための「入れ替えて戻す」「外して戻す」は打ち消す）
  E.rollOffers = (S, R, n) => { if (REC.on) REC.ops.push({ op: 'reroll' }); return LR.rollOffers(S, n); };
  E.place = (R, S, c, i, t) => { if (REC.on) REC.ops.push({ op: 'place', c: c, i: i, t: t }); return LR.place(S, c, i, t); };
  E.swap = (S, c1, i1, c2, i2) => {
    if (REC.on) {
      const last = REC.ops[REC.ops.length - 1], same = last && last.op === 'swap' && last.c1 === c1 && last.i1 === i1 && last.c2 === c2 && last.i2 === i2;
      if (same) REC.ops.pop(); else REC.ops.push({ op: 'swap', c1: c1, i1: i1, c2: c2, i2: i2 });
    }
    return LR.swap(S, c1, i1, c2, i2);
  };
  E.remove = (S, c, i) => { if (REC.on) REC.ops.push({ op: 'remove', c: c, i: i }); return LR.remove(S, c, i); };
  return E;
}
// engine3f.js が差しかえた関数を、ゲーム本体のものへ戻す（engine_match.js と同じ）
function gameOver3f(E) {
  E.compute = (win, src, R, flips) => Object.assign(LR.compute(win, src, flips | 0), { glow: [] });
  E.fire = (S, R, offs, flips) => { const ev = LR.fire(S, offs, flips | 0); ev.res.glow = []; if (!ev.win) ev.win = LR.windowOf(S); if (ev.flipN == null) { ev.flips = 0; ev.flipN = 0; ev.flipCost = 0; } return ev; };
  E.price = (R, t, S) => S ? LR.price(S, t) : LR.PRICE[t];
  E.placeOk = (R, S, c, i, t) => LR.capOk(S, c, i, t);
  E.swapOk = (R, S, a, b, c, d) => LR.swapOk(S, a, b, c, d);
  if (LR.flipCost) { E.flipCost = (R, k) => LR.flipCost(k); E.flippable = (win, R) => LR.flippable(win); }
  E.zoroMult = (R, n) => LR.zoroMult(n);
  E.zoroTotal = (R, n, k) => k ? Math.pow(LR.zoroMult(n), k) : 1;
}
function loadResearch(useGame) {
  for (const k of Object.keys(require.cache)) if (k.startsWith(RDIR) || k.startsWith(R3DIR)) delete require.cache[k];
  if (useGame) { const m = new Module(ENGINE); m.filename = ENGINE; m.loaded = true; m.exports = gameEngine(); require.cache[ENGINE] = m; }
  const RS = require(PLAN.RULES3F);
  if (MODE3F) {
    const E = require(path.join(R3DIR, 'engine3f.js'));
    if (useGame) gameOver3f(E);
    // 工房の記録の入れ物は、runner3f.js の newRec と同じ（Phase 2B の入れ物に、外した・置き換えた部品の種類を足したもの）
    const RN2 = require(path.join(RDIR, 'runner.js'));
    return { RS: RS, RN: require(path.join(R3DIR, 'runner3f.js')), B: require(path.join(R3DIR, 'bots3f.js')), newRec: () => Object.assign(RN2.newRec(), { removedT: {}, replacedT: {} }) };
  }
  const RN = require(path.join(RDIR, 'runner.js'));
  return { RS: RS, RN: RN, B: require(path.join(RDIR, 'bots.js')), newRec: RN.newRec };
}
// 研究用 runner.js の buildOf と同じ
function buildOf(S) {
  const parts = {}, lv = {}; let blanks = 0, cells = 0, emberMax = 0, emberSum = 0, embers = 0;
  for (const r of S.reels) for (const c of r.strip) {
    cells++;
    if (c.t === 'blank') { blanks++; continue; }
    parts[c.t] = (parts[c.t] || 0) + 1;
    if (c.lv > 1) lv[c.t] = (lv[c.t] || 0) + (c.lv - 1);
    if (c.t === 'ember') { embers++; emberSum += c.n; if (c.n > emberMax) emberMax = c.n; }
  }
  const out = { reels: S.reels.length, lens: S.reels.map(r => r.strip.length), cells: cells, blanks: blanks, parts: parts, lvUps: lv, src: S.src, maxTokens: S.maxTokens, emberMax: emberMax, emberAvg: embers ? emberSum / embers : 0 };
  if (MODE3F) out.strips = S.reels.map(A.RN.stripStr);   // runner3f.js の buildOf は、帯の並びも残す
  return out;
}

// ---- ① 研究用
const A = loadResearch(false);
const R = PLAN.rules();
const sumA = g => JSON.stringify({ cleared: g.cleared, stuck: g.stuck, retries: g.retries, wrecks: g.wrecks, bestShot: g.bestShot, zoros: g.zoros, guided: g.guided, final: g.final,
  nights: g.nights.map(x => ({ n: x.night, ok: !!x.ok, att: x.attempts, wr: x.wrecks || 0, tu: x.turns || 0, c0: x.coinsStart, c1: x.coinsAfterShop, end: x.end || null })) });
const resA = {};
for (const pk of POLS) for (let g = 0; g < N; g++) resA[pk + ':' + g] = sumA(A.RN.playGame(R, SEED0 + g * 7919, HARD, pk, {}));

// ---- ② ゲーム本体の進行で
const Bm = loadResearch(true), B = Bm.B;
let fails = [], saves = 0, restores = 0, flipsDone = 0;
function playF(seed, pk) {
  let pendingSave = null;
  const hooks = { save: mode => { saves++; if (SAVELOAD) pendingSave = F.serialize(G, mode); } };
  let G = F.create(hooks);
  const rnd = Bm.RN.rndFor(seed, pk), ctx = { rnd: rnd };
  // 保存が起きていたら、その文字列から G を作り直す（閉じて開き直す）
  const reopen = () => { if (!pendingSave) return; const s = pendingSave; pendingSave = null; const G2 = F.create(hooks); F.restore(G2, s); G = G2; restores++; };
  const must = (r, want, what) => { const ok = typeof want === 'string' ? r === want || (r && r.r === want) : want.test(typeof r === 'string' ? r : r.r); if (!ok) throw new Error(what + ' → ' + JSON.stringify(r)); };
  // 方策の工房の判断を、写しの上で記録してから、F の操作で行う
  function doShop(mode, upcoming) {
    const T = JSON.parse(JSON.stringify(G.S));
    const marks = [];
    const P = new Proxy(T, { set(o, k, v) { if ((k === 'wickLv' || k === 'zenLv') && REC.on) REC.ops.push({ op: k === 'wickLv' ? 'wick' : 'zen' }); if (k === 'removes' && REC.on && v < o[k]) { const i = REC.ops.map(x => x.op).lastIndexOf('remove'); if (i >= 0) REC.ops.splice(i, 1); } o[k] = v; return true; } });
    REC.on = true; REC.ops = [];
    B.shop(P, R, pk, { rnd: rnd, rec: Bm.newRec(), upcoming: upcoming });
    REC.on = false;
    const ops = REC.ops.slice(), used = new Set();
    for (const o of ops) {
      if (o.op === 'swap') { must(F.cellAction(G, o.c1, o.i1), 'pick', 'pick'); reopen(); must(F.cellAction(G, o.c2, o.i2), 'moved', 'move'); reopen(); }
      else if (o.op === 'place') {
        let k = -1;
        // 方策は、同じ種類の品が二つあるときは前のものを選ぶ（評価が同じなら先のものを残す）
        G.S.offers.forEach((x, q) => { if (k < 0 && !x.sold && x.t === o.t) k = q; });
        if (k < 0) throw new Error('買った品が見つからない ' + o.t);
        used.add(k);
        must(F.selectOffer(G, k), 'on', 'select');
        let r = F.cellAction(G, o.c, o.i);
        if (r.r === 'confirm') r = F.cellAction(G, o.c, o.i);
        must(r, /placed|upgraded/, 'place'); reopen();
      }
      else if (o.op === 'remove') { F.selectTool(G, 'remove'); must(F.cellAction(G, o.c, o.i), 'removed', 'remove'); reopen(); }
      else if (o.op === 'wick') { must(F.buyWick(G), 'ok', 'wick'); reopen(); }
      else if (o.op === 'zen') { must(F.buyZen(G), 'ok', 'zen'); reopen(); }
      else if (o.op === 'reroll') { must(F.reroll(G), 'ok', 'reroll'); reopen(); }
    }
    void marks; void mode;
  }
  function cargo() {
    const types = G.shop.offers.map(o => o.t);
    const T = JSON.parse(JSON.stringify(G.S));
    REC.on = true; REC.ops = [];
    const t = B.cargo(T, R, pk, ctx, types);
    REC.on = false;
    const op = REC.ops.find(x => x.op === 'place');
    if (t && op) {
      const k = G.shop.offers.findIndex(x => x.t === t && !x.sold);
      must(F.selectOffer(G, k), 'on', 'cargo-select');
      let r = F.cellAction(G, op.c, op.i);
      if (r.r === 'confirm') r = F.cellAction(G, op.c, op.i);
      must(r, /placed|upgraded/, 'cargo-place');
      return F.cargoDone(G);
    }
    return F.leaveShop(G);
  }
  F.newGame(G, seed, HARD); reopen();
  const nights = [];
  for (let night = 1; night <= LR.NIGHTS.length; night++) {
    const rec = { n: night, ok: false, att: 0, wr: 0, tu: 0, c0: null, c1: undefined, end: null };
    rec.c0 = JSON.parse(G.snap).coins;
    for (let attempt = 0; attempt < 8; attempt++) {
      rec.att++;
      F.dismissIntro(G);
      let turns = 0, wrecks = 0, result = null;
      for (let turn = 0; turn < 120; turn++) {
        const holds = B.holds(G.S, R, pk, ctx);
        holds.forEach((h, c) => { if (h) must(F.toggleHold(G, c), 'on', 'hold'); });
        F.spin(G); reopen(); F.stopped(G);
        const choice = MODE3F ? B.act(G.S, R, pk) : B.offs(G.S, R, pk);
        choice.offs.forEach((o, c) => { for (let k = 0; k < Math.abs(o); k++) must(F.nudge(G, c, Math.sign(o)), 'ok', 'nudge'); });
        // 鏡の回転：flips は、ずらしたあとの窓の位置（列 c・段 r なら 1 << (c * 3 + r)）。画面と同じく、コマを 1 つずつ押す
        if (choice.flips) for (let b = 0; b < 15; b++) if (choice.flips & (1 << b)) { must(F.toggleFlip(G, Math.floor(b / 3), b % 3), 'on', 'flip'); flipsDone++; reopen(); }
        const ev = F.fire(G); reopen();
        if (ev.cargo > 0) {
          if (!(G.shop && G.shop.mode === 'cargo')) F.openCargo(G, ev.cargo);
          for (let k = 0; k < ev.cargo; k++) {
            if (!(G.shop && G.shop.mode === 'cargo')) F.openCargo(G, ev.cargo - k);
            const r = cargo(); reopen();
            if (r.r === 'cargo-done') break;
          }
        }
        const adv = F.advance(G);
        turns++; wrecks += adv.wrecks.length;
        result = F.afterAdvance(G, adv); reopen();
        if (result !== 'ready') break;
      }
      if (result === 'dawn') { rec.ok = true; rec.tu = turns; rec.wr = wrecks; break; }
      // 失敗：やり直し → やり直しの工房 → 同じ夜
      // 研究用の runner.js は、最後（8 回目）の失敗のあとも、やり直しの工房まで進めてから行き詰まりにする
      F.retry(G); reopen();
      doShop('retry', night);
      if (attempt === 7) break;
      F.leaveShop(G); reopen();
    }
    if (!rec.ok) { nights.push(rec); return { G: G, nights: nights, stuck: night }; }
    rec.end = buildOf(G.S);
    if (night < LR.NIGHTS.length) {
      F.dawnNext(G); reopen();
      doShop('advance', night + 1);
      rec.c1 = G.S.coins;
      nights.push(rec);
      F.leaveShop(G); reopen();
    } else nights.push(rec);
  }
  return { G: G, nights: nights, stuck: 0 };
}
const t0 = Date.now();
let same = 0;
for (const pk of POLS) for (let g = 0; g < N; g++) {
  const seed = SEED0 + g * 7919;
  let r;
  try { r = playF(seed, pk); } catch (e) { fails.push(pk + ':' + g + ' ' + e.message); console.log('  エラー：' + pk + ' ' + g + ' ' + e.stack.split('\n').slice(0, 3).join(' / ')); continue; }
  const S = r.G.S;
  const sumB = JSON.stringify({ cleared: !r.stuck, stuck: r.stuck, retries: S.retries, wrecks: S.wrecks, bestShot: S.bestShot, zoros: S.zoros, guided: S.guided, final: buildOf(S), nights: r.nights });
  if (sumB === resA[pk + ':' + g]) same++;
  else {
    const a = JSON.parse(resA[pk + ':' + g]), b = JSON.parse(sumB);
    const n = a.nights.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(b.nights[k]));
    fails.push(pk + ':' + g);
    console.log(`  不一致：方策 ${pk} ゲーム ${g} 第 ${n + 1} 夜`, JSON.stringify(a.nights[n]).slice(0, 300), '\n          ', JSON.stringify(b.nights[n]).slice(0, 300));
  }
}
console.log(`研究用の通しプレイ（${MODE3F ? 'runner3f.js' : 'runner.js'}、recPlan＋${PLAN.OVERRIDE || '上書きなし'}）とゲーム本体の進行（flow.js）：${same}/${POLS.length * N} ゲーム一致（方策 ${POLS.join(',')}、${HARD ? '荒海' : '通常'}${SAVELOAD ? '、保存のたびに開き直し ' + restores + ' 回' : ''}、保存 ${saves} 回${MODE3F ? '、鏡を回した操作 ' + flipsDone + ' 回' : ''}、${((Date.now() - t0) / 1000).toFixed(0)} 秒）`);
process.exit(fails.length ? 1 : 0);
