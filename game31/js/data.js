// まちかけら：ゲームデータ（施設・荷・かけら・章・地図）
// ブラウザでは window.MKDATA、Node では module.exports。
(function (root) {
  'use strict';

  // 荷（運ばれる資源）
  const GOODS = {
    wheat: { name: "밀", color: '#e8c24e' },
    flour: { name: "밀가루", color: '#f3eee0' },
    bread: { name: "빵", color: '#c9873c' },
    fish: { name: "생선", color: '#5aa7d6' },
    log: { name: "통나무", color: '#8d5d34' },
    plank: { name: "판자", color: '#e0b277' },
    stone: { name: "돌", color: '#a3a9b0' },
    wool: { name: "양털", color: '#f8f4ea' },
    cloth: { name: "천", color: '#d9657b' },
  };
  const GOOD_ORDER = ['wheat', 'flour', 'bread', 'fish', 'log', 'plank', 'stone', 'wool', 'cloth'];

  // 置き場所の条件
  //   near: まわり8マスに tag が n 個以上
  //   few : まわり8マスの tag が n 個以下
  //   quiet: まわり8マスにうるさい施設がない
  // tag: water forest rock green greenwater open tall noisy field house lumber pasture
  const C = (kind, tag, n, label) => ({ kind, tag, n, label });

  // 施設（かけらを構成するマス）
  //   tall: 背が高い（風車の風通しに数える） noisy: うるさい（家が嫌う）
  //   out/time: 生産物と1個あたりの秒数（★1のとき） in: 加工に使う荷
  //   req: これを満たさないと働かない条件  conds: 満たすたびに★が1つ増える条件
  const TYPES = {
    house: {
      name: "집", short: "집", tall: true, kind: 'house', price: 2,
      conds: [C('quiet', null, 0, "조용함(시끄러운 작업장이 근처에 없음)"), C('near', 'greenwater', 1, "녹지나 물이 근처에 있음"), C('near', 'house', 1, "옆에 집이 있음")],
      desc: "빵이나 생선이 도착하면 집이 커지고 주민이 늘어난다.",
    },
    field: {
      name: "밀밭", short: "밭", flat: true, kind: 'prod', out: 'wheat', n: 1, time: 10, price: 2,
      conds: [C('near', 'water', 1, "물이 근처에 있음"), C('near', 'field', 1, "옆에 밭이 있음")],
      desc: "밀을 기른다.",
    },
    mill: {
      name: "풍차", short: "풍차", tall: true, kind: 'proc', in: { wheat: 1 }, out: 'flour', n: 1, time: 4, price: 3,
      conds: [C('few', 'tall', 2, "바람이 잘 통함(주변 건물 2채 이하)"), C('near', 'field', 1, "밭이 근처에 있음")],
      desc: "밀을 갈아 밀가루를 만든다.",
    },
    bakery: {
      name: "빵집", short: "빵", tall: true, kind: 'proc', in: { flour: 1 }, out: 'bread', n: 2, time: 6, price: 3,
      conds: [C('near', 'house', 1, "집이 근처에 있음"), C('near', 'house', 3, "집 3채가 근처에 있음")],
      desc: "밀가루로 빵 2개를 굽는다.",
    },
    fishery: {
      name: "어부 오두막", short: "낚시", tall: true, kind: 'prod', out: 'fish', n: 1, time: 7, price: 3,
      req: C('near', 'water', 1, "물이 근처에 있음"),
      conds: [C('near', 'water', 3, "물 3칸"), C('near', 'water', 5, "물 5칸")],
      desc: "물가에서 생선을 잡는다.",
    },
    lumber: {
      name: "나무꾼 오두막", short: "벌목", tall: true, noisy: true, kind: 'prod', out: 'log', n: 1, time: 9, price: 3,
      req: C('near', 'forest', 1, "숲이 근처에 있음"),
      conds: [C('near', 'forest', 3, "숲 3칸"), C('near', 'forest', 5, "숲 5칸")],
      desc: "숲에서 나무를 베어 통나무를 얻는다. 소음이 난다.",
    },
    sawmill: {
      name: "제재소", short: "제재", tall: true, noisy: true, kind: 'proc', in: { log: 1 }, out: 'plank', n: 1, time: 5, price: 4,
      conds: [C('near', 'water', 1, "물레방아가 돌아감(물이 근처에 있음)"), C('near', 'lumber', 1, "나무꾼 오두막이 근처에 있음")],
      desc: "통나무를 판자로 만든다. 소음이 난다.",
    },
    quarry: {
      name: "채석장", short: "채석", noisy: true, kind: 'prod', out: 'stone', n: 1, time: 10, price: 4,
      req: C('near', 'rock', 1, "바위가 근처에 있음"),
      conds: [C('near', 'rock', 3, "바위 3칸"), C('near', 'rock', 5, "바위 5칸")],
      desc: "바위산에서 돌을 캔다. 소음이 난다.",
    },
    pasture: {
      name: "목장", short: "목장", flat: true, kind: 'prod', out: 'wool', n: 1, time: 11, price: 3,
      conds: [C('near', 'open', 3, "빈 땅 3칸"), C('quiet', null, 0, "조용함(시끄러운 작업장이 근처에 없음)")],
      desc: "양을 길러 양털을 얻는다.",
    },
    weaver: {
      name: "직조장", short: "직조", tall: true, kind: 'proc', in: { wool: 1 }, out: 'cloth', n: 1, time: 7, price: 4,
      conds: [C('near', 'pasture', 1, "목장이 근처에 있음"), C('near', 'house', 1, "집이 근처에 있음")],
      desc: "양털을 짜서 천을 만든다.",
    },
    market: {
      name: "시장", short: "시장", tall: true, kind: 'market', price: 7, range: 8, cap: 10, carriers: 3,
      desc: "짐을 모아 넓은 범위의 집과 작업장에 배달한다.",
    },
    plaza: {
      name: "광장", short: "광장", kind: 'market', fixed: true, range: 7, cap: 8, carriers: 2,
      desc: "마을이 시작된 곳. 도착한 짐을 모아 주변에 배달한다.",
    },
    grove: { name: "숲", short: "숲", kind: 'terrain', tags: ['forest', 'green'], price: 1, desc: "숲으로 계산한다. 집 근처의 녹지도 된다." },
    pond: { name: "연못", short: "연못", flat: true, kind: 'terrain', tags: ['water', 'green'], block: true, price: 1, desc: "물로 계산한다. 사람이 지나갈 수 없다." },
    garden: { name: "꽃밭", short: "꽃", flat: true, kind: 'terrain', tags: ['green'], price: 1, desc: "집 근처의 녹지가 된다." },
    bridge: { name: "다리", short: "다리", flat: true, kind: 'bridge', onWater: true, price: 3, desc: "강이나 연못 위에 놓는다. 사람이 건널 수 있다." },
    bell: { name: "종탑", short: "종", tall: true, kind: 'bell', price: 0, desc: "골짜기 곳곳에 울려 퍼지는 종. 돌과 판자, 천으로 짓는다." },
  };

  // 家の段階
  const HOUSE = {
    pop: [0, 3, 6, 10, 16],
    rent: [0, 1, 2, 4, 7],
    rentHungry: [0, 1, 1, 1, 2],
    // その段階で暮らすのに要る荷（food はパンか魚のどちらか）
    needs: [[], [], ['food'], ['bread', 'fish'], ['bread', 'fish', 'cloth']],
    // その段階へ建て増すときに使う資材
    build: [{}, {}, {}, { plank: 2 }, { stone: 2, plank: 1 }],
    eat: [0, 0, 26, 22, 20], // 何秒ごとに暮らしの荷を1つずつ使うか
    growTime: 6,
    names: ['', "오두막", "집", "이층집", "저택"],
  };

  // かけら（記号→施設）
  const KEY = {
    H: 'house', F: 'field', M: 'mill', B: 'bakery', S: 'fishery', L: 'lumber', W: 'sawmill',
    Q: 'quarry', P: 'pasture', K: 'weaver', R: 'market', g: 'grove', o: 'pond', f: 'garden', b: 'bridge', X: 'bell',
  };
  // tier: 何段階目の土地が開くと市に並ぶか  w: 並びやすさ  adj: 値段の補正
  const T = (id, tier, rows, w, adj) => ({ id, tier, rows, w: w || 1, adj: adj || 0 });
  const TEMPLATES = [
    // はじめの谷
    T('HH', 0, ['HH'], 1.2),
    T('HF', 0, ['HF'], 1),
    T('FFM', 0, ['FF', 'M.'], 1.2),
    T('BH', 0, ['BH'], 1.1),
    T('FM', 0, ['FM'], 0.9),
    T('HfH', 0, ['HfH'], 1),
    T('FoF', 0, ['Fo', '.F'], 0.8),
    T('SH', 0, ['SH'], 1.3),
    T('HHB', 0, ['HH', 'B.'], 1),
    T('FFH', 0, ['FF', '.H'], 0.9),
    T('MB', 0, ['MB'], 0.8, 1),
    T('So', 0, ['So'], 1),
    T('SS', 0, ['SS'], 0.7),
    T('HHf', 0, ['HH', 'f.'], 0.9),
    T('FFFM', 0, ['FFF', '.M.'], 0.8),
    T('BHH', 0, ['BHH'], 0.8),
    T('SHH', 0, ['S.', 'HH'], 1.1),
    T('FMB', 0, ['FMB'], 0.6, 1),
    // 東の森
    T('LH', 1, ['LH'], 1, -2),
    T('LW', 1, ['LW'], 1.1, 1),
    T('WH', 1, ['WH'], 0.9, -2),
    T('LgW', 1, ['Lg', '.W'], 0.9),
    T('HHW', 1, ['HH', '.W'], 0.8, -3),
    T('gH', 1, ['gH'], 0.9),
    T('LL', 1, ['LL'], 0.6),
    T('b', 1, ['b'], 0.7),
    T('HgH', 1, ['HgH'], 0.8),
    T('SgH', 1, ['Sg', '.H'], 0.8),
    T('WFF', 1, ['W.', 'FF'], 0.7, -1),
    T('HHgW', 1, ['HH', 'gW'], 0.6, -2),
    // 南の入り江
    T('Rf', 2, ['Rf'], 0.8),
    T('RH', 2, ['RH'], 0.7),
    T('SSH', 2, ['SSH'], 0.8),
    T('HfoH', 2, ['Hf', 'oH'], 0.8),
    T('SHo', 2, ['SH', '.o'], 0.7),
    T('BHS', 2, ['BHS'], 0.7),
    T('HHHf', 2, ['HHH', '.f.'], 0.8),
    // 北の岩山・西の高原
    T('QH', 3, ['QH'], 0.9, -2),
    T('QQ', 3, ['QQ'], 0.8),
    T('PK', 3, ['PK'], 1, 1),
    T('PPK', 3, ['PP', 'K.'], 0.9),
    T('KHH', 3, ['KHH'], 0.8),
    T('QW', 3, ['QW'], 0.7, -1),
    T('PfH', 3, ['PfH'], 0.7),
    T('QgH', 3, ['Qg', '.H'], 0.6, -1),
  ];
  const BELL = T('X', 9, ['XX', 'XX'], 0);
  const FIRST_OFFERS = ['FFM', 'BH', 'HfH'];

  // 章（目標）
  const CHAPTERS = [
    {
      title: "첫 빵", goal: { type: 'bread' }, reward: 15, unlock: [],
      text: "밭에서 밀을 기르고 풍차에서 밀가루를 빻아 빵집에서 구운 빵을 집까지 배달하자.",
      done: "빵이 집에 도착했다! 먹을 것이 도착한 집은 조금씩 커진다.",
    },
    {
      title: "작은 마을", goal: { type: 'pop', n: 60 }, reward: 20, unlock: [1],
      text: "집에 빵이나 생선을 보내 인구를 60명으로 늘리자. ★가 많은 집일수록 더 크게 자란다.",
      done: "마을이 생겼다! 동쪽 숲이 열렸다. 나무꾼 오두막과 제재소에서 판자를 만들 수 있다.",
    },
    {
      title: "나무 판자로 지은 집", goal: { type: 'house', lv: 3, n: 3 }, reward: 30, unlock: [2],
      text: "이층집을 3채 짓자. 이층집에는 판자 2장과 빵, 생선이 모두 필요하다.",
      done: "이층집이 늘어섰다! 남쪽 만이 열렸다. 시장에서 짐을 모아 배달할 수 있다.",
    },
    {
      title: "북적이는 마을", goal: { type: 'pop', n: 300 }, reward: 40, unlock: [3, 4],
      text: "인구를 300명으로 늘리자. 만의 생선과 시장을 이용하면 먼 집에도 짐이 닿는다.",
      done: "마을이 커졌다! 북쪽 바위산과 서쪽 고원이 열렸다. 돌과 천을 얻을 수 있다.",
    },
    {
      title: "골짜기의 종", goal: { type: 'bell' }, reward: 0, unlock: [],
      text: "종탑을 짓자. 돌과 판자, 천을 종탑까지 옮기자.",
      done: "종이 울렸다.",
    },
  ];
  const BELL_NEED = { stone: 20, plank: 20, cloth: 12 };

  const REGIONS = [
    { name: "첫 골짜기" },
    { name: "동쪽 숲" },
    { name: "남쪽 만" },
    { name: "북쪽 바위산" },
    { name: "서쪽 고원" },
  ];

  // 名所：そばに合う施設を置くと★が1つ増える（家は★の上限3）
  const MEISHO = {
    A: { name: "샘물", tags: ['water', 'green'], boost: ['field', 'house', 'fishery', 'sawmill'], text: "골짜기에서 가장 차가운 물. 고래가 지나는 해에는 물거품이 하늘로 떠오른다고 한다." },
    B: { name: "큰 참나무", tags: ['forest', 'green'], boost: ['house', 'lumber'], text: "골짜기보다 오래된 참나무. 가지에 걸쳐 둔 천은 색이 바래지 않는다." },
    C: { name: "물고기 웅덩이", tags: ['water'], boost: ['fishery'], text: "만 아래 고래의 그림자가 드리우는 곳. 물고기가 많이 모인다." },
    D: { name: "하얀 바위벽", tags: ['rock'], boost: ['quarry'], text: "종탑에 쓸 돌은 이곳에서 캐기로 되어 있다." },
    E: { name: "바람의 언덕", tags: ['green'], boost: ['mill', 'pasture'], text: "고래가 지날 때 가장 먼저 바람이 바뀌는 언덕." },
    F: { name: "양치기의 돌탑", tags: ['green'], boost: ['pasture', 'weaver', 'house'], text: "옛 양치기가 쌓은 돌탑. 꼭대기에 작은 종을 달았던 흔적이 있다." },
  };

  // 地図（tools/mapgen.js で作り、手で整えた）
  // . 草地  , 高原  T 森  ~ 水  ^ 岩  s 砂浜  = 石橋  P 広場  A〜F 名所
  const MAP = [
    ',,,,,,,,,,,,,^^^^...^~^^^^^TTTT......TTT',
    ',,,,,,,,,,,,,..^^^^^^~^^^^^^TTT.T...TTTT',
    ',,,,,T,,,,,,^..^D^^^^~^^^^^^TTTTTT.TTTT.',
    ',,,,,,,,TT,,^^^^^^^.^~^^^^^.T.TTTTTT....',
    ',,,,,,,,TT,,^^^^^^^^^~^^^^^^.TTTTTT.....',
    ',,,,,TT,,,,,,.^^^^^^~^^^^^^^^TTTTTT.....',
    ',,,TTT,,,TT,,.......~........TTTTTTTTTTT',
    ',,,TT,,,,TTT.TT.....~........TTTTTTTTTTT',
    ',,,,,E,,,,,TTTTT...~........TTTTT~~~TTTT',
    ',,,,,,,,,,,,TT.....~...A...TTTTTT~~~TTTT',
    ',,,,,,,,,,,,.......~.......TTTTT~T~~.TTT',
    ',,,~~,,,,,,,,.......~......TTTTTTT...TTT',
    ',,,~~~,,,,,,,...P...=......TTTTTTT.TTTTT',
    ',,,,~,,,,,,,,.......~~...........TTTTTTT',
    ',,,,,,,,,,T,.........~.........B.TTTTTTT',
    ',,,,,,,T,,TT.........~....T.....TTTTTTTT',
    ',,,,,,TF,,,,........~.....TT.....TTTTTTT',
    ',,TTTTTT,,,,..T.....~.....TT......TTT..T',
    ',,,,TTTT,,,,..T....~~..............TTTTT',
    '..,,,,TT,,,...T...~~...............TTTTT',
    '..................~....................T',
    '.................~~ssssss......sss....ss',
    'sssssssss......ss~~~~~~~~~~~.ss~~~ssss~~',
    '~~~~~~~~~ssssss~~~~~~~~~~~~Cs~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ];
  const REGION_MAP = [
    '4444444444444333333333333331111111111111',
    '4444444444444333333333333333111111111111',
    '4444444444443333333333333333111111111111',
    '4444444444443333333333333333111111111111',
    '4444444444443333333333333333311111111111',
    '4444444444444033333333333333311111111111',
    '4444444444444000000000003000011111111111',
    '4444444444440000000000000000011111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000001111111111111',
    '4444444444440000000000000001111111111111',
    '4444444444444000000000000001111111111111',
    '4444444444444000000000000001111111111111',
    '4444444444444000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000001111111111111',
    '2244444444422000002222000000111122211111',
    '2222222222222222222222220000222222222221',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
  ];

  const CONST = {
    W: 40, H: 26,
    DAY: 30,             // 1日の秒数（★の速さ1倍のとき）
    WALK: 2.6,           // 運ぶ人の歩く速さ（マス/秒）
    RANGE: 6,            // 工房・畑の荷が届く道のり（マス）
    IN_CAP: 3,           // 工房の材料置き場
    OUT_CAP: 4,          // できた荷の置き場
    HOUSE_CAP: 2,        // 家の食料置き場（1種類あたり）
    SPEED: [0, 1, 1.5, 2, 2.6], // ★ごとの働く速さ
    START_COINS: 20,
    REROLL: 2,
    MEISHO_REWARD: 8,
    PRICE_A: 0.06,       // 値上がり（買った数に比例）
    PRICE_B: 0.0025,     // 値上がり（買った数の2乗に比例）
  };

  const DATA = { GOODS, GOOD_ORDER, TYPES, HOUSE, KEY, TEMPLATES, BELL, FIRST_OFFERS, CHAPTERS, BELL_NEED, REGIONS, MEISHO, MAP, REGION_MAP, CONST };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.MKDATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
