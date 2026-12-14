import { useEffect, useMemo, useRef, useState } from 'react';
import AtlasMap from '../components/AtlasMap.jsx';
import EmpireChart from '../components/EmpireChart.jsx';
import TourList from '../components/TourList.jsx';
import { YEAR_MIN, YEAR_MAX } from '../lib/data.js';
import { ERAS, eraForYear } from '../lib/eras.js';
import { useSize } from '../lib/useSize.js';
import { href } from '../lib/router.js';
import { useI18n } from '../i18n/I18n.jsx';

const LOOP_SECONDS = 52;
const HOLD_SECONDS = 4;

/**
 * Нүүрний газрын зураг дөрвөн зууныг өөрөө аажуухан туулна. Он бүхэл тоогоор
 * хадгалагдах тул React зөвхөн он солигдоход л дахин зурна (секундэд ~8 удаа).
 */
function useAmbientYear() {
  const reduce = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const [year, setYear] = useState(reduce ? 1691 : YEAR_MIN);
  const raf = useRef(null);

  useEffect(() => {
    if (reduce) return undefined;
    let start = performance.now();
    let holding = false;
    let holdStart = 0;
    const span = YEAR_MAX - YEAR_MIN;
    const tick = (now) => {
      if (document.hidden) { raf.current = requestAnimationFrame(tick); return; }
      if (holding) {
        if (now - holdStart > HOLD_SECONDS * 1000) { holding = false; start = now; setYear(YEAR_MIN); }
      } else {
        const t = (now - start) / (LOOP_SECONDS * 1000);
        if (t >= 1) { setYear(YEAR_MAX); holding = true; holdStart = now; }
        else setYear(Math.round(YEAR_MIN + t * span));
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [reduce]);

  return year;
}

export default function Home({ onNavigate }) {
  const { t, lang, data } = useI18n();
  const year = useAmbientYear();
  const regions = useMemo(() => data.activeRegionsFor(year), [data, year]);
  const events = useMemo(() => data.visibleEventsFor(year, 6), [data, year]);
  const era = eraForYear(year);
  const { counts } = data;
  // Текст зүүн талд давхарладаг тул газрын зургийн төвийг баруун тийш шилжүүлнэ.
  const { ref: heroRef, width: heroW } = useSize();
  const inset = heroW > 900 ? Math.min(660, heroW * 0.42) : 0;

  return (
    <div className="view home">
      <section className="hero">
        <div className="hero-map" ref={heroRef}>
          <AtlasMap
            regions={regions}
            events={events}
            interactive={false}
            padding={16}
            insetLeft={inset}
            onBackgroundClick={() => onNavigate({ view: 'atlas', year })}
            ariaLabel={t('home.mapAria', year)}
          />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="hero-year" aria-live="off">
            <span className="hero-year-num">{year}</span>
            {era && <span className="hero-year-era">{t(`era.${era.from}`)}</span>}
          </div>
        </div>

        <div className="hero-copy">
          <p className="t-eyebrow hero-eyebrow">{t('home.eyebrow')}</p>
          <h1 className="hero-title">{t('home.title')}</h1>
          <p className="hero-hook">{t('home.hook')}</p>
          <p className="hero-facts">{t('home.facts', counts.regions, counts.events, counts.tours)}</p>
          <div className="hero-actions">
            <a className="btn primary" href="#/story">{t('home.ctaStory')} <span className="arrow">→</span></a>
            <a className="btn" href={href.atlas(year)}>{t('home.ctaAtlas')}</a>
          </div>
        </div>

        <ol className="hero-rail" aria-label={t('home.railAria')}>
          {ERAS.map((e) => {
            const active = era?.from === e.from;
            return (
              <li
                key={e.from}
                className={active ? 'active' : ''}
                style={{ flexGrow: e.to + 1 - e.from }}
              >
                <a href={href.atlas(Math.round((e.from + e.to) / 2))}>
                  <span className="rail-years">{e.from}</span>
                  <span className="rail-name">{t(`era.short.${e.from}`)}</span>
                </a>
              </li>
            );
          })}
          <span className="rail-head" style={{ left: `${((year - YEAR_MIN) / (YEAR_MAX + 1 - YEAR_MIN)) * 100}%` }} aria-hidden="true" />
        </ol>
      </section>

      <div className="stats" aria-label={t('home.statsAria')}>
        <div className="stat"><div className="stat-n">{counts.regions}</div><div className="stat-l">{t('stat.regions')}</div></div>
        <div className="stat"><div className="stat-n">{counts.events}</div><div className="stat-l">{t('stat.events')}</div></div>
        <div className="stat"><div className="stat-n">{counts.relations}</div><div className="stat-l">{t('stat.relations')}</div></div>
        <div className="stat"><div className="stat-n">{counts.tours}</div><div className="stat-l">{t('stat.tours')}</div></div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">{t('home.chartTitle')}</h2>
            <div className="section-intro"><p>{t('home.chartIntro')}</p></div>
          </div>
          <EmpireChart onPick={(y, regionId) => onNavigate({ view: 'atlas', year: y, regionId })} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">{t('home.toursTitle')}</h2>
            <div className="section-intro"><p>{t('home.toursIntro')}</p></div>
          </div>
          <TourList />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">{t('home.methodTitle')}</h2>
            <div className="section-intro"><p>{t('home.methodIntro')}</p></div>
          </div>
          <div className="method-grid">
            <div className="method-item">
              <h3>{t('home.m1.title')}</h3>
              <p>{t('home.m1.body')}</p>
            </div>
            <div className="method-item">
              <h3>{t('home.m2.title')}</h3>
              <p>{t('home.m2.body')}</p>
            </div>
            <div className="method-item">
              <h3>{t('home.m3.title')}</h3>
              <p>{t('home.m3.body', counts.verified)}</p>
            </div>
          </div>
          <p style={{ marginTop: 36 }}>
            <a className="link-arrow" href={href.about()}>{t('home.methodLink')}</a>
          </p>
        </div>
      </section>
    </div>
  );
}
