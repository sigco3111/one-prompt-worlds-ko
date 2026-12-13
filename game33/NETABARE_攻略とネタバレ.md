# 帰り道の魔法使い　攻略とネタバレ

この先に全ダンジョンの解法、魔法の詳細、最終決戦と結末が含まれます。

## 発動順を読む

行きの道を左から右へ描くたび、下の譜面の**先頭**に新しい音が入る。譜面の左端が秘宝にいちばん近い魔法陣。陣に付いた小さい数字は帰りの発動番号。守護者のHPに届くと予想威力が金色になる。✦ の陣を通ることと追加目標は任意。星図には同じ場所の別の挑戦で取った星も合算される。

### 魔法

|魔法|単独|復路での作用|
|---|---:|---|
|雫|8|炎の次は蒸気で32|
|雷|10|雫の次は感電で34|
|炎|12|雷の次は爆炎で36|
|増幅|0|次の攻撃を2倍。続けて使うと3倍、4倍と増える|
|反響|可変|直近の直接攻撃を、そのときの増幅込みで再演。守護者の補正は再演の発動位置でかけ直す|
|月|14|前がどの攻撃属性でも38。月に続く雫・雷・炎・月も共鳴する|

- 共鳴は雫→雷→炎→雫の向きで起こり、素の値に24を足してから増幅を掛ける。増幅と反響は間にいくつ挟んでも、参照する属性を変えない。
- 最初に反響しても0。反響の前の増幅は、再演する威力にも掛かる。反響そのものはコピー元を更新しない。たとえば雫→増幅→雷→反響は8＋68＋68。さらに雷の直後に増幅を挟めば最後の反響は136になる。
- 6面から使える星筆は、譜面の音符をクリックして1か所だけ書き換える。最初は雫、11面以降は増幅も選べる。元の色は選択肢から省かれる。別の音を選ぶと前の音は元に戻る。
- 8面から共鳴が2回続くたびに星降りが発生し、✦ 付きの一撃の後に40が入る。増幅も反響も星降りの回数を進めず、途切れさせない。星降り自体には倍率が掛からない。
- 2面以降、余った枠は1枠につき6の残光になる。7面と13面だけは30。残光、星降り、撃破後の魔法は総威力に含む。魔法陣を通らずに使える枠の値も、最初から予想威力に含まれている。

## 全面の三つ星ルート

入口と秘宝を除いた魔法陣の列を左から A、B、C … と呼ぶ。各列の上から1、2、3、4と数える。たとえば B2 は左から2列目、上から2番目。表は**行きに押す順**。最後に右の星を押す。星筆を使うときは、指定の陣に表示された帰りの番号を確認し、下の同じ番号の音符を指定の色に変える。

|面|行きの道|星筆|総威力|
|---|---|---|---:|
|01 水に眠る星|A1 → A2 → B2 → C1|なし|84|
|02 灯のない桟橋|A1 → A2 → B2 → C1 → D2|なし|148|
|03 翡翠の水門|A2 → B2 → B3 → C2 → C1 → D2|なし|180|
|04 こだまの礼拝堂|A1 → B2 → C2 → D1 → D2 → E2 → E3|なし|246|
|05 湖底の大聖堂|A3 → A2 → B2 → C2 → C3 → D2 → E1|なし|208|
|06 茜の文字盤|A3 → B2 → C3 → D2 → C2 → D1 → E1|B2を雫|280|
|07 宵の振り子|A2 → B2 → B1 → C2 → D2 → D1 → E1 → F1|なし|338|
|08 火の鳥の巣|A2 → B2 → B1 → C2 → C3 → D3 → E2 → F3|E2を雫|364|
|09 真夜中の工房|A1 → B1 → C2 → C3 → D2 → D1 → E1 → F1|B1を雫|292|
|10 十三時の鐘|A2 → B3 → B4 → C2 → D2 → E2 → E3 → F2 → F1|E2を雫|546|
|11 月の渡り廊下|A1 → B1 → B2 → C1 → C2 → D4 → E2 → F2|B1を増幅|468|
|12 流星の果樹園|A1 → A2 → B2 → C2 → B3 → C3 → D3 → E3 → F2|なし|454|
|13 夢を織る枝|A1 → A2 → B1 → B2 → C3 → D3 → E3 → F2 → G2|B2を増幅|496|
|14 逆さの天文台|A2 → A1 → B1 → C1 → C2 → D3 → E2 → E1 → F1 → G1|C1を増幅|460|
|15 星の帰る場所|A2 → A3 → B2 → B1 → C2 → D2 → E1 → F2 → G1 → G2|B2を増幅|1600|

