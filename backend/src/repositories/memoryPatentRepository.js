import { buildAnalytics } from '../domain/analytics.js';

export class MemoryPatentRepository {
  constructor(initialRecords = []) {
    this.records = initialRecords.map((record) => ({ ...record }));
    this.nextId =
      this.records.reduce((maxId, record) => Math.max(maxId, record.id), 0) + 1;
  }

  async list({ sort = "rank", direction = "asc", search = "" } = {}) {
    const query = search.trim().toLocaleLowerCase("ru");
    const filtered = query
      ? this.records.filter((record) =>
          record.country.toLocaleLowerCase("ru").includes(query),
        )
      : this.records;
    const multiplier = direction === "desc" ? -1 : 1;

    return [...filtered].sort((left, right) => {
      if (typeof left[sort] === "string") {
        return left[sort].localeCompare(right[sort], "ru") * multiplier;
      }
      return (left[sort] - right[sort]) * multiplier;
    });
  }

  async analytics() {
    return buildAnalytics(this.records);
  }

  async findById(id) {
    return this.records.find((record) => record.id === Number(id)) ?? null;
  }

  async create(record) {
    this.assertUnique(record);
    const created = { id: this.nextId++, ...record };
    this.records.push(created);
    return { ...created };
  }

  async update(id, record) {
    const index = this.records.findIndex((item) => item.id === Number(id));
    if (index === -1) {
      return null;
    }

    this.assertUnique(record, Number(id));
    this.records[index] = { id: Number(id), ...record };
    return { ...this.records[index] };
  }

  async deleteMany(ids) {
    const normalizedIds = new Set(ids.map(Number));
    const initialLength = this.records.length;
    this.records = this.records.filter(
      (record) => !normalizedIds.has(record.id),
    );
    return initialLength - this.records.length;
  }

  async ping() {
    return true;
  }

  assertUnique(candidate, ignoredId = null) {
    const duplicate = this.records.find(
      (record) =>
        record.id !== ignoredId &&
        (record.rank === candidate.rank ||
          record.country.toLocaleLowerCase("ru") ===
            candidate.country.toLocaleLowerCase("ru")),
    );

    if (duplicate) {
      const error = new Error("Рейтинг и название страны должны быть уникальны.");
      error.code = "DUPLICATE_RECORD";
      throw error;
    }
  }
}
