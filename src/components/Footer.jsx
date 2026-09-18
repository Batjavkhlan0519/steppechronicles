import { href } from '../lib/router.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <div className="foot-brand">Талын Шастир</div>
        <p className="foot-note">
          Дотоод Азийн дөрвөн зууны интерактив атлас. Бүх огноо, тоо баримт эрдэм шинжилгээний эх
          сурвалжаар шалгагдсан; зөвхөн баталгаажсан эх сурвалжийн эшлэлийг үлдээсэн.
        </p>
      </div>
      <nav aria-label="Хөлийн цэс">
        <a href={href.atlas(1691)}>Атлас</a>
        <a href="#/story">Өгүүлэмж</a>
        <a href={href.events()}>Он дараалал</a>
        <a href={href.about()}>Тухай ба аргачлал</a>
      </nav>
      <nav aria-label="Гадаад холбоос">
        <a href="https://github.com/Batjavkhlan0519/steppechronicles" target="_blank" rel="noreferrer">
          GitHub дээрх эх код
        </a>
        <span className="foot-en">Steppe Chronicles · an interactive atlas of Inner Asia, 1500–1911</span>
      </nav>
    </footer>
  );
}
