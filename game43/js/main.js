/* しおまち便 ― 本体（場面の流れ・入力・航海の演出・保存） */
(function (root) {
  'use strict';
  const SM = root.SM;
  const U = SM.U, W = SM.W, Sim = SM.Sim, R = SM.R, TL = SM.TL, UI = SM.UI, A = SM.Audio, S = SM.S, Art = SM.Art, DAYS = SM.DAYS;

  W.prepare();
  Art.setup();

  const cv = document.getElementById('cv');
  const g = cv.getContext('2d');
  const stage = document.getElementById('stage');
  R.init(g);

  // 日ごとに映す範囲（海図座標）
  const VIEWS = { 1: [170, 150, 930, 610], 2: [170, 160, 1210, 740], 3: [170, 160, 1210, 770], 4: [170, 40, 1270, 770], 5: [170, 40, 1600, 770], end: [1100, 300, 1520, 640] };
  const TITLE_CAM = { cx: 800, cy: 450, z: 0.8, ox: 640, oy: 360 };
  const ALL_NODES = new Set(Object.keys(W.nodes));

  // ───────── 保存 ─────────
  const SAVE_KEY = 'shiomachi-bin.v1';
  function defSave() {
    return { v: 1, unlocked: 1, started: false, days: {}, wonders: {}, cur: null, cleared: false,
      set: { vol: 0.8, bgmVol: 0.6, seVol: 0.85, muted: false, ghost: true } };
  }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.v === 1) { const d = defSave(); Object.assign(d, s); d.set = Object.assign(defSave().set, s.set || {}); return d; }
    } catch (e) { /* 読めなければ新しく */ }
    return defSave();
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* 保存できない環境 */ } }

  // ───────── 状態 ─────────
  const G = {
    scene: 'boot', time: 0, lastTs: 0, px: 1, scale: 1,
    cam: TITLE_CAM, camA: null, camB: null, camK: 1, buildCam: null, fogK: 1,
    day: null, ctx: null, st: null, hist: [], acts: [], disp: null,
    open: ALL_NODES, sel: null, hover: null, hoverCard: null, dep: 0,
    preview: null, sched: null, best: null, hoverPreview: null,
    tView: 360, hoverT: null, drag: false,
    anim: null, boat: null, ghost: null, ghostCache: {},
    save: loadSave(), hintIdx: 0, guideOv: null, focusNode: null,
    mouse: { x: -1, y: -1 }, wakeT: 0, stampNew: null, ending: null, autoEnd: null, lastSea: 0,
    titleCtx: Sim.makeCtx(DAYS[4])
  };
  A.vol = G.save.set.vol; A.bgmVol = G.save.set.bgmVol; A.seVol = G.save.set.seVol; A.muted = G.save.set.muted;
  UI.sound(A.muted);

  // ───────── 画面の大きさ ─────────
  let rebuildTimer = null;
  function resize() {
    const sw = window.innerWidth, sh = window.innerHeight;
    const sc = Math.min(sw / 1280, sh / 720);
    G.scale = sc;
    const ox = (sw - 1280 * sc) / 2, oy = (sh - 720 * sc) / 2;
    stage.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')';
    const dpr = window.devicePixelRatio || 1;
    const px = U.clamp(Math.round(sc * dpr * 4) / 4, 1, 2.5);
    if (px !== G.px || !R.layers) {
      G.px = px;
      cv.width = Math.round(1280 * px); cv.height = Math.round(720 * px);
      clearTimeout(rebuildTimer);
      if (!R.layers) rebuild(); else rebuildTimer = setTimeout(rebuild, 120);
    }
  }
  function rebuild() {
    R.build(G.buildCam || G.cam, G.px, G.open, G.prevOpen);
    TL.invalidate();
  }
  window.addEventListener('resize', resize);

  // ───────── カメラ ─────────
  function camFor(id) { return id === 'title' ? TITLE_CAM : R.fitCam(VIEWS[id]); }
  function moveCam(cam, prevOpen) {
    G.prevOpen = prevOpen || null;
    if (G.cam && (Math.abs(G.cam.z - cam.z) > 0.001 || Math.abs(G.cam.cx - cam.cx) > 0.5 || Math.abs(G.cam.cy - cam.cy) > 0.5)) {
      G.camA = Object.assign({}, G.cam); G.camB = cam; G.camK = 0;
      // 寄るときは、広い方の絵で始めて、終わったら描き直す
      G.buildCam = cam.z > G.cam.z ? G.camA : cam;
    } else { G.cam = cam; G.camA = null; G.camB = cam; G.camK = 1; G.buildCam = cam; }
    G.fogK = prevOpen ? 0 : 1;
    rebuild();
  }
  function stepCam(dt) {
    if (G.camK < 1) {
      G.camK = Math.min(1, G.camK + dt / 1.9);
      const k = U.easeInOut(G.camK);
      const a = G.camA, b = G.camB;
      const z = Math.exp(U.lerp(Math.log(a.z), Math.log(b.z), k));
      G.cam = { cx: U.lerp(a.cx, b.cx, k), cy: U.lerp(a.cy, b.cy, k), z: z, ox: U.lerp(a.ox, b.ox, k), oy: U.lerp(a.oy, b.oy, k) };
      if (G.camK >= 1) {
        G.cam = b;
        if (G.buildCam !== b) { G.buildCam = b; rebuild(); }
      }
    }
    if (G.fogK < 1) { G.fogK = Math.min(1, G.fogK + dt / 2.4); if (G.fogK >= 1) { G.prevOpen = null; R.fogPrev = null; } }
  }

  // ───────── 一日の準備 ─────────
  function prepDay(id, opts) {
    opts = opts || {};
    const day = DAYS[id - 1];
    const prevOpen = G.open;
    G.day = day;
    G.ctx = Sim.makeCtx(day);
    G.st = Sim.newState(G.ctx);
    G.hist = []; G.acts = []; G.sel = null; G.hover = null; G.preview = null; G.sched = null; G.best = null; G.anim = null;
    G.dep = G.st.t; G.tView = G.st.t; G.hintIdx = 0; G.guideOv = null; G.autoEnd = null; G.ghostCache = {};
    G.open = new Set(day.nodes);
    G.guideSpotNow = guideSpot(day);
    UI.guidePlace(G.guideSpotNow);
    const rec = G.save.days[id];
    G.ghost = rec && rec.ghost && rec.ghost.length ? { track: rec.ghost } : null;
    G.boat = { x: W.nodes[day.startNode].x, y: W.nodes[day.startNode].y, a: -0.3, moving: false, ratio: 1, cargo: 0, sailCol: day.id >= 4 ? '#c8452f' : '#2b3f6b' };
    syncDisp();
    const fade = opts.fade !== false && prevOpen && (prevOpen.size !== G.open.size || [...G.open].some((k) => !prevOpen.has(k)));
    moveCam(camFor(id), fade ? prevOpen : null);
    UI.resetCards();
    // 途中から
    if (opts.acts && opts.acts.length) {
      for (const a of opts.acts) {
        const res = a.k === 'sail' ? Sim.sail(G.ctx, G.st, a.to, a.dep) : Sim.wait(G.ctx, G.st, a.until);
        if (!res.ok) break;
        G.hist.push({ st: G.st, act: a }); G.acts.push(a);
        G.st = res.st;
        markTreasures(res.events);
      }
      syncDisp(); placeBoat(); G.dep = G.st.t; G.tView = G.st.t;
    }
  }
  function syncDisp() {
    G.disp = { req: Object.assign({}, G.st.req), doneAt: Object.assign({}, G.st.doneAt) };
  }
  function placeBoat() {
    const n = W.nodes[G.st.node];
    G.boat.x = n.x; G.boat.y = n.y; G.boat.moving = false; G.boat.ratio = 1;
    G.boat.cargo = Object.values(G.disp.req).filter((s) => s === 'carry').length;
  }
  function markTreasures(events) {
    for (const ev of events) if (ev.type === 'treasure') { const tr = G.day.treasures.find((x) => x.id === ev.id); if (tr) G.save.wonders[tr.w] = true; }
  }

  // ───────── 予測線・潮の暦 ─────────
  function withSamples(legs) {
    return legs.map((l) => { const samples = []; Sim.integrate(G.ctx, l.e, l.dir, l.t0, samples); return Object.assign({ samples: samples }, l); });
  }
  function makePreview(target, dep) {
    const ctx = G.ctx, st = G.st;
    if (!target || target === st.node) return null;
    const r = Sim.route(ctx, st.node, target, dep);
    if (r && r.ok) return { ok: true, target: target, legs: withSamples(r.legs), arrive: r.arrive, dep: dep, late: r.arrive > ctx.end, stop: null };
    const p = Sim.partial(ctx, st.node, target, dep);
    if (p && p.stop) return { ok: false, target: target, legs: withSamples(p.legs), stop: p.stop, reason: p.stop.reason, dep: dep };
    if (p && !p.stop) return { ok: false, target: target, legs: withSamples(p.legs), stop: { node: target, reason: r ? r.reason : 'none' }, reason: r ? r.reason : 'none', dep: dep };
    return { ok: false, target: target, legs: [], stop: { node: st.node, reason: r ? r.reason : 'none' }, reason: r ? r.reason : 'none', dep: dep };
  }
  function refreshPlan() {
    G.preview = G.sel ? makePreview(G.sel, G.dep) : null;
    G.hoverPreview = null;
  }
  function refreshSched() {
    if (!G.sel) { G.sched = null; G.best = null; return; }
    G.sched = Sim.schedule(G.ctx, G.st.node, G.sel, G.st.t, G.ctx.end, Sim.canWait(G.ctx, G.st.node));
    let best = null;
    for (const e of G.sched) if (e.arrive >= 0 && (!best || e.arrive < best.arrive)) best = e;
    G.best = best;
  }
  function slots() {
    const out = [G.st.t];
    for (let s = Math.ceil((G.st.t + 1) / Sim.SLOT) * Sim.SLOT; s <= G.ctx.end; s += Sim.SLOT) out.push(s);
    return out;
  }
  function snapT(t) {
    const st = G.st;
    if (t <= st.t + 4) return st.t;
    const first = Math.ceil((st.t + 1) / Sim.SLOT) * Sim.SLOT;
    return U.clamp(Math.round(t / Sim.SLOT) * Sim.SLOT, first, G.ctx.end);
  }
  function setDep(t, quiet) {
    t = U.clamp(t, G.st.t, G.ctx.end);
    if (t === G.dep) return;
    G.dep = t;
    refreshPlan();
    if (!quiet) A.play('slot');
    refreshUI();
    // 島の説明を出しているなら、新しい出航時刻に合わせて書きなおす
    if (G.hover && G.mouse && G.mouse.x >= 0) UI.tip(nodeTip(G.hover), G.mouse.x, G.mouse.y);
  }
  function shiftDep(n) {
    const sl = slots();
    let i = sl.indexOf(G.dep);
    if (i < 0) i = 0;
    setDep(sl[U.clamp(i + n, 0, sl.length - 1)]);
  }
  function bestDep() {
    if (!G.sel) { UI.toast("먼저 목적지 섬을 선택해 주세요"); return; }
    if (!G.best) { A.play('blocked'); UI.toast("오늘 안에는 갈 수 없을 것 같아요"); return; }
    setDep(G.best.dep);
  }

  // ───────── 選ぶ ─────────
  function select(k) {
    if (G.anim || G.scene !== 'play') return;
    if (!k || k === G.st.node) { deselect(); return; }
    if (k !== G.sel) G.dep = G.st.t;
    G.sel = k;
    refreshSched();
    refreshPlan();
    A.play('select');
    refreshUI();
  }
  function deselect() {
    if (!G.sel) return;
    G.sel = null; G.preview = null; G.sched = null; G.best = null;
    A.play('deselect');
    refreshUI();
  }
  function taskNodes() {
    const out = [];
    for (const r of G.day.requests) {
      const s = G.disp.req[r.id];
      const k = s === 'wait' ? r.from : s === 'carry' ? r.to : null;
      if (k && k !== G.st.node && out.indexOf(k) < 0) out.push(k);
    }
    return out;
  }

  // ───────── 行動 ─────────
  function go() {
    if (G.scene !== 'play') return;
    if (G.anim) { G.anim.fast = true; return; }
    if (!G.sel) { A.play('blocked'); UI.toast("먼저 목적지 섬을 클릭해 주세요"); return; }
    const pv = G.preview;
    if (!pv || !pv.ok || pv.late) {
      A.play('blocked');
      UI.toast(pv && pv.late ? "해가 지기 전까지 도착할 수 없어요" : "이 시각에 떠나면," + (S.reason[pv ? pv.reason : 'none'] || "지금은 갈 수 없어요") + (G.best ? "(★ " + U.fmt(G.best.dep) + "에 떠나면 갈 수 있어요)" : ''));
      return;
    }
    const act = { k: 'sail', to: G.sel, dep: G.dep };
    const res = Sim.sail(G.ctx, G.st, G.sel, G.dep);
    if (!res.ok) { A.play('blocked'); UI.toast(S.reason[res.reason] || "갈 수 없어요"); return; }
    startAnim('sail', res, act);
  }
  function wait() {
    if (G.scene !== 'play' || G.anim) return;
    const until = G.dep > G.st.t ? G.dep : Math.min(G.ctx.end, G.st.t + 30);
    if (until <= G.st.t) { A.play('blocked'); UI.toast("이미 해가 졌어요"); return; }
    const res = Sim.wait(G.ctx, G.st, until);
    if (!res.ok) { A.play('blocked'); UI.toast(S.reason[res.reason] || "기다릴 수 없어요"); return; }
    startAnim('wait', res, { k: 'wait', until: until });
  }
  function undo() {
    if (G.scene !== 'play') return;
    if (G.anim) finishAnim(true);
    const h = G.hist.pop();
    if (!h) return;
    G.acts.pop();
    G.st = h.st;
    syncDisp(); placeBoat();
    G.sel = null; G.preview = null; G.sched = null; G.best = null; G.dep = G.st.t; G.tView = G.st.t; G.autoEnd = null;
    R.wake.length = 0;
    UI.clearBubbles();
    A.play('undo');
    UI.toast("한 단계 되돌렸어요 (" + U.fmt(G.st.t) + " · " + W.nodes[G.st.node].name + ")", 1800);
    saveCur();
    refreshUI();
  }

  // ───────── 航海の演出 ─────────
  function startAnim(kind, res, act) {
    const st0 = G.st;
    G.hist.push({ st: st0, act: act });
    G.acts.push(act);
    const dep = kind === 'sail' ? Math.max(st0.t, act.dep) : res.st.t;
    const a = {
      kind: kind, st0: st0, st1: res.st, events: res.events.slice().sort((x, y) => x.t - y.t), ei: 0,
      t: st0.t, t1: res.st.t, dep: dep, legs: res.plan ? withSamples(res.plan.legs) : [], fast: false,
      slacks: Sim.slacks(G.ctx, st0.t + 1, res.st.t), si: 0, sailed: false
    };
    a.vWait = Math.max(60, (dep - st0.t) / 2.0);
    a.vSail = Math.max(20, (a.t1 - dep) / 3.0);
    G.anim = a;
    G.sel = null; G.preview = null; G.sched = null; G.best = null; G.hoverT = null; G.hoverPreview = null;
    G.autoEnd = null;
    UI.tip(null);
    if (dep > st0.t) A.play('wait'); else { A.play('sail'); a.sailed = true; }
    refreshUI();
  }
  function stepAnim(dt) {
    const a = G.anim;
    const inWait = a.t < a.dep;
    const sp = (inWait ? a.vWait : a.vSail) * (a.fast ? 4 : 1);
    let nt = a.t + sp * dt;
    if (inWait && nt > a.dep) nt = a.dep + (nt - a.dep) * a.vSail / a.vWait; // 待ちから航海へ
    a.t = Math.min(a.t1, nt);
    if (a.t >= a.dep && !a.sailed && a.legs.length) { A.play('sail'); a.sailed = true; }
    // 舟の位置
    if (a.legs.length && a.t >= a.dep) {
      let L = a.legs[a.legs.length - 1];
      for (const l of a.legs) if (a.t <= l.t1) { L = l; break; }
      const e = W.edgeById[L.e];
      const i = U.clamp(a.t - L.t0, 0, L.samples.length - 1);
      const i0 = Math.floor(i), i1 = Math.min(L.samples.length - 1, i0 + 1);
      const s = U.lerp(L.samples[i0], L.samples[i1], i - i0);
      const sw = L.dir > 0 ? s : e.len - s;
      const P = U.polyAt(e.line, e.cum, sw);
      const ang = P[2] + (L.dir < 0 ? Math.PI : 0);
      const ds = (L.samples[i1] - L.samples[i0]) || (L.samples[Math.max(0, i0)] - L.samples[Math.max(0, i0 - 1)]);
      const ratio = ds * 60 / G.ctx.v0;
      const b = G.boat;
      b.x = P[0]; b.y = P[1];
      let da = ang - b.a; while (da > Math.PI) da -= U.TAU; while (da < -Math.PI) da += U.TAU;
      b.a += da * Math.min(1, dt * 8);
      b.moving = true; b.ratio = ratio || 1;
      G.wakeT += dt;
      if (G.wakeT > 0.045) { G.wakeT = 0; R.pushWake(b.x, b.y, b.a, b.ratio); if (b.ratio > 1.5 && Math.random() < 0.5) R.spray(b.x, b.y, b.a, 2); }
    } else G.boat.moving = false;
    while (a.ei < a.events.length && a.events[a.ei].t <= a.t) fireEvent(a.events[a.ei++]);
    while (a.si < a.slacks.length && a.slacks[a.si].t <= a.t) slackNotice(a.slacks[a.si++]);
    if (a.t >= a.t1) finishAnim();
  }
  function finishAnim(quick) {
    const a = G.anim;
    if (!a) return;
    while (a.ei < a.events.length) fireEvent(a.events[a.ei++], quick);
    G.anim = null;
    G.st = a.st1;
    syncDisp(); placeBoat();
    G.dep = G.st.t; G.tView = G.st.t;
    G.sel = null; refreshPlan();
    saveCur();
    afterAction();
    refreshUI();
  }
  // 吹き出しの位置：島の名札にかからないよう、その上に
  function bubbleAt(k) {
    const p = nodeScreen(k), n = W.nodes[k];
    const lb = R.w2s(G.cam, n.label[0], n.label[1]);
    const y = Math.abs(lb[0] - p[0]) < 90 ? Math.min(p[1] - 26, lb[1] - 16) : p[1] - 26;
    return [p[0], y];
  }
  function nodeScreen(k) { const n = W.nodes[k]; return R.w2s(G.cam, n.x, n.y); }
  function fireEvent(ev, quiet) {
    const day = G.day;
    const n = ev.node ? W.nodes[ev.node] : null;
    const r = ev.id ? day.requests.find((x) => x.id === ev.id) : null;
    switch (ev.type) {
      case 'pickup': {
        G.disp.req[ev.id] = 'carry';
        G.boat.cargo = Object.values(G.disp.req).filter((s) => s === 'carry').length;
        if (quiet) break;
        R.burst(n.x, n.y, [255, 236, 190], 12, 30);
        A.play('pickup');
        const t = S.req[day.id + ':' + ev.id];
        if (t && t.p) { const p = bubbleAt(r.from); UI.bubble(p[0], p[1], S.who[r.from], t.p, 3400); }
        break;
      }
      case 'deliver': {
        G.disp.req[ev.id] = 'done'; G.disp.doneAt[ev.id] = ev.t;
        G.stampNew = [ev.id];
        G.boat.cargo = Object.values(G.disp.req).filter((s) => s === 'carry').length;
        if (quiet) break;
        R.ring(n.x, n.y, r.main ? [255, 220, 150] : [200, 225, 255]);
        R.burst(n.x, n.y, r.main ? [255, 200, 110] : [190, 220, 255], 22, 46);
        A.play(r.main ? 'main' : 'deliver');
        const t = S.req[day.id + ':' + ev.id];
        if (t && t.d) { const p = bubbleAt(r.to); UI.bubble(p[0], p[1], S.who[r.to], t.d, 3600); }
        break;
      }
      case 'treasure': {
        const tr = day.treasures.find((x) => x.id === ev.id);
        if (!tr) break;
        const first = !G.save.wonders[tr.w];
        G.save.wonders[tr.w] = true; save();
        if (quiet) break;
        const P = ev.node ? [n.x, n.y] : [G.boat.x, G.boat.y];
        for (const col of [[255, 200, 220], [255, 240, 170], [170, 230, 255]]) R.burst(P[0], P[1], col, 14, 60);
        R.ring(P[0], P[1], [255, 240, 200]);
        A.play('treasure');
        UI.toast("신비한 조수 현상 <b>「" + S.wonders[tr.w].name + "」</b>" + (first ? " 발견! 배달 수첩에 적었어요" : " 다시 봤어요"), 3800);
        break;
      }
      case 'late':
        G.disp.req[ev.id] = 'late';
        if (quiet) break;
        A.play('late');
        UI.toast("「" + r.name + "」의 배달 기한이 지났어요", 2600);
        break;
      case 'arrive':
        if (quiet) break;
        A.play('arrive');
        R.ring(n.x, n.y);
        break;
      case 'pass':
        if (quiet) break;
        R.ring(n.x, n.y, [220, 240, 255]);
        break;
    }
    refreshUI();
  }
  function slackNotice(sl) {
    const high = sl.type === 'high';
    UI.toast((high ? "만조" : "간조") + " (정조) · 이제 <b>" + (high ? "썰물" : "밀물") + '</b>', 2200);
    A.play('gong');
  }
  function afterAction() {
    const sum = Sim.summary(G.ctx, G.st);
    if (G.st.t >= G.ctx.end - 2) {
      G.autoEnd = G.time + 1.6;
      UI.toast(G.day.id === 5 ? "달이 떠오른다. 축제 시간이다" : "해가 진다. 오늘 배달은 여기까지", 2400);
    } else if (sum.all) {
      UI.toast("오늘 짐을 모두 배달했어요!", 2600);
    }
  }

  // ───────── 一日の終わり ─────────
  function endDayAsk() {
    if (G.scene !== 'play') return;
    if (G.anim) finishAnim(true);
    const sum = Sim.summary(G.ctx, G.st);
    if (!sum.all && G.st.t < G.ctx.end - 2) {
      G.scene = 'confirm';
      UI.confirm(sum.allMain ? "아직 추가 배달이 남았어요. 오늘 배달을 끝낼까요?" : "<b>필수 배달(빨간 표)</b>이 남았어요. 오늘 배달을 끝낼까요?", "마치기", "계속하기", {
        yes: () => { UI.close(); G.scene = 'play'; endDay(); },
        no: () => { UI.close(); G.scene = 'play'; refreshUI(); }
      });
      return;
    }
    endDay();
  }
  function endDay() {
    if (G.anim) finishAnim(true);
    const day = G.day, ctx = G.ctx, st = G.st;
    const sum = Sim.summary(ctx, st);
    let stars = 0;
    if (sum.allMain) stars = 1;
    if (sum.all) stars = 2;
    if (sum.all && (!day.par || sum.finish <= day.par)) stars = 3;
    const id = day.id;
    const rec = G.save.days[id] || { stars: 0, finish: null, played: false };
    const prevFinish = rec.lastFinish != null ? rec.lastFinish : null;
    rec.played = true;
    rec.tries = (rec.tries || 0) + 1;
    rec.stars = Math.max(rec.stars || 0, stars);
    if (sum.all && (rec.finish == null || sum.finish < rec.finish)) rec.finish = sum.finish;
    rec.lastFinish = sum.all ? sum.finish : null;
    if (st.track.length) rec.ghost = st.track;
    G.save.days[id] = rec;
    if (sum.allMain && id < 5) G.save.unlocked = Math.max(G.save.unlocked, id + 1);
    if (sum.allMain && id === 5) G.save.cleared = true;
    G.save.cur = null;
    markTreasures([]);
    save();
    const rows = day.requests.map((r) => {
      const s = st.req[r.id];
      return { item: r.item, name: r.name, main: r.main, ok: s === 'done', st: s === 'done' ? "완료 " + U.fmt(st.doneAt[r.id]) : s === 'late' ? "기한 초과" : s === 'carry' ? "배에 실려 있음" : "미수령" };
    });
    const tre = Object.keys(st.tre).map((tid) => { const tr = day.treasures.find((x) => x.id === tid); return tr ? { id: tr.w, name: S.wonders[tr.w].name } : null; }).filter(Boolean);
    let head, note = '';
    if (stars === 3) head = "물때를 훌륭하게 읽었어요";
    else if (stars === 2) head = "모두 배달했어요";
    else if (stars === 1) head = "필수 배달은 마쳤어요";
    else head = "필수 배달을 마치지 못했어요";
    const starNote = stars === 0 ? "★ 필수 배달  ·  ★ 추가 배달까지 모두  ·  ★ 할아버지의 목표 시각까지" :
      stars === 1 ? "다음 ★: 추가 배달까지 모두 마치기" : stars === 2 ? "다음 ★: " + (day.par ? U.fmt(day.par) + "까지 " : '') + "모두 배달하기" : "별 세 개! 조수를 내 편으로 만들었어요";
    if (!sum.allMain) note = "필수 배달(빨간 표)을 마치면 다음 날로 넘어가요. 물때표의 ★와 할아버지의 조언(H)을 참고하세요.";
    else if (S.days[id].end) note = S.days[id].end;
    // ★3 に届かなかったとき：どれだけ遅れたか。二度目からは、じいちゃんの知恵も
    let more = '';
    if (stars === 2 && day.par) more = "목표 시각 " + U.fmt(day.par) + "보다 " + U.fmtDur(sum.finish - day.par) + " 늦었어요.";
    if (sum.allMain && stars < 3 && S.hints[id] && (stars === 1 || rec.tries >= 2)) more += (more ? '<br>' : '') + "할아버지의 조언: " + (stars === 2 ? (S.parTips[id] || S.hints[id][2]) : S.hints[id][1]);
    if (more) note += (note ? '<br>' : '') + '<span class="hintline">' + more + '</span>';
    G.scene = 'result';
    UI.showHUD(false);
    UI.clearBubbles();
    A.play(stars >= 1 ? 'fanfare' : 'late');
    UI.result({
      dayTitle: day.title, dayName: day.name, head: head, stars: stars, starNote: starNote, rows: rows,
      finish: sum.all ? sum.finish : null, par: day.par || null, prevFinish: prevFinish,
      treasures: tre, note: note, canNext: sum.allMain,
      nextLabel: id < 5 ? "다음 날로 (" + DAYS[id].title + ")" : "등불 축제로"
    }, {
      next: () => { if (id < 5) showIntro(id + 1); else startEnding(st); },
      retry: () => { showIntro(id, { retry: true }); },
      title: () => showTitle()
    });
  }

  // ───────── 場面 ─────────
  function showTitle() {
    G.scene = 'title';
    UI.showHUD(false);
    UI.clearBubbles();
    G.day = null; G.st = null; G.anim = null; G.ending = null;
    G.ctx = G.titleCtx;
    const prev = G.open;
    G.open = ALL_NODES;
    moveCam(TITLE_CAM, null);
    A.setMood('title');
    const cur = G.save.cur;
    UI.title({
      hasCur: !!cur || G.save.unlocked > 1, curLabel: cur ? DAYS[cur.day - 1].title + " 진행 중" : DAYS[G.save.unlocked - 1].title,
      started: G.save.started, unlocked: G.save.unlocked
    }, {
      new: () => {
        if (G.save.cur) {
          UI.confirm("진행 중인 배달이 있어요. 첫째 날부터 다시 시작할까요?<br><small>별과 배달 수첩 기록은 남아요.</small>", "처음부터", "취소", { yes: () => { G.save.cur = null; save(); showPrologue(); }, no: showTitle });
        } else showPrologue();
      },
      cont: () => {
        const c = G.save.cur;
        if (c) resumeDay(c); else showIntro(G.save.unlocked);
      },
      days: showDays,
      book: () => showBook(showTitle),
      settings: () => showSettings(showTitle)
    });
  }
  function showPrologue() {
    G.save.started = true; save();
    UI.prologue({ go: () => showIntro(1) });
  }
  function showDays() {
    UI.days({ days: DAYS.map((d) => ({ id: d.id, title: d.title, name: d.name, open: d.id <= G.save.unlocked, played: G.save.days[d.id] && G.save.days[d.id].played, stars: (G.save.days[d.id] || {}).stars || 0 })) },
      { day: (arg) => showIntro(+arg, { back: true }), back: showTitle });
  }
  function showIntro(id, opts) {
    opts = opts || {};
    UI.close();
    G.scene = 'intro';
    UI.showHUD(false);
    UI.clearBubbles();
    prepDay(id);
    G.save.cur = { day: id, acts: [] }; save();
    A.setMood('day');
    const rec = G.save.days[id];
    UI.dayIntro(G.day, S.days[id], { best: rec && rec.played ? rec.stars : 0, back: !!opts.back }, {
      go: () => beginPlay(),
      back: () => { G.save.cur = null; save(); showDays(); }
    });
  }
  function resumeDay(c) {
    UI.close();
    prepDay(c.day, { acts: c.acts });
    beginPlay(true);
  }
  function beginPlay(resumed) {
    UI.close();
    G.scene = 'play';
    UI.showHUD(true);
    A.setMood('day');
    // はじめに受け取った荷
    if (!resumed) {
      for (const r of G.day.requests) {
        if (r.from === G.day.startNode && G.st.req[r.id] === 'carry') {
          const t = S.req[G.day.id + ':' + r.id];
          if (t && t.p) { const p = bubbleAt(r.from), did = G.day.id; setTimeout(() => G.scene === 'play' && G.day && G.day.id === did && UI.bubble(p[0], p[1], S.who[r.from], t.p, 3600), 500); }
        }
      }
    } else UI.toast(G.day.title + "  " + U.fmt(G.st.t) + "부터", 2000);
    refreshUI();
  }
  function showMenu() {
    if (G.scene !== 'play') return;
    if (G.anim) finishAnim(true);
    G.scene = 'menu';
    UI.tip(null);
    UI.menu({}, {
      resume: () => { UI.close(); G.scene = 'play'; refreshUI(); },
      restart: () => { UI.close(); const id = G.day.id; if (G.st.track.length) { const rec = G.save.days[id] || { stars: 0, played: false }; rec.ghost = G.st.track; G.save.days[id] = rec; save(); } showIntro(id, { retry: true }); },
      book: () => showBook(() => { G.scene = 'play'; showMenu(); }),
      settings: () => showSettings(() => { G.scene = 'play'; showMenu(); }),
      title: () => { UI.close(); saveCur(); showTitle(); }
    });
  }
  function showBook(back) {
    const items = Object.keys(S.wonders).map((id) => ({ id: id, name: S.wonders[id].name, desc: S.wonders[id].desc, hint: S.wonders[id].hint, found: !!G.save.wonders[id] }));
    UI.book({
      items: items, found: items.filter((i) => i.found).length,
      days: DAYS.map((d) => { const r = G.save.days[d.id] || {}; return { title: d.title, name: d.name, played: !!r.played, stars: r.stars || 0, finish: r.finish != null ? r.finish : null }; })
    }, { back: back });
  }
  function showSettings(back) {
    const s = G.save.set;
    UI.settings({ vol: s.vol, bgmVol: s.bgmVol, seVol: s.seVol, muted: s.muted, ghost: s.ghost, canReset: G.scene === 'title' }, {
      vol: (k, v) => { s[k] = v; A.setVol(k, v); save(); },
      mute: () => { toggleMute(); showSettings(back); },
      ghost: () => { s.ghost = !s.ghost; save(); showSettings(back); },
      reset: () => UI.confirm("별과 배달 수첩, 진행 중인 배달 등 모든 기록을 지울까요?", "지우기", "취소", {
        yes: () => { const set = G.save.set; G.save = defSave(); G.save.set = set; save(); showTitle(); },
        no: () => showSettings(back)
      }),
      back: back
    });
  }
  function toggleMute() {
    G.save.set.muted = !G.save.set.muted; save();
    A.setMuted(G.save.set.muted);
    UI.sound(G.save.set.muted);
    if (G.scene === 'play') UI.toast(G.save.set.muted ? "소리 꺼짐 (M)" : "소리 켜짐 (M)", 1200);
  }
  function saveCur() {
    if (!G.day || G.scene === 'result') return;
    G.save.cur = { day: G.day.id, acts: G.acts.slice() };
    save();
  }

  // ───────── 終わりの祭り ─────────
  // 社島を画面の中ほどに置き、東の外海へ灯籠が流れていくのを見せる（左には文の札が出る）
  const END_CAM = { cx: 1500, cy: 480, z: 1.65, ox: 680, oy: 330 };
  const END_LABELS = new Set(['yashiro']);
  const NO_LABELS = new Set();
  function startEnding(st) {
    UI.close();
    G.scene = 'ending';
    UI.showHUD(false);
    UI.clearBubbles();
    const n = st ? Object.keys(st.req).filter((k) => st.req[k] === 'done').length : 1;
    G.ending = { t: 0, n: n, lanterns: [], sparks: [], flashes: [], fw: 2.2, shown: false, spawned: 0 };
    G.open = ALL_NODES;
    for (let i = 0; i < 8 + n * 5; i++) spawnLantern(G.ending, false);
    moveCam(Object.assign({}, END_CAM), null);
    A.setMood('festival');
    G.tView = 21 * 60 + 10;
  }
  function spawnLantern(E, fresh) {
    const s = W.islands.yashiro;
    const a = U.lerp(-1.0, 1.15, Math.random());
    const L = { x: s.cx + Math.cos(a) * (s.rx + 4), y: s.cy + Math.sin(a) * (s.ry + 3), vx: 5 + Math.random() * 7, vy: (Math.random() - 0.4) * 4, ph: Math.random() * 6, life: 0, big: E.spawned < E.n * 3 };
    if (!fresh) { const k = Math.random() * 30; L.x += L.vx * k; L.y += L.vy * k; L.life = k; }
    E.spawned++;
    E.lanterns.push(L);
  }
  function stepEnding(dt) {
    const E = G.ending;
    E.t += dt;
    // 灯籠：社島の浜から、引き潮に乗って東の外海へ（運んだ灯籠が多いほど多く）
    const cap = 34 + E.n * 16;
    const rate = 2.2 + E.n * 1.3;
    if (E.lanterns.length < cap && Math.random() < dt * rate) spawnLantern(E, true);
    for (let i = E.lanterns.length - 1; i >= 0; i--) {
      const L = E.lanterns[i];
      L.x += L.vx * dt; L.y += (L.vy + Math.sin(G.time * 0.6 + L.ph) * 1.4) * dt; L.life += dt;
      if (L.x > 2150) E.lanterns.splice(i, 1);
    }
    // 花火（外海の上）
    E.fw -= dt;
    if (E.fw <= 0) {
      E.fw = 0.9 + Math.random() * 1.7;
      const fx = 1610 + Math.random() * 190, fy = 300 + Math.random() * 170;
      const cols = [[255, 196, 120], [255, 140, 160], [160, 214, 255], [255, 236, 170], [180, 255, 200], [230, 170, 255]];
      const c = cols[Math.floor(Math.random() * cols.length)];
      const N = 64, sp = 80 + Math.random() * 30;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * U.TAU + Math.random() * 0.08, s = sp * (0.85 + Math.random() * 0.3);
        E.sparks.push({ x: fx, y: fy, px: fx, py: fy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: c, tw: Math.random() * 6 });
      }
      E.flashes.push({ x: fx, y: fy, col: c, life: 1 });
      A.play('firework');
    }
    for (let i = E.sparks.length - 1; i >= 0; i--) {
      const p = E.sparks[i];
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.12, dt); p.vy = p.vy * Math.pow(0.12, dt) + 5 * dt; p.life -= dt * 0.5;
      if (p.life <= 0) E.sparks.splice(i, 1);
    }
    for (let i = E.flashes.length - 1; i >= 0; i--) { E.flashes[i].life -= dt * 1.6; if (E.flashes[i].life <= 0) E.flashes.splice(i, 1); }
    if (E.t > 5 && !E.shown) {
      E.shown = true;
      const tot = DAYS.reduce((s, d) => s + ((G.save.days[d.id] || {}).stars || 0), 0);
      const lines = S.ending(E.n);
      UI.ending({ head: "바다에 불빛이 켜지다", lines: lines, stars: tot, wonders: Object.keys(G.save.wonders).filter((k) => S.wonders[k]).length, wondersMax: Object.keys(S.wonders).length }, {
        book: () => showBook(() => { UI.close(); G.ending.shown = false; G.ending.t = 3.5; }),
        title: () => showTitle()
      });
    }
  }
  function drawEnding() {
    const E = G.ending;
    g.save();
    g.translate(G.cam.ox, G.cam.oy); g.scale(G.cam.z, G.cam.z); g.translate(-G.cam.cx, -G.cam.cy);
    g.globalCompositeOperation = 'lighter';
    // 月の光の道（東の外海に、細かくゆれる光）
    const mk = U.clamp(E.t / 6, 0, 1);
    for (let i = 0; i < 34; i++) {
      const yy = 250 + i * 9, sway = Math.sin(G.time * 1.1 + i * 0.9) * 7;
      const w = (10 + i * 1.1) * (0.6 + 0.4 * Math.sin(G.time * 2.3 + i * 1.7));
      g.fillStyle = 'rgba(255,238,200,' + (0.13 * mk * (1 - i / 40)) + ')';
      g.fillRect(1760 - w / 2 + sway, yy, w, 1.6);
    }
    // 花火の照り返し
    for (const f of E.flashes) {
      const r = 120 * (1.2 - f.life * 0.4);
      const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      gr.addColorStop(0, U.rgba(f.col, 0.45 * f.life)); gr.addColorStop(1, U.rgba(f.col, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, r, 0, U.TAU); g.fill();
    }
    // 灯籠
    for (const L of E.lanterns) {
      const f = 0.84 + Math.sin(G.time * 4 + L.ph) * 0.12;
      const a = U.clamp(L.life / 1.5, 0, 1) * U.clamp((2150 - L.x) / 200, 0, 1);
      const R0 = L.big ? 14 : 10;
      const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, R0);
      gr.addColorStop(0, 'rgba(255,190,110,' + (0.62 * f * a) + ')'); gr.addColorStop(1, 'rgba(255,130,50,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(L.x, L.y, R0, 0, U.TAU); g.fill();
      g.fillStyle = 'rgba(255,232,180,' + (0.95 * a) + ')';
      const s = L.big ? 1.25 : 1;
      g.fillRect(L.x - 1.3 * s, L.y - 1.7 * s, 2.6 * s, 3.4 * s);
      g.fillStyle = 'rgba(255,180,100,' + (0.22 * a) + ')';
      g.fillRect(L.x - 0.6, L.y + 2.6 * s, 1.2, 4 + Math.sin(G.time * 3 + L.ph) * 1.2);
    }
    // 花火の火の粉（尾を引く）
    g.lineCap = 'round';
    for (const p of E.sparks) {
      const al = Math.min(1, p.life * 1.4) * (0.75 + 0.25 * Math.sin(G.time * 18 + p.tw));
      g.strokeStyle = U.rgba(p.col, al * 0.7); g.lineWidth = 2;
      g.beginPath(); g.moveTo(p.px - (p.x - p.px) * 5, p.py - (p.y - p.py) * 5); g.lineTo(p.x, p.y); g.stroke();
      g.fillStyle = U.rgba(p.col, al * 0.35);
      g.beginPath(); g.arc(p.x, p.y, 2.6, 0, U.TAU); g.fill();
      g.fillStyle = U.rgba([255, 250, 235], al);
      g.beginPath(); g.arc(p.x, p.y, 1.1, 0, U.TAU); g.fill();
    }
    g.restore();
  }

  // ───────── 入力 ─────────
  function toLogical(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 };
  }
  function hitNode(x, y) {
    if (!G.cam) return null;
    let best = null, bd = 1e9;
    for (const k of G.open) {
      const n = W.nodes[k];
      const p = R.w2s(G.cam, n.x, n.y), l = R.w2s(G.cam, n.label[0], n.label[1]);
      const d = Math.min(Math.hypot(p[0] - x, p[1] - y), Math.hypot((l[0] - x) * 0.6, l[1] - y) + 2);
      if (d < bd) { bd = d; best = k; }
    }
    if (bd < 28) return best;
    // 島の上
    const w = R.s2w(G.cam, x, y);
    for (const k of G.open) {
      const n = W.nodes[k];
      if (!n.island) continue;
      const s = W.islands[n.island];
      if (s.pts && Art.inPoly(s.pts, w[0], w[1])) return k;
    }
    return null;
  }
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    A.init();
    const p = toLogical(e);
    if (G.scene === 'ending' && G.ending && !G.ending.shown) { G.ending.t = Math.max(G.ending.t, 4.4); return; }
    if (G.scene !== 'play') return;
    if (G.anim) { G.anim.fast = true; return; }
    if (e.button === 2) { deselect(); return; }
    if (TL.inAxis(p.x, p.y)) {
      G.drag = true;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* なし */ }
      setDep(snapT(TL.x2t(p.x, G.day)));
      return;
    }
    if (TL.inside(p.x, p.y)) return;
    const k = hitNode(p.x, p.y);
    if (k) select(k); else deselect();
  });
  cv.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    G.mouse = p;
    if (G.scene !== 'play') { cv.style.cursor = 'default'; return; }
    UI.guideFaint(p.x, p.y);
    if (G.drag) { setDep(snapT(TL.x2t(p.x, G.day))); G.hoverT = null; return; }
    onHover(p.x, p.y);
  });
  cv.addEventListener('pointerleave', () => { G.mouse = { x: -1, y: -1 }; if (G.scene === 'play') { G.hover = null; G.hoverT = null; UI.tip(null); } });
  window.addEventListener('pointerup', () => { G.drag = false; });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (G.scene !== 'play' || G.anim) return;
    shiftDep(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  let lastHover = null;
  function onHover(x, y) {
    if (G.anim) { cv.style.cursor = 'pointer'; return; }
    if (TL.inAxis(x, y)) {
      const t = snapT(TL.x2t(x, G.day));
      G.hoverT = U.clamp(TL.x2t(x, G.day), G.day.start, G.day.end);
      G.hoverT = Math.round(G.hoverT);
      G.hover = null; UI.tip(null);
      cv.style.cursor = t >= G.st.t ? 'pointer' : 'default';
      return;
    }
    G.hoverT = null;
    const k = TL.inside(x, y) ? null : hitNode(x, y);
    G.hover = k;
    cv.style.cursor = k ? 'pointer' : 'default';
    if (k !== lastHover) { lastHover = k; if (k) A.play('hover'); G.hoverPreview = null; }
    if (k) UI.tip(nodeTip(k), x, y); else UI.tip(null);
    // 何も選んでいないときは、ホバーした島への航路を薄く見せる
    if (k && !G.sel && k !== G.st.node && (!G.hoverPreview || G.hoverPreview.target !== k || G.hoverPreview.dep !== G.dep)) G.hoverPreview = makePreview(k, G.dep);
    if (!k) G.hoverPreview = null;
  }

  // 島の説明（ホバー）
  const infoCache = new Map();
  function nodeInfo(k) {
    const key = G.day.id + '|' + k + '|' + G.st.node + '|' + G.st.t + '|' + G.acts.length;
    if (infoCache.has(key)) return infoCache.get(key);
    if (infoCache.size > 60) infoCache.clear();
    const sched = Sim.schedule(G.ctx, G.st.node, k, G.st.t, G.ctx.end, true);
    let best = null;
    for (const e of sched) if (e.arrive >= 0 && (!best || e.arrive < best.arrive)) best = e;
    const nowE = sched[0];
    let reason = null;
    if (nowE.arrive < 0) {
      const p = makePreview(k, G.st.t);
      reason = p && p.reason ? p.reason : nowE.reason;
      if (p && p.ok && p.late) reason = 'late';
    }
    let via = [];
    if (nowE.arrive >= 0) { const r = Sim.route(G.ctx, G.st.node, k, G.st.t); if (r && r.ok) via = r.legs.slice(0, -1).map((l) => W.nodes[l.to].name); }
    const v = { now: nowE, best: best, reason: reason, via: via };
    infoCache.set(key, v);
    return v;
  }
  function nodeTip(k) {
    const n = W.nodes[k];
    let h = '<div class="tt">' + n.name + '</div><div class="sub">' + (S.place[k] || '') + '</div>';
    if (k === G.st.node) h += "<div>지금 이곳에 있어요</div>";
    else {
      const inf = nodeInfo(k);
      const pv = G.preview;
      if (k === G.sel && G.dep > G.st.t && pv) {
        if (pv.ok && !pv.late) h += '<div>' + U.fmt(G.dep) + " 출발 → <b class=\"ok\">" + U.fmt(pv.arrive) + " 도착</b> (" + U.fmtDur(pv.arrive - G.dep) + ")</div>";
        else h += '<div class="ng">' + U.fmt(G.dep) + "에 출발해도 갈 수 없어요: " + (S.reason[pv.late ? 'late' : pv.reason] || "갈 수 없어요") + '</div>';
      } else {
        if (inf.now.arrive >= 0) h += "<div>지금 떠나면 <b class=\"ok\">" + U.fmt(inf.now.arrive) + " 도착</b> (" + U.fmtDur(inf.now.dur) + ")</div>";
        else h += "<div class=\"ng\">지금은 갈 수 없어요: " + (S.reason[inf.reason] || "갈 수 없어요") + '</div>';
        if (inf.via && inf.via.length) h += "<div class=\"sub\">경유: " + inf.via.join(" · ") + '</div>';
      }
      if (inf.best && inf.best.dep !== G.st.t && (inf.now.arrive < 0 || inf.best.arrive < inf.now.arrive) && !(k === G.sel && G.dep === inf.best.dep)) h += '<div>★ ' + U.fmt(inf.best.dep) + "에 출발하면 <b class=\"ok\">" + U.fmt(inf.best.arrive) + " 도착</b></div>";
      else if (!inf.best) h += "<div class=\"ng\">오늘 안에는 갈 수 없어요</div>";
    }
    const tasks = [];
    for (const r of G.day.requests) {
      const s = G.disp.req[r.id];
      if (s === 'wait' && r.from === k) tasks.push("받는 곳: " + r.name + (r.ready && r.ready > G.st.t ? " (" + U.fmt(r.ready) + "부터)" : ''));
      if ((s === 'carry' || s === 'wait') && r.to === k) tasks.push("배달할 곳: " + r.name + (s === 'wait' ? " (아직 받지 않음)" : ''));
    }
    if (tasks.length) h += '<div class="sub" style="margin-top:3px">' + tasks.join('<br>') + '</div>';
    if (n.kind === 'sandbar') h += "<div class=\"sub\">썰물 때 배를 댈 수 있고 밀물 때는 위로 지나갈 수 있어요.</div>";
    if (n.dry != null) h += "<div class=\"sub\">간조 때는 항구의 물이 말라요.</div>";
    return h;
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === ' ' || e.key === 'Enter')) return;
    A.init();
    if (UI.open) { if (UI.key(e.key)) e.preventDefault(); return; }
    if (G.scene !== 'play') return;
    const k = e.key;
    let used = true;
    if (k === ' ' || k === 'Enter') go();
    else if (k === 'w' || k === 'W') wait();
    else if (k === 'z' || k === 'Z' || k === 'Backspace') undo();
    else if (k === 'ArrowRight') shiftDep(e.shiftKey ? 6 : 1);
    else if (k === 'ArrowLeft') shiftDep(e.shiftKey ? -6 : -1);
    else if (k === 's' || k === 'S') bestDep();
    else if (k === 'h' || k === 'H') hint();
    else if (k === 'm' || k === 'M') toggleMute();
    else if (k === 'Escape') { if (G.sel) deselect(); else showMenu(); }
    else if (k === 'Tab') {
      const list = taskNodes();
      if (list.length) { const i = list.indexOf(G.sel); select(list[(i + (e.shiftKey ? list.length - 1 : 1)) % list.length]); }
    } else used = false;
    if (used) e.preventDefault();
  });
  // ボタンを押したあとフォーカスを外す（Space の二重操作を防ぐ）
  document.addEventListener('click', (e) => { if (e.target.closest('button') && document.activeElement) document.activeElement.blur(); A.init(); });

  function hint() {
    if (G.scene !== 'play') return;
    const list = S.hints[G.day.id] || [];
    if (!list.length) return;
    const h = list[G.hintIdx % list.length];
    G.hintIdx++;
    G.guideOv = { html: h, until: G.time + 11 };
    A.play('chime');
    refreshUI();
  }

  UI.init({
    undo: undo, wait: wait, go: go, endDay: endDayAsk, hint: hint, sound: toggleMute, menu: showMenu,
    card: (id) => {
      if (G.scene !== 'play' || G.anim) return;
      const r = G.day.requests.find((x) => x.id === id);
      const s = G.disp.req[id];
      const k = s === 'wait' ? r.from : s === 'carry' ? r.to : null;
      if (k && k !== G.st.node) select(k);
      else if (k === G.st.node) UI.toast(s === 'wait' ? "이곳에서는 " + U.fmt(r.ready || 0) + "부터 받을 수 있어요" : "이곳이 배달할 곳이에요");
    },
    cardHover: (id) => {
      G.hoverCard = id;
      if (!id || G.scene !== 'play') { if (G.scene === 'play') refreshUI(); return; }
      const r = G.day.requests.find((x) => x.id === id);
      const s = G.disp.req[id];
      G.hover = s === 'wait' ? r.from : s === 'carry' ? r.to : null;
      refreshUI();
    },
    btnHover: (id, on) => { if (on) A.play('hover'); }
  });

  // ───────── 案内の文 ─────────
  function guideText() {
    if (G.guideOv && G.time < G.guideOv.until) return G.guideOv.html;
    const day = G.day, st = G.st;
    if (!day || !st || G.anim) return null;
    const req = G.disp.req;
    G.focusNode = null;
    if (day.id === 1) {
      const pv = G.preview;
      if (req.r1 === 'carry') {
        if (G.sel === 'todai') return pv && pv.ok ? (G.acts.length ? S.tut.d1_go2 : S.tut.d1_go) : S.tut.d1_blocked;
        G.focusNode = 'todai';
        if (G.sel && pv && pv.ok) return S.tut.d1_side1;
        return G.acts.length ? S.tut.d1_pick2 : S.tut.d1_pick;
      }
      if (req.r2 === 'carry') {
        if (G.sel === 'shiomi') {
          if (pv && pv.ok && !pv.late) return G.dep > st.t ? S.tut.d1_open : S.tut.d1_go2;
          return S.tut.d1_blocked;
        }
        G.focusNode = G.st.node === 'shiomi' ? null : 'shiomi';
        if (G.sel && pv && pv.ok) return S.tut.d1_side2;
        return st.node === 'todai' ? S.tut.d1_back : S.tut.d1_back2;
      }
      if (req.r1 === 'done' && req.r2 === 'done' && (req.r3 !== 'done' || req.r4 !== 'done') && st.t < day.end - 2) return S.tut.d1_done;
    } else if (G.acts.length === 0 && S.tut['d' + day.id + '_hint']) return S.tut['d' + day.id + '_hint'];
    if (day.id === 5 && req.l1 !== 'done' && !G.anim) {
      if (st.node === 'higashi' && st.t >= 16 * 60) return S.tut.d5_wait;
      if (st.t >= 17 * 60 + 20 && st.t < 19 * 60 + 20) return S.tut.d5_late;
    }
    const allDone = day.requests.every((r) => req[r.id] === 'done');
    if (allDone && !G.anim) return "오늘 짐은 모두 배달했어요. 「하루 마치기」로 오늘 배달을 끝내세요.";
    return null;
  }

  // ───────── 画面の更新 ─────────
  function refreshUI() {
    if (!G.day || !G.st || (G.scene !== 'play' && G.scene !== 'menu' && G.scene !== 'confirm')) return;
    const day = G.day, st = G.st, a = G.anim;
    const tNow = a ? a.t : st.t;
    UI.top(day.title, day.name, U.fmt(tNow), tideText(tNow));
    // 札
    UI.cards(day.requests.map((r) => ({
      id: r.id, name: r.name, item: r.item, main: r.main, status: G.disp.req[r.id],
      fromName: r.from ? W.nodes[r.from].name : '', toName: W.nodes[r.to].name, ready: r.ready, until: r.until,
      doneAt: G.disp.doneAt[r.id], focus: G.hoverCard === r.id
    })), G.stampNew, day.par ? '<span class="st">★★★</span> ' + U.fmt(day.par) + "까지 모두 배달하기" : null);
    G.stampNew = null;
    // ボタン
    const pv = G.preview;
    let goOk = false, sub = '', waitmode = false, goLabel = "출항";
    if (a) { goOk = true; goLabel = "빨리 감기"; sub = a.t < a.dep ? "물때를 기다리는 중…" : "항해 중…"; }
    else if (!G.sel) sub = "목적지 선택";
    else if (pv && pv.ok && !pv.late) {
      goOk = true;
      if (G.dep > st.t) { waitmode = true; sub = U.fmt(G.dep) + "까지 기다렸다 출발 <span class=\"ar\">→</span> " + U.fmt(pv.arrive) + " 도착"; }
      else sub = "지금 출발 → " + U.fmt(pv.arrive) + " 도착";
    } else if (pv && pv.late) sub = "해가 지기 전까지 도착할 수 없어요";
    else sub = "이 시각에는 갈 수 없어요";
    const waitUntil = G.dep > st.t ? G.dep : Math.min(G.ctx.end, st.t + 30);
    const pulse = day.id === 1 && !a && goOk && [S.tut.d1_go, S.tut.d1_go2, S.tut.d1_open].indexOf(G.guideCur) >= 0;
    UI.actions({ undo: !a && G.hist.length > 0, wait: !a && waitUntil > st.t, waitLabel: !a && G.dep > st.t ? "기다리기<small> ~" + U.fmt(G.dep) + '</small>' : "기다리기<small> 30분</small>", go: goOk, goLabel: goLabel, sub: sub, waitmode: waitmode, pulse: pulse });
    const sum = Sim.summary(G.ctx, { req: G.disp.req, doneAt: G.disp.doneAt, tre: st.tre });
    UI.endDay(G.scene === 'play' && !a, sum.all || st.t >= G.ctx.end - 2);
    // 案内
    const gt = guideText();
    G.guideCur = gt;
    UI.guide(gt);
  }
  function tideText(t) {
    const ctx = G.ctx;
    const f = Sim.flowF(ctx, t) / ctx.S;
    const h = Sim.heightF(ctx, t) / ctx.A;
    const sl = Sim.slacks(ctx, t + 1, t + ctx.P)[0];
    let kind;
    if (Math.abs(f) < 0.1) kind = h > 0 ? "만조 · 정조" : "간조 · 정조";
    else kind = (f > 0 ? "밀물" : "썰물") + (Math.abs(f) > 0.8 ? " (빠름)" : Math.abs(f) < 0.4 ? " (느림)" : '');
    return '<b>' + kind + '</b>' + (sl ? "  " + (sl.type === 'high' ? "만조" : "간조") + "까지 " + U.fmtDur(sl.t - t) : '');
  }

  // ───────── 前回のわたし ─────────
  function ghostPos() {
    if (!G.ghost || !G.save.set.ghost || G.scene !== 'play') return null;
    const t = G.tView, tr = G.ghost.track;
    let node = G.day.startNode, ang = -0.3;
    for (let i = 0; i < tr.length; i++) {
      const e = tr[i];
      if (t < e.t0) break;
      if (e.wait) { node = e.node; continue; }
      if (t <= e.t1) {
        let sm = G.ghostCache[i];
        if (!sm) { sm = []; Sim.integrate(G.ctx, e.e, e.dir, e.t0, sm); G.ghostCache[i] = sm; }
        const ed = W.edgeById[e.e];
        const k = U.clamp(t - e.t0, 0, sm.length - 1);
        const k0 = Math.floor(k), k1 = Math.min(sm.length - 1, k0 + 1);
        const s = U.lerp(sm[k0], sm[k1], k - k0);
        const P = U.polyAt(ed.line, ed.cum, e.dir > 0 ? s : ed.len - s);
        return { x: P[0], y: P[1], a: P[2] + (e.dir < 0 ? Math.PI : 0) };
      }
      node = e.to;
      const ed = W.edgeById[e.e];
      ang = U.polyAt(ed.line, ed.cum, e.dir > 0 ? ed.len : 0)[2] + (e.dir < 0 ? Math.PI : 0);
    }
    const n = W.nodes[node];
    if (G.st && node === G.st.node && !G.anim) return { x: n.x + 9, y: n.y + 7, a: ang };
    return { x: n.x, y: n.y, a: ang };
  }

  // ───────── 依頼の印 ─────────
  function markers() {
    if (!G.st || (G.scene !== 'play' && G.scene !== 'menu' && G.scene !== 'confirm')) return null;
    const map = {};
    const add = (k, it) => { (map[k] || (map[k] = [])).push(it); };
    for (const r of G.day.requests) {
      const s = G.disp.req[r.id];
      if (s === 'wait' && r.from) add(r.from, { kind: 'pickup', item: r.item, main: r.main, ready: r.ready && r.ready > G.st.t ? U.fmt(r.ready) : null });
      if (s === 'carry') add(r.to, { kind: 'deliver', item: r.item, main: r.main });
    }
    for (const r of G.day.requests) if (G.disp.req[r.id] === 'wait' && map[r.to] && map[r.to].length < 3) add(r.to, { kind: 'deliver', item: r.item, main: r.main, dim: true });
    return Object.keys(map).map((k) => ({ node: k, items: map[k] }));
  }

  // ───────── 毎フレーム ─────────
  const REASON_SHORT = { strong: "역조가 강함", whirl: "소용돌이가 일고 있음", shoal: "여울", dry: "항구에 물이 마름", bar: "모래톱이 얕음", sunken: "모래톱이 물에 잠김", long: "너무 멂", none: "갈 수 없음", late: "일몰 후" };
  function frame(ts) {
    const now = ts / 1000;
    const dt = G.lastTs ? Math.min(0.05, Math.max(0, now - G.lastTs)) : 0.016;
    G.lastTs = now;
    G.time += dt;
    update(dt);
    draw(dt);
    requestAnimationFrame(frame);
  }
  function update(dt) {
    stepCam(dt);
    if (G.scene === 'title') {
      G.tView = 360 + ((G.time * 9) % 720);
    } else if (G.scene === 'ending') {
      stepEnding(dt);
    } else if (G.st) {
      if (G.anim) { stepAnim(dt); if (G.anim) G.tView = G.anim.t; refreshUI(); }
      else {
        let target = G.st.t;
        if (G.hoverT != null) target = G.hoverT;
        else if (G.dep > G.st.t) target = G.dep;
        G.tView += (target - G.tView) * Math.min(1, dt * 9);
        if (Math.abs(target - G.tView) < 0.05) G.tView = target;
      }
      if (G.autoEnd && G.time > G.autoEnd && G.scene === 'play') { G.autoEnd = null; endDay(); }
      if (G.guideOv && G.time > G.guideOv.until) { G.guideOv = null; refreshUI(); }
    }
    // 音：潮の強さ・時刻
    if (G.ctx && G.time - G.lastSea > 0.5) {
      G.lastSea = G.time;
      A.setSea(Math.abs(Sim.flowF(G.ctx, G.tView) / G.ctx.S));
      if (G.scene === 'play') A.setMood(G.day.id === 5 && G.tView >= 1080 ? 'festival' : G.tView >= 1110 ? 'night' : 'day');
    }
  }
  function draw(dt) {
    g.setTransform(G.px, 0, 0, G.px, 0, 0);
    g.fillStyle = '#0f3a52'; g.fillRect(0, 0, 1280, 720);
    if (!R.layers || !G.ctx) return;
    const play = G.scene === 'play' || G.scene === 'menu' || G.scene === 'confirm';
    const pv = play && !G.anim ? (G.preview || G.hoverPreview) : null;
    const v = {
      cam: G.cam, px: G.px, tDisp: G.tView, ctx: G.ctx, open: G.open,
      boat: G.st && (play || G.scene === 'result' || G.scene === 'intro' || G.scene === 'ending') ? G.boat : null,
      ghost: play ? ghostPos() : null, preview: pv, hover: G.hover, sel: G.sel,
      markers: play ? markers() : null, scrubT: null, fogAlpha: G.fogK, fogPrevAlpha: 1 - G.fogK,
      labelsOnly: G.scene === 'ending' ? END_LABELS : G.scene === 'title' ? NO_LABELS : null
    };
    if (pv && pv === G.hoverPreview) { g.save(); g.globalAlpha = 0.6; }
    R.draw(g, v, dt, G.time);
    if (pv && pv === G.hoverPreview) g.restore();
    g.setTransform(G.px, 0, 0, G.px, 0, 0);
    if (G.scene === 'ending' && G.ending) drawEnding();
    if (play) {
      drawOverlay(pv);
      TL.draw(g, {
        day: G.day, ctx: G.ctx, now: G.anim ? G.anim.t : G.st.t, tView: G.tView, dep: G.anim ? null : G.dep,
        arrive: G.preview && G.preview.ok ? G.preview.arrive : null, ok: !!(G.preview && G.preview.ok), late: !!(G.preview && G.preview.late),
        sched: G.anim ? null : G.sched, best: G.anim ? null : G.best, hoverT: G.drag ? null : G.hoverT,
        selName: G.sel ? W.nodes[G.sel].name : null, track: G.anim ? G.anim.st0.track : G.st.track,
        readies: G.day.requests.filter((r) => r.ready && G.disp.req[r.id] === 'wait').map((r) => ({ t: r.ready, item: r.item })),
        hoverInfo: G.anim || G.drag ? null : hoverInfo(),
        endLabel: G.day.id === 5 ? "월출" : "일몰", bands: bands(), anim: !!G.anim, px: G.px
      }, G.time);
    }
  }
  // 案内の札の置き場：その日の地図で、用のある島をいちばん隠さない所
  function guideSpot(day) {
    const cam = camFor(day.id);
    const used = new Set();
    for (const r of day.requests) { if (r.from) used.add(r.from); used.add(r.to); }
    const boxes = [];
    for (const k of day.nodes) {
      const n = W.nodes[k];
      const wgt = used.has(k) ? 3 : k === day.startNode ? 2 : 1;
      const isl = n.island ? W.islands[n.island] : null;
      if (isl) { const c = R.w2s(cam, isl.cx, isl.cy); boxes.push([c[0] - isl.rx * cam.z - 8, c[1] - isl.ry * cam.z - 8, isl.rx * cam.z * 2 + 16, isl.ry * cam.z * 2 + 16, wgt]); }
      const p = R.w2s(cam, n.x, n.y); boxes.push([p[0] - 16, p[1] - 16, 32, 32, wgt]);
      const lb = R.w2s(cam, n.label[0], n.label[1]); boxes.push([lb[0] - 40, lb[1] - 12, 80, 24, wgt]);
    }
    let best = null, bs = Infinity;
    for (const w of [440, 370, 310]) {
      const h = w >= 440 ? 92 : w >= 370 ? 104 : 118;
      for (const bottom of [false, true]) {
        const y = bottom ? 562 - h : 62;
        for (let x = 14; x + w <= 1006; x += 12) {
          let sc = (440 - w) * 4 + x * 0.5 + (bottom ? 30 : 0); // 同じなら、広く・左・上を選ぶ
          for (const b of boxes) {
            const ox = Math.max(0, Math.min(x + w, b[0] + b[2]) - Math.max(x, b[0]));
            const oy = Math.max(0, Math.min(y + h, b[1] + b[3]) - Math.max(y, b[1]));
            sc += ox * oy * b[4];
          }
          if (sc < bs) { bs = sc; best = { x: x, w: w, bottom: bottom }; }
        }
      }
    }
    return best;
  }

  // 潮の暦で、マウスを乗せた出航時刻の見込み
  let hoverInfoKey = null, hoverInfoVal = null;
  function hoverInfo() {
    if (!G.sel || G.hoverT == null || !G.sched) return null;
    const t = snapT(G.hoverT);
    if (t < G.st.t) return null;
    const e = G.sched.find((x) => x.dep === t);
    if (!e) return null;
    const key = G.day.id + '|' + G.sel + '|' + t + '|' + G.acts.length;
    if (key === hoverInfoKey) return hoverInfoVal;
    let why = '';
    if (e.arrive < 0) {
      const p = makePreview(G.sel, t);
      why = p && p.ok && p.late ? "해가 지기 전까지 도착할 수 없어요" : (REASON_SHORT[p && p.reason] || REASON_SHORT[e.reason] || "갈 수 없어요");
    }
    hoverInfoKey = key; hoverInfoVal = { dep: t, arrive: e.arrive, why: why };
    return hoverInfoVal;
  }
  function bands() {
    const d = G.day;
    const has = (k) => d.nodes.indexOf(k) >= 0;
    const focus = new Set([G.sel, G.hover, G.st.node]);
    if (G.preview) for (const l of G.preview.legs) { focus.add(l.from); focus.add(l.to); }
    const out = [];
    const uses = (k) => d.requests.some((r) => (r.from === k || r.to === k) && G.disp.req[r.id] !== 'done');
    if (has('shio') && (focus.has('shio') || uses('shio'))) out.push('shio');
    if (has('suzu') && (focus.has('suzu') || d.id === 3)) out.push('suzu');
    return out.join(',');
  }
  function tag(x, y, text, bg, fg) {
    g.font = '800 13px ' + SM.FONT_SANS;
    const w = g.measureText(text).width + 14, h = 22;
    x = U.clamp(x, 8 + w / 2, 1272 - w / 2);
    g.fillStyle = bg; R.roundRect(g, x - w / 2, y - h / 2, w, h, 5); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
  }
  function drawOverlay(pv) {
    // 案内の島
    if (G.focusNode && !G.anim && G.scene === 'play') {
      const p = nodeScreen(G.focusNode);
      for (const off of [0, 0.5]) {
        const k = (G.time * 1.1 + off) % 1;
        g.strokeStyle = 'rgba(255,214,110,' + (1 - k) * 0.95 + ')'; g.lineWidth = 4 - k * 2;
        g.beginPath(); g.arc(p[0], p[1], 12 + k * 34, 0, U.TAU); g.stroke();
      }
    }
    // 予測線の先：着く時刻・止まる理由
    if (pv && !G.anim) {
      if (pv.ok) {
        const n = W.nodes[pv.target];
        const p = R.w2s(G.cam, n.x, n.y);
        const txt = pv.late ? "해가 지기 전까지 도착할 수 없어요" : U.fmt(pv.arrive) + " 도착 (" + U.fmtDur(pv.arrive - pv.dep) + ")";
        // 島の名札と反対の側に出す（名札を隠さないように）
        const dx = n.label[0] - n.x, dy = n.label[1] - n.y;
        g.font = '800 13px ' + SM.FONT_SANS;
        const tw = g.measureText(txt).width + 14;
        let tx = p[0], ty = p[1] + 24;
        if (Math.abs(dy) >= Math.abs(dx) * 0.8) ty = p[1] + (dy > 0 ? -24 : 24);
        else tx = p[0] + (dx > 0 ? -(tw / 2 + 14) : tw / 2 + 14);
        tag(tx, ty, txt, pv.late ? 'rgba(90,84,78,0.92)' : 'rgba(43,63,107,0.94)', '#fff8ec');
      } else if (pv.stopScreen) {
        tag(pv.stopScreen[0], pv.stopScreen[1] + 24, REASON_SHORT[pv.reason] || "갈 수 없어요", 'rgba(200,69,47,0.95)', '#fff8ec');
      }
    }
    // 見ている時刻
    if (!G.anim && Math.abs(G.tView - G.st.t) > 3) {
      const t = G.hoverT != null ? G.hoverT : G.dep;
      g.font = '800 13px ' + SM.FONT_SANS;
      const txt = U.fmt(t) + " 물때를 표시 중";
      const w = g.measureText(txt).width + 24;
      const x = 640;
      const gs = G.guideSpotNow, gEl = UI.guideShown();
      const y = gEl && gs && !gs.bottom && gs.x < x + w / 2 && gs.x + gs.w > x - w / 2 ? 538 : 64;
      g.fillStyle = 'rgba(233,180,76,0.95)'; R.roundRect(g, x - w / 2, y, w, 24, 12); g.fill();
      g.fillStyle = '#2a2622'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + 13);
    }
  }

  // ───────── 確認用（自動テスト）─────────
  window.SMD = {
    G: G,
    intro: (id) => showIntro(id),
    play: (id) => { showIntro(id); beginPlay(); },
    select: select, setDep: (t) => setDep(t, true), go: go, wait: wait, undo: undo, endDay: endDay,
    finish: () => { while (G.anim) { G.anim.fast = true; stepAnim(0.05); } },
    best: bestDep,
    state: () => ({ scene: G.scene, day: G.day && G.day.id, t: G.st && G.st.t, node: G.st && G.st.node, req: G.st && Object.assign({}, G.st.req), sel: G.sel, dep: G.dep, ok: G.preview && G.preview.ok, arrive: G.preview && G.preview.arrive, anim: !!G.anim, tre: G.st && Object.keys(G.st.tre) }),
    save: () => JSON.parse(JSON.stringify(G.save)),
    title: showTitle, ending: () => startEnding(null),
    pt: (k) => nodeScreen(k),
    tl: (t) => { const L = TL.lay(); return [TL.t2x(t, G.day), (L.yS0 + L.yS1) / 2]; },
    buttons: () => [...document.querySelectorAll('#screen [data-act], #ui button')].filter((b) => b.offsetParent && !b.disabled).map((b) => { const r = b.getBoundingClientRect(); return { act: b.dataset.act || b.id, arg: b.dataset.arg || null, text: b.textContent.trim().slice(0, 30), x: r.left + r.width / 2, y: r.top + r.height / 2 }; }),
    busy: () => !!G.anim || G.camK < 1
  };

  // ───────── はじまり ─────────
  resize();
  showTitle();
  requestAnimationFrame(frame);
})(window);
