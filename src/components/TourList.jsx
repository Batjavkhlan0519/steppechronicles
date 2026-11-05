import { ROMAN } from '../lib/data.js';
import { href } from '../lib/router.js';
import { useI18n } from '../i18n/I18n.jsx';

export default function TourList() {
  const { t, data } = useI18n();
  return (
    <div className="tour-list">
      {data.tours.map((tour, i) => (
        <a key={tour.id} className="tour-card" href={href.story(tour.id)}>
          <span className="tour-num">{ROMAN[i]}</span>
          <span className="tour-range">{tour.range}</span>
          <span className="tour-title">{tour.title}</span>
          <span className="tour-sub">{tour.subtitle}</span>
          <span className="tour-summary">{tour.summary}</span>
          <span className="tour-meta">
            <span>{t('tour.steps', tour.steps.length)}</span>
            <span className="go">{t('tour.read')}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
