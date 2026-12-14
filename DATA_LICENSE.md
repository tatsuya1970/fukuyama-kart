# データのライセンス

このリポジトリは、**コード**と**データ**で異なるライセンスが適用されます。

| 対象 | ライセンス |
| --- | --- |
| ソースコード（`src/`, `tools/`, `index.html`, 設定ファイル） | MIT（[LICENSE](LICENSE)） |
| 3D 都市データ（`public/data/`, `data/` の PLATEAU 由来のもの） | CC BY 4.0（下記） |
| OpenStreetMap 由来のデータ（`data/osm/`, `data/drawn_route.json`, `data/rail.json` の線形, `data/parks.json` の輪郭、`data/water.json` の輪郭・海岸線・水路） | ODbL 1.0（下記） |
| 経由地の紹介の看板の写真（`public/photos/`） | 写真ごとに異なる（下記。CC0・CC BY・CC BY-SA） |

## 3D 都市データ（PLATEAU）

`public/data/` および `data/` に含まれる 3D 都市データは、以下を加工して作成したものです。

> 出典: 国土交通省「3D都市モデル（Project PLATEAU）福山市（2020年度）」
> https://www.mlit.go.jp/plateau/
> ライセンス: クリエイティブ・コモンズ 表示 4.0 国際 (CC BY 4.0)
> https://creativecommons.org/licenses/by/4.0/deed.ja

加工内容:

| ファイル | 元データ | 加工 |
| --- | --- | --- |
| `public/data/lod2.bin`, `lod2.json` | 建築物モデル `bldg` (LOD2、福山城天守を含む) | CityGML から頂点・UV を抽出し、テクスチャアトラスの座標系へ変換 |
| `public/data/lod2_atlas_*.jpg` | 建築物モデル `bldg` (LOD2) のテクスチャ | 1,241 棟分の個別画像を 112px に縮めて 4096px のアトラス 2 枚へ再配置。航空写真に写らずベタ塗りになっている壁面のみ合成テクスチャへ差し替え |
| `public/data/buildings.json` | 建築物モデル `bldg` (LOD1 Solid) | フットプリントと高さを抽出 |
| `public/data/roads.json` | 交通（道路）モデル `tran` (LOD1) | 道路面ポリゴンを抽出 |
| `public/data/terrain.bin`, `terrain.json` | 地形モデル `dem` (LOD1 TIN) | 5m グリッドの標高マップへリサンプル。水面を判定（OSM の海岸線・水面の輪郭・水路の線を併用） |
| `data/course_path.json` | 交通（道路）モデル `tran` (LOD1) | 道路面上を A* 探索して得た走行線 |
| `public/course.geojson`, `.kml`, `.gpx` | 同上 | 走行線を地図用フォーマットへ書き出し |

CC BY 4.0 は再配布・改変・商用利用を許諾しています。本リポジトリのデータを利用する場合は、上記の出典表示を継承してください。

## OpenStreetMap 由来のデータ

> © OpenStreetMap contributors
> https://www.openstreetmap.org/copyright
> ライセンス: Open Data Commons Open Database License (ODbL) 1.0

| ファイル | 使い方 |
| --- | --- |
| `data/osm/fukuyama.json` | 道路・鉄道の取得結果（`tools/fetch_osm.mjs`） |
| `data/osm/rail_raw.json`, `parks_raw.json`, `water_raw.json` | 鉄道・公園・水面の取得結果（`tools/fetch_rail.mjs` ほか） |
| `data/osm/water_lines_raw.json` | 海岸線と水路の線（Geofabrik の地域ファイルから `tools/extract_water_lines.mjs` で抽出） |
| `data/drawn_route.json` | 経由地を OSM の道路網でつないだ案内線。走行線の探索（A*）の重みにだけ使い、走行線そのものは PLATEAU の道路面の上にある |
| `data/rail.json` | 山陽新幹線・JR 山陽本線の線形 |
| `data/water.json` | 川・池の水面の輪郭、海岸線、水路の線（水面の判定に使用） |
| `data/parks.json` | 公園の輪郭（間引き済み） |

## 経由地の紹介の看板の写真（Wikimedia Commons）

地点を通るときに出す紹介の看板（`src/places.ts`）の写真は、Wikimedia Commons の自由ライセンスの写真を使っています。看板の下にも撮影者とライセンスを出しています。

| ファイル | 地点 | 元の写真 | 撮影者 | ライセンス |
| --- | --- | --- | --- | --- |
| `public/photos/station.jpg` | 福山駅 | [Fukuyama Station Building (South) 20200927.jpg](https://commons.wikimedia.org/wiki/File:Fukuyama_Station_Building_(South)_20200927.jpg) | 1stfinal | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/castle.jpg` | 福山城 | [Fukuyama Castle 2025-04.jpg](https://commons.wikimedia.org/wiki/File:Fukuyama_Castle_2025-04.jpg) | Editor0206 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/kusadoinari.jpg` | 草戸稲荷神社 | [Kusado Inari-jinja 001.jpg](https://commons.wikimedia.org/wiki/File:Kusado_Inari-jinja_001.jpg) | Naokijp | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/kusado.jpg` | 草戸町 | [Kusado Sengencho Site, gaikan-3.jpg](https://commons.wikimedia.org/wiki/File:Kusado_Sengencho_Site,_gaikan-3.jpg) | Saigen Jiro | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/ashida.jpg` | 芦田川大橋 | [Ashidakawa Bridge.jpg](https://commons.wikimedia.org/wiki/File:Ashidakawa_Bridge.jpg) | Carpkazu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `public/photos/tomo.jpg` | 鞆の浦 | [Tomonoura viewed from Taishiden.jpg](https://commons.wikimedia.org/wiki/File:Tomonoura_viewed_from_Taishiden.jpg) | Saigen Jiro | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/joyato.jpg` | 鞆の浦 常夜燈 | [鞆の浦 - panoramio (6).jpg](https://commons.wikimedia.org/wiki/File:%E9%9E%86%E3%81%AE%E6%B5%A6_-_panoramio_(6).jpg) | 伊部リコ（Panoramio から転載） | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/irifune.jpg`, `minomi.jpg`, `tajiri.jpg` | 入船町・水呑町・田尻町 | このゲームの画面（Commons にコース沿いの写真が無いため） | — | 上の PLATEAU・OpenStreetMap のデータから描画したもの（出典は上記） |

加工内容: どれも 800×450（16:9）に切り抜いて縮め、JPEG で書き出しています（色や中身は変えていません）。切り抜いた写真は元の写真と同じライセンスです。CC BY-SA の写真を使う場合は、同じライセンスで公開してください。

## PLATEAU・OSM 由来ではない要素

以下はこのリポジトリの独自実装であり、MIT ライセンスの対象です。

- 鞆の浦の常夜燈・弁天島の弁天堂と多宝塔・芦田川大橋の主塔とケーブルのモデル（`src/landmarks.ts`）
- 車両・高架橋・駅のモデル（`src/rail.ts`）
- プロシージャルテクスチャ（`src/textures.ts`）
- カート物理・アイテム・HUD・効果音
