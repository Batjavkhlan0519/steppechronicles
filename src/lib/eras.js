/** Он цагийг хүрээлэх түүхэн эрин үеүд — газрын зураг дээрх өөрчлөлтөд утга нэмнэ. */
export const ERAS = [
  { from: 1500, to: 1633, label: 'Монголын задрал', short: 'Задрал' },
  { from: 1634, to: 1690, label: 'Манж ба Ойрадын мандал', short: 'Манж · Ойрад' },
  { from: 1691, to: 1757, label: 'Чин улсын өргөтгөл', short: 'Чин улсын өргөтгөл' },
  { from: 1758, to: 1859, label: 'Хошууны тогтвортой үе', short: 'Хошууны үе' },
  { from: 1860, to: 1911, label: 'Задрал ба тусгаар тогтнол', short: 'Тусгаар тогтнол' },
];

export function eraForYear(year) {
  return ERAS.find((e) => year >= e.from && year <= e.to) ?? null;
}

export const CENTURY_LABEL = {
  1500: 'XVI зуун',
  1600: 'XVII зуун',
  1700: 'XVIII зуун',
  1800: 'XIX зуун',
  1900: 'XX зууны эхэн',
};

export function centuryOf(year) {
  return Math.floor(year / 100) * 100;
}

/** Харилцааны төрөл — тэмдэглэгээ нь өнгө биш, үг. */
export const RELATION_META = {
  war: { label: 'Дайн', tone: 'hot' },
  rivalry: { label: 'Өрсөлдөөн', tone: 'hot' },
  alliance: { label: 'Холбоо', tone: 'cool' },
  treaty: { label: 'Гэрээ', tone: 'cool' },
  submission: { label: 'Захирагдал', tone: 'neutral' },
  tributary: { label: 'Алба татвар', tone: 'neutral' },
  patronage: { label: 'Ивээл', tone: 'cool' },
  trade: { label: 'Худалдаа', tone: 'cool' },
};

/** Улсуудын он дарааллын хүснэгтэд харуулах дараалал — газарзүйн бүлгээр. */
export const REGION_GROUPS = [
  { label: 'Монгол ертөнц', ids: ['mongols', 'khalkha', 'dzungar', 'khoshut'] },
  { label: 'Зүүн Ази', ids: ['ming', 'qing', 'joseon'] },
  { label: 'Хойд ба Баруун', ids: ['russia', 'kazakh', 'persia', 'mughal', 'ottoman'] },
];
