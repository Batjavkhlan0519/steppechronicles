import { useEffect, useMemo, useRef } from 'react';

/** Он цагийг хүрээлэх түүхэн эрин үеүд — газрын зураг дээрх өөрчлөлтөд утга нэмнэ. */
const ERAS = [
  { from: 1500, to: 1633, label: 'Монголын задрал' },
  { from: 1634, to: 1690, label: 'Манж ба Ойрадын мандал' },
  { from: 1691, to: 1757, label: 'Чин улсын өргөтгөл' },
  { from: 1758, to: 1859, label: 'Хошууны тогтвортой үе' },
  { from: 1860, to: 1911, label: 'Задрал ба тусгаар тогтнол' },
];

export default function Timeline({
  min, max, value, onChange, events, onEventClick, playing, onTogglePlay,
}) {
  const pct = (year) => ((year - min) / (max - min)) * 100;
  const rafRef = useRef(null);
  const lastTickRef = useRef(0);

  const sorted = useMemo(() => [...events].sort((a, b) => a.year - b.year), [events]);
  const prev = useMemo(
    () => [...sorted].reverse().find((e) => e.year < value) ?? null,
    [sorted, value]
  );
  const next = useMemo(() => sorted.find((e) => e.year > value) ?? null, [sorted, value]);

  const currentEra = ERAS.find((e) => value >= e.from && value <= e.to);

  // Тоглуулах явцад одоогийн оныг ref-ээр хөтөлнө — ингэснээр state updater
  // дотор гаж нөлөө (onTogglePlay) дуудахаас зайлсхийнэ.
  const yearRef = useRef(value);
  useEffect(() => { yearRef.current = value; }, [value]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return undefined;
    }
    const YEARS_PER_SEC = 26;
    lastTickRef.current = performance.now();

    const tick = (now) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      const nextY = yearRef.current + dt * YEARS_PER_SEC;
      if (nextY >= max) {
        onChange(max);
        onTogglePlay(false);
        return;
      }
      yearRef.current = nextY;
      onChange(nextY);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, max, onChange, onTogglePlay]);

  return (
    <div className="timeline">
      <div className="timeline-top">
        <button
          className={`play-btn ${playing ? 'playing' : ''}`}
          onClick={() => {
            if (!playing && value >= max) onChange(min);
            onTogglePlay(!playing);
          }}
          aria-label={playing ? 'Түр зогсоох' : 'Цаг хугацааг тоглуулах'}
          title={playing ? 'Түр зогсоох (Зай)' : 'Тоглуулах (Зай)'}
        >
          {playing ? (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <rect x="3" y="2.5" width="3" height="9" rx="1" fill="currentColor" />
              <rect x="8" y="2.5" width="3" height="9" rx="1" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2.5l8 4.5-8 4.5z" fill="currentColor" />
            </svg>
          )}
        </button>

        <button
          className="jump-btn"
          disabled={!prev}
          onClick={() => prev && onChange(prev.year)}
          title={prev ? `${prev.year}: ${prev.title}` : 'Өмнөх үйл явдал байхгүй'}
        >
          <span className="jump-arrow">←</span>
          {prev ? prev.year : '—'}
        </button>

        <div className="timeline-year-wrap">
          <span className="timeline-year">{Math.round(value)}</span>
          {currentEra && <span className="timeline-era">{currentEra.label}</span>}
        </div>

        <button
          className="jump-btn"
          disabled={!next}
          onClick={() => next && onChange(next.year)}
          title={next ? `${next.year}: ${next.title}` : 'Дараагийн үйл явдал байхгүй'}
        >
          {next ? next.year : '—'}
          <span className="jump-arrow">→</span>
        </button>
      </div>

      <div className="timeline-track-wrap">
        <div className="timeline-eras" aria-hidden="true">
          {ERAS.map((e) => (
            <span
              key={e.from}
              className={`era-band ${currentEra?.from === e.from ? 'active' : ''}`}
              style={{ left: `${pct(e.from)}%`, width: `${pct(e.to) - pct(e.from)}%` }}
              title={e.label}
            />
          ))}
        </div>

        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={Math.round(value)}
          onChange={(e) => { onTogglePlay(false); onChange(Number(e.target.value)); }}
          className="timeline-input"
          aria-label="Он сонгох"
          aria-valuetext={`${Math.round(value)} он`}
        />

        <div className="timeline-events">
          {sorted.map((ev) => (
            <button
              key={ev.id}
              className={`timeline-event ${Math.abs(ev.year - value) <= 10 ? 'near' : ''}`}
              style={{ left: `${pct(ev.year)}%` }}
              title={`${ev.year}: ${ev.title}`}
              aria-label={`${ev.year}: ${ev.title}`}
              onClick={(e) => {
                e.preventDefault();
                onTogglePlay(false);
                onChange(ev.year);
                onEventClick(ev);
              }}
            >
              <span className="timeline-event-dot" />
              <span className="timeline-event-label">{ev.year}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="timeline-ticks" aria-hidden="true">
        {[1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900].map((t) => (
          <span key={t} className="timeline-tick" style={{ left: `${pct(t)}%` }}>{t}</span>
        ))}
      </div>
    </div>
  );
}
