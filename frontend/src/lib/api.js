const API_URL = import.meta.env.VITE_API_URL ?? "";
const STORAGE_KEY = "potok-dannyh-demo-records";

const seedRecords = [
  { id: 1, rank: 1, country: "Китай", totalApplications: 526412, residentApplications: 415829, nonResidentApplications: 110583 },
  { id: 2, rank: 2, country: "США", totalApplications: 503582, residentApplications: 247750, nonResidentApplications: 255832 },
  { id: 3, rank: 4, country: "Южная Корея", totalApplications: 178924, residentApplications: 138034, nonResidentApplications: 40890 },
  { id: 4, rank: 7, country: "Россия", totalApplications: 41414, residentApplications: 26495, nonResidentApplications: 14919 },
  { id: 5, rank: 11, country: "Великобритания", totalApplications: 22259, residentApplications: 15343, nonResidentApplications: 6916 },
  { id: 6, rank: 23, country: "Украина", totalApplications: 5253, residentApplications: 2649, nonResidentApplications: 2604 },
  { id: 7, rank: 54, country: "Эквадор", totalApplications: 694, residentApplications: 4, nonResidentApplications: 690 },
];

const russianCollator = new Intl.Collator("ru", { sensitivity: "base" });

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error ?? "Не удалось получить данные.");
  }

  return response.json();
}

function readDemoRecords() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : seedRecords;
  } catch {
    return seedRecords;
  }
}

function writeDemoRecords(records) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function normalizeRecord(record, fallbackId) {
  const residentApplications = Number(record.residentApplications) || 0;
  const nonResidentApplications = Number(record.nonResidentApplications) || 0;
  const totalApplications =
    Number(record.totalApplications) || residentApplications + nonResidentApplications;
  const residentShare = totalApplications === 0 ? 0 : (residentApplications / totalApplications) * 100;

  return {
    id: record.id ?? fallbackId,
    rank: Number(record.rank) || fallbackId,
    country: String(record.country ?? "").trim() || "Новая страна",
    totalApplications,
    residentApplications,
    nonResidentApplications,
    residentShare,
  };
}

function sortRecords(records, sort, direction) {
  return [...records].sort((left, right) => {
    const multiplier = direction === "desc" ? -1 : 1;
    const leftValue = left[sort];
    const rightValue = right[sort];

    if (typeof leftValue === "string" || typeof rightValue === "string") {
      return russianCollator.compare(String(leftValue), String(rightValue)) * multiplier;
    }

    return ((Number(leftValue) || 0) - (Number(rightValue) || 0)) * multiplier;
  });
}

function filterAndSort(records, { search = "", sort = "rank", direction = "asc" } = {}) {
  const normalizedSearch = search.trim().toLowerCase();
  const normalizedRecords = records.map((record, index) => normalizeRecord(record, index + 1));
  const filtered = normalizedSearch
    ? normalizedRecords.filter((record) => record.country.toLowerCase().includes(normalizedSearch))
    : normalizedRecords;

  return sortRecords(filtered, sort, direction);
}

function calculateResidentShare(record) {
  if (!record || record.totalApplications === 0) return 0;
  return (record.residentApplications / record.totalApplications) * 100;
}

function buildAnalytics(records) {
  const normalizedRecords = records.map((record, index) => normalizeRecord(record, index + 1));
  const rankedRecords = sortRecords(normalizedRecords, "rank", "asc");
  const topTwoRecords = rankedRecords.slice(0, 2);
  const topTwoTotal = topTwoRecords.reduce((sum, record) => sum + record.totalApplications, 0);
  const datasetTotal = normalizedRecords.reduce((sum, record) => sum + record.totalApplications, 0);

  return {
    highestRanked: rankedRecords[0] ?? null,
    residentMajorityCountries: normalizedRecords
      .map((record) => ({ ...record, residentShare: calculateResidentShare(record) }))
      .filter((record) => record.residentShare > 50)
      .sort((left, right) => russianCollator.compare(left.country, right.country)),
    totals: {
      countries: normalizedRecords.length,
      totalApplications: datasetTotal,
      residentApplications: normalizedRecords.reduce((sum, record) => sum + record.residentApplications, 0),
      nonResidentApplications: normalizedRecords.reduce((sum, record) => sum + record.nonResidentApplications, 0),
    },
    topTwo: {
      countries: topTwoRecords.map((record) => record.country),
      totalApplications: topTwoTotal,
      shareOfDataset: datasetTotal === 0 ? 0 : (topTwoTotal / datasetTotal) * 100,
      comparisons: rankedRecords.slice(2).map((record) => ({
        country: record.country,
        totalApplications: record.totalApplications,
        difference: topTwoTotal - record.totalApplications,
        percentMore:
          record.totalApplications === 0
            ? null
            : ((topTwoTotal - record.totalApplications) / record.totalApplications) * 100,
      })),
    },
  };
}

function buildCsvUrl(records) {
  const header = "rank,country,totalApplications,residentApplications,nonResidentApplications";
  const rows = records.map((record) =>
    [
      record.rank,
      `"${String(record.country).replaceAll('"', '""')}"`,
      record.totalApplications,
      record.residentApplications,
      record.nonResidentApplications,
    ].join(","),
  );

  return `data:text/csv;charset=utf-8,${encodeURIComponent([header, ...rows].join("\n"))}`;
}

const demoPatentApi = {
  async list(query = {}) {
    return { data: filterAndSort(readDemoRecords(), query) };
  },
  async analytics() {
    return { data: buildAnalytics(readDemoRecords()) };
  },
  async create(record) {
    const records = readDemoRecords();
    const nextId = Math.max(0, ...records.map((item) => item.id)) + 1;
    const nextRecord = normalizeRecord(record, nextId);
    writeDemoRecords([...records, nextRecord]);
    return { data: nextRecord };
  },
  async update(id, record) {
    const records = readDemoRecords();
    const numericId = Number(id);
    const updatedRecord = normalizeRecord({ ...record, id: numericId }, numericId);
    writeDemoRecords(records.map((item) => (item.id === numericId ? updatedRecord : item)));
    return { data: updatedRecord };
  },
  async deleteMany(ids) {
    const idsToDelete = new Set(ids.map(Number));
    const records = readDemoRecords().filter((record) => !idsToDelete.has(record.id));
    writeDemoRecords(records);
    return { data: { deleted: idsToDelete.size } };
  },
  exportUrl(query = {}) {
    return buildCsvUrl(filterAndSort(readDemoRecords(), query));
  },
};

const serverPatentApi = {
  list({ search = "", sort = "rank", direction = "asc" } = {}) {
    const params = new URLSearchParams({ search, sort, direction });
    return request(`/api/patents?${params}`);
  },
  analytics() {
    return request("/api/analytics");
  },
  create(record) {
    return request("/api/patents", {
      method: "POST",
      body: JSON.stringify(record),
    });
  },
  update(id, record) {
    return request(`/api/patents/${id}`, {
      method: "PUT",
      body: JSON.stringify(record),
    });
  },
  deleteMany(ids) {
    return request("/api/patents", {
      method: "DELETE",
      body: JSON.stringify({ ids }),
    });
  },
  exportUrl({ search = "", sort = "rank", direction = "asc" } = {}) {
    const params = new URLSearchParams({ search, sort, direction });
    return `${API_URL}/api/patents/export.csv?${params}`;
  },
};

export const patentApi = import.meta.env.VITE_DEMO_MODE === "true" ? demoPatentApi : serverPatentApi;
