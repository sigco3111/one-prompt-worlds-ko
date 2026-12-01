/*
 * 刃鳴 HANARI — 揺れもの（髪・鉢巻・布の尾）
 * 骨の鎖を、重力・減衰・元の形へ戻ろうとする力・長さの拘束で動かす（描画専用）。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE, M = HN.Mesh;
  const V = () => new T.Vector3();

  // ModelBuilder に鎖を足す
  M.ModelBuilder.prototype.addChain = function (name, parent, pts, opt) {
    opt = opt || {};
    this.extraBones = this.extraBones || [];
    this.chains = this.chains || [];
    const P = pts.map((p) => (p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2])));
    const bones = [];
    let prevBone = this.rig.bones[parent], prevPos = this.rest[parent].clone();
    for (let i = 0; i < P.length; i++) {
      const b = new T.Bone(); b.name = name + i;
      b.position.copy(P[i]).sub(prevPos);
      prevBone.add(b);
      this.boneIndex[b.name] = HN.BONES.length + this.extraBones.length;
      this.extraBones.push(b);
      this.rest[b.name] = P[i].clone();
      bones.push(b);
      prevBone = b; prevPos = P[i];
    }
    const ch = { name, parent, pts: P, bones, stiff: opt.stiff === undefined ? 0.08 : opt.stiff, damp: opt.damp === undefined ? 0.88 : opt.damp, grav: opt.grav === undefined ? 1 : opt.grav, tipLen: opt.tip || (P.length > 1 ? P[P.length - 1].distanceTo(P[P.length - 2]) : 0.1), collide: opt.collide || null };
    this.chains.push(ch);
    return ch;
  };
  // 鎖に沿った重み（いちばん近い区間の骨へ、次の骨と混ぜる）
  M.ModelBuilder.prototype.chainWeight = function (name, rootBone, rootLen) {
    const ch = this.chains.find((c) => c.name === name);
    const P = ch.pts;
    const tip = P[P.length - 1].clone().add(P[P.length - 1].clone().sub(P[P.length - 2] || P[0]).setLength(ch.tipLen));
    const pts = P.concat([tip]);
    return (p) => {
      let best = 0, bd = 1e9, bt = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const ab = b.clone().sub(a);
        const t = HN.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
        const d = a.clone().addScaledVector(ab, t).distanceTo(p);
        if (d < bd) { bd = d; best = i; bt = t; }
      }
      // 根元は親の骨にも少し残す
      if (best === 0 && rootBone && bt < (rootLen || 0.3)) {
        const k = bt / (rootLen || 0.3);
        return [[rootBone, 1 - k], [name + '0', k]];
      }
      const i0 = Math.min(best, P.length - 1), i1 = Math.min(best + 1, P.length - 1);
      return [[name + i0, 1 - bt * 0.5], [name + i1, bt * 0.5]];
    };
  };
  // build を拡張：追加の骨も骨格に入れる
  const baseBuild = M.ModelBuilder.prototype.build;
  M.ModelBuilder.prototype.build = function (materials) {
    if (!this.extraBones || !this.extraBones.length) return baseBuild.call(this, materials);
    const rig = this.rig;
    const keep = { p: rig.root.position.clone(), r: rig.root.rotation.y, q: HN.BONES.map((n) => rig.bones[n].quaternion.clone()), hp: rig.bones.hips.position.clone() };
    rig.toRest();
    for (const b of this.extraBones) b.quaternion.identity();
    rig.root.updateMatrixWorld(true);
    const skeleton = new T.Skeleton(HN.BONES.map((b) => rig.bones[b]).concat(this.extraBones));
    const meshes = [];
    for (const name in this.buckets) {
      const list = this.buckets[name].map((g) => {
        for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight', 'uv'].includes(a)) g.deleteAttribute(a);
        if (!g.attributes.normal) g.computeVertexNormals();
        return g;
      });
      const merged = T.BufferGeometryUtils.mergeGeometries(list, false);
      const sm = new T.SkinnedMesh(merged, materials[name] || materials.cloth);
      sm.name = name; sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
      rig.root.add(sm);
      sm.bind(skeleton);
      meshes.push(sm);
    }
    this.skeleton = skeleton;
    rig.root.position.copy(keep.p); rig.root.rotation.y = keep.r;
    HN.BONES.forEach((n, i) => rig.bones[n].quaternion.copy(keep.q[i]));
    rig.bones.hips.position.copy(keep.hp);
    rig.root.updateMatrixWorld(true);
    meshes.springs = new HN.Springs(this.chains, rig);
    return meshes;
  };

  // ---- 揺れの計算 ----
  class Springs {
    constructor(chains, rig) {
      this.rig = rig;
      this.chains = chains.map((c) => {
        const n = c.bones.length;
        // 点：骨の根元 n 個＋先端 1 個
        const restLocal = [];
        for (let i = 1; i < n; i++) restLocal.push(c.bones[i].position.clone());
        const lastDir = c.bones[n - 1].position.clone();
        const tipLocal = (n > 1 ? c.pts[n - 1].clone().sub(c.pts[n - 2]) : new T.Vector3(0, -1, 0)).setLength(c.tipLen);
        restLocal.push(tipLocal);
        return Object.assign({}, c, { n, restLocal, p: [], q: [], init: false, len: restLocal.map((v) => v.length()) });
      });
    }
    reset() { for (const c of this.chains) c.init = false; }
    update(dt, f) {
      dt = Math.min(dt, 1 / 30);
      const g = -9.8 * dt * dt;
      const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), inv = new T.Quaternion(), dir = V(), rest = V();
      for (const c of this.chains) {
        // 根元の骨（親に固定）
        c.bones[0].quaternion.identity();
        c.bones[0].updateMatrixWorld(true);
        const root = V().setFromMatrixPosition(c.bones[0].matrixWorld);
        // 剛体として置いたときの位置（目標）
        const targets = [];
        {
          let m = c.bones[0].matrixWorld.clone();
          const parentQ = new T.Quaternion().setFromRotationMatrix(m);
          let pos = root.clone();
          for (let i = 0; i < c.n; i++) { pos = pos.clone().add(c.restLocal[i].clone().applyQuaternion(parentQ)); targets.push(pos); }
        }
        if (!c.init) { c.p = targets.map((t) => t.clone()); c.q = targets.map((t) => t.clone()); c.init = true; }
        // 動かす
        for (let i = 0; i < c.n; i++) {
          const p = c.p[i], q = c.q[i];
          const vx = (p.x - q.x) * c.damp, vy = (p.y - q.y) * c.damp, vz = (p.z - q.z) * c.damp;
          q.copy(p);
          p.x += vx; p.y += vy + g * c.grav; p.z += vz;
          p.lerp(targets[i], c.stiff);
        }
        // 長さを保つ
        for (let k = 0; k < 2; k++) {
          let prev = root;
          for (let i = 0; i < c.n; i++) {
            dir.subVectors(c.p[i], prev);
            const d = dir.length() || 1e-6;
            c.p[i].copy(prev).addScaledVector(dir, c.len[i] / d);
            // 体にめり込まない（頭・胸の球）
            if (c.collide) for (const col of c.collide) {
              const center = HN.rigToWorld(this.rig.J[col.j], f.pos, f.yaw, V()); center.y = this.rig.J[col.j].y + (col.dy || 0) + f.y;
              const off = V().subVectors(c.p[i], center);
              const dd = off.length();
              if (dd < col.r) c.p[i].copy(center).addScaledVector(off, col.r / (dd || 1e-6));
            }
            prev = c.p[i];
          }
        }
        // 骨を向ける
        let prev = root;
        for (let i = 0; i < c.n; i++) {
          const b = c.bones[i];
          const parentWorldQ = new T.Quaternion();
          b.parent.getWorldQuaternion(parentWorldQ);
          inv.copy(parentWorldQ).invert();
          dir.subVectors(c.p[i], prev).applyQuaternion(inv).normalize();
          rest.copy(c.restLocal[i]).normalize();
          b.quaternion.setFromUnitVectors(rest, dir);
          // 次の骨の位置は親（この骨）の回転で決まるので、毎回更新
          b.updateMatrixWorld(true);
          // 実際の次の点を骨の向きに合わせる
          prev = V().setFromMatrixPosition(i + 1 < c.n ? c.bones[i + 1].matrixWorld : b.matrixWorld).add(i + 1 < c.n ? V() : c.restLocal[i].clone().applyQuaternion(b.getWorldQuaternion(new T.Quaternion())));
        }
      }
    }
  }
  HN.Springs = Springs;
})(typeof window !== 'undefined' ? window : globalThis);
