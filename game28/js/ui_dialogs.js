// 天下大洋 1565 ― 画面（ダイアログ：施設・外交・文物・交易・産物・人物・功業・委任・記録・知らせ）
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, T = TT.T, D = TT.D, R = TT.R, UI = TT.UI;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt, men = UI.men;
  const A = UI.ACT;

  // ---------- ダイアログの枠 ----------
  UI.modalOpen = () => !$('modal').classList.contains('hide');
  UI.openModal = function (html, cls, onClose) {
    const m = $('modal');
    const tip = $('tip'); if (tip) tip.style.display = 'none';
    m.className = 'modal ' + (cls || '');
    m.innerHTML = `<div class="box">${cls && cls.indexOf('noclose') >= 0 ? '' : '<button class="x" data-act="close-modal">×</button>'}${html}</div>`;
    UI._onClose = onClose || null;
    UI.paintIcons(m);
  };
  UI.closeModal = function () {
    const m = $('modal');
    if (m.classList.contains('hide')) return;
    if (m.classList.contains('noclose')) return;
    m.className = 'modal hide'; m.innerHTML = '';
    const cb = UI._onClose; UI._onClose = null;
    if (cb) cb();
    UI.refresh();
    setTimeout(() => UI.nextPop(), 120);
  };
  A['close-modal'] = () => { $('modal').classList.remove('noclose'); UI.closeModal(); };
  UI.confirm = function (txt, yes) {
    // 「<br>」を含む文は、呼ぶ側で中身を逃がしてある組み立て済みの文として扱う
    const body = txt.indexOf('<br>') >= 0 ? txt : esc(txt);
    UI.openModal(`<div class="confirm"><p>${body}</p><div class="btns"><button data-act="cf-yes">예</button><button data-act="close-modal">그만두기</button></div></div>`, 'small');
    A['cf-yes'] = () => { UI.closeModal(); yes(); };
  };

  // ---------- 施設を建てる ----------
  UI.buildMenu = function (ci, k) {
    const S = UI.S, c = S.cities[ci], f = S.factions[S.player];
    const cur = c.slots[k];
    let h = `<h2>${esc(c.n)}의 구획</h2>`;
    if (cur) {
      h += `<p>${esc(E.bName(S, cur, c))}: ${esc(TT.BUILDINGS[cur].d)}</p><div class="btns"><button data-act="demolish" data-c="${ci}" data-k="${k}">철거하기</button></div>`;
      UI.openModal(h, 'small');
      return;
    }
    if (c.build) h += `<div class="warnbox">지금 ${esc(E.bName(S, c.build.b, c))}(을)를 짓고 있다(남은 ${c.build.left}계절). 한 도시에서는 하나씩 짓는다.</div>`;
    h += `<div class="blist">`;
    for (const b of TT.BUILD_ORDER) {
      const why = E.canBuild(S, f, c, b, k);
      if (why && /기술|문물|바다|특산|코끼리|상사/.test(why) && !/금/.test(why)) {
        if (b !== 'citadel' && b !== 'foundry' && b !== 'stable_e') continue;
      }
      const cost = E.bCost(S, f, c, b);
      const n = W.countB(c, b);
      h += `<div class="bitem ${why ? 'no' : ''}" ${why ? '' : `data-act="do-build" data-c="${ci}" data-k="${k}" data-b="${b}"`}>
        <canvas data-icon="${b}" width="40" height="40"></canvas>
        <div><b>${esc(E.bName(S, b, c))}</b>${n ? `<small class="dim"> ×${n}</small>` : ''}<div class="dim">${esc(TT.BUILDINGS[b].d)}</div>${why ? `<div class="neg">${esc(why)}</div>` : ''}</div>
        <div class="cost">금${cost}<small>${b === 'citadel' || b === 'shipyard' ? '2계절' : '1계절'}</small></div></div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'mid');
  };
  A['do-build'] = (d) => {
    const S = UI.S;
    const why = E.build(S, S.player, +d.c, d.b, +d.k);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('build');
    S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    UI.closeModal();
  };
  A['demolish'] = (d) => { E.demolish(UI.S, UI.S.player, +d.c, +d.k); UI.closeModal(); };

  // ---------- 人を選ぶ ----------
  UI.pickPerson = function (title, fid, cb, filter, key) {
    const S = UI.S;
    const list = E.freePeople(S, fid).concat(Object.values(S.people).filter(p => p.alive && p.fac === fid && p.army && W.year(S.turn) >= p.appear)).filter((p, i, arr) => arr.indexOf(p) === i).filter(filter || (() => true));
    list.sort((a, b) => b[key || 'L'] - a[key || 'L']);
    let h = `<h2>${esc(title)}</h2><div class="plist">`;
    for (const p of list) {
      const job = p.army ? '대장' : p.at !== null && p.at !== undefined && S.cities[p.at] && S.cities[p.at].gov === p.id ? S.cities[p.at].n + '의 성주' : '';
      h += `<div class="pitem" data-act="pick-p" data-p="${p.id}">${UI.portrait(p, 'pt-s')}<div>${UI.personLine(S, p)}<div class="dim">${esc(job)}</div></div></div>`;
    }
    if (!list.length) h += '<p class="dim">손이 비어 있는 자가 없다.</p>';
    h += `</div>`;
    UI.openModal(h, 'mid');
    A['pick-p'] = (d) => { const p = S.people[d.p]; UI.closeModal(); cb(p); };
  };

  // ---------- 外交 ----------
  UI.diploTarget = null;
  A['dlg-diplo'] = (d) => { if (d && d.f) UI.diploTarget = d.f; UI.diplo(); };
  UI.diplo = function () {
    const S = UI.S, P = S.player, f = S.factions[P];
    const nb = D.neighbors(S, P);
    const list = Object.values(S.factions).filter(g => g.alive && g.id !== P);
    const score = (g) => (f.rel[g.id] && f.rel[g.id].st === 'war' ? 1e6 : 0) + (g.over === P ? 5e5 : 0) + (nb[g.id] ? 1e5 : 0) + (g.reg === f.reg ? 1e4 : 0) + g.stat.pop;
    list.sort((a, b) => score(b) - score(a));
    if (!UI.diploTarget || !S.factions[UI.diploTarget] || !S.factions[UI.diploTarget].alive) UI.diploTarget = list[0] && list[0].id;
    const tg = S.factions[UI.diploTarget];
    let h = `<h2>외교</h2><div class="diplo"><div class="dlist">`;
    const groups = [['전쟁 중', g => W.atWar(S, P, g.id)], ['신속국', g => g.over === P], ['인접국', g => nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P], ['국중·독립 세력', g => g.ind && !nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P && g.area === f.reg], ['그 밖', g => !nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P && !(g.ind && g.area === f.reg)]];
    for (const [gn, test] of groups) {
      const arr = list.filter(test);
      if (!arr.length) continue;
      h += `<div class="dg">${gn}</div>`;
      for (const g of arr.slice(0, gn === '그 밖' ? 60 : 200)) {
        const r = W.rel(S, P, g.id);
        h += `<div class="ditem ${g.id === UI.diploTarget ? 'on' : ''}" data-act="dsel" data-f="${g.id}"><span class="sw" style="background:${g.c}"></span>${esc(g.s)}<small>${g.stat.cities}성</small><em class="st-${r.st}">${{ war: '전', ally: '맹', truce: '정', peace: '' }[r.st]}${g.over === P ? '속' : ''}</em></div>`;
      }
    }
    h += `</div><div class="dmain">`;
    if (tg) h += UI.diploMain(S, tg);
    h += `</div></div>`;
    UI.openModal(h, 'big');
  };
  A['dsel'] = (d) => { UI.diploTarget = d.f; UI.diploMsg = null; UI.diplo(); };
  UI.diploMain = function (S, g) {
    const P = S.player, f = S.factions[P];
    const ru = W.realOf(S, g.id) || W.rulerOf(S, g.id);
    const r = W.rel(S, P, g.id);
    const myP = D.blocPower(S, P), theirP = D.blocPower(S, g.id);
    let h = `<div class="dhead">${UI.portrait(ru, 'pt-l')}<div><div class="cityname" style="color:${g.c}">${esc(g.n)}</div>`;
    h += ru ? `<div>${UI.personLine(S, ru)}${g.regent ? '<div class="dim">(후견이 정사를 보고 있다)</div>' : ''}</div>` : '';
    h += `<div class="dim">${g.stat.cities}도시 · 인구 ${fmt(g.stat.pop)} · 병 ${men(g.stat.men)}${g.over ? ' · ' + esc(S.factions[g.over].s) + '의 신속국' : ''}</div>`;
    h += `<div>관계: ${UI.relText(S, P, g.id)}</div>`;
    if (!W.sameBloc(S, P, g.id)) h += `<div class="dim">힘 겨루기(진영): 우리 측 ${fmt(myP)} 대 ${fmt(theirP)}</div>`;
    if (UI.diploMsg && UI.diploMsg.f === g.id) h += `<div class="dmsg ${UI.diploMsg.bad ? 'neg' : 'pos'}">${esc(UI.diploMsg.t)}</div>`;
    if (g.d) h += `<p class="desc"><small class="dim">1565년의 정세: </small>${esc(g.d)}</p>`;
    h += `</div></div><div class="dact">`;
    const btn = (act, t, sub, dis) => `<button data-act="${act}" data-f="${g.id}" ${dis ? 'disabled title="' + esc(dis) + '"' : ''}>${t}${dis ? `<small class="why">${esc(dis)}</small>` : sub ? `<small>${sub}</small>` : ''}</button>`;
    if (W.sameBloc(S, P, g.id) && g.over === P) {
      const why = D.canAnnex(S, P, g.id);
      h += btn('d-annex', '병합하기', `금${D.annexCost(S, P, g.id)}`, why);
      h += btn('d-gift', '선물', '금 50');
    } else if (W.sameBloc(S, P, g.id)) {
      h += '<p class="dim">같은 진영</p>';
    } else {
      h += btn('d-gift', '선물', '금 50', f.gold < 50 ? '금이 부족하다' : '');
      h += btn('d-gift2', '큰 선물', '금 200', f.gold < 200 ? '금이 부족하다' : '');
      if (r.st === 'war') h += btn('d-peace', '화목 신청', Math.round(D.peaceChance(S, P, g.id) * 100) + '%');
      else {
        if (r.st !== 'ally') h += btn('d-ally', '동맹 신청', Math.round(D.allyChance(S, P, g.id) * 100) + '%', g.over ? '신속국과는 맺을 수 없다' : '');
        else h += btn('d-unally', '동맹을 그만둔다', '');
        h += btn('d-war', '선전한다', r.st === 'ally' || r.st === 'truce' ? '약속을 깬다: 위신 −15' : '', g.over === P ? '신속국' : '');
      }
      const vc = D.vassalChance(S, P, g.id), wt = D.askWait(S, P, g.id);
      h += btn('d-vassal', '신속을 요구한다', g.over ? '' : Math.round(vc * 100) + '%', g.over ? `${S.factions[g.over].s}의 신속국` : wt > 0 ? `막 거절당했다(남은 ${wt}계절)` : '');
    }
    h += `</div><p class="dim small">신속을 요구하면 상대 도시 가까이 있는 우리 측 군대의 수, 위신, 관계로 답이 정해진다. 신속국은 공납하고, 3년이 지나면 병합할 수 있다.</p>`;
    return h;
  };
  const dres = (why, ok) => {
    const t = why === 'sent' ? '제안을 보냈다' : why || ok;
    UI.diploMsg = { f: UI.diploTarget, t, bad: !!why && why !== 'sent' };
    if (why === 'sent') UI.toast(t); else if (why) UI.toast(why, true); else { UI.toast(ok); if (TT.AU) TT.AU.sfx('win'); }
    if (!why && ok === '병합했다') { const g = UI.S.factions[UI.diploTarget]; UI.diploMsg = { f: null }; UI.toast((g ? g.s : '') + '(을)를 병합했다'); }
    W.updateStats(UI.S); R.buildTerritory(UI.S); UI.diplo(); UI.top();
  };
  A['d-gift'] = (d) => dres(D.gift(UI.S, UI.S.player, d.f, 50), '선물을 전했다');
  A['d-gift2'] = (d) => dres(D.gift(UI.S, UI.S.player, d.f, 200), '선물을 전했다');
  A['d-peace'] = (d) => dres(D.proposePeace(UI.S, UI.S.player, d.f, UI.S.reports), '화목이 성립했다');
  A['d-ally'] = (d) => dres(D.proposeAlly(UI.S, UI.S.player, d.f, UI.S.reports), '동맹을 맺었다');
  A['d-unally'] = (d) => dres(D.breakAlly(UI.S, UI.S.player, d.f), '동맹을 그만뒀다');
  A['d-war'] = (d) => UI.confirm((() => {
    const S = UI.S, g = S.factions[d.f], r = W.rel(S, S.player, d.f);
    const allies = Object.keys(g.rel).filter(c => g.rel[c].st === 'ally' && c !== S.player && S.factions[c] && S.factions[c].alive).map(c => S.factions[c].s);
    let t = `${esc(g.n)}에 선전하시겠습니까?`;
    if (allies.length) t += `<br><small>${allies.map(esc).join('·')}(이)가 상대 측으로 끼어들 수 있다.</small>`;
    if (r.st === 'ally' || r.st === 'truce') t += `<br><small class="neg">${r.st === 'ally' ? '동맹' : '정전'}을 깨므로 위신이 15 내려간다.</small>`;
    return t;
  })(), () => { const why = D.declare(UI.S, UI.S.player, d.f, UI.S.reports); if (!why && TT.AU) TT.AU.sfx('drum'); dres(why, '선전했다'); });
  A['d-vassal'] = (d) => dres(D.demandVassal(UI.S, UI.S.player, d.f, UI.S.reports), '신속시켰다');
  A['d-annex'] = (d) => dres(D.annex(UI.S, UI.S.player, d.f, UI.S.reports), '병합했다');

  // ---------- 申し出・知らせ ----------
  UI.offerPopup = function (o) {
    const S = UI.S;
    if (!S.offers.includes(o)) return UI.nextPop();
    const g = S.factions[o.from];
    if (!g || !g.alive) { S.offers = S.offers.filter(x => x !== o); return UI.nextPop(); }
    const ru = W.realOf(S, g.id) || W.rulerOf(S, g.id);
    const txt = { vassal: `${esc(g.n)}이(가) 우리 가문에 신속하고 싶다고 제안해 왔다.<br><span class="dim">받아들이면 ${g.stat.cities}도시가 우리 진영에 들어와 공납을 바친다. 3년이 지나면 병합할 수 있다.</span>`, peace: `${esc(g.n)}이(가) 화목을 신청해 왔다.`, ally: `${esc(g.n)}이(가) 동맹을 신청해 왔다.` }[o.type];
    UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>${{ vassal: '신속 제안', peace: '화목 신청', ally: '동맹 신청' }[o.type]}</h2><p>${txt}</p>${ru ? `<div>${UI.personLine(S, ru)}</div>` : ''}<div class="btns"><button data-act="offer-yes">받아들인다</button><button data-act="offer-no">거절한다</button></div></div></div>`, 'mid noclose');
    A['offer-yes'] = () => { D.answer(S, o, true, S.reports); W.updateStats(S); R.buildTerritory(S); $('modal').classList.remove('noclose'); UI.closeModal(); if (TT.AU) TT.AU.sfx('win'); };
    A['offer-no'] = () => { D.answer(S, o, false, S.reports); $('modal').classList.remove('noclose'); UI.closeModal(); };
  };
  UI.eventPopup = function (o) {
    let pic = '';
    if (o.who) pic = UI.portrait(o.who, 'pt-xl');
    else if (o.sphere) pic = `<div class="sphere-badge" style="--sc:${TT.SPHERES[o.sphere].color}">${esc(TT.SPHERES[o.sphere].n)}</div>`;
    UI.openModal(`<div class="event">${pic}<div><h2>${o.hist ? '<small>사실</small>' : ''}${esc(o.title)}</h2><p>${o.body}</p>${o.who ? `<div class="dim">${esc(o.who.n)}</div>` : ''}<div class="btns"><button data-act="close-modal">계속</button></div></div></div>`, 'mid');
    if (TT.AU) TT.AU.sfx(o.hist ? 'gong' : 'chime');
  };
  UI.featPopup = function (ft) {
    if (ft.id === 'world') {
      // 世界統一：当主の肖像と、ここまでの歩み
      const S = UI.S, f = S.factions[S.player], ru = W.rulerOf(S, S.player);
      const y = W.year(S.turn) - 1565;
      UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>세계 통일</h2><p>${W.dateStr(S.turn)}, ${esc(f.n)}의 깃발 아래 세계의 모든 도시가 모였다. 1565년 봄부터 ${y}년.</p><p class="dim">도시 ${f.stat.cities} · 인구 ${fmt(f.stat.pop)}만 · 병 ${men(f.stat.men)}<br>정식 승리입니다. 이 상태로 계속해서 놀 수도 있습니다.</p>${ru ? `<div class="dim">${esc(ru.n)}</div>` : ''}<div class="btns"><button data-act="close-modal">계속</button><button data-act="dlg-feats">공업 보기</button></div></div></div>`, 'mid');
      if (TT.AU) TT.AU.sfx('win');
      return;
    }
    UI.openModal(`<div class="feat-pop"><div class="seal">功</div><h2>${esc(ft.n)}</h2><p>${esc(ft.d)}</p><p class="dim">위신 +10${ft.id === 'world' ? '<br><b>세계 통일을 이뤄냈다!</b>(이 상태로 계속해서 놀 수도 있다)' : ''}</p><div class="btns"><button data-act="close-modal">계속</button></div></div>`, 'small');
    if (TT.AU) TT.AU.sfx('fanfare');
  };
  UI.gameOver = function () {
    const S = UI.S;
    S.over = true;
    UI.openModal(`<div class="feat-pop"><h2>가문은 멸망했다</h2><p>${W.dateStr(S.turn)}, ${esc(S.factions[S.player].n)}의 마지막 성이 떨어졌다.</p><div class="btns"><button data-act="to-title">타이틀로</button></div></div>`, 'small noclose');
  };
  UI.battlePopup = function (r) {
    const S = UI.S, P = S.player, GR = TT.GRAPH;
    const fa = S.factions[r.attF], fd = S.factions[r.defF];
    const ga = r.attGen && S.people[r.attGen], gd = r.defGen && S.people[r.defGen];
    const won = (r.attF === P) === (r.win === 'att');
    const side = (f, g, s, isAtt) => `<div class="bside">${UI.portrait(g, 'pt-l')}<div class="bname" style="color:${f ? f.c : '#333'}">${esc(f ? f.s : '')}</div><div>${g ? esc(g.n) : '<span class="dim">대장 없음</span>'}</div><div class="bnum">${men(s.men0 || 0)}<small>→</small>${men(Math.max(0, (s.men0 || 0) - (s.loss || 0)))}</div>${isAtt ? '<div class="dim">공격 측</div>' : `<div class="dim">수비 측${r.wall ? '·성방어 ' + r.wall : ''}</div>`}</div>`;
    let ph = '';
    if (r.phases && r.phases.length) ph = `<div class="phases">${r.phases.map(p => `<div><b>${esc(p.n)}</b><span>공격 측 −${men(p.a || 0)}</span><span>수비 측 −${men(p.d || 0)}</span></div>`).join('')}</div>`;
    const title = r.type === 'naval' ? `${esc(GR.names[r.node])}의 해전` : r.assault ? `${esc(GR.names[r.node])} 공격` : `${esc(GR.names[r.node])}의 전투`;
    let slain = '';
    if (r.slain && r.slain.length) slain = `<p class="neg">전사: ${r.slain.map(id => esc(S.people[id] ? S.people[id].n : id)).join(', ')}</p>`;
    UI.openModal(`<div class="battle"><h2>${title}</h2><div class="bvs">${side(fa, ga, r.att, true)}<div class="vs ${won ? 'pos' : r.win === 'draw' ? '' : 'neg'}">${r.win === 'draw' ? '무승부' : won ? '승리' : '패배'}</div>${side(fd, gd, r.def, false)}</div>${ph}${slain}<div class="btns"><button data-act="close-modal">계속</button><label class="chk"><input type="checkbox" data-act="opt-battles"> 앞으로는 전투 알림을 띄우지 않는다</label></div></div>`, 'mid');
    if (TT.AU) TT.AU.sfx(won ? 'win' : 'lose');
  };
  A['opt-battles'] = (d, el) => { UI.settings.battles = !el.checked; TT.MAIN.saveSettings(); };

  // ---------- 文物 ----------
  A['dlg-tech'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const gain = E.xpGain(S, f);
    let h = `<h2>문물 <small class="dim">문화권별 교류가 쌓이면 그 문화권의 문물을 몸에 익힌다</small></h2><div class="techs">`;
    for (const sp of TT.SPHERE_ORDER) {
      const s = TT.SPHERES[sp];
      const xp = f.xp[sp] || 0;
      const list = Object.keys(TT.TECHS).filter(t => TT.TECHS[t].s === sp).sort((a, b) => TT.TECHS[a].t - TT.TECHS[b].t);
      const nx = E.nextTech(f, sp);
      const need = nx ? TT.TECH_PTS[TT.TECHS[nx].t - 1] : 0;
      h += `<div class="tcol" style="--sc:${s.color}"><div class="thead">${esc(s.full)}</div><div class="txp">${UI.bar(xp, need || xp, s.color)}<small>${Math.floor(xp)}${need ? '／' + need : ''} · 계절마다 +${(gain[sp] || 0).toFixed(1)}</small></div>`;
      for (const t of list) {
        const T0 = TT.TECHS[t];
        h += `<div class="tech ${f.techs[t] ? 'got' : t === nx ? 'next' : ''}"><b>${esc(T0.n)}</b><div>${esc(T0.d)}</div></div>`;
      }
      h += `</div>`;
    }
    h += `</div><p class="dim small">교류는 그 문화권의 도시를 다스리고(인구가 많을수록 많다), 학문소를 짓고, 그 문화권의 도시에 교역로를 맺으면 쌓인다. 다른 문화권의 문물을 모을수록 나라가 강해진다.</p>`;
    UI.openModal(h, 'big');
  };

  // ---------- 交易 ----------
  A['dlg-trade'] = (d) => UI.trade(d && d.c !== undefined ? +d.c : null);
  UI.trade = function (fromCi) {
    const S = UI.S, f = S.factions[S.player], GR = TT.GRAPH;
    const mine = S.routes.filter(r => r.fac === S.player);
    const slots = E.routeSlots(S, f);
    let h = `<h2>교역 <small class="dim">교역로 ${mine.length}／${slots}개(시장과 항구가 늘수록 한도가 늘어난다)</small></h2><div class="trade"><div><div class="sec">맺고 있는 교역로</div>`;
    let tot = 0;
    for (const r of mine) {
      tot += r.paused ? 0 : r.val;
      const to = r.off ? GR.names[GR.index[r.b]] : S.cities[r.b].n;
      const goods = E.routeGoods(S, r);
      h += `<div class="route"><span>${esc(S.cities[r.a].n)} → ${esc(to)}</span>${goods.map(g => UI.goodChip(g)).join('')}<b>금+${r.val}</b>${r.paused ? '<span class="neg">멈춰 있다</span>' : ''}<button class="sm" data-act="route-close" data-r="${r.id}">그만두기</button></div>`;
    }
    if (!mine.length) h += '<p class="dim">아직 없다. 시장이나 항구가 있는 도시에서 맺을 수 있다.</p>';
    h += `<div class="dim">교역 수입 합계 금+${fmt(tot)}／계절</div></div><div><div class="sec">새 교역로(금 20)</div>`;
    // 候補
    const srcs = W.citiesOf(S, S.player).filter(c => W.hasB(c, 'market') || W.hasB(c, 'port'));
    h += `<div class="srcs">${srcs.map(c => `<button class="sm ${c.i === fromCi ? 'on' : ''}" data-act="trade-src" data-c="${c.i}">${esc(c.n)}</button>`).join('') || '<span class="dim">시장이나 항구가 있는 도시가 없다</span>'}</div>`;
    if (fromCi === null && srcs.length) fromCi = srcs[0].i;
    if (fromCi !== null && srcs.some(c => c.i === fromCi)) {
      const cs = E.routeCandidates(S, f, fromCi).slice(0, 14);
      UI._cands = cs;
      for (let i = 0; i < cs.length; i++) {
        const c = cs[i];
        const to = c.off ? GR.names[GR.index[c.b]] : S.cities[c.b].n;
        const og = c.off ? S.factions[TT.TERRAIN.OFFMAP.find(o => o.id === c.b).owner] : S.factions[S.cities[c.b].owner];
        const goods = c.off ? TT.TERRAIN.OFFMAP.find(o => o.id === c.b).goods : S.cities[c.b].goods;
        h += `<div class="route cand" data-act="route-open" data-i="${i}"><span>${c.kind === 'land' ? '육' : '해'} → ${esc(to)} <small class="dim">${og ? esc(og.s) : ''}</small></span>${goods.map(g => UI.goodChip(g)).join('')}<b>금+${c.val}</b></div>`;
      }
      if (!cs.length) h += '<p class="dim">맺을 상대가 없다(전쟁 중인 상대와는 맺을 수 없다. 너무 먼 상대도 불가).</p>';
    }
    h += `</div></div><p class="dim small">교역로는 매 계절 금을 만들고, 상대 문화권과의 교류를 쌓으며(문물), 상대의 특산품을 우리 나라에 가져온다(산물). 해로는 항구끼리, 육로는 시장끼리.</p>`;
    UI.openModal(h, 'big');
  };
  A['trade-src'] = (d) => UI.trade(+d.c);
  A['route-open'] = (d) => {
    const S = UI.S;
    const c = UI._cands[+d.i];
    const why = E.openRoute(S, S.player, c);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('coin');
    E.checkRoutes(S);
    S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    T.feats(S, S.reports);
    UI.trade(c.a); UI.top();
  };
  A['route-close'] = (d) => { E.closeRoute(UI.S, d.r); UI.trade(null); UI.top(); };

  // ---------- 産物 ----------
  A['dlg-goods'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const have = E.goodsOf(S, f);
    const n = Object.keys(have).length;
    let h = `<h2>산물 수집 <small class="dim">${n}／${Object.keys(TT.GOODS).length}종</small></h2><p class="dim">특산품은 그 도시를 다스리거나 그곳에 교역로를 맺으면 얻을 수 있다. 가지고 있는 동안 효과가 계속된다. 10종·20종에서 공업.</p><div class="goodsgrid">`;
    for (const g in TT.GOODS) {
      const d = TT.GOODS[g];
      const st = have[g];
      const where = S.cities.filter(c => c.goods.includes(g)).slice(0, 4).map(c => c.n).join('·');
      h += `<div class="gcard ${st ? 'got' : ''}"><div class="good g-${g}"><i></i></div><div><b>${esc(d.n)}</b> ${st ? `<span class="tag">${st === 'own' ? '영내' : '교역'}</span>` : ''}<div class="dim">${esc(d.d)}</div><div class="dim small">산지: ${esc(where || '지도 바깥')}</div></div></div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'big');
  };

  // ---------- 人物 ----------
  A['dlg-people'] = () => {
    const S = UI.S, P = S.player, f = S.factions[P];
    const y = W.year(S.turn);
    const ps = Object.values(S.people).filter(p => p.alive && p.fac === P && y >= p.appear);
    const kids = Object.values(S.people).filter(p => p.alive && p.fac === P && y < p.appear && p.hist);
    const ru = S.people[f.ruler];
    ps.sort((a, b) => (b.id === f.ruler) - (a.id === f.ruler) || (b.id === f.heir) - (a.id === f.heir) || b.L + b.A - a.L - a.A);
    let h = `<h2>인물 <small class="dim">${ps.length}명</small></h2>`;
    h += `<div class="ruler">${UI.portrait(ru, 'pt-l')}<div><div class="dim">당주</div>${UI.personLine(S, ru)}${f.regent && S.people[f.regent] ? `<div>후견: ${esc(S.people[f.regent].n)}</div>` : ''}<div>후계자: ${f.heir && S.people[f.heir] ? esc(S.people[f.heir].n) : '<span class="dim">정해지지 않았다(당주가 세상을 떠나면 일문이나 중신이 잇는다)</span>'}</div></div></div><div class="plist">`;
    for (const p of ps) {
      if (p.id === f.ruler) continue;
      const job = p.army ? '대장' : p.at !== null && S.cities[p.at] && S.cities[p.at].gov === p.id ? S.cities[p.at].n + '의 성주' : '대기';
      h += `<div class="pitem">${UI.portrait(p, 'pt-s')}<div>${UI.personLine(S, p)}<div class="dim">${esc(job)}${p.flags.indexOf('k') >= 0 ? ' · 일문' : ''}</div>${p.flags.indexOf('k') >= 0 && f.heir !== p.id ? `<button class="sm" data-act="set-heir" data-p="${p.id}">후계자로 삼는다</button>` : ''}</div></div>`;
    }
    h += `</div>`;
    if (kids.length) h += `<div class="dim small">아직 어린 이: ${kids.map(p => esc(p.n) + '(' + (y - p.born) + '세)').join(', ')}</div>`;
    UI.openModal(h, 'big');
  };
  A['set-heir'] = (d) => { UI.S.factions[UI.S.player].heir = d.p; UI.toast('후계자를 정했다'); A['dlg-people'](); };

  // ---------- 功業 ----------
  A['dlg-feats'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const got = S.feats[S.player] || {};
    let h = `<h2>공업 <small class="dim">세계의 모든 도시를 아국이나 신속국으로 하면 「세계 통일」. 그때까지의 이정표</small></h2><div class="feats">`;
    for (const ft of T.FEATS) {
      if (ft.jp && f.reg !== 'jp') continue;
      if (ft.notFor && (TT.CULTURES[f.cul] || {}).sp === ft.notFor) continue;
      const t = got[ft.id];
      // まだの天下統一・世界統一は、残りの都市を示す
      let rest = '';
      if (t === undefined && (ft.id === 'japan' || ft.id === 'world')) {
        const left = S.cities.filter(c => (ft.id === 'world' || c.cul === 'jp') && !W.sameBloc(S, c.owner, S.player));
        if (left.length) rest = `<div class="small neg">남은 ${left.length}도시: ${left.slice(0, 8).map(c => `<a data-act="goto" data-n="${c.i}">${esc(c.n)}</a>（${esc(S.factions[c.owner].s)}）`).join('·')}${left.length > 8 ? ' 외' : ''}</div>`;
      }
      h += `<div class="fitem ${t !== undefined ? 'got' : ''}"><div class="seal">${t !== undefined ? '공' : ''}</div><div><b>${esc(ft.n)}</b><div class="dim">${esc(ft.d)}</div>${rest}${t !== undefined ? `<small>${W.dateStr(t)}</small>` : ''}</div></div>`;
    }
    h += `</div>`;
    // 世界の様子
    const top = Object.values(S.factions).filter(g => g.alive && !g.ind && !g.over).sort((a, b) => b.stat.pop - a.stat.pop).slice(0, 8);
    h += `<div class="sec">세계의 대국</div><table class="tbl"><tr><th>세력</th><th>도시</th><th>인구(만)</th><th>병</th></tr>${top.map(g => `<tr class="${g.id === S.player ? 'me' : ''}"><td><span class="sw" style="background:${g.c}"></span>${esc(g.s)}</td><td>${g.stat.cities}</td><td>${fmt(g.stat.pop)}</td><td>${men(g.stat.men)}</td></tr>`).join('')}</table>`;
    UI.openModal(h, 'mid');
  };

  // ---------- 委任 ----------
  A['dlg-auto'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const nCity = W.citiesOf(S, S.player).filter(c => c.auto).length, nArmy = W.armiesOf(S, S.player).filter(a => a.auto).length;
    UI.openModal(`<h2>위임</h2><p class="dim">나라가 커지면 세세한 것을 가신에게 맡길 수 있다. 맡긴 도시나 군대는 컴퓨터 세력과 같은 방식으로 움직인다.</p>
      <label class="chk big"><input type="checkbox" data-act="auto-build" ${f.auto.build ? 'checked' : ''}> 모든 도시의 내정(시설 짓기)을 맡긴다</label>
      <label class="chk big"><input type="checkbox" data-act="auto-army" ${f.auto.army ? 'checked' : ''}> 모든 군대를 맡긴다(전쟁 중인 상대를 스스로 공격하고 성을 지킨다)</label>
      <p class="dim">개별로 맡기고 있는 도시: ${nCity} · 군대: ${nArmy}(도시·군대의 패에서 바꾼다)</p>
      <div class="btns"><button data-act="close-modal">닫기</button></div>`, 'small');
  };
  A['auto-build'] = (d, el) => { UI.S.factions[UI.S.player].auto.build = el.checked; };
  A['auto-army'] = (d, el) => { UI.S.factions[UI.S.player].auto.army = el.checked; };

  // ---------- 記録 ----------
  A['dlg-log'] = () => {
    const S = UI.S;
    const items = S.log.slice(-160).reverse();
    let h = `<h2>기록</h2><div class="log">`;
    let last = -1;
    for (const l of items) {
      if (l.t !== last) { h += `<div class="lt">${W.dateStr(l.t)}</div>`; last = l.t; }
      h += `<div class="k-${l.kind || ''}">${esc(l.txt)}</div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'mid');
  };
})(typeof window !== 'undefined' ? window : globalThis);
