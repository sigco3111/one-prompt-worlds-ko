// ふみあと崖町 ― 起動・タイトル・ゲームの流れ・エンディング・検証用フック
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Sim = FM.Sim, Story = FM.Story, Rn = FM.Render, UIm = FM.UI;
  const CS = D.CS, W = D.W;
  const $ = (id) => document.getElementById(id);

  const M = { state: 'title', S: null, demo: null, last: 0, hold: false, titleT: 0, err: null, ending: null, frames: 0 };

  const INTRO = "바다로 튀어나온 큰 절벽, 절벽마을.\n해변에는 어부, 바위 안에는 불지기, 절벽 위에는 덩굴 직조공 일족이 따로 삽니다.\n\n당신은 바람을 타고 여행하는 「바람의 목수」입니다.\n주민들이 매일 오르는 바위의 발자국을 보고, 그들의 눈에 비친 모습도 들여다보며 계단과 다리, 공방을 지으세요.\n\n세 일족이 이어지는 날, 절벽 꼭대기에서 첫 야시장이 열립니다.";

  function boot() {
    Rn.init($('cv'));
    G.addEventListener('resize', () => Rn.resize());
    UIm.loadSettings();
    UIm.init(M);
    M.demo = Sim.newGame(31415);
    for (let k = 0; k < 600; k++) Sim.tick(M.demo, 0.1);
    M.demo.time = 7.2;
    $('btnNew').addEventListener('click', () => { FM.Audio.start(); FM.Audio.sfx('click'); showIntro(); });
    $('btnCont').addEventListener('click', () => { FM.Audio.start(); FM.Audio.sfx('click'); continueGame(); });
    $('btnTitleSet').addEventListener('click', () => { FM.Audio.start(); UIm.openSettings(true); });
    $('btnIntro').addEventListener('click', () => { FM.Audio.sfx('click'); startNew(); });
    G.addEventListener('pointerdown', () => FM.Audio.start(), { once: true });
    G.addEventListener('beforeunload', () => { if (M.state === 'play' && M.S) FM.Save.save(M.S); });
    showTitle();
    requestAnimationFrame(loop);
  }

  function refreshTitle() {
    const info = FM.Save.info();
    $('btnCont').disabled = !info;
    $('contInfo').textContent = info ? info.day + "일째 · 주민 " + info.pop + "명" + (info.ending ? " · 야시장 이후" : '') : "저장된 기록이 없습니다.";
  }
  function showTitle() {
    M.state = 'title';
    $('title').classList.remove('hidden');
    $('intro').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('ending').classList.add('hidden');
    Rn.R.zd = Math.max(2, Math.round(2 * Rn.R.dpr));
    Rn.resetWorld();
    refreshTitle();
  }
  function toTitle() { M.S = null; UIm.reset(); showTitle(); }
  function showIntro() {
    M.state = 'intro';
    $('title').classList.add('hidden');
    $('intro').classList.remove('hidden');
    $('introText').textContent = INTRO;
  }
  function enterPlay(S) {
    M.S = S;
    M.state = 'play';
    UIm.reset();
    Rn.resetWorld();
    $('title').classList.add('hidden');
    $('intro').classList.add('hidden');
    $('hud').classList.remove('hidden');
    UIm.setSpeed(S.speedIdx !== undefined ? S.speedIdx : 1);
    UIm.refreshTools(true);
  }
  function startNew(seed) {
    const S = Sim.newGame(seed || 20261220);
    S.speedIdx = 1;
    M.loadedUnlock = false;
    enterPlay(S);
    Rn.R.zd = Math.max(2, Math.round(2 * Rn.R.dpr));
    Rn.centerOn(36 * CS, 90 * CS);
    Story.setHint(S, 'start');
    FM.Story.note(S, "1일째 아침.", 'day', -1);
    return S;
  }
  function continueGame() {
    let S = null;
    try { S = FM.Save.load(); } catch (e) { console.error(e); }
    if (!S) { UIm.toast("저장 기록을 불러오지 못했습니다."); return; }
    M.loadedUnlock = true;
    enterPlay(S);
    M.loadedUnlock = true;
    Rn.R.zd = Math.max(2, Math.round(2 * Rn.R.dpr));
    const p = D.COMS.fish.hub;
    Rn.centerOn(p[0] * CS, p[1] * CS - 80);
    UIm.toast(Sim.dayOf(S) + "일째부터 이어 합니다.");
  }

  // タイトルの背景：崖をゆっくりめぐるカメラ
  const TITLE_PATH = [[30, 94], [50, 86], [70, 70], [84, 62], [96, 30], [126, 24], [150, 26], [168, 44], [120, 74], [60, 92]];
  function titleCam(dt) {
    M.titleT += dt;
    const seg = 14;
    const t = M.titleT / seg;
    const i = Math.floor(t) % TITLE_PATH.length, f = t - Math.floor(t);
    const a = TITLE_PATH[i], b = TITLE_PATH[(i + 1) % TITLE_PATH.length];
    const e = f * f * (3 - 2 * f);
    Rn.centerOn((a[0] + (b[0] - a[0]) * e) * CS, (a[1] + (b[1] - a[1]) * e) * CS);
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (M.hold) return;
    let dt = (ts - M.last) / 1000;
    M.last = ts;
    if (!(dt > 0) || dt > 1) dt = 0.016;
    step(Math.min(dt, 0.1));
  }

  function step(dt) {
    M.frames++;
    try {
      if (M.state === 'title' || M.state === 'intro') {
        Sim.update(M.demo, dt * 2.5 / Math.max(0.01, M.demo.speed));
        titleCam(dt);
        Rn.frame(M.demo, dt, {});
        if (M.frames % 10 === 0) Rn.warmChunks(M.demo, 2);
        FM.Audio.updateMusic(M.demo, true);
        FM.Audio.updateAmbience(M.demo, Rn.R.cam.x / CS + 30, Rn.R.cam.y / CS + 20, dt);
        return;
      }
      if (M.state !== 'play' || !M.S) return;
      const S = M.S;
      const UI = UIm.UI;
      const modalOpen = !$('modal').classList.contains('hidden');
      const slow = UI.gaze ? 0.3 : 1;
      // どこかで失敗しても、ほかの処理（とくに描画）は止めない
      if (!modalOpen) guard('sim', () => Sim.update(S, dt * slow), () => recover(S));
      guard('ui', () => UIm.update(dt));
      guard('render', () => Rn.frame(S, dt, UIm.renderOpts()));
      guard('after', () => UIm.afterFrame(dt));
      if (M.frames % 6 === 0) Rn.warmChunks(S, 1);
      const R = Rn.R;
      FM.Audio.updateMusic(S, false);
      FM.Audio.updateAmbience(S, (R.cam.x + R.vw / R.zd / 2) / CS, (R.cam.y + R.vh / R.zd / 2) / CS, dt);
      flow(S, dt);
      if (S.wantSave) { S.wantSave = false; if (FM.Save.save(S)) UIm.toast(Sim.dayOf(S) + "일째 아침. 저장했습니다."); }
    } catch (e) {
      if (!M.err) console.error(e);
      M.err = e;
    }
  }

  // はじめての夜市がひらかれた日
  function mDay(S) { return S.market && S.market.start !== undefined ? Math.floor(S.market.start / 24) + 1 : Sim.dayOf(S); }
  function guard(name, fn, onErr) {
    try { fn(); }
    catch (e) {
      M.errN = (M.errN || 0) + 1;
      if (!M.err || M.errN < 5) console.error('[' + name + ']', e);
      M.err = e;
      if (onErr) { try { onErr(); } catch (e2) { } }
    }
  }
  // 住民の状態がこわれたら、その場で立て直す
  function recover(S) {
    for (const a of S.agents) {
      if (a.path && !a.act) a.path = null;
      if (a.act && a.act.phase === 'go' && !a.path) a.act.phase = 'do';
      if (a.cell < 0 || !isFinite(a.x) || !isFinite(a.y)) { try { Sim.rescue(S, a); } catch (e) { } }
    }
  }
  // 夜市とエンディングの演出
  function flow(S, dt) {
    const UI = UIm.UI;
    if (S.market.state === 'on' && S.market.count === 1 && !S.flags.marketSeen) {
      S.flags.marketSeen = 1;
      UIm.selectTool(null);
      UIm.endGaze();
      UI.glide = { x: 86 * CS, y: 21 * CS };
      UIm.setSpeed(1);
    }
    if (S.flags.ending && !S.flags.endingShown && !M.ending) {
      M.ending = { t: 0, phase: 0 };
      UIm.selectTool(null);
      UIm.endGaze();
      UIm.hideBanner();
      UIm.setSpeed(1);
      document.body.classList.add('cine');
      Rn.R.endingFx = true;
      // 浜 → 坑道 → 蔦の森 → 風見の広場 と、ふみあとをたどる
      const P = [D.COMS.fish.hub, D.COMS.fire.hub, D.COMS.vine.hub, D.PLAZA].map(([x, y]) => [x * CS + 8, y * CS - 24]);
      M.ending.path = P;
      M.ending.zoom = Rn.R.zd;
      Rn.setZoom(Math.max(1, Math.round(Rn.R.dpr)));
      Rn.centerOn(P[0][0], P[0][1]);
    }
    if (M.ending) {
      const E = M.ending;
      E.t += dt;
      UI.glowTrails = Math.min(1, E.t / 2.5);
      if (E.phase === 0) {
        const seg = 3.4, P = E.path;
        const tt = Math.min(P.length - 1, E.t / seg);
        const i = Math.min(P.length - 2, Math.floor(tt)), f = tt - i;
        const e = f * f * (3 - 2 * f);
        UI.glide = null;
        Rn.centerOn(P[i][0] + (P[i + 1][0] - P[i][0]) * e, P[i][1] + (P[i + 1][1] - P[i][1]) * e);
        if (E.t > 0.6 && !E.shown) {
          E.shown = 1;
          const st = S.stats;
          $('ending').classList.remove('hidden');
          $('ending').querySelector('.etitle').textContent = "첫 야시장";
          $('ending').querySelector('.etext').textContent = mDay(S) + "일째 밤, 절벽 꼭대기에 불이 켜졌다.\n주민 " + S.agents.length + "명 · 지은 것 " + st.builds + " · 만남 " + st.meets + " · 이루어진 소망 " + st.dreams + "\n이 절벽에 새겨진 모든 발자국.";
          FM.Audio.sfx('lantern');
        }
        if (E.t > seg * (P.length - 1) + 3.5) { E.phase = 1; openEndingBook(S); }
      }
    }
  }
  function openEndingBook(S) {
    const st = S.stats;
    const big = S.book.filter(e => e.big);
    const disc = Object.keys(S.discover).length;
    let h = "<h2>발자국 절벽마을: 첫 야시장</h2>" +
      "<p>세 일족이 처음으로 같은 밤하늘 아래에 모였습니다. 해변의 뱃노래, 갱도의 망치 소리, 덩굴 숲의 피리 소리. 이제 절벽마을의 야시장은 사흘마다 열립니다.</p>" +
      "<table><tr><td>야시장이 열린 날</td><td>" + mDay(S) + "일째</td><td>주민</td><td>" + S.agents.length + "명</td></tr>" +
      "<tr><td>지은 것</td><td>" + st.builds + "</td><td>바위 오르기</td><td>" + st.climbs + "회</td></tr>" +
      "<tr><td>첫 만남</td><td>" + Object.keys(S.met).length + "쌍</td><td>이루어진 소망</td><td>" + st.dreams + '</td></tr>' +
      "<tr><td>발견</td><td>" + disc + ' / ' + Object.keys(Story.DISC).length + "</td><td>거래</td><td>" + st.trades + "회</td></tr></table>" +
      "<h3>추억 수첩에서</h3><div class=\"book\">";
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // 絵のあるできごとを優先して、最後の12件
    const pickB = big.filter(e => e.thumb).slice(-12);
    const list = pickB.length >= 6 ? pickB : big.slice(-12);
    for (const e of list) {
      const tx = (e.title && e.text.indexOf(e.title + ": ") === 0) ? e.text.slice(e.title.length + 1) : e.text;
      h += '<div class="be big">' + (e.thumb ? '<img src="' + e.thumb + '">' : '') + '<div><div class="bd">' + e.day + "일째</div><div class=\"btl\">" + esc(e.title || '') + '</div><div>' + esc(tx) + '</div></div></div>';
    }
    h += "</div><div class=\"mbtns\"><button id=\"eCont\" class=\"big\">마을 만들기 계속</button><button id=\"eTitle\">타이틀로</button></div>" +
      "<p style=\"font-size:12px;margin-top:10px\">계속하면 야시장은 사흘마다 열립니다. 아직 만나지 못한 발견과 양봉가의 불빛도 찾아보세요.</p>";
    UIm.openModal(h);
    S.flags.endingShown = 1;
    FM.Save.save(S);
    const fin = () => { $('ending').classList.add('hidden'); document.body.classList.remove('cine'); Rn.R.endingFx = false; UIm.UI.glowTrails = 0; M.ending = null; };
    UIm.UI.onModalClose = fin;
    $('eCont').addEventListener('click', () => { UIm.closeModal(); });
    $('eTitle').addEventListener('click', () => { UIm.UI.onModalClose = null; fin(); UIm.closeModal(); toTitle(); });
  }

  // ---------------- 検証用フック ----------------
  G.FMA = {
    M, get S() { return M.S; },
    hold(on) { M.hold = on !== false; },
    step(n, dt) { for (let k = 0; k < (n || 1); k++) step(dt || 1 / 60); },
    newGame(seed) { const S = startNew(seed); return !!S; },
    skipHint() { if (M.S) M.S.hint = null; },
    build(spec) { return UIm.tryBuild(spec); },
    sim(sec, dt) { const S = M.S; const n = Math.round(sec / (dt || 0.1)); for (let k = 0; k < n; k++) Sim.tick(S, dt || 0.1); },
    cam(x, y, z) { if (z) Rn.R.zd = z; Rn.centerOn(x * CS, y * CS); UIm.UI.glide = null; },
    cellScreen(x, y) { return Rn.worldToScreen(x * CS + 8, y * CS + 8); },
    agentScreen(id) { const a = Sim.agentById(M.S, id); return a ? Rn.worldToScreen(a.x, a.y - 8) : null; },
    select(id) { const a = Sim.agentById(M.S, id); if (a) UIm.selectAgent(a); },
    state() { const S = M.S; if (!S) return { state: M.state }; return { state: M.state, day: Sim.dayOf(S), hour: Sim.hourOf(S), res: S.res, pop: S.agents.length, lantern: S.lantern, market: S.market, flags: S.flags, err: M.err ? String(M.err.stack || M.err) : null }; },
    err() { return M.err ? String(M.err.stack || M.err) : null; },
    toTitle, continueGame, showIntro, startNew,
    // 検証用：計画どおりに建てながら、時間を一気に進める
    runPlan(plan, untilDay, untilHour, stop) {
      const S = M.S; let f = 0; const log = [];
      M.planK = M.planK || 0;
      const sp = S.speed; S.speed = 1;
      const done = () => Sim.dayOf(S) > untilDay || (Sim.dayOf(S) === untilDay && Sim.hourOf(S) >= (untilHour || 0));
      while (!done()) {
        Sim.update(S, 1 / 20); f++;
        if (plan && M.planK < plan.length && f % 40 === 0) {
          const p = plan[M.planK];
          const r = Sim.build(S, p);
          if (r.ok) { log.push('d' + Sim.dayOf(S) + ' ' + (p.type || p.kind)); M.planK++; }
          else if (!/^자재가 부족합니다/.test(r.reason)) { log.push('FAIL ' + (p.type || p.kind) + ' ' + r.reason); M.planK++; }
        }
        if (stop === 'market' && S.market.state === 'on') break;
        if (stop === 'ending' && S.flags.ending) break;
        if (f > 400000) break;
      }
      S.speed = sp;
      return { log, day: Sim.dayOf(S), hour: Sim.hourOf(S), k: M.planK, market: S.market.state };
    },
  };
  M.toTitle = toTitle;
  M.refreshTitle = refreshTitle;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
