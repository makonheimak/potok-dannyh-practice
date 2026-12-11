import {
  CaretDown,
  CaretUp,
  CaretUpDown,
  PencilSimple,
} from "@phosphor-icons/react";

const columns = [
  ["rank", "Рейтинг"],
  ["country", "Страна"],
  ["totalApplications", "Заявки всего"],
  ["residentApplications", "Резиденты"],
  ["nonResidentApplications", "Нерезиденты"],
];

const numberFormatter = new Intl.NumberFormat("ru-RU");

function SortIcon({ active, direction }) {
  if (!active) return <CaretUpDown size={14} />;
  return direction === "asc" ? <CaretUp size={14} /> : <CaretDown size={14} />;
}

export function PatentTable({
  records,
  selectedIds,
  sort,
  direction,
  onSort,
  onToggle,
  onToggleAll,
  onEdit,
}) {
  const allSelected =
    records.length > 0 && records.every((record) => selectedIds.has(record.id));

  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th className="check-cell">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                aria-label="Выбрать все записи"
              />
            </th>
            {columns.map(([key, label]) => (
              <th
                key={key}
                aria-sort={
                  sort === key
                    ? direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button type="button" onClick={() => onSort(key)}>
                  {label}
                  <SortIcon active={sort === key} direction={direction} />
                </button>
              </th>
            ))}
            <th>Доля резидентов</th>
            <th className="action-cell"><span className="sr-only">Действия</span></th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr
              key={record.id}
              className={selectedIds.has(record.id) ? "is-selected" : ""}
            >
              <td className="check-cell">
                <input
                  type="checkbox"
                  checked={selectedIds.has(record.id)}
                  onChange={() => onToggle(record.id)}
                  aria-label={`Выбрать ${record.country}`}
                />
              </td>
              <td data-label="Рейтинг"><span className="rank-badge">{record.rank}</span></td>
              <td data-label="Страна"><strong className="country-name">{record.country}</strong></td>
              <td data-label="Заявки всего">{numberFormatter.format(record.totalApplications)}</td>
              <td data-label="Резиденты">{numberFormatter.format(record.residentApplications)}</td>
              <td data-label="Нерезиденты">{numberFormatter.format(record.nonResidentApplications)}</td>
              <td data-label="Доля резидентов">
                <div className="share-cell">
                  <span className="share-track">
                    <i style={{ width: `${Math.min(record.residentShare ?? 0, 100)}%` }} />
                  </span>
                  <b>{(record.residentShare ?? 0).toFixed(2).replace(".", ",")}%</b>
                </div>
              </td>
              <td className="action-cell">
                <button
                  className="table-action"
                  type="button"
                  onClick={() => onEdit(record)}
                  aria-label={`Изменить ${record.country}`}
                >
                  <PencilSimple size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
