// REALMFORGE IV — REALMS ／ 道しるべ(いま何をすると·何が得られるか)
// 画面の右上に出す.自動プレイ(tools/bot.js の guide 方針)もこれだけを見て動く.
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data;
  const Sim = RF4.Sim;
  const { GOODS, FACTIONS, CITIES, CITY_IDS, LEVELS, UPGRADE, MONTH, CROWN_NEED, MARCH_CROWN } = D;

  function lacks(S, cost) {
    const P = S.f.player;
    const out = [];
    for (const k in cost) {
      const have = k === 'gold' ? P.gold : P.stock[k];
      if (have < cost[k]) out.push({ k, have: Math.floor(have), need: cost[k], name: k === 'gold' ? '금' : GOODS[k].name });
    }
    return out;
  }
  // 品を売ってくれる相手(余っていて·道があり·取り引きできる)
  function sellerOf(S, g) {
    let best = null;
    CITY_IDS.forEach(c => {
      const o = S.c[c].owner;
      if (o === 'player' || !Sim.tradeOk(S, 'player', o).ok) return;
      if (!S.known[c]) return;
      const av = Sim.avail(S, o, g);
      if (av < 8) return;
      const home = Sim.bestHome(S, 'player', c);
      if (!home) return;
      const p = Sim.price(S, o, g);
      const sc = av / p / (1 + Sim.pathDays(Sim.findPath(S, home, c, 'player', 'caravan'), 'caravan') / 20);
      if (!best || sc > best.sc) best = { c, o, sc, price: p };
    });
    return best;
  }
  // 自分の品を高く買ってくれる相手
  function buyerOf(S, g) {
    let best = null;
    CITY_IDS.forEach(c => {
      const o = S.c[c].owner;
      if (o === 'player' || !Sim.tradeOk(S, 'player', o).ok || !S.known[c]) return;
      if (!Sim.bestHome(S, 'player', c)) return;
      const m = Sim.priceMult(S, o, g);
      if (!best || m > best.m) best = { c, o, m };
    });
    return best;
  }
  function routeGoods(S, f) {
    const gs = new Set();
    Sim.routesOf(S, 'player').forEach(r => { if (S.c[r.to].owner === f && r.buy) gs.add(r.buy); });
    return [...gs];
  }
  const nm = g => GOODS[g].name;

  function list(S) {
    const out = [];
    const P = S.f.player;
    const rv = S.c.rievel;
    const routes = Sim.routesOf(S, 'player');
    const capN = Sim.caravanCap(S, 'player');
    const sph = Sim.sphere(S, 'player').length;
    const mi = S.f.march.ai.intent;
    const nd = Sim.needs(S, 'player');

    // ---- 危機·世界の動き ----
    // 会議を阻む辺境伯の本隊
    const strike = S.council && !S.council.done && S.council.strikeId && S.armies.find(a => a.id === S.council.strikeId);
    if (strike && (strike.target === 'rievel' || strike.at === 'rievel')) {
      const fc = Sim.siegeForecast(S, 'march', strike.troops, strike.q, 'rievel');
      const look = fc.win ? '이대로면 함락될 전망.' : fc.ratio > 0.8 ? '아슬아슬하게 버틸 전망. 병사를 늘리면 안심.' : '지금의 방어라면 버틸 전망.';
      const eta = Sim.armyEta(S, strike);
      out.push({ id: 'strike', pri: 99, bad: true, title: strike.mode === 'siege' ? '변경백의 본대가 리벨을 포위하고 있다!' : '변경백의 본대가 리벨로·' + eta + '일 후',
        why: '본대 병사 ' + Math.round(strike.troops) + '대/리벨의 방어: 병사 ' + Math.round(S.c.rievel.gar) + '·성벽 ' + S.c.rievel.walls + '.' + look,
        how: '용병 고용·성벽 쌓기·동맹국의 원군을 기다리기. 회의 날까지 버티면 승리.', city: 'rievel' });
    }
    if (S.council && !S.council.done && S.phase === 'play') {
      const dl = Math.max(0, S.council.due - S.day);
      const left = dl > MONTH ? Math.ceil(dl / MONTH) + '개월' : dl + '일';
      out.push({ id: 'council', pri: 100, title: '제후 회의까지 ' + left, why: '세력권을 ' + CROWN_NEED + ' 이상 유지하고 리벨을 지켜내면, 당신이 맹주로 뽑힌다.',
        how: Sim.isWar(S, 'player', 'march') ? '변경백이 대관을 막으려 공격해 온다. 동맹국과 힘을 합쳐 도시를 지키자.' : '세력권을 줄이지 않도록.', city: 'rievel', prog: [sph, CROWN_NEED] });
    }
    // 会議のあいだ·辺境伯が味方の町を囲んでいる(そこが盾になっている)
    if (S.council && !S.council.done) {
      S.armies.filter(a => a.owner === 'march' && a.mode === 'siege' && a.at !== 'rievel').forEach(a => {
        const o = S.c[a.at].owner;
        if (o !== 'player' && !Sim.friendly(S, 'player', o)) return;
        let dn = S.c[a.at].gar;
        S.armies.forEach(x => { if (x.at === a.at && x.mode === 'station' && Sim.friendly(S, x.owner, o)) dn += x.troops; });
        out.push({ id: 'shield', pri: 96, bad: true, title: '「' + CITIES[a.at].name + '」이 변경백을 막아내고 있다', why: '여기가 함락되면 변경백의 군세는 리벨로 진군한다. 포위 병사 ' + Math.round(a.troops) + '대·방어 ' + Math.round(dn) + '대(원군 포함).',
          how: CITIES[a.at].name + ' 카드의 「원군 보내기」·리벨의 병사를 늘려 두자.', city: a.at });
      });
    }
    if (!S.council && S.councilReady) {
      const cc = Sim.councilCheck(S);
      out.push({ id: 'convene', pri: 98, title: '제후 회의를 열 수 있다!', why: '열면 ' + cc.months + '개월 후, 당신이 취완 연안의 맹주로 뽑힌다.' + (cc.marchThreat ? '다만 변경백은 대관을 막으려 병사를 모아, 회의 전에 본대를 리벨로 보낸다.' : ''),
        how: cc.marchThreat ? '기준은 리벨에 병사 20·성벽 2. 방어를 굳힌 뒤 리벨 카드의 「제후 회의 열기」를 누르자(현재 병사 ' + Math.round(S.c.rievel.gar) + '·성벽 ' + S.c.rievel.walls + ').' : '리벨 카드의 「제후 회의 열기」를 누르자.', city: 'rievel', ready: true });
    }
    if (Sim.isWar(S, 'player', 'march') || (mi && mi.target === 'player')) {
      const sieged = Sim.citiesOf(S, 'player').find(c => Sim.sieged(S, c));
      out.push({ id: 'threat', pri: 95, title: sieged ? '「' + CITIES[sieged].name + '」이 포위되었다!' : (Sim.isWar(S, 'player', 'march') ? '변경백과 전쟁 중' : '변경백이 이쪽을 노리고 있다'),
        why: '리벨이 함락되면 모든 것을 잃는다.',
        how: '병사 모으기(무구와 금)·성벽 쌓기·동맹국에 도움받기' + (S.reqs.some(q => q.kind === 'ultimatum') ? '·사절에게 금을 내고 평화를 사기' : '') + '.',
        city: sieged || (mi && mi.city) || 'rievel' });
    }
    if (P.hungry || P.stock.grain < nd.grain) {
      out.push({ id: 'hunger', pri: 90, title: '밀이 부족하다', why: '밀이 없으면 병사가 도망치고 세금이 준다.', how: '밀밭 짓기·밀을 파는 교역 줄이기·밀 사기.', city: 'rievel' });
    }
    // 取引先が攻められている
    const partners = [...new Set(routes.map(r => S.c[r.to].owner))];
    partners.forEach(p => {
      if (p === 'march') return;
      const atk = Sim.isWar(S, p, 'march') || (mi && mi.target === p);
      if (!atk) return;
      const city = Sim.citiesOf(S, p).find(c => Sim.sieged(S, c)) || (mi && mi.target === p ? mi.city : Sim.capitalOf(S, p));
      const gs = routeGoods(S, p);
      out.push({ id: 'supplier:' + p, pri: 85, title: '거래처 「' + FACTIONS[p].short + '」이 ' + (Sim.isWar(S, p, 'march') ? '변경백에게 공격받고 있다' : '변경백에게 노려지고 있다'),
        why: (gs.length ? '함락되면 ' + gs.map(nm).join('·') + ' 공급이 끊긴다.' : '함락되면 거래처가 하나 준다.') + (Sim.isAlly(S, 'player', p) ? '동맹국이다.' : ''),
        how: '동맹해 지키기·원군 보내기·다른 거래처 찾기·직접 산지를 차지하기 등.', city });
    });
    if (S.f.march.alive) {
      const ms = Sim.sphere(S, 'march').length;
      if (ms >= MARCH_CROWN - 2) out.push({ id: 'march7', pri: 70, title: '변경백의 지배 ' + ms + '/' + MARCH_CROWN, why: MARCH_CROWN + '에 이르면 변경백이 왕을 칭한다(당신의 패배).', how: '공격받는 나라 돕기·변경백의 도시 빼앗기.', city: Sim.capitalOf(S, 'march'), prog: [ms, MARCH_CROWN], bad: true });
    }
    if (S.reqs.length) {
      out.push({ id: 'reqs', pri: 60, title: '사절이 답을 기다리고 있다(' + S.reqs.length + ')', why: '부탁을 들어주면 우호가 오른다. 거절해도 된다.', how: '오른쪽 「사절」 카드에서 답하자.', city: null });
    }

    // ---- 序盤の道しるべ ----
    if (!routes.length && S.stats.trips === 0) {
      out.push({ id: 'first', pri: 80, title: '실바리에와 교역하자', why: '엘프의 숲 도시는 밀이 부족하고 목재가 남는다. 밀을 팔면 금이 들어오고 목재가 도착한다.',
        how: '지도에서 실바리에를 누르고 「교역로 열기」를 누른다.', city: 'sylvarie' });
    } else if (rv.L === 1) {
      const ls = lacks(S, UPGRADE[1]);
      out.push({ id: 'up1', pri: 75, title: '리벨을 읍으로 만들자', why: '읍이 되면 상단이 2개로, 건물 구획이 3개로, 세금이 2배가 된다.',
        how: ls.length ? '남은 것: ' + ls.map(x => x.name + (x.need - x.have)).join('·') + '. 상단이 돌아오기를 기다리자.' : '리벨을 눌러 「읍으로 하기」.', city: 'rievel', prog: [Math.floor(P.stock.timber), UPGRADE[1].timber], progName: '목재', ready: !ls.length });
    }
    if (rv.L >= 2 && routes.length < capN) {
      const sell = ['grain', 'arms', 'cloth', 'iron', 'timber', 'wool'].filter(g => Sim.avail(S, 'player', g) >= 10).map(g => ({ g, b: buyerOf(S, g) })).filter(x => x.b && x.b.m >= 1.2).sort((a, b) => b.b.m - a.b.m)[0];
      out.push({ id: 'idle', pri: 65, title: '상단이 ' + (capN - routes.length) + '개 비어 있다', why: '빈 상단은 아무것도 나르지 않는다. 교역로를 하나 더 열자.',
        how: sell ? '「' + CITIES[sell.b.c].name + '」에서 ' + nm(sell.g) + '을 비싸게 산다(×' + sell.b.m.toFixed(1) + ').' : '지도의 읍에서 「원함」 품목을 보고 고르자.', city: sell ? sell.b.c : null });
    }
    if (rv.L >= 2 && Sim.slotsUsed(S, 'rievel') === 0) {
      out.push({ id: 'build1', pri: 62, title: '건물을 짓자', why: '시장은 상단을 1개 늘린다. 밀밭은 밀을 월 8 늘린다.',
        how: '리벨을 눌러 「짓기」에서 고른다.', city: 'rievel' });
    }
    // 鉄
    const ironIn = routes.some(r => r.buy === 'iron') || P.stock.iron >= 20;
    if (!ironIn && (rv.L === 2 || (rv.L >= 3 && rv.b.smithy && P.stock.iron < 10))) {
      const s = sellerOf(S, 'iron');
      out.push({ id: 'iron', pri: 55, title: '철을 구하자', why: rv.L === 2 ? '성시로의 승격(철 20)과 대장간에서 무구를 만드는 데 필요하다. 무구가 없으면 병사를 모을 수 없다.' : '대장간에서 무구를 만드는 데 필요하다. 무구가 없으면 병사를 모을 수 없다(용병은 금만으로 고용 가능).',
        how: s ? '「' + CITIES[s.c].name + '」에서 철을 팔고 있다. 교역로로 철을 사자.' : '철을 파는 읍을 찾지 못했다.', city: s ? s.c : null });
    }
    // 格上げ 2→3→4→5
    if (rv.L >= 2 && UPGRADE[rv.L]) {
      const ls = lacks(S, UPGRADE[rv.L]);
      const next = LEVELS[rv.L + 1].name;
      out.push({ id: 'up' + rv.L, pri: ls.length ? 35 : 72, title: '리벨을 ' + next + '(으)로 만들자', why: D.UPGRADE_GAIN[rv.L] + '.',
        how: ls.length ? '남은 것: ' + ls.map(x => x.name + (x.need - x.have)).join('·') + '.' + (ls.find(x => x.k !== 'gold') ? (() => { const g = ls.find(x => x.k !== 'gold').k; const s = sellerOf(S, g); return s ? nm(g) + '은 「' + CITIES[s.c].name + '」에서 살 수 있다.' : ''; })() : '') : '리벨을 눌러 승격.', city: 'rievel', ready: !ls.length });
    }
    // 兵
    const danger = Sim.isWar(S, 'player', 'march') || (mi && mi.target === 'player') || (S.council && !S.council.done) || S.councilReady;
    if (S.unlock.war && Sim.troopsOf(S, 'player') < (danger ? 20 : 8) && rv.L >= 2) {
      out.push({ id: 'troops', pri: danger ? 88 : 45, title: '병사를 모으자(현재 ' + Math.round(Sim.troopsOf(S, 'player')) + '대)', why: danger ? '리벨이 공격받으면 방어 병사만이 의지.' : '북쪽에서 전쟁이 시작되었다. 병사는 방어가 되고, 훗날 세력을 넓히는 힘이 된다.',
        how: '도시를 눌러 「병사 모으기」(금 15+무구 5). 무구가 없으면 「용병」(금 40).', city: 'rievel' });
    }
    // 武具
    const armsIn = routes.some(r => r.buy === 'arms') || Sim.citiesOf(S, 'player').some(c => S.c[c].b.smithy);
    if (S.unlock.war && P.stock.arms < 25 && !armsIn && rv.L >= 2) {
      const s = sellerOf(S, 'arms');
      out.push({ id: 'arms', pri: danger ? 80 : 42, title: '무구를 구하자', why: '병사를 모으려면 1대에 무구 5가 필요하다(용병은 금 40).',
        how: (s ? '「' + CITIES[s.c].name + '」에서 무구를 팔고 있다. 교역로로 무구를 사자.' : '무구를 파는 읍이 없다(전쟁으로 품귀).') + (rv.L >= 2 ? '대장간을 지으면 철로 무구를 만들 수 있다.' : ''), city: s ? s.c : 'rievel' });
    }
    // 勢力圏
    if (S.unlock.crown && !S.council) {
      out.push({ id: 'crown', pri: 40, title: '맹주를 노리자: 세력권 ' + sph + '/' + CROWN_NEED, why: '자기 영지·신하·동맹의 도시가 합쳐 ' + CROWN_NEED + '이 되면 제후 회의가 열리고, 당신이 맹주로 뽑힌다.',
        how: nextSphere(S), city: null, prog: [sph, CROWN_NEED] });
    }
    // 商機(相場の読み)
    if (rv.L >= 2) {
      let best = null;
      ['grain', 'arms', 'cloth', 'timber', 'iron', 'wool', 'crystal'].forEach(g => {
        if (Sim.avail(S, 'player', g) < 10) return;
        const b = buyerOf(S, g);
        if (!b || b.m < 2.2) return;
        if (routes.some(r => r.to === b.c && r.sell === g)) return;
        if (!best || b.m > best.m) best = { ...b, g };
      });
      if (best) out.push({ id: 'opp', pri: 38, title: '「' + CITIES[best.c].name + '」에서 ' + nm(best.g) + '이 비싸다(×' + best.m.toFixed(1) + ')', why: '전쟁이나 흉작으로 부족해지면 값이 뛴다. 지금 팔면 큰 장사가 된다.', how: '교역로를 열거나, 지금 노선의 행선지·품목을 바꾸자.', city: best.c });
    }
    out.sort((a, b) => b.pri - a.pri);
    return out;
  }
  // 勢力圏を増やす次の一手
  function nextSphere(S) {
    const tips = [];
    // 同盟の候補
    let ally = null;
    D.FACTION_IDS.forEach(f => {
      if (f === 'player' || f === 'march' || !S.f[f].alive || Sim.isAlly(S, 'player', f) || S.f[f].overlord) return;
      const c = Sim.allianceCheck(S, f);
      const n = Sim.citiesOf(S, f).length;
      const gap = c.ok ? 0 : (c.need ? c.need - Sim.rel(S, 'player', f) : 99);
      if (gap > 60) return;
      if (!ally || gap / n < ally.gap / ally.n) ally = { f, gap, n, ok: c.ok };
    });
    if (ally) {
      const capd = Sim.rel(S, 'player', ally.f) >= D.GIFT_CAP - 0.5;
      const traded = Sim.routesOf(S, 'player').some(r => S.c[r.to].owner === ally.f);
      tips.push(ally.ok ? '「' + FACTIONS[ally.f].short + '」와 지금 바로 동맹 가능(+' + ally.n + ')' : '「' + FACTIONS[ally.f].short + '」와의 우호를 ' + Math.ceil(ally.gap) + ' 더 올리면 동맹(+' + ally.n + ')' +
        (capd ? '. 선물로 오르는 우호는 ' + D.GIFT_CAP + '까지. 여기서부터는 ' + (traded ? '원하는 품목을 나르기·' : '「' + FACTIONS[ally.f].short + '」에 교역로를 열기·') + '사절의 부탁을 들어주기' : ''));
    }
    // 臣従の候補
    D.FACTION_IDS.forEach(f => {
      if (!FACTIONS[f].minor || !S.f[f].alive || S.f[f].overlord || Sim.isAlly(S, 'player', f)) return;
      const c = Sim.vassalCheck(S, f);
      if (c.ok) tips.push('「' + FACTIONS[f].short + '」에 신하를 요구할 수 있다(+1)');
    });
    if (!tips.length) tips.push('교역으로 우호를 키워 동맹하기·작은 읍을 신하로 삼기·공격해 빼앗기');
    return tips.slice(0, 2).join('.') + '.';
  }

  RF4.Goals = { list, sellerOf, buyerOf, lacks, nextSphere };
})(typeof window !== 'undefined' ? window : globalThis);
