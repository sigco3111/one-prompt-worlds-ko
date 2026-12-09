// REALMFORGE III — GROWTH / 全体の進行(タイトル·時間·入力·できごとの演出·保存)
(function (root) {
  'use strict';
  const D = root.RF3_DATA, W = root.RF3_WORLD, Sim = root.RF3_SIM, R = root.RF3_RENDER, U = root.RF3_UI, A = root.RF3_AUDIO, IC = root.RF3_ICONS;
  const SAVE_KEY = 'rf3_save_v1', SET_KEY = 'rf3_settings_v1', BOOT_KEY = 'rf3_boot';
  const SPEEDS = [0, 1, 2, 4];
  const qs = new URLSearchParams(root.location.search);
  const NOSAVE = qs.has('nosave');
  const $ = (id) => document.getElementById(id);
  const gi = (g) => IC.img(g, '');

  const G = {
    S: null, mode: 'title', speed: 1, lastSpeed: 1, modalOpen: false, photoMode: false,
    settings: { shadow: true }, nightGoal: 0, night: 0, ending: null, saveT: 20
  };

  // ---- 設定 ----
  function loadSettings() {
    try {
      const o = JSON.parse(localStorage.getItem(SET_KEY) || '{}');
      if (o.bgm != null) A.bgmVol = o.bgm;
      if (o.se != null) A.seVol = o.se;
      if (o.on != null) A.on = o.on;
      if (o.shadow != null) G.settings.shadow = o.shadow;
    } catch (e) { /* 設定なし */ }
  }
  G.saveSettings = function () {
    try { localStorage.setItem(SET_KEY, JSON.stringify({ bgm: A.bgmVol, se: A.seVol, on: A.on, shadow: G.settings.shadow })); } catch (e) { /* 保存できない */ }
  };

  // ---- 保存 ----
  function hasSave() { try { return !NOSAVE && !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
  G.save = function () {
    if (NOSAVE || !G.S || G.mode === 'title') return;
    try { localStorage.setItem(SAVE_KEY, Sim.save(G.S)); } catch (e) { console.warn('저장할 수 없습니다', e); }
  };

  // ---- はじまり ----
  function boot() {
    loadSettings();
    R.init($('view'));
    R.setShadows(G.settings.shadow);
    G.S = Sim.create(1);
    U.init(G, A);
    addEventListener('resize', () => R.resize());
    bindInput();
    const b = sessionStorage.getItem(BOOT_KEY);
    sessionStorage.removeItem(BOOT_KEY);
    if (b === 'new') G.newGame(true);
    else if (b === 'continue' && hasSave()) G.continueGame();
    else showTitle();
    requestAnimationFrame(loop);
  }
  function showTitle() {
    G.mode = 'title';
    document.body.classList.add('intitle');
    const cont = hasSave();
    $('title').innerHTML =
      '<div class="tbox"><div class="tl1">REALMFORGE III</div><div class="tl2">GROWTH</div>' +
      '<div class="tl3">골짜기의 작은 마을을 왕도로.</div>' +
      '<div class="tbtn">' + (cont ? '<button data-t="cont" class="main">이어하기</button>' : '') +
      '<button data-t="new"' + (cont ? '' : ' class="main"') + '>처음부터</button><button data-t="help" class="ghost">플레이 방법</button></div>' +
      '<div class="tnote">마우스와 키보드로 플레이합니다. 소리가 납니다. </div></div>';
    $('title').classList.remove('hidden');
    R.camFocus(2, 2, 62, true);
  }
  $('title').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    A.se('click');
    const t = b.dataset.t;
    if (t === 'help') { U.help(); return; }
    if (t === 'new') {
      if (hasSave() && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '지금 거리를 지우고 처음부터'; return; }
      G.newGame(false);
    }
    if (t === 'cont') G.continueGame();
  });
  function enterPlay() {
    G.mode = 'play';
    document.body.classList.remove('intitle');
    $('title').classList.add('hidden');
    U.modal(null);
    U.buildCards(true);
    G.setSpeed(1);
  }
  G.newGame = function (fromReload) {
    // 一度でも遊んだ画面は描き直しが要るので, 読み込みし直す
    if (G.played && !fromReload) { sessionStorage.setItem(BOOT_KEY, 'new'); location.reload(); return; }
    const seed = +(qs.get('seed') || 0) || (1 + Math.floor(Math.random() * 99999));
    G.S = Sim.create(seed);
    if (!NOSAVE) try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* なし */ }
    G.played = true;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    enterPlay();
    R.camFocus(1.5, 3, 95, true);
    R.camFocus(1.5, 3, 24);
    U.banner(D.TOWN_NAME, '골짜기 한가운데의 작은 마을. 여기서 당신의 거리가 시작된다');
  };
  G.continueGame = function () {
    if (G.played) { sessionStorage.setItem(BOOT_KEY, 'continue'); location.reload(); return; }
    try { G.S = Sim.load(localStorage.getItem(SAVE_KEY)); }
    catch (e) { console.error(e); U.toast('저장 데이터를 읽지 못했습니다. 처음부터 시작합니다', 'warn'); G.newGame(true); return; }
    G.played = true;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    revealFromState(G.S, true);
    enterPlay();
    R.camFocus(1.5, 3, 28, true);
    if (G.S.flags.victory) { A.setMode('fest'); }
    else if (G.S.dragon && G.S.dragon.st === 'battle') A.setMode('battle');
    U.toast('어서 오세요. ' + Sim.calendar(G.S).year + '년차 ' + Sim.calendar(G.S).name + '부터');
  };
  G.toTitle = function () { sessionStorage.removeItem(BOOT_KEY); location.reload(); };

  function revealFromState(S, instant) {
    if (S.flags.market) for (const r of ['west', 'south', 'eastNear', 'ne']) R.reveal(r, instant);
    if (S.cities.celes.rev) R.reveal('east', instant);
    if (S.cities.astra.rev) R.reveal('neFar', instant);
  }

  // ---- 速さ ----
  G.setSpeed = function (k) {
    if (k > 0) G.lastSpeed = k;
    G.speed = k;
    document.body.classList.toggle('paused', k === 0);
    U.refreshCtrl();
  };
  // 街へもどる(向きもはじめにもどす: 城が手前に来て街を隠さないように)
  G.home = function () { R.camFocus(1.5, 3, 24); R.camYaw(0.35); };

  // ---- 見に行く ----
  G.focus = function (w) {
    if (!w) return;
    const S = G.S;
    U.setTool(null);
    if (w.kind === 'city') {
      const P = W.CITY_POS[w.id];
      const c = S.cities[w.id];
      if (!c.rev) return;
      R.camFocus(P.x, P.z + 3, 58);
      U.select(w);
      return;
    }
    const p = R.posOf(S, w);
    if (w.kind === 'building') {
      const b = S.b.find((o) => o.id === w.id);
      if (b) R.camFocus(b.i + b.w / 2, b.j + b.h / 2 + 2, Math.min(R.cam.goal.dist, 26));
    } else if (p) R.camFocus(p.x, p.z + 3, w.kind === 'dragon' ? 70 : w.kind === 'castle' ? Math.min(R.cam.goal.dist, 26) : Math.max(28, Math.min(R.cam.goal.dist, 50)));
    U.select(w);
  };
  G.focusDream = function (f) {
    if (!f) return;
    const S = G.S;
    if (f.card) {
      const st = Sim.cardState(S, f.card);
      U.select(null);
      if (st.open) { U.setTool(f.card); S.flags['seen_' + f.card] = 1; if (R.cam.goal.dist > 45) G.home(); }
      else U.toast(st.why || '아직 지을 수 없다', 'warn');
      return;
    }
    if (f.city) return G.focus({ kind: 'city', id: f.city, recv: f.recv });
    if (f.castle) return G.focus({ kind: 'castle' });
    if (f.bridge) return G.focus({ kind: 'bridge' });
    if (f.threat) return G.focus({ kind: 'threat', id: f.threat });
    if (f.dragon) return G.focus({ kind: 'dragon' });
    if (f.hall) { const h = S.b.find((b) => b.type === 'hall'); if (h) G.focus({ kind: 'building', id: h.id }); }
  };
  G.onAction = function () { G.save(); };

  // ---- 眺める(表示を消す) ----
  G.photo = function (on) {
    G.photoMode = on;
    document.body.classList.toggle('photo', on);
    if (R.townEdge) R.townEdge.visible = !on;
    if (on) { U.setTool(null); U.select(null); U.tip(null); U.toast('둘러보기 모드: P 또는 Esc로 돌아가기'); }
  };
  G.toggleNight = function () { G.nightGoal = G.nightGoal > 0.5 ? 0 : 0.92; };
  G.freePlay = function () {
    U.modal(null);
    G.setSpeed(1);
    U.toast('거리는 앞으로도 계속된다. 밤의 등불(☾)이나 둘러보기 모드(P)로 키운 거리를 즐기자', 'big');
  };

  // ---- できごとを演出に ----
  let coinT = 0, coinN = 0;
  function bpos(S, id) { return R.posOf(S, { kind: 'building', id }); }
  function cityPos(id) { return R.posOf(G.S, { kind: 'city', id }); }
  const cname = (id) => Sim.cityDef(id).name;
  const seenLvl = {};
  function handle(S, e) {
    switch (e.type) {
      case 'place': {
        const p = bpos(S, e.id);
        if (p) R.burst('dust', p.x, p.y - 1, p.z, 10);
        break;
      }
      case 'built': {
        const p = bpos(S, e.id);
        if (p) R.burst('sparkle', p.x, p.y, p.z, 14);
        A.se('built');
        if (!['house', 'field', 'woodcut'].includes(e.bt)) U.toast(gi(D.B[e.bt].gift ? 'gift' : 'house') + '「' + D.B[e.bt].name + '」 완공', '', { kind: 'building', id: e.id });
        if (e.bt === 'market' && S.b.filter((b) => b.type === 'market').length === 1) U.banner('시장 완공', '떠돌이 상인이 오가기 시작하고, 골짜기 주변이 보이기 시작했다');
        G.save();
        break;
      }
      case 'demolish': break;
      case 'arrive': {
        if (e.home) {
          if (e.g && e.n) {
            U.floater(R.posOf(S, { kind: 'plaza' }), gi(e.g) + '+' + Math.floor(e.n), 'good');
            A.se('coins');
          }
        } else {
          const p = bpos(S, e.id);
          if (p && R.cam.dist < 60) U.floater(p, gi('pop') + '+1', 'pop');
        }
        break;
      }
      case 'leave': { const p = bpos(S, e.id); if (p) U.floater(p, gi('pop') + '−1', 'neg'); break; }
      case 'upgrade': {
        const p = bpos(S, e.id);
        if (p) { R.burst('sparkle', p.x, p.y, p.z, 18); U.floater(p, '「' + D.HOUSE[e.lvl].name + '」(으)로', 'up'); }
        A.se('upgrade');
        if (!seenLvl[e.lvl] && !S.flags['lvl' + e.lvl]) {
          S.flags['lvl' + e.lvl] = S.t;
          const msg = { 2: '시장과 빵 덕분에 오두막이 목조 가옥으로. 더 많이 살 수 있게 되었다', 3: '예배당과 천 덕분에 석조 가옥으로. 거리 풍경이 달라지고 있다', 4: '성벽의 보호를 받고 도구가 갖춰진 저택이 섰다' }[e.lvl];
          U.banner('첫 「' + D.HOUSE[e.lvl].name + '」', msg);
        }
        seenLvl[e.lvl] = 1;
        break;
      }
      case 'down': {
        const b = S.b.find((o) => o.id === e.id);
        U.toast(gi('warn') + '집이 「' + D.HOUSE[e.lvl].name + '」(으)로 되돌아갔다' + (b && b.why ? '(' + b.why + ')' : ''), 'warn', { kind: 'building', id: e.id });
        break;
      }
      case 'newGood':
        U.toast(gi(e.g) + '새 물품 「' + D.GOODS[e.g].name + '」이(가) 거리에 도착했다', 'good');
        A.se('gift');
        U.buildCards(true);
        break;
      case 'trade': {
        const p = cityPos(e.city);
        if (p && R.cam.dist > 40) U.floater(p, gi(e.g) + '→' + gi(e.rg), 'trade');
        break;
      }
      case 'tradeFail': U.toast(gi('caravan') + cname(e.city) + ': ' + e.why, 'warn', { kind: 'city', id: e.city }); break;
      case 'robbed': U.toast(gi('bandit') + '도적에게 짐을 빼앗겼다(' + D.GOODS[e.g].name + ' ' + Math.floor(e.n) + ')', 'warn', { kind: 'threat', id: 'bandit' }); A.se('warn'); break;
      case 'met': U.toast(gi('heart') + cname(e.city) + '와(과) 안면을 텄다', 'good'); break;
      case 'routeOpen': {
        U.floater(R.posOf(S, { kind: 'plaza' }), gi('caravan') + '출발', 'trade');
        break;
      }
      case 'friend':
        if (e.lv >= 2) { U.banner(cname(e.city) + ' ' + D.FRIEND[e.lv].name + ' 단계', e.lv >= 3 ? (G.S.dragon ? '용과의 싸움에서 이 마을이 가세해 준다' : '만일의 경우 이 마을이 병력을 내준다') : '우호의 표시로 선물이 도착한다'); A.se('fanfare'); }
        break;
      case 'gift':
        U.toast(gi('gift') + cname(e.city) + ' 선물 「' + D.B[e.bt].name + '」. 아래 카드에서 원하는 곳에 놓을 수 있다', 'big');
        A.se('gift');
        U.buildCards(true);
        break;
      case 'proj': {
        U.banner(cname(e.city) + '의 「' + e.name + '」 완성', e.gives + (e.helped ? ' — 하르네의 짐이 도움이 되었다' : ''));
        // 町の姿も変わるので, 見に行ける知らせを残す
        U.toast(cname(e.city) + '에 「' + e.name + '」 완공', 'good', { kind: 'city', id: e.city });
        A.se('fanfare');
        const p = cityPos(e.city);
        if (p) R.burst('sparkle', p.x, p.y - 2, p.z, 40);
        G.save();
        break;
      }
      case 'cityEvent':
        U.toast(gi(e.kind) + cname(e.city) + (e.kind === 'rush' ? ' 급히 「' + D.GOODS[e.g].name + '」 구함(가치 2배)' : ' 「' + D.GOODS[e.g].name + '」 저렴(지금만)'), 'good', { kind: 'city', id: e.city });
        break;
      case 'toll': {
        coinN += e.n;
        if (coinT <= 0) {
          coinT = 0.4;
          U.floater(R.posOf(S, { kind: 'plaza' }), gi('gold') + '+' + Math.round(coinN), 'gold');
          coinN = 0;
          A.se('coin');
        }
        break;
      }
      case 'castleStart': case 'bridgeStart': A.se('place'); break;
      case 'castle': {
        U.banner('언덕의 성: 「' + e.name + '」', D.CASTLE[e.stage - 1].desc);
        A.se('rank');
        G.save();
        if (e.stage === 3) setTimeout(() => { U.toast(gi('dragon') + '북쪽 회관산에서 무언가가 움직였다…', 'warn', { kind: 'castle' }); A.se('roar'); }, 4200);
        break;
      }
      case 'bridge': U.banner('협곡의 다리가 고쳐졌다', '동쪽 가도가 이어지고 바닷가 항구 마을이 보이기 시작했다'); A.se('fanfare'); G.save(); break;
      case 'reveal': {
        const regs = [];
        if (e.ids.includes('liefel')) regs.push('west', 'south', 'eastNear', 'ne');
        if (e.ids.includes('celes')) regs.push('east');
        if (e.ids.includes('astra')) regs.push('neFar');
        for (const r of regs) R.reveal(r, false);
        A.se('reveal');
        if (!G.photoMode && !U.tool) R.camFocus(R.cam.goal.tx, R.cam.goal.tz, Math.max(R.cam.goal.dist, 115));
        break;
      }
      case 'threat':
        U.toast(gi('bandit') + '하든으로 가는 남쪽 가도에 도적단이 나타났다! 상단의 짐을 빼앗긴다', 'warn', { kind: 'threat', id: e.tid });
        A.se('warn');
        break;
      case 'dispatch': U.toast(gi('shield') + '출진!', ''); break;
      case 'fight': A.se('clash'); setTimeout(() => A.se('clash'), 450); setTimeout(() => A.se('clash'), 1000); break;
      case 'win': {
        const T = D.THREATS[e.tid];
        U.banner('승리!', T.name + ' 격퇴' + (e.tid === 'troll' ? '. 고개 너머로 호수의 도시가 보인다' : '. 가도에 평화가 돌아왔다'));
        A.se('win');
        G.save();
        break;
      }
      case 'trainStart': break;
      case 'knight': U.toast(gi('knight') + '기사가 합류했다(' + e.n + '명)', 'good'); A.se('fanfare'); break;
      case 'dragonWake':
        U.banner('잿빛 용이 깨어났다', '골짜기의 밭과 공사가 불탄다. 수비를 굳히고 맞아 싸우자', 'foe');
        A.se('roar');
        G.save();
        break;
      case 'dragonFire':
        if (e.kind === 'town') {
          const b = S.b.find((o) => o.id === e.ids[0]);
          if (b) R.dragonSwoop(b.i + 0.5, b.j + 0.5);
          U.toast(gi('dragon') + '용이 밭을 불태웠다! 한동안 밀을 수확할 수 없다', 'warn', b ? { kind: 'building', id: b.id } : null);
        } else {
          const P = W.CITY_POS[e.city];
          R.dragonSwoop(P.x, P.z);
          U.toast(gi('dragon') + '용이 ' + cname(e.city) + '의 공사를 불태웠다', 'warn', { kind: 'city', id: e.city });
        }
        A.se('roar');
        break;
      case 'dragonBattle':
        U.banner('용과의 싸움', (e.allies && e.allies.length ? e.allies.map(cname).join('·') + '의 병력도 달려왔다' : '성과 기사로 맞아 싸운다'), 'foe');
        A.setMode('battle');
        R.camFocus(W.CASTLE_HILL.x, W.CASTLE_HILL.z + 6, 48);
        U.select(null);
        break;
      case 'victory': startEnding(S); break;
      case 'rank':
        if (e.rank < 4) {
          U.banner(D.TOWN_NAME + ' 「' + D.RANKS[e.rank].name + '」 승격', rankSub(e.rank));
          A.se('rank');
          R.burst('firework', W.PLAZA.x, 10, W.PLAZA.z, 50);
          G.save();
        }
        break;
    }
  }
  function rankSub(k) {
    return ['', '사람이 모여 마을다워졌다', '시장이 북적여 읍이라 불리게 되었다', '예배당과 성벽. 골짜기의 도시 중 하나로 꼽힌다'][k] || '';
  }

  // ---- 終わりの演出 ----
  function startEnding(S) {
    G.ending = { t: 0, shown: false, fw: 0 };
    A.setMode('fest');
    A.se('victory');
    G.nightGoal = 0.88;
    U.banner('잿빛 용을 물리쳤다', '하르네는 골짜기의 「왕도」가 되었다');
    R.camFocus(3, 2, 58);
    G.save();
  }
  function endingFrame(dt) {
    const E = G.ending;
    if (!E) return;
    E.t += dt;
    E.fw -= dt;
    if (E.t < 22 && E.fw <= 0) {
      E.fw = 0.35 + Math.random() * 0.4;
      const x = W.PLAZA.x + (Math.random() - 0.5) * 18, z = W.PLAZA.z + (Math.random() - 0.5) * 14;
      const cols = [0xffd54a, 0xff7a8a, 0x8fd6e8, 0xb98cf0, 0xffffff];
      R.burst('firework', x, 12 + Math.random() * 6, z, 60, cols[Math.floor(Math.random() * cols.length)]);
      if (Math.random() < 0.6) A.se('firework');
    }
    if (!E.shown && E.t > 8) { E.shown = true; showEndingModal(G.S); }
    if (E.t > 24) G.ending = null;
  }
  function showEndingModal(S) {
    const cal = Sim.calendar(S);
    const lv = [0, 0, 0, 0, 0];
    for (const b of S.b) if (b.type === 'house' && b.done) lv[b.lvl]++;
    const friends = D.CITIES.filter((c) => S.cities[c.id].flv >= 2).map((c) => c.name);
    const projs = D.CITIES.reduce((n, c) => n + S.cities[c.id].pk, 0);
    // 結末のあとに続けられること(眺めて楽しむための目当て)
    const left = [];
    if (S.castle.stage < 4) left.push('성의 4단계 「' + D.CASTLE[3].name + '」');
    const nf = D.CITIES.filter((c) => S.cities[c.id].flv < 3).length;
    if (nf) left.push('맹우가 되지 않은 마을 ' + nf + '곳');
    const lvTop = lv[4] ? 0 : 1;
    if (lvTop) left.push('「' + D.HOUSE[4].name + '」');
    if (!Sim.count(S, 'statue')) left.push('영웅상');
    left.push('밤의 등불(N)·둘러보기 모드(P)');
    U.modal('<h2 class="end">왕도 하르네</h2>' +
      '<p class="endp">골짜기 한가운데의 작은 마을이 용을 물리칠 만한 도시가 되었습니다. <br>' + (S.castle.stage >= 4 ? '성 꼭대기에 왕관의 등불이 켜지고, ' : '언덕의 성에는 깃발이 휘날리고, ') + '주변 마을에서도 사람들이 모여듭니다. </p>' +
      '<table class="sum">' +
      '<tr><td>걸린 시간</td><td>' + cal.year + '년째 ' + cal.name + '(' + Math.floor(S.t) + '일)</td></tr>' +
      '<tr><td>인구</td><td>' + S.pop + '명</td></tr>' +
      '<tr><td>집</td><td>' + [4, 3, 2, 1].filter((l) => lv[l]).map((l) => D.HOUSE[l].name + ' ' + lv[l]).join('·') + '</td></tr>' +
      '<tr><td>상단 왕복</td><td>' + S.st.trips + '회</td></tr>' +
      '<tr><td>도운 공사</td><td>' + projs + '개</td></tr>' +
      '<tr><td>우호 마을</td><td>' + (friends.join('·') || '—') + '</td></tr>' +
      '<tr><td>통행료</td><td>금화 ' + Math.floor(S.st.tolls) + '</td></tr>' +
      '</table>' +
      (left.length ? '<p class="endp small">아직 할 수 있는 일: ' + left.join('·') + '</p>' : '') +
      '<p class="dim">플레이해 주셔서 감사합니다. 마을은 이어서 계속할 수 있습니다. </p>' +
      '<div class="foot col"><button data-m="free">마을을 바라보며 계속하기</button><button data-m="title" class="ghost">타이틀로</button></div>', 'ending');
  }

  // ---- 入力 ----
  const keys = {};
  let drag = null, hoverT = 0, lastMouse = { x: 0, y: 0 }, hoverCell = null;
  function bindInput() {
    const cv = $('view');
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('mousedown', (e) => {
      A.start();
      drag = { b: e.button, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    });
    addEventListener('mousemove', (e) => {
      lastMouse = { x: e.clientX, y: e.clientY };
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
        if (drag.moved) {
          if (drag.b === 0 || drag.b === 1) R.camPan(dx, dy);
          else if (drag.b === 2) R.camRotate(-dx * 0.006);
        }
        drag.x = e.clientX; drag.y = e.clientY;
        return;
      }
      if (e.target !== cv) return;
      hoverT = 0; // 次のフレームで調べる
      hoverDirty = true;
    });
    addEventListener('mouseup', (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (d.moved || e.target !== cv) return;
      if (d.b === 0) clickAt(e.clientX, e.clientY);
      if (d.b === 2) { if (U.tool) U.setTool(null); else if (U.sel) U.select(null); }
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      R.camZoom(e.deltaY > 0 ? 1.13 : 1 / 1.13, e.clientX, e.clientY);
    }, { passive: false });
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (G.mode !== 'play') { if (k === 'escape' && G.modalOpen) U.modal(null); return; }
      if (k === 'escape') {
        if (G.photoMode) G.photo(false);
        else if (G.modalOpen) U.modal(null);
        else if (U.tool) { U.setTool(null); G.cancelT = performance.now(); }
        else if (U.sel) { U.select(null); G.cancelT = performance.now(); }
        // 置いた直後や, 閉じた直後に続けて押したときは, メニューを開かない
        else if (performance.now() - (G.cancelT || 0) > 1500) U.menu();
        e.preventDefault();
        return;
      }
      if (G.modalOpen) return;
      if (k === ' ') { G.setSpeed(G.speed === 0 ? G.lastSpeed : 0); e.preventDefault(); }
      if (k === '1' || k === '2' || k === '3') G.setSpeed(+k);
      if (k === 'h') U.help();
      if (k === 'm') { A.setOn(!A.on); G.saveSettings(); U.refreshCtrl(); }
      if (k === 'p') G.photo(!G.photoMode);
      if (k === 'n') G.toggleNight();
      if (k === 'home') G.home();
      if (k === 'q') R.camRotate(0.35);
      if (k === 'e') R.camRotate(-0.35);
    });
    addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; drag = null; });
  }
  let hoverDirty = false;
  function cellAt(mx, my, type) {
    const g = R.pickGround(mx, my);
    if (!g) return null;
    const B = D.B[type];
    return { i: Math.floor(g.x - B.w / 2 + 0.5), j: Math.floor(g.z - B.h / 2 + 0.5) };
  }
  function clickAt(mx, my) {
    const S = G.S;
    if (G.mode !== 'play' || G.modalOpen) return;
    if (G.photoMode) { G.photo(false); return; }
    if (U.tool) {
      const c = cellAt(mx, my, U.tool);
      if (!c) return;
      const t = U.tool;
      const r = Sim.place(S, t, c.i, c.j);
      // 置けないときは, 理由を知らせる(指したときの説明を見ていなくてもわかるように)
      if (!r.ok) { A.se('error'); U.toast((r.spot ? '놓을 수 없음: ' : '') + r.why, 'warn'); return; }
      A.se('place');
      // 続けて置ける(家·畑). 贈り物と1つきりの建物は札を戻す
      const B = D.B[t];
      if (B.gift || (B.max && Sim.count(S, t) >= B.max) || !Sim.canPay(S, Sim.cost(S, t)) || !['house', 'field', 'woodcut'].includes(t)) {
        U.setTool(null); G.cancelT = performance.now();
        // 1つずつ置く建物は, 置いたものの札を開く(建つまでの日数が見える)
        if (!['house', 'field', 'woodcut'].includes(t)) U.select({ kind: 'building', id: r.b.id });
      }
      else { R.showPlacement(S, t); hoverDirty = true; }
      U.buildCards(true);
      return;
    }
    const p = R.pick(S, mx, my);
    if (!p || p.kind === 'cell' || p.kind === 'ground') { U.select(null); return; }
    A.se('click');
    U.select(p.kind === 'building' ? { kind: 'building', id: p.id } : p);
  }
  function hoverFrame(dt) {
    hoverT -= dt;
    if (!hoverDirty || hoverT > 0 || drag) return;
    hoverDirty = false; hoverT = 0.05;
    const S = G.S, cv = $('view');
    if (G.mode !== 'play' || G.modalOpen || G.photoMode) { cv.style.cursor = ''; return; }
    if (U.tool) {
      const c = cellAt(lastMouse.x, lastMouse.y, U.tool);
      if (!c) { U.tip(null); return; }
      const chk = Sim.canPlace(S, U.tool, c.i, c.j);
      R.hoverPlacement(S, U.tool, c.i, c.j, chk.ok);
      U.placeTip(S, U.tool, c.i, c.j, chk, lastMouse.x, lastMouse.y);
      hoverCell = c;
      cv.style.cursor = chk.ok ? 'pointer' : 'not-allowed';
      return;
    }
    const p = R.pick(S, lastMouse.x, lastMouse.y);
    const sel = p && p.kind !== 'cell' && p.kind !== 'ground';
    cv.style.cursor = sel ? 'pointer' : '';
    if (sel) U.tip(hoverName(S, p), lastMouse.x, lastMouse.y);
    else U.tip(null);
  }
  function hoverName(S, p) {
    if (p.kind === 'building') { const b = S.b.find((o) => o.id === p.id); if (!b) return null; return '<b>' + (b.type === 'house' ? D.HOUSE[b.lvl].name : D.B[b.type].name) + '</b>' + (b.done ? '' : '(짓는 중)') + (b.type === 'house' && b.done ? ' ' + gi('pop') + b.res : ''); }
    if (p.kind === 'city') return '<b>' + Sim.cityDef(p.id).name + '</b> <span class="dim">' + Sim.cityDef(p.id).kind + '</span>';
    if (p.kind === 'castle') return '<b>언덕의 성</b>';
    if (p.kind === 'bridge') return '<b>' + D.BRIDGE.name + '</b>';
    if (p.kind === 'threat') return '<b>' + D.THREATS[p.id].name + '</b>';
    if (p.kind === 'dragon') return '<b>' + D.THREATS.dragon.name + '</b>';
    if (p.kind === 'route') return '<b>상단</b>';
    return null;
  }
  function keyFrame(dt) {
    if (G.mode !== 'play' || G.modalOpen) return;
    let fx = 0, fz = 0;
    if (keys.w || keys.arrowup) fz += 1;
    if (keys.s || keys.arrowdown) fz -= 1;
    if (keys.a || keys.arrowleft) fx -= 1;
    if (keys.d || keys.arrowright) fx += 1;
    if (fx || fz) { R.camMove(fx, fz, dt * 1.1); hoverDirty = true; }
  }

  // ---- 1フレーム ----
  let last = 0, accSave = 0;
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - (last || now)) / 1000));
    last = now;
    frame(dt);
    requestAnimationFrame(loop);
  }
  function frame(dt) {
    const S = G.S;
    if (G.mode === 'title') {
      R.cam.goal.yaw += dt * 0.05;
      Sim.tick(S, dt * 0.6);
      S.ev.length = 0;
    } else if (G.mode === 'play') {
      // G.hold は確認用(時間だけ止めて, 画面と操作は生かす)
      const sp = G.modalOpen || G.hold ? 0 : SPEEDS[G.speed];
      if (sp > 0) Sim.tick(S, dt * sp);
      if (S.ev.length) {
        const evs = S.ev.splice(0);
        for (const e of evs) { try { handle(S, e); } catch (err) { console.error(err); } }
      }
      coinT -= dt;
      accSave += dt;
      if (accSave >= 20) { accSave = 0; G.save(); }
      keyFrame(dt);
      hoverFrame(dt);
      endingFrame(dt);
      if (G.photoMode && !drag) R.cam.goal.yaw += dt * 0.03;
    }
    // 季節·夜
    const cal = Sim.calendar(S);
    R.setSeason(cal.season, cal.frac);
    G.night += (G.nightGoal - G.night) * Math.min(1, dt * 1.2);
    R.setNight(G.night);
    // 音楽
    if (G.mode === 'play' && !G.ending && !(S.dragon && S.dragon.st === 'battle')) A.setMode(S.flags.victory ? 'fest' : 'calm');
    A.tick();
    R.frame(S, dt);
    if (G.mode === 'play') U.frame(dt);
  }

  // ---- 試験用の口 ----
  root.RF3 = {
    G, Sim, R, U, A, D, W,
    frame: (dt) => frame(dt == null ? 1 / 60 : dt),
    days: (n) => { const S = G.S; Sim.tick(S, n); },
    newGame: () => G.newGame(false),
    syncReveal: () => revealFromState(G.S, true),
    handle: (e) => handle(G.S, e),
    shotReady: () => R.ready,
    hold: (on) => { G.hold = !!on; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
