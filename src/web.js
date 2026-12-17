'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { generar } = require('./cli');
const { historial, validar } = require('./datos');

http.createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const enviar = (tipo,contenido,estado=200) => {
    res.writeHead(estado, {'Content-Type':tipo});
    res.end(contenido);
  };
  const json = (obj,estado) => enviar('application/json',JSON.stringify(obj),estado);
  try {
    const url = new URL(req.url,'http://127.0.0.1:3186');
    if (req.method === 'GET' && url.pathname === '/')
      return enviar('text/html; charset=utf-8',await fs.readFile(path.join(__dirname,'cliente.html')));
    if (req.method === 'GET' && url.pathname === '/historial') return json(await historial());
    if (req.method === 'POST' && url.pathname === '/ventas' &&
        req.headers.origin === 'http://127.0.0.1:3186') {
      const inicio = url.searchParams.get('inicio'), fin = url.searchParams.get('fin');
      try { validar(inicio,fin); } catch(e) { return json({error:e.message},400); }
      return json(await generar(inicio,fin));
    }
    if (req.method === 'GET' && /^\/ventas_\d{4}-\d\d-\d\d_\d{4}-\d\d-\d\d\.pdf$/.test(url.pathname))
      return enviar('application/pdf',await fs.readFile(path.join(__dirname,'../reportes',url.pathname.slice(1))));
    json({error:'Ruta desconocida.'},404);
  } catch(e) {
    json({error:'No se pudo completar la operación. Revise SQL Server y la carpeta reportes.'},500);
  }
}).listen(3186,'127.0.0.1',()=>console.log('Abrir http://127.0.0.1:3186'));
