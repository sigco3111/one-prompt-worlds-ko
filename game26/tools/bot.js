// 自動プレイ（画面なし）。方針ごとに、結末までの月数と出来事を見る。
// 使い方: node tools/bot.js <方針|all> [--seed=N] [--months=120] [--v] [--runs=N]
//  方針: idle（何もしない） trader（交易と街づくりだけ） merchant（交易＋贈り物なしの外交。兵は会議の守りだけ）
//        diplomat（交易＋外交） warlord（交易＋武力）
//        smart（全部を使う） guide（画面右上の「道しるべ」に出たことだけをする）
// ボットが知る情報: 画面に出る値（相場・友好・兵力・依頼）と同じものを Sim の関数から読む。入力は Sim のプレイヤー用関数だけ。
const RF4 = require('./load.js');
require('../js/goals.js');
const { Sim, data: D, Goals } = RF4;
const { GOODS, GOOD_IDS, FACTIONS, CITIES, CITY_IDS, UPGRADE, BUILDINGS, MONTH } = D;

const args = process.argv.slice(2);
const opt = k => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : null; };
const pol0 = args.find(a => !a.startsWith('--')) || 'smart';
const seed0 = +(opt('seed') || 1);
const months = +(opt('months') || 120);
const verbose = args.includes('--v');
const runs = +(opt('runs') || 1);

const has = (S, cost) => Sim.canPay(S, 'player', cost).ok;

