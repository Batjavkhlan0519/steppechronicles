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
export function makeProjection(width, height, { padding = 0, box = null, insetLeft = 0 } = {}) {
  const proj = d3.geoConicEqualArea()
    .parallels([30, 60])
    .rotate([-92, 0])
    .center([0, 44]);

  const chosen = box ?? ((width - insetLeft) / height < 1.15 ? CORE_BOX : FIT_BOX);
  proj.fitExtent([[padding + insetLeft, padding], [width - padding, height - padding]], boxFeature(chosen));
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
 * Чайкины зүсэлт — гараар зурсан шулуун ирмэгийг зөөлөн муруй болгоно.
 * Хүрээ, талбай бараг өөрчлөгдөхгүй; зөвхөн өнцөг нь мохоно.
 */
export function smoothRing(points, iterations = 2) {
  let pts = points;
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
    pts = pts.slice(0, -1);
  }
  for (let it = 0; it < iterations; it += 1) {
    const out = [];
    for (let i = 0; i < pts.length; i += 1) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      out.push([0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1]);
      out.push([0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1]);
    }
    pts = out;
  }
  return pts;
}

/**
 * Хаагдаагүй олон өнцөгтөөс GeoJSON Feature үүсгэнэ (ирмэгийг зөөлрүүлж).
 * Гадна цагираг буруу чиглэлтэй (бөмбөрцгийн үлдсэн хэсгийг дүрсэлсэн) бол эргүүлнэ.
 */
export function polygonFeature(polygon, { smooth = true } = {}) {
  const base = smooth ? smoothRing(polygon) : polygon;
  const ring = base.concat([base[0]]);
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
