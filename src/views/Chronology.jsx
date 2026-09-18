import { useMemo } from 'react';
import { events, regions, regionsById } from '../lib/data.js';
import { CENTURY_LABEL, centuryOf } from '../lib/eras.js';
import { regionColor } from '../lib/palette.js';

function norm(s) {
  return (s || '').toLowerCase().replace(/ё/g, 'е').trim();
}

export default function Chronology({ query, regionFilter, onChange, onOpenEvent }) {
  const q = norm(query);

  const filtered = useMemo(
    () =>
      events
        .filter((e) => (regionFilter ? e.regionId === regionFilter : true))
        .filter((e) => {
          if (!q) return true;
          return (
            norm(e.title).includes(q) ||
            String(e.year).includes(q) ||
            e.cards.some((c) => norm(c.body).includes(q))
          );
        }),
    [q, regionFilter]
  );

  const groups = useMemo(() => {
    const map = new Map();
    for (const e of filtered) {
      const c = centuryOf(e.year);
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(e);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const regionCounts = useMemo(() => {
    const counts = {};
    events.forEach((e) => { counts[e.regionId] = (counts[e.regionId] || 0) + 1; });
    return regions
      .map((r) => ({ ...r, count: counts[r.id] || 0 }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
  }, []);

  return (
    <div className="view chrono">
      <p className="t-eyebrow">Бүх үйл явдал · 1500–1911</p>
      <h1 className="chrono-title" style={{ marginTop: 14 }}>Он дараалал</h1>
      <p className="chrono-lede">
        Далан үйл явдал, зуун бүрээр. Мөр бүр таван хэсэгт уншлага руу нээгдэнэ — уг гарал, үйл
        явдал, үр дагавар, яагаад чухал вэ, урт өв.
      </p>

      <div className="chrono-toolbar">
        <label className="chrono-search">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Нэр, он, эсвэл бичвэрээс хайх…"
            aria-label="Үйл явдал хайх"
            spellCheck="false"
          />
          {query && (
            <button type="button" className="clear" onClick={() => onChange({ query: '' })} aria-label="Цэвэрлэх">×</button>
          )}
        </label>
        <span className="chrono-count" aria-live="polite">{filtered.length} / {events.length}</span>
      </div>

      <div className="chips" role="group" aria-label="Улсаар шүүх">
        <button
          type="button"
          className={`chip ${!regionFilter ? 'active' : ''}`}
          onClick={() => onChange({ regionFilter: null })}
        >
          Бүгд <span className="chip-n">{events.length}</span>
        </button>
        {regionCounts.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`chip ${regionFilter === r.id ? 'active' : ''}`}
            onClick={() => onChange({ regionFilter: regionFilter === r.id ? null : r.id })}
          >
            <span className="swatch" style={{ background: regionColor(r.id) }} />
            {r.name} <span className="chip-n">{r.count}</span>
          </button>
        ))}
      </div>

      {groups.length === 0 && (
        <p className="chrono-empty">Илэрц олдсонгүй. Өөр түлхүүр үг оролдоно уу.</p>
      )}

      {groups.map(([century, list]) => (
        <section key={century} className="century">
          <h2 className="century-label">
            {CENTURY_LABEL[century] ?? century}
            <span className="century-n">{list.length} үйл явдал</span>
          </h2>
          <ul className="ev-rows">
            {list.map((e) => (
              <li key={e.id}>
                <button type="button" className="ev-row" onClick={() => onOpenEvent(e.id)}>
                  <span className="y">{e.year}</span>
                  <span className="t">{e.title}</span>
                  <span className="r region-chip">
                    <span className="swatch" style={{ background: regionColor(e.regionId) }} />
                    {regionsById[e.regionId]?.name ?? e.regionId}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
