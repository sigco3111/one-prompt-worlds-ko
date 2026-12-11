// node で game27 のルールと世界を読みこむ（画面なし）
const path = require('path');
const root = path.join(__dirname, '..', 'js');
for (const f of ['util.js', 'geo.js', 'data.js', 'world.js', 'sim.js', 'ai.js']) {
  try { require(path.join(root, f)); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
}
const MM = globalThis.MM;
let built = false;
MM.ensureWorld = function () { if (!built) { MM.World.build(); built = true; } return MM.World; };
module.exports = MM;
