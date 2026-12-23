'use strict';
/* ほねおこし ― 場面づくり。sim の状態と出来事を受けとって、カメラ・灯り・粒・仲間の動きにする。 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W, A = HO.A, TAU = U.TAU;
  const SC = HO.SC = [[1, .76, .34], [1, .50, .36], [.48, .66, 1], [.36, .94, .96], [.70, 1, .66], [1, .44, .24]];
  const CHUNK = [[.60, .42, .28], [.82, .42, .27], [.42, .48, .60], [.28, .52, .56], [.82, .79, .62], [.50, .25, .21], [.55, .40, .25]];
  const WHITE = [1, 1, 1];
  const rnd = Math.random;

  class View {
    constructor(canvas) {
      this.canvas = canvas; this.gl = new HO.GL(canvas);
      A.build(); this.atlas = this.gl.staticTex(A.canvas); this.dyn = this.gl.canvasTex(A.dyn);
      this.quality = 1; this.shakeOn = true; this.finds = [];
      this.time = 0; this.cam = { x: 1300, y: -200, z: 1, w: 1280, h: 720 }; this.target = null;
      this.wind = 0; this.windT = 0; this.dawn = 0; this.shake = 0; this.flash = 0; this.fade = 1; this.fadeT = 0; this.fadeC = [0.03, 0.02, 0.04];
      this.mill = 0; this.parts = []; this.waves = []; this.cine = null; this.layerCol = [1, 1, 1];
    }
    attach(sim) {
      this.finds = [];
      const g = sim.g; this.sim = sim; this.parts.length = 0; this.waves.length = 0;
      this.gl.setLayer(g); this.gl.setField(g); sim.dirty = null; sim.bedDirty = false;
      this.ba = g.secs.map((S, k) => S.bones.map((b, i) => ({ lit: sim.bst[k][i] === 2 ? 1 : 0, out: sim.bst[k][i] ? 1 : 0, hit: 0, pop: 0 })));
      if (!this.skull) { const top = g.secs[5].pts.filter((p) => p.x < 1230); this.skull = this.gl.staticTex(A.skull(top)); }
      const r = U.rng(99); this.deco = [];
      for (let i = 0; i < 420; i++) { const x = 90 + r() * 4020, y = r() * 3700; if (y < W.surf(x) + 26 || g.sampBed(x, y) > 40) continue; this.deco.push({ x, y, k: 'fo' + ((r() * 4) | 0), a: r() * TAU, s: .7 + r() * .7 }); }
      this.grass = []; for (let x = 60; x < 4160; x += 9 + r() * 15) this.grass.push({ x, k: r() < .07 ? 'flower' : 'grass' + ((r() * 3) | 0), s: .55 + r() * .55, p: r() * 9 });
      this.mush = []; const put = (cx, cy, n) => { for (let i = 0; i < n; i++) { const x = cx + (r() - .5) * 260; let y = cy; let k = 0; while (g.sampSoil(x, y) < 128 && k++ < 60) y += 5; if (k < 60 && k > 0) this.mush.push({ x, y: y + 3, s: .6 + r() * .6, p: r() * 9 }); } };
      [[2350, 330, 4], [1050, 700, 5], [2900, 960, 5], [1500, 1560, 5], [3050, 1430, 5], [2600, 2090, 4], [1560, 2270, 4], [2050, 3060, 3], [640, 1080, 2], [3560, 400, 2]].forEach((q) => put(q[0], q[1], q[2]));
      this.motes = []; for (let i = 0; i < 46; i++) this.motes.push({ x: r() * 1600, y: r() * 1000, p: r() * 9, s: 1 + r() * 2 });
      const p = sim.p; this.trail = [[p.x, p.y]]; this.pals = g.pals.map((q, i) => ({ x: q.x, y: q.y, vx: 0, vy: 0, face: 1, ph: 0, hop: 0, st: sim.palSt[i] === 2 ? 2 : 0, fly: 0, ring: 0, joy: 0, t: rnd() * 9 }));
      this.scarf = []; for (let i = 0; i < 9; i++) this.scarf.push({ x: p.x - i * 5, y: p.y - 14, ox: p.x - i * 5, oy: p.y - 14 });
      this.ribbon = []; this.happy = 0; this.pulse = 0; this.blinkT = 2;
      this.snap();
    }
    snap() { const p = this.sim.p; this.cam.x = p.x; this.cam.y = p.y - 30; this.look = [0, 0]; }

    /* ---------- 粒 ---------- */
    add(k, x, y, vx, vy, life, size, o) {
      if (this.parts.length > 1500) return null; o = o || {};
      const c = o.c || WHITE; const q = { k, x, y, vx, vy, t: 0, life, size, rot: o.rot || 0, vr: o.vr || 0, r: c[0], g: c[1], b: c[2], a: o.a === undefined ? 1 : o.a, lit: o.lit === undefined ? 1 : o.lit, add: o.add || 0, grav: o.grav || 0, drag: o.drag || 0, col: o.col || 0, grow: o.grow || 0, sx: o.sx || 1, over: o.over === undefined ? 1 : 0 };
      this.parts.push(q); return q;
    }
    chunks(x, y, n, L, v, dx, dy) {
      const c = CHUNK[L] || CHUNK[0];
      for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = v * (.3 + rnd()); const q = .75 + rnd() * .5; this.add('chunk' + ((rnd() * 4) | 0), x + Math.cos(a) * 8, y + Math.sin(a) * 8, Math.cos(a) * s - (dx || 0) * v * .7, Math.sin(a) * s - (dy || 0) * v * .5 - 60, .5 + rnd() * .7, 5 + rnd() * 9, { c: [c[0] * q, c[1] * q, c[2] * q], grav: 900, col: 1, rot: rnd() * 6, vr: (rnd() - .5) * 16 }); }
      for (let i = 0; i < n * .4; i++) this.add('dust', x + (rnd() - .5) * 20, y + (rnd() - .5) * 20, (rnd() - .5) * 60, (rnd() - .5) * 40 - 14, .5 + rnd() * .6, 26 + rnd() * 26, { c: [c[0] * .95, c[1] * .95, c[2] * .95], a: .30, drag: 2, grow: 40 });
    }
    sparkle(x, y, n, c, v, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = v * (.25 + rnd()); this.add(o.k || 'star', x, y, Math.cos(a) * s, Math.sin(a) * s - (o.up || 0), (o.life || .5) * (.6 + rnd() * .8), (o.size || 9) * (.6 + rnd() * .8), { c, lit: 0, add: 1, drag: 2.4, grav: o.grav || 0, vr: (rnd() - .5) * 8, rot: rnd() * 6 }); } }
    ringFx(x, y, s, c, life, a) { this.add('ring', x, y, 0, 0, life || .5, s * .3, { c, lit: 0, add: 1, grow: s * 1.5 / (life || .5), a: a || .9 }); }
    glowFx(x, y, s, c, life, a) { this.add('glow', x, y, 0, 0, life || .4, s, { c, lit: 0, add: 1, a: a || .8 }); }
    quake(v) { if (this.shakeOn) this.shake = Math.min(26, Math.max(this.shake, v)); }

    /* ---------- 出来事 ---------- */
    on(e) {
      const sim = this.sim, g = sim.g;
      switch (e.t) {
        case 'bite': this.chunks(e.x, e.y, 7, e.layer, 190, e.dx, e.dy); break;
        case 'swing': if (e.x !== undefined) this.add('dust', e.x, e.y, 0, -8, .28, 13, { c: [1, .95, .8], a: .5, drag: 3, grow: 20, lit: 0 }); break;
        case 'clang': this.sparkle(e.x, e.y, 6, [1, .85, .5], 190, { size: 6, life: .3 }); break;
        case 'crumble': for (const p of e.pts) this.chunks(p[0], p[1], 2, e.layer, 90, 0, 0); this.quake(4); this.ringFx(e.x, e.y, 60 + e.n * .2, [1, .9, .7], .4, .5); break;
        case 'expose': { const b = this.ba[e.sec][e.i]; b.pop = 1; b.out = 1; const B = g.secs[e.sec].bones[e.i]; this.chunks(e.x, e.y, 9, g.layerAt(e.x, e.y), 170, 0, 0); this.sparkle(e.x, e.y, 6, [1, .95, .8], 120, { size: 8 }); this.ringFx(B.x + B.nx * 6, B.y + B.ny * 6, 70, [1, .95, .8], .35, .45); break; }
        case 'ambout': this.sparkle(e.x, e.y, 4, [1, .75, .3], 80, { size: 7 }); break;
        case 'amber': this.sparkle(e.x, e.y - 8, e.big ? 10 : 4, [1, .78, .32], e.big ? 160 : 90, { size: 6, life: .35 }); break;
        case 'level': this.ringFx(e.x, e.y, 150, [1, .8, .35], .7); this.sparkle(e.x, e.y, 26, [1, .82, .4], 260, { up: 60, life: .8 }); this.happy = 1.5; break;
        case 'palout': { this.pals[e.i].st = 1; this.pals[e.i].wake = 0; this.pals[e.i].x = e.x; this.pals[e.i].y = e.y; this.chunks(e.x, e.y, 26, g.layerAt(e.x, e.y), 260, 0, 0); this.ringFx(e.x, e.y, 170, [1, .92, .7], .7); this.quake(5); break; }
        case 'pal': { const P = this.pals[e.i]; P.st = 2; P.joy = 2.4; this.sparkle(e.x, e.y, 34, [1, .9, .6], 300, { up: 90, life: .9, size: 11 }); this.sparkle(e.x, e.y, 8, [.7, .95, 1], 160, { k: 'note', up: 120, life: 1.4, size: 18 }); this.glowFx(e.x, e.y, 340, [1, .8, .5], .7, .6); this.happy = 2.4; break; }
        case 'find': this.finds.push({ i: e.i, x: e.x, y: e.y, t: 0 }); this.chunks(e.x, e.y, 8, g.layerAt(e.x, e.y), 180, 0, 0); this.ringFx(e.x, e.y, 110, [1, .95, .7], .5); this.sparkle(e.x, e.y, 22, [1, .92, .6], 210, { up: 30 }); break;
        case 'loose': this.chunks(e.x, e.y, 14, g.layerAt(e.x, e.y), 220, 0, 0); this.ringFx(e.x, e.y, 120, [1, 1, .9], .5); this.sparkle(e.x, e.y, 14, [1, .95, .8], 180); break;
        case 'placed': this.ringFx(e.x, e.y, 150, SC[e.sec], .6); this.sparkle(e.x, e.y, 22, [1, .95, .8], 230, { life: .7 }); this.quake(6); this.chunks(e.x, e.y, 8, g.layerAt(e.x, e.y), 160, 0, 0); break;
        case 'note': {
          const b = this.ba[e.sec][e.i], c = SC[e.sec], B = g.secs[e.sec].bones[e.i]; b.hit = 1; const x = B.x + B.nx * 8, y = B.y + B.ny * 8;
          if (e.first) { this.ringFx(x, y, 110, c, .45); this.sparkle(x, y, 9, c, 210, { size: 10 }); this.glowFx(x, y, 130, c, .3, .4); } else this.sparkle(x, y, 3, c, 130, { size: 7, life: .35 });
          if (e.chain % 2 === 0 || e.first) this.add('note', x, y - 14, B.nx * 60 + (rnd() - .5) * 60, B.ny * 90 - 40, .9, 15 + rnd() * 6, { c: [c[0] * .6 + .4, c[1] * .6 + .4, c[2] * .6 + .4], lit: 0, add: .5, drag: 1.6, rot: (rnd() - .5) * .6 });
          for (const P of this.pals) if (P.st === 2) { P.beat = .16; } if (e.k % 4 === 0) this.pals[5].ring = 1;
          break;
        }
        case 'wake': {
          const S = g.secs[e.sec]; this.quake(20); this.flash = .30; this.fxGate(e); this.wind = Math.min(1, .16 * (e.sec + 1));
          S.bones.forEach((b, i) => { this.waves.push({ t: .25 + (S.bones.length - i) * .035, f: () => { this.ba[e.sec][i].hit = 1.4; this.ba[e.sec][i].lit = Math.max(this.ba[e.sec][i].lit, .5); this.sparkle(b.x + b.nx * 8, b.y + b.ny * 8, 4, SC[e.sec], 150); } }); });
          this.gust = 3.2; this.gustSec = e.sec; this.happy = 3; break;
        }
        case 'gatehit': this.quake(9); this.sparkle(e.x, e.y, 12, [.8, .85, 1], 240); break;
        case 'breath': this.sparkle(sim.p.x, sim.p.y, 40, SC[e.sec], 380, { life: 1, size: 13 }); this.ringFx(sim.p.x, sim.p.y, 260, SC[e.sec], .8); break;
        case 'rockhit': this.quake(8); this.sparkle(e.x, e.y, 10, [.8, .86, 1], 220, { size: 8 }); this.chunks(e.x, e.y, 3, 2, 160, 0, 0); break;
        case 'rockbreak': { this.quake(17); this.flash = Math.max(this.flash, .16); const c = e.kind === 'geode' ? [.42, .33, .62] : [.24, .27, .38]; for (let i = 0; i < 30; i++) { const a = rnd() * TAU, s = 120 + rnd() * 380; this.add('chunk' + (i % 4), e.x + Math.cos(a) * e.r * .5, e.y + Math.sin(a) * e.r * .5, Math.cos(a) * s + e.vx * .45, Math.sin(a) * s + e.vy * .3 - 80, .8 + rnd() * .9, 10 + rnd() * 20, { c: [c[0] * (.7 + rnd() * .8), c[1] * (.7 + rnd() * .8), c[2] * (.7 + rnd() * .8)], grav: 1000, col: 1, rot: rnd() * 6, vr: (rnd() - .5) * 20 }); } this.ringFx(e.x, e.y, 220, [1, .86, .6], .5); this.sparkle(e.x, e.y, 26, [1, .8, .45], 420, { life: .6 }); this.stop = .07; break; }
        case 'crystal': { const c = [[.45, .95, 1], [.75, .62, 1], [1, .6, .82]][e.hue]; for (let i = 0; i < 9; i++) { const a = e.ang + (rnd() - .5) * 2.4, s = 90 + rnd() * 260; this.add('shard', e.x, e.y, Math.cos(a) * s, Math.sin(a) * s, .5 + rnd() * .7, 9 + rnd() * 13, { c, lit: 0, add: .6, grav: 620, col: 1, rot: rnd() * 6, vr: (rnd() - .5) * 18 }); } this.ringFx(e.x, e.y, 120, c, .45); this.glowFx(e.x, e.y, 190, c, .4, .8); break; }
        case 'blast': { this.quake(15); this.flash = Math.max(this.flash, .12); this.glowFx(e.x, e.y, 420, [1, .55, .2], .4, 1); this.ringFx(e.x, e.y, 230, [1, .7, .35], .4); this.chunks(e.x, e.y, 22, 5, 420, 0, 0); this.sparkle(e.x, e.y, 26, [1, .6, .25], 480, { life: .6 }); break; }
        case 'curl': this.sparkle(e.x, e.y, 8, [1, .85, .55], 130); break;
        case 'uncurl': this.chunksDust(e.x, e.y + 12, 5); break;
        case 'land': if (e.v > 300) { this.chunksDust(e.x, e.y, Math.min(10, e.v / 70)); if (e.v > 520) this.quake(Math.min(8, e.v / 110)); } break;
        case 'accent': { const c = SC[e.sec]; this.ringFx(e.x, e.y, 170, c, .5); this.glowFx(e.x, e.y, 200, c, .45, .5); this.sparkle(e.x, e.y, 14, [1, .97, .85], 260, { up: 70, size: 11 }); this.sparkle(e.x, e.y, 3, c, 90, { k: 'note', up: 130, life: 1.1, size: 20 }); this.pals.forEach((q) => { if (q.st === 2) q.joy = Math.max(q.joy || 0, .5); }); break; }
        case 'jump': case 'hop': this.chunksDust(e.x, e.y + 14, 3); break;
        case 'plow': if (rnd() < .6) this.chunks(e.x, e.y, 5, e.layer, 260, 0, 0); break;
        case 'carry': { this.sparkle(e.x, e.y, 14, [.8, .95, 1], 160); this.sparkle(e.tx, e.ty, 18, [.8, .95, 1], 190, { up: 30 }); this.ringFx(e.tx, e.ty, 90, [.8, .95, 1], .45); for (const s of this.scarf) { s.x = s.ox = e.tx; s.y = s.oy = e.ty - 14; } this.ribbon.length = 0; break; }
        case 'warp': { this.sparkle(e.fx, e.fy, 16, [.8, .95, 1], 160); this.sparkle(e.x, e.y, 22, [.8, .95, 1], 200, { up: 40 }); this.ringFx(e.x, e.y, 120, [.8, .95, 1], .5); this.lineUp(e.sec); this.pals.forEach((P, i) => { if (P.st === 2) { const q = this.trail[Math.min(this.trail.length - 1, 6 + i * 7)]; P.x = q[0]; P.y = q[1]; } }); for (const s of this.scarf) { s.x = s.ox = e.x; s.y = s.oy = e.y - 14; } this.ribbon.length = 0; const d = U.hyp(e.fx - e.x, e.fy - e.y); if (d > 900) { this.snap(); this.fade = 1; } break; }
        case 'spark': this.sparkle(e.x, e.y, 9, [1, .95, .7], 220, { size: 10 }); this.ringFx(e.x, e.y, 60, [1, .95, .7], .3); break;
        case 'ridestart': this.gl.setField(g); break;
      }
    }
    lineUp(k) { // もどった直後に、仲間がうしろへ並べるよう、骨にそった足あとを作っておく
      const p = this.sim.p, S = this.sim.g.secs[k]; this.trail = [[p.x, p.y]]; if (k === 0) for (let i = 1; i < 60; i++) { const x = p.x - i * 7; this.trail.push([x, W.surf(x) - 14]); } else for (let s = S.headS; s > 40; s -= 7) { const q = S.pts[Math.round(s / S.step)]; this.trail.push([q.x + q.nx * 16, q.y + q.ny * 16]); }
    }
    settle() { // 読みこんだ直後に、仲間を近くの足場へ散らす
      const p = this.sim.p, g = this.sim.g; this.trail = [[p.x, p.y]]; const r = this.sim.rail(p.x, p.y + 10, 160);
      if (r && r.s > 90) { const S = g.secs[r.sec]; for (let s = r.s - 7; s > 20; s -= 7) { const q = S.pts[Math.round(s / S.step)]; if (g.solid(q.x + q.nx * 16, q.y + q.ny * 16) > 127) break; this.trail.push([q.x + q.nx * 16, q.y + q.ny * 16]); } }
      else for (const d of [-1, 1]) { let y = p.y, n = 0; const t = [[p.x, p.y]]; for (let i = 1; i < 60; i++) { const x = p.x + d * i * 6; let j = 0; while (g.solid(x, y) > 127 && j++ < 8) y -= 5; if (j >= 8) break; j = 0; while (g.solid(x, y + 15) < 127 && !this.sim.rail(x, y + 14, 12) && j++ < 6) y += 5; t.push([x, y]); n++; } if (n + 1 > this.trail.length) this.trail = t; }
      const L = this.trail.length; this.pals.forEach((P, i) => { if (P.st === 2) { const q = this.trail[Math.min(L - 1, 6 + i * 7)]; P.x = q[0]; P.y = q[1]; } }); for (const s of this.scarf) { s.x = s.ox = p.x; s.y = s.oy = p.y - 14; }
    }
    chunksDust(x, y, n) { const c = CHUNK[this.sim.g.layerAt(x, y)] || CHUNK[0]; for (let i = 0; i < n; i++) this.add('dust', x + (rnd() - .5) * 14, y, (rnd() - .5) * 150, -rnd() * 40, .45 + rnd() * .4, 18 + rnd() * 16, { c, a: .34, drag: 3, grow: 36 }); }
    fxGate(e) { const S = this.sim.g.secs[e.sec], G = S.gate; for (let i = 0; i < 44; i++) { const a = rnd() * TAU, s = 140 + rnd() * 460, q = .6 + rnd() * .8; this.add('chunk' + (i % 4), G.x + Math.cos(a) * 50, G.y + Math.sin(a) * 50, Math.cos(a) * s + S.dir * 260, Math.sin(a) * s - 90, 1 + rnd(), 12 + rnd() * 24, { c: [.36 * q, .37 * q, .48 * q], grav: 900, col: 1, rot: rnd() * 6, vr: (rnd() - .5) * 18 }); } this.sparkle(G.x, G.y, 50, SC[e.sec], 620, { life: 1, size: 13 }); this.ringFx(G.x, G.y, 420, SC[e.sec], .8); this.glowFx(G.x, G.y, 700, SC[e.sec], .7, .9); }

    /* ---------- 1こま ---------- */
    update(dt, inp) {
      this.dt = dt; this.eggT = Math.max(0, (this.eggT || 0) - dt); if (this.eggT > 0) this.eggShake = Math.min(1, this.eggT * 2); else if (this.eggShake && !this.cine) this.eggShake = 0;
      const sim = this.sim, p = sim.p, g = sim.g; this.time += dt;
      if (sim.dirty) { this.gl.setField(g); sim.dirty = null; }
      this.shake = Math.max(0, this.shake - dt * 34); this.flash = Math.max(0, this.flash - dt * 1.3); this.happy = Math.max(0, this.happy - dt);
      this.fade = U.damp(this.fade, this.fadeT, 4.2, dt);
      const awake = sim.awake.reduce((a, b) => a + b, 0); this.windT = this.dawn > .1 ? 1 : awake * .09; this.wind = U.damp(this.wind, this.windT, .8, dt); this.mill += dt * (this.wind * 2.6 + (this.gust > 0 ? .8 : 0));
      if (this.gust > 0) { this.gust -= dt; if (rnd() < dt * 60) { const S = g.secs[this.gustSec], q = S.pts[(rnd() * S.pts.length) | 0]; this.add('streak', q.x + q.nx * (20 + rnd() * 30), q.y + q.ny * (20 + rnd() * 30), q.tx * 700, q.ty * 700, .5, 90, { c: SC[this.gustSec], lit: 0, add: 1, rot: Math.atan2(q.ty, q.tx), a: .7 }); } }
      for (let i = this.waves.length - 1; i >= 0; i--) { this.waves[i].t -= dt; if (this.waves[i].t <= 0) { const f = this.waves[i].f; this.waves.splice(i, 1); f(); } }
      for (let k = 0; k < 6; k++) for (let i = 0; i < this.ba[k].length; i++) { const b = this.ba[k][i]; if (sim.bst[k][i] === 2 && b.lit < 1) b.lit = Math.min(1, b.lit + dt * 5); if (b.hit > 0) b.hit = Math.max(0, b.hit - dt * 2.6); if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 3.4); }
      this.particles(dt); this.followers(dt); this.scarfStep(dt);
      this.blinkT -= dt; if (this.blinkT < -.12) this.blinkT = 1.6 + rnd() * 3;
      // 風の道・吹き上げ
      for (const w of W.WINDS) if (this.seen(w.x0, w.y0, w.x1, w.y1) && rnd() < dt * 26) this.add('streak', U.lerp(w.x0, w.x1, rnd()), w.y1 - rnd() * 160, (rnd() - .5) * 20, -330 - rnd() * 160, .8, 56, { c: [.75, 1, .85], lit: 0, add: 1, rot: Math.PI / 2, a: .42 });
      { const S = g.secs[4]; if (this.seen(1400, 2500, 3000, 2950) && rnd() < dt * 40) { const i = (rnd() * S.pts.length) | 0, q = S.pts[i]; if (q.air) this.add('streak', q.x + q.nx * (24 + (rnd() - .5) * 26), q.y + q.ny * (24 + (rnd() - .5) * 26), q.tx * 420, q.ty * 420, .55, 80, { c: [.75, 1, .85], lit: 0, add: 1, rot: Math.atan2(q.ty, q.tx), a: .6 }); } }
      // 埋もれたものの波紋
      this.pulse -= dt; if (this.pulse <= 0 && sim.phase === 'dig') { this.pulse = 2.3; let any = 0; g.pals.forEach((q, i) => { if (sim.palSt[i] === 0 && q.sec === sim.here() && U.hyp(q.x - p.x, q.y - p.y) < 660) { any = 1; for (let k = 0; k < 2; k++) this.waves.push({ t: k * .28, f: () => this.ringFx(q.x, q.y, 100, [1, .86, .5], 1.3, .8) }); this.add('note', q.x, q.y - 20, 0, -34, 1.4, 20, { c: [1, .9, .6], lit: 0, add: .7 }); } }); g.loose.forEach((q, i) => { if (sim.looseSt[i] === 0 && q.sec === sim.here() && U.hyp(q.x - p.x, q.y - p.y) < 660) { any = 1; this.ringFx(q.x, q.y, 74, [.85, .95, 1], 1.2, .8); } }); if (any && this.onPulse) this.onPulse(); }
      if (this.cine) this.cine(dt); else this.camera(dt, inp);
      if (p.ball && p.spd > 120) { this.ribbon.unshift([p.x, p.y, Math.min(1, p.spd / 700)]); if (this.ribbon.length > 22) this.ribbon.pop(); } else if (this.ribbon.length) this.ribbon.pop();
    }
    seen(x0, y0, x1, y1) { const c = this.cam; return x1 > c.x - c.w / 2 && x0 < c.x + c.w / 2 && y1 > c.y - c.h / 2 && y0 < c.y + c.h / 2; }
    camera(dt, inp) {
      const p = this.sim.p, c = this.cam; const ride = this.sim.phase === 'ride' && p.ball;
      const z = p.ball ? U.lerp(1.12, ride ? .74 : .82, U.smooth(150, 850, p.spd)) : 1.18; c.z = U.damp(c.z, z, p.ball ? 1.8 : 1.5, dt);
      let lx = p.ball ? U.clamp(p.vx * .36, -300, 300) : p.face * 46, ly = p.ball ? U.clamp(p.vy * .22, -120, 150) : 0;
      if (inp && inp.dig && !p.ball && Math.abs(p.vx) < 90) { lx = this.look[0]; ly = this.look[1]; }      // 立って掘るあいだは、狙いがずれないよう景色を動かさない
      this.look[0] = U.damp(this.look[0], lx, 2.6, dt); this.look[1] = U.damp(this.look[1], ly, 2.6, dt);
      const k = p.ball ? 12 : 7; c.x = U.damp(c.x, p.x + this.look[0], k, dt); c.y = U.damp(c.y, p.y - 24 + this.look[1], k, dt); this.size();
      const m = c.w / 2; c.x = U.clamp(c.x, m + 20, W.X1 - m - 20); c.y = U.clamp(c.y, -560, W.Y1 - c.h / 2 + 10);
    }
    size() { const c = this.cam, a = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight); c.h = 720 / c.z; c.w = c.h * a; if (c.w > 1500 / c.z) { c.w = 1500 / c.z; c.h = c.w / a; } }
    particles(dt) {
      const g = this.sim.g, P = this.parts; let n = 0;
      for (let i = 0; i < P.length; i++) { const q = P[i]; q.t += dt; if (q.t >= q.life) continue; if (q.drag) { const f = Math.exp(-q.drag * dt); q.vx *= f; q.vy *= f; } q.vy += q.grav * dt; const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
        if (q.col && g.solid(nx, ny) > 140) { if (g.solid(q.x, ny) <= 140) { q.vx *= -.35; q.y = ny; } else { q.vy *= -.32; q.vx *= .6; q.vr *= .5; if (Math.abs(q.vy) < 40) q.vy = 0; if (g.solid(nx, q.y) <= 140) q.x = nx; } } else { q.x = nx; q.y = ny; }
        q.rot += q.vr * dt; q.size += q.grow * dt; P[n++] = q; }
      P.length = n;
    }
    followers(dt) {
      const sim = this.sim, p = sim.p, T = this.trail; const h = T[0]; if (U.hyp(h[0] - p.x, h[1] - p.y) > 5) { T.unshift([p.x, p.y]); if (T.length > 260) T.pop(); }
      const at = (d) => { let a = 0; for (let i = 0; i + 1 < T.length; i++) { const l = U.hyp(T[i + 1][0] - T[i][0], T[i + 1][1] - T[i][1]); if (a + l >= d) { const f = (d - a) / (l || 1); return [U.lerp(T[i][0], T[i + 1][0], f), U.lerp(T[i][1], T[i + 1][1], f)]; } a += l; } const q = T[T.length - 1]; return [q[0], q[1]]; };
      let order = 1;
      this.pals.forEach((P, i) => {
        P.t += dt; P.beat = Math.max(0, (P.beat || 0) - dt); P.ring = Math.max(0, P.ring - dt * 2.5);
        if (P.st === 1) { P.wake = Math.min(1, P.wake + dt / 1.5); return; }
        if (P.st !== 2) return; if (P.joy > 0) P.joy -= dt;
        if (i === 0 && p.ball) { P.x = p.x; P.y = p.y; return; }
        const d = 46 * order + 34; order++; const q = at(d); const tx = q[0], ty = q[1] + (i === 2 ? -44 + Math.sin(P.t * 3) * 7 : i === 4 ? -10 + Math.sin(P.t * 2.2) * 4 : 0);
        const ox = P.x, k = P.joy > .4 ? 1.5 : p.ball ? 16 : 7; P.x = U.damp(P.x, tx, k, dt); P.y = U.damp(P.y, ty, k, dt); const v = (P.x - ox) / Math.max(dt, .001); if (Math.abs(v) > 14) P.face = v > 0 ? 1 : -1; P.v = v; P.ph += Math.min(26, Math.abs(v) * .055) * dt * 2.4; P.fly = i === 2 ? 1 : 0;
        P.hop = P.joy > 0 ? -Math.abs(Math.sin(P.t * 9)) * 16 : -(P.beat > 0 ? Math.sin(P.beat / .16 * Math.PI) * 9 : 0);
      });
    }
    scarfStep(dt) {
      const p = this.sim.p, S = this.scarf; const ax = p.x - p.face * (p.ball ? 4 : 5), ay = p.y - (p.ball ? 8 : 15); const n = 2, h = Math.min(dt, .033) / n; const wx = this.wind * 90 + Math.sin(this.time * 3) * 14;
      if (U.hyp(S[0].x - ax, S[0].y - ay) > 200) for (const s of S) { s.x = s.ox = ax; s.y = s.oy = ay; }
      for (let k = 0; k < n; k++) { for (let i = 1; i < S.length; i++) { const s = S[i], vx = (s.x - s.ox) * .955, vy = (s.y - s.oy) * .955; s.ox = s.x; s.oy = s.y; s.x += vx + (wx - p.face * 60 + Math.sin(this.time * 9 + i) * 60) * h * h * 8; s.y += vy + (300 + Math.cos(this.time * 7 + i * 1.3) * 160) * h * h; } S[0].x = ax; S[0].y = ay; for (let it = 0; it < 4; it++) for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], dx = b.x - a.x, dy = b.y - a.y, d = U.hyp(dx, dy) || 1, f = (d - 5.4) / d * (i === 1 ? 1 : .5); b.x -= dx * f; b.y -= dy * f; if (i > 1) { a.x += dx * f; a.y += dy * f; } } }
    }

    /* ---------- 描く ---------- */
    q(k, x, y, s, rot, c, a, lit, add, fx, fy, flip) { const u = A.uv[k]; this.gl.quad(flip ? [u[2], u[1], u[0], u[3]] : u, x, y, u.w * s, u.h * s, rot || 0, c[0], c[1], c[2], a, lit, add || 0, fx, fy); }
    draw(o) {
      o = o || {}; const G = this.gl, sim = this.sim, g = sim.g, p = sim.p, t = this.time; const cv = this.canvas; const dpr = Math.min(root.devicePixelRatio || 1, 2) * this.quality;
      let w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); const lim = this.quality < .8 ? 1.0e6 : 2.6e6; if (w * h > lim) { const f = Math.sqrt(lim / (w * h)); w = Math.round(w * f); h = Math.round(h * f); } if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } G.resize(w, h);
      const c = Object.assign({}, this.cam); if (this.shake > 0) { c.x += (rnd() - .5) * this.shake; c.y += (rnd() - .5) * this.shake; } G.begin(c); const cx0 = c.x - c.w / 2 - 80, cx1 = c.x + c.w / 2 + 80, cy0 = c.y - c.h / 2 - 80, cy1 = c.y + c.h / 2 + 80; const inV = (x, y, m) => x > cx0 - (m || 0) && x < cx1 + (m || 0) && y > cy0 - (m || 0) && y < cy1 + (m || 0);
      const env = { time: t, wind: this.wind, dawn: this.dawn, lx: p.x, ly: p.y }; const far = c.w > 2600; const xr = this.xray || 0;
      /* 灯り */
      if (!this.hidePlayer) { const lv = sim.level; const under = U.smooth(-60, 220, p.y - W.surf(p.x)); const fl = 1 + Math.sin(t * 11) * .015; G.lamp(p.x + p.face * 5, p.y - 14, 430 + lv * 34, [1.0, .80, .52], (.26 + .62 * under) * fl, (x, y) => g.solid(x, y)); if (p.ball && p.spd > 300) G.light(p.x, p.y, 210, [1, .7, .35], .35 * U.smooth(300, 800, p.spd)); }
      const bl = [];
      g.secs.forEach((S, k) => { const col = SC[k]; for (const b of S.bones) { const q = this.ba[k][b.i]; if (!inV(b.x, b.y, 170)) continue; bl.push([k, b, q]); const L = q.lit * (.17 + .04 * Math.sin(t * 1.6 - b.s * .012)) + q.hit * .34; if (L > .01) G.light(b.x + b.nx * 20, b.y + b.ny * 20, 170 + q.hit * 90, col, L); } });
      for (const o2 of g.crystals) if (sim.crySt[o2.i] === 1 && inV(o2.x, o2.y)) G.light(o2.x + Math.cos(o2.ang) * 20, o2.y + Math.sin(o2.ang) * 20, 120, [[.3, .8, .95], [.55, .42, .95], [.95, .42, .68]][o2.hue], .26 + .08 * Math.sin(t * 2 + o2.i));
      for (const b of g.blasts) if (sim.blaSt[b.i] && inV(b.x, b.y)) G.light(b.x, b.y, sim.blaSt[b.i] === 2 ? 190 : 96, [1, .45, .16], sim.blaSt[b.i] === 2 ? .7 + .3 * Math.sin(t * 50) : .30 + .1 * Math.sin(t * 3 + b.i));
      for (const m of this.mush) if (inV(m.x, m.y)) G.light(m.x, m.y - 12, 110 * m.s, [.35, .85, .72], .34 + .06 * Math.sin(t * 1.4 + m.p));
      for (const q of this.parts) if (q.add > .5 && q.k === 'glow') G.light(q.x, q.y, q.size * 1.1, [q.r, q.g, q.b], .8 * (1 - q.t / q.life));
      this.pals.forEach((P, i) => { if (P.st === 1) G.light(P.x, P.y, 230, [1, .8, .5], .5 * P.wake); }); if (inV(820, 3420, 500)) { const e = this.eye || 0; G.light(890, 3440, 420, [1, .8, .4], .12 + e); G.light(330, 3600, 260, [1, .85, .6], .42 + .08 * Math.sin(t * 1.9)); } if (this.extraLights) this.extraLights(G);
      G.flushLights(); G.back(env);

      /* 背骨のうしろ：あばら・手足・地表のもの */
      if (cy0 < 60) { const wsw = Math.sin(t * .9) * .02 * (1 + this.wind * 2); this.q('tree', 236, W.surf(236) + 8, 1.15, wsw, WHITE, 1, 1, 0, .5, 1); this.q('tree', 3890, W.surf(3890) + 8, 1.0, -wsw, WHITE, 1, 1, 0, .5, 1, true); this.q('mill', 640, W.surf(640) + 10, 1, 0, WHITE, 1, 1, 0, .5, 1); this.q('sails', 640, W.surf(640) - 178, 1.02, this.mill, WHITE, 1, 1); this.q('tent', 960, W.surf(960) + 8, 1, 0, WHITE, 1, 1, 0, .5, 1); this.shelf(); if (!this.hideBones) this.tailTip(t); }
      const RB = { 2: 1.0, 3: 1.25, 4: 1.12 };
      g.secs.forEach((S, k) => { if (!RB[k] || !this.seen(300, S.pts[0].y - 100, 3900, 3700)) return; for (const b of S.bones) if (b.counted && b.k % 2 === 0 && b.k > 1 && b.k < S.count - 2 && inV(b.x, b.y, 200)) { const z = RB[k] * (.75 + .25 * Math.sin(b.k / S.count * Math.PI)); const q = this.ba[k][b.i]; const lc = SC[k], m = q.lit * .35; const col = [.62 + lc[0] * m, .58 + lc[1] * m, .56 + lc[2] * m]; const an = Math.atan2(b.ty, b.tx) * (S.dir > 0 ? 1 : 1) + (S.dir > 0 ? 0 : Math.PI); this.q('rib', b.x - b.nx * S.thick * .5, b.y - b.ny * S.thick * .5, z, an + Math.sin(t * .8 + b.k) * .012, col, 1, 1, 0, .72, .03, S.dir < 0); } });
      if (inV(1700, 1530, 300)) this.q('claw', 1730, 1480, 1.35, .55, [.66, .62, .6], 1, 1, 0, .1, .15); if (inV(2300, 2850, 300)) this.q('claw', 2060, 2690, 1.3, .75, [.68, .66, .6], 1, 1, 0, .1, .15); if (!this.hideBones) this.links(t); G.sprites(this.atlas);
      if (inV(820, 3400, 560) && !this.headGone) this.head(t);
      /* 背骨 */
      if (!this.hideBones) for (const [k, b, q] of bl) this.vertebra(k, b, q, t, 1);
      for (const m of this.mush) if (inV(m.x, m.y)) this.q('mush', m.x, m.y, m.s, Math.sin(t + m.p) * .03, [.9, 1, 1], 1, .75, 0, .5, 1);
      for (const r of g.rocks) if (sim.rockSt[r.i] && inV(r.x, r.y)) this.q(r.kind === 'geode' ? 'rock1' : 'rock0', r.x, r.y, r.r / 58, r.i * 1.3, WHITE, 1, 1);
      for (const o2 of g.crystals) if (sim.crySt[o2.i] === 1 && inV(o2.x, o2.y)) { const pu = .7 + .3 * Math.sin(t * 2 + o2.i); this.q('cry' + o2.hue, o2.x - Math.cos(o2.ang) * 14, o2.y - Math.sin(o2.ang) * 14, o2.r / 27, o2.ang + Math.PI / 2, [.95, .95, .95], 1, .45, 0, .5, .92); if (!far) this.q('glow', o2.x, o2.y, o2.r / 22, 0, [[.3, .75, .9], [.5, .4, .9], [.9, .4, .65]][o2.hue], .18 * pu, 0, 1); }
      for (const b of g.blasts) if (sim.blaSt[b.i] && inV(b.x, b.y)) { const f = sim.blaSt[b.i] === 2; const pu = f ? 1 : .55 + .25 * Math.sin(t * 3 + b.i); this.q('blast', b.x, b.y, .9 + (f ? .12 * Math.sin(t * 60) : 0), b.i, WHITE, 1, 1); this.q('blastG', b.x, b.y, .9, b.i, [1, .5, .18], pu, 0, .7); this.q('glow', b.x, b.y, f ? 2.4 : 1.3, 0, [1, .45, .15], .4 * pu, 0, 1); }
      for (const a of g.amber) if (sim.ambSt[a.i] < 2 && inV(a.x, a.y)) this.amberAt(a, t, 1);
      g.loose.forEach((q, i) => { if (sim.looseSt[i] === 0 && inV(q.x, q.y) && q.float) { const [x, y] = sim.floatPos(q); this.q('glow', x, y, 3.2, 0, [.75, 1, .85], .5, 0, 1); this.q(`v${q.sec}_0`, x, y, .95, Math.sin(t * 1.7) * .7, [1.1, 1.08, 1.05], 1, .5, 0, .5, .3); return; } if (sim.looseSt[i] === 0 && inV(q.x, q.y)) this.q(`v${q.sec}_0`, q.x, q.y, .86, .4 + i, [1.05, 1.02, 1], 1, .8, 0, .5, .3); });
      if (inV(330, 3640, 200)) { if (!this.nestY) { let y = 3560; while (y < 3740 && g.sampSoil(330, y) < 128) y += 3; this.nestY = y; } this.q('nest', 330, this.nestY + 8, 1, 0, WHITE, 1, 1, 0, .5, .8); if (!this.hatched) this.q('egg', 330, this.nestY - 2, .92, Math.sin(t * 1.4) * .02 + (this.eggShake || 0) * Math.sin(t * 30) * .08, [1.05, 1, .95], 1, .8, 0, .5, 1); }
      G.sprites(this.atlas); this.fossils(t); G.soil();

      /* 土の手前 */
      if (xr > 0 && !this.hideBones) for (const [k, b, q] of bl) this.vertebra(k, b, q, t, xr);
      if (!far) for (const d of this.deco) if (inV(d.x, d.y) && g.sampSoil(d.x, d.y) > 190) { const n = U.hyp(d.x - p.x, d.y - p.y); this.q(d.k, d.x, d.y, d.s, d.a, WHITE, .10 + .20 * U.clamp(1 - n / 460, 0, 1), 1); }
      if (!this.hidePlayer && !far) { // ランプの近くだけ、土の中がうっすら透ける
        for (const [k, b, q] of bl) if (!sim.bst[k][b.i]) { const n = U.hyp(b.x - p.x, b.y - p.y); const a = .34 * U.clamp(1.25 - n / 300, 0, 1); if (a > .01) this.vertebra(k, b, q, t, a); }
        for (const a of g.amber) if (sim.ambSt[a.i] === 0 && inV(a.x, a.y)) { const n = U.hyp(a.x - p.x, a.y - p.y); const v = U.clamp(1.2 - n / 330, 0, 1); if (v > .01) { this.amberAt(a, t, .55 * v); if (Math.sin(t * 2.2 + a.i * 1.7) > .93) this.q('star', a.x + 3, a.y - 4, .5, t, [1, .85, .5], v, 0, 1); } }
        for (const r of g.rocks) if (sim.rockSt[r.i] && inV(r.x, r.y)) { const n = U.hyp(r.x - p.x, r.y - p.y) - r.r; const v = .4 * U.clamp(1.1 - n / 260, 0, 1); if (v > .01) this.q(r.kind === 'geode' ? 'rock1' : 'rock0', r.x, r.y, r.r / 58, r.i * 1.3, WHITE, v, .6); }
        for (const q of g.finds) if (!sim.findSt[q.i] && inV(q.x, q.y)) { const n = U.hyp(q.x - p.x, q.y - p.y); const a = .55 * U.clamp(1.2 - n / 330, 0, 1); if (a > .01) this.q('f_' + q.id, q.x, q.y, .82, q.i, WHITE, a, .5); const w = Math.sin(t * 1.3 + q.i * 2.1); if (w > .8 && n < 760) { const f = (w - .8) * 5 * U.clamp(1.6 - n / 760, 0, 1); this.q('star', q.x + 6, q.y - 7, .5 + .9 * f, t * .6, [1, .93, .7], f, 0, 1); this.q('glow', q.x, q.y, 1.5, 0, [1, .85, .5], .35 * f, 0, 1); } }
        g.loose.forEach((q, i) => { if (sim.looseSt[i] === 0 && !q.float) { const n = U.hyp(q.x - p.x, q.y - p.y); const a = .8 * U.clamp(1.2 - n / 340, 0, 1); if (a > .01) this.q(`v${q.sec}_0`, q.x, q.y, .86, .4 + i, WHITE, a, .5, 0, .5, .3); } });
      }
      if (cy0 < 60) for (const s of this.grass) if (s.x > cx0 && s.x < cx1) { const y = W.surf(s.x); if (g.sampSoil(s.x, y + 9) > 128) this.q(s.k, s.x, y + 5, s.s, Math.sin(t * (1.3 + this.wind * 3) + s.x * .02 + s.p * .2) * (.05 + this.wind * .20) + this.wind * .20, this.dawn > 0 ? [1 - .2 * this.dawn, 1 + .2 * this.dawn, 1] : WHITE, 1, 1, 0, .5, 1); }
      g.secs.forEach((S, k) => this.gate(S, k, t)); for (const [k, b, q] of bl) if (sim.isMissing(k, b.i) && (sim.bst[k][b.i] || U.hyp(b.x - p.x, b.y - p.y) < 260)) this.q('ghost', b.x, b.y, S0(k), Math.atan2(b.ty, b.tx) + (g.secs[k].dir < 0 ? Math.PI : 0), [.85, .95, 1], .5 + .3 * Math.sin(t * 4), 0, .4, .5, 8 / A.uv.ghost.h);
      g.loose.forEach((q, i) => { if (sim.looseSt[i] === 1) { const f = sim.looseT[i], b = g.secs[q.sec].bones[q.bone], e = f * f * (3 - 2 * f); const x = U.lerp(q.x, b.x, e), y = U.lerp(q.y, b.y, e) - Math.sin(f * Math.PI) * 130; this.q('glow', x, y, 3, 0, SC[q.sec], .6, 0, 1); this.q(`v${q.sec}_0`, x, y, 1, U.lerp(.4 + i, Math.atan2(b.ty, b.tx) + (g.secs[q.sec].dir < 0 ? Math.PI : 0), e) + (1 - e) * f * 9, [1.1, 1.05, 1], 1, .3, 0, .5, .2); if (rnd() < .5) this.sparkle(x, y, 1, SC[q.sec], 60); } });
      if (sim.phase === 'ride') for (const s of sim.sparks) if (!s.got && inV(s.x, s.y)) { const pu = 1 + .18 * Math.sin(t * 5 + s.i); this.q('glow', s.x, s.y, .95 * pu, 0, SC[s.sec], .7, 0, 1); this.q('star', s.x, s.y, .62 * pu, t * 1.4 + s.i, [1, .97, .85], 1, 0, .6); }
      if (this.under) this.under(G, t);
      /* 風にのる帯・首まき */
      if (!this.hidePlayer) { for (let i = 0; i + 1 < this.ribbon.length; i++) { const a = this.ribbon[i], b = this.ribbon[i + 1], l = U.hyp(a[0] - b[0], a[1] - b[1]) || 1, nx = -(a[1] - b[1]) / l, ny = (a[0] - b[0]) / l, f = 1 - i / 22, w0 = 13 * f, w1 = 13 * (f - .045); const hot = p.spd > sim.rockV(); const col = hot ? [1, .62, .25] : [1, .86, .6]; G.poly(A.uv.px, [a[0] + nx * w0, a[1] + ny * w0, b[0] + nx * w1, b[1] + ny * w1, b[0] - nx * w1, b[1] - ny * w1, a[0] - nx * w0, a[1] - ny * w0], col[0], col[1], col[2], .30 * f * a[2], .28 * (f - .045) * b[2], 0, 1); }
        const S = this.scarf; for (let i = 0; i + 1 < S.length; i++) { const a = S[i], b = S[i + 1], l = U.hyp(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; const w0 = 4.4 + i * .28, w1 = 4.4 + (i + 1) * .28; const q = i % 2 ? .86 : 1; G.poly(A.uv.px, [a.x + nx * (w0 + 1.2), a.y + ny * (w0 + 1.2), b.x + nx * (w1 + 1.2), b.y + ny * (w1 + 1.2), b.x - nx * (w1 + 1.2), b.y - ny * (w1 + 1.2), a.x - nx * (w0 + 1.2), a.y - ny * (w0 + 1.2)], .23, .10, .12, 1, 1, 1, 0); } for (let i = 0; i + 1 < S.length; i++) { const a = S[i], b = S[i + 1], l = U.hyp(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; const w0 = 4.4 + i * .28, w1 = 4.4 + (i + 1) * .28; const q = i >= S.length - 3 && i % 2 ? 1.25 : 1; G.poly(A.uv.px, [a.x + nx * w0, a.y + ny * w0, b.x + nx * w1, b.y + ny * w1, b.x - nx * w1, b.y - ny * w1, a.x - nx * w0, a.y - ny * w0], .92 * q, .26 * q, .23 * q, 1, 1, .85, 0); } }
      if (this.finds.length) this.findFx(this.dt || .016);
      for (const q of sim.loosePick) if (inV(q.x, q.y)) { this.q('glow', q.x, q.y, .9, 0, [1, .7, .25], .5, 0, 1); this.q(q.big ? 'amb1' : 'amb0', q.x, q.y, .82, q.t * 6, WHITE, 1, .2); }
      G.sprites(this.atlas); if (!this.hidePals || !this.hidePlayer) this.actors(t, inV);
      /* 粒 */
      for (const q of this.parts) { if (!inV(q.x, q.y)) continue; const f = q.t / q.life, u = A.uv[q.k]; let a = q.a; if (q.k === 'ring') a *= (1 - f) * (1 - f); else if (q.k === 'glow') a *= (1 - f) * (1 - f); else a *= f > .6 ? (1 - f) / .4 : 1; const s = q.size / u.w; const sh = q.k === 'star' ? s * (1 - f * .7) : s; G.quad(u, q.x, q.y, u.w * sh * q.sx, u.h * sh, q.rot, q.r, q.g, q.b, a, q.lit, q.add); }
      if (!this.hidePlayer && p.ball && p.spd > sim.rockV()) { const f = U.smooth(sim.rockV(), sim.rockV() + 120, p.spd); this.q('glow', p.x, p.y, 2.1 + .2 * Math.sin(t * 40), 0, [1, .55, .18], .55 * f, 0, 1); this.q('ring', p.x, p.y, .50 + .02 * Math.sin(t * 50), 0, [1, .7, .3], .8 * f, 0, 1); }
      { const und = U.smooth(0, 260, c.y - W.surf(c.x)); for (const m of this.motes) { const mx = ((m.x + t * (6 + this.wind * 60) - c.x * .9) % c.w + c.w) % c.w + c.x - c.w / 2, my = ((m.y + Math.sin(t * .6 + m.p) * 20 - t * 5 - c.y * .9) % c.h + c.h) % c.h + c.y - c.h / 2; if (g.solid(mx, my) > 120) continue; const a = .35 + .3 * Math.sin(t * 1.7 + m.p); this.q('glow', mx, my, m.s * .10, 0, und > .5 ? [1, .85, .6] : [1, .75, .5], a, 0, 1); } if (this.wind > .15 && cy0 < -20 && rnd() < this.wind * .9) this.add('streak', cx0 + rnd() * c.w * .8, W.surf(c.x) - 40 - rnd() * 420, 520 + rnd() * 300, (rnd() - .5) * 30, 1.1, 120, { c: [1, .95, .88], lit: 0, add: 1, a: .14 + .18 * this.dawn }); }
      if (this.over) this.over(G, t); G.sprites(this.atlas);
      G.post({ time: t, fade: this.fade, fadeC: this.fadeC, vig: .55, flash: this.flash * (this.shakeOn ? 1 : .3), grade: this.grade || WHITE });
    }
    /* テントのわきの棚：掘りあてたものが並ぶ */
    shelf() {
      const st = this.sim.findSt; if (!st.some((v) => v)) return; const x = 1086, y = W.surf(1086) + 9; this.q('shelf', x, y, 1, 0, WHITE, 1, 1, 0, .5, 1);
      st.forEach((v, i) => { if (v && !this.finds.some((f) => f.i === i)) this.q('f_' + W.FINDS[i].id, x - 45 + (i % 6) * 18, y - 74 + (i < 6 ? 34 : 65), .34, 0, WHITE, 1, 1, 0, .5, .94); });
    }
    /* 掘りあてた瞬間：頭の上へ上がって見せてから、荷物に入る */
    findFx(dt) {
      const p = this.sim.p; this.finds = this.finds.filter((f) => { f.t += dt; const a = U.smooth(0, .45, f.t), b = U.smooth(1.5, 1.95, f.t); const tx = U.lerp(f.x, p.x, a), ty = U.lerp(f.y, p.y - 84, a) + b * 70 - Math.sin(Math.min(1, f.t / .45) * Math.PI) * 20; const s = (.8 + .55 * a) * (1 - b * .85); this.q('glow', tx, ty, 3.4 * s, 0, [1, .85, .5], .55 * (1 - b), 0, 1); this.q('f_' + W.FINDS[f.i].id, tx, ty, s, Math.sin(f.t * 5) * .08, WHITE, 1, .15); return f.t < 1.95; });
    }
    amberAt(a, t, al) { this.q(a.big ? 'amb1' : 'amb0', a.x, a.y, a.big ? .82 : .74, Math.sin(a.i * 7) * .8, WHITE, al, .55); if (al > .9) this.q('glow', a.x, a.y, a.big ? 1.3 : .7, 0, [1, .65, .2], .28 + .1 * Math.sin(t * 3 + a.i), 0, 1); }
    vertebra(k, b, q, t, al) {
      const sim = this.sim, S = sim.g.secs[k]; if (sim.isMissing(k, b.i)) return; const V = A.VERT[k], u = A.uv[`v${k}_${b.i % 2}`]; const sx = b.len / V[0]; const hit = q.hit, off = Math.sin(hit * Math.PI) * 4 - q.pop * 5 * Math.abs(Math.sin(q.pop * 9)); const an = Math.atan2(b.ty, b.tx) + (S.dir < 0 ? Math.PI : 0) + (b.before && S.dir > 0 ? 0 : 0);
      const fl = S.dir < 0; const x = b.x - b.nx * off, y = b.y - b.ny * off; const sw = this.sway ? this.sway(k, b, t) : 0; const lc = SC[k]; const lt = q.lit * .22; const fy = 8 / u.h;
      this.gl.quad(fl ? [u[2], u[1], u[0], u[3]] : u, x, y + sw, u.w * sx, u.h, an, 1 + lc[0] * lt, 1 + lc[1] * lt - .04 * q.lit, 1 + lc[2] * lt - .06 * q.lit, al, 1 - q.lit * .35, 0, .5, fy);
      if (q.lit > 0) { const L = A.uv['l' + k]; const wv = .5 + .22 * Math.sin(t * 2.1 - b.s * .013); this.gl.quad(L, x, y + sw, L.w * sx, L.h, an, lc[0], lc[1], lc[2], al * Math.min(1, q.lit * wv + hit * .8), 0, .85, .5, 8 / L.h); this.q('glow', x + b.nx * 4, y + b.ny * 4 + sw, 1.5 + hit * 1.4, 0, lc, al * (.08 * q.lit + hit * .32), 0, 1); }
    }
    links(t) { // 節と節をつなぐ、うしろを回りこむ骨（転がれない）
      const g = this.sim.g; for (let k = 0; k < 5; k++) { const S = g.secs[k], N = g.secs[k + 1], e = S.pts[S.pts.length - 1], n = N.pts[0], d = S.dir; if (!this.seen(Math.min(e.x, n.x) - 400, n.y - 300, Math.max(e.x, n.x) + 400, e.y + 200)) continue; if (!this.lk) this.lk = []; if (!this.lk[k]) this.lk[k] = U.curve([[e.x, e.y], [e.x + d * 110, e.y + 8], [n.x - d * 60, e.y - 40], [n.x + d * 60, n.y + 70], [n.x + d * 40, n.y - 70], [n.x, n.y]], 60).pts; const V = A.VERT[k], lit = this.sim.awake[k]; this.lk[k].forEach((q, i) => { const u = A.uv[`v${k}_${i % 2}`]; const c = lit ? SC[k] : [0, 0, 0]; this.gl.quad(u, q.x, q.y, u.w * .72, u.h * .8, Math.atan2(q.ty, q.tx), .40 + c[0] * .16, .37 + c[1] * .16, .38 + c[2] * .16, 1, 1, 0, .5, .3); }); }
    }
    tailTip(t) { // 地面からのぞく、しっぽの先
      if (!this.tip) this.tip = U.curve([[1480, -166], [1410, -178], [1340, -216], [1304, -284], [1322, -358], [1386, -396], [1446, -372], [1452, -318], [1412, -302]], 24).pts; const n = this.tip.length; const lit = this.ba[0][0].lit;
      for (let i = n - 1; i >= 0; i--) { const q = this.tip[i], f = 1 - i / n; const s = .22 + .50 * f; const u = A.uv['v0_' + (i % 2)]; const sw = Math.sin(t * 1.2 + i * .2) * i * .10 * (1 + this.wind); this.gl.quad(u, q.x + sw, q.y, u.w * s * .72, u.h * s, Math.atan2(q.ty, q.tx) + Math.PI, 1.02, .98, .95, 1, 1 - lit * .3, 0, .5, .3); if (lit) this.q('glow', q.x + sw, q.y, .5 + s, 0, SC[0], .25 * lit, 0, 1); }
    }
    gate(S, k, t) {
      const sim = this.sim, G = S.gate; if (sim.awake[k] || !this.seen(G.x - 120, G.y - 120, G.x + 120, G.y + 120)) return; const n = S.count, lit = sim.litCount(k), out = sim.outCount(k); const f = lit / n; this.q('gate', G.x, G.y, .94, f * .9 + .0, [1.15, 1.15, 1.2], 1, .85); const lc = SC[k];
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU, x = G.x + Math.cos(a) * 55.4, y = G.y + Math.sin(a) * 55.4; const on = i < lit, half = i < out; this.q('dot', x, y, .30, 0, on ? lc : half ? [.95, .9, .8] : [.10, .10, .16], on ? 1 : half ? .75 : .8, on ? 0 : .5); if (on) this.q('glow', x, y, .42 + .08 * Math.sin(t * 3 + i), 0, lc, .75, 0, 1); }
      if (f > 0) this.q('glow', G.x, G.y, 3.2, 0, lc, .16 + f * .30, 0, 1);
    }
    head(t) {
      const K = A.SK, e = this.eye || 0, w5 = this.sim.awake[5]; const ox = this.headOff ? this.headOff[0] : 0, oy = (this.headOff ? this.headOff[1] : 0) + Math.sin(t * .8) * 1.2; this.gl.quad([0, 0, 1, .5], K.x + ox, K.y + oy, K.w, K.h, 0, 1, 1, 1, 1, 1, 0, 0, 0); if (w5) this.gl.quad([0, .5, 1, 1], K.x + ox, K.y + oy, K.w, K.h, 0, SC[0][0], SC[0][1], SC[0][2], .35 + .15 * Math.sin(t * 2) + e, 0, .9, 0, 0); this.gl.sprites(this.skull);
      if (e > 0) { this.q('glow', 888 + ox, 3440 + oy, 2.2 + e * 2.6, 0, [1, .72, .25], Math.min(1, e * 1.3), 0, 1); this.q('dot', 888 + ox, 3440 + oy, 1.5 + e, 0, [1, .88, .5], Math.min(1, e * 1.6), 0, .3); this.gl.quad(A.uv.dot, 886 + ox, 3440 + oy, 9, 34, 0, .3, .1, .05, Math.min(1, e * 1.6), 0, 0); this.gl.sprites(this.atlas); }
    }
    fossils(t) { // まだ眠っている仲間（土のうしろ）
      const sim = this.sim, g = sim.g; A.clearDyn(); let any = false; const c = this.cam;
      const P = sim.p, st = { t: this.time, run: P.ground && Math.abs(P.vx) > 24 && !P.ball, ph: this.runPh = (this.runPh || 0) + Math.abs(P.vx) * .0011 * 1.0, air: !P.ground && !P.ball, vx: P.vx, look: [P.aimx * P.face, P.aimy], blink: this.blinkT < 0, happy: this.happy > 0, aim: [P.aimx * P.face, P.aimy], swing: P.swing, dig: P.swing > 0 || this.digging };
      if (!this.hidePlayer) A.into(0, (cx) => { if (P.ball) { A.shell(cx, 17.5, P.spin, true); } else A.toto(cx, st); }, !P.ball && P.face < 0);
      this.pals.forEach((q, i) => { const d = g.pals[i]; const sleeping = q.st === 0 || q.st === 1; const x = q.st === 0 ? d.x : q.x, y = q.st === 0 ? d.y : q.y; if (!this.seen(x - 90, y - 90, x + 90, y + 90)) { q.vis = 0; return; } q.vis = 1; if (i === 0 && P.ball && q.st === 2) { q.vis = 0; return; } any = true; const w = q.st === 1 ? q.wake : 0; A.into(i + 1, (cx) => { cx.save(); if (sleeping) { cx.rotate((1 - w) * -.35); } A.pal[d.id](cx, { t: sleeping ? 0 : q.t, ph: q.ph, run: Math.abs(q.v || 0) > 20, hop: sleeping ? 0 : (q.hop || 0), blink: sleeping || Math.sin(q.t * 1.3 + i) > .985, fly: q.fly && !sleeping, ring: q.ring }); cx.restore(); }, !sleeping && q.face < 0); });
      if (this.baby) A.into(7, (cx) => A.pal.baby(cx, { t: this.time, hop: 0, blink: Math.sin(this.time * 1.7) > .97 }), this.baby.face < 0);
      this.gl.canvasTex(A.dyn, this.dyn); if (any) { g.pals.forEach((d, i) => { const q = this.pals[i]; if (q.st === 2 || !q.vis) return; const w = q.st === 1 ? q.wake : 0; const sc = (q.st === 1 ? 1 + .12 * Math.sin(w * Math.PI) : 1) * 1.12; const jit = q.st === 1 ? Math.sin(this.time * 60) * 2 * w : 0; this.gl.quad(A.dynUV(i + 1), d.x + jit, d.y - w * 10, 128 * sc, 128 * sc, 0, .80 + .4 * w, .76 + .4 * w, .70 + .35 * w, 1, 1 - .5 * w, 0); }); this.gl.sprites(this.dyn); }
      this.fossilNear = null;
    }
    actors(t, inV) {
      const sim = this.sim, p = sim.p, G = this.gl;
      // 眠っている仲間も、ランプの近くではうっすら透ける
      if (!this.hidePlayer) sim.g.pals.forEach((d, i) => { const q = this.pals[i]; if (q.st !== 0 || !q.vis) return; const n = U.hyp(d.x - p.x, d.y - p.y); const a = .36 * U.clamp(1.25 - n / 330, 0, 1); if (a > .01) G.quad(A.dynUV(i + 1), d.x, d.y, 143, 143, 0, 1, .95, .85, a, .5, 0); });
      if (!this.hidePals) this.pals.forEach((q, i) => { if (q.st === 2 && q.vis) G.quad(A.dynUV(i + 1), q.x, q.y - 6, 112, 112, 0, 1.06, 1.03, 1, this.hidePlayer ? 1 : .3 + .7 * U.smooth(16, 44, U.hyp(q.x - this.sim.p.x, q.y - 6 - this.sim.p.y)), .82, 0); });   // 主人公に重なる仲間は、すこし透ける
      if (this.baby) G.quad(A.dynUV(7), this.baby.x, this.baby.y, 118, 118, 0, 1.05, 1.03, 1, 1, .7, 0);
      if (!this.hidePlayer) G.quad(A.dynUV(0), p.x, p.y, 128, 128, p.ball ? 0 : 0, 1.08, 1.05, 1.02, 1, .86, 0); G.sprites(this.dyn);
    }
    /* 画面の px → 地面の中の位置 */
    toWorld(mx, my) { const r = this.canvas.getBoundingClientRect(), c = this.cam; return [c.x + ((mx - r.left) / r.width - .5) * c.w, c.y + ((my - r.top) / r.height - .5) * c.h]; }
    toScreen(x, y) { const r = this.canvas.getBoundingClientRect(), c = this.cam; return [r.left + ((x - c.x) / c.w + .5) * r.width, r.top + ((y - c.y) / c.h + .5) * r.height]; }
  }
  const S0 = (k) => A.VERT[k][0] / 97;
  HO.View = View;
})(window);
