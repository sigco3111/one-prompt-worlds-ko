/*
 * 刃鳴 HANARI — 武器の造形（描画専用）
 * 武器ローカル：原点＝主の手が握る点、+Y＝切っ先の方向、+Z＝刃の向く側、±X＝平地
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh;
  const W = HN.Weapons = {};

  // 刃：断面（峰の角2つ・鎬2つ・刃先）を高さごとに並べて面にする
  // st: [{y, c(中心z), w(幅), ts(峰の厚み), t(鎬の厚み), rf(鎬の位置 0=中心, -0.5=峰)}]
  W.blade = function (st, opt) {
    opt = opt || {};
    const pos = [];
    const ring = (s) => {
      const zs = s.c - s.w * 0.5, ze = s.c + s.w * 0.5, zr = s.c + s.w * (s.rf !== undefined ? s.rf : -0.15);
      if (opt.double) { // 両刃
        return [[0, zs], [s.t, s.c], [0, ze], [-s.t, s.c]].map((a) => new T.Vector3(a[0], s.y, a[1]));
      }
      return [[s.ts, zs], [s.t, zr], [0, ze], [-s.t, zr], [-s.ts, zs]].map((a) => new T.Vector3(a[0], s.y, a[1]));
    };
    const rings = st.map(ring);
    const tri = (a, b, c) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); };
    for (let i = 0; i < rings.length - 1; i++) {
      const A = rings[i], B = rings[i + 1], n = A.length;
      for (let j = 0; j < n; j++) {
        const a = A[j], b = A[(j + 1) % n], c = B[j], d = B[(j + 1) % n];
        tri(a, c, b); tri(b, c, d);
      }
    }
    // 根元のふた
    const A = rings[0];
    for (let j = 1; j < A.length - 1; j++) tri(A[0], A[j], A[j + 1]);
    // 切っ先
    const last = rings[rings.length - 1];
    const tip = opt.tip || new T.Vector3(0, st[st.length - 1].y + 0.03, st[st.length - 1].c);
    for (let j = 0; j < last.length; j++) tri(last[j], tip, last[(j + 1) % last.length]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  };

  function tex(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  // 柄巻き（菱形）
  W.wrapTex = function (ito, same) {
    return tex(64, 128, (g, w, h) => {
      g.fillStyle = same; g.fillRect(0, 0, w, h);
      g.fillStyle = ito;
      for (let i = -1; i < 5; i++) {
        const y = i * 32;
        g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y + 16); g.lineTo(w, y); g.lineTo(w, y + 12); g.lineTo(w / 2, y + 28); g.lineTo(0, y + 12); g.fill();
        g.beginPath(); g.moveTo(0, y + 16); g.lineTo(w / 2, y + 32 - 0); g.lineTo(0, y + 28); g.fill();
        g.beginPath(); g.moveTo(w, y + 16); g.lineTo(w / 2, y + 32); g.lineTo(w, y + 28); g.fill();
      }
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
      for (let i = -1; i < 5; i++) { const y = i * 32; g.beginPath(); g.moveTo(0, y + 12); g.lineTo(w / 2, y + 28); g.lineTo(w, y + 12); g.stroke(); }
    });
  };
  W.leatherWrapTex = function (base) {
    return tex(32, 64, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2;
      for (let i = -2; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 10); g.lineTo(w, i * 10 + 14); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.08)';
      for (let i = -2; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 10 + 3); g.lineTo(w, i * 10 + 17); g.stroke(); }
    });
  };

  W.mats = function () {
    if (W._m) return W._m;
    W._m = {
      steel: new T.MeshStandardMaterial({ color: 0xdfe5ec, metalness: 1.0, roughness: 0.16 }),
      steelDark: new T.MeshStandardMaterial({ color: 0x8d949c, metalness: 1.0, roughness: 0.3 }),
      iron: new T.MeshStandardMaterial({ color: 0x2b2a2e, metalness: 0.8, roughness: 0.45 }),
      gold: new T.MeshStandardMaterial({ color: 0xd8a84a, metalness: 1.0, roughness: 0.26 }),
      bronze: new T.MeshStandardMaterial({ color: 0xb8793a, metalness: 1.0, roughness: 0.34 }),
      wood: new T.MeshStandardMaterial({ color: 0x5a3a24, metalness: 0.0, roughness: 0.7 }),
      lacquer: new T.MeshStandardMaterial({ color: 0x15110f, metalness: 0.2, roughness: 0.18 }),
      red: new T.MeshStandardMaterial({ color: 0xb2242a, metalness: 0.0, roughness: 0.7 }),
    };
    return W._m;
  };

  function mesh(g, m) { const x = new T.Mesh(g, m); x.castShadow = true; x.receiveShadow = false; return x; }

  // ---- 刀 ----
  W.katana = function (o) {
    o = o || {};
    const m = W.mats();
    const grp = new T.Group();
    const L = o.len || 0.72, base = 0.045;
    const st = [];
    const N = 16;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const y = base + L * u * 0.955;
      const w0 = 0.031 - 0.006 * u;
      const c = -0.028 * u * u * (o.sori || 1);
      let w = w0, cc = c;
      if (u > 0.93) { const k = (u - 0.93) / 0.07; w = w0 * (1 - 0.55 * k); cc = c - w0 * 0.25 * k; }
      st.push({ y, c: cc, w, ts: 0.0032, t: 0.0042, rf: -0.18 });
    }
    const tipY = base + L;
    const blade = mesh(W.blade(st, { tip: new T.Vector3(0, tipY, -0.028 * (o.sori || 1) - 0.012) }), o.bladeMat || m.steel);
    grp.add(blade);
    // 刃文（白い波線）: 刃先側に薄い板
    const hamon = [];
    for (let i = 0; i <= N; i++) { const s = st[i]; hamon.push({ y: s.y, c: s.c + s.w * 0.32 + Math.sin(i * 1.7) * 0.0015, w: s.w * 0.22, ts: 0.0041, t: 0.0043, rf: 0 }); }
    // はばき・鍔
    const hab = mesh(M.rbox(0.012, 0.03, 0.036, 0.003), m.gold); hab.position.set(0, 0.04, -0.002); grp.add(hab);
    const tsubaG = new T.CylinderGeometry(1, 1, 0.007, 24); tsubaG.scale(0.038, 1, 0.044);
    const tsuba = mesh(tsubaG, o.guardMat || m.iron); tsuba.position.set(0, 0.022, 0); grp.add(tsuba);
    const rimG = new T.TorusGeometry(1, 0.06, 6, 24); rimG.rotateX(Math.PI / 2); rimG.scale(0.038, 0.06, 0.044);
    const rim = mesh(rimG, m.gold); rim.position.set(0, 0.022, 0); grp.add(rim);
    // 柄
    const wrap = W.wrapTex(o.ito || '#9d1c22', o.same || '#e9e2d0');
    const tsukaMat = new T.MeshStandardMaterial({ map: wrap, roughness: 0.75 });
    wrap.repeat.set(1, 3.2);
    const tg = new T.CylinderGeometry(1, 1, 0.27, 12, 1, true); tg.scale(0.0135, 1, 0.0172);
    const tsuka = mesh(tg, tsukaMat); tsuka.position.set(0, 0.02 - 0.135, 0); grp.add(tsuka);
    const kas = mesh(M.ellip(0.015, 0.012, 0.019, 10, 8), m.iron); kas.position.set(0, -0.252, 0); grp.add(kas);
    const fuchi = mesh(new T.CylinderGeometry(0.0145, 0.0145, 0.014, 12), m.iron); fuchi.scale.set(1, 1, 1.25); fuchi.position.set(0, 0.012, 0); grp.add(fuchi);
    grp.userData.blade = blade;
    return grp;
  };

  // ---- 大剣（両刃・十字の鍔・長い柄）----
  W.greatsword = function (o) {
    o = o || {};
    const m = W.mats();
    const grp = new T.Group();
    const L = (o.len || 1.0);
    const st = [];
    const y0 = 0.1, y1 = 0.27, tip = 1.38 * L;
    st.push({ y: y0, c: 0, w: 0.046, t: 0.011, ts: 0.011 });
    st.push({ y: y1 - 0.01, c: 0, w: 0.046, t: 0.011, ts: 0.011 });
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const y = y1 + (tip - 0.12 - y1) * u;
      st.push({ y, c: 0, w: 0.078 - 0.022 * u, t: 0.0095 - 0.002 * u, ts: 0.0 });
    }
    st.push({ y: tip - 0.05, c: 0, w: 0.038, t: 0.006 });
    const blade = mesh(W.blade(st, { double: true, tip: new T.Vector3(0, tip, 0) }), o.bladeMat || m.steel);
    grp.add(blade);
    // 樋（中央の溝）
    const fuller = mesh(new T.BoxGeometry(0.0205, (tip - 0.45) - y1, 0.012), m.steelDark);
    fuller.position.set(0, (y1 + tip - 0.45) / 2 + 0.03, 0); fuller.scale.set(1, 1, 1);
    grp.add(fuller);
    // 鍔
    const gp = [[0, 0.07, -0.2], [0, 0.085, -0.17], [0, 0.085, 0], [0, 0.085, 0.17], [0, 0.07, 0.2]];
    const guard = mesh(M.tube(gp, (t) => [0.016, 0.014], 8), o.guardMat || m.steelDark);
    grp.add(guard);
    for (const s of [1, -1]) {
      const end = mesh(M.ellip(0.022, 0.022, 0.022, 10, 8), m.gold); end.position.set(0, 0.066, s * 0.205); grp.add(end);
      const hook = mesh(M.tube([[0, 0.27, s * 0.023], [0, 0.285, s * 0.05], [0, 0.31, s * 0.055]], () => [0.006, 0.006], 6), m.steelDark); grp.add(hook);
    }
    const center = mesh(M.rbox(0.05, 0.05, 0.08, 0.01), m.gold); center.position.set(0, 0.08, 0); grp.add(center);
    // 柄
    const wrap = W.leatherWrapTex('#4a3020');
    wrap.repeat.set(1, 6);
    const gr = mesh(new T.CylinderGeometry(0.0175, 0.0185, 0.36, 12, 1, true), new T.MeshStandardMaterial({ map: wrap, roughness: 0.7 }));
    gr.position.set(0, 0.06 - 0.18, 0); grp.add(gr);
    const pom = mesh(M.ellip(0.034, 0.03, 0.034, 12, 10), m.gold); pom.position.set(0, -0.33, 0); grp.add(pom);
    grp.userData.blade = blade;
    return grp;
  };

  // ---- 槍（長い柄・木の葉形の穂・赤い房）----
  W.spear = function (o) {
    o = o || {};
    const m = W.mats();
    const grp = new T.Group();
    const L = o.len || 1.0;
    const top = 1.52 * L;
    const shaftMat = new T.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.55, metalness: 0.05 });
    const shaft = mesh(new T.CylinderGeometry(0.0165, 0.019, top + 0.45, 10), shaftMat);
    shaft.position.y = (top - 0.45) / 2; grp.add(shaft);
    for (const y of [-0.45, 0.62 * L, 1.0 * L, top - 0.04]) {
      const ring = mesh(new T.CylinderGeometry(0.022, 0.022, y < 0 ? 0.06 : 0.025, 12), m.gold);
      ring.position.y = y; grp.add(ring);
    }
    const sock = mesh(new T.CylinderGeometry(0.012, 0.024, 0.11, 10), m.gold); sock.position.y = top + 0.04; grp.add(sock);
    const st = [];
    const b0 = top + 0.09, b1 = top + 0.4;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const w = 0.075 * Math.sin(Math.PI * Math.min(1, u * 1.35 + 0.05)) + 0.01;
      st.push({ y: b0 + (b1 - b0) * u * 0.92, c: 0, w, t: 0.009 * (1 - u * 0.5) });
    }
    const blade = mesh(W.blade(st, { double: true, tip: new T.Vector3(0, b1, 0) }), o.bladeMat || m.steel);
    grp.add(blade);
    // 房
    const tasselMat = new T.MeshStandardMaterial({ color: 0xb8222a, roughness: 0.85 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const t = mesh(M.tube([[0, top - 0.02, 0], [Math.sin(a) * 0.03, top - 0.06, Math.cos(a) * 0.03], [Math.sin(a) * 0.05, top - 0.16, Math.cos(a) * 0.05]], (u) => [0.009 * (1 - u * 0.5), 0.009 * (1 - u * 0.5)], 5), tasselMat);
      grp.add(t);
    }
    grp.userData.blade = blade;
    return grp;
  };

  // ---- 曲刀（双剣の一本）----
  W.saber = function (o) {
    o = o || {};
    const m = W.mats();
    const grp = new T.Group();
    const L = (o.len || 0.56);
    const st = [];
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const y = 0.05 + L * u * 0.94;
      let w = 0.033 + 0.008 * Math.sin(Math.PI * Math.min(1, u * 1.1));
      let c = -0.035 * u * u;
      if (u > 0.85) { const k = (u - 0.85) / 0.15; w *= 1 - 0.6 * k; c -= 0.012 * k; }
      st.push({ y, c, w, ts: 0.0035, t: 0.0045, rf: -0.2 });
    }
    const blade = mesh(W.blade(st, { tip: new T.Vector3(0, 0.05 + L, -0.05) }), o.bladeMat || m.steel);
    grp.add(blade);
    const disc = new T.CylinderGeometry(1, 1, 0.008, 16); disc.scale(0.03, 1, 0.04);
    const g1 = mesh(disc, m.bronze); g1.position.y = 0.035; grp.add(g1);
    const bow = mesh(M.tube([[0, 0.035, 0.035], [0, 0.0, 0.066], [0, -0.07, 0.062], [0, -0.115, 0.02]], () => [0.006, 0.006], 6), m.bronze);
    grp.add(bow);
    const wrap = W.leatherWrapTex('#2a1a14');
    wrap.repeat.set(1, 2);
    const gr = mesh(new T.CylinderGeometry(0.0145, 0.016, 0.15, 10, 1, true), new T.MeshStandardMaterial({ map: wrap, roughness: 0.7 }));
    gr.position.y = -0.04; grp.add(gr);
    const pom = mesh(M.ellip(0.018, 0.016, 0.02, 10, 8), m.bronze); pom.position.y = -0.12; grp.add(pom);
    grp.userData.blade = blade;
    return grp;
  };

  // 巡礼で集める武器の違い（長さ・刃の色）を造形の引数へ
  W.variant = function (w, kind) {
    const o = {};
    if (!w) return o;
    const s = w.lenScale || 1;
    o.len = kind === 'katana' ? 0.72 * s : kind === 'saber' ? 0.56 * s : s;
    if (w.tint) o.bladeMat = new T.MeshStandardMaterial({ color: w.tint, metalness: 1.0, roughness: 0.17 });
    return o;
  };

  W.build = function (kind, o) {
    const f = W[kind];
    if (!f) throw new Error('weapon missing: ' + kind);
    return f(o || {});
  };

  // 手の骨へ取り付ける（武器 +Y → 手 +Z、武器 +Z → 手 -Y）
  W.attach = function (wgrp, handBone, D, side) {
    const s = side === 'L' ? 1 : -1;
    const holder = new T.Group();
    holder.position.set(s * -D.gripX, -D.gripY, D.gripZ);
    holder.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2);
    holder.add(wgrp);
    handBone.add(holder);
    return holder;
  };
})(typeof window !== 'undefined' ? window : globalThis);
