// REALMFORGE IV — REALMS ／ 起動・時の流れ・入力・保存
(function (G) {
  'use strict';
  const RF4 = G.RF4;
  const D = RF4.data, Sim = RF4.Sim, Map = RF4.Map, View = RF4.View, UI = RF4.UI, Audio = RF4.Audio;
  const { CITIES, CITY_IDS, DAY_SEC, MONTH } = D;
  const SAVE = 'rf4.save', YEAR = 'rf4.year';
  const qs = new URLSearchParams(location.search);

  const Game = {
    S: null, speed: 0, acc: 0, hold: false, last: 0, lastNews: null, terrAnim: null, focusAnim: null, speedBefore: 1,
    setSpeed(n) {
      this.speed = n;
      if (n > 0) this.speedBefore = n;
      UI.renderTop();
    },
    toggle() { this.setSpeed(this.speed > 0 ? 0 : (this.speedBefore || 1)); },
    focus(cid, zoom) {
      const C = CITIES[cid];
      if (!C) return;
      const v = Map.M.view;
      const z1 = zoom || v.z;
      // 左の札が開いていれば、その右の真ん中に
      const [x1, y1] = Map.centerFor(C.x, C.y, z1, 390);
      this.focusAnim = { x0: v.cx, y0: v.cy, x1, y1, z0: v.z, z1, t0: performance.now(), dur: 450 };
    },
    hasYear() { try { return !!localStorage.getItem(YEAR); } catch (e) { return false; } },
    start(S, fresh) {
      this.S = S;
      if (!S.chron) S.chron = [];
      this.lastNews = S.news[0] || null;
      UI.reset();
      View.init(S);
      Map.setTerritory(S, false);
      UI.hideTitle(); UI.hideEnding();
      UI.refresh();
      this.acc = 0;
      if (fresh) { this.setSpeed(0); Map.resetView(); UI.coachStart(S); }
      else { this.setSpeed(1); UI.renderCoach(); if (S.phase !== 'play') UI.renderEnding(S); }
      Audio.setMood(Sim.enemiesOf(S, 'player').length ? 'war' : 'calm');
    },
    newGame() {
      const seed = qs.has('seed') ? +qs.get('seed') : undefined;
      const S = Sim.newGame(seed);
      S.ev = [];
      try { localStorage.removeItem(YEAR); localStorage.removeItem('rf4.hist'); } catch (e) { /* なし */ }
      this.start(S, true);
      this.save();
    },
    continueGame() {
      let S = null;
      try { const s = localStorage.getItem(SAVE); if (s) S = Sim.load(s); } catch (e) { S = null; }
      if (!S) { this.newGame(); return; }
      this.start(S, false);
    },
    retryYear() {
      let S = null;
      try { const s = localStorage.getItem(YEAR); if (s) S = Sim.load(s); } catch (e) { S = null; }
      if (!S) { UI.toast({ icon: 'alarm', text: '1년 전의 기록이 없다', cls: 'warn' }); return; }
      // 捨てた先の控えは消す
      try { const hist = JSON.parse(localStorage.getItem('rf4.hist') || '[]').filter(h => JSON.parse(h).day <= S.day); localStorage.setItem('rf4.hist', JSON.stringify(hist)); } catch (e) { /* なし */ }
      this.start(S, false);
      this.setSpeed(0);
      UI.toast({ icon: 'scroll', text: UI.dateStr(S.day) + '부터 다시 시작(멈춤 상태: Space로 움직임)', dur: 6000 });
    },
    toTitle() {
      if (this.S && this.S.phase === 'play') this.save();
      this.S && UI.reset();
      this.setSpeed(0);
      UI.renderTitle(this.hasSave(), this.hasYear());
    },
    hasSave() { try { const s = localStorage.getItem(SAVE); if (!s) return false; const o = JSON.parse(s); return o.phase === 'play' || o.free; } catch (e) { return false; } },
    save() { if (!this.S) return; try { localStorage.setItem(SAVE, Sim.save(this.S)); } catch (e) { /* 保存できない */ } },
    // 出来事を画面・音・地図へ流す
    flushEvents() {
      const S = this.S;
      if (!S) return;
      const evs = S.ev.splice(0);
      let terr = false;
      evs.forEach(e => {
        View.onEvent(S, e);
        UI.onEvent(S, e);
        Audio.onEvent(S, e);
        if (e.t === 'capture' || e.t === 'vassal') terr = true;
        if (e.t === 'war' || e.t === 'peace') Audio.setMood(Sim.enemiesOf(S, 'player').length ? 'war' : 'calm');
        if (e.t === 'month') {
          this.save();
          // 3か月ごとに控えをとり、およそ1年前のものを「1年前から」に使う
          if (S.day % 90 === 0 && S.day > 0) {
            try {
              const hist = JSON.parse(localStorage.getItem('rf4.hist') || '[]');
              hist.push(Sim.save(S));
              while (hist.length > 5) hist.shift();
              localStorage.setItem('rf4.hist', JSON.stringify(hist));
              if (hist.length >= 2) localStorage.setItem(YEAR, hist[0]);
            } catch (er) { /* 保存できない */ }
          }
        }
        if (e.t === 'end') { this.save(); setTimeout(() => UI.renderEnding(S), 1600); }
      });
      // 便りに出た町は知られる・年代記
      let n = 0;
      for (const it of S.news) {
        if (it === this.lastNews) break;
        if (it.imp >= 2) it.c.forEach(c => { S.known[c] = true; });
        if (++n > 40) break;
      }
      this.lastNews = S.news[0] || null;
      if (terr) { Map.setTerritory(S, true); this.terrAnim = performance.now(); }
      if (evs.length) UI.refresh();
    },
    stepDay() {
      View.snap(this.S);
      Sim.step(this.S, 1);
      this.flushEvents();
    },
    update(dt) {
      const S = this.S;
      if (!S || S.phase !== 'play' || UI.blocking() || this.speed <= 0) return;
      this.acc += dt * this.speed;
      let guard = 0;
      while (this.acc >= DAY_SEC && guard++ < 8) {
        this.acc -= DAY_SEC;
        this.stepDay();
        if (UI.blocking() || S.phase !== 'play') { this.acc = 0; break; }
      }
      if (guard >= 8) this.acc = 0;
    },
    frac() { return this.speed > 0 && !UI.blocking() ? Math.min(1, this.acc / DAY_SEC) : 1; }
  };

  // ---------------------------------------------------------------- 毎フレーム
  let tUI = 0;
  function frame(now) {
    const dt = Math.max(0, Math.min(0.1, (now - (Game.last || now)) / 1000));
    Game.last = now;
    if (!Game.hold) tick(now, dt);
    requestAnimationFrame(frame);
  }
  function tick(now, dt) {
    try {
      Game.update(dt);
      animView(now);
      if (Game.S) {
        View.sync(Game.S, now, Game.frac());
        if (now - tUI > 300) { tUI = now; UI.renderTop(); UI.renderSide(); UI.renderPanel(); UI.renderCoach(); }
        UI.placeCoach();
      }
    } catch (err) {
      console.error(err);
      G.__rf4err = (G.__rf4err || []).concat([String(err && err.stack || err)]);
    }
  }
  function animView(now) {
    const f = Game.focusAnim;
    if (f) {
      const t = Math.min(1, (now - f.t0) / f.dur), e = 1 - Math.pow(1 - t, 3);
      const v = Map.M.view;
      v.cx = f.x0 + (f.x1 - f.x0) * e; v.cy = f.y0 + (f.y1 - f.y0) * e; v.z = f.z0 + (f.z1 - f.z0) * e;
      Map.clampView(); Map.applyView();
      if (t >= 1) Game.focusAnim = null;
    }
    if (Game.terrAnim != null) {
      const t = Math.min(1, (now - Game.terrAnim) / 1200);
      Map.M.terrFade = t; Map.drawBg();
      if (t >= 1) Game.terrAnim = null;
    }
  }

  // ---------------------------------------------------------------- 入力
  function hitTest(px, py) {
    const S = Game.S;
    if (!S) return null;
    const [wx, wy] = Map.screenToWorld(px, py);
    const z = Map.M.view.z;
    // いちばん近い町
    let bc = null, bcd = 50;
    CITY_IDS.forEach(c => { const C = CITIES[c]; const d = Math.hypot(C.x - wx, C.y - 8 - wy); if (d < bcd) { bcd = d; bc = c; } });
    // 軍勢（自分の軍勢を優先）。町に留まっている軍勢（駐留・包囲・待機）は、旗をきちんと押したときだけ
    let best = null, bd = Infinity;
    if (!UI.U.tgt) for (const k in View.V.units) {
      if (k[0] !== 'a') continue;
      const u = View.V.units[k];
      if (u.x == null) continue;
      const id = +k.slice(1);
      const a = S.armies.find(x => x.id === id);
      if (!a || a.aid) continue;
      const d = Math.hypot(u.x - wx, u.y - 14 - wy);
      const lim = (a.at && bc ? (a.owner === 'player' ? 13 : 10) : (a.owner === 'player' ? 26 : 22)) / Math.max(0.6, z);
      if (d < lim && d - (a.owner === 'player' ? 6 : 0) < bd) { bd = d - (a.owner === 'player' ? 6 : 0); best = { army: id }; }
    }
    if (best) return best;
    return bc ? { city: bc } : null;
  }
  function bindInput() {
    const host = Map.M.host;
    let down = null;
    host.addEventListener('pointerdown', e => {
      Audio.init();
      if (e.button === 2) { if (UI.U.tgt) UI.endTarget(); return; }
      down = { x: e.clientX, y: e.clientY, cx: Map.M.view.cx, cy: Map.M.view.cy, moved: false, id: e.pointerId };
      host.setPointerCapture(e.pointerId);
    });
    host.addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      if (down) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!down.moved && dx * dx + dy * dy > 25) down.moved = true;
        if (down.moved) {
          const v = Map.M.view;
          v.cx = down.cx - dx / v.z; v.cy = down.cy - dy / v.z;
          Game.focusAnim = null; UI.U.panBack = null;
          Map.clampView(); Map.applyView();
          host.classList.add('drag');
          UI.hideTip();
          return;
        }
      }
      const h = hitTest(px, py);
      host.classList.toggle('pointy', !!h);
      if (h && h.city) UI.showCityTip(h.city, e.clientX, e.clientY);
      else if (h && h.army) {
        const a = Game.S.armies.find(x => x.id === h.army);
        if (a) UI.showTip(`<b>${D.FACTIONS[a.owner].short}의 군세</b> ${Math.round(a.troops)}대<br>${a.mode === 'siege' ? CITIES[a.at].name + ' 포위 중' : a.mode === 'march' ? CITIES[a.target].name + ' 방면' : a.at ? CITIES[a.at].name + '에 ' + (a.mode === 'station' ? '주둔' : '대기') : ''}`, e.clientX, e.clientY);
      } else UI.hideTip();
    });
    host.addEventListener('pointerup', e => {
      host.classList.remove('drag');
      if (!down) return;
      const moved = down.moved;
      down = null;
      if (moved) return;
      const r = host.getBoundingClientRect();
      const h = hitTest(e.clientX - r.left, e.clientY - r.top);
      if (UI.U.tgt) { if (h && h.city && UI.pickTarget(h.city)) return; if (!h) UI.endTarget(); return; }
      if (h && h.army) { UI.openArmy(h.army); Audio.play('click'); }
      else if (h && h.city) { UI.openCity(h.city); Audio.play('open'); }
      else UI.closePanel();
    });
    host.addEventListener('contextmenu', e => e.preventDefault());
    host.addEventListener('pointerleave', () => { if (!down) UI.hideTip(); });
    host.addEventListener('wheel', e => {
      e.preventDefault();
      const r = host.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      const [wx, wy] = Map.screenToWorld(px, py);
      const v = Map.M.view;
      v.z *= Math.pow(1.0015, -e.deltaY);
      Map.clampView();
      // カーソルの下の点を動かさない
      v.cx = wx - (px - Map.M.W / 2) / v.z; v.cy = wy - (py - Map.M.H / 2) / v.z;
      Game.focusAnim = null; UI.U.panBack = null;
      Map.clampView(); Map.applyView();
    }, { passive: false });
    window.addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT')) return;
      const k = e.key;
      if (k === ' ') { e.preventDefault(); if (Game.S && !UI.blocking()) Game.toggle(); }
      else if (k === '1' || k === '2' || k === '3') { if (Game.S) Game.setSpeed(k === '3' ? 4 : +k); }
      else if (k === 'm' || k === 'M') { Audio.init(); Audio.toggleMute(); UI.renderTop(); }
      else if (k === 'h' || k === 'H') { UI.showModal('help'); }
      else if (k === 'Escape') {
        if (UI.U.tgt) UI.endTarget();
        else if (UI.U.modal) UI.closeModal();
        else if (UI.U.card) UI.nextCard();
        else if (UI.U.cityId || UI.U.armyId) UI.closePanel();
        else if (Game.S && document.querySelector('#title').classList.contains('hidden')) UI.showModal('menu');
      }
    });
  }

  // ---------------------------------------------------------------- 試験用のつまみ（tools/browser から使う）
  RF4.dbg = {
    get S() { return Game.S; }, Game,
    hold(b) { Game.hold = b !== false; },
    // 手でフレームを進める（hold 中に使う）
    run(n, dt) { dt = dt || 1 / 60; for (let i = 0; i < (n || 1); i++) { Game.last += dt * 1000; tick(Game.last, dt); } },
    days(n) { for (let i = 0; i < n && Game.S.phase === 'play'; i++) { if (UI.blocking()) break; Game.stepDay(); } UI.refresh(); View.sync(Game.S, performance.now(), 1); },
    cityScreen(c) { const C = CITIES[c]; const r = Map.M.host.getBoundingClientRect(); const [x, y] = Map.worldToScreen(C.x, C.y - 8); return [Math.round(x + r.left), Math.round(y + r.top)]; },
    armyScreen(id) { const u = View.V.units['a' + id]; if (!u) return null; const r = Map.M.host.getBoundingClientRect(); const [x, y] = Map.worldToScreen(u.x, u.y - 14); return [Math.round(x + r.left), Math.round(y + r.top)]; },
    buttons() {
      return [...document.querySelectorAll('[data-a]')].filter(b => b.offsetParent && !b.disabled).map(b => { const r = b.getBoundingClientRect(); return { a: b.dataset.a, x: b.dataset.x, text: b.textContent.trim().slice(0, 30), cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2) }; });
    },
    hit(x, y) { const r = Map.M.host.getBoundingClientRect(); return hitTest(x - r.left, y - r.top); },
    skipTut() { if (Game.S) { Game.S.tut = 99; UI.renderCoach(); } },
    errors() { return G.__rf4err || []; },
    newGame(seed) { const S = Sim.newGame(seed); S.ev = []; Game.start(S, true); return S; }
  };

  // ---------------------------------------------------------------- はじまり
  async function boot() {
    document.body.insertAdjacentHTML('afterbegin', RF4.Art.spriteSheet());
    Map.init(document.getElementById('map'));
    UI.init(Game);
    bindInput();
    // 題名の背後にも世界を出しておく
    const demo = Sim.newGame(qs.has('seed') ? +qs.get('seed') : 7);
    demo.ev = [];
    Game.S = null;
    View.init(demo);
    Map.setTerritory(demo, false);
    await Map.loadBase();
    View.sync(demo, performance.now(), 1);
    document.body.classList.remove('loading');
    UI.renderTitle(Game.hasSave(), Game.hasYear());
    requestAnimationFrame(frame);
    if (qs.has('auto')) { if (qs.get('auto') === 'continue') Game.continueGame(); else Game.newGame(); }
  }
  window.addEventListener('DOMContentLoaded', boot);
})(typeof window !== 'undefined' ? window : globalThis);
