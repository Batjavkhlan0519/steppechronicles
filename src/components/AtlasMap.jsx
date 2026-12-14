import { useEffect, useId, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { makeProjection, polygonFeature, arcFeature, fullExtent } from '../lib/geo.js';
import { useBasemap } from '../lib/useBasemap.js';
import { useSize } from '../lib/useSize.js';
import { regionColor, regionInk } from '../lib/palette.js';
import places from '../data/places.json';
import { useI18n } from '../i18n/I18n.jsx';

/**
 * CSS дэх prefers-reduced-motion дүрэм d3-ийн JS шилжилтэд нөлөөлдөггүй тул
 * үргэлжлэх хугацааг эндээс тэглэнэ. Нуугдсан таб дээр rAF ажиллахгүй тул
 * шилжилт хөлдөж үлддэг — тэр тохиолдолд шууд утгыг нь тавина.
 */
function motionMs(ms) {
  if (typeof window === 'undefined') return ms;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce || document.hidden) return 0;
  return ms;
}

function withMotion(selection, ms) {
  return ms === 0 ? selection : selection.transition().duration(ms);
}

/**
 * Он тасралтгүй өөрчлөгдөхөд (тоглуулах, нүүрний зураг) массив мөр бүр шинээр
 * үүсдэг ч агуулга нь ховор өөрчлөгдөнө. Гарын үсэг адил бол өмнөх массивыг
 * буцааж, d3-ийн шилжилтийг мөр бүрд дахин эхлүүлэхээс сэргийлнэ.
 */
function useStable(list, signature) {
  const ref = useRef({ signature: null, list });
  if (ref.current.signature !== signature) ref.current = { signature, list };
  return ref.current.list;
}

/**
 * Нурууны шугамын дагуух хөндлөн зураасууд (хэвлэмэл атласын уулын тэмдэг).
 * Зураасын урт нурууны төгсгөл рүү нарийсч, тогтмол бус хэмнэлтэй байна.
 */
function hachures(pts, maxLen, degPx) {
  if (pts.length < 2) return '';
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  const step = Math.max(1.6, degPx * 0.22);
  let seg = 0;
  let out = '';
  for (let s = step / 2, i = 0; s < total; s += step, i += 1) {
    while (seg < pts.length - 2 && cum[seg + 1] < s) seg += 1;
    const span = cum[seg + 1] - cum[seg] || 1;
    const t = (s - cum[seg]) / span;
    const [x0, y0] = pts[seg];
    const [x1, y1] = pts[seg + 1];
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const dx = (x1 - x0) / span;
    const dy = (y1 - y0) / span;
    const taper = Math.sin(Math.PI * Math.min(1, Math.max(0, s / total))) ** 0.6;
    const jitter = 0.55 + 0.45 * Math.abs(Math.sin(i * 2.399));
    const len = maxLen * taper * jitter;
    if (len < 0.8) continue;
    // Сүүдэртэй (зүүн өмнөд) тал урт.
    const a = len * 0.55;
    const b = len * 1.0;
    out += `M${(x - dy * -a).toFixed(1)},${(y + dx * -a).toFixed(1)}L${(x - dy * b).toFixed(1)},${(y + dx * b).toFixed(1)}`;
  }
  return out;
}

