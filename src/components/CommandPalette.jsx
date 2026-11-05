import { useEffect, useMemo, useRef, useState } from 'react';
import { searchAll } from '../lib/search.js';
import { useI18n } from '../i18n/I18n.jsx';

export default function CommandPalette({ open, onClose, events, regions, tours, onSelect }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      // Фокусыг зурагдсаны дараа өгнө.
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) {
      // Хоосон үед санал болгох эхлэлүүд.
      return tours.map((tour) => ({
        type: 'tour',
        id: tour.id,
        title: tour.title,
        subtitle: t('pal.tourSub', tour.range),
      }));
    }
    return searchAll({
      query, events, regions, tours,
      labels: { region: t('pal.region'), tour: (range) => t('pal.tourSub', range) },
    });
  }, [query, events, regions, tours, t]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = results[active];
        if (item) onSelect(item);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, results, active, onClose, onSelect]);

  useEffect(() => {
    const el = listRef.current?.querySelector('[data-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  return (
    <div className="palette-overlay" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label={t('pal.aria')}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="palette-input-row">
          <svg className="palette-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            className="palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('pal.placeholder')}
            aria-label={t('search.label')}
            autoComplete="off"
            spellCheck="false"
          />
          <kbd className="palette-esc">ESC</kbd>
        </div>

        <div className="palette-results" ref={listRef} role="listbox">
          {results.length === 0 && (
            <p className="palette-empty">{t('pal.empty', query)}</p>
          )}
          {results.map((r, i) => (
            <button
              key={`${r.type}-${r.id}`}
              className={`palette-item ${i === active ? 'active' : ''}`}
              data-active={i === active}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => onSelect(r)}
            >
              <span className={`palette-badge badge-${r.type}`}>{t(`pal.${r.type}`)}</span>
              <span className="palette-title">{r.title}</span>
              <span className="palette-sub">{r.subtitle}</span>
            </button>
          ))}
        </div>

        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> {t('pal.select')}</span>
          <span><kbd>↵</kbd> {t('pal.open')}</span>
        </div>
      </div>
    </div>
  );
}
