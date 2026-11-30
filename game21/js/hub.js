// だれと行く？ — ギルド「風見鶏」の広間(拠点)。依頼板・編成・鍛冶屋・記録・帰還の場面・第一章の結末
(function () {
  'use strict';
  const H = {
    st: null, panel: null, selReq: null, pick: [], talk: null, seq: [], pending: null, hoverId: null,
    res: null, count: 0, shopMsg: null, boardScroll: 0, ending: null, confetti: [], lastTalk: {},
  };
  const app = () => window.APP21;
  const HUB = {};

  // ---------- 広間をつくる ----------
  function buildWorld() {
    const { S, D, G } = app();
    const st = S.create(D.HUB, { party: ['riko'] });
    for (const p of D.PEOPLE) {
      if (!p.when(G.prof)) continue;
      st.units.push({ id: p.id, k: p.k, team: 'n', x: p.x, y: p.y, z: 1, hp: 9, mhp: 9, mv: 0, acted: true, frozen: 0, ko: false, face: p.face, name: p.name, rescue: false, found: true });
    }
    // 依頼を終えるごとに、広間がにぎやかになる
    const extra = [];
    if (G.prof.done.m5) extra.push({ k: 'deco', sub: 'flagdeco', x: 11, y: 1, h: 2, col: '#3a7a5a', id: 'flag_m5' });
    if (G.prof.chapterDone) extra.push({ k: 'deco', sub: 'flagdeco', x: 1, y: 1, h: 2, col: '#c84a3a', id: 'flag_end' });
    for (const o of extra) { o.z = 1; st.objs.push(o); }
    return st;
  }
  function refreshDeco() {
    const { R, C, G } = app();
    R.trophies = G.prof.trophies.slice();
    R.rankStar = C.rankInfo(G.prof).star;
    R.boardGlow = C.freshCount(G.prof) > 0;
    R.boardNotes = Math.max(2, Math.min(6, C.board(G.prof).filter(x => x.state === 'open').length + 2));
  }

  HUB.enter = function (res, first) {
    const a = app(); const { G, S, R, A, D } = a;
    G.scene = 'guild';
    G.menu = false; G.help = false; G.loseMenu = false;
    H.st = buildWorld();
    G.st = H.st; G.vs = S.clone(H.st); G.sec = D.HUB;
    G.disp = {}; G.odisp = {}; G.queue = []; G.cur = null; G.busy = false; G.fx = []; G.lines = []; G.pops = []; G.bubbles = []; G.narr = []; G.banner = null; G.caption = null; G.bloom = null; G.poi = [];
    G.sel = 'riko'; R.rot = 0; R.hubPick = true;
    a.resetBox();
    R.resetCache(H.st);
    refreshDeco();
    H.panel = null; H.talk = null; H.seq = []; H.pending = null;
    a.snapCam();
    A.bgm('guild');
    if (res) {
      H.seq.push({ k: 'result', res });
      for (const l of (D.RETURN_SAY[res.req.id] || [])) if (res.first) H.seq.push({ k: 'talk', who: l[0], lines: [l[1]] });
      if (res.rankUp) H.seq.push({ k: 'rank', res });
      for (const j of res.joined) H.seq.push({ k: 'join', who: j });
      if (res.chapter) H.seq.push({ k: 'ending' });
      else if (res.newReqs.length || res.shopNew.length) H.seq.push({ k: 'news', res });
    } else if (first) {
      H.seq.push({ k: 'talk', who: 'dora', lines: ['리코, 오늘부터 정식 모험가네. 축하해', '세 명이 한 조가 우리 규칙이야. 갈드와 세나가 마침 손이 비어 있어'] });
      H.seq.push({ k: 'talk', who: 'mimoza', lines: ['첫 의뢰는 뒤쪽 의뢰 게시판에 붙어 있어. 눌러 봐!', '홀에 있는 사람에게 말을 걸면 여러 가지를 알려 줄 거야'] });
    }
    nextStep();
  };

  function nextStep() {
    const a = app(); const { G, A } = a;
    const s = H.seq.shift();
    if (!s) { H.panel = null; H.talk = null; a.save(); return; }
    if (s.k === 'talk') { H.panel = 'talk'; H.talk = { who: s.who, lines: s.lines, k: 0, t: 0, then: null }; return; }
    if (s.k === 'result') { H.panel = 'result'; H.res = s.res; H.count = 0; H.resT = 0; A.sfx('fanfare'); return; }
    if (s.k === 'rank') { H.panel = 'rank'; H.res = s.res; H.rankT = 0; A.sfx('rank'); refreshDeco(); return; }
    if (s.k === 'join') { H.panel = 'join'; H.joinWho = s.who; H.joinT = 0; A.sfx('win'); return; }
    if (s.k === 'news') { H.panel = 'news'; H.res = s.res; H.newsT = 0; A.sfx('page'); return; }
    if (s.k === 'ending') { H.panel = 'ending'; H.ending = { k: 0, t: 0, final: false }; A.bgm('ending'); for (let i = 0; i < 80; i++) H.confetti.push(confettiBit(true)); return; }
    void G;
  }
  function confettiBit(init) {
    const cols = ['#ffe080', '#ff8a6a', '#8fd45e', '#72cdff', '#c792ff', '#ef8a45'];
    return { x: Math.random() * 1280, y: init ? Math.random() * 720 - 720 : -20, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 80, r: Math.random() * 6, col: cols[(Math.random() * cols.length) | 0] };
  }

  HUB.busy = () => !!H.pending;
  HUB.debug = () => ({ panel: H.panel, pick: H.pick.slice(), selReq: H.selReq, count: H.count, ending: H.ending ? { k: H.ending.k, final: H.ending.final } : null, seq: H.seq.length });
  HUB.camTarget = function () {
    const { R, G } = app();
    const st = G.vs || H.st;
    const [a, b] = R.rawProj(st, 6, 5, 1);
    return [a + 40, b - 30];
  };

  // ---------- 入力 ----------
  HUB.hover = function () {
    const { G, R, S } = app();
    H.hoverId = null;
    if (H.panel || G.busy || H.pending) return;
    const [mx, my] = G.mouse;
    if (G.buttons.some(b => mx >= b.x && my >= b.y && mx < b.x + b.w && my < b.y + b.h)) return;
    const lxp = mx / 2, lyp = my / 2;
    for (let k = R.unitRects.length - 1; k >= 0; k--) {
      const r = R.unitRects[k];
      if (lxp >= r.x && lxp < r.x + r.w && lyp >= r.y && lyp < r.y + r.h) { const u = S.unitById(H.st, r.id); if (u && u.team === 'n') { H.hoverId = u.id; return; } }
    }
    for (let k = (R.objRects || []).length - 1; k >= 0; k--) {
      const r = R.objRects[k];
      if (lxp >= r.x && lxp < r.x + r.w && lyp >= r.y && lyp < r.y + r.h) { H.hoverId = r.id; return; }
    }
  };
  HUB.click = function (x, y) {
    const { G, S, R } = app();
    if (H.panel === 'talk') { talkNext(); return; }
    if (H.panel === 'ending') { endingNext(); return; }
    if (H.panel) return;
    if (G.busy || H.pending) return;
    HUB.hover();
    if (H.hoverId) { approach(H.hoverId); return; }
    const cell = R.pick(H.st, x / 2, y / 2);
    if (cell) {
      const p = S.plan(H.st, 'riko', { k: 'move', x: cell[0], y: cell[1] });
      if (p.ok) walk(p);
    }
  };
  HUB.back = function () {
    if (H.panel === 'party') { H.panel = 'board'; return; }
    if (H.panel && !['talk', 'result', 'rank', 'join', 'news', 'ending'].includes(H.panel)) H.panel = null;
  };
  HUB.key = function (k) {
    const { G, A } = app();
    if (k === 'm' || k === 'M') { G.opt.on = !G.opt.on; A.setOn(G.opt.on); app().saveOpt(); return; }
    if (H.panel === 'talk') { if (k === ' ' || k === 'Enter') talkNext(); return; }
    if (H.panel === 'ending') { if (k === ' ' || k === 'Enter') endingNext(); return; }
    if (['result', 'rank', 'join', 'news'].includes(H.panel)) { if (k === ' ' || k === 'Enter') { if (H.panel === 'result' && H.count < 1) H.count = 1; else nextStep(); } return; }
    if (k === 'Escape') { if (H.panel) HUB.back(); else H.panel = 'menu'; return; }
    if (!H.panel && (k === 'b' || k === 'B')) openBoard();
  };

  function walk(p, then) {
    const { G, S, queue } = app();
    const prev = S.clone(H.st);
    const evs = S.apply(H.st, p);
    G.vs = prev;
    H.pending = then || null;
    queue(evs);
    if (!evs.length) HUB.idle();
  }
  // 人や物のそばまで歩いてから、話す・ひらく
  function approach(id) {
    const { S } = app();
    const st = H.st;
    const u = S.unitById(st, id), o = u ? null : S.objById(st, id);
    const ent = u || o;
    if (!ent) return;
    const me = S.unitById(st, 'riko');
    const dist = S.reach(st, me, { ignoreUnits: true });
    let best = null, bc = 1e9;
    for (const [dx, dy] of S.DIRS) {
      const x = ent.x + dx, y = ent.y + dy;
      if (!S.inside(st, x, y)) continue;
      const i = S.idx(st, x, y);
      if (!dist.has(i) || !S.surface(st, x, y).stand || (S.unitAt(st, x, y) && !(x === me.x && y === me.y))) continue;
      if (dist.get(i).c < bc) { bc = dist.get(i).c; best = [x, y]; }
    }
    const then = () => interact(id);
    if (!best) { then(); return; }
    if (best[0] === me.x && best[1] === me.y) { me.face = S.faceTo(me.x, me.y, ent.x, ent.y, me.face); then(); return; }
    const p = S.plan(st, 'riko', { k: 'move', x: best[0], y: best[1] });
    if (p.ok) walk(p, () => { const m = S.unitById(H.st, 'riko'); m.face = S.faceTo(m.x, m.y, ent.x, ent.y, m.face); then(); });
    else then();
  }
  HUB.idle = function () {
    const { G, S } = app();
    G.vs = S.clone(H.st); G.disp = {}; G.odisp = {};
    const f = H.pending; H.pending = null;
    if (f) f();
  };
  function interact(id) {
    const { D, A } = app();
    A.sfx('select', { f: 700 });
    if (id === 'board' || id === 'counter1' || id === 'counter2') { if (id !== 'board') return talkTo('mimoza', () => openBoard()); return openBoard(); }
    if (id === 'shelf') { H.panel = 'records'; return; }
    if (id === 'anvil' || id === 'tonbo') return talkTo('tonbo', () => { H.panel = 'shop'; H.shopMsg = null; });
    if (id === 'desk') return talkTo('dora');
    if (id === 'hearth') return talkTo('narr', null, ['벽난로 불이 탁탁 튄다. 선반 위의 물건이 불빛에 반짝인다']);
    if (id === 'banner') return talkTo('narr', null, ['길드의 깃발. 리코 패의 별 수만큼 금별이 수놓여 있다']);
    if (id === 'barrel') return talkTo('narr', null, ['사과술 통. 모험 전에 마시는 건 도라가 금지했다']);
    if (id === 'mimoza') return talkTo('mimoza', () => openBoard());
    const P = D.PEOPLE.find(p => p.id === id);
    if (P) return talkTo(P.hero || P.id);
  }
  function talkTo(key, then, lines) {
    const { D, G } = app();
    if (!lines) {
      const list = D.TALK[key] || [];
      const ent = list.find(e => e.when(G.prof));
      lines = ent ? ent.text : ['……'];
    }
    const who = key;
    H.panel = 'talk';
    H.talk = { who, lines, k: 0, t: 0, then };
  }
  function talkNext() {
    const t = H.talk; if (!t) return;
    if (t.t < 0.25) return;
    if (t.k < t.lines.length - 1) { t.k++; t.t = 0; app().A.sfx('click'); return; }
    const then = t.then;
    H.talk = null; H.panel = null;
    if (H.seq.length) { nextStep(); return; }
    if (then) then();
  }
  function openBoard() {
    const { G, C } = app();
    H.panel = 'board';
    const list = C.board(G.prof);
    const fresh = list.find(x => x.fresh);
    H.selReq = (fresh || list.find(x => x.state === 'open') || list[0] || {}).r ? (fresh || list.find(x => x.state === 'open') || list[0]).r.id : null;
  }

  HUB.update = function (dt) {
    if (H.talk) H.talk.t += dt;
    if (H.panel === 'result') { H.resT += dt; if (H.resT > 0.4) { const before = H.count; H.count = Math.min(1, H.count + dt * 1.2); if (Math.floor(before * 10) !== Math.floor(H.count * 10) && H.count < 1) app().A.sfx('coin'); } }
    if (H.panel === 'rank') H.rankT += dt;
    if (H.panel === 'join') H.joinT += dt;
    if (H.panel === 'news') H.newsT += dt;
    if (H.ending) H.ending.t += dt;
    for (const c of H.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 4; }
    H.confetti = H.confetti.filter(c => c.y < 760);
    if (H.panel === 'ending' && H.confetti.length < 60) H.confetti.push(confettiBit(false));
  };

  // ---------- 描く ----------
  HUB.draw = function () {
    const a = app(); const { G, ctx, txt, button, C, S } = a;
    if (!G.vs) return;
    const hi = {};
    if (H.hoverId) hi[H.hoverId] = '#ffffff';
    if (H.hoverId) { const u = S.unitById(G.vs, H.hoverId); if (u) { const d = G.disp[u.id] || (G.disp[u.id] = { x: u.x, y: u.y, z: u.z, tmp: true }); d.ring = '#ffffff'; } }
    a.drawWorld(G.vs, a.D.HUB, { hi, focus: null });
    for (const id in G.disp) { if (G.disp[id].tmp) delete G.disp[id]; else delete G.disp[id].ring; }
    // 人の名前(指しているとき)
    if (H.hoverId && !H.panel) {
      const u = S.unitById(G.vs, H.hoverId), o = u ? null : S.objById(G.vs, H.hoverId);
      const ent = u || o;
      if (ent) {
        const label = u ? (u.name + (personRole(u.id) ? ' (' + personRole(u.id) + ')' : '')) : objLabel(o);
        const [sx, sy] = a.toScreen(ent.x, ent.y, (ent.z || 1) + (u ? 3.6 : 4.2));
        const w = label.length * 17 + 24;
        a.panel(sx - w / 2, sy - 34, w, 34, 0.9);
        txt(label, sx, sy - 11, 16, '#ffe9a0', 'center');
      }
    }
    // 依頼板の「！」
    if (C.freshCount(G.prof) > 0 && !H.panel) {
      const o = S.objById(G.vs, 'board');
      const [sx, sy] = a.toScreen(o.x, o.y, 6.2);
      txt('！', sx, sy - 14 + Math.sin(G.t * 6) * 5, 34, '#ffe680', 'center');
      txt('새 의뢰 ' + C.freshCount(G.prof), sx + 76, sy + 10, 15, '#ffe680', 'center');
    }
    drawTopBar();
    if (!H.panel || H.panel === 'menu') {
      const fresh = C.freshCount(G.prof);
      button('h_board', '의뢰 게시판 B', 1280 - 16 - 150, 76, 150, 46, openBoard, { pulse: fresh > 0, size: 18 });
      button('h_shop', '대장장이', 1280 - 16 - 150, 130, 150, 46, () => talkTo('tonbo', () => { H.panel = 'shop'; H.shopMsg = null; }), { size: 18 });
      button('h_rec', '기록', 1280 - 16 - 150, 184, 150, 46, () => { H.panel = 'records'; }, { size: 18 });
      txt('사람이나 의뢰 게시판을 누르면 곁으로 가서 이야기한다', 24, 700, 15, '#a8a0c8', 'left', 'normal');
    }
    if (H.panel === 'board') drawBoard();
    if (H.panel === 'party') drawParty();
    if (H.panel === 'shop') drawShop();
    if (H.panel === 'records') drawRecords();
    if (H.panel === 'talk') drawTalk();
    if (H.panel === 'result') drawResult();
    if (H.panel === 'rank') drawRank();
    if (H.panel === 'join') drawJoin();
    if (H.panel === 'news') drawNews();
    if (H.panel === 'menu') drawMenu();
    if (H.panel === 'ending') drawEnding();
    for (const c of H.confetti) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.col; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
  };
  function personRole(id) { const P = app().D.PEOPLE.find(p => p.id === id); return P && P.role; }
  function objLabel(o) { return { board: '의뢰 게시판', shelf: '장식 선반(기록)', counter: '접수대', desk: '길드 마스터의 책상', hearth: '벽난로', anvil: '대장간', banner: '길드의 깃발', barrel: '통', table: '탁자', flagdeco: '깃발' }[o.sub] || ''; }

  function drawTopBar() {
    const a = app(); const { G, txt, C, ctx } = a;
    const p = G.prof;
    txt('바람개비 길드', 22, 38, 24, '#f4ecd8');
    const rk = C.rankInfo(p), nx = C.nextRank(p);
    txt('★'.repeat(rk.star) + '☆'.repeat(Math.max(0, 4 - rk.star)) + '　' + rk.name, 24, 66, 18, '#e8c860', 'left');
    if (nx) {
      const prev = rk.merit, frac = Math.min(1, (p.merit - prev) / (nx.merit - prev));
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(220, 54, 160, 12);
      ctx.fillStyle = '#e8c860'; ctx.fillRect(220, 54, 160 * frac, 12);
      txt('다음 별까지 공적 ' + (nx.merit - p.merit), 390, 66, 14, '#c8c0e0', 'left', 'normal');
    }
    txt('은화 ' + p.coins, 24, 94, 18, '#ffe6a0', 'left');
    const mm = Math.floor(p.time / 60);
    txt('동료 ' + (p.roster.length + 1) + '명　지금까지 ' + mm + '분', 140, 94, 14, '#a8a0c8', 'left', 'normal');
    const bx = 1280 - 16;
    a.button('h_menu', '≡', bx - 44, 12, 44, 40, () => { H.panel = H.panel === 'menu' ? null : 'menu'; });
    a.button('h_sound', G.opt.on ? '♪' : '×', bx - 96, 12, 44, 40, () => { G.opt.on = !G.opt.on; a.A.setOn(G.opt.on); a.saveOpt(); });
  }

  // ---------- 依頼板 ----------
  function drawBoard() {
    const a = app(); const { G, txt, panel, button, wrap, C, D, ctx, S } = a;
    ctx.fillStyle = 'rgba(4,3,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(60, 60, 1160, 610, 0.95, '#b88a5a');
    txt('의뢰 게시판', 100, 104, 28, '#f4ecd8');
    txt('의뢰를 고르고 "누구와 갈까?"에서 동행할 둘을 정한다', 220, 102, 15, '#c8c0e0', 'left', 'normal');
    const list = C.board(G.prof);
    let y = 128;
    for (const it of list) {
      const r = it.r, sel = H.selReq === r.id;
      const x = 90, w = 420, h = 64;
      ctx.fillStyle = sel ? 'rgba(244,236,216,0.97)' : it.state === 'done' ? 'rgba(200,192,176,0.75)' : 'rgba(232,222,196,0.92)';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = sel ? '#e8c860' : '#8a6a4a'; ctx.lineWidth = sel ? 3 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.fillStyle = '#c03a2a'; ctx.fillRect(x + w / 2 - 3, y - 3, 6, 6);
      ctx.font = 'bold 19px ' + a.FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#2a2236'; ctx.fillText(r.title, x + 14, y + 26);
      ctx.font = '14px ' + a.FONT; ctx.fillStyle = '#5a4a3a'; ctx.fillText(r.kind + '　' + '★'.repeat(r.stars) + '　의뢰인: ' + r.client, x + 14, y + 50);
      if (it.fresh) { ctx.fillStyle = '#c03a2a'; ctx.fillRect(x + w - 64, y + 8, 54, 22); ctx.font = 'bold 14px ' + a.FONT; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('NEW', x + w - 37, y + 24); }
      if (it.state === 'done') { ctx.font = 'bold 16px ' + a.FONT; ctx.fillStyle = '#3a7a4a'; ctx.textAlign = 'right'; ctx.fillText('완료', x + w - 14, y + 26); }
      G.buttons.push({ key: 'req_' + r.id, label: r.title, x, y, w, h, fn: () => { H.selReq = r.id; } });
      y += h + 10;
    }
    if (G.prof.chapterDone) {
      const T = D.TEASER, x = 90, w = 420, h = 64;
      ctx.fillStyle = 'rgba(120,110,140,0.6)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#a89cc8'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.setLineDash([]);
      ctx.font = 'bold 19px ' + a.FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#e8e0f8'; ctx.fillText(T.title, x + 14, y + 26);
      ctx.font = '14px ' + a.FONT; ctx.fillStyle = '#d0c8e8'; ctx.fillText(T.kind + '　(준비 중)', x + 14, y + 50);
      G.buttons.push({ key: 'req_ch2', label: T.title, x, y, w, h, fn: () => { H.selReq = 'ch2'; } });
    }
    // 詳しく
    const dx = 540, dw = 650;
    if (H.selReq === 'ch2') {
      const T = D.TEASER;
      txt(T.title, dx, 160, 26, '#e8e0f8');
      wrap(T.text, 34).forEach((l, k) => txt(l, dx, 204 + k * 26, 18, '#d8d0f0', 'left', 'normal'));
    } else if (H.selReq) {
      const r = D.req(H.selReq), state = C.reqState(G.prof, r);
      G.prof.seenReq[r.id] = true;
      txt(r.title, dx, 160, 26, '#f4ecd8');
      txt(r.kind + '　' + r.area + '　' + '★'.repeat(r.stars), dx, 188, 16, '#e8c860', 'left', 'normal');
      let yy = 222;
      wrap('「' + r.text + '」', 36).forEach((l, k) => { txt(l, dx, yy, 17, '#e8e0f8', 'left', 'normal'); yy += 24; });
      yy += 10;
      txt('목적', dx, yy, 16, '#ffe08a'); txt(r.goal, dx + 60, yy, 16, '#f4ecd8', 'left', 'normal'); yy += 28;
      txt('볼거리', dx, yy, 16, '#ffe08a'); txt(r.features.join(', '), dx + 80, yy, 16, '#f4ecd8', 'left', 'normal'); yy += 28;
      txt('단서', dx, yy, 16, '#ffe08a'); txt(r.need, dx + 80, yy, 16, '#bfe0ff', 'left', 'normal'); yy += 28;
      const rw = r.reward;
      txt('보상', dx, yy, 16, '#ffe08a');
      txt(state === 'done' ? '은화 ' + Math.round(rw.coins / 4) + '(2회째부터는 적음. 공적 없음)' : '은화 ' + rw.coins + (rw.perSack ? '(+지킨 쌀가마 한 가마마다 ' + rw.perSack + ')' : '') + '　공적 +' + rw.merit + (rw.item ? '　' + D.ITEM[rw.item] : ''), dx + 60, yy, 16, '#ffe6a0', 'left', 'normal'); yy += 32;
      // 編成の記録
      if (!r.fixed) {
        txt('공략한 편성', dx, yy, 16, '#ffe08a');
        const log = G.prof.partyLog[r.id] || [];
        const combos = [['gard', 'sena'], ['gard', 'tobi'], ['sena', 'tobi']].filter(c => c.every(id => G.prof.roster.includes(id)));
        let xx = dx + 120;
        for (const c of combos) {
          const key = c.slice().sort().join('+');
          const ok = log.includes(key);
          const lab = c.map(id => S.HERO[id].name).join('＋');
          txt((ok ? '✓ ' : '・ ') + lab, xx, yy, 15, ok ? '#a8ffb0' : '#8a84a8', 'left', ok ? 'bold' : 'normal');
          xx += lab.length * 16 + 40;
        }
        yy += 28;
      }
      const lab = state === 'done' ? '다시 받기(누구와 갈까?)' : '이 의뢰 받기(누구와 갈까?)';
      button('take', lab, dx, 590, 400, 54, () => openParty(r.id), { pulse: state !== 'done', size: 19, bg: 'rgba(110,80,30,0.95)' });
    }
    button('closeboard', '닫기', 1050, 590, 140, 54, () => { H.panel = null; });
  }

  // ---------- だれと行く？ ----------
  function openParty(reqId) {
    const { G, D } = app();
    const r = D.req(reqId);
    H.panel = 'party'; H.selReq = reqId;
    const roster = G.prof.roster;
    if (r.fixed || roster.length <= 2) H.pick = roster.slice(0, 2);
    else {
      const lp = G.prof.lastParty.filter(id => roster.includes(id));
      H.pick = lp.length === 2 ? lp.slice() : roster.slice(0, 2);
    }
  }
  function togglePick(id) {
    const { A } = app();
    const i = H.pick.indexOf(id);
    if (i >= 0) { H.pick.splice(i, 1); A.sfx('select', { f: 330 }); return; }
    if (H.pick.length >= 2) H.pick.shift();
    H.pick.push(id);
    A.sfx('select', { f: { gard: 440, sena: 880, tobi: 550 }[id] || 600 });
  }
  function drawParty() {
    const a = app(); const { G, txt, panel, button, wrap, D, S, SP, ctx } = a;
    const r = D.req(H.selReq);
    ctx.fillStyle = 'rgba(4,3,12,0.6)'; ctx.fillRect(0, 0, 1280, 720);
    panel(60, 50, 1160, 630, 0.95, '#8fd45e');
    txt('누구와 갈까?', 100, 100, 32, '#f6eed8');
    txt(r.title + '　―　' + r.goal, 330, 98, 17, '#e8c860', 'left', 'normal');
    // リコ(いつも行く)
    const card = (id, x, y, on, lock, fixed) => {
      const w = 250, h = 300;
      const col = S.HERO[id].color;
      ctx.fillStyle = on ? 'rgba(48,40,80,0.97)' : 'rgba(26,22,44,0.92)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = on ? col : 'rgba(170,160,210,0.35)'; ctx.lineWidth = on ? 4 : 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      if (on && !fixed) { ctx.strokeStyle = `rgba(255,233,160,${0.3 + 0.3 * Math.sin(G.t * 4)})`; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6); }
      const fr = SP.frame(id, 0, on ? 'act' : 'idle');
      ctx.imageSmoothingEnabled = false;
      if (fr) { ctx.globalAlpha = lock ? 0.35 : 1; ctx.drawImage(fr.c, x + w / 2 - fr.w * 2.5, y + 18 + (on ? Math.round(Math.sin(G.t * 5) * 2) : 0), fr.w * 5, fr.h * 5); ctx.globalAlpha = 1; }
      txt(S.HERO[id].name, x + w / 2, y + 152, 24, on ? '#fff' : '#cfc8e8', 'center');
      txt(S.HERO[id].role + '　「' + S.HERO[id].verbName + '」', x + w / 2, y + 178, 15, col, 'center');
      const hpb = a.C.rankIndex(G.prof.merit);
      txt('체력 ' + (S.HERO[id].hp + hpb) + '　이동 ' + S.HERO[id].mov, x + w / 2, y + 200, 14, '#c8c0e0', 'center', 'normal');
      const gear = D.SHOP.filter(s => s.who === id && G.prof.up[s.id]).map(s => s.name).concat(id === 'riko' && G.prof.up.rope2 ? ['긴 갈고리 밧줄'] : []);
      if (gear.length) txt(gear.join(', '), x + w / 2, y + 220, 13, '#ffe6a0', 'center', 'normal');
      const say = id === 'riko' ? (fixed ? '나는 언제나 가!' : '') : (r.say && r.say[id]) || '';
      if (say && (on || id !== 'riko')) {
        const ls = wrap(say, 13);
        ls.slice(0, 3).forEach((l, k) => txt(l, x + 14, y + 246 + k * 19, 14, on ? '#f4ecd8' : '#a8a0c8', 'left', 'normal'));
      }
      if (fixed) txt('주인공·언제나 동행', x + w / 2, y + h - 10, 13, '#8fd45e', 'center', 'normal');
    };
    card('riko', 90, 130, true, false, true);
    const all = ['gard', 'sena', 'tobi'];
    all.forEach((id, k) => {
      const x = 360 + k * 270, y = 130;
      const have = G.prof.roster.includes(id);
      if (!have) {
        ctx.fillStyle = 'rgba(20,18,34,0.85)'; ctx.fillRect(x, y, 250, 300);
        ctx.strokeStyle = 'rgba(170,160,210,0.25)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(x + 1, y + 1, 248, 298); ctx.setLineDash([]);
        txt('？', x + 125, y + 150, 60, '#4a4468', 'center');
        txt('아직 만나지 못함', x + 125, y + 200, 15, '#6a6488', 'center', 'normal');
        return;
      }
      const on = H.pick.includes(id);
      card(id, x, y, on, false, false);
      if (!r.fixed && G.prof.roster.length > 2) G.buttons.push({ key: 'pick_' + id, label: S.HERO[id].name, x, y, w: 250, h: 300, fn: () => togglePick(id) });
    });
    // この編成でできること
    const v = a.C.verbsOf(H.pick);
    const names = { push: '밀기', freeze: '얼리기', blast: '발파', shoot: '쏘기', rope: '갈고리 밧줄' };
    const can = ['shoot', 'rope', 'push', 'freeze', 'blast'].filter(k => v.has(k)).map(k => names[k]);
    const cant = ['push', 'freeze', 'blast'].filter(k => !v.has(k)).map(k => names[k]);
    txt('이 셋이 할 수 있는 일:' + can.join(', '), 90, 470, 18, '#a8ffb0', 'left');
    if (cant.length && G.prof.roster.length > 2) txt('할 수 없는 일:' + cant.join(', '), 90, 498, 16, '#ffb0a0', 'left', 'normal');
    txt('단서:' + r.need, 90, 526, 16, '#bfe0ff', 'left', 'normal');
    if (r.fixed) txt('이 의뢰는 지금 길드에서 손이 빈 둘이 동행한다(동료가 늘면 여기서 고를 수 있다)', 90, 554, 15, '#a8a0c8', 'left', 'normal');
    else if (G.prof.roster.length > 2) txt('카드를 눌러 동행할 둘을 고른다(현재 ' + H.pick.length + ' / 2명)', 90, 554, 15, '#c8c0e0', 'left', 'normal');
    button('depart', '출발!', 840, 600, 220, 60, () => {
      if (H.pick.length !== 2) return;
      G.prof.lastParty = H.pick.slice();
      H.panel = null;
      a.startMission(H.selReq, H.pick.slice());
    }, { pulse: H.pick.length === 2, size: 24, bg: 'rgba(60,110,50,0.95)', off: H.pick.length !== 2 });
    button('backboard', '돌아가기', 1080, 600, 120, 60, () => { H.panel = 'board'; });
  }

  // ---------- 鍛冶屋 ----------
  function drawShop() {
    const a = app(); const { G, txt, panel, button, wrap, C, S, SP, ctx, A } = a;
    ctx.fillStyle = 'rgba(4,3,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(140, 70, 1000, 580, 0.95, '#9aa6ba');
    txt('톤보의 대장간', 180, 116, 28, '#f4ecd8');
    txt('은화 ' + G.prof.coins, 1100, 116, 22, '#ffe6a0', 'right');
    const list = C.shop(G.prof);
    let y = 150;
    if (!list.length) txt('"아직 만들 수 있는 물건이 없군. 의뢰를 해내고 다시 와"', 180, 200, 18, '#e8e0f8', 'left', 'normal');
    for (const it of list) {
      const s = it.s, x = 180, w = 920, h = 92;
      ctx.fillStyle = it.owned ? 'rgba(40,60,44,0.9)' : 'rgba(34,30,54,0.92)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = it.owned ? '#7ac88a' : 'rgba(170,160,210,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      const fr = SP.frame(s.who, 0, 'idle');
      if (fr) { ctx.imageSmoothingEnabled = false; ctx.drawImage(fr.c, x + 14, y + 10, fr.w * 3, Math.min(72, fr.h * 3)); }
      txt(s.name, x + 80, y + 32, 21, '#f4ecd8');
      txt(S.HERO[s.who].name + '의 도구', x + 80 + s.name.length * 22 + 14, y + 31, 15, S.HERO[s.who].color, 'left', 'normal');
      wrap(s.text, 40).slice(0, 2).forEach((l, k) => txt(l, x + 80, y + 58 + k * 21, 16, '#d8d0f0', 'left', 'normal'));
      if (it.owned) txt('단련 완료', x + w - 24, y + 52, 18, '#a8ffb0', 'right');
      else button('buy_' + s.id, '은화 ' + s.cost + ' 들여 단련', x + w - 230, y + 22, 210, 48, () => {
        const r = C.buy(G.prof, s.id);
        if (r.ok) { A.sfx('rank'); H.shopMsg = { text: '「' + s.name + ', 완성됐다! ' + S.HERO[s.who].name + '에게 건네 두지」', t: G.t }; a.save(); }
        else { A.sfx('deny'); H.shopMsg = { text: r.why, t: G.t }; }
      }, { off: !it.afford, size: 17 });
      if (!it.member && !it.owned) txt('(아직 동료가 아님)', x + w - 240, y + 84, 13, '#a8a0c8', 'left', 'normal');
      y += h + 12;
    }
    if (H.shopMsg && G.t - H.shopMsg.t < 4) txt(H.shopMsg.text, 640, 600, 18, '#ffe9a0', 'center');
    else txt('단련한 도구는 다음 의뢰부터 바로 쓸 수 있다. 은화는 의뢰 보상과 지도의 보물 상자에서 얻는다', 640, 600, 15, '#a8a0c8', 'center', 'normal');
    button('closeshop', '닫기', 980, 612, 140, 30, () => { H.panel = null; }, { size: 16 });
  }

  // ---------- 記録(飾り棚) ----------
  function drawRecords() {
    const a = app(); const { G, txt, panel, button, D, S, SP, ctx } = a;
    ctx.fillStyle = 'rgba(4,3,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(100, 50, 1080, 620, 0.95, '#e8c860');
    txt('리코의 의뢰첩', 140, 96, 28, '#f4ecd8');
    const p = G.prof;
    txt('달성한 의뢰 ' + Object.keys(p.done).length + ' / ' + D.REQUESTS.length + '　전투 ' + p.stats.fights + '회　연계 ' + p.stats.combos + '회', 140, 130, 16, '#d8d0f0', 'left', 'normal');
    // 飾り棚
    txt('장식 선반', 140, 170, 18, '#ffe08a');
    const tr = Object.keys(D.TROPHY);
    tr.forEach((id, k) => {
      const have = p.trophies.includes(id);
      const x = 140 + (k % 3) * 330, y = 196 + ((k / 3) | 0) * 34;
      txt((have ? '◆ ' : '◇ ') + (have ? D.TROPHY[id].name : '???'), x, y, 16, have ? '#ffe6a0' : '#6a6488', 'left', have ? 'bold' : 'normal');
      if (have) txt(D.TROPHY[id].from, x + 22, y + 17, 12, '#a8a0c8', 'left', 'normal');
    });
    // 仲間ごとの働き
    txt('동료의 활약', 140, 290, 18, '#ffe08a');
    ['riko'].concat(p.roster).forEach((id, k) => {
      const x = 140 + k * 250, y = 310;
      const fr = SP.frame(id, 0, 'idle');
      if (fr) { ctx.imageSmoothingEnabled = false; ctx.drawImage(fr.c, x, y, fr.w * 3, Math.min(66, fr.h * 3)); }
      txt(S.HERO[id].name, x + 54, y + 22, 18, S.HERO[id].color);
      txt(S.HERO[id].verbName + ' ' + (p.stats.acts[id] || 0) + '회', x + 54, y + 44, 14, '#ddd', 'left', 'normal');
      txt('쓰러뜨린 적 ' + (p.stats.kills[id] || 0), x + 54, y + 64, 14, '#ddd', 'left', 'normal');
    });
    txt('명장면', 140, 420, 18, '#ffe08a');
    const ms = (p.moments || []).slice(0, 5);
    if (!ms.length) txt('(의뢰를 해내면 여기에 남는다)', 160, 446, 15, '#8a84a8', 'left', 'normal');
    ms.forEach((m, k) => {
      const r = D.req(m.req);
      let xx = 160;
      for (const id of m.who) { ctx.fillStyle = (S.HERO[id] || { color: '#bbb' }).color; ctx.fillRect(xx, 436 + k * 40, 12, 12); xx += 16; }
      txt((r ? r.title : '') + '：' + m.who.map(w => (S.HERO[w] || {}).name || '').join(', ') + (m.who.length > 1 ? ' 연계' : ''), xx + 6, 448 + k * 40, 15, '#e8e0f8', 'left', 'bold');
      txt('　' + m.text + (m.cells ? ' (' + m.cells + '칸 길)' : '') + (m.kills ? ' (' + m.kills + '마리)' : ''), 170, 467 + k * 40, 14, '#cfc8e8', 'left', 'normal');
    });
    button('closerec', '닫기', 1020, 620, 140, 40, () => { H.panel = null; });
  }

  // ---------- 話す ----------
  function portraitKind(who) {
    const { D } = app();
    if (who === 'narr') return null;
    const P = D.PEOPLE.find(p => p.id === who || p.hero === who);
    return P ? P.k : who;
  }
  function drawTalk() {
    const a = app(); const { G, txt, panel, wrap, SP, ctx } = a;
    const t = H.talk;
    const who = t.who;
    const x = 160, y = 470, w = 960, h = 190;
    panel(x, y, w, h, 0.95, a.colorOf(who));
    const kind = portraitKind(who);
    const fr = kind && SP.frame(kind, 0, 'idle');
    if (fr) { ctx.imageSmoothingEnabled = false; ctx.drawImage(fr.c, x + 24, y + 24, fr.w * 6, Math.min(150, fr.h * 6)); }
    const tx = fr ? x + 140 : x + 40;
    if (who !== 'narr') txt(a.nameOf(who), tx, y + 44, 22, a.colorOf(who));
    const lines = wrap(t.lines[t.k], 36);
    const vis = Math.floor(Math.min(1, t.t * 3) * 999);
    let n = 0;
    lines.forEach((l, k) => { const s = l.slice(0, Math.max(0, vis - n)); n += l.length; txt(s, tx, y + 84 + k * 30, 20, '#f4ecd8', 'left', 'normal'); });
    txt((t.k + 1) + ' / ' + t.lines.length + '　클릭하면 다음으로 ▶', x + w - 20, y + h - 16, 14, '#a8a0c8', 'right', 'normal');
    void G;
  }

  // ---------- 帰還の場面 ----------
  function drawResult() {
    const a = app(); const { G, txt, panel, button, D, ctx, S } = a;
    const r = H.res;
    ctx.fillStyle = 'rgba(4,3,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(290, 90, 700, 520, 0.96, '#e8c860');
    txt(r.first ? '의뢰 달성!' : '의뢰 달성(2회째)', 640, 150, 38, '#ffe08a', 'center');
    txt(r.req.title + '　―　' + r.req.client, 640, 186, 18, '#e8e0f8', 'center', 'normal');
    const c = H.count;
    let y = 240;
    const row = (label, val, col) => { txt(label, 360, y, 20, '#e8e0f8', 'left', 'normal'); txt(val, 920, y, 22, col || '#ffe6a0', 'right'); y += 40; };
    row('보상', '은화 ' + Math.round(r.coins * c));
    if (r.found) row('지도에서 찾은 은화', '은화 ' + Math.round(r.found * c));
    if (r.sackBonus) row('지킨 쌀가마 사례', '은화 ' + Math.round(r.sackBonus * c));
    if (r.merit) row('공적', '+' + r.merit, '#e8c860');
    for (const it of r.items) row('손에 넣음', D.ITEM[it] || it, '#bfe0ff');
    if (r.trophy) row('길드 장식 선반에', D.TROPHY[r.trophy].name, '#ffd0a0');
    ctx.fillStyle = 'rgba(232,200,96,0.4)'; ctx.fillRect(360, y - 22, 560, 1);
    txt('현재 은화', 360, y + 14, 18, '#c8c0e0', 'left', 'normal'); txt(String(G.prof.coins - Math.round((r.coins + r.found + r.sackBonus) * (1 - c))), 920, y + 14, 24, '#ffe6a0', 'right');
    const party = (G.prof.done[r.req.id] || {}).party || [];
    txt('동행: 리코, ' + party.map(id => S.HERO[id].name).join(', '), 640, 560, 16, '#a8a0c8', 'center', 'normal');
    if (c >= 1) button('resnext', '다음으로', 560, 580, 160, 44, nextStep, { pulse: true });
  }
  function drawRank() {
    const a = app(); const { txt, panel, button, ctx } = a;
    const r = H.res.rankUp;
    ctx.fillStyle = 'rgba(4,3,12,0.6)'; ctx.fillRect(0, 0, 1280, 720);
    const p = Math.min(1, H.rankT * 2);
    panel(340, 170, 600, 360, 0.96, '#e8c860');
    txt('랭크가 올랐다!', 640, 230, 34, '#ffe08a', 'center');
    ctx.globalAlpha = p;
    txt('★'.repeat(r.to.star), 640, 310, 54 + Math.round(Math.sin(H.rankT * 6) * 2), '#e8c860', 'center');
    ctx.globalAlpha = 1;
    txt('「' + r.from.name + '」에서 「' + r.to.name + '」(으)로', 640, 368, 22, '#f4ecd8', 'center', 'normal');
    txt('동료 모두의 체력 +1. 어려운 의뢰가 들어오게 된다', 640, 410, 17, '#a8ffb0', 'center', 'normal');
    txt('길드의 깃발에 별이 하나 수놓였다', 640, 440, 16, '#c8c0e0', 'center', 'normal');
    if (H.rankT > 0.8) button('ranknext', '다음으로', 560, 470, 160, 44, nextStep, { pulse: true });
  }
  function drawJoin() {
    const a = app(); const { txt, panel, button, ctx, S, SP } = a;
    const id = H.joinWho;
    ctx.fillStyle = 'rgba(4,3,12,0.6)'; ctx.fillRect(0, 0, 1280, 720);
    panel(300, 120, 680, 470, 0.96, S.HERO[id].color);
    txt(S.HERO[id].name + '(이)가 길드의 동료가 되었다!', 640, 176, 30, '#ffe08a', 'center');
    const fr = SP.frame(id, Math.floor(H.joinT * 1.2) % 2 ? 0 : 1, H.joinT % 1 < 0.5 ? 'idle' : 'act');
    if (fr) { ctx.imageSmoothingEnabled = false; ctx.drawImage(fr.c, 640 - fr.w * 3.5, 200, fr.w * 7, fr.h * 7); }
    txt(S.HERO[id].role + '　「' + S.HERO[id].verbName + '」', 640, 372, 20, S.HERO[id].color, 'center');
    const L = ['갈라진 바위나 봉인석을 발파로 부순다. 잔해는 발판이 된다', '적이나 물건 옆에서 발파하면 상하좌우의 것이 바깥으로 날아간다', '무거워서 못 미는 상대(바위 인형 등)도 폭풍으로는 움직일 수 있다', '이제부터는 의뢰마다 "누구와 갈까?"를 고를 수 있다'];
    L.forEach((l, k) => txt('・' + l, 380, 410 + k * 28, 17, '#e8e0f8', 'left', 'normal'));
    if (H.joinT > 0.8) button('joinnext', '다음으로', 560, 530, 160, 44, nextStep, { pulse: true });
  }
  function drawNews() {
    const a = app(); const { txt, panel, button, ctx, D } = a;
    const r = H.res;
    ctx.fillStyle = 'rgba(4,3,12,0.5)'; ctx.fillRect(0, 0, 1280, 720);
    panel(340, 190, 600, 320, 0.96, '#b88a5a');
    txt('길드 소식', 640, 240, 28, '#f4ecd8', 'center');
    let y = 290;
    if (r.newReqs.length) { txt('의뢰 게시판에 새 의뢰가 ' + r.newReqs.length + ' 건', 640, y, 22, '#ffe08a', 'center'); y += 34; for (const id of r.newReqs) { txt('・' + D.req(id).title + '(' + D.req(id).kind + ')', 640, y, 18, '#e8e0f8', 'center', 'normal'); y += 28; } }
    if (r.shopNew.length) { y += 6; txt('대장간에 새 물건:' + r.shopNew.map(id => D.SHOP.find(s => s.id === id).name).join(', '), 640, y, 17, '#bfe0ff', 'center', 'normal'); y += 30; }
    if (H.newsT > 0.5) button('newsnext', '알겠어', 560, 450, 160, 44, nextStep, { pulse: true });
  }
  function drawMenu() {
    const a = app(); const { G, txt, panel, button, ctx, A } = a;
    ctx.fillStyle = 'rgba(4,3,12,0.6)'; ctx.fillRect(0, 0, 1280, 720);
    panel(440, 160, 400, 380);
    txt('메뉴', 640, 206, 26, '#f4ecd8', 'center');
    let y = 236;
    const b = (k, l, fn) => { button(k, l, 470, y, 340, 46, fn); y += 56; };
    b('hm_resume', '계속하기', () => { H.panel = null; });
    b('hm_fast', '연출: ' + (G.opt.fast ? '빠름' : '보통'), () => { G.opt.fast = !G.opt.fast; a.saveOpt(); });
    b('hm_vol', '음량: ' + Math.round(G.opt.vol * 10) + '　(누르면 바뀜)', () => { G.opt.vol = G.opt.vol >= 1 ? 0.2 : Math.round((G.opt.vol + 0.2) * 10) / 10; A.setVol(G.opt.vol); A.sfx('select'); a.saveOpt(); });
    b('hm_help', '길드 이용 방법', () => talkTo('mimoza', null, ['의뢰 게시판에서 의뢰를 고르고, "누구와 갈까?"에서 동행할 둘을 정해 출발해', '의뢰를 달성하면 은화와 공적을 받아. 공적이 쌓이면 랭크가 올라', '은화는 대장장이 톤보 씨에게. 도구를 단련하면 다음 의뢰부터 바로 쓸 수 있어', '한 번 해낸 의뢰도 다른 동료와 다시 받을 수 있어. 의뢰 게시판에 "공략한 편성"이 남아']));
    b('hm_title', '타이틀로(저장 완료)', () => { a.save(); H.panel = null; a.endingDone(); });
  }

  // ---------- 第一章の結末 ----------
  function endingNext() {
    const e = H.ending; if (!e || e.t < 0.6) return;
    const { D, A } = app();
    if (!e.final && e.k < D.EPILOGUE.length - 1) { e.k++; e.t = 0; A.sfx('click'); return; }
    if (!e.final) { e.final = true; e.t = 0; A.sfx('rank'); return; }
  }
  function drawEnding() {
    const a = app(); const { G, txt, button, wrap, ctx, D } = a;
    const e = H.ending;
    if (!e.final) {
      ctx.fillStyle = 'rgba(4,3,12,0.62)'; ctx.fillRect(0, 500, 1280, 180);
      ctx.globalAlpha = Math.min(1, e.t * 2);
      const lines = wrap(D.EPILOGUE[e.k], 34);
      lines.forEach((l, k) => txt(l, 640, 574 + k * 38 - (lines.length - 1) * 19, 26, '#f6eed8', 'center', 'normal'));
      ctx.globalAlpha = 1;
      txt('클릭하면 다음으로', 1240, 668, 15, '#9a94b8', 'right', 'normal');
      return;
    }
    ctx.fillStyle = 'rgba(4,3,12,0.7)'; ctx.fillRect(0, 0, 1280, 720);
    const p = Math.min(1, e.t * 1.5);
    ctx.globalAlpha = p;
    txt('제1장 끝', 640, 250, 52, '#ffe08a', 'center');
    txt('― 의뢰첩은 아직 계속된다 ―', 640, 310, 26, '#e8e0f8', 'center', 'normal');
    const t = G.prof;
    txt('지금까지의 시간 ' + Math.floor(t.time / 60) + '분　달성한 의뢰 ' + Object.keys(t.done).length + '　연계 ' + t.stats.combos + '회', 640, 370, 18, '#c8c0e0', 'center', 'normal');
    txt('길드로 돌아가면 다른 동료와 의뢰를 다시 받거나 제2장 예고를 볼 수 있다', 640, 410, 16, '#a8a0c8', 'center', 'normal');
    ctx.globalAlpha = 1;
    if (e.t > 1) {
      button('end_guild', '길드로 돌아가기', 420, 460, 210, 54, () => { H.ending = null; H.panel = null; HUB.enter(null); }, { pulse: true, size: 19 });
      button('end_title', '타이틀로', 650, 460, 210, 54, () => { H.ending = null; H.panel = null; a.save(); a.endingDone(); }, { size: 19 });
    }
  }

  window.HUB21 = HUB;
})();
