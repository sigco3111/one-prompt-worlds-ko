// ふみあと崖町 ― ゲームデータ（定数・建物・住民・台詞）
(function (G) {
  'use strict';
  const FM = G.FM = G.FM || {};

  const W = 200, H = 120, CS = 16;
  const T = { AIR: 0, ROCK: 1, BASALT: 2, SAND: 3, SOIL: 4, ORE: 5, RUBBLE: 6, VENT: 7, WATER: 8 };

  // 一族
  const COMS = {
    fish: { key: 'fish', name: "어부", full: "해변의 어부", color: '#4a8fd0', dark: '#2a5a8a', hub: [30, 98], icon: 'fish' },
    fire: { key: 'fire', name: "불지기", full: "갱도의 불지기", color: '#e0702e', dark: '#8f3d15', hub: [79, 70], icon: 'fire' },
    vine: { key: 'vine', name: "덩굴 직조공", full: "절벽 위의 덩굴 직조공", color: '#62a84a', dark: '#336b28', hub: [134, 25], icon: 'vine' },
    bee: { key: 'bee', name: "양봉가", full: "갈라진 골짜기의 양봉가", color: '#e4b53a', dark: '#8f6a14', hub: [170, 40], icon: 'bee' },
  };
  const MAIN_COMS = ['fish', 'fire', 'vine'];
  const PLAZA = [86, 25];

  // 建物の定義
  // cat: road/home/work/rest/market, com: 担い手の一族（null=だれでも）
  // sells: 売る品, workers: 働き手の数, spot: 働く位置（床の列のオフセット）
  const B = {
    house: { name: "집", cat: 'home', w: 3, h: 3, cost: 18, cap: 3, desc: "최대 세 명이 살 수 있습니다. 가까운 일족이 들어오면 사는 사람에 맞춰 모습이 바뀝니다. 빈집에는 새 주민이 찾아옵니다.", light: 1 },
    forge: { name: "대장간", cat: 'work', w: 4, h: 3, cost: 38, com: 'fire', workers: 2, sells: ['hooks', 'tools'], fire: 1, light: 2, sound: 'hammer', spot: [1, 2], desc: "불지기의 자랑스러운 공방입니다. 낚싯바늘과 도구를 만듭니다. 연기와 열이 위로 올라가고 망치 소리가 울립니다.", special: 'fire' },
    kiln: { name: "유리 가마", cat: 'work', w: 3, h: 3, cost: 40, com: 'fire', workers: 2, sells: ['glass'], fire: 1, light: 2, spot: [0, 2], desc: "불지기 공방의 또 다른 선택. 색유리 등불을 만들며 연기와 열이 올라갑니다.", special: 'fire', unlock: 'fire_vine' },
    altar: { name: "불의 제단", cat: 'rest', w: 2, h: 2, cost: 14, com: 'fire', social: 1, light: 2, desc: "불지기가 저녁에 모이는 곳. 밤에는 멀리서도 불꽃이 보입니다." },
    market: { name: "어시장", cat: 'work', w: 4, h: 2, cost: 28, com: 'fish', workers: 2, sells: ['fish'], spot: [1, 1], desc: "어부의 자랑스러운 가게. 어부가 물고기를 나르면 다른 일족이 사러 옵니다. 해변에서 멀수록 어부가 오래 걸어야 합니다.", special: 'fish' },
    smoke: { name: "훈제 오두막", cat: 'work', w: 2, h: 3, cost: 26, com: 'fish', workers: 1, sells: ['fish'], fire: 1, spot: [0, 2], desc: "어부 가게의 또 다른 선택. 훈제한 생선은 오래 보관됩니다. 작은 연기가 올라갑니다.", special: 'fish', unlock: 'fish_fire' },
    rack: { name: "건조장", cat: 'work', w: 3, h: 2, cost: 10, com: 'vine', workers: 1, spot: [1, 1], desc: "직조공이 덩굴이나 천을 말립니다. 바람과 따뜻한 공기를 좋아합니다.", wantsWarm: 1 },
    loom: { name: "직조 공방", cat: 'work', w: 4, h: 3, cost: 34, com: 'vine', workers: 2, sells: ['rope', 'cloth'], spot: [1, 2], desc: "덩굴 직조공의 자랑스러운 공방. 밧줄과 천을 짭니다. 어부들이 그물용 밧줄을 사러 옵니다.", special: 'vine' },
    dye: { name: "염색장", cat: 'work', w: 3, h: 2, cost: 28, com: 'vine', workers: 1, sells: ['cloth'], spot: [1, 1], desc: "직조 공방의 또 다른 선택. 조개와 꽃으로 천을 물들입니다.", special: 'vine', unlock: 'fish_vine' },
    wax: { name: "밀랍 공방", cat: 'work', w: 3, h: 2, cost: 26, com: 'bee', workers: 1, sells: ['honey'], spot: [1, 1], desc: "양봉가의 공방. 꿀과 양초를 팝니다. 꽃 가까이에서 수확량이 늘어납니다.", special: 'bee', unlock: 'bee' },
    mill: { name: "풍차", cat: 'work', w: 3, h: 5, cost: 44, com: null, workers: 1, spot: [1, 4], desc: "바람이 센 높은 곳에서 잘 돕니다. 가까운 빵 가마에 밀가루를 보냅니다.", needWind: 1, unlock: 'bee' },
    bakery: { name: "빵 가마", cat: 'work', w: 3, h: 3, cost: 32, com: null, workers: 1, sells: ['bread'], fire: 1, light: 1, spot: [1, 2], desc: "빵을 굽습니다. 풍차에서 빻은 밀가루로 구우면 맛있어 누구나 사러 옵니다.", unlock: 'mill' },
    tavern: { name: "선술집", cat: 'rest', w: 5, h: 3, cost: 42, com: null, workers: 1, social: 3, light: 2, spot: [3, 2], desc: "저녁에 여러 일족이 함께 모입니다.", unlock: 'tavern' },
    bench: { name: "벤치", cat: 'rest', w: 2, h: 1, cost: 4, social: 1, desc: "앉아서 쉬는 곳. 바다가 보이는 가장자리에 놓으면 어르신들이 좋아합니다." },
    lamp: { name: "가로등", cat: 'rest', w: 1, h: 2, cost: 5, light: 2, desc: "밤길을 밝힙니다. 불빛이 있는 길에는 밤에도 사람이 다닙니다." },
    flower: { name: "꽃밭", cat: 'rest', w: 2, h: 1, cost: 3, desc: "마을을 꾸밉니다. 양봉가의 공방 가까이에 놓으면 꿀이 늘어납니다." },
    swing: { name: "그네", cat: 'rest', w: 2, h: 2, cost: 6, play: 1, desc: "아이들이 노는 곳." },
    stall: { name: "노점", cat: 'market', w: 2, h: 2, cost: 6, desc: "야시장 가게. 광장 가까이에 놓으면 야시장이 북적입니다.", unlock: 'stall' },
  };

  // 交通（つなぐ）道具
  const R = {
    stairs: { name: "계단", cost: 2, desc: "누구나 지날 수 있습니다. 대각선으로 드래그하세요. 끝에 계단참이 자동으로 생깁니다.", elder: 1 },
    ladder: { name: "사다리", cost: 1, desc: "값이 싸고 빠릅니다. 어르신은 이용할 수 없습니다. 세로로 드래그하세요.", elder: 0 },
    plat: { name: "다리·테라스", cost: 2, desc: "가로로 드래그하세요. 양 끝이 바위에 닿으면 긴 다리, 한쪽만 닿으면 테라스가 됩니다.", elder: 1 },
    lift: { name: "도르래", cost: 1, base: 18, desc: "밧줄과 바구니로 한 번에 오르내립니다. 누구나 이용할 수 있습니다. 세로로 드래그하세요.", elder: 1, unlock: 'fish_fire' },
    dig: { name: "파기", cost: 3, desc: "바위를 파서 통로나 방을 만듭니다. 자갈은 적은 비용으로 파고 검은 현무암은 팔 수 없습니다.", unlock: 'dig' },
  };

  const GOODS = {
    hooks: { name: "낚싯바늘", icon: 'hook', from: ['forge'], who: ['fish'], every: 0.9, needCom: 'fire' },
    tools: { name: "도구", icon: 'tool', from: ['forge'], who: ['vine', 'bee', 'fish'], every: 3.2, needCom: 'fire' },
    glass: { name: "색유리 등불", icon: 'glass', from: ['kiln'], who: ['fish', 'vine', 'bee', 'fire'], every: 4, needCom: 'fire' },
    fish: { name: "물고기", icon: 'fish', from: ['market', 'smoke', 'fishhub'], who: ['fire', 'vine', 'bee'], every: 1.2, needCom: 'fish' },
    rope: { name: "밧줄", icon: 'rope', from: ['loom', 'vinehub'], who: ['fish'], every: 2.2, needCom: 'vine' },
    cloth: { name: "천", icon: 'cloth', from: ['loom', 'dye'], who: ['bee', 'fire'], every: 3, needCom: 'vine' },
    honey: { name: "꿀", icon: 'honey', from: ['wax', 'beehub'], who: ['fish', 'fire', 'vine'], every: 2, needCom: 'bee' },
    bread: { name: "빵", icon: 'bread', from: ['bakery'], who: ['fish', 'fire', 'vine', 'bee'], every: 1.3, needCom: null },
  };

  // 出会いで思いつく建て方
  const UNLOCKS = {
    dig: { label: "바위 파는 법", items: ['dig'], text: "불지기가 바위 파는 법을 알려 주었습니다." },
    fish_fire: { label: "어부×불지기", items: ['lift', 'smoke'], text: "어부의 밧줄 솜씨와 불지기의 감아 올리는 기계가 만났습니다. 도르래와 훈제 오두막을 떠올렸습니다." },
    fire_vine: { label: "불지기×직조공", items: ['kiln', 'longbridge'], text: "쇠 부속품과 덩굴 밧줄이 만났습니다. 긴 현수교와 유리 가마를 떠올렸습니다." },
    fish_vine: { label: "어부×직조공", items: ['dye'], text: "조개의 보랏빛과 덩굴 실이 만났습니다. 염색장을 떠올렸습니다." },
    tavern: { label: "일족을 넘은 모임", items: ['tavern'], text: "일족끼리 함께 이야기를 나눌 곳이 필요하다는 말에 선술집을 떠올렸습니다." },
    bee: { label: "양봉가와의 만남", items: ['wax', 'mill'], text: "양봉가에게서 꽃과 꿀과 풍차 이야기를 들었습니다. 밀랍 공방과 풍차를 떠올렸습니다." },
    mill: { label: "풍차의 밀가루", items: ['bakery'], text: "풍차가 돌기 시작했습니다. 밀가루가 생기면 빵을 구울 수 있습니다." },
    stall: { label: "야시장의 불빛", items: ['stall'], text: "야시장 불빛 하나가 켜졌습니다. 광장에 노점을 열 수 있습니다." },
  };

  // はじめの住民
  const ROSTER = [
    { id: 'thomas', name: "토머스", com: 'fish', age: 'adult', sex: 'm', traits: ["잘 돌봐 줌"], look: { skin: 1, hair: 2, beard: 1, hat: 1 } },
    { id: 'nelly', name: "네리", com: 'fish', age: 'adult', sex: 'f', traits: ["노래를 좋아함"], look: { skin: 0, hair: 4, hat: 0 } },
    { id: 'bobbin', name: "보빈", com: 'fish', age: 'elder', sex: 'm', traits: ["옛이야기를 좋아함"], look: { skin: 1, hair: 6, beard: 1, hat: 1 } },
    { id: 'piko', name: "피코", com: 'fish', age: 'child', sex: 'm', traits: ["호기심이 많음"], courage: 13, look: { skin: 0, hair: 3, hat: 1 } },
    { id: 'gram', name: "그램", com: 'fire', age: 'adult', sex: 'm', traits: ["고집이 셈"], look: { skin: 2, hair: 5, beard: 1 } },
    { id: 'ilsa', name: "일자", com: 'fire', age: 'adult', sex: 'f', traits: ["힘이 셈"], look: { skin: 1, hair: 5 } },
    { id: 'oben', name: "오벤", com: 'fire', age: 'elder', sex: 'm', traits: ["이야기꾼"], look: { skin: 2, hair: 6, beard: 1 } },
    { id: 'ru', name: "루", com: 'fire', age: 'child', sex: 'f', traits: ["꿈꾸기 좋아함"], courage: 15, look: { skin: 1, hair: 5 } },
    { id: 'silva', name: "실바", com: 'vine', age: 'adult', sex: 'f', traits: ["걱정이 많음"], look: { skin: 0, hair: 1 } },
    { id: 'jorun', name: "요른", com: 'vine', age: 'adult', sex: 'm', traits: ["높은 곳을 좋아함"], look: { skin: 1, hair: 3 } },
    { id: 'elda', name: "엘다", com: 'vine', age: 'elder', sex: 'f', traits: ["아는 게 많음"], look: { skin: 0, hair: 6 } },
    { id: 'finn', name: "핀", com: 'vine', age: 'child', sex: 'm', traits: ["장난꾸러기"], courage: 12, look: { skin: 0, hair: 1 } },
    { id: 'hanika', name: "하니카", com: 'bee', age: 'adult', sex: 'f', traits: ["느긋함"], look: { skin: 1, hair: 3 } },
    { id: 'bald', name: "발도", com: 'bee', age: 'elder', sex: 'm', traits: ["꽃을 좋아함"], look: { skin: 1, hair: 6, beard: 1 } },
    { id: 'pom', name: "폼", com: 'bee', age: 'child', sex: 'f', traits: ["붙임성이 좋음"], courage: 11, look: { skin: 0, hair: 2 } },
  ];

  const NAMES = {
    fish: { m: ["할로", "기디언", "콜름", "빌럼", "오스카", "로이드", "세브"], f: ["마리나", "테사", "브린", "로제", "에이다", "카리스"] },
    fire: { m: ["브란트", "돌간", "케른", "발크", "오즈리"], f: ["힐데", "솔베", "이그나", "블레어", "카를라"] },
    vine: { m: ["애시", "린든", "올린", "티모", "케일"], f: ["윌로", "아이비", "리라", "페르나", "미르테"] },
    bee: { m: ["재스퍼", "보리지", "너츠"], f: ["클로버", "미모사", "헤더"] },
  };
  const TRAITS = ["잘 돌봐 줌", "노래를 좋아함", "호기심이 많음", "느긋함", "걱정이 많음", "힘이 셈", "꿈꾸기 좋아함", "높은 곳을 좋아함", "단것을 좋아함", "밤을 새움", "일찍 일어남", "붙임성이 좋음"];

  // 地域名（カメラ中心の表示）
  const ZONES = [
    { name: "바다", x0: 0, x1: 14, y0: 0, y1: 120 },
    { name: "해변", x0: 14, x1: 55, y0: 80, y1: 120 },
    { name: "갱도", x0: 62, x1: 135, y0: 58, y1: 90, inside: 1 },
    { name: "절벽 중턱", x0: 50, x1: 78, y0: 40, y1: 98 },
    { name: "바람개비 광장", x0: 74, x1: 98, y0: 0, y1: 40 },
    { name: "절벽 위 풀밭", x0: 98, x1: 122, y0: 0, y1: 40 },
    { name: "덩굴 직조공의 숲", x0: 122, x1: 156, y0: 0, y1: 40 },
    { name: "갈라진 골짜기", x0: 155, x1: 173, y0: 24, y1: 82 },
    { name: "동쪽 들판", x0: 167, x1: 200, y0: 0, y1: 40 },
    { name: "하늘", x0: 0, x1: 200, y0: 0, y1: 26 },
    { name: "절벽 안쪽", x0: 0, x1: 200, y0: 0, y1: 120 },
  ];

  FM.D = { W, H, CS, T, COMS, MAIN_COMS, PLAZA, B, R, GOODS, UNLOCKS, ROSTER, NAMES, TRAITS, ZONES, SEA: 100 };
})(typeof window !== 'undefined' ? window : globalThis);
