// 規則と不変条件の確認：node tools/rules_test.js
const HN = require('./hn_node.js');
let fail = 0, pass = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('NG', m); } };
const ids = ['hibana', 'garmund', 'ishka', 'rio', 'oboro'];
// 技のデータ
for (const id of ids) {
  const f = new HN.Fighter(HN.CHARS[id], 0, {});
  for (const k in f.moves) {
    const m = f.moves[k];
    let last = 0;
    for (const key of m.keys) { ok(key.t > last, `${id}.${k} キーの順序 t=${key.t}`); last = key.t; }
    ok(Math.abs(m.anim.len - m.keys[m.keys.length - 1].t) < 1e-6, `${id}.${k} 長さ`);
    for (const h of m.hits || []) { ok(h.from < h.to && h.to <= m.anim.len, `${id}.${k} 判定の範囲`); ok(h.dmg > 0, `${id}.${k} 威力`); }
    if (m.next) for (const b in m.next) ok(!!f.moves[m.next[b].id], `${id}.${k} 連携先 ${m.next[b].id}`);
    if (m.charge) ok(!!f.moves[m.charge.to], `${id}.${k} 溜め先`);
    if (m.throw) ok(!!f.moves[m.throwTo], `${id}.${k} 投げ先`);
  }
  for (const need of ['H', 'V', 'K', '6H', '6V', '4H', '4V', 'ssH', 'VC', 'throw', 'throwHit', 'super']) ok(!!f.moves[need], `${id} に ${need}`);
  ok(!!f.reacts.win, `${id} 勝ちポーズ`);
  // 技ごとに姿勢が有限か
  f.opp = new HN.Fighter(HN.CHARS.hibana, 1, {}); f.opp.opp = f; f.opp.reset(new globalThis.THREE.Vector3(0, 0, 3), Math.PI);
  for (const k in f.moves) {
    f.reset(new globalThis.THREE.Vector3(), 0); f.computePose({}); f.startMove(k);
    let bad = false;
    for (let t = 0; t <= f.moves[k].anim.len; t += 2) { f.mt = t; f.computePose({}); for (const n in f.rig.J) if (!isFinite(f.rig.J[n].x + f.rig.J[n].y + f.rig.J[n].z)) bad = true; }
    ok(!bad, `${id}.${k} 姿勢が有限`);
  }
}
// 特別な条件（巡礼）
function battle(rule, a = 'hibana', b = 'rio') { return new HN.Battle(HN.CHARS[a], HN.CHARS[b], { skipIntro: true, rule, koLen: 10 }); }
{ const bt = battle({ minHp: 1, ringoutOnly: true }); bt.applyDamage(bt.F[0], bt.F[1], 999, 'x'); ok(bt.F[1].hp === 1, 'minHp で体力 1 に止まる'); }
{ const bt = battle({ parryWin: 3 }); bt.stats.parries[0] = 3; bt.step([HN.NOINPUT, HN.NOINPUT]); ok(bt.wins[0] === 1, '弾き 3 回で勝ち'); }
{ const bt = battle({ drain: 5 }); for (let i = 0; i < 60; i++) bt.step([HN.NOINPUT, HN.NOINPUT]); ok(bt.wins[1] === 1, '体力が減り続けて負け'); }
{ const bt = battle({ ringoutWin: true }); bt.doRingout(bt.F[1]); ok(bt.wins[0] === bt.rounds, '場外で即決着'); }
{ const bt = battle({ ringoutOnly: true, minHp: 1 }); bt.time = 1; bt.step([HN.NOINPUT, HN.NOINPUT]); ok(bt.wins[1] === 1, '場外のみ：時間切れは負け'); }
{ const bt = battle({ noGuard: true }); const g = Object.assign({}, HN.NOINPUT, { G: 1, pG: 1 }); for (let i = 0; i < 5; i++) bt.step([g, HN.NOINPUT]); ok(bt.F[0].state !== 'guard', 'ガード不可'); }
// ラウンドをまたいで状態が残らない
{ const bt = battle({}); bt.doRingout(bt.F[1]); for (let i = 0; i < 40; i++) bt.step([HN.NOINPUT, HN.NOINPUT]); ok(!bt.F[1].ringout && bt.F[1].y === 0, '場外のあと次のラウンドで元に戻る'); }
// 弾き：ガードを押した直後の 7 フレーム
{
  const bt = battle({}, 'hibana', 'garmund');
  const N = HN.NOINPUT;
  bt.step([N, Object.assign({}, N, { pV: 1, V: 1 })]);
  let parried = false;
  for (let i = 0; i < 40; i++) { bt.step([Object.assign({}, N, { G: i >= 15 ? 1 : 0, pG: i === 15 ? 1 : 0 }), N]); if (bt.stats.parries[0]) parried = true; }
  ok(parried, '当たる直前のガードで弾ける');
  const bt2 = battle({}, 'hibana', 'garmund');
  bt2.step([N, Object.assign({}, N, { pV: 1, V: 1 })]);
  for (let i = 0; i < 40; i++) bt2.step([Object.assign({}, N, { G: 1, pG: i === 0 ? 1 : 0 }), N]);
  ok(bt2.stats.parries[0] === 0 && bt2.stats.blocks[0] === 1, '押しっぱなしのガードでは弾けない（受ける）');
}
// 縦は横移動でかわせ、横は捕まえる
{
  const N = HN.NOINPUT;
  const trial = (btn) => {
    const bt = battle({}, 'hibana', 'hibana');
    bt.F[1].pos.set(0, 0, 0.3); bt.F[1].computePose(bt); bt.F[0].computePose(bt);
    bt.step([N, Object.assign({}, N, { ['p' + btn]: 1, [btn]: 1 })]);
    for (let i = 0; i < 3; i++) bt.step([N, N]);
    bt.step([Object.assign({}, N, { lat: 1 }), N]);
    for (let i = 0; i < 30; i++) bt.step([Object.assign({}, N, { lat: 1 }), N]);
    return bt.stats.hits[1];
  };
  ok(trial('V') === 0, '縦斬りは横移動でかわせる');
  ok(trial('H') >= 1, '横斬りは横移動を捕まえる');
}
console.log(`合格 ${pass}　不合格 ${fail}`);
process.exit(fail ? 1 : 0);
