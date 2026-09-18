# Талын Шастир — 1600–1911 өргөтгөлийн судалгааны тэмдэглэл

Энэ баримт бичиг нь `src/data/events.json` болон `src/data/relations.json`-д нэмэгдсэн шинэ агуулгын судалгааны эх сурвалж, шийдвэрийн үндэслэл, мөн Claude Code-д зориулсан интеграцийн тэмдэглэлийг агуулна.

**Хоёр үе шаттайгаар нэмэгдсэн:** эхний үе шат Монгол-төвтэй 1604-1911 оны цоорхойг нөхсөн (доорх анхны хэсгүүд). Хоёр дахь үе шат (энэ файлын эхэнд байрлана) Талын Шастир платформын өөрийн "Ази ба Евразиа" гэсэн өргөн хүрээг бодитоор биелүүлж, өмнө нь ганц ч үйл явдалгүй байсан зургаан бүсэд агуулга нэмэв.

## Хоёр дахь үе шат — Евразийн зургаан "хоосон" бүсийг нөхсөн нь

Claude Code эхний үе шатны `id`-д суурилсан keying засвар, `npm install`-г амжилттай хийсний дараа (доорх "Claude Code-д зориулсан техникийн тэмдэглэл" хэсгээс харна уу) 12 бүсээс 6 нь (Мин, Могул, Перс, Осман, Чосон, Казах) газрын зурагт өнгөтэй эпохтой атлаа **ганц ч товшиж болох үйл явдалгүй** байгааг илрүүлсэн. Хэрэглэгч зөвхөн бүсийн будаг, "Харилцаа" таб дахь дурдагдлаас өөр юу ч тэдний тухай олж мэдэх боломжгүй байв.

- **events.json**: 53 → **70 үйл явдал**. Мин (2), Могул (3), Перс (3), Осман (3), Чосон (3), Казах (3) — нийт 17 шинэ карт-иж бүрдэлт нэмэгдэж, **бүх 12 бүс одоо дор хаяж 2 үйл явдалтай** боллоо.
- **relations.json**: 36 → **43 харилцаа**. Үүнд анх удаа ашиглагдсан `alliance` (холбоо) төрөл — Мин-Солонгосын Имжиний дайны эвсэл — орсон (SidePanel.jsx-д өмнөөс тодорхойлогдсон ч хэрэглэгдээгүй байсан).
- **Сэдэвчилсэн сонголт**: Османы гурван үйл явдлыг Вена биш **Крымын хаант улс** дээр төвлөрүүлсэн — учир нь (а) газрын зургийн `fitBox` зөвхөн 33°-145° уртрагийг баталгаатай харуулдаг тул Вена (16.4°) харагдахгүй байх эрсдэлтэй, мөн (б) Крымын хаант улс бол **Чингисийн удмын Гирей гүрний захирдаг сүүлчийн улс** — платформын "Талын Шастир" сэдэвтэй шууд холбогддог. 1571 (Москва шатаалт) → 1687 (Голицины бүтэлгүй аян) → 1783 (Оросын мэдэлд орсон) гэсэн гурван үе шат Крымын түүхийг бүрэн өгүүлнэ.

### Газарзүйн хязгаарлалт (`fitBox`) — анхаарах зүйл

`regions.json`-ы `meta.projection.fitBox` нь `[[33,5],[145,73]]` тул уртраг 33°-аас баруун (Европ, Вена, Күчүк Кайнаржа тосгон гэх мэт) цэгүүд нь газрын зурагт буруу байрлалд эсвэл canvas-ын гадна харагдах эрсдэлтэй. Энэ шалгалтын явцад миний **өмнөх** үе шатнаас нэг зөрчил илэрсэн — "Орос-Японы нууц хэлэлцээр" (1907) үйл явдлыг Санкт-Петербургт (lng 30.3) байрлуулсан байсныг Харбин руу (126.5, 45.8 — гэрээний бодит сэдэв болох Манжуур/Монголын нөлөөний бүстэй илүү холбоотой) шилжүүлж засав. Ирээдүйд шинэ үйл явдал нэмэхдээ `lngLat`-аа 33 ≤ lng ≤ 145, 5 ≤ lat ≤ 73 хүрээнд байлгахыг зөвлөж байна.

### `id`-ийн зөрчил ба шийдэл

