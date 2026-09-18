import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';

const WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json';

const PROJECTIONS = {
  naturalEarth1: d3.geoNaturalEarth1,
  equalEarth: d3.geoEqualEarth,
  mercator: d3.geoMercator,
};

/**
 * CSS дэх prefers-reduced-motion дүрэм нь d3-ийн JS шилжилтэд нөлөөлдөггүй тул
 * үргэлжлэх хугацааг эндээс тусад нь тэглэнэ. Мөн нуугдсан таб дээр rAF
 * ажиллахгүй тул шилжилт хөлдөж үлддэг — тэр тохиолдолд шууд утгыг нь тавина.
 */
function motionMs(ms) {
  if (typeof window === 'undefined') return ms;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce || document.hidden) return 0;
  return ms;
}

/**
 * Хугацаа 0 бол шилжилтийн механизмыг бүрэн алгасана. (duration(0) гэсэн ч
 * d3 нэг rAF хүлээдэг тул нуугдсан таб дээр утга огт тавигдахгүй үлдэнэ.)
 */
function withMotion(selection, ms) {
  return ms === 0 ? selection : selection.transition().duration(ms);
}

export default function MapView({
  viewBox,
  projectionConfig,
  regions,
  events,
  highlightIds,
  selectedId,
  focusRegionId,
  onSelectRegion,
  onSelectEvent,
}) {
  const svgRef = useRef(null);
  const zoomBehaviorRef = useRef(null);
  const [land, setLand] = useState(null);
  const [countries, setCountries] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    let cancelled = false;
    fetch(WORLD_URL)
      .then((r) => r.json())
      .then((topo) => {
        if (cancelled) return;
        setLand(feature(topo, topo.objects.land));
        setCountries(feature(topo, topo.objects.countries));
      })
      .catch((err) => console.error('basemap load failed', err));
    return () => {
      cancelled = true;
    };
  }, []);

  const [, , w, h] = viewBox;

  const projection = useMemo(() => {
    const projFn = PROJECTIONS[projectionConfig.type] ?? d3.geoNaturalEarth1;
    const proj = projFn();
    const [[lng0, lat0], [lng1, lat1]] = projectionConfig.fitBox;
    const pad = projectionConfig.padding ?? 20;
    proj.fitExtent(
      [[pad, pad], [w - pad, h - pad]],
      {
        type: 'Polygon',
        coordinates: [[
          [lng0, lat0], [lng1, lat0], [lng1, lat1], [lng0, lat1], [lng0, lat0],
        ]],
      }
    );
    return proj;
  }, [projectionConfig, w, h]);

  const pathGen = useMemo(() => d3.geoPath(projection), [projection]);

  const regionPathFor = (polygon) => {
    const feat = {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [polygon.concat([polygon[0]])] },
    };
    return pathGen(feat);
  };

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const zoomLayer = svg.select('g.zoom-layer');
    const [x0, y0] = viewBox;

    const zoomBehavior = d3
      .zoom()
      .scaleExtent([1, 8])
      .translateExtent([[x0, y0], [x0 + w, y0 + h]])
      .on('zoom', (event) => {
        zoomLayer.attr('transform', event.transform);
        setZoomScale(event.transform.k);
      });

    svg.call(zoomBehavior);
    zoomBehaviorRef.current = zoomBehavior;

    return () => {
      svg.on('.zoom', null);
    };
  }, [viewBox, w, h]);

  const zoomBy = (factor) => {
    if (!zoomBehaviorRef.current) return;
    const sel = d3.select(svgRef.current);
    const ms = motionMs(200);
    if (ms === 0) sel.call(zoomBehaviorRef.current.scaleBy, factor);
    else sel.transition().duration(ms).call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const zoomReset = () => {
    if (!zoomBehaviorRef.current) return;
    const sel = d3.select(svgRef.current);
    const ms = motionMs(300);
    if (ms === 0) sel.call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    else sel.transition().duration(ms).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  // Түүх горимд алхам солигдоход сонирхсон бүс рүү зөөлөн ниснэ.
  useEffect(() => {
    if (!focusRegionId || !zoomBehaviorRef.current) return;
    const region = regions.find((r) => r.id === focusRegionId);
    if (!region) return;

    const poly = region.epoch.polygon;
    const feat = {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [poly.concat([poly[0]])] },
    };
    const [[bx0, by0], [bx1, by1]] = pathGen.bounds(feat);
    const bw = bx1 - bx0;
    const bh = by1 - by0;
    if (!Number.isFinite(bw) || !Number.isFinite(bh) || bw <= 0 || bh <= 0) return;

    const scale = Math.max(1, Math.min(5, 0.62 / Math.max(bw / w, bh / h)));
    const cx = (bx0 + bx1) / 2;
    const cy = (by0 + by1) / 2;
    const transform = d3.zoomIdentity
      .translate(w / 2, h / 2)
      .scale(scale)
      .translate(-cx, -cy);

    const sel = d3.select(svgRef.current);
    const ms = motionMs(900);
    if (ms === 0) {
      sel.call(zoomBehaviorRef.current.transform, transform);
    } else {
      sel.transition().duration(ms).ease(d3.easeCubicInOut)
        .call(zoomBehaviorRef.current.transform, transform);
    }
  }, [focusRegionId, regions, pathGen, w, h]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);

    const g = svg.select('g.regions');
    const polys = g.selectAll('path.region').data(regions, (d) => d.id);

    withMotion(polys.exit(), motionMs(400)).attr('opacity', 0).remove();

    const opacityFor = (d) => {
      if (highlightIds && highlightIds.length > 0) {
        return highlightIds.includes(d.id) ? 0.78 : 0.12;
      }
      if (selectedId && selectedId !== d.id) return 0.32;
      return 0.6;
    };

    const entered = polys
      .enter()
      .append('path')
      .attr('class', 'region')
      .attr('opacity', 0)
      .attr('d', (d) => regionPathFor(d.epoch.polygon))
      .attr('fill', (d) => d.epoch.color)
      .attr('stroke', (d) => d.epoch.color)
      .attr('stroke-width', 1)
      .attr('stroke-linejoin', 'round')
      .on('click', (event, d) => {
        event.stopPropagation();
        onSelectRegion(d.id);
      });

    withMotion(entered.merge(polys), motionMs(550))
      .attr('opacity', opacityFor)
      .attr('d', (d) => regionPathFor(d.epoch.polygon))
      .attr('fill', (d) => d.epoch.color)
      .attr('stroke', (d) => d.epoch.color)
      .attr('stroke-width', (d) => (selectedId === d.id ? 2 : 1));

    const labels = g.selectAll('text.region-label').data(regions, (d) => d.id);
    labels.exit().remove();
    const labelsAll = labels
      .enter()
      .append('text')
      .attr('class', 'region-label')
      .attr('text-anchor', 'middle')
      .attr('pointer-events', 'none')
      .merge(labels);

    withMotion(labelsAll, motionMs(550))
      .attr('x', (d) => projection(d.epoch.labelLngLat)[0])
      .attr('y', (d) => projection(d.epoch.labelLngLat)[1])
      .attr('opacity', (d) => {
        if (highlightIds && highlightIds.length > 0) {
          return highlightIds.includes(d.id) ? 1 : 0.18;
        }
        return 1;
      })
      .text((d) => d.epoch.label);

    const eventG = svg.select('g.events');
    const dots = eventG.selectAll('g.event-marker').data(events, (d) => d.id);

    withMotion(dots.exit(), motionMs(300)).attr('opacity', 0).remove();

    const dotsEnter = dots
      .enter()
      .append('g')
      .attr('class', 'event-marker')
      .attr('opacity', 0)
      .style('cursor', 'pointer')
      .on('click', (e, d) => {
        e.stopPropagation();
        onSelectEvent(d);
      });

    dotsEnter
      .append('circle')
      .attr('class', 'event-hit')
      .attr('r', 14)
      .attr('fill', 'transparent');

    dotsEnter
      .append('circle')
      .attr('class', 'event-ring')
      .attr('r', 5.5)
      .attr('fill', 'none')
      .attr('stroke', '#f2f1ee')
      .attr('stroke-width', 2);

    dotsEnter
      .append('circle')
      .attr('class', 'event-dot')
      .attr('r', 3.6)
      .attr('fill', '#d94f34');

    dotsEnter
      .append('text')
      .attr('class', 'event-year')
      .attr('y', -13)
      .attr('text-anchor', 'middle')
      .text((d) => d.year);

    const allDots = dotsEnter.merge(dots);
    withMotion(allDots, motionMs(450))
      .attr('opacity', 1)
      .attr('transform', (d) => {
        const [x, y] = projection(d.lngLat);
        return `translate(${x},${y})`;
      });
  }, [regions, events, selectedId, highlightIds, projection, pathGen, onSelectRegion, onSelectEvent]);

  return (
    <>
      <svg
        ref={svgRef}
        className="map-svg"
        viewBox={viewBox.join(' ')}
        preserveAspectRatio="xMidYMid meet"
        onClick={() => onSelectRegion(null)}
      >
        <g className="zoom-layer">
          <rect x={viewBox[0]} y={viewBox[1]} width={w} height={h} fill="#101114" />

          <path
            d={pathGen(d3.geoGraticule10())}
            fill="none"
            stroke="#1e2024"
            strokeWidth={0.5}
          />

          <g className="basemap">
            {land && (
              <path
                d={pathGen(land)}
                fill="#242527"
                stroke="#34363a"
                strokeWidth={0.6}
                strokeLinejoin="round"
              />
            )}
            {countries &&
              countries.features.map((f, i) => (
                <path
                  key={`${f.id}-${i}`}
                  d={pathGen(f)}
                  fill="none"
                  stroke="#34363a"
                  strokeWidth={0.4}
                  opacity={0.6}
                />
              ))}
          </g>

          <g className="regions" />
          <g className="events" />
        </g>
      </svg>

      <div className="map-zoom-controls">
        <button
          className="zoom-btn"
          onClick={() => zoomBy(1.6)}
          disabled={zoomScale >= 8}
          aria-label="Ойртуулах"
          title="Ойртуулах"
        >
          +
        </button>
        <button
          className="zoom-btn"
          onClick={() => zoomBy(1 / 1.6)}
          disabled={zoomScale <= 1}
          aria-label="Холдуулах"
          title="Холдуулах"
        >
          −
        </button>
        <button
          className="zoom-btn zoom-reset"
          onClick={zoomReset}
          disabled={zoomScale <= 1}
          aria-label="Анхны байдалд оруулах"
          title="Анхны байдалд оруулах"
        >
          {Math.round(zoomScale * 100)}%
        </button>
      </div>
    </>
  );
}
