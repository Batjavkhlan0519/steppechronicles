import { useEffect, useState } from 'react';
import { href } from '../lib/router.js';
import { useI18n, LangSwitch, ThemeSwitch } from '../i18n/I18n.jsx';
import SealMark from './SealMark.jsx';

const NAV = [
  ['atlas', 'nav.atlas', (year) => href.atlas(year)],
  ['story', 'nav.story', () => '#/story'],
  ['events', 'nav.events', () => href.events()],
  ['about', 'nav.about', () => href.about()],
];

export default function Header({ view, year, onSearch }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [view]);

  return (
    <header className="site-header">
      <a className="brand" href="#/">
        <SealMark className="brand-mark" />
        <span className="brand-name">{t('brand')}</span>
        <span className="brand-years">1500–1911</span>
      </a>

      <nav className={`site-nav ${open ? 'open' : ''}`} aria-label={t('nav.aria')}>
        {NAV.map(([id, key, to]) => (
          <a key={id} href={to(year)} aria-current={view === id ? 'page' : undefined}>
            {t(key)}
          </a>
        ))}
      </nav>

      <button type="button" className="header-search" onClick={onSearch} aria-label={t('search.label')}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="header-search-label">{t('search.label')}</span>
        <kbd>⌘K</kbd>
      </button>

      <div className="prefs">
        <ThemeSwitch />
        <LangSwitch />
      </div>

      <button
        type="button"
        className="nav-toggle"
        aria-label={t('nav.menu')}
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
