import regionData from '../data/regions.json';
import eventData from '../data/events.json';
import relationData from '../data/relations.json';
import tourData from '../data/tours.json';

export const YEAR_MIN = regionData.meta.yearRange[0];
export const YEAR_MAX = regionData.meta.yearRange[1];

export const regions = regionData.regions;
export const events = [...eventData.events].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
export const relations = relationData.relations;
export const tours = tourData.tours;

export const regionsById = Object.fromEntries(regions.map((r) => [r.id, r]));
export const eventsById = Object.fromEntries(events.map((e) => [e.id, e]));
export const toursById = Object.fromEntries(tours.map((t) => [t.id, t]));

export const COUNTS = {
  regions: regions.length,
  events: events.length,
  relations: relations.length,
  tours: tours.length,
  verified: events.filter((e) => e.source?.verified).length,
};

export function epochForYear(region, year) {
  return region.epochs.find((e) => year >= e.from && year <= e.to) ?? null;
}

/** Тухайн онд газрын зурагт байх улсууд, тус бүрийн эпохтой. */
export function activeRegionsFor(year) {
  const y = Math.round(year);
  return regions
    .map((r) => {
      const epoch = epochForYear(r, y);
      return epoch ? { id: r.id, name: r.name, epoch } : null;
    })
    .filter(Boolean);
}

/** Тухайн оны ойролцоох үйл явдлууд — газрын зургийн тэмдэглэгээнд. */
export function visibleEventsFor(year, window = 12) {
  const y = Math.round(year);
  return events.filter((ev) => Math.abs(ev.year - y) <= window);
}

export function relationsFor(year, regionId = null) {
  const y = Math.round(year);
  return relations.filter(
    (r) => y >= r.from && y <= r.to && (!regionId || r.parties.includes(regionId))
  );
}

export function eventsOfRegion(regionId) {
  return events.filter((e) => e.regionId === regionId);
}

export function prevEvent(year) {
  return [...events].reverse().find((e) => e.year < year) ?? null;
}

export function nextEvent(year) {
  return events.find((e) => e.year > year) ?? null;
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
