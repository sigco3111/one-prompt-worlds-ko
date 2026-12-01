// 単純な方針のボットを CPU（達人）と戦わせ、極端に有利な戦法がないか調べる
//   node tools/policy.js [matches] [cpuLevel]
// 方針：
//   masher  … 近ければ攻撃ボタンを押し続ける（前進しながら）
//   turtle  … ずっとガード。ガードした直後だけ最速技で反撃
//   evader  … 相手が攻撃を出したら必ず横移動。そのあと横斬り
//   spacer  … 自分の最長の技の間合いを保ち、届く距離でだけ振る
//   thrower … 近づいて投げだけ
//   parrier … 相手の攻撃の当たる瞬間を「知っていて」弾きを入れる（人間には無理な上限の目安）
//   vc      … ガード不能の溜め斬りだけを振る
const HN = require('./hn_node.js');
const N = +(process.argv[2] || 12), CPU = +(process.argv[3] || 2);
const ids = ['hibana', 'garmund', 'ishka', 'rio'];

function policy(name, f, rng) {
  const prof = HN.moveProfile(f.def);
  const longest = Object.values(prof).filter((p) => p.kind !== 'throw' && !f.moves[p.id].hidden && p.id !== 'super' && p.id !== 'VC').sort((a, b) => b.reach - a.reach)[0];
  let t = 0, lastBlock = -99;
  return (b) => {
    t++;
    const o = Object.assign({}, HN.NOINPUT);
    const d = f.dist(), op = f.opp;
    const atk = op.state === 'move' && op.move && op.move.hits;
    switch (name) {
      case 'masher':
        o.fwd = d > 1.3 ? 1 : 0;
        if (t % 6 === 0) { const k = rng.pick(['H', 'V', 'K', 'H']); o['p' + k] = 1; o[k] = 1; }
        break;
      case 'turtle':
        o.G = 1;
        if (f.state === 'block') lastBlock = t;
        if (f.state === 'guard' && t - lastBlock < 4 && t - lastBlock > 0) { o.G = 0; o.pH = 1; o.H = 1; }
        if (d > 3) o.fwd = 1;
        break;
      case 'evader':
        if (atk && op.mt < 6 && f.actionable()) o.lat = rng() < 0.5 ? 1 : -1;
        else if (f.state === 'sidestep' && f.t > 8) { o.pH = 1; o.H = 1; }
        else if (d > 2.0) o.fwd = 1;
        else if (t % 40 === 0) { o.pH = 1; o.H = 1; }
        break;
      case 'spacer': {
        const want = longest.reach - 0.15;
        if (d > want + 0.2) o.fwd = 1; else if (d < want - 0.3) o.fwd = -1;
        if (d < longest.reach && t % 14 === 0) HN.AI.prototype.press.call({ plan: [], frame: t }, o, longest.id);
        break;
      }
      case 'thrower':
        if (d > 0.9) o.fwd = 1; else if (t % 8 === 0) o.pT = 1;
        break;
      case 'parrier': {
        // 上限の目安：相手の出がわかっている前提
        if (atk) {
          const h = op.move.hits[0];
          const left = h.from - op.mt;
          if (left <= 3 && left > 2) { o.pG = 1; o.G = 1; }
          else if (f.state === 'guard') o.G = 1;
        }
        if (f.state === 'parryOK') { o.pV = 1; o.V = 1; }
        if (!atk && d > 1.8) o.fwd = 1;
        if (!atk && d < 1.8 && t % 50 === 0) { o.pH = 1; o.H = 1; }
        break;
      }
      case 'vc':
        if (d > 1.6) o.fwd = 1;
        else if (f.state === 'free') { o.pV = 1; o.V = 1; }
        if (f.state === 'move' && f.moveId === 'V') o.V = 1;
        break;
    }
    return o;
  };
}

const pols = process.argv[4] ? process.argv[4].split(',') : ['masher', 'turtle', 'evader', 'spacer', 'thrower', 'parrier', 'vc'];
console.log(`方針ボット vs CPU（Lv${CPU}）  各 ${N} 戦 × 4 戦士`);
for (const pn of pols) {
  let w = 0, tot = 0, hits = 0, taken = 0;
  const detail = [];
  for (const ch of ids) {
    let cw = 0;
    for (let s = 0; s < N; s++) {
      const opp = ids[(s + ids.indexOf(ch) + 1) % ids.length];
      const bt = new HN.Battle(HN.CHARS[ch], HN.CHARS[opp], { skipIntro: true, koLen: 30 });
      const rng = HN.RNG(s * 31 + 7);
      const pol = policy(pn, bt.F[0], rng);
      const ai = new HN.AI(bt.F[1], CPU, { seed: s * 17 + 3 });
      let fr = 0;
      while (bt.phase !== 'over' && fr < 60 * 60 * 6) { bt.step([pol(bt), ai.think(bt)]); fr++; }
      if (bt.matchWinner === 0) { w++; cw++; }
      tot++;
      hits += bt.stats.hits[0]; taken += bt.stats.hits[1];
    }
    detail.push(`${ch} ${cw}/${N}`);
  }
  console.log(`${pn.padEnd(8)} 勝率 ${(w / tot * 100).toFixed(0).padStart(3)}%   命中/被弾 ${(hits / tot).toFixed(1)}/${(taken / tot).toFixed(1)}   ${detail.join('  ')}`);
}
