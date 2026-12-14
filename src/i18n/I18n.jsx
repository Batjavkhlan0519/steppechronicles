import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STRINGS } from './strings.js';
import { getData } from '../lib/data.js';

export const LANGS = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'mn', label: 'Монгол', short: 'МН' },
];

/** Өнгөний загварууд. `swatch` нь сэлгүүрийн тойргийн хоёр өнгө (дэвсгэр, бэх). */
export const THEMES = [
  { id: 'paper', swatch: ['#f4f0e6', '#b8311f'], meta: '#f4f0e6' },
  { id: 'chalk', swatch: ['#f8f8f6', '#2f5068'], meta: '#f8f8f6' },
  { id: 'night', swatch: ['#14161a', '#e0583f'], meta: '#14161a' },
];

const LANG_KEY = 'steppe-chronicles:lang';
const THEME_KEY = 'steppe-chronicles:theme';
const DEFAULT_LANG = 'en';
const DEFAULT_THEME = 'paper';

function readStored(key, valid) {
  try {
    const v = localStorage.getItem(key);
    return valid(v) ? v : null;
  } catch {
    return null;
  }
}

function store(key, value) {
  try { localStorage.setItem(key, value); } catch { /* хувийн горим */ }
}

const isLang = (v) => Boolean(STRINGS[v]);
const isTheme = (v) => THEMES.some((t) => t.id === v);

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  // Үндсэн хэл англи; хэрэглэгч сольсон бол түүнийг санана.
  const [lang, setLangState] = useState(() => readStored(LANG_KEY, isLang) ?? DEFAULT_LANG);
  const [theme, setThemeState] = useState(() => readStored(THEME_KEY, isTheme) ?? DEFAULT_THEME);

  const setLang = useCallback((next) => {
    if (!isLang(next)) return;
    setLangState(next);
    store(LANG_KEY, next);
  }, []);

  const setTheme = useCallback((next) => {
    if (!isTheme(next)) return;
    setThemeState(next);
    store(THEME_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === DEFAULT_THEME) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEMES.find((x) => x.id === theme).meta);
  }, [theme]);

  const value = useMemo(() => {
    const dict = STRINGS[lang];
    const t = (key, ...args) => {
      const v = dict[key] ?? STRINGS.en[key] ?? key;
      return typeof v === 'function' ? v(...args) : v;
    };
    return { lang, setLang, theme, setTheme, dark: theme === 'night', t, data: getData(lang) };
  }, [lang, setLang, theme, setTheme]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

/** Толгой хэсгийн EN · МН сэлгүүр. */
export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t('lang.switch')}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          className={l.id === lang ? 'active' : ''}
          aria-pressed={l.id === lang}
          title={l.label}
          onClick={() => setLang(l.id)}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

const dotStyle = (th) => ({ background: `linear-gradient(135deg, ${th.swatch[0]} 50%, ${th.swatch[1]} 50%)` });

/** Толгой хэсгийн өнгөний загварын сэлгүүр (утсан дээр нэг товчоор ээлжилнэ). */
export function ThemeSwitch() {
  const { theme, setTheme, t } = useI18n();
  const idx = THEMES.findIndex((x) => x.id === theme);
  const nextTheme = THEMES[(idx + 1) % THEMES.length];
  return (
    <>
    <button
      type="button"
      className="theme-cycle"
      aria-label={`${t('theme.switch')}: ${t(`theme.${theme}`)}`}
      title={t(`theme.${nextTheme.id}`)}
      onClick={() => setTheme(nextTheme.id)}
    >
      <span className="dot" style={dotStyle(THEMES[idx])} />
    </button>
    <div className="theme-switch" role="group" aria-label={t('theme.switch')}>
      {THEMES.map((th) => (
        <button
          key={th.id}
          type="button"
          className={th.id === theme ? 'active' : ''}
          aria-pressed={th.id === theme}
          aria-label={t(`theme.${th.id}`)}
          title={t(`theme.${th.id}`)}
          onClick={() => setTheme(th.id)}
        >
          <span className="dot" style={dotStyle(th)} />
        </button>
      ))}
    </div>
    </>
  );
}
