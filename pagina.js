/* La página de Warren: el teléfono con conversaciones reales, el mes en regletas, la cuenta de las cuotas, el cuaderno y la promesa */
(() => {
  'use strict';
  const {$, $$, crea, junto, parrafos} = window.Pagina, F = window.Fechas, X = window.Texto, Q = window.Cuentas, AHORA = Date.now(), cifra = window.CifrasFinanzas.de(AHORA), {pesos, dicho, redondo, pct} = X, p0 = x => pct(x, 0);
  window.Pagina.contacto();

  /* ---------- La portada ---------- */
  const TEMA = {mes: 'mes', sueldo: 'mes', pareja: 'mes', renta: 'mes', extra: 'mes', deudas: 'deudas', credito: 'deudas', apretado: 'deudas', vivienda: 'casa', invertir: 'invertir', meta: 'meta', fondo: 'meta', oferta: 'estafa'};
  const telefono = window.Pagina.montar({
    casos: [['mes', 'Mi mes', [3.5, 82.9, 25.6, 6.5]], ['deudas', 'Las deudas', [27.3, 45.1, 15.8, 30.8]], ['casa', 'Una casa', [6.1, 49.8, 19.3, 27.4]], ['invertir', 'Invertir', [42.4, 49.8, 13.6, 24]], ['meta', 'Una meta', [41.1, 37.3, 12.9, 41.5]], ['estafa', '¿Será estafa?', [57, 59.1, 11.4, 20]]],
    recortes: {mes: [0.292, 79.407, 34.292, 14.963], casa: [2.917, 46.296, 28, 35.926], deudas: [24.083, 41.63, 24.5, 39.259], invertir: [39.208, 46.296, 22.292, 32.519], meta: [37.917, 33.778, 21.583, 50], estafa: [53.792, 55.63, 20.125, 28.444]},
    charlas: window.MUESTRAS, primero: 'mes', asistente: 'warren', objeto: st => TEMA[st.tema], sizes: w => `(max-width:999px) ${Math.round(9.4 * w)}px, ${Math.round(w)}vw`
  });

  /* ---------- El mes: cada cuadro, 100 mil. Los umbrales son los mismos que usa Warren ---------- */
  const COLOR = ['', '#f3f1ec', '#d9302c', '#86c440', '#c062b4', '#f8cb1c', '#0f7a4b', '#26262b', '#8d5531', '#2360c4', '#f47b16'];
  const MES = [['vivienda', 'Vivienda', 85e4, 16e5, 5e4, COLOR[6]], ['mercado', 'Mercado', 55e4, 16e5, 5e4, COLOR[5]], ['servicios', 'Servicios', 2e5, 8e5, 5e4, COLOR[9]], ['transporte', 'Transporte', 2e5, 1e6, 5e4, COLOR[4]], ['deudas', 'Deudas', 3e5, 16e5, 5e4, COLOR[7]], ['gustos', 'Gustos y salidas', 5e5, 14e5, 5e4, COLOR[2]]];
  const entra = $('#entra'), mes = {entra: +entra.value, ...Object.fromEntries(MES.map(x => [x[0], x[2]]))}, tren = $('.tren'), U = 1e5; entra.oninput = () => { mes.entra = +entra.value; mide(); };
  const filas = MES.map(([k, n, v, max, paso, c]) => { const i = crea('input', {type: 'range', min: 0, max, step: paso, 'aria-label': n}), r = crea('i', {class: 'regla', style: `--c:${c}`}), o = crea('output'), p = crea('div', {class: 'pista'}, i, r, o); i.value = v; i.oninput = () => { mes[k] = +i.value; mide(); }; return {k, i, p, o, fila: crea('div', {class: 'fila'}, crea('span', {}, n), p)}; });
  $('.gastos').append(...filas.map(f => f.fila));
  function mide() {
    const I = mes.entra, S = MES.reduce((a, x) => a + mes[x[0]], 0), queda = I - S, deu = mes.deudas / I, viv = (mes.vivienda + mes.servicios) / I, gus = mes.gustos / I;
    for (const f of filas) { const v = mes[f.k]; f.p.style.cssText = `--v:${v / U};--m:${+f.i.max / U}`; f.p.classList.toggle('poco', v < 15e4); f.o.textContent = v ? dicho(v) : 'nada'; f.i.setAttribute('aria-valuetext', pesos(v)); }
    const cuadros = I / U, dieces = Math.floor(cuadros / 10), resto = cuadros % 10; // cada regleta naranja es un millón, como en el colegio
    $('.entra', tren).replaceChildren(...[...Array(dieces).fill(10), ...(resto ? [resto] : [])].map(n => crea('i', {class: 'regla', style: `--v:${n};--c:${COLOR[n]}`})));
    $('.sale', tren).replaceChildren(...MES.filter(x => mes[x[0]]).map(x => crea('i', {class: 'regla', style: `--v:${mes[x[0]] / U};--c:${x[5]}`})), ...(queda < 0 ? [crea('i', {class: 'rayado', style: `left:calc(${cuadros}*var(--u));width:calc(${-queda / U}*var(--u))`})] : []));
    tren.style.setProperty('--i', cuadros); tren.style.setProperty('--s', S / U); tren.classList.toggle('falta', queda < 0); entra.setAttribute('aria-valuetext', pesos(I)); $('.tiene').textContent = `entran ${dicho(I)}`; $('.sobra').textContent = queda < 0 ? `faltan ${dicho(-queda)}` : queda ? `quedan ${dicho(queda)}` : 'justo';
    const ano = X.cerca(Math.max(0, queda) * 12);
    $('.mes .dicho p').textContent = junto(queda < 0 ? `Cada mes te faltan ${pesos(-queda)}. Esa diferencia la está poniendo una tarjeta o un préstamo, y por eso la plata no rinde. Lo primero es que el mes cierre en cero${mes.gustos >= -queda ? `: con los gustos en ${dicho(mes.gustos + queda)}, cierra.` : '.'}`
      : deu > .3 ? `Las deudas se llevan el ${p0(deu)} de lo que ganas. Por encima del 30 % empiezan a ahogar todo lo demás. Empezaría por la que tenga la tasa más alta.`
      : viv > .45 ? `La vivienda, con los servicios, pesa el ${p0(viv)}. Lo cómodo ronda la tercera parte. No se arregla en un mes, pero conviene saber que por ahí viene la presión.`
      : gus > .22 ? `Tu mes alcanza, pero los gustos se llevan el ${p0(gus)}. No se trata de quitarlos, sino de decidir cuánto quieres que sean.`
      : queda / I >= .1 ? `Te quedan ${pesos(queda)} libres. Sepáralos el mismo día que te pagan: en un año son ${ano}. Lo que se deja para el final, el mes se lo lleva.`
      : queda ? `El mes cierra, con ${pesos(queda)} de margen. Es poco para un imprevisto. Busca un gasto que puedas encoger dos cuadros y ya tienes por dónde empezar a ahorrar.` : 'El mes cierra justo, sin margen para un imprevisto. Encoge una sola regleta, la que menos te duela.');
  }
  mide();

  /* ---------- A cuotas, con la tasa máxima legal ---------- */
  const COSAS = [['Un celular', 18e5], ['Una nevera', 26e5], ['Un viaje', 45e5], ['Una moto', 95e5]], cual = $('.cuotas .cual'), n = $('#n'), mv = Q.mvDe(cifra.usura), b2 = $('.barra2'); let precio = 26e5;
  $('#mesusura').textContent = cifra.usuraMes;
  function financia() {
    const m = +n.value, c = Q.cuota(precio, mv, m), una = m === 1, tot = una ? precio : c * m, mas = tot - precio, tope = Q.cuota(precio, mv, 48) * 48, corta = Math.max(3, Math.round(m / 3)), menos = mas - (Q.cuota(precio, mv, corta) * corta - precio);
    b2.style.cssText = `--p:${precio / tope * 100}%;--x:${mas / (tope - precio) * 100}%`; b2.classList.toggle('una', una); $('#vale').textContent = pesos(precio); $('#demas').textContent = pesos(mas);
    $('#ncuotas').textContent = una ? 'A una cuota' : `A ${m} cuotas`; $('#cuotames').textContent = una ? 'sin intereses' : `de ${pesos(redondo(c))}`; n.setAttribute('aria-valuetext', una ? 'una cuota' : `${m} cuotas`);
    $('.cuotas .fallo').textContent = junto(una ? 'A una sola cuota la tarjeta no cobra intereses. Es la única forma de usarla gratis.' : m <= 6 ? `Pagas ${dicho(redondo(mas))} de más. Si no puede esperar, es un costo que se aguanta.` : `Pagas ${dicho(redondo(mas))} de más, un ${p0(mas / precio)} del precio. A ${corta} cuotas te ahorras ${dicho(redondo(menos))}, y si puede esperar, guardando ${dicho(redondo(c))} al mes juntas el precio completo en ${Math.ceil(precio / c)} meses.`);
  }
  COSAS.forEach(([t, v]) => cual.append(crea('button', {type: 'button', 'aria-pressed': v === precio, onclick: e => { precio = v; $$('button', cual).forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); financia(); }}, t)));
  n.oninput = financia; financia();

  /* ---------- El cuaderno: lo lleva el mismo Warren que atiende el chat ---------- */
  const BASE = [['me pagaron 1,4 millones', 'quincena', 1.4e6, 1, 3], ['186 mil en mercado', 'mercado', 186e3, 0, 2], ['14 mil en taxi', 'taxi', 14e3, 0, 1], ['32 mil en farmacia', 'farmacia', 32e3, 0, 1]];
  const cuerpo = $('.libro tbody'), campo = $('#gasto'), resp = $('.respuesta'), MESES = X.MESES; let libro = null;
  const fechaC = ms => { const d = new Date(F.dia(ms)); return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)}`; }, mil = v => pesos(v).replace('$', '');
  function pinta(l, nuevas) { // [fecha, categoría, detalle, valor, 1 si entró]
    let van = 0; const f = l.map(x => { van += x[4] ? x[3] : -x[3]; return [fechaC(x[0]), x[2] === 'ingreso' ? 'me pagaron' : x[2], x[4] ? mil(x[3]) : '', x[4] ? '' : mil(x[3]), mil(van).replace('-', '−'), x[4]]; }).slice(-8);
    cuerpo.replaceChildren(...f.map((x, i) => crea('tr', i >= f.length - nuevas ? {class: 'nueva'} : {}, ...x.slice(0, 5).map((v, j) => { const celular = j === 3 && x[5]; return crea('td', celular ? {class: 'en'} : {}, celular && matchMedia('(max-width:999px)').matches ? `+${x[2]}` : v); }))));
    $$('.nueva', cuerpo).forEach((tr, i) => $$('td', tr).forEach((td, j) => { td.style.animationDelay = `${i * .5 + j * .12}s`; }));
  }
  pinta(BASE.map(([, de, v, en, d]) => [AHORA - d * F.DIA, '', de, v, en]), 0);
  resp.replaceChildren(crea('p', {}, 'Escríbeme el próximo. Yo lo sumo y te digo cómo vas.'));
  async function apunta(t) {
    campo.value = ''; resp.replaceChildren(crea('p', {}, 'Anotando…'));
    try { await window.Chat.carga('warren'); } catch (_) { return resp.replaceChildren(crea('p', {}, 'No pude abrir el cuaderno. Revisa tu conexión y vuelve a intentarlo.')); }
    const L = window.Warren, di = (m, a) => { const r = L.responder(libro, m, {ahora: a}); libro = r.estado; return r; };
    if (!libro) { di('hola', AHORA - 4 * F.DIA); libro.yo.pidio = 9; for (const [m, de,,, d] of BASE) { di(m, AHORA - d * F.DIA); const x = libro.x.libro.m.slice(-1)[0]; if (x) x[2] = de; } }
    const antes = libro.x.libro.m.length, r = di(t, Date.now()), ahora = libro.x.libro ? libro.x.libro.m : [];
    resp.replaceChildren(...r.respuestas.filter(x => !x.literal).flatMap(x => parrafos(x.texto))); pinta(ahora, Math.max(0, ahora.length - antes));
  }
  $('.anota').onsubmit = e => { e.preventDefault(); const t = campo.value.trim(); if (t) apunta(t); else campo.focus(); };
  ['45 en mercado y 12 en bus', 'ayer 60 mil de gasolina', 'me pagaron 300 mil', '150 mil de tope para salidas', '¿cuánto llevo?'].forEach(t => $('.ejemplos').append(crea('button', {type: 'button', onclick: () => apunta(t)}, t)));

  /* ---------- La promesa: cada cuadro, 250 mil ---------- */
  const r = $('#pct'), cols = $('.columnas'), alto = 4 * (1 + cifra.cdt), esc = $('.escalera'), maxMes = Q.mvDe(cifra.usura); esc.style.setProperty('--h', alto);
  const pc = x => `${String(x).replace('.', ',')} %`; $('.cdtdice').textContent = `un CDT: ${dicho(redondo(1e6 * (1 + cifra.cdt)))}`;
  function promete() {
    const x = +r.value, fin = 1e6 * Math.pow(1 + x / 100, 12), a = Math.pow(1 + x / 100, 12) - 1;
    cols.replaceChildren(...Array.from({length: 13}, (_, m) => { const h = 4 * Math.pow(1 + x / 100, m), d = Math.floor(h / 10), s = h - d * 10; return crea('div', {}, ...Array(Math.min(4, d)).fill(0).map(() => crea('i', {style: `--h:10;--c:${COLOR[10]}`})), ...(s > .05 && d < 4 ? [crea('i', {style: `--h:${s};--c:${COLOR[Math.max(1, Math.min(10, Math.round(s)))]}`})] : [])); }));
    esc.style.setProperty('--f', Math.min(13, 4 * fin / 1e6)); esc.classList.toggle('alta', 4 * fin / 1e6 > 12.6); $('.findice').textContent = dicho(redondo(fin));
    $('#ofrece').textContent = pc(x); r.setAttribute('aria-valuetext', `${pc(x)} cada mes`);
    $('.promesa .fallo').textContent = junto(x <= 1 ? `Un ${pc(x)} al mes es un ${p0(a)} al año: lo que paga hoy un CDT. Es una oferta normal. Aun así, comprueba que la entidad esté vigilada.` : x <= 1.5 ? `Es un ${p0(a)} al año, por encima de un CDT. Puede ser de verdad, pero entonces tiene riesgo: pregunta qué pasa si sale mal.` : x < maxMes * 100 ? `Es un ${p0(a)} al año. Nadie paga eso sin riesgo, y si te dicen «garantizado», desconfía.` : `Es un ${p0(a)} al año, y tu millón se volvería ${dicho(redondo(fin))}. La ley ni siquiera deja cobrar más del ${pct(cifra.usura, 1)} por un crédito de consumo. Quien dice que paga más, está repartiendo la plata de los que entran detrás de ti.`);
  }
  r.oninput = promete; promete();

  /* ---------- Las frases: se mandan al teléfono de la portada ---------- */
  ['Gano 2,5 millones y no me alcanza', 'Gasté 45 en mercado y 12 en taxi', 'Debo en tres tarjetas y no sé por dónde empezar', '¿Me alcanza para una moto de 9 millones?', '¿Cuánto me llega de un sueldo de 2,8 millones?', 'Quiero ahorrar 6 millones para diciembre', 'Me ofrecen 10 % mensual, ¿será verdad?', 'Me echaron, ¿cuánto me deben?'].forEach(t => $('.lineas').append(crea('li', {}, crea('button', {type: 'button', onclick: () => { $('#telefono').scrollIntoView({block: 'center'}); telefono.escribir(t); }}, t))));
})();
