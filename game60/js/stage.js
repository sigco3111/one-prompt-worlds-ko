/* 舞台。場面の絵、その中のもの・ひと、光と闇、しずくの動き、紙芝居の引き抜きを描く */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen, TAU = Math.PI * 2, sin = Math.sin;
  const X0 = -140, X1 = 1420, BW = X1 - X0, H = 720;
  const ST = KM.stage = { t: 0, W: 1280, s: 1, ox: 0, A: {}, parts: [], flights: [], shake: 0, scene: null, q: 1, over: null, frame: 0, cur: null };
  KM.FONT = '"Noto Sans KR","Nanum Gothic","Malgun Gothic","Apple SD Gothic Neo","Hiragino Maru Gothic ProN","UD Digi Kyokasho NK-R","UD デジタル 教科書体 NK-R","BIZ UDPGothic","Yu Gothic UI","Noto Sans JP",sans-serif';
  let cv, c, snap, slide = null, bgs = {}, tmp, tc, dk, dc;
  const mk = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };

  ST.init = canvas => { cv = canvas; c = cv.getContext('2d', { alpha: false }); tmp = mk(4, 4); tc = tmp.getContext('2d'); dk = mk(4, 4); dc = dk.getContext('2d'); ST.resize(); };
  // 表示の大きさに合わせて作り直す。描画画素は約200万までに抑える
  ST.resize = () => {
    const el = cv.parentElement, w = el.clientWidth || 1280, h = el.clientHeight || 720, asp = KM.clamp(w / h, 16 / 9, BW / H);
    let vw = w, vh = h; if (w / h > BW / H) vw = h * BW / H; if (w / h < 16 / 9) vh = w * 9 / 16;
    ST.css = { w: vw, h: vh }; cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2); let s = vh * dpr / H * ST.q; const cap = Math.sqrt(2.1e6 / (H * asp * H)); s = Math.min(s, cap);
    ST.s = s; ST.W = H * asp; ST.ox = (ST.W - 1280) / 2; const nw = Math.round(ST.W * s), nh = Math.round(H * s);
    if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; bgs = {}; }
    tmp.width = tmp.height = Math.round(620 * s); dk.width = Math.round(nw / 5); dk.height = Math.round(nh / 5); snap = null; slide = null;
    ST.minHit = 50 / (vh / H); // 指でもねらえる最小の大きさ（CSS 50px 相当）
  };
  ST.toScene = (px, py) => [px / ST.css.w * ST.W - ST.ox, py / ST.css.h * H];
  ST.toCss = (x, y) => [(x + ST.ox) / ST.W * ST.css.w, y / H * ST.css.h];

  // ---- いま居る もの・ひと ----
  KM.party = () => { const r = ['noe']; if (KM.F('kara') && !KM.F('karaGone')) r.push('kara'); if (KM.from('gorge')) r.push('don', 'corne'); return r; };
  ST.who = sc => { const w = sc.who ? sc.who() : []; return [...new Set([...(ST.away === sc.id ? [] : KM.party()), ...w])]; };
  ST.list = () => {
    const sc = ST.scene; if (!sc) return []; const out = [], sp = Object.assign({}, sc.spots, sc.spotsNow ? sc.spotsNow() : null);
    for (const id in KM.things) { const d = KM.things[id]; if (d.scene === sc.id && (!d.show || d.show())) { const p = typeof d.pos === 'function' ? d.pos() : d.pos; out.push({ id, d, x: p[0], y: p[1], s: p[2] || 1, f: 1, z: d.z === undefined ? p[1] : d.z }); } }
    for (const id of ST.who(sc)) { const p = sp[id]; if (!p || !KM.things[id]) continue; out.push({ id, d: KM.things[id], x: p[0], y: p[1], s: p[2] || 1, f: p[3] || 1, z: p[4] === undefined ? p[1] : p[4] }); }
    return out.sort((a, b) => a.z - b.z);
  };
  ST.find = id => (ST.cur || []).find(o => o.id === id) || ST.list().find(o => o.id === id);
  ST.hold = {};
  const vlv = ST.vlv = (id, q) => { const h = ST.hold[id + q]; return h === undefined ? KM.lv(id, q) : h; };
  const anim = id => ST.A[id] || (ST.A[id] = { L: KM.lv(id, 'L'), H: KM.lv(id, 'H'), W: KM.lv(id, 'W'), S: KM.lv(id, 'S'), fl: KM.lv(id, 'W') === 0 && KM.baseLv(id, 'W') > 0 ? 1 : 0, hv: 0, bump: 0, mood: null, moodT: 0, talkT: 0, wand: 0, x: null, y: null, a: 1 });
  ST.anim = anim;
  ST.mood = (id, m, sec = 2.4) => { const a = anim(id); a.mood = m; a.moodT = sec; };
  ST.talk = (id, sec = 1.2) => { anim(id).talkT = sec; };
  ST.bump = (id, v = 1) => { anim(id).bump = v; };
  // ものの中心（しずくが出入りする場所）
  ST.center = o => { const d = o.d, a = anim(o.id), b = d.box || [-40, -80, 80, 80]; const m = d.mid || [b[0] + b[2] / 2, b[1] + b[3] / 2]; return [(a.x === null ? o.x : a.x) + m[0] * o.s * o.f, (a.y === null ? o.y : a.y) + m[1] * o.s - lift(o, a)]; };
  ST.box = o => { const a = anim(o.id), b = o.d.box || [-40, -80, 80, 80], x = a.x === null ? o.x : a.x, y = (a.y === null ? o.y : a.y) - lift(o, a), l = o.f < 0 ? -(b[0] + b[2]) : b[0]; return [x + l * o.s, y + b[1] * o.s, b[2] * o.s, b[3] * o.s]; };
  const lift = (o, a) => o.d.fixed ? 0 : a.fl * (o.d.lift === undefined ? 58 : o.d.lift) + a.fl * sin(ST.t * 1.7 + o.x) * 7;
  ST.pick = (x, y, except, want) => { // want があれば、重なったものの中で それを満たすものを 先に選ぶ
    let best = null, bs = 1e9; const pad = ST.minHit;
    for (const o of ST.cur || ST.list()) {
      if (o.id === except || o.d.ghost || (o.d.pickable && !o.d.pickable())) continue; let [bx, by, bw, bh] = ST.box(o); if (bw < pad) { bx -= (pad - bw) / 2; bw = pad; } if (bh < pad) { by -= (pad - bh) / 2; bh = pad; }
      if (x < bx || x > bx + bw || y < by || y > by + bh) continue; const m = [bx + bw / 2, by + bh / 2]; const sc = Math.hypot((x - m[0]) / bw, (y - m[1]) / bh) * Math.sqrt(bw * bh) * .5 + bw * bh * .0011 - o.z * .02 + (want && !want(o.id) ? 900 : 0) + (o.d.back || 0) + (Math.abs((anim(o.id).x ?? o.x) - o.x) > 40 ? 400 : 0); // 歩いて横切る人は、うしろのものを さえぎらない
      if (sc < bs) { bs = sc; best = o; }
    } return best;
  };

  // ---- 背景 ----
  ST.tod = () => { const sc = ST.scene; return sc && sc.tod ? sc.tod() : KM.at('end') ? 'dawn' : KM.from('gorge') ? 'night' : KM.at('gate0') || KM.at('fest') ? 'dusk' : KM.at('hall0') ? 'night' : 'day'; };
  ST.dirty = () => { bgs = {}; };
  const paintBg = (sc, tod) => {
    const key = sc.id + tod + (sc.bgKey ? sc.bgKey() : ''); if (bgs[key]) return bgs[key];
    const ks = Object.keys(bgs); if (ks.length > 2) delete bgs[ks[0]];
    const k = mk(BW * ST.s, H * ST.s), g = k.getContext('2d'); g._s = ST.s; g.scale(ST.s, ST.s); g.translate(-X0, 0); sc.bg(g, tod);
    const gr = sc.grade ? sc.grade(tod) : { night: ['#5a62b4', .72], dusk: ['#ffb48a', .3], dawn: ['#ffc4d6', .3] }[tod];
    if (gr) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = gr[1]; g.fillStyle = gr[0]; g.fillRect(X0, 0, BW, H); g.restore(); }
    if (sc.bgLit) sc.bgLit(g, tod); P.grain(g, X0, 0, BW, H, .05); P.vignette(g, X0 - 60, -40, BW + 120, H + 80, '45,22,70', .34);
    return bgs[key] = k;
  };

  // ---- 粒 ----
  ST.part = o => { if (ST.parts.length < 420) ST.parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, t: 0, r: 5, col: '#fff', kind: 'dot', rot: 0, vr: 0, a: 1 }, o)); };
  ST.burst = (x, y, col, n = 16, sp = 130, kind = 'spark') => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.35 + Math.random()); ST.part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, r: 3 + Math.random() * 7, life: .5 + Math.random() * .6, kind, g: 40, drag: 2.4, vr: 3 }); } };
  const drawParts = dt => {
    for (let i = ST.parts.length - 1; i >= 0; i--) {
      const p = ST.parts[i]; p.t += dt; if (p.t >= p.life) { ST.parts.splice(i, 1); continue; } if (p.t < 0) continue; const d = p.drag ? Math.exp(-p.drag * dt) : 1; p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = p.t / p.life, a = p.a * (k < .12 ? k / .12 : 1 - Math.pow((k - .12) / .88, 2)); c.globalAlpha = KM.clamp(a, 0, 1);
      if (p.kind === 'spark') P.spark(c, p.x, p.y, p.r * (1 - k * .5), p.col); else if (p.kind === 'glow') P.glow(c, p.x, p.y, p.r, p.col, a); else if (p.kind === 'text') { c.font = `bold ${p.r}px ${KM.FONT}`; c.textAlign = 'center'; c.lineWidth = p.r * .22; c.lineJoin = 'round'; c.strokeStyle = 'rgba(50,30,70,.75)'; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.strokeText(p.text, 0, 0); c.fillStyle = p.col; c.fillText(p.text, 0, 0); c.restore(); }
      else if (p.kind === 'note') { c.save(); c.translate(p.x, p.y); c.rotate(sin(p.t * 4) * .2); P.qIcon(c, 'S', 0, 0, p.r, p.col); c.restore(); } else if (p.kind === 'puff') P.ell(c, p.x, p.y, p.r * (.6 + k), p.r * (.6 + k), p.col); else if (p.kind === 'leaf') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); P.ell(c, 0, 0, p.r, p.r * .45, p.col); c.restore(); } else if (p.kind === 'flake') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); P.seg(c, -p.r, 0, p.r, 0, p.col, 1.8); } c.restore(); } else P.ell(c, p.x, p.y, p.r, p.r, p.col); c.globalAlpha = 1;
    }
  };

  // ---- しずくを飛ばす ----
  KM.dropCol = (q, origin) => { const d = KM.things[origin]; return q === 'L' && d && d.lcol ? d.lcol : KM.Q[q].col; };
  ST.fly = (q, a, b, o = {}) => new Promise(res => {
    const dx = b[0] - a[0], dy = b[1] - a[1], ds = Math.hypot(dx, dy); if (KM.fast) return res();
    ST.flights.push({ q, a, b, t: -(o.delay || 0), dur: (o.dur || KM.clamp(.26 + ds / 2300, .3, .68)), h: o.h === undefined ? -Math.min(130, 50 + ds * .18) : o.h, col: o.col || KM.Q[q].col, r: o.r || 17, res });
  });
  const drawFlights = dt => {
    for (let i = ST.flights.length - 1; i >= 0; i--) {
      const f = ST.flights[i]; f.t += dt; if (f.t < 0) continue; const k = KM.clamp(f.t / f.dur, 0, 1), e = k * k * (3 - 2 * k), x = KM.lerp(f.a[0], f.b[0], e), y = KM.lerp(f.a[1], f.b[1], e) + sin(e * Math.PI) * f.h;
      if (Math.random() < .8) ST.part({ x: x + Math.random() * 10 - 5, y: y + Math.random() * 10 - 5, col: f.col, r: 5 + Math.random() * 6, life: .45, kind: 'spark', vy: f.q === 'W' ? 40 : -14 });
      drop(x, y, f.r, f.q, f.col); if (k >= 1) { ST.flights.splice(i, 1); f.res(); }
    }
  };
  const drop = ST.drop = (x, y, r, q, col, a = 1) => { c.save(); c.globalAlpha = a; P.glow(c, x, y, r * 3.4, col, .85); P.ell(c, x, y, r, r, P.rg(c, x - r * .3, y - r * .35, 0, r * 1.15, '#ffffff', P.mix(col, '#ffffff', .35), col)); P.qIcon(c, q, x, y, r * .62, P.hex(KM.Q[q].deep, .9)); P.ell(c, x - r * .36, y - r * .42, r * .2, r * .14, 'rgba(255,255,255,.9)', null, 0, -.6); c.restore(); };

  // ---- もの一つを描く ----
  const frostOn = (g, w) => { // 氷のつぶ
    const r = KM.rng(w | 0); for (let i = 0; i < 9; i++) { const x = (r() - .5) * w, y = -r() * w * .16; P.poly(g, [[x - 6, y + 8], [x - 3, y - 14 - r() * 16], [x + 5, y - 6], [x + 8, y + 8]], 'rgba(225,245,255,.85)', 'rgba(120,170,230,.8)', 1.6); }
  };
  const drawThing = (o, dt) => {
    const id = o.id, d = o.d, a = anim(id), t = ST.t, L = vlv(id, 'L'), Hh = vlv(id, 'H'), W = vlv(id, 'W'), S = vlv(id, 'S'), k = Math.min(1, dt * 5);
    a.L += (L - a.L) * k; a.H += (Hh - a.H) * k; const wantF = W === 0 && KM.baseLv(id, 'W') > 0 || d.floats && W === 0 ? 1 : 0; a.fl += (wantF - a.fl) * Math.min(1, dt * 2.6); const over = Math.max(0, W - KM.baseLv(id, 'W')); a.hv += (over - a.hv) * Math.min(1, dt * 9);
    a.bump *= Math.exp(-dt * 5); if (a.moodT > 0 && (a.moodT -= dt) <= 0) a.mood = null; if (a.talkT > 0) a.talkT -= dt; a.wand += ((a.wandT > 0 ? 1 : 0) - a.wand) * Math.min(1, dt * 14); if (a.wandT > 0) a.wandT -= dt;
    if (a.x === null) { a.x = o.x; a.y = o.y; } const gl = Math.min(1, dt * 4); a.x += (o.x - a.x) * gl; a.y += (o.y - a.y) * gl;
    const lf = KM.lightFrom(id), e = { t: t + (o.x % 7) * .37, L, H: Hh, W, S, glow: a.L, fl: a.fl, lcol: lf ? KM.dropCol('L', lf) : '#ffe08a', mood: a.mood || (d.mood ? d.mood() : null), talk: a.talkT > 0, look: a.look || 0, wand: a.wand, id };
    const x = a.x, y = a.y - lift(o, a); if (!d.noShadow && !d.fixed) P.shadow(c, a.x, a.y + 2, (d.box ? d.box[2] * .55 : 40) * o.s * (1 - a.fl * .3), 11 * o.s, .3 * (1 - a.fl * .5));
    const tints = []; if (Hh === 0 && KM.baseLv(id, 'H') > 0 && !d.ownFrost) tints.push(['rgba(150,205,255,.52)', 1]); if (Hh >= 3 && KM.baseLv(id, 'H') < 3) tints.push(['rgba(255,95,50,.28)', 1]); const xl = a.L - (d.selfLit ? 99 : KM.baseLv(id, 'L')); if (xl > .05) tints.push([P.hex(e.lcol, KM.clamp(.16 + xl * .14, 0, .55)), 1]);
    const sq = 1 + a.bump * .12 * sin(t * 26) + a.hv * .045, sy = 1 - a.bump * .1 * sin(t * 26) - a.hv * .06;
    const paint = g => { g.save(); g.scale(o.s * o.f * sq, o.s * sy); if (d.sway && a.fl > .1) g.rotate(sin(t * 1.3) * .06 * a.fl); d.draw(g, e); g.restore(); };
    if (xl > .05) P.glow(c, x + (d.mid ? d.mid[0] : 0), y + (d.mid ? d.mid[1] : (d.box ? (d.box[1] + d.box[3] / 2) : -40)) * o.s, (70 + (d.box ? Math.max(d.box[2], d.box[3]) * .55 : 60)) * o.s * (1 + xl * .12), e.lcol, .5 + xl * .14);
    if (tints.length && !d.noTint) {
      const s = ST.s, sz = tmp.width, bx = d.box || [-60, -120, 120, 120], cx = sz / 2 - (bx[0] + bx[2] / 2) * o.s * o.f * s, cy = sz / 2 - (bx[1] + bx[3] / 2) * o.s * s;
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, sz, sz); tc.setTransform(s, 0, 0, s, cx, cy); paint(tc); tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-atop'; for (const [col] of tints) { tc.fillStyle = col; tc.fillRect(0, 0, sz, sz); } tc.globalCompositeOperation = 'source-over';
      c.drawImage(tmp, x - cx / s, y - cy / s, sz / s, sz / s); if (Hh === 0 && KM.baseLv(id, 'H') > 0 && !d.ownFrost) P.at(c, x, y, o.s, 0, () => frostOn(c, d.box ? d.box[2] * .9 : 80));
    } else P.at(c, x, y, 1, 0, () => paint(c));
    if (a.hv > .3 && !d.fixed) { c.globalAlpha = Math.min(1, a.hv); for (const s of [-1, 1]) P.line(c, [[a.x + s * 30, a.y + 2], [a.x + s * (46 + a.hv * 8), a.y + 7], [a.x + s * (62 + a.hv * 12), a.y + 3]], 'rgba(60,40,80,.6)', 2.6, .1); c.globalAlpha = 1; }
    fx(o, d, e, x, y, dt);
  };
  // 現象ごとの見た目（どんなものにも共通）
  const fx = (o, d, e, x, y, dt) => {
    if (d.noFx) return; const [cx, cy] = ST.center(o), t = ST.t, id = o.id, b = q => KM.baseLv(id, q), ph = KM.phenomena(id, vlv), h = d.box ? d.box[3] * o.s : 80, w = d.box ? d.box[2] * o.s : 80, rnd = Math.random;
    if (e.H >= 3 && (b('H') < 3) && rnd() < dt * 7) ST.part({ x: cx + (rnd() - .5) * w * .7, y: cy - h * .35, vy: -46, vx: sin(t * 3) * 14, r: 9, life: 1.3, col: 'rgba(255,255,255,.55)', kind: 'puff' }); else if (e.H === 2 && b('H') < 2 && rnd() < dt * 2.4) ST.part({ x: cx + (rnd() - .5) * w * .6, y: cy - h * .3, vy: -30, r: 6, life: 1.2, col: 'rgba(255,235,220,.5)', kind: 'puff' });
    if (e.H === 0 && b('H') > 0 && rnd() < dt * 3) ST.part({ x: cx + (rnd() - .5) * w * 1.1, y: cy - h * .4, vy: 26, vx: (rnd() - .5) * 20, r: 5, life: 1.6, col: '#e6f5ff', kind: 'flake', vr: 1 });
    if (e.W === 0 && b('W') > 0 && rnd() < dt * 2.2) ST.part({ x: cx + (rnd() - .5) * w, y: o.y, vy: -36, r: 3, life: 1.4, col: '#d9d4ff', kind: 'dot', a: .8 });
    const vo = KM.voiceOf(id); if (e.S > 0 && (vo !== id || KM.lv(id, 'S') > b('S')) && !d.hush && rnd() < dt * .42) { const v = KM.things[vo]; ST.part({ x: cx + (rnd() - .5) * w * .5, y: cy - h * .45, vy: -34, vx: 12, r: v && v.ono && rnd() < .7 ? 22 : 17, life: 1.7, col: '#d9fff4', kind: v && v.ono ? 'text' : 'note', text: v && v.ono, rot: (rnd() - .5) * .3 }); }
    if (ph.includes('rainbow') && ST.scene.id !== 'sky') { c.save(); c.globalCompositeOperation = 'lighter'; ['#ff6a6a', '#ffb04a', '#fff06a', '#74e08a', '#6ab8ff', '#a88aff'].forEach((cl, i) => { c.globalAlpha = .3 + sin(t * 2 + i) * .06; c.beginPath(); c.arc(cx, cy + h * .2, Math.max(w, h) * .74 + 34 - i * 7, Math.PI * 1.04, Math.PI * 1.96); c.strokeStyle = cl; c.lineWidth = 7.5; c.stroke(); }); c.restore(); }
    if (ph.includes('star')) { for (let i = 0; i < 4; i++) { const a = t * .8 + i * TAU / 4, r = Math.max(w, h) * .55 + sin(t * 2 + i) * 8; P.spark(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .7, 9 + sin(t * 5 + i * 2) * 4, '#fffbe0', .9); } }
    if (ph.includes('flame')) { for (let i = 0; i < 4; i++) { const f = sin(t * 11 + i * 2) * 6, px = cx + (i - 1.5) * w * .22; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; P.shape(c, [[px - 11, cy - h * .32], [px - 9, cy - h * .5], [px, cy - h * .5 - 34 - f], [px + 10, cy - h * .48], [px + 11, cy - h * .32]], i % 2 ? '#ff8a3a' : '#ffcf5a'); c.restore(); } }
    if (ph.includes('spark') && rnd() < dt * 5) { ST.burst(cx + (rnd() - .5) * w, cy - h * .3 * rnd(), KM.pick(['#ffe06a', '#8ae6ff', '#ff9ad0']), 7, 120); }
    if (ph.includes('rumble')) ST.shake = Math.max(ST.shake, 1.6);
    if (e.S === 0 && b('S') > 0 && e.talk) P.at(c, cx, cy - h * .5 - 12, 1, 0, () => { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -1; i < 2; i++) P.ell(c, i * 11, 0, 3.6, 3.6, '#fff', P.INK, 1.6); });
  };

  // ---- 明かりと闇 ----
  const darkness = list => {
    const sc = ST.scene, amt = sc.dark ? sc.dark() : 0; if (amt <= .01) return; const w = dk.width, h = dk.height; dc.setTransform(1, 0, 0, 1, 0, 0); dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, w, h); dc.fillStyle = `rgba(${sc.darkCol || '17,12,46'},${amt})`; dc.fillRect(0, 0, w, h); dc.globalCompositeOperation = 'destination-out'; const s = w / ST.W; dc.setTransform(s, 0, 0, s, ST.ox * s, 0);
    const hole = (x, y, r, a) => { dc.fillStyle = P.rg(dc, x, y, 0, r, [0, `rgba(0,0,0,${a})`], [.35, `rgba(0,0,0,${a * .75})`], [1, 'rgba(0,0,0,0)']); dc.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const o of list) { const a = anim(o.id); if (a.L > .05 && !o.d.hideLight) { const [x, y] = ST.center(o); hole(x, y, (190 + a.L * 120) * (o.d.lightR || 1) + sin(ST.t * 3) * 4, KM.clamp(.45 + a.L * .3, 0, 1)); } } if (sc.lamps) for (const l of sc.lamps()) hole(l[0], l[1], l[2], l[3]);
    c.imageSmoothingEnabled = true; c.drawImage(dk, -ST.ox, 0, ST.W, H);
  };

  // ---- 場面を切りかえる（紙芝居のように、前の絵を横へ引き抜く） ----
  ST.show = (id, o = {}) => {
    if (ST.scene && !KM.fast && !o.cut) { snap = snap && snap.width === cv.width && snap.height === cv.height ? snap : mk(cv.width, cv.height); const g = snap.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); slide = { t: 0, dur: .78 }; }
    ST.scene = KM.scenes[id]; ST.parts = []; ST.flights = []; ST.cur = null; for (const k in ST.A) { ST.A[k].x = ST.A[k].y = null; ST.A[k].mood = null; const a = ST.A[k]; a.fl = KM.lv(k, 'W') === 0 && KM.baseLv(k, 'W') > 0 ? 1 : 0; } if (ST.scene.enterFx) ST.scene.enterFx();
  };
  ST.sliding = () => !!slide;

  // ---- 一コマ ----
  ST.draw = dt => {
    dt = KM.clamp(dt, 0, .05); ST.t += dt; ST.frame++; const s = ST.s, sc = ST.scene; c.setTransform(1, 0, 0, 1, 0, 0); if (!sc) { c.fillStyle = '#2a1f45'; c.fillRect(0, 0, cv.width, cv.height); return; }
    const sh = KM.opts.calm ? 0 : ST.shake, jx = sh ? (Math.random() - .5) * sh * 5 : 0, jy = sh ? (Math.random() - .5) * sh * 5 : 0; ST.shake *= Math.exp(-dt * 5); if (ST.shake < .05) ST.shake = 0;
    const tod = ST.tod(), bg = paintBg(sc, tod), sx = (X0 + ST.ox) * s; c.drawImage(bg, Math.round(sx + jx * s), Math.round(jy * s)); c.setTransform(s, 0, 0, s, (ST.ox + jx) * s, jy * s);
    if (sc.back) sc.back(c, ST.t, tod, dt); const list = ST.cur = ST.list();
    for (const o of list) { if (KM.ui && KM.ui.aura) KM.ui.aura(c, o); drawThing(o, dt); }
    if (sc.front) sc.front(c, ST.t, tod, dt); darkness(list); if (sc.top) sc.top(c, ST.t, tod, dt); if (ST.over) ST.over(c, ST.t, dt); drawParts(dt); drawFlights(dt); if (KM.ui && KM.ui.drawDrag) KM.ui.drawDrag(c, ST.t, dt);
    if (ST.flash > 0) { c.fillStyle = `rgba(${ST.flashCol || '255,248,220'},${KM.clamp(ST.flash, 0, 1)})`; c.fillRect(-ST.ox, 0, ST.W, H); ST.flash -= dt * (ST.flashSp || 1.4); }
    if (slide && snap) { slide.t += dt; const k = KM.clamp(slide.t / slide.dur, 0, 1), e = k * k * (3 - 2 * k), px = -e * cv.width * 1.06; c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(px + cv.width, 0, px + cv.width + 60 * s, 0); g.addColorStop(0, 'rgba(30,14,46,.5)'); g.addColorStop(1, 'rgba(30,14,46,0)'); c.fillStyle = g; c.fillRect(px + cv.width, 0, 60 * s, cv.height); c.drawImage(snap, Math.round(px), 0); c.fillStyle = '#f7ead0'; c.fillRect(px + cv.width - 9 * s, 0, 9 * s, cv.height); if (k >= 1) slide = null; }
  };
  ST.ctx = () => c; ST.canvas = () => cv;
})();
