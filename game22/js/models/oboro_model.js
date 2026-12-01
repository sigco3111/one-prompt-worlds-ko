/*
 * オボロの造形：鐘の形の兜、象牙色の面、黒漆と青銅の小札鎧、白い長髪、裂けた深紅の外套、大太刀
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh, MD = HN.Models;

  const C = {
    lac: 0x24121a, lacR: 0x5a1820, bronze: 0x9a7440, bronzeD: 0x6a4e2a, gold: 0xc8a050, ivory: 0xe8dcc4, hair: 0xe6e2da, pants: 0x26242c,
    cape: 0x6a1420, capeD: 0x40101a, cord: 0xb03a2a, skin: 0xc8a088,
  };

  MD.build_oboro = function (rig, opt) {
    const D = rig.D;
    // 面（仮面）を顔のテクスチャに描く
    const face = MD.paintFace({
      skin: C.ivory, iris: 0x0a0606, iris2: 0x2a1a10, brow: 0x2a1010, lash: 0x050303, lashW: 5, eyeW: 18, eyeH: 5.5, eyeTilt: 0.32, browW: 6, browY: -16, browTilt: -5,
      lipLine: 0x2a0808, mouthW: 18, mouthCurve: -3,
      extra: (g) => {
        g.strokeStyle = 'rgba(170,30,30,0.9)'; g.lineWidth = 3.5;
        for (const sx of [-1, 1]) {
          g.beginPath(); g.moveTo(128 + sx * 30, 140); g.quadraticCurveTo(128 + sx * 52, 160, 128 + sx * 70, 150); g.stroke();
          g.beginPath(); g.moveTo(128 + sx * 20, 92); g.quadraticCurveTo(128 + sx * 40, 80, 128 + sx * 62, 92); g.stroke();
        }
        g.fillStyle = 'rgba(170,30,30,0.9)';
        g.beginPath(); g.moveTo(128, 70); g.lineTo(122, 88); g.lineTo(134, 88); g.fill();
        // 目の穴の闇
        g.fillStyle = 'rgba(0,0,0,0.55)';
        for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(128 + sx * 46, 124, 21, 9, sx * -0.3, 0, Math.PI * 2); g.fill(); }
      },
    });
    const mats = MD.materials({ faceTex: face });
    mats.cloth.side = T.DoubleSide;
    mats.face.emissiveIntensity = 0.05;
    mats.lacquer.roughness = 0.25;
    const mb = new M.ModelBuilder(rig);
    const R = mb.rest;
    const lamel = (base, alt) => (p) => (Math.floor(p.y * 38) % 2 ? base : alt);

    // ---- 胴：黒漆の小札（横縞）と金の縅 ----
    MD.torso(mb, 'lacquer', [
      { y: 0.92, rx: 0.15, rz: 0.1, rzb: 0.11 }, { y: 1.0, rx: 0.17, rz: 0.11, rzb: 0.12 }, { y: 1.1, rx: 0.16, rz: 0.11, rzb: 0.11 },
      { y: 1.18, rx: 0.17, rz: 0.125, rzb: 0.11 }, { y: 1.28, rx: 0.19, rz: 0.142, rzb: 0.12 }, { y: 1.38, rx: 0.205, rz: 0.148, rzb: 0.125 },
      { y: 1.45, rx: 0.21, rz: 0.13, rzb: 0.12 }, { y: 1.5, rx: 0.19, rz: 0.1, rzb: 0.1 }, { y: 1.535, rx: 0.12, rz: 0.075, rzb: 0.08 }, { y: 1.56, rx: 0.065, rz: 0.055, rzb: 0.06 },
    ], (p) => (Math.abs(p.x) < 0.01 && p.z > 0.05 ? C.gold : lamel(C.lac, C.lacR)(p)), { seg: 24 });
    const neck = M.loft([{ y: 1.5, rx: 0.055, rz: 0.056 }, { y: 1.58, rx: 0.05, rz: 0.052 }, { y: 1.65, rx: 0.047, rz: 0.05 }], 12);
    mb.add('cloth', neck, 0x1a1418, null, M.chainW(['head', 'neck', 'chest'], [R.head.y + 0.01, R.neck.y], [0.02, 0.03]));
    // 草摺（腰の板）
    const kusa = M.loft([{ y: 1.06, rx: 0.19, rz: 0.13, rzb: 0.14 }, { y: 0.9, rx: 0.22, rz: 0.16, rzb: 0.17 }, { y: 0.74, rx: 0.245, rz: 0.18, rzb: 0.19 }, { y: 0.72, rx: 0.245, rz: 0.18, rzb: 0.19 }], 24, { capBottom: false });
    mb.add('lacquer', kusa, (p) => (Math.floor(Math.atan2(p.z, p.x) * 6 / Math.PI + 12) % 2 ? lamel(C.lac, C.bronzeD)(p) : lamel(C.lacR, C.lac)(p)), null, (p) => {
      const t = HN.clamp((1.05 - p.y) / 0.3, 0, 1); return [['hips', 1 - t * 0.6], [p.x > 0 ? 'thighL' : 'thighR', t * 0.6]];
    });
    // 外套（背中の裂けた布）
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.12;
      const cp = M.ribbon([[x * 0.8, 1.5, -0.12], [x, 1.3, -0.17], [x * 1.1, 1.0, -0.22], [x * 1.2, 0.7 + (i % 2) * 0.06, -0.26]], [1, 0, 0], (t) => 0.075 - t * 0.02, 0.008, { samples: 20 });
      const nm = 'cape' + i;
      mb.addChain(nm, 'chest', [[x * 0.8, 1.5, -0.13], [x, 1.3, -0.18], [x * 1.1, 1.0, -0.23]], { stiff: 0.07, damp: 0.9, tip: 0.3, grav: 0.8, collide: [{ j: 'pelvis', r: 0.25 }, { j: 'belly', r: 0.24 }] });
      mb.add('cloth', cp, (p) => (p.y < 0.82 ? C.capeD : C.cape), null, mb.chainWeight(nm, 'chest', 0.15));
    }
    // ---- 脚 ----
    for (const k of ['L', 'R']) {
      MD.limb(mb, 'cloth', 'leg', k, [
        { y: 0.1, rx: 0.09, rz: 0.09 }, { y: 0.02, rx: 0.12, rz: 0.12 }, { y: -0.18, rx: 0.125, rz: 0.125 }, { y: -0.42, rx: 0.12, rz: 0.12 }, { y: -0.6, rx: 0.1, rz: 0.1 }, { y: -0.72, rx: 0.07, rz: 0.07 },
      ], MD.pleats(C.pants, 8, 0.2, R['thigh' + k]), { blend: 0.1, topBlend: { bone: 'hips', len: 0.16, w: 0.6 } });
      const sune = M.loft([{ y: -0.02, rx: 0.07, rz: 0.08 }, { y: -0.14, rx: 0.068, rz: 0.076 }, { y: -0.3, rx: 0.056, rz: 0.062 }, { y: -0.37, rx: 0.052, rz: 0.06 }], 14, {});
      mb.add('metal', sune, lamel(C.bronze, C.bronzeD), 'shin' + k);
      mb.add('lacquer', MD.boot({ w: 1.1, h: 1.05, ankleH: D.ankleH }), C.lac, 'foot' + k);
    }
    // ---- 腕：籠手と大袖 ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'cloth', 'arm', k, [
        { y: 0.04, rx: 0.045, rz: 0.045 }, { y: 0.0, rx: 0.058, rz: 0.056 }, { y: -0.12, rx: 0.052, rz: 0.052 }, { y: -0.3, rx: 0.044, rz: 0.045 },
        { y: -0.38, rx: 0.046, rz: 0.044 }, { y: -0.52, rx: 0.032, rz: 0.035 }, { y: -0.57, rx: 0.03, rz: 0.033 },
      ], 0x1a1418, { blend: 0.045 });
      for (let i = 0; i < 4; i++) {
        const g = new T.CylinderGeometry(0.092 + i * 0.006, 0.1 + i * 0.006, 0.055, 14, 1, true, s > 0 ? 0.3 : Math.PI + 0.3, 2.5);
        M.xf(g, s * 0.01, 0.015 - i * 0.05, -0.008);
        mb.add('lacquer', g, i % 2 ? C.lacR : C.lac, 'arm' + k);
        const c = new T.CylinderGeometry(0.1 + i * 0.006, 0.1 + i * 0.006, 0.006, 14, 1, true, s > 0 ? 0.3 : Math.PI + 0.3, 2.5);
        M.xf(c, s * 0.01, -0.015 - i * 0.05, -0.008);
        mb.add('gold', c, C.gold, 'arm' + k);
      }
      const kote = M.loft([{ y: -0.04, rx: 0.048, rz: 0.046 }, { y: -0.14, rx: 0.044, rz: 0.042 }, { y: -0.24, rx: 0.036, rz: 0.036 }, { y: -0.27, rx: 0.034, rz: 0.036 }], 12, {});
      mb.add('metal', kote, lamel(C.bronze, C.bronzeD), 'fore' + k);
      mb.add('lacquer', MD.fist(k, { scale: 1.08 }), C.lac, 'hand' + k);
    }
    // ---- 頭：面・鐘の兜・白髪 ----
    const head = MD.head({ jaw: 0.3, chin: 0.08, nose: 0.2, brow: 0.08, cheek: 0.05, rx: 0.088, ry: 0.112 });
    mb.add('face', head, 0xffffff, 'head');
    // 鐘の兜：上はすぼまり、裾が広がる
    const helm = M.loft([
      { y: 0.08, rx: 0.15, rz: 0.15 }, { y: 0.1, rx: 0.135, rz: 0.135 }, { y: 0.15, rx: 0.11, rz: 0.118 }, { y: 0.21, rx: 0.1, rz: 0.108 }, { y: 0.26, rx: 0.082, rz: 0.088 }, { y: 0.29, rx: 0.05, rz: 0.055 }, { y: 0.3, rx: 0.03, rz: 0.03 },
    ], 24, { capBottom: false });
    M.xf(helm, 0, 0.0, -0.005, -8, 0, 0);
    mb.add('metal', helm, (p) => (p.y < 0.1 ? C.gold : (Math.floor(p.y * 60) % 3 === 0 ? C.bronzeD : C.bronze)), 'head');
    const knob = M.ellip(0.03, 0.035, 0.03, 10, 8); M.xf(knob, 0, 0.32, -0.04);
    mb.add('gold', knob, C.gold, 'head');
    // 白い長髪（後ろへ流れる）
    const hairs = [];
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.022;
      const hs = MD.strand([[x, 0.12, -0.1], [x * 1.3, 0.04, -0.16], [x * 1.5, -0.12, -0.2], [x * 1.6, -0.32, -0.22 - (i % 2) * 0.02]], 0.022, 0.004, 0.45, { up: new T.Vector3(1, 0, 0) });
      hairs.push([hs, i]);
    }
    const H0 = R.head;
    mb.addChain('hair', 'head', [[H0.x, H0.y + 0.12, H0.z - 0.1], [H0.x, H0.y + 0.04, H0.z - 0.16], [H0.x, H0.y - 0.12, H0.z - 0.2]], { stiff: 0.06, damp: 0.9, tip: 0.2, collide: [{ j: 'neck', r: 0.12, dy: -0.04 }, { j: 'chestTop', r: 0.2, dy: -0.1 }] });
    const hw = mb.chainWeight('hair', 'head', 0.2);
    for (const [hs, i] of hairs) { hs.translate(H0.x, H0.y, H0.z); mb.add('hair', hs, i % 2 ? C.hair : M.shade(C.hair, 0.88), null, hw); }

    const meshes = mb.build(mats);
    const wop = HN.Weapons.variant(opt.weapon || HN.weaponById('narukami'), 'katana');
    wop.ito = '#1a1418'; wop.same = '#c8a050';
    const katana = HN.Weapons.build('katana', wop);
    const holder = HN.Weapons.attach(katana, rig.bones.handR, D, 'R');
    return { meshes, weapons: { R: holder }, mats, faceTex: face };
  };
})(typeof window !== 'undefined' ? window : globalThis);
