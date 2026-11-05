import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STRINGS } from './strings.js';
import { getData } from '../lib/data.js';

export const LANGS = [
  { id: 'en', label: 'English', short: 'EN', note: 'Read in English' },
  { id: 'mn', label: 'Монгол', short: 'МН', note: 'Монголоор унших' },
];

const STORAGE_KEY = 'steppe-chronicles:lang';

function readStored() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return STRINGS[v] ? v : null;
  } catch {
    return null;
  }
}

function detect() {
  const nav = (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) || '';
  return nav.toLowerCase().startsWith('mn') ? 'mn' : 'en';
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [stored] = useState(readStored);
  const [lang, setLangState] = useState(stored ?? detect());
  // Анхны айлчлалд хэл сонгох дэлгэц гарна; сонголт хадгалагдсаны дараа дахин гарахгүй.
  const [chosen, setChosen] = useState(stored !== null);

  const setLang = useCallback((next) => {
    if (!STRINGS[next]) return;
    setLangState(next);
    setChosen(true);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* хувийн горим */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const dict = STRINGS[lang];
    const t = (key, ...args) => {
      const v = dict[key] ?? STRINGS.mn[key] ?? key;
      return typeof v === 'function' ? v(...args) : v;
    };
    return { lang, setLang, chosen, t, data: getData(lang) };
  }, [lang, setLang, chosen]);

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

/** Анхны айлчлалд гарах хоёр хэлт сонголтын дэлгэц. */
export function LanguageGate() {
  const { chosen, lang, setLang } = useI18n();

  useEffect(() => {
    if (chosen) return undefined;
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [chosen]);

  if (chosen) return null;

  return (
    <div className="lang-gate" role="dialog" aria-modal="true" aria-labelledby="lang-gate-title">
      <div className="lang-gate-inner">
        <span className="brand-mark lang-gate-mark" aria-hidden="true" />
        <h1 id="lang-gate-title" className="lang-gate-title">
          <span lang="mn">Талын Шастир</span>
          <span lang="en">Steppe Chronicles</span>
        </h1>
        <p className="lang-gate-sub">
          <span lang="en">An interactive atlas of Inner Asia, 1500–1911</span>
          <span lang="mn">Дотоод Азийн интерактив атлас, 1500–1911</span>
        </p>
        <p className="t-eyebrow lang-gate-ask">
          <span lang="en">Choose your language</span> · <span lang="mn">Хэлээ сонгоно уу</span>
        </p>
        <div className="lang-gate-options">
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              lang={l.id}
              className={`lang-option ${l.id === lang ? 'suggested' : ''}`}
              onClick={() => setLang(l.id)}
              autoFocus={l.id === lang}
            >
              <span className="lang-option-name">{l.label}</span>
              <span className="lang-option-note">{l.note}</span>
            </button>
          ))}
        </div>
        <p className="lang-gate-foot">
          <span lang="en">You can switch at any time from the top of the page.</span>
          <span lang="mn">Хэлийг хуудасны дээд хэсгээс хэзээ ч сольж болно.</span>
        </p>
      </div>
    </div>
  );
}
