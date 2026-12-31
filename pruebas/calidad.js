/* Revisa que ningún texto salga roto: sin huecos, sin «undefined», sin marcas, con una sola pregunta por turno y sin mezclar tú y usted. */
const U = require('../motor/usted.js');
module.exports = function revisa(r, st, previo) {
  const mal = [], l = r.respuestas, todo = l.map(x => x.texto || '').join('\n');
  if (!l.length && !r.seco && !/^(👍|ok|gracias)/.test(previo || '')) mal.push('sin respuesta');
  for (const x of l) {
    const t = x.texto; if (typeof t !== 'string') { mal.push('no es texto'); continue; }
    const m = t.match(/undefined|NaN|\[object|Infinity|\bnull\b|\bfalse\b|\btrue\b|\^|  +(?! )|\$−|\.\.(?!\.)|,,| ,| \.(?! )|\?\?|¿¿|« | »|(?<![\p{L}])(?:de el|a el|de lo de lo)(?![\p{L}])|(?<![\p{L}])(\p{L}{4,}) \1(?![\p{L}])/u); if (m && !(x.literal && /  /.test(m[0])) && !(x.fijo && /\n   /.test(t) && /^ +$/.test(m[0]))) mal.push(`raro: «${t.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, '⏎')}»`);
    if ((t.match(/«/g) || []).length !== (t.match(/»/g) || []).length) mal.push('comillas');
    if (/[a-záéíóúñ]\s*$/.test(t) && !x.fijo && !x.literal) mal.push(`sin punto final: «${t.slice(-50)}»`);
    if (!x.fijo && t.length > 620) mal.push(`muy largo (${t.length}): «${t.slice(0, 60)}»`);
    if (!/^[¿¡«A-ZÁÉÍÓÚÑ0-9•$^]/.test(t)) mal.push(`empieza raro: «${t.slice(0, 40)}»`);
  }
  const suaves = l.filter(x => !x.fijo && !x.literal).map(x => x.texto), q = suaves.join(' ').replace(/«[^»]*»/g, '').replace(/¿Con quién tengo el gusto\?/, '').match(/\?/g) || [];
  if (q.length > 2) mal.push(`${q.length} preguntas: ${suaves.filter(x => /\?/.test(x)).join(' / ').slice(0, 200)}`);
  if (st && st.yo.trato === 'usted') { const x = l.filter(y => !y.literal).flatMap(y => U.quedan(y.texto)); if (x.length) mal.push('queda de tú: ' + [...new Set(x)].join(', ')); }
  if (r.chips.some(c => /undefined|NaN|null|\^/.test(c) || c.length > 48)) mal.push('botón raro: ' + r.chips.find(c => /undefined|NaN|null|\^/.test(c) || c.length > 48));
  return mal;
};
