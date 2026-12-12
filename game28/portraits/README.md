# 肖像画（portraits/）

『天下大洋 ― 1565 戦国と大航海の世界』の人物肖像です。すべて生成器（`tools/portraits/gen.js`）が書き出した SVG で、画像の埋め込みや外部画像は使っていません（パス・図形・グラデーションだけのベクター）。

- 人物ごとに1ファイル：`<人物ID>.svg`（`js/data_people_jp.js` と `js/data_people_world.js` の全員、370人）
- 汎用肖像：`_gen_<様式>_<1|2>.svg`（様式ごとに2種。専用の肖像がない人物の代わりに使う）
- 大きさ：`viewBox="0 0 200 250"`（幅200・高さ250、縦長の胸像）。背景は落ち着いた色のグラデーションで、枠はありません。
- 1ファイルはおよそ13〜25KB（全466ファイルで約9.2MB）です。25KB を超えそうな肖像は、生成器が髪・髭・毛皮の描線を減らして描き直します。
- 参考にした肖像画と、創作で補った部分は `SOURCES_portraits.md` にまとめています。

## 描き方

16世紀の油彩・絹本の肖像画をまねた、統一した画風で描いています。

- 細い焦げ茶の輪郭線、左上からの光、半透明の影とやわらかいグラデーション
- 目（上まぶた・虹彩・瞳・ハイライト・下まぶた）、毛流れのある眉、陰影のある鼻、唇、耳、首、衣のひだ
- 顔は人物IDから決まる乱数で作るので、同じ顔の使い回しはありません。輪郭・あご・頬骨・目・眉・鼻・口・表情・年齢によるしわやたるみ・白髪・髭の型・肌の色が人物ごとに変わります。
- 重点人物（旗 `k`）などは、肖像画や伝記の記述に合わせて `tools/portraits/lib/overrides.js` で個別に調整しています。

## 描いた年齢

- 原則として 1565年の年齢で描きます（1565 − 生年）。
- 1565年に15歳未満の人物は、登場する年の年齢で描きます。登場年が 0 のときは「生年＋15」の年（＝15歳）とします。
- 旗 `c`（幼少）の人物は、1565年の子どもの姿で描きます。
- 登場年が1565年より後の人物（李舜臣・申砬・ナレースワン・アブドゥルマリク・ウォルシンガム・イェルマーク）は、その年の年齢で描きます。

描いた年齢は下の対応表の「描いた年齢」の列にあります。

## 様式キー

データの「肖像様式」の列で、衣装・被り物・背景の色調と、顔立ちの傾向（肌・目・鼻・髪の色など）が決まります。旗 `f`（女性）の人物は、その様式に女性用（末尾 `f`）があればそちらを使います。

| キー | 文化圏・身分 | 衣装と被り物 |
|---|---|---|
| `jp` | 日本の武家 | 肩衣（または直垂と烏帽子）、月代と髷、家紋 |
| `jpmonk` | 日本の僧・入道 | 剃髪、法衣と袈裟、頭巾（宗匠頭巾・大黒頭巾・行人包）のことも |
| `jpmer` | 日本の商人・茶人 | 十徳、宗匠頭巾や利休帽 |
| `ry` | 琉球 | 鉢巻（王は皮弁冠）、龍の丸文 |
| `cnemp` | 明の皇帝 | 翼善冠、黄色の龍袍 |
| `cn` | 明の文官 | 烏紗帽、補子（鶴など）のついた円領袍 |
| `cnmil` | 明の武官 | 甲冑と兜、または獅子の補子 |
| `krking` | 朝鮮の王 | 翼善冠、龍の補 |
| `kr` | 朝鮮の文官・学者 | 笠（カッ）、年配は幅巾、道袍 |
| `krmil` | 朝鮮の武官 | 羽根飾りの笠、赤い袖 |
| `vnemp` / `vn` | 大越の皇帝・官人 | 冠と袍 |
| `mn` / `mnf` | モンゴルの男・女 | 毛皮のふちの帽子とデール。女性は高い帽子と珊瑚・銀の飾り |
| `st` | 中央アジア・草原 | 毛皮帽・ターバン・クリミアの帽子など所属で変わる |
| `ot` | オスマン帝国 | 大きな白いターバン（スルタンは羽根飾り、大臣は筒形）、錦の長衣と毛皮 |
| `pe` / `pef` | サファヴィー朝 | キズィルバシュの赤い心棒のターバン。女性はヴェールと宝石の額飾り |
| `ar` | マグリブ・アラブ | 白いターバンとブルヌス（頭巾つきの外套） |
| `ka` | ジョージア | 毛皮のふちの帽子と胸飾りの紐 |
| `inmu` / `inmuf` | インドのムスリム宮廷（ムガル・デカン） | ムガルの傾いたターバン（デカンは平たいターバン）、ジャーマ、真珠。女性はヴェール |
| `inhi` | インドのヒンドゥー王侯 | ラージプートのターバン、額の印、耳飾り。ヴィジャヤナガルは高い帽子 |
| `bu` | タウングー朝ビルマ | 王は尖塔形の冠と肩飾り、ほかはガウンバウン（頭布） |
| `th` / `thmonk` | アユタヤ・ラーンサーン、上座仏教の僧 | 尖塔形の冠や帽子／剃髪と黄衣 |
| `ms` | 東南アジアの島々（アチェ・バンテンなど） | 頭布・帽子、クリス |
| `af` | ソンガイ | 白いターバンとブーブー（刺繍のある長衣） |
| `eues` / `eupt` | スペイン／ポルトガル | 黒い胴衣と小さな襞襟、ゴーラ帽、甲冑のことも、騎士団の記章 |
| `euit` | イタリア諸国 | 胴衣と長衣、ボンネット |
| `euvn` | ヴェネツィア・ジェノヴァの統領 | 角帽（コルノ）と白貂のケープ／赤い帽子 |
| `eude` / `eusw` | 神聖ローマ帝国・ネーデルラント／北欧 | 胴衣、つばの広いバレット帽、毛皮の襟の長衣 |
| `euen` / `euenf` | イングランド | 胴衣と襞襟／女性はフレンチフード・真珠・宝石の縁取り |
| `eusc` / `euscf` | スコットランド | 胴衣と襞襟／女性はハート形の頭飾り（アティフェ） |
| `eufr` / `eufrf` | フランス | 羽根飾りのトーク帽／女性は黒い喪服と白い寡婦帽 |
| `eupl` / `euplf` | ポーランド・リトアニア | ジュパンと毛皮の帽子（コウパク）／女性は金の網の頭巾 |
| `euhu` | ハンガリー | 飾り紐のドルマンと白鷺の羽根のカルパク帽 |
| `euru` / `euruts` | ロシアの貴族／ツァーリ | 高い毛皮帽と立ち襟のカフタン／モノマフの帽子とバルミ（肩の大襟） |
| `eucleric` / `eupope` | 枢機卿・聖職者／教皇 | 赤いモゼッタとビレッタ／カマウロと白貂 |
| `euknight` | マルタ騎士団 | 甲冑の上に白い八端十字の黒衣 |

