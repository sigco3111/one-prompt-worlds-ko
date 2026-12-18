# ギャラリー登録用の情報 ― しおまち便

`assets/js/games.js` に登録した1件分です。

- 2026-12-18、完成後に依頼を受けて、`assets/js/games.js` の「WORLD 43」の場所（WORLD 42 と 44 のあいだ）に追加し、サムネイルを `assets/thumbs/` に置いた。
- カードの色（accent）は、暗いギャラリーの背景で読みやすいよう、最初の案 `#3a8fb7` から明るい海の青 `#6ec1e4` に変えた。

```js
{
  title: 'しおまち便',
  subtitle: 'ななせの海と灯籠まつり',
  genre: '潮読み航路パズル',
  description: '潮の満ち引きを読んで、島から島へ荷を届ける小舟の配達。いつ出て、どの順に回るか――灯籠まつりまでの五日間。',
  path: 'game43/index.html',
  thumbnail: 'assets/thumbs/game43.webp',
  thumbnailSmall: 'assets/thumbs/game43-640.webp',
  thumbnailAlt: '青い内海に島々が浮かぶ地図に、「しおまち便」の題字が重なるタイトル画面',
  controls: 'マウス / キーボード',
  ai: 'Claude Opus 5.5',
  createdDate: '2026-12-18',
  accent: '#6ec1e4'
}
```

## サムネイル

- 1280×720：`assets/thumbs/game43.webp`
- 640×360：`assets/thumbs/game43-640.webp`
- 元の画像は `game43/thumbs/game43.webp`・`game43/thumbs/game43-640.webp`（`python tools/thumb.py` で作り直せます）。これを `assets/thumbs/` にコピーした。
- 内容：タイトル画面からボタンと注意書きを除いたもの（題字・島々・渦・航路の点線）。ネタバレになる要素は含みません。
