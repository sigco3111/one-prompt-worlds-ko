/* 夜光図譜 — 起動・入力・画面の行き来・保存 */
(function () {
  'use strict';
  const YZ = window.YZ, U = YZ.U, $ = id => document.getElementById(id), KEY = 'onepromptworlds.game53.save.v1', OPT = 'onepromptworlds.game53.option.v1';
  const Q = new URLSearchParams(location.search), DEV = Q.get('dev') === '1', HOLD = DEV && Q.get('hold') === '1';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* 保存できない環境でも遊べる */ } } };
  const opt = Object.assign({ music: .7, sfx: .8, mute: false, soft: false, qual: 'auto' }, store.get(OPT) || {});
  let sim, V, snd, book, ui, state = 'load', sheet = null, last = 0, saveT = 0, fadeTo = null, slow = 0, frames = 0, autoQ = 1, hadSave = null, skyT = 0;
  const mouse = { x: 0, y: 0, on: false, still: 0 }, keys = {};
  /** ボタンを押した直後は、ポインターが はっきり動くまで泳ぎ出さない */
  const holdMouse = () => { mouse.hold = true; mouse.gx = mouse.x; mouse.gy = mouse.y; mouse.dock = false; };

  const pause = () => new Promise(r => setTimeout(r, 16));
  async function boot() {
    const bar = $('load').querySelector('i'), P = v => { bar.style.setProperty('--p', v + '%'); return pause(); };
    try {
      await P(4); const w = YZ.buildWorld(); sim = new YZ.Sim(w); await P(16); const plates = YZ.printPlates(); await P(46); const big = YZ.printBig(); await P(74);
      const pics = YZ.makePictures(plates), gp = YZ.makeGiantPictures(big); await P(86); V = new YZ.View($('sea'), w, plates); YZ.installGiantView(V, sim, big); YZ.installFinaleView(V, sim); for (const c of plates.cv) c.width = c.height = 1; await P(97);
      snd = new YZ.Sound(); book = new YZ.Book(pics, gp); ui = new YZ.UI(sim, V, snd, book); wire(); applyOpt();
    } catch (e) { if (!again()) fatal(e); return; }
    try { sessionStorage.removeItem('yz-again'); } catch (e) { /* 使えない環境では、自動のひらき直しをしないだけ */ }
    sim.mode = 'title'; hadSave = store.get(KEY); if (hadSave && sim.restore(hadSave)) { V.repaint(sim); book.mark(sim); $('bGo').textContent = '이어서 하기'; } else { hadSave = null; $('bNew').hidden = true; }
    titleView(); document.body.classList.remove('loading'); state = 'title'; if (DEV) devHook(); last = performance.now(); requestAnimationFrame(loop); window.ready = true;
  }
  /** 通信や描画の一時的なつまずきで起動できなかったときは、一度だけ自動でひらき直す */
  function again() { try { const s = sessionStorage; if (s.getItem('yz-again')) { s.removeItem('yz-again'); return false; } s.setItem('yz-again', '1'); location.reload(); return true; } catch (e) { return false; } }
  function fatal(e) { console.error(e); const f = $('fatal'); f.hidden = false; f.innerHTML = /webgl2/i.test(String(e && e.message)) ? '이 브라우저에서는 바다를 그리는 기능(WebGL2)을 쓸 수 없습니다.<br>최신 Chrome·Edge·Firefox·Safari로 열어 주세요.' : /context/.test(String(e && e.message)) ? '바다를 그리는 힘이 끊겼습니다. 여기까지의 기록은 남아 있습니다.<br>페이지를 다시 열고 「이어서 하기」를 눌러 주세요.' : '준비 도중에 걸려 넘어졌습니다.<br>페이지를 다시 열어 주세요.'; document.body.classList.remove('loading'); }

  /* ---------- 画面の行き来 ---------- */
  function titleView() { const h = sim.head, wide = innerWidth / innerHeight; V.script = { x: h.x + 330 * Math.min(1, wide / 1.77), y: h.y - 40, z: 1.12, k: 1.2, kz: 1 }; V.cam.x = V.script.x; V.cam.y = V.script.y + 60; V.cam.z = 1.05; V.fade = 1; fadeTo = [0, 1.1]; }
  function play(fresh) {
    if (state !== 'title') return; snd.start(); snd.setVol('music', opt.music); snd.setVol('sfx', opt.sfx); snd.resume(); snd.ui('open');
    if (fresh && hadSave) { store.del(KEY); sim.clear(); V.clearPaint(); hadSave = null; }
    $('title').classList.add('off'); $('hud').classList.remove('hidden'); state = 'play'; sim.mode = 'play'; V.script = null; document.body.classList.add('play'); ui.live = true; holdMouse(); ui.step = Math.max(ui.step, sim.uiStep || 0); snd.setScene('sea', false); sim.zone = -1; $('sea').focus && $('sea').focus();
    if (!hadSave) { ui.talk('바다에서 불빛이 사라진 밤.', 3.6); ui.talk('토모시만이 마지막 불을 지니고 있었다.', 4.4); }
  }
  function openSheet(id, tab) { if (state !== 'play' && state !== 'end') return; if (sheet) closeSheet(true); if (sim.finale && state === 'play') return; sheet = id; keysOff(); if (id === 'book') { $('bBook').classList.remove('new'); book.open(sim, tab); } else { $('resetAsk').hidden = true; $('menu').hidden = false; } document.body.classList.remove('play'); snd.ui('open'); if (snd.on) snd.duck.gain.setTargetAtTime(.45, snd.now(), .2); }
  function closeSheet(quiet) { if (!sheet) return; if (sheet === 'book') book.close(); else $('menu').hidden = true; sheet = null; if (state === 'play') { document.body.classList.add('play'); holdMouse(); $('sea').focus(); } if (!quiet) snd.ui('close'); if (snd.on) snd.duck.gain.setTargetAtTime(1, snd.now(), .2); }
  /** 結末を、go が成り立つあいだ 絵を出さずに進める */
  function ahead(go) { for (let i = 0; i < 1600 && sim.finale && go(sim.finale); i++) { sim.update(.05); for (const e of sim.drain()) { V.giantEvent(e, sim); V.finaleEvent(e, sim); if (e.e === 'finale') { ui.event(e); if (e.phase === 3) snd.setScene('sky', true); } } V.giantTick(.05, sim); V.update(.05, sim); } }
  /** 2回目からは、結末を記録の画面までとばせる */
  function skipEnd() { if (state !== 'play' || !sim.finale || sim.finale.phase >= 5 || !opt.seen || fadeTo) return; fadeTo = [1, .35, () => { ahead(F => F.phase < 5); fadeTo = [0, .7]; }]; }
  /** 結末のあとで 海の灯が みな もどったら、もう一度 星図を見あげる（くじらが空に着くところから） */
  function toSky() { fadeTo = [1, .9, () => { sim.startFinale(); ahead(F => F.tb < 3.2); fadeTo = [0, 1.6]; }]; }
  function showEnd() { state = 'end'; if (!opt.seen) { opt.seen = true; saveOpt(); } ui.record(); $('end').hidden = false; $('end').classList.remove('off'); document.body.classList.remove('play'); save(true); }
  /** z：もどる海。えらばなければ、灯の のこっている いちばん上の海へ */
  function backToSea(z) { if (state !== 'end') return; const left = [0, 1, 2, 3].map(k => { const q = sim.progress(k); return q.all - q.lit; }); if (z === undefined) z = Math.max(0, left.findIndex(n => n > 0)); closeSheet(true); $('end').classList.add('off'); fadeTo = [1, .7, () => { sim.endFinale(z); V.finaleReset(); $('end').hidden = true; state = 'play'; holdMouse(); document.body.classList.add('play'); snd.setScene('sea', true); fadeTo = [0, 1.4]; save(true); ui.talk(left[z] ? YZ.ZONES[z].name + '에, 남은 불빛은 ' + left[z] : left.some(n => n) ? '이 바다의 불빛은 모두 돌아왔다' : '바다의 불빛은 모두 돌아왔다', 5); }]; }
  function restart() { store.del(KEY); hadSave = null; skyT = 0; closeSheet(true); fadeTo = [1, .5, () => { sim.clear(); book.mark(sim); V.finaleReset(); V.clearPaint(); $('end').hidden = true; ui.reset(); sim.mode = 'title'; state = 'title'; $('hud').classList.add('hidden'); $('title').classList.remove('off'); $('bGo').textContent = '시작하기'; $('bNew').hidden = true; document.body.classList.remove('play'); snd.setScene('title', true); titleView(); }]; }

  /* ---------- 保存 ---------- */
  function save(force) { if (state === 'load' || state === 'title' || (!force && (sim.mode !== 'play' || sim.ride))) return; if (sim.ride) return; sim.uiStep = ui.step; const ok = store.set(KEY, sim.dump()); saveT = 0; if (!ok && !save.told) { save.told = true; ui.notice('이 환경에서는 기록을 남길 수 없습니다', 5); } }
  function saveOpt() { store.set(OPT, opt); }
  function applyOpt() { V.flashK = opt.soft ? .3 : 1; V.bloomK = opt.soft ? .5 : .85; document.body.classList.toggle('seen', !!opt.seen); const q = opt.qual === 'auto' ? autoQ : +opt.qual; if (V.quality !== q) { V.quality = q; V.W = 0; V.resize(); } snd.setVol('music', opt.music); snd.setVol('sfx', opt.sfx); snd.setMute(opt.mute); $('sMusic').value = opt.music * 100; $('sSfx').value = opt.sfx * 100; $('sMute').checked = opt.mute; $('sSoft').checked = opt.soft; $('sQual').value = '' + opt.qual; }

  /* ---------- 入力 ---------- */
  function keysOff() { for (const k in keys) keys[k] = false; mouse.stay = false; }
  const DIR = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  function fire() { if (state === 'play' && !sheet && sim.mode === 'play') { snd.resume(); sim.pressFire(); } }
  function wire() {
    const cv = $('sea'); cv.tabIndex = -1;
    addEventListener('pointermove', e => { if (e.clientX !== mouse.x || e.clientY !== mouse.y) mouse.still = 0; mouse.x = e.clientX; mouse.y = e.clientY; if (mouse.hold && Math.hypot(mouse.x - mouse.gx, mouse.y - mouse.gy) > 24) mouse.hold = false; if (mouse.dock && Math.hypot(mouse.x - mouse.gx, mouse.y - mouse.gy) > 12) mouse.dock = false; if (e.pointerType !== 'touch') { mouse.on = true; mouse.key = false; } else if (mouse.touch === e.pointerId) mouse.on = true; });
    cv.addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (e.pointerType === 'touch') { document.body.classList.add('touch'); if (mouse.touch === undefined || mouse.touch === null) { mouse.touch = e.pointerId; mouse.on = true; mouse.key = mouse.hold = mouse.dock = false; } else fire(); return; } mouse.on = true; mouse.key = false; if (e.button === 0) fire(); else if (e.button === 2) mouse.stay = true; });
    const up = e => { mouse.stay = false; if (mouse.touch === e.pointerId) { mouse.touch = null; mouse.on = false; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('mouseleave', () => { mouse.on = false; });
    $('tFire').addEventListener('pointerdown', e => { e.preventDefault(); fire(); });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code;
      if (state === 'title') { if ((c === 'Enter' || c === 'Space') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); play(false); } return; }
      if (c === 'KeyM' && !e.repeat) { opt.mute = !opt.mute; applyOpt(); saveOpt(); return; }
      if (sheet) { if (c === 'Escape' || (sheet === 'book' && (c === 'Tab' || c === 'KeyB')) || (sheet === 'menu' && c === 'KeyP')) { e.preventDefault(); if (!e.repeat) closeSheet(); } return; }
      if (state !== 'play') return;
      if (e.key === 'Shift') keys.stay = true; if (DIR[c]) { keys[DIR[c]] = true; mouse.key = true; e.preventDefault(); } else if (c === 'Space' || c === 'Enter' || c === 'KeyZ') { e.preventDefault(); if (!e.repeat) fire(); } else if (c === 'Tab' || c === 'KeyB') { e.preventDefault(); if (!e.repeat) openSheet('book'); } else if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); if (!e.repeat) { if (sim.finale) skipEnd(); else openSheet('menu'); } }
    });
    addEventListener('keyup', e => { if (e.key === 'Shift') keys.stay = false; if (DIR[e.code]) keys[DIR[e.code]] = false; }); addEventListener('blur', keysOff);
    addEventListener('resize', () => { V.resize(); if (state === 'title') { const f = V.fade; titleView(); V.fade = f; } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { keysOff(); save(); if (snd.on) snd.ctx.suspend(); } else { last = performance.now(); if (snd.on) snd.ctx.resume(); } }); addEventListener('pagehide', () => save());
    $('sea').addEventListener('webglcontextlost', e => { e.preventDefault(); save(); fatal(new Error('context')); });
    $('bGo').onclick = () => play(false); $('bNew').onclick = () => play(true); $('bBook').onclick = () => openSheet('book'); $('bMenu').onclick = () => openSheet('menu'); document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeSheet(); });
    for (const id of ['book', 'menu']) $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) closeSheet(); });
    $('sMusic').oninput = e => { opt.music = e.target.value / 100; snd.setVol('music', opt.music); saveOpt(); }; $('sSfx').oninput = e => { opt.sfx = e.target.value / 100; snd.setVol('sfx', opt.sfx); saveOpt(); }; $('sSfx').onchange = () => snd.ui('tap'); $('sMute').onchange = e => { opt.mute = e.target.checked; applyOpt(); saveOpt(); }; $('sSoft').onchange = e => { opt.soft = e.target.checked; applyOpt(); saveOpt(); }; $('sQual').onchange = e => { opt.qual = e.target.value === 'auto' ? 'auto' : +e.target.value; applyOpt(); saveOpt(); };
    $('bReset').onclick = () => { $('resetAsk').hidden = false; }; $('bResetNo').onclick = () => { $('resetAsk').hidden = true; }; $('bResetYes').onclick = restart;
    $('skip').onclick = skipEnd; $('eBack').onclick = () => backToSea(); $('seas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) backToSea(+b.dataset.z); }); $('eBook').onclick = () => openSheet('book', 'giant'); $('eNew').onclick = restart; ui.onEnd = showEnd; book.onSound = k => snd.ui(k);
    const old = V.drawFx; V.drawFx = S => { old(S); if (state !== 'play' || sheet || S.finale || !mouse.on || mouse.key || document.body.classList.contains('touch')) return; const p = V.toWorld(mouse.x, mouse.y), k = 1 / (V.z * V.css), rd = 1 - U.sat(S.head.cool / YZ.TUNE.cool), c = rd >= 1 ? YZ.GOLD : YZ.SILVER, sz = mouse.dock ? 26 : 40; V.add(V.fx, p.x, p.y, sz * k, sz * k, 0, c, rd >= 1 ? .8 : .42, 1, .80, .07, 0); if (rd < 1) V.add(V.fx, p.x, p.y, 40 * k * rd, 40 * k * rd, 0, YZ.GOLD, .55, 1, .80, .08, 0); V.glow(p.x, p.y, 5 * k, [1, .95, .85], .9); };
  }

  /* ---------- 毎フレーム ---------- */
  /** ともしに ポインターを重ねて止めると、動かすまで その場にとどまる（カメラが動いても、つられて泳ぎ出さない） */
  function dock(dt) {
    if (!mouse.on || mouse.key || mouse.hold || mouse.dock || mouse.touch != null || state !== 'play' || sim.ride || sim.finale) { if (sim.ride || sim.finale) mouse.dock = false; return; }
    if ((mouse.still += dt) < .1) return; const p = V.toScreen(sim.head.x, sim.head.y); if (Math.hypot(p.x - mouse.x, p.y - mouse.y) < 44 * Math.max(.8, V.z * V.css)) { mouse.dock = true; mouse.gx = mouse.x; mouse.gy = mouse.y; }
  }
  function tick(dt) {
    if (fadeTo) { const d = dt / fadeTo[1]; V.fade = fadeTo[0] > V.fade ? Math.min(fadeTo[0], V.fade + d) : Math.max(fadeTo[0], V.fade - d); if (V.fade === fadeTo[0]) { const f = fadeTo[2]; fadeTo = null; if (f) f(); } }
    if (!sheet) {
      const I = sim.input; I.kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); I.ky = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); dock(dt); I.stay = !!(mouse.stay || keys.stay || (mouse.dock && !mouse.key)); I.has = mouse.on && !mouse.key && !mouse.hold; if (I.has) { const p = V.toWorld(mouse.x, mouse.y); I.mx = p.x; I.my = p.y; }
      sim.update(dt); const E = sim.drain(); let touch = false; for (const e of E) { V.on(e, sim); V.giantEvent(e, sim); V.finaleEvent(e, sim); ui.event(e); snd.event(e, V, sim); if (e.e === 'wake' && e.giant.key !== 'whale') { V.wk = { g: e.giant, t: 0 }; holdMouse(); } if (e.e === 'round') { V.wk = { g: { key: 'round', x: 2480, y: 11080, zoom: .4 }, t: -.5 }; holdMouse(); } if (e.e === 'round-done') V.wk = { g: { key: 'round', x: 2480, y: 11080, zoom: .4 }, t: -3.2 }; /* 目の紋があらわれるまで、全身を見せたままにする */ if ((e.e === 'chain-end' && e.chain.fresh) || e.e === 'group-done' || e.e === 'crystal' || e.e === 'ride-end') touch = true; if (e.e === 'chain-end' && e.chain.fresh && sim.ended && !skyT) { const p = sim.progress(); if (p.lit === p.all) { skyT = 6; ui.allLit(); } } }
      if (skyT > 0 && state === 'play' && sim.mode === 'play' && !fadeTo && (skyT -= dt) <= 0) toSky();
      V.giantTick(dt, sim); if (state === 'title') { const s = V.script; if (s) { s.y += Math.sin(V.t * .4) * dt * 5; } } V.update(dt, sim); saveT += dt; if (touch || saveT > 12) save();
    }
    ui.update(sheet ? 0 : dt); snd.zone = Math.max(0, sim.zone); snd.glow = ui.glow || 0; snd.tick();
  }
  function loop(t) {
    const raw = (t - last) / 1000, dt = Math.max(0, Math.min(.05, raw)); last = t;
    // 重いときは、画質を自動で一段ずつ下げる（画面を作り直すので、かならず描く前におこなう）
    if (!HOLD && opt.qual === 'auto' && !document.hidden && raw < .5) { frames++; slow = slow * .985 + raw * .015; if (frames > 260 && slow > .0245 && autoQ > .56) { autoQ = autoQ > .8 ? .75 : .55; frames = 0; slow = .016; applyOpt(); } }
    if (!HOLD) { try { tick(dt); V.render(sim); } catch (e) { fatal(e); return; } }
    requestAnimationFrame(loop);
  }
  /** 検証用（?dev=1 のときだけ）。ふつうの遊びでは読み込まれない入り口 */
  function devHook() { window.__yz = { sim, V, ui, snd, book, YZ, opt, tick, save, play, state: () => state, step(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) tick(1 / 60); V.render(sim); }, mouse }; }
  boot();
})();
