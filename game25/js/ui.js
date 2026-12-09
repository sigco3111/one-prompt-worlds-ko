// REALMFORGE III — GROWTH ／ 画面の表示（上の帯・街の望み・建てる札・詳細・ラベル・お知らせ）
(function (root) {
  'use strict';
  const D = root.RF3_DATA, Sim = root.RF3_SIM, R = root.RF3_RENDER, IC = root.RF3_ICONS, W = root.RF3_WORLD;
  const G = D.GOODS;
  const U = { tool: null, sel: null, trade: null };
  let Gm = null; // main から渡される本体
  let A = null;
  let thumbs = {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gi = (g, cls) => IC.img(g, cls || '');
  const fmt = (n) => Math.floor(n + 1e-6);
  function costHTML(S, c, opt) {
    const a = [];
    for (const g in c) {
      const have = g === 'gold' ? S.gold : (S.stock[g] || 0);
      const ok = have + 1e-6 >= c[g];
      a.push('<span class="cost' + (ok ? '' : ' lack') + '">' + gi(g) + c[g] + '</span>');
    }
    return a.join(' ') || (opt && opt.free ? '<span class="cost">무료</span>' : '');
  }

  U.init = function (game, audio) {
    Gm = game; A = audio;
    const types = D.BUILD_ORDER.concat(['castle']);
    try { thumbs = R.thumbs(types); } catch (e) { thumbs = {}; console.warn(e); }
    // 上の帯のボタン
    $('ctrl').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      A.se('click');
      const c = b.dataset.c;
      if (c.startsWith('sp')) Gm.setSpeed(+c.slice(2));
      if (c === 'home') Gm.home();
      if (c === 'help') U.help();
      if (c === 'menu') U.menu();
      if (c === 'snd') { A.setOn(!A.on); Gm.saveSettings(); U.refreshCtrl(); }
      if (c === 'photo') Gm.photo(true);
      if (c === 'night') Gm.toggleNight();
    });
    $('build').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (!c) return;
      const t = c.dataset.t;
      if (t === 'castle') { A.se('click'); U.setTool(null); Gm.focus({ kind: 'castle' }); return; }
      const st = Sim.cardState(Gm.S, t);
      if (!st.open) { A.se('error'); U.toast(st.why || '아직 지을 수 없습니다', 'warn'); return; }
      A.se('click');
      U.setTool(U.tool === t ? null : t);
      c.classList.remove('new');
      Gm.S.flags['seen_' + t] = 1;
    });
    $('build').addEventListener('mousemove', (e) => {
      const c = e.target.closest('.card');
      if (!c) { U.tip(null); return; }
      U.tip(cardTip(c.dataset.t), e.clientX, e.clientY, true);
    });
    $('build').addEventListener('mouseleave', () => U.tip(null));
    $('top').addEventListener('mousemove', (e) => {
      const c = e.target.closest('[data-tip]');
      if (!c) { U.tip(null); return; }
      U.tip(topTip(c.dataset.tip), e.clientX, e.clientY + 10);
    });
    $('top').addEventListener('mouseleave', () => U.tip(null));
    $('top').addEventListener('click', (e) => {
      const c = e.target.closest('[data-tip="routes"]');
      if (c) { A.se('click'); U.select({ kind: 'routes' }); }
    });
    $('compass').addEventListener('click', () => { A.se('click'); R.camYaw(0); });
    $('dreams').addEventListener('mouseenter', () => { dreamHover = true; });
    $('dreams').addEventListener('mouseleave', () => { dreamHover = false; });
    $('dreams').addEventListener('click', (e) => {
      if (e.target.closest('.dtoggle')) { A.se('click'); dreamFold = !dreamFold; dreamKey = ''; dreamHover = false; renderDreams(Gm.S); dreamHover = true; return; }
      const d = e.target.closest('.dream');
      if (!d) return;
      A.se('click');
      const it = U.dreamList[+d.dataset.k];
      if (it) Gm.focusDream(it.focus);
    });
    $('dreams').addEventListener('mousemove', (e) => { if (e.target.closest('.dtoggle')) U.tip('바람 접기／펼치기', e.clientX, e.clientY + 12); else U.tip(null); });
    $('panel').addEventListener('click', onPanelClick);
    $('labels').addEventListener('click', (e) => {
      const l = e.target.closest('[data-w]');
      if (!l) return;
      A.se('click');
      const w = JSON.parse(l.dataset.w);
      Gm.focus(w);
    });
    $('toasts').addEventListener('click', (e) => {
      const t = e.target.closest('[data-w]');
      if (!t) return;
      A.se('click');
      Gm.focus(JSON.parse(t.dataset.w));
    });
    U.refreshCtrl();
    U.buildCards(true);
  };

  // ---- 上の帯 ----
  let topT = 0, lastStock = {};
  function renderTop(S) {
    const cal = Sim.calendar(S);
    $('townName').textContent = D.TOWN_NAME;
    $('rank').textContent = D.RANKS[S.rank].name;
    $('cal').textContent = cal.year + '년째 ' + cal.name;
    const free = Math.max(0, S.free);
    const car = Sim.caravans(S);
    let h = '';
    h += '<div class="chip" data-tip="pop">' + gi('pop') + '<b>' + S.pop + '</b><small>명</small></div>';
    const filled = Math.min(S.jobs, S.pop);
    h += '<div class="chip' + (filled < S.jobs ? ' warnc' : '') + '" data-tip="work">' + gi('worker') + '<b>' + filled + '/' + S.jobs + '</b><small>일꾼</small></div>';
    h += '<div class="chip" data-tip="gold">' + gi('gold') + '<b>' + fmt(S.gold) + '</b></div>';
    h += '<div class="chip click" data-tip="routes">' + gi('caravan') + '<b>' + S.routes.length + '/' + car + '</b><small>상단</small></div>';
    $('stats').innerHTML = h;
    let g = '';
    for (const k of D.GOOD_ORDER) {
      if (!S.ever[k]) continue;
      const v = fmt(S.stock[k] || 0);
      const net = (S.flow.made[k] || 0) - (S.flow.used[k] || 0);
      const short = S.short[k] && v <= 0;
      const prev = lastStock[k];
      const flash = prev != null && v > prev ? ' up' : (prev != null && v < prev - 0.5 ? ' down' : '');
      lastStock[k] = v;
      g += '<div class="chip good' + (short ? ' warnc' : '') + (v >= D.STORE ? ' full' : '') + flash + '" data-tip="g:' + k + '">' + gi(k) + '<b>' + v + '</b>' +
        (Math.abs(net) >= 0.05 ? '<i class="' + (net > 0 ? 'pos' : 'neg') + '">' + (net > 0 ? '▲' : '▼') + '</i>' : '') + '</div>';
    }
    $('goods').innerHTML = g;
    const tp = $('top');
    if (tp.dataset.w !== String(innerWidth)) { tp.dataset.w = String(innerWidth); tp.classList.remove('tight'); }
    if (!tp.classList.contains('tight') && $('goods').offsetHeight > 32) tp.classList.add('tight');
  }
  function topTip(k) {
    const S = Gm.S;
    if (k === 'pop') {
      const lv = [0, 0, 0, 0, 0];
      for (const b of S.b) if (b.type === 'house' && b.done) lv[b.lvl]++;
      let s = '<b>인구 ' + S.pop + '명</b><br>집에 사는 사람. 집은 생활용품과 가까운 시설이 갖춰지면 개축되어 살 수 있는 사람이 늘어난다.<br>';
      for (let l = 1; l <= 4; l++) if (lv[l]) s += D.HOUSE[l].name + ' ' + lv[l] + '채　';
      s += '<br>세금(금화):' + (S.taxRate || 0).toFixed(2) + '/일';
      return s;
    }
    if (k === 'work') return '<b>일꾼 ' + Math.min(S.jobs, S.pop) + '／' + S.jobs + '</b><br>밭과 작업장의 일자리 수와 그에 붙은 사람. 모자라면 집을 지어 사람을 늘리자.<br>손이 비어 있는 사람:' + Math.max(0, S.free) + '명(새 작업장을 지으면 일하러 나간다)';
    if (k === 'gold') return '<b>금화 ' + fmt(S.gold) + '</b><br>집의 세금과 마을을 지나는 떠돌이 상인의 통행료로 들어온다. 건물과 기사, 성에 쓴다. 교역에서 물품 대신 보낼 수도 있다(조금 비싸다).';
    if (k === 'routes') return '<b>상단 ' + S.routes.length + '／' + Sim.caravans(S) + '</b><br>물품을 싣고 마을들을 오간다. 누르면 목록. 마을을 누르면 교역로를 열 수 있다.<br>시장·대상 여관·항구 상관에서 늘어난다.';
    if (k.startsWith('g:')) {
      const g = k.slice(2);
      const v = fmt(S.stock[g] || 0);
      const mk = S.flow.made[g] || 0, us = S.flow.used[g] || 0;
      let s = '<b>' + gi(g) + G[g].name + ' ' + v + '</b>(창고는 ' + D.STORE + ' 까지)<br>';
      s += '최근 10일: 만듦·도착 <span class="pos">+' + mk.toFixed(2) + '</span>/일　쓰임 <span class="neg">−' + us.toFixed(2) + '</span>/일<br>';
      const CAT = { work: '작업장', trade: '교역', live: '생활', build: '건물·성' };
      const part = (o) => Object.keys(o || {}).filter((c) => o[c] >= 0.005).sort((a, b) => o[b] - o[a]).map((c) => CAT[c] + ' ' + o[c].toFixed(2)).join('·');
      const pm = part(S.flow.madeC && S.flow.madeC[g]), pu = part(S.flow.usedC && S.flow.usedC[g]);
      if (pm || pu) s += '<span class="dim">' + (pm ? '들어옴:' + pm : '') + (pm && pu ? '<br>' : '') + (pu ? '나감:' + pu : '') + '</span><br>';
      s += '<span class="dim">' + (USE[g] || '') + '</span>';
      if (S.short[g] && v <= 0) s += '<br><span class="neg">부족하다!</span>';
      return s;
    }
    return '';
  }
  const USE = {
    grain: '모두의 먹을거리. 빵집의 재료. 광산과 숲 마을이 원한다.', wood: '집과 건물의 재료. 목장과 항구 마을이 원한다.', stone: '시장·성·다리 등 큰 건물의 재료.',
    bread: '「목조 가옥」부터 필요한 생활용품. 광산 마을이 아주 좋아한다.', wool: '직조 오두막에서 천이 된다.', cloth: '「석조 가옥」부터 필요한 생활용품. 항구 마을이 돛에 쓴다.',
    iron: '대장간에서 도구가 된다. 기사의 갑옷도 된다.', tools: '「저택」의 생활용품. 숲과 목장 마을이 비싸게 산다.', glass: '예배당과 성의 대회당에 필요하다. 마도 도시가 원한다.',
    horse: '기사를 맞이하는 데 필요하다.', crystal: '성 꼭대기의 「왕관의 등불」에 필요하다.'
  };

  U.refreshCtrl = function () {
    const sp = Gm.speed;
    for (const b of document.querySelectorAll('#ctrl [data-c^="sp"]')) b.classList.toggle('on', +b.dataset.c.slice(2) === sp);
    const s = document.querySelector('#ctrl [data-c="snd"]');
    if (s) s.classList.toggle('off', !A.on);
  };

  // ---- 建てる札 ----
  let cardKey = '';
  U.buildCards = function (force) {
    const S = Gm.S;
    if (!S) return;
    // 모두 지었다札も同じ場所に残す（消すと、となりの札が動いて押しまちがえる）。置き終えた贈り物だけ消す
    const list = D.BUILD_ORDER.filter((t) => Sim.cardState(S, t).known && !(D.B[t].gift && Sim.count(S, t) >= D.B[t].max));
    const key = list.map((t) => {
      const st = Sim.cardState(S, t);
      const B = D.B[t];
      const full = B.max && Sim.count(S, t) >= B.max;
      return t + (st.open ? 1 : 0) + (full ? 'f' : '') + (Sim.canPay(S, Sim.cost(S, t)) ? 'p' : '') + (U.tool === t ? 's' : '') + (S.flags['seen_' + t] ? '' : 'n');
    }).join(',') + '|' + S.castle.stage + (S.castle.prog ? 'p' : '') + (Sim.canBuildCastle(S).ok ? 'c' : '');
    if (key === cardKey && !force) return;
    cardKey = key;
    let h = '';
    for (const t of list) {
      const B = D.B[t];
      const st = Sim.cardState(S, t);
      const full = B.max && Sim.count(S, t) >= B.max;
      const c = Sim.cost(S, t);
      const can = st.open && !full && Sim.canPay(S, c);
      const isNew = !S.flags['seen_' + t] && !full && st.open && !['house', 'field', 'woodcut', 'market'].includes(t);
      h += '<div class="card' + (st.open ? '' : ' locked') + (full ? ' full' : '') + (can ? ' can' : '') + (U.tool === t ? ' sel' : '') + (isNew ? ' new' : '') + (B.gift ? ' gift' : '') + '" data-t="' + t + '">' +
        '<img class="th" src="' + (thumbs[t] || IC.url('house')) + '" alt="">' +
        '<div class="nm">' + B.name + '</div>' +
        '<div class="cs">' + (st.open ? (full ? '<span class="dim">모두 지었다</span>' : costHTML(S, c, { free: true })) : '<span class="dim">🔒</span>') + '</div></div>';
    }
    // 城
    const cn = Sim.castleNext(S);
    h += '<div class="sep"></div><div class="card castle' + (Sim.canBuildCastle(S).ok ? ' can' : '') + '" data-t="castle"><img class="th" src="' + (thumbs.castle || IC.url('castle')) + '" alt="">' +
      '<div class="nm">성</div><div class="cs">' + (S.castle.prog ? '<span class="dim">공사 중</span>' : cn ? '<span class="dim">' + S.castle.stage + '/4</span>' : '<span class="dim">완성</span>') + '</div></div>';
    $('build').innerHTML = h;
  };
  function cardTip(t) {
    const S = Gm.S;
    if (t === 'castle') {
      const cn = Sim.castleNext(S);
      return '<b>언덕의 성</b><br>' + (cn ? '다음은 「' + cn.name + '」：' + cn.desc + '<br>' + costHTML(S, Sim.castleCost(S)) : (S.castle.prog ? '공사하는 중' : '모두 쌓았다')) + '<br><span class="dim">누르면 언덕으로.</span>';
    }
    const B = D.B[t];
    const st = Sim.cardState(S, t);
    let s = '<b>' + B.name + '</b>' + (B.jobs ? '　<span class="dim">일꾼 ' + B.jobs + '</span>' : '') + '<br>' + B.desc;
    if (st.open) s += '<br>' + costHTML(S, Sim.cost(S, t), { free: true });
    else s += '<br><span class="neg">' + esc(st.why) + '</span>';
    if (B.max) s += '<br><span class="dim">' + Sim.count(S, t) + '／' + B.max + '개</span>';
    return s;
  }
  U.setTool = function (t) {
    U.tool = t;
    if (!t) U.tip(null);
    R.showPlacement(Gm.S, t);
    if (t && !R.placeSpots) {
      const B = D.B[t];
      U.toast(B.name + '을(를) 둘 빈 땅이 없다' + (B.w * B.h > 1 ? '（' + B.w + '×' + B.h + '칸 필요)' : '') + '. 건물을 헐면 빈 땅이 생긴다(건물 패의 「헐기」)', 'warn');
    }
    if (t) U.select(null);
    U.buildCards(true);
    document.body.classList.toggle('placing', !!t);
  };

  // ---- 街の望み ----
  U.dreamList = [];
  let dreamKey = '', dreamShape = '', dreamHover = false, dreamFold = false;
  function renderDreams(S) {
    // マウスで指しているあいだは並びを変えない（押そうとした項目が動かないように）
    if (dreamHover) return;
    const list = Sim.dreams(S);
    const key = list.map((d) => d.text).join('|') + (dreamFold ? '#' : '') + (list.length ? '' : '@' + Math.floor(S.t));
    if (key === dreamKey) return;
    dreamKey = key;
    U.dreamList = list;
    let h = '<div class="ttl">마을의 바람<span class="dtoggle">' + (dreamFold ? '▸ 펼치기(' + list.length + '）' : '▾ 접기') + '</span></div>';
    list.forEach((d, k) => {
      h += '<div class="dream p' + (d.pri >= 100 ? 'hi' : '') + '" data-k="' + k + '">' + IC.img(d.icon === 'market' ? 'market' : d.icon, 'di') + '<span>' + esc(d.text) + '</span></div>';
    });
    if (!list.length) {
      // 望みがないときも、いま何を待っているかを言う（「順調」は結末のあとだけ）
      const bld = S.b.filter((o) => !o.done).sort((x, y) => (D.B[y.type].days - y.prog) - (D.B[x.type].days - x.prog))[0];
      const msg = bld ? D.B[bld.type].name + '을(를) 짓는 중(앞으로 ' + Math.max(1, Math.ceil(D.B[bld.type].days - bld.prog)) + '일). ▶▶ 로 시간을 진행해 기다리자'
        : S.flags.victory ? '마을은 순조롭다. 바라보며 즐기자' : '지금은 물품이 쌓이기를 기다릴 때. ▶▶ 로 시간을 진행하자';
      h += '<div class="dream dim"><span>' + esc(msg) + '</span></div>';
    }
    $('dreams').innerHTML = h;
    $('dreams').classList.toggle('fold', dreamFold);
    // 望みの顔ぶれが変わったときだけ光らせる（数が変わっただけでは光らせない）
    const shape = list.map((d) => d.icon + JSON.stringify(d.focus)).join('|');
    if (shape !== dreamShape) {
      dreamShape = shape;
      $('dreams').classList.remove('flash'); void $('dreams').offsetWidth; $('dreams').classList.add('flash');
    }
  }

  // ---- 選んだものの詳細 ----
  U.select = function (w) {
    U.sel = w;
    R.select(Gm.S, w && w.kind !== 'routes' ? w : null);
    if (w && w.kind === 'city') {
      const c = Gm.S.cities[w.id];
      if (!U.trade || U.trade.city !== w.id || w.recv) U.trade = defaultTrade(Gm.S, c, w.recv);
    }
    panelKey = '';
    renderPanel(Gm.S);
  };
  function defaultTrade(S, c, recv) {
    // 送る品は相手がほしがる余りもの、受けとる品は街がいま要るもの
    const t = Sim.suggestTrade(S, c.id);
    if (recv && c.rate[recv] != null) t.recv = recv;
    if (t.send === t.recv) t.send = 'gold';
    return { city: c.id, send: t.send, recv: t.recv };
  }
  let panelKey = '', panelT = 0;
  function renderPanel(S) {
    const w = U.sel;
    const el = $('panel');
    if (!w) { el.classList.add('hidden'); panelKey = ''; return; }
    let h = '';
    try { h = PANEL[w.kind] ? PANEL[w.kind](S, w) : ''; } catch (e) { console.error(e); h = ''; }
    if (!h) { U.sel = null; R.select(S, null); el.classList.add('hidden'); return; }
    if (h === panelKey) return;
    panelKey = h;
    const old = el.querySelector('.pin');
    const keep = old && el.dataset.kind === w.kind + (w.id || '') ? old.scrollTop : 0;
    el.dataset.kind = w.kind + (w.id || '');
    el.innerHTML = '<div class="x" data-act="close">×</div><div class="pin">' + h + '</div>';
    const pin = el.querySelector('.pin');
    pin.scrollTop = keep;
    el.classList.remove('hidden');
    // 下にまだ続きがあるときは、下の端をぼかして知らせる
    const more = () => pin.classList.toggle('more', pin.scrollTop + pin.clientHeight < pin.scrollHeight - 4);
    pin.addEventListener('scroll', more);
    more();
  }
  function hearts(c) {
    let s = '';
    for (let k = 1; k <= 3; k++) s += '<span class="hrt' + (c.flv >= k ? ' on' : '') + '">♥</span>';
    return s;
  }
  function bar(v, max, cls) {
    const f = Math.max(0, Math.min(1, v / max));
    return '<span class="bar ' + (cls || '') + '"><i style="width:' + (f * 100).toFixed(1) + '%"></i></span>';
  }
  function btn(act, label, ok, why, extra) {
    return '<button data-act="' + act + '"' + (ok ? '' : ' class="dis"') + (extra || '') + '>' + label + '</button>' + (ok || !why ? '' : '<div class="why">' + esc(why) + '</div>');
  }
  const ROUTE_ST = { load: '마을에서 짐을 기다리는 중', out: '가는 길', trade: '거래 중', back: '돌아오는 길' };
  const PANEL = {
    building(S, w) {
      const b = S.b.find((o) => o.id === w.id);
      if (!b) return '';
      const B = D.B[b.type];
      let h = '';
      const name = b.type === 'house' ? D.HOUSE[b.lvl].name : B.name;
      h += '<div class="ph"><img class="pth" src="' + (thumbs[b.type] || '') + '"><div><div class="pt">' + name + '</div><div class="ps">' + (b.type === 'house' ? '집(' + b.lvl + '/4）' : esc(B.desc)) + '</div></div></div>';
      if (!b.done) h += '<p>짓는 중… 앞으로 ' + Math.max(1, Math.ceil(B.days - b.prog)) + '일</p>';
      if (b.type === 'house' && b.done) {
        const cap = Sim.houseCap(S, b);
        h += '<div class="row">' + gi('pop') + '사는 사람 <b>' + b.res + '／' + cap + '</b>' + bar(b.res, cap) + '</div>';
        h += '<div class="row">' + gi('gold') + '세금 ' + (b.res * D.HOUSE[b.lvl].tax).toFixed(2) + '/일</div>';
        const H = D.HOUSE[b.lvl];
        if (H.need) {
          h += '<div class="sub">지금 생활에 필요한 것</div><div class="row">';
          for (const g of H.need) h += '<span class="tag ' + ((S.stock[g] || 0) > 0 ? 'ok' : 'ng') + '">' + gi(g) + G[g].name + '</span>';
          for (const r of H.range) h += '<span class="tag ' + (Sim.inRangeOf(S, b, r) ? 'ok' : 'ng') + '">' + D.B[r].name + ' 근처</span>';
          h += '</div>';
          if (b.why) h += '<div class="warn">' + esc(b.why) + ': 이대로라면 ' + Math.max(1, Math.ceil(25 - b.lack)) + '일이면 「' + D.HOUSE[b.lvl - 1].name + '」(으)로 되돌아간다</div>';
        }
        if (b.lvl < 4) {
          const N = D.HOUSE[b.lvl + 1];
          h += '<div class="sub">다음은 「' + N.name + '」（' + N.cap + '명)</div><div class="row">';
          for (const g of N.need) h += '<span class="tag ' + ((S.stock[g] || 0) >= 0.5 ? 'ok' : 'ng') + '">' + gi(g) + G[g].name + '</span>';
          for (const r of N.range) h += '<span class="tag ' + (Sim.inRangeOf(S, b, r) ? 'ok' : 'ng') + '">' + D.B[r].name + ' 근처</span>';
          if (N.castle) h += '<span class="tag ' + (S.castle.stage >= N.castle ? 'ok' : 'ng') + '">성벽</span>';
          h += '<span class="tag ' + (b.res >= D.HOUSE[b.lvl].cap ? 'ok' : 'ng') + '">사람이 갖춰짐</span>';
          h += '</div><div class="dim">갖춰지면 금화 ' + N.up.gold + '(으)로 스스로 개축한다.' + (b.upT > 0 ? '(곧)' : '') + '</div>';
        } else h += '<div class="dim">가장 훌륭한 집.</div>';
      }
      if (B.prod && b.done) {
        if (B.jobs) h += '<div class="row">' + gi('worker') + '일꾼 <b>' + Math.round(b.staff * B.jobs) + '／' + B.jobs + '</b></div>';
        const r = Sim.rateOf(S, b);
        for (const g in r) h += '<div class="row">' + gi(g) + G[g].name + ' <b>' + r[g].toFixed(2) + '</b>/일' + (b.type === 'field' || b.type === 'woodcut' ? '<span class="dim">(' + (b.type === 'field' ? (W.riverAdj(b.i, b.j) ? '강가 ' : '') : '진척 ' + Math.round(Sim.bonus(S, b) * 100) + '%') + '）</span>' : '') + '</div>';
        if (B.use) { h += '<div class="row dim">쓰임:'; for (const g in B.use) h += gi(g) + G[g].name + ' ' + B.use[g] + '　'; h += '/일</div>'; }
        if (b.why) h += '<div class="warn">' + esc(b.why) + '</div>';
      }
      if (B.radius && b.done) {
        const tgt = b.type === 'windmill' ? 'field' : 'house';
        const n = S.b.filter((o) => o.type === tgt && Sim.inRangeOf(S, o, b.type)).length;
        h += '<div class="row">범위의 ' + (tgt === 'field' ? '밭' : '집') + '：<b>' + n + '</b></div>';
      }
      if (b.type === 'tower' && b.done) h += '<div class="row">' + gi('shield') + '자경단 강함 <b>' + D.MILITIA_STR + '</b></div>';
      if (b.type === 'hall' && b.done) {
        h += '<div class="row">' + gi('knight') + '기사 <b>' + S.knights + '／' + D.KNIGHT.max + '</b>　강함 ' + S.knights * D.KNIGHT.str + '</div>';
        if (S.ktrain) h += '<div class="row">맞이하는 중' + bar(S.ktrain.t, S.ktrain.need) + '</div>';
        // 順番待ちは目立たせる（頼んだ数が通っているとわかるように）
        if (S.kq) h += '<div class="row"><b>앞으로 ' + S.kq + '명</b>이(가) 순서를 기다리는 중<span class="dim">(' + D.KNIGHT.days + '일마다 1명씩 도착)</span></div>';
        const ck = Sim.canTrain(S);
        if (S.kres) h += '<div class="row">예약 <b>' + S.kres + '명</b><span class="dim">　물품이 갖춰지면 한 명씩 맞이한다</span> <button class="mini" data-act="kresx">그만두기</button></div>';
        // 品が足りないだけなら、予約できる（そろいしだい迎える）
        if (!ck.ok && ck.lack && Sim.canReserveKnight(S).ok) h += btn('kres', '예약하기(갖춰지는 대로 맞이)　' + costHTML(S, D.KNIGHT.cost), true) + '<div class="dim">' + esc(ck.why) + '</div>';
        else h += btn('train', '기사를 맞이한다　' + costHTML(S, D.KNIGHT.cost), ck.ok, ck.why);
      }
      if (B.gift) h += '<div class="dim">' + Sim.cityDef(B.gift).name + '의 선물</div>';
      h += '<div class="foot"><button class="ghost" data-act="demolish">' + (U.confirmDemolish === b.id ? '정말 헐기' : '헐기') + '</button></div>';
      return h;
    },
    city(S, w) {
      const c = S.cities[w.id];
      const def = Sim.cityDef(w.id);
      if (!c.rev) return '';
      let h = '<div class="ph"><div class="crest" style="background:' + def.color + '"></div><div><div class="pt">' + def.name + '</div><div class="ps">' + def.kind + '　' + hearts(c) + ' <span class="dim">' + D.FRIEND[c.flv].name + '</span></div></div></div>';
      if (!c.met) h += '<div class="intro">' + esc(def.intro) + '</div>';
      if (!Sim.reachable(S, w.id)) {
        h += '<div class="warn">' + (w.id === 'celes' ? '동쪽 협곡의 다리가 무너져 갈 수 없다' : w.id === 'astra' ? '고개를 바위 트롤이 막고 있다' : '아직 갈 수 없다') + '</div>';
        return h;
      }
      // 友好
      const nx = D.FRIEND[Math.min(3, c.flv + 1)];
      if (c.met && c.flv < 3) h += '<div class="row">' + gi('heart') + '우호 ' + fmt(c.fr) + '／' + nx.pts + bar(c.fr, nx.pts, 'pink') + '<span class="dim">' + (c.flv < 2 ? '우호가 되면 선물' : S.dragon ? '맹우가 되면 용과의 싸움에 가세' : '맹우가 되면 필요할 때 병사를 보내 준다') + '</span></div>';
      if (!c.met) h += '<div class="dim">교역로를 열면 안면이 트인다. 우호가 되면 선물을 받을 수 있다.</div>';
      if (c.event) h += '<div class="evt">' + gi(c.event.type === 'rush' ? 'rush' : 'bounty') + (c.event.type === 'rush' ? '급히 ' + G[c.event.g].name + '을(를) 구한다(값어치 2배)' : G[c.event.g].name + '이(가) 싸다(지금만)') + '　<span class="dim">앞으로 ' + Math.ceil(c.event.until - S.t) + '일</span></div>';
      // 普請
      const p = Sim.curProj(S, c);
      if (p) {
        h += '<div class="sub">' + gi('proj') + '지금의 공사 「' + p.name + '」</div>';
        for (const g in p.need) h += '<div class="row">' + gi(g) + G[g].name + bar(c.pgot[g] || 0, p.need[g], 'gold') + '<b>' + fmt(c.pgot[g] || 0) + '／' + p.need[g] + '</b></div>';
        h += '<div class="gives">완성하면: ' + esc(p.gives) + '</div>';
      } else h += '<div class="sub">공사는 모두 끝났다</div>';
      // ほしい・出せる
      const wl = Sim.wantList(S, c);
      h += '<div class="cols"><div><div class="sub">원하는 것</div>';
      for (const g of wl) { const m = Sim.wantMul(S, c, g); h += '<div class="row">' + gi(g) + G[g].name + ' <span class="mul">×' + m.toFixed(1) + '</span>' + (Sim.projLeft(S, c, g) > 0 ? '<span class="star" title="공사에 씀">★</span>' : '') + '</div>'; }
      h += '</div><div><div class="sub">낼 수 있는 것</div>';
      for (const g in c.rate) h += '<div class="row">' + gi(g) + G[g].name + ' <span class="dim">재고 ' + fmt(c.stock[g]) + '</span></div>';
      h += '</div></div>';
      // 交易路
      const mine = S.routes.filter((r) => r.city === w.id);
      if (mine.length) {
        h += '<div class="sub">' + gi('caravan') + '이 마을로 가는 상단</div>';
        for (const r of mine) h += '<div class="route">' + gi(r.send) + '→' + gi(r.recv) + ' <span class="dim">' + ROUTE_ST[r.st] + (r.note && r.st === 'load' ? '：' + esc(r.note) : '') + '</span> <button class="mini" data-act="reroute" data-id="' + r.id + '">재편성</button><button class="mini ghost" data-act="stop" data-id="' + r.id + '">그만두기</button></div>';
      }
      // 組む
      const t = U.trade && U.trade.city === w.id ? U.trade : (U.trade = defaultTrade(S, c));
      const sends = wl.filter((g) => S.ever[g]).concat(['gold']);
      h += '<div class="trade"><div class="sub">교역로 짜기</div><div class="trow"><span class="lb">보내기</span>';
      for (const g of sends) h += '<span class="pick' + (t.send === g ? ' on' : '') + '" data-act="send" data-g="' + g + '">' + gi(g) + '<small>' + (g === 'gold' ? fmt(S.gold) : fmt(S.stock[g] || 0)) + '</small>' + (Sim.projLeft(S, c, g) > 0 ? '<em>★</em>' : '') + '</span>';
      h += '</div><div class="trow"><span class="lb">받기</span>';
      for (const g in c.rate) h += '<span class="pick' + (t.recv === g ? ' on' : '') + '" data-act="recv" data-g="' + g + '">' + gi(g) + '<small>' + G[g].name + '</small></span>';
      h += '</div>';
      if (!sends.includes(t.send)) t.send = sends[0];
      const q = Sim.quote(S, w.id, t.send, t.recv);
      if (q.ok) h += '<div class="quote">왕복 1회에 ' + gi(t.send) + '<b>' + q.sendN + '</b> → ' + gi(t.recv) + '<b>' + q.recvN + '</b>　<span class="dim">약' + Math.round(q.days) + '일</span>' + (q.stockLimited ? '<br><span class="dim">(상대의 재고만큼만)</span>' : '') + '</div>';
      else h += '<div class="warn">' + esc(q.why) + '</div>';
      const co = Sim.canOpenRoute(S, w.id);
      h += btn('open', '교역로 열기', co.ok && q.ok && q.recvN > 0, co.ok ? (q.recvN > 0 ? '' : '상대에게 재고가 없다') : co.why, U.coach === 'open' ? ' id="coachOpen"' : '');
      // 隊商が空いていなければ、ほかの町へ出ている隊商をこちらへ回せる
      const others = S.routes.filter((r) => r.city !== w.id);
      if (!co.ok && Sim.reachable(S, w.id) && others.length && q.ok && q.recvN > 0) {
        h += '<div class="sub">다른 상단을 이쪽으로 돌리기</div>';
        for (const r of others) h += '<div class="route">' + Sim.cityDef(r.city).name + '　' + gi(r.send) + '→' + gi(r.recv) + ' <span class="dim">' + G[r.recv].name + ' ' + fmt(S.stock[r.recv] || 0) + '</span><button class="mini" data-act="swap" data-id="' + r.id + '">이쪽으로 돌리기</button></div>';
      }
      h += '</div>';
      return h;
    },
    route(S, w) {
      const r = S.routes.find((o) => o.id === w.id);
      if (!r) return '';
      const def = Sim.cityDef(r.city);
      let h = '<div class="ph">' + IC.img('caravan', 'pth') + '<div><div class="pt">상단</div><div class="ps">' + D.TOWN_NAME + ' ⇄ ' + def.name + '</div></div></div>';
      h += '<div class="row">' + gi(r.send) + G[r.send].name + '을(를) 보내고, ' + gi(r.recv) + G[r.recv].name + '을(를) 받는다</div>';
      h += '<div class="row">지금: <b>' + ROUTE_ST[r.st] + '</b></div>';
      if (r.note) h += '<div class="dim">' + esc(r.note) + '</div>';
      h += '<div class="row dim">왕복 ' + r.trips + '회</div>';
      h += '<div class="foot"><button data-act="gocity" data-id="' + r.city + '">' + def.name + '보기</button><button class="ghost" data-act="stop" data-id="' + r.id + '">그만두기</button></div>';
      return h;
    },
    routes(S) {
      let h = '<div class="ph">' + IC.img('caravan', 'pth') + '<div><div class="pt">상단</div><div class="ps">' + S.routes.length + '／' + Sim.caravans(S) + '</div></div></div>';
      if (!S.routes.length) h += '<div class="dim">아직 교역로가 없다. 마을(지도의 마을 이름)을 눌러 교역로를 열자.</div>';
      // 受けとる品の倉と、いまも要るかを並べて、재편성隊商を一目で選べるように
      const nd = Sim.needs(S);
      for (const r of S.routes) {
        const st = r.recv === 'gold' ? null : Math.floor(S.stock[r.recv] || 0);
        const plenty = st != null && st >= 20 && !nd.some((o) => o.g === r.recv);
        h += '<div class="route">' + Sim.cityDef(r.city).name + '　' + gi(r.send) + '→' + gi(r.recv) + (st != null ? ' <span class="dim">창고 ' + st + '</span>' : '') + (plenty ? ' <span class="pos">충분하다</span>' : '') +
          ' <span class="dim">' + ROUTE_ST[r.st] + '</span> <button class="mini" data-act="gocity" data-id="' + r.city + '">보기</button><button class="mini ghost" data-act="stop" data-id="' + r.id + '">그만두기</button></div>';
      }
      h += '<div class="dim">상단은 시장·대상 여관·항구 상관에서 늘어난다.</div>';
      return h;
    },
    castle(S) {
      let h = '<div class="ph"><img class="pth" src="' + (thumbs.castle || '') + '"><div><div class="pt">언덕의 성</div><div class="ps">' + (S.castle.stage ? D.CASTLE[S.castle.stage - 1].name + '까지' : '무너진 오래된 성터') + '</div></div></div>';
      if (!S.castle.stage) h += '<div class="intro">아주 옛날의 성터. 언젠가 여기에 골짜기 최고의 성을.</div>';
      D.CASTLE.forEach((c, k) => {
        const done = k < S.castle.stage, now = S.castle.prog && S.castle.prog.k === k;
        h += '<div class="stage' + (done ? ' done' : '') + (now ? ' now' : '') + '"><b>' + (k + 1) + '. ' + c.name + '</b>' + (done ? ' ✓' : '') + '<div class="dim">' + esc(c.desc) + '　방어 +' + c.guard + '</div>' +
          (now ? bar(S.castle.prog.t, S.castle.prog.need) : '') + '</div>';
      });
      const cn = Sim.castleNext(S);
      if (cn) { const ck = Sim.canBuildCastle(S); h += btn('castle', '「' + cn.name + '」을(를) 쌓기　' + costHTML(S, Sim.castleCost(S)), ck.ok, ck.why); }
      return h;
    },
    bridge(S) {
      let h = '<div class="ph">' + IC.img('bridge', 'pth') + '<div><div class="pt">' + D.BRIDGE.name + '</div><div class="ps">' + (S.bridge === 'fixed' ? '고쳐졌다' : S.bridge === 'building' ? '고치는 중' : '무너져 있다') + '</div></div></div>';
      if (S.bridge === 'broken') {
        h += '<div class="intro">동쪽으로 향하는 가도의 다리가 협곡에 떨어져 있다. 저편에는 바닷가 마을이 있는 모양이다.</div>';
        const ck = Sim.canRepairBridge(S);
        h += btn('bridge', '다리 고치기　' + costHTML(S, Sim.discount(S, D.BRIDGE.cost)), ck.ok, ck.why);
      } else if (S.bridge === 'building') h += bar(S.bridgeT, D.BRIDGE.days);
      else h += '<div class="dim">동쪽 가도가 이어졌다.</div>';
      return h;
    },
    threat(S, w) {
      const th = S.threats[w.id];
      if (!th || !th.on) return '';
      const T = D.THREATS[w.id];
      const f = Sim.forces(S);
      let h = '<div class="ph">' + IC.img(w.id === 'troll' ? 'troll' : 'bandit', 'pth') + '<div><div class="pt">' + T.name + '</div><div class="ps">강함 ' + T.str + '</div></div></div>';
      h += '<div class="intro">' + esc(T.desc) + '</div>';
      h += '<div class="sub">낼 수 있는 병력</div>';
      h += '<div class="row">' + gi('shield') + '자경단(망루 ' + Sim.count(S, 'tower', true) + '）<b>' + f.militia + '</b></div>';
      h += '<div class="row">' + gi('knight') + '기사 ' + S.knights + '명 <b>' + f.knights + '</b></div>';
      h += '<div class="row">합계 <b>' + f.field + '</b> / 필요한 강함 <b>' + T.str + '</b>' + bar(f.field, T.str, f.field >= T.str ? 'ok' : 'ng') + '</div>';
      const ck = Sim.canDispatch(S, w.id);
      h += btn('dispatch', '출진하기', ck.ok, ck.why);
      if (!ck.ok && f.field < T.str) h += '<div class="dim">' + (w.id === 'bandit' ? '망루(자경단 강함 2)를 짓자.' : '기사단 저택에서 기사(강함 3)를 맞이하자. 망루의 자경단도 함께 출진한다.') + '</div>';
      return h;
    },
    dragon(S) {
      const d = S.dragon;
      if (!d || d.st === 'down') return '';
      const f = Sim.forces(S);
      const T = D.THREATS.dragon;
      let h = '<div class="ph">' + IC.img('dragon', 'pth') + '<div><div class="pt">' + T.name + '</div><div class="ps">강함 ' + T.str + '</div></div></div>';
      h += '<div class="intro">' + esc(T.desc) + '</div>';
      if (d.st === 'battle') return h + '<div class="warn">싸우는 중!</div>';
      h += '<div class="sub">마을의 방어</div>';
      const rows = [['shield', '자경단', f.militia], ['knight', '기사 ' + S.knights + '명', f.knights], ['castle', '성(' + S.castle.stage + '/4)', f.castle], ['heart', '맹우의 가세(' + f.allyIds.map((i) => Sim.cityDef(i).name).join('·') + ')', f.allies], ['star', '별 관측탑', f.star]];
      for (const [ic, nm, v] of rows) h += '<div class="row' + (v ? '' : ' dim') + '">' + gi(ic) + nm + ' <b>' + v + '</b></div>';
      h += '<div class="row">합계 <b>' + f.guard + '</b> ／ <b>' + T.str + '</b>' + bar(f.guard, T.str, f.guard >= T.str ? 'ok' : 'ng') + '</div>';
      const ck = Sim.canChallenge(S);
      h += btn('dragon', '용을 맞아 싸운다', ck.ok, ck.why);
      if (!ck.ok) h += '<div class="dim">방어를 늘리려면: 기사를 맞이한다·성을 쌓는다·마을과 맹우가 된다(♥3)·아스트라의 별 관측탑.</div>';
      return h;
    }
  };
  function onPanelClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const S = Gm.S, w = U.sel;
    const act = b.dataset.act;
    if (b.classList.contains('dis')) { A.se('error'); return; }
    A.se('click');
    let r = null;
    if (act === 'close') { U.select(null); return; }
    if (act === 'send' || act === 'recv') { U.trade[act] = b.dataset.g; panelKey = ''; renderPanel(S); return; }
    if (act === 'open') { r = Sim.openRoute(S, w.id, U.trade.send, U.trade.recv); if (r.ok) { A.se('depart'); Gm.onAction('route'); } }
    if (act === 'swap') {
      Sim.closeRoute(S, +b.dataset.id);
      r = Sim.openRoute(S, w.id, U.trade.send, U.trade.recv);
      if (r.ok) { A.se('depart'); U.toast('상단을 ' + Sim.cityDef(w.id).name + '(으)로 돌렸다'); }
    }
    if (act === 'reroute') {
      const rt = S.routes.find((o) => o.id === +b.dataset.id);
      const waiting = rt && rt.st === 'load';
      Sim.setRoute(S, +b.dataset.id, U.trade.send, U.trade.recv);
      U.toast('상단의 짐을 재편성했다(' + (waiting ? '마을에서 기다리던 편이 새 짐으로 출발한다' : '지금 여행 중인 편은 돌아온 뒤 새 짐으로 출발한다') + '）');
    }
    if (act === 'stop') { Sim.closeRoute(S, +b.dataset.id); if (w && w.kind === 'route') U.select(null); }
    if (act === 'gocity') { Gm.focus({ kind: 'city', id: b.dataset.id }); return; }
    if (act === 'castle') { r = Sim.buildCastle(S); if (r.ok) A.se('place'); }
    if (act === 'bridge') { r = Sim.repairBridge(S); if (r.ok) A.se('place'); }
    if (act === 'train') { r = Sim.trainKnight(S); if (r.ok) A.se('march'); }
    if (act === 'kres') { r = Sim.reserveKnight(S); if (r.ok) U.toast(gi('knight') + '기사를 예약했다. 물품이 갖춰지면 맞이한다'); }
    if (act === 'kresx') { r = Sim.reserveKnight(S, true); }
    if (act === 'dispatch') { r = Sim.dispatch(S, w.id); if (r.ok) { A.se('march'); U.select(null); } }
    if (act === 'dragon') { r = Sim.challengeDragon(S); if (r.ok) { U.select(null); } }
    if (act === 'demolish') {
      if (U.confirmDemolish === w.id) { Sim.demolish(S, w.id); U.confirmDemolish = null; U.select(null); A.se('place'); return; }
      U.confirmDemolish = w.id;
    }
    if (r && !r.ok) { A.se('error'); U.toast(r.why, 'warn'); }
    panelKey = '';
    renderPanel(S);
    U.buildCards();
  }

  // ---- 地図の上のラベル ----
  const labels = {};
  let uiRects = [];
  function label(key, w, html, pos, cls) {
    let el = labels[key];
    if (!el) { el = document.createElement('div'); el.className = 'lbl ' + (cls || ''); el.dataset.w = JSON.stringify(w); $('labels').appendChild(el); labels[key] = el; el._h = ''; }
    if (el._h !== html) { el.innerHTML = html; el._h = html; el._sz = null; }
    if (!pos) { el.style.display = 'none'; return; }
    const p = R.project(pos.x, pos.y, pos.z);
    if (!p.vis || p.x < -100 || p.y < -50 || p.x > innerWidth + 100 || p.y > innerHeight + 50) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)';
    // 上の帯・望み・左の札・下の札に重なる札は隠す（裏の札を押したつもりで、手前の枠を押してしまうので）
    if (!el._sz) el._sz = [el.offsetWidth, el.offsetHeight];
    const l = p.x - el._sz[0] / 2, r = p.x + el._sz[0] / 2, t = p.y - el._sz[1], b = p.y;
    const under = uiRects.some((q) => l < q.right && q.left < r && t < q.bottom && q.top < b);
    if (el._under !== under) { el._under = under; el.style.visibility = under ? 'hidden' : ''; }
  }
  function hideLabel(key) { if (labels[key]) labels[key].style.display = 'none'; }
  function renderLabels(S) {
    uiRects = [];
    for (const id of ['top', 'dreams', 'panel', 'build', 'compass']) {
      const e = $(id);
      if (!e || e.classList.contains('hidden')) continue;
      const q = e.getBoundingClientRect();
      if (q.width > 0 && q.height > 0) uiRects.push(q);
    }
    for (const def of D.CITIES) {
      const c = S.cities[def.id];
      const key = 'c_' + def.id;
      if (!c.rev) { hideLabel(key); continue; }
      const wl = Sim.reachable(S, def.id) ? Sim.wantList(S, c).slice(0, 3) : [];
      let h = '<div class="ln"><span class="dot" style="background:' + def.color + '"></span>' + def.name + (c.flv ? ' <span class="lh">' + '♥'.repeat(c.flv) + '</span>' : '') + '</div>';
      if (wl.length) h += '<div class="lw">' + wl.map((g) => gi(g) + (Sim.projLeft(S, c, g) > 0 ? '<em>★</em>' : '')).join('') + '<span>원함</span></div>';
      if (c.event) h += '<div class="le">' + gi(c.event.type) + (c.event.type === 'rush' ? '급함' : '쌈') + gi(c.event.g) + '</div>';
      if (!Sim.reachable(S, def.id)) h += '<div class="lw dim">' + (def.id === 'celes' ? '다리가 떨어져 있다' : '고개가 막혀 있다') + '</div>';
      label(key, { kind: 'city', id: def.id }, h, R.posOf(S, { kind: 'city', id: def.id }), 'city' + (U.coach === 'city' && def.id === 'dormund' ? ' coachme' : ''));
    }
    // 城あと
    label('castle', { kind: 'castle' }, '<div class="ln">' + gi('castle') + (S.castle.stage ? D.CASTLE[S.castle.stage - 1].name : '성터') + (S.castle.prog ? ' <span class="dim">공사 중</span>' : '') + '</div>', R.cam.dist < 70 ? R.posOf(S, { kind: 'castle' }) : null, 'small');
    // 橋
    if (S.flags.market && S.bridge !== 'fixed') label('bridge', { kind: 'bridge' }, '<div class="ln">' + gi('bridge') + (S.bridge === 'building' ? '다리 공사 중' : '떨어진 다리') + '</div>', R.posOf(S, { kind: 'bridge' }), 'small');
    else hideLabel('bridge');
    // 脅威
    if (S.flags.market && S.threats.troll.on) label('troll', { kind: 'threat', id: 'troll' }, '<div class="ln">' + gi('troll') + '바위 트롤 <b>강함 ' + D.THREATS.troll.str + '</b></div>', R.posOf(S, { kind: 'threat', id: 'troll' }), 'foe');
    else hideLabel('troll');
    if (S.threats.bandit && S.threats.bandit.on) label('bandit', { kind: 'threat', id: 'bandit' }, '<div class="ln">' + gi('bandit') + '도적단 <b>강함 ' + D.THREATS.bandit.str + '</b></div>', R.posOf(S, { kind: 'threat', id: 'bandit' }), 'foe');
    else hideLabel('bandit');
    if (S.dragon && (S.dragon.st === 'awake' || S.dragon.st === 'battle')) label('dragon', { kind: 'dragon' }, '<div class="ln">' + gi('dragon') + '잿빛 용 <b>강함 ' + D.THREATS.dragon.str + '</b></div>', R.posOf(S, { kind: 'dragon' }), 'foe');
    else hideLabel('dragon');
    // 建物の困りごと（近いときだけ）
    const near = R.cam.dist < 46;
    const seen = new Set();
    if (near) {
      const hs = S.b.filter((b) => b.done && b.type === 'house' && b.why && b.lack > 5).sort((a, b) => b.lack - a.lack).slice(0, 8);
      const ws = S.b.filter((b) => b.done && D.B[b.type].prod && b.why && !b.why.includes('창고가 가득 참')).slice(0, 6);
      for (const b of hs.concat(ws)) {
        let ic;
        if (b.type === 'house') ic = b.why.includes('빵') ? 'bread' : b.why.includes('천') ? 'cloth' : b.why.includes('도구') ? 'tools' : 'warn';
        else ic = b.why.includes('일꾼') ? 'worker' : b.why.includes('밀') ? 'grain' : b.why.includes('양모') ? 'wool' : b.why.includes('철') ? 'iron' : b.why.includes('용') ? 'dragon' : 'warn';
        const key = 'b_' + b.id;
        seen.add(key);
        label(key, { kind: 'building', id: b.id }, '<div class="bub">' + gi(ic) + '</div>', R.posOf(S, { kind: 'building', id: b.id }), 'bubble');
      }
    }
    for (const k in labels) if (k.startsWith('b_') && !seen.has(k)) { labels[k].remove(); delete labels[k]; }
  }

  // ---- 浮かぶ文字 ----
  const floaters = [];
  U.floater = function (pos, html, cls) {
    if (!pos) return;
    const el = document.createElement('div');
    el.className = 'flt ' + (cls || '');
    el.innerHTML = html;
    $('floaters').appendChild(el);
    floaters.push({ el, pos, t: 0 });
    if (floaters.length > 24) { const f = floaters.shift(); f.el.remove(); }
  };
  function renderFloaters(dt) {
    for (let k = floaters.length - 1; k >= 0; k--) {
      const f = floaters[k];
      f.t += dt;
      const p = R.project(f.pos.x, f.pos.y + f.t * 0.6, f.pos.z);
      f.el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y - f.t * 18) + 'px) translate(-50%,-100%)';
      f.el.style.opacity = String(Math.max(0, Math.min(1, 2.2 - f.t)));
      f.el.style.display = p.vis ? '' : 'none';
      if (f.t > 2.2) { f.el.remove(); floaters.splice(k, 1); }
    }
  }

  // ---- お知らせ・見出し ----
  U.toast = function (html, cls, w) {
    // 同じ知らせが並んでいるなら、出し直さない（置けない場所を続けて押したときなど）
    const last = $('toasts').lastElementChild;
    if (last && last._html === html && !last.classList.contains('out')) return;
    const el = document.createElement('div');
    el._html = html;
    el.className = 'toast ' + (cls || '');
    el.innerHTML = html + (w ? ' <span class="look" data-w=\'' + JSON.stringify(w) + '\'>보기</span>' : '');
    $('toasts').appendChild(el);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, cls === 'big' ? 7000 : 5200);
  };
  const bannerQ = [];
  let bannerT = 0;
  let bannerSlow = false;
  U.banner = function (title, sub, cls) {
    bannerQ.push({ title, sub, cls });
    // 大きな知らせは「これまでの出来事」に残す（最速のときに見のがしても、メニューから読める）
    const S = Gm.S;
    if (S && Gm.mode === 'play') { (S.log = S.log || []).push({ d: Math.floor(S.t), t: title, s: sub || '' }); if (S.log.length > 60) S.log.shift(); }
  };
  function renderBanner(dt) {
    const el = $('banner');
    if (bannerT > 0) {
      bannerT -= dt;
      if (bannerT <= 0) {
        el.classList.remove('show'); document.body.classList.remove('bannering');
        // 最速から落としていたなら、知らせを見せ終えたところで元へもどす（その間に速さを変えていたら、そのまま）
        if (bannerSlow && !bannerQ.length) { bannerSlow = false; if (Gm.speed === 1) Gm.setSpeed(3); }
      }
      return;
    }
    if (!bannerQ.length || el.classList.contains('show')) return;
    // 最速のときは、知らせのあいだだけふつうの速さにする
    if (Gm.speed === 3 && Gm.mode === 'play') { bannerSlow = true; Gm.setSpeed(1); }
    else if (bannerSlow && Gm.speed !== 1) bannerSlow = false;
    document.body.classList.add('bannering');
    const b = bannerQ.shift();
    el.className = b.cls || '';
    el.innerHTML = '<div class="bt">' + b.title + '</div>' + (b.sub ? '<div class="bs">' + b.sub + '</div>' : '');
    void el.offsetWidth;
    el.classList.add('show');
    bannerT = 3.2;
  }

  // ---- ツールチップ ----
  U.tip = function (html, x, y, above) {
    const el = $('tip');
    if (!html) { el.style.display = 'none'; return; }
    el.innerHTML = html;
    el.style.display = 'block';
    const w = el.offsetWidth, h = el.offsetHeight;
    let px = x + 14, py = above ? y - h - 14 : y + 14;
    if (px + w > innerWidth - 8) px = x - w - 14;
    if (py < 8) py = y + 18;
    if (py + h > innerHeight - 8) py = innerHeight - h - 8;
    el.style.left = px + 'px'; el.style.top = py + 'px';
  };
  // 置く場所の見通し
  U.placeTip = function (S, type, i, j, chk, mx, my) {
    const B = D.B[type];
    const pv = Sim.preview(S, type, i, j);
    let s = '<b>' + B.name + '</b><br>';
    for (const l of pv.lines) s += '<span class="' + (l.ok ? 'pos' : 'dim') + '">' + (l.ok ? '✓ ' : '·') + esc(l.t) + '</span><br>';
    s += costHTML(S, Sim.cost(S, type), { free: true });
    if (!chk.ok) s += '<br><span class="neg">' + esc(chk.why) + '</span>';
    else s += '<br><span class="dim">클릭으로 짓기／오른쪽 클릭·Esc로 그만두기</span>';
    U.tip(s, mx, my);
  };

  // ---- 手引き（はじめの3歩） ----
  U.coach = null;
  function renderCoach(S) {
    let c = null;
    if (!S.flags.firstHouse && !S.b.some((b) => b.type === 'house' && !b.done)) c = U.tool === 'house' ? 'placeHouse' : 'house';
    else if (!S.flags.routeOpened && S.t > 4) c = (U.sel && U.sel.kind === 'city' && U.sel.id === 'dormund') ? 'open' : 'city';
    if (S.flags.routeOpened || Gm.photoMode) c = c && c.startsWith('place') ? c : (S.flags.routeOpened ? null : c);
    U.coach = c;
    const el = $('coach');
    if (!c) { el.style.display = 'none'; el.className = ''; return; }
    let tx = 0, ty = 0, text = '';
    if (c === 'house') {
      const card = document.querySelector('.card[data-t="house"]');
      if (!card) { el.style.display = 'none'; return; }
      const r = card.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top - 6;
      text = '「집」을 누르고 놓을 자리를 클릭';
    } else if (c === 'placeHouse') {
      el.style.display = 'none'; el.className = ''; return;
    } else if (c === 'city') {
      const l = labels.c_dormund;
      if (!l || l.style.display === 'none') { el.style.display = 'block'; el.className = 'free'; el.innerHTML = '<div class="ctext">북쪽 도르문드로. 오른쪽 위 「마을의 바람」을 누르면 시점이 움직인다</div>'; el.style.left = (innerWidth / 2 - 160) + 'px'; el.style.top = '120px'; return; }
      const r = l.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top - 6;
      text = '도르문드의 이름을 눌러 보자';
    } else if (c === 'open') {
      const b = document.getElementById('coachOpen');
      if (!b) { el.style.display = 'none'; el.className = ''; return; }
      const r = b.getBoundingClientRect();
      el.className = 'side';
      el.style.display = 'block';
      el.innerHTML = '<div class="carrow">◀</div><div class="ctext">보낼 물품과 받을 물품을 고르고 이것을 누른다</div>';
      el.style.left = Math.round(r.right + 8) + 'px';
      el.style.top = Math.round(r.top + r.height / 2 - el.offsetHeight / 2) + 'px';
      return;
    }
    el.className = '';
    el.style.display = 'block';
    el.innerHTML = '<div class="ctext">' + text + '</div><div class="carrow">▼</div>';
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, tx - w / 2))) + 'px';
    el.style.top = Math.round(ty - h) + 'px';
  }

  // ---- 毎フレーム ----
  let compassYaw = 99;
  function fitLayout() {
    const tb = $('top').getBoundingClientRect(), bb = $('build').getBoundingClientRect();
    const vh = window.innerHeight;
    const topB = Math.round(tb.bottom) + 6;
    // 下の札と横に重なるなら、その上で止める
    const pr = 8 + 340;
    const bottom = bb.width && bb.left < pr ? Math.round(bb.top) - 8 : vh - 66; // 左下の方角の上で止める
    const rs = document.documentElement.style;
    rs.setProperty('--topB', topB + 'px');
    rs.setProperty('--panelMax', Math.max(160, bottom - topB) + 'px');
    rs.setProperty('--dreamsMax', Math.max(120, (bb.width && bb.right > window.innerWidth - 316 ? Math.round(bb.top) - 8 : vh - 8) - topB) + 'px');
  }
  U.frame = function (dt) {
    const S = Gm.S;
    if (!S) return;
    topT -= dt;
    if (topT <= 0) {
      topT = 0.25;
      fitLayout();
      renderTop(S);
      renderDreams(S);
      U.buildCards();
      if (U.sel) renderPanel(S);
    }
    renderLabels(S);
    // 方角：画面の上に対して、北がどちらにあるか
    const yaw = R.cam.yaw;
    if (Math.abs(yaw - compassYaw) > 0.002) { compassYaw = yaw; $('compass').style.transform = 'rotate(' + yaw.toFixed(3) + 'rad)'; }
    renderFloaters(dt);
    renderBanner(dt);
    renderCoach(S);
  };

  // ---- メニュー・遊びかた ----
  U.modal = function (html, cls) {
    const m = $('modal');
    if (!html) { m.classList.add('hidden'); Gm.modalOpen = false; return; }
    m.className = cls || '';
    m.innerHTML = '<div class="box">' + html + '</div>';
    Gm.modalOpen = true;
  };
  U.help = function () {
    U.modal('<h2>플레이 방법</h2>' +
      '<p>골짜기 한가운데의 작은 마을 「하르네」를 키워 갑니다. 주변 마을에는 각각 다른 물품과 원하는 것이 있습니다.</p>' +
      '<ul><li><b>짓기</b>: 아래 패를 누르고 땅의 초록 칸을 클릭. 집을 지으면 사람이 이주해 밭과 작업장에서 일합니다.</li>' +
      '<li><b>교역</b>: 지도의 마을 이름을 눌러 「교역로 열기」. 상단이 물품을 나르고 상대의 물품을 가져옵니다. ★ 물품은 상대의 공사에 쓰여 비싸게 팔리고 마을을 키웁니다. 밀·빵 등은 마을에서 살아갈 몫을 남기고 싣습니다.</li>' +
      '<li><b>집 키우기</b>: 시장 근처에서 빵이 있으면 「목조 가옥」, 예배당 근처에서 천도 있으면 「석조 가옥」…처럼 개축됩니다.</li>' +
      '<li><b>우호</b>: 교역을 계속하면 ♥가 늘어 선물(그 마을만의 건물)을 받을 수 있습니다.</li>' +
      '<li><b>방어</b>: 망루·기사·성. 강함이 충분하면 출진이나 싸움을 고를 수 있습니다(지는 일은 없습니다).</li></ul>' +
      '<table class="keys"><tr><td>왼쪽 드래그／WASD·화살표</td><td>시점 움직이기</td></tr><tr><td>오른쪽 드래그／Q·E</td><td>돌리기</td></tr><tr><td>휠</td><td>확대·축소</td></tr>' +
      '<tr><td>오른쪽 클릭／Esc</td><td>그만두기·닫기</td></tr><tr><td>Space／1·2·3</td><td>멈춤／속도</td></tr><tr><td>Home</td><td>마을로 돌아가기(방향도 되돌림)</td></tr><tr><td>왼쪽 아래 방위</td><td>누르면 북쪽이 위로</td></tr><tr><td>N</td><td>밤의 등불</td></tr><tr><td>P</td><td>바라보기(표시 지움)</td></tr><tr><td>M</td><td>소리</td></tr></table>' +
      '<div class="foot"><button data-m="close">닫기</button></div>');
  };
  U.menu = function () {
    const st = Gm.settings;
    U.modal('<h2>메뉴</h2>' +
      '<div class="set"><label>음악 <input type="range" min="0" max="1" step="0.05" value="' + A.bgmVol + '" data-s="bgm"></label></div>' +
      '<div class="set"><label>효과음 <input type="range" min="0" max="1" step="0.05" value="' + A.seVol + '" data-s="se"></label></div>' +
      '<div class="set"><label><input type="checkbox" data-s="shadow"' + (st.shadow ? ' checked' : '') + '> 그림자 그리기(무거울 때는 끄기)</label></div>' +
      '<div class="foot col"><button data-m="save">지금 저장하기</button><button data-m="close">계속하기</button><button data-m="title" class="ghost">타이틀로(자동 저장)</button><button data-m="restart" class="ghost">처음부터 다시</button></div>');
    // 지금까지의 일들(大きな知らせの記録）を、「つづける」のすぐ下に足す
    const S = Gm.S;
    if (S && S.log && S.log.length) {
      const f = document.querySelector('#modal .foot');
      const b = document.createElement('button');
      b.dataset.m = 'log'; b.className = 'ghost'; b.textContent = '지금까지의 일들(' + S.log.length + '）';
      f.insertBefore(b, f.children[2]);
    }
  };
  U.logView = function () {
    const S = Gm.S;
    let h = '<h2>지금까지의 일들</h2><div class="log">';
    for (const e of (S.log || []).slice().reverse()) {
      const c = Sim.calendar({ t: e.d });
      h += '<div class="le"><span class="dim">' + c.year + '년째 ' + c.name + '</span><b>' + e.t + '</b>' + (e.s ? '<div>' + e.s + '</div>' : '') + '</div>';
    }
    U.modal(h + '</div><div class="foot"><button data-m="menu" class="ghost">메뉴로</button><button data-m="close">닫기</button></div>');
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#modal [data-m]');
    if (!b) return;
    A.se('click');
    const m = b.dataset.m;
    if (m === 'close') U.modal(null);
    if (m === 'log') U.logView();
    if (m === 'menu') U.menu();
    if (m === 'save') { Gm.save(); U.toast('저장했다'); U.modal(null); }
    if (m === 'title') { Gm.save(); U.modal(null); Gm.toTitle(); }
    if (m === 'restart') {
      if (b.dataset.sure) { U.modal(null); Gm.newGame(); }
      else { b.dataset.sure = '1'; b.textContent = '정말 처음부터(지금의 마을은 사라진다)'; }
    }
    if (m === 'free') { U.modal(null); Gm.freePlay(); }
  });
  document.addEventListener('input', (e) => {
    const s = e.target.dataset && e.target.dataset.s;
    if (!s) return;
    if (s === 'bgm') A.setVol(+e.target.value, null);
    if (s === 'se') A.setVol(null, +e.target.value);
    if (s === 'shadow') { Gm.settings.shadow = e.target.checked; R.setShadows(e.target.checked); }
    Gm.saveSettings();
  });

  root.RF3_UI = U;
})(window);
