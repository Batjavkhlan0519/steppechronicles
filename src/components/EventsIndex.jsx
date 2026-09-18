import { useMemo } from 'react';

function centuryOf(year) {
  return Math.floor(year / 100) * 100;
}

const CENTURY_LABEL = {
  1500: 'XVI зуун',
  1600: 'XVII зуун',
  1700: 'XVIII зуун',
  1800: 'XIX зуун',
  1900: 'XX зууны эхэн',
};

export default function EventsIndex({
  events,
  regions,
  query,
  onQuery,
  regionFilter,
  onRegionFilter,
  onOpenEvent,
}) {
  const regionsById = useMemo(
    () => Object.fromEntries(regions.map((r) => [r.id, r])),
    [regions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((e) => (regionFilter ? e.regionId === regionFilter : true))
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          String(e.year).includes(q) ||
          e.cards.some((c) => c.body.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.year - b.year);
  }, [events, query, regionFilter]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const e of filtered) {
      const c = centuryOf(e.year);
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(e);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  // Бүс нутгийг үйл явдлын тоогоор эрэмбэлж шүүлтүүрт харуулна.
  const regionCounts = useMemo(() => {
    const counts = {};
    events.forEach((e) => { counts[e.regionId] = (counts[e.regionId] || 0) + 1; });
    return regions
      .map((r) => ({ ...r, count: counts[r.id] || 0 }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [events, regions]);

  return (
    <div className="index-view">
      <div className="index-toolbar">
        <div className="index-search">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Бүх үйл явдлаас хайх…"
            aria-label="Үйл явдал хайх"
            spellCheck="false"
          />
          {query && (
            <button className="index-clear" onClick={() => onQuery('')} aria-label="Цэвэрлэх">×</button>
          )}
        </div>
        <p className="index-count" aria-live="polite">
          {filtered.length} үйл явдал
        </p>
      </div>

      <div className="index-filters" role="group" aria-label="Бүс нутгаар шүүх">
        <button
          className={`chip ${!regionFilter ? 'active' : ''}`}
          onClick={() => onRegionFilter(null)}
        >
          Бүгд <span className="chip-n">{events.length}</span>
        </button>
        {regionCounts.map((r) => (
          <button
            key={r.id}
            className={`chip ${regionFilter === r.id ? 'active' : ''}`}
            onClick={() => onRegionFilter(regionFilter === r.id ? null : r.id)}
          >
            <span className="chip-dot" style={{ background: r.epochs[0]?.color }} />
            {r.name} <span className="chip-n">{r.count}</span>
          </button>
        ))}
      </div>

      <div className="index-scroll">
        {groups.length === 0 && (
          <p className="index-empty">Илэрц олдсонгүй. Өөр түлхүүр үг оролдоно уу.</p>
        )}
        {groups.map(([century, list]) => (
          <section key={century} className="index-group">
            <h3 className="index-century">
              {CENTURY_LABEL[century] ?? century}
              <span className="index-century-n">{list.length}</span>
            </h3>
            <ul className="index-list">
              {list.map((e) => {
                const region = regionsById[e.regionId];
                return (
                  <li key={e.id}>
                    <button className="index-row" onClick={() => onOpenEvent(e.id)}>
                      <span className="index-year">{e.year}</span>
                      <span className="index-title">{e.title}</span>
                      <span className="index-region">
                        <span
                          className="index-dot"
                          style={{ background: region?.epochs[0]?.color ?? '#666' }}
                        />
                        {region?.name ?? e.regionId}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
