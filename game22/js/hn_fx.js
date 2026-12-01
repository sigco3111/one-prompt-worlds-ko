/*
 * 刃鳴 HANARI — 手応えの演出（刃の軌跡・火花・閃光・衝撃波）
 * 「軽い/重い」「命中/ガード/弾き」が見分けられることを優先し、相手の動きを隠さない大きさにする。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const FX = HN.FX = {};

  function spriteTex(draw, size) {
    size = size || 128;
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    draw(cv.getContext('2d'), size);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    TEX = {
      soft: spriteTex((g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
      star: spriteTex((g, s) => {
        const c = s / 2;
        const r = g.createRadialGradient(c, c, 0, c, c, c * 0.5); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r; g.fillRect(0, 0, s, s);
        g.globalCompositeOperation = 'lighter';
        for (const [w, l, a] of [[0.06, 1, 0], [0.04, 0.7, Math.PI / 2], [0.025, 0.5, Math.PI / 4], [0.025, 0.5, -Math.PI / 4]]) {
          g.save(); g.translate(c, c); g.rotate(a);
          const lg = g.createLinearGradient(-c * l, 0, c * l, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, c * l, s * w, 0, 0, Math.PI * 2); g.fill(); g.restore();
        }
      }, 256),
      ring: spriteTex((g, s) => { const c = s / 2; const r = g.createRadialGradient(c, c, c * 0.62, c, c, c); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }, 256),
      streak: spriteTex((g, s) => { const lg = g.createLinearGradient(0, 0, s, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.45, 'rgba(255,255,255,1)'); lg.addColorStop(0.55, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; const vg = g.createLinearGradient(0, 0, 0, s); g.fillRect(0, s * 0.42, s, s * 0.16); }, 128),
    };
    return TEX;
  }

  FX.init = function (scene) {
    FX.scene = scene;
    textures();
    FX.items = [];
    // 火花（点の群れ）
    const N = 900;
    const g = new T.BufferGeometry();
    FX.sp = { n: N, pos: new Float32Array(N * 3), vel: new Float32Array(N * 3), life: new Float32Array(N), max: new Float32Array(N), col: new Float32Array(N * 3), size: new Float32Array(N), next: 0 };
    g.setAttribute('position', new T.BufferAttribute(FX.sp.pos, 3));
    g.setAttribute('color', new T.BufferAttribute(FX.sp.col, 3));
    g.setAttribute('sz', new T.BufferAttribute(FX.sp.size, 1));
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true,
      uniforms: { map: { value: TEX.soft } },
      vertexShader: 'attribute float sz; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = sz * (300.0 / -mv.z); }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * t.a * 1.6, t.a); }',
    });
    FX.spPts = new T.Points(g, m); FX.spPts.frustumCulled = false;
    scene.add(FX.spPts);
    FX.trails = [];
  };

  // ---- 火花 ----
  const _v = new T.Vector3();
  FX.sparks = function (at, n, o) {
    const S = FX.sp;
    const c = new T.Color(o.color || 0xffc070);
    for (let i = 0; i < n; i++) {
      const k = S.next; S.next = (S.next + 1) % S.n;
      S.pos[k * 3] = at.x; S.pos[k * 3 + 1] = at.y; S.pos[k * 3 + 2] = at.z;
      _v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      if (o.dir) _v.addScaledVector(o.dir, o.bias || 1.2).normalize();
      const sp = (o.speed || 4) * (0.35 + Math.random());
      S.vel[k * 3] = _v.x * sp; S.vel[k * 3 + 1] = _v.y * sp + (o.up || 0.8); S.vel[k * 3 + 2] = _v.z * sp;
      S.life[k] = S.max[k] = (o.life || 0.35) * (0.5 + Math.random());
      const cc = o.color2 && Math.random() < 0.4 ? new T.Color(o.color2) : c;
      S.col[k * 3] = cc.r; S.col[k * 3 + 1] = cc.g; S.col[k * 3 + 2] = cc.b;
      S.size[k] = (o.size || 0.05) * (0.6 + Math.random() * 0.8);
    }
  };

  // ---- 板（閃光・輪・筋） ----
  function billboard(tex, at, o) {
    const m = new T.SpriteMaterial({ map: tex, color: o.color || 0xffffff, transparent: true, depthWrite: false, depthTest: o.depthTest !== false, blending: T.AdditiveBlending, rotation: o.rot || 0 });
    const s = new T.Sprite(m);
    s.position.copy(at);
    s.scale.setScalar(o.size || 0.6);
    s.renderOrder = 20;
    FX.scene.add(s);
    FX.items.push({ obj: s, t: 0, life: o.life || 0.2, size0: o.size || 0.6, size1: o.size1 || (o.size || 0.6) * 1.3, a0: o.alpha || 1, sx: o.sx || 1 });
    return s;
  }
  // 地面の衝撃波
  function groundRing(at, o) {
    const g = new T.RingGeometry(0.55, 1, 48); g.rotateX(-Math.PI / 2);
    const m = new T.MeshBasicMaterial({ map: TEX.ring, color: o.color || 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o.alpha || 0.8 });
    const r = new T.Mesh(g, m);
    r.position.set(at.x, 0.03, at.z);
    FX.scene.add(r);
    FX.items.push({ obj: r, t: 0, life: o.life || 0.35, size0: o.size || 0.3, size1: o.size1 || 2.4, a0: o.alpha || 0.8, mesh: true });
  }
  // 刃の向きに沿った斬撃の閃き
  function slashStreak(at, dir, o) {
    const s = billboard(TEX.streak, at, { size: o.size || 1.2, life: o.life || 0.12, color: o.color, size1: (o.size || 1.2) * 1.5 });
    // 画面上の角度は描画時に決める
    FX.items[FX.items.length - 1].dir = dir.clone();
    return s;
  }

  // ---- 試合のできごと → 演出 ----
  FX.onEvent = function (e, cam) {
    const at = e.at ? new T.Vector3(e.at.x, e.at.y, e.at.z) : null;
    switch (e.type) {
      case 'hit': {
        if (!at) break;
        const heavy = e.w === 'heavy', light = e.w === 'light';
        const col = e.ch ? 0xffd060 : (e.kind === 'K' ? 0xfff0e0 : 0xffb080);
        billboard(TEX.star, at, { size: heavy ? 1.1 : light ? 0.5 : 0.75, life: heavy ? 0.16 : 0.11, color: col, rot: Math.random() * 3 });
        if (e.kind !== 'K' && !e.throw) slashStreak(at, e.dir || new T.Vector3(1, 0, 0), { size: heavy ? 1.4 : 1.0, color: e.ch ? 0xffe080 : 0xffffff });
        FX.sparks(at, heavy ? 46 : light ? 12 : 24, { color: e.ch ? 0xffd040 : 0xff7a3a, color2: 0xfff0c0, speed: heavy ? 6 : 4, life: 0.4, size: heavy ? 0.07 : 0.05 });
        if (heavy || e.ko) groundRing(at, { color: e.ko ? 0xffe0a0 : 0xffb070, size1: e.ko ? 4 : 2.4, life: 0.4 });
        if (e.ch) billboard(TEX.ring, at, { size: 0.3, size1: 1.5, life: 0.22, color: 0xffc040 });
        break;
      }
      case 'block': {
        if (!at) break;
        billboard(TEX.star, at, { size: e.w === 'heavy' ? 0.6 : 0.42, life: 0.09, color: 0xa8d0ff });
        FX.sparks(at, e.w === 'heavy' ? 30 : 16, { color: 0xbfe0ff, color2: 0xffffff, speed: 5, life: 0.3, size: 0.04 });
        break;
      }
      case 'parry': {
        if (!at) break;
        billboard(TEX.star, at, { size: 1.1, life: 0.2, color: 0xe0f0ff, alpha: 0.9 });
        billboard(TEX.ring, at, { size: 0.25, size1: 2.2, life: 0.3, color: 0x80c0ff, alpha: 0.8 });
        billboard(TEX.ring, at, { size: 0.15, size1: 1.1, life: 0.2, color: 0xffffff, alpha: 0.7 });
        FX.sparks(at, 60, { color: 0xc8e8ff, color2: 0xffffff, speed: 7, life: 0.5, size: 0.05 });
        groundRing(at, { color: 0x80b8ff, size1: 3.0, life: 0.45, alpha: 0.6 });
        break;
      }
      case 'clash': {
        if (!at) break;
        billboard(TEX.star, at, { size: 1.1, life: 0.2, color: 0xffe0a0 });
        billboard(TEX.ring, at, { size: 0.25, size1: 2.0, life: 0.28, color: 0xffb060 });
        FX.sparks(at, 70, { color: 0xffa040, color2: 0xffffc0, speed: 7, life: 0.55, size: 0.055 });
        break;
      }
      case 'crush': {
        if (!at) break;
        billboard(TEX.star, at, { size: 1.0, life: 0.2, color: 0xff8060 });
        billboard(TEX.ring, at, { size: 0.25, size1: 2.0, life: 0.28, color: 0xff6040 });
        FX.sparks(at, 50, { color: 0xff8050, color2: 0xffe0c0, speed: 6, life: 0.5, size: 0.05 });
        break;
      }
      case 'armor': {
        if (!at) break;
        billboard(TEX.star, at, { size: 0.9, life: 0.12, color: 0xffa0a0 });
        FX.sparks(at, 14, { color: 0xffc0a0, speed: 4, life: 0.3 });
        break;
      }
      case 'tech': {
        if (!at) break;
        billboard(TEX.ring, at, { size: 0.3, size1: 1.6, life: 0.22, color: 0xffffff });
        break;
      }
    }
  };

  // ---- 刃の軌跡 ----
  // 1 本ぶん：直近の根元・切っ先を並べたリボン
  FX.Trail = class {
    constructor(n) {
      this.n = n || 12;
      this.base = []; this.tip = [];
      const g = new T.BufferGeometry();
      this.pos = new Float32Array(this.n * 2 * 3);
      this.alpha = new Float32Array(this.n * 2);
      g.setAttribute('position', new T.BufferAttribute(this.pos, 3));
      g.setAttribute('a', new T.BufferAttribute(this.alpha, 1));
      const idx = [];
      for (let i = 0; i < this.n - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
      g.setIndex(idx);
      this.mat = new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        uniforms: { col: { value: new T.Color(0xffffff) }, k: { value: 1 } },
        vertexShader: 'attribute float a; varying float vA; void main(){ vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 col; uniform float k; varying float vA; void main(){ gl_FragColor = vec4(col * vA * k, vA * k); }',
      });
      this.mesh = new T.Mesh(g, this.mat);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = 15;
      this.on = false; this.fade = 0;
    }
    push(a, b, on) {
      if (on) {
        this.base.unshift(a.clone()); this.tip.unshift(b.clone());
        if (this.base.length > this.n) { this.base.pop(); this.tip.pop(); }
        this.fade = 1;
      } else {
        this.fade = Math.max(0, this.fade - 0.18);
        if (this.base.length) { this.base.pop(); this.tip.pop(); }
      }
      this.on = on;
      const m = this.base.length;
      for (let i = 0; i < this.n; i++) {
        const j = Math.min(i, m - 1);
        if (j < 0) { this.alpha[i * 2] = this.alpha[i * 2 + 1] = 0; continue; }
        const A = this.base[j], B = this.tip[j];
        // 根元側は細く：根元を切っ先寄りに
        const t0 = 0.45;
        this.pos[i * 6] = A.x + (B.x - A.x) * t0; this.pos[i * 6 + 1] = A.y + (B.y - A.y) * t0; this.pos[i * 6 + 2] = A.z + (B.z - A.z) * t0;
        this.pos[i * 6 + 3] = B.x; this.pos[i * 6 + 4] = B.y; this.pos[i * 6 + 5] = B.z;
        const fa = (1 - i / (this.n - 1));
        this.alpha[i * 2] = 0.0; this.alpha[i * 2 + 1] = fa * fa * 0.85 * (i < m ? 1 : 0);
      }
      this.mesh.geometry.attributes.position.needsUpdate = true;
      this.mesh.geometry.attributes.a.needsUpdate = true;
      this.mat.uniforms.k.value = this.fade;
      this.mesh.visible = this.fade > 0.01 && m > 1;
    }
    color(c) { this.mat.uniforms.col.value.set(c); }
  };

  // ---- 毎フレーム ----
  FX.update = function (dt, cam) {
    const S = FX.sp;
    for (let k = 0; k < S.n; k++) {
      if (S.life[k] <= 0) { S.size[k] = 0; continue; }
      S.life[k] -= dt;
      S.vel[k * 3 + 1] -= 9.8 * dt * 0.8;
      S.pos[k * 3] += S.vel[k * 3] * dt; S.pos[k * 3 + 1] += S.vel[k * 3 + 1] * dt; S.pos[k * 3 + 2] += S.vel[k * 3 + 2] * dt;
      S.vel[k * 3] *= 0.97; S.vel[k * 3 + 2] *= 0.97;
      if (S.pos[k * 3 + 1] < 0.01) { S.pos[k * 3 + 1] = 0.01; S.vel[k * 3 + 1] *= -0.3; }
      const f = Math.max(0, S.life[k] / S.max[k]);
      if (S.life[k] <= 0) S.size[k] = 0;
      else S.size[k] = S.size[k] * (0.985 + 0.015 * f);
    }
    const g = FX.spPts.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.sz.needsUpdate = true; g.attributes.color.needsUpdate = true;
    for (let i = FX.items.length - 1; i >= 0; i--) {
      const it = FX.items[i];
      it.t += dt;
      const u = it.t / it.life;
      if (u >= 1) { FX.scene.remove(it.obj); it.obj.material.dispose(); if (it.obj.geometry && it.mesh) it.obj.geometry.dispose(); FX.items.splice(i, 1); continue; }
      const s = it.size0 + (it.size1 - it.size0) * HN.ease.out(u);
      if (it.mesh) { it.obj.scale.set(s, 1, s); it.obj.material.opacity = it.a0 * (1 - u); }
      else {
        it.obj.scale.set(s * (it.dir ? 1 : 1), s * (it.dir ? 0.35 : 1), 1);
        it.obj.material.opacity = it.a0 * (1 - u * u);
        if (it.dir && cam) {
          // 画面上の刃の向きに合わせる
          const a = it.obj.position.clone().project(cam), b = it.obj.position.clone().add(it.dir).project(cam);
          it.obj.material.rotation = Math.atan2(b.y - a.y, (b.x - a.x) * cam.aspect);
        }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
