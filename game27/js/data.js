// MAPPA MUNDI ／ ゲームの元データ（特産品・文化・兵種・施設・国・都市・人物）
(function (root) {
  'use strict';
  const MM = root.MM;
  const D = MM.DATA = {};

  // ---------- 特産品（lux＝ぜいたく品：民心と税を上げる／str＝戦略資源：兵種と施設に要る） ----------
  D.goods = [
    { id: 'silk', n: '비단', k: 'lux', c: '#e8d9b0', d: '화려한 직물. 시장과 공방을 키운다' },
    { id: 'porcelain', n: '자기', k: 'lux', c: '#cfe3ee', d: '청백의 도자기. 먼 나라일수록 비싸게 팔린다' },
    { id: 'tea', n: '차', k: 'lux', c: '#7fae5a', d: '선과 함께 퍼진 음료' },
    { id: 'spice', n: '향신료', k: 'lux', c: '#c0602a', d: '남쪽 바다에서 온 후추와 정향' },
    { id: 'incense', n: '향료', k: 'lux', c: '#d9c48c', d: '유향과 침향. 사원의 격을 높인다' },
    { id: 'cotton', n: '면포', k: 'lux', c: '#f2eee2', d: '인도와 이집트의 부드러운 천' },
    { id: 'fur', n: '모피', k: 'lux', c: '#8a6a48', d: '북쪽 숲의 검은담비와 여우' },
    { id: 'gold', n: '금', k: 'lux', c: '#f0c840', d: '금은 광산. 사원을 장식한다' },
    { id: 'wine', n: '포도주', k: 'lux', c: '#8a2a4a', d: '포도가 열리는 땅의 술' },
    { id: 'wool', n: '모직물', k: 'lux', c: '#c9b89a', d: '양모로 짠 두꺼운 천' },
    { id: 'paper', n: '종이', k: 'lux', c: '#f4efe0', d: '책을 만든다. 학문소를 키운다' },
    { id: 'glass', n: '유리', k: 'lux', c: '#7fd0d8', d: '투명한 그릇. 바다 도시의 비전' },
    { id: 'horse', n: '말', k: 'str', c: '#a0744a', d: '기병 모집에 필요. 초원 목장에서도 얻는다' },
    { id: 'iron', n: '철', k: 'str', c: '#7f8a96', d: '무거운 무구와 농기구. 많은 시설 승격에 필요' },
    { id: 'elephant', n: '코끼리', k: 'str', c: '#9a9a94', d: '전상 모집에 필요' }
  ];

  // ---------- 文化圏と「文化の恵み」（学ぶと順に開く） ----------
  D.TIERS = [30, 90, 200];   // 恵みが開く学問の累計
  D.spheres = [
    { id: 'steppe', n: '초원', c: '#c9a24a', d: '유목민의 지혜. 속도와 기사',
      boons: [
        { n: '유목의 지혜', d: '어떤 땅의 목장에서도 말을 얻고 목장의 병량이 1.5배. 기마병 유지비 −40%' },
        { n: '기마궁병', d: '병종 「기마궁병」을 모집할 수 있다(말 필요)', unit: 'horsearcher' },
        { n: '역전제', d: '군세 이동력+1, 교역 수입+20%' }
      ] },
    { id: 'han', n: '중화', c: '#c84a3a', d: '중화의 관료와 기술. 세금과 공성',
      boons: [
        { n: '과거와 관료', d: '모든 도시 세수+10%' },
        { n: '석궁병', d: '병종 「석궁병」을 모집할 수 있다(철 필요)', unit: 'crossbow' },
        { n: '화약', d: '공격할 때 적 성벽의 방어가 6할 약해진다' }
      ] },
    { id: 'wa', n: '일본', c: '#e0605a', d: '일본의 무가와 선. 무용과 민심',
      boons: [
        { n: '선과 다도', d: '사원의 민심 효과 1.5배, 학문+1' },
        { n: '무사', d: '병종 「무사」를 모집할 수 있다(철 필요)', unit: 'samurai' },
        { n: '다마하기네의 칼', d: '모든 병종의 공격+12%' }
      ] },
    { id: 'islam', n: '이슬람', c: '#3a9a7a', d: '학술과 상단의 세계. 학문과 교역',
      boons: [
        { n: '대수와 천문', d: '학문소의 학문이 1.3배' },
        { n: '맘루크', d: '병종 「맘루크」를 모집할 수 있다(말과 철 필요)', unit: 'mamluk' },
        { n: '상단 숙소', d: '교역 수입+40%, 시장 있는 도시의 교역로 한계+1' }
      ] },
    { id: 'india', n: '인도', c: '#d0802a', d: '수학과 사원의 나라들. 시장과 인구',
      boons: [
        { n: '제로의 산술', d: '시장에 의한 세금 증가가 1.5배' },
        { n: '전상', d: '병종 「전상」을 모집할 수 있다(코끼리 필요)', unit: 'elephant' },
        { n: '아유르베다', d: '인구 증가+40%, 모든 도시 민심+5' }
      ] },
    { id: 'nankai', n: '남해', c: '#3aa0c8', d: '계절풍 바다의 교역. 항구와 향신료',
      boons: [
        { n: '계절풍 항해', d: '항구 있는 도시의 교역로 한계+1, 해로 이동력+2' },
        { n: '해병', d: '병종 「해병」을 모집할 수 있다. 바다를 건너 공격해도 약해지지 않는다', unit: 'marine' },
        { n: '향신료의 길', d: '사치품 1종당 세금 증가가 2배, 교역 수입+20%' }
      ] },
    { id: 'europe', n: '유럽', c: '#6a7ad0', d: '수도원과 기사의 나라들. 농사와 문화',
      boons: [
        { n: '수도원', d: '농지 병량+30%, 학문+1' },
        { n: '기사', d: '병종 「기사」를 모집할 수 있다(말과 철 필요)', unit: 'knight' },
        { n: '대학', d: '학문+25%, 도시 문화 성장+50%' }
      ] }
  ];

  // ---------- 兵種（atk 攻め / def 守り / spd 移動力 / cost 千人あたりの금） ----------
  // terr：地形ごとの強さ（倍率）、vs：相手に多い兵種への強さ
  D.units = [
    { id: 'infantry', n: '보병', atk: 1.0, def: 1.1, spd: 2, cost: 6, req: [], terr: { forest: 1.1, mountain: 1.1, jungle: 1.1 }, look: 'foot', d: '어디서나 모집할 수 있는 창병' },
    { id: 'archer', n: '궁병', atk: 1.0, def: 1.3, spd: 2, cost: 7, req: [], terr: { forest: 1.15, mountain: 1.1 }, look: 'bow', d: '수비에 강하다. 숲과 산에서 힘을 낸다' },
    { id: 'cavalry', n: '기병', atk: 1.35, def: 0.95, spd: 3, cost: 10, req: ['horse'], terr: { plains: 1.2, steppe: 1.2, desert: 1.1, forest: 0.75, mountain: 0.75, jungle: 0.7 }, look: 'horse', d: '평지에서 강하고 발이 빠르다(말 필요)' },
    { id: 'horsearcher', n: '기마궁병', sp: 'steppe', atk: 1.55, def: 1.0, spd: 4, cost: 11, req: ['horse'], terr: { plains: 1.25, steppe: 1.3, desert: 1.2, forest: 0.8, mountain: 0.8, jungle: 0.7 }, look: 'hawk', d: '초원의 기마궁병. 가장 빠르고 트인 땅에서 무적의 강함' },
    { id: 'crossbow', n: '석궁병', sp: 'han', atk: 1.25, def: 1.55, spd: 2, cost: 10, req: ['iron'], terr: {}, vs: { cav: 1.25 }, look: 'xbow', d: '성과 기병에 강한 석궁병' },
    { id: 'samurai', n: '무사', sp: 'wa', atk: 1.8, def: 1.35, spd: 2, cost: 13, req: ['iron'], terr: { forest: 1.15, mountain: 1.15 }, look: 'sam', d: '칼과 활의 무사. 백병전에 강하다' },
    { id: 'mamluk', n: '맘루크', sp: 'islam', atk: 1.8, def: 1.4, spd: 3, cost: 14, req: ['horse', 'iron'], terr: { plains: 1.15, desert: 1.2, steppe: 1.1 }, look: 'mam', d: '단련된 중기병' },
    { id: 'elephant', n: '전상', sp: 'india', atk: 2.1, def: 1.6, spd: 2, cost: 16, req: ['elephant'], terr: { forest: 0.9, mountain: 0.8 }, vs: { cav: 1.3 }, siege: 0.35, look: 'ele', d: '말이 겁내는 거수. 성문도 부순다' },
    { id: 'marine', n: '해병', sp: 'nankai', atk: 1.35, def: 1.2, spd: 2, cost: 9, req: [], terr: { jungle: 1.15, coast: 1.2 }, sea: true, look: 'mar', d: '바다를 건너도 약해지지 않는다. 항구 도시 공격이 특기' },
    { id: 'knight', n: '기사', sp: 'europe', atk: 2.0, def: 1.45, spd: 3, cost: 15, req: ['horse', 'iron'], terr: { plains: 1.25, forest: 0.75, mountain: 0.75, jungle: 0.7 }, look: 'kni', d: '갑옷의 중기병. 평지 돌격은 으뜸' }
  ];
  D.CAV = { cavalry: 1, horsearcher: 1, mamluk: 1, knight: 1 };

  // ---------- 施設（都市のまわりの区画に建てる。lv は 1〜3） ----------
  // cost：各段の금、need：各段に要る品（配列の中のどれか1つでよいものは '|' でつなぐ）
  D.buildings = [
    { id: 'farm', n: '농지', cost: [30, 60, 100], need: [[], ['iron'], []], d: '병량과 인구 상한이 늘어난다',
      eff: ['병량+4·인구 상한+20%', '병량+8·인구 상한+40%', '병량+12·인구 상한+60%'] },
    { id: 'pasture', n: '목장', cost: [25, 50, 90], need: [[], [], ['iron']], d: '병량이 늘어난다. 초원과 초지에서는 말을 얻는다',
      eff: ['병량+3', '병량+5', '병량+8'] },
    { id: 'workshop', n: '공방', cost: [40, 80, 130], need: [[], ['iron'], ['silk|cotton|wool']], d: '금을 벌어들인다. Lv2부터 무거운 병종을 모집할 수 있다',
      eff: ['금+2', '금+4·무거운 병종', '금+6·무거운 병종'] },
    { id: 'market', n: '시장', cost: [40, 80, 130], need: [[], ['lux2'], ['lux4']], d: '세금이 늘고 교역로를 열 수 있다',
      eff: ['세금+12%·교역로 1개', '세금+24%·교역로 1개', '세금+36%·교역로 2개'] },
    { id: 'barracks', n: '병영', cost: [35, 70, 110], need: [[], ['iron'], ['horse']], d: '모병 수가 늘고 수비병이 강해진다',
      eff: ['모병+50%·수비병+3천', '모병+100%·수비병+6천', '모병+150%·수비병+9천'] },
    { id: 'academy', n: '학문소', cost: [50, 100, 160], need: [[], ['paper'], ['boons3']], d: '학문을 만들고 문화의 은혜를 배운다',
      eff: ['학문+2', '학문+4', '학문+7'] },
    { id: 'temple', n: '사원', cost: [40, 80, 130], need: [[], ['incense|gold'], ['gold']], d: '민심과 도시 문화가 오른다',
      eff: ['민심+8·문화 성장', '민심+14·문화 성장', '민심+20·문화 성장'] },
    { id: 'port', n: '항구', cost: [40, 80, 130], need: [[], ['iron'], []], d: '바닷가만. 금과 병량, 바다 교역로',
      eff: ['금+1·교역로 1개', '금+2·교역로 1개', '금+3·교역로 2개'] }
  ];
  // 大建築：国にひとつ、都に建てる記念碑。持つ国の全都市の民心が上がる（都市ごと奪える）
  D.MONUMENT = { cost: 300, turns: 4, needTitle: 1, loyal: 6, dcul: 1.5,
    names: { steppe: '대 오르도', han: '구중의 탑', wa: '대불전', islam: '대모스크', india: '대사원', nankai: '오탑의 사원', europe: '대성당' },
    d: '나라의 자랑. 모든 도시 민심+6, 도읍의 문화 성장+1.5. 「왕국」부터 도읍에 지을 수 있다' };
  D.WALL_COST = [50, 100, 160];
  D.WALL_NEED = [[], [], ['iron']];

  // ---------- 国（col は地図の色、sp は君主の文化圏、pers：aggr 好戦 / trade 商い） ----------
  D.factions = [
    { id: 'mongol', n: '몽골', full: '몽골 제국', col: '#3d6fd6', sp: 'steppe', cap: 'ordu', pers: { aggr: 0.95, trade: 0.3 }, horde: 1, play: 1, diff: 1,
      desc: '막 초원을 통솔한 유목 국가. 사람도 금도 적지만 기마궁병과 명장이 갖춰져 있다', aim: ['xixia', 'jin', 'qarakhitai', 'khwarazm'] },
    { id: 'kamakura', n: '가마쿠라 막부', full: '일본(가마쿠라 막부)', col: '#d9473f', sp: 'wa', cap: 'kamakura', pers: { aggr: 0.4, trade: 0.6 }, proud: 1, play: 1, diff: 3,
      desc: '무사의 정권이 태어난 지 십수 년. 바다 건너 송과 교역하며 무사와 함께 대륙으로', aim: ['goryeo'] },
    { id: 'goryeo', n: '고려', full: '고려', col: '#2fb0a0', sp: 'han', cap: 'kaegyong', pers: { aggr: 0.3, trade: 0.6 }, diff: 3,
      desc: '무신 최씨가 실권을 쥔 반도의 왕국. 청자와 종이의 나라' },
    { id: 'jin', n: '금', full: '금', col: '#e0b33a', sp: 'han', cap: 'zhongdu', pers: { aggr: 0.5, trade: 0.4 }, play: 1, diff: 2,
      desc: '여진의 제국. 화베이를 다스리는 대국이지만 북쪽 초원이 술렁이고 있다', aim: ['song'] },
    { id: 'song', n: '남송', full: '남송', col: '#4cae4f', sp: 'han', cap: 'linan', pers: { aggr: 0.3, trade: 0.9 }, play: 1, diff: 1,
      desc: '세계에서 가장 부유한 나라. 비단·자기·차를 실은 배가 바다로 나간다', aim: ['jin'] },
    { id: 'xixia', n: '서하', full: '서하', col: '#c38f5a', sp: 'han', cap: 'xingqing', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '하시 회랑을 거머쥔 탕구트의 왕국' },
    { id: 'uyghur', n: '천산 위구르', full: '천산 위구르 왕국', col: '#9d7fd6', sp: 'steppe', cap: 'beshbalik', pers: { aggr: 0.2, trade: 0.8 }, diff: 3,
      desc: '오아시스의 포도와 문자의 나라. 서요에 조공하고 있다' },
    { id: 'qarakhitai', n: '서요', full: '서요(카라 키타이)', col: '#8a6640', sp: 'steppe', cap: 'balasagun', pers: { aggr: 0.4, trade: 0.5 }, diff: 2,
      desc: '거란의 망명 왕조. 중앙아시아의 종주지만 힘은 쇠해 가고 있다', aim: ['khwarazm'] },
    { id: 'khwarazm', n: '호라즘', full: '호라즘 샤 조', col: '#e8762b', sp: 'islam', cap: 'gurganj', pers: { aggr: 0.8, trade: 0.6 }, play: 1, diff: 1,
      desc: '중앙아시아에서 이란까지 퍼지는 신흥 대국. 사마르칸트의 종이와 메르브의 말', aim: ['ghurid', 'qarakhitai', 'abbasid'] },
    { id: 'ghurid', n: '고르 조', full: '고르 조', col: '#9aa83a', sp: 'islam', cap: 'ghazni', pers: { aggr: 0.4, trade: 0.4 }, diff: 3,
      desc: '막 명주를 잃은 아프간의 왕조' },
    { id: 'delhi', n: '델리', full: '델리 술탄 조', col: '#1f8a5a', sp: 'islam', cap: 'delhi', pers: { aggr: 0.75, trade: 0.5 }, play: 1, diff: 1,
      desc: '노예 출신 장수 아이바크가 연 북인도의 새 왕조', aim: ['chaulukya', 'yadava', 'ghurid'] },
    { id: 'chaulukya', n: '차울루키야', full: '차울루키야 조', col: '#d68fb0', sp: 'india', cap: 'cambay', pers: { aggr: 0.2, trade: 0.8 }, diff: 3,
      desc: '구자라트의 항구 왕국' },
    { id: 'yadava', n: '야다바', full: '야다바 조', col: '#b86b2d', sp: 'india', cap: 'devagiri', pers: { aggr: 0.5, trade: 0.4 }, diff: 3,
      desc: '데칸 고원의 왕국' },
    { id: 'hoysala', n: '호이살라', full: '호이살라 조', col: '#c94f8f', sp: 'india', cap: 'dorasamudra', pers: { aggr: 0.4, trade: 0.5 }, diff: 3,
      desc: '돌 사원으로 이름 높은 남인도의 왕국' },
    { id: 'chola', n: '촐라', full: '촐라 조', col: '#8f3fb0', sp: 'india', cap: 'thanjavur', pers: { aggr: 0.4, trade: 0.7 }, play: 1, diff: 2,
      desc: '한때 바다 너머까지 원정한 남인도의 왕조', aim: ['hoysala'] },
    { id: 'khmer', n: '크메르', full: '크메르 왕조', col: '#d6a032', sp: 'nankai', cap: 'angkor', pers: { aggr: 0.5, trade: 0.5 }, play: 1, diff: 2,
      desc: '대왕 자야바르만 7세 아래 앙코르의 도읍이 가장 빛나는 시대', aim: ['daiviet', 'pagan'] },
    { id: 'pagan', n: '파간', full: '파간 조', col: '#a83a3a', sp: 'nankai', cap: 'pagan', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '불탑이 빽빽이 들어선 에야와디 강의 왕국' },
    { id: 'daiviet', n: '다이웨트', full: '다이웨트(리 조)', col: '#e0d050', sp: 'han', cap: 'thanglong', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '훙허의 왕국. 왕조의 힘은 약해지고 있다' },
    { id: 'srivijaya', n: '스리비자야', full: '스리비자야', col: '#3aa8d6', sp: 'nankai', cap: 'palembang', pers: { aggr: 0.2, trade: 0.95 }, diff: 3,
      desc: '말라카 해협을 거머쥔 바다의 왕국' },
    { id: 'abbasid', n: '압바스 조', full: '압바스 조', col: '#555555', sp: 'islam', cap: 'baghdad', pers: { aggr: 0.2, trade: 0.7 }, diff: 3,
      desc: '권위를 되찾아 가는 바그다드의 칼리프' },
    { id: 'ayyubid', n: '아이유브 조', full: '아이유브 조', col: '#d9c35a', sp: 'islam', cap: 'cairo', pers: { aggr: 0.5, trade: 0.8 }, play: 1, diff: 2,
      desc: '살라딘의 동생 아딜이 휘어잡는다. 향신료의 길 출구를 쥔다', aim: ['jerusalem'] },
    { id: 'jerusalem', n: '예루살렘 왕국', full: '예루살렘 왕국', col: '#e8e2d0', sp: 'europe', cap: 'acre', pers: { aggr: 0.3, trade: 0.7 }, diff: 3,
      desc: '십자군 국가의 자취. 아콘의 항구만 남았다' },
    { id: 'rum', n: '룸', full: '룸 셀주크 조', col: '#4f8fb0', sp: 'islam', cap: 'konya', pers: { aggr: 0.55, trade: 0.6 }, diff: 2,
      desc: '아나톨리아 고원에 선 튀르크인의 나라', aim: ['nicaea'] },
    { id: 'georgia', n: '조지아', full: '조지아 왕국', col: '#b03030', sp: 'europe', cap: 'tbilisi', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: '여왕 타마르 아래 황금기를 맞은 캅카스의 왕국' },
    { id: 'nicaea', n: '니케아', full: '니케아 제국', col: '#8a3fa0', sp: 'europe', cap: 'nicaea', pers: { aggr: 0.5, trade: 0.5 }, diff: 3,
      desc: '도읍을 빼앗긴 비잔티움의 망명 정권', aim: ['latin'] },
    { id: 'latin', n: '라틴 제국', full: '라틴 제국', col: '#b8b8d8', sp: 'europe', cap: 'constantinople', pers: { aggr: 0.5, trade: 0.6 }, diff: 2,
      desc: '십자군이 콘스탄티노폴리스를 빼앗아 세운 나라' },
    { id: 'bulgaria', n: '불가리아', full: '불가리아 제국', col: '#6a9a4a', sp: 'europe', cap: 'tarnovo', pers: { aggr: 0.7, trade: 0.3 }, diff: 3,
      desc: '라틴 황제를 꺾은 칼로얀의 나라', aim: ['latin'] },
    { id: 'kipchak', n: '킵차크', full: '킵차크(쿠만)', col: '#b0a46a', sp: 'steppe', cap: 'kotyan', pers: { aggr: 0.6, trade: 0.4 }, diff: 2,
      desc: '흑해 북쪽에 펼쳐진 초원의 유목민' },
    { id: 'rus', n: '루시', full: '루시 제후 공국(블라디미르 대공국)', col: '#5a7fc0', sp: 'europe', cap: 'vladimir', pers: { aggr: 0.4, trade: 0.6 }, diff: 2,
      desc: '숲의 나라들. 모피를 노브고로드에서 서쪽으로 보낸다' },
    { id: 'hungary', n: '헝가리', full: '헝가리 왕국', col: '#c05a3a', sp: 'europe', cap: 'esztergom', pers: { aggr: 0.5, trade: 0.4 }, diff: 3,
      desc: '다뉴브 평원의 왕국. 금 광산을 가진다' },
    { id: 'venice', n: '베네치아', full: '베네치아 공화국', col: '#b02a3a', sp: 'europe', cap: 'venice', pers: { aggr: 0.3, trade: 1.0 }, play: 1, diff: 3,
      desc: '석호 위의 상인 공화국. 지중해를 배로 잇고 부로 세계를 움직인다', aim: ['hungary'] },
    { id: 'hre', n: '신성 로마', full: '신성 로마 제국', col: '#e8c840', sp: 'europe', cap: 'cologne', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: '황제의 자리를 두고 갈라지는, 알프스 남북의 제국' },
    { id: 'france', n: '프랑스', full: '프랑스 왕국', col: '#3a5ac8', sp: 'europe', cap: 'paris', pers: { aggr: 0.6, trade: 0.5 }, play: 1, diff: 2,
      desc: '존엄왕 필리프 2세가 노르망디를 되찾았다. 다음은 잉글랜드와의 결판', aim: ['england'] },
    { id: 'england', n: '잉글랜드', full: '잉글랜드 왕국', col: '#c83a3a', sp: 'europe', cap: 'london', pers: { aggr: 0.5, trade: 0.6 }, diff: 2,
      desc: '대륙의 영지를 잃어 가는 존 왕의 나라', aim: ['france'] },
    { id: 'castile', n: '카스티야', full: '카스티야 왕국', col: '#8a4ac8', sp: 'europe', cap: 'toledo', pers: { aggr: 0.55, trade: 0.4 }, diff: 2,
      desc: '이베리아 남쪽으로 나아가려는 기독교 왕국', aim: ['almohad'] },
    { id: 'almohad', n: '무와히드 조', full: '무와히드 조', col: '#3a8a6a', sp: 'islam', cap: 'marrakesh', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: '마그레브와 안달루스에 걸친 대국. 사하라의 금을 쥔다', aim: ['castile'] },
    { id: 'sicily', n: '시칠리아', full: '시칠리아 왕국', col: '#d0802a', sp: 'europe', cap: 'palermo', pers: { aggr: 0.4, trade: 0.7 }, play: 1, diff: 3,
      desc: '12살의 왕 페데리코. 아랍과 라틴과 그리스 문화가 교차하는 섬' },
    { id: 'papal', n: '교황령', full: '교황령', col: '#f0dca0', sp: 'europe', cap: 'rome', pers: { aggr: 0.1, trade: 0.5 }, diff: 3,
      desc: '교황 인노첸티우스 3세. 검보다 말로 왕들을 움직인다' }
  ];
  D.FREE = { id: 'free', n: '독립 세력', full: '독립 세력', col: '#9a948a' };

  // ---------- 都市 ----------
  // sp 文化圏 / g 特産品 / port 항구町 / pop 人口（万） / cul 文化 / wall 城壁 / o 持ち主
  const C = (id, n, lon, lat, sp, g, port, pop, cul, wall, o, extra) => Object.assign({ id, n, lon, lat, sp, g, port: !!port, pop, cul, wall, o }, extra || {});
  D.cities = [
    // 日本
    C('kamakura', '가마쿠라', 139.55, 35.32, 'wa', 'horse', 1, 5, 40, 1, 'kamakura'),
    C('kyoto', '교토', 135.76, 35.01, 'wa', 'tea', 1, 12, 70, 0, 'kamakura'),
    C('hakata', '하카타', 130.40, 33.59, 'wa', 'iron', 1, 4, 35, 0, 'kamakura'),
    C('hiraizumi', '히라이즈미', 141.13, 38.99, 'wa', 'gold', 1, 3, 45, 0, 'kamakura'),
    C('ezo', '에조', 141.35, 43.06, 'wa', 'fur', 1, 1, 10, 0, 'free'),
    // 朝鮮半島
    C('kaegyong', '개경', 126.55, 37.97, 'han', 'porcelain', 1, 15, 60, 2, 'goryeo'),
    C('seogyeong', '서경', 125.75, 39.03, 'han', 'paper', 0, 5, 40, 1, 'goryeo'),
    C('gyeongju', '경주', 129.21, 35.85, 'han', 'iron', 1, 6, 55, 1, 'goryeo'),
    // 금
    C('zhongdu', '중도', 116.40, 39.90, 'han', 'silk', 0, 40, 65, 3, 'jin'),
    C('kaifeng', '개봉', 114.35, 34.79, 'han', 'porcelain', 0, 60, 80, 2, 'jin'),
    C('datong', '대동', 113.30, 40.08, 'han', 'iron', 0, 12, 45, 2, 'jin'),
    C('liaoyang', '요양', 123.17, 41.27, 'han', 'fur', 0, 10, 35, 1, 'jin'),
    C('huining', '회령', 126.97, 45.50, 'han', 'horse', 0, 5, 20, 1, 'jin'),
    C('taiyuan', '태원', 112.55, 37.87, 'han', 'paper', 0, 18, 50, 2, 'jin'),
    C('jingzhao', '경조', 108.94, 34.34, 'han', 'silk', 0, 25, 70, 2, 'jin'),
    // 남송
    C('linan', '임안', 120.15, 30.27, 'han', 'silk', 1, 120, 90, 2, 'song'),
    C('mingzhou', '명주', 121.55, 29.87, 'han', 'porcelain', 1, 20, 55, 1, 'song'),
    C('quanzhou', '천주', 118.59, 24.91, 'han', 'tea', 1, 40, 60, 1, 'song'),
    C('guangzhou', '광주', 113.26, 23.13, 'han', 'porcelain', 1, 30, 55, 1, 'song'),
    C('jiankang', '건강', 118.78, 32.06, 'han', 'silk', 0, 40, 70, 2, 'song'),
    C('xiangyang', '양양', 112.12, 32.01, 'han', 'iron', 0, 15, 45, 3, 'song'),
    C('chengdu', '성도', 104.07, 30.67, 'han', 'tea', 0, 50, 70, 2, 'song'),
    C('tanzhou', '담주', 112.94, 28.23, 'han', 'paper', 0, 25, 55, 1, 'song'),
    // 서하
    C('xingqing', '흥경', 106.23, 38.49, 'han', 'horse', 0, 12, 45, 2, 'xixia'),
    C('liangzhou', '량주', 102.64, 37.93, 'han', 'wine', 0, 6, 35, 1, 'xixia'),
    C('shazhou', '사주', 94.66, 40.14, 'han', 'paper', 0, 3, 55, 1, 'xixia'),
    // 몽골高原
    C('ordu', '대 오르도', 109.2, 47.6, 'steppe', 'horse', 0, 3, 15, 0, 'mongol'),
    C('karakorum', '카라코룸', 102.83, 47.20, 'steppe', 'fur', 0, 2, 20, 0, 'mongol'),
    C('altai', '알타이', 91.6, 48.0, 'steppe', 'iron', 0, 1.5, 15, 0, 'mongol'),
    C('selenge', '셀렝게', 106.6, 50.6, 'steppe', 'fur', 0, 1.5, 12, 0, 'mongol'),
    C('kyrgyz', '키르기스', 91.4, 53.7, 'steppe', 'fur', 0, 1.5, 10, 0, 'free'),
    C('ongud', '옹구트', 111.6, 41.3, 'steppe', 'horse', 0, 2, 25, 0, 'free'),
    C('lhasa', '라싸', 91.1, 29.65, 'india', 'gold', 0, 3, 50, 0, 'free'),
    // 西域・中央アジア
    C('beshbalik', '비슈발리크', 89.2, 44.1, 'steppe', 'horse', 0, 4, 40, 1, 'uyghur'),
    C('qocho', '고창', 89.53, 42.85, 'steppe', 'wine', 0, 5, 45, 1, 'uyghur'),
    C('balasagun', '벨라사군', 75.25, 42.75, 'steppe', 'horse', 0, 6, 35, 1, 'qarakhitai'),
    C('kashgar', '카슈가르', 75.99, 39.47, 'islam', 'cotton', 0, 8, 45, 1, 'qarakhitai'),
    C('khotan', '호탄', 79.92, 37.11, 'islam', 'gold', 0, 5, 40, 1, 'qarakhitai'),
    C('gurganj', '우르겐치', 59.4, 42.3, 'islam', 'fur', 0, 25, 55, 2, 'khwarazm'),
    C('bukhara', '부하라', 64.42, 39.77, 'islam', 'cotton', 0, 25, 75, 2, 'khwarazm'),
    C('samarkand', '사마르칸트', 66.96, 39.65, 'islam', 'paper', 0, 30, 75, 2, 'khwarazm'),
    C('merv', '메르브', 61.83, 37.66, 'islam', 'horse', 0, 20, 65, 2, 'khwarazm'),
    C('nishapur', '니샤푸르', 58.8, 36.2, 'islam', 'silk', 0, 15, 65, 1, 'khwarazm'),
    C('rayy', '레이', 51.43, 35.6, 'islam', 'porcelain', 0, 20, 60, 1, 'khwarazm'),
    C('isfahan', '이스파한', 51.67, 32.65, 'islam', 'cotton', 0, 18, 70, 1, 'khwarazm'),
    C('ghazni', '가즈나', 68.42, 33.55, 'islam', 'iron', 0, 10, 50, 2, 'ghurid'),
    C('herat', '헤라트', 62.2, 34.35, 'islam', 'wine', 0, 15, 60, 2, 'ghurid'),
    // 인도
    C('delhi', '델리', 77.21, 28.61, 'india', 'cotton', 0, 20, 45, 2, 'delhi'),
    C('lahore', '라호르', 74.35, 31.55, 'india', 'iron', 0, 15, 55, 2, 'delhi'),
    C('kannauj', '카나우지', 79.92, 27.05, 'india', 'elephant', 0, 12, 55, 1, 'delhi'),
    C('gaur', '락나우티', 88.13, 24.87, 'india', 'cotton', 1, 10, 40, 1, 'delhi'),
    C('cambay', '캄베이', 72.62, 22.3, 'india', 'cotton', 1, 10, 45, 1, 'chaulukya'),
    C('devagiri', '데바기리', 75.21, 19.94, 'india', 'cotton', 0, 8, 40, 2, 'yadava'),
    C('warangal', '와랑갈', 79.59, 17.97, 'india', 'iron', 0, 8, 45, 2, 'free'),
    C('dorasamudra', '도라사무드라', 75.99, 13.21, 'india', 'elephant', 0, 8, 60, 1, 'hoysala'),
    C('thanjavur', '탄자부르', 79.14, 10.79, 'india', 'spice', 1, 15, 70, 1, 'chola'),
    C('kanchi', '칸치', 79.7, 12.83, 'india', 'cotton', 1, 8, 65, 1, 'chola'),
    C('calicut', '칼리컷', 75.78, 11.25, 'india', 'spice', 1, 6, 35, 0, 'free'),
    C('ceylon', '폴론나루와', 80.8, 7.6, 'india', 'elephant', 1, 6, 55, 1, 'free'),
    // 東南アジア
    C('angkor', '앙코르', 103.87, 13.41, 'nankai', 'elephant', 0, 50, 85, 2, 'khmer'),
    C('vijaya', '비자야', 109.1, 13.9, 'nankai', 'incense', 1, 8, 50, 1, 'khmer'),
    C('lopburi', '롭부리', 100.65, 14.8, 'nankai', 'cotton', 0, 6, 40, 1, 'khmer'),
    C('pagan', '파간', 94.86, 21.17, 'nankai', 'gold', 0, 15, 70, 1, 'pagan'),
    C('pegu', '페구', 96.48, 17.33, 'nankai', 'elephant', 1, 5, 35, 0, 'pagan'),
    C('thanglong', '승룡', 105.85, 21.03, 'han', 'silk', 1, 15, 50, 1, 'daiviet'),
    C('palembang', '팔렘방', 104.75, -2.98, 'nankai', 'spice', 1, 10, 50, 1, 'srivijaya'),
    C('kedah', '쿠다', 100.4, 6.1, 'nankai', 'gold', 1, 4, 25, 0, 'srivijaya'),
    C('kediri', '크디리', 112.0, -7.8, 'nankai', 'spice', 1, 10, 45, 1, 'free'),
    // 中東
    C('baghdad', '바그다드', 44.36, 33.31, 'islam', 'paper', 0, 40, 85, 2, 'abbasid'),
    C('basra', '바스라', 47.78, 30.5, 'islam', 'spice', 1, 15, 50, 1, 'abbasid'),
    C('mosul', '모술', 43.13, 36.34, 'islam', 'cotton', 0, 12, 55, 2, 'free'),
    C('tabriz', '타브리즈', 46.29, 38.08, 'islam', 'silk', 0, 10, 50, 1, 'free'),
    C('aden', '아덴', 45.03, 12.79, 'islam', 'incense', 1, 5, 30, 1, 'free'),
    C('mecca', '메카', 39.83, 21.42, 'islam', 'horse', 1, 6, 70, 1, 'free'),
    C('cairo', '카이로', 31.24, 30.04, 'islam', 'cotton', 1, 30, 75, 3, 'ayyubid'),
    C('alexandria', '알렉산드리아', 29.92, 31.2, 'islam', 'spice', 1, 12, 60, 2, 'ayyubid'),
    C('damascus', '다마스쿠스', 36.29, 33.51, 'islam', 'iron', 0, 15, 70, 2, 'ayyubid'),
    C('jerusalem', '예루살렘', 35.23, 31.78, 'islam', null, 0, 3, 80, 2, 'ayyubid'),
    C('aleppo', '알레포', 37.16, 36.2, 'islam', 'silk', 0, 12, 60, 3, 'ayyubid'),
    C('acre', '아콘', 35.07, 32.93, 'europe', 'glass', 1, 4, 40, 2, 'jerusalem'),
    C('konya', '코니아', 32.48, 37.87, 'islam', 'horse', 0, 8, 50, 2, 'rum'),
    C('kayseri', '카이세리', 35.48, 38.73, 'islam', 'wool', 0, 5, 40, 1, 'rum'),
    C('tbilisi', '트빌리시', 44.79, 41.72, 'europe', 'wine', 0, 8, 60, 2, 'georgia'),
    C('ani', '아니', 43.57, 40.51, 'europe', 'iron', 0, 5, 50, 2, 'georgia'),
    C('trebizond', '트레비존드', 39.72, 41.0, 'europe', 'gold', 1, 4, 45, 2, 'free'),
    // 東欧・ビザンツ
    C('nicaea', '니케아', 29.72, 40.43, 'europe', 'silk', 1, 4, 55, 2, 'nicaea'),
    C('smyrna', '스미르나', 27.14, 38.42, 'europe', 'wine', 1, 3, 35, 1, 'nicaea'),
    C('constantinople', '콘스탄티노폴리스', 28.98, 41.01, 'europe', 'silk', 1, 15, 85, 3, 'latin'),
    C('thessalonica', '테살로니키', 22.94, 40.64, 'europe', 'wine', 1, 8, 55, 2, 'latin'),
    C('tarnovo', '터르노보', 25.63, 43.08, 'europe', 'horse', 0, 4, 40, 2, 'bulgaria'),
    C('sudak', '수닥', 34.97, 44.85, 'steppe', 'fur', 1, 2, 25, 1, 'kipchak'),
    C('kotyan', '돈 강변', 40.5, 48.5, 'steppe', 'horse', 0, 2, 15, 0, 'kipchak'),
    C('saqsin', '삭신', 47.9, 46.4, 'steppe', 'fur', 0, 2, 20, 0, 'kipchak'),
    C('bolghar', '불가르', 49.07, 54.98, 'islam', 'fur', 0, 5, 40, 1, 'free'),
    C('vladimir', '블라디미르', 40.4, 56.13, 'europe', 'fur', 0, 3, 45, 1, 'rus'),
    C('novgorod', '노브고로드', 31.27, 58.52, 'europe', 'fur', 0, 3, 40, 1, 'rus'),
    C('kyiv', '키예프', 30.52, 50.45, 'europe', null, 0, 5, 55, 1, 'rus'),
    C('esztergom', '에스테르곰', 18.74, 47.79, 'europe', 'gold', 0, 3, 40, 1, 'hungary'),
    // 西欧
    C('venice', '베네치아', 12.34, 45.44, 'europe', 'glass', 1, 8, 70, 1, 'venice'),
    C('zara', '자라', 15.23, 44.12, 'europe', null, 1, 1.5, 30, 1, 'venice'),
    C('candia', '칸디아', 25.13, 35.34, 'europe', 'wine', 1, 2, 35, 1, 'venice'),
    C('cologne', '쾰른', 6.96, 50.94, 'europe', 'wine', 0, 4, 55, 2, 'hre'),
    C('milan', '밀라노', 9.19, 45.46, 'europe', 'iron', 0, 6, 55, 2, 'hre'),
    C('prague', '프라하', 14.42, 50.08, 'europe', 'gold', 0, 2, 40, 1, 'hre'),
    C('vienna', '빈', 16.37, 48.21, 'europe', 'wool', 0, 2, 35, 1, 'hre'),
    C('lubeck', '뤼베크', 10.69, 53.87, 'europe', 'fur', 1, 1.5, 25, 1, 'hre'),
    C('paris', '파리', 2.35, 48.86, 'europe', 'wine', 0, 10, 70, 2, 'france'),
    C('rouen', '루앙', 1.1, 49.44, 'europe', 'wool', 1, 4, 45, 2, 'france'),
    C('bruges', '브뤼허', 3.22, 51.21, 'europe', 'wool', 1, 4, 45, 1, 'france'),
    C('toulouse', '툴루즈', 1.44, 43.6, 'europe', 'wine', 0, 3, 50, 1, 'free'),
    C('london', '런던', -0.13, 51.5, 'europe', 'wool', 1, 4, 50, 2, 'england'),
    C('york', '요크', -1.08, 53.96, 'europe', 'wool', 0, 1, 35, 1, 'england'),
    C('dublin', '더블린', -6.26, 53.35, 'europe', 'horse', 1, 1, 25, 1, 'england'),
    C('bordeaux', '보르도', -0.58, 44.84, 'europe', 'wine', 1, 2, 40, 1, 'england'),
    C('toledo', '톨레도', -4.03, 39.86, 'europe', 'iron', 0, 4, 60, 2, 'castile'),
    C('burgos', '부르고스', -3.7, 42.34, 'europe', 'wool', 0, 1.5, 40, 1, 'castile'),
    C('lisbon', '리스본', -9.14, 38.72, 'europe', null, 1, 2, 35, 1, 'free'),
    C('barcelona', '바르셀로나', 2.17, 41.39, 'europe', 'wool', 1, 3, 45, 1, 'free'),
    C('pisa', '피사', 10.4, 43.72, 'europe', 'iron', 1, 2, 45, 1, 'free'),
    C('rome', '로마', 12.5, 41.9, 'europe', null, 0, 3, 90, 1, 'papal'),
    C('naples', '나폴리', 14.27, 40.85, 'europe', 'wine', 1, 3, 50, 1, 'sicily'),
    C('palermo', '팔레르모', 13.36, 38.12, 'europe', 'silk', 1, 8, 70, 2, 'sicily'),
    // 北アフリカ・アンダルス
    C('seville', '세비야', -5.98, 37.39, 'islam', 'silk', 1, 8, 60, 2, 'almohad'),
    C('cordoba', '코르도바', -4.78, 37.89, 'islam', 'paper', 0, 8, 70, 2, 'almohad'),
    C('fez', '페스', -5.0, 34.03, 'islam', 'wool', 0, 12, 65, 2, 'almohad'),
    C('marrakesh', '마라케시', -7.99, 31.63, 'islam', 'gold', 0, 15, 60, 2, 'almohad'),
    C('tunis', '튀니스', 10.18, 36.8, 'islam', 'spice', 1, 8, 55, 2, 'almohad')
  ];

  // ---------- 人物（lead 統率 / pol 政治 / cha 魅力。f は仕える国、city は在野の居場所） ----------
  // trait：tax 税収 / trade 交易 / learn 学問 / faith 民心 / general 명장 / cavalry 기병 / siege 攻城 / diplo 외교 / art 文化 / sea 수군 / build 普請
  D.TRAITS = {
    tax: { n: '능리', d: '모든 도시 세수+10%' },
    trade: { n: '상재', d: '교역 수입+15%' },
    learn: { n: '학식', d: '학문+2(계절마다)' },
    faith: { n: '덕망', d: '모든 도시 민심+4' },
    general: { n: '명장', d: '이끄는 군세의 전력+10%' },
    cavalry: { n: '기병의 명수', d: '이끄는 기마병의 전력+15%' },
    siege: { n: '공성의 명수', d: '이끄는 군세는 적 성벽의 방어를 3할 약하게 한다' },
    diplo: { n: '외교', d: '선물의 효과+50%' },
    art: { n: '문아', d: '모든 도시 문화 성장+30%' },
    sea: { n: '수군', d: '해로 이동력+1. 이끄는 군세는 바다를 건너도 약해지지 않는다' },
    build: { n: '건설의 달인', d: '시설 비용 −15%' }
  };
  const P = (id, n, f, lead, pol, cha, born, die, trait, extra) => Object.assign({ id, n, f, lead, pol, cha, born, die, trait }, extra || {});
  D.people = [
    P('genghis', '칭기스 칸', 'mongol', 98, 80, 97, 1162, 1227, 'general', { heir: 'ogedei', ruler: 1 }),
    P('jebe', '제베', 'mongol', 94, 35, 60, 1180, 1223, 'cavalry'),
    P('subutai', '수부타이', 'mongol', 97, 50, 55, 1175, 1248, 'general'),
    P('muqali', '무칼리', 'mongol', 92, 72, 80, 1170, 1223, 'siege'),
    P('boorchu', '보오르추', 'mongol', 85, 62, 75, 1162, 1227, null),
    P('jochi', '주치', 'mongol', 80, 55, 62, 1182, 1225, null),
    P('ogedei', '오고타이', 'mongol', 72, 80, 90, 1186, 1241, 'diplo'),
    P('tolui', '톨루이', 'mongol', 88, 52, 70, 1192, 1232, 'cavalry'),

    P('yoshitoki', '호조 요시토키', 'kamakura', 82, 88, 70, 1163, 1224, 'tax', { heir: 'yasutoki', ruler: 1 }),
    P('sanetomo', '미나모토노 사네토모', 'kamakura', 25, 65, 88, 1192, 1219, 'art'),
    P('masako', '호조 마사코', 'kamakura', 40, 85, 92, 1157, 1225, 'faith'),
    P('wada', '와다 요시모리', 'kamakura', 86, 40, 65, 1147, 1213, 'general'),
    P('yasutoki', '호조 야스토키', 'kamakura', 80, 95, 88, 1183, 1242, 'tax'),
    P('miura', '미우라 요시무라', 'kamakura', 76, 70, 55, 1168, 1239, 'sea'),

    P('choe', '최충헌', 'goryeo', 80, 78, 55, 1149, 1219, 'tax', { heir: 'choeu', ruler: 1 }),
    P('choeu', '최우', 'goryeo', 70, 80, 60, 1166, 1249, null),
    P('kimchwi', '김취려', 'goryeo', 85, 60, 70, 1172, 1234, 'general'),

    P('zhangzong', '장종', 'jin', 50, 80, 72, 1168, 1208, null, { heir: 'weishao', ruler: 1 }),
    P('weishao', '위소왕', 'jin', 30, 40, 40, 1168, 1213, null, { heir: 'xuanzong' }),
    P('xuanzong', '선종', 'jin', 40, 55, 45, 1163, 1224, null),
    P('pusan', '복산규', 'jin', 86, 70, 60, 1151, 1207, 'general'),
    P('zhuhu', '출호고기', 'jin', 78, 40, 35, 1160, 1219, null),
    P('heshilie', '흘석렬 집중', 'jin', 74, 45, 30, 1160, 1213, null),

    P('ningzong', '영종', 'song', 30, 50, 55, 1168, 1224, null, { heir: 'lizong', ruler: 1 }),
    P('lizong', '이종', 'song', 30, 55, 50, 1205, 1264, null),
    P('hantuozhou', '한타주', 'song', 62, 70, 50, 1152, 1207, null),
    P('shimiyuan', '사미원', 'song', 40, 88, 60, 1164, 1233, 'tax'),
    P('bizaiyu', '필재우', 'song', 89, 50, 62, 1147, 1217, 'general'),
    P('xinqiji', '신기질', 'song', 86, 80, 82, 1140, 1207, 'art'),

    P('lianquan', '이안전', 'xixia', 50, 45, 40, 1170, 1211, null, { heir: 'zunxu', ruler: 1 }),
    P('zunxu', '이준옥', 'xixia', 45, 60, 45, 1163, 1226, null),
    P('weiming', '위명영공', 'xixia', 76, 45, 50, 1170, 1227, null),

    P('barchuq', '바르추크', 'uyghur', 62, 62, 72, 1180, 1230, 'trade', { ruler: 1 }),
    P('zhilugu', '야율직노고', 'qarakhitai', 50, 50, 40, 1160, 1213, null, { heir: 'kuchlug', ruler: 1 }),
    P('kuchlug', '쿠출루크', 'qarakhitai', 82, 40, 42, 1175, 1218, 'cavalry'),

    P('muhammad2', '무하마드 2세', 'khwarazm', 80, 62, 48, 1169, 1220, null, { heir: 'jalal', ruler: 1 }),
    P('jalal', '잘랄웃딘', 'khwarazm', 94, 60, 86, 1199, 1231, 'general'),
    P('timurmalik', '테무르 멜리크', 'khwarazm', 88, 50, 72, 1180, 1222, 'general'),
    P('inalchuq', '이날추크', 'khwarazm', 68, 40, 40, 1170, 1219, null),
    P('terken', '테르켄 하툰', 'khwarazm', 35, 78, 50, 1150, 1233, 'tax'),

    P('ghmahmud', '기야스웃딘', 'ghurid', 58, 50, 42, 1180, 1212, null, { heir: 'yildiz', ruler: 1 }),
    P('yildiz', '율두즈', 'ghurid', 76, 50, 40, 1165, 1216, null),

    P('aibak', '아이바크', 'delhi', 88, 75, 80, 1150, 1210, null, { heir: 'iltutmish', ruler: 1 }),
    P('iltutmish', '일투트미시', 'delhi', 90, 85, 80, 1180, 1236, 'tax'),
    P('qabacha', '쿠바차', 'delhi', 74, 55, 50, 1170, 1228, null),

    P('bhima', '비마 2세', 'chaulukya', 55, 50, 52, 1170, 1240, 'trade', { ruler: 1 }),
    P('jaitugi', '자이투기', 'yadava', 65, 55, 55, 1170, 1210, null, { heir: 'singhana', ruler: 1 }),
    P('singhana', '싱가나 2세', 'yadava', 82, 70, 60, 1186, 1246, 'general'),
    P('ballala', '발랄라 2세', 'hoysala', 82, 66, 62, 1160, 1220, null, { heir: 'narasimha', ruler: 1 }),
    P('narasimha', '나라심하 2세', 'hoysala', 70, 60, 55, 1185, 1235, null),
    P('kulothunga', '쿨로퉁가 3세', 'chola', 84, 72, 72, 1150, 1218, 'general', { heir: 'rajaraja', ruler: 1 }),
    P('rajaraja', '라자라자 3세', 'chola', 45, 45, 45, 1190, 1256, null),
    P('cholasea', '나라로카비라', 'chola', 72, 60, 55, 1170, 1230, 'sea'),

    P('jayavarman', '자야바르만 7세', 'khmer', 86, 93, 96, 1122, 1218, 'faith', { heir: 'indravarman', ruler: 1 }),
    P('indravarman', '인드라바르만 2세', 'khmer', 60, 60, 60, 1160, 1243, null),
    P('khmergen', '스리 인드라쿠마라', 'khmer', 78, 50, 60, 1170, 1230, 'general'),
    P('htilominlo', '틸로민로', 'pagan', 52, 72, 72, 1175, 1235, 'faith', { ruler: 1 }),
    P('lycaotong', '이고종', 'daiviet', 30, 30, 32, 1173, 1210, null, { heir: 'lyhuetong', ruler: 1 }),
    P('lyhuetong', '이혜종', 'daiviet', 35, 35, 40, 1194, 1226, null),
    P('srimaharaja', '스리 마하라자', 'srivijaya', 55, 60, 55, 1170, 1230, 'trade', { ruler: 1 }),

    P('nasir', '나시르', 'abbasid', 58, 86, 80, 1158, 1225, 'diplo', { heir: 'zahir', ruler: 1 }),
    P('zahir', '자히르', 'abbasid', 40, 60, 70, 1176, 1226, null),
    P('adil', '아딜', 'ayyubid', 86, 92, 80, 1145, 1218, 'tax', { heir: 'kamil', ruler: 1 }),
    P('kamil', '카밀', 'ayyubid', 82, 86, 78, 1177, 1238, 'trade'),
    P('muazzam', '무아잠', 'ayyubid', 84, 60, 60, 1176, 1227, 'general'),
    P('zahirghazi', '자히르 가지', 'ayyubid', 74, 70, 70, 1172, 1216, null),
    P('ibelin', '장 디블랭', 'jerusalem', 70, 76, 76, 1179, 1236, 'diplo', { ruler: 1 }),
    P('kaykhusraw', '카이코스로 1세', 'rum', 76, 60, 60, 1164, 1211, null, { heir: 'kaykaus', ruler: 1 }),
    P('kaykaus', '카이카우스 1세', 'rum', 70, 65, 60, 1185, 1220, null, { heir: 'kayqubad' }),
    P('kayqubad', '카이쿠바드 1세', 'rum', 90, 86, 82, 1190, 1237, 'build'),
    P('tamar', '타마르', 'georgia', 76, 90, 96, 1160, 1213, 'faith', { heir: 'giorgi4', ruler: 1 }),
    P('giorgi4', '기오르기 4세', 'georgia', 80, 50, 70, 1192, 1223, null),
    P('zakare', '자카리아', 'georgia', 88, 62, 60, 1160, 1212, 'general'),
    P('theodore', '테오도로스 1세', 'nicaea', 82, 76, 70, 1174, 1221, null, { heir: 'vatatzes', ruler: 1 }),
    P('vatatzes', '요하네스 바타체스', 'nicaea', 86, 92, 82, 1192, 1254, 'tax'),
    P('henryh', '앙리 드 에노', 'latin', 86, 76, 82, 1176, 1216, 'general', { heir: 'peterc', ruler: 1 }),
    P('peterc', '피에르 드 쿠르트네', 'latin', 60, 50, 50, 1155, 1219, null),
    P('boniface', '보니파치오', 'latin', 80, 60, 65, 1150, 1207, null),
    P('kaloyan', '칼로얀', 'bulgaria', 90, 60, 48, 1170, 1207, 'general', { heir: 'boril', ruler: 1 }),
    P('boril', '보릴', 'bulgaria', 60, 50, 40, 1175, 1218, null),
    P('koten', '코탄', 'kipchak', 75, 40, 62, 1170, 1241, 'cavalry', { ruler: 1 }),
    P('vsevolod', '프세볼로드 큰둥지공', 'rus', 70, 76, 70, 1154, 1212, null, { heir: 'yuri2', ruler: 1 }),
    P('yuri2', '유리 2세', 'rus', 60, 60, 55, 1188, 1238, null),
    P('mstislav', '므스티슬라프 용맹공', 'rus', 92, 40, 72, 1180, 1228, 'general'),
    P('andrew2', '언드라시 2세', 'hungary', 60, 40, 62, 1177, 1235, null, { heir: 'bela4', ruler: 1 }),
    P('bela4', '벨러 4세', 'hungary', 70, 75, 60, 1206, 1270, null),
    P('ziani', '피에트로 치아니', 'venice', 55, 90, 76, 1150, 1229, 'trade', { heir: 'tiepolo', ruler: 1 }),
    P('zeno', '마리노 제노', 'venice', 66, 70, 60, 1170, 1240, 'sea'),
    P('tiepolo', '야코포 티에폴로', 'venice', 70, 80, 70, 1170, 1249, null),
    P('philipsw', '필리프', 'hre', 76, 70, 70, 1177, 1208, null, { heir: 'otto4', ruler: 1 }),
    P('otto4', '오토 4세', 'hre', 80, 50, 55, 1175, 1218, null),
    P('hermann', '헤르만 폰 잘차', 'hre', 80, 78, 80, 1165, 1239, 'diplo'),
    P('philip2', '필리프 2세', 'france', 86, 95, 76, 1165, 1223, 'tax', { heir: 'louis8', ruler: 1 }),
    P('louis8', '루이 8세', 'france', 82, 70, 70, 1187, 1226, null),
    P('guerin', '게랭', 'france', 60, 86, 62, 1157, 1227, 'build'),
    P('barres', '기욤 데 바르', 'france', 88, 40, 65, 1160, 1234, 'cavalry'),
    P('john', '존', 'england', 55, 72, 30, 1166, 1216, null, { heir: 'henry3', ruler: 1 }),
    P('henry3', '헨리 3세', 'england', 40, 55, 55, 1207, 1272, null),
    P('marshal', '윌리엄 마셜', 'england', 93, 76, 86, 1146, 1219, 'general'),
    P('alfonso8', '알폰소 8세', 'castile', 83, 76, 76, 1155, 1214, 'general', { heir: 'fernando3', ruler: 1 }),
    P('fernando3', '페르난도 3세', 'castile', 90, 86, 86, 1199, 1252, null),
    P('rodrigo', '로드리고 히메네스', 'castile', 60, 86, 82, 1170, 1247, 'learn'),
    P('nasiralm', '무하마드 나시르', 'almohad', 70, 60, 50, 1182, 1213, null, { heir: 'yusuf2', ruler: 1 }),
    P('yusuf2', '유수프 2세', 'almohad', 40, 45, 40, 1197, 1224, null),
    P('almoGen', '아부 사이드', 'almohad', 72, 50, 50, 1170, 1230, null),
    P('frederick', '페데리코', 'sicily', 86, 96, 86, 1194, 1250, 'learn', { ruler: 1 }),
    P('innocent', '인노첸티우스 3세', 'papal', 40, 95, 95, 1160, 1216, 'diplo', { heir: 'honorius', ruler: 1 }),
    P('honorius', '호노리우스 3세', 'papal', 30, 80, 75, 1150, 1227, null),

    // 在野の人材（その都市を治めていると、학문소を建てるか、時がたつと仕官を願い出る）
    P('chucai', '야율초재', null, 45, 97, 85, 1190, 1244, 'tax', { city: 'zhongdu', from: 1210 }),
    P('qiuchuji', '구처기', null, 20, 70, 92, 1148, 1227, 'faith', { city: 'zhongdu', from: 1206 }),
    P('yuanhaowen', '원호문', null, 30, 78, 80, 1190, 1257, 'art', { city: 'taiyuan', from: 1212 }),
    P('chenheshang', '완안진화상', null, 92, 40, 70, 1192, 1232, 'cavalry', { city: 'kaifeng', from: 1214 }),
    P('zhaorugua', '조여괄', null, 35, 80, 65, 1170, 1231, 'trade', { city: 'quanzhou', from: 1206 }),
    P('luyou', '육유', null, 50, 75, 85, 1125, 1210, 'art', { city: 'linan', from: 1206 }),
    P('menggong', '맹공', null, 94, 70, 75, 1195, 1246, 'general', { city: 'xiangyang', from: 1215 }),
    P('eisai', '에이사이', null, 15, 70, 85, 1141, 1215, 'faith', { city: 'hakata', from: 1206 }),
    P('chomei', '가모노 초메이', null, 15, 60, 70, 1155, 1216, 'learn', { city: 'kyoto', from: 1206 }),
    P('teika', '후지와라노 테이카', null, 15, 72, 78, 1162, 1241, 'art', { city: 'kyoto', from: 1208 }),
    P('unkei', '운케이', null, 10, 55, 80, 1150, 1223, 'build', { city: 'kamakura', from: 1206 }),
    P('yigyubo', '이규보', null, 30, 82, 75, 1168, 1241, 'learn', { city: 'kaegyong', from: 1206 }),
    P('tatatonga', '타타 통가', null, 25, 80, 60, 1170, 1230, 'learn', { city: 'beshbalik', from: 1206 }),
    P('kubra', '나즈묻딘 쿠브라', null, 30, 60, 92, 1145, 1221, 'faith', { city: 'gurganj', from: 1206 }),
    P('attar', '앗타르', null, 15, 65, 88, 1145, 1221, 'art', { city: 'nishapur', from: 1206 }),
    P('tusi', '나시룻딘 투시', null, 20, 92, 70, 1201, 1274, 'learn', { city: 'nishapur', from: 1220 }),
    P('razi', '파흐룻딘 라지', null, 20, 80, 75, 1149, 1210, 'learn', { city: 'herat', from: 1206 }),
    P('minhaj', '민하지', null, 40, 78, 65, 1193, 1260, 'learn', { city: 'lahore', from: 1214 }),
    P('trandudo', '진수도', null, 75, 90, 60, 1194, 1264, 'tax', { city: 'thanglong', from: 1210 }),
    P('yaqut', '야쿠트', null, 25, 75, 70, 1179, 1229, 'trade', { city: 'baghdad', from: 1206 }),
    P('ibnathir', '이븐 아시르', null, 35, 80, 70, 1160, 1233, 'learn', { city: 'mosul', from: 1206 }),
    P('ibnarabi', '이븐 아라비', null, 10, 60, 95, 1165, 1240, 'faith', { city: 'mecca', from: 1206 }),
    P('abdullatif', '압둘라티프', null, 15, 78, 70, 1162, 1231, 'learn', { city: 'cairo', from: 1206 }),
    P('rustaveli', '루스타벨리', null, 30, 70, 88, 1165, 1220, 'art', { city: 'tbilisi', from: 1206 }),
    P('brienne', '장 드 브리엔', null, 82, 55, 70, 1170, 1237, 'general', { city: 'acre', from: 1210 }),
    P('asen2', '이반 아센 2세', null, 88, 85, 85, 1190, 1241, 'general', { city: 'kyiv', from: 1210 }),
    P('dominic', '도미니코', null, 10, 65, 90, 1170, 1221, 'faith', { city: 'toulouse', from: 1206 }),
    P('francis', '아시시의 프란체스코', null, 5, 55, 98, 1181, 1226, 'faith', { city: 'rome', from: 1209 }),
    P('fibonacci', '피보나치', null, 15, 85, 70, 1170, 1250, 'trade', { city: 'pisa', from: 1206 }),
    P('grosseteste', '그로스테스트', null, 15, 85, 70, 1175, 1253, 'learn', { city: 'london', from: 1206 }),
    P('mscot', '마이클 스콧', null, 10, 80, 60, 1175, 1232, 'learn', { city: 'toledo', from: 1212 }),
    P('albertus', '알베르투스 마그누스', null, 10, 88, 70, 1200, 1280, 'learn', { city: 'cologne', from: 1222 }),
    P('villard', '비야르 드 오누쿠르', null, 30, 75, 60, 1200, 1250, 'build', { city: 'paris', from: 1218 }),
    P('baitar', '이븐 알바이타르', null, 10, 75, 60, 1197, 1248, 'learn', { city: 'seville', from: 1216 }),
    P('pegugen', '나라파티', null, 70, 50, 50, 1180, 1240, 'general', { city: 'pagan', from: 1212 }),
    P('srivsea', '찬드라바누', null, 72, 60, 60, 1190, 1262, 'sea', { city: 'palembang', from: 1215 })
  ];

  // ---------- 海の道（항구町どうし） ----------
  D.seaLanes = [
    ['ezo', 'hiraizumi'], ['kamakura', 'kyoto'], ['kyoto', 'hakata'], ['hakata', 'gyeongju'], ['hakata', 'mingzhou'], ['hakata', 'kaegyong'],
    ['kaegyong', 'mingzhou'], ['mingzhou', 'quanzhou'], ['quanzhou', 'guangzhou'], ['guangzhou', 'thanglong'], ['guangzhou', 'vijaya'],
    ['quanzhou', 'vijaya'], ['vijaya', 'palembang'], ['palembang', 'kedah'], ['palembang', 'kediri'], ['kedah', 'pegu'], ['kedah', 'ceylon'],
    ['kedah', 'thanjavur'], ['pegu', 'gaur'], ['gaur', 'kanchi'], ['ceylon', 'thanjavur'], ['ceylon', 'calicut'], ['calicut', 'cambay'],
    ['calicut', 'aden'], ['cambay', 'basra'], ['aden', 'mecca'], ['basra', 'aden'],
    ['alexandria', 'acre'], ['alexandria', 'candia'], ['candia', 'constantinople'], ['candia', 'venice'], ['acre', 'candia'],
    ['constantinople', 'thessalonica'], ['constantinople', 'smyrna'], ['constantinople', 'sudak'], ['constantinople', 'trebizond'],
    ['sudak', 'trebizond'], ['venice', 'zara'], ['venice', 'constantinople'], ['venice', 'palermo'], ['palermo', 'tunis'],
    ['palermo', 'naples'], ['pisa', 'barcelona'], ['pisa', 'palermo'], ['barcelona', 'seville'], ['tunis', 'barcelona'],
    ['seville', 'lisbon'], ['lisbon', 'bordeaux'], ['bordeaux', 'london'], ['london', 'bruges'], ['rouen', 'london'],
    ['bruges', 'lubeck'], ['lubeck', 'novgorod'], ['dublin', 'london'], ['alexandria', 'tunis'], ['smyrna', 'candia']
  ];
  // 陸の道の手直し（自動でつないだものに足す・外す）
  D.landAdd = [['kamakura', 'hiraizumi'], ['kyoto', 'kamakura'], ['ordu', 'ongud'], ['xingqing', 'ordu'], ['shazhou', 'qocho'],
    ['khotan', 'kashgar'], ['kashgar', 'balasagun'], ['samarkand', 'kashgar'], ['lhasa', 'chengdu'], ['herat', 'merv'], ['gurganj', 'saqsin'],
    ['bolghar', 'vladimir'], ['kotyan', 'saqsin'], ['tabriz', 'tbilisi'], ['zhongdu', 'liaoyang'], ['zhongdu', 'kaifeng'], ['delhi', 'lahore'], ['cairo', 'jerusalem'], ['mecca', 'damascus'], ['mecca', 'cairo']];
  D.landDel = [['lhasa', 'delhi'], ['lhasa', 'kannauj'], ['lhasa', 'gaur'], ['lhasa', 'khotan'], ['lhasa', 'pagan'], ['lhasa', 'shazhou']];

  // ---------- はじまりの国どうしの間柄 ----------
  D.startWars = [['song', 'jin'], ['france', 'england'], ['latin', 'bulgaria'], ['latin', 'nicaea'], ['khwarazm', 'ghurid'], ['delhi', 'ghurid']];
  D.startAllies = [['latin', 'venice'], ['france', 'hre'], ['papal', 'sicily']];
  D.startTribute = [['uyghur', 'qarakhitai']];    // [臣下, 宗主]
  D.startRel = [['georgia', 'rum', -40], ['kipchak', 'rus', -30], ['hungary', 'venice', -30], ['ayyubid', 'jerusalem', -30], ['castile', 'almohad', -40],
    ['mongol', 'jin', -30], ['mongol', 'xixia', -10], ['kamakura', 'song', 20], ['khmer', 'daiviet', -30], ['khmer', 'pagan', -10], ['nicaea', 'rum', -30]];

  // ---------- 称号 ----------
  D.titles = [
    { n: '소국', need: null },
    { n: '왕국', need: { cities: 6 } },
    { n: '대국', need: { cities: 10, goods: 6, boons: 3 } },
    { n: '제국', need: { cities: 16, goods: 9, boons: 5 } },
    { n: '세계 제국', need: { cities: 45, goods: 13, boons: 9 } }
  ];
  D.END_TURN = 80;    // 1225年冬で一区切り
})(typeof window !== 'undefined' ? window : globalThis);
