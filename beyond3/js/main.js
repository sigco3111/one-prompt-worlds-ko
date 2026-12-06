// LUMEN REEL Beyond — 画面・演出・入力
// ルールの判定はすべて flow.js（進行）と sim.js（ルール本体）にまかせ、ここでは見せ方と操作だけを扱う。
(function () {
  'use strict';
  const LR = window.LR, F = window.LRF, A = window.ART, LAY = window.LAYOUT, I = window.I18N, SND = window.SND, LAB = window.LRLAB;
  const T = I.t;
  const C = A.C;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const probe = document.getElementById('safe');
  const QS = new URLSearchParams(location.search);
  const STEP = 0.15;
  // best：旧版（全 5 夜）の記録（消さずに残す）。best20：全 20 夜の記録。saveV1：旧版の保存を読み替える前の写し（戻せるように）
  const KEY = { save: 'lumenreel_beyond.save', best: 'lumenreel_beyond.best', best20: 'lumenreel_beyond.best20', prefs: 'lumenreel_beyond.prefs', saveV1: 'lumenreel_beyond.save.v1backup', lastLog: 'lumenreel_beyond.lastlog' };
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;
  // 二度押しの判定は、人の操作の間隔なので実時間（秒）で測る（演出の速さに左右されない）
  const now = () => performance.now() / 1000;

  // ---------- 状態 ----------
  const hooks = { save: (mode) => saveGame(mode), clear: () => clearSave() };
  let G = F.create(hooks);
  const V = {
    scene: 'title', time: 0, W: 1280, H: 720, dpr: 1, safe: { t: 0, r: 0, b: 0, l: 0 }, lay: null, lkey: '',
    items: [], ptr: null, mouse: { x: -1, y: -1 }, ptrType: (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 'touch' : 'mouse', hover: null, lastAct: {},
    reels: [], ships: [], pops: [], parts: [], timers: [], flashes: {},
    beam: null, pv: null, will: {}, overlay: null, banner: null, toast: null, notices: [], card: null,
    disp: { coins: 0, stars: 0 }, dawn: 0, shake: 0, lightning: 0, reach: null, reachAt: null,
    shopUI: { tab: 'parts', pend: null, undoArm: 0, confirmT: 0, lab: false, reelInfo: null }, helpTab: 'play', helpScroll: 0, settingsArm: 0,
    lab: null, labV: null, buildRev: 0, drag: null,
    flipAnim: {}, flipNote: null, flipTip: null,   // 鏡の回転（Phase 3F-2）：回る動き・案内・初回の案内
    hasSave: false, best: {}, speed: QS.has('fast') ? 4 : 1, demo: null, newBest: false, endT0: 0, gameCount: 0,
  };
  const prefs = loadPrefs();
  I.set(prefs.lang || I.guess());
  SND.muted = !!prefs.muted;

  // ---------- 汎用 ----------
  function after(sec, fn) { V.timers.push({ t: V.time + sec, fn: fn }); }
  function pop(x, y, str, col, size, dur) { V.pops.push({ x: x, y: y, str: str, col: col || C.light, size: size || 20, t0: V.time, dur: dur || 1.0 }); }
  function spark(x, y, n, col, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 120) * (0.3 + Math.random()); V.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t0: V.time, dur: 0.5 + Math.random() * 0.5, col: col || C.light, r: 1.5 + Math.random() * 2.2 }); }
  }
  function toast(str, sec, warn) { V.toast = { str: str, t0: V.time, until: V.time + (sec || 2.6), warn: !!warn }; }
  function item(x, y, w, h, o) { const it = Object.assign({ x: x, y: y, w: w, h: h }, o); V.items.push(it); return it; }
  function inside(p, r) { return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h; }
  function hitItem(p) {
    for (let i = V.items.length - 1; i >= 0; i--) { const it = V.items[i]; if (inside(p, it) && (it.cb || it.info || it.swipe || it.block || it.scroll)) return it; }
    return null;
  }
  function pressed(key) { return V.ptr && V.ptr.key === key && !V.ptr.moved; }
  function hovering(key) { return V.ptrType === 'mouse' && V.hover && V.hover.key === key; }
  // ボタン：描いて、押せる場所を登録する
  function button(key, r, o, cb) {
    o = o || {};
    const it = item(r.x, r.y, r.w, r.h, { key: key, cb: o.disabled ? null : cb, info: o.info, guard: o.guard });
    A.button(g, r.x, r.y, r.w, r.h, Object.assign({ state: { hover: hovering(key), press: pressed(key) }, t: V.time }, o));
    return it;
  }
  const fs = (L, n, min) => Math.max(min || 11, n * L.u);
  function deny(msg) { SND.deny(); if (msg) toast(msg, 2.2, true); }

  // ---------- 保存 ----------
  function loadPrefs() { try { return JSON.parse(localStorage.getItem(KEY.prefs)) || {}; } catch (e) { return {}; } }
  function savePrefs() { try { localStorage.setItem(KEY.prefs, JSON.stringify({ lang: I.lang, muted: SND.muted, flipKnown: !!prefs.flipKnown })); } catch (e) { /* 保存できなくても遊べる */ } }
  function saveGame(mode) { try { localStorage.setItem(KEY.save, F.serialize(G, mode)); V.hasSave = true; } catch (e) { /* noop */ } }
  function lastLog() { try { return localStorage.getItem(KEY.lastLog); } catch (e) { return null; } }
  function clearSave() { try { localStorage.removeItem(KEY.save); } catch (e) { /* noop */ } V.hasSave = false; }
  function loadBest() {
    try { V.best = JSON.parse(localStorage.getItem(KEY.best20)) || {}; } catch (e) { V.best = {}; }
    try { V.legacy = JSON.parse(localStorage.getItem(KEY.best)) || {}; } catch (e) { V.legacy = {}; }
    try { V.hasSave = !!localStorage.getItem(KEY.save); } catch (e) { V.hasSave = false; }
  }
  function saveBest() { try { localStorage.setItem(KEY.best20, JSON.stringify(V.best)); } catch (e) { /* noop */ } }
  // 荒海は、通常の全 20 夜を越えると選べる（旧版の 5 夜の記録では開かない。旧版の荒海の途中の保存は、そのまま続けられる）
  const hardOpen = () => !!(V.best && V.best.n) || QS.has('hardopen');
  function setLang(l) { I.set(l); savePrefs(); V.lkey = ''; }
  function setMuted(m) { SND.setMuted(m); savePrefs(); }

  // ---------- 表示用の同期 ----------
  function syncReels() {
    V.reels = G.S.reels.map(r => ({ posf: r.pos, tw: null, bounce: -9 }));
  }
  function syncShips() {
    const old = {};
    for (const v of V.ships) old[v.id] = v;
    const next = V.ships.filter(v => v.state !== 'sail');
    for (const sh of G.S.ships) {
      const v = old[sh.id] || { id: sh.id, type: sh.type, lane: sh.lane, dist: sh.dist, shown: sh.need, shownParts: sh.parts ? sh.parts.slice() : null, glow: 0, alpha: 0, state: 'sail', born: V.time };
      v.need = sh.need; v.thr = sh.thr; v.max = sh.max; v.parts = sh.parts; v.target = sh.dist; v.lanes = sh.lanes; v.k = sh.k; v.per = sh.per;
      v.danger = sh.dist - LR.SHIP[sh.type].speed <= 0.01;
      next.push(v);
    }
    V.ships = next;
  }
  function vship(id) { return V.ships.find(v => v.id === id); }

  // ---------- 進行 ----------
  // 画面を切り替えるときは、照射などの演出の予約を片づける（照射の途中でタイトルへ戻った場合など）
  function clearPending() { V.timers = []; V.beam = null; V.holdDisp = false; V.banner = null; V.reach = null; V.reachAt = null; }
  function newGame(hard) {
    clearPending();
    const seed = QS.has('seed') ? ((+QS.get('seed') + 7919 * V.gameCount++) | 0) : ((Date.now() ^ (Math.random() * 1e9)) & 0x7fffffff);
    G = F.create(hooks);
    V.disp.coins = 0; V.disp.stars = 0; V.ships = [];
    enterNight(F.newGame(G, seed, hard));
  }
  // 海況（空・海・天気の絵）：夜の定義の「海況」から 5 種類に
  function moodOf(n) {
    const sea = (LR.NIGHTS[Math.max(1, Math.min(n, LR.NIGHTS.length)) - 1] || {}).sea || '';
    return /嵐/.test(sea) ? 5 : /霧/.test(sea) ? 3 : /風/.test(sea) ? 4 : /うねり/.test(sea) ? 2 : 1;
  }
  // 夜のはじめの見た目（ルール側の F.beginNight は呼び出し元で済ませる）。章の最初の夜は、章の扉を先に出す
  function enterNight(news, opts) {
    opts = opts || {};
    clearPending();
    V.pops = []; V.parts = []; V.beam = null; V.pv = null; V.will = {}; V.dawn = 0; V.banner = null; V.toast = null; V.card = null; V.notices = [];
    V.ships = []; syncReels(); syncShips();
    V.scene = 'play'; V.lkey = '';
    const ch = LR.chapterOf(G.S.night);
    if (opts.noIntro) V.overlay = null;
    else if (ch.from === G.S.night && !(G.S.tryN > 0)) V.overlay = { kind: 'chapter', t0: V.time, ch: ch.n };
    else V.overlay = { kind: 'intro', t0: V.time };
    SND.setRoot([0, -2, 3, 5, -4][moodOf(G.S.night) - 1]);
    announce(news);
  }
  // つづきから：手番ごとの保存（v2）から、その場面へ戻る。旧版（v1）の保存は、読み替える前に写しを残す
  function continueGame() {
    clearPending();
    let raw = null;
    try { raw = localStorage.getItem(KEY.save); } catch (e) { raw = null; }
    try {
      const d0 = JSON.parse(raw);
      if (!d0.v || d0.v < 2) { try { if (!localStorage.getItem(KEY.saveV1)) localStorage.setItem(KEY.saveV1, raw); } catch (e) { /* noop */ } }
      G = F.create(hooks);
      const r = F.restore(G, raw);
      V.disp.coins = G.S.coins; V.disp.stars = G.S.stars; V.ships = [];
      resumeAt(r);
      if (r.migrated) toast(T('msg.migrated'), 4);
    } catch (e) {
      console.error(e);
      toTitle();
      toast(T('msg.loadFail'), 4, true);
    }
  }
  function resumeAt(r) {
    if (r.mode === 'shop' || r.mode === 'cargo') { syncReels(); V.ships = []; syncShips(); openShopView(); return; }
    if (r.mode === 'night') { enterNight(r.news, { noIntro: G.phase !== 'intro' }); return; }
    enterNight([], { noIntro: true });
    if (r.mode === 'aim') { G.phase = 'spin'; F.stopped(G); enterAim(); }
    else if (r.mode === 'advance') doAdvance(null);
    else if (r.mode === 'fail') { V.overlay = { kind: 'fail', t0: V.time - 1.2, liner: false }; }
    else if (r.mode === 'dawn') openDawnView();
  }
  function announce(types) {
    for (const ty of types) V.notices.push({ kind: 'ship', type: ty, t0: null });
  }
  function tweenFn(p) { const a = 0.68, v = 1 / (a + (1 - a) / 2); return p < a ? v * p : v * a + v * (p - a) - v * (p - a) * (p - a) / (2 * (1 - a)); }

  function spin() {
    if (G.phase !== 'ready') return;
    const S = G.S, n = S.reels.length;
    const r = F.spin(G);
    if (!r) return;
    const holds = r.holds, old = r.old;
    V.pv = null; V.will = {}; V.reach = null; V.card = null;
    SND.spinStart();
    const free = []; for (let c = 0; c < n; c++) if (!holds[c]) free.push(c);
    // リーチ：最後の一本以外で、同じ部品が横に並んでいる（演出だけ。結果は回した時点で決まっている）
    let reach = false;
    const last = free[free.length - 1];
    if (free.length) {
      for (let row = 0; row < 3; row++) {
        const t0 = LR.cellAt(S.reels[last === 0 ? 1 : 0], row).t;
        if (t0 === 'blank') continue;
        let ok = true;
        for (let c = 0; c < n; c++) if (c !== last) { const cl = LR.cellAt(S.reels[c], row); if (cl.t !== t0 || cl.gull) ok = false; }
        if (ok) reach = true;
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
    let k = 0;
    V.reels.forEach((vr, c) => {
      if (!vr.tw || !vr.tw.spin) return;
      const len = G.S.reels[c].strip.length, end = V.time + 0.08 * (++k);
      if (vr.tw.t0 + vr.tw.dur <= end) return;
      const cur = vr.posf, tgt = G.S.reels[c].pos;
      vr.tw = { from: cur, to: cur - mod(cur - tgt, len) - len, t0: V.time, dur: end - V.time, spin: true, lin: true };
    });
    V.reachAt = null;
  }
  function onStop(c) {
    const vr = V.reels[c];
    vr.posf = G.S.reels[c].pos + G.offs[c]; vr.tw = null; vr.bounce = V.time;
    SND.stop(c);
    if (V.reels.every(x => !x.tw)) enterAim();
  }
  function recalc() {
    V.pv = F.preview(G);
    V.will = {}; for (const sh of V.pv.hit.guided) V.will[sh.id] = true;
    nudgeTip();
    flipTip();
  }
  // 鏡の回転の初回の案内：まだ一度も回したことがなく、鏡を 1 つ回すと導ける舟が増える（難破が減る）手番にだけ、その鏡を光らせる
  function flipTip() {
    V.flipTip = null;
    const S = G.S;
    if (G.phase !== 'aim' || prefs.flipKnown || !LR.RULES.rot || !V.pv || V.nudgeTip || G.flips.length) return;
    const urgent = sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01;
    const win = LR.windowOf(S, G.offs), base = V.pv.hit.guided.length, lost0 = S.ships.filter(sh => urgent(sh) && !V.will[sh.id]).length;
    let best = null;
    for (const b of LR.flippable(win)) {
      const c = Math.floor(b / 3), r = b % 3;
      if (F.flipCheck(G, c, r) !== 'on') continue;
      const hit = LR.hitLanes(S, LR.compute(win, S.src, F.flipBits(G) | (1 << b)).exits, false), ids = new Set(hit.guided.map(x => x.id));
      const lost = S.ships.filter(sh => urgent(sh) && !ids.has(sh.id)).length, v = (lost0 - lost) * 10 + (hit.guided.length - base);
      if (v > 0 && (!best || v > best.v)) best = { c: c, r: r, v: v };
    }
    V.flipTip = best;
  }
  // ずらしの導入（第 1〜3 夜）：1 コマずらすと助かる舟が増えるときだけ、そのリールの矢印を光らせる。説明を読ませず、試して分かるように
  function nudgeTip() {
    V.nudgeTip = null;
    const S = G.S;
    if (G.phase !== 'aim' || S.night > 3 || !V.pv || S.tokens - F.usedTokens(G) <= 0) return;
    const urgent = sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01;
    const base = V.pv.hit.guided.length, lost0 = S.ships.filter(sh => urgent(sh) && !V.will[sh.id]).length;
    let best = null;
    for (let c = 0; c < S.reels.length; c++) for (const d of [1, -1]) {
      if (F.nudgeCheck(G, c, d) !== 'ok') continue;
      const offs = G.offs.slice(); offs[c] += d;
      const hit = LR.hitLanes(S, LR.compute(LR.windowOf(S, offs), S.src).exits, false), ids = new Set(hit.guided.map(x => x.id));
      const lost = S.ships.filter(sh => urgent(sh) && !ids.has(sh.id)).length, v = (lost0 - lost) * 10 + (hit.guided.length - base);
      if (v > 0 && (!best || v > best.v)) best = { c: c, d: d, v: v, save: lost < lost0 };
    }
    V.nudgeTip = best;
  }
  function enterAim() {
    F.stopped(G); V.reach = null; recalc();
    if (G.S.ships.some(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01 && !V.will[sh.id])) SND.warn();
  }
  function nudge(c, d) {
    if (G.phase !== 'aim' || c >= G.S.reels.length) return;
    const nf = G.flips.length;
    const r = F.nudge(G, c, d);
    if (r === 'deny-limit') return deny(T('msg.limit'));
    if (r === 'deny-tokens') return deny(T('msg.noSpring'));
    if (r !== 'ok') return;
    const vr = V.reels[c];
    vr.tw = { from: vr.posf, to: G.S.reels[c].pos + G.offs[c], t0: V.time, dur: 0.11, lin: true };
    SND.nudge();
    if (G.flips.length < nf) { V.flipNote = { kind: 'cancel', n: nf - G.flips.length, t0: V.time }; after(0.08, () => SND.flip(false)); }
    recalc();
  }
  // 鏡を回す・戻す（狙いの段階で、窓の鏡のコマを押す）。r は窓の段
  function flipMirror(c, r) {
    if (G.phase !== 'aim' || c >= G.S.reels.length) return;
    const reel = G.S.reels[c], i = mod(reel.pos + G.offs[c] + r, reel.strip.length), price = F.flipPrice(G);
    const res = F.toggleFlip(G, c, r);
    if (res === 'deny-tokens') return deny(T('rot.noSpring', { n: price }));
    if (res === 'deny-gull') return deny(T('rot.gull'));
    if (res !== 'on' && res !== 'off') return;
    V.flipAnim[c + ':' + i] = V.time;
    SND.flip(res === 'on');
    V.flipNote = { kind: res, price: res === 'on' ? price : 0, t0: V.time };
    if (!prefs.flipKnown) { prefs.flipKnown = true; savePrefs(); }
    recalc();
  }
  // 窓の鏡の回転の予約を、描くための集まり（'列:帯の位置'）にする。光を放った演出の間は、放ったときの予約を使う
  function flipSetOf(S, bits) {
    const out = new Set();
    for (let b = 0; b < 15; b++) if (bits & (1 << b)) { const c = Math.floor(b / 3), r = b % 3, reel = S.reels[c]; if (reel) out.add(c + ':' + mod(reel.pos + r, reel.strip.length)); }
    return out;
  }
  function toggleHold(c) {
    const r = F.toggleHold(G, c);
    if (r === 'on') SND.hold(true);
    else if (r === 'off') SND.hold(false);
    else if (r === 'deny-tokens') deny(T('msg.noSpring'));
    else if (r === 'deny-all') deny(T('msg.noHoldAll'));
  }

  // ---------- 光を放つ ----------
  function pipeTime() { return V.lay && V.lay.mode === 'portrait' ? 0.22 : 0.1; }
  function fire() {
    if (G.phase !== 'aim' || V.reels.some(x => x.tw)) return;
    const ev = F.fire(G);
    if (!ev) return;
    const S = G.S, n = S.reels.length;
    V.reels.forEach((vr, c) => { vr.posf = S.reels[c].pos; });
    // 演出のため、育つ前の種火・飛び立つ前のカモメを覚えておく
    const win = LR.windowOf(S);
    for (const q of ev.res.grow) win[q.c][q.r]._lag = 1;
    for (const q of ev.res.shoo) win[q.c][q.r]._gull = true;
    V.pv = null; V.will = {}; V.card = null; V.nudgeTip = null; V.flipTip = null; V.flipNote = null;
    V.beam = { ev: ev, t0: V.time, n: n, sea: null, exit: null, pipe: null, flipSet: flipSetOf(S, ev.flips || 0) };
    V.holdDisp = true;
    for (let c = 0; c < n; c++) after((c + 1) * STEP, () => colArrive(ev, c, win));
    const tExit = (n + 1) * STEP, zd = ev.res.zoro.length ? 0.7 : 0, pt = pipeTime();
    after(tExit, () => exitArrive(ev));
    after(tExit + zd + pt + 0.3, () => resolveHits(ev));
    const flotT = ev.boats > ev.guided.length ? Math.min(0.9, 0.06 * (ev.boats - ev.guided.length)) : 0;
    after(tExit + zd + pt + 0.3 + (ev.guided.length || ev.boats ? 1.0 : 0.6) + flotT, () => afterHits(ev));
  }
  // 光が届いたあと：積み荷（貨物船の部品）があれば先に受け取り、それから舟が進む（研究の検証と同じ順）
  function afterHits(ev) {
    V.beam = null;
    if (ev.cargo > 0) { F.openCargo(G, ev.cargo); openShopView(); return; }
    doAdvance(ev);
  }
  function colArrive(ev, c, win) {
    const L = V.lay, col = ev.res.cols[c];
    let mx = 0;
    for (let r = 0; r < 3; r++) {
      const lk = col.links[r], x = L.cx(c), y = L.rowY(r);
      if (lk.p > 0 || lk.o > 0) V.flashes[c + ':' + mod(G.S.reels[c].pos + r, G.S.reels[c].strip.length)] = V.time;
      if (lk.op && lk.op !== 'x') pop(x, y - L.cellH * 0.36, lk.op, lk.op[0] === '×' ? '#bdf0ff' : C.light, fs(L, 19, 14), 0.7);
      mx = Math.max(mx, lk.o);
      const cell = win[c][r];
      if (cell._lag) { delete cell._lag; pop(x, y - L.cellH * 0.55, T('pop.grow'), '#b8ffc8', fs(L, 15, 12), 1.1); spark(x, y, 10, '#b8ffc8'); SND.grow(); }
      if (cell._gull) { delete cell._gull; V.parts.push({ gull: true, x: x, y: y, vx: 160, vy: -260, t0: V.time, dur: 1.3, s: L.cellH * 0.8 }); SND.gull(); pop(x, y - L.cellH * 0.55, T('pop.gullOff'), '#fff', fs(L, 13, 11), 1.2); }
      else if (lk.op === 'x') pop(x, y - L.cellH * 0.36, '…', '#cdd6ee', fs(L, 19, 14), 0.7);
    }
    if (mx > 0) SND.beam(mx, c);
  }
  function exitArrive(ev) {
    const L = V.lay, n = V.beam.n;
    V.beam.exit = V.time;
    const b = V.beam;
    const go = () => { if (V.beam !== b) return; b.pipe = V.time; after(pipeTime(), () => { if (V.beam !== b) return; b.sea = V.time; SND.shoot(ev.total); }); };
    if (ev.res.zoro.length) {
      V.banner = { str: T('banner.zoro'), sub: T('banner.zoroSub', { n: ev.res.zmul }), t0: V.time, dur: 1.5, gold: true };
      SND.zoro(); V.shake = 0.35;
      for (const r of ev.res.zoro) for (let c = 0; c < n; c++) { spark(L.cx(c), L.rowY(r), 14, C.gold, 220); V.flashes[c + ':' + mod(G.S.reels[c].pos + r, G.S.reels[c].strip.length)] = V.time + 0.3; }
      after(0.7, go);
    } else go();
  }
  function shipPos(v) {
    const L = V.lay;
    const vis = V.shipVis && V.shipVis[v.id];
    if (vis) return vis;
    return { x: L.shipX(v.dist), y: L.laneY[v.lane] + L.laneH * 0.26 };
  }
  function resolveHits(ev) {
    const L = V.lay;
    V.holdDisp = false;
    let k = 0, any = false, flotBoats = 0;
    ev.lanes.forEach((ln, l) => {
      for (const h of ln.hits) {
        const v = vship(h.id); if (!v) continue;
        const p = shipPos(v), py = L.laneY[l];
        const px = v.type === 'liner' ? (V.linerBow != null ? V.linerBow : p.x) : p.x;
        v.glow = 1;
        if (h.swallowed != null) { pop(px, py - L.laneH * 0.62, T('pop.fog'), '#cdd6ee', fs(L, 14, 11), 1.2); SND.swallow(); continue; }
        any = true;
        if (v.lanes) { v.tParts = v.tParts || v.shownParts.slice(); v.tParts[l] = h.after; v.litLane = v.litLane || {}; if (h.after <= 0) v.litLane[l] = V.time; }
        else if (v.type !== 'fog') v.tShown = h.after;
        if (h.take > 0) pop(px + L.laneH * 0.42, py - L.laneH * 0.45, '-' + I.big(h.take), C.light, fs(L, 19, 14), 0.9);
        // 船団：1 隻ぶんの光がたまるごとに、先頭の小舟から順に光に包まれて港へ帰る
        if (v.type === 'flot' && h.boats > 0) { flotReturn(v, h.boats, l); flotBoats += h.boats; }
      }
      if (ln.left > 0) pop(L.laneX1 - L.laneH * 0.5, L.laneY[l] - L.laneH * 0.3, '★+' + I.big(ln.left), '#fff3a8', fs(L, 18, 13), 1.2);
    });
    // 帯は船団の小舟だけを数える（ほかの舟もいっしょに帰っても、船団の数として出さない）
    if (flotBoats >= 5) { V.banner = { str: T('banner.flot', { n: flotBoats }), sub: T('banner.flotSub'), t0: V.time + 0.15, dur: 1.6, gold: true }; SND.zoro(); }
    if (any) SND.hit();
    if (ev.stars > 0) SND.star();
    for (const sh of ev.guided) {
      const v = vship(sh.id); if (!v) continue;
      const kk = k++;
      after(0.12 + kk * 0.1, () => {
        v.state = 'guided'; v.t0 = V.time; if (v.lanes) v.tParts = [0, 0, 0]; else v.tShown = 0;
        const p = shipPos(v); spark(p.x, p.y - L.laneH * 0.2, 18, C.light, 180); SND.guided(kk);
        const coin = LR.SHIP[sh.type].coin;
        if (coin) pop(p.x, p.y - L.laneH * 0.95, T('pop.coin', { n: coin }), '#ffd166', fs(L, 16, 12), 1.3);
        if (sh.type === 'cargo') pop(p.x, p.y - L.laneH * 1.25, T('pop.cargo'), '#ffd18a', fs(L, 15, 12), 1.4);
      });
    }
    if (ev.tokens > 0) after(0.5, () => { const r = V.lay.springs; pop(r.x + r.w * 0.5, r.y - 4, T('pop.spring', { n: ev.tokens }), C.gold, fs(V.lay, 15, 12), 1.4); });
    if (ev.guided.length >= 2 && ev.boats < 5) { V.banner = { str: T('banner.multi', { n: ev.guided.length }), sub: '', t0: V.time + 0.1, dur: 1.4, gold: true, small: true }; }
  }
  // 船団の小舟が港へ帰る演出（ルールの結果は照射の時点で決まっている。見せ方だけ）
  function flotReturn(v, n, l) {
    const L = V.lay, p = shipPos(v), gap = 15 * L.ss, done0 = v.k - Math.ceil((v.shown != null ? v.shown : v.need) / v.per);
    V.home = V.home || [];
    for (let i = 0; i < n; i++) V.home.push({ x: p.x + (done0 + i) * gap, y: p.y, lane: l, t0: V.time + 0.05 + i * 0.07, s: L.ss * 0.62 });
    after(0.05, () => SND.guided(0));
    if (n >= 3) after(0.05 + n * 0.07, () => SND.guided(2));
  }
  function doAdvance(ev) {
    V.beam = null;
    const adv = F.advance(G);
    for (const sh of adv.wrecks) {
      const v = vship(sh.id); if (!v) continue;
      v.state = 'wreck'; v.t0 = V.time + 0.4; v.target = 0;
    }
    if (adv.wrecks.length) after(0.4, () => { SND.wreck(); V.shake = 0.5; toast(T(adv.linerLost ? 'msg.wreckLiner' : 'msg.wreck'), 2.8, true); });
    syncShips();
    for (const sh of adv.spawns) { const v = vship(sh.id); if (v) v.alpha = 0; }
    if (adv.spawns.length) { SND.spawn(); announce(adv.news); }
    if (adv.wound) after(0.3, () => { const r = V.lay.springs; pop(r.x + r.w * 0.5, r.y - 4, '+1', C.gold, fs(V.lay, 15, 12), 0.9); });
    for (const q of adv.gulls) after(0.2, () => { const L = V.lay; pop(L.cx(q.c), L.rowY(q.r) - L.cellH * 0.55, T('pop.gullOn'), '#fff', fs(L, 13, 11), 1.6); SND.gull(); });
    if (adv.firstGull) V.notices.push({ kind: 'gull', t0: null });
    if (adv.lostBoats > 1) after(0.5, () => toast(T('msg.wreckFlot', { n: adv.lostBoats }), 2.8, true));
    after(adv.wrecks.length ? 1.2 : 0.55, () => {
      const next = F.afterAdvance(G, adv);
      if (next === 'fail') { V.overlay = { kind: 'fail', t0: V.time, liner: adv.linerLost }; SND.fail(); }
      else if (next === 'dawn') openDawnView();
    });
    void ev;
  }
  function openDawnView() { V.overlay = { kind: 'dawn', t0: V.time, bonus: G.dawnBonus }; SND.dawn(); }
  function dawnNext() {
    const r = F.dawnNext(G);
    SND.click();
    if (r === 'ending') openEnding(); else openShopView();
  }
  function retryNight() {
    const gift = F.retry(G);
    V.disp.coins = G.S.coins - gift; V.overlay = null; V.ships = [];
    syncReels(); openShopView();
  }
  function openEnding() {
    V.overlay = null; V.scene = 'ending'; V.endT0 = V.time; V.dawn = 1; V.lkey = ''; V.endStage = 'result';
    V.newBest = F.updateBest(V.best, G.S); saveBest();
    // 進行の保存は結末で消えるので、最後に遊んだ 20 夜の記録だけを残す（設定の「検証ログを保存」で、開き直したあとも書き出せる）
    try { localStorage.setItem(KEY.lastLog, JSON.stringify(F.exportLog(G))); } catch (e) { /* noop */ }
  }
  function toTitle() {
    clearPending();
    V.scene = 'title'; V.overlay = null; V.dawn = 0; V.card = null; V.notices = []; V.toast = null; V.lkey = '';
    const d = LR.newGame(12345); LR.startNight(d);
    V.demo = d;
    loadBest();
  }

  // ---------- 工房 ----------
  function openShopView() {
    V.scene = 'shop'; V.overlay = null; V.card = null; V.toast = null; V.lkey = '';
    V.shopUI = { tab: 'parts', pend: null, undoArm: 0, confirmT: 0, msg: null, lab: false, reelInfo: null };
    V.lab = null; V.labV = null; V.drag = null; V.buildRev++;
  }
  function shopMsg(str, warn) { V.shopUI.msg = { str: str, t: V.time, warn: !!warn }; }
  function leaveShop() {
    const r = F.leaveShop(G);
    SND.click();
    handleLeave(r);
  }
  function handleLeave(r) {
    if (r.r === 'ignore') return;
    V.lab = null; V.labV = null; V.shopUI.lab = false;
    if (r.r === 'cargo-next') { V.shopUI.pend = null; return; }
    if (r.r === 'night') { enterNight(r.news); return; }
    // 積み荷のあと、夜にもどって舟が進む
    V.scene = 'play'; V.lkey = ''; syncReels();
    if (r.r === 'cargo-done') doAdvance(null);
  }
  function shopCell(c, i) {
    const sh = G.shop;
    if (!sh || sh.busy) return;
    // 取り替えの確認は、すぐの二度押し（ダブルタップ）では決まらないようにする
    if (sh.confirm && sh.confirm.c === c && sh.confirm.i === i && now() - V.shopUI.confirmT < 0.35) return;
    const r = F.cellAction(G, c, i);
    V.shopUI.reelInfo = null;
    if (/placed|upgraded|moved|swapped|removed/.test(r.r)) V.buildRev++;
    switch (r.r) {
      case 'pick': SND.hold(true); V.shopUI.pend = null; V.shopUI.msg = null; break;
      case 'move-cancel': SND.hold(false); break;
      case 'moved': SND.nudge(); V.flashes['s' + r.a.c + ':' + r.a.i] = V.time; V.flashes['s' + r.b.c + ':' + r.b.i] = V.time; shopMsg(T('shop.msg.moved'));
        { const ra = V.lay.gridCell(r.a.c, r.a.i), rb = V.lay.gridCell(r.b.c, r.b.i); spark(ra.x + ra.w / 2, ra.y + ra.h / 2, 6, '#bdf0ff', 80); spark(rb.x + rb.w / 2, rb.y + rb.h / 2, 8, '#bdf0ff', 90); }
        break;
      case 'need-select': SND.click(); shopMsg(T('shop.msg.pick')); break;
      case 'deny-max': deny(); shopMsg(T('shop.msg.max'), true); break;
      case 'deny-cap': deny(); shopMsg(G.shop.held && G.shop.held.kind === 'offer' ? T('shop.msg.cap', { name: I.comp(r.t), n: LR.RULES.capPerReel }) : T('shop.msg.capMove', { name: I.comp(r.t || 'flame'), n: LR.RULES.capPerReel }), true); break;
      case 'confirm': SND.click(); V.shopUI.confirmT = now(); shopMsg(T('shop.msg.confirm', { name: I.comp(r.old) })); break;
      case 'placed': case 'upgraded':
        SND.buy(); V.flashes['s' + c + ':' + i] = V.time;
        shopMsg(r.r === 'upgraded' ? T('shop.msg.upgraded') : T('shop.msg.placed', { name: I.comp(r.t) }));
        { const rc = V.lay.gridCell(c, i); spark(rc.x + rc.w / 2, rc.y + rc.h / 2, 14, C.gold, 140); }
        if (r.free) after(0.5, () => { if (G.shop === sh) handleLeave(F.cargoDone(G)); });
        break;
      case 'swap-first': case 'swap-cancel': SND.click(); break;
      case 'swapped': SND.buy(); V.flashes['s' + c + ':' + i] = V.time; V.flashes['s' + r.a.c + ':' + r.a.i] = V.time; shopMsg(T('shop.msg.swapped')); break;
      case 'deny-coins': deny(); shopMsg(T('shop.msg.coins'), true); break;
      case 'deny-min': deny(); shopMsg(T('shop.msg.min'), true); break;
      case 'removed': SND.buy(); shopMsg(T('shop.msg.removed')); syncReels(); break;
    }
  }
  function shopSelectOffer(k) {
    const r = F.selectOffer(G, k);
    V.shopUI.pend = null; V.shopUI.reelInfo = null;
    if (r === 'deny-coins') { deny(); shopMsg(T('shop.msg.coins'), true); return; }
    if (r === 'on' || r === 'off') { SND.click(); V.shopUI.msg = null; }
  }
  function shopTool(kind) {
    V.shopUI.reelInfo = null;
    if (kind === 'undoAll') { F.dropHeld(G); V.shopUI.pend = null; shopUndo(); return; }
    if (kind === 'swap' || kind === 'remove') { F.selectTool(G, kind); V.shopUI.pend = null; V.shopUI.msg = null; SND.click(); return; }
    F.dropHeld(G);
    V.shopUI.pend = V.shopUI.pend === kind ? null : kind; V.shopUI.msg = null; SND.click();
  }
  function shopBuy(kind) {
    const r = kind === 'wick' ? F.buyWick(G) : kind === 'zen' ? F.buyZen(G) : F.reroll(G);
    if (r === 'deny-coins') { deny(); shopMsg(T('shop.msg.coins'), true); return; }
    if (r !== 'ok') return;
    SND.buy(); V.buildRev++;
    shopMsg(T(kind === 'wick' ? 'shop.msg.wick' : kind === 'zen' ? 'shop.msg.zen' : 'shop.msg.reroll'));
    if (kind === 'reroll') V.shopUI.pend = 'reroll';
  }
  function shopUndo() {
    if (now() - V.shopUI.undoArm > 3 || V.shopUI.undoArm === 0) { V.shopUI.undoArm = now(); SND.click(); return; }
    if (now() - V.shopUI.undoArm < 0.3) return;
    F.resetShop(G); V.shopUI.undoArm = 0; V.shopUI.pend = null; syncReels(); SND.click(); shopMsg(T('shop.msg.undo')); V.buildRev++;
  }
  // 無料の入れ替えの取り消し・やり直し
  function shopUndoMove() {
    const r = F.undoMove(G);
    if (r.r === 'empty') { SND.deny(); return; }
    V.buildRev++; SND.click(); V.shopUI.pend = null; V.shopUI.reelInfo = null;
    V.flashes['s' + r.a.c + ':' + r.a.i] = V.time; V.flashes['s' + r.b.c + ':' + r.b.i] = V.time; shopMsg(T('shop.msg.undone'));
  }
  function shopRedoMove() {
    const r = F.redoMove(G);
    if (r.r === 'empty') { SND.deny(); return; }
    V.buildRev++; SND.click(); V.shopUI.pend = null; V.shopUI.reelInfo = null;
    V.flashes['s' + r.a.c + ':' + r.a.i] = V.time; V.flashes['s' + r.b.c + ':' + r.b.i] = V.time; shopMsg(T('shop.msg.redone'));
  }

  // ---------- 光学実験室（試し照射） ----------
  // 本番の G.S には触れず、lab.js の写しだけを動かす
  function labSeed() { return QS.has('seed') ? ((+QS.get('seed') * 31 + 17) | 0) : ((Date.now() ^ (Math.random() * 1e9)) | 0); }
  function openLab() {
    if (!G.shop || G.shop.mode === 'cargo') return;
    F.dropHeld(G); V.shopUI.pend = null; V.shopUI.reelInfo = null;
    if (!V.lab) { V.lab = LAB.create(G.S, labSeed()); LAB.setBase(V.lab, JSON.parse(G.shop.entry), 'entry'); V.lab.rev = V.buildRev; }
    else if (V.lab.rev !== V.buildRev) { LAB.sync(V.lab, G.S); V.lab.rev = V.buildRev; }
    V.labV = { reels: V.lab.S.reels.map(r => ({ posf: r.pos, tw: null, bounce: -9 })), phase: 'aim', beam: null, cmp: null, ember: null };
    V.shopUI.lab = true; V.lkey = ''; V.card = null;
    SND.click();
  }
  function closeLab() {
    V.shopUI.lab = false; V.lkey = ''; V.card = null;
    V.timers = []; if (V.labV) V.labV.beam = null; V.banner = null;
    SND.click();
  }
  function labSpin() {
    const LV = V.labV, lab = V.lab; if (!LV || LV.phase !== 'aim') return;
    const r = LAB.spin(lab), n = lab.S.reels.length;
    LV.beam = null; LV.cmp = null; LV.ember = null; LV.phase = 'spin';
    SND.spinStart();
    const free = []; for (let c = 0; c < n; c++) if (!r.holds[c]) free.push(c);
    free.forEach((c, k) => {
      const len = lab.S.reels[c].strip.length, vr = LV.reels[c];
      const start = vr.posf;
      const travel = len * (2 + k) + mod(start - lab.S.reels[c].pos, len);
      vr.tw = { from: start, to: start - travel, t0: V.time, dur: 0.5 + 0.22 * k, spin: true };
    });
    if (!free.length) LV.phase = 'aim';
  }
  function labHurry() {
    const LV = V.labV; if (!LV) return;
    let k = 0;
    LV.reels.forEach((vr, c) => {
      if (!vr.tw || !vr.tw.spin) return;
      const len = V.lab.S.reels[c].strip.length, end = V.time + 0.08 * (++k);
      if (vr.tw.t0 + vr.tw.dur <= end) return;
      const cur = vr.posf, tgt = V.lab.S.reels[c].pos;
      vr.tw = { from: cur, to: cur - mod(cur - tgt, len) - len, t0: V.time, dur: end - V.time, spin: true, lin: true };
    });
  }
  function labNudge(c, d) {
    const LV = V.labV; if (!LV || LV.phase !== 'aim') return;
    LAB.nudge(V.lab, c, d);
    const vr = LV.reels[c];
    vr.tw = { from: vr.posf, to: Math.round(vr.posf) + d, t0: V.time, dur: 0.11, lin: true };
    LV.beam = null; LV.cmp = null; LV.ember = null;
    SND.nudge();
    if (V.lab.dropped) { V.flipNote = { kind: 'cancel', n: V.lab.dropped, t0: V.time, lab: true }; after(0.08, () => SND.flip(false)); }
  }
  // 実験室：鏡を回す・戻す（無料）
  function labFlip(c, r) {
    const LV = V.labV, lab = V.lab;
    if (!LV || LV.phase !== 'aim' || !lab) return;
    const reel = lab.S.reels[c]; if (!reel) return;
    const i = mod(reel.pos + r, reel.strip.length), res = LAB.toggleFlip(lab, c, r);
    if (!res) return;
    LV.beam = null; LV.cmp = null; LV.ember = null;
    V.flipAnim['l' + c + ':' + i] = V.time;
    SND.flip(res === 'on');
    V.flipNote = { kind: res, price: 0, t0: V.time, lab: true };
  }
  function labHold(c) {
    const LV = V.labV; if (!LV || LV.phase !== 'aim' || !V.lab || c >= V.lab.S.reels.length) return;
    SND.hold(LAB.toggleHold(V.lab, c));
  }
  function labSetBase() {
    if (!V.lab) return;
    LAB.setBase(V.lab, G.S, 'mark'); SND.buy(); toast(T('lab.saved'), 2.2);
    if (V.labV) V.labV.cmp = null;
  }
  function labShine() {
    const LV = V.labV, lab = V.lab;
    if (!LV || LV.phase !== 'aim' || LV.reels.some(r => r.tw)) return;
    const pre = LAB.preview(lab);
    const cmp = lab.base ? LAB.compare(lab, pre) : null;
    const ember = LAB.emberInfo(LAB.window(lab), pre);
    const win = LAB.window(lab);
    const shot = LAB.shine(lab);
    const L = V.lay, n = lab.S.reels.length, res = shot.res;
    const b = LV.beam = { ev: { res: res }, t0: V.time, n: n, exit: null, pipe: null, sea: null, flipSet: flipSetOf(lab.S, shot.flips || 0) };
    V.flipNote = null;
    LV.phase = 'fire'; LV.cmp = cmp; LV.ember = ember;
    for (let c = 0; c < n; c++) after((c + 1) * STEP, () => {
      if (LV.beam !== b) return;
      const col = res.cols[c]; let mx = 0;
      for (let r = 0; r < 3; r++) {
        const lk = col.links[r], x = L.cx(c), y = L.rowY(r);
        if (lk.p > 0 || lk.o > 0) V.flashes['l' + c + ':' + mod(lab.S.reels[c].pos + r, lab.S.reels[c].strip.length)] = V.time;
        if (lk.op && lk.op !== 'x') pop(x, y - L.cellH * 0.36, lk.op, lk.op[0] === '×' ? '#bdf0ff' : C.light, fs(L, 19, 14), 0.7);
        mx = Math.max(mx, lk.o);
        if (shot.grew.some(q => q.c === c && q.r === r)) { pop(x, y - L.cellH * 0.55, T('pop.grow'), '#b8ffc8', fs(L, 15, 12), 1.1); spark(x, y, 10, '#b8ffc8'); SND.grow(); }
      }
      if (mx > 0) SND.beam(mx, c);
    });
    void win;
    const tExit = (n + 1) * STEP, zd = res.zoro.length ? 0.7 : 0, pt = pipeTime();
    after(tExit, () => {
      if (LV.beam !== b) return;
      b.exit = V.time;
      const go = () => { if (LV.beam !== b) return; b.pipe = V.time; after(pt, () => { if (LV.beam !== b) return; b.sea = V.time; SND.shoot(res.exits[0] + res.exits[1] + res.exits[2]); }); };
      if (res.zoro.length) {
        V.banner = { str: T('banner.zoro'), sub: T('banner.zoroSub', { n: res.zmul }), t0: V.time, dur: 1.4, gold: true };
        SND.zoro();
        for (const r of res.zoro) for (let c = 0; c < n; c++) spark(L.cx(c), L.rowY(r), 12, C.gold, 200);
        after(0.7, go);
      } else go();
    });
    after(tExit + zd + pt + 0.4, () => { if (LV.beam === b) LV.phase = 'aim'; });
  }
  function labMain() {
    const LV = V.labV; if (!LV) return;
    if (LV.phase === 'aim') labSpin(); else if (LV.phase === 'spin') labHurry();
  }
  function labModel() {
    const lab = V.lab, LV = V.labV, aim = LV.phase === 'aim';
    const pv = aim && !LV.beam ? LAB.preview(lab) : null;
    const cmp = LV.beam ? LV.cmp : (pv && lab.base ? LAB.compare(lab, pv) : null);
    const embers = LV.beam ? LV.ember : (pv ? LAB.emberInfo(LAB.window(lab), pv) : null);
    const zeros = lab.S.reels.map(() => 0);
    // 鏡を回しているあいだは、変更前との比べ（回転なしで比べるもの）を光路に重ねない
    const rot = !LV.beam && lab.flips.length > 0;
    return { S: lab.S, offs: zeros, holds: lab.holds, heldSpin: zeros.map(() => false), vreels: LV.reels, phase: LV.phase,
      pv: pv, beam: LV.beam, canNudge: aim, holdRow: false, onNudge: labNudge, onHold: labHold, keyP: 'l', flashP: 'l', reach: null,
      canFlip: aim && !LV.beam && !!LR.RULES.rot, onFlip: labFlip, flipSet: LV.beam ? LV.beam.flipSet : new Set(lab.flips.map(f => f.c + ':' + f.i)), flipTip: null,
      ghost: cmp && !cmp.same && !rot ? cmp.before : null, ghostS: lab.base, cmp: rot ? null : cmp, cmpRot: rot && cmp && !cmp.same, embers: embers };
  }

  // ---------- 入力 ----------
  function primary() {
    SND.init();
    if (V.card) V.card = null;
    if (V.overlay) return overlayPrimary();
    if (V.scene !== 'play') return;
    if (G.phase === 'ready') spin();
    else if (G.phase === 'spin') hurry();
    else if (G.phase === 'aim') fire();
  }
  function overlayPrimary() {
    const o = V.overlay; if (!o) return;
    if (V.time - o.t0 < 0.35) return;
    if (o.kind === 'intro') { V.overlay = null; F.dismissIntro(G); SND.click(); }
    else if (o.kind === 'chapter') { V.overlay = { kind: 'intro', t0: V.time }; SND.click(); }
    else if (o.kind === 'dawn') { if (V.time - o.t0 < 1.2) return; dawnNext(); }
    else if (o.kind === 'fail') { if (V.time - o.t0 > 1.0) { SND.click(); retryNight(); } }
    else if (o.kind === 'help' || o.kind === 'chart' || o.kind === 'settings') { V.overlay = null; SND.click(); }
  }
  function activate(it, p) {
    if (it.guard) { const last = V.lastAct[it.key] || -9; if (now() - last < 0.3) return; V.lastAct[it.key] = now(); }
    if (it.cb) { it.cb(p); return; }
    if (it.info) showCard(it.info, p);
  }
  function showCard(info, p) {
    V.card = { info: info, x: p.x, y: p.y, t0: V.time };
    SND.click();
  }
  function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    SND.init();
    V.ptrType = e.pointerType || 'mouse';
    if (e.pointerType === 'mouse' && e.button !== 0) { dropHeld(); return; }
    if (V.ptr) return;
    const p = pos(e);
    V.mouse = p;
    // 説明の札が出ていたら、まず閉じる（ボタンの上なら、そのまま押せる）
    let cardClosed = false;
    if (V.card) { V.card = null; cardClosed = true; }
    const it = hitItem(p);
    V.ptr = { id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y, key: it ? it.key : null, it: it, moved: false, swiped: 0, cardClosed: cardClosed };
    // 工房：マウスでコマをつかんで、別のコマへ落とすと入れ替わる（タッチはタップだけで操作する）
    if (e.pointerType === 'mouse' && V.scene === 'shop' && !V.shopUI.lab && it && it.key && it.key.startsWith('scell:') && G.shop && F.canMove(G) && (!G.shop.held || G.shop.held.kind === 'move')) {
      const [, c, i] = it.key.split(':').map(Number);
      V.ptr.dragFrom = { c: c, i: i };
    }
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  });
  cv.addEventListener('pointermove', (e) => {
    const p = pos(e);
    if (e.pointerType === 'mouse') { V.mouse = p; V.ptrType = 'mouse'; }
    const P = V.ptr;
    if (!P || P.id !== e.pointerId) return;
    P.x = p.x; P.y = p.y;
    const dx = p.x - P.sx, dy = p.y - P.sy;
    if (!P.moved && Math.hypot(dx, dy) > 12) P.moved = true;
    if (P.dragFrom && P.moved) V.drag = { c: P.dragFrom.c, i: P.dragFrom.i, x: p.x, y: p.y };
    if (P.it && P.it.swipe && P.moved) {
      const stepPx = P.it.stepPx || 40;
      const want = Math.trunc(-dy / stepPx);
      while (P.swiped < want) { P.it.swipe(1); P.swiped++; }
      while (P.swiped > want) { P.it.swipe(-1); P.swiped--; }
    }
    if (P.it && P.it.scroll && P.moved) { P.it.scroll(p.y - (P.ly == null ? P.sy : P.ly)); P.ly = p.y; }
  });
  function endPointer(e, cancel) {
    const P = V.ptr;
    if (!P || P.id !== e.pointerId) return;
    V.ptr = null;
    if (P.dragFrom && V.drag) {
      V.drag = null;
      if (cancel) return;
      const it2 = hitItem(pos(e));
      if (it2 && it2.key && it2.key.startsWith('scell:')) {
        const [, c, i] = it2.key.split(':').map(Number);
        if (c !== P.dragFrom.c || i !== P.dragFrom.i) {
          const h = G.shop.held;
          if (!(h && h.kind === 'move' && h.a.c === P.dragFrom.c && h.a.i === P.dragFrom.i)) { F.dropHeld(G); shopCell(P.dragFrom.c, P.dragFrom.i); }
          shopCell(c, i);
        }
      }
      return;
    }
    V.drag = null;
    if (cancel || P.moved) return;
    const p = pos(e);
    const it = hitItem(p);
    if (it && P.key && it.key === P.key) activate(it, p);
    else if (it && !P.key && it.cb) activate(it, p);
  }
  cv.addEventListener('pointerup', (e) => endPointer(e, false));
  cv.addEventListener('pointercancel', (e) => endPointer(e, true));
  cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') V.mouse = { x: -1, y: -1 }; });
  cv.addEventListener('contextmenu', (e) => { e.preventDefault(); });
  cv.addEventListener('wheel', (e) => { if (V.overlay && V.overlay.kind === 'help') { V.helpScroll += e.deltaY; e.preventDefault(); } }, { passive: false });
  function dropHeld() { if (G.shop && V.scene === 'shop') { F.dropHeld(G); V.shopUI.pend = null; } }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    V.ptrType = 'mouse';
    if (V.scene === 'shop' && V.shopUI.lab && !V.overlay) {
      if (k === ' ') { e.preventDefault(); labMain(); return; }
      if (k === 'enter') { e.preventDefault(); labShine(); return; }
      if (k === 'escape') { closeLab(); return; }
      const up = 'qwer'.indexOf(k), dn = 'asdf'.indexOf(k), hd = '1234'.indexOf(k);
      if (up >= 0) labNudge(up, 1); else if (dn >= 0) labNudge(dn, -1); else if (hd >= 0) labHold(hd);
      if (k !== 'm') return;
    }
    if (V.scene === 'shop' && !V.overlay && (e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) {
      e.preventDefault();
      if (k === 'z' && !e.shiftKey) shopUndoMove(); else shopRedoMove();
      return;
    }
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (V.scene === 'play' || V.overlay) primary();
      return;
    }
    if (k === 'm') { setMuted(!SND.muted); return; }
    if (k === 'escape') {
      if (V.card) V.card = null;
      else if (V.overlay && (V.overlay.kind === 'help' || V.overlay.kind === 'chart' || V.overlay.kind === 'settings')) V.overlay = null;
      else dropHeld();
      return;
    }
    if (V.scene !== 'play' || V.overlay) return;
    const up = 'qwer'.indexOf(k), dn = 'asdf'.indexOf(k), hd = '1234'.indexOf(k);
    if (up >= 0) nudge(up, 1); else if (dn >= 0) nudge(dn, -1); else if (hd >= 0) toggleHold(hd);
  });

  // ---------- 更新 ----------
  function update(dt) {
    V.time += dt;
    const t = V.time;
    if (V.timers.length) {
      const due = V.timers.filter(x => x.t <= t).sort((a, b) => a.t - b.t);
      V.timers = V.timers.filter(x => x.t > t);
      for (const d of due) d.fn();
    }
    if (V.scene === 'play' && G.S) {
      V.reels.forEach((vr, c) => {
        const tw = vr.tw; if (!tw) return;
        const p = clamp((t - tw.t0) / tw.dur, 0, 1), before = Math.floor(vr.posf);
        vr.posf = tw.from + (tw.to - tw.from) * (tw.lin ? p : tweenFn(p));
        if (tw.spin && Math.floor(vr.posf) !== before && (!V.lastTick || t - V.lastTick > 0.05)) { SND.tick(); V.lastTick = t; }
        if (p >= 1) { if (tw.spin) onStop(c); else { vr.posf = tw.to; vr.tw = null; } }
      });
      if (V.reachAt && t >= V.reachAt && G.phase === 'spin') { V.reachAt = null; V.reach = t; SND.reach(); }
    }
    if (V.scene === 'shop' && V.labV) {
      const LV = V.labV;
      LV.reels.forEach((vr, c) => {
        const tw = vr.tw; if (!tw) return;
        const p = clamp((t - tw.t0) / tw.dur, 0, 1), before = Math.floor(vr.posf);
        vr.posf = tw.from + (tw.to - tw.from) * (tw.lin ? p : tweenFn(p));
        if (tw.spin && Math.floor(vr.posf) !== before && (!V.lastTick || t - V.lastTick > 0.05)) { SND.tick(); V.lastTick = t; }
        if (p >= 1) {
          if (tw.spin) { vr.posf = V.lab.S.reels[c].pos; vr.tw = null; vr.bounce = t; SND.stop(c); if (LV.reels.every(x => !x.tw)) LV.phase = 'aim'; }
          else { vr.posf = tw.to; vr.tw = null; }
        }
      });
    }
    for (const v of V.ships) {
      v.alpha = Math.min(1, v.alpha + dt * 2.5);
      v.glow = Math.max(0, v.glow - dt * 1.4);
      if (v.target != null && v.state !== 'guided') v.dist += (v.target - v.dist) * Math.min(1, dt * 7);
      if (v.tShown != null) { v.shown += (v.tShown - v.shown) * Math.min(1, dt * 9); if (Math.abs(v.shown - v.tShown) < 0.05) { v.shown = v.tShown; v.tShown = null; } }
      if (v.tParts) for (let l = 0; l < 3; l++) v.shownParts[l] += (v.tParts[l] - v.shownParts[l]) * Math.min(1, dt * 9);
      if (v.state === 'guided') { const k = t - v.t0; if (k > 0.25) v.home = Math.min(1, (k - 0.25) / (v.type === 'liner' ? 2.2 : 1.05)); if (k > (v.type === 'liner' ? 2.6 : 1.4)) v.dead = true; }
      if (v.state === 'wreck' && t - v.t0 > 1.2) v.dead = true;
    }
    V.ships = V.ships.filter(v => !v.dead);
    V.pops = V.pops.filter(p => t - p.t0 < p.dur);
    V.parts = V.parts.filter(p => t - p.t0 < p.dur);
    V.shake = Math.max(0, V.shake - dt);
    V.lightning = Math.max(0, V.lightning - dt * 2.5);
    if (G.S && !V.holdDisp) {
      V.disp.coins += (G.S.coins - V.disp.coins) * Math.min(1, dt * 8); if (Math.abs(G.S.coins - V.disp.coins) < 0.5) V.disp.coins = G.S.coins;
      V.disp.stars += (G.S.stars - V.disp.stars) * Math.min(1, dt * 6); if (Math.abs(G.S.stars - V.disp.stars) < 0.5) V.disp.stars = G.S.stars;
    }
    if (G.S && V.scene === 'play' && moodOf(G.S.night) === 5 && V.dawn === 0 && Math.random() < dt * 0.09 && !QS.has('still')) { V.lightning = 1; SND.thunder(); }
    if (V.overlay && V.overlay.kind === 'dawn') V.dawn = clamp((t - V.overlay.t0) / 2.2, 0, 1);
    if (V.overlay && V.overlay.kind === 'intro' && t - V.overlay.t0 > 3.6) { V.overlay = null; F.dismissIntro(G); }
    if (V.overlay && V.overlay.kind === 'chapter' && t - V.overlay.t0 > 2.8) V.overlay = { kind: 'intro', t0: t };
    if (V.home) V.home = V.home.filter(b => t - b.t0 < 1.15);
    if (V.toast && t > V.toast.until) V.toast = null;
    if (V.card && t - V.card.t0 > 8) V.card = null;
    const nt = V.notices[0];
    if (nt) { if (nt.t0 == null && V.scene === 'play' && !V.overlay) nt.t0 = t; if (nt.t0 != null && t - nt.t0 > 9) V.notices.shift(); }
  }

  // ---------- 描画：海と灯台 ----------
  function cellView(cell) {
    if (cell._lag || cell._gull) return Object.assign({}, cell, { n: cell.n - (cell._lag || 0), gull: cell.gull || cell._gull });
    return cell;
  }
  function seaBottom(L) { return L.ctrl && L.mode === 'landscape' ? L.ctrl.y : L.sea.bottom; }
  function horizonOf(L) { return L.horizon != null ? L.horizon : L.laneY[0] - L.laneH * 0.55; }
  function drawSeaBack(L, night, t, dawn, x0) {
    const hz = horizonOf(L);
    const top = L.status && L.mode === 'portrait' ? L.status.y + L.status.h : 0;
    A.sky(g, V.W, hz, night, t, dawn, top, L.mode === 'portrait' && V.scene === 'play' ? V.W * 0.66 : null);
    A.sea(g, x0 || 0, hz, V.W, seaBottom(L) + 2, night, t, dawn);
  }
  // 照射窓の明るさ
  function windowGlow(L) {
    const out = [0.12, 0.12, 0.12];
    if (V.scene !== 'play') return [0.5, 0.5, 0.5];
    if (G.phase === 'aim' && V.pv) for (let l = 0; l < 3; l++) out[l] = V.pv.res.exits[l] > 0 ? 0.2 + Math.min(0.3, Math.log2(1 + V.pv.res.exits[l]) * 0.05) : 0.08;
    const b = V.beam;
    if (b && b.sea != null) for (let l = 0; l < 3; l++) { const p = b.ev.res.exits[l]; if (p > 0) out[l] = Math.max(0.6, 1 - (V.time - b.sea) * 0.4); }
    return out;
  }
  // 海路ごとの、光の届く区間（手前の舟から順に使われ、余りが後ろへ届く）
  function laneSegments(L, ln) {
    const segs = [];
    let x = L.beamX, p = ln.power;
    for (const h of ln.hits) {
      const v = vship(h.id); if (!v) continue;
      const sx = v.type === 'liner' ? (V.linerBow != null ? V.linerBow : shipPos(v).x) : shipPos(v).x - (v.type === 'twin' ? 30 : 12) * L.ss;
      if (sx > x) segs.push({ x1: x, x2: sx, p: p });
      x = Math.max(x, sx);
      if (h.swallowed != null) { p = 0; segs.push({ x1: x, x2: x, p: 0, stop: true }); break; }
      p -= h.take;
      if (p <= 0) break;
    }
    if (p > 0) segs.push({ x1: x, x2: L.laneX1 + 20, p: p });
    return segs;
  }
  function drawSeaBeams(L) {
    const t = V.time;
    if (V.scene !== 'play') return;
    if (G.phase === 'aim' && V.pv) {
      V.pv.hit.lanes.forEach((ln, l) => { if (ln.power > 0) for (const s of laneSegments(L, ln)) if (s.p > 0) A.seaBeam(g, s.x1, s.x2, L.laneY[l], s.p, 0.6, L.laneH, t, true); });
    } else if (V.beam && V.beam.sea != null) {
      const q = clamp((t - V.beam.sea) / 0.25, 0, 1), fade = 1;
      V.beam.ev.lanes.forEach((ln, l) => {
        if (ln.power <= 0) return;
        const segs = laneSegments(L, ln), end = L.beamX + (L.laneX1 + 20 - L.beamX) * q;
        for (const s of segs) if (s.p > 0 && s.x1 < end) A.seaBeam(g, s.x1, Math.min(s.x2, end), L.laneY[l], s.p, fade, L.laneH, t, false);
      });
    }
  }
  // 舟の見た目の位置（同じ海路で重なったら、少しずらして両方見えるようにする）
  function placeShips(L) {
    V.shipVis = {}; V.linerBow = null;
    const lanes = [[], [], []];
    const order = G.S ? G.S.ships.slice().sort((a, b) => a.dist - b.dist).map(s => s.id) : [];
    const rank = id => { const i = order.indexOf(id); return i < 0 ? 999 : i; };
    for (const v of V.ships) {
      let x = L.shipX(v.dist);
      if (v.state === 'guided' && v.home) x -= v.home * v.home * (x - L.reefX + 40 * L.ss);
      if (v.type === 'liner') { V.shipVis[v.id] = { x: x, y: L.laneY[1] }; V.linerBow = x - 170 * (L.laneH * 3 / 260) + 6; continue; }
      if (v.type === 'twin') { const l0 = v.lanes[0]; V.shipVis[v.id] = { x: x, y: L.laneY[l0] + L.laneH * 0.26, y2: L.laneY[l0 + 1] + L.laneH * 0.26 }; continue; }
      lanes[v.lane].push({ v: v, x: x, r: rank(v.id) });
    }
    for (let l = 0; l < 3; l++) {
      const arr = lanes[l].sort((a, b) => a.x - b.x || a.r - b.r);
      let prev = null;
      for (const s of arr) {
        let x = s.x, y = L.laneY[l] + L.laneH * 0.26;
        if (prev && Math.abs(x - prev.x) < L.stepW * 0.55 && s.v.state === 'sail' && prev.v.state === 'sail') { x = prev.x + L.stepW * 0.42; y -= L.laneH * 0.1; }
        V.shipVis[s.v.id] = { x: x, y: y };
        prev = { x: x, v: s.v };
      }
    }
  }
  function previewInfo() {
    const info = {};
    if (!(G.phase === 'aim' && V.pv)) return info;
    V.pv.hit.lanes.forEach((ln, l) => {
      for (const h of ln.hits) {
        const o = info[h.id] || (info[h.id] = { lanes: {} });
        o.lanes[l] = h;
        if (h.swallowed != null) o.swallow = true;
        if (h.take > 0) o.take = (o.take || 0) + h.take;
      }
    });
    return info;
  }
  // 同じ海路で光を待つ舟が 2 隻以上いるとき、見こみの光がどの順に・どれだけ配られるか（U3）。
  // 計算はしない：LR.hitLanes の結果（海路ごとの hits）を、灯台に近い順に読むだけ。
  //   返り値：海路ごとに null、または { info: { 舟の id: { k: 順番, arrive: 届く光, take: 使う光, after: 残りの必要量, swallowed, reached } } }
  function laneShares() {
    const out = [null, null, null];
    if (!(G.phase === 'aim' && V.pv)) return out;
    const ships = G.S.ships.slice().sort((a, b) => a.dist - b.dist);
    for (let l = 0; l < 3; l++) {
      const ln = V.pv.hit.lanes[l];
      if (!ln || ln.power <= 0) continue;
      const want = ships.filter(sh => sh.lanes ? (sh.lanes.indexOf(l) >= 0 && sh.parts[l] > 0) : sh.lane === l);
      if (want.length < 2) continue;
      const info = {};
      let p = ln.power, k = 0;
      for (const sh of want) {
        const h = ln.hits.find(x => x.id === sh.id);
        info[sh.id] = { k: ++k, arrive: h ? p : 0, take: h ? h.take : 0, after: h && h.after != null ? h.after : null, swallowed: !!(h && h.swallowed != null), reached: !!h };
        if (h) p = h.swallowed != null ? 0 : p - h.take;
      }
      out[l] = { info: info };
    }
    return out;
  }
  function shareText(si, v) {
    if (!si.reached) return T('share.none');
    if (si.swallowed) return T('share.fog');
    if (v.type === 'fog') return T('share.take', { n: I.big(si.take) });
    return si.after > 0 ? T('share.part', { n: I.big(si.take), m: I.big(si.after) }) : T('share.take', { n: I.big(si.take) });
  }
  // 札は灯台の絵より手前に描く（ひかり丸の札が灯台に隠れないように。U2）。ここでは舟を描き、札を描く関数を返す
  function drawShipsAndLabels(L, interactive) {
    const t = V.time, pinfo = previewInfo(), aim = G.phase === 'aim';
    const showDanger = V.scene === 'play' && (G.phase === 'aim' || G.phase === 'ready' || G.phase === 'spin');
    const list = V.ships.slice().sort((a, b) => (a.type === 'liner' ? -1 : 0) - (b.type === 'liner' ? -1 : 0) || a.lane - b.lane);
    const labels = [[], [], []];
    const shares = laneShares();
    for (const v of list) {
      const p = V.shipVis[v.id]; if (!p) continue;
      g.save(); g.globalAlpha = v.alpha;
      if (v.state === 'guided') g.globalAlpha = v.alpha * clamp(1.5 - (v.home || 0) * 1.5, 0, 1);
      let x = p.x, y = p.y;
      if (v.state === 'wreck') {
        const k = clamp((t - v.t0) / 0.8, 0, 1);
        if (t > v.t0) { g.translate(x, y); g.rotate(-0.5 * k); g.translate(-x, -y + k * 20 * L.ss); g.globalAlpha = 1 - k * 0.9; }
      }
      const will = aim && V.will[v.id], danger = v.danger && v.state === 'sail' && showDanger && !will;
      if (v.state === 'guided' && v.type !== 'liner') {
        const k = clamp((t - v.t0) / 1.2, 0, 1), len = L.stepW * (0.6 + k * 2.2);
        g.save(); g.globalCompositeOperation = 'lighter';
        const wg = g.createLinearGradient(x, 0, x + len, 0);
        wg.addColorStop(0, 'rgba(255,214,120,' + 0.55 * (1 - k * 0.6) + ')'); wg.addColorStop(1, 'rgba(255,200,100,0)');
        g.strokeStyle = wg; g.lineWidth = 3 * L.ss; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x + 8 * L.ss, y + 1); g.lineTo(x + len, y - 2); g.stroke();
        g.beginPath(); g.moveTo(x + 8 * L.ss, y + 3); g.lineTo(x + len * 0.8, y + 6); g.stroke();
        for (let i = 0; i < 4; i++) { const q = ((t * 1.3 + i * 0.25) % 1); g.fillStyle = 'rgba(255,240,190,' + (1 - q) * 0.8 + ')'; g.beginPath(); g.arc(x + q * len, y - 10 * L.ss - q * 14 * L.ss + Math.sin(i * 2 + t * 5) * 3, 1.8, 0, TAU); g.fill(); }
        g.restore();
      }
      if (v.type === 'liner') {
        const total = v.max * 3, left = v.parts[0] + v.parts[1] + v.parts[2];
        A.liner(g, x, L.laneY[0] - L.laneH * 0.62, L.laneY[2] + L.laneH * 0.5, L.ss, t, { lit: 1 - left / total, glow: v.glow, will: will, danger: danger });
      } else if (v.type === 'twin') {
        // 双胴船：二つの海路に一つずつ船体。満たした海路の船体から灯がともる
        const sp = v.shownParts || v.parts, l0 = v.lanes[0], ph = h => pinfo[v.id] && pinfo[v.id].lanes[h];
        const fin = h => (v.state === 'guided') || (sp[h] <= 0.5) || (aim && ph(h) && ph(h).after <= 0);
        A.twin(g, x, p.y, p.y2, L.ss, t, { lit1: v.state === 'guided' ? 1 : 1 - sp[l0] / v.max, lit2: v.state === 'guided' ? 1 : 1 - sp[l0 + 1] / v.max, done1: fin(l0), done2: fin(l0 + 1), glow: v.glow, will: will, danger: danger });
      } else if (v.type === 'flot') {
        const cur = v.shown != null ? v.shown : v.need;
        A.flot(g, x, y, L.ss * [0.92, 1, 1.08][v.lane], t, { left: v.state === 'guided' ? 0 : Math.ceil(cur / v.per - 1e-6), k: v.k, frac: 1 - (cur % v.per || (cur > 0 ? v.per : 0)) / v.per, glow: v.glow, will: will, danger: danger, gap: 15 / ([0.92, 1, 1.08][v.lane]) });
      } else {
        const lit = v.type === 'fog' ? 0 : 1 - (v.shown != null ? v.shown : v.need) / (v.max || 1);
        A.ship(g, v.type, x, y, L.ss * [0.92, 1, 1.08][v.lane], t, { lit: v.state === 'guided' ? 1 : lit, glow: v.glow, will: will, danger: danger });
      }
      g.restore();
      if (v.state !== 'sail') continue;
      // 札
      const pi = pinfo[v.id];
      if (v.type === 'liner' || v.type === 'twin') {
        // 双胴船・ひかり丸の札は海路ごとに 1 枚。満ちた海路は ✓、船ごと導けるときだけ金色にする（U4。片方だけ満ちても金色にしない）
        const ls = v.type === 'twin' ? v.lanes : [0, 1, 2];
        const filledL = l => v.parts[l] <= 0 || !!(aim && pi && pi.lanes[l] && pi.lanes[l].after <= 0);
        const nFilled = ls.filter(filledL).length;
        for (const l of ls) {
          const cur = v.shownParts ? v.shownParts[l] : v.parts[l], filled = filledL(l);
          const h = pi && pi.lanes[l];
          const after = h ? h.after : v.parts[l];
          const sh = shares[l] && shares[l].info[v.id];
          labels[l].push({ v: v, ax: v.type === 'twin' ? x : V.linerBow + 26 * L.ss, ay: v.type === 'twin' ? L.laneY[l] + L.laneH * 0.26 - 50 * L.ss : L.laneY[l] - L.laneH * 0.1, o: {
            num: filled ? '✓' : I.big(Math.ceil(cur)), frac: 1 - v.parts[l] / v.max, prev: h && h.take ? h.take / v.max : 0,
            will: will, half: filled && !will, danger: v.danger && showDanger && !filled && !will, short: T('short', { n: after }), tone: v.type === 'twin' ? 'twin' : 'liner',
            sub: sh && !filled ? shareText(sh, v) : (!filled && !will && nFilled > 0 && nFilled === ls.length - 1 ? T('multi.last') : null), ord: sh ? sh.k : 0 } });
        }
        if (interactive && v.type === 'twin') {
          const l0 = v.lanes[0], a = v.parts[l0], b = v.parts[l0 + 1];
          const need = a <= 0 ? T('ship.twinHalf', { a: T('lane', { l: l0 }), b: T('lane', { l: l0 + 1 }), n: b }) : b <= 0 ? T('ship.twinHalf', { a: T('lane', { l: l0 + 1 }), b: T('lane', { l: l0 }), n: a }) : T('ship.twinNeed', { a: T('lane', { l: l0 }), b: T('lane', { l: l0 + 1 }), n: a, m: b });
          item(x - 40 * L.ss, L.laneY[l0] - L.laneH * 0.35, 80 * L.ss, L.laneY[l0 + 1] - L.laneY[l0] + L.laneH * 0.7, { key: 'ship:' + v.id, info: { title: I.ship('twin'), desc: T('ship.twin.d') + ' ' + need + (v.danger ? T('ship.danger') : ''), kind: 'ship', type: 'twin' } });
        }
        continue;
      }
      const sk = L.ss * [0.92, 1, 1.08][v.lane];
      const o = { will: will, danger: danger };
      if (v.type === 'fog') {
        o.ge = true; o.num = v.thr; o.tone = 'fog';
        if (aim && pi && pi.swallow) { o.swallow = true; const sw = pi.lanes[v.lane].swallowed; o.short = T('short', { n: v.thr - sw }); }
        else if (aim && !will) o.short = T('short', { n: v.thr });
      } else {
        o.num = I.big(Math.ceil(v.shown != null ? v.shown : v.need));
        o.frac = 1 - v.need / v.max; o.tone = v.type === 'cargo' ? 'cargo' : v.type === 'flot' ? 'flot' : null;
        if (v.type === 'flot') {
          // 船団：この照射で港へ帰る小舟の数（U1。予報の「救える」と同じ数え方）
          const back = aim && pi && pi.lanes[v.lane] ? pi.lanes[v.lane].boats || 0 : 0, left = Math.ceil(v.need / v.per - 1e-6);
          o.sub = back > 0 ? T('flot.back', { n: left, k: back }) : T('flot.left', { n: left, p: v.per });
        }
        if (aim && pi && pi.take) o.prev = pi.take / v.max;
        o.short = T('short', { n: aim && pi ? pi.lanes[v.lane].after : v.need });
      }
      const sh = shares[v.lane] && shares[v.lane].info[v.id];
      if (sh) { o.ord = sh.k; if (!o.sub) o.sub = shareText(sh, v); }
      labels[v.lane].push({ v: v, ax: x, ay: y - 58 * sk, o: o });
      if (interactive) {
        const d = I.ship(v.type);
        item(x - 34 * sk, y - 62 * sk, 68 * sk, 70 * sk, { key: 'ship:' + v.id, info: { title: d, desc: T('ship.' + v.type + '.d') + (v.type === 'fog' ? ' ' + T('ship.thr', { n: v.thr }) : v.type === 'flot' ? ' ' + T('ship.flotNeed', { n: v.need, k: Math.ceil(v.need / v.per - 1e-6), p: v.per }) : ' ' + T('ship.need', { n: v.need })) + (v.danger ? T('ship.danger') : ''), kind: 'ship', type: v.type } });
      }
    }
    if (interactive) for (const v of list) if (v.type === 'liner' && v.state === 'sail') {
      const p = V.shipVis[v.id];
      item(V.linerBow, L.laneY[0] - L.laneH * 0.5, p.x - V.linerBow + 160 * L.ss, L.laneH * 3, { key: 'ship:' + v.id, info: { title: I.ship('liner'), desc: T('ship.liner.d') + (v.danger ? T('ship.danger') : ''), kind: 'ship', type: 'liner' } });
    }
    // 札の重なりをほどく：同じ海路の札は、左から順に横へ押し出し、舟と細い線でつなぐ。灯台の絵の上には置かない（U2）
    const k = clamp(L.ss * 1.15, 0.85, 1.3), fsz = Math.max(12, 15 * k), lh = fsz * 1.55;
    const minX = L.tower.cx + L.tower.w * 0.62;
    const placed = [];
    for (let l = 0; l < 3; l++) {
      const arr = labels[l].sort((a, b) => a.ax - b.ax);
      let right = -1e9;
      for (const lb of arr) {
        A.font(g, fsz, 800);
        const w = Math.max(fsz * 2.1, g.measureText((lb.o.ge ? '≥' : '') + lb.o.num).width + fsz * 0.9 + (lb.o.will || lb.o.danger || lb.o.swallow ? fsz * 0.95 : 0));
        let cx = Math.max(lb.ax, right + w / 2 + 3, minX + w / 2);
        cx = Math.min(cx, L.laneX1 - w / 2 - 2);
        placed.push({ lb: lb, cx: cx, w: w, l: l });
        right = cx + w / 2;
      }
    }
    return () => drawLabels(L, placed, shares, k, lh);
  }
  function drawLabels(L, placed, shares, k, lh) {
    const t = V.time, nt = activeNotice();
    // 双胴船・ひかり丸：同じ船の札どうしを点線でつなぐ（U4）
    const byShip = {};
    for (const p of placed) if (p.lb.v.lanes) (byShip[p.lb.v.id] = byShip[p.lb.v.id] || []).push(p);
    for (const id in byShip) {
      const ps = byShip[id].sort((a, b) => a.l - b.l);
      if (ps.length < 2) continue;
      g.save(); g.strokeStyle = ps[0].lb.v.type === 'twin' ? 'rgba(216,176,255,0.8)' : 'rgba(255,214,140,0.65)'; g.lineWidth = 2; g.setLineDash([4, 3]);
      g.beginPath();
      for (let i = 0; i < ps.length - 1; i++) { g.moveTo(ps[i].cx, ps[i].lb.ay); g.lineTo(ps[i + 1].cx, ps[i + 1].lb.ay - lh); }
      g.stroke(); g.restore();
    }
    shareChips(L, shares, k);
    for (const p of placed) {
      const l = p.l;
      if (Math.abs(p.cx - p.lb.ax) > 4) { g.strokeStyle = 'rgba(240,210,150,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.cx, p.lb.ay - 2); g.lineTo(p.lb.ax, p.lb.ay + 10 * k); g.stroke(); }
      const r = A.shipLabel(g, p.cx, p.lb.ay, k, t, p.lb.o);
      if (nt && nt.kind === 'ship' && nt.type === p.lb.v.type && (p.lb.v.type === 'liner' ? l === 0 : p.lb.v.type === 'twin' ? l === p.lb.v.lanes[0] : true)) {
        const ns = Math.max(10, 10.5 * k), str = T('new.tag'), tw = A.measure(g, str, ns, 900) + ns;
        const ny = r.y - ns * 1.45 + Math.sin(t * 5) * 1.5, nx = Math.min(p.cx, L.laneX1 - tw / 2 - 2);
        A.rr(g, nx - tw / 2, ny, tw, ns * 1.3, ns * 0.65); g.fillStyle = '#ffcf5a'; g.fill();
        A.text(g, str, nx, ny + ns * 0.68, ns, '#3a2206', 'center', 900);
      }
      if (p.lb.o.ord) ordBadge(r, p.lb.o.ord, k);
    }
  }
  // 光を受ける順番の印（札の左上）
  function ordBadge(r, n, k) {
    const s = Math.max(9, 10 * k), cx = r.x + 2, cy = r.y + 1;
    g.beginPath(); g.arc(cx, cy, s * 0.66, 0, TAU); g.fillStyle = '#bdf0ff'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#0a1630'; g.stroke();
    A.text(g, String(n), cx, cy + 0.5, s * 0.92, '#0a1630', 'center', 900);
  }
  // 同じ海路の舟それぞれに届く光の量を、海の光の上（舟の手前）に小さく出す（U3）
  function shareChips(L, shares, k) {
    const s = Math.max(10, 11 * k);
    for (let l = 0; l < 3; l++) {
      const sl = shares[l]; if (!sl) continue;
      for (const id in sl.info) {
        const si = sl.info[id], v = vship(+id);
        if (!si.reached || !v) continue;
        const bow = v.type === 'liner' ? (V.linerBow != null ? V.linerBow : shipPos(v).x) : shipPos(v).x - (v.type === 'twin' ? 42 : 34 * [0.92, 1, 1.08][l]) * L.ss;
        const str = I.big(si.arrive), w = A.measure(g, str, s, 900) + s * 0.9;
        const cx = Math.max(L.beamX + w / 2 + 2, bow - w / 2 - 3), cy = L.laneY[l];
        A.rr(g, cx - w / 2, cy - s * 0.72, w, s * 1.44, s * 0.6); g.fillStyle = 'rgba(8,14,32,0.86)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,230,160,0.8)'; g.stroke();
        A.text(g, str, cx, cy, s, '#fff1c4', 'center', 900);
      }
    }
  }
  // 港へ帰る船団の小舟（光に包まれて、灯台の側へ）
  function drawHomeBoats(L) {
    if (!V.home || !V.home.length) return;
    const t = V.time;
    for (const b of V.home) {
      const k = (t - b.t0) / 1.1;
      if (k < 0) continue;
      const e = k * k, x = b.x - e * (b.x - L.reefX + 30 * L.ss) * 0.9, y = b.y - Math.sin(k * Math.PI) * 6 * L.ss;
      g.save(); g.globalAlpha = clamp(1.4 - k * 1.4, 0, 1);
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x, y - 10 * b.s, 1, x, y - 10 * b.s, 34 * b.s); gr.addColorStop(0, 'rgba(255,226,150,0.85)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y - 10 * b.s, 34 * b.s, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
      A.ship(g, 'boat', x, y, b.s, t, { lit: 1 });
      g.restore();
    }
  }
  function drawSeaWorld(L, interactive, night, dawn) {
    const t = V.time;
    drawSeaBack(L, night, t, dawn, L.mode === 'landscape' && V.scene === 'play' ? L.mach.x + L.mach.w : 0);
    A.laneMarks(g, L, t);
    const dangerLane = [false, false, false];
    if (V.scene === 'play') for (const v of V.ships) if (v.danger && v.state === 'sail' && !V.will[v.id]) { if (v.type === 'liner') dangerLane[0] = dangerLane[1] = dangerLane[2] = true; else dangerLane[v.lane] = true; }
    for (let l = 0; l < 3; l++) A.reef(g, L.reefX, L.laneY[l] + L.laneH * 0.3, L.ss * 0.9, t, dangerLane[l] && (G.phase === 'aim' || G.phase === 'ready'), l * 7 + 3);
    placeShips(L);
    drawSeaBeams(L);
    const drawLabelsNow = drawShipsAndLabels(L, interactive);
    drawHomeBoats(L);
    A.weather(g, V.W, seaBottom(L), night, t, dawn, 0);
    // 灯台
    const b = V.beam;
    let shaft = 0;
    if (b && b.pipe != null && L.mode === 'portrait') shaft = clamp((t - b.pipe) / pipeTime(), 0, 1) * (b.sea == null ? 1 : clamp(1 - (t - b.sea) * 1.5, 0, 1));
    A.lighthouse(g, L.tower, t, { glow: windowGlow(L), shaft: shaft });
    drawLabelsNow();
    if (interactive) item(L.tower.cx - L.tower.w * 0.6, L.laneY[0] - L.laneH * 0.5, L.tower.w * 1.3, L.laneH * 3, { key: 'tower', info: { title: T('help.play')[0][0], desc: T('help.play')[0][1] } });
  }

  // ---------- 描画：灯室の装置 ----------
  const CACHE = new Map();
  function cached(key, x, y, w, h, fn) {
    let c = CACHE.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(w * V.dpr)); c.height = Math.max(1, Math.ceil(h * V.dpr));
      const cg = c.getContext('2d');
      cg.setTransform(V.dpr, 0, 0, V.dpr, -x * V.dpr, -y * V.dpr);
      fn(cg);
      if (CACHE.size > 24) CACHE.clear();
      CACHE.set(key, c);
    }
    g.drawImage(c, x, y, w, h);
  }
  function drawPipes(L, t, beam) {
    // 灯室の出口から、灯台の窓（実験室では受光柱）へ光を運ぶ管
    const b = beam;
    const prog = b && b.pipe != null ? clamp((t - b.pipe) / pipeTime(), 0, 1) : -1;
    for (let r = 0; r < 3; r++) {
      const pts = pipePath(L, r);
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.strokeStyle = 'rgba(30,18,6,0.95)'; g.lineWidth = 6; g.stroke();
      g.strokeStyle = r === 1 ? '#c99a46' : '#b0843a'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(255,236,180,0.35)'; g.lineWidth = 1.2; g.stroke();
      // 継ぎ目に海路の色の帯
      for (let i = 1; i < pts.length - 1; i++) { A.rivet(g, pts[i][0], pts[i][1], 2.6); g.fillStyle = A.rgba(C.lane[r], 0.9); g.beginPath(); g.arc(pts[i][0], pts[i][1], 1.3, 0, TAU); g.fill(); }
      if (prog >= 0 && b.ev.res.exits[r] > 0) {
        // 光の粒が管を進む
        const len = pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
        let d = len * prog;
        let px = pts[0][0], py = pts[0][1];
        for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= sl) { const k = sl ? d / sl : 0; px = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k; py = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k; break; } d -= sl; px = pts[i][0]; py = pts[i][1]; }
        g.save(); g.globalCompositeOperation = 'lighter';
        g.strokeStyle = 'rgba(255,226,150,' + (prog < 1 ? 0.9 : 0.5) + ')'; g.lineWidth = 3;
        g.beginPath(); let acc = 0, done = false;
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length && !done; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + sl >= len * prog) { g.lineTo(px, py); done = true; } else g.lineTo(pts[i][0], pts[i][1]); acc += sl; }
        g.stroke();
        const gr = g.createRadialGradient(px, py, 1, px, py, 12); gr.addColorStop(0, 'rgba(255,250,220,0.95)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, 12, 0, TAU); g.fill();
        g.restore();
      }
    }
  }
  function pipePath(L, r) {
    const ex = L.exitX + L.exitR * 1.1, ey = L.rowY(r);
    if (L.mode === 'landscape') {
      const hw = L.tower.w * 0.5 * (0.84 + 0.3 * ((ey - L.laneY[0]) / Math.max(1, L.laneY[2] - L.laneY[0])) * 0.5);
      return [[ex, ey], [L.tower.cx - hw - 4, ey]];
    }
    const rx = L.mx + L.mw - Math.max(4, L.padX * 0.35) - (2 - r) * 5;
    const hy = L.mach.y + 4 + r * 5;
    const tx = L.tower.cx - 6 + r * 6;
    return [[ex, ey], [rx, ey], [rx, hy], [tx, hy], [tx, L.mach.y - 6]];
  }
  function drawBeamPaths(L, res, upto, alpha, dashed, S, tint) {
    S = S || G.S;
    const n = res.cols.length, ex = L.exitX - L.exitR * 1.05;
    const q0 = clamp(upto, 0, 1);
    const sx = L.srcX + L.srcW * 0.3;
    if (q0 > 0) for (let r = 0; r < 3; r++) A.beamLine(g, sx, L.rowY(r), A.lerp(sx, L.cx(0), q0), L.rowY(r), S.src, alpha, dashed, tint);
    for (let c = 0; c < res.cols.length; c++) {
      const q = clamp(upto - (c + 1), 0, 1); if (q <= 0) break;
      // 集光器：上下の段の光が、列に入るところで集光器の段へ寄り集まる
      for (const m of res.cols[c].merges || []) { const x0 = L.cx(c) - L.cellW * 0.42; A.beamLine(g, x0, L.rowY(m.from), A.lerp(x0, L.cx(c), Math.min(1, q * 2)), A.lerp(L.rowY(m.from), L.rowY(m.to), Math.min(1, q * 2)), m.p, alpha, dashed, tint); }
      for (let r = 0; r < 3; r++) {
        const lk = res.cols[c].links[r]; if (lk.o <= 0) continue;
        for (const to of lk.to) {
          const x1 = L.cx(c), y1 = L.rowY(r), x2 = c < n - 1 ? L.cx(c + 1) : ex, y2 = L.rowY(to);
          A.beamLine(g, x1, y1, A.lerp(x1, x2, q), A.lerp(y1, y2, q), lk.o, alpha, dashed, tint);
        }
      }
    }
  }
  // 本番の灯室を描くための材料
  function playModel() {
    return { S: G.S, offs: G.offs, holds: G.holds, heldSpin: G.heldSpin, vreels: V.reels, phase: G.phase,
      pv: G.phase === 'aim' && V.pv ? V.pv.res : null, beam: V.beam, canNudge: G.phase === 'aim', holdRow: G.phase === 'ready',
      onNudge: nudge, onHold: toggleHold, keyP: '', flashP: '', reach: V.reach,
      canFlip: G.phase === 'aim' && !!LR.RULES.rot, onFlip: flipMirror, flipTip: V.flipTip,
      flipSet: V.beam ? V.beam.flipSet : new Set((G.flips || []).map(f => f.c + ':' + f.i)) };
  }
  function drawMachine(L, interactive, M) {
    M = M || playModel();
    const t = V.time, S = M.S, n = S.reels.length;
    cached('mach:' + V.lkey, L.mach.x, L.mach.y, L.mach.w, L.mach.h, (cg) => A.machineBack(cg, L, 0));
    // 光源
    for (let r = 0; r < 3; r++) A.burner(g, L.srcX, L.rowY(r), Math.min(L.srcW * 1.1, L.cellH * 0.62), t, 0.8 + S.src * 0.1);
    // リール
    const zrows = M.pv ? M.pv.zoro : [];
    S.reels.forEach((reel, c) => {
      const vr = M.vreels[c], x = L.colX(c), len = reel.strip.length, w = L.cellW, h = L.cellH;
      let posf = vr.posf;
      const bd = t - vr.bounce; if (bd < 0.5) posf += -0.09 * Math.exp(-9 * bd) * Math.cos(26 * bd);
      const base = Math.floor(posf), frac = posf - base, spinning = vr.tw && vr.tw.spin;
      const top = L.Y0 - L.peek, bot = L.Y0 + 3 * h + L.peek;
      g.save(); g.beginPath(); g.rect(x - 2, top, w + 4, bot - top); g.clip();
      g.fillStyle = '#0a1226'; g.fillRect(x, top, w, bot - top);
      for (let k = -1; k <= 4; k++) {
        const idx = mod(base + k, len), cell = reel.strip[idx], y = L.Y0 + (k - frac) * h;
        if (y > bot || y + h < top) continue;
        const f = V.flashes[M.flashP + c + ':' + idx], fl = f != null ? clamp(1 - (t - f) / 0.45, 0, 1) : 0;
        let shown = cellView(cell);
        const row = k - (frac > 0.5 ? 1 : 0);
        // 鏡の回転：回した鏡は逆向きの絵（刻印＝工房で決めた向きも小さく残す）。回せる鏡には軸のつまみ。押した直後は板が回る
        let hl = null, tipRing = false;
        if (!spinning && LR.isMirror(shown.t)) {
          const fk = M.flashP + c + ':' + idx, at = V.flipAnim[fk];
          if (M.flipSet && M.flipSet.has(c + ':' + idx)) { shown = Object.assign({}, shown, { t: shown.t === 'up' ? 'down' : 'up', flipped: true, home: shown.t }); hl = '#ff9a3c'; }
          // 回る前の向きが、端の段で光を通す向き（板が水平）だったか
          if (at != null && t - at < 0.24) shown = Object.assign({}, shown, { rotP: (t - at) / 0.24, rotFromEdge: (shown.t === 'up' && row === 2) || (shown.t === 'down' && row === 0) });
          if (M.canFlip && row >= 0 && row <= 2 && !cell.gull) shown = Object.assign({}, shown, { knob: true });
          if (M.flipTip && M.flipTip.c === c && M.flipTip.r === row && !shown.flipped) { hl = 'rgba(255,226,140,' + (0.75 + 0.25 * Math.sin(t * 6)) + ')'; tipRing = true; }
        }
        // 上の段の上向きの鏡・下の段の下向きの鏡は、光をまっすぐ通す（ルールどおりの絵にする。回した鏡は回したあとの向きで）
        if (!spinning && ((shown.t === 'up' && row === 0) || (shown.t === 'down' && row === 2))) shown = Object.assign({}, shown, { edge: true });
        A.cell(g, shown, x, y + 1, w, h - 2, t, { flash: fl, hl: hl });
        // 初めての案内：回すと良くなる鏡に、脈打つ金の輪
        if (tipRing) { g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,214,110,' + (0.5 + 0.5 * Math.sin(t * 6)) + ')'; A.rr(g, x + 3, y + 4, w - 6, h - 8, 7); g.stroke(); g.restore(); }
      }
      if (spinning) {
        const p = clamp((t - vr.tw.t0) / vr.tw.dur, 0, 1);
        if (p < 0.85) { g.fillStyle = 'rgba(12,20,44,0.42)'; g.fillRect(x, top, w, bot - top); g.fillStyle = 'rgba(255,220,160,0.06)'; for (let k = 0; k < 4; k++) g.fillRect(x + w * (0.2 + k * 0.2), top, 2, bot - top); }
      }
      // 胴の丸み（上下の暗がり）
      let gr = g.createLinearGradient(0, top, 0, L.Y0 + h * 0.15); gr.addColorStop(0, 'rgba(4,7,16,0.92)'); gr.addColorStop(1, 'rgba(4,7,16,0)');
      g.fillStyle = gr; g.fillRect(x, top, w, L.Y0 + h * 0.15 - top);
      gr = g.createLinearGradient(0, L.Y0 + 3 * h - h * 0.15, 0, bot); gr.addColorStop(0, 'rgba(4,7,16,0)'); gr.addColorStop(1, 'rgba(4,7,16,0.92)');
      g.fillStyle = gr; g.fillRect(x, L.Y0 + 3 * h - h * 0.15, w, bot - (L.Y0 + 3 * h - h * 0.15));
      g.restore();
      const held = M.holds[c] || M.heldSpin[c];
      A.reelFrame(g, x, L.Y0, w, 3 * h, L.peek, held, t);
      const gr0 = Math.max(5, Math.min(L.cellW * 0.11, 11));
      A.gear(g, x + 3, top - 3, gr0, 8, posf * 0.9, '#b8893a', 0.34);
      A.gear(g, x + w - 3, bot + 3, gr0, 8, -posf * 0.9, '#b8893a', 0.34);
      if (held) { const ls = fs(L, 12, 10); A.plate(g, x + w / 2 - ls * 2.2, L.Y0 + 2, ls * 4.4, ls * 1.5, ls * 0.5, { tone: 'brass', lw: 1 }); A.icon(g, 'lock', x + w / 2 - ls * 1.1, L.Y0 + 2 + ls * 0.75, ls * 1.1, '#3a2206'); A.text(g, T('btn.hold'), x + w / 2 + ls * 0.55, L.Y0 + 2 + ls * 0.78, ls * 0.85, '#3a2206', 'center', 900, { maxW: ls * 2.4 }); }
      // 押せる場所（部品の説明、上下になぞってずらす）
      if (interactive) {
        for (let r = 0; r < 3; r++) {
          const cell = LR.cellAt(reel, r, M.offs[c]);
          const flip = M.canFlip && LR.canFlip(cell) ? () => M.onFlip(c, r) : null;
          item(x, L.Y0 + r * h, w, h, { key: M.keyP + 'cell:' + c + ':' + r, info: cellInfo(cell, !!flip), cb: flip, guard: !!flip, swipe: M.canNudge ? (d) => M.onNudge(c, d) : null, stepPx: Math.max(28, h * 0.55) });
        }
      }
    });
    // ゾロ目になる段
    for (const r of zrows) {
      const x0 = L.colX(0) - 4, x1 = L.colX(n - 1) + L.cellW + 4, y = L.rowY(r) - L.cellH / 2;
      g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,214,110,' + (0.6 + 0.4 * Math.sin(t * 6)) + ')'; A.rr(g, x0, y, x1 - x0, L.cellH, 10); g.stroke(); g.restore();
    }
    // 光の道（実験室では、変更前の光路をうすく重ねる）
    if (M.ghost && !M.ghostSame) drawBeamPaths(L, M.ghost, 99, 0.55, true, M.ghostS, 'rgba(170,205,255,');
    if (M.phase === 'spin') {
      let k = 0; while (k < n && !M.vreels[k].tw) k++;
      if (k > 0) { const res = LR.compute(LR.windowOf(S, M.offs).slice(0, k), S.src); drawBeamPaths(L, res, k + 1, 0.7, true, S); }
    } else if (M.beam) drawBeamPaths(L, M.beam.ev.res, (t - M.beam.t0) / STEP, 1, false, S);
    else if (M.pv) drawBeamPaths(L, M.pv, 99, 0.85, true, S);
    // 種火に入る光（実験室）
    if (M.embers) for (const e of M.embers) {
      const ex = L.cx(e.c), ey = L.rowY(e.r) - L.cellH * 0.5 + 2, s2 = fs(L, 11, 9.5);
      const str = (I.lang === 'ja' ? '入' : I.lang === 'ko' ? '들어옴 ' : 'in ') + e.p + (e.grow ? ' ▲' : '');
      const tw = A.measure(g, str, s2, 900) + s2 * 0.9;
      A.rr(g, ex - tw / 2, ey, tw, s2 * 1.45, s2 * 0.5); g.fillStyle = e.grow ? 'rgba(20,70,40,0.92)' : 'rgba(10,16,30,0.9)'; g.fill();
      g.lineWidth = 1; g.strokeStyle = e.grow ? '#8dffb4' : 'rgba(200,220,255,0.5)'; g.stroke();
      A.text(g, str, ex, ey + s2 * 0.74, s2, e.grow ? '#b6ffc8' : C.cream, 'center', 900);
    }
    // 管と出口
    drawPipes(L, t, M.beam);
    let vals = null, hot = 0;
    if (M.beam && M.beam.exit != null) { vals = M.beam.sea != null || M.beam.pipe != null ? M.beam.ev.res.exits : M.beam.ev.res.raw; hot = clamp(1 - (t - M.beam.exit) / 1.2, 0.35, 1); }
    else if (M.pv && M.phase !== 'spin') vals = M.pv.exits;
    for (let r = 0; r < 3; r++) {
      A.exitLens(g, L.exitX, L.rowY(r), L.exitR, vals ? vals[r] : null, { lane: r, hot: vals && vals[r] > 0 ? hot : 0 });
      if (interactive) item(L.exitX - L.exitR, L.rowY(r) - L.exitR, L.exitR * 2, L.exitR * 2, { key: M.keyP + 'exit:' + r, info: { title: T('lane', { l: r }) + (vals && vals[r] != null ? '　' + T('exit.val', { n: vals[r] }) : ''), desc: T('tip.aim0') } });
    }
    // ゾロ目・リーチの札
    const plateY = L.btnUpY - 2;
    if (M.pv && M.pv.zoro.length && M.phase !== 'spin') {
      const str = T('fc.zoro', { n: M.pv.zmul }), s = fs(L, 14, 12);
      const w = A.measure(g, str, s, 900) + s * 1.4;
      // 倍率の桁が増えても画面の右端からはみ出さないように寄せる
      const px = Math.min(L.exitX - w / 2 - 4, V.W - (V.safe.r || 0) - w - 4);
      A.plate(g, px, plateY - s * 1.6, w, s * 1.5, s * 0.5, { tone: 'brass', lw: 1 });
      A.text(g, str, px + w / 2, plateY - s * 0.85, s, '#3a1c02', 'center', 900);
    }
    if (M.reach && M.phase === 'spin') {
      const s = fs(L, 16, 13) + 2 * Math.sin(t * 20);
      A.text(g, T('reach'), L.exitX - 6, plateY - s * 0.9, s, C.gold, 'center', 900, { stroke: '#3a1a08', glow: 'rgba(255,190,80,0.8)' });
    }
    // ▲▼・固定
    for (let c = 0; c < n; c++) {
      const x = L.colX(c), w = L.cellW, keyU = 'QWER'[c], keyD = 'ASDF'[c];
      const offs = M.offs[c];
      const up = { x: x, y: L.btnUpY, w: w, h: L.btnH };
      button(M.keyP + 'up:' + c, up, { kind: 'key', icon: 'up', iconSize: Math.min(w, L.btnH) * 0.55, disabled: !M.canNudge, r: 8, guard: false, info: { title: T('nudge.t'), desc: M.keyP ? T('lab.nudge.d') : T('nudge.d', { up: 1, key: keyU }) } }, () => M.onNudge(c, 1));
      if (offs > 0) offBadge(L, x + w - 4, L.btnUpY + 4, '▲' + offs);
      if (!M.keyP && V.nudgeTip && V.nudgeTip.c === c) { const b = V.nudgeTip.d > 0 ? up : { x: x, y: L.btnDnY, w: w, h: L.btnH }, a = 0.55 + 0.4 * Math.sin(V.time * 6); g.save(); g.shadowColor = 'rgba(255,214,110,' + a + ')'; g.shadowBlur = 16; g.lineWidth = 3; g.strokeStyle = 'rgba(255,226,140,' + a + ')'; A.rr(g, b.x - 2, b.y - 2, b.w + 4, b.h + 4, 10); g.stroke(); g.restore(); }
      const dn = { x: x, y: L.btnDnY, w: w, h: L.btnH };
      if (M.holdRow) {
        const hd = M.holds[c];
        button(M.keyP + 'hold:' + c, dn, { kind: hd ? 'brass' : 'dark', active: hd, label: hd ? T('btn.held') : T('btn.hold'), icon: hd ? 'lock' : 'unlock', size: fs(L, 13, 11), r: 8, info: { title: T('hold.t'), desc: T('hold.d', { key: c + 1 }) } }, () => M.onHold(c));
      } else {
        button(M.keyP + 'dn:' + c, dn, { kind: 'key', icon: 'down', iconSize: Math.min(w, L.btnH) * 0.55, disabled: !M.canNudge, r: 8, info: { title: T('nudge.t'), desc: M.keyP ? T('lab.nudge.d') : T('nudge.d', { up: 0, key: keyD }) } }, () => M.onNudge(c, -1));
        if (offs < 0) offBadge(L, x + w - 4, L.btnDnY + 4, '▼' + (-offs));
      }
    }
  }
  function offBadge(L, x, y, str) {
    const s = fs(L, 12, 11);
    const w = A.measure(g, str, s, 900) + s * 0.8;
    A.rr(g, x - w, y - 2, w, s * 1.4, s * 0.5); g.fillStyle = '#ffcf5a'; g.fill(); g.strokeStyle = '#3a2206'; g.lineWidth = 1; g.stroke();
    A.text(g, str, x - w / 2, y - 2 + s * 0.72, s, '#3a2206', 'center', 900);
  }
  function cellInfo(cell, flip) {
    if (cell.gull) return { title: T('gull'), desc: T('gull.d') + (LR.RULES.rot && LR.isMirror(cell.t) ? ' ' + T('rot.gull') : ''), kind: 'part', cell: cell };
    if (flip) return { title: I.comp(cell.t) + (I.lang === 'ja' ? '　' : ' — ') + T('rot.tap'), desc: T('comp.' + cell.t + '.d'), kind: 'part', cell: cell };
    let extra = '';
    if (cell.t === 'flame') extra = T('comp.now.add', { n: cell.lv });
    if (cell.t === 'ember') extra = T('comp.now.add', { n: cell.n });
    if (cell.t === 'lens') extra = T('comp.now.mul', { n: cell.lv + 1 });
    return { title: I.comp(cell.t), desc: T('comp.' + cell.t + '.d') + extra, kind: 'part', cell: cell };
  }

  // ---------- 描画：操作の帯・上の帯 ----------
  function hintText() {
    const S = G.S, n = S.night, t = S.turn;
    if (G.phase === 'ready') {
      if (n === 1 && t === 0) return [T('tip.title'), T('tip.spin')];
      if (n === 1 && t === 3) return [T('tip.title'), T('tip.hold')];
      if (S.ships.some(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01)) return [T('tip.danger.t'), T('tip.danger.ready')];
      return [T('tip.sea.t'), T('tip.sea', { n: S.sched.length + S.ships.length })];
    }
    if (G.phase === 'spin') return ['', T('tip.spinning')];
    if (G.phase === 'aim') {
      if (n === 1 && t === 0) return [T('tip.title'), T('tip.aim0')];
      if (n === 1 && t === 1) return [T('tip.title'), T('tip.aim1')];
      if (V.nudgeTip) return [T('tip.nudge.t'), T('tip.nudge', { dir: '' }) + (V.nudgeTip.save ? ' ' + T('tip.nudge.save') : '')];
      // 鏡の回転：回した・戻した・窓の外へ出て戻った、の直後の案内。初回の案内
      const fn = V.flipNote;
      if (fn && V.time - fn.t0 < 4) return flipHint(fn);
      if (V.flipTip) return [T('tip.rot.t'), T('tip.rot', { free: rotFreeText() })];
      if (G.flips.length) return [T('rot.now.t', { n: G.flips.length }), T('rot.now')];
      const miss = S.ships.filter(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01 && !V.will[sh.id]);
      if (miss.length) return [T('tip.danger.t'), T('tip.danger.aim')];
      return [T('tip.aim.t'), T('tip.aim', { w: Object.keys(V.will).length })];
    }
    return null;
  }
  // ゼンマイの段。xMax：同じ段の右に並ぶ見通しの札（救える・危ない）の左端。返り値は、次に描く「無料の回転」の印の位置
  function drawSprings(L, r, xMax) {
    const S = G.S, u = L.u;
    const used = G.phase === 'aim' ? F.usedTokens(G) : G.phase === 'ready' ? G.holds.filter(Boolean).length : 0;
    const land = L.mode === 'landscape';
    const n = S.maxTokens, wind = S.wind && S.tokens < S.maxTokens, free = freeFlipShown();
    const rad0 = Math.min(r.h * 0.38, (land ? 15 : 12) * u + 2), lim = Math.min(r.x + r.w + rad0, xMax);
    const lab = land ? fs(L, 15, 11) : fs(L, 12, 10.5);
    // 要る幅（rad を 1 とした長さ。下の描き方と同じ）：ばね n 個 ＋ 巻きかけの印 ＋ 無料の回転の印（鏡の絵だけ）
    const units = 2.3 * n + (free ? (wind ? 5.04 : 3.19) : (wind ? 1.95 : -0.3));
    let rad = rad0, lw = Math.min(A.measure(g, T('spring.short'), lab, 700), r.w * 0.34) + 8;
    // 狭い縦長の画面でばねが多いと、見通しの札に重なっていた（v0.3 から）。まず、ばねを少し（3/4 まで）小さくする。
    // それでも入らなければ「ゼンマイ」の文字を省き、さらに足りなければ、ばねを小さくする（数は減らさない）
    if (r.x + lw + rad * units > lim) {
      const fit = (lim - r.x - lw) / units;
      if (fit >= rad0 * 0.75) rad = fit;
      else { lw = 0; rad = Math.max(7, Math.min(rad0, (lim - r.x) / units)); }
    }
    if (lw) A.text(g, T('spring.short'), r.x, r.y + r.h * 0.5, lab, 'rgba(246,236,214,0.8)', 'left', 700, { maxW: r.w * 0.34 });
    let x = r.x + lw + rad;
    for (let i = 0; i < n; i++) {
      const on = i < S.tokens, spent = on && i >= S.tokens - used;
      if (spent) g.globalAlpha = 0.6 + 0.3 * Math.sin(V.time * 8);
      A.springKey(g, x, r.y + r.h / 2, rad, spent ? 'used' : on ? 'on' : 'off', 1, V.time);
      g.globalAlpha = 1;
      x += rad * 2.3;
    }
    // 巻きかけ（まだ使えない）は、別の小さな印で見せる。「巻きかけ」の文字は、入る幅のときだけ
    if (wind) {
      const wx = x + rad * 0.2, wy = r.y + r.h / 2;
      g.strokeStyle = 'rgba(255,201,77,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(wx, wy, rad * 0.75, 0, TAU); g.stroke();
      g.strokeStyle = C.gold; g.beginPath(); g.arc(wx, wy, rad * 0.75, -Math.PI / 2, Math.PI / 2); g.stroke();
      const hs = fs(L, 10.5, 9.5), tw = A.measure(g, T('spring.half'), hs, 700);
      if (wx + rad * 1.9 + tw + (free ? rad * 2.2 : 0) <= lim) {
        A.text(g, T('spring.half'), wx + rad * 1.0, wy, hs, 'rgba(255,214,120,0.85)', 'left', 700);
        x = wx + rad * 1.0 + tw + rad * 0.9;
      } else x = wx + rad * 1.65;
    }
    item(r.x, r.y, r.w, r.h, { key: 'springs', info: { title: T('spring.t'), desc: T('spring.d') + ' ' + T('spring.ready', { n: S.tokens - used }) } });
    return { x: x - rad * 0.4, rad: rad, lim: lim };
  }
  // 「無料の回転」の印を出す場面か（回転のルールがあり、夜の狙い・回す前後で、鏡を持っているとき）
  function freeFlipShown() {
    const RU = LR.RULES.rot;
    if (!RU || !RU.free || V.scene !== 'play' || !G.S || !(G.phase === 'aim' || G.phase === 'ready' || G.phase === 'spin')) return false;
    return G.S.reels.some(reel => reel.strip.some(c => LR.isMirror(c.t)));   // 鏡を持っていないあいだは出さない
  }
  // 「無料の回転」の印：この照射で、あと何個の鏡を無料で回せるか（回すと消え、戻すと点く）
  function drawFreeFlip(L, x0, r, rad, lim) {
    if (!freeFlipShown()) return;
    const RU = LR.RULES.rot;
    const left = Math.max(0, RU.free - (G.phase === 'aim' ? G.flips.length : 0)), on = left > 0;
    const s = rad * 1.9, cy = r.y + r.h / 2, x = x0 + rad * 0.5;
    const ls = fs(L, 10.5, 9.5);
    let lab = T('rot.freeMark', { n: RU.free > 1 ? left : '' }), w = s + A.measure(g, lab, ls, 800) + rad * 0.9;
    if (x + w > lim) { lab = ''; w = s * 1.1; }   // 文字が入らない幅では、鏡の印だけにする
    if (x + w > lim + 1) return;   // それも入らない幅では出さない（ばねを小さくして場所を空けるので、ふつうは起きない）
    g.save();
    A.rr(g, x, cy - s * 0.55, w, s * 1.1, s * 0.55); g.fillStyle = on ? 'rgba(70,40,10,0.75)' : 'rgba(20,24,40,0.55)'; g.fill();
    g.lineWidth = 1; g.strokeStyle = on ? '#ffb15c' : 'rgba(246,236,214,0.3)'; g.stroke();
    g.globalAlpha = on ? 1 : 0.4;
    A.part(g, LR.cell('up'), x + s * 0.55, cy, s * 0.95, V.time);
    if (lab) A.text(g, lab, x + s * 1.05, cy + 0.5, ls, on ? '#ffd9a0' : 'rgba(246,236,214,0.7)', 'left', 800);
    g.restore();
    item(x, cy - s * 0.55, w, s * 1.1, { key: 'freeFlip', info: { title: T('rot.freeT'), desc: T('rot.freeD', { free: rotFreeText() }) + ' ' + T(on ? 'rot.freeOn' : 'rot.freeOff') } });
  }
  // 回転の値段の文（設定 RULES.rot から作る。数字を文に直書きしない）
  function rotFreeText() {
    const RU = LR.RULES.rot; if (!RU) return '';
    return RU.free ? T('rot.price.free', { k: RU.free, n: RU.cost }) : T('rot.price.paid', { n: RU.cost });
  }
  function flipHint(fn) {
    if (fn.kind === 'on') return [T('rot.on.t'), (fn.lab ? T('rot.lab') : fn.price ? T('rot.paid', { n: fn.price }) : T('rot.free')) + ' ' + T('rot.on')];
    if (fn.kind === 'off') return [T('rot.off.t'), T('rot.off')];
    return [T('rot.cancel.t'), T('rot.cancel', { n: fn.n })];
  }
  function forecast() {
    const S = G.S;
    let save = 0, risk = 0;
    if (G.phase === 'aim' && V.pv) {
      // 救える舟は 1 隻ずつ数える（船団は帰る小舟の数。照射の結果の boats と同じ数え方。U1）
      save = F.saveCount(V.pv.hit);
      risk = S.ships.filter(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01 && !V.will[sh.id]).length;
      return { save: save, risk: risk, zoro: V.pv.res.zoro.length ? V.pv.res.zmul : 0, aim: true };
    }
    risk = S.ships.filter(sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01).length;
    return { save: null, risk: risk, zoro: 0, aim: false };
  }
  // 返り値：いちばん左に描いた札の左端（何も描かなければ r の右端）
  function drawForecast(L, r) {
    if (!r) return Infinity;
    const f = forecast(), s = L.mode === 'landscape' ? Math.min(r.h * 0.5, fs(L, 15, 10.5)) : fs(L, 12.5, 10.5);
    let x = r.x + r.w;
    const chip = (str, col, bg, icon) => {
      const w = A.measure(g, str, s, 800) + s * (icon ? 2.3 : 1.2);
      x -= w;
      A.rr(g, x, r.y + (r.h - s * 1.9) / 2, w, s * 1.9, s * 0.95); g.fillStyle = bg; g.fill(); g.lineWidth = 1; g.strokeStyle = col; g.stroke();
      if (icon) A.icon(g, icon, x + s * 0.95, r.y + r.h / 2, s * 1.05, col, { ink: '#1a0604' });
      A.text(g, str, x + (icon ? s * 1.7 : s * 0.6), r.y + r.h / 2 + 0.5, s, col, 'left', 800);
      x -= 6;
    };
    if (f.risk) chip(T('fc.risk', { n: f.risk }), '#ff8a66', 'rgba(70,14,8,0.75)', 'warn');
    if (f.aim) chip(T('fc.save', { n: f.save }), f.save ? '#ffd36a' : 'rgba(246,236,214,0.6)', f.save ? 'rgba(60,40,6,0.7)' : 'rgba(20,24,40,0.6)', 'ship');
    return x;
  }
  function drawControls(L) {
    const c = L.ctrl, t = V.time;
    // 帯の背景：真鍮の縁と、暗い木
    const gr = g.createLinearGradient(0, c.y, 0, V.H); gr.addColorStop(0, '#1e140c'); gr.addColorStop(1, '#0e0905');
    g.fillStyle = gr; g.fillRect(0, c.y, V.W, V.H - c.y);
    g.fillStyle = A.brassGrad(g, 0, c.y, V.W, 4); g.fillRect(0, c.y, V.W, 3);
    for (let k = 0; k < 8; k++) A.rivet(g, (k + 0.5) * V.W / 8, c.y + 1.5, 1.6);
    const sr = L.springs, fc = L.fc;
    const fcX = drawForecast(L, fc);
    // ゼンマイと「無料の回転」の印は、同じ段に並ぶ見通しの札（救える・危ない）に重ならない幅に収める
    const sameRow = fc && fc.y < sr.y + sr.h && sr.y < fc.y + fc.h;
    const sp = drawSprings(L, sr, sameRow ? fcX - 4 : Infinity);
    drawFreeFlip(L, sp.x, sr, sp.rad, sp.lim);
    // 案内
    const h = L.hint;
    let title = '', desc = '';
    // 鏡を回した・戻した・取り消した直後の知らせは、はじめて見る船の案内より先に出す（4 秒だけ。押した手ごたえを返す）。
    // マウスで指している部品の説明よりも、押した直後の 2.5 秒は先に出す
    const fresh = G.phase === 'aim' && V.flipNote && V.time - V.flipNote.t0 < 4;
    const hv = V.ptrType === 'mouse' && V.hover && V.hover.info && !(fresh && V.time - V.flipNote.t0 < 2.5) ? V.hover.info : null;
    const nt = fresh ? null : activeNotice();
    if (hv) { title = hv.title; desc = hv.desc; }
    else if (nt) {
      title = T('new.t') + (I.lang === 'ja' ? '：' : ': ') + (nt.kind === 'gull' ? T('gull') : I.ship(nt.type));
      desc = nt.kind === 'gull' ? T('new.gull') : T('ship.' + nt.type + '.d');
      item(h.x, h.y, h.w, h.h, { key: 'notice', cb: () => { V.notices.shift(); SND.click(); } });
    }
    else { const hh = hintText(); if (hh) { title = hh[0]; desc = hh[1]; } }
    if (L.mode === 'landscape') {
      A.rr(g, h.x, h.y, h.w, h.h, 10); g.fillStyle = 'rgba(8,12,28,0.55)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(214,170,90,0.4)'; g.stroke();
      const pad = 10 * Math.min(1.4, L.u + 0.2);
      let ty = h.y + pad;
      if (L.fcInHint) { drawForecast(L, { x: h.x + pad, y: h.y + 2, w: h.w - pad * 2, h: Math.min(26, h.h * 0.4) }); ty = h.y + Math.min(26, h.h * 0.4) + 2; }
      if (title && h.h > 60) { A.text(g, title, h.x + pad, ty + fs(L, 14, 12) * 0.6, fs(L, 14, 12), C.gold, 'left', 800, { maxW: h.w - pad * 2 }); ty += fs(L, 14, 12) * 1.35; }
      if (desc) A.paraFit(g, desc, h.x + pad, ty, h.w - pad * 2, h.y + h.h - ty - 4, fs(L, 14.5, 11), 10, C.cream);
    } else {
      g.save(); g.beginPath(); g.rect(h.x - 2, h.y - 2, h.w + 4, h.h + 4); g.clip();
      if (desc) {
        let ty = h.y;
        const sz = fs(L, 12.5, 11);
        if (title && h.h > sz * 3.6) { A.text(g, title, h.x, ty + sz * 0.6, sz * 0.92, C.gold, 'left', 800); ty += sz * 1.25; }
        else if (nt) {
          const tw = A.measure(g, title, sz, 800) + 6;
          A.text(g, title, h.x, ty + sz * 0.7, sz, C.gold, 'left', 800);
          A.paraFit(g, desc, h.x + tw, ty, h.w - tw, h.y + h.h - ty, sz, 10, C.cream);
          desc = '';
        }
        if (desc) A.paraFit(g, desc, h.x, ty, h.w, h.y + h.h - ty, sz, 10, C.cream);
      }
      g.restore();
    }
    // リール表
    const cb = L.chartBtn, wide = cb.w > 96 && cb.w > cb.h * 1.6;
    button('chart', cb, { kind: 'dark', icon: 'chart', label: wide ? T('btn.chart') : null, sub: !wide && cb.h >= 52 ? T('btn.chart') : null, iconSize: Math.min(cb.w, cb.h) * (wide ? 0.4 : 0.42), size: fs(L, 13, 11), info: { title: T('btn.chart'), desc: T('chart.d') } }, () => { V.overlay = { kind: 'chart', t0: V.time }; SND.click(); });
    // 主ボタン
    const ph = G.phase;
    const lab = { ready: T('btn.spin'), spin: T('btn.stop'), aim: T('btn.shine') }[ph];
    const tone = ph === 'spin' ? 'copper' : ph === 'aim' ? 'gold' : 'gold';
    button('main', L.mainBtn, { kind: 'primary', tone: tone, label: lab || T('btn.wait'), disabled: !lab || !!V.overlay, pulse: ph === 'aim', size: Math.min(L.mainBtn.h * 0.38, fs(L, 24, 17)), sub: lab && V.ptrType === 'mouse' && L.mainBtn.h > 54 ? T('btn.key') : null, subK: 0.5, r: 14 }, primary);
  }
  function drawStatus(L, opts) {
    const s = L.status, S = G.S, u = L.u;
    const gr = g.createLinearGradient(0, 0, 0, s.y + s.h); gr.addColorStop(0, 'rgba(4,7,18,0.92)'); gr.addColorStop(1, 'rgba(4,7,18,0.62)');
    if (L.mode === 'portrait') { g.fillStyle = gr; g.fillRect(0, 0, V.W, s.y + s.h); g.fillStyle = A.brassGrad(g, 0, s.y + s.h - 2, V.W, 2); g.fillRect(0, s.y + s.h - 1.5, V.W, 1.5); }
    else {
      g.fillStyle = gr; g.fillRect(0, 0, L.mach.x + L.mach.w, s.y + s.h);
      const gr2 = g.createLinearGradient(0, 0, 0, s.y + s.h); gr2.addColorStop(0, 'rgba(4,7,18,0.75)'); gr2.addColorStop(1, 'rgba(4,7,18,0)');
      g.fillStyle = gr2; g.fillRect(L.mach.x + L.mach.w, 0, V.W, s.y + s.h);
    }
    const cy = s.y + s.h / 2, pad = Math.round(clamp(s.w * 0.025, 8, 20));
    // 右：設定・あそびかた（・音）
    const bs = Math.min(s.h - 6, 46);
    let rx = s.x + s.w - pad;
    const icoBtn = (key, icon, cb, info) => { rx -= bs; button(key, { x: rx, y: cy - bs / 2, w: bs, h: bs }, { kind: 'ghost', icon: icon, iconSize: bs * 0.56, info: info }, cb); rx -= 4; };
    icoBtn('settings', 'gear', () => { V.overlay = { kind: 'settings', t0: V.time }; V.settingsArm = 0; SND.click(); }, { title: T('set.t'), desc: '' });
    icoBtn('help', 'help', () => { V.overlay = { kind: 'help', t0: V.time }; V.helpScroll = 0; SND.click(); }, { title: T('help.t'), desc: '' });
    if (L.mode === 'landscape') icoBtn('sound', SND.muted ? 'mute' : 'sound', () => setMuted(!SND.muted), { title: T('hud.sound'), desc: T('hud.sound.d') });
    // 左：何夜目か
    const nameSz = fs(L, L.mode === 'portrait' ? 15 : 19, 13);
    const left = S.sched.length + S.ships.length;
    let lx = s.x + pad;
    if (L.mode === 'portrait') {
      const nightW = clamp(s.w * 0.27, 84, 150);
      A.text(g, I.night(S.night), lx, cy - nameSz * 0.42, nameSz, C.cream, 'left', 900, { serif: true, maxW: nightW });
      A.text(g, T('night.' + S.night) + (S.hard ? ' · ' + T('night.hard') : ''), lx, cy + nameSz * 0.62, fs(L, 10.5, 9.5), 'rgba(246,236,214,0.7)', 'left', 700, { maxW: nightW });
      item(lx, s.y, nightW, s.h, { key: 'nightInfo', info: { title: I.night(S.night) + ' ' + T('night.' + S.night), desc: T('ch.label', { n: LR.chapterOf(S.night).n }) + ' 「' + T('ch.' + LR.chapterOf(S.night).n) + '」 ' + T('night.' + S.night + '.d') + ' ' + T('hud.left', { n: left }) } });
      lx += nightW + 4;
    } else {
      const str = I.night(S.night) + ' ' + T('night.' + S.night) + (S.hard ? ' (' + T('night.hard') + ')' : '');
      const w0 = Math.min(A.measure(g, str, nameSz, 900, true), L.mach.w * 0.62);
      A.text(g, str, lx, cy, nameSz, C.cream, 'left', 900, { serif: true, maxW: L.mach.w * 0.62 });
      A.text(g, T('ch.label', { n: LR.chapterOf(S.night).n }) + ' · ' + T('hud.night', { n: S.night }) + ' · ' + T('hud.left', { n: left }), lx + w0 + 14, cy + 1, fs(L, 13, 11), 'rgba(246,236,214,0.75)', 'left', 700, { maxW: Math.max(60, L.mach.x + L.mach.w - (lx + w0 + 14) - 8) });
      lx = L.tower.cx + L.tower.w * 1.2;
    }
    // 信頼・貨幣・星明かり
    const land = L.mode === 'landscape';
    const hs = land ? fs(L, 22, 16) : fs(L, 17, 15);
    let x = !land ? lx : Math.max(lx, rx - (hs * 3.6 + 250 * u));
    for (let i = 0; i < 3; i++) A.trust(g, x + hs * 0.55 + i * hs * 1.12, cy, hs, i < S.hearts, V.time);
    item(x, s.y, hs * 3.4, s.h, { key: 'trust', info: { title: T('hud.trust'), desc: T('hud.trust.d') } });
    x += hs * 3.6 + 4;
    const ns = land ? fs(L, 20, 14) : fs(L, 15, 13);
    A.coin(g, x + ns * 0.5, cy, ns * 0.5);
    const cstr = String(Math.round(V.disp.coins));
    A.text(g, cstr, x + ns * 1.15, cy + 1, ns, '#ffd166', 'left', 800);
    const cw = ns * 1.25 + A.measure(g, cstr, ns, 800);
    item(x, s.y, cw, s.h, { key: 'coins', info: { title: T('hud.coins'), desc: T('hud.coins.d') } });
    x += cw + ns * 0.7;
    A.star(g, x + ns * 0.5, cy, ns * 0.52);
    // 狭い画面で桁が多いときは「万」（k）で縮める。正確な値は、押したときの説明に出す
    const smax = Math.max(20, rx - x - ns * 1.3);
    let sstr = String(Math.round(V.disp.stars));
    if (V.disp.stars >= 10000 && A.measure(g, sstr, ns * 0.8, 800) > smax) sstr = I.big(V.disp.stars);
    A.text(g, sstr, x + ns * 1.15, cy + 1, ns, '#fff3a8', 'left', 800, { maxW: smax });
    item(x, s.y, ns * 1.2 + Math.min(smax, A.measure(g, sstr, ns, 800)), s.h, { key: 'stars', info: { title: T('hud.stars') + '　' + Math.round(S.stars), desc: T('hud.stars.d') } });
    if (L.mode === 'portrait') {
      // のこりの舟（海の右上）
      const str = T('ch.label', { n: LR.chapterOf(S.night).n }) + ' · ' + T('hud.night', { n: S.night }) + '　' + T('hud.left', { n: left }), sz = fs(L, 11.5, 10.5);
      const w = A.measure(g, str, sz, 800) + sz * 1.2, yy = L.sea.y + 6;
      A.rr(g, L.x1 - w - 6, yy, w, sz * 1.7, sz * 0.85); g.fillStyle = 'rgba(6,10,24,0.6)'; g.fill();
      A.text(g, str, L.x1 - 6 - w / 2, yy + sz * 0.88, sz, 'rgba(246,236,214,0.85)', 'center', 800);
    }
  }
  function drawPops() {
    const t = V.time;
    for (const p of V.parts) {
      const k = (t - p.t0) / p.dur, x = p.x + p.vx * (t - p.t0), y = p.y + p.vy * (t - p.t0) + (p.gull ? 0 : 120 * (t - p.t0) * (t - p.t0));
      g.globalAlpha = Math.max(0, 1 - k);
      if (p.gull) { g.save(); g.translate(x, y); A.gull(g, p.s || 70, t * 6); g.restore(); }
      else { g.fillStyle = p.col; g.beginPath(); g.arc(x, y, p.r * (1 - k * 0.5), 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const p of V.pops) {
      const k = (t - p.t0) / p.dur, sc = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15) * 0.5);
      g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      A.font(g, p.size * sc, 800);
      const hw = g.measureText(p.str).width / 2 + 4;
      A.text(g, p.str, clamp(p.x, hw, V.W - hw), p.y - k * 24, p.size * sc, p.col, 'center', 800, { stroke: 'rgba(8,12,30,0.85)' });
    }
    g.globalAlpha = 1;
  }
  function drawBanner(L) {
    const b = V.banner; if (!b) return;
    const k = (V.time - b.t0) / b.dur; if (k >= 1) { V.banner = null; return; } if (k < 0) return;
    const sc = k < 0.12 ? 0.5 + k / 0.12 * 0.6 : 1.1 - Math.min(0.1, (k - 0.12));
    const portrait = L.mode === 'portrait';
    const cx = portrait ? (L.beamX + V.W) / 2 : (L.sea.x + V.W) / 2 + L.tower.w * 0.3;
    const cy = portrait ? L.sea.y + (L.laneY[0] - L.laneH * 0.5 - L.sea.y) * 0.55 + 4 : L.laneY[0] - L.laneH * 0.95;
    g.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const big = fs(L, (portrait ? 40 : 56) * (b.small ? 0.72 : 1), 24) * sc;
    A.text(g, b.str, cx, cy, big, C.gold, 'center', 900, { stroke: '#3a1a08', sw: big * 0.12, serif: true, glow: 'rgba(255,190,80,0.9)', blur: 24, maxW: portrait ? (V.W - L.beamX) * 0.95 : (V.W - L.sea.x) * 0.8 });
    if (b.sub) A.text(g, b.sub, cx, cy + big * 0.78, big * 0.42, '#fff', 'center', 800, { stroke: '#3a1a08' });
    g.globalAlpha = 1;
  }
  function drawToast(L) {
    const tt = V.toast; if (!tt) return;
    const a = clamp((tt.until - V.time) / 0.3, 0, 1) * clamp((V.time - tt.t0) / 0.15, 0, 1);
    const sz = fs(L, 14, 12);
    const maxW = Math.min(V.W - 40, 520 * L.u);
    const lines = A.wrap(g, tt.str, maxW - sz * 2, sz, 700);
    const w = Math.min(maxW, Math.max(...lines.map(l => A.measure(g, l, sz, 700))) + sz * 2), h = lines.length * sz * 1.4 + sz * 1.1;
    const cx = L.mode === 'portrait' ? V.W / 2 : ((L.sea ? L.sea.x : 0) + V.W) / 2;
    const y = L.mode === 'portrait' ? (L.sea.bottom - h - 8) : (L.ctrl.y - h - 10);
    g.globalAlpha = a;
    A.rr(g, cx - w / 2, y, w, h, h * 0.3); g.fillStyle = tt.warn ? 'rgba(60,14,10,0.92)' : 'rgba(10,16,36,0.92)'; g.fill();
    g.lineWidth = 1.5; g.strokeStyle = tt.warn ? '#ff8a66' : C.brass; g.stroke();
    lines.forEach((ln, i) => A.text(g, ln, cx, y + sz * 0.55 + sz * 0.7 + i * sz * 1.4, sz, C.cream, 'center', 700));
    g.globalAlpha = 1;
  }
  // はじめて見る舟・カモメのひとこと（操作の帯の案内欄に出し、海はふさがない）
  function activeNotice() { const nt = V.notices[0]; return nt && nt.t0 != null && !V.overlay ? nt : null; }
  function drawNotice(L) {
    const nt = V.notices[0];
    if (!nt || nt.t0 == null || V.overlay || !L.noticeCard) return;
    const k = clamp((V.time - nt.t0) / 0.3, 0, 1) * clamp((nt.t0 + 9 - V.time) / 0.4, 0, 1);
    const sz = fs(L, 13, 11.5);
    const w = Math.min(V.W - 24, 460 * L.u), x = L.mode === 'portrait' ? (V.W - w) / 2 : (L.sea.x + V.W) / 2 - w / 2;
    const title = nt.kind === 'gull' ? T('gull') : I.ship(nt.type);
    const desc = nt.kind === 'gull' ? T('new.gull') : T('ship.' + nt.type + '.d');
    const iconW = sz * 4.2;
    const lines = A.wrap(g, desc, w - iconW - sz * 1.6, sz, 500);
    const h = Math.max(iconW * 0.9, sz * 2.2 + lines.length * sz * 1.4 + sz * 0.6);
    const y = L.mode === 'portrait' ? L.sea.y + 6 : L.status.y + L.status.h + 6;
    g.globalAlpha = k;
    A.panel(g, x, y, w, h, { r: 12 });
    g.save(); g.beginPath(); g.rect(x + 6, y + 6, iconW, h - 12); g.clip();
    if (nt.kind === 'gull') { g.save(); g.translate(x + 6 + iconW / 2, y + h / 2); A.gull(g, iconW * 0.8, V.time); g.restore(); }
    else if (nt.type === 'liner') A.liner(g, x + 6 + iconW * 0.75, y + h * 0.18, y + h * 0.95, 0.4, V.time, {});
    else A.ship(g, nt.type, x + 6 + iconW / 2, y + h * 0.78, iconW / 110, V.time, { lit: 0.5 });
    g.restore();
    const tx = x + iconW + sz * 0.9;
    A.text(g, T('new.t'), tx, y + sz * 1.0, sz * 0.8, C.gold, 'left', 800);
    A.text(g, title, tx + A.measure(g, T('new.t'), sz * 0.8, 800) + 8, y + sz * 1.0, sz * 1.1, C.cream, 'left', 900, { maxW: w - iconW - sz * 6 });
    lines.forEach((ln, i) => A.text(g, ln, tx, y + sz * 2.3 + i * sz * 1.4, sz, 'rgba(246,236,214,0.9)', 'left', 500));
    g.globalAlpha = 1;
    item(x, y, w, h, { key: 'notice', cb: () => { V.notices.shift(); SND.click(); } });
  }
  // 部品や舟の説明の札（タップで出る）
  function drawCard(L) {
    const cd = V.card; if (!cd) return;
    const sz = fs(L, 13.5, 12);
    const w = Math.min(V.W - 20, 380 * L.u);
    const hasIcon = cd.info.kind === 'part' || cd.info.kind === 'ship';
    const iconW = hasIcon ? sz * 4 : 0;
    const lines = A.wrap(g, cd.info.desc || '', w - iconW - sz * 1.8, sz, 500);
    const h = Math.max(iconW + 12, sz * 2.4 + lines.length * sz * 1.42 + sz * 0.5);
    let x = clamp(cd.x - w / 2, 10, V.W - w - 10);
    let y = cd.y - h - 18; if (y < 8) y = cd.y + 22; y = clamp(y, 8, V.H - h - 8);
    const k = clamp((V.time - cd.t0) / 0.15, 0, 1);
    g.globalAlpha = k;
    A.panel(g, x, y, w, h, { r: 12 });
    if (hasIcon) {
      g.save(); g.beginPath(); g.rect(x + 6, y + 6, iconW, h - 12); g.clip();
      if (cd.info.kind === 'part') A.cell(g, cd.info.cell, x + 10, y + (h - iconW) / 2, iconW - 8, iconW - 8, V.time);
      else if (cd.info.type === 'liner') A.liner(g, x + 6 + iconW * 0.8, y + h * 0.2, y + h * 0.9, 0.4, V.time, {});
      else A.ship(g, cd.info.type, x + 6 + iconW / 2, y + h * 0.75, iconW / 105, V.time, { lit: 0.5 });
      g.restore();
    }
    const tx = x + iconW + sz * 0.9;
    A.text(g, cd.info.title, tx, y + sz * 1.15, sz * 1.15, C.gold, 'left', 900, { maxW: w - iconW - sz * 2 });
    lines.forEach((ln, i) => A.text(g, ln, tx, y + sz * 2.55 + i * sz * 1.42, sz, C.cream, 'left', 500));
    g.globalAlpha = 1;
  }

  function drawPlay() {
    const S = G.S, n = S.reels.length;
    const L = layout();
    const t = V.time;
    g.save();
    if (V.shake > 0 && !QS.has('still')) g.translate((Math.random() - 0.5) * V.shake * 12, (Math.random() - 0.5) * V.shake * 12);
    drawSeaWorld(L, !V.overlay, moodOf(S.night), V.dawn);
    drawMachine(L, !V.overlay, playModel());
    g.restore();
    if (V.lightning > 0) { g.fillStyle = 'rgba(220,230,255,' + V.lightning * 0.3 + ')'; g.fillRect(0, 0, V.W, V.H); }
    drawControls(L);
    drawStatus(L);
    drawPops();
    drawBanner(L);
    drawNotice(L);
    drawToast(L);
    drawCard(L);
    if (V.overlay) drawOverlay(L);
    void n; void t;
  }

  // ---------- 重ねる画面 ----------
  function dim(a) { g.fillStyle = 'rgba(3,5,14,' + a + ')'; g.fillRect(0, 0, V.W, V.H); }
  function overlayArea(L) {
    // 夜の導入・夜明け・失敗は、海の上に出す
    if (!L.sea || !L.status || !L.ctrl || !L.mach) return { x: V.safe.l + 10, y: V.safe.t + 10, w: V.W - V.safe.l - V.safe.r - 20, h: V.H - V.safe.t - V.safe.b - 20 };
    if (L.mode === 'portrait') return { x: L.x0 + 10, y: L.sea.y + 8, w: L.w - 20, h: L.sea.h + L.mach.h * 0.6 };
    return { x: L.sea.x + 10, y: L.status.y + L.status.h + 8, w: V.W - L.sea.x - 20 - (V.W - L.x1), h: L.ctrl.y - L.status.y - L.status.h - 16 };
  }
  function drawOverlay(L) {
    const o = V.overlay, t = V.time, k = clamp((t - o.t0) / 0.4, 0, 1);
    V.items.length = 0;
    const R = overlayArea(L);
    if (o.kind === 'intro') {
      dim(0.4 * k);
      g.globalAlpha = k;
      const cx = R.x + R.w / 2, cy = R.y + R.h * 0.42;
      const big = clamp(Math.min(R.w * 0.13, R.h * 0.2), 30, 86);
      A.text(g, I.night(G.S.night), cx, cy - big * 0.95, big * 0.42, C.gold, 'center', 800, { stroke: '#0a1024', serif: true });
      A.text(g, T('night.' + G.S.night), cx, cy, big, C.cream, 'center', 900, { stroke: '#0a1024', sw: big * 0.12, serif: true, maxW: R.w * 0.95 });
      A.para(g, T('night.' + G.S.night + '.d'), cx, cy + big * 0.85, R.w * 0.9, big * 0.3, '#fff', big * 0.42, { align: 'center', weight: 600 });
      if (G.S.hard) A.text(g, T('night.hard'), cx, cy - big * 1.6, big * 0.3, '#ff9a7a', 'center', 800, { stroke: '#0a1024' });
      drawShipForecast(R, cx, cy + big * 2.05, big);
      g.globalAlpha = 1;
      item(0, 0, V.W, V.H, { key: 'introTap', cb: overlayPrimary });
    } else if (o.kind === 'chapter') {
      dim(0.55 * k);
      g.globalAlpha = k;
      const cx = R.x + R.w / 2, cy = R.y + R.h * 0.44;
      const big = clamp(Math.min(R.w * 0.11, R.h * 0.17), 28, 76);
      const rise = (1 - k) * 18;
      A.text(g, T('ch.label', { n: o.ch }), cx, cy - big * 1.05 + rise, big * 0.42, C.gold, 'center', 800, { stroke: '#0a1024', serif: true });
      A.text(g, T('ch.' + o.ch), cx, cy + rise, big, C.cream, 'center', 900, { stroke: '#0a1024', sw: big * 0.12, serif: true, maxW: R.w * 0.95, glow: 'rgba(255,190,80,0.45)', blur: 24 });
      A.para(g, T('ch.' + o.ch + '.d'), cx, cy + big * 0.9 + rise, R.w * 0.9, big * 0.34, '#fff', big * 0.46, { align: 'center', weight: 600 });
      // 章の飾り：五つの灯（いまの章まで点る）
      for (let i = 1; i <= 5; i++) { const x = cx + (i - 3) * big * 0.62, y = cy - big * 1.75 + rise; g.fillStyle = i <= o.ch ? C.gold : 'rgba(246,236,214,0.22)'; g.beginPath(); g.arc(x, y, big * 0.09, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
      item(0, 0, V.W, V.H, { key: 'chapterTap', cb: overlayPrimary });
    } else if (o.kind === 'dawn') {
      dim(0.25 * k);
      if (t - o.t0 > 0.8) {
        const a = clamp((t - o.t0 - 0.8) / 0.5, 0, 1); g.globalAlpha = a;
        const last = G.S.night >= LR.NIGHTS.length;
        const w = Math.min(R.w, 480 * L.u), sz = fs(L, 16, 13), h = Math.min(R.h, sz * 18);
        const x = R.x + (R.w - w) / 2, y = R.y + Math.max(0, (R.h - h) / 2);
        A.panel(g, x, y, w, h);
        A.text(g, T(last ? 'dawn.last' : 'dawn.t'), x + w / 2, y + sz * 2.2, sz * 1.8, C.gold, 'center', 900, { serif: true, maxW: w - 30 });
        A.text(g, T('dawn.guided', { n: G.S.guided }), x + w / 2, y + sz * 4.6, sz, C.cream, 'center', 600, { maxW: w - 30 });
        A.text(g, T('dawn.wrecks', { n: G.S.wrecks }), x + w / 2, y + sz * 6.2, sz, C.cream, 'center', 600, { maxW: w - 30 });
        if (!last) { const str = T('dawn.bonus', { n: o.bonus }); const tw = A.measure(g, str, sz, 700); A.coin(g, x + w / 2 - tw / 2 - sz * 0.7, y + sz * 8, sz * 0.55); A.text(g, str, x + w / 2 + sz * 0.3, y + sz * 8, sz, '#ffd166', 'center', 700); }
        if (!last) {
          const nx = G.S.night + 1, lines = dawnNews(G.S.night);
          A.text(g, T('dawn.next', { night: I.night(nx), name: T('night.' + nx) }), x + w / 2, y + sz * 9.6, sz * 0.92, C.gold, 'center', 800, { maxW: w - 30 });
          lines.slice(0, 2).forEach((ln, i) => A.text(g, '✦ ' + ln, x + w / 2, y + sz * (10.9 + i * 1.25), sz * 0.82, '#bdf0ff', 'center', 700, { maxW: w - 30 }));
        }
        const bw = Math.min(w - 40, 260 * L.u), bh = Math.max(50, sz * 3);
        if (t - o.t0 > 1.2) button('dawnGo', { x: x + (w - bw) / 2, y: y + h - bh - sz * 1.2, w: bw, h: bh }, { kind: 'primary', label: T(last ? 'dawn.goLast' : 'dawn.go'), size: sz * 1.25, guard: true }, overlayPrimary);
        g.globalAlpha = 1;
      }
    } else if (o.kind === 'fail') {
      dim(0.6 * k);
      const w = Math.min(R.w, 500 * L.u), sz = fs(L, 15, 13);
      const lines = A.wrap(g, T('fail.d', { g: F.retryGift(G) }), w - sz * 3, sz, 500);
      const h = sz * 4 + lines.length * sz * 1.6 + Math.max(50, sz * 3.2) + sz * 2.4;
      const x = R.x + (R.w - w) / 2, y = R.y + Math.max(0, (R.h - h) / 2);
      A.panel(g, x, y, w, h);
      A.text(g, T(o.liner ? 'fail.liner' : 'fail.t'), x + w / 2, y + sz * 2.1, sz * 1.6, '#ff8a6a', 'center', 900, { serif: true, maxW: w - 30 });
      A.para(g, T('fail.d', { g: F.retryGift(G) }), x + sz * 1.5, y + sz * 4, w - sz * 3, sz, C.cream, sz * 1.6);
      const bw = Math.min(w - 40, 300 * L.u), bh = Math.max(50, sz * 3.2);
      if (t - o.t0 > 1.0) button('failGo', { x: x + (w - bw) / 2, y: y + h - bh - sz * 1.1, w: bw, h: bh }, { kind: 'primary', label: T('fail.go'), size: sz * 1.3, guard: true }, overlayPrimary);
    } else if (o.kind === 'chart') drawChart(L);
    else if (o.kind === 'help') drawHelp(L);
    else if (o.kind === 'settings') drawSettings(L);
  }
  // 今夜の船の予告（種類ごとの数。初めての種類には「新しい」）
  function drawShipForecast(R, cx, y, big) {
    const def = LR.NIGHTS[G.S.night - 1], cnt = {}, order = [];
    for (const e of def.ships) { if (!cnt[e[1]]) order.push(e[1]); cnt[e[1]] = (cnt[e[1]] || 0) + 1; }
    const un = LR.unlocksOf(G.S.night), news = new Set(un.ships);
    const sz = clamp(big * 0.26, 12, 18), cw = sz * 4.6, n = order.length;
    const per = Math.max(1, Math.min(n, Math.floor((R.w * 0.95) / cw)));
    A.text(g, T('intro.ships') + (def.gulls.length ? '　' + T('gull') + ' ×' + def.gulls.reduce((a, b) => a + b[1], 0) : ''), cx, y - sz * 1.2, sz * 0.86, 'rgba(246,236,214,0.8)', 'center', 700, { stroke: '#0a1024' });
    order.forEach((ty, i) => {
      const row = Math.floor(i / per), col = i % per, m = Math.min(per, n - row * per);
      const x = cx + (col - (m - 1) / 2) * cw, yy = y + row * sz * 3.4 + sz * 1.2;
      g.save(); g.globalAlpha *= 0.95;
      if (ty === 'liner') A.liner(g, x - sz * 0.2, yy - sz * 1.3, yy + sz * 0.25, sz * 0.03, V.time, { lit: 1 });
      else if (ty === 'twin') A.twin(g, x - sz * 0.4, yy - sz * 0.75, yy, sz * 0.026, V.time, { lit1: 0.8, lit2: 0.8 });
      else if (ty === 'flot') A.flot(g, x - sz * 0.9, yy, sz * 0.042, V.time, { left: 3, gap: 14 });
      else A.ship(g, ty, x - sz * 0.4, yy, sz * 0.03, V.time, { lit: 0.8 });
      g.restore();
      A.text(g, '×' + cnt[ty], x + sz * 1.1, yy - sz * 0.4, sz, C.cream, 'center', 800, { stroke: '#0a1024' });
      A.text(g, I.ship(ty), x, yy + sz * 0.95, sz * 0.72, news.has(ty) ? '#ffcf5a' : 'rgba(246,236,214,0.85)', 'center', 700, { stroke: '#0a1024', maxW: cw - 4 });
      if (news.has(ty)) A.text(g, T('intro.new'), x, yy - sz * 1.55, sz * 0.62, '#3a2206', 'center', 900, { stroke: '#ffcf5a', sw: sz * 0.5 });
    });
    if (un.reel) A.text(g, '✦ ' + T('intro.newReel', { n: un.reel }), cx, y + (Math.ceil(n / per)) * sz * 3.4 + sz * 1.6, sz * 0.84, '#bdf0ff', 'center', 700, { stroke: '#0a1024' });
  }
  // 夜明けに出す、次の夜からの新しいこと
  function dawnNews(night) {
    const out = [], un = LR.unlocksOf(night + 1), cur = LR.unlocksOf(night);
    const sep = I.lang === 'ja' ? '・' : I.lang === 'ko' ? '·' : ', ';
    if (un.wick) out.push(T('dawn.newWick', { n: un.wick }));
    if (cur.parts.length && night > 1) out.push(T('dawn.newParts', { list: cur.parts.map(t => I.comp(t)).join(sep) }));
    if (un.reel) out.push(T('dawn.newReel', { n: un.reel }));
    if (un.ships.length) out.push(T('dawn.newShips', { list: un.ships.map(t => I.ship(t)).join(sep) }));
    return out;
  }
  function fullPanel(L, maxW, maxH) {
    const w = Math.min(V.W - 16 - (V.safe.l + V.safe.r), maxW), h = Math.min(V.H - 16 - (V.safe.t + V.safe.b), maxH);
    return { x: (V.W - w) / 2, y: V.safe.t + (V.H - V.safe.t - V.safe.b - h) / 2, w: w, h: h };
  }
  function closeBtn(L, P) {
    const bs = 44;
    button('close', { x: P.x + P.w - bs - 6, y: P.y + 6, w: bs, h: bs }, { kind: 'ghost', icon: 'close', iconSize: 22 }, () => { V.overlay = null; SND.click(); });
  }
  function drawChart(L) {
    dim(0.72);
    const S = G.S, n = S.reels.length;
    const P = fullPanel(L, 640 * L.u, 760 * L.u);
    A.panel(g, P.x, P.y, P.w, P.h);
    item(P.x, P.y, P.w, P.h, { key: 'block', block: true });
    const sz = fs(L, 18, 15);
    A.text(g, T('chart.t'), P.x + P.w / 2, P.y + sz * 1.5, sz * 1.25, C.gold, 'center', 900, { serif: true });
    A.text(g, T('chart.sub'), P.x + P.w / 2, P.y + sz * 3.0, sz * 0.7, C.cream, 'center', 500, { maxW: P.w - 30 });
    closeBtn(L, P);
    const top = P.y + sz * 4.2, bottom = P.y + P.h - 14;
    const ch = Math.min((bottom - top - sz) / 8 - 3, 70 * L.u), gap = Math.max(8, ch * 0.3);
    const cw = Math.min((P.w - 30 - gap * (n - 1)) / n, ch * 1.5);
    const x0 = P.x + (P.w - (n * cw + (n - 1) * gap)) / 2;
    S.reels.forEach((reel, c) => {
      const x = x0 + c * (cw + gap);
      A.text(g, T('reel.n', { n: c + 1 }), x + cw / 2, top + sz * 0.4, sz * 0.7, C.cream, 'center', 700);
      reel.strip.forEach((cell, i) => {
        const y = top + sz + i * (ch + 3);
        const d = mod(i - reel.pos - G.offs[c], reel.strip.length);
        A.cell(g, cell, x, y, cw, ch, V.time, { hl: d < 3 ? C.gold : null });
        if (d < 3) A.laneGem(g, x + 7, y + 7, 4, d, 0);
        item(x, y, cw, ch, { key: 'chart:' + c + ':' + i, info: cellInfo(cell) });
      });
    });
  }
  function drawHelp(L) {
    dim(0.75);
    const P = fullPanel(L, 760 * L.u, 860 * L.u);
    A.panel(g, P.x, P.y, P.w, P.h);
    item(P.x, P.y, P.w, P.h, { key: 'block', block: true });
    const sz = fs(L, 15, 13);
    A.text(g, T('help.t'), P.x + 20, P.y + 30, sz * 1.4, C.gold, 'left', 900, { serif: true });
    closeBtn(L, P);
    // タブ
    const tabs = ['play', 'parts', 'ships', 'keys'];
    const ty = P.y + 58, tw = (P.w - 30) / 4, th = 42;
    tabs.forEach((k, i) => button('htab:' + k, { x: P.x + 15 + i * tw, y: ty, w: tw - 6, h: th }, { kind: 'dark', active: V.helpTab === k, label: T('help.tab.' + k), size: sz * 0.95 }, () => { V.helpTab = k; V.helpScroll = 0; SND.click(); }));
    const box = { x: P.x + 18, y: ty + th + 12, w: P.w - 36, h: P.y + P.h - (ty + th + 12) - 14 };
    item(box.x, box.y, box.w, box.h, { key: 'hscroll', scroll: (d) => { V.helpScroll -= d; } });
    g.save(); g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip();
    let y = box.y - V.helpScroll;
    const icon = sz * 3.4;
    const row = (titleStr, desc, drawIcon) => {
      const tx = drawIcon ? box.x + icon + 12 : box.x;
      const lines = A.wrap(g, desc, box.x + box.w - tx, sz, 500);
      const h = Math.max(drawIcon ? icon : 0, sz * 1.8 + lines.length * sz * 1.45) + sz * 0.9;
      if (drawIcon) drawIcon(box.x, y + sz * 0.3, icon);
      A.text(g, titleStr, tx, y + sz * 0.8, sz * 1.08, C.gold, 'left', 800, { maxW: box.x + box.w - tx });
      lines.forEach((ln, i) => A.text(g, ln, tx, y + sz * 2.3 + i * sz * 1.45, sz, C.cream, 'left', 500));
      y += h;
    };
    if (V.helpTab === 'play') { for (const [a, b] of T('help.play')) row(a, b); if (LR.RULES.rot) row(T('help.rot.t'), T('help.rot.d', { free: rotFreeText() })); }
    else if (V.helpTab === 'parts') for (const p of ['flame', 'lens', 'up', 'down', 'prism', 'ember', 'col', 'blank']) row(I.comp(p), T('comp.' + p + '.d'), (x, yy, s) => A.cell(g, LR.cell(p), x, yy, s, s, V.time));
    else if (V.helpTab === 'ships') {
      for (const p of ['boat', 'fast', 'fog', 'cargo', 'twin', 'flot', 'liner']) row(I.ship(p), T('ship.' + p + '.d'), (x, yy, s) => { g.save(); g.beginPath(); g.rect(x, yy, s, s); g.clip(); if (p === 'liner') A.liner(g, x + s * 0.7, yy + s * 0.1, yy + s, 0.4, V.time, {}); else if (p === 'twin') A.twin(g, x + s * 0.5, yy + s * 0.42, yy + s * 0.88, s / 120, V.time, { lit1: 0.5, lit2: 0.5 }); else if (p === 'flot') A.flot(g, x + s * 0.22, yy + s * 0.78, s / 80, V.time, { left: 3, gap: 16 }); else A.ship(g, p, x + s / 2, yy + s * 0.78, s / 100, V.time, { lit: 0.5 }); g.restore(); });
      row(T('gull'), T('gull.d'), (x, yy, s) => { g.save(); g.translate(x + s / 2, yy + s / 2); A.gull(g, s * 0.8, V.time); g.restore(); });
    } else { for (const [a, b] of T('help.keys')) row(a, b); if (LR.RULES.rot) row(T('help.keys.rot.t'), T('help.keys.rot.d')); }
    const contentH = y + V.helpScroll - box.y;
    g.restore();
    V.helpScroll = clamp(V.helpScroll, 0, Math.max(0, contentH - box.h));
    if (contentH > box.h) { const sh = box.h * box.h / contentH, sy = box.y + (box.h - sh) * (V.helpScroll / (contentH - box.h)); g.fillStyle = 'rgba(214,170,90,0.5)'; A.rr(g, box.x + box.w + 4, sy, 4, sh, 2); g.fill(); }
  }
  function drawSettings(L) {
    dim(0.72);
    const P = fullPanel(L, 440 * L.u, 540 * L.u);
    A.panel(g, P.x, P.y, P.w, P.h);
    item(P.x, P.y, P.w, P.h, { key: 'block', block: true });
    const sz = fs(L, 15, 13);
    A.text(g, T('set.t'), P.x + 20, P.y + 30, sz * 1.4, C.gold, 'left', 900, { serif: true });
    if (G.S || lastLog()) button('saveLog', { x: P.x + 20, y: P.y + P.h - 46, w: P.w - 40, h: 36 }, { kind: 'ghost', label: T('set.log'), size: sz * 0.85, info: { title: T('set.log'), desc: T('set.log.d') } }, downloadLog);
    closeBtn(L, P);
    let y = P.y + 74;
    const bw = (P.w - 50) / 2, bh = 48;
    A.text(g, T('set.lang'), P.x + 20, y, sz, C.cream, 'left', 700); y += sz * 1.2;
    button('lang:ko', { x: P.x + 20, y: y, w: bw, h: bh }, { kind: 'dark', active: I.lang === 'ko', label: '한국어', size: sz * 1.05 }, () => { setLang('ko'); SND.click(); });
    button('lang:ja', { x: P.x + 30 + bw, y: y, w: bw, h: bh }, { kind: 'dark', active: I.lang === 'ja', label: '日本語', size: sz * 1.05 }, () => { setLang('ja'); SND.click(); });
    y += bh + 10;
    button('lang:en', { x: P.x + 20, y: y, w: bw, h: bh }, { kind: 'dark', active: I.lang === 'en', label: 'English', size: sz * 1.05 }, () => { setLang('en'); SND.click(); });
    y += bh + 22;
    A.text(g, T('set.sound'), P.x + 20, y, sz, C.cream, 'left', 700); y += sz * 1.2;
    button('snd:on', { x: P.x + 20, y: y, w: bw, h: bh }, { kind: 'dark', active: !SND.muted, label: T('set.on'), icon: 'sound', size: sz }, () => { setMuted(false); SND.click(); });
    button('snd:off', { x: P.x + 30 + bw, y: y, w: bw, h: bh }, { kind: 'dark', active: SND.muted, label: T('set.off'), icon: 'mute', size: sz }, () => setMuted(true));
    y += bh + 22;
    if (V.scene !== 'title') {
      const armed = V.settingsArm && now() - V.settingsArm < 3;
      button('toTitle', { x: P.x + 20, y: y, w: P.w - 40, h: bh }, { kind: armed ? 'brass' : 'ghost', active: armed, label: T('set.title'), icon: 'home', size: sz }, () => {
        if (!armed) { V.settingsArm = now(); SND.click(); return; }
        if (now() - V.settingsArm < 0.3) return;
        SND.click(); toTitle();
      });
      y += bh + 8;
      if (armed) A.para(g, T('set.title.confirm'), P.x + 20, y + sz * 0.6, P.w - 40, sz * 0.85, '#ffb08a', sz * 1.25);
      else A.para(g, T('set.save'), P.x + 20, y + sz * 0.6, P.w - 40, sz * 0.8, 'rgba(246,236,214,0.6)', sz * 1.2);
    }
  }

  // プレイテスト用の記録を JSON で保存する（設定の「検証ログを保存」）
  function downloadLog() {
    try {
      // 新しい物語を始めたあとでも、前に全 20 夜を越えたときの記録（lastClear）を一緒に書き出す
      let out = G.S ? F.exportLog(G) : JSON.parse(lastLog());
      if (G.S && G.phase !== 'ending' && lastLog()) out = Object.assign(out, { lastClear: JSON.parse(lastLog()) });
      const data = JSON.stringify(out, null, 1), d = new Date();
      const name = 'lumen-reel-beyond-log-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.json';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      SND.click();
    } catch (e) { console.error(e); }
  }
  // ---------- 光学実験室の画面 ----------
  function benchRect(L) {
    return L.mode === 'portrait' ? { x: 0, y: 0, w: V.W, h: L.sea.bottom } : { x: L.mach.x + L.mach.w, y: 0, w: V.W - (L.mach.x + L.mach.w), h: L.ctrl.y };
  }
  function drawBench(L) {
    const B = benchRect(L);
    cached('bench:' + V.lkey, B.x, B.y, B.w, B.h, (cg) => {
      A.wood(cg, B.x, B.y, B.w, B.h, 33, true);
      const gl = cg.createRadialGradient(B.x + B.w * 0.55, B.y - B.h * 0.1, 10, B.x + B.w * 0.55, B.y + B.h * 0.2, Math.max(B.w, B.h) * 0.9);
      gl.addColorStop(0, 'rgba(255,205,130,0.32)'); gl.addColorStop(1, 'rgba(0,0,0,0.35)');
      cg.fillStyle = gl; cg.fillRect(B.x, B.y, B.w, B.h);
      // 作業台の天板（光量計を置く面）
      const ty = L.laneY[0] - L.laneH * 0.62, th = L.laneY[2] + L.laneH * 0.62 - ty;
      const tg = cg.createLinearGradient(0, ty, 0, ty + th); tg.addColorStop(0, '#7a5232'); tg.addColorStop(1, '#4a2e19');
      cg.fillStyle = tg; cg.fillRect(B.x, ty, B.w, th);
      cg.fillStyle = 'rgba(255,220,170,0.18)'; cg.fillRect(B.x, ty, B.w, 2);
      cg.fillStyle = 'rgba(0,0,0,0.35)'; cg.fillRect(B.x, ty + th - 3, B.w, 3);
      cg.strokeStyle = 'rgba(0,0,0,0.14)'; cg.lineWidth = 1;
      for (let k = 1; k < 4; k++) { const yy = ty + th * k / 4 + Math.sin(k) * 3; cg.beginPath(); cg.moveTo(B.x, yy); cg.lineTo(B.x + B.w, yy + 2); cg.stroke(); }
      // 真鍮の目盛り板の金具
      for (let l = 0; l < 3; l++) { const y = L.laneY[l]; A.rivet(cg, B.x + B.w - 10, y - L.laneH * 0.34, 2); A.rivet(cg, B.x + B.w - 10, y + L.laneH * 0.34, 2); }
    });
  }
  // 実験室の三本の光量計
  function labMeters(L, M) {
    const LV = V.labV, t = V.time;
    const B = benchRect(L);
    const rw = Math.round(clamp(L.laneH * 1.05, 62, 128));
    const x0 = L.beamX + 6, x1 = B.x + B.w - rw - 14;
    const th = Math.round(clamp(L.laneH * 0.3, 14, 34));
    let vals = null, before = null, dim = false, grow = 1;
    if (LV.beam && LV.beam.sea != null) { vals = LV.beam.ev.res.exits; grow = clamp((t - LV.beam.sea) / 0.35, 0, 1); if (LV.cmp && !LV.cmp.same) before = LV.cmp.before.exits; }
    else if (M.pv && !LV.beam && LV.phase === 'aim') { vals = M.pv.exits; dim = true; if (M.cmp && !M.cmp.same) before = M.cmp.before.exits; }
    for (let l = 0; l < 3; l++) {
      const y = L.laneY[l], v = vals ? vals[l] : null;
      // 受光柱から管へ入る光
      if (v > 0 && !dim) A.seaBeam(g, L.beamX, x0 + (x1 - x0) * A.meterFrac(v) * grow, y, v, 0.55 * grow, L.laneH, t, false);
      A.meterTube(g, x0, x1, y, th, { frac: v ? A.meterFrac(v) * (dim ? 1 : grow) : 0, dim: dim, before: before ? A.meterFrac(before[l]) : null, t: t });
      // 読み取りの窓
      const bx = x1 + 10, by = y - L.laneH * 0.42, bh = L.laneH * 0.84;
      A.rr(g, bx, by, rw, bh, 8);
      const gg = g.createLinearGradient(0, by, 0, by + bh); gg.addColorStop(0, '#1a2a4c'); gg.addColorStop(1, '#0a1428'); g.fillStyle = gg; g.fill();
      g.lineWidth = 2; g.strokeStyle = A.brassGrad(g, bx, by, rw, bh); g.stroke();
      A.laneGem(g, bx + 8, by + 8, 4, l, v > 0 && !dim ? 1 : 0);
      const big = Math.min(bh * 0.5, fs(L, 24, 16));
      const str = v == null ? '·' : String(v);
      A.text(g, str, bx + rw / 2, by + bh * (before ? 0.4 : 0.52), big, v ? (dim ? 'rgba(255,230,170,0.75)' : '#fff6da') : 'rgba(255,255,255,0.35)', 'center', 900, { maxW: rw - 12 });
      if (before) {
        const d = (v || 0) - before[l];
        const sm = Math.max(10, big * 0.48);
        const s1 = T('lab.beforeShort') + ' ' + before[l];
        A.text(g, s1, bx + 6, by + bh - sm * 0.85, sm, 'rgba(190,220,255,0.95)', 'left', 800, { maxW: rw * 0.55 });
        const ds = d > 0 ? '+' + d : d < 0 ? String(d) : '±0';
        A.text(g, ds, bx + rw - 6, by + bh - sm * 0.85, sm * 1.05, d > 0 ? '#9ff0b0' : d < 0 ? '#ff9a7a' : 'rgba(246,236,214,0.6)', 'right', 900);
      }
      item(bx, by, rw, bh, { key: 'meter:' + l, info: { title: T('lab.meter') + ' · ' + T('lane', { l: l }), desc: T('lab.meter.d') } });
    }
    // 受光柱
    const glow = [0, 1, 2].map(l => vals && vals[l] > 0 ? (dim ? 0.25 : 0.4 + 0.6 * grow) : 0.06);
    A.receiver(g, L.tower, t, glow);
  }
  function drawLabHeader(L) {
    const s = L.status;
    const gr = g.createLinearGradient(0, 0, 0, s.y + s.h); gr.addColorStop(0, 'rgba(14,8,4,0.95)'); gr.addColorStop(1, 'rgba(14,8,4,0.75)');
    g.fillStyle = gr; g.fillRect(0, 0, V.W, s.y + s.h);
    g.fillStyle = A.brassGrad(g, 0, s.y + s.h - 2, V.W, 2); g.fillRect(0, s.y + s.h - 1.5, V.W, 1.5);
    const pad = Math.round(clamp(s.w * 0.025, 8, 20)), bh = Math.min(s.h - 6, 46), sz = fs(L, 14, 12);
    const bw = clamp(A.measure(g, T('lab.back'), sz, 800) + 44, 86, 170);
    button('labBack', { x: s.x + pad, y: s.y + (s.h - bh) / 2, w: bw, h: bh }, { kind: 'dark', icon: 'undo', label: T('lab.back'), size: sz, info: { title: T('lab.back'), desc: T('lab.back.d') } }, closeLab);
    const bw2 = clamp(A.measure(g, T('lab.setBase'), sz, 800) + 30, 96, 200);
    button('labBase', { x: s.x + s.w - pad - bw2, y: s.y + (s.h - bh) / 2, w: bw2, h: bh }, { kind: 'brass', label: T('lab.setBase'), size: sz, guard: true, info: { title: T('lab.setBase'), desc: T('lab.setBase.d') } }, labSetBase);
    const cx = (s.x + pad + bw + s.x + s.w - pad - bw2) / 2;
    A.text(g, T('lab.t'), cx, s.y + s.h / 2, fs(L, L.mode === 'portrait' ? 17 : 21, 13), C.gold, 'center', 900, { serif: true, maxW: s.w - bw - bw2 - pad * 4 });
  }
  // 変更前の説明と、比べる条件
  function labCompareText(M) {
    const lab = V.lab, cmp = M.cmp;
    const head = T(lab.baseLabel === 'entry' ? 'lab.base.entry' : 'lab.base.mark');
    if (M.cmpRot) return { head: head, lines: [T('lab.rotNoCmp')] };
    if (!cmp) return { head: head, lines: [] };
    if (cmp.same) return { head: head, lines: [T('lab.same')] };
    const lines = [T('lab.cmp')];
    for (const nt of cmp.notes) {
      if (nt.kind === 'length') lines.push(T('lab.note.length', { c: nt.c, from: nt.from, to: nt.to }));
      else if (nt.kind === 'src') lines.push(T('lab.note.src', { a: nt.from, b: nt.to }));
      else if (nt.kind === 'grown') lines.push(T('lab.note.grown'));
    }
    return { head: head, lines: lines };
  }
  function drawLabControls(L, M) {
    const c = L.ctrl, LV = V.labV, lab = V.lab;
    const gr = g.createLinearGradient(0, c.y, 0, V.H); gr.addColorStop(0, '#1e140c'); gr.addColorStop(1, '#0e0905');
    g.fillStyle = gr; g.fillRect(0, c.y, V.W, V.H - c.y);
    g.fillStyle = A.brassGrad(g, 0, c.y, V.W, 4); g.fillRect(0, c.y, V.W, 3);
    const n = lab.S.reels.length, sz = fs(L, 13, 11);
    // 固定（リールの番号の札）
    let hr, hint, spinR, shineR;
    if (L.mode === 'portrait') {
      const pad = L.springs.x - L.x0;
      hr = { x: L.springs.x, y: c.y + 6, w: L.w - pad * 2, h: 44 };
      hint = { x: L.hint.x, y: hr.y + hr.h + 4, w: L.hint.w, h: L.mainBtn.y - (hr.y + hr.h + 4) - 4 };
      const x0 = L.chartBtn.x, x1 = L.mainBtn.x + L.mainBtn.w, gap = 8, wl = Math.round((x1 - x0 - gap) * 0.42);
      spinR = { x: x0, y: L.mainBtn.y, w: wl, h: L.mainBtn.h }; shineR = { x: x0 + wl + gap, y: L.mainBtn.y, w: x1 - x0 - wl - gap, h: L.mainBtn.h };
    } else {
      hr = { x: L.springs.x, y: c.y + (c.h - Math.min(52, c.h - 12)) / 2, w: L.springs.w, h: Math.min(52, c.h - 12) };
      hint = L.hint;
      const gap = 8, wl = Math.round((L.mainBtn.w - gap) * 0.45);
      spinR = { x: L.mainBtn.x, y: L.mainBtn.y, w: wl, h: L.mainBtn.h }; shineR = { x: L.mainBtn.x + wl + gap, y: L.mainBtn.y, w: L.mainBtn.w - wl - gap, h: L.mainBtn.h };
      A.text(g, '', 0, 0, 1, '#000');
    }
    const lw = Math.min(A.measure(g, T('lab.hold'), sz, 800) + 10, hr.w * 0.3);
    A.text(g, T('lab.hold'), hr.x, hr.y + hr.h / 2, sz, 'rgba(246,236,214,0.85)', 'left', 800, { maxW: hr.w * 0.3 });
    const cw = Math.min(56, (hr.w - lw - 6 * n) / n);
    for (let k = 0; k < n; k++) {
      const on = lab.holds[k];
      button('lhold:' + k, { x: hr.x + lw + k * (cw + 6), y: hr.y, w: cw, h: hr.h }, { kind: on ? 'brass' : 'dark', active: on, icon: on ? 'lock' : null, label: on ? null : String(k + 1), iconSize: Math.min(cw, hr.h) * 0.5, size: sz * 1.1, disabled: LV.phase !== 'aim', info: { title: T('hold.t'), desc: T('lab.hold.d') } }, () => labHold(k));
    }
    // 案内（比べる条件・種火・心得）
    const ct = labCompareText(M);
    let lines = ct.lines.slice(1);
    const em = (M.embers || [])[0];
    if (em) lines.push(T('lab.ember', { c: em.c, p: em.p, n: em.n }));
    // 鏡の回転：回した・戻した・窓の外へ出た、の直後は、それを先に出す
    const fn = V.flipNote;
    if (fn && fn.lab && V.time - fn.t0 < 4) { const h = flipHint(fn); lines.unshift(h[0] + (I.lang === 'ja' ? '：' : ': ') + h[1]); }
    else if (lab.flips.length && !LV.beam) lines.unshift(T('rot.now.t', { n: lab.flips.length }) + (I.lang === 'ja' ? '：' : ': ') + T('rot.now'));
    lines.push(T('lab.tip'));
    const hv = V.ptrType === 'mouse' && V.hover && V.hover.info && !(fn && fn.lab && V.time - fn.t0 < 2.5) ? V.hover.info : null;   // 押した直後は、回した知らせを先に
    g.save(); g.beginPath(); g.rect(hint.x - 2, hint.y - 2, hint.w + 4, hint.h + 4); g.clip();
    if (L.mode === 'landscape') { A.rr(g, hint.x, hint.y, hint.w, hint.h, 10); g.fillStyle = 'rgba(8,12,28,0.55)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(214,170,90,0.4)'; g.stroke(); }
    const pad2 = L.mode === 'landscape' ? 10 : 0;
    if (hv) { A.text(g, hv.title, hint.x + pad2, hint.y + pad2 + sz * 0.6, sz, C.gold, 'left', 800, { maxW: hint.w - pad2 * 2 }); A.paraFit(g, hv.desc || '', hint.x + pad2, hint.y + pad2 + sz * 1.3, hint.w - pad2 * 2, hint.h - pad2 * 2 - sz * 1.3, sz, 10, C.cream); }
    else {
      A.paraFit(g, lines.filter(Boolean).join(I.lang === 'ja' ? '' : ' '), hint.x + pad2, hint.y + pad2 - 2, hint.w - pad2 * 2, hint.h - pad2 * 2 + 2, sz, 9.5, C.cream);
    }
    g.restore();
    // 回す・光を放つ
    const spinning = LV.phase === 'spin';
    button('labSpin', spinR, { kind: 'primary', tone: spinning ? 'copper' : 'teal', label: spinning ? T('btn.stop') : T('btn.spin'), disabled: LV.phase === 'fire', size: Math.min(spinR.h * 0.36, fs(L, 20, 15)), sub: V.ptrType === 'mouse' && spinR.h > 54 ? T('btn.key') : null, subK: 0.5, r: 12 }, labMain);
    button('labShine', shineR, { kind: 'primary', tone: 'gold', label: T('btn.shine'), disabled: LV.phase !== 'aim' || LV.reels.some(r => r.tw), pulse: LV.phase === 'aim' && !LV.beam, size: Math.min(shineR.h * 0.36, fs(L, 22, 16)), sub: V.ptrType === 'mouse' && shineR.h > 54 ? 'Enter' : null, subK: 0.5, r: 12 }, labShine);
  }
  function drawLab() {
    const L = layout(), M = labModel();
    drawBench(L);
    // 比べる条件の札（作業台の上）
    labMeters(L, M);
    drawMachine(L, !V.overlay, M);
    drawLabControls(L, M);
    drawLabHeader(L);
    // 作業台の上の見出し：何と比べているか
    const B = benchRect(L), ct = labCompareText(M);
    const top = L.status.y + L.status.h + 6, bot = L.laneY[0] - L.laneH * 0.62 - 4;
    if (bot - top > 18) {
      const sz = Math.min(fs(L, 13, 11), (bot - top) * 0.42);
      const x = Math.max(B.x + 12, L.tower.cx + L.tower.w * 0.6);
      A.text(g, ct.head, x, top + sz * 0.8, sz, '#bfe0ff', 'left', 800, { maxW: B.x + B.w - x - 10 });
      if (ct.lines[0] && bot - top > sz * 2.6) A.text(g, ct.lines[0], x, top + sz * 2.1, sz * 0.92, 'rgba(246,236,214,0.85)', 'left', 700, { maxW: B.x + B.w - x - 10 });
    }
    drawPops();
    drawBanner(L);
    drawToast(L);
    drawCard(L);
    if (V.overlay) drawOverlay(L);
  }

  // ---------- 工房 ----------
  function drawWorkshopBack(L) {
    cached('shopback:' + V.lkey, 0, 0, V.W, V.H, (cg) => {
      A.wood(cg, 0, 0, V.W, V.H, 21, false);
      const gr = cg.createRadialGradient(V.W * 0.5, -V.H * 0.1, 10, V.W * 0.5, V.H * 0.2, Math.max(V.W, V.H) * 0.9);
      gr.addColorStop(0, 'rgba(255,200,120,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
      cg.fillStyle = gr; cg.fillRect(0, 0, V.W, V.H);
    });
  }
  // 夜明けの工房で、次の夜からリールが増えるなら { n: 何本目, len: コマ数 }（U5）
  function newReelNext() {
    const sh = G.shop;
    if (!sh || sh.mode !== 'advance' || G.S.night >= LR.NIGHTS.length) return null;
    const n = LR.unlocksOf(G.S.night + 1).reel;
    return n ? { n: n, len: (LR.RULES.addReel[n - 1] || '').length } : null;
  }
  function shopTitle() {
    const m = G.shop.mode;
    return T(m === 'cargo' ? 'shop.cargo' : m === 'retry' ? 'shop.retry' : 'shop.dawn');
  }
  function drawShop() {
    const S = G.S, sh = G.shop, cargo = sh.mode === 'cargo';
    const L = layout();
    const t = V.time;
    drawWorkshopBack(L);
    // 見出し
    const hd = L.head, sz = L.mode === 'landscape' ? fs(L, 19, 13) : fs(L, 16, 13);
    g.fillStyle = 'rgba(10,6,3,0.55)'; g.fillRect(0, 0, V.W, hd.y + hd.h);
    g.fillStyle = A.brassGrad(g, 0, hd.y + hd.h - 2, V.W, 2); g.fillRect(0, hd.y + hd.h - 2, V.W, 2);
    const pad = Math.round(clamp(L.w * 0.03, 10, 24));
    A.text(g, shopTitle(), hd.x + pad, hd.y + hd.h * (cargo ? 0.5 : 0.38), sz * 1.3, C.gold, 'left', 900, { serif: true, maxW: L.w * 0.55 });
    if (!cargo) {
      const nstr = T('shop.next', { night: I.night(sh.mode === 'retry' ? S.night : S.night + 1) }), nr = newReelNext();
      A.text(g, nstr, hd.x + pad, hd.y + hd.h * 0.74, sz * 0.78, 'rgba(246,236,214,0.75)', 'left', 700, { maxW: L.w * 0.55 });
      // 次の夜からリールが増えるときは、見出しにも 1 行で添える（U5）
      if (nr) { const nw = Math.min(A.measure(g, nstr, sz * 0.78, 700), L.w * 0.55) + sz * 0.6; A.text(g, T('shop.newReel.s', { n: nr.n }), hd.x + pad + nw, hd.y + hd.h * 0.74, sz * 0.78, '#bdf0ff', 'left', 800, { maxW: Math.max(40, L.w * 0.55 - nw) }); }
    }
    // 設定・あそびかた（工房からも開ける）
    const bs = Math.min(hd.h - 8, 44);
    let rx = hd.x + hd.w - pad;
    rx -= bs; button('settings', { x: rx, y: hd.y + (hd.h - bs) / 2, w: bs, h: bs }, { kind: 'ghost', icon: 'gear', iconSize: bs * 0.56 }, () => { V.overlay = { kind: 'settings', t0: V.time }; V.settingsArm = 0; SND.click(); });
    rx -= bs + 4; button('help', { x: rx, y: hd.y + (hd.h - bs) / 2, w: bs, h: bs }, { kind: 'ghost', icon: 'help', iconSize: bs * 0.56 }, () => { V.overlay = { kind: 'help', t0: V.time }; V.helpScroll = 0; SND.click(); });
    rx -= 8;
    if (!cargo && L.mode === 'landscape') {
      rx -= drawMoveHistoryButtons(L, rx, hd.y + (hd.h - bs) / 2, bs, true) + 10;
    }
    if (!cargo) {
      const cs = sz * 1.2, str = String(Math.round(V.disp.coins));
      const w = A.measure(g, str, cs, 900) + cs * 2.2;
      const bx = rx - w, by = hd.y + hd.h / 2 - cs * 0.85;
      A.rr(g, bx, by, w, cs * 1.7, cs * 0.85); g.fillStyle = 'rgba(20,12,4,0.75)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = C.brass; g.stroke();
      A.coin(g, bx + cs * 0.85, by + cs * 0.85, cs * 0.5);
      A.text(g, str, bx + cs * 1.6, by + cs * 0.88, cs, '#ffd166', 'left', 900);
      item(bx, by, w, cs * 1.7, { key: 'shopCoins', info: { title: T('hud.coins'), desc: T('hud.coins.d') } });
    }
    // リール盤
    drawShopBoard(L);
    // 案内
    drawShopInfo(L);
    // 部品・道具
    if (L.mode === 'portrait') {
      if (L.tabs) {
        const tb = L.tabs, hb = Math.max(44, tb.h);
        const hw = hb * 2 + 6;
        const tw = (tb.w - hw - 12) / 2;
        ['parts', 'tools'].forEach((k, i) => button('stab:' + k, { x: tb.x + i * (tw + 6), y: tb.y, w: tw, h: tb.h }, { kind: 'dark', active: V.shopUI.tab === k, label: T('shop.' + k), size: sz * 0.95 }, () => { V.shopUI.tab = k; SND.click(); }));
        drawMoveHistoryButtons(L, tb.x + tb.w, tb.y + (tb.h - hb) / 2, hb, false);
      }
      if (cargo || V.shopUI.tab === 'parts') drawOffers(L, L.panel); else drawTools(L, L.panel);
    } else {
      drawOffers(L, L.offers);
      if (L.tools) drawTools(L, L.tools);
    }
    // 下の帯
    const b = L.bar;
    if (cargo) button('leave', b, { kind: 'dark', label: T('shop.skip'), size: sz * 1.05, guard: true }, () => { leaveShop(); });
    else {
      const uw = Math.round(b.w * 0.42);
      button('lab', { x: b.x, y: b.y, w: uw, h: b.h }, { kind: 'primary', tone: 'teal', icon: 'beam', label: T('lab.open'), size: Math.min(b.h * 0.3, sz * 1.0), info: { title: T('lab.open'), desc: T('lab.open.d') } }, openLab);
      button('leave', { x: b.x + uw + 8, y: b.y, w: b.w - uw - 8, h: b.h }, { kind: 'primary', label: T(sh.mode === 'retry' ? 'shop.goRetry' : 'shop.go'), size: Math.min(b.h * 0.36, sz * 1.3), guard: true }, () => { leaveShop(); });
    }
    if (V.drag && G.shop.mode !== 'cargo') {
      const cell = S.reels[V.drag.c] && S.reels[V.drag.c].strip[V.drag.i];
      if (cell) { const r0 = L.gridCell(0, 0); g.save(); g.globalAlpha = 0.85; A.cell(g, cell, V.drag.x - r0.w / 2, V.drag.y - r0.h / 2, r0.w, r0.h, t, { hl: C.gold }); g.restore(); }
    }
    drawPops();
    drawCard(L);
    if (V.overlay) drawOverlay(L);
  }
  // 無料の入れ替えの「取り消し」「やり直し」ボタン（残りの回数つき）。描いた幅を返す
  function drawMoveHistoryButtons(L, right, y, bs, landscape) {
    const sh = G.shop, nu = sh.hist ? sh.hist.length : 0, nr = sh.redo ? sh.redo.length : 0;
    const w = bs;
    const badge = (x, n) => { if (!n) return; const s2 = 10.5; const str = String(n); const bw = A.measure(g, str, s2, 900) + 8; A.rr(g, x + w - bw + 2, y - 4, bw, 15, 7); g.fillStyle = '#ffcf5a'; g.fill(); A.text(g, str, x + w - bw / 2 + 2, y + 3.5, s2, '#3a2206', 'center', 900); };
    const xr = right - w, xu = right - w * 2 - 6;
    button('mvUndo', { x: xu, y: y, w: w, h: bs }, { kind: 'dark', icon: 'undo', iconSize: bs * 0.5, disabled: !nu, info: { title: T('shop.undoMove'), desc: T('shop.undoMove.d') } }, shopUndoMove);
    badge(xu, nu);
    button('mvRedo', { x: xr, y: y, w: w, h: bs }, { kind: 'dark', icon: 'redo', iconSize: bs * 0.5, disabled: !nr, info: { title: T('shop.redoMove'), desc: T('shop.undoMove.d') } }, shopRedoMove);
    badge(xr, nr);
    return w * 2 + 6;
  }
  function drawShopBoard(L) {
    const S = G.S, sh = G.shop, held = sh.held, t = V.time, gr = L.grid;
    const bx = gr.x - 10, by = gr.y - gr.labelH - 8, bw = gr.w + 20, bh = gr.h + 16;
    A.rr(g, bx, by, bw, bh, 12); g.fillStyle = 'rgba(14,9,5,0.7)'; g.fill(); g.lineWidth = 2; g.strokeStyle = A.brassGrad(g, bx, by, bw, bh); g.stroke();
    const moving = held && held.kind === 'move' ? held.a : null;
    S.reels.forEach((reel, c) => {
      const c0 = L.gridCell(c, 0), len = reel.strip.length;
      const lab = T('reel.n', { n: c + 1 }) + ' · ' + len;
      const infoOn = V.shopUI.reelInfo === c;
      if (infoOn) { A.rr(g, c0.x - 2, gr.y - gr.labelH - 4, c0.w + 4, gr.labelH + 2, 6); g.fillStyle = 'rgba(255,201,77,0.25)'; g.fill(); }
      A.text(g, lab, c0.x + c0.w / 2, gr.y - gr.labelH / 2 - 2, Math.min(gr.labelH * 0.72, fs(L, 13, 11)), infoOn ? C.gold : C.cream, 'center', 800, { maxW: c0.w + 6 });
      item(c0.x, gr.y - gr.labelH - 6, c0.w, gr.labelH + 4, { key: 'reel:' + c, cb: () => { V.shopUI.reelInfo = V.shopUI.reelInfo === c ? null : c; V.shopUI.msg = null; SND.click(); } });
      // リールは輪：最後のコマから最初のコマへ戻る細い線
      if (len > 1) {
        const a0 = L.gridCell(c, 0), a1 = L.gridCell(c, len - 1), ex = a0.x + a0.w + Math.min(5, gr.gapX * 0.4);
        g.strokeStyle = 'rgba(214,170,90,0.35)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(a1.x + a1.w - 4, a1.y + a1.h - 2); g.quadraticCurveTo(ex + 3, a1.y + a1.h + 2, ex, a1.y + a1.h * 0.5); g.lineTo(ex, a0.y + a0.h * 0.5); g.quadraticCurveTo(ex + 3, a0.y - 2, a0.x + a0.w - 4, a0.y + 2); g.stroke();
        g.fillStyle = 'rgba(214,170,90,0.5)'; g.beginPath(); g.moveTo(a0.x + a0.w - 4, a0.y + 2); g.lineTo(a0.x + a0.w + 2, a0.y - 2); g.lineTo(a0.x + a0.w + 1, a0.y + 5); g.closePath(); g.fill();
      }
      // 同じ部品が続くところ（窓に並びやすい）を細い金の線でつなぐ
      for (let i = 0; i < len; i++) {
        const a = reel.strip[i], b2 = reel.strip[(i + 1) % len];
        if (a.t === 'blank' || a.t !== b2.t || len < 2) continue;
        const ra = L.gridCell(c, i), rb = L.gridCell(c, (i + 1) % len);
        if (i + 1 < len) { g.fillStyle = 'rgba(255,201,77,0.8)'; A.rr(g, ra.x + ra.w * 0.3, ra.y + ra.h - 2, ra.w * 0.4, rb.y - (ra.y + ra.h) + 4, 2); g.fill(); }
      }
      // 選んだコマと一緒に窓に並びうるコマ（前後二つ）を、うすく照らす
      if (moving && moving.c === c) for (let d = -2; d <= 2; d++) {
        if (!d) continue;
        const rr = L.gridCell(c, mod(moving.i + d, len));
        g.fillStyle = 'rgba(255,214,120,0.08)'; A.rr(g, rr.x - 3, rr.y - 1, rr.w + 6, rr.h + 2, 8); g.fill();
      }
      for (let i = 0; i < 8; i++) {
        const r = L.gridCell(c, i);
        if (i >= reel.strip.length) {
          // 外したコマの跡
          A.rr(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 6); g.strokeStyle = 'rgba(214,170,90,0.18)'; g.setLineDash([4, 4]); g.lineWidth = 1; g.stroke(); g.setLineDash([]);
          continue;
        }
        const cell = reel.strip[i];
        const f = V.flashes['s' + c + ':' + i], fl = f != null ? clamp(1 - (t - f) / 0.6, 0, 1) : 0;
        const picked = moving && moving.c === c && moving.i === i;
        const sel = picked || (held && held.kind === 'swap' && held.a && held.a.c === c && held.a.i === i) || (sh.confirm && sh.confirm.c === c && sh.confirm.i === i);
        const pv = F.cellPreview(G, c, i);
        const hot = hovering('scell:' + c + ':' + i) || pressed('scell:' + c + ':' + i);
        const shown = sh.mode === 'cargo' ? cell : (cell.gull ? Object.assign({}, cell, { gull: false }) : cell);
        const lift = picked ? -3 : 0;
        if (picked) { g.save(); g.shadowColor = 'rgba(255,200,90,0.9)'; g.shadowBlur = 14; A.rr(g, r.x, r.y + lift, r.w, r.h, 8); g.fillStyle = 'rgba(255,200,90,0.25)'; g.fill(); g.restore(); }
        A.cell(g, shown, r.x, r.y + lift, r.w, r.h, t, { flash: fl, hl: sel ? (picked ? 'rgba(255,214,110,' + (0.7 + 0.3 * Math.sin(t * 7)) + ')' : C.gold) : hot && held ? '#ffffff' : null, dim: pv && (pv.r === 'max' || pv.r === 'min'), k: 0.86 });
        if (pv) shopMark(L, r, pv, cell);
        item(r.x, r.y, r.w, r.h, { key: 'scell:' + c + ':' + i, cb: () => shopCell(c, i), info: cellInfo(cell) });
      }
    });
  }
  // 持っている部品・道具で、そのコマがどうなるかの印
  function shopMark(L, r, pv, cell) {
    const s = Math.max(9.5, Math.min(r.h * 0.24, 12));
    const mark = (str, col, bg) => {
      const w = A.measure(g, str, s, 900) + s * 0.8;
      A.rr(g, r.x + 2, r.y + 2, w, s * 1.35, s * 0.4); g.fillStyle = bg; g.fill();
      A.text(g, str, r.x + 2 + w / 2, r.y + 2 + s * 0.7, s, col, 'center', 900);
    };
    if (pv.r === 'move') { if (cell && cell.t !== 'blank' || hovering('scell:x')) { g.save(); g.globalAlpha = 0.5; A.icon(g, 'swap', r.x + r.w - s * 0.8, r.y + s * 0.75, s * 0.9, '#bdf0ff'); g.restore(); } else { g.save(); g.globalAlpha = 0.35; A.rr(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); g.strokeStyle = '#bdf0ff'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]); g.restore(); } return; }
    if (pv.r === 'picked') { mark(T('shop.mark.move'), '#08233a', '#bdf0ff'); return; }
    if (pv.r === 'upgrade') mark('▲' + (cell && cell.t === 'lens' ? '×' + (cell.lv + 2) : cell && cell.t === 'flame' ? '+' + (cell.lv + 1) : T('shop.mark.up')), '#123a1e', '#9ff0b0');
    else if (pv.r === 'max') mark(T('shop.mark.max'), '#ffd0c0', 'rgba(80,20,10,0.85)');
    else if (pv.r === 'cap' || pv.r === 'cap-move') { g.save(); g.globalAlpha = 0.5; A.rr(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); g.fillStyle = 'rgba(60,10,6,0.55)'; g.fill(); g.restore(); mark(T('shop.mark.cap', { n: LR.RULES.capPerReel }), '#ffd0c0', 'rgba(80,20,10,0.9)'); }
    else if (pv.r === 'coins') mark(pv.cost + (I.lang === 'ja' ? '貨' : I.lang === 'ko' ? ' 화폐' : ''), '#ffd0c0', 'rgba(80,20,10,0.85)');
    else if (pv.r === 'min') mark(T('shop.mark.min'), '#ffd0c0', 'rgba(80,20,10,0.85)');
    else if (pv.r === 'replace') { g.save(); g.globalAlpha = 0.6; A.icon(g, 'swap', r.x + s * 0.8, r.y + s * 0.75, s * 0.95, '#ffcf5a'); g.restore(); }
    else if (pv.r === 'blank') { g.save(); g.globalAlpha = 0.5 + 0.3 * Math.sin(V.time * 5); A.rr(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); g.strokeStyle = '#ffd36a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); g.restore(); mark('+', '#2a1804', '#ffd36a'); }
    else if (pv.r === 'remove') { A.icon(g, 'remove', r.x + r.w - s * 0.9, r.y + s * 0.9, s * 1.1, '#ff9a7a'); }
  }
  function drawShopInfo(L) {
    const S = G.S, sh = G.shop, held = sh.held, b = L.info, ui = V.shopUI;
    A.rr(g, b.x, b.y, b.w, b.h, 10); g.fillStyle = 'rgba(10,8,14,0.72)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(214,170,90,0.45)'; g.stroke();
    const sz = L.mode === 'landscape' ? fs(L, 16, 11.5) : fs(L, 13.5, 11.5), pad = 10;
    let title = '', desc = '', action = null, warn = false;
    const offers = F.offers(G);
    const hv = V.ptrType === 'mouse' && V.hover;
    if (ui.msg && V.time - ui.msg.t < 3.5) { desc = ui.msg.str; warn = ui.msg.warn; }
    else if (held && held.kind === 'move') {
      const cell = S.reels[held.a.c].strip[held.a.i];
      title = T('shop.move.t', { name: cellInfo(cell).title + levelText(cell) }); desc = T('shop.move.d');
    } else if (ui.reelInfo != null && S.reels[ui.reelInfo]) {
      const rd = reelText(ui.reelInfo); title = rd[0]; desc = rd[1];
    }
    else if (held && held.kind === 'offer' && hv && hv.key && hv.key.startsWith('scell:')) {
      const [, c, i] = hv.key.split(':').map(Number);
      const pv = F.cellPreview(G, c, i), name = I.comp(offers[held.k].t);
      title = T('shop.here');
      desc = pv.r === 'max' ? T('shop.pv.max') : pv.r === 'cap' ? T('shop.msg.cap', { name: name, n: pv.cap }) : pv.r === 'coins' ? T('shop.msg.coins') + '(' + pv.cost + (I.lang === 'ja' ? '貨' : I.lang === 'ko' ? ' 화폐' : ' coins') + ')'
        : pv.r === 'upgrade' ? T('shop.pv.up') + ' ' + T('shop.upgradeCost', { n: pv.cost }) : pv.r === 'blank' ? T('shop.pv.blank', { name: name }) : T('shop.pv.replace', { name: I.comp(pv.old) });
    } else if (held && held.kind === 'move' && hv && hv.key && hv.key.startsWith('scell:') && (() => { const [, c, i] = hv.key.split(':').map(Number); return F.cellPreview(G, c, i).r === 'cap-move'; })()) {
      const [, c, i] = hv.key.split(':').map(Number), pv = F.cellPreview(G, c, i);
      title = T('tool.swap'); desc = T('shop.msg.capMove', { name: I.comp(pv.t), n: LR.RULES.capPerReel }); warn = true;
    } else if (hv && hv.info && !held && !ui.pend) { title = hv.info.title; desc = hv.info.desc; }
    else if (held && held.kind === 'offer') { const ot = offers[held.k].t; title = T('shop.holding', { name: I.comp(ot) }) + (sh.mode === 'cargo' ? '' : ' ' + LR.price(S, ot) + (I.lang === 'ja' ? '貨' : I.lang === 'ko' ? ' 화폐' : ' coins')); desc = T('comp.' + ot + '.d') + ' ' + T(LR.MAXLV[ot] ? 'shop.add.vs.up' : 'shop.add.plain') + (LR.RULES.capPerReel ? ' ' + T('shop.capNote', { n: LR.RULES.capPerReel }) + '.' : ''); }
    else if (held && held.kind === 'swap') { title = T('tool.swap'); desc = held.a ? T('shop.swap.b') : T('shop.swap.a'); }
    else if (held && held.kind === 'remove') { title = T('tool.remove'); desc = T('shop.remove.d'); }
    else if (ui.pend) {
      const k = ui.pend;
      title = T('tool.' + k); desc = T('tool.' + k + '.d');
      const price = k === 'wick' ? LR.wickPrice(S) : k === 'zen' ? LR.zenPrice(S) : F.rerollPrice(G);
      const dis = (k === 'wick' && S.src >= F.wickCap(G)) || (k === 'zen' && S.maxTokens >= LR.MAX_TOKENS);
      if (k === 'wick') desc += ' ' + T('shop.wickCap', { n: F.wickCap(G) }) + (I.lang === 'ja' ? '（夜が進むと上がる）。' : I.lang === 'ko' ? '(밤이 지나면 오릅니다).' : ' (rises as the nights go on).');
      action = { label: dis ? T('tool.max') : T('shop.buy', { p: price }), disabled: dis || S.coins < price, cb: () => shopBuy(k) };
    } else if (sh.mode === 'cargo') { title = T('shop.cargo.t'); desc = T('shop.cargo.d'); }
    else if (newReelNext()) { const nr = newReelNext(); title = '✦ ' + T('shop.newReel', nr); desc = T('shop.newReel.d') + ' ' + T(F.canMove(G) ? 'shop.idle.d2' : 'shop.idle.d'); }
    else { title = T('shop.idle.t'); desc = T(F.canMove(G) ? 'shop.idle.d2' : 'shop.idle.d'); }
    const aw = action ? Math.min(b.w * 0.38, 170 * L.u) : 0;
    const tw = b.w - pad * 2 - (aw ? aw + 8 : 0);
    let ty = b.y + pad;
    const tight = b.h < sz * 4.6;
    if (title && !tight) { A.text(g, title, b.x + pad, ty + sz * 0.6, sz * 1.02, C.gold, 'left', 800, { maxW: tw }); ty += sz * 1.35; }
    else if (title && desc) {
      const tw2 = Math.min(A.measure(g, title, sz * 0.95, 800), tw * 0.45) + 6;
      A.text(g, title, b.x + pad, ty + sz * 0.62, sz * 0.95, C.gold, 'left', 800, { maxW: tw * 0.45 });
      A.paraFit(g, desc, b.x + pad + tw2, ty - 1, tw - tw2, b.y + b.h - ty - 2, sz * 0.95, 9.5, warn ? '#ffb08a' : C.cream);
      desc = '';
    } else if (title) A.text(g, title, b.x + pad, ty + sz * 0.6, sz, C.gold, 'left', 800, { maxW: tw });
    if (desc) A.paraFit(g, desc, b.x + pad, ty, tw, b.y + b.h - ty - 4, sz, 10, warn ? '#ffb08a' : C.cream);
    if (action) button('buy', { x: b.x + b.w - pad - aw, y: b.y + (b.h - Math.min(b.h - 12, 52)) / 2, w: aw, h: Math.min(b.h - 12, 52) }, { kind: 'primary', label: action.label, disabled: action.disabled, size: sz * 1.05, guard: true }, action.cb);
  }
  function levelText(cell) {
    if (cell.t === 'flame') return ' +' + cell.lv;
    if (cell.t === 'lens') return ' ×' + (cell.lv + 1);
    if (cell.t === 'ember') return ' +' + cell.n;
    return '';
  }
  // リールの中身：部品の数と、窓（続いた三コマ）に入る停止位置の数
  function reelText(c) {
    const reel = G.S.reels[c], d = LAB.density(reel.strip);
    const order = ['flame', 'ember', 'lens', 'up', 'down', 'prism', 'col', 'blank'];
    const sep = I.lang === 'ja' ? '・' : I.lang === 'ko' ? '·' : ', ';
    const parts = order.filter(t => d.count[t]).map(t => T('short.' + t) + (I.lang === 'ja' ? '' : ' ') + d.count[t]);
    const wins = order.filter(t => t !== 'blank' && d.window[t]).map(t => T('short.' + t) + ' ' + d.window[t] + '/' + d.len);
    let desc = T('shop.reel.parts') + parts.join(sep) + '\n';
    if (wins.length) desc += T('shop.reel.win') + wins.join(sep) + '\n';
    desc += d.count.blank ? T('shop.reel.tip') : T('shop.reel.loop');
    return [T('shop.reel.t', { n: c + 1, len: d.len }), desc];
  }
  function drawOffers(L, P) {
    const S = G.S, sh = G.shop, cargo = sh.mode === 'cargo', offers = F.offers(G), held = sh.held, t = V.time;
    const n = offers.length, gap = 8;
    const cw = Math.min((P.w - gap * (n - 1)) / n, 170 * L.u), ch = Math.min(P.h, cw * 1.3);
    const x0 = P.x + (P.w - (n * cw + (n - 1) * gap)) / 2, y = P.y + (P.h - ch) / 2;
    const sz = L.mode === 'landscape' ? fs(L, 16, 11) : fs(L, 13, 11);
    offers.forEach((o, k) => {
      const x = x0 + k * (cw + gap);
      const price = cargo ? 0 : LR.price(S, o.t), can = !o.sold && F.affordable(G, o.t), upd = !cargo && price > LR.PRICE[o.t];
      const sel = held && held.kind === 'offer' && held.k === k;
      const key = 'offer:' + k;
      const lift = sel ? -4 : pressed(key) ? 2 : 0;
      g.save();
      A.rr(g, x, y + lift, cw, ch, 10);
      const bg = g.createLinearGradient(0, y, 0, y + ch); bg.addColorStop(0, sel ? '#4a3416' : '#2a1c10'); bg.addColorStop(1, sel ? '#2a1c0a' : '#160e08');
      g.fillStyle = bg; g.fill();
      g.lineWidth = sel ? 3 : 1.5; g.strokeStyle = sel ? C.gold : hovering(key) && !o.sold ? C.brassL : 'rgba(214,170,90,0.6)'; g.stroke();
      g.globalAlpha = o.sold ? 0.28 : can ? 1 : 0.55;
      const isz = Math.min(cw * 0.78, ch * 0.58);
      A.cell(g, LR.cell(o.t), x + (cw - isz) / 2, y + lift + ch * 0.06, isz, isz, t);
      A.text(g, I.comp(o.t), x + cw / 2, y + lift + ch * 0.06 + isz + sz * 0.9, sz, C.cream, 'center', 800, { maxW: cw - 8, min: 9 });
      if (cargo) A.text(g, T('shop.free'), x + cw / 2, y + lift + ch - sz * 0.95, sz, '#9ff0b0', 'center', 800);
      else {
        const ps = String(price), pw = A.measure(g, ps, sz * 1.1, 900);
        A.coin(g, x + cw / 2 - pw / 2 - sz * 0.45, y + lift + ch - sz * 0.95, sz * 0.48);
        A.text(g, ps, x + cw / 2 + sz * 0.25, y + lift + ch - sz * 0.92, sz * 1.1, can || o.sold ? '#ffd166' : '#ff8a6a', 'center', 900);
        if (upd) A.text(g, '▲', x + cw / 2 + sz * 0.45 + pw / 2 + sz * 0.15, y + lift + ch - sz * 1.05, sz * 0.62, '#ffb08a', 'left', 900);
      }
      g.restore();
      if (o.sold) A.text(g, T('shop.sold'), x + cw / 2, y + ch * 0.42, sz * 0.95, C.cream, 'center', 800, { stroke: 'rgba(0,0,0,0.7)', maxW: cw - 6 });
      const own = LR.owned(S, o.t);
      item(x, y, cw, ch, { key: key, cb: o.sold ? null : () => shopSelectOffer(k), info: { title: I.comp(o.t) + (cargo ? '' : ' ' + price + (I.lang === 'ja' ? '貨' : I.lang === 'ko' ? ' 화폐' : ' coins')), desc: T('comp.' + o.t + '.d') + (upd ? ' ' + T('shop.price.up', { n: own }) + '(' + T('shop.ownNote') + ')' : ''), kind: 'part', cell: LR.cell(o.t) } });
    });
  }
  function drawTools(L, P) {
    const S = G.S, sh = G.shop, held = sh.held, ui = V.shopUI;
    const sz = L.mode === 'landscape' ? fs(L, 15.5, 11) : fs(L, 13, 11);
    const tools = [
      ['wick', 'wick', T('tool.wick.s', { a: S.src, b: S.src + 1 }), LR.wickPrice(S), S.src >= F.wickCap(G)],
      ['zen', 'gear', T('tool.zen.s', { a: S.maxTokens, b: S.maxTokens + 1 }), LR.zenPrice(S), S.maxTokens >= LR.MAX_TOKENS],
      ['remove', 'remove', T('tool.remove.s'), LR.REMOVE_PRICE, false],
      ['reroll', 'reroll', '', F.rerollPrice(G), false],
      ['undoAll', 'undo', T('shop.undo.s'), null, false],
    ];
    const cols = L.mode === 'portrait' ? 3 : 3, rows = 2, gap = 6;
    const bw = (P.w - gap * (cols - 1)) / cols, bh = Math.min((P.h - gap) / rows, 76 * L.u);
    const y0 = P.y + (P.h - (bh * rows + gap)) / 2;
    tools.forEach(([k, icon, sub, price, maxed], i) => {
      const x = P.x + (i % cols) * (bw + gap), y = y0 + Math.floor(i / cols) * (bh + gap);
      const armed = k === 'undoAll' && V.shopUI.undoArm && now() - V.shopUI.undoArm < 3;
      const active = (held && held.kind === k) || ui.pend === k || armed;
      const label = k === 'undoAll' ? T('shop.undo') : T('tool.' + k);
      const subT = maxed ? (k === 'wick' ? T('shop.wickMax', { n: F.wickCap(G) }) : T('tool.max')) : price == null ? (armed ? T('shop.undo.arm') : sub) : (sub ? sub + ' · ' : '') + price + (I.lang === 'ja' ? '貨' : I.lang === 'ko' ? ' 화폐' : '');
      button('tool:' + k, { x: x, y: y, w: bw, h: bh }, { kind: armed ? 'brass' : 'dark', active: active, icon: icon, label: label, size: sz, sub: subT, info: { title: label, desc: k === 'undoAll' ? T('shop.undo.d') : T('tool.' + k + '.d') } }, () => shopTool(k));
    });
  }

  // ---------- タイトル・結末 ----------
  function drawTitle() {
    const L = layout();
    const t = V.time, d = V.demo;
    drawSeaBack(L, 1, t, 0);
    A.laneMarks(g, L, t);
    for (let l = 0; l < 3; l++) A.reef(g, L.reefX, L.laneY[l] + L.laneH * 0.3, L.ss * 0.9, t, false, l * 7 + 3);
    // 飾りの光と、ゆっくり進む舟
    for (let l = 0; l < 3; l++) A.seaBeam(g, L.beamX, L.laneX1 + 20, L.laneY[l], 3 + l * 3, 0.55 + 0.2 * Math.sin(t * 0.9 + l * 2.1), L.laneH, t, false);
    const types = ['boat', 'cargo', 'fast'];
    for (let l = 0; l < 3; l++) {
      const span = L.laneX1 - L.reefX + 160;
      const x = L.laneX1 + 80 - ((t * (14 + l * 5) + l * 170) % span);
      A.ship(g, types[l], x, L.laneY[l] + L.laneH * 0.26, L.ss * [0.92, 1, 1.08][l], t, { lit: 0.6, glow: 0.15 });
    }
    A.lighthouse(g, L.tower, t, { glow: [0.7, 0.7, 0.7] });
    void d;
    V.items.length = 0;
    // ロゴ
    const lg = L.logo;
    const big = clamp(Math.min(lg.w * 0.13, V.H * 0.085), 30, 100);
    A.text(g, 'LUMEN REEL', lg.x, lg.y, big, C.gold, 'center', 900, { serif: true, stroke: '#1a0f30', sw: big * 0.1, glow: 'rgba(255,190,80,0.55)', blur: 28, maxW: lg.w * 0.95 });
    A.text(g, T('game.beyond'), lg.x + Math.min(A.measure(g, 'LUMEN REEL', big, 900, true), lg.w * 0.95) * 0.36, lg.y + big * 0.62, big * 0.38, '#bdf0ff', 'center', 800, { serif: true, stroke: '#0a1024' });
    A.text(g, T('game.sub'), lg.x, lg.y + big * 1.18, big * 0.24, C.cream, 'center', 700, { stroke: '#0a1024', maxW: lg.w * 0.95 });
    // メニュー
    const m = L.menu, sz = fs(L, 17, 14);
    const bh = clamp(m.h / 7.2, 46, 64), gap = clamp(bh * 0.2, 8, 14);
    let y = m.y;
    button('start', { x: m.x, y: y, w: m.w, h: bh * 1.15 }, { kind: 'primary', label: T('title.start'), size: sz * 1.35, guard: true }, () => { SND.init(); SND.click(); newGame(false); });
    y += bh * 1.15 + gap;
    if (V.hasSave) { button('continue', { x: m.x, y: y, w: m.w, h: bh }, { kind: 'dark', label: T('title.continue'), size: sz, guard: true }, () => { SND.init(); SND.click(); continueGame(); }); y += bh + gap; }
    if (hardOpen()) { button('hard', { x: m.x, y: y, w: m.w, h: bh }, { kind: 'dark', label: T('title.hard'), size: sz, guard: true, info: { title: T('title.hard'), desc: T('hard.desc') } }, () => { SND.init(); SND.click(); newGame(true); }); y += bh + gap; }
    const hw = (m.w - gap) / 2;
    button('thelp', { x: m.x, y: y, w: hw, h: bh }, { kind: 'dark', icon: 'help', label: T('title.help'), size: sz * 0.85 }, () => { V.overlay = { kind: 'help', t0: V.time }; V.helpScroll = 0; SND.click(); });
    button('tset', { x: m.x + hw + gap, y: y, w: hw, h: bh }, { kind: 'dark', icon: 'gear', label: T('title.settings'), size: sz * 0.85 }, () => { V.overlay = { kind: 'settings', t0: V.time }; SND.click(); });
    y += bh + gap;
    let tly = y + sz * 0.5;
    const line = (str, col) => { A.text(g, str, m.x + m.w / 2, tly, sz * 0.8, col || C.cream, 'center', 600, { stroke: '#0a1024', maxW: m.w }); tly += sz * 1.1; };
    if (V.best.n) line(T('title.best', { w: V.best.n.wrecks, s: V.best.n.stars }));
    if (V.best.h) line(T('title.bestHard', { w: V.best.h.wrecks, s: V.best.h.stars }));
    if (!hardOpen()) line(T('title.hardLocked'), 'rgba(246,236,214,0.6)');
    if (V.legacy && V.legacy.n) line(T('title.legacy', { w: V.legacy.n.wrecks }), 'rgba(246,236,214,0.55)');
    // 言語の切り替え（右上）
    const lw = 116, lh = 40, lx = L.x1 - lw - 10, ly = L.y0 + 8;
    const LCYC = ['ko', 'ja', 'en'], LNAM = { ko: '日本語', ja: 'English', en: '한국어' };
    button('tlang', { x: lx, y: ly, w: lw, h: lh }, { kind: 'dark', icon: 'globe', label: LNAM[I.lang] || 'English', size: 14 }, () => { setLang(LCYC[(LCYC.indexOf(I.lang) + 1) % 3]); SND.click(); });
    A.text(g, T('title.foot'), V.W / 2, L.y1 - 12, fs(L, 11, 10), 'rgba(246,236,214,0.6)', 'center', 500, { maxW: L.w - 20 });
    if (V.overlay) drawOverlay(Object.assign({}, L, { sea: { x: 0, y: 0, w: V.W, h: V.H, bottom: V.H }, status: { y: 0, h: 0 }, ctrl: { y: V.H }, mach: { h: 0 } }));
  }
  function drawEnding() {
    const L = layout();
    const t = V.time - V.endT0;
    drawSeaBack(L, 1, V.time, 1);
    A.laneMarks(g, L, V.time);
    // 港へ帰る船たち（ひかり丸、双胴船、船団、そして小舟たち）
    const k = L.laneH * 3 / 260;
    A.liner(g, L.laneX1 + 240 * k - Math.min(t, 24) * 26 * L.u, L.laneY[0] - L.laneH * 0.6, L.laneY[2] + L.laneH * 0.5, L.ss, V.time, { lit: 1 });
    for (let i = 0; i < 6; i++) { const x = L.laneX1 + 60 + i * 90 * L.u - Math.min(t, 16) * 40 * L.u; A.ship(g, ['boat', 'fast', 'cargo'][i % 3], x, L.laneY[i % 3] + L.laneH * 0.3, L.ss, V.time, { lit: 1 }); }
    A.flot(g, L.laneX1 + 420 * L.u - Math.min(t, 20) * 34 * L.u, L.laneY[2] + L.laneH * 0.3, L.ss, V.time, { left: 8, frac: 1, gap: 15 });
    A.twin(g, L.laneX1 + 640 * L.u - Math.min(t, 22) * 30 * L.u, L.laneY[0] + L.laneH * 0.26, L.laneY[1] + L.laneH * 0.26, L.ss, V.time, { lit1: 1, lit2: 1, done1: true, done2: true });
    A.lighthouse(g, L.tower, V.time, { glow: [0.55, 0.55, 0.55] });
    V.items.length = 0;
    if (V.endStage === 'result') { if (t > 1.0) drawResult(L, t); return; }
    if (t > 0.3) {
      const a = clamp((t - 0.3) / 0.8, 0, 1); g.globalAlpha = a;
      const S = G.S, sz = L.mode === 'landscape' ? Math.min(fs(L, 18, 13), (L.h - 30) / 25) : fs(L, 15, 13);
      const w = Math.min(L.w - 20, (L.mode === 'landscape' ? 600 : 520) * L.u), h = Math.min(L.h - 20, sz * 25);
      const x = L.mode === 'portrait' ? L.x0 + (L.w - w) / 2 : L.x0 + L.w * 0.6 - w / 2, y = L.mode === 'portrait' ? L.y1 - h - 10 : L.y0 + (L.h - h) / 2;
      A.panel(g, x, y, w, h);
      A.text(g, T('end.t'), x + w / 2, y + sz * 2, sz * 2.2, C.gold, 'center', 900, { serif: true, maxW: w - 30 });
      // 結びの文は二行になっても称号に重ならないよう、決まった高さに収める
      A.paraFit(g, T('end.d'), x + w / 2, y + sz * 3.15, w - 40, sz * 2.6, sz * 0.95, sz * 0.7, C.cream, { align: 'center' });
      A.text(g, T('rank.' + F.rankKey(S)), x + w / 2, y + sz * 7.0, sz * 1.9, '#fff', 'center', 900, { serif: true, glow: 'rgba(255,210,120,0.6)', maxW: w - 30 });
      const rows = [['end.guided', T('unit.ship', { n: S.guided })], ['end.boats', T('unit.ship', { n: S.guidedBoats })], ['end.wrecks', T('unit.ship', { n: S.wrecks })], ['end.shot', I.big(S.bestShot)], ['end.zoros', T('unit.times', { n: S.zoros })], ['end.retries', T('unit.times', { n: S.retries })]];
      rows.forEach((r, i) => { const yy = y + sz * 8.8 + i * sz * 1.75; A.text(g, T(r[0]), x + sz * 1.5, yy, sz, C.cream, 'left', 600, { maxW: w * 0.62 }); A.text(g, r[1], x + w - sz * 1.5, yy, sz * 1.1, C.light, 'right', 800); });
      if (V.newBest) A.text(g, T('end.best'), x + w / 2, y + sz * 19.6, sz, C.gold, 'center', 800);
      const bw = (w - sz * 3 - 16) / 3, bh = Math.max(48, sz * 3);
      const by = y + h - bh - sz;
      button('again', { x: x + sz * 1.5, y: by, w: bw, h: bh }, { kind: 'dark', label: T('end.again'), size: sz * 0.92, guard: true }, () => { SND.click(); newGame(false); });
      button('ehard', { x: x + sz * 1.5 + bw + 8, y: by, w: bw, h: bh }, { kind: 'dark', disabled: !hardOpen(), label: T('end.hard'), size: sz * 0.92, guard: true, info: { title: T('title.hard'), desc: T('hard.desc') } }, () => { SND.click(); newGame(true); });
      button('etitle', { x: x + sz * 1.5 + 2 * (bw + 8), y: by, w: bw, h: bh }, { kind: 'dark', label: T('end.title'), size: sz * 0.92, guard: true }, () => { SND.click(); toTitle(); });
      g.globalAlpha = 1;
    }
  }

  // 二十夜の記録：通算の成果、章ごとの救助、完成した灯台（最後のリールの中身）
  function drawResult(L, t) {
    const S = G.S, hist = G.ext.hist || [], rec = G.ext.rec || {};
    const a = clamp((t - 1.0) / 0.6, 0, 1); g.globalAlpha = a;
    const port = L.mode === 'portrait';
    const sz = port ? fs(L, 14, 12) : Math.min(fs(L, 16, 12), (L.h - 30) / 31);
    const w = Math.min(L.w - 20, (port ? 520 : 720) * L.u), h = Math.min(L.h - 20, sz * 31);
    const x = port ? L.x0 + (L.w - w) / 2 : L.x0 + L.w * 0.58 - w / 2, y = port ? L.y0 + (L.h - h) / 2 : L.y0 + (L.h - h) / 2;
    A.panel(g, x, y, w, h);
    A.text(g, T('res.t'), x + w / 2, y + sz * 1.9, sz * 1.9, C.gold, 'center', 900, { serif: true, maxW: w - 30 });
    // 通算
    const rows = [['end.guided', T('unit.ship', { n: S.guided })], ['res.boats', T('unit.ship', { n: S.guidedBoats })], ['end.maxBoats', T('unit.ship', { n: rec.maxBoats || 0 })],
      ['end.wrecks', T('unit.ship', { n: S.wrecks })], ['end.shot', I.big(S.bestShot)], ['end.zoros', T('unit.times', { n: S.zoros })], ['end.retries', T('unit.times', { n: S.retries })]];
    const colW = (w - sz * 3) / 2;
    rows.forEach((r, i) => { const cx = x + sz * 1.5 + (i % 2) * colW, yy = y + sz * 4.1 + Math.floor(i / 2) * sz * 1.55; const vw = A.measure(g, r[1], sz, 800); A.text(g, T(r[0]), cx, yy, sz * 0.86, C.cream, 'left', 600, { maxW: Math.max(sz * 3, colW - sz * 1.6 - vw), min: sz * 0.5 }); A.text(g, r[1], cx + colW - sz, yy, sz, C.light, 'right', 800); });
    // 章ごとの救助（船団の小舟も一隻ずつ）
    let yy = y + sz * 10.6;
    A.text(g, T('res.chapters'), x + sz * 1.5, yy, sz * 0.9, C.gold, 'left', 800);
    const chs = LR.CHAPTERS.map(c => hist.filter(e => e.night >= c.from && e.night <= c.to).reduce((s2, e) => s2 + (e.boats || 0), 0));
    const mx = Math.max(1, ...chs), bw = (w - sz * 3) / 5;
    chs.forEach((v, i) => {
      const bx = x + sz * 1.5 + i * bw, bh = sz * 3.2 * v / mx;
      g.fillStyle = 'rgba(246,236,214,0.12)'; g.fillRect(bx + bw * 0.18, yy + sz * 0.9, bw * 0.64, sz * 3.2);
      const gr = g.createLinearGradient(0, yy + sz * 4.1 - bh, 0, yy + sz * 4.1); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#c8782a');
      g.fillStyle = gr; g.fillRect(bx + bw * 0.18, yy + sz * 0.9 + sz * 3.2 - bh, bw * 0.64, bh);
      A.text(g, String(v), bx + bw / 2, yy + sz * 0.9 + sz * 3.2 - bh - sz * 0.45, sz * 0.78, C.light, 'center', 800);
      A.text(g, T('ch.label', { n: i + 1 }), bx + bw / 2, yy + sz * 4.75, sz * 0.72, 'rgba(246,236,214,0.75)', 'center', 700, { maxW: bw - 2 });
    });
    // 完成した灯台：最後のリールの中身
    yy += sz * 6.0;
    A.text(g, T('res.build'), x + sz * 1.5, yy, sz * 0.9, C.gold, 'left', 800);
    const n = S.reels.length, maxLen = Math.max(...S.reels.map(r => r.strip.length));
    const bh2 = Math.max(46, sz * 2.8), availH = (y + h - bh2 - sz * 1.4) - (yy + sz * 0.8);
    const cs = Math.min((w - sz * 3) / Math.max(maxLen, 8), availH / n, sz * 3.2);
    S.reels.forEach((r, c) => r.strip.forEach((cell, i) => A.cell(g, cell, x + sz * 1.5 + i * cs, yy + sz * 0.8 + c * cs, cs, cs, V.time, { k: 0.86 })));
    const bw2 = Math.min(w - 40, 260 * L.u);
    button('resNext', { x: x + (w - bw2) / 2, y: y + h - bh2 - sz * 0.8, w: bw2, h: bh2 }, { kind: 'primary', label: T('res.next'), size: sz * 1.2, guard: true }, () => { SND.click(); V.endStage = 'ending'; V.endT0 = V.time; });
    g.globalAlpha = 1;
  }

  // ---------- 画面の大きさ ----------
  function readSafe() {
    if (!probe) return { t: 0, r: 0, b: 0, l: 0 };
    const cs = getComputedStyle(probe);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }
  function fit() {
    const W = Math.max(280, Math.round(window.innerWidth)), H = Math.max(280, Math.round(window.innerHeight));
    V.W = W; V.H = H; V.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.round(W * V.dpr); cv.height = Math.round(H * V.dpr);
    V.safe = readSafe();
    V.lkey = ''; CACHE.clear();
  }
  function layout() {
    const n = G.S ? G.S.reels.length : 3;
    const cargo = V.scene === 'shop' && G.shop && G.shop.mode === 'cargo';
    const lab = V.scene === 'shop' && V.shopUI.lab;
    const key = V.scene + ':' + V.W + 'x' + V.H + ':' + n + ':' + cargo + ':' + lab + ':' + JSON.stringify(V.safe);
    if (key !== V.lkey || !V.lay) {
      if (V.scene === 'play' || lab) V.lay = LAY.play(V.W, V.H, V.safe, n);
      else if (V.scene === 'shop') V.lay = LAY.shop(V.W, V.H, V.safe, n, cargo);
      else V.lay = LAY.scenic(V.W, V.H, V.safe);
      V.lkey = key;
    }
    return V.lay;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 120));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);

  // ---------- ループ ----------
  function render() {
    g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    V.items = [];
    try {
      if (V.scene === 'title') drawTitle();
      else if (V.scene === 'play') drawPlay();
      else if (V.scene === 'shop') { if (V.shopUI.lab && V.lab) drawLab(); else drawShop(); }
      else if (V.scene === 'ending') drawEnding();
    } catch (e) { console.error(e); }
    V.hover = null;
    if (V.ptrType === 'mouse') for (let i = V.items.length - 1; i >= 0; i--) { const it = V.items[i]; if (inside(V.mouse, it) && (it.cb || it.info)) { V.hover = it; break; } }
    cv.style.cursor = V.hover && V.hover.cb ? 'pointer' : 'default';
  }
  // 開発・検証用のフック（ブラウザのコンソールから使う）
  const DBG = window.LRB = {
    hold: false, V: V, LR: LR, F: F,
    get G() { return G; }, set G(v) { G = v; },
    step(n, dt) { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); render(); },
    render: render,
    primary: primary, nudge: nudge, toggleHold: toggleHold,
    newGame: newGame, continueGame: continueGame, toTitle: toTitle, openEnding: openEnding,
    // 夜をすぐに始める（検証用）。fn(S) で状態を整えてから夜に入る
    night(nightNo, opts) {
      opts = opts || {};
      G = F.create(hooks);
      G.S = LR.newGame(opts.seed || 777, !!opts.hard);
      G.S.night = nightNo;
      LR.seedShop(G.S, 0); LR.rollOffers(G.S);
      if (opts.prep) opts.prep(G.S);
      V.disp.coins = G.S.coins; V.disp.stars = G.S.stars;
      enterNight(F.beginNight(G));
      if (opts.skipIntro !== false) { V.overlay = null; F.dismissIntro(G); }
      return G;
    },
    shop(mode) { F.openShop(G, mode || 'advance'); openShopView(); },
    cargo(count) { F.openCargo(G, count || 1); openShopView(); },
    exportLog: () => F.exportLog(G),
    dawn() { F.openDawn(G); openDawnView(); },
    fail() { G.phase = 'fail'; V.overlay = { kind: 'fail', t0: V.time - 2, liner: false }; },
    overlay(kind) { V.overlay = { kind: kind, t0: V.time - 2 }; },
    setLang: setLang,
    // 工房と光学実験室（検証用）
    openLab: openLab, closeLab: closeLab, labSpin: labSpin, labShine: labShine, labNudge: labNudge, labHold: labHold, labSetBase: labSetBase,
    get lab() { return V.lab; }, get labV() { return V.labV; },
    undoMove: shopUndoMove, redoMove: shopRedoMove, shopCell: shopCell,
    syncShips: syncShips, syncReels: syncReels, recalc: recalc,
    phase: () => G.phase, scene: () => V.scene,
    busy: () => !!(V.timers.length || V.reels.some(r => r.tw) || (G.phase === 'fire')),
    // 押せるものの一覧（CSS px の中心座標）
    buttons() { return V.items.filter(it => it.cb || it.info || it.swipe).map(it => ({ key: it.key, x: it.x + it.w / 2, y: it.y + it.h / 2, w: it.w, h: it.h, enabled: !!it.cb, swipe: !!it.swipe })); },
    layout: () => V.lay,
    fps: 0,
  };
  let lastT = 0, fpsN = 0, fpsT = 0;
  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastT) / 1000 || 0)); lastT = ts;
    fpsN++; fpsT += dt; if (fpsT >= 1) { DBG.fps = fpsN / fpsT; fpsN = 0; fpsT = 0; }
    if (!DBG.hold) { update(dt * V.speed); render(); }
    requestAnimationFrame(loop);
  }
  fit(); loadBest(); toTitle();
  requestAnimationFrame(loop);
})();
