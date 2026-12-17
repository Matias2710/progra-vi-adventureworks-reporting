'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ejecutar, ventas, historial, validar } = require('../src/datos');
const { resumen } = require('../src/plantilla');

test('fechas inválidas, rango invertido y texto SQL no llegan a ODBC', () => {
  for (const valor of [undefined, '2014-02-29', '14-1-1', "2014-01-01' OR 1=1 --", '2014-01-03'])
    assert.throws(() => validar(valor, '2014-01-02'));
  validar('2012-02-29', '2012-02-29');
});

test('histórico OLTP 2019 y extremos del intervalo', async () => {
  const h = await historial();
  assert.equal(h.desde, '2011-05-31');
  assert.equal(h.hasta, '2014-06-30');
  assert.equal(h.pedidos, 31465);
  assert.equal((await ventas('2014-07-01','2014-07-01')).length, 0);
  assert.equal(resumen(await ventas(h.hasta, h.hasta)).unidades, 96);
  assert.ok((await ventas(h.desde, h.desde)).length);
});

// Recalcular desde precios y descuentos originales, sin usar LineTotal ni GROUP BY.
// El producto de dos columnas money puede tener ocho decimales. LineTotal conserva seis.
for (const [inicio,fin,esperado] of [
  ['2014-05-01','2014-05-31',[166,15884,5366674.97,1]],
  ['2014-06-01','2014-06-30',[42,2130,49005.84,0]]
]) test('control independiente por producto ' + inicio, async () => {
  const filas = await ventas(inicio, fin);
  const lineas = await ejecutar(`SELECT d.ProductID AS id, d.OrderQty AS q,
      d.UnitPrice AS precio, d.UnitPriceDiscount AS dto
    FROM Sales.SalesOrderDetail d
    WHERE d.SalesOrderID IN (SELECT SalesOrderID FROM Sales.SalesOrderHeader
      WHERE CONVERT(date,OrderDate) BETWEEN CONVERT(date,?,23) AND CONVERT(date,?,23))`, [inicio,fin]);
  const mapa = new Map();
  for (const l of lineas) {
    const r = mapa.get(l.id) || {n:0, micro:0};
    r.n += l.q;
    r.micro += Math.round(Math.round(l.precio*10000) * (10000-Math.round(l.dto*10000)) * l.q / 100);
    mapa.set(l.id,r);
  }
  let anterior;
  for (const f of filas) {
    const r = mapa.get(f.id);
    assert.ok(r, 'producto faltante o duplicado');
    assert.equal(f.cantidad, r.n);
    assert.equal(Math.round(f.monto*1e6), r.micro);
    assert.equal(Math.round(f.promedio*100), Math.round(r.micro/(10000*r.n)));
    assert.equal(f.clase, r.n > 500 ? 'Alta Venta' : 'Baja Venta');
    if (anterior) assert.ok(anterior.categoria < f.categoria ||
      (anterior.categoria === f.categoria && (anterior.monto > f.monto ||
       (anterior.monto === f.monto && anterior.id < f.id))));
    anterior = f;
    mapa.delete(f.id);
  }
  assert.equal(mapa.size, 0);
  assert.deepEqual(Object.values(resumen(filas)),esperado);
});

test('producto 777 cruza el umbral real de 500 a 501 unidades', async () => {
  for (const [fin,n,clase] of [['2012-02-10',500,'Baja Venta'],['2012-02-19',501,'Alta Venta']]) {
    const r = (await ventas('2011-05-31',fin)).find(f => f.id === 777);
    assert.equal(r.cantidad,n);
    assert.equal(r.clase,clase);
  }
});
