/* 夜光図譜 — WebGL2 の薄い包み */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};

  class GL {
    constructor(canvas) {
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('webgl2');
      this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      gl.getExtension('OES_texture_float_linear');
      this.quadVao = gl.createVertexArray(); gl.bindVertexArray(this.quadVao);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    }
    program(vs, fs, name) {
      const gl = this.gl;
      const mk = (type, src) => {
        const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp int;\n' + src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error((name || '') + ' shader: ' + gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((name || '') + ' link: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
      return { p, u, units: 0 };
    }
    use(pr) { this.gl.useProgram(pr.p); this.cur = pr; pr.units = 0; return pr; }
    set(name, ...v) {
      const gl = this.gl, l = this.cur.u[name]; if (l === undefined) return;
      if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]);
    }
    tex(name, t) {
      const gl = this.gl, l = this.cur.u[name]; if (l === undefined) return;
      const i = this.cur.units++; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i);
    }
    quad() { const gl = this.gl; gl.bindVertexArray(this.quadVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); }
    texParams(min, mag, wrap) {
      const gl = this.gl;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    }
    /** Canvas2D で描いた絵をテクスチャにする */
    fromCanvas(cv, opt) {
      const gl = this.gl, t = gl.createTexture(); opt = opt || {};
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (opt.mip !== false) { gl.generateMipmap(gl.TEXTURE_2D); this.texParams(gl.LINEAR_MIPMAP_LINEAR); } else this.texParams(gl.LINEAR);
      return t;
    }
    /** 描き込み先。half=true で半精度（明るさの余裕あり） */
    target(w, h, half) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (half && this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.texParams(gl.LINEAR);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && half) { gl.deleteTexture(t); gl.deleteFramebuffer(f); this.hdr = false; return this.target(w, h, false); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { t, f, w, h };
    }
    drop(tg) { if (tg) { this.gl.deleteTexture(tg.t); this.gl.deleteFramebuffer(tg.f); } }
    bind(tg, w, h) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, tg ? tg.f : null); gl.viewport(0, 0, tg ? tg.w : w, tg ? tg.h : h); }
  }

  /** 同じ形をまとめて描く（インスタンス描画）。layout は属性ごとの要素数 */
  class Batch {
    constructor(G, layout, cap, gx, gy) {
      const gl = this.gl = G.gl; this.stride = layout.reduce((a, b) => a + b, 0); this.cap = cap; this.n = 0;
      this.data = new Float32Array(cap * this.stride);
      this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
      gx = gx || 1; gy = gy || 1;
      const v = [], ix = [];
      for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) v.push(i / gx, j / gy);
      for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const a = j * (gx + 1) + i, b = a + 1, c = a + gx + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); this.count = ix.length;
      this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
      let off = 0;
      layout.forEach((s, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, s, gl.FLOAT, false, this.stride * 4, off * 4); gl.vertexAttribDivisor(i + 1, 1); off += s; });
      gl.bindVertexArray(null);
    }
    begin() { this.n = 0; }
    /** 書き込み位置を返す。満杯なら -1 */
    slot() { if (this.n >= this.cap) return -1; return this.n++ * this.stride; }
    draw() {
      if (!this.n) return; const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * this.stride);
      gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0, this.n); gl.bindVertexArray(null);
    }
  }

  /** 毎フレーム形が変わる三角形の集まり（帯・巨きなもの用） */
  class Mesh {
    constructor(G, layout, cap) {
      const gl = this.gl = G.gl; this.stride = layout.reduce((a, b) => a + b, 0); this.data = new Float32Array(cap * this.stride); this.cap = cap; this.n = 0;
      this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
      let off = 0; layout.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, this.stride * 4, off * 4); off += s; });
      gl.bindVertexArray(null);
    }
    begin() { this.n = 0; }
    draw() {
      if (!this.n) return; const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * this.stride);
      gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.bindVertexArray(null);
    }
  }
  YZ.GL = GL; YZ.Batch = Batch; YZ.Mesh = Mesh;
})(typeof window !== 'undefined' ? window : globalThis);
