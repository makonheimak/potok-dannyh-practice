import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChartBar,
  ChartDonut,
  CheckCircle,
  Database,
  FileCsv,
  Funnel,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Printer,
  Rows,
  Trash,
  Trophy,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { patentApi } from "../../lib/api.js";
import { ApplicationsBarChart, ComparisonTable, ResidentDonut } from "./AnalyticsCharts.jsx";
import { PatentModal } from "./PatentModal.jsx";
import { PatentTable } from "./PatentTable.jsx";

const numberFormatter = new Intl.NumberFormat("ru-RU");

function LoadingRows() {
  return (
    <div className="skeleton-table" aria-label="Загрузка данных">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index}>
          {Array.from({ length: 6 }, (_, cell) => <i key={cell} />)}
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="empty-state">
      <Database size={34} weight="duotone" />
      <h4>В выборке нет записей</h4>
      <p>Измените поисковый запрос или добавьте новую страну.</p>
      <button className="button button--primary" type="button" onClick={onAdd}>
        <Plus size={18} />
        Добавить запись
      </button>
    </div>
  );
}

function ResultCards({ analytics }) {
  const majority = analytics?.residentMajorityCountries ?? [];
  const topTwo = analytics?.topTwo;
  const leader = analytics?.highestRanked;

  return (
    <div className="result-grid">
      <article className="result-card result-card--leader">
        <div className="result-card__icon"><Trophy size={24} weight="duotone" /></div>
        <span>Лидер выборки</span>
        <h4>Наивысший рейтинг</h4>
        <strong>{leader?.country ?? "Нет данных"}</strong>
        <p>
          {leader
            ? `${numberFormatter.format(leader.totalApplications)} заявок, рейтинг № ${leader.rank}.`
            : "Добавьте записи, чтобы выполнить расчет."}
        </p>
      </article>

      <article className="result-card">
        <div className="result-card__icon"><UsersThree size={24} weight="duotone" /></div>
        <span>Структура рынка</span>
        <h4>Доля резидентов выше 50%</h4>
        <strong>{majority.length} стран</strong>
        <p>{majority.map((item) => item.country).join(", ") || "Нет подходящих стран."}</p>
      </article>

      <article className="result-card result-card--wide">
        <div className="result-card__icon"><ChartDonut size={24} weight="duotone" /></div>
        <span>Концентрация заявок</span>
        <h4>Вклад первых двух стран</h4>
        <div className="result-card__metric">
          <strong>{topTwo?.shareOfDataset.toFixed(2).replace(".", ",") ?? "0,00"}%</strong>
          <div>
            <b>{topTwo?.countries.join(" + ") ?? "Нет данных"}</b>
            <p>
              {topTwo
                ? `${numberFormatter.format(topTwo.totalApplications)} заявок в совокупности.`
                : "Добавьте данные для расчета."}
            </p>
          </div>
        </div>
        <div className="contribution-track">
          <i style={{ width: `${Math.min(topTwo?.shareOfDataset ?? 0, 100)}%` }} />
        </div>
      </article>
    </div>
  );
}

