// 地形タイルの見本を PNG に: node tools/terrain_preview.js out.png L lon0 lat1 tilesW tilesH
const path = require('path');
require('./load.js');
const MM = globalThis.MM;
require(path.join(__dirname, '..', 'js', 'voxel.js'));
require(path.join(__dirname, '..', 'js', 'terrain.js'));
const PNG = require('./png.js');
const T = MM.Terrain;
const W = MM.ensureWorld ? MM.ensureWorld() : MM.World;
T.init(MM.World);
const out = process.argv[2], L = +process.argv[3], lon0 = +process.argv[4], lat1 = +process.argv[5], nw = +process.argv[6], nh = +process.argv[7];
const span = T.span(L);
const tx0 = Math.floor((lon0 - MM.LON0) / span), ty0 = Math.floor((-lat1 * MM.KY - T.Y0) / span);
const Wd = nw * 256, Hd = nh * 256;
const rgb = Buffer.alloc(Wd * Hd * 3);
const d = new Uint8ClampedArray(256 * 256 * 4);
const t0 = Date.now();
for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
  T.tilePixels(L, tx0 + i, ty0 + j, d);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const o = ((j * 256 + y) * Wd + i * 256 + x) * 3, q = (y * 256 + x) * 4;
    rgb[o] = d[q]; rgb[o + 1] = d[q + 1]; rgb[o + 2] = d[q + 2];
  }
}
console.log('tiles', nw * nh, 'ms/tile', ((Date.now() - t0) / (nw * nh)).toFixed(1));
PNG.write(out, Wd, Hd, rgb);
