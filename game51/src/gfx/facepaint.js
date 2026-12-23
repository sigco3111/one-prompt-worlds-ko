// 顔の彩色。頭部を正面から見た平面座標(cm)に、眉・唇・頬・まぶたを筆で描くように重ねる
import * as THREE from 'three';
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function facePaint(who, F, size = 2048) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const sx = size / 18, sy = size / 22;
  const X = x => (x + 9) * sx, Y = y => size - (y + 13) * sy, S = (sx + sy) / 2; const R = rnd(77);
  const poly = (pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (close) g.closePath(); };
  const blob = (x, y, rx, ry, col, a, rot = 0) => { g.save(); g.translate(X(x), Y(y)); g.rotate(rot); g.scale(rx * sx, ry * sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col + a + ')'); q.addColorStop(0.55, col + a * 0.5 + ')'); q.addColorStop(1, col + '0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  g.fillStyle = `rgb(${F.skin.map(v => Math.round(v * 255)).join(',')})`; g.fillRect(0, 0, size, size); g.lineCap = 'round'; g.lineJoin = 'round';
  const both = f => { f(1); f(-1); }; const mir = (pts, s) => pts.map(p => [p[0] * s, p[1]]);
  // 色はリニアに近い値で描く（シェーダー側で二乗しない）
  if (who === 'luce') {
    both(s => { blob(s * 4.1, -2.6, 2.7, 1.8, 'rgba(196,62,44,', 0.36, -s * 0.25); blob(s * 3.3, 0.7, 2.7, 1.25, 'rgba(120,40,26,', 0.42); blob(s * 4.4, 0.35, 1.5, 0.9, 'rgba(96,26,16,', 0.5); blob(s * 3.2, -0.95, 1.8, 0.5, 'rgba(170,64,46,', 0.25); });
    blob(0, -3.3, 1.2, 0.9, 'rgba(200,66,46,', 0.26); blob(0, -8.6, 1.8, 1.0, 'rgba(196,72,50,', 0.12); both(s => blob(s * 0.42, -3.86, 0.3, 0.18, 'rgba(48,8,4,', 0.95));
    // そばかす（海辺で育った肌）
    for (let i = 0; i < 90; i++) { const s = R() < 0.5 ? 1 : -1, x = s * (0.5 + R() * 4.2) , y = -1.5 - R() * 1.7 - Math.abs(x) * 0.05; g.fillStyle = `rgba(128,50,24,${0.1 + R() * 0.2})`; g.beginPath(); g.arc(X(x), Y(y), (0.03 + R() * 0.035) * S, 0, 7); g.fill(); }
  } else {
    both(s => { blob(s * 3.2, 0.3, 2.8, 1.7, 'rgba(58,20,16,', 0.62); blob(s * 3.0, -1.7, 2.0, 0.8, 'rgba(70,24,24,', 0.34); blob(s * 4.6, -3.2, 2.0, 1.8, 'rgba(110,44,30,', 0.10); });
    blob(0, -3.0, 1.6, 1.1, 'rgba(150,50,36,', 0.32); both(s => blob(s * 0.62, -4.25, 0.45, 0.26, 'rgba(30,6,4,', 0.95));
    // 年輪：額の横じわ、目尻、目の下のたるみ、小鼻から口の脇への溝
    const wr = (pts, w, a, b = 0.07) => { g.save(); g.filter = `blur(${b * S}px)`; g.strokeStyle = `rgba(62,20,14,${a})`; g.lineWidth = w * S; g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length - 1; i++) { const m = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(X(pts[i][0]), Y(pts[i][1]), X(m[0]), Y(m[1])); } g.stroke(); g.restore(); };
    for (const [y, w, a] of [[3.7, 0.13, 0.5], [4.6, 0.12, 0.42], [5.5, 0.10, 0.32]]) wr([[-4.4, y - 0.35], [-2.6, y + 0.22], [-0.8, y - 0.02], [0.9, y + 0.06], [2.7, y + 0.2], [4.5, y - 0.4]], w, a); both(s => { wr([[s * 0.55, 0.9], [s * 0.75, 1.7], [s * 0.6, 2.5]], 0.13, 0.55); for (const [a, b] of [[0.55, 1.2], [0.0, 0.25], [-0.5, -0.75]]) wr([[s * 5.05, a * 0.6], [s * 5.7, (a + b) / 2], [s * 6.3, b]], 0.08, 0.5, 0.05); wr([[s * 1.75, -0.75], [s * 2.6, -1.35], [s * 3.6, -1.42], [s * 4.5, -0.95]], 0.12, 0.5); wr([[s * 1.95, -1.25], [s * 2.8, -1.95], [s * 3.9, -1.95]], 0.10, 0.3); wr([[s * 1.45, -3.3], [s * 2.2, -4.2], [s * 2.75, -5.4], [s * 2.9, -6.4]], 0.22, 0.62, 0.12); wr([[s * 3.6, -2.9], [s * 4.1, -4.0], [s * 4.1, -5.2]], 0.12, 0.28, 0.12); });
    for (let i = 0; i < 240; i++) { const x = (R() * 2 - 1) * 6, y = 7 - R() * 15; g.fillStyle = `rgba(70,26,14,${0.05 + R() * 0.13})`; g.beginPath(); g.ellipse(X(x), Y(y), (0.04 + R() * 0.12) * S, (0.03 + R() * 0.08) * S, R() * 3, 0, 7); g.fill(); }
  }
  // 唇
  const lip = F.lips, lg = (pts, top, bot, y0, y1, a) => { g.save(); const q = g.createLinearGradient(0, Y(y1), 0, Y(y0)); q.addColorStop(0, top); q.addColorStop(1, bot); g.fillStyle = q; g.globalAlpha = a; g.filter = `blur(${0.05 * S}px)`; poly(pts, true); g.fill(); g.restore(); };
  const LC = who === 'luce' ? ['rgb(150,38,32)', 'rgb(118,20,20)', 'rgb(136,26,24)', 'rgb(176,54,44)'] : ['rgb(110,48,38)', 'rgb(84,30,26)', 'rgb(94,38,32)', 'rgb(120,58,46)'];
  lg([...lip.upTop, ...lip.upBot.slice().reverse()], LC[0], LC[1], lip.y - 0.1, lip.y + 0.75, who === 'luce' ? 0.92 : 0.7); lg([...lip.loTop, ...lip.loBot.slice().reverse()], LC[2], LC[3], lip.y - 1.2, lip.y, who === 'luce' ? 0.9 : 0.7);
  g.save(); g.strokeStyle = 'rgba(58,8,8,0.9)'; g.lineWidth = 0.075 * S; poly(lip.line); g.stroke(); g.restore();
  for (let i = 0; i < 60; i++) { const t = R() * 2 - 1, x = t * 1.8, y = lip.y - 0.12 - R() * 0.2; g.strokeStyle = `rgba(90,14,14,${0.05 + R() * 0.1})`; g.lineWidth = 0.022 * S; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x * 1.03), Y(y - 0.45)); g.stroke(); }
  // まぶたの線・二重・下まぶた
  both(s => {
    const up = mir(F.rimU, s), lo = mir(F.rimL, s), cr = mir(F.crease, s);
    g.save(); g.filter = `blur(${0.07 * S}px)`; g.strokeStyle = who === 'luce' ? 'rgba(52,14,9,0.85)' : 'rgba(40,14,12,0.8)'; g.lineWidth = 0.2 * S; poly(up); g.stroke(); g.strokeStyle = who === 'luce' ? 'rgba(88,26,18,0.72)' : 'rgba(50,18,14,0.75)'; g.lineWidth = 0.09 * S; poly(cr); g.stroke(); g.lineWidth = 0.1 * S; g.strokeStyle = 'rgba(96,30,22,0.6)'; poly(lo); g.stroke(); g.restore();
  });
  // 眉：毛を一本ずつ
  both(s => {
    const B = F.brow, n = who === 'luce' ? 210 : 150; const at = t => { const u = t * (B.length - 1), i = Math.min(B.length - 2, u | 0), k = u - i; return B[i].map((v, q) => v + (B[i + 1][q] - v) * k); };
    if (who === 'luce') { g.save(); g.filter = `blur(${0.1 * S}px)`; g.globalAlpha = 0.62; g.fillStyle = 'rgb(60,16,8)'; const a = [], b = []; for (let i = 0; i <= 24; i++) { const [x, y, w] = at(i / 24); a.push([x * s, y + w * 0.5]); b.push([x * s, y - w * 0.5]); } poly([...a, ...b.reverse()], true); g.fill(); g.restore(); }
    for (let i = 0; i < n; i++) { const t = Math.pow(R(), 0.9), [x, y, w] = at(t), o = (R() - 0.5) * w; const [x2, y2] = at(Math.min(1, t + 0.05)); let dx = (x2 - x), dy = (y2 - y); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const up = (1 - t) * 0.75 - o * 0.6; const len = who === 'luce' ? 0.34 : 0.55;
      g.strokeStyle = who === 'luce' ? `rgba(${44 + R() * 34},${11 + R() * 9},5,${0.5 + R() * 0.4})` : `rgba(${120 + R() * 70},${115 + R() * 70},${108 + R() * 70},${0.5 + R() * 0.4})`; g.lineWidth = (who === 'luce' ? 0.035 : 0.05) * S; g.beginPath(); g.moveTo(X(x * s), Y(y + o)); g.quadraticCurveTo(X((x + dx * len * 0.5) * s), Y(y + o + (dy + up) * len * 0.45), X((x + dx * len) * s), Y(y + o + (dy + up * 0.5) * len * 0.9)); g.stroke(); }
  });
  if (F.scar) for (const q of F.scar) { g.save(); g.filter = `blur(${0.04 * S}px)`; g.strokeStyle = 'rgba(150,72,60,0.85)'; g.lineWidth = 0.16 * S; poly(q); g.stroke(); g.strokeStyle = 'rgba(70,24,20,0.6)'; g.lineWidth = 0.05 * S; poly(q); g.stroke(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false; return t;
}
