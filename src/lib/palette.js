import { color as d3color } from 'd3';

/**
 * Улс бүрийн өнгө — үйл явдлын дараалал биш, улсыг дагана. Хэзээ ч
 * дахин хуваарилагдахгүй.
 *
 * Цаасан дэвсгэр (#f4f0e6) дээр газрын зураг дээр хил залгадаг 23 хос
 * улсын хувьд өнгөний сохролын (protan/deutan) ялгаа ΔE ≥ 8-ийг 21 хос
 * давсан; Монгол–Орос (7.0), Зүүнгар–Хошууд (7.6) хоёр нь 6–8 хүрээнд —
 * олон өнцөгт бүр өөрийн нэрийн бичээстэй тул зөвшөөрөгдөнө.
 * Чин улсын алт, Могулын шафран нь 3:1 контрастаас доогуур — том тунгалаг
 * будаг тул нэрийн бичээсээр нөхөгдөнө.
 */
export const REGION_COLOR = {
  khalkha: '#2450a0',
  mongols: '#a9702c',
  dzungar: '#1d8fa8',
  khoshut: '#a8437a',
  qing: '#d4a72c',
  ming: '#a3313f',
  russia: '#2f6a2c',
  kazakh: '#8a8f2a',
  mughal: '#df862a',
  persia: '#c9486b',
  ottoman: '#5b3d9e',
  joseon: '#5a78bd',
};

const FALLBACK = '#7a7365';

export function regionColor(id) {
  return REGION_COLOR[id] ?? FALLBACK;
}

const inkCache = new Map();

/** Бичээс, хүрээнд ашиглах хувилбар — цайвар дэвсгэрт бараан, шөнийн загварт цайвар. */
export function regionInk(id, dark = false) {
  const key = `${id}:${dark ? 1 : 0}`;
  if (!inkCache.has(key)) {
    const c = d3color(regionColor(id));
    inkCache.set(key, c ? (dark ? c.brighter(0.9) : c.darker(0.9)).formatHex() : FALLBACK);
  }
  return inkCache.get(key);
}

/** Цайвар өнгөн дээр бараан бичвэр хэрэгтэй эсэх. */
export function isLight(hex) {
  const c = d3color(hex)?.rgb();
  if (!c) return false;
  return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255 > 0.62;
}
