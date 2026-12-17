'use strict';
const azul = '#102D43', verde = '#006A62', gris = '#455F72';
const numero = n => n.toLocaleString('en-US');
const moneda = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fecha = s => s.split('-').reverse().join('/');
const logo = '<svg width="44" height="40" viewBox="0 0 44 40"><path fill="#006A62" d="M0 35 L18 3 L24 14 L12 35Z"/><path fill="#102D43" d="M17 35 L30 12 L44 35Z"/><path fill="white" d="M25 30 L30 21 L35 30Z"/></svg>';

function resumen(filas) {
  const micros = filas.reduce((sum, r) => sum + Math.round(r.monto * 1e6), 0);
  return { productos: filas.length, unidades: filas.reduce((sum, r) => sum + r.cantidad, 0),
    ventas: Math.round(micros / 10000) / 100, altas: filas.filter(r => r.clase === 'Alta Venta').length };
}

function plantilla(filas, inicio, fin) {
  const ahora = new Intl.DateTimeFormat('es-CR', {dateStyle:'medium', timeZone:'America/Costa_Rica'}).format(new Date());
  const grupos = Map.groupBy(filas, r => r.categoria);
  const total = resumen(filas);
  const content = [];
  for (const [nombre, grupo] of grupos) {
    const sub = resumen(grupo);
    const partes = Math.ceil(grupo.length / 32);
    for (let i = 0; i < partes; i++) {
      const lote = grupo.slice(i * 32, (i + 1) * 32);
      const body = [['Producto', 'Unidades', 'Venta neta', 'Prom. unit.', 'Clasificación']
        .map((text,j) => ({text, color:'white', bold:true, alignment:j ? 'right' : 'left'}))];
      for (const r of lote) {
        body.push([r.producto, numero(r.cantidad), moneda(r.monto), moneda(r.promedio), r.clase]
          .map((text,j) => ({text, alignment:j ? 'right' : 'left', bold:j === 2 || (j === 4 && r.cantidad > 500),
            color:j === 4 && r.cantidad > 500 ? verde : azul})));
      }
      content.push({
        pageBreak:content.length ? 'before' : undefined,
        columns:[{text:nombre, fontSize:18, bold:true},
          {text:partes > 1 ? 'Parte ' + (i + 1) + ' de ' + partes : 'Categoría completa',
           alignment:'right', color:verde, bold:true, margin:[0,6,0,0]}]
      }, {text:'Total de categoría     ' + sub.productos + ' productos     /     ' +
        numero(sub.unidades) + ' unidades     /     ' + moneda(sub.ventas) + ' USD',
        color:gris, fontSize:10, margin:[0,4,0,13]},
      {table:{headerRows:1, widths:['*',52,82,66,73], body},
       layout:{hLineWidth:()=>0,vLineWidth:()=>0,paddingTop:()=>3.3,paddingBottom:()=>3.3,
        paddingLeft:()=>6,paddingRight:()=>6,fillColor:i=>i === 0 ? azul : i%2 ? '#EEF4F5' : 'white'}});
    }
  }
  if (!filas.length) content.push({text:'Sin ventas en este período.', fontSize:15});
  return {
    info:{title:'Ventas por producto · ' + inicio + ' — ' + fin, author:'Cumbre Ciclos'},
    pageSize:'A4', pageMargins:[34,129,34,64], defaultStyle:{fontSize:9.3,color:azul},
    header:()=>({margin:[34,23,34,0], stack:[
      {columns:[{svg:logo,width:39},{width:'*',margin:[10,0,0,0],stack:[
        {text:'CUMBRE CICLOS',color:verde,characterSpacing:1.8,bold:true,fontSize:9},
        {text:'Ventas por producto',fontSize:20,bold:true}]},
        {width:188,alignment:'right',stack:[{text:'Emitido el ' + ahora, color:gris, margin:[0,1,0,6]},
          {text:fecha(inicio) + '  —  ' + fecha(fin),bold:true,fontSize:11}]}]},
      {canvas:[{type:'line',x1:0,y1:10,x2:527,y2:10,lineWidth:1.5,lineColor:verde}]},
      {text:'PERÍODO      ' + total.productos + ' productos     /     ' + numero(total.unidades) +
        ' unidades     /     ' + moneda(total.ventas) + ' USD     /     Alta Venta: ' + total.altas,
        color:verde, bold:true, fontSize:10,margin:[0,14,0,0]}]}),
    content,
    footer:(n,p)=>({margin:[34,0,34,0],color:gris,fontSize:8.7,stack:[
      {text:'Montos en USD después del descuento, sin impuestos ni flete. Alta Venta requiere más de 500 unidades.'},
      {canvas:[{type:'line',x1:0,y1:7,x2:527,y2:7,lineWidth:.65,lineColor:'#AFC6CB'}]},
      {columns:[{text:'Reporte generado para fines académicos',width:'*'},
        {text:'Página ' + n + ' de ' + p,alignment:'right',bold:true}],margin:[0,8,0,0]}]})
  };
}
module.exports = { plantilla, resumen };
