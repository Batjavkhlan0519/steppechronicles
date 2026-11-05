import { useEffect, useMemo, useRef } from 'react';
import AtlasMap from '../components/AtlasMap.jsx';
import TourList from '../components/TourList.jsx';
import { ROMAN } from '../lib/data.js';
import { useI18n } from '../i18n/I18n.jsx';
import { href } from '../lib/router.js';

/** Өгүүлэмж сонгох хуудас. */
export function Tours() {
  const { t } = useI18n();
  return (
    <div className="view tours-view">
      <div className="container">
        <div className="section-head">
          <h1 className="section-title">{t('tours.title')}</h1>
          <div className="section-intro"><p>{t('tours.intro')}</p></div>
        </div>
        <TourList />
      </div>
    </div>
  );
}

/** Гүйлгэх тусам газрын зураг он, газар руу нисдэг өгүүлэмж. */
export default function Story({ tourId, step, onStep, onOpenEvent }) {
  const { t, data } = useI18n();
  const { tours, toursById } = data;
  const tour = toursById[tourId];
  const colRef = useRef(null);
  const stepRefs = useRef([]);
  const suppressRef = useRef(false);

  const current = tour?.steps[Math.min(step, (tour?.steps.length ?? 1) - 1)] ?? null;
  const year = current?.year ?? 1691;
  const regions = useMemo(() => data.activeRegionsFor(year), [data, year]);
  const events = useMemo(() => data.visibleEventsFor(year, 8), [data, year]);

  const idx = tours.findIndex((x) => x.id === tourId);
  const nextTour = tours[(idx + 1) % tours.length];

  // Хуудас нээгдэхэд хаяг дээрх алхам руу гүйлгэнэ.
  useEffect(() => {
    if (!tour) return;
    const el = stepRefs.current[step];
    if (el && step > 0) {
      suppressRef.current = true;
      el.scrollIntoView({ block: 'center', behavior: 'auto' });
      setTimeout(() => { suppressRef.current = false; }, 400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourId]);

  // Дэлгэцийн голд ирсэн алхам идэвхжинэ.
  useEffect(() => {
    if (!tour) return undefined;
    const els = stepRefs.current.filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        if (suppressRef.current) return;
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!hit) return;
        const i = Number(hit.target.dataset.index);
        if (Number.isFinite(i)) onStep(i);
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: [0, 0.2, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [tour, onStep]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || !tour) return;
      let to = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = Math.min(tour.steps.length - 1, step + 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = Math.max(0, step - 1);
      if (to === null || to === step) return;
      e.preventDefault();
      stepRefs.current[to]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tour, step]);

  if (!tour) return <Tours />;

  const total = tour.steps.length;
  const progress = ((step + 1) / total) * 100;

  return (
    <div className="view story">
      <div className="story-map">
        <AtlasMap
          regions={regions}
          events={events}
          focusRegionId={current?.regionId}
          activeEventId={current?.eventId}
          selectedId={current?.regionId}
          showZoom={false}
          onSelectEvent={(ev) => onOpenEvent(ev.id)}
        >
          <div className="story-progress-bar" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
          <div className="story-progress">
            <span className="num">{ROMAN[idx]} · {step + 1}/{total}</span>
            <span className="ttl">{tour.title}</span>
          </div>
          <div className="story-year-badge" aria-hidden="true">{year}</div>
        </AtlasMap>
      </div>

      <div className="story-col" ref={colRef}>
        <header className="story-head">
          <a className="link-arrow story-back" href="#/story">{t('story.back')}</a>
          <p className="t-eyebrow">{t('story.eyebrow', ROMAN[idx], tour.range)}</p>
          <h1 className="story-title">{tour.title}</h1>
          <p className="story-sub">{tour.subtitle}</p>
          <p className="story-summary">{tour.summary}</p>
        </header>

        {tour.steps.map((s, i) => (
          <section
            key={i}
            ref={(el) => { stepRefs.current[i] = el; }}
            data-index={i}
            className={`step ${i === step ? 'active' : ''}`}
            aria-current={i === step ? 'step' : undefined}
          >
            <div className="step-year">{s.year}</div>
            <h2 className="step-title">{s.title}</h2>
            <p className="step-body">{s.body}</p>
            <button type="button" className="link-arrow step-link" onClick={() => onOpenEvent(s.eventId)}>
              {t('story.readFull')}
            </button>
          </section>
        ))}

        <footer className="story-end">
          <h3>{t('story.next')}</h3>
          <a className="next-card" href={href.story(nextTour.id)}>
            <span className="tour-range">{ROMAN[(idx + 1) % tours.length]} · {nextTour.range}</span>
            <span className="tour-title">{nextTour.title}</span>
            <span className="tour-sub">{nextTour.subtitle}</span>
          </a>
          <div className="story-end-actions">
            <a className="btn quiet" href="#/story">{t('story.all')}</a>
            <a className="btn quiet" href={href.atlas(year, current?.regionId)}>{t('story.explore')}</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
