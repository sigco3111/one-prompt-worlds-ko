// 呪いほどき — 地方・戦い・品ぞろえのデータ
// waves の書式：[出現する手番, 魔物の種類, 段(0上〜2下 / 'r'は空いた段), 呪いの強さ, {追加}]
// 出現する手番に「接近の列」（床の右の外）に現れ、次の手番に床へ入る。手番0の魔物は、はじめから床の右端にいる。
(function (root) {
  'use strict';
  const D = {};

  D.START_REELS = ['L___L___', '_L___L__', '__L___L_'];
  D.NEW_REEL = ['___L____', '____L___'];

  // 縦一列（3段）にそろって来る群れ
  const C3 = (t, k, hp, o) => [[t, k, 0, hp, o], [t, k, 1, hp, o], [t, k, 2, hp, o]];
  const flat = arr => [].concat.apply([], arr.map(x => (Array.isArray(x[0]) ? x : [x])));

  D.STAGES = [
    {
      id: 'v1', region: 0, name: '보리밭 마을(아침)', sub: '아침. 저주받은 마을 사람들이 결계로 걸어온다.', bg: 'village', time: 'morning',
      reels: 3, hearts: 3, tutorial: 1,
      waves: [
        [0, 'imp', 1, 2], [1, 'imp', 0, 2], [2, 'imp', 2, 4], [3, 'imp', 'r', 2],
        [4, 'imp', 'r', 3], [4, 'imp', 'r', 2], [6, 'imp', 'r', 3], [6, 'imp', 'r', 3],
      ],
    },
    {
      id: 'v2', region: 0, name: '보리밭 마을(저녁)', sub: '저녁. 촌장의 집에서 커다란 그림자가 나왔다.', bg: 'village', time: 'dusk',
      reels: 3, hearts: 3, tutorial: 2,
      waves: [
        [0, 'imp', 'r', 3], [0, 'imp', 'r', 2], [1, 'imp', 'r', 3], [2, 'imp', 'r', 3],
        [3, 'boss', 0, 16, { name: '촌장', who: 'elder' }], [4, 'imp', 2, 3], [6, 'imp', 2, 3], [7, 'imp', 'r', 4],
      ],
    },
    {
      id: 'f', region: 1, name: '그림자 숲', sub: '발 빠른 그림자 늑대가 나무 사이를 달려온다. 얼리면 멈춘다.', bg: 'forest', time: 'night',
      reels: 3, hearts: 3,
      waves: flat([
        [0, 'imp', 'r', 4], [0, 'wolf', 'r', 3], [1, 'imp', 'r', 4], [2, 'wolf', 'r', 4], [2, 'imp', 'r', 4],
        [3, 'imp', 'r', 5], [4, 'wolf', 'r', 4], [4, 'wolf', 'r', 4], [5, 'imp', 'r', 5], [5, 'imp', 'r', 5],
        [6, 'boss', 'r', 28, { name: '사냥꾼', who: 'hunter' }], [7, 'wolf', 'r', 5], [8, 'imp', 'r', 5], [8, 'wolf', 'r', 5], [10, 'imp', 'r', 6],
      ]),
    },
    {
      id: 'm', region: 2, name: '광산 마을', sub: '바위 껍질을 두른 바위 도깨비. 방패 수보다 약한 일격은 튕겨 나간다.', bg: 'mine', time: 'night',
      reels: 4, hearts: 3,
      waves: flat([
        [0, 'golem', 'r', 6, { armor: 4 }], [0, 'imp', 'r', 5], [1, 'imp', 'r', 5], [1, 'imp', 'r', 5],
        [2, 'golem', 'r', 8, { armor: 4 }], [2, 'wolf', 'r', 5], [3, 'imp', 'r', 6], [3, 'imp', 'r', 6],
        [4, 'golem', 'r', 8, { armor: 5 }], [4, 'golem', 'r', 8, { armor: 4 }], [5, 'wolf', 'r', 6], [5, 'imp', 'r', 6],
        [6, 'boss', 'r', 48, { name: '대장장이', who: 'smith', armor: 6 }], [6, 'imp', 'r', 6], [7, 'golem', 'r', 10, { armor: 5 }],
        [8, 'imp', 'r', 7], [8, 'wolf', 'r', 6], [9, 'golem', 'r', 10, { armor: 5 }], [10, 'imp', 'r', 7], [10, 'imp', 'r', 7],
      ]),
    },
    {
      id: 'l', region: 3, name: '안개 호수', sub: '안개 아이들이 손을 잡고 다가온다.', bg: 'lake', time: 'night',
      reels: 4, hearts: 3, hpMul: 1.3,
      waves: flat([
        C3(0, 'wisp', 3), [1, 'imp', 'r', 6], C3(2, 'wisp', 4), [3, 'golem', 'r', 10, { armor: 5 }], [3, 'wolf', 'r', 6],
        C3(4, 'wisp', 4), [5, 'imp', 'r', 7], [5, 'imp', 'r', 7], [6, 'boss', 'r', 60, { name: '호수의 현자', who: 'sage' }],
        C3(7, 'wisp', 5), [8, 'wolf', 'r', 7], C3(9, 'wisp', 5), [10, 'golem', 'r', 12, { armor: 5 }], C3(11, 'wisp', 6),
      ]),
    },
    {
      id: 'c', region: 4, name: '왕도', sub: '성문 앞에 그림자 기사들이 줄지어 선다.', bg: 'castle', time: 'night',
      reels: 5, hearts: 3, hpMul: 1.25,
      waves: flat([
        [0, 'knight', 'r', 14], [0, 'imp', 'r', 7], [0, 'imp', 'r', 7], C3(1, 'wisp', 5),
        [2, 'golem', 'r', 12, { armor: 6 }], [2, 'wolf', 'r', 8], [3, 'knight', 'r', 16], [3, 'imp', 'r', 8], C3(4, 'wisp', 6),
        [5, 'golem', 'r', 14, { armor: 6 }], [5, 'wolf', 'r', 8], [6, 'knight', 'r', 18], [6, 'imp', 'r', 9], [6, 'imp', 'r', 9],
        [7, 'boss', 'r', 110, { name: '왕녀', who: 'princess', armor: 8 }], C3(8, 'wisp', 6), [9, 'knight', 'r', 18], [9, 'wolf', 'r', 9],
        [10, 'golem', 'r', 16, { armor: 7 }], [10, 'imp', 'r', 10], C3(11, 'wisp', 7), [12, 'knight', 'r', 20],
      ]),
    },
    {
      id: 't', region: 5, name: '잿빛 탑', sub: '온 왕국의 저주가 이 탑에서 흘러나오고 있다.', bg: 'tower', time: 'ash',
      reels: 5, hearts: 3, hpMul: 1.1, final: true,
      finale: { casts: 3, hp: [12, 22, 40], mpBonus: 3 },
      waves: flat([
        C3(0, 'imp', 8), C3(1, 'wisp', 6), [2, 'knight', 'r', 20], [2, 'golem', 'r', 14, { armor: 7 }], [2, 'wolf', 'r', 10],
        C3(3, 'wisp', 7), [4, 'knight', 'r', 22], [4, 'imp', 'r', 10], [4, 'imp', 'r', 10],
        [5, 'boss', 0, 240, { name: '잿빛 마녀', who: 'witch', w: 2, h: 3, armor: 10 }],
        C3(6, 'wisp', 8), [7, 'golem', 'r', 16, { armor: 8 }], [7, 'wolf', 'r', 12], C3(8, 'imp', 12), [9, 'knight', 'r', 24], [9, 'wolf', 'r', 12],
        C3(10, 'wisp', 9), [11, 'golem', 'r', 18, { armor: 8 }], [11, 'knight', 'r', 24], C3(12, 'imp', 14),
      ]),
    },
  ];

  // 地方ごとの「お礼」（3つから1つ選ぶ）と、市の品ぞろえ
  D.GIFTS = {
    v1: [['light', 1]],
    v2: [['light', 1], ['ice', 1], ['light', 1]],
    f: [['ice', 1], ['light', 1], ['gem', 1]],
    m: [['bolt', 1], ['light', 2], ['gem', 1]],
    l: [['star', 1], ['bolt', 1], ['light', 2]],
    c: [['star', 1], ['gem', 2], ['bolt', 2]],
  };
  // 解放：その地の主を救うと、次から使えるもの
  D.UNLOCK = {
    v2: { shop: ['light', 'ice'], text: '촌장이 마을 시장을 열어 주었다.' },
    f: { reel: 4, shop: ['light', 'ice', 'gem'], text: '사냥꾼이 숲에서 찾은 ‘네 번째 고리’를 돌려주었다. 마정도 시장에 나온다.' },
    m: { smith: true, shop: ['light', 'ice', 'gem', 'bolt'], text: '대장장이가 문양을 단련해 준다. 갱도의 번개석으로 번개의 문양도 만들 수 있게 되었다.' },
    l: { reel: 5, shop: ['light', 'ice', 'gem', 'bolt', 'star'], text: '호수의 현자가 ‘다섯 번째 고리’와 별의 문양 만드는 법을 가르쳐 주었다.' },
    c: { mp: 1, text: '왕녀가 왕가의 샘을 열어 마력 그릇이 하나 커졌다.' },
  };
  // 地図の上の地方（x,y は地図の上の位置）
  D.REGIONS = [
    { name: '보리밭 마을', x: 170, y: 520, bg: 'village' },
    { name: '그림자 숲', x: 380, y: 420, bg: 'forest' },
    { name: '광산 마을', x: 560, y: 520, bg: 'mine' },
    { name: '안개 호수', x: 760, y: 400, bg: 'lake' },
    { name: '왕도', x: 930, y: 280, bg: 'castle' },
    { name: '잿빛 탑', x: 1110, y: 170, bg: 'tower' },
  ];

  D.STORY = {
    prologue: [
      '왕국 하루모어에 잿빛 마녀의 저주가 내렸다.\n사람들은 그림자 마물로 변하고 마을에서 불빛이 사라졌다.',
      '저주를 면한 견습 마법사인 당신은 스승이 남긴 ‘영창륜’을 물려받았다.\n바닥에 그리는 마법진을 릴처럼 돌리는 도구다.',
      '문양 위에 선 마물은 영창으로 저주가 풀려 사람으로 돌아온다.\n결계를 지키고 왕국 사람들을 되찾자.',
    ],
    after: {
      v1: [{ who: 'villager', name: '마을 사람', text: '살았어요! 이거, 밭에서 빛나던 돌이에요. 당신의 고리에 쓸 수 없을까요?' }],
      v2: [{ who: 'elder', name: '촌장', text: '내가 마을을 덮치는 쪽이 되다니……. 보답으로 마을 시장을 열겠소. 모아 둔 문양을 감사 징표와 바꿔 나눠 줄 수 있소.' },
        { who: 'elder', name: '촌장', text: '숲에 간다면 얼음의 문양을 가져가시오. 그림자 늑대의 발을 멈출 수 있소.' }],
      f: [{ who: 'hunter', name: '사냥꾼', text: '숲 속에서 빛나는 고리를 주웠지. 자네 영창륜의 일부겠지? 돌려주지.' },
        { who: 'hunter', name: '사냥꾼', text: '마정도 찾았어. 이웃한 문양의 힘을 몇 배로 만드는 돌이야. 시장에 내놓아 두지.' }],
      m: [{ who: 'smith', name: '대장장이', text: '후, 바위 껍질이 무거웠어. 보답으로 문양을 단련해 주지. 단련한 문양은 하나가 둘, 셋만큼의 힘이 돼.' },
        { who: 'smith', name: '대장장이', text: '갱도의 번개석으로 번개의 문양도 두드릴 수 있어. 붙어 늘어선 마물에게 차례차례 튄다고.' }],
      l: [{ who: 'sage', name: '호수의 현자', text: '안개가 걷혔구나……. 그대의 스승이 호수에 맡겨 둔 마지막 고리니라.' },
        { who: 'sage', name: '호수의 현자', text: '그리고 별의 문양. 어떤 문양과도 이어진다. 제각각인 문양을 하나로 묶는 문양이니라.' }],
      c: [{ who: 'princess', name: '왕녀', text: '고마워요. ……마녀는 잿빛 탑에 있어요. 왕가의 샘물로 당신의 마력을 채워 드릴게요.' },
        { who: 'princess', name: '왕녀', text: '그 탑에서 온 왕국의 저주가 흘러나오고 있어요. 부디 그 사람을 막아 주세요.' }],
    },
  };

  D.PRICE = { light: 5, ice: 4, gem: 8, bolt: 6, star: 9 };
  D.MP_PRICE = [8, 14, 22];
  D.REGEN_PRICE = 18;

  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.RRD = D;
})(this);
