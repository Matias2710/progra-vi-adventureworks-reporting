DECLARE @inicio date = CONVERT(date, ?, 23),
        @fin    date = CONVERT(date, ?, 23);

WITH ventas AS (
  SELECT d.ProductID,
         SUM(CONVERT(bigint, d.OrderQty)) AS unidades,
         SUM(d.LineTotal) AS monto
  FROM Sales.SalesOrderHeader AS h
  JOIN Sales.SalesOrderDetail AS d ON d.SalesOrderID = h.SalesOrderID
  WHERE h.OrderDate >= @inicio
    AND h.OrderDate < DATEADD(day, 1, @fin)
  GROUP BY d.ProductID
)
SELECT v.ProductID AS id, p.Name AS producto,
       COALESCE(c.Name, N'Sin categoría') AS categoria,
       CONVERT(int, v.unidades) AS cantidad,
       CAST(v.monto AS decimal(20,6)) AS monto,
       CAST(v.monto / NULLIF(v.unidades, 0) AS decimal(19,2)) AS promedio,
       CASE WHEN v.unidades > 500 THEN 'Alta Venta'
            ELSE 'Baja Venta' END AS clase
FROM ventas AS v
JOIN Production.Product AS p ON p.ProductID = v.ProductID
LEFT JOIN Production.ProductSubcategory AS s
  ON s.ProductSubcategoryID = p.ProductSubcategoryID
LEFT JOIN Production.ProductCategory AS c
  ON c.ProductCategoryID = s.ProductCategoryID
ORDER BY categoria, v.monto DESC, v.ProductID;