## 生成のしかた

リポジトリの `game28/` で実行します（Node.js が必要。外部パッケージは使いません）。

```sh
node tools/portraits/gen.js                          # 全員分と汎用肖像を portraits/ に書き出し、この README の対応表も作り直す
node tools/portraits/gen.js --only nobunaga,elizabeth # 指定した人物だけ
node tools/portraits/gen.js --generic                # 汎用肖像だけ
node tools/portraits/gen.js --out <フォルダ>          # 別の場所に書き出す（確認用）
node tools/portraits/gen.js --force                  # 手描きとみなしたファイルも上書きする
node tools/portraits/gen.js --readme                 # README の対応表だけ作り直す
```

同じデータからは毎回同じ SVG ができます（乱数の種は人物ID）。データに人物を足したら、もう一度実行してください。

確認用の一覧画像（コンタクトシート）は、Python と Playwright（Edge）があれば作れます。

```sh
python tools/portraits/sheet.py <出力.png> [--dir portraits] [--ids a,b,c] [--glob "_gen_*"] [--cols 10] [--w 120]
```

### ファイルの中身について

- 先頭の `<!-- gen:tenka-portrait -->` は生成器が書いた印です。
- SVG の中の id（グラデーションなど）には人物ごとに違う接頭辞（`qA…`）が付いています。複数の肖像を同じ HTML の中に直接埋め込んでも衝突しません。
- 線の共通の書式は `<style>` の `.tdL`・`.tdK` にまとめています（内容はどのファイルも同じ）。

## 手描きの肖像への差し替え

描き直した肖像を生成器で上書きされないようにする方法は3つあります（上ほど優先）。

1. `portraits/manual/<人物ID>.svg` に置く。生成器はそのファイルを `portraits/<人物ID>.svg` に複写し、生成はしません。いちばん確実です。
2. `tools/portraits/keep.json` に人物IDを並べる（例：`["nobunaga", "elizabeth"]`）。生成器はそのファイルに触れません。
3. `portraits/<人物ID>.svg` を直接書き換えて、先頭の `<!-- gen:tenka-portrait -->` を消す。印のないファイルは手描きとみなして上書きしません（`--force` を付けたときだけ上書きします）。

差し替える絵も同じ `viewBox="0 0 200 250"`（縦長の胸像）にしてください。複数の肖像を同じページに埋め込む場合は、SVG の中の id がほかのファイルと重ならないようにしてください。

## 対応表

