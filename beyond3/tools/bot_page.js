// 通しプレイ用の自動操作（ページに読みこむ）。次に押すボタンのキーを返すだけで、
// 実際のタップ・クリックは tools/playthrough.py が画面の座標に対して行う。
// ルールの判定には sim.js（LR）の計算だけを使い、進行ルール（flow.js）は呼ばない。
(function () {
  'use strict';
  const LR = window.LR;
  const B = window.__bot = { shopKey: null, tried: {}, steps: 0, planTurn: null, plan: null, wickTry: 0, weak: false };
  const urgent = sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01;

  function value(S, offs) {
    const res = LR.compute(LR.windowOf(S, offs), S.src), hit = LR.hitLanes(S, res.exits, false);
    let v = hit.guided.length * 10 + res.zoro.length * 3;
    for (const sh of S.ships) if (urgent(sh) && hit.guided.indexOf(sh) < 0) v -= 30;
    for (const l of hit.lanes) for (const h of l.hits) v += h.take * 0.3;
    return v;
  }
  // ゼンマイの範囲で、良さそうなずらし方を探す（一本 ±2、または二本 ±1）
  B.bestOffs = function (G) {
    const S = G.S, n = S.reels.length;
    let best = value(S, new Array(n).fill(0)) + 2, bo = new Array(n).fill(0);
    for (let c = 0; c < n; c++) for (const o of [-2, -1, 1, 2]) {
      if (Math.abs(o) > S.tokens) continue;
      const offs = new Array(n).fill(0); offs[c] = o;
      const v = value(S, offs) - Math.abs(o) * 2.5;
      if (v > best) { best = v; bo = offs; }
    }
    if (S.tokens >= 2) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (const oa of [-1, 1]) for (const ob of [-1, 1]) {
      const offs = new Array(n).fill(0); offs[a] = oa; offs[b] = ob;
      const v = value(S, offs) - 5;
      if (v > best) { best = v; bo = offs; }
    }
    return bo;
  };
  // 部品の置き場所（素通しガラスか、同じ部品への重ね強化だけ）
  B.target = function (S, t) {
    const n = S.reels.length, cand = [];
    S.reels.forEach((r, c) => r.strip.forEach((cell, i) => {
      const res = LR.placeResult(cell, t);
      if (!res) return;
      let score;
      if (res === 'upgrade') score = 6; else if (cell.t === 'blank') score = 4; else return;
      if (t === 'flame' || t === 'ember') score += (n - c);
      if (t === 'lens') score += c * 1.2;
      if (t === 'prism') score += c === 1 ? 2 : 0;
      cand.push([score, c, i]);
    }));
    cand.sort((a, b) => b[0] - a[0]);
    return cand.length ? [cand[0][1], cand[0][2]] : null;
  };
  B.state = function () {
    const V = LRB.V, G = LRB.G;
    return { scene: V.scene, overlay: V.overlay ? V.overlay.kind : null, phase: G.phase, night: G.S ? G.S.night : 0, turn: G.S ? G.S.turn : 0,
      coins: G.S ? G.S.coins : 0, shop: G.shop ? G.shop.mode : null, tab: V.shopUI && V.shopUI.tab, lang: window.I18N.lang, card: !!V.card };
  };
  B.act = function () {
    const V = LRB.V, G = LRB.G, S = G.S;
    if (V.scene === 'title') return { btn: 'start' };
    if (V.overlay) {
      const k = V.overlay.kind;
      if (k === 'intro') return { btn: 'introTap' };
      if (k === 'dawn') return { btn: 'dawnGo' };
      if (k === 'fail') return { btn: 'failGo' };
      return { btn: 'close' };
    }
    if (V.scene === 'ending') return { done: true };
    if (V.scene === 'shop') return shopAct(G, V);
    if (V.scene !== 'play') return { wait: 100 };
    if (G.phase === 'ready') return { btn: 'main' };
    if (G.phase === 'aim') {
      if (V.reels.some(r => r.tw)) return { wait: 50 };
      const key = S.night + ':' + S.turn + ':' + S.retries;
      if (B.planTurn !== key) { B.planTurn = key; B.plan = B.weak ? new Array(S.reels.length).fill(0) : B.bestOffs(G); }
      for (let c = 0; c < B.plan.length; c++) {
        if (G.offs[c] < B.plan[c]) return { btn: 'up:' + c };
        if (G.offs[c] > B.plan[c]) return { btn: 'dn:' + c };
      }
      return { btn: 'main' };
    }
    return { wait: 80 };
  };
  function shopAct(G, V) {
    const S = G.S, sh = G.shop, cargo = sh.mode === 'cargo';
    const key = S.night + ':' + sh.mode + ':' + S.retries + ':' + (cargo ? sh.left + ':' + JSON.stringify(sh.offers) : '');
    if (B.shopKey !== key) { B.shopKey = key; B.tried = {}; B.steps = 0; B.wickTry = 0; }
    if (++B.steps > 60) return { btn: 'leave' };
    if (sh.busy) return { wait: 100 };
    if (B.weak) return { btn: 'leave' };
    const offers = cargo ? sh.offers : S.offers;
    const portrait = LRB.layout() && LRB.layout().mode === 'portrait';
    if (sh.held && sh.held.kind === 'offer') {
      const tgt = B.target(S, offers[sh.held.k].t);
      if (!tgt) { B.tried[sh.held.k] = 1; return { btn: 'offer:' + sh.held.k }; }
      return { btn: 'scell:' + tgt[0] + ':' + tgt[1] };
    }
    if (sh.held) return { key: 'Escape' };
    for (let k = 0; k < offers.length; k++) {
      const o = offers[k];
      if (o.sold || B.tried[k]) continue;
      if (S.coins < (cargo ? 0 : LR.PRICE[o.t])) continue;
      if (!B.target(S, o.t)) { B.tried[k] = 1; continue; }
      if (portrait && !cargo && V.shopUI.tab !== 'parts') return { btn: 'stab:parts' };
      return { btn: 'offer:' + k };
    }
    if (!cargo && S.src < 3 && S.coins >= LR.wickPrice(S) && B.wickTry < 3) {
      if (portrait && V.shopUI.tab !== 'tools') return { btn: 'stab:tools' };
      if (V.shopUI.pend !== 'wick') { B.wickTry++; return { btn: 'tool:wick' }; }
      return { btn: 'buy' };
    }
    return { btn: 'leave' };
  }
})();
