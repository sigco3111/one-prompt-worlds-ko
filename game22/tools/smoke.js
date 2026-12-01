const HN = require('./hn_node.js');
const ids = Object.keys(HN.CHARS);
const rng = HN.RNG(7);
const b = new HN.Battle(HN.CHARS[ids[0]], HN.CHARS[ids[ids.length - 1]], { skipIntro: true });
const ev = {};
const t0 = Date.now();
for (let i = 0; i < 6000 && b.phase !== 'over'; i++) {
  const inp = [0, 1].map(() => {
    const r = rng();
    const o = Object.assign({}, HN.NOINPUT);
    o.fwd = rng() < 0.4 ? 1 : rng() < 0.2 ? -1 : 0;
    o.lat = rng() < 0.05 ? (rng() < 0.5 ? 1 : -1) : 0;
    const bs = ['H', 'V', 'K', 'G'];
    if (r < 0.08) { const k = bs[Math.floor(rng() * 4)]; o['p' + k] = 1; o[k] = 1; }
    if (rng() < 0.01) o.pT = 1;
    return o;
  });
  b.step(inp);
  for (const e of b.events) ev[e.type] = (ev[e.type] || 0) + 1;
}
console.log('time ms', Date.now() - t0, 'frame', b.frame, 'phase', b.phase, 'wins', b.wins, 'round', b.round);
console.log(ev);
console.log(JSON.stringify(b.stats));
