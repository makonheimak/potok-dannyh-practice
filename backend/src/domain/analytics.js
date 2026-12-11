const russianCollator = new Intl.Collator("ru", { sensitivity: "base" });

export function calculateResidentShare(record) {
  if (!record || record.totalApplications === 0) {
    return 0;
  }

  return (record.residentApplications / record.totalApplications) * 100;
}

export function findHighestRanked(records) {
  if (!records.length) {
    return null;
  }

  return records.reduce((best, record) =>
    record.rank < best.rank ? record : best,
  );
}

export function findResidentMajorityCountries(records) {
  return records
    .map((record) => ({
      ...record,
      residentShare: calculateResidentShare(record),
    }))
    .filter((record) => record.residentShare > 50)
    .sort((left, right) => russianCollator.compare(left.country, right.country));
}

export function buildAnalytics(records) {
  const rankedRecords = [...records].sort(
    (left, right) => left.rank - right.rank,
  );
  const topTwoRecords = rankedRecords.slice(0, 2);
  const topTwoTotal = topTwoRecords.reduce(
    (sum, record) => sum + record.totalApplications,
    0,
  );
  const datasetTotal = records.reduce(
    (sum, record) => sum + record.totalApplications,
    0,
  );

  return {
    highestRanked: findHighestRanked(records),
    residentMajorityCountries: findResidentMajorityCountries(records),
    totals: {
      countries: records.length,
      totalApplications: datasetTotal,
      residentApplications: records.reduce(
        (sum, record) => sum + record.residentApplications,
        0,
      ),
      nonResidentApplications: records.reduce(
        (sum, record) => sum + record.nonResidentApplications,
        0,
      ),
    },
    topTwo: {
      countries: topTwoRecords.map((record) => record.country),
      totalApplications: topTwoTotal,
      shareOfDataset:
        datasetTotal === 0 ? 0 : (topTwoTotal / datasetTotal) * 100,
      comparisons: rankedRecords.slice(2).map((record) => ({
        country: record.country,
        totalApplications: record.totalApplications,
        difference: topTwoTotal - record.totalApplications,
        percentMore:
          record.totalApplications === 0
            ? null
            : ((topTwoTotal - record.totalApplications) /
                record.totalApplications) *
              100,
      })),
    },
  };
}
