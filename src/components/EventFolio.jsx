import { useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { makeProjection, polygonFeature } from '../lib/geo.js';
import { useBasemap } from '../lib/useBasemap.js';
import { regionColor } from '../lib/palette.js';
import { eraForYear } from '../lib/eras.js';
import { useI18n } from '../i18n/I18n.jsx';

const LW = 200;
const LH = 140;

/** Жижиг байршлын зураг — тухайн үеийн улсын хүрээ ба үйл явдлын цэг. */
function Locator({ event }) {
  const { data } = useI18n();
  const { regionsById, epochForYear } = data;
  const land = useBasemap();
  const projection = useMemo(() => makeProjection(LW, LH, { padding: 4 }), []);
  const path = useMemo(() => d3.geoPath(projection), [projection]);
  const landPath = useMemo(() => (land ? path(land) : null), [land, path]);
  const region = regionsById[event.regionId];
  const epoch = region ? epochForYear(region, event.year) : null;
  const regionPath = epoch ? path(polygonFeature(epoch.polygon)) : null;
  const [px, py] = projection(event.lngLat) ?? [0, 0];

  return (
    <div className="locator" aria-hidden="true">
      <svg viewBox={`0 0 ${LW} ${LH}`}>
        <rect className="sea" width={LW} height={LH} />
        {landPath && <path className="land" d={landPath} />}
        {regionPath && <path className="region-fill" d={regionPath} fill={regionColor(event.regionId)} />}
        <circle className="loc-ring" cx={px} cy={py} r={7} />
        <circle className="loc-dot" cx={px} cy={py} r={3} />
      </svg>
    </div>
  );
}

export default function EventFolio({ event, onClose, onOpen, onShowOnMap }) {
  const { t, lang, data } = useI18n();
  const { events, regionsById } = data;
  const [qOpen, qClose] = lang === 'en' ? ['“', '”'] : ['«', '»'];
  const sheetRef = useRef(null);
  const restoreRef = useRef(null);

  const idx = events.findIndex((e) => e.id === event.id);
  const prev = idx > 0 ? events[idx - 1] : null;
  const next = idx < events.length - 1 ? events[idx + 1] : null;
  const region = regionsById[event.regionId];
  const era = eraForYear(event.year);

  // Фокусыг хуудсанд барьж, хаахад буцаана. Дэвсгэр гүйлгэхийг зогсооно.
  useEffect(() => {
    restoreRef.current = document.activeElement;
    sheetRef.current?.focus();
    document.body.classList.add('no-scroll');
    return () => {
      document.body.classList.remove('no-scroll');
      const el = restoreRef.current;
      if (el && typeof el.focus === 'function') el.focus();
    };
  }, []);

  useEffect(() => {
    sheetRef.current?.scrollIntoView?.({ block: 'start' });
    const overlay = sheetRef.current?.parentElement;
    if (overlay) overlay.scrollTop = 0;
  }, [event.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      const typing = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
      if (typing) return;
      if (e.key === 'ArrowRight' && next) { e.preventDefault(); onOpen(next.id); }
      if (e.key === 'ArrowLeft' && prev) { e.preventDefault(); onOpen(prev.id); }
      if (e.key === 'Tab') {
        const f = sheetRef.current?.querySelectorAll('button:not(:disabled), [href], input, [tabindex]:not([tabindex="-1"])');
        if (!f || f.length === 0) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, onOpen, prev, next]);

  const verified = !!event.source?.verified;

  return (
    <div className="folio-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <article
        className="folio"
        ref={sheetRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="folio-title"
      >
        <button type="button" className="icon-btn folio-close" onClick={onClose} aria-label={t('close')}>
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <header className="folio-head">
          <div>
            <div className="folio-eyebrow">
              <span className="folio-year">{event.year}</span>
              <span className="sep">·</span>
              <span className="region-chip">
                <span className="swatch" style={{ background: regionColor(event.regionId) }} />
                {region?.name ?? event.regionId}
              </span>
              {era && (
                <>
                  <span className="sep">·</span>
                  <span className="t-eyebrow">{t(`era.${era.from}`)}</span>
                </>
              )}
            </div>
            <h1 id="folio-title" className="folio-title">{event.title}</h1>
          </div>
          <Locator event={event} />
        </header>

        <div className="folio-body">
          {event.cards.map((card, i) => (
            <section key={i} className="folio-section">
              <h3>{card.heading}</h3>
              <p>{card.body}</p>
            </section>
          ))}

          {verified && (
            <section className="folio-section">
              <h3>{t('folio.quote')}</h3>
              <blockquote className="folio-quote">
                <p>{qOpen}{event.source.quote}{qClose}</p>
                <cite>— {event.source.attribution}</cite>
              </blockquote>
              <p className="folio-quote-note">
                <span className="verify-badge yes">{t('folio.verified')}</span>
                <span>{t('folio.verifiedNote')}</span>
              </p>
            </section>
          )}
        </div>

        <footer className="folio-foot">
          <button type="button" className="folio-nav prev" disabled={!prev} onClick={() => prev && onOpen(prev.id)}>
            <span className="dir">{t('folio.prev')}</span>
            {prev && <span className="ttl"><b>{prev.year}</b>{prev.title}</span>}
          </button>
          <button type="button" className="btn small" onClick={() => onShowOnMap(event)}>
            {t('folio.showMap')}
          </button>
          <button type="button" className="folio-nav next" disabled={!next} onClick={() => next && onOpen(next.id)}>
            <span className="dir">{t('folio.next')}</span>
            {next && <span className="ttl"><b>{next.year}</b>{next.title}</span>}
          </button>
        </footer>
      </article>
    </div>
  );
}
