import { useMemo, useState } from 'react';
import AtlasMap from '../components/AtlasMap.jsx';
import Timeline from '../components/Timeline.jsx';
import RegionDrawer from '../components/RegionDrawer.jsx';
import { activeRegionsFor, visibleEventsFor, events, YEAR_MIN, YEAR_MAX } from '../lib/data.js';
import { regionColor } from '../lib/palette.js';
import * as d3 from 'd3';
import { polygonFeature } from '../lib/geo.js';

/** Захирагдмал улсыг тайлбарт зураастай харуулахын тулд газрын зурагтай адил дүрмээр тодорхойлно. */
function withSubordinate(regions) {
  const feats = regions.map((r) => {
    const feat = polygonFeature(r.epoch.polygon);
    return { ...r, area: d3.geoArea(feat), centroid: d3.geoCentroid(feat), feat };
  });
  return feats.map((r) => ({
    ...r,
    subordinate: feats.some((o) => o !== r && o.area > r.area * 1.5 && d3.geoContains(o.feat, r.centroid)),
  }));
}

export default function Atlas({ year, regionId, activeEventId, onChange, onOpenEvent }) {
  const [playing, setPlaying] = useState(false);
  const [highlightIds, setHighlightIds] = useState(null);

  const regions = useMemo(() => withSubordinate(activeRegionsFor(year)), [year]);
  const visible = useMemo(() => visibleEventsFor(year), [year]);
  const selected = regionId ? regions.find((r) => r.id === regionId) ?? null : null;

  const setYear = (y) => onChange({ year: y });
  const selectRegion = (id) => {
    setHighlightIds(null);
    onChange({ regionId: id });
  };

  return (
    <div className="view atlas">
      <div className="atlas-stage">
        <AtlasMap
          regions={regions}
          events={visible}
          selectedId={regionId}
          highlightIds={highlightIds}
          activeEventId={activeEventId}
          onSelectRegion={selectRegion}
          onSelectEvent={(ev) => { setPlaying(false); onOpenEvent(ev.id, ev.year); }}
          onBackgroundClick={() => selectRegion(null)}
        >
          <div className="map-legend" aria-label="Тайлбар">
            <div className="map-legend-title">{Math.round(year)} онд</div>
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`legend-item ${regionId === r.id ? 'active' : ''}`}
                onClick={() => selectRegion(regionId === r.id ? null : r.id)}
                onMouseEnter={() => setHighlightIds([r.id])}
                onMouseLeave={() => setHighlightIds(null)}
              >
                <span
                  className={`swatch ${r.subordinate ? 'hatched' : ''}`}
                  style={r.subordinate ? { '--c': regionColor(r.id) } : { background: regionColor(r.id) }}
                />
                {r.name}
              </button>
            ))}
          </div>
        </AtlasMap>

        <Timeline
          min={YEAR_MIN}
          max={YEAR_MAX}
          value={year}
          onChange={setYear}
          events={events}
          activeEventId={activeEventId}
          onEventClick={(ev) => onOpenEvent(ev.id, ev.year)}
          playing={playing}
          onTogglePlay={setPlaying}
        />
      </div>

      <RegionDrawer
        year={Math.round(year)}
        region={selected}
        activeRegions={regions}
        onClose={() => selectRegion(null)}
        onHighlight={setHighlightIds}
        onSelectRegion={selectRegion}
        onOpenEvent={(ev) => onOpenEvent(ev.id, ev.year)}
      />
    </div>
  );
}
