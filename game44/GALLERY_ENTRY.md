# WORLDS 登録用情報

WORLD 44 として `assets/js/games.js` に登録しました。サムネイルは作品フォルダに置き、リポジトリのルートから見た相対パスを使用しています。

```js
{
  title: '鈴狐夜行',
  genre: '和風ターン制ピンボール',
  description: '月夜を駆ける白狐を弾き、妖怪たちから夜道の灯を取り戻そう。狙いを少し変えるだけで、一撃が鮮やかな連撃に。',
  path: 'game44/index.html',
  thumbnail: 'game44/game44.webp',
  thumbnailSmall: 'game44/game44-640.webp',
  thumbnailAlt: '満月と紅葉を背に、金の鈴をつけた三尾の白狐が夜の町を跳ぶ『鈴狐夜行』のタイトル画面。',
  controls: 'マウス（キーボード補助）',
  ai: 'GPT-6.3 Astra',
  createdDate: '2026-12-17',
  accent: '#ffd983'
}
```

画像は実際のタイトル画面の同一フレームをCanvasから書き出したWebPです。大は1280×720、小は640×360です。再出力には新規状態でタイトルの登場演出が落ち着いた後、ゲームのCanvasを各サイズの別のCanvasへ `drawImage` し、`toDataURL('image/webp', 0.95)` を使います。描画元は `art.js` と `game.js` にあります。
