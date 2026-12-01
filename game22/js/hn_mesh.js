/*
 * 刃鳴 HANARI — 形を作る道具（描画専用）
 * ・loft：高さごとの断面（楕円・角ばり・前後非対称）をつないだ筒
 * ・tube：曲線に沿った筒（髪の房・帯・紐）
 * ・ModelBuilder：部品を骨の静止位置へ置き、重みを付けて SkinnedMesh にまとめる
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const M = HN.Mesh = {};

  // ---- 断面をつないだ筒（Y方向） ----
  // rings: [{y, rx, rz, rzb(後ろの奥行き), cx, cz, sq(角ばり 2=楕円), tilt(前後の傾き)}]
  M.loft = function (rings, seg, opt) {
    opt = opt || {};
    seg = seg || 16;
    const pos = [], uv = [], idx = [];
    const nr = rings.length;
    for (let i = 0; i < nr; i++) {
      const r = rings[i];
      const sq = r.sq || 2;
      for (let j = 0; j <= seg; j++) {
        const th = (j / seg) * Math.PI * 2;
        const c = Math.cos(th), s = Math.sin(th);
        // 超楕円
        const ex = 2 / sq;
        const px = Math.sign(c) * Math.pow(Math.abs(c), ex);
        const pz = Math.sign(s) * Math.pow(Math.abs(s), ex);
        const rz = pz >= 0 ? (r.rz) : (r.rzb !== undefined ? r.rzb : r.rz);
        let x = (r.cx || 0) + px * r.rx;
        let z = (r.cz || 0) + pz * rz;
        let y = r.y + (r.tilt || 0) * z;
        if (r.fn) { const o = r.fn(th, x, y, z); x = o[0]; y = o[1]; z = o[2]; }
        pos.push(x, y, z);
        uv.push(j / seg, i / (nr - 1));
      }
    }
    const row = seg + 1;
    for (let i = 0; i < nr - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
      if (opt.flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
    // ふた
    const cap = (ri, down) => {
      const r = rings[ri];
      const ci = pos.length / 3;
      pos.push(r.cx || 0, r.y + (opt.capBulge ? (down ? -opt.capBulge : opt.capBulge) : 0), r.cz || 0);
      uv.push(0.5, ri / (nr - 1));
      for (let j = 0; j < seg; j++) {
        const a = ri * row + j, b = a + 1;
        if (down !== !!opt.flip) idx.push(ci, a, b); else idx.push(ci, b, a);
      }
    };
    if (opt.capBottom !== false) cap(0, true);
    if (opt.capTop !== false) cap(nr - 1, false);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  // 断面の補間で輪を増やす（なめらかな体のため）
  M.smoothRings = function (rings, sub) {
    sub = sub || 2;
    const out = [];
    const keys = ['y', 'rx', 'rz', 'rzb', 'cx', 'cz', 'sq', 'tilt'];
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i], b = rings[i + 1];
      const p0 = rings[Math.max(0, i - 1)], p3 = rings[Math.min(rings.length - 1, i + 2)];
      for (let s = 0; s < sub; s++) {
        const t = s / sub;
        const r = {};
        for (const k of keys) {
          const va = a[k], vb = b[k];
          if (va === undefined && vb === undefined) continue;
          const A = va !== undefined ? va : (k === 'rzb' ? a.rz : k === 'sq' ? 2 : 0);
          const B = vb !== undefined ? vb : (k === 'rzb' ? b.rz : k === 'sq' ? 2 : 0);
          const P0 = p0[k] !== undefined ? p0[k] : A, P3 = p3[k] !== undefined ? p3[k] : B;
          const t2 = t * t, t3 = t2 * t;
          r[k] = k === 'y' ? A + (B - A) * t : 0.5 * ((2 * A) + (-P0 + B) * t + (2 * P0 - 5 * A + 4 * B - P3) * t2 + (-P0 + 3 * A - 3 * B + P3) * t3);
        }
        if (a.fn) r.fn = a.fn;
        out.push(r);
      }
    }
    out.push(Object.assign({}, rings[rings.length - 1]));
    return out;
  };

  // ---- 曲線に沿った筒 ----
  // pts: Vector3[]（または [x,y,z]）, w: 幅の関数(t)→[半幅, 半厚], up: 最初の上向き
  M.tube = function (pts, wfn, seg, opt) {
    opt = opt || {};
    seg = seg || 8;
    pts = pts.map((p) => (p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2])));
    if (opt.spline !== false && pts.length >= 3) {
      const curve = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      pts = curve.getPoints(opt.samples || Math.max(8, pts.length * 4));
    }
    const n = pts.length;
    const tang = [], nor = [], bin = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      tang.push(new T.Vector3().subVectors(b, a).normalize());
    }
    let up = (opt.up || new T.Vector3(0, 0, 1)).clone();
    for (let i = 0; i < n; i++) {
      const t = tang[i];
      const nn = up.clone().addScaledVector(t, -up.dot(t));
      if (nn.lengthSq() < 1e-8) nn.set(1, 0, 0).addScaledVector(t, -t.x);
      nn.normalize();
      nor.push(nn);
      bin.push(new T.Vector3().crossVectors(t, nn));
      up = nn;
    }
    const pos = [], uv = [], idx = [];
    for (let i = 0; i < n; i++) {
      const tt = i / (n - 1);
      const w = wfn(tt);
      for (let j = 0; j <= seg; j++) {
        const th = (j / seg) * Math.PI * 2;
        const c = Math.cos(th), s = Math.sin(th);
        const p = pts[i].clone().addScaledVector(bin[i], c * w[0]).addScaledVector(nor[i], s * w[1]);
        pos.push(p.x, p.y, p.z);
        uv.push(j / seg, tt);
      }
    }
    const row = seg + 1;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    // 先端のふた
    for (const end of [0, n - 1]) {
      const ci = pos.length / 3;
      pos.push(pts[end].x, pts[end].y, pts[end].z); uv.push(0.5, end ? 1 : 0);
      for (let j = 0; j < seg; j++) {
        const a = end * row + j, b = a + 1;
        if (end === 0) idx.push(ci, a, b); else idx.push(ci, b, a);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  // 平たい帯（リボン・布の端）: pts に沿って、side 方向へ幅をとった板（厚みあり）
  M.ribbon = function (pts, side, wfn, thick, opt) {
    opt = opt || {};
    pts = pts.map((p) => (p.isVector3 ? p.clone() : new T.Vector3(p[0], p[1], p[2])));
    if (pts.length >= 3 && opt.spline !== false) pts = new T.CatmullRomCurve3(pts).getPoints(opt.samples || pts.length * 4);
    const sd = side.isVector3 ? side.clone().normalize() : new T.Vector3(side[0], side[1], side[2]).normalize();
    return M.tube(pts, (t) => [Math.max(0.001, thick), wfn(t)], 4, { spline: false, up: sd });
  };

  // 角の丸い箱
  M.rbox = function (w, h, d, r, seg) {
    seg = seg || 2;
    const g = new T.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
    const p = g.attributes.position;
    const v = new T.Vector3();
    const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = new T.Vector3(HN.clamp(v.x, -hw, hw), HN.clamp(v.y, -hh, hh), HN.clamp(v.z, -hd, hd));
      const dlt = v.clone().sub(c);
      if (dlt.lengthSq() > 0) dlt.normalize().multiplyScalar(r);
      p.setXYZ(i, c.x + dlt.x, c.y + dlt.y, c.z + dlt.z);
    }
    g.computeVertexNormals();
    return g;
  };

  M.ellip = function (rx, ry, rz, ws, hs, opt) {
    opt = opt || {};
    const g = new T.SphereGeometry(1, ws || 16, hs || 12, opt.phiStart || 0, opt.phiLen || Math.PI * 2, opt.thStart || 0, opt.thLen || Math.PI);
    g.scale(rx, ry, rz);
    return g;
  };

  // 頂点ごとの変形
  M.deform = function (g, fn) {
    const p = g.attributes.position;
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      fn(v, i);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  };

  M.xf = function (g, x, y, z, rx, ry, rz, sx, sy, sz) {
    const m = new T.Matrix4();
    const q = new T.Quaternion().setFromEuler(new T.Euler((rx || 0) * HN.DEG, (ry || 0) * HN.DEG, (rz || 0) * HN.DEG, 'XYZ'));
    m.compose(new T.Vector3(x || 0, y || 0, z || 0), q, new T.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
    g.applyMatrix4(m);
    return g;
  };

  // 鋭い角を残した法線（甲冑など）
  M.creased = function (g, angle) {
    return HN.THREE_UTILS().toCreasedNormals(g.index ? g.toNonIndexed() : g, (angle || 30) * HN.DEG);
  };
  HN.THREE_UTILS = () => T.BufferGeometryUtils;

  // ---- 部品を骨に結びつけて、まとめる ----
  class ModelBuilder {
    constructor(rig) {
      this.rig = rig;
      this.buckets = {};
      this.boneIndex = {};
      HN.BONES.forEach((n, i) => (this.boneIndex[n] = i));
      // 骨の静止位置（回転はすべて単位）
      this.rest = {};
      for (const n of HN.BONES) {
        let p = new T.Vector3(), c = n;
        while (c) { p.add(rig.off[c]); c = HN.PARENT[c]; }
        this.rest[n] = p;
      }
    }
    restOf(bone) { return this.rest[bone].clone(); }
    // geom：骨の静止座標系（bone）で作ったもの、または静止のリグ空間（bone 省略）
    // w：重み関数 (p:リグ空間) → [[骨名, 重み], ...]、省略時は bone に 100%
    add(bucket, geom, color, bone, w) {
      let g = geom.index ? geom.toNonIndexed() : geom.clone();
      if (bone) g.translate(this.rest[bone].x, this.rest[bone].y, this.rest[bone].z);
      const n = g.attributes.position.count;
      const col = new Float32Array(n * 3);
      const colFn = typeof color === 'function' ? color : null;
      const c = new T.Color(colFn || color === undefined ? 0xffffff : color);
      const vv = new T.Vector3();
      for (let i = 0; i < n; i++) {
        if (colFn) { vv.fromBufferAttribute(g.attributes.position, i); c.set(colFn(vv)); }
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      const v = new T.Vector3();
      const p = g.attributes.position;
      for (let i = 0; i < n; i++) {
        let list;
        if (w) { v.fromBufferAttribute(p, i); list = w(v); }
        else list = [[bone || 'hips', 1]];
        let tot = 0;
        for (let k = 0; k < 4; k++) {
          const e = list[k];
          if (!e) break;
          si[i * 4 + k] = this.boneIndex[e[0]];
          sw[i * 4 + k] = e[1]; tot += e[1];
        }
        if (tot > 0) for (let k = 0; k < 4; k++) sw[i * 4 + k] /= tot;
      }
      g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
      if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
      (this.buckets[bucket] = this.buckets[bucket] || []).push(g);
      return g;
    }
    build(materials) {
      const rig = this.rig;
      const keep = { p: rig.root.position.clone(), r: rig.root.rotation.y, q: HN.BONES.map((n) => rig.bones[n].quaternion.clone()), hp: rig.bones.hips.position.clone() };
      rig.toRest();
      const skeleton = new T.Skeleton(HN.BONES.map((b) => rig.bones[b]));
      const meshes = [];
      for (const name in this.buckets) {
        const list = this.buckets[name].map((g) => {
          // 属性をそろえる
          for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight', 'uv'].includes(a)) g.deleteAttribute(a);
          if (!g.attributes.normal) g.computeVertexNormals();
          return g;
        });
        const merged = T.BufferGeometryUtils.mergeGeometries(list, false);
        const mat = materials[name] || materials.cloth;
        const sm = new T.SkinnedMesh(merged, mat);
        sm.name = name;
        sm.castShadow = true; sm.receiveShadow = true;
        sm.frustumCulled = false;
        rig.root.add(sm);
        sm.bind(skeleton);
        meshes.push(sm);
      }
      this.skeleton = skeleton;
      rig.root.position.copy(keep.p); rig.root.rotation.y = keep.r;
      HN.BONES.forEach((n, i) => rig.bones[n].quaternion.copy(keep.q[i]));
      rig.bones.hips.position.copy(keep.hp);
      rig.root.updateMatrixWorld(true);
      return meshes;
    }
  }
  M.ModelBuilder = ModelBuilder;

  // ---- 重みの関数 ----
  // 縦に並んだ骨（上から順に）と関節の高さ（静止）で、なめらかに切り替える
  M.chainW = function (bones, joints, blend) {
    // bones: [上, 中, 下], joints: [上と中の境の高さ, 中と下の境の高さ]（上から下へ）
    return function (p) {
      const y = p.y;
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i], b = Array.isArray(blend) ? blend[i] : blend;
        if (y > j + b) return [[bones[i], 1]];
        if (y >= j - b) {
          const t = HN.smooth((j + b - y) / (2 * b));
          return [[bones[i], 1 - t], [bones[i + 1], t]];
        }
      }
      return [[bones[bones.length - 1], 1]];
    };
  };

  // ---- 色 ----
  M.shade = function (hex, k) {
    const c = new T.Color(hex);
    c.multiplyScalar(k);
    return c.getHex();
  };
  M.mixc = function (a, b, t) {
    const c = new T.Color(a).lerp(new T.Color(b), t);
    return c.getHex();
  };
})(typeof window !== 'undefined' ? window : globalThis);
