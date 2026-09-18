import { useEffect, useState } from 'react';
import { href } from '../lib/router.js';

const NAV = [
  ['atlas', 'Атлас', href.atlas],
  ['story', 'Өгүүлэмж', () => '#/story'],
  ['events', 'Он дараалал', () => href.events()],
  ['about', 'Тухай', href.about],
];

export default function Header({ view, year, onSearch }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [view]);

  return (
    <header className="site-header">
      <a className="brand" href="#/">
        <span className="brand-mark" aria-hidden="true" />
        <span className="brand-name">Талын Шастир</span>
        <span className="brand-years">1500–1911</span>
      </a>

      <nav className={`site-nav ${open ? 'open' : ''}`} aria-label="Үндсэн цэс">
        {NAV.map(([id, label, to]) => (
          <a key={id} href={id === 'atlas' ? to(year) : to()} aria-current={view === id ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>

      <button type="button" className="header-search" onClick={onSearch} aria-label="Хайх">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="header-search-label">Хайх</span>
        <kbd>⌘K</kbd>
      </button>

      <button
        type="button"
        className="nav-toggle"
        aria-label="Цэс"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {open ? (
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          ) : (
            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          )}
        </svg>
      </button>
    </header>
  );
}
