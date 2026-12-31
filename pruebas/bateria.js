/* node pruebas/bateria.js violeta|warren archivo.txt — imprime a dónde va cada frase suelta, para revisarla a ojo */
const q = process.argv[2], A = require(`../${q}/${q}.js`), fs = require('fs'), HOY = Date.UTC(2027, 0, 13, 15);
for (const l of fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean)) {
  let st = A.nuevo(), r; for (const m of ['hola', 'Marcela', l]) { r = A.responder(st, m, {ahora: HOY}); st = r.estado; }
  const caso = st.tema && st.d && st.d.caso ? '/' + st.d.caso : '';
  console.log(`${r.entendido ? ' ' : '✗'} [${(st.tema || (st.ofrece ? '~' + st.ofrece : '—')) + caso}] ${l}\n      ${r.respuestas.map(x => x.texto).join(' | ').replace(/\n/g, ' ').slice(0, 170)}`);
}
