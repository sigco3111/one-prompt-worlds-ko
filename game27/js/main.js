// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 起動・操作・季節の流れ
(function (root) {
  'use strict';
  const MM = root.MM, D = MM.DATA;
  const R = MM.Render, UI = MM.UI, Sim = MM.Sim;
  const G = MM.Game = { S: null, sel: null, moveMode: false, busy: false, tradeFrom: null, pick: null };
  const SAVE_KEY = 'mappa_mundi_1206_save_v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let canvas, preview = null, phase = 'boot';
  G.toast = (t, k) => UI.toast(t, k);

  // ======================================================================
  //  起動
  // ======================================================================
  function boot() {
    canvas = $('map');
    const step = $('loadStep');
    step.textContent = '지형을 재고 있습니다…';
    setTimeout(() => {
      const t0 = performance.now();
      MM.World.build();
      step.textContent = '지도를 그리고 있습니다…';
      setTimeout(() => {
        R.init(canvas, MM.World);
        R.prerender();
        UI.init(G);
        if (MM.Audio) MM.Audio.init();
        bindInput();
        preview = Sim.newGame('mongol', 1206);
        R.jump(88, -40, R.zMin * 1.15);
        G.loadMs = Math.round(performance.now() - t0);
        $('loading').classList.add('hidden');
        showTitle();
        requestAnimationFrame(loop);
      }, 20);
    }, 30);
  }

  // ======================================================================
  //  毎フレーム
  // ======================================================================
  const keys = new Set();
  let titleDrift = 0;
  function loop(now) {
    // キーで地図を動かす
    const sp = 9;
    let dx = 0, dy = 0;
    if (keys.has('ArrowLeft') || keys.has('a')) dx += sp;
    if (keys.has('ArrowRight') || keys.has('d')) dx -= sp;
    if (keys.has('ArrowUp') || keys.has('w')) dy += sp;
    if (keys.has('ArrowDown') || keys.has('s')) dy -= sp;
    if ((dx || dy) && phase === 'play') R.pan(dx, dy);
    if (phase === 'title' && !R.moving()) { titleDrift += 0.016; R.pan(-0.18, Math.sin(titleDrift * 0.3) * 0.05); }
    R.draw(phase === 'play' ? G.S : preview, now);
    requestAnimationFrame(loop);
  }

  // ======================================================================
  //  タイトル・国えらび
  // ======================================================================
  let chosen = null;
  function showTitle() {
    phase = 'title';
    G.S = null; G.sel = null; R.state.sel = null;
    $('hud').classList.add('hidden');
    const has = !!localStorage.getItem(SAVE_KEY);
    let info = '';
    if (has) { try { const S0 = JSON.parse(localStorage.getItem(SAVE_KEY)); info = Sim.FD[S0.player].n + ' · ' + MM.dateStr(S0.turn); } catch (e) { info = ''; } }
    $('title').classList.remove('hidden');
    $('title').innerHTML = '<div class="tt-in"><div class="logo"><small>MAPPA MUNDI</small><h1>1206 유라시아 제왕기</h1><p>초원에 한 왕이 선 해. 동쪽 섬나라에서 서쪽 끝의 왕국까지,<br>여러 나라의 왕 중 한 사람이 되어 20년의 세상을 이끈다.</p></div>' +
      '<div class="tt-btns"><button class="big gold" data-act="newGame">새로 시작하기</button>' + (has ? '<button class="big" data-act="continue">이어서 하기<small>' + esc(info) + '</small></button>' : '') + '<button class="big" data-act="help">게임 방법</button></div>' +
      '<p class="credit">역사 속 나라·도시·인물을 바탕으로 한 가상의 역사 시뮬레이션. 태어나는 인물의 이름은 창작입니다.</p></div>';
  }
  G.showNations = function () {
    UI.closeSheet();
    const list = D.factions.filter(f => f.play);
    chosen = chosen || 'kamakura';
    const T = $('title');
    T.innerHTML = '<div class="nat-in"><h2>나라 고르기</h2><div class="nlist">' + list.map(f =>
      '<div class="nat' + (f.id === chosen ? ' on' : '') + '" data-act="pickNation" data-f="' + f.id + '" style="--c:' + f.col + '"><i></i><b>' + esc(f.full) + '</b><span class="diff">' + '★'.repeat(f.diff || 2) + '<small>' + ['', '쉬움', '보통', '어려움'][f.diff || 2] + '</small></span></div>').join('') + '</div><div id="natInfo"></div>' +
      '<div class="tt-btns"><button class="big gold" data-act="start">이 나라로 시작</button><button data-act="toTitleQuiet">돌아가기</button></div></div>';
    G.pickNation(chosen);
  };
  G.pickNation = function (fid) {
    chosen = fid;
    document.querySelectorAll('.nat').forEach(el => el.classList.toggle('on', el.dataset.f === fid));
    const fd = Sim.FD[fid];
    const capCi = MM.World.cityIdx[fd.cap];
    const nc = D.cities.filter(c => c.o === fid).length;
    const sp = Sim.SPH[fd.sp];
    const ruler = D.people.find(p => p.f === fid && p.ruler);
    const uu = D.units.find(u => u.sp === fd.sp);
    $('natInfo').innerHTML = '<h3 style="--c:' + fd.col + '">' + esc(fd.full) + '</h3><p>' + esc(fd.desc) + '</p><div class="nstats"><span>군주: <b>' + esc(ruler ? ruler.n : '—') + '</b></span><span>도읍: <b>' + esc(D.cities[capCi].n) + '</b></span><span>도시: <b>' + nc + '</b></span><span>문화: <b style="color:' + sp.c + '">' + sp.n + '</b></span>' + (uu ? '<span>특기 병종: <b>' + uu.n + '</b></span>' : '') + '</div>';
    const p = MM.World.cityPos[capCi];
    R.flyTo(p.x, p.y, 30);
    preview.player = fid;
    R.state.sel = { type: 'city', id: capCi };
  };
  G.startGame = function () {
    const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
    G.S = Sim.newGame(chosen, seed);
    startPlay(true);
  };
  G.continueGame = function () {
    try { G.S = Sim.load(localStorage.getItem(SAVE_KEY)); }
    catch (e) { UI.toast('저장을 읽지 못했습니다'); return; }
    startPlay(false);
  };
  function startPlay(fresh) {
    phase = 'play';
    $('title').classList.add('hidden'); $('title').innerHTML = '';
    $('hud').classList.remove('hidden');
    R.dirty(); R.state.sel = null; R.state.mode = 'nation'; G.sel = null; G.moveMode = false;
    const S = G.S, F = S.fac[S.player];
    const p = MM.World.cityPos[F.cap];
    R.flyTo(p.x, p.y, 70);
    refresh();
    if (MM.Audio) MM.Audio.setSphere(Sim.FD[S.player].sp);
    if (fresh) intro();
    else pendingDialogs();
  }
  G.toTitle = function () { UI.closeSheet(); showTitle(); R.jump(88, -40, R.zMin * 1.15); };
  G.extraAct = function (d) {
    if (d.act === 'toTitleQuiet') showTitle();
  };
  function intro() {
    const S = G.S, f = S.player, fd = Sim.FD[f];
    const ruler = Sim.pdef(S, S.fac[f].ruler);
    const aim = fd.aim ? fd.aim.map(g => Sim.FD[g].n).join('·') : '';
    const uu = D.units.find(u => u.sp === fd.sp);
    UI.dialog({
      title: '1206년 봄  ' + esc(fd.full), col: fd.col, cls: 'intro',
      html: '<p>' + esc(fd.desc) + '</p><p>군주 <b>' + esc(ruler.n) + '</b> 아래에서 20년의 세상이 시작된다.</p>' +
        '<ol class="steps"><li><b>도시를 클릭</b>해 시설을 짓자. 시설은 도시 주변에 서고 마을이 자란다.</li><li><b>시장이나 항구</b>가 있으면 교역로를 열 수 있다. 새 물품과 금이 들어온다.</li><li><b>군세를 클릭</b>하고 행선지의 도시를 클릭. 독립 세력의 도시나 적의 도시를 차지하면 새 물품·문화·사람을 얻는다.</li><li>준비가 되면 오른쪽 아래의 <b>「계절 진행」</b>.</li></ol>' +
        '<p class="note">' + (function () { const tn = Sim.titleNeeds(G.S, G.S.player); if (!tn) return ''; const n = tn.need, a = []; if (n.cities) a.push('도시 ' + n.cities); if (n.goods) a.push('물품 ' + n.goods + '종'); if (n.boons) a.push('은혜 ' + n.boons); return '지금 칭호는 「' + D.titles[G.S.fac[G.S.player].title].n + '」. 노리는 것은 「' + tn.title + '」(' + a.join('·') + '), 그 너머.'; })() + (uu ? '문화 「' + Sim.SPH[fd.sp].n + '」을 배워 나가면 ' + uu.n + '을(를) 모집할 수 있다.' : '') + (aim ? ' 역사에서는 ' + esc(aim) + '와(과) 인연이 있었다.' : '') + '</p>',
      buttons: [{ v: 'ok', t: '시작하기', cls: 'gold' }]
    });
  }

  // ======================================================================
  //  画面の更新
  // ======================================================================
  function refresh() {
    if (!G.S) return;
    UI.top(); UI.hints(); UI.side(); UI.refreshSheet();
    const S = G.S;
    $('endBtn').innerHTML = (S.over && !S.endless) ? '세상의 향방 보기' : '계절 진행<small>' + MM.dateStr(S.turn + 1) + '(으)로</small>';
    document.querySelectorAll('#modebar [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === R.state.mode));
  }
  G.refresh = refresh;

  G.select = function (sel, fly) {
    G.sel = sel; R.state.sel = sel;
    G.tradeCancel();
    const S = G.S;
    G.moveMode = !!(sel && sel.type === 'army' && S && (S.armies.find(a => a.id === sel.id) || {}).f === S.player);
    R.state.preview = null; previewKey = '';
    if (sel && fly) {
      let p;
      if (sel.type === 'city') p = MM.World.cityPos[sel.id];
      else { const a = S.armies.find(x => x.id === sel.id); if (a) p = Sim.armyPos(S, a); }
      if (p) R.flyTo(p.x, p.y, Math.max(R.cam.z, sel.type === 'city' ? 110 : 60));
    }
    if (sel && sel.type === 'city') UI.cityTab = UI.cityTab || 'build';
    UI.side();
  };
  G.setMoveMode = function (on) { G.moveMode = on; R.state.preview = null; previewKey = ''; UI.side(); };
  G.setMode = function (m) { R.state.mode = R.state.mode === m && m !== 'nation' ? 'nation' : m; refresh(); };
  G.home = function () { const S = G.S; if (!S) return; const p = MM.World.cityPos[S.fac[S.player].cap]; R.flyTo(p.x, p.y, Math.max(70, R.cam.z)); };

  // ---- 行動 ----
  const snd = n => MM.Audio && MM.Audio.play(n);
  G.doBuild = function (ci, t) {
    const S = G.S, r = Sim.build(S, S.player, ci, t);
    if (!r.ok) { UI.toast(r.why); return; }
    const nm = t === 'wall' ? '성벽' : t === 'monument' ? D.MONUMENT.names[Sim.FD[S.player].sp] : Sim.BLD[t].n;
    UI.toast(D.cities[ci].n + '에서 ' + nm + (r.lv > 1 ? ' Lv' + r.lv : '') + ' 공사를 시작했다(' + r.turns + '계절)');
    snd('build');
    const p = MM.World.cityPos[ci]; R.addFx({ k: 'spark', x: p.x, y: p.y, dur: 900 });
    refresh();
  };
  G.doCancel = function (ci) { if (Sim.cancelBuild(G.S, G.S.player, ci)) { UI.toast('공사를 그만두었다(금의 4분의 3이 돌아왔다)'); refresh(); } };
  G.doRecruit = function (ci, u, k) {
    const S = G.S, r = Sim.recruit(S, S.player, ci, u, k);
    if (!r.ok) { UI.toast(r.why); return; }
    UI.toast(Sim.U[u].n + ' ' + UI.tstr(r.k) + '을(를) 모집했다(금 ' + r.cost + ')');
    snd('coin');
    refresh();
  };
  G.doOrder = function (aid, to) {
    const S = G.S, a = S.armies.find(x => x.id === aid); if (!a) return;
    const r = Sim.order(S, aid, to === null ? a.at : to);
    if (!r.ok && r.peace && r.peace !== 'free') {
      // 戦争していない国の都市：その場で宣戦するか尋ねる
      const g = r.peace, c = Sim.canDiplo(S, S.player, g, 'war');
      if (!c.ok) { UI.toast(r.why + ': ' + (c.why || '지금은 선전할 수 없다')); snd('bad'); return; }
      const helpers = Sim.alliesOf(S, g).concat(S.lord[g] ? [S.lord[g]] : []).filter(h => h !== S.player);
      G.confirm(Sim.FD[g].n + '와(과)는 전쟁 중이 아닙니다.\n선전하고 ' + D.cities[to].n + '(으)로 쳐들어가겠습니까?' + (c.unjust ? '\n대의 없는 전쟁이라 여러 나라의 인상이 나빠집니다.' : '') + (helpers.length ? '\n' + helpers.map(h => Sim.FD[h].n).join('·') + '도 적으로 돌아설지도 모릅니다.' : ''), () => {
        const d = Sim.diplo(S, S.player, g, 'war');
        if (!d.ok) { UI.toast(d.text); return; }
        UI.toast(d.text); snd('horn'); R.dirty();
        G.doOrder(aid, to);
      });
      return;
    }
    if (!r.ok) { UI.toast(r.why); snd('bad'); return; }
    if (r.stay) UI.toast('그 자리에 머무른다');
    else UI.toast(D.cities[to].n + (r.attack ? '을(를) 공격한다' : '로(으로) 향한다') + '(' + Math.max(1, r.turns) + '계절 정도)');
    snd(r.attack ? 'horn' : 'march');
    R.state.preview = null; previewKey = '';
    refresh();
  };
  G.doMerge = function (a, b) { if (Sim.merge(G.S, a, b)) { UI.toast('군세를 합쳤다'); refresh(); } };
  G.doSplit = function (a) { const b = Sim.split(G.S, a); if (b) { UI.toast('군세를 둘로 나눴다'); refresh(); } };
  G.doDisband = function (a) { if (Sim.disband(G.S, a)) { G.select(null); UI.toast('군세를 해산했다'); refresh(); } };
  G.doLeader = function (a, p) { if (Sim.setLeader(G.S, a, p)) { UI.toast(Sim.pname(G.S, p) + '이(가) 이끈다'); refresh(); } };
  G.doPersuade = function (ci) {
    const S = G.S, r = Sim.persuade(S, S.player, ci);
    UI.toast(r.text, r.accepted ? 'good' : '');
    if (r.accepted) { snd('fanfare'); const p = MM.World.cityPos[ci]; R.addFx({ k: 'ring', x: p.x, y: p.y, col: R.colOf(S.player), dur: 1400 }); R.dirty(); }
    refresh();
  };
  G.doDiplo = function (g, k) {
    const S = G.S;
    const run = () => {
      const r = Sim.diplo(S, S.player, g, k);
      if (!r.ok) { UI.toast(r.text); return; }
      UI.toast(r.text, r.accepted ? 'good' : '');
      if (k === 'war') snd('horn'); else if (r.accepted) snd('coin');
      R.dirty(); refresh();
    };
    if (k === 'war') {
      const c = Sim.canDiplo(S, S.player, g, 'war');
      const helpers = Sim.alliesOf(S, g).concat(S.lord[g] ? [S.lord[g]] : []).filter(h => h !== S.player);
      G.confirm(Sim.FD[g].n + '에 선전하겠습니까?' + (c.unjust ? '\n대의 없는 전쟁이라 여러 나라의 인상이 나빠집니다.' : '') + (helpers.length ? '\n' + helpers.map(h => Sim.FD[h].n).join('·') + '도 적으로 돌아설지도 모릅니다.' : ''), run);
    } else if (k === 'release' || k === 'annex') G.confirm(k === 'release' ? '신종을 그만두겠습니까?(종주와의 관계가 크게 나빠진다)' : Sim.FD[g].n + '을(를) 병합하겠습니까?', run);
    else run();
  };
  G.doFocus = function (sp) { if (Sim.setFocus(G.S, G.S.player, sp)) { UI.toast(Sim.SPH[sp].n + '을(를) 배운다'); refresh(); } };
  G.doAnswer = function (id, yes) {
    const S = G.S, r = Sim.answer(S, id, yes);
    if (r) UI.toast(r);
    R.dirty(); refresh();
  };
  G.confirm = function (text, yes) {
    UI.dialog({ title: '확인', html: '<p>' + esc(text).replace(/\n/g, '<br>') + '</p>', buttons: [{ v: 'y', t: '예', cls: 'gold' }, { v: 'n', t: '그만두기' }], noEnter: true, on: v => { if (v === 'y') yes(); } });
  };

  // ---- 交易の相手えらび ----
  G.tradePick = function (ci) {
    const S = G.S, f = S.player;
    const M = Sim.mods(S, f);
    const T = Sim.tradeTargets(S, f, ci);
    if (!T.length) { UI.toast('맺을 상대가 없다(너무 멀거나 길이 막혀 있다)'); return; }
    for (const t of T) { t.isNew = !M.goods.has(t.g); t.gn = Sim.GOOD[t.g] ? Sim.GOOD[t.g].n : ''; }
    G.tradeFrom = ci; R.state.tradeFrom = ci; R.state.tradeTargets = T;
    G.moveMode = false;
    document.body.classList.add('picking');
    $('pickbar').innerHTML = '<b>' + esc(D.cities[ci].n) + '에서 교역로를 연다</b><span>금색 패(＋매 계절 금·새 물품)를 클릭해 상대를 고른다</span><button data-act="tradeCancel">그만두기(Esc)</button>';
    // 候補が見えるように引く
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const t of T.concat([{ b: ci }])) { const p = MM.World.cityPos[t.b]; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const sz = R.size();
    const side = document.getElementById('side');
    const inset = side && !side.classList.contains('hidden') ? side.offsetWidth + 20 : 0;
    const z = Math.max(R.zMin, Math.min((sz.w - inset) * 0.7 / Math.max(1, x1 - x0), sz.h * 0.62 / Math.max(1, y1 - y0), 90));
    R.flyTo((x0 + x1) / 2 + inset / 2 / z, (y0 + y1) / 2 + 12 / z, z);
  };
  G.doPatron = function () {
    const r = Sim.patron(G.S, G.S.player);
    if (!r.ok) { UI.toast(r.why); return; }
    UI.toast('학자를 초빙했다(금 ' + r.cost + '·학문+' + r.gain + ')', 'good'); snd('coin');
    refresh();
  };
  G.tradeCancel = function () { G.tradeFrom = null; R.state.tradeFrom = null; R.state.tradeTargets = null; document.body.classList.remove('picking'); };
  G.doTrade = function (a, b) {
    const S = G.S, r = Sim.openTrade(S, S.player, a, b);
    G.tradeCancel();
    if (!r.ok) { UI.toast(r.why); return; }
    const g = Sim.GOOD[D.cities[b].g];
    UI.toast(D.cities[a].n + '→' + D.cities[b].n + '의 교역로를 열었다(매 계절 +' + MM.fmt1(r.inc) + (g ? '·' + g.n : '') + ')', 'good');
    snd('coin');
    refresh();
  };
  G.doCloseTrade = function (i) { if (Sim.closeTrade(G.S, G.S.player, i)) { UI.toast('교역로를 끊었다'); refresh(); } };

  // ======================================================================
  //  季節を進める
  // ======================================================================
  G.endTurn = function () {
    const S = G.S;
    if (!S || G.busy || UI.dlgOpen() || phase !== 'play') return;
    if (S.over && !S.endless) { ending(); return; }
    G.busy = true;
    UI.closeSheet();
    G.tradeCancel(); G.moveMode = false; R.state.preview = null; previewKey = '';
    $('endBtn').disabled = true; $('hud').classList.add('busy');
    const ghost = R.snapshot(S);
    const prev = S.cities.map(c => c.o);
    const res = Sim.endTurn(S);
    const dur = res.moves.length ? 1800 : 350;
    R.playMoves(res, ghost, dur);
    snd(res.moves.some(m => m.f === S.player) ? 'march' : 'turn');
    setTimeout(() => finishTurn(res, prev), dur);
  };
  function finishTurn(res, prev) {
    const S = G.S;
    R.endAnim();
    const v = R.view(60);
    let clash = false;
    for (const b of res.battles) {
      const p = MM.World.cityPos[b.ci];
      if (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
      R.addFx({ k: 'clash', x: p.x, y: p.y, dur: 1300 }); clash = true;
    }
    S.cities.forEach((c, ci) => {
      if (c.o !== prev[ci]) { const p = MM.World.cityPos[ci]; R.addFx({ k: 'ring', x: p.x, y: p.y, col: R.colOf(c.o), dur: 1600 }); }
    });
    for (const e of res.ev) if (e.k === 'built' && e.ci !== undefined) { const p = MM.World.cityPos[e.ci]; R.addFx({ k: 'spark', x: p.x, y: p.y, dur: 1000 }); }
    if (clash) snd('battle');
    if (G.sel && G.sel.type === 'army' && !S.armies.some(a => a.id === G.sel.id)) G.sel = null, R.state.sel = null;
    R.dirty();
    refresh();
    G.saveGame(false);
    $('endBtn').disabled = false; $('hud').classList.remove('busy');
    G.busy = false;
    // 知らせ
    for (const t of res.titles) {
      snd('fanfare');
      UI.dialog({ title: '칭호 「' + D.titles[t].n + '」', cls: 'titleup', col: Sim.FD[S.player].col, html: '<div class="crown">' + D.titles[t].n + '</div><p>' + esc(Sim.FD[S.player].full) + '은(는) 이제 여러 나라에서 「' + D.titles[t].n + '」(이)라 불린다.</p>' + (Sim.titleNeeds(S, S.player) ? '<p class="note">다음은 「' + Sim.titleNeeds(S, S.player).title + '」.</p>' : '') });
    }
    UI.report(S, res);
    pendingDialogs();
    if (S.over && !S.endless) ending();
  }
  function pendingDialogs() {
    const S = G.S;
    for (const p of S.pending.slice()) {
      UI.dialog({
        title: '사절이 왔다', col: R.colOf(p.from),
        html: '<p>' + UI.chipF(p.from) + esc(p.text) + '</p>' + pendingNote(S, p),
        buttons: [{ v: 'y', t: p.kind === 'join' ? '참전한다' : '받아들인다', cls: 'gold' }, { v: 'n', t: '거절한다' }, { v: 'later', t: '나중에(외교 장부)' }], noEnter: true,
        on: v => { if (v === 'later') return; G.doAnswer(p.id, v === 'y'); }
      });
    }
  }
  function pendingNote(S, p) {
    const f = S.player;
    const pf = Math.max(1, Sim.power(S, f));
    if (p.kind === 'join' && p.vs && Sim.FD[p.vs]) return '<p class="note">적이 될 ' + esc(Sim.FD[p.vs].n) + '의 힘은 자국의 ' + MM.fmt1(Sim.power(S, p.vs) / pf) + '배, 부탁해 온 ' + esc(Sim.FD[p.from].n) + '의 힘은 ' + MM.fmt1(Sim.power(S, p.from) / pf) + '배. 관계 ' + Sim.rel(S, f, p.from) + '.</p>';
    const pr = Sim.power(S, p.from) / pf;
    return '<p class="note">상대 나라의 힘은 자국의 ' + MM.fmt1(pr) + '배. 관계 ' + Sim.rel(S, f, p.from) + '.' + (p.kind === 'tribute' ? '거절하면 공격해 올지도 모른다.' : '') + '</p>';
  }

  // ---- おわり ----
  function ending() {
    const S = G.S, f = S.player, F = S.fac[f];
    const sc = Sim.score(S, f);
    const rk = Sim.ranking(S);
    const pos = rk.findIndex(r => r.f === f) + 1;
    const kind = S.over ? S.over.kind : 'time';
    const T = F.title;
    const LINES = [
      '나라는 작은 채로 폭풍의 시대를 헤쳐 나왔다. 그것도 또한 하나의 삶의 방식이었다.',
      '나라는 왕국으로서 흔들리지 않는 지반을 쌓았다. 백성은 그 이름을 자랑과 함께 전한다.',
      '나라는 대국이 되었고, 그 이름은 먼 나라들의 연대기에도 새겨졌다.',
      '나라는 제국이 되었다. 여러 문화와 물품이 그 도읍에 모여, 세계의 중심 중 하나가 되었다.',
      '유라시아의 대부분이 하나의 깃발 아래 들어왔다. 세계 제국의 탄생이다.'
    ];
    let head, body;
    if (kind === 'fall') { head = '나라의 끝'; body = esc(Sim.FD[f].full) + '은(는) 멸망했다. 하지만 그 이름은 연대기에 남는다.'; }
    else if (kind === 'world') { head = '세계 제국'; body = LINES[4]; }
    else { head = '1225년 겨울  20년의 세상'; body = LINES[Math.min(3, T)]; }
    const st = S.stats;
    const html = '<p class="big">' + body + '</p>' +
      '<div class="stats">' +
      '<div class="st"><span>칭호</span><b>' + D.titles[T].n + '</b></div><div class="st"><span>점수</span><b>' + sc.total + '</b></div><div class="st"><span>순위</span><b>' + (pos || '—') + '위 / ' + rk.length + '개국</b></div>' +
      '<div class="st"><span>도시</span><b>' + sc.nc + '(최대 ' + F.peak + ')</b></div><div class="st"><span>물품</span><b>' + sc.ng + '종</b></div><div class="st"><span>은혜</span><b>' + sc.nb + '</b></div>' +
      '<div class="st"><span>전투</span><b>' + st.battlesWon + '승 ' + st.battlesLost + '패</b></div><div class="st"><span>공격해 차지한 도시</span><b>' + st.taken + '</b></div><div class="st"><span>설득·병합</span><b>' + st.peaceful + '</b></div>' +
      '<div class="st"><span>지은 시설</span><b>' + st.built + '</b></div><div class="st"><span>연 교역로</span><b>' + st.routes + '</b></div><div class="st"><span>섬긴 인물</span><b>' + st.talents + '</b></div></div>' +
      '<h3>여러 나라의 지금</h3><div class="rank">' + rk.slice(0, 8).map((r, i) => '<div class="' + (r.f === f ? 'me' : '') + '" style="--c:' + R.colOf(r.f) + '"><em>' + (i + 1) + '</em><i></i><b>' + esc(Sim.FD[r.f].n) + '</b><span>' + D.titles[S.fac[r.f].title].n + '·도시 ' + r.nc + '</span><small>' + r.s + '</small></div>').join('') + '</div>';
    const btns = kind === 'fall' ? [{ v: 'title', t: '타이틀로' }] : [{ v: 'go', t: kind === 'world' ? '이대로 계속하기' : '계속하기(세계 제국을 노린다)', cls: 'gold' }, { v: 'title', t: '타이틀로' }];
    snd(kind === 'fall' ? 'bad' : 'fanfare');
    UI.dialog({ title: head, cls: 'ending', col: Sim.FD[f].col, html, buttons: btns, on: v => { if (v === 'go') G.endless(); else G.toTitle(); } });
  }
  G.endless = function () { const S = G.S; S.endless = true; refresh(); UI.toast('세상은 계속된다. 「세계 제국」(도시 45·물품 13·은혜 9)을 노리자'); };

  // ---- 保存 ----
  G.saveGame = function (manual) {
    if (!G.S) return;
    try { localStorage.setItem(SAVE_KEY, Sim.save(G.S)); if (manual) UI.toast('저장했다(' + MM.dateStr(G.S.turn) + ')', 'good'); }
    catch (e) { if (manual) UI.toast('저장하지 못했습니다'); }
  };
  G.loadGame = function () {
    const s = localStorage.getItem(SAVE_KEY);
    if (!s) { UI.toast('저장이 없습니다'); return; }
    try { G.S = Sim.load(s); UI.closeSheet(); G.select(null); R.dirty(); refresh(); G.home(); UI.toast('불러왔다(' + MM.dateStr(G.S.turn) + ')', 'good'); }
    catch (e) { UI.toast('저장을 읽지 못했습니다'); }
  };
  G.toggleSound = function () { if (MM.Audio) MM.Audio.toggle(); };

  // ======================================================================
  //  操作
  // ======================================================================
  let previewKey = '';
  function updatePreview(ci) {
    const S = G.S;
    if (!G.moveMode || !G.sel || G.sel.type !== 'army' || ci < 0) { if (R.state.preview) { R.state.preview = null; previewKey = ''; } return; }
    const a = S.armies.find(x => x.id === G.sel.id);
    if (!a || a.f !== S.player) return;
    const key = a.id + '|' + ci + '|' + a.at + '|' + S.turn + '|' + S.armies.length;
    if (key === previewKey && R.state.preview) return;
    previewKey = key;
    if (ci === a.at) { R.state.preview = null; return; }
    const M = Sim.mods(S, a.f);
    const p = Sim.findPath(S, a.f, a.at, ci, { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) });
    if (!p) {
      const o = S.cities[ci].o;
      const peace = o !== S.player && o !== 'free' && !Sim.hostile(S, S.player, o) && !Sim.friendly(S, S.player, o);
      R.state.preview = { from: a.at, path: null, at: ci, ok: false, label1: peace ? Sim.FD[o].n + '와(과)는 전쟁 중이 아니다' : '길이 없다', label2: peace ? '클릭하면 선전 상의' : '', oddsCol: '#f0c060', attack: false };
      return;
    }
    const o = S.cities[ci].o, attack = Sim.hostile(S, a.f, o);
    const pv = { from: a.at, path: p.path, ok: true, attack, label1: D.cities[ci].n + '까지 ' + Math.max(1, Math.ceil(p.turns - 1e-6)) + '계절' };
    if (attack) {
      const T0 = Math.max(1, Math.ceil(p.turns - 1e-6));
      const mates = S.armies.filter(x => x !== a && x.f === a.f && (x.att === ci || (x.at === ci && !x.path.length) || (x.path.length && x.path[x.path.length - 1] === ci && Sim.findPath(S, a.f, x.at, ci, { ls: Sim.landSpd(S, x, M), ss: Sim.seaSpd(S, x, M) }) && Sim.findPath(S, a.f, x.at, ci, { ls: Sim.landSpd(S, x, M), ss: Sim.seaSpd(S, x, M) }).turns <= T0 + 0.01)));
      const arms = [a].concat(mates);
      if (mates.length) pv.label1 += '(아군 ' + mates.length + '대와 합쳐)';
      const q = Sim.preview(S, a.f, arms, ci);
      pv.label2 = '전망: ' + q.label + '(' + MM.fmt1(q.ratio) + '배)' + (S.cities[ci].wall ? '·성벽 Lv' + S.cities[ci].wall : '');
      pv.oddsCol = q.ratio >= 1.8 ? '#8ae07a' : q.ratio >= 1.1 ? '#d8e07a' : q.ratio >= 0.8 ? '#f0c060' : '#ff7a60';
      const T = Math.max(1, Math.ceil(p.turns - 1e-6));
      const q2 = Sim.previewReinf(S, a.f, arms, ci, T);
      if (q2) {
        pv.label3 = '가까운 적 ' + R.tstr(q2.troops) + '이(가) 달려오면: ' + q2.label + '(' + MM.fmt1(q2.ratio) + '배)';
        pv.col3 = q2.ratio >= 1.8 ? '#8ae07a' : q2.ratio >= 1.1 ? '#d8e07a' : q2.ratio >= 0.8 ? '#f0c060' : '#ff7a60';
      }
    }
    R.state.preview = pv;
  }

  function bindInput() {
    let down = null, dragging = false;
    canvas.addEventListener('mousedown', e => {
      if (phase !== 'play' && phase !== 'title') return;
      down = { x: e.clientX, y: e.clientY, b: e.button };
      dragging = false;
      if (MM.Audio) MM.Audio.unlock();
    });
    window.addEventListener('mousemove', e => {
      if (down && down.b === 0) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!dragging && Math.hypot(dx, dy) > 4) dragging = true;
        if (dragging && phase === 'play') { R.pan(dx, dy); down.x = e.clientX; down.y = e.clientY; canvas.style.cursor = 'grabbing'; }
        return;
      }
      if (phase !== 'play' || e.target !== canvas) return;
      const h = R.pick(e.clientX, e.clientY);
      let hov = h ? { type: h.type, id: h.id } : null;
      let ci = h && h.type === 'city' ? h.id : -1;
      if (G.moveMode && ci < 0 && !(h && h.type === 'army')) ci = R.nearestCity(e.clientX, e.clientY, 34);
      if (R.state.tradeTargets) { ci = R.pickTrade(e.clientX, e.clientY); hov = ci >= 0 ? { type: 'city', id: ci } : null; }
      if (ci >= 0 && !hov) hov = { type: 'city', id: ci };
      R.state.hover = hov;
      updatePreview(ci);
      canvas.style.cursor = hov ? 'pointer' : 'default';
    });
    window.addEventListener('mouseup', e => {
      if (!down) return;
      const wasDrag = dragging, b = down.b;
      down = null; dragging = false; canvas.style.cursor = 'default';
      if (wasDrag || phase !== 'play' || e.target !== canvas) return;
      if (b === 0) clickMap(e.clientX, e.clientY, false);
    });
    canvas.addEventListener('contextmenu', e => { e.preventDefault(); if (phase === 'play') clickMap(e.clientX, e.clientY, true); });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      if (phase !== 'play') return;
      const k = Math.pow(1.0016, -e.deltaY * (e.deltaMode === 1 ? 30 : 1));
      R.zoomAt(e.clientX, e.clientY, k);
    }, { passive: false });
    window.addEventListener('resize', () => R.resize());
    window.addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(k)) { keys.add(k); e.preventDefault(); return; }
      if (k === 'Escape' && phase !== 'play') { if (UI.sheetName) UI.closeSheet(); return; }
      if (phase !== 'play') return;
      if (k === 'Escape' && UI.dlgOpen()) { UI.dlgEsc(); return; }
      if (k === 'Enter') {
        if (UI.dlgOpen()) UI.dlgEnter();
        else G.endTurn();
        e.preventDefault();
      } else if (k === 'Escape') {
        if (UI.dlgOpen()) return;
        if (UI.sheetName) UI.closeSheet();
        else if (R.state.tradeTargets) { G.tradeCancel(); UI.side(); }
        else { if (G.moveMode) G.setMoveMode(false); G.select(null); }
      } else if (k === '+' || k === '=' || k === ';') R.zoomAt(innerWidth / 2, innerHeight / 2, 1.5);
      else if (k === '-') R.zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.5);
      else if (k === 'h') G.home();
    });
    window.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys.delete(k); });
    window.addEventListener('blur', () => keys.clear());
  }

  function clickMap(sx, sy, right) {
    const S = G.S; if (!S || G.busy) return;
    const list = R.pickAll(sx, sy);
    const h = list[0] || null;
    // 交易の相手えらび
    if (R.state.tradeTargets) {
      const ci = R.pickTrade(sx, sy);
      if (ci >= 0) G.doTrade(G.tradeFrom, ci);
      else if (right) { G.tradeCancel(); UI.toast('교역로 고르기를 그만두었다'); UI.side(); }
      else UI.toast('금색 패(또는 패 아래의 도시)를 클릭해 상대를 고른다. 그만두려면 Esc 또는 우클릭');
      return;
    }
    // 選んでいるものをもう一度クリックしたら、同じ場所に重なっている次のもの（軍勢→都市）へ
    if (!right && G.sel && list.length > 1) {
      const i = list.findIndex(x => x.type === G.sel.type && x.id === G.sel.id);
      if (i >= 0) { const nx = list[(i + 1) % list.length]; G.select({ type: nx.type, id: nx.id }); return; }
    }
    const selA = G.sel && G.sel.type === 'army' ? S.armies.find(a => a.id === G.sel.id) : null;
    const myA = selA && selA.f === S.player ? selA : null;
    if (myA && (G.moveMode || right)) {
      if (h && h.type === 'army' && !right) { G.select({ type: 'army', id: h.id }); return; }
      const ci = h && h.type === 'city' ? h.id : R.nearestCity(sx, sy, 34);
      const idleHere = ci === myA.at && !myA.path.length && myA.att == null;
      // とどまっている軍勢で、その都市を左クリックしたら都市の札を開く
      if (idleHere && !right && h && h.type === 'city') { G.select({ type: 'city', id: ci }); return; }
      if (ci >= 0) { G.doOrder(myA.id, idleHere ? null : ci); return; }
      if (!right) G.select(null);
      return;
    }
    if (right) return;
    if (h) G.select({ type: h.type, id: h.id });
    else G.select(null);
  }

  // 確かめ用のつまみ（遊びには使わない）
  root.__mm = {
    G, R, Sim, MM,
    phase: () => phase,
    start(fid, seed) { chosen = fid; G.S = Sim.newGame(fid, seed || 1); startPlay(false); return true; },
    pumpAll(now) { now = now || performance.now(); for (let q = 0; q < 6; q++) { R.draw(phase === 'play' ? G.S : preview, now); if (!MM.Terrain.pending()) break; MM.Terrain.pump(1e9); } R.draw(phase === 'play' ? G.S : preview, now); return MM.Terrain.count(); },
    jump(x, y, z) { R.jump(x, y, z); },
    city(n) { return D.cities.findIndex(c => c.id === n || c.n === n); },
    screenOfCity(ci) { const p = MM.World.cityPos[ci]; return R.toScreen(p.x, p.y); },
    endTurnNow() { G.endTurn(); }
  };
  window.addEventListener('load', boot);
})(typeof window !== 'undefined' ? window : globalThis);
