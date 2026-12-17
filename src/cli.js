'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
const pdf = require('pdfmake');
const fuentes = require('pdfmake/fonts/Roboto');
const { historial, validar, ventas } = require('./datos');
const { plantilla, resumen } = require('./plantilla');

pdf.addFonts(fuentes);
pdf.setUrlAccessPolicy(() => false);
pdf.setLocalAccessPolicy(file => Object.values(fuentes.Roboto).includes(file));

async function generar(inicio, fin) {
  validar(inicio, fin);
  const origen = await historial();
  console.log('SQL Server conectado |', origen.base, '|', origen.pedidos, 'pedidos |', origen.desde, 'a', origen.hasta);
  const filas = await ventas(inicio, fin);
  const archivo = 'ventas_' + inicio + '_' + fin + '.pdf';
  const carpeta = path.join(__dirname, '../reportes');
  const buffer = await pdf.createPdf(plantilla(filas, inicio, fin)).getBuffer();
  await fs.mkdir(carpeta, { recursive:true });
  await fs.writeFile(path.join(carpeta, archivo), buffer);
  const resultado = { inicio, fin, ...resumen(filas), archivo, bytes:buffer.length };
  console.log(resultado);
  return resultado;
}
if (require.main === module) generar(...process.argv.slice(2)).catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
module.exports = { generar };
