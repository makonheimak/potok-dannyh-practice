const integerFields = [
  "rank",
  "totalApplications",
  "residentApplications",
  "nonResidentApplications",
];

export function validatePatentRecord(input) {
  const record = {
    rank: Number(input.rank),
    country: String(input.country ?? "").trim(),
    totalApplications: Number(input.totalApplications),
    residentApplications: Number(input.residentApplications),
    nonResidentApplications: Number(input.nonResidentApplications),
  };
  const errors = [];

  if (record.country.length < 2 || record.country.length > 80) {
    errors.push("Название страны должно содержать от 2 до 80 символов.");
  }

  for (const field of integerFields) {
    if (!Number.isInteger(record[field])) {
      errors.push(`Поле ${field} должно быть целым числом.`);
    }
  }

  if (Number.isInteger(record.rank) && record.rank < 1) {
    errors.push("Рейтинг должен быть больше нуля.");
  }

  for (const field of integerFields.slice(1)) {
    if (Number.isInteger(record[field]) && record[field] < 0) {
      errors.push("Количество заявок не может быть отрицательным.");
      break;
    }
  }

  if (
    Number.isInteger(record.totalApplications) &&
    Number.isInteger(record.residentApplications) &&
    Number.isInteger(record.nonResidentApplications) &&
    record.residentApplications + record.nonResidentApplications !==
      record.totalApplications
  ) {
    errors.push(
      "Общее количество заявок должно быть равно сумме заявок резидентов и нерезидентов.",
    );
  }

  return { record, errors };
}
