/**
 * Hash-маршрут — GitHub Pages зэрэг статик хостод ажиллана, хуваалцах хаяг,
 * буцах товч, дахин ачаалалт бүгд төлөвөө хадгална.
 *
 *   #/                         нүүр
 *   #/atlas?y=1691&r=khalkha   атлас (он, сонгосон бүс)
 *   #/story/dzungar/3          өгүүлэмж, алхам
 *   #/events?q=Галдан&r=qing   он дараалал (хайлт, бүсийн шүүлт)
 *   #/about                    тухай
 *
 * `e=<eventId>` нь аль ч маршрут дээр үйл явдлын уншлагыг нээнэ.
 */

export const VIEWS = ['home', 'atlas', 'story', 'events', 'about'];
export const DEFAULT_YEAR = 1691;

const EMPTY = {
  view: 'home',
  year: DEFAULT_YEAR,
  regionId: null,
  eventId: null,
  tourId: null,
  step: 0,
  query: '',
  regionFilter: null,
};

export function parseHash(hash, { yearMin, yearMax }) {
  const raw = (hash || '').replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const seg = pathPart.split('/').filter(Boolean);
  const q = new URLSearchParams(queryPart || '');

  const clampYear = (v, fallback) => {
    if (v === null || v === undefined || v === '') return fallback;
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(yearMax, Math.max(yearMin, Math.round(n)));
  };

  const view = VIEWS.includes(seg[0]) ? seg[0] : 'home';
  const state = { ...EMPTY, view, eventId: q.get('e') || null };

  if (view === 'story') {
    state.tourId = seg[1] ?? null;
    state.step = Math.max(0, Number(seg[2]) || 0);
  } else if (view === 'atlas') {
    state.year = clampYear(q.get('y'), DEFAULT_YEAR);
    state.regionId = q.get('r') || null;
  } else if (view === 'events') {
    state.query = q.get('q') || '';
    state.regionFilter = q.get('r') || null;
  }
  return state;
}

export function buildHash(s) {
  const q = new URLSearchParams();
  let path = '#/';
  if (s.view === 'atlas') {
    path = '#/atlas';
    q.set('y', String(Math.round(s.year)));
    if (s.regionId) q.set('r', s.regionId);
  } else if (s.view === 'story') {
    path = s.tourId ? `#/story/${s.tourId}/${s.step}` : '#/story';
  } else if (s.view === 'events') {
    path = '#/events';
    if (s.query) q.set('q', s.query);
    if (s.regionFilter) q.set('r', s.regionFilter);
  } else if (s.view === 'about') {
    path = '#/about';
  }
  if (s.eventId) q.set('e', s.eventId);
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}

/**
 * Хаягийг шинэчлэх нь заавал биш. Хамгаалагдсан орчинд (жишээ нь srcdoc
 * iframe, claude.ai-ийн урьдчилан харах цонх) history API нь SecurityError
 * шиддэг — тэр үед хаяг шинэчлэлгүйгээр сайт хэвийн ажилласаар байна.
 */
function writeHistory(method, next) {
  try {
    if (window.location.hash === next) return;
    window.history[method](null, '', next);
  } catch {
    /* хаяг шинэчлэх боломжгүй орчин */
  }
}

/** Түүхэнд шинэ бичлэг үүсгэлгүйгээр хаягийг шинэчилнэ (гүйлгэх бүрд бичихээс сэргийлнэ). */
export function replaceHash(state) {
  writeHistory('replaceState', buildHash(state));
}

/** Түүхэнд бичлэг үүсгэнэ — хуудас солих, өгүүлэмж эхлүүлэх зэрэг чухал шилжилтэд. */
export function pushHash(state) {
  writeHistory('pushState', buildHash(state));
}

/** Нүүр хуудасны холбоосуудад ашиглах хаяг. */
export const href = {
  home: () => '#/',
  atlas: (year, regionId) => buildHash({ ...EMPTY, view: 'atlas', year, regionId }),
  story: (tourId, step = 0) => buildHash({ ...EMPTY, view: 'story', tourId, step }),
  events: (query = '', regionFilter = null) =>
    buildHash({ ...EMPTY, view: 'events', query, regionFilter }),
  about: () => '#/about',
};
