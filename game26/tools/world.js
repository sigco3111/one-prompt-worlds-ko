// プレイヤーが何もしないとき、世界がどう動くかを見る
// 使い方: node tools/world.js [月数=60] [--seed=N] [--quiet]
const RF4 = require('./load.js');
const { Sim, data: D } = RF4;
const args = process.argv.slice(2);
const months = +(args.find(a => /^\d+$/.test(a)) || 60);
const seed = +((args.find(a => a.startsWith('--seed=')) || '--seed=1').split('=')[1]);
const quiet = args.includes('--quiet');
const S = Sim.newGame(seed);
let seen = 0;
const fmt = d => (Math.floor(d / 360) + 1) + '年' + (Math.floor(d / 30) % 12 + 1) + '月';
for (let m = 0; m < months; m++) {
  Sim.step(S, 30);
  const fresh = S.news.slice(0, S.news.length - seen).reverse();
  seen = S.news.length;
  if (!quiet) fresh.forEach(n => { if (n.imp >= 2 || n.k === 'grow') console.log(fmt(n.d), n.t); });
  if (m % 12 === 11 || m === months - 1) {
    const line = D.FACTION_IDS.filter(f => S.f[f].alive).map(f => {
      const F = S.f[f];
      return f + ':' + Sim.citiesOf(S, f).length + 'c/' + Math.round(Sim.troopsOf(S, f)) + 't/' + Math.round(F.gold) + 'g' + (F.overlord ? '(臣' + F.overlord + ')' : '');
    }).join('  ');
    console.log('--', fmt(S.day), line);
    const pr = ['elves', 'dwarves', 'march', 'republic'].filter(f => S.f[f].alive).map(f => f + ' ' + D.GOOD_IDS.map(g => g[0] + Sim.priceMult(S, f, g).toFixed(1)).join(' ')).join(' | ');
    console.log('   相場', pr);
    console.log('   路', S.routes.length, S.routes.map(r => r.owner.slice(0, 3) + ':' + r.home.slice(0, 3) + '>' + r.to.slice(0, 3) + '(' + (r.sell || '-') + '/' + (r.buy || '-') + ')').join(' '));
    console.log('   同盟', Object.keys(S.ally).join(' '), ' 戦', Object.keys(S.war).join(' '));
  }
  if (S.phase !== 'play') { console.log('終わり', S.phase, S.result); break; }
}