17 шинэ үйл явдлыг нэмэхэд гурван он давхцав (1642, 1723, 1739 — эдгээр нь өмнөх 53 үйл явдлын дунд аль хэдийн байсан). Учир нь Claude Code аль хэдийн MapView/TimelineSlider-ийг `id`-ээр key хийдэг болгосон тул **он давхцах нь endgame-д аюулгүй болсон** — гагцхүү `id` өөрөө үл давхцах ёстой. Тиймээс:
- Мин улсын "Ли Зычэнгийн бослого" үйл явдлыг 1642 → **1643** он руу шилжүүлсэн (хоёулаа баримт зүйн хувьд зөв, зөрчлийг зайлуулах зорилготой цэвэр тохируулга).
- 1723 (Хошуудын Лувсандандзаны бослого / Казахын Ак-Табан Шубырынды) болон 1739 (Чин-Зүүнгарын хилийн тохиролцоо / Надер шахын Дели рүү орсон) хоёр жилд яг тэр онд болсон, тэгш үнэн тул он-г нь өөрчлөхгүйгээр `id`-д `a`/`b` дагавар нэмж ялгасан (`ev-1723a`/`ev-1723b`, `ev-1739a`/`ev-1739b`). Timeline slider дээр хоёр цэг ойрхон/давхцаж харагдаж болзошгүй ч энэ бол цэвэр харааны давхцал — товшихөд алдаа гарахгүй, зөв event нээгдэнэ (Python-оор `id` давхцаагүй эсэхийг баталгаажуулав).

## Хоёр дахь үе шатны эх сурвалж

