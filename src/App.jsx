import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import EventFolio from './components/EventFolio.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import Home from './views/Home.jsx';
import Atlas from './views/Atlas.jsx';
import Story, { Tours } from './views/Story.jsx';
import Chronology from './views/Chronology.jsx';
import About from './views/About.jsx';
import { parseHash, pushHash, replaceHash } from './lib/router.js';
import { YEAR_MIN, YEAR_MAX } from './lib/data.js';
import { I18nProvider, useI18n } from './i18n/I18n.jsx';

const RANGE = { yearMin: YEAR_MIN, yearMax: YEAR_MAX };

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}

function Shell() {
  const { t, data } = useI18n();
  const { events, regions, tours, eventsById, toursById } = data;
  const [route, setRoute] = useState(() => parseHash(window.location.hash, RANGE));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pushRef = useRef(false);
  const writeTimer = useRef(null);

  // Холбоос товших, буцах/урагшлах — хаягаас төлөв уншина.
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash, RANGE));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Төлөв → хаяг. Он гүйлгэх зэрэг байнгын өөрчлөлтийг хойшлуулж бичнэ
  // (Safari 30 секундэд 100-аас олон replaceState-д алдаа өгдөг).
  useEffect(() => {
    if (pushRef.current) {
      pushRef.current = false;
      clearTimeout(writeTimer.current);
      pushHash(route);
      return undefined;
    }
    clearTimeout(writeTimer.current);
    writeTimer.current = setTimeout(() => replaceHash(route), 250);
    return () => clearTimeout(writeTimer.current);
  }, [route]);

  useEffect(() => {
    const suffix = t('title.suffix');
    let title = route.view === 'home' ? t('title.home') : `${t(`title.${route.view}`)}${suffix}`;
    if (route.eventId && eventsById[route.eventId]) title = `${eventsById[route.eventId].title}${suffix}`;
    else if (route.view === 'story' && route.tourId && toursById[route.tourId]) title = `${toursById[route.tourId].title}${suffix}`;
    document.title = title;
  }, [route.view, route.eventId, route.tourId, t, eventsById, toursById]);

  // Хуудас солигдоход дээшээ гүйлгэнэ (өгүүлэмж өөрөө байрлалаа удирдана).
  const lastView = useRef(route.view);
  useEffect(() => {
    if (lastView.current !== route.view) {
      lastView.current = route.view;
      if (route.view !== 'story') window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route.view]);

  const navigate = useCallback((partial, { push = true } = {}) => {
    pushRef.current = push;
    setRoute((r) => ({ ...r, ...partial }));
  }, []);

  /* ---------- Дотоод холбоос ----------
     "#/..." холбоосыг апп өөрөө боловсруулна. srcdoc iframe-д (claude.ai-ийн
     урьдчилан харах цонх) хэш холбоос эцэг хуудасны хаягаар тайлагдаж,
     фреймийг өөр хуудас руу шилжүүлдэг тул хөтчийн навигацид найдахгүй. */
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href^="#/"]');
      if (!a || a.target === '_blank') return;
      e.preventDefault();
      navigate({ ...parseHash(a.getAttribute('href'), RANGE) });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  /* ---------- Дэлхийн товчлуур ---------- */
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === '/' && !typing && !paletteOpen && !route.eventId) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, route.eventId]);

  const openEvent = useCallback((id, year) => {
    const ev = eventsById[id];
    if (!ev) return;
    navigate({ eventId: id, ...(year !== undefined && route.view === 'atlas' ? { year } : {}) });
  }, [navigate, route.view]);

  const handlePaletteSelect = useCallback((item) => {
    setPaletteOpen(false);
    if (item.type === 'event') {
      const ev = eventsById[item.id];
      if (route.view === 'home' || route.view === 'about') navigate({ view: 'atlas', year: ev.year, regionId: ev.regionId, eventId: ev.id });
      else navigate({ eventId: ev.id, ...(route.view === 'atlas' ? { year: ev.year } : {}) });
    } else if (item.type === 'region') {
      navigate({ view: 'atlas', regionId: item.id, eventId: null });
    } else if (item.type === 'tour') {
      navigate({ view: 'story', tourId: item.id, step: 0, eventId: null });
    }
  }, [navigate, route.view]);

  const activeEvent = route.eventId ? eventsById[route.eventId] ?? null : null;
  const fullBleed = route.view === 'atlas';

  let page;
  if (route.view === 'atlas') {
    page = (
      <Atlas
        year={route.year}
        regionId={route.regionId}
        activeEventId={route.eventId}
        onChange={(p) => navigate(p, { push: false })}
        onOpenEvent={openEvent}
      />
    );
  } else if (route.view === 'story') {
    page = route.tourId && toursById[route.tourId] ? (
      <Story
        tourId={route.tourId}
        step={route.step}
        onStep={(i) => navigate({ step: i }, { push: false })}
        onOpenEvent={(id) => navigate({ eventId: id })}
      />
    ) : (
      <Tours />
    );
  } else if (route.view === 'events') {
    page = (
      <Chronology
        query={route.query}
        regionFilter={route.regionFilter}
        onChange={(p) => navigate(p, { push: false })}
        onOpenEvent={(id) => navigate({ eventId: id })}
      />
    );
  } else if (route.view === 'about') {
    page = <About />;
  } else {
    page = <Home onNavigate={(p) => navigate({ ...p, eventId: null })} />;
  }

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const el = document.getElementById('main');
          if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
        }}
      >
        {t('skip')}
      </a>

      <Header view={route.view} year={route.year} onSearch={() => setPaletteOpen(true)} />

      <main id="main">{page}</main>

      {!fullBleed && <Footer />}

      {activeEvent && (
        <EventFolio
          event={activeEvent}
          onClose={() => navigate({ eventId: null })}
          onOpen={(id) => navigate({ eventId: id }, { push: false })}
          onShowOnMap={(ev) => navigate({ view: 'atlas', year: ev.year, regionId: ev.regionId, eventId: null })}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        events={events}
        regions={regions}
        tours={tours}
        onSelect={handlePaletteSelect}
      />
    </>
  );
}
