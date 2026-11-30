// がらり、迷宮ひらき — 地図・部屋・戦い・物語の文
(function (root) {
  'use strict';
  const D = {};
  D.START = 's1_in';

  // 層（地図の帯）
  D.STRATA = [
    { id: 1, name: '제1층　뿌리 갱도', y0: 90, y1: 760, col: '#7a8a4a', ink: '#4c5a2a', bg: 'mine' },
    { id: 2, name: '제2층　수정 지하호', y0: 760, y1: 1460, col: '#4a8ab0', ink: '#24506e', bg: 'lake' },
    { id: 3, name: '제3층　가라앉은 서고', y0: 1460, y1: 2160, col: '#8a6ab0', ink: '#4a3470', bg: 'library' },
    { id: 4, name: '바닥　지도의 공백', y0: 2160, y1: 2700, col: '#3a4a8a', ink: '#1a2450', bg: 'abyss' },
  ];
  D.MAP_H = 2700;

  // 部屋。pre: 師匠の下書きに最初から載っている／hidden: 壁を崩すまで地図に出ない
  // look: 先の部屋の気配（となりまで来ると見える）
  D.ROOMS = {
    s1_in: { st: 1, name: '수직굴 바닥', x: 440, y: 150, rx: 74, ry: 38, pre: 1, kind: 'start',
      note: '여기서 들어간다' },
    s1_hall: { st: 1, name: '갱도 대광장', x: 440, y: 292, rx: 100, ry: 48, pre: 1, battle: 'b_hall',
      note: '꼬마 도깨비 소굴' },
    s1_bats: { st: 1, name: '박쥐 둥지', x: 176, y: 360, rx: 84, ry: 44, pre: 1, battle: 'b_bats',
      note: '박쥐투성이. 안쪽은 보지 못했다' },
    s1_forge: { st: 1, name: '대장간 터', x: 128, y: 512, rx: 72, ry: 40, items: [{ rune: 'fire', n: 3 }],
      look: 'glint', lookText: '붉은 빛이 깜박거린다' },
    s1_thorn: { st: 1, name: '가시덤불 방', x: 696, y: 352, rx: 88, ry: 46, pre: 1, battle: 'b_thorn',
      note: '가시덤불 안쪽에서 금빛을 봤다. 불꽃이 있다면…' },
    s1_cache: { st: 1, name: '가시덤불 안쪽 작은 방', x: 790, y: 500, rx: 62, ry: 36, hidden: 1,
      items: [{ rune: 'star', n: 1 }, { lore: 'scrap' }] },
    s1_root: { st: 1, name: '뿌리 대광장', x: 452, y: 560, rx: 116, ry: 54, pre: 1, battle: 'b_chief',
      note: '꼬마 도깨비 우두머리가 눌러앉아 있다. 여기서 두 번 돌아섰다' },
    s1_spring: { st: 1, name: '뿌리 아래 샘', x: 214, y: 676, rx: 66, ry: 34, hidden: 1,
      items: [{ hp: 2 }, { forge: 1 }] },

    s2_shore: { st: 2, name: '호숫가', x: 452, y: 846, rx: 92, ry: 42, pre: 1, kind: 'rest',
      note: '지하호. 수정이 빛나서 아름답다' },
    s2_cave: { st: 2, name: '수정 동굴', x: 176, y: 920, rx: 92, ry: 46, pre: 1, battle: 'b_crab',
      note: '게 껍질은 단단하다. 검은 절반만 통한다' },
    s2_vault: { st: 2, name: '수정 보고', x: 94, y: 1064, rx: 64, ry: 36, hidden: 1,
      items: [{ forge: 2 }, { lore: 'crystal' }] },
    s2_fall: { st: 2, name: '얼음 폭포', x: 250, y: 1140, rx: 88, ry: 44, battle: 'b_slime',
      look: 'cold', lookText: '차가운 바람이 불어온다' },
    s2_shrine: { st: 2, name: '얼어붙은 사당', x: 150, y: 1296, rx: 70, ry: 38, items: [{ rune: 'ice', n: 3 }],
      look: 'glint', lookText: '푸르스름한 빛이 보인다' },
    s2_ferry: { st: 2, name: '호수 나루', x: 600, y: 990, rx: 96, ry: 46, pre: 1, battle: 'b_fish',
      note: '섬에서 뭔가 빛난다. 배는 없다' },
    s2_isle: { st: 2, name: '호수 속 섬', x: 744, y: 1150, rx: 72, ry: 40, pre: 1,
      items: [{ rune: 'bolt', n: 3 }, { mp: 1 }], note: '섬(건널 수 없다)' },
    s2_lift: { st: 2, name: '낡은 승강기', x: 560, y: 1340, rx: 104, ry: 50, battle: 'b_golem',
      look: 'gear', lookText: '우웅… 하고 커다란 톱니바퀴 소리' },

    s3_in: { st: 3, name: '서고 입구', x: 560, y: 1548, rx: 86, ry: 40, pre: 1, kind: 'rest',
      note: '여기서 불빛이 다했다. 이 앞은 모른다' },
    s3_hall: { st: 3, name: '해골 회랑', x: 280, y: 1640, rx: 100, ry: 46, battle: 'b_skel',
      look: 'bones', lookText: '달그락… 뼈 울리는 소리' },
    s3_tomb: { st: 3, name: '선인의 묘소', x: 96, y: 1790, rx: 66, ry: 36, hidden: 1,
      items: [{ rune: 'star', n: 1 }, { forge: 1 }, { lore: 'tomb' }] },
    s3_read: { st: 3, name: '무너진 열람실', x: 300, y: 1860, rx: 96, ry: 46, battle: 'b_book',
      look: 'steps', lookText: '쿵, 쿵… 무거운 발소리' },
    s3_star: { st: 3, name: '성도의 방', x: 180, y: 2040, rx: 80, ry: 40, items: [{ rune: 'light', n: 3 }, { forge: 1 }, { lore: 'chart' }],
      look: 'glint', lookText: '금빛이 새어 나온다' },
    s3_seal: { st: 3, name: '봉인의 문', x: 764, y: 1700, rx: 86, ry: 44, battle: 'b_ghost',
      look: 'ghost', lookText: '서늘한 기척' },
    s3_deep: { st: 3, name: '파수꾼의 대회랑', x: 660, y: 1990, rx: 120, ry: 52, hidden: 1, battle: 'b_horde' },

    s4_gate: { st: 4, name: '공백 앞', x: 452, y: 2300, rx: 140, ry: 60, battle: 'b_final' },
    s4_blank: { st: 4, name: '지도의 공백', x: 452, y: 2540, rx: 170, ry: 80, hidden: 1, kind: 'end' },
  };

  // 道。gate: その壁を崩すと通れる（壁はどこかの部屋の戦場の奥にある）
  D.EDGES = [
    { a: 's1_in', b: 's1_hall' },
    { a: 's1_hall', b: 's1_bats' },
    { a: 's1_hall', b: 's1_thorn' },
    { a: 's1_bats', b: 's1_forge' },
    { a: 's1_thorn', b: 's1_cache', gate: 'w_thorn' },
    { a: 's1_hall', b: 's1_root' },
    { a: 's1_root', b: 's1_spring', gate: 'w_crack1' },
    { a: 's1_root', b: 's2_shore', shaft: 1 },

    { a: 's2_shore', b: 's2_cave' },
    { a: 's2_cave', b: 's2_vault', gate: 'w_crack2' },
    { a: 's2_cave', b: 's2_fall' },
    { a: 's2_fall', b: 's2_shrine' },
    { a: 's2_shore', b: 's2_ferry' },
    { a: 's2_ferry', b: 's2_isle', gate: 'w_lake', ice: 1 },
    { a: 's2_isle', b: 's2_lift' },
    { a: 's2_lift', b: 's3_in', gate: 'w_gear', shaft: 1 },

    { a: 's3_in', b: 's3_hall' },
    { a: 's3_hall', b: 's3_tomb', gate: 'w_crack3' },
    { a: 's3_hall', b: 's3_read' },
    { a: 's3_read', b: 's3_star' },
    { a: 's3_in', b: 's3_seal' },
    { a: 's3_seal', b: 's3_deep', gate: 'w_seal' },
    { a: 's3_deep', b: 's4_gate', shaft: 1 },
    { a: 's4_gate', b: 's4_blank', gate: 'w_final' },
  ];

  // 戦い。lane 0/1/2 = 上・中・下の段（リールの上・中・下の行がそのまま届く）。col 0 がミオのすぐ前、5 が奥
  // walls[lane]: 部屋の奥の壁。id があるものは崩せる（th: 一撃で届けばよい力）。nest: 崩すまで魔物が出てくる
  D.BATTLES = {
    b_hall: {
      bg: 'mine',
      enemies: [{ t: 'goblin', lane: 1, col: 2 }, { t: 'goblin', lane: 1, col: 4 }, { t: 'goblin', lane: 0, col: 4 }],
      spawns: [{ after: 1, t: 'goblin', lane: 2 }, { after: 2, t: 'goblin', lane: 0 }, { after: 3, t: 'goblin', lane: 1 }],
      walls: [{ kind: 'rock' }, { kind: 'exit' }, { kind: 'rock' }],
      script: 'tutorial',
      pick: [{ rune: 'sword', lv: 2 }, { rune: 'sword', n: 2 }],
    },
    b_bats: {
      bg: 'mine',
      enemies: [{ t: 'bat', lane: 0, col: 5 }, { t: 'bat', lane: 1, col: 4 }, { t: 'bat', lane: 1, col: 5 }, { t: 'bat', lane: 2, col: 5 }],
      spawns: [{ after: 1, t: 'bat', lane: 0 }, { after: 1, t: 'bat', lane: 2 }, { after: 2, t: 'goblin', lane: 1 }, { after: 2, t: 'bat', lane: 1, col: 5 }, { after: 3, t: 'bat', lane: 0 }, { after: 3, t: 'bat', lane: 2 }],
      walls: [{ kind: 'rock' }, { kind: 'rock' }, { kind: 'exit' }],
      pick: [{ rune: 'sword', lv: 2 }, { rune: 'sword', n: 2 }],
    },
    b_thorn: {
      bg: 'mine',
      enemies: [{ t: 'thornling', lane: 1, col: 3 }, { t: 'goblin', lane: 0, col: 3 }, { t: 'goblin', lane: 2, col: 4 }],
      spawns: [{ after: 2, t: 'goblin', lane: 0 }, { after: 3, t: 'goblin', lane: 2 }],
      walls: [{ kind: 'rock' }, { id: 'w_thorn', kind: 'thorn', th: 2, nest: { t: 'thornling', every: 2, n: 3 } }, { kind: 'rock' }],
      pick: [{ rune: 'fire' }, { rune: 'sword', lv: 2 }],
    },
    b_chief: {
      bg: 'mine', boss: 1,
      enemies: [{ t: 'chief', lane: 1, col: 4 }, { t: 'goblin', lane: 0, col: 3 }, { t: 'goblin', lane: 2, col: 3 }, { t: 'archer', lane: 0, col: 5 }, { t: 'goblin', lane: 1, col: 2 }],
      spawns: [{ after: 1, t: 'goblin', lane: 2 }, { after: 1, t: 'archer', lane: 2 }, { after: 2, t: 'goblin', lane: 0 }, { after: 3, t: 'goblin', lane: 2 }, { after: 3, t: 'goblin', lane: 1 }, { after: 4, t: 'archer', lane: 0 }, { after: 5, t: 'goblin', lane: 2 }, { after: 6, t: 'goblin', lane: 0 }],
      walls: [{ kind: 'rock' }, { kind: 'exit' }, { id: 'w_crack1', kind: 'crack', th: 12 }],
      reward: [{ reel: 1 }],
      pick: [{ rune: 'fire' }, { rune: 'sword', lv: 2 }],
    },

    b_crab: {
      bg: 'lake',
      enemies: [{ t: 'crab', lane: 0, col: 3 }, { t: 'crab', lane: 1, col: 4 }, { t: 'slime', lane: 2, col: 3 }, { t: 'slime', lane: 1, col: 2 }, { t: 'crab', lane: 2, col: 5 }],
      spawns: [{ after: 1, t: 'crab', lane: 2 }, { after: 1, t: 'slime', lane: 0 }, { after: 2, t: 'crab', lane: 1 }, { after: 3, t: 'slime', lane: 0 }, { after: 3, t: 'crab', lane: 2 }, { after: 4, t: 'crab', lane: 1 }],
      walls: [{ id: 'w_crack2', kind: 'crack', th: 30 }, { kind: 'rock' }, { kind: 'exit' }],
      reward: [{ forge: 1 }],
      pick: [{ rune: 'fire' }, { rune: 'fire', lv: 2 }],
    },
    b_slime: {
      bg: 'lake',
      enemies: [{ t: 'slime', lane: 0, col: 3 }, { t: 'slime', lane: 1, col: 2 }, { t: 'slime', lane: 1, col: 4 }, { t: 'slime', lane: 2, col: 3 }, { t: 'slime', lane: 0, col: 5 }],
      spawns: [{ after: 1, t: 'slime', lane: 0 }, { after: 1, t: 'slime', lane: 2 }, { after: 2, t: 'crab', lane: 1 }, { after: 2, t: 'slime', lane: 2 }, { after: 3, t: 'slime', lane: 0 }, { after: 3, t: 'slime', lane: 2 }, { after: 4, t: 'crab', lane: 1 }, { after: 4, t: 'slime', lane: 0 }],
      walls: [{ kind: 'rock' }, { kind: 'rock' }, { kind: 'exit' }],
      pick: [{ rune: 'fire', lv: 2 }, { rune: 'sword', lv: 2, n: 2 }],
    },
    b_fish: {
      bg: 'lake',
      enemies: [{ t: 'fish', lane: 2, col: 3 }, { t: 'crab', lane: 0, col: 4 }, { t: 'fish', lane: 1, col: 3 }, { t: 'slime', lane: 0, col: 2 }],
      spawns: [{ after: 1, t: 'crab', lane: 1 }, { after: 2, t: 'slime', lane: 0 }, { after: 3, t: 'crab', lane: 1 }, { after: 4, t: 'slime', lane: 0 }],
      walls: [{ kind: 'rock' }, { kind: 'rock' }, { id: 'w_lake', kind: 'lake', th: 4, nest: { t: 'fish', every: 1, n: 5 } }],
      pick: [{ rune: 'ice' }, { rune: 'fire', lv: 2 }],
    },
    b_golem: {
      bg: 'lake', boss: 1,
      enemies: [{ t: 'golem', lane: 1, col: 5 }, { t: 'crab', lane: 0, col: 3 }, { t: 'crab', lane: 2, col: 3 }, { t: 'fish', lane: 2, col: 5 }, { t: 'fish', lane: 1, col: 2 }],
      spawns: [{ after: 1, t: 'fish', lane: 0 }, { after: 1, t: 'crab', lane: 2 }, { after: 2, t: 'crab', lane: 2 }, { after: 2, t: 'fish', lane: 0 }, { after: 3, t: 'fish', lane: 0 }, { after: 3, t: 'crab', lane: 2 }, { after: 4, t: 'crab', lane: 2 }, { after: 4, t: 'fish', lane: 0 }, { after: 5, t: 'fish', lane: 0 }, { after: 5, t: 'crab', lane: 2 }, { after: 6, t: 'crab', lane: 0 }, { after: 6, t: 'fish', lane: 2 }],
      walls: [{ kind: 'rock' }, { id: 'w_gear', kind: 'gear', th: 6 }, { kind: 'rock' }],
      reward: [{ reel: 1 }, { hp: 2 }],
      pick: [{ rune: 'bolt' }, { rune: 'fire', lv: 2 }],
    },

    b_skel: {
      bg: 'library',
      enemies: [{ t: 'skel', lane: 0, col: 3 }, { t: 'skel', lane: 1, col: 4 }, { t: 'archer', lane: 1, col: 5 }, { t: 'skel', lane: 2, col: 3 }, { t: 'skel', lane: 0, col: 5 }],
      spawns: [{ after: 1, t: 'skel', lane: 0 }, { after: 1, t: 'skel', lane: 2 }, { after: 2, t: 'skel', lane: 2 }, { after: 2, t: 'archer', lane: 1 }, { after: 3, t: 'archer', lane: 0 }, { after: 3, t: 'skel', lane: 1 }, { after: 4, t: 'skel', lane: 2 }, { after: 4, t: 'skel', lane: 0 }],
      walls: [{ kind: 'rock' }, { kind: 'exit' }, { id: 'w_crack3', kind: 'crack', th: 60 }],
      reward: [{ forge: 1 }],
      pick: [{ rune: 'bolt', lv: 2 }, { rune: 'fire', lv: 2 }],
    },
    b_ghost: {
      bg: 'library',
      enemies: [{ t: 'ghost', lane: 0, col: 3 }, { t: 'ghost', lane: 1, col: 4 }, { t: 'ghost', lane: 2, col: 3 }, { t: 'skel', lane: 0, col: 5 }],
      spawns: [{ after: 1, t: 'skel', lane: 2 }, { after: 2, t: 'skel', lane: 0 }, { after: 3, t: 'skel', lane: 2 }, { after: 4, t: 'ghost', lane: 0 }],
      walls: [{ kind: 'rock' }, { id: 'w_seal', kind: 'seal', th: 6, nest: { t: 'ghost', every: 1, n: 4 } }, { kind: 'rock' }],
      pick: [{ rune: 'bolt' }, { rune: 'ice', lv: 2 }],
    },
    b_book: {
      bg: 'library',
      enemies: [{ t: 'book', lane: 1, col: 4 }, { t: 'skel', lane: 0, col: 3 }, { t: 'book', lane: 2, col: 5 }, { t: 'ghost', lane: 0, col: 5 }, { t: 'skel', lane: 2, col: 2 }],
      spawns: [{ after: 1, t: 'skel', lane: 2 }, { after: 1, t: 'ghost', lane: 1 }, { after: 2, t: 'ghost', lane: 1 }, { after: 2, t: 'skel', lane: 0 }, { after: 3, t: 'book', lane: 0 }, { after: 4, t: 'skel', lane: 2 }, { after: 4, t: 'ghost', lane: 1 }],
      walls: [{ kind: 'rock' }, { kind: 'rock' }, { kind: 'exit' }],
      reward: [{ mp: 1 }],
      pick: [{ rune: 'bolt', lv: 2 }, { rune: 'star' }],
    },
    b_horde: {
      bg: 'library', horde: 1,
      enemies: [
        { t: 'chief', lane: 0, col: 2, minion: 1 }, { t: 'goblin', lane: 0, col: 3 }, { t: 'goblin', lane: 0, col: 4 }, { t: 'chief', lane: 0, col: 5, minion: 1 },
        { t: 'crab', lane: 1, col: 2 }, { t: 'golem', lane: 1, col: 3, minion: 1, hp: 40 }, { t: 'crab', lane: 1, col: 4 }, { t: 'book', lane: 1, col: 5 },
        { t: 'skel', lane: 2, col: 2 }, { t: 'ghost', lane: 2, col: 3 }, { t: 'skel', lane: 2, col: 4 }, { t: 'chief', lane: 2, col: 5, minion: 1 },
      ],
      spawns: [
        { after: 1, t: 'chief', lane: 0, minion: 1 }, { after: 1, t: 'golem', lane: 1, minion: 1, hp: 40 }, { after: 1, t: 'chief', lane: 2, minion: 1 },
      ],
      walls: [{ kind: 'rock' }, { kind: 'exit' }, { kind: 'rock' }],
      pick: [{ rune: 'light', lv: 2 }, { rune: 'star' }],
    },
    b_final: {
      bg: 'abyss', boss: 1, final: 1,
      enemies: [{ t: 'arm', lane: 0, col: 5, cd: 2 }, { t: 'heart', lane: 1, col: 5 }, { t: 'arm', lane: 2, col: 5, cd: 3 }, { t: 'skel', lane: 1, col: 3 }, { t: 'ghost', lane: 0, col: 3 }, { t: 'skel', lane: 2, col: 3 }],
      spawns: [{ after: 1, t: 'skel', lane: 0, col: 4 }, { after: 2, t: 'ghost', lane: 2, col: 4 }, { after: 3, t: 'skel', lane: 1, col: 4 }, { after: 4, t: 'ghost', lane: 0, col: 4 }, { after: 5, t: 'skel', lane: 2, col: 4 }, { after: 6, t: 'ghost', lane: 1, col: 4 }, { after: 7, t: 'skel', lane: 0, col: 4 }, { after: 8, t: 'ghost', lane: 2, col: 4 }],
      walls: [{ kind: 'rock' }, { id: 'w_final', kind: 'final', th: 150 }, { kind: 'rock' }],
      reward: [{ forge: 3 }],
    },
  };

  // 師匠の声（伝声貝）。部屋に初めて入ったときなど
  D.SHELL = {
    s1_in: '어이, 들리느냐. 거기가 수직굴 바닥이다. 우선 눈앞의 대광장부터다',
    s1_bats: '박쥐 둥지 안쪽이라. 나는 가지 않았다. 뭐가 있었느냐?',
    s1_forge: '대장간 터라고? 내 지도에 없는 방이다. 제대로 그려 두거라',
    s1_cache: '호오, 가시덤불 안쪽에 방이라. 사십 년 동안 몰랐구나',
    s1_root: '우두머리를 쫓아냈느냐! 거기 수직굴을 내려가면 지하호다',
    s1_spring: '뿌리 아래에 샘이라……. 내 지도는 구멍투성이였구나',
    s2_shore: '지하호다. 나는 여기서 섬의 빛을 바라보기만 했지',
    s2_isle: '드디어 섬이냐! 호수 건너편에 낡은 승강기가 있을 게다',
    s2_lift: '승강기 너머는 나도 모른다. 조심해서 가거라',
    s3_in: '거기가 내 불빛이 다한 곳이다. 이 앞부터는 네 지도다',
    s3_star: '성도……? 옛 지도쟁이의 방인가. 읽을 수 있겠느냐?',
    s3_deep: '뭐냐, 그 소리는. 괜찮으냐, 미오!',
    s4_gate: '……바닥이냐. 거기가 공백이냐',
  };

  D.LORE = {
    scrap: { name: '지도 조각', text: '누군가의 낡은 지도 조각. "뿌리 대광장 아래 단, 벽의 금 너머에 물소리"라고 적혀 있다.' },
    crystal: { name: '수정 수첩', text: '"호수 속 섬에 번개 문양. 건너편 승강기는 번개로 움직인다" ― 옛 광부의 휘갈김.' },
    tomb: { name: '선인의 수기', text: '"나 또한 바닥을 그리러 왔다. 공백 앞의 파수꾼은 팔을 무너뜨리면 가슴 껍질이 벗겨진다"' },
    chart: { name: '성도', text: '천장에 그려진 성도. 땅 밑에 또 하나의 하늘이 있다고 적혀 있다.' },
  };

  // 物語
  D.INTRO = [
    { who: '', text: '바닥없는 동굴. 아무도 바닥을 본 적 없는 커다란 수직굴.' },
    { who: '스승 오르도', text: '사십 년에 걸쳐 이 굴의 지도를 그렸다. 하지만 말이다, 미오. 맨 밑은 공백인 채다.' },
    { who: '미오', text: '그 공백, 제가 그려 오겠어요! 바닥에 뭐가 있는지 제 눈으로 보고 싶어요.' },
    { who: '스승 오르도', text: '……자, 내 영창륜이다. 세 개뿐이지만 찾아낸 문양을 새기면 자란다. 전성 소라도 가져가거라. 목소리만은 전해 주마.' },
    { who: '', text: '스승의 밑그림 지도를 손에 들고, 미오는 수직굴을 내려갔다.' },
  ];
  D.ENDING = [
    { who: '', text: '마지막 벽이 무너지고, 그 너머에서 빛이 쏟아져 나왔다.' },
    { who: '미오', text: '……하늘이다. 땅 밑에 하늘이 있어.' },
    { who: '', text: '천장 가득한 수정이 별처럼 반짝이고 있다. 멀리서 빛나는 강이 흘러간다.' },
    { who: '스승 오르도', text: '미오, 뭐가 보이느냐. 말해 다오.' },
    { who: '미오', text: '지금 그리고 있어요. 스승님 지도의 맨 아래에.' },
    { who: '', text: '공백이던 곳에 미오의 선이 그어진다. 바닥없는 동굴의 지도는 이렇게 바닥을 얻었다.' },
  ];

  D.HELP = [
    { title: '지도를 그리며 바닥을 향해', text: '지도의 방을 누르면 그곳으로 걸어간다. 처음 가는 방은 색이 입혀져 지도에 그려진다.\n연필 선과 글씨는 스승의 밑그림. 회색 "?"는 아직 보지 못한 방의 기척(발소리·빛·바람).' },
    { title: '돌려서 줄을 맞춘다', text: '영창륜을 돌리면 릴이 멈춘다. 가로줄은 왼쪽부터 읽고, 같은 문양이 2개 이상 이어지면 주문이 된다.\n위 줄은 위 단으로, 가운데 줄은 가운데 단으로, 아래 줄은 아래 단으로 날아간다. 맞는 개수가 많을수록 힘이 크게 늘어난다(2개×1, 3개×2, 4개×4, 5개×8).' },
    { title: '한 칸 밀기', text: '창의 위아래로 삐져나온 패를 누르면 그 문양이 창으로 들어온다(위 패는 아래로, 아래 패는 위로). 마력을 1 쓴다. 매 턴 마력은 가득 찬다.\n밀면 마물 위의 예상(처치·−숫자)이 그 자리에서 바뀐다. 오른쪽 클릭이나 "되돌리기"로 민 것을 전부 되돌릴 수 있다.' },
    { title: '꿰뚫은 곳이 길이 된다', text: '주문은 앞쪽 마물부터 차례로 꿰뚫고, 남은 힘은 단 안쪽의 벽에 닿는다.\n가시덤불은 불꽃, 지하호는 얼음, 톱니바퀴는 번개, 봉인은 빛. 금 간 벽은 어떤 문양이든 한 방에 정해진 힘 이상이면 무너진다. 무너진 벽 너머는 지도에 새로 그려진다.' },
    { title: '찾아낸 문양을 새긴다', text: '보물이나 전투로 얻은 문양은 지도 오른쪽의 "영창륜 짜기"에서 릴 칸에 새길 수 있다. 가진 문양을 누르고 놓고 싶은 칸을 누른다.\n줄은 왼쪽부터 읽으므로 1번 릴에도 그 문양이 없으면 그 문양의 줄은 만들어지지 않는다. "시험"으로 다시 짜기 전과 후를 같은 멈춤으로 비교할 수 있다.' },
  ];

  root.GD = D;
  if (typeof module !== 'undefined') module.exports = D;
  if (root.GR) root.GR.setData(D);
})(typeof window !== 'undefined' ? window : this);