- [Kazakh–Dzungar War (1723–1730) — Wikipedia](https://en.wikipedia.org/wiki/Kazakh%E2%80%93Dzungar_War_(1723%E2%80%931730)) / [Dzungarian invasions — e-history.kz](https://e-history.kz/en/history-of-kazakhstan/show/9560) — Ак-Табан Шубырынды
- [Abul Khair Khan — Wikipedia](https://en.wikipedia.org/wiki/Abul_Khair_Khan) — 1730-1731 оны Оростой тангараг
- [The Kenesary Kasymov Rebellion (1837–1847) — Cambridge](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/348C2F1F0F8486F2BAE99029EAB7FD7D/S0090599200011053a.pdf/the-kenesary-kasymov-rebellion-18371847-a-national-liberation-movement-or-a-protest-of-restoration.pdf) / [Kenesary Khan — Wikipedia](https://en.wikipedia.org/wiki/Kenesary_Khan)
- [Fire of Moscow (1571) — Wikipedia](https://en.wikipedia.org/wiki/Fire_of_Moscow_(1571)) — Девлет I Гирэйн Москва шатаалт
- [Crimean campaigns (1687–1689) — Wikipedia](https://en.wikipedia.org/wiki/Crimean_campaigns_(1687%E2%80%931689)) — Голицины бүтэлгүй аян
- [1783 Russian annexation of Crimea — Wikipedia](https://en.wikipedia.org/wiki/1783_Russian_annexation_of_Crimea) — Крымын мөхөл
- [Treaty of Küçük Kaynarca — Britannica](https://www.britannica.com/event/Treaty-of-Kucuk-Kaynarca)
- [Nader Shah's invasion of India — Wikipedia](https://en.wikipedia.org/wiki/Nader_Shah's_invasion_of_India) — Дели, Тоон сэнтий
- [Siege of Isfahan — Wikipedia](https://en.wikipedia.org/wiki/Siege_of_Isfahan) / [Battle of Gulnabad — Wikipedia](https://en.wikipedia.org/wiki/Battle_of_Gulnabad) — Сафавидын мөхөл
- [Treaty of Turkmenchay — Wikipedia](https://en.wikipedia.org/wiki/Treaty_of_Turkmenchay) — Персийн Кавказ алдсан нь
- [Aurangzeb — Wikipedia](https://en.wikipedia.org/wiki/Aurangzeb) / [Mughal war of succession (1707–1709) — Wikipedia](https://en.wikipedia.org/wiki/Mughal_war_of_succession_(1707%E2%80%931709)) — Деканы дайн, залгамжлал
- [1783 Russian annexation of Crimea](https://en.wikipedia.org/wiki/1783_Russian_annexation_of_Crimea) (Аллахабадын гэрээ, Диванийн эрхийн хувьд ерөнхий түүхэн баримт)
- [Qing invasion of Joseon — Wikipedia](https://en.wikipedia.org/wiki/Qing_invasion_of_Joseon) — Самжондогийн доромжлол
- [The Imjin War: Japan's Invasion of Korea 1592–1598](https://coreaverse.com/2026/05/the-imjin-war-japans-invasion-of-korea-1592-1598.html) / [Battle of Sacheon (1592) — Wikipedia](https://en.wikipedia.org/wiki/Battle_of_Sacheon_(1592)) — Ли Сүнсин, Мин улсын тусламж
- [Li Zicheng — Wikipedia](https://en.wikipedia.org/wiki/Li_Zicheng) — Мин улсын нуралт
- Симоносекийн гэрээ, 1895 — ерөнхий Зүүн Азийн түүхийн нийтлэг баримт (Chinese suzerainty over Korea, First Sino-Japanese War)

## Бүсийн хамрах хүрээ (хоёр үе шатны эцэст)

| Бүс | Үйл явдал | Тэмдэглэл |
|---|---|---|
| Халх Монголчууд | 18 | Гол өгүүлэмж |
| Зүүнгарын хант улс | 10 | Бүрэн (мөхөл хүртэл) |
| Чин улс | 10 | Бүрэн |
| Оросын эзэнт гүрэн | 6 | Бүрэн |
| Монголын хант улсууд | 5 | 1500-1634 |
| Хошууд Монголчууд | 4 | Бүрэн |
| Могулын эзэнт гүрэн | 3 | **Шинэ** — Аурангзеб, Диванийн эрх |
| Перс | 3 | **Шинэ** — Сафавид, Надер шах, Түркманчай |
| Османы эзэнт гүрэн | 3 | **Шинэ** — Крымын хаант улс |
| Чосон Солонгос | 3 | **Шинэ** — Имжин, Самжондо, Симоносеки |
| Казах хант улс | 3 | **Шинэ** — Ак-Табан, Абулхайр, Кенесары |
| Мин улс | 2 | **Шинэ** — Имжин, Ли Зычэн |

Одоо 12 бүс бүр дор хаяж хоёр үйл явдалтай.

## Юу нэмэгдсэн вэ

- **events.json**: 14 → **53 үйл явдал**. 1604–1911 хоорондох цоорхойг, ялангуяа 1771–1911 (Чин улсын захиргаа бэхжсэнээс 1911 оны тусгаар тогтнол хүртэлх) 140 жилийг нөхөв. Энэ хугацаанд өмнө нь ганц ч үйл явдал байгаагүй.
- **relations.json**: 26 → **36 харилцаа**. Дотоод дайн, худалдааны өр, шашны хяналт, дипломат хэлэлцээр зэрэг шинэ ангиллын холбоог нэмэв.
- **regions.json**: өөрчлөлт хийгээгүй — байгаа эпохууд аль хэдийн 1911 хүртэл бүрэн хамарсан байсан (Зүүнгарын бүс 1754 онд алга болдог нь алдаа биш, учир нь тухайн улс 1755-1758 онд бодитоор устгагдсан).

Бүх шинэ үйл явдал байгаа схемтэй яв цав таарсан (`id`, `year`, `title`, `regionId`, `lngLat`, `cards` [5 карт], `source`). `id` талбарыг бүх 53 үйл явдалд (хуучин 14-ийг оруулан) `ev-<он>` хэлбэрээр нэмсэн — доор тайлбарлав.

## Судалгааны арга зүй

Бүх шинэ баримт google-style веб хайлтаар баталгаажуулсан (Wikipedia, Cambridge/Modern Asian Studies, ResearchGate, treasuryoflives.org, e-ir.info, UCL Emerging Subjects Blog зэрэг эрдэм шинжилгээ болон нэр хүндтэй лавлах эх сурвалж ашигласан). Гол ашигласан эх сурвалжууд:

- [Chingünjav — Wikipedia](https://en.wikipedia.org/wiki/Ching%C3%BCnjav) — 1756-57 оны бослогын он дараалал, шалтгаан
- [Amursana — Wikipedia](https://en.wikipedia.org/wiki/Amursana) — Зүүнгарын мөхлийн эцсийн үе шат
- [Dzungar genocide — Wikipedia](https://en.wikipedia.org/wiki/Dzungar_genocide) — хүн амын хохирлын тоон үзүүлэлт, нэр томьёоны маргаан
- [Yeke Caaji, the Mongol-Oyirod Great Code of 1640 (ResearchGate/Cardiff ORCA)](https://orca.cardiff.ac.uk/118203/) — 1640 оны Их Цаазын учир, Зая Пандитагийн бодит үүрэг
- [Ard Ayush — Wikipedia](https://en.wikipedia.org/wiki/Ard_Ayush) — 1903 оны ардын хөдөлгөөн
- [Ja Lama — Wikipedia](https://en.wikipedia.org/wiki/Ja_Lama) — Дамбийжанцангийн намтар, 1890 оны анхны гарч ирэлт
- [Sando (official) — Wikipedia](https://en.wikipedia.org/wiki/Sando_(official)) — 1910 оны амбаны шинэчлэл
- [Mongolian Revolution of 1911 — Wikipedia](https://en.wikipedia.org/wiki/Mongolian_Revolution_of_1911) — 1911 оны 7-8 сарын Санкт-Петербургийн элчний он дараалал
- [Mijiddorjiin Khanddorj — Wikipedia](https://en.wikipedia.org/wiki/Mijiddorjiin_Khanddorj)
- [Dulduityn Danzanravjaa — Wikipedia](https://en.wikipedia.org/wiki/Dulduityn_Danzanravjaa) / [Treasury of Lives](https://treasuryoflives.org/bo/biographies/view/Danzanravjaa/13588)
- [Revisiting History: Debt and Protest during the Manchu Period — UCL](https://blogs.ucl.ac.uk/mongolian-economy/2017/05/15/revisiting-history-debt-and-protest-during-the-manchu-period/) / [Our debt: 10 million sheep — UCL](https://blogs.ucl.ac.uk/mongolian-economy/2016/06/23/our-debt-10-million-sheep-during-the-manchu-period-400-million-today/) — Хятад пүүсийн зээлийн тогтолцоо
- [Ch'ing Policies in Outer Mongolia 1900–1911 — Modern Asian Studies (Cambridge)](https://www.cambridge.org/core/journals/modern-asian-studies/article/abs/ching-policies-in-outer-mongolia-19001911/3CBB545BDD5D566412412FDCDBAD0C38)
- [Mongolia under Qing rule — Wikipedia](https://en.wikipedia.org/wiki/Mongolia_under_Qing_rule)
- [Menggu lüli 蒙古律例 — chinaknowledge.de](http://www.chinaknowledge.de/Literature/Historiography/menggulvli.html) / [LSC Legalizing Space in China](https://lsc.chineselegalculture.org/Code/Mongolian_overview) — Монголын цаазын бичгийн он дараалал
- [History of Ulaanbaatar — Grokipedia](https://grokipedia.com/page/history_of_ulaanbaatar) — Их Хүрээний нүүдэл, 1778/1855 оны тогтворжилт
- [Jebtsundamba Khutuktu — Wikipedia](https://en.wikipedia.org/wiki/Jebtsundamba_Khutuktu) — 1758 оны Төвөдөөс хойд дүр сонгох зарлиг
- [London and Mongolian Independence — E-IR](https://www.e-ir.info/2022/08/12/london-and-mongolian-independence/) — 1907 оны Орос-Японы нөлөөний бүсийн хэлэлцээр

## Маргаантай эсвэл хялбарчилсан цэгүүд (анхаарах)

1. **Монголын цаазын бичиг (1789)** — эх сурвалжид энэ хуулийн анхны хувилбар 1643, дараа нь 1741/1742, 1789, 1795 онуудад дахин хянагдаж, эцэст нь 1817 оны Лифан юаны дүрмээр орлогдсон гэсэн олон давхар түүх бий. Би 1789 оныг сонгосон нь энэ он тухайн үеийн эх сурвалжуудад "Монгол, Хятад, Манж гурван хэлээр бичигдсэн" гол хувилбар хэмээн онцгойлон дурдагддагтай холбоотой — гэвч энэ бол зэрэгцээ дараалсан хувилбаруудын нэг гэдгийг анхаарна уу.
2. **Дамбийжанцан (Жа лам)-ын гарал** — түүний жинхэнэ угсаа тодорхойгүй хэвээр; би энэ тодорхойгүй байдлыг карт дотор шууд дурдсан ("түүний жинхэнэ гарал өнөөг хүртэл тодорхойгүй").
3. **"Зүүнгарын хядлага" нэр томьёо** — барууны эрдэмтэд "genocide" гэдэг нэр томьёог ашигладаг ч энэ бол улс төрийн хувьд маргаантай тодорхойлолт. Карт үүнийг тодорхой дурдаж, хоёр талын үзлийг харуулсан.
4. **1911 оны "Нууц чуулган" үйл явдал** — анх би үүнийг тусдаа үйл явдал болгож бичсэн боловч байгаа 1911 оны "Монголын тусгаар тогтнол" үйл явдалтай он давхцаж байсан тул (доор тайлбарласан техникийн шалтгаанаар) агуулгыг нь тэр үйл явдлын 6 дахь карт болгон нэгтгэсэн.

## Claude Code-д зориулсан техникийн тэмдэглэл

Судалгаа хийхийн зэрэгцээ `src/data/events.json`, `src/data/relations.json`-г шууд шинэчилж, платформтой schema-гийн хувьд бүрэн нийцүүлсэн (Python-оор баталгаажуулав: бүх `regionId`/`parties` нь `regions.json`-д байгаа, `lngLat` хүрээндээ багтсан, `id`/`year` давхцаагүй, `cards` бүр `heading`+`body`, `source` бүр `quote`+`attribution`). Гэхдээ дараах цэгсийг код талаас нь харах хэрэгтэй:

1. **`id` талбар шинээр нэмэгдсэн.** Анхны 14 үйл явдалд `id` талбар байгаагүй тул би бүх 53 үйл явдалд `ev-<он>` хэлбэрийн `id` нэмсэн (жишээ: `ev-1691`). Компонентууд (`MapView.jsx` 134-р мөр, `TimelineSlider.jsx` 55-р мөр) одоогоор D3/React key болгож зүгээр `d.year`-г ашигладаг. Он давхцаагүй болгосон тул одоо ажиллах ч, ирээдүйд дахин үйл явдал нэмэхэд он давхцах эрсдэлтэй тул **key-г `d.year`-ээс `d.id`-руу шилжүүлэхийг санал болгож байна** — энэ бол цөөхөн мөр код өөрчлөх, гэхдээ дараагийн өргөтгөлүүдийг найдвартай болгоно.
2. **Зүүнгарын бүсийн 1755-1911 "цоорхой" санаатай.** `dzungar` бүс 1754 оны эпохын дараа дахин гарч ирэхгүй — учир нь тухайн улс бодитоор устгагдсан тул газрын зурагт алга болно. Энэ нь алдаа биш; шинэ 1755, 1757, 1771 оны үйл явдлууд (сүүлийнх нь Торгуудын эргэн ирэлт, анхнаасаа байсан) газрын зурагт цэг байдлаар харагдах болно, харин "бүс" tab дээр эпох олдохгүй тул хоосон харагдана. Хэрэв энэ таагүй бол `dzungar` бүсэд 1755-1758 хугацааны "устгагдаж буй" эпох нэмж болно.
3. **Build орчны асуудал** — миний ажилласан sandbox дээр `npx vite build` ажиллуулахад `@rollup/rollup-linux-x64-gnu` олдсонгүй (`node_modules`-г өөр платформ дээр суулгасантай холбоотой, миний өөрчлөлттэй хамааралгүй). JSON өөрчлөлтийг Python-оор бүрэн parse хийж баталгаажуулсан тул синтакс алдаагүй, гэхдээ Claude Code эхлээд `npm install`-г шинэ орчиндоо дахин ажиллуулах хэрэгтэй байж магадгүй.

## Он бүрийн шинэ үйл явдлын жагсаалт (13 → 53)

1604, 1616, 1627, 1639, 1640, 1644, 1655, 1662, 1686, 1689, 1697, 1727, 1728, 1731, 1733, 1739, 1745, 1756, 1757, 1758, 1762, 1778, 1789, 1803, 1820, 1830, 1840, 1855, 1860, 1861, 1864, 1869, 1890, 1892, 1900, 1902, 1903, 1907, 1910 — эдгээр 39 шинэ он, мөн 1911 оны хуучин үйл явдалд 6 дахь карт нэмэгдэв.

## Шинэ 10 харилцаа (relations.json)

`khalkha-internal-succession-war`, `qing-khalkha-chingunjav-revolt`, `qing-dzungar-genocide`, `qing-khalkha-jebtsundamba-tibet-rule`, `qing-khalkha-chinese-merchant-debt`, `russia-khalkha-consulate`, `qing-khalkha-newpolicies-tension`, `khalkha-internal-arat-uprising`, `russia-japan-spheres-1907`, `russia-khalkha-autonomy-1911`.
