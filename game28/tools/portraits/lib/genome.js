// 人物データ → 顔の設計図（人物IDから決まる乱数と年齢・文化圏で決める）
'use strict';
const U = require('./util');
const { clamp, lerp, smooth, mix, hsl, shade, lighten } = U;

// 様式キー → 文化圏
const CULT = {
  jp: 'jp', jpmonk: 'jp', jpmer: 'jp', ry: 'ry',
  cnemp: 'cn', cn: 'cn', cnmil: 'cn', krking: 'kr', kr: 'kr', krmil: 'kr',
  mn: 'mn', mnf: 'mn', st: 'st',
  ot: 'ot', pe: 'pe', pef: 'pe', ar: 'ar', ka: 'ka',
  inmu: 'inm', inmuf: 'inm', inhi: 'inh',
  bu: 'sea', th: 'sea', thmonk: 'sea', ms: 'ms', vn: 'vn', vnemp: 'vn', af: 'af',
  eues: 'eus', euit: 'eus', eupt: 'eus', euvn: 'eus', eucleric: 'eus', eupope: 'eus', euknight: 'euc',
  eufr: 'euc', eufrf: 'euc', euhu: 'euc',
  eude: 'eun', euen: 'eun', euenf: 'eun', eusc: 'eun', euscf: 'eun', eusw: 'eun',
  eupl: 'eue', euplf: 'eue', euru: 'eue', euruts: 'eue',
};
const FEMALE_STYLES = new Set(['mnf', 'inmuf', 'pef', 'eufrf', 'euplf', 'euenf', 'euscf']);
const EA = new Set(['jp', 'ry', 'cn', 'kr', 'vn']);
const EU = new Set(['eus', 'euc', 'eun', 'eue']);

// 肌 [色相, 彩度, 明度] の範囲
const SKIN = {
  jp: [[27, 35], [33, 48], [66, 80]], ry: [[27, 32], [40, 48], [62, 70]], cn: [[31, 36], [36, 44], [73, 80]], kr: [[30, 35], [34, 42], [74, 81]], vn: [[28, 33], [40, 48], [62, 70]],
  mn: [[22, 28], [40, 50], [56, 65]], st: [[24, 30], [36, 46], [62, 72]],
  ot: [[24, 30], [34, 44], [66, 75]], pe: [[24, 30], [34, 44], [66, 74]], ar: [[23, 28], [36, 46], [56, 66]], ka: [[21, 27], [34, 44], [70, 78]],
  inm: [[25, 30], [38, 48], [54, 64]], inh: [[23, 28], [40, 50], [45, 57]], sea: [[25, 30], [42, 50], [50, 60]], ms: [[25, 30], [42, 50], [50, 60]], af: [[19, 25], [34, 44], [26, 36]],
  eus: [[21, 27], [40, 50], [72, 80]], euc: [[18, 24], [45, 55], [76, 83]], eun: [[14, 21], [45, 56], [78, 85]], eue: [[17, 23], [42, 52], [76, 83]],
};
const HAIR = {
  black: '#1d1612', dkbrown: '#33231a', brown: '#53392a', ltbrown: '#77583a', auburn: '#7b3c20', red: '#9a4b22', blond: '#a8864f', ash: '#8e7d62',
};
const HAIRP = {
  eus: { black: 3, dkbrown: 5, brown: 3, auburn: 1, blond: 0.6 },
  euc: { black: 1, dkbrown: 4, brown: 4, auburn: 1.5, blond: 1, ltbrown: 1 },
  eun: { dkbrown: 2, brown: 4, ltbrown: 3, blond: 3, auburn: 2, red: 1, ash: 1 },
  eue: { dkbrown: 2, brown: 4, ltbrown: 3, blond: 2, red: 1.5, auburn: 1, ash: 1 },
};
const IRIS = { brown: '#4a2c18', dark: '#2e1c10', hazel: '#6a5228', green: '#5a6a3a', grey: '#6c7478', blue: '#4f6e8c' };

function faceShapeWeights(cult) {
  if (EA.has(cult)) return { oval: 3, round: 3, square: 2, long: 2, heart: 1 };
  if (cult === 'mn' || cult === 'st') return { round: 3, square: 4, oval: 2, heart: 1, long: 1 };
  if (EU.has(cult)) return { oval: 4, long: 3, square: 2, heart: 1.2, round: 1 };
  if (cult === 'af') return { oval: 3, square: 3, long: 2, round: 2 };
  return { oval: 4, long: 2.5, square: 2, heart: 1.2, round: 1.5 };
}

