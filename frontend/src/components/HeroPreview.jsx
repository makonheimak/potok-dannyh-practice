import { useRef } from "react";

const sparkPoints = "0,66 28,56 55,59 83,41 110,45 138,29 165,34 193,18 220,22 248,8";

export function HeroPreview() {
  const previewRef = useRef(null);

  function handlePointerMove(event) {
    if (event.pointerType === "touch") return;

    const preview = previewRef.current;
    const bounds = preview.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    preview.style.setProperty("--pointer-x", `${x * 100}%`);
    preview.style.setProperty("--pointer-y", `${y * 100}%`);
    preview.style.setProperty("--tilt-x", `${(0.5 - y) * 1.8}deg`);
    preview.style.setProperty("--tilt-y", `${(x - 0.5) * 2.4}deg`);
  }

  function resetPointerEffect() {
    const preview = previewRef.current;
    preview.style.setProperty("--pointer-x", "50%");
    preview.style.setProperty("--pointer-y", "50%");
    preview.style.setProperty("--tilt-x", "0deg");
    preview.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <div
      className="hero-preview"
      ref={previewRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerEffect}
      aria-label="Интерактивный пример аналитического дашборда"
    >
      <div className="hero-preview__topbar">
        <div>
          <span className="ui-label">Патентный реестр</span>
          <strong>Сводка по странам</strong>
        </div>
        <span className="live-indicator">
          <i />
          данные обновлены
        </span>
      </div>

      <div className="hero-preview__metrics">
        <div>
          <span>Заявок всего</span>
          <strong>247 860</strong>
          <em>12 стран</em>
        </div>
        <div>
          <span>Доля резидентов</span>
          <strong>68,4%</strong>
          <em>по выборке</em>
        </div>
        <div>
          <span>Лидер рейтинга</span>
          <strong>Китай</strong>
          <em>№ 1</em>
        </div>
      </div>

      <div className="hero-preview__charts">
        <div className="mini-chart">
          <div className="mini-chart__head">
            <span>Заявки по странам</span>
            <small>2012</small>
          </div>
          <svg viewBox="0 0 248 78" role="img" aria-label="Рост выручки">
            <defs>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#a8c53a" stopOpacity=".28" />
                <stop offset="1" stopColor="#a8c53a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`M ${sparkPoints} L248 78 L0 78 Z`}
              fill="url(#area)"
            />
            <polyline
              className="mini-chart__line"
              points={sparkPoints}
              fill="none"
              stroke="#b3ce43"
              strokeWidth="2"
            />
            <circle className="mini-chart__marker" r="2.7" fill="#d6ec6f" aria-hidden="true">
              <animateMotion
                dur="10s"
                repeatCount="indefinite"
                path={`M ${sparkPoints}`}
              />
              <animate
                attributeName="opacity"
                values=".35;1;.35"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
          <div className="axis-labels">
            <span>Китай</span>
            <span>США</span>
            <span>Япония</span>
            <span>ЕПВ</span>
          </div>
        </div>

        <div className="donut-card">
          <span>Структура заявок</span>
          <div className="donut-card__body">
            <div className="preview-donut">
              <strong>68,4</strong>
              <small>% рез.</small>
            </div>
            <ul>
              <li><i /> Резиденты <b>68%</b></li>
              <li><i /> Нерезиденты <b>32%</b></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="hero-preview__table">
        <div className="preview-row preview-row--head">
          <span>Страна</span><span>Заявки</span><span>Доля</span>
        </div>
        {[
          ["Китай", "65 347", 84],
          ["США", "54 212", 70],
          ["Япония", "38 906", 54],
        ].map(([city, value, width]) => (
          <div className="preview-row" key={city}>
            <span>{city}</span>
            <span>{value}</span>
            <span className="row-spark"><i style={{ width: `${width}%` }} /></span>
          </div>
        ))}
      </div>
    </div>
  );
}
