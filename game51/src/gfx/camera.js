// 戦闘カメラ：自機を常に画面左に置き、2人の線の真横から追う。演出用のカットもここで補間する
import * as THREE from 'three'; import { clamp, lerp, wrapPi, smoother } from '../math.js';
export class FightCam {
  constructor() { this.cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.08, 2000); this.yaw = 0; this.yv = 0; this.d = 5; this.mid = [0, 0]; this.h = 1.05; this.tr = 0; this.t = 0; this.punch = 0; this.pos = new THREE.Vector3(); this.tgt = new THREE.Vector3(); this.cut = null; this.k = 1; this.roll = 0; }
  // 2人の位置から基準のカメラを求める
  base(a, b, dt, snap) {
    const dx = b[0] - a[0], dz = b[2] - a[2], sep = Math.hypot(dx, dz) || 1, want = Math.atan2(-dz, dx); // 画面右＝自機→相手
    let e = wrapPi(want - this.yaw); if (snap) { this.yaw = want; this.yv = 0; e = 0; } const w = 5.2; this.yv += (e * w * w - 2 * w * this.yv) * dt; this.yaw += this.yv * dt;
    const f = snap ? 1 : 1 - Math.exp(-dt * 7), up = Math.max(0, a[1], b[1]), low = Math.min(0, a[1], b[1]); this.mid[0] = lerp(this.mid[0], (a[0] + b[0]) / 2, f); this.mid[1] = lerp(this.mid[1], (a[2] + b[2]) / 2, f); const asp = this.cam.aspect, need = Math.max(3.55, 2.35 + sep * 0.62 + up * 0.5) * (asp < 1.6 ? 1.6 / asp : 1); this.d = lerp(this.d, clamp(need * 1.32, 4.9, 9.5 * Math.max(1, 1.6 / asp)), snap ? 1 : 1 - Math.exp(-dt * 4.5)); this.h = lerp(this.h, 1.06 + up * 0.3 + low * 0.25, f);
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw); const bx = s, bz = c; // カメラのいる側（右手系で 画面右=(c,0,-s) → 手前=(s,0,c)）
    return { p: [this.mid[0] + bx * this.d, this.h + 0.42, this.mid[1] + bz * this.d], t: [this.mid[0], this.h, this.mid[1]], fov: 32 };
  }
  shake(v) { this.tr = Math.min(1, Math.max(this.tr, v)); }
  set(v, dt, asp) { const c = this.cam; this.t += dt; this.tr = Math.max(0, this.tr - dt * 2.6); this.punch = Math.max(0, this.punch - dt * 5); const k = this.tr * this.tr * 0.09, t = this.t * 38; this.pos.set(v.p[0], v.p[1], v.p[2]); this.tgt.set(v.t[0], v.t[1], v.t[2]); const ox = Math.sin(t * 1.1) * k, oy = Math.sin(t * 1.37 + 2) * k; c.fov = v.fov * (1 - this.punch * 0.06); c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.position.copy(this.pos); c.position.y = Math.max(0.12, c.position.y); c.lookAt(this.tgt); c.translateX(ox); c.translateY(oy); c.rotateZ((v.roll || 0) + Math.sin(t * 0.9 + 1) * k * 0.12); c.updateMatrixWorld(); this.az = Math.atan2(c.position.x - v.t[0], c.position.z - v.t[2]); }
}
export const mixView = (a, b, u) => { const e = smoother(u); return { p: a.p.map((v, i) => lerp(v, b.p[i], e)), t: a.t.map((v, i) => lerp(v, b.t[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) }; };
