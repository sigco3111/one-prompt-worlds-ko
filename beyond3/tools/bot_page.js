// 通しプレイ用の自動操作（ページに読みこむ）。次に押すボタンのキーを返すだけで、
// 実際のタップ・クリックは tools/playthrough.py が画面の座標に対して行う。
// ルールの判定には sim.js（LR）の計算だけを使い、進行の状態は読むだけ（flow.js の関数は呼ばない）。
// Phase 3：全 20 夜を越えられるよう、工房では「見本の止まり方」で光の伸びを見積もって、
//   部品の購入・重ね強化・灯芯・ゼンマイ・無料の入れ替えを選ぶ（研究用の方策 mixed を簡単にしたもの）。
// Phase 3F-2：__bot.rot = true のときだけ、鏡の回転も使う（窓の鏡のコマを実際に押す）。
//   __bot.optics = true のときは、工房の見積もりに「1 個めは無料の回転」を入れ、鏡と集光器を少し好む。
//   どちらも既定は false（回転を使わない通しプレイは、段階 2 と同じ遊び方になる）。
(function () {
  'use strict';
  const LR = window.LR, F = window.LRF;
  const B = window.__bot = { shopKey: null, plan: null, step: 0, steps: 0, planTurn: null, offs: null, flips: null, weak: false, rot: false, optics: false, log: [], rotUsed: 0 };
  const urgent = sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01;
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---------- 夜：ずらし ----------
  function value(S, offs, flips) {
    const res = LR.compute(LR.windowOf(S, offs), S.src, flips | 0), hit = LR.hitLanes(S, res.exits, false);
    let v = hit.guided.length * 10 + res.zoro.length * 3 + hit.flotBoats * 2;
    for (const sh of S.ships) if (urgent(sh) && hit.guided.indexOf(sh) < 0) v -= sh.type === 'liner' ? 300 : 30;
    for (const l of hit.lanes) for (const h of l.hits) v += Math.min(h.take, 400) * 0.02 + (h.take > 0 ? 0.5 : 0);
    return v;
  }
  B.bestOffs = function (G) {
    const S = G.S, n = S.reels.length, tok = S.tokens;
    let best = value(S, new Array(n).fill(0)) + 1.5, bo = new Array(n).fill(0);
    for (let c = 0; c < n; c++) for (const o of [-3, -2, -1, 1, 2, 3]) {
      if (Math.abs(o) > tok) continue;
      const offs = new Array(n).fill(0); offs[c] = o;
      const v = value(S, offs) - Math.abs(o) * 1.6;
      if (v > best) { best = v; bo = offs; }
    }
    if (tok >= 2) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (const oa of [-2, -1, 1, 2]) for (const ob of [-2, -1, 1, 2]) {
      if (Math.abs(oa) + Math.abs(ob) > tok) continue;
      const offs = new Array(n).fill(0); offs[a] = oa; offs[b] = ob;
      const v = value(S, offs) - (Math.abs(oa) + Math.abs(ob)) * 1.6;
      if (v > best) { best = v; bo = offs; }
    }
    return bo;
  };

  // 鏡の回転（rot のときだけ）：ずらしを決めたあとの窓で、回すと良くなる鏡を 1〜2 個選ぶ。返り値は [列, 段] の並び
  B.bestFlips = function (G, offs) {
    const S = G.S;
    if (!B.rot || B.weak || !LR.RULES.rot) return [];
    const left = S.tokens - offs.reduce((a, b) => a + Math.abs(b), 0);
    const bits = LR.flippable(LR.windowOf(S, offs));
    if (!bits.length) return [];
    let best = value(S, offs, 0) + 0.5, pick = [];
    for (let a = 0; a < bits.length; a++) {
      if (LR.flipCost(1) <= left) { const v = value(S, offs, 1 << bits[a]) - LR.flipCost(1) * 1.6; if (v > best) { best = v; pick = [bits[a]]; } }
      if (LR.flipCost(2) <= left) for (let b = a + 1; b < bits.length; b++) { const v = value(S, offs, (1 << bits[a]) | (1 << bits[b])) - LR.flipCost(2) * 1.6; if (v > best + 0.5) { best = v; pick = [bits[a], bits[b]]; } }
    }
    return pick.map(b => [Math.floor(b / 3), b % 3]);
  };

  // ---------- 工房：見本の止まり方で、組み立ての強さを見積もる ----------
  function samples(S, k) {
    let seed = (S.night * 7919 + (S.retries | 0) * 31 + 17) | 0 || 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = [];
    for (let i = 0; i < k; i++) out.push(S.reels.map(() => Math.floor(rnd() * 1e6)));
    return out;
  }
  function target(S, night) {
    const def = LR.NIGHTS[Math.min(night, LR.NIGHTS.length) - 1], mul = S.hard ? LR.RULES.hardMul : 1;
    let mx = 1;
    for (const e of def.ships) mx = Math.max(mx, (e[1] === 'flot' ? e[2] * (e[3] || 4) * 0.6 : e[2]) * mul);
    return mx * 1.25;
  }
  function obj(S, smp, cap) {
    let tot = 0;
    const sc = ex => Math.min(ex[0], cap) + Math.min(ex[1], cap) + Math.min(ex[2], cap) + 0.1 * Math.min(ex[0] + ex[1] + ex[2], cap * 6) + 0.25 * Math.min(ex[0], ex[1], ex[2], cap);
    for (const p of smp) {
      const win = S.reels.map((r, c) => [0, 1, 2].map(row => r.strip[(p[c] + row) % r.strip.length]));
      let v = sc(LR.compute(win, S.src).exits);
      // optics：無料で 1 個回せるなら、回したほうが良い止まり方は、その値で数える
      if (B.optics && LR.RULES.rot && LR.flipCost(1) === 0) for (const b of LR.flippable(win)) v = Math.max(v, sc(LR.compute(win, S.src, 1 << b).exits));
      tot += v;
    }
    return tot / smp.length;
  }
  // 工房で行う操作の計画（写しの上で、得なものを一つずつ選ぶ）
  function planShop(G) {
    const S0 = G.S, sh = G.shop, cargo = sh.mode === 'cargo', night = F.shopNight(G);
    const S = clone(S0), smp = samples(S, 24), cap = target(S, night), plan = [];
    const offers = clone(F.offers(G));
    const cost = (cell, t) => cargo ? 0 : LR.placeCost(S, cell, t);
    let base = obj(S, smp, cap);
    // 無料の入れ替え（良くなる組み合わせを少しだけ探す）
    function swaps(times) {
      if (cargo) return;
      const cells = []; S.reels.forEach((r, c) => r.strip.forEach((x, i) => cells.push([c, i])));
      let seed = (S.night * 131 + plan.length * 7 + 3) | 0;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let it = 0; it < times; it++) {
        let best = null;
        for (let k = 0; k < 50; k++) {
          const a = cells[Math.floor(rnd() * cells.length)], b = cells[Math.floor(rnd() * cells.length)];
          if (a[0] === b[0] && a[1] === b[1]) continue;
          const A = S.reels[a[0]].strip[a[1]], Bc = S.reels[b[0]].strip[b[1]];
          if (A.t === Bc.t && A.lv === Bc.lv && (A.n || 0) === (Bc.n || 0)) continue;
          if (!LR.swapOk(S, a[0], a[1], b[0], b[1])) continue;
          LR.swap(S, a[0], a[1], b[0], b[1]);
          const v = obj(S, smp, cap);
          LR.swap(S, a[0], a[1], b[0], b[1]);
          if (v > base * 1.02 + 0.05 && (!best || v > best.v)) best = { v: v, a: a, b: b };
        }
        if (!best) break;
        LR.swap(S, best.a[0], best.a[1], best.b[0], best.b[1]); base = best.v;
        plan.push({ type: 'swap', a: best.a, b: best.b });
      }
    }
    swaps(3);
    for (let guard = 0; guard < 14; guard++) {
      const full = !S.reels.some(r => r.strip.some(x => x.t === 'blank'));
      let best = null;
      offers.forEach((o, k) => {
        if (o.sold) return;
        S.reels.forEach((r, c) => r.strip.forEach((cell, i) => {
          const kind = LR.placeResult(cell, o.t);
          if (!kind || !LR.capOk(S, c, i, o.t)) return;
          if (kind === 'replace' && cell.t !== 'blank' && !(full && cell.lv === 1 && cell.t !== o.t && !(cell.t === 'ember' && cell.n > 2))) return;
          const p = cost(cell, o.t);
          if (p > S.coins) return;
          const old = r.strip[i];
          r.strip[i] = kind === 'upgrade' ? Object.assign({}, old, { lv: old.lv + 1 }) : LR.cell(o.t);
          let g = obj(S, smp, cap) - base;
          r.strip[i] = old;
          if (B.optics && g > 0 && (o.t === 'up' || o.t === 'down' || o.t === 'col')) g *= 1.3;
          if (g <= 0.02 * Math.max(1, base) && !(cargo && g > 0)) return;
          const v = cargo ? g : g / Math.max(1, p);
          if (!best || v > best.v) best = { v: v, type: 'buy', k: k, c: c, i: i, t: o.t, p: p, kind: kind };
        }));
      });
      if (!cargo && S.src < F.wickCap(G) && LR.wickPrice(S) <= S.coins) {
        S.src++; const g = obj(S, smp, cap) - base; S.src--;
        const v = g / LR.wickPrice(S) * 1.2;
        if (g > 0 && (!best || v > best.v)) best = { v: v, type: 'wick' };
      }
      if (!cargo && S.maxTokens < LR.MAX_TOKENS && LR.zenPrice(S) + 2 <= S.coins && night >= 3) {
        const v = 0.04 * Math.max(1, base) / LR.zenPrice(S);
        if (!best || v > best.v) best = { v: v, type: 'zen' };
      }
      if (!best) break;
      if (best.type === 'wick') { S.coins -= LR.wickPrice(S); S.src++; S.wickLv++; plan.push({ type: 'wick', want: S.src }); }
      else if (best.type === 'zen') { S.coins -= LR.zenPrice(S); S.maxTokens++; S.zenLv++; plan.push({ type: 'zen', want: S.maxTokens }); }
      else {
        S.coins -= best.p; LR.place(S, best.c, best.i, best.t); offers[best.k].sold = true;
        plan.push(best);
        if (cargo) break;
      }
      base = obj(S, smp, cap);
    }
    swaps(2);
    return plan;
  }

  B.state = function () {
    const V = LRB.V, G = LRB.G;
    return { scene: V.scene, overlay: V.overlay ? V.overlay.kind : null, phase: G.phase, night: G.S ? G.S.night : 0, turn: G.S ? G.S.turn : 0,
      coins: G.S ? G.S.coins : 0, shop: G.shop ? G.shop.mode : null, tab: V.shopUI && V.shopUI.tab, lang: window.I18N.lang, card: !!V.card, endStage: V.endStage || null };
  };
  B.act = function () {
    const V = LRB.V, G = LRB.G, S = G.S;
    if (V.scene === 'title') return { btn: 'start' };
    if (V.overlay) {
      const k = V.overlay.kind;
      if (k === 'intro') return { btn: 'introTap' };
      if (k === 'chapter') return { btn: 'chapterTap' };
      if (k === 'dawn') return { btn: 'dawnGo' };
      if (k === 'fail') return { btn: 'failGo' };
      return { btn: 'close' };
    }
    if (V.scene === 'ending') return V.endStage === 'result' ? { btn: 'resNext' } : { done: true };
    if (V.scene === 'shop') return shopAct(G, V);
    if (V.scene !== 'play') return { wait: 100 };
    if (G.phase === 'ready') return { btn: 'main' };
    if (G.phase === 'aim') {
      if (V.reels.some(r => r.tw)) return { wait: 50 };
      const key = S.night + ':' + S.turn + ':' + S.retries;
      if (B.planTurn !== key) { B.planTurn = key; B.offs = B.weak ? new Array(S.reels.length).fill(0) : B.bestOffs(G); B.flips = B.bestFlips(G, B.offs); }
      for (let c = 0; c < B.offs.length; c++) {
        if (G.offs[c] < B.offs[c]) return { btn: 'up:' + c };
        if (G.offs[c] > B.offs[c]) return { btn: 'dn:' + c };
      }
      // 鏡の回転：まだ回していない鏡のコマを押す（押すのは画面のコマ。flow.js の関数は呼ばない）
      for (const [c, r] of B.flips || []) {
        const reel = S.reels[c], i = (((reel.pos + G.offs[c] + r) % reel.strip.length) + reel.strip.length) % reel.strip.length;
        if (!(G.flips || []).some(f => f.c === c && f.i === i)) { B.rotUsed++; return { btn: 'cell:' + c + ':' + r }; }
      }
      return { btn: 'main' };
    }
    return { wait: 80 };
  };
  function shopAct(G, V) {
    const S = G.S, sh = G.shop, cargo = sh.mode === 'cargo';
    const key = S.night + ':' + sh.mode + ':' + S.retries + ':' + (cargo ? sh.left + ':' + JSON.stringify(sh.offers) : '');
    if (B.shopKey !== key) { B.shopKey = key; B.plan = B.weak ? [] : planShop(G); B.step = 0; B.steps = 0; B.log.push({ night: S.night, mode: sh.mode, plan: B.plan.map(p => p.type + (p.t ? ':' + p.t : '')) }); }
    if (++B.steps > 90) return { btn: 'leave' };
    if (sh.busy) return { wait: 100 };
    const portrait = LRB.layout() && LRB.layout().mode === 'portrait';
    const cur = B.plan[B.step];
    if (!cur) { if (sh.held) return { key: 'Escape' }; return { btn: 'leave' }; }
    if (cur.type === 'swap') {
      const A = S.reels[cur.a[0]].strip[cur.a[1]];
      if (!sh.held) { cur.from = JSON.stringify(A); return { btn: 'scell:' + cur.a[0] + ':' + cur.a[1] }; }
      if (sh.held.kind === 'move') { B.step++; return { btn: 'scell:' + cur.b[0] + ':' + cur.b[1] }; }
      return { key: 'Escape' };
    }
    if (cur.type === 'buy') {
      const offers = F.offers(G), o = offers[cur.k];
      if (o.sold) { B.step++; return { wait: 30 }; }
      if (sh.held && sh.held.kind === 'offer' && sh.held.k === cur.k) return { btn: 'scell:' + cur.c + ':' + cur.i };
      if (sh.held) return { key: 'Escape' };
      if (portrait && !cargo && V.shopUI.tab !== 'parts') return { btn: 'stab:parts' };
      return { btn: 'offer:' + cur.k };
    }
    if (cur.type === 'wick' || cur.type === 'zen') {
      const have = cur.type === 'wick' ? S.src : S.maxTokens;
      if (have >= cur.want) { B.step++; return { wait: 30 }; }
      if (sh.held) return { key: 'Escape' };
      if (portrait && V.shopUI.tab !== 'tools') return { btn: 'stab:tools' };
      if (V.shopUI.pend !== cur.type) return { btn: 'tool:' + cur.type };
      return { btn: 'buy' };
    }
    B.step++;
    return { wait: 30 };
  }
})();
