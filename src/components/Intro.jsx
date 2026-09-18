export default function Intro({ eventCount, regionCount, tourCount, onExplore, onStories }) {
  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro-inner">
        <p className="intro-eyebrow">Интерактив түүхэн атлас</p>
        <h1 id="intro-title" className="intro-title">Талын Шастир</h1>
        <p className="intro-lede">
          1500–1911. Дөрвөн зуун жилийн турш Евразийн тал нутагт хэдэн арван улс мандаж,
          мөхөв. Энэ атлас тэдгээрийн хил, харилцаа, эргэлтийн цэгүүдийг он цагийн
          дарааллаар харуулна.
        </p>

        <div className="intro-stats">
          <span><strong>{eventCount}</strong> үйл явдал</span>
          <span><strong>{regionCount}</strong> улс, хант улс</span>
          <span><strong>{tourCount}</strong> өгүүлэмж</span>
        </div>

        <div className="intro-actions">
          <button className="intro-btn primary" onClick={onStories}>
            Түүх сонсох
            <span className="intro-btn-note">Удирдсан өгүүлэмж</span>
          </button>
          <button className="intro-btn" onClick={onExplore}>
            Газрын зураг судлах
            <span className="intro-btn-note">Чөлөөт хайгуул</span>
          </button>
        </div>

        <p className="intro-foot">
          Бүх огноо, тоо баримт эрдэм шинжилгээний эх сурвалжаар шалгагдсан.
          Эшлэлүүд нь баталгаажсан эсэхээр тусад нь тэмдэглэгдсэн.
        </p>
      </div>
    </div>
  );
}
