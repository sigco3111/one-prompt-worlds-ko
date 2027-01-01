/* 画面の部品と、指・マウスの操作。
 * つなぐ＝唱える、さわる＝見る・話す、のふたつだけで遊べるようにする。 */
(function () {
  'use strict';
  const KM = window.KM, ST = KM.stage, P = KM.pen, UI = KM.ui = {}, sin = Math.sin, W = KM.wait;
  const $ = id => document.getElementById(id), sfx = (n, ...a) => KM.sfx && KM.sfx[n] && KM.sfx[n](...a);
  const el = UI.el = (tag, cls, html, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (par) par.appendChild(e); if (tag === 'button') e.type = 'button'; return e; };
  const tap = UI.tap = (e, f) => { e.addEventListener('click', ev => { ev.stopPropagation(); KM.au && KM.au.unlock(); f(ev); }); return e; };
  const esc = UI.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = (b, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" fill="none" stroke="#3b2750" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  UI.IC = {
    map: svg('<path fill="#fff3cf" d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/><path stroke="#e2604f" d="M5 14c2-3 5 0 7-3s3-3 7-3" stroke-dasharray="2 2.6"/>'), book: svg('<path fill="#b79ae0" d="M4 4h13a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><path fill="#fff" d="M4 17a3 3 0 013-3h13v6H7a3 3 0 01-3-3z"/><path fill="#ffe08a" d="M12 6l1.2 2.2 2.4.3-1.8 1.7.5 2.4L12 11.400l-2.300 1.200.5-2.400L8.400 8.500l2.400-.3z" stroke-width="1.200"/>'), gear: svg('<circle cx="12" cy="12" r="6.500" fill="#cfd8f2"/><circle cx="12" cy="12" r="2.400" fill="#fff"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>'),
    flag: svg('<path d="M6 21V3"/><path fill="#ff8a5e" d="M6 4c5-3 7 3 13 0v9c-6 3-8-3-13 0z"/>'), bell: svg('<path d="M12 2v2"/><path fill="#ffe9a0" d="M5 17c2-2 1.500-5 2-8a5 5 0 0110 0c.5 3 0 6 2 8z"/><path fill="#c98a2a" d="M10 19a2 2 0 004 0z"/>'),
    what: svg('<path d="M7.500 9a4.500 4.500 0 1 1 6.600 4c-1.400.8-2.100 1.500-2.100 3.200" stroke="#6a5a8c" stroke-width="2.600"/><circle cx="12" cy="20" r="1.700" fill="#6a5a8c" stroke="none"/>'),
    sura: svg('<circle cx="6" cy="15" r="3.200" fill="#fff"/><path d="M8 10c2-5 8-5 11 0M19 10l.6-4.200M19 10l-4.200-.4" stroke="#3f63c0" stroke-width="2.600"/><circle cx="18" cy="17" r="3.200" fill="#7f9bf0"/>'), kurura: svg('<path d="M5 10c1-5 10-7 14-1M19 9l.8-4M19 9l-4-.2" stroke="#c0508a" stroke-width="2.600"/><path d="M19 14c-1 5-10 7-14 1M5 15l-.8 4M5 15l4 .2" stroke="#3f63c0" stroke-width="2.600"/>'), nosta: svg('<path fill="#fff" d="M4 12l8-7 8 7v8H4z"/><path d="M20 8.500c-4-1-8 1-8.500 6M11.500 14.500l-3-2.400M11.500 14.500l3.400-1.800" stroke="#d9861f" stroke-width="2.600"/>')
  };
  const qImg = {}; UI.qImg = q => qImg[q] || (qImg[q] = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); P.qIcon(g, q, 48, 48, 30, KM.Q[q].deep); return c.toDataURL(); })());
  const pale = q => P.mix(KM.Q[q].col, '#ffffff', .5); UI.pale = pale;

  // ---------------- 組み立て ----------------
  let app, view, hud, band, top, cv, R = { w: 0, h: 0, rot: false, side: false };
  UI.R = R;
  UI.init = () => {
    app = $('app'); view = $('view'); hud = $('hud'); band = $('band'); top = $('top'); cv = $('cv');
    hud.innerHTML = '<button id="goal" type="button" hidden></button><div id="menu" hidden></div><button id="act" class="btn" type="button" hidden></button><div id="toasts"></div><div id="trans"></div><div id="coach" hidden></div>';
    [['map', '지도', () => UI.openMap()], ['book', '마법 노트', () => UI.openBook()], ['gear', '설정', () => UI.openOpts()]].forEach(([k, n, f]) => { const b = el('button', 'mbtn', UI.IC[k] + `<span>${n}</span>`, $('menu')); b.id = 'm_' + k; tap(b, () => { if (KM.busy) return; sfx('page'); f(); }); });
    tap($('goal'), () => { if (!KM.busy) { sfx('page'); UI.openBook('hint'); } });
    tap($('act'), () => { const a = KM.story.action(); if (a && !KM.busy) { sfx('ui'); clearDrag(); a[1](); } });
    band.innerHTML = `<div id="plate" role="button" tabindex="0"><div id="slots"></div><div class="jp" id="jp"></div></div><div id="stones"></div><button id="bell" type="button">${UI.IC.bell}<span>되돌려 주는 종</span></button>`;
    tap($('plate'), aimToggle); tap($('bell'), () => { if (!KM.busy) { clearDrag(); KM.play.bell(); } }); bindStage();
    window.addEventListener('resize', UI.layout); window.addEventListener('orientationchange', () => setTimeout(UI.layout, 250)); UI.layout();
  };
  // 画面の大きさから、縦持ちの回転・台の位置・文字の大きさを決める
  UI.layout = () => {
    const iw = window.innerWidth, ih = window.innerHeight, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches; R.rot = coarse && ih > iw * 1.05; R.w = R.rot ? ih : iw; R.h = R.rot ? iw : ih; R.side = R.h < 520 && R.w / R.h > 1.45;
    app.style.width = R.w + 'px'; app.style.height = R.h + 'px'; app.classList.toggle('rot', R.rot); app.classList.toggle('side', R.side); app.classList.toggle('bottom', !R.side);
    R.f = 16 * (R.side ? KM.clamp(R.h / 375, .84, 1.35) : KM.clamp(Math.min(R.w / 1120, R.h / 720), .62, 1.9)); document.documentElement.style.fontSize = R.f.toFixed(2) + 'px';
    band.hidden = !(KM.S && KM.S.words.length && !UI.onTitle); ST.resize(); place(); UI.refresh();
  };
  const place = () => { R.cx = view.offsetLeft + cv.offsetLeft; R.cy = view.offsetTop + cv.offsetTop; hud.style.left = R.cx + 'px'; hud.style.top = R.cy + 'px'; hud.style.width = ST.css.w + 'px'; hud.style.height = ST.css.h + 'px'; };
  const local = ev => { const x = R.rot ? ev.clientY : ev.clientX, y = R.rot ? window.innerWidth - ev.clientX : ev.clientY; return ST.toScene(x - R.cx, y - R.cy); };

  // ---------------- 表示の更新 ----------------
  let hidden = false, lastGoal = '', goalT = 0;
  UI.refresh = () => {
    if (!hud || !KM.S) return; if (!KM.busy && KM.dirty) KM.save(); const S = KM.S, t = UI.onTitle, off = hidden || KM.busy;
    const g = t ? null : KM.story && KM.story.goal(); $('goal').hidden = t || !g || S.place === 'home' || S.place === 'voyage'; $('menu').hidden = t; $('goal').classList.toggle('off', off); $('menu').classList.toggle('off', off);
    if (g && g.t !== lastGoal) { lastGoal = g.t; goalT = 0; $('goal').innerHTML = `<i>${UI.IC.flag}</i><span>${esc(g.t)}</span>`; $('goal').classList.remove('new'); void $('goal').offsetWidth; $('goal').classList.add('new'); }
    $('m_map').hidden = t || !KM.from('tower') || S.place === 'sky'; $('m_map').classList.toggle('pulse', coachKind() === 'map');
    const a = t || off ? null : KM.story.action(); $('act').hidden = !a; if (a) { $('act').textContent = a[0] + ' ▶'; $('act').classList.toggle('pulse', KM.at('gate0') && KM.S.casts >= 0 && Object.keys(S.visited).filter(k => k.startsWith('t_')).length >= 3); }
    const show = !t && S.words.length > 0; if (band.hidden === show) { band.hidden = !show; ST.resize(); place(); }
    if (show) { band.classList.toggle('busy', off); band.classList.toggle('hid', hidden); drawStones(); drawPlate(); $('bell').hidden = !KM.F('bellGot'); const n = KM.F('bellGot') ? KM.borrowedCount() : 0; const b = $('bell'), o = b.querySelector('.n'); if (o) o.remove(); if (n) el('span', 'n', n, b); b.classList.toggle('pulse', coachKind() === 'bell' && !KM.busy); }
    coach();
  };
  UI.hide = v => { hidden = v; UI.refresh(); }; UI.peek = v => UI.hide(v);
  // 『ノスタ』は まず自分で考えてもらい、しばらくしてから・一度しくじってから 手つきを教える
  let nostaT = 0; UI.nostaHelp = () => { nostaT += 14; coach(); };
  UI.tick = dt => { if (KM.S && !UI.onTitle && !KM.busy && !UI.modal) { goalT += dt; if (KM.S.spell.v === 'nosta' && coachKind() === 'nosta') { const p = nostaT; nostaT += dt; if (p <= 40 && nostaT > 40 || p <= 14 && nostaT > 14) coach(); } const b = $('m_book'); let d = b.querySelector('.dot'); const want = goalT > 100 || UI.bookNew; if (want && !d) el('span', 'dot', '', b); else if (!want && d) d.remove(); } };
  let stoneKey = ''; const fresh = {};
  const drawStones = () => {
    const S = KM.S, sp = S.spell, key = S.words.join() + '|' + sp.q.join() + sp.v + Object.keys(fresh).join() + coachKind() + KM.F('nostaKnown'); if (key === stoneKey) return; stoneKey = key; const box = $('stones'); box.innerHTML = ''; let gap = false;
    for (const w of KM.WORD_ORDER) { // 置き場所は さいしょから決まっていて、言葉が ふえても動かない
      if (!S.words.includes(w)) { if (!R.side) { if (KM.WORDS[w].kind !== 'q' && !gap) { gap = true; el('span', 'gap', '', box); } el('span', 'hole', '', box); } continue; }
      const d = KM.WORDS[w], q = d.kind === 'q'; if (!q && !gap) { gap = true; el('span', 'gap', '', box); } const on = q ? sp.q.includes(d.q) : sp.v === w; const b = el('button', 'stone' + (q ? '' : ' v') + (on ? ' on' : '') + (fresh[w] ? ' new' : '') + (coachKind() === 'lesson' && !on ? ' pulse' : ''), (q ? `<img src="${UI.qImg(d.q)}" alt="">` : icon(w)) + `<b>${d.say}</b><small>${mean(w)}</small>`, box);
      b.dataset.w = w; b.setAttribute('aria-pressed', on); if (q) { b.style.setProperty('--c', pale(d.q)); b.style.setProperty('--d', d.q === 'L' ? '#e8a93a' : KM.Q[d.q].col); } if (R.side) { b.style.gridColumn = q ? 1 : 2; b.style.gridRow = KM.WORD_ORDER.indexOf(w) % 4 + 1; } tap(b, () => pickWord(w));
    }
  };
  const icon = w => w === 'nosta' && !KM.F('nostaKnown') ? UI.IC.what : UI.IC[w];
  const mean = UI.mean = w => w === 'nosta' && !KM.F('nostaKnown') ? '？？？' : KM.WORDS[w].mean;
  let arm = false;
  const pickWord = w => {
    if (KM.busy) return; const sp = KM.S.spell, d = KM.WORDS[w]; delete fresh[w]; sfx('word', w);
    if (d.kind === 'q') { const i = sp.q.indexOf(d.q); if (arm && sp.q.length === 1) { sp.q.push(d.q); KM.S.flags.stacked = 1; } else if (i >= 0) sp.q.splice(i, 1); else sp.q = [d.q]; arm = false; } else sp.v = sp.v === w ? null : w; aim = null; UI.refresh(); KM.save();
  };
  UI.pickWord = pickWord;
  const drawPlate = () => {
    const S = KM.S, sp = S.spell, box = $('slots'), qs = S.words.filter(w => KM.WORDS[w].kind === 'q').length, ready = KM.spellReady(sp), slot = (cls, txt, col, f) => { const e = el('button', 'slot ' + cls, txt, box); if (col) e.style.setProperty('--c', col); if (f) tap(e, f); return e; }; box.innerHTML = '';
    const rm = q => () => { if (KM.busy) return; if (sp.q.length < 2) return aimToggle(); sp.q.splice(sp.q.indexOf(q), 1); arm = false; sfx('ui'); UI.refresh(); };
    if (!sp.q.length) slot('', '무엇'); sp.q.forEach(q => slot('on' + (sp.q.length > 1 ? ' rm' : ''), KM.WORDS[KM.wordOfQ(q)].say, pale(q), rm(q))); if (sp.q.length === 1 && qs >= 2) slot('plus' + (arm ? ' arm' : '') + (KM.F('teaWarm') && !KM.F('stacked') ? ' pulse' : ''), '＋', null, () => { if (KM.busy) return; arm = !arm; sfx('ui'); UI.refresh(); }); if (sp.v) slot('v on', KM.WORDS[sp.v].say, null, aimToggle); else slot('v', '어떻게');
    $('plate').classList.toggle('ready', ready); $('plate').classList.toggle('aim', !!aim); drawTrans();
  };
  // 自動翻訳。結果の予告はせず、「いま なんと言っているか」だけを訳す
  const drawTrans = () => {
    const sp = KM.S.spell, ready = KM.spellReady(sp), jp = $('jp'), tr = $('trans'); let t, dim = false;
    if (drag) t = KM.translate(sp, drag.src, drag.dst); else if (aim) t = aim.src ? KM.translate(sp, aim.src, null) : sp.v === 'nosta' ? '어느 걸까? 만져서 골라 봐' : '어디부터? 만져서 골라 봐'; else if (arm) { t = '하나 더, 겹칠 말을 골라 봐'; } else if (ready) t = KM.translate(sp, null, null); else { t = KM.translate(sp) || '말을 늘어놓아 주문을 만들자'; dim = !sp.q.length && !sp.v; if (!sp.q.length && sp.v) t = KM.translate(sp); }
    const h = esc(t).replace(/(（.+?）|？？？)/g, '<b>$1</b>'); if (jp.innerHTML !== h) jp.innerHTML = h; jp.classList.toggle('dim', dim); const s = drag || aim || arm || (ready && UI.transT > 0) || KM.at('lesson1') ? h : ''; if (tr.innerHTML !== s) tr.innerHTML = s; tr.classList.toggle('off', KM.busy && !drag);
  };
  UI.incant = (text, sp) => { const o = ST.find('noe'), p = $('plate'); p.classList.remove('cast'); void p.offsetWidth; p.classList.add('cast'); let who = Object.keys(ST.A).find(k => ST.A[k].wandT > .6) || 'noe'; const w = ST.find(who) || o; if (w) { const b = ST.box(w); text.split('・').forEach((s, i, a) => { const isQ = i < sp.q.length; ST.part({ x: KM.clamp(b[0] + b[2] / 2 + (i - (a.length - 1) / 2) * 108, 40, 1240), y: Math.max(70, b[1] - 6), vy: -16, r: 32, life: 1.25, t: -i * .1, kind: 'text', col: isQ ? P.mix(KM.Q[sp.q[i]].col, '#ffffff', .25) : '#ffffff', text: s, rot: (i % 2 ? 1 : -1) * .05 }); }); circle = { x: b[0] + b[2] / 2, y: w.y, t: 0, col: KM.Q[sp.q[0]].col, s: w.s }; } };
  let circle = null;

  // ---------------- 吹きだし ----------------
  let bubs = [];
  UI.clearBubbles = () => { bubs.forEach(b => b.e.remove()); bubs = []; };
  UI.bubble = (id, text, o = {}) => {
    if (!text) return; const d = KM.things[id]; bubs.filter(b => b.id === id).forEach(kill); while (bubs.length >= 3) kill(bubs[0]); const e = el('div', 'bub' + (o.speech ? ' sp' : '')), look = KM.nowLook === id && !o.speech; KM.nowLook = null;
    e.innerHTML = (d && (o.speech || look) ? `<span class="nm">${esc(KM.nm(id))}</span>` : '') + esc(text) + (look ? gauge(id) : ''); hud.appendChild(e); const b = { id, e, t: 0, life: Math.min(7.5, 2 + text.length * .085) + (look ? .8 : 0) }; bubs.push(b); setPos(b); log(o.speech ? id : 'n', text); return b;
  };
  const kill = b => { bubs = bubs.filter(x => x !== b); b.e.style.opacity = 0; setTimeout(() => b.e.remove(), 300); };
  const gauge = id => { const qs = KM.QS.filter(q => KM.S.words.includes(KM.wordOfQ(q))); if (!qs.length) return ''; return '<span class="lv">' + qs.map(q => { const d = KM.drops(id, q); return `<b>${KM.Q[q].name} ${d.length ? d.map(x => `<i class="pip${x[1] === 1 ? ' tag' : ''}" style="--c:${KM.Q[q].col}"></i>`).join('') : '<i class="pip none"></i>'}</b>`; }).join('') + '</span>'; };
  const setPos = b => {
    const o = ST.find(b.id); let x = ST.css.w / 2, y = ST.css.h * .3, below = false; if (o) { const q = ST.box(o); const p = ST.toCss(q[0] + q[2] / 2, q[1]); x = p[0]; y = p[1] - R.f * .75; if (q[3] > 330 || q[2] > 420) { const m = ST.toCss(...ST.center(o)); x = m[0]; y = m[1] - R.f; } }
    const w = b.e.offsetWidth, h = b.e.offsetHeight, m = 6, minY = R.f * 4.3; let L = KM.clamp(x - w / 2, m, ST.css.w - w - m), T = y - h; if (T < minY) { T = minY; if (o) { const q = ST.box(o), c = ST.toCss(q[0] + q[2] / 2, q[1] + q[3]); if (c[1] + h + R.f < ST.css.h && q[3] < 240) { T = c[1] + R.f * .7; below = true; } } }
    for (const k of bubs) { if (k === b) break; if (k.L !== undefined && L < k.L + k.w && k.L < L + w && T < k.T + k.h && k.T < T + h) { const up = k.T - h - 8; if (up >= 4) T = up; else T = k.T + k.h + 10; } } T = KM.clamp(T, 4, ST.css.h - h - 4); Object.assign(b, { L, T, w, h }); b.e.style.left = L + 'px'; b.e.style.top = T + 'px'; b.e.style.setProperty('--tx', KM.clamp(x - L, 18, w - 18) + 'px'); b.e.classList.toggle('below', below);
  };
  UI.tickBubbles = dt => { for (const b of [...bubs]) { b.t += dt; if (b.t > b.life) kill(b); } };
  const toast = (html, cls = '') => { const e = el('div', 'toast ' + cls, html, $('toasts')); setTimeout(() => e.remove(), 3700); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); };
  UI.toast = t => toast(esc(t)); UI.curioToast = t => { UI.bookNew = 1; toast(`궁금한 것: <b>${esc(t)}</b>`); }; UI.found = ids => { sfx('found'); ids.slice(0, 2).forEach(p => toast(`실험 기록: <b>${KM.PHENO[p][0]}</b>`, 'find')); };
  UI.place = (n, quiet) => { const o = $('placename'); if (o) o.remove(); if (!n || quiet) return; const e = el('div', '', esc(n), hud); e.id = 'placename'; setTimeout(() => e.remove(), 2350); };
  UI.pulseBell = () => { const b = $('bell'); if (!KM.F('bellGot')) return; b.classList.add('pulse'); setTimeout(UI.refresh, 5000); }; UI.ringBell = () => { const b = $('bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };

  // ---------------- 手ほどき（はじめの数回だけ） ----------------
  const coachKind = UI.coachKind = () => { const S = KM.S; if (!S || UI.onTitle) return null; if (KM.at('gate0') && S.place === 'gate' && !Object.keys(S.visited).some(k => k.startsWith('t_'))) return 'tap'; if (KM.at('lesson1') && KM.has('tika') && !KM.F('flower2')) return 'lesson'; if (KM.at('lesson1') && KM.F('bellGot') && !KM.F('l1done')) return 'bell'; if (KM.at('tower') && !KM.F('mapUsed')) return 'map'; if (KM.at('ruin') && KM.has('nosta') && !KM.F('nostaKnown')) return 'nosta'; return null; };
  UI.tutor = () => UI.refresh(); UI.hintTap = () => UI.refresh();
  const coach = () => {
    const e = $('coach'), k = coachKind(), S = KM.S; if (!k || KM.busy || hidden || UI.modal) { e.hidden = true; return; } let t = '', at = null, cls = ''; const f = R.f, W0 = ST.css.w, H0 = ST.css.h, sd = R.side;
    if (k === 'tap') { t = '궁금한 것과 사람을 <b>만져</b> 보자'; at = [W0 / 2, H0 - f * 5]; } else if (k === 'lesson') { const r = KM.spellReady(S.spell); t = r ? '램프를 누른 채 꽃봉오리 화분까지 <b>끌어다 놓기</b>' : S.spell.q.length || S.spell.v ? '다른 말도 만져서 <b>주문</b>으로 만들자' : '<b>말의 돌</b> 두 개를 만져 주문으로 만들자'; at = sd ? 'side' : [W0 / 2, H0 - f * .9]; } else if (k === 'bell') { t = '여기를 누르면 <b>빌린 것</b>이 모두 돌아간다'; at = sd ? 'sideB' : [W0 - f * 4, H0 - f * .9]; } else if (k === 'map') { t = '지도에서 가고 싶은 곳으로.<br>옆의 마법 노트는 말과 힌트의 책'; at = 'menu'; cls = 'up'; } else if (k === 'nosta') { if (S.spell.v !== 'nosta' || !S.spell.q.length) { e.hidden = true; return; } t = nostaT > 40 ? '잡아서 <b>아무것도 없는 곳에서 놓기</b>' : nostaT > 14 ? '그림에는 <b>옮길 곳이 그려져 있지 않다</b>……' : '어떻게 쓰는 걸까. 벽의 <b>화살표</b>를 잘 보고……'; at = sd ? 'side' : [W0 / 2, H0 - f * .9]; }
    e.innerHTML = t; e.className = at === 'side' || at === 'sideB' ? 'right' : cls; e.hidden = false; const w = e.offsetWidth, h = e.offsetHeight; let L, T; if (at === 'menu') { L = W0 - w - f * .6; T = f * (sd ? 4 : 5); e.style.setProperty('--tx', w - f * (sd ? 9 : 11) + 'px'); } else if (at === 'side') { L = W0 - w - f; T = f * 3.7; } else if (at === 'sideB') { L = W0 - w - f; T = H0 - h - f * .5; } else { L = KM.clamp(at[0] - w / 2, 6, W0 - w - 6); T = at[1] - h; e.style.setProperty('--tx', at[0] - L + 'px'); } e.style.left = L + 'px'; e.style.top = T + 'px';
  };

  // ---------------- 舞台の操作 ----------------
  let down = null, drag = null, aim = null, hov = null;
  UI.dragState = () => drag; UI.cancelAll = () => clearDrag();
  const clearDrag = () => { drag = null; down = null; aim = null; if (KM.S && !band.hidden) drawPlate(); };
  const free = () => !KM.busy && !UI.modal && !UI.onTitle && !ST.sliding();
  function aimToggle() { if (KM.busy) return; if (aim) { aim = null; return drawPlate(); } if (!KM.spellReady(KM.S.spell)) { UI.bubble('noe', '(주문이 아직 없다. 말을 늘어놓자)'); return; } aim = {}; UI.transT = 6; sfx('ui'); drawPlate(); }
  // つかめるしずくがあるか（向きを逆にしたときに、すぐ気づけるように）
  const canGrab = id => { const sp = KM.S.spell; if (sp.v === 'kurura') return null; const nos = sp.v === 'nosta', any = sp.q.some(q => KM.drops(id, q).some(x => nos ? x[0] !== id : x[1] !== 1)); if (any) return null; const q = sp.q.find(k => KM.lv(id, k)) || sp.q[0]; return { why: KM.lv(id, q) ? (nos ? 'own' : 'tagged') : 'empty', q }; };
  const startDrag = (id, x, y) => {
    const sp = KM.S.spell; if (!KM.S.words.length) return false; if (!KM.canChant()) { KM.play.fail({ why: 'novoice' }, id); return false; } if (!KM.spellReady(sp)) { KM.play.fail({ why: 'spell' }, id); return false; } const c = canGrab(id); if (c) { KM.play.fail(c, id); return false; } drag = { src: id, x, y, dst: null, t: 0 }; sfx('grab', sp.q[0]); ST.bump(id, .5); UI.clearBubbles(); return true;
  };
  const release = (x, y) => { const d = drag; drag = null; const o = ST.pick(x, y, d.src), self = ST.pick(x, y); if (KM.S.spell.v === 'nosta') { if (!o && self && self.id === d.src && Math.hypot(x - d.x0, y - d.y0) < 90) { drawPlate(); return; } KM.play.cast(d.src, null); } else if (!o) { KM.play.fail({ why: self && self.id === d.src ? 'same' : 'nodst' }, d.src); } else KM.play.cast(d.src, o.id); drawPlate(); };
  const bindStage = () => {
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', ev => { KM.au && KM.au.unlock(); if (!free() || down || ev.button > 0) return; ev.preventDefault(); const [x, y] = local(ev), o = ST.pick(x, y); down = { id: o && o.id, x, y, cx: ev.clientX, cy: ev.clientY, p: ev.pointerId, moved: false }; try { cv.setPointerCapture(ev.pointerId); } catch (e) { } });
    cv.addEventListener('pointermove', ev => {
      const [x, y] = local(ev); if (!down) { if (ev.pointerType === 'mouse') { const o = free() ? ST.pick(x, y) : null; hov = o && o.id; cv.style.cursor = o ? 'pointer' : 'default'; } return; } if (ev.pointerId !== down.p) return;
      if (!down.moved && Math.hypot(ev.clientX - down.cx, ev.clientY - down.cy) > 11) { down.moved = true; hov = null; if (down.id && !aim && free()) { const o = KM.S.words.length && KM.spellReady(KM.S.spell) ? ST.pick(down.x, down.y, null, i => !canGrab(i)) : null; if (startDrag(o ? o.id : down.id, x, y)) { drag.x0 = down.x; drag.y0 = down.y; cv.style.cursor = 'grabbing'; } } }
      if (drag) { drag.x = x; drag.y = y; const o = ST.pick(x, y, drag.src), n = o ? o.id : null; if (n !== drag.dst) { drag.dst = n; if (n) sfx('tap'); drawTrans(); } }
    });
    const up = ev => { if (!down || ev.pointerId !== down.p) return; const d = down, [x, y] = local(ev); down = null; cv.style.cursor = 'default'; if (ev.type === 'pointercancel') { drag = null; drawPlate(); return; } if (drag) { if (free()) release(x, y); else { drag = null; drawPlate(); } return; } if (d.moved || !free()) return; if (aim) { const o = aim.src ? null : ST.pick(d.x, d.y, null, i => !canGrab(i)); return aimTap(o ? o.id : d.id); } if (d.id) { UI.clearBubbles(); KM.play.tap(d.id); } else { ST.burst(d.x, d.y, '#fff3c8', 5, 60); if (KM.nowClick) KM.nowClick(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { hov = null; });
    window.addEventListener('keydown', key);
  };
  // つなぐ操作が むずかしいとき：呪文の札を押す → もと → さき の順にさわる
  const aimTap = id => { if (!id) { aim = null; drawPlate(); return; } const sp = KM.S.spell; if (!aim.src) { if (!KM.canChant()) { aim = null; KM.play.fail({ why: 'novoice' }, id); return drawPlate(); } const c = canGrab(id); if (c) { KM.play.fail(c, id); return; } if (sp.v === 'nosta') { aim = null; drawPlate(); KM.play.cast(id, null); return; } aim.src = id; sfx('grab', sp.q[0]); drawPlate(); } else { const s = aim.src; aim = null; drawPlate(); KM.play.cast(s, id === s ? s : id); } };
  const key = ev => {
    if (ev.repeat && ev.key !== 'Enter') return; const k = ev.key; if (dlgNext && (k === 'Enter' || k === ' ')) { ev.preventDefault(); return dlgNext(); } if (UI.modal) { if (k === 'Escape' && UI.modal.close) UI.modal.close(); return; } if (!KM.S || UI.onTitle || KM.busy) return;
    if (k === 'Escape') return clearDrag(); if (k === 'm' && !$('m_map').hidden) return UI.openMap(); if (k === 'b') return UI.openBook(); const ws = KM.WORD_ORDER.filter(w => KM.S.words.includes(w)), i = +k - 1; if (i >= 0 && i < ws.length) pickWord(ws[i]);
  };

  // ---------------- 舞台に重ねて描くもの ----------------
  UI.aura = (c, o) => {
    if (circle && circle.t < .9 && (o.id === 'noe' || o.d.person) && Math.abs(circle.y - o.y) < 2 && Math.abs(o.x - circle.x) < 60) { circle.t += .016; const k = circle.t / .9, a = Math.sin(Math.min(1, k * 1.15) * Math.PI); c.save(); c.translate(circle.x, circle.y - 2); c.scale(1, .3); c.globalAlpha = a; P.glow(c, 0, 0, 170, circle.col, .8); c.rotate(circle.t * 2.4); P.ell(c, 0, 0, 92, 92, null, '#fffbe8', 5); P.ell(c, 0, 0, 74, 74, null, circle.col, 3); P.crest(c, 0, 0, 58, null, '#fffbe8', 4); c.restore(); }
    const lit = drag ? (drag.src === o.id ? 1 : drag.dst === o.id ? 2 : 0) : aim && aim.src === o.id ? 1 : hov === o.id && free() ? 3 : 0; const k = coachKind();
    if (lit || (k === 'tap' && !KM.busy)) { const [x, y] = ST.center(o), b = ST.box(o), r = Math.max(b[2], b[3]) * .62 + 26; P.glow(c, x, y, Math.min(r, 230), lit === 2 ? '#ffffff' : '#ffe9a0', lit === 3 ? .5 : lit ? .85 : .3 + sin(ST.t * 3 + o.x) * .2); }
  };
  const pips = (c, o, qs) => { let [x, y] = ST.center(o); let all = []; new Set(qs).forEach(q => KM.drops(o.id, q).forEach((d, i) => { if (ST.hold[o.id + q] === undefined || i < ST.hold[o.id + q]) all.push([q, d]); })); if (!all.length) return; if (o.d.pipAt) x = o.d.pipAt[0]; const big = drag && drag.src === o.id, r = big ? 9 : 7, g = r * 2.5, n = Math.min(all.length, 9); all = all.slice(-n); const b = ST.box(o), at = o.d.pipAt, ty = at ? at[1] : o.id === 'gui' ? y + 96 : b[3] > 345 || b[2] > 420 ? y : Math.max(b[1] - 14, 84), w = n * g + 8; P.rr(c, x - w / 2, ty - r - 6, w, r * 2 + 12, r + 6, 'rgba(38,24,60,.62)'); all.forEach(([q, d], i) => { const px = x + (i - (n - 1) / 2) * g; if (d[1] === 1) { P.ell(c, px, ty, r + 3.4, r + 3.4, '#f2c044'); } P.ell(c, px, ty, r, r, P.mix(KM.Q[q].col, '#ffffff', .2), '#fff', 1.5); if (d[1] === 1) P.rr(c, px - 3, ty + r - 1, 6, 9, 1.5, '#f2c044', '#8a5a1a', 1.2); }); };
  const label = (c, o, y, txt) => { c.font = `bold 19px ${KM.FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const w = c.measureText(txt).width + 24, x = KM.clamp(o, 20 + w / 2 - 60, 1320 - w / 2); y = KM.clamp(y, 40, 700); P.rr(c, x - w / 2, y - 20, w, 28, 14, 'rgba(255,248,228,.95)', '#3b2750', 2.4); c.fillStyle = '#3b2750'; c.fillText(txt, x, y); };
  UI.drawDrag = (c, t, dt) => {
    if (!KM.S || UI.onTitle) return; if (UI.transT > 0) UI.transT -= dt; const sp = KM.S.spell, cur = ST.cur || []; if (hidden) return;
    const see = !KM.busy && sp.q.length && KM.S.words.length; if (see) for (const o of cur) if (!o.d.ghost && (!o.d.pickable || o.d.pickable())) pips(c, o, sp.q);
    if (hov && !drag && free()) { const o = cur.find(z => z.id === hov); if (o) { const b = ST.box(o); label(c, b[0] + b[2] / 2, Math.min(b[1] + b[3] + 24, 690), KM.nm(o.id)); } }
    if (drag) {
      drag.t += dt; const o = ST.find(drag.src); if (!o) { drag = null; return; } const a = ST.center(o), q0 = sp.q[0], col = KM.Q[q0].col, dx = drag.x - a[0], dy = drag.y - a[1], mx = a[0] + dx / 2, my = a[1] + dy / 2 - Math.min(90, Math.abs(dx) * .18 + 20); c.save(); c.lineCap = 'round'; for (const [w, al, cl] of [[16, .22, col], [7, .65, col], [2.6, .95, '#ffffff']]) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, drag.x, drag.y); c.strokeStyle = cl; c.globalAlpha = al; c.lineWidth = w; if (w < 3) { c.setLineDash([3, 16]); c.lineDashOffset = -t * 90; } c.stroke(); } c.restore();
      if (Math.random() < .6) ST.part({ x: drag.x + (Math.random() - .5) * 20, y: drag.y + (Math.random() - .5) * 20, vy: 20, col, r: 7, life: .5, kind: 'spark' }); sp.q.forEach((q, i) => ST.drop(drag.x + (i - (sp.q.length - 1) / 2) * 32, drag.y - 4, 17 + sin(t * 8) * 1.2, q, KM.dropCol(q, (KM.drops(drag.src, q).slice(-1)[0] || [drag.src])[0])));
      const d = drag.dst && ST.find(drag.dst); if (d) { const b = ST.box(d); label(c, b[0] + b[2] / 2, Math.min(b[1] + b[3] + 24, 690), KM.nm(d.id)); }
    } else if (coachKind() === 'lesson' && KM.spellReady(sp) && !KM.busy) { // 手本の ゆび
      const s = ST.find('lamp'), d = ST.find('flower2'); if (s && d) { const a = ST.center(s), b = ST.center(d), k = (t % 2.4) / 2.4, e = KM.smooth(KM.clamp((k - .12) / .6, 0, 1)), x = KM.lerp(a[0], b[0], e), y = KM.lerp(a[1], b[1], e) - sin(e * Math.PI) * 50, al = k < .1 ? k * 10 : k > .88 ? (1 - k) * 8 : 1; c.save(); c.globalAlpha = KM.clamp(al, 0, 1) * .95; ST.drop(x, y, 13, 'L', KM.Q.L.col, .8 * al); c.translate(x + 6, y + 8); c.rotate(-.35); P.rr(c, -8, 0, 17, 44, 8, '#ffe3cc', '#3b2750', 3); P.rr(c, -14, 28, 42, 34, 13, '#ffe3cc', '#3b2750', 3); c.restore(); } }
  };

  // ---------------- 会話 ----------------
  let dlgNext = null, skipping = false; const LOG = 90; const log = (who, text) => { const L = KM.S && KM.S.log; if (!L) return; L.push([who, text]); if (L.length > LOG) L.splice(0, L.length - LOG); };
  let dl = null, face = null;
  const buildDlg = () => { const d = el('div', '', '', top); d.id = 'dlg'; d.innerHTML = '<div id="dbox"><canvas id="dface" width="220" height="220"></canvas><div id="dname"></div><div id="dtext" aria-live="polite"></div><div id="dnext">▼</div><button id="dskip" type="button">빨리 넘기기 ≫</button></div>'; tap(d, () => dlgNext && dlgNext()); tap($('dskip'), () => { skipping = true; dlgNext && dlgNext(true); }); return d; };
  const drawFace = () => {
    if (!dl || !face) return; const cn = $('dface'); if (!cn) return; const g = cn.getContext('2d'), d = KM.things[face.id]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 220, 220); if (!d) return; const ch = KM.chars[d.char || face.id], id = face.id; g.save(); g.beginPath(); g.arc(110, 110, 104, 0, 7); g.fillStyle = P.rg(g, 110, 80, 10, 130, '#fff3d0', '#d8b8e8'); g.fill(); g.clip(); const e = { t: ST.t, mood: face.mood || null, talk: face.talk, look: 0, wand: 0, L: KM.lv(id, 'L'), H: KM.lv(id, 'H'), W: KM.lv(id, 'W'), S: KM.lv(id, 'S'), glow: Math.max(0, KM.lv(id, 'L')), fl: 0, lcol: d.lcol || '#ffe08a', id, portrait: true };
    g._s = 1; if (ch && ch.bust) { const b = ch.bust, k = 1.32 * b[2]; g.translate(110, 116); g.scale(k, k); g.translate(-b[0], -b[1]); ch(g, e); } else { const b = d.fbox || d.box || [-50, -100, 100, 100], k = Math.min(190 / b[2], 190 / b[3]); g.translate(110, 110); g.scale(k, k); g.translate(-(b[0] + b[2] / 2), -(b[1] + b[3] / 2)); d.draw(g, e); } g.restore(); P.ell(g, 110, 110, 104, 104, null, '#3b2750', 6); P.ell(g, 110, 110, 98, 98, null, '#e8c27a', 4);
  };
  UI.drawFace = drawFace;
  UI.say = async lines => {
    const y = bubs.length ? Math.min(...bubs.map(b => b.t)) : 9; if (y < 1.5) await W((1.5 - y) * 1000); /* 出たばかりの反応を 読む間 */ UI.clearBubbles(); if (!dl) dl = buildDlg(); skipping = false; coach(); const tailed = {};
    for (const l of lines) {
      if (!l) continue; let [who, text, mood] = l; const nar = who === 'n', mute = !nar && KM.S.d[who] && KM.lv(who, 'S') === 0 && KM.baseLv(who, 'S') > 0; if (mute) { if (!/^（/.test(text)) text = `(입 모양으로) ${text}`; } else if (!nar && mood !== 'sad' && !tailed[who]) { tailed[who] = 1; text = KM.flavor(who, text); } /* 口ぐせは ひと続きの話で 一度だけ */ log(who, text);
      if (skipping) { if (!nar) { ST.mood(who, mood, 3); } await W(70); continue; }
      $('dbox').classList.toggle('nar', nar); $('dname').textContent = nar ? '' : KM.nm(who); const tx = $('dtext'); tx.classList.toggle('mute', !!mute); face = nar ? null : { id: who, mood, talk: true }; if (!nar) { ST.mood(who, mood, 5); } drawFace();
      const tone = nar ? 0 : KM.tone(who), sp = KM.opts.fastText ? 0 : 27; let n = 0, done = false, res; const wait = new Promise(r => res = r); $('dnext').style.visibility = 'hidden'; tx.innerHTML = ''; const a = el('span', '', '', tx), b = el('span', '', esc(text), tx); b.style.opacity = 0; const fin = () => { n = text.length; a.textContent = text; b.textContent = ''; done = true; if (face) face.talk = false; $('dnext').style.visibility = 'visible'; };
      dlgNext = all => { if (all) { fin(); return res(); } if (!done) fin(); else { sfx('tap'); res(); } }; if (UI.auto) { fin(); setTimeout(res, 1); } else if (!sp) { fin(); if (tone) { ST.talk(who, .5); sfx('text', tone); } } else (function step() { if (done) return; n++; a.textContent = text.slice(0, n); b.textContent = text.slice(n); const ch = text[n - 1]; if (tone && n % 2 && !/[\s、。…！？（）「」]/.test(ch)) { sfx('text', tone); ST.talk(who, .16); } if (n >= text.length) return fin(); setTimeout(step, /[。！？]/.test(ch) ? sp * 6 : ch === '、' ? sp * 4 : /…/.test(ch) ? sp * 2.4 : sp); })();
      await wait; dlgNext = null; if (UI.onTitle) break;
    } if (dl) { dl.remove(); dl = null; } face = null; skipping = false;
  };
  UI.log = log;

  // ---------------- 重ねる紙 ----------------
  UI.modal = null;
  UI.sheet = (id, html, o = {}) => { const v = el('div', 'veil', '', top), s = el('div', 'sheet', html, v); s.id = id; const m = { v, s, close: null }, prev = UI.modal; UI.modal = m; const end = () => { v.remove(); UI.modal = prev; UI.refresh(); if (o.onClose) o.onClose(); }; m.end = end; if (o.x) { m.close = () => { sfx('page'); end(); }; const x = tap(el('button', 'x', '×', s), m.close); x.setAttribute('aria-label', '닫기'); v.addEventListener('click', e => { if (e.target === v) m.close(); }); } UI.refresh(); return m; };
  UI.closeAll = () => { clearDrag(); if (UI.modal) { UI.modal.v.remove(); UI.modal = null; } };
  const tapPaper = m => new Promise(r => { const ok = () => { if (!UI.modal) return; m.end(); dlgNext = null; r(); }; dlgNext = ok; tap(m.v, ok); if (UI.auto) setTimeout(ok, 1); });
  UI.letter = async (to, ls, from) => { sfx('page'); const m = UI.sheet('letter', `<div class="to">${esc(to)}</div>${ls.map(l => `<div>${esc(l) || '&nbsp;'}</div>`).join('')}<div class="fr">${esc(from)}</div><div class="tap">만져서 닫기</div>`); log('n', `【편지】${to}　${ls.filter(Boolean).join('')}　${from}`); await W(250); await tapPaper(m); };
  UI.learn = async ws => {
    const S = KM.S; ws = ws.filter(w => !S.words.includes(w)); if (!ws.length) return; sfx('get'); S.words.push(...ws); const m = UI.sheet('learn', `<h2>새로운 말</h2><div class="row">${ws.map(w => { const d = KM.WORDS[w]; return `<div class="w" style="--c:${d.kind === 'q' ? pale(d.q) : '#cfd9fb'}">${d.kind === 'q' ? `<img src="${UI.qImg(d.q)}" alt="">` : icon(w)}<b>${d.say}</b><span>${mean(w)}</span><small>${w === 'nosta' && !KM.F('nostaKnown') ? '옮길 곳이 그려져 있지 않다. 무슨 뜻일까?' : esc(d.eg)}</small></div>`; }).join('')}</div><p>만져서 계속하기</p>`);
    ws.forEach((w, i) => { fresh[w] = 1; setTimeout(() => sfx('word', w), 500 + i * 500); }); await W(500); await tapPaper(m); UI.refresh();
  };
})();
