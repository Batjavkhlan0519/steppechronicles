import { useState } from 'react';

/* Өнгө нь гүн хөх дэвсгэр дээр уншигдахаар тохируулагдсан. */
const RELATION_TYPE_META = {
  war: { label: 'Дайн', color: '#ec6b52', symbol: '⚔' },
  rivalry: { label: 'Өрсөлдөөн', color: '#e09258', symbol: '⚡' },
  alliance: { label: 'Холбоо', color: '#94c481', symbol: '⚭' },
  treaty: { label: 'Гэрээ', color: '#9db8e4', symbol: '⚖' },
  submission: { label: 'Захирагдал', color: '#c09a6e', symbol: '⤓' },
  tributary: { label: 'Алба татвар', color: '#d6a862', symbol: '↩' },
  patronage: { label: 'Ивээл', color: '#d3a4ce', symbol: '✦' },
  trade: { label: 'Худалдаа', color: '#74c3a0', symbol: '⇄' },
};

function RegionTab({ region, year }) {
  if (!region) {
    return (
      <div className="panel-empty">
        <p className="hint">Газрын зураг дээрх бүсийг товшоод дэлгэрэнгүй уншина уу.</p>
        <p className="hint-sub">Үзэж буй он · {year}</p>
      </div>
    );
  }
  const { name, epoch } = region;
  return (
    <div className="panel-region">
      <div className="swatch-row">
        <span className="swatch" style={{ background: epoch.color }} />
        <span className="epoch-years">{epoch.from}–{epoch.to}</span>
      </div>
      <h2 className="region-name">{name}</h2>
      <p className="epoch-sub">{epoch.label}</p>
      <p className="annotation">{epoch.annotation}</p>
      <p className="viewing">Үзэж буй он · {year}</p>
    </div>
  );
}

function RelationsTab({ relations, regions, year, selectedRegionId, onHover, onClick }) {
  const regionsById = Object.fromEntries(regions.map((r) => [r.id, r]));
  const active = relations.filter((r) => year >= r.from && year <= r.to);
  const filtered = selectedRegionId
    ? active.filter((r) => r.parties.includes(selectedRegionId))
    : active;

  if (filtered.length === 0) {
    return (
      <div className="panel-empty">
        <p className="hint">
          {selectedRegionId
            ? 'Энэ онд тус улсын бүртгэгдсэн харилцаа байхгүй.'
            : 'Энэ онд бүртгэгдсэн харилцаа байхгүй.'}
        </p>
        <p className="hint-sub">Үзэж буй он · {year}</p>
      </div>
    );
  }

  return (
    <div className="panel-relations">
      <p className="relations-header">
        {year} онд {filtered.length} идэвхтэй харилцаа
        {selectedRegionId && ` — ${regionsById[selectedRegionId]?.name ?? '…'}-тай холбоотой`}
      </p>
      <ul className="relation-list">
        {filtered.map((rel) => {
          const meta = RELATION_TYPE_META[rel.type] ?? RELATION_TYPE_META.war;
          return (
            <li
              key={rel.id}
              className="relation-card"
              style={{ color: meta.color }}
              onMouseEnter={() => onHover(rel.parties)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onClick(rel.parties[0])}
            >
              <div className="relation-card-head">
                <span className="relation-type" style={{ color: meta.color }}>
                  <span className="relation-symbol">{meta.symbol}</span> {meta.label}
                </span>
                <span className="relation-years">{rel.from}–{rel.to}</span>
              </div>
              <div className="relation-parties">
                {rel.parties.map((pid, i) => {
                  const r = regionsById[pid];
                  return (
                    <span key={pid} className="party-pill">
                      <span
                        className="party-swatch"
                        style={{ background: r?.epoch?.color ?? '#666' }}
                      />
                      {r?.name ?? pid}
                      {i < rel.parties.length - 1 && <span className="party-sep"> · </span>}
                    </span>
                  );
                })}
              </div>
              <p className="relation-title">{rel.title}</p>
              <p className="relation-desc">{rel.description}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function SidePanel({
  year,
  region,
  regions,
  relations,
  selectedRegionId,
  onClose,
  onHighlight,
  onSelectRegion,
}) {
  const [tab, setTab] = useState('region');

  return (
    <aside className="side-panel">
      <div className="panel-tabs">
        <button
          className={`tab ${tab === 'region' ? 'active' : ''}`}
          onClick={() => setTab('region')}
        >
          Бүс нутаг
        </button>
        <button
          className={`tab ${tab === 'relations' ? 'active' : ''}`}
          onClick={() => setTab('relations')}
        >
          Харилцаа
        </button>
        {region && (
          <button className="panel-close" onClick={onClose} aria-label="Хаах">
            ×
          </button>
        )}
      </div>

      <div className="panel-body">
        {tab === 'region' && <RegionTab region={region} year={year} />}
        {tab === 'relations' && (
          <RelationsTab
            relations={relations}
            regions={regions}
            year={year}
            selectedRegionId={selectedRegionId}
            onHover={onHighlight}
            onClick={onSelectRegion}
          />
        )}
      </div>
    </aside>
  );
}
