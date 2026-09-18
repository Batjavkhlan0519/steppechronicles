import { tours, ROMAN } from '../lib/data.js';
import { href } from '../lib/router.js';

export default function TourList() {
  return (
    <div className="tour-list">
      {tours.map((t, i) => (
        <a key={t.id} className="tour-card" href={href.story(t.id)}>
          <span className="tour-num">{ROMAN[i]}</span>
          <span className="tour-range">{t.range}</span>
          <span className="tour-title">{t.title}</span>
          <span className="tour-sub">{t.subtitle}</span>
          <span className="tour-summary">{t.summary}</span>
          <span className="tour-meta">
            <span>{t.steps.length} алхам</span>
            <span className="go">Унших →</span>
          </span>
        </a>
      ))}
    </div>
  );
}
