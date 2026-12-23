/*
 * ONE PROMPT WORLDS — BEYOND ONE PROMPT の作品リスト（改修版）
 *
 * WORLDS（games.js）の原型は、1回の指示文で出力されたまま残します。
 * 改修したくなったら、原型のフォルダ（例: game3/）を beyondN/ にコピーし、そちらを直していきます。
 *
 * 作品を増やすときは、この配列の末尾にオブジェクトを1つ追加するだけです。
 *   - フォルダ名は beyond1/ beyond2/ … の着手順の連番にします（原型の番号とはそろえない）。
 *     カードの「BEYOND 01」などの番号は、フォルダ名の数字から自動で付きます。
 *   - status が 'released' の作品は「完成」、それ以外は「開発中」の欄に並びます。
 *   - basedOn に原型のフォルダ名を書くと、WORLDS 側の原型カードに案内バッジが付きます。
 *   - パスはすべて beyond.html からの相対パスで書きます（先頭に / を付けない）。
 *   - サムネイルは 16:9 の実際のゲーム画面。1280×720 と 640×360 の2枚を用意します。
 *
 * 項目
 *   title          作品名（必須）
 *   subtitle       副題（任意）
 *   genre          ジャンル
 *   description    1〜2行の紹介文（ネタバレは書かない）
 *   path           ゲームの起動ページ（例: 'beyond1/index.html'）
 *   basedOn        原型のフォルダ名の配列（例: ['game3']。複数の原型をまとめた場合は複数書く）
 *   status         'dev'（開発中）または 'released'（完成）
 *   version        バージョン（例: '0.1'。完成で '1.0'）
 *   updatedDate    最終更新日（YYYY-MM-DD 形式）
 *   changelog      更新履歴のURL（任意。例: GitHub 上の beyond1/CHANGELOG.md）
 *   thumbnail      サムネイル 1280×720
 *   thumbnailSmall サムネイル 640×360（任意。なければ thumbnail を使う）
 *   thumbnailAlt   画像の代替テキスト（任意）
 *   controls       主な操作（例: 'マウス'）
 *   ai             制作AI
 *   accent         カードのアクセント色
 *
 * 例
 *   {
 *     title: '作品名',
 *     genre: 'ジャンル',
 *     description: '1〜2行の紹介文（ネタバレは書かない）',
 *     path: 'beyond1/index.html',
 *     basedOn: ['game3'],
 *     status: 'dev',
 *     version: '0.1',
 *     updatedDate: '2026-11-20',
 *     changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond1/CHANGELOG.md',
 *     thumbnail: 'assets/thumbs/beyond1.webp',
 *     thumbnailSmall: 'assets/thumbs/beyond1-640.webp',
 *     controls: '마우스',
 *     ai: 'Claude Opus 5.5',
 *     accent: '#ffb85c'
 *   }
 */
