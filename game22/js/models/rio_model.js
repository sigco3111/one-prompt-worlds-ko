/*
 * リオの造形：赤橙のバンダナ、くせ毛、白いシャツに紺のベスト、橙の腰帯、長靴、二振りの曲刀
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh, MD = HN.Models;

  const C = {
    skin: 0xdba57e, hair: 0x4a2c1a, hairL: 0x6a4024, band: 0xc8442a, shirt: 0xe8e0cc, vest: 0x22304e, vestD: 0x18223a, sash: 0xd6742a,
    pants: 0x3e2c22, boot: 0x2a1c16, bootL: 0x4a3426, brass: 0xc0904a, leather: 0x5a3a26,
  };

  MD.build_rio = function (rig, opt) {
    const D = rig.D;
    const face = MD.paintFace({
      skin: C.skin, iris: 0x2a4a30, iris2: 0x6a9a5a, brow: 0x3a2214, lash: 0x1a0e08, eyeW: 16, eyeH: 6.8, eyeTilt: 0.05, browW: 4.2, browY: -20, browTilt: 2,
      lipLine: 0x7a3a2a, mouthW: 13, mouthCurve: -2.2,
      extra: (g) => {
        g.strokeStyle = 'rgba(140,70,50,0.6)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(84, 150); g.lineTo(96, 162); g.stroke();
        g.beginPath(); g.moveTo(88, 148); g.lineTo(86, 160); g.stroke();
        g.fillStyle = 'rgba(90,50,30,0.25)';
        for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(100 + (i * 37) % 56, 148 + (i * 23) % 14, 1.1, 0, Math.PI * 2); g.fill(); }
      },
    });
    const mats = MD.materials({ faceTex: face });
    mats.cloth.side = T.DoubleSide;
    const mb = new M.ModelBuilder(rig);
    const R = mb.rest;

    // ---- 体幹：シャツ＋開いたベスト ----
    const col = (p) => {
      if (p.y < 1.03) return C.pants;
      const front = p.z > 0;
      if (front && p.y > 1.3 && Math.abs(p.x) < (p.y - 1.3) * 0.7 + 0.01) return C.skin;
      if (front && Math.abs(p.x) < 0.075) return C.shirt;
      return p.z < -0.03 ? C.vestD : C.vest;
    };
    MD.torso(mb, 'cloth', [
      { y: 0.88, rx: 0.13, rz: 0.09, rzb: 0.1 }, { y: 0.95, rx: 0.152, rz: 0.1, rzb: 0.11 }, { y: 1.03, rx: 0.148, rz: 0.095, rzb: 0.1 },
      { y: 1.11, rx: 0.142, rz: 0.092, rzb: 0.09 }, { y: 1.2, rx: 0.155, rz: 0.104, rzb: 0.095 }, { y: 1.28, rx: 0.172, rz: 0.118, rzb: 0.1 },
      { y: 1.35, rx: 0.182, rz: 0.115, rzb: 0.1 }, { y: 1.4, rx: 0.178, rz: 0.09, rzb: 0.09 }, { y: 1.43, rx: 0.125, rz: 0.065, rzb: 0.07 }, { y: 1.455, rx: 0.06, rz: 0.048, rzb: 0.052 },
    ], col, { seg: 24 });
    // ベストの襟
    for (const sx of [1, -1]) {
      const lap = M.ribbon([[sx * 0.07, 1.42, 0.02], [sx * 0.078, 1.38, 0.085], [sx * 0.078, 1.25, 0.11], [sx * 0.076, 1.12, 0.098]], [sx, 0, 0.3], () => 0.022, 0.006, { samples: 16 });
      mb.add('cloth', lap, C.vestD, null, (p) => [[p.y > 1.21 ? 'chest' : 'spine', 1]]);
    }
    const neck = M.loft([{ y: 1.4, rx: 0.05, rz: 0.052 }, { y: 1.48, rx: 0.046, rz: 0.048 }, { y: 1.56, rx: 0.044, rz: 0.046 }], 12);
    mb.add('skin', neck, C.skin, null, M.chainW(['head', 'neck', 'chest'], [R.head.y + 0.01, R.neck.y], [0.02, 0.025]));
    // 腰帯と垂れ
    const sash = M.loft([{ y: 1.0, rx: 0.158, rz: 0.104, rzb: 0.112 }, { y: 1.07, rx: 0.15, rz: 0.098, rzb: 0.1 }], 22, { capBottom: false, capTop: false });
    mb.add('cloth', sash, C.sash, null, M.chainW(['spine', 'hips'], [R.spine.y], 0.04));
    const tails = [M.ribbon([[0.13, 1.03, 0.04], [0.16, 0.92, 0.06], [0.17, 0.8, 0.05], [0.165, 0.68, 0.04]], [0, 0, 1], (t) => 0.035 - t * 0.008, 0.005, { samples: 16 }),
      M.ribbon([[0.14, 1.03, 0.0], [0.17, 0.94, -0.01], [0.18, 0.84, -0.02]], [0, 0, 1], (t) => 0.03 - t * 0.008, 0.005, { samples: 12 })];
    mb.addChain('sash', 'hips', [[0.13, 1.03, 0.04], [0.16, 0.92, 0.05], [0.17, 0.8, 0.04]], { stiff: 0.06, damp: 0.9, tip: 0.12, collide: [{ j: 'hipL', r: 0.12 }] });
    const sw = mb.chainWeight('sash', 'hips', 0.2);
    for (const t of tails) mb.add('cloth', t, C.sash, null, sw);
    const belt = M.loft([{ y: 0.965, rx: 0.156, rz: 0.102, rzb: 0.11 }, { y: 0.99, rx: 0.155, rz: 0.102, rzb: 0.108 }], 22, { capBottom: false, capTop: false });
    mb.add('leather', belt, C.leather, null, () => [['hips', 1]]);
    const buckle = M.rbox(0.05, 0.035, 0.014, 0.004); M.xf(buckle, 0, 0.977, 0.104);
    mb.add('gold', buckle, C.brass, null, () => [['hips', 1]]);

    // ---- 脚：ズボンと長靴 ----
    for (const k of ['L', 'R']) {
      MD.limb(mb, 'cloth', 'leg', k, [
        { y: 0.1, rx: 0.075, rz: 0.075 }, { y: 0.02, rx: 0.098, rz: 0.098 }, { y: -0.15, rx: 0.092, rz: 0.094 }, { y: -0.34, rx: 0.075, rz: 0.078 },
        { y: -0.43, rx: 0.066, rz: 0.068 }, { y: -0.5, rx: 0.066, rz: 0.068 },
      ], C.pants, { blend: 0.06, topBlend: { bone: 'hips', len: 0.14, w: 0.5 } });
      const boot = M.loft([
        { y: 0.04, rx: 0.068, rz: 0.075 }, { y: 0.0, rx: 0.07, rz: 0.076 }, { y: -0.06, rx: 0.06, rz: 0.066 }, { y: -0.16, rx: 0.058, rz: 0.065 }, { y: -0.28, rx: 0.046, rz: 0.052 }, { y: -0.36, rx: 0.044, rz: 0.05 },
      ], 14, {});
      mb.add('leather', boot, (p) => (p.y > R['shin' + k].y - 0.03 ? C.bootL : C.boot), 'shin' + k);
      mb.add('leather', MD.boot({ w: 1.05, h: 1.0, ankleH: D.ankleH }), C.boot, 'foot' + k);
    }

    // ---- 腕：まくった袖、前腕の革 ----
    for (const k of ['L', 'R']) {
      MD.limb(mb, 'skin', 'arm', k, [
        { y: 0.035, rx: 0.036, rz: 0.036 }, { y: 0.0, rx: 0.052, rz: 0.05 }, { y: -0.08, rx: 0.05, rz: 0.049 }, { y: -0.16, rx: 0.043, rz: 0.046 },
        { y: -0.25, rx: 0.037, rz: 0.039 }, { y: -0.29, rx: 0.035, rz: 0.036 }, { y: -0.34, rx: 0.04, rz: 0.038 }, { y: -0.42, rx: 0.032, rz: 0.03 },
        { y: -0.51, rx: 0.023, rz: 0.026 }, { y: -0.53, rx: 0.022, rz: 0.025 },
      ], C.skin, { blend: 0.04 });
      MD.limb(mb, 'cloth', 'arm', k, [
        { y: 0.05, rx: 0.056, rz: 0.056 }, { y: 0.015, rx: 0.068, rz: 0.066 }, { y: -0.1, rx: 0.066, rz: 0.064 }, { y: -0.2, rx: 0.06, rz: 0.06 }, { y: -0.24, rx: 0.064, rz: 0.064 }, { y: -0.26, rx: 0.06, rz: 0.06 },
      ], (p) => (p.y < R['arm' + k].y - 0.215 ? M.shade(C.shirt, 0.9) : C.shirt), { blend: 0.03, topBlend: { bone: 'chest', len: 0.05, w: 0.3 } });
      const br = M.loft([{ y: -0.08, rx: 0.042, rz: 0.04 }, { y: -0.16, rx: 0.037, rz: 0.035 }, { y: -0.23, rx: 0.03, rz: 0.031 }], 12);
      mb.add('leather', br, C.leather, 'fore' + k);
      mb.add('skin', MD.fist(k), C.skin, 'hand' + k);
    }

    // ---- 頭 ----
    const head = MD.head({ jaw: 0.28, chin: 0.06, nose: 0.15, cheek: 0.03, rx: 0.086, ry: 0.11, hc: 0.105 });
    mb.add('face', head, 0xffffff, 'head');
    mb.add('skin', MD.ears(), C.skin, 'head');
    const ring = new T.TorusGeometry(0.012, 0.0028, 6, 12); M.xf(ring, 0.087, 0.065, 0.0, 0, 90, 0);
    mb.add('gold', ring, C.brass, 'head');
    const cap = MD.hairCap({ rx: 0.094, ry: 0.12, rz: 0.11, tilt: 26, cover: 0.56, hc: 0.11, cz: 0.0 });
    mb.add('hair', cap, C.hair, 'head');
    // くせ毛（はねた房）
    const spikes = [
      [[0.0, 0.2, 0.06], [0.02, 0.24, 0.1], [0.05, 0.2, 0.13]], [[-0.03, 0.21, 0.05], [-0.05, 0.23, 0.1], [-0.07, 0.18, 0.12]],
      [[0.04, 0.2, 0.02], [0.08, 0.23, 0.05], [0.11, 0.2, 0.06]], [[-0.05, 0.2, 0.0], [-0.1, 0.22, 0.02], [-0.12, 0.18, 0.03]],
      [[0.03, 0.18, -0.08], [0.06, 0.2, -0.14], [0.08, 0.14, -0.17]], [[-0.03, 0.18, -0.08], [-0.06, 0.19, -0.14], [-0.08, 0.13, -0.16]],
      [[0.0, 0.17, -0.1], [0.0, 0.16, -0.16], [0.0, 0.08, -0.18]],
      [[0.02, 0.17, 0.08], [0.03, 0.15, 0.115], [0.04, 0.1, 0.12]], [[-0.02, 0.17, 0.08], [-0.04, 0.14, 0.112], [-0.05, 0.1, 0.11]],
    ];
    spikes.forEach((pts, i) => mb.add('hair', MD.strand(pts, 0.022, 0.003, 0.5, { up: new T.Vector3(0, 1, 0.3) }), i % 3 ? C.hair : C.hairL, 'head'));
    // バンダナ
    const band = M.loft([{ y: 0.0, rx: 0.099, rz: 0.114 }, { y: 0.03, rx: 0.098, rz: 0.113 }], 24, { capBottom: false, capTop: false });
    M.xf(band, 0, 0.15, 0.0, -12, 0, 0);
    mb.add('cloth', band, C.band, 'head');
    const knot = M.ellip(0.022, 0.018, 0.018, 8, 6); M.xf(knot, -0.02, 0.14, -0.112);
    mb.add('cloth', knot, C.band, 'head');
    const H0 = R.head;
    const hp = (x, y, z) => [H0.x + x, H0.y + y, H0.z + z];
    for (const s of [1, -1]) {
      const tl = M.ribbon([[-0.02, 0.14, -0.115], [-0.02 + s * 0.03, 0.1, -0.15], [-0.02 + s * 0.05, 0.03, -0.165], [-0.02 + s * 0.055, -0.04, -0.16]], [1, 0, 0.2 * s], (t) => 0.018 - t * 0.005, 0.004, { samples: 12 });
      const nm = 'band' + (s > 0 ? 'L' : 'R');
      mb.addChain(nm, 'head', [hp(-0.02, 0.14, -0.115), hp(-0.02 + s * 0.03, 0.1, -0.15), hp(-0.02 + s * 0.05, 0.03, -0.165)], { stiff: 0.05, damp: 0.92, tip: 0.07, collide: [{ j: 'head', r: 0.125 }] });
      tl.translate(H0.x, H0.y, H0.z);
      mb.add('cloth', tl, C.band, null, mb.chainWeight(nm, 'head', 0.2));
    }

    const meshes = mb.build(mats);
    const sR = HN.Weapons.build('saber', HN.Weapons.variant(opt.weapon, 'saber'));
    const sL = HN.Weapons.build('saber', HN.Weapons.variant(opt.weapon, 'saber'));
    const hR = HN.Weapons.attach(sR, rig.bones.handR, D, 'R');
    const hL = HN.Weapons.attach(sL, rig.bones.handL, D, 'L');
    return { meshes, weapons: { R: hR, L: hL }, mats, faceTex: face };
  };
})(typeof window !== 'undefined' ? window : globalThis);