/** Нээлттэй шугамын Чайкины зөөлрүүлэлт — төгсгөлийн цэгүүд хэвээр. */
function smoothLine(points, iterations = 3) {
  let pts = points;
  for (let it = 0; it < iterations; it += 1) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      out.push([0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1], [0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}

// Жижиг нуурын нэр зөвхөн ойртуулахад гарна.
const SMALL_LAKES = new Set(['Хөх нуур', 'Иссык-Куль', 'Хөвсгөл', 'Увс', 'Зайсан']);

// Газрын зураг дээр хаалтан доторх тодотголыг хасна — бүрэн нэр нь тайлбар,
// самбарт үлдэнэ. ("Халх (Чин улсын Ар Монгол)" → "Халх")
const shortLabel = (s) => s.replace(/\s*\([^)]*\)\s*/g, ' ').trim();

export default function AtlasMap({
  regions: regionsIn,
  events: eventsIn = [],
  selectedId = null,
  highlightIds = null,
  focusRegionId = null,
  activeEventId = null,
  interactive = true,
  showZoom = true,
  padding = 8,
  insetLeft = 0,
  onSelectRegion,
  onSelectEvent,
  onBackgroundClick,
  className = '',
  ariaLabel,
  children,
}) {
  const { t, lang, dark } = useI18n();
  const { ref: frameRef, width, height } = useSize();
  const svgRef = useRef(null);
  const zoomRef = useRef(null);
  const clipId = `land-${useId().replace(/:/g, '')}`;
  const land = useBasemap();
  const [k, setK] = useState(1);
  const [tip, setTip] = useState(null);

  // Дуудагч бүрд шинэ функц ирдэг тул хамгийн сүүлийнхийг ref-д хадгална —
  // эс тэгвэл рендер бүрд d3-ийн шилжилт дахин эхэлж, тэмдэг бүдэг үлддэг.
  const cb = useRef({});
  cb.current = { onSelectRegion, onSelectEvent, onBackgroundClick };

  const regions = useStable(
    regionsIn,
    regionsIn.map((r) => `${r.id}:${r.epoch.from}:${r.subordinate ? 1 : 0}:${r.epoch.label}`).join('|')
  );
  const events = useStable(eventsIn, eventsIn.map((e) => `${e.id}:${e.title}`).join('|'));

  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const ready = w > 1 && h > 1;
  // Нарийн дэлгэцэд бичээсийг цөөрүүлж, жижигрүүлнэ.
  const dense = w < 640;

  const projection = useMemo(() => makeProjection(w, h, { padding, insetLeft }), [w, h, padding, insetLeft]);
  const path = useMemo(() => d3.geoPath(projection), [projection]);
  const panExtent = useMemo(() => fullExtent(projection, w, h), [projection, w, h]);
  // Жижиг зурагт (нүүр, өгүүлэмж) нэрийг багасгаж давхцлыг цөөрүүлнэ.
  const labelScale = Math.min(1, Math.max(0.78, w / 1150));
  const landPath = useMemo(() => (land ? path(land) : null), [land, path]);
  const graticulePath = useMemo(() => path(d3.geoGraticule().step([10, 10])()), [path]);
  const lakePaths = useMemo(
    () => places.lakes.map((l) => ({ name: lang === 'mn' ? l.name : l.en ?? l.name, d: path(polygonFeature(l.polygon)) })),
    [path, lang]
  );
  /* — Газрын гадарга —
     Нуруу бүрийг нурууны шугамаар нь зурж, бүдгэрүүлсэн өргөн зурвас, сүүдэр,
     гэрэлтэй тал, нарийн оройн шугамаар хэвлэмэл атласын хотгор гүдгэрийг
     дуурайлгана. Өргөнийг градусаар тооцож, зургийн хэмжээнд тааруулна. */
  const terrain = useMemo(() => {
    const tr = places.terrain;
    if (!tr) return null;
    const a = projection([92, 45]);
    const b = projection([93, 45]);
    const degPx = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 10;
    return {
      degPx,
      ranges: tr.ranges.map((r) => {
        const coords = smoothLine(r.line, 3);
        return {
          id: r.id,
          w: r.w * degPx * 1.1,
          d: path({ type: 'LineString', coordinates: coords }),
          hachures: hachures(coords.map((c) => projection(c)).filter(Boolean), r.w * degPx * 0.42, degPx),
        };
      }),
      plateaus: tr.plateaus.map((pl) => ({ id: pl.id, d: path(polygonFeature(pl.polygon)) })),
      deserts: tr.deserts.map((ds) => ({ id: ds.id, d: path(polygonFeature(ds.polygon)) })),
    };
  }, [path, projection]);

  const riverPaths = useMemo(
    () =>
      (places.rivers ?? []).map((r) => ({
        name: lang === 'mn' ? r.name : r.en ?? r.name,
        d: path({ type: 'LineString', coordinates: smoothLine(r.line) }),
      })),
    [path, lang]
  );
  const cities = useMemo(
    () =>
      (places.cities ?? [])
        .map((c) => {
          const xy = projection(c.lngLat);
          if (!xy) return null;
          const minK = c.tier === 1 ? (dense ? 1.4 : 1) : dense ? 2.4 : 1.7;
          return { ...c, label: lang === 'mn' ? c.name : c.en ?? c.name, x: xy[0], y: xy[1], minK };
        })
        .filter(Boolean),
    [projection, dense, lang]
  );
  const placeLabels = useMemo(
    () =>
      places.labels
        .map((p) => {
          const xy = projection(p.lngLat);
          if (!xy) return null;
          let minK = 1;
          if (p.kind === 'lake' && SMALL_LAKES.has(p.name)) minK = 1.7;
          else if (dense && p.kind !== 'sea') minK = 1.6;
          return { ...p, label: lang === 'mn' ? p.name : p.en ?? p.name, x: xy[0], y: xy[1], minK };
        })
        .filter(Boolean),
    [projection, dense, lang]
  );

  // Том улс эхэлж зурагдаж, жижиг (захирагдмал) улс дээр нь давхарлана.
  // Төв нь өөр том улсын дотор орших улсыг "захирагдмал" гэж үзэж зураастай будна.
  const layered = useMemo(() => {
    const feats = regions.map((r) => {
      const feat = polygonFeature(r.epoch.polygon);
      return { ...r, key: `${r.id}:${r.epoch.from}`, feat, area: d3.geoArea(feat), centroid: d3.geoCentroid(feat) };
    });
    for (const r of feats) {
      r.subordinate = feats.some(
        (o) => o !== r && o.area > r.area * 1.5 && d3.geoContains(o.feat, r.centroid)
      );
    }
    return feats.sort((a, b) => b.area - a.area);
  }, [regions]);

  /* ---------- Ойртуулах, зөөх ---------- */
  useEffect(() => {
    if (!interactive || !ready) return undefined;
    const svgEl = svgRef.current;
    const svg = d3.select(svgEl);
    const layer = svg.select('g.zoom-layer');
    const zoom = d3.zoom()
      .scaleExtent([1, 7])
      .translateExtent(panExtent)
      .extent([[0, 0], [w, h]])
      .on('zoom', (ev) => {
        layer.attr('transform', ev.transform);
        svgEl.style.setProperty('--k', ev.transform.k);
        svgEl.style.setProperty('--ks', Math.sqrt(ev.transform.k));
        setK(ev.transform.k);
        setTip(null);
      });
    svg.call(zoom).on('dblclick.zoom', null);
    zoomRef.current = zoom;
    return () => { svg.on('.zoom', null); };
  }, [interactive, ready, w, h, panExtent]);

  const zoomBy = (factor) => {
    if (!zoomRef.current) return;
    const sel = d3.select(svgRef.current);
    const ms = motionMs(220);
    if (ms === 0) sel.call(zoomRef.current.scaleBy, factor);
    else sel.transition().duration(ms).call(zoomRef.current.scaleBy, factor);
  };
  const zoomReset = () => {
    if (!zoomRef.current) return;
    const sel = d3.select(svgRef.current);
    const ms = motionMs(350);
    if (ms === 0) sel.call(zoomRef.current.transform, d3.zoomIdentity);
    else sel.transition().duration(ms).call(zoomRef.current.transform, d3.zoomIdentity);
  };

  /* ---------- Сонирхсон бүс рүү нисэх ---------- */
  const focus = layered.find((r) => r.id === focusRegionId) ?? null;
  const focusKey = focus ? focus.key : null;
  useEffect(() => {
    if (!focusKey || !zoomRef.current || !ready) return;
    const r = layered.find((x) => x.key === focusKey);
    if (!r) return;
    const [[x0, y0], [x1, y1]] = path.bounds(r.feat);
    const bw = x1 - x0;
    const bh = y1 - y0;
    if (!(bw > 0 && bh > 0)) return;
    const scale = Math.max(1, Math.min(4.5, 0.55 / Math.max(bw / w, bh / h)));
    const t = d3.zoomIdentity
      .translate(w / 2, h / 2)
      .scale(scale)
      .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    const sel = d3.select(svgRef.current);
    const ms = motionMs(1100);
    if (ms === 0) sel.call(zoomRef.current.transform, t);
    else sel.transition().duration(ms).ease(d3.easeCubicInOut).call(zoomRef.current.transform, t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, ready, w, h]);

  /* ---------- Улсын будаг ----------
     Эпох солигдоход хэлбэрийг морфлохгүй (өнцгийн тоо зөрвөл завсрын дүрс
     эвдэрдэг) — хуучныг бүдгэрүүлж, шинийг гаргана. Тиймээс түлхүүр нь
     улс + эпохийн эхлэл. */
  useEffect(() => {
    if (!ready) return;
    const svg = d3.select(svgRef.current);
    const hi = highlightIds && highlightIds.length > 0 ? new Set(highlightIds) : null;
    const dimFor = (d) => (hi ? !hi.has(d.id) : false);
    const mutedFor = (d) => (!hi && selectedId ? selectedId !== d.id : false);

    const g = svg.select('g.regions');
    const sel = g.selectAll('g.region').data(layered, (d) => d.key);
    withMotion(sel.exit(), motionMs(450)).style('opacity', 0).remove();

    const enter = sel.enter().append('g').attr('class', 'region').style('opacity', 0);
    enter.append('path').attr('class', 'region-fill');
    enter.append('path').attr('class', 'region-hatch');
    enter.append('path').attr('class', 'region-edge').attr('vector-effect', 'non-scaling-stroke');

    const all = enter.merge(sel);
    all.order();
    all
      .classed('selected', (d) => d.id === selectedId)
      .classed('dim', dimFor)
      .classed('muted', mutedFor)
      .classed('subordinate', (d) => d.subordinate)
      .on('click', (ev, d) => {
        if (!interactive) return;
        ev.stopPropagation();
        cb.current.onSelectRegion?.(d.id);
      });
    withMotion(all, motionMs(550)).style('opacity', 1);
    all.select('path.region-fill').attr('d', (d) => path(d.feat)).attr('fill', (d) => regionColor(d.id));
    all.select('path.region-hatch')
      .attr('d', (d) => (d.subordinate ? path(d.feat) : null))
      .attr('fill', (d) => `url(#hatch-${d.id})`);
    all.select('path.region-edge').attr('d', (d) => path(d.feat)).attr('stroke', (d) => regionInk(d.id, dark));
  }, [layered, selectedId, highlightIds, path, interactive, ready, dark]);

  /* ---------- Улсын нэр ---------- */
  useEffect(() => {
    if (!ready) return;
    const svg = d3.select(svgRef.current);
    const hi = highlightIds && highlightIds.length > 0 ? new Set(highlightIds) : null;
    const dimFor = (d) => (hi ? !hi.has(d.id) : selectedId ? selectedId !== d.id : false);

    // Нэрийн цэг дээр үйл явдлын тэмдэг байвал нэрийг доош нь зөөнө
    // (тэмдгийн оны бичээс дээшээ гардаг).
    const kNow = d3.zoomTransform(svgRef.current).k || 1;
    const markerPts = events.map((e) => projection(e.lngLat)).filter(Boolean);
    const labelXY = (d) => {
      const [x, y] = projection(d.epoch.labelLngLat);
      const near = markerPts.some(([mx, my]) => Math.abs(mx - x) < 70 / kNow && Math.abs(my - y) < 16 / kNow);
      return [x, near ? y + 20 / kNow : y];
    };

    const lab = svg.select('g.region-labels').selectAll('text.region-label').data(layered, (d) => d.id);
    lab.exit().remove();
    const labAll = lab.enter().append('text').attr('class', 'region-label').attr('text-anchor', 'middle')
      .attr('x', (d) => labelXY(d)[0]).attr('y', (d) => labelXY(d)[1])
      .merge(lab);
    // Хөдөлгөөнгүй (нүүрний) зурагт хүрээнээс гадуур нэрийг тасалж харуулахгүй.
    const off = (d) => {
      if (interactive) return false;
      const [x, y] = labelXY(d);
      return x < 24 || x > w - 24 || y < 12 || y > h - 12;
    };
    labAll
      .classed('dim', dimFor)
      .classed('off', off)
      .attr('fill', (d) => regionInk(d.id, dark))
      .text((d) => shortLabel(d.epoch.label));
    labAll
      .attr('x', (d) => labelXY(d)[0])
      .attr('y', (d) => labelXY(d)[1]);

    /* — Нэрийн давхцал —
       Улсын нэр (том улс эхэлж) хоорондоо давхцвал доош/дээш шилжүүлнэ.
       Дараа нь улсын нэр, тэмдэгтэй давхцсан газарзүйн, хотын нэрийг нууна. */
    // Бүх хайрцгийг дэлгэцийн координатаар хэмжинэ — бичээс бүр өөрийн
    // transform-тэй тул getBBox() нийтлэг орон зайд байдаггүй.
    const pad = 3;
    const boxOf = (node) => {
      const b = node.getBoundingClientRect();
      return { x0: b.left - pad, y0: b.top - pad, x1: b.right + pad, y1: b.bottom + pad };
    };
    const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    const placed = [];
    labAll.each(function place() {
      if (this.classList.contains('off')) return;
      const y0 = Number(this.getAttribute('y'));
      const step = (13 * labelScale) / kNow;
      for (const dy of [0, step, -step, 2 * step, -2 * step, 3 * step]) {
        this.setAttribute('y', y0 + dy);
        const box = boxOf(this);
        if (!placed.some((p) => hit(p, box))) { placed.push(box); return; }
      }
      this.setAttribute('y', y0);
      placed.push(boxOf(this));
    });
    const marks = [];
    svg.selectAll('g.event-marker circle.event-ring').each(function mark() { marks.push(boxOf(this)); });
    const blockers = placed.concat(marks);
    const free = (box) => !blockers.some((p) => hit(p, box));

    // Хотууд эхэлж (нийслэл түрүүлж): нэр нь баруун талдаа, багтахгүй бол
    // зүүн талдаа; аль нь ч багтахгүй бол тэмдэгтэйгээ хамт нуугдана.
    const cityNodes = svg.selectAll('g.cities g.city').nodes()
      .sort((p, q) => Number(p.dataset.tier) - Number(q.dataset.tier));
    for (const g of cityNodes) {
      g.classList.remove('collide');
      if (g.classList.contains('hidden')) continue;
      const text = g.querySelector('text');
      const mark = g.querySelector('rect');
      text.setAttribute('text-anchor', 'start');
      text.setAttribute('x', 5.5 / kNow);
      let box = boxOf(text);
      if (!free(box)) {
        text.setAttribute('text-anchor', 'end');
        text.setAttribute('x', -5.5 / kNow);
        box = boxOf(text);
      }
      const markBox = boxOf(mark);
      if (free(box) && free(markBox)) blockers.push(box, markBox);
      else g.classList.add('collide');
    }

    svg.selectAll('g.place-labels text').each(function cull() {
      this.classList.remove('collide');
      if (this.classList.contains('hidden')) return;
      const box = boxOf(this);
      if (free(box)) blockers.push(box);
      else this.classList.add('collide');
    });
  }, [layered, events, selectedId, highlightIds, projection, ready, interactive, w, h, dark, k, lang, labelScale]);

  /* ---------- Үйл явдлын тэмдэг ---------- */
  useEffect(() => {
    if (!ready) return;
    const svgEl = svgRef.current;
    const svg = d3.select(svgEl);
    const g = svg.select('g.events');
    const sel = g.selectAll('g.event-marker').data(events, (d) => d.id);
    withMotion(sel.exit(), motionMs(300)).style('opacity', 0).remove();

    const enter = sel.enter().append('g').attr('class', 'event-marker').style('opacity', 0)
      .attr('transform', (d) => {
        const [x, y] = projection(d.lngLat);
        return `translate(${x},${y})`;
      });
    enter.append('circle').attr('class', 'event-pulse');
    enter.append('circle').attr('class', 'event-hit');
    enter.append('circle').attr('class', 'event-ring');
    enter.append('circle').attr('class', 'event-dot');
    enter.append('text').attr('class', 'event-year').attr('text-anchor', 'middle').text((d) => d.year);

    const all = enter.merge(sel);
    all
      .classed('active', (d) => d.id === activeEventId)
      .on('click', (ev, d) => {
        ev.stopPropagation();
        setTip(null);
        cb.current.onSelectEvent?.(d);
      })
      .on('mouseenter', (ev, d) => {
        const t = d3.zoomTransform(svgEl);
        const [x, y] = t.apply(projection(d.lngLat));
        setTip({ x, y, title: d.title, year: d.year });
      })
      .on('mouseleave', () => setTip(null));
    withMotion(all, motionMs(450))
      .style('opacity', 1)
      .attr('transform', (d) => {
        const [x, y] = projection(d.lngLat);
        return `translate(${x},${y})`;
      });
  }, [events, activeEventId, projection, ready]);

  /* ---------- Оны бичээсийг шигших ----------
     Ойрхон тэмдгүүдийн он давхцахгүй; ойртуулахад дахин гарна.
     Шилжилтгүй тул зөөх бүрд ажиллахад аюулгүй. */
  useEffect(() => {
    if (!ready) return;
    const svgEl = svgRef.current;
    const kNow = d3.zoomTransform(svgEl).k || 1;
    const placed = [];
    const labelled = new Set();
    const ordered = [...events].sort((a, b) =>
      a.id === activeEventId ? -1 : b.id === activeEventId ? 1 : a.year - b.year
    );
    for (const e of ordered) {
      const p = projection(e.lngLat);
      if (!p) continue;
      const clash = placed.some(([px, py]) => Math.abs(px - p[0]) < 36 / kNow && Math.abs(py - p[1]) < 18 / kNow);
      if (!clash || e.id === activeEventId) { placed.push(p); labelled.add(e.id); }
    }
    d3.select(svgEl).selectAll('g.event-marker')
      .classed('no-label', (d) => !labelled.has(d.id))
      .select('text.event-year').attr('y', -13 / kNow);
  }, [events, activeEventId, projection, ready, k]);

  /* ---------- Харилцааны нум ---------- */
  const arcs = useMemo(() => {
    if (!highlightIds || highlightIds.length < 2) return [];
    const pts = highlightIds
      .map((id) => layered.find((r) => r.id === id)?.epoch.labelLngLat)
      .filter(Boolean);
    const out = [];
    for (let i = 0; i < pts.length - 1; i += 1) out.push(path(arcFeature(pts[i], pts[i + 1])));
    return out;
  }, [highlightIds, layered, path]);

  const cls = ['atlas-map', interactive ? 'interactive' : 'ambient', dense ? 'dense' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={frameRef} className={cls}>
      {ready && (
        <svg
          ref={svgRef}
          className="atlas-svg"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={ariaLabel ?? t('map.aria')}
          style={{ '--ls': labelScale }}
          onClick={() => cb.current.onBackgroundClick?.()}
        >
          <defs>
            {landPath && (
              <clipPath id={clipId}>
                <path d={landPath} />
              </clipPath>
            )}
            {terrain && (
              <>
                <filter id={`${clipId}-relief`} x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation={terrain.degPx * 0.55} />
                </filter>
                <filter id={`${clipId}-soft`} x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation={terrain.degPx * 0.6} />
                </filter>
                <pattern id={`${clipId}-stipple`} patternUnits="userSpaceOnUse" width="6" height="6">
                  <circle className="stipple-dot" cx="1.5" cy="1.5" r="0.75" />
                  <circle className="stipple-dot" cx="4.5" cy="4.5" r="0.6" />
                </pattern>
              </>
            )}
            {regions.map((r) => (
              <pattern
                key={r.id}
                id={`hatch-${r.id}`}
                patternUnits="userSpaceOnUse"
                width="7"
                height="7"
                patternTransform="rotate(45)"
              >
                <line x1="0" y1="0" x2="0" y2="7" stroke={regionColor(r.id)} strokeWidth="1.4" />
              </pattern>
            ))}
          </defs>
          <g className="zoom-layer">
            <rect className="sea" width={w} height={h} />
            <path className="graticule" d={graticulePath} />
            {landPath && <path className="land" d={landPath} vectorEffect="non-scaling-stroke" />}
            {terrain && landPath && (
              <g className="terrain" clipPath={`url(#${clipId})`} aria-hidden="true">
                <g filter={`url(#${clipId}-soft)`}>
                  {terrain.plateaus.map((pl) => <path key={pl.id} className="plateau" d={pl.d} />)}
                </g>
                {terrain.deserts.map((ds) => (
                  <path key={ds.id} className="desert" d={ds.d} fill={`url(#${clipId}-stipple)`} />
                ))}
                <g filter={`url(#${clipId}-relief)`}>
                  {terrain.ranges.map((r) => (
                    <path
                      key={`s-${r.id}`}
                      className="relief"
                      d={r.d}
                      strokeWidth={r.w}
                      transform={`translate(${terrain.degPx * 0.15},${terrain.degPx * 0.2})`}
                    />
                  ))}
                </g>
                {terrain.ranges.map((r) => (
                  <path key={`h-${r.id}`} className="hachure" d={r.hachures} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
            )}
            {/* Улсын будгийг хуурай газраар таслана — далай руу асгарахгүй. */}
            <g className="regions" clipPath={landPath ? `url(#${clipId})` : undefined} />
            <g className="rivers" aria-hidden="true">
              {riverPaths.map((r) => (
                <path key={r.name} className="river" d={r.d} vectorEffect="non-scaling-stroke">
                  <title>{r.name}</title>
                </path>
              ))}
            </g>
            <g className="lakes">
              {lakePaths.map((l) => (
                <path key={l.name} className="lake" d={l.d} vectorEffect="non-scaling-stroke">
                  <title>{l.name}</title>
                </path>
              ))}
            </g>
            <g className="arcs">
              {arcs.map((d, i) => (
                <path key={i} className="relation-arc" d={d} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            <g className="place-labels" aria-hidden="true">
              {placeLabels.map((p) => (
                <text
                  key={p.name}
                  className={`place ${p.kind} ${k < p.minK ? 'hidden' : ''} ${!interactive && (p.x < 24 || p.x > w - 24 || p.y < 12 || p.y > h - 12) ? 'off' : ''}`}
                  textAnchor="middle"
                  transform={`translate(${p.x},${p.y}) rotate(${p.angle ?? 0})`}
                >
                  {p.label}
                </text>
              ))}
            </g>
            <g className="cities" aria-hidden="true">
              {cities.map((c) => (
                <g
                  key={c.name}
                  className={`city tier-${c.tier} ${k < c.minK ? 'hidden' : ''}`}
                  data-tier={c.tier}
                  transform={`translate(${c.x},${c.y})`}
                >
                  <rect className="city-mark" x={-2.4 / k} y={-2.4 / k} width={4.8 / k} height={4.8 / k} />
                  <text y={3.5 / k}>{c.label}</text>
                </g>
              ))}
            </g>
            <g className="region-labels" aria-hidden="true" />
            <g className="events" />
          </g>
        </svg>
      )}

      {!land && <div className="map-loading">{t('map.loading')}</div>}

      {tip && (
        <div className="map-tip" style={{ left: tip.x, top: tip.y }}>
          <div className="tip-year">{tip.year}</div>
          {tip.title}
        </div>
      )}

      {interactive && showZoom && (
        <div className="map-zoom" role="group" aria-label={t('map.zoom')}>
          <button type="button" onClick={() => zoomBy(1.6)} disabled={k >= 7} aria-label={t('map.zoomIn')}>+</button>
          <button type="button" onClick={() => zoomBy(1 / 1.6)} disabled={k <= 1} aria-label={t('map.zoomOut')}>−</button>
          <button type="button" onClick={zoomReset} disabled={k <= 1.001} aria-label={t('map.zoomReset')}>
            {Math.round(k * 100)}%
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
