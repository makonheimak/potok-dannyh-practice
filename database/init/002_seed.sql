SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

USE potok_data;

INSERT INTO report_years (calendar_year)
VALUES (2012)
ON DUPLICATE KEY UPDATE calendar_year = VALUES(calendar_year);

INSERT INTO countries (country_name)
VALUES
  ('Китай'),
  ('США'),
  ('Южная Корея'),
  ('Россия'),
  ('Великобритания'),
  ('Украина'),
  ('Эквадор')
ON DUPLICATE KEY UPDATE country_name = VALUES(country_name);

INSERT INTO patent_statistics (
  year_id,
  country_id,
  ranking,
  resident_applications,
  non_resident_applications
)
SELECT
  y.year_id,
  c.country_id,
  src.ranking,
  src.resident_applications,
  src.non_resident_applications
FROM report_years AS y
JOIN (
  SELECT 1 AS ranking, 'Китай' AS country_name, 415829 AS resident_applications, 110583 AS non_resident_applications
  UNION ALL SELECT 2, 'США', 247750, 255832
  UNION ALL SELECT 4, 'Южная Корея', 138034, 40890
  UNION ALL SELECT 7, 'Россия', 26495, 14919
  UNION ALL SELECT 11, 'Великобритания', 15343, 6916
  UNION ALL SELECT 23, 'Украина', 2649, 2604
  UNION ALL SELECT 54, 'Эквадор', 4, 690
) AS src ON y.calendar_year = 2012
JOIN countries AS c ON c.country_name = src.country_name
ON DUPLICATE KEY UPDATE
  ranking = VALUES(ranking),
  resident_applications = VALUES(resident_applications),
  non_resident_applications = VALUES(non_resident_applications);
