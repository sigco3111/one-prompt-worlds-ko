/*
 * 刃鳴 HANARI — 描画の土台（レンダラー・光・ブルーム・空）
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const RD = HN.Render = {};

  RD.init = function (canvas, opt) {
    opt = opt || {};
    const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    r.setPixelRatio(Math.min(opt.maxDpr || 1.75, window.devicePixelRatio || 1));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = T.SRGBColorSpace;
    RD.renderer = r;
    const scene = new T.Scene();
    RD.scene = scene;
    const cam = new T.PerspectiveCamera(36, 16 / 9, 0.08, 400);
    RD.camera = cam;
    // 後処理（ブルーム）
    const size = r.getDrawingBufferSize(new T.Vector2());
    const rt = new T.WebGLRenderTarget(size.x, size.y, { type: T.HalfFloatType, samples: opt.msaa === false ? 0 : 4 });
    const comp = new T.EffectComposer(r, rt);
    comp.addPass(new T.RenderPass(scene, cam));
    const bloom = new T.UnrealBloomPass(new T.Vector2(size.x / 2, size.y / 2), 0.55, 0.5, 0.86);
    comp.addPass(bloom);
    comp.addPass(new T.OutputPass());
    RD.composer = comp; RD.bloom = bloom;
    RD.useComposer = opt.bloom !== false;
    RD.resize();
    window.addEventListener('resize', RD.resize);
    return RD;
  };

  RD.resize = function () {
    const r = RD.renderer;
    const c = r.domElement;
    const w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight;
    r.setSize(w, h, false);
    RD.camera.aspect = w / h;
    // 縦長の画面では画角を広げて二人を収める
    RD.camera.fov = w / h < 1.3 ? 36 * Math.min(1.7, 1.3 / (w / h)) : 36;
    RD.camera.updateProjectionMatrix();
    if (RD.composer) RD.composer.setSize(w, h);
  };

  RD.render = function () {
    if (RD.useComposer) RD.composer.render(); else RD.renderer.render(RD.scene, RD.camera);
  };

  // 空のドーム（グラデーション＋太陽/月のにじみ）
  RD.skyDome = function (o) {
    const g = new T.SphereGeometry(180, 48, 24);
    const m = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new T.Color(o.top) }, mid: { value: new T.Color(o.mid) }, bot: { value: new T.Color(o.bot) },
        sunDir: { value: new T.Vector3().copy(o.sunDir).normalize() }, sunCol: { value: new T.Color(o.sunCol || 0xffffff) },
        sunSize: { value: o.sunSize || 0.9993 }, glow: { value: o.glow || 0.4 }, midH: { value: o.midH || 0.12 },
        stars: { value: o.stars || 0 },
      },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w*0.9999; }',
      fragmentShader: [
        'uniform vec3 top, mid, bot, sunCol, sunDir; uniform float sunSize, glow, midH, stars; varying vec3 vD;',
        'float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
        'void main(){ float y = vD.y;',
        ' vec3 c = y > midH ? mix(mid, top, smoothstep(midH, 0.75, y)) : mix(bot, mid, smoothstep(-0.25, midH, y));',
        ' float s = dot(normalize(vD), normalize(sunDir));',
        ' c += sunCol * (pow(max(s,0.0), 6.0) * glow + pow(max(s,0.0), 60.0) * glow * 1.5);',
        ' c = mix(c, sunCol * 2.2, smoothstep(sunSize, sunSize + 0.0004, s));',
        ' if (stars > 0.0 && y > 0.05) { vec2 q = floor(vec2(atan(vD.z, vD.x) * 220.0, y * 260.0)); float st = step(0.9965, h21(q)); c += vec3(st) * stars * smoothstep(0.05, 0.4, y); }',
        ' gl_FragColor = vec4(c, 1.0);',
        ' #include <tonemapping_fragment>',
        ' #include <colorspace_fragment>',
        '}',
      ].join('\n'),
    });
    const mesh = new T.Mesh(g, m);
    mesh.renderOrder = -10;
    mesh.frustumCulled = false;
    return mesh;
  };

  // 空から環境マップを作る（金属の映り込み用）
  RD.envFrom = function (objs, intensity) {
    const s = new T.Scene();
    for (const o of objs) s.add(o.clone ? o.clone() : o);
    const pm = new T.PMREMGenerator(RD.renderer);
    const tex = pm.fromScene(s, 0.02).texture;
    pm.dispose();
    RD.scene.environment = tex;
    RD.scene.environmentIntensity = intensity === undefined ? 0.6 : intensity;
    return tex;
  };

  // 簡単なキャンバス・テクスチャ
  RD.canvasTex = function (w, h, draw, rep) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    if (rep) t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 8;
    return t;
  };
  // ノイズ
  RD.noise = function (g, w, h, a, scale) {
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    let s = 12345;
    const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296); };
    for (let i = 0; i < d.length; i += 4) {
      const n = (rnd() - 0.5) * a;
      d[i] = HN.clamp(d[i] + n, 0, 255); d[i + 1] = HN.clamp(d[i + 1] + n, 0, 255); d[i + 2] = HN.clamp(d[i + 2] + n, 0, 255);
    }
    g.putImageData(img, 0, 0);
  };
})(typeof window !== 'undefined' ? window : globalThis);
