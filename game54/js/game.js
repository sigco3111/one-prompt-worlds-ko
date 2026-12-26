/* 月まで、みずきり ― 進行（ねらう → 投げる → 跳ねる → 渡る） */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World, S = MK.Sim, R = MK.R, Md = MK.Models, Sc = MK.Scene, Fx = MK.Fx;
  const A = () => MK.Audio, U = () => MK.UI;
  const SAVE = 'mk54_save_v1', OPT = 'mk54_opt_v1';

  const g = MK.Game = {
    mode: 'boot', t: 0, speed: 1, st: W.newState(), owned: ['flat'], hand: [], sel: 0, roads: [], live: [], cur: null,
    base: 'start', water: null, aimH: 0, pitch: 0, power: 0, charging: false, flight: null, wheelA: 0,
    hare: { x: 0, y: 1, z: 0, h: 0, pose: {}, hold: null, hop: null }, talker: null,
    stats: { throws: 0, skips: 0, bestN: 0, bestD: 0, bestS: 0, back: 0, time: 0, one: 0 }, seen: {}, done: false,
    opt: { bgm: .7, sfx: .8, mute: false, flash: true, sens: 1, inv: false }
  };
  const inp = g.inp = { down: false, press: false, mx: 0, my: 0, dx: 0, nx: 0, L: false, R: false, key: {} };

  /* ---- 保存 ---- */
  g.save = function () {
    try { localStorage.setItem(SAVE, JSON.stringify({ v: 1, st: g.st, owned: g.owned, roads: g.roads, base: g.base, stats: g.stats, seen: g.seen, done: g.done, aimH: +g.aimH.toFixed(3) })); } catch (e) { /* 保存できない環境でも遊べる */ }
  };
  g.hasSave = () => { try { const d = JSON.parse(localStorage.getItem(SAVE)); return !!d && d.v === 1 && !!W.byId[d.base]; } catch (e) { return false; } };
  g.load = function () {
    try { const d = JSON.parse(localStorage.getItem(SAVE)); if (!d || d.v !== 1 || !W.byId[d.base]) return false; Object.assign(g, { st: Object.assign(W.newState(), d.st), owned: d.owned, roads: d.roads || [], base: d.base, stats: Object.assign(g.stats, d.stats), seen: d.seen || {}, done: !!d.done, aimH: d.aimH || 0 }); return true; } catch (e) { return false; }
  };
  g.wipe = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* なし */ } };
  g.saveOpt = () => { try { localStorage.setItem(OPT, JSON.stringify(g.opt)); } catch (e) { /* なし */ } };
  try { Object.assign(g.opt, JSON.parse(localStorage.getItem(OPT)) || {}); } catch (e) { /* 初期設定のまま */ }

  /* ---- 台本（コルーチン） ---- */
  let co = null;
  g.play = function (gen) { co = { g: gen, wait: 0, cond: null }; };
  g.busy = () => !!co;
  function runCo(dt) {
    let guard = 0;
    while (co && guard++ < 50) {
      if (co.cond) { if (!co.cond(dt)) return; co.cond = null; } else if (co.wait > 0) { co.wait -= dt * (g.skipHeld ? 4 : 1); if (co.wait > 0) return; }
      const c = co, r = c.g.next(); if (co !== c) return; if (r.done) { co = null; return; }
      if (typeof r.value === 'function') c.cond = r.value; else c.wait = r.value || 0; dt = 0;
    }
  }
  const tween = g.tween = (d, f) => { let t = 0; return dt => { t += dt * (g.skipHeld ? 3.5 : 1); f(Math.min(1, t / d), dt); return t >= d; }; };

  /* ---- 場所 ---- */
  g.landOf = () => W.byId[g.base];
  g.landC = o => Sc.landXf(o, g.st);
  g.standAt = function (o, h) { const c = g.landC(o), r = Md.shoreR(o), lx = M.dirX(h) * r, lz = M.dirZ(h) * r; return { x: c.x + lx, y: c.y + Math.max(.15, Md.ground(o, lx, lz)), z: c.z + lz }; };
  g.refill = function () { g.hand = g.owned.map(k => ({ k, used: false })); g.sel = Math.max(0, g.owned.indexOf(g.pref));      // 選んでいた石のまま
    U().hand(); };
  g.left = () => g.hand.filter(s => !s.used).length;
  function pickNext() { if (g.hand[g.sel] && !g.hand[g.sel].used) return; const i = g.hand.findIndex(s => !s.used); g.sel = i < 0 ? 0 : i; }
  g.select = function (i) { if (!g.hand[i] || g.hand[i].used || g.mode !== 'aim') return; if (g.sel !== i) A().ui(1); g.sel = i; g.pref = g.hand[i].k; g.hare.hold = g.hand[i].k; g.prevKey = ''; U().hand(true); };

  g.toAim = function (h) {
    g.mode = 'aim'; g.charging = false; g.power = 0; if (h !== undefined) g.aimH = h; pickNext(); g.hare.hold = g.hand[g.sel] ? g.hand[g.sel].k : null; g.pitch = 0; g.prevKey = ''; g.flight = null; g.aimT = 0; g.edgeOk = false;      // 石を曲げた手のまま端にいても、勝手に回りださない
    U().mode('aim'); U().hand();
  };

  /* 次に向かうと良さそうな方角：眠った灯のうち近いもの（北を少し優先） */
  g.suggestH = function (from) {
    let best = null, bs = 1e9; const c = from || g.hare, full = W.litCount(g.st) >= W.FULL;
    for (const o of W.lamps) if (!g.st.lit[o.id]) { const p = W.pos(o, g.st), d = M.dist(p.x, p.z, c.x, c.z), s = d - (c.z - p.z) * .25; if (s < bs) { bs = s; best = p; } }
    if (full) best = W.byId.cape; if (!best) return 0; return M.heading(best.x - c.x, best.z - c.z);
  };

  /* ---- 投げる ---- */
  g.throwStone = function (power) {
    const s = g.hand[g.sel]; if (!s || s.used) return; s.used = true;
    const h = g.hare; g.charging = false; g.mode = 'flight'; g.stats.throws++;
    if (!g.cur) g.cur = { pts: [], throws: 0, from: g.base }; g.cur.throws++;
    const F = g.flight = S.launch({ x: h.x, z: h.z, h: g.aimH, power, stone: s.k, st: g.st, from: g.water ? null : g.base });
    F.y = Math.max(1.15, h.y + .7); F.spin = 0; F.ax = h.x; F.az = h.z;
    h.hold = null; h.throwT = 0; g.camH = g.aimH; g.acc = 0; inp.nx = inp.mx; inp.press = false; inp.stop = false; g.flyT = 0; Fx.trail.length = 0; g.count = 0;
    A().throwStone(power, s.k); U().mode('flight'); U().hand(); U().count(0);
  };

  const GOLD = [1, .84, .48], PALE = [.62, .84, 1], WHITE = [.86, .94, 1];
  function onEvent(F, e) {
    const near = e.x !== undefined;
    switch (e.type) {
      case 'skip': {
        g.count = e.n; g.stats.skips++; const gr = e.grade, col = gr === 2 ? GOLD : gr === 1 ? [.75, .95, .95] : WHITE;
        g.live.push({ x: e.x, z: e.z, t: 0, s: gr === 2 ? 1.12 : .9, g: gr === 2, hit: 0 });
        Fx.splash(e.x, e.z, F.h, .35 + gr * .28 + (F.kind === 'black' ? .8 : 0)); Fx.ripple(e.x, e.z, 5 + gr * 2, col, 1.7, .5 + gr * .15);
        if (e.kind === 'lily') { Fx.burst(e.x, .5, e.z, 14, 5, [[.7, .95, .5], [1, .75, .82]], { up: 3, g: 6, size: .12, k: 4, add: .8 }); A().lily(e.n); U().pop('연잎!'); g.kick = .5; }
        else if (e.kind === 'current') { A().skip(e.n, gr, e.streak); A().whoosh(.5); U().pop(Math.abs(e.push) > .2 ? `흐름에 밀려, ${e.push > 0 ? '오른쪽' : '왼쪽'}으로` : '흐름을 탔다'); }
        else if (e.kind === 'ice') { A().skip(e.n, gr, e.streak, F.kind); if ((g.seen.ice || 0) < 4) { g.seen.ice = (g.seen.ice || 0) + 1; U().pop('얼음 위를 미끄러진다 ― 누르면 튄다'); } }
        else A().skip(e.n, gr, e.streak, F.kind);
        if (gr) gradeFx(F, e.x, e.z, gr, e.streak); U().count(e.n, gr); break;
      }
      case 'grade': { const l = g.live[g.live.length - 1]; if (l) { l.g = e.grade === 2; l.s = e.grade === 2 ? 1.12 : .95; } gradeFx(F, e.x, e.z, e.grade, e.streak); A().late(e.n, e.grade, e.streak); U().count(e.n, e.grade); break; }
      case 'early': U().early('빠르게'); break;
      case 'tooLate': U().early('느리게'); break;
      case 'under': U().pop('등롱은 더 위 ― 높이 튀면 닿는다'); break;
      case 'aura': A().aura(); U().pop('달빛을 둘렀다!', 'gold'); Fx.burst(e.x, 1, e.z, 26, 9, [GOLD, WHITE], { life: 1, size: .2 }); fishJump(F); g.kick = 1; break;
      case 'runout': A().runout(); Fx.splash(e.x, e.z, F.h, .3); break;
      case 'runSkip': g.count = e.n; g.live.push({ x: e.x, z: e.z, t: 0, s: .62, g: false, hit: 0 }); Fx.ripple(e.x, e.z, 2.4, WHITE, 1, .4); Fx.splash(e.x, e.z, F.h, .05); A().run(e.n, e.i); U().count(e.n, 0); break;
      case 'drop': Fx.burst(e.d.x, e.d.y, e.d.z, 8, 4, GOLD, { size: .13, life: .6 }); A().drop(e.c); break;
      case 'gate': Fx.burst(e.x, 3, e.z, 40, 11, [GOLD, [1, .6, .4]], { life: 1.2, size: .22 }); Fx.ripple(e.x, e.z, 14, GOLD, 1.4, .8); A().gate(); U().pop('도리이를 지났다!', 'gold'); g.kick = 1; break;
      case 'float': { const f = e.f; Fx.burst(f.x, 1.6 + f.y, f.z, 18, 6, [GOLD, [1, .6, .35]], { up: 2, size: .18 }); Fx.glint(f.x, 1.6 + f.y, f.z, 4, GOLD, .45); if (!f.y) Fx.ripple(f.x, f.z, 8, GOLD, 1.2, .7); A().float(e.of - e.left); Sc.floatT[f.i] = g.t; g.kick = Math.max(g.kick || 0, .5); if (e.left) { U().pop(`뜬 등롱　${e.of - e.left} / ${e.of}` + (g.seen.fl ? '' : '　모이면 불 하나만큼')); } break; }
      case 'group': Sc.rise[e.G.id] = g.t; A().group(W.litCount(g.st)); g.seen.fl = 1; W.litCount(g.st) === W.FULL && !g.seen.full ? U().pop('달이 가득 찼다', 'big') : U().pop('등롱이 달로 올라간다 ― 불 하나', 'gold'); U().moon(true); R.env.pulse = .8; g.kick = 1; e.G.f.forEach(f => Fx.burst(f.x, 2 + f.y, f.z, 16, 7, [GOLD, [1, .95, .8]], { up: 4, life: 1.3, size: .2 })); break;
      case 'reed': A().reed(); Fx.burst(e.x, 1.4, e.z, e.cut ? 26 : 10, 5, [[.6, .8, .5], [.8, .9, .6]], { up: 2, g: 7, size: .12, k: 4, add: .9 }); U().pop(e.cut ? '갈대를 베어 냈다' : '갈대에 닿았다', e.cut ? '' : 'dim'); break;
      case 'bump': A().rock(); Fx.burst(e.x, e.y + .3, e.z, 12, 5, [[.8, .85, .95]], { g: 9, size: .1, k: 1 }); U().pop('바위에 부딪혔다', 'dim'); g.shake = .35; break;
      case 'smash': A().smash(); Fx.burst(e.r.x, 1.6, e.r.z, 34, 9, [[.55, .6, .7], [.4, .44, .55], [1, .85, .5]], { up: 5, g: 14, size: .3, k: 1, add: .9, life: 1.1 }); Fx.ripple(e.r.x, e.r.z, 12, WHITE, 1.3, .7); U().pop('바위를 부쉈다!', 'gold'); g.kick = 1; g.shake = .4; break;
      case 'whirlIn': A().whirl(true); g.live.push({ x: e.x, z: e.z, t: 0, s: 1, g: false, hit: 0 }); U().pop('소용돌이를 탔다 ― 누르면 뛰쳐나온다'); break;
      case 'whirlOut': A().whirl(false); A().whoosh(1); Fx.splash(e.x, e.z, F.h, 1.1); Fx.ripple(e.x, e.z, 12, PALE, 1.2, .7); g.live.push({ x: e.x, z: e.z, t: 0, s: 1, g: true, hit: 0 }); g.kick = .8; break;
      case 'iceStep': g.count = e.n; g.live.push({ x: e.x, z: e.z, t: 0, s: .9, g: false, hit: 0 }); A().ice(e.n); Fx.burst(e.x, .2, e.z, 5, 3, [[.8, .95, 1]], { up: 1, g: 5, size: .09 }); U().count(e.n, 0); break;
      case 'iceOut': A().whoosh(.4); break;
      case 'mist': U().pop('안개가 짙다…… 호수 끝이다', 'dim'); break;
    }
    if (near) { /* 位置つきの出来事は上で処理済み */ }
  }
  function gradeFx(F, x, z, gr, streak) {
    if (gr === 2) { Fx.ripple(x, z, 7.5, GOLD, .9, .9, 1); Fx.burst(x, .4, z, 10 + Math.min(14, streak * 2), 6, [GOLD, [1, .95, .8]], { up: 2.4, g: 4, size: .15, life: .7 }); Fx.glint(x, .7, z, 2.4 + Math.min(2, streak * .25), GOLD, .35); g.kick = Math.max(g.kick || 0, .35); g.stats.bestS = Math.max(g.stats.bestS, streak); U().grade(streak); }
    else if (gr === 1) { Fx.burst(x, .3, z, 5, 4, [PALE], { up: 1.6, g: 4, size: .11, life: .5 }); U().grade(0); }
  }
  function fishJump(F) { const n = 7; for (let i = 0; i < n; i++) g.fish.push({ t: -i * .09, x: F.x + M.dirX(F.h) * (17 + i * 5) + M.dirX(F.h + 1.57) * (i % 2 ? 6 : -6), z: F.z + M.dirZ(F.h) * (17 + i * 5) + M.dirZ(F.h + 1.57) * (i % 2 ? 6 : -6), h: F.h + (i % 2 ? -.5 : .5) }); }
  g.fish = [];

  function endFlight(F) {
    const land = F.over === 'land' ? F.ev.find(e => e.type === 'land') || F.landEv : null, L = land && land.land; g.landEdge = land && land.edge;
    g.stats.bestN = Math.max(g.stats.bestN, F.n); g.stats.bestD = Math.max(g.stats.bestD, Math.round(F.dist)); g.stats.bestS = Math.max(g.stats.bestS, F.best);
    F.landTo = L || null; const cs = F.pts.map(p => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]);
    if (L) { A().landStone(); Fx.burst(F.x, F.y + .3, F.z, 14, 4, [[.9, .86, .7]], { g: 9, up: 2, size: .1, k: 1 }); if (g.landEdge && F.run > 0) U().pop('간신히 닿았다!', 'gold'); }
    else { A().sink(); Fx.ripple(F.x, F.z, 6, PALE, 2.2, .6); }
    if (F.n > g.count) { g.count = F.n; if (!L) g.live.push({ x: F.x, z: F.z, t: 0, s: .8, g: false, hit: 0 }); U().count(F.n, 0); }
    U().result(F.n, Math.round(F.dist), F.best); g.mode = 'cross'; U().mode('cross'); g.play(cross(F, cs, L));
  }

  /* うさぎが蓮を渡る */
  function* cross(F, cs, L) {
    const h = g.hare, path = [{ x: h.x, y: h.y, z: h.z }]; cs.forEach(p => path.push({ x: p[0], y: .42, z: p[1] }));
    g.cur.pts.push(...cs);
    if (L) { const c = g.landC(L), a = M.heading(F.x - c.x, F.z - c.z), q = g.standAt(L, a); path.push(q); }
    else if (!cs.length) path.push({ x: F.x, y: .42, z: F.z }), g.cur.pts.push([F.x, F.z]), g.live.push({ x: F.x, z: F.z, t: 0, s: .8, g: false, hit: 0 });
    const seg = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = M.dist(path[i].x, path[i].z, path[i - 1].x, path[i - 1].z), T = M.clamp(d / 92, .075, .27); seg.push({ d, T }); tot += T; }
    const lim = 1.15 + Math.min(1.5, F.dist * .0055), k = tot > lim ? lim / tot : 1; seg.forEach(s => s.T *= k);
    yield .16;
    // いったん引いて、できた道を見わたす
    const e0 = R.cam.eye.slice(), a0 = R.cam.at.slice(), dir = M.heading(path[path.length - 1].x - h.x, path[path.length - 1].z - h.z), dx = M.dirX(dir), dz = M.dirZ(dir);
    const back = Math.min(1, F.dist / 90); g.camFree = true;
    const e1 = [h.x - dx * (9 + 3 * back), h.y + 4.5 + 3.5 * back, h.z - dz * (9 + 3 * back)], a1 = [h.x + dx * 20, .5, h.z + dz * 20];
    yield tween(.30 + .22 * back, u => { const q = M.easeIO(u); for (let i = 0; i < 3; i++) { R.cam.eye[i] = M.lerp(e0[i], e1[i], q) + (i === 1 ? Math.sin(q * Math.PI) * 6 * back : 0); R.cam.at[i] = M.lerp(a0[i], a1[i], q); } R.cam.fov = M.lerp(R.cam.fov, .86, q); });
    let off = g.live.length - cs.length; if (off < 0) off = 0; let ch = dir;
    for (let i = 0; i < seg.length; i++) {
      const p = path[i], q = path[i + 1], s = seg[i], hh = M.heading(q.x - p.x, q.z - p.z);
      yield tween(s.T, (u, dt) => {
        h.x = M.lerp(p.x, q.x, u); h.z = M.lerp(p.z, q.z, u); h.y = M.lerp(p.y, q.y, u) + Math.sin(u * Math.PI) * Math.min(4.2, .5 + s.d * .14); h.h = M.dampAng(h.h, hh, 20, dt);
        h.pose = { lean: u < .5 ? -.35 : .25, ears: u < .5 ? .7 : -.35, up: 0, foot: u < .5 ? -.7 : .5, wind: 1, sq: u > .9 ? .5 : -.25, arm: -.4 };
        ch = M.dampAng(ch, M.heading(q.x - h.x + dx * 6, q.z - h.z + dz * 6), 3, dt); const cx = M.dirX(ch), cz = M.dirZ(ch), D = 9 + 3 * back, kk = 1 - Math.exp(-9 * dt), te = [h.x - cx * D, 5.2 + 2.2 * back, h.z - cz * D], ta = [h.x + cx * 12, .8, h.z + cz * 12];
        for (let j = 0; j < 3; j++) { R.cam.eye[j] += (te[j] - R.cam.eye[j]) * kk; R.cam.at[j] += (ta[j] - R.cam.at[j]) * kk; }
      });
      const l = g.live[off + i]; if (l && i < cs.length) { l.hit = 1; Fx.ripple(l.x, l.z, 3, l.g ? GOLD : PALE, .8, .5); }
      if (i < cs.length) A().hop(i, cs.length); else A().thump();
    }
    h.pose = { sq: .8 }; g.camFree = false; g.camH = g.aimH = M.wrap(F.h);
    if (L) yield* g.reach(L, F); else yield* afloat();
  }

  /* 水の上（蓮）で止まった */
  function* afloat() {
    const h = g.hare; g.water = { x: h.x, z: h.z }; h.y = .42;
    if (yield* g.checkFull()) g.camFree = false;
    if (!g.left()) { yield* goBack(true); return; }
    g.toAim(g.aimH); U().relay(g.left());
  }
  /* 直前の島へ戻る */
  function* goBack(auto) {
    g.mode = 'back'; U().mode('back'); if (auto) { U().pop('돌이 떨어졌다', 'dim'); yield .55; } A().close(); g.stats.back++;
    g.live.forEach(l => l.out = 0); yield tween(.42, u => U().fade(u)); const o = g.landOf(); g.water = null; g.live.length = 0; g.cur = null; g.flight = null; const h = g.hare, p = g.standAt(o, g.aimH); Object.assign(h, p, { h: g.aimH, pose: {} }); g.camSnap = true; Fx.trail.length = 0; g.refill(); g.toAim(g.aimH); g.save();
    yield tween(.35, u => U().fade(1 - u)); U().backHint();
  }
  g.goBack = () => { if (g.mode === 'aim' && g.water && !g.busy()) { g.charging = false; g.play(goBack(false)); } };

  /* 道を湖に残す */
  g.commitRoad = function (L) {
    if (!g.cur || g.cur.pts.length === 0) { g.cur = null; g.live.length = 0; return; }
    const one = g.cur.throws === 1 && g.cur.from !== L.id; if (one) g.stats.one++;
    const a = g.cur.from, b = L.id, key = a < b ? a + '>' + b : b + '>' + a, same = g.roads.findIndex(r => r.k === key), road = { k: key, p: g.cur.pts.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]), g: one };
    g.newGold = one && a !== b && !(same >= 0 && g.roads[same].g);
    if (same >= 0) { if (one || !g.roads[same].g) g.roads[same] = road; } else g.roads.push(road);
    g.cur = null; g.live.length = 0;
  };

  /* ---- 毎フレーム：ねらう ---- */
  function aimPreview() {
    const s = g.hand[g.sel]; if (!s) return; const pw = g.charging ? g.power : 1, key = g.aimH.toFixed(3) + pw.toFixed(2) + s.k + g.hare.x.toFixed(1) + g.hare.z.toFixed(1);
    if (key !== g.prevKey) { g.prevKey = key; const F = S.launch({ x: g.hare.x, z: g.hare.z, h: g.aimH, power: pw, stone: s.k, st: Object.assign({}, g.st, { broken: Object.assign({}, g.st.broken), fl: Object.assign({}, g.st.fl), grp: {} }), from: g.water ? null : g.base }); F.y = Math.max(1.15, g.hare.y + .7); let k = 0, lx = F.x, lz = F.z; g.bend = []; while (F.phase === 'air' && F.pts.length < 3 && k++ < 700) { S.step(F, { steer: 0 }); if (g.st.current && Math.abs(M.wrap(F.h - g.aimH)) > .04 && M.dist(F.x, F.z, lx, lz) > 5) { lx = F.x; lz = F.z; g.bend.push([lx, lz, F.h]); } } g.prev = F.pts.slice(0, 3); }
    g.bend.forEach((p, i) => { const f = .55 + .45 * Math.sin(g.t * 5 - i * .9); R.dec.add(p[0], .07, p[1], 1.5, .45, .95, 1, .85 * f, 8, 0, 0, p[2]); });      // 流れにおされて曲がる先を、矢じりで見せる
    const a = g.charging ? .9 : .42; g.prev.forEach((p, i) => { R.dec.add(p.x, .05, p.z, 2.5, .80, .92, 1, a * (1 - i * .27), 6, .84, .18); if (g.charging) R.dec.add(p.x, .05, p.z, 1.5, .80, .92, 1, .22 * (1 - i * .3), 1, 1.2); });
    const h = g.aimH; for (let i = 0; i < 3; i++) { const d = 4.4 + i * 2.3 + (g.t * 2.2 % 2.3), f = Math.sin(M.sat((d - 4) / 7.4) * Math.PI); R.dec.add(g.hare.x + M.dirX(h) * d, .06, g.hare.z + M.dirZ(h) * d, .62, .85, .94, 1, .34 * f * (g.charging ? 1.6 : 1), 8, 0, 0, h); }
  }
  function updAim(dt) {
    const h = g.hare, o = g.landOf(); g.aimT += dt; const slow = g.charging ? .42 : 1;
    let turn = 0; if (inp.L) turn -= 1; if (inp.R) turn += 1; g.turnT = turn ? (g.turnT || 0) + dt : 0; g.turnV = turn ? turn * M.lerp(.30, 1.75, M.smooth(.08, .7, g.turnT)) : M.damp(g.turnV || 0, 0, 30, dt);      // ちょん押しは細かく、押しつづけると速く
    g.aimH += g.turnV * slow * dt + inp.dx * .0019 * g.opt.sens * slow;
    const ed = .06, mx = inp.mx / R.cw; if (mx > ed && mx < 1 - ed) g.edgeOk = true; if (inp.over && !inp.touch && g.edgeOk) { if (mx < ed) g.aimH -= (ed - mx) / ed * 1.5 * dt * slow; else if (mx > 1 - ed) g.aimH += (mx - 1 + ed) / ed * 1.5 * dt * slow; }
    if (g.stats.throws === 0 && g.base === 'start' && !g.water) { const f = W.byId.frog, a = M.heading(f.x - h.x, f.z - h.z); g.aimH = a + M.clamp(M.wrap(g.aimH - a), -.2, .2); }      // はじめの一投だけは、すぐ前の島へ届く向きにおさめる
    g.aimH = M.wrap(g.aimH);
    const tgt = g.water ? { x: g.water.x, y: .42 + Math.sin(g.t * 1.3) * .04, z: g.water.z } : g.standAt(o, g.aimH);
    const d = M.dist(h.x, h.z, tgt.x, tgt.z);
    if (d > .25) { const v = Math.max(14, d * 5), k = Math.min(1, v * dt / d); h.x += (tgt.x - h.x) * k; h.z += (tgt.z - h.z) * k; h.hopP = (h.hopP || 0) + dt * 5.2; const s = Math.abs(Math.sin(h.hopP * Math.PI)); const c = g.landC(o), gy = g.water ? .42 : c.y + Math.max(.15, Md.ground(o, h.x - c.x, h.z - c.z)); h.y = gy + s * .55; h.pose = { lean: -.18, ears: .5 * s, foot: s * .6, wind: .7 }; if (s < .15 && h.lastS >= .15) A().step(); h.lastS = s; }
    else { h.x = tgt.x; h.z = tgt.z; h.y = M.damp(h.y, tgt.y, 16, dt); const b = Math.sin(g.t * 2.2) * .5 + .5, p = g.power, c = g.charging ? 1 : 0; h.pose = { sq: .06 * b + c * (.35 + p * .35), lean: c * (.10 + p * .16), arm: c * (1.0 + p * 1.5), ears: .12 * b + c * p * .5, look: Math.sin(g.t * .37) > .7 && !c ? .4 : 0, nod: 0, armL: c * .6, charge: c * p, wind: .25 }; }
    h.h = M.dampAng(h.h, g.aimH, 16, dt);
    if (g.charging) {
      g.chT += dt; const u = M.sat(g.chT / .72); g.power = 1 - Math.pow(1 - u, 1.7); A().charge(g.power); U().power(g.power);
      if (!inp.down) { A().charge(-1); U().power(-1); if (g.chT < .15) { g.charging = false; g.power = 0; U().pop('길게 눌렀다 놓으면 던진다', 'dim'); } else { g.throwStone(g.power); return; } }      // 短いクリックでは投げない（会話送りの押しすぎで石を失わない）
    } else if (inp.press && g.aimT > .35 && g.hand[g.sel] && !g.hand[g.sel].used) { g.charging = true; g.chT = 0; g.power = 0; }
    aimPreview(); aimCam(dt);
  }
  /* 島や岩の中にカメラが入らない高さ */
  g.overGround = function (x, z, y) { for (const o of W.lands) { const q = g.landC(o), dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz < (o.r + 4) * (o.r + 4)) y = Math.max(y, q.y + Md.ground(o, dx, dz) + 1.7); } return y; };
  function aimCam(dt) {
    const h = g.hare, a = g.aimH, dx = M.dirX(a), dz = M.dirZ(a), rx = Math.cos(a), rz = Math.sin(a), o = g.landOf(), c = g.charging ? g.power : 0, sd = 1.7;
    const ey0 = Math.max(.5, g.water ? .42 : g.standAt(o, a).y) + 2.95 - c * .25, ry = h.y + .9; let best = null;
    // うしろの岩でうさぎが隠れない高さをさがし、うさぎが画面のいつもの高さに見えるだけ見おろす。見おろしが浅くてすむ距離を選ぶ
    for (let bk = 7.7 + c * 1.1; bk > 4.6; bk -= g.water ? 9 : .6) {
      const ex = h.x - dx * bk + rx * sd, ez = h.z - dz * bk + rz * sd; let ey = g.overGround(ex, ez, ey0);
      if (!g.water) for (const t of [.35, .65]) { const mx = M.lerp(h.x, ex, t), mz = M.lerp(h.z, ez, t), gy = g.overGround(mx, mz, -9) - 1.7 + .25; ey = Math.max(ey, ry + (gy - ry) / t); }
      const p = Math.max(.06, Math.atan((ey - h.y - .6) / bk) - .25); if (!best || p < best.p - .02) best = { p, bk, ex, ey, ez }; if (p < .07) break;
    }
    const q = best, te = [q.ex, q.ey, q.ez], ta = [h.x + dx * 18 + rx * sd, q.ey - Math.tan(q.p) * (18 + q.bk), h.z + dz * 18 + rz * sd]; g.camTo(te, ta, .86 - c * .05, g.camSnap ? 999 : 9, dt); g.camSnap = false;
  }
  g.camTo = function (te, ta, fov, k, dt) { const q = 1 - Math.exp(-k * dt), c = R.cam; for (let i = 0; i < 3; i++) { c.eye[i] += (te[i] - c.eye[i]) * q; c.at[i] += (ta[i] - c.at[i]) * q; } c.fov += (fov - c.fov) * q; c.roll = M.damp(c.roll, 0, 5, dt); };

  /* ---- 毎フレーム：石が飛ぶ ---- */
  function updFlight(dt) {
    const F = g.flight, h = g.hare; g.flyT += dt; h.throwT += dt;
    { const u = M.sat(h.throwT / .34); h.pose = { arm: M.lerp(2.2, -1.9, M.easeOut(u * 1.5)), lean: M.lerp(.25, -.42, M.easeOut(u)), ears: -.5 + u * .5, sq: -.12, foot: 0, wind: 1 - u * .6, armL: .4 }; if (g.water) h.y = .42 + Math.sin(g.t * 1.3) * .04; }
    let steer = 0; const w = R.cw * .15, nx = M.clamp(inp.nx, R.cw * .18, R.cw * .82); const mv = (inp.mx - nx) / w; if (!inp.touch || inp.down || true) steer = M.clamp(Math.abs(mv) < .05 ? 0 : mv - Math.sign(mv) * .05, -1, 1);
    if (Math.abs(inp.mx - inp.nx) < 6) steer = 0; if (inp.L) steer = -1; if (inp.R) steer = 1;
    g.steer = M.damp(g.steer || 0, steer, 12, dt); if (inp.stop) { inp.stop = false; if (S.sink(F)) { U().pop('돌을 멈춘다', 'dim'); U().hintOff(['stop']); } }
    g.acc += Math.min(dt, .1) * g.speed; let pr = inp.press && g.flyT > .1;
    while (g.acc >= S.DT && F.phase !== 'end') {
      g.acc -= S.DT; S.step(F, { steer: g.steer, press: pr }); pr = false;
      if (F.ev.length) { const ev = F.ev.splice(0); for (const e of ev) { if (e.type === 'land') F.landEv = e; onEvent(F, e); } }
    }
    F.spin += dt * (F.kind === 'moon' ? 15 : 24); const aura = F.streak >= S.STREAK, col = F.kind === 'black' ? [.7, .72, 1] : F.kind === 'moon' ? [1, .86, .5] : aura ? GOLD : F.kind === 'star' ? [.80, .70, 1] : [.62, .84, 1];
    Fx.trail.push({ x: F.x, y: F.y + .12, z: F.z, t: 0, w: aura ? 1.9 : 1, c: col });
    if (aura && Math.random() < dt * 40) Fx.add({ x: F.x, y: F.y + .1, z: F.z, vx: (Math.random() - .5) * 2, vy: Math.random(), vz: (Math.random() - .5) * 2, g: 1.5, life: .8, size: .16, col: GOLD, a: .9, k: 0, add: 0 });
    if (g.flyT > 9 && !g.seen.stop) { g.seen.stop = 1; U().hint('stop'); }
    // カメラ
    g.camH = M.dampAng(g.camH, F.phase === 'whirl' ? F.whirl.h : F.h, F.phase === 'whirl' ? 1.5 : 4.6, dt); g.kick = M.damp(g.kick || 0, 0, 5, dt);
    const c = g.camH, dx = M.dirX(c), dz = M.dirZ(c), hi = F.phase === 'whirl' ? 6 : 0, bk = 7.8 + F.y * .55 + hi * 1.3, sp = (F.sp - 20) * .0045;
    const cx = F.x - dx * bk, cz = F.z - dz * bk, te = [cx, g.overGround(cx, cz, 2.75 + F.y * .62 + hi), cz], ta = [F.x + dx * 8, .35 + F.y * .5 - hi * .2, F.z + dz * 8];
    g.camTo(te, ta, .90 + M.clamp(sp, -.03, .09) + g.kick * .07, M.lerp(7, 15, M.sat(g.flyT * 1.6)), dt); if (g.flyT < 1.2) R.cam.eye[1] = g.overGround(R.cam.eye[0], R.cam.eye[2], R.cam.eye[1]); R.cam.roll = M.damp(R.cam.roll, g.steer * -.085, 6, dt);
    // 目印：次に触れる場所
    if (F.phase === 'air') {
      const n = S.nextContact(F), a = M.smooth(0, .12, F.hopT), near = n.t < S.WIN.perfect * 1.15, cc = near ? GOLD : WHITE, ly = W.padAt(n.x, n.z) ? .42 : .06;
      R.dec.add(n.x, ly, n.z, 1.9, cc[0], cc[1], cc[2], .85 * a, 0, .86, .13); R.dec.add(n.x, ly - .005, n.z, 1.7, cc[0], cc[1], cc[2], (near ? .5 : .12) * a, 1, .8);
      const rr = 1.65 + n.t * 6.2; R.dec.add(n.x, ly + .005, n.z, rr / .93, cc[0], cc[1], cc[2], .75 * a * M.smooth(.95, .5, n.t), 0, .93, .07 * 1.9 / rr * .9 + .012);
    } else if (F.phase === 'whirl') { for (let i = 0; i < 6; i++) { const d = 5 + i * 4.5; R.dec.add(F.x + M.dirX(F.h) * d, .07, F.z + M.dirZ(F.h) * d, .95, 1, .86, .5, (F.whirl.t > S.WHIRL ? .85 : .2) * (1 - i / 7), 8, 0, 0, F.h); } }
    R.dec.add(F.x, .045, F.z, 1.1 + F.y * .25, col[0], col[1], col[2], .5 / (1 + F.y * .8), 1, 1.3);
    if (F.phase === 'end') endFlight(F);
  }

  function drawFlight() {
    const F = g.flight; if (!F || F.phase === 'end') return; const aura = F.streak >= S.STREAK; Sc.drawStone(F.kind, F.x, F.y + .14, F.z, F.h, F.spin, 1.35);
    const c = aura ? GOLD : F.kind === 'star' ? [.8, .7, 1] : F.kind === 'moon' ? [1, .88, .55] : [.7, .86, 1]; R.spr.add(F.x, F.y + .14, F.z, aura ? 2.6 : 1.5, c[0], c[1], c[2], aura ? .75 : .42, 0); if (aura) R.spr.add(F.x, F.y + .14, F.z, 2.2, 1, .95, .8, .8, 3);
  }
  function drawLive(dt) {
    for (const l of g.live) { l.t += dt; if (l.out !== undefined) l.out += dt; l.hit = M.damp(l.hit, 0, 5, dt); const o = M.backOut(M.sat(l.t / .5)) * (l.out === undefined ? 1 : 1 - M.sat(l.out / .4)); if (o <= .01) continue; const c = l.g ? GOLD : [.56, .82, 1], s = l.s * (1.35 + l.hit * .3); R.lotus(l.x, .05 - l.hit * .12, l.z, s, M.clamp(o, 0, 1.15), l.x, .95 + l.hit, c[0], c[1], c[2]); R.spr.add(l.x, .6, l.z, 2.2 + l.hit * 2, c[0], c[1], c[2], (.16 + l.hit * .4) * o, 0); }
    for (let i = g.fish.length - 1; i >= 0; i--) { const f = g.fish[i]; f.t += dt; if (f.t < 0) continue; const T = .85, u = f.t / T; if (!f.s) { f.s = 1; Fx.splash(f.x, f.z, f.h, .3); } if (u > 1) { Fx.splash(f.x + M.dirX(f.h) * 6, f.z + M.dirZ(f.h) * 6, f.h, .3); g.fish.splice(i, 1); continue; } const x = f.x + M.dirX(f.h) * 6 * u, z = f.z + M.dirZ(f.h) * 6 * u, y = Math.sin(u * Math.PI) * 3; R.add(g.fishMesh, M.trs(x, y, z, -f.h, Math.cos(u * Math.PI) * .9, 0, 1.2), { key: 1, wake: 99, lant: [x, y + 3, z], r: 2, sway: 0 }); if (Math.random() < .5) Fx.add({ x, y, z, vx: 0, vy: 0, vz: 0, g: 5, life: .5, size: .08, col: [.8, .95, 1], a: .8, k: 0, add: 0 }); }
  }

  /* ---- 一巡 ---- */
  g.tick = function (dt) {
    g.t += dt; if (g.mode !== 'title' && g.mode !== 'boot' && !g.paused) g.stats.time += dt;
    R.begin(); g.wheelA += dt * .9; if (inp.press && g.mode === 'arrive' && g.busy() && !g.noSkip && !g.onPress) g.rush = true; if (g.mode === 'talk' || g.mode === 'aim' || g.onPress) g.rush = false; g.skipHeld = (inp.down || g.rush) && g.busy() && !g.noSkip && g.mode !== 'talk';
    if (!g.paused) {
      runCo(dt);
      if (g.mode === 'aim' && !g.camFree) updAim(dt); else if (g.mode === 'flight') updFlight(dt);
      if (g.hook) g.hook(dt);
    }
    const d2 = g.paused ? 0 : dt; Fx.update(d2); Sc.env(g, dt);
    if (g.shake > 0) { g.shake -= dt; const s = g.shake * .35; R.cam.eye[0] += (Math.random() - .5) * s; R.cam.eye[1] += (Math.random() - .5) * s; }
    R.camSetup(); Sc.draw(g, g.t, d2); drawLive(d2); g.drawExtras(d2); if (!g.hideHare) Sc.drawHare(g.hare, g.t); drawFlight(); Fx.draw(R);
    if (g.water && g.mode !== 'cross') R.dec.add(g.water.x, .05, g.water.z, 3.2, .6, .84, 1, .3, 1, 1.1);
    if (!g.noDraw) R.frame(g.t); U().frame(dt); A().frame(dt, g); inp.press = false; inp.dx = 0;
  };

  let last = 0;
  function loop(ts) {
    requestAnimationFrame(loop); if (g.hold) { last = ts; return; } let dt = (ts - last) / 1000; last = ts; if (!(dt > 0)) dt = .016; R.adapt(dt); g.lowFx = R.lowFx; dt = Math.min(dt, .1); g.safeTick(dt);
  }
  g.safeTick = dt => { try { g.tick(dt); } catch (e) { g.err = e; if (!g.errN) console.error(e); g.errN = (g.errN || 0) + 1; } };

  /* ---- 入力 ---- */
  function bind(cv) {
    const uiHit = e => e.target !== cv; const down = e => { if (uiHit(e)) return; if (e.button === 2) { inp.stop = g.mode === 'flight'; return; } if (e.button !== undefined && e.button > 0) return; inp.touch = e.pointerType === 'touch'; inp.mx = e.clientX; inp.my = e.clientY; inp.down = true; inp.press = true; A().resume(); if (g.onPress) g.onPress(); };
    cv.addEventListener('pointerdown', down); root.addEventListener('pointerup', () => { inp.down = false; }); root.addEventListener('pointercancel', () => { inp.down = false; });
    root.addEventListener('pointermove', e => { if (inp.mx || inp.my) inp.dx += e.clientX - inp.mx; inp.mx = e.clientX; inp.my = e.clientY; inp.over = true; }); document.addEventListener('mouseleave', () => { inp.over = false; }); document.addEventListener('mouseenter', e => { inp.over = true; inp.mx = e.clientX; });
    cv.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('blur', () => { inp.down = false; inp.L = inp.R = false; });
    root.addEventListener('wheel', e => { if (g.mode !== 'aim' || g.paused || g.charging) return; const n = g.hand.length; for (let k = 1; k <= n; k++) { const i = ((g.sel + Math.sign(e.deltaY) * k) % n + n) % n; if (!g.hand[i].used) { g.select(i); break; } } }, { passive: true });
    root.addEventListener('keydown', e => {
      if (e.repeat) { if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); return; }
      const c = e.code; A().resume(); if (c === 'ArrowLeft' || c === 'KeyA') inp.L = true; else if (c === 'ArrowRight' || c === 'KeyD') inp.R = true;
      else if (c === 'ArrowDown' || c === 'KeyS') { e.preventDefault(); inp.stop = g.mode === 'flight'; }
      else if (c === 'Space' || c === 'Enter') { if (document.activeElement && document.activeElement !== document.body && document.activeElement.tagName === 'BUTTON' && !g.playing()) return; e.preventDefault(); inp.down = true; inp.press = true; if (g.onPress) g.onPress(); }
      else if (c === 'KeyM' || c === 'Tab') { e.preventDefault(); U().toggleMap(); } else if (c === 'Escape') U().toggleMenu(); else if (c === 'KeyB') g.goBack(); else if (c === 'KeyN') U().toggleMute(); else if (/^Digit[1-9]$/.test(c)) g.select(+c[5] - 1);
    });
    root.addEventListener('keyup', e => { const c = e.code; if (c === 'ArrowLeft' || c === 'KeyA') inp.L = false; else if (c === 'ArrowRight' || c === 'KeyD') inp.R = false; else if (c === 'Space' || c === 'Enter') inp.down = false; });
    root.addEventListener('resize', () => R.resize()); document.addEventListener('visibilitychange', () => A().hidden(document.hidden));
  }
  g.playing = () => ['aim', 'flight', 'cross', 'talk'].includes(g.mode) && !g.paused;

  g.boot = function () {
    const cv = document.getElementById('cv'); if (!R.init(cv)) { document.getElementById('nogl').hidden = false; return false; }
    Sc.build(); const b = new MK.Builder(); b.ell(0, 0, 0, .20, .29, .66, '#a9c8e0', { c2: '#ffffff', seg: 20, rings: 14 }); b.surf(10, 6, (u, v) => { const q = u * 2 - 1; return [0, q * (.07 + .40 * v), .52 + v * (.26 + .26 * Math.abs(q))]; }, '#86aecb', { out: 'up' }); b.surf(8, 4, (u, v) => [0, .22 + v * .26 * Math.sin(Math.PI * Math.pow(u, .7)), -.16 + u * .46 + v * .12], '#86aecb', { out: 'up' }); for (const s of [-1, 1]) b.surf(5, 3, (u, v) => [s * (.15 + v * .22), -.04 - v * .16 + (u - .5) * .1 * v, -.18 + v * .16 + u * .16], '#9fc0da', { out: 'up' }); b.ell(.17, .06, -.38, .05, .05, .04, '#1d2338'); b.ell(-.17, .06, -.38, .05, .05, .04, '#1d2338'); g.fishMesh = R.mesh(b);
    bind(cv); U().init(); Sc.sync(g.st); g.envSnap = true; g.toTitle(); requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); return true;
  };
})(window);
