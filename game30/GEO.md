# 地図の出典と作り方

2026年12月12日取得。地理情報を正方格子に集約し、地形画はブラウザ内で描いている。配布物に外部の地図画像は含まない。

## 資料と条件

- Made with Natural Earth. [Land 5.1.1](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/)、[Lakes 5.0.0](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)、[Rivers + lake centerlines 5.0.0](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/) の各1,000万分の1ベクターデータを使用。[利用条件](https://www.naturalearthdata.com/about/terms-of-use/) はパブリックドメインで改変・再配布可。
- 標高は NOAA NGDC / NCEI の [ETOPO1](https://www.ngdc.noaa.gov/mgg/global/relief/) を加工。Amante, C. and B. W. Eakins (2009), *ETOPO1 1 Arc-Minute Global Relief Model*, [doi:10.7289/V5C8276M](https://doi.org/10.7289/V5C8276M)。[Brown University の ERDDAP 配信](https://erddap.riddc.brown.edu/erddap/griddap/etopo180.html) から3分間隔で取得。[NOAA FAQ](https://www.ncei.noaa.gov/sites/default/files/2023-01/Frequently%20Asked%20Questions.pdf) に従い出典を明記。パブリックドメイン、航海利用不可。
- 日本の主要河川の名称・経路の確認には国土交通省 [日本の川](https://www.mlit.go.jp/river/toukei_chousa/kasen/jiten/nihon_kawa/list.html)、[淀川](https://www.mlit.go.jp/river/toukei_chousa/kasen/jiten/nihon_kawa/0616_yodogawa/0616_yodogawa_00.html)、気象庁 [国土交通省と共同で洪水予報を行う河川](https://www.jma.go.jp/jma/kishou/know/bosai/flood-map.pdf) を参照。地理的事実のみを参考に、追加の流路は独自に略描した。図版・文章の転載なし。

## 地理と遊びの対応

|章|地図範囲|格子|南北方向の一辺|
|---|---|---:|---:|
|日本|東経127〜143.5度、北緯29〜42.5度。大陸・朝鮮・北海道などは省略|124 × 125|約12 km|
|東アジア|東経100〜147度、北緯15〜50度|124 × 110|約35 km|

北を上に置いた正距円筒図法相当の近似。緯度によって東西方向の実距離は変わる。陸・湖の輪郭を各タイル8 × 8点で標本化し、おおむね45%以上を陸とした。小島の一部は1マス以上を確保。上下左右で水面に面する陸を海岸、主要河川の通る内陸を河川とした。残りは各タイル4か所の標高と起伏から山地・森林・平地に分類する。都市の設置時に一部を補正する。

森林は起伏から推定したゲーム上の区分で、実測した植生を表していない。海岸や流路は現代の資料が基礎で、干拓や河道改修以前の姿の復元は行っていない。浅瀬・岩礁や小さな入り江には景観用の描写もある。湖面と海は同じ水面として扱う。地形境界は海岸からの距離で丸め、タイル中央にはそのマスの地形を残す。移動・建設などの判定は各タイルに従う。

## 再生成する場合

ゲームを起動する際に以下の作業は不要。地図を再計算する場合だけ Python 3 と Pillow を使う。次の4点を同じ作業フォルダに用意する。

- [ne_10m_land.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip)
- [ne_10m_lakes.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip)
- [ne_10m_rivers_lake_centerlines.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_rivers_lake_centerlines.zip)
- [etopo.csv](https://erddap.riddc.brown.edu/erddap/griddap/etopo180.csv?altitude%5B%2815%29:3:%2850%29%5D%5B%28100%29:3:%28147%29%5D) として保存した標高データ。南から北へ701行、西から東へ941列の標本。

このディレクトリから `python tools/geo_build.py データのあるフォルダ` を実行すると `tools/geo.template` と上記のデータから `js/geo.js` を再生成する。地形画を描くコードは `js/landscape.js` にある。
