import { useI18n } from '../i18n/I18n.jsx';
import { href } from '../lib/router.js';

const REPO = 'https://github.com/Batjavkhlan0519/steppechronicles';

const SOURCES = [
  ['Peter C. Perdue — China Marches West: The Qing Conquest of Central Eurasia', 'https://www.hup.harvard.edu/books/9780674057432'],
  ['Ch’ing Policies in Outer Mongolia 1900–1911 — Modern Asian Studies (Cambridge)', 'https://www.cambridge.org/core/journals/modern-asian-studies/article/abs/ching-policies-in-outer-mongolia-19001911/3CBB545BDD5D566412412FDCDBAD0C38'],
  ['The Kenesary Kasymov Rebellion (1837–1847) — Cambridge', 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/348C2F1F0F8486F2BAE99029EAB7FD7D/S0090599200011053a.pdf/the-kenesary-kasymov-rebellion-18371847-a-national-liberation-movement-or-a-protest-of-restoration.pdf'],
  ['Yeke Caaji — the Mongol-Oirat Great Code, 1640 (Cardiff ORCA)', 'https://orca.cardiff.ac.uk/118203/'],
  ['Revisiting History: Debt and Protest during the Manchu Period — UCL', 'https://blogs.ucl.ac.uk/mongolian-economy/2017/05/15/revisiting-history-debt-and-protest-during-the-manchu-period/'],
  ['Treasury of Lives — Danzanravjaa', 'https://treasuryoflives.org/bo/biographies/view/Danzanravjaa/13588'],
  ['London and Mongolian Independence — E-International Relations', 'https://www.e-ir.info/2022/08/12/london-and-mongolian-independence/'],
  ['Menggu lüli 蒙古律例 — chinaknowledge.de', 'http://www.chinaknowledge.de/Literature/Historiography/menggulvli.html'],
  ['Treaty of Küçük Kaynarca — Britannica', 'https://www.britannica.com/event/Treaty-of-Kucuk-Kaynarca'],
  ['Dzungarian invasions — e-history.kz', 'https://e-history.kz/en/history-of-kazakhstan/show/9560'],
  ['Mongolia under Qing rule — Wikipedia', 'https://en.wikipedia.org/wiki/Mongolia_under_Qing_rule'],
  ['Mongolian Revolution of 1911 — Wikipedia', 'https://en.wikipedia.org/wiki/Mongolian_Revolution_of_1911'],
  ['Dzungar genocide — Wikipedia', 'https://en.wikipedia.org/wiki/Dzungar_genocide'],
  ['Kazakh–Dzungar War (1723–1730) — Wikipedia', 'https://en.wikipedia.org/wiki/Kazakh%E2%80%93Dzungar_War_(1723%E2%80%931730)'],
  ['Natural Earth 1:50m land (world-atlas)', 'https://github.com/topojson/world-atlas'],
  ['Natural Earth 1:50m shaded relief (SR_50M)', 'https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/'],
];

function Sources() {
  return (
    <ul className="sources">
      {SOURCES.map(([label, url]) => (
        <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
      ))}
    </ul>
  );
}

function AboutMn({ counts }) {
  return (
    <div className="view about">
      <p className="t-eyebrow">Тухай ба аргачлал</p>
      <h1 className="about-title" style={{ marginTop: 14 }}>Энэ атлас юу вэ, юу биш вэ</h1>
      <p className="about-lede">
        Түүхэн атлас бол загварчлал. Загварчлал үнэнч байхын тулд юуг мэддэг, юуг ойролцоолсон,
        юуг зохиосноо ялгаж тэмдэглэх ёстой.
      </p>

      <div className="prose">
        <p>
          Талын Шастир бол 1500–1911 оны Дотоод Ази — Даян хааны сүүлчийн нэгдлээс Богд хаант
          Монгол улс тунхаглагдах хүртэлх дөрвөн зууныг газрын зураг дээр амилуулсан интерактив
          атлас. Төв нь Монголын түүх; хүрээ нь тэр түүхийг ойлгоход зайлшгүй шаардлагатай хөрш
          улсууд — Чин, Орос, Зүүнгар, Хошууд, мөн Каспиас Солонгос хүртэлх өргөн Евразиа.
          Атлас монгол, англи хоёр хэлээр уншигдана.
        </p>

        <div className="figures">
          <div className="figure"><b>{counts.regions}</b><span>улс, тус бүр өөрийн эпохуудтай</span></div>
          <div className="figure"><b>{counts.events}</b><span>үйл явдал, таван хэсэгт уншлагатай</span></div>
          <div className="figure"><b>{counts.relations}</b><span>улс хоорондын харилцаа</span></div>
        </div>

        <h2>Хил хязгаар — ойролцоо</h2>
        <p>
          Улс бүрийн хүрээг бодит уртраг, өргөргийн координат дээр гараар зурсан. Энэ бол GIS-ийн
          нарийвчлал биш — нүүдэлчин улсын «хил» гэдэг тухайн үед ч тодорхой шугам байгаагүй.
          Улсын хүрээ он цагийн дагуу өөрчлөгдөж, эпох солигдох бүрд газрын зураг шинэчлэгдэнэ.
          1691 оноос хойш Халх, 1724 оноос Хошууд, 1759 оноос Зүүнгарын нутаг Чин улсын бүрэлдэхүүнд
          орсныг зураастай будгаар ялгаж, харин тэдний өөрийн онцлогийг хадгалсан.
        </p>

        <h2>Огноо, баримт — шалгагдсан</h2>
        <p>
          Бүх {counts.events} үйл явдал, {counts.relations} харилцааг дөрвөн тусдаа судалгааны
          шалгалтаар он цагийн дэс дарааллаар (1500–1658, 1662–1731, 1733–1828, 1830–1911) бүрэн
          нягталсан. Шалгалтаар 18 асуудал илэрч, 17-г нь засав — жишээлбэл, 1732 онд Зүүнгарыг
          зогсоосон жанжинд Говийн лам зохиолч Данзанравжаагийн нэрийг андуурч оноосон 70 жилийн
          анахронизм, Кандахарыг «1638 онд алдсан» гэж урвуугаар бичсэн алдаа, Монголын өрийн
          тооцооны зөрүү зэрэг. Нэг зүйлийг (Чингүнжавын бослогын шалтгаан) дахин шалгахад анхны
          бичвэр зөв байсан нь тогтоогдож, засаагүй үлдээв.
        </p>
        <p>
          Маргаантай эсвэл хялбарчилсан цэгүүдийг нуугаагүй: Монголын цаазын бичгийн 1789 оны
          хувилбар нь олон хувилбарын нэг; Жа ламын жинхэнэ гарал өнөөг хүртэл тодорхойгүй;
          «Зүүнгарын хядлага» нэр томьёо барууны судлалд хэрэглэгддэг ч улс төрийн хувьд маргаантай.
          Эдгээрийг тухайн үйл явдлын картан дотор нь шууд дурдсан.
        </p>

        <h2>Эшлэл — зөвхөн баталгаажсан</h2>
        <p>
          Зөвхөн <strong>{counts.verified}</strong> үйл явдал эх сурвалжийн эшлэлээр төгсдөг — тэдгээр
          нь бодит, шалгах боломжтой бичвэртэй тохирдог учраас: Ли Сүнсиний «Надад арван хоёр хөлөг
          байсаар байна», Симоносекийн гэрээний нэгдүгээр зүйл, Чянлун хааны устгалын зарлигууд, Их
          Цаазын хууль зүйн бичвэр, Аурангзебийн сүүлчийн захидал, Екатерина II-ийн зарлиг. Өмнөх
          хувилбарт үйл явдал бүр тухайн үеийн хэв маягаар зохиосон «дуу хоолой»-той байсан; тэдгээр{' '}
          {counts.events - counts.verified} найруулгыг шалгалтын дараа бүрмөсөн хассан.
        </p>
        <blockquote>
          Найруулгыг эх сурвалж мэт харуулах нь боловсролын контентод хамгийн аюултай алдаа. Тиймээс
          баталгаажаагүй эшлэл энэ атласт байхгүй.
        </blockquote>

        <h2>Хэрхэн бүтээсэн</h2>
        <p>
          Атлас React ба D3 дээр бүтээгдсэн. Хуурай газрын тойм — Natural Earth 1:50м; проекц —
          Дотоод Азийг дэлхийн зургийн захад биш, төвд нь тавьсан конус тэнцүү талбайт проекц.
          Улсын хүрээ, үйл явдал, харилцаа, өгүүлэмж бүгд нээлттэй JSON өгөгдөл — хэн ч засаж,
          нэмж болно. Англи орчуулга нь тусдаа давхарга тул он, координат зэрэг баримт хоёр хэлэнд
          нэг эх сурвалжаас ирнэ. Хаяг бүр хуваалцах боломжтой: тодорхой он, улс, үйл явдал,
          өгүүлэмжийн алхам хүртэл.
        </p>

        <h2>Гол эх сурвалж</h2>
        <Sources />
        <p>
          Бүрэн жагсаалт, шалгалтын тайлан төслийн{' '}
          <a href={REPO} target="_blank" rel="noreferrer">GitHub репозитори</a>{' '}
          дахь <code>RESEARCH_NOTES.md</code>, <code>FACT_CHECK_REPORT.md</code> файлд бий.
        </p>

        <div className="byline">
          Бүтээсэн: Батжавхлан · Улаанбаатар, 2026.<br />
          Атлас руу буцах — <a href={href.atlas(1691)}>1691 он, Долоон нуурын чуулган</a>.
        </div>
      </div>
    </div>
  );
}

function AboutEn({ counts }) {
  return (
    <div className="view about">
      <p className="t-eyebrow">About &amp; method</p>
      <h1 className="about-title" style={{ marginTop: 14 }}>What this atlas is, and what it is not</h1>
      <p className="about-lede">
        A historical atlas is a model. To be honest, a model has to mark what it knows, what it
        approximates, and what it invents.
      </p>

      <div className="prose">
        <p>
          Steppe Chronicles is an interactive atlas of Inner Asia from 1500 to 1911 — four centuries
          brought to life on the map, from Dayan Khan’s last reunification of the Mongols to the
          proclamation of the Bogd Khanate. Its centre is Mongolian history; its frame is the
          neighbours without which that history makes no sense — the Qing, Russia, the Dzungars and
          Khoshut, and the wider Eurasia from the Caspian to Korea. It reads in English and in
          Mongolian (<span lang="mn">Талын Шастир</span>).
        </p>

        <div className="figures">
          <div className="figure"><b>{counts.regions}</b><span>polities, each with its own periods</span></div>
          <div className="figure"><b>{counts.events}</b><span>events, each a five-part reading</span></div>
          <div className="figure"><b>{counts.relations}</b><span>relations between states</span></div>
        </div>

        <h2>Borders — approximate</h2>
        <p>
          Every polity’s extent is drawn by hand on real coordinates of longitude and latitude. This
          is not GIS precision — the “border” of a nomadic state was not a fixed line even at the
          time. Extents change with time, and the map redraws whenever a period changes. Khalkha
          after 1691, the Khoshut after 1724 and the Dzungar lands after 1759 are shown hatched to
          mark their incorporation into the Qing while keeping their own identity visible.
        </p>

        <h2>Dates and facts — checked</h2>
        <p>
          All {counts.events} events and {counts.relations} relations were checked in full in four
          separate research passes, in chronological order (1500–1658, 1662–1731, 1733–1828,
          1830–1911). The passes found 18 problems and 17 were corrected — among them a seventy-year
          anachronism that credited the Gobi poet-lama Danzanravjaa with stopping the Dzungars in
          1732, a reversal that had Kandahar “lost” in 1638, and a miscalculation of Mongolia’s
          debt. One item (the cause of Chingünjav’s rebellion) turned out on re-checking to have
          been right all along, and was left unchanged.
        </p>
        <p>
          Disputed or simplified points are not hidden: the 1789 Mongol Code is one of several
          editions; the Ja Lama’s true origins are still unknown; and the term “Dzungar genocide,”
          used in Western scholarship, is politically contested. Each is named inside the event it
          belongs to.
        </p>

        <h2>Quotations — verified only</h2>
        <p>
          Only <strong>{counts.verified}</strong> events end with a quotation from the sources —
          because only those match a real, checkable text: Yi Sun-sin’s “I still have twelve ships,”
          Article 1 of the Treaty of Shimonoseki, the Qianlong Emperor’s extermination edicts, the
          legal text of the Great Code, Aurangzeb’s last letter, and Catherine II’s manifesto. An
          earlier version gave every event a “voice of the time” written in period style; after the
          fact-check those {counts.events - counts.verified} reconstructions were removed entirely.
        </p>
        <blockquote>
          Presenting a reconstruction as a source is the most dangerous mistake educational content
          can make. So there are no unverified quotations in this atlas.
        </blockquote>

        <h2>How it was made</h2>
        <p>
          The atlas is built with React and D3. The land outline is Natural Earth at 1:50m; the
          projection is a conic equal-area projection that puts Inner Asia at the centre of the map
          rather than at the edge of a world map. Extents, events, relations and narratives are all
          open JSON data that anyone can correct or extend. The English text is a separate
          translation layer, so dates, coordinates and other facts come from a single source in
          both languages. Every view has a shareable address — down to a particular year, polity,
          event or step of a narrative.
        </p>
        <p>
          The research was done in Mongolian, and this history is usually told to Mongolians in
          someone else’s language. The Mongolian edition is the original; this English edition is a
          faithful translation of it.
        </p>

        <h2>Main sources</h2>
        <Sources />
        <p>
          The full list and the fact-check report are in <code>RESEARCH_NOTES.md</code> and{' '}
          <code>FACT_CHECK_REPORT.md</code> in the project’s{' '}
          <a href={REPO} target="_blank" rel="noreferrer">GitHub repository</a> (in Mongolian).
        </p>

        <div className="byline">
          Made by Batjavkhlan · Ulaanbaatar, 2026.<br />
          Back to the atlas — <a href={href.atlas(1691)}>1691, the Dolonnor assembly</a>.
        </div>
      </div>
    </div>
  );
}

export default function About() {
  const { lang, data } = useI18n();
  return lang === 'en' ? <AboutEn counts={data.counts} /> : <AboutMn counts={data.counts} />;
}
