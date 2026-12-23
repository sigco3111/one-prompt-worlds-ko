// 骨格の静止姿勢（全ボーンの静止回転は無回転。A ポーズ）。シミュレーションとモデル生成で共用
// 座標：+Y 上、+Z 前、+X 本人の左。単位 m
const mirror = l => l.flatMap(b => [b, { ...b, n: b.n.replace(/L$/, 'R'), p: b.p && b.p.replace(/L$/, 'R'), r: [-b.r[0], b.r[1], b.r[2]], t: b.t && [-b.t[0], b.t[1], b.t[2]] }]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// D: 体格の寸法
export const DIM = {
  luce: {
    hipsY: 0.955, sp1: [0, 1.045, 0.0], sp2: [0, 1.15, 0.004], chest: [0, 1.255, -0.004], neck: [0, 1.418, -0.018], head: [0, 1.502, 0.0], top: 1.70, headO: [0, 1.582, 0.012], headS: 0.0105,
    clav: [0.022, 1.385, 0.012], sho: [0.158, 1.378, -0.012], armDir: [0.735, -0.672, 0.09], uarm: 0.258, farm: 0.232, hand: 0.082,
    hip: [0.088, 0.905, 0.002], knee: [0.098, 0.49, 0.016], ankle: [0.1, 0.088, -0.018], toe: [0.108, 0.026, 0.105],
    r: { torso: 0.11, chest: 0.12, neck: 0.05, head: 0.09, clav: 0.05, uarm: 0.042, farm: 0.034, hand: 0.03, thigh: 0.075, shin: 0.05, foot: 0.04 },
  },
  galan: {
    hipsY: 1.12, sp1: [0, 1.225, 0.0], sp2: [0, 1.36, 0.004], chest: [0, 1.50, -0.01], neck: [0, 1.735, -0.012], head: [0, 1.82, 0.012], top: 2.05, headO: [0, 1.905, 0.028], headS: 0.0108,
    clav: [0.03, 1.69, 0.012], sho: [0.243, 1.672, -0.02], armDir: [0.72, -0.685, 0.1], uarm: 0.335, farm: 0.292, hand: 0.105,
    hip: [0.118, 1.05, 0.0], knee: [0.135, 0.575, 0.018], ankle: [0.142, 0.11, -0.025], toe: [0.155, 0.035, 0.135],
    r: { torso: 0.17, chest: 0.19, neck: 0.075, head: 0.1, clav: 0.08, uarm: 0.068, farm: 0.055, hand: 0.045, thigh: 0.1, shin: 0.07, foot: 0.055 },
  },
};
const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
// 指：手首座標での付け根・向き・節の長さ（s は手の大きさ）
export function fingerRest(wrist, dir, s) {
  // 手の座標系：指先方向 dir、掌は体側・やや後ろを向く
  const Y = norm(dir), fwd = norm([0.18, 0.1, 1]); let d = fwd[0] * Y[0] + fwd[1] * Y[1] + fwd[2] * Y[2];
  const T = norm([fwd[0] - Y[0] * d, fwd[1] - Y[1] * d, fwd[2] - Y[2] * d]); // 親指側（前）
  const N = [Y[1] * T[2] - Y[2] * T[1], Y[2] * T[0] - Y[0] * T[2], Y[0] * T[1] - Y[1] * T[0]]; // 掌の法線（体の内側）左手: Y×T
  const P = (y, t, n) => [wrist[0] + (Y[0] * y + T[0] * t + N[0] * n) * s, wrist[1] + (Y[1] * y + T[1] * t + N[1] * n) * s, wrist[2] + (Y[2] * y + T[2] * t + N[2] * n) * s];
  const F = {
    I: { b: [0.086, 0.0265, 0.0], d: [1, 0.07, 0.05], l: [0.040, 0.025, 0.021], w: 0.0088 }, M: { b: [0.09, 0.006, 0.001], d: [1, 0.01, 0.05], l: [0.044, 0.028, 0.022], w: 0.009 },
    N: { b: [0.086, -0.0135, 0.001], d: [1, -0.05, 0.05], l: [0.040, 0.026, 0.021], w: 0.0084 }, P: { b: [0.077, -0.031, 0.0], d: [1, -0.13, 0.06], l: [0.031, 0.020, 0.018], w: 0.0074 },
    T: { b: [0.026, 0.028, 0.01], d: [0.72, 0.62, 0.3], l: [0.040, 0.030, 0.025], w: 0.0102 },
  };
  const out = {}; for (const k in F) { const f = F[k], q = norm(f.d); let a = f.b; const js = [P(...a)]; for (const l of f.l) { a = [a[0] + q[0] * l, a[1] + q[1] * l, a[2] + q[2] * l]; js.push(P(...a)); } out[k] = { j: js, w: f.w * s }; }
  return { Y, T, N, P, F: out };
}
export function makeSkeleton(who, dyn = []) {
  const D = DIM[who], a = norm(D.armDir), elbow = add(D.sho, a.map(v => v * D.uarm)), fa = norm([a[0] * 0.93, a[1], a[2] + 0.22]), wrist = add(elbow, fa.map(v => v * D.farm)), hs = D.hand / 0.09;
  const FR = fingerRest(wrist, fa, hs), R = D.r;
  const L = [
    { n: 'clavL', p: 'chest', r: D.clav, t: D.sho, rad: R.clav },
    { n: 'arm0L', p: 'clavL', r: D.sho, t: mid(D.sho, elbow, 0.45), rad: R.uarm }, { n: 'arm1L', p: 'arm0L', r: D.sho, t: mid(D.sho, elbow, 0.95), rad: R.uarm },
    { n: 'elbL', p: 'arm1L', r: elbow, rad: R.uarm * 0.8 }, { n: 'fore0L', p: 'arm1L', r: elbow, t: mid(elbow, wrist, 0.5), rad: R.farm }, { n: 'fore1L', p: 'fore0L', r: mid(elbow, wrist, 0.5), t: mid(elbow, wrist, 0.97), rad: R.farm * 0.8 },
    { n: 'handL', p: 'fore1L', r: wrist, t: add(wrist, fa.map(v => v * 0.075 * hs)), rad: R.hand },
    ...Object.entries(FR.F).flatMap(([k, f]) => [0, 1, 2].map(i => ({ n: 'f' + k + i + 'L', p: i ? 'f' + k + (i - 1) + 'L' : 'handL', r: f.j[i], t: f.j[i + 1], rad: f.w * 1.1 }))),
    { n: 'leg0L', p: 'hips', r: D.hip, t: mid(D.hip, D.knee, 0.45), rad: R.thigh }, { n: 'leg1L', p: 'leg0L', r: D.hip, t: mid(D.hip, D.knee, 0.95), rad: R.thigh * 0.85 },
    { n: 'kneL', p: 'leg1L', r: D.knee, rad: R.shin }, { n: 'shinL', p: 'leg1L', r: D.knee, t: D.ankle, rad: R.shin }, { n: 'footL', p: 'shinL', r: D.ankle, t: [D.toe[0], D.toe[1] + 0.02, D.toe[2] - 0.02], rad: R.foot }, { n: 'toeL', p: 'footL', r: [D.toe[0], D.toe[1], D.toe[2] - 0.015], t: [D.toe[0] + 0.004, D.toe[1], D.toe[2] + 0.05], rad: R.foot * 0.8 },
  ];
  const bones = [
    { n: 'hips', r: [0, D.hipsY, 0], t: D.sp1, rad: R.torso }, { n: 'sp1', p: 'hips', r: D.sp1, t: D.sp2, rad: R.torso }, { n: 'sp2', p: 'sp1', r: D.sp2, t: D.chest, rad: R.torso }, { n: 'chest', p: 'sp2', r: D.chest, t: [0, D.clav[1] - 0.02, -0.02], rad: R.chest },
    { n: 'neck', p: 'chest', r: D.neck, t: mid(D.neck, D.head, 0.9), rad: R.neck }, { n: 'head', p: 'neck', r: D.head, t: [0, D.top - 0.06, 0.01], rad: R.head },
    { n: 'eyeL', p: 'head', r: D.headO }, { n: 'eyeR', p: 'head', r: D.headO },
    ...mirror(L), ...dyn,
  ];
  return { D, bones, index: Object.fromEntries(bones.map((b, i) => [b.n, i])), elbow, wrist, fa, a, FR, hs };
}
