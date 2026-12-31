/* Lectura del mensaje: dinero, tasas, plazos, edades y fechas, como las escribe la gente en Colombia.
   Todo recibe el texto ya normalizado (minúsculas y sin tildes) y devuelve un dato o null. */
(function (raiz) {
  'use strict';
  const norm = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”«»]/g, '"').replace(/[‘’´`]/g, "'").replace(/×/g, 'x').replace(/m²/g, 'm2').replace(/\s+/g, ' ').trim();

  /* Abreviaturas de chat */
  const JERGA = [[/\bpa(?=(?:'| ) ?(el|la|los|las|un|una|mi|mis|\d|dos|tres|cuatro|cinco|seis|que)\b)/g, 'para'], [/\bporfa(vor)?|porfis\b/g, 'por favor'], [/\bq\b/g, 'que'], [/\bk(?= (es|hago|me|se|tal))/g, 'que'], [/\b(xq|porq|pq)\b/g, 'por que'], [/\b(tdc|t\.d\.c\.?)\b/g, 'tarjeta de credito'],
    [/\btc\b/g, 'tarjeta de credito'], [/\btodoriesgo\b/g, 'todo riesgo'], [/\bapto\b/g, 'apartamento'], [/\bcdts\b/g, 'cdt'], [/\bcel\b/g, 'celular'], [/\bcompa(n|ñ)ia de seguros\b/g, 'aseguradora'], [/\bcia\b/g, 'compania'], [/\btb\b/g, 'tambien'], [/\bcarrit(o|a)s?\b/g, 'carro'], [/\b(gano|ganamos|gana|me pagan|sueldo de|me entran|entran) (\d{1,2}(?:[.,]\d{1,2})?)(?= |$|,(?!\d))(?! ?(?:mil|millon|palos?|%|veces|dolares|\d))/g, '$1 $2 millones'], [/\bmoti(ca|co|ta)s?\b/g, 'moto'], [/\bcasit(a|as)\b/g, 'casa'], [/\bplati(ca|ta)\b/g, 'plata'], [/\bnegoci(to|tos|cito)\b/g, 'negocio'], [/\bahorri(to|tos|cos)\b/g, 'ahorros'], [/\bdeudi(ta|tas)\b/g, 'deuda'], [/\bapartament(ico|ito)\b/g, 'apartamento'], [/\btiendi(ta|ca)\b/g, 'tienda'], [/\bviaje(cito|sito)\b/g, 'viaje'], [/\b(por|x) ?ciento\b/g, '%'], [/\bsept?iembre\b/g, 'septiembre'], [/\bd\b(?= (la|el|los|las|mi|\d))/g, 'de']];
  /* Lo que se escribe con afán en un celular */
  const MAL = {kiero: 'quiero', qiero: 'quiero', quero: 'quiero', kero: 'quiero', kisiera: 'quisiera', nesesito: 'necesito', nececito: 'necesito', nesecito: 'necesito', necisito: 'necesito', nesesita: 'necesita', cotisar: 'cotizar', cotisasion: 'cotizacion', cotizasion: 'cotizacion', cotisacion: 'cotizacion', negosio: 'negocio', negosios: 'negocios', bale: 'vale', soad: 'soat', suat: 'soat', zoat: 'soat', soast: 'soat', polisa: 'poliza', polisas: 'polizas', asidente: 'accidente', axidente: 'accidente', acidente: 'accidente', accidete: 'accidente', biaje: 'viaje', karro: 'carro', carrro: 'carro', aorrar: 'ahorrar', ahorar: 'ahorrar', aorro: 'ahorro', aorros: 'ahorros', inbertir: 'invertir', imvertir: 'invertir', inversion: 'inversion', inverzion: 'inversion', interezes: 'intereses', targeta: 'tarjeta', tarjera: 'tarjeta', targetas: 'tarjetas', ariendo: 'arriendo', arrindo: 'arriendo', aseguranza: 'seguro', aseguransa: 'seguro', aser: 'hacer', ase: 'hace', ke: 'que', xfa: 'por favor', pliss: 'por favor', plis: 'por favor', kuanto: 'cuanto', cuant: 'cuanto', grasias: 'gracias', grax: 'gracias', vuenas: 'buenas', wenas: 'buenas', tngo: 'tengo', tego: 'tengo', stoy: 'estoy', toy: 'estoy', hise: 'hice', isieron: 'hicieron', estreyaron: 'estrellaron', chokaron: 'chocaron', chocaro: 'chocaron', robaro: 'robaron', robarón: 'robaron', pencion: 'pension', kredito: 'credito', creditp: 'credito', finansas: 'finanzas', finazas: 'finanzas', presupueto: 'presupuesto', presupesto: 'presupuesto', deducibe: 'deducible', deduzible: 'deducible', aseguradra: 'aseguradora', asegurara: 'aseguradora', prestame: 'prestame', salu: 'salud', medisina: 'medicina', kasa: 'casa', apartament: 'apartamento', apartamneto: 'apartamento', mensul: 'mensual', quinsena: 'quincena', kincena: 'quincena', sueldoo: 'sueldo', desenbolso: 'desembolso', servisios: 'servicios', servicos: 'servicios'};
  const escribe = t => t.replace(/[a-z]+/g, w => Object.prototype.hasOwnProperty.call(MAL, w) ? MAL[w] : w).replace(/(^|[^\d]) m (?=[a-z]{3})/g, '$1 me ');
  const jerga = t => JERGA.reduce((x, [re, por]) => x.replace(re, por), escribe(t)).replace(/\b(mi|tu|su) para (?=(que|el|la)\b)/g, '$1 pa ');

  /* ---------- Números escritos con palabras ---------- */
  const UNIDADES = {uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20,
    veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
    cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900, doscientas: 200, trescientas: 300, cuatrocientas: 400, quinientas: 500, seiscientas: 600, setecientas: 700, ochocientas: 800, novecientas: 900};
  function numeros(t) { // «ciento cincuenta mil» → «150 mil»; «un» y «una» solo cuentan antes de una unidad
    const p = t.split(' '), s = [];
    for (let i = 0; i < p.length; i++) {
      const limpio = p[i].replace(/[^a-z]/g, ''), cola = p[i].slice(limpio.length);
      if (!(limpio in UNIDADES) || !p[i].startsWith(limpio) || (/^(un|una|uno)$/.test(limpio) && !/^(millon|palo|mes|ano|dia|semana|quincena)/.test(p[i + 1] || ''))) { s.push(p[i]); continue; }
      let n = UNIDADES[limpio], fin = cola;
      while (!fin) {
        const y = p[i + 1] === 'y' ? 1 : 0, sig = (p[i + 1 + y] || '').replace(/[^a-z]/g, ''), v = UNIDADES[sig];
        if (!v || (y ? !(n % 10 === 0 && n % 100 >= 30 && v < 10) : !(n % 100 === 0 && v < 100))) break;
        fin = p[i + 1 + y].slice(sig.length); n += v; i += 1 + y;
      }
      s.push(n + fin);
    }
    return s.join(' ');
  }
  const num = x => { x = String(x); return /^\d{1,3}([.,]\d{3})+$/.test(x) ? +x.replace(/[.,]/g, '') : parseFloat(x.replace(',', '.')); };

  /* ---------- Dinero ---------- */
  const MILLON = "(?:millones|millon|mill|palos?|melones?|m\\b(?!\\s*(?:de|x|v\\b|\\d)))";
  /* Todas las cifras que son dinero, con su valor en pesos y el lugar donde están en el texto */
  function cifras(t0) {
    let t = t0; const r = [], mete = (re, f) => { t = t.replace(re, (m, ...g) => { const v = f(m, ...g); if (v == null || !isFinite(v)) return m; const i = g[g.length - 2]; r.push({v: Math.round(v), i, f: i + m.length}); return ' '.repeat(m.length); }); };
    mete(/\b(?:(\d+(?:[.,]\d{1,2})?) )?mil millones\b/g, (m, a) => (a ? num(a) : 1) * 1e9);
    mete(/\bmedio (?:millon|palo)\b/g, () => 5e5);
    mete(new RegExp(`\\b(\\d+(?:[.,]\\d{1,2})?)\\s*${MILLON}\\s*y medio\\b`, 'g'), (m, a) => (num(a) + .5) * 1e6);
    mete(/\b(?:un )?(?:millon|palo)\s*y medio\b/g, () => 1.5e6);
    mete(/\b(\d+)\s*(?:millones|millon|palos?)\s*(?:y |con |,\s*)?(\d{2,3})(?:\s*mil)?\b(?!\s*(?:[.,]?\d|%|por ?ciento|meses|anos|cuotas|personas|millones|m2|metros|dias))/g, (m, a, b) => +a * 1e6 + +b * 1e3);
    mete(new RegExp(`\\b(\\d+(?:[.,]\\d{1,3})?)\\s*${MILLON}`, 'g'), (m, a) => num(a) <= 99999 ? num(a) * 1e6 : null);
    mete(/\b(?:un )(?:millon|palo)\b/g, () => 1e6);
    mete(/\$?\s*\b(\d{1,3})['.,](\d{3})[.,](\d{3})[.,](\d{3})\b/g, (m, a, b, c, d) => +(a + b + c + d));
    mete(/\$?\s*\b(\d{1,3})['.,](\d{3})[.,](\d{3})\b/g, (m, a, b, c) => +(a + b + c));
    mete(/\b(\d+(?:[.,]\d{1,3})?)\s*(?:mil\b|k\b|lucas?\b|lukas?\b|barras?\b)/g, (m, a) => num(a) * 1e3);
    mete(/(\$\s*)?\b(\d{1,3})[.,](\d{3})\b(?!\s*(?:cc|c\.c|km|kilometros|kg|%))/g, (m, s, a, b) => +(a + b) >= 5000 || s ? +(a + b) : null);
    mete(/\$\s*(\d{1,11})\b/g, (m, a) => +a);
    mete(/\b(\d{5,11})\b(?!\s*(?:km|kilometros))/g, (m, a) => /^3\d{9}$/.test(a) || (a.length >= 8 && +a % 1000) ? null : +a);
    return r.sort((a, b) => a.i - b.i);
  }
  /* Una cifra suelta. escala: si contestan «3» u «800» a secas, 'auto' lee 3 como millones y 800 como miles */
  function monto(t0, escala, tope) {
    let t = numeros(t0); tope = tope || 5e10;
    t = t.replace(/\b(\d+(?:[.,]\d+)?)\s*(?:a|y|o|-)\s*(\d+(?:[.,]\d+)?)\s*(millones|palos|mil|lucas)\b/g, (m, a, b, u) => num(a) <= num(b) ? `${a} ${u} y ${b} ${u}` : m); // «entre 2 y 3 millones»
    const c = cifras(t).map(x => x.v).filter(v => v >= 500 && v <= tope);
    if (!c.length) {
      if (escala) t = t.replace(/\b(\d{1,3}) y medio\b/, '$1,5');
      const m = escala && t.match(/^(?:(?:hasta|como|unos|maximo|max|tengo|por ahi|tipo|mas o menos|digamos|cerca de|casi|pago|pagamos|gasto|gastamos|gano|ganamos|son|serian?|de|vale|cuesta|debo|alrededor de|entre|\$)\s*)*(\d{1,4}(?:[.,]\d{1,2})?)(?:\s*(?:maximo|max|pesos|mensual(?:es)?|al mes|mas o menos|por ahi|aprox\w*|cada mes|en total))*$/);
      if (!m) return /^(?:pago |gasto |no )?(?:nada|cero|0|ninguno|ninguna|no tengo|no pago( nada)?|no gasto( nada)?)$/.test(t) ? {max: 0} : null;
      const n = num(m[1]); if (!n) return {max: 0};
      return {max: Math.round(n * (escala === 'millones' ? 1e6 : escala === 'miles' ? 1e3 : n <= 45 ? 1e6 : n < 10000 ? 1e3 : 1))};
    }
    if (c.length > 1 && /\bentre\b|\ba\b|\by\b|\bo\b|-/.test(t)) return {min: Math.min(...c), max: Math.max(...c)};
    return {max: c[0]};
  }
  const uno = m => m == null ? null : m.min != null ? Math.round((m.min + m.max) / 2) : m.max;
  const valor = (t, escala, tope) => uno(monto(t, escala, tope));
  /* «entre 2 y 4 millones»: los dos extremos */
  /* Lo que se paga cada día, cada semana o cada quincena, y cuántas veces cabe en un mes */
  const CADA = /\b(?:(?:de |cada )?(?:diari[oa]s?|diariamente)|(?:al|por|cada) dia|todos los dias|(?:cada|a la|por) semana|semanal(?:es|mente)?|(?:cada|a la|por) quincena|quincenal(?:es|mente)?|(?:al|cada|por) mes|mensual(?:es|mente)?)\b/;
  const cada = z => { const m = String(z).match(new RegExp('^\\s*(?:pesos |de |de a )*' + CADA.source)) || String(z).match(CADA); if (!m) return null; const p = m[0]; return /dia/.test(p) ? {k: 'diaria', n: 30} : /seman/.test(p) ? {k: 'semanal', n: 4.33} : /quincen/.test(p) ? {k: 'quincenal', n: 2} : {k: 'mes', n: 1}; };
  const rango = t0 => { const m = numeros(t0).match(/\b(?:entre|de) (?:unos |como )?\$?(\d+(?:[.,]\d+)?) ?(millones|millon|palos?|mil|lucas)? ?(?:y|a|o|hasta) (?:unos |como )?\$?(\d+(?:[.,]\d+)?) ?(millones|millon|palos?|mil|lucas)\b/); if (!m) return null; const b = valor(`${m[3]} ${m[4]}`); let a = valor(`${m[1]} ${m[2] || m[4]}`); if (!m[2] && a >= b) a = valor(`${m[1]} mil`); return a && b && a < b ? {lo: a, hi: b} : null; };
  const pesos = n => (n < 0 ? '−' : '') + '$' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  function dicho(n) { // como se dice en voz alta: 2,5 millones, 800 mil
    n = Math.round(n);
    if (n >= 1e6 && n % 1e4 === 0) { const m = n / 1e6; return m >= 1000 ? `${miles(m)} millones` : `${String(m).replace('.', ',')} ${m === 1 ? 'millón' : 'millones'}`; }
    return n >= 1000 && n % 1000 === 0 && n < 1e6 ? `${n / 1000} mil` : pesos(n);
  }
  /* «cerca de»: dos o tres cifras que se puedan recordar */
  /* Sí o no, dicho de cualquier manera. Nombrar algo no es afirmarlo: en «no hay heridos» la palabra está, y la respuesta es no.
     si y no son las palabras propias de la pregunta; sola, si el mensaje responde lo que se acaba de preguntar */
  const ANTES_SN = '^(?:(?:y|pues|ah|ay|uy|bueno|mira|mire|la verdad|de hecho|que va|hasta (?:ahora|ahorita)|por ahora|que yo sepa|creo que|yo creo que|me parece que)[, ]+)*';
  const DICE_SI = new RegExp(ANTES_SN + '(?:s+i+|sip|sep|aja|claro|correcto|asi es|exact\\w+|afirmativo|por supuesto|obvi\\w+|desde luego|efectivamente|(?:lamentable|desafortunada|desgraciada|triste)mente(?: si)?|por desgracia|tengo|tenemos|hay (?:un|una|uno|dos|tres|varios|varias|alguien)|eso creo)\\b(?!.{0,4}\\bno\\b)');
  const DICE_NO = new RegExp(ANTES_SN + '(?:n+o+|nop|nel|nada|nadie|ningun[oa]?s?|tampoco|negativo|cero|jamas|nunca|para nada|todavia no|aun no|(?:gracias a dios|bendito dios|por fortuna|afortunadamente|por suerte|menos mal)(?: que)?[, ]*(?:no|nada|nadie|ningun\\w*|estamos|esta|todos|todo)?)\\b');
  const NIEGA = /\b(no|sin|ni|nadie|ningun[oa]?s?|tampoco|nunca|jamas|cero)\b/, NO_AL_FINAL = /\b(no|nada|nadie|ningun[oa])$/, DUDA = /\bno (lo |la |me |le |nos )?(se( (si|que|quien|cual|cuanto|bien|muy|nada|aun|todavia|la verdad)\b|$|[,.])|sabria|tengo (idea|claro)|estoy segur[oa]|recuerdo|acuerdo)|\bni idea\b/;
  function siNo(t, sola, si, no) {
    t = t.replace(/[.!?¡¿]+$/, '').trim(); if (no && no.test(t)) return false;
    if (si) { let vi = false; for (const m of t.matchAll(new RegExp(si.source, 'g'))) { vi = true; const antes = t.slice(0, m.index).split(/[,.;:]| pero | aunque | sino | solo que /).pop(); if (DUDA.test(antes + m[0])) return undefined; if (!NIEGA.test(antes) && !/^(no|sin|nadie|ningun\w*)\b/.test(m[0]) && !/^[ ,]*(ninguno|ninguna|nadie|no)$/.test(t.slice(m.index + m[0].length))) return true; } if (vi) return false; }
    if (!sola || DUDA.test(t)) return undefined; return DICE_NO.test(t) || NO_AL_FINAL.test(t) ? false : DICE_SI.test(t) ? true : undefined;
  }
  /* Lo que la persona sí afirma: «no es moto, es carro» habla de un carro. Queda vacío si todo es negación */
  const suelta = t => t.replace(/\b(no solo|no mas|nada mas|sin falta|sin duda)\b/g, ' '), niegaAlgo = t => NIEGA.test(suelta(t));
  const afirma = t => t.split(/\s*(?:[,;:.]+(?!\d)|\bpero\b|\bsino(?: que)?\b|\baunque\b|\bmas bien\b)\s*/).filter(x => x && !niegaAlgo(x)).join(', ');
  const redondo = n => { const a = Math.abs(n), p = a >= 1e8 ? 1e6 : a >= 1e7 ? 1e5 : a >= 1e6 ? 1e4 : a >= 1e4 ? 1e3 : 100; return Math.round(n / p) * p; };
  const cerca = n => dicho(redondo(n));
  const dec = (x, d) => String(+(+x).toFixed(d == null ? 1 : d)).replace('.', ',');
  const pct = (x, d) => `${dec(x * 100, d == null ? (Math.abs(x) < .1 ? 1 : 0) : d)} %`;

  /* ---------- Tasas de interés ---------- */
  /* Devuelve la efectiva anual y la mensual. Si no dicen el periodo, hasta 4,5 se toma como mensual */
  function tasa(t0) {
    const t = numeros(t0).replace(/\be\.? ?a\.?(?= |$|,)/g, 'ea').replace(/\b(n\.? ?m\.? ?v\.?|n\.? ?a\.? ?m\.? ?v\.?|namv)(?= |$|,)/g, 'nmv').replace(/\bm\.? ?v\.?(?= |$|,)/g, 'mv');
    const PER = '(ea|efectiv[oa] anual|efectiv[oa]|nmv|nominal(?: anual)?(?: mes vencido)?|mv|mes vencido|mensual(?:es)?|al mes|por mes|cada mes|el mes|anual(?:es)?|al ano|por ano|diari[oa]|al dia|semanal|a la semana)?';
    let m = t.match(new RegExp(`(\\d{1,3}(?:[.,]\\d{1,4})?)\\s*(?:%|por ?ciento|x ciento|puntos)\\s*(?:de interes\\s*)?${PER}`)) || t.match(new RegExp(`(\\d{1,3}(?:[.,]\\d{1,4})?)\\s*(ea|efectiv[oa] anual|nmv|mv|mes vencido)\\b`)) || t.match(/\b(?:tasa|interes(?:es)?|cobran?|rinde|renta|paga|al|del)(?: (?:de|del|un|es|al|me|la|el|como|cerca))* (\d{1,2}(?:[.,]\d{1,4})?)\s*(mensual|anual|ea|mv|al mes|al ano)?(?=$| |,)(?! (?:millon|mil|cuota|mes|ano|dia|de ))/);
    if (!m) return null;
    const x = num(m[1]) / 100, p = m[2] || ''; if (!(x > 0) || x > 3) return null;
    let mv, dicho2 = true;
    if (/^nmv|^nominal/.test(p)) mv = x / 12;
    else if (/^mv|mes venc|mensual|mes$/.test(p)) mv = x;
    else if (/^diari|al dia/.test(p)) mv = Math.pow(1 + x, 30) - 1;
    else if (/^semanal|a la semana/.test(p)) mv = Math.pow(1 + x, 52 / 12) - 1;
    else if (/^ea|efectiv|anual|ano$/.test(p)) mv = Math.pow(1 + x, 1 / 12) - 1;
    else { dicho2 = false; mv = x <= .045 ? x : Math.pow(1 + x, 1 / 12) - 1; }
    return {mv, ea: Math.pow(1 + mv, 12) - 1, x, claro: dicho2, mensual: Math.abs(mv - x) < 1e-9};
  }

  /* ---------- Plazos, edades y fechas ---------- */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], MES = MESES.join('|').replace('septiembre', 'sept?iembre');
  const enBogota = ms => new Date(ms - 5 * 36e5); // Colombia no cambia de hora
  /* Plazo en meses: «12 cuotas», «año y medio», «para diciembre», «180 días» */
  function plazo(t0, sola, ahora) {
    const t = numeros(t0); let m;
    if (/\b(ano y medio)\b/.test(t)) return 18;
    if (/\bmedio ano\b/.test(t)) return 6;
    if ((m = t.match(/\b(\d{1,2}) anos? y medio\b/))) return +m[1] * 12 + 6;
    if ((m = t.match(/\b(\d{1,2}(?:[.,]\d)?)\s*(?:a|o|y|-)\s*(\d{1,2})\s*(anos|meses|cuotas)\b/))) return Math.round((num(m[1]) + num(m[2])) / 2 * (m[3] === 'anos' ? 12 : 1));
    if ((m = t.match(/\b(\d{1,3}(?:[.,]\d)?)\s*(anos?|meses|mes|cuotas?|semanas?|dias?|quincenas?)\b/))) { const n = num(m[1]), u = m[2]; return Math.max(.25, Math.round(n * (/^ano/.test(u) ? 12 : /^sem/.test(u) ? 12 / 52 : /^dia/.test(u) ? 12 / 365 : /^quin/.test(u) ? .5 : 1) * 100) / 100); }
    if (/\b(el|este|un) (proximo )?ano\b|\bun ano\b|\bel (ano|otro ano) (que viene|entrante)\b|\ben un ano\b/.test(t) && !/\bfin de ano\b/.test(t)) return 12;
    const h = enBogota(ahora || Date.now());
    if (/\b(fin(al)? de ano|navidad|diciembre)\b/.test(t)) { const d = 12 - (h.getUTCMonth() + 1); return d < 1 ? 12 : d; }
    if ((m = t.match(new RegExp(`\\b(?:para|en|hasta|antes de)(?: el mes de)? (${MES})(?: (?:de|del) (\\d{4}))?`)))) { let d = MESES.indexOf(m[1].replace('setiembre', 'septiembre')) - h.getUTCMonth() + (m[2] ? (+m[2] - h.getUTCFullYear()) * 12 : 0); if (d <= 0 && !m[2]) d += 12; return d > 0 ? d : null; }
    if (/\b(ya|de una|inmediat\w*|cuanto antes|este mes|en cualquier momento|pronto)\b/.test(t)) return sola ? 1 : null;
    if (/\b(largo plazo|muchos anos|la vejez|pension\w*|jubil\w*|cuando sea viej[oa])\b/.test(t)) return 180;
    if (/\bmediano plazo\b/.test(t)) return 36;
    if (/\bcorto plazo\b/.test(t)) return 9;
    if (sola && (m = t.match(/^(?:a |en |unos? |como |por ahi )*(\d{1,3})$/))) return +m[1];
    return null;
  }
  const edad = (t0, sola) => { const t = numeros(t0), m = t.match(/\b(?:tengo|tiene|tenemos|de|cumplo|cumple|cumpli|va para los?) (?:ya )?(\d{1,2}) ?(?:anos|anitos)?\b(?! ?(?:mil|millon|meses|cuotas|%|cuota|personas|hij|carros|dias|tarjetas|deudas))/) || t.match(/\b(\d{1,2}) (?:anos|anitos)\b/) || (sola && t.match(/^(?:los |como |unos )*(\d{1,2})$/)); return m && +m[1] >= 0 && +m[1] <= 99 ? +m[1] : null; };
  const anio = (t, ahora) => { const m = t.match(/\b(?:modelo |del |ano |año )?(19[6-9]\d|20[0-3]\d)\b(?!\s*(?:cc|pesos|mil|uvt))/); return m && +m[1] <= enBogota(ahora || Date.now()).getUTCFullYear() + 1 ? +m[1] : null; };
  const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  /* Hace cuántos días fue: «ayer», «el lunes», «hace dos semanas», «el 12 de diciembre» */
  function haceDias(t0, ahora, sola) {
    const t = numeros(t0), h = enBogota(ahora || Date.now()); let m;
    if (/\b(hoy|ahorita|ahora mismo|hace (un rato|un momento|poquito|poco|unos minutos|\d{1,2} (minutos|horas?)|una hora)|esta (manana|tarde|noche|madrugada)|recien|acab(o|a|e|amos) de|me acaban)\b/.test(t)) return 0;
    if (/\b(antier|anteayer|antes de ayer)\b/.test(t)) return 2;
    if (/\b(ayer|anoche)\b/.test(t)) return 1;
    if (/\b(la semana pasada|hace una semana|una semana)\b/.test(t)) return 7;
    if (/\b(el mes pasado|hace un mes|un mes)\b/.test(t)) return 30;
    if (/\b(el ano pasado|hace un ano|un ano)\b/.test(t)) return 365;
    if ((m = t.match(/\b(\d{1,3}) (dias?|semanas?|meses|mes|anos?)\b/)) && (sola || /\b(hace|desde hace|llevo|llevamos|van|ya son|hace como|pasaron)\b/.test(t))) return Math.round(+m[1] * (/^dia/.test(m[2]) ? 1 : /^sem/.test(m[2]) ? 7 : /^mes/.test(m[2]) ? 30.4 : 365));
    if ((m = t.match(new RegExp(`\\b(\\d{1,2}) de (${MES})(?: (?:de|del) (\\d{4}))?`)))) { const mes = MESES.indexOf(m[2].replace('setiembre', 'septiembre')); let d = Date.UTC(m[3] ? +m[3] : h.getUTCFullYear(), mes, +m[1]); if (!m[3] && d > h.getTime()) d = Date.UTC(h.getUTCFullYear() - 1, mes, +m[1]); const n = Math.floor((h.getTime() - d) / 864e5); return n >= 0 ? n : null; }
    if ((m = t.match(new RegExp(`\\b(?:el |este |el pasado )(${DIAS.join('|')})( pasado)?\\b`)))) { const n = (h.getUTCDay() - DIAS.indexOf(m[1]) + 7) % 7; return n || 7; }
    if ((m = t.match(new RegExp(`\\b(?:en|desde) (${MES})\\b`)))) { const n = (h.getUTCMonth() - MESES.indexOf(m[1]) + 12) % 12; return n * 30 || 15; }
    return null;
  }
  /* Cuántas personas: «2 hijos», «mi esposa y yo» */
  const cuantos = (t0, re) => { const t = numeros(t0).replace(/\b(un|una) (?=(hij|nin|empleado|trabajador|carro|moto|perr|gat))/g, '1 '), m = t.match(new RegExp(`\\b(\\d{1,3}) (?:${re})\\b`)); return m ? +m[1] : null; };

  /* ---------- Reparto de una frase en partidas ---------- */
  /* «900 de arriendo, 600 en mercado y 200 de bus» → [{k:'vivienda', v:900000}, …]. dic: [[clave, regex]] */
  function partidas(t0, dic) {
    let t = numeros(t0).replace(/\b(\d{1,3}) (y|a) (\d{1,3}) (mil|millones)\b/g, '$1 $4 $2 $3 $4');
    const c = cifras(t), ya = new Array(t.length).fill(false); c.forEach(x => { for (let i = x.i; i < x.f; i++) ya[i] = true; });
    for (const m of t.matchAll(/(^|[ ,:;($])(\d{2,4})(?=$|[ ,;).])(?! ?(?:%|por ?ciento|cuotas?\b|meses\b|mes\b|anos?\b|dias?\b|personas?\b|tarjetas?\b|hij|veces\b|de cada\b|semanas?\b|carros?\b))/g)) { // «900 de arriendo»: en un presupuesto son miles
      const i = m.index + m[1].length, n = +m[2]; if (ya[i] || n < 10 || /^(19|20)\d\d$/.test(m[2])) continue; c.push({v: n * 1e3, i, f: i + m[2].length, chico: true});
    }
    c.sort((a, b) => a.i - b.i); const hits = [];
    dic.forEach(([k, re], p) => { for (const m of t.matchAll(new RegExp(re.source, 'g'))) if (m[0].trim()) hits.push({k, i: m.index, f: m.index + m[0].length, p}); });
    const out = [], usado = new Set();
    c.forEach((x, n) => { // primero lo que viene detrás de la cifra: «900 de arriendo»
      const fin = n + 1 < c.length ? c[n + 1].i : t.length, ini = n ? c[n - 1].f : 0, tras = t.slice(x.f, fin), ante = t.slice(ini, x.i);
      const d = hits.filter(h => !usado.has(h) && h.i >= x.f && h.i < fin).sort((a, b) => a.i - b.i || a.p - b.p)[0], a = hits.filter(h => !usado.has(h) && h.f <= x.i && h.i >= ini).sort((q, w) => w.f - q.f || q.p - w.p)[0];
      const entre = d ? tras.slice(0, d.i - x.f) : '', prep = d && /^\s*(?:pesos |mensuales |al mes )?(?:de|del|en|para|por)\s/.test(entre), pegado = d && /^\s*(?:pesos |mensuales |al mes )?(?:(?:de|del|en|para|por|son|a|es|va|van|se van|se va|solo)\s+)*(?:(?:el|la|los|las|mi|mis|mercar)\s+)*$/.test(entre), junto = a && /^\s*[:=]?\s*(?:(?:de|es|son|vale|cuesta|me|sale|pago|por|en|como|unos|a|al mes|mensual|cada mes)\s+)*\$?\s*$/.test(t.slice(a.f, x.i)), sep = a && /[,;.\n]|\by\b/.test(t.slice(a.f, x.i));
      const h = junto && !prep ? a : pegado ? d : a && !sep ? a : d && !/[,;.]/.test(tras.slice(0, d.i - x.f)) ? d : a && !/[,;.]/.test(t.slice(a.f, x.i)) ? a : null;
      if (h) { usado.add(h); out.push({k: h.k, v: x.v, i: x.i, chico: !!x.chico, de: t.slice(h.i, h.f)}); } else if (!x.chico) out.push({k: null, v: x.v, i: x.i, de: ante.trim()});
    });
    return out;
  }
  const cadaCuanto = t => /\b(diari[oa]s?|al dia|por dia|cada dia|todos los dias)\b/.test(t) ? 30 : /\b(semanal(es)?|a la semana|por semana|cada semana|cada ocho dias)\b/.test(t) ? 52 / 12 : /\b(quincenal(es)?|a la quincena|cada quincena|por quincena|de quincena|(mi|la) quincena (mia )?(es|son)|cada quince dias)\b/.test(t) ? 2 : /\b(bimestral(es)?|cada dos meses|cada 2 meses)\b/.test(t) ? .5 : /\b(semestral(es)?|cada seis meses)\b/.test(t) ? 1 / 6 : /\b(anual(es)?|al ano|por ano|cada ano)\b/.test(t) ? 1 / 12 : 1;

  /* ---------- Datos que no deben quedar en el chat ---------- */
  const esTarjeta = t => (String(t).match(/(?:\d[ -]?){13,19}/g) || []).some(x => { const d = x.replace(/\D/g, ''); let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return d.length >= 13 && s % 10 === 0; });
  const esClave = t => /\b(mi |la )?(clave|contrasena|pin|cvv|codigo de seguridad|token)( (de|del) [a-z ]{2,20})? (es|son|:)? ?:? ?\S*\d{3,}/.test(norm(t));
  /* Lo que no se guarda ni se le pasa a la IA: tarjetas, cuentas, cédulas, celulares, correos, placas y claves */
  const tapar = t => String(t || '').replace(/[^\s@]+@[^\s@]+/g, '[correo]').replace(/(^|[^\d.,$])(?:\d[ -]?){13,19}(?!\d)/g, '$1[número] ').replace(/(^|[^\d.,$])(?:\+?57[ -]?)?3\d{2}[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}(?!\d)/g, '$1[celular]')
    .replace(/\b(c[eé]dula|cc|c\.c\.|nit|pasaporte|cuenta|ahorros|corriente|p[oó]liza (?:n[uú]mero|no\.?|#))(\D{0,12})[\d.-]{7,20}/gi, '$1$2[número]').replace(/\b(clave|contrase[nñ]a|pin|cvv|token)(\D{0,12})\d{3,8}\b/gi, '$1$2[número]').replace(/\b(?!cdt|ea|nmv|uvt|iva)[a-zñ]{3}[ -]?\d{2}[a-z0-9]\b(?! ?(?:mil|millones|%|a[nñ]os|meses|cuotas))/gi, m => /^(de|mil|con|por|son|los|las|dos|una|del|uno|hoy|fue|van|mes|hay|era|que|dia|ano|tres|cada|casi|solo|como)[ -]/i.test(m) || /^[a-zñ]{3} /i.test(m) ? m : '[placa]');
  const lista = (a, y) => { a = a.filter(Boolean); y = y || 'y'; if (a.length < 2) return a.join(''); const u = a[a.length - 1]; return a.slice(0, -1).join(', ') + ` ${y === 'y' && /^h?i(?!e)/i.test(norm(u)) ? 'e' : y === 'o' && /^h?o/i.test(norm(u)) ? 'u' : y} ` + u; };
  const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  const minus = t => t ? (t[0] === '¿' || t[0] === '¡' || t[0] === '^' ? t[0] + t.slice(1, 2).toLowerCase() + t.slice(2) : t[0].toLowerCase() + t.slice(1)) : t;

  /* Frases con una cifra que ya dice de qué es: «gano 3 millones», «mi hijo tiene 8 años», «la moto vale 6 millones».
     Si no hablan de lo que se preguntó, se sacan antes de leer la respuesta: así 8 años no terminan siendo 8 días de viaje */
  const PL = '\\$?\\d[\\d.,]*(?: ?(?:mil|millones|millon)\\b)?', COLA = '(?:(?! (?:y|pero|mas|aunque) )[^,;])*', GENTE = '(?:hij[oa]s?|nin[oa]s?|bebe|mama|papa|papas|padres|abuel[oa]s?|espos[oa]|pareja|marido|mujer|novi[oa]|suegr[oa]s?|herman[oa]s?|ti[oa]s?|sobrin[oa]s?|niet[oa]s?|companer[oa])', dice = (v, d) => `\\b(?:${v})\\b(?:(?! (?:y|pero) )[^,;\\d]){0,${d || 34}}${PL}`;
  const HECHOS = {
    edadotro: `\\b(?:mi|mis|el|la|nuestr[oa]|un|una) ${GENTE}(?: (?:mayor|menor|pequen[oa]))? (?:ya )?(?:tiene|cumplio|cumple|va a cumplir) \\d+ (?:anos|meses)\\b`,
    edadyo: '\\b(?:yo )?(?:tengo|cumpli|voy a cumplir) (?:ya )?\\d{2} anos\\b(?! (?:de |con |en |manejando|trabajando|pagando|viviendo))',
    ingresootro: `\\b(?:mi|el|la) ${GENTE}(?: tambien)? (?:gana|recibe)\\b[^,;\\d]{0,12}${PL}(?: (?:al mes|mensual(?:es)?))?|\\bell?[oa]? gana\\b[^,;\\d]{0,12}${PL}(?: (?:al mes|mensual(?:es)?))?`,
    ingreso: dice('gano|ganamos|me pagan|me gano|mi (?:sueldo|salario) es(?: de)?|mis ingresos son(?: de)?', 20) + '(?: (?:al mes|mensual(?:es)?|libres|netos?))?',
    pago: dice('pago|pagamos|me descuentan|se me van?|doy') + COLA,
    deuda: dice('debo|debemos|estoy debiendo') + COLA,
    ahorro: `\\b(?:tengo|tenemos|guarde|cuento con|hay)\\b[^,;\\d]{0,16}${PL}[^,;]{0,14}\\b(?:ahorrad|guardad)\\w+|\\b(?:mis|unos) ahorros\\b[^,;\\d]{0,14}${PL}`,
    precio: `\\b(?:(?:el|la|mi|un|una|nuestr[oa]|los|las|mis) [a-z]+(?: [a-z0-9]+){0,2} )?(?:vale|valen|cuesta|cuestan|costo|costaron)\\b[^,;\\d]{0,16}${PL}${COLA}`,
    personas: '\\b(?:somos|vivimos) \\d{1,2}(?: personas| hermanos| en (?:la |mi |el )?(?:casa|familia|apartamento|total))*\\b',
    antiguedad: `\\b(?:llevo|llevamos|trabajo(?: alla| ahi)? hace|vivo(?: alla| ahi| aqui)? hace|estoy(?: alla| ahi| aqui)? hace) \\d+ (?:anos|meses)\\b(?!.{0,12}\\b(?:mora|atrasad|sin pagar|deb|esperando|reclam))(?: (?:con|en|de|trabajando|viviendo|pagando|manejando) ${COLA})?`,
    descanso: '\\b(?:me dan|me dieron|tengo) \\d+ dias de (?:vacaciones|descanso|permiso)\\b',
    gasto: dice('gasto|gastamos|gaste') + COLA
  };
  const HECHO = Object.fromEntries(Object.entries(HECHOS).map(([k, r]) => [k, new RegExp(r, 'g')]));
  /* Quita del mensaje las frases que hablan de otra cosa. «deja»: lo que sí sirve para esa pregunta. «ajena»: cosas cuyo precio no sirve ahí */
  function quita(t0, deja, ajena) {
    let t = numeros(t0); if (!/\d/.test(t)) return t0; const antes = t; deja = deja || [];
    for (const k in HECHO) if (k === 'precio' ? !deja.includes('precio') || ajena : !deja.includes(k)) t = t.replace(HECHO[k], x => { if (k !== 'precio' || !deja.includes('precio')) return ' '; const s = x.match(/^(?:el|la|mi|un|una|nuestr[oa]|los|las|mis) (.*?) (?:vale|valen|cuesta|cuestan|costo|costaron)\b/); return s && ajena.test(s[1]) ? ' ' : x; });
    return t === antes ? t0 : t.replace(/ +/g, ' ').trim();
  }
  const tiene = (t0, k) => { const t = numeros(t0); HECHO[k].lastIndex = 0; const m = HECHO[k].exec(t); return m && m[0].trim(); };
  /* Todo el mensaje es un dato de esos: no contesta la pregunta ni pide otra cosa */
  const soloHecho = t0 => { const t = numeros(t0); if (!/\d/.test(t)) return null; const k = Object.keys(HECHO).find(x => tiene(t, x)); return k && !/[a-z]{3}/.test(quita(t).replace(/\b(pues|bueno|ademas|tambien|pero|que|solo|nosotros|ahi|aca|aqui)\b/g, '')) ? k : null; };

  /* ¿Lo último que se contestó fue alguna de estas respuestas? Sirve para entender «¿y es obligatorio?» o «nunca declaré» */
  const tras = (st, ...ids) => !!(st && st.x && st.x.hilo && st.x.hilo.ids.some(i => ids.includes(i)));

  const Texto = {tras, cada, CADA, rango, quita, tiene, soloHecho, HECHO, norm, jerga, numeros, num, cifras, monto, uno, valor, pesos, miles, dicho, redondo, siNo, afirma, niegaAlgo, cerca, dec, pct, tasa, plazo, edad, anio, haceDias, cuantos, partidas, cadaCuanto, esTarjeta, esClave, tapar, lista, mayus, minus, enBogota, MESES, DIAS};
  raiz.Texto = Texto;
  if (typeof module !== 'undefined' && module.exports) module.exports = Texto;
})(typeof globalThis !== 'undefined' ? globalThis : this);
