// REALMFORGE III — GROWTH ／ 定義（資源・建物・都市・脅威・文言）
// ここは数値と文言だけを置く。ルールは sim.js。
(function (root) {
  'use strict';

  // ---- 品物 ----
  // base: 交易での基準の値うち（金貨換算）
  const GOODS = {
    grain:   { name: '밀',     base: 1,   color: '#e8c45a' },
    wood:    { name: '목재',   base: 1.5, color: '#b07a45' },
    stone:   { name: '석재',   base: 2,   color: '#a9adb3' },
    wool:    { name: '양모',   base: 2,   color: '#f3efe2' },
    iron:    { name: '철',     base: 3,   color: '#7d8a96' },
    glass:   { name: '유리', base: 4,   color: '#8fd6e8' },
    horse:   { name: '말',     base: 10,  color: '#9a6a44' },
    crystal: { name: '마정석',   base: 6,   color: '#b98cf0' },
    bread:   { name: '빵',   base: 2.5, color: '#d9a05b' },
    cloth:   { name: '천',     base: 4,   color: '#d9677a' },
    tools:   { name: '도구',   base: 6,   color: '#c9a36b' },
    gold:    { name: '금화',   base: 1,   color: '#ffd54a' }
  };
  const GOOD_ORDER = ['grain', 'wood', 'stone', 'bread', 'wool', 'cloth', 'iron', 'tools', 'glass', 'horse', 'crystal'];

  // ---- 家の段階 ----
  const HOUSE = [
    null,
    { name: '오두막',       cap: 3,  tax: 0.012 },
    { name: '목조 가옥', cap: 5,  tax: 0.025, up: { gold: 5 },             need: ['bread'],                  range: ['market'] },
    { name: '석조 가옥',     cap: 8,  tax: 0.04, up: { gold: 10 },            need: ['bread', 'cloth'],         range: ['market', 'chapel'] },
    { name: '저택',         cap: 12, tax: 0.065, up: { gold: 20 }, need: ['bread', 'cloth', 'tools'], range: ['market', 'chapel'], castle: 2 }
  ];
  // ひとり1日あたりの消費
  const EAT = { grain: 0.045, bread: 0.015, cloth: 0.0045, tools: 0.004 };
  // 倉に置ける数（品ごと）
  const STORE = 150;

  // ---- 自分の街の建物 ----
  // w,h: 占めるマス  jobs: 働き手  prod: 1日あたり（働き手がそろったとき）
  const B = {
    house:   { name: '집', cost: { wood: 4 }, days: 3, w: 1, h: 1, cat: 'live',
               desc: '사람이 산다. 시장이나 예배당 옆에서 생활용품이 갖춰지면 개축된다.' },
    field:   { name: '밭', cost: { gold: 4 }, days: 2, w: 1, h: 1, jobs: 1, cat: 'work',
               prod: { grain: 0.55 }, desc: '밀을 키운다. 강가에서는 1.5배.' },
    woodcut: { name: '나무꾼 오두막', cost: { gold: 8 }, days: 3, w: 1, h: 1, jobs: 2, cat: 'work',
               prod: { wood: 0.55 }, desc: '근처 나무에서 목재를 얻는다. 나무가 많을수록 효율이 오른다.' },
    market:  { name: '시장', cost: { wood: 10, stone: 12 }, days: 8, w: 2, h: 2, cat: 'town', max: 2, radius: 5,
               desc: '근처 집이 「목조 가옥」으로 자랄 수 있게 된다. 상단이 1개 늘고 떠돌이 상인이 지나다닌다.' },
    bakery:  { name: '빵집', cost: { wood: 6, stone: 4 }, days: 4, w: 1, h: 1, jobs: 2, cat: 'work',
               use: { grain: 0.9 }, prod: { bread: 0.7 }, desc: '밀로 빵을 굽는다. 빵은 집의 생활용품이자 광산 마을의 좋아하는 음식.' },
    weaver:  { name: '직조 오두막', cost: { wood: 8, gold: 10 }, days: 4, w: 1, h: 1, jobs: 2, cat: 'work',
               use: { wool: 0.6 }, prod: { cloth: 0.45 }, desc: '양모로 천을 짠다. 천은 석조 가옥의 생활용품이며 항구 마을이 돛에 쓴다.' },
    smithy:  { name: '대장간', cost: { stone: 10, wood: 6 }, days: 5, w: 1, h: 1, jobs: 3, cat: 'work',
               use: { iron: 0.45, wood: 0.15 }, prod: { tools: 0.4 }, desc: '철과 목재로 도구를 만든다. 도구는 숲과 목장 마을이 비싸게 사 간다.' },
    tower:   { name: '망루', cost: { wood: 6, stone: 6 }, days: 4, w: 1, h: 1, cat: 'guard', max: 2,
               desc: '자경단(강함 2)이 주둔한다. 가도의 도적을 쫓아내러 나갈 수 있다. 2개까지.' },
    inn:     { name: '대상 여관', cost: { wood: 10, stone: 8, gold: 20 }, days: 5, w: 1, h: 1, cat: 'town', max: 2,
               desc: '상단이 1개 늘어난다.' },
    chapel:  { name: '예배당', cost: { stone: 20, glass: 8 }, days: 10, w: 2, h: 2, cat: 'town', max: 2, radius: 6,
               desc: '근처 집이 「석조 가옥」으로 자랄 수 있게 된다. 유리창이 빛난다.' },
    hall:    { name: '기사단 저택', cost: { stone: 15, wood: 10, gold: 30 }, days: 8, w: 2, h: 2, cat: 'guard', max: 1,
               desc: '기사(강함 3)를 맞이할 수 있다. 철 3·말 1·금화 15로 한 명.' },
    // 飾り（金貨で街をいろどる）
    flowers: { name: '화단', cost: { gold: 12 }, days: 1, w: 1, h: 1, cat: 'deco', max: 10, radius: 2.5,
               desc: '형형색색의 화단. 옆 집에 살 수 있는 사람이 1명 늘어난다.' },
    fountain:{ name: '분수', cost: { gold: 60, stone: 6 }, days: 4, w: 1, h: 1, cat: 'deco', max: 3, radius: 4,
               desc: '물보라가 오르는 분수. 옆 집에 살 수 있는 사람이 1명 늘어난다.' },
    statue:  { name: '영웅상', cost: { gold: 150, stone: 10 }, days: 6, w: 1, h: 1, cat: 'deco', max: 1, radius: 6,
               desc: '골짜기를 지키는 이들의 상. 옆 집에 살 수 있는 사람이 2명 늘어난다.' },
    // 友好の贈り物（各都市から）
    mason:   { name: '석공 공방', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'dormund',
               desc: '도르문드의 석공이 눌러앉는다. 석재를 쓰는 건설이 20% 할인된다.' },
    garden:  { name: '숲의 정원', cost: {}, days: 4, w: 2, h: 2, cat: 'gift', max: 1, gift: 'liefel', radius: 5,
               desc: '리펠의 큰 나무 정원. 근처 집에 살 수 있는 사람이 2명 늘어난다.' },
    windmill:{ name: '언덕의 풍차', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'harden', radius: 4,
               desc: '하든의 풍차. 근처 밭의 밀이 1.4배가 된다.' },
    guild:   { name: '항구 상관', cost: {}, days: 4, w: 2, h: 2, cat: 'gift', max: 1, gift: 'celes',
               desc: '세레스 항의 상관. 상단이 1개 늘고, 교역으로 받는 물품이 20% 늘어난다.' },
    star:    { name: '별 관측탑', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'astra',
               desc: '아스트라의 마법사가 주둔한다. 거리의 수비가 4 늘어난다.' }
  };
  const BUILD_ORDER = ['house', 'field', 'woodcut', 'market', 'bakery', 'weaver', 'smithy', 'tower', 'inn', 'chapel', 'hall',
    'flowers', 'fountain', 'statue', 'mason', 'garden', 'windmill', 'guild', 'star'];

  // ---- 城（丘の上・段階ごとに築く） ----
  const CASTLE = [
    { name: '감시탑', cost: { stone: 15, wood: 10 }, days: 10, guard: 2,
      desc: '언덕 위의 석탑. 기사단 저택을 지을 수 있게 된다.' },
    { name: '성벽', cost: { stone: 35, gold: 50 }, days: 12, guard: 4,
      desc: '언덕을 빙 둘러싼 성벽. 집이 「저택」으로 자랄 수 있게 된다.' },
    { name: '대회당', cost: { stone: 25, glass: 10, cloth: 8 }, days: 14, guard: 2,
      desc: '깃발이 펄럭이는 대회당. 골짜기 전체에 이 거리의 이름이 울려 퍼진다.' },
    { name: '왕관의 등불', cost: { crystal: 10, glass: 6, gold: 80 }, days: 12, guard: 6,
      desc: '성 꼭대기에 마정석 등불을 밝힌다. 밤의 골짜기를 비추고 수비를 굳힌다.' }
  ];

  // ---- まわりの都市 ----
  // offers: 出せる品 { 品: [1日の産出, 最初の在庫, 上限] }
  // wants: ふだんほしがる品  proj: 普請（順に進む）
  const CITIES = [
    { id: 'dormund', name: '도르문드', kind: '북쪽 광산 마을', road: 'N', pop: 40, style: 'mine',
      color: '#c0563f', intro: '산비탈을 파서 만든 광산 마을. 석공과 광부의 마을로, 먹거리는 늘 부족하다.',
      offers: { stone: [0.65, 30, 70] }, wants: ['grain'],
      proj: [
        { name: '깊은 갱도', need: { grain: 30, wood: 15 }, gives: '철이 나오게 된다',
          effect: { addOffer: { iron: [0.4, 6, 40] }, wants: ['bread', 'grain', 'wood'] } },
        { name: '대용광로', need: { bread: 25, wood: 20 }, gives: '철과 석재가 많이 나오게 된다',
          effect: { mul: { iron: 1.7, stone: 1.5 }, wants: ['bread', 'tools'] } }
      ],
      gift: 'mason' },
    { id: 'liefel', name: '리펠', kind: '서쪽 숲 마을', road: 'W', pop: 35, style: 'forest',
      color: '#5a9a4a', intro: '큰 나무들에 둘러싸인 숲 마을. 목재는 얼마든지 있지만 돌도 도구도 부족하다.',
      offers: { wood: [0.65, 40, 80] }, wants: ['grain'],
      proj: [
        { name: '물레방아 제재소', need: { stone: 14, tools: 6 }, gives: '목재가 많이 나오게 된다',
          effect: { mul: { wood: 1.8 }, wants: ['grain', 'tools', 'cloth'] } },
        { name: '나무 위 등불 축제', need: { bread: 20, cloth: 12 }, gives: '마을이 북적이고 떠돌이 상인이 늘어난다',
          effect: { traffic: 1, wants: ['bread', 'cloth'] } }
      ],
      gift: 'garden' },
    { id: 'harden', name: '하든', kind: '남쪽 언덕 목장 마을', road: 'S', pop: 35, style: 'farm',
      color: '#d8a64a', intro: '완만한 언덕에 양이 흩어진 목장 마을. 나무가 적어 울타리도 오두막도 짓고 싶어 한다.',
      offers: { wool: [0.7, 30, 80] }, wants: ['wood'],
      proj: [
        { name: '대목장', need: { wood: 22, tools: 6 }, gives: '말이 나오게 된다',
          effect: { addOffer: { horse: [0.07, 2, 8] }, wants: ['wood', 'tools', 'bread'] } },
        { name: '양모 시장', need: { stone: 15, bread: 15 }, gives: '양모가 많이 나오게 된다',
          effect: { mul: { wool: 1.7 }, wants: ['tools', 'bread'] } }
      ],
      gift: 'windmill' },
    { id: 'celes', name: '세레스 항', kind: '동쪽 바닷가 항구 마을', road: 'E', pop: 45, style: 'port',
      color: '#3f7fc0', intro: '흰 벽과 파란 지붕의 항구 마을. 바다 건너의 기술로 유리를 분다. 돛에 쓸 천과 배에 쓸 목재가 필요하다.',
      offers: { glass: [0.35, 14, 45] }, wants: ['cloth', 'wood'],
      proj: [
        { name: '등대', need: { stone: 20, wood: 12 }, gives: '유리가 많이 나오게 된다',
          effect: { mul: { glass: 1.8 }, wants: ['cloth', 'wood', 'bread'] } },
        { name: '큰 범선', need: { wood: 24, cloth: 16 }, gives: '바다 건너의 상인이 골짜기를 돌게 된다',
          effect: { traffic: 2, toll: 2, wants: ['cloth', 'bread', 'tools'] } }
      ],
      gift: 'guild' },
    { id: 'astra', name: '아스트라', kind: '호수 섬의 마도 도시', road: 'NE', pop: 30, style: 'mage',
      color: '#8a63d2', intro: '호수 섬에 선 마법사들의 도시. 마정석을 갈기 위해 맑은 유리를 구하고 있다.',
      offers: { crystal: [0.22, 8, 30] }, wants: ['glass', 'bread'],
      proj: [
        { name: '별 관측문', need: { glass: 12, bread: 12 }, gives: '마정석이 많이 나오게 된다',
          effect: { mul: { crystal: 1.8 }, wants: ['glass', 'bread', 'cloth'] } }
      ],
      gift: 'star' }
  ];

  // 友好の段階
  const FRIEND = [
    { name: '아직 모름', pts: -1 },
    { name: '안면 있음', pts: 0 },
    { name: '우호', pts: 30 },
    { name: '맹우', pts: 75 }
  ];

  // ---- 脅威 ----
  const THREATS = {
    bandit: { name: '가도의 도적단', str: 2, road: 'S', at: 0.5,
              desc: '남쪽 가도에 눌러앉아 지나가는 상단의 짐을 절반 빼앗는다.' },
    troll:  { name: '고개의 바위 트롤', str: 8, road: 'NE', at: 0.45,
              desc: '북동쪽 고갯길을 막은 거대한 바위 트롤. 쓰러뜨리면 고개 너머로 갈 수 있다.' },
    dragon: { name: '잿빛 용', str: 24,
              desc: '북쪽 회관산에서 잠들어 있던 용. 이따금 골짜기로 내려와 밭과 공사를 불태운다.' }
  };

  // 街の格
  const RANKS = [
    { name: '취락' },
    { name: '마을',   pop: 18 },
    { name: '읍',   pop: 45, need: ['market'] },
    { name: '도시', pop: 90, need: ['chapel'], castle: 2 },
    { name: '왕도' }
  ];

  // 交易のきまり
  const TRADE = {
    cap: 16,          // 隊商1つが運ぶ数
    goldCap: 40,      // 金貨を運ぶときの上限
    goldMul: 0.8,     // 金貨で買うときの割り
    speed: 7,         // 1日に進む距離
    tradeDays: 1.5,   // 都市での取引にかかる日数
    projMul: 1.6,     // 普請に使う品の値うち
    wantMul: 1.1,     // ふだんほしい品の値うち
    fullMul: 0.7,     // たくさん持っている品
    fullAt: 30,
    rushMul: 2,       // 「急ぎ」の品
    recvCapMul: 2     // 受けとる数の上限（cap の倍）
  };

  // 東の峡谷の橋（直すとセレス港へ行ける）
  const BRIDGE = { name: '협곡의 다리', cost: { stone: 20, wood: 15, gold: 20 }, days: 8 };
  // 騎士
  const KNIGHT = { cost: { iron: 3, horse: 1, gold: 15 }, days: 6, max: 6, str: 3 };
  const MILITIA_STR = 2;
  const ALLY_STR = 3;
  const STAR_STR = 4;

  const SEASONS = ['봄', '여름', '가을', '겨울'];
  const SEASON_DAYS = 20;

  const TOWN_NAME = '하르네';

  const DATA = { GOODS, GOOD_ORDER, HOUSE, EAT, B, BUILD_ORDER, CASTLE, CITIES, FRIEND, THREATS, RANKS, TRADE,
    STORE, BRIDGE, KNIGHT, MILITIA_STR, ALLY_STR, STAR_STR, SEASONS, SEASON_DAYS, TOWN_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  root.RF3_DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
