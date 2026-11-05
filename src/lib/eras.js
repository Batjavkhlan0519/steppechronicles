/**
 * Он цагийг хүрээлэх түүхэн эрин үеүд. Нэр нь i18n толь бичигт
 * (`era.<from>`, `era.short.<from>`) байрлана.
 */
export const ERAS = [
  { from: 1500, to: 1633 },
  { from: 1634, to: 1690 },
  { from: 1691, to: 1757 },
  { from: 1758, to: 1859 },
  { from: 1860, to: 1911 },
];

export function eraForYear(year) {
  return ERAS.find((e) => year >= e.from && year <= e.to) ?? null;
}

export function centuryOf(year) {
  return Math.floor(year / 100) * 100;
}

/** Харилцааны төрлийн өнгөний ая — тэмдэглэгээ нь өнгө биш, үг (`rel.<type>`). */
export const RELATION_TONE = {
  war: 'hot',
  rivalry: 'hot',
  alliance: 'cool',
  treaty: 'cool',
  submission: 'neutral',
  tributary: 'neutral',
  patronage: 'cool',
  trade: 'cool',
};

/** Улсуудын он дарааллын хүснэгтэд харуулах дараалал — газарзүйн бүлгээр. */
export const REGION_GROUPS = [
  { key: 'group.mongol', ids: ['mongols', 'khalkha', 'dzungar', 'khoshut'] },
  { key: 'group.east', ids: ['ming', 'qing', 'joseon'] },
  { key: 'group.west', ids: ['russia', 'kazakh', 'persia', 'mughal', 'ottoman'] },
];
