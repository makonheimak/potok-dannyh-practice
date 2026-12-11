import cors from "cors";
import express from "express";
import { calculateResidentShare } from "./domain/analytics.js";
import { validatePatentRecord } from "./validation/patentRecord.js";

const allowedSortFields = new Set([
  "rank",
  "country",
  "totalApplications",
  "residentApplications",
  "nonResidentApplications",
]);

function normalizeListQuery(query) {
  return {
    sort: allowedSortFields.has(query.sort) ? query.sort : "rank",
    direction: query.direction === "desc" ? "desc" : "asc",
    search: String(query.search ?? ""),
  };
}

function toCsv(records) {
  const headers = [
    "Рейтинг",
    "Страна",
    "Заявки всего",
    "Заявки резидентов",
    "Заявки нерезидентов",
    "Доля резидентов, %",
  ];
  const rows = records.map((record) => [
    record.rank,
    `"${record.country.replaceAll('"', '""')}"`,
    record.totalApplications,
    record.residentApplications,
    record.nonResidentApplications,
    calculateResidentShare(record).toFixed(2).replace(".", ","),
  ]);

  return `\uFEFF${[headers, ...rows].map((row) => row.join(";")).join("\r\n")}`;
}

function asyncRoute(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

export function createApp({ repository }) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get(
    "/api/health",
    asyncRoute(async (_request, response) => {
      await repository.ping();
      response.json({ status: "ok" });
    }),
  );

  app.get(
    "/api/patents/export.csv",
    asyncRoute(async (request, response) => {
      const records = await repository.list(normalizeListQuery(request.query));
      response
        .status(200)
        .type("text/csv")
        .set(
          "Content-Disposition",
          'attachment; filename="patent-analytics-2012.csv"',
        )
        .send(toCsv(records));
    }),
  );

  app.get(
    "/api/patents",
    asyncRoute(async (request, response) => {
      const records = await repository.list(normalizeListQuery(request.query));
      response.json({
        data: records.map((record) => ({
          ...record,
          residentShare: calculateResidentShare(record),
        })),
      });
    }),
  );

  app.post(
    "/api/patents",
    asyncRoute(async (request, response) => {
      const { record, errors } = validatePatentRecord(request.body);
      if (errors.length) {
        return response.status(422).json({ error: errors.join(" ") });
      }

      const created = await repository.create(record);
      return response.status(201).json({
        data: {
          ...created,
          residentShare: calculateResidentShare(created),
        },
      });
    }),
  );

  app.put(
    "/api/patents/:id",
    asyncRoute(async (request, response) => {
      const { record, errors } = validatePatentRecord(request.body);
      if (errors.length) {
        return response.status(422).json({ error: errors.join(" ") });
      }

      const updated = await repository.update(request.params.id, record);
      if (!updated) {
        return response.status(404).json({ error: "Запись не найдена." });
      }

      return response.json({
        data: {
          ...updated,
          residentShare: calculateResidentShare(updated),
        },
      });
    }),
  );

  app.delete(
    "/api/patents",
    asyncRoute(async (request, response) => {
      const ids = Array.isArray(request.body.ids)
        ? request.body.ids.filter((id) => Number.isInteger(Number(id)))
        : [];

      if (!ids.length) {
        return response
          .status(422)
          .json({ error: "Выберите хотя бы одну запись для удаления." });
      }

      const deletedCount = await repository.deleteMany(ids);
      return response.json({ deletedCount });
    }),
  );

  app.get(
    "/api/analytics",
    asyncRoute(async (_request, response) => {
      response.json({ data: await repository.analytics() });
    }),
  );

  app.use((error, _request, response, _next) => {
    if (error.code === "ER_DUP_ENTRY" || error.code === "DUPLICATE_RECORD") {
      return response.status(409).json({
        error: "Название страны и рейтинг в пределах года должны быть уникальны.",
      });
    }

    console.error(error);
    return response.status(500).json({
      error: "Не удалось выполнить операцию. Повторите попытку.",
    });
  });

  return app;
}
