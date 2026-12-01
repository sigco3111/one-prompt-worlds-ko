/*
 * 刃鳴 HANARI — 骨格（リグ）
 * 姿勢パラメータ（作者空間）から、骨の回転を求める。
 *   ・腰・背骨・胸・首は FK（角度で指定）
 *   ・腕は「握りの位置（肩まわりの球座標）＋刃の向き」から 2 ボーン IK
 *   ・脚は「足の接地点」から 2 ボーン IK（届かなければ腰を落とす）
 * 当たり判定（体のカプセル・刃の線分）もここで出す。描画用のメッシュは持たない。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const V = () => new T.Vector3(), Q = () => new T.Quaternion();

  // ---- 姿勢ベクトルの並び ----
  const L = HN.PL = {
    root: 0,   // 2: 作者空間 x,z（技の基準からの移動）
    ry: 2,     // 1: 体全体の向きの追加（度）
    hip: 3,    // 3: 腰の位置（構えの基準から, x右 y上 z前）
    hipR: 6,   // 3: 腰の回転 pitch,yaw,roll
    spine: 9,  // 3
    chest: 12, // 3
    head: 15,  // 3
    look: 18,  // 1: 相手を見る重み
    fL: 19,    // 5: 左足 x,y,z,yaw,pitch（技の基準の空間）
    fR: 24,    // 5
    hR: 29,    // 3: 右手（主）の握り 球座標 az,el,r（肩/胸まわり）
    bR: 32,    // 2: 刃の向き az,el
    eR: 34,    // 3: 刃筋（刃の向く側）のヒント
    pR: 37,    // 3: 右ひじの向き
    gl: 40,    // 1: 左手が柄を握る位置（刃と逆向きへの距離）
    wL: 41,    // 1: 左手が柄を握る重み 0..1
    hL: 42,    // 3: 左手（自由/左の武器）球座標
    bL: 45,    // 2
    eL: 47,    // 3
    pL: 50,    // 3
    fx: 53,    // 1: 溜めの光など
    N: 54,
  };
  HN.PDIM = { root: 2, ry: 1, hip: 3, hipR: 3, spine: 3, chest: 3, head: 3, look: 1, fL: 5, fR: 5, hR: 3, bR: 2, eR: 3, pR: 3, gl: 1, wL: 1, hL: 3, bL: 2, eL: 3, pL: 3, fx: 1 };
  HN.PKEYS = Object.keys(HN.PDIM);

  const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
  const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', clavL: 'chest', armL: 'clavL', foreL: 'armL', handL: 'foreL', clavR: 'chest', armR: 'clavR', foreR: 'armR', handR: 'foreR', thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR' };
  HN.BONES = BONES; HN.PARENT = PARENT;

  // ---- 2 ボーン IK ----
  const _d = V(), _dir = V(), _perp = V(), _h = V(), _x = V(), _y = V(), _z = V(), _end = V();
  function ik2(S, W, a, b, pole, isArm, outM, qU, qL) {
    _d.subVectors(W, S);
    let dist = _d.length();
    _dir.copy(_d).multiplyScalar(1 / Math.max(dist, 1e-6));
    dist = HN.clamp(dist, Math.abs(a - b) + 1e-3, (a + b) * 0.9995);
    const x = (a * a - b * b + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, a * a - x * x));
    _perp.copy(pole).addScaledVector(_dir, -pole.dot(_dir));
    if (_perp.lengthSq() < 1e-8) { _perp.set(0, 0, isArm ? -1 : 1).addScaledVector(_dir, -_dir.z * (isArm ? -1 : 1)); }
    _perp.normalize();
    outM.copy(S).addScaledVector(_dir, x).addScaledVector(_perp, h);
    _end.copy(S).addScaledVector(_dir, dist);
    if (isArm) _h.crossVectors(_dir, _perp); else _h.crossVectors(_perp, _dir);
    _h.normalize();
    // 上の骨
    _y.subVectors(S, outM).normalize();
    _x.copy(_h).addScaledVector(_y, -_h.dot(_y)).normalize();
    _z.crossVectors(_x, _y);
    HN.quatFromBasis(_x, _y, _z, qU);
    // 下の骨
    _y.subVectors(outM, _end).normalize();
    _x.copy(_h).addScaledVector(_y, -_h.dot(_y)).normalize();
    _z.crossVectors(_x, _y);
    HN.quatFromBasis(_x, _y, _z, qL);
    return _end;
  }
  HN.ik2 = ik2;

  // 寸法から骨格の寸法を補う
  HN.completeDims = function (D) {
    D.hipY = D.ankleH + D.thigh + D.shin + D.hipDrop;
    D.armLen = D.upperArm + D.foreArm;
    return D;
  };

  const tv = [], tq = [];
  for (let i = 0; i < 16; i++) { tv.push(V()); tq.push(Q()); }

  class Rig {
    constructor(D, weapons) {
      this.D = HN.completeDims(D);
      this.weapons = weapons || {}; // { R: {...}, L: {...} }
      this.root = new T.Group();
      this.root.name = 'rigRoot';
      this.bones = {}; this.off = {};
      const o = this.off;
      o.hips = new T.Vector3(0, D.hipY, 0);
      o.spine = new T.Vector3(0, D.spine, 0);
      o.chest = new T.Vector3(0, D.chest, 0);
      o.neck = new T.Vector3(0, D.neck, D.neckZ || 0);
      o.head = new T.Vector3(0, D.headY, 0.005);
      for (const s of [1, -1]) {
        const k = s > 0 ? 'L' : 'R';
        o['clav' + k] = new T.Vector3(s * D.clavX, D.clavY, D.clavZ);
        o['arm' + k] = new T.Vector3(s * (D.shoulderX - D.clavX), -0.005, -0.012);
        o['fore' + k] = new T.Vector3(0, -D.upperArm, 0);
        o['hand' + k] = new T.Vector3(0, -D.foreArm, 0);
        o['thigh' + k] = new T.Vector3(s * D.hipW, -D.hipDrop, 0);
        o['shin' + k] = new T.Vector3(0, -D.thigh, 0);
        o['foot' + k] = new T.Vector3(0, -D.shin, 0);
      }
      for (const n of BONES) {
        const b = new T.Bone(); b.name = n; b.position.copy(o[n]); this.bones[n] = b;
      }
      for (const n of BONES) { const p = PARENT[n]; (p ? this.bones[p] : this.root).add(this.bones[n]); }
      this.wq = {}; this.wp = {};
      for (const n of BONES) { this.wq[n] = Q(); this.wp[n] = V(); }
      // 当たり判定・演出に使う点（リグ空間）
      this.J = {
        head: V(), neck: V(), chestTop: V(), pelvis: V(), belly: V(),
        hipL: V(), hipR: V(), kneeL: V(), kneeR: V(), ankleL: V(), ankleR: V(),
        shL: V(), shR: V(), elL: V(), elR: V(), wrL: V(), wrR: V(),
        gripR: V(), gripL: V(), bladeR: V(), bladeL: V(), // 刃の向き（単位）
        toeL: V(), toeR: V(),
      };
      this.handQ = { L: Q(), R: Q() };
      this.lookTarget = null; // リグ空間
      this.groundFeet = { L: false, R: false };
    }

    // ---- 姿勢を適用 ----
    // P: Float32Array（姿勢）, feet: 足の接地点はリグ空間に変換済みのものを渡す
    //   feetRig = { L: {p:Vector3, yaw:rad, pitch:rad}, R: {...} }
    apply(P, feetRig) {
      const D = this.D, o = this.off, wq = this.wq, wp = this.wp, J = this.J;
      // 1) 腰
      const hip = wp.hips.set(-P[L.hip], o.hips.y + P[L.hip + 1], P[L.hip + 2]);
      HN.quatPYR(P[L.hipR], P[L.hipR + 1], P[L.hipR + 2], wq.hips);
      // 足首の目標
      const ank = { L: tv[0], R: tv[1] };
      for (const k of ['L', 'R']) {
        const f = feetRig[k];
        // 足首 = 母指球 + 回転(0, ankleH, -ballFwd)
        const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw);
        const cp = Math.cos(f.pitch), sp = Math.sin(f.pitch);
        // 足のローカル (0, ankleH, -ballFwd) を pitch（X軸）→ yaw（Y軸）で回す
        const ly = D.ankleH * cp + D.ballFwd * sp; // y' = y cos - z sin（z=-ballFwd）
        const lz = D.ankleH * sp - D.ballFwd * cp; // z' = y sin + z cos
        const bx = f.p.x + sy * D.ballFwd, bz = f.p.z + cy * D.ballFwd;
        ank[k].set(bx + sy * lz, f.p.y + ly, bz + cy * lz);
      }
      // 脚が届かないなら腰を落とす
      const maxLeg = (D.thigh + D.shin) * 0.985;
      let drop = 0;
      for (const k of ['L', 'R']) {
        const jp = tv[2].copy(o['thigh' + k]).applyQuaternion(wq.hips).add(hip);
        const dx = ank[k].x - jp.x, dz = ank[k].z - jp.z;
        const hz = Math.sqrt(dx * dx + dz * dz);
        const v = hz < maxLeg ? Math.sqrt(maxLeg * maxLeg - hz * hz) : maxLeg * 0.25;
        const need = jp.y - (ank[k].y + v);
        if (need > drop) drop = need;
      }
      drop = Math.min(drop, this.maxDrop === undefined ? 0.3 : this.maxDrop);
      hip.y -= drop;
      this.hipDrop = drop;

      // 2) 背骨・胸
      HN.quatPYR(P[L.spine], P[L.spine + 1], P[L.spine + 2], tq[0]);
      wq.spine.multiplyQuaternions(wq.hips, tq[0]);
      wp.spine.copy(o.spine).applyQuaternion(wq.hips).add(hip);
      HN.quatPYR(P[L.chest], P[L.chest + 1], P[L.chest + 2], tq[0]);
      wq.chest.multiplyQuaternions(wq.spine, tq[0]);
      wp.chest.copy(o.chest).applyQuaternion(wq.spine).add(wp.spine);

      // 3) 首・頭（相手を見る）
      wp.neck.copy(o.neck).applyQuaternion(wq.chest).add(wp.chest);
      let lp = 0, lw = 0;
      const lookW = P[L.look];
      if (this.lookTarget && lookW > 0) {
        const v = tv[3].subVectors(this.lookTarget, wp.neck).applyQuaternion(tq[1].copy(wq.chest).invert());
        lw = Math.atan2(-v.x, v.z) / HN.DEG;
        lp = -Math.atan2(v.y - 0.12, Math.sqrt(v.x * v.x + v.z * v.z)) / HN.DEG;
        lw = HN.clamp(lw, -75, 75) * lookW; lp = HN.clamp(lp, -35, 35) * lookW;
      }
      const hp = lp + P[L.head], hw = lw + P[L.head + 1], hr = P[L.head + 2];
      HN.quatPYR(hp * 0.4, hw * 0.45, hr * 0.4, tq[0]);
      wq.neck.multiplyQuaternions(wq.chest, tq[0]);
      wp.head.copy(o.head).applyQuaternion(wq.neck).add(wp.neck);
      HN.quatPYR(hp * 0.6, hw * 0.55, hr * 0.6, tq[0]);
      wq.head.multiplyQuaternions(wq.neck, tq[0]);

      // 4) 鎖骨・肩
      for (const k of ['L', 'R']) {
        wq['clav' + k].copy(wq.chest);
        wp['clav' + k].copy(o['clav' + k]).applyQuaternion(wq.chest).add(wp.chest);
        wp['arm' + k].copy(o['arm' + k]).applyQuaternion(wq.chest).add(wp['clav' + k]);
      }
      // 肩をすくめる（握りが肩より高いと少し上がる）
      const pivR = D.pivot === 'C' ? tv[4].addVectors(wp.armL, wp.armR).multiplyScalar(0.5) : tv[4].copy(wp.armR);
      const gripR = J.gripR.copy(pivR).add(HN.sph(P[L.hR], P[L.hR + 1], P[L.hR + 2], tv[5]));
      const B = HN.dirFromAE(P[L.bR], P[L.bR + 1], J.bladeR);
      this._handFrame(B, P, L.eR, this.handQ.R);
      // 左手
      const wL = HN.clamp(P[L.wL], 0, 1);
      const gripL = J.gripL;
      const BL = J.bladeL;
      if (wL < 1) {
        gripL.copy(wp.armL).add(HN.sph(P[L.hL], P[L.hL + 1], P[L.hL + 2], tv[6]));
        HN.dirFromAE(P[L.bL], P[L.bL + 1], BL);
        this._handFrame(BL, P, L.eL, this.handQ.L);
      }
      if (wL > 0) {
        tv[7].copy(gripR).addScaledVector(B, -P[L.gl]);
        if (wL >= 1) { gripL.copy(tv[7]); this.handQ.L.copy(this.handQ.R); BL.copy(B); }
        else {
          gripL.lerp(tv[7], wL); this.handQ.L.slerp(this.handQ.R, wL);
          BL.lerp(B, wL).normalize();
        }
      }
      this._shrug('R', gripR); this._shrug('L', gripL);

      // 5) 腕の IK
      for (const k of ['R', 'L']) {
        const s = k === 'L' ? 1 : -1;
        const hq = this.handQ[k];
        const go = tv[8].set(s * -D.gripX, -D.gripY, D.gripZ).applyQuaternion(hq);
        const wrist = tv[9].copy(k === 'R' ? gripR : gripL).sub(go);
        const pk = k === 'R' ? L.pR : L.pL;
        const pole = tv[10].set(-P[pk], P[pk + 1], P[pk + 2]);
        if (pole.lengthSq() < 1e-6) pole.set(-s * -0.5, -0.6, -0.6);
        const end = ik2(wp['arm' + k], wrist, D.upperArm, D.foreArm, pole, true, wp['fore' + k], wq['arm' + k], wq['fore' + k]);
        wp['hand' + k].copy(end);
        // 手の向き：前腕との角度を少し和らげる（手首が折れすぎないように）
        wq['hand' + k].copy(hq);
        J['wr' + k].copy(end);
        J['el' + k].copy(wp['fore' + k]);
        J['sh' + k].copy(wp['arm' + k]);
      }
      // 握りの実位置（腕が伸びきったときのずれを反映）
      for (const k of ['R', 'L']) {
        const s = k === 'L' ? 1 : -1;
        const go = tv[8].set(s * -D.gripX, -D.gripY, D.gripZ).applyQuaternion(wq['hand' + k]);
        J['grip' + k].copy(wp['hand' + k]).add(go);
      }
      if (wL >= 1) {
        // 両手持ちは右手の握りを基準にする（左手は追従）
      }

      // 6) 脚の IK
      for (const k of ['L', 'R']) {
        const s = k === 'L' ? 1 : -1;
        const f = feetRig[k];
        const jp = tv[11].copy(o['thigh' + k]).applyQuaternion(wq.hips).add(hip);
        const pole = tv[12].set(Math.sin(f.yaw) + s * 0.18, 0.0, Math.cos(f.yaw));
        // 腰のひねりにも少し追従
        const end = ik2(jp, ank[k], D.thigh, D.shin, pole, false, wp['shin' + k], wq['thigh' + k], wq['shin' + k]);
        wp['thigh' + k].copy(jp);
        wp['foot' + k].copy(end);
        HN.quatPYR(0, 0, 0, wq['foot' + k]);
        tq[2].setFromAxisAngle(tv[13].set(0, 1, 0), f.yaw);
        tq[3].setFromAxisAngle(tv[13].set(1, 0, 0), f.pitch);
        wq['foot' + k].multiplyQuaternions(tq[2], tq[3]);
        J['hip' + k].copy(jp); J['knee' + k].copy(wp['shin' + k]); J['ankle' + k].copy(end);
        J['toe' + k].set(0, -D.ankleH + 0.02, D.ballFwd + 0.06).applyQuaternion(wq['foot' + k]).add(end);
        this.groundFeet[k] = f.p.y < 0.015;
      }

      // 7) ローカル回転へ
      const b = this.bones;
      b.hips.position.copy(hip);
      for (const n of BONES) {
        const p = PARENT[n];
        if (!p) { b[n].quaternion.copy(wq[n]); continue; }
        tq[4].copy(wq[p]).invert();
        b[n].quaternion.multiplyQuaternions(tq[4], wq[n]);
      }
      // 鎖骨の位置（すくめ分）
      for (const k of ['L', 'R']) {
        // 鎖骨は回転で表現済み
      }

      // 判定用の点
      J.head.set(0, D.headC, 0.015).applyQuaternion(wq.head).add(wp.head);
      J.neck.copy(wp.neck);
      J.chestTop.set(0, D.neck * 0.6, 0).applyQuaternion(wq.chest).add(wp.chest);
      J.pelvis.copy(hip);
      J.belly.copy(wp.spine);
      J.bladeR.copy(B);
      if (wL < 1 && wL <= 0) J.bladeL.copy(BL);
    }

    _handFrame(B, P, ei, outQ) {
      const E = tv[14].set(-P[ei], P[ei + 1], P[ei + 2]);
      E.addScaledVector(B, -E.dot(B));
      if (E.lengthSq() < 1e-6) {
        // ヒントが刃と平行：下向きか前向きで代用
        E.set(0, -1, 0).addScaledVector(B, B.y);
        if (E.lengthSq() < 1e-6) E.set(0, 0, 1).addScaledVector(B, -B.z);
      }
      E.normalize();
      const y = tv[15].copy(E).negate();
      const x = _x.crossVectors(y, B);
      HN.quatFromBasis(x, y, B, outQ);
    }

    _shrug(k, grip) {
      const D = this.D, wp = this.wp, wq = this.wq;
      const sh = wp['arm' + k];
      const up = grip.y - sh.y;
      if (up <= 0.0) return;
      const s = k === 'L' ? 1 : -1;
      const ang = HN.clamp(up / D.armLen, 0, 1) * 16 * HN.DEG;
      // 鎖骨を前後軸まわりに回して肩を上げる
      const lq = tq[5].setFromAxisAngle(tv[13].set(0, 0, 1), s * ang);
      wq['clav' + k].multiplyQuaternions(wq.chest, lq);
      wp['arm' + k].copy(this.off['arm' + k]).applyQuaternion(wq['clav' + k]).add(wp['clav' + k]);
    }

    // 静止姿勢へ（メッシュを骨に結びつける前に）
    toRest() {
      this.root.position.set(0, 0, 0); this.root.rotation.set(0, 0, 0);
      for (const n of BONES) { this.bones[n].position.copy(this.off[n]); this.bones[n].quaternion.identity(); }
      this.root.updateMatrixWorld(true);
    }

    // 刃の線分（リグ空間）: 武器定義の hitFrom..hitTo
    blade(k, outA, outB) {
      const w = this.weapons[k];
      if (!w) return false;
      const g = this.J['grip' + k], d = this.J['blade' + k];
      outA.copy(g).addScaledVector(d, w.hitFrom);
      outB.copy(g).addScaledVector(d, w.hitTo);
      return true;
    }
  }
  HN.Rig = Rig;

  // リグ空間 → ワールド
  HN.rigToWorld = function (v, pos, yaw, out) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    return out.set(pos.x + v.x * c + v.z * s, v.y, pos.z - v.x * s + v.z * c);
  };
  // ワールド → リグ空間
  HN.worldToRig = function (v, pos, yaw, out) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const dx = v.x - pos.x, dz = v.z - pos.z;
    return out.set(dx * c - dz * s, v.y, dx * s + dz * c);
  };
})(typeof window !== 'undefined' ? window : globalThis);
