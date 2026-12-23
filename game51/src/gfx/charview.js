// 1人分の見た目：モデル・骨格・揺れもの・表情をまとめ、制御値を受け取って描画用の骨へ書き込む
import * as THREE from 'three';
import { loadModel, RigSkeleton } from './model.js'; import { charMaterial, eyeMaterial } from './charmat.js'; import { facePaint } from './facepaint.js'; import { Dyn } from './dyn.js';
import { Rig } from '../pose.js'; import { DEG, vadd, vsub, qrot, qmul, qinv, qaxis, qypr, clamp, lerp } from '../math.js';
const cache = {};
export const loadCharData = who => cache[who] ??= loadModel(who);
export class CharView {
  static async create(who, opt = {}) { return new CharView(who, await loadCharData(who), opt); }
  constructor(who, M, { fade = false } = {}) {
    const F = M.json; this.who = who; this.M = M; this.J = F; this.sk = new RigSkeleton(F); this.rig = new Rig(who); this.dyn = new Dyn(F, this.rig.D); this.grp = new THREE.Group(); this.meshes = {}; this.ix = Object.fromEntries(F.bones.map((b, i) => [b.n, i])); this.nb = this.rig.n;
    this.P = F.bones.map(b => b.r.slice()); this.Q = F.bones.map(() => [0, 0, 0, 1]); this.visor = 0; this.t = Math.random() * 10; this.blink = 0; this.nextBlink = 1.5; this.eye = [0, 0]; this.sac = [0, 0]; this.nextSac = 0.4; this.face = {}; this.u = { crack: { value: 0 }, flash: { value: 0 }, flashC: { value: new THREE.Color(1, 1, 1) }, ember: { value: 1 }, wEmber: { value: 0.25 }, fade: { value: 1 }, glow: { value: 0 }, headRot: { value: new THREE.Matrix3() } };
    const own = o => ({ uCrack: this.u.crack, uFlash: this.u.flash, uFlashC: this.u.flashC, uEmber: this.u.ember, uFade: this.u.fade, ...o }), eyeC = n => { const r = F.bones[this.ix[n]].r; return { value: new THREE.Vector4(r[0], r[1], r[2], F.eye.R) }; };
    const mats = {
      face: () => charMaterial('face', own({ uPaint: { value: facePaint(who, F.face) }, uHeadO: { value: new THREE.Vector4(...F.headO, F.headS) }, uAge: { value: 0 } })), hair: () => charMaterial('hair', own({ uHairTip: { value: new THREE.Color(...F.hairTip) }, uTipY: { value: F.tipY } })), body: () => charMaterial('body', own({})), weapon: () => charMaterial('body', own({ uEmber: this.u.wEmber, uCrack: { value: 0 } })),
      eyes: () => eyeMaterial({ uEyeL: eyeC('eyeL'), uEyeR: eyeC('eyeR'), uIris: { value: new THREE.Color(...(F.iris || [0.012, 0.13, 0.15])) }, uIris2: { value: new THREE.Color(...(F.iris2 || [0.09, 0.5, 0.42])) }, uIrisR: { value: F.eye.R * (F.irisK || 0.455) }, uGlow: this.u.glow, uPupil: { value: 0.38 }, uHeadRot: this.u.headRot }) };
    for (const g in M.geos) { const mat = mats[g](); if (fade && g !== 'eyes') mat.defines.DITHER = 1; const m = new THREE.SkinnedMesh(M.geos[g], mat); m.bind(this.sk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = g !== 'eyes'; m.receiveShadow = true; m.matrixAutoUpdate = false; const ud = M.geos[g].userData; if (ud.lod) { m.onBeforeShadow = () => { m.geometry.index = ud.lod; }; m.onAfterShadow = () => { m.geometry.index = m.coarse ? ud.lod : ud.full; }; } /* 影は粗い面で描く */ this.grp.add(m); this.meshes[g] = m; }
    this.mk = M.geos.face.userData.morphs; this.setMorph({}); this.lastRoot = null;
  }
  // 低画質では髪と体も粗い面で描く（顔はそのまま）
  setCoarse(v) { for (const g of ['hair', 'body', 'weapon']) { const m = this.meshes[g], ud = m && m.geometry.userData; if (ud && ud.lod) { m.coarse = v; m.geometry.index = v ? ud.lod : ud.full; } } }
  setMorph(w) { const inf = this.meshes.face.morphTargetInfluences; this.mk.forEach((n, i) => { inf[i] = w[n] ?? 0; }); }
  // c: 制御値, root: {x,y,z,yaw}, look: 見る点（ワールド）, dt: 揺れものと表情の時間
  apply(c, root, look, dt, { face, visor = 0, calm = 0, floor = 0, eyeW = 1, snap = false } = {}) {
    const ry = qaxis([0, 1, 0], root.yaw), T = [root.x, root.y || 0, root.z], irot = qinv(ry), lk = look ? qrot(irot, vsub(look, T)) : null; this.t += dt; if (snap) { this.rig.sw.L = this.rig.sw.R = null; }
    const R = this.rig.full(c, lk, Math.max(0.0, dt * 60)), P = this.P, Q = this.Q; for (let i = 0; i < this.nb; i++) { P[i] = vadd(T, qrot(ry, R.P[i])); Q[i] = qmul(ry, R.Q[i]); }
    const w = this.ix.wpn; P[w] = vadd(T, qrot(ry, R.W.p)); Q[w] = qmul(ry, R.W.q);
    const hd = this.ix.head; if (this.ix.visor !== undefined) { const v = this.ix.visor; this.visor = visor; P[v] = vadd(P[hd], qrot(Q[hd], vsub(this.J.bones[v].r, this.J.bones[hd].r))); Q[v] = qmul(Q[hd], qaxis([1, 0, 0], -visor * 74 * DEG)); }
    for (const n of ['eyeL', 'eyeR']) { const e = this.ix[n]; P[e] = vadd(P[hd], qrot(Q[hd], vsub(this.J.bones[e].r, this.J.bones[hd].r))); } // 眼の中心はモデルに焼いた位置を使う
    // 目：相手を追い、ときどき細かく動く
    let ey = 0, ep = 0; if (look && eyeW > 0) { const e = vadd(P[hd], qrot(Q[hd], [0, 0.08, 0.06])), d = qrot(qinv(Q[hd]), vsub(look, e)); ey = clamp(Math.atan2(d[0], d[2]) / DEG, -26, 26) * eyeW; ep = clamp(-Math.atan2(d[1], Math.hypot(d[0], d[2])) / DEG, -14, 14) * eyeW; }
    this.nextSac -= dt; if (this.nextSac < 0) { this.nextSac = 0.3 + Math.random() * 1.2; this.sac = [(Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2]; } const kk = dt > 0 ? 1 - Math.exp(-dt * 28) : 0; if (snap) { this.eye = [ey, ep]; } this.eye[0] += (ey + this.sac[0] - this.eye[0]) * kk; this.eye[1] += (ep + this.sac[1] - this.eye[1]) * kk;
    const eq = qmul(Q[hd], qypr(this.eye[0], this.eye[1], 0)); Q[this.ix.eyeL] = Q[this.ix.eyeR] = eq; const X = qrot(eq, [1, 0, 0]), Y = qrot(eq, [0, 1, 0]), Z = qrot(eq, [0, 0, 1]); this.u.headRot.value.set(X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]);
    if (snap) this.dyn.reset(); this.dyn.step(P, Q, dt, floor, calm); for (let i = 0; i < P.length; i++) this.sk.set(i, P[i], Q[i]);
    // 表情
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink = 1; this.nextBlink = 1.8 + Math.random() * 3.2; } this.blink = Math.max(0, this.blink - dt * 7.5); const bl = this.blink > 0 ? Math.sin(Math.min(1, this.blink) * Math.PI) : 0; const tgt = { shut: 1, ...(face || {}) }, f = this.face, kf = snap ? 1 : 1 - Math.exp(-dt * 16);
    for (const n of this.mk) f[n] = lerp(f[n] ?? (n === 'shut' ? 1 : 0), tgt[n] ?? 0, kf); const o = { ...f }; const b = Math.max(bl, tgt.blink ?? 0); o.blinkL = Math.max(o.blinkL || 0, b); o.blinkR = Math.max(o.blinkR || 0, b); this.setMorph(o);
  }
  // 武器の線分（ワールド）
  blade() { const w = this.ix.wpn, W = this.J.weapon; return [vadd(this.P[w], qrot(this.Q[w], [0, W.base, 0])), vadd(this.P[w], qrot(this.Q[w], [0, W.tip, 0]))]; }
  bone(n) { return this.P[this.ix[n]]; }
  headPos() { const i = this.ix.head; return vadd(this.P[i], qrot(this.Q[i], [0, this.rig.D.headO[1] - this.rig.D.head[1], 0])); }
}
