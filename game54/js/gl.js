/* 月まで、みずきり ― 描画の土台（WebGL2 を直接使う。外部ライブラリなし） */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M;
  const G = MK.GL = {};
  let gl = null;

  /* まず小さなカンバスで描画装置を調べ、ソフトウェア描画なら軽い設定から始める */
  G.probe = function () {
    try {
      const c = document.createElement('canvas'), g = c.getContext('webgl2');
      if (!g) return { ok: false };
      const e = g.getExtension('WEBGL_debug_renderer_info');
      const name = String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
      const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      return { ok: true, name, soft: /swiftshader|basic render|llvmpipe|software|warp/i.test(name) };
    } catch (e) { return { ok: false }; }
  };
  G.init = function (canvas, aa) {
    gl = canvas.getContext('webgl2', { antialias: aa, alpha: false, depth: true, powerPreference: 'high-performance' });
    G.gl = gl; return !!gl;
  };

  G.program = function (vs, fs, name) {
    const mk = (t, s) => {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(o));
      return o;
    };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    const u = {}, a = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = { l: gl.getUniformLocation(p, q.name), t: q.type }; }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const q = gl.getActiveAttrib(p, i); a[q.name] = gl.getAttribLocation(p, q.name); }
    return {
      p, u, a, use() { gl.useProgram(p); return this; },
      set(o) {
        for (const k in o) {
          const q = u[k]; if (!q) continue; const v = o[k];
          switch (q.t) {
            case gl.FLOAT: gl.uniform1f(q.l, v); break;
            case gl.FLOAT_VEC2: gl.uniform2fv(q.l, v); break;
            case gl.FLOAT_VEC3: gl.uniform3fv(q.l, v); break;
            case gl.FLOAT_VEC4: gl.uniform4fv(q.l, v); break;
            case gl.FLOAT_MAT4: gl.uniformMatrix4fv(q.l, false, v); break;
            default: gl.uniform1i(q.l, v);
          }
        }
        return this;
      }
    };
  };

  /* 頂点の並び：pos3 nrm3 col3 aux2(発光, ゆれ) */
  G.mesh = function (b, prog) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.v), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(b.i), gl.STATIC_DRAW);
    const st = 44, at = (n, s, o) => { const l = prog.a[n]; if (l === undefined || l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, st, o); };
    at('aPos', 3, 0); at('aNrm', 3, 12); at('aCol', 3, 24); at('aAux', 2, 36);
    gl.bindVertexArray(null);
    return { vao, n: b.i.length };
  };

  /* 板1枚を大量に置く（粒・模様）。1個 = 12 float */
  G.quads = function (prog, max) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(prog.a.aP); gl.vertexAttribPointer(prog.a.aP, 2, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(), d = new Float32Array(max * 12); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
    ['iPos', 'iCol', 'iPar'].forEach((n, i) => { const l = prog.a[n]; if (l === undefined) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); });
    gl.bindVertexArray(null);
    return {
      n: 0, max,
      add(x, y, z, s, r, g, b, a, k, p, q2, w) {
        if (this.n >= max) return; let o = this.n++ * 12;
        d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = s; d[o++] = r; d[o++] = g; d[o++] = b; d[o++] = a; d[o++] = k || 0; d[o++] = p || 0; d[o++] = q2 || 0; d[o] = w || 0;
      },
      upload() { gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, this.n * 12); },
      draw() { if (!this.n) return; gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.bindVertexArray(null); }
    };
  };

  G.screenTri = function (prog, pts) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(prog.a.aP); gl.vertexAttribPointer(prog.a.aP, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    return { vao, n: pts.length / 2, draw(mode) { gl.bindVertexArray(vao); gl.drawArrays(mode === undefined ? gl.TRIANGLES : mode, 0, this.n); gl.bindVertexArray(null); } };
  };

  G.ribbon = function (prog, max) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(), d = new Float32Array(max * 7); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(prog.a.aPos); gl.vertexAttribPointer(prog.a.aPos, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(prog.a.aCol); gl.vertexAttribPointer(prog.a.aCol, 4, gl.FLOAT, false, 28, 12);
    gl.bindVertexArray(null);
    return {
      n: 0, tri(p, c) { if (this.n >= max) return; const o = this.n++ * 7; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = c[0]; d[o + 4] = c[1]; d[o + 5] = c[2]; d[o + 6] = c[3]; },
      quad(a, b2, c, e, ca, cb, cc, cd) { this.tri(a, ca); this.tri(b2, cb); this.tri(c, cc); this.tri(c, cc); this.tri(b2, cb); this.tri(e, cd); },
      upload() { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, this.n * 7); },
      draw() { if (!this.n) return; gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.bindVertexArray(null); }
    };
  };

  G.target = function (w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, d, w, h, free() { gl.deleteTexture(t); gl.deleteRenderbuffer(d); gl.deleteFramebuffer(f); } };
  };

  /* つなぎ目のないノイズ：rgb = 法線、a = 高さ */
  G.noiseTex = function () {
    const N = 256, h = new Float32Array(N * N), R = M.rng(7);
    let amp = 1, tot = 0;
    for (let oct = 0, c = 6; oct < 5; oct++, c *= 2) {
      const g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = R();
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = x / N * c, fy = y / N * c, xi = Math.floor(fx), yi = Math.floor(fy); let u = fx - xi, v = fy - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const A = g[(yi % c) * c + xi % c], B = g[(yi % c) * c + (xi + 1) % c], C = g[((yi + 1) % c) * c + xi % c], D = g[((yi + 1) % c) * c + (xi + 1) % c];
        h[y * N + x] += amp * ((A + (B - A) * u) * (1 - v) + (C + (D - C) * u) * v);
      }
      tot += amp; amp *= .52;
    }
    const px = new Uint8Array(N * N * 4);
    let lo = 9, hi = -9; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < h.length; i++) h[i] = (h[i] - lo) / (hi - lo);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4, dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
      px[o] = M.clamp(127.5 + dx * 127.5 * 6, 0, 255); px[o + 1] = M.clamp(127.5 + dy * 127.5 * 6, 0, 255); px[o + 2] = 255; px[o + 3] = h[y * N + x] * 255;
    }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
})(window);
