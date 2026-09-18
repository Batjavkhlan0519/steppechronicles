import { useEffect, useMemo, useRef, useState } from 'react';
import AtlasMap from '../components/AtlasMap.jsx';
import EmpireChart from '../components/EmpireChart.jsx';
import TourList from '../components/TourList.jsx';
import { activeRegionsFor, visibleEventsFor, COUNTS, YEAR_MIN, YEAR_MAX } from '../lib/data.js';
import { eraForYear } from '../lib/eras.js';
import { href } from '../lib/router.js';

const LOOP_SECONDS = 52;
const HOLD_SECONDS = 4;

/** Нүүрний газрын зураг дөрвөн зууныг өөрөө аажуухан туулна. */
function useAmbientYear() {
  const reduce = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const [year, setYear] = useState(reduce ? 1691 : YEAR_MIN);
  const raf = useRef(null);

  useEffect(() => {
    if (reduce) return undefined;
    let start = performance.now();
    let holding = false;
    let holdStart = 0;
    const span = YEAR_MAX - YEAR_MIN;
    const tick = (now) => {
      if (document.hidden) { raf.current = requestAnimationFrame(tick); return; }
      if (holding) {
        if (now - holdStart > HOLD_SECONDS * 1000) { holding = false; start = now; setYear(YEAR_MIN); }
      } else {
        const t = (now - start) / (LOOP_SECONDS * 1000);
        if (t >= 1) { setYear(YEAR_MAX); holding = true; holdStart = now; }
        else setYear(YEAR_MIN + t * span);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [reduce]);

  return Math.round(year);
}

export default function Home({ onNavigate }) {
  const year = useAmbientYear();
  const regions = useMemo(() => activeRegionsFor(year), [year]);
  const events = useMemo(() => visibleEventsFor(year, 6), [year]);
  const era = eraForYear(year);

  return (
    <div className="view home">
      <section className="hero">
        <div className="hero-text">
          <p className="t-eyebrow hero-eyebrow">Интерактив түүхэн атлас · Дотоод Ази</p>
          <h1 className="hero-title">Талын Шастир</h1>
          <p className="hero-sub">Евразийн тал нутаг, 1500–1911</p>
          <p className="hero-lede">
            Дөрвөн зуун жилийн турш Их Хааны сүүлчийн өв Чингисийн удмаас Далай ламд, Далай ламаас
            Бээжинд шилжиж, тал нутгийн сүүлчийн нүүдэлчин эзэнт гүрэн газрын зургаас арчигдаж,
            Халх бууж өгсөн шийдвэрээ хоёр зуун хорин жилийн дараа буцаав. Энэ атлас тэр бүх
            хил, харилцаа, эргэлтийн цэгийг он цагийн дарааллаар, бодит газарзүй дээр харуулна.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href="#/story">Өгүүлэмж унших <span className="arrow">→</span></a>
            <a className="btn" href={href.atlas(year)}>Атлас нээх</a>
          </div>
          <p className="hero-en">
            Steppe Chronicles is an interactive historical atlas of Inner Asia from the last Great
            Khan to Mongolia's 1911 declaration of independence — twelve polities, seventy events,
            five narratives, and only sources that can actually be verified.
          </p>
        </div>

        <div className="hero-map">
          <AtlasMap
            regions={regions}
            events={events}
            interactive={false}
            padding={16}
            onBackgroundClick={() => onNavigate({ view: 'atlas', year })}
            ariaLabel={`${year} оны Евразийн газрын зураг — дарж атлас нээнэ`}
          >
            <div className="hero-year" aria-live="off">
              <span className="hero-year-num">{year}</span>
              {era && <span className="hero-year-era">{era.label}</span>}
            </div>
            <a className="btn small hero-open" href={href.atlas(year)}>Энэ онд атлас нээх →</a>
          </AtlasMap>
        </div>
      </section>

      <div className="stats" aria-label="Атласын хамрах хүрээ">
        <div className="stat"><div className="stat-n">{COUNTS.regions}</div><div className="stat-l">улс, хант улс</div></div>
        <div className="stat"><div className="stat-n">{COUNTS.events}</div><div className="stat-l">үйл явдал, тус бүр таван хэсэгт</div></div>
        <div className="stat"><div className="stat-n">{COUNTS.relations}</div><div className="stat-l">улс хоорондын харилцаа</div></div>
        <div className="stat"><div className="stat-n">{COUNTS.tours}</div><div className="stat-l">удирдсан өгүүлэмж</div></div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Дөрвөн зуун, нэг харцаар</h2>
            <div className="section-intro">
              <p>
                Арван хоёр улсын мандал, хуваагдал, мөхөл нэг хүснэгтэд. Зурвас бүр тухайн улсын нэг
                үе — Мин улс нэг зурвасаар 1643 онд тасарч, Зүүнгар 1758 онд «устгагдаж буй» гэсэн
                богино зурвасаар дуусна. Зурвасыг товшвол атлас тэр он руу нисэж, тухайн улсыг сонгоно.
              </p>
            </div>
          </div>
          <EmpireChart onPick={(y, regionId) => onNavigate({ view: 'atlas', year: y, regionId })} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Таван өгүүлэмж</h2>
            <div className="section-intro">
              <p>
                Мэдээлэл дангаараа түүх болдоггүй. Эдгээр таван өгүүлэмж атласын үйл явдлуудыг нэг
                утга санааны хэлхээнд холбоно — алхам бүрд газрын зураг өөрөө тэр он, тэр газар руу
                нисэж, та зүгээр л уншина.
              </p>
            </div>
          </div>
          <TourList />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Юунд итгэж болох вэ</h2>
            <div className="section-intro">
              <p>
                Түүхэн атлас бол загварчлал. Энд юу баталгаатай, юу ойролцоо, юу зохиомол болохыг
                нуухгүй тэмдэглэсэн.
              </p>
            </div>
          </div>
          <div className="method-grid">
            <div className="method-item">
              <h3>Хил — ойролцоо</h3>
              <p>
                Улс бүрийн хүрээг бодит уртраг, өргөргийн координат дээр гараар зурсан. Энэ бол GIS
                нарийвчлал биш — нүүдэлчин улсын «хил» гэдэг өөрөө тухайн үед тодорхойгүй байсан.
              </p>
            </div>
            <div className="method-item">
              <h3>Огноо — шалгагдсан</h3>
              <p>
                70 үйл явдал, 43 харилцааг дөрвөн тусдаа судалгааны шалгалтаар нягталж, 17 баримтын
                алдааг засав. Зөрчилтэй, маргаантай цэгүүдийг картан дотор нь шууд дурдсан.
              </p>
            </div>
            <div className="method-item">
              <h3>Эшлэл — зөвхөн баталгаажсан</h3>
              <p>
                Эх сурвалжийн эшлэл зөвхөн {COUNTS.verified} үйл явдалд бий — бодит, шалгах боломжтой
                бичвэртэй тохирдог учраас. Тухайн үеийн хэв маягаар зохиосон найруулгыг эх сурвалж мэт
                харуулахын оронд бүрмөсөн хассан.
              </p>
            </div>
          </div>
          <p style={{ marginTop: 36 }}>
            <a className="link-arrow" href={href.about()}>Аргачлал ба эх сурвалжийг бүтнээр унших →</a>
          </p>
        </div>
      </section>
    </div>
  );
}
