/*
 * 刃鳴 HANARI — キャラクターの造形（描画専用）
 * 体は静止姿勢（腕も脚もまっすぐ下）のリグ空間で作り、骨に重みを付けて SkinnedMesh にする。
 * 顔はキャンバスに描いた顔テクスチャを、正面からの投影で頭に貼る。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh;
  const MD = HN.Models = {};

  // ---- 材質 ----
  MD.materials = function (opt) {
    opt = opt || {};
    const std = (o) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true }, o));
    return {
      skin: std({ roughness: 0.58, metalness: 0.0, emissive: 0x1a0c08 }),
      cloth: std({ roughness: 0.86, metalness: 0.0 }),
      silk: std({ roughness: 0.55, metalness: 0.05 }),
      leather: std({ roughness: 0.62, metalness: 0.05 }),
      metal: std({ roughness: 0.3, metalness: 0.85 }),
      gold: std({ roughness: 0.28, metalness: 1.0 }),
      hair: std({ roughness: 0.42, metalness: 0.08 }),
      face: std({ roughness: 0.56, metalness: 0.0, map: opt.faceTex || null, emissive: 0xffffff, emissiveMap: opt.faceTex || null, emissiveIntensity: 0.14 }),
      lacquer: std({ roughness: 0.22, metalness: 0.1 }),
    };
  };

  // ---- 顔を描く ----
  // 座標：テクスチャ 256px。目の中心 (128±46, 125)、口 (128,190)、眉 (102)
  MD.paintFace = function (o) {
    const S = 256;
    const cv = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
    cv.width = cv.height = S;
    const g = cv.getContext('2d');
    const skin = new T.Color(o.skin);
    const css = (c, a) => { const k = new T.Color(c); return `rgba(${Math.round(k.r * 255)},${Math.round(k.g * 255)},${Math.round(k.b * 255)},${a === undefined ? 1 : a})`; };
    g.fillStyle = css(o.skin); g.fillRect(0, 0, S, S);
    // 立体感：頬の外側を少し暗く、あごの下を暗く
    let gr = g.createRadialGradient(128, 135, 40, 128, 135, 150);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,20,10,0.16)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    gr = g.createLinearGradient(0, 200, 0, 256);
    gr.addColorStop(0, 'rgba(60,20,10,0)'); gr.addColorStop(1, 'rgba(60,20,10,0.18)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    // 頬の赤み
    if (o.blush) for (const sx of [-1, 1]) {
      gr = g.createRadialGradient(128 + sx * 52, 160, 2, 128 + sx * 52, 160, 26);
      gr.addColorStop(0, css(o.blush, 0.35)); gr.addColorStop(1, css(o.blush, 0));
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
    }
    // 鼻の影
    g.fillStyle = 'rgba(90,40,25,0.22)';
    g.beginPath(); g.ellipse(128 + 6, 150, 4, 13, 0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(90,40,25,0.35)';
    g.beginPath(); g.ellipse(128, 163, 9, 3.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath(); g.ellipse(128 - 2, 146, 2.5, 10, 0, 0, Math.PI * 2); g.fill();
    // 目
    const eyeY = o.eyeY || 125, eyeX = o.eyeX || 46, ew = o.eyeW || 17, eh = o.eyeH || 7.5, tilt = o.eyeTilt || 0.08;
    for (const sx of [-1, 1]) {
      const cx = 128 + sx * eyeX, cy = eyeY;
      g.save(); g.translate(cx, cy); g.scale(sx, 1); g.rotate(-tilt);
      // 目のくぼみの影
      gr = g.createRadialGradient(0, -2, 2, 0, -2, ew * 1.5);
      gr.addColorStop(0, 'rgba(80,30,20,0.18)'); gr.addColorStop(1, 'rgba(80,30,20,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -2, ew * 1.5, eh * 2.2, 0, 0, Math.PI * 2); g.fill();
      if (o.shadowLid) { g.fillStyle = css(o.shadowLid, 0.45); g.beginPath(); g.ellipse(2, -eh * 0.9, ew * 1.05, eh * 0.9, 0, 0, Math.PI * 2); g.fill(); }
      // 白目
      g.fillStyle = '#f4efe8';
      g.beginPath();
      g.moveTo(-ew, 0);
      g.quadraticCurveTo(-ew * 0.2, -eh * 1.25, ew, -eh * 0.25);
      g.quadraticCurveTo(ew * 0.2, eh * 1.0, -ew, 0);
      g.fill();
      // 黒目
      g.save(); g.clip();
      const ir = eh * 1.05;
      gr = g.createRadialGradient(1, -1, 1, 1, -1, ir);
      gr.addColorStop(0, css(o.iris2 || o.iris)); gr.addColorStop(0.7, css(o.iris)); gr.addColorStop(1, '#120a08');
      g.fillStyle = gr; g.beginPath(); g.arc(1, -1, ir, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0b0606'; g.beginPath(); g.arc(1, -1, ir * 0.42, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(-2, -3.5, 1.8, 0, Math.PI * 2); g.fill();
      g.restore();
      // 上まぶたの線
      g.strokeStyle = css(o.lash || 0x1a0f0c); g.lineWidth = o.lashW || 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-ew - 1, 0.5); g.quadraticCurveTo(-ew * 0.2, -eh * 1.35, ew + 2, -eh * 0.35); g.stroke();
      if (o.liner) { // 目尻の紅
        g.strokeStyle = css(o.liner, 0.85); g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(ew - 4, -eh * 0.5); g.quadraticCurveTo(ew + 4, -eh * 0.6, ew + 8, -eh * 1.2); g.stroke();
      }
      // 下まぶた
      g.strokeStyle = 'rgba(70,30,20,0.45)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-ew * 0.6, eh * 0.45); g.quadraticCurveTo(ew * 0.3, eh * 0.95, ew * 0.9, 0); g.stroke();
      g.restore();
      // 眉
      g.save(); g.translate(cx, cy); g.scale(sx, 1);
      g.strokeStyle = css(o.brow || 0x1a1010); g.lineCap = 'round';
      const bw = o.browW || 3.5, by = o.browY || -21, bt = o.browTilt || 0;
      g.lineWidth = bw;
      g.beginPath(); g.moveTo(-ew - 3, by + 4 - bt); g.quadraticCurveTo(-2, by - 4, ew + 6, by + 1 + bt); g.stroke();
      g.lineWidth = bw * 0.55; g.beginPath(); g.moveTo(ew + 6, by + 1 + bt); g.lineTo(ew + 11, by + 5 + bt); g.stroke();
      g.restore();
    }
    // 口
    const my = o.mouthY || 190, mw = o.mouthW || 14;
    g.strokeStyle = css(o.lipLine || 0x6a2a22, 0.85); g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(128 - mw, my); g.quadraticCurveTo(128, my + (o.mouthCurve || 1.5), 128 + mw, my); g.stroke();
    if (o.lip) {
      g.fillStyle = css(o.lip, 0.55);
      g.beginPath(); g.ellipse(128, my + 4, mw * 0.65, 3.2, 0, 0, Math.PI * 2); g.fill();
    }
    // 傷・模様など
    if (o.extra) o.extra(g, css);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  // ---- 頭（変形した球）----
  // 頭ローカル：原点＝頭の骨（首の上）、中心 (0, hc, 0.012)
  MD.FACE = { rx: 0.083, ry: 0.108, rz: 0.098 };
  MD.head = function (o) {
    o = o || {};
    const rx = o.rx || 0.083, ry = o.ry || 0.108, rz = o.rz || 0.098, hc = o.hc || 0.10;
    const jaw = o.jaw === undefined ? 0.40 : o.jaw;
    const g = new T.SphereGeometry(1, 36, 28);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      let ux = v.x, uy = v.y, uz = v.z;
      // あごを細く
      if (uy < 0.1) {
        const k = HN.smooth(HN.clamp((0.1 - uy) / 1.1, 0, 1));
        ux *= 1 - jaw * k;
        if (uz < 0) uz *= 1 - 0.32 * k; else uz *= 1 - 0.1 * k;
      }
      // あご先
      if (uy < -0.5 && uz > 0) uz += (o.chin || 0.12) * HN.smooth(HN.clamp((-0.5 - uy) / 0.45, 0, 1)) * Math.max(0, 1 - Math.abs(ux) * 2.2);
      // 顔の横を平らに
      if (uz > 0) uz *= 1 - 0.12 * ux * ux;
      // 後頭部を大きく
      if (uy > -0.2 && uz < 0.3) { const k = 1 + 0.07 * (uy + 0.2); ux *= k; uz *= (uz < 0 ? 1 + 0.06 * (uy + 0.2) : 1); }
      // 鼻
      const nb = Math.exp(-Math.pow(ux / 0.095, 2) - Math.pow((uy + 0.2) / 0.2, 2));
      if (uz > 0.5) uz += (o.nose || 0.15) * nb;
      // 眉の張り
      if (uz > 0.5 && Math.abs(ux) < 0.65) uz += (o.brow || 0.03) * Math.exp(-Math.pow((uy - 0.14) / 0.08, 2));
      // 目のくぼみ
      if (uz > 0.4) uz -= 0.035 * Math.exp(-Math.pow((Math.abs(ux) - 0.36) / 0.14, 2) - Math.pow((uy - 0.03) / 0.1, 2));
      // くちびる
      if (uz > 0.5) uz += 0.025 * Math.exp(-Math.pow(ux / 0.2, 2) - Math.pow((uy + 0.47) / 0.07, 2));
      // 頬骨
      if (uz > 0.2) ux += Math.sign(ux) * (o.cheek || 0.03) * Math.exp(-Math.pow((Math.abs(ux) - 0.75) / 0.15, 2) - Math.pow((uy + 0.1) / 0.15, 2));
      const X = ux * rx, Y = hc + uy * ry, Z = 0.012 + uz * rz;
      p.setXYZ(i, X, Y, Z);
      // 顔の投影 UV
      if (v.z > -0.05) uv.setXY(i, 0.5 + X / (2 * MD.FACE.rx), 0.5 + (Y - 0.10) / (2 * MD.FACE.ry));
      else uv.setXY(i, 0.03, 0.97);
    }
    g.computeVertexNormals();
    return g;
  };

  MD.ears = function (o) {
    o = o || {};
    const list = [];
    for (const s of [1, -1]) {
      const e = M.ellip(0.011, 0.027, 0.017, 10, 8);
      M.xf(e, s * (o.x || 0.081), o.y || 0.097, o.z || -0.004, 0, s * 12, 0);
      list.push(e);
    }
    return T.BufferGeometryUtils.mergeGeometries(list);
  };

  // ---- 握りこぶし（手ローカル：手首が原点、指は -Y、親指 +Z、手のひらは体の中心側）----
  MD.fist = function (side, o) {
    o = o || {};
    const s = side === 'L' ? -1 : 1; // 右手は手のひらが +X
    const sc = o.scale || 1;
    const parts = [];
    const palm = M.rbox(0.034, 0.075, 0.074, 0.014);
    M.xf(palm, -s * 0.004, -0.045, 0.0);
    parts.push(palm);
    const fing = M.rbox(0.044, 0.038, 0.078, 0.016);
    M.xf(fing, s * 0.01, -0.088, -0.002);
    parts.push(fing);
    // 指の節
    for (let i = 0; i < 4; i++) {
      const k = M.ellip(0.012, 0.011, 0.0095, 6, 5);
      M.xf(k, -s * 0.012, -0.096, 0.028 - i * 0.019);
      parts.push(k);
    }
    const thumb = M.rbox(0.022, 0.05, 0.022, 0.01);
    M.xf(thumb, s * 0.014, -0.05, 0.036, 0, 0, s * -25);
    parts.push(thumb);
    const g = T.BufferGeometryUtils.mergeGeometries(parts.map((x) => x.index ? x.toNonIndexed() : x));
    g.scale(sc, sc, sc);
    g.computeVertexNormals();
    return g;
  };

  // ---- 足（足ローカル：足首が原点、つま先 +Z）----
  // rings: {z, rx, up, dn, cy}
  MD.loftZ = function (rings, seg, opt) {
    const r2 = rings.map((r) => ({ y: r.z, rx: r.rx, rz: r.up, rzb: r.dn, cz: r.cy || 0, sq: r.sq }));
    const g = M.loft(r2, seg || 14, Object.assign({ flip: true }, opt || {}));
    // (x, y, z) → (x, z, y)
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setXYZ(i, p.getX(i), z, y); }
    g.computeVertexNormals();
    return g;
  };
  MD.boot = function (o) {
    o = o || {};
    const w = o.w || 1, h = o.h || 1, ah = o.ankleH || 0.075;
    const sole = -ah;
    return MD.loftZ([
      { z: -0.06, rx: 0.026 * w, up: 0.03 * h, dn: 0.03, cy: sole + 0.03 },
      { z: -0.045, rx: 0.036 * w, up: 0.06 * h, dn: 0.04, cy: sole + 0.04 },
      { z: 0.0, rx: 0.04 * w, up: 0.085 * h, dn: 0.04, cy: sole + 0.04 },
      { z: 0.06, rx: 0.043 * w, up: 0.05 * h, dn: 0.035, cy: sole + 0.035 },
      { z: 0.12, rx: 0.045 * w, up: 0.03 * h, dn: 0.03, cy: sole + 0.028 },
      { z: 0.17, rx: 0.04 * w, up: 0.022 * h, dn: 0.022, cy: sole + 0.022, sq: 2.3 },
      { z: 0.195, rx: 0.022 * w, up: 0.012, dn: 0.014, cy: sole + 0.016 },
    ], 14, { capBottom: true, capTop: true });
  };
  // 足の甲〜すねを覆う筒（脚の静止軸は Y）
  MD.legRings = function (list) { return list.map((a) => ({ y: a[0], rx: a[1], rz: a[2] !== undefined ? a[2] : a[1], rzb: a[3], cx: a[4] || 0, cz: a[5] || 0 })); };

  // ---- 髪の房 ----
  MD.strand = function (pts, w0, w1, thick, opt) {
    opt = opt || {};
    const taper = opt.taper || 1.6;
    return M.tube(pts, (t) => {
      const w = w0 + (w1 - w0) * Math.pow(t, taper);
      return [w, w * (thick || 0.45)];
    }, opt.seg || 6, { up: opt.up || new T.Vector3(0, 0, 1), samples: opt.samples });
  };

  // 髪のかぶり（球の上部を傾けたもの）
  MD.hairCap = function (o) {
    const g = new T.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, (o.cover || 0.6) * Math.PI);
    const tilt = (o.tilt || 24) * HN.DEG;
    g.rotateX(-tilt);
    const rx = o.rx || 0.091, ry = o.ry || 0.118, rz = o.rz || 0.108;
    M.deform(g, (v) => {
      // 前髪の生え際をすこし下げる、耳の上を張る
      v.x *= rx; v.y = v.y * ry; v.z = v.z * rz;
      if (o.fn) o.fn(v);
      v.y += o.hc || 0.105; v.z += o.cz !== undefined ? o.cz : 0.0;
    });
    return g;
  };

  // ---- 体の部品：体幹、四肢 ----
  // 体幹：rings は静止リグ空間の絶対 y
  MD.torso = function (mb, bucket, rings, color, o) {
    o = o || {};
    const D = mb.rig.D;
    const yChest = mb.rest.chest.y, ySpine = mb.rest.spine.y;
    const g = M.loft(M.smoothRings(rings, o.sub || 2), o.seg || 22, { capBottom: o.capBottom !== false, capTop: o.capTop !== false });
    const w = o.w || M.chainW(['chest', 'spine', 'hips'], [yChest, ySpine], [0.05, 0.045]);
    mb.add(bucket, g, color, null, w);
    return g;
  };

  // 腕・脚の筒：rings は関節（肩/股関節）からの相対 y（下がマイナス）
  MD.limb = function (mb, bucket, kind, side, rings, color, o) {
    o = o || {};
    const k = side;
    const s = k === 'L' ? 1 : -1;
    const top = kind === 'arm' ? mb.rest['arm' + k] : mb.rest['thigh' + k];
    const mid = kind === 'arm' ? mb.rest['fore' + k] : mb.rest['shin' + k];
    const bot = kind === 'arm' ? mb.rest['hand' + k] : mb.rest['foot' + k];
    const rr = rings.map((r) => Object.assign({}, r, { y: top.y + r.y, cx: top.x + s * (r.cx || 0), cz: top.z + (r.cz || 0) }));
    const g = M.loft(M.smoothRings(rr, o.sub || 2), o.seg || 14, { capBottom: o.capBottom !== false, capTop: o.capTop !== false });
    const bUp = kind === 'arm' ? 'arm' + k : 'thigh' + k, bLo = kind === 'arm' ? 'fore' + k : 'shin' + k;
    const blend = o.blend || (kind === 'arm' ? 0.035 : 0.045);
    const topBlend = o.topBlend; // 体幹との境目
    const w = (p) => {
      const y = p.y;
      let a;
      if (y > mid.y + blend) a = [[bUp, 1]];
      else if (y >= mid.y - blend) { const t = HN.smooth((mid.y + blend - y) / (2 * blend)); a = [[bUp, 1 - t], [bLo, t]]; }
      else a = [[bLo, 1]];
      if (topBlend && y > top.y - topBlend.len) {
        const t = HN.smooth(HN.clamp((y - (top.y - topBlend.len)) / topBlend.len, 0, 1)) * topBlend.w;
        a = a.map((e) => [e[0], e[1] * (1 - t)]).concat([[topBlend.bone, t]]);
      }
      if (o.lowBone && y < bot.y + o.lowBone.len) {
        const t = HN.smooth(HN.clamp((bot.y + o.lowBone.len - y) / o.lowBone.len, 0, 1)) * o.lowBone.w;
        a = a.map((e) => [e[0], e[1] * (1 - t)]).concat([[o.lowBone.bone, t]]);
      }
      return a;
    };
    mb.add(bucket, g, color, null, w);
    return g;
  };

  // 部品を骨のローカルで置く（mb.add の薄い包み）
  MD.part = function (mb, bucket, geom, color, bone) { return mb.add(bucket, geom, color, bone); };

  // 縦縞（ひだ）の色
  MD.pleats = function (base, n, amp, rest) {
    const c0 = new T.Color(base);
    return (p) => {
      const th = Math.atan2(p.z - (rest ? rest.z : 0), p.x - (rest ? rest.x : 0));
      const k = 1 - amp * (0.5 + 0.5 * Math.cos(th * n));
      return c0.clone().multiplyScalar(k);
    };
  };

  // ---- キャラクターごとの造形 ----
  MD.build = function (charId, rig, opt) {
    const fn = MD['build_' + charId];
    if (!fn) throw new Error('model missing: ' + charId);
    return fn(rig, opt || {});
  };
})(typeof window !== 'undefined' ? window : globalThis);