## 守護者が変えるルール

5面は20未満の一撃が無効。6面は雫が倍になる。9面では反響を封じられるため、星筆で塗り替える手もある。10面は偶数番の攻撃が倍。12面は同じ属性の続く攻撃を半減する。14面の共鳴は雫→炎→雷→雫へ反転し、月だけは変わらない。

最後に待つ天翔竜ノクスの日蝕は3の倍数番を3倍にし、それ以外は半減する。上の道では6番の月が共鳴と二重の増幅で114になり、日蝕で342。次の二重の増幅を受けた9番の反響は、コピー元114をさらに3倍し、日蝕でもう一度3倍。1026の一撃になる。

## 結末

15の星を取り戻した魔法使いは、夜明け前の街を見渡す屋根に黒猫ノアと座る。帰り道を覚えているかと尋ねると、ノアが最後の音から順に歌う。実際に鳴るのは、最後に15面をクリアしたときの譜面。星筆で変えた音も反映される。「歌を聴く」で再演できる。星図には各面で最高威力を出した道が星座として残る。結末に必要なのは全15面の帰還。45個すべての星は任意の収集目標。

## 旧版の制作記録（画像素材と生成プロンプト）

ここから先はコード描画への移行前の記録。現行版では全7点を削除し、人物・守護者・風景をJavaScriptとCanvas 2Dで描いている。以下の画像やプロンプトは実行に使わない。

旧版では内蔵 image_gen を使用。外部素材・既存キャラクターの参照なし。下記は当時 game33/art/ 内に保存した各ファイルと最終生成プロンプト。人物と魔物は透明なシートを実行時に切り出していた。bell.png と sky.png の生成時には本文の先頭に余分な文字列 `undefined` が付いた。以下はその接頭辞を除いた本文。両方とも文字が絵に混入していないことを確認した。

<details>
<summary>art/title.png</summary>

Use case: illustration-story. One gorgeous edge-to-edge widescreen 16:9 cinematic anime JRPG key visual background, high craft hand-painted Japanese animated film watercolor and rich detailed gouache, masterful atmospheric light, lyrical and adventurous. No letters, no signage, no logos, no border whatsoever. Asymmetric scenic landscape. On the RIGHT THIRD a small young female witch seen almost full-body in three-quarter profile from behind, face in profile looking LEFT and up towards a brilliant falling golden wishing star with a sweeping luminous tail. Iconic, very large floppy midnight blue pointed wizard hat with a gold trim and a gold eight-point star brooch, bright tousled silvery white short bob, long vermilion red scarf fluttering dramatically to right in wind, beautiful deep ink blue traveling cape with embroidered gold constellations, leather satchel, brown boots, carrying a slender brass staff topped by a hollow golden crescent cradling a tiny glowing golden diamond star. She stands on a broken flower-strewn stone viaduct with her tiny black cat looking up beside her. Far below is a submerged magical city of slender gothic belltowers and ruined aqueducts gleaming with thousands of warm little lights reflected in a vast lake. Staggering scale, rich teal and cobalt twilight, an immense luminous Milky Way arch of stardust, aqua clouds streaked with rose above horizon, a few fine meteors. Silhouette reads against bright cyan on right. Keep the LEFT HALF mostly deep blue darker star-filled sky fading into dark mountains, exquisite atmospheric detail but low contrast and uncluttered for overlaying a title later. Stunning layered depth, distinct clean brushstrokes, dazzling warm rim light, nostalgic and wondrous. Sky is two thirds of composition. Original art for a premium fantasy video game. No text.

