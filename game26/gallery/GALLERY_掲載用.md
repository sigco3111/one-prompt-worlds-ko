# ギャラリー掲載用（REALMFORGE IV — REALMS）

共有ギャラリー（`assets/js/games.js`・`assets/thumbs/`）に掲載済み（2026-12-10）。ここはその材料の控えです。紹介文と画像にネタバレ（結末の中身・勝ち方の数値）は入れていません。

## 画像

| ファイル | 大きさ | 内容 |
| --- | --- | --- |
| `realmforge-iv-realms.webp` | 1280×720 | 一覧の大きな画像（表示を消した湾岸の地図。国ごとの色、街道を行く隊商、包囲された町） |
| `realmforge-iv-realms-640.webp` | 640×360 | 一覧の小さな画像 |
| `shot_1_play.webp` | 1280×720 | 遊んでいるときの画面（上の帯・勢力圏・道しるべ・便り） |
| `shot_2_city.webp` | 1280×720 | リーヴェルの札（暮らし・建物・兵・交易路） |

上の2つを `assets/thumbs/` にコピーして掲載しました。画像は `tools/browser/thumb.py` で撮りなおせます（自動プレイの途中の保存を読みこんで撮影）。

## `assets/js/games.js` に足した1件

```js
  {
    title: 'REALMFORGE IV — REALMS',
    genre: '交易・外交・戦の戦略シミュレーション',
    description: '湾のほとりの小さな港村の領主となり、湾岸の諸侯を束ねる盟主をめざす。エルフ、ドワーフ、商人共和国、北の辺境伯。国々はひとりでに商い、手を結び、争う。戦が起きれば品の値が跳ね、道が断たれる。隊商で稼ぐか、使者で仲間を増やすか、兵を挙げるか。',
    path: 'game26/index.html',
    thumbnail: 'assets/thumbs/realmforge-iv-realms.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-iv-realms-640.webp',
    thumbnailAlt: '「REALMFORGE IV — REALMS」の地図。羊皮紙ふうの湾岸の地図に、森・山・荒野・湾が描かれ、国ごとの色で塗り分けられている。街道には隊商の荷馬車が行き交い、町の名札には欲しい品の印。ひとつの町のまわりには、包囲する軍勢の旗が集まっている。',
    controls: 'マウス（キーボード併用）',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-09',
    accent: '#7aa7f0'
  },
```

## ひとことの紹介（ほかの場所で使うとき）

ひとりでに商い、手を結び、争う国々のあいだで、小さな港村を湾岸の盟主へ。交易・外交・戦がつながった、地図の上の戦略シミュレーション。
