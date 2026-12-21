# Талын Шастир · Steppe Chronicles

**Live:** https://steppechronicles.org

**An interactive historical atlas of Inner Asia, 1500–1911** — from Dayan Khan's last
reunification of the Mongols to Mongolia's declaration of independence.

Twelve polities whose borders shift year by year on a real projection · seventy events, each
written as a five-part reading · forty-three inter-state relations · five guided narratives that
move the map as you scroll · quotations only where a real, verifiable source exists.

**Bilingual — English and Mongolian.** First-time visitors choose a language; the EN · МН switch in
the header changes it at any time without losing your place. The Mongolian text is the original;
the English is a faithful translation kept in separate overlay files, so dates, coordinates and
other facts come from one source in both languages.

## Дотор нь юу байгаа вэ

| Хэсэг | Юу хийдэг |
|---|---|
| **Атлас** | Он цагийн хэрэгслээр 1500–1911 оныг гүйлгэхэд улсын хүрээ солигдоно. Улс товшвол тухайн оны байдал, харилцаа, үйл явдал. Хаяг бүр хуваалцах боломжтой (`#/atlas?y=1691&r=khalkha`). |
| **Өгүүлэмж** | Таван хэлхээс — гүйлгэх тусам газрын зураг тэр он, тэр газар руу ниснэ. |
| **Он дараалал** | 70 үйл явдал зуун бүрээр, хайлт ба улсаар шүүлттэй. |
| **Уншлага** | Үйл явдал бүр: уг гарал · үйл явдал · үр дагавар · яагаад чухал вэ · урт өв — мөн баталгаажсан эх сурвалжтай 7 үйл явдалд эшлэл. |
| **Тухай** | Аргачлал: юу баталгаатай, юу ойролцоо, юу зохиомол. |

## Хөгжүүлэх

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

React 18 · D3 7 · Vite 5. Хуурай газар — Natural Earth 1:50m (`public/land-50m.json`, гадаад
CDN-ээс хамааралгүй). Проекц — Дотоод Азид төвлөрсөн конус тэнцүү талбайт.

Өгөгдөл бүхэлдээ `src/data/` доторх JSON:

- `regions.json` — 12 улс, тус бүр эпохуудтай (он, нэр, өнгө, координатаар зурсан хүрээ, тайлбар)
- `events.json` — 70 үйл явдал (`id`, `year`, `regionId`, `lngLat`, 5 карт, эх сурвалж)
- `relations.json` — 43 харилцаа (дайн, гэрээ, захирагдал, худалдаа …)
- `tours.json` — 5 өгүүлэмж, алхам бүр он + бүс + үйл явдал руу холбоотой
- `places.json` — газарзүйн нэршил ба нуурын тойм (ойролцоо), англи нэртэй
- `en/` — англи орчуулгын давхарга (`events`, `regions`, `relations`, `tours`), id-аар нь эх өгөгдөл дээр давхарлана

Интерфейсийн бичвэр — `src/i18n/strings.js`. Шинэ хэл нэмэхдээ тэнд нэг объект, `src/data/<lang>/` дотор давхарга нэмэхэд хангалттай.

Шинэ үйл явдал нэмэхдээ `id` давхцахгүй байх, `lngLat` нь 33 ≤ lng ≤ 145, 5 ≤ lat ≤ 73 хүрээнд
байхыг шалгана уу. Судалгааны тэмдэглэл — `RESEARCH_NOTES.md`, шалгалтын тайлан —
`FACT_CHECK_REPORT.md`.

## Байршуулах

`.github/workflows/deploy.yml` нь `main` руу push хийх бүрд GitHub Pages руу байршуулна
(Settings → Pages → Source: *GitHub Actions*). `vite.config.js` дахь `base: './'` тул дэд хавтас
дээр ч ажиллана.

## Аргачлал — товчхон

- **Хил — ойролцоо.** Бодит координат дээр гараар зурсан; GIS нарийвчлал биш.
- **Огноо — шалгагдсан.** 70 үйл явдал, 43 харилцааг дөрвөн тусдаа шалгалтаар нягталж, 17 алдааг
  засав.
- **Эшлэл — зөвхөн баталгаажсан.** Эх сурвалжийн эшлэл 7 үйл явдалд л бий; өмнөх хувилбарын
  63 зохиомол «тухайн үеийн дуу хоолой»-г бүрмөсөн хассан.
