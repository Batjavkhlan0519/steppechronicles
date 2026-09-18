import { useEffect, useRef } from 'react';

/** Түүх сонгох дэлгэц. */
export function TourPicker({ tours, onPick }) {
  return (
    <div className="tour-picker">
      <div className="tour-picker-head">
        <h2>Түүхүүд</h2>
        <p>
          Дөрвөн зууны хэлхээсийг дагаж уншина уу. Алхам бүр газрын зураг, он цагийг
          өөрөө шилжүүлнэ.
        </p>
      </div>
      <div className="tour-grid">
        {tours.map((t) => (
          <button key={t.id} className="tour-card" onClick={() => onPick(t.id)}>
            <span className="tour-card-range">{t.range}</span>
            <span className="tour-card-title">{t.title}</span>
            <span className="tour-card-sub">{t.subtitle}</span>
            <span className="tour-card-summary">{t.summary}</span>
            <span className="tour-card-meta">
              {t.steps.length} алхам
              <span className="tour-card-go" aria-hidden="true">→</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Идэвхтэй түүхийн алхмын самбар. */
export default function StoryPanel({ tour, stepIndex, onStep, onExit, onOpenEvent }) {
  const bodyRef = useRef(null);
  const step = tour.steps[stepIndex];
  const total = tour.steps.length;
  const atStart = stepIndex === 0;
  const atEnd = stepIndex === total - 1;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stepIndex]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && !atEnd) { e.preventDefault(); onStep(stepIndex + 1); }
      if (e.key === 'ArrowLeft' && !atStart) { e.preventDefault(); onStep(stepIndex - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepIndex, atStart, atEnd, onStep]);

  return (
    <aside className="story-panel" aria-label={tour.title}>
      <header className="story-head">
        <button className="story-back" onClick={onExit}>
          <span aria-hidden="true">←</span> Бүх түүх
        </button>
        <h2 className="story-title">{tour.title}</h2>
        <p className="story-sub">{tour.subtitle}</p>
      </header>

      <div className="story-rail" role="tablist" aria-label="Алхмууд">
        {tour.steps.map((s, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === stepIndex}
            aria-label={`${i + 1}. ${s.title}`}
            className={`story-tick ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'done' : ''}`}
            onClick={() => onStep(i)}
          >
            <span className="story-tick-year">{s.year}</span>
          </button>
        ))}
      </div>

      <div className="story-body" ref={bodyRef}>
        <div className="story-step-year">{step.year}</div>
        <h3 className="story-step-title">{step.title}</h3>
        <p className="story-step-body">{step.body}</p>

        <button className="story-more" onClick={() => onOpenEvent(step.eventId)}>
          Энэ үйл явдлыг бүтнээр нь унших
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <footer className="story-nav">
        <button className="story-btn" disabled={atStart} onClick={() => onStep(stepIndex - 1)}>
          ← Өмнөх
        </button>
        <span className="story-count">{stepIndex + 1} / {total}</span>
        {atEnd ? (
          <button className="story-btn primary" onClick={onExit}>Дуусгах</button>
        ) : (
          <button className="story-btn primary" onClick={() => onStep(stepIndex + 1)}>
            Дараах →
          </button>
        )}
      </footer>
    </aside>
  );
}
