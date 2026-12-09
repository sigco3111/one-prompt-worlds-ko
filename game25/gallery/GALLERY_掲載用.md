# ギャラリー掲載用（REALMFORGE III — GROWTH）

2026-12-09 に、下の1件と画像2枚を共有ギャラリー（`assets/js/games.js`・`assets/thumbs/`）に掲載しました。ここはその材料の控えです。紹介文と画像にネタバレ（谷の先で待っているもの・城の最後の段）は入れていません。

## 画像

| ファイル | 大きさ | 内容 |
| --- | --- | --- |
| `realmforge-iii-growth.webp` | 1280×720 | 一覧の大きな画像（育った街と丘の城） |
| `realmforge-iii-growth-640.webp` | 640×360 | 一覧の小さな画像 |
| `shot_1_town.webp` | 1280×720 | 街の広場と川ぞいの畑 |
| `shot_2_city.webp` | 1280×720 | 北の鉱山町ドルムンド |
| `shot_3_night.webp` | 1280×720 | 夜の灯り |

掲載するときは、上の2つを `assets/thumbs/` にコピーします。画像は `tools/browser/thumb.py` で撮りなおせます（表示を消した「眺めるモード」で撮影）。

## `assets/js/games.js` に足す1件

```js
  {
    title: 'REALMFORGE III — GROWTH',
    genre: '都市開発・都市間戦略',
    description: '谷の小村ハルネを、まわりの都市との交易で育てる。麦を送れば鉱山町から石が届き、市場が建つと雲が晴れて新しい町が見えてくる。隣町の普請を手伝えば、その町が新しい品を出しはじめ、それがまたこちらの街を育てる。',
    path: 'game25/index.html',
    thumbnail: 'assets/thumbs/realmforge-iii-growth.webp',
    thumbnailSmall: 'assets/thumbs/realmforge-iii-growth-640.webp',
    thumbnailAlt: '「REALMFORGE III — GROWTH」のプレイ画面。斜め上から見た 川辺の街。人の集まる広場のまわりに 木組みの家並みと市場、噴水と花壇が並び、通りを荷馬車が行く。川ぞいには畑、丘の上には 城壁に囲まれた城。',
    controls: 'マウス（キーボード併用）',
    ai: 'Claude Opus 5.5',
    createdDate: '2026-12-09',
    accent: '#7cb45a'
  },
```

## ひとことの紹介（ほかの場所で使うとき）

谷の小さな村を、まわりの都市との交易で育てる中世ファンタジーの街づくり。相手の町の普請を手伝うと、その町が育ち、こちらの街も育つ。
