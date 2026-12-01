/*
 * ヒバナの造形：白い道着・緋の袴・黒髪の高い総髪（ポニーテール）・紅の鉢巻・左肩に赤漆の袖
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh, MD = HN.Models;

  const C = {
    skin: 0xf0c6a6, hair: 0x17110f, gi: 0xebe5d8, giShade: 0xd9d1c2, hakama: 0x8f1b22, obi: 0x1d1b26,
    trim: 0xb8232b, leather: 0x3b2a20, band: 0xc9262c, tabi: 0xe9e5dc, straw: 0xb39760, lacquer: 0x9c1a1f, cord: 0xd6a24c,
  };

  MD.build_hibana = function (rig, opt) {
    const D = rig.D;
    const face = MD.paintFace({
      skin: C.skin, iris: 0x4a2a1a, iris2: 0x8a5634, brow: 0x1a1010, lash: 0x120a08, liner: 0xc0282c,
      blush: 0xe88a7a, lip: 0xc85a5a, lipLine: 0x8a3030, eyeTilt: 0.14, eyeW: 16.5, eyeH: 7.2, browW: 3.0, browY: -20, browTilt: -1,
    });
    const mats = MD.materials({ faceTex: face });
    mats.cloth.side = T.DoubleSide;
    const mb = new M.ModelBuilder(rig);
    const R = mb.rest;
    const yC = R.chest.y, yS = R.spine.y;

    // ---- 体幹（道着）----
    const rings = [
      { y: 0.86, rx: 0.13, rz: 0.09, rzb: 0.1 },
      { y: 0.93, rx: 0.152, rz: 0.096, rzb: 0.112 },
      { y: 1.0, rx: 0.148, rz: 0.092, rzb: 0.104 },
      { y: 1.07, rx: 0.13, rz: 0.086, rzb: 0.084 },
      { y: 1.14, rx: 0.134, rz: 0.092, rzb: 0.084 },
      { y: 1.21, rx: 0.147, rz: 0.108, rzb: 0.088 },
      { y: 1.27, rx: 0.156, rz: 0.116, rzb: 0.09 },
      { y: 1.32, rx: 0.165, rz: 0.1, rzb: 0.09 },
      { y: 1.365, rx: 0.168, rz: 0.076, rzb: 0.082 },
      { y: 1.395, rx: 0.12, rz: 0.058, rzb: 0.066 },
      { y: 1.42, rx: 0.058, rz: 0.044, rzb: 0.05 },
    ];
    const giCol = (p) => {
      if (p.y < 0.998) return C.hakama;
      // 襟の V 字は肌
      if (p.z > 0.0 && p.y > 1.285 && Math.abs(p.x + 0.01) < (p.y - 1.285) * 0.62 + 0.003) return C.skin;
      return p.z < -0.02 ? C.giShade : C.gi;
    };
    MD.torso(mb, 'cloth', rings, giCol);
    // 首
    const neck = M.loft([
      { y: 1.37, rx: 0.05, rz: 0.05 }, { y: 1.43, rx: 0.044, rz: 0.046 }, { y: 1.5, rx: 0.043, rz: 0.045 }, { y: 1.53, rx: 0.04, rz: 0.04 },
    ], 12);
    mb.add('skin', neck, C.skin, null, M.chainW(['head', 'neck', 'chest'], [R.head.y + 0.01, R.neck.y], [0.02, 0.025]));

    // 襟（右前：左の衿が上）
    const surf = (x, y) => {
      for (let i = 0; i < rings.length - 1; i++) if (y >= rings[i].y && y <= rings[i + 1].y) {
        const t = (y - rings[i].y) / (rings[i + 1].y - rings[i].y);
        const rx = HN.lerp(rings[i].rx, rings[i + 1].rx, t), rz = HN.lerp(rings[i].rz, rings[i + 1].rz, t);
        return rz * Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx)));
      }
      return 0.05;
    };
    const collar = (sgn) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const y = 1.415 - i * 0.016;
        const x = sgn * ((y - 1.285) * 0.62 + 0.003) - 0.01;
        pts.push(new T.Vector3(x, y, surf(x, y) + 0.006));
      }
      pts.unshift(new T.Vector3(sgn * 0.06, 1.425, -0.035), new T.Vector3(sgn * 0.07, 1.43, 0.01));
      return M.ribbon(pts, [0, 0, 1], () => 0.014, 0.006, { samples: 24 });
    };
    mb.add('silk', collar(1), C.trim, null, M.chainW(['neck', 'chest'], [R.neck.y + 0.01], 0.02));
    mb.add('silk', collar(-1), C.trim, null, M.chainW(['neck', 'chest'], [R.neck.y + 0.01], 0.02));
    // 後ろ襟
    const back = M.tube([[0.07, 1.43, 0.0], [0.03, 1.445, -0.05], [-0.03, 1.445, -0.05], [-0.07, 1.43, 0.0]], () => [0.006, 0.015], 6);
    mb.add('silk', back, C.trim, null, M.chainW(['neck', 'chest'], [R.neck.y], 0.02));

    // ---- 帯 ----
    const obi = M.loft([
      { y: 0.995, rx: 0.157, rz: 0.099, rzb: 0.11 },
      { y: 1.035, rx: 0.151, rz: 0.097, rzb: 0.104 },
      { y: 1.09, rx: 0.142, rz: 0.093, rzb: 0.094 },
    ], 22);
    mb.add('silk', obi, C.obi, null, M.chainW(['spine', 'hips'], [R.spine.y], 0.04));
    const knot = M.rbox(0.09, 0.06, 0.035, 0.012); M.xf(knot, 0, 1.04, -0.115);
    mb.add('silk', knot, C.obi, null, () => [['hips', 1]]);
    // 腰板（袴の背）
    const koshi = M.rbox(0.2, 0.1, 0.014, 0.006); M.deform(koshi, (v) => { v.x *= 1 - (v.y + 0.05) * 1.6; v.z -= v.x * v.x * 1.5; });
    M.xf(koshi, 0, 1.065 - R.hips.y, -0.12, -8, 0, 0);
    mb.add('cloth', koshi, C.hakama, 'hips');

    // ---- 袴（太い脚の筒＋ひだ）----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      const top = R['thigh' + k];
      const pleat = MD.pleats(C.hakama, 9, 0.22, top);
      const rr = [
        { y: 0.13, rx: 0.085, rz: 0.09 },
        { y: 0.06, rx: 0.128, rz: 0.12, rzb: 0.13 },
        { y: -0.1, rx: 0.142, rz: 0.13, rzb: 0.14 },
        { y: -0.34, rx: 0.152, rz: 0.142, rzb: 0.148 },
        { y: -0.58, rx: 0.164, rz: 0.15, rzb: 0.156, cx: 0.012 },
        { y: -0.755, rx: 0.172, rz: 0.156, rzb: 0.16, cx: 0.02 },
        { y: -0.765, rx: 0.165, rz: 0.15, cx: 0.02 },
      ];
      MD.limb(mb, 'cloth', 'leg', k, rr, pleat, { blend: 0.13, topBlend: { bone: 'hips', len: 0.22, w: 0.75 }, seg: 18 });
      // 脛（袴の下から見える脚絆）
      const shin = M.loft([{ y: 0.24, rx: 0.042, rz: 0.045 }, { y: 0.12, rx: 0.036, rz: 0.04 }, { y: 0.08, rx: 0.034, rz: 0.036 }], 10);
      M.xf(shin, 0, -R['shin' + k].y, 0);
      mb.add('cloth', shin, C.tabi, 'shin' + k);
      // 足袋＋草鞋
      const foot = MD.boot({ w: 0.95, h: 0.95, ankleH: D.ankleH });
      mb.add('cloth', foot, C.tabi, 'foot' + k);
      const sole = M.rbox(0.088, 0.016, 0.25, 0.006); M.xf(sole, 0, -D.ankleH + 0.006, 0.065);
      mb.add('cloth', sole, C.straw, 'foot' + k);
      const strap = M.tube([[s * -0.04, -0.06, 0.03], [0, -0.035, 0.075], [s * 0.04, -0.06, 0.03]], () => [0.006, 0.005], 5);
      mb.add('cloth', strap, C.trim, 'foot' + k);
      const strap2 = M.tube([[0, -0.07, 0.16], [0, -0.045, 0.1], [0, -0.038, 0.075]], () => [0.005, 0.004], 5);
      mb.add('cloth', strap2, C.trim, 'foot' + k);
    }

    // ---- 腕 ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'skin', 'arm', k, [
        { y: 0.035, rx: 0.034, rz: 0.034 },
        { y: 0.0, rx: 0.049, rz: 0.047 },
        { y: -0.07, rx: 0.046, rz: 0.045 },
        { y: -0.15, rx: 0.04, rz: 0.042 },
        { y: -0.235, rx: 0.035, rz: 0.037 },
        { y: -0.275, rx: 0.033, rz: 0.034 },
        { y: -0.32, rx: 0.037, rz: 0.035 },
        { y: -0.4, rx: 0.03, rz: 0.028 },
        { y: -0.48, rx: 0.022, rz: 0.025 },
        { y: -0.5, rx: 0.021, rz: 0.024 },
      ], C.skin, { blend: 0.04 });
      // 袖（肘の上まで）
      MD.limb(mb, 'cloth', 'arm', k, [
        { y: 0.05, rx: 0.052, rz: 0.052 },
        { y: 0.015, rx: 0.07, rz: 0.068 },
        { y: -0.07, rx: 0.077, rz: 0.073 },
        { y: -0.15, rx: 0.083, rz: 0.077 },
        { y: -0.205, rx: 0.086, rz: 0.08 },
      ], (p) => (p.y < R['arm' + k].y - 0.19 ? C.trim : C.gi), { blend: 0.03, capBottom: false, topBlend: { bone: 'chest', len: 0.05, w: 0.3 } });
      // 籠手（前腕の革）
      const kote = M.loft([
        { y: -0.31, rx: 0.041, rz: 0.04 }, { y: -0.36, rx: 0.039, rz: 0.037 }, { y: -0.43, rx: 0.031, rz: 0.031 }, { y: -0.47, rx: 0.027, rz: 0.03 },
      ], 12, {});
      M.xf(kote, 0, -(R['fore' + k].y - R['arm' + k].y), 0);
      M.xf(kote, 0, 0, 0);
      mb.add('leather', kote, C.leather, 'fore' + k, null);
      const plate = M.rbox(0.012, 0.13, 0.04, 0.004); M.xf(plate, s * 0.038, -0.13, 0.0);
      mb.add('lacquer', plate, C.lacquer, 'fore' + k);
      // 手
      mb.add('skin', MD.fist(k), C.skin, 'hand' + k);
      const wrap = M.loft([{ y: -0.005, rx: 0.026, rz: 0.03 }, { y: -0.035, rx: 0.028, rz: 0.034 }], 10);
      mb.add('cloth', wrap, C.tabi, 'hand' + k);
    }

    // ---- 左肩の袖（赤漆の小札板）----
    for (let i = 0; i < 3; i++) {
      const g = new T.CylinderGeometry(0.078 + i * 0.006, 0.084 + i * 0.006, 0.05, 14, 1, true, 0.35, 2.4);
      M.xf(g, 0.006, 0.01 - i * 0.045, -0.006);
      mb.add('lacquer', g, i === 0 ? C.lacquer : M.shade(C.lacquer, 0.92 - i * 0.05), 'armL');
      const cord = new T.CylinderGeometry(0.0865 + i * 0.006, 0.0865 + i * 0.006, 0.006, 14, 1, true, 0.35, 2.4);
      M.xf(cord, 0.006, -0.012 - i * 0.045, -0.006);
      mb.add('gold', cord, C.cord, 'armL');
    }
    const cap = M.ellip(0.082, 0.04, 0.078, 14, 8, { thLen: Math.PI / 2 }); M.xf(cap, 0.004, 0.03, -0.006);
    mb.add('lacquer', cap, C.lacquer, 'armL');

    // ---- 頭 ----
    const head = MD.head({ jaw: 0.34, chin: 0.05, nose: 0.12, cheek: 0.025, rx: 0.085 });
    mb.add('face', head, 0xffffff, 'head');
    mb.add('skin', MD.ears(), C.skin, 'head');
    // 髪のかぶり
    const capG = MD.hairCap({ rx: 0.09, ry: 0.117, rz: 0.106, tilt: 28, cover: 0.58, hc: 0.103, cz: 0.004 });
    mb.add('hair', capG, C.hair, 'head');
    // 前髪
    const bangs = [];
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.019;
      const len = 0.06 + (i % 2 === 0 ? 0.018 : 0) + (Math.abs(i) === 3 ? 0.03 : 0);
      bangs.push(MD.strand([
        [x * 0.6, 0.205, 0.05], [x * 0.95, 0.19, 0.092], [x * 1.08 + (i > 0 ? 0.004 : -0.004), 0.2 - len * 0.6, 0.104], [x * 1.12 + (i > 0 ? 0.008 : -0.008), 0.2 - len, 0.1],
      ], 0.017, 0.002, 0.42, { up: new T.Vector3(0, 0, 1) }));
    }
    for (const b of bangs) mb.add('hair', b, C.hair, 'head');
    // 横の毛（顔の脇）
    for (const s of [1, -1]) {
      const side = MD.strand([[s * 0.07, 0.17, 0.05], [s * 0.088, 0.12, 0.06], [s * 0.086, 0.06, 0.05], [s * 0.078, 0.0, 0.035]], 0.016, 0.003, 0.45, { up: new T.Vector3(s, 0, 0) });
      mb.add('hair', side, C.hair, 'head');
      const side2 = MD.strand([[s * 0.084, 0.16, 0.0], [s * 0.096, 0.1, -0.01], [s * 0.09, 0.04, -0.02]], 0.02, 0.004, 0.45, { up: new T.Vector3(s, 0, 0) });
      mb.add('hair', side2, C.hair, 'head');
    }
    // 総髪（後ろで高く結う）
    const tieY = 0.205, tieZ = -0.085;
    const knotG = M.ellip(0.03, 0.026, 0.03, 10, 8); M.xf(knotG, 0, tieY, tieZ);
    mb.add('hair', knotG, C.hair, 'head');
    const cordG = new T.TorusGeometry(0.022, 0.007, 6, 12); M.xf(cordG, 0, tieY + 0.005, tieZ - 0.022, 70, 0, 0);
    mb.add('silk', cordG, C.band, 'head');
    const tail = [];
    tail.push(MD.strand([[0, tieY + 0.01, tieZ - 0.02], [0, tieY + 0.03, tieZ - 0.08], [0, tieY - 0.02, tieZ - 0.15], [0, tieY - 0.16, tieZ - 0.2], [0, tieY - 0.33, tieZ - 0.19]], 0.034, 0.004, 0.55, { up: new T.Vector3(1, 0, 0), taper: 1.3 }));
    tail.push(MD.strand([[0.01, tieY + 0.01, tieZ - 0.02], [0.02, tieY + 0.02, tieZ - 0.09], [0.03, tieY - 0.04, tieZ - 0.15], [0.035, tieY - 0.2, tieZ - 0.16]], 0.022, 0.003, 0.5, { up: new T.Vector3(1, 0, 0) }));
    tail.push(MD.strand([[-0.01, tieY + 0.01, tieZ - 0.02], [-0.025, tieY + 0.015, tieZ - 0.09], [-0.03, tieY - 0.06, tieZ - 0.14], [-0.03, tieY - 0.24, tieZ - 0.15]], 0.022, 0.003, 0.5, { up: new T.Vector3(1, 0, 0) }));
    const H0 = R.head;
    const hp = (x, y, z) => [H0.x + x, H0.y + y, H0.z + z];
    mb.addChain('pony', 'head', [hp(0, tieY + 0.015, tieZ - 0.03), hp(0, tieY - 0.01, tieZ - 0.12), hp(0, tieY - 0.12, tieZ - 0.18), hp(0, tieY - 0.24, tieZ - 0.19)], { stiff: 0.06, damp: 0.9, tip: 0.1, collide: [{ j: 'head', r: 0.13 }, { j: 'neck', r: 0.1, dy: -0.06 }] });
    const pw = mb.chainWeight('pony', 'head', 0.25);
    for (const t of tail) { t.translate(H0.x, H0.y, H0.z); mb.add('hair', t, C.hair, null, pw); }
    // 鉢巻
    const band = M.loft([{ y: 0.0, rx: 0.098, rz: 0.113 }, { y: 0.024, rx: 0.097, rz: 0.111 }], 24, { capBottom: false, capTop: false });
    M.xf(band, 0, 0.145, 0.006, -14, 0, 0);
    mb.add('silk', band, C.band, 'head');
    for (const s of [1, -1]) {
      const tl = M.ribbon([[s * 0.015, 0.165, -0.1], [s * 0.04, 0.12, -0.14], [s * 0.05, 0.05, -0.16], [s * 0.045, -0.02, -0.17]], [1, 0, 0.3 * s], (t) => 0.012 - 0.003 * t, 0.003, { samples: 12 });
      const nm = 'band' + (s > 0 ? 'L' : 'R');
      mb.addChain(nm, 'head', [hp(s * 0.015, 0.165, -0.1), hp(s * 0.04, 0.12, -0.14), hp(s * 0.05, 0.05, -0.16)], { stiff: 0.05, damp: 0.92, tip: 0.07, collide: [{ j: 'head', r: 0.125 }] });
      tl.translate(H0.x, H0.y, H0.z);
      mb.add('silk', tl, C.band, null, mb.chainWeight(nm, 'head', 0.2));
    }

    // ---- 鞘（左腰）----
    const saya = M.tube([[0.1, 1.03, 0.13], [0.14, 0.98, -0.06], [0.175, 0.9, -0.3], [0.2, 0.82, -0.52]], (t) => [0.016, 0.021], 8, { up: new T.Vector3(1, 0, 0) });
    mb.add('lacquer', saya, 0x16120f, null, () => [['hips', 1]]);
    const kojiri = M.ellip(0.019, 0.022, 0.024, 8, 6); M.xf(kojiri, 0.2, 0.82, -0.52);
    mb.add('gold', kojiri, C.cord, null, () => [['hips', 1]]);

    const meshes = mb.build(mats);
    // 刀
    const katana = HN.Weapons.build('katana', HN.Weapons.variant(opt.weapon, 'katana'));
    const holder = HN.Weapons.attach(katana, rig.bones.handR, D, 'R');
    return { meshes, weapons: { R: holder }, mats, faceTex: face };
  };
})(typeof window !== 'undefined' ? window : globalThis);
