import { useMemo } from 'react';
import { RELATION_META } from '../lib/eras.js';
import { regionColor } from '../lib/palette.js';
import { eventsOfRegion, relationsFor, regionsById } from '../lib/data.js';
import { href } from '../lib/router.js';

function Swatch({ id, hatched }) {
  const c = regionColor(id);
  return (
    <span
      className={`swatch ${hatched ? 'hatched' : ''}`}
      style={hatched ? { '--c': c } : { background: c }}
      aria-hidden="true"
    />
  );
}

function RelationList({ year, regionId, activeById, onHighlight, onSelectRegion }) {
  const list = useMemo(() => relationsFor(year, regionId), [year, regionId]);
  if (list.length === 0) {
    return (
      <p className="drawer-hint-sub">
        {regionId ? 'Энэ онд тус улсын бүртгэгдсэн харилцаа байхгүй.' : 'Энэ онд бүртгэгдсэн харилцаа байхгүй.'}
      </p>
    );
  }
  return (
    <ul className="rel-list">
      {list.map((rel) => {
        const meta = RELATION_META[rel.type] ?? { label: rel.type, tone: 'neutral' };
        return (
          <li
            key={rel.id}
            className="rel-item"
            onMouseEnter={() => onHighlight(rel.parties)}
            onMouseLeave={() => onHighlight(null)}
            onClick={() => onSelectRegion(rel.parties.find((p) => p !== regionId) ?? rel.parties[0])}
          >
            <div className="rel-head">
              <span className={`rel-type ${meta.tone}`}>{meta.label}</span>
              <span className="rel-years">{rel.from}–{rel.to}</span>
            </div>
            <div className="rel-parties">
              {rel.parties.map((pid) => (
                <span key={pid} className="region-chip">
                  <Swatch id={pid} hatched={activeById[pid]?.subordinate} />
                  {regionsById[pid]?.name ?? pid}
                </span>
              ))}
            </div>
            <p className="rel-title">{rel.title}</p>
            <p className="rel-desc">{rel.description}</p>
          </li>
        );
      })}
    </ul>
  );
}

export default function RegionDrawer({
  year,
  region,
  activeRegions,
  onClose,
  onHighlight,
  onSelectRegion,
  onOpenEvent,
}) {
  const activeById = useMemo(
    () => Object.fromEntries(activeRegions.map((r) => [r.id, r])),
    [activeRegions]
  );
  const regionEvents = useMemo(() => (region ? eventsOfRegion(region.id) : []), [region]);

  if (!region) {
    return (
      <aside className="drawer" aria-label="Бүс нутаг">
        <div className="drawer-body">
          <p className="drawer-hint">
            Газрын зураг дээрх улсыг товшоод тухайн үеийн байдал, харилцаа, үйл явдлыг нь уншина уу.
          </p>
          <div className="drawer-section">
            <div className="drawer-section-title">
              <span>{year} онд газрын зурагт</span>
              <span>{activeRegions.length} улс</span>
            </div>
            <ul className="drawer-legend">
              {activeRegions.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => onSelectRegion(r.id)}>
                    <Swatch id={r.id} hatched={r.subordinate} />
                    {r.name}
                    <span className="epoch">{r.epoch.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="drawer-section">
            <div className="drawer-section-title">
              <span>Энэ оны харилцаа</span>
            </div>
            <RelationList
              year={year}
              regionId={null}
              activeById={activeById}
              onHighlight={onHighlight}
              onSelectRegion={onSelectRegion}
            />
          </div>
        </div>
      </aside>
    );
  }

  const { name, epoch } = region;

  return (
    <aside className="drawer" aria-label={name}>
      <div className="drawer-body">
        <div className="drawer-region">
          <button type="button" className="icon-btn drawer-close" onClick={onClose} aria-label="Хаах">
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <div className="drawer-eyebrow">
            <Swatch id={region.id} hatched={region.subordinate} />
            <span className="years">{epoch.from}–{epoch.to}</span>
          </div>
          <h2 className="drawer-name">{name}</h2>
          <p className="drawer-epoch">{epoch.label}</p>
          <p className="drawer-annotation">{epoch.annotation}</p>
        </div>

        <div className="drawer-section">
          <div className="drawer-section-title">
            <span>{year} оны харилцаа</span>
          </div>
          <RelationList
            year={year}
            regionId={region.id}
            activeById={activeById}
            onHighlight={onHighlight}
            onSelectRegion={onSelectRegion}
          />
        </div>

        <div className="drawer-section">
          <div className="drawer-section-title">
            <span>Үйл явдал · {regionEvents.length}</span>
            <a href={href.events('', region.id)}>Он дараалалд →</a>
          </div>
          <ul className="ev-list">
            {regionEvents.map((ev) => (
              <li key={ev.id}>
                <button
                  type="button"
                  className={`ev-item ${Math.abs(ev.year - year) <= 12 ? 'near' : ''}`}
                  onClick={() => onOpenEvent(ev)}
                >
                  <span className="y">{ev.year}</span>
                  <span className="t">{ev.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
