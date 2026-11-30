// STAIRWARD — データ（地形・持ち場・仲間・敵・陣・物語）
// 座標は (x, y)。x は画面の右下へ、y は左下へ増える。高さ1段 = 8 画素。
(function (root) {
  'use strict';
  const D = {};

  D.W = 15; D.H = 15;
  // 地形の種類
  //  K 本丸（建物） p 石畳 r 岩 f 中庭 w 城壁の上 t 物見櫓 g 草地 d 土の道 v 谷
  //  G 門  A 石段（奥＝−y へ上る） B 石段（奥＝−x へ上る） R 坂道（−x へ上る）
  D.MAP_K = [
    'KKKpprrrrrrrrrr', // y0
    'KKKppppffffwggg', // y1
    'KKKppppffffwggg', // y2
    'pppppppffffwggg', // y3
    'pppppBBffffwggg', // y4
    'rrdvvffffffGRRR', // y5
    'rrAvvffffffwggg', // y6
    'rrdvvffffffwggg', // y7
    'rrAvvffffffwggg', // y8
    'rrdvvffffffwggg', // y9
    'rrArrwwwAwwtggg', // y10
    'rrAggggpppggggg', // y11
    'ggAgggggAgggggg', // y12
    'ggggggggAgggggg', // y13
    'ggggggggggggggg', // y14
  ];
  // 高さ（石段・坂は上側の高さ）
  D.MAP_Z = [
    '555556666666543',
    '555555533334210',
    '555555533334210',
    '555555533334210',
    '555555433334210',
    '665003333333321',
    '665003333334210',
    '664003333334210',
    '554003333334210',
    '553003333334210',
    '443224443446110',
    '332111122211100',
    '221111112110000',
    '110000001000000',
    '000000000000000',
  ];

  // 本丸の扉（敵がここに着くと、灯がひとつ消える）
  D.DOOR = { x: 3.5, y: 1.5 };

  // 敵の通り道（世界座標、升の中心は +0.5）
  D.ROUTES = {
    S: { name: '정면 돌계단', short: '돌계단', color: '#ff8a5c', pts: [[8.5, 16.6], [8.5, 4.5], [4.5, 4.5], [4.5, 1.5], [3.5, 1.5]], lane: -0.13 },
    G: { name: '문 비탈길', short: '문', color: '#ffd04a', pts: [[16.6, 5.5], [8.5, 5.5], [8.5, 4.5], [4.5, 4.5], [4.5, 1.5], [3.5, 1.5]], lane: 0.13, gate: { x: 12.0 } },
    C: { name: '서쪽 벼랑길', short: '벼랑길', color: '#c88cff', pts: [[2.5, 16.6], [2.5, 3.5], [3.5, 3.5], [3.5, 1.5]], lane: 0 },
    F: { name: '밤하늘', short: '하늘', color: '#7fd8ff', pts: [[16.2, 0.6], [3.5, 1.5]], lane: 0, fly: { z0: 9.5, z1: 6.6 } },
  };
  D.GATE = { x: 11.5, y: 5.5, hp: 30 };
  // 城壁の内側（中庭・本丸の石畳・本丸の石段）。ここに入った敵は、しばらくすると本丸へ松明を投げこむ
  D.INSIDE = { kinds: 'fpBK', t: 9.0 };

  // 持ち場（旗）。safe = 高所で、地上の敵に近寄られない
  D.SLOTS = [
    { id: 's_foot', name: '돌계단 아래', x: 8, y: 14, note: '요새 밖. 적과 처음 마주치는 곳' },
    { id: 's_land', name: '층계참', x: 8, y: 11, note: '돌계단 중간. 한 줄로 올라오는 적을 막을 수 있다' },
    { id: 's_top', name: '돌계단 위', x: 8, y: 8, note: '돌계단을 다 오른 안뜰 입구' },
    { id: 'w_sw', name: '남쪽 성벽·서', x: 7, y: 10, safe: true, note: '성벽 위. 돌계단을 내려다본다' },
    { id: 'w_se', name: '남쪽 성벽·동', x: 9, y: 10, safe: true, note: '성벽 위. 돌계단을 내려다본다' },
    { id: 'tower', name: '망루', x: 11, y: 10, safe: true, note: '가장 높다. 돌계단과 문 밖이 보인다' },
    { id: 'g_n', name: '문 위·북', x: 11, y: 4, safe: true, note: '문 위의 성벽' },
    { id: 'g_s', name: '문 위·남', x: 11, y: 6, safe: true, note: '문 위의 성벽' },
    { id: 'g_in', name: '문 안쪽', x: 10, y: 6, note: '문 바로 안쪽. 뚫리면 여기서 받아낸다' },
    { id: 'g_out', name: '문 앞 비탈', x: 13, y: 6, note: '문 밖. 비탈을 오르는 적의 옆에 선다' },
    { id: 'c_mid', name: '안뜰 갈림길', x: 8, y: 5, note: '돌계단과 문에서 오는 길이 합쳐진다' },
    { id: 'k_stair', name: '본성 돌계단', x: 5, y: 4, note: '본성으로 오르는 마지막 돌계단' },
    { id: 'k_front', name: '본성 앞', x: 3, y: 3, note: '문 앞. 어느 길의 적이든 마지막엔 여기로' },
    { id: 'k_corner', name: '본성 돌출부', x: 6, y: 2, safe: true, note: '안뜰과 밤하늘을 내려다본다' },
    { id: 'c_bend', name: '벼랑길 모퉁이', x: 2, y: 7, note: '좁은 벼랑길 중간' },
    { id: 'c_ledge', name: '서쪽 바위 턱', x: 1, y: 8, safe: true, note: '벼랑길을 내려다보는 바위 위' },
  ];

  // 仲間
  // cap = 同時に受け止められる数（重さ）。range = 射程（升）。高い所からは届く距離がのびる
  D.ALLIES = {
    ilza: {
      name: '일자', role: '방패 기사', color: '#7fb2ff', hp: 46, cap: 3, kind: 'guard',
      atk: 2, cd: 1.0, reach: 1.35, regen: 0.5,
      good: '적을 받아낸다(3체까지). 큰 도깨비를 막을 수 있는 건 그녀뿐', weak: '쓰러뜨리는 건 느리다',
      lines: { first: '여기는 못 지나간다!', hold: '덤벼라!', down: '큭……여기까지인가', win: '버텨냈다' },
    },
    ruu: {
      name: '루', role: '불꽃 술사', color: '#ff7a5a', hp: 14, cap: 1, kind: 'mage',
      atk: 7, cd: 3.6, cast: 0.55, range: 3.0, radius: 1.15,
      good: '뭉친 적을 불덩이로 한꺼번에 태운다', weak: '몸이 약하다. 다가오면 영창할 수 없다',
      lines: { first: '한꺼번에 타 버려라!', big: '전부, 타올라라!', down: '미안……', win: '해냈어, 해냈어!' },
    },
    kai: {
      name: '카이', role: '활 사냥꾼', color: '#8fdc6a', hp: 18, cap: 1, kind: 'archer',
      atk: 3, cd: 0.9, range: 4.0,
      good: '멀리서 쏜다. 하늘의 적과 활 도깨비를 먼저 노린다', weak: '방패병에게는 화살이 잘 안 박힌다',
      lines: { first: '보인다.', cover: '먼저 꿰뚫었다!', down: '실수했다……', win: '아침이 가깝군' },
    },
    dugan: {
      name: '두간', role: '창 대장장이', color: '#e0a05a', hp: 30, cap: 2, kind: 'spear',
      atk: 4, cd: 1.3, reach: 2.3, wolf: 2.5,
      good: '두 칸 앞까지 찌른다. 뒤의 한 체까지 꿰뚫는다. 늑대를 한 방에 쓰러뜨린다', weak: '받아낼 수 있는 건 2체까지',
      lines: { first: '창은 두 칸 앞까지 닿는다!', hold: '으랏차!', down: '아직, 아직……', win: '좋은 쇠 소리였다' },
    },
    mel: {
      name: '멜', role: '치유의 약사', color: '#ffe48a', hp: 16, cap: 1, kind: 'healer',
      heal: 5, cd: 1.8, range: 3.5, barrier: 8, bcd: 10,
      good: '가까운 동료의 상처를 치유한다. 위험한 동료에게 수호의 빛', weak: '스스로는 싸울 수 없다',
      lines: { first: '쓰러지게 두지 않아', save: '지금!', down: '모두……', win: '아무도 빠지지 않았다' },
    },
  };
  D.ALLY_ORDER = ['ilza', 'ruu', 'kai', 'dugan', 'mel'];

  // 敵
  D.ENEMIES = {
    goblin: { name: '꼬마 도깨비', hp: 6, spd: 1.1, atk: 1, cd: 1.0, w: 1, leak: 1, gate: 1, note: '평범한 졸병' },
    wolf: { name: '늑대', hp: 5, spd: 2.3, atk: 2, cd: 0.8, w: 1, leak: 1, gate: 2, beast: true, note: '발이 빠르다. 문을 금방 부순다. 창에 약하다' },
    shield: { name: '방패병', hp: 16, spd: 0.7, atk: 1, cd: 1.2, w: 1, leak: 1, gate: 2, armor: 0.34, note: '큰 방패로 화살을 막는다. 느리다' },
    archer: { name: '활 도깨비', hp: 5, spd: 1.0, atk: 2, cd: 1.6, w: 1, leak: 1, gate: 1, ranged: 3.5, note: '멈춰 서서 동료를 쏜다. 후위를 먼저 노린다' },
    crow: { name: '밤까마귀', hp: 3, spd: 1.5, w: 1, leak: 1, fly: true, note: '하늘을 날아 본성의 등불을 노린다. 땅 위의 동료는 닿지 않는다' },
    ogre: { name: '큰 도깨비', hp: 90, spd: 0.5, atk: 5, cd: 1.8, w: 3, leak: 5, gate: 6, big: true, note: '무겁다. 3체분의 무게라서 일자만 막을 수 있다' },
  };

  // 陣（襲撃）。groups: r 道 / e 敵 / n 数 / t 最初の到着(秒) / gap 間隔
  D.NIGHTS = [
    {
      n: 1, title: '첫째 밤　첫 등불',
      intro: ['본성 문 위에는 피난 온 가족의 수만큼 등불이 켜져 있다. 무리가 문에 다다를 때마다 등불이 하나씩 꺼진다.', '해가 졌다. 검은 숲 쪽에서 횃불의 행렬이 내려온다.', '"돌계단은 한 명씩밖에 못 지나가. 거기를 쓰자"라고 일자가 말했다.'],
      waves: [
        {
          id: '1-1', title: '돌계단의 횃불', allies: ['ilza', 'ruu'],
          groups: [{ r: 'S', e: 'goblin', n: 5, t: 2, gap: 1.3 }, { r: 'S', e: 'goblin', n: 7, t: 13, gap: 1.2 }],
          tip: '돌계단은 한 줄로만 오를 수 있다. 선두를 막으면 뒤가 막힌다. 막힌 곳에 루의 불이 닿도록. 성벽 안쪽(붉은 곳)에 들어온 적은 9초가 지나면 본성에 횃불을 던져 넣는다.',
        },
        {
          id: '1-2', title: '문을 두드리는 소리', allies: ['ilza', 'ruu', 'kai'],
          join: 'kai',
          groups: [
            { r: 'S', e: 'goblin', n: 8, t: 2, gap: 1.2 },
            { r: 'G', e: 'goblin', n: 9, t: 5, gap: 0.9 },
            { r: 'S', e: 'shield', n: 3, t: 13, gap: 1.6 },
            { r: 'S', e: 'goblin', n: 5, t: 18, gap: 1.0 },
          ],
          tip: '문은 한동안 적을 붙잡아 준다. 문 앞에서 막힌 적은 위에서 마음껏 노릴 수 있다.',
        },
      ],
    },
    {
      n: 2, title: '둘째 밤　늑대와 활',
      intro: ['이틀째 밤. 늑대 울음이 고개에 메아리친다.', '"늑대는 발이 빨라. 문 같은 건 금방 부숴 버려"라고 카이.'],
      waves: [
        {
          id: '2-1', title: '늑대 울음', allies: ['ilza', 'ruu', 'kai'],
          groups: [
            { r: 'G', e: 'wolf', n: 4, t: 3, gap: 0.6 },
            { r: 'S', e: 'goblin', n: 9, t: 4, gap: 1.1 },
            { r: 'G', e: 'goblin', n: 6, t: 12, gap: 1.0 },
            { r: 'S', e: 'shield', n: 3, t: 15, gap: 1.8 },
          ],
          tip: '늑대는 문을 금방 부순다. 문 앞에 막혀 있을 때 줄이거나, 뚫린 뒤 안쪽에서 재빨리 정리하거나.',
        },
        {
          id: '2-2', title: '활의 행렬', allies: ['ilza', 'ruu', 'kai'],
          groups: [
            { r: 'S', e: 'goblin', n: 6, t: 2, gap: 1.1 },
            { r: 'S', e: 'archer', n: 4, t: 8, gap: 1.3 },
            { r: 'S', e: 'goblin', n: 7, t: 13, gap: 1.0 },
            { r: 'G', e: 'shield', n: 4, t: 5, gap: 1.6 },
            { r: 'G', e: 'goblin', n: 6, t: 13, gap: 0.9 },
          ],
          tip: '활 도깨비는 멈춰 서서 루나 카이를 먼저 노린다. 누가 누구를 지킬 것인가.',
        },
      ],
    },
    {
      n: 3, title: '셋째 밤　벼랑길',
      intro: ['사흘째 밤. 무너져 있던 서쪽 벼랑길을 짐승의 발소리가 올라온다.', '"나도 창을 들지. 쇠를 치던 팔은 아직 녹슬지 않았어"라고 두간.'],
      waves: [
        {
          id: '3-1', title: '벼랑을 오르는 그림자', allies: ['ilza', 'ruu', 'kai', 'dugan'],
          join: 'dugan',
          groups: [
            { r: 'C', e: 'wolf', n: 6, t: 4, gap: 0.8 },
            { r: 'S', e: 'goblin', n: 10, t: 2, gap: 1.0 },
            { r: 'G', e: 'goblin', n: 8, t: 8, gap: 0.9 },
            { r: 'G', e: 'shield', n: 3, t: 15, gap: 1.6 },
            { r: 'C', e: 'goblin', n: 4, t: 18, gap: 1.0 },
          ],
          tip: '벼랑길은 본성 뒤로 이어져 있다. 늑대에게는 두간의 창이 잘 듣는다.',
        },
        {
          id: '3-2', title: '세 방향에서', allies: ['ilza', 'ruu', 'kai', 'dugan'],
          groups: [
            { r: 'S', e: 'shield', n: 4, t: 2, gap: 1.5 },
            { r: 'S', e: 'goblin', n: 10, t: 9, gap: 0.8 },
            { r: 'S', e: 'archer', n: 3, t: 15, gap: 1.2 },
            { r: 'G', e: 'wolf', n: 8, t: 5, gap: 0.6 },
            { r: 'G', e: 'archer', n: 2, t: 13, gap: 1.3 },
            { r: 'C', e: 'goblin', n: 8, t: 9, gap: 0.8 },
            { r: 'C', e: 'shield', n: 2, t: 18, gap: 1.5 },
          ],
          tip: '세 길을 넷이서 지킨다. 막을 곳과 태울 곳을 정하자.',
        },
      ],
    },
    {
      n: 4, title: '넷째 밤　밤까마귀',
      intro: ['나흘째 밤. 달이 검은 날개에 가려졌다.', '"까마귀는 하늘에서 등불을 노려. 땅 위에서는 막을 수 없어"라고 멜.'],
      waves: [
        {
          id: '4-1', title: '검은 날개', allies: ['ilza', 'ruu', 'kai', 'dugan', 'mel'],
          join: 'mel',
          groups: [
            { r: 'F', e: 'crow', n: 8, t: 8, gap: 1.4 },
            { r: 'S', e: 'goblin', n: 12, t: 2, gap: 0.9 },
            { r: 'S', e: 'shield', n: 3, t: 14, gap: 1.6 },
            { r: 'G', e: 'shield', n: 4, t: 5, gap: 1.6 },
            { r: 'G', e: 'goblin', n: 6, t: 12, gap: 0.9 },
            { r: 'C', e: 'wolf', n: 4, t: 16, gap: 0.8 },
          ],
          tip: '밤까마귀는 하늘을 지나 본성으로. 닿는 건 카이의 화살과 루의 불뿐.',
        },
        {
          id: '4-2', title: '달 없는 밤', allies: ['ilza', 'ruu', 'kai', 'dugan', 'mel'],
          groups: [
            { r: 'S', e: 'goblin', n: 8, t: 2, gap: 0.9 },
            { r: 'S', e: 'archer', n: 5, t: 9, gap: 1.2 },
            { r: 'S', e: 'goblin', n: 8, t: 15, gap: 0.9 },
            { r: 'G', e: 'wolf', n: 7, t: 5, gap: 0.6 },
            { r: 'C', e: 'shield', n: 3, t: 8, gap: 1.6 },
            { r: 'C', e: 'goblin', n: 8, t: 13, gap: 0.9 },
            { r: 'F', e: 'crow', n: 6, t: 18, gap: 1.3 },
          ],
          tip: '어느 길도 허술하게 둘 수 없다. 한 사람 한 사람의 특기에 맞는 자리로.',
        },
      ],
    },
    {
      n: 5, title: '다섯째 밤　동틀 때까지',
      intro: ['닷새째 밤. 고개의 눈은 이미 녹기 시작했다.', '검은 숲 깊은 곳에서 지축을 울리는 발소리. 큰 도깨비다.'],
      waves: [
        {
          id: '5-1', title: '큰 도깨비', allies: ['ilza', 'ruu', 'kai', 'dugan', 'mel'],
          groups: [
            { r: 'S', e: 'goblin', n: 8, t: 2, gap: 0.9 },
            { r: 'S', e: 'ogre', n: 1, t: 10, gap: 1 },
            { r: 'S', e: 'goblin', n: 10, t: 13, gap: 0.8 },
            { r: 'S', e: 'archer', n: 4, t: 21, gap: 1.2 },
            { r: 'G', e: 'shield', n: 5, t: 5, gap: 1.6 },
            { r: 'G', e: 'wolf', n: 5, t: 16, gap: 0.6 },
            { r: 'C', e: 'goblin', n: 6, t: 10, gap: 1.0 },
          ],
          tip: '큰 도깨비는 무겁다. 막을 수 있는 건 일자뿐. 누가 그녀를 받쳐 줄까?',
        },
        {
          id: '5-2', title: '동트기 전', allies: ['ilza', 'ruu', 'kai', 'dugan', 'mel'],
          groups: [
            { r: 'C', e: 'wolf', n: 6, t: 3, gap: 0.7 },
            { r: 'C', e: 'ogre', n: 1, t: 7, gap: 1 },
            { r: 'C', e: 'goblin', n: 4, t: 14, gap: 0.9 },
            { r: 'S', e: 'goblin', n: 10, t: 2, gap: 0.9 },
            { r: 'S', e: 'shield', n: 4, t: 12, gap: 1.6 },
            { r: 'S', e: 'archer', n: 4, t: 19, gap: 1.2 },
            { r: 'G', e: 'goblin', n: 8, t: 6, gap: 0.8 },
            { r: 'G', e: 'wolf', n: 5, t: 15, gap: 0.6 },
            { r: 'F', e: 'crow', n: 7, t: 10, gap: 1.3 },
          ],
          tip: '마지막 동트기 전. 이번 큰 도깨비는 벼랑길로 온다.',
        },
      ],
    },
  ];

  // 夜が明けたあとの贈りもの（二つから一つ）
  D.GIFTS = [
    {
      after: 1,
      options: [
        { id: 'ilza_hp', title: '일자의 방패를 다시 두드린다', text: '대장장이 두간이 하룻밤에. 일자의 체력 46→58', who: 'ilza' },
        { id: 'gate_hp', title: '문에 쇠띠를 두른다', text: '마을 남자들이 총출동해서. 문의 견고함 ×2', who: null },
      ],
    },
    {
      after: 2,
      options: [
        { id: 'kai_range', title: '카이의 장궁', text: '활시위를 다시 건다. 카이의 사거리 4→5칸', who: 'kai' },
        { id: 'ruu_radius', title: '루의 불 고리', text: '할머니의 지팡이를 물려받는다. 불덩이가 닿는 범위 ×1.25', who: 'ruu' },
      ],
    },
    {
      after: 3,
      options: [
        { id: 'dugan_cap', title: '두간의 쇠 건틀릿', text: '직접 두드려 만들었다. 받아낼 수 있는 수 2→3', who: 'dugan' },
        { id: 'ilza_regen', title: '일자의 각성 약', text: '멜의 조제. 일자가 싸우면서 상처를 치유하는 힘 ×2', who: 'ilza' },
      ],
    },
    {
      after: 4,
      options: [
        { id: 'lamp', title: '아이들의 등불', text: '아이들이 작은 등불을 만들었다. 등불 +1', who: null },
        { id: 'mel_heal', title: '멜의 향초', text: '눈 밑에서 찾았다. 멜의 치유하는 힘 5→7', who: 'mel' },
      ],
    },
  ];

  // 仲間が加わるとき
  D.JOIN = {
    kai: ['문 쪽에서 활 소리가. 고개의 사냥꾼 카이가 사냥감 대신 마을 사람들을 쫓아왔다.', '카이 "문 위에서 쏘는 게 특기야. ……나도 머릿수에 넣어 줘"'],
    dugan: ['대장장이 두간이 막 벼려 낸 창을 메고 나왔다.', '두간 "늑대라면 창끝으로 막아 보이지. 두 체까지는 받아 주마"'],
    mel: ['약사 멜이 등불과 약초 주머니를 들고 나왔다.', '멜 "가까이 있으면 상처는 제가 치유할게요. 아무도 쓰러지게 두지 않아요"'],
  };

  // 連携（二人の働きが重なったとき）
  D.COMBOS = [
    { id: 'burn_ilza', name: '받아내고, 태운다', who: ['ilza', 'ruu'], text: '일자가 막은 줄을 루의 불덩이가 한꺼번에 태운다(3체 이상)' },
    { id: 'gate_burn', name: '문 앞의 불', who: ['gate', 'ruu'], text: '문 앞에서 막힌 적을 루가 한꺼번에 태운다(3체 이상)' },
    { id: 'cover_ruu', name: '먼저 꿰뚫기', who: ['kai', 'ruu'], text: '루를 노리는 활 도깨비를 카이가 먼저 꿰뚫는다' },
    { id: 'cover', name: '엄호 사격', who: ['kai', '*'], text: '동료와 싸우는 적을 카이가 꿰뚫는다' },
    { id: 'spear_ilza', name: '방패와 창', who: ['ilza', 'dugan'], text: '일자가 받아낸 적을 두간이 어깨 너머로 찌른다' },
    { id: 'burn_dugan', name: '창과 불꽃', who: ['dugan', 'ruu'], text: '두간이 막은 줄을 루의 불덩이가 한꺼번에 태운다(3체 이상)' },
    { id: 'wolf_spear', name: '창 방벽', who: ['dugan'], text: '달려온 늑대를 두간이 한 번에 쓰러뜨린다' },
    { id: 'crow', name: '밤까마귀 격추', who: ['kai'], text: '하늘을 가는 밤까마귀를 카이가 쏘아 떨어뜨린다' },
    { id: 'heal_hold', name: '받쳐 주는 손', who: ['mel', '*'], text: '두 체 이상(또는 큰 도깨비)을 받아내는 동료를 멜이 치유한다' },
    { id: 'barrier', name: '구사일생', who: ['mel', '*'], text: '쓰러질 일격을 멜의 수호의 빛이 받아낸다' },
    { id: 'big_burn', name: '대화구', who: ['ruu'], text: '루의 불덩이가 5체 이상을 한꺼번에 태운다' },
    { id: 'ogre_hold', name: '도깨비 받이', who: ['ilza'], text: '일자가 큰 도깨비를 8초 이상 받아낸다' },
  ];

  // 物語
  D.STORY = {
    prologue: [
      '산골 마을 하루니레는 검은 숲에서 넘쳐 나온 "밤의 무리"에게 불탔다.',
      '마을 사람들은 고개의 오래된 요새, 계단 요새로 피난했다. 고개의 눈이 녹을 때까지 앞으로 닷새.',
      '요새의 수비대는 얼마 되지 않는다. 누구를 어디에 세울 것인가. 자리를 정하는 건 당신이다.',
    ],
    // 夜明けの砦の中の様子（夜ごとに増えていく）
    mornings: [
      {
        after: 1,
        lines: [
          '날이 밝았다. 본성의 문이 살며시 열리고 마을 사람들이 안뜰로 나온다.',
          '양치기 노인이 고개를 올려다봤다. "눈은 아직 단단하구나. 앞으로 넷"',
          '{mvpLine}',
        ],
      },
      {
        after: 2,
        lines: [
          '두 번째 아침. 안뜰에 큰 솥이 걸리고 여관 안주인이 보리죽을 끓인다.',
          '{kidLine}',
          '대장장이 두간이 타다 남은 쇠로 창끝을 두드리기 시작했다.',
        ],
      },
      {
        after: 3,
        lines: [
          '세 번째 아침. 빨래가 성벽에서 펄럭인다.',
          '약사 멜이 붕대를 감으며 말했다. "저도 오늘 밤은 밖으로 나갈게요"',
          '{kidLine}',
        ],
      },
      {
        after: 4,
        lines: [
          '네 번째 아침. 고개의 눈이 햇볕에 녹아 반짝인다.',
          '노인이 말했다. "내일 아침이면 고개를 넘을 수 있겠다"',
          '{kidLine}',
        ],
      },
    ],
    ending: [
      '다섯 번째 아침. 고개의 눈이 풀렸다.',
      '마을 사람들은 짐을 짊어지고 한 사람씩 계단 요새의 돌계단을 내려다본 뒤 고개로 향했다.',
    ],
  };

  root.K20D = D;
})(typeof window !== 'undefined' ? window : globalThis);
