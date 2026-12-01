/*
 * 刃鳴 HANARI — 試合の進行と描画のループ
 * シミュレーションは 60Hz 固定。描画は画面の更新に合わせる。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const V = () => new T.Vector3();
  const GM = HN.Game = {};

  GM.state = { scene: 'none' };

  // ---- 試合を始める ----
  // o: { p1, p2, stage, cpu: [false, true], level, rule, onEnd }
  GM.startBattle = function (o) {
    GM.endBattle();
    const RD = HN.Render;
    const scene = RD.scene;
    // 舞台をつくり直す
    for (let i = scene.children.length - 1; i >= 0; i--) scene.remove(scene.children[i]);
    scene.fog = null; scene.environment = null;
    const stDef = HN.Stages[o.stage || 'fortress'];
    const stage = stDef.build(scene);
    const battle = new HN.Battle(HN.CHARS[o.p1], HN.CHARS[o.p2], {
      stage: Object.assign({}, stDef.ring), weaponA: o.weaponA, weaponB: o.weaponB,
      rule: o.rule || {}, rounds: o.rounds || 2, roundTime: o.roundTime || 60, skipIntro: !!o.skipIntro, introLen: 170,
    });
    const views = battle.F.map((f) => new HN.FighterView(f, scene));
    HN.FX.init(scene);
    const cam = new HN.FightCam(RD.camera);
    const ais = [null, null];
    if (HN.AI) for (let i = 0; i < 2; i++) if (o.cpu && o.cpu[i]) ais[i] = new HN.AI(battle.F[i], o.level !== undefined ? (Array.isArray(o.level) ? o.level[i] : o.level) : 1, { seed: (Date.now() + i * 999) & 0xffff });
    GM.cur = { o, battle, views, stage, cam, ais, t: 0, acc: 0, slow: 1, paused: false, stDef, prevHp: [battle.F[0].hp, battle.F[1].hp], combo: [0, 0], comboT: [0, 0] };
    GM.state.scene = 'battle';
    if (HN.UI) HN.UI.hud(true, battle, o);
    if (HN.Audio) HN.Audio.music(stDef.bgm || 'fortress');
    cam.play('intro', { len: 2.6 });
    return GM.cur;
  };
  GM.endBattle = function () {
    if (!GM.cur) return;
    for (const v of GM.cur.views) v.dispose();
    GM.cur = null;
    if (HN.UI) HN.UI.hud(false);
  };

  // ---- 入力 ----
  function humanInput(c, i, s) {
    const f = c.battle.F[i];
    const rel = HN.Input.relation(f, HN.Render.camera);
    return HN.Input.toFighter(s, rel.onRight, rel.farIsLeft);
  }

  // ---- 1 シミュレーション・フレーム ----
  GM.simStep = function (screenIn) {
    const c = GM.cur;
    const b = c.battle;
    const inputs = [HN.NOINPUT, HN.NOINPUT];
    for (let i = 0; i < 2; i++) {
      if (c.ais[i]) inputs[i] = c.ais[i].think(b);
      else if (i === 0 || c.o.twoP) inputs[i] = humanInput(c, i, i === 0 ? screenIn : (c.p2In || {}));
      else if (c.o.training) inputs[i] = GM.dummyInput(c, b.F[1]);
    }
    if (c.o.rule && c.o.rule.noGuard) { inputs[0] = Object.assign({}, inputs[0], { G: 0, pG: 0 }); }
    if (c.forceIn) for (let i = 0; i < 2; i++) if (c.forceIn[i]) inputs[i] = c.forceIn[i];
    c.lastInputs = inputs;
    b.step(inputs);
    for (const v of c.views) v.sample();
    for (const e of b.events) GM.onEvent(e);
    if (c.o.training) GM.trainingTick(c, b);
    if (HN.Audio) { const low = Math.min(b.F[0].hp / (b.F[0].maxHp || 200), b.F[1].hp / (b.F[1].maxHp || 200)); HN.Audio.setIntensity(low < 0.3 ? 0.8 : low < 0.55 ? 0.4 : 0); }
  };

  // ---- 練習の相手 ----
  GM.dummyInput = function (c, f) {
    const mode = c.o.dummy || 0;
    const o = Object.assign({}, HN.NOINPUT);
    c.dmT = (c.dmT || 0) + 1;
    if (mode === 1) { o.G = 1; if (f.state === 'free') o.pG = 1; }
    if (mode === 2 || mode === 3) {
      const d = f.dist();
      if (d > 2.1 && f.state === 'free') o.fwd = 1;
      if (f.state === 'free' && c.dmT > 75) { c.dmT = 0; if (mode === 2) { o.pV = 1; o.V = 1; } else { o.pH = 1; o.H = 1; } }
    }
    if (f.state === 'down' && f.downT > 30) o.pK = 1;
    return o;
  };
  GM.trainingTick = function (c, b) {
    const T = c.tr = c.tr || { adv: null, pend: null, msg: '', last: '' };
    const [P, D] = b.F;
    for (const e of b.events) {
      if ((e.type === 'hit' || e.type === 'block') && e.by === 0) {
        T.pend = { kind: e.type, p: null, d: null };
        const m = P.moves[e.id || P.moveId];
        T.last = `${(m && m.name) || ''}　${e.type === 'hit' ? (e.ch ? '반격 히트 ' : '히트 ') + (e.dmg || 0) : '가드당함'}${e.combo > 1 ? `　${e.combo} 連撃` : ''}`;
      }
      if (e.type === 'block' && e.who === 0) {
        const pw = (P.weapon && P.weapon.parryWindow) || HN.RULES.parryWindow;
        if (e.locked) T.msg = '튕겨내기 실패: 가드를 떼고 바로 다시 누르면 튕겨낼 수 없다';
        else if (e.early > pw && e.early < 40) T.msg = `가드(튕겨내려면 ${e.early - pw}프레임 늦게 누를 것)`;
        else T.msg = '가드';
      }
      if (e.type === 'parry' && e.who === 0) T.msg = '튕겨내기 성공! 바로 베어 응수할 수 있다';
      if (e.type === 'hit' && e.who === 0) T.msg = '피격';
    }
    if (T.pend) {
      if (T.pend.p === null && (P.state === 'free' || P.state === 'guard')) T.pend.p = b.frame;
      if (T.pend.d === null && (D.state === 'free' || D.state === 'guard')) T.pend.d = b.frame;
      if (T.pend.p !== null && T.pend.d !== null) { T.adv = T.pend.d - T.pend.p; T.advKind = T.pend.kind; T.pend = null; }
      if (b.frame % 600 === 0) T.pend = null;
    }
    if (b.frame % 6 === 0) {
      const el = document.getElementById('training');
      const adv = T.adv === null ? '―' : `<span class="adv ${T.adv >= 0 ? 'plus' : 'minus'}">${T.adv >= 0 ? '+' : ''}${T.adv}</span>（${T.advKind === 'hit' ? '맞힌 후' : '가드당한 후'}）`;
      el.innerHTML = `<b>연습</b>　<kbd>Esc</kbd> 기술표·다시 하기<br>마지막 기술: ${T.last || '―'}<br>유리 프레임: ${adv}<br>${T.msg || ''}`;
    }
  };

  GM.onEvent = function (e) {
    const c = GM.cur;
    const shakeOn = !(HN.Menu && HN.Menu.save && HN.Menu.save.opt.shake === 0);
    const b = c.battle;
    const cam = c.cam;
    cam.shakeMul = shakeOn ? 1 : 0;
    const A = HN.Audio, U = HN.UI;
    if (e.at && (e.type === 'hit' || e.type === 'clash' || e.type === 'parry')) {
      const att = b.F[e.by !== undefined ? e.by : 0];
      const d = HN.rigToWorld(att.rig.J.bladeR, V(), att.yaw, V());
      e.dir = d;
    }
    HN.FX.onEvent(e, HN.Render.camera);
    switch (e.type) {
      case 'hit':
        cam.shake(e.w === 'heavy' ? 0.11 : e.w === 'light' ? 0.04 : 0.07);
        if (e.ch) cam.shake(0.12);
        if (e.ko) cam.punch(1);
        if (U) { U.combo(e.by, e.combo); if (e.ch) U.pop(e.by, '반격', 'COUNTER'); if (e.back) U.pop(e.by, '배후 공격', 'BACK HIT'); }
        break;
      case 'block': cam.shake(e.w === 'heavy' ? 0.05 : 0.025); break;
      case 'parry': cam.shake(0.1); cam.punch(1); if (U) { U.flash('rgba(190,225,255,0.5)'); U.pop(e.who, '튕겨내기', 'PARRY'); } if (c.stage.bell && A) { c.stage.ring = 1; setTimeout(() => A.bell(), 120); } break;
      case 'quake': cam.shake(0.1); { const f = b.F[e.who]; const J = f.rig.J; const p = HN.rigToWorld(V().copy(J.gripR).addScaledVector(J.bladeR, 1.0), f.pos, f.yaw, V()); HN.FX.onEvent({ type: 'hit', at: p.setY(0.1), w: 'heavy', kind: 'K' }); } break;
      case 'parryWin': if (U) U.announce('간파', 'PARRY ×3', 'ko'); break;
      case 'clash': cam.shake(0.12); if (U) { U.flash('rgba(255,200,130,0.35)'); U.pop(-1, '맞물림', 'CLASH'); } break;
      case 'crush': cam.shake(0.12); if (U) U.pop(e.by, '무너뜨림', 'GUARD CRUSH'); break;
      case 'tech': if (U) U.pop(e.who !== undefined ? e.who : 0, '잡기 풀기', 'ESCAPE'); break;
      case 'superStart': cam.play('super', { who: e.who, len: 0.62 }); if (U) U.flash('rgba(255,120,80,0.35)'); break;
      case 'ko':
        c.slowT = 1.3; cam.play('ko', { winner: e.by, len: 2.0 });
        if (U) U.announce('결착', 'K.O.', 'ko');
        break;
      case 'ringout':
        c.slowT = 0.8;
        if (U) U.announce('장외', 'RING OUT', 'ko');
        break;
      case 'timeup': if (U) U.announce('시간 종료', 'TIME', 'ko'); break;
      case 'roundStart':
        cam.play('intro', { len: b.round === 1 ? 2.6 : 1.6 });
        if (U) U.roundStart(b.round, b.wins);
        break;
      case 'fight': if (U) U.announce('시작', 'FIGHT', 'go'); break;
      case 'roundEnd': c.winPoseAt = b.frame + 95; c.roundWinner = e.winner; break;
      case 'matchEnd': c.matchOverAt = c.t + 2.2; break;
    }
    if (A) A.onEvent(e, b);
  };

  // ---- 描画ループ ----
  let last = 0;
  GM.loop = function (now) {
    requestAnimationFrame(GM.loop);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    if (GM.hold) { GM.renderFrame(0); return; }
    GM.tick(dt);
  };
  // 重い環境では、ブルームと解像度を落とす（平均が 42fps を下回りつづけたら）
  const perf = { sum: 0, n: 0, lowered: false };
  function adapt(dt) {
    if (perf.lowered || GM.hold || !GM.cur || document.hidden) return;
    perf.sum += dt; perf.n++;
    if (perf.n >= 150) {
      const avg = perf.sum / perf.n;
      perf.sum = 0; perf.n = 0;
      if (avg > 0.024 && avg < 0.2) {
        perf.lowered = true;
        HN.Render.useComposer = false;
        HN.Render.renderer.setPixelRatio(1);
        HN.Render.resize();
      }
    }
  }
  GM.tick = function (dt) {
    adapt(dt);
    const s = HN.Input.poll();
    if (HN.UI && HN.UI.handleInput(s, GM.state.scene)) { s.pH = s.pV = s.pK = s.pG = s.pT = s.pS = false; }
    const c = GM.cur;
    if (c && !c.paused) {
      // KO のスロー
      let scale = 1;
      if (c.slowT > 0) { c.slowT -= dt; scale = 0.28; }
      c.acc += dt * scale;
      let n = 0;
      if (GM.speed > 1) c.acc += dt * scale * (GM.speed - 1);
      while (c.acc >= HN.DT && n < (GM.speed > 1 ? 30 : 6)) {
        c.acc -= HN.DT; n++;
        GM.simStep(n === 1 ? s : HN.Input.idle(s));
        if (!GM.cur) return;
      }
      c.t += dt;
      // 勝ちポーズ
      const b = c.battle;
      if (c.winPoseAt && b.frame >= c.winPoseAt && c.roundWinner >= 0) {
        c.winPoseAt = 0;
        const w = b.F[c.roundWinner];
        if (w.reacts.win || (w.moves && w.moves.win)) w.playReact(w.reacts.win ? 'win' : 'win', 120, { state: 'winpose' });
        c.cam.play('win', { who: c.roundWinner, len: 3.2 });
        if (HN.UI && b.phase !== 'over') HN.UI.announce(HN.CHAR_INFO[w.def.id].name, 'WINS', 'win');
      }
      if (c.matchOverAt && c.t >= c.matchOverAt) { c.matchOverAt = 0; if (c.o.onEnd) c.o.onEnd(b); }
    }
    GM.renderFrame(dt);
  };
  GM.renderFrame = function (dt) {
    const c = GM.cur;
    const t = performance.now() / 1000;
    if (c) {
      c.cam.update(c.battle, dt);
      for (const v of c.views) v.update(dt, t);
      if (c.stage.update) c.stage.update(dt, t);
      HN.FX.update(dt, HN.Render.camera);
      if (HN.UI) HN.UI.updateHud(c.battle, dt);
    } else if (GM.menuRender) GM.menuRender(dt, t);
    HN.Render.render();
  };

  HN.Input.idle = function (s) { return Object.assign({}, s, { pH: false, pV: false, pK: false, pG: false, pT: false, pS: false, pUp: false, pDown: false, pLeft: false, pRight: false }); };

  // ---- 起動 ----
  GM.boot = function () {
    HN.Render.init(document.getElementById('view'), { keep: /shot/.test(location.search) });
    HN.Input.init();
    if (HN.UI) HN.UI.init();
    const q = new URLSearchParams(location.search);
    GM.speed = +(q.get('speed') || 1);
    if (q.get('low')) { HN.Render.useComposer = false; HN.Render.renderer.setPixelRatio(1); HN.Render.resize(); }
    if (q.get('quick')) {
      GM.startBattle({ p1: q.get('p1') || 'hibana', p2: q.get('p2') || 'hibana', stage: q.get('stage') || 'fortress', cpu: [false, q.get('cpu') !== '0'], level: +(q.get('lv') || 1), skipIntro: q.get('intro') === '0' });
    } else if (HN.UI) HN.UI.title();
    requestAnimationFrame(GM.loop);
  };

  // 検証用の口
  G.HNG = {
    get c() { return GM.cur; },
    hold(v) { GM.hold = v !== false; },
    step(n, inp) {
      const c = GM.cur;
      for (let i = 0; i < (n || 1); i++) {
        if (inp) c.forceIn = typeof inp === 'function' ? inp(i) : inp;
        GM.simStep(HN.Input.idle({ x: 0, y: 0 }));
        c.cam.update(c.battle, 1 / 60);
        for (const v of c.views) v.update(1 / 60, i / 60);
        HN.FX.update(1 / 60, HN.Render.camera);
      }
      c.forceIn = null;
      GM.renderFrame(0);
    },
    render(dt) { GM.renderFrame(dt || 1 / 60); },
    start: (o) => GM.startBattle(o),
    GM,
  };
})(typeof window !== 'undefined' ? window : globalThis);