function wantMap(S, pol) {
  const P = S.f.player, rv = S.c.rievel, L = rv.L;
  const up = UPGRADE[L] || {};
  const w = { grain: 0.4, timber: 0.6, iron: 0.6, arms: 0.5, wool: 0.3, cloth: 0.6, crystal: 0.4 };
  if (P.stock.timber < (up.timber || 0) + 40) w.timber = 2.6;
  if ((L < 3 && P.stock.iron < 25) || (Sim.citiesOf(S, 'player').some(c => S.c[c].b.smithy) && P.stock.iron < 40)) w.iron = 2;
  if (L >= 3 && P.stock.cloth < 50) w.cloth = 2.2;
  if (L >= 4 && P.stock.crystal < 20) w.crystal = 2.4;
  if (Sim.citiesOf(S, 'player').some(c => S.c[c].b.weaver) && P.stock.wool < 30) w.wool = 1.8;
  if ((pol === 'warlord' || pol === 'smart') && P.stock.arms < 60 && S.unlock.war) w.arms = 1.6;
  if (P.hungry || P.stock.grain < Sim.needs(S, 'player').grain * 2) w.grain = 2.5;
  return w;
}
function bestRoute(S, pol, onlySell, onlyCity) {
  const w = wantMap(S, pol);
  let best = null;
  CITY_IDS.forEach(c => {
    if (onlyCity && c !== onlyCity) return;
    const o = S.c[c].owner;
    if (o === 'player' || !S.known[c] || !Sim.tradeOk(S, 'player', o).ok) return;
    if (Sim.routesOf(S, 'player').some(r => r.to === c)) return;
    const home = Sim.bestHome(S, 'player', c);
    if (!home) return;
    const sells = [null].concat(GOOD_IDS.filter(g => Sim.avail(S, 'player', g) >= 8 && w[g] < 2));
    const buys = [null].concat(GOOD_IDS.filter(g => Sim.avail(S, o, g) >= 5));
    sells.forEach(sg => {
      if (onlySell && sg !== onlySell) return;
      buys.forEach(bg => {
        if (!sg && !bg) return;
        if (sg && sg === bg) return;
        const pv = Sim.routePreview(S, 'player', home, c, sg, bg);
        if (!pv.ok) return;
        let v = 0;
        if (sg) v += pv.sellGold - pv.sellN * GOODS[sg].base * 0.6;
        if (bg) v += pv.buyN * GOODS[bg].base * w[bg] - pv.buyGold;
        const sc = v / Math.max(8, pv.days);
        if (!best || sc > best.sc) best = { c, home, sg, bg, sc, v };
      });
    });
  });
  return best;
}
function manageTrade(S, pol) {
  const cap = Sim.caravanCap(S, 'player');
  let guard = 0;
  while (Sim.routesOf(S, 'player').length < cap && guard++ < 4) {
    const b = bestRoute(S, pol);
    if (!b || b.v < 5) break;
    const r = Sim.playerOpenRoute(S, b.c, b.sg, b.bg, b.home);
    if (!r.ok) break;
  }
  // 3か月ごとに品を見なおす
  if (S.day % 90 < 10) {
    const w = wantMap(S, pol);
    Sim.routesOf(S, 'player').forEach(r => {
      const o = S.c[r.to].owner;
      const pv0 = Sim.routePreview(S, 'player', r.home, r.to, r.sell, r.buy);
      if (!pv0.ok) { Sim.closeRoute(S, r.id); return; }
      let bestV = -1e9, bs = r.sell, bb = r.buy;
      const sells = [null].concat(GOOD_IDS.filter(g => Sim.avail(S, 'player', g) >= 8 && w[g] < 2));
      const buys = [null].concat(GOOD_IDS.filter(g => Sim.avail(S, o, g) >= 5));
      sells.forEach(sg => buys.forEach(bg => {
        if (sg && sg === bg) return;
        const pv = Sim.routePreview(S, 'player', r.home, r.to, sg, bg);
        if (!pv.ok) return;
        let v = 0;
        if (sg) v += pv.sellGold - pv.sellN * GOODS[sg].base * 0.6;
        if (bg) v += pv.buyN * GOODS[bg].base * w[bg] - pv.buyGold;
        if (v > bestV) { bestV = v; bs = sg; bb = bg; }
      }));
      if (bestV < 3) Sim.closeRoute(S, r.id);
      else Sim.setRouteGoods(S, r.id, bs, bb);
    });
  }
}
function answer(S, pol) {
  S.reqs.slice().forEach(q => {
    let yes = false;
    switch (q.kind) {
      case 'aid': yes = S.f.player.stock[q.g] >= q.n + (q.g === 'grain' ? 10 : 0); break;
      case 'trade': yes = true; break;
      case 'ally': yes = pol !== 'trader'; break;
      case 'callToArms': yes = pol === 'guide' ? Sim.blocPower(S, 'player') > Sim.power(S, q.enemy) * 0.4 && S.c.rievel.gar >= 8 : pol === 'smart' || pol === 'warlord' ? Sim.blocPower(S, 'player') > Sim.power(S, q.enemy) * 0.7 : false; break;
      case 'defend': yes = (pol === 'smart' || pol === 'guide' || pol === 'warlord') && Sim.troopsOf(S, 'player') >= q.n + 3; break;
      case 'vassalOffer': yes = pol !== 'trader'; break;
      case 'peace': yes = !S.council || q.from !== 'march'; break;
      case 'surrender': yes = true; break;
      case 'ultimatum': yes = S.f.player.gold >= q.gold + 50 && (pol === 'trader' || Sim.blocPower(S, 'player') < Sim.power(S, q.from) * 0.8); break;
    }
    if (q.kind === 'idle') yes = false;
    if (yes) {
      const r = Sim.answerReq(S, q.id, true);
      if (r.ok && q.kind === 'defend') {
        const home = Sim.citiesOf(S, 'player').sort((a, b) => S.c[b].gar - S.c[a].gar)[0];
        Sim.playerMarch(S, home, Math.min(S.c[home].gar - 1, q.n + 1), q.city);
      }
      if (!r.ok) Sim.answerReq(S, q.id, false);
    } else if (pol !== 'idle') Sim.answerReq(S, q.id, false);
  });
}
const BUILD_PRI = {
  trader: ['farm', 'market', 'weaver', 'farm', 'shipyard', 'smithy', 'farm', 'walls'],
  merchant: ['farm', 'market', 'weaver', 'farm', 'shipyard', 'walls', 'smithy', 'farm'],
  diplomat: ['farm', 'market', 'weaver', 'farm', 'smithy', 'walls', 'shipyard', 'barracks'],
  warlord: ['farm', 'market', 'smithy', 'barracks', 'walls', 'smithy', 'farm', 'walls'],
  smart: ['farm', 'market', 'smithy', 'barracks', 'walls', 'farm', 'walls', 'weaver', 'shipyard'],
  guide: ['market', 'farm', 'smithy', 'farm', 'walls', 'barracks', 'weaver', 'shipyard']
};
function buildUp(S, pol) {
  const rv = S.c.rievel;
  // 格上げを優先（区画が空くまで建てない）
  const up = UPGRADE[rv.L];
  if (up && has(S, up)) { Sim.upgradeCity(S, 'rievel'); return; }
  const keep = up ? up : {};
  const list = BUILD_PRI[pol] || BUILD_PRI.smart;
  const cnt = {};
  for (const b of list) {
    cnt[b] = (cnt[b] || 0) + 1;
    if ((rv.b[b] || 0) >= cnt[b]) continue;
    const c = Sim.canBuild(S, 'rievel', b);
    if (c.never || c.max) continue;
    if (!c.ok) return; // 順番を守る
    // 格上げの材料は残す
    const cost = Sim.buildCost(S, 'rievel', b);
    let ok = true;
    for (const k in cost) { const have = k === 'gold' ? S.f.player.gold : S.f.player.stock[k]; if (keep[k] && have - cost[k] < keep[k] * 0.5 && rv.L < 4) ok = false; }
    if (!ok && rv.L >= 2) return;
    Sim.build(S, 'rievel', b);
    return;
  }
  // 取った都市にも畑と城壁
  Sim.citiesOf(S, 'player').forEach(c => {
    if (c === 'rievel') return;
    ['market', 'walls', 'farm'].forEach(b => { if (Sim.canBuild(S, c, b).ok && S.f.player.gold > 250) Sim.build(S, c, b); });
  });
}
function diplomacy(S, pol) {
  if (!S.unlock.gift) return;
  // 同盟・臣従
  D.FACTION_IDS.forEach(f => {
    if (f === 'player' || !S.f[f].alive) return;
    if (pol !== 'trader' && Sim.allianceCheck(S, f).ok && f !== 'march') Sim.proposeAlliance(S, f);
    if (pol !== 'trader' && FACTIONS[f].minor && Sim.vassalCheck(S, f).ok) Sim.demandVassal(S, f);
  });
  // 贈り物
  const reserve = (UPGRADE[S.c.rievel.L] || {}).gold || 0;
  if ((pol === 'diplomat' || pol === 'smart' || pol === 'guide') && S.f.player.gold > reserve + 180) {
    let best = null;
    D.FACTION_IDS.forEach(f => {
      if (f === 'player' || f === 'march' || !S.f[f].alive || Sim.isAlly(S, 'player', f) || S.f[f].overlord || Sim.isWar(S, 'player', f)) return;
      const c = Sim.allianceCheck(S, f);
      const gap = (c.need || 50) - Sim.rel(S, 'player', f);
      const n = Sim.citiesOf(S, f).length;
      if (gap <= 0) return;
      const sc = n / gap;
      if (!best || sc > best.sc) best = { f, sc };
    });
    if (best) Sim.gift(S, best.f, 60);
  }
  // 贈り物で上がりきったら、その国へ交易路をひらく（道しるべの助言どおり）
  if (pol === 'diplomat' || pol === 'smart' || pol === 'guide' || pol === 'merchant') {
    let tgt = null;
    D.FACTION_IDS.forEach(f => {
      if (f === 'player' || f === 'march' || !S.f[f].alive || Sim.isAlly(S, 'player', f) || S.f[f].overlord || Sim.isWar(S, 'player', f)) return;
      if (Sim.rel(S, 'player', f) < (pol === 'merchant' ? 15 : D.GIFT_CAP - 0.5)) return;
      const n = Sim.citiesOf(S, f).length;
      if (!tgt || n > tgt.n) tgt = { f, n };
    });
    if (tgt && !Sim.routesOf(S, 'player').some(r => S.c[r.to].owner === tgt.f)) {
      let b = null;
      Sim.citiesOf(S, tgt.f).forEach(c => { const x = bestRoute(S, pol, null, c); if (x && (!b || x.sc > b.sc)) b = x; });
      if (b) {
        if (Sim.routesOf(S, 'player').length >= Sim.caravanCap(S, 'player')) {
          const r0 = Sim.routesOf(S, 'player').filter(r => r.to !== 'sylvarie' && S.c[r.to].owner !== tgt.f).sort((x, y) => ((x.last && x.last.earned) || 0) - ((y.last && y.last.earned) || 0))[0];
          if (r0) Sim.closeRoute(S, r0.id);
        }
        Sim.playerOpenRoute(S, b.c, b.sg, b.bg, b.home);
      }
    }
  }
}
function military(S, pol) {
  if (!S.unlock.war) return;
  const P = S.f.player;
  const tr = Sim.troopsOf(S, 'player');
  let target = pol === 'warlord' ? 40 : pol === 'smart' ? (S.council || Sim.isWar(S, 'player', 'march') ? 45 : 22) : pol === 'council' ? 30 : pol === 'guide' ? 10 : pol === 'diplomat' ? 8 : 4;
  if (S.f.march.ai.intent && S.f.march.ai.intent.target === 'player') target += 10;
  if (tr < target) {
    const n = Math.min(5, target - tr, Math.floor((P.gold - 60) / D.RECRUIT.gold), Math.floor(P.stock.arms / D.RECRUIT.arms));
    const cs = Sim.citiesOf(S, 'player').sort((a, b) => (Sim.garCap(S, b) - S.c[b].gar) - (Sim.garCap(S, a) - S.c[a].gar));
    if (n >= 1) Sim.playerRecruit(S, cs[0], n);
    else {
      // 武具がなければ傭兵（金に余裕があるとき）
      const m = Math.min(5, target - tr, Math.floor((P.gold - 150) / D.MERC.gold));
      if (m >= 1) Sim.playerRecruit(S, cs[0], m, true);
    }
  }
  if (pol === 'guide' || pol === 'diplomat' || pol === 'trader' || pol === 'council') return;
  // 攻める
  const myArmies = S.armies.filter(a => a.owner === 'player' && !a.aid && (a.mode === 'march' || a.mode === 'siege'));
  if (myArmies.length) return;
  let cand = [];
  CITY_IDS.forEach(c => {
    const o = S.c[c].owner;
    if (o === 'player' || Sim.friendly(S, 'player', o)) return;
    const atWar = Sim.isWar(S, 'player', o);
    if (!atWar) {
      if (pol === 'smart' && o !== 'march') return;
      if (pol === 'warlord' && !(FACTIONS[o].minor || o === 'march')) return;
      if (pol === 'smart' && !(Sim.blocPower(S, 'player') > Sim.power(S, 'march') * 1.3)) return;
      if (!Sim.warCheck(S, o).ok) return;
      if (pol === 'warlord' && o === 'march' && Sim.blocPower(S, 'player') < Sim.power(S, 'march') * 1.2) return;
    }
    Sim.citiesOf(S, 'player').forEach(h => {
      const p = Sim.findPath(S, h, c, 'player', 'army');
      if (!p) return;
      const sp = S.c[h].gar - 2;
      const fc = Sim.siegeForecast(S, 'player', sp, Sim.quality(S, 'player', h), c);
      if (fc.ratio < 1.4) return;
      cand.push({ c, o, h, sp, days: Sim.pathDays(p, 'army'), atWar, ratio: fc.ratio });
    });
  });
  cand.sort((a, b) => (b.atWar - a.atWar) || (a.days - b.days));
  const t = cand[0];
  if (!t) return;
  if (!t.atWar) { const r = Sim.playerDeclareWar(S, t.o); if (!r.ok) return; }
  Sim.playerMarch(S, t.h, Math.floor(t.sp), t.c);
}
// 味方の都市へ守りの兵を送る
function sendDefenders(S, city) {
  const o = S.c[city].owner;
  if (!(o === 'player' || Sim.friendly(S, 'player', o))) return;
  if (S.armies.some(a => a.owner === 'player' && (a.target === city || a.at === city))) return;
  const home = Sim.citiesOf(S, 'player').sort((a, b) => S.c[b].gar - S.c[a].gar)[0];
  const n = Math.floor(S.c[home].gar - 4);
  if (n >= 3 && home !== city) Sim.playerMarch(S, home, n, city);
}
// リーヴェルの守りを固める（兵 → 傭兵、城壁）
function defendRievel(S, target) {
  const P = S.f.player, rv = S.c.rievel;
  if (rv.walls < 3) Sim.build(S, 'rievel', 'walls');
  const lim = Math.min(Sim.garCap(S, 'rievel'), target);
  const n = Math.min(Math.floor(lim - rv.gar), Math.floor((P.gold - 40) / D.RECRUIT.gold), Math.floor(P.stock.arms / D.RECRUIT.arms));
  if (n >= 1) Sim.playerRecruit(S, 'rievel', n);
  const m = Math.min(Math.floor(lim - rv.gar), Math.floor((P.gold - 40) / D.MERC.gold));
  if (m >= 1) Sim.playerRecruit(S, 'rievel', m, true);
}
// 道しるべだけに従う
function guideAct(S) {
  const gl = Goals.list(S).slice(0, 3);
  answer(S, 'guide');
  for (const g of gl) {
    const id = g.id.split(':')[0];
    if (id === 'first') { const r = Sim.playerOpenRoute(S, 'sylvarie', 'grain', 'timber'); void r; }
    else if (id.startsWith('up') && g.ready) Sim.upgradeCity(S, 'rievel');
    else if (id === 'build1') { if (!Sim.build(S, 'rievel', 'market').ok) Sim.build(S, 'rievel', 'farm'); }
    else if (id === 'idle' || id === 'opp') { const b = bestRoute(S, 'guide', null, g.city) || bestRoute(S, 'guide'); if (b) Sim.playerOpenRoute(S, b.c, b.sg, b.bg, b.home); }
    else if (id === 'iron' && g.city) { const b = bestRoute(S, 'guide', null, g.city); if (b) Sim.playerOpenRoute(S, b.c, b.sg, 'iron', b.home); }
    else if (id === 'hunger') { Sim.build(S, 'rievel', 'farm'); }
    else if (id === 'troops' || id === 'threat') { military(S, 'guide'); if (id === 'threat') Sim.build(S, 'rievel', 'walls'); }
    else if (id === 'arms' && g.city && g.city !== 'rievel') { const b = bestRoute(S, 'guide', null, g.city); if (b && !Sim.routesOf(S, 'player').some(r => r.buy === 'arms')) { if (Sim.routesOf(S, 'player').length >= Sim.caravanCap(S, 'player')) { const r0 = Sim.routesOf(S, 'player').find(r => r.to !== 'sylvarie'); if (r0) Sim.closeRoute(S, r0.id); } Sim.playerOpenRoute(S, g.city, b.sg, 'arms', b.home); } }
    else if (id === 'crown') diplomacy(S, 'guide');
    else if ((id === 'supplier' || id === 'march7') && g.city) { diplomacy(S, 'guide'); sendDefenders(S, g.city); }
    else if (id === 'convene') { defendRievel(S, 20); if (S.c.rievel.gar >= 15 || S.f.player.gold < 100) Sim.convene(S); }
    else if (id === 'strike') defendRievel(S, 40);
  }
  // 区画が余っていれば建てる（「建てる」札を開けば分かる範囲）
  if (S.day % 60 < 10) buildUp(S, 'guide');
  if (S.day % 90 < 10) manageTrade(S, 'guide');
}
function convene(S, pol) {
  if (!S.councilReady || S.council) return;
  const tr = Sim.troopsOf(S, 'player');
  const rv = S.c.rievel;
  // diplomat は守りを待たずに開く（同盟国の援軍だけを頼る）
  const ready = !Sim.councilCheck(S).marchThreat || (rv.gar >= 20 && rv.walls >= 2) || (pol === 'guide' && rv.gar >= 18) || pol === 'diplomat';
  if (ready) Sim.convene(S);
  else defendRievel(S, 20);
}
function act(S, pol) {
  if (pol === 'idle') return;
  convene(S, pol);
  if (pol === 'guide') return guideAct(S);
  if (S.council && S.council.strikeId && S.armies.some(a => a.id === S.council.strikeId)) defendRievel(S, 40);
  answer(S, pol);
  buildUp(S, pol);
  manageTrade(S, pol);
  if (pol !== 'trader') diplomacy(S, pol);
  if (pol === 'merchant') { if (S.council || Sim.isWar(S, 'player', 'march')) military(S, 'council'); }
  else military(S, pol);
}

