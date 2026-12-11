WITH ranked AS (
  SELECT country, total_applications,
         ROW_NUMBER() OVER (ORDER BY ranking) AS pos
  FROM v_patent_applications
  WHERE calendar_year = 2012
), leaders AS (
  SELECT SUM(total_applications) AS top_total
  FROM ranked WHERE pos <= 2
)
SELECT country, total_applications,
       top_total - total_applications AS difference,
       100.0 * (top_total - total_applications)
         / NULLIF(total_applications, 0) AS percent_more
FROM ranked CROSS JOIN leaders
WHERE pos > 2
ORDER BY pos;
