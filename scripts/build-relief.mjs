/**
 * Natural Earth SR_50M (сүүдэрлэсэн хотгор гүдгэр, нийтийн өмч) зургаас Дотоод
 * Азийн хэсгийг тайрч, src/assets/relief.png болгоно.
 *
 *   node scripts/build-relief.mjs <path/to/SR_50M.tif>
 *
 * Эх файл: https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip
 * Үр дүн нь саарал PNG (equirectangular) ба relief.json — хөтөч дотор газрын
 * зургийн проекц руу хөрвүүлж, сүүдэр/гэрлийг ил тод давхарга болгон зурна.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fromArrayBuffer } from 'geotiff';
import { PNG } from 'pngjs';

const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/build-relief.mjs <SR_50M.tif>');
  process.exit(2);
}

// Атласын хамрах хүрээ (33–145°E, 5–73°N) + зөөх зай.
const BOX = { lng0: 28, lng1: 152, lat0: 0, lat1: 77 };
const STEP = 2; // 1/30° → 1/15° (≈7 км) — дэлгэцийн хэмжээнд хангалттай.

const buf = readFileSync(src);
const tiff = await fromArrayBuffer(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const image = await tiff.getImage();
const W = image.getWidth();
const H = image.getHeight();
const [ox, oy] = image.getOrigin();
const [rx, ry] = image.getResolution(); // ry сөрөг

const px = (lng) => Math.round((lng - ox) / rx);
const py = (lat) => Math.round((lat - oy) / ry);
const x0 = Math.max(0, px(BOX.lng0));
const x1 = Math.min(W, px(BOX.lng1));
const y0 = Math.max(0, py(BOX.lat1));
const y1 = Math.min(H, py(BOX.lat0));

const [band] = await image.readRasters({ window: [x0, y0, x1, y1], samples: [0] });
const cw = x1 - x0;
const ch = y1 - y0;
const ow = Math.floor(cw / STEP);
const oh = Math.floor(ch / STEP);

const png = new PNG({ width: ow, height: oh, colorType: 0, inputColorType: 0, bitDepth: 8 });
const hist = new Uint32Array(256);
const out = Buffer.alloc(ow * oh);
for (let y = 0; y < oh; y += 1) {
  for (let x = 0; x < ow; x += 1) {
    let sum = 0;
    for (let dy = 0; dy < STEP; dy += 1) {
      for (let dx = 0; dx < STEP; dx += 1) sum += band[(y * STEP + dy) * cw + (x * STEP + dx)];
    }
    const v = Math.round(sum / (STEP * STEP));
    out[y * ow + x] = v;
    hist[v] += 1;
  }
}
png.data = out;

// Хамгийн түгээмэл утга = хавтгай газрын гэрэлтэлт (сүүдэр ч, гэрэл ч биш).
let flat = 0;
for (let v = 1; v < 256; v += 1) if (hist[v] > hist[flat]) flat = v;

mkdirSync('src/assets', { recursive: true });
writeFileSync('src/assets/relief.png', PNG.sync.write(png, { colorType: 0, inputColorType: 0 }));
const meta = {
  source: 'Natural Earth SR_50M (public domain)',
  lng0: ox + x0 * rx,
  lat1: oy + y0 * ry,
  lng1: ox + (x0 + ow * STEP) * rx,
  lat0: oy + (y0 + oh * STEP) * ry,
  width: ow,
  height: oh,
  flat,
};
writeFileSync('src/assets/relief.json', JSON.stringify(meta, null, 2) + '\n');
console.log(meta);
