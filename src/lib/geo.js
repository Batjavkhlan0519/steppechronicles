import * as d3 from 'd3';

/** Атласын бүрэн хамрах хүрээ — [[lng0, lat0], [lng1, lat1]]. */
export const FIT_BOX = [[33, 5], [145, 73]];

/** Босоо (нарийн) дэлгэцэд тааруулах цөм — Монголын ертөнц ба ойрын хөршүүд. */
export const CORE_BOX = [[55, 18], [135, 62]];

/** Хүрээг олон цэгээр дүрсэлсэн олон өнцөгт — fitExtent нарийн тохирно.
 *  Гадна цагираг цагийн зүүний дагуу (d3-geo-гийн бөмбөрцөг олон өнцөгтийн дүрэм). */
export function boxFeature([[x0, y0], [x1, y1]]) {
  const ring = [];
  for (let y = y0; y < y1; y += 2) ring.push([x0, y]);
  for (let x = x0; x < x1; x += 2) ring.push([x, y1]);
  for (let y = y1; y > y0; y -= 2) ring.push([x1, y]);
  for (let x = x1; x > x0; x -= 2) ring.push([x, y0]);
  ring.push([x0, y0]);
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] } };
}

/**
 * Конус тэнцүү талбайт проекц — Дотоод Азийг дэлхийн зургийн захад биш,
 * төвд нь тавьж, өргөргийн шугамыг нумарсан байдлаар харуулна.
 * Босоо хүрээнд бүрэн хүрээг багтаавал зураг өчүүхэн болох тул цөмийг тааруулна.
 */
export function makeProjection(width, height, { padding = 0, box = null } = {}) {
  const proj = d3.geoConicEqualArea()
    .parallels([30, 60])
    .rotate([-92, 0])
    .center([0, 44]);

  const chosen = box ?? (width / height < 1.15 ? CORE_BOX : FIT_BOX);
  proj.fitExtent([[padding, padding], [width - padding, height - padding]], boxFeature(chosen));
  return proj;
}

/** Бүрэн хүрээний дэлгэцийн координат дахь хязгаар — зөөх хязгаарт. */
export function fullExtent(projection, width, height) {
  const [[x0, y0], [x1, y1]] = d3.geoPath(projection).bounds(boxFeature(FIT_BOX));
  return [
    [Math.min(0, x0), Math.min(0, y0)],
    [Math.max(width, x1), Math.max(height, y1)],
  ];
}

/**
 * Хаагдаагүй олон өнцөгтөөс GeoJSON Feature үүсгэнэ. Гадна цагираг буруу
 * чиглэлтэй (бөмбөрцгийн үлдсэн хэсгийг дүрсэлсэн) бол эргүүлнэ.
 */
export function polygonFeature(polygon) {
  const ring = polygon.concat([polygon[0]]);
  const feat = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] } };
  if (d3.geoArea(feat) > 2 * Math.PI) {
    feat.geometry.coordinates[0] = ring.slice().reverse();
  }
  return feat;
}

/** Хоёр цэгийн хоорондох их тойргийн нум. */
export function arcFeature(a, b) {
  return { type: 'Feature', geometry: { type: 'LineString', coordinates: [a, b] } };
}
