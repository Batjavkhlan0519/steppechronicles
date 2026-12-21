import { useI18n } from '../i18n/I18n.jsx';
import { href } from '../lib/router.js';

const REPO = 'https://github.com/Batjavkhlan0519/steppechronicles';

/** Баримт шалгахад бодитоор ашигласан эх сурвалж. */
const CONSULTED = [
  ['Peter C. Perdue, China Marches West: The Qing Conquest of Central Eurasia (Harvard University Press, 2005)', 'https://www.hup.harvard.edu/books/9780674057432'],
  ['“Ch’ing Policies in Outer Mongolia, 1900–1911,” Modern Asian Studies (Cambridge University Press)', 'https://www.cambridge.org/core/journals/modern-asian-studies/article/abs/ching-policies-in-outer-mongolia-19001911/3CBB545BDD5D566412412FDCDBAD0C38'],
  ['“The Kenesary Kasymov Rebellion (1837–1847),” Cambridge University Press', 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/348C2F1F0F8486F2BAE99029EAB7FD7D/S0090599200011053a.pdf/the-kenesary-kasymov-rebellion-18371847-a-national-liberation-movement-or-a-protest-of-restoration.pdf'],
  ['“Yeke Caaji: the Mongol-Oirat Great Code of 1640,” Cardiff University (ORCA)', 'https://orca.cardiff.ac.uk/118203/'],
  ['The Treasury of Lives — Danzanravjaa', 'https://treasuryoflives.org/bo/biographies/view/Danzanravjaa/13588'],
  ['“Revisiting History: Debt and Protest during the Manchu Period,” UCL Mongolian Economy', 'https://blogs.ucl.ac.uk/mongolian-economy/2017/05/15/revisiting-history-debt-and-protest-during-the-manchu-period/'],
  ['Menggu lüli 蒙古律例 (the Mongol Code), chinaknowledge.de', 'http://www.chinaknowledge.de/Literature/Historiography/menggulvli.html'],
  ['Treaty of Küçük Kaynarca, Encyclopaedia Britannica', 'https://www.britannica.com/event/Treaty-of-Kucuk-Kaynarca'],
];

/** Тухайн сэдвийн стандарт судалгаа — эх сурвалж биш, цаашид унших жагсаалт. */
const READING = [
  {
    key: 'overview',
    items: [
      'Nicola Di Cosmo, Allen J. Frank and Peter B. Golden (eds.), The Cambridge History of Inner Asia: The Chinggisid Age (Cambridge University Press, 2009)',
      'Charles R. Bawden, The Modern History of Mongolia (Weidenfeld & Nicolson, 1968)',
      'Christopher P. Atwood, Encyclopedia of Mongolia and the Mongol Empire (Facts On File, 2004)',
      'Thomas J. Barfield, The Perilous Frontier: Nomadic Empires and China (Blackwell, 1989)',
    ],
  },
  {
    key: 'qing',
    items: [
      'Johan Elverskog, Our Great Qing: The Mongols, Buddhism, and the State in Late Imperial China (University of Hawai‘i Press, 2006)',
      'Pamela Kyle Crossley, A Translucent Mirror: History and Identity in Qing Imperial Ideology (University of California Press, 1999)',
      'Mark C. Elliott, The Manchu Way: The Eight Banners and Ethnic Identity in Late Imperial China (Stanford University Press, 2001)',
      'James A. Millward, Eurasian Crossroads: A History of Xinjiang (Columbia University Press, 2007)',
    ],
  },
  {
    key: 'russia',
    items: [
      'Michael Khodarkovsky, Russia’s Steppe Frontier: The Making of a Colonial Empire, 1500–1800 (Indiana University Press, 2002)',
      'Michael Khodarkovsky, Where Two Worlds Met: The Russian State and the Kalmyk Nomads, 1600–1771 (Cornell University Press, 1992)',
      'Martha Brill Olcott, The Kazakhs (Hoover Institution Press, 1987)',
      'Alan W. Fisher, The Crimean Tatars (Hoover Institution Press, 1978)',
    ],
  },
  {
    key: 'neighbours',
    items: [
      'John F. Richards, The Mughal Empire (Cambridge University Press, 1993)',
      'Michael Axworthy, The Sword of Persia: Nader Shah, from Tribal Warrior to Conquering Tyrant (I.B. Tauris, 2006)',
      'Virginia H. Aksan, Ottoman Wars, 1700–1870: An Empire Besieged (Longman, 2007)',
      'Samuel Hawley, The Imjin War: Japan’s Sixteenth-Century Invasion of Korea and Attempt to Conquer China (Royal Asiatic Society, Korea Branch, 2005)',
    ],
  },
  {
    key: 'independence',
    items: [
      'Urgunge Onon and Derrick Pritchatt, Asia’s First Modern Revolution: Mongolia Proclaims Its Independence in 1911 (Brill, 1989)',
    ],
  },
];

const MAP_DATA = [
  ['Natural Earth 1:50m land (via world-atlas)', 'https://github.com/topojson/world-atlas'],
  ['Natural Earth 1:50m shaded relief (SR_50M)', 'https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/'],
];

const GROUP_LABEL = {
  mn: { overview: 'Ерөнхий', qing: 'Чин улс ба Монголчууд', russia: 'Орос ба тал нутаг', neighbours: 'Хөрш эзэнт гүрнүүд', independence: '1911 оны тусгаар тогтнол' },
  en: { overview: 'Overviews', qing: 'The Qing and the Mongols', russia: 'Russia and the steppe', neighbours: 'Neighbouring empires', independence: 'Independence in 1911' },
};

function LinkList({ items }) {
  return (
    <ul className="sources">
      {items.map(([label, url]) => (
        <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
      ))}
    </ul>
  );
}

function Reading({ lang }) {
  return (
    <div className="reading">
      {READING.map((g) => (
        <div key={g.key} className="reading-group">
          <h3>{GROUP_LABEL[lang][g.key]}</h3>
          <ul className="sources">
            {g.items.map((it) => <li key={it}>{it}</li>)}
          </ul>
        </div>
      ))}
    </div>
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

        <h2>Ашигласан эх сурвалж</h2>
        <p>
          Баримтыг шалгахад бодитоор ашигласан бүтээлүүд. Ерөнхий лавлах (Wikipedia гэх мэт)-ийг
          зөвхөн эхний шатанд ашигласан тул энд жагсаагаагүй.
        </p>
        <LinkList items={CONSULTED} />

        <h2>Цааш унших</h2>
        <p>
          Энэ үеийн стандарт эрдэм шинжилгээний бүтээлүүд, сэдвээр нь. Эдгээр нь атласын эх сурвалж
          биш — сэдвийг гүнзгийрүүлэн судлахыг хүсвэл эхлэх цэг.
        </p>
        <Reading lang="mn" />

        <h2>Газрын зургийн өгөгдөл</h2>
        <LinkList items={MAP_DATA} />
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

        <h2>Sources consulted</h2>
        <p>
          The works actually used to check the facts. General references such as Wikipedia were used
          only as a starting point and are not listed.
        </p>
        <LinkList items={CONSULTED} />

        <h2>Further reading</h2>
        <p>
          The standard scholarship on this period, by theme. These are not the atlas’s sources — they
          are where to go next to study the subject in depth.
        </p>
        <Reading lang="en" />

        <h2>Map data</h2>
        <LinkList items={MAP_DATA} />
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
