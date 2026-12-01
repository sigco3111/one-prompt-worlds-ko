// Node から試合の論理だけを読み込む（描画なし）
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
global.window = undefined;
function load(rel) { vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), { filename: rel }); }
load('vendor/three.min.js');
const LOGIC = ['js/hn_core.js', 'js/hn_rig.js', 'js/hn_anim.js', 'js/hn_moves_common.js', 'js/hn_fighter.js', 'js/hn_battle.js'];
for (const f of LOGIC) load(f);
for (const f of ['hibana.js', 'garmund.js', 'ishka.js', 'rio.js', 'oboro.js']) load('js/chars/' + f);
load('js/hn_roster.js');
if (fs.existsSync(path.join(ROOT, 'js/hn_ai.js'))) load('js/hn_ai.js');
module.exports = globalThis.HN;
