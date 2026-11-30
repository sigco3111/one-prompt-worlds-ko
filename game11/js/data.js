/*
 * ひゅるり、凧びより ― データ（もの・凧・おたから・ことば）
 * 大きさの単位はすべて cm。
 *   s     … 大きさ（つむじの大きさが これ以上なら まきこめる）
 *   flat  … 地面に ねている形（上から見た絵。向きが ばらばら）
 *   w     … おもさの係数（まきこんだときの 育ちかた。ふつう 1）
 *   z     … まきこみ帳の ページ（1〜5）
 *   k     … 'item' ふつうのもの / 'break' ドンで こわせる入れもの / 'tre' おたから
 */
(function (root) {
  'use strict';
  const TJ = root.TJ = root.TJ || {};

  const T = {
    // ── その一　えんがわの にわ ───────────────────────
    kareha: { name: '마른잎', s: 4, flat: 1, z: 1, v: 3, w: 0.8, desc: '바삭바삭. 가장 먼저 휩쓸린다.' },
    matsuba: { name: '솔잎', s: 4, flat: 1, z: 1, w: 0.7, desc: '두 갈래 잎. 따끔하다.' },
    koishi: { name: '조약돌', s: 3, flat: 1, z: 1, v: 3, w: 1.3, desc: '마당 구석에 굴러다닌다. 조금 무겁다.' },
    donguri: { name: '도토리', s: 2.5, z: 1, desc: '모자를 쓴 채로.' },
    mikankawa: { name: '귤껍질', s: 5, flat: 1, z: 1, w: 0.7, desc: '고타쓰에서 깐 것을 누군가 마당에 버렸다.' },
    ohajiki: { name: '구슬돌', s: 2.5, flat: 1, z: 1, v: 4, desc: '툇마루 밑에 흩어져 있었다.' },
    biidama: { name: '유리구슬', s: 2, z: 1, v: 3, w: 1.3, desc: '데굴데굴 도망가서 휩쓰는 데 요령이 필요하다.' },
    umehana: { name: '매화꽃', s: 3, flat: 1, z: 1, w: 0.6, desc: '설날에 피는 부지런한 꽃.' },
    tsuchi: { name: '흙덩이', s: 4, flat: 1, z: 1, desc: '화분 속 흙.' },
    hachikake: { name: '화분 조각', s: 7, flat: 1, z: 1, desc: '질그릇 조각.' },
    hane: { name: '제기깃', s: 7, z: 1, desc: '하네쓰키 깃털. 떨어뜨리면 얼굴에 가위표.' },
    menko: { name: '딱지', s: 6, flat: 1, z: 1, v: 3, desc: '코하루의 가장 센 딱지.' },
    koma: { name: '팽이', s: 6, z: 1, v: 2, desc: '돌고 있는 채로 휩쓸면 눈이 핑핑 돈다.' },
    sentaku: { name: '빨래집게', s: 6, flat: 1, z: 1, v: 3, desc: '빨랫줄에서 도망쳐 왔다.' },
    mikan: { name: '귤', s: 7.5, z: 1, desc: '고타쓰의 단짝. 돌리면 달아진다 (기분이 든다).' },
    tebukuro: { name: '장갑', s: 13, flat: 1, z: 1, v: 2, desc: '한 짝뿐. 나머지 한 짝은 어디에?' },
    keito: { name: '털실뭉치', s: 10, z: 1, v: 2, desc: '뭉치가 풀려서 마당 가득 실이……' },
    kendama: { name: '켄다마', s: 16, z: 1, desc: '연속 백 번이 목표.' },
    daruma_s: { name: '꼬마 달마', s: 12, z: 1, v: 2, desc: '넘어져도 일어난다. 휩쓸려도 일어난다.' },
    geta: { name: '게타', s: 22, z: 1, desc: '따각따각. 한 짝만 신고 어디 가?' },
    kagami: { name: '가가미모치', s: 20, z: 1, desc: '맨 위의 귤이 떨어지지 않게 돌린다.' },
    kakizome: { name: '신년 붓글씨', s: 28, flat: 1, z: 1, v: 3, w: 0.7, desc: '코하루의 신년 붓글씨. \'연\'이라고 적혀 있다.' },
    hagoita: { name: '하고이타', s: 30, z: 1, v: 2, desc: '깃털을 치는 널. 뒷면에 배우 그림.' },
    zaru: { name: '소쿠리', s: 28, flat: 1, z: 1, desc: '곶감을 말리던 소쿠리.' },
    jouro: { name: '물뿌리개', s: 28, z: 1, desc: '겨울 마당은 물 줄 일도 적다.' },
    baketsu: { name: '양동이', s: 27, z: 1, desc: '텅 비었다. 바람이 들어가면 부웅 하고 운다.' },
    ita: { name: '판자 조각', s: 24, flat: 1, z: 1, desc: '쪽문의 판자.' },
    // ── その二　のうかと はたけ ───────────────────────
    tourou: { name: '돌등롱', s: 80, z: 2, w: 1.3, desc: '마당 구석에서 백 년 서 있었다.' },
    daruma_m: { name: '달마', s: 35, z: 2, v: 2, desc: '한쪽 눈만 그려져 있다.' },
    wara: { name: '볏짚단', s: 35, z: 2, w: 0.7, desc: '금줄의 재료.' },
    daikon: { name: '무', s: 45, z: 2, desc: '뽑아도 뽑아도 아직 있다.' },
    hakusai: { name: '배추', s: 35, z: 2, desc: '겨울 밭의 큰 녀석.' },
    negi: { name: '파', s: 50, z: 2, w: 0.8, desc: '바람에 흔들린다. 목에 두르면 감기에 좋다.' },
    kaki: { name: '감', s: 9, z: 2, desc: '까마귀 몫을 남겨 둔 감.' },
    kago: { name: '지게 바구니', s: 45, z: 2, desc: '밭일의 단짝.' },
    nagagutsu: { name: '장화', s: 32, z: 2, desc: '안에 도토리가 들어 있었다.' },
    shichirin: { name: '화로', s: 30, z: 2, w: 1.2, desc: '떡을 굽는 작은 화로.' },
    yakan: { name: '주전자', s: 25, z: 2, desc: '보글보글 끓고 있었다.' },
    zabuton: { name: '방석', s: 55, flat: 1, z: 2, v: 2, w: 0.7, desc: '널려 있었다. 푹신푹신.' },
    kine: { name: '절굿공이', s: 85, z: 2, desc: '떡메. 퍽퍽.' },
    usu: { name: '절구', s: 65, z: 2, w: 1.4, desc: '떡 치는 절구. 무겁다. 아주 무겁다.' },
    ichirinsha: { name: '외바퀴 수레', s: 110, z: 2, desc: '\'네코\'라고도 한다.' },
    sukoppu: { name: '삽', s: 95, z: 2, desc: '밭에 꽂혀 있었다.' },
    kuwa: { name: '괭이', s: 115, z: 2, desc: '밭 가는 도구.' },
    shatsu: { name: '셔츠', s: 60, flat: 1, z: 2, v: 3, w: 0.6, desc: '빨래. 아직 조금 축축하다.' },
    taoru: { name: '수건', s: 45, flat: 1, z: 2, v: 2, w: 0.5, desc: '새우와 도미 무늬. 경사스럽다.' },
    kutsushita: { name: '양말', s: 18, flat: 1, z: 2, v: 2, w: 0.6, desc: '한 짝뿐…… 또 한 짝?' },
    mugiwara: { name: '밀짚모자', s: 45, z: 2, w: 0.6, desc: '허수아비의 모자. 여름 냄새가 난다.' },
    kimono: { name: '허수아비 옷', s: 90, flat: 1, z: 2, w: 0.6, desc: '누더기투성이.' },
    take: { name: '대나무', s: 150, flat: 1, z: 2, w: 0.7, desc: '곧은 대나무. 가도마쓰도 된다.' },
    tawara: { name: '쌀가마', s: 70, z: 2, w: 1.3, desc: '올해 수확한 쌀.' },
    kadomatsu: { name: '가도마쓰', s: 150, z: 2, desc: '설날 신을 맞이하는 표시.' },
    monita: { name: '대문 판자', s: 100, flat: 1, z: 2, desc: '농가 대문의 문짝.' },
    hoshigaki: { name: '곶감', s: 60, z: 2, w: 0.7, desc: '처마 밑에서 달아지길 기다렸다.' },
    mushiro: { name: '멍석', s: 120, flat: 1, z: 2, w: 0.6, desc: '짚으로 엮은 깔개.' },
    // ── その三　むらの とおり ─────────────────────────
    jitensha: { name: '자전거', s: 160, z: 3, v: 3, desc: '벨을 울리며 날아간다.' },
    riyakaa: { name: '리어카', s: 210, z: 3, desc: '귤 상자를 나르는 수레.' },
    tanuki_s: { name: '꼬마 너구리', s: 70, z: 3, w: 1.2, desc: '도자기 너구리. 가게 앞에 있다.' },
    tanuki_m: { name: '너구리', s: 130, z: 3, w: 1.2, desc: '삿갓을 쓴 너구리.' },
    tanuki_l: { name: '큰 너구리', s: 250, z: 3, w: 1.2, desc: '마을에서 제일가는 너구리. 가게보다 눈에 띈다.' },
    nobori: { name: '깃발', s: 220, z: 3, v: 3, w: 0.5, desc: '\'첫 장사\' \'복\' \'대할인\'.' },
    chouchin: { name: '초롱', s: 50, z: 3, w: 0.5, desc: '빨간 초롱. 낮에는 잠들어 있다.' },
    kanban: { name: '입간판', s: 140, z: 3, v: 2, desc: '\'오늘 경단 있어요\'' },
    sakadaru: { name: '술통', s: 85, z: 3, w: 1.2, desc: '새해 술통. 텅 비었다.' },
    kibako: { name: '나무상자', s: 70, z: 3, desc: '사과 상자. 쾅 하면 열린다.' },
    ringo: { name: '사과', s: 9, z: 3, desc: '나무상자에서 굴러 나왔다.' },
    fukubukuro: { name: '복주머니', s: 55, z: 3, v: 2, desc: '뭐가 들었는지는 열어 봐야 안다.' },
    omen: { name: '가면', s: 25, z: 3, v: 3, desc: '여우, 히옷토코, 오카메.' },
    kazaguruma: { name: '바람개비', s: 40, z: 3, v: 2, desc: '회오리 곁에서는 계속 돈다.' },
    wataame: { name: '솜사탕', s: 35, z: 3, w: 0.3, desc: '구름인 줄 알고 휩쓸었다.' },
    taiyaki: { name: '붕어빵', s: 15, flat: 1, z: 3, desc: '꼬리까지 팥.' },
    ringoame: { name: '사과사탕', s: 22, z: 3, desc: '반들반들.' },
    yane: { name: '포장마차 지붕', s: 250, flat: 1, z: 3, v: 2, w: 0.6, desc: '빨강과 하양 줄무늬.' },
    hashira: { name: '포장마차 기둥', s: 200, flat: 1, z: 3, w: 0.6, desc: '대나무 기둥.' },
    benchi: { name: '벤치', s: 180, z: 3, desc: '버스 정류장 벤치. 버스는 하루 세 번.' },
    posuto: { name: '우체통', s: 130, z: 3, w: 1.4, desc: '연하장으로 배가 부르다.' },
    keitora: { name: '경트럭', s: 340, z: 3, v: 2, w: 0.9, desc: '짐칸에 귤을 실은 채.' },
    daruma_l: { name: '큰 달마', s: 120, z: 3, desc: '가게 간판 달마.' },
    niito: { name: '털모자', s: 25, z: 3, v: 3, w: 0.5, desc: '마을 사람의 모자. 나중에 돌려드립니다.' },
    boushi: { name: '중절모', s: 30, z: 3, w: 0.5, desc: '신사의 모자. 나중에 돌려드립니다.' },
    kasa: { name: '우산', s: 90, z: 3, v: 2, w: 0.5, desc: '양산. 펼친 채로 날아간다.' },
    kamibukuro: { name: '종이봉투', s: 40, z: 3, w: 0.6, desc: '첫 장사 쇼핑. 내용물은 비밀.' },
    furoshiki: { name: '보자기 꾸러미', s: 45, z: 3, w: 0.8, desc: '설음식 나눔.' },
    bonsai: { name: '분재', s: 75, z: 3, desc: '처마 끝 선반에 늘어서 있었다.' },
    yukidaruma: { name: '눈사람', s: 140, z: 3, w: 0.8, desc: '그늘에서 버티고 있었다. 코는 당근.' },
    // ── その四　かわらと ふなつきば ───────────────────
    kobune: { name: '작은 배', s: 650, z: 4, w: 1.1, desc: '강을 건너는 작은 배.' },
    maruta: { name: '통나무', s: 550, flat: 1, z: 4, w: 1.1, desc: '강가에 쌓여 있었다.' },
    ami: { name: '그물', s: 400, flat: 1, z: 4, w: 0.6, desc: '어부의 그물. 말리는 중이었다.' },
    iwa: { name: '바위', s: 450, z: 4, v: 2, w: 1.4, desc: '옛날에 강이 실어 온 바위.' },
    susuki: { name: '마른 억새', s: 260, z: 4, w: 0.5, desc: '겨울 강가의 시든 억새.' },
    zaimoku: { name: '목재', s: 260, flat: 1, z: 4, desc: '오두막의 기둥과 판자.' },
    tsurizao: { name: '낚싯대', s: 320, flat: 1, z: 4, w: 0.4, desc: '잉어를 낚는 긴 대.' },
    shimekazari: { name: '금줄 장식', s: 80, z: 4, w: 0.6, desc: '돈도야키에서 태울 금줄 장식.' },
    oke: { name: '큰 통', s: 220, z: 4, desc: '절임을 담그는 통.' },
    yakatabune: { name: '지붕배', s: 1200, z: 4, w: 1.1, desc: '지붕이 있는 배. 안에서 떡을 먹는다.' },
    hashigo: { name: '사다리', s: 420, flat: 1, z: 4, w: 0.6, desc: '오두막 지붕에 걸려 있었다.' },
    kame: { name: '큰 항아리', s: 190, z: 4, w: 1.2, desc: '물을 받아 두는 항아리.' },
    yoshizu: { name: '갈대발', s: 360, flat: 1, z: 4, w: 0.5, desc: '갈대로 엮은 발.' },
    // ── その五　おかの たこあげひろば ─────────────────
    tento: { name: '천막', s: 700, z: 5, v: 2, w: 0.7, desc: '연날리기 축제 천막.' },
    taiko: { name: '큰북', s: 300, z: 5, w: 1.2, desc: '둥. 축제의 신호.' },
    torakku: { name: '트럭', s: 850, z: 5, v: 2, w: 1.2, desc: '연을 싣고 온 트럭.' },
    monooki: { name: '창고', s: 500, z: 5, w: 1.1, desc: '연의 뼈대가 들어 있었다.' },
    roll: { name: '건초 롤', s: 280, z: 5, desc: '김밥 같은 건초.' },
    daruma_xl: { name: '점보 달마', s: 450, z: 5, desc: '축제를 위한 달마. 두 눈은 언제 들어갈까?' },
    yuki: { name: '눈덩이', s: 260, z: 5, w: 0.8, desc: '카마쿠라의 벽.' },
    kiri: { name: '아침안개', s: 1100, z: 5, v: 2, w: 0.9, desc: '언덕에 걸려 있던 구름. 서늘하다.' },
    basu: { name: '마을 버스', s: 1100, z: 5, w: 1.1, desc: '구경꾼을 태우고 왔다. 지금은 텅 비었다.' },
    oonobori: { name: '큰 깃발', s: 900, z: 5, v: 3, w: 0.5, desc: '\'연날리기 축제\'. 광장을 둘러싼 깃발.' },
    kumo: { name: '눈구름 조각', s: 900, z: 5, w: 1, desc: '잠꾸러기 눈구름의 찢어진 부분.' },

    // ── ドンで こわせる入れもの（こわすと なかみが でる。じぶんより ちいさければ まるごと まきこめる）
    ueki: { name: '화분', s: 26, z: 1, k: 'break', hp: 2, min: 9, w: 1.2, drops: [['tsuchi', 4], ['hachikake', 3]], desc: '쾅 하고 깨면 안에서……' },
    fusezaru: { name: '엎어 둔 소쿠리', s: 28, z: 1, k: 'break', hp: 1, min: 8, drops: [['zaru', 1]], desc: '무언가에 덮여 있다.' },
    kido: { name: '쪽문', s: 90, z: 1, k: 'break', hp: 4, min: 14, solid: 1, drops: [['ita', 4]], desc: '마당의 출구. 쾅 쾅 쾅 쾅.' },
    monohoshi: { name: '빨래대', s: 300, z: 2, k: 'break', hp: 2, min: 40, drops: [['shatsu', 2], ['taoru', 3], ['kutsushita', 4], ['take', 1]], desc: '빨래가 가득.' },
    kakashi: { name: '허수아비', s: 150, z: 2, k: 'break', hp: 3, min: 60, drops: [['mugiwara', 1], ['kimono', 1], ['take', 1]], desc: '까마귀를 지키고 있…… 는 중.' },
    warani: { name: '짚더미', s: 200, z: 2, k: 'break', hp: 4, min: 70, w: 0.8, drops: [['wara', 8]], desc: '짚을 쌓은 작은 산.' },
    mon: { name: '농가 대문', s: 300, z: 2, k: 'break', hp: 5, min: 60, solid: 1, drops: [['monita', 4]], desc: '마을로 나가는 문. 빗장이 걸려 있다.' },
    yatai: { name: '포장마차', s: 300, z: 3, k: 'break', hp: 4, min: 150, w: 0.8, drops: [['omen', 2], ['kazaguruma', 2], ['wataame', 1], ['taiyaki', 3], ['ringoame', 2], ['yane', 1], ['hashira', 2]], desc: '첫 장사 포장마차.' },
    saku: { name: '대나무 울타리', s: 400, z: 3, k: 'break', hp: 4, min: 250, solid: 1, drops: [['take', 4]], desc: '강가로 나가는 울타리.' },
    koya: { name: '어부 오두막', s: 600, z: 4, k: 'break', hp: 4, min: 450, drops: [['zaimoku', 5], ['tsurizao', 2], ['ami', 1]], desc: '그물과 낚싯대가 들어 있다.' },
    dondo: { name: '돈도야키 망루', s: 1000, z: 4, k: 'break', hp: 6, min: 600, w: 0.8, drops: [['take', 8], ['shimekazari', 6], ['daruma_m', 4], ['kadomatsu', 2]], desc: '금줄 장식을 모은 대나무 망루.' },
    taoreki: { name: '쓰러진 삼나무', s: 1400, z: 4, k: 'break', hp: 5, min: 700, solid: 1, drops: [['maruta', 4]], desc: '언덕으로 가는 길을 막고 있다.' },
    kamakura: { name: '카마쿠라', s: 500, z: 5, k: 'break', hp: 3, min: 800, drops: [['yuki', 5]], desc: '눈으로 만든 집. 안에 뭔가 있나?' },
    yagura: { name: '망루', s: 1200, z: 5, k: 'break', hp: 5, min: 1000, drops: [['zaimoku', 6], ['chouchin', 8], ['taiko', 1]], desc: '축제 망루. 꼭대기에 뭔가 반짝인다.' },

    // ── おたから（ひとつずつしか ない）
    t_biidama: { name: '파란 유리구슬', s: 2.5, z: 1, k: 'tre', hint: '툇마루 오른쪽 끝의 화분', desc: '코하루의 보물. 들여다보면 하늘이 비친다.' },
    t_donguri: { name: '금 도토리', s: 3, z: 1, k: 'tre', hint: '마당의 매화나무를 쾅 하고 흔들면……', desc: '매화나무 위에 걸려 있었다. 누가 둔 걸까?' },
    t_otoshidama: { name: '세뱃돈 봉투', s: 9, z: 1, k: 'tre', hint: '마당의 무언가에 덮어 둔 소쿠리', desc: '코하루의 세뱃돈. 소쿠리 밑에 숨겨 두었다.' },
    t_suzu: { name: '금 방울', s: 5, z: 2, k: 'tre', hint: '감나무 주변을 나는 까마귀 (고리 위에서 기다렸다 쾅)', desc: '까마귀가 물고 있었다. 딸랑.' },
    t_koban: { name: '오래된 금화', s: 8, z: 2, k: 'tre', hint: '우물 서쪽의 짚더미', desc: '짚더미 안쪽에. 조상님의 비상금?' },
    t_megane: { name: '할아버지의 안경', s: 14, z: 2, k: 'tre', hint: '밭 허수아비의 얼굴을 잘 봐', desc: '허수아비가 쓰고 있었다. 어쩐지 안 보이더라.' },
    t_maneki: { name: '마네키네코', s: 30, z: 3, k: 'tre', hint: '광장의 복주머니. 금색은 특별', desc: '금색 복주머니의 대박.' },
    t_fuurin: { name: '유리 풍경', s: 20, z: 3, k: 'tre', hint: '광장 위를 도는 까마귀', desc: '까마귀가 물고 있었다. 겨울이 되면 조금 춥다.' },
    t_itomaki: { name: '명인의 실패', s: 40, z: 3, k: 'tre', hint: '마을 동쪽 끝, 울타리 옆의 나무상자', desc: '겐 할아버지의 연줄. 끝없이 늘어난다.' },
    t_negai: { name: '소원 달마', s: 60, z: 4, k: 'tre', hint: '강가의 큰 돈도야키', desc: '두 눈이 들어간 달마. 소원은 이루어졌다.' },
    t_kappa: { name: '갓파의 접시', s: 40, z: 4, k: 'tre', hint: '강 하류의 어부 오두막', desc: '오두막 구석에. 마르면 약해진다고 한다.' },
    t_koi: { name: '금 잉어', s: 120, z: 4, k: 'tre', hint: '강 위를 천천히 나는 솔개', desc: '까마귀에게는 너무 무거웠다.' },
    t_usagi: { name: '눈토끼', s: 150, z: 5, k: 'tre', hint: '눈이 쌓인 곳의 카마쿠라', desc: '카마쿠라 안에서 자고 있었다. 눈은 남천 열매.' },
    t_uchiwa: { name: '덴구의 부채', s: 200, z: 5, k: 'tre', hint: '축제 망루', desc: '한 번 부치면 회오리가 인다고 한다.' },
    t_hoshi: { name: '별 조각', s: 300, z: 5, k: 'tre', hint: '잠꾸러기 눈구름 속', desc: '눈구름 속에서 빛나고 있었다.' }
  };
  for (const key in T) {
    const t = T[key];
    t.key = key;
    t.k = t.k || 'item';
    t.w = t.w || 1;
    t.v = t.v || 1;
  }
  TJ.TYPES = T;

  // 凧（節目）。req の大きさになって さわると あがる。
  TJ.KITES = [
    { key: 'yakko', name: '얏코연', owner: '코하루', s: 45, req: 30, zone: 1,
      thanks: '떴다! 회오리야, 고마워!', title: '첫째  툇마루 마당' },
    { key: 'kaku', name: '각연', owner: '켄타', s: 160, req: 140, zone: 2,
      thanks: '우와! 내 각연이 제일 높이 떴다!', title: '둘째  농가와 밭' },
    { key: 'semi', name: '매미연', owner: '후미 할머니', s: 500, req: 450, zone: 3,
      thanks: '어머나. 오십 년 만에 매미연이 울고 있구나.', title: '셋째  마을 거리' },
    { key: 'ren', name: '연결연', owner: '겐 할아버지', s: 1500, req: 1100, zone: 4,
      thanks: '연결연이 전부 떠올랐구나! 이건 진짜 바람이야.', title: '넷째  강가와 선착장' },
    { key: 'oodako', name: '큰 연', owner: '마을 사람들', s: 1500, req: 2200, zone: 5,
      thanks: '', title: '다섯째  언덕의 연날리기 광장' }
  ];

  TJ.ZONE_NAMES = ['', '툇마루 마당', '농가와 밭', '마을 거리', '강가와 선착장', '언덕의 연날리기 광장'];

  // 成長の係数：まきこむと S² += GROW * ZONE_MUL[z] * w * s²
  // （あとの ページの ものほど 1こずつの 育ちは 小さく、たくさん まきこんで 育つ）
  TJ.GROW = 0.1;
  TJ.ZONE_MUL = [1, 1, 0.65, 0.5, 0.38, 0.5];
})(typeof window !== 'undefined' ? window : globalThis);
