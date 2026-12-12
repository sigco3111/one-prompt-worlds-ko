/*
 * ONE PROMPT WORLDS — 作品リスト
 *
 * ゲームを増やすときは、この配列の末尾にオブジェクトを1つ追加するだけです。
 *   - 並び順がそのまま表示順になり、「WORLD 01」などの番号も自動で振られます。
 *   - パスはすべて index.html からの相対パスで書きます（先頭に / を付けない）。
 *     GitHub Pages のプロジェクトサイト（/<リポジトリ名>/）でもそのまま動きます。
 *   - サムネイルは 16:9 の実際のゲーム画面。1280×720 と 640×360 の2枚を用意します。
 *
 * 項目
 *   title          作品名（必須）
 *   subtitle       副題（任意）
 *   genre          ジャンル
 *   description    1〜2行の紹介文（ネタバレは書かない）
 *   path           ゲームの起動ページ（例: 'game4/index.html'）
 *   thumbnail      サムネイル 1280×720
 *   thumbnailSmall サムネイル 640×360（任意。なければ thumbnail を使う）
 *   thumbnailAlt   画像の代替テキスト（任意）
 *   controls       主な操作（例: 'マウス'）
 *   ai             制作AI
 *   createdDate    作成日（任意。YYYY-MM-DD 形式）
 *   accent         カードのアクセント色
 */
