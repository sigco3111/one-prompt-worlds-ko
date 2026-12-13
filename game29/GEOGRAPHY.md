# 地形の制作と出典

2026年12月12日参照。地形はこの作品用に、海岸線の座標と標高の数値から描いた。画像の転用や、既存ゲームからのデータ移植は行っていない。

## 地形の読み方

- 日本編は本州・四国・九州と周辺の島々を中心に切り出した。東アジア編では北方の草原から南シナ海までを別の縮尺で描いている。
- 東経1度を80、北緯1度を100とする平面上に、両章の正方格子を置く。東西の距離や面積を厳密に表す投影ではない。
- 標高の細かな変化から尾根と谷の向きを計算し、大きい山塊の陰影と重ねた。雪や岩の色、岸辺からの距離に応じた水色と白波、田畑と樹林の配置は演出。樹種や土地利用の調査結果を表したものではない。
- 海岸線や湖はおおむね現代のデータに拠った。川幅や小さな地形、都市・街道・勢力の範囲には省略や誇張がある。16世紀の海岸や河道の復元図ではなく、航行や測量には使えない。

## 参照したデータと利用条件

**海岸線・湖・河川**  
Made with Natural Earth. [1:10m Physical Vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) の Land、Lakes、Rivers + lake centerlines を使用。対象地域を抽出し、表示対象や流路を調整した。[利用条件](https://www.naturalearthdata.com/about/terms-of-use/) はパブリックドメイン。改変・再配布可。

**標高・水深**  
Mapzen [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) を2026年12月12日に AWS Open Data から取得。対象地域の Terrarium 形式の数値を平面へ再投影し、色と陰影、植生分布などの計算に用いた。下記は[配布元の出典一覧](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md)と[クレジット・利用条件](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)に基づく、この地域に関係する世界データの表記。

- Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.
- Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration. DOC/NOAA/NESDIS/NCEI — National Centers for Environmental Information, NESDIS, NOAA, U.S. Department of Commerce. [ETOPO1](https://doi.org/10.7289/V5C8276M)

配布元がパブリックドメインとするデータを加工した。米国政府由来の該当資料は米国内で著作権保護の対象外。[NOAA 利用上の注意](https://www.ngdc.noaa.gov/mgg/global/dem_faq.html) に従い、航海には利用しない。原データ提供者は本作の内容や正確性を保証していない。

**流路の考証**  
以下は地名や流路の変遷を確認するための資料。掲載地図や本文は転載せず、ゲームの縮尺に合わせて概略を描いた。

- 国土交通省「[日本の川](https://www.mlit.go.jp/river/toukei_chousa/kasen/jiten/nihon_kawa/)」「[利根川の歴史](https://www.ktr.mlit.go.jp/tonejo/m/m-tonegawa/rekishi/B08.htm)」。日本の主要河川を手で補い、利根川下流は東遷以前の江戸湾へ向けている。
- 総合地球環境学研究所「[黄河治水史序説](https://www.chikyu.ac.jp/rihn/cms_upload/publicity/211/newsletter_4.pdf#page=6)」および『资源科学』「[过去2000年黄河中下游气候与土地覆被变化的若干特征](https://www.resci.cn/CN/abstract/article/1007-7588/46935)」。黄河下流は現在の渤海への流路を、徐州方面から淮河へ通じた明代の流れに寄せた。

## 再生成する場合

通常のプレイに Python やネットワークは不要。生成過程の再確認には Python 3.12、NumPy、SciPy、Pillow、pyshp を使用した。`game29/` から次の順で実行する。一時データの置き場は任意。取得処理は公開データの配布元に接続する。

```powershell
$work = Join-Path $env:TEMP "g29geo"
python tools/terrain-get.py $work
python tools/terrain-bake.py $work 1
python tools/terrain-bake.py $work 2
```

各章の処理は背景画像 `terrain-japan.webp` または `terrain-asia.webp` と、`terrain.js` 内の陸地マスクを更新する。両章を順に実行すること。マスクをスクリプトに含めたのはローカル起動時にもブラウザが安全に陸地を判別できるようにするため。
