# Steppe Chronicles · Талын Шастир

**An interactive historical atlas of Inner Asia, 1500–1911** — from Dayan Khan's last
reunification of the Mongols to Mongolia's declaration of independence.

**Live site:** https://batjavkhlan0519.github.io/steppechronicles/ (moving to https://steppechronicles.org)

> In 1500 the Mongols still had a Great Khan. By 1911 they had to declare independence just to
> remain a state. This map shows what happened in between.

![Steppe Chronicles — the opening map](public/og.png)

## What's inside

- **12 polities** whose borders change year by year — the Mongol khanates, Khalkha, the Dzungar
  and Khoshut khanates, Ming and Qing China, Russia, the Kazakh khanate, Persia, the Mughals, the
  Ottomans and Joseon Korea.
- **70 events**, each written as a five-part reading: background, what happened, consequences,
  why it matters, and its legacy.
- **43 relations** between states — wars, treaties, submissions, alliances, trade.
- **5 guided narratives** that fly the map to each year and place as you scroll.
- **Real terrain** — shaded relief, rivers and historical cities on a projection centred on the
  steppe.
- **Bilingual** — English and Mongolian, switchable at any time.
- **Three themes** — Paper, Chalk and Night.

| View | What it does |
|---|---|
| **Atlas** | Scrub or play through 1500–1911 and watch the borders change. Click a polity to read its situation, relations and events that year. Every view has a shareable address (`#/atlas?y=1691&r=khalkha`). |
| **Narratives** | Five threads: the end of the Great Khans, the destruction of the Dzungars, why Khalkha submitted, faith and power, and the road to 1911. |
| **Chronology** | All 70 events by century, with search and a filter by polity. |
| **About** | The method — what is verified, what is approximate, and the sources. |

## Method, briefly

- **Borders are approximate.** Each polity's extent is drawn by hand on real coordinates. This is
  not GIS precision; the frontier of a nomadic state was itself not a fixed line.
- **Dates are fact-checked.** All events and relations were checked in four separate passes, and
  17 factual errors were corrected. Disputed points are named inside the text.
- **Quotations are verified only.** Just 7 events end with a quotation, because only those match a
  real, checkable source. Period-style reconstructions were removed rather than presented as
  sources.

The research notes and fact-check report are in [`RESEARCH_NOTES.md`](RESEARCH_NOTES.md) and
[`FACT_CHECK_REPORT.md`](FACT_CHECK_REPORT.md) (in Mongolian).

## Running it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npx vite build -c vite.single.config.js   # one self-contained HTML file in dist-single/
```

Built with React 18, D3 7 and Vite 5. Map data comes from Natural Earth (public domain): the 1:50m
land outline in `public/land-50m.json` and shaded relief cropped to Inner Asia in
`src/assets/relief.png` (rebuild with `node scripts/build-relief.mjs <SR_50M.tif>`).

## Data

All content is plain JSON in `src/data/`:

| File | Contents |
|---|---|
| `regions.json` | 12 polities, each with dated periods (name, colour, outline, notes) |
| `events.json` | 70 events (`id`, `year`, `regionId`, `lngLat`, five sections, optional source) |
| `relations.json` | 43 relations between polities |
| `tours.json` | 5 narratives; each step links a year, a polity and an event |
| `places.json` | Place names, lakes, rivers, cities and deserts |
| `en/` | English translation layer, matched to the Mongolian source by `id` |

The Mongolian text is the original. The English lives in separate overlay files, so dates,
coordinates and other facts exist only once and stay identical in both languages. Interface text
is in `src/i18n/strings.js`.

When adding an event, keep `id` unique and `lngLat` within 33–145°E, 5–73°N.

## Deployment

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Author

Batjavkhlan — Ulaanbaatar, 2026.
