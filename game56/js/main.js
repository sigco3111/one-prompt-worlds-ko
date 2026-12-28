/* 進行・画面・入力。ルールは rules.js、絵は art/cast/scene.js、ことばは story.js。 */
(function () {
  'use strict';
  const R = window.Rules, S = window.Scene, T = window.Story, Snd = window.Sound, A = window.Art;
  const $ = id => document.getElementById(id), KEY = 'one-prompt-worlds.game56.v1';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const KAN = '〇一二三四五六七八九'; const wa = n => Math.max(0, Math.min(10, Math.round(n * 10)));
  /* 三つの割合を、足して必ず十割になるように丸める */
  const tenths = m => { const f = m.map(x => Math.floor(x * 10 + 1e-9)); let left = 10 - f.reduce((a, b) => a + b, 0); m.map((x, i) => [x * 10 - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { f[i]++; left--; } }); return f; };
  const query = new URLSearchParams(location.search);

  /* ================= 保存 ================= */
  const fresh = () => ({ v: 1, prog: 0, met: {}, snaps: {}, pics: {}, faces: [], carry: {}, match: null, cleared: false, hints: {}, stats: { matches: 0, credit: 0, fooled: 0, shown: 0, hidden: 0 }, opt: { bgm: .7, se: .8, mute: false, fast: false } });
  let sv = load();
  function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return Object.assign(fresh(), d); } catch (e) { /* 壊れた保存は使わない */ } return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) { /* 保存できない環境でも遊べる */ } }

  /* ================= 時間 ================= */
  let now = 0, rush = false; const SPEED = Math.max(1, Math.min(20, +query.get('speed') || 1)); /* ?speed= は通し確認を短くするためのもの */ const waits = [], tweens = [];
  const wait = ms => new Promise(r => waits.push({ t: now + ms, r }));
  const E = { out: u => 1 - Math.pow(1 - u, 3), io: u => u * u * (3 - 2 * u), back: u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); } };
  function tween(o, k, to, ms, ease) { for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].o === o && tweens[i].k === k) { tweens[i].r(); tweens.splice(i, 1); } return new Promise(r => tweens.push({ o, k, a: o[k], b: to, t: now, ms: Math.max(1, ms), e: ease || E.out, r })); }
  function advance(dt) {
    now += dt * 1000 * (rush ? 4.5 : sv.opt.fast ? 1.7 : 1) * SPEED;
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i], u = Math.min(1, (now - w.t) / w.ms); w.o[w.k] = w.a + (w.b - w.a) * w.e(u); if (u >= 1) { tweens.splice(i, 1); w.r(); } }
    for (let i = waits.length - 1; i >= 0; i--) if (now >= waits[i].t) { const w = waits[i]; waits.splice(i, 1); w.r(); }
  }

  /* ================= 描画の輪 ================= */
  const cv = $('cv'), ctx = cv.getContext('2d'); let scale = 1, dpr = 1, view = null, scene = '', last = 0;
  function fit() {
    scale = Math.min(innerWidth / 1280, innerHeight / 720); $('stage').style.transform = `scale(${scale}) translate(-50%,-50%)`;
    dpr = Math.max(1, Math.min(2, scale * (window.devicePixelRatio || 1))); dpr = Math.ceil(dpr * 4) / 4;
    cv.width = 1280 * dpr; cv.height = 720 * dpr; S.setScale(dpr);
  }
  addEventListener('resize', fit); fit();
  function frame(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; advance(dt);
    if (view) {
      S.stepParts(view.parts, dt * (rush ? 3 : 1) * SPEED);
      if (scene === 'duel') for (let i = 0; i < 3; i++) view.mix[i] += (view.mixTo[i] - view.mix[i]) * (1 - Math.exp(-dt * 7));
      if (scene === 'title' && view.free) { view.near += (view.nearTo - view.near) * (1 - Math.exp(-dt * 5)); view.tiger += ((view.near > .26 ? 1 : 0) - view.tiger) * (1 - Math.exp(-dt * 6)); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      const t = ts / 1000; ({ title: S.drawTitle, duel: S.drawDuel, town: S.drawTown, end: S.drawEnd }[scene])(ctx, view, t);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  function show(id) { for (const s of ['duel', 'titleUI', 'townUI', 'endUI']) $(s).hidden = s !== id; $('talk').hidden = true; $('skip').hidden = true; }

  /* ================= 入力 ================= */
  let keys = {}; /* いま有効な数字キー */
  addEventListener('keydown', e => {
    Snd.unlock(); if (e.repeat) return;
    if (!$('over').hidden) { if (e.key === 'Escape' && overClose) overClose(); return; }
    if (talkNext && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); talkNext(); return; }
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
    else if (e.key === ' ' || e.key === 'Enter') { if (!(document.activeElement instanceof HTMLButtonElement)) hurry(); }
  });
  addEventListener('pointerdown', () => Snd.unlock());
  function hurry() { if (scene === 'duel' && !asking) rush = true; }
  $('stage').addEventListener('pointerdown', e => { if (!e.target.closest('button,#over,#talk,#notes')) hurry(); });
  $('stage').addEventListener('pointermove', e => { if (scene === 'title' && view.free) { const r = $('stage').getBoundingClientRect(); view.nearTo = Math.max(0, Math.min(1, ((e.clientX - r.left) / scale - 150) / 760)); } });
  let asking = false;
  /* ボタンを並べて答えを待つ */
  function ask(list, onHover) {
    const box = $('acts'); box.innerHTML = ''; box.className = list.length === 2 && list[0].tall ? 'two' : ''; keys = {}; asking = true; rush = false;
    const born = performance.now();
    return new Promise(res => {
      const done = id => { if (!asking || performance.now() - born < 220 / SPEED) return; /* 続けて押した手が、次の問いに流れこまないように */ asking = false; keys = {}; box.innerHTML = ''; res(id); };
      list.forEach((b, i) => {
        const e = el('button', 'act ' + (b.cls || ''), `<kbd>${i + 1}</kbd><b>${b.label}</b><small>${b.sub}</small>`); e.dataset.id = b.id;
        const on = () => { if (asking && onHover) { onHover(b.id); } }, off = () => { if (asking && onHover) onHover(null); };
        e.addEventListener('pointerenter', () => { Snd.se('hover'); on(); }); e.addEventListener('pointerleave', off); e.addEventListener('focus', on); e.addEventListener('blur', off);
        e.addEventListener('click', () => done(b.id)); box.append(e); keys[i + 1] = () => done(b.id);
      });
    });
  }

  /* ================= 小さな絵 ================= */
  const mcache = {};
  function mini(r, col) { const k = r + (col || ''); if (!mcache[k]) mcache[k] = S.mini(r, 40, col || '#fff6df'); const c = document.createElement('canvas'); c.width = c.height = 80; c.getContext('2d').drawImage(mcache[k], 0, 0); return c; }
  const faceCache = {};
  function cardFace(r) { const src = faceCache[r] || (faceCache[r] = S.cardFace(r)), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c; }
  function nine(label, seen, col) { const d = el('div', 'nine'); d.append(el('span', '', label)); for (let r = 1; r <= 9; r++) { const i = el('i', seen.includes(r) ? 'no' : ''); i.title = `${r} ${R.NAMES[r]}${seen.includes(r) ? '(이미 나옴)' : ''}`; i.append(mini(r, col)); d.append(i); } return d; }

  /* ================= 見立て帳 ================= */
  /* 読みから出てくる「しそうなこと」と、その見込み。相手の手が分からないぶん、必ずではない */
  const foldWord = f => (wa(f) >= 6 ? ['내릴 듯', 'w-good', wa(f)] : wa(f) <= 4 ? ['탈 듯', 'w-bad', 10 - wa(f)] : ['반반', 'w-mid', 5]);
  const pushWord = f => (wa(f) >= 6 ? ['당길 듯', 'w-bad', wa(f)] : wa(f) <= 4 ? ['물러설 듯', 'w-good', 10 - wa(f)] : ['반반', 'w-mid', 5]);
  const runWord = f => (f >= .58 ? ['겁을 준다', 'w-bad'] : f <= .3 ? ['겁 안 준다', 'w-good'] : ['가끔 겁준다', 'w-mid']);
  const wordHTML = w => w[0] + (w[2] ? `<small>${w[2] === 5 ? '읽을 수 없다' : `見込み ${w[2]}割`}</small>` : '');
  let rowEl = {};
  function buildNotes(s) {
    const n = $('notes'), nm = T.names[s.pub.opp], pg = R.OPP[s.pub.opp].pages; n.innerHTML = ''; n.className = pg.includes('F') ? '' : 'roomy'; rowEl = {};
    n.append(el('h2', '', `${nm}의 읽기<small>당신 막의 속을 이렇게 읽고 있다</small>`));
    const mk = (id, lab, bar) => { const r = el('div', 'row', `<div class="lab">${lab}</div>`); r.append(bar); const w = el('div', 'word'); r.append(w); n.append(r); rowEl[id] = { r, w, bar }; };
    const bars = () => { const b = el('div', 'bars'); for (const [i, r] of [[0, 1], [1, 5], [2, 8]]) { const d = el('div'); d.append(mini(r)); d.append(el('span')); d.title = R.CLASS_NAMES[i]; b.append(d); } return b; };
    mk('R', '등불을 당기면', bars()); if (pg.includes('Q')) mk('Q', '조용할 때는<small>(그대로)</small>', bars());
    if (pg.includes('F')) mk('F', '몰리면', el('div', 'run', '<em>받는다</em><em>도망친다</em><i></i>'));
    if (!pg.includes('F')) n.append(el('div', 'note', '<b style="color:var(--c0)">작은 것</b> 1~3　<b style="color:var(--c1)">보통</b> 4~6　<b style="color:var(--c2)">큰 것</b> 7~9' + (pg.includes('Q') ? '' : `<br>${nm}는 이 읽기를 <b>자기 인형의 강함</b>과 견주어 정한다. 이길 것 같으면 받고, 질 것 같으면 내린다.`)));
    n.append(el('div', '', '')); setNotes(s);
  }
  function setNotes(s, flash) {
    const x = R.snapshot(s.pub);
    for (const p of ['R', 'Q']) if (rowEl[p] && x[p]) { const w = p === 'R' ? foldWord(x.fold) : pushWord(x.push); const tn = tenths(x[p]); x[p].forEach((v, i) => { const d = rowEl[p].bar.children[i]; d.style.flexGrow = Math.max(.001, v); d.className = v < .1 ? 'thin none' : v < .15 ? 'thin tiny' : v < .32 ? 'thin' : ''; const k = [[1, 2, 3], [5, 4, 6], [8, 9, 7]][i], r = k.find(q => !s.pub.seenP.includes(q)) || k[0]; if (d.dataset.r !== '' + r) { d.dataset.r = r; d.firstChild.replaceWith(mini(r)); } /* 帳面の絵も、幕の影と同じ「まだ見ていない人形」にそろえる */ d.lastChild.textContent = tn[i] + '할'; }); rowEl[p].w.innerHTML = wordHTML(w); rowEl[p].w.className = 'word ' + w[1]; }
    if (rowEl.F && x.F !== undefined) { const w = runWord(x.F); rowEl.F.bar.lastChild.style.left = 6 + x.F * 88 + '%'; rowEl.F.w.textContent = w[0]; rowEl.F.w.className = 'word ' + w[1]; }
    const old = $('notes').lastChild, d = nine('보인<br>인형', s.pub.seenP, '#3a2016'); old.replaceWith(d);
    if (flash) for (const p of flash) if (rowEl[p]) { rowEl[p].r.classList.add('hit'); setTimeout(() => rowEl[p] && rowEl[p].r.classList.remove('hit'), 1500); }
    $('foe').innerHTML = ''; $('foe').append(nine(`${T.names[s.pub.opp]}가<br>낸 인형`, s.pub.seenO, '#ffe9c4'));
  }
  function markRow(p) { for (const k in rowEl) { rowEl[k].r.classList.toggle('now', k === p); rowEl[k].r.classList.remove('off'); } }

  /* ================= 対戦 ================= */
  let lastLine = ''; const pickLine = a => { const b = a.length > 1 ? a.filter(x => x !== lastLine) : a; return (lastLine = b[Math.floor(Math.random() * b.length)]); };
  let bubbleNo = 0;
  function say(opp, key, o) { const L = T.lines[opp], a = L[key]; if (!a) return; const b = $('bubble'); b.className = opp === 'ookage' ? 'big' : ''; b.hidden = true; void b.offsetWidth; b.textContent = pickLine(a).replace('{n}', o && o.n ? R.NAMES[o.n] : ''); b.hidden = false; bubbleNo++; Snd.se('talk'); }
  const hush = () => { $('bubble').hidden = true; };
  const prompt = h => { $('prompt').innerHTML = h || ''; };
  function hint(id, text) { if (id && sv.hints[id]) { $('hint').innerHTML = ''; return; } if (id) { sv.hints[id] = 1; } $('hint').innerHTML = text ? `<span>${text}</span>` : ''; }
  function counts(v) { $('cntP').lastChild.textContent = v.lights; $('cntO').firstChild.textContent = v.total - v.lights; }
  function burst(x, y, n, col, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = (.3 + Math.random()) * (sp || 260); view.parts.push({ kind: 'paper', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 160, g: 420, r: a, vr: (Math.random() - .5) * 9, sp: 4 + Math.random() * 6, s: 4 + Math.random() * 7, col: col[i % col.length], age: 0, life: 1.3 + Math.random() }); } }

  async function moveLights(v, win, n) {
    if (!n) return; const rgb = win === 'p' ? '255,178,76' : S.PAL[v.opp].glow; const ps = [];
    for (let i = 0; i < n; i++) {
      const idx = win === 'p' ? v.lights + i : v.lights - 1 - i, [x, y] = S.lampPos(idx, v.total);
      ps.push(new Promise(res => view.parts.push({ kind: 'flame', x0: 640, y0: 330, x1: x, y1: y + 6, arc: 60 + (i % 3) * 24, rgb, age: 0, life: .62, wait: i * (n > 6 ? .075 : .13), done: () => { v.lights += win === 'p' ? 1 : -1; v.flip[idx] = 1; tween(v.flip, idx, 0, 700); Snd.se(win === 'p' ? 'plink' : 'plunk', i); counts(v); res(); } })));
    }
    await Promise.all(ps);
  }
  const side = () => ({ lv: 0, on: 0, shadow: 0, reveal: 0, rank: 0, grow: 0, push: 0, fall: 0, veil: 0, card: 0, veilText: '덮음' });
  function resetSide(o) { Object.assign(o, side()); }

  /* 影が何に見えるか。静かなときと寄せたときで、使う見立てが違う */
  function readFor(pub, raised, quiet) { const pg = R.OPP[pub.opp].pages; return raised ? { mix: R.share(pub, 'R'), page: 'R' } : quiet && pg.includes('Q') ? { mix: R.share(pub, 'Q'), page: 'Q' } : { mix: [.34, .33, .33], page: null }; }
  function caption(pub, raised, quiet) {
    const q = readFor(pub, raised, quiet), nm = T.names[pub.opp], m = Math.max(...q.mix), i = q.mix.indexOf(m);
    $('capP').innerHTML = !q.page ? (R.OPP[pub.opp].pages.includes('Q') ? `${nm}는, 당신이 나오는 법을 보고 있다` : `${nm}의 눈에는, 아직 아무것도 보이지 않는다`) : m - q.mix.slice().sort((a, b) => b - a)[1] < .12 ? `${nm}의 눈에는──<b>어느 쪽도</b> 가늠되지 않는다` : `${nm}의 눈에는──<b>${R.CLASS_NAMES[i]}</b>으로 보인다(${tenths(q.mix)[i]}할)`;
    view.mixTo = q.mix.slice(); view.vague = view.vague || 0; tween(view, 'vague', q.page ? 0 : 1, 260); markRow(q.page); if (rowEl.Q) rowEl.Q.r.classList.toggle('off', raised || pub.lv > 0 || pub.stayed.o); /* もう使われない読みは薄くする */
  }
  const LV = R.LEVELS;

  async function duel(s) {
    const p = s.pub, opp = p.opp, nm = T.names[opp]; scene = 'duel'; rush = false;
    const v = view = { opp, total: p.lights.p + p.lights.o, lights: p.lights.p, acts: p.acts, act: p.act, log: p.log, seenP: p.seenP, stake: 0, stakeA: 0, stakeP: 0, settled: true, mix: [.33, .33, .34], mixTo: [.33, .33, .34], myRank: 1, enter: 0, parts: [], moodP: 'calm', moodO: 'calm', tiltP: 0, tiltO: 0, shake: 0, flip: {}, thread: null, p: side(), o: side(), lookO: [-.4, .1] };
    show('duel'); Snd.bgm(opp); Snd.tension(0); $('duel').style.setProperty('--foe', S.PAL[opp].lamp); $('cntO').lastChild.textContent = nm; counts(v); buildNotes(s); prompt(''); hint(null, ''); $('acts').innerHTML = ''; $('hand').innerHTML = ''; hush(); $('banner').hidden = $('big').hidden = true; $('capP').classList.add('off'); $('capO').classList.add('off');
    tween(v, 'enter', 1, 800); await wait(500);
    const mood = (o, m) => { v[o === 'p' ? 'moodP' : 'moodO'] = m; };
    const setStake = lv => { v.stake = LV[lv] * p.base; v.settled = false; tween(v, 'stakeA', 1, 200); v.stakeP = 1; tween(v, 'stakeP', 0, 420); };

    for (;;) {
      if (s.phase === 'ready' || s.phase === 'next') { R.startAct(s); sv.match = s; save(); }
      const lastAct = p.act === p.acts; v.act = p.act; v.log = p.log; v.mine = s.truth.map(g => g.p); v.seenP = p.seenP; resetSide(v.p); resetSide(v.o); v.settled = true; v.stake = 0; tween(v, 'stakeA', 0, 200); mood('p', 'calm'); mood('o', 'calm'); tween(v, 'tiltO', 0, 300); Snd.tension(lastAct ? 1 : 0); markRow(null); rush = false;
      /* ---- 人形をえらぶ ---- */
      const leadTxt = p.lead === 'p' ? '당신부터 움직인다' : `${nm}부터 움직인다`;
      prompt(lastAct ? `<b>마지막 막</b>　걸린 등불 두 배　──　${leadTxt}` : `<b>${KAN[p.act]}막</b>　놓을 인형을 고른다　──　${leadTxt}`);
      if (lastAct) Snd.se('clap');
      if (opp === 'toro' && !sv.hints.pick) hint('pick', '숫자가 큰 인형이 이긴다. 무엇을 놓았는지는 토로에게 보이지 않는다. 인형은 한 구에 한 번만 쓸 수 있다.');
      else if (lastAct && !sv.hints.last) hint('last', '마지막 막. 남겨 둔 인형과, 키워 온 읽기를 쓸 때.');
      else if (opp === 'osumi' && !sv.hints.q) hint('q', '읽기에 「조용할 때는」이 더해졌다. 「그대로」로 기다리면, 오스미는 이 읽기로 등불을 당길지 정한다. 당겨진 등불은 다시 당겨 돌려줄 수 있다.');
      else if (opp === 'tetsu' && !sv.hints.f) hint('f', '읽기에 「몰리면」이 더해졌다. 테츠가 등불을 당겼을 때, 도망칠지 받을지 기억할 수 있다.');
      else if (opp === 'ookage' && !sv.hints.r) hint('r', '지금까지 세 사람에게 심은 읽기가, 소문이 되어 닿아 있다.');
      else if (p.act === 1 && p.m > 1) hint(null, `${nm}는 앞 승부의 읽기를 기억하고 있다. 인형은 서로 아홉 구 모두 돌아왔다.`);
      else hint(null, v.why || (v.moved ? `${nm}의 읽기가 바뀌었다. ${v.moved}` : ''));
      v.moved = v.why = '';
      const rank = await askCard(s); hush(); Snd.se('card'); R.pick(s, rank); v.myRank = rank; hint(null, '');
      drawHand(s, false); tween(v.p, 'card', 1, 320); tween(v.o, 'card', 1, 420); await wait(260); Snd.se('set');
      v.p.shadow = 0; caption(p, false); $('capP').classList.remove('off'); $('capO').classList.remove('off'); $('capO').innerHTML = `${nm}의 인형은 보이지 않는다`;
      tween(v.p, 'on', 1, 420); tween(v.o, 'on', 1, 420); tween(v.p, 'shadow', 1, 600); tween(v.o, 'shadow', 1, 600); setStake(0); await wait(560);
      /* ---- かけひき ---- */
      while (s.phase === 'player' || s.phase === 'opp') {
        if (s.phase === 'player') await playerTurn(s, v, setStake, mood); else await oppTurn(s, v, setStake, mood);
      }
      const r = s.result; Snd.tension(0); $('acts').innerHTML = ''; hint(null, '');
      /* ---- 決着 ---- */
      if (!r.folder) await showdown(s, v, mood); else await folded(s, v, mood);
      if (s.phase === 'choose') {
        prompt(`당신의 <b>${R.NAMES[rank]}</b>을, ${nm}에게──`);
        const end = lastAct || p.lights.o <= 0, won = p.lights.p >= p.lights.o;
        if (end) hint(null, won ? `승부는 났다. 여기서 무엇을 보여 줄지는, ${nm}가 그리는 <b>견해 그림</b>${opp === 'ookage' ? '' : '과 고개 위로의 소문'}에 남는다.` : `승부는 났다. 여기서 무엇을 보여 줄지는 <b>다음 승부</b>의 읽기에 남는다.`);
        else if (!sv.hints.choose) hint('choose', `보여 주면, ${nm}는 「등불을 당겼을 때의 정체」를 기억한다. 덮으면, 모른 채로 남는다.`);
        const id = await ask([{ id: 'show', label: '보여 준다', sub: `${R.NAMES[rank]}이었다고 알려 준다`, cls: 'show', tall: 1 }, { id: 'hide', label: '덮는다', sub: '정체는 알려 주지 않는다', cls: 'cool', tall: 1 }]);
        hint(null, ''); hush(); R.choose(s, id === 'show'); sv.stats[id === 'show' ? 'shown' : 'hidden']++;
        if (id === 'show') { v.p.rank = rank; Snd.se('show'); tween(v.p, 'reveal', 1, 420, E.back); $('capP').classList.add('off'); mood('o', R.cls(rank) === 0 ? 'wide' : 'calm'); tween(v, 'tiltO', -.09, 200); await wait(620); }
        else { Snd.se('hide'); $('capP').classList.add('off'); tween(v.p, 'veil', 1, 420); mood('o', 'doubt'); tween(v, 'tiltO', .07, 200); await wait(520); }
      }
      /* ---- 相手が見立てを書きかえる ---- */
      R.learn(s); v.log = p.log; v.mine = s.truth.map(g => g.p); await learned(s, v, mood);
      if (s.phase === 'over') break;
    }
    return s;
  }

  function drawHand(s, on, res) {
    const h = $('hand'); const had = [...h.children].map(c => +c.dataset.r); h.innerHTML = ''; h.className = on ? 'on' : ''; keys = {};
    s.pp.hand.forEach((r, i) => { const b = el('button', 'card' + (had.length && !had.includes(r) || !had.length ? ' new' : '')); b.dataset.r = r; b.style.animationDelay = had.length ? '0s' : i * .07 + 's'; b.setAttribute('aria-label', `${R.NAMES[r]} 강함 ${r}`); b.append(cardFace(r)); b.tabIndex = on ? 0 : -1; if (on) { b.addEventListener('pointerenter', () => Snd.se('hover')); b.addEventListener('click', () => res(r)); keys[i + 1] = () => res(r); } h.append(b); });
  }
  function askCard(s) { asking = true; rush = false; $('acts').innerHTML = ''; return new Promise(res => drawHand(s, true, r => { if (!asking) return; asking = false; keys = {}; res(r); })); }

  async function playerTurn(s, v, setStake, mood) {
    const p = s.pub, a = p.base, nm = T.names[p.opp], l = R.legal(s), facing = l.includes('fold'), cur = v.p.lv;
    const cost = LV[p.lv] * a, mine = LV[p.put.p] * a, up = LV[Math.min(2, p.lv + 1)] * a, B = [];
    if (l.includes('raise')) B.push({ id: 'raise', label: facing ? '한 번 더 당긴다' : '등불을 당긴다', sub: `내리면 +${cost}. 받으면 ${up}등불 승부`, cls: 'hot' });
    if (facing) { B.push({ id: 'call', label: '받아 선다', sub: `${cost}등불 승부. 이기면 +${cost}, 지면 -${cost}` }); B.push({ id: 'fold', label: '내린다', sub: `${mine}등불을 주고 이 막을 끝낸다`, cls: 'cool' }); }
    else B.push({ id: 'stay', label: '그대로', sub: p.stayed.o ? `${a}등불 승부. 인형을 서로 보여 준다` : `등불을 움직이지 않고, ${nm}의 나오는 법을 본다` });
    prompt(facing ? `${nm}가 등불을 당겼다. 걸린 등불은 <b>${cost}</b>` : `당신 차례　<b>${R.NAMES[s.pp.card]}(${s.pp.card})</b>를 놓았다`);
    if (facing) { if (!sv.hints.face) hint('face', `받으면 ${cost}등불 승부. 내리면 ${mine}등불만 준다.`); } else if (!sv.hints.bet) hint('bet', `왼쪽 마음종이에 ${nm}의 생각이 비친다. 「등불을 당긴다」에 닿으면 어떻게 보이는지 알 수 있다.`);
    const id = await ask(B, h => { const up2 = h === 'raise'; tween(v.p, 'lv', up2 ? p.lv + 1 : h === 'call' ? p.lv : h === 'fold' ? Math.max(0, cur - .4) : cur, 260); tween(v.p, 'on', h === 'fold' ? .35 : 1, 260); caption(p, up2 || p.raised.p, p.stayed.p || (h === 'stay' && !p.stayed.o)); });
    hint(null, ''); hush(); tween(v.p, 'on', 1, 200); R.playerAct(s, id);
    if (id === 'raise') { caption(p, true); Snd.se(p.lv === 2 ? 'lamp2' : 'lamp'); tween(v.p, 'lv', p.lv, 420, E.back); setStake(p.lv); mood('p', 'calm'); tween(v, 'tiltP', -.06, 200).then(() => tween(v, 'tiltP', 0, 500)); Snd.tension(p.lv); await wait(460); }
    else if (id === 'stay') { caption(p, p.raised.p, !s.result); tween(v.p, 'lv', cur, 200); Snd.se('stay'); await wait(220); }
    else if (id === 'call') { tween(v.p, 'lv', p.lv, 300); Snd.se('lamp'); await wait(320); }
  }

  async function oppTurn(s, v, setStake, mood) {
    const p = s.pub, opp = p.opp, nm = T.names[opp], facing = p.put.o < p.lv; prompt(`${nm}가 생각하고 있다……`);
    v.lookO = [-.9, .2]; let read = '';
    if (facing) { const m = R.share(p, 'R'), k = read = m[2] >= .5 ? 'big' : m[0] >= .46 ? 'small' : 'mixed'; mood('o', k === 'small' ? 'doubt' : k === 'big' ? 'wide' : 'calm'); tween(v, 'tiltO', k === 'mixed' ? .09 : -.05, 260); say(opp, k); await wait(1250); }
    else { mood('o', 'calm'); await wait(620); }
    const quiet = p.stayed.p, act = R.oppAct(s); v.lookO = [-.4, .1];
    if (act === 'raise') {
      const L = T.lines[opp]; say(opp, facing ? 'reraise' : R.foldRead(p) >= .58 && L.raiseF ? 'raiseF' : quiet && L.raiseQ && R.share(p, 'Q')[0] >= .5 ? 'raiseQ' : 'raise');
      Snd.se('foe'); mood('o', 'sharp'); tween(v.o, 'lv', p.lv, 420, E.back); setStake(p.lv); v.shake = 3; tween(v, 'shake', 0, 380); mood('p', 'wide'); Snd.tension(p.lv); await wait(620);
    } else if (act === 'stay') { say(opp, 'stay'); Snd.se('stay'); await wait(480); }
    else if (act === 'call') { say(opp, read === 'big' ? 'callStrong' : 'call'); mood('o', 'sharp'); tween(v.o, 'lv', p.lv, 320); Snd.se('lamp'); await wait(760); }
    else { say(opp, read === 'small' ? 'foldWeak' : 'fold'); mood('o', 'down'); Snd.se('fold'); tween(v, 'tiltO', .1, 300); await wait(480); }
  }

  function bigText(n, sub) { const b = $('big'); b.hidden = true; void b.offsetWidth; b.className = n < 0 ? 'minus' : ''; b.innerHTML = (n > 0 ? '＋' + n : n < 0 ? '－' + -n : '무승부') + (sub ? `<small>${sub}</small>` : ''); b.hidden = false; }
  async function showdown(s, v, mood) {
    const r = s.result, p = s.pub, a = s.pp.card, b = s.op.card; prompt('막을 올린다'); Snd.se('clap'); await wait(620); hush();
    v.p.rank = a; v.o.rank = b; $('capP').classList.add('off'); $('capO').classList.add('off'); Snd.se('reveal'); tween(v.p, 'reveal', 1, 300, E.back); await wait(260); Snd.se('reveal'); tween(v.o, 'reveal', 1, 320, E.back); v.shake = 4; tween(v, 'shake', 0, 300); await wait(520);
    if (!r.win) { mood('o', 'wide'); prompt(`${R.NAMES[a]}와 ${R.NAMES[b]}. <b>무승부</b>`); v.settled = true; tween(v, 'stakeA', 0, 160); bigText(0, '등불은 움직이지 않는다'); await wait(1000); $('big').hidden = true; return; }
    const me = r.win === 'p', W = v[me ? 'p' : 'o'], Z = v[me ? 'o' : 'p']; prompt(`<b>${R.NAMES[a]}</b> ${a}　대　${b} <b>${R.NAMES[b]}</b>`);
    tween(W, 'grow', 1, 360, E.back); tween(W, 'push', 1, 360); tween(Z, 'fall', 1, 620); v.shake = me ? 2 + r.moved : 4; tween(v, 'shake', 0, 480);
    if (me && r.moved >= 3) { Snd.se(r.moved >= 6 ? 'big' : 'bite'); burst(890, 270, 14 + r.moved * 5, ['#ffd58a', S.PAL[v.opp].lamp, '#fff3d2'], 300 + r.moved * 20); }
    if (!me) Snd.se('lose'); mood('p', me ? 'smile' : 'down'); mood('o', me ? (r.moved >= 3 ? 'wide' : 'down') : 'smile');
    v.settled = true; tween(v, 'stakeA', 0, 140); await wait(140); bigText(me ? r.moved : -r.moved, me && r.moved >= 6 ? '크게 이김' : ''); await wait(140); await moveLights(v, r.win, r.moved); await wait(me && r.moved >= 3 ? 620 : 380); $('big').hidden = true;
  }
  async function folded(s, v, mood) {
    const r = s.result, me = r.win === 'p', nm = T.names[v.opp], Z = v[me ? 'o' : 'p'];
    prompt(me ? `${nm}가 내렸다. <b>+${r.moved}등불</b>` : `당신이 내렸다. -${r.moved}등불`); if (!me) Snd.se('fold');
    Z.veilText = '내림'; tween(Z, 'veil', 1, 420); tween(Z, 'on', .3, 400); $(me ? 'capO' : 'capP').classList.add('off'); mood('p', me ? 'smile' : 'down'); if (!me) mood('o', 'smile');
    v.settled = true; tween(v, 'stakeA', 0, 140); await wait(140); bigText(me ? r.moved : -r.moved, me ? '그림자의 승리' : ''); await wait(80); await moveLights(v, r.win, r.moved); await wait(200); $('big').hidden = true;
    if (!me) { $('capO').classList.add('off'); if (r.oShow) { v.o.rank = s.op.card; Snd.se('show'); tween(v.o, 'reveal', 1, 400, E.back); if (v.opp === 'tetsu') say(v.opp, 'bluffShown'); else say(v.opp, 'pFold'); await wait(900); } else { v.o.veilText = '보이지 않음'; tween(v.o, 'veil', 1, 400); } }
  }

  /* 読みと逆に見える行動の理由。見えた人形か、場から言えることだけで説明する */
  function whyLine(s) {
    const p = s.pub, r = s.result, nm = T.names[p.opp], d = s.dec.filter(x => x.facing).pop(), oc = p.seenO.includes(s.op.card) ? s.op.card : 0;
    if (d) {
      const m = R.share(d.pub, 'R'), big = m[2] >= .5, small = m[0] >= .46;
      if (big && d.act !== 'fold' && oc) return `${nm}는 「큰 것이다」라고 보았다.` + (oc >= 6 ? `그래도 패가 <b>${R.NAMES[oc]}(${oc})</b>여서, 받았다.` : `그래도 <b>${R.NAMES[oc]}(${oc})</b>로 강하게 받아 왔다.`);
      if (small && d.act === 'fold') return `${nm}는 「작은 것이다」라고 보았다. 그래도 내렸다. 자기 인형도 약했던 모양이다.`;
      if (small && d.act !== 'fold' && oc && r.win === 'p' && R.cls(s.pp.card) === 2) return `${nm}는 「작은 것이다」라고 보고, <b>${R.NAMES[oc]}(${oc})</b>로 올라왔다.`;
    }
    /* 静かに待ったのに、見込みと逆に動いたとき */
    const q = s.dec.find(x => !x.facing && x.pub.stayed.p);
    if (q && oc && R.OPP[p.opp].pages.includes('Q')) {
      const f = wa(R.predictPush(q.pub, true));
      if (f >= 6 && q.act === 'stay') return `${nm}는 당기고 싶어 했다. 하지만 패가 <b>${R.NAMES[oc]}(${oc})</b>여서 그만두었다.`;
      if (f <= 4 && q.act === 'raise') return `${nm}는 물러설 듯했다. 하지만 패가 <b>${R.NAMES[oc]}(${oc})</b>여서 당겨 왔다.`;
    }
    return '';
  }
  const whenWord = e => (e.kind === 'rumor' ? '' : e.m !== view.matchNo ? '앞 승부에서' : KAN[e.act] + '막에서');
  function creditText(c, opp) {
    const e = c.e, nm = T.names[opp], n = e.rank ? `〈${R.NAMES[e.rank]}〉` : '';
    const head = e.kind === 'rumor' ? `${T.names[e.from]}가 퍼뜨린 소문이, 효과를 냈다` : e.kind === 'seen' ? (e.how === 'show' ? `${whenWord(e)} 보여 준 ${n}이, 효과를 냈다` : `${whenWord(e)} 보인 ${n}이, 효과를 냈다`) : e.kind === 'hidden' ? `${whenWord(e)} 덮어 둔 것이, 효과를 냈다` : e.kind === 'fold' ? `${whenWord(e)} 도망쳐 보인 것이, 효과를 냈다` : `${whenWord(e)} 도망치지 않은 것이, 효과를 냈다`;
    const would = { fold: '내렸을', call: '받았을', raise: '등불을 당겼을', stay: '움직이지 않았을' }[c.would]; return [head, `그것이 없었다면, ${nm}는 이 막에서 ${would} 것이다`];
  }
  async function learned(s, v, mood) {
    const p = s.pub, r = s.result, opp = p.opp, L = T.lines[opp], c = R.cls(s.pp.card), n = { n: s.pp.card };
    if (r.credit) {
      sv.stats.credit++; const [h, sub] = creditText(r.credit, opp), b = $('banner'); hush(); Snd.se('bite'); v.thread = { act: r.credit.e.kind !== 'rumor' && r.credit.e.m === p.m ? r.credit.e.act : 0, a: 0 }; b.innerHTML = `<b>${h}</b><span>${sub}</span>`; b.hidden = false; tween(v.thread, 'a', 1, 420); mood('p', 'smile'); await wait(2300); b.hidden = true; tween(v.thread, 'a', 0, 260);
    }
    if (r.folder === 'o' && s.pp.card < s.op.card) sv.stats.fooled++;
    /* 相手のひとこと */
    const seen = p.seenP.includes(s.pp.card), gone = seen && c === 2 && [7, 8, 9].every(x => p.seenP.includes(x)) && p.act < p.acts;
    if (r.folder === 'o') say(opp, gone ? 'bigGone' : r.pShow ? ['sawSmall', 'sawMid', 'sawBig'][c] : s.hidStreak >= 3 ? 'hidTired' : 'hid', n);
    else if (r.folder === 'p') { if (!r.oShow) say(opp, L.ran ? 'ran' : 'pFold'); }
    else if (r.win === 'p' && r.moved >= 3) { say(opp, 'bigLose'); mood('o', 'wide'); }
    else if (gone) say(opp, 'bigGone'); else if (p.raised.p && seen) say(opp, ['sawSmall', 'sawMid', 'sawBig'][c], n);
    else if (R.OPP[opp].pages.includes('Q') && seen) say(opp, ['qSmall', 'qMid', 'qBig'][c], n);
    else say(opp, !r.win ? 'even' : r.win === 'p' ? 'myLose' : 'myWin');
    /* 見立ての変化 */
    v.why = whyLine(s); if (v.why) hint(null, v.why);
    const pages = [...new Set(r.added.map(e => e.page))]; setNotes(s, pages); if (pages.length) Snd.se('note');
    const ch = []; const w = (f, a, b, t) => { const x = f(a)[0], y = f(b)[0]; if (x !== y) ch.push(`${t}「${x}」→<b>「${y}」</b>`); };
    if (pages.includes('R') || pages.includes('F')) w(foldWord, r.before.fold, r.after.fold, '당기면'); if (pages.includes('Q')) w(pushWord, r.before.push, r.after.push, '조용하면'); if (pages.includes('F')) w(runWord, r.before.F, r.after.F, '몰리면');
    if (!ch.length && !pages.includes('R')) { w(foldWord, r.before.fold, r.after.fold, '당기면'); if (ch.length) ch[0] += `(${T.names[opp]}의 남은 인형이 바뀌었다)`; }
    v.moved = ch.slice(0, 2).join('　'); if (ch.length) { prompt(v.moved); if (!sv.hints.moved && !v.why) hint('moved', '왼쪽 아래 읽기가 움직였다. 상대는 이 읽기를 바탕으로 받을지 내릴지 정한다.'); }
    sv.match = s; save(); await wait(v.why ? 2000 : ch.length ? 1700 : 1150); rush = false;
  }

  /* ================= 勝負の前後 ================= */
  function faceOf(s) { /* この勝負で相手に見られた打ち方が、どんな姿に映ったか */
    const g = s.pub.log, c = x => R.cls(x.p), up = g.filter(x => x.raisedP && x.p), calm = g.filter(x => !x.raisedP && x.p), n = (a, k) => a.filter(x => c(x) === k).length;
    const hid = g.filter(x => x.folder === 'o' && !x.p).length, push = g.filter(x => x.raisedO).length, ran = g.filter(x => x.folder === 'p').length, lie = n(up, 0), real = n(up, 2), nap = n(calm, 2);
    if (hid >= 3) return 9; if (ran >= 2 && ran * 3 >= push * 2) return 3; if (lie >= 2 || (lie && lie >= real)) return 4; if (nap >= 2 || (nap && nap > lie + real)) return 7; if (push >= 3 && !ran) return 5; if (real >= 2 && !lie) return 8; return 6;
  }
  const portrait = (f, o) => S.portrait(f, o, T.faces[f][0], T.names[o === 'ookage' && sv.cleared ? 'himushi' : o]);
  function truthTable(s, nm) {
    const t = el('table', 'truth'), rows = [el('tr', '', '<th></th>' + s.truth.map(g => `<th>${g.act === s.pub.acts ? '마지막' : KAN[g.act] + '막'}</th>`).join(''))];
    for (const [k, lab] of [['p', '코요리'], ['o', nm]]) { const tr = el('tr', '', `<th>${lab}</th>`); for (const g of s.truth) { const td = el('td'); td.append(mini(g[k], '#3a2016')); td.append(document.createTextNode(g[k])); td.title = R.NAMES[g[k]]; tr.append(td); } rows.push(tr); }
    const tr = el('tr', '', '<th>등불</th>' + s.truth.map(g => `<td style="color:${g.win === 'p' ? '#1e6f60' : g.win ? '#6a5a86' : '#8a6a4a'}">${g.win ? (g.win === 'p' ? '＋' : '－') + g.moved : '무승부'}</td>`).join('')); rows.push(tr); rows.forEach(r => t.append(r));
    return t;
  }
  let overClose = null;
  function over(node, close) { const o = $('over'); o.innerHTML = ''; o.append(node); o.hidden = false; overClose = close || null; const b = o.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }
  const closeOver = () => { $('over').hidden = true; overClose = null; };
  const btns = (list, res) => { const d = el('div', 'btns'); for (const [id, lab, sub] of list) { const b = el('button', 'btn' + (sub ? ' sub' : ''), lab); b.dataset.id = id; b.onclick = () => { Snd.se('page'); res(id); }; d.append(b); } return d; };

  async function resultSheet(s) {
    const opp = s.pub.opp, nm = T.names[opp], won = s.won, sh = el('div', 'sheet'), box = el('div', 'res'); const L = s.pub.lights;
    const tricks = s.truth.filter(g => g.folder === 'o' && g.p < g.o).length, cr = s.truth.filter(g => g.credit).length;
    const face = won ? faceOf(s) : 0, txt = el('div', 'txt');
    if (won) { const pic = el('div', 'pic turn'); pic.append(portrait(face, opp)); box.append(pic); }
    txt.append(el('h2', '', won ? `<small style="display:block;font-size:17px;color:#9a2f1c">승리　${L.p} 대 ${L.o}${L.p === L.o ? '　──　같은 수면 도전한 쪽이 이긴다' : ''}</small>${T.faces[face][0]}` : `${nm}의 승리`)); const early = s.pub.act < s.pub.acts ? `${KAN[s.pub.act]}막에서, ${won ? nm : '당신'}의 등불이 다했다.` : '';
    txt.append(el('p', '', won ? `${early ? early + '<br>' : ''}${nm}가 그린, 당신의 견해 그림.<br>${T.faces[face][1]}` : `${early || `등불은 ${L.p} 대 ${L.o}.`}${T.lose[opp]}<br><b>다음 승부에서도, ${nm}는 지금의 읽기를 기억한다.</b>${sv.lost[opp] <= 4 ? '<br>마을 사람이 등불 하나를 빌려주었다.' : ''}`));
    txt.append(el('p', '', `<b style="font-size:14.5px;color:#9a2f1c">정체 공개</b>　<span style="font-size:14px">${tricks ? `약한 인형으로 내린 막 ${tricks}` : ''}${tricks && cr ? '　／　' : ''}${cr ? `심은 읽기가 통한 막 ${cr}` : ''}${!tricks && !cr ? '덮어 둔 인형도 모두 보여 드립니다' : ''}</span>`)); txt.append(truthTable(s, nm)); box.append(txt); sh.append(box);
    return new Promise(res => { sh.append(btns(won ? [['ok', '견해 그림을 받는다']] : [['again', '한 판 더'], ['town', '마을로 돌아간다', 1]], id => { closeOver(); res(id); })); over(sh); Snd.se(won ? 'win' : 'lose'); });
  }

  /* せりふ */
  let talkNext = null;
  function talk(list, canSkip) {
    $('duel').classList.add('talking');
    return new Promise(async res => {
      let stop = false; const sk = $('skip'); sk.hidden = !canSkip; sk.onclick = () => { stop = true; if (talkNext) talkNext(); };
      for (const l of list) { if (stop) break; $('talk').hidden = false; $('talk').firstChild.textContent = l.w && l.w !== 'n' ? T.names[l.w] : ''; $('talk').children[1].textContent = l.t; if (l.w && l.w !== 'n') Snd.se('talk'); if (l.on) l.on(); if (view) { if (scene === 'duel') view.moodO = l.m || 'calm'; if (scene === 'end' && l.w !== 'n' && l.w !== 'koyori') view.mood = l.m === 'closed' ? 'down' : l.m || 'calm'; } const born = performance.now(); await new Promise(r => { talkNext = () => { if (performance.now() - born < 160 && !stop) return; talkNext = null; r(); }; }); Snd.se('page'); }
      $('talk').hidden = true; sk.hidden = true; talkNext = null; $('duel').classList.remove('talking'); res();
    });
  }
  $('talk').addEventListener('click', () => talkNext && talkNext());

  function townView() { const lit = [0, 1, 2, 3].map(i => (sv.prog > i ? 1 : 0)), at = S.STOPS[Math.min(3, sv.prog)]; return { lit, shadow: sv.prog > 3 ? 0 : 1, dawn: sv.cleared ? 1 : 0, koyori: [at[0] - 30, at[1] + 44], parts: [], eye: 'calm' }; }
  async function matchFlow(opp, resume) {
    const i = R.ORDER.indexOf(opp); let s = resume || null;
    for (;;) {
      if (!s) {
        const no = (sv.met[opp] || 0) + 1, list = R.ORDER.slice(0, 3).filter(o => sv.snaps[o]).map(o => ({ opp: o, snap: sv.snaps[o] })); let base = sv.carry[opp];
        if (!base) base = opp === 'ookage' ? R.rumorsFrom(list) : { evid: [], evNo: 0 };
        const seed = query.has('seed') ? +query.get('seed') + no * 101 + i * 7 : (Math.random() * 2 ** 31) | 0;
        if (no === 1) { /* はじめての顔合わせ */ scene = 'duel'; view = { opp, total: 24, lights: 12, acts: R.OPP[opp].acts, act: 0, log: [], seenP: [], stake: 0, stakeA: 0, stakeP: 0, settled: true, mix: [0, 0, 1], mixTo: [0, 0, 1], myRank: 1, enter: 0, parts: [], moodP: 'calm', moodO: 'calm', tiltP: 0, tiltO: 0, flip: {}, p: side(), o: side(), lookO: [-.4, .1] }; view.total = 12 + (R.OPP[opp].lights || 12); show('none'); Snd.bgm(opp); tween(view, 'enter', 1, 900); await wait(700); await talk(T.intro[opp], true); }
        sv.met[opp] = no; s = R.newMatch(opp, seed, { evid: base.evid.slice(-10), evNo: base.evNo, m: no, lent: Math.min(4, (sv.lost || {})[opp] || 0) });
      }
      const m = s.pub.m; const pr = duel(s); view.matchNo = m; await pr; sv.stats.matches++;
      sv.match = null; sv.lost = sv.lost || {}; sv.lost[opp] = s.won ? 0 : (sv.lost[opp] || 0) + 1; sv.carry[opp] = { evid: s.pub.evid, evNo: s.evNo };
      if (s.won) { const f = faceOf(s); sv.snaps[opp] = R.snapshot(s.pub); if (opp !== 'ookage') sv.pics[opp] = f; if ((opp !== 'ookage' || sv.cleared) && !sv.faces.includes(f)) sv.faces.push(f); }
      save(); hush();
      if (s.won && T.win[opp]) {
        /* 幕に、相手の目に最後に映っていた姿をもどしてから話しだす */
        if (opp !== 'ookage') { resetSide(view.p); resetSide(view.o); view.face = faceOf(s); view.mix = view.mixTo = [0, 1, 2].map(k => (R.cls(view.face) === k ? 1 : 0)); view.myRank = s.pp.card; $('capP').innerHTML = `${T.names[opp]}의 눈에 비친, <b>당신</b>`; view.p.lv = 1; tween(view.p, 'on', 1, 500); tween(view.p, 'shadow', 1, 700); $('capP').classList.remove('off'); }
        await talk(T.win[opp]);
      }
      if (s.won && opp === 'ookage' && !sv.cleared) return 'end';
      const id = await resultSheet(s);
      if (s.won) { if (T.after[opp] && sv.prog === i) { view.moodO = 'smile'; await talk(T.after[opp]); } if (sv.prog === i) { sv.prog = i + 1; sv.newLit = i; save(); } return 'town'; }
      if (id === 'town') return 'town'; s = null;
    }
  }

  function townSign(i) {
    const opp = R.ORDER[i], d = el('div', 'sign'), again = (sv.met[opp] || 0) > 0;
    d.innerHTML = `<h3>${T.places[i]}</h3><h2><small>${T.titles[opp]}</small>${T.names[opp]}</h2><ul>${T.traits[opp].map(x => `<li>${x}</li>`).join('')}<li>${R.OPP[opp].acts}막 승부. 등불은 12 대 ${R.OPP[opp].lights || 12}에서 시작. 끝났을 때 많은 쪽이 이긴다(같은 수면 도전한 당신이 이긴다)</li></ul>`; return [d, again];
  }
  async function town() {
    scene = 'town'; view = townView(); show('townUI'); const ui = $('townUI'); ui.innerHTML = ''; Snd.bgm(sv.cleared ? 'dawn' : 'town'); Snd.tension(0);
    if (sv.newLit !== undefined && sv.newLit !== null) {
      const i = sv.newLit; sv.newLit = null; save(); view.lit[i] = 0; const from = S.STOPS[i], to = S.STOPS[Math.min(3, i + 1)]; view.koyori = [from[0] - 30, from[1] + 44]; await wait(500); Snd.se('town'); tween(view.lit, i, 1, 2200, E.io);
      for (let k = 0; k < 26; k++) view.parts.push({ kind: 'mote', x: from[0] - 180 + Math.random() * 380, y: from[1] + 50 - Math.random() * 90, vx: 0, vy: -20 - Math.random() * 30, r: 0, s: 14 + Math.random() * 20, rgb: '255,190,100', age: 0, life: 1.6 + Math.random() * 1.6, wait: Math.random() * 1.4 });
      await wait(1900); if (i < 3) { tween(view.koyori, 0, to[0] - 30, 1700, E.io); await tween(view.koyori, 1, to[1] + 44, 1700, E.io); }
    }
    const pick = await new Promise(res => {
      const draw = i => { ui.innerHTML = ''; const [d, again] = townSign(i); d.append(btns([['go', again ? '한 판 더' : '그림자 겨루기에 도전'], ...(Object.keys(sv.pics).length ? [['gal', '견해 그림첩', 1]] : []), ['title', '표제로', 1]], id => { if (id === 'gal') gallery(); else res(id === 'go' ? R.ORDER[i] : id); })); ui.append(d); if (sv.cleared) R.ORDER.forEach((o, k) => { const b = el('button', 'stop' + (k === i ? ' sel' : ''), T.names[o === 'ookage' ? 'himushi' : o]); b.style.left = [330, 640, 905, 1130][k] + 'px'; b.style.top = [664, 540, 412, 280][k] + 'px'; b.onclick = () => { Snd.se('page'); draw(k); }; ui.append(b); }); };
      draw(Math.min(3, sv.prog));
    });
    ui.innerHTML = ''; return pick;
  }
  function gallery() {
    const sh = el('div', 'sheet'), g = el('div', 'gal'); sh.append(el('h2', '', '견해 그림첩')); for (const o of R.ORDER) { const d = el('div'), f = sv.pics[o]; if (f) d.append(portrait(f, o)); else { d.append(el('div', 'blank', '？')); d.append(el('span', '', `<small>${T.places[R.ORDER.indexOf(o)].split('　')[0]}</small>`)); } g.append(d); } sh.append(g);
    const m = el('div', 'mini8'); for (const f of [8, 4, 7, 5, 3, 9, 6]) { const has = sv.faces.includes(f), s = el('span'); s.append(mini(f, has ? '#3a2016' : '#cbb07a')); s.append(document.createTextNode(has ? T.faces[f][0] : '？')); m.append(s); } sh.append(m); sh.append(el('p', '', '<span style="display:block;text-align:center;font-size:14px">어떤 두는 법을 보였는지에 따라, 그려지는 모습이 달라진다.</span>')); sh.append(btns([['x', '닫기']], closeOver)); over(sh, closeOver);
  }

  /* ================= 結末 ================= */
  async function ending() {
    const v = { far: 0, moth: 0, show: 0, mood: 'wide', parts: [], moodP: 'calm' }, ui = $('endUI'); scene = 'end'; view = v; show('endUI'); ui.innerHTML = ''; Snd.bgm('ookage'); await wait(700);
    const push = lab => new Promise(res => { const d = el('div'); d.id = 'endAct'; const b = el('button', 'btn', lab); b.onclick = () => { d.remove(); res(); }; d.append(b); ui.append(d); b.focus({ preventScroll: true }); });
    await talk(T.ending.a); await push('등불을, 멀리한다'); Snd.se('hide'); Snd.bgm('title'); tween(v, 'far', 1, 3600, E.io); await wait(1500); tween(v, 'moth', 1, 1400); await wait(2300);
    await talk(T.ending.b); await push('이쪽도, 보여 준다'); Snd.se('show'); tween(v, 'show', 1, 700); await wait(700); await talk(T.ending.c);
    sv.prog = 4; sv.cleared = true; sv.pics.ookage = 1; if (!sv.faces.includes(1)) sv.faces.push(1); save();
    scene = 'town'; view = townView(); view.lit[3] = 0; view.dawn = 0; view.koyori = [1136, 306]; ui.innerHTML = ''; Snd.bgm('dawn'); await wait(500); Snd.se('town'); tween(view.lit, 3, 1, 2000); tween(view, 'dawn', 1, 5200, E.io); await wait(1500);
    await talk([{ t: T.ending.d[0] }]); const pics = el('div'); pics.id = 'endPics'; ui.append(pics); const add = o => { const d = el('div'); d.append(portrait(sv.pics[o] || 6, o)); pics.append(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); Snd.se('note'); };
    for (const o of ['toro', 'osumi', 'tetsu']) { add(o); await wait(520); } await talk([{ t: T.ending.d[1] }]); await talk([{ t: T.ending.d[2] }]); add('ookage'); await wait(1300);
    const h = el('div', '', '쥐, 쥐로 보이다'); h.id = 'endT'; ui.append(h); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in'))); Snd.se('win'); await wait(2400);
    const st = sv.stats, e = el('div', '', `그림자 겨루기 ${st.matches}판　　인형을 보여 준 ${st.shown}회　덮은 ${st.hidden}회<br>약한 인형으로 내린 막 ${st.fooled}　　심은 읽기가 통한 막 ${st.credit}<br>끝`); e.id = 'endS'; ui.append(e); await new Promise(res => { const b = btns([['t', '고개 마을로']], res); e.append(b); requestAnimationFrame(() => e.classList.add('in')); });
  }

  /* ================= 題字・設定 ================= */
  async function title() {
    scene = 'title'; view = { near: .1, nearTo: .72, tiger: 0, free: true, parts: [] }; show('titleUI'); Snd.bgm('title'); const box = $('titleBtns'), has = sv.prog > 0 || sv.match || Object.keys(sv.met).length; box.innerHTML = '';
    const id = await new Promise(res => box.append(...btns(has ? [['cont', '이어서 하기'], ['new', '처음부터', 1]] : [['new', '고개를 오른다']], async x => { if (x === 'new' && has && !(await confirmBox('처음부터 하면, 지금까지의 등불과 견해 그림이 사라집니다.', '처음부터 한다'))) return; res(x); }).children));
    if (id === 'new') { const o = sv.opt; sv = fresh(); sv.opt = o; save(); await prologue(); }
  }
  async function prologue() {
    show('none'); const set = k => { if (k === 'town') { scene = 'town'; view = townView(); view.koyori = [110, 690]; } else { if (scene !== 'title') { scene = 'title'; view = { near: .85, nearTo: .85, tiger: 0, free: false, parts: [] }; } tween(view, 'tiger', k === 'tiger' ? 1 : 0, 900); } };
    await talk(T.prologue.map(l => ({ t: l.t, on: () => set(l.v) })), true);
  }
  function confirmBox(t, yes) { return new Promise(res => { const s = el('div', 'sheet', `<p style="text-align:center">${t}</p>`), f = x => { closeOver(); res(x === 'y'); }; s.append(btns([['n', '그만두기', 1], ['y', yes]], f)); over(s, () => f('n')); }); }
  $('bHow').onclick = () => { const s = el('div', 'sheet'); s.innerHTML = `<h2>놀이 방법</h2><div class="how"><div><h4>그림자 겨루기</h4><p>서로 아홉 구의 인형(1~9)을 한 벌씩 가진다. 막 뒤에 한 구씩 놓고, 숫자가 큰 쪽이 이긴다. 쓴 인형은 그 승부에서는 다시 쓸 수 없다.</p></div><div><h4>걸린 등불</h4><p>어느 막이든 1등불부터. 등불을 당길 때마다 1→3→6으로 오른다. 마지막 「마지막 막」은 두 배. 어느 한쪽 등불이 다하면 거기서 결판. 같은 수로 끝나면 도전한 당신이 이긴다. 내렸을 때는 자기가 받고 있던 만큼만 준다. 위 막패의 붉은 점은 내가, 푸른 점은 상대가 등불을 당긴 표시.</p></div><div><h4>마음종이와 읽기</h4><p>왼쪽 막과 왼쪽 아래 읽기장은, 상대가 당신을 어떻게 읽고 있는지다. 상대는 이 읽기를 자기 인형의 강함과 견주어 내릴지 받을지 정한다. 「예상」은 상대 인형이 보이지 않는 만큼의 어림값.</p></div><div><h4>보여 주기·덮기</h4><p>상대가 내리면, 놓은 인형을 보여 줄지 덮을지 고를 수 있다. 보여 준 모습은 기억되어 다음 판단에 쓰인다. 덮었을 때 받아들이는 방식은 상대 나름이다.</p></div><div><h4>이기고 지기</h4><p>모든 막이 끝났을 때 등불이 많은 쪽이 이긴다. 같은 수면 오르는 자의 승리. 져도 상대의 읽기는 남는다.</p></div><div><h4>조작</h4><p>마우스로 고른다. 숫자 키로도 고를 수 있다. 기다리는 시간은 무대를 클릭하거나 Space로 빨리 넘긴다.</p></div></div>`; s.append(btns([['x', '닫기']], closeOver)); over(s, closeOver); };
  function applyVol() { Snd.volume(sv.opt.mute ? 0 : sv.opt.bgm, sv.opt.mute ? 0 : sv.opt.se); $('bSnd').className = sv.opt.mute ? 'off' : ''; }
  $('bSnd').onclick = () => { sv.opt.mute = !sv.opt.mute; applyVol(); save(); };
  $('bSet').onclick = () => {
    const s = el('div', 'sheet set', '<h2>설정</h2>'), f = (lab, k) => { const l = el('label', '', lab), i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = .05; i.value = sv.opt[k]; i.oninput = () => { sv.opt[k] = +i.value; sv.opt.mute = false; applyVol(); if (k === 'se') Snd.se('note'); save(); }; l.append(i); s.append(l); }; f('음악', 'bgm'); f('효과음', 'se');
    const l = el('label', '', '연출을 빠르게'), c = el('input'); c.type = 'checkbox'; c.style.cssText = 'width:22px;height:22px'; c.checked = sv.opt.fast; c.onchange = () => { sv.opt.fast = c.checked; save(); }; l.append(c); s.append(l);
    s.append(btns([['x', '닫기'], ['quit', '표제로 돌아가기', 1]], id => { closeOver(); if (id === 'quit') location.reload(); })); over(s, closeOver);
  };
  document.addEventListener('visibilitychange', () => Snd.hush(document.hidden));

  /* ================= 全体 ================= */
  async function main() {
    applyVol(); await title(); let resume = sv.match;
    for (;;) {
      let opp;
      if (resume) opp = resume.pub.opp; else { opp = await town(); if (opp === 'title') { await title(); resume = sv.match; continue; } }
      const r = await matchFlow(opp, resume); resume = null; if (r === 'end') await ending();
    }
  }
  /* 確認用の窓口（遊びには使わない） */
  window.NEZUMI = { get save() { return sv; }, get view() { return view; }, get scene() { return scene; }, KEY };
  main();
})();
