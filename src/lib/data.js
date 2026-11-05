import regionData from '../data/regions.json';
import eventData from '../data/events.json';
import relationData from '../data/relations.json';
import tourData from '../data/tours.json';
import enRegions from '../data/en/regions.json';
import enEvents from '../data/en/events.json';
import enRelations from '../data/en/relations.json';
import enTours from '../data/en/tours.json';

export const YEAR_MIN = regionData.meta.yearRange[0];
export const YEAR_MAX = regionData.meta.yearRange[1];
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/**
 * Монгол эх нь үндсэн өгөгдөл; бусад хэлний орчуулга нь id-аар нь давхарлах
 * "overlay" файлууд (src/data/<lang>/). Он, координат, өнгө, хүрээ зэрэг
 * баримт зөвхөн эх файлд байх тул орчуулга баримтыг өөрчилж чадахгүй.
 */
const OVERLAYS = {
  mn: null,
  en: { regions: enRegions, events: enEvents, relations: enRelations, tours: enTours },
};

const mergeList = (base, over) => base.map((item, i) => ({ ...item, ...(over?.[i] ?? {}) }));

function localise(lang) {
  const o = OVERLAYS[lang];

  const regions = regionData.regions.map((r) => {
    const t = o?.regions[r.id];
    return t ? { ...r, name: t.name, epochs: mergeList(r.epochs, t.epochs) } : r;
  });

  const events = eventData.events
    .map((e) => {
      const t = o?.events[e.id];
      if (!t) return e;
      return {
        ...e,
        title: t.title,
        cards: mergeList(e.cards, t.cards),
        source: e.source ? { ...e.source, ...(t.source ?? {}) } : e.source,
      };
    })
    .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));

  const relations = relationData.relations.map((r) => ({ ...r, ...(o?.relations[r.id] ?? {}) }));

  const tours = tourData.tours.map((tour) => {
    const t = o?.tours[tour.id];
    return t ? { ...tour, ...t, steps: mergeList(tour.steps, t.steps) } : tour;
  });

  return build({ regions, events, relations, tours });
}

function epochForYear(region, year) {
  return region.epochs.find((e) => year >= e.from && year <= e.to) ?? null;
}

function build({ regions, events, relations, tours }) {
  const regionsById = Object.fromEntries(regions.map((r) => [r.id, r]));
  const eventsById = Object.fromEntries(events.map((e) => [e.id, e]));
  const toursById = Object.fromEntries(tours.map((t) => [t.id, t]));

  return {
    regions,
    events,
    relations,
    tours,
    regionsById,
    eventsById,
    toursById,
    counts: {
      regions: regions.length,
      events: events.length,
      relations: relations.length,
      tours: tours.length,
      verified: events.filter((e) => e.source?.verified).length,
    },
    epochForYear,

    /** Тухайн онд газрын зурагт байх улсууд, тус бүр эпохтой. */
    activeRegionsFor(year) {
      const y = Math.round(year);
      return regions
        .map((r) => {
          const epoch = epochForYear(r, y);
          return epoch ? { id: r.id, name: r.name, epoch } : null;
        })
        .filter(Boolean);
    },

    /** Тухайн оны ойролцоох үйл явдлууд — газрын зургийн тэмдэглэгээнд. */
    visibleEventsFor(year, window = 12) {
      const y = Math.round(year);
      return events.filter((ev) => Math.abs(ev.year - y) <= window);
    },

    relationsFor(year, regionId = null) {
      const y = Math.round(year);
      return relations.filter(
        (r) => y >= r.from && y <= r.to && (!regionId || r.parties.includes(regionId))
      );
    },

    eventsOfRegion(regionId) {
      return events.filter((e) => e.regionId === regionId);
    },
  };
}

const cache = {};

export function getData(lang) {
  if (!cache[lang]) cache[lang] = localise(OVERLAYS[lang] === undefined ? 'mn' : lang);
  return cache[lang];
}
