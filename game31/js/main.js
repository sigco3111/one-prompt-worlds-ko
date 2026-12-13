// まちかけら：描画・入力・演出・保存
(function () {
  'use strict';
  const D = window.MKDATA, SIM = window.MKSIM, ART = window.MKART, AU = window.MKAUDIO, UI = window.MKUI;
  const { TYPES, GOODS, CONST, CHAPTERS, HOUSE, MEISHO, REGIONS, GOOD_ORDER } = D;
  const W = CONST.W, H = CONST.H;
  const SAVE_KEY = 'mk31_save_v1', HINT_KEY = 'mk31_hints_v1';

  const cv = document.getElementById('view');
  const ctx = cv.getContext('2d');
  let VW = 0, VH = 0, DPR = 1;

  const G = {
    S: null, scene: 'title', speed: 1, paused: false, hold: null, pv: null, pvKey: '', hover: null, sel: null, mode: null,
    cam: { x: 20, y: 12, cs: 40 }, camT: null, t: 0, fx: [], floats: [], born: {}, bump: {}, blades: {},
    fog: [0, 1, 1, 1, 1], fogT: [0, 1, 1, 1, 1], lastPlace: null, modalOpen: false, hintsSeen: {}, newTier: false,
    demolishArm: null, ending: null, topo: 0, issues: {}, whale: null, nextWhale: 25, debugHold: false, lastLink: 0, drag: null,
  };
  window.MKG = G;
  try { G.hintsSeen = JSON.parse(localStorage.getItem(HINT_KEY) || '{}') || {}; } catch (e) { G.hintsSeen = {}; }
  G.saveHints = () => { try { localStorage.setItem(HINT_KEY, JSON.stringify(G.hintsSeen)); } catch (e) { /* 無視 */ } };

  // ---------- 画面の大きさ ----------
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    VW = window.innerWidth; VH = window.innerHeight;
    cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  }
  window.addEventListener('resize', () => { resize(); if (G.S && G.scene === 'play') fitCamera(true); });
  resize();

  function fitRect() {
    const left = VW >= 1100 ? 350 : 16;
    const right = 16;
    return { x: left, y: 20, w: VW - left - right, h: VH - 20 - 168 };
  }
  function unlockedBounds(S) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < W * H; i++) {
      if (!S.unlocked[S.reg[i]]) continue;
      const x = i % W, y = (i / W) | 0;
      if (S.ter[i] === '~' && S.reg[i] === 2 && y > 23) continue;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    return { x0, y0, x1: x1 + 1, y1: y1 + 1 };
  }
  function camFor(b) {
    const r = fitRect();
    const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const cs = Math.max(16, Math.min(64, Math.min(r.w / (bw + 0.5), r.h / (bh + 0.6))));
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    return { x: cx - (r.x + r.w / 2 - VW / 2) / cs, y: cy - (r.y + r.h / 2 - VH / 2) / cs, cs };
  }
  function fitCamera(instant) {
    const c = camFor(unlockedBounds(G.S));
    if (instant) { G.cam = c; G.camT = null; } else G.camT = c;
  }
  function focusCell(x, y, cs) {
    const r = fitRect();
    const c = cs || Math.max(G.cam.cs, 40);
    G.camT = { x: x + 0.5 - (r.x + r.w / 2 - VW / 2) / c, y: y + 0.5 - (r.y + r.h / 2 - VH / 2) / c, cs: c };
  }
  G.focusBuilding = function (id) {
    const b = G.S.bs[id];
    if (!b) return;
    focusCell(b.x, b.y);
    G.sel = id;
    G.flash = { id, t: G.t };
    UI.buildingInfo(b);
  };

  const sx = wx => (wx - G.cam.x) * G.cam.cs + VW / 2;
  const sy = wy => (wy - G.cam.y) * G.cam.cs + VH / 2;
  const wxOf = px => (px - VW / 2) / G.cam.cs + G.cam.x;
  const wyOf = py => (py - VH / 2) / G.cam.cs + G.cam.y;

  // ---------- ゲームの開始・保存 ----------
  function startGame(S) {
    G.S = S;
    G.scene = 'play';
    G.hold = null; G.pv = null; G.sel = null; G.mode = null; G.lastPlace = null; G.ending = null;
    G.fx = []; G.floats = []; G.born = {}; G.bump = {}; G.topo++;
    for (let r = 0; r < 5; r++) { G.fog[r] = S.unlocked[r] ? 0 : 1; G.fogT[r] = G.fog[r]; }
    G.paused = false;
    document.getElementById('title').classList.add('hidden');
    document.getElementById('ui').classList.remove('hidden');
    fitCamera(true);
    UI.renderCards();
    UI.update(true);
    if (S.stats.placed === 0) setTimeout(() => UI.hint('start', "아래 <b>「하늘고래 시장」</b>에서 조각을 하나 골라 보세요. 처음에는 <b>밀밭과 풍차</b> 조각이 좋아요."), 600);
  }
  G.newGame = function (seed) {
    AU.init();
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 無視 */ }
    startGame(SIM.create({ seed: seed || ((Math.random() * 1e9) | 0) }));
    G.save();
  };
  G.continueGame = function () {
    AU.init();
    const S = loadSave();
    if (S) startGame(S);
  };
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || o.v !== 1) return null;
      G.speed = o.speed || 1;
      return SIM.load(o.sim);
    } catch (e) { return null; }
  }
  G.save = function () {
    if (!G.S || G.scene !== 'play') return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, sim: SIM.save(G.S), speed: G.speed, at: Date.now() })); } catch (e) { /* 容量不足など */ }
  };
  G.toTitle = function () {
    G.save();
    G.scene = 'title';
    G.hold = null; G.mode = null;
    document.getElementById('ui').classList.add('hidden');
    showTitle();
  };
  function showTitle() {
    const has = !!localStorage.getItem(SAVE_KEY);
    document.getElementById('btn-continue').classList.toggle('hidden', !has);
    document.getElementById('title').classList.remove('hidden');
    // 背景：保存された街か、まっさらな谷
    G.S = (has && loadSave()) || SIM.create({ seed: 7 });
    for (let r = 0; r < 5; r++) { G.fog[r] = G.S.unlocked[r] ? 0 : 1; G.fogT[r] = G.fog[r]; }
    G.cam = camFor({ x0: 8, y0: 4, x1: 32, y1: 21 });
    G.cam.y -= 1.5;
  }
  window.addEventListener('beforeunload', () => G.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });

  G.setSpeed = function (s) {
    if (s === 0) { G.paused = !G.paused; return; }
    G.speed = s; G.paused = false;
  };

  // ---------- かけらを持つ・置く ----------
  G.pickOffer = function (k) {
    if (G.scene !== 'play' || G.ending) return;
    const S = G.S;
    if (G.hold && String(G.hold.k) === String(k)) { cancelHold(); return; }
    const o = k === 'bell' ? (S.bellOffer ? { tpl: 'X', rot: 0, price: 0 } : null)
      : k === 'relief' ? (SIM.reliefAvail(S) ? { tpl: SIM.RELIEF_TPL, rot: 0, price: 0 } : null)
        : S.offers[k];
    if (!o) return;
    if (o.price > S.coins) {
      UI.shakeCard(k); AU.SFX.error();
      UI.banner("동전이 부족해요", "동전 " + Math.ceil(o.price - S.coins) + "개 부족", "집에 짐이 도착하면 매일 아침 들어오는 집세가 늘어요.", 1600);
      return;
    }
    G.mode = null; G.demolishArm = null;
    // 選んだときの品そのもの（offer）と値段を覚えておき、市の品が入れ替わったら持つのをやめる
    G.hold = { k, tpl: o.tpl, rot: o.rot, price: o.price, offer: (k === 'bell' || k === 'relief') ? null : o };
    G.pvKey = '';
    AU.SFX.pick();
    cv.className = 'holding';
    UI.update(true);
    UI.keysHelp(true);
    UI.clearHint('start', true);
    if (S.stats.placed === 0) UI.hint('hold', "지도 위에서 조각을 움직이면 시설마다 <b>★(입지 점수)</b>가 달라져요. <b>R 키나 우클릭으로 돌리고</b> ★가 많은 곳을 좌클릭하세요. 밀밭은 <b>물 근처</b>나 <b>옆에 밭이 있는 곳</b>에 놓으면 ★가 늘어요.");
    if (o.tpl === 'X') UI.hint('bellhold', "종탑은 2×2 크기의 조각이에요. 채석장·제재소·직조장(또는 시장)에서 <b>짐이 닿는 범위</b>에 놓으세요.");
  };
  function cancelHold() {
    if (!G.hold) return;
    G.hold = null; G.pv = null;
    cv.className = '';
    AU.SFX.cancel();
    UI.keysHelp(false);
    UI.hideInfo();
    UI.update(true);
  }
  // 持っているかけらが、今も市に同じ品・同じ値段で並んでいるか
  function holdValid() {
    const S = G.S, h = G.hold;
    if (!h) return true;
    if (h.k === 'bell') return !!S.bellOffer;
    if (h.k === 'relief') return SIM.reliefAvail(S);
    const o = S.offers[h.k];
    return !!o && o === h.offer && o.tpl === h.tpl && o.price === h.price;
  }
  // 章が進んで市の品が入れ替わったときなどに、古いかけらを手放す（コインは使わない）
  function checkHold(quiet) {
    if (!G.hold || holdValid()) return true;
    const normal = G.hold.k !== 'bell' && G.hold.k !== 'relief';
    cancelHold();
    UI.renderCards();
    if (!quiet) {
      // 章が進んだときの大きな知らせと重ならないよう、市のカードのすぐ上に出す
      const text = normal ? "시장에 새 물건이 왔어요. 조각을 다시 고르세요." : "시장 물건이 바뀌었어요. 조각을 다시 고르세요.";
      const r = document.getElementById('cards').getBoundingClientRect();
      G.floats.push({ screen: true, x: r.left + r.width / 2, y: r.top - 14, text, color: '#2f6b6a', size: 15, t: 0, life: 3 });
    }
    return false;
  }
  function rotateHold(dir) {
    if (!G.hold || G.hold.tpl === 'X') return;
    G.hold.rot = (G.hold.rot + (dir || 1) + 4) % 4;
    AU.SFX.rotate();
    G.pvKey = '';
  }
  function updatePreview() {
    if (!G.hold || !G.hover) { G.pv = null; return; }
    const key = G.hold.tpl + '|' + G.hold.rot + '|' + G.hover.x + ',' + G.hover.y + '|' + G.topo;
    if (key === G.pvKey) return;
    G.pvKey = key;
    const cells = SIM.cellsAt(G.hold.tpl, G.hold.rot, G.hover.x, G.hover.y);
    G.pv = SIM.preview(G.S, cells);
    UI.previewInfo(G.pv);
  }
  function tryPlace() {
    const S = G.S;
    if (!checkHold()) return;
    updatePreview();
    if (!G.pv) return;
    if (!G.pv.ok) {
      AU.SFX.error();
      const c = G.pv.cells[0];
      floatText(c.x + 0.5, c.y, "여기에는 놓을 수 없어요.", '#c0503e', 15);
      return;
    }
    const k = G.hold.k;
    const offerCopy = (k === 'bell' || k === 'relief') ? null : Object.assign({}, S.offers[k]);
    const pv = G.pv;
    // プレビューしていた品と値段で置けるときだけ置く（違っていたら置かずに手放す）
    const r = SIM.place(S, k, G.hold.rot, G.hover.x, G.hover.y, { tpl: G.hold.tpl, price: G.hold.price });
    if (!r.ok) {
      if (r.why === 'changed' || r.why === 'nooffer') { G.hold.offer = null; checkHold(); }
      else AU.SFX.error();
      return;
    }
    G.topo++;
    const p = S.pieces[r.pid];
    // 演出
    let sum = 0, n = 0;
    p.bids.forEach((bid, i) => { G.born[bid] = G.t + i * 0.07; });
    pv.cells.forEach((c, i) => {
      for (let j = 0; j < 5; j++) G.fx.push({ k: 'dust', x: c.x + 0.5 + (Math.random() - 0.5) * 0.8, y: c.y + 0.9, vx: (Math.random() - 0.5) * 1.5, vy: -Math.random() * 0.6, life: 0.6 + Math.random() * 0.3, t: 0 });
      if (c.ev && c.ev.stars !== null) {
        sum += c.ev.stars; n++;
        const ty = TYPES[c.k];
        setTimeout(() => floatStars(c.x + 0.5, c.y - 0.2, c.ev.stars, Math.max(c.ev.stars, ty.kind === 'house' ? 3 : 1 + ty.conds.length)), 180 + i * 90);
      }
    });
    AU.SFX.place(n ? sum / n : 1);
    G.lastPlace = { pid: r.pid, offerIdx: k, offer: offerCopy, refill: r.refill, at: performance.now() };
    G.hold = null; G.pv = null;
    cv.className = '';
    UI.keysHelp(false);
    UI.hideInfo();
    UI.clearHint('hold', true);
    if (k === 'bell') UI.clearHint('bellhold', true);
    UI.renderCards();
    G.save();
    if (S.stats.placed === 1) setTimeout(() => UI.hint('placed', "놓은 시설은 바로 일을 시작해요. 배달꾼이 <b>걸어서 6칸 이내</b>에 있는 곳까지 짐을 옮겨요(사람이 걸을 수 있는 길로 계산하며 강은 다리로만 건널 수 있어요). 밀→<b>풍차</b>→밀가루→<b>빵집</b>→빵→<b>집</b>으로 이어 보세요."), 900);
  }
  G.undoLeft = function () { return G.lastPlace ? Math.max(1, Math.ceil((10000 - (performance.now() - G.lastPlace.at)) / 1000)) : 0; };
  G.canUndo = function () {
    const lp = G.lastPlace;
    return !!(lp && G.S && G.S.pieces[lp.pid] && performance.now() - lp.at < 10000 && !G.ending);
  };
  G.undo = function () {
    if (!G.canUndo()) return;
    SIM.undo(G.S, G.lastPlace);
    G.lastPlace = null;
    G.topo++;
    // 取り消しで並びが戻った枠のかけらを持っていたら、黙って手放す
    checkHold(true);
    AU.SFX.cancel();
    UI.renderCards();
    G.save();
  };
  G.reroll = function () {
    if (G.scene !== 'play') return;
    if (SIM.reroll(G.S)) { AU.SFX.pick(); if (G.hold && G.hold.k !== 'bell') cancelHold(); UI.renderCards(); G.save(); }
    else AU.SFX.error();
  };
  G.toggleDemolish = function () {
    if (G.scene !== 'play') return;
    if (G.hold) cancelHold();
    G.mode = G.mode === 'demolish' ? null : 'demolish';
    G.demolishArm = null;
    cv.className = G.mode === 'demolish' ? 'demolish' : '';
    AU.SFX.click();
    UI.update(true);
    if (G.mode) UI.banner("철거", "조각 전체를 철거하기", "철거할 조각을 두 번 클릭하세요. 동전은 돌려받지 못해요. Esc로 취소합니다.", 2200);
  };
  function demolishClick(x, y) {
    const S = G.S;
    const b = SIM.bAt(S, x, y);
    if (!b || !b.piece || TYPES[b.t].kind === 'bell') { AU.SFX.error(); return; }
    if (G.demolishArm !== b.piece) {
      G.demolishArm = b.piece;
      floatText(x + 0.5, y - 0.2, "한 번 더 클릭하면 철거", '#c0503e', 14);
      AU.SFX.click();
      return;
    }
    const p = S.pieces[b.piece];
    const cells = p.bids.map(id => S.bs[id]).filter(Boolean);
    if (SIM.demolish(S, b.piece)) {
      G.topo++;
      cells.forEach(c => { for (let j = 0; j < 6; j++) G.fx.push({ k: 'dust', x: c.x + 0.5 + (Math.random() - 0.5), y: c.y + 0.8, vx: (Math.random() - 0.5) * 2, vy: -Math.random(), life: 0.8, t: 0 }); });
      AU.SFX.demolish();
      G.demolishArm = null;
      if (G.lastPlace && G.lastPlace.pid === p.id) G.lastPlace = null;
      UI.renderCards();
      G.save();
    }
  }

  // ---------- 入力 ----------
  function cellAt(px, py) {
    const x = Math.floor(wxOf(px)), y = Math.floor(wyOf(py));
    return { x, y };
  }
  // 背の高い建物は、上のマスに屋根がはみ出す。屋根をクリックしても選べるように
  function buildingAtPx(px, py) {
    const S = G.S;
    const c = cellAt(px, py);
    let b = SIM.bAt(S, c.x, c.y);
    if (b) return b;
    const fy = wyOf(py) - c.y;
    if (fy > 0.4) { const b2 = SIM.bAt(S, c.x, c.y + 1); if (b2 && TYPES[b2.t].tall) return b2; }
    return null;
  }
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    if (G.scene !== 'play' || G.modalOpen) return;
    AU.init();
    cv.setPointerCapture(e.pointerId);
    if (e.button === 2) {
      if (G.hold) { rotateHold(1); return; }
      G.drag = { x: e.clientX, y: e.clientY, cx: G.cam.x, cy: G.cam.y, moved: true, button: 2 };
      return;
    }
    G.drag = { x: e.clientX, y: e.clientY, cx: G.cam.x, cy: G.cam.y, moved: false, button: e.button };
  });
  cv.addEventListener('pointermove', e => {
    G.mouse = { x: e.clientX, y: e.clientY };
    if (G.scene !== 'play') return;
    if (G.drag) {
      const dx = e.clientX - G.drag.x, dy = e.clientY - G.drag.y;
      if (!G.drag.moved && Math.hypot(dx, dy) > 6 && (!G.hold || G.drag.button !== 0)) G.drag.moved = true;
      if (G.drag.moved && (G.drag.button === 2 || !G.hold)) {
        G.cam.x = G.drag.cx - dx / G.cam.cs; G.cam.y = G.drag.cy - dy / G.cam.cs; G.camT = null;
      }
    }
    const c = cellAt(e.clientX, e.clientY);
    if (!G.hover || G.hover.x !== c.x || G.hover.y !== c.y) {
      G.hover = c;
      if (!G.hold) hoverInfo(e.clientX, e.clientY);
    }
  });
  cv.addEventListener('pointerup', e => {
    if (G.scene !== 'play' || G.modalOpen) { G.drag = null; return; }
    const d = G.drag;
    G.drag = null;
    if (!d || d.moved || e.button !== 0) return;
    const c = cellAt(e.clientX, e.clientY);
    G.hover = c;
    if (G.ending && !G.ending.done) return;
    if (G.hold) { tryPlace(); return; }
    if (G.mode === 'demolish') { const b = buildingAtPx(e.clientX, e.clientY); if (b) demolishClick(b.x, b.y); else AU.SFX.error(); return; }
    const b = buildingAtPx(e.clientX, e.clientY);
    if (b) { G.sel = b.id; AU.SFX.click(); UI.buildingInfo(b); }
    else { G.sel = null; if (!UI.terrainInfo(c.x, c.y)) UI.hideInfo(); }
  });
  cv.addEventListener('pointerleave', () => { G.hover = null; G.pv = null; G.pvKey = ''; });
  cv.addEventListener('wheel', e => {
    if (G.scene !== 'play' || G.modalOpen) return;
    e.preventDefault();
    const f = Math.exp(-e.deltaY * 0.0015);
    const ncs = Math.max(14, Math.min(88, G.cam.cs * f));
    const wx = wxOf(e.clientX), wy = wyOf(e.clientY);
    G.cam.cs = ncs;
    G.cam.x = wx - (e.clientX - VW / 2) / ncs;
    G.cam.y = wy - (e.clientY - VH / 2) / ncs;
    G.camT = null;
  }, { passive: false });

  function hoverInfo(px, py) {
    const S = G.S;
    const b = buildingAtPx(px, py);
    G.hoverB = b ? b.id : null;
    if (b) UI.buildingInfo(b);
    else if (G.sel && S.bs[G.sel]) UI.buildingInfo(S.bs[G.sel]);
    else { const c = cellAt(px, py); if (!UI.terrainInfo(c.x, c.y)) UI.hideInfo(); }
  }

  const keys = {};
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (G.scene !== 'play') return;
    if (G.modalOpen) { if (k === 'escape') UI.closeModal(); return; }
    keys[k] = true;
    if (k === 'r' || k === 'e') rotateHold(1);
    else if (k === 'q') rotateHold(-1);
    else if (k === 'escape') {
      if (G.hold) cancelHold();
      else if (G.mode) G.toggleDemolish();
      else if (G.sel) { G.sel = null; UI.hideInfo(); }
      else UI.menu();
    } else if (k === ' ') { e.preventDefault(); G.paused = !G.paused; }
    else if (k === '1' || k === '2' || k === '3') G.setSpeed(+k);
    else if (k === 'm') AU.toggleMute();
    else if (k === 'f') fitCamera(false);
    else if (k === 'z' && (e.ctrlKey || e.metaKey)) G.undo();
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  // ---------- 演出 ----------
  function floatText(x, y, text, color, size) { G.floats.push({ x, y, text, color: color || '#4a3b2a', size: size || 14, t: 0, life: 1.6 }); }
  function floatStars(x, y, n, max) { G.floats.push({ x, y, stars: n, max, t: 0, life: 1.4 }); }

  function processEvents() {
    const S = G.S;
    if (!S || !S.ev.length) return;
    for (const e of S.ev) {
      if (e.e === 'deliver') {
        AU.SFX.deliver(GOOD_ORDER.indexOf(e.g));
        G.fx.push({ k: 'pop', x: e.x + 0.5, y: e.y + 0.3, g: e.g, t: 0, life: 0.7 });
        if (e.first) {
          G.fx.push({ k: 'arc', x: e.fx + 0.5, y: e.fy + 0.5, x2: e.x + 0.5, y2: e.y + 0.5, g: e.g, t: 0, life: 1.4 });
          if (G.t - G.lastLink > 0.6) { AU.SFX.link(); G.lastLink = G.t; }
        }
      } else if (e.e === 'grow') {
        AU.SFX.grow(e.lv);
        G.bump[e.id] = G.t;
        for (let j = 0; j < 14; j++) G.fx.push({ k: 'conf', x: e.x + 0.5, y: e.y + 0.2, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2, c: ['#f28aa6', '#f2c14e', '#7cc6a4', '#5b8fd0'][j % 4], t: 0, life: 1.1 });
        floatText(e.x + 0.5, e.y - 0.5, HOUSE.names[e.lv] + " 단계로 발전!", '#2f6b6a', 15);
        if (!G.hintsSeen.grow) UI.hint('grow', "먹을 것이 도착해 집이 커졌어요! 주민이 늘고 <b>매일 아침 받는 집세</b>도 늘어요. 집의 ★(조용함·녹지나 물·옆집)가 많을수록 더 커져요.");
      } else if (e.e === 'dawn') {
        dawnCoins(e.rent);
        G.save();
      } else if (e.e === 'chapter') {
        onChapter(e);
      } else if (e.e === 'meisho') {
        AU.SFX.meisho();
        const m = MEISHO[e.m];
        UI.banner("명소 발견", m.name, m.text + "(★+1, 동전 +" + CONST.MEISHO_REWARD + "개)", 3600);
        for (let j = 0; j < 18; j++) G.fx.push({ k: 'spark', x: e.x + 0.5 + (Math.random() - 0.5) * 2, y: e.y + 0.5 + (Math.random() - 0.5) * 2, t: -j * 0.04, life: 0.9 });
      }
    }
    S.ev.length = 0;
  }
  function dawnCoins(rent) {
    const S = G.S;
    if (rent <= 0) return;
    AU.SFX.coin(rent);
    const el = document.getElementById('coins').getBoundingClientRect();
    const houses = Object.values(S.bs).filter(b => b.lv);
    const n = Math.min(24, houses.length);
    for (let k = 0; k < n; k++) {
      const b = houses[(k * 7919) % houses.length];
      G.fx.push({ k: 'coin', x: b.x + 0.5, y: b.y + 0.2, tx: el.left + 10, ty: el.top + 10, t: -k * 0.03, life: 0.9 });
    }
    G.floats.push({ screen: true, x: el.left + 20, y: el.top + 34, text: '+' + rent, color: '#b98a22', size: 15, t: 0, life: 1.6 });
  }
  function onChapter(e) {
    const S = G.S;
    const ch = CHAPTERS[e.ch];
    AU.SFX.chapter();
    const goal = document.getElementById('goal');
    goal.classList.remove('pulse'); void goal.offsetWidth; goal.classList.add('pulse');
    if (ch.goal.type === 'bell') { startEnding(); return; }
    UI.banner("제" + (e.ch + 1) + "장 달성!" + (ch.reward ? "(동전 +" + ch.reward + "개)" : ''), ch.title, ch.done, 4200);
    if (e.unlock.length) {
      G.newTier = true;
      e.unlock.forEach(r => { G.fogT[r] = 0; });
      setTimeout(() => { fitCamera(false); AU.SFX.whale(); G.whale = { t: 0, y: 0.22, dir: 1, big: true }; }, 1200);
      setTimeout(() => UI.hint('unlock', "안개가 걷히고 새 땅이 열렸어요! 시장에 새 조각(<b>신규</b>)이 나와요. 새 땅에는 <b>명소</b>도 있어요."), 4600);
    }
    if (CHAPTERS[S.ch] && CHAPTERS[S.ch].goal.type === 'bell') setTimeout(() => UI.hint('bell', "시장에 <b>선물 「종탑」</b>이 도착했어요. 종탑을 놓고 돌과 판자, 천을 운반하세요."), 5200);
    UI.renderCards();
    G.save();
  }

  function startEnding() {
    const S = G.S;
    const b = S.bs[S.bellId];
    G.ending = { t: 0, done: false, rings: 0 };
    const hk = UI.hintKey(); if (hk) UI.clearHint(hk, false);
    if (G.hold) cancelHold();
    G.mode = null;
    if (b) focusCell(b.x + 0.5, b.y + 0.5, Math.max(44, G.cam.cs));
    G.speed = 1;
  }
  function updateEnding(dt) {
    const E = G.ending;
    if (!E || E.done) return;
    E.t += dt;
    const S = G.S;
    const b = S.bs[S.bellId];
    const ringAt = [0.8, 2.6, 4.4];
    while (E.rings < ringAt.length && E.t >= ringAt[E.rings]) {
      E.rings++;
      AU.SFX.bell();
      if (b) for (let j = 0; j < 3; j++) G.fx.push({ k: 'ring', x: b.x + 1, y: b.y - 0.3, t: -j * 0.15, life: 2.2 });
    }
    if (E.t > 1.6 && !E.whale) { E.whale = true; AU.SFX.whale(); G.whale = { t: 0, y: 0.2, dir: -1, big: true, many: true }; }
    if (E.t > 2.2 && Math.random() < dt * 4) {
      const fx = G.cam.x + (Math.random() - 0.5) * 16, fy = G.cam.y - 3 - Math.random() * 4;
      const col = ['#f2c14e', '#f28aa6', '#7cc6a4', '#8fb8f0', '#ffffff'][(Math.random() * 5) | 0];
      for (let j = 0; j < 22; j++) { const a = j / 22 * 6.28; G.fx.push({ k: 'fw', x: fx, y: fy, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, c: col, t: 0, life: 1.3 }); }
    }
    if (E.t > 7 && !E.done) {
      E.done = true;
      let stars = 0, n = 0;
      for (const id in S.bs) { const bb = S.bs[id]; const k = TYPES[bb.t].kind; if (k === 'prod' || k === 'proc') { stars += bb.stars; n++; } }
      G.save();
      UI.ending({ days: S.day, pop: S.pop, pieces: S.stats.placed, star: n ? (stars / n).toFixed(2) : '-', meisho: Object.keys(S.found).length },
        () => { G.ending = null; UI.update(true); G.save(); },
        () => { G.ending = null; G.toTitle(); });
    }
  }

  function updateFx(dt) {
    for (const f of G.fx) {
      f.t += dt;
      if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'conf' || f.k === 'fw') f.vy += (f.k === 'fw' ? 2 : 5) * dt; if (f.k === 'dust') { f.vx *= 0.92; f.vy *= 0.92; } }
    }
    G.fx = G.fx.filter(f => f.t < f.life);
    for (const f of G.floats) f.t += dt;
    G.floats = G.floats.filter(f => f.t < f.life);
    // 霧
    for (let r = 0; r < 5; r++) {
      if (G.fog[r] > G.fogT[r]) G.fog[r] = Math.max(G.fogT[r], G.fog[r] - dt * 0.4);
    }
    // くじら
    if (G.whale) { G.whale.t += dt; if (G.whale.t > (G.whale.big ? 9 : 16)) G.whale = null; }
    else if (G.scene !== 'title' || true) { G.nextWhale -= dt; if (G.nextWhale <= 0) { G.nextWhale = 70 + Math.random() * 50; G.whale = { t: 0, y: 0.12 + Math.random() * 0.1, dir: Math.random() < 0.5 ? 1 : -1 }; } }
  }

  function updateCamera(dt) {
    if (G.camT) {
      const k = Math.min(1, dt * 4);
      G.cam.x += (G.camT.x - G.cam.x) * k;
      G.cam.y += (G.camT.y - G.cam.y) * k;
      G.cam.cs += (G.camT.cs - G.cam.cs) * k;
      if (Math.abs(G.camT.x - G.cam.x) < 0.01 && Math.abs(G.camT.cs - G.cam.cs) < 0.05) G.camT = null;
    }
    if (G.scene === 'play' && !G.modalOpen) {
      const sp = 14 * dt / Math.max(0.6, G.cam.cs / 40);
      if (keys.w || keys.arrowup) { G.cam.y -= sp; G.camT = null; }
      if (keys.s || keys.arrowdown) { G.cam.y += sp; G.camT = null; }
      if (keys.a || keys.arrowleft) { G.cam.x -= sp; G.camT = null; }
      if (keys.d || keys.arrowright) { G.cam.x += sp; G.camT = null; }
    }
    if (G.scene === 'title') { G.cam.x += Math.sin(G.t * 0.05) * dt * 0.15; }
    G.cam.x = Math.max(-4, Math.min(W + 4, G.cam.x));
    G.cam.y = Math.max(-4, Math.min(H + 4, G.cam.y));
  }

  // ---------- 描画 ----------
  const glow = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,220,130,0.9)'); g.addColorStop(0.4, 'rgba(255,190,90,0.35)'); g.addColorStop(1, 'rgba(255,170,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  })();

  function nightness(S) {
    const p = S.dayT / CONST.DAY;
    if (p < 0.06) return 0.8 * (1 - p / 0.06);
    if (p < 0.7) return 0;
    if (p < 0.8) return (p - 0.7) / 0.1 * 0.8;
    return 0.8;
  }
  function duskness(S) {
    const p = S.dayT / CONST.DAY;
    if (p > 0.6 && p < 0.8) return Math.sin((p - 0.6) / 0.2 * Math.PI);
    return 0;
  }

  function bellProg(b) {
    let cur = 0, max = 0;
    for (const k in D.BELL_NEED) { max += D.BELL_NEED[k]; cur += Math.min(D.BELL_NEED[k], b.got[k]); }
    return cur / max;
  }

  function draw() {
    const S = G.S;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#cfe0de';
    ctx.fillRect(0, 0, VW, VH);
    if (!S) return;
    const cs = G.cam.cs, t = G.t;
    const x0 = Math.max(0, Math.floor(wxOf(0)) - 1), x1 = Math.min(W - 1, Math.ceil(wxOf(VW)) + 1);
    const y0 = Math.max(0, Math.floor(wyOf(0)) - 1), y1 = Math.min(H - 1, Math.ceil(wyOf(VH)) + 2);
    // 地面
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      ART.terrainCell(ctx, S, i, sx(x), sy(y), cs, t);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ART.bankEdges(ctx, S, y * W + x, sx(x), sy(y), cs);
    // 平たい施設
    const rows = [];
    for (let y = 0; y < H + 2; y++) rows.push([]);
    for (const id in S.bs) {
      const b = S.bs[id];
      const ty = TYPES[b.t];
      if (b.x < x0 - 2 || b.x > x1 + 2 || b.y < y0 - 2 || b.y > y1 + 2) continue;
      if (b.t === 'field') ART.fieldGround(ctx, b, sx(b.x), sy(b.y) + dropOff(b), cs);
      else if (b.t === 'pasture') ART.pastureGround(ctx, b, sx(b.x), sy(b.y) + dropOff(b), cs);
      if (b.t === 'bridge' || b.t === 'pond' || b.t === 'garden') { drawB(b, sx(b.x), sy(b.y)); continue; }
      const row = b.cells ? b.y + 1 : b.y;
      rows[row].push(b);
    }
    // 届く範囲（選んだ施設）
    const focusId = G.hold ? null : (G.hoverB || G.sel);
    if (focusId && S.bs[focusId] && SIM.isDeliverer(S.bs[focusId].t) && S._c.dist[focusId]) {
      const dist = S._c.dist[focusId], R = SIM.rangeOf(S.bs[focusId].t);
      ctx.fillStyle = 'rgba(255,255,230,0.22)';
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = dist[y * W + x]; if (d >= 0 && d <= R) ctx.fillRect(sx(x), sy(y), cs + 0.5, cs + 0.5); }
    }
    // 置こうとしているかけら：まわり8マスと足もと
    const pv = G.hold ? G.pv : null;
    if (pv) {
      const inPiece = new Set(pv.cells.map(c => c.x + ',' + c.y));
      const ring = new Set();
      pv.cells.forEach(c => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = (c.x + dx) + ',' + (c.y + dy); if (!inPiece.has(k)) ring.add(k); } });
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ring.forEach(k => { const [x, y] = k.split(',').map(Number); ctx.fillRect(sx(x), sy(y), cs, cs); });
      pv.cells.forEach(c => {
        ctx.fillStyle = pv.ok ? 'rgba(120,220,160,0.35)' : 'rgba(230,90,80,0.4)';
        ctx.fillRect(sx(c.x), sy(c.y), cs, cs);
        ctx.strokeStyle = pv.ok ? 'rgba(40,140,100,0.9)' : 'rgba(190,60,50,0.9)';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx(c.x) + 1, sy(c.y) + 1, cs - 2, cs - 2);
      });
    }
    // 取り壊しの対象
    if (G.mode === 'demolish' && G.hover) {
      const b = SIM.bAt(S, G.hover.x, G.hover.y);
      if (b && b.piece && S.pieces[b.piece] && b.t !== 'bell') {
        ctx.fillStyle = G.demolishArm === b.piece ? 'rgba(220,60,50,0.5)' : 'rgba(220,60,50,0.28)';
        S.pieces[b.piece].bids.forEach(id => { const bb = S.bs[id]; if (bb) ctx.fillRect(sx(bb.x), sy(bb.y), cs, cs); });
      }
    }
    // 人を行ごとに
    const wrows = [];
    for (let y = 0; y < H + 2; y++) wrows.push([]);
    for (const w of S.walkers) {
      const p = SIM.walkerPos(S, w);
      const r = Math.max(0, Math.min(H - 1, Math.round(p.y)));
      wrows[r].push({ w, p });
    }
    const ghostRows = {};
    if (pv) pv.cells.forEach((c, i) => { if (c.k === 'bell') { if (i === 3) (ghostRows[c.y] = ghostRows[c.y] || []).push({ c, bell: true, x: c.x - 1, y: c.y - 1 }); } else (ghostRows[c.y] = ghostRows[c.y] || []).push({ c }); });
    const lit = nightness(S) > 0.3;
    // 立体物を奥から順に
    for (let y = Math.max(0, y0 - 1); y <= Math.min(H - 1, y1 + 1); y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!S.occ[i]) ART.objectCell(ctx, S, i, sx(x), sy(y), cs, t);
      }
      for (const b of rows[y]) drawB(b, sx(b.x), sy(b.y), lit);
      for (const { w, p } of wrows[y]) {
        const off = ((w.id * 37) % 7 - 3) * 0.04;
        ART.walker(ctx, sx(p.x + 0.5 + off), sy(p.y + 0.72 + off * 0.5), cs, w.g, t, (w.id % 13) / 13, p.dx);
      }
      if (ghostRows[y]) for (const gg of ghostRows[y]) drawGhost(gg, pv.ok);
    }
    // 吹き出し・★
    drawBadges(x0, x1, y0, y1);
    // 荷のつながりの線
    if (pv) {
      for (const l of pv.links) drawLink(l.from.x + 0.5, l.from.y + 0.45, l.to.x + 0.5, l.to.y + 0.45, l.good ? GOODS[l.good].color : '#2f9e9a', l.dir === 'in' ? 0.85 : 1, l.d);
      drawPreviewStars(pv);
    } else if (focusId && S.bs[focusId]) {
      const b = S.bs[focusId];
      for (const l of SIM.links(S, b.id)) { const tb = S.bs[l.to]; if (tb) drawLink(b.x + 0.5, b.y + 0.45, tb.x + 0.5 + (tb.cells ? 0.5 : 0), tb.y + 0.45 + (tb.cells ? 0.5 : 0), TYPES[b.t].out ? GOODS[TYPES[b.t].out].color : '#2f9e9a', 1, l.d); }
      for (const s of SIM.suppliers(S, b.id)) { const d = S.bs[s.from]; if (d) drawLink(d.x + 0.5, d.y + 0.45, b.x + 0.5, b.y + 0.45, TYPES[d.t].out ? GOODS[TYPES[d.t].out].color : '#2f9e9a', 0.7, s.d); }
      // 選んだ施設の枠
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
      const bw = b.cells ? 2 : 1;
      ctx.strokeRect(sx(b.x) + 1, sy(b.y) + 1, cs * bw - 2, cs * bw - 2);
    }
    if (G.flash && S.bs[G.flash.id] && G.t - G.flash.t < 1.5) {
      const b = S.bs[G.flash.id];
      ctx.strokeStyle = 'rgba(255,240,120,' + (1 - (G.t - G.flash.t) / 1.5) + ')'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(sx(b.x + 0.5), sy(b.y + 0.5), cs * (0.6 + (G.t - G.flash.t) * 0.5), 0, 6.28); ctx.stroke();
    }
    drawFx();
    drawFog(x0, x1, y0, y1);
    // 夜
    const n = nightness(S), du = duskness(S);
    if (n > 0.01 || du > 0.01) {
      ctx.globalCompositeOperation = 'multiply';
      const r = 255 - n * 105, g = 255 - n * 88 - du * 30, bl = 255 - n * 38 - du * 70;
      ctx.fillStyle = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (bl | 0) + ')';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalCompositeOperation = 'source-over';
      if (n > 0.2) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, (n - 0.2) * 1.6) * 0.55;
        for (const id in S.bs) {
          const b = S.bs[id];
          if (!(b.lv || b.t === 'bakery' || b.t === 'market' || b.t === 'plaza' || b.t === 'bell' || b.t === 'weaver')) continue;
          if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1 + 1) continue;
          const s = cs * (b.lv >= 3 ? 1.5 : 1.1);
          ctx.drawImage(glow, sx(b.x + 0.5) - s / 2, sy(b.y + 0.55) - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    drawFloats();
    drawWhale();
  }

  function dropOff(b) {
    const bt = G.born[b.id];
    if (bt === undefined) return 0;
    const e = (G.t - bt) / 0.38;
    if (e < 0) return -G.cam.cs * 3;
    if (e >= 1) { delete G.born[b.id]; return 0; }
    // 落ちて弾む
    const eb = 1 - Math.pow(1 - e, 3);
    return -(1 - eb) * G.cam.cs * 1.6 + Math.sin(e * Math.PI) * G.cam.cs * 0.05;
  }
  function drawB(b, x, y, lit) {
    const cs = G.cam.cs;
    const S = G.S;
    const dy = dropOff(b);
    if (dy < -cs * 2.5) return;
    let sc = 1;
    const bt = G.bump[b.id];
    if (bt !== undefined) { const e = G.t - bt; if (e < 0.6) sc = 1 + Math.sin(e / 0.6 * Math.PI) * 0.22 * (1 - e / 0.6); else delete G.bump[b.id]; }
    const working = b.status === 'work';
    if (b.t === 'mill' || b.t === 'sawmill') G.blades[b.id] = (G.blades[b.id] || 0) + (working ? 0.05 : 0.004) * (CONST.SPEED[b.stars] || 1) * (G.paused ? 0 : G.speed);
    const o = { lit, blade: G.blades[b.id] || 0, smoke: lit || (G.t + b.id) % 9 < 3, bellProg: b.t === 'bell' ? bellProg(b) : 0, ring: G.ending && !G.ending.done };
    if (sc !== 1) {
      const cx = x + cs / 2, by = y + cs * 0.86;
      ctx.save(); ctx.translate(cx, by + dy); ctx.scale(sc, sc); ctx.translate(-cx, -by);
      ART.building(ctx, S, b, x, y, cs, G.t, o);
      ctx.restore();
    } else if (dy) {
      ctx.save(); ctx.translate(0, dy); ART.building(ctx, S, b, x, y, cs, G.t, o); ctx.restore();
    } else ART.building(ctx, S, b, x, y, cs, G.t, o);
  }
  function drawGhost(gg, ok) {
    const cs = G.cam.cs;
    const c = gg.c;
    ctx.globalAlpha = ok ? 0.85 : 0.5;
    if (gg.bell) {
      ART.building(ctx, G.S, { id: 0, t: 'bell', x: gg.x, y: gg.y, cells: [1], got: { stone: 0, plank: 0, cloth: 0 }, done: true }, sx(gg.x), sy(gg.y), cs, G.t, {});
    } else {
      const fake = { id: -1, t: c.k, x: c.x, y: c.y, lv: 1, status: 'idle', prog: 0.95, met: c.ev ? c.ev.met : [] };
      if (c.k === 'field') ART.fieldGround(ctx, fake, sx(c.x), sy(c.y), cs);
      if (c.k === 'pasture') ART.pastureGround(ctx, fake, sx(c.x), sy(c.y), cs);
      ART.building(ctx, G.S, fake, sx(c.x), sy(c.y), cs, G.t, {});
    }
    ctx.globalAlpha = 1;
  }

  // ★の札
  function starPill(x, y, n, max, scale, faded) {
    const cs = G.cam.cs;
    const r = Math.max(3.5, Math.min(cs * 0.13, cs * 0.95 / (max * 2.1 + 0.8)) * Math.min(1, scale || 1));
    const w = max * r * 2.1 + r * 0.8, h = r * 2.5;
    ctx.globalAlpha = faded ? 0.75 : 1;
    ctx.fillStyle = n === 0 ? 'rgba(190,70,60,0.92)' : 'rgba(255,252,242,0.94)';
    ART.rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    if (n === 0) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold ' + (r * 1.8 | 0) + 'px Malgun Gothic, Noto Sans KR, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(max === 3 ? '☆0' : "멈춤", x, y + 1);
    } else {
      for (let k = 0; k < max; k++) {
        const filled = k < n;
        ART.star(ctx, x - w / 2 + r * 1.45 + k * r * 2.1, y, r, filled ? (k === 3 ? '#e0742c' : '#f0b429') : '#e6dccb', null);
      }
    }
    ctx.globalAlpha = 1;
  }
  function drawPreviewStars(pv) {
    const cs = G.cam.cs;
    pv.cells.forEach(c => {
      if (!c.ev || c.ev.stars === null) return;
      const ty = TYPES[c.k];
      const max = Math.max(c.ev.stars, ty.kind === 'house' ? 3 : 1 + ty.conds.length);
      const yy = sy(c.y) - (ty.tall ? cs * 0.25 : -cs * 0.05);
      starPill(sx(c.x + 0.5), yy, c.ev.stars, max, 1.15);
    });
    pv.affected.forEach(a => {
      const x = sx(a.x + 0.5), y = sy(a.y) - cs * 0.15;
      const up = a.after > a.before;
      const txt = '★' + a.before + '→' + a.after;
      ctx.font = 'bold ' + Math.max(10, cs * 0.24 | 0) + 'px Malgun Gothic, Noto Sans KR, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(txt).width + 10;
      ctx.fillStyle = up ? 'rgba(60,150,90,0.92)' : 'rgba(200,70,60,0.92)';
      ART.rr(ctx, x - w / 2, y - cs * 0.16, w, cs * 0.32, cs * 0.12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y + 1);
    });
  }

  function drawBadges(x0, x1, y0, y1) {
    const S = G.S;
    const cs = G.cam.cs;
    if (cs < 18) return;
    const showStars = !!G.hold || G.showStars;
    for (const id in S.bs) {
      const b = S.bs[id];
      if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) continue;
      const ty = TYPES[b.t];
      const iss = G.issues[id];
      const top = sy(b.y) - (ty.tall ? cs * 0.35 : 0) - cs * 0.05;
      if (showStars && ty.conds) {
        const st = ty.kind === 'house' ? b.comfort : b.stars;
        starPill(sx(b.x + 0.5), top + (ty.tall ? cs * 0.1 : cs * 0.05), st, Math.max(st, ty.kind === 'house' ? 3 : 1 + ty.conds.length), 0.8, true);
        continue;
      }
      if (iss && G.scene === 'play') {
        // 急ぎでない「ほしい」は小さく薄く、揺らさない
        const light = iss.pri >= 3;
        const bx = sx(b.x + 0.5) + cs * 0.22, byy = top - cs * 0.05 + (light ? 0 : Math.sin(G.t * 3 + b.id) * cs * 0.03);
        const r = cs * (light ? 0.15 : 0.2);
        ctx.globalAlpha = light ? 0.72 : 1;
        ctx.fillStyle = iss.pri <= 1 ? 'rgba(255,240,235,0.96)' : 'rgba(255,252,242,0.85)';
        ctx.beginPath(); ctx.arc(bx, byy, r, 0, 6.28); ctx.fill();
        ctx.strokeStyle = iss.pri <= 1 ? '#d65a4a' : '#c9b48e'; ctx.lineWidth = Math.max(1, cs * 0.04); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - r * 0.3, byy + r * 0.9); ctx.lineTo(bx - r * 0.6, byy + r * 1.5); ctx.lineTo(bx + r * 0.1, byy + r * 0.95); ctx.fillStyle = iss.pri <= 1 ? 'rgba(255,240,235,0.96)' : 'rgba(255,252,242,0.85)'; ctx.fill();
        if (iss.good && GOODS[iss.good]) ART.goodIcon(ctx, iss.good, bx, byy, r * 0.62);
        else { ctx.fillStyle = '#d65a4a'; ctx.font = 'bold ' + (r * 1.4 | 0) + 'px Malgun Gothic, Noto Sans KR, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', bx, byy + 1); }
        if (iss.cond) { ctx.strokeStyle = '#d65a4a'; ctx.lineWidth = Math.max(1.5, cs * 0.05); ctx.beginPath(); ctx.moveTo(bx - r * 0.6, byy - r * 0.6); ctx.lineTo(bx + r * 0.6, byy + r * 0.6); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawLink(ax, ay, bx, by, col, alpha, d) {
    const cs = G.cam.cs;
    const x0 = sx(ax), y0 = sy(ay), x1 = sx(bx), y1 = sy(by);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const bend = Math.min(cs * 1.2, len * 0.22);
    const cx = mx + nx * bend, cy = my + ny * bend - cs * 0.3;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(60,45,30,0.45)'; ctx.lineWidth = Math.max(2, cs * 0.1);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, cs * 0.06);
    ctx.setLineDash([cs * 0.18, cs * 0.12]);
    ctx.lineDashOffset = -G.t * cs * 0.8;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    // 矢印
    const tx = x1 - cx, ty = y1 - cy, tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, s = Math.max(5, cs * 0.16);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * s - uy * s * 0.6, y1 - uy * s + ux * s * 0.6); ctx.lineTo(x1 - ux * s + uy * s * 0.6, y1 - uy * s - ux * s * 0.6); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawFx() {
    const cs = G.cam.cs;
    for (const f of G.fx) {
      if (f.t < 0) continue;
      const a = 1 - f.t / f.life;
      if (f.k === 'dust') {
        ctx.fillStyle = 'rgba(235,225,200,' + (a * 0.7) + ')';
        ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), cs * (0.08 + f.t * 0.2), 0, 6.28); ctx.fill();
      } else if (f.k === 'pop') {
        const yy = sy(f.y) - f.t * cs * 0.5;
        ctx.globalAlpha = a;
        ART.goodIcon(ctx, f.g, sx(f.x), yy, cs * 0.13);
        ctx.globalAlpha = 1;
      } else if (f.k === 'arc') {
        const x0 = sx(f.x), y0 = sy(f.y), x1 = sx(f.x2), y1 = sy(f.y2);
        const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - cs * 1.2;
        ctx.strokeStyle = 'rgba(255,240,150,' + a + ')'; ctx.lineWidth = Math.max(2, cs * 0.12);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
        const p = Math.min(1, f.t / 0.5);
        const qx = (1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * cx + p * p * x1, qy = (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * cy + p * p * y1;
        ART.sparkle(ctx, qx, qy, cs * 0.25, G.t);
      } else if (f.k === 'conf' || f.k === 'fw') {
        ctx.fillStyle = f.c; ctx.globalAlpha = a;
        ctx.fillRect(sx(f.x) - 2, sy(f.y) - 2, f.k === 'fw' ? 3 : 4, f.k === 'fw' ? 3 : 6);
        ctx.globalAlpha = 1;
      } else if (f.k === 'spark') {
        ctx.globalAlpha = a; ART.sparkle(ctx, sx(f.x), sy(f.y) - f.t * cs * 0.4, cs * 0.18, G.t); ctx.globalAlpha = 1;
      } else if (f.k === 'coin') {
        const p = Math.min(1, f.t / f.life);
        const e = p * p;
        const x = sx(f.x) + (f.tx - sx(f.x)) * e, y = sy(f.y) + (f.ty - sy(f.y)) * e - Math.sin(p * Math.PI) * 60;
        ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.28); ctx.fill();
        ctx.strokeStyle = '#b98a22'; ctx.lineWidth = 1.5; ctx.stroke();
      } else if (f.k === 'ring') {
        ctx.strokeStyle = 'rgba(255,235,150,' + a + ')'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), cs * (0.3 + f.t * 3), 0, 6.28); ctx.stroke();
      }
    }
  }
  function drawFloats() {
    const cs = G.cam.cs;
    for (const f of G.floats) {
      const a = Math.min(1, 2.5 * (1 - f.t / f.life));
      const x = f.screen ? f.x : sx(f.x), y = (f.screen ? f.y : sy(f.y)) - f.t * 26;
      ctx.globalAlpha = a;
      if (f.stars !== undefined) { starPill(x, y, f.stars, f.max, 1.25); ctx.globalAlpha = 1; continue; }
      ctx.font = 'bold ' + f.size + 'px ' + getComputedStyle(document.body).fontFamily;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,252,240,0.95)';
      ctx.strokeText(f.text, x, y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, x, y);
      ctx.globalAlpha = 1;
    }
  }

  // 霧
  let regionCenters = null;
  function drawFog(x0, x1, y0, y1) {
    const S = G.S;
    const cs = G.cam.cs;
    if (!regionCenters) {
      regionCenters = [];
      for (let r = 0; r < 5; r++) {
        let sxm = 0, sym = 0, n = 0;
        for (let i = 0; i < W * H; i++) if (S.reg[i] === r && S.ter[i] !== '~') { sxm += i % W; sym += (i / W) | 0; n++; }
        regionCenters.push(n ? { x: sxm / n + 0.5, y: sym / n + 0.5 } : null);
      }
      regionCenters[2] = { x: 10, y: 20.6 };
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      const r = S.reg[i];
      const a = G.fog[r];
      if (a <= 0.01) continue;
      ctx.fillStyle = 'rgba(246,247,243,' + (0.66 * a) + ')';
      ctx.fillRect(sx(x), sy(y), cs + 0.6, cs + 0.6);
      const h = ART.hash(i, 77);
      if (h < 0.07) {
        const dx = Math.sin(G.t * 0.15 + h * 90) * cs * 0.4;
        const lift = (1 - a) * cs * 3;
        ctx.fillStyle = 'rgba(255,255,255,' + (0.28 * a) + ')';
        ctx.beginPath(); ctx.ellipse(sx(x + 0.5) + dx, sy(y + 0.5) - lift, cs * (1.4 + h * 8), cs * (0.7 + h * 4), 0, 0, 6.28); ctx.fill();
      }
    }
    // 地名
    if (G.scene !== 'play') return;
    for (let r = 1; r < 5; r++) {
      if (G.fog[r] < 0.5 || !regionCenters[r]) continue;
      const c = regionCenters[r];
      let x = sx(c.x), y = sy(c.y);
      if (x < -100 || x > VW + 100 || y < -50 || y > VH + 50) continue;
      const chIdx = UI.UNLOCK_AT[r] - 1;
      const t1 = "안개 너머: " + REGIONS[r].name;
      const t2 = "「" + CHAPTERS[chIdx].title + "」 달성 시 열림";
      ctx.font = 'bold 15px ' + getComputedStyle(document.body).fontFamily;
      const w = Math.max(ctx.measureText(t1).width, 180) + 28;
      // パネルに隠れないよう内側へ寄せる。寄せた先がその土地でなければ元の位置のまま
      const fr = fitRect();
      const cx2 = Math.max(fr.x + w / 2 + 4, Math.min(fr.x + fr.w - w / 2 - 4, x));
      const cy2 = Math.max(fr.y + 60, Math.min(fr.y + fr.h - 30, y));
      const cc = cellAt(cx2, cy2);
      if (cc.x >= 0 && cc.y >= 0 && cc.x < W && cc.y < H && G.S.reg[cc.y * W + cc.x] === r) { x = cx2; y = cy2; }
      else if (x - w / 2 < fr.x || x + w / 2 > fr.x + fr.w) continue; // パネルや画面の端で切れるなら出さない
      ctx.globalAlpha = G.fog[r];
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ART.rr(ctx, x - w / 2, y - 22, w, 46, 14); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#6a7a78'; ctx.fillText(t1, x, y - 7);
      ctx.font = '12px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillStyle = '#8a8a80'; ctx.fillText(t2, x, y + 12);
      ctx.globalAlpha = 1;
    }
  }

  function drawWhale() {
    const wh = G.whale;
    if (!wh) return;
    const dur = wh.big ? 9 : 16;
    const p = wh.t / dur;
    const x = wh.dir > 0 ? -200 + (VW + 400) * p : VW + 200 - (VW + 400) * p;
    const y = VH * wh.y + Math.sin(wh.t * 0.8) * 10;
    const s = wh.big ? 90 : 55;
    ctx.save();
    if (wh.dir < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    UI.drawWhale(ctx, x, y + VH * 0.35, s, wh.t, true);
    ctx.globalAlpha = 0.95;
    UI.drawWhale(ctx, x, y, s, wh.t, false);
    if (wh.many) {
      UI.drawWhale(ctx, x - 190, y + 50, s * 0.6, wh.t + 1, false);
      UI.drawWhale(ctx, x - 320, y - 20, s * 0.45, wh.t + 2, false);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // 空くじらのおすそわけ（家がなく、コインも尽きたとき）が出たり消えたりしたら、市を描き直す
  function checkRelief() {
    const S = G.S;
    if (!S || G.scene !== 'play') return;
    const ra = SIM.reliefAvail(S);
    if (ra !== !!G.reliefShown) UI.renderCards();
    if (ra && !G.reliefHinted && !G.ending) {
      G.reliefHinted = true;
      UI.hint('relief', "집도 동전도 없는 골짜기에 하늘고래가 <b>집 조각</b>을 나눠 줬어요(시장 맨 왼쪽·무료). 집을 놓으면 <b>매일 아침 집세</b>가 들어와요.");
    }
  }

  // ---------- ループ ----------
  let last = performance.now(), uiT = 0, issueT = 0;
  function frame(now) {
    const dtR = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    try {
      tick(dtR);
      draw();
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(frame);
  }
  function tick(dtR) {
    G.t += dtR;
    const S = G.S;
    if (G.scene === 'play' && S && !G.paused && !G.modalOpen && !G.debugHold) {
      let simDt = dtR * (G.ending && !G.ending.done ? 0.3 : G.speed);
      while (simDt > 1e-6) { const d = Math.min(0.05, simDt); SIM.step(S, d); simDt -= d; }
    }
    if (G.scene === 'play') {
      processEvents();
      checkHold();
      updateEnding(dtR);
      if (G.hold) updatePreview();
      uiT -= dtR;
      if (uiT <= 0) { uiT = 0.2; checkRelief(); UI.update(); if (G.sel && !G.hold && !G.hoverB && S.bs[G.sel]) UI.buildingInfo(S.bs[G.sel]); else if (G.hoverB && S.bs[G.hoverB] && !G.hold) UI.buildingInfo(S.bs[G.hoverB]); }
      issueT -= dtR;
      if (issueT <= 0) {
        issueT = 1;
        G.issues = {};
        const arr = UI.computeAlerts();
        arr.filter(a => a.pri < 4).forEach(a => a.list.forEach(id => { if (!G.issues[id]) G.issues[id] = { pri: a.pri, good: a.good, cond: a.text.indexOf("일을 멈춰") >= 0 }; }));
        if (arr.some(a => a.pri <= 1) && S.stats.placed >= 3) UI.hint('alerts', "왼쪽의 <b>「마을 상황」</b>에 문제가 뜨면 클릭해서 그곳으로 이동하세요. 부족한 짐을 만드는 조각을 <b>배달 범위 안</b>에 놓으세요.");
      }
      AU.setNight(nightness(S) > 0.4);
    } else if (S) {
      S.ev.length = 0;
    }
    updateCamera(dtR);
    // かけらを持ったままカメラが動いたら（土地が開いたときの自動の移動、キーでの移動など）、
    // プレビューをマウスの下のマスに合わせ直す（置かれるのはクリックしたマスなので、表示とずらさない）
    if (G.hold && G.hover && G.mouse) {
      const c = cellAt(G.mouse.x, G.mouse.y);
      if (c.x !== G.hover.x || c.y !== G.hover.y) G.hover = c;
    }
    updateFx(dtR);
  }

  // ---------- タイトル ----------
  document.getElementById('btn-new').addEventListener('click', () => {
    AU.init(); AU.SFX.click();
    if (localStorage.getItem(SAVE_KEY)) UI.confirmNew(() => G.newGame());
    else G.newGame();
  });
  document.getElementById('btn-continue').addEventListener('click', () => { AU.init(); AU.SFX.click(); G.continueGame(); });
  document.getElementById('btn-howto').addEventListener('click', () => { AU.init(); AU.SFX.click(); UI.howto(); });

  UI.init(G);
  showTitle();
  requestAnimationFrame(frame);

  // ---------- 検証用の窓口 ----------
  window.MK31 = {
    G, SIM, D,
    hold(v) { G.debugHold = v !== false; },
    step(n, dt) { for (let k = 0; k < (n || 1); k++) { SIM.step(G.S, dt || 0.05); } processEvents(); checkHold(); },
    run(sec) { const n = Math.round(sec / 0.05); for (let k = 0; k < n; k++) SIM.step(G.S, 0.05); processEvents(); checkHold(); },
    cellScreen(x, y) { return { x: sx(x + 0.5), y: sy(y + 0.5) }; },
    cardScreen(k) { const el = document.querySelector('.card[data-k="' + k + '"]'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    btnScreen(id) { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    focus(x, y, cs) { G.cam = { x: x + 0.5, y: y + 0.5, cs: cs || G.cam.cs }; const r = fitRect(); G.cam.x -= (r.x + r.w / 2 - VW / 2) / G.cam.cs; G.cam.y -= (r.y + r.h / 2 - VH / 2) / G.cam.cs; G.camT = null; },
    fit() { fitCamera(true); },
    state() { const S = G.S; return { scene: G.scene, coins: S.coins, pop: S.pop, day: S.day, ch: S.ch, placed: S.stats.placed, offers: S.offers.map(o => o && o.tpl + ':' + o.price), bellOffer: !!S.bellOffer, ended: S.ended, hold: G.hold, ending: !!G.ending, unlocked: S.unlocked.slice() }; },
    newGame(seed) { G.newGame(seed); },
    setStars(v) { G.showStars = v; },
  };
})();
