// node からルール部分（描画なし）を読み込む
const path = require('path');
for (const f of ['util', 'data', 'world', 'sim']) require(path.join(__dirname, '..', 'js', f + '.js'));
module.exports = globalThis.RF;
