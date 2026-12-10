// ルールの確かめ（画面なし）。使い方: node tools/rules_test.js
const RF4 = require('./load.js');
require('../js/goals.js');
const { Sim, data: D, Goals } = RF4;
const { MONTH } = D;
let ok = 0, ng = 0;
function t(name, cond, info) {
  if (cond) ok++; else { ng++; console.log('NG', name, info === undefined ? '' : JSON.stringify(info)); }
}
const fresh = seed => { const S = Sim.newGame(seed == null ? 3 : seed); S.ev = []; return S; };
const clone = S => Sim.load(Sim.save(S));

// ---- 決まった種なら同じ世界になる・保存して戻せる
{
  const a = fresh(11), b = fresh(11);
  Sim.step(a, 300); Sim.step(b, 300);
  t('同じ種は同じ結果', Sim.save(a) === Sim.save(b));
  const c = clone(a);
  Sim.step(a, 200); Sim.step(c, 200);
  t('保存→読みこみ→続きが同じ', Sim.save(a) === Sim.save(c));
  const d = fresh(12); Sim.step(d, 300);
  t('別の種は別の世界', Sim.save(a) !== Sim.save(d));
}
// ---- はじめの状態
{
  const S = fresh();
  t('はじめは村', S.c.rievel.L === 1 && S.c.rievel.owner === 'player');
  t('はじめの勢力圏は1', Sim.sphere(S, 'player').length === 1);
  t('AI ははじめから交易している', S.routes.filter(r => r.owner !== 'player').length >= 6, S.routes.length);
  t('はじめは解放なし', !S.unlock.build && !S.unlock.war);
  t('辺境伯の都は知っている', S.known.galvan && S.known.porta);
}
// ---- 相場
{
  const S = fresh();
  const f = 'elves';
  const m0 = Sim.priceMult(S, f, 'grain');
  S.f[f].stock.grain += 200;
  const m1 = Sim.priceMult(S, f, 'grain');
  t('在庫が増えると値が下がる', m1 < m0, [m0, m1]);
  S.f[f].stock.grain = 0;
  t('在庫が尽きると「とても欲しい」', Sim.want(S, f, 'grain') === 3);
  t('売るほど平均の値は下がる', Sim.priceFor(S, f, 'grain', 40) < Sim.priceFor(S, f, 'grain', 2));
}
// ---- 交易路
{
  const S = fresh();
  const g0 = S.f.player.gold, t0 = S.f.player.stock.timber;
  const r = Sim.playerOpenRoute(S, 'sylvarie', 'grain', 'timber');
  t('交易路をひらける', r.ok, r);
  t('隊商は1つまで（村）', !Sim.playerOpenRoute(S, 'milden', 'grain', null).ok);
  let earned = 0, got = 0;
  for (let i = 0; i < 40; i++) { Sim.step(S, 1); S.ev.forEach(e => { if (e.t === 'sale' && e.owner === 'player') earned += e.earned; if (e.t === 'deliver' && e.owner === 'player' && e.got) got += e.got.n; }); S.ev = []; }
  t('麦が売れて金が入る', earned > 0 && S.f.player.gold > g0, [earned, S.f.player.gold]);
  t('木材が届く', got > 0 && S.f.player.stock.timber > t0, [got, S.f.player.stock.timber]);
  t('友好が育つ', Sim.rel(S, 'player', 'elves') > 5);
  t('建物が解放される（1往復）', S.unlock.build);
  const pv = Sim.routePreview(S, 'player', 'rievel', 'sylvarie', 'grain', 'timber');
  t('見積もりが出る', pv.ok && pv.days > 0 && pv.cap > 0, pv);
}
// ---- 格上げ・建物
{
  const S = fresh();
  t('材料が足りなければ格上げできない', !Sim.upgradeCity(S, 'rievel').ok);
  S.f.player.stock.timber = 100; S.f.player.gold = 500;
  t('格上げできる', Sim.upgradeCity(S, 'rievel').ok && S.c.rievel.L === 2);
  t('材料を払った', S.f.player.stock.timber === 60 && S.f.player.gold === 420);
  t('町は隊商2つ', Sim.caravanCap(S, 'player') === 2);
  S.f.player.stock.timber = 500; S.f.player.stock.iron = 100; S.f.player.gold = 2000;
  t('市場を建てる', Sim.build(S, 'rievel', 'market').ok);
  t('市場で隊商+1', Sim.caravanCap(S, 'player') === 3);
  t('市場は1つまで', !Sim.build(S, 'rievel', 'market').ok);
  Sim.build(S, 'rievel', 'farm'); Sim.build(S, 'rievel', 'farm');
  const r = Sim.build(S, 'rievel', 'farm');
  t('区画が足りないと建てられない', !r.ok && /区画/.test(r.why), r);
  t('城壁は区画を使わない', Sim.build(S, 'rievel', 'walls').ok && Sim.slotsUsed(S, 'rievel') === 3);
  t('造船所は港だけ', Sim.canBuild(S, 'rievel', 'shipyard').never !== true);
  S.c.milden.owner = 'player';
  t('内陸に造船所は建たない', Sim.canBuild(S, 'milden', 'shipyard').never === true);
}
// ---- 兵・傭兵・自警団
{
  const S = fresh();
  S.unlock.war = true;
  S.f.player.gold = 1000; S.f.player.stock.arms = 0;
  t('武具がなければ兵は集まらない', !Sim.playerRecruit(S, 'rievel', 2).ok);
  const g = S.f.player.gold, n0 = S.c.rievel.gar;
  t('傭兵は金だけで雇える', Sim.playerRecruit(S, 'rievel', 2, true).ok && S.f.player.gold === g - 2 * D.MERC.gold && S.c.rievel.gar === n0 + 2);
  S.f.player.stock.arms = 50;
  t('武具があれば安く集まる', Sim.playerRecruit(S, 'rievel', 2).ok && S.f.player.stock.arms === 40);
  S.c.rievel.gar = 0;
  Sim.step(S, MONTH - (S.day % MONTH));
  t('自警団が少しずつ戻る', S.c.rievel.gar >= 1, S.c.rievel.gar);
  t('置ける兵には上限がある', !Sim.playerRecruit(S, 'rievel', 99, true).ok || S.c.rievel.gar <= Sim.garCap(S, 'rievel'));
}
// ---- 戦・包囲・陥落
{
  const S = fresh();
  S.unlock.war = true;
  const r0 = Sim.playerOpenRoute(S, 'milden', 'grain', null);
  t('ミルデンと交易', r0.ok);
  t('戦争中でなければ攻められない', !Sim.playerMarch(S, 'rievel', 1, 'milden').ok);
  t('宣戦できる', Sim.playerDeclareWar(S, 'milden').ok && Sim.isWar(S, 'player', 'milden'));
  t('戦になると交易路が閉じる', !S.routes.some(r => r.owner === 'player' && r.to === 'milden'));
  S.c.rievel.gar = 30;
  const m = Sim.playerMarch(S, 'rievel', 28, 'milden');
  t('出陣できる', m.ok, m);
  let cap = null;
  for (let i = 0; i < 120 && !cap; i++) { Sim.step(S, 1); S.ev.forEach(e => { if (e.t === 'capture') cap = e; }); S.ev = []; }
  t('包囲して奪える', cap && cap.city === 'milden' && S.c.milden.owner === 'player', cap);
  t('勢力圏が増える', Sim.sphere(S, 'player').length >= 2);
  t('奪った町は不穏', S.c.milden.unrest > 0);
}
{
  const S = fresh();
  S.unlock.war = true;
  Sim.playerDeclareWar(S, 'milden');
  S.c.rievel.gar = 30; S.c.milden.gar = 12; S.c.milden.walls = 1;
  Sim.playerMarch(S, 'rievel', 10, 'milden');
  Sim.playerMarch(S, 'rievel', 10, 'milden');
  let at = [];
  for (let i = 0; i < 40 && !at.length; i++) { Sim.step(S, 1); at = S.armies.filter(a => a.owner === 'player' && a.at === 'milden' && a.mode === 'siege'); }
  t('同じ町を囲む自軍はひとつにまとまる', at.length === 1, S.armies.map(a => [a.owner, a.mode, a.at, Math.round(a.troops)]));
}
{
  const S = fresh();
  S.unlock.war = true;
  Sim.playerDeclareWar(S, 'march');
  S.c.rievel.gar = 2;
  const p = Sim.findPath(S, 'rievel', 'galvan', 'player', 'army');
  t('軍勢は敵の町を通り抜けない', !p || !p.slice(1, -1).some(c => S.c[c].owner === 'march'), p);
  const fc = Sim.siegeForecast(S, 'player', 3, 1, 'duran');
  t('城壁の固い町は見込みが悪い', !fc.win, fc);
}
// ---- 外交
{
  const S = fresh();
  S.unlock.gift = true; S.unlock.ally = true;
  const r0 = Sim.rel(S, 'player', 'milden');
  S.f.player.gold = 1000;
  const g1 = Sim.gift(S, 'milden', 80);
  t('贈り物で友好が上がる', g1.ok && Sim.rel(S, 'player', 'milden') > r0);
  const v1 = Sim.giftValue(S, 'milden', 80);
  t('重ねて贈ると効きめが落ちる', v1 < g1.v, [g1.v, v1]);
  t('友好が足りなければ同盟できない', !Sim.allianceCheck(S, 'republic').ok);
  for (let i = 0; i < 8; i++) Sim.gift(S, 'republic', 120);
  t('贈り物で上がる友好には上限がある', Sim.rel(S, 'player', 'republic') <= D.GIFT_CAP + 0.01 && !Sim.gift(S, 'republic', 120).ok, Sim.rel(S, 'player', 'republic'));
  S.rel[Sim.pk('player', 'republic')] = 90;
  t('友好が高ければ同盟できる', Sim.proposeAlliance(S, 'republic').ok);
  t('同盟国の町は勢力圏', Sim.sphere(S, 'player').length === 1 + Sim.citiesOf(S, 'republic').length);
  S.c.rievel.gar = 30;
  S.rel[Sim.pk('player', 'harst')] = 50;
  const vc = Sim.vassalCheck(S, 'harst');
  t('小さな町は友好と兵力で臣従する', vc.ok, vc);
  Sim.demandVassal(S, 'harst');
  t('臣従させた', S.f.harst.overlord === 'player');
  t('臣従の町も勢力圏', Sim.sphere(S, 'player').includes('harst'));
}
// ---- 依頼
{
  const S = fresh();
  const q = Sim.addReq(S, { kind: 'aid', from: 'milden', g: 'grain', n: 10, city: 'milden', gold: 30, rel: 10, until: S.day + 60 });
  const g0 = S.f.player.stock.grain, r0 = Sim.rel(S, 'player', 'milden');
  t('支援の依頼に応じる', Sim.answerReq(S, q.id, true).ok && S.f.player.stock.grain === g0 - 10);
  for (let i = 0; i < 30; i++) Sim.step(S, 1);
  t('荷が届くと友好が上がる', Sim.rel(S, 'player', 'milden') >= r0 + 9, [r0, Sim.rel(S, 'player', 'milden')]);
  const q2 = Sim.addReq(S, { kind: 'ultimatum', from: 'march', gold: 99999, until: S.day + 30 });
  t('金が足りなければ払えない', !Sim.answerReq(S, q2.id, true).ok);
}
// ---- 結末
{
  const S = fresh();
  t('勢力圏が足りなければ会議は開けない', !Sim.convene(S).ok);
  ['milden', 'elves', 'republic', 'dwarves'].forEach(f => { S.ally[Sim.pk('player', f)] = 0; });
  t('勢力圏7以上', Sim.sphere(S, 'player').length >= 7);
  S.c.torn.gar += 12;
  const c = Sim.convene(S);
  t('会議を開ける', c.ok && S.council);
  t('辺境伯が阻みに来る（狙いがリーヴェル）', S.f.march.ai.intent && S.f.march.ai.intent.target === 'player');
  t('会議の日は月の変わり目', S.council.due % MONTH === 0 && S.council.due - S.day > 3 * MONTH && S.council.due - S.day <= 4 * MONTH, [S.day, S.council.due]);
  S.c.rievel.gar = 60; S.c.rievel.walls = 3;
  let n = 0, strike = null, passed = false;
  while (S.phase === 'play' && n++ < 400) {
    Sim.step(S, 1);
    if (!strike && S.council && S.council.strikeId) strike = S.armies.find(a => a.id === S.council.strikeId);
    if (strike && S.armies.includes(strike) && strike.mode === 'march') {
      const here = strike.path[strike.ei];
      if (here !== strike.path[0] && here !== 'rievel' && Sim.isWar(S, 'march', S.c[here].owner)) passed = true;
    }
  }
  t('会議のあいだに辺境伯の本隊がリーヴェルへ向かう', strike && strike.target === 'rievel' && strike.force, strike && { n: strike.troops, path: strike.path });
  t('本隊は敵の町の脇を抜けて進む', passed || (strike && strike.path.some(c => c !== 'rievel' && S.c[c].owner !== 'march')), strike && strike.path);
  t('本隊を退けると記録が残る', S.council && S.council.repelled === 'rievel', S.council && S.council.repelled);
  t('守りぬけば盟主になる', S.phase === 'won', [S.phase, S.result, S.day]);
}
{
  // 守りが薄いと、本隊にリーヴェルを落とされる
  const S = fresh();
  ['milden', 'elves', 'republic', 'dwarves'].forEach(f => { S.ally[Sim.pk('player', f)] = 0; });
  Sim.convene(S);
  D.CITY_IDS.forEach(c => { if (S.c[c].owner === 'march') S.c[c].gar += 20; });
  ['milden', 'elves', 'republic', 'dwarves'].forEach(f => { S.f[f].ai.noRelief = true; });
  let n = 0;
  while (S.phase === 'play' && n++ < 200) { S.c.rievel.gar = Math.min(S.c.rievel.gar, 1); S.armies.forEach(a => { if (a.owner !== 'march' && a.at === 'rievel') a.troops = 0.01; }); Sim.step(S, 1); }
  t('守りが薄いと本隊にリーヴェルを落とされる', S.phase === 'lost' && S.result.kind === 'rievel', [S.phase, S.result]);
}
{
  // 和約の間でも、会議を阻むために辺境伯は攻めてくる
  const S = fresh();
  ['milden', 'elves', 'republic', 'dwarves'].forEach(f => { S.ally[Sim.pk('player', f)] = 0; });
  S.truce[Sim.pk('player', 'march')] = S.day + 300;
  Sim.convene(S);
  Sim.step(S, 30);
  t('会議のあいだは和約を破って宣戦してくる', Sim.isWar(S, 'march', 'player'));
}
// ---- 友好の表示と同盟のしきい値
{
  const S = fresh();
  S.unlock.ally = true;
  S.rel[Sim.pk('player', 'republic')] = 39.6;
  const c = Sim.allianceCheck(S, 'republic');
  t('同盟の理由に、いまの友好（切り捨て）と両方のしきい値', !c.ok && /いま39/.test(c.why) && /脅かされ/.test(c.why), c.why);
}
{
  const S = fresh();
  Sim.declareWar(S, 'march', 'player', 'test');
  S.c.rievel.gar = 0;
  S.armies.push({ id: S.nextId++, owner: 'march', troops: 20, n0: 20, q: 1.2, at: null, from: 'milden', target: 'rievel', path: ['milden', 'rievel'], ei: 0, d: 0, mode: 'march', home: 'galvan', born: S.day });
  let n = 0;
  while (S.phase === 'play' && n++ < 200) Sim.step(S, 1);
  t('リーヴェルが落ちると負け', S.phase === 'lost' && S.result.kind === 'rievel', S.result);
}
// ---- 世界はひとりでに動く（何もしない）
{
  const S = fresh(21);
  const own0 = JSON.stringify(D.CITY_IDS.map(c => S.c[c].owner));
  Sim.step(S, 30 * MONTH);
  const own1 = JSON.stringify(D.CITY_IDS.map(c => S.c[c].owner));
  t('何もしなくても戦が起きる', S.news.some(n => n.k === 'war') || Object.keys(S.war).length > 0);
  t('何もしなくても持ち主が変わる', own0 !== own1 || S.phase !== 'play');
  t('道しるべは何か示す', Goals.list(fresh()).length >= 1);
}
console.log('rules_test: ' + ok + ' ok, ' + ng + ' ng');
process.exit(ng ? 1 : 0);
