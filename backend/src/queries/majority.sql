SELECT id, ranking, country, total_applications,
       resident_applications, non_resident_applications,
       100.0 * resident_applications
         / NULLIF(total_applications, 0) AS resident_share
FROM v_patent_applications
WHERE calendar_year = 2012
  AND resident_applications > non_resident_applications
ORDER BY country;