window.OPW_GAMES = [
  {
    title: '퐁, 하고 숲에 불이 켜진다',
    genre: '물리 슈팅·탐험',
    description: '포자를 쏘면 떨어진 자리에 버섯이 자란다. 자란 버섯을 다음 발사대로 삼아, 어두운 숲을 밝히며 안쪽의 큰 나무를 향해 나아간다.',
    path: 'game/index.html',
    thumbnail: 'assets/thumbs/pon-forest.webp',
    thumbnailSmall: 'assets/thumbs/pon-forest-640.webp',
    thumbnailAlt: '「퐁, 하고 숲에 불이 켜진다」 플레이 화면. 밤의 숲에서 버섯을 잡아당기면 포자의 궤적이 점선으로 표시된다.',
    controls: '마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-14',
    accent: '#86e8c0'
  },
  {
    title: '한 알 정원',
    genre: '알갱이 정원 퍼즐',
    description: '모래, 물, 씨앗, 불씨. 네 가지 알갱이를 병 입구로 부어, 알갱이끼리의 반응만으로 병 속에 작은 밤의 정원을 피워 낸다.',
    path: 'game2/index.html',
    thumbnail: 'assets/thumbs/hitotsubu-teien.webp',
    thumbnailSmall: 'assets/thumbs/hitotsubu-teien-640.webp',
    thumbnailAlt: '「한 알 정원」 플레이 화면. 달밤의 병에 물을 붓자 움푹한 곳의 꽃이 피어 있다.',
    controls: '마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-14',
    accent: '#ffa8d4'
  },
  {
    title: 'EMBERDEEP',
    subtitle: '등불지기의 갱도',
    genre: '탑다운 액션 RPG',
    description: '랜턴 하나로 어둠의 갱도에 들어간다. 화로에 불을 밝히고 그림자와 싸우며 구역마다 어둠을 걷어 내고, 가장 깊은 곳의 노심을 향해 나아간다.',
    path: 'game3/index.html',
    thumbnail: 'assets/thumbs/emberdeep.webp',
    thumbnailSmall: 'assets/thumbs/emberdeep-640.webp',
    thumbnailAlt: '「EMBERDEEP ― 등불지기의 갱도」 플레이 화면. 갱도의 불빛 옆에서 주인공이 검을 휘두른다.',
    controls: '키보드＋마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-14',
    accent: '#ffb85c'
  },
  {
    title: 'LUMEN REEL',
    subtitle: '도는 등대와 세 바닷길',
    genre: '릴 구축 퍼즐',
    description: '등대의 릴을 돌려 부품을 늘어놓고 세 바닷길로 빛을 보낸다. 길 잃은 배를 항구로 돌려보내고, 새벽의 공방에서 릴을 다시 짜 가며 다섯 밤을 넘긴다.',
    path: 'game4/index.html',
    thumbnail: 'assets/thumbs/lumen-reel.webp',
    thumbnailSmall: 'assets/thumbs/lumen-reel-640.webp',
    thumbnailAlt: '「LUMEN REEL」 플레이 화면. 등대의 릴에서 달밤의 세 바닷길로 빛을 쏘아 보낸다.',
    controls: '키보드＋마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-15',
    accent: '#ffd166'
  },
  {
    title: 'REEL DELVE',
    subtitle: '도는 미궁과 세 사람의 여행',
    genre: '타이밍 던전 탐험',
    description: '멈춘 릴의 3단이 곧 세 모험가가 지나갈 길이 된다. 돌려서 미리 살피고, 타이밍을 맞춰 노린 배열로 멈추며 지하 12층 바닥을 향한다.',
    path: 'game5/index.html',
    thumbnail: 'assets/thumbs/reel-delve.webp',
    thumbnailSmall: 'assets/thumbs/reel-delve-640.webp',
    thumbnailAlt: '「REEL DELVE」 플레이 화면. 다섯 릴의 창에 늘어선 3단 위를 검사, 도적, 마도사가 걸으며 금화를 줍는다.',
    controls: '키보드＋마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-15',
    accent: '#e2b657'
  },
  {
    title: '등 뒤의 하니와',
    genre: '시선 1인칭 던전',
    description: '보고 있는 동안에는 움직이지 않다가, 등을 돌리면 「덜컥」 하고 다가온다. 고분의 석실을 1인칭 시점으로 걸으며, 눈을 뜬 하니와를 시선만으로 받침대까지 데려간다.',
    path: 'game6/index.html',
    thumbnail: 'assets/thumbs/ushiro-haniwa.webp',
    thumbnailSmall: 'assets/thumbs/ushiro-haniwa-640.webp',
    thumbnailAlt: '「등 뒤의 하니와」 플레이 화면. 붉은 문양이 그려진 돌 통로 끝에 한쪽 팔을 든 붉은 하니와가 서 있다.',
    controls: '키보드',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-15',
    accent: '#e0764a'
  },
  {
    title: '자르고 되돌리기',
    subtitle: '가위와 봄의 작은 화분',
    genre: '가지치기 퍼즐',
    description: '가지를 자르면 잘린 곳에서 싹이 두 개 돋는다. 봄을 부르면 싹이 자란다. 가위 하나로 나무의 모양을 정하고, 양지바른 곳에 꽃을 피운다.',
    path: 'game7/index.html',
    thumbnail: 'assets/thumbs/kirimodoshi.webp',
    thumbnailSmall: 'assets/thumbs/kirimodoshi-640.webp',
    thumbnailAlt: '「자르고 되돌리기」 플레이 화면. 화지 위의 화분에 가위를 대자 잘라 낼 가지가 주홍색으로 표시된다.',
    controls: '마우스＋키보드',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-15',
    accent: '#c8452f'
  },
  {
    title: '양이 한 마리',
    subtitle: '양치기 개 코로의 하루',
    genre: '양몰이 액션',
    description: '마우스 끝으로 달리는 양치기 개가 되어 양 떼를 우리까지 데려다준다. 걸으면 양 떼가 모여서 나아가고, 달리면 놀라서 흩어진다. 아침부터 밤까지 아홉 개의 목장을 돈다.',
    path: 'game8/index.html',
    thumbnail: 'assets/thumbs/hitsuji-ga-ippiki.webp',
    thumbnailSmall: 'assets/thumbs/hitsuji-ga-ippiki-640.webp',
    thumbnailAlt: '「양이 한 마리」 플레이 화면. 아침의 목장에서 흑백 양치기 개가 양 떼를 울타리 틈으로 몰고 간다.',
    controls: '마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-15',
    accent: '#a8d283'
  },
  {
    title: '거기서, 하늘로',
    subtitle: '우물 속 개구리와 다섯 개의 층',
    genre: '수직 벽돌깨기',
    description: '우물 바닥의 개구리가 되어 공을 튕기고, 머리 위의 바위를 무너뜨려 하늘을 향한다. 받침을 잃은 바위는 덩어리째 와르르 떨어진다. 다섯 개의 층에는 옛날 누군가의 잃어버린 물건이 잠들어 있다.',
    path: 'game9/index.html',
    thumbnail: 'assets/thumbs/sokokara-sora.webp',
    thumbnailSmall: 'assets/thumbs/sokokara-sora-640.webp',
    thumbnailAlt: '「거기서, 하늘로」 플레이 화면. 우물 속에서 돌다리가 폭발석의 폭발로 통째로 무너져 내리고 「와르르 ×30」이 표시된다. 아래에서는 개구리가 공을 튕기고 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-15',
    accent: '#8cc8f0'
  },
  {
    title: '빙글, 밤 마츠리',
    subtitle: '유이와 요괴의 참배길',
    genre: '선긋기 퍼즐 배틀',
    description: '같은 구슬을 따라 그려 이어 가고, 그리기 시작한 곳으로 돌아오면 「고리」가 된다. 홍백 끈으로 요괴(아야카시)를 빙 둘러싸면 친구가 되어 행렬을 따라온다. 여름 마츠리의 밤, 요괴로 가득한 참배길을 지나 신사를 향한다.',
    path: 'game10/index.html',
    thumbnail: 'assets/thumbs/gururi-yomatsuri.webp',
    thumbnailSmall: 'assets/thumbs/gururi-yomatsuri-640.webp',
    thumbnailAlt: '「빙글, 밤 마츠리」 플레이 화면. 도리이 아래의 판에서 금빛 구슬을 홍백 끈으로 따라 그려 고리를 만들고, 안의 도깨비불을 둘러싸고 있다. 왼쪽에는 유카타를 입은 소녀와 친구가 된 요괴 행렬.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-16',
    accent: '#ff7b8f'
  },
  {
    title: '휘리릭, 연날리기 좋은 날',
    subtitle: '꼬마 회오리와 설날 마을',
    genre: '휩쓸어 성장하는 액션',
    description: '작은 회오리바람이 되어 자기보다 작은 것을 휩쓸며 커진다. 돌고 있는 것을 「쾅」 하고 부딪치면 포장마차도 문도 부술 수 있다. 마당에서 마을, 강변, 언덕으로 넓어지는 설날 마을에서 아이들의 연을 하늘에 띄운다.',
    path: 'game11/index.html',
    thumbnail: 'assets/thumbs/hyururi-takobiyori.webp',
    thumbnailSmall: 'assets/thumbs/hyururi-takobiyori-640.webp',
    thumbnailAlt: '「휘리릭, 연날리기 좋은 날」 플레이 화면. 깃발과 포장마차가 늘어선 설날 마을 거리를 작은 회오리가 가도마쓰와 자전거를 휩쓸며 나아간다. 곁에는 귤을 실은 경트럭과 너구리 장식물.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-16',
    accent: '#7fc4e8'
  },
  {
    title: '데굴데굴, 열려라 열도',
    subtitle: '세 철도와 일본 개통 주사위판',
    genre: '철도 주사위 보드게임',
    description: '주사위로 일본의 선로를 달려 목적지에 일등으로 도착하면, 구름 너머의 지방 하나를 연다. 연 지방으로 들어가는 관문은 내 것이 된다. 역에서 명물을 모으고 계절 결산으로 불려 가며, 여우와 너구리의 철도 회사와 1년을 겨룬다.',
    path: 'game12/index.html',
    thumbnail: 'assets/thumbs/korokoro-hirake.webp',
    thumbnailSmall: 'assets/thumbs/korokoro-hirake-640.webp',
    thumbnailAlt: '「데굴데굴, 열려라 열도」 플레이 화면. 단풍이 든 주고쿠 지방과 규슈의 철도 지도를 시바견, 여우, 너구리의 세 열차가 달린다. 옆의 시코쿠는 「미개통」 구름에 덮여 있고 우동, 소용돌이, 온천 명물만 보인다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-16',
    accent: '#ff9a6b'
  },
  {
    title: '데굴, 나라 뺏기',
    subtitle: '주사위 눈의 전국 두루마리',
    genre: '주사위 영토 쟁탈 전략',
    description: '1560년 가을, 오케하자마 전투 직후. 스무 다이묘 중 한 명을 골라 주사위를 굴려 나라를 다스리고 이웃 나라로 쳐들어간다. 앞면 눈으로 공격하고 뒷면 눈으로 다스린다. 큰 눈은 전투에, 작은 눈은 내정에 강하다. 나온 눈을 어느 나라의 무엇에 쓸 것인가. 20계절 안에 천하인을 노린다.',
    path: 'game13/index.html',
    thumbnail: 'assets/thumbs/karari-kunitori.webp',
    thumbnailSmall: 'assets/thumbs/karari-kunitori-640.webp',
    thumbnailAlt: '「데굴, 나라 뺏기」 플레이 화면. 왼쪽에 세력별로 색이 나뉜 주부·긴키 20개 나라의 지도, 오른쪽에 오다 노부나가의 지휘 패널. 오와리, 미노, 미카와, 도토미·스루가가 금색 테두리로 표시되고 아래에는 굴린 주사위가 늘어서 있다.',
    controls: '마우스',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-11-17',
    accent: '#e0a23a'
  },
  {
    title: '천하 주사위 채배',
    subtitle: '전국 주사위 나라 뺏기',
    genre: '지휘 다이스 영토 전략',
    description: '에이로쿠 3년 가을, 주부·긴키의 스무 나라. 굴린 주사위를 하나씩 나라에 놓아 그 자리에서 명령을 내린다. 앞면 눈은 공격의 힘, 뒷면 눈(7−눈)은 정치의 힘이다. 6은 전투에, 1은 내정과 모략에 강하다. 기습, 방비, 포위망. 열아홉 가문의 다이묘와 겨루며 스무 계절 안에 가장 큰 세력을 일군다.',
    path: 'game14/index.html',
    thumbnail: 'assets/thumbs/tenka-saihai.webp',
    thumbnailSmall: 'assets/thumbs/tenka-saihai-640.webp',
    thumbnailAlt: '「천하 주사위 채배」 플레이 화면. 왼쪽에 세력별로 색이 나뉜 주부·긴키 20개 나라의 지도, 오른쪽에 우에스기 겐신의 지휘 패널. 에치고가 금색 테두리로 표시되고 위에는 굴린 주사위 네 개와 각각의 공격·정치 수치가 늘어서 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-18',
    accent: '#c9a24a'
  },
  {
    title: '주사위 질주',
    subtitle: '전국·주사위 행군기',
    genre: '주사위 행군·영토 쟁탈',
    description: '에이로쿠 3년, 주고쿠에서 간토까지 마흔아홉 나라. 주사위를 굴려 나온 눈을 자기 군세에 하나씩 나눠 주고 일본 지도 위를 진군시킨다. 적의 성 옆에 진을 치고, 아군으로 에워싸 가세하고, 딱 맞는 눈으로 기습한다. 여덟 가문의 다이묘와 겨루며 교토를 포함한 열여덟 나라의 천하포무를 노린다.',
    path: 'game15/index.html',
    thumbnail: 'assets/thumbs/saigake.webp',
    thumbnailSmall: 'assets/thumbs/saigake-640.webp',
    thumbnailAlt: '「주사위 질주」 플레이 화면. 세력별로 색이 나뉜 주고쿠에서 간토까지의 일본 지도에서 우에스기 군세가 나아갈 수 있는 칸이 하늘색으로 빛나고, 호조의 성을 공격할 때의 승산 83%가 표시되어 있다. 오른쪽 아래에는 굴린 주사위 네 개.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-18',
    accent: '#d0503a'
  },
  {
    title: '빙글, 저주 풀기',
    subtitle: '마법진 릴과 잿빛 왕국',
    genre: '릴 구축 배틀',
    description: '잿빛 마녀에게 저주받은 왕국. 바닥의 마법진이 통째로 릴이 되어 있고, 멈춘 문양 위에 선 마물은 영창으로 사람으로 돌아온다. 같은 문양이 이웃하면 연결이 되어 그 위에 선 마물을 한꺼번에 구할 수 있다. ▲▼로 한 칸 밀어 연결을 노리고, 구한 사람들에게 받은 문양으로 자신의 릴을 짜서 키운다.',
    path: 'game16/index.html',
    thumbnail: 'assets/thumbs/kururi-noroihodoki.webp',
    thumbnailSmall: 'assets/thumbs/kururi-noroihodoki-640.webp',
    thumbnailAlt: '「빙글, 저주 풀기」 플레이 화면. 밤의 왕도에서 5개의 릴이 늘어선 바닥의 마법진. ▲로 릴 2개를 밀자 빛의 문양 8개가 이어지고, 그 위에 선 마물 3마리에게 「풀린다」 예상이 표시된다. 왼쪽에는 지팡이를 든 마법사와 사람으로 돌아온 마을 사람들.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-22',
    accent: '#b48cff'
  },
  {
    title: '줄줄이, 성채 무너뜨리기',
    subtitle: '영창판과 흑철 가도',
    genre: '릴 영창·성채 공략',
    description: '마왕군이 가도에 흑철 성채를 세웠다. 말을 새긴 릴을 돌리면 멈춘 가로 한 줄이 그대로 주문이 되어 세 갈래 길로 날아간다. ▲▼로 한 칸 밀면 말이 옆 줄로 옮겨 가 주문의 형태와 목적지가 바뀐다. 구한 사람들에게 받은 말로 자신의 영창판을 짜서 키우고, 성채를 한꺼번에 무너뜨려 간다.',
    path: 'game17/index.html',
    thumbnail: 'assets/thumbs/zurari-toridekuzushi.webp',
    thumbnailSmall: 'assets/thumbs/zurari-toridekuzushi-640.webp',
    thumbnailAlt: '「줄줄이, 성채 무너뜨리기」 플레이 화면. 바람의 언덕에서 근원·형태·힘의 릴이 늘어선 영창판. ▼로 릴 2개를 밀자 위쪽 길로 「불꽃·꿰뚫기·두 배·두 번」 주문이 향하고, 그 앞의 성채에 「무너진다!」 예상이 표시된다. 아래쪽 길은 성채가 무너져 푸른 깃발이 서 있고 마을 사람이 걷고 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-23',
    accent: '#f0a848'
  },
  {
    title: '와르르, 미궁 열기',
    subtitle: '영창륜과 지도의 공백',
    genre: '릴 영창·미궁 탐험',
    description: '아무도 바닥을 본 적 없는 큰 구멍. 지도 그리는 견습생 미오는 스승의 지도 맨 아래 「공백」을 그리러 내려간다. 릴의 가로 줄에 같은 문양을 맞추면 주문이 마물을 앞에서부터 꿰뚫고, 남은 힘이 안쪽 벽에 닿는다. 가시덤불은 불꽃으로, 호수는 얼음으로. 쏘아 뚫은 곳이 지도의 새로운 길이 된다.',
    path: 'game18/index.html',
    thumbnail: 'assets/thumbs/garari-meikyuhiraki.webp',
    thumbnailSmall: 'assets/thumbs/garari-meikyuhiraki-640.webp',
    thumbnailAlt: '「와르르, 미궁 열기」 플레이 화면. 뿌리 갱도의 가시덤불 사이에서 3개 릴의 가운데 줄에 불꽃 세 개가 맞춰져 「불꽃×3 6」이 표시된다. 세 단의 꼬마 도깨비와 가시덤불 위에 「쓰러뜨림」, 가운데 단 안쪽의 가시덤불 벽에 「불탄다!」 예상이 표시되어 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-23',
    accent: '#8ec8a0'
  },
  {
    title: '하나, 둘, 별 보는 노대로',
    subtitle: '셋이서 가는 큰굴 원정',
    genre: '쿼터뷰 탐험·전술',
    description: '변두리의 큰 구멍 「큰굴」 바닥에, 불을 넣으면 마을에서도 보이는 큰 등롱이 있다. 방패 전사 갈드, 척후 리코, 얼음 술사 세나 셋이서 단차와 골짜기와 물을 읽으며 내려간다. 갈드가 밀고, 리코가 밧줄을 걸고, 세나가 얼린다. 길이 열리면 새로 갈 수 있는 바닥에 빛의 물결이 달린다.',
    path: 'game19/index.html',
    thumbnail: 'assets/thumbs/seeno-hoshiminorodai.webp',
    thumbnailSmall: 'assets/thumbs/seeno-hoshiminorodai-640.webp',
    thumbnailAlt: '「하나, 둘, 별 보는 노대로」 플레이 화면. 비스듬히 내려다본 큰굴 입구에서 갈드가 민 나무 상자가 높은 단 아래로 떨어져 발판이 되고, 위쪽 단의 풀밭에 빛의 물결이 달리고 있다. 「길이 열렸다! 새로 24칸에 갈 수 있다」라는 글자와, 아래에 세 사람의 카드와 「나무 상자가 단 아래로 떨어져 발판이 되었다」라는 자막.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-23',
    accent: '#9db4ff'
  },
  {
    title: 'STAIRWARD',
    subtitle: '고개 요새와 다섯 밤',
    genre: '쿼터뷰 방어·배치',
    description: '고개의 오래된 요새로 불에 쫓겨난 마을 사람들이 피난 왔다. 눈이 녹을 때까지 앞으로 닷새. 돌계단, 문, 벼랑길에서 다가오는 밤의 무리를 징조로 읽고, 방패의 일자나 불의 루 같은 동료의 자리를 정하면 나머지는 지켜보기만 하면 된다. 선두를 받아 내고, 막혀 있는 줄을 한꺼번에 태운다. 지키지 못하면 한 명만 자리를 바꿔 바로 다시 할 수 있다.',
    path: 'game20/index.html',
    thumbnail: 'assets/thumbs/stairward.webp',
    thumbnailSmall: 'assets/thumbs/stairward-640.webp',
    thumbnailAlt: '「STAIRWARD」 플레이 화면. 비스듬히 내려다본 밤의 요새. 돌계단 층계참에서 방패의 일자가 꼬마 도깨비 줄의 선두를 받아 내고, 바로 위 성벽에서 루의 불덩이가 줄에 떨어져 「×4」가 표시된다. 루의 「전부, 타올라라!」 말풍선과, 오른쪽 위에 「받아내고, 태운다 새로운 연계! 일자×루」 제목. 문 위에서는 활의 카이가 비탈길을 오르는 꼬마 도깨비를 겨누고 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-23',
    accent: '#ffc46a'
  },
  {
    title: '누구와 갈까?',
    subtitle: '바람개비 길드 의뢰첩',
    genre: '길드 RPG·쿼터뷰 공략',
    description: '언덕 마을 카자미의 모험가 길드 「바람개비」. 오늘 처음 모험가 증표를 받은 척후 리코가 의뢰 게시판에서 의뢰를 고르고, 함께 갈 동료 두 명을 골라 떠난다. 밀기, 얼리기, 날려 보내기. 데려가는 동료에 따라 쓸 수 있는 수와 공략 방법이 달라진다. 돌아올 때마다 보상과 새 의뢰가 도착하고 길드 홀이 북적이게 된다.',
    path: 'game21/index.html',
    thumbnail: 'assets/thumbs/dareto-iku.webp',
    thumbnailSmall: 'assets/thumbs/dareto-iku-640.webp',
    thumbnailAlt: '「누구와 갈까?」 플레이 화면. 비스듬히 내려다본 해 질 녘 강가 마을. 왼쪽 벼랑 위에서 토비가 폭파하자 큰 바위가 굴러 다리를 건너온 도둑 꼬마 도깨비를 쓰러뜨리고 「×2 한꺼번에 쓰러뜨렸다!」라는 글자가 표시된다. 아래에 리코, 갈드, 토비의 카드와 「폭풍으로 큰 바위가 굴러 두 마리를 쓰러뜨렸다」라는 자막.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-11-28',
    accent: '#e8c860'
  },
  {
    title: '칼날 울림',
    subtitle: '종봉의 결투',
    genre: '3D 무기 격투',
    description: '도·대검·창·쌍검. 무기를 든 전사들이 1대1로 베고 부딪힌다. 가로 베기와 세로 베기를 구분해 쓰고, 안쪽과 바깥으로 돌아들며, 상대의 칼날이 닿기 직전에 가드를 눌러 튕겨낸다. 휘청인 상대에게, 한 베기.',
    path: 'game22/index.html',
    thumbnail: 'assets/thumbs/hanari.webp',
    thumbnailSmall: 'assets/thumbs/hanari-640.webp',
    thumbnailAlt: '「칼날 울림」 플레이 화면. 저녁놀의 성채 돌 무대에서, 홍백 장식의 검사 히바나가 갑옷 기사 가르문트의 대검을 도로 튕겨내고, 칼날이 닿은 지점에 푸르고 흰 섬광과 고리가 퍼진다.',
    controls: '키보드(게임패드 지원)',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-01',
    accent: '#e0505a'
  },
  {
    title: 'REALMFORGE I — TOWN',
    genre: '도시 만들기 시뮬레이션',
    description: '모닥불 하나뿐인 취락에서 왕성이 솟은 거리로. 숲 옆에 나무꾼 오두막, 물가에 어부 오두막, 길가에 집. 놓는 장소에 따라 거리의 일이 달라지고, 생활이 충족된 집은 저절로 개축된다. 코드로 쌓아 올린 미니어처 거리를 빙글 돌려 가며 둘러볼 수 있다.',
    path: 'game23/index.html',
    thumbnail: 'assets/thumbs/realmforge-i-town.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-i-town-640.webp',
    thumbnailAlt: '「REALMFORGE I — TOWN」 플레이 화면. 비스듬히 내려다본 강변의 중세풍 거리. 푸른 지붕의 왕성과 대성당 주변에 집들과 시장, 밭과 풍차, 목장이 펼쳐지고, 위쪽에 자원 표시줄과 아래쪽에 건설 막대가 보인다.',
    controls: '마우스(키보드 병용)',
    ai: 'Claude Fable 5.2',
    createdDate: '2026-12-09',
    accent: '#e8875a'
  },
  {
    title: 'REALMFORGE II — WORLD',
    genre: '도시 개발·도시 간 전략',
    description: '강변 도시 로완에서 이웃 영지의 공사에 도구를 보낸다. 회관이 서면 이번에는 답례 목재가 강을 건너온다. 다섯 영지의 상업적 기회와 세력 관계를 읽고, 내 도시에 「새벽의 대교」를 놓아 보자.',
    path: 'game24/index.html',
    thumbnail: 'assets/thumbs/realmforge-ii-world.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-ii-world-640.webp',
    thumbnailAlt: '다섯 영지의 광역 지도. 각 도시의 이름과 모집 품목, 가도를 가는 상단, 로완의 영지 대장이 그려져 있다.',
    controls: '마우스',
    ai: 'GPT-6.2 Astra',
    createdDate: '2026-12-08',
  },
  {
    title: 'REALMFORGE III — GROWTH',
    genre: '도시 개발·도시 간 전략',
    description: '골짜기의 작은 마을 하르네를 주변 마을과의 교역으로 키운다. 밀을 내면 광산 마을에서 돌이 도착하고, 시장이 서면 구름이 걷혀 새로운 마을이 보인다. 이웃 마을의 공사를 도우면 그 마을이 새로운 물품을 내기 시작하고, 그것이 다시 우리 마을을 키운다.',
    path: 'game25/index.html',
    thumbnail: 'assets/thumbs/realmforge-iii-growth.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-iii-growth-640.webp',
    thumbnailAlt: '「REALMFORGE III — GROWTH」 플레이 화면. 비스듬히 위에서 본 강변 마을. 사람이 모이는 광장 주변에 목조 가옥들과 시장, 분수와 화단이 늘어서 있고 거리를 짐마차가 지나간다. 강가에는 밭, 언덕 위에는 성벽에 둘러싸인 성.',
    controls: '마우스(키보드 병용)',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-09',
    accent: '#7cb45a'
  },
  {
    title: 'REALMFORGE IV — REALMS',
    genre: '교역·외교·전쟁 전략 시뮬레이션',
    description: '만(灣) 가의 작은 항구 마을의 영주가 되어 연안의 제후를 묶는 맹주를 노린다. 엘프, 드워프, 상인 공화국, 북쪽의 변경백. 나라들은 저절로 거래하고 손을 잡고 다툰다. 전쟁이 나면 물품 값이 뛰고 길이 끊긴다. 상단으로 벌 것인가, 사절로 동료를 늘릴 것인가, 병사를 일으킬 것인가.',
    path: 'game26/index.html',
    thumbnail: 'assets/thumbs/realmforge-iv-realms.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-iv-realms-640.webp',
    thumbnailAlt: '「REALMFORGE IV — REALMS」의 지도. 양피지풍 연안 지도에 숲·산·황야·만이 그려져 있고 나라별 색으로 칠해져 있다. 가도에는 상단의 짐마차가 오가고 마을 이름표에는 원하는 물품 표시. 한 마을 주위에는 포위하는 군세의 깃발이 모여 있다.',
    controls: '마우스(키보드 병용)',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-09',
    accent: '#7aa7f0'
  },
  {
    title: 'MAPPA MUNDI ― 1206 유라시아 제왕기',
    genre: '역사 전략 시뮬레이션',
    description: '1206년, 초원에 한 왕이 섰다. 가마쿠라의 무가, 남송, 호라즘, 델리, 베네치아. 유라시아 여러 나라 중 하나를 골라 20년의 세상을 이끈다. 도시에 시설을 짓고, 교역로로 먼 나라의 물품을 모으고, 문화를 배우고, 병사를 일으킨다. 확대하면 마을의 건물과 밭, 길을 가는 상단과 군세가 보인다.',
    path: 'game27/index.html',
    thumbnail: 'assets/thumbs/mappa-mundi-1206.webp',
    thumbnailSmall: 'assets/thumbs/mappa-mundi-1206-640.webp',
    thumbnailAlt: '「MAPPA MUNDI ― 1206 유라시아 제왕기」의 지도. 남송의 도읍 임안 주변에 시설과 밭, 아홉 겹의 탑이 늘어서 있다. 도읍과 도읍을 잇는 길에는 상단의 짐수레가 오가고, 항구에서 바다로 뻗은 항로에는 배가 줄지어 있다. 숲과 호수가 있는 푸른 평야를 국경선이 가로지른다.',
    controls: '마우스(키보드 병용)',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-11',
    accent: '#5fc0a8'
  },
  {
    title: '천하대양 ― 1565 전국과 대항해의 세계',
    genre: '역사 전략 시뮬레이션',
    description: '1565년 봄. 전국의 일본과 대항해 시대의 유라시아가 한 장의 세계 지도에 나란히 놓인다. 오다·시마즈 등의 다이묘, 명, 오스만 제국, 포르투갈에서 한 가문을 골라 성을 공격하고 교역로를 맺고 소국을 거느리며 천하에서 대양 너머로 넓혀 간다. 무장과 군주에게는 한 사람씩 초상이 있다.',
    path: 'game28/index.html',
    thumbnail: 'assets/thumbs/tenka-taiyo-1565.webp',
    thumbnailSmall: 'assets/thumbs/tenka-taiyo-1565-640.webp',
    thumbnailAlt: '「천하대양 ― 1565 전국과 대항해의 세계」의 지도. 오른쪽에 크게 그려진 일본 열도가 다이묘별 색으로 나뉘어 성과 깃발이 늘어서 있다. 왼쪽에는 명의 도시가 늘어선 대륙과 조선 반도, 동중국해 너머로 류큐의 슈리가 보인다.',
    controls: '마우스(키보드 병용)',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-12',
    accent: '#d0603e'
  }
];
