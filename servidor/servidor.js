/* El servidor. Meta llama a /webhook cada vez que alguien escribe por WhatsApp, Instagram o Messenger.
     node servidor/servidor.js

   Variables de entorno
   · META_VERIFY_TOKEN y META_APP_SECRET: la palabra que inventas para el webhook y la clave secreta de la app de Meta.
   · WHATSAPP_TOKEN y WHATSAPP_PHONE_ID: el canal de WhatsApp.
   · PAGE_TOKEN y PAGE_ID: la página de Facebook. Con Instagram vinculado, el mismo token atiende los dos. META_APP_ID: para saber cuándo
     contestó alguien desde la bandeja de Meta y no meterse.
   · GEMINI_API_KEY (opcional): la voz con IA, los audios y las fotos. Sin ella responden las reglas. MODELO cambia el modelo.
   · EQUIPO_WHATSAPP (opcional): los celulares, con indicativo y separados por coma, que reciben a quien pide hablar con una persona.
   · MEMORIA: «firestore» en Cloud Run, «archivo:datos.json» en un servidor propio. SECRETO: con qué se cifran las conversaciones.
   · URL_PRIVACIDAD, DIAS_DE_MEMORIA (60; si lo cambias, ajusta también la página de privacidad), MENSAJES_POR_DIA (150 por persona), IA_POR_DIA (800 en total).
   · ASISTENTES: si en esta carpeta hay varios, cuáles atienden esta línea. Por defecto, todos los que encuentre. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const Meta = require('./meta.js'), Gemini = require('./gemini.js'), Memoria = require('./memoria.js'), Atiende = require('./atiende.js');
const RAIZ = path.join(__dirname, '..');

/* Van en todas las respuestas: nadie puede mostrar el servidor dentro de otra página ni hacer que el navegador lea el texto como si fuera otra cosa */
const CABECERAS = {'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'"};

function crear(E, op) {
  op = op || {}; const pide = op.fetch || fetch, nombres = (E.ASISTENTES ? E.ASISTENTES.split(',').map(x => x.trim().toLowerCase()) : ['violeta', 'warren']).filter(n => /^[a-z]+$/.test(n) && fs.existsSync(path.join(RAIZ, n, n + '.js')));
  if (!nombres.length) throw new Error('no encontré ningún asistente'); const asistentes = nombres.map(n => require(path.join(RAIZ, n, n + '.js')));
  const meta = Meta.crear(E, pide), ia = Gemini.crear(E, pide), memoria = Memoria.crear(E, pide, op.reloj), A = Atiende.crear({asistentes, meta, ia, memoria, E, reloj: op.reloj});
  const fin = (r, n, t) => { r.writeHead(n, CABECERAS); r.end(t || ''); };
  const s = http.createServer((q, r) => {
    let u; try { u = new URL(q.url, 'http://x'); } catch (_) { return fin(r, 400); } // una dirección mal escrita, como «//», apagaba el servidor
    if (u.pathname !== '/webhook') return fin(r, u.pathname === '/' ? 200 : 404, u.pathname === '/' ? `${asistentes.map(a => a.nombre).join(' y ')}: aquí.` : '');
    if (q.method === 'GET') return u.searchParams.get('hub.mode') === 'subscribe' && Meta.igual(u.searchParams.get('hub.verify_token'), E.META_VERIFY_TOKEN) ? fin(r, 200, u.searchParams.get('hub.challenge')) : fin(r, 403);
    if (q.method !== 'POST') return fin(r, 405); const partes = []; let n = 0;
    q.on('data', b => { n += b.length; if (n > 2e6) { fin(r, 413); q.destroy(); } else partes.push(b); });
    q.on('end', async () => {
      if (r.writableEnded) return; const cuerpo = Buffer.concat(partes); if (!Meta.firmado(cuerpo, q.headers['x-hub-signature-256'], E.META_APP_SECRET)) return fin(r, 401);
      let p; try { p = JSON.parse(cuerpo.toString('utf8')); } catch (_) { return fin(r, 400); }
      // se contesta cuando termina el turno, para que Cloud Run no duerma el servidor a la mitad; si se alarga, se contesta antes de que Meta repita
      const reloj = setTimeout(() => fin(r, 200, 'ok'), 14000); try { await A.recibe(p, Meta.mensajes); } catch (e) { console.error(JSON.stringify({que: 'error', error: String(e.message).slice(0, 120)})); } clearTimeout(reloj); if (!r.writableEnded) fin(r, 200, 'ok');
    });
  });
  s.headersTimeout = 20000; s.requestTimeout = 30000; // quien abre una conexión y no termina de escribir no la deja ocupada
  s.asistentes = asistentes; s.meta = meta; s.memoria = memoria; s.ia = ia; return s;
}
module.exports = {crear};
if (require.main === module) {
  const E = process.env, faltan = ['META_VERIFY_TOKEN', 'META_APP_SECRET'].filter(v => !E[v]); let s = null; if (!faltan.length) s = crear(E);
  if (faltan.length || !Object.keys(s.meta.rutas).length) { console.error('Faltan variables: ' + faltan.concat(s && Object.keys(s.meta.rutas).length ? [] : ['las de al menos un canal']).join(', ') + '. Están explicadas al inicio de servidor/servidor.js.'); process.exit(2); }
  if (!E.SECRETO) console.error('Aviso: sin SECRETO, las conversaciones se cifran con META_APP_SECRET. Si cambias esa clave, se pierden.');
  const puerto = +E.PORT || 8080; s.listen(puerto, () => console.log(`${s.asistentes.map(a => a.nombre).join(' y ')} en el puerto ${puerto}: ${Object.keys(s.meta.rutas).join(', ')}. Voz con ${s.ia ? 'IA' : 'reglas'}. Memoria: ${E.MEMORIA || 'temporal'}.`));
}
