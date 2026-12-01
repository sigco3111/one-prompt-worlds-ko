/*
 * 刃鳴 — キャラクター・モーション確認ページ（開発用）
 * キャラ切り替え・カメラ回転・技の個別再生・スロー・判定と軌跡の表示・接地の確認
 */
(function () {
  'use strict';
  const T = THREE, L = HN.PL;
  const cv = document.getElementById('c');
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  scene.background = new T.Color(0x2a2e36);
  const camera = new T.PerspectiveCamera(35, 1, 0.05, 100);

  // 環境光（空のグラデーション）
  (function env() {
    const s = new T.Scene();
    const g = new T.SphereGeometry(10, 32, 16);
    const col = [];
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 10;
      const c = new T.Color(0x3a4250).lerp(new T.Color(0xf0e6d8), HN.clamp(y * 0.8 + 0.4, 0, 1));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(s, 0.04).texture;
    scene.environmentIntensity = 0.55;
  })();
  const hemi = new T.HemisphereLight(0xdfe8ff, 0x3a3028, 0.6); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff0dc, 2.4); sun.position.set(2.5, 5, 3.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 3; sun.shadow.camera.bottom = -3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const rim = new T.DirectionalLight(0xa8c4ff, 1.2); rim.position.set(-3, 3, -4); scene.add(rim);
  const floor = new T.Mesh(new T.CircleGeometry(6, 48), new T.MeshStandardMaterial({ color: 0x5b5650, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new T.GridHelper(8, 16, 0x777777, 0x444444); grid.position.y = 0.002; scene.add(grid);

  // ---- 表示用の補助 ----
  const helpers = new T.Group(); scene.add(helpers);
  const lineMat = new T.LineBasicMaterial({ color: 0xffd060 });
  const hitMat = new T.MeshBasicMaterial({ color: 0xff3030, wireframe: true, transparent: true, opacity: 0.6 });
  const hurtMat = new T.MeshBasicMaterial({ color: 0x40c0ff, wireframe: true, transparent: true, opacity: 0.25 });
  const trailMat = new T.LineBasicMaterial({ color: 0xff8040 });
  const footMat = new T.MeshBasicMaterial({ color: 0x30ff60 });

  const st = {
    charId: 'hibana', move: null, f: 0, playing: false, speed: 1, loop: true,
    pos: new T.Vector3(0, 0, 0), yaw: 0,
  };
  let F = null; // 表示中のキャラ

  function makeFighter(id) {
    const def = HN.CHARS[id];
    const rig = new HN.Rig(JSON.parse(JSON.stringify(def.dims)), def.weapons);
    const model = HN.Models.build(id, rig);
    const stance = HN.compileStance(def.stance);
    const moves = HN.buildMoves ? HN.buildMoves(def, stance) : {};
    return { def, rig, model, stance, moves, P: HN.newPose(), player: new HN.AnimPlayer() };
  }

  function setChar(id) {
    if (F) scene.remove(F.rig.root);
    st.charId = id;
    F = makeFighter(id);
    scene.add(F.rig.root);
    const mv = document.getElementById('moves');
    mv.innerHTML = '';
    const names = ['(構え)'].concat(Object.keys(F.moves));
    for (const n of names) {
      const b = document.createElement('button');
      b.textContent = n; b.onclick = () => setMove(n === '(構え)' ? null : n);
      mv.appendChild(b);
    }
    setMove(null);
  }

  const feetRig = { L: { p: new T.Vector3(), yaw: 0, pitch: 0 }, R: { p: new T.Vector3(), yaw: 0, pitch: 0 } };
  const tmpW = new T.Vector3();
  function applyPose(P) {
    // 足：技の基準の空間（作者空間）→ リグ空間。プレビューでは基準＝原点
    const rx = P[L.root], rz = P[L.root + 1], ry = P[L.ry] * HN.DEG;
    // ルート
    const root = F.rig.root;
    root.position.set(-rx, 0, rz);
    root.rotation.y = -ry;
    for (const k of ['L', 'R']) {
      const b = k === 'L' ? L.fL : L.fR;
      // 基準空間（作者）→ ワールド → リグ
      tmpW.set(-P[b], P[b + 1], P[b + 2]);
      HN.worldToRig(tmpW, root.position, root.rotation.y, feetRig[k].p);
      feetRig[k].yaw = -P[b + 3] * HN.DEG - root.rotation.y;
      feetRig[k].pitch = P[b + 4] * HN.DEG;
    }
    F.rig.lookTarget = dummyHeadRig();
    F.rig.apply(P, feetRig);
    root.updateMatrixWorld(true);
  }
  function dummyHeadRig() {
    const w = new T.Vector3(0, 1.55, 2.4);
    return HN.worldToRig(w, F.rig.root.position, F.rig.root.rotation.y, new T.Vector3());
  }

  function setMove(name) {
    st.move = name; st.f = 0;
    for (const b of document.querySelectorAll('#moves button')) b.classList.toggle('on', b.textContent === (name || '(構え)'));
    const fr = document.getElementById('frame');
    if (name) {
      const m = F.moves[name];
      fr.max = m.anim.len; st.playing = true;
      F.player.start(m.anim, F.stance, F.stance, 1);
      buildTrail();
    } else { fr.max = 60; st.playing = false; clearTrail(); }
    fr.value = 0;
  }

  // 軌跡：技全体の切っ先の位置
  let trailLine = null;
  function clearTrail() { if (trailLine) { helpers.remove(trailLine); trailLine = null; } }
  function buildTrail() {
    clearTrail();
    const m = F.moves[st.move];
    const pts = [], cols = [];
    const a = new T.Vector3(), b = new T.Vector3();
    for (let f = 0; f <= m.anim.len; f += 0.5) {
      F.player.eval(f, F.P); applyPose(F.P);
      for (const k of ['R', 'L']) {
        if (!F.rig.blade(k, a, b)) continue;
        b.applyMatrix4(F.rig.root.matrixWorld);
        pts.push(b.x, b.y, b.z);
        const act = isActive(m, f);
        const c = act ? new T.Color(0xff3030) : new T.Color(0xffa040);
        cols.push(c.r, c.g, c.b);
        break;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    trailLine = new T.Line(g, new T.LineBasicMaterial({ vertexColors: true }));
    helpers.add(trailLine);
  }
  function isActive(m, f) { return (m.hits || []).some((h) => f >= h.from && f <= h.to); }

  // 判定の表示
  const dyn = new T.Group(); scene.add(dyn);
  function capsule(a, b, r, mat) {
    const d = new T.Vector3().subVectors(b, a);
    const len = d.length();
    const g = new T.CapsuleGeometry(r, Math.max(0.001, len), 4, 8);
    const m = new T.Mesh(g, mat);
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return m;
  }
  function drawDebug() {
    while (dyn.children.length) { const c = dyn.children.pop(); c.geometry.dispose(); }
    const J = F.rig.J, W = (v) => v.clone().applyMatrix4(F.rig.root.matrixWorld);
    if (document.getElementById('showHit').checked) {
      // 体のカプセル
      const caps = HN.hurtCaps ? HN.hurtCaps(F.rig) : [];
      for (const c of caps) dyn.add(capsule(W(c.a), W(c.b), c.r, hurtMat));
      const a = new T.Vector3(), b = new T.Vector3();
      for (const k of ['R', 'L']) if (F.rig.blade(k, a, b)) {
        const on = st.move && isActive(F.moves[st.move], st.f);
        dyn.add(capsule(W(a), W(b), F.def.weapons[k].radius, on ? hitMat : new T.MeshBasicMaterial({ color: 0xffff80, wireframe: true })));
      }
    }
    if (document.getElementById('showFeet').checked) {
      for (const k of ['L', 'R']) {
        const p = W(J['ankle' + k]); p.y = 0.004;
        const g = new T.RingGeometry(0.05, 0.07, 16); g.rotateX(-Math.PI / 2);
        const m = new T.Mesh(g, F.rig.groundFeet[k] ? footMat : new T.MeshBasicMaterial({ color: 0x666666 }));
        m.position.copy(p); dyn.add(m);
      }
    }
    if (trailLine) trailLine.visible = document.getElementById('showTrail').checked;
  }

  // 的（相手の大きさの目安：2.4m 先）
  const dummy = new T.Group();
  {
    const m = new T.MeshStandardMaterial({ color: 0x6a7a8a, transparent: true, opacity: 0.55 });
    const body = new T.Mesh(new T.CapsuleGeometry(0.17, 0.9, 4, 10), m); body.position.y = 1.0; dummy.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.11, 12, 10), m); head.position.y = 1.62; dummy.add(head);
    dummy.position.set(0, 0, 2.4);
  }
  scene.add(dummy);

  // ---- カメラ ----
  const cam = { az: 35, el: 12, dist: 3.6, tx: 0, ty: 1.0, tz: 0.4 };
  function placeCam() {
    const a = cam.az * HN.DEG, e = cam.el * HN.DEG;
    camera.position.set(cam.tx + Math.sin(a) * Math.cos(e) * cam.dist, cam.ty + Math.sin(e) * cam.dist, cam.tz + Math.cos(a) * Math.cos(e) * cam.dist);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }
  let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, az: cam.az, el: cam.el }; });
  window.addEventListener('pointerup', () => (drag = null));
  window.addEventListener('pointermove', (e) => { if (!drag) return; cam.az = drag.az - (e.clientX - drag.x) * 0.4; cam.el = HN.clamp(drag.el + (e.clientY - drag.y) * 0.3, -30, 85); });
  cv.addEventListener('wheel', (e) => { cam.dist = HN.clamp(cam.dist * (e.deltaY > 0 ? 1.1 : 0.9), 0.6, 12); });
  window.addEventListener('keydown', (e) => {
    if (e.key === '1') Object.assign(cam, { az: 0, el: 8 });
    if (e.key === '2') Object.assign(cam, { az: 90, el: 8 });
    if (e.key === '3') Object.assign(cam, { az: 0, el: 80 });
    if (e.key === '4') Object.assign(cam, { az: 35, el: 12 });
    if (e.key === ' ') { st.playing = !st.playing; e.preventDefault(); }
  });

  // ---- UI ----
  const sel = document.getElementById('char');
  for (const id of Object.keys(HN.CHARS)) { const o = document.createElement('option'); o.value = id; o.textContent = id; sel.appendChild(o); }
  sel.onchange = () => setChar(sel.value);
  document.getElementById('play').onclick = () => (st.playing = !st.playing);
  document.getElementById('speed').onchange = (e) => (st.speed = +e.target.value);
  document.getElementById('loop').onchange = (e) => (st.loop = e.target.checked);
  document.getElementById('frame').oninput = (e) => { st.f = +e.target.value; st.playing = false; };
  document.getElementById('showDummy').onchange = (e) => (dummy.visible = e.target.checked);
  let skel = null;
  document.getElementById('showBones').onchange = (e) => {
    if (skel) { scene.remove(skel); skel = null; }
    if (e.target.checked) { skel = new T.SkeletonHelper(F.rig.root); scene.add(skel); }
  };

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!PV.held) step(dt);
    render();
    requestAnimationFrame(frame);
  }
  function step(dt) {
    if (st.move && st.playing) {
      st.f += dt * 60 * st.speed;
      const len = F.moves[st.move].anim.len;
      if (st.f > len + 20) st.f = st.loop ? 0 : len;
      document.getElementById('frame').value = st.f;
    }
  }
  function render() {
    if (st.move) F.player.eval(Math.min(st.f, F.moves[st.move].anim.len), F.P);
    else {
      F.P.set(F.stance);
      const t = performance.now() / 1000;
      F.P[L.chest] += Math.sin(t * 2.2) * 1.2;
    }
    applyPose(F.P);
    const sp = F.model.meshes && F.model.meshes.springs;
    if (sp) { F.rig.root.updateMatrixWorld(true); sp.update(1 / 60, { pos: F.rig.root.position, yaw: F.rig.root.rotation.y, y: 0 }); }
    drawDebug();
    placeCam();
    renderer.render(scene, camera);
    const m = st.move ? F.moves[st.move] : null;
    document.getElementById('info').textContent = (m ? `${st.move}  f=${st.f.toFixed(1)}/${m.anim.len}\n` + (m.hits || []).map((h) => `判定 ${h.from}-${h.to} dmg${h.dmg}`).join('\n') : '構え') +
      `\n腰の落ち ${(F.rig.hipDrop || 0).toFixed(3)}`;
  }

  // 検証用の口
  const PV = window.PV = {
    held: false,
    setChar, setMove,
    cam: (o) => Object.assign(cam, o),
    frame: (f) => { st.f = f; st.playing = false; },
    hold: (v) => { PV.held = v !== false; },
    renderNow: () => render(),
    get F() { return F; },
    st,
  };
  setChar(Object.keys(HN.CHARS)[0]);
  requestAnimationFrame(frame);
})();
