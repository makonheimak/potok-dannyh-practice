const numberFormatter = new Intl.NumberFormat("ru-RU");

export function ResidentDonut({ analytics }) {
  const residents = analytics?.totals.residentApplications ?? 0;
  const nonResidents = analytics?.totals.nonResidentApplications ?? 0;
  const total = residents + nonResidents;
  const residentShare = total ? (residents / total) * 100 : 0;
  const dash = `${residentShare} ${100 - residentShare}`;

  return (
    <div className="analytics-panel resident-panel">
      <div className="panel-heading">
        <div>
          <span className="ui-label">Структура выборки</span>
          <h4>Резиденты и нерезиденты</h4>
        </div>
        <b>{residentShare.toFixed(1).replace(".", ",")}%</b>
      </div>
      <div className="donut-layout">
        <svg className="resident-donut" viewBox="0 0 42 42" role="img">
          <title>Доля заявок резидентов</title>
          <circle cx="21" cy="21" r="15.915" fill="none" stroke="#222b24" strokeWidth="5" />
          <circle
            cx="21"
            cy="21"
            r="15.915"
            fill="none"
            stroke="#a8c53a"
            strokeWidth="5"
            strokeDasharray={dash}
            strokeDashoffset="25"
          />
          <text x="21" y="20" textAnchor="middle">{residentShare.toFixed(1)}%</text>
          <text x="21" y="25" textAnchor="middle" className="donut-caption">резиденты</text>
        </svg>
        <div className="chart-legend">
          <div><i className="legend-resident" /><span>Резиденты</span><b>{numberFormatter.format(residents)}</b></div>
          <div><i className="legend-nonresident" /><span>Нерезиденты</span><b>{numberFormatter.format(nonResidents)}</b></div>
        </div>
      </div>
    </div>
  );
}

export function ApplicationsBarChart({ records }) {
  const maxValue = Math.max(...records.map((record) => record.totalApplications), 1);

  return (
    <div className="analytics-panel bar-panel">
      <div className="panel-heading">
        <div>
          <span className="ui-label">Графическая информация</span>
          <h4>Заявки по странам</h4>
        </div>
        <span className="panel-note">всего заявок</span>
      </div>
      <div className="bar-chart">
        {records.map((record, index) => (
          <div className="bar-chart__row" key={record.id}>
            <span>{record.country}</span>
            <div className="bar-chart__track">
              <i
                style={{
                  width: `${(record.totalApplications / maxValue) * 100}%`,
                  "--delay": `${index * 65}ms`,
                }}
              />
            </div>
            <b>{numberFormatter.format(record.totalApplications)}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ComparisonTable({ analytics }) {
  const comparisons = analytics?.topTwo.comparisons ?? [];

  return (
    <div className="analytics-panel comparison-panel">
      <div className="panel-heading">
        <div>
          <span className="ui-label">Сравнение лидеров</span>
          <h4>Разрыв между лидерами рейтинга</h4>
        </div>
        <span className="panel-note">{analytics?.topTwo.countries.join(" + ") ?? "нет данных"}</span>
      </div>
      <div className="comparison-list">
        {comparisons.map((item) => (
          <div key={item.country}>
            <span>{item.country}</span>
            <b>+{numberFormatter.format(Math.round(item.difference))}</b>
            <em>
              {typeof item.percentMore !== "number"
                ? "—"
                : `${item.percentMore.toFixed(1).replace(".", ",")}%`}
            </em>
          </div>
        ))}
      </div>
    </div>
  );
}
