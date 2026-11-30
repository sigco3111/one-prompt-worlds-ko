// LUMEN REEL — 進行・入力・画面
(function () {
  'use strict';
  const R = window.RD, C = R.C, W = R.W, H = R.H, LR = window.LR, SND = window.SND;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const STEP = 0.15;
  const SAVE_KEY = 'lumenreel.save', BEST_KEY = 'lumenreel.best';
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let S = null;
  const V = {
    scene: 'title', phase: 'idle', time: 0, scale: 1, mouse: { x: -1, y: -1 }, items: [], hover: null,
    reels: [], offs: [], holds: [], heldSpin: [], ships: [], pops: [], parts: [], timers: [], flashes: {},
    beam: null, prev: null, prevHit: null, will: {}, overlay: null, shop: null, banner: null,
    disp: { coins: 0, stars: 0 }, dawn: 0, shake: 0, lightning: 0, snap: null, msg: null, msgT: 0, hasSave: false, best: {},
  };

  // ---------- 汎用 ----------
  function after(sec, fn) { V.timers.push({ t: V.time + sec, fn: fn }); }
  function pop(x, y, str, col, size, dur) { V.pops.push({ x: x, y: y, str: str, col: col || C.light, size: size || 24, t0: V.time, dur: dur || 1.0 }); }
  function spark(x, y, n, col, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (sp || 120) * (0.3 + Math.random()); V.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t0: V.time, dur: 0.5 + Math.random() * 0.5, col: col || C.light, r: 2 + Math.random() * 2.5 }); }
  }
  function say(str, sec) { V.msg = str; V.msgT = V.time + (sec || 3.5); }
  function item(x, y, w, h, o) { const it = Object.assign({ x: x, y: y, w: w, h: h }, o); V.items.push(it); return it; }
  function isHover(it) { const m = V.mouse; return m.x >= it.x && m.x < it.x + it.w && m.y >= it.y && m.y < it.y + it.h; }
  function button(x, y, w, h, label, cb, o) {
    o = o || {};
    const it = item(x, y, w, h, { cb: o.disabled ? null : cb, info: o.info });
    const hv = isHover(it) && !o.disabled;
    R.rr(g, x, y, w, h, o.r || 10);
    const gr = g.createLinearGradient(0, y, 0, y + h);
    if (o.primary) { gr.addColorStop(0, hv ? '#ffe08a' : '#ffd166'); gr.addColorStop(1, hv ? '#f2a53a' : '#e0912a'); }
    else if (o.active) { gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#d99a36'); }
    else { gr.addColorStop(0, hv ? '#4a4470' : '#373258'); gr.addColorStop(1, hv ? '#35305a' : '#262240'); }
    g.globalAlpha = o.disabled ? 0.38 : 1;
    g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = o.primary || o.active ? '#fff3c4' : C.brass; g.stroke();
    const dark = o.primary || o.active;
    const sz = o.size || 18;
    if (label) R.text(g, label, x + w / 2, y + h / 2 + (o.sub ? -sz * 0.42 : 1), sz, dark ? '#3a2408' : C.cream, 'center', '800');
    if (o.sub) R.text(g, o.sub, x + w / 2, y + h / 2 + sz * 0.5 + 6, sz > 24 ? 15 : 13, dark ? '#5a3a10' : 'rgba(246,236,210,0.7)', 'center', '600');
    g.globalAlpha = 1;
    return hv;
  }
  function panel(x, y, w, h, a) {
    R.rr(g, x, y, w, h, 14); g.fillStyle = 'rgba(12,16,38,' + (a == null ? 0.9 : a) + ')'; g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(210,162,76,0.7)'; g.stroke();
  }

  // ---------- 保存 ----------
  function save(mode) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ mode: mode, s: mode === 'night' ? V.snap : JSON.stringify(S), shopMode: V.shop ? V.shop.mode : null })); V.hasSave = true; } catch (e) { /* 저장하지 못해도 플레이할 수 있다 */ }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ } V.hasSave = false; }
  function loadBest() { try { V.best = JSON.parse(localStorage.getItem(BEST_KEY)) || {}; V.hasSave = !!localStorage.getItem(SAVE_KEY); } catch (e) { V.best = {}; } }
  function saveBest() {
    const k = S.hard ? 'h' : 'n', b = V.best[k];
    const better = !b || S.wrecks < b.wrecks || (S.wrecks === b.wrecks && S.stars > b.stars);
    if (better) V.best[k] = { wrecks: S.wrecks, stars: S.stars, shot: S.bestShot };
    try { localStorage.setItem(BEST_KEY, JSON.stringify(V.best)); } catch (e) { /* noop */ }
    return better;
  }

  // ---------- 進行 ----------
  function syncReels() {
    V.reels = S.reels.map(r => ({ posf: r.pos, tw: null, bounce: -9 }));
    V.offs = S.reels.map(() => 0); V.holds = S.reels.map(() => false); V.heldSpin = S.reels.map(() => false);
  }
  function syncShips() {
    const old = {};
    for (const v of V.ships) old[v.id] = v;
    const next = V.ships.filter(v => v.state !== 'sail');
    for (const sh of S.ships) {
      const v = old[sh.id] || { id: sh.id, type: sh.type, lane: sh.lane, dist: sh.dist, shown: sh.need, shownParts: sh.parts ? sh.parts.slice() : null, glow: 0, alpha: 0, state: 'sail', born: V.time };
      v.need = sh.need; v.thr = sh.thr; v.max = sh.max; v.parts = sh.parts; v.target = sh.dist;
      v.danger = sh.dist - LR.SHIP[sh.type].speed <= 0.01;
      next.push(v);
    }
    V.ships = next;
  }
  function newGame(hard) {
    S = LR.newGame((Date.now() ^ (Math.random() * 1e9)) & 0x7fffffff, hard);
    V.disp.coins = 0; V.disp.stars = 0; V.ships = [];
    beginNight();
  }
  function beginNight() {
    V.snap = JSON.stringify(S); V.shop = null; save('night');
    LR.startNight(S);
    V.ships = []; V.pops = []; V.beam = null; V.prev = null; V.will = {}; V.dawn = 0; V.banner = null; V.msg = null;
    syncReels(); syncShips();
    V.scene = 'play'; V.phase = 'intro'; V.overlay = { kind: 'intro', t0: V.time };
    SND.setRoot([0, -2, 3, 5, -4][S.night - 1]);
    announce(S.ships);
  }
  function continueGame() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY));
      S = JSON.parse(d.s); V.disp.coins = S.coins; V.disp.stars = S.stars; V.ships = [];
      if (d.mode === 'shop') { syncReels(); openShop(d.shopMode || 'advance', true); }
      else beginNight();
    } catch (e) { newGame(false); }
  }

  // 初めて見る種類の舟が現れたら、ひとこと説明する
  function announce(ships) {
    S.seen = S.seen || { boat: 1 };
    for (const sh of ships) {
      if (S.seen[sh.type]) continue;
      S.seen[sh.type] = 1;
      say('【' + LR.SHIP[sh.type].name + '】' + LR.SHIP[sh.type].desc, 9);
    }
  }
  function tweenFn(p) { const a = 0.68, v = 1 / (a + (1 - a) / 2); return p < a ? v * p : v * a + v * (p - a) - v * (p - a) * (p - a) / (2 * (1 - a)); }

  function spin() {
    if (V.phase !== 'ready') return;
    const n = S.reels.length, holds = V.holds.slice();
    const old = S.reels.map(r => r.pos);
    LR.spin(S, holds);
    V.heldSpin = holds; V.holds = S.reels.map(() => false);
    V.phase = 'spin'; V.prev = null; V.will = {}; V.reach = null; V.msg = null;
    SND.spinStart();
    const free = []; for (let c = 0; c < n; c++) if (!holds[c]) free.push(c);
    // リーチ：最後の一本以外で、同じ部品が横に並んでいる
    let reach = false;
    const last = free[free.length - 1];
    if (free.length) {
      for (let r = 0; r < 3; r++) {
        const t0 = LR.cellAt(S.reels[last === 0 ? 1 : 0], r).t;
        if (t0 === 'blank') continue;
        let ok = true;
        for (let c = 0; c < n; c++) if (c !== last) { const cl = LR.cellAt(S.reels[c], r); if (cl.t !== t0 || cl.gull) ok = false; }
        if (ok) { reach = true; V.reachRows = (V.reachRows || []); }
      }
    }
    free.forEach((c, k) => {
      const len = S.reels[c].strip.length;
      let dur = 0.6 + 0.3 * k;
      if (reach && c === last) dur += 1.0;
      const travel = len * (2 + k) + mod(old[c] - S.reels[c].pos, len) + (reach && c === last ? len * 2 : 0);
      V.reels[c].posf = old[c];
      V.reels[c].tw = { from: old[c], to: old[c] - travel, t0: V.time, dur: dur, spin: true };
    });
    if (reach && free.length > 1) V.reachAt = V.time + 0.6 + 0.3 * (free.length - 2) + 0.05; else if (reach) V.reachAt = V.time + 0.1; else V.reachAt = null;
    if (!free.length) enterAim();
  }
  function hurry() {
    // 回転中にもう一度押したら、すぐに止める
    let k = 0;
    V.reels.forEach((vr, c) => {
      if (!vr.tw || !vr.tw.spin) return;
      const len = S.reels[c].strip.length, end = V.time + 0.08 * (++k);
      if (vr.tw.t0 + vr.tw.dur <= end) return;
      const cur = vr.posf, tgt = S.reels[c].pos;
      const to = cur - mod(cur - tgt, len) - len;
      vr.tw = { from: cur, to: to, t0: V.time, dur: end - V.time, spin: true, lin: true };
    });
    V.reachAt = null;
  }
  function onStop(c) {
    const vr = V.reels[c];
    vr.posf = S.reels[c].pos + V.offs[c]; vr.tw = null; vr.bounce = V.time;
    SND.stop(c);
    if (V.reels.every(x => !x.tw)) enterAim();
  }
  function recalc() {
    V.prev = LR.compute(LR.windowOf(S, V.offs), S.src);
    V.prevHit = LR.hitLanes(S, V.prev.exits, false);
    V.will = {}; for (const sh of V.prevHit.guided) V.will[sh.id] = true;
  }
  function enterAim() {
    V.phase = 'aim'; V.reach = null; recalc();
    if (S.ships.some(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01 && !V.will[sh.id])) SND.warn();
  }
  function usedTokens() { return V.offs.reduce((a, b) => a + Math.abs(b), 0); }
  function nudge(c, d) {
    if (V.phase !== 'aim' || c >= S.reels.length) return;
    const n = V.offs[c] + d, cost = usedTokens() - Math.abs(V.offs[c]) + Math.abs(n);
    if (Math.abs(n) > 3) { SND.deny(); return; }
    if (cost > S.tokens) { SND.deny(); say('태엽이 부족하다.'); return; }
    V.offs[c] = n;
    const vr = V.reels[c];
    vr.tw = { from: vr.posf, to: S.reels[c].pos + n, t0: V.time, dur: 0.11, lin: true };
    SND.nudge(); recalc();
  }
  function toggleHold(c) {
    if (V.phase !== 'ready' || c >= S.reels.length) return;
    if (V.holds[c]) { V.holds[c] = false; SND.hold(false); return; }
    const cnt = V.holds.filter(Boolean).length;
    if (cnt + 1 > S.tokens) { SND.deny(); say('태엽이 부족하다.'); return; }
    if (cnt + 1 >= S.reels.length) { SND.deny(); say('모든 릴을 고정할 수는 없다.'); return; }
    V.holds[c] = true; SND.hold(true);
  }

  function fire() {
    if (V.phase !== 'aim') return;
    if (V.reels.some(x => x.tw)) return;
    V.phase = 'fire';
    const offs = V.offs.slice();
    // 演出のため、育つ前の種火・飛び立つ前のカモメを覚えておく
    const ev = LR.fire(S, offs);
    const n = S.reels.length;
    V.offs = S.reels.map(() => 0); V.heldSpin = S.reels.map(() => false);
    V.reels.forEach((vr, c) => { vr.posf = S.reels[c].pos; });
    const win = LR.windowOf(S);
    for (const q of ev.res.grow) win[q.c][q.r]._lag = 1;
    for (const q of ev.res.shoo) win[q.c][q.r]._gull = true;
    V.prev = null; V.will = {};
    V.beam = { ev: ev, t0: V.time, n: n, sea: null }; V.holdDisp = true;
    for (let c = 0; c < n; c++) after((c + 1) * STEP, () => colArrive(ev, c, win));
    const tExit = (n + 1) * STEP;
    after(tExit, () => exitArrive(ev));
    const zd = ev.res.zoro.length ? 0.7 : 0;
    after(tExit + zd + 0.3, () => resolveHits(ev));
    after(tExit + zd + 0.3 + (ev.guided.length ? 1.0 : 0.6), () => doAdvance(ev));
  }
  function colArrive(ev, c, win) {
    const col = ev.res.cols[c];
    let mx = 0;
    for (let r = 0; r < 3; r++) {
      const lk = col.links[r], x = R.cx(c), y = R.cy(r);
      if (lk.p > 0 || lk.o > 0) { V.flashes[c + ':' + mod(S.reels[c].pos + r, S.reels[c].strip.length)] = V.time; }
      if (lk.op && lk.op !== 'x') pop(x, y - 34, lk.op, lk.op[0] === '×' ? '#aee8ff' : C.light, 22, 0.7);
      mx = Math.max(mx, lk.o);
      const cell = win[c][r];
      if (cell._lag) { delete cell._lag; pop(x, y - 54, '자랐다!', '#b8ffb0', 18, 1.1); spark(x, y, 10, '#b8ffb0'); SND.grow(); }
      if (cell._gull) { delete cell._gull; V.parts.push({ gull: true, x: x, y: y, vx: 160, vy: -260, t0: V.time, dur: 1.3 }); SND.gull(); pop(x, y - 54, '갈매기가 날아올랐다', '#fff', 16, 1.2); }
      else if (lk.op === 'x') pop(x, y - 34, '…', '#cdd6ee', 22, 0.7);
    }
    if (mx > 0) SND.beam(mx, c);
  }
  function exitArrive(ev) {
    const n = V.beam.n;
    if (ev.res.zoro.length) {
      V.banner = { str: '트리플!', sub: '빛이 ' + ev.res.zmul + '배', t0: V.time, dur: 1.5 };
      SND.zoro(); V.shake = 0.35;
      for (const r of ev.res.zoro) for (let c = 0; c < n; c++) { spark(R.cx(c), R.cy(r), 14, C.gold, 220); V.flashes[c + ':' + mod(S.reels[c].pos + r, S.reels[c].strip.length)] = V.time + 0.3; }
      after(0.7, () => { V.beam.sea = V.time; SND.shoot(ev.total); });
    } else { V.beam.sea = V.time; SND.shoot(ev.total); }
    V.beam.exit = V.time;
  }
  function vship(id) { return V.ships.find(v => v.id === id); }
  function shipPos(v) { return { x: v.type === 'liner' ? R.shipX(v.dist) - 60 : R.shipX(v.dist), y: R.cy(v.lane) }; }
  function resolveHits(ev) {
    V.holdDisp = false;
    let k = 0, any = false;
    ev.lanes.forEach((ln, l) => {
      for (const h of ln.hits) {
        const v = vship(h.id); if (!v) continue;
        const px = shipPos(v).x, py = R.cy(l);
        v.glow = 1;
        if (h.swallowed != null) { pop(px, py - 78, '안개에 삼켜졌다', '#cdd6ee', 17, 1.2); SND.swallow(); continue; }
        any = true;
        if (v.type === 'liner') v.tParts = v.tParts || v.shownParts.slice(), v.tParts[l] = h.after;
        else if (v.type !== 'fog') v.tShown = h.after;
        if (h.take > 0) pop(px + 44, py - 50, '-' + h.take, C.light, 24, 0.9);
      }
      if (ln.left > 0) { pop(1210, R.cy(l) - 30, '★+' + ln.left, '#fff3a8', 24, 1.2); }
    });
    if (any) SND.hit();
    if (ev.stars > 0) SND.star();
    for (const sh of ev.guided) {
      const v = vship(sh.id); if (!v) continue;
      const kk = k++;
      after(0.12 + kk * 0.1, () => {
        v.state = 'guided'; v.t0 = V.time; if (v.type === 'liner') v.tParts = [0, 0, 0]; else v.tShown = 0;
        const p = shipPos(v); spark(p.x, p.y - 10, 18, C.light, 180); SND.guided(kk);
        const coin = LR.SHIP[sh.type].coin;
        if (coin) pop(p.x, p.y - 84, '+' + coin + ' 화', '#ffd166', 20, 1.3);
        if (sh.type === 'cargo') pop(p.x, p.y - 108, '화물!', '#ffd18a', 18, 1.4);
      });
    }
    if (ev.tokens > 0) after(0.5, () => { pop(R.RX0 + 90, 596, '태엽 +' + ev.tokens, C.gold, 18, 1.4); });
    if (ev.guided.length >= 2) say(ev.guided.length + '척을 한 번에 이끌었다!');
  }
  function doAdvance(ev) {
    V.beam = null;
    const adv = LR.advance(S);
    for (const sh of adv.wrecks) {
      const v = vship(sh.id); if (!v) continue;
      v.state = 'wreck'; v.t0 = V.time + 0.4; v.target = 0;
    }
    if (adv.wrecks.length) after(0.4, () => { SND.wreck(); V.shake = 0.5; say(adv.linerLost ? '히카리마루가 암초에 얹히고 말았다……' : '배가 암초에 얹히고 말았다……'); });
    syncShips();
    for (const sh of adv.spawns) { const v = vship(sh.id); if (v) v.alpha = 0; }
    if (adv.spawns.length) { SND.spawn(); announce(adv.spawns); }
    if (adv.wound) after(0.3, () => pop(R.RX0 + 84 + (S.tokens - 1) * 30, R.Y0 + 3 * R.CELL + 112, '+1', C.gold, 18, 0.9));
    for (const q of adv.gulls) after(0.2, () => { pop(R.cx(q.c), R.cy(q.r) - 54, '갈매기가 내려앉았다', '#fff', 16, 1.6); SND.gull(); });
    if (adv.gulls.length && !(S.seen && S.seen.gull)) { S.seen = S.seen || { boat: 1 }; S.seen.gull = 1; say('【갈매기】 부품에 앉아 빛을 가린다. ' + LR.GULL_SHOO + ' 이상의 빛을 비추면 날아간다.', 9); }
    after(adv.wrecks.length ? 1.2 : 0.55, () => {
      if (adv.failed) return openFail(adv);
      if (ev.cargo > 0) return openCargo(ev.cargo, adv);
      afterTurn(adv);
    });
  }
  function afterTurn(adv) {
    if (adv.over) return openDawn();
    V.phase = 'ready';
  }
  function openDawn() {
    V.phase = 'dawn';
    const bonus = LR.nightBonus(S);
    S.coins += bonus;
    V.overlay = { kind: 'dawn', t0: V.time, bonus: bonus };
    SND.dawn();
  }
  function openFail(adv) {
    V.phase = 'fail'; V.overlay = { kind: 'fail', t0: V.time, liner: adv.linerLost }; SND.fail();
  }
  // 同じ夜でつまずくほど、差し入れが少しずつ増える（詰み防止）
  function retryGift() { return LR.RETRY_GIFT + 3 * (S.tryN || 0); }
  function retryNight() {
    const tries = S.retries + 1, gift = retryGift();
    S = JSON.parse(V.snap);
    S.rs = (S.rs + 7919 * tries) | 0; S.retries = tries; S.tryN = (S.tryN || 0) + 1; S.coins += gift;
    V.disp.coins = S.coins - gift; V.overlay = null; V.ships = [];
    LR.rollOffers(S); syncReels();
    openShop('retry');
  }

  // ---------- 工房 ----------
  function openShop(mode, loaded) {
    if (mode === 'advance' && !loaded) LR.rollOffers(S);
    V.shop = { mode: mode, held: null, confirm: null, entry: null, t0: V.time, rerolls: 0 };
    V.scene = 'shop'; V.overlay = null; V.phase = 'shop'; V.msg = null;
    save('shop');
    V.shop.entry = JSON.stringify(S);
  }
  function openCargo(count, adv) {
    const keep = S.offers;
    const offers = LR.rollOffers(S, 3).map(o => ({ t: o.t, sold: false }));
    S.offers = keep;
    V.shop = { mode: 'cargo', held: null, confirm: null, offers: offers, left: count, adv: adv, t0: V.time };
    V.scene = 'shop'; V.phase = 'shop';
  }
  function leaveShop() {
    const sh = V.shop;
    if (!sh || sh.busy) return;
    SND.click();
    if (sh.mode === 'cargo') {
      if (--sh.left > 0) { const keep = S.offers; sh.offers = LR.rollOffers(S, 3).map(o => ({ t: o.t, sold: false })); S.offers = keep; sh.held = null; sh.t0 = V.time; return; }
      V.scene = 'play'; V.shop = null; syncReels(); afterTurn(sh.adv); return;
    }
    if (sh.mode === 'advance') { S.night++; S.tryN = 0; }
    beginNight();
  }
  function shopOffers() { return V.shop.mode === 'cargo' ? V.shop.offers : S.offers; }
  function shopCellClick(c, i) {
    const sh = V.shop, held = sh.held;
    if (sh.busy) return;
    if (!held) { SND.click(); say('먼저 오른쪽의 부품이나 도구를 고르자.'); return; }
    const cell = S.reels[c].strip[i];
    if (held.kind === 'offer') {
      const o = shopOffers()[held.k], free = sh.mode === 'cargo', price = free ? 0 : LR.PRICE[o.t];
      const res = LR.placeResult(cell, o.t);
      if (!res) { SND.deny(); say('더 이상 강하게 할 수 없다.'); return; }
      if (res === 'replace' && cell.t !== 'blank' && !(sh.confirm && sh.confirm.c === c && sh.confirm.i === i)) {
        sh.confirm = { c: c, i: i }; SND.click(); say('한 번 더 누르면 지금 있는 「' + LR.COMP[cell.t].name + '」과(와) 교체한다.', 5); return;
      }
      S.coins -= price; LR.place(S, c, i, o.t); o.sold = true; sh.held = null; sh.confirm = null;
      SND.buy(); V.flashes['s' + c + ':' + i] = V.time;
      say(res === 'upgrade' ? '겹쳐서 강해졌다!' : LR.COMP[o.t].name + '을(를) 끼워 넣었다.');
      if (free) { sh.busy = true; after(0.5, () => { if (V.shop === sh) { sh.busy = false; leaveShop(); } }); }
    } else if (held.kind === 'swap') {
      if (!held.a) { held.a = { c: c, i: i }; SND.click(); return; }
      if (held.a.c === c && held.a.i === i) { held.a = null; return; }
      if (S.coins < LR.SWAP_PRICE) { SND.deny(); say('화폐가 부족하다.'); return; }
      S.coins -= LR.SWAP_PRICE; LR.swap(S, held.a.c, held.a.i, c, i);
      V.flashes['s' + c + ':' + i] = V.time; V.flashes['s' + held.a.c + ':' + held.a.i] = V.time;
      held.a = null; SND.buy();
    } else if (held.kind === 'remove') {
      if (!LR.canRemove(S, c)) { SND.deny(); say('이 릴은 더 이상 짧게 할 수 없다.'); return; }
      if (S.coins < LR.REMOVE_PRICE) { SND.deny(); say('화폐가 부족하다.'); return; }
      S.coins -= LR.REMOVE_PRICE; LR.remove(S, c, i); sh.held = null; SND.buy(); say('칸을 하나 뺐다. 릴이 짧아졌다.');
      syncReels();
    }
  }

  // ---------- 入力 ----------
  function primary() {
    SND.init();
    if (V.overlay) return overlayPrimary();
    if (V.scene === 'title') return;
    if (V.scene !== 'play') return;
    if (V.phase === 'ready') spin();
    else if (V.phase === 'spin') hurry();
    else if (V.phase === 'aim') fire();
  }
  function overlayPrimary() {
    const o = V.overlay; if (!o) return;
    if (V.time - o.t0 < 0.35) return;
    if (o.kind === 'intro') { V.overlay = null; V.phase = 'ready'; SND.click(); }
    else if (o.kind === 'dawn') {
      if (V.time - o.t0 < 1.2) return;
      SND.click();
      if (S.night >= LR.NIGHTS.length) openEnding(); else openShop('advance');
    }
    else if (o.kind === 'fail') { if (V.time - o.t0 > 1.0) { SND.click(); retryNight(); } }
    else if (o.kind === 'help' || o.kind === 'strips') { V.overlay = null; SND.click(); }
  }
  function openEnding() {
    V.overlay = null; V.scene = 'ending'; V.phase = 'ending'; V.endT0 = V.time; V.dawn = 1;
    V.newBest = saveBest(); clearSave();
  }
  function toTitle() {
    V.scene = 'title'; V.overlay = null; V.phase = 'idle'; V.dawn = 0; V.ships = [];
    S = LR.newGame(12345); LR.startNight(S); syncReels(); syncShips(); for (const v of V.ships) v.alpha = 1;
    loadBest();
  }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); primary(); return; }
    if (k === 'm') { SND.setMuted(!SND.muted); return; }
    if (k === 'escape') { if (V.overlay && (V.overlay.kind === 'help' || V.overlay.kind === 'strips')) V.overlay = null; else if (V.shop) { V.shop.held = null; V.shop.confirm = null; } return; }
    if (V.scene !== 'play' || V.overlay) return;
    const up = 'qwer'.indexOf(k), dn = 'asdf'.indexOf(k), hd = '1234'.indexOf(k);
    if (up >= 0) nudge(up, 1); else if (dn >= 0) nudge(dn, -1); else if (hd >= 0) toggleHold(hd);
  });
  function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener('mousemove', (e) => { V.mouse = toLogical(e); });
  cv.addEventListener('mouseleave', () => { V.mouse = { x: -1, y: -1 }; });
  function clickAt(p) {
    SND.init(); V.mouse = p;
    for (let i = V.items.length - 1; i >= 0; i--) {
      const it = V.items[i];
      if (it.cb && p.x >= it.x && p.x < it.x + it.w && p.y >= it.y && p.y < it.y + it.h) { it.cb(); return true; }
    }
    return false;
  }
  cv.addEventListener('mousedown', (e) => { if (e.button === 0) clickAt(toLogical(e)); });
  cv.addEventListener('contextmenu', (e) => { e.preventDefault(); if (V.shop) { V.shop.held = null; V.shop.confirm = null; } });
  cv.addEventListener('touchstart', (e) => { e.preventDefault(); const t = e.changedTouches[0]; clickAt(toLogical(t)); }, { passive: false });

  // ---------- 更新 ----------
  function update(dt) {
    V.time += dt;
    const t = V.time;
    // タイマー
    if (V.timers.length) {
      const due = V.timers.filter(x => x.t <= t).sort((a, b) => a.t - b.t);
      V.timers = V.timers.filter(x => x.t > t);
      for (const d of due) d.fn();
    }
    // リール
    V.reels.forEach((vr, c) => {
      const tw = vr.tw; if (!tw) return;
      const p = clamp((t - tw.t0) / tw.dur, 0, 1), before = Math.floor(vr.posf);
      vr.posf = tw.from + (tw.to - tw.from) * (tw.lin ? p : tweenFn(p));
      if (tw.spin && Math.floor(vr.posf) !== before && (!V.lastTick || t - V.lastTick > 0.05)) { SND.tick(); V.lastTick = t; }
      if (p >= 1) { if (tw.spin) onStop(c); else { vr.posf = tw.to; vr.tw = null; } }
    });
    if (V.reachAt && t >= V.reachAt && V.phase === 'spin') { V.reachAt = null; V.reach = t; SND.reach(); }
    // 船
    for (const v of V.ships) {
      v.alpha = Math.min(1, v.alpha + dt * 2.5);
      v.glow = Math.max(0, v.glow - dt * 1.4);
      if (v.target != null && v.state !== 'guided') v.dist += (v.target - v.dist) * Math.min(1, dt * 7);
      if (v.tShown != null) { v.shown += (v.tShown - v.shown) * Math.min(1, dt * 9); if (Math.abs(v.shown - v.tShown) < 0.05) { v.shown = v.tShown; v.tShown = null; } }
      if (v.tParts) for (let l = 0; l < 3; l++) v.shownParts[l] += (v.tParts[l] - v.shownParts[l]) * Math.min(1, dt * 9);
      if (v.state === 'guided') { const k = t - v.t0; if (k > 0.25) v.dist -= dt * (2 + k * 9) * (v.type === 'liner' ? 0.5 : 1); if (k > (v.type === 'liner' ? 2.6 : 1.3)) v.dead = true; }
      if (v.state === 'wreck' && t - v.t0 > 1.2) v.dead = true;
    }
    V.ships = V.ships.filter(v => !v.dead);
    V.pops = V.pops.filter(p => t - p.t0 < p.dur);
    V.parts = V.parts.filter(p => t - p.t0 < p.dur);
    V.shake = Math.max(0, V.shake - dt);
    V.lightning = Math.max(0, V.lightning - dt * 2.5);
    if (S && !V.holdDisp) {
      V.disp.coins += (S.coins - V.disp.coins) * Math.min(1, dt * 8); if (Math.abs(S.coins - V.disp.coins) < 0.5) V.disp.coins = S.coins;
      V.disp.stars += (S.stars - V.disp.stars) * Math.min(1, dt * 6); if (Math.abs(S.stars - V.disp.stars) < 0.5) V.disp.stars = S.stars;
    }
    if (S && V.scene === 'play' && S.night === 5 && V.dawn === 0 && Math.random() < dt * 0.09) { V.lightning = 1; SND.thunder(); }
    if (V.overlay && V.overlay.kind === 'dawn') V.dawn = clamp((t - V.overlay.t0) / 2.2, 0, 1);
    if (V.overlay && V.overlay.kind === 'intro' && t - V.overlay.t0 > 3.2) { V.overlay = null; V.phase = 'ready'; }
  }

  // ---------- 描画：プレイ画面 ----------
  function viewCell(cell) {
    if (cell._lag || cell._gull) return Object.assign({}, cell, { n: cell.n - (cell._lag || 0), gull: cell.gull || cell._gull });
    return cell;
  }
  function drawReels(interactive) {
    const t = V.time;
    S.reels.forEach((reel, c) => {
      const vr = V.reels[c], x = R.RX0 + c * R.RP, len = reel.strip.length;
      let posf = vr.posf;
      const bd = t - vr.bounce; if (bd < 0.5) posf += -0.09 * Math.exp(-9 * bd) * Math.cos(26 * bd);
      const base = Math.floor(posf), frac = posf - base, spinning = vr.tw && vr.tw.spin;
      g.save(); g.beginPath(); g.rect(x, R.Y0 - 40, R.CW, 3 * R.CELL + 80); g.clip();
      for (let k = -1; k <= 4; k++) {
        const idx = mod(base + k, len), cell = reel.strip[idx], y = R.Y0 + (k - frac) * R.CELL + 1;
        const f = V.flashes[c + ':' + idx], fl = f != null ? clamp(1 - (t - f) / 0.45, 0, 1) : 0;
        R.cell(g, viewCell(cell), x, y, R.CW, t, { flash: fl });
      }
      if (spinning) { g.fillStyle = 'rgba(16,26,54,0.3)'; g.fillRect(x, R.Y0 - 40, R.CW, 3 * R.CELL + 80); }
      g.fillStyle = 'rgba(6,10,26,0.74)'; g.fillRect(x, R.Y0 - 40, R.CW, 39); g.fillRect(x, R.Y0 + 3 * R.CELL + 1, R.CW, 40);
      g.restore();
      if (V.holds[c] || V.heldSpin[c]) {
        R.rr(g, x - 1, R.Y0 - 2, R.CW + 2, 3 * R.CELL + 2, 12); g.lineWidth = 4; g.strokeStyle = C.gold; g.stroke();
        R.text(g, '고정', x + R.CW / 2, R.Y0 + 14, 15, C.gold, 'center', '800', '#1a1230');
      }
      if (V.offs[c]) R.text(g, (V.offs[c] > 0 ? '▲' : '▼') + Math.abs(V.offs[c]), x + R.CW - 18, R.Y0 + 14, 15, C.gold, 'center', '800', '#1a1230');
      if (interactive && (V.phase === 'aim' || V.phase === 'ready') && !vr.tw) {
        for (let r = 0; r < 3; r++) {
          const cell = LR.cellAt(reel, r, V.offs[c]);
          item(x, R.Y0 + r * R.CELL, R.CW, R.CELL, { info: cellInfo(cell) });
        }
      }
    });
  }
  function cellInfo(cell) {
    if (cell.gull) return { title: '갈매기', desc: '이 부품에 앉아 빛을 가리고 있다. ' + LR.GULL_SHOO + ' 이상의 빛을 비추면 날아간다 (그 빛은 소모된다). 새벽이면 돌아간다.' };
    const d = LR.COMP[cell.t]; let extra = '';
    if (cell.t === 'flame') extra = '(현재 +' + cell.lv + ')';
    if (cell.t === 'ember') extra = '(현재 +' + cell.n + ')';
    if (cell.t === 'lens') extra = '(현재 ×' + (cell.lv + 1) + ')';
    return { title: d.name, desc: d.desc + extra };
  }
  function drawBeamPaths(res, upto, alpha, dashed) {
    const n = S.reels.length, ex = R.exitX(n);
    const q0 = clamp(upto, 0, 1);
    if (q0 > 0) for (let r = 0; r < 3; r++) R.beamLine(g, R.SRCX - 8, R.cy(r), R.lerp(R.SRCX - 8, R.cx(0), q0), R.cy(r), S.src, alpha, dashed);
    for (let c = 0; c < res.cols.length; c++) {
      const q = clamp(upto - (c + 1), 0, 1); if (q <= 0) break;
      for (let r = 0; r < 3; r++) {
        const lk = res.cols[c].links[r]; if (lk.o <= 0) continue;
        for (const to of lk.to) {
          const x1 = R.cx(c), y1 = R.cy(r), x2 = c < n - 1 ? R.cx(c + 1) : ex - 20, y2 = R.cy(to);
          R.beamLine(g, x1, y1, R.lerp(x1, x2, q), R.lerp(y1, y2, q), lk.o, alpha, dashed);
        }
      }
    }
  }
  function laneEndX(ln) {
    if (ln.left > 0 || !ln.hits.length) return 1300;
    const v = vship(ln.hits[ln.hits.length - 1].id);
    return v ? shipPos(v).x - 4 : 1300;
  }
  function drawBeams() {
    const n = S.reels.length, ex = R.exitX(n), t = V.time;
    if (V.phase === 'spin') {
      // 止まったリールまで、光の道すじを先に見せる
      let k = 0; while (k < n && !V.reels[k].tw) k++;
      if (k > 0) { const res = LR.compute(LR.windowOf(S).slice(0, k), S.src); drawBeamPaths(res, k + 1, 0.7, true); }
    } else if (V.phase === 'aim' && V.prev) {
      drawBeamPaths(V.prev, 99, 0.85, true);
      V.prevHit.lanes.forEach((ln, l) => { if (ln.power > 0) R.beamLine(g, ex + 22, R.cy(l), Math.min(1280, laneEndX(ln)), R.cy(l), ln.power, 0.5, true); });
    } else if (V.beam) {
      const b = V.beam, ev = b.ev, fade = 1;
      drawBeamPaths(ev.res, (t - b.t0) / STEP, fade, false);
      if (b.sea != null) {
        const q = clamp((t - b.sea) / 0.22, 0, 1);
        ev.lanes.forEach((ln, l) => { if (ln.power > 0) R.beamLine(g, ex + 22, R.cy(l), R.lerp(ex + 22, laneEndX(ln), q), R.cy(l), ln.power, 1, false); });
      }
    }
  }
  function drawExits() {
    const n = S.reels.length, ex = R.exitX(n);
    let vals = null, hot = false;
    if (V.phase === 'aim' && V.prev) vals = V.prev.exits;
    else if (V.beam && V.beam.exit != null) { vals = V.beam.sea != null ? V.beam.ev.res.exits : V.beam.ev.res.raw; hot = true; }
    for (let l = 0; l < 3; l++) {
      const y = R.cy(l), v = vals ? vals[l] : null;
      const pulse = hot ? 1 + 0.25 * clamp(1 - (V.time - (V.beam.sea || V.beam.exit)) / 0.3, 0, 1) : 1;
      g.fillStyle = '#0a1024'; g.beginPath(); g.arc(ex, y, 23 * pulse, 0, 7); g.fill();
      g.lineWidth = 3; g.strokeStyle = v ? C.gold : C.brassD; g.stroke();
      R.text(g, v == null ? '·' : String(v), ex, y + 1, (v != null && v >= 100 ? 17 : 22) * pulse, v ? (hot ? '#fff' : C.light) : 'rgba(255,255,255,0.35)', 'center', '800');
    }
    if (V.phase === 'aim' && V.prev && V.prev.zoro.length) R.text(g, '트리플 ×' + V.prev.zmul, ex + 64, R.Y0 - 16, 18, C.gold, 'center', '800', '#1a1230');
  }
  function drawShips(interactive) {
    const t = V.time;
    const list = V.ships.slice().sort((a, b) => (a.type === 'liner' ? -1 : 0) - (b.type === 'liner' ? -1 : 0) || a.lane - b.lane);
    for (const v of list) {
      g.save(); g.globalAlpha = v.alpha;
      let x = R.shipX(v.dist), y = R.cy(v.lane);
      if (v.state === 'guided') g.globalAlpha = v.alpha * clamp(1.6 - (t - v.t0) / (v.type === 'liner' ? 1.6 : 0.8), 0, 1);
      if (v.state === 'wreck') {
        const k = clamp((t - v.t0) / 0.8, 0, 1);
        if (t > v.t0) { g.translate(x, y + 20); g.rotate(-0.5 * k); g.translate(-x, -(y + 20) + k * 26); g.globalAlpha = 1 - k * 0.9; }
      }
      const vv = Object.assign({}, v, { will: V.will[v.id] && V.phase === 'aim', danger: v.danger && v.state === 'sail' && (V.phase === 'aim' || V.phase === 'ready' || V.phase === 'spin') });
      if (v.type === 'liner') R.liner(g, vv, x, t); else R.ship(g, vv, x, y, t);
      g.restore();
      if (interactive && v.state === 'sail') {
        const d = LR.SHIP[v.type];
        if (v.type === 'liner') item(x - 100, R.Y0, 300, 3 * R.CELL, { info: { title: d.name, desc: d.desc } });
        else item(x - 44, y - 70, 88, 110, { info: { title: d.name, desc: d.desc + (v.danger ? '【!】 이번 한 수로 이끌지 못하면 암초에 얹힌다.' : '') } });
      }
    }
  }
  function drawDeck() {
    const n = S.reels.length;
    for (let c = 0; c < n; c++) {
      const x = R.RX0 + c * R.RP;
      const aim = V.phase === 'aim', ready = V.phase === 'ready';
      button(x + 12, R.Y0 - 82, R.CW - 24, 30, '▲', () => nudge(c, 1), { disabled: !aim, size: 16, info: { title: '밀기', desc: '릴을 한 칸 위로 보낸다. 태엽을 하나 쓴다. 빛을 쏘기 전까지는 몇 번이든 되돌릴 수 있다. (키: ' + 'QWER'[c] + ')' } });
      button(x + 12, R.Y0 + 3 * R.CELL + 50, R.CW - 24, 30, '▼', () => nudge(c, -1), { disabled: !aim, size: 16, info: { title: '밀기', desc: '릴을 한 칸 아래로 보낸다. 태엽을 하나 쓴다. (키: ' + 'ASDF'[c] + ')' } });
      button(x + 12, R.Y0 + 3 * R.CELL + 86, R.CW - 24, 30, V.holds[c] ? '고정 중' : '고정', () => toggleHold(c), { disabled: !ready, active: V.holds[c], size: 15, info: { title: '고정', desc: '다음에 돌릴 때 이 릴만 돌리지 않고 남긴다. 태엽을 하나 쓴다. (키: ' + (c + 1) + ')' } });
    }
    // ゼンマイ
    const used = V.phase === 'aim' ? usedTokens() : V.phase === 'ready' ? V.holds.filter(Boolean).length : 0;
    const tx = R.RX0, ty = R.Y0 + 3 * R.CELL + 134;
    R.text(g, '태엽', tx, ty, 15, C.cream, 'left', '700');
    for (let i = 0; i < S.maxTokens; i++) {
      const on = i < S.tokens, spent = on && i >= S.tokens - used;
      g.globalAlpha = spent ? 0.45 + 0.25 * Math.sin(V.time * 8) : 1;
      R.spring(g, tx + 84 + i * 30, ty, 11, on); g.globalAlpha = 1;
      if (i === S.tokens && S.wind) R.spring(g, tx + 84 + i * 30, ty, 11, true, 0.5);
    }
    item(tx, ty - 14, 84 + S.maxTokens * 30, 28, { info: { title: '태엽', desc: '릴을 밀거나 고정하는 힘. 한 수마다 절반씩 되감기고, 밤이 시작될 때 전부 다시 감긴다. 그 밖에도 더 감기는 때가 있다.' } });
    button(R.winRight(n) - 96, ty - 15, 100, 30, '릴 표', () => { V.overlay = { kind: 'strips', t0: V.time }; SND.click(); }, { size: 14, info: { title: '릴 표', desc: '각 릴에 무엇이 어떤 순서로 늘어서 있는지 본다.' } });
  }
  function drawPops() {
    const t = V.time;
    for (const p of V.parts) {
      const k = (t - p.t0) / p.dur, x = p.x + p.vx * (t - p.t0), y = p.y + p.vy * (t - p.t0) + (p.gull ? 0 : 120 * (t - p.t0) * (t - p.t0));
      g.globalAlpha = 1 - k;
      if (p.gull) { g.save(); g.translate(x, y); R.gull(g, 80, t * 6); g.restore(); }
      else { g.fillStyle = p.col; g.beginPath(); g.arc(x, y, p.r * (1 - k * 0.5), 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const p of V.pops) {
      const k = (t - p.t0) / p.dur, sc = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15) * 0.5);
      g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      R.text(g, p.str, p.x, p.y - k * 26, p.size * sc, p.col, 'center', '800', 'rgba(8,12,30,0.85)');
    }
    g.globalAlpha = 1;
  }
  function drawHUD() {
    const def = LR.NIGHTS[S.night - 1];
    const gr = g.createLinearGradient(0, 0, 0, 60); gr.addColorStop(0, 'rgba(6,9,24,0.75)'); gr.addColorStop(1, 'rgba(6,9,24,0)');
    g.fillStyle = gr; g.fillRect(480, 0, 800, 60);
    R.text(g, ['첫째','둘째','셋째','넷째','다섯째'][S.night - 1] + ' 밤　' + def.name + (S.hard ? ' (거친 바다)' : ''), 520, 28, 22, C.cream, 'left', '800');
    const left = S.sched.length + S.ships.length;
    R.text(g, '남은 배 ' + left + '척', 800, 29, 17, 'rgba(246,236,210,0.8)', 'left', '700');
    for (let i = 0; i < 3; i++) R.heart(g, 930 + i * 28, 28, 22, i < S.hearts);
    item(912, 10, 92, 36, { info: { title: '등대에 대한 신뢰', desc: '배가 암초에 얹히면 하나 줄어든다. 셋을 잃으면 그 밤은 다시 시작. 밤마다 원래대로 돌아온다.' } });
    R.coin(g, 1040, 28, 11); R.text(g, String(Math.round(V.disp.coins)), 1058, 29, 20, '#ffd166', 'left', '800');
    item(1024, 10, 76, 36, { info: { title: '화폐', desc: '배를 이끌면 받는다. 새벽의 공방에서 부품과 바꿀 수 있다.' } });
    R.star(g, 1122, 28, 12); R.text(g, String(Math.round(V.disp.stars)), 1140, 29, 20, '#fff3a8', 'left', '800');
    item(1106, 10, 84, 36, { info: { title: '별빛', desc: '어느 배에도 닿지 않고 먼바다로 빠져나간 빛. 하늘로 올라 기록으로 남는다.' } });
    button(1196, 12, 34, 32, SND.muted ? '×' : '♪', () => SND.setMuted(!SND.muted), { size: 16, info: { title: '소리', desc: '소리를 켜기/끄기. (키: M)' } });
    button(1236, 12, 34, 32, '?', () => { V.overlay = { kind: 'help', t0: V.time }; }, { size: 16 });
  }
  function hintText() {
    const n = S.night, t = S.turn;
    if (V.phase === 'ready') {
      if (n === 1 && t === 0) return ['등대지기의 마음가짐', '스페이스 키(또는 오른쪽 아래 버튼)로 등실의 릴을 돌리자. 멈춘 부품의 배열이 그대로 빛의 길이 된다.'];
      if (n === 1 && t === 3) return ['등대지기의 마음가짐', '돌리기 전에 「고정」을 누르면 그 릴은 돌지 않고 남는다. 좋은 배열을 남겨 두고 싶을 때. 태엽을 하나 쓴다.'];
      if (S.ships.some(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01)) return ['위험해!', '붉은 고리의 배는 다음 빛으로 이끌지 못하면 암초에 얹히고 만다.'];
      return ['먼바다 상황', '남은 배 ' + (S.sched.length + S.ships.length) + '척. 릴을 돌리자.'];
    }
    if (V.phase === 'spin') return ['……', '릴이 돌아가고 있다.'];
    if (V.phase === 'aim') {
      if (n === 1 && t === 0) return ['등대지기의 마음가짐', '점선이 빛의 길. 오른쪽의 둥근 숫자가 각 바닷길에 닿는 빛의 양이다. 스페이스를 한 번 더 눌러 빛을 쏘자.'];
      if (n === 1 && t === 1) return ['등대지기의 마음가짐', '릴 위아래의 ▲▼로 한 칸씩 밀 수 있다. 태엽을 하나 쓰지만 빛을 쏘기 전이면 되돌릴 수 있다. 해 보자.'];
      const miss = S.ships.filter(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01 && !V.will[sh.id]);
      if (miss.length) return ['위험해!', '붉은 고리의 배에 빛이 모자란다. ▲▼로 릴을 밀 수 있는지 살펴보자.'];
      const w = Object.keys(V.will).length;
      return ['빛의 전망', (w ? w + '척을 이끌 수 있을 것 같다. ' : '') + '스페이스로 빛을 쏜다. ▲▼로 밀 수도 있다.'];
    }
    return null;
  }
  function drawBottom() {
    // 案内
    const hv = V.hover && V.hover.info;
    let title, desc;
    if (hv) { title = hv.title; desc = hv.desc; }
    else if (V.msg && V.time < V.msgT) { title = ''; desc = V.msg; }
    else { const h = hintText(); if (h) { title = h[0]; desc = h[1]; } }
    panel(516, 592, 470, 112, 0.82);
    if (desc) {
      if (title) R.text(g, title, 536, 616, 17, C.gold, 'left', '800');
      R.para(g, desc, 536, title ? 644 : 628, 432, 16, C.cream, 24);
    }
    // 主ボタン
    const lab = { ready: '돌리기', spin: '멈추기', aim: '빛 쏘기' }[V.phase];
    button(1004, 596, 256, 104, lab || '……', primary, { primary: true, disabled: !lab, size: 32, sub: lab ? '스페이스 키' : null, r: 16 });
  }
  function drawBanner() {
    const b = V.banner; if (!b) return;
    const k = (V.time - b.t0) / b.dur; if (k >= 1) { V.banner = null; return; }
    const sc = k < 0.12 ? 0.5 + k / 0.12 * 0.6 : 1.1 - Math.min(0.1, (k - 0.12));
    g.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    R.text(g, b.str, 760, 300, 76 * sc, C.gold, 'center', '900', '#3a1a08');
    R.text(g, b.sub, 760, 366, 30 * sc, '#fff', 'center', '800', '#3a1a08');
    g.globalAlpha = 1;
  }
  function drawWorld(interactive) {
    const t = V.time, n = S.reels.length;
    g.save();
    if (V.shake > 0) g.translate((Math.random() - 0.5) * V.shake * 16, (Math.random() - 0.5) * V.shake * 16);
    R.background(g, S.night, t, V.dawn);
    R.reef(g, t);
    drawShips(interactive);
    R.weather(g, S.night, t, V.dawn);
    R.lighthouse(g, n, t);
    drawReels(interactive);
    drawBeams();
    drawExits();
    if (V.reach && V.phase === 'spin') R.text(g, '리치!', R.exitX(n) + 64, R.Y0 - 16, 22 + 3 * Math.sin(t * 20), C.gold, 'center', '900', '#3a1a08');
    g.restore();
    if (V.lightning > 0) { g.fillStyle = 'rgba(220,230,255,' + V.lightning * 0.35 + ')'; g.fillRect(0, 0, W, H); }
  }
  function drawPlay() {
    drawWorld(true);
    drawDeck();
    drawPops();
    drawHUD(); drawBottom(); drawBanner();
    if (V.overlay) drawOverlay();
  }

  // ---------- 描画：重ねる画面 ----------
  function dim(a) { g.fillStyle = 'rgba(4,6,18,' + a + ')'; g.fillRect(0, 0, W, H); }
  function stripView(x0, y0, size, onCell, hl) {
    const t = V.time, pitch = size + 4, colW = size + 34;
    S.reels.forEach((reel, c) => {
      const x = x0 + c * colW;
      R.text(g, '릴' + (c + 1), x + size / 2, y0 - 20, 15, C.cream, 'center', '700');
      reel.strip.forEach((cell, i) => {
        const y = y0 + i * pitch;
        const f = V.flashes['s' + c + ':' + i], fl = f != null ? clamp(1 - (t - f) / 0.6, 0, 1) : 0;
        const it = item(x, y, size, size, { cb: onCell ? () => onCell(c, i) : null, info: cellInfo(cell), ref: { c: c, i: i } });
        const hot = onCell && isHover(it);
        R.cell(g, cell, x, y, size, t, { flash: fl, hl: hl && hl(c, i) ? C.gold : hot ? '#fff' : null });
        if (hl && hl(c, i)) { R.rr(g, x, y, size, size, 9); g.lineWidth = 3; g.strokeStyle = C.gold; g.stroke(); }
      });
    });
  }
  function drawOverlay() {
    const o = V.overlay, t = V.time, k = clamp((t - o.t0) / 0.4, 0, 1);
    V.items.length = 0;
    if (o.kind === 'intro') {
      const def = LR.NIGHTS[S.night - 1];
      dim(0.45 * k);
      g.globalAlpha = k;
      R.text(g, ['첫째','둘째','셋째','넷째','다섯째'][S.night - 1] + ' 밤', 860, 250, 34, C.gold, 'center', '800', '#0a1024');
      R.text(g, def.name, 860, 322, 78, C.cream, 'center', '900', '#0a1024');
      R.text(g, def.sub, 860, 400, 24, '#fff', 'center', '600', '#0a1024');
      g.globalAlpha = 1;
      item(0, 0, W, H, { cb: overlayPrimary });
    } else if (o.kind === 'dawn') {
      dim(0.25 * k);
      if (t - o.t0 > 0.8) {
        const a = clamp((t - o.t0 - 0.8) / 0.5, 0, 1); g.globalAlpha = a;
        panel(650, 210, 460, 300);
        const last = S.night >= LR.NIGHTS.length;
        R.text(g, last ? '폭풍이 지나가고 날이 밝는다' : '날이 밝았다', 880, 262, 34, C.gold, 'center', '900');
        R.text(g, '이끈 배　' + S.guided + '척 (누계)', 880, 318, 19, C.cream, 'center', '600');
        R.text(g, '난파　' + S.wrecks + '척 (누계)', 880, 350, 19, C.cream, 'center', '600');
        if (!last) { R.coin(g, 800, 392, 11); R.text(g, '항구의 사례　+' + o.bonus, 820, 393, 19, '#ffd166', 'left', '700'); }
        button(760, 430, 240, 58, last ? '아침을 맞는다' : '공방으로', overlayPrimary, { primary: true, size: 24 });
        g.globalAlpha = 1;
      }
    } else if (o.kind === 'fail') {
      dim(0.6 * k);
      panel(630, 200, 500, 320);
      R.text(g, o.liner ? '히카리마루를 이끌지 못했다' : '등대에 대한 신뢰가 바닥났다', 880, 256, 30, C.warn, 'center', '900');
      R.para(g, '하지만 바다는 다시 거칠어지기 전의 모습으로 돌아간다. 항구 사람들이 위문품(화폐 +' + retryGift() + ')을 가져다주었다. 공방에서 등실을 다시 짜서 같은 밤에 한 번 더 도전하자.', 670, 310, 420, 17, C.cream, 27);
      button(740, 436, 280, 60, '공방에서 다시 준비', overlayPrimary, { primary: true, size: 22 });
    } else if (o.kind === 'strips') {
      dim(0.72);
      panel(300, 60, 680, 610);
      R.text(g, '릴 표', 640, 96, 26, C.gold, 'center', '900');
      R.text(g, '금색 테두리가 지금 등실에 보이는 세 칸', 640, 128, 15, C.cream, 'center', '500');
      const n = S.reels.length, size = 50, x0 = 640 - (n * (size + 34) - 34) / 2;
      stripView(x0, 170, size, null, (c, i) => { const len = S.reels[c].strip.length; const d = mod(i - S.reels[c].pos - V.offs[c], len); return d < 3; });
      button(560, 618, 160, 40, '닫기', overlayPrimary, { size: 17 });
      if (V.hover && V.hover.info) { R.text(g, V.hover.info.title, 330, 600, 16, C.gold, 'left', '800'); }
      item(0, 0, 1, 1, {});
    } else if (o.kind === 'help') {
      dim(0.72);
      panel(250, 70, 780, 580);
      R.text(g, '플레이 방법', 640, 110, 28, C.gold, 'center', '900');
      const lines = [
        ['돌리기', '스페이스 키 또는 오른쪽 아래 버튼. 멈춘 부품의 배열이 빛의 길이 된다.'],
        ['빛 쏘기', '스페이스를 한 번 더. 빛은 왼쪽에서 오른쪽으로 나아가 세 바닷길로 나간다.'],
        ['밀기', '릴 위아래의 ▲▼ (키: QWER / ASDF). 태엽을 하나 쓴다. 쏘기 전이면 되돌릴 수 있다.'],
        ['고정', '돌리기 전에 「고정」 (키: 1~4). 그 릴은 돌지 않는다. 태엽을 하나 쓴다.'],
        ['배', '숫자만큼의 빛을 보내면 항구로 돌아간다. 암초까지 와 버리면 난파.'],
        ['공방', '날이 밝으면 화폐로 부품을 얻어 릴의 원하는 자리에 끼워 넣는다.'],
        ['살펴보기', '부품이나 배에 마우스를 올리면 아래 칸에 설명이 나온다.'],
      ];
      lines.forEach((ln, i) => {
        R.text(g, ln[0], 300, 172 + i * 58, 19, C.gold, 'left', '800');
        R.para(g, ln[1], 420, 172 + i * 58, 570, 16, C.cream, 24);
      });
      button(480, 584, 150, 44, '닫기', overlayPrimary, { size: 18 });
      button(650, 584, 180, 44, '타이틀로 돌아가기', () => { SND.click(); toTitle(); }, { size: 16 });
    }
  }

  // ---------- 描画：工房 ----------
  function drawShop() {
    const sh = V.shop, t = V.time, cargo = sh.mode === 'cargo';
    R.background(g, S.night, t, cargo ? 0 : 1);
    dim(cargo ? 0.6 : 0.42);
    V.items.length = 0;
    panel(30, 24, 500, 672, 0.88); panel(546, 24, 704, 672, 0.88);
    R.text(g, cargo ? '화물이 도착했다' : sh.mode === 'retry' ? '다시 시작하는 공방' : '새벽의 공방', 898, 62, 30, C.gold, 'center', '900');
    if (!cargo) { R.coin(g, 1150, 62, 12); R.text(g, String(Math.round(V.disp.coins)), 1170, 63, 24, '#ffd166', 'left', '800'); }
    // リール
    const n = S.reels.length, size = 58, colW = size + 34, x0 = 280 - (n * colW - 34) / 2;
    const held = sh.held;
    stripView(x0, 110, size, shopCellClick, (c, i) => (held && held.kind === 'swap' && held.a && held.a.c === c && held.a.i === i) || (sh.confirm && sh.confirm.c === c && sh.confirm.i === i));
    R.text(g, '릴은 고리 모양이라 등실에는 이어진 세 칸이 보인다', 280, 668, 14, 'rgba(246,236,210,0.7)', 'center', '500');
    // 部品
    const offers = shopOffers(), cw = 160, gap = 12, ox = 898 - (offers.length * (cw + gap) - gap) / 2;
    R.text(g, cargo ? '하나 골라서 왼쪽 릴의 원하는 칸으로' : '부품을 골라서 왼쪽 릴의 원하는 칸으로', 898, 100, 16, C.cream, 'center', '600');
    offers.forEach((o, k) => {
      const x = ox + k * (cw + gap), y = 122, h = 176;
      const price = cargo ? 0 : LR.PRICE[o.t], can = !o.sold && S.coins >= price;
      const sel = held && held.kind === 'offer' && held.k === k;
      const it = item(x, y, cw, h, { cb: o.sold ? null : () => { if (!can) { SND.deny(); say('화폐가 부족하다.'); return; } sh.held = sel ? null : { kind: 'offer', k: k }; sh.confirm = null; SND.click(); }, info: { title: LR.COMP[o.t].name, desc: LR.COMP[o.t].desc } });
      const hv = isHover(it);
      R.rr(g, x, y, cw, h, 12); g.fillStyle = sel ? '#4a3d24' : hv && !o.sold ? '#2e2a52' : '#1e1c3a'; g.fill();
      g.lineWidth = sel ? 4 : 2; g.strokeStyle = sel ? C.gold : 'rgba(210,162,76,0.6)'; g.stroke();
      g.globalAlpha = o.sold ? 0.25 : can ? 1 : 0.5;
      R.icon(g, o.t, x + cw / 2, y + 62, 92, t);
      R.text(g, LR.COMP[o.t].name, x + cw / 2, y + 126, 17, C.cream, 'center', '800');
      if (cargo) R.text(g, '받기', x + cw / 2, y + 154, 16, C.good, 'center', '700');
      else { R.coin(g, x + cw / 2 - 16, y + 153, 9); R.text(g, String(price), x + cw / 2 + 2, y + 154, 18, '#ffd166', 'left', '800'); }
      g.globalAlpha = 1;
      if (o.sold) R.text(g, '장착 완료', x + cw / 2, y + 88, 16, C.cream, 'center', '700');
    });
    // 道具
    if (!cargo) {
      const ty = 322, bw = 160, tool = (k, label, sub, price, cb, o) => {
        const x = ox + k * (bw + gap);
        button(x, ty, bw, 64, label, cb, Object.assign({ sub: sub + '　' + price + '화', size: 17 }, o));
      };
      const wp = LR.wickPrice(S), zp = LR.zenPrice(S);
      tool(0, '등심 굵게', '기본 빛 ' + S.src + '→' + (S.src + 1), wp, () => {
        if (S.coins < wp) { SND.deny(); say('화폐가 부족하다.'); return; }
        S.coins -= wp; S.src++; S.wickLv++; SND.buy(); say('등심을 굵게 했다. 세 바닷길로 들어가는 기본 빛이 강해진다.');
      }, { disabled: S.src >= LR.MAX_SRC, info: { title: '등심 굵게', desc: '세 바닷길로 처음 들어가는 빛을 1씩 강하게 한다.' } });
      tool(1, '태엽 추가', '최대 ' + S.maxTokens + '→' + (S.maxTokens + 1), zp, () => {
        if (S.coins < zp) { SND.deny(); say('화폐가 부족하다.'); return; }
        S.coins -= zp; S.maxTokens++; S.zenLv++; SND.buy(); say('태엽을 하나 늘렸다.');
      }, { disabled: S.maxTokens >= LR.MAX_TOKENS, info: { title: '태엽 추가', desc: '밀기·고정에 쓸 수 있는 태엽 수를 하나 늘린다.' } });
      tool(2, '맞바꾸기', '두 칸을 교환', LR.SWAP_PRICE, () => { sh.held = held && held.kind === 'swap' ? null : { kind: 'swap', a: null }; sh.confirm = null; SND.click(); },
        { active: held && held.kind === 'swap', info: { title: '맞바꾸기', desc: '고른 두 칸을 교환한다. 다른 릴끼리도 된다. 한 번에 ' + LR.SWAP_PRICE + ' 화.' } });
      tool(3, '칸 빼기', '릴을 짧게', LR.REMOVE_PRICE, () => { sh.held = held && held.kind === 'remove' ? null : { kind: 'remove' }; sh.confirm = null; SND.click(); },
        { active: held && held.kind === 'remove', info: { title: '칸 빼기', desc: '고른 칸을 제거해 그 릴을 한 칸 짧게 한다 (최소 ' + LR.MIN_STRIP + '칸).' } });
      const rp = LR.REROLL_PRICE + sh.rerolls;
      button(ox, 400, bw, 40, '진열 바꾸기　' + rp + '화', () => {
        if (S.coins < rp) { SND.deny(); say('화폐가 부족하다.'); return; }
        S.coins -= rp; sh.rerolls++; LR.rollOffers(S); sh.held = null; SND.click();
      }, { size: 14, info: { title: '진열 바꾸기', desc: '늘어선 부품을 다른 것으로 바꿔 달라고 한다. 부탁할 때마다 조금씩 비싸진다.' } });
      button(ox + bw + gap, 400, bw, 40, '처음부터 다시', () => { S = JSON.parse(sh.entry); sh.held = null; sh.confirm = null; sh.rerolls = 0; syncReels(); SND.click(); say('공방에 들어왔을 때의 상태로 되돌렸다.'); },
        { size: 14, info: { title: '처음부터 다시', desc: '이 공방에 들어왔을 때의 상태로 되돌린다. 화폐도 돌아온다. 몇 번이든 시도해도 좋다.' } });
    }
    // 案内
    panel(570, 462, 656, 132, 0.6);
    const hv = V.hover && V.hover.info;
    let title = '', desc = '';
    if (V.msg && t < V.msgT) desc = V.msg;
    else if (held && held.kind === 'offer' && V.hover && V.hover.ref) {
      const cell = S.reels[V.hover.ref.c].strip[V.hover.ref.i], tt = offers[held.k].t, res = LR.placeResult(cell, tt);
      title = '여기에 끼우면';
      desc = !res ? '더 이상 강하게 할 수 없다.' : res === 'upgrade' ? '같은 부품에 겹쳐 한 단계 강하게 한다.' : cell.t === 'blank' ? '투명 유리 칸이 ' + LR.COMP[tt].name + '이(가) 된다.' : '지금 있는 「' + LR.COMP[cell.t].name + '」과(와) 교체한다.';
    }
    else if (hv) { title = hv.title; desc = hv.desc; }
    else if (held && held.kind === 'offer') { title = LR.COMP[offers[held.k].t].name + '을(를) 들고 있다'; desc = '왼쪽 릴에서 끼우고 싶은 칸을 누르자. 투명 유리 이외에 놓으면 교체가 된다. (Esc로 취소)'; }
    else if (held && held.kind === 'swap') { title = '맞바꾸기'; desc = held.a ? '교환할 상대 칸을 누르자.' : '첫 번째 칸을 누르자.'; }
    else if (held && held.kind === 'remove') { title = '칸 빼기'; desc = '제거할 칸을 누르자.'; }
    else if (cargo) { title = '화물선의 선물'; desc = '셋 중 하나를 공짜로 받을 수 있다. 부품에 마우스를 올리면 기능을 읽을 수 있다.'; }
    else { title = '등실 다시 짜기'; desc = '부품에 마우스를 올리면 기능을 읽을 수 있다. 릴의 어디에 놓느냐에 따라 빛의 길이 달라진다.'; }
    if (title) R.text(g, title, 592, 488, 17, C.gold, 'left', '800');
    R.para(g, desc, 592, title ? 518 : 500, 612, 16, C.cream, 25);
    if (cargo) button(960, 616, 266, 60, '받지 않고 돌아가기', leaveShop, { size: 18 });
    else button(960, 612, 266, 68, sh.mode === 'retry' ? '한 번 더 밤바다로' : '다음 밤바다로', leaveShop, { primary: true, size: 24 });
    if (!cargo) R.text(g, '다음은　' + ['첫째','둘째','셋째','넷째','다섯째'][sh.mode === 'retry' ? S.night - 1 : S.night] + ' 밤', 760, 646, 18, C.cream, 'center', '700');
    drawPops();
  }

  // ---------- 描画：タイトルと結末 ----------
  function drawTitle() {
    drawWorld(false);
    V.items.length = 0;
    // 飾りの光
    const t = V.time, n = S.reels.length, ex = R.exitX(n);
    for (let l = 0; l < 3; l++) { const a = 0.25 + 0.2 * Math.sin(t * 0.9 + l * 2.1); R.beamLine(g, ex + 22, R.cy(l), 1300, R.cy(l), 2 + l, a, false); }
    dim(0.18);
    R.text(g, 'LUMEN REEL', 850, 250, 92, C.gold, 'center', '900', '#1a0f30');
    R.text(g, '루멘 릴　― 도는 등대와 세 바닷길 ―', 850, 326, 24, C.cream, 'center', '700', '#0a1024');
    button(710, 400, 280, 66, '시작하기', () => { SND.init(); SND.click(); newGame(false); }, { primary: true, size: 28 });
    let y = 480;
    if (V.hasSave) { button(710, y, 280, 50, '이어하기', () => { SND.init(); SND.click(); continueGame(); }, { size: 20 }); y += 62; }
    if (V.best.n) { button(710, y, 280, 50, '거친 바다에 도전', () => { SND.init(); SND.click(); newGame(true); }, { size: 20, sub: null, info: { title: '거친 바다', desc: '배가 요구하는 빛이 모두 1.5배가 된다.' } }); y += 62; }
    if (V.best.n) R.text(g, '기록　난파 ' + V.best.n.wrecks + '척 / 별빛 ' + V.best.n.stars + (V.best.h ? '　　거친 바다　난파 ' + V.best.h.wrecks + ' / 별빛 ' + V.best.h.stars : ''), 850, y + 14, 16, C.cream, 'center', '600', '#0a1024');
    R.text(g, '마우스와 키보드로 플레이할 수 있습니다　·　소리가 납니다', 850, 690, 14, 'rgba(246,236,210,0.7)', 'center', '500');
  }
  function drawEnding() {
    const t = V.time - V.endT0;
    R.background(g, 1, V.time, 1);
    R.reef(g, V.time);
    // 港へ帰る船たち
    const lin = { type: 'liner', parts: [0, 0, 0], max: 1, glow: 0 };
    g.save(); g.translate(0, 452); g.scale(0.5, 0.5); R.liner(g, lin, 2700 - Math.min(t, 24) * 60, V.time, true); g.restore();
    for (let i = 0; i < 6; i++) { const x = 1340 + i * 120 - Math.min(t, 16) * 62; R.ship(g, { type: ['boat', 'fast', 'cargo'][i % 3], need: 0, max: 1, glow: 0 }, x, 624 + (i % 2) * 40, V.time, true); }
    R.lighthouse(g, S.reels.length, V.time);
    drawReels(false);
    V.items.length = 0;
    if (t > 1.5) {
      const a = clamp((t - 1.5) / 0.8, 0, 1); g.globalAlpha = a;
      panel(560, 96, 640, 480, 0.86); g.translate(0, -54);
      R.text(g, '아침이 왔다', 880, 200, 44, C.gold, 'center', '900');
      R.text(g, '폭풍의 밤을 넘어 히카리마루도 항구로 돌아왔다.', 880, 250, 18, C.cream, 'center', '600');
      R.text(g, LR.rank(S), 880, 306, 36, '#fff', 'center', '900');
      const rows = [['이끈 배', S.guided + '척'], ['난파시키고 만 배', S.wrecks + '척'], ['별빛', String(S.stars)], ['한 번에 쏜 최대 빛', String(S.bestShot)], ['트리플', S.zoros + '회'], ['다시 한 밤', S.retries + '회']];
      rows.forEach((r, i) => { R.text(g, r[0], 640, 364 + i * 32, 18, C.cream, 'left', '600'); R.text(g, r[1], 1120, 364 + i * 32, 20, C.light, 'right', '800'); });
      if (V.newBest) R.text(g, '★ 기록 갱신 ★', 880, 560, 18, C.gold, 'center', '800');
      g.translate(0, 54);
      button(600, 524, 180, 40, '다시 플레이', () => { SND.click(); newGame(false); }, { size: 16 });
      button(790, 524, 180, 40, '거친 바다에 도전', () => { SND.click(); newGame(true); }, { size: 16, info: { title: '거친 바다', desc: '배가 요구하는 빛이 모두 1.5배가 된다.' } });
      button(980, 524, 180, 40, '타이틀로', () => { SND.click(); toTitle(); }, { size: 16 });
      g.globalAlpha = 1;
    }
  }

  // ---------- ループ ----------
  function render() {
    g.setTransform(V.scale, 0, 0, V.scale, 0, 0);
    V.items = [];
    if (V.scene === 'title') drawTitle();
    else if (V.scene === 'play') drawPlay();
    else if (V.scene === 'shop') drawShop();
    else if (V.scene === 'ending') drawEnding();
    // マウスが重なっているもの
    V.hover = null;
    for (let i = V.items.length - 1; i >= 0; i--) { if (isHover(V.items[i])) { V.hover = V.items[i]; break; } }
    cv.style.cursor = V.hover && V.hover.cb ? 'pointer' : 'default';
  }
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), sc = Math.min(window.innerWidth / W, window.innerHeight / H);
    cv.style.width = Math.floor(W * sc) + 'px'; cv.style.height = Math.floor(H * sc) + 'px';
    cv.width = Math.round(W * sc * dpr); cv.height = Math.round(H * sc * dpr);
    V.scale = cv.width / W;
  }
  window.addEventListener('resize', fit);
  const DBG = window.__lr = {
    hold: false, V: V,
    get S() { return S; }, set S(v) { S = v; },
    step(n, dt) { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); render(); },
    primary: primary, click: (x, y) => clickAt({ x: x, y: y }), nudge: nudge, toggleHold: toggleHold,
    newGame: newGame, beginNight: beginNight, openShop: openShop, openEnding: openEnding, toTitle: toTitle, syncReels: syncReels, syncShips: syncShips,
  };
  let lastT = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastT) / 1000 || 0); lastT = ts;
    if (!DBG.hold) { update(dt); render(); }
    requestAnimationFrame(loop);
  }
  fit(); loadBest(); toTitle();
  requestAnimationFrame(loop);
})();
