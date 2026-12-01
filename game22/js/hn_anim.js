/*
 * 刃鳴 HANARI — アニメーション（キー補間）
 * キー = { t:フレーム, e:'イージング', hip:[..], chest:[..], hR:[az,el,r], ... }
 *   ・書かなかった項目は直前のキー（最初は開始時の姿勢）を引き継ぐ
 *   ・名前の末尾に d を付けると「構えからの差分」（例 hRd:[10,0,0]）
 *   ・体・腕はキーを通る滑らかな曲線（Catmull-Rom）、足と移動は直線＋自動の足上げ
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const L = HN.PL, DIM = HN.PDIM, KEYS = HN.PKEYS;
  const N = L.N;
  const SPLINE = { hip: 1, hipR: 1, spine: 1, chest: 1, head: 1, hR: 1, bR: 1, eR: 1, pR: 1, hL: 1, bL: 1, eL: 1, pL: 1 };
  const spl = new Uint8Array(N);
  for (const k of KEYS) if (SPLINE[k]) for (let i = 0; i < DIM[k]; i++) spl[L[k] + i] = 1;
  const isFoot = new Uint8Array(N);
  for (let i = 0; i < 5; i++) { isFoot[L.fL + i] = 1; isFoot[L.fR + i] = 1; }

  HN.newPose = () => new Float32Array(N);

  // 構えの定義（オブジェクト）→ 完全な姿勢
  HN.compileStance = function (S) {
    const P = new Float32Array(N);
    P[L.look] = 1;
    P[L.pR + 0] = 0.5; P[L.pR + 1] = -0.6; P[L.pR + 2] = -0.6;
    P[L.pL + 0] = -0.5; P[L.pL + 1] = -0.6; P[L.pL + 2] = -0.6;
    P[L.eR + 1] = -1; P[L.eL + 1] = -1;
    P[L.hR + 2] = 0.4; P[L.hL + 2] = 0.4; P[L.hL + 1] = -60; P[L.hR + 1] = -60;
    for (const k of KEYS) if (S[k] !== undefined) {
      const a = S[k];
      if (DIM[k] === 1) P[L[k]] = a; else for (let i = 0; i < DIM[k]; i++) if (a[i] !== undefined) P[L[k] + i] = a[i];
    }
    return P;
  };

  // キーを圧縮形式に
  function compileKey(k, stance) {
    const v = new Float32Array(N), m = new Uint8Array(N), d = new Uint8Array(N);
    for (const name in k) {
      if (name === 't' || name === 'e') continue;
      let key = name, delta = false;
      if (DIM[key] === undefined && name.endsWith('d') && DIM[name.slice(0, -1)] !== undefined) { key = name.slice(0, -1); delta = true; }
      if (DIM[key] === undefined) continue;
      const a = k[name], base = L[key];
      if (DIM[key] === 1) { v[base] = a; m[base] = 1; d[base] = delta ? 1 : 0; }
      else for (let i = 0; i < DIM[key]; i++) if (a[i] !== undefined && a[i] !== null) { v[base + i] = a[i]; m[base + i] = 1; d[base + i] = delta ? 1 : 0; }
    }
    return { t: k.t, e: HN.easeFn(k.e || 'io'), v, m, d };
  }

  // 技・動作のアニメ定義
  class AnimDef {
    constructor(name, keys, opt) {
      this.name = name;
      this.raw = keys;
      this.opt = opt || {};
      this.len = this.opt.len || (keys.length ? keys[keys.length - 1].t : 1);
      this.frame = this.opt.frame || 'move'; // 'move' | 'root'
      this._compiled = null;
    }
    compiled(stance) {
      if (!this._compiled || this._stance !== stance) {
        this._compiled = this.raw.map((k) => compileKey(k, stance));
        this._stance = stance;
      }
      return this._compiled;
    }
  }
  HN.AnimDef = AnimDef;

  // 再生中のアニメ（開始姿勢を含めた解決済みキー列）
  class AnimPlayer {
    constructor() { this.keys = []; this.n = 0; this.def = null; this.pool = []; }
    start(def, entry, stance, speed) {
      this.def = def;
      this.speed = speed || 1;
      const ck = def.compiled(stance);
      this.n = ck.length + 1;
      while (this.pool.length < this.n) this.pool.push({ t: 0, e: null, v: new Float32Array(N) });
      const k0 = this.pool[0];
      k0.t = 0; k0.e = HN.ease.lin; k0.v.set(entry);
      for (let i = 0; i < ck.length; i++) {
        const src = ck[i], dst = this.pool[i + 1], prev = this.pool[i];
        dst.t = src.t; dst.e = src.e;
        dst.v.set(prev.v);
        for (let j = 0; j < N; j++) if (src.m[j]) dst.v[j] = src.d[j] ? stance[j] + src.v[j] : src.v[j];
      }
      this.keys = this.pool;
      this.len = def.len;
    }
    eval(f, out) {
      const K = this.keys, n = this.n;
      if (n === 1 || f <= 0) { out.set(K[0].v); return out; }
      let i = 1;
      while (i < n - 1 && K[i].t < f) i++;
      const k1 = K[i], k0 = K[i - 1];
      if (f >= k1.t) { out.set(k1.v); return out; }
      const span = Math.max(1e-6, k1.t - k0.t);
      const u = HN.clamp((f - k0.t) / span, 0, 1);
      const ue = k1.e(u);
      const km = K[Math.max(0, i - 2)], k2 = K[Math.min(n - 1, i + 1)];
      const a = k0.v, b = k1.v, pa = km.v, nb = k2.v;
      for (let j = 0; j < N; j++) {
        if (spl[j]) {
          // Catmull-Rom（張り 0.5）
          const p0 = (i - 2 >= 0) ? pa[j] : a[j], p3 = (i + 1 < n) ? nb[j] : b[j];
          const t = ue, t2 = t * t, t3 = t2 * t;
          out[j] = 0.5 * ((2 * a[j]) + (-p0 + b[j]) * t + (2 * p0 - 5 * a[j] + 4 * b[j] - p3) * t2 + (-p0 + 3 * a[j] - 3 * b[j] + p3) * t3);
        } else {
          out[j] = a[j] + (b[j] - a[j]) * ue;
        }
      }
      // 足の自動の持ち上げ（横に動く距離に応じて弧を描く）
      for (const fb of [L.fL, L.fR]) {
        const dx = b[fb] - a[fb], dz = b[fb + 2] - a[fb + 2];
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist > 0.05 && a[fb + 1] < 0.02 && b[fb + 1] < 0.02) {
          const lift = Math.min(0.13, 0.22 * dist + 0.015);
          out[fb + 1] += 4 * ue * (1 - ue) * lift;
        }
      }
      return out;
    }
  }
  HN.AnimPlayer = AnimPlayer;

  // 姿勢の線形ブレンド（out = a→b を t で）
  HN.blendPose = function (a, b, t, out) {
    for (let j = 0; j < N; j++) out[j] = a[j] + (b[j] - a[j]) * t;
    return out;
  };

  // ---- 作者向けの小道具 ----
  // 構えの足を前後にずらした足キー（踏み込み後の終わりの姿勢を書くとき）
  HN.feetAt = function (stance, dz, dx) {
    dx = dx || 0;
    const o = {};
    o.fL = [stance[L.fL] + dx, 0, stance[L.fL + 2] + dz, stance[L.fL + 3], 0];
    o.fR = [stance[L.fR] + dx, 0, stance[L.fR + 2] + dz, stance[L.fR + 3], 0];
    return o;
  };
  HN.mix = function () { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); };
})(typeof window !== 'undefined' ? window : globalThis);
