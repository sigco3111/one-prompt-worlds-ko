/*
 * 刃鳴 HANARI — メニューと遊びの流れ
 * タイトル → メニュー → 選択 → 試合 → 結果。アーケード・対戦・刃の巡礼・練習・遊び方・設定。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const U = HN.UI;
  const MN = HN.Menu = {};
  const $ = (s) => document.querySelector(s);
  const KEY = 'hanari_save_v1';

  // ---- 保存 ----
  MN.save = (function () {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    d = Object.assign({ weapons: {}, pilgrim: {}, arcade: {}, oboro: false, opt: { bgm: 0.6, sfx: 0.8, diff: 1, shake: 1, hints: 1 }, played: 0 }, d || {});
    d.opt = Object.assign({ bgm: 0.6, sfx: 0.8, diff: 1, shake: 1, hints: 1 }, d.opt);
    return d;
  })();
  MN.store = function () { try { localStorage.setItem(KEY, JSON.stringify(MN.save)); } catch (e) { /* 保存できない環境 */ } };
  MN.hasWeapon = (id) => { const w = HN.weaponById(id); return !!(w && (w.base || MN.save.weapons[id])); };
  MN.roster = () => HN.ROSTER.concat(MN.save.oboro ? ['oboro'] : []);

  // ---- 画面の部品 ----
  const menu = () => $('#menu');
  function html(h) { menu().innerHTML = h; }
  function esc(s) { return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  function stars(n) { return '◆'.repeat(n) + '◇'.repeat(5 - n); }
  function sfx(n) { if (HN.Audio) HN.Audio.ui(n); }

  MN.cur = null; // 現在の画面 { name, sel, items, ... }

  // ---- 背景の見せ場（メニュー中の 3D）----
  const SC = MN.showcase = { battle: null, views: [], stage: null, t: 0, mode: 'title' };
  MN.setShow = function (p1, p2, stageId, mode) {
    const RD = HN.Render;
    const scene = RD.scene;
    if (HN.Game.cur) HN.Game.endBattle();
    if (SC.stageId !== stageId) {
      for (const v of SC.views) v.dispose();
      SC.views = [];
      for (let i = scene.children.length - 1; i >= 0; i--) scene.remove(scene.children[i]);
      scene.fog = null;
      SC.stage = HN.Stages[stageId].build(scene);
      SC.stageId = stageId;
      HN.FX.init(scene);
    }
    if (!SC.battle || SC.p1 !== p1 || SC.p2 !== p2 || SC.w1 !== MN.w1 || SC.w2 !== MN.w2) {
      for (const v of SC.views) v.dispose();
      SC.views = [];
      const b = new HN.Battle(HN.CHARS[p1], HN.CHARS[p2 || p1], { skipIntro: true, rule: { noTimer: true }, stage: Object.assign({}, HN.Stages[stageId].ring), weaponA: MN.w1 ? HN.weaponById(MN.w1) : null, weaponB: MN.w2 ? HN.weaponById(MN.w2) : null });
      SC.battle = b;
      SC.views = [new HN.FighterView(b.F[0], scene)];
      if (p2) SC.views.push(new HN.FighterView(b.F[1], scene));
      else { b.F[1].pos.set(0, -50, 30); }
      SC.p1 = p1; SC.p2 = p2; SC.w1 = MN.w1; SC.w2 = MN.w2;
    }
    SC.mode = mode || 'title';
    HN.Game.menuRender = MN.renderShow;
  };
  MN.renderShow = function (dt, t) {
    const b = SC.battle;
    if (!b) return;
    SC.t += dt;
    b.step([HN.NOINPUT, HN.NOINPUT]);
    if (!SC.p2) { b.F[1].pos.set(0, 0, 40); }
    for (const v of SC.views) { v.sample(); v.update(dt, t); }
    if (SC.stage && SC.stage.update) SC.stage.update(dt, t);
    HN.FX.update(dt, HN.Render.camera);
    const cam = HN.Render.camera;
    const A = b.F[0], B = b.F[1];
    if (SC.mode === 'title') {
      const a = SC.t * 0.08;
      const mid = new T.Vector3().addVectors(A.pos, B.pos).multiplyScalar(0.5);
      cam.position.set(mid.x + Math.sin(a) * 6.5, 1.6 + Math.sin(SC.t * 0.2) * 0.2, mid.z + Math.cos(a) * 6.5);
      cam.lookAt(mid.x, 1.1, mid.z);
    } else {
      // 選択：1P を左手前に大きく
      const f = A;
      const fw = new T.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw));
      const right = new T.Vector3(-fw.z, 0, fw.x);
      const two = !!SC.p2;
      const base = two ? new T.Vector3().addVectors(A.pos, B.pos).multiplyScalar(0.5) : f.pos.clone();
      const off = two ? fw.clone().multiplyScalar(0).addScaledVector(right, 6.4) : fw.clone().multiplyScalar(3.4).addScaledVector(right, 1.0);
      const p = base.clone().add(off); p.y = two ? 1.25 : 1.25;
      cam.position.lerp(p, Math.min(1, dt * 4));
      const look = base.clone(); look.y = two ? 1.25 : 1.15;
      if (!two) look.addScaledVector(right, -0.75);
      cam.lookAt(look);
    }
  };

  // ============ タイトル ============
  MN.title = function () {
    MN.cur = { name: 'title' };
    HN.UI.hud(false);
    const ids = HN.ROSTER;
    const a = ids[Math.floor(Math.random() * ids.length)];
    let b = ids[Math.floor(Math.random() * ids.length)];
    if (b === a) b = ids[(ids.indexOf(a) + 1) % ids.length];
    MN.w1 = null; MN.w2 = null;
    MN.setShow(a, b, HN.STAGE_ORDER[Math.floor(Math.random() * HN.STAGE_ORDER.length)], 'title');
    html(`<div class="screen" style="background:radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)">
      <div class="titleLogo"><div class="jp">칼날 울림</div><div class="en">HANARI</div><div class="sub">― 종봉의 결투 ―</div></div>
      <div class="press">PRESS ENTER ／ 클릭</div>
      <div class="foot">소리가 납니다　·　키보드 권장(게임패드 지원)　·　ONE PROMPT WORLDS</div></div>`);
    menu().querySelector('.screen').onclick = () => MN.main();
    if (HN.Audio) HN.Audio.music('title');
  };

  // ============ メインメニュー ============
  const MAIN = [
    { id: 'arcade', jp: '아케이드', en: '네 명을 꺾고, 정상의 종지기에게' },
    { id: 'versus', jp: '대전', en: 'CPU와 원하는 조합으로' },
    { id: 'pilgrim', jp: '칼날의 순례', en: '각지의 시련을 이기고 무기를 모은다' },
    { id: 'training', jp: '연습', en: '기술·거리·튕겨내기를 시험한다' },
    { id: 'howto', jp: '플레이 방법', en: '조작과 싸움의 기본' },
    { id: 'options', jp: '설정', en: '음량·난이도' },
  ];
  MN.main = function (sel) {
    if (HN.Audio) HN.Audio.unlock();
    MN.cur = { name: 'main', sel: sel || 0, n: MAIN.length };
    if (!SC.battle) MN.title();
    SC.mode = 'title';
    const items = MAIN.map((m, i) => `<div class="mitem" data-i="${i}">${m.jp}<small>${m.en}</small></div>`).join('');
    const pc = Object.keys(MN.save.weapons).length;
    html(`<div class="screen" style="background:linear-gradient(90deg, rgba(0,0,0,0.7), rgba(0,0,0,0.1) 60%); align-items:flex-start; padding-left:8vw">
      <div class="titleLogo" style="text-align:left"><div class="jp" style="font-size:clamp(48px,7vw,110px)">칼날 울림</div><div class="en" style="padding-left:0">HANARI</div></div>
      <div class="mlist">${items}</div>
      <div class="foot">↑↓ 고르기　<kbd>Enter</kbd>/<kbd>J</kbd> 결정　<kbd>Esc</kbd> 돌아가기　　모은 무기 ${pc} / ${HN.WEAPONS.filter((w) => !w.base).length}</div></div>`);
    MN.mark();
    menu().querySelectorAll('.mitem').forEach((el) => { el.onclick = () => { MN.cur.sel = +el.dataset.i; MN.mark(); MN.ok(); }; el.onmouseenter = () => { MN.cur.sel = +el.dataset.i; MN.mark(); }; });
  };
  MN.mark = function () {
    menu().querySelectorAll('.mitem').forEach((el, i) => el.classList.toggle('sel', i === MN.cur.sel));
  };

  // ============ 選択 ============
  // mode: arcade / versus / training / pilgrim
  MN.select = function (mode, extra) {
    extra = extra || {};
    const R = MN.roster();
    const prev = MN.lastSel || {};
    const st = {
      name: 'select', mode, extra,
      p1: R.includes(prev.p1) ? prev.p1 : R[0], p2: extra.p2 || (R.includes(prev.p2) ? prev.p2 : R[1 % R.length]),
      stage: prev.stage || 'fortress', diff: MN.save.opt.diff, dummy: prev.dummy || 0, row: 0,
    };
    st.w1 = MN.pickWeapon(st.p1, prev.w1);
    MN.cur = st;
    MN.drawSelect();
    if (HN.Audio) HN.Audio.music('select');
  };
  MN.pickWeapon = function (ch, want) {
    const list = HN.WEAPONS.filter((w) => w.ch === ch && MN.hasWeapon(w.id));
    if (want && list.some((w) => w.id === want)) return want;
    return list[0] ? list[0].id : null;
  };
  const DUMMY = ['가만히 서 있기', '가드하기', '세로로 휘둘러 옴', '가로로 휘둘러 옴', 'CPU(검사)'];
  const DIFF = ['견습(쉬움)', '검사(보통)', '달인(어려움)'];
  function rows(st) {
    const r = [{ k: 'p1', label: st.mode === 'versus' || st.mode === 'training' ? '1P' : '전사' }, { k: 'w1', label: '무기' }];
    if (st.mode === 'versus' || st.mode === 'training') r.push({ k: 'p2', label: st.mode === 'training' ? '상대' : 'CPU' });
    if (st.mode === 'versus' || st.mode === 'training') r.push({ k: 'stage', label: '무대' });
    if (st.mode === 'versus') r.push({ k: 'diff', label: '강도' });
    if (st.mode === 'training') r.push({ k: 'dummy', label: '상대의 움직임' });
    r.push({ k: 'go', label: '' });
    return r;
  }
  function infoHtml(id, side, wid) {
    const I = HN.CHAR_INFO[id];
    const w = HN.weaponById(wid);
    return `<div class="info ${side}">
      <div class="ti">${esc(I.title)}　／　${esc(I.from)}</div>
      <div class="nm" style="color:${I.color}">${esc(I.name)}</div><div class="kana">${I.kana}</div>
      <div class="wp">${esc(w ? w.name : I.weapon)}${w && w.note ? `　<span style="opacity:.7;font-size:.85em">${esc(w.note)}</span>` : ''}</div>
      <div class="st">${esc(I.style)}</div>
      <div class="stars"><span>거리</span><b>${stars(I.stars.reach)}</b><span>빠르기</span><b>${stars(I.stars.speed)}</b><span>무게</span><b>${stars(I.stars.power)}</b><span>다루기 쉬움</span><b>${stars(I.stars.ease)}</b></div>
      ${side === 'left' ? `<div class="bio">${esc(I.bio)}</div>` : ''}
    </div>`;
  }
  MN.drawSelect = function () {
    const st = MN.cur;
    const R = MN.roster();
    MN.w1 = st.w1; MN.w2 = null;
    const two = st.mode === 'versus' || st.mode === 'training';
    const stageId = two ? st.stage : (st.mode === 'pilgrim' ? st.extra.node.stage : 'fortress');
    MN.setShow(st.p1, two ? st.p2 : null, HN.Stages[stageId] ? stageId : 'fortress', 'select');
    const rs = rows(st);
    const cards = R.map((id) => {
      const I = HN.CHAR_INFO[id];
      const c = [id === st.p1 ? 'sel' : '', two && id === st.p2 ? 'sel2' : ''].join(' ');
      return `<div class="card ${c}" data-id="${id}"><div class="cn" style="color:${I.color}">${esc(I.name)}</div><div class="cw">${esc(I.weapon)}</div></div>`;
    }).join('');
    const wl = HN.WEAPONS.filter((w) => w.ch === st.p1);
    const opt = (k, label, val) => `<div class="opt ${rs[st.row].k === k ? 'sel' : ''}" data-k="${k}">${label}<b>${val}</b></div>`;
    const W = HN.weaponById(st.w1);
    let opts = opt('w1', '무기', `◀ ${esc(W ? W.name : '')} ▶ <span style="opacity:.6">(${wl.filter((w) => MN.hasWeapon(w.id)).length}/${wl.length})</span>`);
    if (two) opts += opt('stage', '무대', `◀ ${esc(HN.Stages[st.stage].name)} ▶`);
    if (st.mode === 'versus') opts += opt('diff', '강도', `◀ ${DIFF[st.diff]} ▶`);
    if (st.mode === 'training') opts += opt('dummy', '상대의 움직임', `◀ ${DUMMY[st.dummy]} ▶`);
    opts += `<div class="opt ${rs[st.row].k === 'go' ? 'sel' : ''}" data-k="go" style="border-color:#c84030">결정 ▶</div>`;
    const hdr = { arcade: '아케이드', versus: '대전', training: '연습', pilgrim: '칼날의 순례' }[st.mode];
    const sub = st.mode === 'pilgrim' ? `${esc(st.extra.node.name)}：${esc(st.extra.node.rule.text)}` : (two ? '↑↓ 항목, ←→ 변경(1P는 금색, 상대는 파란 테두리)' : '←→ 전사 고르기');
    html(`<div class="screen">
      <div class="hdr">${hdr}<small>${sub}</small></div>
      ${infoHtml(st.p1, 'left', st.w1)}
      ${two ? infoHtml(st.p2, 'right', HN.baseWeapon(st.p2).id) : ''}
      <div class="sel-row">${cards}</div>
      <div class="opts">${opts}</div>
      <div class="foot" style="bottom:0.6vh">${two ? '↑↓ 항목　←→ 변경　' : '←→ 고르기　↑↓ 무기'}<kbd>Enter</kbd> 결정　<kbd>Esc</kbd> 돌아가기</div></div>`);
    // 行の強調：戦士カード
    if (rs[st.row].k === 'p1' || rs[st.row].k === 'p2') menu().querySelector('.sel-row').style.outline = '1px solid rgba(217,178,95,0.25)';
    menu().querySelectorAll('.card').forEach((el) => {
      el.onclick = () => { const k = rs[st.row].k === 'p2' ? 'p2' : 'p1'; st[k] = el.dataset.id; if (k === 'p1') st.w1 = MN.pickWeapon(st.p1); sfx('move'); MN.drawSelect(); };
    });
    menu().querySelectorAll('.opt').forEach((el) => {
      el.onclick = (e) => {
        const k = el.dataset.k;
        if (k === 'go') { MN.ok(); return; }
        st.row = rs.findIndex((r) => r.k === k);
        MN.change(e.offsetX < el.clientWidth / 2 ? -1 : 1);
      };
    });
  };
  MN.change = function (d) {
    const st = MN.cur;
    const rs = rows(st);
    const k = rs[st.row].k;
    const R = MN.roster();
    if (k === 'p1' || k === 'p2') {
      const i = (R.indexOf(st[k]) + d + R.length) % R.length;
      st[k] = R[i];
      if (k === 'p1') st.w1 = MN.pickWeapon(st.p1);
    } else if (k === 'w1') {
      const list = HN.WEAPONS.filter((w) => w.ch === st.p1 && MN.hasWeapon(w.id));
      const i = list.findIndex((w) => w.id === st.w1);
      st.w1 = list[(i + d + list.length) % list.length].id;
    } else if (k === 'stage') {
      const L = HN.STAGE_ORDER.filter((s) => HN.Stages[s]);
      st.stage = L[(L.indexOf(st.stage) + d + L.length) % L.length];
    } else if (k === 'diff') st.diff = (st.diff + d + 3) % 3;
    else if (k === 'dummy') st.dummy = (st.dummy + d + DUMMY.length) % DUMMY.length;
    sfx('move');
    MN.drawSelect();
  };

  // ============ 試合を始める ============
  MN.vsBanner = function (a, b, stageName, sub) {
    const A = HN.CHAR_INFO[a], B = HN.CHAR_INFO[b];
    const d = document.createElement('div');
    d.className = 'screen';
    d.style.cssText = 'pointer-events:none;background:linear-gradient(90deg, rgba(0,0,0,0.65), rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.65));animation:ann 2.2s ease-out forwards';
    d.innerHTML = `<div style="display:flex;gap:6vw;align-items:center;font-family:var(--serif)">
      <div style="text-align:right"><div style="font-size:clamp(14px,1.3vw,18px);color:var(--gold2);letter-spacing:.3em">${esc(A.title)}</div><div style="font-size:clamp(40px,6vw,90px);font-weight:800;color:${A.color};text-shadow:0 4px 8px #000">${esc(A.name)}</div></div>
      <div style="font-size:clamp(30px,4vw,60px);color:#fff;text-shadow:0 0 20px rgba(255,120,60,.8)">대</div>
      <div><div style="font-size:clamp(14px,1.3vw,18px);color:var(--gold2);letter-spacing:.3em">${esc(B.title)}</div><div style="font-size:clamp(40px,6vw,90px);font-weight:800;color:${B.color};text-shadow:0 4px 8px #000">${esc(B.name)}</div></div></div>
      <div style="margin-top:3vh;font-family:var(--serif);letter-spacing:.4em;font-size:clamp(14px,1.4vw,20px);text-shadow:0 2px 4px #000">${esc(stageName)}${sub ? '　―　' + esc(sub) : ''}</div>`;
    $('#menu').appendChild(d);
    setTimeout(() => d.remove(), 2300);
  };
  MN.fight = function (o) {
    html('');
    MN.cur = { name: 'battle', o };
    HN.Game.menuRender = null;
    if (SC.battle) { for (const v of SC.views) v.dispose(); SC.views = []; SC.battle = null; SC.stageId = null; }
    const st = HN.Stages[o.stage] || HN.Stages.fortress;
    o.stage = st.id;
    HN.Game.startBattle(o);
    MN.vsBanner(o.p1, o.p2, st.name, o.sub);
    $('#training').classList.toggle('hidden', !o.training);
  };

  // ---- アーケード ----
  MN.startArcade = function (p1, w1) {
    const rng = HN.RNG((Date.now() & 0xffff) + 7);
    MN.arcade = { p1, w1, ladder: HN.arcadeLadder(p1, rng), i: 0, cont: 0, stats: { hits: 0, parries: 0, maxCombo: 0, time: 0 } };
    MN.arcadeNext();
  };
  MN.arcadeNext = function () {
    const A = MN.arcade;
    const s = A.ladder[A.i];
    const diffAdj = [0, 0, 1][MN.save.opt.diff];
    MN.fight({
      p1: A.p1, p2: s.ch, stage: s.stage, cpu: [false, true], level: Math.min(3, s.lv + diffAdj), weaponA: HN.weaponById(A.w1), weaponB: HN.baseWeapon(s.ch),
      sub: s.boss ? '마지막 결투' : `제 ${A.i + 1}전`, mode: 'arcade',
      onEnd: (b) => MN.result(b),
    });
  };

  // ---- 結果 ----
  MN.result = function (b) {
    const o = MN.cur.o;
    const win = b.matchWinner === 0;
    const W = b.F[b.matchWinner], Lz = b.F[1 - b.matchWinner];
    const WI = HN.CHAR_INFO[W.def.id];
    const quote = WI.win[Math.floor(Math.random() * WI.win.length)];
    const s = b.stats;
    let items = [];
    let title = win ? '승리' : '패배';
    let note = '';
    if (o.mode === 'arcade') {
      const A = MN.arcade;
      A.stats.hits += s.hits[0]; A.stats.parries += s.parries[0]; A.stats.maxCombo = Math.max(A.stats.maxCombo, s.maxCombo[0]);
      if (win) {
        if (A.i >= A.ladder.length - 1) { items = [{ id: 'ending', jp: '종이 있는 곳으로' }]; }
        else items = [{ id: 'next', jp: `다음 상대에게(${A.i + 2} / ${A.ladder.length})` }];
      } else items = [{ id: 'retry', jp: '다시 도전하기' }, { id: 'menu', jp: '포기하기' }];
    } else if (o.mode === 'pilgrim') {
      const node = o.node;
      if (win) {
        const first = !MN.save.pilgrim[node.id];
        MN.save.pilgrim[node.id] = true;
        if (node.reward && !MN.save.weapons[node.reward]) { MN.save.weapons[node.reward] = true; const w = HN.weaponById(node.reward); note = `무기를 얻었다: <b style="color:var(--gold2)">${esc(w.name)}</b>(${esc(HN.CHAR_INFO[w.ch].name)}의 무기)<br><span style="opacity:.75">${esc(w.note)}</span>`; }
        if (node.final && first) { MN.save.oboro = true; note += '<br>종지기 오보로를 선택할 수 있게 되었다.'; }
        MN.store();
        items = [{ id: 'map', jp: '지도로 돌아가기' }, { id: 'retry', jp: '한 판 더' }];
        if (node.reward && note) items.unshift({ id: 'tryw', jp: `얻은 무기로 싸워 보기(연습)` });
      } else items = [{ id: 'retry', jp: '다시 도전하기' }, { id: 'map', jp: '지도로 돌아가기' }];
    } else {
      items = [{ id: 'retry', jp: '한 판 더' }, { id: 'select', jp: '전사 다시 고르기' }, { id: 'menu', jp: '메뉴로' }];
    }
    MN.cur = { name: 'result', sel: 0, n: items.length, items, o, b };
    MN.save.played++; MN.store();
    const it = items.map((m, i) => `<div class="mitem" data-i="${i}">${m.jp}</div>`).join('');
    html(`<div class="screen" style="background:linear-gradient(0deg, rgba(0,0,0,0.75), rgba(0,0,0,0.0) 55%); justify-content:flex-end; padding-bottom:7vh">
      <div style="font-family:var(--serif);font-size:clamp(46px,7vw,110px);font-weight:800;letter-spacing:.3em;color:${win ? '#ffe6a8' : '#c8d0e0'};text-shadow:0 0 30px ${win ? 'rgba(255,150,60,.8)' : 'rgba(80,120,255,.5)'},0 4px 8px #000">${title}</div>
      <div style="font-family:var(--serif);font-size:clamp(15px,1.6vw,22px);margin:.6em 0 1em;text-shadow:0 2px 4px #000">${esc(WI.name)}「${esc(quote)}」</div>
      <div style="font-size:clamp(11px,1vw,14px);opacity:.85;letter-spacing:.08em">명중 ${s.hits[0]}　가드 ${s.blocks[0]}　튕겨내기 ${s.parries[0]}　최대 연격 ${s.maxCombo[0]}　잡기 ${s.throws[0]}　장외 승리 ${s.ringouts[0]}</div>
      ${note ? `<div class="panel" style="margin-top:2vh;padding:1.2vh 2vw;text-align:center">${note}</div>` : ''}
      <div class="mlist" style="margin-top:3vh">${it}</div></div>`);
    MN.mark();
    menu().querySelectorAll('.mitem').forEach((el) => { el.onclick = () => { MN.cur.sel = +el.dataset.i; MN.ok(); }; el.onmouseenter = () => { MN.cur.sel = +el.dataset.i; MN.mark(); }; });
    if (HN.Audio) HN.Audio.music(win ? 'win' : 'lose');
  };

  // ---- エンディング ----
  MN.ending = function () {
    const A = MN.arcade;
    const I = HN.CHAR_INFO[A.p1];
    const first = !MN.save.arcade[A.p1];
    MN.save.arcade[A.p1] = true;
    const unlock = !MN.save.oboro;
    MN.save.oboro = true;
    MN.store();
    MN.cur = { name: 'ending', sel: 0, n: 1 };
    if (HN.Audio) { HN.Audio.bell(); HN.Audio.music('ending'); }
    const ENDS = {
      hibana: '종 아래에서 칼을 거두었을 때, 울린 것은 종이 아니라 칼이었다.<br>아버지의 칼이, 처음으로, 맑은 소리로 울렸다.',
      garmund: '종소리는 골짜기를 건너 눈 아래로 가라앉아 갔다.<br>늙은 기사는 검을 눈에 꽂고, 오랫동안, 눈을 감고 있었다.',
      ishka: '종이 울리기를 멈출 때까지, 그녀는 창을 치켜들고 춤추었다.<br>모래의 나라로 돌아가는 길은, 더는 두렵지 않았다.',
      rio: '「그래서, 보물은?」<br>종 안에는 아무것도 없었다. 리오는 웃으며, 종을 한 번 더, 힘껏 두드렸다.',
      oboro: '가면을 벗은 검사는, 그저 한 번 고개 숙여 예를 하고 봉우리를 내려갔다.<br>종은, 아무도 없는 정상에서, 아직 울리고 있다.',
    };
    html(`<div class="screen" style="background:rgba(0,0,0,0.82)">
      <div style="font-family:var(--serif);font-size:clamp(34px,5vw,80px);letter-spacing:.4em;color:#ffe9c0;text-shadow:0 0 30px rgba(255,170,80,.8)">종이, 울렸다</div>
      <div style="font-family:var(--serif);font-size:clamp(15px,1.5vw,21px);line-height:2.2;margin-top:4vh;text-align:center;max-width:70vw">${ENDS[A.p1] || ''}</div>
      <div style="margin-top:4vh;font-size:clamp(12px,1.05vw,15px);opacity:.85">${esc(I.name)}　명중 ${A.stats.hits}　튕겨내기 ${A.stats.parries}　최대 연격 ${A.stats.maxCombo}${A.cont ? `　컨티뉴 ${A.cont}` : ''}</div>
      ${unlock ? '<div class="panel" style="margin-top:3vh;padding:1.2vh 2vw">종지기 오보로를 선택할 수 있게 되었다.</div>' : ''}
      <div class="mlist" style="margin-top:4vh"><div class="mitem sel">메뉴로</div></div></div>`);
    menu().querySelector('.mitem').onclick = () => MN.main();
  };

  // ============ 刃の巡礼（地図）============
  MN.map = function (selId) {
    const P = HN.PILGRIM;
    const open = (n) => n.need.every((id) => MN.save.pilgrim[id]);
    const avail = P.filter(open);
    let sel = selId ? P.findIndex((n) => n.id === selId) : P.findIndex((n) => open(n) && !MN.save.pilgrim[n.id]);
    if (sel < 0) sel = 0;
    MN.cur = { name: 'map', sel };
    if (!SC.battle) MN.title();
    SC.mode = 'title';
    if (HN.Audio) HN.Audio.music('map');
    MN.drawMap();
  };
  MN.drawMap = function () {
    const P = HN.PILGRIM;
    const st = MN.cur;
    const open = (n) => n.need.every((id) => MN.save.pilgrim[id]);
    const n = P[st.sel];
    let lines = '';
    for (const a of P) for (const id of a.need) {
      const b = P.find((x) => x.id === id);
      lines += `<line x1="${b.x * 100}" y1="${b.y * 100}" x2="${a.x * 100}" y2="${a.y * 100}" stroke="${MN.save.pilgrim[id] ? '#8a5a2a' : '#8a7a62'}" stroke-width="0.35" stroke-dasharray="${MN.save.pilgrim[id] ? '' : '1 1'}"/>`;
    }
    const nodes = P.map((a, i) => {
      const done = MN.save.pilgrim[a.id], op = open(a);
      const col = done ? '#b8402a' : op ? '#f0d090' : '#7a6a52';
      return `<g data-i="${i}" style="cursor:${op ? 'pointer' : 'default'}"><circle cx="${a.x * 100}" cy="${a.y * 100}" r="${a.final ? 2.4 : 1.6}" fill="${col}" stroke="${i === st.sel ? '#fff' : '#3a2a1a'}" stroke-width="${i === st.sel ? 0.6 : 0.3}"/>
        <text x="${a.x * 100}" y="${a.y * 100 + (a.final ? 5 : 4)}" font-size="2.2" text-anchor="middle" fill="${op ? '#2a1a0a' : '#6a5a42'}" font-family="serif">${esc(a.name)}${done ? ' ✓' : ''}</text></g>`;
    }).join('');
    const rw = HN.weaponById(n.reward);
    const got = Object.keys(MN.save.weapons).length;
    const total = HN.WEAPONS.filter((w) => !w.base).length + 1;
    html(`<div class="screen" style="background:rgba(0,0,0,0.6)">
      <div class="hdr">칼날의 순례<small>시련을 이기고 무기를 모아, 종봉 정상을 노린다　(무기 ${got} / ${total})</small></div>
      <div style="display:flex;gap:2vw;align-items:stretch;margin-top:6vh">
        <svg viewBox="0 0 100 92" style="width:min(58vw,94vh);height:auto;background:radial-gradient(ellipse at 50% 40%, #e8d8b0, #c8b088 70%, #a08860);border:2px solid #6a4a2a;box-shadow:0 10px 40px #000;pointer-events:auto">
          <path d="M5 60 Q20 40 40 55 T80 50 T98 60" fill="none" stroke="rgba(120,90,50,0.25)" stroke-width="6"/>
          <text x="50" y="12" font-size="3" text-anchor="middle" fill="rgba(90,60,30,0.5)" font-family="serif">종봉</text>
          ${lines}${nodes}
        </svg>
        <div class="panel" style="width:26vw;max-width:400px">
          <h2>${esc(n.name)}</h2>
          <p>상대: <b style="color:${HN.CHAR_INFO[n.ch].color}">${esc(HN.CHAR_INFO[n.ch].name)}</b>（${['견습', '검사', '달인', '종지기'][n.lv]}）</p>
          <p>조건: ${esc(n.rule.text)}</p>
          <p>보상: <b style="color:var(--gold2)">${esc(rw.name)}</b>（${esc(HN.CHAR_INFO[rw.ch].name)}의 무기)<br><span style="opacity:.75">${esc(rw.note)}</span>${MN.save.weapons[rw.id] ? '<br>(획득함)' : ''}</p>
          <p style="opacity:.8">${open(n) ? (MN.save.pilgrim[n.id] ? '돌파한 시련. 다시 도전할 수 있다.' : '<b>Enter로 도전</b>') : '아직 길이 이어지지 않았다.'}</p>
          <div style="margin-top:1.5em;font-size:.85em;opacity:.8">무기고: ${HN.ROSTER.map((c) => `${esc(HN.CHAR_INFO[c].name)} ${HN.WEAPONS.filter((w) => w.ch === c && MN.hasWeapon(w.id)).length}/${HN.WEAPONS.filter((w) => w.ch === c).length}`).join('　')}</div>
        </div>
      </div>
      <div class="foot">←→↑↓ 시련 고르기　<kbd>Enter</kbd> 도전　<kbd>Esc</kbd> 돌아가기</div></div>`);
    menu().querySelectorAll('svg g').forEach((el) => {
      el.onclick = () => { const i = +el.dataset.i; if (!open(P[i])) return; if (MN.cur.sel === i) MN.ok(); else { MN.cur.sel = i; sfx('move'); MN.drawMap(); } };
    });
  };
  MN.mapMove = function (dx, dy) {
    const P = HN.PILGRIM;
    const open = (n) => n.need.every((id) => MN.save.pilgrim[id]);
    const c = P[MN.cur.sel];
    let best = -1, bd = 1e9;
    P.forEach((n, i) => {
      if (i === MN.cur.sel || !open(n)) return;
      const vx = n.x - c.x, vy = n.y - c.y;
      const along = vx * dx + vy * dy;
      if (along <= 0.01) return;
      const d = Math.hypot(vx, vy) + Math.abs(vx * dy - vy * dx) * 1.5;
      if (d < bd) { bd = d; best = i; }
    });
    if (best >= 0) { MN.cur.sel = best; sfx('move'); MN.drawMap(); }
  };

  // ============ 遊び方 ============
  MN.howto = function () {
    MN.cur = { name: 'howto' };
    html(`<div class="screen" style="background:rgba(0,0,0,0.55)"><div class="panel" style="width:min(1100px,92vw)">
      <h2>플레이 방법</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:2vw">
      <div><table>
        <tr><td class="c">A・D（←→）</td><td class="d">앞으로·뒤로(빠르게 2번 누르면 디딤／물러남)</td></tr>
        <tr><td class="c">W・S（↑↓）</td><td class="d">안쪽·바깥쪽 <b>옆 이동</b>(계속 누르면 돌아간다)</td></tr>
        <tr><td class="c">J（Z）</td><td class="d"><b>가로 베기</b>: 옆으로 피한 상대에게도 맞는다</td></tr>
        <tr><td class="c">K（X）</td><td class="d"><b>세로 베기</b>: 빠르고 무겁지만, 옆 이동에 피해진다</td></tr>
        <tr><td class="c">L（C）</td><td class="d"><b>차기</b>: 빠르다. 가드를 깎는다</td></tr>
        <tr><td class="c">Space（I）</td><td class="d"><b>가드</b>: 계속 눌러 받아낸다</td></tr>
        <tr><td class="c">J＋Space（U）</td><td class="d"><b>잡기</b>: 가드하는 상대에게. 잡히면 가드나 옆으로 빠져나간다</td></tr>
        <tr><td class="c">J＋K（O）</td><td class="d"><b>오의</b>: 「기」가 가득 찼을 때</td></tr>
        <tr><td class="c">K 길게 누르기</td><td class="d"><b>모아 베기</b>: 가드 불가(빛난다)</td></tr>
        <tr><td class="c">Esc</td><td class="d">일시정지(기술표)</td></tr>
      </table>
      <p style="opacity:.75;font-size:.9em">게임패드: □/X＝가로, △/Y＝세로, ○/B＝차기, ×/A·LB＝가드, RB＝잡기, RT＝오의</p></div>
      <div>
        <p><b style="color:var(--gold2)">튕겨내기</b>　상대의 칼날이 닿기 <b>직전</b>에 가드를 누르면, 칼날을 튕겨낸다. 상대는 크게 휘청이고, 이쪽은 자유롭게 베어 응수할 수 있다. 누르고 있는 가드로는 튕겨낼 수 없다.</p>
        <p><b style="color:var(--gold2)">삼각 상성</b>　세로는 옆 이동에 지고, 옆 이동은 가로 베기에 지고, 가로 베기는 세로보다 느리다. 상대의 자세와 거리를 보고 고른다.</p>
        <p><b style="color:var(--gold2)">가드 닳음</b>　받아낼 때마다 체력 아래의 파란 게이지가 준다. 다 닳으면 자세가 무너져 큰 빈틈이 된다.</p>
        <p><b style="color:var(--gold2)">장외</b>　대 밖으로 날려 보내면, 체력과 관계없이 한 판. 가장자리에서는 옆으로 피한다.</p>
        <p><b style="color:var(--gold2)">반격</b>　상대 공격의 시작에 맞히면 「반격(카운터)」. 위력이 오르고, 상대가 비틀거린다.</p>
        <p><b style="color:var(--gold2)">무기의 거리</b>　창은 멀리, 쌍검은 가까이. 닿지 않는 위치에서 기다려, 헛스윙의 빈틈을 벤다.</p>
      </div></div>
      <p style="text-align:center;margin-top:1em;opacity:.75">Esc／Enter로 돌아가기</p></div></div>`);
    menu().querySelector('.panel').onclick = () => MN.main(4);
  };

  // ============ 設定 ============
  MN.options = function (sel) {
    const o = MN.save.opt;
    const items = [
      { k: 'bgm', jp: '음악 음량', v: Math.round(o.bgm * 10) },
      { k: 'sfx', jp: '효과음 음량', v: Math.round(o.sfx * 10) },
      { k: 'diff', jp: '기본 강도(아케이드·대전)', v: DIFF[o.diff] },
      { k: 'shake', jp: '화면 흔들림', v: o.shake ? '켬' : '끔' },
      { k: 'back', jp: '돌아가기', v: '' },
    ];
    MN.cur = { name: 'options', sel: sel || 0, n: items.length, items };
    html(`<div class="screen" style="background:rgba(0,0,0,0.55)"><div class="hdr">설정</div>
      <div class="mlist">${items.map((m, i) => `<div class="mitem" data-i="${i}">${m.jp}${m.v !== '' ? `<small>◀ ${m.v} ▶</small>` : ''}</div>`).join('')}</div>
      <div class="foot">↑↓ 고르기　←→ 변경　<kbd>Esc</kbd> 돌아가기</div></div>`);
    MN.mark();
    menu().querySelectorAll('.mitem').forEach((el) => { el.onclick = (e) => { MN.cur.sel = +el.dataset.i; if (items[MN.cur.sel].k === 'back') MN.main(5); else MN.optChange(e.offsetX < el.clientWidth / 2 ? -1 : 1); }; });
  };
  MN.optChange = function (d) {
    const o = MN.save.opt;
    const k = MN.cur.items[MN.cur.sel].k;
    if (k === 'bgm' || k === 'sfx') o[k] = HN.clamp(Math.round(o[k] * 10 + d) / 10, 0, 1);
    if (k === 'diff') o.diff = (o.diff + d + 3) % 3;
    if (k === 'shake') o.shake = o.shake ? 0 : 1;
    MN.store();
    if (HN.Audio) HN.Audio.setVolume(o.bgm, o.sfx);
    sfx('move');
    MN.options(MN.cur.sel);
  };

  // ============ ポーズ ============
  MN.pause = function () {
    const c = HN.Game.cur;
    if (!c) return;
    c.paused = true;
    const o = MN.cur.o;
    const items = [{ id: 'resume', jp: '계속하기' }, { id: 'moves', jp: '기술표' }, { id: 'retry', jp: '처음부터 다시 하기' }];
    if (o.mode !== 'arcade' && o.mode !== 'pilgrim') items.push({ id: 'select', jp: '전사 다시 고르기' });
    if (o.mode === 'pilgrim') items.push({ id: 'map', jp: '지도로 돌아가기' });
    items.push({ id: 'menu', jp: '메뉴로' });
    MN.cur = { name: 'pause', sel: 0, n: items.length, items, o };
    html(`<div class="screen" style="background:rgba(0,0,0,0.55)"><div class="hdr">일시정지</div><div class="mlist">${items.map((m, i) => `<div class="mitem" data-i="${i}">${m.jp}</div>`).join('')}</div></div>`);
    MN.mark();
    menu().querySelectorAll('.mitem').forEach((el) => { el.onclick = () => { MN.cur.sel = +el.dataset.i; MN.ok(); }; });
  };
  MN.resume = function () {
    const o = MN.cur.o;
    html('');
    MN.cur = { name: 'battle', o };
    if (HN.Game.cur) HN.Game.cur.paused = false;
  };
  MN.moveList = function (back) {
    const c = HN.Game.cur;
    const f = c ? c.battle.F[0] : null;
    const id = f ? f.def.id : MN.cur.p1;
    const moves = f ? f.moves : {};
    const I = HN.CHAR_INFO[id];
    const kindJ = { H: '가로', V: '세로', T: '찌르기', K: '차기', X: '가드 불가' };
    const rows2 = Object.keys(moves).filter((k) => !['throwHit'].includes(k)).map((k) => {
      const m = moves[k];
      const h = m.hits && m.hits[0];
      const notes = [];
      if (h) notes.push(kindJ[h.kind] || '');
      if (h && h.react === 'launch') notes.push('띄우기');
      if (h && (h.react === 'down' || (h.ch && h.ch.react === 'down'))) notes.push(h.react === 'down' ? '다운' : '반격 시 다운');
      if (m.armor) notes.push('아머');
      if (m.next) notes.push('연속 입력 시 연계');
      if (h && h.ringout) notes.push('장외를 노릴 수 있다');
      if (m.throw) notes.push('잡기');
      const dmg = m.hits ? m.hits.reduce((s, x) => s + x.dmg, 0) : (m.impact ? m.impact.dmg : 0);
      const cmd = (m.cmd || k).replace(/H/g, '가로').replace(/V/g, '세로').replace(/K(?![a-z])/g, '차기').replace(/G/g, '가드');
      return `<tr><td class="c">${esc(cmd)}</td><td class="n">${esc(m.name || k)}</td><td class="d">${notes.filter(Boolean).join('·')}</td><td class="d" style="text-align:right">${dmg}</td></tr>`;
    }).join('');
    const prev = MN.cur;
    MN.cur = { name: 'moves', back: back || prev };
    html(`<div class="screen" style="background:rgba(0,0,0,0.6)"><div class="panel" style="min-width:min(760px,90vw)">
      <h2>${esc(I.name)}　기술표　<span style="font-size:.6em;color:var(--gold2)">${esc(I.style)}</span></h2>
      <table><tr><td class="c">입력</td><td class="n">기술</td><td class="d">성질</td><td class="d">위력</td></tr>${rows2}</table>
      <p style="opacity:.8;margin-top:1em">${(I.tips || []).map(esc).join('　／　')}</p>
      <p style="opacity:.6">가로＝J　세로＝K　차기＝L　가드＝Space　→＝상대 방향</p>
      <p style="text-align:center;opacity:.7">Esc／Enter로 돌아가기</p></div></div>`);
  };

  // ============ 決定・もどる ============
  MN.ok = function () {
    const c = MN.cur;
    if (!c) return;
    sfx('ok');
    switch (c.name) {
      case 'title': MN.main(); break;
      case 'main': {
        const id = MAIN[c.sel].id;
        if (id === 'arcade' || id === 'versus' || id === 'training') MN.select(id);
        else if (id === 'pilgrim') MN.map();
        else if (id === 'howto') MN.howto();
        else if (id === 'options') MN.options();
        break;
      }
      case 'select': {
        const rs = rows(c);
        if (rs[c.row].k !== 'go' && rs[c.row].k !== 'p1' && rs[c.row].k !== 'w1') { c.row = rs.length - 1; MN.drawSelect(); break; }
        MN.lastSel = { p1: c.p1, p2: c.p2, w1: c.w1, stage: c.stage, dummy: c.dummy };
        if (c.mode === 'arcade') MN.startArcade(c.p1, c.w1);
        else if (c.mode === 'versus') {
          MN.save.opt.diff = c.diff; MN.store();
          MN.fight({ p1: c.p1, p2: c.p2, stage: c.stage, cpu: [false, true], level: c.diff, weaponA: HN.weaponById(c.w1), weaponB: HN.baseWeapon(c.p2), mode: 'versus', onEnd: (b) => MN.result(b) });
        } else if (c.mode === 'training') {
          MN.fight({ p1: c.p1, p2: c.p2, stage: c.stage, cpu: [false, c.dummy === 4], level: 1, weaponA: HN.weaponById(c.w1), weaponB: HN.baseWeapon(c.p2), mode: 'training', training: true, dummy: c.dummy, rule: { noTimer: true, training: true }, rounds: 99, sub: '연습' });
        } else if (c.mode === 'pilgrim') {
          const n = c.extra.node;
          const r = n.rule;
          const p2 = r.mirror ? c.p1 : n.ch;
          MN.fight({
            p1: c.p1, p2, stage: n.stage, cpu: [false, true], level: n.lv, weaponA: HN.weaponById(c.w1), weaponB: HN.baseWeapon(p2), mode: 'pilgrim', node: n,
            rule: Object.assign({}, r), rounds: r.rounds || 2, roundTime: r.roundTime || 60, sub: r.text, onEnd: (b) => MN.result(b),
          });
        }
        break;
      }
      case 'result': {
        const it = c.items[c.sel].id;
        const o = c.o;
        if (it === 'next') { MN.arcade.i++; MN.arcadeNext(); }
        else if (it === 'ending') MN.ending();
        else if (it === 'retry') { if (o.mode === 'arcade') MN.arcade.cont++; MN.fight(Object.assign({}, o)); }
        else if (it === 'select') MN.select(o.mode === 'training' ? 'training' : 'versus');
        else if (it === 'map') { HN.Game.endBattle(); MN.title(); MN.map(o.node.id); }
        else if (it === 'tryw') {
          const w = HN.weaponById(o.node.reward);
          MN.lastSel = Object.assign(MN.lastSel || {}, { p1: w.ch, w1: w.id });
          HN.Game.endBattle(); MN.title(); MN.select('training');
        } else { HN.Game.endBattle(); MN.title(); MN.main(); }
        break;
      }
      case 'ending': MN.main(); break;
      case 'map': {
        const n = HN.PILGRIM[c.sel];
        if (!n.need.every((id) => MN.save.pilgrim[id])) break;
        MN.select('pilgrim', { node: n });
        break;
      }
      case 'howto': MN.main(4); break;
      case 'options': if (c.items[c.sel].k === 'back') MN.main(5); else MN.optChange(1); break;
      case 'pause': {
        const it = c.items[c.sel].id;
        if (it === 'resume') MN.resume();
        else if (it === 'moves') MN.moveList(c);
        else if (it === 'retry') MN.fight(Object.assign({}, c.o));
        else if (it === 'select') { HN.Game.endBattle(); MN.title(); MN.select(c.o.mode === 'training' ? 'training' : 'versus'); }
        else if (it === 'map') { HN.Game.endBattle(); MN.title(); MN.map(c.o.node.id); }
        else { HN.Game.endBattle(); MN.title(); MN.main(); }
        break;
      }
      case 'moves': MN.cur = c.back; if (c.back.name === 'pause') MN.pause(); else MN.main(); break;
    }
  };
  MN.back = function () {
    const c = MN.cur;
    if (!c) return;
    sfx('back');
    switch (c.name) {
      case 'main': MN.title(); break;
      case 'select': if (c.mode === 'pilgrim') MN.map(c.extra.node.id); else MN.main(MAIN.findIndex((m) => m.id === c.mode)); break;
      case 'map': MN.main(2); break;
      case 'howto': MN.main(4); break;
      case 'options': MN.main(5); break;
      case 'pause': MN.resume(); break;
      case 'moves': MN.cur = c.back; if (c.back.name === 'pause') MN.pause(); else MN.main(); break;
    }
  };

  // ============ 入力（毎フレーム）============
  const ACT = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'dn', KeyS: 'dn', ArrowLeft: 'lf', KeyA: 'lf', ArrowRight: 'rt', KeyD: 'rt', Enter: 'ok', NumpadEnter: 'ok', KeyJ: 'ok', KeyZ: 'ok', Space: 'ok', Escape: 'bk', Backspace: 'bk', KeyK: 'bk', KeyX: 'bk', KeyP: 'pause' };
  U.menuInput = function (s, scene) {
    const c0 = MN.cur;
    if (!c0) return false;
    if (c0.name === 'battle') {
      if (s.keys.includes('Escape') || s.keys.includes('KeyP') || s.pPause) { MN.pause(); return true; }
      return false;
    }
    // 押した順に 1 つずつ処理（遅い環境でも取りこぼさない）
    for (const k of s.keys) {
      const a = ACT[k];
      if (!a) continue;
      menuAct({ up: a === 'up', dn: a === 'dn', lf: a === 'lf', rt: a === 'rt', ok: a === 'ok', bk: a === 'bk' || (a === 'pause' && MN.cur && MN.cur.name === 'pause') });
      if (MN.cur && MN.cur.name === 'battle') break;
    }
    return true;
  };
  function menuAct(a) {
    const c = MN.cur;
    if (!c) return;
    const up = a.up, dn = a.dn, lf = a.lf, rt = a.rt, ok = a.ok, bk = a.bk;
    if (c.name === 'title') { if (ok || bk) MN.main(); return; }
    if (c.name === 'select') {
      const rs = rows(c);
      if (up) { c.row = (c.row - 1 + rs.length) % rs.length; sfx('move'); MN.drawSelect(); }
      if (dn) { c.row = (c.row + 1) % rs.length; sfx('move'); MN.drawSelect(); }
      if (lf || rt) {
        if (rs[c.row].k === 'go') c.row = 0;
        MN.change(lf ? -1 : 1);
      }
      if (ok) { const rr = rows(c); if (rr[c.row].k === 'p1' || rr[c.row].k === 'w1' || rr[c.row].k === 'go') MN.ok(); else { c.row = rr.length - 1; MN.drawSelect(); } }
      if (bk) MN.back();
      return;
    }
    if (c.name === 'map') {
      if (up) MN.mapMove(0, -1); if (dn) MN.mapMove(0, 1); if (lf) MN.mapMove(-1, 0); if (rt) MN.mapMove(1, 0);
      if (ok) MN.ok(); if (bk) MN.back();
      return;
    }
    if (c.name === 'options') {
      if (up) { c.sel = (c.sel - 1 + c.n) % c.n; sfx('move'); MN.mark(); }
      if (dn) { c.sel = (c.sel + 1) % c.n; sfx('move'); MN.mark(); }
      if (lf || rt) { if (c.items[c.sel].k !== 'back') MN.optChange(lf ? -1 : 1); }
      if (ok) MN.ok(); if (bk) MN.back();
      return;
    }
    if (c.n) {
      if (up) { c.sel = (c.sel - 1 + c.n) % c.n; sfx('move'); MN.mark(); }
      if (dn) { c.sel = (c.sel + 1) % c.n; sfx('move'); MN.mark(); }
    }
    if (ok) MN.ok();
    else if (bk) MN.back();
  }
  U.title = MN.title;
})(typeof window !== 'undefined' ? window : globalThis);
