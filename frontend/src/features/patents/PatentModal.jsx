import { useEffect, useState } from "react";
import { Calculator, FloppyDisk, X } from "@phosphor-icons/react";

const emptyRecord = {
  rank: "",
  country: "",
  totalApplications: "",
  residentApplications: "",
  nonResidentApplications: "",
};

export function PatentModal({ record, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyRecord);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(record ? { ...record } : emptyRecord);
    setError("");
  }, [record]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function calculateTotal() {
    const residents = Number(form.residentApplications || 0);
    const nonResidents = Number(form.nonResidentApplications || 0);
    setForm((current) => ({
      ...current,
      totalApplications: String(residents + nonResidents),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      rank: Number(form.rank),
      country: form.country.trim(),
      totalApplications: Number(form.totalApplications),
      residentApplications: Number(form.residentApplications),
      nonResidentApplications: Number(form.nonResidentApplications),
    };

    if (
      payload.residentApplications + payload.nonResidentApplications !==
      payload.totalApplications
    ) {
      setError(
        "Общее число должно совпадать с суммой заявок резидентов и нерезидентов.",
      );
      return;
    }

    setError("");
    try {
      await onSubmit(payload);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal__head">
          <div>
            <span className="ui-label">Запись базы данных</span>
            <h3 id="record-modal-title">
              {record ? "Изменить показатели" : "Добавить страну"}
            </h3>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            <X size={20} />
            <span className="sr-only">Закрыть</span>
          </button>
        </div>

        <form className="record-form" onSubmit={handleSubmit}>
          <label>
            <span>Страна</span>
            <input
              autoFocus
              name="country"
              value={form.country}
              onChange={updateField}
              placeholder="Например, Германия"
              required
              maxLength="80"
            />
          </label>
          <label>
            <span>Рейтинг</span>
            <input
              name="rank"
              type="number"
              min="1"
              value={form.rank}
              onChange={updateField}
              required
            />
          </label>
          <label>
            <span>Заявки резидентов</span>
            <input
              name="residentApplications"
              type="number"
              min="0"
              value={form.residentApplications}
              onChange={updateField}
              required
            />
          </label>
          <label>
            <span>Заявки нерезидентов</span>
            <input
              name="nonResidentApplications"
              type="number"
              min="0"
              value={form.nonResidentApplications}
              onChange={updateField}
              required
            />
          </label>
          <label className="record-form__total">
            <span>Заявки всего</span>
            <div className="input-action">
              <input
                name="totalApplications"
                type="number"
                min="0"
                value={form.totalApplications}
                onChange={updateField}
                required
              />
              <button type="button" onClick={calculateTotal}>
                <Calculator size={17} />
                Рассчитать
              </button>
            </div>
            <small>Сумма двух предыдущих полей.</small>
          </label>

          {error && <div className="form-error">{error}</div>}

          <div className="modal__actions">
            <button className="button button--ghost" type="button" onClick={onClose}>
              Отмена
            </button>
            <button className="button button--primary" type="submit" disabled={saving}>
              <FloppyDisk size={18} />
              {saving ? "Сохранение..." : "Сохранить запись"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
