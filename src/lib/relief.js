import reliefUrl from '../assets/relief.png';
import meta from '../assets/relief.json';

/**
 * Natural Earth-ийн сүүдэрлэсэн хотгор гүдгэр (equirectangular саарал зураг)-ийг
 * газрын зургийн проекц руу хөрвүүлж, ил тод сүүдэр + гэрлийн давхарга болгоно.
 * Хавтгай газар (meta.flat) бүрэн тунгалаг үлдэх тул ямар ч өнгөн дэвсгэр дээр ажиллана.
 */

let pending = null;

function loadPixels() {
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = meta.width;
        c.height = meta.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const rgba = ctx.getImageData(0, 0, meta.width, meta.height).data;
        const gray = new Uint8ClampedArray(meta.width * meta.height);
        for (let i = 0; i < gray.length; i += 1) gray[i] = rgba[i * 4];
        resolve(gray);
      };
      img.onerror = () => { pending = null; reject(new Error('relief load failed')); };
      img.src = reliefUrl;
    });
  }
  return pending;
}

/** Загвар бүрийн сүүдэр/гэрлийн өнгө, хүч. */
const STYLE = {
  paper: { shadow: [74, 58, 38], shadowMax: 0.62, light: [255, 252, 242], lightMax: 0.55 },
  chalk: { shadow: [38, 48, 60], shadowMax: 0.55, light: [255, 255, 255], lightMax: 0.6 },
  night: { shadow: [0, 0, 0], shadowMax: 0.85, light: [236, 226, 204], lightMax: 0.3 },
};

/**
 * Проекцоор хөрвүүлсэн хотгор гүдгэрийг data URL болгон буцаана.
 * @returns {Promise<string|null>}
 */
export async function renderRelief(projection, width, height, theme = 'paper') {
  if (!projection.invert) return null;
  const gray = await loadPixels();
  const st = STYLE[theme] ?? STYLE.paper;

  // Нягтрал: retina дэлгэцэд 2x хүртэл, гэхдээ ~3 сая пикселээс хэтрэхгүй.
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(dpr, Math.sqrt(3_000_000 / (width * height)));
  const W = Math.max(1, Math.round(width * scale));
  const H = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const out = ctx.createImageData(W, H);
  const o = out.data;

  const { lng0, lng1, lat0, lat1, width: mw, height: mh, flat } = meta;
  const kx = (mw - 1) / (lng1 - lng0);
  const ky = (mh - 1) / (lat1 - lat0);
  const darkSpan = flat * 0.6;
  const lightSpan = (255 - flat) * 0.85;

  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const ll = projection.invert([(x + 0.5) / scale, (y + 0.5) / scale]);
      if (!ll) continue;
      const fx = (ll[0] - lng0) * kx;
      const fy = (lat1 - ll[1]) * ky;
      if (fx < 0 || fy < 0 || fx >= mw - 1 || fy >= mh - 1) continue;
      // Хоёр шугаман интерполяц.
      const ix = fx | 0;
      const iy = fy | 0;
      const tx = fx - ix;
      const ty = fy - iy;
      const i = iy * mw + ix;
      const v = (gray[i] * (1 - tx) + gray[i + 1] * tx) * (1 - ty)
        + (gray[i + mw] * (1 - tx) + gray[i + mw + 1] * tx) * ty;
      const d = v - flat;
      const p = (y * W + x) * 4;
      if (d < -1) {
        const a = Math.min(1, -d / darkSpan) * st.shadowMax;
        o[p] = st.shadow[0]; o[p + 1] = st.shadow[1]; o[p + 2] = st.shadow[2]; o[p + 3] = a * 255;
      } else if (d > 1) {
        const a = Math.min(1, d / lightSpan) * st.lightMax;
        o[p] = st.light[0]; o[p + 1] = st.light[1]; o[p + 2] = st.light[2]; o[p + 3] = a * 255;
      }
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL('image/png');
}
