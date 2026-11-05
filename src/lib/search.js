/**
 * Хамааралгүй сангүй, кирилл үсэгт тохирсон энгийн хайлт.
 * Оноо: яг таарах > эхлэлээр таарах > үг эхлэлээр таарах > дэд мөр.
 */

function norm(s) {
  return (s || '').toLowerCase().replace(/ё/g, 'е').trim();
}

function scoreField(haystack, needle, weight) {
  const h = norm(haystack);
  const n = norm(needle);
  if (!h || !n) return 0;
  if (h === n) return 100 * weight;
  if (h.startsWith(n)) return 70 * weight;
  const wordStart = new RegExp(`(^|[\\s\\-—·(])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  if (wordStart.test(h)) return 50 * weight;
  if (h.includes(n)) return 30 * weight;
  return 0;
}

/**
 * @returns {{type:'event'|'region'|'tour', id:string, year?:number, title:string, subtitle:string, score:number}[]}
 */
export function searchAll({ query, events, regions, tours, labels, limit = 24 }) {
  const q = norm(query);
  if (!q) return [];

  const results = [];

  for (const ev of events) {
    let s = scoreField(ev.title, q, 1.0) + scoreField(String(ev.year), q, 0.9);
    if (s === 0) {
      // Картын бичвэрээс хайх — жинг бага өгнө.
      for (const c of ev.cards) {
        const hit = scoreField(c.heading, q, 0.35) || scoreField(c.body, q, 0.18);
        if (hit) { s = Math.max(s, hit); break; }
      }
    }
    if (s > 0) {
      results.push({
        type: 'event',
        id: ev.id,
        year: ev.year,
        title: ev.title,
        subtitle: String(ev.year),
        score: s,
      });
    }
  }

  for (const r of regions) {
    let s = scoreField(r.name, q, 1.0);
    if (s === 0) {
      for (const ep of r.epochs) {
        const hit = scoreField(ep.label, q, 0.6);
        if (hit) { s = Math.max(s, hit); break; }
      }
    }
    if (s > 0) {
      results.push({
        type: 'region',
        id: r.id,
        title: r.name,
        subtitle: labels.region,
        score: s,
      });
    }
  }

  for (const t of tours) {
    const s = scoreField(t.title, q, 1.0) || scoreField(t.subtitle, q, 0.5);
    if (s > 0) {
      results.push({
        type: 'tour',
        id: t.id,
        title: t.title,
        subtitle: labels.tour(t.range),
        score: s,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || (a.year ?? 0) - (b.year ?? 0)).slice(0, limit);
}
