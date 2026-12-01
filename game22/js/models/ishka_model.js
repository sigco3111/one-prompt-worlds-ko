/*
 * イシュカの造形：青緑の頭布と長い尾、金の飾り、砂色の胴着とゆったりした袴、後ろに垂れる裾
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh, MD = HN.Models;

  const C = {
    skin: 0x9a6646, hair: 0x15100e, teal: 0x1b6e6c, tealD: 0x124c4c, gold: 0xd2a44c, cream: 0xe4d2a8, sand: 0xc8ad82, sandD: 0xa8905e,
    leather: 0x5a3a24, red: 0xa82a26, wrap: 0xd8c8a4,
  };

  MD.build_ishka = function (rig, opt) {
    const D = rig.D;
    const face = MD.paintFace({
      skin: C.skin, iris: 0x3a2412, iris2: 0x8a5a2a, brow: 0x140c0a, lash: 0x080404, lashW: 4.2, liner: 0x0a0605,
      shadowLid: 0x7a4a6a, blush: 0xb85a4a, lip: 0x8a3a36, lipLine: 0x5a2420, eyeTilt: 0.18, eyeW: 17, eyeH: 7.4, browW: 3.4, browY: -21, browTilt: -2,
      extra: (g) => {
        // 目尻を長く引いたアイライン
        for (const sx of [-1, 1]) {
          g.save(); g.translate(128 + sx * 46, 125); g.scale(sx, 1);
          g.strokeStyle = 'rgba(10,6,5,0.95)'; g.lineWidth = 2.6;
          g.beginPath(); g.moveTo(13, -3); g.quadraticCurveTo(20, -5, 27, -11); g.stroke();
          g.restore();
        }
        // 額の金の点
        g.fillStyle = '#e0b050'; g.beginPath(); g.arc(128, 86, 3.2, 0, Math.PI * 2); g.fill();
      },
    });
    const mats = MD.materials({ faceTex: face });
    mats.cloth.side = T.DoubleSide;
    const mb = new M.ModelBuilder(rig);
    const R = mb.rest;

    // ---- 体幹：胴着（砂色）、帯、袴 ----
    const torsoCol = (p) => {
      if (p.y > 1.385 && !(p.z < -0.02 && p.y < 1.42)) return C.skin; // 肩・鎖骨
      if (p.y > 1.13 && p.y < 1.175) return C.skin; // おなか
      if (p.y < 1.07) return C.sand;
      if (p.y < 1.13) return C.teal;
      return (Math.abs(p.x) < 0.012 && p.z > 0) ? C.gold : C.cream;
    };
    MD.torso(mb, 'cloth', [
      { y: 0.9, rx: 0.13, rz: 0.09, rzb: 0.1 }, { y: 0.97, rx: 0.15, rz: 0.095, rzb: 0.112 }, { y: 1.04, rx: 0.145, rz: 0.09, rzb: 0.1 },
      { y: 1.11, rx: 0.125, rz: 0.08, rzb: 0.078 }, { y: 1.17, rx: 0.122, rz: 0.082, rzb: 0.078 }, { y: 1.24, rx: 0.138, rz: 0.1, rzb: 0.084 },
      { y: 1.3, rx: 0.15, rz: 0.114, rzb: 0.088 }, { y: 1.35, rx: 0.158, rz: 0.1, rzb: 0.088 }, { y: 1.395, rx: 0.165, rz: 0.075, rzb: 0.08 },
      { y: 1.425, rx: 0.115, rz: 0.058, rzb: 0.064 }, { y: 1.45, rx: 0.056, rz: 0.044, rzb: 0.05 },
    ], torsoCol);
    // 胸当ての縁（金）
    const trim = M.loft([{ y: 1.37, rx: 0.162, rz: 0.104, rzb: 0.09 }, { y: 1.385, rx: 0.164, rz: 0.1, rzb: 0.088 }], 22, { capBottom: false, capTop: false });
    mb.add('gold', trim, C.gold, null, () => [['chest', 1]]);
    const neck = M.loft([{ y: 1.4, rx: 0.046, rz: 0.048 }, { y: 1.47, rx: 0.042, rz: 0.044 }, { y: 1.55, rx: 0.04, rz: 0.042 }], 12);
    mb.add('skin', neck, C.skin, null, M.chainW(['head', 'neck', 'chest'], [R.head.y + 0.01, R.neck.y], [0.02, 0.025]));
    // 首飾り
    const neckl = new T.TorusGeometry(0.075, 0.006, 6, 24); M.xf(neckl, 0, 1.415, 0.01, 75, 0, 0);
    mb.add('gold', neckl, C.gold, null, () => [['chest', 1]]);
    // 帯（青緑）と結び
    const sash = M.loft([{ y: 1.06, rx: 0.152, rz: 0.097, rzb: 0.106 }, { y: 1.13, rx: 0.135, rz: 0.088, rzb: 0.088 }], 22, { capBottom: false, capTop: false });
    mb.add('cloth', sash, C.teal, null, M.chainW(['spine', 'hips'], [R.spine.y], 0.04));
    const beltG = M.loft([{ y: 1.05, rx: 0.156, rz: 0.1, rzb: 0.11 }, { y: 1.07, rx: 0.155, rz: 0.1, rzb: 0.108 }], 22, { capBottom: false, capTop: false });
    mb.add('leather', beltG, C.leather, null, () => [['hips', 1]]);
    // 裾（後ろ二枚・前一枚）
    const flapW = (p) => { const t = HN.clamp((1.05 - p.y) / 0.5, 0, 1); const side = p.x > 0 ? 'thighL' : 'thighR'; return [['hips', 1 - t * 0.7], [side, t * 0.7]]; };
    for (const sx of [1, -1]) {
      const f = M.loft([{ y: 1.06, rx: 0.07, rz: 0.01, cx: sx * 0.08, cz: -0.112 }, { y: 0.8, rx: 0.08, rz: 0.01, cx: sx * 0.1, cz: -0.15 }, { y: 0.5, rx: 0.085, rz: 0.01, cx: sx * 0.11, cz: -0.17 }, { y: 0.47, rx: 0.085, rz: 0.01, cx: sx * 0.11, cz: -0.17 }], 16);
      mb.add('cloth', f, (p) => (p.y < 0.5 ? C.gold : C.teal), null, flapW);
    }
    const front = M.loft([{ y: 1.06, rx: 0.075, rz: 0.01, cz: 0.105 }, { y: 0.85, rx: 0.08, rz: 0.01, cz: 0.13 }, { y: 0.7, rx: 0.08, rz: 0.01, cz: 0.14 }, { y: 0.68, rx: 0.08, rz: 0.01, cz: 0.14 }], 16);
    mb.add('cloth', front, (p) => (p.y < 0.705 ? C.gold : C.tealD), null, (p) => { const t = HN.clamp((1.05 - p.y) / 0.4, 0, 1); return [['hips', 1 - t * 0.6], ['thighL', t * 0.3], ['thighR', t * 0.3]]; });

    // ---- 脚：ゆったりした袴、足首で絞る ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'cloth', 'leg', k, [
        { y: 0.1, rx: 0.08, rz: 0.08 }, { y: 0.03, rx: 0.11, rz: 0.11 }, { y: -0.15, rx: 0.118, rz: 0.118 }, { y: -0.36, rx: 0.11, rz: 0.11 },
        { y: -0.46, rx: 0.098, rz: 0.1 }, { y: -0.62, rx: 0.088, rz: 0.09 }, { y: -0.74, rx: 0.06, rz: 0.06 }, { y: -0.8, rx: 0.045, rz: 0.048 }, { y: -0.84, rx: 0.042, rz: 0.044 },
      ], MD.pleats(C.sand, 7, 0.12, R['thigh' + k]), { blend: 0.08, topBlend: { bone: 'hips', len: 0.16, w: 0.6 } });
      // 足首の巻き布
      const wr = M.loft([{ y: 0.18, rx: 0.046, rz: 0.048 }, { y: 0.1, rx: 0.042, rz: 0.044 }], 10, {});
      M.xf(wr, 0, -R['shin' + k].y, 0);
      mb.add('cloth', wr, C.wrap, 'shin' + k);
      // 巻きサンダル
      mb.add('leather', MD.boot({ w: 0.92, h: 0.85, ankleH: D.ankleH }), (p) => (Math.sin(p.z * 120) > 0.5 ? C.leather : C.wrap), 'foot' + k);
      // 金の足輪
      const an = new T.TorusGeometry(0.046, 0.005, 6, 18); M.xf(an, 0, 0.01, 0, 90, 0, 0);
      mb.add('gold', an, C.gold, 'foot' + k);
    }

    // ---- 腕 ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'skin', 'arm', k, [
        { y: 0.035, rx: 0.034, rz: 0.034 }, { y: 0.0, rx: 0.048, rz: 0.046 }, { y: -0.07, rx: 0.045, rz: 0.044 }, { y: -0.15, rx: 0.039, rz: 0.041 },
        { y: -0.245, rx: 0.034, rz: 0.036 }, { y: -0.29, rx: 0.032, rz: 0.033 }, { y: -0.335, rx: 0.036, rz: 0.034 }, { y: -0.42, rx: 0.029, rz: 0.027 },
        { y: -0.5, rx: 0.021, rz: 0.024 }, { y: -0.52, rx: 0.02, rz: 0.023 },
      ], C.skin, { blend: 0.04 });
      // 腕輪（上腕）
      for (let i = 0; i < 2; i++) {
        const r = new T.TorusGeometry(0.046 - i * 0.003, 0.0055, 6, 18); M.xf(r, 0, -0.08 - i * 0.022, 0, 90, 0, 0);
        mb.add('gold', r, C.gold, 'arm' + k);
      }
      // 前腕の革巻き
      const wr = M.loft([{ y: -0.05, rx: 0.038, rz: 0.036 }, { y: -0.12, rx: 0.034, rz: 0.032 }, { y: -0.2, rx: 0.028, rz: 0.029 }, { y: -0.245, rx: 0.025, rz: 0.028 }], 12);
      mb.add('leather', wr, (p) => (Math.sin(p.y * 160) > 0.3 ? C.leather : M.shade(C.leather, 0.75)), 'fore' + k);
      mb.add('skin', MD.fist(k, { scale: 0.96 }), C.skin, 'hand' + k);
    }
    // 肩の布（左だけ、斜めにかける）
    const scarf = M.ribbon([[0.17, 1.42, -0.06], [0.12, 1.45, 0.06], [0.0, 1.36, 0.12], [-0.12, 1.22, 0.11], [-0.16, 1.1, 0.05]], [0, 0, 1], (t) => 0.05 + t * 0.02, 0.008, { samples: 30 });
    mb.add('cloth', scarf, C.teal, null, (p) => [['chest', p.y > 1.2 ? 1 : 0.6], ['spine', p.y > 1.2 ? 0 : 0.4]]);

    // ---- 頭 ----
    const head = MD.head({ jaw: 0.36, chin: 0.06, nose: 0.14, cheek: 0.035, rx: 0.084 });
    mb.add('face', head, 0xffffff, 'head');
    mb.add('skin', MD.ears(), C.skin, 'head');
    // 耳飾り
    for (const s of [1, -1]) {
      const ring = new T.TorusGeometry(0.016, 0.003, 6, 14); M.xf(ring, s * 0.086, 0.06, 0.0, 0, 90, 0);
      mb.add('gold', ring, C.gold, 'head');
    }
    // 黒髪（横と後ろの三つ編み）
    for (const s of [1, -1]) {
      const lock = MD.strand([[s * 0.072, 0.15, 0.06], [s * 0.086, 0.1, 0.055], [s * 0.084, 0.04, 0.04], [s * 0.076, -0.03, 0.03]], 0.014, 0.004, 0.5, { up: new T.Vector3(s, 0, 0) });
      mb.add('hair', lock, C.hair, 'head');
    }
    const braid = [];
    for (let i = 0; i < 9; i++) {
      const y = 0.06 - i * 0.045, z = -0.1 - i * 0.012;
      const b = M.ellip(0.024 - i * 0.0012, 0.03, 0.022 - i * 0.001, 8, 6); M.xf(b, 0, y, z, 0, 0, i % 2 ? 18 : -18);
      braid.push(b);
    }
    const H0 = R.head;
    const hp = (x, y, z) => [H0.x + x, H0.y + y, H0.z + z];
    mb.addChain('braid', 'head', [hp(0, 0.07, -0.1), hp(0, -0.06, -0.13), hp(0, -0.2, -0.15), hp(0, -0.3, -0.17)], { stiff: 0.05, damp: 0.9, tip: 0.08, collide: [{ j: 'neck', r: 0.1, dy: -0.05 }, { j: 'chestTop', r: 0.15, dy: -0.12 }] });
    const bw = mb.chainWeight('braid', 'head', 0.2);
    for (const b of braid) { b.translate(H0.x, H0.y, H0.z); mb.add('hair', b, C.hair, null, bw); }
    // 頭布
    const turban = MD.hairCap({ rx: 0.101, ry: 0.13, rz: 0.116, tilt: 22, cover: 0.55, hc: 0.118, cz: -0.004, fn: (v) => { v.y += Math.max(0, v.y) * 0.25; v.z -= Math.max(0, v.y) * 0.1; } });
    mb.add('cloth', turban, (p) => (Math.sin((p.y * 0.9 + p.x * 0.5) * 120) > 0.55 ? C.tealD : C.teal), 'head');
    const band = M.loft([{ y: 0.0, rx: 0.102, rz: 0.118 }, { y: 0.016, rx: 0.101, rz: 0.117 }], 24, { capBottom: false, capTop: false });
    M.xf(band, 0, 0.152, 0.0, -16, 0, 0);
    mb.add('gold', band, C.gold, 'head');
    const jewel = M.ellip(0.014, 0.018, 0.008, 8, 6); M.xf(jewel, 0, 0.17, 0.118);
    mb.add('lacquer', jewel, C.red, 'head');
    // 頭布の長い尾
    const tail = M.ribbon([[0, 0.2, -0.1], [0.02, 0.12, -0.16], [0.04, 0.0, -0.19], [0.05, -0.18, -0.2], [0.05, -0.38, -0.18]], [1, 0, 0], (t) => 0.05 - t * 0.012, 0.007, { samples: 26 });
    mb.addChain('ttail', 'head', [hp(0, 0.2, -0.1), hp(0.02, 0.12, -0.16), hp(0.04, 0.0, -0.19), hp(0.05, -0.18, -0.2)], { stiff: 0.04, damp: 0.93, tip: 0.2, collide: [{ j: 'head', r: 0.14 }, { j: 'chestTop', r: 0.17, dy: -0.12 }] });
    tail.translate(H0.x, H0.y, H0.z);
    const tcol = (p) => (p.y < H0.y - 0.34 ? C.gold : C.teal);
    mb.add('cloth', tail, tcol, null, mb.chainWeight('ttail', 'head', 0.15));

    const meshes = mb.build(mats);
    const spear = HN.Weapons.build('spear', HN.Weapons.variant(opt.weapon, 'spear'));
    const holder = HN.Weapons.attach(spear, rig.bones.handR, D, 'R');
    return { meshes, weapons: { R: holder }, mats, faceTex: face };
  };
})(typeof window !== 'undefined' ? window : globalThis);
