'use strict';
const sql = require('msnodesqlv8');
const fs = require('node:fs');
const path = require('node:path');
const consulta = fs.readFileSync(path.join(__dirname, '../sql/ventas.sql'), 'utf8');

function validar(inicio, fin) {
  for (const fecha of [inicio, fin]) {
    if (!/^\d{4}-\d\d-\d\d$/.test(fecha) || fecha < '1753-01-01' ||
        fecha > '9999-12-30' || !Number.isFinite(Date.parse(fecha)) ||
        new Date(fecha).toISOString().slice(0, 10) !== fecha)
      throw Error('Se requieren dos fechas reales en formato AAAA-MM-DD.');
  }
  if (inicio > fin) throw Error('El inicio supera el fin del período.');
}

function conexion() {
  const { DB_DRIVER = 'ODBC Driver 17 for SQL Server', DB_SERVER = '.\\UNIVERSIDAD',
    DB_NAME = 'AdventureWorks2019', DB_USER, DB_PASSWORD } = process.env;
  if (!!DB_USER !== !!DB_PASSWORD) throw Error('Configuración de credenciales incompleta.');
  const valor = v => '{' + v.replaceAll('}', '}}') + '}';
  const auth = DB_USER ? 'UID=' + valor(DB_USER) + ';PWD=' + valor(DB_PASSWORD) :
    'Trusted_Connection=Yes';
  return 'Driver=' + valor(DB_DRIVER) + ';Server=' + valor(DB_SERVER) +
    ';Database=' + valor(DB_NAME) + ';' + auth + ';';
}

function ejecutar(texto, parametros = []) {
  return new Promise((resolve, reject) => {
    sql.query(conexion(), texto, parametros, (err, filas) =>
      err ? reject(Error('Error SQL. Revise la instancia, ODBC, permisos y esquema.')) : resolve(filas));
  });
}
async function historial() {
  const [r] = await ejecutar('SELECT DB_NAME() AS base, COUNT(*) AS pedidos, ' +
    'CONVERT(char(10), MIN(OrderDate), 23) AS desde, ' +
    'CONVERT(char(10), MAX(OrderDate), 23) AS hasta FROM Sales.SalesOrderHeader');
  return r;
}
async function ventas(inicio, fin) {
  validar(inicio, fin);
  return ejecutar(consulta, [inicio, fin]);
}
module.exports = { ejecutar, historial, ventas, validar };
