// 地理の確認用：粗い格子の植生・標高・都市・街道を PNG に書き出す
// node tools/mapdump.js [out.png] [scale] [mode: bio|region] [lon0 lat0 lon1 lat1]
const MM = require('./load');
const PNG = require('./png');
const W = MM.ensureWorld();
const out = process.argv[2] || 'map.png';
const S = +(process.argv[3] || 2);
const mode = process.argv[4] || 'bio';
const box = process.argv.slice(5).map(Number);
let lon0 = MM.LON0, lat1 = MM.LAT1, lon1 = MM.LON1, lat0 = MM.LAT0;
if (box.length === 4) { [lon0, lat0, lon1, lat1] = box; }
const px = W.CS / S;   // 1ピクセルの度
const w = Math.round((lon1 - lon0) / px), h = Math.round((lat1 - lat0) / px * MM.KY);
const img = Buffer.alloc(w * h * 3);
const COL = { 0: [40, 80, 130], 1: [70, 130, 180], 2: [150, 175, 95], 3: [80, 120, 60], 4: [60, 95, 60], 5: [45, 105, 55], 6: [185, 180, 115], 7: [190, 165, 120], 8: [228, 205, 145], 9: [165, 168, 105], 10: [185, 170, 95], 11: [168, 155, 125] };
const facCol = {};
for (const f of MM.DATA.factions) facCol[f.id] = MM.hex(f.col);
facCol.free = [150, 150, 150];
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const lon = lon0 + (x + 0.5) * px, lat = lat1 - (y + 0.5) * px / MM.KY;
  const fi = Math.floor((lon - MM.LON0) / W.FS), fj = Math.floor((MM.LAT1 - lat) / W.FS);
  const k = W.cell(lon, lat);
  let c = [20, 20, 20];
  if (k >= 0) {
    const land = W.landF[fj * W.FW + fi];
    const lake = W.lakeF[fj * W.FW + fi];
    if (lake) c = COL[1]; else if (!land) c = COL[0];
    else {
      c = COL[W.bio[k]] || [255, 0, 255];
      if (W.bio[k] <= 1) c = [130, 130, 100];
      const e = W.elev[k];
      if (e > 0.42) c = MM.mix(c, [130, 115, 100], MM.clamp((e - 0.42) * 3, 0, 1));
      if (e > 0.75) c = [235, 235, 240];
      if (W.riverC[k]) c = MM.mix(c, [60, 120, 190], 0.5);
      if (mode === 'region') {
        const r = W.region[k];
        if (r >= 0) { const o = MM.DATA.cities[r].o; c = MM.mix(c, facCol[o] || [255, 0, 255], 0.55); }
      }
    }
  }
  const o = (y * w + x) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2];
}
function plot(lon, lat, col, r) {
  const x = Math.round((lon - lon0) / px), y = Math.round((lat1 - lat) / px * MM.KY);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
    const o = (yy * w + xx) * 3; img[o] = col[0]; img[o + 1] = col[1]; img[o + 2] = col[2];
  }
}
if (mode === 'region') {
  for (const ch of W.borderChains) {
    const fa = ch.a >= 0 ? MM.DATA.cities[ch.a].o : 'none', fb = ch.b >= 0 ? MM.DATA.cities[ch.b].o : 'none';
    const col = fa === fb ? [90, 70, 50] : [20, 10, 0];
    for (let q = 0; q < ch.pts.length / 2; q++) plot(ch.pts[q * 2], -ch.pts[q * 2 + 1] / MM.KY, col, 0);
  }
}
for (const e of W.edges) {
  for (let q = 0; q + 1 < e.pts.length; q++) {
    const a = e.pts[q], b = e.pts[q + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), st = Math.max(1, Math.ceil(L / px));
    for (let s = 0; s <= st; s++) { const t = s / st; plot(a[0] + (b[0] - a[0]) * t, -(a[1] + (b[1] - a[1]) * t) / MM.KY, e.sea ? [220, 240, 255] : [120, 60, 20], 0); }
  }
}
for (const c of MM.DATA.cities) plot(c.lon, c.lat, facCol[c.o] || [255, 255, 255], Math.max(1, S));
PNG.write(out, w, h, img);
console.log('wrote', out, w + 'x' + h, 'build ms', W.buildMs, 'edges', W.edges.length, 'land', W.edges.filter(e => !e.sea).length, 'sea', W.edges.filter(e => e.sea).length);
const lonely = MM.DATA.cities.filter((c, i) => W.adj[i].length === 0).map(c => c.id);
if (lonely.length) console.log('道のない都市:', lonely.join(' '));
const missingLanes = MM.DATA.seaLanes.filter(([a, b]) => !W.edges.some(e => e.sea && ((MM.DATA.cities[e.a].id === a && MM.DATA.cities[e.b].id === b) || (MM.DATA.cities[e.a].id === b && MM.DATA.cities[e.b].id === a))));
if (missingLanes.length) console.log('つながらない海路:', JSON.stringify(missingLanes));
