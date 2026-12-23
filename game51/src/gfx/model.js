// 焼き込んだモデル（deflate + base64）を読み込み、three.js のジオメトリへ
import * as THREE from 'three';
async function inflate(b64) {
  const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
  const s = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Response(s).arrayBuffer();
}
export async function loadModel(name) {
  const src = window.__KT_MODELS[name], J = src.json, buf = await inflate(src.b64); src.b64 = null;
  const geos = {};
  for (const g in J.meshes) {
    const m = J.meshes[g], n = m.n, G = new THREE.BufferGeometry(), bb = m.bb;
    const P = new Uint16Array(buf, m.pos, n * 3), F = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { const c = i % 3; F[i] = bb[c] + (bb[c + 3] - bb[c]) * P[i] / 65535; }
    G.setAttribute('position', new THREE.BufferAttribute(F, 3));
    G.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(buf, m.nrm, n * 3), 3, true));
    G.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(buf, m.col, n * 4), 4, true));
    G.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(buf, m.mat, n * 4), 4, true));
    const T = new Int16Array(buf, m.trim, n * 2), TF = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) TF[i] = T[i] / 20000; G.setAttribute('aTrim', new THREE.BufferAttribute(TF, 2));
    G.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, m.si, n * 4), 4));
    G.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, m.sw, n * 4), 4, true));
    if (m.tan !== undefined) G.setAttribute('aTan', new THREE.BufferAttribute(new Int8Array(buf, m.tan, n * 4), 4, true));
    G.setIndex(new THREE.BufferAttribute(m.i32 ? new Uint32Array(buf, m.idx, m.ni) : new Uint16Array(buf, m.idx, m.ni), 1));
    if (m.lod !== undefined) G.userData.lod = new THREE.BufferAttribute(m.i32 ? new Uint32Array(buf, m.lod, m.nl) : new Uint16Array(buf, m.lod, m.nl), 1); G.userData.full = G.index;
    const mk = Object.keys(m.morph);
    if (mk.length) {
      G.morphTargetsRelative = true; G.morphAttributes.position = mk.map(k => { const q = m.morph[k], a = new Int16Array(buf, q.o, n * 3), f = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) f[i] = a[i] / 32767 * q.s; const at = new THREE.BufferAttribute(f, 3); at.name = k; return at; });
      G.userData.morphs = mk;
      // 変形後の法線差分も作る
      G.morphAttributes.normal = G.morphAttributes.position.map(at => morphNormals(G, at));
    }
    G.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3); geos[g] = G;
  }
  return { json: J, geos };
}
function morphNormals(G, at) {
  const n = at.count, idx = G.index.array, P = G.attributes.position.array, D = at.array, A = new Float32Array(n * 3), B = new Float32Array(n * 3);
  const acc = (o, X) => { for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; const ux = X(b) - X(a), uy = X(b + 1) - X(a + 1), uz = X(b + 2) - X(a + 2), vx = X(c) - X(a), vy = X(c + 1) - X(a + 1), vz = X(c + 2) - X(a + 2); const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { o[q] += nx; o[q + 1] += ny; o[q + 2] += nz; } } for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(o[i], o[i + 1], o[i + 2]) || 1; o[i] /= l; o[i + 1] /= l; o[i + 2] /= l; } };
  acc(A, i => P[i]); acc(B, i => P[i] + D[i]); const R = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) R[i] = B[i] - A[i]; return new THREE.BufferAttribute(R, 3);
}
// three.js のシーングラフを通さず、ワールド行列を直接書き込む骨格
export class RigSkeleton extends THREE.Skeleton {
  constructor(json) {
    super(json.bones.map(() => new THREE.Bone()), json.bones.map(() => new THREE.Matrix4())); this.rest = json.bones.map(b => b.r); this.n = json.bones.length; this.identity(); this.computeBoneTexture();
  }
  identity() { for (let i = 0; i < this.n; i++) this.set(i, this.rest[i], [0, 0, 0, 1]); }
  set(i, p, q, s = 1) { // 位置とワールド回転 → 静止位置からの変換行列
    const m = this.boneMatrices, o = i * 16, x = q[0], y = q[1], z = q[2], w = q[3], r = this.rest[i];
    const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y + z * w), c = 2 * (x * z - y * w), d = 2 * (x * y - z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z + x * w), g = 2 * (x * z + y * w), h = 2 * (y * z - x * w), k = 1 - 2 * (x * x + y * y);
    m[o] = a * s; m[o + 1] = b * s; m[o + 2] = c * s; m[o + 3] = 0; m[o + 4] = d * s; m[o + 5] = e * s; m[o + 6] = f * s; m[o + 7] = 0; m[o + 8] = g * s; m[o + 9] = h * s; m[o + 10] = k * s; m[o + 11] = 0;
    m[o + 12] = p[0] - s * (a * r[0] + d * r[1] + g * r[2]); m[o + 13] = p[1] - s * (b * r[0] + e * r[1] + h * r[2]); m[o + 14] = p[2] - s * (c * r[0] + f * r[1] + k * r[2]); m[o + 15] = 1;
  }
  update() { if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
