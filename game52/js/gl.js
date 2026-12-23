'use strict';
/* ほねおこし ― WebGL2 の描画。空と地層は ground.js、骨や人物は atlas の絵を灯りの中に置く。 */
(function (root) {
  const HO = root.HO, U = HO.U;

  const VS_FULL = `#version 300 es
  in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;

  const VS_SPR = `#version 300 es
  layout(location=0) in vec2 aP; layout(location=1) in vec2 aT; layout(location=2) in vec4 aC; layout(location=3) in vec2 aM;
  uniform vec2 uCam; uniform vec2 uView; out vec2 t; out vec4 c; out vec2 m; out vec2 s; out vec2 w;
  void main(){ t=aT; c=aC; m=aM; w=aP; vec2 q=(aP-uCam)/uView*2.; gl_Position=vec4(q.x,-q.y,0.,1.); s=gl_Position.xy*.5+.5; }`;
  /* m.x : 灯りの効き（0=自分で光る 1=まわりの灯りに従う） m.y : 加算の割合 */
  const FS_SPR = `#version 300 es
  precision mediump float; in vec2 t; in vec4 c; in vec2 m; in vec2 s; in vec2 w; out vec4 o;
  uniform sampler2D uTex; uniform sampler2D uLight; uniform vec3 uAmb0; uniform vec3 uAmb1; uniform float uSurf;
  float surfY(float x){ float a=(x-1500.)/330.,b=(x-560.)/300.,cc=(x-2950.)/420.; return -150.*exp(-a*a)-70.*exp(-b*b)-60.*exp(-cc*cc)-12.*sin(x/170.)+6.*sin(x/61.); }
  void main(){
    vec4 q=texture(uTex,t); if(q.a<.004&&q.r+q.g+q.b<.004) discard;
    vec3 lt=texture(uLight,s).rgb; { float mm=max(lt.r,max(lt.g,lt.b)); lt/=(1.+mm*.75); } float sky=uSurf>0.?1.-smoothstep(0.,280.,w.y-surfY(w.x)):0.;
    vec3 l=mix(vec3(1.),mix(uAmb1,uAmb0,sky)+lt*1.5,m.x);
    vec4 r=vec4(q.rgb*c.rgb*l,q.a)*c.a; r.a*=1.-m.y; o=r;
  }`;

  const VS_LIT = `#version 300 es
  layout(location=0) in vec2 aP; layout(location=1) in vec3 aQ; layout(location=2) in vec3 aC; uniform vec2 uCam; uniform vec2 uView; out vec3 q; out vec3 c;
  void main(){ q=aQ; c=aC; vec2 z=(aP-uCam)/uView*2.; gl_Position=vec4(z.x,-z.y,0.,1.); }`;
  const FS_LIT = `#version 300 es
  precision highp float; in vec3 q; in vec3 c; out vec4 o; void main(){ float d=length(q.xy); float a=max(0.,1.-d); a=a*a*(1.+1.4*a)*q.z; o=vec4(c*a,1.); }`;

  const FS_BLOOM = `#version 300 es
  precision mediump float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform float uTh;
  void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)/9.); vec3 c=texture(uT,v+uD*float(i)).rgb; if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh,uTh+.45,l); } s+=c*g; w+=g; } o=vec4(s/w,1.); }`;
  const FS_POST = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform sampler2D uB; uniform sampler2D uNoise; uniform float uNL; uniform float uTime; uniform float uFade; uniform vec3 uFadeC; uniform float uVig; uniform vec3 uGrade; uniform float uFlash;
  void main(){
    vec3 c=texelFetch(uT,ivec2(gl_FragCoord.xy),0).rgb+textureLod(uB,v,0.).rgb;
    c=c*uGrade; c=1.-exp(-c*1.18); c=pow(c,vec3(.93)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.14);
    vec2 q=v-.5; c*=1.-uVig*dot(q,q)*1.25; c+=(textureLod(uNoise,v*vec2(2.5,1.4)+fract(uTime*7.1),uNL).b-.5)*.022;
    c+=uFlash*vec3(1.,.93,.78); c=mix(c,uFadeC,uFade); o=vec4(c,1.);
  }`;

  /* にじみ2枚を、仕上げの前に小さい1枚へまとめる */
  const FS_SUM = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uB1; uniform sampler2D uB2; void main(){ o=vec4(textureLod(uB1,v,0.).rgb*.42+textureLod(uB2,v,0.).rgb*.55,1.); }`;

  const QUAD = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  class GL {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error("WebGL 2를 사용할 수 없습니다.");
      this.hdr = !!gl.getExtension('EXT_color_buffer_float');
      gl.getExtension('OES_texture_float_linear');
      this.VS_FULL = VS_FULL;
      this.pSpr = this.prog(VS_SPR, FS_SPR); this.pLit = this.prog(VS_LIT, FS_LIT);
      this.pBloom = this.prog(VS_FULL, FS_BLOOM); this.pSum = this.prog(VS_FULL, FS_SUM); this.pPost = this.prog(VS_FULL, FS_POST);
      this.full = gl.createVertexArray(); gl.bindVertexArray(this.full);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      // スプライト
      this.MAXQ = 6000; this.sv = new Float32Array(this.MAXQ * 4 * 10); this.sn = 0;
      this.vaoS = gl.createVertexArray(); gl.bindVertexArray(this.vaoS);
      this.vbS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbS); gl.bufferData(gl.ARRAY_BUFFER, this.sv.byteLength, gl.DYNAMIC_DRAW);
      const st = 40; [[0, 2, 0], [1, 2, 8], [2, 4, 16], [3, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); });
      const ix = new Uint16Array(this.MAXQ * 6); for (let i = 0; i < this.MAXQ; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      // 灯り
      this.lv = new Float32Array(9000 * 8); this.ln = 0;
      this.vaoL = gl.createVertexArray(); gl.bindVertexArray(this.vaoL);
      this.vbL = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbL); gl.bufferData(gl.ARRAY_BUFFER, this.lv.byteLength, gl.DYNAMIC_DRAW);
      [[0, 2, 0], [1, 3, 8], [2, 3, 20]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
      gl.bindVertexArray(null);
      this.tNoise = this.noise();
      this.ground = new HO.Ground(this);
    }
    prog(vs, fs) {
      const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
      if (vs === VS_FULL) gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    }
    tex(w, h, ifmt, fmt, type, data, o) {
      const gl = this.gl; o = o || {};
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
      const wr = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, o.near ? gl.NEAREST : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.near ? gl.NEAREST : o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (o.mip && data) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    /* くり返し使えるノイズ：r,g なめらか b 粒 a 石ころ模様 */
    noise() {
      const N = 512, d = new Uint8Array(N * N * 4), rnd = U.rng(77);
      const lat = {};
      const vn = (x, y, f, k) => { const key = f + '_' + k; let L = lat[key]; if (!L) { L = lat[key] = new Float32Array(f * f); for (let i = 0; i < f * f; i++) L[i] = rnd(); } x *= f; y *= f; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (p, q) => L[((q % f + f) % f) * f + ((p % f + f) % f)]; return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v; };
      const C = 14, pts = []; for (let i = 0; i < C * C; i++) pts.push([rnd(), rnd(), rnd()]);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N; let a = 0, b = 0, w = 0;
        for (let o = 0, f = 4, m = 1; o < 5; o++, f *= 2, m *= 0.52) { a += vn(u, v, f, 1) * m; b += vn(u, v, f, 2) * m; w += m; }
        const cx = Math.floor(u * C), cy = Math.floor(v * C); let d1 = 9, r1 = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = pts[((cy + j + C) % C) * C + (cx + i + C) % C]; const dx = (cx + i + q[0]) - u * C, dy = (cy + j + q[1]) - v * C, dd = Math.hypot(dx, dy * 1.25); const rr = 0.16 + q[2] * 0.30; const e = dd / rr; if (e < d1) { d1 = e; r1 = q[2]; } }
        const i = (y * N + x) * 4;
        const st = (z) => U.clamp((z / w - 0.5) * 1.7 + 0.5, 0, 1) * 255;
        d[i] = st(a); d[i + 1] = st(b); d[i + 2] = rnd() * 255; d[i + 3] = r1 > 0.45 ? U.clamp(1.5 - d1 * 0.68, 0, 1) * 255 : U.clamp(vn(u, v, 128, 3), 0, 1) * 170;
      }
      return this.tex(N, N, this.gl.RGBA8, this.gl.RGBA, this.gl.UNSIGNED_BYTE, d, { repeat: true, mip: true });
    }
    canvasTex(cv, old) {
      const gl = this.gl; const t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (!old) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
      return t;
    }
    staticTex(cv) { const gl = this.gl, t = this.canvasTex(cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; }
    setLayer(g) { this.ground.setLayer(g); }
    setField(g) { this.ground.setField(g); }
    fbo(w, h, hdr) {
      const gl = this.gl; const t = hdr && this.hdr ? this.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null) : this.tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { f, t, w, h };
    }
    resize(w, h) {
      if (this.w === w && this.h === h) return; this.w = w; this.h = h; const gl = this.gl;
      for (const k of ['fS', 'fL', 'b1', 'b1b', 'b2', 'b2b', 'bs']) if (this[k]) { gl.deleteFramebuffer(this[k].f); gl.deleteTexture(this[k].t); }
      this.fS = this.fbo(w, h, true); const q = (n) => [Math.max(2, Math.ceil(w / n)), Math.max(2, Math.ceil(h / n))];
      this.fL = this.fbo(...q(4), true); this.b1 = this.fbo(...q(4)); this.b1b = this.fbo(...q(4)); this.b2 = this.fbo(...q(12)); this.b2b = this.fbo(...q(12)); this.bs = this.fbo(...q(4), true);
    }
    /* ---- 1こま ---- */
    begin(cam) { this.cam = cam; this.ln = 0; this.sn = 0; }
    light(x, y, r, col, a) {
      const c = this.cam; if (x + r < c.x - c.w / 2 || x - r > c.x + c.w / 2 || y + r < c.y - c.h / 2 || y - r > c.y + c.h / 2) return;
      if (this.ln + 6 > 8900) return;
      const P = QUAD, v = this.lv;
      for (const q of P) { const k = this.ln++ * 8; v[k] = x + q[0] * r; v[k + 1] = y + q[1] * r; v[k + 2] = q[0]; v[k + 3] = q[1]; v[k + 4] = a; v[k + 5] = col[0]; v[k + 6] = col[1]; v[k + 7] = col[2]; }
    }
    /* 影のできる灯り（掘り手のランプ） */
    lamp(x, y, r, col, a, solid) { for (let i = 0; i < 5; i++) { const t = i / 5 * U.TAU; this.lamp1(x + Math.cos(t) * 13, y + Math.sin(t) * 13, r, col, a / 5, solid); } }
    lamp1(x, y, r, col, a, solid) {
      const N = 96, v = this.lv, G = this.ground, ds = this.lampD || (this.lampD = new Float32Array(N + 1)); if (!this.lampC) { this.lampC = []; for (let i = 0; i <= N; i++) this.lampC.push([Math.cos(i / N * U.TAU), Math.sin(i / N * U.TAU)]); } const C = this.lampC;
      // 升の仕分け（ground.js）で空洞・土の中と分かる所は、細かく調べない
      for (let i = 0; i < N; i++) { const c = C[i][0], s = C[i][1]; let d = 6; for (; d < r; d += 9) { const px = x + c * d, py = y + s * d, k = G.at(px, py); if (k === 2 || (k === 1 && !(solid(px, py) < 128))) break; } ds[i] = Math.min(r, d + 44); }
      ds[N] = ds[0]; let k = this.ln * 8, wx = x, wy = y; this.ln += N * 3;
      for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) { if (q) { const e = i + q - 1; wx = x + C[e][0] * ds[e]; wy = y + C[e][1] * ds[e]; } else { wx = x; wy = y; } v[k] = wx; v[k + 1] = wy; v[k + 2] = (wx - x) / r; v[k + 3] = (wy - y) / r; v[k + 4] = a; v[k + 5] = col[0]; v[k + 6] = col[1]; v[k + 7] = col[2]; k += 8; }
    }
    flushLights() {
      const gl = this.gl, c = this.cam;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fL.f); gl.viewport(0, 0, this.fL.w, this.fL.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(this.pLit.p);
      gl.uniform2f(this.pLit.u.uCam, c.x, c.y); gl.uniform2f(this.pLit.u.uView, c.w, c.h);
      gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbL); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lv, 0, this.ln * 8); gl.drawArrays(gl.TRIANGLES, 0, this.ln);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fS.f); gl.viewport(0, 0, this.w, this.h);
    }
    bind(i, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE0); }
    back(env) { this.env = env; this.ground.back(env); }
    soil() { this.ground.front(); }
    /* 絵を1枚。uv=[u0,v0,u1,v1] 中心x,y 幅w高さh 角度 色 灯りの効き 加算 */
    quad(uv, x, y, w, h, ang, r, g, b, a, lit, add, fx, fy) {
      const cm = this.cam, R = Math.abs(w) + Math.abs(h);
      if (x + R < cm.x - cm.w / 2 || x - R > cm.x + cm.w / 2 || y + R < cm.y - cm.h / 2 || y - R > cm.y + cm.h / 2) return;
      if (this.sn >= this.MAXQ) return;
      const c = Math.cos(ang), s = Math.sin(ang), ox = (fx === undefined ? 0.5 : fx) * w, oy = (fy === undefined ? 0.5 : fy) * h; const v = this.sv; let k = this.sn++ * 40;
      const x0 = -ox, x1 = w - ox, y0 = -oy, y1 = h - oy;
      for (let i = 0; i < 4; i++) { const X = i === 1 || i === 2 ? x1 : x0, Y = i > 1 ? y1 : y0; v[k] = x + X * c - Y * s; v[k + 1] = y + X * s + Y * c; v[k + 2] = i === 1 || i === 2 ? uv[2] : uv[0]; v[k + 3] = i > 1 ? uv[3] : uv[1]; v[k + 4] = r; v[k + 5] = g; v[k + 6] = b; v[k + 7] = a; v[k + 8] = lit; v[k + 9] = add; k += 10; }
    }
    /* 帯（しっぽ・風など）：4点と色 */
    poly(uv, p, r, g, b, a, a2, lit, add) {
      if (this.sn >= this.MAXQ) return; const v = this.sv; let k = this.sn++ * 40;
      for (let i = 0; i < 4; i++) { v[k] = p[i * 2]; v[k + 1] = p[i * 2 + 1]; v[k + 2] = i === 1 || i === 2 ? uv[2] : uv[0]; v[k + 3] = i > 1 ? uv[3] : uv[1]; v[k + 4] = r; v[k + 5] = g; v[k + 6] = b; v[k + 7] = i === 0 || i === 3 ? a : a2; v[k + 8] = lit; v[k + 9] = add; k += 10; }
    }
    sprites(tex) {
      if (!this.sn) return; const gl = this.gl, P = this.pSpr, c = this.cam, e = this.env;
      gl.useProgram(P.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(P.u.uCam, c.x, c.y); gl.uniform2f(P.u.uView, c.w, c.h); this.bind(0, tex); this.bind(1, this.fL.t); gl.uniform1i(P.u.uTex, 0); gl.uniform1i(P.u.uLight, 1);
      gl.uniform1f(P.u.uSurf, this.ground.surf); const D = e.dawn; gl.uniform3f(P.u.uAmb0, 1.0 + 0.05 * D, 0.80 + 0.24 * D, 0.70 + 0.30 * D); gl.uniform3f(P.u.uAmb1, 0.40, 0.41, 0.52);
      gl.bindVertexArray(this.vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbS); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sv, 0, this.sn * 40);
      gl.drawElements(gl.TRIANGLES, this.sn * 6, gl.UNSIGNED_SHORT, 0); this.sn = 0;
    }
    post(o) {
      const gl = this.gl; gl.disable(gl.BLEND); gl.bindVertexArray(this.full);
      const blur = (src, dst, dx, dy, th) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.useProgram(this.pBloom.p); this.bind(0, src.t); gl.uniform1i(this.pBloom.u.uT, 0); gl.uniform2f(this.pBloom.u.uD, dx, dy); gl.uniform1f(this.pBloom.u.uTh, th); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      blur(this.fS, this.b1b, 1.2 / this.b1.w, 0, 0.92); blur(this.b1b, this.b1, 0, 1.2 / this.b1.h, 0);
      blur(this.b1, this.b2b, 1.4 / this.b2.w, 0, 0); blur(this.b2b, this.b2, 0, 1.4 / this.b2.h, 0);
      { const S = this.pSum; gl.bindFramebuffer(gl.FRAMEBUFFER, this.bs.f); gl.viewport(0, 0, this.bs.w, this.bs.h); gl.useProgram(S.p); this.bind(0, this.b1.t); this.bind(1, this.b2.t); gl.uniform1i(S.u.uB1, 0); gl.uniform1i(S.u.uB2, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); const P = this.pPost; gl.useProgram(P.p);
      this.bind(0, this.fS.t); this.bind(1, this.bs.t); this.bind(2, this.tNoise); gl.uniform1i(P.u.uT, 0); gl.uniform1i(P.u.uB, 1); gl.uniform1i(P.u.uNoise, 2); gl.uniform1f(P.u.uNL, Math.max(0, Math.log2(512 * Math.max(2.5 / this.w, 1.4 / this.h))));
      gl.uniform1f(P.u.uTime, o.time); gl.uniform1f(P.u.uFade, o.fade || 0); gl.uniform3fv(P.u.uFadeC, o.fadeC || [0, 0, 0]); gl.uniform1f(P.u.uVig, o.vig); gl.uniform3fv(P.u.uGrade, o.grade || [1, 1, 1]); gl.uniform1f(P.u.uFlash, o.flash || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  HO.GL = GL;
})(window);