</details>

<details>
<summary>art/lake.png</summary>

Use case: stylized-concept. One pristine, cinematic 16:9 landscape fantasy RPG battle background, exquisitely detailed hand painted Japanese fantasy anime film, luminous gouache colors, painterly shapes, parallax depth, environmental storytelling. Full bleed, no borders, no people, no monsters, no UI, absolutely no text. Camera looking obliquely down over a sunken starlit abbey at night. A vast open calm midnight teal water lake with subtle beautiful reflected sky occupies the entire center, from left to right and from 24 percent down to the bottom. Keep this space clear and dark, some pale turquoise ripples, scattered lily pads and tiny lights. The distant horizon at top fifth shows an island with gothic bell tower, many misty vaulted arches of an ancient ruined stone aqueduct, their magical windows lit by a few warm lanterns, firefly lights reflected, narrow waterfalls, a glowing turquoise wash of mist and bright cobalt starry sky. In the foreground at the extreme left and right edges: beautifully framed by tall crumbling arches with elaborate gold details overgrown with hanging vines and clusters of glowing blue star flowers, a few golden lanterns. A little mossy ledge in bottom left. Extremely beautiful, atmospheric, wondrous, high contrast, starlight sparkles and deep blues. Keep center a simple open broad expanse of dark water, no platforms, no bridge across middle.

</details>

<details>
<summary>art/bell.png</summary>

Deep inside a monumental magical clockwork bell tower, astronomical cathedral. Looking obliquely down into an unbelievably deep purple aubergine open chasm. The center 70% of the picture is a wide open space of deep dark wine colored mist with scattered firefly sparks and a few distant thin hanging chains, for game elements to overlay later. At the far upper rim of this abyss, glowing arched cathedral windows let in dusty shafts of red-orange sunset light. Lavish enormous antique bronze gears, immense hanging golden bells and twisting chains, swooping tattered scarlet banners, some ledges with many small burning candles ONLY AT THE FAR LEFT AND RIGHT EDGES of the picture, framing this huge space. Lustrous amber, deep purple, claret, vermilion and glowing gold, ominous and awe-inspiring, magnificent scale, rich contrast and texture. No objects or platforms or walkway across middle.

</details>

<details>
<summary>art/sky.png</summary>

A breathtaking sea of stars in deep indigo and amethyst, from inside the broken soaring arches of a ruined gothic celestial observatory high above the clouds. Looking down into infinite dark space. A giant luminous pearly crescent of a moon surrounded by fine graceful golden astronomical rings half visible at top center edge behind distant alabaster spires with glowing windows. A trail of shimmering lavender nebula stardust at the upper horizon, turquoise and pink cloud banks at the sides, dark floating islands with silver-leaf trees and weathered baroque marble pillars trimmed with gold at extreme edges only. Central 70 percent is entirely open dark deep violet starry sky, clear for gameplay. Delicate glints of gold, falling petals and fragments of rock at the edges, wistful, tranquil, saturated radiant light. No central objects, no pathways or platforms across middle.

</details>

<details>
<summary>art/sprites.png</summary>

