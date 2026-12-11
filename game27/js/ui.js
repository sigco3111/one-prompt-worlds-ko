// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 画面の部品（上の帯・横の板・帳面・知らせ）
(function (root) {
  'use strict';
  const MM = root.MM, D = MM.DATA;
  const UI = MM.UI = {};
  let G = null, Sim = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f1 = v => MM.fmt1 ? MM.fmt1(v) : (Math.round(v * 10) / 10).toString();
  const sgn = v => (v >= 0 ? '+' : '−') + f1(Math.abs(v));
  const sgnI = v => (v >= 0 ? '+' : '−') + MM.fmt(Math.abs(v));
  const tstr = k => k >= 10 ? f1(k / 10) + '만' : f1(k) + '천';
  UI.tstr = tstr;
  const BAB = { farm: '농', pasture: '목', workshop: '공', market: '시', barracks: '병', academy: '학', temple: '사', port: '항', wall: '벽', monument: '비' };
  const TERR = { plains: '평지', steppe: '초원', desert: '사막', forest: '숲', mountain: '산', jungle: '밀림' };
  UI.TERR = TERR;
  const colOf = f => MM.Render.colOf(f);
  const fname = f => Sim.fname(null, f);
  const chipF = f => '<span class="fchip" style="--c:' + colOf(f) + '">' + esc(fname(f)) + '</span>';
  UI.chipF = chipF;
  const goodChip = (g, extra) => { const G0 = Sim.GOOD[g]; return G0 ? '<span class="good' + (extra || '') + '" style="--c:' + G0.c + '" data-tip="' + esc(G0.n + ': ' + G0.d) + '"><i>' + G0.n[0] + '</i>' + G0.n + '</span>' : ''; };
  UI.goodChip = goodChip;
  const spChip = sp => { const s = Sim.SPH[sp]; return '<span class="sp" style="--c:' + s.c + '">' + s.n + '</span>'; };

  UI.init = function (game) {
    G = game; Sim = MM.Sim;
    document.addEventListener('click', e => { $('tip').classList.add('hidden'); onClick(e); });
    document.addEventListener('mouseover', onTipOver);
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-tip]')) $('tip').classList.add('hidden'); });
    document.addEventListener('mousemove', e => { const t = $('tip'); if (!t.classList.contains('hidden')) placeTip(e.clientX, e.clientY); });
  };

  // ---------- 小さな説明（data-tip） ----------
  function onTipOver(e) {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    if (dlgCur && !el.closest('#dlg')) return;
    const t = $('tip');
    t.innerHTML = esc(el.dataset.tip).replace(/\n/g, '<br>');
    t.classList.remove('hidden');
    placeTip(e.clientX, e.clientY);
  }
  function placeTip(x, y) {
    const t = $('tip'); const w = t.offsetWidth, h = t.offsetHeight;
    let L = x + 14, T = y + 16;
    if (L + w > innerWidth - 6) L = x - w - 10;
    if (T + h > innerHeight - 6) T = y - h - 10;
    t.style.left = L + 'px'; t.style.top = T + 'px';
  }

  // ---------- クリックをまとめて受ける ----------
  function onClick(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const d = el.dataset;
    if (el.disabled || el.classList.contains('off')) { if (d.why) G.toast(d.why); return; }
    e.stopPropagation();
    MM.Audio && MM.Audio.play('click');
    const S = G.S, f = S ? S.player : null;
    const n = x => (x === undefined ? undefined : +x);
    switch (d.act) {
      case 'selCity': if (d.tab) UI.cityTab = d.tab; G.select({ type: 'city', id: n(d.ci) }, true); break;
      case 'selArmy': G.select({ type: 'army', id: n(d.id) }, true); break;
      case 'fly': { const p = MM.Render.cityXY(n(d.ci)); MM.Render.flyTo(p.x, p.y, Math.max(MM.Render.cam.z, 60)); if (d.sel) G.select({ type: 'city', id: n(d.ci) }); break; }
      case 'build': G.doBuild(n(d.ci), d.t); break;
      case 'cancel': G.doCancel(n(d.ci)); break;
      case 'recruit': G.doRecruit(n(d.ci), d.u, d.k === 'max' ? 999 : +d.k); break;
      case 'tab': UI.cityTab = d.tab; UI.side(); break;
      case 'tradePick': G.tradePick(n(d.ci)); break;
      case 'tradeOpen': G.doTrade(n(d.a), n(d.b)); break;
      case 'tradeClose': G.doCloseTrade(n(d.i)); break;
      case 'move': G.setMoveMode(!G.moveMode); break;
      case 'stay': G.doOrder(n(d.id), null); break;
      case 'merge': G.doMerge(n(d.id), n(d.other)); break;
      case 'split': G.doSplit(n(d.id)); break;
      case 'disband': G.confirm('이 군세를 해산하겠습니까?(병사 일부는 마을로 돌아간다)', () => G.doDisband(n(d.id))); break;
      case 'leader': G.doLeader(n(d.id), d.p || null); break;
      case 'persuade': G.doPersuade(n(d.ci)); break;
      case 'sheet': UI.sheet(d.s, d.arg); break;
      case 'closeSheet': UI.closeSheet(); break;
      case 'dipSel': UI.dipSel = d.f; UI.sheet('diplo'); break;
      case 'diplo': G.doDiplo(d.f, d.k); break;
      case 'focus': G.doFocus(d.sp); break;
      case 'mode': G.setMode(d.m); break;
      case 'home': G.home(); break;
      case 'zoom': MM.Render.zoomAt(innerWidth / 2, innerHeight / 2, +d.k); break;
      case 'endTurn': G.endTurn(); break;
      case 'dlg': UI.dlgAnswer(d.v); break;
      case 'patron': G.doPatron(); break;
      case 'tradeCancel': G.tradeCancel(); UI.side(); break;
      case 'answer': G.doAnswer(n(d.id), d.v === '1'); break;
      case 'logf': UI.logFilter = d.v; UI.sheet('log'); break;
      case 'save': G.saveGame(true); break;
      case 'load': G.loadGame(); break;
      case 'sound': G.toggleSound(); UI.sheet('menu'); break;
      case 'toTitle': G.confirm('타이틀로 돌아가겠습니까?(계절 끝에 자동으로 저장하고 있습니다)', () => G.toTitle()); break;
      case 'help': UI.sheet('help'); break;
      case 'pickNation': G.pickNation(d.f); break;
      case 'start': G.startGame(); break;
      case 'continue': G.continueGame(); break;
      case 'newGame': G.showNations(); break;
      case 'endless': G.endless(); break;
      case 'deselect': G.select(null); break;
      default: if (G.extraAct) G.extraAct(d);
    }
  }

  // ======================================================================
  //  上の帯
  // ======================================================================
  UI.top = function () {
    const S = G.S; if (!S) return;
    const f = S.player, F = S.fac[f], fd = Sim.FD[f];
    const inc = Sim.income(S, f);
    F.lastInc = inc;
    const M = Sim.mods(S, f);
    const ruler = Sim.pdef(S, F.ruler);
    const age = ruler ? Sim.year(S) - ruler.born : 0;
    const left = D.END_TURN - S.turn;
    const sp = F.focus, spd = Sim.SPH[sp];
    const p = F.prog[sp] || 0, tier = Sim.bl(S, f, sp);
    const nextT = tier < 3 ? D.TIERS[tier] : D.TIERS[2], prevT = tier > 0 ? D.TIERS[tier - 1] : 0;
    const pct = tier >= 3 ? 100 : MM.clamp((p - prevT) / (nextT - prevT) * 100, 0, 100);
    const lux = [...M.goods.keys()].filter(g => Sim.GOOD[g].k === 'lux').length;
    const goodsTip = '손에 넣은 물품 ' + M.goods.size + '종(사치품 ' + lux + ')\n' + [...M.goods.keys()].map(g => Sim.GOOD[g].n).join('·') + '\n사치품은 세금과 민심을 올린다. 병사와 시설에 필요한 물품도 있다';
    const goldTip = '금 ' + MM.fmt(F.gold) + '\n세금 +' + f1(inc.tax) + '\n교역 +' + f1(inc.trade) + (inc.tribIn ? '\n조공 +' + f1(inc.tribIn) : '') + (inc.tribOut ? '\n종주에게 바치는 조공 −' + f1(inc.tribOut) : '') + '\n병사 유지비 −' + f1(inc.upG) + '\n= 매 계절 ' + sgn(inc.gold);
    const foodTip = '병량 ' + MM.fmt(F.food) + '\n생산 +' + f1(inc.foodIn) + '\n병사가 먹는 몫 −' + f1(inc.upF) + '\n= 매 계절 ' + sgn(inc.food) + '\n다 떨어지면 병사가 달아난다';
    const learnTip = '학문 매 계절 +' + f1(inc.learn) + '\n지금 배우는 문화: ' + spd.n + '(' + Math.floor(p) + (tier < 3 ? '/' + nextT : '') + ')\n학문소·문화가 높은 도시·학식 있는 인물로 늘어난다';
    $('top').innerHTML =
      '<div class="crest" style="--c:' + fd.col + '" data-act="sheet" data-s="realm" data-tip="나라의 책을 연다">' + esc(fd.n[0]) + '</div>' +
      '<div class="tname" data-act="sheet" data-s="realm"><b>' + esc(fd.full) + '<span class="title t' + F.title + '">' + D.titles[F.title].n + '</span></b><small>군주 ' + esc(ruler ? ruler.n : '') + '(' + age + '세)</small></div>' +
      '<div class="tdate"><b>' + MM.dateStr(S.turn) + '</b><small>' + (S.endless ? '끝없는 세상' : left > 0 ? '한 매듭까지 ' + left + '계절' : '한 매듭') + '</small></div>' +
      '<div class="res" data-tip="' + esc(goldTip) + '"><i class="ic gold">금</i><b>' + MM.fmt(F.gold) + '</b><small class="' + (inc.gold < 0 ? 'neg' : 'pos') + '">' + sgnI(inc.gold) + '</small></div>' +
      '<div class="res" data-tip="' + esc(foodTip) + '"><i class="ic food">량</i><b>' + MM.fmt(F.food) + '</b><small class="' + (inc.food < 0 ? 'neg' : 'pos') + '">' + sgnI(inc.food) + '</small></div>' +
      '<div class="res learn" data-act="sheet" data-s="culture" data-tip="' + esc(learnTip) + '"><i class="ic learn" style="--c:' + spd.c + '">학</i><span class="lbar"><span style="width:' + pct + '%;background:' + spd.c + '"></span><em>' + spd.n + ' ' + (tier < 3 ? Math.floor(p) + '/' + nextT : '극') + '</em></span><small class="pos">+' + f1(inc.learn) + '</small></div>' +
      '<div class="res" data-act="sheet" data-s="realm" data-tip="' + esc(goodsTip) + '"><i class="ic goods">품</i><b>' + M.goods.size + '</b><small>종</small></div>' +
      '<div class="res" data-tip="사절: 이 계절에 보낼 수 있는 외교(선물·동맹·화목·설득…)의 수"><i class="ic env">사</i><b>' + F.env + '</b></div>' +
      '<nav class="tbtns">' +
      '<button data-act="sheet" data-s="realm">나라의 책</button>' +
      '<button data-act="sheet" data-s="diplo">외교' + (S.pending.length ? '<em class="badge">' + S.pending.length + '</em>' : '') + '</button>' +
      '<button data-act="sheet" data-s="culture">문화</button>' +
      '<button data-act="sheet" data-s="people">인물</button>' +
      '<button data-act="sheet" data-s="log">연대기</button>' +
      '<button data-act="sheet" data-s="menu" class="icon" data-tip="저장·설정·게임 방법">☰</button>' +
      '</nav>';
  };

  // ======================================================================
  //  道しるべ
  // ======================================================================
  UI.hints = function () {
    const S = G.S; if (!S) return;
    const hs = Sim.hints(S);
    const goals = G.goals ? G.goals() : [];
    $('hints').innerHTML = '<h4>다음 수</h4>' + hs.map(h =>
      '<div class="hint k-' + h.k + '"' + (h.ci !== undefined && h.ci !== null ? ' data-act="fly" data-sel="1" data-ci="' + h.ci + '"' : (h.k === 'learn' ? ' data-act="sheet" data-s="culture"' : h.k === 'goods' || h.k === 'title' ? ' data-act="sheet" data-s="realm"' : '')) + '>' + esc(h.text) + '</div>').join('') +
      goals.map(g => '<div class="hint goal">' + esc(g) + '</div>').join('');
  };

  // ======================================================================
  //  横の板（選んだ都市・軍勢）
  // ======================================================================
  UI.cityTab = 'build';
  let sideKey = '';
  UI.side = function () {
    const S = G.S, el = $('side');
    if (!S || !G.sel) { el.classList.add('hidden'); el.innerHTML = ''; sideKey = ''; return; }
    el.classList.remove('hidden');
    const k = G.sel.type + ':' + G.sel.id + ':' + (G.sel.type === 'city' ? UI.cityTab : '');
    if (k !== sideKey) { sideKey = k; requestAnimationFrame(() => { el.scrollTop = 0; }); el.scrollTop = 0; }
    if (G.sel.type === 'city') el.innerHTML = cityPanel(S, G.sel.id);
    else if (G.sel.type === 'army') {
      const a = S.armies.find(x => x.id === G.sel.id);
      if (!a) { G.sel = null; el.classList.add('hidden'); return; }
      el.innerHTML = armyPanel(S, a);
    }
  };

  function statRow(label, val, tip, cls) { return '<div class="st' + (cls ? ' ' + cls : '') + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '><span>' + label + '</span><b>' + val + '</b></div>'; }

  function cityPanel(S, ci) {
    const c = S.cities[ci], d = D.cities[ci], f = S.player, o = c.o;
    const mine = o === f;
    const e = Sim.cityEcon(S, ci);
    const isCap = o !== 'free' && S.fac[o].cap === ci;
    let h = '<div class="ph" style="--c:' + colOf(o) + '"><button class="x" data-act="deselect">×</button>' +
      '<h2>' + (isCap ? '<span class="star">★</span>' : '') + esc(d.n) + '</h2>' +
      '<div class="sub">' + chipF(o) + spChip(d.sp) + '<span class="tchip">' + TERR[e.terr] + '</span>' + (d.port ? '<span class="tchip"' + (c.port ? ' data-tip="항구는 도시의 구획을 쓰지 않는다(바닷가에 선다)"' : '') + '>' + (c.port ? '항구 Lv' + c.port : '항구 도시') + '</span>' : '') + goodChip(d.g) + '</div></div>';
    h += '<div class="stats">' +
      statRow('인구', MM.popStr(c.pop) + '<small>/' + MM.popStr(e.cap) + '</small>', '인구가 늘면 세금과 구획이 늘어난다. 상한은 농지로 올린다') +
      statRow('민심', Math.round(c.loyal) + '<small>→' + Math.round(e.loyT) + '</small>', loyTip(e), c.loyal < 30 ? 'warn' : '') +
      statRow('문화', Math.floor(c.cul), '시설의 단계를 올리는 데 필요하다(Lv2: 30, Lv3: 55). 사원·학문소에서 늘어난다') +
      statRow('수비병', tstr(c.gar) + '<small>/' + tstr(e.garMax) + '</small>', '성을 지키는 병사. 계절마다 회복한다') +
      statRow('성벽', c.wall ? 'Lv' + c.wall : '없음', '성벽은 지키는 힘을 크게 올린다') +
      (mine ? statRow('수입', '<span class="ic gold sm">금</span>' + f1(e.gold) + ' <span class="ic food sm">량</span>' + f1(e.food) + ' <span class="ic learn sm">학</span>' + f1(e.learn), '이 도시가 매 계절 만들어내는 것') : '') +
      '</div>';
    if (c.sg) h += '<div class="alert">⚔ ' + esc(fname(c.sg.f)) + '에게 포위되어 있다(' + c.sg.t + '계절)</div>';
    if (mine) {
      h += slotGrid(S, ci);
      h += '<div class="tabs">' + [['build', '짓기'], ['army', '병사 모집'], ['trade', '교역']].map(t => '<button class="' + (UI.cityTab === t[0] ? 'on' : '') + '" data-act="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
      // 普請中の行はタブの下に（タブの位置がずれないように）
      if (c.job && UI.cityTab === 'build') {
        const nm = c.job.t === 'wall' ? '성벽' : c.job.t === 'monument' ? D.MONUMENT.names[Sim.FD[f].sp] : Sim.BLD[c.job.t].n;
        h += '<div class="job"><span>공사 중: <b>' + nm + (c.job.lv > 1 ? ' Lv' + c.job.lv : '') + '</b>(남은 ' + c.job.left + '계절)</span><button class="sm" data-act="cancel" data-ci="' + ci + '">그만두기</button></div>';
      }
      if (UI.cityTab === 'build') h += buildList(S, ci);
      else if (UI.cityTab === 'army') h += recruitList(S, ci);
      else h += tradeList(S, ci);
    } else {
      h += foreignCity(S, ci);
    }
    // ここにいる軍勢
    const here = S.armies.filter(a => a.at === ci && !(a.path.length && a.prog > 0));
    if (here.length) {
      h += '<h3>여기 있는 군세</h3><div class="alist">' + here.map(a => armyRow(S, a)).join('') + '</div>';
    }
    return h;
  }
  function loyTip(e) {
    const P = e.loyParts, N = { base: '기본', temple: '사원', faith: '덕·사치품', foreign: '다른 문화', unrest: '정복의 상처', capital: '도읍', crowd: '사람이 넘침', size: '나라가 큼', monument: '대건축' };
    let s = '민심은 매 계절 목표 값에 가까워진다\n';
    for (const k in P) if (P[k]) s += N[k] + ' ' + (P[k] > 0 ? '+' : '') + P[k] + '\n';
    s += '목표 ' + Math.round(e.loyT) + '\n민심이 낮으면 세금이 줄고, 15 아래로 내려가면 반란이 일어난다';
    return s;
  }
  function slotGrid(S, ci) {
    const c = S.cities[ci];
    const open = Sim.slotsOpen(c.pop);
    let h = '<div class="slots">';
    for (let k = 0; k < 8; k++) {
      const b = c.bld[k];
      if (b) { const B = Sim.BLD[b.t]; h += '<div class="slot b" data-tip="' + esc(B.n + ' Lv' + b.lv + '\n' + B.eff[b.lv - 1]) + '"><i>' + BAB[b.t] + '</i><span>' + B.n + '</span><em>' + '★'.repeat(b.lv) + '</em></div>'; }
      else if (k < open) h += '<div class="slot open" data-tip="빈 구획. 「짓기」에서 시설을 고른다"><i>＋</i><span>빈 구획</span></div>';
      else h += '<div class="slot lock" data-tip="인구 ' + (k - 2) * 4 + '만에서 열린다"><i>·</i><span>인구 ' + (k - 2) * 4 + '만</span></div>';
    }
    h += '</div>';
    return h;
  }
  function buildList(S, ci) {
    const f = S.player, c = S.cities[ci], M = Sim.mods(S, f), d = D.cities[ci];
    const rows = [];
    const types = D.buildings.map(b => b.id).concat(['wall']);
    for (const t of types) {
      if (t === 'port' && !d.port) continue;
      const lv = Sim.lvOf(c, t);
      if (lv >= 3) continue;
      const cb = Sim.canBuild(S, f, ci, t, M);
      if (!cb.ok && cb.why === '최고 단계') continue;
      const nm = t === 'wall' ? '성벽' : Sim.BLD[t].n;
      const eff = t === 'wall' ? ['방어×1.3·수비병 상한+2천', '방어×1.6·수비병 상한+2천', '방어×1.9·수비병 상한+2천(철이 필요하다)'][lv] : Sim.BLD[t].eff[lv];
      const desc = t === 'wall' ? '적의 공격을 크게 약하게 한다' : Sim.BLD[t].d;
      rows.push({ t, nm, lv: lv + 1, cb, eff, desc, ok: cb.ok });
    }
    // 大建築
    const F = S.fac[f];
    if (F.cap === ci && !c.mon) {
      const cb = Sim.canBuild(S, f, ci, 'monument', M);
      if (cb.why !== '대건축은 나라에 하나뿐') rows.push({ t: 'monument', nm: D.MONUMENT.names[Sim.FD[f].sp], lv: 1, cb, eff: '모든 도시 민심+6·도읍 문화+1.5', desc: D.MONUMENT.d, ok: cb.ok, mon: true });
    }
    rows.sort((a, b) => (b.ok - a.ok));
    let h = '<div class="blist">';
    for (const r of rows) {
      const cost = r.cb.cost !== undefined ? r.cb.cost : '';
      const why = r.ok ? '' : r.cb.why;
      h += '<div class="brow' + (r.ok ? '' : ' no') + (r.mon ? ' mon' : '') + '" data-tip="' + esc(r.desc) + '">' +
        '<i class="bi">' + BAB[r.t] + '</i><div class="bt"><b>' + r.nm + (r.lv > 1 ? ' <small>Lv' + r.lv + '(으)로</small>' : '') + '</b><span>' + esc(r.eff) + '</span>' + (why ? '<em>' + esc(why) + '</em>' : '') + '</div>' +
        '<button class="bb" data-act="build" data-ci="' + ci + '" data-t="' + r.t + '"' + (r.ok ? '' : ' disabled') + '><span class="ic gold sm">금</span>' + cost + (r.cb.turns ? '<small>' + r.cb.turns + '계절</small>' : '') + '</button></div>';
    }
    if (!rows.length) h += '<p class="note">지을 수 있는 것이 없다</p>';
    h += '</div>';
    return h;
  }
  function recruitList(S, ci) {
    const f = S.player, M = Sim.mods(S, f);
    const info = Sim.recruitInfo(S, f, ci);
    let h = '<p class="note">이 계절에 앞으로 <b>' + tstr(info.left) + '</b> 모집할 수 있다(병영에서 늘어난다). 모집하면 인구가 조금 준다.</p><div class="ulist">';
    for (const u of D.units) {
      const ok = Sim.unitOk(S, f, ci, u.id, M);
      if (!ok.ok && ok.locked && u.sp !== Sim.FD[f].sp && Sim.bl(S, f, u.sp) < 1) continue;
      const stat = '공' + u.atk + ' 수' + u.def + ' 속' + u.spd;
      const tip = u.n + ': ' + u.d + '\n' + stat + '\n천 명당 금 ' + u.cost + '(유지비는 매 계절 그 ' + Math.round(Sim.UPKEEP * 1000) / 10 + '%)';
      h += '<div class="urow' + (ok.ok ? '' : ' no') + '" data-tip="' + esc(tip) + '"><div class="ut"><b>' + u.n + '</b><span>' + stat + '·금 ' + u.cost + '/천</span>' + (ok.ok ? '' : '<em>' + esc(ok.why) + '</em>') + '</div>';
      if (ok.ok) h += ['1', '3', 'max'].map(k => '<button class="sm" data-act="recruit" data-ci="' + ci + '" data-u="' + u.id + '" data-k="' + k + '"' + (info.left < 0.5 ? ' disabled' : '') + '>' + (k === 'max' ? '최대' : '+' + k + '천') + '</button>').join('');
      h += '</div>';
    }
    h += '</div>';
    return h;
  }
  function tradeList(S, ci) {
    const f = S.player, M = Sim.mods(S, f);
    const e = Sim.cityEcon(S, ci, M);
    const mine = S.trades.map((r, i) => ({ r, i })).filter(x => x.r.f === f && x.r.a === ci);
    const free = Sim.tradeFree(S, ci, M);
    let h = '<p class="note">교역로: ' + mine.length + ' / ' + e.tslots + '개(시장·항구에서 늘어난다). 상대 도시의 물품을 얻고 매 계절 금이 된다.</p>';
    if (free > 0) h += '<button class="wide gold" data-act="tradePick" data-ci="' + ci + '">교역로를 연다(지도에서 상대를 고른다)</button>';
    else if (!e.tslots) h += '<p class="note warn">시장이나 항구를 지으면 교역로를 열 수 있다.</p>';
    h += mine.map(x => '<div class="trow"><span>→ ' + esc(D.cities[x.r.b].n) + ' ' + goodChip(D.cities[x.r.b].g) + '</span><b>+' + f1(x.r.inc) + '</b><button class="sm" data-act="tradeClose" data-i="' + x.i + '">끊기</button></div>').join('');
    const inbound = S.trades.filter(r => r.b === ci && r.f !== f);
    if (inbound.length) h += '<p class="note">' + inbound.map(r => esc(fname(r.f)) + '의 ' + esc(D.cities[r.a].n) + '에서 교역로가 들어와 있다').join('<br>') + '</p>';
    return h;
  }
  function foreignCity(S, ci) {
    const c = S.cities[ci], f = S.player, o = c.o;
    let h = '';
    if (o === 'free') {
      const cp = Sim.canPersuade(S, f, ci);
      h += '<p class="note">어느 나라에도 속하지 않는 독립 세력의 도시. 이웃에 내 도시가 있으면 사절을 보내 설득할 수 있다. 공격해 빼앗을 수도 있다.</p>';
      h += '<button class="wide" data-act="persuade" data-ci="' + ci + '"' + (cp.ok ? '' : ' disabled data-why="' + esc(cp.why) + '"') + '>설득하기' + (cp.cost ? '(금 ' + cp.cost + '·성공률 ' + Math.round((cp.chance || 0) * 100) + '%)' : '') + '</button>';
      if (!cp.ok) h += '<p class="note warn">' + esc(cp.why) + '</p>';
    } else {
      const rel = Sim.rel(S, f, o);
      const st = Sim.atWar(S, f, o) ? '<b class="neg">전쟁 중</b>' : Sim.allied(S, f, o) ? '<b class="pos">동맹</b>' : S.lord[o] === f ? '신하' : S.lord[f] === o ? '종주' : Sim.relLabel(rel) + '(' + rel + ')';
      h += '<div class="stats">' + statRow('사이', st) + statRow('나라의 힘', Math.round(Sim.power(S, o)) + '<small> / 자국 ' + Math.round(Sim.power(S, f)) + '</small>', '군세·수비병·금으로 본 기준') + '</div>';
      h += '<button class="wide" data-act="dipSel" data-f="' + o + '">' + esc(fname(o)) + '와(과) 외교하기</button>';
      if (Sim.atWar(S, f, o)) h += '<p class="note">군세를 고르고 이 도시를 클릭하면 공격하러 간다.</p>';
    }
    return h;
  }
  function armyRow(S, a) {
    const k = Object.values(a.u).reduce((s, v) => s + v, 0);
    const L = a.lead ? Sim.pdef(S, a.lead) : null;
    const st = a.att != null ? '포위 중' : a.path.length ? '이동 중' : '대기';
    return '<div class="arow" data-act="selArmy" data-id="' + a.id + '" style="--c:' + colOf(a.f) + '"><i></i><b>' + esc(L ? L.n : '장수 없음') + '</b><span>' + tstr(k) + '</span><em>' + st + '</em></div>';
  }

  function armyPanel(S, a) {
    const f = S.player, mine = a.f === f;
    const L = a.lead ? Sim.pdef(S, a.lead) : null;
    const k = Object.values(a.u).reduce((s, v) => s + v, 0);
    const M = Sim.mods(S, a.f);
    let h = '<div class="ph" style="--c:' + colOf(a.f) + '"><button class="x" data-act="deselect">×</button><h2>' + esc(L ? L.n : '장수 없음') + '의 군세</h2><div class="sub">' + chipF(a.f) + '<span class="tchip">' + tstr(k) + '</span></div></div>';
    if (L) h += '<div class="person"><span>통솔 <b>' + L.lead + '</b></span>' + (L.trait ? '<span class="trait" data-tip="' + esc(D.TRAITS[L.trait].d) + '">' + D.TRAITS[L.trait].n + '</span>' : '') + '</div>';
    h += '<div class="comp">' + Object.keys(a.u).filter(u => a.u[u] > 0.05).map(u => '<span class="uchip" data-tip="' + esc(Sim.U[u].n + ': ' + Sim.U[u].d) + '">' + Sim.U[u].n + ' <b>' + tstr(a.u[u]) + '</b></span>').join('') + '</div>';
    const where = D.cities[a.at].n;
    let status;
    if (a.att != null) status = '⚔ ' + esc(D.cities[a.att].n) + '을(를) 공격하는 중';
    else if (a.path.length) { const p = Sim.findPath(S, a.f, a.at, a.path[a.path.length - 1], { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) }); status = '→ ' + esc(D.cities[a.path[a.path.length - 1]].n) + '로(으로)' + (p ? '(남은 ' + Math.max(1, Math.ceil(p.turns - a.prog / 2 - 1e-6)) + '계절 정도)' : ''); }
    else status = esc(where) + '에서 대기';
    h += '<div class="stats">' + statRow('현재', status) + statRow('전력', Math.round(Sim.armyStr(S, a)), '병사 수·병종·장수의 통솔로 본 기준') + statRow('이동력', '육지 ' + Sim.landSpd(S, a, M) + '·바다 ' + Sim.seaSpd(S, a, M), '길의 무게를 1계절에 이만큼 간다') + '</div>';
    if (mine) {
      h += '<button class="wide ' + (G.moveMode ? 'on' : 'gold') + '" data-act="move">' + (G.moveMode ? '행선지를 고르는 중…(지도의 도시를 클릭)' : '이동·공격(지도의 도시를 클릭)') + '</button>';
      h += '<div class="btnrow">';
      if (a.path.length || a.att != null) h += '<button data-act="stay" data-id="' + a.id + '">멈추기</button>';
      const others = S.armies.filter(x => x !== a && x.f === f && x.at === a.at && !(x.path.length && x.prog > 0));
      for (const o of others) h += '<button data-act="merge" data-id="' + a.id + '" data-other="' + o.id + '">' + esc(Sim.pname(S, o.lead)) + '대와 합류</button>';
      if (k >= 2) h += '<button data-act="split" data-id="' + a.id + '">반으로 나누기</button>';
      h += '<button data-act="disband" data-id="' + a.id + '">해산</button></div>';
      // 将
      const idle = Sim.idleOfficers(S, f).filter(id => id !== a.lead);
      if (idle.length) {
        h += '<h3>장수 바꾸기</h3><div class="plist">' + idle.slice(0, 8).map(id => { const p = Sim.pdef(S, id); return '<button class="sm" data-act="leader" data-id="' + a.id + '" data-p="' + id + '" data-tip="' + esc(p.n + '\n통솔' + p.lead + ' 정치' + p.pol + ' 매력' + p.cha + (p.trait ? '\n' + D.TRAITS[p.trait].n + ': ' + D.TRAITS[p.trait].d : '')) + '">' + esc(p.n) + ' <small>' + p.lead + '</small></button>'; }).join('') + '</div>';
      }
      if (S.cities[a.at].o === f) h += '<button class="wide" data-act="selCity" data-tab="army" data-ci="' + a.at + '">' + esc(where) + '에서 병사 모집</button>';
    }
    return h;
  }

  // ======================================================================
  //  帳面（大きな板）
  // ======================================================================
  UI.sheetName = null;
  UI.sheet = function (name, arg) {
    const S = G.S;
    if (!S && name !== 'help') return;
    if (UI.sheetName !== name) UI.dipOrder = null;
    UI.sheetName = name;
    $('tip').classList.add('hidden');
    const el = $('sheet');
    el.classList.remove('hidden');
    let h = '<div class="sh-in"><button class="x" data-act="closeSheet">×</button>';
    if (name === 'realm') h += realmSheet(S);
    else if (name === 'diplo') h += diploSheet(S);
    else if (name === 'culture') h += cultureSheet(S);
    else if (name === 'people') h += peopleSheet(S);
    else if (name === 'log') h += logSheet(S);
    else if (name === 'menu') h += menuSheet(S);
    else if (name === 'help') h += helpSheet();
    h += '</div>';
    el.innerHTML = h;
    void arg;
  };
  UI.closeSheet = function () { UI.dipOrder = null; UI.sheetName = null; $('sheet').classList.add('hidden'); $('sheet').innerHTML = ''; };
  UI.refreshSheet = function () { if (UI.sheetName) UI.sheet(UI.sheetName); };

  function realmSheet(S) {
    const f = S.player, F = S.fac[f], M = Sim.mods(S, f);
    const inc = Sim.income(S, f);
    const tn = Sim.titleNeeds(S, f);
    const sc = Sim.score(S, f);
    let h = '<h2>나라의 책 <small>' + esc(Sim.FD[f].full) + '·' + D.titles[F.title].n + '</small></h2><div class="cols">';
    // 称号
    h += '<section><h3>칭호</h3><div class="titles">' + D.titles.map((t, q) => '<span class="' + (q <= F.title ? 'got' : '') + (q === F.title + 1 ? ' next' : '') + '">' + t.n + '</span>').join('<i>›</i>') + '</div>';
    if (tn) {
      const n = tn.need, hv = tn.have;
      const part = (lab, a, b) => '<div class="need"><span>' + lab + '</span><span class="nbar"><span style="width:' + MM.clamp(a / b * 100, 0, 100) + '%"></span></span><b class="' + (a >= b ? 'pos' : '') + '">' + a + ' / ' + b + '</b></div>';
      h += '<p class="note">「' + tn.title + '」이 되려면:</p>' + (n.cities ? part('도시', hv.cities, n.cities) : '') + (n.goods ? part('물품 종류', hv.goods, n.goods) : '') + (n.boons ? part('문화의 은혜', hv.boons, n.boons) : '');
      if (F.title >= 3) h += '<p class="note">「세계 제국」은 유라시아의 대부분을 다스린 자만의 칭호다.</p>';
    } else h += '<p class="note pos">세계 제국. 이만한 칭호는 없다.</p>';
    h += '<p class="note">점수 <b>' + sc.total + '</b>(도시 ' + sc.nc + '·인구 ' + MM.popStr(sc.pop) + '·물품 ' + sc.ng + '·은혜 ' + sc.nb + '·교역로 ' + sc.nr + (sc.nm ? '·대건축 ' + sc.nm : '') + ')</p>';
    // 収支
    h += '<h3>매 계절 수지</h3><table class="tbl"><tr><td>세금</td><td class="pos">+' + f1(inc.tax) + '</td></tr><tr><td>교역</td><td class="pos">+' + f1(inc.trade) + '</td></tr>' + (inc.tribIn ? '<tr><td>신하의 조공</td><td class="pos">+' + f1(inc.tribIn) + '</td></tr>' : '') + (inc.tribOut ? '<tr><td>종주에게 바치는 조공</td><td class="neg">−' + f1(inc.tribOut) + '</td></tr>' : '') + '<tr><td>병사 유지비</td><td class="neg">−' + f1(inc.upG) + '</td></tr><tr class="sum"><td>금</td><td>' + sgn(inc.gold) + '</td></tr><tr><td>병량(생산−소비)</td><td>' + f1(inc.foodIn) + ' − ' + f1(inc.upF) + ' = ' + sgn(inc.food) + '</td></tr><tr><td>학문</td><td class="pos">+' + f1(inc.learn) + '</td></tr></table></section>';
    // 品
    h += '<section><h3>물품(' + M.goods.size + ' / ' + D.goods.length + '종)</h3><p class="note">사치품은 1종마다 세금+2%·민심+1.5. 말·철·코끼리는 병사와 시설에 필요하다. 없는 물품은 산지 도시를 차지하거나 교역로를 맺으면 얻을 수 있다.</p><div class="glist">';
    const SRC = { own: '자국', trade: '교역', vassal: '신하', pasture: '목장' };
    for (const g of D.goods) {
      const has = M.goods.get(g.id);
      const prod = D.cities.map((c, i) => i).filter(i => D.cities[i].g === g.id);
      const near = prod.slice(0, 4).map(i => D.cities[i].n).join('·') + (prod.length > 4 ? '…' : '');
      h += '<div class="gl' + (has ? ' has' : '') + '">' + goodChip(g.id, has ? '' : ' dim') + '<span>' + (has ? (SRC[has] || has) : '산지: ' + esc(near || '—')) + '</span></div>';
    }
    h += '</div>';
    // 都市
    const own = S.cities.map((c, i) => i).filter(i => S.cities[i].o === f).sort((a, b) => S.cities[b].pop - S.cities[a].pop);
    h += '<h3>도시(' + own.length + ')</h3><table class="tbl cities"><tr><th>도시</th><th>인구</th><th>민심</th><th>시설</th><th>공사</th></tr>' + own.map(ci => {
      const c = S.cities[ci];
      return '<tr data-act="fly" data-sel="1" data-ci="' + ci + '"><td>' + (S.fac[f].cap === ci ? '★' : '') + esc(D.cities[ci].n) + '</td><td>' + MM.popStr(c.pop) + '</td><td class="' + (c.loyal < 30 ? 'neg' : '') + '">' + Math.round(c.loyal) + '</td><td>' + c.bld.filter(Boolean).map(b => BAB[b.t] + (b.lv > 1 ? b.lv : '')).join(' ') + (c.port ? ' 항구' + (c.port > 1 ? c.port : '') : '') + (c.wall ? ' 성벽' + c.wall : '') + (c.mon ? ' 대건축' : '') + '</td><td>' + (c.job ? (c.job.t === 'wall' ? '성벽' : c.job.t === 'monument' ? '대건축' : BAB[c.job.t]) + '…' + c.job.left : '') + '</td></tr>';
    }).join('') + '</table></section></div>';
    return h;
  }

  UI.dipSel = null;
  function diploSheet(S) {
    const f = S.player, F = S.fac[f];
    let h = '<h2>외교 <small>사절 ' + F.env + '명(매 계절 돌아온다)</small></h2>';
    if (S.pending.length) {
      h += '<div class="pend">' + S.pending.map(p => '<div class="prow"><span>' + chipF(p.from) + esc(p.text) + '</span><button data-act="answer" data-id="' + p.id + '" data-v="1">받아들이기</button><button data-act="answer" data-id="' + p.id + '" data-v="0">거절하기</button></div>').join('') + '</div>';
    }
    // 国の並び：かかわりの深い順
    const nb = new Set();
    S.cities.forEach((c, ci) => { if (c.o !== f) return; for (const l of MM.World.adj[ci]) { const o = S.cities[l.to].o; if (o !== f && o !== 'free') nb.add(o); } });
    const list = Object.keys(S.fac).filter(g => g !== f && S.fac[g].alive).map(g => ({ g, sc: (Sim.atWar(S, f, g) ? 1000 : 0) + (Sim.allied(S, f, g) || S.lord[g] === f || S.lord[f] === g ? 500 : 0) + (nb.has(g) ? 300 : 0) + Sim.power(S, g) / 50 }));
    list.sort((a, b) => b.sc - a.sc);
    if (UI.dipOrder) { const ord = UI.dipOrder; list.sort((a, b) => (ord.indexOf(a.g) < 0 ? 999 : ord.indexOf(a.g)) - (ord.indexOf(b.g) < 0 ? 999 : ord.indexOf(b.g))); }
    UI.dipOrder = list.map(x => x.g);
    if (!UI.dipSel || !S.fac[UI.dipSel] || !S.fac[UI.dipSel].alive) UI.dipSel = list.length ? list[0].g : null;
    h += '<div class="dip"><div class="dlist">' + list.map(x => {
      const g = x.g, rel = Sim.rel(S, f, g);
      const tag = Sim.atWar(S, f, g) ? '<em class="neg">전쟁</em>' : Sim.allied(S, f, g) ? '<em class="pos">동맹</em>' : S.lord[g] === f ? '<em class="pos">신하</em>' : S.lord[f] === g ? '<em>종주</em>' : S.truce[Sim.key(f, g)] ? '<em>휴전</em>' : nb.has(g) ? '<em class="dim">이웃</em>' : '';
      return '<div class="drow' + (UI.dipSel === g ? ' on' : '') + '" data-act="dipSel" data-f="' + g + '" style="--c:' + colOf(g) + '"><i></i><b>' + esc(Sim.FD[g].n) + '</b>' + tag + '<span class="rel ' + (rel >= 30 ? 'pos' : rel <= -20 ? 'neg' : '') + '">' + rel + '</span></div>';
    }).join('') + '</div>';
    const g = UI.dipSel;
    if (g) {
      const G0 = S.fac[g], gd = Sim.FD[g], rel = Sim.rel(S, f, g);
      const ruler = Sim.pdef(S, G0.ruler);
      const pf = Sim.power(S, f), pg = Sim.power(S, g);
      h += '<div class="ddet"><h3 style="--c:' + gd.col + '"><i class="sw"></i>' + esc(gd.full) + ' <small>' + D.titles[G0.title].n + '</small></h3>' +
        '<p class="note">' + esc(gd.desc || '') + '</p>' +
        '<div class="stats">' + statRow('군주', esc(ruler ? ruler.n : '?')) + statRow('도시', Sim.cityCount(S, g)) + statRow('나라의 힘', Math.round(pg) + '<small>(자국의 ' + f1(pg / Math.max(1, pf)) + '배)</small>') + statRow('관계', rel + ' ' + Sim.relLabel(rel) + (S.relPrev && S.relPrev[g] !== undefined && S.relPrev[g] !== rel ? '<small class="' + (rel > S.relPrev[g] ? 'pos' : 'neg') + '">(지난 계절부터 ' + (rel > S.relPrev[g] ? '+' : '') + (rel - S.relPrev[g]) + ')</small>' : ''), '관계는 선물·교역로·동맹·신종으로 오르고, 선전(특히 대의 없는 전쟁)·청을 거절하기·거절당하기·대국이 되는 것(경계받는다)으로 내려간다. 동맹도 전쟁도 없으면 계절마다 0으로 1씩 돌아간다') +
        statRow('문화', Sim.SPH[gd.sp].n) + statRow('성격', (gd.pers.aggr >= 0.75 ? '호전적' : gd.pers.aggr >= 0.45 ? '변덕' : '온화') + '·' + (gd.pers.trade >= 0.7 ? '장사 좋아함' : '장사는 그럭저럭')) + '</div>';
      const al = Sim.alliesOf(S, g), en = Sim.enemies(S, g);
      if (al.length || en.length) h += '<p class="note">' + (al.length ? '동맹: ' + al.map(chipF).join('') + ' ' : '') + (en.length ? '전쟁: ' + en.map(chipF).join('') : '') + '</p>';
      const acts = [['gift', '선물'], ['ally', '동맹을 맺는다'], ['peace', '화목한다'], ['tribute', '신종을 요구한다'], ['annex', '병합한다'], ['release', '신종을 그만둔다'], ['war', '선전한다']];
      h += '<div class="dacts">';
      for (const [k, lab] of acts) {
        const c = Sim.canDiplo(S, f, g, k);
        let sub = '';
        if (k === 'gift' && c.cost !== undefined) sub = '금 ' + c.cost + (c.gain ? '·관계+' + c.gain : '') + '(관계 50까지)';
        if (c.ok && c.accept !== undefined) sub = c.accept ? '받아들일 것이다' : '거절당할 듯: ' + (c.why || '');
        if (k === 'war' && c.ok) sub = c.unjust ? '대의 없음: 여러 나라의 인상이 나빠진다' : '대의 있음';
        const tip = c.why || (k === 'war' ? '동맹국·신하도 휘말린다' : '');
        h += '<button class="' + (k === 'war' ? 'red' : '') + (c.ok ? '' : ' off') + '" data-act="diplo" data-f="' + g + '" data-k="' + k + '"' + (c.ok ? '' : ' data-why="' + esc(c.why || '') + '"') + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '><b>' + lab + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : (!c.ok ? '<small>' + esc(c.why || '') + '</small>' : '')) + '</button>';
      }
      h += '</div><button class="wide" data-act="fly" data-ci="' + G0.cap + '">도읍(' + esc(D.cities[G0.cap].n) + ')을 지도에서 보기</button></div>';
    }
    h += '</div>';
    return h;
  }

  function cultureSheet(S) {
    const f = S.player, F = S.fac[f];
    const inc = Sim.income(S, f);
    let h = '<h2>문화와 배움 <small>학문 매 계절 +' + f1(inc.learn) + '</small></h2><p class="note">학문을 쌓으면 문화권별 「은혜」가 차례로 열린다(' + D.TIERS.join('·') + '). 배울 수 있는 것은 자국의 문화, 다스리는 도시의 문화, 교역로로 이어진 도시의 문화. 두 번째 은혜에서 그 문화의 병종을 모집할 수 있다.</p>';
    const cp = Sim.canPatron(S, f);
    h += '<div class="patron"><b>학자를 초빙</b><span>금으로 학문을 산다. 지금 배우는 문화(' + esc(Sim.SPH[F.focus].n) + ')의 학문 +' + cp.gain + '. 한 계절에 1회, 초빙할 때마다 비싸진다.</span>' +
      '<button class="sm" data-act="patron"' + (cp.ok ? '' : ' disabled data-why="' + esc(cp.why) + '"') + '>금 ' + cp.cost + '로 초빙</button></div><div class="spheres">';
    for (const sp of D.spheres) {
      const p = F.prog[sp.id] || 0, tier = Sim.bl(S, f, sp.id), can = Sim.canStudy(S, f, sp.id);
      const on = F.focus === sp.id;
      h += '<div class="sph' + (on ? ' on' : '') + (can ? '' : ' no') + '" style="--c:' + sp.c + '"><div class="sh"><b>' + sp.n + '</b><span>' + esc(sp.d) + '</span></div>' +
        '<div class="sbar"><span style="width:' + Math.min(100, p / D.TIERS[2] * 100) + '%"></span>' + D.TIERS.map(t => '<i style="left:' + (t / D.TIERS[2] * 100) + '%"></i>').join('') + '</div><small>' + Math.floor(p) + ' / ' + D.TIERS[2] + '</small>' +
        '<ol>' + sp.boons.map((b, q) => '<li class="' + (q < tier ? 'got' : '') + '"><b>' + b.n + '</b>' + esc(b.d) + '</li>').join('') + '</ol>' +
        (tier >= 3 ? '<em class="pos">모든 은혜를 얻었다</em>' : on ? '<em class="pos">지금 배우는 중</em>' : can ? '<button class="sm" data-act="focus" data-sp="' + sp.id + '">이것을 배우기</button>' : '<em class="dim">이 문화의 도시를 다스리거나 교역로를 맺으면 배울 수 있다</em>') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function peopleSheet(S) {
    const f = S.player, F = S.fac[f], y = Sim.year(S);
    const offs = Sim.officers(S, f);
    const busy = new Map(S.armies.filter(a => a.f === f && a.lead).map(a => [a.lead, a]));
    offs.sort((a, b) => (b === F.ruler) - (a === F.ruler) || Sim.pdef(S, b).lead - Sim.pdef(S, a).lead);
    let h = '<h2>인물 <small>' + offs.length + '명</small></h2><p class="note">장수는 군세를 이끈다(통솔이 전력에 효과). 특기를 가진 사람은 가신단에 있는 것만으로 나라에 효과. 이름 높은 인물이 도시를 차지했을 때나 계절이 바뀔 때 섬기러 오는 일이 있다.</p>';
    h += '<table class="tbl ppl"><tr><th>이름</th><th>나이</th><th>통솔</th><th>정치</th><th>매력</th><th>특기</th><th>현재</th></tr>' + offs.map(id => {
      const p = Sim.pdef(S, id), a = busy.get(id);
      return '<tr><td>' + (id === F.ruler ? '<b>군주</b> ' : '') + esc(p.n) + '</td><td>' + (y - p.born) + '</td><td>' + p.lead + '</td><td>' + p.pol + '</td><td>' + p.cha + '</td><td>' + (p.trait ? '<span class="trait" data-tip="' + esc(D.TRAITS[p.trait].d) + '">' + D.TRAITS[p.trait].n + '</span>' : '') + '</td><td>' + (a ? '<a data-act="selArmy" data-id="' + a.id + '">군세(' + tstr(Object.values(a.u).reduce((s, v) => s + v, 0)) + ')</a>' : '—') + '</td></tr>';
    }).join('') + '</table>';
    const heir = Sim.pdef(S, F.ruler) && Sim.pdef(S, F.ruler).heir;
    if (heir && Sim.pdef(S, heir)) h += '<p class="note">후계자: ' + esc(Sim.pdef(S, heir).n) + '</p>';
    return h;
  }

  UI.logFilter = 'all';
  function logSheet(S) {
    const f = S.player;
    let L = S.log.slice().reverse();
    if (UI.logFilter === 'mine') L = L.filter(e => e.imp >= 2);
    else if (UI.logFilter === 'big') L = L.filter(e => e.imp >= 1);
    let h = '<h2>연대기</h2><div class="tabs">' + [['all', '모두'], ['big', '큰 사건'], ['mine', '자국']].map(t => '<button class="' + (UI.logFilter === t[0] ? 'on' : '') + '" data-act="logf" data-v="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div class="log">';
    let last = -1;
    for (const e of L.slice(0, 260)) {
      if (e.t !== last) { h += '<div class="lt">' + MM.dateStr(e.t) + '</div>'; last = e.t; }
      h += '<div class="le imp' + e.imp + '"' + (e.ci !== null && e.ci !== undefined ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + ' style="--c:' + (e.f ? colOf(e.f) : '#887') + '"><i></i>' + esc(e.text) + '</div>';
    }
    h += '</div>';
    void f;
    return h;
  }

  function menuSheet(S) {
    const on = MM.Audio && MM.Audio.on;
    return '<h2>메뉴</h2><div class="menu">' +
      '<button data-act="save">지금 계절 저장하기</button>' +
      '<button data-act="load">저장에서 불러오기</button>' +
      '<button data-act="sound">소리: ' + (on ? '켬' : '끔') + '</button>' +
      '<button data-act="help">게임 방법</button>' +
      '<button data-act="toTitle">타이틀로 돌아가기</button></div>' +
      '<p class="note">계절을 진행할 때마다 자동으로 저장됩니다(브라우저 안).</p>' + (S ? '<p class="note">시드(seed): ' + S.seed + '</p>' : '');
  }
  function helpSheet() {
    return '<h2>게임 방법</h2><div class="help">' +
      '<p><b>목표</b>: 1206년부터 1225년까지 20년(80계절), 하나의 나라를 이끌어 도시와 물품과 문화를 모아 칭호를 올려 간다. 「소국 → 왕국 → 대국 → 제국」. 그 후에도 「세계 제국」을 노려 계속할 수 있다.</p>' +
      '<p><b>지도</b>: 드래그로 움직이고 휠로 확대·축소한다. 확대하면 도시 주변의 시설과 밭, 군세의 모습이 보인다.</p>' +
      '<p><b>도시</b>: 내 도시를 클릭하면 시설 짓기·병사 모집·교역로 열기 판이 나온다(군세가 겹쳐 있을 때는 도시 이름을 클릭). 시설은 도시 주변의 구획에 서고, 인구가 늘면 구획이 늘어난다. 공사는 하나씩.</p>' +
      '<p><b>물품과 교역</b>: 도시는 각각 명산 물품을 가진다. 시장이나 항구가 있으면 교역로를 열 수 있고, 상대의 물품을 얻고 금도 들어온다. 사치품은 세금과 민심을 올리고, 말·철·코끼리는 병사와 시설에 필요하다.</p>' +
      '<p><b>군세</b>: 군세를 클릭하고 행선지의 도시를 클릭한다(우클릭도 가능). 적의 도시를 고르면 공격하러 가고, 도착한 계절에 싸운다. 전망(압도~무모)을 보고 정하자. 성벽은 견고하다. 공격해 내지 못하면 포위가 이어지고 계절마다 수비가 약해진다. 산·숲·초원에서 병종의 강함이 바뀐다.</p>' +
      '<p><b>문화</b>: 학문을 쌓으면 문화의 「은혜」가 열린다. 다스리는 도시나 교역 상대의 문화도 배워, 그 문화의 병종(기마궁병·무사·전상·기사…)을 쓸 수 있게 된다.</p>' +
      '<p><b>외교</b>: 사절을 보내 선물·동맹·화목·신종을 요구한다. 독립 세력의 도시는 설득으로 동료로 만들 수 있다. 선전하면 상대의 동맹국도 적으로 돌아선다.</p>' +
      '<p><b>계절 진행</b>: 오른쪽 아래 버튼(Enter 키). 모든 나라가 동시에 움직인다.</p>' +
      '<p><b>키</b>: WASD·화살표로 이동, +-로 확대·축소, Esc로 선택 해제, H로 도읍으로.</p></div>';
  }

  // ======================================================================
  //  知らせ（ダイアログ）
  // ======================================================================
  const dq = [];
  let dlgCur = null;
  UI.dialog = function (o) { dq.push(o); if (!dlgCur) nextDlg(); };
  UI.dlgOpen = () => !!dlgCur;
  function nextDlg() {
    dlgCur = dq.shift() || null;
    const el = $('dlg');
    if (!dlgCur) { el.classList.add('hidden'); el.innerHTML = ''; if (G.onDialogsDone) G.onDialogsDone(); return; }
    el.classList.remove('hidden');
    const o = dlgCur;
    el.innerHTML = '<div class="dl-in ' + (o.cls || '') + '"' + (o.col ? ' style="--c:' + o.col + '"' : '') + '>' + (o.title ? '<h2>' + o.title + '</h2>' : '') + '<div class="dl-body">' + (o.html || '') + '</div><div class="dl-btns">' +
      (o.buttons || [{ v: 'ok', t: '알겠습니다' }]).map((b, i) => '<button data-act="dlg" data-v="' + b.v + '" class="' + (b.cls || '') + '">' + b.t + (i === 0 && !o.noEnter ? '<kbd>Enter</kbd>' : '') + (o.noEnter && (b.v === 'later' || (b.v === 'n' && !o.buttons.some(x => x.v === 'later'))) ? '<kbd>Esc</kbd>' : '') + '</button>').join('') + '</div></div>';
    $('tip').classList.add('hidden');
  }
  // Esc：返事が1つだけの知らせは閉じる。選ぶ知らせは「あとで」「やめる」があればそれを選ぶ
  UI.dlgEnter = function () {
    const o = dlgCur; if (!o || o.noEnter) return;
    const bs = o.buttons || [{ v: 'ok' }];
    UI.dlgAnswer(bs[0].v);
  };
  UI.dlgEsc = function () {
    const o = dlgCur; if (!o) return;
    const bs = o.buttons || [{ v: 'ok' }];
    if (bs.length === 1) { UI.dlgAnswer(bs[0].v); return; }
    const soft = bs.find(b => b.v === 'later') || bs.find(b => b.v === 'n');
    if (soft) UI.dlgAnswer(soft.v);
  };
  UI.dlgAnswer = function (v) {
    const o = dlgCur;
    if (o && o.on) o.on(v);
    nextDlg();
  };
  UI.toast = function (text, kind) {
    const el = $('toast');
    const d = document.createElement('div');
    d.className = 'tst ' + (kind || '');
    d.textContent = text;
    el.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2600);
    setTimeout(() => d.remove(), 3200);
  };

  // 季節のまとめ
  UI.report = function (S, res) {
    const f = S.player;
    const mine = res.ev.filter(e => e.mine);
    const bats = res.battles.filter(b => b.att === f || b.def === f);
    const world = S.log.filter(e => e.t === res.turn && e.imp >= 1 && e.imp < 2);
    if (!mine.length && !bats.length && !world.length) return false;
    const RES = { win: '이김', surrender: '항복시킴', lose: '패퇴', siege: '포위가 이어짐' };
    let h = '';
    if (bats.length) {
      h += '<h3>전투</h3>' + bats.map(b => {
        const att = b.att === f;
        const good = att ? (b.res === 'win' || b.res === 'surrender') : b.res === 'lose';
        const r = att ? RES[b.res] : (b.res === 'lose' ? '지켜냈다' : b.res === 'siege' ? '포위되어 있다' : '빼앗겼다');
        return '<div class="rb ' + (good ? 'good' : b.res === 'siege' ? 'mid' : 'bad') + '" data-act="fly" data-ci="' + b.ci + '"><b>' + esc(D.cities[b.ci].n) + '</b><span>' + (att ? '공격' : '수비') + ': ' + r + '</span><small>' + esc(fname(b.att)) + ' ' + tstr(b.aK0) + '→' + tstr(b.aK1) + '　' + esc(fname(b.def)) + ' ' + tstr(b.dK0) + '→' + tstr(b.dK1) + (b.nDefArms ? '(수비병+군세 ' + b.nDefArms + '대 ' + tstr(b.dArmK || 0) + ')' : '') + (b.wall ? '(성벽 Lv' + b.wall + ')' : '') + (b.loot && att && good ? '　약탈 금 ' + b.loot : '') + '</small></div>';
      }).join('');
    }
    const ICON = { built: '축', talent: '인', boon: '혜', title: '관', war: '전', peace: '화', vassal: '종', fall: '멸', death: '몰', ruler: '계', trade: '상', warn: '!', revolt: '란', hist: '사', luck: '운', learn: '학' };
    const rest = mine.filter(e => e.k !== 'title');
    if (rest.length) h += '<h3>자국의 일</h3>' + rest.map(e => '<div class="re k-' + e.k + '"' + (e.ci !== undefined && e.ci !== null ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + '><i>' + (ICON[e.k] || '·') + '</i>' + esc(e.text) + '</div>').join('');
    if (world.length) h += '<h3>세계의 움직임</h3>' + world.slice(0, 8).map(e => '<div class="re world"' + (e.ci !== null && e.ci !== undefined ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + ' style="--c:' + (e.f ? colOf(e.f) : '#887') + '"><i class="dot"></i>' + esc(e.text) + '</div>').join('');
    UI.dialog({ title: MM.dateStr(res.turn) + '의 사건들', html: h, cls: 'report' });
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
