// REALMFORGE I — TOWN / 画面の部品(上の帯·目標·建設バー·建物の詳細·お知らせ·題字など).
// 街が主役なので, 常に出す情報は最小限にして, 必要な時にだけ近くに出す.
(function () {
  'use strict';
  const RF = window.RF, Sim = RF.Sim, R = RF.Render, B = RF.B, IC = RF.Icons, VT = RF.VT, H = RF.HOUSE;
  const UI = RF.UI = {};
  let App, S, root;
  const el = {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (n, cls) => IC.img(n, cls);
  const pct = v => Math.round(v * 100) + '%';
  const RESN = { tree: ['나무', '그루'], water: ['수면', '칸'], rock: ['바위', '곳'], ore: ['광맥', '곳'], grass: ['풀밭', '칸'], field: ['밭', '칸'] };
  const TABIC = { road: 'i_road', life: 'i_house', food: 'bread', mat: 'plank', deco: 'n_appeal', land: 'i_crown' };
  const thumbs = {};
  let cat = 'road', newItems = {}, tipKey = null, modal = null, lastInsp = '', lastGoal = '', lastTip = '', chipKey = '', cardKey = '';
  let tAcc = 0, tSlow = 0, toastGate = {};

  function thumbUrl(key, size) {
    const k = key + ':' + (size || 48);
    if (thumbs[k]) return thumbs[k];
    const M = RF.Models;
    let m;
    if (key === 'house') m = M.get('house', 1, 0, 0);
    else if (key.indexOf('house') === 0) m = M.get('house', +key[5], 0, 0);
    else if (key === 'castle') m = M.get('castle', 3, 0, 0);
    else if (key.indexOf('castle') === 0) m = M.get('castle', +key[6], 0, 0);
    else if (key.indexOf('center') === 0) m = M.get('center', +key[6] || 0, 0, 0);
    else if (key === 'wall') m = M.get('wall', 10, 0, 0);
    else if (key === 'sawmill') m = M.get('sawmill', -1, 0, 0);
    else m = M.get(key, 0, 0, 0);
    return thumbs[k] = R.thumb(m, size || 48).toDataURL();
  }
  // 費用が蓄えの上限を超えていると, いくら待ってもたまらない.それを先に知らせる.
  function capNote(cost) {
    const cap = Sim.cap(S);
    for (const k in cost) if (k !== 'gold' && cost[k] > cap) return '<div class="warn capn">' + ic('i_full') + goodName(k) + ' 저장 한도는 ' + cap + '. 창고를 지으면 늘어난다.</div>';
    return '';
  }
  function costHtml(cost, check, named) {
    if (!cost) return '';
    let h = '';
    for (const k in cost) {
      const have = k === 'gold' ? S.gold : S.stock[k];
      h += '<span class="c' + (check && have < cost[k] ? ' lack' : '') + '">' + ic(k) + (named ? goodName(k) + ' ' : '') + cost[k] + '</span>';
    }
    return h;
  }
  const goodName = g => g === 'gold' ? '금화' : RF.GOODS[g].n;

  // ───────── 組み立て ─────────
  UI.init = function (app) {
    App = app; root = $('ui');
    root.innerHTML =
      '<div id="hud" class="hidden">' +
      '<div id="topbar">' +
      '<div id="town" class="pill btn" data-tip="txt:광장으로 돌아가기"><span id="tierName"></span><span id="townName"></span></div>' +
      '<div id="vitals" class="pill">' +
      '<span class="chip" id="cPop" data-tip="vital:pop">' + ic('i_pop') + '<b id="vPop"></b></span>' +
      '<span class="chip" id="cStaff" data-tip="vital:staff">' + ic('i_staff') + '<b id="vStaff"></b></span>' +
      '<span class="chip" id="cGold" data-tip="vital:gold">' + ic('gold') + '<b id="vGold"></b></span>' +
      '</div>' +
      '<div id="goods" class="pill"></div>' +
      '<div id="ctrl" class="pill">' +
      '<button class="sb" data-speed="0" data-tip="txt:멈춤(Space)">Ⅱ</button><button class="sb" data-speed="1" data-tip="txt:보통 속도(1)">▶</button><button class="sb" data-speed="2" data-tip="txt:2배속(2)">▶▶</button><button class="sb" data-speed="3" data-tip="txt:3배속(3)">▶▶▶</button>' +
      '<span class="sep"></span>' +
      '<button class="ib" id="bPhoto" data-tip="txt:사진 모드(P)">' + ic('i_cam') + '</button>' +
      '<button class="ib" id="bBook" data-tip="txt:거리 기록">' + ic('i_book') + '</button>' +
      '<button class="ib" id="bMenu" data-tip="txt:메뉴(Esc)">' + ic('i_gear') + '</button>' +
      '</div></div>' +
      '<div id="goal" class="panel"></div>' +
      '<div id="inspector" class="panel hidden"></div>' +
      '<div id="buildbar"><div id="cards"></div><div id="tabs"></div></div>' +
      '<div id="campad">' +
      '<button data-key="KeyQ" data-tip="txt:왼쪽으로 돌리기(Q/우클릭 드래그)">◀</button><button id="bNorth" data-tip="txt:방향 되돌리기(Home)">N</button><button data-key="KeyE" data-tip="txt:오른쪽으로 돌리기(E/우클릭 드래그)">▶</button>' +
      '<button data-key="Minus" data-tip="txt:멀어지기(휠)">-</button><button id="bNeeds" data-tip="txt:집이 원하는 것 계속 표시(N)">' + ic('i_house') + '</button><button data-key="Equal" data-tip="txt:가까이(휠)">+</button>' +
      '</div>' +
      '<div id="toasts"></div><div id="banner" class="hidden"></div>' +
      '<div id="photobar" class="pill hidden"></div>' +
      '</div>' +
      '<div id="tip" class="hidden"></div><div id="cardtip" class="hidden"></div>' +
      '<div id="title"></div><div id="modal" class="hidden"><div class="sheet panel"></div></div>';
    for (const id of ['hud', 'tierName', 'townName', 'vPop', 'vStaff', 'vGold', 'cPop', 'cStaff', 'cGold', 'goods', 'goal', 'inspector', 'cards', 'tabs', 'tip', 'cardtip', 'toasts', 'banner', 'title', 'modal', 'photobar', 'campad', 'bNeeds']) el[id] = $(id);
    el.sheet = el.modal.querySelector('.sheet');

    // 押したとき
    root.addEventListener('mousedown', e => {
      const t = e.target.closest('[data-act],[data-item],[data-cat],[data-speed],[data-key],[data-m]');
      if (!t || e.button !== 0) return;
      const d = t.dataset;
      if (d.key) { RF.Input.keys.add(d.key); App.orbit = false; return; }
      if (d.act) { act(d.act); e.preventDefault(); return; }
      if (d.item) { pickItem(d.item); return; }
      if (d.cat) { setCat(d.cat); sfx('click'); return; }
      if (d.speed !== undefined) { App.setSpeed(+d.speed); sfx('click'); return; }
      if (d.m) { menuAct(d.m, t); return; }
    });
    window.addEventListener('mouseup', () => { for (const k of ['KeyQ', 'KeyE', 'Minus', 'Equal']) RF.Input.keys.delete(k); });
    $('town').addEventListener('click', () => { if (S.center) { R.focus((S.cx + 0.5) * VT, (S.cy + 0.5) * VT); App.select(S.center.id); } });
    $('bPhoto').addEventListener('click', () => { sfx('photo'); App.setPhoto(true); });
    $('bBook').addEventListener('click', () => { sfx('click'); UI.openBook(); });
    $('bMenu').addEventListener('click', () => { sfx('click'); UI.openMenu(); });
    $('bNorth').addEventListener('click', () => { R.cam.tth = Math.round(R.cam.tth / 6.2832) * 6.2832; });
    el.bNeeds.addEventListener('click', () => { App.showNeeds = !App.showNeeds; el.bNeeds.classList.toggle('on', App.showNeeds); });
    // 近づけたときの説明
    root.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-tip]');
      if (!t) { hideCardTip(); return; }
      showCardTip(t);
    });
    root.addEventListener('mouseleave', hideCardTip);
    el.modal.addEventListener('mousedown', e => { if (e.target === el.modal && modal && modal.soft) UI.closeModal(); });
    window.addEventListener('resize', fit);
    fit();
    UI.showTitle();
  };
  function fit() { document.documentElement.style.setProperty('--u', window.innerWidth >= 2300 ? 3 : 2); }
  function sfx(n) { if (RF.Audio) RF.Audio.sfx(n); }

  UI.enter = function (st) {
    S = st;
    el.hud.classList.remove('hidden'); el.hud.classList.remove('photo');
    el.title.classList.add('hidden');
    el.photobar.classList.add('hidden');
    newItems = {}; lastInsp = null; lastGoal = ''; chipKey = ''; cardKey = ''; toastGate = {};
    el.toasts.innerHTML = ''; el.banner.classList.add('hidden');
    if (!S.stats.tips) S.stats.tips = {};
    buildTabs(); setCat('road');
    UI.selectionChanged(); UI.speedChanged();
    update(true);
  };

  // ───────── 建設バー ─────────
  function buildTabs() {
    let h = '';
    for (const c of RF.CATS) h += '<button class="tab" data-cat="' + c.id + '">' + ic(TABIC[c.id]) + '<span>' + c.name + '</span><i class="dot"></i></button>';
    el.tabs.innerHTML = h;
  }
  function setCat(c) {
    cat = c; cardKey = '';
    for (const t of el.tabs.children) t.classList.toggle('on', t.dataset.cat === c);
    buildCards();
  }
  function itemInfo(item) {
    if (item[1] === ':') { const k = item.slice(2), p = RF.PAINT[k]; return { paint: k, d: p, name: p.name, tier: p.tier, cost: p.cost, img: IC.url('p_' + k), pix: true }; }
    const d = B[item];
    return { type: item, d, name: d.name, tier: d.tier, cost: d.cost };
  }
  function buildCards() {
    let h = '';
    for (const item of RF.CAT_ITEMS[cat]) {
      const it = itemInfo(item), locked = it.tier > S.tier;
      h += '<button class="card' + (locked ? ' locked' : '') + (newItems[item] ? ' new' : '') + '" data-item="' + item + '" data-tip="card:' + item + '">' +
        '<span class="thw">' + (it.pix ? '<img class="th pix" src="' + it.img + '" alt="">' : '<img class="th" src="' + thumbUrl(item) + '" alt="">') + '</span>' +
        '<span class="nm">' + (locked && it.tier > S.tier + 1 ? '???' : it.name) + '</span>' +
        (locked ? '<span class="cost lockt">' + RF.TIERS[it.tier].name + ' 단계에 해금</span>' : '<span class="cost">' + (it.cost ? costHtml(it.cost, false) : '<span class="c free">무료</span>') + '</span>') +
        '</button>';
    }
    el.cards.innerHTML = h;
    updCards();
  }
  function updCards() {
    const tool = App.tool;
    for (const c of el.cards.children) {
      const item = c.dataset.item, it = itemInfo(item);
      const on = tool && ((tool.kind === 'paint' && it.paint === tool.p) || (tool.kind === 'build' && it.type === tool.type));
      c.classList.toggle('on', !!on);
      const lack = it.tier <= S.tier && it.cost && Sim.lack(S, it.cost).length > 0;
      c.classList.toggle('lack', !!lack);
      if (it.tier <= S.tier && it.cost) {
        const cs = c.querySelectorAll('.c'); let i = 0;
        for (const k in it.cost) { const have = k === 'gold' ? S.gold : S.stock[k]; if (cs[i]) cs[i].classList.toggle('lack', have < it.cost[k]); i++; }
      }
    }
    for (const t of el.tabs.children) {
      let nw = false; for (const item of RF.CAT_ITEMS[t.dataset.cat]) if (newItems[item]) nw = true;
      t.classList.toggle('new', nw);
    }
  }
  function pickItem(item) {
    const it = itemInfo(item);
    if (it.tier > S.tier) { sfx('error'); return; }
    if (newItems[item]) { delete newItems[item]; const c = el.cards.querySelector('[data-item="' + item + '"]'); if (c) c.classList.remove('new'); }
    const tool = App.tool;
    const same = tool && ((tool.kind === 'paint' && it.paint === tool.p) || (tool.kind === 'build' && it.type === tool.type));
    sfx('click');
    App.setTool(same ? null : it.paint ? { kind: 'paint', p: it.paint } : { kind: 'build', type: it.type });
  }
  UI.toolChanged = function () {
    const t = App.tool;
    if (t) {
      const item = t.kind === 'paint' ? 'p:' + t.p : t.type;
      for (const c of RF.CATS) if (RF.CAT_ITEMS[c.id].indexOf(item) >= 0 && c.id !== cat) setCat(c.id);
    }
    updCards();
    UI.selectionChanged();
    lastTip = ''; el.tip.classList.add('hidden');
  };

  // ───────── 近づけたときの説明 ─────────
  function tipHtml(key) {
    const k = key.slice(0, key.indexOf(':')), v = key.slice(key.indexOf(':') + 1);
    if (k === 'txt') return esc(v);
    if (k === 'good') {
      const cap = Sim.cap(S), n = Math.floor(S.stock[v]);
      let h = '<b>' + goodName(v) + '</b> ' + n + ' / ' + cap;
      if (n >= cap) h += '<div class="warn">비축이 가득 찼다. 창고를 지으면 늘어난다.</div>';
      const f = Sim.flow(S, v), who = o => { let s = ''; for (const k in o) s += (s ? '·' : '') + k + (o[k] > 1 ? '×' + o[k] : ''); return s; };
      const mk = who(f.makers), us = who(f.users);
      if (f.sec >= 20) {
        const per = '<span class="sub">최근 ' + (f.sec >= 55 ? '1분' : Math.round(f.sec) + '초') + '</span> ';
        h += '<div>' + per + '생산 <b class="good">' + f.made + '</b>' + (f.used ? ' 소비 <b class="' + (f.used > f.made ? 'low' : 'mid') + '">' + f.used + '</b>' : '') + (f.built ? ' 건설 사용 <b class="mid">' + f.built + '</b>' : '') + '</div>';
      }
      if (f.sec >= 20 && f.used > f.made) h += '<div class="warn">쓰는 양이 더 많아 줄어들고 있다</div>';
      if (mk) h += '<div class="sub">생산: ' + mk + '</div>';
      if (us) h += '<div class="sub">소비: ' + us + '</div>';
      for (let k = 0; k < f.stuck.length && k < 2; k++) h += '<div class="warn">' + f.stuck[k].name + (f.stuck[k].n > 1 ? ' ' + f.stuck[k].n + '동' : '') + ': ' + f.stuck[k].why + '</div>';
      if (v === 'fish' || v === 'bread') h += '<div class="sub">주민의 먹거리' + (v === 'bread' ? '(생선의 2배로 든든하다)' : '') + '</div>';
      return h;
    }
    if (k === 'vital') {
      if (v === 'pop') return '<b>인구</b> ' + S.pop + ' / 수용 인원 ' + (S.cap || 4) + (S.pop >= (S.cap || 4) ? '<div class="warn">집이 가득 찼다. 집을 지으면 사람이 늘어난다.</div>' : S.stock.fish + S.stock.bread <= 0 || S.hunger >= 5 ? '<div class="warn">먹거리가 부족해 사람이 오지 않는다.</div>' : '<div class="sub">빈 집으로 이사 올 사람이 걸어서 찾아온다.</div>');
      if (v === 'staff') { const short = (S.jobs || 0) - S.pop; return short > 0 ? '<b>일꾼 ' + short + '명 부족</b><div class="sub">집을 늘리거나 건물을 쉬게 한다.</div>' : '<b>놀고 있는 사람</b> ' + (S.idle || 0) + '명<div class="sub">작업장을 지으면 일하기 시작한다.</div>'; }
      if (v === 'gold') return '<b>금화</b> ' + Math.floor(S.gold) + '<div class="sub">주민 세금으로 1분에 +' + (S.taxRate || 0).toFixed(1) + '</div>';
    }
    if (k === 'card') {
      const it = itemInfo(v), d = it.d;
      if (it.tier > S.tier) return '<b>' + (it.tier > S.tier + 1 ? '???' : it.name) + '</b><div class="sub">거리가 「' + RF.TIERS[it.tier].name + '」 단계가 되면 지을 수 있다.</div>';
      let h = '<b>' + it.name + '</b><div class="desc">' + esc(d.desc) + '</div>';
      if (d.out) { h += '<div class="flow">'; if (d.in) { for (const g in d.in) h += ic(g) + d.in[g]; h += ' → '; } for (const g in d.out) h += ic(g) + d.out[g]; h += '<span class="sub">/' + d.time + '초</span></div>'; }
      if (d.workers) h += '<div class="sub">' + ic('i_staff') + '일꾼 ' + d.workers + '명</div>';
      if (it.cost) h += '<div class="costl">비용 ' + costHtml(it.cost, true, true) + '</div>' + capNote(it.cost);
      if (it.type) {
        const cs = RF.COMBOS.filter(c => c.a === it.type);
        for (const c of cs) h += S.disc[c.id] ? '<div class="cb">' + ic('i_star') + '<b>' + c.name + '</b>: ' + esc(c.text) + '</div>' : '<div class="cb un">' + ic('i_star') + '???(아직 찾지 못한 궁합)</div>';
      }
      if (d.drag || it.paint) h += '<div class="sub">누른 채 따라 그려 놓을 수 있다</div>';
      return h;
    }
    return '';
  }
  function showCardTip(t) {
    tipKey = t.dataset.tip;
    const h = tipHtml(tipKey);
    if (!h) { hideCardTip(); return; }
    const c = el.cardtip; c.innerHTML = h; c.classList.remove('hidden');
    const r = t.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
    let x = r.left + r.width / 2 - w / 2, y = r.top - hh - 8;
    if (y < 6) y = r.bottom + 8;
    x = Math.max(6, Math.min(window.innerWidth - w - 6, x));
    c.style.left = x + 'px'; c.style.top = y + 'px';
    const item = t.dataset.item;
    if (item && newItems[item]) { delete newItems[item]; t.classList.remove('new'); updCards(); }
  }
  function hideCardTip() { tipKey = null; el.cardtip.classList.add('hidden'); }

  // ───────── 置く前の見通し(カーソルのそば) ─────────
  function lackHtml(l) { if (!l || !l.length) return ''; let h = ' '; for (const k of l) h += ic(k); return h; }
  function effCls(v) { return v >= 0.9 ? 'good' : v >= 0.5 ? 'mid' : 'low'; }
  function ghostTip(g) {
    if (g.just) return '';   // 置いた·なぞった直後は, その場所の説明を出さない
    if (g.paint) {
      if (g.same) return '<div class="sub">' + (g.paint === 'field' ? '이미 밭이다' : g.paint === 'cobble' ? '이미 돌바닥이다' : '이미 길이다') + '</div>';
      if (!g.ok) return g.why ? '<div class="bad">' + esc(g.why) + lackHtml(g.lack) + '</div>' : '';
      if (g.paint === 'field' && g.fi) {
        if (!S.blds.some(b => b.type === 'farm')) return '<div class="warn">밭을 가는 농장이 아직 없다</div>';
        if (!g.fi.near) return '<div class="warn">농장 범위 밖. 여기 밭은 아무도 갈지 않는다</div>';
        if (!g.fi.room) return '<div class="warn">이 농장은 이미 밭을 12칸 가지고 있다</div>';
        return g.fi.rich ? '<div><b class="good">밝은 풀밭</b> <span class="sub">밀이 잘 자란다</span></div>' : '<div>농장의 밭이 된다 <span class="sub">현재 ' + g.fi.n + '칸 (8칸에서 100%, 최대 12칸)</span></div>';
      }
      return '';
    }
    const d = B[g.type], p = g.prev;
    let h = '';
    if (!p.ok) {
      if (!p.lack) return '<div class="bad">' + esc(p.why) + '</div>';
      h += '<div class="bad">재료가 부족합니다</div>';
      for (const k of p.lack) {
        const need = d.cost[k] - Math.floor(k === 'gold' ? S.gold : S.stock[k]);
        let mk = ''; if (k === 'gold') mk = '주민 세금으로 쌓인다'; else for (const t in B) if (B[t].out && B[t].out[k]) mk = B[t].name + ' 생산';
        h += '<div>' + ic(k) + goodName(k) + ' 앞으로 <b class="low">' + need + '</b> <span class="sub">' + mk + '</span></div>';
      }
    }
    if (d.res) {
      const rn = RESN[d.res];
      if (d.res === 'field' && !p.resN) h += '<div class="sub">지은 뒤, 근처에 「밭」을 따라 그린다</div>';
      else h += '<div>효율 <b class="' + effCls(p.eff) + '">' + pct(p.eff) + '</b> <span class="sub">' + rn[0] + ' ' + p.resN + rn[1] + '</span></div>';
      if (d.res !== 'field' && p.eff < 0.02) h += '<div class="warn">주변에 ' + rn[0] + ' 없음. 여기서는 일할 수 없다</div>';
      if (p.shared) h += '<div class="sub">그중 ' + p.shared + rn[1] + ' 다른 오두막과 공유</div>';
    } else if (d.out) h += '<div>효율 <b class="' + effCls(p.eff) + '">' + pct(p.eff) + '</b></div>';
    if (p.hurt) for (let k = 0; k < p.hurt.length && k < 2; k++) {
      const u = p.hurt[k], un = RESN[u.res];
      h += '<div class="warn">옆 ' + u.name + ' ' + pct(u.a) + ' → ' + pct(u.b) + '로 떨어진다</div>';
      h += '<div class="sub">(' + (u.cut ? '이 아래 ' + un[0] + ' ' + u.cut + un[1] + ' 사라짐' : '') + (u.cut && u.sh ? '·' : '') + (u.sh ? un[0] + ' ' + u.sh + un[1] + ' 공유' : '') + ')</div>';
    }
    if (g.type === 'store' && p.ok) {
      let n = 0;
      for (const b of S.blds) { const bd = B[b.type]; if (!bd.out || b.built < 1 || !b.conn || b.door < 0) continue; const cur = S._dS[b.door] + 1; if (Math.abs(b.x + b.size / 2 - g.x - 1) + Math.abs(b.y + b.size / 2 - g.y - 1) + 1 < cur) n++; }
      h += '<div>저장 한도 <b class="good">+' + RF.STORE_ADD + '</b></div>' + (n ? '<div>' + ic('i_road') + '작업장 <b class="good">' + n + '</b>동의 배달처가 가까워진다</div>' : '<div class="sub">근처에 배달처가 가까워지는 작업장이 없다</div>');
    }
    for (const c of p.combos) h += c.known ? '<div class="cb">' + ic('i_star') + c.name + '</div>' : '<div class="cb un">' + ic('i_star') + '여기에는 뭔가 있을 것 같다…</div>';
    if (p.mage) h += '<div class="cb">' + ic('i_star') + '마법사의 탑의 힘 +25%</div>';
    if (d.svc) h += '<div>' + ic('i_house') + '집 <b>' + p.covers.length + '</b>채에 닿는다</div>';
    if (g.type === 'house') {
      let s = '';
      for (const k of ['water', 'market', 'faith', 'tavern']) if (p.sv[k]) s += ic('n_' + k);
      if (s) h += '<div>닿는 것 ' + s + '</div>';
      if (S.tier >= 2) h += '<div>경관 <b class="' + (p.appeal >= H.appealNeed ? 'good' : p.appeal >= 2 ? 'mid' : 'low') + '">' + (Math.round(p.appeal * 10) / 10) + '</b><span class="sub">/' + H.appealNeed + '</span></div>';
    }
    if (!p.road && p.ok) h += '<div class="warn">' + ic('i_road') + '길에 면해 있지 않다' + (g.type === 'house' ? '(이어질 때까지 사람이 오지 않는다)' : d.workers || d.svc || d.store ? '(이어질 때까지 일하지 않는다)' : '') + '</div>';
    return h;
  }
  UI.nudgeTip = function () { el.tip.classList.remove('shake'); void el.tip.offsetWidth; el.tip.classList.add('shake'); };

  // ───────── 建物の詳細 ─────────
  function closeBtn() { return '<button class="x" data-act="close">×</button>'; }
  function needRow(list) {
    let h = '';
    for (const n of list) h += '<span class="need ' + (n.ok ? 'ok' : 'ng') + '" data-tip="txt:' + RF.NEED_NAME[n.k] + (n.ok ? '(닿아 있다)' : '(부족하다)') + '">' + ic('n_' + n.k) + ic(n.ok ? 'i_ok' : 'i_no', 'mk') + '</span>';
    return h;
  }
  function stLine(st) { return st.s ? '<div class="st ' + st.k + '"><i></i>' + esc(st.s) + '</div>' : ''; }
  function inspHtml() {
    if (App.selW) return walkerHtml();
    const b = Sim.byId(S, App.sel);
    if (!b) return '';
    const d = B[b.type], st = Sim.statusText(S, b);
    let h = '', name = d.name, tk = b.type;
    if (b.type === 'house') { name = H.names[b.lvl]; tk = 'house' + b.lvl; }
    if (b.type === 'center') { name = RF.TIERS[S.tier].hall; tk = 'center' + S.tier; }
    if (b.type === 'castle') { name = RF.CASTLE[b.lvl || 1].name; tk = 'castle' + (b.lvl || 1); }
    h += '<div class="hd"><img class="th" src="' + thumbUrl(tk) + '" alt=""><div><b class="nm">' + name + '</b>' + (b.type === 'center' ? '' : stLine(st)) + '</div>' + closeBtn() + '</div>';
    if (b.built < 1) { h += '<div class="bar"><i id="pB"></i></div>' + btns(b, d); return h; }

    if (b.type === 'house') {
      const nd = Sim.houseNeeds(S, b);
      h += '<div class="row">' + ic('i_pop') + '주민 <b>' + b.res + '</b> / ' + H.cap[b.lvl] + (b.res < H.cap[b.lvl] && b.conn ? ' <span class="sub">' + (b.inc > 0 ? '이사 올 사람이 오는 중' : S.stock.fish + S.stock.bread <= 0 || S.hunger >= 5 ? '먹거리가 없어 사람이 오지 않는다' : '곧 사람이 찾아온다') + '</span>' : '') + '</div>';
      h += '<div class="lbl">현재 생활</div><div class="needs">' + needRow(nd.cur) + '</div>';
      if (b.lvl < 4) {
        if (nd.locked) h += '<div class="lbl">다음 단계: 「' + H.names[b.lvl + 1] + '」</div><div class="sub">거리가 「' + RF.TIERS[S.tier + 1].name + '」 단계가 되면 더 자란다.</div>';
        else h += '<div class="lbl">다음 단계: 「' + H.names[b.lvl + 1] + '」</div><div class="needs">' + needRow(nd.next) + '</div>';
      } else h += '<div class="sub">더없이 만족스럽다.</div>';
      if (S.tier >= 2 || b.lvl >= 3) {
        const ap = S._appeal[b.y * RF.N + b.x], parts = Sim.appealParts(S, b.x, b.y);
        h += '<div class="lbl">경관 <b class="' + (ap >= H.appealNeed ? 'good' : 'mid') + '">' + (Math.round(ap * 10) / 10) + '</b> / ' + H.appealNeed + '</div><div class="parts">';
        for (const p of parts) h += '<span class="' + (p.v < 0 ? 'neg' : 'pos') + '">' + p.n + ' ' + (p.v > 0 ? '+' : '') + p.v + '</span>';
        h += (parts.length ? '' : '<span class="sub">주변에 아무것도 없다</span>') + '</div>';
      }
    } else if (b.type === 'center') {
      const c = Sim.tierCheck(S);
      h += '<div class="row">' + RF.TIERS[S.tier].name + '「' + esc(S.name) + '」</div>';
      if (b.upT > 0) h += '<div class="lbl">개축 중…</div><div class="bar"><i id="pB"></i></div>';
      else if (c) {
        h += '<div class="lbl">「' + c.t.name + '」 단계 ― ' + c.t.hall + '로 개축</div><div class="reqs">';
        for (const n of c.need) h += '<span class="' + (n.a >= n.b ? 'ok' : 'ng') + '">' + n.n + ' <b>' + Math.min(n.a, n.b) + '</b>/' + n.b + '</span>';
        h += '</div><div class="costl">비용 ' + costHtml(c.t.cost, true) + '</div>' + capNote(c.t.cost);
        const un = unlocks(S.tier + 1);
        if (un.length) h += '<div class="sub">개축하면: ' + un.join('·') + ' 건설 가능</div>';
        h += '<div class="btns"><button class="go' + (c.ok ? '' : ' off') + '" data-act="upgrade">개축</button></div>';
      } else h += '<div class="sub">거리는 가장 큰 모습이 되었다.' + (S.won ? '' : '「명소」에서 왕성을 쌓아 보자.') + '</div>';
      h += '<div class="row sm">' + ic('i_full') + '저장량 각 ' + Sim.cap(S) + '</div>';
    } else if (b.type === 'castle') {
      const c = Sim.castleCheck(S);
      if (b.upT > 0) h += '<div class="lbl">건설 중…</div><div class="bar"><i id="pB"></i></div>';
      else if (c) {
        h += '<div class="lbl">다음은 「' + c.st.name + '」</div><div class="costl">비용 ' + costHtml(c.st.cost, true) + '</div>' + capNote(c.st.cost);
        h += '<div class="btns"><button class="go' + (c.ok ? '' : ' off') + '" data-act="castle">쌓아 올리기</button></div>';
      } else h += '<div class="sub">왕성이 완성되었다. 이 거리의 자랑.</div>';
      if (b.lvl < 3) h += btns(b, d);
      return h;
    } else {
      if (d.out) {
        h += '<div class="flow">'; if (d.in) { for (const g in d.in) h += ic(g) + d.in[g]; h += ' → '; } for (const g in d.out) h += ic(g) + d.out[g];
        h += '</div><div class="bar"><i id="pB"></i></div>';
        h += '<div class="row">효율 <b class="' + effCls(b.eff) + '">' + pct(b.eff) + '</b></div><div class="parts">';
        if (d.res) { const rn = RESN[d.res]; h += '<span class="' + (b.effRes >= 0.9 ? 'pos' : 'neg') + '">' + rn[0] + ' ' + b.resN + rn[1] + (b.resSh ? '(그중 ' + b.resSh + rn[1] + ' 공유)' : '') + ' → ' + pct(b.effRes) + '</span>'; }
        for (const id of b.cb) { const c = RF.COMBOS.find(q => q.id === id); h += '<span class="pos">' + ic('i_star') + c.name + (c.eff ? ' +' + pct(c.eff) : '') + '</span>'; }
        if (b.mage) h += '<span class="pos">' + ic('i_star') + '마법사의 탑 +25%</span>';
        h += '</div>';
        const dist = b.conn && b.door >= 0 ? S._dS[b.door] : 32767;
        if (dist < 32767) {
          const T = d.time / Math.max(0.01, b.eff * Math.max(0.01, b.staff)), rt = 2 * (dist + 1) / 1.75 + 0.5;
          const rate = Math.min(1 / T, 2 / rt) * 60;
          let o = ''; for (const g in d.out) o += ic(g) + '약 ' + (Math.round(rate * d.out[g] * 10) / 10);
          const far = 2 * T / rt;   // 1 より小さいほど, 運ぶのが追いついていない
          h += '<div class="row sm">배달처까지 <b>' + (dist + 1) + '</b>칸' + (far < 0.85 ? '<span class="warn">(멀어서 다 옮기지 못한다)</span>' : far < 1 ? '<span class="sub">(운반에 약간 애를 먹고 있다)</span>' : '') + '</div>' + (far < 0.85 ? '<div class="row sm sub">근처에 창고를 지으면 운반 수고가 줄어든다.</div>' : '');
          if (b.eff > 0.02 && b.staff > 0) h += '<div class="row sm">1분에 ' + o + '</div>';
        }
      }
      if (d.svc) {
        let n = 0; const r = d.rad + (b.radB || 0);
        for (const hh of S.blds) if (hh.type === 'house' && Math.hypot(b.x + b.size / 2 - hh.x - 0.5, b.y + b.size / 2 - hh.y - 0.5) <= r) n++;
        h += '<div class="row">' + ic('i_house') + '집 <b>' + n + '</b>채에 닿는다</div>';
        if (b.cb.length) { h += '<div class="parts">'; for (const id of b.cb) { const c = RF.COMBOS.find(q => q.id === id); h += '<span class="pos">' + ic('i_star') + c.name + '</span>'; } h += '</div>'; }
        if (d.uses) h += '<div class="row sm">' + ic(d.uses) + goodName(d.uses) + ' 조금씩 사용</div>';
      }
      if (d.aura) { h += '<div class="row">주변 작업장의 효율이 25% 오른다</div>'; if (b.cb.length) h += '<div class="parts"><span class="pos">' + ic('i_star') + '마정석의 공명</span></div>'; }
      if (d.workers) h += '<div class="row sm">' + ic('i_staff') + '일꾼 <b>' + Math.round(b.staff * d.workers) + '</b> / ' + d.workers + '</div>';
      if (b.type === 'store') h += '<div class="row">' + ic('i_full') + '저장량 각 ' + Sim.cap(S) + '</div><div class="sub">작업장의 배달처가 된다. 가까이 둘수록 운반 수고가 줄어든다.</div>';
      if (b.type === 'trade') h += tradeHtml(b);
      const ak = RF.APPEAL_OF[b.type];
      if (ak && !d.out) { const A = RF.APPEAL[ak]; h += '<div class="row sm">주변 경관 ' + (A.v > 0 ? '+' : '') + A.v + '</div>'; }
      else if (ak && RF.APPEAL[ak].v < 0 && S.tier >= 2) h += '<div class="row sm warn">주변 경관 ' + RF.APPEAL[ak].v + '</div>';
    }
    h += btns(b, d);
    return h;
  }
  function btns(b, d) {
    if (b.type === 'center') return '';
    let h = '<div class="btns">';
    if (d.workers && b.built >= 1) h += '<button data-act="toggle">' + (b.on ? '쉬게 하기' : '일하게 하기') + '</button>';
    h += '<button class="danger" data-act="demolish" data-tip="txt:비용의 절반이 돌아온다(짓자마자라면 전액)">철거</button></div>';
    return h;
  }
  function tradeHtml(b) {
    let h = '<div class="lbl">매매' + (b.priceB ? ' <span class="pos">' + ic('i_star') + '강나루 항구 판매가 +50%</span>' : '') + '</div><div class="trade">';
    for (const g of RF.GOOD_ORDER) {
      if (!(S.stock[g] > 0 || S.stats.made[g] || S.trade[g])) continue;
      const m = S.trade[g], pr = RF.PRICE[g];
      h += '<div class="tr">' + ic(g) + '<span class="n">' + Math.floor(S.stock[g]) + '</span>' +
        '<button class="' + (m === 'sell' ? 'on' : '') + '" data-act="trade:' + g + ':sell" data-tip="txt:20을 넘는 만큼 판다(1개 금화 ' + (Math.round(pr * (1 + (b.priceB || 0)) * 10) / 10) + ')">판매</button>' +
        '<button class="' + (m === 'buy' ? 'on' : '') + '" data-act="trade:' + g + ':buy" data-tip="txt:30 아래로 내려가면 산다(1개 금화 ' + Math.ceil(pr * 2.5) + ')">구매</button></div>';
    }
    return h + '</div>';
  }
  function walkerHtml() {
    const w = S.walkers.find(q => q.id === App.selW);
    if (!w) return '';
    const name = RF.FOLK_NAMES[w.look % RF.FOLK_NAMES.length];
    let s = '';
    if (w.k === 'haul') { let g = ''; for (const k in w.carry) g = goodName(k); s = g + ' 배달처로 운반 중'; }
    else if (w.k === 'back') s = '작업장으로 돌아가는 중';
    else if (w.k === 'settler') s = '이 거리로 이사 왔다';
    else if (w.k === 'stroll') { const t = Sim.byId(S, w.to); s = w.ret ? '집으로 돌아가는 중' : (t ? (t.type === 'house' ? '이웃집' : t.type === 'center' ? '광장' : B[t.type].name) + ' 쪽으로 외출 중' : '산책 중'); }
    else s = '거리를 떠나는 중…';
    return '<div class="hd"><div><b class="nm">' + name + '</b><div class="st ok"><i></i>' + s + '</div></div>' + closeBtn() + '</div>' +
      '<div class="btns"><button data-act="follow">' + (App.follow === w.id ? '따라가기 그만두기' : '따라가기') + '</button></div>';
  }
  function unlocks(tier) {
    const r = [];
    for (const c of RF.CATS) for (const item of RF.CAT_ITEMS[c.id]) { const it = itemInfo(item); if (it.tier === tier) r.push(it.name); }
    return r;
  }
  function act(a) {
    const b = Sim.byId(S, App.sel);
    if (a === 'close') { App.sel = 0; App.selW = 0; App.follow = 0; UI.selectionChanged(); return; }
    if (a === 'follow') { App.follow = App.follow === App.selW ? 0 : App.selW; sfx('click'); UI.selectionChanged(); return; }
    if (a === 'see') { const gl = RF.GOALS[S.goal], q = gl && gl.at && gl.at(S); if (q) { R.focus((q[0] + 0.5) * VT, (q[1] + 0.5) * VT, Math.max(R.cam.ts || R.cam.s, 2)); sfx('click'); } return; }
    if (!b) return;
    if (a === 'toggle') { b.on = !b.on; if (!b.on) b.cyc = b.cyc && false; S.dirty = true; sfx('click'); }
    else if (a === 'demolish') { if (Sim.demolish(S, b)) { App.sel = 0; } }
    else if (a === 'upgrade') { if (Sim.upgradeCenter(S)) sfx('upstart'); else sfx('error'); }
    else if (a === 'castle') { if (Sim.castleNext(S)) sfx('upstart'); else sfx('error'); }
    else if (a.indexOf('trade:') === 0) { const p = a.split(':'); S.trade[p[1]] = S.trade[p[1]] === p[2] ? null : p[2]; if (!S.trade[p[1]]) delete S.trade[p[1]]; sfx('click'); }
    lastInsp = null; updInsp();
  }
  UI.selectionChanged = function () { lastInsp = null; updInsp(); };
  function updInsp() {
    const h = (App.sel || App.selW) && !App.tool ? inspHtml() : '';
    if (h !== lastInsp) {
      lastInsp = h;
      el.inspector.innerHTML = h;
      el.inspector.classList.toggle('hidden', !h);
      if (!h && (App.sel || App.selW) && !App.tool) { App.sel = 0; App.selW = 0; }
    }
    const pb = $('pB');
    if (pb) { const b = Sim.byId(S, App.sel); if (b) pb.style.width = (100 * (b.built < 1 ? b.built : b.upT > 0 ? 1 - b.upT / b.upDur : b.cyc ? b.prog : 0)).toFixed(0) + '%'; }
  }

  // ───────── 上の帯·목표 ─────────
  function updTop() {
    el.tierName.textContent = RF.TIERS[S.tier].name; el.townName.textContent = S.name;
    const cap = S.cap || 4;
    el.vPop.textContent = S.pop + '/' + cap; el.cPop.classList.toggle('amber', S.pop >= cap);
    const short = (S.jobs || 0) - S.pop;
    el.vStaff.textContent = short > 0 ? '-' + short : (S.idle || 0); el.cStaff.classList.toggle('red', short > 0);
    el.vGold.textContent = Math.floor(S.gold);
    const sc = Sim.cap(S), vis = [];
    for (const g of RF.GOOD_ORDER) if (g === 'wood' || g === 'fish' || S.stock[g] > 0 || S.stats.made[g]) vis.push(g);
    const key = vis.join(',');
    if (key !== chipKey) {
      chipKey = key;
      let h = ''; for (const g of vis) h += '<span class="chip" data-g="' + g + '" data-tip="good:' + g + '">' + ic(g) + '<b></b></span>';
      el.goods.innerHTML = h;
    }
    const food0 = S.stock.fish + S.stock.bread <= 0;
    const miss = {}; for (const b of S.blds) if (b.st === 'noin' && b.miss) miss[b.miss] = 1;
    for (const c of el.goods.children) {
      const g = c.dataset.g, n = Math.floor(S.stock[g]);
      c.lastChild.textContent = n;
      c.classList.toggle('amber', n >= sc);
      c.classList.toggle('red', n <= 0 && (((g === 'fish' || g === 'bread') && food0) || !!miss[g]));
    }
  }
  function updGoal() {
    let h;
    if (S.goal >= RF.GOALS.length) h = S.won ? '<div class="gt">왕성의 거리가 완성되었다.</div><div class="gh">이제는 마음 가는 대로. 사진 모드(P)로 둘러봐도 좋다.</div>' : '';
    else {
      const g = RF.GOALS[S.goal], p = g.prog(S), a = Math.min(p[0], p[1]);
      h = '<div class="gl">목표 ' + (S.goal + 1) + '<span>/' + RF.GOALS.length + '</span></div><div class="gt">' + esc(g.text) + '</div>' +
        '<div class="gp"><div class="bar"><i style="width:' + Math.round(100 * a / p[1]) + '%"></i></div><b>' + (g.label ? g.label(S) : a + '/' + p[1]) + '</b>' + (g.gift ? '<span class="gift">달성 시 ' + costHtml(g.gift, false, true) + '</span>' : '') + '</div>' +
        '<div class="gh">' + esc(g.hint) + (g.at && g.at(S) ? ' <button class="see" data-act="see">' + g.atName + ' 보기</button>' : '') + '</div>';
    }
    if (h !== lastGoal) { lastGoal = h; el.goal.innerHTML = h; el.goal.classList.toggle('hidden', !h); }
  }

  // ───────── お知らせ ─────────
  function toast(html, cls, ms) {
    const d = document.createElement('div');
    d.className = 'toast ' + (cls || '');
    d.innerHTML = html;
    el.toasts.appendChild(d);
    while (el.toasts.children.length > 3) el.toasts.removeChild(el.toasts.firstChild);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 500); }, ms || 4500);
  }
  UI.toast = toast;
  function gated(key, sec) { const t = performance.now() / 1000; if (toastGate[key] && t - toastGate[key] < sec) return false; toastGate[key] = t; return true; }
  function tipOnce(key, html) { if (S.stats.tips[key]) return; S.stats.tips[key] = 1; toast(html, 'tip', 8000); }
  function banner(title, sub, ms) {
    el.banner.innerHTML = '<div class="bt">' + title + '</div>' + (sub ? '<div class="bs">' + sub + '</div>' : '');
    el.banner.classList.remove('hidden'); el.banner.classList.remove('show'); void el.banner.offsetWidth; el.banner.classList.add('show');
    clearTimeout(banner.t); banner.t = setTimeout(() => el.banner.classList.add('hidden'), ms || 6000);
  }
  UI.onEvent = function (st, e) {
    switch (e.t) {
      case 'disc': { const c = RF.COMBOS.find(q => q.id === e.id); toast(ic('i_star') + '<div><b>궁합 발견: ' + c.name + '</b><div>' + esc(c.text) + '</div></div>', 'disc', 9000); break; }
      case 'goal': { const g = RF.GOALS.find(q => q.id === e.id); toast(ic('i_ok') + '<div><b>목표 달성</b>' + (e.gift ? ' <span class="gift">' + costHtml(e.gift, false) + '</span>' : '') + '<div>' + esc(g.text) + '</div></div>', 'goal', 3500); lastGoal = ''; el.goal.classList.remove('flash'); void el.goal.offsetWidth; el.goal.classList.add('flash'); break; }
      case 'tier': {
        const un = [];
        for (const c of RF.CATS) for (const item of RF.CAT_ITEMS[c.id]) { const it = itemInfo(item); if (it.tier === e.tier) { newItems[item] = 1; un.push(it.name); } }
        banner(RF.TIERS[e.tier].name + ' 단계 달성', (un.length ? '새로 지을 수 있는 것: ' + un.join('·') : ''), 8000);
        cardKey = ''; buildCards();
        break;
      }
      case 'stage': if (!S.won) banner(RF.CASTLE[e.lvl].name + ' 완공', '앞으로 ' + (3 - e.lvl) + '단계면 왕성이 완성된다', 6000); break;
      case 'warn': if (e.k === 'hunger') toast(ic('i_warn') + '<div><b>먹거리가 떨어졌다</b><div>이대로는 주민이 떠나 버린다. 어부 오두막이나 빵집을 늘리자.</div></div>', 'bad', 8000); break;
      case 'left': if (gated('left', 20)) toast(ic('i_warn') + '<div>배고픈 주민이 거리를 떠났다…</div>', 'bad', 5000); break;
      case 'evolve': {
        const k = 'ev' + e.lvl;
        if (!S.stats.tips[k]) { S.stats.tips[k] = 1; toast(ic('i_up') + '<div><b>집 개축: 「' + H.names[e.lvl] + '」</b><div>' + (e.lvl === 2 ? '생활이 충족된 집은 저절로 자란다. 살 수 있는 사람도 세금도 늘어난다.' : e.lvl === 3 ? '읍내 가옥에는 6명이 살 수 있다.' : '석조 저택에는 9명이 살 수 있다. 거리 최고의 주거.') + '</div></div>', 'goal', 7000); }
        break;
      }
      case 'devolve': if (gated('dev', 25)) toast(ic('i_warn') + '<div><b>집이 시들어 버렸다</b><div>원하는 것이 오래 닿지 않으면 이전 모습으로 돌아간다. 집을 클릭해 확인하자.</div></div>', 'bad', 7000); break;
      case 'built': { const b = Sim.byId(S, e.id); if (b && B[b.type].out && !b.conn) tipOnce('noroad', ic('i_road') + '<div><b>길에 면하지 않은 건물은 일할 수 없다</b><div>「길」로 이으면 운반꾼이 광장이나 창고로 배달하기 시작한다.</div></div>'); break; }
    }
  };

  // ───────── 毎こま ─────────
  function update(force) {
    updTop(); updGoal(); updCards(); updInsp();
    // その場に合わせたひとこと(一度だけ)
    if (S.goal >= 2) {
      if (S.pop >= (S.cap || 4) && S.pop > 4) tipOnce('cap', ic('i_house') + '<div><b>집이 가득 찼다</b><div>집을 지으면 또 사람이 이사 온다.</div></div>');
      if ((S.jobs || 0) > S.pop + 1) tipOnce('staff', ic('i_staff') + '<div><b>일꾼이 부족하다</b><div>집을 늘려 사람을 부르거나, 건물을 클릭해 쉬게 하자.</div></div>');
      const cap = Sim.cap(S); for (const g of RF.GOOD_ORDER) if (S.stock[g] >= cap) { tipOnce('full', ic('i_full') + '<div><b>비축이 가득 찼다</b><div>「창고」를 지으면 저장량이 늘어난다.</div></div>'); break; }
    }
  }
  UI.frame = function (dt) {
    if (!S || !App.running) return;
    tAcc += dt; tSlow += dt;
    if (tAcc > 0.25) { tAcc = 0; update(); if (tipKey && !el.cardtip.classList.contains('hidden') && (tipKey[0] === 'g' || tipKey[0] === 'v')) el.cardtip.innerHTML = tipHtml(tipKey); }
    const pb = $('pB');
    if (pb) { const b = Sim.byId(S, App.sel); if (b) pb.style.width = (100 * (b.built < 1 ? b.built : b.upT > 0 ? 1 - b.upT / b.upDur : b.cyc ? b.prog : 0)).toFixed(0) + '%'; }
    // カーソルのそばの見通し
    const m = RF.Input.m, g = App.ghost;
    let h = '';
    if (g && m.in && !App.photo && m.mode !== 'rot' && m.mode !== 'pan') h = ghostTip(g);
    if (h !== lastTip) { lastTip = h; el.tip.innerHTML = h; el.tip.classList.toggle('hidden', !h); }
    if (h) {
      const x = m.x * R.px + 22, y = m.y * R.px + 20, w = el.tip.offsetWidth, hh = el.tip.offsetHeight;
      el.tip.style.left = Math.min(window.innerWidth - w - 6, x) + 'px';
      el.tip.style.top = (y + hh > window.innerHeight - 150 ? m.y * R.px - hh - 16 : y) + 'px';
    }
  };
  UI.speedChanged = function () {
    for (const b of document.querySelectorAll('.sb')) { const n = +b.dataset.speed; b.classList.toggle('on', n === 0 ? App.paused : (!App.paused && App.speed === n)); }
  };

  // ───────── 写真モード ─────────
  UI.photoChanged = function () {
    el.hud.classList.toggle('photo', App.photo);
    el.photobar.classList.toggle('hidden', !App.photo);
    el.inspector.classList.add('hidden'); lastInsp = '';
    if (App.photo) photoBar();
  };
  function photoBar() {
    const ft = R.forceT;
    const tb = (v, n) => '<button class="' + ((ft === v || (v === null && (ft === null || ft === undefined))) ? 'on' : '') + '" data-m="pt:' + v + '">' + n + '</button>';
    el.photobar.innerHTML = '<span>시각</span>' + tb(null, '흐르는 대로') + tb(0.25, '낮') + tb(0.6, '저녁') + tb(0.8, '밤') +
      '<span class="sep"></span><button class="' + (App.orbit ? 'on' : '') + '" data-m="orbit">천천히 돌리기</button><span class="sep"></span><button data-m="photoEnd">돌아가기(P)</button>';
  }

  // ───────── 題字 ─────────
  UI.showTitle = function () {
    const sv = App.readSave();
    const nm = RF.TOWN_NAMES[(Math.random() * RF.TOWN_NAMES.length) | 0];
    el.title.classList.remove('hidden'); el.hud.classList.add('hidden');
    el.title.innerHTML =
      '<div class="tw"><div class="t1">REALMFORGE</div><div class="t2"><i></i>I — TOWN<i></i></div>' +
      '<div class="t3">작은 모닥불에서 왕성의 거리로.</div>' +
      '<div class="tp panel">' +
      (sv ? '<button class="go big" data-m="continue">이어하기<span>' + RF.TIERS[sv.tier].name + '「' + esc(sv.name) + '」 · 인구 ' + sv.pop + '</span></button><div class="or">또는</div>' : '') +
      '<label>거리 이름<div class="nmrow"><input id="nameIn" maxlength="12" value="' + esc(nm) + '"><button data-m="dice" data-tip="txt:이름 바꾸기">↻</button></div></label>' +
      '<button class="go' + (sv ? '' : ' big') + '" data-m="new">' + (sv ? '새 거리 만들기' : '거리 만들기 시작') + '</button>' +
      '</div>' +
      '<div class="t4">좌클릭: 짓기·선택 / 드래그: 시점 이동 / 우클릭 드래그: 빙글 돌리기 / 휠: 확대·축소</div></div>';
  };
  UI.hideTitle = function () { el.title.classList.add('hidden'); };

  // ───────── 重ねる紙(メニュー·記録·플레이 방법·結び) ─────────
  function openModal(html, soft, cls) {
    modal = { soft: soft !== false };
    el.sheet.className = 'sheet panel ' + (cls || '');
    el.sheet.innerHTML = html;
    el.modal.classList.remove('hidden');
    hideCardTip();
  }
  UI.modalOpen = () => !!modal;
  UI.closeModal = function () { modal = null; el.modal.classList.add('hidden'); };
  UI.openMenu = function () {
    const o = App.opts;
    openModal('<h2>메뉴</h2>' +
      '<div class="mrow"><button class="go" data-m="close">거리로 돌아가기</button><button data-m="help">플레이 방법</button><button data-m="book">거리 기록</button></div>' +
      '<div class="opt"><label>효과음<input type="range" min="0" max="1" step="0.05" value="' + o.sfx + '" data-o="sfx"></label>' +
      '<label>음악<input type="range" min="0" max="1" step="0.05" value="' + o.music + '" data-o="music"></label>' +
      '<label class="ck"><input type="checkbox" ' + (o.night ? 'checked' : '') + ' data-o="night">낮과 밤이 순환</label>' +
      '<label>픽셀 크기<select data-o="px"><option value="0"' + (o.px === 0 ? ' selected' : '') + '>자동</option><option value="2"' + (o.px === 2 ? ' selected' : '') + '>세밀</option><option value="3"' + (o.px === 3 ? ' selected' : '') + '>보통</option><option value="4"' + (o.px === 4 ? ' selected' : '') + '>크게</option></select></label></div>' +
      '<div class="mrow"><button data-m="save">지금 저장</button><button data-m="title">타이틀로 돌아가기</button><button class="danger" data-m="restart">처음부터 다시 시작</button></div>' +
      '<div class="sub">거리는 자동 저장됩니다(이 브라우저 안).</div>');
    el.sheet.querySelectorAll('[data-o]').forEach(i => i.addEventListener('input', () => {
      const k = i.dataset.o;
      if (k === 'night') { o.night = i.checked; R.opts.night = o.night; }
      else if (k === 'px') { o.px = +i.value; R.opts.px = o.px; R.resize(); }
      else { o[k] = +i.value; if (RF.Audio) RF.Audio.applyVol(); }
      App.saveOpts();
    }));
  };
  UI.openHelp = function () {
    openModal('<h2>플레이 방법</h2><div class="help">' +
      '<div class="hc"><h3>시점</h3><table>' +
      '<tr><td>드래그/WASD</td><td>이동</td></tr><tr><td>우클릭 드래그/Q·E</td><td>빙글 돌리기</td></tr><tr><td>휠</td><td>확대·축소</td></tr><tr><td>Home</td><td>방향 되돌리기</td></tr></table>' +
      '<h3>거리 만들기</h3><table>' +
      '<tr><td>좌클릭</td><td>짓기·선택</td></tr><tr><td>누른 채 그리기</td><td>길·밭·집·성벽</td></tr><tr><td>우클릭/Esc</td><td>취소</td></tr><tr><td>R</td><td>건물 방향</td></tr><tr><td>X</td><td>철거</td></tr>' +
      '<tr><td>Space/1·2·3</td><td>정지/속도</td></tr><tr><td>N</td><td>집이 원하는 것</td></tr><tr><td>L</td><td>경관 색 구분</td></tr><tr><td>P</td><td>사진 모드</td></tr></table></div>' +
      '<div class="hc"><h3>거리의 원리</h3><ul>' +
      '<li>건물은 <b>길에 면하면</b> 일하기 시작한다. 만든 것은 운반꾼이 <b>광장이나 창고</b>로 배달한다. 가까울수록 많이 만든다.</li>' +
      '<li>숲·물가·바위 지대 등 <b>놓는 장소</b>에 따라 「효율」이 달라진다. 놓기 전에 커서 옆에 표시된다.</li>' +
      '<li>집은 원하는 것이 닿으면 <b>저절로 개축된다</b>. 말풍선이 원하는 것의 신호.</li>' +
      '<li>건물의 <b>조합</b>으로 「궁합」을 발견할 때가 있다. 「뭔가 있을 것 같다…」가 신호.</li>' +
      '<li>인구와 집이 자라면 광장을 클릭해 <b>개축</b>하면 거리가 다음 모습이 된다.</li></ul></div></div>' +
      '<div class="mrow"><button class="go" data-m="close">닫기</button></div>', true, 'wide');
  };
  UI.openBook = function () {
    const day = Math.floor(S.time / 300) + 1, nd = Object.keys(S.disc).length;
    let nb = 0, nh = [0, 0, 0, 0, 0]; for (const b of S.blds) { if (b.type !== 'center') nb++; if (b.type === 'house' && b.built >= 1) nh[b.lvl]++; }
    let h = '<h2>' + RF.TIERS[S.tier].name + '「' + esc(S.name) + '」의 기록</h2><div class="book"><div class="bc"><h3>현재 거리</h3><table>' +
      '<tr><td>일수</td><td>' + day + '일째</td></tr><tr><td>인구</td><td>' + S.pop + '명(최고 ' + S.stats.peak + '명)</td></tr><tr><td>건물</td><td>' + nb + '</td></tr>' +
      '<tr><td>집</td><td>오두막 ' + nh[1] + ' · 목조 가옥 ' + nh[2] + ' · 읍내 가옥 ' + nh[3] + ' · 석조 저택 ' + nh[4] + '</td></tr><tr><td>깐 길</td><td>' + S.stats.roads + '칸</td></tr></table>' +
      '<h3>만든 것</h3><div class="made">';
    for (const g of RF.GOOD_ORDER) if (S.stats.made[g]) h += '<span>' + ic(g) + S.stats.made[g] + '</span>';
    h += '</div></div><div class="bc"><h3>발견한 궁합 ' + nd + ' / ' + RF.COMBOS.length + '</h3><div class="combos">';
    for (const c of RF.COMBOS) {
      const known = S.disc[c.id], locked = B[c.a].tier > S.tier;
      h += '<div class="co' + (known ? ' k' : '') + '">' + ic(known ? 'i_star' : 'i_lock') + '<div><b>' + (known ? c.name : '???') + '</b><div>' + (known ? esc(c.text) : locked ? '아직 먼 이야기.' : B[c.a].name + ' 관련된 무언가.') + '</div></div></div>';
    }
    h += '</div></div></div><div class="mrow"><button class="go" data-m="close">닫기</button></div>';
    openModal(h, true, 'wide');
  };
  UI.ending = function () {
    const day = Math.floor(S.won / 300) + 1, nd = Object.keys(S.disc).length;
    let nb = 0; for (const b of S.blds) if (b.type !== 'center') nb++;
    openModal('<div class="end"><div class="e1">왕성 완성.</div><div class="e2">모닥불 하나뿐이던 취락, ' + day + '일 만에 「' + esc(S.name) + '」 — 왕성의 거리가 완성되었다.</div>' +
      '<div class="es"><span>' + ic('i_pop') + '인구 <b>' + S.pop + '</b></span><span>' + ic('i_house') + '건물 <b>' + nb + '</b></span><span>' + ic('i_star') + '궁합 <b>' + nd + '</b>/' + RF.COMBOS.length + '</span></div>' +
      '<div class="e3">거리 만들기는 여기서부터도 계속할 수 있다. 찾지 못한 궁합이나 더 아름다운 거리 풍경을 찾아보자.</div>' +
      '<div class="mrow"><button class="go" data-m="endPhoto">사진 모드로 둘러보기</button><button data-m="close">거리 만들기 계속</button></div></div>', false, 'endsheet');
  };
  function menuAct(m, t) {
    if (m === 'close') { sfx('click'); UI.closeModal(); }
    else if (m === 'help') UI.openHelp();
    else if (m === 'book') UI.openBook();
    else if (m === 'save') { App.save(); UI.closeModal(); toast(ic('i_ok') + '<div>저장했다</div>', 'goal', 2500); }
    else if (m === 'title') { App.save(); UI.closeModal(); App.backdrop(); UI.showTitle(); }
    else if (m === 'restart') openModal('<h2>처음부터 다시</h2><div class="sub big">지금 거리는 사라집니다. 정말 처음부터 다시 할까요?</div><div class="mrow"><button class="danger" data-m="restartYes">다시 시작</button><button class="go" data-m="close">취소</button></div>');
    else if (m === 'restartYes') { UI.closeModal(); const n = S.name; App.newGame(n); }
    else if (m === 'new') {
      const nm = ($('nameIn').value || '').trim() || RF.TOWN_NAMES[0];
      if (App.hasSave() && !t.dataset.sure) { t.dataset.sure = '1'; t.textContent = '지금 거리는 사라집니다. 한 번 더 눌러 시작'; t.classList.add('danger'); return; }
      sfx('goal'); App.newGame(nm);
    }
    else if (m === 'continue') { sfx('goal'); App.continueGame(); }
    else if (m === 'dice') { const i = $('nameIn'); let n; do { n = RF.TOWN_NAMES[(Math.random() * RF.TOWN_NAMES.length) | 0]; } while (n === i.value); i.value = n; sfx('click'); }
    else if (m.indexOf('pt:') === 0) { const v = m.slice(3); R.forceT = v === 'null' ? null : +v; photoBar(); sfx('click'); }
    else if (m === 'orbit') { App.orbit = !App.orbit; photoBar(); sfx('click'); }
    else if (m === 'photoEnd') App.setPhoto(false);
    else if (m === 'endPhoto') { UI.closeModal(); App.setPhoto(true); }
  }
  UI.toggleMute = function () { const A = RF.Audio; if (!A) return; A.setMuted(!A.muted); toast('<div>' + (A.muted ? '소리를 껐다' : '소리를 켰다') + '(M)</div>', '', 1800); };
})();
