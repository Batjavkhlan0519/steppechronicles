import { href } from '../lib/router.js';
import { useI18n } from '../i18n/I18n.jsx';

export default function Footer() {
  const { t, lang } = useI18n();
  return (
    <footer className="site-footer">
      <div>
        <div className="foot-brand">{t('brand')}</div>
        <p className="foot-note">{t('foot.note')}</p>
      </div>
      <nav aria-label={t('foot.navAria')}>
        <a href={href.atlas(1691)}>{t('nav.atlas')}</a>
        <a href="#/story">{t('nav.story')}</a>
        <a href={href.events()}>{t('nav.events')}</a>
        <a href={href.about()}>{t('nav.aboutLong')}</a>
      </nav>
      <nav aria-label={t('foot.extAria')}>
        <a href="https://github.com/Batjavkhlan0519/steppechronicles" target="_blank" rel="noreferrer">
          {t('foot.source')}
        </a>
        <span className="foot-en" lang={lang === 'en' ? 'mn' : 'en'}>{t('foot.tagline')}</span>
      </nav>
    </footer>
  );
}
