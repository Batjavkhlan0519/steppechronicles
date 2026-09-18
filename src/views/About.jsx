import { COUNTS } from '../lib/data.js';
import { href } from '../lib/router.js';

const SOURCES = [
  ['Peter C. Perdue — China Marches West: The Qing Conquest of Central Eurasia', 'https://www.hup.harvard.edu/books/9780674057432'],
  ['Ch’ing Policies in Outer Mongolia 1900–1911 — Modern Asian Studies (Cambridge)', 'https://www.cambridge.org/core/journals/modern-asian-studies/article/abs/ching-policies-in-outer-mongolia-19001911/3CBB545BDD5D566412412FDCDBAD0C38'],
  ['The Kenesary Kasymov Rebellion (1837–1847) — Cambridge', 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/348C2F1F0F8486F2BAE99029EAB7FD7D/S0090599200011053a.pdf/the-kenesary-kasymov-rebellion-18371847-a-national-liberation-movement-or-a-protest-of-restoration.pdf'],
  ['Yeke Caaji — Монгол-Ойрадын Их Цааз, 1640 (Cardiff ORCA)', 'https://orca.cardiff.ac.uk/118203/'],
  ['Revisiting History: Debt and Protest during the Manchu Period — UCL', 'https://blogs.ucl.ac.uk/mongolian-economy/2017/05/15/revisiting-history-debt-and-protest-during-the-manchu-period/'],
  ['Treasury of Lives — Данзанравжаа', 'https://treasuryoflives.org/bo/biographies/view/Danzanravjaa/13588'],
  ['London and Mongolian Independence — E-International Relations', 'https://www.e-ir.info/2022/08/12/london-and-mongolian-independence/'],
  ['Menggu lüli 蒙古律例 — chinaknowledge.de', 'http://www.chinaknowledge.de/Literature/Historiography/menggulvli.html'],
  ['Treaty of Küçük Kaynarca — Britannica', 'https://www.britannica.com/event/Treaty-of-Kucuk-Kaynarca'],
  ['Dzungarian invasions — e-history.kz', 'https://e-history.kz/en/history-of-kazakhstan/show/9560'],
  ['Mongolia under Qing rule — Wikipedia', 'https://en.wikipedia.org/wiki/Mongolia_under_Qing_rule'],
  ['Mongolian Revolution of 1911 — Wikipedia', 'https://en.wikipedia.org/wiki/Mongolian_Revolution_of_1911'],
  ['Dzungar genocide — Wikipedia', 'https://en.wikipedia.org/wiki/Dzungar_genocide'],
  ['Kazakh–Dzungar War (1723–1730) — Wikipedia', 'https://en.wikipedia.org/wiki/Kazakh%E2%80%93Dzungar_War_(1723%E2%80%931730)'],
  ['Natural Earth 1:50m хуурай газар (world-atlas)', 'https://github.com/topojson/world-atlas'],
];

export default function About() {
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
        </p>

        <div className="figures">
          <div className="figure"><b>{COUNTS.regions}</b><span>улс, тус бүр өөрийн эпохуудтай</span></div>
          <div className="figure"><b>{COUNTS.events}</b><span>үйл явдал, таван хэсэгт уншлагатай</span></div>
          <div className="figure"><b>{COUNTS.relations}</b><span>улс хоорондын харилцаа</span></div>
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
          Бүх {COUNTS.events} үйл явдал, {COUNTS.relations} харилцааг дөрвөн тусдаа судалгааны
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
          Зөвхөн <strong>{COUNTS.verified}</strong> үйл явдал эх сурвалжийн эшлэлээр төгсдөг — тэдгээр
          нь бодит, шалгах боломжтой бичвэртэй тохирдог учраас: Ли Сүнсиний «Надад арван хоёр хөлөг
          байсаар байна», Симоносекийн гэрээний нэгдүгээр зүйл, Чянлун хааны устгалын зарлигууд, Их
          Цаазын хууль зүйн бичвэр, Аурангзебийн сүүлчийн захидал, Екатерина II-ийн зарлиг. Өмнөх
          хувилбарт үйл явдал бүр тухайн үеийн хэв маягаар зохиосон «дуу хоолой»-той байсан; тэдгээр{' '}
          {COUNTS.events - COUNTS.verified} найруулгыг шалгалтын дараа бүрмөсөн хассан.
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
          нэмж болно. Хаяг бүр хуваалцах боломжтой: тодорхой он, улс, үйл явдал, өгүүлэмжийн алхам
          хүртэл.
        </p>

        <h2>Гол эх сурвалж</h2>
        <ul className="sources">
          {SOURCES.map(([label, url]) => (
            <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>
          ))}
        </ul>
        <p>
          Бүрэн жагсаалт, шалгалтын тайлан төслийн{' '}
          <a href="https://github.com/Batjavkhlan0519/steppechronicles" target="_blank" rel="noreferrer">
            GitHub репозитори
          </a>{' '}
          дахь <code>RESEARCH_NOTES.md</code>, <code>FACT_CHECK_REPORT.md</code> файлд бий.
        </p>

        <h2>About this project</h2>
        <p className="en">
          Steppe Chronicles is an interactive historical atlas of Inner Asia between 1500 and 1911 —
          from Dayan Khan's last reunification of the Mongols to Mongolia's declaration of
          independence. It maps twelve polities whose borders shift year by year, seventy events
          each written as a five-part reading, forty-three inter-state relations, and five guided
          narratives that move the map as you scroll. Every date was fact-checked in four
          independent passes, and only quotations that could be traced to a verifiable source were
          kept — the rest were removed rather than dressed up, because an atlas that hides what it
          invents is not worth trusting. The interface is entirely in Mongolian by design: this
          history is usually told to Mongolians in someone else's language.
        </p>

        <div className="byline">
          Бүтээсэн: Батжавхлан · Улаанбаатар, 2026.<br />
          Атлас руу буцах — <a href={href.atlas(1691)}>1691 он, Долоон нуурын чуулган</a>.
        </div>
      </div>
    </div>
  );
}
