/* 地図・まほう帳・設定・表紙・巻のおわり */
(function () {
  'use strict';
  const KM = window.KM, UI = KM.ui, P = KM.pen, B = KM.bg, el = UI.el, tap = UI.tap, esc = UI.esc, sin = Math.sin;
  const $ = id => document.getElementById(id), sfx = (n, ...a) => KM.sfx && KM.sfx[n] && KM.sfx[n](...a);

  // ---------------- 地図 ----------------
  const PIN = { gate: [560, 418], hall: [452, 236], class: [590, 288], court: [410, 344], tower: [236, 226], kitchen: [282, 420], lake: [760, 366], town: [842, 486], gorge: [742, 176], ruin: [890, 84] };
  const mapArt = cv => {
    const c = cv.getContext('2d'); c._s = 1; const r = KM.rng(77), tod = KM.from('gorge') && !KM.at('end') ? 'night' : KM.at('end') ? 'dawn' : 'day'; c.save(); c.beginPath(); c.rect(0, 0, 1000, 560); c.clip();
    c.save(); c.translate(0, -20); c.scale(1000 / 1280, 1); B.sky(c, tod, 600, [1180, 70]); c.restore(); const cl = B.CLOUD[tod]; for (let y = 60; y < 620; y += 46) { c.globalAlpha = .5; for (let i = 0; i < 6; i++) P.cloud(c, r.r(-60, 1000), y + r.r(-10, 10), r.r(150, 260), r.r(30, 46), cl[0], cl[1], r, 5); } c.globalAlpha = 1;
    const isle = (pts, col, col2, dep) => { P.shape(c, pts.map(p => [p[0] + 4, p[1] + dep]), P.mix('#7a6078', '#3a2a50', .3), P.INK, 4); P.shape(c, pts, P.lg(c, 0, 100, 0, 540, col, col2), P.INK, 4); };
    isle([[650, 210], [660, 130], [760, 60], [900, 40], [970, 100], [930, 180], [800, 226]], '#5f8f78', '#4a7568', 26); for (let i = 0; i < 26; i++) { const x = r.r(680, 940), y = r.r(90, 200); if (Math.hypot(x - 742, y - 176) > 46 && Math.hypot(x - 890, y - 84) > 54) P.pine(c, x, y, r.r(30, 46), '#3a6a66', '#4c8078'); }
    isle([[120, 260], [180, 180], [330, 150], [520, 160], [680, 210], [820, 290], [950, 400], [960, 500], [820, 540], [600, 500], [360, 500], [180, 440]], '#a9d07a', '#7fb068', 34);
    P.q(c, 700, 232, 716, 218, 712, 200, '#8a5a3e', 7); // 北の森への道
    P.line(c, [[560, 420], [520, 370], [460, 300], [452, 240]], '#ead9ae', 12); P.line(c, [[560, 420], [660, 420], [760, 440], [842, 486]], '#ead9ae', 12); P.line(c, [[460, 310], [330, 300], [240, 236]], '#ead9ae', 9); P.line(c, [[410, 344], [330, 390], [282, 414]], '#ead9ae', 9); P.line(c, [[590, 420], [660, 340], [700, 240]], '#ead9ae', 9);
    P.schoolFar(c, 470, 262, 1.02, '#e9d6cf', '#7a5aa8', '#ffe09a'); P.poly(c, [[222, 232], [226, 130], [262, 130], [266, 232]], '#d8c6d4', P.INK, 3); P.shape(c, [[214, 134], [244, 92], [274, 134]], '#6a4f9a', P.INK, 3, true, .3);
    P.shape(c, [[690, 372], [740, 334], [830, 340], [850, 380], [790, 406], [710, 400]], '#7fc4e6', P.INK, 3); P.ell(c, 790, 366, 14, 6, '#8fbf72', P.INK, 2); for (let i = 0; i < 7; i++) { const x = 800 + (i % 4) * 34 - (i > 3 ? -14 : 0), y = 460 + (i > 3 ? 42 : 8); P.rr(c, x - 12, y - 18, 24, 20, 2, '#fff0d4', P.INK, 2.4); P.poly(c, [[x - 16, y - 16], [x, y - 34], [x + 16, y - 16]], ['#e2806a', '#6a9ac8', '#e9b04f'][i % 3], P.INK, 2.4); }
    P.rr(c, 262, 384, 44, 26, 3, '#c98a6a', P.INK, 2.6); P.rr(c, 290, 366, 9, 20, 1, '#9a6a5a', P.INK, 2); for (let i = 0; i < 20; i++) { const x = r.r(150, 900), y = r.r(300, 500); if (![[410, 344], [282, 420], [560, 418], [770, 370], [860, 480]].some(p => Math.hypot(x - p[0], y - p[1]) < 70)) P.tree(c, x, y, r.r(24, 36), '#6fa85c', '#8fc46e', r); }
    P.shape(c, [[868, 92], [872, 66], [890, 54], [908, 66], [912, 92]], '#b6b0c8', P.INK, 3); const gr = { night: ['#5a62b4', .6], dawn: ['#ffd0d8', .25] }[tod]; if (gr) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = gr[1]; c.fillStyle = gr[0]; c.fillRect(0, 0, 1000, 560); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } P.vignette(c, -20, -20, 1040, 600, '60,30,80', .3); c.restore();
  };
  UI.openMap = async () => {
    if (KM.busy || !KM.story.mapOk()) return; UI.cancelAll(); await KM.story.beforeMap(); const S = KM.S; S.flags.mapUsed = 1; const m = UI.sheet('map', '<canvas width="1000" height="560"></canvas>', { x: true }); mapArt(m.s.querySelector('canvas')); el('div', 'lgd', '<i>？</i> 아직 확인하지 못한 궁금한 것', m.s); const g = KM.story.goal();
    for (const p of KM.story.PLACES) { const open = KM.story.open(p); if (!open && !['kitchen', 'lake', 'town'].includes(p)) continue; const here = S.place === p, b = el('button', 'pin' + (here ? ' here' : '') + (g.at === p && !here ? ' goal' : '') + (open ? '' : ' shut'), esc(KM.scenes[p].name), m.s), n = Object.keys(S.curios).filter(c => KM.CURIO[c] && KM.CURIO[c][0] === p && !KM.CURIO[c][3]()).length; if (n && open) b.innerHTML += `<small title="궁금한 것">？${n}</small>`; if (here) b.innerHTML += '<small>지금 여기</small>'; b.dataset.p = p; b.style.left = PIN[p][0] / 10 + '%'; b.style.top = PIN[p][1] / 5.6 + '%'; tap(b, () => { if (!open) { UI.toast('아직 갈 수 없다'); return; } m.end(); if (!here) KM.play.go(p); }); }
  };

  // ---------------- まほう帳 ----------------
  const TABS = [['word', '말'], ['hint', '길잡이'], ['curio', '궁금한 것'], ['phe', '실험 기록'], ['log', '방금 한 이야기']]; let tab = 'word', anim = [];
  UI.openBook = t => { if (KM.busy) return; UI.cancelAll(); if (t) tab = t; const m = UI.sheet('book', '<div id="tabs"></div><div id="page"></div>', { x: true, onClose: () => { anim = []; } }); TABS.forEach(([k, n]) => { const b = el('button', '', n + (k === 'curio' && UI.bookNew ? '<span class="dot"></span>' : ''), $('tabs')); b.dataset.t = k; tap(b, () => { sfx('page'); tab = k; page(); }); }); page(); return m; };
  const page = () => { const pg = $('page'), S = KM.S; anim = []; [...$('tabs').children].forEach(b => b.classList.toggle('on', b.dataset.t === tab)); pg.innerHTML = ''; pg.scrollTop = 0; PAGE[tab](pg, S); if (tab === 'curio') { UI.bookNew = 0; const d = $('tabs').querySelector('.dot'); if (d) d.remove(); } if (tab === 'log') pg.scrollTop = pg.scrollHeight; };
  const PAGE = {
    word(pg, S) {
      if (KM.ph(S.phase) >= 1) pg.insertAdjacentHTML('beforeend', `<h3>마법의 규칙</h3><div class="law">하나　만들지 않는다. 옮길 뿐.</div><div class="law">둘　빌리면 돌려준다.</div><div class="law">셋　${KM.F('law3') ? '돌려준 것에게는 하늘이 다시 빌려준다.' : '……(돌판이 깨져 있어 읽을 수 없다)'}</div>`);
      pg.insertAdjacentHTML('beforeend', `<h3>익힌 말</h3>${S.words.length ? '<p>「무엇」과 「어떻게」를 늘어놓으면 주문이 된다. 외울 때는 근원에서 대상으로 잇는다.</p>' : '<p>아직 하나도 모른다. 수업은 내일부터.</p>'}`); const g = el('div', 'words', '', pg);
      for (const w of KM.WORD_ORDER) { const d = KM.WORDS[w]; if (!S.words.includes(w)) { if (S.words.length) el('div', 'wcard un', '<b>？？？</b><p>아직 모르는 말</p>', g); continue; } const un = w === 'nosta' && !KM.F('nostaKnown'), c = el('div', 'wcard', `<b>${d.say}</b><span class="me">${UI.mean(w)}</span><p>${un ? '벽 그림에 적혀 있었다. 옮길 곳이 없다.' : esc(d.eg)}</p>`, g); c.style.setProperty('--c', d.kind === 'q' ? UI.pale(d.q) : '#cfd9fb'); const cv = el('canvas', '', '', c); cv.width = 360; cv.height = 140; anim.push([w, cv]); }
      if (S.words.filter(w => KM.WORDS[w].kind === 'q').length >= 2) pg.insertAdjacentHTML('beforeend', '<h3>겹치기</h3><p>「무엇」은 ＋를 누르면 두 개까지 겹칠 수 있다. 같은 말을 두 개 늘어놓으면 두 방울.</p>');
    },
    hint(pg, S) {
      const g = KM.story.goal(), k = g.t.replace(/（\d+／3）/, ''); pg.insertAdjacentHTML('beforeend', `<h3>지금 하고 싶은 일</h3><p style="font-size:1.15em">${esc(g.t)}</p><h3>길잡이</h3><p>막힐 때만 하나씩 열어 보자.${g.h.length > 1 ? '아래로 갈수록 자세해진다.' : ''}</p>`); let n = Math.min(S.hint[k] || 0, g.h.length); const box = el('div', '', '', pg), draw = () => { box.innerHTML = g.h.slice(0, n).map((h, i) => `<div class="hint"><b>${i + 1}.</b> ${esc(h)}</div>`).join(''); if (n < g.h.length) { const b = el('button', 'btn sub hintb', n ? '조금 더 자세히' : '첫 길잡이 열기', box); tap(b, () => { sfx('ui'); n++; S.hint[k] = n; KM.save(); draw(); }); } else if (!g.h.length) box.innerHTML = '<p>지금은 괜찮아.</p>'; }; draw();
      pg.insertAdjacentHTML('beforeend', `<h3>노는 법</h3><p>・만지기: 보기, 말하기</p><p>・근원에서 대상으로 끌어다 놓기: 주문을 외운다</p><p>・끌기 어려울 때: 주문 패를 누른 다음 근원 → 대상 순서로 만진다</p>${KM.F('bellGot') ? '<p>・되돌려 주는 종: 빌린 것을 모두 돌려주고 다시 할 수 있다</p>' : ''}`);
    },
    curio(pg, S) { const ks = Object.keys(KM.CURIO).filter(k => S.curios[k]); pg.insertAdjacentHTML('beforeend', '<h3>궁금한 것</h3>' + (ks.length ? '<p>나중에 확인하고 싶은 것. 새 말을 익히면 다시 살펴보자.</p>' : '<p>아직 없다. 궁금한 것을 만져 보자.</p>')); ks.sort((a, b) => KM.CURIO[a][3]() - KM.CURIO[b][3]() || 0).forEach(k => { const c = KM.CURIO[k]; el('div', 'cur' + (c[3]() ? ' done' : ''), `<b>${esc(c[1])}</b><small>${esc(KM.scenes[c[0]].name)}</small><div>${esc(c[3]() && c[4] ? c[4] : c[2])}</div>`, pg); }); },
    phe(pg, S) { const n = KM.PHENO_ORDER.filter(p => S.found[p]).length; pg.insertAdjacentHTML('beforeend', `<h3>실험 기록　${n}／${KM.PHENO_ORDER.length}</h3><p>마법으로 일어난 일의 기록. 어떤 것이라도 같은 규칙으로 일어난다.</p>`); const g = el('div', 'phe', '', pg); KM.PHENO_ORDER.forEach(p => el('div', S.found[p] ? '' : 'un', S.found[p] ? `<b>${KM.PHENO[p][0]}</b>${KM.PHENO[p][1]}` : '？', g)); },
    log(pg, S) { pg.insertAdjacentHTML('beforeend', '<h3>방금 한 이야기</h3>' + (S.log.map(([w, t]) => `<div class="lg">${w === 'n' ? '' : `<b>${esc(KM.nm(w))}</b>`}${esc(t)}</div>`).join('') || '<p>아직 없다.</p>')); }
  };
  // 言葉の はたらきを、ちいさな絵で くりかえし見せる
  const EX = { tika: ['lamp', 'flower1', 'L'], horma: ['oven', 'dough', 'H'], dorum: ['grock', 'boat', 'W'], riran: ['cat', 'doll', 'S'] };
  const thing = (c, id, x, y, sz, lv, t) => { const d = KM.things[id]; if (!d) return; const b = d.box || [-50, -90, 100, 90], k = Math.min(sz / b[2], sz / b[3]); c.save(); c.translate(x, y); c.scale(k, k); c.translate(-(b[0] + b[2] / 2), -(b[1] + b[3])); try { d.draw(c, Object.assign({ t, L: 0, H: 1, W: 1, S: 0, glow: 0, fl: 0, mood: null, talk: false, look: 0, wand: 0, lcol: '#ffe08a', id }, lv)); } catch (e) { } c.restore(); };
  UI.tickBook = t => {
    if (!anim.length || KM.stage.frame % 2) return; for (const [w, cv] of anim) {
      const c = cv.getContext('2d'); c._s = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 360, 140); c.fillStyle = '#3b2f62'; c.fillRect(0, 0, 360, 140); const d = KM.WORDS[w], k = (t % 3) / 3, e = KM.smooth(KM.clamp((k - .2) / .4, 0, 1)), q = d.q || 'L', col = KM.Q[q].col;
      const dot = (x, y, a = 1, tag) => { c.globalAlpha = a; if (tag) P.ell(c, x, y, 13, 13, '#f2c044'); P.glow(c, x, y, 26, col, .6); P.ell(c, x, y, 9, 9, P.mix(col, '#ffffff', .4), '#fff', 2); c.globalAlpha = 1; }, jar = (x, y) => { P.rr(c, x - 28, y - 44, 56, 56, 14, 'rgba(255,255,255,.14)', '#fff6e0', 3); P.rr(c, x - 20, y - 54, 40, 10, 4, '#fff6e0'); };
      if (EX[w]) { const [a, b, z] = EX[w], n = e >= 1 ? 1 : 0; thing(c, a, 78, 128, 96, { [z]: 2 - (k > .2 ? 1 : 0), glow: z === 'L' ? 2 - (k > .2 ? 1 : 0) : 0, L: z === 'L' ? 2 - (k > .2 ? 1 : 0) : KM.baseLv(a, 'L') }, t); thing(c, b, 280, 128, 96, { [z]: (z === 'H' || z === 'W' ? 1 : 0) + n, glow: z === 'L' ? n : 0, talk: z === 'S' && n && k < .9 }, t); if (n) P.glow(c, 280, 84, 60, col, .5); if (k > .2 && e < 1) dot(KM.lerp(90, 270, e), 74 - sin(e * Math.PI) * 44); }
      else if (w === 'sura') { jar(80, 92); jar(280, 92); dot(68, 90); if (k < .2) dot(92, 90); else dot(KM.lerp(92, 280, e), 90 - sin(e * Math.PI) * 62); }
      else if (w === 'kurura') { jar(80, 92); jar(280, 92); const s = sin(e * Math.PI) * 50; dot(KM.lerp(68, 268, e), 90 - s); dot(KM.lerp(92, 292, e), 90 - s); c.globalAlpha = 1; const u = KM.lerp(280, 80, e); P.glow(c, u, 90 + s * .5, 26, '#ff8f5e', .6); P.ell(c, u, 90 + s * .5, 9, 9, '#ffc0a0', '#fff', 2); }
      else { jar(80, 92); const known = KM.F('nostaKnown'); if (known) { P.poly(c, [[250, 118], [250, 74], [280, 46], [310, 74], [310, 118]], '#fff0c8', '#fff', 3); P.rr(c, 272, 92, 16, 26, 4, '#b98a5a'); } if (k < .2) dot(80, 90, 1, true); else if (known) dot(KM.lerp(80, 280, e), 90 - sin(e * Math.PI) * 60, e >= 1 ? .7 : 1, k < .26); else { dot(KM.lerp(80, 220, e), 90 - e * 60, 1 - e, k < .26); c.fillStyle = '#fff'; c.font = `bold 44px ${KM.FONT}`; c.textAlign = 'center'; c.fillText('？', 290, 98); } }
    }
  };

  // ---------------- 設定 ----------------
  UI.openOpts = () => {
    if (KM.busy && !UI.onTitle) return; const O = KM.opts, m = UI.sheet('opts', '<h2>설정</h2>', { x: true, onClose: () => { KM.saveOpts(); } }), s = m.s, row = (n, f) => { const r = el('div', 'row2', `<span>${n}</span>`, s); f(r); return r; };
    const range = k => r => { const i = el('input', '', undefined, r); i.type = 'range'; i.min = 0; i.max = 1; i.step = .05; i.value = O[k]; i.setAttribute('aria-label', k === 'bgm' ? '음악 크기' : '효과음 크기'); i.oninput = () => { O[k] = +i.value; KM.au && KM.au.volumes(); }; i.onchange = () => k === 'se' && sfx('chime'); }, tgl = (k, on, off) => r => { const b = tap(el('button', 'tgl', '', r), () => { O[k] = !O[k]; sfx('ui'); d(); }), d = () => { b.textContent = O[k] ? on : off; b.classList.toggle('on', !!O[k]); }; d(); };
    row('음악', range('bgm')); row('효과음', range('se')); row('대사 글자', tgl('fastText', '바로 표시', '조금씩')); row('화면 흔들림', tgl('calm', '없음', '있음')); const de = document.documentElement;
    if (de.requestFullscreen) row('전체 화면', r => { const b = tap(el('button', 'tgl', '', r), async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await de.requestFullscreen(); } catch (e) { UI.toast('이 기기에서는 쓸 수 없습니다'); } d(); }), d = () => { b.textContent = document.fullscreenElement ? '켬' : '끔'; b.classList.toggle('on', !!document.fullscreenElement); }; d(); });
    if (!UI.onTitle) { const b = el('div', 'btns', '', s); tap(el('button', 'btn sub', '표지로 돌아가기', b), () => { KM.save(); m.end(); UI.showTitle(); }); s.insertAdjacentHTML('beforeend', '<p style="text-align:center;font-size:.86rem;margin-top:.5rem">모험은 자동으로 기록됩니다.</p>'); }
  };

  // ---------------- 表紙 ----------------
  UI.showTitle = () => {
    UI.closeAll(); UI.clearBubbles(); const had = KM.loadSave(); UI.onTitle = true; KM.busy = false; KM.stage.over = null; KM.stage.A = {}; if (!KM.S) { KM.S = KM.newState(); KM.fillDrops(KM.S); } KM.stage.show('title'); if (KM.au) KM.au.play('title'); const o = $('title'); if (o) o.remove(); const t = el('div', '', '', $('top')); t.id = 'title';
    t.innerHTML = '<div id="logo"><small>만질 수 있는 그림연극 마법학교 모험</small><h1>빌린 것 마법과,<br><em>별이 없는 하늘</em></h1><div class="sub">― 시작의 권 ―</div></div><div id="tbtn"></div><div id="cp">ONE PROMPT WORLDS ／ 企画・制作：Claude Opus 5.6</div>'; const b = $('tbtn'), start = async cont => { sfx('chime'); t.remove(); UI.onTitle = false; cont ? await KM.resume(had) : await KM.story.prologue(); };
    if (had) tap(el('button', 'btn', '이어서 하기', b), () => start(true)); tap(el('button', 'btn' + (had ? ' sub' : ''), '처음부터', b), () => { if (!had) return start(false); const m = UI.sheet('opts', '<h2>처음부터?</h2><p style="text-align:center">지금 모험 기록은 덮어씌워집니다.</p><div class="btns"></div>', { x: true }), z = m.s.querySelector('.btns'); tap(el('button', 'btn sub', '그만두기', z), () => m.end()); tap(el('button', 'btn red', '처음부터 모험하기', z), () => { m.end(); start(false); }); }); tap(el('button', 'btn sub', '설정', b), () => UI.openOpts()); UI.layout();
  };

  // ---------------- 巻のおわり ----------------
  UI.ending = () => new Promise(res => {
    const S = KM.S, ph = KM.PHENO_ORDER.filter(p => S.found[p]).length, cu = Object.keys(KM.CURIO), done = cu.filter(k => KM.CURIO[k][3]()).length, min = Math.max(1, Math.round(S.time / 60)); const m = UI.sheet('end', `<h2>빌린 것 마법과, 별이 없는 하늘</h2><div class="big">시작의 권　끝</div><div class="rec"><div><b>${S.casts}회</b> 외운 마법</div><div><b>${ph}／${KM.PHENO_ORDER.length}</b> 실험 기록</div><div><b>${done}</b> 확인한 궁금한 것</div><div><b>${min}분</b> 모험한 시간</div></div><div class="next">『빌린 채로 둔 목록』　맨 윗줄<br><b>「모래 섬의 왕　빛나는 왕관　하나」</b><br>카라의 옆자리가 돌아오기를 기다리고 있다. ――다음 권으로 이어진다</div><p>이후에도 신경 쓰이던 것을 확인하러 자유롭게 둘러볼 수 있습니다.</p><div class="btns"></div>`); sfx('get');
    const z = m.s.querySelector('.btns'), go = () => { m.end(); res(); }; tap(el('button', 'btn', '학교를 둘러보기', z), go); tap(el('button', 'btn sub', '표지로', z), () => { go(); setTimeout(() => { KM.busy = false; KM.save(); UI.showTitle(); }, 60); }); if (UI.auto) setTimeout(go, 1);
  });
})();
