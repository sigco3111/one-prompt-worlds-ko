/*
 * 刃鳴 HANARI — 舞台（ステージ）
 * どの舞台も「場外」がある。リングの縁は色と段差ではっきり見せる。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh;
  const ST = HN.Stages = {};
  const RD = () => HN.Render;

  function std(o) { return new T.MeshStandardMaterial(o); }
  function mesh(g, m, cast, recv) { const x = new T.Mesh(g, m); x.castShadow = !!cast; x.receiveShadow = recv !== false; return x; }

  // 共通：光と影
  function lights(scene, o) {
    const hemi = new T.HemisphereLight(o.sky, o.ground, o.hemi || 0.7);
    scene.add(hemi);
    const sun = new T.DirectionalLight(o.sun, o.sunI || 2.6);
    sun.position.copy(o.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const s = o.shadowSize || 8;
    Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 });
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target);
    const rim = new T.DirectionalLight(o.rim || 0x9ab8ff, o.rimI || 0.9);
    rim.position.set(-o.sunPos.x, o.sunPos.y * 0.6 + 4, -o.sunPos.z);
    scene.add(rim);
    return { hemi, sun, rim };
  }

  // 石畳のテクスチャ
  function stoneTex(base, line, n, opt) {
    opt = opt || {};
    return RD().canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const c = new T.Color(base);
      let s = opt.seed || 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const cell = w / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const off = (y % 2) * cell * 0.5 * (opt.brick ? 1 : 0);
        const k = 0.85 + rnd() * 0.3;
        g.fillStyle = `rgb(${Math.round(c.r * 255 * k)},${Math.round(c.g * 255 * k)},${Math.round(c.b * 255 * k)})`;
        g.fillRect(x * cell + off + 2, y * cell + 2, cell - 4, cell - 4);
        if (off) g.fillRect(off - cell + 2 + x * cell, y * cell + 2, cell - 4, cell - 4);
      }
      g.strokeStyle = line; g.lineWidth = 3;
      for (let y = 0; y <= n; y++) { g.beginPath(); g.moveTo(0, y * cell); g.lineTo(w, y * cell); g.stroke(); }
      for (let y = 0; y < n; y++) for (let x = 0; x <= n; x++) {
        const off = (y % 2) * cell * 0.5 * (opt.brick ? 1 : 0);
        g.beginPath(); g.moveTo(x * cell + off, y * cell); g.lineTo(x * cell + off, (y + 1) * cell); g.stroke();
      }
      RD().noise(g, w, h, opt.noise || 26);
    }, opt.rep || [1, 1]);
  }

  // 舞い散る粒（火の粉・雪・蛍・塵）
  function particles(scene, o) {
    const n = o.n || 300;
    const g = new T.BufferGeometry();
    const p = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.random() - 0.5) * o.w; p[i * 3 + 1] = Math.random() * o.h; p[i * 3 + 2] = (Math.random() - 0.5) * o.w;
      sd[i] = Math.random();
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('seed', new T.BufferAttribute(sd, 1));
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { t: { value: 0 }, col: { value: new T.Color(o.color) }, size: { value: o.size || 6 }, h: { value: o.h }, fall: { value: o.fall || 0 }, drift: { value: o.drift || 0.3 }, blink: { value: o.blink || 0 } },
      vertexShader: [
        'attribute float seed; uniform float t, size, h, fall, drift, blink; varying float vA;',
        'void main(){ vec3 q = position; float tt = t * (0.6 + seed * 0.8);',
        ' q.y = mod(q.y - fall * tt + h * 10.0, h);',
        ' q.x += sin(tt * 0.7 + seed * 30.0) * drift; q.z += cos(tt * 0.5 + seed * 20.0) * drift;',
        ' vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv;',
        ' gl_PointSize = size * (0.6 + seed) * (10.0 / -mv.z);',
        ' vA = blink > 0.0 ? smoothstep(0.2, 1.0, sin(tt * 2.0 + seed * 40.0)) : 1.0; vA *= smoothstep(0.0, 0.08 * h, q.y) * smoothstep(h, h * 0.8, q.y); }',
      ].join('\n'),
      fragmentShader: 'uniform vec3 col; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard; gl_FragColor = vec4(col, vA * smoothstep(0.5, 0.0, d)); }',
    });
    const pts = new T.Points(g, m);
    pts.frustumCulled = false;
    if (o.y) pts.position.y = o.y;
    scene.add(pts);
    return (t) => { m.uniforms.t.value = t; };
  }

  // はためく旗
  function banner(color, w, h, emblem) {
    const g = new T.PlaneGeometry(w, h, 10, 14);
    g.translate(w / 2, -h / 2, 0);
    const tex = RD().canvasTex(128, 256, (c, W, H) => {
      c.fillStyle = color; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, 10);
      if (emblem) emblem(c, W, H);
      RD().noise(c, W, H, 14);
    });
    const m = new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.9 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = { value: 0 };
      m.userData.sh = sh;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float k = position.x / ' + w.toFixed(2) + ';\n transformed.z += sin(uT * 2.3 + position.x * 3.0 + position.y * 1.3) * 0.12 * k + sin(uT * 4.1 + position.y * 4.0) * 0.03 * k;');
    };
    const mm = new T.Mesh(g, m);
    mm.castShadow = true;
    mm.userData.tick = (t) => { if (m.userData.sh) m.userData.sh.uniforms.uT.value = t; };
    return mm;
  }

  // 瓦屋根（反りのある四角錐台）
  function roof(w, d, h, overhang, color) {
    const g = new T.CylinderGeometry(0.01, 1, 1, 4, 3, false, Math.PI / 4);
    M.deform(g, (v) => {
      const k = 1 - (v.y + 0.5);
      // 反り：軒先を持ち上げる
      v.y += Math.pow(k, 3) * 0.25;
    });
    g.scale((w + overhang) * 0.7071 * 2 / 2, h, (d + overhang) * 0.7071 * 2 / 2);
    return mesh(g, std({ color, roughness: 0.55, metalness: 0.1, flatShading: true }), true);
  }

  // ============ 落日の砦 ============
  ST.fortress = {
    id: 'fortress', name: '낙일의 성채', sub: '서쪽 관문',
    ring: { shape: 'square', radius: 5.6 },
    bgm: 'fortress',
    build(scene) {
      const out = { ticks: [] };
      scene.fog = new T.Fog(0x8a5a58, 30, 150);
      const sunDir = new T.Vector3(-0.8, 0.13, -0.6);
      const sky = RD().skyDome({ top: 0x2b3468, mid: 0xd9785a, bot: 0x5a3a48, sunDir, sunCol: 0xffc070, glow: 0.7, midH: 0.06, sunSize: 0.9994 });
      scene.add(sky);
      RD().envFrom([sky], 0.55);
      lights(scene, { sky: 0x8a90c8, ground: 0x6a4030, hemi: 0.75, sun: 0xffb070, sunI: 2.9, sunPos: new T.Vector3(-14, 7, -10), rim: 0x8fa0ff, rimI: 0.8, shadowSize: 9 });
      // 舞台：一段高い石の台
      const R = this.ring.radius;
      const topTex = stoneTex('#8c8070', '#4a4038', 8, { rep: [2.2, 2.2], noise: 30 });
      const platform = mesh(new T.BoxGeometry(R * 2 + 0.6, 1.4, R * 2 + 0.6), [
        std({ color: 0x6e6458, roughness: 0.9 }), std({ color: 0x6e6458, roughness: 0.9 }), std({ map: topTex, roughness: 0.82 }), std({ color: 0x4a4038 }), std({ color: 0x6e6458, roughness: 0.9 }), std({ color: 0x6e6458, roughness: 0.9 }),
      ], true, true);
      platform.position.y = -0.7;
      scene.add(platform);
      // 縁取り（場外の目印）
      const edgeM = std({ color: 0xc8a060, roughness: 0.6, metalness: 0.2 });
      for (let i = 0; i < 4; i++) {
        const e = mesh(new T.BoxGeometry(R * 2 + 0.6, 0.06, 0.22), edgeM, false, true);
        const a = i * Math.PI / 2;
        e.position.set(Math.sin(a) * (R + 0.2), 0.025, Math.cos(a) * (R + 0.2));
        e.rotation.y = a;
        scene.add(e);
      }
      // 四隅の柱と篝火
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        const p = new T.Vector3(Math.sin(a) * (R + 0.3) * 1.414, 0, Math.cos(a) * (R + 0.3) * 1.414);
        const post = mesh(new T.CylinderGeometry(0.16, 0.2, 1.3, 8), std({ color: 0x3a2a20, roughness: 0.8 }), true);
        post.position.set(p.x, 0.65, p.z); scene.add(post);
        const bowl = mesh(new T.CylinderGeometry(0.32, 0.18, 0.22, 12), std({ color: 0x2a2624, metalness: 0.6, roughness: 0.5 }), true);
        bowl.position.set(p.x, 1.4, p.z); scene.add(bowl);
        const fire = new T.PointLight(0xff8a3a, 6, 7, 1.6);
        fire.position.set(p.x, 1.8, p.z); scene.add(fire);
        const flame = new T.Mesh(new T.ConeGeometry(0.18, 0.55, 8), new T.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
        flame.position.set(p.x, 1.72, p.z); scene.add(flame);
        out.ticks.push((t) => { const k = 1 + Math.sin(t * 13 + i) * 0.08 + Math.sin(t * 7.3 + i * 2) * 0.06; flame.scale.set(1, k, 1); fire.intensity = 5.5 * k; });
      }
      // 下の広場
      const ground = mesh(new T.PlaneGeometry(240, 240), std({ map: stoneTex('#6a5e52', '#3e352e', 16, { rep: [30, 30], noise: 34, seed: 3 }), roughness: 0.95 }), false, true);
      ground.rotation.x = -Math.PI / 2; ground.position.y = -1.4; scene.add(ground);
      // 城壁（石垣＋白壁＋瓦）
      const wallTex = stoneTex('#7a6c5c', '#43392f', 10, { brick: true, rep: [6, 1], noise: 30, seed: 9 });
      const wallM = std({ map: wallTex, roughness: 0.9 });
      const plaster = std({ color: 0xe8dccb, roughness: 0.85 });
      const tile = std({ color: 0x3a3c48, roughness: 0.5, metalness: 0.15 });
      const W = 26;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        const grp = new T.Group();
        const base = mesh(new T.BoxGeometry(W * 2, 3, 3.5), wallM, true, true); base.position.y = 0.1; grp.add(base);
        const wl = mesh(new T.BoxGeometry(W * 2, 1.4, 1.0), plaster, true, true); wl.position.set(0, 2.3, 0); grp.add(wl);
        const rf = mesh(new T.BoxGeometry(W * 2 + 0.6, 0.3, 1.8), tile, true, true); rf.position.set(0, 3.15, 0); grp.add(rf);
        grp.position.set(Math.sin(a) * W, -1.4, Math.cos(a) * W); grp.rotation.y = a;
        scene.add(grp);
      }
      // 天守（奥）
      const keep = new T.Group();
      const kb = mesh(new T.BoxGeometry(12, 8, 10), wallM, true); kb.position.y = 2.6; keep.add(kb);
      let y = 6.6, s = 1;
      for (let i = 0; i < 4; i++) {
        const body = mesh(new T.BoxGeometry(9 * s, 3.2, 7.5 * s), plaster, true); body.position.y = y + 1.6; keep.add(body);
        // 窓
        for (let k = -2; k <= 2; k++) {
          const win = mesh(new T.BoxGeometry(0.7 * s, 0.9, 0.1), std({ color: 0x2a2020, emissive: 0xff9a40, emissiveIntensity: i % 2 ? 0.0 : 0.9 }), false);
          win.position.set(k * 1.6 * s, y + 1.7, 3.76 * s); keep.add(win);
        }
        const r = roof(9 * s, 7.5 * s, 1.6, 2.2, 0x353a48); r.position.y = y + 3.6; keep.add(r);
        y += 3.6; s *= 0.78;
      }
      const fin = mesh(new T.ConeGeometry(0.3, 1.2, 6), std({ color: 0xc8a050, metalness: 1, roughness: 0.3 }), true); fin.position.y = y + 1.0; keep.add(fin);
      keep.position.set(46, -1.4, 6); keep.rotation.y = -Math.PI / 2;
      const keep2 = keep.clone(); keep2.position.set(-52, -1.4, -14); keep2.rotation.y = Math.PI / 2; keep2.scale.setScalar(0.7); scene.add(keep2);
      scene.add(keep);
      // 遠くの山
      const hills = new T.Group();
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * 0.95 + (i / 13) * Math.PI * 1.9;
        const h = 18 + (i * 37 % 11) * 2.2;
        const m = mesh(new T.ConeGeometry(16 + (i * 13 % 7), h, 6), std({ color: 0x3a2e44, roughness: 1, flatShading: true }), false, false);
        m.position.set(Math.sin(a + Math.PI) * 120, -1.4 + h / 2 - 4, Math.cos(a + Math.PI) * 120);
        hills.add(m);
      }
      scene.add(hills);
      // 旗
      for (let i = 0; i < 6; i++) {
        const x = -15 + i * 6;
        const pole = mesh(new T.CylinderGeometry(0.06, 0.06, 7, 6), std({ color: 0x2a2018 }), true); pole.position.set(24.4, 4.6, x); scene.add(pole);
        const b = banner(i % 2 ? '#8a1c22' : '#1f2c52', 1.4, 3.4, (c, W, H) => { c.fillStyle = '#e8c870'; c.beginPath(); c.arc(W / 2, H * 0.35, W * 0.28, 0, Math.PI * 2); c.fill(); c.fillStyle = i % 2 ? '#8a1c22' : '#1f2c52'; c.beginPath(); c.arc(W / 2, H * 0.35, W * 0.17, 0, Math.PI * 2); c.fill(); });
        b.position.set(24.4, 7.9, x + 0.06); b.rotation.y = Math.PI / 2; scene.add(b);
        out.ticks.push(b.userData.tick);
      }
      out.ticks.push(particles(scene, { n: 220, w: 30, h: 9, color: 0xffa050, size: 5, fall: -0.4, drift: 0.6, add: true, y: -0.5 }));
      out.update = (dt, t) => { for (const f of out.ticks) f(t); };
      return out;
    },
  };

  // 水面（映り込みは環境マップ）
  function water(scene, color, y, size) {
    const g = new T.PlaneGeometry(size || 300, size || 300, 1, 1);
    const m = new T.MeshStandardMaterial({ color, roughness: 0.08, metalness: 0.6, envMapIntensity: 1.2 });
    const w = new T.Mesh(g, m);
    w.rotation.x = -Math.PI / 2; w.position.y = y;
    w.receiveShadow = true;
    scene.add(w);
    return w;
  }
  // 木の板のテクスチャ
  function plankTex(base, n, rep) {
    return RD().canvasTex(512, 512, (g, w, h) => {
      const c = new T.Color(base);
      const ph = h / n;
      for (let i = 0; i < n; i++) {
        const k = 0.82 + ((i * 37) % 10) / 30;
        g.fillStyle = `rgb(${Math.round(c.r * 255 * k)},${Math.round(c.g * 255 * k)},${Math.round(c.b * 255 * k)})`;
        g.fillRect(0, i * ph, w, ph);
        g.strokeStyle = 'rgba(0,0,0,0.12)';
        for (let j = 0; j < 6; j++) { g.beginPath(); const y = i * ph + ph * (0.15 + j * 0.14); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, i * ph, w, 3);
      }
      RD().noise(g, w, h, 18);
    }, rep || [1, 1]);
  }

  // ============ 月下の竹林 ============
  ST.bamboo = {
    id: 'bamboo', name: '달빛 아래 죽림', sub: '가스미우라의 암자',
    ring: { shape: 'circle', radius: 5.4 },
    bgm: 'bamboo',
    build(scene) {
      const out = { ticks: [] };
      scene.fog = new T.FogExp2(0x1a2c44, 0.018);
      const moonDir = new T.Vector3(0.75, 0.42, 0.35);
      const sky = RD().skyDome({ top: 0x081430, mid: 0x26466a, bot: 0x14263a, sunDir: moonDir, sunCol: 0xdde8ff, glow: 0.35, midH: 0.05, sunSize: 0.9985, stars: 0.9 });
      scene.add(sky);
      RD().envFrom([sky], 0.7);
      lights(scene, { sky: 0x8aa8d8, ground: 0x2a3a30, hemi: 1.25, sun: 0xd8e4ff, sunI: 2.6, sunPos: new T.Vector3(-10, 12, -12), rim: 0x90b0ff, rimI: 1.4, shadowSize: 8 });
      const R = this.ring.radius;
      // 丸い板の舞台
      const deck = mesh(new T.CylinderGeometry(R + 0.25, R + 0.25, 0.32, 48), [std({ color: 0x4a3424, roughness: 0.8 }), std({ map: plankTex('#8a6a48', 10, [3, 3]), roughness: 0.75 }), std({ color: 0x3a2818 })], true, true);
      deck.position.y = -0.16; scene.add(deck);
      const rim = mesh(new T.TorusGeometry(R + 0.22, 0.06, 8, 64), std({ color: 0xb02a24, roughness: 0.5 }), false, true);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; scene.add(rim);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const leg = mesh(new T.CylinderGeometry(0.12, 0.12, 1.2, 8), std({ color: 0x2a1c14 }), false);
        leg.position.set(Math.sin(a) * (R - 0.2), -0.7, Math.cos(a) * (R - 0.2)); scene.add(leg);
      }
      water(scene, 0x0a1a28, -0.55);
      // 竹（まとめて描く）
      const N = 420;
      const stalkG = new T.CylinderGeometry(0.07, 0.09, 1, 7, 6);
      const btex = RD().canvasTex(32, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2a4a2a'); gr.addColorStop(0.5, '#5a8a4a'); gr.addColorStop(1, '#2a4a2a');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(20,30,15,0.8)'; g.fillRect(0, i * 52 + 20, w, 4); g.fillStyle = 'rgba(200,230,160,0.35)'; g.fillRect(0, i * 52 + 24, w, 2); }
      });
      const stalks = new T.InstancedMesh(stalkG, std({ map: btex, roughness: 0.6 }), N);
      const leafG = new T.ConeGeometry(0.9, 1.6, 6, 1, true);
      const leaves = new T.InstancedMesh(leafG, std({ color: 0x24402a, roughness: 0.85, side: T.DoubleSide, flatShading: true }), N);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3();
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < N; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 8.5 + Math.pow(rnd(), 0.7) * 30;
        const h = 9 + rnd() * 8;
        p.set(Math.sin(a) * r, h / 2 - 0.6, Math.cos(a) * r);
        q.setFromEuler(new T.Euler((rnd() - 0.5) * 0.12, rnd() * 6, (rnd() - 0.5) * 0.12));
        sc.set(1 + rnd() * 0.5, h, 1 + rnd() * 0.5);
        m4.compose(p, q, sc); stalks.setMatrixAt(i, m4);
        p.y = h - 1.2; sc.set(1 + rnd(), 1.4 + rnd(), 1 + rnd());
        m4.compose(p, q, sc); leaves.setMatrixAt(i, m4);
      }
      stalks.castShadow = true; scene.add(stalks); scene.add(leaves);
      // 石灯籠
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2 + 0.3;
        const x = Math.sin(a) * (R + 1.6), z = Math.cos(a) * (R + 1.6);
        const stoneM = std({ color: 0x7a7468, roughness: 0.95, flatShading: true });
        const base = mesh(new T.CylinderGeometry(0.22, 0.3, 0.9, 6), stoneM, true); base.position.set(x, -0.1, z); scene.add(base);
        const box = mesh(new T.BoxGeometry(0.42, 0.34, 0.42), std({ color: 0x7a7468, emissive: 0xffa040, emissiveIntensity: 0.6, roughness: 0.9 }), true); box.position.set(x, 0.52, z); scene.add(box);
        const cap = mesh(new T.ConeGeometry(0.42, 0.3, 6), stoneM, true); cap.position.set(x, 0.85, z); scene.add(cap);
        if (i % 2 === 0) { const l = new T.PointLight(0xffa050, 5, 6, 1.8); l.position.set(x, 0.55, z); scene.add(l); }
      }
      out.ticks.push(particles(scene, { n: 140, w: 22, h: 4, color: 0xd8ff80, size: 4, fall: 0, drift: 0.8, add: true, blink: 1, y: 0.1 }));
      // 月光の筋
      out.update = (dt, t) => { for (const f of out.ticks) f(t); };
      return out;
    },
  };

  // ============ 砂の神殿 ============
  ST.temple = {
    id: 'temple', name: '모래 신전', sub: '샴라의 옛 투기장',
    ring: { shape: 'circle', radius: 5.8 },
    bgm: 'temple',
    build(scene) {
      const out = { ticks: [] };
      scene.fog = new T.Fog(0xe0c8a0, 40, 170);
      const sunDir = new T.Vector3(0.4, 0.72, -0.55);
      const sky = RD().skyDome({ top: 0x3a78c0, mid: 0xb8d0e0, bot: 0xe8d0a8, sunDir, sunCol: 0xfff0c0, glow: 0.5, midH: 0.08 });
      scene.add(sky);
      RD().envFrom([sky], 0.6);
      lights(scene, { sky: 0xb8d0f0, ground: 0xb08050, hemi: 0.9, sun: 0xffe8c0, sunI: 3.0, sunPos: new T.Vector3(8, 16, -12), rim: 0xffd8a0, rimI: 0.6, shadowSize: 9 });
      const R = this.ring.radius;
      const tile = stoneTex('#c8a878', '#8a6a48', 7, { rep: [2.4, 2.4], noise: 26, seed: 21 });
      const arena = mesh(new T.CylinderGeometry(R + 0.4, R + 0.7, 1.4, 8), [std({ color: 0xb09068, roughness: 0.9, flatShading: true }), std({ map: tile, roughness: 0.85 }), std({ color: 0x8a6a48 })], true, true);
      arena.position.y = -0.7; arena.rotation.y = Math.PI / 8; scene.add(arena);
      // 縁の模様（場外の目印）
      const ringM = std({ color: 0x2a7a8a, roughness: 0.5, metalness: 0.2 });
      const edge = mesh(new T.TorusGeometry(R + 0.12, 0.05, 6, 8), ringM, false, true); edge.rotation.x = Math.PI / 2; edge.rotation.z = Math.PI / 8; edge.position.y = 0.02; edge.scale.set(1.0, 1.0, 1); scene.add(edge);
      const inner = mesh(new T.RingGeometry(1.2, 1.32, 8), std({ color: 0x2a7a8a, roughness: 0.6 }), false, true); inner.rotation.x = -Math.PI / 2; inner.rotation.z = Math.PI / 8; inner.position.y = 0.006; scene.add(inner);
      // 砂の地面（くぼみ）
      const sandTex = RD().canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8b884'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(160,120,70,0.25)'; g.beginPath(); const y = i * 9; g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 160, y - 6, 256, y + 2); g.stroke(); } RD().noise(g, w, h, 20); }, [40, 40]);
      const sand = mesh(new T.PlaneGeometry(400, 400), std({ map: sandTex, roughness: 1 }), false, true); sand.rotation.x = -Math.PI / 2; sand.position.y = -1.4; scene.add(sand);
      // 柱（崩れたものも）
      const colM = std({ color: 0xd0b088, roughness: 0.85 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.15;
        const h = [6.5, 4.2, 6.5, 2.5, 6.5, 5.4, 6.5, 1.8, 6.5, 3.6][i];
        const col = mesh(new T.CylinderGeometry(0.45, 0.5, h, 16), colM, true); col.position.set(Math.sin(a) * 10.5, -1.4 + h / 2, Math.cos(a) * 10.5); scene.add(col);
        const capi = mesh(new T.BoxGeometry(1.25, 0.35, 1.25), colM, true); capi.position.set(col.position.x, -1.4 + h + 0.17, col.position.z); if (h > 6) scene.add(capi);
        if (h < 3) { const f = mesh(new T.CylinderGeometry(0.45, 0.45, 2.2, 14), colM, true); f.rotation.z = Math.PI / 2; f.rotation.y = a; f.position.set(Math.sin(a) * 11.8, -1.0, Math.cos(a) * 11.8); scene.add(f); }
      }
      // 奥の神殿（段々の基壇と門）
      const tm = std({ color: 0xc8a070, roughness: 0.9, flatShading: true });
      const temple = new T.Group();
      for (let i = 0; i < 5; i++) { const b = mesh(new T.BoxGeometry(34 - i * 5, 3, 16 - i * 2), tm, true); b.position.y = 1.5 + i * 3; temple.add(b); }
      const gate = mesh(new T.BoxGeometry(8, 7, 1), std({ color: 0x3a2a20 }), false); gate.position.set(0, 4, 8.1); temple.add(gate);
      const arch = mesh(new T.TorusGeometry(2.4, 0.5, 8, 16, Math.PI), std({ color: 0x2a8a90, roughness: 0.5 }), false); arch.position.set(0, 6.5, 8.6); temple.add(arch);
      temple.position.set(0, -1.4, -48); scene.add(temple);
      // 砂丘
      for (let i = 0; i < 9; i++) {
        const a = -2.2 + i * 0.55;
        const d = mesh(new T.SphereGeometry(30, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xd8b07a, roughness: 1 }), false, false);
        d.scale.set(1.6, 0.22 + (i % 3) * 0.06, 1); d.position.set(Math.sin(a) * 120, -1.4, -Math.cos(a) * 120); scene.add(d);
      }
      // 椰子
      for (const [x, z] of [[-13, -9], [14, -11], [-16, 6], [17, 7]]) {
        const trunk = mesh(M.tube([[x, -1.4, z], [x + 0.4, 2, z], [x + 1.0, 5.5, z + 0.3]], (t) => [0.25 - t * 0.08, 0.25 - t * 0.08], 8), std({ color: 0x7a5a3a, roughness: 0.9 }), true);
        scene.add(trunk);
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          const fr = mesh(M.ribbon([[x + 1.0, 5.5, z + 0.3], [x + 1.0 + Math.sin(a) * 1.5, 6.0, z + 0.3 + Math.cos(a) * 1.5], [x + 1.0 + Math.sin(a) * 2.8, 5.0, z + 0.3 + Math.cos(a) * 2.8]], [Math.cos(a), 0, -Math.sin(a)], (t) => 0.35 * Math.sin(Math.PI * Math.min(1, t * 1.2 + 0.1)), 0.02, { samples: 10 }), std({ color: 0x3a6a2a, side: T.DoubleSide, roughness: 0.8 }), true);
          scene.add(fr);
        }
      }
      // 青い布の天蓋
      for (const s of [1, -1]) { const b = banner('#1f6a80', 1.6, 4.2, (c, W, H) => { c.fillStyle = '#e8c870'; for (let y = 30; y < H; y += 46) { c.beginPath(); c.moveTo(W / 2, y); c.lineTo(W / 2 + 14, y + 14); c.lineTo(W / 2, y + 28); c.lineTo(W / 2 - 14, y + 14); c.fill(); } }); b.position.set(s * 4 - 0.8, 9.6, -40.0); scene.add(b); out.ticks.push(b.userData.tick); }
      out.ticks.push(particles(scene, { n: 160, w: 30, h: 3, color: 0xe8c898, size: 3, fall: 0.05, drift: 2.0, y: -0.4 }));
      out.update = (dt, t) => { for (const f of out.ticks) f(t); };
      return out;
    },
  };

  // ============ 港の舞台 ============
  ST.harbor = {
    id: 'harbor', name: '항구의 야시', sub: '카모메만의 부두',
    ring: { shape: 'square', radius: 5.3 },
    bgm: 'harbor',
    build(scene) {
      const out = { ticks: [] };
      scene.fog = new T.Fog(0x1a2238, 25, 120);
      const sunDir = new T.Vector3(0.8, 0.06, -0.4);
      const sky = RD().skyDome({ top: 0x0a1028, mid: 0x3a3a68, bot: 0x6a4058, sunDir, sunCol: 0xff8a50, glow: 0.45, midH: 0.04, sunSize: 0.9996, stars: 0.4 });
      scene.add(sky);
      RD().envFrom([sky], 0.65);
      lights(scene, { sky: 0x8a9ad0, ground: 0x4a3038, hemi: 1.15, sun: 0xffa878, sunI: 2.4, sunPos: new T.Vector3(-12, 7, -10), rim: 0x80a0ff, rimI: 1.3, shadowSize: 8 });
      const R = this.ring.radius;
      const deck = mesh(new T.BoxGeometry(R * 2 + 0.5, 0.4, R * 2 + 0.5), [std({ color: 0x3a2a1e }), std({ color: 0x3a2a1e }), std({ map: plankTex('#7a5a3e', 12, [2, 2]), roughness: 0.8 }), std({ color: 0x2a1e14 }), std({ color: 0x3a2a1e }), std({ color: 0x3a2a1e })], true, true);
      deck.position.y = -0.2; scene.add(deck);
      const ropeM = std({ color: 0xd8b878, roughness: 0.8 });
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        const e = mesh(new T.BoxGeometry(R * 2 + 0.5, 0.05, 0.16), ropeM, false, true);
        e.position.set(Math.sin(a) * (R + 0.17), 0.02, Math.cos(a) * (R + 0.17)); e.rotation.y = a; scene.add(e);
      }
      // 杭
      for (let i = -3; i <= 3; i++) for (const s of [1, -1]) {
        const post = mesh(new T.CylinderGeometry(0.16, 0.18, 3, 8), std({ color: 0x2a2018, roughness: 0.9 }), true);
        post.position.set(i * 1.8, -1.2, s * (R + 0.3)); scene.add(post);
      }
      water(scene, 0x0c1830, -1.3);
      // 船
      const hullM = std({ color: 0x4a2e1e, roughness: 0.7 }), sailM = std({ color: 0xd8cbb0, roughness: 0.9, side: T.DoubleSide });
      for (const [x, z, r, s] of [[-14, -16, 0.4, 1], [12, -22, -0.3, 1.3], [-26, 4, 1.4, 1.1], [24, -2, -1.2, 0.9]]) {
        const ship = new T.Group();
        const hull = mesh(new T.CylinderGeometry(1.6, 1.0, 9, 10, 1, false, 0, Math.PI), hullM, true); hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2; hull.position.y = 0.2; ship.add(hull);
        const mast = mesh(new T.CylinderGeometry(0.1, 0.12, 9, 6), std({ color: 0x3a2a1a }), true); mast.position.y = 4.5; ship.add(mast);
        const sail = mesh(new T.PlaneGeometry(3.6, 4.2, 4, 4), sailM, true); sail.position.set(0, 5, 0.1); ship.add(sail);
        ship.position.set(x, -1.3, z); ship.rotation.y = r; ship.scale.setScalar(s); scene.add(ship);
        out.ticks.push((t) => { ship.rotation.z = Math.sin(t * 0.7 + x) * 0.03; ship.position.y = -1.3 + Math.sin(t * 0.9 + z) * 0.08; });
      }
      // 提灯の列
      const lantM = std({ color: 0xff6a3a, emissive: 0xff7a30, emissiveIntensity: 1.6, roughness: 0.6 });
      for (const s of [1, -1]) {
        for (let i = 0; i < 9; i++) {
          const x = -9 + i * 2.25;
          const y = 3.2 - Math.sin((i / 8) * Math.PI) * 0.8;
          const l = mesh(M.ellip(0.18, 0.24, 0.18, 10, 8), lantM, false, false);
          l.position.set(x, y, s * (R + 2.2)); scene.add(l);
        }
        for (const x of [-9.5, 9.5]) { const p = mesh(new T.CylinderGeometry(0.1, 0.1, 4, 6), std({ color: 0x2a2018 }), true); p.position.set(x, 1.6, s * (R + 2.2)); scene.add(p); }
        const pl = new T.PointLight(0xff8a40, 7, 12, 1.6); pl.position.set(0, 2.6, s * (R + 2.0)); scene.add(pl);
      }
      // 灯台
      const tower = mesh(new T.CylinderGeometry(1.2, 2.0, 16, 12), std({ color: 0xe0d8c8, roughness: 0.8 }), false, false); tower.position.set(30, 6, -60); scene.add(tower);
      const beam = mesh(new T.SphereGeometry(1.0, 12, 8), new T.MeshBasicMaterial({ color: 0xfff0b0 }), false, false); beam.position.set(30, 14.8, -60); scene.add(beam);
      // 樽と木箱
      for (const [x, z] of [[-R - 1.5, 2], [R + 1.4, -3], [-R - 1.2, -3.5]]) {
        const b = mesh(new T.CylinderGeometry(0.4, 0.4, 0.9, 12), std({ color: 0x6a4a2a }), true); b.position.set(x, -0.6, z); scene.add(b);
        const c = mesh(new T.BoxGeometry(0.8, 0.8, 0.8), std({ color: 0x8a6a42 }), true); c.position.set(x + 0.2, -0.6, z + 1.0); scene.add(c);
      }
      out.update = (dt, t) => { for (const f of out.ticks) f(t); };
      return out;
    },
  };

  // ============ 鐘ヶ峰 ============
  ST.summit = {
    id: 'summit', name: '종봉', sub: '정상의 종각',
    ring: { shape: 'circle', radius: 5.6 },
    bgm: 'summit',
    build(scene) {
      const out = { ticks: [] };
      scene.fog = new T.Fog(0xc8b8c8, 40, 200);
      const sunDir = new T.Vector3(-0.55, 0.12, -0.85);
      const sky = RD().skyDome({ top: 0x3a4a80, mid: 0xe0a0a0, bot: 0xf0d0c0, sunDir, sunCol: 0xffd0a0, glow: 0.6, midH: 0.03, sunSize: 0.9994 });
      scene.add(sky);
      RD().envFrom([sky], 0.6);
      lights(scene, { sky: 0x9aa8e0, ground: 0x6a5a6a, hemi: 0.85, sun: 0xffc8a0, sunI: 2.6, sunPos: new T.Vector3(-10, 7, -15), rim: 0xa0b8ff, rimI: 1.0, shadowSize: 9 });
      const R = this.ring.radius;
      const stone = stoneTex('#9a949a', '#5a545a', 9, { rep: [2.6, 2.6], noise: 30, seed: 5 });
      const plat = mesh(new T.CylinderGeometry(R + 0.3, R + 1.6, 3, 40), [std({ color: 0x6a646a, roughness: 0.95, flatShading: true }), std({ map: stone, roughness: 0.85 }), std({ color: 0x4a444a })], true, true);
      plat.position.y = -1.5; scene.add(plat);
      // 雪の縁
      const snowM = std({ color: 0xf4f6ff, roughness: 0.7 });
      const snowRim = mesh(new T.TorusGeometry(R + 0.2, 0.14, 8, 64), snowM, false, true); snowRim.rotation.x = Math.PI / 2; snowRim.position.y = 0.0; snowRim.scale.set(1, 1, 0.4); scene.add(snowRim);
      const goldRing = mesh(new T.TorusGeometry(R - 0.05, 0.04, 6, 64), std({ color: 0xc8a050, metalness: 0.8, roughness: 0.35 }), false, true); goldRing.rotation.x = Math.PI / 2; goldRing.position.y = 0.012; scene.add(goldRing);
      // 雲海
      const cloudTex = RD().canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8e0f0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 61) % h, r = 20 + (i * 13) % 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }, [10, 10]);
      const clouds = mesh(new T.PlaneGeometry(500, 500), new T.MeshStandardMaterial({ map: cloudTex, roughness: 1, color: 0xf0e0f0, emissive: 0x403040 }), false, false);
      clouds.rotation.x = -Math.PI / 2; clouds.position.y = -14; scene.add(clouds);
      out.ticks.push((t) => { cloudTex.offset.set(t * 0.004, t * 0.002); });
      // 遠くの峰
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const h = 20 + (i * 7 % 5) * 6;
        const m = mesh(new T.ConeGeometry(14 + (i % 3) * 4, h, 5), std({ color: 0x8a8aa8, roughness: 1, flatShading: true }), false, false);
        m.position.set(Math.sin(a) * 110, -14 + h / 2, Math.cos(a) * 110); scene.add(m);
        const cap = mesh(new T.ConeGeometry((14 + (i % 3) * 4) * 0.35, h * 0.35, 5), snowM, false, false);
        cap.position.set(m.position.x, -14 + h * 0.83, m.position.z); scene.add(cap);
      }
      // 鐘楼と大鐘
      const wood = std({ color: 0x5a2a20, roughness: 0.7 });
      const bell = new T.Group();
      for (const x of [-2.2, 2.2]) for (const z of [-1.6, 1.6]) { const p = mesh(new T.CylinderGeometry(0.18, 0.22, 6.5, 8), wood, true); p.position.set(x, 3.25, z); bell.add(p); }
      for (const z of [-1.6, 1.6]) { const b = mesh(new T.BoxGeometry(5.2, 0.35, 0.35), wood, true); b.position.set(0, 6.3, z); bell.add(b); }
      const beam = mesh(new T.BoxGeometry(0.4, 0.4, 3.8), wood, true); beam.position.set(0, 6.0, 0); bell.add(beam);
      const r = roof(5.2, 4.0, 1.6, 2.0, 0x2a2a36); r.position.y = 7.4; bell.add(r);
      const prof = [[0.01, 0], [1.05, 0], [1.1, 0.12], [1.0, 0.4], [0.92, 1.4], [0.85, 2.2], [0.7, 2.55], [0.3, 2.7], [0.01, 2.72]].map((a) => new T.Vector2(a[0], a[1]));
      const bronze = new T.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.95, roughness: 0.38 });
      const bellM = mesh(new T.LatheGeometry(prof, 32), bronze, true); bellM.position.y = 3.1; bell.add(bellM);
      const band = mesh(new T.TorusGeometry(0.95, 0.05, 6, 32), bronze, false); band.rotation.x = Math.PI / 2; band.position.y = 4.4; bell.add(band);
      const stick = mesh(new T.CylinderGeometry(0.13, 0.13, 2.6, 8), std({ color: 0x8a6a4a }), true); stick.rotation.z = Math.PI / 2; stick.position.set(-1.6, 4.0, 0); bell.add(stick);
      bell.position.set(R + 4.8, -0.2, 0); bell.rotation.y = Math.PI / 2; scene.add(bell);
      out.bell = bellM;
      // 鳥居
      const toriiM = std({ color: 0xc03a28, roughness: 0.55 });
      const torii = new T.Group();
      for (const x of [-2.4, 2.4]) { const p = mesh(new T.CylinderGeometry(0.22, 0.26, 5.5, 10), toriiM, true); p.position.set(x, 2.75, 0); torii.add(p); }
      const k1 = mesh(new T.BoxGeometry(6.8, 0.36, 0.5), std({ color: 0x1a1a1a }), true); k1.position.y = 5.6; torii.add(k1);
      const k2 = mesh(new T.BoxGeometry(5.8, 0.26, 0.36), toriiM, true); k2.position.y = 4.8; torii.add(k2);
      torii.position.set(9, -1.6, 9); torii.rotation.y = -0.8; scene.add(torii);
      // 祈りの旗
      for (let i = 0; i < 2; i++) { const b = banner(i ? '#e8e0d0' : '#c83a2a', 0.6, 2.2); b.position.set(-8 - i * 1.4, 4.2, -6 + i * 0.8); scene.add(b); out.ticks.push(b.userData.tick); const p = mesh(new T.CylinderGeometry(0.05, 0.05, 5.6, 6), wood, true); p.position.set(-8 - i * 1.4, 1.4, -6 + i * 0.8); scene.add(p); }
      out.ticks.push(particles(scene, { n: 420, w: 34, h: 12, color: 0xffffff, size: 5, fall: 0.7, drift: 0.9, y: -1 }));
      out.update = (dt, t) => { for (const f of out.ticks) f(t); bellM.rotation.z = Math.sin(t * 0.6) * 0.004 + (out.ring || 0) * Math.sin(t * 9) * 0.03; if (out.ring) out.ring = Math.max(0, out.ring - dt * 0.3); };
      return out;
    },
  };

  ST.build = function (id, scene) {
    const s = ST[id];
    return s.build(scene);
  };
})(typeof window !== 'undefined' ? window : globalThis);
