import { useState } from "react";
import {
  ArrowRight,
  ChartLineUp,
  Check,
  CirclesThreePlus,
  Database,
  Export,
  FileText,
  Funnel,
  Gear,
  List,
  RocketLaunch,
  SlidersHorizontal,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { Brand } from "./components/Brand.jsx";
import { HeroPreview } from "./components/HeroPreview.jsx";
import { PatentWorkspace } from "./features/patents/PatentWorkspace.jsx";

const features = [
  {
    icon: ChartLineUp,
    title: "Интерактивные дашборды",
    text: "Количество заявок, доля резидентов и рейтинг стран в одном рабочем пространстве.",
    className: "feature-block--wide",
  },
  {
    icon: FileText,
    title: "Гибкая отчетность",
    text: "Таблица патентных заявок и отчеты остаются связанными с исходными расчетами.",
  },
  {
    icon: Database,
    title: "Управление данными",
    text: "Добавляйте, корректируйте и удаляйте записи с проверкой целостности.",
  },
  {
    icon: Funnel,
    title: "Фильтры и сегментация",
    text: "Быстро находите нужные строки и меняйте порядок представления результатов.",
  },
  {
    icon: Export,
    title: "Экспорт и печать",
    text: "Сохраняйте результат в CSV и формируйте аккуратную печатную версию.",
    className: "feature-block--wide",
  },
  {
    icon: UsersThree,
    title: "Единый контекст",
    text: "Расчеты, исходные данные и визуализация работают как одна система.",
  },
];

const solutions = [
  ["Исследователь", "Сравнивает страны и быстро находит лидеров выборки.", ChartLineUp],
  ["Оператор данных", "Добавляет, исправляет и проверяет записи без SQL-консоли.", Gear],
  ["Аналитик", "Смотрит распределение резидентов и концентрацию заявок.", CirclesThreePlus],
  ["Руководитель", "Получает готовую сводку, графики и выгрузку CSV.", SlidersHorizontal],
];

function scrollToPlatform() {
  document.getElementById("platform")?.scrollIntoView({ behavior: "smooth" });
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="site" id="top">
      <header className="site-header">
        <div className="header-shell">
          <Brand />
          <nav className={menuOpen ? "site-nav is-open" : "site-nav"} aria-label="Основная навигация">
            <a href="#capabilities" onClick={() => setMenuOpen(false)}>Возможности</a>
            <a href="#solutions" onClick={() => setMenuOpen(false)}>Решения</a>
            <a href="#platform" onClick={() => setMenuOpen(false)}>Платформа</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>О проекте</a>
          </nav>
          <button className="button button--primary header-cta" type="button" onClick={scrollToPlatform}>
            Открыть платформу
            <ArrowRight size={17} />
          </button>
          <button
            className="mobile-menu"
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          >
            {menuOpen ? <X size={23} /> : <List size={23} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__orb" />
          <div className="section-shell hero__shell">
            <div className="hero__copy">
              <h1>
                Патентные данные — <span>от таблицы</span> до решения
              </h1>
              <p>
                Демонстрационный BI-кейс: реестр заявок по странам, проверяемые
                расчёты, рейтинг, графики и экспорт в одном рабочем сценарии.
              </p>
              <div className="hero__actions">
                <button className="button button--primary button--large" type="button" onClick={scrollToPlatform}>
                  Смотреть платформу
                  <ArrowRight size={19} />
                </button>
                <a className="button button--ghost button--large" href="#capabilities">
                  Возможности
                </a>
              </div>
              <div className="hero__proof">
                <span><Check size={15} weight="bold" /> Реестр патентных заявок</span>
                <span><Check size={15} weight="bold" /> Проверка суммы показателей</span>
                <span><Check size={15} weight="bold" /> CSV и печатный отчёт</span>
              </div>
            </div>
            <div className="hero__visual">
              <div className="hero__visual-ring hero__visual-ring--one" />
              <div className="hero__visual-ring hero__visual-ring--two" />
              <HeroPreview />
            </div>
          </div>
        </section>

        <section className="capabilities" id="capabilities">
          <div className="section-shell">
            <div className="section-heading">
              <div>
                <span className="section-index">Возможности</span>
                <h2>Инструменты для полного цикла работы с данными</h2>
              </div>
              <p>
                От записи по стране до итогового рейтинга и аналитической
                сводки. Ниже можно пройти весь сценарий прямо в браузере.
              </p>
            </div>
            <div className="feature-grid">
              {features.map(({ icon: Icon, title, text, className = "" }, index) => (
                <article className={`feature-block ${className}`} key={title} style={{ "--index": index }}>
                  <div className="feature-block__icon"><Icon size={27} weight="duotone" /></div>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="capability-band">
          <div className="section-shell capability-band__grid">
            <div><strong>CRUD</strong><span>полный цикл записей</span></div>
            <div><strong>SQL</strong><span>целостность на уровне БД</span></div>
            <div><strong>CSV</strong><span>переносимый результат</span></div>
            <div><strong>SVG</strong><span>четкая визуализация</span></div>
          </div>
        </section>

        <section className="solutions" id="solutions">
          <div className="section-shell">
            <div className="solutions__lead">
              <span className="section-index">Кому и зачем</span>
              <h2>Один реестр — четыре понятных рабочих результата.</h2>
              <p>
                Этот кейс показывает не абстрактный дашборд, а полный путь:
                внести данные, проверить их, найти закономерность и выгрузить результат.
              </p>
              <a href="#platform">Посмотреть рабочий сценарий <ArrowRight size={17} /></a>
            </div>
            <div className="solutions__list">
              {solutions.map(([title, text, Icon], index) => (
                <article key={title}>
                  <div className="solutions__icon"><Icon size={23} weight="duotone" /></div>
                  <div><h3>{title}</h3><p>{text}</p></div>
                  <ArrowRight className="solutions__arrow" size={19} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="workflow">
          <div className="section-shell workflow__layout">
            <div className="workflow__copy">
              <span className="section-index">Путь данных</span>
              <h2>От заявки по стране до проверяемого вывода</h2>
              <p>
                В примере используется статистика патентных заявок за 2012 год.
                Каждый итог можно проследить до конкретной строки исходной таблицы.
              </p>
              <a className="workflow__link" href="#platform">
                Посмотреть на реальных данных
                <ArrowRight size={17} />
              </a>
            </div>
            <div className="workflow__steps">
              <article className="workflow-step">
                <div className="workflow-step__icon"><Database size={24} weight="duotone" /></div>
                <div>
                  <h3>Добавьте исходные данные</h3>
                  <p>Создавайте и редактируйте записи прямо в рабочей таблице.</p>
                </div>
              </article>
              <article className="workflow-step">
                <div className="workflow-step__icon"><SlidersHorizontal size={24} weight="duotone" /></div>
                <div>
                  <h3>Настройте логику анализа</h3>
                  <p>Сортируйте, фильтруйте и рассчитывайте итоговые показатели.</p>
                </div>
              </article>
              <article className="workflow-step">
                <div className="workflow-step__icon"><ChartLineUp size={24} weight="duotone" /></div>
                <div>
                  <h3>Получите готовый отчет</h3>
                  <p>Сравнивайте результаты, изучайте графики и экспортируйте данные.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <PatentWorkspace />

        <section className="final-cta" id="about">
          <div className="section-shell final-cta__inner">
            <div className="final-cta__icon"><RocketLaunch size={30} weight="duotone" /></div>
            <div>
              <h2>Попробуйте кейс как пользователь, а не как зритель</h2>
              <p>Измените запись, найдите страну, откройте графики и выгрузите результат.</p>
            </div>
            <button className="button button--primary button--large" type="button" onClick={scrollToPlatform}>
              Открыть платформу
              <ArrowRight size={19} />
            </button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-shell site-footer__top">
          <div>
            <Brand />
            <p>Интерактивный портфолио-кейс: патентный реестр, расчёты, аналитика и экспорт.</p>
          </div>
          <div className="footer-links">
            <div><strong>Платформа</strong><a href="#capabilities">Возможности</a><a href="#platform">Рабочая область</a></div>
            <div><strong>Сценарии</strong><a href="#solutions">Исследование</a><a href="#solutions">Отчётность</a></div>
            <div><strong>Технологии</strong><span>React</span><span>Express</span><span>MySQL</span></div>
          </div>
        </div>
        <div className="section-shell site-footer__bottom">
          <span>© 2026 Поток Данных</span>
          <span>Интерактивный BI-кейс для портфолио</span>
        </div>
      </footer>
    </div>
  );
}