<!-- TABLE:BEGIN -->
| ID | 名前 | 所属 | 様式 | 描いた年齢 | 旗 | ファイル |
|---|---|---|---|---|---|---|
| `nobunaga` | 織田信長 | oda | jp | 31 | k | `nobunaga.svg` |
| `katsuie` | 柴田勝家 | oda | jp | 43 |  | `katsuie.svg` |
| `nagahide` | 丹羽長秀 | oda | jp | 30 |  | `nagahide.svg` |
| `hideyoshi` | 木下秀吉 | oda | jp | 28 |  | `hideyoshi.svg` |
| `kazumasu` | 滝川一益 | oda | jp | 40 |  | `kazumasu.svg` |
| `nobumori` | 佐久間信盛 | oda | jp | 37 |  | `nobumori.svg` |
| `toshiie` | 前田利家 | oda | jp | 27 |  | `toshiie.svg` |
| `tsuneoki` | 池田恒興 | oda | jp | 29 |  | `tsuneoki.svg` |
| `yoshinari` | 森可成 | oda | jp | 42 |  | `yoshinari.svg` |
| `koroku` | 蜂須賀正勝 | oda | jp | 39 |  | `koroku.svg` |
| `nobutada` | 織田信忠 | oda | jp | 15 |  | `nobutada.svg` |
| `tatsuoki` | 斎藤龍興 | saito | jp | 17 |  | `tatsuoki.svg` |
| `ittetsu` | 稲葉良通 | saito | jp | 50 | m | `ittetsu.svg` |
| `morinari` | 安藤守就 | saito | jp | 62 |  | `morinari.svg` |
| `bokuzen` | 氏家直元 | saito | jp | 53 |  | `bokuzen.svg` |
| `hanbei` | 竹中重治 | saito | jp | 21 |  | `hanbei.svg` |
| `ieyasu` | 松平家康 | matsudaira | jp | 22 | k | `ieyasu.svg` |
| `tadatsugu` | 酒井忠次 | matsudaira | jp | 38 |  | `tadatsugu.svg` |
| `kazumasa` | 石川数正 | matsudaira | jp | 32 |  | `kazumasa.svg` |
| `tadakatsu` | 本多忠勝 | matsudaira | jp | 17 |  | `tadakatsu.svg` |
| `yasumasa` | 榊原康政 | matsudaira | jp | 17 |  | `yasumasa.svg` |
| `mototada` | 鳥居元忠 | matsudaira | jp | 26 |  | `mototada.svg` |
| `nobuyasu` | 松平信康 | matsudaira | jp | 15 |  | `nobuyasu.svg` |
| `ujizane` | 今川氏真 | imagawa | jp | 27 |  | `ujizane.svg` |
| `yasutomo` | 朝比奈泰朝 | imagawa | jp | 27 |  | `yasutomo.svg` |
| `motonobu` | 岡部元信 | imagawa | jp | 35 |  | `motonobu.svg` |
| `shingen` | 武田信玄 | takeda | jpmonk | 44 | k | `shingen.svg` |
| `masakage` | 山県昌景 | takeda | jp | 36 |  | `masakage.svg` |
| `nobuharu` | 馬場信春 | takeda | jp | 50 |  | `nobuharu.svg` |
| `masanobu` | 高坂昌信 | takeda | jp | 38 |  | `masanobu.svg` |
| `masatoyo` | 内藤昌豊 | takeda | jp | 43 |  | `masatoyo.svg` |
| `katsuyori` | 武田勝頼 | takeda | jp | 19 |  | `katsuyori.svg` |
| `yukitaka` | 真田幸隆 | takeda | jpmonk | 52 | m | `yukitaka.svg` |
| `masayuki` | 真田昌幸 | takeda | jp | 18 |  | `masayuki.svg` |
| `torashige` | 秋山虎繁 | takeda | jp | 38 |  | `torashige.svg` |
| `kenshin` | 上杉謙信 | uesugi | jpmonk | 35 | k | `kenshin.svg` |
| `kagetsuna` | 直江景綱 | uesugi | jp | 56 |  | `kagetsuna.svg` |
| `kageie` | 柿崎景家 | uesugi | jp | 52 |  | `kageie.svg` |
| `shigenaga` | 本庄繁長 | uesugi | jp | 25 |  | `shigenaga.svg` |
| `asanobu` | 斎藤朝信 | uesugi | jp | 38 |  | `asanobu.svg` |
| `kagemochi` | 甘粕景持 | uesugi | jp | 35 |  | `kagemochi.svg` |
| `kagekatsu` | 上杉景勝 | uesugi | jp | 15 |  | `kagekatsu.svg` |
| `kanetsugu` | 直江兼続 | uesugi | jp | 15 |  | `kanetsugu.svg` |
| `ujimasa` | 北条氏政 | hojo | jp | 27 |  | `ujimasa.svg` |
| `ujiyasu` | 北条氏康 | hojo | jp | 50 |  | `ujiyasu.svg` |
| `tsunashige` | 北条綱成 | hojo | jp | 50 |  | `tsunashige.svg` |
| `ujiteru` | 北条氏照 | hojo | jp | 25 |  | `ujiteru.svg` |
| `ujikuni` | 北条氏邦 | hojo | jp | 24 |  | `ujikuni.svg` |
| `ujinao` | 北条氏直 | hojo | jp | 15 |  | `ujinao.svg` |
| `motonari` | 毛利元就 | mori | jp | 68 | k | `motonari.svg` |
| `terumoto` | 毛利輝元 | mori | jp | 15 |  | `terumoto.svg` |
| `motoharu` | 吉川元春 | mori | jp | 35 |  | `motoharu.svg` |
| `takakage` | 小早川隆景 | mori | jp | 32 |  | `takakage.svg` |
| `takeyoshi` | 村上武吉 | mori | jp | 32 |  | `takeyoshi.svg` |
| `takaie` | 宍戸隆家 | mori | jp | 47 |  | `takaie.svg` |
| `yoshihisa_a` | 尼子義久 | amago | jp | 25 |  | `yoshihisa_a.svg` |
| `yukimori` | 山中幸盛 | amago | jp | 20 |  | `yukimori.svg` |
| `hisatsuna` | 立原久綱 | amago | jp | 34 |  | `hisatsuna.svg` |
| `munekage` | 浦上宗景 | urakami | jp | 45 |  | `munekage.svg` |
| `naoie` | 宇喜多直家 | urakami | jp | 36 |  | `naoie.svg` |
| `suketoyo` | 山名祐豊 | yamana | jp | 54 |  | `suketoyo.svg` |
| `toyokuni` | 山名豊国 | yamana | jp | 17 |  | `toyokuni.svg` |
| `yoshitsugu` | 三好義継 | miyoshi | jp | 16 |  | `yoshitsugu.svg` |
| `hisahide` | 松永久秀 | miyoshi | jp | 57 |  | `hisahide.svg` |
| `nagayasu` | 三好長逸 | miyoshi | jp | 50 |  | `nagayasu.svg` |
| `masayasu` | 三好政康 | miyoshi | jp | 37 |  | `masayasu.svg` |
| `nagafusa` | 篠原長房 | miyoshi | jp | 35 |  | `nagafusa.svg` |
| `yoshiteru` | 足利義輝 | ashikaga | jp | 29 |  | `yoshiteru.svg` |
| `yoshiaki` | 足利義昭 | ashikaga | jpmonk | 28 |  | `yoshiaki.svg` |
| `fujitaka` | 細川藤孝 | ashikaga | jp | 31 |  | `fujitaka.svg` |
| `kennyo` | 顕如 | honganji | jpmonk | 22 | m | `kennyo.svg` |
| `yorirenn` | 下間頼廉 | honganji | jpmonk | 28 | m | `yorirenn.svg` |
| `yoriteru` | 下間頼照 | honganji | jpmonk | 49 | m | `yoriteru.svg` |
| `kyonyo` | 教如 | honganji | jpmonk | 15 | m | `kyonyo.svg` |
| `nagamasa` | 浅井長政 | asai | jp | 20 |  | `nagamasa.svg` |
| `kazumasa_i` | 磯野員昌 | asai | jp | 42 |  | `kazumasa_i.svg` |
| `naotsune` | 遠藤直経 | asai | jp | 34 |  | `naotsune.svg` |
| `hisamasa` | 浅井久政 | asai | jp | 39 |  | `hisamasa.svg` |
| `takatora` | 藤堂高虎 | asai | jp | 15 |  | `takatora.svg` |
| `yoshikage` | 朝倉義景 | asakura | jp | 32 |  | `yoshikage.svg` |
| `kageakira` | 朝倉景鏡 | asakura | jp | 40 |  | `kageakira.svg` |
| `naotaka` | 真柄直隆 | asakura | jp | 29 |  | `naotaka.svg` |
| `mitsuhide` | 明智光秀 | asakura | jp | 37 |  | `mitsuhide.svg` |
| `yoshiie` | 山崎吉家 | asakura | jp | 45 |  | `yoshiie.svg` |
| `yoshiharu` | 六角義治 | rokkaku | jp | 20 |  | `yoshiharu.svg` |
| `yoshikata` | 六角義賢 | rokkaku | jpmonk | 44 | m | `yoshikata.svg` |
| `katahide` | 蒲生賢秀 | rokkaku | jp | 31 |  | `katahide.svg` |
| `ujisato` | 蒲生氏郷 | rokkaku | jp | 15 |  | `ujisato.svg` |
| `tomonori` | 北畠具教 | kitabatake | jp | 37 |  | `tomonori.svg` |
| `tomofusa` | 北畠具房 | kitabatake | jp | 18 |  | `tomofusa.svg` |
| `yoshitaka_k` | 九鬼嘉隆 | kitabatake | jp | 23 |  | `yoshitaka_k.svg` |
| `yoshishige` | 佐竹義重 | satake | jp | 18 |  | `yoshishige.svg` |
| `akitame` | 和田昭為 | satake | jp | 33 |  | `akitame.svg` |
| `sukemasa` | 太田資正 | satake | jpmonk | 43 | m | `sukemasa.svg` |
| `ujimoto` | 真壁氏幹 | satake | jp | 15 |  | `ujimoto.svg` |
| `yoshinobu_s` | 佐竹義宣 | satake | jp | 15 |  | `yoshinobu_s.svg` |
| `yoshihiro_s` | 里見義弘 | satomi | jp | 35 |  | `yoshihiro_s.svg` |
| `yoshitaka_s` | 里見義堯 | satomi | jpmonk | 58 | m | `yoshitaka_s.svg` |
| `noritoki` | 正木憲時 | satomi | jp | 20 |  | `noritoki.svg` |
| `terumune` | 伊達輝宗 | date | jp | 21 |  | `terumune.svg` |
| `motonobu_e` | 遠藤基信 | date | jp | 33 |  | `motonobu_e.svg` |
| `yoshinao_o` | 鬼庭良直 | date | jpmonk | 52 | m | `yoshinao_o.svg` |
| `harumune` | 伊達晴宗 | date | jp | 46 |  | `harumune.svg` |
| `masamune` | 伊達政宗 | date | jp | 15 |  | `masamune.svg` |
| `kagetsuna_k` | 片倉景綱 | date | jp | 15 |  | `kagetsuna_k.svg` |
| `shigezane` | 伊達成実 | date | jp | 15 |  | `shigezane.svg` |
| `yoshimori` | 最上義守 | mogami | jpmonk | 44 | m | `yoshimori.svg` |
| `yoshiaki_m` | 最上義光 | mogami | jp | 19 |  | `yoshiaki_m.svg` |
| `morimune` | 氏家守棟 | mogami | jp | 40 |  | `morimune.svg` |
| `moriuji` | 蘆名盛氏 | ashina | jpmonk | 44 | m | `moriuji.svg` |
| `moriharu` | 蘆名盛興 | ashina | jp | 18 |  | `moriharu.svg` |
| `morikiyo` | 金上盛備 | ashina | jp | 38 |  | `morikiyo.svg` |
| `harumasa` | 南部晴政 | nanbu | jp | 48 |  | `harumasa.svg` |
| `nobunao` | 南部信直 | nanbu | jp | 19 |  | `nobunao.svg` |
| `masazane` | 九戸政実 | nanbu | jp | 29 |  | `masazane.svg` |
| `takahisa` | 島津貴久 | shimazu | jp | 51 |  | `takahisa.svg` |
| `yoshihisa` | 島津義久 | shimazu | jp | 32 |  | `yoshihisa.svg` |
| `yoshihiro` | 島津義弘 | shimazu | jp | 30 |  | `yoshihiro.svg` |
| `toshihisa` | 島津歳久 | shimazu | jp | 28 |  | `toshihisa.svg` |
| `iehisa` | 島津家久 | shimazu | jp | 18 |  | `iehisa.svg` |
| `tadamune` | 伊集院忠棟 | shimazu | jp | 24 |  | `tadamune.svg` |
| `yoshisuke` | 伊東義祐 | ito | jpmonk | 53 | m | `yoshisuke.svg` |
| `suketaka` | 伊東祐兵 | ito | jp | 15 |  | `suketaka.svg` |
| `sorin` | 大友宗麟 | otomo | jpmonk | 35 | m | `sorin.svg` |
| `dosetsu` | 戸次鑑連 | otomo | jp | 52 |  | `dosetsu.svg` |
| `shoun` | 高橋鎮種 | otomo | jp | 17 |  | `shoun.svg` |
| `akisumi` | 臼杵鑑速 | otomo | jp | 55 |  | `akisumi.svg` |
| `akitada` | 吉弘鑑理 | otomo | jp | 50 |  | `akitada.svg` |
| `yoshimune` | 大友義統 | otomo | jp | 15 |  | `yoshimune.svg` |
| `takanobu` | 龍造寺隆信 | ryuzoji | jp | 36 |  | `takanobu.svg` |
| `naoshige` | 鍋島直茂 | ryuzoji | jp | 27 |  | `naoshige.svg` |
| `nobukatsu` | 成松信勝 | ryuzoji | jp | 25 |  | `nobukatsu.svg` |
| `masaie` | 龍造寺政家 | ryuzoji | jp | 15 |  | `masaie.svg` |
| `motochika` | 長宗我部元親 | chosokabe | jp | 26 |  | `motochika.svg` |
| `chikasada` | 吉良親貞 | chosokabe | jp | 24 |  | `chikasada.svg` |
| `chikayasu` | 香宗我部親泰 | chosokabe | jp | 22 |  | `chikayasu.svg` |
| `tadazumi` | 谷忠澄 | chosokabe | jp | 31 |  | `tadazumi.svg` |
| `nobuchika` | 長宗我部信親 | chosokabe | jp | 15 |  | `nobuchika.svg` |
| `shogen` | 尚元王 | ryukyu | ry | 37 |  | `shogen.svg` |
| `shoei` | 尚永王 | ryukyu | ry | 15 |  | `shoei.svg` |
| `jana` | 鄭迵 | ryukyu | ry | 16 |  | `jana.svg` |
| `kanbei` | 黒田孝高 | ind:oshio | jp | 19 |  | `kanbei.svg` |
| `magoichi` | 鈴木孫一 | ind:saika | jp | 31 |  | `magoichi.svg` |
| `sokyu` | 今井宗久 | ind:sakai | jpmer | 45 |  | `sokyu.svg` |
| `rikyu` | 千宗易 | ind:sakai | jpmer | 43 | m | `rikyu.svg` |
| `yoritsuna` | 三木良頼 | ind:sakurabora | jp | 45 |  | `yoritsuna.svg` |
| `nagamori` | 神保長職 | ind:toyama | jp | 55 |  | `nagamori.svg` |
| `hidenaga_h` | 波多野秀治 | ind:yakami | jp | 24 |  | `hidenaga_h.svg` |
| `michinao` | 河野通宣 | ind:yuzuki | jp | 35 |  | `michinao.svg` |
| `kanesada` | 一条兼定 | ind:nakamura | jp | 22 |  | `kanesada.svg` |
| `takanobu_m` | 松浦隆信 | ind:hirado | jp | 36 |  | `takanobu_m.svg` |
| `jiajing` | 嘉靖帝 | ming | cnemp | 58 | k | `jiajing.svg` |
| `longqing` | 隆慶帝（朱載坖） | ming | cnemp | 28 |  | `longqing.svg` |
| `wanli` | 万暦帝（朱翊鈞） | ming | cnemp | 15 |  | `wanli.svg` |
| `xujie` | 徐階 | ming | cn | 62 |  | `xujie.svg` |
| `zhangjuzheng` | 張居正 | ming | cn | 40 |  | `zhangjuzheng.svg` |
| `gaogong` | 高拱 | ming | cn | 52 |  | `gaogong.svg` |
| `qijiguang` | 戚継光 | ming | cnmil | 37 |  | `qijiguang.svg` |
| `yudayou` | 兪大猷 | ming | cnmil | 62 |  | `yudayou.svg` |
| `lichengliang` | 李成梁 | ming | cnmil | 39 |  | `lichengliang.svg` |
| `hairui` | 海瑞 | ming | cn | 51 |  | `hairui.svg` |
| `tanlun` | 譚綸 | ming | cnmil | 45 |  | `tanlun.svg` |
| `mafang` | 馬芳 | ming | cnmil | 48 |  | `mafang.svg` |
| `wangchonggu` | 王崇古 | ming | cn | 50 |  | `wangchonggu.svg` |
| `myeongjong` | 明宗 | joseon | krking | 31 |  | `myeongjong.svg` |
| `seonjo` | 宣祖 | joseon | krking | 15 |  | `seonjo.svg` |
| `yihwang` | 李滉 | joseon | kr | 64 |  | `yihwang.svg` |
| `yiyi` | 李珥 | joseon | kr | 29 |  | `yiyi.svg` |
| `ryuseongryong` | 柳成龍 | joseon | kr | 23 |  | `ryuseongryong.svg` |
| `yisunsin` | 李舜臣 | joseon | krmil | 31 |  | `yisunsin.svg` |
| `sinrip` | 申砬 | joseon | krmil | 21 |  | `sinrip.svg` |
| `gwonyul` | 権慄 | joseon | krmil | 28 |  | `gwonyul.svg` |
| `tumen` | トゥメン・ジャサクト・ハーン | chahar | mn | 26 |  | `tumen.svg` |
| `abtai` | アブタイ | chahar | mn | 15 |  | `abtai.svg` |
| `buyan` | ブヤン | chahar | mn | 15 |  | `buyan.svg` |
| `altan` | アルタン・ハーン | tumed | mn | 58 | k | `altan.svg` |
| `sengge` | センゲ | tumed | mn | 43 |  | `sengge.svg` |
| `jonggen` | ジュンゲン・ハトン（三娘子） | tumed | mnf | 15 | f | `jonggen.svg` |
| `khutugtai` | ホトクタイ・セチェン | tumed | mn | 25 |  | `khutugtai.svg` |
| `abdulkarim` | アブドゥル・カリーム・ハン | yarkand | st | 36 |  | `abdulkarim.svg` |
| `muhammad_y` | ムハンマド・スルタン | yarkand | st | 28 |  | `muhammad_y.svg` |
| `haqnazar` | ハクナザル・ハン | kazakh | st | 56 |  | `haqnazar.svg` |
| `shigai` | シガイ・ハン | kazakh | st | 64 |  | `shigai.svg` |
| `tawakkul` | タワッケル | kazakh | st | 15 |  | `tawakkul.svg` |
| `kuchum` | クチュム・ハン | sibir | st | 55 |  | `kuchum.svg` |
| `mahmetkul` | マフメトクル | sibir | st | 15 |  | `mahmetkul.svg` |
| `alei` | アレイ | sibir | st | 15 |  | `alei.svg` |
| `iskandar` | イスカンダル・ハン | bukhara | st | 53 |  | `iskandar.svg` |
| `abdullah2` | アブドゥッラー・ハン2世 | bukhara | st | 32 |  | `abdullah2.svg` |
| `abdulmumin` | アブドゥルムーミン | bukhara | st | 15 |  | `abdulmumin.svg` |
| `akbar` | アクバル | mughal | inmu | 23 | k | `akbar.svg` |
| `munim` | ムニム・ハーン | mughal | inmu | 72 |  | `munim.svg` |
| `todarmal` | トーダル・マル | mughal | inhi | 65 |  | `todarmal.svg` |
| `mansingh` | マーン・シング | mughal | inhi | 15 |  | `mansingh.svg` |
| `birbal` | ビールバル | mughal | inhi | 37 |  | `birbal.svg` |
| `khanzaman` | ハーン・ザマーン | mughal | inmu | 35 |  | `khanzaman.svg` |
| `hakim` | ミールザー・ハキーム | mughal | inmu | 15 |  | `hakim.svg` |
| `rahim` | アブドゥル・ラヒーム | mughal | inmu | 15 |  | `rahim.svg` |
| `salim` | サリーム | mughal | inmu | 15 |  | `salim.svg` |
| `udaisingh` | ウダイ・シング2世 | mewar | inhi | 43 |  | `udaisingh.svg` |
| `pratap` | プラタープ・シング | mewar | inhi | 25 |  | `pratap.svg` |
| `jaimal` | ジャイマル | mewar | inhi | 58 |  | `jaimal.svg` |
| `aliadil` | アリー・アーディル・シャー1世 | bijapur | inmu | 25 |  | `aliadil.svg` |
| `chandbibi` | チャーンド・ビービー | bijapur | inmuf | 15 | f | `chandbibi.svg` |
| `ibrahim2` | イブラーヒーム・アーディル・シャー2世 | bijapur | inmu | 15 |  | `ibrahim2.svg` |
| `ibrahimqs` | イブラーヒーム・クトゥブ・シャー | golconda | inmu | 35 |  | `ibrahimqs.svg` |
| `mqulee` | ムハンマド・クリー | golconda | inmu | 15 |  | `mqulee.svg` |
| `hussain_n` | フサイン・ニザーム・シャー1世 | ahmadnagar | inmu | 33 |  | `hussain_n.svg` |
| `murtaza` | ムルタザ・ニザーム・シャー | ahmadnagar | inmu | 15 |  | `murtaza.svg` |
| `changiz` | チャンギーズ・ハーン | ahmadnagar | inmu | 35 |  | `changiz.svg` |
| `sadashiva` | サダーシヴァ・ラーヤ | vijayanagara | inhi | 35 |  | `sadashiva.svg` |
| `tirumala` | ティルマラ・デーヴァ・ラーヤ | vijayanagara | inhi | 65 |  | `tirumala.svg` |
| `sriranga` | シュリーランガ | vijayanagara | inhi | 25 |  | `sriranga.svg` |
| `venkata` | ヴェンカタ | vijayanagara | inhi | 20 |  | `venkata.svg` |
| `tajkhan` | ターージ・ハーン・カッラーニー | bengal | inmu | 50 |  | `tajkhan.svg` |
| `sulaiman_k` | スライマーン・カッラーニー | bengal | inmu | 55 |  | `sulaiman_k.svg` |
| `kalapahar` | カーラーパハール | bengal | inmu | 35 |  | `kalapahar.svg` |
| `daud` | ダーウード・ハーン | bengal | inmu | 15 |  | `daud.svg` |
| `bayinnaung` | バインナウン | toungoo | bu | 49 | k | `bayinnaung.svg` |
| `nandabayin` | ナンダ・バイン | toungoo | bu | 30 |  | `nandabayin.svg` |
| `thadominsaw` | タド・ミンソー | toungoo | bu | 34 |  | `thadominsaw.svg` |
| `binnyadala` | ビンニャ・ダラ | toungoo | bu | 47 |  | `binnyadala.svg` |
| `mahin` | マヒントラーティラート | ayutthaya | th | 26 |  | `mahin.svg` |
| `chakkraphat` | マハー・チャクラパット | ayutthaya | thmonk | 56 | m | `chakkraphat.svg` |
| `thammaracha` | マハー・タンマラーチャー | ayutthaya | th | 56 |  | `thammaracha.svg` |
| `naresuan` | ナレースワン | ayutthaya | th | 16 |  | `naresuan.svg` |
| `setthathirath` | セーターティラート | lanxang | th | 31 |  | `setthathirath.svg` |
| `senSurintha` | セーン・スリンタ | lanxang | th | 54 |  | `senSurintha.svg` |
| `angchan` | アン・チャン1世 | cambodia | th | 79 |  | `angchan.svg` |
| `baromreachea` | バロム・リーチャ1世 | cambodia | th | 35 |  | `baromreachea.svg` |
| `leanhtong` | 黎英宗 | le | vnemp | 33 |  | `leanhtong.svg` |
| `trinhkiem` | 鄭検 | le | vn | 62 |  | `trinhkiem.svg` |
| `trinhtung` | 鄭松 | le | vn | 15 |  | `trinhtung.svg` |
| `nguyenhoang` | 阮潢 | le | vn | 40 |  | `nguyenhoang.svg` |
| `macmauhop` | 莫茂洽 | mac | vnemp | 5 | c | `macmauhop.svg` |
| `mackinhdien` | 莫敬典 | mac | vn | 45 |  | `mackinhdien.svg` |
| `alauddin` | アラウッディン・アル＝カハール | aceh | ms | 65 |  | `alauddin.svg` |
| `husain_a` | フサイン・アリー・リアヤト・シャー | aceh | ms | 35 |  | `husain_a.svg` |
| `hasanuddin` | マウラナ・ハサヌディン | banten | ms | 86 |  | `hasanuddin.svg` |
| `yusuf` | マウラナ・ユスフ | banten | ms | 25 |  | `yusuf.svg` |
| `saifulrijal` | サイフル・リジャル | brunei | ms | 35 |  | `saifulrijal.svg` |
| `saiful_h` | シャー・ブルネイ | brunei | ms | 15 |  | `saiful_h.svg` |
| `suleiman` | スレイマン1世 | ottoman | ot | 71 | k | `suleiman.svg` |
| `selim2` | セリム2世 | ottoman | ot | 41 |  | `selim2.svg` |
| `murad3` | ムラト3世 | ottoman | ot | 19 |  | `murad3.svg` |
| `sokollu` | ソコルル・メフメト・パシャ | ottoman | ot | 59 |  | `sokollu.svg` |
| `piyale` | ピヤーレ・パシャ | ottoman | ot | 50 |  | `piyale.svg` |
| `lalamustafa` | ララ・ムスタファ・パシャ | ottoman | ot | 65 |  | `lalamustafa.svg` |
| `turgut` | トゥルグト・レイス | ottoman | ot | 80 |  | `turgut.svg` |
| `uluchali` | ウルチ・アリ | ottoman | ot | 46 |  | `uluchali.svg` |
| `hasanpasha` | ハサン・パシャ | ottoman | ot | 48 |  | `hasanpasha.svg` |
| `semizali` | セミズ・アリ・パシャ | ottoman | ot | 75 |  | `semizali.svg` |
| `sinan` | ミマール・スィナン | ottoman | ot | 76 |  | `sinan.svg` |
| `ozdemiroglu` | オズデミルオウル・オスマン・パシャ | ottoman | ot | 39 |  | `ozdemiroglu.svg` |
| `tahmasp` | タフマースブ1世 | safavid | pe | 51 |  | `tahmasp.svg` |
| `khodabanda` | ムハンマド・ホダーバンデ | safavid | pe | 33 |  | `khodabanda.svg` |
| `ismail2` | イスマーイール・ミールザー | safavid | pe | 28 |  | `ismail2.svg` |
| `parikhan` | パリー・ハーン・ハーヌム | safavid | pef | 17 | f | `parikhan.svg` |
| `abbas` | アッバース・ミールザー | safavid | pe | 15 |  | `abbas.svg` |
| `husaynbeg` | フサイン・ベグ・ウスタジュル | safavid | pe | 45 |  | `husaynbeg.svg` |
| `devlet` | デヴレト1世ギレイ | crimea | st | 53 |  | `devlet.svg` |
| `mehmed_g` | メフメト2世ギレイ | crimea | st | 33 |  | `mehmed_g.svg` |
| `adil_g` | アーディル・ギレイ | crimea | st | 25 |  | `adil_g.svg` |
| `ghalib` | アブダッラー・アル＝ガーリブ | saadi | ar | 48 |  | `ghalib.svg` |
| `mutawakkil` | ムハンマド・アル＝ムタワッキル | saadi | ar | 16 |  | `mutawakkil.svg` |
| `abdalmalik` | アブドゥルマリク | saadi | ar | 35 |  | `abdalmalik.svg` |
| `mansur` | アフマド・アル＝マンスール | saadi | ar | 16 |  | `mansur.svg` |
| `simon1` | シモン1世 | kartli | ka | 28 |  | `simon1.svg` |
| `david_k` | ダヴィト（ダーウード・ハーン） | kartli | ka | 25 |  | `david_k.svg` |
| `valette` | ジャン・ド・ラ・ヴァレット | malta | euknight | 70 |  | `valette.svg` |
| `delmonte` | ピエトロ・デル・モンテ | malta | euknight | 66 |  | `delmonte.svg` |
| `askiadaud` | アスキア・ダーウード | songhai | af | 55 |  | `askiadaud.svg` |
| `askiahaj` | アスキア・ムハンマド・ハージュ | songhai | af | 25 |  | `askiahaj.svg` |
| `philip2` | フェリペ2世 | spain | eues | 38 | k | `philip2.svg` |
| `alba` | アルバ公 | spain | eues | 58 |  | `alba.svg` |
| `donjuan` | ドン・フアン・デ・アウストリア | spain | eues | 18 |  | `donjuan.svg` |
| `garcia` | ガルシア・デ・トレド | spain | eues | 51 |  | `garcia.svg` |
| `farnese` | アレッサンドロ・ファルネーゼ | spain | euit | 20 |  | `farnese.svg` |
| `bazan` | アルバロ・デ・バサン | spain | eues | 39 |  | `bazan.svg` |
| `carlos` | ドン・カルロス | spain | eues | 20 |  | `carlos.svg` |
| `legazpi` | ミゲル・ロペス・デ・レガスピ | spain | eues | 63 |  | `legazpi.svg` |
| `menendez` | ペドロ・メネンデス・デ・アビレス | spain | eues | 46 |  | `menendez.svg` |
| `egmont` | エグモント伯 | spain | eude | 43 |  | `egmont.svg` |
| `orange` | オラニエ公ウィレム | spain | eude | 32 |  | `orange.svg` |
| `sebastian` | セバスティアン1世 | portugal | eupt | 11 | c | `sebastian.svg` |
| `henrique` | エンリケ枢機卿 | portugal | eucleric | 53 | m | `henrique.svg` |
| `ataide` | ルイス・デ・アタイデ | portugal | eupt | 49 |  | `ataide.svg` |
| `barreto` | フランシスコ・バレト | portugal | eupt | 45 |  | `barreto.svg` |
| `noronha` | アンタン・デ・ノローニャ | portugal | eupt | 55 |  | `noronha.svg` |
| `camoes` | ルイス・デ・カモンイス | portugal | eupt | 41 |  | `camoes.svg` |
| `pinto` | フェルナン・メンデス・ピント | portugal | eupt | 56 |  | `pinto.svg` |
| `henrique_h` | アントニオ（クラトの修道院長） | portugal | eupt | 34 |  | `henrique_h.svg` |
| `elizabeth` | エリザベス1世 | england | euen | 32 | kf | `elizabeth.svg` |
| `cecil` | ウィリアム・セシル | england | euen | 45 |  | `cecil.svg` |
| `dudley` | ロバート・ダドリー | england | euen | 33 |  | `dudley.svg` |
| `walsingham` | フランシス・ウォルシンガム | england | euen | 36 |  | `walsingham.svg` |
| `hawkins` | ジョン・ホーキンス | england | euen | 33 |  | `hawkins.svg` |
| `drake` | フランシス・ドレーク | england | euen | 25 |  | `drake.svg` |
| `frobisher` | マーティン・フロビッシャー | england | euen | 30 |  | `frobisher.svg` |
| `howard` | チャールズ・ハワード | england | euen | 29 |  | `howard.svg` |
| `mary` | メアリー・ステュアート | scotland | eusc | 23 | kf | `mary.svg` |
| `moray` | マリ伯ジェームズ | scotland | eusc | 34 |  | `moray.svg` |
| `darnley` | ダーンリー卿 | scotland | eusc | 19 |  | `darnley.svg` |
| `bothwell` | ボスウェル伯 | scotland | eusc | 31 |  | `bothwell.svg` |
| `maitland` | メイトランド | scotland | eusc | 40 |  | `maitland.svg` |
| `james6` | ジェームズ6世 | scotland | eusc | 15 |  | `james6.svg` |
| `charles9` | シャルル9世 | france | eufr | 15 |  | `charles9.svg` |
| `catherine` | カトリーヌ・ド・メディシス | france | eufrf | 46 | f | `catherine.svg` |
| `coligny` | コリニー提督 | france | eufr | 46 |  | `coligny.svg` |
| `conde` | コンデ公ルイ | france | eufr | 35 |  | `conde.svg` |
| `guise` | ギーズ公アンリ | france | eufr | 15 |  | `guise.svg` |
| `anjou` | アンジュー公アンリ | france | eufr | 15 |  | `anjou.svg` |
| `montmorency` | モンモランシー大元帥 | france | eufr | 72 |  | `montmorency.svg` |
| `navarre` | ナバラ王子アンリ | france | eufr | 15 |  | `navarre.svg` |
| `maximilian2` | マクシミリアン2世 | hre | eude | 38 |  | `maximilian2.svg` |
| `rudolf2` | ルドルフ | hre | eude | 15 |  | `rudolf2.svg` |
| `schwendi` | ラザルス・フォン・シュヴェンディ | hre | eude | 43 |  | `schwendi.svg` |
| `zrinyi` | ズリンイ・ミクローシュ | hre | euhu | 57 |  | `zrinyi.svg` |
| `karl_a` | カール大公 | hre | eude | 25 |  | `karl_a.svg` |
| `ferdinand_a` | フェルディナント大公 | hre | eude | 36 |  | `ferdinand_a.svg` |
| `sigismund2` | ジグムント2世アウグスト | poland | eupl | 45 |  | `sigismund2.svg` |
| `radziwill` | ミコワイ・ラジヴィウ（赤） | poland | eupl | 53 |  | `radziwill.svg` |
| `chodkiewicz` | ヤン・ホトキェヴィチ | poland | eupl | 28 |  | `chodkiewicz.svg` |
| `zamoyski` | ヤン・ザモイスキ | poland | eupl | 23 |  | `zamoyski.svg` |
| `kurbsky` | アンドレイ・クルプスキー | poland | euru | 37 |  | `kurbsky.svg` |
| `anna_j` | アンナ・ヤギェロンカ | poland | euplf | 42 | f | `anna_j.svg` |
| `eric14` | エリク14世 | sweden | eusw | 32 |  | `eric14.svg` |
| `johan3` | ヨハン公 | sweden | eusw | 28 |  | `johan3.svg` |
| `karl9` | カール公 | sweden | eusw | 15 |  | `karl9.svg` |
| `klashorn` | クラース・ホルン | sweden | eusw | 48 |  | `klashorn.svg` |
| `persson` | ヨーラン・ペーション | sweden | eusw | 35 |  | `persson.svg` |
| `delagardie` | ポントゥス・デ・ラ・ガルディ | sweden | eusw | 45 |  | `delagardie.svg` |
| `frederik2` | フレゼリク2世 | denmark | eusw | 31 |  | `frederik2.svg` |
| `rantzau` | ダニエル・ランツァウ | denmark | eude | 36 |  | `rantzau.svg` |
| `skram` | ペーダー・スクラム | denmark | eusw | 62 |  | `skram.svg` |
| `trolle` | ヘアルフ・トロレ | denmark | eusw | 49 |  | `trolle.svg` |
| `tycho` | ティコ・ブラーエ | denmark | eusw | 19 |  | `tycho.svg` |
| `christian4` | クリスチャン4世 | denmark | eusw | 15 |  | `christian4.svg` |
| `ivan4` | イヴァン4世 | russia | euruts | 35 | k | `ivan4.svg` |
| `vorotynsky` | ミハイル・ヴォロトィンスキー | russia | euru | 55 |  | `vorotynsky.svg` |
| `basmanov` | アレクセイ・バスマノフ | russia | euru | 56 |  | `basmanov.svg` |
| `skuratov` | マリュータ・スクラートフ | russia | euru | 35 |  | `skuratov.svg` |
| `mstislavsky` | イヴァン・ムスティスラフスキー | russia | euru | 40 |  | `mstislavsky.svg` |
| `stroganov` | アニカ・ストロガノフ | russia | euru | 68 |  | `stroganov.svg` |
| `yermak` | イェルマーク | russia | euru | 43 |  | `yermak.svg` |
| `ivan_ts` | イヴァン皇太子 | russia | euru | 15 |  | `ivan_ts.svg` |
| `fyodor` | フョードル | russia | euru | 15 |  | `fyodor.svg` |
| `godunov` | ボリス・ゴドゥノフ | russia | euru | 15 |  | `godunov.svg` |
| `priuli` | ジローラモ・プリウリ | venice | euvn | 79 |  | `priuli.svg` |
| `loredan` | ピエトロ・ロレダン | venice | euvn | 83 |  | `loredan.svg` |
| `venier` | セバスティアーノ・ヴェニエル | venice | euit | 69 |  | `venier.svg` |
| `barbarigo` | アゴスティーノ・バルバリゴ | venice | euit | 49 |  | `barbarigo.svg` |
| `bragadin` | マルカントニオ・ブラガディン | venice | euit | 42 |  | `bragadin.svg` |
| `lercari` | ジョヴァンニ・バッティスタ・レルカーリ | genoa | euvn | 58 |  | `lercari.svg` |
| `oderico` | オッタヴィオ・ジェンティーレ・オデリコ | genoa | euvn | 66 |  | `oderico.svg` |
| `gadoria` | ジャン・アンドレア・ドーリア | genoa | euit | 26 |  | `gadoria.svg` |
| `cosimo1` | コジモ1世 | florence | euit | 46 |  | `cosimo1.svg` |
| `francesco1` | フランチェスコ・デ・メディチ | florence | euit | 24 |  | `francesco1.svg` |
| `vitelli` | キアッピーノ・ヴィテッリ | florence | euit | 46 |  | `vitelli.svg` |
| `vasari` | ジョルジョ・ヴァザーリ | florence | euit | 54 |  | `vasari.svg` |
| `pius4` | ピウス4世 | papal | eupope | 66 | m | `pius4.svg` |
| `ghislieri` | ミケーレ・ギスリエーリ（ピウス5世） | papal | eucleric | 61 | m | `ghislieri.svg` |
| `borromeo` | カルロ・ボッロメーオ | papal | eucleric | 27 | m | `borromeo.svg` |
| `colonna` | マルカントニオ・コロンナ | papal | euit | 30 |  | `colonna.svg` |
| `emanuele` | エマヌエーレ・フィリベルト | savoy | euit | 37 |  | `emanuele.svg` |
| `carloemanuele` | カルロ・エマヌエーレ | savoy | euit | 15 |  | `carloemanuele.svg` |
| `provana` | アンドレア・プロヴァーナ | savoy | euit | 54 |  | `provana.svg` |
| `janos2` | ヤーノシュ・ジグモンド | easthungary | euhu | 25 |  | `janos2.svg` |
| `bathory` | バートリ・イシュトヴァーン | easthungary | euhu | 32 |  | `bathory.svg` |
| `bekes` | ベケシュ・ガーシュパール | easthungary | euhu | 45 |  | `bekes.svg` |

