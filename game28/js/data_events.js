// 天下大洋 1565 ― 史実の出来事（年・季節と条件で一度だけ起きる）
// 条件が崩れていれば起きない（歴史は途中から自由に変わる）。
(function (G) {
  const TT = G.TT || (G.TT = {});
  const EV = TT.EV = {};
  // y=年, s=季節(0春〜3冬)
  EV.LIST = [
    {
      id: 'eiroku', y: 1565, s: 1, n: '에이로쿠의 변',
      d: '미요시의 군세가 교토의 어소를 습격해 장군 아시카가 요시테루가 전사했다. 동생 요시아키가 장군 가문을 잇는다.',
      cond: (S, W) => S.factions.ashikaga.alive && S.factions.miyoshi.alive && W.cityOf(S, 'kyo').owner === 'ashikaga' && S.people.yoshiteru.alive && S.player !== 'ashikaga',
      run: (S, W, rep) => { TT.T.kill(S, S.people.yoshiteru, rep, '전사'); },
      who: 'yoshiteru',
    },
    {
      id: 'malta', y: 1565, s: 1, n: '몰타 대포위전',
      d: '오스만 제국의 대함대가 몰타 섬을 포위했다. 성 요한 기사단은 성에 틀어박혀 맞서 싼다.',
      cond: (S, W) => S.factions.ottoman.alive && S.factions.malta.alive && W.cityOf(S, 'malta').owner === 'malta' && W.atWar(S, 'ottoman', 'malta') && S.player !== 'ottoman',
      run: (S, W, rep) => {
        const n = TT.GRAPH.index.malta;
        const a = W.newArmy(S, 'ottoman', n, { inf: 14, gun: 4, elite: 6, art: 40 }, { light: 30, heavy: 20 });
        a.q = 55;
        const p = S.people.piyale || S.people.lalamustafa;
        if (p && p.alive && !p.army) TT.E.setGeneral(S, a, p.id);
      },
      who: 'valette',
    },
    {
      id: 'cebu', y: 1565, s: 1, n: '레가스피, 세부에 도착',
      d: '누에바 에스파냐에서 태평양을 건넌 레가스피의 선단이 세부 섬에 상륙해 스페인의 거점을 쌓았다.',
      cond: (S, W) => S.factions.spain.alive && S.player !== W.cityOf(S, 'cebu').owner && W.cityOf(S, 'cebu').owner.startsWith('ind_'),
      run: (S, W, rep) => {
        const c = W.cityOf(S, 'cebu');
        const old = c.owner;
        c.owner = 'spain'; c.taken = S.turn; c.loyal = 45;
        if (!c.slots.includes('castle')) { const k = c.slots.indexOf(null); if (k >= 0) c.slots[k] = 'castle'; }
        const of = S.factions[old];
        if (of && !W.citiesOf(S, old).length) W.killFaction(S, of);
        const a = W.newArmy(S, 'spain', c.i, { inf: 0.4, gun: 0.3 }, { galleon: 2, heavy: 2 });
        a.q = 55;
        const p = S.people.legazpi;
        if (p && p.alive) { p.army = null; TT.E.setGeneral(S, a, p.id); }
      },
      who: 'legazpi',
    },
    {
      id: 'szigetvar', y: 1566, s: 0, n: '쉴레이만의 마지막 원정',
      d: '늙은 장려제 쉴레이만이 합스부르크 가문과 싸우기 위해 헝가리로 대군을 이끌고 출진했다.',
      cond: (S, W) => S.factions.ottoman.alive && S.factions.hre.alive && !W.atWar(S, 'ottoman', 'hre') && S.player !== 'ottoman' && S.player !== 'hre',
      run: (S, W, rep) => { TT.D.declare(S, 'ottoman', 'hre', rep); },
      who: 'suleiman',
    },
    {
      id: 'longqing', y: 1567, s: 0, n: '융경의 개관',
      d: '새 황제 아래에서 명은 웨강을 열어 민간의 해외 교역을 허락했다. 해금이 느슨해진다.',
      cond: (S, W) => S.factions.ming.alive && S.factions.ming.haikin,
      run: (S, W, rep) => {
        const jj = S.people.jiajing;
        if (jj && jj.alive) TT.T.kill(S, jj, rep, '병사'); // 史実では1567年の初めに崩じた
        S.factions.ming.haikin = false;
      },
      who: 'longqing',
    },
    {
      id: 'dutch', y: 1568, s: 1, n: '네덜란드의 반란',
      d: '스페인의 중세와 종교 탄압에 오라녀 공작 빌럼이 네덜란드에서 일어났다.',
      cond: (S, W) => S.factions.spain.alive && S.player !== 'spain' && W.cityOf(S, 'amsterdam').owner === 'spain' && S.people.orange && S.people.orange.alive,
      run: (S, W, rep) => {
        const fid = 'netherlands';
        const f = W.mkFaction(fid, { n: '네덜란드', s: '네덜란드', c: '#e8862a', cap: 'amsterdam', cul: 'eu', elite: 'guard', diff: 4, reg: 'eu', gold: 150, tech: 'cannon oceanic', ships: [6, 3, 0], d: '' });
        S.factions[fid] = f;
        for (const t of ['cannon', 'oceanic']) f.techs[t] = S.turn + 1;
        const c = W.cityOf(S, 'amsterdam');
        c.owner = fid; c.taken = S.turn; c.loyal = 70;
        f.cap = c.i;
        const p = S.people.orange;
        if (p.army && S.armies[p.army]) S.armies[p.army].gen = null;
        if (p.at !== null && S.cities[p.at] && S.cities[p.at].gov === p.id) S.cities[p.at].gov = null;
        p.fac = fid; p.role = 'R'; p.army = null; p.at = null; f.ruler = p.id;
        W.newArmy(S, fid, c.i, { inf: 4, gun: 2, cav: 0.5 }, { light: 6, heavy: 3 }).q = 45;
        W.setRel(S, fid, 'spain', 'war', 0, -80);
        if (S.factions.england.alive) W.setRel(S, fid, 'england', 'peace', 0, 40);
        f.stat = { cities: 1, pop: c.pop, men: 6.5, gar: c.gar };
        rep.push({ type: 'newfac', fac: fid });
      },
      who: 'orange',
    },
    {
      id: 'altan_peace', y: 1571, s: 1, n: '융경의 화의',
      d: '알탄 칸이 명과 화의를 맺고 순의왕에 봉해졌다. 북변의 호시가 열린다.',
      cond: (S, W) => S.factions.tumed.alive && S.factions.ming.alive && W.atWar(S, 'ming', 'tumed') && S.player !== 'ming' && S.player !== 'tumed',
      run: (S, W, rep) => { TT.D.makePeace(S, 'ming', 'tumed', rep); W.rel(S, 'ming', 'tumed').t = 40; },
      who: 'altan',
    },
  ];

  EV.run = function (S, rep) {
    const W = TT.W;
    const y = W.year(S.turn), s = W.season(S.turn);
    if (!S.settings.history) return;
    for (const e of EV.LIST) {
      if (S.done[e.id]) continue;
      if (y < e.y || (y === e.y && s < e.s)) continue;
      if (y > e.y + 1) { S.done[e.id] = -1; continue; }
      S.done[e.id] = S.turn;
      let ok = false;
      try { ok = e.cond(S, W); } catch (err) { ok = false; }
      if (!ok) continue;
      e.run(S, W, rep);
      rep.push({ type: 'event', ev: e.id });
      W.log(S, e.n + '：' + e.d, { kind: 'event' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
