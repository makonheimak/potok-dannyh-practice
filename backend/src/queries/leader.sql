SELECT id, ranking, country, total_applications,
       resident_applications, non_resident_applications
FROM v_patent_applications
WHERE calendar_year = 2012
ORDER BY ranking
LIMIT 1;
