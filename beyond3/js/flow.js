// LUMEN REEL Beyond — 進行のルール
// 原版 game4/js/main.js のうち、画面に依存しない「ゲームの決まりごと」をそのまま取り出したもの。
//   ずらしの上限、固定の制約、照射後の分岐、やり直しと差し入れ、工房の各操作、夜の進行、保存の形式。
// ルール本体の sim.js（原版と同一ファイル）を呼ぶだけで、描画・音・入力には触れない。
// ブラウザでは window.LRF、node では module.exports として使う（回帰テストから直接呼ぶ）。
(function (root) {
  'use strict';
  const LR = root.LR || (typeof require !== 'undefined' ? require('./sim.js') : null);
  const F = {};

  // ---------- 工房の決まり ----------
  // Phase 1（原版と同じ）：入れ替えは道具を選んでから行い、1 回 1 貨。
  // Phase 2A（いまの既定）：持っている部品の入れ替えは無料。コマを押して選び、移す先を押すだけで入れ替わる。
  //   無料の入れ替えは、何度でも取り消し・やり直しができる（リールの中身を変える有料の操作で、履歴を区切る）。
  // 原版との回帰テスト（tools/regress.js）は F.RULES を PHASE1 にして走らせる。
  F.PHASE1 = { swapPrice: 1, tapToMove: false, moveHistory: false };
  F.PHASE2A = { swapPrice: 0, tapToMove: true, moveHistory: true };
  F.RULES = Object.assign({}, F.PHASE2A);
  F.setRules = function (r) { F.RULES = Object.assign({}, r); return F.RULES; };

  // G：進行の状態。S は sim.js の状態（保存されるのはこれ）。
  F.create = function (hooks) {
    return { S: null, snap: null, phase: 'idle', offs: [], holds: [], heldSpin: [], shop: null, dawnBonus: 0, hooks: hooks || {} };
  };
  function emit(G, name, a) { const h = G.hooks[name]; if (h) h(a); }

  F.resetReelState = function (G) {
    const n = G.S.reels.length;
    G.offs = new Array(n).fill(0); G.holds = new Array(n).fill(false); G.heldSpin = new Array(n).fill(false);
  };

  // ---------- 開始・夜のはじめ ----------
  F.newGame = function (G, seed, hard) {
    G.S = LR.newGame(seed, hard);
    return F.beginNight(G);
  };
  // 夜のはじめ。夜の頭の状態を snap に取っておき（やり直し用）、保存してから夜を始める。
  // 返り値：はじめて見た舟の種類（ひとこと説明を出す）
  F.beginNight = function (G) {
    G.snap = JSON.stringify(G.S); G.shop = null;
    emit(G, 'save', 'night');
    LR.startNight(G.S);
    F.resetReelState(G);
    G.phase = 'intro';
    return F.announce(G, G.S.ships);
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

  // ---------- 保存の形式（原版と同じ） ----------
  F.serialize = function (G, mode) {
    return JSON.stringify({ mode: mode, s: mode === 'night' ? G.snap : JSON.stringify(G.S), shopMode: G.shop ? G.shop.mode : null });
  };
  F.restore = function (G, str) {
    const d = JSON.parse(str);
    G.S = JSON.parse(d.s);
    if (d.mode === 'shop') { F.resetReelState(G); F.openShop(G, d.shopMode || 'advance', true); return { mode: 'shop', news: [] }; }
    return { mode: 'night', news: F.beginNight(G) };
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
  F.spin = function (G) {
    if (G.phase !== 'ready') return null;
    const S = G.S, holds = G.holds.slice(), old = S.reels.map(r => r.pos);
    LR.spin(S, holds);
    G.heldSpin = holds; G.holds = S.reels.map(() => false);
    G.phase = 'spin';
    return { holds: holds, old: old };
  };
  F.stopped = function (G) { if (G.phase === 'spin') G.phase = 'aim'; };

  // ---------- ずらす ----------
  F.usedTokens = G => G.offs.reduce((a, b) => a + Math.abs(b), 0);
  // ずらすと何コマ・何ゼンマイになるか（実際には動かさない）
  F.nudgeCheck = function (G, c, d) {
    const S = G.S;
    if (G.phase !== 'aim' || c >= S.reels.length) return 'ignore';
    const n = G.offs[c] + d, cost = F.usedTokens(G) - Math.abs(G.offs[c]) + Math.abs(n);
    if (Math.abs(n) > 3) return 'deny-limit';
    if (cost > S.tokens) return 'deny-tokens';
    return 'ok';
  };
  F.nudge = function (G, c, d) {
    const r = F.nudgeCheck(G, c, d);
    if (r === 'ok') G.offs[c] += d;
    return r;
  };
  // 光の見こみ（状態・乱数・種火・ゼンマイを一切変えない）
  F.preview = function (G) {
    const res = LR.compute(LR.windowOf(G.S, G.offs), G.S.src);
    const hit = LR.hitLanes(G.S, res.exits, false);
    return { res: res, hit: hit };
  };

  // ---------- 光を放つ・舟が進む ----------
  F.fire = function (G) {
    if (G.phase !== 'aim') return null;
    G.phase = 'fire';
    const offs = G.offs.slice();
    const ev = LR.fire(G.S, offs);
    G.offs = G.S.reels.map(() => 0); G.heldSpin = G.S.reels.map(() => false);
    return ev;
  };
  F.advance = function (G) {
    const S = G.S;
    const adv = LR.advance(S);
    adv.news = adv.spawns.length ? F.announce(G, adv.spawns) : [];
    adv.firstGull = false;
    if (adv.gulls.length && !(S.seen && S.seen.gull)) { S.seen = S.seen || { boat: 1 }; S.seen.gull = 1; adv.firstGull = true; }
    return adv;
  };
  // 照射と前進の演出が終わったあとの分岐（原版 doAdvance の最後と同じ順）
  F.afterAdvance = function (G, adv, ev) {
    if (adv.failed) { G.phase = 'fail'; return 'fail'; }
    if (ev.cargo > 0) { F.openCargo(G, ev.cargo, adv); return 'cargo'; }
    return F.afterTurn(G, adv);
  };
  F.afterTurn = function (G, adv) {
    if (adv.over) { F.openDawn(G); return 'dawn'; }
    G.phase = 'ready';
    return 'ready';
  };
  F.openDawn = function (G) {
    G.phase = 'dawn';
    const bonus = LR.nightBonus(G.S);
    G.S.coins += bonus; G.dawnBonus = bonus;
    return bonus;
  };
  F.dawnNext = function (G) {
    if (G.S.night >= LR.NIGHTS.length) { G.phase = 'ending'; emit(G, 'clear'); return 'ending'; }
    F.openShop(G, 'advance');
    return 'shop';
  };

  // ---------- 失敗とやり直し ----------
  // 同じ夜でつまずくほど、差し入れが少しずつ増える（詰み防止）
  F.retryGift = G => LR.RETRY_GIFT + 3 * (G.S.tryN || 0);
  F.retry = function (G) {
    const tries = G.S.retries + 1, gift = F.retryGift(G);
    const S = G.S = JSON.parse(G.snap);
    S.rs = (S.rs + 7919 * tries) | 0; S.retries = tries; S.tryN = (S.tryN || 0) + 1; S.coins += gift;
    LR.rollOffers(S); F.resetReelState(G);
    F.openShop(G, 'retry');
    return gift;
  };

  // ---------- 工房 ----------
  F.openShop = function (G, mode, loaded) {
    if (mode === 'advance' && !loaded) LR.rollOffers(G.S);
    G.shop = { mode: mode, held: null, confirm: null, entry: null, rerolls: 0, hist: [], redo: [] };
    G.phase = 'shop';
    emit(G, 'save', 'shop');
    G.shop.entry = JSON.stringify(G.S);
  };
  F.openCargo = function (G, count, adv) {
    const S = G.S, keep = S.offers;
    const offers = LR.rollOffers(S, 3).map(o => ({ t: o.t, sold: false }));
    S.offers = keep;
    G.shop = { mode: 'cargo', held: null, confirm: null, offers: offers, left: count, adv: adv, hist: [], redo: [] };
    G.phase = 'shop';
  };
  F.offers = G => G.shop.mode === 'cargo' ? G.shop.offers : G.S.offers;
  F.offerPrice = (G, t) => G.shop.mode === 'cargo' ? 0 : LR.PRICE[t];

  // 工房を出る。返り値：'cargo-next'（積み荷がまだある）／ afterTurn の結果（'ready'・'dawn'）／ 'night'
  F.leaveShop = function (G) {
    const sh = G.shop;
    if (!sh || sh.busy) return { r: 'ignore' };
    if (sh.mode === 'cargo') {
      if (--sh.left > 0) {
        const keep = G.S.offers;
        sh.offers = LR.rollOffers(G.S, 3).map(o => ({ t: o.t, sold: false }));
        G.S.offers = keep; sh.held = null;
        return { r: 'cargo-next' };
      }
      G.shop = null; F.resetReelState(G);
      return { r: F.afterTurn(G, sh.adv) };
    }
    if (sh.mode === 'advance') { G.S.night++; G.S.tryN = 0; }
    return { r: 'night', news: F.beginNight(G) };
  };
  // 積み荷を組みこんだあと（原版は 0.5 秒おいてから工房を出る）
  F.cargoDone = function (G) {
    if (!G.shop || !G.shop.busy) return { r: 'ignore' };
    G.shop.busy = false;
    return F.leaveShop(G);
  };

  F.selectOffer = function (G, k) {
    const sh = G.shop, o = F.offers(G)[k];
    if (!o || o.sold) return 'ignore';
    if (G.S.coins < F.offerPrice(G, o.t)) return 'deny-coins';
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
  // 夜の途中（積み荷）では、全体の組み替えはできない
  F.canMove = G => !!(G.shop && F.RULES.tapToMove && G.shop.mode !== 'cargo');
  function clearHistory(sh) { if (sh) { sh.hist = []; sh.redo = []; } }
  F.clearHistory = G => clearHistory(G.shop);
  function pushMove(sh, a, b) { if (!F.RULES.moveHistory) return; sh.hist.push({ a: a, b: b }); sh.redo = []; }
  F.undoMove = function (G) {
    const sh = G.shop;
    if (!sh || !sh.hist || !sh.hist.length) return { r: 'empty' };
    const m = sh.hist.pop();
    LR.swap(G.S, m.a.c, m.a.i, m.b.c, m.b.i);
    sh.redo.push(m); sh.held = null; sh.confirm = null;
    return { r: 'undone', a: m.a, b: m.b };
  };
  F.redoMove = function (G) {
    const sh = G.shop;
    if (!sh || !sh.redo || !sh.redo.length) return { r: 'empty' };
    const m = sh.redo.pop();
    LR.swap(G.S, m.a.c, m.a.i, m.b.c, m.b.i);
    sh.hist.push(m); sh.held = null; sh.confirm = null;
    return { r: 'redone', a: m.a, b: m.b };
  };

  // 持っている部品・道具で、リールのコマを押したときの結果を、実際には変えずに調べる
  F.cellPreview = function (G, c, i) {
    const sh = G.shop, held = sh && sh.held;
    if (!held) return null;
    const cell = G.S.reels[c].strip[i];
    if (held.kind === 'offer') {
      const t = F.offers(G)[held.k].t, res = LR.placeResult(cell, t);
      if (!res) return { r: 'max' };
      if (res === 'upgrade') return { r: 'upgrade', from: cell.lv, to: cell.lv + 1 };
      return { r: cell.t === 'blank' ? 'blank' : 'replace', t: t, old: cell.t };
    }
    if (held.kind === 'remove') return { r: LR.canRemove(G.S, c) ? 'remove' : 'min' };
    if (held.kind === 'swap') return { r: 'swap' };
    if (held.kind === 'move') return { r: held.a.c === c && held.a.i === i ? 'picked' : 'move' };
    return null;
  };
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
      // 無料の入れ替え：部品も強化の段階も種火の数字も、そのまま場所だけが入れ替わる
      if (held.a.c === c && held.a.i === i) { sh.held = null; return { r: 'move-cancel' }; }
      const a = held.a, b = { c: c, i: i };
      LR.swap(S, a.c, a.i, b.c, b.i);
      sh.held = null; pushMove(sh, a, b);
      return { r: 'moved', a: a, b: b };
    }
    if (held.kind === 'offer') {
      const o = F.offers(G)[held.k], free = sh.mode === 'cargo', price = free ? 0 : LR.PRICE[o.t];
      const res = LR.placeResult(cell, o.t);
      if (!res) return { r: 'deny-max' };
      if (res === 'replace' && cell.t !== 'blank' && !(sh.confirm && sh.confirm.c === c && sh.confirm.i === i)) {
        sh.confirm = { c: c, i: i };
        return { r: 'confirm', old: cell.t };
      }
      S.coins -= price; LR.place(S, c, i, o.t); o.sold = true; sh.held = null; sh.confirm = null;
      clearHistory(sh);
      if (free) sh.busy = true;
      return { r: res === 'upgrade' ? 'upgraded' : 'placed', t: o.t, free: free };
    }
    if (held.kind === 'swap') {
      if (!held.a) { held.a = { c: c, i: i }; return { r: 'swap-first' }; }
      if (held.a.c === c && held.a.i === i) { held.a = null; return { r: 'swap-cancel' }; }
      const price = F.RULES.swapPrice;
      if (S.coins < price) return { r: 'deny-coins' };
      S.coins -= price; LR.swap(S, held.a.c, held.a.i, c, i);
      const a = held.a; held.a = null;
      pushMove(sh, a, { c: c, i: i });
      return { r: 'swapped', a: a };
    }
    if (held.kind === 'remove') {
      if (!LR.canRemove(S, c)) return { r: 'deny-min' };
      if (S.coins < LR.REMOVE_PRICE) return { r: 'deny-coins' };
      S.coins -= LR.REMOVE_PRICE; LR.remove(S, c, i); sh.held = null; F.resetReelState(G);
      clearHistory(sh);
      return { r: 'removed' };
    }
    return { r: 'ignore' };
  };
  F.buyWick = function (G) {
    const S = G.S;
    if (S.src >= LR.MAX_SRC) return 'disabled';
    const wp = LR.wickPrice(S);
    if (S.coins < wp) return 'deny-coins';
    S.coins -= wp; S.src++; S.wickLv++;
    return 'ok';
  };
  F.buyZen = function (G) {
    const S = G.S;
    if (S.maxTokens >= LR.MAX_TOKENS) return 'disabled';
    const zp = LR.zenPrice(S);
    if (S.coins < zp) return 'deny-coins';
    S.coins -= zp; S.maxTokens++; S.zenLv++;
    return 'ok';
  };
  F.rerollPrice = G => LR.REROLL_PRICE + G.shop.rerolls;
  F.reroll = function (G) {
    const S = G.S, sh = G.shop, rp = F.rerollPrice(G);
    if (S.coins < rp) return 'deny-coins';
    S.coins -= rp; sh.rerolls++; LR.rollOffers(S); sh.held = null;
    return 'ok';
  };
  F.resetShop = function (G) {
    const sh = G.shop;
    G.S = JSON.parse(sh.entry); sh.held = null; sh.confirm = null; sh.rerolls = 0; clearHistory(sh);
    F.resetReelState(G);
  };

  // ---------- 記録 ----------
  // 記録の更新（難破が少ないほど、同じなら星明かりが多いほど良い）
  F.updateBest = function (best, S) {
    const k = S.hard ? 'h' : 'n', b = best[k];
    const better = !b || S.wrecks < b.wrecks || (S.wrecks === b.wrecks && S.stars > b.stars);
    if (better) best[k] = { wrecks: S.wrecks, stars: S.stars, shot: S.bestShot };
    return better;
  };
  // 称号のキー（sim.js の LR.rank が返す日本語の称号を、翻訳用のキーへ写すだけ）
  F.rankKey = function (S) {
    return { '伝説の灯台守': 'legend', '名うての灯台守': 'renowned', '頼れる灯台守': 'trusted', '見習い灯台守': 'apprentice' }[LR.rank(S)] || 'apprentice';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.LRF = F;
})(typeof window !== 'undefined' ? window : globalThis);
