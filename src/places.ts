// 経由地の紹介の看板。地点を通るとき、写真と短い紹介文を載せたカードを画面に出す (hud.ts の showPlace)。
//
// 写真は Wikimedia Commons の自由ライセンスのもの (撮影者とライセンスはカードの下と DATA_LICENSE.md に記す)。
// Commons にコース沿いの写真が無い入船町・水呑町・田尻町は、ゲーム画面で代えている。どれも 800x450 (16:9) に
// 切り抜いて縮めた JPEG で、public/photos/ に置く。キーは data/course.json の経由地の name (日本語)。
import { assetUrl } from './geo';

export interface PlaceInfo {
  /** public/photos/ の中のファイル名 */
  photo: string;
  /** 紹介文 (日本語・英語) */
  ja: string;
  en: string;
  /** 写真の撮影者とライセンス。null はゲーム画面 */
  credit: { by: string; license: string } | null;
}

export const PLACES: Record<string, PlaceInfo> = {
  '福山駅': {
    photo: 'station.jpg',
    ja: '山陽新幹線と JR 山陽本線の駅で、在来線の高架の上を新幹線がまたぐ。レースは南口の駅前から始まり、国道2号へ出る。',
    en: 'A stop on the Sanyo Shinkansen and the JR Sanyo Line, with the Shinkansen viaduct running above the local line’s. The race starts at the south exit and heads for Route 2.',
    credit: { by: '1stfinal', license: 'CC BY-SA 4.0' },
  },
  '入船町': {
    photo: 'irifune.jpg',
    ja: '駅の東、国道2号沿いの町。この先で北へ折れ、国道313号で山陽本線と新幹線の高架をくぐる。',
    en: 'A district east of the station on Route 2. Just ahead, the course turns north onto Route 313 and passes under the Sanyo Line and Shinkansen viaducts.',
    credit: null,
  },
  '福山城': {
    photo: 'castle.jpg',
    ja: '城山の上に建つ天守。新幹線は石垣のすぐ南をかすめて走る。ゲームの天守は PLATEAU の実写テクスチャのモデルそのもの。',
    en: 'The keep stands on the castle hill, and the Shinkansen skirts just south of its stone walls. The keep in the game is PLATEAU’s photo-textured model, used as is.',
    credit: { by: 'Editor0206', license: 'CC0' },
  },
  '草戸稲荷神社': {
    photo: 'kusadoinari.jpg',
    ja: '芦田川を渡ってすぐの神社。本殿は懸造り風の土台の最上段にあり、となりには国宝の五重塔が建つ明王院が並ぶ。',
    en: 'A shrine just across the Ashida River. Its main hall sits on top of a stilted, kakezukuri-style foundation, and next door stands Myoo-in temple with its National Treasure five-storey pagoda.',
    credit: { by: 'Naokijp', license: 'CC BY-SA 4.0' },
  },
  '草戸町': {
    photo: 'kusado.jpg',
    ja: '芦田川の西岸の町。写真は草戸稲荷から草戸千軒町遺跡のほうを望んだもの。コースは堤防の道を南へ下り、草戸大橋で東岸へ渡る。',
    en: 'A district on the west bank of the Ashida River; the photo looks out from Kusado Inari toward the Kusado Sengen-cho archaeological site. The course runs south along the embankment and crosses to the east bank on the Kusado Ohashi Bridge.',
    credit: { by: 'Saigen Jiro', license: 'CC0' },
  },
  '芦田川大橋': {
    photo: 'ashida.jpg',
    ja: '芦田川の河口に架かる、福山市で最初の斜張橋。県道380号で渡って水呑町へ向かう。',
    en: 'Fukuyama’s first cable-stayed bridge, spanning the mouth of the Ashida River. The course crosses it on Prefectural Route 380 toward Minomi.',
    credit: { by: 'Carpkazu', license: 'CC BY-SA 3.0' },
  },
  '水呑町': {
    photo: 'minomi.jpg',
    ja: '芦田川の河口の西岸の町。ここから県道22号に入り、瀬戸内海沿いを鞆の浦へ南下する。',
    en: 'A district on the west side of the Ashida River mouth. From here Prefectural Route 22 runs south along the Seto Inland Sea toward Tomonoura.',
    credit: null,
  },
  '田尻町': {
    photo: 'tajiri.jpg',
    ja: '瀬戸内海沿いの県道22号が通る町。鞆の浦まではあと 4km ほど。',
    en: 'A district on Prefectural Route 22 along the Seto Inland Sea. Tomonoura is about 4 km further on.',
    credit: null,
  },
  '鞆の浦': {
    photo: 'tomo.jpg',
    ja: '瀬戸内海に面した港町。写真は医王寺の太子殿から見た町と港。町なかで道は幅 9m ほどに狭まり、港の西側のゴールへ向かう。',
    en: 'A port town on the Seto Inland Sea, seen here from the Taishiden hall of Io-ji temple. In town the road narrows to about 9 m on its way to the finish on the west side of the harbour.',
    credit: { by: 'Saigen Jiro', license: 'CC0' },
  },
  '鞆の浦 常夜燈': {
    photo: 'joyato.jpg',
    ja: '1859 年に建てられた、高さ 11m の石造りの常夜燈。港の西側に立ち、ここがゴール。沖には弁天島が見える。',
    en: 'A stone lantern, 11 m tall, built in 1859 on the west side of the harbour — the finish line. Bentenjima island lies just offshore.',
    credit: { by: '伊部リコ', license: 'CC BY 3.0' },
  },
};

export function placePhotoUrl(p: PlaceInfo): string {
  return assetUrl(`photos/${p.photo}`);
}

/** 写真を先に読んでおく (地点を通ったときに、カードの写真が空のまま出ないように) */
export function preloadPlacePhotos(): void {
  for (const p of Object.values(PLACES)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = placePhotoUrl(p);
  }
}
