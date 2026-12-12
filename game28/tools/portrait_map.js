// portraits/ の中身から js/data_portraits.js（人物ID → ファイル、様式 → 汎用肖像）を書き出す
// 使い方：node tools/portrait_map.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'portraits');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
const map = {}, gen = {};
for (const f of files) {
  const m = f.match(/^_gen_(.+)_(\d+)\.svg$/);
  if (m) (gen[m[1]] = gen[m[1]] || []).push(f);
  else map[f.replace(/\.svg$/, '')] = f;
}
// 文化の大まかな様式（生成した当主などが使う）を、汎用肖像の様式につなぐ
const alias = { in: 'inhi', se: 'th', is: 'ar', eu: 'eude', ru: 'euru' };
for (const k in alias) if (!gen[k] && gen[alias[k]]) gen[k] = gen[alias[k]];
const out = `// 肖像の対応表（人物ID → portraits/ のファイル、様式 → 汎用肖像）。tools/portrait_map.js が書き出す
(function (G) {
  const TT = G.TT || (G.TT = {});
  TT.PORTRAITS = ${JSON.stringify(map)};
  TT.PORTRAIT_GEN = ${JSON.stringify(gen)};
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(__dirname, '..', 'js', 'data_portraits.js'), out);
console.log('people', Object.keys(map).length, 'styles', Object.keys(gen).length);
