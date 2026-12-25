'use strict';
/* ほねおこし ― 起動・入力・進行・保存 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W, TX = HO.TX; const $ = (s) => document.querySelector(s); const KEY = 'opw.game52.honeokoshi.v1', OKEY = 'opw.game52.honeokoshi.opt';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* 使えない環境 */ } } };
  const app = { mode: 'title', opt: Object.assign({ music: .7, sfx: .8, shake: 1, quality: 1 }, store.get(OKEY) || {}), keys: {}, mouse: { x: 640, y: 400, l: false }, press: { jump: 0, roll: 0 }, acc: 0, speed: 1, saveT: 0, tut: {}, skipHeld: false };
  root.__HO = app;
  app.applyOpt = function () { const o = app.opt; app.audio.set('music', o.music); app.audio.set('sfx', o.sfx); app.view.shakeOn = !!o.shake; app.view.quality = o.quality; store.set(OKEY, o); };
  app.save = function () { if (app.mode === 'title' || app.noSave) return; const s = app.sim.save(); s.tut = app.tut; if (app.sim.cleared && app.sim.phase === 'end') s.done = 1; store.set(KEY, s); app.saveT = 0; };
  app.newSim = function (save) { app.sim = new HO.Sim(save); app.view.attach(app.sim); app.layerSeen = app.sim.here(); app.audio.layer = app.layerSeen; app.ui.palSig = app.ui.spSig = ''; app.eggNear = 0; app.eggSayT = app.eggHi = 0; app.lastFail = null; };

  /* ---------- 題 ---------- */
  app.toTitle = function () {
    app.mode = 'title'; HO.clearEnding(app.view); const v = app.view; const s0 = store.get(KEY);
    try { app.newSim(s0 && s0.v === 1 ? s0 : null); } catch (e) { app.newSim(null); }
    if (s0 && app.sim.palSt[0] === 2) {     // つづきがあるときは、いまの丘を見せる：灯った骨・起きた仲間・棚のもの。起こしたあとなら、朝
      const p = app.sim.p; p.ball = false; p.ground = 1; p.x = 1345; p.y = W.surf(1345) - 14; p.vx = p.vy = 0; p.face = 1; v.trail = []; for (let i = 0; i < 90; i++) { const x = 1345 - i * 5; v.trail.push([x, W.surf(x) - 14]); }
      v.pals.forEach((q, i) => { if (q.st === 2) { q.x = 1300 - i * 36; q.y = W.surf(q.x) - 20; } }); v.scarf.forEach((q) => { q.x = q.ox = p.x; q.y = q.oy = p.y; }); if (app.sim.cleared) { v.dawn = 1; v.wind = 1; v.hideBones = v.headGone = true; v.baby = { x: 1452, y: W.surf(1452) - 58, face: -1 }; }
    }
    v.fade = 1; let t = 0; v.cine = (dt) => { t += dt; v.cam.x = 1110 + Math.sin(t * .08) * 40; v.cam.y = -300 + Math.sin(t * .11) * 8; v.cam.z = .98; v.size(); }; v.hidePlayer = false; v.cine(0);
    app.ui.closePanel(); app.ui.storyOff(); app.ui.show('#hud', false); clearTimeout(app.titleT); $('#title').classList.remove('hide', 'out'); app.ui.logo(); const sv = store.get(KEY); const m = $('#titleMenu'); m.innerHTML = '';
    const b = (label, f, cls) => { const e = document.createElement('button'); e.textContent = label; if (cls) e.className = cls; e.onclick = () => { app.audio.start(); app.audio.on({ t: 'ui' }, app.sim); f(); }; m.appendChild(e); return e; };
    if (sv && sv.v === 1) { b("이어하기", () => app.begin(sv)).focus({ preventScroll: true }); b("처음부터", () => { if (app.ask) { app.ask = 0; app.begin(null); } else { app.ask = 1; m.children[1].textContent = "정말 처음부터 시작할까요?"; } }, 'sub2'); } else b("발굴 시작", () => app.begin(null)).focus({ preventScroll: true }); b("설정 · 조작법", () => app.openSettings(true), 'sub2'); app.ask = 0; app.ui.warm(app.sim);
  };
  app.begin = function (sv) {
    if (app.mode !== 'title') return; try { app.newSim(sv); } catch (e) { console.warn(e); store.del(KEY); app.newSim(null); sv = null; } app.tut = sv ? (sv.tut || {}) : {}; $('#title').classList.add('out'); clearTimeout(app.titleT); app.titleT = setTimeout(() => $('#title').classList.add('hide'), 600); const v = app.view; HO.clearEnding(v); app.ui.show('#hud', true); app.ui.amber(app.sim);
    if (sv) { app.mode = 'play'; v.settle(); v.snap(); v.fade = 1; app.ui.hudFaint(false); const k = app.sim.here(); app.ui.card(k < 6 ? `제${TX.num[k]}마디` : '', TX.layer[k], '', 2200); return; }
    app.mode = 'cine'; app.ui.hudFaint(true); let t = 0; const L = [[.3, "이 언덕에는 아주 오래전부터 바람이 불지 않았다."], [3.7, "언덕 아래에 용이 잠들어 있기 때문이란다."], [7.1, "그렇다면, 깨우러 가자."]]; let i = 0; const p = app.sim.p;
    v.cine = (dt) => { t += dt * (app.skipHeld ? 5 : 1); if (i < L.length && t > L[i][0]) app.ui.story(L[i++][1], 2.7, 1); const f = U.smooth(0, 9.6, t); v.cam.x = U.lerp(1430, p.x + 46, f); v.cam.y = U.lerp(-420, p.y - 24, f); v.cam.z = U.lerp(.94, 1.18, f); v.size(); if (t > 9.8 || app.skipNow) { app.skipNow = 0; v.cine = null; v.look = [46, 0]; app.mode = 'play'; app.ui.storyOff(); app.ui.hudFaint(false); app.save(); } };
  };
  app.rest = function () { // 掘りのこしの一覧（目覚めた節だけ）
    const s = app.sim, L = [];
    for (let k = 0; k < 6; k++) if (s.awake[k]) { const a = []; if (s.g.pals.some((q, i) => q.sec === k && s.palSt[i] !== 2)) a.push("친구"); const n = s.g.finds.filter((q) => q.sec === k && !s.findSt[q.i]).length; if (n) a.push('빛나는 물건 ' + n + '개'); if (!s.breath[k]) a.push("한숨 연주"); if (a.length) L.push(`<span class="rs">${TX.layer[k]}<b>${a.join(' · ')}</b></span>`); }
    return L;
  };
  app.verdict = function (q, n) { // 最後のひと転がりの出来ばえ
    const r = n ? q.sparks / n : 0;
    return r >= .995 ? "빛이 하나도 빠짐없이 척추로 돌아갔다. 용도 숨죽여 듣고 있었다." : r >= .8 ? "뛰어올라 받아 내고, 다시 뛰어오르고. 용의 꿈속까지 닿는 멋진 합주였다." : r >= .55 ? "구르는 소리에 뛰어오르는 화음이 더해졌다. 흥겨운 합주였다." : "처음부터 끝까지 뼈가 울렸다. <kbd>Space</kbd>로 뛰어 아직 공중에 남은 빛을 받을 수 있다.";
  };
  app.showEnd = function () {
    const s = app.sim, q = s.stat, was = q.bestSparks || 0, rec = q.sparks > was; q.bestSparks = Math.max(was, q.sparks); app.mode = 'end'; app.save(); const rs = app.rest(); const n = s.palSt.filter((v) => v === 2).length, br = s.breath.reduce((a, b) => a + b, 0), fd = s.findSt.reduce((a, b) => a + b, 0), mm = Math.floor(q.time / 60), ss = Math.floor(q.time % 60);
    const p = app.ui.panel(`<div class="box end"><h2>용뼈 깨우기 · 끝</h2><p>용은 바람이 되어 언덕을 둘러보고 있다.<br>${app.verdict(q, s.sparks.length)}</p><div class="stats"><div><b>${mm}분 ${String(ss).padStart(2, '0')}초</b>땅을 판 시간</div><div><b>${n} / 6</b>깨어난 친구</div><div><b>${br} / 6</b>한숨에 연주한 마디</div><div><b>${q.rideNotes}음</b>마지막 구르기 (${q.rideTime.toFixed(1)}초)</div><div><b>${q.sparks} / ${s.sparks.length}</b>받아 낸 빛${rec && was ? " <em>최고 기록</em>" : was ? `(최고 ${q.bestSparks}）` : ''}</div><div><b>${fd} / 12</b>발굴한 물건</div></div><div class="rest">${rs.length ? "아직 남아 있는 것: " + rs.join('') : "친구도, 빛나는 물건도, 한숨 연주도 모두 채웠다."}</div><div class="btns"><button id="eAgain">한 번 더 구르기</button><button id="eRest">미발굴 구역으로 돌아가기</button><button id="eTitle" class="sub2">제목 화면으로</button></div></div>`);
    const back = (ride) => { const sv = app.sim.save(); app.ui.closePanel(); HO.clearEnding(app.view); app.newSim(sv); app.view.settle(); app.view.snap(); app.view.fade = 1; app.mode = 'play'; app.ui.hudFaint(false); app.ui.amber(app.sim); if (ride) { app.sim.startRide(); } else app.toHeadInfo(); }; p.querySelector('#eAgain').onclick = () => back(true); p.querySelector('#eRest').onclick = () => back(false); p.querySelector('#eTitle').onclick = () => { app.ui.closePanel(); app.toTitle(); };
  };
  app.toHeadInfo = () => app.ui.toast(app.rest().length ? "지도(<kbd>M</kbd>)에서 남아 있는 것과 묻힌 지층을 확인할 수 있다." : "지도(<kbd>M</kbd>)에서 번호를 누르면 해당 마디로 돌아간다.", true, 6000);

  /* ---------- 一時停止 ---------- */
  app.pause = function (what) { if (app.mode !== 'play') return; app.mode = 'pause'; app.mouse.l = false; app.keys = {}; if (what === 'map') app.ui.openMap(); else app.openSettings(false); };
  app.resume = function () { app.ui.closePanel(); if (app.mode === 'pause') app.mode = 'play'; };
  app.openSettings = function (title) { const p = app.ui.panel(`<div class="box"><h2>${title ? "설정 · 조작법" : "잠깐 휴식"}</h2>${app.ui.howto()}${app.ui.settingsHTML()}<div class="btns"><button id="pBack">${title ? "닫기" : "계속하기"}</button>${title ? '' : "<button id=\"pTitle\" class=\"sub2\">저장하고 제목 화면으로</button>"}</div></div>`); app.ui.bindSettings(p); p.querySelector('#pBack').onclick = () => { app.audio.on({ t: 'ui' }, app.sim); app.resume(); }; const t = p.querySelector('#pTitle'); if (t) t.onclick = () => { app.save(); app.ui.closePanel(); app.toTitle(); }; };

  /* ---------- 出来事 → 音・絵・ことば ---------- */
  app.event = function (e) {
    const s = app.sim, ui = app.ui, tut = app.tut; app.view.on(e); app.audio.on(e, s);
    switch (e.t) {
      case 'amber': ui.amber(s, true); break;
      case 'level': ui.amber(s); if (s.phase !== 'ride') ui.toast(`곡괭이가 <b>${s.level + 1}단계</b>가 됐다! 한 번 휘두를 때 더 넓게 판다.`); break;
      case 'pal': { const T = TX.pal[W.PALS[e.i].id]; ui.toast(`<b>${T.name}</b>(${T.kind})이 깨어났다! ${T.out}`, true, 5600); app.save(); break; }
      case 'loose': ui.toast("떨어진 뼈가 원래 자리로 돌아간다."); break;
      case 'find': { const T = TX.find[W.FINDS[e.i].id]; ui.toast(`<b>${T.name}</b> 발견! <small>${T.memo}</small>`, true, 5600); app.save(); break; }
      case 'swing': app.miss = app.view.time; break;
      case 'placed': tut.placed = 1; break;
      case 'level2': break;
      case 'wake': { tut.woke = 1; const k = e.sec; ui.card(`제${TX.num[k]}마디 · ${TX.sec[k]}`, "깨어났다", '', 2300); app.save(); break; }
      case 'breath': ui.toast(`<b>한숨 연주!</b> ${TX.sec[e.sec]} 마디를 끊김 없이 울렸다.`, true); break;
      case 'note': if (e.first) tut.rolled = (tut.rolled || 0) + 1; app.noteT = app.view.time; app.lastNote = e; break;
      case 'rockhit': if (e.v < e.need) { app.lastFail = { t: app.view.time, k: 'rock', x: e.x, y: e.y - 40, f: U.clamp(e.v / e.need, .08, .96) }; } break;
      case 'gatehit': app.lastFail = { t: app.view.time, k: 'gate', x: e.x, y: e.y - 50, left: e.left }; break;
      case 'nocurl': ui.toast("아직 몸을 말 수 없다. 먼저 화석을 발굴하자."); break;
      case 'curl': tut.curl = 1; break;
      case 'headroom': app.headScene(); break;
      case 'ridestart': ui.egg(null); app.rollT = 0; ui.card(TX.last.name, '꼬리 끝부터 머리까지', '지금까지 파낸 뼈를, 하나의 노래로', 5200, true); app.view.quake(8); break;
      case 'finale': app.mode = 'cine'; app.ui.hint(''); app.ui.chain(0); HO.Ending(app); break;
      case 'warp': app.layerSeen = s.here(); app.audio.layer = app.layerSeen; break;
    }
  };
  app.headScene = function () {
    app.mode = 'cine'; app.ui.toasts.innerHTML = ''; $('#card').classList.remove('on'); app.ui.hudFaint(true); app.ui.hint(''); app.ui.egg(null); app.save(); const v = app.view, L = TX.last.scene; let t = 0, i = 0, knock = 0; const c0 = Object.assign({}, v.cam); app.audio.on({ t: 'gongsoft' }, app.sim);
    v.cine = (dt) => {
      t += dt * (app.skipHeld ? 4 : 1); const f = U.smooth(0, 2.4, t); v.cam.x = U.lerp(c0.x, 830, f); v.cam.y = U.lerp(c0.y, 3400, f); v.cam.z = U.lerp(c0.z, .86, f); const f2 = U.smooth(4.4, 6.2, t) * (1 - U.smooth(9.4, 11, t)); if (f2 > 0) { v.cam.x = U.lerp(830, 480, f2); v.cam.y = U.lerp(3400, 3560, f2); v.cam.z = U.lerp(.86, 1.35, f2); } v.size();
      while (i < L.length && t > L[i][0]) { app.ui.story(L[i][2], L[i][1]); i++; } if (t > 7.1 && !knock) { knock = 1; v.eggT = 1.1; app.audio.on({ t: 'spark', n: 2 }, app.sim); }
      if (t > 17.7 || app.skipNow) { app.skipNow = 0; v.cine = null; app.mode = 'play'; app.ui.storyOff(); app.ui.hudFaint(false); }
    };
  };
  /* 마지막 한 번의 구르기로 (E 키와 화면의 「E」 버튼 양쪽에서) */
  app.startLast = function () { if (app.mode !== 'play' || app.sim.phase !== 'head') return; app.sim.startRide(); };
  /* 알 자체를 클릭했는지. 흙을 파기만 하는 클릭에는 반응하지 않는다 */
  app.eggAt = function (mx, my) { const v = app.view, w = v.toWorld(mx, my); return app.sim.phase === 'head' && !!v.nestY && U.hyp((w[0] - 330) / 54, (w[1] - (v.nestY - 54)) / 68) < 1; };
  app.eggTap = function () { const v = app.view; if (v.eggT > .35) return; v.eggT = .7; app.audio.on({ t: 'spark', n: 3 }, app.sim); app.eggN = (app.eggN || 0) + 1; app.eggSay = app.eggN > 3 ? TX.last.taps : TX.last.tap; app.eggSayT = v.time + 8; };

  /* ---------- いますること・案内 ---------- */
  app.guide = function () {
    const s = app.sim, p = s.p, g = s.g, ui = app.ui, v = app.view, tut = app.tut; const here = s.here(), k = Math.min(5, here); const S = g.secs[k]; const now = v.time;
    let last = null; if (s.phase === 'head') { // たまごのそばでは吹き出しに、ほかの所では上の目標に、E のボタンを出す（どちらか片方だけ）
      const d = U.hyp(p.x - 330, p.y - 3640); if (d < 330 && !app.eggNear) { app.eggNear = 1; app.eggN = 0; if (now > (app.eggHi || 0)) { app.eggSay = TX.last.near; app.eggSayT = now + 5; if (!(v.eggT > 0)) { v.eggT = 1.1; app.audio.on({ t: 'spark', n: 2 }, s); } } app.eggHi = now + 25; } else if (d > 430) app.eggNear = 0;
      const say = now < (app.eggSayT || 0) ? app.eggSay : ''; const y = v.nestY || 3690, ex = v.toScreen(330, y - 54)[0]; const on = (app.eggNear || (say && here === 6)) && ex > 0 && ex < innerWidth; last = on ? 'near' : here === 6 ? 'here' : 'away'; app.eggUp = U.damp(app.eggUp || 0, Math.abs(p.x - 330) < 280 && p.y < y - 130 ? Math.max(0, y - 190 - p.y) : 0, 7, v.dt || 1 / 60); ui.egg(!!on, say, TX.last.call, 330, y - 112, y - 262 - app.eggUp);   // 主人公が鼻先にのぼったら、よける
    } else ui.egg(null);
    let goal = '', h = null; const C = S.count, lit = s.litCount(k), out = s.outCount(k); const miss = g.loose.filter((q) => q.sec === k && s.looseSt[q.i] === 0).length; const rocks = g.rocks.filter((r) => r.rail && r.sec === k && s.rockSt[r.i]).length;
    if (p.onRail) app.railT = now; if (s.phase === 'ride') goal = `용의 머리까지, 뼈를 울리며 가자${p.ball || s.stat.sparks ? `<small>　받아 낸 빛 <b>${s.stat.sparks}</b>${s.cleared ? ` / ${s.sparks.length}` : ''}</small>` : ''}`;
    else if (s.phase === 'head') goal = (s.cleared ? TX.last.again : TX.last.goal) + (last === 'near' ? '' : ui.go(last === 'here' ? TX.last.from : TX.last.name));
    else if (s.palSt[0] !== 2) goal = "언덕의 화석을 발굴하자.";
    else if (s.awake[k]) { const fn = g.finds.filter((q) => q.sec === k), fg = fn.filter((q) => s.findSt[q.i]).length, pl = g.pals.some((q, i) => q.sec === k && s.palSt[i] !== 2); goal = (here < 5 ? "관문이 열렸다. 다음 지층으로 가자." : "관문이 열렸다. 용의 머리로 가자.") + (fg < fn.length || pl ? `<small> 이 지층에는 아직 묻힌 것이 있다.</small>` : ''); }
    else if (out + rocks < C - miss && out < C) goal = miss && out >= C - miss - rocks * 2 ? "떨어진 뼈를 흙 속에서 찾아보자." : `용의 척추를 따라 파서 뼈를 드러내자 (남은 뼈 ${C - out}개).`;
    else if (miss) goal = g.loose.some((q) => q.sec === k && q.float && !s.looseSt[q.i]) ? "뼈가 한 개 부족하다. 바람에 날리는 뼈를 향해 구른 뒤 뛰어들자." : `뼈가 ${miss}개 부족하다. 푸르스름한 파문이 일어나는 곳을 파자.`; else if (rocks) goal = "속도를 내서 굴러 검은 바위를 부수자."; else if (lit < C) goal = "뼈를 모두 찾았다! 마디 시작점에서 굴러 뼈를 모두 밝히자.";
    ui.goal(goal, last);
    if (app.lastFail && now - app.lastFail.t < 3.4) { const f = app.lastFail; if (f.k === 'rock') h = ['rock' + (tut.woke || 0), `속도 <i class="pw"><u style="width:${Math.round(f.f * 100)}%"></u></i> ${f.f < .65 ? "가 부족하다" : "조금만 더"}. 불이 켜진 뼈가 속도를 붙여 준다. <kbd>R</kbd>로 처음부터 다시.`, f.x, f.y]; else h = ['gate' + f.left, `관문이 아직 닫혀 있다. 밝히지 않은 뼈가 <b>${f.left}개</b> 남았다.`, f.x, f.y]; }
    else if (s.phase === 'ride') {
      if (!p.ball) { app.rollT = 0; if (p.ground || p.stillT > .3) h = ['rl', '<kbd>오른쪽 클릭</kbd>(<kbd>Shift</kbd>)으로 몸을 감아 구른다', p.x, p.y - 40]; }
      else { if (!app.rollT) { app.rollT = now; $('#card').classList.remove('on'); } if (now - app.rollT > .5 && now - app.rollT < 7 && !s.stat.rideHops) h = ['sp', '<kbd>Space</kbd>로 뛰어 빛을 받아 내자<small>　놓쳐도 노래는 이어진다</small>', p.x, p.y - 86]; }
    }
    else if (s.phase === 'dig' && here === 0 && !tut.woke) {
      const m = g.pals[0]; if (s.palSt[0] === 0) { if (p.x < 1238 && s.palP[0] === 0) h = ['mv', "<kbd>D</kbd>로 오른쪽으로. 빛이 나는 곳에 뭔가 묻혀 있다.", p.x, p.y - 34]; else h = ['dg', "<kbd>왼쪽 버튼</kbd>을 누른 채 화석 주변을 파자.", m.x, m.y - 60]; }
      else if (s.palSt[0] === 2 && !tut.curl) { if (p.x < 1455) h = ['up', "용의 꼬리 쪽으로. 뼈 위에 올라가 보자.", p.x, p.y - 40]; else h = ['cl', "<kbd>오른쪽 클릭</kbd>(<kbd>Shift</kbd>)으로 몸을 말아 구르자.", p.x, p.y - 40]; }
      else if (tut.curl && !p.ball && out < C) { if (p.x < 1640 && s.bst[0][4] === 0) h = ['dg2', "흙을 걷어내면 뼈가 드러난다. 척추를 따라 파 들어가자.", p.x, p.y - 40]; }
      else if (p.ball && p.spd < 40 && p.stillT > .5 && out < C) h = ['st', "흙에 막혔다. <kbd>왼쪽 버튼</kbd>으로 파기 시작하면 원래 모습으로 돌아온다.", p.x, p.y - 36];
      if (!h && out === C && lit < C && !p.ball && (p.x > 1700)) h = ['rt', "뼈를 모두 찾았다! <kbd>R</kbd>로 마디 시작점으로 돌아가 굴러 보자.", p.x, p.y - 40];
    } else if (s.phase === 'dig' && !p.ball && out === C && lit < C && !rocks && U.hyp(p.x - s.headPos(k).x, p.y - s.headPos(k).y) > 500) h = ['rt2', "<kbd>R</kbd> 마디 시작점으로", p.x, p.y - 40];
    if (p.drop > 0) tut.drop = 1; if (s.stat.hopped) tut.hop = 1;
    if (!h && !p.ball && p.onRail && app.mouse.l && p.aimy > .55 && !tut.drop) { app.dnT = (app.dnT || 0) + 1; if (app.dnT > 50) h = ['dn', "<kbd>S</kbd>로 뼈 아래로 내려갈 수 있다.", p.x, p.y - 40]; }
    if (!h && p.ball && p.onRail && s.phase === 'dig' && k >= 1 && !s.awake[k] && !tut.hop && p.spd > 260) { tut.hopN = (tut.hopN || 0) + 1; if (tut.hopN < 300) h = ['hop', "<kbd>Space</kbd>로 뛰어 뼈에 착지하면 화음이 울리고 속도가 붙는다.", p.x, p.y - 58]; }
    if (!h && !p.ball && s.phase === 'dig' && !s.findSt.some((q) => q)) { const q = g.finds.find((q) => q.sec === k && U.hyp(q.x - p.x, q.y - p.y) < 300); if (q) h = ['fd' + q.i, "뭔가 빛나고 있다.", q.x, q.y - 30]; }
    if (!h && !p.ball && s.phase === 'dig' && app.mouse.l && p.aimy < -.5 && app.miss && now - app.miss < .3) { app.upN = (app.upN || 0) + 1; if (app.upN > 40 && app.upN < 900) h = ['up', "손이 닿지 않는다. <kbd>Space</kbd>를 누른 채 위를 파면 올라갈 수 있다.", p.x, p.y - 44]; }
    if (h && $('#card').classList.contains('on')) { if (h[0].startsWith('rock') || h[0].startsWith('gate')) $('#card').classList.remove('on'); else if (h[0] !== 'rl') h = null; }
    if (h && app.mode === 'play') ui.hint(h[0], h[1], h[2], h[3]); else ui.hint('');
    const K = []; if (p.ball) { K.push(['A / D', "기울이기"], ['Space', s.palSt[2] === 2 ? "뛰기 · 길게 눌러 날기" : "뛰기"], ["오른쪽 클릭", "원래 모습으로"]); } else { K.push(['A / D', "걷기"], ["왼쪽 버튼", "파기"], ['Space', "뛰기 · 벽 오르기"]); if (now - (app.railT || -9) < .5) K.push(['S', "뼈 아래로"]); if (s.palSt[0] === 2) K.push(["오른쪽 클릭", "구르기"]); } if (s.palSt[0] === 2) K.push(['R', p.ball ? "처음부터" : "마디 시작점으로"]); if (s.phase === 'head') K.push(['E', TX.last.name]); K.push(['M', "지도"], ['Esc', "메뉴"]); ui.keys(K);
    ui.spine(s, k, app.lastNote && app.lastNote.sec === k && now - app.noteT < .25 ? app.lastNote.i : null, now); ui.pals(s); ui.chain(p.ball ? s.chain : 0, p.x, p.y, HO.SC[k]);
    if (here !== app.layerSeen) { app.layerSeen = here; app.audio.layer = here; if (here < 6 && s.phase === 'dig' && here > (app.deep || 0)) { setTimeout(() => ui.card(`제${TX.num[here]}지층`, TX.layer[here], TX.layerSub[here], 3400), 900); } } app.deep = Math.max(app.deep || 0, here);
  };

  /* ---------- 毎こま ---------- */
  app.input = function () { const k = app.keys, w = app.view.toWorld(app.mouse.x, app.mouse.y); const a = HO.noInput(); a.left = k.KeyA || k.ArrowLeft ? 1 : 0; a.right = k.KeyD || k.ArrowRight ? 1 : 0; a.down = k.KeyS || k.ArrowDown || app.press.down ? 1 : 0; a.jumpHeld = k.Space || k.KeyW || k.ArrowUp ? 1 : 0; a.jump = app.press.jump; a.roll = app.press.roll; a.dig = app.mouse.l ? 1 : 0; a.aimx = w[0]; a.aimy = w[1]; return a; };
  app.frame = function (dt) {
    const v = app.view, s = app.sim; let inp = null; const playing = app.mode === 'play';
    if (playing) {
      inp = app.testInput ? app.testInput() : app.input(); app.press.jump = app.press.roll = app.press.down = 0; v.digging = !!inp.dig; if (v.stop > 0) v.stop -= dt; else app.acc += dt * app.speed; let n = 0;
      while (app.acc >= HO.DT && n < 40) { app.acc -= HO.DT; s.step(inp); inp.jump = 0; inp.roll = 0; n++; if (s.ev.length) { const E = s.ev.splice(0); for (const e of E) app.event(e); } if (app.mode !== 'play') break; } if (n >= 40) app.acc = 0; app.saveT += dt; if (app.saveT > 25 && s.phase !== 'ride') app.save();
    }
    if (app.mode !== 'pause') { v.update(dt, inp); app.ui.bar(dt); if (app.mode === 'play') app.guide(); } app.audio.tick(s, v, playing); v.draw();
  };
  let last = 0; const loop = (t) => { root.requestAnimationFrame(loop); if (app.hold) { last = t; return; } const dt = U.clamp((t - last) / 1000, 0, .1); last = t; app.fps = U.lerp(app.fps || 60, 1 / Math.max(.001, dt), .05); try { app.frame(dt); } catch (e) { app.fail(e); } };
  app.fail = function (e) { console.error(e); app.errs = (app.errs || 0) + 1; app.lastErr = String(e && e.stack || e); if (app.errs > 20) { app.hold = true; $('#err').textContent = "게임이 멈췄습니다. 페이지를 새로고침하세요. 진행 내용은 저장되어 있습니다."; $('#err').classList.remove('hide'); } };

  /* ---------- 入力 ---------- */
  function bind() {
    const cv = $('#gl'); addEventListener('mousemove', (e) => { app.mouse.x = e.clientX; app.mouse.y = e.clientY; }); addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('mousedown', (e) => { app.audio.start(); app.mouse.x = e.clientX; app.mouse.y = e.clientY; if (app.mode === 'cine') { if (e.button === 0) app.skipHeld = true; return; } if (e.button === 0) { app.mouse.l = true; app.digAt = performance.now(); if (app.mode === 'play' && app.eggAt(e.clientX, e.clientY)) app.eggTap(); } if (e.button === 2 && app.mode === 'play') app.press.roll = 1; e.preventDefault(); });
    /* 画面の「E」のボタン。掘るために続けて押している手が、たまたま重なっても始まらないように、直前に掘っていたら受けつけない */
    const hud = $('#hud'), go = (e) => e.target.closest && e.target.closest('.go'); hud.addEventListener('mousedown', (e) => { if (!go(e)) return; e.preventDefault(); e.stopPropagation(); app.audio.start(); if (e.button === 2 && app.mode === 'play') app.press.roll = 1; }); hud.addEventListener('click', (e) => { if (!go(e)) return; e.stopPropagation(); if (app.mouse.l || performance.now() - (app.digAt || 0) < 400) return; app.startLast(); });
    addEventListener('mouseup', (e) => { if (e.button === 0) { if (app.mouse.l) app.digAt = performance.now(); app.mouse.l = false; app.skipHeld = false; } }); addEventListener('blur', () => { app.keys = {}; app.mouse.l = false; app.skipHeld = false; if (app.mode === 'play' && !app.noBlur) { app.save(); app.pause('menu'); } });
    addEventListener('keydown', (e) => { if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && app.mode !== 'title' && app.mode !== 'end' && app.mode !== 'pause') e.preventDefault(); if (e.repeat) return; app.audio.start(); if (app.mode === 'cine') { if (e.code === 'Space' || e.code === 'Enter') app.skipHeld = true; if (e.code === 'Escape' && !app.view.under) app.skipNow = 1; return; }
      if (app.mode === 'pause') { if (e.code === 'Escape' || e.code === 'KeyM' || e.code === 'Tab') { e.preventDefault(); app.resume(); } return; } if (app.mode === 'title') { if (e.code === 'Escape') app.ui.closePanel(); return; } if (app.mode !== 'play') return; app.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') app.press.jump = 1; if (e.code === 'KeyS' || e.code === 'ArrowDown') app.press.down = 1; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') app.press.roll = 1; if (e.code === 'KeyR' && app.sim.palSt[0] === 2) app.sim.home(); if (e.code === 'KeyE') app.startLast(); if (e.code === 'KeyM' || e.code === 'Tab') app.pause('map'); if (e.code === 'Escape') app.pause('menu'); });
    addEventListener('keyup', (e) => { app.keys[e.code] = false; if (e.code === 'Space' || e.code === 'Enter') app.skipHeld = false; }); addEventListener('resize', () => { if (app.mode === 'title') app.ui.logo(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && app.mode === 'play') app.save(); }); addEventListener('beforeunload', () => { if (app.mode === 'play' || app.mode === 'pause') app.save(); });
  }
  addEventListener('load', () => { try { app.audio = new HO.Audio(); app.view = new HO.View($('#gl')); app.ui = new HO.UI(app); app.applyOpt(); bind(); app.toTitle(); root.requestAnimationFrame(loop); } catch (e) { console.error(e); app.lastErr = String(e.stack || e); $('#err').innerHTML = "이 게임은 WebGL 2를 지원하는 브라우저가 필요합니다.<br>최신 Chrome · Edge · Firefox · Safari에서 다시 시도하세요."; $('#err').classList.remove('hide'); } });
})(window);
