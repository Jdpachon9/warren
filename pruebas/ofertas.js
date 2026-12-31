/* Cuando el asistente ofrece algo («¿te dejo escrita la carta?»), la gente acepta y rechaza de muchas maneras. node pruebas/ofertas.js */
const HOY = Date.UTC(2027, 0, 13, 15);
const SI = ['sí', 'si porfa', 'sí, por favor', 'dale', 'hágale', 'claro', 'claro que sí', 'listo', 'bueno', 'bueno, sí', 'obvio', 'me encantaría', 'por favor', 'porfa', 'porfis', 'si me haces el favor', 'de una', 'ok', 'sí, escríbela', 'escríbela', 'hazla', 'házmela', 'sí, me sirve', 'me sirve', 'sería genial', 'sí, qué pena', 'sí gracias', 'vamos', 'hagámosle', 'ajá', 'eso', 'sí señora', 'claro, muchas gracias', 'perfecto, hágala', 'quiero', 'sí quiero'];
const NO = ['no', 'no gracias', 'no, gracias', 'no hace falta', 'después', 'más tarde', 'ahorita no', 'por ahora no', 'gracias, no', 'gracias, pero no', 'ya la tengo', 'mejor no', 'todavía no', 'no, ya la hice', 'no la necesito', 'déjalo así', 'así está bien', 'no por ahora', 'luego', 'nop', 'no quiero', 'no señora', 'otro día'];
const CASOS = {
  violeta: [['cotizar', ['hola', 'Ana', 'quiero todo riesgo para mi carro, un Mazda 2 del 2020', '58 millones', 'personal', 'no', 'no podría', '1 millón'], /mensaje|pega|corchetes|cotiz/i], ['aviso', ['hola', 'Ana', 'me robaron el carro hoy', 'sí, tenía seguro'], /corchetes|Señores/i]],
  warren: [['pista', ['hola', 'Ana', 'gano 2,8 millones, arriendo 850, mercado 550, buses 180, servicios 200, deudas 0, salidas 480'], /tope|cuaderno/i], ['banco', ['hola', 'Ana', 'debo 4 millones en la tarjeta al 28 % y pago 200 mil', 'no, es todo', '100 mil'], /corchetes|Señores/i]]
};
let bien = 0; const mal = [];
const HAY = Object.keys(CASOS).filter(q => require('fs').existsSync(`${__dirname}/../${q}/${q}.js`));
for (const q of HAY) { const A = require(`../${q}/${q}.js`);
  for (const [nombre, antes, da] of CASOS[q]) { let st = A.nuevo(), r; for (const m of antes) { r = A.responder(st, m, {ahora: HOY}); st = r.estado; }
    if (!st.preg || st.preg[0] !== '@') { mal.push(`${q} ${nombre}: no llegó a la oferta (${st.preg}): ${r.respuestas.slice(-1)[0].texto.slice(0, 80)}`); continue; }
    for (const [l, espera] of [[SI, true], [NO, false]]) for (const f of l) { const s = A.responder(JSON.parse(JSON.stringify(st)), f, {ahora: HOY + 6e4}), t = s.respuestas.map(x => x.texto).join('\n'), dio = da.test(t); dio === espera && s.entendido ? bien++ : mal.push(`${q} ${nombre}: «${f}» → ${t.slice(0, 110).replace(/\n/g, ' / ')}`); } } }
if (require.main === module) { mal.forEach(x => console.log(x)); console.log(`${mal.length ? '✗' : '✓'} Aceptar y rechazar: ${bien} bien, ${mal.length} mal`); process.exit(mal.length ? 1 : 0); }
module.exports = {bien, mal};
