'use strict';
/* ほねおこし ― 結末の場面 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W, A = HO.A;
  HO.Ending = function (app) {
    const v = app.view, sim = app.sim, g = sim.g, SC = HO.SC, au = app.audio; let t = 0, D = 0, sp = 0; const done = {}; const once = (k, at, f) => { if (t >= at && !done[k]) { done[k] = 1; f(); } };
    /* しっぽの先から頭、そして空までの1本の道 */
    const raw = [], mark = [];
    g.secs.forEach((S, k) => { S.pts.forEach((p, i) => { if (i % 4 === 0) raw.push([p.x, p.y, k]); }); if (k < 5) { const L = (v.lk && v.lk[k]) || null; const e = S.end, n = g.secs[k + 1].pts[0], d = S.dir; (L || U.curve([[e.x, e.y], [e.x + d * 110, e.y + 8], [n.x - d * 60, e.y - 40], [n.x + d * 60, n.y + 70], [n.x + d * 40, n.y - 70], [n.x, n.y]], 40).pts).forEach((q) => raw.push([q.x, q.y, k])); } });
    const body0 = raw.length; U.curve([[400, 3502], [240, 3540], [130, 3300], [110, 2500], [150, 1500], [420, 700], [900, 260], [1230, -40], [1430, -420], [1760, -720], [2300, -690], [2700, -980], [2420, -1420], [1700, -1500], [900, -1380], [700, -1900], [1500, -2600], [3000, -3600], [6000, -6200], [12000, -14000], [22000, -24000]], 24).pts.slice(1).forEach((q) => raw.push([q.x, q.y, 5]));
    const P = []; let s = 0; raw.forEach((q, i) => { if (i) s += U.hyp(q[0] - raw[i - 1][0], q[1] - raw[i - 1][1]); P.push([q[0], q[1], s, q[2]]); if (i === body0 - 1) mark.push(s); }); const BL = mark[0];
    const at = (d) => { let a = 0, b = P.length - 1; if (d <= 0) return [P[0][0], P[0][1], P[1][0] - P[0][0], P[1][1] - P[0][1], 0]; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] <= d) a = m; else b = m; } const A0 = P[a], B0 = P[b], f = U.clamp((d - A0[2]) / ((B0[2] - A0[2]) || 1), 0, 1); return [U.lerp(A0[0], B0[0], f), U.lerp(A0[1], B0[1], f), B0[0] - A0[0], B0[1] - A0[1], A0[3]]; };
    const seg = []; for (let d = 60; d < BL - 585; d += 82) { const q = at(d); seg.push({ d, k: q[4], z: Math.min(1.25, .45 + d / BL * 1.1) }); }
    const cam = v.cam, from = { x: cam.x, y: cam.y, z: cam.z }; const go = (x, y, z, k, dt) => { cam.x = U.damp(cam.x, x, k, dt); cam.y = U.damp(cam.y, y, k, dt); cam.z = Math.exp(U.damp(Math.log(cam.z), Math.log(z), k, dt)); v.size(); };
    const caught = sim.stat.sparks || 0; app.ui.hudFaint(true); v.eye = 0;
    let far = 0, moving = false, shot = 'eye', burst = 0;
    v.sway = (k, b, tt) => shot === 'wide' && !moving ? Math.sin(tt * 3 - b.s * .006 + k) * 16 * U.smooth(4, 7, t) : 0;
    v.cine = (dt) => {
      t += dt; if (app.skipHeld) t += dt * 5;
      if (shot === 'eye') { go(900, 3400, .92, 1.6, dt); v.eye = U.smooth(1.2, 3.2, t) * 1.0; if (t > 1.2) v.quake(3 + t * 1.6); }
      once('a0', .2, () => { app.audio.on({ t: 'gongsoft' }, sim); }); once('a1', 1.3, () => { au.on({ t: 'wake', sec: 5 }, sim); });
      once('w', 3.9, () => { shot = 'wide'; v.hidePlayer = v.hidePals = true; v.fade = 1; cam.x = 2090; cam.y = 1700; cam.z = .172; v.size(); app.ui.story("용이 눈을 뜬다.", 3.2, 1); seg.forEach((q, i) => v.waves.push({ t: .2 + i * .012, f: () => { q.hit = 1; } })); });
      if (shot === 'wide') { v.xray = U.smooth(3.9, 5.2, t); cam.z = .172 + (t - 3.9) * .0016; v.size(); v.quake(8); once('mv', 7.6, () => { moving = true; v.hideBones = true; v.ba.forEach((a) => a.forEach((b) => { b.lit = 0; })); v.headGone = true; au.on({ t: 'wake', sec: 3 }, sim); }); }
      if (moving) { sp = U.damp(sp, shot === 'wide' ? 900 : 3100, 1.6, dt); D += sp * dt; }
      once('s', 9.4, () => { shot = 'sky'; v.fade = 1; v.xray = 0; cam.x = 1560; cam.y = -330; cam.z = .60; v.size(); const need = P.findIndex((q, i) => i > body0 && q[1] < 200); D = Math.max(D, P[need][2] - BL); v.gust = 14; v.gustSec = 0; });
      if (shot === 'sky') {
        cam.x = U.damp(cam.x, 1640, .5, dt); cam.y = U.damp(cam.y, -470, .35, dt); v.size(); const hd = BL + D; const h = at(hd);
        if (h[1] < 120 && !burst) { burst = 1; g.brush(1235, -20, 95); g.brush(1180, 70, 95); sim.dirty = [0, 0, 1, 1]; v.quake(26); v.flash = .5; for (let i = 0; i < 7; i++) v.chunks(1235 + (Math.random() - .5) * 120, -90, 20, 0, 720, 0, .9); au.on({ t: 'blast' }, sim); au.on({ t: 'wake', sec: 0 }, sim); app.ui.story("자, 크게 숨을 들이마시고.", 3); }
        if (burst && D < BL * .98) { v.quake(5); if (Math.random() < dt * 34) v.chunks(1235 + (Math.random() - .5) * 90, -70, 3, 0, 420, 0, .6); }
        v.dawn = U.smooth(12.5, 20, t); v.wind = Math.max(v.wind, U.smooth(10, 14, t)); v.windT = 1;
        once('n1', 12, () => { au.fin(); });
        once('g', 18.2, () => { shot = 'hill'; v.fade = 1; const p = sim.p; p.ball = false; p.ground = 1; p.x = 1395; p.y = W.surf(1395) - 14; p.vx = p.vy = 0; p.face = 1; p.aimx = .7; p.aimy = -.7; v.hidePlayer = v.hidePals = false; v.trail = []; for (let i = 0; i < 90; i++) { const x = 1395 - i * 6; v.trail.push([x, W.surf(x) - 14]); } v.pals.forEach((q, i) => { if (q.st === 2) { q.x = 1340 - i * 44; q.y = W.surf(q.x) - 20; q.joy = 3; } }); v.baby = { x: 1470, y: W.surf(1470) - 60, face: -1 }; v.hatched = true; v.happy = 99; cam.x = 1420; cam.y = -290; cam.z = 1.12; v.size(); moving = false; v.scarf.forEach((q) => { q.x = q.ox = p.x; q.y = q.oy = p.y; }); });
      }
      if (shot === 'hill') {
        far += dt; v.dawn = 1; v.wind = v.windT = 1; go(1440, -262, 1.12, .5, dt); const b = v.baby, tt = v.time; b.x = 1490 + Math.sin(tt * .9) * 44; b.y = W.surf(b.x) - 78 + Math.sin(tt * 2.3) * 12; b.face = Math.cos(tt * .9) > 0 ? 1 : -1; if (Math.random() < dt * 20) v.add('chunk0', cam.x - cam.w / 2, -700 + Math.random() * 600, 300 + Math.random() * 260, 30 + Math.random() * 60, 5, 6 + Math.random() * 5, { c: [1, .75, .72], vr: 4, a: .9 });
        once('t1', 19.6, () => app.ui.story("바람이 불었다.", 3.4)); once('t2', 23.6, () => app.ui.story("용은 알을 품고 잠들어 있었다.<br>누군가 깨우러 오기를 줄곧 기다리며.", 5)); once('t3', 29.4, () => app.ui.story("좋은 아침이야.", 3.2)); once('end', 33.6, () => app.showEnd());
      }
    };
    const eyeAt = (x, y, r, z, fl) => { const ex = -300 * z, ey = (fl ? -66 : 66) * z; const px = x + Math.cos(r) * ex - Math.sin(r) * ey, py = y + Math.sin(r) * ex + Math.cos(r) * ey; v.q('dot', px, py, 5.2 * z, 0, [1, .80, .36], 1, 0, .2); v.q('glow', px, py, 6 * z, 0, [1, .7, .25], .9, 0, 1); };
    v.under = (G, tt) => {
      if (shot === 'wide' && !moving) for (const q of seg) if (q.hit) { q.hit = Math.max(0, q.hit - .02); const a = at(q.d); v.q('glow', a[0], a[1], 4.4 * q.hit, 0, SC[q.k], .6 * q.hit, 0, 1); }
      if (!moving) return; const c = v.cam, big = shot === 'wide' ? 1.5 : 1.9;
      for (let i = 0; i < caught; i++) { const a = at(BL * ((i * .618) % 1) + D - 40); if (Math.abs(a[0] - c.x) > c.w * .6 || Math.abs(a[1] - c.y) > c.h * .6 || (shot === 'sky' && a[1] > W.surf(a[0]) - 6)) continue; const l = U.hyp(a[2], a[3]) || 1, o = Math.sin(tt * 2.2 + i * 1.7) * 95 + (i % 2 ? 60 : -60); v.q('glow', a[0] - a[3] / l * o, a[1] + a[2] / l * o, 1.5 * big, 0, [1, .95, .7], .55, 0, 1); v.q('star', a[0] - a[3] / l * o, a[1] + a[2] / l * o, (.5 + .16 * Math.sin(tt * 7 + i)) * big, tt + i, [1, .98, .86], 1, 0, .8); }   // 受けとめた光が、竜といっしょにのぼる
      for (const q of seg) { const a = at(q.d + D); if (Math.abs(a[0] - c.x) > c.w * .5 + 300 || Math.abs(a[1] - c.y) > c.h * .5 + 300) continue; if (shot === 'sky' && a[1] > W.surf(a[0]) - 6) continue; const l = U.hyp(a[2], a[3]) || 1, tx = a[2] / l, ty = a[3] / l; const wob = Math.sin(tt * 4 - q.d * .006) * 12; const x = a[0] - ty * wob, y = a[1] + tx * wob, an = Math.atan2(ty, tx); const z = q.z * big, col = SC[q.k], u = A.uv[`v${Math.min(4, q.k)}_0`], up = tx < 0;
        v.q('glow', x, y, 5.2 * z, 0, col, .30, 0, 1); if (q.d % 164 < 82 && q.d > BL * .3 && q.d < BL * .86) { const rf = Math.sin(tt * 5 - q.d * .01) * .12; v.q('rib', x, y, .82 * z, an + (up ? Math.PI : 0) + rf, [1, .95, .9], 1, .5, 0, .72, .03, up); }
        G.quad(up ? [u[2], u[3], u[0], u[1]] : u, x, y, 92 * z * 1.22, u.h * z * .96, an, 1.05 + col[0] * .2, 1 + col[1] * .2, .95 + col[2] * .2, 1, .45, 0, .5, .3); v.q('streak', x + ty * 20 * z * (up ? -1 : 1), y - tx * 20 * z * (up ? -1 : 1), 1.3 * z, an + Math.sin(tt * 6 - q.d * .01) * .3, col, .7, 0, 1); }
      const h = at(BL + D - 560), h2 = at(BL + D - 470); const an = Math.atan2(h2[1] - h[1], h2[0] - h[0]); if (Math.abs(h[0] - c.x) < c.w && Math.abs(h[1] - c.y) < c.h && (shot === 'wide' || h[1] < W.surf(h[0]) + 60)) { G.sprites(v.atlas); const K = A.SK, z = big * .74, fl = Math.cos(an) > 0; v.q('glow', h[0] + Math.cos(an) * 300 * z, h[1] + Math.sin(an) * 300 * z, 15 * z, 0, [1, .75, .4], .5, 0, 1); G.sprites(v.atlas); G.quad(fl ? [0, .5, 1, 0] : [0, 0, 1, .5], h[0], h[1], K.w * z, K.h * z, an + Math.PI, 1.15, 1.08, 1, 1, .4, 0, .90, fl ? .55 : .45); G.quad(fl ? [0, 1, 1, .5] : [0, .5, 1, 1], h[0], h[1], K.w * z, K.h * z, an + Math.PI, 1, .8, .4, .9, 0, .9, .90, fl ? .55 : .45); G.sprites(v.skull); eyeAt(h[0], h[1], an + Math.PI, z, fl); }
    };
    v.over = (G, tt) => { // 朝の空をめぐる竜（とおくの姿）
      if (shot !== 'hill') return; const c = v.cam, pos = (d) => { const a = tt * .34 - d; return [c.x + Math.sin(a) * c.w * .36 + Math.sin(a * 2.7) * 26, c.y - c.h * .20 + Math.sin(a * 2) * c.h * .115 + Math.cos(a * 3.1) * 12]; };
      for (let i = 84; i >= 0; i--) { const q = pos(i * .030), n = pos(i * .030 - .02), z = i < 8 ? .7 + i * .05 : 1.12 - i * .0105; const k = Math.max(0, 5 - ((i / 15) | 0)), an = Math.atan2(n[1] - q[1], n[0] - q[0]); v.q('glow', q[0], q[1], 1.1 * z, 0, SC[k], .30, 0, 1); G.quad(A.uv.v3_0, q[0], q[1], 40 * z, 23 * z, an, .20, .16, .30, .85, 0, 0); G.quad(A.uv.v3_0, q[0], q[1], 34 * z, 17 * z, an, 1.1, 1.05, .98, 1, .2, 0); if (i % 3 === 0) v.q('streak', q[0], q[1] - 8 * z, .42 * z, an + .5 + Math.sin(tt * 5 + i) * .2, SC[k], .7, 0, 1); }
      for (let i = 0; i < caught; i++) { const b = pos(.12 + ((i * .618) % 1) * 2.5), o = 16 + (i * 7 % 5) * 8, a = tt * .9 + i * 2.4, x = b[0] + Math.cos(a) * o, y = b[1] + Math.sin(a) * o * .8; v.q('glow', x, y, .62, 0, [1, .93, .62], .6, 0, 1); v.q('star', x, y, .30 + .10 * Math.sin(tt * 6 + i), tt + i, [1, .98, .84], 1, 0, .9); }
      const q = pos(0), n = pos(-.03), an = Math.atan2(n[1] - q[1], n[0] - q[0]), fl = Math.cos(an) > 0; G.sprites(v.atlas); const su = fl ? [0, .5, 1, 0] : [0, 0, 1, .5], sy = fl ? .55 : .45; [[-3, 0], [3, 0], [0, -3], [0, 3]].forEach((o) => G.quad(su, q[0] + o[0], q[1] + o[1], 156, 104, an + Math.PI, .20, .16, .30, .8, 0, 0, .88, sy)); G.quad(su, q[0], q[1], 156, 104, an + Math.PI, 1.15, 1.1, 1.0, 1, .2, 0, .88, sy); G.sprites(v.skull); eyeAt(q[0], q[1], an + Math.PI, 156 / A.SK.w, fl);
    };
  };
  HO.clearEnding = function (v) { v.cine = null; v.under = v.over = v.sway = null; v.eye = 0; v.xray = 0; v.hideBones = v.headGone = v.hatched = false; v.baby = null; v.hidePlayer = v.hidePals = false; v.dawn = 0; v.happy = 0; };
})(window);
