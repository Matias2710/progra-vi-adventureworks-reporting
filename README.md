# Ventas por producto en AdventureWorks2019

Material de revisión generado con asistencia de IA (Codex). El prototipo usa SQL Server, Node.js y pdfmake. El informe explica la comparación, la arquitectura, las evidencias y las fuentes. La aceptación académica de la asistencia debe confirmarse con el docente.

- [Informe de los ejercicios 1 a 4](docs/Informe_IN3114.pdf)
- [Mayo de 2014](reportes/ventas_2014-05-01_2014-05-31.pdf) y [junio de 2014](reportes/ventas_2014-06-01_2014-06-30.pdf)
- [SQL parametrizado](sql/ventas.sql) y [plantilla con logo vectorial](src/plantilla.js)

## Entorno probado

Windows x64, Node.js 22.13.1, npm 10.9.2, Microsoft ODBC Driver 17 for SQL Server y SQL Server Express 2022. Se usa msnodesqlv8 4.5.0 por compatibilidad con este equipo. Su instalador prebuild-install muestra una advertencia de obsolescencia. Se requiere conexión a internet durante la instalación. El archivo de bloqueo fija las versiones.

1. Instale el [controlador ODBC de Microsoft](https://learn.microsoft.com/sql/connect/odbc/download-odbc-driver-for-sql-server) si falta. Use la base **OLTP** AdventureWorks2019 de [Microsoft](https://learn.microsoft.com/sql/samples/adventureworks-install-configure) en una instancia local. Si no existe, restaure el respaldo en una base nueva desde SSMS. Evite reemplazar bases. La variante DW o LT tiene otro esquema.
2. Abra PowerShell en la raíz y ejecute los siguientes comandos. Copie la configuración solo la primera vez.

```powershell
npm ci
Copy-Item .env.example .env
npm test
npm run demo
npm run web
```

3. Si su instancia difiere de `.\UNIVERSIDAD`, edite DB_SERVER, DB_NAME y DB_DRIVER en .env antes de probar. Deje DB_USER y DB_PASSWORD vacíos para autenticación integrada o configure ambos localmente para SQL Server. Use un usuario con SELECT sobre las cinco tablas. No publique .env.
4. Abra [la interfaz local](http://127.0.0.1:3186), seleccione ambas fechas y pulse **Generar PDF**. Cada resultado ofrece un enlace. Detenga el servidor con Ctrl+C. Para un rango específico desde consola use `npm start -- 2014-06-30 2014-06-30`.

El cliente web y la consola llaman al mismo generador. Los archivos se guardan en reportes/ y se actualizan al repetir las mismas fechas. El servidor solo escucha en la dirección local. Es un prototipo académico para un usuario.

## Comprobaciones

Los datos abarcan del 31 de mayo de 2011 al 30 de junio de 2014. La fecha final se incluye completa mediante un límite superior exclusivo al día siguiente. Se aceptan fechas ISO reales entre 1753-01-01 y 9999-12-30, en orden. Un período válido sin pedidos produce un aviso dentro del PDF.

| Período de 2014 | Productos | Unidades | Ventas netas (USD) | Alta Venta |
| --- | ---: | ---: | ---: | ---: |
| Mayo | 166 | 15 884 | 5 366 674,97 | 1 |
| Junio | 42 | 2 130 | 49 005,84 | 0 |

Los importes corresponden a LineTotal, con descuentos, sin impuestos ni transporte. Se asume USD como unidad de presentación de la base de ejemplo, sin conversión. El promedio ponderado divide el monto agregado por las unidades. Se redondea al presentar. Un producto con 500 unidades todavía pertenece a Baja Venta.

Las [pruebas](test/ventas.test.js) requieren la muestra OLTP 2019 sin modificar. Contrastan cada producto con líneas originales, verifican orden, límites, clase y datos inválidos. Si falla la conexión, compruebe el servicio, la instancia, el controlador de 64 bits y los permisos. Si falla un total de control, revise la versión de la muestra antes de cambiar los valores esperados.
