// node で game26 のルールを読みこむ（画面なし）
const path = require('path');
const root = path.join(__dirname, '..', 'js');
require(path.join(root, 'data.js'));
require(path.join(root, 'sim.js'));
require(path.join(root, 'ai.js'));
module.exports = globalThis.RF4;
