// 模型の見本帳を PNG に: node tools/models_sheet.js out.png [ppv]
const path = require('path');
require(path.join(__dirname, '..', 'js', 'util.js'));
require(path.join(__dirname, '..', 'js', 'voxel.js'));
require(path.join(__dirname, '..', 'js', 'models.js'));
const MM = globalThis.MM, V = MM.Vox, Mo = MM.Models;
const PNG = require('./png.js');
const out = process.argv[2] || path.join(__dirname, 'out', 'models.png');
const ppv = +(process.argv[3] || 2.8);
const items = [];
const SP = (process.argv[4] || 'steppe,han,wa,islam,india,nankai,europe').split(',');
for (const sp of SP) {
  const row = [];
  for (let st = 0; st < 5; st++) row.push(Mo.city(sp, st, Math.min(3, st)));
  for (const t of ['farm', 'pasture', 'workshop', 'market', 'barracks', 'academy', 'temple', 'port']) row.push(Mo.building(t, 3, sp));
  row.push(Mo.building('temple', 1, sp)); row.push(Mo.monument(sp));
  items.push(row);
}
if (!process.argv[5]) items.push(['foot', 'bow', 'horse', 'hawk', 'xbow', 'sam', 'mam', 'ele', 'mar', 'kni'].map(l => Mo.army(l, 5)).concat([Mo.army('foot', 5, true), Mo.scaffold()]));
if (!process.argv[5]) items.push(['conifer', 'snowpine', 'broadleaf', 'palm', 'jungle', 'olive', 'acacia', 'cypress', 'shrub'].map(k => Mo.tree(k, 1)).concat([Mo.peak(0, false), Mo.peak(1, true), Mo.peak(2, true), Mo.caravan('camel'), Mo.caravan('cart'), Mo.caravan('ship')]));
const baked = items.map(row => row.map(m => V.bakeRaw(m, 0.5, m.key.startsWith('tree') || m.key.startsWith('car') ? ppv * 1.6 : ppv, 0x3d6fd6)));
const cellW = Math.max(...baked.flat().map(b => b.w)) + 4;
const rowH = baked.map(r => Math.max(...r.map(b => b.h)) + 6);
const W = cellW * Math.max(...baked.map(r => r.length)), Hh = rowH.reduce((a, b) => a + b, 0);
const rgb = Buffer.alloc(W * Hh * 3, 0);
for (let i = 0; i < W * Hh; i++) { rgb[i * 3] = 120; rgb[i * 3 + 1] = 140; rgb[i * 3 + 2] = 96; }
let y0 = 0;
baked.forEach((row, ri) => {
  row.forEach((b, ci) => {
    const x0 = ci * cellW + 2, yy = y0 + rowH[ri] - b.h - 3;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const p = b.buf[y * b.w + x]; const a = (p >>> 24) / 255; if (!a) continue;
      const o = ((yy + y) * W + x0 + x) * 3;
      rgb[o] = rgb[o] * (1 - a) + (p & 255) * a; rgb[o + 1] = rgb[o + 1] * (1 - a) + ((p >> 8) & 255) * a; rgb[o + 2] = rgb[o + 2] * (1 - a) + ((p >> 16) & 255) * a;
    }
  });
  y0 += rowH[ri];
});
PNG.write(out, W, Hh, rgb);
console.log('wrote', out, W + 'x' + Hh);
