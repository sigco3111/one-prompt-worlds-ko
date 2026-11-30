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
    version: '0.6',
    updatedDate: '2026-11-29',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond2/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond2.webp',
    thumbnailSmall: 'assets/thumbs/beyond2-640.webp',
    thumbnailAlt: '「GUILDWARD」 타이틀 화면. 노을 진 언덕에 떠 있는 작은 고지에 척후 리코, 중전사 갈드, 얼음 술사 세나와 짐마차가 서 있고, 오른쪽 위에서 금빛 바람개비가 돌고 있다.',
    controls: '마우스',
    ai: 'Claude Opus 5.5',
    accent: '#e8c860'
  }
];
