// REALMFORGE I — TOWN ／ 全体の進行。ルール（sim）・描画（render）・入力（input）・画面（ui）・音（audio）をつなぐ。
(function () {
  'use strict';
  const RF = window.RF, Sim = RF.Sim, R = RF.Render, B = RF.B, VT = RF.VT, N = RF.N;
  const SAVE_KEY = 'realmforge1_town_save', OPT_KEY = 'realmforge1_town_opts';
  const App = RF.App = {
    S: null, tool: null, sel: 0, selW: 0, hover: 0, ghost: null, speed: 1, paused: false, photo: false, orbit: true,
    running: false, overlay: null, showNeeds: false, rot: 0, follow: 0, hold: false, dbgSpeed: 1, ended: false,
    opts: { sfx: 0.6, music: 0.35, night: true, px: 0 }
  };
  const UI = () => RF.UI, AU = () => RF.Audio;

  // ───────── 保存 ─────────
  App.hasSave = function () { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
  App.readSave = function () { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  App.save = function () {
    if (!App.S || !App.running) return;
    try {
      const o = Sim.save(App.S);
      o.cam = { x: R.cam.tx, y: R.cam.ty, th: R.cam.tth, s: R.cam.ts };
      localStorage.setItem(SAVE_KEY, JSON.stringify(o));
    } catch (e) { /* 保存できなくても遊びは続ける */ }
  };
  App.saveOpts = function () { try { localStorage.setItem(OPT_KEY, JSON.stringify(App.opts)); } catch (e) { } };
  function loadOpts() { try { const o = JSON.parse(localStorage.getItem(OPT_KEY) || 'null'); if (o) Object.assign(App.opts, o); } catch (e) { } R.opts.night = App.opts.night; R.opts.px = App.opts.px; }

  // ───────── はじめる ─────────
  App.newGame = function (name, seed) {
    App.S = Sim.newGame(seed || 7, name);
    App.enter(null);
  };
  App.continueGame = function () {
    const o = App.readSave();
    if (!o) return App.newGame();
    App.S = Sim.load(o);
    App.enter(o.cam);
  };
  App.enter = function (c) {
    const S = App.S;
    App.tool = null; App.sel = 0; App.selW = 0; App.ghost = null; App.photo = false; App.orbit = false; App.ended = !!S.won; App.follow = 0;
    R.setPhoto(false);
    R.rebuildAll(S);
    R.parts.length = 0; R.floats.length = 0;
    const cx = (S.cx + 0.5) * VT, cy = (S.cy + 0.5) * VT;
    if (c) { Object.assign(R.cam, { x: c.x, y: c.y, th: c.th, s: c.s, tx: c.x, ty: c.y, tth: c.th, ts: c.s }); }
    else { R.cam.tth = R.cam.th = R.cam.th % 6.2832; Object.assign(R.cam, { tx: cx, ty: cy + 10, ts: 2.6, tth: Math.round(R.cam.th / 6.2832) * 6.2832 }); }
    R.stamp++;
    App.running = true; App.paused = false; App.speed = 1;
    if (UI()) UI().enter(S);
  };
  // 題字のうしろに映す街
  App.backdrop = function () {
    const o = App.readSave();
    try { App.S = o ? Sim.load(o) : Sim.newGame(7); } catch (e) { App.S = Sim.newGame(7); }
    R.rebuildAll(App.S);
    const S = App.S;
    Object.assign(R.cam, { x: (S.cx + 0.5) * VT, y: (S.cy + 0.5) * VT, tx: (S.cx + 0.5) * VT, ty: (S.cy + 0.5) * VT, s: 1.5, ts: 1.5, th: 0.5, tth: 0.5 });
    App.running = false; App.orbit = true;
  };

  // ───────── 道具 ─────────
  App.setTool = function (t) {
    App.tool = t; App.ghost = null; App.sel = 0; App.selW = 0; App.follow = 0; App.rotFixed = false; App.placedAt = null; App.paintedAt = null;
    // 景観の色分け：家や飾りを置くときはひとりでに出す。L キーで出したもの（'user'）は消さない
    if (App.overlay !== 'user') App.overlay = t && t.kind === 'build' && (t.type === 'house' || B[t.type].cat === 'deco') && App.S.tier >= 2 ? 'appeal' : null;
    App.updateGhost(true);
    if (UI()) UI().toolChanged();
  };
  App.cancel = function () {
    if (App.tool) { App.setTool(null); if (AU()) AU().sfx('click'); }
    else if (App.sel || App.selW) { App.sel = 0; App.selW = 0; App.follow = 0; if (UI()) UI().selectionChanged(); }
  };
  App.select = function (id) { App.sel = id; App.selW = 0; App.follow = 0; if (UI()) UI().selectionChanged(); };
  App.clickSelect = function (px, py) {
    const S = App.S;
    const w = R.pickWalker(S, px, py);
    if (w) { App.selW = w.id; App.sel = 0; App.follow = 0; if (AU()) AU().sfx('click'); if (UI()) UI().selectionChanged(); return; }
    const b = R.pickBuilding(S, px, py);
    App.sel = b ? b.id : 0; App.selW = 0; App.follow = 0;
    if (b && AU()) AU().sfx('select');
    if (UI()) UI().selectionChanged();
  };
  App.updateGhost = function (force) {
    const t = App.tool, S = App.S, m = RF.Input.m;
    if (!t || !S || App.photo) { App.ghost = null; return; }
    if (t.kind === 'paint') {
      const tt = R.pickTile(m.x, m.y), c = Sim.canPaint(S, t.p, tt[0], tt[1]);
      if (App.paintedAt && (App.paintedAt[0] !== tt[0] || App.paintedAt[1] !== tt[1])) App.paintedAt = null;
      App.ghost = { paint: t.p, x: tt[0], y: tt[1], ok: c.ok, why: c.why, lack: c.lack, same: !!c.same, just: !!(c.same && App.paintedAt), fi: t.p === 'field' && c.ok ? Sim.fieldInfo(S, tt[0], tt[1]) : null };
      return;
    }
    const d = B[t.type], g = R.s2g(m.x, m.y);
    const x = Math.round(g[0] / VT - d.size / 2), y = Math.round(g[1] / VT - d.size / 2);
    const old = App.ghost;
    // 置いた直後、同じ場所にとどまっている間は「ほかの建物があります」を出さない
    if (App.placedAt) { const q = App.placedAt; if (t.type !== q[3] || x >= q[0] + q[2] || x + d.size <= q[0] || y >= q[1] + q[2] || y + d.size <= q[1]) App.placedAt = null; }
    if (!force && old && old.type === t.type && old.x === x && old.y === y && old.rot0 === App.rot) return;
    const prev = Sim.preview(S, t.type, x, y);
    const fixed = (d.noroad && !d.onRoad) || App.rotFixed;
    const rot = d.onRoad ? 0 : fixed ? App.rot : Sim.autoRot(S, x, y, d.size, App.rot);
    App.ghost = { type: t.type, x, y, rot, rot0: App.rot, seed: (RF.hash2(x, y, S.seed + 77) * 1e6) | 0, ok: prev.ok, prev, just: !!App.placedAt };
  };
  App.tryPlace = function () {
    const t = App.tool, S = App.S;
    if (!t || t.kind !== 'build') return;
    App.updateGhost(true);
    const g = App.ghost; if (!g) return;
    RF.Input.last = [g.x, g.y];
    const b = Sim.place(S, t.type, g.x, g.y, g.rot, App.rotFixed || (B[t.type].noroad && !B[t.type].onRoad));
    if (!b) { if (AU()) AU().sfx('error'); if (UI()) UI().nudgeTip(); return; }
    App.placedAt = [g.x, g.y, B[t.type].size, t.type];
    if (B[t.type].unique) App.setTool(null);
    App.updateGhost(true);
  };
  App.paint = function (kind, x, y) {
    const ok = Sim.paint(App.S, kind, x, y);
    if (ok) { App.paintedAt = kind === 'erase' ? null : [x, y]; App.updateGhost(true); }
    return ok;
  };
  App.setSpeed = function (n) { if (n === 0) App.paused = !App.paused; else { App.speed = n; App.paused = false; } if (UI()) UI().speedChanged(); };
  App.setPhoto = function (v) {
    App.photo = v; App.orbit = v; R.setPhoto(v);
    if (v) { App.tool = null; App.ghost = null; App.sel = 0; App.selW = 0; }
    if (!v) R.forceT = null;
    if (UI()) UI().photoChanged();
  };

  App.onKey = function (code, e) {
    if (!App.running) return false;
    if (UI() && UI().modalOpen()) { if (code === 'Escape') { UI().closeModal(); return true; } return false; }
    switch (code) {
      case 'Escape': if (App.photo) App.setPhoto(false); else if (App.tool || App.sel || App.selW) App.cancel(); else if (UI()) UI().openMenu(); return true;
      case 'Space': App.setSpeed(0); return true;
      case 'Digit1': App.setSpeed(1); return true;
      case 'Digit2': App.setSpeed(2); return true;
      case 'Digit3': App.setSpeed(3); return true;
      case 'KeyR': App.rot = (App.rot + 1) & 3; App.rotFixed = true; App.updateGhost(true); if (AU()) AU().sfx('click'); return true;
      case 'KeyP': App.setPhoto(!App.photo); return true;
      case 'KeyL': App.overlay = App.overlay ? null : 'user'; return true;
      case 'KeyN': App.showNeeds = !App.showNeeds; return true;
      case 'KeyX': case 'Delete': App.setTool({ kind: 'paint', p: 'erase' }); return true;
      case 'KeyM': if (UI()) UI().toggleMute(); return true;
      case 'KeyH': if (UI()) UI().openHelp(); return true;
      case 'Home': R.cam.tth = Math.round(R.cam.tth / 6.2832) * 6.2832; return true;
    }
    return false;
  };

  // 王城の完成：城へ寄り、花火を上げ、結びの紙を出す
  App.onWin = function () {
    if (App.ended) return;
    App.ended = true;
    const S = App.S, c = S.blds.find(b => b.type === 'castle');
    App.setTool(null); App.sel = 0; App.selW = 0; if (UI()) UI().selectionChanged();
    if (c) { R.focus((c.x + 2) * VT, (c.y + 2) * VT, 2.2); App.orbit = true; App.fw = { t: 14, n: 0, x: (c.x + 2) * VT, y: (c.y + 2) * VT }; }
    App.speed = 1; App.paused = false; if (UI()) UI().speedChanged();
    setTimeout(() => { if (UI() && App.S === S) UI().ending(); }, 5200);
  };

  // ───────── 毎こま ─────────
  let last = 0, saveT = 0, ghostT = 0;
  function advance(dt) {
    const S = App.S; if (!S) return;
    RF.Input.update(dt);
    if (App.orbit) R.cam.tth += dt * (App.running ? 0.11 : 0.07);
    const halted = App.paused || (UI() && UI().modalOpen() && !App.fw);
    if (App.fw) {
      const f = App.fw; f.t -= dt; f.n -= dt;
      if (f.n <= 0) { f.n = 0.25 + Math.random() * 0.5; R.firework(f.x + (Math.random() - 0.5) * 90, f.y + (Math.random() - 0.5) * 90, 55 + Math.random() * 40, [0xffd060, 0xff8a8a, 0x8ad0ff, 0xb0ff9a, 0xffffff, 0xe0a0ff][(Math.random() * 6) | 0]); if (AU()) AU().sfx('firework'); }
      if (f.t <= 0) App.fw = null;
    }
    if (App.running && !halted) {
      let g = dt * App.speed * App.dbgSpeed, n = 0;
      while (g > 1e-6 && n++ < 400) { const st = Math.min(0.05, g); Sim.step(S, st); g -= st; }
    } else if (S.dirty) Sim.recalc(S);
    if (S.ev.length) {
      const evs = S.ev.splice(0);
      for (const e of evs) {
        R.onEvent(S, e);
        if (App.running) { if (AU()) AU().onEvent(S, e); if (UI()) UI().onEvent(S, e); }
        if (e.t === 'win') App.onWin();
        if (e.t === 'tier' || e.t === 'stage' || e.t === 'goal') saveT = 99;
      }
    }
    if (App.follow) { const w = S.walkers.find(q => q.id === App.follow); if (w) { R.cam.tx = w.x * VT; R.cam.ty = w.y * VT; } else { App.follow = 0; if (App.selW) { App.selW = 0; if (UI()) UI().selectionChanged(); } } }
    ghostT += dt;
    if (App.tool && (RF.Input.m.mode !== 'rot')) { if (ghostT > 0.25) { ghostT = 0; App.updateGhost(true); } else App.updateGhost(false); }
    else if (App.running && !App.photo && RF.Input.m.in && !RF.Input.m.mode) { const b = R.pickBuilding(S, RF.Input.m.x, RF.Input.m.y); App.hover = b ? b.id : 0; }
    else App.hover = 0;
    R.tick(dt);
    R.draw(S, { sel: App.sel, hover: App.tool ? 0 : App.hover, ghost: App.ghost, overlay: App.overlay, photo: App.photo || !App.running, showNeeds: App.showNeeds, speed: App.paused ? 0 : App.speed }, dt);
    if (UI()) UI().frame(dt);
    if (AU()) AU().frame(dt, S, App);
    saveT += dt;
    if (saveT > 15) { saveT = 0; App.save(); }
  }
  function frame(ts) {
    const dt = Math.max(0, Math.min(0.1, (ts - last) / 1000)); last = ts;
    if (!App.hold) { try { advance(dt); } catch (e) { console.error(e); App.err = String(e && e.stack || e); } }
    requestAnimationFrame(frame);
  }

  // ───────── 確認用の口 ─────────
  RF.debug = {
    hold(v) { App.hold = v; },
    step(n, dt) { for (let i = 0; i < (n || 1); i++) advance(dt || 1 / 60); },
    sim(sec) { const S = App.S; for (let t = 0; t < sec; t += 0.05) Sim.step(S, 0.05); },
    tileScreen(tx, ty) { const p = R.w2s((tx + 0.5) * VT, (ty + 0.5) * VT, 0); return [p[0] * R.px, p[1] * R.px]; },
    state() { const S = App.S; return { time: S.time, tier: S.tier, pop: S.pop, gold: Math.floor(S.gold), stock: S.stock, goal: S.goal, blds: S.blds.length, walkers: S.walkers.length, won: S.won, err: App.err || null, items: R.stats.items, ms: R.stats.ms, models: RF.Models.count() }; },
    look(tx, ty, s, th) { R.focus((tx + 0.5) * VT, (ty + 0.5) * VT, s, true); if (th !== undefined) { R.cam.th = R.cam.tth = th; R.stamp++; } },
    load(o) { App.S = Sim.load(o); App.enter(o.cam || null); }
  };

  window.addEventListener('load', () => {
    loadOpts();
    R.init(document.getElementById('view'));
    RF.Input.init(document.getElementById('view'), App);
    window.addEventListener('resize', () => R.resize());
    window.addEventListener('beforeunload', () => App.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) App.save(); });
    App.backdrop();
    if (UI()) UI().init(App); else App.newGame();
    if (AU()) AU().init(App);
    if (/[?&]autostart/.test(location.search)) { if (UI()) UI().hideTitle(); App.newGame(); }
    last = performance.now();
    requestAnimationFrame(frame);
  });
})();
