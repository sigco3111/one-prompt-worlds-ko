/*
 * 刃鳴 HANARI — 戦士の見た目（造形の取り付け・刃の軌跡・溜めの光・揺れもの）
 */
(function (G) {
  'use strict';
  const HN = G.HN, T = G.THREE;
  const V = () => new T.Vector3();

  class FighterView {
    constructor(f, scene, opt) {
      opt = opt || {};
      this.f = f;
      this.scene = scene;
      this.model = HN.Models.build(f.def.id, f.rig, { weapon: f.weapon, palette: opt.palette });
      scene.add(f.rig.root);
      this.trails = {};
      for (const k of Object.keys(f.wdefs)) {
        const tr = new HN.FX.Trail(11);
        scene.add(tr.mesh);
        this.trails[k] = tr;
      }
      // 溜めの光
      this.glow = new T.PointLight(0x80b0ff, 0, 3, 2);
      scene.add(this.glow);
      this.bladeMats = [];
      for (const k in this.model.weapons) {
        this.model.weapons[k].traverse((o) => {
          if (o.isMesh && o.material && o.material.metalness > 0.9 && o.material.name !== 'sharedSteel') {
            o.material = o.material.clone();
            o.material.emissive = new T.Color(0x000000);
            this.bladeMats.push(o.material);
          }
        });
      }
      this.springs = (this.model.meshes && this.model.meshes.springs) || null;
    }
    dispose() {
      this.scene.remove(this.f.rig.root);
      for (const k in this.trails) this.scene.remove(this.trails[k].mesh);
      this.scene.remove(this.glow);
    }
    // シミュレーション 1 フレームごと
    sample() {
      const f = this.f;
      const m = f.move;
      for (const k in this.trails) {
        const a = V(), b = V();
        const ok = f.strikeSeg(k === 'L' ? 'bladeL' : 'blade', a, b);
        const tr = m && m.trail;
        const on = !!(ok && f.state === 'move' && tr && f.mt >= tr[0] && f.mt <= tr[1]);
        if (on) {
          const heavy = m.w === 'heavy';
          this.trails[k].color(f.moveId === 'super' ? 0xff6a50 : m.hits && m.hits[0] && m.hits[0].kind === 'X' ? 0x7ab4ff : heavy ? 0xffb070 : 0xdde8ff);
        }
        this.trails[k].push(a, b, on);
      }
    }
    // 描画フレームごと
    update(dt, t) {
      const f = this.f;
      const g = f.chargeGlow || 0;
      const J = f.rig.J;
      const tip = HN.rigToWorld(V().copy(J.gripR).addScaledVector(J.bladeR, 0.5), f.pos, f.yaw, V());
      tip.y = J.gripR.y + J.bladeR.y * 0.5 + f.y;
      this.glow.position.copy(tip);
      this.glow.intensity = g * (6 + Math.sin(t * 30) * 1.5);
      for (const m of this.bladeMats) m.emissive.setRGB(0.25 * g, 0.5 * g, 1.2 * g);
      if (this.springs) this.springs.update(dt, f);
    }
  }
  HN.FighterView = FighterView;
})(typeof window !== 'undefined' ? window : globalThis);
