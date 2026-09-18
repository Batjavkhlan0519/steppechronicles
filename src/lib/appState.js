/**
 * URL-д тулгуурласан төлөв — хуваалцах, буцах товч, дахин ачаалахад төлөв хадгалагдана.
 *
 * Хэлбэр:  #/explore?y=1691&r=khalkha&e=ev-1691
 *          #/story/dzungar/3
 *          #/index?q=Галдан
 */

export const MODES = ['explore', 'story', 'index'];

const DEFAULT_YEAR = 1691;

export function parseHash(hash, { yearMin, yearMax }) {
  const raw = (hash || '').replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  const clampYear = (v, fallback) => {
    // Анхаар: Number(null) === 0, Number('') === 0 — тул эхлээд хоосныг шалгана.
    if (v === null || v === undefined || v === '') return fallback;
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(yearMax, Math.max(yearMin, Math.round(n)));
  };

  const mode = MODES.includes(segments[0]) ? segments[0] : 'explore';

  if (mode === 'story') {
    return {
      mode: 'story',
      tourId: segments[1] ?? null,
      stepIndex: Math.max(0, Number(segments[2]) || 0),
      year: DEFAULT_YEAR,
      regionId: null,
      eventId: null,
      query: '',
    };
  }

  return {
    mode,
    tourId: null,
    stepIndex: 0,
    year: clampYear(params.get('y'), DEFAULT_YEAR),
    regionId: params.get('r') || null,
    eventId: params.get('e') || null,
    query: params.get('q') || '',
  };
}

export function buildHash(state) {
  if (state.mode === 'story') {
    // Түүх сонгоогүй үед ч горим хаягт хадгалагдана.
    return state.tourId ? `#/story/${state.tourId}/${state.stepIndex}` : '#/story';
  }
  if (state.mode === 'index') {
    const p = new URLSearchParams();
    if (state.query) p.set('q', state.query);
    const q = p.toString();
    return q ? `#/index?${q}` : '#/index';
  }
  const p = new URLSearchParams();
  p.set('y', String(state.year));
  if (state.regionId) p.set('r', state.regionId);
  if (state.eventId) p.set('e', state.eventId);
  return `#/explore?${p.toString()}`;
}

/** Түүхэнд шинэ бичлэг үүсгэлгүйгээр хаягийг шинэчилнэ (гүйлгэх бүрд бичихээс сэргийлнэ). */
export function replaceHash(state) {
  const next = buildHash(state);
  if (typeof window === 'undefined') return;
  if (window.location.hash === next) return;
  window.history.replaceState(null, '', next);
}

/** Түүхэнд бичлэг үүсгэнэ — горим солих, үйл явдал нээх зэрэг чухал шилжилтэд. */
export function pushHash(state) {
  const next = buildHash(state);
  if (typeof window === 'undefined') return;
  if (window.location.hash === next) return;
  window.history.pushState(null, '', next);
}