export function PatentWorkspace() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rank");
  const [direction, setDirection] = useState("asc");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [modalRecord, setModalRecord] = useState(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");
  const [activeView, setActiveView] = useState("data");

  const query = useMemo(
    () => ({ search, sort, direction }),
    [search, sort, direction],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [listResponse, analyticsResponse] = await Promise.all([
        patentApi.list(query),
        patentApi.analytics(),
      ]);
      setRecords(listResponse.data);
      setAnalytics(analyticsResponse.data);
      setSelectedIds(new Set());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    const timeout = window.setTimeout(loadData, 180);
    return () => window.clearTimeout(timeout);
  }, [loadData]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function handleSort(field) {
    if (sort === field) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setDirection("asc");
    }
  }

  function toggleSelection(id) {
    setSelectedIds((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelectedIds((current) => {
      const allSelected =
        records.length > 0 && records.every((record) => current.has(record.id));
      return allSelected
        ? new Set()
        : new Set(records.map((record) => record.id));
    });
  }

  function openCreate() {
    setModalRecord(undefined);
    setModalOpen(true);
  }

  function openEdit(record) {
    setModalRecord(record);
    setModalOpen(true);
  }

  async function saveRecord(payload) {
    setSaving(true);
    try {
      if (modalRecord) {
        await patentApi.update(modalRecord.id, payload);
        setToast("Изменения сохранены");
      } else {
        await patentApi.create(payload);
        setToast("Страна добавлена в базу");
      }
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function deleteSelected() {
    try {
      await patentApi.deleteMany([...selectedIds]);
      setConfirmDelete(false);
      setToast(`Удалено записей: ${selectedIds.size}`);
      await loadData();
    } catch (deleteError) {
      setConfirmDelete(false);
      setError(deleteError.message);
    }
  }

  const navigation = [
    ["data", Rows, "Таблица"],
    ["analytics", ChartBar, "Графики"],
    ["results", CheckCircle, "Результаты"],
  ];

  return (
    <section className="workspace-section">
      <div className="section-shell">
        <div className="workspace-intro">
          <div>
            <span className="section-index">Рабочий сценарий</span>
            <h2>Статистика превращается в управляемую модель</h2>
          </div>
          <p>
            Полноценное клиент-серверное приложение для обработки таблицы,
            запросов и вычислений. Все изменения сохраняются в MySQL.
          </p>
        </div>

        <div className="app-window" id="platform">
          <aside className="app-sidebar">
            <div className="app-sidebar__brand">
              <span className="brand__mark"><Database size={20} weight="duotone" /></span>
              <div><strong>Поток Данных</strong><small>Workspace</small></div>
            </div>
            <nav aria-label="Разделы рабочей области">
              {navigation.map(([key, Icon, label]) => (
                <button
                  key={key}
                  type="button"
                  className={activeView === key ? "is-active" : ""}
                  onClick={() => setActiveView(key)}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </nav>
            <div className="db-status">
              <i />
              <div><strong>MySQL подключена</strong><span>Основная база</span></div>
            </div>
          </aside>

          <div className="app-main">
            <header className="app-toolbar">
              <div>
                <span className="ui-label">Аналитическая модель</span>
                <h3>Патентная аналитика</h3>
                <p>Рейтинг стран мира по количеству патентов в 2012 году</p>
              </div>
              <div className="app-toolbar__actions">
                <a
                  className="button button--ghost button--small"
                  href={patentApi.exportUrl(query)}
                  download
                >
                  <FileCsv size={17} />
                  Экспорт CSV
                </a>
                <button
                  className="button button--ghost button--small"
                  type="button"
                  onClick={() => window.print()}
                >
                  <Printer size={17} />
                  Печать
                </button>
                <button className="button button--primary button--small" type="button" onClick={openCreate}>
                  <Plus size={17} />
                  Добавить запись
                </button>
              </div>
            </header>

            <div className="metric-strip">
              <div><span>Стран в выборке</span><strong>{analytics?.totals.countries ?? "—"}</strong><small>актуальных записей</small></div>
              <div><span>Заявок всего</span><strong>{analytics ? numberFormatter.format(analytics.totals.totalApplications) : "—"}</strong><small>по всей выборке</small></div>
              <div><span>Лидер рейтинга</span><strong>{analytics?.highestRanked?.country ?? "—"}</strong><small>позиция № {analytics?.highestRanked?.rank ?? "—"}</small></div>
              <div><span>Вклад топ-2</span><strong>{analytics ? `${analytics.topTwo.shareOfDataset.toFixed(1).replace(".", ",")}%` : "—"}</strong><small>{analytics?.topTwo.countries.join(" + ") ?? "нет данных"}</small></div>
            </div>

            {error && (
              <div className="app-error">
                <span>{error}</span>
                <button type="button" onClick={loadData}>Повторить</button>
                <button type="button" onClick={() => setError("")}><X size={16} /></button>
              </div>
            )}

            {activeView === "data" && (
              <>
                <div className="data-controls">
                  <label className="search-field">
                    <MagnifyingGlass size={18} />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Найти страну..."
                    />
                    {search && (
                      <button type="button" onClick={() => setSearch("")}>
                        <X size={15} />
                        <span className="sr-only">Очистить поиск</span>
                      </button>
                    )}
                  </label>
                  <span className="filter-state"><Funnel size={16} /> Сортировка: {sort}, {direction === "asc" ? "по возрастанию" : "по убыванию"}</span>
                  <div className="selection-actions">
                    <span>Выбрано: {selectedIds.size}</span>
                    {selectedIds.size === 1 && (
                      <button
                        type="button"
                        onClick={() => openEdit(records.find((record) => selectedIds.has(record.id)))}
                      >
                        <PencilSimple size={16} /> Изменить
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger-action"
                      disabled={!selectedIds.size}
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash size={16} /> Удалить
                    </button>
                  </div>
                </div>

                <div className="workspace-grid">
                  <div className="table-panel">
                    {loading ? (
                      <LoadingRows />
                    ) : records.length ? (
                      <PatentTable
                        records={records}
                        selectedIds={selectedIds}
                        sort={sort}
                        direction={direction}
                        onSort={handleSort}
                        onToggle={toggleSelection}
                        onToggleAll={toggleAll}
                        onEdit={openEdit}
                      />
                    ) : (
                      <EmptyState onAdd={openCreate} />
                    )}
                  </div>
                  <ResidentDonut analytics={analytics} />
                </div>
              </>
            )}

            {activeView === "analytics" && (
              <div className="analytics-view">
                <ApplicationsBarChart records={records} />
                <ComparisonTable analytics={analytics} />
              </div>
            )}

            {activeView === "results" && <ResultCards analytics={analytics} />}
          </div>
        </div>

        <div className="practice-proof">
          <div><CheckCircle size={20} weight="fill" /><span>Добавление и корректировка записей</span></div>
          <div><CheckCircle size={20} weight="fill" /><span>Массовое удаление и сортировка</span></div>
          <div><CheckCircle size={20} weight="fill" /><span>CSV, печать и итоговые расчеты</span></div>
          <div><CheckCircle size={20} weight="fill" /><span>Графическая сводная информация</span></div>
        </div>
      </div>

      {modalOpen && (
        <PatentModal
          record={modalRecord}
          saving={saving}
          onClose={() => setModalOpen(false)}
          onSubmit={saveRecord}
        />
      )}

      {confirmDelete && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setConfirmDelete(false)}>
          <div className="confirm-dialog" role="alertdialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
            <div className="confirm-dialog__icon"><Trash size={23} /></div>
            <h3>Удалить выбранные записи?</h3>
            <p>Из базы данных будет удалено записей: {selectedIds.size}. Это действие нельзя отменить.</p>
            <div className="modal__actions">
              <button className="button button--ghost" type="button" onClick={() => setConfirmDelete(false)}>Отмена</button>
              <button className="button button--danger" type="button" onClick={deleteSelected}><Trash size={18} />Удалить</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <CheckCircle size={19} weight="fill" />
          {toast}
        </div>
      )}
    </section>
  );
}

