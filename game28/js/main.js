// 天下大洋 1565 ― 起動・タイトル・勢力選び・保存
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, R = TT.R, UI = TT.UI;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt, men = UI.men;
  const A = UI.ACT;
  const MAIN = TT.MAIN = {};
  const KEY = 'tenka1565_';

  // ---------- 描画の繰り返し ----------
  let last = 0;
  function loop(now) {
    const S = UI.S || MAIN.preview;
    if (S && R.base) {
      const fast = R.anim || R.fly || R.fx.length;
      if (fast || (R.dirty && now - last > 45)) { R.draw(S); last = now; }
    }
    requestAnimationFrame(loop);
  }

  // ---------- 起動 ----------
  MAIN.boot = function () {
    const load = $('loading');
    const step = (txt, fn) => new Promise(res => { load.querySelector('.lmsg').textContent = txt; setTimeout(() => { fn(); res(); }, 30); });
    MAIN.loadSettings();
    R.init($('map'));
    UI.bindMap($('map'));
    document.addEventListener('click', UI.onClick);
    document.addEventListener('change', (e) => { const el = e.target.closest('input[data-act]'); if (el && UI.ACT[el.dataset.act]) UI.ACT[el.dataset.act](el.dataset, el); });
    window.addEventListener('keydown', UI.key);
    window.addEventListener('resize', () => R.resize());
    $('modal').addEventListener('mousedown', (e) => { if (e.target === $('modal') && !$('modal').classList.contains('noclose')) UI.closeModal(); });
    $('endturn').addEventListener('click', () => UI.endTurn());
    const t0 = performance.now();
    step('육지와 바다를 재고 있다…', () => W.buildGraph())
      .then(() => step('해도를 그리고 있다…', () => R.buildBase()))
      .then(() => step('여러 나라를 배치하고 있다…', () => {
        MAIN.preview = W.newGame('oda', { seed: 1565 });
        R.buildTerritory(MAIN.preview);
        R.cam.x = 70; R.cam.y = 34; R.cam.z = R.minZ() * 1.15; R.clampCam();
      }))
      .then(() => {
        MAIN.bootMs = performance.now() - t0;
        load.classList.add('hide');
        MAIN.title();
        requestAnimationFrame(loop);
        G.__ready = true;
      });
  };

  // ---------- タイトル ----------
  MAIN.title = function () {
    UI.S = null;
    $('game').classList.add('hide');
    $('select').classList.add('hide');
    const has = !!localStorage.getItem(KEY + 'auto') || [1, 2, 3].some(i => localStorage.getItem(KEY + 's' + i));
    $('title').innerHTML = `<div class="tbox">
      <div class="tsub">1565</div>
      <h1>천하대양</h1>
      <div class="tsub2">전국과 대항해의 세계</div>
      <div class="tbtns">
        <button data-act="t-new">처음부터</button>
        <button data-act="t-cont" ${has ? '' : 'disabled'}>이어하기</button>
        <button data-act="t-help">하는 법</button>
      </div>
      <div class="tfoot">ONE PROMPT WORLDS 제28작 · 사실 인물·사건을 바탕으로 한 가공의 이야기</div>
    </div>`;
    $('title').classList.remove('hide');
    MAIN.preview.player = '__none__';
    R.buildTerritory(MAIN.preview);
    R.sel = null; R.noArmies = true; R.slack = 0;
    R.flyTo(70, 34, R.minZ() * 1.2);
    if (TT.AU) TT.AU.music(true);
  };
  A['t-new'] = () => MAIN.selectScreen();
  A['t-cont'] = () => MAIN.loadMenu(true);
  A['t-help'] = () => MAIN.help();
  A['to-title'] = () => { $('modal').className = 'modal hide'; $('modal').innerHTML = ''; MAIN.title(); };

  // ---------- 勢力選び ----------
  MAIN.REGIONS = [['jp', '일본'], ['ea', '동아시아·초원'], ['sa', '남아시아·동남아시아'], ['wa', '서아시아·아프리카'], ['eu', '유럽']];
  MAIN.DIFF = ['', '쉬움', '약간 쉬움', '보통', '어려움', '아주 어려움'];
  MAIN.selRegion = 'jp';
  MAIN.selFac = 'oda';
  MAIN.selectScreen = function () {
    $('title').classList.add('hide');
    $('select').classList.remove('hide');
    R.slack = 470;
    MAIN.drawSelect();
    MAIN.hoverFac(MAIN.selFac, true);
  };
  MAIN.drawSelect = function () {
    const S = MAIN.preview;
    const list = Object.keys(TT.FACTIONS).filter(id => TT.FACTIONS[id][7] === MAIN.selRegion && S.factions[id] && S.factions[id].alive);
    list.sort((a, b) => (a === 'oda' ? -1 : b === 'oda' ? 1 : 0) || TT.FACTIONS[a][6] - TT.FACTIONS[b][6] || S.factions[b].stat.pop - S.factions[a].stat.pop);
    let h = `<div class="selhead"><button class="sm" data-act="to-title">← 돌아가기</button><h2>가문 고르기</h2><span class="dim">1565년 봄. 어느 가문의 당주로서 천하와 대양에 도전할까.</span></div>`;
    h += `<div class="tabs">${MAIN.REGIONS.map(([k, n]) => `<button class="${k === MAIN.selRegion ? 'on' : ''}" data-act="sel-reg" data-r="${k}">${n}</button>`).join('')}</div><div class="cards">`;
    for (const id of list) {
      const f = S.factions[id];
      const ru = W.realOf(S, id) || W.rulerOf(S, id);
      const d = f.diff;
      h += `<div class="card ${id === MAIN.selFac ? 'on' : ''} ${id === 'oda' ? 'rec' : ''}" data-act="sel-fac" data-f="${id}" style="--fc:${f.c}">${UI.portrait(ru, 'pt-s')}<div><b>${esc(f.n)}</b>${id === 'oda' ? '<span class="tag rec">추천</span>' : ''}<div class="dim">${ru ? esc(ru.n) : ''}</div><div class="stars" title="${MAIN.DIFF[d]}">${'★'.repeat(d)}<span>${'★'.repeat(5 - d)}</span></div></div></div>`;
    }
    h += `</div>`;
    $('selList').innerHTML = h;
    MAIN.drawDetail();
  };
  MAIN.drawDetail = function () {
    const S = MAIN.preview, id = MAIN.selFac, f = S.factions[id];
    if (!f) return;
    const ru = W.realOf(S, id) || W.rulerOf(S, id);
    const capC = S.cities[f.cap];
    const nb = TT.D.neighbors(S, id);
    const wars = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive).map(o => S.factions[o].s);
    const allies = Object.keys(f.rel).filter(o => f.rel[o].st === 'ally' && S.factions[o] && S.factions[o].alive).map(o => S.factions[o].s);
    const elite = TT.ELITES[f.elite];
    let h = `<div class="dt">${UI.portrait(ru, 'pt-xl')}<div class="dtx">`;
    h += `${id === 'oda' ? '<div class="recbanner">처음 하는 분께 추천</div>' : ''}<h2 style="color:${f.c}">${esc(f.n)}</h2>`;
    h += ru ? `<div>${UI.personLine(S, ru)}${f.regent ? '<div class="dim">어린 당주. 후견이 정사를 본다</div>' : ''}</div>` : '';
    h += `<div class="diff">난이도 <span class="stars">${'★'.repeat(f.diff)}<span>${'★'.repeat(5 - f.diff)}</span></span> ${MAIN.DIFF[f.diff]}</div>`;
    h += `<p>${esc(f.d || '')}</p>`;
    h += `<div class="grid2"><div>본거지 <b>${esc(capC.n)}</b></div><div>도시 <b>${f.stat.cities}</b></div><div>인구 <b>${fmt(f.stat.pop)}</b>만</div><div>병 <b>${men(f.stat.men + f.stat.gar)}</b></div><div>정예 <b>${esc(elite ? elite.n : '')}</b></div><div>인접국 <b>${Object.keys(nb).length}</b></div></div>`;
    if (wars.length) h += `<div class="neg">전쟁 중: ${esc(wars.join('·'))}</div>`;
    if (allies.length) h += `<div class="pos">동맹: ${esc(allies.join('·'))}</div>`;
    h += `<div class="btns"><button class="go" data-act="sel-go">이 가문으로 시작</button></div>`;
    h += `<label class="chk"><input type="checkbox" id="optHist" ${MAIN.optHist === false ? '' : 'checked'}> 사실 사건을 일으킨다(에이로쿠의 변·몰타 포위 등)</label>`;
    h += `</div></div>`;
    $('selDetail').innerHTML = h;
  };
  MAIN.hoverFac = function (id, fly) {
    const S = MAIN.preview;
    S.player = id;
    R.buildTerritory(S);
    const f = S.factions[id];
    if (fly && f) {
      // 左の一覧と右下の説明に隠れないところへ
      const GR = TT.GRAPH, z = f.reg === 'jp' ? 24 : 13;
      const px = (470 + Math.max(700, R.vw - 580)) / 2, py = Math.min(R.vh * 0.38, R.vh - 520);
      R.flyTo(GR.nx[f.cap] + (R.vw / 2 - px) / z, GR.ny[f.cap] + (R.vh / 2 - py) / z, z);
    }
  };
  A['sel-reg'] = (d) => {
    MAIN.selRegion = d.r;
    const S = MAIN.preview;
    const first = Object.keys(TT.FACTIONS).filter(id => TT.FACTIONS[id][7] === d.r && S.factions[id].alive).sort((a, b) => (a === 'oda' ? -1 : 0) || TT.FACTIONS[a][6] - TT.FACTIONS[b][6])[0];
    MAIN.selFac = first; MAIN.drawSelect(); MAIN.hoverFac(first, true);
  };
  A['sel-fac'] = (d) => { MAIN.selFac = d.f; MAIN.drawSelect(); MAIN.hoverFac(d.f, true); };
  A['sel-go'] = () => {
    const el = document.getElementById('optHist');
    MAIN.optHist = el ? el.checked : true;
    MAIN.start(MAIN.selFac, { history: MAIN.optHist });
  };

  // ---------- 始める ----------
  MAIN.start = function (fid, opt) {
    const S = W.newGame(fid, { seed: (Date.now() % 100000) + 1 });
    S.settings.history = !opt || opt.history !== false;
    MAIN.enter(S);
    const f = S.factions[fid];
    const ru = W.rulerOf(S, fid);
    UI.news([{ h: `${W.dateStr(S.turn)}. ${esc(f.n)}의 당주, ${esc(ru ? ru.n : '')}.` }, { h: '<span class="dim">도시나 군대를 클릭해 명령하고, 오른쪽 아래의 「계절 진행」으로 시간이 흐른다.</span>' }]);
    UI.queue = [() => MAIN.intro(S)];
    UI.nextPop();
  };
  MAIN.enter = function (S) {
    UI.S = S; R.noArmies = false; R.slack = 0;
    $('title').classList.add('hide');
    $('select').classList.add('hide');
    $('game').classList.remove('hide');
    W.updateStats(S);
    for (const fid in S.factions) { const f = S.factions[fid]; if (f.alive) { E.invalidate(f); f._budget = E.budget(S, f); } }
    R.buildTerritory(S);
    R.sel = null; R.fx = []; R.anim = null;
    const f = S.factions[S.player];
    const GR = TT.GRAPH;
    R.cam.x = GR.nx[f.cap]; R.cam.y = GR.ny[f.cap]; R.cam.z = f.reg === 'jp' ? 34 : 26; R.clampCam();
    UI.refresh();
  };
  MAIN.intro = function (S) {
    const f = S.factions[S.player];
    const ru = W.rulerOf(S, S.player);
    const tips = f.reg === 'jp'
      ? ['먼저 이웃 나라를 공격해 성을 늘리자. 전쟁 중인 상대의 성으로 군대를 움직이면 포위해 공격한다.', '대장간에서 철포를 만들고 시장에서 금을 벌자. 금이 있으면 용병도 모을 수 있다.', '작은 가문은 이쪽 군대가 가까이 있으면 신속을 받아들이기 쉽다(외교).', '일본을 통합하면 바다를 넘어 대륙이나 남쪽 바다로.']
      : ['도시를 클릭하면 시설을 짓거나 병사를 모을 수 있다.', '군대를 고르고 목적지 도시를 오른쪽 클릭하면 움직인다. 적의 성이면 포위해 공격한다.', '교역로를 맺으면 금과 문물(기술), 특산품을 얻는다.', '큰 나라는 내정이나 군사를 가신에게 맡길(위임) 수도 있다.'];
    UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>${W.year(S.turn)}년 봄 ― ${esc(f.n)}</h2><p>${esc(f.d || '')}</p><ul class="tips">${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul><div class="btns"><button data-act="close-modal">시작</button></div></div></div>`, 'mid');
  };

  // ---------- 保存 ----------
  MAIN.save = function (slot) {
    const S = UI.S;
    if (!S) return;
    try {
      const txt = W.save(S);
      localStorage.setItem(KEY + slot, txt);
      localStorage.setItem(KEY + slot + '_meta', JSON.stringify({ fac: S.factions[S.player].n, date: W.dateStr(S.turn), cities: S.factions[S.player].stat.cities, at: Date.now() }));
      return true;
    } catch (e) { UI.toast('저장하지 못했다: ' + e.message, true); return false; }
  };
  MAIN.load = function (slot) {
    const txt = localStorage.getItem(KEY + slot);
    if (!txt) return;
    const S = W.load(txt);
    MAIN.enter(S);
    UI.news([{ h: `${W.dateStr(S.turn)}부터 다시 시작했다.` }]);
    UI.closeModal();
  };
  MAIN.loadMenu = function (fromTitle) {
    const slots = ['auto', 's1', 's2', 's3'];
    let h = `<h2>${fromTitle ? '이어하기' : '저장과 불러오기'}</h2><div class="saves">`;
    for (const s of slots) {
      const m = JSON.parse(localStorage.getItem(KEY + s + '_meta') || 'null');
      h += `<div class="save"><b>${s === 'auto' ? '자동 저장' : '기록 ' + s.slice(1)}</b><span>${m ? esc(m.fac) + ' · ' + esc(m.date) + ' · ' + m.cities + '도시' : '<span class="dim">없음</span>'}</span>`;
      if (m) h += `<button class="sm" data-act="ld" data-s="${s}">불러오기</button>`;
      if (!fromTitle && s !== 'auto') h += `<button class="sm" data-act="sv" data-s="${s}">여기에 저장</button>`;
      h += `</div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'small');
  };
  A['ld'] = (d) => MAIN.load(d.s);
  A['sv'] = (d) => { if (MAIN.save(d.s)) { UI.toast('저장했다'); MAIN.loadMenu(false); } };
  A['dlg-menu'] = () => {
    const s = UI.settings;
    UI.openModal(`<h2>메뉴</h2>
      <div class="btns col"><button data-act="dlg-saves">저장과 불러오기</button><button data-act="t-help">하는 법</button><button data-act="ask-title">타이틀로 돌아가기</button></div>
      <div class="sec">설정</div>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="sound" ${s.sound ? 'checked' : ''}> 효과음</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="music" ${s.music ? 'checked' : ''}> 음악</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="battles" ${s.battles ? 'checked' : ''}> 아군 전투 알림을 띄운다</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="fast" ${s.fast ? 'checked' : ''}> 계절의 움직임을 빠르게 보인다</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="autosave" ${s.autosave ? 'checked' : ''}> 계절마다 자동 저장</label>
      <p class="dim small">키: Space 계절 진행 · A 다음 군대 · M 이동 · F 본거지로 · Esc 취소 · 휠로 확대/축소, 드래그로 이동</p>`, 'small');
  };
  A['dlg-saves'] = () => MAIN.loadMenu(false);
  A['ask-title'] = () => UI.confirm('타이틀로 돌아가시겠습니까?(자동 저장에서 다시 시작할 수 있다)', () => { MAIN.save('auto'); MAIN.title(); });
  A['opt'] = (d, el) => { UI.settings[d.k] = el.checked; MAIN.saveSettings(); if (d.k === 'music' && TT.AU) TT.AU.music(el.checked); };
  MAIN.saveSettings = () => { try { localStorage.setItem(KEY + 'settings', JSON.stringify(UI.settings)); } catch (e) { /* 保存できない環境 */ } };
  MAIN.loadSettings = () => { try { Object.assign(UI.settings, JSON.parse(localStorage.getItem(KEY + 'settings') || '{}')); } catch (e) { /* 既定のまま */ } };

  // ---------- 遊び方 ----------
  MAIN.help = function () {
    UI.openModal(`<h2>하는 법</h2><div class="help">
      <div><b>계절 진행</b><p>한 수는 한 계절(3개월). 명령을 내면 오른쪽 아래 버튼(Space)으로 시간이 흐르고, 모든 세력이 동시에 움직인다.</p></div>
      <div><b>도시</b><p>클릭하면 패가 열린다. 빈 구획에 시설을 지으면 지도의 도시 주변에 시설이 늘고 마을이 커진다. 병사와 배도 여기서 모은다.</p></div>
      <div><b>군대</b><p>군대 깃발을 클릭해 고르고 목적지를 오른쪽 클릭(또는 「이동」). 전쟁 중인 상대의 성에 도착하면 포위하고, 성방어를 무너뜨려 함락한다. 병력이 많으면 성이 항복한다.</p></div>
      <div><b>바다</b><p>항구에서 배를 만들면 군대는 바다를 건널 수 있다. 외양(인도양 밖·대서양·태평양)에는 갤리온 같은 외양선이 필요하다.</p></div>
      <div><b>교역·문물·산물</b><p>시장이나 항구에서 교역로를 맺으면 금과 상대 문화권의 문물(기술), 특산품을 얻는다. 산물을 모을수록 나라가 부유해진다.</p></div>
      <div><b>외교</b><p>선물·동맹·화목·선전·신속 요구. 가까이에 대군이 있으면 소국은 신속하기 쉽다. 신속국은 3년 후에 병합할 수 있다.</p></div>
      <div><b>인물</b><p>인물은 나이를 먹고, 세상을 떠나면 후계자가 가문을 잇는다. 어린 당주에게는 후견이 붙는다. 대장과 성주의 능력이 전쟁과 내정을 좌우한다.</p></div>
      <div><b>목표</b><p>세계의 모든 도시를 아국이나 신속국으로 하면 세계 통일. 상락·천하 통일·바다를 넘어 등의 공업은 이정표이고, 이뤄도 게임은 계속된다.</p></div>
    </div><div class="btns"><button data-act="close-modal">닫기</button></div>`, 'mid');
  };

  if (typeof window !== 'undefined') window.addEventListener('load', () => MAIN.boot());
})(typeof window !== 'undefined' ? window : globalThis);
