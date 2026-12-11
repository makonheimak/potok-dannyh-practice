import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { MemoryPatentRepository } from "../src/repositories/memoryPatentRepository.js";
import { patentFixtures } from "./fixtures.js";

describe("patent API", () => {
  let app;

  beforeEach(() => {
    app = createApp({
      repository: new MemoryPatentRepository(patentFixtures),
    });
  });

  it("lists records sorted by an allowed field", async () => {
    const response = await request(app).get(
      "/api/patents?sort=country&direction=asc",
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(7);
    expect(response.body.data[0].country).toBe("Великобритания");
  });

  it("creates and updates a valid record", async () => {
    const createResponse = await request(app).post("/api/patents").send({
      rank: 15,
      country: "Германия",
      totalApplications: 61000,
      residentApplications: 45000,
      nonResidentApplications: 16000,
    });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.country).toBe("Германия");

    const updateResponse = await request(app)
      .put(`/api/patents/${createResponse.body.data.id}`)
      .send({
        rank: 15,
        country: "Германия",
        totalApplications: 62000,
        residentApplications: 46000,
        nonResidentApplications: 16000,
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.totalApplications).toBe(62000);
  });

  it("rejects a record whose application parts do not match its total", async () => {
    const response = await request(app).post("/api/patents").send({
      rank: 15,
      country: "Германия",
      totalApplications: 62000,
      residentApplications: 45000,
      nonResidentApplications: 16000,
    });

    expect(response.status).toBe(422);
    expect(response.body.error).toContain("сумме");
  });

  it("deletes several records in one request", async () => {
    const response = await request(app)
      .delete("/api/patents")
      .send({ ids: [6, 7] });

    expect(response.status).toBe(200);
    expect(response.body.deletedCount).toBe(2);

    const listResponse = await request(app).get("/api/patents");
    expect(listResponse.body.data).toHaveLength(5);
  });

  it("returns calculated assignment results", async () => {
    const response = await request(app).get("/api/analytics");

    expect(response.status).toBe(200);
    expect(response.body.data.highestRanked.country).toBe("Китай");
    expect(response.body.data.residentMajorityCountries).toHaveLength(5);
    expect(response.body.data.topTwo.countries).toEqual(["Китай", "США"]);
  });

  it("exports records as a UTF-8 CSV file", async () => {
    const response = await request(app).get("/api/patents/export.csv");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/csv");
    expect(response.text).toContain("Страна");
    expect(response.text).toContain("Китай");
  });
});
