/*
 * ぐるり、夜まつり ― データ（妖・道のり・屋台・ことば）
 * 描画やルールの処理は持たない。sim.js / game.js から読む。
 */
(function (root) {
  'use strict';

  // 玉の種類
  // H: 花火（となりの妖を おどかす） D: 団子（体力） K: 小判（お金） L: 提灯（どれとも つながる）
  const TILE = {
    H: { name: '불꽃', color: '#ff6a5a', verb: '깜짝 놀래기' },
    D: { name: '경단', color: '#8fd46b', verb: '기운 내기' },
    K: { name: '금화', color: '#ffc94a', verb: '용돈' },
    L: { name: '초롱', color: '#ffe9c4', verb: '무엇이든' }
  };

  // おじゃま（つなげない。花火の となりで もえる／輪の中で きえる）
  const JUNK = {
    leaf: { name: '나뭇잎' },
    azuki: { name: '팥' },
    bubble: { name: '거품' },
    rock: { name: '돌' }
  };

  // 妖
  // act: hit=体力をへらす / steal=小判をとる / grow=のびる / hop=はねまわる / azuki=小豆をまく
  //      flee=にげる（めずらしい妖） / onibi=おいはらうと まわりに火がうつる / chochin=まわりを提灯にする
  const SPECIES = {
    mame: {
      name: '콩너구리', area: 1, hp: 2, atk: 1, cd: 3, act: 'hit',
      desc: '논두렁에서 데굴데굴 구르는 아기 너구리. 배를 퐁 두드리며 놀라게 한다.',
      perk: 'koban1', perkText: '금화를 이으면 금화 +1개'
    },
    kooni: {
      name: '아기 오니', area: 1, hp: 4, atk: 2, cd: 3, act: 'hit',
      desc: '마츠리 북을 좋아하는 작은 오니. 주먹이 제법 아프다.',
      perk: 'bigfire', perkText: '불꽃을 6개 이상 이으면 맞는 요괴에게 +1'
    },
    zashiki: {
      name: '자시키와라시', area: 1, hp: 6, atk: 0, cd: 6, act: 'flee', rare: true,
      desc: '있으면 행복이 온다는 단발머리 아이. 낯을 가려서 금방 어딘가로 돌아가 버린다.',
      perk: 'luck3', perkText: '싸움에서 이기면 금화 +3'
    },
    kasa: {
      name: '우산 도깨비', area: 2, hp: 4, atk: 1, cd: 2, act: 'hop',
      desc: '외눈에 외다리인 우산. 가만히 있지 못하고 폴짝폴짝 뛰어다닌다.',
      perk: 'hp2', perkText: '체력 상한 +2'
    },
    takenoko: {
      name: '죽순 동자', area: 2, hp: 4, atk: 2, cd: 3, act: 'grow',
      desc: '내버려 두면 쑥쑥 자란다. 자랄 때마다 단단해진다.',
      perk: 'dango1', perkText: '경단을 이으면 체력 추가 +1'
    },
    kamaitachi: {
      name: '가마이타치', area: 2, hp: 7, atk: 0, cd: 6, act: 'flee', rare: true,
      desc: '회오리바람을 타고 오는 족제비. 눈에 보이지 않는 속도로 곧 바람에 사라진다.',
      perk: 'cord1', perkText: '끈이 1칸 늘어난다'
    },
    kappa: {
      name: '갓파', area: 3, hp: 6, atk: 2, cd: 3, act: 'steal',
      desc: '강가의 장난꾸러기. 금화가 있으면 3개를 가져간다. 없으면 장치기를 먹인다.',
      perk: 'plate', perkText: '싸움 시작 시 접시 방어 1'
    },
    azuki: {
      name: '팥 씻기 요괴', area: 3, hp: 5, atk: 1, cd: 2, act: 'azuki',
      desc: '사각사각 팥을 씻는 소리. 주변에 팥을 흩뿌려 구슬을 묻어 버린다.',
      perk: 'junkcoin', perkText: '방해물이 타면 금화 +1'
    },
    ryu: {
      name: '아기 용', area: 3, hp: 8, atk: 0, cd: 6, act: 'flee', rare: true,
      desc: '강에서 태어난 작은 용. 달이 뜨면 하늘로 돌아간다.',
      perk: 'hp4', perkText: '체력 상한 +4'
    },
    onibi: {
      name: '도깨비불', area: 4, hp: 4, atk: 1, cd: 2, act: 'onibi',
      desc: '돌계단에 흔들흔들 떠 있는 푸른 불. 쫓아내면 확 터져서 주변 요괴에게도 불이 옮겨붙는다.',
      perk: 'fire1', perkText: '불꽃이 맞으면 +1'
    },
    chochin: {
      name: '초롱 도깨비', area: 4, hp: 8, atk: 2, cd: 3, act: 'chochin',
      desc: '혀를 내민 찢어진 초롱. 동료를 늘리려고 주변 구슬을 초롱으로 바꿔 버린다.',
      perk: 'lantern', perkText: '초롱이 조금 더 잘 나온다'
    },
    kitsune: {
      name: '아기 여우', area: 4, hp: 8, atk: 0, cd: 6, act: 'flee', rare: true,
      desc: '이나리 신의 심부름 수습. 마츠리 불빛이 궁금해서 몰래 보러 왔다.',
      perk: 'ringheal', perkText: '이을 때마다 체력 +2'
    },
    // ぬし（盤の上には いない。花火は 空へ あがって ぬしに とどく）
    danuki: {
      name: '큰 너구리', area: 1, boss: true, hp: 40, atk: 2, cd: 3, act: 'b_danuki',
      desc: '논두렁의 주인. 둔갑이 특기여서 구슬을 나뭇잎으로 바꿔 버린다. 사실은 외로움을 탄다.',
      perk: 'hp3', perkText: '체력 상한 +3'
    },
    tengu: {
      name: '큰 덴구', area: 2, boss: true, hp: 60, atk: 3, cd: 3, act: 'b_tengu',
      desc: '대숲의 주인. 부채를 한 번 부치면 구슬 줄이 바람에 밀려난다.',
      perk: 'cord1b', perkText: '끈이 1칸 늘어난다'
    },
    gama: {
      name: '큰 두꺼비', area: 3, boss: true, hp: 80, atk: 3, cd: 3, act: 'b_gama',
      desc: '강의 주인. 뿌우 부풀어서 거품으로 구슬을 감싸 버린다.',
      perk: 'dango1b', perkText: '경단을 이으면 체력 추가 +1'
    },
    oni: {
      name: '큰 오니', area: 4, boss: true, hp: 110, atk: 4, cd: 4, act: 'b_oni',
      desc: '신사의 큰 북을 지키는 오니. 아무도 마츠리에 불러 주지 않아서 북을 두드리며 날뛰고 있다.',
      perk: 'none', perkText: '마츠리 북을 쳐 준다'
    }
  };

  const SPECIES_ORDER = ['mame', 'kooni', 'zashiki', 'danuki', 'kasa', 'takenoko', 'kamaitachi', 'tengu',
    'kappa', 'azuki', 'ryu', 'gama', 'onibi', 'chochin', 'kitsune', 'oni'];

  // 屋台の品
  const SHOP_ITEMS = {
    takoyaki: { name: '타코야키', price: 12, text: '체력이 전부 회복된다' },
    ringoame: { name: '사과 사탕', price: 24, text: '체력 상한 +3 (그만큼 회복)' },
    omen: { name: '여우 가면', price: 40, text: '싸움마다 1번 공격을 막는다', once: true },
    hanabidama: { name: '큰 불꽃', price: 44, text: '불꽃이 맞은 요괴에게 +1', once: true },
    himo: { name: '꼰 끈', price: 36, text: '끈이 1칸 늘어난다 (긴 사슬·큰 고리)' },
    kingyo: { name: '금붕어 건지기', price: 20, text: '금화를 이으면 받는 금화가 1개 늘어난다' },
    wataame: { name: '솜사탕', price: 20, text: '경단을 이으면 체력이 추가로 +1' }
  };

  // ふつうの戦い：queue に入った妖が、max まで 盤に あらわれる
  // fixed: はじめの盤（7行×7文字。H D K L = 玉、a〜 = queue の順番の妖、. = ランダム）
  const BATTLES = {
    a1b1: {
      title: '논두렁 입구', queue: ['mame', 'mame', 'mame'], max: 1, weights: { H: 34, D: 22, K: 32, L: 12 },
      fixed: [
        'KDKDHKD',
        'DKHKDDK',
        'KDHaDKH',
        'DKHDKHK',
        'HDKKDDK',
        'KHDHKKD',
        'DKKDHDK'
      ],
      guide: 'fire'
    },
    a1b2: {
      title: '반딧불 논', queue: ['mame', 'kooni', 'mame', 'mame', 'kooni'], max: 2, weights: { H: 33, D: 22, K: 33, L: 12 },
      fixed: [
        'DHDKHDK',
        'HDKKDHD',
        'DHKaKHK',
        'KDHKDDH',
        'HKDHKDH',
        'DHKDHKD',
        'KDHKDHK'
      ],
      guide: 'ring'
    },
    a1e: { title: '동요가 흐르는 오솔길', rareFirst: true, queue: ['zashiki', 'mame', 'kooni', 'mame', 'kooni'], max: 3, weights: { H: 33, D: 22, K: 33, L: 12 } },
    a1boss: { title: '논두렁의 주인', boss: 'danuki', queue: ['mame', 'mame'], summon: ['mame', 'kooni'], max: 2, weights: { H: 34, D: 23, K: 31, L: 12 } },

    a2b1: { title: '대숲 입구', queue: ['kasa', 'mame', 'kasa', 'kooni', 'kasa', 'mame'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a2b2: { title: '달빛 대숲', queue: ['takenoko', 'kasa', 'takenoko', 'kooni', 'kasa'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a2e: { title: '회오리바람의 샛길', rareFirst: true, queue: ['kamaitachi', 'takenoko', 'kasa', 'kasa', 'kooni', 'takenoko'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a2boss: { title: '대숲의 주인', boss: 'tengu', queue: ['kasa', 'takenoko'], summon: ['kasa', 'takenoko'], max: 2, weights: { H: 35, D: 23, K: 30, L: 12 } },

    a3b1: { title: '강가 둑', queue: ['kappa', 'azuki', 'kappa', 'kasa', 'azuki', 'kappa'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a3b2: { title: '등롱 띄우기 여울', queue: ['azuki', 'kappa', 'takenoko', 'azuki', 'kappa', 'kappa'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a3e: { title: '용의 소', rareFirst: true, queue: ['ryu', 'kappa', 'azuki', 'kooni', 'kappa', 'azuki'], max: 3, weights: { H: 34, D: 22, K: 32, L: 12 } },
    a3boss: { title: '강의 주인', boss: 'gama', queue: ['kappa', 'azuki'], summon: ['kappa', 'azuki'], max: 2, weights: { H: 35, D: 23, K: 30, L: 12 } },

    a4b1: { title: '도깨비불 돌계단', queue: ['onibi', 'chochin', 'onibi', 'onibi', 'kooni', 'chochin', 'onibi', 'kappa'], max: 4, weights: { H: 34, D: 23, K: 31, L: 12 } },
    a4e: { title: '이나리 신사 오솔길', rareFirst: true, queue: ['kitsune', 'onibi', 'chochin', 'onibi', 'kappa', 'chochin'], max: 3, weights: { H: 34, D: 23, K: 31, L: 12 } },
    a4boss: { title: '신사의 큰 북', boss: 'oni', queue: ['onibi', 'kooni'], summon: ['onibi', 'kasa', 'kappa', 'chochin', 'takenoko', 'azuki'], max: 3, weights: { H: 35, D: 24, K: 29, L: 12 } }
  };

  // 道のり（4つの区間）。nodes は 順番に すすむ。配列の ところは わかれ道（どちらか ひとつ）
  const AREAS = [
    {
      id: 1, name: '논두렁', sub: '논과 반딧불', sky: ['#1b2550', '#5a4a7a', '#e58f6a'],
      nodes: ['a1b1', 'a1b2', ['a1e', 'rest'], 'shop1', 'a1boss'],
      intro: ['여름 마츠리의 밤. 유이는 혼자 신사로 서두르고 있었다.', '그런데 논두렁은 요괴들로 가득했다.', '「할머니의 홍백 끈, 가져오길 잘했다.」']
    },
    {
      id: 2, name: '대숲', sub: '달과 대나무의 길', sky: ['#0d1a33', '#1d3a52', '#3d6a6a'],
      nodes: ['a2b1', 'a2b2', ['a2e', 'rest'], 'shop2', 'a2boss'],
      intro: ['대숲에 들어서자 마츠리 음악이 조금 가까워졌다.', '「너희도 마츠리에 가고 싶은 거야?」']
    },
    {
      id: 3, name: '강가', sub: '등롱이 흐르는 강', sky: ['#0b1430', '#1a2c5a', '#2e4f7a'],
      nodes: ['a3b1', 'a3b2', ['a3e', 'rest'], 'shop3', 'a3boss'],
      intro: ['강에는 등롱이 흘러가고 있었다. 다리 너머로 신사의 돌계단이 보인다.', '뒤를 따라오는 요괴들이 조금씩 늘어간다.']
    },
    {
      id: 4, name: '신사의 돌계단', sub: '마츠리의 불빛', sky: ['#120a24', '#3a1838', '#7a3040'],
      nodes: ['a4b1', ['a4e', 'rest'], 'shop4', 'a4boss'],
      intro: ['돌계단 위에서 쿵, 쿵, 하고 커다란 북소리가 울린다.', '「저건 마츠리의 북이 아니야……」']
    }
  ];

  const SHOPS = {
    shop1: ['takoyaki', 'himo', 'kingyo', 'ringoame'],
    shop2: ['takoyaki', 'hanabidama', 'omen', 'wataame'],
    shop3: ['takoyaki', 'himo', 'ringoame', 'kingyo'],
    shop4: ['takoyaki', 'himo', 'omen', 'wataame']
  };

  // ぬしと はなす ことば
  const BOSS_TALK = {
    danuki: {
      before: ['「여기서부터는 못 지나간다!」', '「마츠리 따위, 인간들끼리 즐기면 되지 않느냐!」'],
      after: ['「……우리도 마츠리에 가도 되느냐?」', '「흥. 어쩔 수 없지, 따라가 주마.」']
    },
    tengu: {
      before: ['「인간의 아이여, 그 끈으로 무엇을 하려느냐.」', '「이 대숲의 바람, 빠져나갈 수 있거든 빠져나가 보아라.」'],
      after: ['「……이어지는 것도 나쁘지 않군.」', '「마츠리의 불꽃은 덴구의 눈에도 아름다울 테지.」']
    },
    gama: {
      before: ['「개굴. 강을 건너고 싶으면 전부 두고 가라.」', '「거품으로 감싸서 전부 치워 버릴 테다.」'],
      after: ['「개굴…… 푸슈우.」', '「마츠리의 금붕어, 보러 가도 될까.」']
    },
    oni: {
      before: ['쿵! 쿵!', '「아무도 불러 주지 않는 마츠리 따위, 북으로 날려 버리겠다!」'],
      after: ['「……너, 나를 부르러 왔느냐.」', '「그렇다면 치자. 마츠리의 북을!」']
    }
  };

  const OPENING = [
    '여름 마츠리의 밤.',
    '유이는 신사의 마츠리로 서두르고 있었다.',
    '그런데 참배길에는 마츠리에 들어가지 못한 요괴들이 넘쳐나고 있었다.',
    '「지나가게 해 줘!」라고 해도 아무도 비켜 주지 않는다.',
    '유이는 할머니가 준 홍백 끈을 꼭 쥐었다.',
    '「빙글 묶으면 친구. 였지.」'
  ];

  const ENDING = [
    '신사 경내에 마츠리의 불빛이 켜졌다.',
    '큰 오니의 북이 쿵, 쿵, 마츠리 음악의 박자를 새긴다.',
    '유이의 뒤에는 묶어서 친구가 된 요괴들의 행렬.',
    '사람도 요괴도 함께 노점을 구경하고 불꽃을 올려다보았다.',
    '올해의 여름 마츠리는 여느 때보다 훨씬 떠들썩했다.'
  ];

  const D = { TILE, JUNK, SPECIES, SPECIES_ORDER, SHOP_ITEMS, BATTLES, AREAS, SHOPS, BOSS_TALK, OPENING, ENDING };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.G10Data = D;
})(typeof window !== 'undefined' ? window : globalThis);
