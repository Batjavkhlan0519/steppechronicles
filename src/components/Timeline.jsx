import { useEffect, useMemo, useRef, useState } from 'react';
import { ERAS, eraForYear } from '../lib/eras.js';
import { useSize } from '../lib/useSize.js';
import { useI18n } from '../i18n/I18n.jsx';

const YEARS_PER_SEC = 24;
const TICKS = [1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900];

export default function Timeline({
  min, max, value, onChange, events, activeEventId, onEventClick, playing, onTogglePlay,
}) {
  const { t } = useI18n();
  const { ref: trackRef, width: tw } = useSize();
  const [hoverEv, setHoverEv] = useState(null);
  const rafRef = useRef(null);
  const lastTickRef = useRef(0);
  const dragRef = useRef(false);

  const x = (year) => ((year - min) / (max - min)) * tw;
  const pct = (year) => ((year - min) / (max - min)) * 100;
  const yearAt = (clientX) => {
    const rect = trackRef.current.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(min + t * (max - min));
  };

  const prev = useMemo(() => [...events].reverse().find((e) => e.year < value) ?? null, [events, value]);
  const next = useMemo(() => events.find((e) => e.year > value) ?? null, [events, value]);
  const era = eraForYear(Math.round(value));

  /* ---------- Тоглуулах ---------- */
  const yearRef = useRef(value);
  useEffect(() => { yearRef.current = value; }, [value]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return undefined;
    }
    lastTickRef.current = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastTickRef.current) / 1000);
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
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, max, onChange, onTogglePlay]);

  /* ---------- Заагч чирэх ---------- */
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    dragRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    onTogglePlay(false);
    onChange(yearAt(e.clientX));
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    onChange(yearAt(e.clientX));
  };
  const onPointerUp = (e) => {
    dragRef.current = false;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 1;
    let y = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') y = Math.min(max, Math.round(value) + step);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') y = Math.max(min, Math.round(value) - step);
    else if (e.key === 'Home') y = min;
    else if (e.key === 'End') y = max;
    else if (e.key === 'PageUp') y = next ? next.year : max;
    else if (e.key === 'PageDown') y = prev ? prev.year : min;
    if (y === null) return;
    e.preventDefault();
    onTogglePlay(false);
    onChange(y);
  };

  const H = 58;
  const xv = x(value);

  return (
    <div className="timeline">
      <div className="tl-head">
        <button
          type="button"
          className={`tl-play ${playing ? 'playing' : ''}`}
          onClick={() => {
            if (!playing && value >= max) onChange(min);
            onTogglePlay(!playing);
          }}
          aria-label={t(playing ? 'tl.pause' : 'tl.play')}
          title={t(playing ? 'tl.pauseTitle' : 'tl.playTitle')}
        >
          {playing ? (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <rect x="2.5" y="2" width="3.2" height="10" fill="currentColor" />
              <rect x="8.3" y="2" width="3.2" height="10" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3.5 2l9 5-9 5z" fill="currentColor" />
            </svg>
          )}
        </button>

        <div className="tl-year">
          <span className="tl-year-num" aria-live="off">{Math.round(value)}</span>
          {era && <span className="tl-era">{t(`era.${era.from}`)}</span>}
        </div>

        <div className="tl-jumps">
          <button
            type="button"
            className="tl-jump"
            disabled={!prev}
            onClick={() => prev && (onTogglePlay(false), onChange(prev.year))}
            title={prev ? `${prev.year}: ${prev.title}` : t('tl.noPrev')}
          >
            ← {prev ? prev.year : '—'}
          </button>
          <button
            type="button"
            className="tl-jump"
            disabled={!next}
            onClick={() => next && (onTogglePlay(false), onChange(next.year))}
            title={next ? `${next.year}: ${next.title}` : t('tl.noNext')}
          >
            {next ? next.year : '—'} <span className="t">{next?.title}</span> →
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="tl-track"
        role="slider"
        tabIndex={0}
        aria-label={t('tl.slider')}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={t('tl.value', Math.round(value), era ? t(`era.${era.from}`) : '')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {tw > 0 && (
          <svg width={tw} height={H} aria-hidden="true">
            {ERAS.map((e) => {
              const x0 = x(e.from);
              const x1 = x(e.to + 1);
              const active = era?.from === e.from;
              const short = t(`era.short.${e.from}`);
              const fits = x1 - x0 > short.length * 7 + 8;
              return (
                <g key={e.from}>
                  <rect className={`tl-era-band ${active ? 'active' : ''}`} x={x0 + 1} y={4} width={Math.max(0, x1 - x0 - 2)} height={4} rx={1} />
                  {fits && (
                    <text className={`tl-era-label ${active ? 'active' : ''}`} x={x0 + 4} y={18}>{short}</text>
                  )}
                </g>
              );
            })}
            <line className="tl-axis" x1={0} x2={tw} y1={42.5} y2={42.5} />
            {TICKS.map((t) => (
              <g key={t}>
                <line className="tl-tick" x1={x(t)} x2={x(t)} y1={39} y2={46} />
                <text className="tl-tick-label" x={x(t)} y={57} textAnchor={t === min ? 'start' : 'middle'}>{t}</text>
              </g>
            ))}
            <line className="tl-head-line" x1={xv} x2={xv} y1={2} y2={48} />
            <polygon className="tl-head-cap" points={`${xv - 5},0 ${xv + 5},0 ${xv},6`} />
          </svg>
        )}

        <div className="tl-events">
          {events.map((ev) => {
            const near = Math.abs(ev.year - value) <= 10;
            return (
              <button
                key={ev.id}
                type="button"
                className={`tl-ev ${near ? 'near' : ''} ${ev.id === activeEventId ? 'active' : ''}`}
                style={{ left: `${pct(ev.year)}%` }}
                aria-label={`${ev.year}: ${ev.title}`}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseEnter={() => setHoverEv(ev)}
                onMouseLeave={() => setHoverEv(null)}
                onFocus={() => setHoverEv(ev)}
                onBlur={() => setHoverEv(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePlay(false);
                  onChange(ev.year);
                  onEventClick(ev);
                }}
              />
            );
          })}
          {hoverEv && (
            <div className="tl-tip" style={{ left: `${pct(hoverEv.year)}%` }}>
              <span className="tip-year">{hoverEv.year}</span>{hoverEv.title}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
