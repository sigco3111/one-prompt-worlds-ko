/* 本体：時間・発話・手しごと・描画 */
(function () {
  'use strict';
  const A = window.Art, Wd = window.World, L = window.Lang, S = window.Sound, Gi = window.Giant;
  const { clamp, lerp, E, css, hex, mix, hash, TAU } = A;
  const SPK = { me: '#d8574a', kid: '#c98a1c', girl: '#4d8a84', granny: '#7d5f9a', farmer: '#66803f', baker: '#c06a4e', gardener: '#467a54', ringer: '#46608f', giant: '#7a5a50' };
  const cv = document.getElementById('stage'), ctx = cv.getContext('2d');
  const g = {
    t: 0, w: null, sc: null, giant: Gi.make(), busy: false, control: false, speed: 1, auto: false, stopX: Infinity, waits: [], token: 0, ribbons: [], fx: [], halos: [], bubble: null, shakeT: 0, shakeA: 0,
    bg: null, bg2: null, bgMix: 0, dark: 0, darkT: 0, free: false, undo: [], known: [], log: [], sk: {}, memo: {}, spoken: 0, opt: { bgm: 0.6, sfx: 0.8, mute: false, fast: false }, cleared: false, ends: {}, phase: 0, title: true, seen: {}, me0: 0, hintN: 0, idle: 0, camY: 0,
  };
  window.G = g;

  // ---- 時間 ----
  class Cancel extends Error { }
  const hush = p => { p.catch(() => { }); return p; }; // 待たずに出した歩きなどが、場面の切りかえで取り消されても、エラー扱いにしない
  g.wait = s => { const tk = g.token; return hush(new Promise((ok, no) => g.waits.push({ at: g.t + s, ok, no, tk }))); };
  g.until = fn => { const tk = g.token; return hush(new Promise((ok, no) => g.waits.push({ fn, ok, no, tk }))); };
  g.run = fn => { const p = Promise.resolve().then(fn); p.catch(e => { if (!(e instanceof Cancel)) { console.error(e); } }); return p; };
  function stepWaits() { const q = g.waits; g.waits = []; q.forEach(x => { if (x.tk !== g.token) x.no(new Cancel('cancel')); else if (x.fn ? x.fn() : g.t >= x.at) x.ok(); else g.waits.push(x); }); }

  // ---- もの ----
  const ent = g.ent = id => g.w.ents.find(e => e.id === id);
  const skyLine = x => lerp(150, 86, clamp(1 - Math.abs(x - 640) / 300, 0, 1));
  function targetY(e) {
    const h = Wd.SPECIES[e.sp].h * A.scaleOf(e) * (e.z || g.w.zoom || 1);
    if (e.a.sky && e.sp !== 'giant') { if (e.sp === 'river') return e.y - 250; if (e.sp === 'cliff') return e.y - 150; if (e.sp === 'steps') return e.y - 300; if (e.sp === 'peak') return e.y - 150; return (e.sy !== undefined ? e.sy : skyLine(e.x)) + h * 0.5; }
    return g.sc && g.sc.groundAt && e.id === 'me' ? g.sc.groundAt(g, e.vx) : e.y;
  }
  function dress(e) {
    e.vis = A.visOf(Wd.snap(e)); e.vis.mine = e.owner ? 1 : 0; e.scl = A.scaleOf(e); e.vx = e.x; e.vy = e.y; e.vy = targetY(e); e.seed = hash(e.x + e.sp.length) * 9; e.blink = 0; e.nb = 1 + hash(e.x) * 4; e.pop = 0; e.hop = 0; e.talk = 0; e.arms = 0; e.armsT = 0; e.mood = e.mood || ''; e.tilt = 0; e.walking = false; e.look = 0; e.alpha = 1; e.horn = 0; e.rot = 0; return e;
  }
  g.dressed = dress;
  g.make = (id, sp, x, y, o) => dress(Wd.make(id, sp, x, y, o));
  g.spawn = (id, sp, x, y, o) => { const e = g.make(id, sp, x, y, o); g.w.ents.push(e); return e; };
  g.remove = id => { g.w.ents = g.w.ents.filter(e => e.id !== id); };
  const hw = e => Wd.SPECIES[e.sp].w / 2, zf = g.zf = e => e.z || g.w.zoom || 1;
  g.headOf = e => { const p = A.P[e.sp], z = zf(e); if (e.sp === 'giant') return [g.giant.x, g.giant.y - 120 * g.giant.scale / 0.92]; if (e.lean) return [e.vx + Math.sin(e.lean) * 330 * z * e.scl, e.vy - Math.cos(e.lean) * 330 * z * e.scl]; return [e.vx + p.top[0] * e.scl * z, e.vy + p.top[1] * e.scl * z]; };
  g.midOf = e => { const p = A.P[e.sp], z = zf(e); if (e.sp === 'giant') return [g.giant.x, g.giant.y]; const B = p.bb; if (e.lean) return [e.vx + Math.sin(e.lean) * 250 * z * e.scl, e.vy - Math.cos(e.lean) * 250 * z * e.scl]; return [e.vx + (B[0] + B[2] / 2) * e.scl * z, e.vy + (B[1] + Math.min(B[3], -B[1]) / 2) * e.scl * z]; };

  // ---- 演出の道具（場面の脚本から使う） ----
  g.walk = (id, x, sp) => { const e = ent(id); if (!e) return Promise.resolve(); e.dest = x; e.spd = sp || 130; return g.until(() => !g.w.ents.includes(e) || e.dest === undefined || Math.abs(e.x - x) < 2); };
  g.mood = (id, m, sec) => { const e = ent(id); if (!e) return; e.mood = m; e.moodT = sec ? g.t + sec : 0; };
  g.hop = (id, n) => { const e = ent(id); if (e) { e.hop = n || 1; } };
  g.arms = (id, v) => { const e = ent(id); if (e) e.armsT = v; };
  g.shake = (a, s) => { g.shakeA = a; g.shakeT = s; };
  g.puff = (x, y, n, col, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 90) * (0.4 + Math.random()); g.fx.push({ k: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, r: 5 + Math.random() * 9, t: 0, d: 0.5 + Math.random() * 0.4, c: col || [255, 250, 236] }); } };
  g.spark = (x, y, n, col, R) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random() * 0.4, v = (R || 100) * (0.6 + Math.random() * 0.7); g.fx.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 4, t: 0, d: 0.6 + Math.random() * 0.5, c: col || [255, 226, 140] }); } };
  g.narr = (s, sec) => UI.narr(s, sec); g.goal = s => UI.goal(s);
  g.lock = () => { g.control = false; UI.sync(); }; g.unlock = () => { g.control = true; if (g.ffable) { g.ffable = false; UI.go(null); } if (g.ff) { g.ff = false; g.speed = 1; S.st.ff = false; } g.seen['i' + g.scene + g.phase] = 1; UI.sync(); };
  // 通りぬけたら、続けて遊ぶか先へ行くかを選べる
  g.arrive = (label, go, low) => { if (g.timers.arr) return; g.timers.arr = 1; S.play('clear'); g.goal('다음으로 갈 수 있어. 조금 더 놀아도 좋아'); UI.go(label, () => g.run(async () => { g.timers.end = 1; g.lock(); g.goal(''); await g.until(() => !g.speaking && !g.busy); await g.wait(0.35); await go(); }), low ? 'low' : ''); };
  g.walkOut = id => { const me = ent('me'); g.auto = false; if (me && !me.a.stone) { me.dest = 1440; me.spd = 250; } g.keepLook(); return g.next(id); };
  g.keepLook = () => { if (!/^s[4-6]/.test(g.scene)) return; const q = e => { const o = {}; if (e) ['fluffy', 'light', 'house', 'water', 'sound', 'plant'].forEach(k => (o[k] = e.a[k])); return o; }; g.look = { me: q(ent('me')), giant: q(ent('giant')) }; };
  g.learn = id => { if (!g.known.includes(id)) { g.known.push(id); UI.learned(id); } };
  g.light = lv => { g.darkT = lv; };

  // ---- 発話 ----
  const wordDur = (id, who) => { const n = L.WORDS[id].tune.reduce((a, q) => a + q[1], 0); return (who === 'me' ? 0.2 + n * 0.115 : 0.26 + n * 0.17) * (g.opt.fast ? 0.7 : 1); };
  g.say = async (who, tokens, o) => { // 谷の人の発話（脚本用）
    await g.until(() => !g.speaking); return utter(who, tokens, o || {});
  };
  function earPos(sx) { const G0 = g.giant, s = sx < G0.x ? -1 : 1; return [G0.x + s * 216 * G0.scale, G0.y + 4]; }

  async function utter(who, tokens, o) {
    g.speaking = true; const G0 = g.giant, sp = ent(who);
    try {
      const ge = ent('giant'); if (ge && !ge.a.living) { ge.a.living = true; }
      if (who === 'me') { g.spoken++; sp.hornT = 1; }
      sp.talking = true; G0.look = [sp.vx, sp.vy - 60]; if (G0.awake) { G0.mouth = 'rest'; G0.browT = 0.5; }
      const B = g.bubble = { who, tokens: tokens.slice(), cur: -1, t0: g.t, end: 0 };
      sp.lastSaid = tokens.slice(); g.halos = [];
      const conds = []; let neg = false, stage = 0; if (who === 'me') await g.wait(0.12);
      for (let i = 0; i < tokens.length; i++) {
        const id = tokens[i], d = wordDur(id, who); B.cur = i; S.voice(id, who, d, { x: sp.vx }); G0.ear = 1; sp.talk = 1; ribbon(sp, id, who);
        if (who === 'me') UI.singing(i);
        await g.wait(d); if (who !== 'me') g.learn(id);
        const wd = L.WORDS[id];
        if (wd.role === 'ra') { stage = 1; g.halos.forEach(h => (h.lock = true)); if (!conds.length && !o.noReact) halo(g.w.ents.filter(e => !e.ghost), true); }
        else if (wd.role === 'nu') neg = !neg;
        else if (!stage) { conds.push({ attr: wd.attr, neg }); neg = false; if (!o.noReact) halo(Wd.match(g.w, conds, who)); }
        await g.wait(who === 'me' ? 0.05 : 0.09);
      }
      B.cur = 99; sp.talking = false; sp.hornT = 0; UI.singing(-1);
      if (!G0.awake) { await wakeGiant(); }
      await g.wait(0.12);
      const r = Wd.resolve(g.w, tokens, who, L);
      await react(r, who, tokens, o); r.who = who;
      B.end = g.t + (who === 'me' ? 0.6 : 2.4);
      return r;
    } finally { if (sp) { sp.talking = false; sp.hornT = 0; } g.speaking = false; if (g.bubble && !g.bubble.end) g.bubble.end = g.t + 0.5; }
  }
  g.utter = utter;
  function halo(list, lock) { const keep = g.halos.filter(h => list.includes(h.e)); g.halos.forEach(h => { if (!keep.includes(h) && !h.off) h.off = g.t; }); g.halos = g.halos.filter(h => !h.off || g.t - h.off < 0.25); list.forEach(e => { if (!g.halos.some(h => h.e === e && !h.off)) g.halos.push({ e, t0: g.t, lock: !!lock }); }); }
  function clearHalo() { g.halos.forEach(h => { if (!h.off) h.off = g.t; }); }

  async function wakeGiant() {
    const G0 = g.giant; S.play('wake'); g.shake(5, 1.1); G0.awake = 1; G0.browT = 1; G0.mouth = 'o'; for (let i = 0; i < 9; i++) g.fx.push({ k: 'birdlet', x: 480 + Math.random() * 320, y: 90 + Math.random() * 50, vx: (Math.random() - 0.5) * 300, vy: -60 - Math.random() * 90, t: 0, d: 2.4, r: 1 });
    g.puff(640, 400, 16, [214, 206, 180], 220); await g.wait(1.25); G0.browT = 0.3; G0.mouth = 'smile';
  }
  g.wakeGiant = wakeGiant;

  // ---- 山のひとの反応 ----
  const HANDX = e => clamp(g.midOf(e)[0], 60, 1220);
  function handTo(i, x, y, o) { if (g.oneHand) i = 0; const h = g.giant.hands[i]; if (h.reach < 0.05) { h.x = g.giant.x + h.side * 300 * g.giant.scale / 0.92; h.y = g.giant.y + 120 * g.giant.scale / 0.92; } h.tx = x; h.ty = y; h.reachT = 1; h.curlT = o && o.curl || 0; h.pointT = o && o.point || 0; }
  function handsDown() { g.giant.hands.forEach(h => { h.reachT = 0; h.track = null; }); }
  g.handTo = handTo; g.handsDown = handsDown;
  const FXN = { sky: ['sky', 'land'], light: ['light', 'dark'], fluffy: ['fluffy', 'shear'], living: ['living', 'sleep'], water: ['water', 'dry'], stone: ['stone', 'soft'], house: ['house', 'stone'], plant: ['plant', 'dry'], sound: ['sound', 'hush'], big: ['big', 'small'], mine: ['mine', 'land'] };
  const FCOL = { sky: [214, 238, 250], light: [255, 226, 130], fluffy: [255, 250, 240], living: [255, 214, 190], water: [140, 205, 235], stone: [176, 172, 182], house: [240, 200, 140], plant: [150, 196, 110], sound: [255, 236, 170], big: [255, 240, 210], mine: [240, 150, 130] };

  // 通じなかった理由（ことばの意味は言わない）
  function whyNot(r) {
    const N = NAME(), w = c => (c.neg ? '누 ' : '') + Object.values(L.WORDS).find(q => q.attr === c.attr).kana;
    if (r.kind === 'none') { const i = r.near.findIndex(q => !q.length); return i >= 0 ? `${N}은 찾고 있다. ……《${w(r.parse.np[i])}》에 맞는 것이 여기에는 보이지 않는다.` : `${N}은 견주어 보고 있다. ……모든 말에 맞는 것은 없는 모양이다.`; }
    if (r.kind === 'dangling' || r.kind === 'raOnly' || r.kind === 'noPred') return `${N}은 이어질 말을 기다리는 모양이다.`;
    return r.kind === 'twice' ? `${N}은 눈이 핑 돌았다. 말이 엉킨 모양이다.` : '';
  }
  async function react(r, who, tokens, o) {
    if (o.noReact) { clearHalo(); return; }
    const G0 = g.giant, others = r.targets.filter(e => e.sp !== 'giant'), self = r.targets.find(e => e.sp === 'giant'); const entry = { who, tokens: tokens.slice(), kind: r.kind, pics: [] }; Otehon.focus(r.targets);
    const fast = g.opt.fast ? 0.7 : 1;
    if (who === 'me') { const s = whyNot(r); if (s) g.narr(s, 4); }
    if (r.kind === 'dangling' || r.kind === 'raOnly') { G0.mouth = 'puzz'; G0.browT = 1; G0.tiltT = 1; S.play('hm'); handTo(1, G0.x + 236, G0.y + 40, { curl: 0.2 }); g.fx.push({ k: 'dots', x: G0.x - 210, y: G0.y - 150, t: 0, d: 1.5 }); await g.wait(1.2 * fast); }
    else if (r.kind === 'twice') { S.play('puzz'); G0.mouth = 'o'; G0.browT = 1; g.fx.push({ k: 'swirl', x: G0.x, y: G0.y - 30, t: 0, d: 1.4 }); for (let i = 0; i < 4; i++) { G0.tiltT = i % 2 ? -1.6 : 1.6; await g.wait(0.24); } }
    else if (r.kind === 'none') {
      entry.near = []; for (let i = 0; i < r.near.length; i++) { clearHalo(); if (r.near.length > 1) { halo(r.near[i]); const m = r.near[i][0]; if (m) G0.look = g.midOf(m); await g.wait(0.42 * fast); } }
      clearHalo(); G0.look = [300, 470]; await g.wait(0.22); G0.look = [980, 470]; await g.wait(0.22); G0.mouth = 'puzz'; G0.browT = 1; G0.tiltT = -1; S.play('puzz'); G0.look = g.midOf(ent(who)); g.fx.push({ k: 'none', x: G0.x + 205, y: G0.y - 160, t: 0, d: 1.4 }); await g.wait(0.95 * fast);
    } else if (r.kind === 'look' || r.kind === 'noPred') {
      const T = r.targets; r.snaps = T.map(Wd.snap); G0.browT = 0.7; entry.pics = T.slice(0, 5).map(e => ({ s: Wd.snap(e) })); entry.n = T.length; S.play('hm');
      if (others.length) { const L0 = others.slice().sort((a, b) => a.vx - b.vx), pick = others.length > 1 ? [L0[0], L0[L0.length - 1]] : [L0[0]]; pick.forEach((e, i) => { const k = pick.length > 1 ? i : e.vx < G0.x ? 0 : 1, m = g.midOf(e), top = g.headOf(e)[1]; handTo(k, clamp(m[0] + (k ? 20 : -20), 50, 1230), Math.max(66, top - 78), { curl: 1, point: 1 }); }); G0.look = g.midOf(pick[0]); await g.wait(0.42 * fast); others.forEach(e => { e.pop = 0.6; if (A.P[e.sp].person && e.a.living) { e.hop = 1; e.armsT = 1; } }); if (pick[1]) G0.look = g.midOf(pick[1]); }
      if (self) { G0.blush = 1; G0.mouth = 'smile'; if (!others.length) { handTo(1, G0.x + 70, G0.y + 62, { curl: 1, point: 1 }); G0.look = [ent(who).vx, 470]; S.play('joy'); } }
      await g.wait((r.kind === 'noPred' ? 0.5 : 0.75) * fast);
      if (r.kind === 'noPred') { G0.look = g.midOf(ent(who)); G0.mouth = 'puzz'; G0.tiltT = 1; g.fx.push({ k: 'dots', x: G0.x - 210, y: G0.y - 150, t: 0, d: 1.4 }); await g.wait(0.9 * fast); }
      others.forEach(e => (e.armsT = 0)); G0.blush = 0.4;
    } else if (r.kind === 'act') await act(r, who, entry, others, self, fast);
    clearHalo(); handsDown(); G0.tiltT = 0; G0.browT = 0; if (G0.mouth !== 'smile' && G0.mouth !== 'laugh') G0.mouth = 'rest';
    if (who !== 'me' || r.kind !== 'empty') { g.log.push(entry); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
    if (who === 'me' && entry.pics) sketch(entry);
    g.idle = 0; UI.logged(entry, r); g.save();
    await g.wait(0.12);
  }

  const NAME = () => /^(s6|s7|field)$/.test(g.scene) ? '보탐' : '산 사람';
  async function act(r, who, entry, others, self, fast) {
    const G0 = g.giant, p0 = r.parse.pred[0], grab = r.parse.pred.some(p => p.attr === 'sky' || p.attr === 'mine'), done = []; G0.mouth = 'rest'; G0.browT = 0.35;
    const apply1 = (e, quiet) => {
      const c = Wd.apply(g.w, e, r.parse.pred, who); done.push({ e, c }); e.pop = 1;
      if (c.changed) { const m = g.midOf(e); c.did.forEach((d, i) => { if (!quiet || i === 0) setTimeout(() => S.play(FXN[d.attr][d.neg ? 1 : 0]), i * 130); g.puff(m[0], m[1], quiet ? 5 : 9, FCOL[d.attr], 70 + hw(e)); if (!d.neg && d.attr === 'light') g.spark(m[0], m[1], 10); }); if (A.P[e.sp].person && e.a.living) { e.mood = 'o'; e.moodT = g.t + 1.6; e.hop = 1; } }
      return c;
    };
    if (others.length && others.length <= 2) {
      const L0 = others.slice().sort((a, b) => a.vx - b.vx), gp = L0.map((e, i) => (L0.length > 1 ? i : e.vx < G0.x ? 0 : 1)); S.play('hand');
      L0.forEach((e, i) => { const m = g.midOf(e), top = g.headOf(e)[1]; handTo(gp[i], clamp(m[0], 40, 1240), Math.max(58, top - 46), { curl: 0 }); }); G0.look = g.midOf(L0[0]); await g.wait(0.36 * fast);
      L0.forEach((e, i) => { const h = G0.hands[g.oneHand ? 0 : gp[i]]; h.press = 1; h.curlT = grab ? 0.75 : 0.2; }); S.play('pat');
      if (!grab) { await g.wait(0.12); L0.forEach((e, i) => { G0.hands[g.oneHand ? 0 : gp[i]].ty += 16; }); await g.wait(0.1); }
      L0.forEach((e, i) => { apply1(e); if (grab) G0.hands[g.oneHand ? 0 : gp[i]].track = e; });
      if (L0[1]) G0.look = g.midOf(L0[1]);
      const cant = done.find(d => d.c.cant && !d.c.changed);
      if (cant) { for (let i = 0; i < 3; i++) { gp.forEach(k => { G0.hands[k].ty -= 10; }); G0.strainT = 0.7; await g.wait(0.13); gp.forEach(k => { G0.hands[k].ty += 10; }); await g.wait(0.1); } G0.strainT = 0; G0.mouth = 'puzz'; S.play('puzz'); G0.tiltT = -0.8; g.fx.push({ k: 'none', x: G0.x + 205, y: G0.y - 160, t: 0, d: 1.2 }); await g.wait(0.7 * fast); }
      else await g.wait((grab ? 0.66 : 0.34) * fast);
    } else if (others.length) {
      S.play('hand'); const cy = G0.y + 146 * G0.scale / 0.92; handTo(0, G0.x - 160, cy - 20, {}); handTo(1, G0.x + 160, cy - 20, {}); G0.look = [G0.x, 420]; await g.wait(0.36 * fast); handTo(0, G0.x - 46, cy, {}); handTo(1, G0.x + 46, cy, {}); await g.wait(0.14); S.play('clap'); G0.hands.forEach(h => (h.press = 1)); g.shake(3, 0.25); g.fx.push({ k: 'wave', x: G0.x, y: 390, t: 0, d: 0.9 });
      const ord = others.slice().sort((a, b) => Math.abs(a.vx - G0.x) - Math.abs(b.vx - G0.x)); let last = 0; for (const e of ord) { const dl = Math.abs(e.vx - G0.x) / 1500; if (dl > last) { await g.wait(dl - last); last = dl; } apply1(e, true); } G0.mouth = 'smile'; await g.wait(0.34 * fast);
    }
    if (self) await selfAct(r, who, done, fast);
    entry.pics = done.slice(0, 5).map(d => ({ b: d.c.before, s: d.c.after, ch: d.c.changed })); entry.n = done.length;
    const changed = done.filter(d => d.c.changed); r.done = done; r.changes = done.map(d => d.c); r.changed = changed.length;
    if (!changed.length && !done.some(d => d.c.cant) && !r.rumble) { S.play('nod'); G0.mouth = 'smile'; for (let i = 0; i < 2; i++) { G0.bob = 9; await g.wait(0.13); G0.bob = 0; await g.wait(0.13); } done.forEach(d => { const m = g.midOf(d.e); g.fx.push({ k: 'ring', x: m[0], y: m[1], r: hw(d.e) + 16, t: 0, d: 0.7 }); }); if (who === 'me') g.narr(`${NAME()}은 고개를 끄덕였다. ……이미 그렇게 되어 있다.`, 3.4); await g.wait(0.3); }
    else if (!changed.length && !r.rumble && who === 'me') g.narr(`${NAME()}은 고개를 갸웃했다. 그건 움직일 수 없는 모양이다.`, 3.4);
    else if (changed.length) { G0.mouth = changed.length > 3 ? 'laugh' : 'smile'; if (changed.length > 3) S.play('joy'); }
    g.w.ents.forEach(e => { if (A.P[e.sp] && A.P[e.sp].person && e.a.living && !e.a.stone && changed.length && !changed.some(d => d.e === e) && Math.random() < 0.6) { e.look = Math.sign(changed[0].e.vx - e.vx); e.lookT = g.t + 1.4; if (Math.random() < 0.5) e.hop = 1; } });
    syncSingers();
  }

  // 山のひと自身への頼み
  async function selfAct(r, who, done, fast) {
    const G0 = g.giant, e = ent('giant'), bad = p => !g.free && ((p.attr === 'big' && p.neg) || (p.attr === 'sky' && !p.neg) || (p.attr === 'mine' && !p.neg) || (p.attr === 'living' && p.neg));
    const blocked = r.parse.pred.filter(bad), ok = r.parse.pred.filter(p => !bad(p)); G0.look = [ent(who).vx, 460];
    if (ok.length) { const c = Wd.apply(g.w, e, ok, who); done.push({ e, c }); if (c.changed) { S.play(FXN[ok[0].attr][ok[0].neg ? 1 : 0]); g.puff(G0.x, G0.y, 16, FCOL[ok[0].attr], 260); G0.browT = 1; G0.blush = 1; await g.wait(0.6 * fast); G0.blush = 0.4; } }
    if (blocked.length && g.scene === 's6' && g.timers.free) { r.rumble = true; if (!done.some(d => d.e === e)) done.push({ e, c: { before: Wd.snap(e), after: Wd.snap(e), changed: false, cant: true, did: [] } }); G0.mouth = 'laugh'; G0.browT = 0.6; S.play('joy'); G0.look = [1240, 470]; await g.wait(0.5); g.narr('보탐은 웃으며 광장 불빛 쪽을 보았다. ……다음은 축제에서.', 4.4); await g.wait(0.9 * fast); }
    else if (blocked.length) {
      r.rumble = true; if (!done.some(d => d.e === e)) done.push({ e, c: { before: Wd.snap(e), after: Wd.snap(e), changed: false, cant: true, did: [] } });
      G0.browT = 0.8; G0.mouth = 'smile'; const p = blocked[0]; if (p.attr === 'big') G0.growT = -1.6; else if (p.attr === 'sky') G0.shiftT = -30; else if (p.attr === 'mine') G0.shiftT = -8; else e.a.living = false; await g.wait(0.55); S.play('rumble'); g.shake(9, 1.5); G0.mouth = 'strain'; G0.strainT = 1; for (let i = 0; i < 26; i++) g.fx.push({ k: 'peb', x: 380 + Math.random() * 520, y: -20 - Math.random() * 160, vx: (Math.random() - 0.5) * 40, vy: 60, t: 0, d: 2, r: 3 + Math.random() * 7 }); await g.wait(0.5); G0.growT = 0; G0.shiftT = 0; e.a.living = true; G0.look = [G0.x + 330, 10]; await g.wait(1.05); G0.strainT = 0; G0.look = [ent(who).vx, 460]; G0.mouth = 'puzz'; S.play('puzz'); await g.wait(0.5);
      if (!g.seen.rumble) { g.seen.rumble = 1; g.narr('……땅이 흔들렸다. 산 사람은 등을 신경 쓰고 있다.', 4.5); }
    }
    if (g.sc.onGiant) await g.sc.onGiant(g, r, done);
  }

  function sketch(entry) { entry.pics.forEach(p => { if (!p.ch) return; const ks = Wd.ATTRS.filter(k => p.s.a[k] !== !!Wd.nat({ sp: p.s.sp }, k)), key = p.s.sp + ':' + ks.sort().join('.') + ':' + (p.s.size - p.s.base); if (g.sk[key] || (!ks.length && p.s.size === p.s.base)) return; g.sk[key] = { s: p.s, tk: entry.tokens }; UI.sketched(p.s); }); }
  function syncSingers() { S.setSingers([...new Set(g.w.ents.filter(e => e.a.sound && !e.ghost && !(e.sp === 'bell' && (e.a.fluffy || !e.a.stone))).map(e => e.sp))]); }
  g.syncSingers = syncSingers;

  // ---- プレイヤーの発話 ----
  g.speak = tokens => {
    if (!tokens.length || g.busy || g.speaking || !g.control) return false; S.init(); g.busy = true; Otehon.before(); UI.sync();
    g.undo.push(g.w.ents.map(e => ({ id: e.id, a: Object.assign({}, e.a), size: e.size, owner: e.owner, x: e.id === 'me' ? null : e.x, y: e.y }))); if (g.undo.length > 12) g.undo.shift();
    g.run(async () => { try { const r = await utter('me', tokens, {}); if (g.sc.pause) g.meWait = g.t + g.sc.pause; if (g.sc.after) await g.sc.after(g, r); } finally { g.busy = false; UI.sync(); } }); return true;
  };
  g.undoLast = () => { const u = g.undo.pop(); if (!u || g.busy || g.speaking) { if (u) g.undo.push(u); return; } u.forEach(q => { const e = ent(q.id); if (!e) return; const ch = JSON.stringify(e.a) !== JSON.stringify(q.a) || e.size !== q.size; e.a = Object.assign({}, q.a); e.size = q.size; e.owner = q.owner; if (q.x !== null) e.x = q.x; if (ch) { const m = g.midOf(e); g.puff(m[0], m[1], 7); e.pop = 0.7; } }); Otehon.undone(); S.play('page'); syncSingers(); UI.sync(); };

  function ribbon(sp, id, who) { if (sp.sp === 'giant') return; const h = g.headOf(sp); g.ribbons.push({ x: h[0] + 8, y: h[1] + 18, to: sp.sp === 'giant' ? [sp.vx, 100] : earPos(h[0]), w: L.WORDS[id], t: 0, d: 0.95, c: hex(who === 'me' ? '#ffd9a0' : '#fff2d8'), e: hex(SPK[who] || '#d8574a') }); }

  // ---- 場面の切りかえ ----
  g.start = async (id, phase) => {
    g.token++; stepWaits(); const sc = window.Scenes[id]; g.scene = id; g.phase = phase || 0; g.sc = sc; g.busy = g.speaking = false; g.control = false; g.halos = []; g.ribbons = []; g.fx = []; g.bubble = null; g.undo = []; g.auto = false; g.stopX = Infinity; g.wishes = []; g.timers = {}; g.meWait = 0; g.hintN = 0; g.hintPos = {}; g.idle = 0; g.shakeT = 0; g.free = !!sc.free; g.dance = 0; g.ending = null; g.sayPos = null; g.small = g.giants = g.paper = null; g.oneHand = !!sc.oneHand; g.noWish = false;
    const G0 = g.giant = Gi.make(); G0.awake = sc.asleep ? 0 : 1; G0.lid = G0.awake; Object.assign(G0, sc.giant || {});
    g.w = { ents: [], zoom: sc.zoom }; g.w = sc.world(g, g.phase); if (!ent('giant')) g.w.ents.push(Wd.make('giant', 'giant', 640, 420)); if (g.look && /^s[5-7]/.test(id)) { Object.assign(ent('me').a, g.look.me); Object.assign(ent('giant').a, g.look.giant); if (id === 's6') ent('giant').a.sound = false; } g.w.giantOk = !!sc.free; g.w.ents.forEach(dress); G0.vis = ent('giant').vis;
    g.setBG(sc.bg instanceof Array ? sc.bg[g.phase] : sc.bg); g.dark = g.darkT = sc.dark ? (sc.dark instanceof Array ? sc.dark[g.phase] : sc.dark) : 0; g.title = id === 'title';
    S.theme(sc.music instanceof Array ? sc.music[g.phase] : sc.music || 'morning'); syncSingers(); UI.scene(sc, id); UI.goal(''); UI.narr(''); g.save(); UI.sync();
    g.ff = false; S.st.ff = false; g.ffable = !!sc.intro && !g.title && !!g.seen['i' + id + g.phase]; if (g.ffable) UI.go('빨리 넘기기 ▸▸', () => { g.ff = true; g.speed = 6; S.st.ff = true; g.ffable = false; }, 'ff');
    if (sc.intro) g.run(() => sc.intro(g, g.phase));
  };
  g.next = async id => { g.lock(); g.auto = false; S.play('clear'); await UI.wipe(window.Scenes[id].title || '', () => { g.start(id); }); };
  const bgCache = {};
  g.setBG = (n, fade) => { const s = Math.min(2, Math.max(1, cv.width / 1280)), key = n + s.toFixed(2); if (!bgCache[key]) { const ks = Object.keys(bgCache); if (ks.length > 3) delete bgCache[ks[0]]; bgCache[key] = window.BG.paint(n, s); } if (fade) { g.bg2 = g.bg; g.bgMix = 1; g.bgFade = fade; } else { g.bg2 = null; g.bgMix = 0; } g.bg = bgCache[key]; g.bgName = n; const th = g.bg.th; g.giant.amb = th.amb; g.giant.ambK = th.k; };

  // ---- 更新 ----
  function update(dt) {
    g.t += dt; stepWaits(); const w = g.w; if (!w) return; const G0 = g.giant, me = ent('me');
    if (g.bg2) { g.bgMix -= dt / g.bgFade; if (g.bgMix <= 0) { g.bg2 = null; g.bgMix = 0; } }
    g.dark += (g.darkT - g.dark) * (1 - Math.exp(-dt * 3)); g.shakeT = Math.max(0, g.shakeT - dt);
    if (me && g.auto && !me.ghost && g.t > (g.meWait || 0)) { const far = Math.min(Wd.reach(w), g.stopX), d = far - me.x; if (Math.abs(d) > 3) { me.dest = far; me.spd = me.a.sky ? 190 : g.sc.pace || 150; } else me.dest = undefined; } else if (me && g.auto && g.t <= (g.meWait || 0)) me.dest = undefined;
    w.ents.forEach(e => {
      const sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
      if (e.dest !== undefined) { const d = e.dest - e.x, s = (e.spd || 130) * dt; const climb = e.id === 'me' && !e.a.sky && Math.abs(targetY(e) - e.vy) > 30; if (Math.abs(d) <= s) { e.x = e.dest; e.dest = undefined; } else e.x += Math.sign(d) * s * (climb ? 0.25 : 1); e.walking = true; e.faceL = d < 0; } else e.walking = false;
      if (e.owner && e.dest === undefined && !Wd.SPECIES[e.sp].fixed && e.sp !== 'giant' && e.id !== 'me') { const o = ent(e.owner); if (o) { if (e.off === undefined) e.off = e.x - o.x; const tx = clamp(o.x + e.off, 60, 1220); if (Math.abs(e.x - tx) > 120) e.fol = 1; if (e.fol) { const d = tx - e.x, s = 150 * dt; if (Math.abs(d) <= s) { e.x = tx; e.fol = 0; } else e.x += Math.sign(d) * s; e.walking = true; e.faceL = d < 0; } } }
      e.vx = e.dest !== undefined || e.walking ? e.x : sm(e.vx, e.x, 7);
      const ty = targetY(e);
      if (e.fall) { e.fv = (e.fv || 0) + 1500 * dt; e.vy += e.fv * dt; e.rot += (e.fr || 0) * dt; if (e.vy >= ty) { e.vy = ty; if (e.fv > 140) { e.fv *= -0.32; g.shake(6, 0.3); g.puff(e.vx, e.vy, 10, [214, 200, 170], 140); if (!e.hit) S.play('drop'); e.hit = 1; e.fr *= 0.4; } else { e.fall = false; e.rot = 0; } } }
      else e.vy = sm(e.vy, ty, e.a.sky ? 5.5 : Math.abs(ty - e.vy) > 50 ? 6.5 : 14);
      Wd.ATTRS.forEach(k => { const tv = e.a[k] ? 1 : 0; e.vis[k] += clamp(tv - e.vis[k], -dt * 4, dt * 4); }); e.vis.mine = sm(e.vis.mine, e.owner ? 1 : 0, 9);
      const ts = A.scaleOf(e); e.sv = (e.sv || 0) + ((ts - e.scl) * 160 - (e.sv || 0) * 15) * dt; e.scl += e.sv * dt; e.pop = Math.max(0, e.pop - dt * 1.9); e.nb -= dt; if (e.nb < 0) { e.blink = 1; e.nb = 2 + Math.random() * 4; } e.blink = Math.max(0, e.blink - dt * 7);
      e.talk = e.talking ? 0.4 + Math.abs(Math.sin(g.t * 16)) * 0.6 : Math.max(0, e.talk - dt * 6); e.arms = sm(e.arms, e.dance ? 0.8 : e.armsT, 9); e.horn = sm(e.horn, e.hornT || 0, 16); if (e.hop > 0) { e.hp = (e.hp || 0) + dt * 3.4; if (e.hp >= 1) { e.hp = 0; e.hop--; } } else e.hp = 0;
      if (e.moodT && g.t > e.moodT) { e.mood = ''; e.moodT = 0; } if (e.lookT && g.t > e.lookT) { e.look = 0; e.lookT = 0; }
    });
    G0.hands.forEach(h => { if (h.track) { h.tx = clamp(g.midOf(h.track)[0], 30, 1250); h.ty = Math.max(46, g.headOf(h.track)[1] - 34); } });
    const sm2 = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)); const ge = ent('giant'); G0.grow = sm2(G0.grow || 0, (G0.growT || 0) + (ge && ge.size > 3 ? 1 : 0), 4); G0.shift = sm2(G0.shift, G0.shiftT || 0, 4);
    Gi.update(G0, dt);
    if (!g.speaking && G0.awake) { if (!G0.idleT || g.t > G0.idleT) { G0.idleT = g.t + 1.4 + Math.random() * 2.2; const c = w.ents.filter(e => e.sp !== 'giant' && !e.ghost), e = Math.random() < 0.45 && me ? me : c[(Math.random() * c.length) | 0]; if (e) G0.look = g.midOf(e); } }
    g.ribbons.forEach(r => (r.t += dt)); g.ribbons = g.ribbons.filter(r => r.t < r.d);
    g.fx.forEach(f => { f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'peb') f.vy += 700 * dt; else if (f.k !== 'birdlet') { f.vx *= 1 - dt * 3; f.vy *= 1 - dt * 3; } } }); g.fx = g.fx.filter(f => f.t < f.d);
    g.halos = g.halos.filter(h => !h.off || g.t - h.off < 0.3); if (g.bubble && g.bubble.end && g.t > g.bubble.end + 0.35) g.bubble = null;
    g.wishes.forEach(q => { q.k = sm2(q.k || 0, q.ok && g.t - q.t > 1.3 ? 0 : 1, 10); });
    if (g.sc.tick) g.sc.tick(g, dt); UI.tick(); if (g.control && !g.speaking) { g.idle += dt; UI.idle(g.idle); }
  }

  // ---- 描画 ----
  function drawEnt(e, o) {
    if (e.sp === 'giant' || e.ghost) return; const z = zf(e), p = A.P[e.sp]; ctx.save(); ctx.globalAlpha *= e.alpha;
    let y = e.vy; const gy = e.y, air = Math.max(0, gy - e.vy); const float = e.vis.sky * Math.sin(g.t * 1.3 + e.seed) * 5; if (e.hop > 0) y -= Math.sin((e.hp || 0) * Math.PI) * 22; if (e.dance) y -= Math.abs(Math.sin(g.t * 7.33 / 2 + e.seed)) * 18;
    if (!p.big && !(o && o.noShadow)) { const w = hw(e) * e.scl * z; ctx.fillStyle = `rgba(40,36,60,${0.24 * clamp(1 - air / 430, 0.12, 1)})`; E(ctx, e.vx, gy + 1, w * (1 - clamp(air / 900, 0, 0.5)), 7 * z); ctx.fill(); }
    ctx.translate(e.vx + (e.sp === 'bell' ? 0 : 0), y + float); const q = e.pop > 0 ? Math.sin(e.pop * Math.PI * 3) * e.pop * 0.16 : 0; ctx.scale(e.scl * z * (1 + q), e.scl * z * (1 - q)); if (e.rot) { ctx.translate(0, -50); ctx.rotate(e.rot); ctx.translate(0, 50); } if (e.dance) ctx.rotate(Math.sin(g.t * 7.33 / 2 + e.seed) * 0.15); if (e.tiltA) ctx.rotate(e.tiltA);
    const flip = (e.faceL && !p.big) !== (e.sp === 'sheep' || e.sp === 'bird' || e.sp === 'snail' || e.sp === 'fish'); if (flip && (e.walking || e.keepFace)) ctx.scale(-1, 1);
    A.draw(ctx, e.sp, e.vis, g.t, { seed: e.seed, blink: e.blink, walk: e.walking && e.vis.sky < 0.5, talk: e.talk, arms: e.arms, mood: e.mood, look: e.look, horn: e.horn, ground: e.vis.sky > 0.4 ? air / (e.scl * z) : 0, flood: e.flood, sub: e.sub, droop: e.droop, mineCol: e.owner === 'giant' ? '#8fb35c' : SPK[e.owner], tilt: e.tilt }); ctx.restore();
  }
  function drawHalo(h) {
    const a = clamp((g.t - h.t0) * 6, 0, 1) * (h.off ? clamp(1 - (g.t - h.off) * 4, 0, 1) : 1); if (a <= 0) return; const e = h.e; let x, y, rx, ry;
    if (e.sp === 'giant') { x = g.giant.x; y = g.giant.y - 6; rx = 272 * g.giant.scale; ry = 224 * g.giant.scale; } else { const z = zf(e), B = A.P[e.sp].bb;[x, y] = g.midOf(e); rx = Math.min(B[2], 330) / 2 * e.scl * z + 16; ry = Math.min(B[3], 230) / 2 * e.scl * z + 14; if (e.sp === 'cliff') { x = 1075; y = 392; rx = 220; ry = 118; } }
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; const gr = ctx.createRadialGradient(0, 0, Math.min(rx, ry) * 0.6, 0, 0, Math.max(rx, ry) * 1.12); gr.addColorStop(0, 'rgba(255,226,140,0)'); gr.addColorStop(0.75, `rgba(255,226,140,${h.lock ? 0.34 : 0.2})`); gr.addColorStop(1, 'rgba(255,226,140,0)'); ctx.fillStyle = gr; E(ctx, 0, 0, rx * 1.12, ry * 1.12); ctx.fill();
    ctx.rotate(0); ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.strokeStyle = i ? (h.lock ? '#ffd35c' : '#ffe9ab') : 'rgba(110,66,30,.5)'; ctx.lineWidth = (h.lock ? 5 : 3.6) + (i ? 0 : 3); ctx.setLineDash(h.lock ? [] : [13, 11]); ctx.lineDashOffset = -g.t * 34; E(ctx, 0, 0, rx * lerp(1.25, 1, a), ry * lerp(1.25, 1, a)); ctx.stroke(); } ctx.restore();
  }
  function tunePts(w) { const tot = w.tune.reduce((a, n) => a + n[1], 0); let t = 0; const o = []; w.tune.forEach(n => { o.push([(t + n[1] * 0.28) / tot, n[0]], [(t + n[1] * 0.78) / tot, n[0]]); t += n[1]; }); return o; }
  function tuneAt(w, u) { const P = w.tp || (w.tp = tunePts(w)); if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u <= P[i][0]) { const k = (u - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return lerp(P[i - 1][1], P[i][1], k * k * (3 - 2 * k)); } return P[P.length - 1][1]; }
  g.tuneAt = tuneAt;
  function drawRibbon(r) {
    const p = r.t / r.d, N = 26, x0 = r.x, y0 = r.y, x1 = r.to[0], y1 = r.to[1], mx = lerp(x0, x1, 0.4), my = Math.min(y0, y1) - 90; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pt = u => { const q = clamp(u, 0, 1), a = (1 - q) * (1 - q), b = 2 * q * (1 - q), c = q * q; return [a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1]; }; const head = lerp(0, 1.45, p), len = 0.45; for (let k = 0; k < 2; k++) { ctx.beginPath(); let on = false; for (let i = 0; i <= N; i++) { const s = i / N, u = head - len * (1 - s); if (u < 0 || u > 1) continue; const q = pt(u); const yy = q[1] - (tuneAt(r.w, s) - 4) * 3.2 * Math.sin(Math.min(1, u * 5) * Math.PI / 2); on ? ctx.lineTo(q[0], yy) : ctx.moveTo(q[0], yy); on = true; } ctx.strokeStyle = k ? css(r.c) : css(r.e, 0.85); ctx.lineWidth = k ? 6.5 : 11; ctx.stroke(); } ctx.restore();
  }
  function drawContour(c, w, x, y, wd, h, col, lw) { c.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, yy = y - (tuneAt(w, u) - 4.5) / 9.5 * h * 0.5; i ? c.lineTo(x + u * wd, yy) : c.moveTo(x + u * wd, yy); } c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  g.drawContour = drawContour;
  const FONT = '"Noto Sans KR","Nanum Gothic","Malgun Gothic","Apple SD Gothic Neo","UD Digi Kyokasho NK-B","UD デジタル 教科書体 NK-B","UD Digi Kyokasho NP-B","Klee One","YuKyokasho","Hiragino Maru Gothic ProN","Yu Gothic UI",sans-serif'; g.FONT = FONT;
  function paper(x, y, w, h, r, tail, col) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (tail && tail[2]) { ctx.moveTo(tail[0] - 9, y + 1); ctx.lineTo(tail[0], y - 13); ctx.lineTo(tail[0] + 9, y + 1); } else if (tail) { ctx.moveTo(tail[0] - 9, y + h - 1); ctx.lineTo(tail[0] + (tail[1] || 0), y + h + 14); ctx.lineTo(tail[0] + 9, y + h - 1); } ctx.save(); ctx.shadowColor = 'rgba(40,24,40,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillStyle = col || '#fff8e6'; ctx.fill(); ctx.restore();
  }
  function drawBubble() {
    const B = g.bubble; if (!B) return; const e = ent(B.who); if (!e) return; const a = B.end ? clamp(1 - (g.t - B.end) / 0.35, 0, 1) : clamp((g.t - B.t0) * 7, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.font = `23px ${FONT}`; const ws = B.tokens.map(id => Math.max(44, ctx.measureText(L.WORDS[id].kana).width + 16)), W = ws.reduce((p, q) => p + q, 0) + 22; let hx, hy; if (e.sp === 'giant') { [hx, hy] = g.sayPos || [g.giant.x + 210, g.giant.y - 90]; } else[hx, hy] = g.headOf(e);
    let y = clamp(hy - 82, 44, 420); const under = hy < 118 && e.sp !== 'giant'; if (under) y = Math.max(96, g.midOf(e)[1] + (e.vy - g.midOf(e)[1]) + 22); let x = clamp(hx - W / 2, 10, 1270 - W); [x, y] = Otehon.avoid(x, y, W, 56); paper(x, y, W, 56, 14, [clamp(hx, x + 22, x + W - 22), 0, under]); let cx = x + 11; const col = SPK[B.who] || '#5a4030'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    B.tokens.forEach((id, i) => { const on = i <= B.cur, now = i === B.cur; if (now) { ctx.fillStyle = 'rgba(255,205,96,.55)'; ctx.beginPath(); ctx.roundRect(cx + 2, y + 5, ws[i] - 4, 46, 9); ctx.fill(); } ctx.fillStyle = on ? '#43302f' : 'rgba(67,48,47,.28)'; ctx.fillText(L.WORDS[id].kana, cx + ws[i] / 2, y + 30); drawContour(ctx, L.WORDS[id], cx + 9, y + 42, ws[i] - 18, 11, on ? col : 'rgba(120,90,80,.25)', 2.8); cx += ws[i]; }); ctx.restore();
  }
  function drawWishes() {
    g.wishes.forEach(q => {
      const e = ent(q.by); if (!e || e.ghost || q.hide) return; const [hx, hy] = g.headOf(e); if (g.bubble && g.bubble.who === q.by) return;
      if (q.k > 0.03) { const w = 118, h = 88, y0 = clamp(hy - h - 24 + (q.dy || 0), 40, 400), [x, y1] = Otehon.avoid(clamp(hx - w / 2 + (q.dx || 0), 8, 1272 - w), y0, w, h), y = y1 + Math.sin(g.t * 1.7 + e.seed) * 3; ctx.save(); ctx.translate(x + w / 2, y + h); ctx.scale(q.k, q.k); ctx.translate(-x - w / 2, -y - h); ctx.fillStyle = 'rgba(255,250,234,.96)'; E(ctx, lerp(hx, x + w / 2, 0.25), y + h + 14, 4, 4); ctx.fill(); E(ctx, lerp(hx, x + w / 2, 0.55), y + h + 5, 6.5, 6); ctx.fill(); ctx.save(); ctx.shadowColor = 'rgba(40,24,40,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; A.blob(ctx, [[x, y + h * 0.5], [x + 8, y + 10], [x + w * 0.5, y], [x + w - 8, y + 10], [x + w, y + h * 0.5], [x + w - 8, y + h - 8], [x + w * 0.5, y + h], [x + 8, y + h - 8]]); ctx.fill(); ctx.restore(); ctx.save(); A.blob(ctx, [[x + 4, y + h * 0.5], [x + 12, y + 14], [x + w * 0.5, y + 4], [x + w - 12, y + 14], [x + w - 4, y + h * 0.5], [x + w - 12, y + h - 12], [x + w * 0.5, y + h - 4], [x + 12, y + h - 12]]); ctx.clip(); A.thumb(ctx, q.pic, x + 4, y + 4, w - 8, h - 8, g.t, { noGlow: false }); ctx.restore(); if (q.ok) { const u = clamp((g.t - q.t) * 5, 0, 1), s = lerp(1.7, 1, u); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = u; ctx.strokeStyle = '#e0503f'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 30, -1.2, 5.3); ctx.stroke(); ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 37, Math.sin(a) * 37, 9, a - 1.5, a + 1.5); ctx.stroke(); } } ctx.restore(); }
    });
  }
  function drawFx() {
    g.fx.forEach(f => {
      const k = f.t / f.d; ctx.save();
      if (f.k === 'puff') { ctx.fillStyle = css(f.c, 0.85 * (1 - k)); E(ctx, f.x, f.y, f.r * (0.6 + k), f.r * (0.6 + k)); ctx.fill(); }
      else if (f.k === 'star') { ctx.translate(f.x, f.y); ctx.rotate(f.t * 4); ctx.fillStyle = css(f.c, 1 - k); ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? f.r * 0.4 : f.r * 1.5, a = i / 8 * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
      else if (f.k === 'ring') { ctx.strokeStyle = `rgba(255,240,190,${1 - k})`; ctx.lineWidth = 4; E(ctx, f.x, f.y, f.r * (0.8 + k * 0.4), f.r * 0.8 * (0.8 + k * 0.4)); ctx.stroke(); }
      else if (f.k === 'wave') { ctx.strokeStyle = `rgba(255,240,196,${0.8 * (1 - k)})`; for (let i = 0; i < 3; i++) { ctx.lineWidth = 9 - i * 2.6; const r = Math.max(0, k * 900 - i * 46); E(ctx, f.x, f.y + 40, r, r * 0.56); ctx.stroke(); } }
      else if (f.k === 'peb') { ctx.fillStyle = `rgba(116,104,112,${1 - Math.max(0, k - 0.7) * 3})`; E(ctx, f.x, Math.min(f.y, 520), f.r, f.r * 0.8); ctx.fill(); }
      else if (f.k === 'birdlet') { ctx.strokeStyle = `rgba(60,50,70,${1 - k})`; ctx.lineWidth = 2.6; const w = Math.sin(f.t * 18 + f.x) * 6; ctx.beginPath(); ctx.moveTo(f.x - 9, f.y - w); ctx.quadraticCurveTo(f.x - 3, f.y - 2, f.x, f.y); ctx.quadraticCurveTo(f.x + 3, f.y - 2, f.x + 9, f.y - w); ctx.stroke(); }
      else if (f.k === 'dots' || f.k === 'none') { const a = clamp(f.t * 7, 0, 1) * clamp((f.d - f.t) * 5, 0, 1); ctx.globalAlpha = a; paper(f.x - 40, f.y - 28, 80, 52, 20, [f.x + (f.k === 'none' ? -14 : 14), f.k === 'none' ? -16 : 16]); if (f.k === 'dots') for (let i = 0; i < 3; i++) { ctx.fillStyle = '#6d5046'; E(ctx, f.x - 18 + i * 18, f.y - 2 - Math.max(0, Math.sin(f.t * 7 - i * 0.8)) * 7, 4.6, 4.6); ctx.fill(); } else { ctx.fillStyle = '#6d5046'; ctx.font = `34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('？', f.x, f.y + 10); } }
      else if (f.k === 'swirl') { ctx.strokeStyle = `rgba(255,246,216,${1 - k})`; ctx.lineWidth = 6; ctx.lineCap = 'round';[-79, 79].forEach(s => { ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.36 + f.t * 9, r = i * 0.95; ctx.lineTo(f.x + s + Math.cos(a) * r, f.y + 2 + Math.sin(a) * r); } ctx.stroke(); }); }
      else if (f.k === 'heart') { const s = 1 + k * 0.4; ctx.translate(f.x, f.y - k * 34); ctx.scale(s, s); ctx.globalAlpha = 1 - k * k; ctx.fillStyle = '#e8705f'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-18, -4, -9, -17, 0, -7); ctx.bezierCurveTo(9, -17, 18, -4, 0, 8); ctx.fill(); }
      ctx.restore();
    });
  }
  let dcv = null, dx = null;
  function drawDark() {
    if (g.dark < 0.02) return; if (!dcv) { dcv = document.createElement('canvas'); dcv.width = 640; dcv.height = 360; dx = dcv.getContext('2d'); } dx.setTransform(0.5, 0, 0, 0.5, 0, 0); dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, 1280, 720); dx.fillStyle = `rgba(12,14,44,${g.dark})`; dx.fillRect(0, 0, 1280, 720); dx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const q = dx.createRadialGradient(x, y, r * 0.1, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(0.6, `rgba(0,0,0,${a * 0.72})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dx.fillStyle = q; dx.beginPath(); dx.arc(x, y, r, 0, TAU); dx.fill(); };
    g.w.ents.forEach(e => { const l = e.vis.light; if (l < 0.02 || e.ghost) return; let r = (Wd.lightR(Object.assign({}, e, { a: { light: true } })) || 200) * (g.w.zoom || 1); const [x, y] = g.midOf(e); if (e.sp === 'giant') { hole(g.giant.x, g.giant.y, 620, 0.9 * l); return; } if (e.vis.sky > 0.5) { hole(x, y, r * 1.9, 0.85 * l); dx.save(); dx.translate(x, 470); dx.scale(2.4, 0.62); hole(0, 0, r * 1.1, 0.75 * l); dx.restore(); } else hole(x, y, r * 1.12, 0.98 * l); });
    const me = ent('me'); if (me && !me.ghost) hole(me.vx, me.vy - 40, 74, 0.4); g.halos.forEach(h => { if (h.e.sp !== 'giant') { const m = g.midOf(h.e); hole(m[0], m[1], 110, 0.35); } }); hole(g.giant.x, g.giant.y, 330, 0.34); g.giant.hands.forEach(h => { if (h.reach > 0.05) { const k = g.giant.scale / 0.92; hole(h.x, h.y - 30 * k, 150 * k, 0.62 * h.reach); hole(h.x + h.side * 90 * k, h.y - 90 * k, 150 * k, 0.4 * h.reach); } }); if (g.sc.glow) g.sc.glow(g, hole);
    ctx.drawImage(dcv, 0, 0, 1280, 720);
  }
  function render() {
    if (!g.w || !g.bg) return; const s = cv.width / 1280; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.globalAlpha = 1; const G0 = g.giant, w = g.w; ctx.save(); if (g.shakeT > 0) { const a = g.shakeA * Math.min(1, g.shakeT * 2); ctx.translate(Math.sin(g.t * 61) * a, Math.cos(g.t * 53) * a * 0.7); }
    const lay = k => { ctx.drawImage(g.bg[k], 0, 0, 1280, 720); if (g.bg2) { ctx.save(); ctx.globalAlpha = g.bgMix; ctx.drawImage(g.bg2[k], 0, 0, 1280, 720); ctx.restore(); } };
    lay('back'); if (g.sc.drawBehind) g.sc.drawBehind(g, ctx); Gi.drawBack(ctx, G0, g.t); if (g.sc.drawMid) g.sc.drawMid(g, ctx); lay('front'); Gi.drawRest(ctx, G0, g.t, g.bg.ridge); if (g.sc.drawFrontLow) g.sc.drawFrontLow(g, ctx);
    const F = w.ents.filter(e => Wd.SPECIES[e.sp].fixed && e.sp !== 'peak'), O = w.ents.filter(e => !Wd.SPECIES[e.sp].fixed && e.sp !== 'giant').sort((a, b) => (b.a.sky - a.a.sky) || (a.y - b.y) || (a.sp === 'me' ? 1 : 0) - (b.sp === 'me' ? 1 : 0)); F.forEach(e => drawEnt(e)); O.forEach(e => drawEnt(e)); if (g.sc.drawFront) g.sc.drawFront(g, ctx);
    Gi.drawFront(ctx, G0, g.t); if (g.dark > 0.02) drawDark(); g.halos.forEach(drawHalo); g.ribbons.forEach(drawRibbon); drawFx(); ctx.restore(); if (!g.noWish) drawWishes(); drawBubble(); if (g.sc.overlay) g.sc.overlay(g, ctx);
  }
  g.drawEnt = drawEnt; g.ctx = ctx; g.SPK = SPK;

  // ---- 保存 ----
  const KEY = 'opw58-nee-botam-v1';
  // g.saved は「つづきから」の行き先。進むたびに覚えなおす（表紙と あそび野では、直前の章のまま）
  g.save = () => { if (g.noSave || !g.scene) return; if (!g.title && g.scene !== 'field') g.saved = { scene: g.scene, phase: g.phase }; const at = g.saved || {}; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, scene: at.scene, phase: at.phase || 0, known: g.known, memo: g.memo, log: g.log.slice(-90), sk: g.sk, opt: g.opt, cleared: g.cleared, ends: g.ends, seen: g.seen, spoken: g.spoken, plaza: g.plaza || null, peak: g.peakState || null, look: g.look || null, gwish: g.gwish || 0, ex: g.ex })); } catch (e) { } };
  // v1.1.0 までは、表紙へもどると行き先が消えたり古くなったりした。見た章の記録（seen の is10〜is70）のほうが先なら、そちらへ
  const place = d => { const far = Object.keys(d.seen || {}).filter(k => /^is[1-7]\d$/.test(k)).sort().pop(); return far && far > 'i' + (d.scene || '') + (d.phase || 0) ? { scene: far.slice(1, 3), phase: +far[3] } : { scene: d.scene, phase: d.phase }; };
  g.load = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d || d.v !== 1) return null; g.saved = place(d); ['known', 'memo', 'log', 'sk', 'cleared', 'ends', 'seen', 'spoken', 'plaza', 'gwish'].forEach(k => { if (d[k] !== undefined && d[k] !== null) g[k] = d[k]; }); g.peakState = d.peak; g.look = d.look || null; Object.assign(g.opt, d.opt || {}); Otehon.restore(d); return d; } catch (e) { return null; } };
  g.resetProgress = () => { g.known = []; g.log = []; g.memo = {}; g.seen = {}; g.spoken = 0; g.plaza = null; g.peakState = null; g.saved = null; g.look = null; g.ex = Otehon.fresh(); };

  // ---- 画面の大きさ・ループ ----
  function fit() {
    const k = Math.min(innerWidth / 1280, innerHeight / 720), root = document.getElementById('root'); root.style.transform = `translate(-50%,-50%) scale(${k})`; const dpr = Math.min(window.devicePixelRatio || 1, 2), s = clamp(k * dpr, 0.75, 2), w = Math.round(1280 * s), h = Math.round(720 * s); if (cv.width !== w) { cv.width = w; cv.height = h; if (g.bgName) g.setBG(g.bgName); }
  }
  addEventListener('resize', fit); g.fit = fit;
  let last = 0; g.hold = false;
  g.step = (n, dt, quiet) => { for (let i = 0; i < n; i++) update(dt || 1 / 60); if (!quiet) render(); };
  function frame(now) { requestAnimationFrame(frame); if (g.hold) return; let dt = clamp((now - last) / 1000, 0, 0.05); last = now; try { const k = g.speed; for (let i = 0; i < Math.ceil(k); i++) update(dt * k / Math.ceil(k)); render(); } catch (e) { if (!g.err) { g.err = e; console.error(e); } } }
  g.boot = () => { fit(); const d = g.load(); S.st.bgm = g.opt.bgm; S.st.sfx = g.opt.sfx; S.st.mute = g.opt.mute; UI.init(g); g.start('title'); requestAnimationFrame(frame); };
})();
