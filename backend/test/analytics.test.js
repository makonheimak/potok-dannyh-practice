import { describe, expect, it } from "vitest";
import {
  buildAnalytics,
  calculateResidentShare,
  findHighestRanked,
  findResidentMajorityCountries,
} from "../src/domain/analytics.js";
import { patentFixtures } from "./fixtures.js";

describe("patent analytics", () => {
  it("treats the smallest rank number as the highest ranking", () => {
    expect(findHighestRanked(patentFixtures)).toMatchObject({
      rank: 1,
      country: "Китай",
    });
  });

  it("calculates the resident application share", () => {
    expect(calculateResidentShare(patentFixtures[0])).toBeCloseTo(78.99, 2);
  });

  it("returns resident-majority countries in Russian alphabetical order", () => {
    expect(
      findResidentMajorityCountries(patentFixtures).map((item) => item.country),
    ).toEqual([
      "Великобритания",
      "Китай",
      "Россия",
      "Украина",
      "Южная Корея",
    ]);
  });

  it("calculates the combined contribution and comparisons for ranks 1 and 2", () => {
    const analytics = buildAnalytics(patentFixtures);

    expect(analytics.topTwo.totalApplications).toBe(1029994);
    expect(analytics.topTwo.shareOfDataset).toBeCloseTo(80.56, 2);
    expect(
      analytics.topTwo.comparisons.find(
        (item) => item.country === "Южная Корея",
      ).percentMore,
    ).toBeCloseTo(475.66, 2);
  });
});
