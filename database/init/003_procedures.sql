USE potok_data;

DROP PROCEDURE IF EXISTS sp_patent_applications_list;
DROP PROCEDURE IF EXISTS sp_patent_application_get;
DROP PROCEDURE IF EXISTS sp_patent_application_create;
DROP PROCEDURE IF EXISTS sp_patent_application_update;
DROP PROCEDURE IF EXISTS sp_patent_applications_delete_many;

DELIMITER $$

CREATE PROCEDURE sp_patent_applications_list(
  IN p_calendar_year SMALLINT UNSIGNED,
  IN p_search VARCHAR(255),
  IN p_sort VARCHAR(32),
  IN p_direction VARCHAR(4)
)
READS SQL DATA
BEGIN
  SELECT id, ranking, country, total_applications,
         resident_applications, non_resident_applications
  FROM v_patent_applications
  WHERE calendar_year = p_calendar_year
    AND (p_search IS NULL OR p_search = ''
      OR country LIKE CONCAT('%', p_search, '%'))
  ORDER BY
    CASE WHEN p_sort = 'rank' AND p_direction = 'asc' THEN ranking END ASC,
    CASE WHEN p_sort = 'rank' AND p_direction = 'desc' THEN ranking END DESC,
    CASE WHEN p_sort = 'country' AND p_direction = 'asc' THEN country END ASC,
    CASE WHEN p_sort = 'country' AND p_direction = 'desc' THEN country END DESC,
    CASE WHEN p_sort = 'totalApplications' AND p_direction = 'asc' THEN total_applications END ASC,
    CASE WHEN p_sort = 'totalApplications' AND p_direction = 'desc' THEN total_applications END DESC,
    CASE WHEN p_sort = 'residentApplications' AND p_direction = 'asc' THEN resident_applications END ASC,
    CASE WHEN p_sort = 'residentApplications' AND p_direction = 'desc' THEN resident_applications END DESC,
    CASE WHEN p_sort = 'nonResidentApplications' AND p_direction = 'asc' THEN non_resident_applications END ASC,
    CASE WHEN p_sort = 'nonResidentApplications' AND p_direction = 'desc' THEN non_resident_applications END DESC,
    id ASC;
END$$

CREATE PROCEDURE sp_patent_application_get(
  IN p_statistic_id BIGINT UNSIGNED
)
READS SQL DATA
BEGIN
  SELECT id, ranking, country, total_applications,
         resident_applications, non_resident_applications
  FROM v_patent_applications
  WHERE id = p_statistic_id;
END$$

CREATE PROCEDURE sp_patent_application_create(
  IN p_calendar_year SMALLINT UNSIGNED,
  IN p_ranking INT UNSIGNED,
  IN p_country_name VARCHAR(80),
  IN p_resident_applications BIGINT UNSIGNED,
  IN p_non_resident_applications BIGINT UNSIGNED
)
MODIFIES SQL DATA
BEGIN
  DECLARE v_year_id SMALLINT UNSIGNED DEFAULT NULL;
  DECLARE v_country_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_statistic_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;
  SELECT year_id INTO v_year_id
  FROM report_years
  WHERE calendar_year = p_calendar_year;

  IF v_year_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown report year';
  END IF;

  INSERT INTO countries (country_name)
  VALUES (p_country_name)
  ON DUPLICATE KEY UPDATE country_id = LAST_INSERT_ID(country_id);
  SELECT country_id INTO v_country_id
  FROM countries
  WHERE country_name = p_country_name;

  INSERT INTO patent_statistics (
    year_id, country_id, ranking,
    resident_applications, non_resident_applications
  ) VALUES (
    v_year_id, v_country_id, p_ranking,
    p_resident_applications, p_non_resident_applications
  );
  SET v_statistic_id = LAST_INSERT_ID();
  COMMIT;

  SELECT id, ranking, country, total_applications,
         resident_applications, non_resident_applications
  FROM v_patent_applications
  WHERE id = v_statistic_id;
END$$

CREATE PROCEDURE sp_patent_application_update(
  IN p_statistic_id BIGINT UNSIGNED,
  IN p_calendar_year SMALLINT UNSIGNED,
  IN p_ranking INT UNSIGNED,
  IN p_country_name VARCHAR(80),
  IN p_resident_applications BIGINT UNSIGNED,
  IN p_non_resident_applications BIGINT UNSIGNED
)
MODIFIES SQL DATA
update_proc: BEGIN
  DECLARE v_year_id SMALLINT UNSIGNED DEFAULT NULL;
  DECLARE v_country_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_exists INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  SELECT COUNT(*) INTO v_exists
  FROM patent_statistics
  WHERE statistic_id = p_statistic_id;
  IF v_exists = 0 THEN
    SELECT id, ranking, country, total_applications,
           resident_applications, non_resident_applications
    FROM v_patent_applications
    WHERE id = p_statistic_id;
    LEAVE update_proc;
  END IF;

  START TRANSACTION;
  SELECT year_id INTO v_year_id
  FROM report_years
  WHERE calendar_year = p_calendar_year;

  IF v_year_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown report year';
  END IF;

  INSERT INTO countries (country_name)
  VALUES (p_country_name)
  ON DUPLICATE KEY UPDATE country_id = LAST_INSERT_ID(country_id);
  SELECT country_id INTO v_country_id
  FROM countries
  WHERE country_name = p_country_name;

  UPDATE patent_statistics
  SET year_id = v_year_id,
      country_id = v_country_id,
      ranking = p_ranking,
      resident_applications = p_resident_applications,
      non_resident_applications = p_non_resident_applications
  WHERE statistic_id = p_statistic_id;
  COMMIT;

  SELECT id, ranking, country, total_applications,
         resident_applications, non_resident_applications
  FROM v_patent_applications
  WHERE id = p_statistic_id;
END$$

CREATE PROCEDURE sp_patent_applications_delete_many(
  IN p_statistic_ids JSON
)
MODIFIES SQL DATA
BEGIN
  DELETE FROM patent_statistics
  WHERE statistic_id IN (
    SELECT selected_ids.statistic_id
    FROM JSON_TABLE(
      p_statistic_ids,
      '$[*]' COLUMNS (statistic_id BIGINT UNSIGNED PATH '$')
    ) AS selected_ids
  );
  SELECT ROW_COUNT() AS deleted_count;
END$$

DELIMITER ;
