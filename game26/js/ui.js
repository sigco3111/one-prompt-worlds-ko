// REALMFORGE IV — REALMS ／ 画面(上の帯·이정표·사절·便り·都市の札·교역の取り決め·出来事の札·案内·題名·結末)
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data, Sim = RF4.Sim, Art = RF4.Art, Goals = RF4.Goals, View = RF4.View, Map = RF4.Map, Audio = RF4.Audio;
  const { GOODS, GOOD_IDS, LEVELS, UPGRADE, UPGRADE_GAIN, BUILDINGS, BUILD_ORDER, FACTIONS, CITIES, CITY_IDS, MONTH, CROWN_NEED, MARCH_CROWN, RECRUIT } = D;
  const $ = s => document.querySelector(s);
  const U = {
    game: null, cityId: null, armyId: null, tgt: null, modal: null, card: null, cards: [], marchN: {},
    trade: null, last: {}, showAllGoals: false, coach: null, hoverCity: null
  };
  const ico = (k, s) => Art.icon(k, s || 16);
  const S_ = () => U.game.S;
  const fl = n => Math.floor(n + 1e-6);
  const fN = f => FACTIONS[f].short;
  const cN = c => CITIES[c].name;
  const gN = g => GOODS[g].name;
  function dateStr(day) { const y = Math.floor(day / 360) + 1, m = Math.floor(day % 360 / 30) + 1; return y + '년째 ' + m + '월'; }
  function dot(f) { return `<i class="fdot" style="background:${FACTIONS[f].color}"></i>`; }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function cityKnown(S, c) { return S.known[c] || S.c[c].owner === 'player'; }

  // ---------------------------------------------------------------- 見積もり
  function estIncome(S) {
    let t = 0;
    const F = S.f.player;
    Sim.citiesOf(S, 'player').forEach(cid => {
      const c = S.c[cid];
      let x = LEVELS[c.L].tax;
      if (c.b.market) x *= 1.2;
      if (F.lux && c.L >= 3) x *= 1.3;
      if (c.unrest > 0) x *= 0.5;
      if (Sim.sieged(S, cid)) x *= 0.3;
      t += x;
    });
    return t - Sim.troopsOf(S, 'player') * D.UPKEEP.gold;
  }
  function flow(S) {
    const nd = Sim.needs(S, 'player');
    const out = {};
    GOOD_IDS.forEach(g => { out[g] = -(nd[g] || 0); });
    Sim.citiesOf(S, 'player').forEach(cid => {
      const p = Sim.cityProd(S, cid);
      for (const g in p) out[g] += p[g];
      Sim.cityConv(S, cid).forEach(([, to, n]) => { out[to] += n; });
    });
    return out;
  }
  function costHTML(S, cost) {
    const P = S.f.player;
    let h = '';
    for (const k in cost) {
      const have = k === 'gold' ? P.gold : P.stock[k];
      h += `<span class="cost${have >= cost[k] ? '' : ' lack'}">${ico(k === 'gold' ? 'gold' : k, 15)}${cost[k]}</span>`;
    }
    return h;
  }
  function stars(w) { return w >= 3 ? '<b class="st3">★★★</b>' : w === 2 ? '<b class="st2">★★</b>' : w === 1 ? '<b class="st1">★</b>' : w < 0 ? '<span class="stx">남음</span>' : ''; }

  function goldTip(S) {
    const L = S.f.player.lastLed;
    let h = '<b>금</b><br><small>';
    if (!L) h += '세금과 교역으로 들어오고, 상단의 매입과 병사의 급양으로 나간다. 한 달이 지나면 내역이 나온다.';
    else h += `지난달 수지: 세금 +${L.tax}·교역 판매 +${L.sell}·교역 매입 −${L.buy}·병사 급양 −${L.upkeep}<br>= ${L.run >= 0 ? '+' : ''}${L.run}(위의 「/월」)${L.other ? `<br>그 외(건물·병사·선물·부탁·공납 등)${L.other >= 0 ? '+' : ''}${L.other}` : ''}<br>상단은 상대의 읍에서 매입할 때 그 자리에서 금을 낸다.`;
    return h + '</small>';
  }
  function councilLeft(S) { const d = Math.max(0, S.council.due - S.day); return d > MONTH ? Math.ceil(d / MONTH) + '개월' : d + '일'; }
  // ---------------------------------------------------------------- 上の帯
  function renderTop() {
    const S = S_();
    if (!S) return;
    const P = S.f.player;
    const inc = P.lastLed ? P.lastLed.run : P.lastIncome != null ? P.lastIncome : estIncome(S);
    const fw = flow(S);
    const sph = Sim.sphere(S, 'player').length;
    const msph = S.f.march.alive ? Sim.sphere(S, 'march').length : 0;
    const used = Sim.routesOf(S, 'player').length, cap = Sim.caravanCap(S, 'player');
    let goods = '';
    GOOD_IDS.forEach(g => {
      const n = P.stock[g];
      const f = fw[g];
      const show = n >= 1 || Math.abs(f) >= 0.5 || g === 'grain' || g === 'timber';
      if (!show) return;
      const tip = `<b>${gN(g)}</b>　${fl(n)}<br><small>${GOODS[g].role}<br>생활·생산·장인의 1개월 전망 ${f >= 0 ? '+' : ''}${Math.round(f)}(교역 수지는 제외)</small>`;
      goods += `<span class="chip g-${g}${f < -0.5 && n < -f * 2 ? ' low' : ''}" data-tip="${esc(tip)}">${ico(g, 17)}<b>${fl(n)}</b>${Math.abs(f) >= 1 ? `<small class="${f >= 0 ? 'up' : 'dn'}">${f >= 0 ? '+' : ''}${Math.round(f)}</small>` : ''}</span>`;
    });
    const pips = (n, of, cls) => { let s = ''; for (let i = 0; i < of; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`; return `<span class="pips ${cls}">${s}</span>`; };
    const html = `<div class="crest">${ico('shield', 26)}<div><b>리벨 가문</b><small>${dateStr(S.day)}${S.council && !S.council.done && S.phase === 'play' ? '·<em>회의까지 ' + councilLeft(S) + '</em>' : ''}</small></div></div>
      <span class="chip gold" data-tip="${esc(goldTip(S))}">${ico('gold', 20)}<b>${fl(P.gold)}</b><small class="${inc >= 0 ? 'up' : 'dn'}">${inc >= 0 ? '+' : ''}${Math.round(inc)}/월</small></span>
      <span class="chip" data-tip="${esc('<b>상단</b>사용 중인 수/가질 수 있는 수<br><small>읍을 키우거나 시장을 지으면 늘어난다.</small>')}">${ico('caravan', 18)}<b>${used}/${cap}</b></span>
      ${S.unlock.war || Sim.troopsOf(S, 'player') > 3.5 ? `<span class="chip" data-tip="${esc('<b>병사</b>(1대=100명)<br><small>도시의 방어와 군세의 합계. 급양으로 1대 월 금 0.5·밀 0.25.</small>')}">${ico('troops', 18)}<b>${Math.round(Sim.troopsOf(S, 'player'))}</b></span>` : ''}
      <span class="sep"></span>${goods}`;
    if (html !== U.last.top) { $('#topinfo').innerHTML = html; U.last.top = html; }
    // 맹주への競りあい(右の帯のいちばん上)
    const showM = S.f.march.alive && (S.day >= 150 || msph >= 4);
    const race = `<div class="meter" data-tip="${esc('<b>세력권</b>=자신의 도시+신하가 된 나라의 도시+동맹국의 도시.<br><small>' + CROWN_NEED + '이면 제후 회의를 열 수 있다.</small>')}">${ico('crown', 18)}<b>당신의 세력권</b>${pips(sph, CROWN_NEED, 'me')}<b class="n">${sph}/${CROWN_NEED}</b></div>
      ${showM ? `<div class="meter bad" data-tip="${esc('<b>변경백의 지배</b>(직할+신하의 도시)<br><small>' + MARCH_CROWN + '이 되면 변경백이 왕을 칭하고, 당신의 패배.</small>')}">${dot('march')}<b>변경백의 지배</b>${pips(msph, MARCH_CROWN, 'foe')}<b class="n">${msph}/${MARCH_CROWN}</b></div>` : ''}`;
    if (race !== U.last.race) { $('#race').innerHTML = race; U.last.race = race; }
    // 速さのボタン
    const sp = U.game.speed;
    document.querySelectorAll('#ctrl [data-a=speed]').forEach(b => b.classList.toggle('on', +b.dataset.x === sp));
    $('#ctrl [data-a=snd]').classList.toggle('off', Audio.A.mute);
  }

  // ---------------------------------------------------------------- 右の帯：이정표·사절·便り
  const REQ = {
    aid: q => { const S = S_(); const have = S.f.player.stock[q.g]; const nd = Sim.needs(S, 'player')[q.g] || 0; const low = have - q.n < nd * 2;
      return { cant: have < q.n, t: `${cN(q.city)}에서 ${gN(q.g)}이 부족하다.<b>${gN(q.g)}${q.n}</b>을 보내 주었으면 한다.<br><small>지금 ${gN(q.g)} ${Math.floor(have)}${nd > 0.5 ? `(생활에 월 ${Math.round(nd)})` : ''}${have < q.n ? ': 부족' : low ? '：<b class="ng">보내면 생활 분이 부족해 보임</b>' : ''}</small>`, gain: `우호 +${q.rel || 10}·금 +${q.gold}`, yes: '보낸다', no: '거절' }; },
    trade: q => ({ t: `${fN(q.from)}의 상단을 ${cN(q.to)}에 오가게 하고 싶다. ${q.sell ? gN(q.sell) + '을 팔고' : ''}${q.buy ? (q.sell ? '·' : '') + gN(q.buy) + '을 산다' : ''}.`, gain: '받아들이면 우호가 자라고 물품이 오간다', yes: '받아들인다', no: '거절' }),
    ally: q => ({ t: `${FACTIONS[q.from].name}이 동맹을 신청해 왔다.`, gain: `세력권 +${Sim.citiesOf(S_(), q.from).length}. 동맹국이 공격받으면 참전을 요구받는다`, yes: '동맹한다', no: '거절' }),
    callToArms: q => { const S = S_(); return { t: `동맹국이 <b>${FACTIONS[q.enemy].name}</b>에게 공격받았다. 함께 싸워 주었으면 한다.<br><small>당신의 병력 ${Math.round(Sim.power(S, 'player'))}(리벨의 병사 ${Math.round(S.c.rievel.gar)}·성벽 ${S.c.rievel.walls})/${fN(q.enemy)}의 병력 ${Math.round(Sim.power(S, q.enemy))}. 참전하면 ${fN(q.enemy)}은(는) 당신의 도시도 노려 온다.</small>`, gain: '거절하면 동맹이 끊긴다', yes: '참전한다', no: '거절' }; },
    defend: q => ({ t: `${cN(q.city)}을 지키기 위해 병사<b>${q.n}대</b>을 보내 주었으면 한다(4개월 안에).<br><small>병사가 ${cN(q.city)}에 도착해 방어에 들어가면 답례가 나온다. 이루지 못하면 우호 -15.</small>`, gain: `이루면 우호 +25·금 +${q.gold}`, yes: '맡는다', no: '거절' }),
    vassalOffer: q => ({ t: `${FACTIONS[q.from].name}이 당신에게 신하가 되고 싶다고 제안해 왔다.`, gain: Sim.isAlly(S_(), 'player', q.from) ? '동맹에서 신하로(세력권은 변하지 않음)·매달 공납' : `세력권 +${Sim.citiesOf(S_(), q.from).length}·매달 공납`, yes: '받아들인다', no: '거절' }),
    peace: q => ({ t: `${FACTIONS[q.from].name}이 화의를 신청하고 있다. ${q.terms && q.terms.gold ? (q.terms.payer === 'player' ? '금 ' + q.terms.gold + '을 내라고 한다.' : '금 ' + q.terms.gold + '을 내겠다고 한다.') : ''}`, gain: '전쟁이 끝나고 교역을 다시 할 수 있다', yes: '화의한다', no: '거절' }),
    surrender: q => ({ t: `도읍을 빼앗긴 ${FACTIONS[q.from].name}이 신하가 되어 평화를 구하고 있다.`, gain: `세력권 +${Sim.citiesOf(S_(), q.from).length}`, yes: '신하로 삼는다', no: '거절' }),
    ultimatum: q => ({ cant: S_().f.player.gold < q.gold, t: `${FACTIONS[q.from].name}의 사절: 「금 <b>${q.gold}</b>을 바치면 1년은 공격하지 않겠다」`, gain: '거절하면 곧 공격해 온다', yes: '금을 낸다', no: '거절', bad: true })
  };
  function reqHTML(S, q, big) {
    const r = REQ[q.kind] ? REQ[q.kind](q) : { t: q.kind, yes: '예', no: '아니요' };
    const left = Math.max(0, q.until - S.day);
    return `<div class="req${r.bad ? ' bad' : ''}${big ? ' big' : ''}" style="--fc:${FACTIONS[q.from].color}">
      <div class="rh">${dot(q.from)}<b>${fN(q.from)}의 사절</b><small>${left}일 남음</small></div>
      <div class="rt">${r.t}</div>${r.gain ? `<div class="rg">${r.gain}</div>` : ''}
      <div class="rb"><button class="yes" data-a="reqYes" data-x="${q.id}" ${r.cant ? 'disabled' : ''}>${r.yes}</button><button data-a="reqNo" data-x="${q.id}">${r.no}</button></div></div>`;
  }
  function goalHTML(g) {
    const pct = g.prog ? Math.min(100, Math.round(g.prog[0] / g.prog[1] * 100)) : 0;
    return `<div class="goal${g.ready ? ' ready' : ''}${g.bad ? ' bad' : ''}" data-a="goal" data-x="${g.city || ''}">
      <div class="gt">${g.ready ? ico('crown', 15) : ''}${esc(g.title)}</div><div class="gw">${esc(g.why)}</div><div class="gh">→ ${esc(g.how)}</div>
      ${g.prog ? `<div class="bar"><i style="width:${pct}%"></i><span>${g.prog[0]} / ${g.prog[1]}</span></div>` : ''}</div>`;
  }
  const NEWSK = { war: 'war', capture: 'war', siege: 'war', fall: 'war', peace: 'peace', ally: 'ally', vassal: 'ally', grow: 'grow', world: 'world', intent: 'war', warn: 'warn', council: 'ally', unlock: 'grow', route_cut: 'warn', deal: 'ally' };
  function renderSide(force) {
    const S = S_();
    if (!S) return;
    // マウスを動かして狙っているあいだ(1.5秒)は·項目が増えたり減ったりして並びがずれる描きなおしだけを待つ.
    // 中身(数や押せるかどうか)の更新は止めない
    const aiming = U.hoverSide && !force && performance.now() - (U.moveSide || 0) < 1500;
    U.sideStale = false;
    const gl = Goals.list(S);
    const shown = U.showAllGoals ? gl : gl.slice(0, 3);
    const gh = shown.map(goalHTML).join('') + (gl.length > 3 ? `<button class="more" data-a="moreGoals">${U.showAllGoals ? '접기' : '그 외 ' + (gl.length - 3) + '건'}</button>` : '');
    const gk = shown.map(g => g.id + ':' + (g.city || '')).join(',') + '/' + gl.length;
    if (gh !== U.last.goals) {
      if (aiming && gk !== U.last.gk) U.sideStale = true;
      else { $('#goals').innerHTML = gh; U.last.goals = gh; U.last.gk = gk; }
    }
    const rq = S.reqs.map(q => reqHTML(S, q)).join('') || '<div class="none">지금은 사절이 없다</div>';
    const rk = S.reqs.map(q => q.id).join(',');
    if (rq !== U.last.reqs) {
      if (aiming && rk !== U.last.rk) U.sideStale = true;
      else { $('#reqs').innerHTML = rq; U.last.reqs = rq; U.last.rk = rk; $('#reqsH').innerHTML = '사절' + (S.reqs.length ? ` <b class="cnt">${S.reqs.length}</b>` : ''); }
    }
    const nk = S.news.length + ':' + (S.news[0] ? S.news[0].d + S.news[0].t : '');
    if (nk !== U.last.news) {
      U.last.news = nk;
      $('#news').innerHTML = S.news.slice(0, 40).map(n => `<div class="nw k-${NEWSK[n.k] || 'info'} i${n.imp}" data-a="newsGo" data-x="${n.c[0] || ''}"><small>${dateStr(n.d)}</small>${esc(n.t)}</div>`).join('');
    }
  }

  // ---------------------------------------------------------------- 都市の札
  function cityHead(S, id) {
    const c = S.c[id], C = CITIES[id], f = c.owner;
    const known = cityKnown(S, id);
    const st = f === 'player' ? null : Sim.stage(S, 'player', f);
    const r = f === 'player' ? 100 : Sim.rel(S, 'player', f);
    return `<div class="ph" style="--fc:${FACTIONS[f].color}">
      <svg class="parch" viewBox="-60 -70 120 86">${Art.cityArt(id, C.style, c.L, c.walls, FACTIONS[f].color)}</svg>
      <div class="pn"><div class="pt">${known ? C.name : '???'}</div><div class="ps">${known ? C.epi + '·' + LEVELS[c.L].name : '아직 잘 모르는 읍'}</div>
      <div class="pf">${dot(f)}${FACTIONS[f].name}${S.f[f].overlord ? `<small>(${fN(S.f[f].overlord)}의 신하)</small>` : ''}</div>
      ${st ? `<div class="pr st-${st.k}"><span>${st.label}</span><span class="rbar"><i style="left:${50 + r / 2}%"></i></span><small>우호 ${Math.floor(r)}</small></div>` : ''}</div>
      <button class="x" data-a="closePanel" title="닫기(Esc)">×</button></div>`;
  }
  function routesList(S, list, edit) {
    if (!list.length) return '';
    return '<div class="rl">' + list.map(r => {
      const pos = r.last ? `<small>지난번 ${r.last.soldN ? gN(r.last.sold) + ' ' + r.last.soldN + '→금 ' + r.last.earned : ''}${r.last.boughtN ? (r.last.soldN ? '·' : '') + gN(r.last.bought) + r.last.boughtN + '(금 ' + r.last.spent + ')' : ''}${!r.last.soldN && !r.last.boughtN ? '짐이 없었다(' + (r.sell ? gN(r.sell) + '의 여분이 없다' : '') + (r.sell && r.buy ? '·' : '') + (r.buy ? '상대에게 ' + gN(r.buy) + '의 여분이 없다' : '') + ')' : ''}</small>` : '<small>첫 여정 도중</small>';
      return `<div class="ri">${ico('caravan', 16)}<b>${cN(r.home)}→${cN(r.to)}</b> ${r.sell ? ico(r.sell, 15) + '판매' : ''} ${r.buy ? ico(r.buy, 15) + '구매' : ''}${r.blocked ? '<em>발 묶임</em>' : ''}<br>${pos}
        ${edit ? `<span class="rbtn"><button data-a="tradeEdit" data-x="${r.id}">바꾸기</button><button data-a="routeClose" data-x="${r.id}">닫기</button></span>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function ownCity(S, id) {
    const c = S.c[id], P = S.f.player;
    let h = '';
    // 産出
    const p = Sim.cityProd(S, id);
    let ph = '';
    for (const g in p) if (p[g] >= 0.5) ph += `<span class="cost">${ico(g, 15)}${Math.round(p[g])}</span>`;
    Sim.cityConv(S, id).forEach(([fr, to, n]) => { ph += `<span class="cost">${ico(fr, 15)}→${ico(to, 15)}${Math.round(n)}</span>`; });
    h += `<div class="sec"><div class="sh">생활</div><div class="kv">생산/월 ${ph || '없음'}</div>
      <div class="kv">세금/월 ${ico('gold', 15)}${Math.round(LEVELS[c.L].tax * (c.b.market ? 1.2 : 1))}·병사 ${Math.round(c.gar)} / ${Sim.garCap(S, id)}대·성벽 ${c.walls}${c.unrest > 0 ? '·<em>불온</em>' : ''}${Sim.sieged(S, id) ? '·<em>포위되어 있다</em>' : ''}</div></div>`;
    // 会議
    if (id === 'rievel' && S.councilReady && !S.council) {
      const cc = Sim.councilCheck(S);
      h += `<div class="sec hi"><div class="sh">${ico('crown', 16)}제후 회의</div><div class="tx">세력권이 ${CROWN_NEED}에 이르렀다. 회의를 열면 ${cc.months}개월 후 당신이 맹주로 뽑힌다. ${cc.marchThreat ? '<b>변경백은 대관을 막으려 공격해 온다.</b>기준은 리벨에 병사 20·성벽 2.' : ''}</div>
        <button class="big" data-a="convene">제후 회의 열기</button></div>`;
    }
    // 格上げ
    const up = UPGRADE[c.L];
    if (up) {
      const ok = Sim.canPay(S, 'player', up).ok && !Sim.sieged(S, id);
      h += `<div class="sec"><div class="sh">${LEVELS[c.L + 1].name}(으)로 하기</div><div class="tx">${UPGRADE_GAIN[c.L]}</div>
        <div class="row">${costHTML(S, up)}<button class="${ok ? 'go' : ''}" data-a="upgrade" data-x="${id}" ${ok ? '' : 'disabled'}>${LEVELS[c.L + 1].name}(으)로 하기</button></div></div>`;
    }
    // 建物
    if (S.unlock.build) {
      const used = Sim.slotsUsed(S, id), slots = LEVELS[c.L].slots;
      let bh = '';
      BUILD_ORDER.forEach(b => {
        const B = BUILDINGS[b];
        const cb = Sim.canBuild(S, id, b);
        if (cb.never) return;
        const n = c.b[b] || 0;
        bh += `<div class="bi${n ? ' has' : ''}"><div><b>${B.name}</b>${n ? `<small> ×${n}</small>` : ''}<div class="bd">${B.desc}</div></div>
          <div class="br">${cb.max ? '<small>다 지었다</small>' : costHTML(S, Sim.buildCost(S, id, b)) + `<button data-a="build" data-x="${id}|${b}" ${cb.ok ? '' : 'disabled'} title="${cb.ok ? '' : esc(cb.why)}">짓기</button>`}</div></div>`;
      });
      h += `<div class="sec"><div class="sh">건물 <small>구획 ${used}/${slots}(성벽은 구획을 쓰지 않음)</small></div>${used >= slots ? `<div class="tx warnt">구획이 가득 찼다. ${c.L < 5 ? LEVELS[c.L + 1].name + '(으)로 하면 구획이 늘어난다.' : ''}</div>` : used === slots - 1 ? '<div class="tx">구획은 1개 남았다. 무엇을 지을지 고르자.</div>' : ''}${bh}</div>`;
    }
    // 兵
    if (S.unlock.war) {
      const room = Math.floor(Sim.garCap(S, id) - c.gar);
      const can = n => P.gold >= RECRUIT.gold * n && P.stock.arms >= RECRUIT.arms * n && room >= n;
      const canM = n => P.gold >= D.MERC.gold * n && room >= n;
      h += `<div class="sec"><div class="sh">병사 <small>현재 ${Math.round(c.gar)} / ${Sim.garCap(S, id)}대</small></div><div class="tx">1대(100명)에 ${ico('gold', 14)}${RECRUIT.gold}·${ico('arms', 14)}${RECRUIT.arms}. 무구가 없으면 용병(${ico('gold', 14)}${D.MERC.gold}). 급양은 1대 월 금 0.5·밀 0.25. 읍 사람들의 자경단이 ${Sim.militia(S, id)}대까지 저절로 방어에 든다.</div>
        <div class="row"><button data-a="recruit" data-x="${id}|1" ${can(1) ? '' : 'disabled'}>병사 모으기 +1</button><button data-a="recruit" data-x="${id}|5" ${can(5) ? '' : 'disabled'}>+5</button><button data-a="merc" data-x="${id}|1" ${canM(1) ? '' : 'disabled'}>용병 +1</button><button data-a="merc" data-x="${id}|5" ${canM(5) ? '' : 'disabled'}>+5</button></div>${room <= 0 ? `<div class="tx warnt">병사가 가득 참(${Sim.garCap(S, id)}대까지). 병영을 짓거나 승격하면 늘어난다. 동맹국의 원군은 수에 들지 않는다.</div>` : room < 5 ? `<div class="tx">${room}대까지 더 둘 수 있다.</div>` : ''}`;
      const max = Math.floor(c.gar);
      if (max >= 1) {
        const v = Math.min(max, U.marchN[id] || Math.max(1, max - (id === 'rievel' ? 3 : 1)));
        U.marchN[id] = v;
        h += `<div class="row"><span>출진</span><input type="range" id="mN" min="1" max="${max}" value="${v}" data-city="${id}"><b id="mNv">${v}대</b><button data-a="marchPick" data-x="${id}">행선지 고르기</button></div>`;
      }
      h += '</div>';
    }
    // 교역로
    const rs = S.routes.filter(r => r.owner === 'player' && r.home === id);
    const inn = S.routes.filter(r => r.owner !== 'player' && r.to === id);
    h += `<div class="sec"><div class="sh">교역로</div>${routesList(S, rs, true) || '<div class="tx">여기에서 나가는 상단은 없다. 다른 읍을 눌러 교역로를 열자.</div>'}
      ${inn.length ? '<div class="tx">이곳에 오가는 타국의 상단: ' + inn.map(r => dot(r.owner) + fN(r.owner)).join('·') + '</div>' : ''}</div>`;
    // 군세
    h += armiesHere(S, id);
    return h;
  }
  function armiesHere(S, id) {
    const as = S.armies.filter(a => !a.aid && (a.at === id || a.target === id));
    if (!as.length) return '';
    return `<div class="sec"><div class="sh">군세</div>` + as.map(a => {
      const st = a.mode === 'siege' ? '포위 중' : a.mode === 'station' ? '주둔' : a.mode === 'march' ? (a.retreat ? '후퇴 중' : '행군 중') : '대기';
      return `<div class="ai">${dot(a.owner)}<b>${fN(a.owner)}</b> ${Math.round(a.troops)}대·${st}${a.owner === 'player' ? `<span class="rbtn"><button data-a="armySel" data-x="${a.id}">지시</button></span>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function otherCity(S, id) {
    const c = S.c[id], f = c.owner, F = S.f[f];
    const known = cityKnown(S, id);
    let h = '';
    if (!known) {
      h += `<div class="sec"><div class="tx">먼 읍이라 아직 자세한 것은 알 수 없다. 교역로를 열거나 사절이나 소식으로 상황을 알 수 있다.</div></div>`;
    }
    // 장사
    const nd = Sim.needs(S, f);
    const tok = Sim.tradeOk(S, 'player', f);
    const mod = Sim.relMod(S, 'player', f);
    if (known) {
      const home0 = Sim.bestHome(S, 'player', id) || 'rievel';
      const load = Sim.cargoCap(S, 'player', home0, Sim.findPath(S, home0, id, 'player', 'caravan'));
      const wants = GOOD_IDS.map(g => ({ g, w: Sim.want(S, f, g, nd), p: Sim.priceFor(S, f, g, load, nd) * mod.sell, s: Sim.targetStock(S, f, g, nd) - S.f[f].stock[g] })).filter(x => x.w >= 1).sort((a, b) => b.w - a.w || b.s - a.s);
      const sells = GOOD_IDS.map(g => { const n = Sim.avail(S, f, g, nd); return { g, n, p: Sim.priceFor(S, f, g, -Math.min(load, n), nd) * mod.buy }; }).filter(x => x.n >= 5).sort((a, b) => b.n * GOODS[b.g].base - a.n * GOODS[a.g].base);
      h += `<div class="sec"><div class="sh">장사 <small>값은 상단 한 짐(${load})의 1개당${Sim.citiesOf(S, f).length >= 2 ? `. ${FACTIONS[f].short}의 읍은 창고와 시세가 하나` : ''}</small></div>
        <div class="kv"><span class="lb">원함</span>${wants.length ? wants.map(x => `<span class="gd">${ico(x.g, 17)}${gN(x.g)}${stars(x.w)}<small>1개 ${x.p.toFixed(1)}</small></span>`).join('') : '<small>지금은 딱히 없다</small>'}</div>
        <div class="kv"><span class="lb">팔 수 있음</span>${sells.length ? sells.map(x => `<span class="gd">${ico(x.g, 17)}${gN(x.g)}<small>${x.n}·1개 ${x.p.toFixed(1)}</small></span>`).join('') : '<small>남는 품목이 없다</small>'}</div>`;
    } else h += '<div class="sec"><div class="sh">장사</div>';
    const used = Sim.routesOf(S, 'player').length, cap = Sim.caravanCap(S, 'player');
    const path = Sim.bestHome(S, 'player', id);
    let why = !tok.ok ? tok.why : !path ? '길이 없습니다(전쟁으로 통행 불가)' : used >= cap ? '상단이 부족합니다(' + used + '/' + cap + '). 지금 노선을 닫거나 읍을 키우세요' : '';
    h += `<div class="row"><button class="${why ? '' : 'go'}" data-a="tradeOpen" data-x="${id}" ${why ? 'disabled' : ''}>교역로 열기</button>${why ? `<small class="why">${why}</small>` : ''}</div>`;
    h += routesList(S, S.routes.filter(r => r.owner === 'player' && r.to === id), true);
    const theirs = S.routes.filter(r => r.owner === f && S.c[r.to].owner === 'player');
    if (theirs.length) h += `<div class="tx">${fN(f)}의 상단이 이쪽으로 오가고 있다(${theirs.length})</div>`;
    h += '</div>';
    // 외교
    if (S.unlock.gift) {
      const war = Sim.isWar(S, 'player', f);
      h += `<div class="sec"><div class="sh">외교</div>`;
      if (!war) {
        const gv = a => Sim.giftValue(S, f, a);
        const capd = Sim.rel(S, 'player', f) >= D.GIFT_CAP;
        h += `<div class="row"><span>선물</span><button data-a="gift" data-x="${f}|50" ${S.f.player.gold >= 50 && !capd ? '' : 'disabled'}>${ico('gold', 14)}50 <small>우호+${gv(50)}</small></button><button data-a="gift" data-x="${f}|120" ${S.f.player.gold >= 120 && !capd ? '' : 'disabled'}>${ico('gold', 14)}120 <small>우호+${gv(120)}</small></button></div>`;
        h += `<div class="tx">${capd ? `<b>선물로 오르는 우호는 ${D.GIFT_CAP}까지.</b>여기서부터는 교역(상대가 원하는 품목을 나르기)과 사절의 부탁으로 신뢰를 얻자.` : `선물로 오르는 우호는 ${D.GIFT_CAP}까지. 거듭해서 주면 효과가 떨어진다. 우호는 교역으로도 자란다(상대가 원하는 품목을 나르면 빠르다).`}</div>`;
      }
      if (S.unlock.ally) {
        const ac = Sim.allianceCheck(S, f);
        if (!Sim.isAlly(S, 'player', f) && !war && f !== 'march') h += `<div class="row"><button class="${ac.ok ? 'go' : ''}" data-a="ally" data-x="${f}" ${ac.ok ? '' : 'disabled'}>동맹 신청하기</button><small class="why">${ac.ok ? '세력권 +' + Sim.citiesOf(S, f).length : esc(ac.why)}</small></div>`;
        if (Sim.isAlly(S, 'player', f)) h += `<div class="tx">${ico('shield', 14)}동맹국. 공격받으면 서로 돕는다.</div>`;
        const vc = Sim.vassalCheck(S, f);
        if (S.f[f].overlord !== 'player') h += `<div class="row"><button class="${vc.ok ? 'go' : ''}" data-a="vassal" data-x="${f}" ${vc.ok ? '' : 'disabled'}>${vc.surrender ? '항복시키기' : '신하를 요구하기'}</button><small class="why">${vc.ok ? '세력권 +' + Sim.citiesOf(S, f).length + '·매달 공납' : esc(vc.why)}</small></div>`;
        else h += `<div class="tx">${ico('crown', 14)}당신에게 신하로 있다. 매달 공납이 도착한다.</div>`;
      }
      h += '</div>';
    }
    // 戦
    if (S.unlock.war) {
      const war = Sim.isWar(S, 'player', f);
      const myP = Math.round(Sim.power(S, 'player')), thP = Math.round(Sim.power(S, f)), thB = Math.round(Sim.blocPower(S, f));
      h += `<div class="sec"><div class="sh">전쟁</div><div class="kv">병력: 당신 <b>${myP}</b> ／ ${fN(f)} <b>${thP}</b>${thB > thP + 1 ? `(아군 포함 ${thB})` : ''}</div>
        <div class="kv">이 읍의 방어: 병사 ${known ? Math.round(c.gar) : '?'}대·성벽 ${c.walls}${CITIES[id].land === 'mountain' ? '·산의 보루' : ''}</div>`;
      if (war) {
        const pc = Sim.peaceCheck(S, f);
        h += `<div class="row"><button class="warb" data-a="attackHere" data-x="${id}">여기로 출진</button><button data-a="peace" data-x="${f}" ${pc.ok ? '' : 'disabled'}>화의 신청하기</button></div>${pc.ok ? '' : `<small class="why">${esc(pc.why)}</small>`}`;
      } else if (Sim.friendly(S, 'player', f)) {
        h += `<div class="row"><button data-a="attackHere" data-x="${id}">원군 보내기</button></div>`;
      } else {
        const wc = Sim.warCheck(S, f);
        h += `<div class="row"><button class="warb" data-a="war" data-x="${f}" ${wc.ok ? '' : 'disabled'}>선전포고</button><small class="why">${wc.ok ? (wc.join.length ? wc.join.map(fN).join('·') + '도 적이 된다' : '') : esc(wc.why)}</small></div>`;
      }
      h += '</div>';
    }
    h += armiesHere(S, id);
    // 勢力のようす
    if (known || S.unlock.gift) {
      const wars = Sim.enemiesOf(S, f), allies = Sim.alliesOf(S, f), vs = Sim.vassalsOf(S, f);
      h += `<div class="sec"><div class="sh">${FACTIONS[f].name}</div><div class="tx">${FACTIONS[f].desc || ''}</div>
        <div class="kv">도시 ${Sim.citiesOf(S, f).map(cc => cityKnown(S, cc) ? cN(cc) : '?').join('·')}</div>
        ${wars.length ? `<div class="kv warc">전쟁 중: ${wars.map(x => dot(x) + fN(x)).join('·')}</div>` : ''}
        ${allies.length ? `<div class="kv">동맹: ${allies.map(x => dot(x) + (x === 'player' ? '당신' : fN(x))).join('·')}</div>` : ''}
        ${vs.length ? `<div class="kv">신하로 두고 있는: ${vs.map(x => dot(x) + fN(x)).join('·')}</div>` : ''}
        ${F.ai && F.ai.intent && F.ai.intent.city ? `<div class="kv warc">${ico('alarm', 14)}${cN(F.ai.intent.city)}을(를) 노리고 있다</div>` : ''}</div>`;
    }
    return h;
  }
  function armyPanel(S, id) {
    const a = S.armies.find(x => x.id === id);
    if (!a) return null;
    const mine = a.owner === 'player';
    const st = a.mode === 'siege' ? cN(a.at) + '을(를) 포위 중' : a.mode === 'station' ? cN(a.at) + '에 주둔' : a.mode === 'march' ? cN(a.target) + ' 방면' + (a.retreat ? '후퇴 중' : '행군 중') : cN(a.at || a.home) + '에서 대기';
    let h = `<div class="ph" style="--fc:${FACTIONS[a.owner].color}"><svg class="parch" viewBox="-30 -46 60 56">${Art.army(FACTIONS[a.owner].color, Math.round(a.troops))}</svg>
      <div class="pn"><div class="pt">${fN(a.owner)}의 군세</div><div class="ps">${Math.round(a.troops)}대·${st}</div><div class="pf">${dot(a.owner)}${FACTIONS[a.owner].name}</div></div><button class="x" data-a="closePanel">×</button></div>`;
    if (a.mode === 'siege') {
      const fc = Sim.siegeForecast(S, a.owner, a.troops, a.q, a.at);
      h += `<div class="sec"><div class="sh">포위 상황</div><div class="tx">${cN(a.at)}의 방어: 병사 ${Math.round(S.c[a.at].gar)}대·성벽 ${S.c[a.at].walls}. 전망: ${fc.win ? '<b class="ok">빼앗을 수 있을 듯</b>(약 ' + fc.days + '일 남음)' : '<b class="ng">어렵다</b>(방어가 견고하다. 병사를 늘리거나 물러나거나)'}</div></div>`;
    }
    if (mine) h += `<div class="sec"><div class="row"><button data-a="armyRedirect" data-x="${a.id}">행선지 바꾸기</button><button data-a="armyHome" data-x="${a.id}">물러나 돌아간다</button></div></div>`;
    return h;
  }
  function renderPanel(force) {
    const S = S_();
    const el = $('#panel');
    if (!S || (!U.cityId && !U.armyId)) { if (!el.classList.contains('hidden')) el.classList.add('hidden'); U.last.panel = ''; return; }
    const ae = document.activeElement;
    if (!force && ae && ae.id === 'mN') return;
    if (!force && U.hoverPanel && !el.classList.contains('hidden') && performance.now() - (U.movePanel || 0) < 1500) { U.panelStale = true; return; }
    U.panelStale = false;
    let h;
    if (U.armyId) { h = armyPanel(S, U.armyId); if (!h) { U.armyId = null; renderPanel(); return; } }
    else h = cityHead(S, U.cityId) + (S.c[U.cityId].owner === 'player' ? ownCity(S, U.cityId) : otherCity(S, U.cityId));
    if (h !== U.last.panel || force) {
      const sc = el.scrollTop;
      el.innerHTML = h; U.last.panel = h; el.scrollTop = sc;
    }
    el.classList.remove('hidden');
  }
  function openCity(id) {
    // 左の札に隠れる町は·見える所まで地図を動かす
    const C = CITIES[id];
    const [sx, sy] = Map.worldToScreen(C.x, C.y);
    if (sx < 410 || sx > Map.M.W - Map.M.pad.r - 30 || sy < 90 || sy > Map.M.H - 40) {
      const v = Map.M.view;
      if (!U.panBack) U.panBack = { cx: v.cx, cy: v.cy, z: v.z };
      U.game.focus(id);
    }
    U.cityId = id; U.armyId = null;
    View.setSelected(id);
    renderPanel(true);
    $('#panel').scrollTop = 0;
    coachEvent('openCity', id);
  }
  function openArmy(id) { U.armyId = id; U.cityId = null; View.setSelected(null); renderPanel(true); }
  function closePanel() {
    U.cityId = null; U.armyId = null; View.setSelected(null); renderPanel();
    // 札のために動かした地図をもとへ(そのあと自分で動かしていなければ)
    const b = U.panBack; U.panBack = null;
    if (b && !U.tgt) { const v = Map.M.view; U.game.focusAnim = { x0: v.cx, y0: v.cy, x1: b.cx, y1: b.cy, z0: v.z, z1: b.z, t0: performance.now(), dur: 400 }; }
  }

  // ---------------------------------------------------------------- 교역の取り決め
  function defaultTrade(S, to) {
    const f = S.c[to].owner;
    const nd = Sim.needs(S, f);
    let sell = null, bs = 0;
    GOOD_IDS.forEach(g => { const n = Sim.avail(S, 'player', g); if (n < 3) return; const v = Sim.priceMult(S, f, g, nd) * Math.min(n, 20); if (v > bs) { bs = v; sell = g; } });
    let buy = null, bb = 0;
    const pref = { timber: 1.4, iron: 1.3, arms: 1.2, cloth: 1.1, crystal: 1.2, wool: 0.8, grain: 0.5 };
    GOOD_IDS.forEach(g => { if (g === sell) return; const n = Sim.avail(S, f, g, nd); if (n < 5) return; const v = Math.min(n, 25) * (pref[g] || 1) / Sim.priceMult(S, f, g, nd); if (v > bb) { bb = v; buy = g; } });
    return { sell, buy };
  }
  function openTrade(to, routeId) {
    const S = S_();
    let st;
    if (routeId) {
      const r = S.routes.find(x => x.id === +routeId);
      if (!r) return;
      st = { to: r.to, home: r.home, sell: r.sell, buy: r.buy, routeId: r.id };
    } else {
      const d = defaultTrade(S, to);
      st = { to, home: Sim.bestHome(S, 'player', to), sell: d.sell, buy: d.buy, routeId: null };
    }
    U.trade = st;
    showModal('trade');
    coachEvent('tradeOpen', to);
  }
  function tradeHTML() {
    const S = S_(), t = U.trade;
    const f = S.c[t.to].owner;
    const nd = Sim.needs(S, f);
    const mod = Sim.relMod(S, 'player', f);
    const pv = Sim.routePreview(S, 'player', t.home, t.to, t.sell, t.buy);
    const homes = Sim.citiesOf(S, 'player').filter(h => Sim.findPath(S, h, t.to, 'player', 'caravan'));
    let sellOpts = '', buyOpts = '';
    const tpath = Sim.findPath(S, t.home, t.to, 'player', 'caravan');
    const load = Sim.cargoCap(S, 'player', t.home, tpath);
    GOOD_IDS.forEach(g => {
      // 並び예つも同じ(選べない品は薄く出す)
      const have = Sim.avail(S, 'player', g);
      const w = Sim.want(S, f, g, nd);
      const sn = Math.max(1, Math.min(load, Math.floor(have)));
      const sOk = have >= 1 || t.sell === g;
      sellOpts += `<button class="gopt${t.sell === g ? ' on' : ''}${sOk ? '' : ' off'}" data-a="tSell" data-x="${g}" ${sOk ? '' : 'disabled'}>${ico(g, 22)}<b>${gN(g)}</b><small>${fl(have)} 있음</small><small>${sOk ? '1개 ' + (Sim.priceFor(S, f, g, sn, nd) * mod.sell).toFixed(1) : '—'}</small>${stars(w)}</button>`;
      const av = Sim.avail(S, f, g, nd);
      const bOk = av >= 3 || t.buy === g;
      buyOpts += `<button class="gopt${t.buy === g ? ' on' : ''}${bOk ? '' : ' off'}" data-a="tBuy" data-x="${g}" ${bOk ? '' : 'disabled'}>${ico(g, 22)}<b>${gN(g)}</b><small>${av} 있음</small><small>${bOk ? '1개 ' + (Sim.priceFor(S, f, g, -Math.min(load, av), nd) * mod.buy).toFixed(1) : '—'}</small></button>`;
    });
    sellOpts += `<button class="gopt none${!t.sell ? ' on' : ''}" data-a="tSell" data-x="">아무것도<br>팔지 않음</button>`;
    buyOpts += `<button class="gopt none${!t.buy ? ' on' : ''}" data-a="tBuy" data-x="">아무것도<br>사지 않음</button>`;
    let pvh = '';
    if (pv.ok) {
      const net = pv.sellGold - pv.buyGold;
      const per = 30 / Math.max(1, pv.days);
      pvh = `<div class="pv"><div>왕복 약 <b>${pv.days}일</b>(1개월에 ${per.toFixed(1)}회)·적재 ${pv.cap}</div>
        ${t.sell ? `<div>판매: ${ico(t.sell, 16)}${gN(t.sell)} ${pv.sellN} × ${pv.sellUnit} = <b class="ok">금 +${pv.sellGold}</b>${pv.sellN < 1 ? '<em>(팔 수 있는 분량이 없다)</em>' : ''}</div>` : ''}
        ${t.buy ? `<div>구매: ${ico(t.buy, 16)}${gN(t.buy)} ${pv.buyN} × ${pv.buyUnit} = <b class="ng">금 −${pv.buyGold}</b>(가져온다)</div>` : ''}
        <div class="net">왕복 1회 차감: <b class="${net >= 0 ? 'ok' : 'ng'}">금 ${net >= 0 ? '+' : ''}${net}</b>${t.buy ? `＋${gN(t.buy)}${pv.buyN}` : ''}</div>
        <small>품목 카드의 값은 상단 한 짐을 모아 팔고 살 때의 1개당(많이 팔수록 내려가고, 살수록 올라간다). 원하는 품목(★)일수록 비싸게 팔리고 우호도 빨리 자란다. 밀은 생활 2개월분, 공방의 재료(양모·철)는 1개월분을 남기고 나른다. ${t.routeId ? '<br>행선지를 바꾸려면 이 노선을 닫은 뒤 다른 읍의 카드에서 연다.' : ''}</small></div>`;
    } else pvh = `<div class="pv ng">${pv.why}</div>`;
    return `<div class="mh">${ico('caravan', 24)}<b>${t.routeId ? '교역로 바꾸기' : '교역로 열기'}</b>：${cN(t.home)} → ${dot(f)}${cN(t.to)}<button class="x" data-a="modalClose">×</button></div>
      ${homes.length > 1 && !t.routeId ? `<div class="row"><span>내보내는 읍</span>${homes.map(h => `<button class="${h === t.home ? 'on' : ''}" data-a="tHome" data-x="${h}">${cN(h)}</button>`).join('')}</div>` : ''}
      <div class="tcols"><div><div class="sh">${ico('gold', 16)}실어다 팔기(당신의 품목)</div><div class="gopts">${sellOpts}</div></div>
      <div><div class="sh">${ico('caravan', 16)}사서 가져오기(${cN(t.to)}의 품목)</div><div class="gopts">${buyOpts}</div></div></div>
      ${pvh}
      <div class="mb">${t.routeId ? `<button data-a="routeClose" data-x="${t.routeId}">노선 닫기</button>` : ''}<button data-a="modalClose">그만두기</button><button class="go big" data-a="tradeDo" ${pv.ok && (t.sell || t.buy) ? '' : 'disabled'}>${t.routeId ? '이대로 바꾼다' : '이 교역로를 연다'}</button></div>`;
  }

  // ---------------------------------------------------------------- 출진の行き先
  function targetsFor(S, from) {
    const out = [];
    CITY_IDS.forEach(c => {
      if (c === from) return;
      const o = S.c[c].owner;
      let kind = null;
      if (Sim.isWar(S, 'player', o)) kind = 'attack';
      else if (o === 'player' || Sim.friendly(S, 'player', o)) kind = 'help';
      if (!kind) return;
      const p = Sim.findPath(S, from, c, 'player', 'army');
      if (!p) return;
      out.push({ c, kind, days: Math.round(Sim.pathDays(p, 'army')) });
    });
    return out;
  }
  function startTarget(o) {
    const S = S_();
    const from = o.from;
    const list = targetsFor(S, from);
    if (!list.length) { toast({ icon: 'alarm', text: '갈 곳이 없다. 전쟁 중인 상대나 아군의 읍으로만 병사를 낼 수 있다.', cls: 'warn' }); return; }
    U.tgt = Object.assign({ list }, o);
    View.showTargets(list);
    $('#tbanner').innerHTML = `${ico('troops', 18)}<b>${o.n}대</b>의 행선지 고르기: <span class="ra">빨강=공격</span>·<span class="bl">파랑=방어에 들어감</span><button data-a="tgtCancel">그만두기(Esc)</button>`;
    $('#tbanner').classList.remove('hidden');
    closePanel();
  }
  function endTarget() { U.tgt = null; View.showTargets(null); $('#tbanner').classList.add('hidden'); hideTip(); }
  function pickTarget(cid) {
    const S = S_();
    const t = U.tgt;
    if (!t) return false;
    const x = t.list.find(z => z.c === cid);
    if (!x) return false;
    let r;
    if (t.army) r = Sim.redirectArmy(S, t.army, cid);
    else r = Sim.playerMarch(S, t.from, t.n, cid);
    if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' });
    else toast({ icon: 'troops', text: (x.kind === 'attack' ? cN(cid) + '(으)로 진격한다' : cN(cid) + '(으)로 향한다') + '(약 ' + x.days + '일 남음)' });
    endTarget();
    return true;
  }
  function targetTip(cid) {
    const S = S_(), t = U.tgt;
    const x = t && t.list.find(z => z.c === cid);
    if (!x) return null;
    if (x.kind === 'help') return `<b>${cN(cid)}</b>(으)로 향해 방어에 들어간다(약 ${x.days}일)`;
    let n = t.n, q = RF4.Sim.quality(S, 'player', t.from);
    if (t.army) { const a = S.armies.find(z => z.id === t.army); if (a) { n = a.troops; q = a.q; } }
    const fc = Sim.siegeForecast(S, 'player', n, q, cid);
    return `<b>${cN(cid)}</b>을(를) 공격한다(약 ${x.days}일)<br>방어: 병사 ${Math.round(S.c[cid].gar)}·성벽 ${S.c[cid].walls}<br>전망: ${fc.win ? '<b class="ok">빼앗을 수 있을 듯</b>·약 ' + fc.days + '일·남는 것 약 ' + Math.round(fc.attackerLeft) + '대' : '<b class="ng">이대로는 어렵다</b>'}`;
  }

  // ---------------------------------------------------------------- 小窓(modal)
  function showModal(kind, data) {
    U.modal = { kind, data };
    renderModal();
  }
  function renderModal() {
    const el = $('#modal');
    if (!U.modal) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const k = U.modal.kind, d = U.modal.data;
    let h = '';
    if (k === 'trade') h = tradeHTML();
    else if (k === 'help') h = helpHTML();
    else if (k === 'menu') h = menuHTML();
    else if (k === 'confirm') h = `<div class="mh"><b>${d.title}</b><button class="x" data-a="modalClose">×</button></div><div class="mtx">${d.body}</div><div class="mb"><button data-a="modalClose">그만두기</button><button class="${d.cls || 'go'} big" data-a="${d.act}" data-x="${d.x || ''}">${d.yes}</button></div>`;
    else if (k === 'source') h = sourceHTML(d);
    el.innerHTML = `<div class="mbox ${k}">${h}</div>`;
    el.classList.remove('hidden');
  }
  function closeModal() { U.modal = null; U.trade = null; renderModal(); }
  function sourceHTML(cid) {
    const S = S_();
    const kind = Sim.isWar(S, 'player', S.c[cid].owner) ? 'attack' : 'help';
    const srcs = Sim.citiesOf(S, 'player').filter(h => S.c[h].gar >= 1 && Sim.findPath(S, h, cid, 'player', 'army'));
    let rows = srcs.map(h => {
      const max = Math.floor(S.c[h].gar);
      const v = Math.min(max, U.marchN[h] || Math.max(1, max - (h === 'rievel' ? 3 : 1)));
      const days = Math.round(Sim.pathDays(Sim.findPath(S, h, cid, 'player', 'army'), 'army'));
      let fc = '';
      if (kind === 'attack') { const f = Sim.siegeForecast(S, 'player', v, Sim.quality(S, 'player', h), cid); fc = f.win ? `<b class="ok">빼앗을 수 있을 듯</b>(약 ${f.days}일)` : '<b class="ng">어렵다</b>'; }
      return `<div class="srow"><b>${cN(h)}</b><small>병사 ${Math.round(S.c[h].gar)}·${days}일</small><input type="range" min="1" max="${max}" value="${v}" data-src="${h}"><b class="sv">${v}대</b><span class="fc">${fc}</span><button class="${kind === 'attack' ? 'warb' : 'go'}" data-a="srcGo" data-x="${h}|${cid}">출진</button></div>`;
    }).join('');
    if (!rows) rows = '<div class="mtx">병사를 낼 수 있는 읍이 없다(병사가 없거나 길이 통하지 않는다).</div>';
    return `<div class="mh">${ico('troops', 22)}<b>${kind === 'attack' ? cN(cid) + '을(를) 공격' : cN(cid) + '에 원군'}</b><button class="x" data-a="modalClose">×</button></div>
      <div class="mtx">${kind === 'attack' ? `방어: 병사 ${Math.round(S.c[cid].gar)}대·성벽 ${S.c[cid].walls}${CITIES[cid].land === 'mountain' ? '·산의 보루(방어가 견고)' : ''}. 성벽은 방어를 1.5~2.5배로 한다. 방어보다 충분히 많은 병사로 포위하자.` : '아군 읍의 방어에 들어간다.'}</div>${rows}`;
  }
  function helpHTML() {
    return `<div class="mh">${ico('scroll', 22)}<b>플레이 방법</b><button class="x" data-a="modalClose">×</button></div><div class="help">
      <h3>목표</h3><p>항구 마을 리벨의 영주로서 취완 연안 제후들의 <b>맹주</b>이 된다.<b>세력권</b>(자신의 도시+신하가 된 나라의 도시+동맹국의 도시)가 <b>${CROWN_NEED}</b>에 이르면 리벨에서 <b>제후 회의</b>를 열 수 있다. 회의 날까지 리벨을 지켜내면 승리.<br>리벨이 함락되거나 북동쪽의 <b>변경백</b>의 지배가 ${MARCH_CROWN} 도시에 이르면 패배.</p>
      <h3>교역</h3><p>읍을 눌러 「교역로 열기」. 상단은 당신의 품목을 실어다 팔고 상대의 품목을 사서 돌아온다. 카드의 <b>빨간 동그라미</b>는 그 읍이 아주 원하는 품목으로 비싸게 팔린다. 전쟁이나 흉작으로 값이 크게 움직인다. 상단의 수는 읍의 크기와 시장으로 정해진다.</p>
      <h3>읍 키우기</h3><p>목재와 금으로 읍을 키우면 상단·세금·건물 구획이 늘어난다. 성시에는 철, 대도시에는 직물, 왕도에는 성정이 필요하다.</p>
      <h3>외교</h3><p>교역과 선물로 우호가 자란다. 우호가 높으면 값이 좋아지고 동맹을 맺을 수 있다. 작은 읍은 우호와 병력이 있으면 신하로 삼을 수 있다. 사절의 부탁을 들어주면 우호가 오른다.</p>
      <h3>전쟁</h3><p>병사는 금과 무구로 모은다. 선전포고하고 상대의 도시를 병사로 포위하면 방어를 깎아낼 때 빼앗을 수 있다. 성벽과 산의 보루는 방어를 견고하게 한다. 전쟁이 나면 교역로가 닫히고 통할 수 없는 길도 생긴다.</p>
      <h3>조작</h3><p>읍·군세 누르기: 자세히 보기/지도 드래그: 움직이기/휠: 확대·축소<br>Space: 멈춤·재생  1·2·3: 속도  M: 소리 끄기  H: 플레이 방법  Esc: 닫기<br>진행은 1개월마다 자동으로 저장된다.</p></div>`;
  }
  function menuHTML() {
    const A = Audio.A;
    return `<div class="mh">${ico('scroll', 22)}<b>메뉴</b><button class="x" data-a="modalClose">×</button></div>
      <div class="menu"><div class="row"><span>음량</span><input type="range" id="vol" min="0" max="100" value="${Math.round(A.vol * 100)}"><button data-a="snd">${A.mute ? '소리 켜기' : '소리 끄기'}</button><button data-a="music">${A.music ? '음악 멈추기' : '음악 틀기'}</button></div>
      <div class="row"><button data-a="help">플레이 방법</button><button data-a="saveTitle">저장하고 타이틀로</button></div>
      <div class="tx">진행은 1개월마다 자동으로 저장되어 있다.</div></div>`;
  }

  // ---------------------------------------------------------------- 出来事の札(挿絵つき)
  function pushCard(c) {
    if (U.card) { if (U.cards.length < 6) U.cards.push(c); return; }
    U.card = c;
    renderCard();
  }
  function renderCard() {
    const el = $('#card');
    const c = U.card;
    if (!c) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    el.innerHTML = `<div class="cbox ${c.cls || ''}">${c.vig || ''}<div class="ct">${c.title}</div><div class="cb">${c.body}</div>
      <div class="mb">${(c.btns || [{ label: '알겠다', act: 'cardOk' }]).map((b, i) => `<button class="${i === (c.btns ? c.btns.length - 1 : 0) ? 'go big' : ''}" data-a="${b.act}" data-x="${b.x == null ? '' : b.x}">${b.label}</button>`).join('')}</div></div>`;
    el.classList.remove('hidden');
  }
  function nextCard() {
    U.card = U.cards.shift() || null;
    renderCard();
  }
  // ---------------------------------------------------------------- お知らせ
  function toast(o) {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast ' + (o.cls || '');
    t.innerHTML = (o.icon ? ico(o.icon, 20) : '') + `<span>${o.text}</span>`;
    if (o.city) { t.dataset.a = 'newsGo'; t.dataset.x = o.city; }
    box.prepend(t);
    while (box.children.length > 4) box.lastChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500); }, o.dur || 4500);
  }

  // ---------------------------------------------------------------- 出来事 → 画面
  const WORLD = {
    harvest: c => cN(c) + '에 흉작. 밀 값이 오른다', bumper: c => cN(c) + '에 풍작. 밀이 싸다',
    mine: c => cN(c) + '에서 낙반. 철 값이 오른다', sheep: c => cN(c) + '에서 양의 병. 양모 값이 오른다',
    festival: c => cN(c) + '에서 대축제. 직물이 비싸게 팔린다', forge: c => cN(c) + '이 무구를 사들이고 있다. 무구가 비싸게 팔린다'
  };
  const UNLOCK = {
    build: { title: '건물을 지을 수 있게 되었다', body: '자신의 도시를 누르면 「건물」을 고를 수 있다.<b>시장</b>은(는) 상단을 1개 늘리고,<b>밀밭</b>은(는) 밀을 늘린다. 구획 수는 읍의 크기로 정해진다.' },
    gift: { title: '사절을 보낼 수 있게 되었다', body: '다른 나라의 읍을 누르면 「외교」를 고를 수 있다.<b>선물</b>로 우호가 오른다. 우호가 높으면 교역 값이 좋아지고 이윽고 동맹을 맺을 수 있다.' },
    war: { title: '병사를 일으킬 수 있게 되었다', body: '도시를 누르면 「병사」를 고를 수 있다. 병사는 <b>금과 무구</b>로 모아 도시의 방어가 된다. 선전포고한 상대의 도시를 병사로 포위하면 빼앗을 수 있다.<br>무구는 대장간에서 철로 만들거나 드워프에게서 살 수 있다.' },
    ally: { title: '동맹과 신하 제안을 할 수 있게 되었다', body: `드디어 맹주로의 길.<b>세력권</b>=자신의 도시+신하가 된 나라의 도시+동맹국의 도시. 이것이 <b>${CROWN_NEED}</b>에 이르면 제후 회의를 열 수 있다.<br>교역으로 우호를 키워 동맹하기·작은 읍을 신하로 삼기·공격해 빼앗기. 어느 길이든 좋다.` }
  };
  function onEvent(S, e) {
    const seen = S.seen;
    const once = k => { if (seen[k]) return false; seen[k] = true; return true; };
    const isP = f => f === 'player';
    switch (e.t) {
      case 'route':
        if (isP(e.owner)) { toast({ icon: 'caravan', text: `교역로를 열었다: ${cN(e.home)}~${cN(e.to)}`, city: e.to }); coachEvent('route', e.to); }
        break;
      case 'sale':
        if (isP(e.owner)) {
          if (e.wantLv >= 3 && e.earned >= 80) toast({ icon: 'gold', text: `<b>큰 거래!</b> ${cN(e.city)}에서 ${gN(e.sold)}이 비싸게 팔렸다(금 +${e.earned})`, cls: 'good', city: e.city });
          coachEvent('sale', e.city);
        }
        break;
      case 'deliver': if (isP(e.owner)) coachEvent('deliver', e.city); break;
      case 'routecut':
        toast({ icon: 'alarm', text: `${cN(e.home)}~${cN(e.to)}의 교역로가 닫혔다(${e.why})`, cls: 'warn', city: e.to });
        if (once('cardRoutecut')) pushCard({ vig: Art.VIG.routecut(), title: '교역로가 끊어졌다', body: isP(e.owner) ? `${cN(e.home)}~${cN(e.to)}의 교역로가 닫혔다(${e.why}).<br>전쟁은 장사를 멈춘다. 빈 상단으로 다른 상대를 찾거나 전황을 지켜보자.` : `${fN(e.owner)}의 상단이 ${cN(e.to)}에 오지 않게 되었다(${e.why}).<br>전쟁은 장사를 멈춘다. 그 품목은 다른 읍에서 구하자.` });
        break;
      case 'war': {
        const mine = isP(e.a) || isP(e.b);
        if (mine) {
          const foe = isP(e.a) ? e.b : e.a;
          pushCard({ vig: Art.VIG.war(FACTIONS[e.a].color, FACTIONS[e.b].color), cls: 'warc', title: isP(e.a) ? `${FACTIONS[foe].name}에 선전포고했다` : `${FACTIONS[e.a].name}이(가) 공격해 왔다!`, body: isP(e.a) ? '상대와의 교역로는 닫혔다. 도시를 병사로 포위하고 방어를 깎아내면 빼앗을 수 있다.' : `${e.why ? '(' + e.why + ')' : ''}리벨이 함락되면 모든 것을 잃는다. 병사를 모으고 성벽을 두껍게 하고 동맹국에 도움을 청하자.` });
        } else if (once('cardWar1')) {
          pushCard({ vig: Art.VIG.war(FACTIONS[e.a].color, FACTIONS[e.b].color), title: '연안에 전쟁이 일어났다', body: `${FACTIONS[e.a].name}이(가) ${FACTIONS[e.b].name}에 선전포고했다.<br>전쟁은 값을 움직인다. 싸우는 나라는 <b>무구와 밀</b>을 비싸게 사고, 길이 막히면 물품이 닿지 않게 된다. 장사 기회이기도 하고 위험이기도 하다.` });
        } else toast({ icon: 'swords', text: `${fN(e.a)}이(가) ${fN(e.b)}에 선전포고했다`, cls: 'warn', city: Sim.capitalOf(S, e.b) });
        break;
      }
      case 'peace':
        if (isP(e.a) || isP(e.b)) pushCard({ vig: Art.VIG.peace(FACTIONS[e.a].color, FACTIONS[e.b].color), title: '화의했다', body: `${fN(isP(e.a) ? e.b : e.a)}와(과)의 전쟁이 끝났다. 당분간 서로 공격하지 않기로 한 약속. 교역을 다시 할 수 있다.` });
        else toast({ icon: 'scroll', text: `${fN(e.a)}와(과) ${fN(e.b)}이(가) 화의했다` });
        break;
      case 'ally':
        if (isP(e.a) || isP(e.b)) { const o = isP(e.a) ? e.b : e.a; pushCard({ vig: Art.VIG.ally(FACTIONS.player.color, FACTIONS[o].color), title: `${FACTIONS[o].name}와(과) 동맹을 맺었다`, body: `세력권이 ${Sim.sphere(S, 'player').length}이(가) 되었다. 동맹국은 공격받으면 서로 돕는다. 동맹국이 공격받으면 당신에게도 참전 요구가 온다.` }); }
        else toast({ icon: 'shield', text: `${fN(e.a)}와(과) ${fN(e.b)}이(가) 동맹을 맺었다` });
        break;
      case 'vassal':
        if (isP(e.lord)) pushCard({ vig: Art.VIG.vassal(FACTIONS.player.color, FACTIONS[e.v].color), title: `${FACTIONS[e.v].name}이(가) 신하가 되었다`, body: `세력권이 ${Sim.sphere(S, 'player').length}이(가) 되었다. 신하가 된 나라는 매달 세금의 일부를 바치고 당신의 전쟁에도 가담한다.` });
        else toast({ icon: 'crown', text: `${fN(e.v)}이(가) ${fN(e.lord)}에게 신하가 되었다`, cls: e.lord === 'march' ? 'warn' : '' });
        break;
      case 'capture':
        if (isP(e.by)) {
          const lg = Object.keys(e.lootGoods || {}).map(g => gN(g) + e.lootGoods[g]).join('·');
          pushCard({ vig: Art.VIG.capture(FACTIONS.player.color, CITIES[e.city].style, S.c[e.city].L), title: `${cN(e.city)}을(를) 빼앗았다!`, body: `전리품: 금 ${e.loot}${lg ? '·' + lg : ''}.<br>빼앗은 지 얼마 안 된 읍은 당분간 불온하고 세금과 생산이 떨어진다. 방어 병사를 두자.` });
        } else if (isP(e.from)) {
          pushCard({ vig: Art.VIG.capture(FACTIONS[e.by].color, CITIES[e.city].style, S.c[e.city].L), cls: 'warc', title: `${cN(e.city)}이(가) 함락되었다`, body: `${FACTIONS[e.by].name}에게 빼앗겼다.` });
        } else if (once('cardCap1')) {
          pushCard({ vig: Art.VIG.capture(FACTIONS[e.by].color, CITIES[e.city].style, S.c[e.city].L), title: `${cN(e.city)}이(가) 함락되었다`, body: `${FACTIONS[e.by].name}이(가) ${FACTIONS[e.from].name}의 ${cN(e.city)}을(를) 빼앗았다. 지도의 색이 바뀐다.<br>${e.by === 'march' ? '변경백의 지배가 퍼지고 있다(위쪽 띠의 빨간 표시). 7에 이르면 변경백이 왕을 칭한다.' : ''}` });
        } else if (cityKnown(S, e.city)) toast({ icon: 'swords', text: `${cN(e.city)}이(가) ${fN(e.by)}에게 함락되었다`, cls: 'warn', city: e.city });
        break;
      case 'intent':
        if (isP(e.target)) {
          pushCard({ vig: Art.VIG.intent(FACTIONS[e.f].color), cls: 'warc', title: `${FACTIONS[e.f].name}이(가) ${cN(e.city)}을(를) 노리고 있다`, body: '지도의 빨간 화살표가 노리는 곳. 곧 공격해 올지도 모른다.<br>병사 모으기·성벽 두껍게 하기·동맹국 만들기. 방어가 견고하다고 보면 상대가 병사를 물릴 수도 있다.' });
        } else {
          const partner = Sim.routesOf(S, 'player').some(r => S.c[r.to].owner === e.target);
          toast({ icon: 'alarm', text: `${fN(e.f)}이(가) ${fN(e.target)}(${cN(e.city)})을(를) 노리고 있다${partner ? '― 거래처다' : ''}`, cls: 'warn', city: e.city });
        }
        break;
      case 'world':
        toast({ icon: e.g, text: (WORLD[e.k] ? WORLD[e.k](e.city) : ''), city: e.city, dur: 6000 });
        break;
      case 'grow': if (cityKnown(S, e.city)) toast({ icon: 'crown', text: `${cN(e.city)}: 「${LEVELS[e.L].name}」로 성장했다`, city: e.city }); break;
      case 'upgrade':
        pushCard({ vig: Art.VIG.upgrade(FACTIONS.player.color, CITIES[e.city].style, e.L), cls: 'goodc', title: `${cN(e.city)}이(가) 「${LEVELS[e.L].name}」(으)로 성장했다!`, body: `${UPGRADE_GAIN[e.L - 1]}.` + (e.L === 2 ? '<br>빈 상단으로 교역로를 하나 더 열자.' : e.L === 3 ? '<br>성시의 사람들은 매달 <b>직물</b>을(를) 쓴다(충족되면 세금이 3할 늘어난다).' : '') });
        break;
      case 'unlock':
        if (UNLOCK[e.k]) pushCard({ vig: e.k === 'war' ? Art.VIG.war(FACTIONS.player.color, '#8a7f6b') : e.k === 'ally' ? Art.VIG.council(FACTIONS.player.color) : e.k === 'gift' ? Art.VIG.ally(FACTIONS.player.color, '#a3873c') : Art.VIG.upgrade(FACTIONS.player.color, 'human', S.c.rievel.L), cls: 'goodc', title: UNLOCK[e.k].title, body: UNLOCK[e.k].body });
        break;
      case 'req': {
        const q = S.reqs.find(x => x.id === e.id);
        if (!q) break;
        if (q.kind === 'callToArms' || q.kind === 'ultimatum' || q.kind === 'surrender' || q.kind === 'vassalOffer' || (q.kind === 'ally' && once('cardAllyReq'))) {
          const r = REQ[q.kind](q);
          pushCard({ vig: q.kind === 'ultimatum' ? Art.VIG.intent(FACTIONS[q.from].color) : q.kind === 'callToArms' ? Art.VIG.war(FACTIONS[q.from].color, FACTIONS[q.enemy].color) : Art.VIG.ally(FACTIONS.player.color, FACTIONS[q.from].color), cls: r.bad ? 'warc' : '', title: `${FACTIONS[q.from].name}의 사절`, body: r.t + (r.gain ? `<div class="rg">${r.gain}</div>` : ''), btns: [{ label: '나중에 정하기', act: 'cardOk' }, { label: r.no, act: 'cardNo', x: q.id }, { label: r.yes, act: 'cardYes', x: q.id }] });
        } else toast({ icon: 'scroll', text: `${fN(q.from)}의 사절이 왔다(오른쪽의 「사절」)` });
        break;
      }
      case 'taskdone': case 'aiddone': toast({ icon: 'heart', text: `${fN(e.from)}에게 감사받았다(우호 +${e.rel}${e.gold ? '·금 +' + e.gold : ''})`, cls: 'good', city: e.city }); break;
      case 'gift': toast({ icon: 'heart', text: `${fN(e.f)}에게 선물을 전했다(우호 +${e.v})` }); break;
      case 'hunger':
        toast({ icon: 'alarm', text: '밀이 부족하다. 병사가 도망치기 시작했다', cls: 'warn', city: 'rievel' });
        if (once('cardHunger')) pushCard({ vig: Art.VIG.hunger(), title: '밀이 부족하다', body: '병사도 읍 사람도 밀을 먹는다. 밀이 바닥나면 병사가 도망치고 세금이 준다.<br>밀을 너무 팔지 않기·밀밭 짓기·밀 사기로 재건하자.' });
        break;
      case 'siege':
        if (S.c[e.city].owner === 'player') toast({ icon: 'alarm', text: `${cN(e.city)}이(가) ${fN(e.f)}에게 포위되었다!`, cls: 'warn', city: e.city });
        else if (isP(e.f)) toast({ icon: 'swords', text: `${cN(e.city)}을(를) 포위했다. 방어를 깎아내면 빼앗을 수 있다`, city: e.city });
        break;
      case 'wiped': if (isP(e.f)) toast({ icon: 'alarm', text: `${cN(e.city)} 앞에서 군세가 전멸했다`, cls: 'warn', city: e.city }); break;
      case 'retreat': if (isP(e.f)) toast({ icon: 'alarm', text: `${cN(e.city)}의 포위를 포기하고 군세가 물러났다`, cls: 'warn', city: e.city }); break;
      case 'arrive': if (isP(e.f) && e.help) toast({ icon: 'shield', text: `원군이 ${cN(e.city)}에 도착했다`, city: e.city }); break;
      case 'councilReady':
        pushCard({ vig: Art.VIG.council(FACTIONS.player.color), cls: 'goodc', title: '제후 회의를 열 수 있게 되었다', body: `세력권이 ${CROWN_NEED}에 이르렀다. 리벨 카드에서 <b>제후 회의 열기</b>을(를) 누르면 ${Sim.councilCheck(S).months || D.COUNCIL_MONTHS}개월 후에 회의가 열리고 당신이 맹주로 뽑힌다.<br>${S.f.march.alive && S.f.march.overlord !== 'player' ? '변경백은 대관을 막으려 병사를 모아 회의 전에 본대를 리벨로 보낸다. 방어를 굳힌 뒤 열자.' : ''}`, btns: [{ label: '나중에', act: 'cardOk' }, { label: '리벨 보기', act: 'cardCity', x: 'rievel' }] });
        break;
      case 'council':
        pushCard({ vig: Art.VIG.council(FACTIONS.player.color), cls: 'goodc', title: '제후 회의 날짜가 정해졌다', body: `${Math.ceil((e.due - S.day) / MONTH)}개월 후 리벨에서 제후 회의가 열린다. 그날까지 세력권을 ${CROWN_NEED} 이상 유지하고 리벨을 지켜내라.` });
        break;
      case 'shield':
        if (once('cardShield')) pushCard({ vig: Art.VIG.intent(FACTIONS.march.color), cls: 'warc', title: `${cN(e.city)}이(가) 변경백을 막아내고 있다`, body: `변경백의 군세가 리벨로 가는 길에 있는 ${cN(e.city)}을(를) 포위했다. 여기가 함락되면 그 병사도 리벨로 향한다.<br>${cN(e.city)} 카드에서 <b>원군 보내기</b>를 누르거나, 리벨의 방어를 굳히자.`, btns: [{ label: '나중에', act: 'cardOk' }, { label: cN(e.city) + '보기', act: 'cardCity', x: e.city }] });
        break;
      case 'strike':
        pushCard({ vig: Art.VIG.war(FACTIONS.march.color, FACTIONS.player.color), cls: 'warc', title: '변경백의 본대가 리벨로 향하고 있다', body: `변경백이 병사 <b>${e.n}</b>의 본대를 보냈다${e.hire ? `(리벨의 방어를 보고 용병 ${e.hire}를 더 고용했다)` : ''}. 길을 막는 읍 옆을 빠져 약 <b>${e.days}일</b>만에 리벨에 도착한다. 본대는 물러나지 않고 끝까지 공격한다.<br>지금 리벨의 병사 ${Math.round(S.c.rievel.gar)}·성벽 ${S.c.rievel.walls}. 병사를 늘리고(용병은 금만으로 고용 가능) 성벽을 쌓고 동맹국의 원군을 기다리자. 회의 날까지 버티면 승리.`, btns: [{ label: '나중에', act: 'cardOk' }, { label: '리벨 보기', act: 'cardCity', x: 'rievel' }] });
        break;
      case 'repelled':
        pushCard({ vig: Art.VIG.peace(FACTIONS.player.color, FACTIONS.march.color), cls: 'goodc', title: '변경백의 본대를 물리쳤다!', body: `변경백의 본대가 ${cN(e.city)} 앞에서 ${e.how}. 회의 날까지 ${councilLeft(S)} 남았다.` });
        break;
      case 'councilFail':
        pushCard({ vig: Art.VIG.council('#8a7f6b'), cls: 'warc', title: '제후 회의가 무산되었다', body: `회의 날에 세력권이 ${CROWN_NEED}에 모자랐다. 다시 묶어내면 또 열 수 있다.` });
        break;
    }
  }

  // ---------------------------------------------------------------- はじめの案内(コーチ)
  const COACH = [
    { at: { city: 'rievel' }, text: '여기가 당신의 항구 마을 <b>리벨</b>. 밀은 거둘 수 있지만 읍을 키울 <b>목재</b>이(가) 없다.', next: true },
    { at: { city: 'sylvarie' }, text: '숲의 도시<b>실바리에</b>는 목재가 남고, <b>밀</b>이(가) 부족하다(카드의 빨간 동그라미). 눌러 보자.', wait: 'openCity:sylvarie' },
    { at: { el: '[data-a=tradeOpen]' }, text: '「<b>교역로 열기</b>」를 누른다.', wait: 'tradeOpen' },
    { at: { el: '[data-a=tradeDo]' }, text: '밀을 팔고 목재를 사서 돌아오는 약속. 값과 왕복 일수를 보고 열자.', wait: 'route', side: 'right' },
    { at: { city: 'rievel' }, text: '상단이 출발했다. 시간은 저절로 흐른다(오른쪽 위에서 속도를 바꿀 수 있다·<b>Space</b>로 멈춤). 상단이 실바리에에 도착하기를 기다리자.', wait: 'sale', auto: 9000 },
    { at: { city: 'sylvarie' }, text: '밀이 팔려 <b>금</b>이(가) 들어왔다. 상단은 목재를 사서 돌아온다.<br><small>위쪽 띠의 표시에 마우스를 올리면 품목 이름이나 금 내역이 나온다.</small>', wait: 'deliver', auto: 7000 },
    { at: { el: '#goals' }, text: '목재가 도착했다. 오른쪽의 <b>이정표</b>이(가) 지금 무엇을 하면 무엇을 얻는지 보여 준다. 우선 리벨을 <b>읍</b>(으)로 만들자.', next: true, side: 'left' }
  ];
  function coachStart(S) { if (S.tut == null) S.tut = 0; renderCoach(); }
  function coachEvent(k, x) {
    const S = S_();
    if (!S || S.tut == null || S.tut >= COACH.length) return;
    const c = COACH[S.tut];
    if (!c.wait) return;
    const [wk, wx] = c.wait.split(':');
    if (wk === k && (!wx || wx === x)) {
      S.tut++;
      if (k === 'route' && U.game.speed === 0) U.game.setSpeed(1);
      renderCoach();
    } else if (S.tut === 2 && k === 'openCity' && x !== 'sylvarie') { /* 別の町を開いた：そのまま */ }
  }
  function coachNext() { const S = S_(); if (S.tut != null && S.tut < COACH.length) { S.tut++; renderCoach(); } }
  function coachSkip() { const S = S_(); S.tut = COACH.length; renderCoach(); if (U.game.speed === 0) U.game.setSpeed(1); }
  function renderCoach() {
    const S = S_();
    const el = $('#coach');
    if (!S || S.tut == null || S.tut >= COACH.length || S.phase !== 'play' || !$('#title').classList.contains('hidden')) { el.classList.add('hidden'); U.coach = null; return; }
    // 교역の小窓を閉じた·別の町を開いた：ひとつ戻す
    const tradeOpen = U.modal && U.modal.kind === 'trade';
    if (S.tut === 3 && !tradeOpen) S.tut = 2;
    if (S.tut === 2 && U.cityId !== 'sylvarie' && !tradeOpen) S.tut = 1;
    if (U.coach && U.coach.i === S.tut && !el.classList.contains('hidden')) { placeCoach(); return; }
    const cc = COACH[S.tut];
    el.innerHTML = `<div class="ctext">${cc.text}</div><div class="cbtn">${cc.next ? '<button class="go" data-a="coachNext">다음</button>' : ''}<button class="skip" data-a="coachSkip">안내 닫기</button></div><i class="arrow"></i>`;
    el.classList.remove('hidden');
    U.coach = { c: cc, i: S.tut, t0: performance.now() };
    if (cc.auto) { const i = S.tut; setTimeout(() => { if (S_() === S && S.tut === i) { S.tut++; renderCoach(); } }, cc.auto + 6000); }
    placeCoach();
  }
  function placeCoach() {
    const el = $('#coach');
    if (!U.coach || el.classList.contains('hidden')) return;
    // 出来事の札が出ているあいだは隠す(重ならないように)
    if (U.card) { el.style.visibility = 'hidden'; return; }
    const at = U.coach.c.at;
    let x, y, side = U.coach.c.side || 'below';
    if (at.city) {
      const C = CITIES[at.city];
      [x, y] = Map.worldToScreen(C.x, C.y + 40);
      const host = Map.M.host.getBoundingClientRect();
      x += host.left; y += host.top;
    } else {
      const t = document.querySelector(at.el);
      if (!t || !t.offsetParent) { el.style.visibility = 'hidden'; return; }
      const r = t.getBoundingClientRect();
      if (side === 'left') { x = r.left - 10; y = r.top + 30; }
      else if (side === 'right') { const box = t.closest('#modal > div, .ebox') || t; const br = box.getBoundingClientRect(); x = br.right + 10; y = r.top + r.height / 2; }
      else { x = r.left + r.width / 2; y = r.bottom + 6; }
    }
    el.style.visibility = 'visible';
    const w = el.offsetWidth, h = el.offsetHeight;
    let left, top;
    if (side === 'left') { left = x - w - 14; top = y - 20; el.className = 'coach left'; }
    else if (side === 'right' && x + w + 14 < innerWidth) { left = x + 14; top = y - 24; el.className = 'coach right'; }
    else if (side === 'right') { left = x - w / 2; top = y + 30; el.className = 'coach below'; }
    else {
      left = x - w / 2; top = y + 14; el.className = 'coach below';
      if (top + h > innerHeight - 8) { top = y - h - 70; el.className = 'coach above'; }
    }
    left = Math.max(8, Math.min(innerWidth - w - 8, left));
    top = Math.max(60, Math.min(innerHeight - h - 8, top));
    el.style.left = left + 'px'; el.style.top = top + 'px';
    el.querySelector('.arrow').style.left = Math.max(14, Math.min(w - 14, x - left)) + 'px';
  }

  // ---------------------------------------------------------------- ツールチップ(地図の上)
  function showTip(html, x, y) {
    const el = $('#tip');
    el.innerHTML = html;
    el.classList.remove('hidden');
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.min(innerWidth - w - 6, x + 16) + 'px';
    el.style.top = Math.min(innerHeight - h - 6, y + 14) + 'px';
  }
  function hideTip() { $('#tip').classList.add('hidden'); U.tipCity = null; }
  // 町の吹き出し(町が育ったときなどは·マウスが止まっていても中身を新しくする)
  function showCityTip(cid, x, y) {
    const tip = cityTip(cid);
    if (!tip) { hideTip(); return; }
    showTip(tip, x, y);
    U.tipCity = cid; U.tipX = x; U.tipY = y;
  }
  function cityTip(cid) {
    const S = S_();
    if (U.tgt) return targetTip(cid);
    const c = S.c[cid], f = c.owner;
    if (!cityKnown(S, cid)) return `<b>???</b>(${FACTIONS[f].name})<br><small>아직 잘 모르는 읍</small>`;
    let h = `<b>${cN(cid)}</b>　${LEVELS[c.L].name}<br>${dot(f)}${FACTIONS[f].name}`;
    if (f !== 'player') {
      const st = Sim.stage(S, 'player', f);
      h += `·${st.label}`;
      const nd = Sim.needs(S, f);
      const ws = GOOD_IDS.filter(g => Sim.want(S, f, g, nd) >= 2);
      if (ws.length) h += `<br>원함: ${ws.map(g => ico(g, 14) + gN(g)).join(' ')}`;
    }
    const as = S.armies.filter(a => a.at === cid && a.mode === 'siege');
    if (as.length) h += `<br><b class="ng">${fN(as[0].owner)}에게 포위되어 있다</b>`;
    return h;
  }

  // ---------------------------------------------------------------- 題名·結末
  function renderTitle(hasSave, hasYear) {
    const el = $('#title');
    document.body.classList.add('intitle');
    $('#coach').classList.add('hidden');
    el.innerHTML = `<div class="tbox"><div class="tl1">REALMFORGE IV</div><div class="tl2">REALMS</div><div class="tl3">상단과 사절과 군세의, 취완 연안의 기록</div>
      <p>취완 물가, 작은 항구 마을 리벨의 영주가 된 당신.<br>상단을 달리고 사절을 보내고 때로는 병사를 일으켜,<br>연안의 제후를 하나로 묶는 <b>맹주</b>을 노리자.</p>
      <div class="tbtns">${hasSave ? '<button class="go big" data-a="continue">이어하기</button>' : ''}<button class="${hasSave ? '' : 'go '}big" data-a="newGame">처음부터</button>${hasYear ? '<button data-a="retryYear">1년 전부터</button>' : ''}<button data-a="help">플레이 방법</button></div>
      <div class="tnote">처음 한 번은 15~30분 정도(기준). 진행은 자동 저장된다.  소리: M/멈춤: Space</div></div>`;
    el.classList.remove('hidden');
  }
  function hideTitle() { $('#title').classList.add('hidden'); document.body.classList.remove('intitle'); }
  function renderEnding(S) {
    const el = $('#ending');
    const won = S.phase === 'won';
    const st = S.stats;
    const vig = won ? Art.VIG.council(FACTIONS.player.color) : (S.result.kind === 'rievel' ? Art.VIG.capture(FACTIONS.march.color, 'human', S.c.rievel.L) : Art.VIG.intent(FACTIONS.march.color));
    const title = won ? '연안 제후의 맹주' : S.result.kind === 'rievel' ? '리벨 함락' : '변경백, 왕을 칭하다';
    const cw = S.council || {};
    const fought = won && cw.marchWar ? (cw.repelled === 'rievel' ? '리벨의 성벽 앞에서 변경백의 본대를 물리쳤다.' : cw.repelled ? '변경백의 본대는 ' + cN(cw.repelled) + '앞에서 패해 리벨에는 닿지 못했다.' : cw.rievel ? '리벨은 변경백의 포위를 견뎌 냈다.' : cw.shields && cw.shields.length ? '변경백의 군세는 ' + cw.shields.map(cN).join('·') + '에서 막혀 리벨에는 닿지 못했다.' : '') : '';
    const sub = won ? `제후 회의는 당신을 맹주로 뽑았다. 작은 항구 마을에서 ${dateStr(S.day).replace(' ', '·')}.${fought}` : S.result.kind === 'rievel' ? '당신의 항구는 적의 손에 넘어갔다.' : `변경백의 지배가 ${MARCH_CROWN} 도시에 이르러, 연안은 철의 왕의 것이 되었다.`;
    const chron = (S.chron || []).slice(-12).map(n => `<li><small>${dateStr(n.d)}</small>${esc(n.t)}</li>`).join('');
    const stats = [['교역 왕복', st.trips + '회'], ['교역으로 얻은 금', Math.round(st.tradeGold)], ['큰 거래', st.bigDeals + '회'], ['리벨', LEVELS[S.c.rievel.L].name], ['세력권', Sim.sphere(S, 'player').length], ['맺은 동맹(누계)', st.alliances], ['신하로 삼은 나라(누계)', st.vassals], ['빼앗은 도시', st.captures], ['가장 많았던 병사', Math.round(st.maxTroops) + '대'], ['이룬 부탁', st.reqDone]];
    el.innerHTML = `<div class="ebox ${won ? 'won' : 'lost'}">${vig}<div class="et">${title}</div><div class="es">${sub}</div>
      <div class="ecols"><div class="estats">${stats.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><ol class="chron">${chron}</ol></div>
      <div class="mb">${won ? '<button data-a="keepPlaying">이대로 계속 다스린다</button>' : (U.game.hasYear() ? '<button class="go" data-a="retryYear">1년 전부터 다시</button>' : '')}<button data-a="toTitle">타이틀로</button><button class="${won ? 'go ' : ''}big" data-a="newGame">처음부터</button></div></div>`;
    el.classList.remove('hidden');
  }
  function hideEnding() { $('#ending').classList.add('hidden'); }

  // ---------------------------------------------------------------- 押されたとき
  const ACT = {
    speed: x => U.game.setSpeed(+x),
    snd: () => { Audio.toggleMute(); if (U.modal && U.modal.kind === 'menu') renderModal(); },
    music: () => { Audio.setMusic(!Audio.A.music); renderModal(); },
    help: () => showModal('help'),
    menu: () => showModal('menu'),
    saveTitle: () => { closeModal(); U.game.toTitle(); },
    moreGoals: () => { U.showAllGoals = !U.showAllGoals; U.last.goals = ''; renderSide(); },
    goal: x => { if (x) { U.game.focus(x); openCity(x); } },
    newsGo: x => { if (x) { U.game.focus(x); openCity(x); } },
    reqYes: x => answer(+x, true),
    reqNo: x => answer(+x, false),
    closePanel: () => closePanel(),
    upgrade: x => { const r = Sim.upgradeCity(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); renderPanel(true); },
    build: x => { const [c, b] = x.split('|'); const r = Sim.build(S_(), c, b); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); renderPanel(true); },
    recruit: x => { const [c, n] = x.split('|'); const r = Sim.playerRecruit(S_(), c, +n); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    merc: x => { const [c, n] = x.split('|'); const r = Sim.playerRecruit(S_(), c, +n, true); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    marchPick: x => { const n = U.marchN[x] || 1; startTarget({ from: x, n }); },
    tradeOpen: x => openTrade(x),
    tradeEdit: x => openTrade(null, x),
    tSell: x => { U.trade.sell = x || null; renderModal(); },
    tBuy: x => { U.trade.buy = x || null; renderModal(); },
    tHome: x => { U.trade.home = x; renderModal(); },
    tradeDo: () => {
      const S = S_(), t = U.trade;
      let r;
      if (t.routeId) { Sim.setRouteGoods(S, t.routeId, t.sell, t.buy); r = { ok: true }; toast({ icon: 'caravan', text: '약속을 바꾸었다. 다음 여정부터 바뀐다' }); }
      else r = Sim.playerOpenRoute(S, t.to, t.sell, t.buy, t.home);
      if (!r.ok) { toast({ icon: 'alarm', text: r.why, cls: 'warn' }); return; }
      closeModal(); renderPanel(true);
      U.game.flushEvents();
    },
    routeClose: x => { Sim.closeRoute(S_(), +x); closeModal(); renderPanel(true); toast({ icon: 'caravan', text: '교역로를 닫았다. 상단이 하나 비었다' }); },
    gift: x => { const [f, g] = x.split('|'); const r = Sim.gift(S_(), f, +g); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    ally: x => { const r = Sim.proposeAlliance(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    vassal: x => { const r = Sim.demandVassal(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    war: x => {
      const S = S_(), wc = Sim.warCheck(S, x);
      showModal('confirm', { title: `${FACTIONS[x].name}에 선전포고할까?`, body: `·${fN(x)}와(과)의 교역로는 닫힌다.<br>${wc.join && wc.join.length ? '·' + wc.join.map(f => FACTIONS[f].name).join('·') + '도 적이 된다.<br>' : ''}·전쟁을 좋아하지 않는 나라의 평판이 조금 내려간다.<br>·상대의 도시를 병사로 포위하고 방어를 깎아내면 빼앗을 수 있다.`, act: 'warYes', x, yes: '선전포고', cls: 'warb' });
    },
    warYes: x => { closeModal(); const r = Sim.playerDeclareWar(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    peace: x => { const r = Sim.proposePeace(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    attackHere: x => showModal('source', x),
    srcGo: x => {
      const [h, c] = x.split('|');
      const n = U.marchN[h] || 1;
      const r = Sim.playerMarch(S_(), h, n, c);
      closeModal();
      if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' });
      else toast({ icon: 'troops', text: `${cN(h)}에서 ${n}대가 ${cN(c)}(으)로 향한다` });
      U.game.flushEvents(); renderPanel(true);
    },
    armySel: x => openArmy(+x),
    armyHome: x => { Sim.playerRetreat(S_(), +x); closePanel(); },
    armyRedirect: x => { const S = S_(); const a = S.armies.find(z => z.id === +x); if (!a) return; const here = a.at || a.path[Math.min(a.ei + 1, a.path.length - 1)]; startTarget({ from: here, n: Math.round(a.troops), army: a.id }); },
    tgtCancel: () => endTarget(),
    convene: () => {
      const S = S_(), cc = Sim.councilCheck(S);
      if (!cc.ok) { toast({ icon: 'alarm', text: cc.why, cls: 'warn' }); return; }
      showModal('confirm', { title: '제후 회의를 열까?', body: `${cc.months}개월 후 리벨에서 제후 회의가 열리고 당신이 맹주로 뽑힌다. 그날까지 세력권 ${CROWN_NEED} 이상과 리벨을 유지할 것. ${cc.marchThreat ? '<br><b>변경백은 대관을 막으려 리벨로 공격해 온다.</b>지금 리벨의 병사 ' + Math.round(S.c.rievel.gar) + '·성벽 ' + S.c.rievel.walls + '(기준은 병사 20·성벽 2).' : ''}`, act: 'conveneYes', yes: '회의를 연다' });
    },
    conveneYes: () => { closeModal(); Sim.convene(S_()); U.game.flushEvents(); renderPanel(true); },
    cardOk: () => nextCard(),
    cardYes: x => { const r = answer(+x, true); if (r !== false) nextCard(); },
    cardNo: x => { answer(+x, false); nextCard(); },
    cardCity: x => { nextCard(); U.game.focus(x); openCity(x); },
    modalClose: () => { closeModal(); renderCoach(); },
    coachNext: () => coachNext(),
    coachSkip: () => coachSkip(),
    newGame: () => U.game.newGame(),
    continue: () => U.game.continueGame(),
    retryYear: () => U.game.retryYear(),
    toTitle: () => U.game.toTitle(),
    keepPlaying: () => { Sim.continueAfterEnd(S_()); hideEnding(); U.game.setSpeed(1); }
  };
  function answer(id, yes) {
    const S = S_();
    const r = Sim.answerReq(S, id, yes);
    if (!r.ok) { toast({ icon: 'alarm', text: r.why, cls: 'warn' }); return false; }
    U.game.flushEvents();
    U.last.reqs = '';
    renderSide();
    renderPanel(true);
    return true;
  }
  function bind() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (!b || b.disabled) return;
      const a = b.dataset.a;
      if (!ACT[a]) return;
      Audio.init();
      if (a !== 'speed') Audio.play('click');
      ACT[a](b.dataset.x, b);
      // 押したあとは·指していても描きなおす
      renderSide(true);
      if (U.cityId || U.armyId) renderPanel(true);
    });
    // 指しているあいだは並びを止める(押し間違いを防ぐ)
    const hov = (sel, k, mk, re) => { const el = $(sel);
      el.addEventListener('pointerenter', () => { U[k] = true; U[mk] = performance.now(); });
      el.addEventListener('pointermove', () => { U[mk] = performance.now(); });
      el.addEventListener('pointerleave', () => { U[k] = false; re(); }); };
    hov('#side', 'hoverSide', 'moveSide', () => { if (U.sideStale) renderSide(); });
    hov('#panel', 'hoverPanel', 'movePanel', () => { if (U.panelStale) renderPanel(); });
    // data-tip の吹き出し(上の帯など)
    document.addEventListener('pointermove', e => {
      const t = e.target.closest && e.target.closest('[data-tip]');
      if (t) { showTip(t.dataset.tip, e.clientX, e.clientY); U.tipEl = t; }
      else if (U.tipEl) { U.tipEl = null; hideTip(); }
    });
    document.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'mN') { U.marchN[t.dataset.city] = +t.value; $('#mNv').textContent = t.value + '대'; }
      else if (t.dataset.src) {
        U.marchN[t.dataset.src] = +t.value;
        const row = t.closest('.srow');
        row.querySelector('.sv').textContent = t.value + '대';
        const cid = U.modal && U.modal.data;
        const S = S_();
        if (cid && Sim.isWar(S, 'player', S.c[cid].owner)) {
          const f = Sim.siegeForecast(S, 'player', +t.value, Sim.quality(S, 'player', t.dataset.src), cid);
          row.querySelector('.fc').innerHTML = f.win ? `<b class="ok">빼앗을 수 있을 듯</b>(약 ${f.days}일)` : '<b class="ng">어렵다</b>';
        }
      } else if (t.id === 'vol') Audio.setVol(t.value / 100);
    });
    document.addEventListener('change', e => { if (e.target.id === 'mN') renderPanel(true); });
  }
  // 時が止まるべきか(小窓·札·題名·結末)
  function blocking() { return !!(U.modal || U.card || !$('#title').classList.contains('hidden') || !$('#ending').classList.contains('hidden')); }
  function refresh() {
    renderTop(); renderSide(); renderPanel();
    if (U.tipCity && !$('#tip').classList.contains('hidden')) { const t = cityTip(U.tipCity); if (t && t !== U.lastTip) { U.lastTip = t; showTip(t, U.tipX, U.tipY); } }
  }
  function reset() {
    U.cityId = null; U.armyId = null; U.tgt = null; U.modal = null; U.card = null; U.cards = []; U.last = {}; U.trade = null;
    renderModal(); renderCard(); endTarget(); renderPanel(); $('#toasts').innerHTML = '';
  }

  RF4.UI = {
    U, init(game) { U.game = game; bind(); }, refresh, renderTop, renderSide, renderPanel, onEvent, openCity, openArmy, closePanel,
    toast, pushCard, nextCard, blocking, showModal, closeModal, renderModal, ACT, pickTarget, endTarget, cityTip, showTip, showCityTip, hideTip,
    coachStart, renderCoach, placeCoach, coachEvent, renderTitle, hideTitle, renderEnding, hideEnding, reset, dateStr
  };
})(typeof window !== 'undefined' ? window : globalThis);
