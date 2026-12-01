/*
 * 刃鳴 HANARI — カメラ
 * 通常：二人を結ぶ線の真横から（1P がいつも左）。回り込みに合わせてゆっくり回る。
 * 演出：登場・奥義・KO・勝利は映画的に。
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const V = () => new T.Vector3();

  class FightCam {
    constructor(cam) {
      this.cam = cam;
      this.yaw = null; this.dist = 5.5; this.h = 1.6;
      this.look = V(); this.pos = V();
      this.shakeA = 0; this.shakeT = 0;
      this.mode = 'fight'; this.mt = 0; this.cine = null;
      this.zoom = 0; // 一瞬の寄り（弾き・奥義）
      this.blend = 1;
      this.cinePos = V(); this.cineLook = V();
    }
    shake(a) { this.shakeA = Math.max(this.shakeA, a * (this.shakeMul === undefined ? 1 : this.shakeMul)); }
    punch(z) { this.zoom = Math.max(this.zoom, z); }

    // 通常の位置
    fightTarget(b, outPos, outLook, dt) {
      const A = b.F[0], B = b.F[1];
      const mid = V().addVectors(A.pos, B.pos).multiplyScalar(0.5);
      const d = V().subVectors(B.pos, A.pos); d.y = 0;
      const sep = Math.max(0.5, d.length());
      d.normalize();
      const n = V().set(-d.z, 0, d.x); // 1P の右手側にカメラ
      const ty = Math.atan2(n.x, n.z);
      if (this.yaw === null) this.yaw = ty;
      const diff = HN.angWrap(ty - this.yaw);
      // 大きくずれたときもゆっくり回る（急に回さない）
      const rate = (Math.abs(diff) > 1.2 ? 2.2 : 3.2) * dt;
      this.yaw += HN.clamp(diff * Math.min(1, dt * 5), -rate, rate);
      const targetDist = HN.clamp(2.5 + sep * 0.98, 3.9, 10.0) * (1 - this.zoom * 0.18);
      this.dist += (targetDist - this.dist) * Math.min(1, dt * 3.2);
      const air = Math.max(A.y, B.y);
      const th = 1.25 + this.dist * 0.07 + air * 0.3;
      this.h += (th - this.h) * Math.min(1, dt * 3);
      const dir = V().set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      outPos.copy(mid).addScaledVector(dir, this.dist);
      outPos.y = this.h;
      outLook.copy(mid); outLook.y = 0.98 + air * 0.4;
    }

    update(b, dt, extra) {
      this.mt += dt;
      this.zoom = Math.max(0, this.zoom - dt * 2.5);
      const p = V(), l = V();
      this.fightTarget(b, p, l, dt);
      if (this.cine) {
        const c = this.cine;
        c.t += dt;
        const r = c.fn(c.t, b, this.cinePos, this.cineLook);
        if (r === false || c.t > c.len) { this.cine = null; this.blend = 0; }
        else {
          const w = c.t < (c.in || 0.0) ? HN.smooth(c.t / c.in) : 1;
          p.lerp(this.cinePos, w); l.lerp(this.cineLook, w);
        }
      }
      // 演出から戻るときはなめらかに
      if (this.blend < 1) {
        this.blend = Math.min(1, this.blend + dt * 2.2);
        const w = HN.smooth(this.blend);
        p.lerpVectors(this.pos, p, w); l.lerpVectors(this.look, l, w);
      }
      this.pos.copy(p); this.look.copy(l);
      // 揺れ
      this.shakeA = Math.max(0, this.shakeA - dt * 0.35);
      this.shakeT += dt;
      const s = this.shakeA * this.shakeA * 6;
      const sx = (Math.sin(this.shakeT * 71) + Math.sin(this.shakeT * 43)) * s, sy = (Math.sin(this.shakeT * 59) + Math.cos(this.shakeT * 37)) * s;
      this.cam.position.copy(p);
      this.cam.position.x += sx; this.cam.position.y += sy;
      this.cam.lookAt(l.x, l.y + sy * 0.5, l.z);
      this.cam.rotation.z += sx * 0.25;
    }

    // ---- 演出 ----
    play(name, opt) {
      const fn = CINE[name];
      if (!fn) return;
      this.cine = Object.assign({ t: 0, len: 2, in: 0.4 }, fn(opt || {}), { name });
    }
    stop() { if (this.cine) { this.cine = null; this.blend = 0; } }
  }

  // 戦士の正面方向から見た点
  function around(f, az, dist, h, out) {
    const a = f.yaw + az * HN.DEG;
    return out.set(f.pos.x + Math.sin(a) * dist, h, f.pos.z + Math.cos(a) * dist);
  }
  function headOf(f, out) { return HN.rigToWorld(f.rig.J.head, f.pos, f.yaw, out).setY(f.rig.J.head.y + f.y); }
  function chestOf(f, out) { return HN.rigToWorld(f.rig.J.chestTop, f.pos, f.yaw, out).setY(f.rig.J.chestTop.y + f.y); }

  const CINE = {
    // 登場：それぞれを回り込んで映す
    intro: (o) => ({
      len: o.len || 2.4, in: 0,
      fn: (t, b, P, Lk) => {
        const u = t / (o.len || 2.4);
        const f = u < 0.5 ? b.F[0] : b.F[1];
        const k = (u < 0.5 ? u : u - 0.5) * 2;
        around(f, -60 + k * 50 + (f.idx ? 20 : 0), 2.2 - k * 0.4, 1.3 + k * 0.25, P);
        chestOf(f, Lk); Lk.y -= 0.05;
      },
    }),
    // 奥義の溜め：使い手の顔に寄る
    super: (o) => ({
      len: o.len || 0.7, in: 0.12,
      fn: (t, b, P, Lk) => {
        const f = b.F[o.who];
        around(f, 35 + t * 30, 1.7 - t * 0.4, 1.45, P);
        headOf(f, Lk); Lk.y -= 0.12;
      },
    }),
    // KO：低い位置から倒れる側を
    ko: (o) => ({
      len: o.len || 2.2, in: 0.25,
      fn: (t, b, P, Lk) => {
        const w = b.F[o.winner], l = b.F[1 - o.winner];
        const mid = V().addVectors(w.pos, l.pos).multiplyScalar(0.5);
        const d = V().subVectors(l.pos, w.pos).normalize();
        const n = V().set(-d.z, 0, d.x);
        const a = 0.6 + t * 0.25;
        P.copy(mid).addScaledVector(n, Math.cos(a) * 4.0).addScaledVector(d, -Math.sin(a) * 2.0); P.y = 0.9 + t * 0.15;
        Lk.copy(mid).addScaledVector(d, 0.4); Lk.y = 0.7;
      },
    }),
    // 勝利：勝者のポーズを正面から
    win: (o) => ({
      len: o.len || 4, in: 0.6,
      fn: (t, b, P, Lk) => {
        const f = b.F[o.who];
        around(f, 25 - t * 6, 2.6 - Math.min(t, 2) * 0.15, 1.35, P);
        chestOf(f, Lk); Lk.y -= 0.12;
      },
    }),
  };
  HN.FightCam = FightCam;
})(typeof window !== 'undefined' ? window : globalThis);
