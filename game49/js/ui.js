// ふみあと崖町 ― 画面の操作（道具・選択・パネル・知らせ・窓）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World, Sim = FM.Sim, Story = FM.Story, Rn = FM.Render, A = FM.Art, A2 = FM.Art2;
  const CS = D.CS, W = D.W, H = D.H;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CN = (c) => D.COMS[c] ? D.COMS[c].name : '';
  const AGE = { child: "아이", adult: "어른", elder: "어르신" };
  // 「見出し：本文」の見出しが重なるときは、本文から外す
  const body = (e) => (e.title && e.text.indexOf(e.title + ": ") === 0) ? e.text.slice(e.title.length + 1) : e.text;

  const CATS = [
    { id: 'road', name: "길", items: ['stairs', 'ladder', 'plat', 'lift', 'dig'] },
    { id: 'home', name: "집", items: ['house'] },
    { id: 'work', name: "일터", items: ['forge', 'kiln', 'market', 'smoke', 'rack', 'loom', 'dye', 'wax', 'mill', 'bakery'] },
    { id: 'rest', name: "쉼터", items: ['altar', 'tavern', 'bench', 'lamp', 'flower', 'swing'] },
    { id: 'market', name: "야시장", items: ['stall'] },
  ];
  const LOCK_HINT = {
    dig: "불지기가 누군가를 만나면 새 방법을 떠올릴지도 모릅니다.",
    fish_fire: "어부와 불지기가 만나면 새 방법을 떠올릴지도 모릅니다.",
    fire_vine: "불지기와 직조공이 만나면 새 방법을 떠올릴지도 모릅니다.",
    fish_vine: "어부와 직조공이 만나면 새 방법을 떠올릴지도 모릅니다.",
    tavern: "다른 일족끼리 두 번 만나면 새 방법을 떠올릴지도 모릅니다.",
    bee: "골짜기 건너 사는 사람들을 만나면 새 방법을 떠올릴지도 모릅니다.",
    mill: "풍차가 돌기 시작하면 새 방법을 떠올릴지도 모릅니다.",
    stall: "야시장 불빛 하나가 켜지면 새 방법을 떠올릴지도 모릅니다.",
  };
  const SPEEDS = [0, 1, 2.5, 5];
  const isRoad = (k) => !!D.R[k];

  const UI = {
    M: null, tool: null, cat: 'road', mode: null, sel: null, selStruct: null, selMarker: null,
    hover: null, hoverStruct: null, hoverMarker: null, gaze: null, follow: false, trailView: false,
    drag: null, press: null, mouse: { x: 0, y: 0, in: false }, moving: null, ghost: null, glide: null,
    lastFeed: 0, banners: [], bannerT: 0, keys: {}, seenUnlock: {}, panelT: 0, hudT: 0, zoneName: '', zoneT: 0,
    lanPinned: null, gazeCount: 0, pendingThumb: [], glowTrails: 0, toastT: 0,
  };
  const S = () => UI.M.S;

  // ---------------- 初期化 ----------------
  function init(M) {
    UI.M = M;
    const cv = $('cv');
    cv.addEventListener('pointerdown', onDown);
    G.addEventListener('pointermove', onMove);
    G.addEventListener('pointerup', onUp);
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerleave', () => { UI.mouse.in = false; $('tip').classList.add('hidden'); });
    cv.addEventListener('pointerenter', () => { UI.mouse.in = true; });
    G.addEventListener('keydown', onKey);
    G.addEventListener('keyup', (e) => { UI.keys[e.key.toLowerCase()] = false; });
    G.addEventListener('blur', () => { UI.keys = {}; });
    document.querySelectorAll('#speed button').forEach(b => b.addEventListener('click', () => { setSpeed(+b.dataset.sp); FM.Audio.sfx('click'); }));
    $('btnTrail').addEventListener('click', () => toggleTrail());
    $('btnBook').addEventListener('click', () => openBook());
    $('btnPeople').addEventListener('click', () => openPeople());
    $('btnHelp').addEventListener('click', () => openHelp());
    $('btnSet').addEventListener('click', () => openSettings(false));
    $('opMove').addEventListener('click', () => setMode(UI.mode === 'move' ? null : 'move'));
    $('opDel').addEventListener('click', () => setMode(UI.mode === 'del' ? null : 'del'));
    $('opUndo').addEventListener('click', () => doUndo());
    $('modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal') closeModal(); });
    document.querySelector('#modal .mclose').addEventListener('click', () => closeModal());
    $('panel').addEventListener('click', onPanelClick);
    $('hint').querySelector('.hok').addEventListener('click', () => dismissHint());
    $('banner').querySelector('.bgo').addEventListener('click', () => { const b = UI.curBanner; if (b && b.cell >= 0) glideToCell(b.cell); hideBanner(); });
    $('mini').addEventListener('pointerdown', (e) => {
      const r = $('mini').getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      UI.glide = { x: fx * W * CS, y: fy * H * CS };
      UI.follow = false;
      e.stopPropagation();
    });
    $('lanterns').addEventListener('click', (e) => {
      const el = e.target.closest('.lan');
      if (!el) return;
      UI.lanPinned = UI.lanPinned === el.dataset.com ? null : el.dataset.com;
      renderLanTip();
      FM.Audio.sfx('click');
    });
    buildCats();
  }

  // ---------------- 道具箱 ----------------
  function buildCats() {
    const c = $('cats');
    c.innerHTML = '';
    for (const cat of CATS) {
      const b = document.createElement('button');
      b.textContent = cat.name; b.dataset.cat = cat.id;
      b.addEventListener('click', () => { UI.cat = cat.id; refreshTools(true); FM.Audio.sfx('click'); });
      c.appendChild(b);
    }
  }
  const iconCache = {};
  function toolIcon(k) {
    if (iconCache[k]) return iconCache[k];
    const [c, g] = A.mk(96, 72);
    if (D.B[k]) {
      const art = A2.building({ type: k, com: k === 'house' ? 'fish' : null, id: -3 });
      const w = art.back.width, h = art.back.height;
      const s = Math.min(1.4, 92 / w, 70 / h);
      g.imageSmoothingEnabled = s < 1;
      const dx = (96 - w * s) / 2, dy = 72 - h * s;
      g.drawImage(art.back, dx, dy, w * s, h * s); g.drawImage(art.front, dx, dy, w * s, h * s);
    } else {
      const wood = '#b0804e', dark = '#5e4026', rope = '#d8b070';
      if (k === 'stairs') { for (let i = 0; i < 6; i++) { A.R(g, 14 + i * 12, 56 - i * 9, 14, 4, wood); A.R(g, 14 + i * 12, 60 - i * 9, 14, 3, dark); } A.line(g, 14, 66, 86, 12, dark, 3); }
      else if (k === 'ladder') { A.R(g, 34, 6, 5, 62, wood); A.R(g, 58, 6, 5, 62, wood); for (let y = 12; y < 66; y += 10) A.R(g, 39, y, 19, 4, dark); }
      else if (k === 'plat') { A.R(g, 6, 40, 84, 7, wood); for (let x = 6; x < 90; x += 10) A.R(g, x, 47, 2, 3, dark); A.R(g, 10, 24, 4, 16, dark); A.R(g, 82, 24, 4, 16, dark); for (let x = 12; x < 84; x++) A.P(g, x, 26 + Math.round(Math.sin((x - 12) / 72 * Math.PI) * 6), rope); }
      else if (k === 'lift') { A.R(g, 20, 6, 56, 6, wood); A.R(g, 24, 12, 5, 56, dark); A.R(g, 68, 12, 5, 56, dark); A.circ(g, 48, 16, 7, '#8a8f98'); A.R(g, 44, 16, 2, 30, rope); A.R(g, 51, 16, 2, 30, rope); A.R(g, 36, 46, 26, 14, wood); A.R(g, 36, 46, 26, 3, '#d8a870'); }
      else if (k === 'dig') { A.R(g, 8, 30, 80, 40, '#8a7160'); A.R(g, 30, 44, 40, 26, '#3b302b'); A.line(g, 24, 10, 64, 42, '#7d5432', 4); A.line(g, 50, 6, 78, 26, '#9aa0a8', 4); }
    }
    iconCache[k] = c;
    return c;
  }
  function unlockKey(k) { return (D.B[k] && D.B[k].unlock) || (D.R[k] && D.R[k].unlock) || null; }
  function refreshTools(force) {
    const st = S();
    if (!st) return;
    const cat = CATS.find(c => c.id === UI.cat);
    document.querySelectorAll('#cats button').forEach(b => {
      b.classList.toggle('on', b.dataset.cat === UI.cat);
      const ct = CATS.find(c => c.id === b.dataset.cat);
      const fresh = ct.items.some(k => st.unlocked[k] && UI.seenUnlock[k] === false);
      b.textContent = ct.name + (fresh ? ' ●' : '');
    });
    const box = $('tools');
    const key = UI.cat + '|' + cat.items.map(k => (st.unlocked[k] ? 1 : 0) + (k === UI.tool ? 'x' : '') + (cost(k) > st.res ? 'p' : '') + (UI.seenUnlock[k] === false ? 'n' : '')).join('');
    if (!force && box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = '';
    for (const k of cat.items) {
      const b = document.createElement('button');
      b.className = 'tool';
      const un = !!st.unlocked[k];
      if (!un) b.classList.add('lock');
      if (un && cost(k) > st.res) b.classList.add('poor');
      if (k === UI.tool) b.classList.add('on');
      const def = D.B[k] || D.R[k];
      b.appendChild(toolIcon(k));
      const nm = document.createElement('div'); nm.textContent = un ? def.name : "???"; b.appendChild(nm);
      const cs = document.createElement('div'); cs.className = 'cost'; cs.textContent = un ? costLabel(k) : ''; b.appendChild(cs);
      if (!un) { const q = document.createElement('div'); q.className = 'q'; q.textContent = "?"; b.appendChild(q); }
      if (un && UI.seenUnlock[k] === false) { const n = document.createElement('div'); n.className = 'new'; n.textContent = 'NEW'; b.appendChild(n); }
      b.addEventListener('click', () => { if (!un) { toast(LOCK_HINT[unlockKey(k)] || "아직 생각하지 못함"); FM.Audio.sfx('fail'); return; } UI.seenUnlock[k] = true; selectTool(UI.tool === k ? null : k); FM.Audio.sfx('click'); });
      b.addEventListener('pointerenter', () => showToolTip(b, k, un));
      b.addEventListener('pointerleave', () => $('tip').classList.add('hidden'));
      box.appendChild(b);
    }
  }
  function cost(k) { return D.B[k] ? D.B[k].cost : (D.R[k].base || 0) + D.R[k].cost * 3; }
  function costLabel(k) { if (D.B[k]) return "자재 " + D.B[k].cost; const r = D.R[k]; return r.base ? "자재 " + r.base + '+' + r.cost + "/칸" : "자재 " + r.cost + "/칸"; }
  function showToolTip(b, k, un) {
    const def = D.B[k] || D.R[k];
    const tip = $('tip');
    let h;
    if (!un) h = "<b>아직 떠올리지 못한 건설 방법</b><br>" + esc(LOCK_HINT[unlockKey(k)] || '');
    else {
      h = '<b>' + esc(def.name) + "</b> <span class=\"sm\">" + esc(costLabel(k)) + '</span><br>' + esc(def.desc || '');
      if (D.B[k] && D.B[k].com) h += "<br><span class=\"sm\">담당: " + esc(CN(D.B[k].com)) + '</span>';
      if (isRoad(k)) h += '<br><span class="sm">' + (D.R[k].elder ? "어르신도 지날 수 있음" : "어르신은 이용할 수 없음") + '</span>';
    }
    tip.innerHTML = h;
    tip.classList.remove('hidden');
    const r = b.getBoundingClientRect();
    tip.style.left = Math.max(6, Math.min(G.innerWidth - 340, r.left - 100)) + 'px';
    tip.style.top = (r.top - tip.offsetHeight - 10) + 'px';
  }
  function selectTool(k) {
    UI.tool = k; UI.mode = null; UI.moving = null; UI.drag = null;
    if (k) { UI.selStruct = null; UI.selMarker = null; if (!UI.gaze) closePanel(); }
    refreshTools(true); refreshOps();
    $('cv').style.cursor = k ? 'crosshair' : 'default';
  }
  function setMode(m) {
    UI.mode = m; UI.tool = null; UI.moving = null; UI.drag = null;
    refreshTools(true); refreshOps();
    $('cv').style.cursor = m === 'del' ? 'not-allowed' : m === 'move' ? 'move' : 'default';
    if (m) toast(m === 'del' ? "철거: 건물이나 길을 클릭합니다. 자재를 모두 돌려받습니다." : "이동: 옮길 건물을 클릭합니다.");
    FM.Audio.sfx('click');
  }
  function refreshOps() {
    $('opMove').classList.toggle('on', UI.mode === 'move');
    $('opDel').classList.toggle('on', UI.mode === 'del');
    $('opUndo').disabled = !S() || !S().undo.length;
  }

  // ---------------- 入力 ----------------
  function mouseCell(e) {
    const [wx, wy] = Rn.screenToWorld(e.clientX, e.clientY);
    return { wx, wy, cx: Math.floor(wx / CS), cy: Math.floor(wy / CS) };
  }
  const cine = () => document.body.classList.contains('cine');
  function onDown(e) {
    if (!S() || UI.M.state !== 'play' || cine()) return;
    FM.Audio.start();
    const m = mouseCell(e);
    UI.press = { x: e.clientX, y: e.clientY, btn: e.button, m, moved: false, camX: Rn.R.cam.x, camY: Rn.R.cam.y };
    if (e.button === 0 && UI.tool && isRoad(UI.tool)) {
      UI.drag = { kind: UI.tool, x0: m.cx, y0: m.cy, x1: m.cx, y1: m.cy };
    }
    $('cv').setPointerCapture && $('cv').setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    UI.mouse.x = e.clientX; UI.mouse.y = e.clientY;
    if (!S() || UI.M.state !== 'play') return;
    const p = UI.press;
    if (p) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) p.moved = true;
      const panBtn = p.btn === 1 || p.btn === 2 || (p.btn === 0 && !UI.drag && p.moved && !(UI.moving));
      if (panBtn && p.moved) {
        const R = Rn.R;
        R.cam.x = p.camX - dx * R.dpr / R.zd; R.cam.y = p.camY - dy * R.dpr / R.zd;
        Rn.clampCam(); UI.glide = null; UI.follow = false; p.panned = true; if (UI.gaze) UI.gaze.free = true;
      }
    }
    const m = mouseCell(e);
    UI.mouse.cell = [m.cx, m.cy]; UI.mouse.w = [m.wx, m.wy];
    if (UI.drag) { UI.drag.x1 = m.cx; UI.drag.y1 = m.cy; }
    updateHover(m);
  }
  function onUp(e) {
    const p = UI.press;
    UI.press = null;
    if (!p || !S() || UI.M.state !== 'play') return;
    const m = mouseCell(e);
    if (UI.drag && p.btn === 0) {
      const d = UI.drag; UI.drag = null;
      if (d.x0 === m.cx && d.y0 === m.cy && !p.moved) { toast(d.kind === 'plat' ? "가로로 드래그해 놓습니다." : d.kind === 'dig' ? "드래그로 팔 범위를 그립니다." : d.kind === 'stairs' ? "대각선으로 드래그해 놓습니다." : "세로로 드래그해 놓습니다."); return; }
      tryBuild({ kind: d.kind, x0: d.x0, y0: d.y0, x1: m.cx, y1: m.cy });
      return;
    }
    if (p.panned) return;
    if (p.btn === 2) { // 右クリック：取り消し
      if (UI.tool || UI.mode || UI.moving) { selectTool(null); setModeQuiet(null); }
      else if (UI.gaze) endGaze();
      else closePanel();
      return;
    }
    if (p.btn !== 0) return;
    click(m, e);
  }
  function setModeQuiet(m) { UI.mode = m; UI.moving = null; refreshOps(); $('cv').style.cursor = 'default'; }
  function onWheel(e) {
    e.preventDefault();
    if (!S() || UI.M.state !== 'play' || cine()) return;
    const lv = Rn.zoomLevels();
    let i = lv.indexOf(Rn.R.zd);
    if (i < 0) i = 1;
    i = U.clamp(i + (e.deltaY < 0 ? 1 : -1), 0, lv.length - 1);
    if (lv[i] !== Rn.R.zd) { Rn.setZoom(lv[i], e.clientX, e.clientY); UI.glide = null; }
  }
  function onKey(e) {
    const k = e.key.toLowerCase();
    if (UI.M.state === 'title' || UI.M.state === 'intro') { FM.Audio.start(); return; }
    if (UI.M.state !== 'play') return;
    if (!$('modal').classList.contains('hidden')) { if (k === 'escape') closeModal(); return; }
    if (cine()) return;
    UI.keys[k] = true;
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); doUndo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (k) {
      case ' ': e.preventDefault(); setSpeed(S().speed > 0 ? 0 : (UI.lastSpeed || 1)); break;
      case '1': setSpeed(1); break;
      case '2': setSpeed(2); break;
      case '3': setSpeed(3); break;
      case 'escape':
        if (UI.moving) { UI.moving = null; toast("이동을 취소했습니다."); }
        else if (UI.tool || UI.mode) { selectTool(null); setModeQuiet(null); }
        else if (UI.gaze) endGaze();
        else if (UI.lanPinned) { UI.lanPinned = null; renderLanTip(); }
        else closePanel();
        break;
      case 't': toggleTrail(); break;
      case 'b': openBook(); break;
      case 'p': openPeople(); break;
      case 'h': openHelp(); break;
      case 'm': FM.Audio.setMute(!FM.Audio.A.muted); toast(FM.Audio.A.muted ? "소리를 껐습니다 (M)." : "소리를 켰습니다 (M)."); break;
      case 'x': setMode(UI.mode === 'del' ? null : 'del'); break;
      case 'v': setMode(UI.mode === 'move' ? null : 'move'); break;
      case 'z': doUndo(); break;
      case 'f': if (UI.sel) { UI.follow = !UI.follow; toast(UI.follow ? "따라갑니다 (F)." : "따라가기를 그만뒀습니다."); } break;
      case 'g': if (UI.sel) { if (UI.gaze) endGaze(); else startGaze(Sim.agentById(S(), UI.sel)); } break;
      case '+': case ';': case '=': zoomStep(1); break;
      case '-': zoomStep(-1); break;
    }
  }
  function zoomStep(d) {
    const lv = Rn.zoomLevels();
    let i = lv.indexOf(Rn.R.zd); if (i < 0) i = 1;
    i = U.clamp(i + d, 0, lv.length - 1);
    Rn.setZoom(lv[i]);
  }
  function setSpeed(i) {
    const st = S();
    if (!st) return;
    if (i > 0) UI.lastSpeed = i;
    st.speed = SPEEDS[i];
    st.speedIdx = i;
    document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', +b.dataset.sp === i));
  }

  function updateHover(m) {
    const st = S();
    UI.hover = null; UI.hoverStruct = null; UI.hoverMarker = null;
    if (!UI.mouse.in) return;
    if (UI.tool) return;
    if (UI.mode === 'del' || UI.mode === 'move') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (s && (UI.mode === 'del' || s.kind === 'building')) UI.hoverStruct = s.id;
      return;
    }
    const a = Rn.pickAgent(st, m.wx, m.wy);
    if (a) { UI.hover = a.id; return; }
    const mk = Rn.pickMarker(st, m.wx, m.wy);
    if (mk) { UI.hoverMarker = mk.id; return; }
    const s = Rn.pickStruct(st, m.wx, m.wy);
    if (s) UI.hoverStruct = s.id;
  }

  function click(m, e) {
    const st = S();
    // 移動の途中：置く
    if (UI.moving) {
      const g = UI.ghost;
      if (g && g.chk && g.chk.ok) {
        const r = Sim.moveBuilding(st, UI.moving.id, g.x, g.y);
        if (r.ok) { FM.Audio.sfx('build'); toast(D.B[UI.moving.type].name + " 이동을 마쳤습니다."); UI.moving = null; setModeQuiet(null); refreshOps(); }
        else { FM.Audio.sfx('fail'); toast(r.reason); }
      } else { FM.Audio.sfx('fail'); toast(g && g.chk ? g.chk.reason : "그곳에는 놓을 수 없습니다."); }
      return;
    }
    if (UI.tool && !isRoad(UI.tool)) {
      const g = UI.ghost;
      if (!g) return;
      tryBuild({ kind: 'building', type: UI.tool, x: g.x, y: g.y });
      return;
    }
    if (UI.mode === 'del') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (!s) return;
      const r = Sim.demolish(st, s.id);
      if (r.ok) { FM.Audio.sfx('demolish'); toast(Story.structName(s) + " 철거했습니다 (자재 +" + r.refund + ")."); if (UI.selStruct === s.id) closePanel(); }
      else { FM.Audio.sfx('fail'); toast(r.reason); }
      refreshOps();
      return;
    }
    if (UI.mode === 'move') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (!s || s.kind !== 'building') { toast("건물만 옮길 수 있습니다. 길은 철거하고 다시 놓을 수 있습니다."); return; }
      if (s.nature) { FM.Audio.sfx('fail'); toast("오래전부터 있던 집은 옮길 수 없습니다."); return; }
      UI.moving = { id: s.id, type: s.type };
      toast(D.B[s.type].name + " 들어 올렸습니다. 놓을 곳을 클릭하세요 (Esc로 취소).");
      return;
    }
    // ふつうのクリック：住民 → 札 → 建物
    const a = Rn.pickAgent(st, m.wx, m.wy);
    if (a) { selectAgent(a); return; }
    const mk = Rn.pickMarker(st, m.wx, m.wy);
    if (mk) { selectMarker(mk); return; }
    const s = Rn.pickStruct(st, m.wx, m.wy);
    if (s) { selectStruct(s); return; }
    if (UI.gaze) endGaze();
    closePanel();
  }

  // ---------------- 建てる ----------------
  function snapBuilding(type, cx, cy) {
    const st = S();
    const def = D.B[type];
    const x = cx - (def.w >> 1);
    const base = cy - def.h + 1;
    let first = null;
    for (const dy of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const chk = Wd.checkBuilding(st.w, type, x, base + dy);
      if (!first && dy === 0) first = { x, y: base, chk };
      if (chk.ok) return { x, y: base + dy, chk };
    }
    return first;
  }
  function computeGhost() {
    const st = S();
    UI.ghost = null;
    if (!UI.mouse.cell || !UI.mouse.in) { if (!UI.drag) return; }
    const [cx, cy] = UI.mouse.cell || [0, 0];
    if (UI.moving) {
      const s = st.w.structs.get(UI.moving.id);
      if (!s) { UI.moving = null; return; }
      // 自分自身を一度外して確かめる
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) st.w.bOcc[y * W + x] = -1;
      const g = snapBuilding(s.type, cx, cy);
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) st.w.bOcc[y * W + x] = s.id;
      UI.ghost = Object.assign({ kind: 'building', type: s.type, com: s.com, style: s.style, moveId: s.id }, g);
      return;
    }
    if (!UI.tool) return;
    if (isRoad(UI.tool)) {
      if (UI.drag) {
        const d = UI.drag;
        const chk = Wd.checkConnector(st.w, d.kind, d.x0, d.y0, d.x1, d.y1);
        UI.ghost = { kind: d.kind, chk, afford: chk.cost <= st.res };
      }
      return;
    }
    const g = snapBuilding(UI.tool, cx, cy);
    if (!g) return;
    UI.ghost = Object.assign({ kind: 'building', type: UI.tool }, g, { afford: D.B[UI.tool].cost <= st.res });
    if (UI.tool === 'rack' || UI.tool === 'wax' || UI.tool === 'house') {
      const def = D.B[UI.tool];
      UI.ghost.warmHere = st.w.plumes.some(p => p.cells.some(([x, y]) => x >= g.x && x < g.x + def.w && y >= g.y && y < g.y + def.h));
    }
  }
  function tryBuild(spec) {
    const st = S();
    const r = Sim.build(st, spec);
    if (!r.ok) { FM.Audio.sfx('fail'); toast(r.reason); return false; }
    refreshOps();
    const s = st.w.structs.get(r.id);
    if (s && s.kind !== 'building') routeNote(st, s);
    if (s && s.kind === 'building' && s.type === 'house' && s.com) toast("집을 지었습니다." + CN(s.com) + " 일족 사람이 살지도 모릅니다.");
    return true;
  }
  // 建てた道で、いつもの道のりが縮まりそうか
  function routeNote(st, s) {
    const day = Sim.dayOf(st);
    const trips = st.trips.slice(-240).filter(t => t.climb >= 3 && day - t.day <= 2);
    const seen = new Set();
    let best = null;
    for (let k = trips.length - 1; k >= 0 && seen.size < 14; k--) {
      const t = trips[k];
      const key = t.from + '>' + t.to + '|' + t.who;
      if (seen.has(key)) continue;
      seen.add(key);
      const a = Sim.agentById(st, t.who);
      if (!a) continue;
      const r = Wd.findPath(st.w, t.from, t.to, a.prof);
      if (!r) continue;
      const gain = t.cost - r.cost;
      const climbs = r.moves.reduce((n, m) => n + (Wd.CLIMBISH[m] ? 1 : 0), 0);
      if (gain > 4 && r.cost < t.cost * 0.85 && (!best || gain > best.gain)) best = { t, a, now: r.cost, gain, climbs };
    }
    if (best) {
      const p = best.t.purpose || '';
      Story.note(st, "예상: " + best.a.name + "의 「" + p + "」 길이 약 " + Math.round(best.t.cost) + "초 → 약 " + Math.round(best.now) + "초로 줄어들 것 같습니다" + (best.climbs === 0 ? " (바위 오르기 없음)" : '') + ".", 'route', Story.structCell(s));
    }
  }
  function doUndo() {
    const st = S();
    if (!st) return;
    const r = Sim.undo(st);
    if (r.ok) { FM.Audio.sfx('undo'); toast("작업을 되돌렸습니다 (" + (r.undone || '') + ")."); }
    else { FM.Audio.sfx('fail'); toast(r.reason || "되돌릴 수 없습니다."); }
    refreshOps();
  }

  // ---------------- 選ぶ ----------------
  function selectAgent(a) {
    UI.sel = a.id; UI.selStruct = null; UI.selMarker = null;
    startGaze(a);
    renderPanel(true);
    FM.Audio.sfx('click');
  }
  function startGaze(a) {
    if (!a) return;
    const st = S();
    const d = Story.dreamFor(st, a);
    UI.gaze = { agent: a.id, dream: d, t0: Rn.R.t };
    UI.gazeCount++;
    FM.Audio.sfx('chalk');
    st.flags.gazed = (st.flags.gazed || 0) + 1;
    // 本人と想像の両方が見えるように（必要なら少し引く）
    frameGaze(a, d);
    UI.follow = false;
    if (st.hint && st.hint.id === 'piko' && a.id === 'piko') { st.hint = null; Story.setHint(st, 'build'); }
    else if (st.hint && st.hint.id === 'piko') { /* そのまま */ }
    renderPanel(true);
  }
  function dreamPoints(d) {
    const pts = [];
    const add = (x, y) => { if (typeof x === 'number' && typeof y === 'number') pts.push([x, y]); };
    if (d.focus) add(d.focus[0], d.focus[1]);
    for (const p of d.sketch || []) {
      if (p.from) add(p.from[0], p.from[1]);
      if (p.to) add(p.to[0], p.to[1]);
      if (p.at) add(p.at[0], p.at[1]);
      if (p.t === 'ladder' || p.t === 'lift') { add(p.x, p.y0); add(p.x, p.y1); }
      if (p.t === 'bridge' || p.t === 'stalls') { add(p.x0, p.y); add(p.x1, p.y); }
      if (p.site && D.B[p.b]) { add(p.site.x, p.site.y - 2); add(p.site.x + D.B[p.b].w, p.site.y + D.B[p.b].h); }
    }
    return pts;
  }
  function frameGaze(a, d) {
    const R = Rn.R;
    let x0 = a.x - 24, x1 = a.x + 24, y0 = a.y - 48, y1 = a.y + 8;
    if (d) for (const [cx, cy] of dreamPoints(d)) { x0 = Math.min(x0, cx * CS - 8); x1 = Math.max(x1, cx * CS + 24); y0 = Math.min(y0, cy * CS - 24); y1 = Math.max(y1, cy * CS + 24); }
    // 画面のうち、パネル・道具箱・案内にかくれない部分
    const L = 390, Rt = 330, T0 = 60, B0 = 175;
    const uw = Math.max(320, G.innerWidth - L - Rt), uh = Math.max(240, G.innerHeight - T0 - B0);
    const lv = Rn.zoomLevels();
    let z = R.zd;
    UI.gazeZoom = { before: UI.gazeZoom ? UI.gazeZoom.before : R.zd, set: UI.gazeZoom ? UI.gazeZoom.set : null };
    while (z > lv[0] && ((x1 - x0) * z / R.dpr > uw || (y1 - y0) * z / R.dpr > uh)) z = lv[Math.max(0, lv.indexOf(z) - 1)];
    if (z !== R.zd) { Rn.setZoom(z); UI.gazeZoom.set = z; }
    // 見えている部分のまん中に来るように
    const ucx = (L + G.innerWidth - Rt) / 2, ucy = (T0 + G.innerHeight - B0) / 2;
    const cx = (x0 + x1) / 2 + (G.innerWidth / 2 - ucx) * R.dpr / R.zd, cy = (y0 + y1) / 2 + (G.innerHeight / 2 - ucy) * R.dpr / R.zd;
    UI.glide = { x: cx, y: cy };
  }
  function endGaze() {
    UI.gaze = null;
    const gz = UI.gazeZoom;
    if (gz && gz.set && Rn.R.zd === gz.set && gz.before !== gz.set) Rn.setZoom(gz.before);
    UI.gazeZoom = null;
    renderPanel(true);
  }
  function selectStruct(s) {
    if (UI.gaze) endGaze();
    UI.selStruct = s.id; UI.sel = null; UI.selMarker = null;
    renderPanel(true);
    FM.Audio.sfx('click');
  }
  function selectMarker(m) {
    if (UI.gaze) endGaze();
    UI.selMarker = m.id; UI.sel = null; UI.selStruct = null;
    renderPanel(true);
    FM.Audio.sfx('trail');
  }
  function closePanel() { UI.sel = null; UI.selStruct = null; UI.selMarker = null; if (UI.gaze) endGaze(); UI.follow = false; $('panel').classList.add('hidden'); }

  // ---------------- パネル ----------------
  function renderPanel(force) {
    const st = S();
    const p = $('panel');
    if (!st) return;
    let html = '';
    if (UI.sel) {
      const a = Sim.agentById(st, UI.sel);
      if (!a) { closePanel(); return; }
      html = agentPanel(st, a);
    } else if (UI.selStruct) {
      const s = st.w.structs.get(UI.selStruct);
      if (!s) { closePanel(); return; }
      html = structPanel(st, s);
    } else if (UI.selMarker) {
      const m = st.markers.find(x => x.id === UI.selMarker);
      if (!m) { closePanel(); return; }
      html = markerPanel(st, m);
    } else { p.classList.add('hidden'); return; }
    if (p.dataset.html !== html || force) {
      p.innerHTML = html;
      p.dataset.html = html;
      const pc = p.querySelector('canvas.por');
      if (pc && UI.sel) { const a = Sim.agentById(st, UI.sel); const g = pc.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 48, 48); g.drawImage(A.portrait(a), 0, 0, 48, 48); }
    }
    p.classList.remove('hidden');
  }
  function agentPanel(st, a) {
    const home = st.w.structs.get(a.home);
    const job = a.job ? st.w.structs.get(a.job) : null;
    const act = a.hidden && a.act && a.act.type === 'home' ? "집에서 잠든 중" : a.hidden && a.act && a.act.anim === 'boat' ? "배로 먼바다에 나감" : a.act ? (a.act.phase === 'go' ? (a.act.purpose || a.act.label || '') + " (이동 중)" : a.act.label || '') : "잠깐 쉬기";
    const fr = [];
    for (const id in a.acq) {
      const b = Sim.agentById(st, id);
      if (!b) continue;
      fr.push({ b, n: a.acq[id] });
    }
    fr.sort((x, y) => y.n - x.n);
    const frH = fr.slice(0, 8).map(o => '<span class="friend" style="border-left:3px solid ' + D.COMS[o.b.com].color + '">' + esc(o.b.name) + (o.n >= 3 ? ' ♥' : '') + '</span>').join('') || "<span class=\"sub2\">아직 다른 일족에 아는 사람이 없음</span>";
    const d = UI.gaze && UI.gaze.agent === a.id ? UI.gaze.dream : (a.dream && !a.dream.done ? a.dream : null);
    let board = '';
    if (d) {
      const head = d.done ? "이루어진 소망" : d.muse ? "문득 떠오른 생각" : "마음에 그리는 것";
      board = '<div class="board"><div class="bh">' + head + (UI.gaze ? '' : " (클릭해 시선 들여다보기)") + '</div>' + esc(d.text) + (d.done ? "<br>이루어졌습니다!" : '') + '</div>';
      if (UI.gazeCount <= 3 && !d.muse) board += "<div class=\"sub2\" style=\"margin-top:4px\">분필 그림은 이 사람의 상상입니다. 같은 소망을 다른 방식으로 이루어도 괜찮습니다.</div>";
    }
    return '<button class="x" data-act="close">×</button>' +
      '<h3><canvas class="por" width="48" height="48"></canvas><span>' + esc(a.name) + '<br><span class="sub2">' + esc(CN(a.com)) + " · " + AGE[a.age] + (a.traits.length ? " · " + esc(a.traits.join(" · ")) : '') + '</span></span></h3>' +
      "<div class=\"row\"><span class=\"lab\">기분</span><span class=\"mood\"><i style=\"width:" + Math.round(a.mood) + '%"></i></span></div>' +
      "<div class=\"row\"><span class=\"lab\">현재</span>" + esc(act) + '</div>' +
      "<div class=\"row\"><span class=\"lab\">집</span>" + (home ? esc(home.nature ? "오래된 집" : "새집") : "집이 없음") + (job ? " <span class=\"lab\">일</span>" + esc(D.B[job.type].name) : '') + '</div>' +
      "<div class=\"row\"><span class=\"lab\">기록</span>바위 오르기 " + a.stats.climb + "회 · 만남 " + a.stats.meets + "명" + (a.dreamsDone.length ? " · 이루어진 소망 " + a.dreamsDone.filter(k => k !== 'muse').length : '') + '</div>' +
      "<div class=\"row\"><span class=\"lab\">아는 사람</span>" + frH + '</div>' +
      board +
      '<div class="btns"><button data-act="gaze">' + (UI.gaze ? "시선 닫기 (G)" : "시선 들여다보기 (G)") + '</button><button data-act="follow" class="' + (UI.follow ? 'on' : '') + "\">따라가기 (F)</button></div>";
  }
  function structPanel(st, s) {
    const btn = (s.nature ? '' : (s.kind === 'building' ? "<button data-act=\"move\">이동</button>" : '') + "<button data-act=\"del\">철거 (자재 +" + (s.cost || 0) + ")</button>");
    if (s.kind !== 'building') {
      const nm = Story.structName(s);
      return '<button class="x" data-act="close">×</button><h3>' + esc(nm) + '</h3>' +
        (s.nature ? "<div class=\"row\">오래전부터 마을에 있던 길입니다.</div>" : '') +
        (s.kind === 'dig' ? "<div class=\"row\">불지기에게 배워 판 터널입니다.</div>" : '') +
        (!s.nature && s.kind !== 'dig' ? "<div class=\"row\"><span class=\"lab\">이용</span>오늘 " + (s.usesToday || 0) + "회 · 누계 " + (s.uses || 0) + "회</div>" + (s.firstUser ? "<div class=\"row\"><span class=\"lab\">첫 이용</span>" + esc(s.firstUser) + '</div>' : "<div class=\"row sub2\">아직 아무도 이용하지 않음</div>") : '') +
        (s.kind === 'ladder' ? "<div class=\"row sub2\">어르신은 사다리를 이용할 수 없습니다.</div>" : '') +
        '<div class="btns">' + btn + '</div>';
    }
    const def = D.B[s.type];
    const lines = [];
    if (s.type === 'house') {
      const names = s.residents.map(id => Sim.agentById(st, id)).filter(Boolean).map(a => esc(a.name));
      lines.push("<span class=\"lab\">사는 사람</span>" + (names.length ? names.join(", ") : (s.com ? "아직 없음 (" + esc(CN(s.com)) + " 일족 사람이 올 수 있음)" : "어느 일족도 찾아올 수 없음")));
    }
    if (def.workers) {
      const names = s.workers.map(id => Sim.agentById(st, id)).filter(Boolean).map(a => esc(a.name));
      lines.push("<span class=\"lab\">일꾼</span>" + (names.length ? names.join(", ") : (s.noWorker ? "<span style=\"color:#ff9a80\">이곳에 올 수 있는 일꾼이 없음</span>" : "아직 없음")));
    }
    if (def.sells) lines.push("<span class=\"lab\">물건</span>" + def.sells.map(g => esc(D.GOODS[g].name)).join(" · ") + " (재고 " + (s.goods || 0) + ")");
    if (def.special) lines.push("<span class=\"lab\">거래</span>다른 일족에 판 수량: " + (s.sales || 0) + (st.lantern[def.special] && !st.lantern[def.special].goods ? " (두 개 팔면 「물건」 불빛)" : ''));
    if (s.cycles) lines.push("<span class=\"lab\">작업</span>" + s.cycles + "회");
    lines.push("<span class=\"lab\">방문</span>오늘 " + (s.visitsToday || 0) + " · 누계 " + (s.visits || 0));
    if (st.w.warm.has(s.id)) lines.push("<span style=\"color:#ffb070\">♨ 아래에서 연기와 열기가 올라옴</span>");
    if (def.fire) lines.push("<span class=\"sub2\">연기와 열기가 바로 위로 올라감 (주황 점선)</span>");
    if (s.type === 'bench' && s.view) lines.push("<span style=\"color:#a8e0ff\">바다가 보이는 전망 좋은 벤치</span>");
    if (s.type === 'market' && s.grill) lines.push("<span style=\"color:#ffb070\">곁의 불로 숯불구이!</span>");
    if (s.type === 'mill') lines.push("<span class=\"lab\">바람</span>" + Math.round(Wd.windAt(st.w, s.x + 1, s.y) * 100) + '%');
    return '<button class="x" data-act="close">×</button><h3>' + esc(def.name) + (s.com ? " <span class=\"sub2\"> (" + esc(CN(s.com)) + ")</span>" : '') + '</h3>' +
      '<div class="row sub2">' + esc(def.desc) + '</div>' + lines.map(l => '<div class="row">' + l + '</div>').join('') +
      (s.nature ? "<div class=\"row sub2\">오래전부터 있던 건물입니다.</div>" : '') + '<div class="btns">' + btn + '</div>';
  }
  function markerPanel(st, m) {
    const ps = (m.purposes || []).map(p => '<li><span style="color:' + D.COMS[p.com].color + '">■</span> ' + esc(CN(p.com)) + ": 「" + esc(p.p) + "」</li>").join('');
    const today = Sim.dayOf(st);
    const state = m.done ? "더는 아무도 오르지 않아 발자국이 사라지고 있습니다." : (m.today >= 2 || today === m.day ? "오늘도 누군가 바위를 오릅니다." : '');
    return "<button class=\"x\" data-act=\"close\">×</button><h3>발자국 표지</h3>" +
      '<div class="row">' + m.day + "일째 아침에 세운 표지입니다. 어제 약 " + (m.count || '?') + "번 올랐습니다.</div>" +
      (ps ? "<div class=\"row\"><span class=\"lab\">누가 · 왜</span><ul>" + ps + '</ul></div>' : '') +
      '<div class="row sub2">' + esc(state) + '</div>' +
      "<div class=\"row sub2\">주민을 클릭하면 그 사람의 시선과 상상을 볼 수 있습니다.</div>";
  }
  function onPanelClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    const st = S();
    if (act === 'close') { if (UI.gaze) endGaze(); closePanel(); }
    else if (act === 'gaze') { if (UI.gaze) endGaze(); else startGaze(Sim.agentById(st, UI.sel)); }
    else if (act === 'follow') { UI.follow = !UI.follow; renderPanel(true); }
    else if (act === 'move') { const s = st.w.structs.get(UI.selStruct); if (s) { UI.mode = 'move'; UI.moving = { id: s.id, type: s.type }; UI.tool = null; refreshOps(); toast("놓고 싶은 곳을 클릭하세요 (Esc로 취소)."); } }
    else if (act === 'del') {
      const s = st.w.structs.get(UI.selStruct);
      if (!s) return;
      const r = Sim.demolish(st, s.id);
      if (r.ok) { FM.Audio.sfx('demolish'); toast(Story.structName(s) + " 철거했습니다 (자재 +" + r.refund + "). 되돌릴 수 있습니다."); closePanel(); }
      else { FM.Audio.sfx('fail'); toast(r.reason); }
      refreshOps();
    }
    FM.Audio.sfx('click');
  }

  // ---------------- 毎フレーム ----------------
  function update(dt) {
    const st = S();
    if (!st) return;
    const R = Rn.R;
    // キーでの移動
    const sp = 700 * dt / R.zd * R.dpr;
    let mx = 0, my = 0;
    if (UI.keys['a'] || UI.keys['arrowleft']) mx -= 1;
    if (UI.keys['d'] || UI.keys['arrowright']) mx += 1;
    if (UI.keys['w'] || UI.keys['arrowup']) my -= 1;
    if (UI.keys['s'] || UI.keys['arrowdown']) my += 1;
    if (mx || my) { R.cam.x += mx * sp * 1.4; R.cam.y += my * sp * 1.4; Rn.clampCam(); UI.glide = null; UI.follow = false; if (UI.gaze) UI.gaze.free = true; }
    // 目線のあいだ、本人がパネルや道具箱のうしろへ歩いて行ったら、そっと追う
    if (UI.gaze && !UI.gaze.free && !UI.glide) {
      const a = Sim.agentById(st, UI.gaze.agent);
      if (a && !a.hidden) {
        const [sx, sy] = Rn.worldToScreen(a.x, a.y - 12);
        const m = 40, L = 390 + m, Rt = G.innerWidth - 330 - m, T0 = 60 + m, B0 = G.innerHeight - 175 - m;
        let dx = 0, dy = 0;
        if (sx < L) dx = sx - L; else if (sx > Rt) dx = sx - Rt;
        if (sy < T0) dy = sy - T0; else if (sy > B0) dy = sy - B0;
        if (dx || dy) {
          const cx = R.cam.x + R.vw / R.zd / 2, cy = R.cam.y + R.vh / R.zd / 2;
          const k = R.dpr / R.zd;
          UI.glide = { x: cx + (dx + Math.sign(dx) * 60) * k, y: cy + (dy + Math.sign(dy) * 40) * k };
        }
      }
    }
    // 追いかける・すべる
    if (UI.follow && UI.sel) { const a = Sim.agentById(st, UI.sel); if (a && !a.hidden) UI.glide = { x: a.x, y: a.y - 20 }; }
    if (UI.glide) {
      const cx = R.cam.x + R.vw / R.zd / 2, cy = R.cam.y + R.vh / R.zd / 2;
      const k = Math.min(1, dt * 4.5);
      const nx = cx + (UI.glide.x - cx) * k, ny = cy + (UI.glide.y - cy) * k;
      Rn.centerOn(nx, ny);
      if (Math.abs(UI.glide.x - nx) < 1 && Math.abs(UI.glide.y - ny) < 1 && !UI.follow) UI.glide = null;
    }
    if (UI.mouse.cell && UI.mouse.in) { const m = { wx: UI.mouse.w[0], wy: UI.mouse.w[1], cx: UI.mouse.cell[0], cy: UI.mouse.cell[1] }; if (!UI.press) updateHover(m); }
    computeGhost();
    updateTip();
    consumeFeed(st);
    UI.panelT += dt;
    if (UI.panelT > 0.3) { UI.panelT = 0; if (UI.sel || UI.selStruct || UI.selMarker) renderPanel(false); }
    UI.hudT += dt;
    if (UI.hudT > 0.25) { UI.hudT = 0; updateHUD(st); }
    if (UI.bannerT > 0) { UI.bannerT -= dt; if (UI.bannerT <= 0) hideBanner(); }
    if (!UI.curBanner && UI.banners.length && !document.body.classList.contains('cine')) showBanner(UI.banners.shift());
    if (UI.toastT > 0) { UI.toastT -= dt; if (UI.toastT <= 0) $('toast').classList.add('hidden'); }
    updateHint(st);
    // 目線モード中の案内
    const gb = $('gazeBar');
    if (UI.gaze) {
      const a = Sim.agentById(st, UI.gaze.agent);
      gb.textContent = (a ? a.name : '') + "의 시선 · 시간이 천천히 흐릅니다. 도구를 고르면 그림을 보며 지을 수 있습니다 (Esc로 돌아가기).";
      gb.classList.remove('hidden');
      if (UI.gaze.dream && UI.gaze.dream.done && !UI.gaze.doneShown) { UI.gaze.doneShown = true; renderPanel(true); }
    } else gb.classList.add('hidden');
  }
  function afterFrame() {
    // 思い出帳の絵（その場所を小さく描いて残す。1フレームに1枚）
    const st = S();
    if (!st || !UI.pendingThumb.length) return;
    const job = UI.pendingThumb.shift();
    const e = job.entry;
    if (!e || e.thumb || job.cell < 0) return;
    const url = Rn.snapshot(st, job.cell, 176, 110);
    if (url) e.thumb = url;
  }
  function updateTip() {
    const tip = $('tip');
    const st = S();
    if (!UI.mouse.in) return;
    let h = '';
    const g = UI.ghost;
    if (UI.tool || UI.moving) {
      const k = UI.moving ? UI.moving.type : UI.tool;
      const def = D.B[k] || D.R[k];
      if (g && g.chk) {
        const c = UI.moving ? 0 : g.chk.cost;
        if (g.chk.ok && (UI.moving || c <= st.res)) h = '<b>' + esc(def.name) + "</b> <span class=\"okc\">놓을 수 있음</span>" + (UI.moving ? '' : " (자재 " + c + ")");
        else if (g.chk.ok) h = '<b>' + esc(def.name) + "</b> <span class=\"ng\">자재 부족 (" + c + " 필요)</span>";
        else h = '<b>' + esc(def.name) + "</b> <span class=\"ng\">" + esc(g.chk.reason || "놓을 수 없음") + '</span>';
        if (g.chk.ok && g.chk.span) h += '<br><span class="sm">' + ({ bridge: "양쪽이 받쳐 주는 다리", terrace: "한쪽만 받치는 테라스", landing: "작은 계단참" }[g.chk.span]) + " · " + g.chk.cells.length + "칸</span>";
        if (g.chk.ok && g.kind === 'stairs') h += '<br><span class="sm">' + g.chk.cells.length + "층" + (g.chk.land.length ? " · 끝에 계단참 " + g.chk.land.length : '') + '</span>';
        if (g.warmHere) h += "<br><span style=\"color:#ffb070\">♨ 아래에서 따뜻한 연기가 닿음</span>";
        if (g.chk.wind !== undefined) h += "<br><span class=\"sm\">바람 " + Math.round(g.chk.wind * 100) + '%</span>';
      } else if (isRoad(k)) {
        h = '<b>' + esc(def.name) + "</b> <span class=\"sm\">" + ({ stairs: "대각선으로 드래그", ladder: "세로로 드래그", lift: "세로로 드래그 (위아래 정거장)", plat: "가로로 드래그", dig: "드래그로 범위 잡기" }[k]) + '</span>';
      }
    } else if (UI.mode === 'del') {
      const s = UI.hoverStruct ? st.w.structs.get(UI.hoverStruct) : null;
      h = s ? (s.nature ? "<span class=\"ng\">오래전부터 있던 것은 철거할 수 없습니다.</span>" : '<b>' + esc(Story.structName(s)) + "</b> 철거 (자재 +" + (s.cost || 0) + ")") : "철거할 곳을 클릭하세요.";
    } else if (UI.mode === 'move') {
      h = "옮길 건물을 클릭하세요.";
    } else if (UI.hover) {
      const a = Sim.agentById(st, UI.hover);
      if (a) h = '<b>' + esc(a.name) + "</b> (" + esc(CN(a.com)) + " · " + AGE[a.age] + ")<br>" + esc(a.act ? (a.act.phase === 'go' ? a.act.purpose || a.act.label : a.act.label) || '' : '') + "<br><span class=\"sm\">클릭해 시선 들여다보기</span>";
    } else if (UI.hoverMarker) {
      h = "<b>발자국 표지</b><br><span class=\"sm\">누가 왜 올랐는지 확인 (클릭)</span>";
    } else if (UI.hoverStruct) {
      const s = st.w.structs.get(UI.hoverStruct);
      if (s) h = '<b>' + esc(Story.structName(s)) + '</b>' + (s.kind === 'building' && s.type === 'house' && s.com ? " (" + esc(CN(s.com)) + ")" : '');
    }
    if (!h) { tip.classList.add('hidden'); return; }
    if (tip.dataset.h !== h) { tip.innerHTML = h; tip.dataset.h = h; }
    tip.classList.remove('hidden');
    const x = UI.mouse.x + 18, y = UI.mouse.y + 18;
    tip.style.left = Math.min(G.innerWidth - tip.offsetWidth - 8, x) + 'px';
    tip.style.top = Math.min(G.innerHeight - tip.offsetHeight - 8, y) + 'px';
  }

  // ---------------- 上の表示 ----------------
  function updateHUD(st) {
    const h = Sim.hourOf(st);
    $('dayText').textContent = Sim.dayOf(st) + "일째";
    $('timeText').textContent = U.fmtTime(h);
    const di = $('dayIcon');
    const night = h >= 19.5 || h < 5.5;
    di.style.background = night ? 'radial-gradient(circle at 35% 35%, #fffbe0, #d8d0a0)' : (h < 7 || h > 17.5 ? 'radial-gradient(#ffd0a0, #ff8a40)' : 'radial-gradient(#fff8c0, #ffc840)');
    di.style.boxShadow = night ? 'inset -5px -2px 0 #2a2a4a' : '0 0 6px #ffd060';
    const rt = $('resText');
    if (+rt.textContent !== st.res) { rt.textContent = st.res; rt.classList.add('flash'); setTimeout(() => rt.classList.remove('flash'), 300); }
    $('popText').textContent = st.agents.length;
    document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', SPEEDS[+b.dataset.sp] === st.speed));
    renderLanterns(st);
    refreshTools(false);
    refreshOps();
    // 新しく思いついた建て方
    for (const k in st.unlocked) if (UI.seenUnlock[k] === undefined) UI.seenUnlock[k] = UI.M.loadedUnlock ? true : (['stairs', 'ladder', 'plat', 'house', 'forge', 'altar', 'market', 'rack', 'loom', 'bench', 'lamp', 'flower', 'swing'].includes(k) ? true : false);
    // 地域名
    const R = Rn.R;
    const cx = Math.floor((R.cam.x + R.vw / R.zd / 2) / CS), cy = Math.floor((R.cam.y + R.vh / R.zd / 2) / CS);
    const z = Wd.zoneAt(cx, cy);
    if (z !== UI.zoneName) { UI.zoneName = z; UI.zoneT = 3; $('zone').textContent = z; $('zone').style.opacity = 1; }
    if (UI.zoneT > 0) { UI.zoneT -= 0.25; if (UI.zoneT <= 0) $('zone').style.opacity = 0; }
    $('miniLabel').textContent = z + (st.market.state === 'prep' ? " · 야시장: " + (st.market.day === Sim.dayOf(st) ? "오늘 저녁" : "내일") : st.market.state === 'on' ? " · 야시장이 열리는 밤!" : '');
    Rn.drawMinimap($('mini'), st);
    if (UI.lanPinned) renderLanTip();
    $('btnTrail').classList.toggle('on', UI.trailView);
  }
  function renderLanterns(st) {
    const coms = D.MAIN_COMS.concat(st.beeKnown ? ['bee'] : []);
    const key = coms.map(c => { const L = st.lantern[c]; return c + (L.road ? 1 : 0) + (L.bond ? 1 : 0) + (L.goods ? 1 : 0) + (L.lit ? 1 : 0); }).join('|');
    const box = $('lanterns');
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    let h = "<span class=\"lt\">야시장의 불빛</span>";
    for (const c of coms) {
      const L = st.lantern[c];
      h += '<div class="lan' + (L.lit ? ' lit' : '') + '" data-com="' + c + "\" title=\"클릭해 자세히 보기\"><div class=\"li\"></div><div class=\"ln\" style=\"color:" + A.shade(D.COMS[c].color, 1.3) + '">' + esc(CN(c)) + (c === 'bee' ? '' : '') + '</div><div class="pips"><span class="pip' + (L.road ? ' ok' : '') + "\">길</span><span class=\"pip" + (L.bond ? ' ok' : '') + "\">인연</span><span class=\"pip" + (L.goods ? ' ok' : '') + "\">물건</span></div></div>";
    }
    box.innerHTML = h;
  }
  function renderLanTip() {
    const t = $('lanTip');
    const st = S();
    if (!UI.lanPinned || !st) { t.classList.add('hidden'); return; }
    const c = UI.lanPinned, L = st.lantern[c];
    const others = c === 'bee' ? ['fish', 'fire', 'vine'] : D.MAIN_COMS.filter(o => o !== c);
    const spec = Object.keys(D.B).filter(k => D.B[k].special === c).map(k => D.B[k].name).join(" · ");
    const ok = (b) => b ? '<span class="okc">◯</span>' : '<span class="ng">×</span>';
    let h = '<b>' + esc(CN(c)) + "의 불빛</b> · " + (L.lit ? "<span class=\"okc\">켜짐</span>" : "아직 꺼짐") + (c === 'bee' ? "<span class=\"sm\"> (야시장에 필수는 아님)</span>" : '') + '<br>';
    h += ok(L.road) + " <b>길</b>: 어르신도 걸어서 바람개비 광장에 갈 수 있음" + (L.road && L.roadCost ? "<span class=\"sm\"> (약 " + Math.round(L.roadCost) + "초)</span>" : "<br><span class=\"sm\">어르신은 사다리를 타거나 바위를 오를 수 없음</span>") + '<br>';
    h += ok(L.bond) + " <b>인연</b>: " + (c === 'bee' ? "다른 일족에 " : "다른 일족마다 ") + "친한 사람이 있음 <span class=\"sm\"> (3번 이상 만난 사람)</span><br><span class=\"sm\"> · " + others.map(o => esc(CN(o)) + ((L.friends || []).includes(o) ? '◯' : '×')).join(" · ") + '</span><br>';
    h += ok(L.goods) + " <b>물건</b>: 공방 물건을 다른 일족에 2번 이상 판매<br><span class=\"sm\"> · 자랑스러운 공방: " + esc(spec) + " · 판매 수량: " + (L.sales || 0) + '</span>';
    if (st.market.state === 'prep') h += "<br><b>야시장</b>: " + (st.market.day === Sim.dayOf(st) ? "오늘" : "내일") + " 저녁, 바람개비 광장에서!";
    t.innerHTML = h;
    t.classList.remove('hidden');
  }

  // ---------------- 知らせ ----------------
  const KIND_SFX = { use: 'use', firstmeet: 'firstmeet', meet: 'meet', friend: 'meet', unlock: 'disc', disc: 'disc', dream: 'dream', lantern: 'lantern', trail: 'trail', trailgone: 'page', arrive: 'arrive', market: 'lantern', craft: 'use', zone: 'meet' };
  const KIND_COL = { use: '#ffe08a', firstmeet: '#ff9ab0', meet: '#ffc0d0', friend: '#ff8aa0', unlock: '#a8e0ff', disc: '#ffb070', dream: '#f4efe0', lantern: '#ffd36a', trail: '#ffffff', trailgone: '#b0a090', arrive: '#a8f0a0', market: '#ffd36a', craft: '#e0c090', job: '#c0b090', warn: '#ff9a80', route: '#a8f0c8', zone: '#c0d8ff', build: '#e0c090', trade: '#e0d0a0', day: '#9a9080' };
  function consumeFeed(st) {
    for (const f of st.feed) {
      if (f.id <= UI.lastFeed) continue;
      UI.lastFeed = f.id;
      if (f.kind === 'day') { toast(f.text); continue; }
      if (f.big) {
        UI.banners.push(f);
        if (UI.banners.length > 4) { const old = UI.banners.shift(); addFeedItem(old); }
        if (f.cell >= 0) {
          for (let k = st.book.length - 1; k >= Math.max(0, st.book.length - 20); k--) {
            const e = st.book[k];
            if (e.text === f.text && !e.thumb) { UI.pendingThumb.push({ entry: e, cell: f.cell }); break; }
          }
        }
      } else addFeedItem(f);
      if (KIND_SFX[f.kind] && !f.big) FM.Audio.sfx(KIND_SFX[f.kind]);
      if (f.kind === 'unlock') refreshTools(true);
    }
  }
  function addFeedItem(f) {
    const box = $('feed');
    const d = document.createElement('div');
    d.className = 'fi';
    const txt = f.title && f.text.indexOf(f.title) < 0 && !/^.{0,12}：/.test(f.text) ? f.title + ": " + f.text : f.text;
    d.innerHTML = '<span class="dot" style="background:' + (KIND_COL[f.kind] || '#fff') + '"></span>' + esc(txt);
    d.addEventListener('click', () => { if (f.cell >= 0) glideToCell(f.cell); });
    box.appendChild(d);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => d.classList.add('fade'), 10000);
    setTimeout(() => d.remove(), 11000);
  }
  function showBanner(f) {
    UI.curBanner = f;
    const b = $('banner');
    b.querySelector('.bt').textContent = f.title || "있었던 일";
    b.querySelector('.bx').textContent = body(f);
    b.querySelector('.bgo').style.display = f.cell >= 0 ? '' : 'none';
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    UI.bannerT = Math.min(9, 4.5 + f.text.length * 0.06);
    FM.Audio.sfx(KIND_SFX[f.kind] || 'disc');
  }
  function hideBanner() { UI.curBanner = null; UI.bannerT = 0; $('banner').classList.add('hidden'); }
  function glideToCell(c) { UI.glide = { x: (c % W) * CS + 8, y: ((c / W) | 0) * CS }; UI.follow = false; }
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden'); UI.toastT = 2.8; }

  // ---------------- ヒント ----------------
  function updateHint(st) {
    const el = $('hint');
    if (!st.hint) { el.classList.add('hidden'); return; }
    const txt = st.hint.text;
    if (el.dataset.txt !== txt) { el.dataset.txt = txt; el.querySelector('.htext').innerHTML = esc(txt).replace(/\n/g, '<br>'); }
    el.classList.remove('hidden');
  }
  function dismissHint() {
    const st = S();
    if (!st.hint) return;
    const id = st.hint.id;
    const cell = st.hint.cell;
    st.hint = null;
    FM.Audio.sfx('click');
    if (id === 'start') {
      Story.setHint(st, 'piko');
      const a = Sim.agentById(st, 'piko');
      if (a) UI.glide = { x: a.x, y: a.y - 30 };
    } else if (id === 'trail' && cell >= 0) glideToCell(cell);
  }

  // ---------------- 窓 ----------------
  function openModal(html) { $('modal').querySelector('.mbody').innerHTML = html; $('modal').classList.remove('hidden'); FM.Audio.sfx('page'); }
  function closeModal() { $('modal').classList.add('hidden'); if (UI.onModalClose) { const f = UI.onModalClose; UI.onModalClose = null; f(); } }
  function openBook() {
    const st = S();
    let h = "<h2>추억 수첩</h2><div class=\"sub2\" style=\"margin:-6px 0 10px;font-size:12px\">절벽마을에서 있었던 일. 클릭하면 해당 장소로 갑니다.</div><div class=\"book\">";
    const list = st.book.slice().reverse();
    if (!list.length) h += "<div>아직 적힌 내용이 없습니다.</div>";
    for (const e of list) {
      h += '<div class="be' + (e.big ? ' big' : '') + '" data-cell="' + e.cell + '">' + (e.thumb ? '<img src="' + e.thumb + '">' : '') + '<div><div class="bd">' + e.day + "일째 " + U.fmtTime(e.hour) + '</div>' + (e.title ? '<div class="btl">' + esc(e.title) + '</div>' : '') + '<div>' + esc(body(e)) + '</div></div></div>';
    }
    h += '</div>';
    openModal(h);
    $('modal').querySelectorAll('.be').forEach(el => el.addEventListener('click', () => { const c = +el.dataset.cell; closeModal(); if (c >= 0) glideToCell(c); }));
  }
  function openPeople() {
    const st = S();
    let h = "<h2>절벽마을 주민</h2>";
    for (const c of Sim.COM_KEYS) {
      const list = st.agents.filter(a => a.com === c);
      if (!list.length) continue;
      if (c === 'bee' && !st.beeKnown) { h += "<h3>???</h3><div style=\"font-size:13px\">골짜기 건너에 누군가 사는 모양입니다.</div>"; continue; }
      h += '<h3 style="color:' + D.COMS[c].dark + '">' + esc(D.COMS[c].full) + " (" + list.length + "명)</h3><div class=\"ppl\">";
      for (const a of list) {
        const act = a.hidden && a.act && a.act.type === 'home' ? "잠든 중" : a.act ? (a.act.label || '') : '';
        h += '<div class="pe" data-id="' + a.id + '"><canvas width="24" height="24" data-por="' + a.id + '"></canvas><div><div class="pn">' + esc(a.name) + ' <span style="font-weight:normal;font-size:11px">' + AGE[a.age] + '</span></div><div>' + esc(act) + '</div>' + (a.dream && !a.dream.done && !a.dream.muse ? "<div style=\"color:#4a6a5a;font-size:11px\">✎ 상상하는 중</div>" : '') + '</div></div>';
      }
      h += '</div>';
    }
    openModal(h);
    $('modal').querySelectorAll('canvas[data-por]').forEach(cv => { const a = Sim.agentById(st, cv.dataset.por); cv.getContext('2d').drawImage(A.portrait(a), 0, 0); });
    $('modal').querySelectorAll('.pe').forEach(el => el.addEventListener('click', () => {
      const a = Sim.agentById(st, el.dataset.id);
      closeModal();
      if (a) { UI.glide = { x: a.x, y: a.y - 20 }; selectAgent(a); }
    }));
  }
  function openHelp() {
    openModal("<h2>플레이 방법</h2>" +
      "<p>당신은 「바람의 목수」입니다. 바다를 마주한 큰 절벽에 세 일족이 따로 살고 있습니다. 주민들의 생활을 살펴 무엇을 어디에 지을지 생각하고, 절벽 꼭대기의 바람개비 광장에서 첫 야시장을 여세요.</p>" +
      "<h3>보기</h3><table><tr><td>둘러보기</td><td>드래그 (우클릭·휠 버튼 드래그도 가능) / <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>·방향키 / 오른쪽 아래 지도 클릭</td></tr><tr><td>확대·축소</td><td>마우스 휠 / <kbd>+</kbd> <kbd>-</kbd></td></tr><tr><td>시간</td><td><kbd>Space</kbd> 일시 정지·재개 / <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> 속도</td></tr><tr><td>발자국 표시</td><td><kbd>T</kbd> 일족의 이동 흐름을 색으로 보기</td></tr></table>" +
      "<h3>주민의 시선</h3><p>주민을 클릭해 그 사람의 시선을 들여다봅니다. 분필 그림은 그 사람의 상상입니다. 그림대로 지어도 되고 다른 방식으로 이루어도 됩니다. 바위의 흰 줄은 주민이 여러 번 오른 발자국입니다. 아침에는 사람들이 자주 오른 곳에 발자국 표지가 섭니다.</p>" +
      "<h3>건설</h3><table><tr><td>길</td><td>계단: 대각선 드래그 / 사다리·도르래: 세로 드래그 / 다리·테라스: 가로 드래그 / 파기: 범위 잡기</td></tr><tr><td>건물</td><td>도구를 골라 클릭. 초록색이면 놓을 수 있고 빨간색이면 이유가 나옵니다.</td></tr><tr><td>취소</td><td><kbd>Esc</kbd>·우클릭 / <kbd>Ctrl</kbd>+<kbd>Z</kbd> 되돌리기 / <kbd>X</kbd> 철거 / <kbd>V</kbd> 이동 (자재 전액 반환)</td></tr></table>" +
      "<h3>야시장의 불빛</h3><p>오른쪽 위 세 불빛은 세 일족의 준비 상태입니다. 「길」 어르신도 광장에 걸어갈 수 있음, 「인연」 다른 일족에 친한 사람이 있음, 「물건」 공방 물건이 다른 일족에 팔림. 세 조건을 모두 채우면 일족의 불이 켜지고 세 불이 모두 켜지면 야시장이 열립니다.</p>" +
      "<h3>그 밖의 조작</h3><table><tr><td><kbd>B</kbd> 추억 수첩</td><td><kbd>P</kbd> 주민 목록</td></tr><tr><td><kbd>F</kbd> 선택한 주민 따라가기</td><td><kbd>G</kbd> 시선 보기·닫기</td></tr><tr><td><kbd>M</kbd> 소리 끄기</td><td>아침마다 자동으로 저장합니다.</td></tr></table>");
  }
  function openSettings(fromTitle) {
    const A2v = FM.Audio.A;
    let h = "<h2>설정</h2>" +
      "<div class=\"setrow\"><span style=\"width:90px\">음악</span><input type=\"range\" id=\"sBgm\" min=\"0\" max=\"100\" value=\"" + Math.round(A2v.vol.bgm * 100) + '"></div>' +
      "<div class=\"setrow\"><span style=\"width:90px\">효과음</span><input type=\"range\" id=\"sSfx\" min=\"0\" max=\"100\" value=\"" + Math.round(A2v.vol.sfx * 100) + '"></div>' +
      '<div class="setrow"><label><input type="checkbox" id="sMute"' + (A2v.muted ? ' checked' : '') + "> 소리 끄기 (M)</label></div>";
    if (!fromTitle) h += "<div class=\"mbtns\"><button id=\"sSave\">저장하기</button><button id=\"sTitle\">저장하고 타이틀로</button></div>";
    h += "<div class=\"mbtns\"><button id=\"sClear\">저장 기록 삭제</button></div><div id=\"sMsg\" style=\"margin-top:8px;font-size:13px\"></div>";
    openModal(h);
    $('sBgm').addEventListener('input', (e) => { FM.Audio.setVol('bgm', e.target.value / 100); saveSettings(); });
    $('sSfx').addEventListener('input', (e) => { FM.Audio.setVol('sfx', e.target.value / 100); FM.Audio.sfx('click'); saveSettings(); });
    $('sMute').addEventListener('change', (e) => { FM.Audio.setMute(e.target.checked); saveSettings(); });
    if (!fromTitle) {
      $('sSave').addEventListener('click', () => { const ok = FM.Save.save(S()); $('sMsg').textContent = ok ? "저장했습니다." : "저장하지 못했습니다. 브라우저 저장 공간을 사용할 수 없습니다."; });
      $('sTitle').addEventListener('click', () => { FM.Save.save(S()); closeModal(); UI.M.toTitle(); });
    }
    $('sClear').addEventListener('click', (e) => {
      if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = "정말 삭제하기 (한 번 더 누르기)"; return; }
      FM.Save.clear(); $('sMsg').textContent = "저장 기록을 지웠습니다."; UI.M.refreshTitle && UI.M.refreshTitle();
    });
  }
  function saveSettings() { try { G.localStorage.setItem('fumiato_gakemachi_settings', JSON.stringify({ vol: FM.Audio.A.vol, muted: FM.Audio.A.muted })); } catch (e) { } }
  function loadSettings() { try { const s = JSON.parse(G.localStorage.getItem('fumiato_gakemachi_settings') || 'null'); if (s) { FM.Audio.A.vol = s.vol; FM.Audio.A.muted = !!s.muted; } } catch (e) { } }

  function toggleTrail() { UI.trailView = !UI.trailView; toast(UI.trailView ? "발자국 표시: 색은 일족, 흰 줄은 바위 오르기 (T로 돌아가기)" : "일반 표시로 돌아왔습니다."); FM.Audio.sfx('click'); }

  function renderOpts() {
    return {
      sel: UI.sel, hover: UI.hover, selStruct: UI.selStruct || UI.hoverStructSel, hoverStruct: UI.hoverStruct, hoverMarker: UI.hoverMarker,
      ghost: UI.ghost, ghostId: UI.moving ? UI.moving.id : null, demolish: UI.mode === 'del',
      grid: (UI.tool || UI.moving) && UI.mouse.in && UI.mouse.cell ? UI.mouse.cell : null,
      trailView: UI.trailView, gaze: UI.gaze ? Object.assign({}, UI.gaze, { dim: !UI.tool }) : null,
      glowTrails: UI.glowTrails,
    };
  }
  function reset() {
    UI.tool = null; UI.mode = null; UI.sel = null; UI.selStruct = null; UI.selMarker = null; UI.gaze = null; UI.follow = false;
    UI.trailView = false; UI.drag = null; UI.moving = null; UI.ghost = null; UI.glide = null; UI.lastFeed = 0; UI.banners = []; hideBanner();
    UI.seenUnlock = {}; UI.gazeCount = 0; UI.pendingThumb = []; UI.glowTrails = 0; UI.lanPinned = null;
    $('feed').innerHTML = ''; $('panel').classList.add('hidden'); $('lanTip').classList.add('hidden');
    $('lanterns').dataset.key = ''; $('tools').dataset.key = '';
  }

  FM.UI = { UI, init, update, afterFrame, renderOpts, reset, setSpeed, selectAgent, selectStruct, selectTool, tryBuild, toast, openModal, closeModal, openSettings, loadSettings, glideToCell, refreshTools, endGaze, startGaze, hideBanner, SPEEDS };
})(window);
