/* node pruebas/fija.js violeta|warren — guarda a dónde va hoy cada frase de frases_X.txt. Se corre solo después de revisarlas a ojo con bateria.js */
const q = process.argv[2], fs = require('fs'), HOY = Date.UTC(2027, 0, 13, 15);
const destino = (m, op) => { const Q = (op && op.q) || q, A = require(`../${Q}/${Q}.js`); let st = A.nuevo(), r; for (const x of ['hola', 'Marcela', m]) { r = A.responder(st, x, {ahora: HOY}); st = r.estado; } return [st.tema && st.d && st.d.caso ? `${st.tema}/${st.d.caso}` : st.tema || '', st.tema ? '' : st.yo.saber || '', r.entendido ? '' : '✗'].filter(Boolean).join(' ') || 'charla'; };
module.exports = destino;
if (require.main === module) { const l = fs.readFileSync(`${__dirname}/frases_${q}.txt`, 'utf8').split('\n').filter(Boolean).map(x => x.split(' | ')[0]); fs.writeFileSync(`${__dirname}/frases_${q}.txt`, l.map(x => `${x} | ${destino(x)}`).join('\n') + '\n'); console.log(l.length, 'frases'); }
