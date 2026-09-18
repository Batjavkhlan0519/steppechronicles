import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MapView from './components/MapView.jsx';
import Timeline from './components/Timeline.jsx';
import SidePanel from './components/SidePanel.jsx';
import LessonModal from './components/LessonModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import StoryPanel, { TourPicker } from './components/StoryMode.jsx';
import EventsIndex from './components/EventsIndex.jsx';
import Intro from './components/Intro.jsx';
import regionData from './data/regions.json';
import eventData from './data/events.json';
import relationData from './data/relations.json';
import tourData from './data/tours.json';
import { parseHash, replaceHash, pushHash } from './lib/appState.js';

const YEAR_MIN = regionData.meta.yearRange[0];
const YEAR_MAX = regionData.meta.yearRange[1];
const SEEN_KEY = 'steppe-chronicles:seen';

function epochForYear(region, year) {
  return region.epochs.find((e) => year >= e.from && year <= e.to) ?? null;
}

export default function App() {
  const initial = useMemo(
    () => parseHash(window.location.hash, { yearMin: YEAR_MIN, yearMax: YEAR_MAX }),
    []
  );

  const [mode, setMode] = useState(initial.mode);
  const [year, setYear] = useState(initial.year);
  const [selectedRegionId, setSelectedRegionId] = useState(initial.regionId);
  const [activeEventId, setActiveEventId] = useState(initial.eventId);
  const [highlightIds, setHighlightIds] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tourId, setTourId] = useState(initial.tourId);
  const [stepIndex, setStepIndex] = useState(initial.stepIndex);
  const [query, setQuery] = useState(initial.query);
  const [regionFilter, setRegionFilter] = useState(null);
  const [showIntro, setShowIntro] = useState(() => {
    if (window.location.hash) return false;
    try { return !localStorage.getItem(SEEN_KEY); } catch { return true; }
  });

  const events = eventData.events;
  const regions = regionData.regions;
  const tours = tourData.tours;

  const activeTour = useMemo(
    () => tours.find((t) => t.id === tourId) ?? null,
    [tours, tourId]
  );
  const activeEvent = useMemo(
    () => events.find((e) => e.id === activeEventId) ?? null,
    [events, activeEventId]
  );

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.year - b.year),
    [events]
  );

  /* ---------- URL sync ---------- */
  const stateForUrl = useMemo(
    () => ({
      mode,
      year: Math.round(year),
      regionId: selectedRegionId,
      eventId: activeEventId,
      tourId,
      stepIndex,
      query,
    }),
    [mode, year, selectedRegionId, activeEventId, tourId, stepIndex, query]
  );

  useEffect(() => {
    if (showIntro) return;
    replaceHash(stateForUrl);
  }, [stateForUrl, showIntro]);

  // Хөтчийн буцах/урагшлах товчийг дэмжинэ.
  useEffect(() => {
    const onPop = () => {
      const s = parseHash(window.location.hash, { yearMin: YEAR_MIN, yearMax: YEAR_MAX });
      setMode(s.mode);
      setActiveEventId(s.eventId);
      setTourId(s.tourId);
      setStepIndex(s.stepIndex);
      setQuery(s.query);

      // Түүхийн хаягт он агуулагддаггүй тул алхмаас нь сэргээнэ — эс тэгвэл
      // буцах товч дарахад газрын зураг өмнөх он дээрээ гацна.
      const step = s.mode === 'story'
        ? tourData.tours.find((t) => t.id === s.tourId)?.steps[s.stepIndex]
        : null;
      if (step) {
        setYear(step.year);
        setSelectedRegionId(step.regionId);
      } else {
        setYear(s.year);
        setSelectedRegionId(s.regionId);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* ---------- Story mode drives year + region ---------- */
  const currentStep = activeTour?.steps[stepIndex] ?? null;
  useEffect(() => {
    if (mode !== 'story' || !currentStep) return;
    setPlaying(false);
    setYear(currentStep.year);
    setSelectedRegionId(currentStep.regionId);
  }, [mode, currentStep]);

  /* ---------- Derived map data ---------- */
  const activeRegions = useMemo(() => {
    const y = Math.round(year);
    return regions
      .map((r) => {
        const epoch = epochForYear(r, y);
        return epoch ? { id: r.id, name: r.name, epoch } : null;
      })
      .filter(Boolean);
  }, [regions, year]);

  const visibleEvents = useMemo(() => {
    const y = Math.round(year);
    return events.filter((ev) => Math.abs(ev.year - y) <= 12);
  }, [events, year]);

  const selected = selectedRegionId
    ? activeRegions.find((r) => r.id === selectedRegionId) ?? null
    : null;

  /* ---------- Actions ---------- */
  const openEvent = useCallback((ev) => {
    if (!ev) return;
    setPlaying(false);
    setYear(ev.year);
    setActiveEventId(ev.id);
  }, []);

  const openEventById = useCallback(
    (id) => openEvent(events.find((e) => e.id === id)),
    [events, openEvent]
  );

  const goMode = useCallback((next) => {
    setMode(next);
    setPlaying(false);
    if (next !== 'story') setTourId(null);
  }, []);

  const startTour = useCallback((id) => {
    setTourId(id);
    setStepIndex(0);
    setMode('story');
    setPlaying(false);
    pushHash({ mode: 'story', tourId: id, stepIndex: 0 });
  }, []);

  const handlePaletteSelect = useCallback(
    (item) => {
      setPaletteOpen(false);
      if (item.type === 'event') {
        goMode('explore');
        openEventById(item.id);
      } else if (item.type === 'region') {
        goMode('explore');
        setSelectedRegionId(item.id);
      } else if (item.type === 'tour') {
        startTour(item.id);
      }
    },
    [goMode, openEventById, startTour]
  );

  /* ---------- Global keyboard ---------- */
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA';

      // ⌘K / Ctrl-K — хайлт хаанаас ч нээгдэнэ.
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === '/' && !typing && !paletteOpen) {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (paletteOpen || activeEvent || showIntro || typing) return;

      if (mode === 'explore') {
        if (e.key === ' ') {
          e.preventDefault();
          setPlaying((p) => !p);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setPlaying(false);
          if (e.shiftKey) {
            const n = sortedEvents.find((ev) => ev.year > year);
            if (n) setYear(n.year);
          } else setYear((y) => Math.min(Math.round(y) + 1, YEAR_MAX));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPlaying(false);
          if (e.shiftKey) {
            const p = [...sortedEvents].reverse().find((ev) => ev.year < year);
            if (p) setYear(p.year);
          } else setYear((y) => Math.max(Math.round(y) - 1, YEAR_MIN));
        }
      }
      if (e.key === 'Escape') setSelectedRegionId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, year, sortedEvents, activeEvent, paletteOpen, showIntro]);

  const dismissIntro = (target) => {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode */ }
    setShowIntro(false);
    goMode(target);
  };

  /* ---------- Render ---------- */
  return (
    <div className="app">
      {/* Хаяг нь hash-router тул href="#main" гэвэл маршрут эвдэрнэ —
          иймд фокусыг шууд шилжүүлнэ. */}
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const el = document.getElementById('main');
          if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
        }}
      >
        Үндсэн агуулга руу шилжих
      </a>

      <header className="app-header">
        <div className="header-titles">
          <h1>Талын Шастир</h1>
          <span className="title-sub">1500–1911</span>
        </div>

        <nav className="mode-switch" aria-label="Горим">
          {[
            ['explore', 'Судлах'],
            ['story', 'Түүхүүд'],
            ['index', 'Жагсаалт'],
          ].map(([m, label]) => (
            <button
              key={m}
              className={`mode-btn ${mode === m ? 'active' : ''}`}
              aria-current={mode === m ? 'page' : undefined}
              onClick={() => goMode(m)}
            >
              {label}
            </button>
          ))}
        </nav>

        <button className="search-trigger" onClick={() => setPaletteOpen(true)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="search-trigger-label">Хайх</span>
          <kbd>⌘K</kbd>
        </button>
      </header>

      <main className="app-main" id="main" data-mode={mode}>
        {mode === 'index' ? (
          <EventsIndex
            events={events}
            regions={regions}
            query={query}
            onQuery={setQuery}
            regionFilter={regionFilter}
            onRegionFilter={setRegionFilter}
            onOpenEvent={openEventById}
          />
        ) : mode === 'story' && !activeTour ? (
          <TourPicker tours={tours} onPick={startTour} />
        ) : (
          <>
            <div className="map-column">
              <div className="map-frame">
                <MapView
                  viewBox={regionData.meta.viewBox}
                  projectionConfig={regionData.meta.projection}
                  regions={activeRegions}
                  events={visibleEvents}
                  selectedId={selectedRegionId}
                  highlightIds={highlightIds}
                  focusRegionId={mode === 'story' ? currentStep?.regionId : null}
                  onSelectRegion={setSelectedRegionId}
                  onSelectEvent={openEvent}
                />
              </div>
              <Timeline
                min={YEAR_MIN}
                max={YEAR_MAX}
                value={year}
                onChange={setYear}
                events={events}
                onEventClick={openEvent}
                playing={playing}
                onTogglePlay={setPlaying}
              />
            </div>

            {mode === 'story' && activeTour ? (
              <StoryPanel
                tour={activeTour}
                stepIndex={stepIndex}
                onStep={setStepIndex}
                onExit={() => { setTourId(null); setStepIndex(0); }}
                onOpenEvent={openEventById}
              />
            ) : (
              <SidePanel
                year={Math.round(year)}
                region={selected}
                regions={activeRegions}
                relations={relationData.relations}
                selectedRegionId={selectedRegionId}
                onClose={() => setSelectedRegionId(null)}
                onHighlight={setHighlightIds}
                onSelectRegion={setSelectedRegionId}
              />
            )}
          </>
        )}
      </main>

      {activeEvent && (
        <LessonModal event={activeEvent} onClose={() => setActiveEventId(null)} />
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        events={events}
        regions={regions}
        tours={tours}
        onSelect={handlePaletteSelect}
      />

      {showIntro && (
        <Intro
          eventCount={events.length}
          regionCount={regions.length}
          tourCount={tours.length}
          onExplore={() => dismissIntro('explore')}
          onStories={() => dismissIntro('story')}
        />
      )}
    </div>
  );
}
