// REALMFORGE I — TOWN ／ ゲームの定義（資源・建物・相性・景観・段階・目標）。
// ここは数値と文言だけを置く。処理は sim.js、見た目は models.js / render.js。
(function (root) {
  'use strict';
  const RF = root.RF = root.RF || {};

  RF.N = 56;      // 地図の一辺（マス）
  RF.VT = 16;     // 1マスあたりのボクセル数

  RF.GOODS = {
    wood: { n: '목재' }, plank: { n: '판재' }, stone: { n: '석재' }, tool: { n: '도구' },
    fish: { n: '생선' }, wheat: { n: '밀' }, flour: { n: '밀가루' }, bread: { n: '빵' },
    ore: { n: '철광석' }, wool: { n: '양모' }, cloth: { n: '천' }, ale: { n: '에일' }
  };
  RF.GOOD_ORDER = ['wood', 'plank', 'stone', 'tool', 'fish', 'wheat', 'flour', 'bread', 'ore', 'wool', 'cloth', 'ale'];
  // 交易所での売値（買値は 2.5 倍）
  RF.PRICE = { wood: 1, plank: 3, stone: 2, tool: 12, fish: 2, wheat: 2, flour: 3, bread: 4, ore: 3, wool: 4, cloth: 10, ale: 6 };

  // 街の段階。need を満たして広場（庁舎）を建て替えると次へ進む。
  RF.TIERS = [
    { name: '취락', hall: '모닥불 광장' },
    { name: '마을', hall: '집회소', need: { pop: 12 }, cost: { wood: 30 }, time: 6 },
    { name: '읍', hall: '시청사', need: { pop: 40, l3: 4 }, cost: { plank: 40, stone: 40, gold: 100 }, time: 8 },
    { name: '도시', hall: '대시청사', need: { pop: 90, l4: 4 }, cost: { plank: 60, stone: 80, tool: 15, gold: 400 }, time: 10 }
  ];

  // 王城は3段階で築く（1段目は建設時の費用）
  RF.CASTLE = [null,
    { name: '왕성의 초석', cost: { stone: 80, plank: 40, gold: 200 }, time: 10 },
    { name: '왕성의 주탑', cost: { stone: 100, plank: 50, tool: 20, gold: 400 }, time: 12 },
    { name: '왕성', cost: { stone: 80, plank: 40, tool: 20, cloth: 15, gold: 600 }, time: 14 }
  ];

  // 家の段階
  RF.HOUSE = {
    names: ['', '오두막', '목조 가옥', '읍내 가옥', '석조 저택'],
    cap: [0, 2, 4, 6, 9],
    tax: [0, 0.5, 0.8, 1.4, 2.4],          // 住民1人あたり 金貨/分
    maxByTier: [2, 3, 4, 4],
    needs: { 2: ['water', 'food'], 3: ['market', 'faith', 'bread'], 4: ['tavern', 'cloth', 'appeal'] },
    appealNeed: 4
  };
  RF.NEED_NAME = {
    road: '길', water: '우물', food: '먹거리', market: '시장', faith: '예배당', bread: '빵',
    tavern: '술집', cloth: '천', appeal: '경관'
  };

  RF.FOOD_PER_SEC = 1 / 75;   // 住民1人が1秒に食べる量
  RF.STORE_BASE = 60;         // 広場の保管量（資源ごと）
  RF.STORE_ADD = 60;          // 倉庫1棟ごとの追加

  // 建物。size=マス、tier=解放段階、cat=建設バーの分類、bt=建設秒。
    // 生産：workers・in・out・time（秒）。資源頼み：res・rad・norm（norm 個で 100%）。
    // keep：材料をこの数だけ残して使う（建設やパンづくりの分を食いつぶさないため）。
  // 暮らし：svc・rad。noroad=道がなくても働く。
  const B = RF.B = {
    center: { name: '모닥불 광장', size: 3, cat: 'none', store: true },

    house: { name: '집', size: 1, tier: 0, cat: 'life', cost: { wood: 4 }, bt: 3,
      desc: '주민이 이사 온다. 생활이 충족되면 저절로 개축된다.' },
    well: { name: '우물', size: 1, tier: 0, cat: 'life', cost: { wood: 5 }, bt: 3, svc: 'water', rad: 5.5,
      desc: '주변 집에 물을 나른다.' },
    market: { name: '시장', size: 2, tier: 1, cat: 'life', cost: { plank: 16, stone: 6, gold: 30 }, bt: 6, workers: 2, svc: 'market', rad: 6.5,
      desc: '주변 집에 물건을 나른다.' },
    chapel: { name: '예배당', size: 2, tier: 1, cat: 'life', cost: { plank: 12, stone: 20, gold: 40 }, bt: 7, workers: 1, svc: 'faith', rad: 7.5,
      desc: '주변 집에 안식을 전한다.' },
    tavern: { name: '술집', size: 2, tier: 2, cat: 'life', cost: { plank: 20, stone: 12, gold: 60 }, bt: 7, workers: 2, svc: 'tavern', rad: 6.5, uses: 'ale', useTime: 14,
      desc: '에일이 있으면 주변 집에 휴식을 전한다.' },

    fisher: { name: '어부 오두막', size: 2, tier: 0, cat: 'food', cost: { wood: 8 }, bt: 4, workers: 2, out: { fish: 2 }, time: 7, res: 'water', rad: 3.5, norm: 12,
      desc: '생선을 잡는다. 주변 수면이 넓을수록 효율이 오른다.' },
    farm: { name: '농장', size: 2, tier: 1, cat: 'food', cost: { wood: 10, plank: 4 }, bt: 5, workers: 2, out: { wheat: 3 }, time: 10, res: 'field', rad: 3.5, norm: 8,
      desc: '밀을 키운다. 근처에 「밭」을 넓힐수록 효율이 오른다.' },
    windmill: { name: '풍차', size: 2, tier: 1, cat: 'food', cost: { plank: 10, stone: 8 }, bt: 6, workers: 1, in: { wheat: 2 }, out: { flour: 2 }, time: 7,
      desc: '밀을 빻아 밀가루로 만든다.' },
    bakery: { name: '빵집', size: 2, tier: 1, cat: 'food', cost: { plank: 10, stone: 8 }, bt: 5, workers: 2, in: { flour: 1 }, out: { bread: 3 }, time: 8,
      desc: '밀가루로 빵을 굽는다. 빵은 생선의 2배로 든든하다.' },
    brewery: { name: '양조장', size: 2, tier: 2, cat: 'food', cost: { plank: 14, stone: 10, tool: 2 }, bt: 6, workers: 2, in: { wheat: 2 }, out: { ale: 2 }, time: 9, keep: { wheat: 10 },
      desc: '밀로 에일을 빚는다. 빵을 위해 밀은 10개를 남겨 두고 쓴다.' },

    woodcutter: { name: '나무꾼 오두막', size: 2, tier: 0, cat: 'mat', cost: { wood: 6 }, bt: 4, workers: 2, out: { wood: 2 }, time: 7, res: 'tree', rad: 3.5, norm: 9,
      desc: '목재를 벤다. 주변에 나무가 많을수록 효율이 오른다.' },
    store: { name: '창고', size: 2, tier: 0, cat: 'mat', cost: { wood: 14 }, bt: 5, store: true,
      desc: '자원의 배달처가 되고 저장량도 늘어난다. 근처 작업장은 운반 수고가 줄어든다.' },
    quarry: { name: '채석장', size: 2, tier: 1, cat: 'mat', cost: { wood: 14 }, bt: 5, workers: 3, out: { stone: 2 }, time: 9, res: 'rock', rad: 3.5, norm: 3,
      desc: '석재를 캔다. 바위 지대 옆에 짓는다.' },
    sawmill: { name: '제재소', size: 2, tier: 1, cat: 'mat', cost: { wood: 12, stone: 4 }, bt: 5, workers: 2, in: { wood: 2 }, out: { plank: 2 }, time: 7, keep: { wood: 15 },
      desc: '목재를 켜서 판재로 만든다. 건설을 위해 목재는 15개를 남겨 두고 쓴다.' },
    mine: { name: '광산', size: 2, tier: 2, cat: 'mat', cost: { wood: 12, plank: 12 }, bt: 7, workers: 3, out: { ore: 2 }, time: 9, res: 'ore', rad: 3.5, norm: 2,
      desc: '철광석을 캔다. 붉은 갈색 광맥 옆에 짓는다.' },
    smithy: { name: '대장간', size: 2, tier: 2, cat: 'mat', cost: { plank: 14, stone: 16 }, bt: 6, workers: 2, in: { ore: 2, wood: 1 }, out: { tool: 1 }, time: 9, keep: { wood: 15 },
      desc: '철광석과 목재로 도구를 만든다. 목재는 15개를 남겨 두고 쓴다.' },
    pasture: { name: '목장', size: 2, tier: 2, cat: 'mat', cost: { wood: 14, plank: 6 }, bt: 5, workers: 1, out: { wool: 2 }, time: 9, res: 'grass', rad: 2.5, norm: 12,
      desc: '양모를 깎는다. 주변에 빈 풀밭이 넓을수록 효율이 오른다.' },
    weaver: { name: '직물 공방', size: 2, tier: 2, cat: 'mat', cost: { plank: 14, stone: 6, tool: 2 }, bt: 6, workers: 2, in: { wool: 2 }, out: { cloth: 1 }, time: 8,
      desc: '양모로 천을 짠다.' },
    trade: { name: '교역소', size: 2, tier: 2, cat: 'mat', cost: { plank: 20, gold: 50 }, bt: 6, workers: 1,
      desc: '남는 자원을 팔고 부족한 자원을 살 수 있다.' },

    lamp: { name: '가로등', size: 1, tier: 1, cat: 'deco', cost: { wood: 2, gold: 4 }, bt: 1.5, noroad: true, drag: true,
      desc: '밤의 거리를 비춘다. 주변 경관이 좋아진다.' },
    garden: { name: '화단', size: 1, tier: 1, cat: 'deco', cost: { gold: 8 }, bt: 1.5, noroad: true, drag: true,
      desc: '주변 경관이 좋아진다.' },
    fountain: { name: '분수', size: 1, tier: 2, cat: 'deco', cost: { stone: 16, gold: 60 }, bt: 4, noroad: true,
      desc: '주변 경관이 크게 좋아진다.' },
    statue: { name: '용 석상', size: 1, tier: 2, cat: 'deco', cost: { stone: 10, tool: 2, gold: 50 }, bt: 4, noroad: true,
      desc: '주변 경관이 좋아진다.' },
    wall: { name: '성벽', size: 1, tier: 2, cat: 'deco', cost: { stone: 2 }, bt: 1.5, noroad: true, drag: true,
      desc: '따라 그려서 쌓는다. 맞닿으면 이어진다. 주변 경관이 조금 좋아진다.' },
    tower: { name: '망루', size: 1, tier: 2, cat: 'deco', cost: { stone: 14, plank: 4 }, bt: 4, noroad: true,
      desc: '성벽과 이어지는 탑.' },
    gate: { name: '문', size: 1, tier: 2, cat: 'deco', cost: { stone: 8, plank: 4 }, bt: 3, noroad: true, onRoad: true,
      desc: '길 위에 짓는다. 성벽과 이어지고 사람이 지나다닌다.' },

    mage: { name: '마법사의 탑', size: 2, tier: 3, cat: 'land', cost: { stone: 40, plank: 20, tool: 10, gold: 300 }, bt: 12, workers: 1, aura: 5.5,
      desc: '주변 작업장과 오두막의 효율이 25% 오른다.' },
    cathedral: { name: '대성당', size: 3, tier: 3, cat: 'land', cost: { stone: 80, plank: 40, tool: 15, gold: 400 }, bt: 14, workers: 2, svc: 'faith', rad: 13.5,
      desc: '넓은 범위의 집에 안식을 전한다. 주변 경관도 좋아진다.' },
    castle: { name: '왕성', size: 4, tier: 3, cat: 'land', cost: RF.CASTLE[1].cost, bt: 10, noroad: true, unique: true,
      desc: '거리의 완성을 알리는 성. 초석을 놓고 3단계로 쌓아 올린다.' }
  };
  for (const k in B) B[k].id = k;

  // なぞって置く土地の道具
  RF.PAINT = {
    road: { name: '길', tier: 0, cat: 'road', desc: '땅을 따라 그려서 깐다. 건물은 길에 면하면 일하기 시작한다. 물 위는 다리가 된다(목재 3).', free: true },
    cobble: { name: '돌바닥', tier: 2, cat: 'road', cost: { stone: 1 }, desc: '길을 돌바닥으로 바꾼다. 걷는 속도가 빨라지고 경관도 좋아진다.' },
    field: { name: '밭', tier: 1, cat: 'road', desc: '농장 근처 풀밭을 따라 그려 간다. 밝은 풀밭은 잘 여문다.', free: true },
    tree: { name: '식수', tier: 1, cat: 'road', cost: { gold: 2 }, desc: '나무를 심는다. 경관이 좋아지고 나무꾼에게도 도움이 된다.' },
    erase: { name: '철거', tier: 0, cat: 'road', desc: '건물·길·밭·나무를 치운다. 건물은 비용의 절반이 돌아온다.' }
  };

  RF.CATS = [
    { id: 'road', name: '길과 땅' },
    { id: 'life', name: '주거와 생활' },
    { id: 'food', name: '먹거리' },
    { id: 'mat', name: '자재와 작업장' },
    { id: 'deco', name: '장식과 수비' },
    { id: 'land', name: '명소' }
  ];
  RF.CAT_ITEMS = {
    road: ['p:road', 'p:cobble', 'p:field', 'p:tree', 'p:erase'],
    life: ['house', 'well', 'market', 'chapel', 'tavern'],
    food: ['fisher', 'farm', 'windmill', 'bakery', 'brewery'],
    mat: ['woodcutter', 'store', 'quarry', 'sawmill', 'mine', 'smithy', 'pasture', 'weaver', 'trade'],
    deco: ['lamp', 'garden', 'fountain', 'statue', 'wall', 'tower', 'gate'],
    land: ['mage', 'cathedral', 'castle']
  };

  // 相性：a の建物の近く（すき間 r マス以内）に near があると効果が出る。
  // near は建物の種類の配列、または地形（'water' / 'crystal'）。
  RF.COMBOS = [
    { id: 'waterwheel', name: '물레방아 제재소', a: 'sawmill', near: 'water', r: 1, eff: 0.5, text: '물가의 제재소는 물레방아가 돌아 효율이 50% 오른다.' },
    { id: 'lumber', name: '목재 거리', a: 'sawmill', near: ['woodcutter'], r: 3, eff: 0.25, text: '나무꾼 오두막 근처의 제재소는 효율이 25% 오른다.' },
    { id: 'windfield', name: '밀밭의 풍차', a: 'windmill', near: ['farm'], r: 3, eff: 0.25, text: '농장 근처의 풍차는 효율이 25% 오른다.' },
    { id: 'millbake', name: '제분 골목', a: 'bakery', near: ['windmill'], r: 3, eff: 0.4, text: '풍차 근처의 빵집은 효율이 40% 오른다.' },
    { id: 'fishmarket', name: '어시장', a: 'fisher', near: ['market'], r: 4, eff: 0.3, text: '시장 근처의 어부 오두막은 효율이 30% 오른다.' },
    { id: 'plaza', name: '북적이는 광장', a: 'market', near: ['well', 'fountain'], r: 2, rad: 2, text: '우물이나 분수 옆의 시장은 먼 집까지 닿는다.' },
    { id: 'prayer', name: '기도의 뜰', a: 'chapel', near: ['garden'], r: 1, rad: 2, text: '화단에 면한 예배당은 먼 집까지 닿는다.' },
    { id: 'forge', name: '산속 대장간', a: 'smithy', near: ['mine'], r: 4, eff: 0.4, text: '광산 근처의 대장간은 효율이 40% 오른다.' },
    { id: 'woolweave', name: '양과 직공', a: 'weaver', near: ['pasture'], r: 3, eff: 0.4, text: '목장 근처의 직물 공방은 효율이 40% 오른다.' },
    { id: 'freshale', name: '갓 따른 한 잔', a: 'tavern', near: ['brewery'], r: 3, rad: 2, text: '양조장 근처의 술집은 먼 집까지 닿는다.' },
    { id: 'harbor', name: '강나루 항구', a: 'trade', near: 'water', r: 1, price: 0.5, text: '물가의 교역소는 배가 닿아 판매가가 50% 오른다.' },
    { id: 'resonance', name: '마정석의 공명', a: 'mage', near: 'crystal', r: 3, rad: 3, text: '마정석 옆의 마법사의 탑은 힘이 멀리까지 닿는다.' }
  ];

  // 景観：まわり r マスにあると、家の景観が v 変わる（同じ種類は cap 個まで数える）
  RF.APPEAL = {
    garden: { v: 1, r: 2.5, cap: 2, n: '화단' }, lamp: { v: 0.5, r: 2.5, cap: 2, n: '가로등' },
    fountain: { v: 2, r: 3.5, cap: 1, n: '분수' }, statue: { v: 1.5, r: 3.5, cap: 1, n: '용 석상' },
    chapel: { v: 1, r: 4.5, cap: 1, n: '예배당' }, cathedral: { v: 2, r: 7.5, cap: 1, n: '대성당' },
    castle: { v: 2, r: 8.5, cap: 1, n: '왕성' }, market: { v: 0.5, r: 3.5, cap: 1, n: '시장' },
    wall: { v: 0.5, r: 2.5, cap: 1, n: '성벽' }, mage: { v: 1, r: 4.5, cap: 1, n: '마법사의 탑' },
    tree: { v: 0.25, r: 2.5, cap: 4, n: '나무숲' }, water: { v: 0.5, r: 2.5, cap: 1, n: '물가' },
    cobble: { v: 0.5, r: 1.5, cap: 1, n: '돌바닥' },
    smithy: { v: -2, r: 3.5, cap: 1, n: '대장간' }, mine: { v: -2, r: 3.5, cap: 1, n: '광산' },
    quarry: { v: -1.5, r: 3.5, cap: 1, n: '채석장' }, sawmill: { v: -1, r: 2.5, cap: 1, n: '제재소' },
    brewery: { v: -0.5, r: 2.5, cap: 1, n: '양조장' }
  };
  RF.APPEAL_KEYS = Object.keys(RF.APPEAL);
  // 建物の種類 → 景観の種類
  RF.APPEAL_OF = {
    garden: 'garden', lamp: 'lamp', fountain: 'fountain', statue: 'statue', chapel: 'chapel', cathedral: 'cathedral',
    castle: 'castle', market: 'market', wall: 'wall', tower: 'wall', gate: 'wall', mage: 'mage',
    smithy: 'smithy', mine: 'mine', quarry: 'quarry', sawmill: 'sawmill', brewery: 'brewery'
  };

  // 目標の道しるべ。状態だけを見て、順に自動で進む。t は「その段階のうちの話」で、街が先の段階へ進んでいれば済みとみなす。
  const count = (S, t) => { let n = 0; for (const b of S.blds) if (b.type === t && b.built >= 1) n++; return n; };
  // 建てている最中のものも数える（置いた手ごたえを、すぐ目標に返すため）
  const placed = (S, t) => { let n = 0; for (const b of S.blds) if (b.type === t) n++; return n; };
  const houses = (S, l) => { let n = 0; for (const b of S.blds) if (b.type === 'house' && b.built >= 1 && b.lvl >= l) n++; return n; };
  RF.count = count; RF.houses = houses;
  // 広場からいちばん近い岩・鉱脈（目標の「見る」ボタンで、その場所へ視点を運ぶ）
  const nearFeat = (S, f) => { let b = null, bd = 1e9; for (let i = 0; i < RF.N * RF.N; i++) if (S.feat[i] === f) { const x = i % RF.N, y = (i / RF.N) | 0, d = Math.hypot(x - S.cx, y - S.cy); if (d < bd) { bd = d; b = [x, y]; } } return b; };
  RF.GOALS = [
    { id: 'road', t: 0, text: '「길」로 광장에서 길을 4칸 뻗기', hint: '아래 「길과 땅」에서 길을 고르고 땅을 따라 그린다.',
      prog: S => [S.stats.roads, 4] },
    { id: 'house', t: 0, text: '길가에 「집」을 3채 짓기', hint: '집은 길에 면해 있어야 주민이 찾아온다.', gift: { wood: 10 },
      prog: S => [placed(S, 'house'), 3] },
    { id: 'wood', t: 0, text: '숲 옆에 「나무꾼 오두막」 짓기', hint: '놓기 전에 「효율」이 보인다. 나무가 많은 곳일수록 높다. 길로 잇는 것을 잊지 말자.',
      prog: S => [placed(S, 'woodcutter'), 1] },
    { id: 'fish', t: 0, text: '물가에 「어부 오두막」 짓기', hint: '주민은 먹거리가 없으면 늘지 않는다.',
      prog: S => [placed(S, 'fisher'), 1] },
    { id: 'well', t: 0, text: '집 근처에 「우물」을 파고, 집을 「목조 가옥」으로 키우기', hint: '물과 먹거리가 닿으면 집(오두막)은 저절로 「목조 가옥」으로 개축된다.', gift: { gold: 20 },
      prog: S => [houses(S, 2), 1] },
    { id: 'tier1', t: 0, text: '인구 12명으로 광장을 「집회소」로 개축하기', hint: '모닥불 광장을 클릭해 「개축」한다.', gift: { gold: 30 },
      prog: S => [S.tier >= 1 ? 12 : Math.min(S.pop, 12), 12], done: S => S.tier >= 1 },
    { id: 'stone', t: 1, text: '「채석장」과 「제재소」 짓기', hint: '채석장은 회색 바위 지대 옆에. 제재소는 목재를 판재로 만든다.', at: S => nearFeat(S, 2), atName: '바위 지대',
      prog: S => [Math.min(1, placed(S, 'quarry')) + Math.min(1, placed(S, 'sawmill')), 2] },
    { id: 'bread', t: 1, text: '「밭·농장·풍차·빵집」으로 빵 굽기', hint: '농장 근처에 밭을 그린다. 밀 → 밀가루 → 빵 순으로 운반된다.', gift: { gold: 30 },
      prog: S => [Math.min(1, S.stats.made.bread || 0), 1] },
    { id: 'l3', t: 1, text: '「시장」과 「예배당」을 짓고 집을 「읍내 가옥」으로 키우기', hint: '시장·예배당·빵이 닿은 목조 가옥은 읍내 가옥으로 개축된다.', gift: { gold: 40 },
      prog: S => [houses(S, 3), 1] },
    { id: 'tier2', t: 1, text: '읍내 가옥 4채·인구 40명으로 「시청사」로 개축하기', hint: '집회소를 클릭해 「개축」한다.',
      prog: S => S.tier >= 2 ? [80, 80] : [Math.min(S.pop, 40) + Math.min(houses(S, 3), 4) * 10, 80], done: S => S.tier >= 2,
      label: S => '읍내 가옥 ' + Math.min(houses(S, 3), 4) + '/4·인구 ' + Math.min(S.pop, 40) + '/40' },
    { id: 'tool', t: 2, text: '「광산」과 「대장간」으로 도구 만들기', hint: '광산은 붉은 갈색 광맥 옆에. 강 건너에는 다리를 놓아 건넌다.', at: S => nearFeat(S, 3), atName: '광맥', gift: { gold: 50 },
      prog: S => [Math.min(1, S.stats.made.tool || 0), 1] },
    { id: 'goods', t: 2, text: '천과 에일을 만들고 「술집」 열기', hint: '목장 → 직물 공방에서 천. 양조장 → 술집에서 에일.',
      prog: S => [Math.min(1, S.stats.made.cloth || 0) + Math.min(1, S.stats.made.ale || 0) + Math.min(1, count(S, 'tavern')), 3] },
    { id: 'l4', t: 2, text: '경관을 가꾸고 집을 「석조 저택」으로 키우기', hint: '화단·분수·가로등·나무숲·돌바닥으로 경관이 오른다. 대장간과 광산 옆은 내려간다.', gift: { gold: 80 },
      prog: S => [houses(S, 4), 1] },
    { id: 'tier3', t: 2, text: '석조 저택 4채·인구 90명으로 「대시청사」로 개축하기', hint: '시청사를 클릭해 「개축」한다.',
      prog: S => S.tier >= 3 ? [180, 180] : [Math.min(S.pop, 90) + Math.min(houses(S, 4), 4) * 22.5, 180], done: S => S.tier >= 3,
      label: S => '석조 저택 ' + Math.min(houses(S, 4), 4) + '/4·인구 ' + Math.min(S.pop, 90) + '/90' },
    { id: 'castle', text: '「왕성」의 초석 놓기', hint: '「명소」에서 왕성을 고른다. 4×4칸의 넓은 땅이 필요하다.',
      prog: S => [count(S, 'castle'), 1] },
    { id: 'crown', text: '왕성 완성하기', hint: '왕성을 클릭해 주탑, 마무리 순으로 쌓아 올린다.',
      prog: S => [S.won ? 3 : (S.castleLvl || 0), 3], done: S => !!S.won }
  ];

  RF.TOWN_NAMES = ['리벤홀름', '브램블', '엘더미어', '스톤퍼드', '밀헤이븐', '윌로데일', '애시베리', '페어워터', '손윅', '허니브룩'];
  RF.FOLK_NAMES = ['알도', '벨라', '콜린', '다나', '엘름', '핀', '그레타', '한나', '이보', '유나', '카이', '리라', '미로', '넬', '오를리',
    '페트라', '퀼', '로사', '샘', '테오', '우나', '베라', '윌', '얀', '조이', '브램', '시그', '토비', '마야', '루카', '에다', '노아', '핌', '세라', '오토'];
})(typeof window !== 'undefined' ? window : globalThis);
