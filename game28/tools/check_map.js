// 地図の点検：都市が陸にあるか、近すぎる都市、隣接の数、孤立した都市
const { load } = require('./load');
const TT = load({ files: ['js/data_rules.js', 'js/data_map_land.js', 'js/data_map_terrain.js', 'js/data_cities_jp.js', 'js/data_cities_asia.js', 'js/data_cities_west.js', 'js/data_factions.js', 'js/geo.js'] });
const G = TT.GEO;
const rows = [].concat(TT.CITIES_JP.map(r => [r, true]), TT.CITIES_ASIA.map(r => [r, false]), TT.CITIES_WEST.map(r => [r, false]));
const cities = rows.map(([r, jp]) => {
  const lensed = jp && !TT.CITIES_NOLENS[r[0]];
  const q = G.pt(r[2], r[3], lensed);
  return { id: r[0], n: r[1], x: q[0], y: q[1], owner: r[4], jp };
});
const t0 = Date.now();
const geo = G.build(cities);
console.log('build ms', Date.now() - t0, 'grid', geo.w, geo.h, 'cities', cities.length, 'edges', geo.edges.length);
// 寄せた距離
for (let i = 0; i < cities.length; i++) {
  const p = geo.pos[i], c = cities[i];
  const d = Math.hypot(p.x - c.x, p.y - c.y);
  if (d > 0.15) console.log('moved', c.id, c.n, d.toFixed(2));
}
// 近すぎる
const close = [];
for (let i = 0; i < cities.length; i++) for (let j = i + 1; j < cities.length; j++) {
  const d = Math.hypot(geo.pos[i].x - geo.pos[j].x, geo.pos[i].y - geo.pos[j].y);
  if (d < 0.85) close.push([cities[i].n, cities[j].n, d.toFixed(2)]);
}
console.log('close pairs', close.length);
for (const c of close) console.log('  close', c.join(' '));
// 隣接
const deg = new Array(cities.length).fill(0);
const adj = cities.map(() => []);
for (const [a, b, n] of geo.edges) { deg[a]++; deg[b]++; adj[a].push(cities[b].n); adj[b].push(cities[a].n); }
for (let i = 0; i < cities.length; i++) if (deg[i] === 0) console.log('isolated', cities[i].id, cities[i].n);
const want = process.argv.slice(2);
for (const w of want) {
  const i = cities.findIndex(c => c.id === w);
  if (i >= 0) console.log(cities[i].n, '→', adj[i].join('、'));
}
// 日本の座標の範囲
let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
for (let i = 0; i < cities.length; i++) if (cities[i].jp) { const p = geo.pos[i]; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
console.log('japan box', x0.toFixed(1), x1.toFixed(1), y0.toFixed(1), y1.toFixed(1));
