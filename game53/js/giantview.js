/* 夜光図譜 — 巨きなもの・客船・藻の柱・フクロウナギの描画。大きな図版を格子で動かす */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU, MAXR = 22;
  const GOLD = YZ.GOLD;

  const OUT = `out vec2 vUv,vW,vR; `;
  const PART_VS = `in vec2 aPos; uniform vec2 uCam,uRes; uniform float uZ,uT; uniform vec4 uA,uUV,uB,uD; uniform float uFy; ` + OUT + `
  void main(){ vec2 q=aPos; vec2 p=(q-uB.yz)*vec2(uA.z*uB.w,uA.w*uFy); int t=int(uD.x+.5); float k=clamp((uB.y-q.x)/max(uB.y,.001),0.,1.);
    if(t==1){ p.y*=1.+uD.y*sin(uD.z); p.x*=1.+uD.y*.5*sin(uD.z+.7); }
    else if(t==2){ float s=1.-q.x; p.y*=1.+.012*sin(uD.w); p.y+=uD.y*pow(s,1.8)*sin(uD.z-s*2.6)+uD.y*.10*sin(uD.z+.8); }
    else if(t==3){ float a=uD.y*sin(uD.z-k*uD.w)*(.35+.65*k); float c=cos(a),s=sin(a); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c); }
    else if(t==4){ p.y*=mix(1.,.6+.4*cos(uD.z),k); p.y+=uD.y*k*uA.w*sin(uD.z-.5); }
    else if(t==5){ p.y+=uD.y*k*k*sin(uD.z+q.y*3.4-k*3.); p.x+=uD.y*.35*k*sin(uD.z*.7+q.y*5.); }
    float c=cos(uB.x), s=sin(uB.x); vec2 w=uA.xy+vec2(p.x*c-p.y*s,p.x*s+p.y*c); vec2 e=(w-uCam)*uZ; gl_Position=vec4(e.x/uRes.x*2.,-e.y/uRes.y*2.,0.,1.);
    vUv=mix(uUV.xy,uUV.zw,q); vW=w; vR=(q-uB.yz)*vec2(uA.z,uA.w)/900.; }`;
  const STRIP_VS = `layout(location=0) in vec2 aP; layout(location=1) in vec2 aUv; layout(location=2) in vec2 aR; uniform vec2 uCam,uRes; uniform float uZ; ` + OUT + `
  void main(){ vec2 e=(aP-uCam)*uZ; gl_Position=vec4(e.x/uRes.x*2.,-e.y/uRes.y*2.,0.,1.); vUv=aUv; vW=aP; vR=aR; }`;
  const BIG_FS = `uniform sampler2D uLine,uColor,uGlow,uLight,uNoise; uniform vec2 uRes; uniform vec3 uLineC,uInk,uTint; uniform float uT,uAmb,uDim,uAlpha,uFlash,uGK,uSoft; uniform vec4 uRv[${MAXR}]; uniform float uN;
  in vec2 vUv,vW,vR; out vec4 o;
  void main(){ vec4 ln=texture(uLine,vUv), cl=texture(uColor,vUv); if(max(ln.a,cl.a)<.004) discard; vec3 gl=texture(uGlow,vUv).rgb; vec3 L=texture(uLight,gl_FragCoord.xy/uRes).rgb;
    float n=(texture(uNoise,vR*1.1+.13).r-.5)*2.6+(texture(uNoise,vR*4.3).g-.5)*1.1; float rv=0.;
    for(int i=0;i<${MAXR};i++){ if(float(i)>=uN) break; vec4 R=uRv[i]; float e=clamp((R.z-distance(vW,R.xy))/uSoft-n*.42,0.,1.); e=e*e*(3.-2.*e); rv=max(rv,e*R.w); } float ed=rv*(1.-rv)*4.;
    vec3 lc=uLineC*uAmb+L*1.0; float gt=.5+.5*sin(uT*1.3+vR.x*9.+vR.y*5.);
    vec3 un=uInk*ln.a+lc*(ln.r*.95+ln.g*.5)+ln.b*vec3(.5,.72,.85)*(.22+.3*gt);
    vec3 li=cl.rgb*(.5+L*.55+uFlash*.45)*uTint+gl*uGK*(.8+.25*gt+uFlash*2.2);
    vec3 c=mix(un,li,rv)+vec3(1.,.8,.5)*ed*.16*max(ln.a,cl.a); float a=mix(ln.a,cl.a,rv); o=vec4(c*uDim,a)*uAlpha; }`;

  YZ.installGiantView = function (V, sim, big) {
    const G = V.G, gl = G.gl, A = big || YZ.printBig(), rects = A.rects;
    const half = document.createElement('canvas'); half.width = A.w / 2; half.height = A.h / 2; half.getContext('2d').drawImage(A.cv[2], 0, 0, half.width, half.height);
    const tL = G.fromCanvas(A.cv[0]), tC = G.fromCanvas(A.cv[1]), tG = G.fromCanvas(half); for (const c of A.cv) c.width = c.height = 1; half.width = 1;
    const pPart = G.program(PART_VS, BIG_FS, 'part'), pStrip = G.program(STRIP_VS, BIG_FS, 'strip'), strip = new YZ.Mesh(G, [2, 2, 2], 2400);
    // 格子
    const NX = 56, NY = 18, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    { const v = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(i / NX, j / NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null); }
    const RV = new Float32Array(MAXR * 4), RK = new Float32Array(MAXR); let rn = 0;
    const rvClear = () => { rn = 0; }, rv = (x, y, r, k) => { if (rn >= MAXR || k <= .003 || r <= 0) return; RV[rn * 4] = x; RV[rn * 4 + 1] = y; RV[rn * 4 + 2] = r; RV[rn * 4 + 3] = RK[rn] = k; rn++; };
    const common = (pr, o) => {
      G.use(pr); G.set('uRes', V.W, V.H); G.set('uCam', V.cam.x, V.cam.y); G.set('uZ', V.z); G.set('uT', V.t);
      const lc = U.mix3(V.lutAt(V.cam.y, 4), STAR, GE), ink = V.lutAt(V.cam.y, 2); G.set('uLineC', lc[0], lc[1], lc[2]); G.set('uInk', ink[0], ink[1], ink[2]); for (let i = 0; i < rn; i++) RV[i * 4 + 3] = RK[i] * (1 - GE); const T = o.tint || ONE; G.set('uTint', T[0], T[1], T[2]);
      G.set('uAmb', U.lerp(o.amb === undefined ? .34 : o.amb, .84, GE)); G.set('uDim', o.dim === undefined ? 1 : o.dim); G.set('uAlpha', (o.a === undefined ? 1 : o.a) * GA); G.set('uFlash', o.flash || 0); G.set('uGK', o.gk === undefined ? 1 : o.gk); G.set('uSoft', o.soft || 90);
      gl.uniform4fv(pr.u.uRv, RV); G.set('uN', rn); G.tex('uLine', tL); G.tex('uColor', tC); G.tex('uGlow', tG); G.tex('uLight', V.rtL.t); G.tex('uNoise', V.tNoise);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    };
    /** 図版の部品を一枚置く。o: rot, sc, fx, fy, def[型,振幅,位相,遅れ] */
    let GS = 1, GA = 1, GE = 0; const use = g => { GS = g.sc || 1; GA = g.alpha === undefined ? 1 : g.alpha; GE = g.eng || 0; return GA > .004; }; // GE：0＝彩色、1＝星図の線画
    
    const part = (key, x, y, o) => {
      const r = rects[key]; if (!r) return; const sc = (o.sc || 1) * GS, R = Math.hypot(r.w, r.h) * sc; if (!V.seen(x, y, R)) return;
      common(pPart, o); G.set('uA', x, y, r.w * sc, r.h * sc); G.set('uUV', r.u0, r.v0, r.u1, r.v1); G.set('uB', o.rot || 0, r.ax, r.ay, o.fx || 1); G.set('uFy', o.fy || 1); const d = o.def || NONE; G.set('uD', d[0], d[1], d[2], d[3] || 0);
      gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, NX * NY * 6, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
    };
    V.bigPart = part; V.rv = rv; V.rvClear = rvClear;
    const loc = (g, lx, ly) => { const q = g.sc || 1, c = Math.cos(g.rot) * q, s = Math.sin(g.rot) * q; return [g.x + lx * c - ly * s, g.y + lx * s + ly * c]; };
    const lampRv = (lamps, r) => { for (const l of lamps) { if (l.group.done) continue; const left = U.sat((l.litUntil - sim.t) / l.group.hold), age = sim.t - l.litT; if (left > 0) rv(l.x, l.y, r * U.easeOut(age / .5) * (.55 + .45 * U.smooth(0, .3, left)), U.smooth(0, .22, left)); } };
    const see = (g, r) => V.seen(g.x, g.y, r || g.r);

    /* ---------- 島を背負うもの ---------- */
    const turtle = g => {
      if (!use(g) || !see(g, 1100)) return; const T = g.t, aw = g.state !== 'sleep', t = V.t; rvClear(); lampRv(g.group.lamps, 190); if (aw) rv(g.x, g.y - 150, 1300 * U.easeInOut(T / 2.6), 1);
      const up = aw ? U.smooth(1.3, 2.7, T) : 0, sw = aw ? U.smooth(2.2, 5, T) : 0, fl = aw ? Math.exp(-Math.max(0, T - .2) * .9) : 0, wv = t * .95, o = { flash: fl, soft: 110 };
      const F = (k, x, y, rot, am, ph, dim) => { const p = loc(g, x, y); part(k, p[0], p[1], { rot: g.rot + rot, def: [3, am * sw, wv + ph, 1.1], dim, flash: fl, soft: 110 }); };
      F('tFlipB', -330, 6, .42 - .3 * sw, .30, 2.2, .5); F('tFlipF', 270, 4, .36 - .34 * sw, .42, .8, .5);
      const hp = loc(g, U.lerp(396, 420, up), U.lerp(6, -44, up) + 6 * Math.sin(t * .8) * up); part(aw && T > 1.7 && !(T > 6 && Math.sin(T * .8) > .992) ? 'tHead1' : 'tHead0', hp[0], hp[1], { rot: g.rot + U.lerp(.16, -.10, up) + .05 * Math.sin(t * .6) * up, flash: fl, soft: 110 });
      part('tBody', g.x, g.y, Object.assign({ rot: g.rot, def: [1, .006, t * .8] }, o));
      F('tFlipB', -352, 32, .30 - .2 * sw, .32, 1.6, 1);
      F('tFlipF', 252, 34, .30 - .22 * sw, .46, 0, 1);
    };

    /* ---------- 時を巻くもの ---------- */
    const nautilus = g => {
      if (!use(g) || !see(g, 1200)) return; const T = g.t, aw = g.state !== 'sleep', t = V.t; rvClear(); lampRv(g.group.lamps, 210); if (aw) rv(g.x, g.y, 1500 * U.easeInOut(T / 4.4), 1);
      const op = aw ? U.smooth(3.2, 4.8, T) : 0, fl = aw ? .9 * Math.exp(-Math.max(0, T - .4) * .7) : 0; const hp = loc(g, -442, U.lerp(-46, 34, op));
      if (aw && T > 3) part('nHead1', hp[0], hp[1], { rot: g.rot - 1.5, sc: U.lerp(.72, 1.0, U.easeOutBack(op)), def: [5, 26, t * 1.7], soft: 120, flash: fl }); else part('nHead0', hp[0], hp[1], { rot: g.rot - Math.PI / 2, soft: 120 });
      part('nShell', g.x, g.y, { rot: g.rot, def: [1, .004, t * .7], flash: fl * .7, soft: 120, gk: .5, tint: [.80, .78, .80] });
    };

    /* ---------- 帯をひくもの ---------- */
    const ribbon = g => {
      const RB = YZ.RIB, sc = RB.sc, t = sim.t, T = g.t, aw = g.state !== 'sleep'; if (!g.path || g.hide || !use(g)) return; const r = rects.rStrip; let any = false;
      rvClear(); lampRv(g.group.lamps, 170); if (g.state === 'wake') { const q = RB.at(g, U.lerp(RB.len, 0, U.sat(T / 2.4)), t); rv(q.x, q.y + 900, 960, U.sat(T * 4)); if (T > 2.2) rv(g.hx, g.hy, 2200, U.sat((T - 2.2) * 2)); } else if (aw) rv(g.x, g.y, 9999, 1);
      strip.begin(); const st = 34, D = strip.data; let pr = null;
      const N = Math.ceil(RB.len / st);
      for (let i = 0; i <= N; i++) {
        const d = Math.min(RB.len, i * st) + 118 * sc, p = RB.at(g, d, t), tw0 = RB.twist(g, g.s - d), tw = Math.abs(tw0) < .16 ? (tw0 < 0 ? -.16 : .16) : tw0, tp = 1 - .95 * Math.pow(i / N, 2.1), nx = Math.sin(p.ang) * tw * sc * tp, ny = -Math.cos(p.ang) * tw * sc * tp;
        const q = { tx: p.x + nx * 138, ty: p.y + ny * 138, bx: p.x - nx * 82, by: p.y - ny * 82, d }; if (V.seen(p.x, p.y, 160)) any = true;
        if (pr) { const cell = 512 * sc, c0 = Math.floor((pr.d + .01) / cell), a0 = pr.d / cell - c0, a1 = Math.min(1, q.d / cell - c0); const eu = (r.u1 - r.u0) * .006, uu = a => U.lerp(r.u1 - eu, r.u0 + eu, a), V6 = [[pr.tx, pr.ty, a0, 0, pr.d], [pr.bx, pr.by, a0, 1, pr.d], [q.tx, q.ty, a1, 0, q.d], [q.tx, q.ty, a1, 0, q.d], [pr.bx, pr.by, a0, 1, pr.d], [q.bx, q.by, a1, 1, q.d]];
          for (const z of V6) { const k = strip.n++ * strip.stride; D[k] = z[0]; D[k + 1] = z[1]; D[k + 2] = uu(z[2]); D[k + 3] = z[3] ? r.v1 : r.v0; D[k + 4] = z[4] / 900; D[k + 5] = z[3] * .2; } }
        pr = q;
      }
      const fl = g.state === 'wake' ? .5 * Math.exp(-T * .5) : .02, SV = { flash: fl, soft: 120, tint: SILK, gk: .62 }; if (any) { common(pStrip, SV); strip.draw(); }
      const h = RB.at(g, 0, t), nk = RB.at(g, 118 * sc, t), hr = Math.atan2(h.y - nk.y, h.x - nk.x), tw0 = RB.twist(g, g.s - 60), tw = Math.abs(tw0) < .3 ? (tw0 < 0 ? -.3 : .3) : tw0; part(aw && !(g.state === 'wake' && T < 2.3) ? 'rHead1' : 'rHead0', h.x, h.y, Object.assign({ rot: hr, sc, fy: tw, def: [0, 0, 0] }, SV));
    };

    /* ---------- 夜をのむもの ---------- */
    const PR = [560, 420, 400, 360];
    V.whalePose = { tail: 0, tailSp: .5, flip: .04, still: 1 };
    const whale = g => {
      if (g.hide || !use(g) || !see(g, 2500)) return; const T = g.t, aw = g.state !== 'sleep', t = V.t, P = V.whalePose, W = YZ.WHALE; rvClear();
      g.parts.forEach((q, i) => { if (q.done) { const k = U.easeOut((sim.t - g.partT[i]) / 2.2); for (const l of q.lamps) rv(l.x, l.y, U.lerp(170, PR[i], k), 1); } else lampRv(q.lamps, 190); });
      const ey = loc(g, W.eye[0], W.eye[1]); lampRv(g.group.lamps, 240); if (aw) { rn = Math.min(rn, MAXR - 1); rv(ey[0], ey[1], 5200 * U.easeInOut(T / 9), 1); }
      const fl = aw ? .26 * Math.exp(-Math.max(0, T - 5) * .25) * U.smooth(2, 5, T) : 0, o = { rot: g.rot, flash: fl, soft: 150, gk: .9, tint: BELLY };
      let ph = P.phase || 0; const am = P.tail; const dy = am * Math.sin(ph - 2.6) + am * .1 * Math.sin(ph + .8), sl = -Math.atan2(am * (1.8 * Math.sin(ph - 2.6) - 2.6 * Math.cos(ph - 2.6)), 3650);
      const part0 = sim.t - (g.partT[0] || -99), part2 = sim.t - (g.partT[2] || -99); const lift = part0 < 5 ? Math.sin(Math.min(1, part0 / 5) * Math.PI) : 0, fin = part2 < 5 ? Math.sin(Math.min(1, part2 / 5) * Math.PI) : 0;
      const f2 = loc(g, 640, 210); part('wFlip', f2[0], f2[1], Object.assign({}, o, { rot: g.rot + .34, sc: .84, dim: .5, def: [3, P.flip + .02, t * .5 + 1.5, 1.2] }));
      const fk = loc(g, W.x0 + 24, 36 + dy - lift * 60); part('wFluke', fk[0], fk[1], Object.assign({}, o, { rot: g.rot + sl + lift * .22, def: [4, (.10 * U.sat(am / 60) + .03 + lift * .06) * (1 - (P.calm || 0)), U.lerp(ph - 3.0 + lift * 2, Math.round((ph - 3) / TAU) * TAU, P.calm || 0)] }));
      part('wBody', g.x, g.y, Object.assign({}, o, { def: [2, am, ph, t * .5] }));
      const eo = aw && T > 1.2 && GE < .5; part(eo ? 'wEye1' : 'wEye0', ey[0], ey[1], Object.assign({}, o, { rot: g.rot, sc: 1.25, flash: 0, fy: eo ? U.sat((T - 1.2) / .9) * (Math.sin(T * .7) > .995 ? .15 : 1) || .05 : 1 }));
      const f1 = loc(g, 600, 280); part('wFlip', f1[0], f1[1], Object.assign({}, o, { rot: g.rot + .16 - fin * .20, def: [3, P.flip + fin * .06, t * .5, 1.2] }));
    };

    /* ---------- 沈んだ客船 ---------- */
    const ship = s => { GS = GA = 1; GE = 0; if (!V.seen(s.x, s.y, 900)) return; rvClear(); s.nodes = s.nodes || sim.w.nodes.filter(n => n.ship); for (let i = 0; i < s.nodes.length; i += 3) { const n = s.nodes[i]; if (n.lit) rv(n.x, n.y, 170 * U.easeOut((sim.t - n.litT) / 1.2), 1); } const T = s.awake ? sim.t - s.t0 : -1; if (T >= 0) { rn = Math.min(rn, MAXR - 1); rv(s.x, s.y, 1300 * U.easeInOut(T / 3), 1); } part('ship', s.x, s.y, { rot: s.rot, soft: 120, amb: .42, flash: T >= 0 ? .7 * Math.exp(-T * .5) : 0 }); };
    /** 結末：灯をぜんぶ取りもどした船が、海面を帰っていく */
    const HOME = S => { const tb = S.finale.tb; return { x: -760 + 1330 * U.smooth(6.2, 15.4, tb) + 16 * Math.max(0, tb - 11), y: YZ.SURFACE + 34 + 7 * Math.sin(V.t * .8), rot: .012 * Math.sin(V.t * .62), sc: .8 }; }, sails = S => S.finale && S.finale.tb > 6 && S.w.ships[0].awake;
    const shipHome = S => { const h = HOME(S); GS = GA = 1; GE = 0; rvClear(); rv(h.x, h.y, 3000, 1); part('ship', h.x, h.y, { rot: h.rot, sc: h.sc, soft: 120, amb: .5, flash: .55, tint: [.92, .9, .92] }); };

    /* ---------- 石になったもの：灯の届いたところだけ、むかしの色を思い出す ---------- */
    const fossil = f => {
      GS = GA = 1; GE = 0; if (!V.seen(f.x + (f.key === 'arrow' ? 350 : 0), f.y, 520)) return; rvClear(); lampRv(f.group.lamps, 150); const T = f.t0 === undefined ? -1 : sim.t - f.t0;
      if (T >= 0) rv(f.x, f.y, (f.key === 'arrow' ? 980 : 560) * U.easeOut(T / (f.key === 'arrow' ? 1.7 : 2.2)), 1); const bk = f.group.gate && f.group.gate.bT !== undefined ? Math.exp(-(sim.t - f.group.gate.bT) * 1.4) : 0;
      part(f.key, f.x, f.y, { rot: f.rot, soft: 100, amb: .46 + .3 * bk, flash: T >= 0 ? .10 + (f.key === 'flower' ? .08 : .30) * Math.exp(-T * .8) : 0, tint: [.86, .84, .84], gk: T >= 0 ? f.key === 'flower' ? .42 : .75 : 1 });
    };
    V.drawMid = S => { V.flushSprites(); for (const f of S.w.fossils) fossil(f); };

    /* ---------- 藻の柱 ---------- */
    const swayX = (y, t) => 11 * Math.sin(t * .52 + y * .0043) + 4 * Math.sin(t * .93 + y * .011);
    const strands = (S, pre) => {
      const t = V.t; for (const s of sim.w.strands) {
        const p0 = s.pts[0], pn = s.pts[s.pts.length - 1]; if (Math.abs(p0[0] - V.cam.x) > V.halfW + 200 || p0[1] < V.cam.y - V.halfH - 200 || pn[1] > V.cam.y + V.halfH + 200) continue;
        s.sm = s.sm || U.spline(s.pts, 30); const lc = V.lutAt(p0[1], 4), base = p0[1]; let px = null, py = 0;
        for (let i = 0; i < s.sm.length; i++) { const q = s.sm[i], k = U.sat((base - q[1]) / 300), x = q[0] + swayX(q[1], t) * k, y = q[1]; if (px !== null) { const nn = s.nodes[U.clamp(Math.floor((base - 40 - q[1]) / 128), 0, s.nodes.length - 1)], l = nn && nn.lit ? U.sat((sim.t - nn.litT) / .8) : 0, c = U.mix3([lc[0] * .34, lc[1] * .34, lc[2] * .34], [.42, .62, .16], l); V.seg(V.ln2, px, py, x, y, U.lerp(4.6, 2.6, i / s.sm.length), c, .95, 0, 0, 0, 1); } px = x; py = y; }
        V.flushLines(V.ln2, false);
        for (const n of s.nodes) { if (!V.seen(n.x, n.y, 160)) continue; const k = U.sat((base - n.y) / 300), dx = swayX(n.y, t) * k, bx = n.bx, x = n.x; n.bx += dx; n.x += dx; V.node(n, sim, pre); n.bx = bx; n.x = x; }
        V.flushSprites();
      }
    };

    /* ---------- フクロウナギ ---------- */
    const gulper = u => {
      GS = GA = 1; GE = 0; if (!V.seen(u.x, u.y, 420)) return; const fy = u.vfy === undefined ? 1 : Math.abs(u.vfy) < .12 ? .12 * (Math.sign(u.vfy) || 1) : u.vfy, m = u.mouth, lau = u.state === 'laugh', c = Math.cos(u.ang), s = Math.sin(u.ang), t = V.t;
      rvClear(); if (u.lit) rv(u.x, u.y, 900 * U.easeOut((sim.t - u.litT) / 1.4), 1); const o = { amb: .5, soft: 80, flash: lau ? .5 + .3 * Math.sin(t * 20) : 0 };
      const jx = u.x - 34 * c, jy = u.y - 34 * s, wob = [5, 10 + (lau ? 12 : 0), t * (lau ? 14 : 2.4) + u.ph];
      part('gUp', u.x, u.y, Object.assign({}, o, { rot: u.ang - fy * m * .42, fy, def: wob })); part('gLow', u.x, u.y, Object.assign({}, o, { rot: u.ang + fy * (m * .30 - .06), fy: fy * (.82 + .3 * m + .05 * Math.sin(t * 2 + u.ph)), a: .96 }));
      // おなかの灯
      u.belly.forEach((b, i) => { const K = YZ.KINDS[b.type], a = i * 2.4 + t * .5, lx = 78 + Math.cos(a) * 44, ly = 66 + Math.sin(a) * 30, x = u.x + lx * c - ly * fy * s, y = u.y + lx * s + ly * fy * c, k = .5 + .5 * Math.sin(t * 2.2 + i * 1.7); V.glow(x, y, 40, K.rgb, .34 + .3 * k); V.glow(x, y, 13, [1, 1, 1], .4 * k); });
    };

    /* ---------- 噴気孔 ---------- */
    const vents = dt => { for (const v of sim.w.vents) if (V.seen(v.x, v.y, 200) && Math.random() < dt * 9) V.addFx({ k: 'bub', x: v.x + (Math.random() - .5) * 26, y: v.y, vx: (Math.random() - .5) * 14, vy: -58 - Math.random() * 46, life: 1.8 + Math.random() * 1.6, r: 3 + Math.random() * 7, col: [.9, .62, .5] }); };

    V.drawBack = S => { const g = S.G; if (sails(S)) shipHome(S); whale(g.whale); nautilus(g.nautilus); for (const s of S.w.ships) ship(s); ribbon(g.ribbon); turtle(g.turtle); if (V.drawBack2) V.drawBack2(S); };
    V.drawFloor = (S, pre) => { V.flushSprites(); strands(S, pre); };
    V.drawFront = S => {
      V.flushSprites(); for (const u of S.w.gulpers) gulper(u);
      for (const L of S.schools) for (const f of L) if (V.seen(f.x, f.y, 60)) { V.mate(f.type, f.x, f.y, f.ang, f.v, { lit: 1, dim: .8, ph: V.t * 7 + f.ph, amp: 5 }); V.glow(f.x, f.y, 26, f.K.rgb, .1); }
    };
    V.extraLight = S => {
      const g = S.G, t = V.t, T = g.turtle, N = g.nautilus, R = g.ribbon, W = g.whale;
      if (T.state !== 'sleep' && see(T, 1100)) { const k = U.sat(T.t / 2), f = Math.exp(-T.t * .5); V.light(T.x, T.y - 160, 760, [1, .82, .5], .16 * k + .5 * f); }
      if (N.state !== 'sleep' && see(N, 1200)) { const k = U.sat(N.t / 3), f = Math.exp(-N.t * .4); V.light(N.x, N.y, 820, [1, .74, .66], .10 * k + .4 * f); }
      if (R.state !== 'sleep' && !R.hide) for (let i = 0; i < 9; i++) { const p = YZ.RIB.at(R, 60 + i * 215, S.t); V.light(p.x, p.y, 230, [.62, .78, 1], .13); }
      W.parts.forEach((q, i) => { if (q.done) { const f = Math.exp(-(S.t - W.partT[i]) * .8); for (const l of q.lamps) V.light(l.x, l.y, 330, [.8, .72, 1], .12 + .5 * f); } });
      if (W.state !== 'sleep') { const e = loc(W, YZ.WHALE.eye[0], YZ.WHALE.eye[1]); V.light(e[0], e[1], 620, [1, .72, .42], .22 * U.sat(W.t / 2)); }
      else if (!W.group.locked) { const l = W.group.lamps[0]; V.light(l.x, l.y, 420, GOLD, .34 + .14 * Math.sin(t * 2)); }
      for (const f of S.w.fossils) if (f.t0 !== undefined) { const T1 = S.t - f.t0, k = .13 + .22 * Math.exp(-T1 * .7); if (f.key === 'arrow') for (let i = 0; i < 3; i++) V.light(f.x + 90 + i * 210, f.y, 260, [1, .82, .6], k); else V.light(f.x, f.y, 620, [1, .78, .56], k * .62); }
      for (const u of S.w.gulpers) if (u.belly.length) V.light(u.x + Math.cos(u.ang) * 80, u.y + 60, 190, [.6, .9, 1], .16 + .02 * u.belly.length);
    };
    V.drawFx = S => {
      const g = S.G, t = V.t, N = g.nautilus, T = g.turtle, W = g.whale;
      // 目ざめ：房が奥から順に灯る／甲羅に六角の波
      if (N.state !== 'sleep' && N.t < 6 && see(N)) for (let i = 0; i < 40; i++) { const a = U.lerp(15, 2, i / 39), q = YZ.NAUT.at(a, .7), k = N.t * 9 - i; if (k < 0 || k > 9) continue; const p = loc(N, q[0], q[1]), r = YZ.NAUT.r(a) * .34; V.glow(p[0], p[1], r * 1.6, U.mix3([1, .9, .7], [1, .6, .8], (i % 5) / 5), .9 * Math.exp(-k * .45)); }
      if (T.state !== 'sleep' && T.t < 5 && see(T)) for (let i = 0; i < 5; i++) { const k = T.t * .8 - i * .28; if (k > 0 && k < 1) V.add(V.fx, T.x, T.y - 120, 300 + 1900 * U.easeOut(k), 300 + 1900 * U.easeOut(k), .5, [1, .8, .46], (1 - k) * .9, 5, 1, .010, 1 - k); }
      if (!W.group.locked && W.state === 'sleep') { const l = W.group.lamps[0], k = (t * .5) % 1; if (V.seen(l.x, l.y, 300)) { V.add(V.fx, l.x, l.y, 560, 560, 0, GOLD, .5 * (1 - k), 1, .15 + .8 * k, .02, .05); V.glow(l.x, l.y, 120, GOLD, .4 + .16 * Math.sin(t * 3)); } }
      for (const f of S.w.fossils) { if (f.t0 === undefined) continue; const T1 = S.t - f.t0; if (T1 > 4 || !V.seen(f.x, f.y, 1100)) continue;
        if (f.key === 'flower') { for (let i = 0; i < 4; i++) { const k = T1 * .7 - i * .22; if (k > 0 && k < 1) V.add(V.fx, f.x, f.y, 90 + 1500 * U.easeOut(k), 90 + 1500 * U.easeOut(k), 0, [1, .80, .56], (1 - k) * .8, 1, .97, .02, .05); } for (let i = 0; i < 5; i++) { const a = f.rot + i * TAU / 5, k = U.sat(T1 * 1.4), q = Math.exp(-T1 * 1.1); V.add(V.fx, f.x + Math.cos(a) * (60 + 125 * k), f.y + Math.sin(a) * (60 + 125 * k), 60 + 200 * k, 60, a, [1, .66, .50], .20 * q, 2, 1, 0, q); } }
        else { const k = U.sat(T1 / .55), q = Math.exp(-T1 * 1.0); V.add(V.fx, f.x + 358 * k, f.y, 760 * k, 120, 0, [.62, .74, 1], .9 * q, 2, 1, 0, q); if (T1 < 1.2) V.glow(f.x + 716 * k, f.y, 150, [.8, .88, 1], 1.1 * q); } }
      const sh = S.w.ships[0]; if (sh.awake && V.seen(sh.x, sh.y, 1500)) { const T0 = S.t - sh.t0, k = T0 < 9 ? U.smooth(0, 1.4, T0) : .42; for (const q of [[-525, -404, -2.5], [499, -405, -.62]]) { const c = Math.cos(sh.rot), s = Math.sin(sh.rot), x = sh.x + q[0] * c - q[1] * s, y = sh.y + q[0] * s + q[1] * c, a = q[2] + .34 * Math.sin(t * .42 + q[0]), L = 1150; V.add(V.fx, x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, L, 150, a, [1, .88, .62], .26 * k, 2, 1, 0, .8); V.glow(x, y, 60, [1, .9, .7], .8 * k); } }
      if (sails(S)) { const h = HOME(S), c = Math.cos(h.rot) * h.sc, s = Math.sin(h.rot) * h.sc; for (let i = 0; i < YZ.SHIP_PORTS.length; i++) { const q = YZ.SHIP_PORTS[i], x = h.x + q[0] * c - q[1] * s, y = h.y + q[0] * s + q[1] * c; V.glow(x, y, 52, [1, .76, .40], .52 + .10 * Math.sin(t * 2 + i)); V.glow(x, y, 20, [1, .93, .74], 1.3); } }
      if (g.ribbon.state === 'wait') { const p = YZ.RIB.at(g.ribbon, 40, S.t), k = (t * .6) % 1, q = g.ribbon.near ? [1, .85, .54] : [.72, .86, 1], D = YZ.TUNE.board * 2; V.add(V.fx, p.x, p.y, D, D, 0, q, (g.ribbon.near ? .8 : .5) * (1 - k), 1, .2 + .75 * k, .014, .03); if (g.ribbon.near) V.add(V.fx, p.x, p.y, D, D, 0, q, .34, 1, .97, .008, .02); }
    };
    V.giantTick = (dt, S) => {
      vents(dt); for (const u of S.w.gulpers) { const f = Math.cos(u.ang) < 0 ? -1 : 1; u.vfy = u.vfy === undefined ? f : U.damp(u.vfy, f, 9, dt); } const h = S.head, P = V.whalePose; P.phase = (P.phase || 0) + dt * P.tailSp * TAU * .5;
      // 近くに巨きなものがいるときは、体ぜんぶが見えるところまで引く
      let z = 1; for (const k of ['turtle', 'nautilus', 'ribbon', 'whale']) { const g = S.G[k]; const d = k === 'whale' ? (h.y > 10560 ? 0 : 1) : k === 'ribbon' ? Math.max(Math.abs(h.x - g.hx) - 620, h.y < g.y0 - 420 ? 1 : 0, h.y > g.y1 + 200 ? 1 : 0) : U.dist(h.x, h.y, g.hx, g.hy) - g.r; if (d <= 0 && !(k === 'ribbon' && g.state !== 'sleep' && g.state !== 'wake' && g.state !== 'go')) z = Math.min(z, g.zoom); }
      if (S.ride) z = .84; V.zoomWant = z; if (V.finaleTick) V.finaleTick(dt, S);
      for (const k of ['turtle', 'nautilus', 'ribbon']) { const g = S.G[k]; if (g.state !== 'sleep' && !g.painted) { g.painted = true; } }
    };
    V.giantEvent = (e, S) => {
      if (e.e === 'fossil') { const f = e.f; V.shake = .4; if (f.key === 'arrow') for (let i = 0; i < 4; i++) V.splat(f.x + 60 + i * 190, f.y, 260, [1, .80, .56], .9); else V.splat(f.x, f.y, 520, [1, .74, .58], .9); }
      if (e.e === 'ship') { V.shake = .5; for (let i = -3; i <= 3; i++) V.splat(e.ship.x + i * 210, e.ship.y - 90, 420, [1, .84, .5], .95); for (let i = 0; i < 30; i++) V.addFx({ k: 'bub', x: e.ship.x + (Math.random() - .5) * 1100, y: e.ship.y - 60 - Math.random() * 160, vx: 0, vy: -70 - Math.random() * 60, life: 2 + Math.random() * 2, r: 4 + Math.random() * 9, col: [1, .9, .7] }); }
      if (e.e === 'wake') { const g = e.giant; V.shake = 1; V.white = Math.max(V.white, .0); const c = [[1, .82, .5], [1, .74, .66], [.62, .78, 1], [1, .72, .42]][g.idx]; if (g.key === 'turtle') V.splat(g.x, g.y - 100, 900, c, .9); if (g.key === 'nautilus') V.splat(g.x, g.y, 1050, c, .9); if (g.key === 'ribbon') for (let i = 0; i < 6; i++) V.splat(g.hx, U.lerp(g.y0, g.y1, i / 5), 460, c, .9); if (g.key === 'whale') for (let i = 0; i < 7; i++) V.splat(U.lerp(g.x - 1700, g.x + 1700, i / 6), g.y, 700, c, .9); }
      else if (e.e === 'round') { for (const l of e.giant.round.lamps) { V.splat(l.x, l.y, 380, [1, .84, .56], .5); for (let i = 0; i < 3; i++) V.addFx({ k: 'ring', x: l.x, y: l.y, r: 420, life: 1.8, col: [1, .84, .5], a: .8 - .2 * i }).t = -.5 - .3 * i; } }
      else if (e.e === 'beat') { const g = e.giant; V.addFx({ k: 'ring', x: g.x + 420, y: g.y + 60, r: 2100, life: 2.0, col: [1, .62, .46], a: .16, fat: .02 }); for (const l of g.round.lamps) if (l.litUntil < S.t) V.addFx({ k: 'ring', x: l.x, y: l.y, r: 230, life: 1.1, col: [1, .84, .5], a: .5 }).t = -Math.abs(l.x - g.x - 420) / 2600; }
      else if (e.e === 'heart') { const l = e.giant.group.lamps[0]; for (let i = 0; i < 6; i++) V.addFx({ k: 'ring', x: l.x, y: l.y, r: 420, life: 1.5, col: YZ.COLD, a: 1, fat: .03 }).t = -.7 * i; }
      else if (e.e === 'round-done') V.wave = { z: 3, x: e.giant.x + 420, y: e.giant.y, t: V.t };
      else if (e.e === 'ate') { V.burst(e.u.x + e.u.dx * 90, e.u.y + e.u.dy * 90, [1, .62, .5], 22, 300); for (let i = 0; i < 3; i++) V.addFx({ k: 'ring', x: e.u.x, y: e.u.y, r: 330, life: 1.3, col: [1, .55, .42], a: .8 - .2 * i }).t = -.16 * i; }
      else if (e.e === 'part') { const q = e.giant.parts[e.i]; V.shake = .6; for (const l of q.lamps) V.splat(l.x, l.y, 460, [.8, .66, .95], .9); }
      else if (e.e === 'tickle') V.burst(e.u.x, e.u.y, [1, .6, .85], 26, 240); else if (e.e === 'spat') V.burst(e.f.x, e.f.y, e.f.K.rgb, 8, 160); else if (e.e === 'gulped') V.burst(e.f.x, e.f.y, YZ.SILVER, 8, 120, { k: 'mote' });
    };
    YZ.repaintGiants = (v, S) => { for (const k of ['turtle', 'nautilus', 'ribbon']) if (S.G[k].state !== 'sleep') { S.G[k].t = 60; const g = S.G[k], c = [[1, .82, .5], [1, .74, .66], [.62, .78, 1]][g.idx]; if (k === 'ribbon') for (let i = 0; i < 6; i++) v.splat(g.hx, U.lerp(g.y0, g.y1, i / 5), 460, c, .9, true); else v.splat(g.hx, g.hy - 100, 950, c, .9, true); } S.G.whale.parts.forEach(q => { if (q.done) for (const l of q.lamps) v.splat(l.x, l.y, 460, [.8, .66, .95], .9, true); }); for (const f of S.w.fossils) if (f.t0 !== undefined) { if (f.key === 'arrow') for (let i = 0; i < 4; i++) v.splat(f.x + 60 + i * 190, f.y, 260, [1, .80, .56], .9, true); else v.splat(f.x, f.y, 520, [1, .74, .58], .9, true); } };
  };
  const ONE = [1, 1, 1], BELLY = [.9, .86, .9], SILK = [.74, .80, .90], NONE = [0, 0, 0, 0], STAR = [.92, .80, .56];
})(typeof window !== 'undefined' ? window : globalThis);
