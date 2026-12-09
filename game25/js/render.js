// REALMFORGE III — GROWTH ／ 描画（谷・街・都市・隊商・竜・演出・視点）
(function (root) {
  'use strict';
  const T = root.THREE, W = root.RF3_WORLD, D = root.RF3_DATA, Sim = root.RF3_SIM, M = root.RF3_MODELS, IC = root.RF3_ICONS;
  const R = { night: 0, season: 0, seasonFrac: 0 };
  const BO = W.BOUNDS;
  const STEP = 1;
  const NX = Math.round((BO.x1 - BO.x0) / STEP) + 1, NZ = Math.round((BO.z1 - BO.z0) / STEP) + 1;
  const HG = new Float32Array(NX * NZ);
  let renderer, scene, camera, sun, hemi, canvas, clock = 0;
  let matStd, matGlow, matTerrain, matWater, matCloud, matPart, matGhost, matOverlay;
  const geoCache = {};
  const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpE = new T.Euler(), tmpV = new T.Vector3(), tmpS = new T.Vector3(), tmpC = new T.Color();

  function smooth(a, b, x) { return W.smooth(a, b, x); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---- 高さ ----
  function buildHeights() {
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) HG[j * NX + i] = W.H(BO.x0 + i * STEP, BO.z0 + j * STEP);
  }
  function hAt(x, z) {
    let fx = (x - BO.x0) / STEP, fz = (z - BO.z0) / STEP;
    fx = clamp(fx, 0, NX - 1.001); fz = clamp(fz, 0, NZ - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = HG[j * NX + i], b = HG[j * NX + i + 1], c = HG[(j + 1) * NX + i], d = HG[(j + 1) * NX + i + 1];
    return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
  }
  // 道の上の高さ（水の上は橋の高さ）
  function roadY(x, z) { const h = hAt(x, z); return h < 0.2 ? Math.max(h, 0.42) : h; }
  R.hAt = hAt;

  // ---- 初期化 ----
  R.init = function (cv) {
    canvas = cv;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    scene = new T.Scene();
    scene.background = new T.Color(0xcfe4f0);
    scene.fog = new T.Fog(0xcfe4f0, 80, 300);
    camera = new T.PerspectiveCamera(38, 1, 0.3, 900);
    hemi = new T.HemisphereLight(0xe6f2ff, 0x6e6450, 1.15);
    scene.add(hemi);
    sun = new T.DirectionalLight(0xfff0d6, 2.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.02;
    scene.add(sun); scene.add(sun.target);

    matStd = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.0 });
    matGlow = new T.MeshBasicMaterial({ vertexColors: true, color: 0x9a9a9a });
    matGhost = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false });
    matPart = new T.MeshBasicMaterial({ color: 0xffffff });
    matOverlay = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

    buildHeights();
    buildTerrain();
    buildWater();
    buildTown();
    buildRoads();
    buildTrees();
    buildClouds();
    buildCities();
    buildFixed();
    buildUnits();
    buildParticles();
    buildOverlay();
    R.resize();
    R.ready = true;
  };
  R.resize = function () {
    const w = canvas.clientWidth || root.innerWidth, h = canvas.clientHeight || root.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  R.setShadows = function (on) { renderer.shadowMap.enabled = !!on; sun.castShadow = !!on; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); };

  // ---- 地形 ----
  const COL = {
    grass1: new T.Color(0x7db555), grass2: new T.Color(0x5e9a44), gold: new T.Color(0xb9be5c), forest: new T.Color(0x4e8a3c),
    town: new T.Color(0x8cc05e), sand: new T.Color(0xd9c98f), bed: new T.Color(0x8a7f62), rock: new T.Color(0x8f877a),
    rock2: new T.Color(0x7a7268), snow: new T.Color(0xf2f2f6), ash: new T.Color(0x4f4646), path: new T.Color(0xc2a878)
  };
  function terrainColor(x, z, h, slope, out) {
    const n = W.fbm(x * 0.07 + 5, z * 0.07 - 3);
    out.copy(COL.grass1).lerp(COL.grass2, n);
    out.lerp(COL.gold, smooth(14, 40, z) * 0.6 * smooth(-40, -10, x) * (0.6 + 0.4 * W.fbm(x * 0.05, z * 0.05)));
    out.lerp(COL.forest, smooth(-20, -38, x) * 0.55);
    const dt = Math.hypot(x, z);
    if (dt < 15) out.lerp(COL.town, (1 - smooth(11, 15, dt)) * 0.45);
    const rock = Math.max(smooth(4.5, 10, h) * 0.75, smooth(0.55, 1.3, slope));
    out.lerp(W.fbm(x * 0.2, z * 0.2) > 0.5 ? COL.rock : COL.rock2, rock);
    out.lerp(COL.snow, smooth(17, 23, h + (W.fbm(x * 0.15, z * 0.15) - 0.5) * 4));
    const dp = Math.hypot(x - W.PEAK.x, z - W.PEAK.z);
    out.lerp(COL.ash, (1 - smooth(5, 15, dp)) * 0.9);
    if (h < 0.3) out.lerp(COL.sand, 1 - smooth(-0.15, 0.3, h));
    if (h < -0.45) out.copy(COL.bed);
    return out;
  }
  function buildTerrain() {
    const pos = new Float32Array(NX * NZ * 3), colr = new Float32Array(NX * NZ * 3);
    const c = new T.Color();
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = BO.x0 + i * STEP, z = BO.z0 + j * STEP, h = HG[k];
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      const hx = HG[j * NX + Math.min(NX - 1, i + 1)] - HG[j * NX + Math.max(0, i - 1)];
      const hz = HG[Math.min(NZ - 1, j + 1) * NX + i] - HG[Math.max(0, j - 1) * NX + i];
      const slope = Math.hypot(hx, hz) / (2 * STEP);
      terrainColor(x, z, h, slope, c);
      colr[k * 3] = c.r; colr[k * 3 + 1] = c.g; colr[k * 3 + 2] = c.b;
    }
    const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6);
    let q = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = j * NX + i, b = a + 1, cc = a + NX, d = cc + 1;
      if ((i + j) % 2 === 0) { idx[q++] = a; idx[q++] = cc; idx[q++] = b; idx[q++] = b; idx[q++] = cc; idx[q++] = d; }
      else { idx[q++] = a; idx[q++] = cc; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = b; }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('color', new T.BufferAttribute(colr, 3));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    matTerrain = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
    const m = new T.Mesh(g, matTerrain);
    m.receiveShadow = true;
    scene.add(m);
  }

  function buildWater() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const x = cv.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 140; k++) {
      x.strokeStyle = 'rgba(255,255,255,' + (0.15 + Math.random() * 0.35) + ')';
      x.lineWidth = 1 + Math.random() * 1.5;
      const px = Math.random() * 256, py = Math.random() * 256, L = 6 + Math.random() * 18;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + L / 2, py - 2, px + L, py); x.stroke();
    }
    const tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(30, 30);
    matWater = new T.MeshStandardMaterial({ color: 0x3f93c8, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.86,
      emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.22 });
    const g = new T.PlaneGeometry(BO.x1 - BO.x0 + 400, BO.z1 - BO.z0 + 400, 1, 1);
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, matWater);
    m.position.set((BO.x0 + BO.x1) / 2, W.WATER_Y, (BO.z0 + BO.z1) / 2);
    m.receiveShadow = true;
    scene.add(m);
    R.waterTex = tex;
  }

  // ---- 自分の街の地面（通り・広場・橋） ----
  let plazaFire, townGlow;
  function buildTown() {
    const mb = new M.MB();
    for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) {
      const k = W.cell(i, j);
      if (k === 'street') mb.box(1.0, 0.05, 1.0, i + 0.5, 0.44, j + 0.5, ((i + j) & 1) ? 0xc8b088 : 0xc2a97f);
      else if (k === 'plaza') mb.box(1.0, 0.06, 1.0, i + 0.5, 0.44, j + 0.5, ((i + j) & 1) ? 0xd8c8a4 : 0xd2c09a);
    }
    // 街の中の橋（西の通り）
    const bc = [];
    for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) if (W.cell(i, j) === 'bridge') bc.push([i, j]);
    const geo = mb.build();
    const m = new T.Mesh(geo.a, matStd); m.receiveShadow = true; scene.add(m);
    for (const [i, j] of bc) {
      const g = cached('sbridge', () => M.stoneBridge(1.05, 1.0));
      const mm = new T.Mesh(g.a, matStd); mm.position.set(i + 0.5, 0.36, j + 0.5); mm.castShadow = mm.receiveShadow = true; scene.add(mm);
    }
    // 広場のかがり火
    const fb = new M.MB();
    fb.cyl(0.22, 0.25, 0.08, 0, 0, 0, 0x8f887a, 8);
    for (let k = 0; k < 5; k++) fb.cyl(0.03, 0.03, 0.3, Math.cos(k * 1.3) * 0.08, 0.05, Math.sin(k * 1.3) * 0.08, 0x6b4a30, 4, { rz: 0.6, ry: k * 1.3 });
    fb.ico(0.1, 0, 0.16, 0, 0xffa040, 0, { glow: true });
    const fg = fb.build();
    plazaFire = new T.Group();
    plazaFire.add(new T.Mesh(fg.a, matStd), new T.Mesh(fg.g, matGlow));
    plazaFire.position.set(W.PLAZA.x, 0.5, W.PLAZA.z);
    scene.add(plazaFire);
    // 夜に街のまんなかを暖かく照らす灯り（影は落とさない）
    townGlow = new T.PointLight(0xffb066, 0, 20, 2);
    townGlow.position.set(W.PLAZA.x + 0.5, 2.6, W.PLAZA.z + 0.5);
    scene.add(townGlow);
  }

  // ---- 街道 ----
  const bridgeSpans = [];
  function buildRoads() {
    const posA = [], colA = [], idxA = [];
    const c = new T.Color();
    for (const id in W.ROADS) {
      const info = W.ROADS[id];
      const pts = info.pts;
      let started = false, base = 0;
      let wet = null;
      for (let k = 0; k < pts.length; k++) {
        const [x, z] = pts[k];
        const dTown = Math.max(Math.abs(x - 0.5), Math.abs(z - 0.5));
        const s = info.cum[k];
        // 橋（水の上）
        const h = hAt(x, z);
        if (h < 0.15 && dTown > 11) { if (!wet) wet = { id, s0: s, s1: s }; else wet.s1 = s; }
        else if (wet) { if (wet.s1 - wet.s0 > 0.4 || true) bridgeSpans.push(wet); wet = null; }
        if (dTown < 11.2) { started = false; continue; }
        // 東の峡谷の壊れた橋の所は道を切る
        if (id === 'E' && Math.abs(s - W.BRIDGE_S) < 3.2) { started = false; continue; }
        const a0 = k > 0 ? pts[k - 1] : pts[k], a1 = k < pts.length - 1 ? pts[k + 1] : pts[k];
        let dx = a1[0] - a0[0], dz = a1[1] - a0[1];
        const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const nx = -dz, nz = dx, w = id === 'NE' && s > W.PASS_S + 2 ? 0.45 : 0.55;
        const y = roadY(x, z) + 0.06;
        const vi = posA.length / 3;
        posA.push(x + nx * w, roadY(x + nx * w, z + nz * w) + 0.06, z + nz * w, x - nx * w, roadY(x - nx * w, z - nz * w) + 0.06, z - nz * w);
        posA[posA.length - 5] = Math.max(posA[posA.length - 5], y - 0.05);
        posA[posA.length - 2] = Math.max(posA[posA.length - 2], y - 0.05);
        const v = 0.9 + W.hash(k, id.length * 7) * 0.15;
        c.copy(COL.path).multiplyScalar(v);
        colA.push(c.r, c.g, c.b, c.r, c.g, c.b);
        if (started) idxA.push(vi - 2, vi - 1, vi, vi - 1, vi + 1, vi);
        started = true;
      }
      if (wet) bridgeSpans.push(wet);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(posA, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colA, 3));
    g.setIndex(idxA);
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }));
    m.receiveShadow = true;
    scene.add(m);
    // 川をわたる橋（峡谷以外）
    for (const sp of bridgeSpans) {
      if (sp.id === 'E' && Math.abs((sp.s0 + sp.s1) / 2 - W.BRIDGE_S) < 6) continue;
      const a = W.roadPoint(sp.id, sp.s0 - 0.8), b = W.roadPoint(sp.id, sp.s1 + 0.8);
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const g2 = M.bridgeDeck(len, 1.1);
      const mm = new T.Mesh(g2.a, matStd);
      mm.position.set((a.x + b.x) / 2, 0.34, (a.z + b.z) / 2);
      mm.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
      mm.castShadow = mm.receiveShadow = true;
      scene.add(mm);
    }
  }

  // ---- 木 ----
  let treeMeshes = [];
  const treeData = [];
  const TREE_COL = {
    pine: [[0x3f7a3a, 0x356e34], [0x3a7436, 0x2f6430], [0x3c6e38, 0x335f30], [0x4a6a4a, 0x3e5e40]],
    round: [[0x8cc45a, 0xa6d070], [0x5a9e42, 0x4e8f3a], [0xd98a3a, 0xc9602e], [0x9a8a6a, 0x8a7a60]]
  };
  function buildTrees() {
    const pts = { pine: [], round: [] };
    const sp = 1.3;
    for (let z = BO.z0 + 1; z < BO.z1 - 1; z += sp) for (let x = BO.x0 + 1; x < BO.x1 - 1; x += sp) {
      const jx = x + (W.hash(Math.round(x * 10), Math.round(z * 10)) - 0.5) * sp * 0.9;
      const jz = z + (W.hash(Math.round(z * 10) + 7, Math.round(x * 10) - 3) - 0.5) * sp * 0.9;
      const inGrid = jx >= W.GRID.i0 && jx < W.GRID.i1 + 1 && jz >= W.GRID.j0 && jz < W.GRID.j1 + 1;
      if (inGrid) {
        const k = W.cell(Math.floor(jx), Math.floor(jz));
        if (k !== 'tree') continue;
      }
      const f = W.forest(jx, jz);
      if (f <= 0.05) continue;
      if (W.hash(Math.round(jx * 31), Math.round(jz * 17)) > f * 0.95) continue;
      const h = hAt(jx, jz);
      if (h < 0.2) continue;
      const pine = h > 5 || jx < -45 || (W.hash(Math.round(jx * 3), Math.round(jz * 5)) < 0.3);
      pts[pine ? 'pine' : 'round'].push([jx, h, jz, 0.75 + W.hash(Math.round(jx * 13), Math.round(jz * 11)) * 0.6, W.hash(Math.round(jx * 7), Math.round(jz * 3))]);
    }
    for (const kind of ['pine', 'round']) {
      const geo = kind === 'pine' ? M.treePine() : M.treeRound();
      const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
      const list = pts[kind];
      const im = new T.InstancedMesh(geo, mat, list.length);
      for (let k = 0; k < list.length; k++) {
        const [x, y, z, s, r] = list[k];
        tmpE.set(0, r * 6.28, 0); tmpQ.setFromEuler(tmpE);
        tmpM.compose(tmpV.set(x, y - 0.05, z), tmpQ, tmpS.set(s, s * (0.9 + r * 0.3), s));
        im.setMatrixAt(k, tmpM);
      }
      im.castShadow = true; im.receiveShadow = true;
      scene.add(im);
      treeMeshes.push({ kind, im, list });
    }
    R.colorTrees(0);
  }
  R.colorTrees = function (season) {
    for (const t of treeMeshes) {
      const pal = TREE_COL[t.kind][season];
      const a = new T.Color(pal[0]), b = new T.Color(pal[1]);
      for (let k = 0; k < t.list.length; k++) {
        tmpC.copy(a).lerp(b, t.list[k][4]);
        t.im.setColorAt(k, tmpC);
      }
      t.im.instanceColor.needsUpdate = true;
    }
  };

  // ---- 雲（まだ知らない土地） ----
  const clouds = {};
  function cloudRegion(x, z) {
    const d = Math.hypot(x, z);
    if (d < 27) return null;
    const a = Math.atan2(z, x) * 180 / Math.PI;
    if (Math.hypot(x - W.PEAK.x, z - W.PEAK.z) < 26) return null;
    if (a >= -125 && a <= -72) return null; // 北（ドルムンド）
    // 市場で晴れる範囲に、峠の岩トロルと峡谷の橋のまわりまで入れる（視点を飛ばしたときに雲の中にならないように）
    if (a > -72 && a < -22) return (d < 56 && !(x > 44 && z < -44)) ? 'ne' : 'neFar';
    if (a >= -22 && a <= 40) return x < 52 ? 'eastNear' : 'east';
    if (a > 40 && a <= 138) return 'south';
    return 'west';
  }
  function buildClouds() {
    matCloud = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a505c });
    const geo = new T.IcosahedronGeometry(1, 2);
    const per = {};
    const sp = 6.5;
    for (let z = BO.z0 - 10; z < BO.z1 + 10; z += sp) for (let x = BO.x0 - 10; x < BO.x1 + 10; x += sp) {
      const jx = x + (W.hash(Math.round(x), Math.round(z) + 99) - 0.5) * 4, jz = z + (W.hash(Math.round(z), Math.round(x) - 5) - 0.5) * 4;
      const reg = cloudRegion(jx, jz);
      if (!reg) continue;
      (per[reg] = per[reg] || []).push([jx, jz]);
    }
    for (const reg in per) {
      const list = [];
      for (const [x, z] of per[reg]) {
        const n = 2;
        for (let q = 0; q < n; q++) {
          const r = W.hash(Math.round(x * 3) + q, Math.round(z * 3));
          const top = Math.max(hAt(x, z), 0) + 4.5 + r * 2.5;
          list.push({ x: x + (r - 0.5) * 3, y: top, z: z + (W.hash(q, Math.round(x)) - 0.5) * 3, s: 3.3 + r * 2.4, sy: 0.45 + r * 0.2 });
        }
      }
      const im = new T.InstancedMesh(geo, matCloud, list.length);
      im.frustumCulled = false;
      im.castShadow = false; im.receiveShadow = false;
      const cl = { im, list, gone: false, t: 0, fading: false };
      clouds[reg] = cl;
      setClouds(cl, 0);
      scene.add(im);
    }
  }
  function setClouds(cl, f) {
    const L = cl.list;
    for (let k = 0; k < L.length; k++) {
      const p = L[k];
      const d = Math.hypot(p.x, p.z);
      // 街に近い雲から先に晴れる
      const local = clamp((f * 1.6 - (d - 25) / 110), 0, 1);
      const s = p.s * (1 - local * local);
      const drift = Math.sin(clock * 0.1 + k) * 0.4;
      tmpM.compose(tmpV.set(p.x + drift, p.y + local * 4, p.z), tmpQ.identity(), tmpS.set(Math.max(0.001, s), Math.max(0.001, s * p.sy), Math.max(0.001, s)));
      cl.im.setMatrixAt(k, tmpM);
    }
    cl.im.instanceMatrix.needsUpdate = true;
  }
  R.reveal = function (reg, instant) {
    const cl = clouds[reg];
    if (!cl || cl.gone) return;
    if (instant) { cl.gone = true; cl.im.visible = false; return; }
    cl.fading = true; cl.t = 0;
  };
  function updateClouds(dt) {
    for (const reg in clouds) {
      const cl = clouds[reg];
      if (cl.gone) continue;
      if (cl.fading) {
        cl.t += dt / 3.2;
        setClouds(cl, cl.t);
        if (cl.t >= 1) { cl.gone = true; cl.im.visible = false; }
      } else if ((Math.floor(clock * 10) % 3) === 0) setClouds(cl, 0);
    }
  }

  // ---- 都市 ----
  const cities = {};
  function cached(key, fn) { if (!geoCache[key]) geoCache[key] = fn(); return geoCache[key]; }
  function meshOf(geo, opts) {
    const g = new T.Group();
    if (geo.a) { const m = new T.Mesh(geo.a, matStd); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    if (geo.g) { const m = new T.Mesh(geo.g, matGlow); g.add(m); }
    return g;
  }
  const CITY_SCALE = 1.35;
  function buildCities() {
    for (const def of D.CITIES) {
      const P = W.CITY_POS[def.id];
      const grp = new T.Group();
      grp.visible = false;
      scene.add(grp);
      const r = M.rng(def.id.length * 977 + def.id.charCodeAt(0));
      const style = def.style;
      const lm = { hall: [0, 0] };
      // 普請の場所
      if (def.id === 'dormund') { lm.p0 = [4.6, -1.5]; lm.p1 = [-4.5, -0.5]; }
      if (def.id === 'liefel') { lm.p0 = [4.2, 2.2]; lm.p1 = [0, 0]; }
      if (def.id === 'harden') { lm.p0 = [-4.5, 2.5]; lm.p1 = [4.2, -2.2]; }
      if (def.id === 'astra') { lm.p0 = [2.8, 2.2]; }
      if (def.id === 'celes') {
        // 海ぎわを探す
        let lx = P.x;
        for (let x = P.x + 2; x < P.x + 22; x += 0.5) { if (hAt(x, P.z - 2) < 0.1) { lx = x - 1.2; break; } }
        lm.p0 = [lx - P.x, -2.5];
        let sx = lx + 3;
        for (let x = lx + 2; x < lx + 20; x += 0.5) { if (hAt(x, P.z + 2) < -1.0) { sx = x + 1.5; break; } }
        lm.p1 = [sx - P.x, 2.5];
      }
      const slots = [];
      const rad = def.id === 'astra' ? 4.6 : 9.5;
      for (let tries = 0; tries < 600 && slots.length < 46; tries++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (Math.hypot(x, z) < 2.6) continue;
        let bad = false;
        for (const k in lm) if (k !== 'hall' && Math.hypot(x - lm[k][0], z - lm[k][1]) < (def.id === 'celes' && k === 'p1' ? 3.5 : 2.4)) bad = true;
        for (const s of slots) if (Math.hypot(x - s.x, z - s.z) < 1.55) bad = true;
        const h = hAt(P.x + x, P.z + z);
        if (h < 0.25) bad = true;
        if (Math.abs(hAt(P.x + x + 0.6, P.z + z) - hAt(P.x + x - 0.6, P.z + z)) > 0.6) bad = true;
        // 街道の上は避ける
        const rd = W.distToPoly(W.ROADS[def.road], P.x + x, P.z + z);
        if (rd.d < 1.4) bad = true;
        if (bad) continue;
        slots.push({ x, z, d: Math.hypot(x, z), ry: Math.atan2(-x, -z) + (r() - 0.5) * 0.6, seed: tries });
      }
      slots.sort((a, b) => a.d - b.d);
      const hall = meshOf(cached('cl:' + style + ':hall', () => M.cityLand(style, 'hall')));
      hall.position.set(P.x + lm.hall[0], hAt(P.x, P.z), P.z + lm.hall[1]);
      hall.scale.setScalar(CITY_SCALE);
      hall.rotation.y = def.id === 'dormund' ? 0 : Math.atan2(-P.x, -P.z);
      grp.add(hall);
      const houses = [];
      for (const s of slots) {
        const m = meshOf(cached('ch:' + style + ':' + (s.seed % 7), () => M.cityHouse(style, s.seed % 7 + 3)));
        m.position.set(P.x + s.x, hAt(P.x + s.x, P.z + s.z) - 0.05, P.z + s.z);
        m.rotation.y = s.ry;
        m.scale.setScalar(CITY_SCALE * 0.95);
        m.visible = false;
        grp.add(m);
        houses.push(m);
      }
      const lands = {};
      for (const k of ['p0', 'p1']) {
        if (!lm[k] || k === 'p1' && def.proj.length < 2) continue;
        const geo = cached('cl:' + style + ':' + k, () => M.cityLand(style, k));
        const m = meshOf(geo);
        const x = P.x + lm[k][0], z = P.z + lm[k][1];
        let y = hAt(x, z);
        if (def.id === 'celes' && k === 'p1') y = W.WATER_Y - 0.15;
        if (def.id === 'liefel' && k === 'p1') y += 0.2;
        m.position.set(x, y, z);
        m.scale.setScalar(CITY_SCALE);
        m.rotation.y = def.id === 'celes' && k === 'p1' ? Math.PI / 2 : Math.atan2(-x + P.x, -z + P.z);
        m.visible = false;
        grp.add(m);
        lands[k] = m;
      }
      cities[def.id] = { grp, houses, lands, P, shown: -1, lvl: -1, style };
    }
    // ハーデンの羊・セレスの小舟
    const sheepGeo = M.sheep();
    const sh = new T.InstancedMesh(sheepGeo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 16);
    sh.castShadow = true;
    const H0 = W.CITY_POS.harden;
    R.sheep = [];
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4, d = 11 + (k % 4) * 1.6;
      R.sheep.push({ x: H0.x + Math.cos(a) * d, z: H0.z + Math.sin(a) * d * 0.7, a: k, t: k });
    }
    sh.visible = false;
    scene.add(sh);
    R.sheepMesh = sh;
    R.boats = [];
    const C0 = W.CITY_POS.celes;
    for (let k = 0; k < 3; k++) {
      const m = meshOf(cached('boat' + k, () => M.boat([0xf6f3ea, 0xd9677a, 0x8fd6e8][k])));
      let bx = C0.x + 8;
      for (let x = C0.x + 2; x < C0.x + 24; x += 0.5) if (hAt(x, C0.z - 6 + k * 6) < -1.2) { bx = x + 2 + k; break; }
      m.userData = { x: bx, z: C0.z - 6 + k * 6, ph: k * 2 };
      m.visible = false;
      scene.add(m);
      R.boats.push(m);
    }
  }
  function syncCities(S) {
    for (const def of D.CITIES) {
      const c = S.cities[def.id], v = cities[def.id];
      const vis = c.rev;
      v.grp.visible = vis;
      if (!vis) continue;
      const n = Math.min(v.houses.length, Math.round(c.pop / 3.4));
      if (n !== v.shown) {
        for (let k = 0; k < v.houses.length; k++) {
          const was = v.houses[k].visible;
          v.houses[k].visible = k < n;
          if (!was && k < n && v.shown >= 0) { v.houses[k].userData.pop = 0.001; }
        }
        v.shown = n;
      }
      if (c.lvl !== v.lvl) {
        if (v.lands.p0) { const on = c.lvl >= 1; if (on && !v.lands.p0.visible && v.lvl >= 0) v.lands.p0.userData.pop = 0.001; v.lands.p0.visible = on; }
        if (v.lands.p1) { const on = c.lvl >= 2; if (on && !v.lands.p1.visible && v.lvl >= 0) v.lands.p1.userData.pop = 0.001; v.lands.p1.visible = on; }
        v.lvl = c.lvl;
      }
    }
    R.sheepMesh.visible = S.cities.harden.rev;
    for (const b of R.boats) b.visible = S.cities.celes.rev;
  }

  // ---- 固定のもの（城・峡谷の橋・トロル・盗賊の野営） ----
  let castleGrp, castleKey = '', ravine, trollGrp, banditGrp, peakGlow;
  function buildFixed() {
    castleGrp = new T.Group();
    castleGrp.position.set(W.CASTLE_HILL.x, hAt(W.CASTLE_HILL.x, W.CASTLE_HILL.z) - 0.1, W.CASTLE_HILL.z);
    scene.add(castleGrp);
    // 峡谷の橋
    const a = W.roadPoint('E', W.BRIDGE_S - 3.4), b = W.roadPoint('E', W.BRIDGE_S + 3.4);
    ravine = { a, b, len: Math.hypot(b.x - a.x, b.z - a.z), mid: { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, ry: -Math.atan2(b.z - a.z, b.x - a.x), grp: new T.Group(), state: '' };
    ravine.grp.position.set(ravine.mid.x, 0.7, ravine.mid.z);
    ravine.grp.rotation.y = ravine.ry;
    scene.add(ravine.grp);
    // トロル
    const tp = W.roadPoint('NE', W.PASS_S);
    trollGrp = meshOf(M.troll());
    trollGrp.position.set(tp.x + 2.0, hAt(tp.x + 2, tp.z - 1) - 0.1, tp.z - 1.0);
    trollGrp.rotation.y = -0.8;
    trollGrp.scale.setScalar(0.9);
    trollGrp.visible = false;
    scene.add(trollGrp);
    // 盗賊
    banditGrp = meshOf(M.banditCamp());
    const bs = W.roadLen('S') * D.THREATS.bandit.at;
    const bp = W.roadPoint('S', bs);
    banditGrp.position.set(bp.x + 1.6, hAt(bp.x + 1.6, bp.z), bp.z);
    banditGrp.scale.setScalar(1.3);
    banditGrp.visible = false;
    scene.add(banditGrp);
    // 竜の峰の赤い光
    peakGlow = new T.PointLight(0xff5a20, 0, 40, 2);
    peakGlow.position.set(W.PEAK.x, hAt(W.PEAK.x, W.PEAK.z) + 3, W.PEAK.z);
    scene.add(peakGlow);
  }
  function syncFixed(S, dt) {
    // 城
    const key = S.castle.stage + ':' + (S.castle.prog ? 1 : 0);
    if (key !== castleKey) {
      const grew = castleKey && +key.split(':')[0] > +castleKey.split(':')[0];
      castleKey = key;
      castleGrp.clear();
      const geo = cached('castle' + S.castle.stage, () => M.castle(S.castle.stage));
      castleGrp.add(meshOf(geo));
      if (S.castle.prog) {
        const sc = meshOf(cached('scaf-castle', () => M.scaffold(2.6, 2.2, 2.0)));
        sc.position.set(0.3, 0, 0);
        castleGrp.add(sc);
      }
      if (grew) { castleGrp.userData.pop = 0.001; R.burst('sparkle', castleGrp.position.x, castleGrp.position.y + 2, castleGrp.position.z, 40); }
    }
    // 峡谷の橋
    if (ravine.state !== S.bridge) {
      ravine.state = S.bridge;
      ravine.grp.clear();
      const geo = S.bridge === 'fixed' ? M.bridgeDeck(ravine.len, 1.2) : M.brokenBridge(ravine.len, 1.2);
      const m = meshOf(geo);
      if (S.bridge === 'fixed') m.position.y = -0.3;
      ravine.grp.add(m);
      if (S.bridge === 'building') { const sc = meshOf(M.scaffold(ravine.len * 0.8, 1.2, 1.2)); sc.position.y = -0.3; ravine.grp.add(sc); }
    }
    ravine.grp.visible = !!S.flags.market;
    // トロル
    const tOn = S.threats.troll.on && !!S.flags.market;
    if (tOn) { trollGrp.visible = true; trollGrp.userData.dead = 0; trollGrp.rotation.z = Math.sin(clock * 0.8) * 0.03; }
    else if (trollGrp.visible) {
      trollGrp.userData.dead = (trollGrp.userData.dead || 0) + dt;
      trollGrp.position.y -= dt * 0.8;
      if (trollGrp.userData.dead > 2.5) trollGrp.visible = false;
    }
    // 盗賊
    const bOn = S.threats.bandit && S.threats.bandit.on;
    banditGrp.visible = !!bOn;
    // 竜の峰
    const d = S.dragon;
    peakGlow.intensity = d && d.st === 'stir' ? 40 + Math.sin(clock * 6) * 20 : (d && d.st !== 'down' ? 0 : 0);
  }

  // ---- 自分の街の建物 ----
  const bm = new Map();
  function geoFor(b, season) {
    switch (b.type) {
      case 'house': return cached('h' + b.lvl + ':' + (b.id % 5), () => M.house(b.lvl, b.id % 5));
      case 'field': return cached('f' + season + ':' + (b.id % 3), () => M.field(season, b.id % 3));
      case 'woodcut': return cached('woodcut', () => M.woodcut(1));
      case 'windmill': return cached('windmill', () => M.windmillBase());
      default: return cached(b.type, () => M[b.type]());
    }
  }
  function faceRot(b) {
    const cx = b.i + b.w / 2 - 0.5, cz = b.j + b.h / 2 - 0.5;
    if (Math.abs(cx) < Math.abs(cz)) return cx > 0 ? -Math.PI / 2 : Math.PI / 2;
    return cz > 0 ? Math.PI : 0;
  }
  function syncBuildings(S, dt) {
    const seen = new Set();
    for (const b of S.b) {
      seen.add(b.id);
      let e = bm.get(b.id);
      const key = b.type + ':' + (b.lvl || 0) + ':' + (b.done ? 1 : 0) + (b.type === 'field' ? ':' + R.season : '');
      if (!e || e.key !== key) {
        const old = e;
        if (e) scene.remove(e.grp);
        const grp = new T.Group();
        const body = meshOf(geoFor(b, R.season));
        grp.add(body);
        let scaf = null, sails = null;
        if (!b.done) {
          scaf = meshOf(cached('scaf' + b.w, () => M.scaffold(b.w * 0.8, b.h * 0.8, b.w > 1 ? 1.1 : 0.75)));
          grp.add(scaf);
        }
        if (b.type === 'windmill') {
          sails = meshOf(cached('sails', () => M.windmillSails()));
          sails.position.set(0, 0.82, 0.3);
          grp.add(sails);
        }
        const x = b.i + b.w / 2, z = b.j + b.h / 2;
        grp.position.set(x, hAt(x, z) + 0.02, z);
        grp.rotation.y = b.type === 'field' ? 0 : faceRot(b);
        scene.add(grp);
        e = { grp, body, scaf, sails, key, pop: 0, type: b.type };
        bm.set(b.id, e);
        if (old && b.done && old.key.split(':')[2] === '1') { e.pop = 0.001; R.burst('sparkle', x, grp.position.y + 0.8, z, 16); }
        if (old && b.done && old.key.split(':')[2] === '0') { e.pop = 0.001; R.burst('dust', x, grp.position.y + 0.2, z, 14); }
      }
      if (!b.done) {
        const f = clamp(b.prog / D.B[b.type].days, 0.05, 1);
        e.body.scale.set(1, f, 1);
      } else e.body.scale.set(1, 1, 1);
      if (e.sails) e.sails.rotation.z += dt * 1.2;
      // ぽん、と出る
      if (e.pop > 0) {
        e.pop += dt * 2.2;
        const p = e.pop;
        const s = p >= 1 ? 1 : 1 + Math.sin(p * Math.PI) * 0.18;
        e.grp.scale.setScalar(s);
        if (p >= 1) e.pop = 0;
      }
      // 竜に焼かれた畑
      if (b.fire > 0 && Math.random() < dt * 6) R.burst('fire', e.grp.position.x + (Math.random() - 0.5) * 0.7, e.grp.position.y + 0.1, e.grp.position.z + (Math.random() - 0.5) * 0.7, 1);
    }
    for (const [id, e] of bm) if (!seen.has(id)) { scene.remove(e.grp); bm.delete(id); R.burst('dust', e.grp.position.x, e.grp.position.y + 0.2, e.grp.position.z, 10); }
  }

  // ---- 動くもの ----
  let wagonGeo = {}, knightGeo = {}, militiaGeo, personIM, dragon, sprites = {};
  const wagons = new Map(), aiw = new Map();
  const people = [];
  let expUnits = [], allyUnits = [];
  function buildUnits() {
    militiaGeo = M.militia();
    personIM = new T.InstancedMesh(M.person(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 90);
    personIM.frustumCulled = false;
    personIM.castShadow = true;
    personIM.count = 0;
    scene.add(personIM);
    for (let k = 0; k < 90; k++) people.push({ x: 0.5, z: 0.5, tx: 0.5, tz: 0.5, sp: 0.5 + Math.random() * 0.4, wait: Math.random() * 3, col: new T.Color().setHSL(Math.random(), 0.5, 0.55) });
    // 竜
    dragon = new T.Group();
    const body = meshOf(M.dragonBody());
    const wl = meshOf(M.dragonWing()), wr = meshOf(M.dragonWing());
    wl.position.set(0.3, 0.4, 0.5); wr.position.set(0.3, 0.4, -0.5); wr.scale.z = -1;
    dragon.add(body, wl, wr);
    dragon.userData = { wl, wr, mode: 'hide', t: 0, x: W.PEAK.x, y: 40, z: W.PEAK.z, vx: 0, vz: 0, ang: 0 };
    dragon.visible = false;
    dragon.scale.setScalar(1.0);
    scene.add(dragon);
  }
  function wagonMesh(color) {
    const geo = wagonGeo[color] || (wagonGeo[color] = M.wagon(color));
    const g = meshOf(geo);
    g.scale.setScalar(1.6);
    scene.add(g);
    return g;
  }
  function goodSprite(g) {
    if (!sprites[g]) {
      const tex = new T.CanvasTexture(IC.canvas(g, 64));
      tex.colorSpace = T.SRGBColorSpace;
      sprites[g] = new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
    }
    const s = new T.Sprite(sprites[g]);
    s.scale.set(0.7, 0.7, 0.7);
    s.renderOrder = 10;
    return s;
  }
  function placeOnRoad(obj, road, s, back, lift) {
    const p = W.roadPoint(road, s);
    obj.position.set(p.x, roadY(p.x, p.z) + (lift || 0), p.z);
    obj.rotation.y = -p.a + (back ? Math.PI : 0);
    return p;
  }
  const CITY_COL = {};
  for (const c of D.CITIES) CITY_COL[c.id] = new T.Color(c.color).getHex();
  function syncUnits(S, dt) {
    // 自分の隊商
    const seen = new Set();
    for (const r of S.routes) {
      seen.add(r.id);
      let w = wagons.get(r.id);
      if (!w) { w = { m: wagonMesh(0xc9363a), spr: null, g: null }; wagons.set(r.id, w); }
      const road = Sim.cityDef(r.city).road;
      const L = W.roadLen(road);
      let cargo = null;
      if (r.st === 'load') { w.m.visible = false; }
      else {
        w.m.visible = true;
        const back = r.st === 'back';
        const s = r.st === 'trade' ? L : r.s;
        placeOnRoad(w.m, road, Math.min(s, L - 0.2), back, Math.abs(Math.sin(clock * 9 + r.id)) * 0.03);
        cargo = r.st === 'out' ? (r.cargo && r.cargo.g) : (r.back && r.back.n > 0 ? r.back.g : null);
      }
      if (cargo !== w.g) {
        if (w.spr) { w.m.remove(w.spr); w.spr = null; }
        if (cargo) { w.spr = goodSprite(cargo); w.spr.position.set(0, 0.75, 0); w.m.add(w.spr); }
        w.g = cargo;
      }
    }
    for (const [id, w] of wagons) if (!seen.has(id)) { scene.remove(w.m); wagons.delete(id); }
    // 旅の商人
    const seenA = new Set();
    for (const a of S.ai) {
      seenA.add(a.id);
      let w = aiw.get(a.id);
      if (!w) { w = { m: wagonMesh(CITY_COL[a.from]) }; w.m.scale.setScalar(1.3); aiw.set(a.id, w); }
      const ra = Sim.cityDef(a.from).road, rb = Sim.cityDef(a.to).road;
      if (a.s < a.LA) placeOnRoad(w.m, ra, a.LA - a.s, true, 0);
      else placeOnRoad(w.m, rb, a.s - a.LA, false, 0);
      w.m.position.y += Math.abs(Math.sin(clock * 8 + a.id)) * 0.02;
    }
    for (const [id, w] of aiw) if (!seenA.has(id)) { scene.remove(w.m); aiw.delete(id); }
    // 出陣
    const e = S.exp;
    const want = e ? Math.min(8, e.knights + e.militia) : 0;
    while (expUnits.length < want) {
      const isK = expUnits.length < (e ? e.knights : 0);
      const g = meshOf(isK ? (knightGeo.c || (knightGeo.c = M.knight(0xc9363a))) : militiaGeo);
      g.scale.setScalar(2.0);
      scene.add(g);
      expUnits.push(g);
    }
    while (expUnits.length > want) scene.remove(expUnits.pop());
    if (e) {
      for (let k = 0; k < expUnits.length; k++) {
        const u = expUnits[k];
        let s = e.s - k * 0.9;
        if (e.st === 'fight') s = e.target - 1.2 - (k % 3) * 0.6 + Math.sin(clock * 6 + k) * 0.4;
        s = Math.max(0.2, s);
        placeOnRoad(u, e.road, s, e.st === 'back', Math.abs(Math.sin(clock * 10 + k)) * 0.05);
        if (k % 2) { u.position.x += Math.cos(u.rotation.y) * 0.3; u.position.z -= Math.sin(u.rotation.y) * 0.3; }
        if (e.st === 'fight' && Math.random() < dt * 4) R.burst('spark', u.position.x, u.position.y + 0.5, u.position.z, 3);
      }
    }
    // 住民
    const n = clamp(Math.round(S.pop / 2.6), 0, 90);
    personIM.count = n;
    const homes = S.b.filter((b) => b.done && b.type !== 'field');
    for (let k = 0; k < n; k++) {
      const p = people[k];
      if (p.wait > 0) p.wait -= dt;
      else {
        const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
        if (d < 0.05) {
          p.wait = 0.5 + Math.random() * 3;
          if (Math.random() < 0.35 || !homes.length) { p.tx = W.PLAZA.x + (Math.random() - 0.5) * 2.4; p.tz = W.PLAZA.z + (Math.random() - 0.5) * 2.4; }
          else { const h = homes[Math.floor(Math.random() * homes.length)]; p.tx = h.i + h.w / 2 + (Math.random() - 0.5) * 0.4; p.tz = h.j + h.h / 2 + h.h / 2 + 0.15; }
        } else { const st = Math.min(d, p.sp * dt); p.x += dx / d * st; p.z += dz / d * st; }
      }
      const bob = Math.abs(Math.sin(clock * 9 + k)) * 0.03;
      tmpM.compose(tmpV.set(p.x, hAt(p.x, p.z) + 0.02 + bob, p.z), tmpQ.identity(), tmpS.set(1.5, 1.5, 1.5));
      personIM.setMatrixAt(k, tmpM);
      personIM.setColorAt(k, p.col);
    }
    personIM.instanceMatrix.needsUpdate = true;
    if (personIM.instanceColor) personIM.instanceColor.needsUpdate = true;
    // 羊と舟
    if (R.sheepMesh.visible) {
      for (let k = 0; k < R.sheep.length; k++) {
        const s = R.sheep[k];
        s.t += dt * 0.3;
        const x = s.x + Math.sin(s.t + k) * 0.6, z = s.z + Math.cos(s.t * 0.7 + k) * 0.5;
        tmpE.set(0, s.t + k, 0); tmpQ.setFromEuler(tmpE);
        tmpM.compose(tmpV.set(x, hAt(x, z), z), tmpQ, tmpS.set(1.6, 1.6, 1.6));
        R.sheepMesh.setMatrixAt(k, tmpM);
      }
      R.sheepMesh.instanceMatrix.needsUpdate = true;
    }
    for (const b of R.boats) {
      if (!b.visible) continue;
      const u = b.userData;
      b.position.set(u.x + Math.sin(clock * 0.2 + u.ph) * 2, W.WATER_Y + Math.sin(clock * 1.3 + u.ph) * 0.05, u.z + Math.cos(clock * 0.15 + u.ph) * 1.5);
      b.rotation.y = clock * 0.2 + u.ph; b.rotation.z = Math.sin(clock * 1.1 + u.ph) * 0.06;
      b.scale.setScalar(1.6);
    }
    syncDragon(S, dt);
    syncAllies(S, dt);
  }
  function syncAllies(S, dt) {
    const d = S.dragon;
    const want = d && d.st === 'battle' ? (d.allies || []) : [];
    if (allyUnits.length !== want.length * 3) {
      for (const u of allyUnits) scene.remove(u.m);
      allyUnits = [];
      for (const id of want) for (let k = 0; k < 3; k++) {
        const col = CITY_COL[id];
        const geo = knightGeo[col] || (knightGeo[col] = M.knight(col));
        const m = meshOf(geo); m.scale.setScalar(2.0); scene.add(m);
        allyUnits.push({ m, road: Sim.cityDef(id).road, k, t0: clock });
      }
    }
    for (const u of allyUnits) {
      const L = W.roadLen(u.road);
      const t = clamp((clock - u.t0) / 6, 0, 1);
      const s = Math.max(10 + u.k * 0.9, L * (1 - t) + u.k * 0.9);
      placeOnRoad(u.m, u.road, s, true, Math.abs(Math.sin(clock * 10 + u.k)) * 0.05);
    }
  }
  // 竜の飛び方
  function syncDragon(S, dt) {
    const d = S.dragon, u = dragon.userData;
    let mode = 'hide';
    if (d && d.st === 'awake') mode = 'circle';
    if (d && d.st === 'battle') mode = 'battle';
    if (d && d.st === 'down') mode = u.mode === 'hide' ? 'hide' : 'flee';
    if (u.swoop && mode === 'circle') mode = 'swoop';
    if (mode !== u.mode) { u.mode = mode; u.t = 0; if (mode === 'circle' && !dragon.visible) { u.x = W.PEAK.x; u.y = 30; u.z = W.PEAK.z; } }
    u.t += dt;
    dragon.visible = mode !== 'hide';
    if (!dragon.visible) return;
    let tx, ty, tz;
    if (mode === 'circle') {
      const a = clock * 0.12;
      tx = -10 + Math.cos(a) * 55; tz = -35 + Math.sin(a) * 40; ty = 22 + Math.sin(clock * 0.5) * 3;
    } else if (mode === 'swoop') {
      tx = u.swoop.x; tz = u.swoop.z; ty = hAt(tx, tz) + 4;
      if (Math.hypot(u.x - tx, u.z - tz) < 3) { if (Math.random() < dt * 30) R.burst('fire', tx + (Math.random() - 0.5) * 3, ty - 3, tz + (Math.random() - 0.5) * 3, 2); }
      if (u.t > 5) u.swoop = null;
    } else if (mode === 'battle') {
      const a = clock * 0.6;
      const cx = W.CASTLE_HILL.x, cz = W.CASTLE_HILL.z;
      tx = cx + Math.cos(a) * 9; tz = cz + Math.sin(a) * 7; ty = 9 + Math.sin(clock * 1.7) * 1.5;
      if (Math.random() < dt * 8) R.burst('spark', u.x + (Math.random() - 0.5) * 3, u.y + (Math.random() - 0.5) * 2, u.z + (Math.random() - 0.5) * 3, 2);
      if (Math.random() < dt * 3) R.burst('fire', u.x + Math.cos(u.ang) * 4, u.y - 1, u.z - Math.sin(u.ang) * 4, 3);
    } else if (mode === 'flee') {
      tx = W.PEAK.x - 20; tz = W.PEAK.z - 60; ty = 50;
      if (u.t > 9) { dragon.visible = false; u.mode = 'hide'; return; }
    }
    // なめらかに追う
    const k = 1 - Math.exp(-dt * (mode === 'battle' ? 1.6 : 0.9));
    const nx = u.x + (tx - u.x) * k, ny = u.y + (ty - u.y) * k, nz = u.z + (tz - u.z) * k;
    const vx = nx - u.x, vz = nz - u.z;
    if (Math.hypot(vx, vz) > 1e-4) u.ang = Math.atan2(-vz, vx);
    u.x = nx; u.y = ny; u.z = nz;
    dragon.position.set(u.x, u.y, u.z);
    dragon.rotation.set(0, u.ang, 0);
    const flap = Math.sin(clock * (mode === 'battle' ? 7 : 4.5));
    u.wl.rotation.x = flap * 0.6; u.wr.rotation.x = -flap * 0.6;
    dragon.scale.setScalar(mode === 'flee' ? Math.max(0.2, 1 - u.t * 0.08) : 1);
  }
  R.dragonSwoop = function (x, z) { dragon.userData.swoop = { x, z }; };

  // ---- 粒（煙・火の粉・きらめき・花火） ----
  const PMAX = 900;
  let pim;
  const P = [];
  function buildParticles() {
    pim = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), matPart, PMAX);
    pim.frustumCulled = false;
    pim.count = 0;
    pim.setColorAt(0, new T.Color(1, 1, 1));
    scene.add(pim);
  }
  const PK = {
    smoke: { col: [0xd0d0d0, 0xb8b8b8], life: [2.2, 3.4], size: [0.06, 0.1], grow: 0.055, vy: [0.25, 0.4], spread: 0.05, g: 0 },
    dust: { col: [0xc8b090, 0xb09878], life: [0.6, 1.1], size: [0.06, 0.12], grow: 0.1, vy: [0.2, 0.6], spread: 0.9, g: -0.6 },
    sparkle: { col: [0xffe08a, 0xfff6c8, 0xffc04a], life: [0.7, 1.4], size: [0.05, 0.09], grow: -0.05, vy: [0.6, 1.6], spread: 1.1, g: -1.2 },
    spark: { col: [0xfff0a0, 0xffffff, 0xffb040], life: [0.25, 0.5], size: [0.05, 0.08], grow: -0.1, vy: [0.5, 1.4], spread: 2.2, g: -3 },
    fire: { col: [0xff7a20, 0xffb040, 0xff4a10], life: [0.5, 1.0], size: [0.1, 0.2], grow: -0.15, vy: [0.6, 1.4], spread: 0.25, g: 0.4 },
    coin: { col: [0xffd54a, 0xffe880], life: [0.8, 1.1], size: [0.06, 0.08], grow: -0.02, vy: [1.4, 2.0], spread: 0.6, g: -4 },
    spray: { col: [0xcdeeff, 0xa8dcff, 0xffffff], life: [0.5, 0.8], size: [0.025, 0.04], grow: -0.02, vy: [1.1, 1.5], spread: 0.35, g: -3.2 },
    firework: { col: [0xff6a6a, 0x6ad0ff, 0xffe06a, 0xa8ff8a, 0xe08aff], life: [1.2, 1.9], size: [0.12, 0.18], grow: -0.05, vy: [-1, 1], spread: 6, g: -1.2 }
  };
  R.burst = function (kind, x, y, z, n, col) {
    const K = PK[kind];
    for (let k = 0; k < n; k++) {
      if (P.length >= PMAX) P.shift();
      const life = K.life[0] + Math.random() * (K.life[1] - K.life[0]);
      const a = Math.random() * Math.PI * 2, sp = Math.random() * K.spread;
      let vx = Math.cos(a) * sp, vz = Math.sin(a) * sp, vy = K.vy[0] + Math.random() * (K.vy[1] - K.vy[0]);
      if (kind === 'firework') { const b = Math.random() * Math.PI, s = 3 + Math.random() * 2.5; vx = Math.cos(a) * Math.sin(b) * s; vz = Math.sin(a) * Math.sin(b) * s; vy = Math.cos(b) * s; }
      P.push({ x, y, z, vx, vy, vz, life, max: life, size: K.size[0] + Math.random() * (K.size[1] - K.size[0]), grow: K.grow, g: K.g,
        col: new T.Color(col != null ? col : K.col[Math.floor(Math.random() * K.col.length)]), kind });
    }
  };
  function updateParticles(dt) {
    let n = 0;
    for (let k = P.length - 1; k >= 0; k--) {
      const p = P[k];
      p.life -= dt;
      if (p.life <= 0) { P.splice(k, 1); continue; }
      p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.kind === 'dust' || p.kind === 'spark') { p.vx *= 0.96; p.vz *= 0.96; }
      if (p.kind === 'firework') { p.vx *= 0.985; p.vz *= 0.985; p.vy *= 0.985; }
      p.size = Math.max(0.005, p.size + p.grow * dt);
    }
    for (let k = 0; k < P.length && n < PMAX; k++) {
      const p = P[k];
      const f = p.life / p.max;
      const s = p.size * (p.kind === 'smoke' ? Math.min(1, f * 2.5) : Math.min(1, f * 3));
      tmpM.compose(tmpV.set(p.x, p.y, p.z), tmpQ.identity(), tmpS.set(s, s, s));
      pim.setMatrixAt(n, tmpM);
      if (p.kind === 'smoke' && R.night > 0.05) pim.setColorAt(n, tmpC.copy(p.col).multiplyScalar(1 - R.night * 0.86));
      else pim.setColorAt(n, p.col);
      n++;
    }
    pim.count = n;
    pim.instanceMatrix.needsUpdate = true;
    if (pim.instanceColor) pim.instanceColor.needsUpdate = true;
  }
  // 煙突の煙
  let smokeT = 0;
  function emitSmoke(S, dt) {
    smokeT -= dt;
    if (smokeT > 0) return;
    smokeT = 0.18;
    if (cam.dist > 70) return;
    // 噴水のしぶき
    for (const b of S.b) if (b.type === 'fountain' && b.done) { const e = bm.get(b.id); if (e) R.burst('spray', e.grp.position.x, e.grp.position.y + 0.75, e.grp.position.z, 3); }
    const cand = S.b.filter((b) => b.done && ((b.type === 'house' && b.lvl >= 2) || b.type === 'bakery' || b.type === 'smithy' || b.type === 'mason'));
    if (!cand.length) return;
    const b = cand[Math.floor(Math.random() * cand.length)];
    const e = bm.get(b.id);
    if (!e) return;
    const off = b.type === 'house' ? (b.lvl === 2 ? [0.15, 0.85, -0.08] : b.lvl === 3 ? [-0.2, 1.0, 0.1] : [-0.3, 1.0, 0.2]) : b.type === 'bakery' ? [0.2, 0.85, -0.12] : [-0.22, 0.85, -0.2];
    tmpV.set(off[0], off[1], off[2]).applyAxisAngle(new T.Vector3(0, 1, 0), e.grp.rotation.y);
    R.burst('smoke', e.grp.position.x + tmpV.x, e.grp.position.y + tmpV.y, e.grp.position.z + tmpV.z, 1, b.type === 'smithy' ? 0x8a8a8a : null);
  }

  // ---- 建てるときの重ね表示 ----
  let ovIM, ghost, ghostType = '', tile, ring, markIM;
  function buildOverlay() {
    const g = new T.PlaneGeometry(0.94, 0.94); g.rotateX(-Math.PI / 2);
    ovIM = new T.InstancedMesh(g, matOverlay, 500);
    ovIM.frustumCulled = false; ovIM.count = 0; ovIM.visible = false;
    ovIM.setColorAt(0, new T.Color(1, 1, 1));
    scene.add(ovIM);
    ghost = new T.Group(); ghost.visible = false; scene.add(ghost);
    const tg = new T.PlaneGeometry(1, 1); tg.rotateX(-Math.PI / 2);
    tile = new T.Mesh(tg, new T.MeshBasicMaterial({ color: 0x66ff88, transparent: true, opacity: 0.5, depthWrite: false }));
    tile.visible = false; scene.add(tile);
    const rg = new T.RingGeometry(0.96, 1.0, 64); rg.rotateX(-Math.PI / 2);
    ring = new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: 0.9, depthWrite: false }));
    ring.visible = false; scene.add(ring);
    const mg = new T.ConeGeometry(0.12, 0.25, 4); mg.rotateX(Math.PI);
    markIM = new T.InstancedMesh(mg, new T.MeshBasicMaterial({ color: 0xffd860 }), 120);
    markIM.frustumCulled = false; markIM.count = 0; scene.add(markIM);
    // 街の境目（ここより外には建てられない）を、地面にうすい点線で描く
    {
      const G = W.GRID, x0 = G.i0, x1 = G.i1 + 1, z0 = G.j0, z1 = G.j1 + 1, pts = [];
      const edge = (ax, az, bx, bz) => {
        const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 3);
        for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; pts.push(new T.Vector3(x, Math.max(hAt(x, z), W.WATER_Y) + 0.07, z)); }
      };
      edge(x0, z0, x1, z0); edge(x1, z0, x1, z1); edge(x1, z1, x0, z1); edge(x0, z1, x0, z0);
      pts.push(pts[0].clone());
      const eg = new T.BufferGeometry().setFromPoints(pts);
      R.townEdge = new T.Line(eg, new T.LineDashedMaterial({ color: 0xfff2c8, dashSize: 0.45, gapSize: 0.3, transparent: true, opacity: 0.6, depthWrite: false }));
      R.townEdge.computeLineDistances();
      scene.add(R.townEdge);
    }
    // 選んだもの
    const sg = new T.RingGeometry(0.85, 1.0, 48); sg.rotateX(-Math.PI / 2);
    R.selRing = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
    R.selRing.visible = false; scene.add(R.selRing);
  }
  // 置ける所を色で示す（type を持っているあいだ）
  R.showPlacement = function (S, type) {
    if (!type) { ovIM.visible = false; ghost.visible = false; tile.visible = false; ring.visible = false; markIM.count = 0; ghostType = ''; return; }
    const B = D.B[type];
    let n = 0;
    // 2マス以上の建物は、まるごと収まる場所に入るマスだけを光らせる
    let fit = null;
    if (B.w * B.h > 1) {
      fit = {};
      for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) {
        if (!Sim.footprintFree(S, i, j, B.w, B.h)) continue;
        for (let a = 0; a < B.w; a++) for (let c = 0; c < B.h; c++) fit[(i + a) + ',' + (j + c)] = 1;
      }
    }
    for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) {
      if (!Sim.footprintFree(S, i, j, 1, 1)) continue;
      if (fit && !fit[i + ',' + j]) continue;
      let c = 0x9ad07a, q = 0.55;
      if (type === 'field') { const pv = Sim.preview(S, 'field', i, j); q = pv.rate >= 0.8 ? 1 : 0.35; c = pv.rate >= 0.8 ? 0x8af06a : 0xa8c890; }
      else if (type === 'woodcut') { const nT = W.treesNear(i, j, 1, 1, 2.5); q = nT >= 5 ? 1 : nT >= 2 ? 0.5 : 0.1; c = nT >= 5 ? 0x8af06a : 0xc8c890; }
      else if (type === 'house') { const pv = Sim.preview(S, 'house', i, j); const good = pv.lines.filter((l) => l.ok).length; q = 0.4 + good * 0.3; c = good ? 0x8af06a : 0xb0c8a0; }
      tmpC.set(c).multiplyScalar(0.6 + q * 0.4);
      tmpM.compose(tmpV.set(i + 0.5, 0.5, j + 0.5), tmpQ.identity(), tmpS.set(1, 1, 1));
      ovIM.setMatrixAt(n, tmpM); ovIM.setColorAt(n, tmpC);
      n++;
      if (n >= 500) break;
    }
    ovIM.count = n; ovIM.visible = true;
    R.placeSpots = n;
    ovIM.instanceMatrix.needsUpdate = true; if (ovIM.instanceColor) ovIM.instanceColor.needsUpdate = true;
    if (ghostType !== type) {
      ghostType = type;
      ghost.clear();
      const fake = { type, lvl: 1, id: 1, w: B.w, h: B.h };
      const geo = geoFor(fake, R.season);
      if (geo.a) ghost.add(new T.Mesh(geo.a, matGhost));
    }
  };
  R.hoverPlacement = function (S, type, i, j, ok) {
    if (!type || i == null) { ghost.visible = false; tile.visible = false; ring.visible = false; markIM.count = 0; return; }
    const B = D.B[type];
    const x = i + B.w / 2, z = j + B.h / 2;
    ghost.visible = true;
    ghost.position.set(x, hAt(x, z) + 0.03, z);
    ghost.rotation.y = type === 'field' ? 0 : faceRot({ i, j, w: B.w, h: B.h });
    tile.visible = true;
    tile.scale.set(B.w, 1, B.h);
    tile.position.set(x, 0.52, z);
    tile.material.color.set(ok ? 0x66ff88 : 0xff5a4a);
    ring.visible = !!B.radius;
    let m = 0;
    if (B.radius) {
      ring.scale.set(B.radius, 1, B.radius);
      ring.position.set(x, 0.55, z);
      const tgt = type === 'windmill' ? 'field' : 'house';
      for (const o of S.b) {
        if (o.type !== tgt) continue;
        const ox = o.i + o.w / 2, oz = o.j + o.h / 2;
        if (Math.hypot(ox - x, oz - z) > B.radius + 0.01) continue;
        tmpM.compose(tmpV.set(ox, 1.6 + Math.sin(clock * 4) * 0.08, oz), tmpQ.identity(), tmpS.set(1, 1, 1));
        markIM.setMatrixAt(m++, tmpM);
        if (m >= 120) break;
      }
    }
    markIM.count = m;
    markIM.instanceMatrix.needsUpdate = true;
  };

  // ---- 視点 ----
  const cam = { tx: 1.5, tz: 3.5, dist: 30, yaw: 0.35, goal: { tx: 1.5, tz: 3.5, dist: 30, yaw: 0.35 } };
  R.cam = cam;
  function pitchFor(d) { return 0.6 + 0.5 * smooth(14, 170, d); }
  function applyCam(dt) {
    const g = cam.goal;
    g.tx = clamp(g.tx, BO.x0 + 10, BO.x1 - 10); g.tz = clamp(g.tz, BO.z0 + 10, BO.z1 - 10);
    g.dist = clamp(g.dist, 7, 190);
    const k = 1 - Math.exp(-dt * 7);
    cam.tx += (g.tx - cam.tx) * k; cam.tz += (g.tz - cam.tz) * k;
    cam.dist += (g.dist - cam.dist) * k; cam.yaw += (g.yaw - cam.yaw) * k;
    const pitch = pitchFor(cam.dist);
    const ty = Math.max(0.4, hAt(cam.tx, cam.tz));
    const hd = cam.dist * Math.cos(pitch);
    camera.position.set(cam.tx + Math.sin(cam.yaw) * hd, ty + cam.dist * Math.sin(pitch), cam.tz + Math.cos(cam.yaw) * hd);
    camera.lookAt(cam.tx, ty, cam.tz);
    // 影の範囲
    const sz = clamp(cam.dist * 0.75, 10, 95);
    const sc = sun.shadow.camera;
    sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.near = 1; sc.far = 260;
    sc.updateProjectionMatrix();
    sun.target.position.set(cam.tx, ty, cam.tz);
    sun.position.set(cam.tx - 60, ty + 110, cam.tz + 45);
    scene.fog.near = cam.dist * 1.6 + 30; scene.fog.far = cam.dist * 4 + 160;
  }
  R.camPan = function (dxPx, dyPx) {
    const s = cam.dist / (canvas.clientHeight || 700) * 1.3;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    cam.goal.tx -= (dxPx * cy + dyPx * sy) * s;
    cam.goal.tz -= (-dxPx * sy + dyPx * cy) * s;
  };
  R.camMove = function (fx, fz, amt) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const s = amt * cam.dist * 0.9;
    cam.goal.tx += (fx * cy - fz * sy) * s;
    cam.goal.tz += (-fx * sy - fz * cy) * s;
  };
  R.camRotate = function (d) { cam.goal.yaw += d; };
  // 向きをそろえる（いちばん近い回りかたで）
  R.camYaw = function (y) { const T2 = Math.PI * 2; cam.goal.yaw = y + T2 * Math.round((cam.goal.yaw - y) / T2); };
  R.camZoom = function (f, mx, my) {
    const before = cam.goal.dist;
    cam.goal.dist = clamp(cam.goal.dist * f, 7, 190);
    if (mx != null) {
      const p = R.pickGround(mx, my);
      if (p) {
        const t = 1 - cam.goal.dist / before;
        cam.goal.tx += (p.x - cam.goal.tx) * t * 0.9;
        cam.goal.tz += (p.z - cam.goal.tz) * t * 0.9;
      }
    }
  };
  R.camFocus = function (x, z, dist, instant) {
    cam.goal.tx = x; cam.goal.tz = z;
    if (dist) cam.goal.dist = dist;
    if (instant) { cam.tx = x; cam.tz = z; if (dist) cam.dist = dist; }
  };

  // ---- 拾う ----
  const ray = new T.Raycaster();
  const ndc = new T.Vector2();
  R.pickGround = function (mx, my) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((mx - rect.left) / rect.width) * 2 - 1, -((my - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let t = 0, prev = null;
    const maxT = 900;
    let step = 0.5;
    while (t < maxT) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      const h = Math.max(hAt(x, z), W.WATER_Y);
      if (y <= h) {
        if (!prev) return { x, z, y };
        // 二分で詰める
        let a = prev, b = t;
        for (let k = 0; k < 12; k++) {
          const m = (a + b) / 2;
          const xm = o.x + d.x * m, ym = o.y + d.y * m, zm = o.z + d.z * m;
          if (ym <= Math.max(hAt(xm, zm), W.WATER_Y)) b = m; else a = m;
        }
        return { x: o.x + d.x * b, z: o.z + d.z * b, y: o.y + d.y * b };
      }
      prev = t;
      t += step;
      step = Math.min(3, step * 1.04);
    }
    return null;
  };
  R.project = function (x, y, z) {
    tmpV.set(x, y, z).project(camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    return { x: (tmpV.x + 1) / 2 * w, y: (1 - tmpV.y) / 2 * h, vis: tmpV.z < 1 && tmpV.z > -1 };
  };
  R.pick = function (S, mx, my) {
    const rect = canvas.getBoundingClientRect();
    const px = mx - rect.left, py = my - rect.top;
    // 画面上の近さで：竜・隊商
    if (dragon.visible) { const p = R.project(dragon.position.x, dragon.position.y, dragon.position.z); if (p.vis && Math.hypot(p.x - px, p.y - py) < 50) return { kind: 'dragon' }; }
    let best = null, bd = 22;
    for (const [id, w] of wagons) {
      if (!w.m.visible) continue;
      const p = R.project(w.m.position.x, w.m.position.y + 0.3, w.m.position.z);
      const d = Math.hypot(p.x - px, p.y - py);
      if (p.vis && d < bd) { bd = d; best = { kind: 'route', id }; }
    }
    if (best) return best;
    const g = R.pickGround(mx, my);
    if (!g) return null;
    const i = Math.floor(g.x), j = Math.floor(g.z);
    if (W.inGrid(i, j)) {
      const b = Sim.at(S, i, j);
      if (b) return { kind: 'building', id: b.id, x: g.x, z: g.z };
    }
    if (Math.hypot(g.x - W.CASTLE_HILL.x, g.z - W.CASTLE_HILL.z) < W.CASTLE_HILL.r + 0.4) return { kind: 'castle' };
    if (S.flags.market && Math.hypot(g.x - ravine.mid.x, g.z - ravine.mid.z) < 5) return { kind: 'bridge' };
    if (S.flags.market && S.threats.troll.on && Math.hypot(g.x - trollGrp.position.x, g.z - trollGrp.position.z) < 4.5) return { kind: 'threat', id: 'troll' };
    if (S.threats.bandit && S.threats.bandit.on && Math.hypot(g.x - banditGrp.position.x, g.z - banditGrp.position.z) < 4) return { kind: 'threat', id: 'bandit' };
    for (const def of D.CITIES) {
      if (!S.cities[def.id].rev) continue;
      const P = W.CITY_POS[def.id];
      if (Math.hypot(g.x - P.x, g.z - P.z) < P.r + 2) return { kind: 'city', id: def.id };
    }
    if (W.inGrid(i, j)) return { kind: 'cell', i, j, x: g.x, z: g.z };
    return { kind: 'ground', x: g.x, z: g.z };
  };

  // 位置の問い合わせ（画面の表示用）
  R.posOf = function (S, what) {
    if (what.kind === 'building') { const e = bm.get(what.id); if (e) return { x: e.grp.position.x, y: e.grp.position.y + 1.1, z: e.grp.position.z }; }
    if (what.kind === 'city') { const P = W.CITY_POS[what.id]; return { x: P.x, y: hAt(P.x, P.z) + (what.id === 'liefel' ? 7 : 5), z: P.z }; }
    if (what.kind === 'route') { const w = wagons.get(what.id); if (w && w.m.visible) return { x: w.m.position.x, y: w.m.position.y + 1.2, z: w.m.position.z }; return { x: W.PLAZA.x, y: 1.2, z: W.PLAZA.z }; }
    if (what.kind === 'castle') return { x: W.CASTLE_HILL.x, y: hAt(W.CASTLE_HILL.x, W.CASTLE_HILL.z) + 3.5, z: W.CASTLE_HILL.z };
    if (what.kind === 'bridge') return { x: ravine.mid.x, y: 2, z: ravine.mid.z };
    if (what.kind === 'threat') { const g = what.id === 'troll' ? trollGrp : banditGrp; return { x: g.position.x, y: g.position.y + 3, z: g.position.z }; }
    if (what.kind === 'dragon') return { x: dragon.position.x, y: dragon.position.y + 2, z: dragon.position.z };
    if (what.kind === 'plaza') return { x: W.PLAZA.x, y: 1.2, z: W.PLAZA.z };
    return null;
  };
  R.select = function (S, what) {
    R.selected = what;
  };
  function syncSel(S) {
    const w = R.selected;
    let p = null, r = 0.8;
    if (w) {
      if (w.kind === 'building') { const b = S.b.find((o) => o.id === w.id); if (b) { p = { x: b.i + b.w / 2, z: b.j + b.h / 2 }; r = b.w * 0.75; } }
      else if (w.kind === 'city') { p = W.CITY_POS[w.id]; r = W.CITY_POS[w.id].r; }
      else if (w.kind === 'castle') { p = W.CASTLE_HILL; r = 3.2; }
      else if (w.kind === 'bridge') { p = ravine.mid; r = 3; }
      else if (w.kind === 'threat') { const g = w.id === 'troll' ? trollGrp : banditGrp; p = { x: g.position.x, z: g.position.z }; r = 2.5; }
    }
    R.selRing.visible = !!p;
    if (p) {
      R.selRing.position.set(p.x, hAt(p.x, p.z) + 0.12, p.z);
      const s = r * (1 + Math.sin(clock * 4) * 0.04);
      R.selRing.scale.set(s, 1, s);
    }
  }

  // ---- 季節・昼夜 ----
  const SEASON_TINT = [new T.Color(1.0, 1.02, 0.98), new T.Color(1.03, 1.0, 0.9), new T.Color(1.12, 0.95, 0.8), new T.Color(1.08, 1.08, 1.14)];
  R.setSeason = function (s, frac) {
    if (s !== R.season) { R.season = s; R.colorTrees(s); }
    const nxt = SEASON_TINT[(s + 1) % 4];
    const f = smooth(0.8, 1, frac);
    matTerrain.color.copy(SEASON_TINT[s]).lerp(nxt, f);
  };
  const SKY_DAY = new T.Color(0xcfe4f0), SKY_NIGHT = new T.Color(0x1c2440), SKY_DUSK = new T.Color(0xe8b898);
  R.setNight = function (n) {
    R.night = n;
    const sky = new T.Color();
    if (n < 0.5) sky.copy(SKY_DAY).lerp(SKY_DUSK, n * 2); else sky.copy(SKY_DUSK).lerp(SKY_NIGHT, (n - 0.5) * 2);
    scene.background.copy(sky); scene.fog.color.copy(sky);
    sun.intensity = 2.4 * (1 - n * 0.82);
    // 夕方は暖かい色、夜は青い月あかり
    sun.color.set(n > 0.65 ? 0xa6b6ff : n > 0.3 ? 0xffc8a0 : 0xfff0d6);
    hemi.intensity = 1.15 * (1 - n * 0.45);
    hemi.color.set(n > 0.6 ? 0x7f92d8 : 0xe6f2ff);
    hemi.groundColor.set(n > 0.6 ? 0x3a3a52 : 0x6e6450);
    matGlow.color.setScalar(0.6 + n * 1.7);
    if (townGlow) townGlow.intensity = smooth(0.4, 0.9, n) * 34;
    matWater.emissiveIntensity = 0.22 * (1 - n * 0.6);
  };

  // ---- 1フレーム ----
  R.frame = function (S, dt) {
    clock += dt;
    R.clock = clock;
    applyCam(dt);
    syncBuildings(S, dt);
    syncCities(S);
    syncFixed(S, dt);
    syncUnits(S, dt);
    syncSel(S);
    emitSmoke(S, dt);
    updateParticles(dt);
    updateClouds(dt);
    // かがり火のゆらぎ
    if (plazaFire) plazaFire.children[1].scale.setScalar(1 + Math.sin(clock * 13) * 0.12);
    if (Math.random() < dt * 3 && plazaFire && !Sim.has(S, 'market')) R.burst('fire', W.PLAZA.x, 0.75, W.PLAZA.z, 1);
    // ぽん、と出る（都市）
    for (const id in cities) {
      const v = cities[id];
      for (const m of v.houses.concat(Object.values(v.lands))) {
        const u = m.userData;
        if (u.pop > 0) { u.pop += dt * 1.5; const s = CITY_SCALE * (u.pop >= 1 ? 1 : Math.min(1, u.pop) * (1 + Math.sin(u.pop * Math.PI) * 0.25)); m.scale.setScalar(s); if (u.pop >= 1) u.pop = 0; }
      }
    }
    if (castleGrp.userData.pop > 0) { const u = castleGrp.userData; u.pop += dt * 1.2; castleGrp.scale.setScalar(u.pop >= 1 ? 1 : 1 + Math.sin(u.pop * Math.PI) * 0.08); if (u.pop >= 1) u.pop = 0; }
    if (R.waterTex) { R.waterTex.offset.x = clock * 0.004; R.waterTex.offset.y = clock * 0.002; }
    renderer.render(scene, camera);
  };

  // ---- 建物の見本の絵（札に使う） ----
  R.thumbs = function (types) {
    const size = 112;
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const rr = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    rr.setPixelRatio(1);
    rr.setSize(size, size, false);
    rr.toneMapping = T.ACESFilmicToneMapping;
    const sc = new T.Scene();
    sc.add(new T.HemisphereLight(0xffffff, 0x806a50, 1.4));
    const dl = new T.DirectionalLight(0xffffff, 2.6); dl.position.set(-3, 6, 4); sc.add(dl);
    const cm = new T.PerspectiveCamera(30, 1, 0.1, 100);
    const out = {};
    for (const t of types) {
      const grp = new T.Group();
      let geo;
      if (t === 'castle') geo = M.castle(3);
      else if (t === 'field') geo = M.field(1, 0);
      else geo = geoFor({ type: t, lvl: 2, id: 2, w: (D.B[t] || {}).w || 1, h: (D.B[t] || {}).h || 1 }, 1);
      if (geo.a) grp.add(new T.Mesh(geo.a, matStd));
      if (geo.g) grp.add(new T.Mesh(geo.g, matGlow));
      if (t === 'windmill') { const s = meshOf(M.windmillSails()); s.position.set(0, 0.82, 0.3); grp.add(s); }
      grp.rotation.y = -0.6;
      sc.add(grp);
      const box = new T.Box3().setFromObject(grp);
      const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3());
      const r = Math.max(s.x, s.y, s.z) * 0.95;
      cm.position.set(c.x + r * 1.2, c.y + r * 1.0, c.z + r * 1.9);
      cm.lookAt(c);
      rr.setClearColor(0x000000, 0);
      rr.render(sc, cm);
      out[t] = cv.toDataURL();
      sc.remove(grp);
    }
    rr.dispose();
    return out;
  };

  R.renderer = () => renderer;
  R.camera = () => camera;
  R.scene = () => scene;
  root.RF3_RENDER = R;
})(window);
