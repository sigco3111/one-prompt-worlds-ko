/* 月まで、みずきり ― しぶき・波紋・光の粒 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M;
  const Fx = MK.Fx = { p: [], rip: [], beams: [], trail: [] };
  const MAX = 900, rnd = Math.random;

  Fx.clear = () => { Fx.p.length = Fx.rip.length = Fx.beams.length = Fx.trail.length = 0; };
  Fx.add = function (o) { if (Fx.p.length > MAX) Fx.p.shift(); o.t = 0; Fx.p.push(o); return o; };
  Fx.ripple = function (x, z, size, col, dur, a, kind) { if (Fx.rip.length > 60) Fx.rip.shift(); Fx.rip.push({ x, z, size, col, dur: dur || 1.6, a: a || .6, t: 0, kind: kind || 0 }); };

  /* 水のしぶき。power 0〜1.5 */
  Fx.splash = function (x, z, h, power, col) {
    const n = Math.round(8 + power * 16), dx = M.dirX(h), dz = M.dirZ(h); col = col || [.75, .88, 1];
    for (let i = 0; i < n; i++) {
      const a = rnd() * M.TAU, s = (1.2 + rnd() * 3.4) * (.55 + power * .5);
      Fx.add({ x: x + Math.cos(a) * .3, y: .1, z: z + Math.sin(a) * .3, vx: Math.cos(a) * s + dx * 6 * power * rnd(), vy: (2.4 + rnd() * 4.4) * (.55 + power * .5), vz: Math.sin(a) * s + dz * 6 * power * rnd(), g: 13, life: .45 + rnd() * .5, size: .035 + rnd() * .06, col, a: .9, k: 1, add: 0 });
    }
    Fx.add({ x, y: .25, z, vx: dx * 2, vy: .6, vz: dz * 2, g: 0, life: .5, size: 1.2 + power, grow: 2.2, col, a: .16, k: 2, add: 0 });
  };
  Fx.burst = function (x, y, z, n, spd, col, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = rnd() * M.TAU, b = Math.asin(rnd() * 2 - 1), k = Math.cos(b), s = spd * (.4 + rnd() * .8);
      Fx.add({ x, y, z, vx: Math.cos(a) * k * s, vy: Math.sin(b) * s + (o.up || 0), vz: Math.sin(a) * k * s, g: o.g === undefined ? 2 : o.g, drag: o.drag || 1.6, life: (o.life || .9) * (.6 + rnd() * .7), size: (o.size || .16) * (.6 + rnd()), col: Array.isArray(col[0]) ? col[Math.floor(rnd() * col.length)] : col, a: o.a || .9, k: o.k === undefined ? 0 : o.k, add: o.add || 0, spin: o.spin });
    }
  };
  Fx.glint = (x, y, z, size, col, life) => Fx.add({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, life: life || .4, size, col, a: 1, k: 3, add: 0, shrink: true });
  /* 灯籠から月へのぼる光 */
  Fx.beam = (x, y, z, dir, dur) => Fx.beams.push({ x, y, z, dir, t: 0, dur });

  Fx.update = function (dt) {
    const P = Fx.p;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; if (p.t >= p.life) { P[i] = P[P.length - 1]; P.pop(); continue; }
      if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.g > 3 && p.y < 0 && p.vy < 0) { if (rnd() < .25) Fx.ripple(p.x, p.z, .5 + rnd() * .5, [.5, .7, .9], .5, .25); p.t = p.life; }
    }
    for (let i = Fx.rip.length - 1; i >= 0; i--) if ((Fx.rip[i].t += dt) > Fx.rip[i].dur) Fx.rip.splice(i, 1);
    for (let i = Fx.beams.length - 1; i >= 0; i--) if ((Fx.beams[i].t += dt) > Fx.beams[i].dur) Fx.beams.splice(i, 1);
    for (const q of Fx.trail) q.t += dt; while (Fx.trail.length && Fx.trail[0].t > .75) Fx.trail.shift();
  };

  Fx.draw = function (R) {
    for (const p of Fx.p) {
      const u = p.t / p.life, a = p.a * (p.shrink ? 1 - u : u < .15 ? u / .15 : 1 - M.smooth(.45, 1, u)), s = p.size * (p.grow ? 1 + p.grow * u : p.shrink ? 1 - u * .6 : 1);
      R.spr.add(p.x, p.y, p.z, s, p.col[0], p.col[1], p.col[2], a, p.k, p.add, p.spin ? p.t * p.spin + p.x : p.k === 3 ? 0 : 0, p.st || 0);
    }
    for (const r of Fx.rip) { const u = r.t / r.dur; R.dec.add(r.x, .035, r.z, r.size * (.35 + .65 * M.easeOut(u)), r.col[0], r.col[1], r.col[2], r.a * (1 - u), r.kind === 1 ? 0 : 3, r.kind === 1 ? .9 : .25 + u * .72, r.kind === 1 ? .06 : .05, 0); }
    // 石の尾
    const T = Fx.trail, e = R.cam.eye;
    for (let i = 1; i < T.length; i++) {
      const a = T[i - 1], b = T[i]; if (b.brk) continue; const u0 = 1 - a.t / .75, u1 = 1 - b.t / .75, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      const n = M.norm(M.cross([dx, dy, dz], [e[0] - b.x, e[1] - b.y, e[2] - b.z])), w0 = .17 * u0 * a.w, w1 = .17 * u1 * b.w, c = b.c;
      const nr = q => M.smooth(3.5, 10, Math.hypot(q.x - e[0], q.y - e[1], q.z - e[2])), c0 = [c[0], c[1], c[2], .55 * u0 * u0 * nr(a)], c1 = [c[0], c[1], c[2], .55 * u1 * u1 * nr(b)];      // 目の前を横切る尾は消す
      R.rib.quad([a.x - n[0] * w0, a.y - n[1] * w0, a.z - n[2] * w0], [a.x + n[0] * w0, a.y + n[1] * w0, a.z + n[2] * w0], [b.x - n[0] * w1, b.y - n[1] * w1, b.z - n[2] * w1], [b.x + n[0] * w1, b.y + n[1] * w1, b.z + n[2] * w1], c0, c0, c1, c1);
    }
    for (const b of Fx.beams) {
      const u = b.t / b.dur, L = 900, head = M.easeIO(M.sat(u * 1.7)) * L, tail = M.easeIO(M.sat(u * 1.7 - .62)) * L; const n = 26;
      const s = M.norm(M.cross(b.dir, [0, 1, 0]));
      for (let i = 0; i < n; i++) {
        const q0 = M.lerp(tail, head, i / n), q1 = M.lerp(tail, head, (i + 1) / n), arc = q => Math.sin(M.sat(q / L) * Math.PI) * 30, f = q => [b.x + b.dir[0] * q, b.y + b.dir[1] * q + arc(q), b.z + b.dir[2] * q], A = f(q0), B = f(q1), w0 = .35 + q0 * .006, w1 = .35 + q1 * .006, al = .55 * Math.sin((i + .5) / n * Math.PI), c = [1, .84, .52, al];
        R.rib.quad([A[0] - s[0] * w0, A[1], A[2] - s[2] * w0], [A[0] + s[0] * w0, A[1], A[2] + s[2] * w0], [B[0] - s[0] * w1, B[1], B[2] - s[2] * w1], [B[0] + s[0] * w1, B[1], B[2] + s[2] * w1], c, c, c, c);
        if (i % 3 === 0) R.spr.add(B[0], B[1], B[2], 1.2 + q1 * .02, 1, .85, .55, .5 * al, 0, 0, 0, 0);
      }
    }
  };
})(window);
