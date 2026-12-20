/* 家系樹 ― 起動・場面の切りかえ・保存・入力 */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const SC = KJ.SC;

  const G = KJ.G = { S: null, t: 0, dt: 0, scene: null, sceneName: '', fit: 1, pr: 1, settings: { muted: false }, manual: false };
  const stage = document.getElementById('stage');
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  G.ui = document.getElementById('ui');

  // ---- 設定 -----------------------------------------------------------------
  try { const st = JSON.parse(localStorage.getItem(D.SETTINGS_KEY) || '{}'); if (st && typeof st === 'object') Object.assign(G.settings, st); } catch (e) { /* */ }
  AU.setMuted(G.settings.muted);
  function saveSettings() { try { localStorage.setItem(D.SETTINGS_KEY, JSON.stringify(G.settings)); } catch (e) { /* */ } }

  // ---- 画面の大きさ -------------------------------------------------------------
  function resize() {
    const ww = root.innerWidth, wh = root.innerHeight;
    const fit = Math.min(ww / 1280, wh / 720);
    G.fit = fit;
    stage.style.transform = `translate(${Math.round((ww - 1280 * fit) / 2)}px, ${Math.round((wh - 720 * fit) / 2)}px) scale(${fit})`;
    const pr = U.clamp((root.devicePixelRatio || 1) * fit, 1, 2.5);
    if (Math.abs(pr - G.pr) > 0.02 || cv.width !== Math.round(1280 * pr)) {
      G.pr = pr;
      cv.width = Math.round(1280 * pr); cv.height = Math.round(720 * pr);
      W.setScale(pr);
    }
  }
  root.addEventListener('resize', resize);
  resize();

  // ---- 保存 -------------------------------------------------------------------
  G.save = function () {
    if (!G.S) return;
    try { localStorage.setItem(D.SAVE_KEY, E.serialize(G.S)); } catch (e) { /* 保存できない環境でも遊べる */ }
  };
  G.loadSave = function () {
    try {
      const txt = localStorage.getItem(D.SAVE_KEY);
      if (!txt) return null;
      return E.deserialize(txt);
    } catch (e) { return null; }
  };
  G.newGame = function (seed) {
    G.S = E.newGame(seed);
    UI.clearPortraits(); A.clearCaches();
    G.save();
    G.setScene('intro');
  };
  G.resume = function (S) {
    G.S = S;
    UI.clearPortraits(); A.clearCaches();
    if (S.phase === 'exp' && S.exp) G.setScene('map', {});
    else if (S.phase === 'ending' || S.ended) G.setScene('ending', { final: true });
    else G.setScene('hill', {});
  };

  // ---- 場面 -------------------------------------------------------------------
  G.setScene = function (name, arg) {
    if (G.scene && G.scene.exit) G.scene.exit();
    UI.closeAll(); UI.hideTip(); UI.hintDone(null); UI.clearBubbles();
    document.getElementById('toasts').innerHTML = '';
    G.ui.innerHTML = '';
    G.sceneName = name;
    G.scene = SC[name];
    const st = document.getElementById('stage');
    if (st) st.dataset.scene = name; // 場面ごとに知らせの位置を変える（丘では上の帯をよける）
    G.scene.enter(arg || {});
  };

  // ---- 共通のボタン・窓 -------------------------------------------------------------
  G.muteButton = function () {
    const b = UI.btn('', 'small mute', () => {
      G.settings.muted = !G.settings.muted;
      AU.setMuted(G.settings.muted);
      saveSettings();
      upd();
    }, { title: "소리 켜기·끄기 (M 키)" });
    function upd() { b.innerHTML = G.settings.muted ? "♪ 소리 끔" : "♪ 소리 켬"; b.classList.toggle('muted', G.settings.muted); }
    upd();
    b._upd = upd;
    return b;
  };
  G.menu = function () {
    const box = UI.el('div', 'menu');
    box.innerHTML = "<div class=\"mn-t\">메뉴</div><p class=\"dim\">진행이 자동으로 저장됩니다.</p>";
    const m = UI.modal(box, { cls: 'menu-modal' });
    const col = UI.el('div', 'col');
    col.appendChild(UI.btn("가계 기록", '', () => { m.close(); UI.book(G.S); }));
    col.appendChild(UI.btn("플레이 방법", '', () => { m.close(); G.help(); }));
    col.appendChild(G.muteButton());
    col.appendChild(UI.btn("타이틀로 돌아가기", 'small', () => { m.close(); G.setScene('title'); }));
    col.appendChild(UI.btn("닫기", 'small', () => m.close()));
    box.appendChild(col);
  };
  G.help = function () {
    const box = UI.el('div', 'help');
    box.innerHTML = `<div class="mn-t">플레이 방법</div>
      <div class="hp-grid">
        <div><b>목표</b><p>황야 북쪽 끝의 <b>샘</b>을 되살리세요. 샘을 열 능력이 있는 아이를 데려가야 합니다.</p></div>
        <div><b>여행 준비</b><p>언덕 앞 아이를 클릭해 함께 여행할 동료를 최대 3명 고릅니다. 아이의 특징(덩굴손·빛나는 꽃·솜털 등)은 황야에서 쓸 수 있는 능력입니다.</p></div>
        <div><b>황야의 여행</b><p>칸을 클릭하면 거기까지 걷습니다. 걸음마다 물을 씁니다. 왼쪽의 「귀환에 필요한 물」보다 물이 적으면 언덕에 돌아갈 수 없습니다. 점선 안쪽에서는 귀환할 수 있습니다.</p></div>
        <div><b>물방울과 쉼터</b><p>모아 온 물방울로 아이가 태어납니다. 물가나 동료 나무의 그늘에서 물을 채웁니다.</p></div>
        <div><b>뿌리내리기</b><p>아이들은 여행 도중에도 뿌리내려 황야의 나무가 될 수 있습니다. 동료에게 물을 남기고 이후 여행의 쉼터가 됩니다. 다음 세대에 유품 열매가 달립니다.</p></div>
        <div><b>심기와 싹 틔우기</b><p>돌아온 아이를 언덕에 심으면 나무가 됩니다. 이웃 나무끼리 열매를 맺습니다. 물방울 1개로 아이가 태어나면 부모 나무의 특징을 하나씩 이어받습니다. 특징 두 개가 합쳐져 새 능력이 생기기도 합니다.</p></div>
      </div>
      <p class="dim">키: B 가계 기록 / M 소리 켜기·끄기 / Esc 창 닫기</p>`;
    const m = UI.modal(box, { cls: 'help-modal' });
    box.appendChild(UI.btn("닫기", 'small', () => m.close()));
  };

  // ---- 入力 -----------------------------------------------------------------------
  function toStage(e) {
    const r = stage.getBoundingClientRect();
    return { x: (e.clientX - r.left) / G.fit, y: (e.clientY - r.top) / G.fit };
  }
  let audioReady = false;
  function wakeAudio() {
    if (audioReady) return;
    audioReady = true;
    AU.init();
    AU.refresh && AU.refresh();
  }
  root.addEventListener('pointerdown', wakeAudio, true);
  root.addEventListener('keydown', wakeAudio, true);
  cv.addEventListener('mousemove', (e) => { const p = toStage(e); if (G.scene && G.scene.mousemove) G.scene.mousemove(p.x, p.y); });
  cv.addEventListener('mouseleave', () => { if (G.scene && G.scene.mouseleave) G.scene.mouseleave(); });
  cv.addEventListener('click', (e) => {
    const p = toStage(e);
    if (UI.curHint) UI.hintDone(UI.curHint);
    if (G.scene && G.scene.click) G.scene.click(p.x, p.y, e);
  });
  root.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'm' || e.key === 'M') {
      G.settings.muted = !G.settings.muted; AU.setMuted(G.settings.muted); saveSettings();
      document.querySelectorAll('.mute').forEach((b) => b._upd && b._upd());
      UI.toast(G.settings.muted ? "소리를 껐습니다." : "소리를 켰습니다.", { ms: 1200 });
      return;
    }
    // どの場面でも、Esc はいちばん上の窓をとじる
    if (e.key === 'Escape' && UI.anyModal()) { UI.topModal().close(); return; }
    if (G.scene && G.scene.key) G.scene.key(e);
  });

  // ---- まわす -----------------------------------------------------------------------
  function step(dt) {
    G.dt = dt; G.t += dt;
    AU.tick();
    if (G.scene && G.scene.update) G.scene.update(dt);
    ctx.setTransform(G.pr, 0, 0, G.pr, 0, 0);
    ctx.clearRect(0, 0, 1280, 720);
    if (G.scene && G.scene.draw) {
      try { G.scene.draw(ctx); } catch (err) { console.error(err); }
    }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!G.manual) step(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- テストのための窓口（遊びには使わない）-----------------------------------------
  root.__kj = {
    G, KJ,
    // 画面が隠れて rAF が止まるときに、手で時間を進める
    step(n, dt) { for (let i = 0; i < (n || 1); i++) step(dt || 1 / 30); },
    manual(on) { G.manual = !!on; },
    // ステージ座標 → ページ座標
    toPage(x, y) { const r = stage.getBoundingClientRect(); return { x: r.left + x * G.fit, y: r.top + y * G.fit }; },
    hex(id) { const p = W.center(id); return this.toPage(p.x, p.y); },
    hexCR(c, r) { return this.hex(E.idOf(c, r)); },
    plot(i) { const p = SC.hill.plotPos(i); return this.toPage(p.x, p.y); },
    kid(id) { const d = SC.hill.debug(); const p = d.kidPos[id]; return p ? this.toPage(p.x, p.y - 20) : null; },
    fruit(fid) { const f = G.S.fruits.find((x) => x.id === fid); if (!f) return null; const p = SC.hill.fruitPos(f); return this.toPage(p.x, p.y); },
    scene() { return G.sceneName; },
    state() { return G.S; },
  };

  // ---- はじまり ---------------------------------------------------------------------
  G.setScene('title');
})(typeof window !== 'undefined' ? window : globalThis);
