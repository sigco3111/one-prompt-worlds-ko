// 自動操作で進めた途中の状態を保存の形で書き出す（画面の確認用）：node tools/mksave.js <fac> <turns> <out.json>
const fs = require('fs');
const { load } = require('./load');
const TT = load(); require('./bot');
const W = TT.W;
const [fac, turns, out] = [process.argv[2] || 'oda', +(process.argv[3] || 60), process.argv[4] || 'save.json'];
const S = W.newGame(fac, { seed: 7919 });
TT.BOT.setup(S);
for (let t = 0; t < turns; t++) { TT.BOT.play(S); TT.T.endTurn(S); }
delete S._bot;
const txt = W.save(S);
fs.writeFileSync(out, txt);
const meta = { fac: S.factions[fac].n, date: W.dateStr(S.turn), cities: S.factions[fac].stat.cities, at: Date.now() };
fs.writeFileSync(out.replace(/\.json$/, '_meta.json'), JSON.stringify(meta));
console.log('saved', out, (txt.length / 1024).toFixed(0) + 'KB', JSON.stringify(meta));
