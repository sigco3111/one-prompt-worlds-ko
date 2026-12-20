/* 家系樹 ― 静的データ（特徴・地形・荒野の地図・名前・ことば） */
(function (root) {
  'use strict';
  const KJ = root.KJ = root.KJ || {};
  const D = KJ.D = {};

  D.TITLE = "가계수";
  D.SUBTITLE = "나무 그늘을 이어";
  D.EN_TITLE = 'KAKEIJU — from shade to shade';
  D.SAVE_KEY = 'kakeiju47_save_v1';
  D.SETTINGS_KEY = 'kakeiju47_settings_v1';

  // ---- 六つの特徴（植物のかたち＝探索の力）--------------------------------
  D.TRAIT_IDS = ['tendril', 'glow', 'fluff', 'root', 'succ', 'thorn'];
  D.TRAITS = {
    tendril: { name: "덩굴손", verb: "절벽을 오를 수 있다", col: '#8fc46a', icon: 'tendril' },
    glow:    { name: "빛나는 꽃",   verb: "어두운 동굴을 밝히고 멀리 볼 수 있다", col: '#f6efb0', icon: 'glow' },
    fluff:   { name: "솜털",     verb: "틈을 뛰어넘을 수 있다", col: '#efe9dc', icon: 'fluff' },
    root:    { name: "긴 뿌리",   verb: "마른 강을 물 소비 없이 걸을 수 있다", col: '#c08a58', icon: 'root' },
    succ:    { name: "다육잎", verb: "물을 더 많이 나를 수 있다 (+2)", col: '#69c7a6', icon: 'succ' },
    thorn:   { name: "가시",     verb: "가시덤불을 헤쳐 갈 수 있다", col: '#d0644f', icon: 'thorn' },
  };
  // 掛け合わせ：一人の子が二つの特徴をあわせもつと生まれる力
  D.COMBOS = {
    vine:    { name: "빛덩굴", a: 'tendril', b: 'glow', verb: "수직 동굴을 내려갈 수 있다 (한 번 내려가면 빛덩굴이 남는다)", col: '#e9f59a' },
    firefly: { name: "반딧불 솜털", a: 'fluff', b: 'glow', verb: "밤바람을 타고 큰 협곡을 건널 수 있다", col: '#fff6c8' },
    spring:  { name: "샘뿌리",   a: 'root', b: 'succ', verb: "마른 샘을 열어 물을 보충할 수 있다", col: '#7fd6e6' },
  };
  D.comboOf = function (a, b) {
    if (!a || !b) return null;
    for (const id in D.COMBOS) {
      const c = D.COMBOS[id];
      if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) return id;
    }
    return null;
  };

  // ---- 地形 -------------------------------------------------------------
  // cost: 一歩の水 / need: 必要な力 / pass:false 通れない / jump: 飛びこえる力
  D.TERR = {
    'M': { id: 'mount', name: "산줄기", pass: false },
    '.': { id: 'sand', name: "황무지", cost: 1, greenable: true },
    ',': { id: 'grass', name: "마른 풀밭", cost: 1, greenable: true },
    'r': { id: 'rock', name: "바위 지대", cost: 1, greenable: true },
    ':': { id: 'dry', name: "마른 강", cost: 1, rootFree: true, greenable: true },
    's': { id: 'salt', name: "소금 벌판", cost: 2 },
    'd': { id: 'dune', name: "모래언덕", cost: 2 },
    '^': { id: 'cliff', name: "절벽", cost: 1, need: 'tendril', high: true },
    '#': { id: 'thorn', name: "가시덤불", cost: 1, need: 'thorn' },
    '~': { id: 'chasm', name: "갈라진 틈", pass: false, jump: 'fluff' },
    '=': { id: 'rift', name: "큰 협곡", pass: false, jump: 'firefly' },
    'D': { id: 'dark', name: "어두운 동굴", cost: 1, need: 'glow' },
    'R': { id: 'ruin', name: "옛 도읍의 터", cost: 1 },
    'O': { id: 'oasis', name: "물가", cost: 1 },
    'U': { id: 'dspring', name: "마른 샘", cost: 1 },
    'V': { id: 'shaft', name: "수직 동굴", cost: 1 },
    'H': { id: 'home', name: "끝자락 언덕", cost: 0 },
    'S': { id: 'spring', name: "샘의 근원", cost: 1 },
  };

  // ---- 荒野の地図（19×14、奇数行は半マス右にずれる）-------------------------
  D.W = 19; D.H = 14;
  D.MAP = [
    'MMMMMMMMMMMMMMMMMMM', // 0
    'M.,r,.==::::M.ssU.M', // 1
    'M,D.r,==:S::D..s.sM', // 2
    'M.,,.r==:V::Mr.Us.M', // 3
    'M^^^^^==MMMMM.ss.,M', // 4
    'Mr,.,~^R.:R.######M', // 5
    'M,Dr.~^RRVRD#ss.ssM', // 6
    'MD,.r~^.R:.R#sOss.M', // 7
    'M,.O,~^R.:R.#sssUdM', // 8
    'M,.r,~#######.ssd.M', // 9
    'Mr,.,~,.,:,.,.s.d.M', // 10
    'M,r.,~.U,:,,.^,..dM', // 11
    'MM,.r~.,.:.,^^r.,MM', // 12
    'MMMMMMMMMHMMMMMMMMM', // 13
  ];
  D.SHAFTS = [[[9, 6], [9, 3]]];

  // 荒野に置かれたもの [列, 行, 種類, 値]
  D.OBJECTS = [
    // しずく（丘のまわり）
    [8, 11, 'drop', 1], [11, 11, 'drop', 1], [7, 10, 'drop', 1], [12, 10, 'drop', 1],
    [15, 11, 'drop', 1], [16, 10, 'drop', 1], [12, 12, 'drop', 2], [6, 12, 'drop', 1],
    // 西の谷
    [4, 12, 'drop', 1], [2, 10, 'drop', 1], [1, 8, 'drop', 1], [2, 6, 'drop', 2], [1, 7, 'drop', 2],
    [4, 6, 'drop', 1], [2, 5, 'drop', 1],
    // 西の高台
    [2, 2, 'drop', 2], [4, 3, 'drop', 1], [1, 1, 'drop', 1], [5, 1, 'drop', 1],
    // 古い都
    [7, 6, 'drop', 1], [10, 5, 'drop', 1], [8, 8, 'drop', 1], [11, 6, 'drop', 2], [7, 8, 'drop', 1],
    // 東の塩原
    [13, 7, 'drop', 1], [15, 6, 'drop', 1], [16, 9, 'drop', 1], [17, 9, 'drop', 1], [15, 8, 'drop', 1],
    // 東の高原
    [13, 1, 'drop', 1], [17, 2, 'drop', 1], [14, 3, 'drop', 1], [17, 4, 'drop', 1],
    // 源泉の窪地
    [8, 1, 'drop', 1], [11, 2, 'drop', 1],
    // いにしえの種
    [13, 12, 'seed', 'fluff'], [1, 6, 'seed', 'glow'], [17, 7, 'seed', 'thorn'],
    // いにしえの碑
    [10, 11, 'tablet', 1], [13, 12, 'tablet', 2], [3, 10, 'tablet', 3], [15, 7, 'tablet', 4],
    [8, 7, 'tablet', 5], [3, 1, 'tablet', 6], [14, 2, 'tablet', 7], [10, 1, 'tablet', 8], [1, 7, 'tablet', 9],
  ];

  D.TABLETS = {
    1: { title: "옛 비석 1", text: "북쪽 끝에 우리 샘의 근원이 있다. 지금은 잠들어 있지만, 샘을 열 수 있는 아이가 바닥에 뿌리내리면 물은 다시 황야를 돌 것이다.\n(샘을 열 수 있는 아이: 긴 뿌리와 다육잎을 모두 가진 아이)" },
    2: { title: "옛 비석 2", text: "샘의 큰 나무가 잠들어 물이 말랐다. 사람들은 흩어졌고 황야에는 오래된 씨앗만 남았다. 이 씨앗은 바람을 타는 솜털 일족의 것이다." },
    3: { title: "옛 비석 3", text: "빛나는 꽃의 아이들은 어둠을 밝혀 캄캄한 동굴 속에서도 길을 찾았다. 빛나는 꽃의 씨앗은 이 골짜기 북쪽에 잠들어 있다." },
    4: { title: "옛 비석 4", text: "가시 아이들은 가시 숲을 지켰다. 가시 너머에는 옛 도읍이 잠들었다. 북쪽 고원의 어두운 갱도는 샘의 웅덩이로 이어진다." },
    5: { title: "옛 비석 5", text: "도읍의 수직 동굴은 땅 밑 물길을 지나 샘 곁으로 이어진다. 몸에서 빛을 내며 덩굴을 뻗는 아이만 내려갈 수 있었다.\n(덩굴손과 빛나는 꽃을 모두 가진 아이)" },
    6: { title: "옛 비석 6", text: "밤이 되면 큰 협곡에서 바람이 솟는다. 반딧불처럼 빛나는 솜털 아이는 바람을 타고 건너편으로 갔다.\n(솜털과 빛나는 꽃을 모두 가진 아이)" },
    7: { title: "옛 비석 7", text: "뿌리에 물을 담는 아이는 마른 샘을 다시 연다. 다시 열린 샘은 뒤따르는 여행자의 목을 오래도록 축일 것이다." },
    8: { title: "옛 비석 8", text: "이곳에 우리 큰 나무가 서 있었다. 큰 나무는 여행을 마친 아이들에게 그늘이었고, 황야에 물을 보내는 심장이었다." },
    9: { title: "옛 비석 9", text: "우리는 나무가 된다. 여행을 마친 이도, 도중에 뿌리내린 이도. 나무는 다음 아이들의 그늘이자 이정표가 된다." },
  };


  // ---- 見た目の遺伝子 -------------------------------------------------------
  D.LEAVES = ['round', 'heart', 'pointed', 'long', 'fern', 'maple'];
  D.LEAF_NAMES = { round: "둥근 잎", heart: "하트잎", pointed: "뾰족한 잎", long: "가느다란 잎", fern: "고사리잎", maple: "손바닥잎" };
  D.EYES = ['round', 'sleepy', 'sparkle', 'smile', 'dot'];
  D.PATTERNS = ['none', 'spots', 'stripe', 'freckle'];
  D.FLOWERS = [
    { id: 'white', name: "흰 꽃", h: 50, s: 30, l: 96 },
    { id: 'cream', name: "달걀빛 꽃", h: 48, s: 85, l: 84 },
    { id: 'yellow', name: "노란 꽃", h: 46, s: 95, l: 62 },
    { id: 'orange', name: "주황색 꽃", h: 26, s: 95, l: 60 },
    { id: 'pink', name: "복숭아빛 꽃", h: 340, s: 85, l: 76 },
    { id: 'red', name: "붉은 꽃", h: 356, s: 78, l: 54 },
    { id: 'purple', name: "보랏빛 꽃", h: 285, s: 55, l: 62 },
    { id: 'blue', name: "푸른 꽃", h: 205, s: 80, l: 68 },
    { id: 'lilac', name: "연보라 꽃", h: 255, s: 60, l: 80 },
  ];

  // ---- 名前 ---------------------------------------------------------------
  D.NAMES = [
    "호타루", "하루", "미오", "소라", "와카바", "나즈나", "후키", "쓰쿠시", "아오이", "카야",
    "린", "사쿠야", "히나타", "이부키", "구루미", "모모", "토와", "네무", "시노", "아카네",
    "하기", "스미레", "쓰바키", "카에데", "미즈키", "세리", "하코베", "시소", "미쓰바", "아자미",
    "스스키", "요시", "가마", "하스", "미나모", "시즈쿠", "쓰유", "키리", "가스미", "고다마",
    "우타", "호노카", "유라", "나쓰메", "유리", "란", "키쿠", "무기", "마메", "후지",
    "와타", "베니", "아이", "키나리", "하나", "메이", "루리", "고노하", "하야테", "야나기",
    "시다", "고케", "모에기", "요쓰바", "와라비", "쓰타", "가즈라", "아케비", "구미", "린도",
    "사사", "히이라기", "유키", "나미", "고토", "스이", "호시", "쓰키", "아사", "유우",
    "히바", "나루미", "오보로", "하즈키", "사요", "치구사", "도모에", "나노하", "히스이", "마시로",
    "미도리", "야에", "유즈리", "와카나", "아와", "이토", "가게로", "구레하", "사자레", "다마키",
  ];

  // ---- 性格とことば --------------------------------------------------------
  D.PERS_IDS = ['genki', 'nonbiri', 'shikkari', 'kowagari', 'kuishinbo', 'yume', 'oshaberi', 'monoshiri'];
  D.PERS = {
    genki:     { name: "활발함" },
    nonbiri:   { name: "느긋함" },
    shikkari:  { name: "든든함" },
    kowagari:  { name: "겁이 많음" },
    kuishinbo: { name: "먹보" },
    yume:      { name: "꿈꾸기 좋아함" },
    oshaberi:  { name: "수다쟁이" },
    monoshiri: { name: "아는 게 많음" },
  };
  D.LINES = {
    depart: {
      genki: ["다녀올게!", "어디까지든 갈 수 있을 것 같아!"],
      nonbiri: ["느긋하게 가자~", "다녀올게~"],
      shikkari: ["물은 아껴 쓰자.", "꼭 돌아오겠습니다."],
      kowagari: ["으, 응… 힘내 볼게.", "안개 너머가 무섭진 않겠지…?"],
      kuishinbo: ["물방울 잔뜩 찾아야지!", "맛있는 물이 있으려나."],
      yume: ["안개 너머에는 뭐가 있을까.", "바람이 부르는 것 같아."],
      oshaberi: ["돌아와서 나눌 이야기를 잔뜩 만들자!", "출발이다! 두근거려!"],
      monoshiri: ["전해 오는 이야기가 맞는지 확인하러 가자.", "황야는 넓어. 잘 살피며 걷자."],
    },
    drop: {
      genki: ["물방울 찾았다!", "해냈다!"],
      nonbiri: ["어, 물방울이다~", "반짝반짝하네~"],
      shikkari: ["물방울을 찾았습니다.", "소중히 가져가자."],
      kowagari: ["아… 물방울이 있어!", "다행이다…"],
      kuishinbo: ["물방울! 꼭 가져가야 해!", "한 방울, 또 한 방울…"],
      yume: ["아침 이슬이 두고 간 것…", "하늘 조각 같아."],
      oshaberi: ["봐, 봐. 물방울이야!", "이제 새 아이가 태어나겠네!"],
      monoshiri: ["땅 밑에서 배어 나온 물방울이네.", "물방울이 생명의 씨앗을 깨워 줘."],
    },
    low: {
      genki: ["더 갈 수 있어… 하지만 돌아갈 길도 있지.", "조금 목마르기 시작했어!"],
      nonbiri: ["이제 슬슬 돌아갈까~", "목이 말라~"],
      shikkari: ["물이 얼마 없어. 돌아갈 길을 생각하자.", "더 가는 건 위험할 수 있어."],
      kowagari: ["무, 물이… 얼마 안 남았어…", "돌아갈 수 있겠지…?"],
      kuishinbo: ["물… 물이 필요해…", "목이 바짝 말라…"],
      yume: ["해가 기울기 시작했어…", "돌아가는 길의 바람이 차가워."],
      oshaberi: ["있잖아, 이제 돌아갈까?", "물이 얼마 안 남았어!"],
      monoshiri: ["돌아갈 때 필요한 물을 세어 보자.", "돌아갈 용기도 필요해."],
    },
    ret: {
      genki: ["다녀왔어!", "즐거웠어!"],
      nonbiri: ["다녀왔어~ 피곤해~", "역시 언덕이 최고야~"],
      shikkari: ["무사히 돌아왔습니다.", "다 같이 돌아왔네."],
      kowagari: ["도, 돌아왔다…!", "이제 안심이야…"],
      kuishinbo: ["물방울을 잘 가져왔어!", "언덕의 물은 맛있어."],
      yume: ["언덕의 바람은 부드러워.", "나무가 되어 여행 꿈을 꿀 거야."],
      oshaberi: ["있잖아, 들어 봐!", "정말 많이 보고 왔어!"],
      monoshiri: ["지도에 적을 게 많아.", "모르는 곳이 조금 줄었어."],
    },
    root: {
      genki: ["여기서 기다릴게! 다음 아이들을 응원할 거야!", "괜찮아! 여기서 배웅해 줄게!"],
      nonbiri: ["여기 햇볕이 잘 드네~ 뿌리내릴래~", "모두가 쉴 수 있는 나무가 될래~"],
      shikkari: ["여기 뿌리내리겠습니다. 부디 앞으로 가세요.", "내 물을 가져가."],
      kowagari: ["무섭지 않아… 여기서 모두를 기다릴 거야.", "꼭 커다란 나무가 될게."],
      kuishinbo: ["내 몫의 물은 다 줄게!", "물방울을 꼭 전해 줘!"],
      yume: ["여기서 바람의 노래를 듣고 싶어.", "언젠가 여기까지 초록이 번질 거야."],
      oshaberi: ["다음에 오는 아이에게 말을 잔뜩 걸 거야!", "외롭지 않아. 지나는 아이마다 이야기할래!"],
      monoshiri: ["이정표로 딱 좋은 자리야.", "이 나무를 이정표 삼아 더 멀리 가."],
    },
    born: {
      genki: ["안녕! 빨리 여행하고 싶어!", "와, 세상은 정말 넓어!"],
      nonbiri: ["하암… 좋은 아침~", "잘 부탁해~"],
      shikkari: ["잘 부탁드립니다.", "열심히 하겠습니다."],
      kowagari: ["아, 안녕…", "여기 따뜻하다…"],
      kuishinbo: ["배고파! 물 있어?", "물방울 냄새가 나!"],
      yume: ["먼 샘의 꿈을 꿨어.", "바람 소리가 들려…"],
      oshaberi: ["처음 뵙겠어! 우리 무슨 얘기 할까?", "수다 떨자!"],
      monoshiri: ["여기가 끝자락 언덕이구나.", "부모 나무 이야기를 들려줘."],
    },
  };
  D.ABIL_LINES = {
    climb: ["덩굴손으로 올라갈게!", "잡아!"],
    glow: ["밝혀 줄게.", "빛나는 꽃이 나설 때야!"],
    jump: ["바람을 탈 거야!", "둥실 떠서 가는 거야!"],
    thorn: ["가시는 내게 맡겨.", "헤쳐 갈게!"],
    rootfree: ["땅 밑에 물이 있어.", "뿌리로 물을 빨아올릴 수 있어."],
    spring: ["샘이여, 눈을 떠…!"],
    vine: ["빛덩굴을 타고 내려가자."],
    firefly: ["밤바람을 탈게!"],
    seed: ["옛 씨앗이야…! 언덕에 심자!"],
    salt: ["소금 벌판을 지나니 목말라…"],
  };
  // 越えられない場所を初めて見たときのひとこと
  D.BLOCK_LINES = {
    cliff: "높은 절벽이네… 덩굴손이 있으면 오를 텐데.",
    thorn: "가시가 빽빽해… 가시가 있는 아이면 지나갈 수 있을까?",
    chasm: "갈라진 틈이야… 솜털이 있으면 뛰어넘을 수 있겠어.",
    dark: "캄캄한 동굴이야… 빛나는 꽃이 있으면…",
    rift: "큰 협곡이야… 보통 솜털로는 건널 수 없어.",
    shaft: "깊은 수직 동굴이야… 빛을 내며 무언가를 타고 내려갈 수 있다면.",
    dspring: "마른 샘이야… 샘뿌리가 있는 아이면 열 수 있겠어.",
    spring: "샘의 근원이야…! 샘을 여는 힘(샘뿌리)이 없으면 바닥까지 뿌리가 닿지 않아.",
  };
  D.CAN_LINES = {
    cliff: "절벽이야. 덩굴손으로 오를 수 있어.",
    thorn: "가시네. 가시가 있으면 헤쳐 갈 수 있어.",
    chasm: "갈라진 틈이야. 솜털로 뛰어넘을 수 있겠어.",
    dark: "어두운 동굴이야. 빛나는 꽃으로 밝힐 수 있어.",
    rift: "큰 협곡이야… 밤바람을 타면 건널 수 있어!",
    shaft: "수직 동굴이야. 빛덩굴로 내려갈 수 있어!",
    dspring: "마른 샘이야. 샘뿌리로 다시 열 수 있어!",
    spring: "샘의 근원이야…! 샘뿌리가 있는 아이는 바닥에 뿌리내릴 수 있어!",
  };

  // ---- 初期の丘 -----------------------------------------------------------
  // 丘の区画は半径3の六角（37区画）。中央に「はじまりの木」。
  D.HILL_R = 3;      // はじめに使える丘の広さ
  D.HILL_RMAX = 4;   // 丘が木でいっぱいになると、ここまでひろがる
  D.FOUNDERS = [
    { key: 'origin', name: "시작의 나무", traits: ['root', 'succ'], ax: [0, 0], ancient: true, origin: true,
      looks: { hue: 105, leaf: 'round', flower: 'white', eyes: 'sleepy', size: 1.2, pattern: 'none' } },
    { key: 'yomogi', name: "요모기", traits: ['tendril'], ax: [-1, 1], elder: true,
      looks: { hue: 92, leaf: 'fern', flower: 'pink', eyes: 'round', size: 1.0, pattern: 'freckle' } },
    { key: 'suzu', name: "스즈", traits: ['succ'], ax: [1, 0], elder: true,
      looks: { hue: 140, leaf: 'round', flower: 'yellow', eyes: 'smile', size: 1.05, pattern: 'none' } },
  ];
  D.START_KIDS = [
    { name: "쓰무기", traits: ['tendril', 'succ'], pers: 'shikkari', parents: ['yomogi', 'suzu'],
      looks: { hue: 108, leaf: 'fern', flower: 'yellow', eyes: 'round', size: 0.98, pattern: 'freckle' } },
    { name: "나기", traits: ['root', 'tendril'], pers: 'genki', parents: ['origin', 'yomogi'],
      looks: { hue: 96, leaf: 'heart', flower: 'pink', eyes: 'sparkle', size: 0.92, pattern: 'none' } },
    // ユズとコハクは、古い木がひとりで落とした実の子（特徴はひとつ）
    { name: "유즈", traits: ['succ'], pers: 'kuishinbo', parents: ['suzu'],
      looks: { hue: 135, leaf: 'round', flower: 'orange', eyes: 'smile', size: 1.06, pattern: 'spots' } },
    { name: "고하쿠", traits: ['root'], pers: 'nonbiri', parents: ['origin'],
      looks: { hue: 118, leaf: 'long', flower: 'white', eyes: 'sleepy', size: 1.0, pattern: 'none' } },
  ];
  // いにしえの種から育つ木の見た目
  D.ANCIENT = {
    fluff: { name: "옛 솜털", looks: { hue: 52, leaf: 'long', flower: 'white', eyes: 'dot', size: 1.1, pattern: 'none' } },
    glow:  { name: "옛 빛나는 꽃", looks: { hue: 178, leaf: 'round', flower: 'blue', eyes: 'sparkle', size: 1.1, pattern: 'spots' } },
    thorn: { name: "옛 가시", looks: { hue: 22, leaf: 'pointed', flower: 'red', eyes: 'round', size: 1.1, pattern: 'stripe' } },
  };

  // ---- 数値 ---------------------------------------------------------------
  D.NUM = {
    kidWater: 3,        // ひとりが運べる水
    succBonus: 2,       // 多肉の葉の追加
    rootGift: 3,        // 根を張った子が仲間に託す水
    treeRefill: [2, 3], // 荒野の木で休んだときの回復（若木, 育った木）
    treeGrowGens: 2,    // 若木が育つまでの世代
    vision: 2, visionGlow: 1, visionHigh: 1,
    rosterMax: 8,
    greenStep: 4,       // 丘の木がこの本数ふえるごとに緑が一歩ひろがる
    greenMax: 5,
    dewStep: 6,         // 丘の木この本数ごとに朝露のしずく+1
    shaftCost: 2,
    fullReturnBonus: 1, // 三人そろって帰ったときのしずく
  };
})(typeof window !== 'undefined' ? window : globalThis);
