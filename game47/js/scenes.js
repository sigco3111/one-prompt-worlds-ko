/* 家系樹 ― タイトル・はじまりの語り・結末 */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const M = E.M;
  const SC = KJ.SC = KJ.SC || {};
  const TAU = Math.PI * 2;
  const G = () => KJ.G;

  // 飾りに使う子（タイトルと語り）
  const DECO = {
    origin: { id: 'deco_origin', name: '', traits: ['root', 'succ'], looks: { hue: 105, leaf: 'round', flower: 'white', eyes: 'sleepy', size: 1.2, pattern: 'none' }, ancient: true, origin: true, parents: [] },
    a: { id: 'deco_a', traits: ['tendril', 'glow'], looks: { hue: 150, leaf: 'heart', flower: 'blue', eyes: 'sparkle', size: 1, pattern: 'none' }, parents: [] },
    b: { id: 'deco_b', traits: ['fluff', 'succ'], looks: { hue: 70, leaf: 'long', flower: 'pink', eyes: 'smile', size: 0.95, pattern: 'spots' }, parents: [] },
    c: { id: 'deco_c', traits: ['root', 'thorn'], looks: { hue: 25, leaf: 'pointed', flower: 'orange', eyes: 'round', size: 1.05, pattern: 'stripe' }, parents: [] },
    d: { id: 'deco_d', traits: ['glow'], looks: { hue: 190, leaf: 'round', flower: 'lilac', eyes: 'round', size: 0.9, pattern: 'freckle' }, parents: [] },
    e: { id: 'deco_e', traits: ['tendril', 'succ'], looks: { hue: 108, leaf: 'fern', flower: 'yellow', eyes: 'round', size: 0.98, pattern: 'freckle' }, parents: [] },
  };

  // =========================================================================
  //  タイトル
  // =========================================================================
  const TS = SC.title = {};
  let flies = [];
  TS.enter = function () {
    AU.setMood('title');
    flies = [];
    for (let i = 0; i < 40; i++) flies.push({ x: Math.random() * 1280, y: 300 + Math.random() * 400, ph: Math.random() * TAU, sp: 0.2 + Math.random() * 0.6 });
    const ui = G().ui;
    ui.innerHTML = '';
    const wrap = UI.el('div', 'title-wrap');
    wrap.innerHTML = `<div class="t-main">${D.TITLE}</div><div class="t-sub">― ${D.SUBTITLE} ―</div><div class="t-en">${D.EN_TITLE}</div>
      <div class="t-copy">여행에서 돌아온 아이는 나무가 되고, 열매에서는 그 모습을 이어받은 아이가 태어납니다.</div>`;
    ui.appendChild(wrap);
    const menu = UI.el('div', 't-menu');
    const save = G().loadSave();
    if (save) {
      const label = save.ended ? "이어 하기<small>샘이 되살아났다</small>" : `이어 하기<small>제${save.gen}세대 · ${save.phase === 'exp' ? "여행 중" : "끝자락 언덕"}</small>`;
      menu.appendChild(UI.btn(label, 'big', () => G().resume(save)));
    }
    menu.appendChild(UI.btn("처음부터", save ? 'big small-ish' : 'big', () => {
      if (save) {
        const box = UI.el('div', 'confirm', "<p>지금 일족의 기록은 지워집니다.<br>처음부터 시작할까요?</p>");
        const m = UI.modal(box, { cls: 'confirm-modal' });
        const row = UI.el('div', 'row');
        row.appendChild(UI.btn("처음부터", '', () => { m.close(); G().newGame(); }));
        row.appendChild(UI.btn("취소", 'small', () => m.close()));
        box.appendChild(row);
      } else G().newGame();
    }));
    const sub = UI.el('div', 'row');
    sub.appendChild(G().muteButton());
    sub.appendChild(UI.btn("플레이 방법", 'small', () => G().help()));
    menu.appendChild(sub);
    ui.appendChild(menu);
    ui.appendChild(UI.el('div', 't-foot', "마우스로 플레이합니다. 진행은 자동 저장됩니다."));
  };
  TS.exit = function () {};
  TS.update = function () {};
  TS.draw = function (ctx) {
    const t = G().t;
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, '#26304f'); sky.addColorStop(0.45, '#6a5476'); sky.addColorStop(0.75, '#d98d68'); sky.addColorStop(1, '#f0c084');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // 星
    const rr = U.hrand('stars');
    for (let i = 0; i < 90; i++) {
      const x = rr() * 1280, y = rr() * 330, tw = 0.4 + Math.sin(t * (0.5 + rr()) + i) * 0.3;
      ctx.fillStyle = `rgba(255,250,230,${tw * (1 - y / 360)})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    // 遠い荒野
    ctx.fillStyle = '#8c5f5a';
    ctx.beginPath(); ctx.moveTo(0, 520);
    for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, 500 - Math.abs(Math.sin(x * 0.008 + 2) * 40) - Math.abs(Math.sin(x * 0.027) * 12));
    ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b07a62'; ctx.fillRect(0, 540, 1280, 180);
    // 丘
    const g = ctx.createRadialGradient(640, 640, 40, 640, 700, 520);
    g.addColorStop(0, '#5f8a4a'); g.addColorStop(1, '#3c5e35');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(640, 720, 560, 150, 0, Math.PI, TAU); ctx.fill();
    // 木々
    A.tree(ctx, DECO.c, 380, 650, 0.6, { growth: 0.9, t });
    A.tree(ctx, DECO.b, 900, 655, 0.62, { growth: 0.95, t });
    A.tree(ctx, DECO.a, 500, 610, 0.55, { growth: 0.85, t });
    A.tree(ctx, DECO.d, 790, 612, 0.5, { growth: 0.8, t });
    A.tree(ctx, DECO.origin, 640, 600, 1.0, { growth: 1.25, t });
    // 子ら
    A.kid(ctx, DECO.e, 560, 668, 0.9, { t, phase: 1 });
    A.kid(ctx, DECO.d, 720, 672, 0.85, { t, phase: 2, face: -1 });
    A.kid(ctx, DECO.b, 640, 690, 0.95, { t, phase: 3 });
    // ほたる
    for (const f of flies) {
      const x = f.x + Math.sin(t * f.sp + f.ph) * 40, y = f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 20;
      const a = 0.4 + Math.sin(t * 2 + f.ph) * 0.35;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, 7);
      gg.addColorStop(0, `rgba(255,250,190,${a})`); gg.addColorStop(1, 'rgba(255,250,190,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
    }
  };

  // =========================================================================
  //  はじまりの語り
  // =========================================================================
  const IS = SC.intro = {};
  const SLIDES = [
    { text: "한때 이 황야에는 물이 돌았다.\n북쪽 끝의 <b>샘</b>이 잠들자 땅이 말랐고, 새싹 일족은 <b>끝자락 언덕</b>에 모여 살고 있다.", art: 'dry' },
    { text: "일족의 아이들은 황야로 <b>여행</b>을 떠난다.\n나를 수 있는 물은 한정되어 있다. <b>물방울</b>을 모으고 물이 떨어지기 전에 언덕으로 돌아오자.", art: 'walk' },
    { text: "여행에서 돌아온 아이는 언덕에 뿌리내려 <b>나무</b>가 된다.\n이웃 나무끼리 <b>열매</b>를 맺고, 그 열매에서 부모의 모습을 닮은 아이가 태어난다.", art: 'tree' },
    { text: "여행 중에 <b>뿌리내린</b> 아이는 황야의 나무가 된다.\n그 그늘은 뒤따르는 아이들이 쉬는 곳이자 이정표가 된다.\n\n북쪽 끝의 샘을 되살리자.", art: 'wild' },
  ];
  let slide = 0, slideT = 0;
  IS.enter = function () {
    slide = 0; slideT = 0;
    AU.setMood('title');
    const ui = G().ui;
    ui.innerHTML = '';
    const box = UI.el('div', 'intro-text');
    ui.appendChild(box);
    const skip = UI.btn("건너뛰기", 'small intro-skip', () => IS.done());
    ui.appendChild(skip);
    const next = UI.btn("다음으로", 'intro-next', () => IS.next());
    ui.appendChild(next);
    show();
  };
  function show() {
    const box = UI.$('.intro-text');
    box.innerHTML = `<div class="it-x">${SLIDES[slide].text.replace(/\n/g, '<br>')}</div><div class="it-dots">${SLIDES.map((s, i) => `<i class="${i === slide ? 'on' : ''}"></i>`).join('')}</div>`;
    box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    slideT = 0;
  }
  IS.next = function () {
    AU.sfx('page');
    if (slide < SLIDES.length - 1) { slide++; show(); } else IS.done();
  };
  IS.done = function () {
    G().setScene('hill', {});
  };
  IS.click = function () { IS.next(); };
  IS.key = function (e) { if (e.key === ' ' || e.key === 'Enter') IS.next(); if (e.key === 'Escape') IS.done(); };
  IS.update = function (dt) { slideT += dt; };
  IS.draw = function (ctx) {
    const t = G().t;
    const art = SLIDES[slide].art;
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, art === 'wild' ? '#bcd6d8' : '#b9d4e2'); sky.addColorStop(0.6, '#f1e2c2'); sky.addColorStop(1, '#e2c08e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#d6b17f';
    ctx.beginPath(); ctx.moveTo(0, 400);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 380 - Math.abs(Math.sin(x * 0.006 + slide) * 50));
    ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
    const k = U.clamp(slideT / 1.2, 0, 1);
    // 絵は、下の文章の枠に隠れないよう、少し上に描く
    ctx.save();
    ctx.translate(0, -130);
    if (art === 'dry') {
      // ひび割れた大地と、眠った泉
      ctx.strokeStyle = 'rgba(120,80,45,0.5)'; ctx.lineWidth = 1.4;
      const rr = U.hrand('crack');
      for (let i = 0; i < 40; i++) {
        let x = rr() * 1280, y = 420 + rr() * 220;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let j = 0; j < 4; j++) { x += (rr() - 0.5) * 50; y += (rr() - 0.5) * 20; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.fillStyle = '#9a7d5a'; ctx.beginPath(); ctx.ellipse(640, 470, 120, 34, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7d6347'; ctx.beginPath(); ctx.ellipse(640, 474, 90, 22, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.fillStyle = '#b8a588'; ctx.beginPath(); ctx.ellipse(640 + Math.cos(a) * 124, 472 + Math.sin(a) * 38, 12, 7, 0, 0, TAU); ctx.fill(); }
      const gl = ctx.createRadialGradient(640, 450, 4, 640, 450, 120);
      gl.addColorStop(0, `rgba(170,230,255,${0.25 + Math.sin(t * 1.5) * 0.08})`); gl.addColorStop(1, 'rgba(170,230,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(640, 450, 120, 0, TAU); ctx.fill();
    } else if (art === 'walk') {
      for (let i = 0; i < 3; i++) {
        const x = 420 + i * 70 + slideT * 30;
        A.kid(ctx, [DECO.e, DECO.d, DECO.c][i], x, 520 + (i === 1 ? -6 : 0), 1.6, { t, phase: i, walk: t * 2 });
      }
      for (let i = 0; i < 5; i++) {
        const x = 720 + i * 90, y = 500 + Math.sin(i * 2) * 30;
        A.dropShape(ctx, x, y - 10 + Math.sin(t * 2 + i) * 3, 9);
      }
    } else if (art === 'tree') {
      A.tree(ctx, DECO.e, 520, 560, 1.1, { growth: 0.95, t });
      A.tree(ctx, DECO.a, 780, 560, 1.1 * Math.max(0.05, U.easeOutBack(k)), { growth: 0.85, t });
      // 実と、生まれた子
      const fx = 650, fy = 400 + Math.sin(t * 2) * 3;
      ctx.fillStyle = '#9fd07a'; ctx.beginPath(); ctx.arc(fx, fy, 16, Math.PI / 2, Math.PI * 1.5); ctx.fill();
      ctx.fillStyle = '#f6efb0'; ctx.beginPath(); ctx.arc(fx, fy, 16, -Math.PI / 2, Math.PI / 2); ctx.fill();
      ctx.strokeStyle = '#f1c540'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(fx, fy, 16, 0, TAU); ctx.stroke();
      if (slideT > 1.2) A.kid(ctx, { id: 'deco_new', traits: ['tendril', 'glow'], looks: { hue: 128, leaf: 'fern', flower: 'blue', eyes: 'sparkle', size: 0.95, pattern: 'freckle' } }, 650, 600, 1.4 * U.clamp((slideT - 1.2) / 0.5, 0.2, 1), { t, happy: true });
    } else {
      A.tree(ctx, DECO.c, 640, 560, 1.2, { growth: 0.9, t });
      for (let i = 0; i < 2; i++) A.kid(ctx, [DECO.d, DECO.b][i], 560 + i * 170, 590, 1.3, { t, phase: i, face: i ? -1 : 1 });
      const gl = ctx.createRadialGradient(640, 250, 4, 640, 250, 200);
      gl.addColorStop(0, 'rgba(200,240,255,0.5)'); gl.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(640, 250, 200, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  // =========================================================================
  //  結末
  // =========================================================================
  const ES = SC.ending = {};
  let et = 0, phase = 'flow', distTo = null, maxD = 1, panelShown = false;
  ES.enter = function (arg) {
    const s = G().S;
    et = 0; panelShown = false;
    phase = arg && arg.final ? 'final' : 'flow';
    AU.setMood('ending');
    W.layout(0, 10, 1280, 700);
    W.setScale(G().pr);
    // すべての霧が晴れる
    for (const c of M.cells) s.map.rev[c.id] = 1;
    W.dirty = true; W.fogDirty = true;
    // 源泉からの距離
    distTo = new Float64Array(M.cells.length).fill(99);
    distTo[M.spring] = 0;
    const q = [M.spring];
    while (q.length) {
      const h = q.shift();
      for (const n of M.cells[h].nb) {
        if (n < 0 || M.cells[n].ch === 'M') continue;
        if (distTo[n] > distTo[h] + 1) { distTo[n] = distTo[h] + 1; q.push(n); }
      }
    }
    maxD = 1; for (const d of distTo) if (d < 99) maxD = Math.max(maxD, d);
    const ui = G().ui;
    ui.innerHTML = '';
    if (phase === 'flow') {
      const cap = UI.el('div', 'end-cap');
      const k = s.kids[s.endKid];
      cap.innerHTML = `<div class="ec-1">물이 되살아났다.</div><div class="ec-2">「${UI.esc(k.words)}」<span> · ${UI.esc(k.name)}</span></div>`;
      ui.appendChild(cap);
      ui.appendChild(UI.btn("다음으로", 'small end-skip', () => toFinal()));
    } else toFinal();
    G().save();
  };
  function toFinal() {
    if (phase === 'final' && panelShown) return;
    phase = 'final';
    et = Math.max(et, 0);
    showPanel();
  }
  function showPanel() {
    panelShown = true;
    const s = G().S;
    const ui = G().ui;
    ui.innerHTML = '';
    const p = UI.el('div', 'end-panel');
    const k = s.kids[s.endKid];
    const all = Object.values(s.kids).filter((x) => !x.ancient);
    const wild = all.filter((x) => x.status === 'wild');
    const hill = all.filter((x) => x.status === 'hill');
    const gens = s.gen;
    p.innerHTML = `<div class="ep-t">${D.TITLE}<span>― ${D.SUBTITLE} ―</span></div>
      <div class="ep-x">${UI.esc(k.name)}가 샘 바닥에 뿌리내리자 잠들어 있던 물이 깨어났다.<br>
      ${wild.length ? "물은 마른 강을 따라 황야 나무의 뿌리를 적시며 끝자락 언덕까지 닿았다.<br>여행 중에 뿌리내린 아이들의 그늘은 이제 푸른 숲의 입구가 되었다." : "물은 마른 강을 따라 황야를 적시며 끝자락 언덕까지 닿았다.<br>여행에서 돌아온 아이들의 나무는 언덕 위에서 그 소리를 듣고 있다."}</div>
      <div class="ep-stats">
        <div><b>${gens}</b><span>세대</span></div>
        <div><b>${s.stats.born + 4}</b><span>태어난 아이</span></div>
        <div><b>${E.hillTotal(s)}</b><span>언덕의 나무</span></div>
        <div><b>${wild.length}</b><span>황야의 나무</span></div>
        <div><b>${s.stats.steps}</b><span>걸은 걸음 수</span></div>
        <div><b>${s.stats.springs}</b><span>연 샘</span></div>
      </div>
      ${wild.length ? `<div class="ep-sec">황야의 나무가 된 아이</div><div class="ep-names">${wild.map((x) => `<span title="${UI.esc(x.words || '')}">${UI.esc(x.name)}</span>`).join('')}</div>` : ''}
      <div class="ep-sec">샘에 뿌리내린 아이</div><div class="ep-names"><span class="spring">${UI.esc(k.name)}</span></div>
      <div class="ep-thanks">플레이해 주셔서 고맙습니다.</div>`;
    const row = UI.el('div', 'row');
    row.appendChild(UI.btn("가계도 보기", 'small', () => UI.book(s, 'tree')));
    row.appendChild(UI.btn("타이틀로", 'small', () => G().setScene('title')));
    row.appendChild(UI.btn("처음부터", '', () => {
      const box = UI.el('div', 'confirm', "<p>이 일족의 기록은 지워집니다.<br>새 일족으로 시작할까요?</p>");
      const m = UI.modal(box, { cls: 'confirm-modal' });
      const r2 = UI.el('div', 'row');
      r2.appendChild(UI.btn("처음부터", '', () => { m.close(); G().newGame(); }));
      r2.appendChild(UI.btn("취소", 'small', () => m.close()));
      box.appendChild(r2);
    }));
    p.appendChild(row);
    ui.appendChild(p);
    requestAnimationFrame(() => p.classList.add('in'));
  }
  ES.click = function () { if (phase === 'flow' && et > 1.5) toFinal(); };
  ES.key = function (e) { if ((e.key === ' ' || e.key === 'Enter') && phase === 'flow') toFinal(); if (e.key === 'Escape' && UI.anyModal()) UI.topModal().close(); };
  ES.update = function (dt) {
    et += dt;
    W.FX.update(dt);
    if (phase === 'flow' && et > 9.5) toFinal();
  };
  ES.draw = function (ctx) {
    const s = G().S;
    const t = G().t;
    if (phase === 'final') { drawFinal(ctx, s, t); return; }
    W.drawTerrain(ctx, s, 1280, 720);
    const wave = et * 3.2;
    const R = W.R;
    for (const c of M.cells) {
      const d = distTo[c.id];
      if (d >= 99 || d > wave) continue;
      const a = U.clamp(wave - d, 0, 1);
      const p = W.center(c.id);
      if (c.ch === '~' || c.ch === '=') {
        ctx.save(); W.hexPath(ctx, p.x, p.y, R, W.K); ctx.fillStyle = `rgba(80,170,210,${0.55 * a})`; ctx.fill(); ctx.restore();
        continue;
      }
      ctx.save();
      W.hexPath(ctx, p.x, p.y, R * 1.01, W.K);
      const river = c.ch === ':' || c.ch === 'U' || c.ch === 'O' || c.ch === 'S';
      ctx.fillStyle = river ? `rgba(90,180,220,${0.8 * a})` : `rgba(130,190,85,${0.72 * a})`;
      ctx.fill();
      if (river) {
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`; ctx.lineWidth = 1.2;
        const o = (t * 20 + c.id * 7) % 20;
        ctx.beginPath(); ctx.moveTo(p.x - 12, p.y - 6 + o * 0.4); ctx.lineTo(p.x + 8, p.y - 4 + o * 0.4); ctx.stroke();
      } else {
        const rr = U.hrand('endf', c.id);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = ['#fff6e0', '#ffd85a', '#f4a3bd', '#bfe0ff'][i];
          ctx.beginPath(); ctx.arc(p.x + (rr() - 0.5) * R * 1.3, p.y + (rr() - 0.5) * R * 0.9, 2 * a, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }
    // 木々
    const spr = [];
    for (const k of Object.values(s.kids)) {
      if (k.status !== 'wild' && k.status !== 'spring') continue;
      const p = W.center(k.hex);
      const d = distTo[k.hex];
      const bloom = U.clamp(wave - d, 0, 1);
      spr.push({ y: p.y, f: () => A.tree(ctx, k, p.x, p.y + 9, 0.42 + 0.12 * bloom, { growth: 0.8 + 0.3 * bloom, t, lush: bloom > 0.5 }) });
    }
    const hp = W.center(M.home);
    spr.push({ y: hp.y - 20, f: () => W.drawHomeHill(ctx, s, t) });
    spr.sort((a, b) => a.y - b.y);
    for (const sp of spr) sp.f();
    // 源泉の光
    const sp = W.center(M.spring);
    const gl = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, 120 + Math.sin(t * 2) * 10);
    gl.addColorStop(0, 'rgba(200,245,255,0.8)'); gl.addColorStop(1, 'rgba(200,245,255,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sp.x, sp.y, 130, 0, TAU); ctx.fill();
    if (Math.random() < 0.3) W.FX.burst(sp.x, sp.y - 10, 2, '#e0f8ff', { speed: 90, life: 1.2, g: 60 });
    W.FX.draw(ctx);
    // 字幕のフェード
    const cap = UI.$('.end-cap');
    if (cap) cap.style.opacity = U.clamp((et - 1.2) / 1, 0, 1);
  };
  function drawFinal(ctx, s, t) {
    // 丘：緑にかこまれた夜明け
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, '#9fc8e4'); sky.addColorStop(0.5, '#f4e4c4'); sky.addColorStop(1, '#f7d7a6');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#8fbf73';
    ctx.beginPath(); ctx.moveTo(0, 330);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 300 - Math.abs(Math.sin(x * 0.009) * 30));
    ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
    // 川
    ctx.strokeStyle = 'rgba(110,190,225,0.9)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(420, 300); ctx.bezierCurveTo(380, 400, 120, 420, 60, 720); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(418, 304); ctx.bezierCurveTo(378, 404, 118, 424, 58, 720); ctx.stroke();
    // 丘と木々
    const g = ctx.createRadialGradient(420, 470, 40, 420, 520, 420);
    g.addColorStop(0, '#b6d987'); g.addColorStop(1, '#6fa04b');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(420, 560, 400, 190, 0, Math.PI, TAU); ctx.lineTo(820, 720); ctx.lineTo(20, 720); ctx.fill();
    const trees = [];
    for (let i = 0; i < s.plots.length; i++) if (s.plots[i]) trees.push({ k: s.kids[s.plots[i]], p: E.HILL.plots[i] });
    trees.sort((a, b) => a.p.r - b.p.r);
    for (const tr of trees) {
      const x = 420 + 40 * Math.sqrt(3) * (tr.p.q + tr.p.r / 2), y = 520 + 40 * 1.5 * 0.5 * tr.p.r;
      A.tree(ctx, tr.k, x, y, tr.k.origin ? 0.5 : 0.4, { growth: 1.1, t, lush: true });
    }
    // 子ら
    const kids = Object.values(s.kids).filter((k) => k.status === 'home' || k.status === 'hill-home' || k.status === 'returned');
    kids.slice(0, 9).forEach((k, i) => {
      const x = 170 + i * 62, y = 680 + (i % 2) * 8;
      A.kid(ctx, k, x, y, 0.8, { t, phase: i, hop: Math.max(0, Math.sin(t * 3 + i)) * 0.4, happy: true });
    });
    // 花びら
    for (let i = 0; i < 30; i++) {
      const x = (i * 97 + t * 30) % 1300 - 10, y = (i * 53 + t * 20) % 720;
      ctx.fillStyle = ['rgba(255,220,230,0.8)', 'rgba(255,250,220,0.8)', 'rgba(220,240,255,0.8)'][i % 3];
      ctx.beginPath(); ctx.ellipse(x, y, 3, 1.6, t + i, 0, TAU); ctx.fill();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
