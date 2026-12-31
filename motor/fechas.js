/* Días hábiles en Colombia y fechas escritas como se dicen. Los plazos de un reclamo o de un pago dependen de esto. */
(function (raiz) {
  'use strict';
  const X = raiz.Texto || (typeof require !== 'undefined' ? require('./texto.js') : null), DIA = 864e5;
  const utc = (a, m, d) => Date.UTC(a, m, d);
  function pascua(a) { // domingo de Pascua, por el método de Butcher
    const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), p = i + m - 7 * n + 114;
    return utc(a, Math.floor(p / 31) - 1, p % 31 + 1);
  }
  const lunes = ms => { const s = new Date(ms).getUTCDay(); return ms + ((8 - s) % 7) * DIA; }; // Ley Emiliani: se corren al lunes siguiente
  const guardados = {};
  function festivos(a) {
    if (guardados[a]) return guardados[a];
    const p = pascua(a), fijos = [[0, 1], [4, 1], [6, 20], [7, 7], [11, 8], [11, 25]].map(([m, d]) => utc(a, m, d)), corridos = [[0, 6], [2, 19], [5, 29], [7, 15], [9, 12], [10, 1], [10, 11]].map(([m, d]) => lunes(utc(a, m, d)));
    return guardados[a] = new Set(fijos.concat(corridos, [p - 3 * DIA, p - 2 * DIA, p + 43 * DIA, p + 64 * DIA, p + 71 * DIA]));
  }
  const dia = ahora => { const h = X.enBogota(ahora); return utc(h.getUTCFullYear(), h.getUTCMonth(), h.getUTCDate()); }; // el día de hoy en Colombia, a medianoche
  const habil = ms => { const d = new Date(ms); return d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !festivos(d.getUTCFullYear()).has(ms); };
  function masHabiles(ms, n) { while (n > 0) { ms += DIA; if (habil(ms)) n--; } return ms; }
  const mas = (ms, n) => ms + n * DIA;
  function masMeses(ms, n) { const d = new Date(ms), f = new Date(utc(d.getUTCFullYear(), d.getUTCMonth() + n, 1)), u = new Date(utc(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate(); return utc(f.getUTCFullYear(), f.getUTCMonth(), Math.min(d.getUTCDate(), u)); }
  function habilesEntre(a, b) { let n = 0; while (a < b) { a += DIA; if (habil(a)) n++; } return n; }
  const SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const di = (ms, conAno) => { const d = new Date(ms); return `${SEMANA[d.getUTCDay()]} ${d.getUTCDate()} de ${X.MESES[d.getUTCMonth()]}${conAno ? ` de ${d.getUTCFullYear()}` : ''}`; };
  const larga = ms => { const d = new Date(ms); return `${d.getUTCDate()} de ${X.MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`; };
  const mesDe = ms => X.MESES[new Date(ms).getUTCMonth()];
  /* Una fecha que ya pasó, dicha de cualquier forma. «desde marzo del año pasado», «el 15 de julio de 2024», «hace 2 años y medio» */
  function cuando(t0, ahora) {
    const t = X.numeros(t0), h = dia(ahora), hoy = new Date(h), A = hoy.getUTCFullYear(); let m;
    if ((m = t.match(/\b(?:hace|llevaba|llevo|dure|trabaje|completo|cumpli|tenia|tengo)\b[a-z ]{0,18}?(\d{1,3}|un|una) (dias?|semanas?|mes(?:es)?|anos?)( y medio| y \d{1,2} mes(?:es)?)?/))) { const n = +m[1] || 1, mas2 = /medio/.test(m[3] || '') ? .5 : 0, mm = (m[3] || '').match(/(\d{1,2}) mes/); return /^dia/.test(m[2]) ? mas(h, -n) : /^sem/.test(m[2]) ? mas(h, -7 * n) : masMeses(h, -Math.round(/^mes/.test(m[2]) ? n + mas2 : n * 12 + mas2 * 12 + (mm ? +mm[1] : 0))); }
    const M = X.MESES.map(x => x === 'septiembre' ? 'sept?iembre' : x).join('|'), ano = z => /\bantepasado\b/.test(z || '') ? A - 2 : /\b(ano pasado|pasado)\b/.test(z || '') ? A - 1 : /\beste ano\b/.test(z || '') ? A : +(String(z || '').match(/\b(20\d\d|19\d\d)\b/) || [])[1] || null;
    if ((m = t.match(new RegExp(`\\b(?:(\\d{1,2}|primero) (?:de )?)?(${M})\\b((?: (?:de|del|el|dia) ?| )*(?:20\\d\\d|19\\d\\d|ano pasado|ano antepasado|pasado|este ano)?)`)))) { const k = X.MESES.findIndex(x => x.slice(0, 4) === m[2].slice(0, 4).replace('sete', 'sept')), d = m[1] ? +m[1] || 1 : 1, a = ano(m[3]); let r = utc(a || A, k, d); if (!a && r > h) r = utc(A - 1, k, d); return r <= h ? r : null; }
    if ((m = t.match(/\b(\d{1,2})[\/-](\d{1,2})[\/-](20\d\d|\d{2})\b/))) { const r = utc(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]); return r <= h ? r : null; }
    if ((m = t.match(/\b(?:desde|en|del?|entre|empece|entre en) (?:el |ano )*(20\d\d|19[89]\d)\b/) || t.match(/^(20\d\d|19[89]\d)$/))) return utc(+m[1], 0, 1);
    if (/\b(todo el ano|desde (enero|comienzos|principios)( de(l)? (este )?ano)?)\b/.test(t)) return utc(A, 0, 1); return null;
  }
  const Fechas = {cuando, DIA, pascua, festivos, dia, habil, mas, masHabiles, masMeses, habilesEntre, di, larga, mesDe};
  raiz.Fechas = Fechas;
  if (typeof module !== 'undefined' && module.exports) module.exports = Fechas;
})(typeof globalThis !== 'undefined' ? globalThis : this);
