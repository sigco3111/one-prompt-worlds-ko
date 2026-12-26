/* 月まで、みずきり ― 画面の文字・地図・設定 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World, S = MK.Sim, R = MK.R, Md = MK.Models, Sc = MK.Scene;
  const U = MK.UI = {}; let g, $ = {};
  const el = id => document.getElementById(id), A = () => MK.Audio;
  const show = (e, on) => e.classList.toggle('on', !!on);
  const kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };

  /* ---- 絵（SVG） ---- */
  const moonPath = (f, r) => { f = M.clamp(f, .04, 1); const rx = r * Math.abs(1 - 2 * f); return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${f < .5 ? 0 : 1} 0 ${-r}Z`; };
  const SH = {
    flat: '<ellipse cx="0" cy="1" rx="16" ry="8.5" fill="url(#gf)"/><path d="M-11 -2Q-3 -7 8 -5" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    moon: '<path d="M-13 -6A15 15 0 1 0 13 -6A12.5 11 0 0 1 -13 -6Z" fill="url(#gm)"/><path d="M-9 4Q0 12 10 3" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    cloud: '<path d="M-14 6Q-19 -1 -11 -4Q-9 -12 0 -9Q8 -14 12 -5Q19 -2 14 6Q0 10 -14 6Z" fill="url(#gc)"/>',
    black: '<path d="M-15 3L-11 -6L1 -9L13 -4L16 4L6 9L-9 8Z" fill="url(#gb)"/><path d="M-10 -5L1 -8L4 -2L-7 1Z" fill="#fff" fill-opacity=".18"/>',
    star: '<path d="M0 -14L4.4 -5L14 -4.2L6.8 2.4L9 12L0 7L-9 12L-6.8 2.4L-14 -4.2L-4.4 -5Z" fill="url(#gs)" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linejoin="round"/>'
  };
  const DEFS = '<svg width="0" height="0" style="position:absolute"><defs>' + [['gf', '#dfe6f4', '#8790a8'], ['gm', '#fff4cc', '#d8b45c'], ['gc', '#ffffff', '#b4c8e8'], ['gb', '#6a7089', '#23263a'], ['gs', '#e6dbff', '#8872e0']].map(q => `<linearGradient id="${q[0]}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${q[1]}"/><stop offset="1" stop-color="${q[2]}"/></linearGradient>`).join('') + '</defs></svg>';
  const stoneSvg = (k, s) => `<svg viewBox="-20 -16 40 32" width="${s}" height="${s * .8}" aria-hidden="true">${SH[k]}</svg>`;

  U.init = function () {
    g = MK.Game; document.body.insertAdjacentHTML('beforeend', DEFS);
    ['hud', 'moonbox', 'moonsvg', 'moonnum', 'hand', 'info', 'infoName', 'infoNote', 'count', 'countN', 'grade', 'pops', 'place', 'placeN', 'placeS', 'hint', 'talk', 'talkWho', 'talkText', 'gift', 'giftIcon', 'giftName', 'giftNote', 'map', 'mapcv', 'mapnote', 'menu', 'title', 'fade', 'flash', 'cap', 'end', 'marks', 'power', 'powerF', 'result', 'btnMap', 'btnMenu', 'btnBack', 'btnMute', 'edge'].forEach(i => $[i] = el(i));
    $.marks.innerHTML = Array(9).fill('<div class="mark"><b></b><i></i></div>').join(''); U.marks = [...$.marks.children];
    const on = (id, f) => el(id).addEventListener('click', e => { A().resume(); A().ui(0); f(e); el(id).blur(); });
    on('btnMap', U.toggleMap); on('btnMenu', U.toggleMenu); on('btnBack', g.goBack); on('btnMute', U.toggleMute);
    on('tNew', () => { if (g.hasSave() && !U.askNew) { U.askNew = true; el('tNew').textContent = '정말 처음부터?'; return; } U.askNew = false; g.newGame(); }); on('tCont', () => g.resume()); on('tOpt', U.toggleMenu);
    on('mClose', U.toggleMenu); on('mTitle', () => { U.toggleMenu(); g.save(); g.toTitle(); A().bgm(true); }); on('mapClose', U.toggleMap); on('eCont', () => { show($.end, 0); g.afterEnd(); }); on('eAgain', () => { show($.end, 0); g.afterEnd(true); }); on('eTitle', () => { show($.end, 0); g.done = true; g.base = 'cape'; g.save(); g.load(); g.toTitle(); });
    const o = g.opt; el('vB').value = o.bgm * 100; el('vS').value = o.sfx * 100; el('vM').value = o.sens * 100; el('oF').checked = o.flash;
    const chg = () => { o.bgm = el('vB').value / 100; o.sfx = el('vS').value / 100; o.sens = el('vM').value / 100; o.flash = el('oF').checked; A().vol(); g.saveOpt(); }; ['vB', 'vS', 'vM', 'oF'].forEach(i => el(i).addEventListener('input', chg)); el('vS').addEventListener('change', () => A().skip(3, 2, 1));
    $.mapcv.addEventListener('pointermove', e => { U.mapHover = pick(e); $.mapcv.style.cursor = U.mapHover ? 'pointer' : 'default'; drawMap(); }); $.mapcv.addEventListener('click', e => { const h = pick(e); if (h) { U.toggleMap(); g.travel(h.id); } });
    root.addEventListener('resize', () => { U.em = 0; if (U.mapOn) drawMap(); }); U.mute();
  };

  /* ---- 場面ごとの表示 ---- */
  U.mode = function (m) {
    document.body.dataset.mode = m; const play = ['aim', 'flight', 'cross', 'back', 'final', 'finale'].includes(m); show($.hud, m !== 'title' && m !== 'intro' && m !== 'ending'); show($.hand, play && m !== 'final' && m !== 'finale'); show($.title, m === 'title'); show($.info, m === 'aim'); show($.btnBack, m === 'aim' && g.water);
    if (m === 'arrive' || m === 'talk') { show($.count, 0); $.pops.textContent = ''; } if (m === 'aim') { show($.count, 0); kick($.info, 'slide'); } if (m === 'flight') { U.hintOff(['throw', 'relay', 'back', 'map', 'good', 'again']); show($.result, 0); if (g.stats.throws > 1 && (g.seen.hit || 0) < 8) U.hint('time'); } if (m === 'cross') U.hintOff(['time', 'stop']); if (m === 'title') { ['count', 'hint', 'place', 'talk', 'gift', 'result', 'end'].forEach(k => show($[k], 0)); U.askNew = false; el('tNew').textContent = '처음부터'; }
    if (m === 'talk' || m === 'aim') U.hintOff(['rush']); U.moon();
  };
  U.title = function (has) { show(el('tCont'), has); el('tCont').hidden = !has; };
  U.moon = function (pulse) { const n = g.moonShow === undefined ? W.litCount(g.st) : g.moonShow, f = .10 + .90 * M.sat(n / W.FULL); $.moonsvg.innerHTML = `<circle r="17" fill="#141d36"/><path d="${moonPath(f, 17)}" fill="#ffeec2"/>`; $.moonnum.innerHTML = n >= W.FULL ? `<b>보름달</b><i>불 ${n} / ${W.TOTAL}</i>` : `<b>불 ${n}</b><i>보름달까지 ${W.FULL - n} 남음</i>`; if (pulse) kick($.moonbox, 'pulse'); };

  U.hand = function (changed) {
    const flight = g.mode === 'flight' || g.mode === 'cross'; $.hand.innerHTML = g.hand.map((s, i) => `<button class="slot${s.used ? ' used' : ''}${i === g.sel && !flight ? ' sel' : ''}" data-i="${i}" title="${S.STONES[s.k].name}">${stoneSvg(s.k, 44)}<i>${i + 1}</i></button>`).join('');
    [...$.hand.children].forEach(b => b.addEventListener('click', () => { g.select(+b.dataset.i); b.blur(); })); const s = g.hand[g.sel]; if (s) { $.infoName.textContent = S.STONES[s.k].name; $.infoNote.textContent = S.STONES[s.k].note; } if (changed) kick($.info, 'slide');
  };
  U.power = p => { show($.power, p >= 0); if (p >= 0) { $.powerF.style.transform = `scaleX(${p})`; $.power.classList.toggle('full', p > .985); } };
  U.count = function (n, gr) { if (n < 0 || n === undefined) { show($.count, 0); return; } show($.count, n > 0); $.countN.textContent = n; $.count.dataset.g = gr || 0; kick($.count, 'hit'); };
  U.grade = function (streak) { g.seen.hit = (g.seen.hit || 0) + 1; if (g.seen.hit === 8) U.hintOff(['time']); if (streak < 1) { $.grade.textContent = '좋아'; $.grade.className = 'ok'; } else { $.grade.textContent = streak > 1 ? '딱 맞음 ×' + streak : '딱 맞음'; $.grade.className = streak >= S.STREAK ? 'aura' : 'pf'; } kick($.grade, 'hit'); };
  U.early = t => { $.grade.textContent = t; $.grade.className = 'dim'; kick($.grade, 'hit'); };
  /* 知らせは一度に1つ。大事なものほど優先し、つづけて来た大事なものは順番に出す */
  const RANK = { dim: 0, '': 1, gold: 2, big: 3 }; let pq = [], pc = null;
  U.pop = function (t, c) { c = c || ''; const r = RANK[c], now = performance.now(); if (pc && now < pc.end) { if (r < pc.r) return; if (r === pc.r && r === 2 && now - pc.t < 700) { if (pq.length < 2) pq.push([t, c]); return; } } popNow(t, c); };
  function popNow(t, c) { const r = RANK[c], d = document.createElement('div'), ms = c === 'big' ? 3200 : c === 'gold' ? 2000 : 1500, me = { r, t: performance.now(), end: performance.now() + ms * .8 }; d.className = 'pop ' + c; d.textContent = t; $.pops.textContent = ''; $.pops.appendChild(d); pc = me; me.top = d.offsetTop + $.pops.offsetTop; me.h = d.offsetHeight; me.w = d.offsetWidth * .8; if (c === 'big') pq = []; setTimeout(() => { d.remove(); if (pc === me) { pc = null; const q = pq.shift(); if (q && g.mode !== 'title') popNow(q[0], q[1]); } }, ms); }
  U.result = function (n, d, s) { const best = d >= g.stats.bestD && g.stats.throws > 1; $.result.innerHTML = `<b>${n}</b>번 튐　<b>${d}</b>m${best ? '<em>가장 멀리!</em>' : ''}`; show($.result, 1); clearTimeout(U.rt); U.rt = setTimeout(() => show($.result, 0), 2600); void s; };
  U.place = function (n, s) { $.placeN.textContent = n; $.placeS.textContent = s || ''; show($.place, 1); kick($.place, 'in'); clearTimeout(U.pt); U.pt = setTimeout(() => show($.place, 0), s ? 3400 : 2400); };

  const HINT = {
    throw: ['화면을 <kbd>길게 눌러</kbd> 놓는다', '북쪽에 보이는 불로, 돌을 던진다(<kbd>Space</kbd>로도)'],
    good: ['좋아하는 불을 노리자', '호수에 뜬 등롱도, 곁으로 돌이 지나가면 켜진다. 한 쌍이 모이면 불 하나'],
    time: ['고리가 겹치는 순간에 <kbd>클릭</kbd>', '좌우로 휜다. 누르지 않아도, 돌은 튄다'],
    stop: ['<kbd>↓</kbd> 또는 오른쪽 클릭으로, 돌을 멈춘다', '지나쳤을 때'],
    rush: ['<kbd>누르면</kbd> 더 빨리 나아간다', ''], relay: ['물 위에서도 던질 수 있다', ''], back: ['불에 가까울수록, 돌이 적게 든다', '박자가 맞을수록, 돌은 멀리 튄다'],
    map: ['<kbd>M</kbd> 로 지도', '불이 켜진 섬으로는 바로 돌아갈 수 있다'], final: ['<kbd>길게 눌러</kbd> 놓는다', '달로'], again: ['달에서는 언제든 내려올 수 있다', '<kbd>M</kbd> 지도에서 어느 섬으로든']
  };
  U.hint = function (k, sub) { const h = HINT[k]; U.hk = k; $.hint.dataset.k = k; $.hint.innerHTML = `<b>${h[0]}</b><span>${sub || h[1]}</span>`; show($.hint, 1); clearTimeout(U.ht); if (k !== 'throw' && k !== 'time' && k !== 'final' && k !== 'stop') U.ht = setTimeout(() => show($.hint, 0), 6500); };
  U.hintOff = ks => { if (ks.includes(U.hk)) { show($.hint, 0); U.hk = null; } };
  U.relay = n => { if ((g.seen.relay || 0) < 3) { g.seen.relay = (g.seen.relay || 0) + 1; U.hint('relay', `돌은 ${n}개 남음. 섬에 닿으면 모두 돌아온다`); } };
  U.backHint = () => { if ((g.seen.back || 0) < 2) { g.seen.back = (g.seen.back || 0) + 1; U.hint('back'); } };

  let ty = null; const tyDraw = () => { $.talkText.firstChild.textContent = ty.t.slice(0, ty.n); $.talkText.lastChild.textContent = ty.t.slice(ty.n); }; U.talk = function (who, t) { if (t === undefined && who === null || !t) { show($.talk, 0); ty = null; return; } $.talkWho.textContent = who; $.talkText.innerHTML = '<span></span><s></s>'; $.talkText.lastChild.textContent = t; show($.talk, 1); ty = { t, n: 0 }; };
  U.talkDone = function () { if (ty && ty.n < ty.t.length) { ty.n = ty.t.length; tyDraw(); return true; } return false; };
  U.gift = function (k, name, note, n) { if (!k) { show($.gift, 0); return; } $.giftIcon.innerHTML = stoneSvg(k, 150); $.giftName.textContent = name; $.giftNote.textContent = n > 1 ? `${note}(${n}번째)` : note; show($.gift, 1); };
  U.fade = v => { $.fade.style.opacity = v; }; U.flash = () => { if (g.opt.flash) kick($.flash, 'go'); }; U.caption = t => { if (t) $.cap.textContent = t; show($.cap, !!t); };

  /* ---- 灯のしるし ---- */
  const put = (k, x, y, b, i, c, op) => { const m = U.marks[k]; m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (m.firstChild.textContent !== b) m.firstChild.textContent = b; if (m.lastChild.textContent !== i) m.lastChild.textContent = i; m.className = 'mark on ' + c; m.style.opacity = op; };
  function marks() {
    const aim = g.mode === 'aim' && !g.paused && !g.busy(), fly = g.mode === 'flight' && !g.paused && g.flight && g.flyT > .45, h = g.hare, em = U.em || (U.em = parseFloat(getComputedStyle(document.body).fontSize)); let k = 0, edge = null;
    if (aim || fly) {
      const full = W.litCount(g.st) >= W.FULL && !g.done && g.base !== 'cape', src = fly ? g.flight : h, first = !g.st.lit.frog, name = o => o.id === 'cape' ? '달맞이 곶' : first ? '잠든 불' : o.omen;
      const Q = o => { const p = W.pos(o, g.st); return { o, x: p.x, z: p.z, y: o.id === 'cape' ? 16 : (o.tall || 9) + 5, d: Math.max(1, M.dist(p.x, p.z, src.x, src.z) - o.r), n: name(o) }; };
      const lamps = W.lamps.filter(o => !g.st.lit[o.id] && (!first || o.id === 'frog')).map(Q).sort((a, b) => a.d - b.d), cape = full ? Q(W.byId.cape) : null;
      const grp = W.groups.filter(G => !first && !g.st.grp[G.id]).map(G => { let b = null, bd = 1e9; for (const f of G.f) if (!g.st.fl[f.i]) { const d = M.dist(f.x, f.z, src.x, src.z); if (d < bd) { bd = d; b = f; } } return { G, x: b.x, z: b.z, y: b.y + 3.6, d: bd, n: b.y ? '하늘의 등롱' : '뜬 등롱' }; }).sort((a, b) => a.d - b.d);
      const need = d => Math.max(1, Math.round(d / 108 + .18)), box = [], P = pc && performance.now() < pc.end ? pc : null; if (P) box.push([R.cw / 2, P.top + P.h - .5 * em, P.w]);
      if (aim) {
        const far = Sc.mist > .5 && !g.st.clear ? 230 : 360; let L = lamps.filter(q => q.d < far); if (cape) L.unshift(cape); if (!L.length && lamps[0]) L = [lamps[0]];
        let seen = false; const show1 = (q, small) => {
          if (k >= U.marks.length) return; const s = R.project(q.x, q.y, q.z); if (!s || s.x < 30 || s.x > R.cw - 30) return; s.x = M.clamp(s.x, 5 * em, R.cw - 5 * em); let y = Math.max(5.2 * em, s.y); const w = (small ? 7.4 : 8.6) * em, hh = 3.3 * em;
          for (let t = 0; t < 6; t++) { const c = box.find(b => Math.abs(b[0] - s.x) < (b[2] + w) / 2 && Math.abs(b[1] - y) < hh); if (!c) break; y = c[1] - hh - 1; } if (y < 3.4 * em) return;      // 重なったら上へずらす
          box.push([s.x, y, w]); if (small) put(k++, s.x, y, q.n, `${q.G.f.filter(f => g.st.fl[f.i]).length} / ${q.G.f.length}`, 'small', M.clamp(1.3 - q.d / 230, .45, 1)); else { const n = need(q.d); put(k++, s.x, y, q.n, '돌 ' + n + '개쯤', n <= g.left() ? 'ok' : '', M.clamp(1.25 - q.d / 420, .55, 1)); if (!cape || q === cape) seen = true; }
        };
        L.forEach(q => show1(q)); grp.forEach(q => { if (q.d < 210 && q.d > 12) show1(q, 1); });
        // 画面の外にしか無いときは、どちらを向けばよいかを端に出す
        const T = cape || L[0] || grp[0]; if (!seen && T) { const a = M.wrap(M.heading(T.x - h.x, T.z - h.z) - g.aimH), s = R.project(T.x, T.y, T.z); if (!(T.G && s && s.x > 30 && s.x < R.cw - 30)) edge = [a < 0 ? 'l' : 'r', T.n, T.G ? '' : '돌 ' + need(T.d) + '개쯤']; }
      } else {
        // 飛んでいるあいだは、向かう先のひとつだけ
        const F = g.flight; let b = null, ba = .62; for (const q of lamps.concat(cape || [])) { const a = Math.abs(M.wrap(M.heading(q.x - F.x, q.z - F.z) - F.h)) - (q.o.id === U.fm ? .3 : 0) + Math.min(.3, q.d / 900); if (q.d < 330 && a < ba) { ba = a; b = q; } } U.fm = b && b.o.id;      // 同じ行き先を示しつづけ、近い島を優先する
        if (b) { const s = R.project(b.x, b.y, b.z); if (s && s.x > 40 && s.x < R.cw - 40) put(k++, M.clamp(s.x, 5 * em, R.cw - 5 * em), Math.max(P && Math.abs(s.x - R.cw / 2) < P.w / 2 + 4.3 * em ? P.top + P.h + 3.1 * em : 5.2 * em, s.y), b.n, '남은 ' + Math.round(b.d) + ' m', 'fly', M.clamp((b.d - 12) / 40, 0, .85)); }
      }
    } for (; k < U.marks.length; k++) if (U.marks[k].className !== 'mark') U.marks[k].className = 'mark';
    const key = edge ? edge.join('|') : ''; if (key !== U.ek) { U.ek = key; $.edge.className = edge ? 'on ' + edge[0] : $.edge.className.replace('on', ''); if (edge) $.edge.innerHTML = `<u></u><div><b>${edge[1]}</b>${edge[2] ? `<i>${edge[2]}</i>` : ''}</div>`; }
  }

  /* ---- 地図 ---- */
  const B = { e0: -500, e1: 500, n0: -290, n1: 985 }; let mx = null;
  const seen = o => { if (o.id === 'cape' && W.litCount(g.st) >= W.FULL) return 2; if (o.id === 'start' || g.st.touched[o.id] || g.st.lit[o.id]) return 2; const p = W.pos(o, g.st); for (const q of W.lands) if (g.st.lit[q.id] || g.st.touched[q.id]) { const c = W.pos(q, g.st); if (M.dist(p.x, p.z, c.x, c.z) < 330) return 1; } return 0; };
  function drawMap() {
    const cv = $.mapcv, dpr = Math.min(2, root.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); const k = Math.min(w / (B.e1 - B.e0), h / (B.n1 - B.n0)), X = x => w / 2 + x * k, Y = z => h / 2 + (z + (B.n0 + B.n1) / 2) * k; mx = { X, Y, k };
    const gr = c.createRadialGradient(w / 2, h * .1, 10, w / 2, h * .5, h * .75); gr.addColorStop(0, '#1b3a5e'); gr.addColorStop(1, '#0a1430'); c.fillStyle = gr; c.beginPath(); c.ellipse(X(0), Y(-340), 498 * k, 636 * k, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(160,200,240,.22)'; c.lineWidth = 1; c.stroke();
    if (g.st.current) { c.strokeStyle = 'rgba(120,220,255,.22)'; c.lineWidth = 16 * k; c.lineCap = 'round'; W.currents.forEach(q => { c.beginPath(); q.s.forEach((p, i) => i ? c.lineTo(X(p.x), Y(p.z)) : c.moveTo(X(p.x), Y(p.z))); c.stroke(); }); }
    const hr = g.hare; c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,235,190,.55)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(hr.x), Y(hr.z), 104 * k, 0, 7); c.stroke(); c.setLineDash([]);
    g.roads.forEach(r => { c.strokeStyle = r.g ? 'rgba(255,212,120,.55)' : 'rgba(150,210,255,.38)'; c.lineWidth = 1.2; c.beginPath(); r.p.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke(); c.fillStyle = r.g ? '#ffd982' : '#a8dcff'; r.p.forEach(p => { c.beginPath(); c.arc(X(p[0]), Y(p[1]), 1.9, 0, 7); c.fill(); }); });
    const lab = [], used = []; W.groups.forEach(G => { if (g.st.grp[G.id]) return; const P = []; G.f.forEach(q => { const nr = W.lands.some(o => (g.st.lit[o.id] || g.st.touched[o.id]) && (p => M.dist(p.x, p.z, q.x, q.z) < 240)(W.pos(o, g.st))); if (!nr) return; const x = X(q.x), y = Y(q.z); c.fillStyle = g.st.fl[q.i] ? '#ffb45e' : '#6f95c4'; c.fillRect(x - 2.4, y - 2.8, 4.8, 5.6); P.push([x, y]); }); if (P.length) lab.push([`등롱 ${G.f.filter(q => g.st.fl[q.i]).length}/${G.f.length}`, P]); });
    const f = Math.max(13, Math.round(h * .021)); c.textAlign = 'center';
    W.lands.forEach(o => {
      const v = seen(o); if (!v) return; const p = W.pos(o, g.st), x = X(p.x), y = Y(p.z), lit = o.lamp ? g.st.lit[o.id] : g.st.touched[o.id] || o.id === 'start', r = Math.max(4, o.r * k * 1.25), hv = U.mapHover === o; if (lit && o.kind === 'island') { const q = c.createRadialGradient(x, y, 1, x, y, r * 3); q.addColorStop(0, 'rgba(255,205,110,.6)'); q.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 3, 0, 7); c.fill(); } c.fillStyle = lit ? (o.kind === 'rest' ? '#9fb3c9' : '#ffe2a0') : '#3f5a80'; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * M.TAU, q = r * (1 + .14 * Math.sin(a * 3 + o.r) + .08 * Math.sin(a * 5)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); if (hv) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 6, 0, 7); c.stroke(); }
      c.font = `600 ${f}px "Noto Serif KR","Nanum Myeongjo","Yu Mincho","Hiragino Mincho ProN","BIZ UDPMincho",serif`; if (o.kind === 'island' && o.id !== 'start') { c.fillStyle = lit ? '#fff3d6' : '#9db8d8'; const nm = v === 2 ? o.name : o.omen || '？'; if (v !== 2) c.font = `600 ${Math.round(f * .86)}px "Noto Serif KR","Nanum Myeongjo","Yu Mincho","Hiragino Mincho ProN","BIZ UDPMincho",serif`; const yy = o.id === 'cape' ? y + r + f + 4 : y - r - 7, ww = c.measureText(nm).width; c.fillText(nm, x, yy); used.push([x - ww / 2, yy - f, ww, f * 1.3], [x - r, y - r, r * 2, r * 2]); }
    });
    { const fs = Math.max(11, Math.round(h * .017)); c.font = `600 ${fs}px "Yu Gothic UI","Hiragino Sans",sans-serif`; c.textAlign = 'left'; c.fillStyle = '#a9c6ea'; used.push([X(hr.x) - 9, Y(hr.z) - 16, 18, 24]);
      for (const q of lab) { const ww = c.measureText(q[0]).width; let b = null, bs = 1e9; for (const p of q[1]) for (const d of [[7, fs * .35], [-ww - 7, fs * .35], [-ww / 2, fs * 1.5], [-ww / 2, -fs * .7], [12, fs * 1.4], [-ww - 12, fs * 1.4], [12, -fs * .8], [-ww - 12, -fs * .8]]) { const x0 = p[0] + d[0], y0 = p[1] + d[1] - fs; let s = 0; for (const u of used) { const ox = Math.min(x0 + ww, u[0] + u[2]) - Math.max(x0, u[0]), oy = Math.min(y0 + fs * 1.2, u[1] + u[3]) - Math.max(y0, u[1]); if (ox > 0 && oy > 0) s += ox * oy; } if (s < bs) { bs = s; b = [x0, y0]; } } c.fillText(q[0], b[0], b[1] + fs); used.push([b[0], b[1], ww, fs * 1.2]); } c.textAlign = 'center'; }
    const x = X(hr.x), y = Y(hr.z); c.fillStyle = '#fff'; c.strokeStyle = '#e0482f'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x - 3, y - 9, 2.2, 6, -.2, 0, 7); c.ellipse(x + 3, y - 9, 2.2, 6, .2, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.stroke();
    // 北の月
    const n = W.litCount(g.st); c.save(); c.translate(X(0), Y(-940)); c.scale(.9, .9); c.fillStyle = '#17233f'; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.fillStyle = '#ffeec2'; c.fill(new Path2D(moonPath(.1 + .9 * M.sat(n / W.FULL), 17))); c.restore();
  }
  function pick(e) { if (!mx || !(g.mode === 'aim')) return null; const r = $.mapcv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, bd = 26; W.lands.forEach(o => { if (!((o.lamp && g.st.lit[o.id]) || g.st.touched[o.id] || o.id === 'start')) return; const p = W.pos(o, g.st), d = Math.hypot(mx.X(p.x) - x, mx.Y(p.z) - y); if (d < bd) { bd = d; b = o; } }); return b; }
  U.toggleMap = function () { if (!U.mapOn && (g.mode !== 'aim' || g.busy() || U.menuOn)) return; U.mapOn = !U.mapOn; g.paused = U.mapOn || U.menuOn; g.charging = false; U.power(-1); A().charge(-1); show($.map, U.mapOn); $.mapnote.textContent = '점선은 돌 하나로 닿는 곳. 밝은 곳을 고르면, 그리로 돌아갈 수 있다.'; if (U.mapOn) drawMap(); };
  U.toggleMenu = function () { if (U.mapOn) { U.toggleMap(); return; } U.menuOn = !U.menuOn; g.paused = U.menuOn; if (g.charging) { g.charging = false; U.power(-1); A().charge(-1); } show($.menu, U.menuOn); el('mTitle').hidden = g.mode === 'title'; const s = g.stats; el('mStat').innerHTML = g.mode === 'title' ? '' : `가장 멀리 <b>${s.bestD}</b>m　　가장 많이 튄 <b>${s.bestN}</b>번　　딱 맞은 연속 <b>${s.bestS}</b><br>황금 길 <b>${g.roads.filter(r => r.g).length}</b>개　　불 <b>${W.litCount(g.st)}</b> / ${W.TOTAL}`; };
  U.toggleMute = function () { g.opt.mute = !g.opt.mute; g.saveOpt(); A().vol(); U.mute(); }; U.mute = () => { $.btnMute.classList.toggle('off', g.opt.mute); $.btnMute.title = g.opt.mute ? '소리 켜기(N)' : '소리 끄기(N)'; };

  /* ---- 結び ---- */
  U.endRoll = function* () {
    const s = g.stats, lot = g.roads.reduce((a, r) => a + r.p.length, 0), gold = g.roads.filter(r => r.g).length, mins = Math.max(1, Math.round(s.time / 60));
    show($.cap, 0); el('eRows').innerHTML = [['던진 돌', s.throws + '개'], ['튄 횟수', s.skips + '번'], ['호수에 남은 연꽃', lot + '송이'], ['황금 길', gold + '개'], ['가장 멀리', s.bestD + ' m'], ['켠 불', `${W.litCount(g.st)} / ${W.TOTAL}`], ['달의 길', `딱 맞음 ${g.moonGrade || 0} / 26`], ['밤의 길이', mins + '분']].map(q => `<div><span>${q[0]}</span><b>${q[1]}</b></div>`).join('');
    U.caption('다녀왔어.'); yield 3; U.caption('내려다보니, 던진 돌의 자취가 빛나고 있었다.'); yield 4.2; U.caption('저건, 내가 지나온 길.'); yield 3.8; U.caption(null); yield 1.2; g.endOn = true; show($.end, 1); el('eNote').textContent = W.litCount(g.st) < W.TOTAL ? `호수에는 아직 잠든 불이 ${W.TOTAL - W.litCount(g.st)}개.` : '호수의 불은 하나도 남김없이 켜져 있다.';
  };

  let acc = 0; U.frame = function (dt) { marks(); if (ty && ty.n < ty.t.length) { acc += dt; while (acc > .028 && ty.n < ty.t.length) { acc -= .028; ty.n++; } tyDraw(); } };
  void Md;
})(window);