// 1565年（または登場時）に描く年齢
function portraitAge(p) {
  const birth = p[3], appear = p[11] || 0, flags = p[12] || '';
  if (flags.includes('c')) return Math.max(3, 1565 - birth);
  let y = 1565;
  if (birth + 15 > 1565) y = appear || birth + 15;
  else if (appear > 1565) y = appear;
  return y - birth;
}

// 髭の種類
function facialHair(style, cult, age, R, female, monk) {
  const none = { mus: 'none', beard: 'none', len: 0, density: 0.5, droop: 0, curl: 0 };
  if (female || age < 19) return none;
  const old = age >= 50, mid = age >= 30;
  let mus = 'none', beard = 'none';
  const w = (o) => R.wpick(o);
  switch (style) {
    case 'jp': mus = w({ none: 4, thin: 5, full: 1 }); beard = w(old ? { none: 3, tuft: 3, goatee: 3, short: 1 } : { none: 6, tuft: 3, goatee: 1.2, short: 0.4 }); break;
    case 'jpmonk': mus = w({ none: 5, thin: 3, full: 0.6 }); beard = w({ none: 6, tuft: 2, goatee: 1, short: 0.5 }); break;
    case 'jpmer': mus = w({ none: 6, thin: 2 }); beard = w({ none: 8, tuft: 1 }); break;
    case 'ry': mus = w({ thin: 3, full: 3, none: 1 }); beard = w({ goatee: 3, short: 2, thinlong: 1, none: 1 }); break;
    case 'cn': case 'cnemp': case 'vn': case 'vnemp': case 'kr': case 'krking':
      if (age < 28) { mus = w({ thin: 4, none: 3 }); beard = w({ none: 5, tuft: 2, thinlong: 0.8 }); }
      else { mus = w({ thin: 3, long: 4 }); beard = w({ thinlong: 6, long: 1.5, goatee: 1.5, sparse: 1 }); }
      break;
    case 'cnmil': case 'krmil': mus = w({ full: 3, thin: 2, long: 2 }); beard = w(age < 26 ? { none: 3, tuft: 2, short: 1 } : { short: 3, full: 2, thinlong: 2, long: 1 }); break;
    case 'mn': mus = w({ droop: 5, thin: 3 }); beard = w({ sparse: 5, tuft: 3, none: 2 }); break;
    case 'st': mus = w({ droop: 3, full: 3, thin: 2 }); beard = w(age < 22 ? { none: 3, sparse: 2 } : { short: 3, goatee: 3, sparse: 2, full: 2 }); break;
    case 'ot': mus = w({ full: 5, droop: 3, thin: 1 }); beard = w(age < 28 ? { none: 5, short: 2 } : old ? { full: 4, long: 3, short: 2 } : { short: 4, full: 3, pointed: 1 }); break;
    case 'pe': mus = w({ long: 3, droop: 3, full: 3, handlebar: 1 }); beard = w({ none: 5, short: 3, full: 1 }); break;
    case 'ar': mus = w({ full: 5 }); beard = w(age < 22 ? { short: 2, sparse: 2 } : { full: 5, long: 3, short: 2 }); break;
    case 'ka': mus = w({ long: 3, full: 3, droop: 2 }); beard = w({ none: 3, short: 4, full: 2 }); break;
    case 'inmu': mus = w({ full: 5, thin: 2, long: 2 }); beard = w(age < 20 ? { none: 4, sparse: 2 } : { short: 4, full: 3, none: 2, pointed: 1 }); break;
    case 'inhi': mus = w({ handlebar: 5, full: 4 }); beard = w({ none: 3, short: 2, sideburn: 4, full: 1 }); break;
    case 'bu': case 'th': mus = w({ thin: 5, none: 3 }); beard = w({ none: 5, sparse: 3, tuft: 2 }); break;
    case 'thmonk': return none;
    case 'ms': mus = w({ thin: 4, full: 2, none: 1 }); beard = w({ none: 3, sparse: 2, goatee: 3, tuft: 1 }); break;
    case 'af': mus = w({ full: 3, thin: 2 }); beard = w({ short: 5, full: 3, none: 2 }); break;
    case 'euru': case 'euruts': mus = w({ full: 5, droop: 2 }); beard = w(age < 22 ? { sparse: 3, short: 2, none: 2 } : { full: 5, long: 5, forked: 1 }); break;
    case 'euhu': case 'eupl': mus = w({ long: 4, droop: 3, full: 3 }); beard = w(age < 25 ? { none: 5, short: 1 } : { none: 2, short: 3, full: 3, pointed: 2 }); break;
    case 'eucleric': case 'eupope': mus = w({ none: 3, full: 4 }); beard = w({ none: 3, short: 3, full: 2, long: 1 }); if (mus === 'none') beard = 'none'; break;
    default: // ヨーロッパ
      if (age < 25) { mus = w({ none: 5, thin: 3, full: 1 }); beard = w({ none: 5, sparse: 1, short: 1.5, pointed: 0.6 }); }
      else if (!old) { mus = w({ full: 6, thin: 2 }); beard = w({ short: 4, pointed: 4, full: 2, none: 0.8 }); }
      else { mus = w({ full: 6, droop: 1 }); beard = w({ full: 4, long: 3, pointed: 3, short: 2, forked: 1 }); }
  }
  if (monk && style !== 'jpmonk' && style !== 'eucleric' && style !== 'eupope') { mus = 'none'; beard = 'none'; }
  let len = 0;
  switch (beard) {
    case 'tuft': len = R.range(2, 6); break;
    case 'goatee': len = R.range(4, 10); break;
    case 'short': len = R.range(2, 5); break;
    case 'pointed': len = R.range(8, 14); break;
    case 'full': len = R.range(10, 18); break;
    case 'long': len = R.range(22, 40); break;
    case 'forked': len = R.range(18, 32); break;
    case 'sparse': len = R.range(3, 10); break;
    case 'thinlong': len = R.range(14, 28) * (old ? 1.2 : 0.8); break;
    case 'sideburn': len = 0; break;
  }
  if (age < 22 && len > 6) len *= 0.6;
  return { mus, beard, len, density: R.range(0.3, 1), droop: R.range(0, 2.5), curl: R.range(-1.5, 1.5) };
}

