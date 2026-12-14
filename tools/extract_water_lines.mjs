// 海岸線 (natural=coastline) と水路の中心線 (waterway) を OpenStreetMap の地域ファイルから取り出す
//   node tools/extract_water_lines.mjs <chugoku-latest.osm.pbf>   → data/osm/water_lines_raw.json
// 地域ファイルは Geofabrik (https://download.geofabrik.de/asia/japan/chugoku.html) から
// ダウンロードしておく (約 240MB)。Overpass API を使わずに済む。
// 出力の形は Overpass の out geom と同じ。tools/build_water.mjs がこれを読む。
// データは © OpenStreetMap contributors (ODbL)。
import { openSync, readSync, fstatSync, closeSync, writeFileSync, mkdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const BBOX = { latMin: 34.360, latMax: 34.512, lonMin: 133.338, lonMax: 133.415 };
const WATERWAYS = ['river', 'canal', 'drain', 'ditch', 'stream'];
const file = process.argv[2];
if (!file) { console.error('使い方: node tools/extract_water_lines.mjs <地域ファイル.osm.pbf>'); process.exit(1); }

// ---------- protobuf ----------
// 値は 2^53 に収まる (ノードの id は 10^11 程度) ので Number で読む
class Reader {
  constructor(buf, pos = 0, end = buf.length) { this.b = buf; this.p = pos; this.end = end; }
  varint() {
    let v = 0, m = 1;
    for (;;) { const c = this.b[this.p++]; v += (c & 127) * m; if (c < 128) return v; m *= 128; }
  }
  sint() { const v = this.varint(); return v % 2 ? -(v + 1) / 2 : v / 2; }
  /** 次のフィールド。長さつきの値は { r } に中身の Reader を返す */
  next() {
    if (this.p >= this.end) return null;
    const t = this.varint(), f = Math.floor(t / 8), w = t % 8;
    if (w === 0) return { f, v: this.varint() };
    if (w === 2) { const n = this.varint(), r = new Reader(this.b, this.p, this.p + n); this.p += n; return { f, r }; }
    if (w === 5) { this.p += 4; return { f }; }
    if (w === 1) { this.p += 8; return { f }; }
    throw new Error(`読めない wire type ${w}`);
  }
  bytes() { return this.b.subarray(this.p, this.end); }
  packed(kind) { const out = []; while (this.p < this.end) out.push(this[kind]()); return out; }
}

/** OSMData のブロックを順に渡す */
function eachBlock(fn) {
  const fd = openSync(file, 'r'), size = fstatSync(fd).size;
  let at = 0;
  const read = n => { const b = Buffer.alloc(n); if (readSync(fd, b, 0, n, at) !== n) throw new Error('ファイルが途中で切れています'); at += n; return b; };
  while (at < size) {
    const head = new Reader(read(read(4).readUInt32BE(0)));
    let type = '', len = 0;
    for (let q; (q = head.next());) { if (q.f === 1) type = q.r.bytes().toString(); else if (q.f === 3) len = q.v; }
    const blob = new Reader(read(len));
    if (type !== 'OSMData') continue;
    let data = null;
    for (let q; (q = blob.next());) { if (q.f === 1) data = q.r.bytes(); else if (q.f === 3) data = inflateSync(q.r.bytes()); }
    if (!data) throw new Error('zlib 以外で圧縮されたブロックは読めません');
    const block = { strings: [], groups: [], gran: 100, lat0: 0, lon0: 0 };
    const r = new Reader(data);
    for (let q; (q = r.next());) {
      if (q.f === 1) { for (let s; (s = q.r.next());) block.strings.push(s.r); }
      else if (q.f === 2) block.groups.push(q.r);
      else if (q.f === 17) block.gran = q.v;
      else if (q.f === 19) block.lat0 = q.v;
      else if (q.f === 20) block.lon0 = q.v;
    }
    fn(block);
  }
  closeSync(fd);
}

// 1 回目: 海岸線・水路の way と、その点の番号
const ways = [];
eachBlock(b => {
  const str = b.strings.map(r => r.bytes().toString());
  if (!str.includes('coastline') && !str.includes('waterway')) return;
  for (const g of b.groups) for (let q; (q = g.next());) {
    if (q.f !== 3) continue;
    let id = 0, keys = [], vals = [], refs = [];
    for (let w; (w = q.r.next());) {
      if (w.f === 1) id = w.v;
      else if (w.f === 2) keys = w.r.packed('varint');
      else if (w.f === 3) vals = w.r.packed('varint');
      else if (w.f === 8) refs = w.r.packed('sint');
    }
    const tags = Object.fromEntries(keys.map((k, i) => [str[k], str[vals[i]]]));
    if (tags.natural !== 'coastline' && !WATERWAYS.includes(tags.waterway)) continue;
    for (let i = 1; i < refs.length; i++) refs[i] += refs[i - 1];
    ways.push({ id, refs, tags });
  }
});

// 2 回目: 点の座標
const need = new Set(ways.flatMap(w => w.refs));
const at = new Map();
eachBlock(b => {
  const deg = (o, v) => (o + b.gran * v) / 1e9;
  for (const g of b.groups) for (let q; (q = g.next());) {
    if (q.f === 1) throw new Error('DenseNodes でない点は読めません');
    if (q.f !== 2) continue;
    let ids = [], la = [], lo = [];
    for (let w; (w = q.r.next());) { if (w.f === 1) ids = w.r.packed('sint'); else if (w.f === 8) la = w.r.packed('sint'); else if (w.f === 9) lo = w.r.packed('sint'); }
    let id = 0, y = 0, x = 0;
    for (let i = 0; i < ids.length; i++) {
      id += ids[i]; y += la[i]; x += lo[i];
      if (need.has(id)) at.set(id, { lat: +deg(b.lat0, y).toFixed(7), lon: +deg(b.lon0, x).toFixed(7) });
    }
  }
});

const inBB = p => p.lat >= BBOX.latMin && p.lat <= BBOX.latMax && p.lon >= BBOX.lonMin && p.lon <= BBOX.lonMax;
const elements = [];
for (const w of ways) {
  const missing = w.refs.filter(r => !at.has(r)).length;
  const geometry = w.refs.filter(r => at.has(r)).map(r => at.get(r));
  if (!geometry.some(inBB)) continue;
  if (missing) console.warn(`way ${w.id}: 座標の無い点 ${missing} 個`);
  elements.push({ type: 'way', id: w.id, tags: w.tags, geometry });
}
mkdirSync('data/osm', { recursive: true });
writeFileSync('data/osm/water_lines_raw.json', JSON.stringify({ elements }));
const coast = elements.filter(e => e.tags.natural === 'coastline').length;
console.log(`範囲内の海岸線 ${coast} 本 / 水路 ${elements.length - coast} 本 → data/osm/water_lines_raw.json`);
