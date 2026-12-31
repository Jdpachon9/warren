/* Las preguntas de escoger, contestadas como contesta la gente, también en negativo: «no es moto, es carro».
   node pruebas/elige.js          compara con elige.txt
   node pruebas/elige.js --fija   lo reescribe; solo después de revisarlo a ojo */
const fs = require('fs'), X = require('../motor/texto.js'), Ch = require('../motor/charla.js'), F = __dirname + '/elige.txt', HOY = Date.UTC(2027, 0, 13, 15);
const BASE = {siniestro: {caso: 'choque'}, credito: {monto: 9e6, n: 24}, sueldo: {tipo: 'empleado'}, pareja: {yo: 3e6}};
function lee(q, clave, frase) {
  const A = require(`../${q}/${q}.js`), [k, id] = clave.split('.'), p = A.D.temas[k].preguntas.find(x => x.id === id), d = () => ({...(BASE[k] || {}), ...(id === 'cuenta' ? {caso: 'muerte'} : {}), ...(k === 'vida' && id === 'menor' ? {dependen: ['hijos']} : {})}), t = X.jerga(X.norm(frase)), va = x => p.lee(x, true, frase, d(), A.nuevo(), {ahora: HOY});
  let v; if (!p.niega || !X.niegaAlgo(t)) v = va(t); else { const si = X.afirma(t); v = si ? va(si) : undefined; if (v === undefined) v = p.niega(t, d()); }
  return v === undefined ? (Ch.NOSE.test(t) ? 'no sabe' : 'no entendió') : JSON.stringify(v && v.set ? v.set : v);
}
const l = fs.existsSync(F) ? fs.readFileSync(F, 'utf8').split('\n').filter(Boolean).map(x => x.split(' | ')).filter(x => fs.existsSync(`${__dirname}/../${x[0]}/${x[0]}.js`)) : [];
if (process.argv[2] === '--fija') { Date.now = () => HOY; fs.writeFileSync(F, l.map(([q, c, f]) => [q, c, f, lee(q, c, f)].join(' | ')).join('\n') + '\n'); console.log(l.length, 'respuestas'); process.exit(); }
const real = Date.now; Date.now = () => HOY; const mal = l.map(([q, c, f, v]) => [q, c, f, v, lee(q, c, f)]).filter(x => x[3] !== x[4]); Date.now = real;
if (require.main === module) { mal.forEach(x => console.log(`${x[0]} ${x[1]}: «${x[2]}» → ${x[4]}, se esperaba ${x[3]}`)); console.log(`${mal.length ? '✗' : '✓'} Preguntas de escoger: ${l.length - mal.length} bien, ${mal.length} mal`); process.exit(mal.length ? 1 : 0); }
module.exports = {bien: l.length - mal.length, mal};
