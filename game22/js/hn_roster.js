/*
 * 刃鳴 HANARI — 戦士の紹介・武器の一覧・アーケードの順路・巡礼の地図
 * （ゲームの数値は chars/*.js にある）
 */
(function (G) {
  'use strict';
  const HN = G.HN;

  HN.CHAR_INFO = {
    hibana: {
      name: '히바나', kana: 'HIBANA', title: '진홍의 태도', weapon: '도「주로마루」', from: '동쪽 섬·가스미우라',
      style: '정정(正眼)의 태도. 빠른 세로 베기와, 튕겨낸 뒤의 한 베기.',
      color: '#d8323a', stars: { reach: 3, speed: 4, power: 3, ease: 5 },
      bio: '무너져가는 도장의 이름을 짊어지고 바다를 건너온 젊은 검사. 아버지가 남긴 칼은, 아직 한 번도 「울린」 적이 없다.',
      win: ['칼날은, 울리는 물건이 아니다. 스스로 울 뿐이다.', '아직, 얕다.', '다음에는, 더 날카롭게 와라.'],
      lose: '아직…… 닿지 않아……',
      tips: ['세로(K)는 발동이 빠르지만, 좌우로 움직이면 빗나간다', '→＋세로 찌르기는 멀리까지 닿는다', '튕겨내면, 가로나 세로로 바로 베어 응수한다'],
    },
    garmund: {
      name: '가르문트', kana: 'GARMUND', title: '철의 폭풍', weapon: '대검「서검」', from: '북쪽 동토·멸망한 흰 늑대 기사단',
      style: '대검. 느리지만, 닿고, 무겁다. 어깨치기로 가드를 깎는다.',
      color: '#7f9ac8', stars: { reach: 4, speed: 1, power: 5, ease: 3 },
      bio: '기사단이 눈사태에 삼켜진 밤, 홀로 살아남은 늙은 기사. 종을 울리면, 동료가 잠든 골짜기에도 들릴 것이라 믿고 있다.',
      win: ['이 검은, 가볍지 않다.', '어린 건. 일어서라, 아직 끝나지 않았다.', '눈보다 차가운 칼날이었구나.'],
      lose: '……동료여, 미안하다.',
      tips: ['가로(J)는 멀리까지 휩쓴다. 가드당하면 반격을 받는다', '차기(L)의 어깨치기는 가드를 크게 깎는다', '→＋가로는 시작에 아머가 있어, 가벼운 공격에 움찔하지 않는다'],
    },
    ishka: {
      name: '이슈카', kana: 'ISHKA', title: '모래의 춤추는 창', weapon: '창「모래의 송곳니」', from: '남쪽 사막·오아시스 도시 샴라',
      style: '창. 가장 긴 거리. 다가오기 전에 찌르고, 쓸어낸다.',
      color: '#2fa8a0', stars: { reach: 5, speed: 3, power: 3, ease: 3 },
      bio: '모래폭풍 축제에서 창을 추는 일족의 딸. 종소리를 듣고 태어난 자는 모래에 삼켜지지 않는다는 전설을 확인하러 왔다.',
      win: ['그 거리는, 내 거리.', '모래는, 밟는 자를 고른단다.', '조금 더, 춤추고 싶었다.'],
      lose: '……너무 가까웠네.',
      tips: ['세로(K) 찌르기가 주력. 상대의 겉에서 닿는다', '차기(L)로 밀쳐내고, 거리를 다시 만든다', '품안을 파고들면 ←＋가로로 물러난다'],
    },
    rio: {
      name: '리오', kana: 'RIO', title: '바닷바람의 쌍날', weapon: '쌍검「바닷바람」', from: '서쪽 항구 도시·카모메만',
      style: '쌍검. 거리는 짧지만, 빠르고, 손수가 많다.',
      color: '#e07a34', stars: { reach: 1, speed: 5, power: 2, ease: 4 },
      bio: '가라앉은 배의 짐이었던 두 자루 곡도를 주운, 쾌활한 뱃사람. 종을 울린 자는 큰 부자가 될 수 있다――고 믿고 있다.',
      win: ['헤헤, 한 판 더 할까?', '느려 느려!', '물살이, 이쪽으로 흐르고 있었군.'],
      lose: '아야야…… 방금 건 무효!',
      tips: ['가로(J)를 연속으로 누르면 3단까지 이어진다', '→＋가로의 도약으로 단번에 품안으로', '좌우 이동에서 가로(J)로 돌아가며 벤다'],
    },
    oboro: {
      name: '오보로', kana: 'OBORO', title: '종지기', weapon: '대태도「뇌명」', from: '종봉·종각',
      style: '대태도. 히바나 유파의 원류. 종을 지켜온, 가면의 검사.',
      color: '#c8a050', stars: { reach: 4, speed: 4, power: 4, ease: 2 },
      bio: '종봉 정상에서, 종을 울리려는 모든 자의 앞을 가로막는 가면의 검사. 그 맨얼굴을 본 자는 없다.',
      win: ['종은, 아직 울리지 않는다.', '칼날이 울고 있구나.', '……다시 오거라.'],
      lose: '……울렸는가.',
      tips: ['빠르기도 무게도, 모든 것이 한 단계 위', '튕겨내기를 노려진다. 함부로 휘두르지 않는다'],
    },
  };
  HN.ROSTER = ['hibana', 'garmund', 'ishka', 'rio'];

  // ---- 武器（巡礼で集める）----
  // lenScale: 長さ / speed: 振りの速さ / power: 威力 / guardMul: ガードの削られやすさ / parryWindow: 弾きの猶予
  HN.WEAPONS = [
    { id: 'tokimaru', ch: 'hibana', name: '주로마루', kind: 'katana', note: '늘 쓰는 도. 버릇이 없다.', base: true },
    { id: 'hibari', ch: 'hibana', name: '장권「종달새」', kind: 'katana', lenScale: 1.18, speed: 0.92, power: 1.08, note: '길고 무겁다. 닿지만, 조금 느리다.', tint: 0xe8eef8 },
    { id: 'tsubame', ch: 'hibana', name: '소도「제비」', kind: 'katana', lenScale: 0.82, speed: 1.1, power: 0.9, parryWindow: 9, note: '짧고 빠르다. 튕겨내기 쉽다.', tint: 0xffe6c8 },
    { id: 'yasha', ch: 'hibana', name: '요도「야차」', kind: 'katana', power: 1.16, guardMul: 1.35, note: '날카롭지만, 받아내면 약하다.', tint: 0xff8a8a },
    { id: 'seiken', ch: 'garmund', name: '서검', kind: 'greatsword', note: '기사단의 맹세의 검.', base: true },
    { id: 'kumaotoshi', ch: 'garmund', name: '큰 손도끼「곰 사냥」', kind: 'greatsword', lenScale: 0.93, speed: 0.92, power: 1.13, note: '짧고 두껍다. 한 방이 무겁다.', tint: 0xb8a890 },
    { id: 'kitakaze', ch: 'garmund', name: '장검「북풍」', kind: 'greatsword', lenScale: 1.06, speed: 1.08, power: 0.92, note: '날씬하고 빠른 대검.', tint: 0xd8f0ff },
    { id: 'zankyo', ch: 'garmund', name: '종으로 벼린「잔향」', kind: 'greatsword', guardMul: 0.7, parryWindow: 8, note: '종의 청동으로 벼렸다. 받아내기에 강하다.', tint: 0xe0b070 },
    { id: 'sunanokiba', ch: 'ishka', name: '모래의 송곳니', kind: 'spear', note: '일족의 창.', base: true },
    { id: 'shinkiro', ch: 'ishka', name: '장창「신기루」', kind: 'spear', lenScale: 1.12, speed: 0.94, note: '더 멀리까지. 조금 무겁다.', tint: 0xe8f0ff },
    { id: 'sasori', ch: 'ishka', name: '단창「전갈」', kind: 'spear', lenScale: 0.86, speed: 1.1, note: '짧고 날카롭다. 품안에서도 휘두를 수 있다.', tint: 0xd0ffd0 },
    { id: 'taiyo', ch: 'ishka', name: '금빛 날「태양」', kind: 'spear', power: 1.12, guardMul: 1.2, note: '금 창끝. 무겁고, 받아내기에 약하다.', tint: 0xffd070 },
    { id: 'shiokaze', ch: 'rio', name: '바닷바람', kind: 'saber', note: '침몰선에서 주운 두 자루.', base: true },
    { id: 'samenoha', ch: 'rio', name: '상어 이빨', kind: 'saber', power: 1.1, speed: 0.96, note: '톱니 같은 날. 무거운 편.', tint: 0xd8d8e8 },
    { id: 'kamome', ch: 'rio', name: '갈매기', kind: 'saber', lenScale: 0.94, speed: 1.1, power: 0.9, note: '가볍다. 무엇보다 빠르다.', tint: 0xf0f8ff },
    { id: 'tsukikage', ch: 'rio', name: '달그림자', kind: 'saber', lenScale: 1.06, parryWindow: 9, note: '달빛 색의 날. 튕겨내기 쉽다.', tint: 0xc8d8ff },
    { id: 'narukami', ch: 'oboro', name: '뇌명', kind: 'katana', lenScale: 1.3, power: 1.12, speed: 1.02, note: '종봉의 대태도.', base: true, tint: 0xfff0c0 },
  ];
  HN.weaponById = (id) => HN.WEAPONS.find((w) => w.id === id) || null;
  HN.baseWeapon = (ch) => HN.WEAPONS.find((w) => w.ch === ch && w.base);

  // ---- 舞台 ----
  HN.STAGE_ORDER = ['fortress', 'bamboo', 'temple', 'harbor', 'summit'];

  // ---- アーケード：4 人を倒して、頂の鐘守へ ----
  HN.arcadeLadder = function (pc, rng) {
    const others = HN.ROSTER.filter((c) => c !== pc);
    // 自分の鏡写し（同じ戦士）も一戦はさむ
    const list = others.concat([pc]);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = list[i]; list[i] = list[j]; list[j] = t; }
    const stOf = { hibana: 'bamboo', garmund: 'fortress', ishka: 'temple', rio: 'harbor' };
    const out = list.map((c, i) => ({ ch: c, stage: HN.Stages && HN.Stages[stOf[c]] ? stOf[c] : HN.STAGE_ORDER[i % 3], lv: [0, 1, 1, 2][i] }));
    out.push({ ch: 'oboro', stage: 'summit', lv: 3, boss: true });
    return out;
  };

  // ---- 刃の巡礼（地図）----
  // rule: 試合の特別な条件。reward: 勝つと手に入る武器
  HN.PILGRIM = [
    { id: 'n1', name: '가스미우라 나루터', x: 0.80, y: 0.72, ch: 'rio', lv: 0, stage: 'harbor', reward: 'tsubame', need: [], rule: { id: 'normal', text: '보통 결투(2선승)' } },
    { id: 'n2', name: '죽림의 암자', x: 0.66, y: 0.6, ch: 'hibana', lv: 1, stage: 'bamboo', reward: 'kamome', need: ['n1'], rule: { id: 'parry', text: '튕겨내기를 3번 결정하면, 그 자리에서 승리', parryWin: 3 } },
    { id: 'n3', name: '서쪽 관문', x: 0.48, y: 0.66, ch: 'garmund', lv: 1, stage: 'fortress', reward: 'sasori', need: ['n1'], rule: { id: 'ringout', text: '장외로만 쓰러뜨릴 수 있다(체력은 1에서 멈춘다)', minHp: 1, ringoutOnly: true } },
    { id: 'n4', name: '모래 신전', x: 0.3, y: 0.74, ch: 'ishka', lv: 1, stage: 'temple', reward: 'kumaotoshi', need: ['n3'], rule: { id: 'heat', text: '뜨거운 모래: 내 체력이 조금씩 감소한다', drain: 0.022 } },
    { id: 'n5', name: '신기루의 장터', x: 0.16, y: 0.56, ch: 'rio', lv: 2, stage: 'temple', reward: 'shinkiro', need: ['n4'], rule: { id: 'counter', text: '반격(카운터)으로만 체력이 감소한다', onlyCH: true } },
    { id: 'n6', name: '항구의 야시', x: 0.86, y: 0.42, ch: 'ishka', lv: 1, stage: 'harbor', reward: 'samenoha', need: ['n2'], rule: { id: 'glass', text: '칼날이 무겁다: 서로의 공격이 2배', dmgMul: [2, 2] } },
    { id: 'n7', name: '안개 죽림', x: 0.62, y: 0.38, ch: 'garmund', lv: 2, stage: 'bamboo', reward: 'hibari', need: ['n2', 'n3'], rule: { id: 'armor', text: '상대는 중장(체력 1.6배)', hpMul: [1, 1.6] } },
    { id: 'n8', name: '흰 늑대의 골짜기', x: 0.4, y: 0.4, ch: 'hibana', lv: 2, stage: 'fortress', reward: 'kitakaze', need: ['n7'], rule: { id: 'noguard', text: '가드 불가(피하고, 튕겨내라)', noGuard: true } },
    { id: 'n9', name: '저녁 고요의 성채', x: 0.22, y: 0.3, ch: 'ishka', lv: 2, stage: 'fortress', reward: 'taiyo', need: ['n5', 'n8'], rule: { id: 'quick', text: '단판 승부·20초', rounds: 1, roundTime: 20 } },
    { id: 'n10', name: '우는 모래 해변', x: 0.82, y: 0.2, ch: 'rio', lv: 2, stage: 'harbor', reward: 'yasha', need: ['n6'], rule: { id: 'ringout2', text: '장외로 이기면, 그대로 결착', ringoutWin: true } },
    { id: 'n11', name: '눈 덮인 참배길', x: 0.5, y: 0.2, ch: 'garmund', lv: 3, stage: 'summit', reward: 'zankyo', need: ['n8', 'n10'], rule: { id: 'crush', text: '가드를 무너뜨리면, 그 자리에서 승리', crushWin: true } },
    { id: 'n12', name: '얼어붙은 도리이', x: 0.3, y: 0.12, ch: 'hibana', lv: 3, stage: 'summit', reward: 'tsukikage', need: ['n9', 'n11'], rule: { id: 'mirror', text: '같은 전사와의 결투', mirror: true } },
    { id: 'n13', name: '종봉·종각', x: 0.5, y: 0.04, ch: 'oboro', lv: 3, stage: 'summit', reward: 'narukami', need: ['n12'], rule: { id: 'final', text: '종지기와의 마지막 결투' }, final: true },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
