/*
 * 刃鳴 HANARI — 共通の土台（名前空間・数学・乱数・イージング）
 * ブラウザでも Node（検証ボット）でも読み込める。DOM には触らない。
 */
(function (G) {
  'use strict';
  const HN = G.HN = G.HN || {};
  const T = G.THREE;

  HN.FPS = 60;
  HN.DT = 1 / 60;
  HN.DEG = Math.PI / 180;

  // ---- 数学 ----
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
  function angWrap(a) { // -PI..PI
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function approach(v, target, step) {
    if (v < target) return Math.min(target, v + step);
    return Math.max(target, v - step);
  }
  HN.clamp = clamp; HN.lerp = lerp; HN.smooth = smooth; HN.sign = sign;
  HN.angWrap = angWrap; HN.approach = approach;

  // ---- イージング（区間ごとの時間の進み方） ----
  const E = HN.ease = {
    lin: (t) => t,
    in: (t) => t * t,
    in3: (t) => t * t * t,
    out: (t) => 1 - (1 - t) * (1 - t),
    out3: (t) => 1 - Math.pow(1 - t, 3),
    out5: (t) => 1 - Math.pow(1 - t, 5),
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    // 振り：ためて一気に（斬撃の本体向け）
    snap: (t) => (t < 0.25 ? 0.08 * (t / 0.25) : 0.08 + 0.92 * (1 - Math.pow(1 - (t - 0.25) / 0.75, 3))),
    // 少し行き過ぎて戻る
    back: (t) => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    hold: (t) => (t < 1 ? 0 : 1),
  };
  HN.easeFn = (name) => (typeof name === 'function' ? name : E[name] || E.io);

  // ---- 乱数（検証で再現できるように種つき） ----
  function RNG(seed) {
    let s = (seed >>> 0) || 0x9e3779b9;
    const r = function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
    r.range = (a, b) => a + (b - a) * r();
    r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    r.pick = (arr) => arr[Math.floor(r() * arr.length) % arr.length];
    r.chance = (p) => r() < p;
    r.gauss = () => { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    r.seed = () => s;
    return r;
  }
  HN.RNG = RNG;

  // ---- ベクトル（作者空間：x=右, y=上, z=前） ----
  // 球座標：az（右がプラス）, el（上がプラス）, 度
  HN.sph = function (az, el, r, out) {
    const a = az * HN.DEG, e = el * HN.DEG;
    out = out || new T.Vector3();
    // 作者空間 → リグ空間（x を反転：キャラの右は -X）
    out.set(-Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r);
    return out;
  };
  HN.dirFromAE = function (az, el, out) { return HN.sph(az, el, 1, out); };
  // 作者空間の配列 [x,y,z] → リグ空間 Vector3
  HN.av = function (arr, out) {
    out = out || new T.Vector3();
    return out.set(-arr[0], arr[1], arr[2]);
  };

  // 線分と線分の最短距離（点も返す）
  const _d1 = new T.Vector3(), _d2 = new T.Vector3(), _r = new T.Vector3();
  HN.segSeg = function (p1, q1, p2, q2, outA, outB) {
    _d1.subVectors(q1, p1); _d2.subVectors(q2, p2); _r.subVectors(p1, p2);
    const a = _d1.dot(_d1), e = _d2.dot(_d2), f = _d2.dot(_r);
    let s, t;
    const EPS = 1e-8;
    if (a <= EPS && e <= EPS) { s = t = 0; }
    else if (a <= EPS) { s = 0; t = clamp(f / e, 0, 1); }
    else {
      const c = _d1.dot(_r);
      if (e <= EPS) { t = 0; s = clamp(-c / a, 0, 1); }
      else {
        const b = _d1.dot(_d2), den = a * e - b * b;
        s = den !== 0 ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); }
        else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    outA.copy(p1).addScaledVector(_d1, s);
    outB.copy(p2).addScaledVector(_d2, t);
    return outA.distanceTo(outB);
  };

  // 基底（x,y,z 軸）からクォータニオン
  const _m = new T.Matrix4();
  HN.quatFromBasis = function (x, y, z, out) {
    _m.makeBasis(x, y, z);
    return (out || new T.Quaternion()).setFromRotationMatrix(_m);
  };

  // オイラー（度, 作者の pitch/yaw/roll）→ リグ空間クォータニオン
  // pitch:前かがみが＋（X軸まわり）, yaw:キャラの右を向くのが＋, roll:右肩が下がるのが＋
  const _e = new T.Euler();
  HN.quatPYR = function (p, w, r, out) {
    _e.set((p || 0) * HN.DEG, -(w || 0) * HN.DEG, (r || 0) * HN.DEG, 'YXZ');
    return (out || new T.Quaternion()).setFromEuler(_e);
  };

  HN.now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
})(typeof window !== 'undefined' ? window : globalThis);
