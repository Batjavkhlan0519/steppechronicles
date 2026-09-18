import { useState, useEffect, useRef } from 'react';

export default function LessonModal({ event, onClose }) {
  const [cardIndex, setCardIndex] = useState(0);
  const modalRef = useRef(null);
  const restoreRef = useRef(null);

  useEffect(() => {
    setCardIndex(0);
  }, [event]);

  // Фокусыг цонхонд барьж, хаахад буцаана.
  useEffect(() => {
    restoreRef.current = document.activeElement;
    modalRef.current?.focus();
    return () => {
      const el = restoreRef.current;
      if (el && typeof el.focus === 'function') el.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'ArrowRight') setCardIndex((i) => Math.min(i + 1, event.cards.length));
      if (e.key === 'ArrowLeft') setCardIndex((i) => Math.max(i - 1, 0));
      if (e.key === 'Tab') {
        const focusables = modalRef.current?.querySelectorAll(
          'button:not(:disabled), [href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [event, onClose]);

  const totalSteps = event.cards.length + (event.source ? 1 : 0);
  const isSourceStep = cardIndex === event.cards.length;
  const card = !isSourceStep ? event.cards[cardIndex] : null;

  return (
    <div className="lesson-overlay" onClick={onClose}>
      <div
        className="lesson-modal"
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="lesson-close" onClick={onClose} aria-label="Хаах">
          ×
        </button>
        <div className="lesson-header">
          <div className="lesson-seal">{event.year} ОН</div>
          <h2 id="lesson-title">{event.title}</h2>
        </div>

        <div className="lesson-progress">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <button
              key={i}
              className={`lesson-dot ${i === cardIndex ? 'active' : ''} ${i < cardIndex ? 'done' : ''}`}
              onClick={() => setCardIndex(i)}
              aria-label={`Алхам ${i + 1}`}
            />
          ))}
        </div>

        <div className="lesson-body">
          {card && (
            <>
              <h3>{card.heading}</h3>
              <p>{card.body}</p>
            </>
          )}
          {isSourceStep && event.source && (
            <>
              <h3>
                {event.source.verified ? 'Баталгаажсан эх сурвалж' : 'Тухайн үеийн дуу хоолой'}
              </h3>
              <blockquote className="lesson-quote">
                <p>«{event.source.quote}»</p>
                <cite>— {event.source.attribution}</cite>
              </blockquote>
              <p className="lesson-quote-note">
                {event.source.verified
                  ? 'Энэ эшлэл баримтжуулсан эх сурвалжид үндэслэсэн.'
                  : 'Энэ бол тухайн үеийн хэв маягаар зохиосон дүрслэл — үгчилсэн эш татвар биш.'}
              </p>
            </>
          )}
        </div>

        <div className="lesson-nav">
          <button
            className="lesson-btn"
            disabled={cardIndex === 0}
            onClick={() => setCardIndex((i) => i - 1)}
          >
            ← Өмнөх
          </button>
          <span className="lesson-counter">
            {cardIndex + 1} / {totalSteps}
          </span>
          {cardIndex < totalSteps - 1 ? (
            <button className="lesson-btn primary" onClick={() => setCardIndex((i) => i + 1)}>
              Дараах →
            </button>
          ) : (
            <button className="lesson-btn primary" onClick={onClose}>
              Дуусгах
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
