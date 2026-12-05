// LUMEN REEL Beyond — 進行のルール
// 画面に依存しない「ゲームの決まりごと」：ずらしの上限、固定の制約、照射後の分岐、やり直しと差し入れ、工房の各操作、
// 夜の進行、手番ごとの保存の形式、プレイテスト用の記録。
// ルール本体の sim.js を呼ぶだけで、描画・音・入力には触れない。
// ブラウザでは window.LRF、node では module.exports として使う（回帰テストから直接呼ぶ）。
//
// Phase 3 で変えたこと（研究用の runner.js と同じ流れ。CAMPAIGN_IMPLEMENTATION.md）：
//   ・積み荷（貨物船の部品）は、光を放った直後、舟が進む前に受け取る
//   ・工房の品ぞろえの乱数は、夜明け・やり直し・積み荷ごとに種から作り直す（再読み込みで引き直せない）
//   ・同じ部品の上限（LR.capOk・LR.swapOk）と、持つほど値上がり（LR.price）・強化の値段（LR.upgradePrice）
//   ・保存は手番ごと（形式 v2）。旧版（v1：夜のはじめ・工房）の保存も読める
(function (root) {
  'use strict';
  const LR = root.LR || (typeof require !== 'undefined' ? require('./sim.js') : null);
  const F = {};
  F.SAVE_V = 2;

  // ---------- 工房の決まり ----------
  // Phase 1：入れ替えは道具を選んでから行い、1 回 1 貨。Phase 2A 以降（いまの既定）：持っている部品の入れ替えは無料。
  F.PHASE1 = { swapPrice: 1, tapToMove: false, moveHistory: false };
  F.PHASE2A = { swapPrice: 0, tapToMove: true, moveHistory: true };
  F.RULES = Object.assign({}, F.PHASE2A);
  F.setRules = function (r) { F.RULES = Object.assign({}, r); return F.RULES; };

  // G：進行の状態。S は sim.js の状態。ext は保存される付属の記録（積み荷の順番・プレイテスト用の記録）
  F.create = function (hooks) {
    return { S: null, snap: null, phase: 'idle', offs: [], holds: [], heldSpin: [], flips: [], shop: null, dawnBonus: 0, pend: null, hooks: hooks || {}, ext: F.newExt() };
  };
  F.newExt = () => ({ cargoN: 0, cur: newAttempt(), acc: newAcc(), hist: [], rec: newRec() });
  function emit(G, name, a) { const h = G.hooks[name]; if (h) h(a); }
  const save = (G, mode) => emit(G, 'save', mode);

  // G.flips：鏡の回転の予約（Phase 3F-2）。{ c: リールの番号, i: 帯の中の位置 }。窓の段ではなく部品を覚えるので、ずらしについていく。
  //   保存しない（再読み込みや夜のやり直しで消える。ゼンマイは光を放つときにだけ払う）
  F.resetReelState = function (G) {
    const n = G.S.reels.length;
    G.offs = new Array(n).fill(0); G.holds = new Array(n).fill(false); G.heldSpin = new Array(n).fill(false); G.flips = [];
  };

  // ---------- プレイテスト用の記録 ----------
  // cur：いまの挑戦、acc：いまの夜（失敗した挑戦と、その夜の前の工房を含む）、hist：越えた夜ごとの記録、rec：全体（将来の実績用）
  // flips 以下は Phase 3F-2 で足した（鏡を回した数・回した手番・無料／ゼンマイを使った回転・回転に使ったゼンマイ・集光器が光を集めた照射）
  function newAttempt() { return { turns: 0, guided: 0, boats: 0, wrecks: 0, shots: 0, best: 0, zoros: 0, maxBoats: 0, maxGuided: 0, tokSpent: 0, tokGain: 0, holds: 0, nudges: 0, coinsShips: 0,
    flips: 0, flipTurns: 0, flipFree: 0, flipPaid: 0, flipTok: 0, colShots: 0 }; }
  function newAcc() { return { failed: [], shop: newShopRec(), coinsStart: null }; }
  function newShopRec() { return { buys: 0, upgrades: 0, moves: 0, removes: 0, wick: 0, zen: 0, rerolls: 0, cargo: 0, spent: 0, shops: 0 }; }
  function newRec() {
    return { shots: 0, boats: 0, guided: 0, maxBoats: 0, zoroRows: [0, 0, 0, 0], multi: 0, flotWhole: 0, liner: 0, prismSplit: 0, colMerge: 0, emberGrow: 0, gullShoo: 0, bestShot: 0, wrecks: 0, retries: 0, shipTypes: {},
      flips: 0, flipTurns: 0, flipFree: 0, flipPaid: 0, flipTok: 0, colShots: 0 };
  }
  function buildOf(S) {
    const parts = {}, lv = {};
    let cells = 0, blanks = 0, emberMax = 0;
    for (const r of S.reels) for (const c of r.strip) {
      cells++;
      if (c.t === 'blank') { blanks++; continue; }
      parts[c.t] = (parts[c.t] || 0) + 1;
      if (c.lv > 1) lv[c.t] = (lv[c.t] || 0) + (c.lv - 1);
      if (c.t === 'ember' && c.n > emberMax) emberMax = c.n;
    }
    return { reels: S.reels.length, cells: cells, blanks: blanks, parts: parts, lvUps: lv, src: S.src, maxTokens: S.maxTokens, emberMax: emberMax };
  }
  F.buildOf = buildOf;
  // 帯の並び（試遊の振り返り用）。部品の頭文字＋強化の段（2 以上）＋種火の数。素通しガラスは _
  const CODE = { flame: 'F', lens: 'L', up: 'U', down: 'D', prism: 'P', ember: 'E', col: 'C' };
  F.stripsOf = S => S.reels.map(r => r.strip.map(c => c.t === 'blank' ? '_' : CODE[c.t] + (c.lv > 1 ? c.lv : '') + (c.t === 'ember' ? c.n : '')).join(' '));
  // 鏡の回転と集光器の記録（Phase 3F-2）
  function rotOf(c) { return { flips: c.flips || 0, turns: c.flipTurns || 0, free: c.flipFree || 0, paid: c.flipPaid || 0, tokens: c.flipTok || 0, colShots: c.colShots || 0 }; }
  function shopRec(G) { return G.ext.acc.shop; }
  // やり直した挑戦の記録（U6）。越えた挑戦の記録（hist の turns・guided など）とは混ぜず、その夜の failed に挑戦ごとに積む。
  // 先頭の 3 項目（turns・wrecks・gift）は v0.3 と同じ。古いセーブの failed には残りの項目が無い（無いものとして読む）
  function failedOf(G, attempt, gift) {
    const c = G.ext.cur;
    return { turns: c.turns, wrecks: c.wrecks, gift: gift, attempt: attempt + 1, shots: c.shots, guided: c.guided, boats: c.boats,
      tokens: { spent: c.tokSpent, gained: c.tokGain, holds: c.holds, nudges: c.nudges }, bestShot: c.best, zoros: c.zoros, coinsShips: c.coinsShips,
      build: G.ext.acc.build || null, rot: rotOf(c) };
  }

  // ---------- 開始・夜のはじめ ----------
  F.newGame = function (G, seed, hard) {
    G.S = LR.newGame(seed, hard);
    G.ext = F.newExt();
    LR.seedShop(G.S, 0); LR.rollOffers(G.S);   // 研究用 runner.js の newState と同じ（品ぞろえの乱数の流れをそろえる）
    return F.beginNight(G);
  };
  // 夜のはじめ。夜の頭の状態を snap に取っておき（やり直し用）、舟を並べてから保存する。
  // 返り値：はじめて見た舟の種類（ひとこと説明を出す）
  F.beginNight = function (G) {
    const S = G.S;
    G.snap = JSON.stringify(S); G.shop = null; G.pend = null;
    if (G.ext.acc.coinsStart == null) G.ext.acc.coinsStart = S.coins;
    G.ext.acc.build = buildOf(S);   // 記録には、越えた挑戦のはじめの組み立てを残す
    LR.startNight(S, S.tryN || 0);
    G.ext.cargoN = 0; G.ext.cur = newAttempt();
    F.resetReelState(G);
    G.phase = 'intro';
    const news = F.announce(G, S.ships);
    save(G, 'turn');
    return news;
  };
  F.dismissIntro = function (G) { if (G.phase === 'intro') G.phase = 'ready'; };

  // 初めて見る種類の舟を記録する（S.seen は保存される）
  F.announce = function (G, ships) {
    const S = G.S;
    S.seen = S.seen || { boat: 1 };
    const out = [];
    for (const sh of ships) {
      if (S.seen[sh.type]) continue;
      S.seen[sh.type] = 1;
      out.push(sh.type);
    }
    return out;
  };

  // ---------- 固定・回す ----------
  F.toggleHold = function (G, c) {
    const S = G.S;
    if (G.phase !== 'ready' || c >= S.reels.length) return 'ignore';
    if (G.holds[c]) { G.holds[c] = false; return 'off'; }
    const cnt = G.holds.filter(Boolean).length;
    if (cnt + 1 > S.tokens) return 'deny-tokens';
    if (cnt + 1 >= S.reels.length) return 'deny-all';
    G.holds[c] = true;
    return 'on';
  };
  // 回す。止まり方はこの時点で決まり、演出より先に保存する（再読み込みしても引き直せない）
  F.spin = function (G) {
    if (G.phase !== 'ready') return null;
    const S = G.S, holds = G.holds.slice(), old = S.reels.map(r => r.pos);
    LR.spin(S, holds);
    const nh = holds.filter(Boolean).length;
    G.ext.cur.holds += nh; G.ext.cur.tokSpent += nh;
    G.heldSpin = holds; G.holds = S.reels.map(() => false); G.flips = [];
    G.phase = 'spin';
    save(G, 'aim');
    return { holds: holds, old: old };
  };
  F.stopped = function (G) { if (G.phase === 'spin') G.phase = 'aim'; };

  // ---------- ずらす・鏡を回す ----------
  // 予定のゼンマイ：ずらしの合計 ＋ 回す鏡のぶん（1 回の照射で RULES.rot.free 個までは無料）
  const nudgeSum = offs => offs.reduce((a, b) => a + Math.abs(b), 0);
  F.usedTokens = G => nudgeSum(G.offs) + LR.flipCost((G.flips || []).length);
  const rowOf = (G, f, offs) => { const r = G.S.reels[f.c]; return ((f.i - r.pos - (offs || G.offs)[f.c]) % r.strip.length + r.strip.length) % r.strip.length; };
  // ずらしたあとも窓（0〜2 段）に残る予約
  const flipsIn = (G, offs) => (G.flips || []).filter(f => rowOf(G, f, offs) < 3);
  F.nudgeCheck = function (G, c, d) {
    const S = G.S;
    if (G.phase !== 'aim' || c >= S.reels.length) return 'ignore';
    const n = G.offs[c] + d, offs = G.offs.slice(); offs[c] = n;
    // 回した鏡が窓の外へ出るなら、その予約は外れる（払わない）。残る予約のぶんと合わせて、ゼンマイが足りるか
    const cost = nudgeSum(offs) + LR.flipCost(flipsIn(G, offs).length);
    if (Math.abs(n) > 3) return 'deny-limit';
    if (cost > S.tokens) return 'deny-tokens';
    return 'ok';
  };
  F.nudge = function (G, c, d) {
    const r = F.nudgeCheck(G, c, d);
    if (r === 'ok') { G.offs[c] += d; G.flips = flipsIn(G, G.offs); }
    return r;
  };
  // 次に回す鏡 1 個の値段（ゼンマイ）。画面の「無料」「ゼンマイ 1」の表示に使う
  F.flipPrice = G => LR.flipCost((G.flips || []).length + 1) - LR.flipCost((G.flips || []).length);
  // 窓の段 row（0〜2）の鏡を回せるか。'on'（回せる）・'off'（回してある。押すと戻る）・'ignore'・'deny-off'（回転なしのルール）・
  //   'deny-gull'（カモメ）・'deny-kind'（鏡でない）・'deny-tokens'（ゼンマイが足りない。2 個め以降）
  F.flipCheck = function (G, c, row) {
    const S = G.S;
    if (G.phase !== 'aim' || c >= S.reels.length || row < 0 || row > 2) return 'ignore';
    if (!LR.RULES.rot) return 'deny-off';
    const reel = S.reels[c], cell = LR.cellAt(reel, row, G.offs[c]);
    if (cell.gull && LR.isMirror(cell.t)) return 'deny-gull';
    if (!LR.canFlip(cell)) return 'deny-kind';
    const i = ((reel.pos + G.offs[c] + row) % reel.strip.length + reel.strip.length) % reel.strip.length;
    if (G.flips.some(f => f.c === c && f.i === i)) return 'off';
    if (F.usedTokens(G) + F.flipPrice(G) > S.tokens) return 'deny-tokens';
    return 'on';
  };
  // 鏡を回す（予約する）・戻す。返り値は F.flipCheck と同じ（'on'・'off' のときだけ変わる）
  F.toggleFlip = function (G, c, row) {
    const r = F.flipCheck(G, c, row);
    if (r !== 'on' && r !== 'off') return r;
    const reel = G.S.reels[c], i = ((reel.pos + G.offs[c] + row) % reel.strip.length + reel.strip.length) % reel.strip.length;
    if (r === 'off') G.flips = G.flips.filter(f => !(f.c === c && f.i === i));
    else G.flips.push({ c: c, i: i });
    return r;
  };
  // 予約を、いまのずらしでの窓のビットに直す（列 c・段 r なら 1 << (c * 3 + r)）
  F.flipBits = function (G) {
    let bits = 0;
    for (const f of G.flips || []) { const r = rowOf(G, f); if (r < 3) bits |= LR.flipBit(f.c, r); }
    return bits;
  };
  // 救える舟の数（画面の予報「救える n 隻」）。舟を 1 隻ずつ数える：船団は港へ帰る小舟の数（flotBoats）で数え、
  // 全隻が帰る船団が guided にも入っている分は除く（二重に数えない）。LR.fire が返す boats と同じ数え方。
  // 表示の単位だけで、救助・報酬・ゼンマイの回復（guided の件数で判定）には使わない
  F.saveCount = hit => hit.guided.filter(s => s.type !== 'flot').length + hit.flotBoats;
  // 光の見こみ（状態・乱数・種火・ゼンマイを一切変えない）
  F.preview = function (G) {
    const res = LR.compute(LR.windowOf(G.S, G.offs), G.S.src, F.flipBits(G));
    const hit = LR.hitLanes(G.S, res.exits, false);
    return { res: res, hit: hit };
  };

  // ---------- 光を放つ・積み荷・舟が進む ----------
  // 光を放つ。結果（救助・報酬・種火・カモメ）はこの時点で確定し、保存する（演出の途中で閉じても二重に起きない）
  F.fire = function (G) {
    if (G.phase !== 'aim') return null;
    G.phase = 'fire';
    const offs = G.offs.slice(), flips = F.flipBits(G);
    const ev = LR.fire(G.S, offs, flips);
    G.offs = G.S.reels.map(() => 0); G.heldSpin = G.S.reels.map(() => false); G.flips = [];   // 回した鏡は、この照射のあと元の向きに戻る
    tally(G, ev);
    G.pend = { cargo: ev.cargo };
    save(G, 'fired');
    return ev;
  };
  function tally(G, ev) {
    const c = G.ext.cur, rec = G.ext.rec;
    c.shots++; c.guided += ev.guided.length; c.boats += ev.boats; c.coinsShips += ev.coins;
    c.best = Math.max(c.best, ev.total); c.maxBoats = Math.max(c.maxBoats, ev.boats); c.maxGuided = Math.max(c.maxGuided, ev.guided.length);
    c.nudges += ev.cost - (ev.flipCost || 0); c.tokSpent += ev.cost; c.tokGain += ev.tokens;
    if (ev.res.zoro.length) c.zoros++;
    // 古いセーブの挑戦の記録には、下の項目が無い（0 から数える）
    if (ev.flipN) {
      const free = LR.RULES.rot ? Math.min(ev.flipN, LR.RULES.rot.free || 0) : 0;
      c.flips = (c.flips || 0) + ev.flipN; c.flipTurns = (c.flipTurns || 0) + 1; c.flipFree = (c.flipFree || 0) + free;
      c.flipPaid = (c.flipPaid || 0) + ev.flipN - free; c.flipTok = (c.flipTok || 0) + ev.flipCost;
    }
    if (ev.res.cols.some(col => col.merges.length)) c.colShots = (c.colShots || 0) + 1;
    // 光学現象（将来の図鑑・実績のための集計。成功した夜のぶんだけを rec に足す）
    c.ph = c.ph || { zoroRows: [0, 0, 0, 0], multi: 0, flotWhole: 0, liner: 0, prismSplit: 0, colMerge: 0, emberGrow: 0, gullShoo: 0, types: {} };
    c.ph.zoroRows[ev.res.zoro.length]++;
    if (ev.guided.length >= 2) c.ph.multi++;
    for (const sh of ev.guided) { c.ph.types[sh.type] = (c.ph.types[sh.type] || 0) + 1; if (sh.type === 'flot') c.ph.flotWhole++; if (sh.type === 'liner') c.ph.liner++; }
    for (const col of ev.res.cols) { c.ph.colMerge += col.merges.length; for (let r = 0; r < 3; r++) if (col.links[r].o > 0 && col.links[r].to.length > 1) c.ph.prismSplit++; }
    c.ph.emberGrow += ev.res.grow.length; c.ph.gullShoo += ev.res.shoo.length;
    void rec;
  }
  // 積み荷：光を放った直後（舟が進む前）に、3 つから 1 つ選んで置く（無料）。品ぞろえは挑戦と順番から決まる
  F.openCargo = function (G, count) {
    const S = G.S, keep = S.offers;
    LR.seedShop(S, 500 + (S.tryN || 0) * 40 + G.ext.cargoN);
    const offers = LR.rollOffers(S, 3).map(o => ({ t: o.t, sold: false }));
    S.offers = keep;
    G.pend = { cargo: count };
    G.shop = { mode: 'cargo', held: null, confirm: null, offers: offers, left: count, hist: [], redo: [] };
    G.phase = 'shop';
    return offers;
  };
  // 舟が進む（積み荷のあと）。返り値は演出用
  F.advance = function (G) {
    const S = G.S;
    const adv = LR.advance(S);
    G.pend = null;
    G.ext.cur.turns++; G.ext.cur.wrecks += adv.wrecks.length;
    adv.news = adv.spawns.length ? F.announce(G, adv.spawns) : [];
    adv.firstGull = false;
    if (adv.gulls.length && !(S.seen && S.seen.gull)) { S.seen = S.seen || { boat: 1 }; S.seen.gull = 1; adv.firstGull = true; }
    return adv;
  };
  // 照射と前進の演出が終わったあとの分岐
  F.afterAdvance = function (G, adv) {
    if (adv.failed) { G.phase = 'fail'; save(G, 'fail'); return 'fail'; }
    if (adv.over) { F.openDawn(G); return 'dawn'; }
    G.phase = 'ready';
    save(G, 'turn');
    return 'ready';
  };
  F.afterTurn = F.afterAdvance;
  F.openDawn = function (G) {
    G.phase = 'dawn';
    const bonus = LR.nightBonus(G.S);
    G.S.coins += bonus; G.dawnBonus = bonus;
    closeNightLog(G, bonus);
    save(G, 'dawn');
    return bonus;
  };
  // 夜を越えたときの記録（プレイテスト用）。rec（全体）にも足す
  function closeNightLog(G, bonus) {
    const S = G.S, c = G.ext.cur, a = G.ext.acc, rec = G.ext.rec, ph = c.ph || {};
    const def = LR.NIGHTS[S.night - 1];
    G.ext.hist.push({
      night: S.night, name: def.name, hard: S.hard, attempts: (S.tryN || 0) + 1, turns: c.turns, turnsFailed: a.failed.reduce((x, f) => x + f.turns, 0),
      guided: c.guided, boats: c.boats, wrecks: c.wrecks, wrecksFailed: a.failed.reduce((x, f) => x + f.wrecks, 0),
      coinsStart: a.coinsStart, coinsShips: c.coinsShips, dawn: bonus, coinsEnd: S.coins,
      shop: a.shop, build: a.build, bestShot: c.best, zoros: c.zoros, maxBoats: c.maxBoats, maxGuided: c.maxGuided,
      tokens: { spent: c.tokSpent, gained: c.tokGain, holds: c.holds, nudges: c.nudges, max: S.maxTokens }, src: S.src,
      failed: a.failed,   // やり直した挑戦（挑戦ごと。上の数字には入っていない）
      rot: rotOf(c),       // 鏡の回転と集光器（Phase 3F-2）
      strips: F.stripsOf(S),   // 夜明けの帯の並び（工房の前）
    });
    rec.shots += c.shots; rec.boats += c.boats; rec.guided += c.guided; rec.maxBoats = Math.max(rec.maxBoats, c.maxBoats); rec.bestShot = Math.max(rec.bestShot, c.best);
    rec.wrecks += c.wrecks; rec.retries += S.tryN || 0;
    rec.flips = (rec.flips || 0) + (c.flips || 0); rec.flipTurns = (rec.flipTurns || 0) + (c.flipTurns || 0); rec.flipFree = (rec.flipFree || 0) + (c.flipFree || 0);
    rec.flipPaid = (rec.flipPaid || 0) + (c.flipPaid || 0); rec.flipTok = (rec.flipTok || 0) + (c.flipTok || 0); rec.colShots = (rec.colShots || 0) + (c.colShots || 0);
    if (ph.zoroRows) { for (let k = 0; k < 4; k++) rec.zoroRows[k] += ph.zoroRows[k]; rec.multi += ph.multi; rec.flotWhole += ph.flotWhole; rec.liner += ph.liner; rec.prismSplit += ph.prismSplit; rec.colMerge += ph.colMerge; rec.emberGrow += ph.emberGrow; rec.gullShoo += ph.gullShoo; for (const k in ph.types) rec.shipTypes[k] = (rec.shipTypes[k] || 0) + ph.types[k]; }
    G.ext.acc = newAcc();
  }
  F.dawnNext = function (G) {
    if (G.S.night >= LR.NIGHTS.length) { G.phase = 'ending'; emit(G, 'clear'); return 'ending'; }
    F.openShop(G, 'advance');
    return 'shop';
  };

  // ---------- 失敗とやり直し ----------
  // 同じ夜でつまずくほど、差し入れが少しずつ増える（詰み防止）
  F.retryGift = G => LR.retryGift(G.S.tryN || 0);
  F.retry = function (G) {
    const old = G.S, tries = old.retries + 1, gift = F.retryGift(G), attempt = old.tryN || 0;
    G.ext.acc.failed.push(failedOf(G, attempt, gift));
    const S = G.S = JSON.parse(G.snap);
    S.retries = tries; S.tryN = attempt + 1; S.coins += gift;
    LR.seedShop(S, 100 + attempt); LR.rollOffers(S);
    F.resetReelState(G);
    F.openShop(G, 'retry');
    return gift;
  };

  // ---------- 工房 ----------
  // mode：'advance'（夜明け、次の夜へ）・'retry'（同じ夜をやり直す前）・'cargo'（積み荷）
  F.openShop = function (G, mode, loaded) {
    if (mode === 'advance' && !loaded) { LR.seedShop(G.S, 0); LR.rollOffers(G.S); }
    G.shop = { mode: mode, held: null, confirm: null, entry: null, rerolls: 0, hist: [], redo: [] };
    G.phase = 'shop';
    G.shop.entry = JSON.stringify(G.S);
    G.ext.acc.shop.shops++;
    save(G, 'shop');
  };
  F.offers = G => G.shop.mode === 'cargo' ? G.shop.offers : G.S.offers;
  // 工房の灯芯の上限：夜明けの工房は次の夜の上限、やり直しの工房はその夜の上限
  F.shopNight = G => G.S.night + (G.shop && G.shop.mode === 'advance' ? 1 : 0);
  F.wickCap = G => LR.wickCap(F.shopNight(G));
  // 置く値段：積み荷は無料。重ね強化は基本の値段×段階、新しく置くときは持っている数で上がる
  F.cellCost = (G, cell, t) => G.shop.mode === 'cargo' ? 0 : LR.placeCost(G.S, cell, t);
  F.offerPrice = (G, t) => G.shop.mode === 'cargo' ? 0 : LR.price(G.S, t);
  // この部品をいま払える置き方（新しく置く・重ねて強化）があるか
  F.affordable = function (G, t) {
    if (G.shop.mode === 'cargo') return true;
    const S = G.S;
    if (S.coins >= LR.price(S, t)) return true;
    if (!LR.MAXLV[t]) return false;
    for (const r of S.reels) for (const c of r.strip) if (c.t === t && c.lv < LR.MAXLV[t] && S.coins >= LR.upgradePrice(t, c.lv)) return true;
    return false;
  };

  // 工房を出る。返り値：'cargo-next'（積み荷がまだある）／'cargo-done'（積み荷が終わった。舟が進む）／'night'
  F.leaveShop = function (G) {
    const sh = G.shop;
    if (!sh || sh.busy) return { r: 'ignore' };
    if (sh.mode === 'cargo') {
      G.ext.cargoN++;
      if (--sh.left > 0) {
        G.pend = { cargo: sh.left };
        save(G, 'fired');
        F.openCargo(G, sh.left);
        return { r: 'cargo-next' };
      }
      G.shop = null; G.pend = { cargo: 0 }; F.resetReelState(G);
      G.phase = 'advance';
      save(G, 'fired');
      return { r: 'cargo-done' };
    }
    if (sh.mode === 'advance') { G.S.night++; G.S.tryN = 0; }
    return { r: 'night', news: F.beginNight(G) };
  };
  // 積み荷を組みこんだあと（0.5 秒おいてから工房を出る）
  F.cargoDone = function (G) {
    if (!G.shop || !G.shop.busy) return { r: 'ignore' };
    G.shop.busy = false;
    return F.leaveShop(G);
  };

  F.selectOffer = function (G, k) {
    const sh = G.shop, o = F.offers(G)[k];
    if (!o || o.sold) return 'ignore';
    if (!F.affordable(G, o.t)) return 'deny-coins';
    const sel = sh.held && sh.held.kind === 'offer' && sh.held.k === k;
    sh.held = sel ? null : { kind: 'offer', k: k }; sh.confirm = null;
    return sel ? 'off' : 'on';
  };
  F.selectTool = function (G, kind) {
    const sh = G.shop, on = sh.held && sh.held.kind === kind;
    sh.held = on ? null : (kind === 'swap' ? { kind: 'swap', a: null } : { kind: kind });
    sh.confirm = null;
    return on ? 'off' : 'on';
  };
  F.dropHeld = function (G) { if (G.shop) { G.shop.held = null; G.shop.confirm = null; } };

  // ---------- 無料の入れ替えと、その取り消し ----------
  F.canMove = G => !!(G.shop && F.RULES.tapToMove && G.shop.mode !== 'cargo');
  function clearHistory(sh) { if (sh) { sh.hist = []; sh.redo = []; } }
  F.clearHistory = G => clearHistory(G.shop);
  function pushMove(sh, a, b) { if (!F.RULES.moveHistory) return; sh.hist.push({ a: a, b: b }); sh.redo = []; }
  // 取り消し・やり直しも、入れ替えたあとの状態が上限を守るときだけ行う（入れ替えは対称なので、いつも守られる）
  F.undoMove = function (G) {
    const sh = G.shop;
    if (!sh || !sh.hist || !sh.hist.length) return { r: 'empty' };
    const m = sh.hist.pop();
    LR.swap(G.S, m.a.c, m.a.i, m.b.c, m.b.i);
    sh.redo.push(m); sh.held = null; sh.confirm = null;
    G.ext.acc.shop.moves = Math.max(0, G.ext.acc.shop.moves - 1);
    save(G, 'shop');
    return { r: 'undone', a: m.a, b: m.b };
  };
  F.redoMove = function (G) {
    const sh = G.shop;
    if (!sh || !sh.redo || !sh.redo.length) return { r: 'empty' };
    const m = sh.redo.pop();
    LR.swap(G.S, m.a.c, m.a.i, m.b.c, m.b.i);
    sh.hist.push(m); sh.held = null; sh.confirm = null;
    G.ext.acc.shop.moves++;
    save(G, 'shop');
    return { r: 'redone', a: m.a, b: m.b };
  };

  // 持っている部品・道具で、リールのコマを押したときの結果を、実際には変えずに調べる
  //   r：'upgrade'・'blank'・'replace'・'max'（強化の上限）・'cap'（そのリールに同じ部品が上限まである）・'coins'（足りない）・'move'・'cap-move' など
  F.cellPreview = function (G, c, i) {
    const sh = G.shop, held = sh && sh.held;
    if (!held) return null;
    const S = G.S, cell = S.reels[c].strip[i];
    if (held.kind === 'offer') {
      const t = F.offers(G)[held.k].t, res = LR.placeResult(cell, t);
      if (!res) return { r: 'max' };
      if (!LR.capOk(S, c, i, t)) return { r: 'cap', t: t, cap: LR.RULES.capPerReel };
      const cost = F.cellCost(G, cell, t);
      if (S.coins < cost) return { r: 'coins', cost: cost };
      if (res === 'upgrade') return { r: 'upgrade', from: cell.lv, to: cell.lv + 1, cost: cost };
      return { r: cell.t === 'blank' ? 'blank' : 'replace', t: t, old: cell.t, cost: cost };
    }
    if (held.kind === 'remove') return { r: LR.canRemove(S, c) ? 'remove' : 'min' };
    if (held.kind === 'swap') return { r: held.a && !LR.swapOk(S, held.a.c, held.a.i, c, i) ? 'cap-move' : 'swap' };
    if (held.kind === 'move') {
      if (held.a.c === c && held.a.i === i) return { r: 'picked' };
      return { r: LR.swapOk(S, held.a.c, held.a.i, c, i) ? 'move' : 'cap-move', t: capType(S, held.a, { c: c, i: i }) };
    }
    return null;
  };
  // 入れ替えが上限に当たるとき、どの部品が上限か
  function capType(S, a, b) {
    const ta = S.reels[a.c].strip[a.i].t, tb = S.reels[b.c].strip[b.i].t, cap = LR.RULES.capPerReel;
    if (!cap || a.c === b.c) return null;
    if (tb !== 'blank' && tb !== ta && LR.reelCount(S, a.c, tb) >= cap) return tb;
    if (ta !== 'blank' && ta !== tb && LR.reelCount(S, b.c, ta) >= cap) return ta;
    return null;
  }
  F.cellAction = function (G, c, i) {
    const sh = G.shop, held = sh.held, S = G.S;
    if (sh.busy) return { r: 'ignore' };
    if (!held) {
      if (!F.canMove(G)) return { r: 'need-select' };
      sh.held = { kind: 'move', a: { c: c, i: i } }; sh.confirm = null;
      return { r: 'pick' };
    }
    const cell = S.reels[c].strip[i];
    if (held.kind === 'move') {
      // 無料の入れ替え：部品も強化の段階も種火の数字も、そのまま場所だけが入れ替わる（同じ部品の上限は守る）
      if (held.a.c === c && held.a.i === i) { sh.held = null; return { r: 'move-cancel' }; }
      const a = held.a, b = { c: c, i: i };
      if (!LR.swapOk(S, a.c, a.i, b.c, b.i)) return { r: 'deny-cap', t: capType(S, a, b) };
      LR.swap(S, a.c, a.i, b.c, b.i);
      sh.held = null; pushMove(sh, a, b);
      shopRec(G).moves++;
      save(G, 'shop');
      return { r: 'moved', a: a, b: b };
    }
    if (held.kind === 'offer') {
      const o = F.offers(G)[held.k], free = sh.mode === 'cargo';
      const res = LR.placeResult(cell, o.t);
      if (!res) return { r: 'deny-max' };
      if (!LR.capOk(S, c, i, o.t)) return { r: 'deny-cap', t: o.t };
      const price = F.cellCost(G, cell, o.t);
      if (S.coins < price) return { r: 'deny-coins' };
      if (res === 'replace' && cell.t !== 'blank' && !(sh.confirm && sh.confirm.c === c && sh.confirm.i === i)) {
        sh.confirm = { c: c, i: i };
        return { r: 'confirm', old: cell.t };
      }
      S.coins -= price; LR.place(S, c, i, o.t); o.sold = true; sh.held = null; sh.confirm = null;
      clearHistory(sh);
      const sr = shopRec(G);
      if (free) { sr.cargo++; sh.busy = true; } else { if (res === 'upgrade') sr.upgrades++; else sr.buys++; sr.spent += price; save(G, 'shop'); }
      return { r: res === 'upgrade' ? 'upgraded' : 'placed', t: o.t, free: free, price: price };
    }
    if (held.kind === 'swap') {
      if (!held.a) { held.a = { c: c, i: i }; return { r: 'swap-first' }; }
      if (held.a.c === c && held.a.i === i) { held.a = null; return { r: 'swap-cancel' }; }
      if (!LR.swapOk(S, held.a.c, held.a.i, c, i)) return { r: 'deny-cap', t: capType(S, held.a, { c: c, i: i }) };
      const price = F.RULES.swapPrice;
      if (S.coins < price) return { r: 'deny-coins' };
      S.coins -= price; LR.swap(S, held.a.c, held.a.i, c, i);
      const a = held.a; held.a = null;
      pushMove(sh, a, { c: c, i: i });
      shopRec(G).moves++; shopRec(G).spent += price;
      save(G, 'shop');
      return { r: 'swapped', a: a };
    }
    if (held.kind === 'remove') {
      if (!LR.canRemove(S, c)) return { r: 'deny-min' };
      if (S.coins < LR.REMOVE_PRICE) return { r: 'deny-coins' };
      S.coins -= LR.REMOVE_PRICE; LR.remove(S, c, i); sh.held = null; F.resetReelState(G);
      clearHistory(sh);
      shopRec(G).removes++; shopRec(G).spent += LR.REMOVE_PRICE;
      save(G, 'shop');
      return { r: 'removed' };
    }
    return { r: 'ignore' };
  };
  F.buyWick = function (G) {
    const S = G.S;
    if (S.src >= F.wickCap(G)) return 'disabled';
    const wp = LR.wickPrice(S);
    if (S.coins < wp) return 'deny-coins';
    S.coins -= wp; S.src++; S.wickLv++;
    shopRec(G).wick++; shopRec(G).spent += wp;
    save(G, 'shop');
    return 'ok';
  };
  F.buyZen = function (G) {
    const S = G.S;
    if (S.maxTokens >= LR.MAX_TOKENS) return 'disabled';
    const zp = LR.zenPrice(S);
    if (S.coins < zp) return 'deny-coins';
    S.coins -= zp; S.maxTokens++; S.zenLv++;
    shopRec(G).zen++; shopRec(G).spent += zp;
    save(G, 'shop');
    return 'ok';
  };
  F.rerollPrice = G => LR.REROLL_PRICE + G.shop.rerolls;
  F.reroll = function (G) {
    const S = G.S, sh = G.shop, rp = F.rerollPrice(G);
    if (S.coins < rp) return 'deny-coins';
    S.coins -= rp; sh.rerolls++; LR.rollOffers(S); sh.held = null;
    shopRec(G).rerolls++; shopRec(G).spent += rp;
    save(G, 'shop');
    return 'ok';
  };
  // 工房に入った時点へ戻す（その工房での操作をすべて取り消す）
  F.resetShop = function (G) {
    const sh = G.shop;
    G.S = JSON.parse(sh.entry); sh.held = null; sh.confirm = null; sh.rerolls = 0; clearHistory(sh);
    G.ext.acc.shop = Object.assign(newShopRec(), { shops: G.ext.acc.shop.shops });
    F.resetReelState(G);
    save(G, 'shop');
  };

  // ---------- 保存の形式 v2（手番ごと） ----------
  //   mode：'turn'（手番のはじめ）・'aim'（回したあと。止まり方は決まっている）・'fired'（光を放ったあと。積み荷か前進が残る）
  //         'fail'（灯がすべて消えた）・'dawn'（夜明けの報酬を受け取った）・'shop'（工房）
  //   どの時点でも、乱数の状態は S.st にあり、結果は保存より前に確定している（再読み込みで引き直せない・二重に受け取れない）
  F.serialize = function (G, mode) {
    const d = { v: F.SAVE_V, mode: mode, S: G.S, snap: G.snap, ext: G.ext, pend: G.pend, dawnBonus: G.dawnBonus };
    if (mode === 'shop' && G.shop) d.shop = { mode: G.shop.mode, rerolls: G.shop.rerolls, entry: G.shop.entry };
    return JSON.stringify(d);
  };
  // 返り値：{ mode: 'night'|'aim'|'cargo'|'advance'|'fail'|'dawn'|'shop', news, migrated }
  F.restore = function (G, str) {
    const d = JSON.parse(str);
    if (!d.v || d.v < 2) return F.restoreV1(G, d);
    G.S = d.S; G.snap = d.snap; G.ext = Object.assign(F.newExt(), d.ext || {}); G.pend = d.pend || null; G.dawnBonus = d.dawnBonus || 0;
    G.shop = null; F.resetReelState(G);
    switch (d.mode) {
      case 'turn': G.phase = G.S.turn === 0 && !d.started ? 'intro' : 'ready'; return { mode: 'night', news: [] };
      case 'aim': G.phase = 'aim'; return { mode: 'aim', news: [] };
      case 'fired':
        if (G.pend && G.pend.cargo > 0) { F.openCargo(G, G.pend.cargo); return { mode: 'cargo', news: [] }; }
        G.phase = 'advance'; return { mode: 'advance', news: [] };
      case 'fail': G.phase = 'fail'; return { mode: 'fail', news: [] };
      case 'dawn': G.phase = 'dawn'; return { mode: 'dawn', news: [] };
      case 'shop': {
        const s = d.shop || { mode: 'advance', rerolls: 0 };
        G.shop = { mode: s.mode, held: null, confirm: null, entry: s.entry || JSON.stringify(G.S), rerolls: s.rerolls || 0, hist: [], redo: [] };
        G.phase = 'shop';
        return { mode: 'shop', news: [] };
      }
    }
    throw new Error('保存の形式が分からない：' + d.mode);
  };
  // 旧版（v0.1・v0.2 の 5 夜版、形式 v1）の保存を読む。部品・リール・貨幣はそのまま（取り上げない）
  //   夜のはじめの保存はその夜番号の 20 夜版の夜として、工房の保存はその工房から再開する
  F.migrateState = function (S) {
    if (S.seed == null) S.seed = S.rs | 0;
    S.st = S.st || { lane: 0, spin: 0, shop: 0, gull: 0 };
    if (S.guidedBoats == null) S.guidedBoats = S.guided || 0;
    if (S.removes == null) S.removes = 0;
    if (!S.offers) S.offers = [];
    S.night = Math.max(1, Math.min(S.night || 1, LR.NIGHTS.length));
    return S;
  };
  F.restoreV1 = function (G, d) {
    G.S = F.migrateState(JSON.parse(d.s));
    G.ext = F.newExt(); G.ext.migrated = { from: 1, night: G.S.night, mode: d.mode };
    if (d.mode === 'shop') {
      F.resetReelState(G);
      if (!G.S.offers.length) { LR.seedShop(G.S, 0); LR.rollOffers(G.S); }
      F.openShop(G, d.shopMode || 'advance', true);
      return { mode: 'shop', news: [], migrated: true };
    }
    return { mode: 'night', news: F.beginNight(G), migrated: true };
  };

  // ---------- 記録 ----------
  // 全 20 夜の記録の更新（難破が少ないほど、同じなら星明かりが多いほど良い）
  F.updateBest = function (best, S) {
    const k = S.hard ? 'h' : 'n', b = best[k];
    const better = !b || S.wrecks < b.wrecks || (S.wrecks === b.wrecks && S.stars > b.stars);
    const clears = (b && b.clears || 0) + 1;
    if (better) best[k] = { wrecks: S.wrecks, stars: S.stars, shot: S.bestShot, boats: S.guidedBoats, retries: S.retries, clears: clears };
    else b.clears = clears;
    return better;
  };
  F.rankKey = function (S) {
    return { '伝説の灯台守': 'legend', '名うての灯台守': 'renowned', '頼れる灯台守': 'trusted', '見習い灯台守': 'apprentice' }[LR.rank(S)] || 'apprentice';
  };
  // プレイテスト用の記録を書き出す（画面には出さない。設定の「検証ログを保存」と、検証用フックの LRB.exportLog から）
  //   format は 1 のまま（項目を足しただけ。古い記録との比較では、無い項目を 0・空として読む）。rev 2 で足したもの：
  //   nights[].failed（やり直した挑戦ごとの記録）、current（まだ越えていない夜の、ここまでの挑戦）
  //   rev 3（Phase 3F-2）：nights[].rot・failed[].rot（鏡の回転と集光器）、nights[].strips（夜明けの帯の並び）、totals.flips など、
  //   rules（ルールの設定：集光器の倍率・回転の値段）、strips（いまの帯の並び）
  F.exportLog = function (G) {
    const S = G.S;
    const out = { game: 'LUMEN REEL Beyond', format: 1, rev: 3, seed: S && S.seed, hard: S && S.hard, night: S && S.night, retries: S && S.retries, wrecks: S && S.wrecks,
      guided: S && S.guided, boats: S && S.guidedBoats, bestShot: S && S.bestShot, zoros: S && S.zoros, nights: G.ext.hist, totals: G.ext.rec, build: S ? buildOf(S) : null,
      strips: S ? F.stripsOf(S) : null, rules: { colMul: LR.RULES.colMul, rot: LR.RULES.rot || null } };
    const a = G.ext.acc;
    if (S && G.phase !== 'ending' && a && (a.failed.length || (G.ext.cur && G.ext.cur.shots))) out.current = { night: S.night, attempt: (S.tryN || 0) + 1, failed: a.failed, turns: G.ext.cur.turns, shots: G.ext.cur.shots, rot: rotOf(G.ext.cur) };
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.LRF = F;
})(typeof window !== 'undefined' ? window : globalThis);
