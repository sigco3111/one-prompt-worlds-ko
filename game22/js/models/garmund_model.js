/*
 * ガルムントの造形：鋼の胸甲・大きな肩当て・毛皮の外套・紺の陣羽織・鎖帷子・白髪まじりの髭
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh, MD = HN.Models;

  const C = {
    skin: 0xd6a586, hair: 0x9a948c, beard: 0xa8a29a, steel: 0xb9c0c8, steelD: 0x707882, mail: 0x5c6168, navy: 0x1d2848, gold: 0xc9a24e,
    fur: 0x6d5a46, furD: 0x4a3c30, leather: 0x4a3426, cloth: 0x3a3430, white: 0xe8e2d4,
  };

  MD.build_garmund = function (rig, opt) {
    const D = rig.D;
    const face = MD.paintFace({
      skin: C.skin, iris: 0x4a6a8a, iris2: 0x8ab0d0, brow: 0x8a8680, lash: 0x2a1c14, browW: 5.5, browY: -19, browTilt: 3,
      eyeW: 15, eyeH: 6.2, eyeTilt: -0.02, lipLine: 0x6a3a2a, mouthW: 15, mouthCurve: -1,
      extra: (g, css) => {
        // 皺と傷
        g.strokeStyle = 'rgba(90,50,30,0.35)'; g.lineWidth = 1.4;
        for (const sx of [-1, 1]) {
          g.beginPath(); g.moveTo(128 + sx * 66, 120); g.lineTo(128 + sx * 74, 128); g.stroke();
          g.beginPath(); g.moveTo(128 + sx * 22, 168); g.quadraticCurveTo(128 + sx * 30, 182, 128 + sx * 26, 196); g.stroke();
        }
        g.beginPath(); g.moveTo(108, 94); g.lineTo(148, 92); g.stroke();
        g.strokeStyle = 'rgba(150,60,50,0.75)'; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(160, 96); g.lineTo(178, 148); g.stroke();
      },
    });
    const mats = MD.materials({ faceTex: face });
    mats.cloth.side = T.DoubleSide;
    mats.metal.roughness = 0.34; mats.metal.metalness = 0.9;
    const mb = new M.ModelBuilder(rig);
    const R = mb.rest;

    // ---- 体幹：下は綿入れ、上は胸甲 ----
    MD.torso(mb, 'cloth', [
      { y: 0.95, rx: 0.165, rz: 0.12, rzb: 0.13 }, { y: 1.05, rx: 0.185, rz: 0.13, rzb: 0.14 }, { y: 1.16, rx: 0.18, rz: 0.13, rzb: 0.13 }, { y: 1.24, rx: 0.19, rz: 0.14, rzb: 0.13 },
    ], C.navy);
    MD.torso(mb, 'metal', [
      { y: 1.14, rx: 0.19, rz: 0.142, rzb: 0.14 }, { y: 1.24, rx: 0.2, rz: 0.155, rzb: 0.14 }, { y: 1.33, rx: 0.215, rz: 0.172, rzb: 0.145 }, { y: 1.43, rx: 0.232, rz: 0.178, rzb: 0.15 },
      { y: 1.52, rx: 0.238, rz: 0.158, rzb: 0.145 }, { y: 1.585, rx: 0.222, rz: 0.12, rzb: 0.125 }, { y: 1.62, rx: 0.15, rz: 0.09, rzb: 0.095 }, { y: 1.645, rx: 0.085, rz: 0.07, rzb: 0.075 },
    ], (p) => (Math.abs(p.x) < 0.012 && p.z > 0.1 && p.y < 1.55 ? C.gold : (p.y < 1.2 ? C.steelD : C.steel)), { seg: 24 });
    // 喉当て
    const gorget = M.loft([{ y: 1.6, rx: 0.12, rz: 0.11 }, { y: 1.66, rx: 0.085, rz: 0.08 }, { y: 1.7, rx: 0.075, rz: 0.07 }], 16, {});
    mb.add('metal', gorget, C.steelD, null, M.chainW(['neck', 'chest'], [R.neck.y + 0.02], 0.03));
    // 首・頭
    const neck = M.loft([{ y: 1.62, rx: 0.065, rz: 0.065 }, { y: 1.72, rx: 0.058, rz: 0.06 }, { y: 1.78, rx: 0.052, rz: 0.054 }], 12);
    mb.add('skin', neck, C.skin, null, M.chainW(['head', 'neck', 'chest'], [R.head.y + 0.01, R.neck.y], [0.02, 0.03]));
    // 帯と金具
    const belt = M.loft([{ y: 1.12, rx: 0.195, rz: 0.146, rzb: 0.145 }, { y: 1.165, rx: 0.195, rz: 0.146, rzb: 0.145 }], 22, { capBottom: false, capTop: false });
    mb.add('leather', belt, C.leather, null, M.chainW(['spine', 'hips'], [R.spine.y], 0.03));
    const buckle = M.rbox(0.07, 0.055, 0.02, 0.006); M.xf(buckle, 0, 1.142, 0.15);
    mb.add('gold', buckle, C.gold, null, () => [['hips', 1]]);
    // 鎖帷子の腰回り
    const mailW = (p) => {
      const t = HN.clamp((1.12 - p.y) / 0.3, 0, 1);
      const side = p.x > 0 ? 'thighL' : 'thighR';
      return [['hips', 1 - t * 0.55], [side, t * 0.55]];
    };
    const mail = M.loft([{ y: 1.13, rx: 0.2, rz: 0.15, rzb: 0.15 }, { y: 1.0, rx: 0.215, rz: 0.16, rzb: 0.17 }, { y: 0.86, rx: 0.23, rz: 0.17, rzb: 0.18 }, { y: 0.8, rx: 0.232, rz: 0.172, rzb: 0.182 }], 24, { capBottom: false });
    mb.add('metal', mail, (p) => ((Math.floor(p.y * 90) % 2) ? C.mail : M.shade(C.mail, 0.8)), null, mailW);
    // 陣羽織（前後の垂れ）
    for (const sz of [1, -1]) {
      const pts = [];
      const flap = M.loft([
        { y: 1.11, rx: 0.13, rz: 0.012, cz: sz * 0.168 }, { y: 0.95, rx: 0.14, rz: 0.012, cz: sz * 0.19 }, { y: 0.78, rx: 0.15, rz: 0.012, cz: sz * 0.2 }, { y: 0.65, rx: 0.155, rz: 0.012, cz: sz * 0.205 }, { y: 0.62, rx: 0.155, rz: 0.012, cz: sz * 0.205 },
      ], 20, { capBottom: true, capTop: true });
      M.deform(flap, (v) => { v.z += sz * (0.012 - Math.abs(v.x) * Math.abs(v.x) * 1.6); });
      const fw = (p) => {
        const t = HN.clamp((1.1 - p.y) / 0.45, 0, 1);
        return [['hips', 1 - t * 0.6], ['thighL', t * 0.3], ['thighR', t * 0.3]];
      };
      mb.add('cloth', flap, (p) => (Math.abs(p.x) > 0.128 || p.y < 0.66 ? C.gold : C.navy), null, fw);
      // 鐘の紋（前だけ）
      if (sz > 0) {
        const em = M.loft([{ y: 0.84, rx: 0.05, rz: 0.004 }, { y: 0.87, rx: 0.048, rz: 0.004 }, { y: 0.94, rx: 0.03, rz: 0.004 }, { y: 0.97, rx: 0.018, rz: 0.004 }], 10, {});
        M.xf(em, 0, 0, 0.222);
        mb.add('cloth', em, C.white, null, fw);
      }
    }
    // 毛皮の外套（肩まわり）
    const fur = new T.TorusGeometry(0.2, 0.085, 10, 28);
    fur.rotateX(Math.PI / 2);
    M.deform(fur, (v) => {
      const a = Math.atan2(v.z, v.x);
      const n = 1 + 0.18 * Math.sin(a * 9) * Math.sin(v.y * 40 + a * 3);
      v.x *= 1.1 * n; v.z *= (v.z < 0 ? 1.05 : 0.82) * n;
      v.y += (v.z < 0 ? -0.05 : 0.0) - Math.max(0, Math.abs(v.x) - 0.15) * 0.4;
    });
    M.xf(fur, 0, 1.6, -0.01);
    mb.add('cloth', fur, (p) => (Math.sin(p.x * 80) * Math.sin(p.z * 70) > 0.2 ? C.furD : C.fur), null, () => [['chest', 1]]);

    // ---- 腕 ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'cloth', 'arm', k, [
        { y: 0.04, rx: 0.045, rz: 0.045 }, { y: 0.0, rx: 0.062, rz: 0.06 }, { y: -0.1, rx: 0.058, rz: 0.058 }, { y: -0.2, rx: 0.052, rz: 0.054 },
        { y: -0.32, rx: 0.046, rz: 0.046 }, { y: -0.4, rx: 0.05, rz: 0.048 }, { y: -0.55, rx: 0.036, rz: 0.04 }, { y: -0.6, rx: 0.034, rz: 0.038 },
      ], C.cloth, { blend: 0.045 });
      // 肩当て（重ねた鋼）
      const dome = M.ellip(0.115, 0.085, 0.112, 18, 10, { thLen: Math.PI * 0.55 });
      M.xf(dome, s * 0.01, 0.02, -0.005);
      mb.add('metal', dome, C.steel, 'arm' + k);
      for (let i = 0; i < 3; i++) {
        const lame = new T.CylinderGeometry(0.105 + i * 0.006, 0.115 + i * 0.007, 0.055, 16, 1, true, s > 0 ? 0.0 : Math.PI, Math.PI);
        M.xf(lame, s * 0.012, -0.03 - i * 0.045, -0.005, 0, s > 0 ? 0 : 0, 0);
        mb.add('metal', lame, i === 2 ? C.gold : C.steel, 'arm' + k);
      }
      // 肘当て・籠手
      const cop = M.ellip(0.05, 0.045, 0.05, 12, 8);
      M.xf(cop, 0, 0.0, -0.035);
      mb.add('metal', cop, C.steelD, 'fore' + k);
      const vamb = M.loft([{ y: -0.04, rx: 0.052, rz: 0.052 }, { y: -0.14, rx: 0.048, rz: 0.048 }, { y: -0.24, rx: 0.042, rz: 0.044 }, { y: -0.27, rx: 0.044, rz: 0.046 }], 14, {});
      mb.add('metal', vamb, C.steel, 'fore' + k);
      mb.add('metal', MD.fist(k, { scale: 1.18 }), C.steelD, 'hand' + k);
      const cuff = M.loft([{ y: 0.01, rx: 0.045, rz: 0.05 }, { y: -0.04, rx: 0.052, rz: 0.058 }], 12);
      mb.add('metal', cuff, C.steel, 'hand' + k);
    }

    // ---- 脚 ----
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1;
      MD.limb(mb, 'cloth', 'leg', k, [
        { y: 0.08, rx: 0.08, rz: 0.08 }, { y: 0.0, rx: 0.095, rz: 0.095 }, { y: -0.18, rx: 0.088, rz: 0.088 }, { y: -0.4, rx: 0.068, rz: 0.07 },
        { y: -0.48, rx: 0.06, rz: 0.062 }, { y: -0.6, rx: 0.064, rz: 0.066 }, { y: -0.8, rx: 0.048, rz: 0.05 }, { y: -0.94, rx: 0.04, rz: 0.042 },
      ], C.cloth, { blend: 0.05, topBlend: { bone: 'hips', len: 0.12, w: 0.5 } });
      // 腿当て（前の板）
      const cuisse = M.ellip(0.088, 0.17, 0.088, 14, 10, { phiStart: Math.PI * 0.1, phiLen: Math.PI * 0.8 });
      M.xf(cuisse, 0, -0.22, 0.012);
      mb.add('metal', cuisse, C.steel, 'thigh' + k);
      // 膝当て
      const knee = M.ellip(0.065, 0.06, 0.06, 12, 8, { thLen: Math.PI * 0.8 });
      M.xf(knee, 0, 0.0, 0.04, 70, 0, 0);
      mb.add('metal', knee, C.steelD, 'shin' + k);
      // 脛当て
      const greave = M.loft([{ y: -0.04, rx: 0.07, rz: 0.075 }, { y: -0.14, rx: 0.075, rz: 0.08 }, { y: -0.3, rx: 0.058, rz: 0.062 }, { y: -0.38, rx: 0.056, rz: 0.06 }], 14, {});
      mb.add('metal', greave, C.steel, 'shin' + k);
      // 鉄靴
      const boot = MD.boot({ w: 1.22, h: 1.15, ankleH: D.ankleH });
      mb.add('metal', boot, C.steelD, 'foot' + k);
    }

    // ---- 頭 ----
    const head = MD.head({ rx: 0.092, ry: 0.116, rz: 0.106, hc: 0.112, jaw: 0.18, chin: 0.05, nose: 0.2, brow: 0.07, cheek: 0.03 });
    mb.add('face', head, 0xffffff, 'head');
    const ears = MD.ears({ x: 0.088, y: 0.1 });
    mb.add('skin', ears, C.skin, 'head');
    const cap = MD.hairCap({ rx: 0.094, ry: 0.118, rz: 0.108, tilt: 34, cover: 0.4, hc: 0.118, cz: -0.004 });
    mb.add('hair', cap, C.hair, 'head');
    // 髭
    const beard = M.ellip(0.084, 0.095, 0.066, 18, 12, { thStart: Math.PI * 0.5, thLen: Math.PI * 0.5 });
    M.deform(beard, (v) => { v.z = Math.max(v.z, -0.03); if (v.y < -0.03) { v.x *= 1 - (-0.03 - v.y) * 3.5; v.z += (-0.03 - v.y) * 0.4; } });
    M.xf(beard, 0, 0.052, 0.046);
    mb.add('hair', beard, (p) => (Math.sin(p.x * 140) > 0.4 ? M.shade(C.beard, 0.85) : C.beard), 'head');
    for (const s of [1, -1]) {
      const mus = MD.strand([[s * 0.005, 0.07, 0.112], [s * 0.03, 0.062, 0.108], [s * 0.05, 0.04, 0.09], [s * 0.055, 0.015, 0.075]], 0.014, 0.004, 0.6, { up: new T.Vector3(0, 1, 0) });
      mb.add('hair', mus, C.beard, 'head');
      const sb = MD.strand([[s * 0.082, 0.12, 0.04], [s * 0.088, 0.09, 0.05], [s * 0.084, 0.06, 0.055]], 0.016, 0.01, 0.6, { up: new T.Vector3(s, 0, 0) });
      mb.add('hair', sb, C.hair, 'head');
    }

    const meshes = mb.build(mats);
    const sword = HN.Weapons.build('greatsword', HN.Weapons.variant(opt.weapon, 'greatsword'));
    const holder = HN.Weapons.attach(sword, rig.bones.handR, D, 'R');
    return { meshes, weapons: { R: holder }, mats, faceTex: face };
  };
})(typeof window !== 'undefined' ? window : globalThis);