function runOne(pol, seed) {
  const S = Sim.newGame(seed);
  const log = [];
  let lastNews = S.news[0];
  const fmt = d => 'M' + Math.floor(d / MONTH);
  let lastSph = 1;
  for (let day = 0; day < months * MONTH && S.phase === 'play'; day += 10) {
    act(S, pol);
    Sim.step(S, 10);
    let k = S.news.indexOf(lastNews);
    if (k < 0) k = S.news.length;
    const fresh = S.news.slice(0, k).reverse();
    lastNews = S.news[0];
    fresh.forEach(n => {
      if (n.imp >= 3 || (verbose && n.imp >= 2)) log.push(fmt(n.d) + ' ' + n.t);
    });
    const sp = Sim.sphere(S, 'player').length;
    if (sp !== lastSph) { log.push(fmt(S.day) + ' 勢力圏 ' + lastSph + '→' + sp); lastSph = sp; }
  }
  return { S, log };
}
module.exports = { act, runOne };
if (require.main === module) {
const pols = pol0 === 'all' ? ['idle', 'trader', 'merchant', 'diplomat', 'warlord', 'smart', 'guide'] : [pol0];
pols.forEach(pol => {
  const res = [];
  for (let k = 0; k < runs; k++) {
    const { S, log } = runOne(pol, seed0 + k);
    const st = S.stats;
    const out = S.phase === 'play' ? '続行中' : S.phase === 'won' ? '戴冠' : '敗北(' + S.result.kind + ')';
    res.push({ out, m: Math.floor(S.day / MONTH) });
    console.log('[' + pol + ' seed' + (seed0 + k) + '] ' + out + ' M' + Math.floor(S.day / MONTH) + '  L' + S.c.rievel.L + ' 勢力圏' + Sim.sphere(S, 'player').length + ' 兵' + Math.round(Sim.troopsOf(S, 'player')) + ' 金' + Math.round(S.f.player.gold) +
      ' 往復' + st.trips + ' 交易益' + st.tradeGold + ' 大商い' + st.bigDeals + ' 攻略' + st.captures + ' 同盟' + st.alliances + ' 臣従' + st.vassals + ' 務め' + st.reqDone + ' 辺境伯' + Sim.sphere(S, 'march').length);
    if (runs === 1 || verbose) log.forEach(l => console.log('   ', l));
  }
  if (runs > 1) {
    const won = res.filter(r => r.out === '戴冠');
    console.log('== ' + pol + ': 戴冠 ' + won.length + '/' + runs + (won.length ? '  月数 ' + won.map(r => r.m).sort((a, b) => a - b).join(',') : '') + '  敗北 ' + res.filter(r => r.out.startsWith('敗北')).length);
  }
});
}
