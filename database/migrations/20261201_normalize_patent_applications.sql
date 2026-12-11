-- Run only against an existing potok_data database with the old
-- patent_applications table. Back up the database before migration.
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
USE potok_data;

CREATE TABLE IF NOT EXISTS countries (
  country_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  country_name VARCHAR(80) NOT NULL,
  PRIMARY KEY (country_id),
  UNIQUE KEY uq_countries_name (country_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS report_years (
  year_id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  calendar_year SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (year_id),
  UNIQUE KEY uq_report_years_calendar_year (calendar_year),
  CONSTRAINT chk_report_years_calendar_year
    CHECK (calendar_year > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS patent_statistics (
  statistic_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  year_id SMALLINT UNSIGNED NOT NULL,
  country_id BIGINT UNSIGNED NOT NULL,
  ranking INT UNSIGNED NOT NULL,
  resident_applications BIGINT UNSIGNED NOT NULL,
  non_resident_applications BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (statistic_id),
  UNIQUE KEY uq_patent_statistics_year_country (year_id, country_id),
  UNIQUE KEY uq_patent_statistics_year_ranking (year_id, ranking),
  CONSTRAINT chk_patent_statistics_ranking CHECK (ranking > 0),
  CONSTRAINT fk_patent_statistics_year
    FOREIGN KEY (year_id) REFERENCES report_years (year_id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_patent_statistics_country
    FOREIGN KEY (country_id) REFERENCES countries (country_id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT INTO report_years (calendar_year)
VALUES (2012)
ON DUPLICATE KEY UPDATE calendar_year = VALUES(calendar_year);

INSERT INTO countries (country_name)
SELECT DISTINCT country FROM patent_applications
ON DUPLICATE KEY UPDATE country_name = VALUES(country_name);

INSERT INTO patent_statistics (
  statistic_id, year_id, country_id, ranking,
  resident_applications, non_resident_applications, created_at, updated_at
)
SELECT
  old.id, y.year_id, c.country_id, old.ranking,
  old.resident_applications, old.non_resident_applications,
  old.created_at, old.updated_at
FROM patent_applications AS old
JOIN report_years AS y ON y.calendar_year = 2012
JOIN countries AS c ON c.country_name = old.country
ON DUPLICATE KEY UPDATE
  ranking = VALUES(ranking),
  resident_applications = VALUES(resident_applications),
  non_resident_applications = VALUES(non_resident_applications),
  created_at = VALUES(created_at),
  updated_at = VALUES(updated_at);

CREATE OR REPLACE VIEW v_patent_applications AS
SELECT
  ps.statistic_id AS id,
  ry.calendar_year,
  ps.ranking,
  c.country_name AS country,
  ps.resident_applications,
  ps.non_resident_applications,
  ps.resident_applications + ps.non_resident_applications AS total_applications,
  ps.created_at,
  ps.updated_at
FROM patent_statistics AS ps
JOIN report_years AS ry ON ry.year_id = ps.year_id
JOIN countries AS c ON c.country_id = ps.country_id;

-- Compare source_rows and normalized_rows before archiving the old table.
SELECT
  (SELECT COUNT(*) FROM patent_applications) AS source_rows,
  (SELECT COUNT(*) FROM patent_statistics AS ps
    JOIN report_years AS y ON y.year_id = ps.year_id
    WHERE y.calendar_year = 2012) AS normalized_rows;
