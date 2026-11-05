import { useMemo, useState } from 'react';
import { REGION_GROUPS } from '../lib/eras.js';
import { regionColor, isLight } from '../lib/palette.js';
import { YEAR_MIN, YEAR_MAX } from '../lib/data.js';
import { useI18n } from '../i18n/I18n.jsx';

const W = 1000;
const LABEL_W = 176;
const ROW_H = 30;
const BAR_H = 18;
const GROUP_H = 34;
const TOP = 30;
const TICKS = [1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900];

/** 12 улсын 411 жил — эпох бүр нэг зурвас. Товшвол атлас тэр он руу очно. */
export default function EmpireChart({ year = null, onPick }) {
  const { t, data } = useI18n();
  const { regions, regionsById } = data;
  const [hover, setHover] = useState(null);
  const [tip, setTip] = useState(null);

  const x = (y) => LABEL_W + ((y - YEAR_MIN) / (YEAR_MAX + 1 - YEAR_MIN)) * (W - LABEL_W - 8);

  const rows = useMemo(() => {
    const out = [];
    let y = TOP;
    for (const g of REGION_GROUPS) {
      out.push({ kind: 'group', label: t(g.key), y });
      y += GROUP_H;
      for (const id of g.ids) {
        const r = regionsById[id];
        if (!r) continue;
        out.push({ kind: 'row', region: r, y });
        y += ROW_H;
      }
      y += 6;
    }
    return { rows: out, height: y + 8 };
  }, [t, regionsById]);

  const onMove = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    if (px < LABEL_W) { setHover(null); return; }
    const yr = Math.round(YEAR_MIN + ((px - LABEL_W) / (W - LABEL_W - 8)) * (YEAR_MAX + 1 - YEAR_MIN));
    setHover(Math.min(YEAR_MAX, Math.max(YEAR_MIN, yr)));
  };

  return (
    <div className="empire-chart">
      <svg
        viewBox={`0 0 ${W} ${rows.height}`}
        role="img"
        aria-label={t('chart.aria')}
        onMouseMove={onMove}
        onMouseLeave={() => { setHover(null); setTip(null); }}
      >
        {TICKS.map((t) => (
          <g key={t}>
            <line className="ec-grid" x1={x(t)} x2={x(t)} y1={TOP - 6} y2={rows.height - 10} />
            <text className="ec-axis-label" x={x(t)} y={TOP - 12} textAnchor="middle">{t}</text>
          </g>
        ))}
        <line className="ec-grid" x1={x(YEAR_MAX + 1)} x2={x(YEAR_MAX + 1)} y1={TOP - 6} y2={rows.height - 10} />

        {rows.rows.map((row) =>
          row.kind === 'group' ? (
            <text key={row.label} className="ec-group" x={0} y={row.y + 20}>{row.label}</text>
          ) : (
            <g key={row.region.id}>
              <text className="ec-row-label" x={0} y={row.y + BAR_H / 2 + 4}>{row.region.name}</text>
              {row.region.epochs.map((ep) => {
                const x0 = x(ep.from);
                const x1 = x(ep.to + 1);
                const bw = Math.max(2, x1 - x0 - 2);
                const c = regionColor(row.region.id);
                const fits = bw > ep.label.length * 6.4 + 12;
                return (
                  <g
                    key={ep.from}
                    className="ec-bar"
                    onClick={() => onPick?.(Math.round((ep.from + ep.to) / 2), row.region.id)}
                    onMouseEnter={(e) => {
                      const host = e.currentTarget.ownerSVGElement.parentElement.getBoundingClientRect();
                      const b = e.currentTarget.getBoundingClientRect();
                      setTip({
                        x: b.left + b.width / 2 - host.left,
                        y: b.top - host.top,
                        region: row.region.name,
                        label: ep.label,
                        years: `${ep.from}–${ep.to}`,
                      });
                    }}
                    onMouseLeave={() => setTip(null)}
                  >
                    <rect x={x0 + 1} y={row.y} width={bw} height={BAR_H} fill={c} opacity={0.82} />
                    {fits && (
                      <text x={x0 + 8} y={row.y + BAR_H / 2 + 4} fill={isLight(c) ? '#1d1a16' : '#f4f0e6'}>
                        {ep.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )
        )}

        {year !== null && (
          <line className="ec-now-line" x1={x(year)} x2={x(year)} y1={TOP - 6} y2={rows.height - 10} />
        )}
        {hover !== null && (
          <g>
            <line className="ec-hover-line" x1={x(hover)} x2={x(hover)} y1={TOP - 6} y2={rows.height - 10} />
            <text className="ec-hover-year" x={x(hover)} y={rows.height - 0} textAnchor="middle">{hover}</text>
          </g>
        )}
      </svg>

      {tip && (
        <div className="chart-tip" style={{ left: tip.x, top: tip.y }}>
          <div>{tip.region} — {tip.label}</div>
          <div className="tip-years">{tip.years}</div>
        </div>
      )}

      <details className="chart-table">
        <summary>{t('chart.table')}</summary>
        <table>
          <thead>
            <tr><th>{t('chart.thPolity')}</th><th>{t('chart.thYears')}</th><th>{t('chart.thPeriod')}</th></tr>
          </thead>
          <tbody>
            {regions.map((r) =>
              r.epochs.map((ep, i) => (
                <tr key={`${r.id}-${ep.from}`}>
                  <td>{i === 0 ? r.name : ''}</td>
                  <td className="years">{ep.from}–{ep.to}</td>
                  <td>{ep.label}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </details>
    </div>
  );
}
