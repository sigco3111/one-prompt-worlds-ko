// 天下大洋 1565 ― ルールの定義（文化圏・特産品・施設・兵種・船・文物・特技）
(function (G) {
  const TT = G.TT || (G.TT = {});

  // 文化圏（文物の系統）
  TT.SPHERES = {
    wa: { n: '和', full: '和(일본)', color: '#c8412f' },
    ka: { n: '華', full: '華(중화)', color: '#d4a017' },
    so: { n: '초원', full: '초원(유목)', color: '#8fae4a' },
    is: { n: '이슬람', full: '이슬람', color: '#2e8b57' },
    te: { n: '천축', full: '천축(인도)', color: '#e67e22' },
    na: { n: '남해', full: '남해(동남아시아)', color: '#16a085' },
    eu: { n: '유럽', full: '유럽(欧羅巴)', color: '#3a64b0' },
  };
  TT.SPHERE_ORDER = ['wa', 'ka', 'so', 'is', 'te', 'na', 'eu'];

  // 特産品。v=交易価値（交易路1本あたりの上乗せ）。fx=持っているあいだの効果
  TT.GOODS = {
    rice: { n: '쌀', v: 2, fx: { food: 0.15 }, d: '병량 수확 +15%' },
    wheat: { n: '보리', v: 2, fx: { food: 0.15 }, d: '병량 수확 +15%' },
    horse: { n: '말', v: 3, fx: { horse: 1.0, cavCost: 0.2 }, d: '목장의 말이 2배. 기병 편성비 -20%' },
    iron: { n: '철', v: 3, fx: { gunMul: 0.25, infQ: 5 }, d: '철포 생산 +25%. 보병 연마도 +5' },
    saltpeter: { n: '초석', v: 4, fx: { gunMul: 0.4, canMul: 0.3 }, d: '철포 생산 +40%, 대포 +30%' },
    sulfur: { n: '유황', v: 3, fx: { gunMul: 0.25 }, d: '철포 생산 +25%' },
    silver: { n: '은', v: 5, fx: { gold: 0.08 }, d: '금 수입 +8%' },
    gold: { n: '금', v: 5, fx: { gold: 0.06 }, d: '금 수입 +6%' },
    silk: { n: '비단', v: 6, fx: { trade: 0.1 }, d: '교역로 수입 +10%' },
    tea: { n: '차', v: 4, fx: { loyal: 6 }, d: '모든 도시 민심 +6' },
    porcelain: { n: '도자기', v: 6, fx: { work: 0.25 }, d: '공방 수입 +25%' },
    pepper: { n: '후추', v: 7, fx: { trade: 0.08 }, d: '교역 가치가 높다. 교역로 수입 +8%' },
    spice: { n: '향료', v: 9, fx: { trade: 0.1 }, d: '정향·육두구. 교역 가치가 가장 높다. 교역로 수입 +10%' },
    cotton: { n: '면포', v: 3, fx: { popCap: 0.05 }, d: '인구 상한 +5%' },
    wool: { n: '모직물', v: 4, fx: { work: 0.2 }, d: '공방 수입 +20%' },
    fur: { n: '모피', v: 5, fx: { trade: 0.05 }, d: '교역로 수입 +5%' },
    timber: { n: '목재', v: 2, fx: { shipCost: 0.25 }, d: '배 건조비 -25%' },
    elephant: { n: '코끼리', v: 4, fx: { ele: 1 }, d: '상사에서 전상을 기를 수 있다' },
    gems: { n: '보석', v: 7, fx: { gold: 0.05 }, d: '금 수입 +5%' },
    sugar: { n: '설탕', v: 4, fx: { growth: 0.25 }, d: '인구 증가 +25%' },
    wine: { n: '포도주', v: 4, fx: { loyal: 4 }, d: '모든 도시 민심 +4' },
    coffee: { n: '커피', v: 5, fx: { learn: 0.25 }, d: '학문소 교류 +25%' },
    carpet: { n: '양탄자', v: 5, fx: { loyal: 2, trade: 0.05 }, d: '민심 +2, 교역로 수입 +5%' },
    sword: { n: '도검', v: 4, fx: { eliteQ: 10 }, d: '정예 연마도 +10' },
    ivory: { n: '상아', v: 5, fx: { trade: 0.05 }, d: '교역로 수입 +5%' },
  };
  TT.GOOD_ORDER = ['rice', 'wheat', 'horse', 'iron', 'saltpeter', 'sulfur', 'silver', 'gold', 'silk', 'tea', 'porcelain', 'pepper', 'spice', 'cotton', 'wool', 'fur', 'timber', 'elephant', 'gems', 'sugar', 'wine', 'coffee', 'carpet', 'sword', 'ivory'];

  // 施設。cost=金。coast=沿岸の区画のみ。max=1都市あたりの上限。req=必要な文物/特産品
  TT.BUILDINGS = {
    farm: { n: '논밭', cost: 50, max: 3, d: '병량 +10, 인구 상한 +1.5', names: { jp: '수전', mn: '방목지', se: '수전' } },
    pasture: { n: '목장', cost: 50, d: '말 +150, 병량 +3' },
    market: { n: '시장', cost: 70, d: '금 +10. 교역로 한도가 늘어난다(시장과 항구 수의 제곱근)', names: { jp: '낙시(樂市)', is: '바자르', in: '바자르' } },
    workshop: { n: '공방', cost: 80, d: '금 +6, 특산품 1개당 금 +5. 인구 상한 +0.5', names: { jp: '장인 마을', eu: '길드 공방' } },
    smithy: { n: '대장간', cost: 90, d: '철포 +120(철포 기술 필요)', names: { jp: '철포 대장간' } },
    foundry: { n: '주포소', cost: 150, d: '대포 +4', req: { tech: 'cannon' } },
    barracks: { n: '병영', cost: 70, d: '동원 +1000, 신병 연마도 +10', names: { jp: '무가 저택', eu: '병영' } },
    castle: { n: '성곽', cost: 100, max: 2, d: '성방어 +60, 수비병 상한 +1500', names: { jp: '성', cn: '성벽', kr: '성벽', is: '성새', in: '성새', eu: '성벽', ru: '성새', mn: '보루', se: '성채' } },
    port: { n: '항구', cost: 90, coast: true, max: 1, d: '금 +8. 배 건조·해로 교역. 교역로 한도가 늘어난다' },
    shipyard: { n: '조선소', cost: 120, coast: true, max: 1, d: '대형선을 만들 수 있다. 배 건조비 -25%', req: { b: 'port' } },
    academy: { n: '학문소', cost: 100, d: '교류 +3(문물 습득이 빨라진다)', names: { cn: '서원', kr: '서원', is: '마드라사', in: '학당', se: '승원', eu: '대학', ru: '수도원' } },
    temple: { n: '사원', cost: 60, d: '민심 +12, 인구 상한 +0.5', names: { jp: '사사(寺社)', cn: '묘(廟)', kr: '서원·사당', is: '모스크', in: '사원', se: '불탑', eu: '교회', ru: '정교회', mn: '사원', af: '모스크' } },
    stable_e: { n: '상사(象舎)', cost: 90, d: '전상 +8', req: { tech: 'elephants', good: 'elephant' } },
    town: { n: '마을', cost: 60, max: 2, d: '금 +4, 인구 상한 +2', names: { jp: '마치야', cn: '방(坊)', kr: '방(坊)', is: '시가지', in: '시가지', eu: '시가지', ru: '시가지', mn: '취락', se: '마을', af: '시가지' } },
    citadel: { n: '대성곽', cost: 260, max: 1, d: '성방어 +150, 금 +8, 민심 +10', req: { tech: 'citadel' }, names: { jp: '천수각', eu: '성형 요새', is: '대성새', cn: '대성곽' } },
  };
  TT.BUILD_ORDER = ['farm', 'town', 'market', 'workshop', 'pasture', 'smithy', 'barracks', 'castle', 'temple', 'academy', 'port', 'shipyard', 'foundry', 'stable_e', 'citadel'];

  // 兵種（1000人あたり。大砲は1門、象は1頭あたり）
  // shot=射撃 shock=突撃 melee=白兵 def=守り siege=攻城 spd=速さ
  TT.UNITS = {
    inf: { n: '보병', shot: 0, shock: 0, melee: 10, def: 10, siege: 1, spd: 1, cost: 25, up: 3, per: 1000 },
    gun: { n: '철포병', shot: 16, shock: 0, melee: 5, def: 6, siege: 2, spd: 1, cost: 35, up: 4, per: 1000, need: { guns: 1000 } },
    cav: { n: '기병', shot: 0, shock: 18, melee: 11, def: 8, siege: 0, spd: 1.35, cost: 45, up: 5, per: 1000, need: { horses: 1000 } },
    elite: { n: '정예', shot: 0, shock: 0, melee: 0, def: 0, siege: 2, spd: 1, cost: 55, up: 6, per: 1000 },
    art: { n: '대포', shot: 0.9, shock: 0, melee: 0, def: 0.2, siege: 1.6, spd: 0.8, cost: 6, up: 0.25, per: 1, need: { cannons: 1 } },
    ele: { n: '전상', shot: 0, shock: 0.32, melee: 0.15, def: 0.2, siege: 0.25, spd: 0.9, cost: 4, up: 0.3, per: 1, need: { elephants: 1 } },
  };
  TT.UNIT_ORDER = ['inf', 'gun', 'cav', 'elite', 'art', 'ele'];
  // 文化ごとの兵種名
  TT.UNIT_NAMES = {
    jp: { inf: '아시가루', gun: '철포 아시가루', cav: '기마 무사', art: '오즈츠', ele: '전상' },
    cn: { inf: '보병', gun: '조총병', cav: '기병', art: '불랑기포', ele: '전상' },
    kr: { inf: '보병', gun: '조총병', cav: '기병', art: '화포', ele: '전상' },
    mn: { inf: '도보병', gun: '화기병', cav: '기마병', art: '대포', ele: '전상' },
    is: { inf: '아잡 보병', gun: '화승총병', cav: '시파히 기병', art: '대포', ele: '전상' },
    in: { inf: '보병', gun: '화기병', cav: '기병', art: '대포', ele: '전상' },
    se: { inf: '보병', gun: '철포병', cav: '기병', art: '대포', ele: '전상' },
    eu: { inf: '장창병', gun: '화승총병', cav: '기병', art: '대포', ele: '전상' },
    ru: { inf: '보병', gun: '화승총병', cav: '귀족 기병', art: '대포', ele: '전상' },
    af: { inf: '보병', gun: '화기병', cav: '기병', art: '대포', ele: '전상' },
  };
  // 精鋭（勢力ごと）。need=編成に必要な軍需
  TT.ELITES = {
    samurai: { n: '무사', shot: 2, shock: 8, melee: 20, def: 15, siege: 2 },
    janissary: { n: '예니체리', shot: 15, shock: 0, melee: 14, def: 12, siege: 3, need: { guns: 1000 } },
    qizilbash: { n: '크즐바시', shot: 0, shock: 20, melee: 14, def: 10, siege: 0, spd: 1.3, need: { horses: 1000 } },
    tercio: { n: '테르시오', shot: 9, shock: 0, melee: 14, def: 18, siege: 2, need: { guns: 500 } },
    landsknecht: { n: '란츠크네히트', shot: 4, shock: 4, melee: 17, def: 15, siege: 2 },
    streltsy: { n: '스트렐치', shot: 15, shock: 0, melee: 8, def: 12, siege: 2, need: { guns: 1000 } },
    hussar: { n: '유익 기병', shot: 0, shock: 24, melee: 12, def: 9, siege: 0, spd: 1.35, need: { horses: 1000 } },
    horsearcher: { n: '기사병', shot: 10, shock: 14, melee: 9, def: 8, siege: 0, spd: 1.45, need: { horses: 1000 } },
    rajput: { n: '라지푸트 기병', shot: 0, shock: 17, melee: 18, def: 12, siege: 0, spd: 1.3, need: { horses: 1000 } },
    qijia: { n: '척가군', shot: 8, shock: 0, melee: 15, def: 17, siege: 2, need: { guns: 300 } },
    guard: { n: '근위병', shot: 4, shock: 2, melee: 15, def: 14, siege: 2 },
    gendarme: { n: '중장 기병', shot: 0, shock: 22, melee: 14, def: 12, siege: 0, spd: 1.25, need: { horses: 1000 } },
    knight: { n: '기사단', shot: 4, shock: 10, melee: 19, def: 17, siege: 2 },
    andalusi: { n: '안달루스 총병', shot: 14, shock: 0, melee: 12, def: 11, siege: 2, need: { guns: 1000 } },
  };

  // 船。cap=積める兵（人）、atk=戦闘力、hp=耐久、req=必要条件
  TT.SHIPS = {
    light: { n: '소형선', cap: 300, atk: 3, hp: 12, cost: 18, up: 1, spd: 15 },
    heavy: { n: '대형선', cap: 600, atk: 8, hp: 30, cost: 45, up: 2, spd: 13, req: { b: 'shipyard' } },
    galleon: { n: '갤리온', cap: 700, atk: 16, hp: 45, cost: 80, up: 3, spd: 16, ocean: true, req: { b: 'shipyard', tech: 'galleon' } },
  };
  TT.SHIP_NAMES = {
    wa: { light: '세키부네', heavy: '아타케부네', galleon: '남만선' },
    ka: { light: '사선', heavy: '복선', galleon: '갤리온' },
    kr: { light: '협선', heavy: '판옥선', galleon: '갤리온' },
    eu: { light: '캐러벨', heavy: '캐럭', galleon: '갤리온' },
    med: { light: '갤리', heavy: '갤리아스', galleon: '갤리온' },
    is: { light: '다우', heavy: '간자', galleon: '갤리온' },
    na: { light: '프라우', heavy: '정크선', galleon: '갤리온' },
  };
  // 大型船が外洋へ出られる造船文化
  TT.OCEAN_HEAVY = { eu: true, ka: true, na: true };

  // 文物（文化圏ごとに4段階）。pts=必要な交流度
  TT.TECH_PTS = [20, 50, 100, 170];
  TT.TECHS = {
    teppo: { s: 'wa', t: 1, n: '철포 단조', d: '철포를 만들 수 있다. 대장간의 철포 +50%', fx: { guns: 1, gunMul: 0.5 } },
    jokamachi: { s: 'wa', t: 2, n: '성하 마을', d: '성곽이 있는 도시에서 금 +5, 인구 상한 +1', fx: { jokamachi: 1 } },
    suigun: { s: 'wa', t: 3, n: '수군', d: '해전 +30%. 아타케부네 등 대형선 적재 +100명', fx: { navy: 0.3, capPlus: 100 } },
    tenshu: { s: 'wa', t: 4, n: '천수각', d: '대성곽(천수각)을 세울 수 있다', fx: { citadel: 1 } },
    huoqi: { s: 'ka', t: 1, n: '화기', d: '철포와 대포(불랑기포)를 만들 수 있다', fx: { guns: 1, cannon: 1 } },
    kanryo: { s: 'ka', t: 2, n: '관료제', d: '모든 도시 금 +8%', fx: { gold: 0.08 } },
    jiki: { s: 'ka', t: 3, n: '도자기 가마', d: '공방 수입 +40%', fx: { work: 0.4 } },
    honzo: { s: 'ka', t: 4, n: '본초와 역법', d: '인구 증가 +30%', fx: { growth: 0.3 } },
    kisha: { s: 'so', t: 1, n: '기사(騎射)', d: '기병에 사격 +6이 붙는다', fx: { cavShot: 6 } },
    yuboku: { s: 'so', t: 2, n: '유목의 부', d: '목장의 말이 2배, 목장 병량 +3', fx: { horse: 1.0, pastureFood: 3 } },
    ekiden: { s: 'so', t: 3, n: '역참', d: '육상 이동 +25%', fx: { landSpd: 0.25 } },
    khan: { s: 'so', t: 4, n: '대칸의 위광', d: '신속국의 공납 +50%, 병합 비용 -50%', fx: { tribute: 0.5, annex: 0.5 } },
    kapikulu: { s: 'is', t: 1, n: '상비군', d: '신병 연마도 +15, 정예 유지비 -25%', fx: { recruitQ: 15, eliteUp: 0.25 } },
    tenmon: { s: 'is', t: 2, n: '천문학', d: '학문소 교류 +50%', fx: { learn: 0.5 } },
    caravan: { s: 'is', t: 3, n: '대상 숙소', d: '육로 교역로 수입 +50%', fx: { landTrade: 0.5 } },
    sinan: { s: 'is', t: 4, n: '장려한 건축', d: '대성곽(대성새)을 세울 수 있다. 사원 민심 +5', fx: { citadel: 1, templePlus: 5 } },
    elephants: { s: 'te', t: 1, n: '상병(象兵)', d: '상사를 세울 수 있다(특산품 「코끼리」 필요)', fx: { elephants: 1 } },
    menpu: { s: 'te', t: 2, n: '면직물', d: '인구 상한 +8%, 공방 수입 +15%', fx: { popCap: 0.08, work: 0.15 } },
    sanjutsu: { s: 'te', t: 3, n: '산술', d: '금 수입 +5%, 학문소 교류 +25%', fx: { gold: 0.05, learn: 0.25 } },
    kanyo: { s: 'te', t: 4, n: '관용의 치세', d: '다른 문화권 도시의 민심 +15', fx: { tolerance: 15 } },
    koshi: { s: 'na', t: 1, n: '항구 도시국가', d: '항구 금 +50%, 교역로 한도 +1', fx: { portGold: 0.5, routes: 1 } },
    noen: { s: 'na', t: 2, n: '향신료 농원', d: '후추·향료의 교역 가치 +50%', fx: { spiceVal: 0.5 } },
    monsoon: { s: 'na', t: 3, n: '계절풍 항법', d: '해상 이동 +30%, 인도양의 외양을 건널 수 있다', fx: { seaSpd: 0.3, ocean: 1 } },
    butto: { s: 'na', t: 4, n: '불탑의 가호', d: '사원 민심 +8, 학문소 교류 +25%', fx: { templePlus: 8, learn: 0.25 } },
    cannon: { s: 'eu', t: 1, n: '대포 주조', d: '주포소에서 대포를 만들 수 있다', fx: { cannon: 1, guns: 1 } },
    oceanic: { s: 'eu', t: 2, n: '외양 항해술', d: '대형선으로 외양을 건널 수 있다. 해상 이동 +15%', fx: { ocean: 1, seaSpd: 0.15 } },
    galleon: { s: 'eu', t: 3, n: '갤리온선', d: '갤리온선을 만들 수 있다', fx: { galleon: 1 } },
    starfort: { s: 'eu', t: 4, n: '성형 요새', d: '대성곽(성형 요새)을 세울 수 있다. 성방어 +25%', fx: { citadel: 1, wallMul: 0.25 } },
  };

  // 特技
  TT.TRAITS = {
    gun: { n: '철포', d: '이끄는 철포병의 사격 +30%' },
    cav: { n: '기마', d: '이끄는 기병의 돌격 +30%' },
    brave: { n: '맹장', d: '이끄는 군세의 백병전 +20%' },
    navy: { n: '수군', d: '이끄는 선단의 해전 +40%' },
    sail: { n: '항해', d: '해상 이동 +40%. 이 장수의 선단은 외양을 건널 수 있다' },
    siege: { n: '공성', d: '이끄는 군세의 공성 +60%' },
    fort: { n: '축성', d: '성주일 때 성방어 상한 +40%, 수성전 +15%' },
    trade: { n: '상재', d: '성주일 때 금 +15%. 당주라면 교역로 +1' },
    admin: { n: '내정', d: '성주일 때 시설 비용 -20%, 인구 증가 +20%' },
    dipl: { n: '외교', d: '당주·실권자일 때 외교 성공 +15%' },
    supply: { n: '병참', d: '이끄는 군세의 이동 +25%, 유지비 -20%' },
    cannon: { n: '포술', d: '이끄는 대포 +40%, 공성 +20%' },
    ele: { n: '상병', d: '이끄는 전상 +30%' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