Use case: stylized-concept. Produce a polished 2 by 2 atlas of exactly four separate cutout game sprite illustrations on genuine transparent alpha. Square image. Equal quadrants like a 2x2 grid, each silhouette completely inside its quadrant with 7% transparent margin on all sides, NO lines, no borders, no lettering or labels, no ground shadows, no background effects. High end hand-painted Japanese anime fantasy RPG storybook style, crisp detailed cel animation, strong silhouette and luminous edging. UPPER LEFT quadrant: a single adorable tiny chibi young girl magician, full-body standing side profile looking to RIGHT, huge floppy crooked dark navy pointed witch hat with gold trim and a golden 8 pointed star brooch, short silvery white bob haircut, big bright teal eyes, a long flowing red scarf trailing to left, navy short cloak with gold star embroideries, brown boots, she holds up a slender gold staff with a crescent and glowing golden diamond on top. UPPER RIGHT: guardian beast facing LEFT, an elegant imposing floating turquoise and white mythological wolf spirit with a magnificent flowing mane of water, leaping paws, golden stag antlers, ornate gold mask, eyes glowing cyan. LOWER LEFT: guardian beast facing LEFT, a huge fiery phoenix owl flying with wings spread up, brilliant vermilion and orange feathers, gold headdress, talons, sharp eyes. LOWER RIGHT: guardian beast facing LEFT, dangerous ethereal long curved serpentine celestial dragon in flight, lavender and black scales, pink and violet star mane, golden crown and long gold horns, glinting fangs, swept wings. Full body for each, four iconic silhouettes easy to read at small scale. No overlap whatsoever.

</details>

<details>
<summary>art/more.png</summary>

Use case: stylized-concept. Square transparent-background PNG atlas for a polished Japanese fantasy JRPG. Exactly 4 isolated beautifully designed game sprites in a regular 2x2 grid. One sprite centered within each quadrant with a generous transparent margin (12% padding clear space on all four sides of each sprite). Each is full body and facing LEFT or left three-quarters. Absolutely separate silhouettes with transparent alpha background, no overlaps, no lettering, no lines, no dividing grid, no effects outside the silhouettes, no shadows, no ground, no labels. Rich, detailed hand-painted anime film cel shading, exquisite crisp outlines, bright vivid rim light, strong shapes legible at small scale, lavish golden jewelry with facets. TOP LEFT: an elegant magical floating spectral manta ray beast, aquatic blue and luminous cyan diaphanous fin wings, very long graceful ribbon tails, gold mask and aquamarine gems. TOP RIGHT: a fierce clockwork winged lion golem leaping to the LEFT made of intricate brass clockwork and crimson armor plates with a flaming orange mane, gold gears, fire in its eyes, clawed paws and articulated tail. BOTTOM LEFT: a night butterfly fairy beast with ornate huge purple lavender moth wings with star patterns, furry pale body, big round deep violet eyes, a slender crescent moon crown and pink ribbons. BOTTOM RIGHT: adorable chibi round kitten familiar, sitting black cat with pointed ears, large golden eyes, a tied vermilion red scarf and golden star pendant on the neck, curved up tail, a tiny golden star above its head. Clear magic book story illustration.

</details>

<details>
<summary>art/morning.png</summary>

Use case illustration-story. A new original richly painted 16:9 cinematic anime fantasy wide illustration, exquisitely hand painted Japanese animation film background. The moment at the blue hour just before sunrise, a crescent and long streams of falling stars in the pale violet sky above. On the far RIGHT third a tiny black kitten and a small charming young witch with bright tousled short silvery white bob hair, huge elegant floppy navy blue pointed hat with gold trim and golden star brooch, navy cloak with gold embroidered stars, satchel, long red scarf, boots, are sitting next to one another on a rustic red tile rooftop with little flowers. Looking together out to dawn, viewed entirely FROM BEHIND, stargazing. Her right hand gently touches the kitty's head. A few little falling shooting stars gather in a huge spiral of golden glowing motes around their silhouettes in the sky. The wide distant vista is the sea and mountains, and a warm medieval harbor town with a clocktower and hundreds of golden window lights. Beautiful radiant peachy apricot glow on the horizon behind them turning to lavender, midnight cobalt and mint aurora. Left half of illustration is darker low contrast deep blue sky and silhouetted rooftops with lots of space to add writing later. Serene, filled with emotion, cozy. No text or logos.

</details>
