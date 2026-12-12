// node 用：ゲームのデータとエンジンを読み込む（ブラウザの <script> と同じ順番）
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const FILES = [
  'js/data_rules.js', 'js/data_people_jp.js', 'js/data_people_world.js', 'js/data_map_land.js', 'js/data_map_terrain.js',
  'js/data_cities_jp.js', 'js/data_cities_asia.js', 'js/data_cities_west.js', 'js/data_factions.js', 'js/data_events.js',
  'js/geo.js', 'js/world.js', 'js/engine.js', 'js/battle.js', 'js/diplo.js', 'js/turn.js', 'js/ai.js',
];
function load(opts) {
  const files = (opts && opts.files) || FILES;
  for (const f of files) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
  }
  return globalThis.TT;
}
module.exports = { load, ROOT };