汎用肖像（専用の肖像がない人物の代わりに使う）:

| 様式 | ファイル |
|---|---|
| jp | `_gen_jp_1.svg`、`_gen_jp_2.svg` |
| jpmonk | `_gen_jpmonk_1.svg`、`_gen_jpmonk_2.svg` |
| jpmer | `_gen_jpmer_1.svg`、`_gen_jpmer_2.svg` |
| ry | `_gen_ry_1.svg`、`_gen_ry_2.svg` |
| cnemp | `_gen_cnemp_1.svg`、`_gen_cnemp_2.svg` |
| cn | `_gen_cn_1.svg`、`_gen_cn_2.svg` |
| cnmil | `_gen_cnmil_1.svg`、`_gen_cnmil_2.svg` |
| krking | `_gen_krking_1.svg`、`_gen_krking_2.svg` |
| kr | `_gen_kr_1.svg`、`_gen_kr_2.svg` |
| krmil | `_gen_krmil_1.svg`、`_gen_krmil_2.svg` |
| mn | `_gen_mn_1.svg`、`_gen_mn_2.svg` |
| st | `_gen_st_1.svg`、`_gen_st_2.svg` |
| ot | `_gen_ot_1.svg`、`_gen_ot_2.svg` |
| pe | `_gen_pe_1.svg`、`_gen_pe_2.svg` |
| ar | `_gen_ar_1.svg`、`_gen_ar_2.svg` |
| ka | `_gen_ka_1.svg`、`_gen_ka_2.svg` |
| inmu | `_gen_inmu_1.svg`、`_gen_inmu_2.svg` |
| inhi | `_gen_inhi_1.svg`、`_gen_inhi_2.svg` |
| bu | `_gen_bu_1.svg`、`_gen_bu_2.svg` |
| th | `_gen_th_1.svg`、`_gen_th_2.svg` |
| thmonk | `_gen_thmonk_1.svg`、`_gen_thmonk_2.svg` |
| vn | `_gen_vn_1.svg`、`_gen_vn_2.svg` |
| vnemp | `_gen_vnemp_1.svg`、`_gen_vnemp_2.svg` |
| ms | `_gen_ms_1.svg`、`_gen_ms_2.svg` |
| af | `_gen_af_1.svg`、`_gen_af_2.svg` |
| eues | `_gen_eues_1.svg`、`_gen_eues_2.svg` |
| euit | `_gen_euit_1.svg`、`_gen_euit_2.svg` |
| euvn | `_gen_euvn_1.svg`、`_gen_euvn_2.svg` |
| eude | `_gen_eude_1.svg`、`_gen_eude_2.svg` |
| eupt | `_gen_eupt_1.svg`、`_gen_eupt_2.svg` |
| eucleric | `_gen_eucleric_1.svg`、`_gen_eucleric_2.svg` |
| eupope | `_gen_eupope_1.svg`、`_gen_eupope_2.svg` |
| euknight | `_gen_euknight_1.svg`、`_gen_euknight_2.svg` |
| euen | `_gen_euen_1.svg`、`_gen_euen_2.svg` |
| eusc | `_gen_eusc_1.svg`、`_gen_eusc_2.svg` |
| eufr | `_gen_eufr_1.svg`、`_gen_eufr_2.svg` |
| euhu | `_gen_euhu_1.svg`、`_gen_euhu_2.svg` |
| eupl | `_gen_eupl_1.svg`、`_gen_eupl_2.svg` |
| eusw | `_gen_eusw_1.svg`、`_gen_eusw_2.svg` |
| euru | `_gen_euru_1.svg`、`_gen_euru_2.svg` |
| euruts | `_gen_euruts_1.svg`、`_gen_euruts_2.svg` |
| mnf | `_gen_mnf_1.svg`、`_gen_mnf_2.svg` |
| inmuf | `_gen_inmuf_1.svg`、`_gen_inmuf_2.svg` |
| pef | `_gen_pef_1.svg`、`_gen_pef_2.svg` |
| eufrf | `_gen_eufrf_1.svg`、`_gen_eufrf_2.svg` |
| euplf | `_gen_euplf_1.svg`、`_gen_euplf_2.svg` |
| euenf | `_gen_euenf_1.svg`、`_gen_euenf_2.svg` |
| euscf | `_gen_euscf_1.svg`、`_gen_euscf_2.svg` |
<!-- TABLE:END -->