window.OPW_BEYOND = [
  {
    title: '주사위 질주 천하',
    subtitle: '전국 주사위판 전국판',
    genre: '주사위 행군·전국 영토 쟁탈',
    description: '에이로쿠 3년, 오우에서 규슈까지 여든다섯 나라에 쉰아홉 다이묘 가문이 북적인다. 주사위 눈을 군세에 나눠 주고, 진군시킬지 성에서 징병·개간·축성을 명할지 정한다. 10년마다의 마디를 늘려 가며 천하통일을 노린다.',
    path: 'beyond1/index.html',
    basedOn: ['game15'],
    status: 'dev',
    version: '0.5',
    updatedDate: '2026-11-22',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond1/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond1.webp',
    thumbnailSmall: 'assets/thumbs/beyond1-640.webp',
    thumbnailAlt: '세토 내해를 사이에 두고 주고쿠·시코쿠의 성과 군세가 늘어서 있다. 모리 가문이 아키의 군세에 주사위 두 개를 배정했고, 진군할 수 있는 칸이 하늘색으로 빛나고 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    accent: '#e3b955'
  },
  {
    title: 'GUILDWARD',
    genre: '길드 RPG·쿼터뷰 공략',
    description: '언덕 마을 카자미의 모험가 길드 「바람개비」. 막 정식 모험가가 된 소년 척후 리코가 의뢰 게시판에서 의뢰를 고르고, 함께 갈 동료 두 명을 골라 떠난다. 밀기, 얼리기, 날려 보내기. 데려가는 동료에 따라 공략의 길이 달라진다. 실력 시험의 징표를 모으고, 동료에게 부적을 들려 주고, 끝낸 의뢰에도 다른 두 명으로 다시 도전할 수 있다. 제1장을 마치면 눈 덮인 고개를 넘는 제2장으로. 고개의 의뢰를 끝내면 동료의 도구도 한 단계 더 단련된다. 제2장은 고개 정상에서 한 매듭을 짓는다. 겹쳐 보이는 상대는 F 키로 골라 선택할 수 있다.',
    path: 'beyond2/index.html',
    basedOn: ['game21'],
    status: 'dev',
    version: '0.8',
    updatedDate: '2026-12-04',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond2/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond2.webp',
    thumbnailSmall: 'assets/thumbs/beyond2-640.webp',
    thumbnailAlt: '「GUILDWARD」 타이틀 화면. 노을 진 언덕에 떠 있는 작은 고지에 척후 리코, 중전사 갈드, 얼음 술사 세나와 짐마차가 서 있고, 오른쪽 위에서 금빛 바람개비가 돌고 있다.',
    controls: '마우스',
    ai: 'Claude Fable 5.2·Claude Opus 5.5·Codex',
    accent: '#e8c860'
  },
  {
    title: 'LUMEN REEL Beyond',
    subtitle: '도는 등대와 세 바닷길',
    genre: '릴 구축 퍼즐',
    description: '세 개의 렌즈 창을 가진 등대의 황동과 유리 광학 장치를 다룬다. 릴의 눈이 그대로 빛의 경로가 되어 세 줄기의 평행한 빛이 밤바다의 배를 항구로 이끈다. 조사 전에는 창에 늘어선 거울을 돌려 빛의 방향을 바꿀 수 있다. 새벽의 공방에서는 모은 부품을 자유롭게 조합하고 광학 실험실에서 시험 조사해 확인할 수 있다. 다섯 개의 장·총 20밤의 이야기는 한 수마다 자동 저장되어 조금씩 이어서 플레이할 수 있다. 스마트폰 세로 화면에 대응.',
    path: 'beyond3/index.html',
    basedOn: ['game4'],
    status: 'dev',
    version: '0.4.1',
    updatedDate: '2026-12-05',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond3/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond3.webp',
    thumbnailSmall: 'assets/thumbs/beyond3-640.webp',
    thumbnailAlt: '「LUMEN REEL Beyond」 플레이 화면. 왼쪽 황동 광학 장치에서 붉고 흰 등대의 세 렌즈 창을 지나 세 줄기의 평행한 빛이 달빛 바다의 배로 뻗어 있다.',
    controls: '터치·마우스·키보드',
    ai: 'Claude Opus 5.5',
    accent: '#ffc94d'
  },
  {
    title: '그림자를 꿰매는 소녀',
    subtitle: 'SHADOW STITCH',
    genre: '턴제 판타지 퍼즐',
    description: '그림자가 없는 소녀 리라가 금바늘로 적의 그림자를 발밑에 꿰맵니다. 적은 잠시 멈추고 리라는 그 기술을 한 번 빌려 쓸 수 있습니다. 검은 고양이 녹스와 함께 왕성을 향하는 4장 30스테이지의 여행입니다.',
    path: 'beyond6/index.html',
    basedOn: ['game46'],
    status: 'released',
    version: '1.2.1',
    updatedDate: '2026-12-22',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond6/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond6.webp',
    thumbnailSmall: 'assets/thumbs/beyond6-640.webp',
    thumbnailAlt: '한국어 제목 화면. 검은 달 앞에서 금바늘을 든 리라와 검은 고양이 녹스를 빛나는 실이 감쌉니다.',
    controls: '터치·마우스·키보드',
    ai: 'GPT-6.3 Astra',
    accent: '#89ffea'
  }
];
