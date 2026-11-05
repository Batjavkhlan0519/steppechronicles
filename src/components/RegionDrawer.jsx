import { useMemo } from 'react';
import { RELATION_TONE } from '../lib/eras.js';
import { regionColor } from '../lib/palette.js';
import { href } from '../lib/router.js';
import { useI18n } from '../i18n/I18n.jsx';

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
  const { t, data } = useI18n();
  const list = useMemo(() => data.relationsFor(year, regionId), [data, year, regionId]);
  if (list.length === 0) {
    return <p className="drawer-hint-sub">{t(regionId ? 'drawer.noRelRegion' : 'drawer.noRel')}</p>;
  }
  return (
    <ul className="rel-list">
      {list.map((rel) => (
        <li
          key={rel.id}
          className="rel-item"
          onMouseEnter={() => onHighlight(rel.parties)}
          onMouseLeave={() => onHighlight(null)}
          onClick={() => onSelectRegion(rel.parties.find((p) => p !== regionId) ?? rel.parties[0])}
        >
          <div className="rel-head">
            <span className={`rel-type ${RELATION_TONE[rel.type] ?? 'neutral'}`}>{t(`rel.${rel.type}`)}</span>
            <span className="rel-years">{rel.from}–{rel.to}</span>
          </div>
          <div className="rel-parties">
            {rel.parties.map((pid) => (
              <span key={pid} className="region-chip">
                <Swatch id={pid} hatched={activeById[pid]?.subordinate} />
                {data.regionsById[pid]?.name ?? pid}
              </span>
            ))}
          </div>
          <p className="rel-title">{rel.title}</p>
          <p className="rel-desc">{rel.description}</p>
        </li>
      ))}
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
  const { t, data } = useI18n();
  const activeById = useMemo(
    () => Object.fromEntries(activeRegions.map((r) => [r.id, r])),
    [activeRegions]
  );
  const regionEvents = useMemo(() => (region ? data.eventsOfRegion(region.id) : []), [data, region]);

  if (!region) {
    return (
      <aside className="drawer" aria-label={t('drawer.aria')}>
        <div className="drawer-body">
          <p className="drawer-hint">{t('drawer.hint')}</p>
          <div className="drawer-section">
            <div className="drawer-section-title">
              <span>{t('drawer.onMap', year)}</span>
              <span>{t('drawer.nPolities', activeRegions.length)}</span>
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
              <span>{t('drawer.relationsNow')}</span>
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
          <button type="button" className="icon-btn drawer-close" onClick={onClose} aria-label={t('close')}>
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
            <span>{t('drawer.relationsIn', year)}</span>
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
            <span>{t('drawer.events', regionEvents.length)}</span>
            <a href={href.events('', region.id)}>{t('drawer.toChrono')}</a>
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