function makeGenome(p) {
  const id = p[0], style = p[10], flags = p[12] || '', role = p[9] || '';
  const female = flags.includes('f') || FEMALE_STYLES.has(style);
  const child = flags.includes('c');
  const monk = flags.includes('m') || style === 'jpmonk' || style === 'thmonk';
  const key = flags.includes('k');
  const cult = CULT[style] || 'eus';
  const age = portraitAge(p);
  const R = U.makeRng(id + ':face');
  const RH = U.makeRng(id + ':hair');
  const isEA = EA.has(cult), isEU = EU.has(cult);
  const g = { id, name: p[1], fac: p[2], birth: p[3], style, flags, role, female, child, monk, key, cult, age, isEA, isEU };
  const youth = smooth((22 - age) / 8); // 若さ（子ども〜20歳）
  g.youth = youth;
  // 顔の形
  const shape = R.wpick(faceShapeWeights(cult));
  g.shape = shape;
  let W = 33, jwK = 0.8, cw = 10.5, chinY = 50;
  switch (shape) {
    case 'round': W = 35.5; jwK = 0.86; cw = 12.5; chinY = 47; break;
    case 'square': W = 34.5; jwK = 0.9; cw = 13; chinY = 49.5; break;
    case 'long': W = 31.6; jwK = 0.8; cw = 10; chinY = 55; break;
    case 'heart': W = 34; jwK = 0.7; cw = 8; chinY = 50; break;
  }
  W += R.range(-1.8, 1.8); jwK += R.range(-0.05, 0.05); cw += R.range(-1.8, 1.8); chinY += R.range(-2, 2.2);
  g.fat = R.chance(0.2) ? R.range(0.4, 1) : R.range(0, 0.25);
  g.thin = R.chance(0.2) ? R.range(0.4, 1) : R.range(0, 0.3);
  if (g.fat > 0.4) g.thin = 0;
  if (female) { W -= 1.2; jwK -= 0.07; cw -= 2; chinY -= 1.5; }
  if (child) { W += 0.5; jwK += 0.02; chinY = 42 + R.range(-1, 1); cw = 11; }
  else if (age < 18) { chinY -= 1.5; }
  W += g.fat * 2.2 - g.thin * 1.2;
  g.W = W;
  g.jw = W * jwK + g.fat * 2.5;
  g.cw = Math.max(6, cw + g.fat * 1.5);
  g.chinY = chinY + g.fat * 1.5;
  g.jy = g.chinY * 0.63;
  g.sk = W * 1.04 + 1.6 + (child ? 2.5 : 0);
  g.crown = -58 - (W - 33) * 0.35 - (child ? 6 : 0);
  g.cheekbone = (cult === 'mn' || cult === 'st' || isEA) ? R.range(0.4, 1) : R.range(0, 0.6);
  g.yaw = (R.chance(0.5) ? -1 : 1) * R.range(0.04, 0.3);
  // 年齢
  g.wr = clamp(smooth((age - 26) / 46) * R.range(0.8, 1.2), 0, 1);
  g.sag = clamp(smooth((age - 46) / 32) * R.range(0.7, 1.2), 0, 1);
  // 肌
  const sr = SKIN[cult] || SKIN.eus;
  let H = R.range(sr[0][0], sr[0][1]), S = R.range(sr[1][0], sr[1][1]), Lg = R.range(sr[2][0], sr[2][1]);
  if (female) Lg += 3;
  if (child) Lg += 2;
  if (age > 55) S -= 4;
  g.skin = hsl(H, S, Lg);
  g.lip = mix(g.skin, female ? '#b8485a' : '#a24c44', female ? 0.55 : R.range(0.3, 0.45));
  g.blushK = (female ? 0.32 : 0.16) + (cult === 'eun' || cult === 'eue' ? 0.1 : 0) + R.range(-0.05, 0.06);
  // 目
  const lidW = isEA ? { mono: 5, double: 3, hooded: 2 } : cult === 'mn' ? { mono: 7, hooded: 3 } : cult === 'st' ? { mono: 4, double: 3, hooded: 3 } : (cult === 'sea' || cult === 'ms') ? { double: 5, mono: 2, hooded: 2 } : { double: 6, deep: 4, hooded: 2 };
  const lid = R.wpick(lidW);
  const ehR = (isEA || cult === 'mn' || cult === 'st') ? [2.1, 3.1] : [2.7, 3.7];
  g.eye = {
    lid,
    w: R.range(5.4, 7.2) * (female ? 1.02 : 1) * (child ? 1.08 : 1),
    h: R.range(ehR[0], ehR[1]) * (female ? 1.1 : 1) * (child ? 1.2 : 1),
    sep: R.range(14, 16.8) * W / 34,
    tilt: (isEA || cult === 'mn' || cult === 'st') ? R.range(0.4, 2.2) : R.range(-0.6, 1.2),
    crease: R.range(1.6, 3.0),
  };
  if (lid === 'deep') { g.eye.lid = 'double'; g.socket = R.range(0.8, 1.2); }
  else g.socket = isEU ? R.range(0.6, 1.0) : (isEA || cult === 'mn') ? R.range(0.15, 0.4) : R.range(0.4, 0.8);
  g.gaze = [R.range(-0.5, 0.5), R.range(-0.3, 0.3)];
  // 虹彩
  if (isEU) g.iris = IRIS[R.wpick(cult === 'eus' ? { brown: 5, dark: 2, hazel: 2, green: 1, grey: 1, blue: 1 } : { blue: 4, grey: 3, brown: 2, hazel: 2, green: 1.5 })];
  else if (cult === 'ka' || cult === 'ot' || cult === 'pe') g.iris = IRIS[R.wpick({ brown: 6, dark: 3, hazel: 2, green: 0.6 })];
  else g.iris = IRIS[R.wpick({ dark: 5, brown: 4 })];
  // 眉
  const thickR = female ? [1.0, 1.5] : isEA ? [1.8, 3.2] : (cult === 'ot' || cult === 'pe' || cult === 'inm' || cult === 'inh' || cult === 'ar' || cult === 'ka') ? [2.4, 3.6] : [1.8, 3.2];
  g.brow = {
    th: R.range(thickR[0], thickR[1]),
    ang: R.range(-1.6, 2.8) + (female ? 0.6 : 0),
    arch: female ? R.range(1.4, 2.6) : R.range(0.3, 1.8),
    h: (isEU ? R.range(6.8, 8.6) : R.range(8, 10.5)) + (female ? 1 : 0),
  };
  // 鼻
  const bridgeW = isEA ? { low: 6, straight: 3, aquiline: 0.6 } : cult === 'mn' ? { low: 6, straight: 3 } : cult === 'st' ? { straight: 4, aquiline: 3, low: 3 } :
    (cult === 'ot' || cult === 'pe' || cult === 'ar' || cult === 'ka') ? { aquiline: 5, straight: 5 } : (cult === 'inm' || cult === 'inh') ? { straight: 5, aquiline: 4, low: 1 } :
      (cult === 'sea' || cult === 'ms' || cult === 'af') ? { low: 7, straight: 3 } : { straight: 6, aquiline: 3, snub: 1 };
  const bridge = R.wpick(bridgeW);
  const nlBase = shape === 'long' ? 22.5 : shape === 'round' ? 19 : 20.5;
  const nwR = (isEA || cult === 'mn') ? [7, 8.8] : cult === 'af' ? [8.5, 10.3] : (cult === 'sea' || cult === 'ms') ? [7.6, 9.4] : isEU ? [5.8, 7.4] : [6.2, 7.9];
  const prR = (isEA || cult === 'mn' || cult === 'af' || cult === 'sea' || cult === 'ms') ? [6, 9] : [10, 14];
  g.nose = {
    bridge, len: nlBase + R.range(-1.8, 2.2) - (female ? 1.5 : 0) - (child ? 4.5 : 0),
    w: R.range(nwR[0], nwR[1]) * (female ? 0.88 : 1) * (child ? 0.8 : 1),
    proj: R.range(prR[0], prR[1]) * (child ? 0.6 : 1), hump: R.range(1.5, 3.4),
  };
  // 口
  const mul = cult === 'af' ? 1.35 : 1;
  g.mouth = {
    w: (female ? R.range(7.4, 9) : R.range(8.6, 11.4)) * (child ? 0.78 : 1),
    ul: R.range(1.4, 2.5) * mul * (female ? 1.15 : 1),
    ll: R.range(2.2, 3.5) * mul * (female ? 1.15 : 1),
  };
  g.mouth.v = g.nose.len + R.range(8.6, 11) - (child ? 1 : 0);
  if (g.mouth.v > g.chinY - 9) g.mouth.v = g.chinY - 9;
  g.chinCleft = isEU && R.chance(0.15);
  g.expr = monk ? R.wpick({ calm: 6, stern: 2, smile: 1.5 }) : R.wpick({ stern: 4, calm: 5, smile: 1.5 });
  // 耳
  g.earTop = R.range(-7.5, -4.5);
  g.earBot = g.nose.len + R.range(-0.5, 2.5) + (age > 60 ? 2 : 0);
  g.earW = R.range(5.2, 7.2);
  // 首
  g.neckW = (female ? 11 : child ? 10.5 : 15.5 + R.range(-1.2, 1.5)) + g.fat * 3 - g.thin * 1.2;
  // 髪の色（白髪まじり）
  let hc;
  if (isEU) hc = HAIR[RH.wpick(HAIRP[cult])];
  else if (cult === 'af') hc = '#16100d';
  else hc = RH.chance(0.25) ? '#2a1d15' : HAIR.black;
  g.hairBase = hc;
  const greyK = clamp((age - 36) / 34, 0, 1) * RH.range(0.55, 1.25);
  g.grey = clamp(greyK, 0, 1);
  g.hairC = mix(hc, '#d6d1c7', clamp(g.grey * 0.9, 0, 0.92));
  g.recede = !female && age > 32 ? clamp((age - 32) / 40 * RH.range(0, 1.4), 0, 1) : 0;
  // 髭
  const fh = facialHair(style, cult, age, RH, female, monk);
  const beardBase = isEU ? mix(hc, '#8a5a30', 0.15) : hc;
  fh.color = mix(beardBase, '#e2ddd4', clamp(g.grey * 1.05 + 0.05, 0, 0.95));
  g.fh = fh;
  g.stubble = (!female && !child && age > 20 && (fh.beard === 'none' || fh.beard === 'tuft' || fh.beard === 'goatee')) ? (isEA ? R.range(0, 0.05) : R.range(0.04, 0.12)) : 0;
  // 眉の色
  g.brow.color = mix(isEU ? shade(hc, 0.1) : hc, '#cfcac0', clamp(g.grey * 0.7, 0, 0.8));
  if (female) g.brow.color = mix(g.brow.color, g.skin, 0.2);
  g.marks = [];
  return g;
}

module.exports = { makeGenome, portraitAge, CULT, FEMALE_STYLES, HAIR, IRIS, facialHair };
