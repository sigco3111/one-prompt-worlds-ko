/* 月まで、みずきり ― 1画面を描く手順 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, G = MK.GL, S = MK.Shaders;
  const R = MK.R = { scale: 1, soft: false, draws: [], stars: [], reflect: true };
  let gl, P = {}, noise, refl = null, sky, moonQ, water, lotusVao, lotusBuf, lotusN = 0, canvas;
  const LMAX = 1400, ld = new Float32Array(LMAX * 11);

  R.env = {
    hor: [.16, .22, .36], horMoon: [.42, .42, .48], zen: [.022, .04, .10], moonDir: M.norm([0, .19, -1]), moonCol: [1, .93, .76], moonI: .3,
    fog: .0030, deep: [.012, .035, .075], shal: [.03, .11, .17], wave: 1, path: 0, cloud: 1, aur: 0, fill: .1, hare: 0, pulse: 0, moonSize: .105
  };
  R.cam = { eye: [0, 3, 8], at: [0, 1, 0], fov: .86, roll: 0 };

  R.init = function (cv) {
    canvas = cv; const pr = G.probe(); if (!pr.ok) return false;
    R.soft = pr.soft; R.gpu = pr.name;
    if (!G.init(cv, !pr.soft)) return false;
    gl = G.gl;
    P.sky = G.program(S.skyV, S.skyF, 'sky'); P.moon = G.program(S.moonV, S.moonF, 'moon'); P.mesh = G.program(S.meshV, S.meshF, 'mesh');
    P.water = G.program(S.waterV, S.waterF, 'water'); P.dec = G.program(S.decalV, S.decalF, 'decal'); P.spr = G.program(S.sprV, S.sprF, 'sprite');
    P.lotus = G.program(S.lotusV, S.lotusF, 'lotus'); P.rib = G.program(S.ribV, S.ribF, 'ribbon');
    noise = G.noiseTex();
    sky = G.screenTri(P.sky, [-1, -1, 3, -1, -1, 3]);
    moonQ = G.screenTri(P.moon, [-1, -1, 1, -1, -1, 1, 1, 1]);
    // 水面：近くは細かく、遠くは粗い放射状の板
    const w = [], rs = [0, 6, 16, 40, 110, 320, 1000, 3600], n = 24;
    for (let i = 0; i < rs.length - 1; i++) for (let k = 0; k < n; k++) { const a = k / n * M.TAU, b = (k + 1) / n * M.TAU, q = (r, t) => [Math.cos(t) * r, Math.sin(t) * r]; const A = q(rs[i], a), B = q(rs[i + 1], a), C = q(rs[i], b), D = q(rs[i + 1], b); w.push(...A, ...B, ...C, ...C, ...B, ...D); }
    water = G.screenTri(P.water, w);
    R.spr = G.quads(P.spr, 5200); R.dec = G.quads(P.dec, 1200); R.rib = G.ribbon(P.rib, 6000);
    buildLotus();
    const rnd = M.rng(12); for (let i = 0; i < 620; i++) { const a = rnd() * M.TAU, y = .05 + Math.pow(rnd(), 1.3) * .95, k = Math.sqrt(1 - y * y); R.stars.push([Math.cos(a) * k, y, Math.sin(a) * k, .8 + Math.pow(rnd(), 5) * 3.6, rnd() * 9, rnd()]); }
    if (R.soft) R.scale = .7;
    R.resize(); return true;
  };

  function buildLotus() {
    const v = [], ix = []; let n = 0;
    [[8, 1.35, .10, 1.0, .27], [7, 1.45, .55, .84, .25], [5, 1.5, .98, .62, .2]].forEach(([cnt, cl, op, len, wid], k) => {
      for (let i = 0; i < cnt; i++) { const a = (i + k * .37) / cnt * M.TAU; const U = [0, .3, .62, 1]; for (const u of U) for (const s of [-1, 1]) v.push(u, s, a, cl, op, len, wid); for (let q = 0; q < 3; q++) { const b = n + q * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } n += 8; }
    });
    lotusVao = gl.createVertexArray(); gl.bindVertexArray(lotusVao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const a = P.lotus.a; gl.enableVertexAttribArray(a.aPet); gl.vertexAttribPointer(a.aPet, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(a.aLay); gl.vertexAttribPointer(a.aLay, 4, gl.FLOAT, false, 28, 12);
    lotusBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lotusBuf); gl.bufferData(gl.ARRAY_BUFFER, ld.byteLength, gl.DYNAMIC_DRAW);
    [['iPos', 4, 0], ['iPar', 4, 16], ['iCol', 3, 32]].forEach(([nm, s, o]) => { gl.enableVertexAttribArray(a[nm]); gl.vertexAttribPointer(a[nm], s, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(a[nm], 1); });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
    R.lotusIdx = ix.length;
  }
  R.lotus = function (x, y, z, s, open, rot, glow, r, g, b) {
    if (lotusN >= LMAX) return; let o = lotusN++ * 11;
    ld[o++] = x; ld[o++] = y; ld[o++] = z; ld[o++] = s; ld[o++] = open; ld[o++] = rot; ld[o++] = glow; ld[o++] = 0; ld[o++] = r; ld[o++] = g; ld[o] = b;
  };
  R.mesh = b => G.mesh(b, P.mesh);
  R.add = function (mesh, m, o) { R.draws.push(Object.assign({ mesh, m, wake: -9, lant: [0, 0, 0], r: 6, sway: 1, key: 0, fade: 0, edge: 0, tint: ONE, clip: -99 }, o)); };
  const ONE = [1, 1, 1];

  R.resize = function () {
    const dpr = Math.min(root.devicePixelRatio || 1, 2), cw = canvas.clientWidth || root.innerWidth, ch = canvas.clientHeight || root.innerHeight;
    let w = cw * dpr, h = ch * dpr; const cap = R.soft ? 1280 * 720 : 2560 * 1440, k = Math.min(1, Math.sqrt(cap / (w * h))) * R.scale;
    w = Math.max(320, Math.round(w * k)); h = Math.max(180, Math.round(h * k));
    if (canvas.width !== w || canvas.height !== h || !refl) {
      canvas.width = w; canvas.height = h; if (refl) refl.free();
      const q = R.soft ? .4 : .55; refl = G.target(Math.max(160, Math.round(w * q)), Math.max(90, Math.round(h * q)));
    }
    R.w = w; R.h = h; R.cw = cw; R.ch = ch; R.asp = cw / ch;
  };

  R.begin = function () { R.draws.length = 0; lotusN = 0; R.spr.n = 0; R.dec.n = 0; R.rib.n = 0; };
  /* 世界の点 → 画面(CSS px)。奥にあれば null */
  R.project = function (x, y, z) {
    if (!R.vp) return null; const p = M.xf(R.vp, x, y, z); if (p[3] <= .1) return null;
    return { x: (p[0] * .5 + .5) * R.cw, y: (.5 - p[1] * .5) * R.ch, w: p[3] };
  };
  R.camSetup = function () {
    const c = R.cam, f = M.norm([c.at[0] - c.eye[0], c.at[1] - c.eye[1], c.at[2] - c.eye[2]]);
    let s = M.norm(M.cross(f, [0, 1, 0])), u = M.cross(s, f); if (c.roll) { const a = Math.cos(c.roll), b = Math.sin(c.roll); const s2 = s.map((v, i) => v * a + u[i] * b), u2 = u.map((v, i) => v * a - s[i] * b); s = s2; u = u2; }
    const fov = R.asp < 1.5 ? 2 * Math.atan(Math.tan(c.fov / 2) * Math.min(1.6, 1.5 / R.asp)) : c.fov;
    R.view = M.lookAt(c.eye, c.at, u); R.proj = M.persp(fov, R.asp, .2, 5200); R.vp = M.mul(R.proj, R.view);
    R.r = s; R.u = u; R.f = f; R.tan = [Math.tan(fov / 2) * R.asp, Math.tan(fov / 2)];
  };
  function visible(x, y, z, r) {
    const e = R.cam.eye, dx = x - e[0], dy = y - e[1], dz = z - e[2], d = dx * R.f[0] + dy * R.f[1] + dz * R.f[2]; if (d < -r) return false;
    return Math.abs(dx * R.r[0] + dy * R.r[1] + dz * R.r[2]) < Math.max(d, 0) * R.tan[0] + r * 1.6;
  }
  R.visible = visible;

  function pass(t, mirror) {
    const e = R.env, c = R.cam, flip = mirror ? -1 : 1, vp = mirror ? M.mul(R.vp, M.trs(0, 0, 0, 0, 0, 0, 1, -1, 1)) : R.vp, clip = mirror ? 0 : -99;
    const base = { uHor: e.hor, uHorMoon: e.horMoon, uZen: e.zen, uMoonDir: e.moonDir, uMoonCol: e.moonCol, uMoonI: e.moonI, uFog: e.fog, uCam: c.eye, uT: t, uVP: vp, uNoise: 0, uClip: clip };
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // 空
    gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
    P.sky.use().set(base).set({ uR: R.r, uU: R.u, uF: R.f, uTan: R.tan, uFlip: flip, uCloud: e.cloud, uAur: e.aur }); sky.draw();
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const md = e.moonDir, mr = M.norm(M.cross(md, [0, 1, 0])), mu = M.cross(mr, md), D = 3000;
    P.moon.use().set(base).set({ uC: [c.eye[0] + md[0] * D, (e.moonY === undefined ? c.eye[1] * .2 : e.moonY) + md[1] * D, c.eye[2] + md[2] * D], uR: mr, uU: mu, uS: D * e.moonSize, uFill: e.fill, uHare: e.hare, uPulse: e.pulse }); moonQ.draw(gl.TRIANGLE_STRIP);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    // 立体
    P.mesh.use().set(base);
    for (const q of R.draws) {
      if (mirror && q.noRefl) continue; const x = q.cx === undefined ? q.m[12] : q.cx, z = q.cz === undefined ? q.m[14] : q.cz;
      if (!visible(x, q.m[13], z, q.r)) continue;
      const dd = Math.hypot(x - c.eye[0], z - c.eye[2]); if (dd > (q.far || 1300) || (mirror && dd > 520)) continue;
      P.mesh.set({ uM: q.m, uWake: q.wake, uLant: q.lant, uSway: q.sway, uKey: q.key, uFade: q.fade, uGlowEdge: q.edge, uTint: q.tint });
      gl.bindVertexArray(q.mesh.vao); gl.drawElements(gl.TRIANGLES, q.mesh.n, gl.UNSIGNED_INT, 0);
    }
    if (lotusN) { P.lotus.use().set(base); gl.bindVertexArray(lotusVao); gl.drawElementsInstanced(gl.TRIANGLES, R.lotusIdx, gl.UNSIGNED_SHORT, 0, lotusN); }
    gl.bindVertexArray(null);
    if (!mirror) {
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 6);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, refl.t); gl.activeTexture(gl.TEXTURE0);
      P.water.use().set(base).set({ uRefl: 1, uRes: [R.w, R.h], uWave: e.wave, uPath: e.path, uMoonI: e.moonI * (e.glit || 1), uDeep: e.deep, uShal: e.shal, uRefOn: R.reflect ? 1 : 0 }); water.draw();
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (!mirror) { P.dec.use().set(base); R.dec.draw(); }
    P.rib.use().set({ uVP: vp }); R.rib.draw();
    P.spr.use().set(base).set({ uR: R.r, uU: mirror ? [-R.u[0], R.u[1], -R.u[2]] : R.u, uClip: mirror ? .02 : -99 }); R.spr.draw();
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  R.frame = function (t) {
    if (gl.isContextLost()) return;
    const e = R.cam.eye, st = R.env.starI === undefined ? 1 : R.env.starI;
    const md0 = R.env.moonDir, mc = Math.cos(R.env.moonSize * 1.04); for (const s of R.stars) { if (s[0] * md0[0] + s[1] * md0[1] + s[2] * md0[2] > mc) continue; const tw = .62 + .38 * Math.sin(t * (.7 + s[5] * 1.7) + s[4]); R.spr.add(e[0] + s[0] * 2600, e[1] + s[1] * 2600, e[2] + s[2] * 2600, s[3] * 3.4, .82 + s[5] * .18, .88, 1, tw * st * M.smooth(.04, .2, s[1]), 5, 0, 0, 0); }
    gl.bindBuffer(gl.ARRAY_BUFFER, lotusBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ld, 0, lotusN * 11);
    R.spr.upload(); R.dec.upload(); R.rib.upload();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, noise);
    if (R.reflect) { gl.bindFramebuffer(gl.FRAMEBUFFER, refl.f); gl.viewport(0, 0, refl.w, refl.h); pass(t, true); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h); pass(t, false);
  };

  /* 重ければ画質を一段ずつ下げる（遊びの速さは変えない） */
  let acc = 0, cnt = 0, cool = 2, slow = 0;      // 起動直後は数えない。2回つづけて遅いときだけ下げる
  R.adapt = function (dt) {
    if (!R.auto || dt > .4) return; acc += dt; cnt++; if (cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (cool-- > 0) return;
    slow = a > (R.soft ? .0195 : .0225) ? slow + 1 : 0; if (slow > 1 && R.scale > .42) { slow = 0; R.scale = Math.max(.42, R.scale * .82); if (R.scale < .55) R.lowFx = true; R.resize(); cool = 1; }
  };
  R.auto = true;
})(window);
