/* La página de Warren: el estado del mes, el orden de las deudas, el costo de comprar a cuotas y lo que vale una promesa */
(() => {
  'use strict';
  const {$, $$, crea, traza, junto, alAncho, contacto, menu} = window.Pagina, X = window.Texto, Q = window.Cuentas, {pesos, dicho, redondo, pct} = X, AHORA = Date.now(), cifra = window.CifrasFinanzas.de(AHORA);
  const p0 = x => pct(x, 0), p1 = x => pct(x, 1), limpio = v => pesos(v).replace(/^-?\$\s?/, ''), mil = v => (v < 0 ? '−' : '') + limpio(Math.abs(v)), num = i => +i.value.replace(/[^\d]/g, '') || 0, mayus = t => t[0].toUpperCase() + t.slice(1);
  const enPesos = i => { const v = i.value.replace(/[^\d]/g, '').slice(0, 9); i.value = v ? limpio(+v) : ''; };
  contacto(); menu();

  /* ---------- El estado del mes. Al abrir muestra un ejemplo; al escribir, lo prepara el mismo Warren del chat ---------- */
  const NOMBRE = {vivienda: 'Vivienda', servicios: 'Servicios públicos', mercado: 'Mercado', transporte: 'Transporte', salud: 'Salud', educacion: 'Educación', familia: 'Familia', deudas: 'Deudas', gustos: 'Salidas y gustos', ahorro: 'Ahorro', otros: 'Otros gastos'};
  const hoja = $('.estado__hoja'), frase = $('#frase');
  function muestra({ingreso, items, consejos, aviso, ejemplo}) {
    const g = {}; for (const x of items) (g[x.k] = g[x.k] || {v: 0, de: []}).v += x.v, g[x.k].de.push(x.de);
    const l = Object.entries(g).sort((a, b) => b[1].v - a[1].v), sale = l.reduce((a, [, x]) => a + x.v, 0), queda = ingreso - sale, tope = Math.max(...l.map(([, x]) => x.v), 1), fila = (c, ...x) => crea('tr', {class: c}, ...x);
    hoja.replaceChildren(crea('h2', {}, ejemplo ? 'Un mes de ejemplo' : 'Su mes'), crea('table', {}, crea('tbody', {},
      fila('entra', crea('th', {scope: 'row'}, 'Ingresos'), crea('td', {class: 'barrita'}), crea('td', {class: 'pc'}), crea('td', {}, mil(ingreso))),
      ...l.map(([k, x]) => fila('gasto', crea('th', {scope: 'row'}, x.de.length === 1 && x.de[0] ? mayus(x.de[0]) : NOMBRE[k] || 'Otros'), crea('td', {class: 'barrita'}, crea('i', {style: `width:${x.v / tope * 100}%`})), crea('td', {class: 'pc'}, junto(p0(x.v / ingreso))), crea('td', {}, mil(x.v)))),
      fila('queda' + (queda < 0 ? ' falta' : ''), crea('th', {scope: 'row'}, queda < 0 ? 'Le falta' : 'Le queda'), crea('td', {class: 'barrita'}), crea('td', {class: 'pc'}), crea('td', {}, mil(Math.abs(queda)))))),
    crea('div', {class: 'consejo'}, crea('h3', {}, aviso ? 'Para completarlo' : 'Lo que recomienda Warren'), aviso ? crea('p', {}, junto(aviso)) : crea('ol', {}, ...consejos.map(c => crea('li', {}, junto(c))))));
  }
  muestra(window.MES);
  const quita = t => t.replace(/^\d+\. /, '');
  async function ordena(t) {
    const b = $('.estado__frase button'), antes = b.textContent; b.disabled = true; b.textContent = 'Ordenando…';
    try {
      await window.Chat.carga('warren'); const W = window.Warren, r = W.responder(W.nuevo(), t, {ahora: Date.now(), equipo: false}), d = r.estado && r.estado.d || {}, dice = r.respuestas.map(x => x.texto);
      if (r.estado.tema !== 'mes' || !d.ingreso || !(d.items || []).length) return dudo(!d.ingreso ? 'Escriba también cuánto le entra al mes. Por ejemplo: «Gano 2 millones, arriendo 700, mercado 400».' : 'Escriba también en qué se le va. Por ejemplo: «arriendo 700, mercado 400, buses 150».');
      const pasos = dice.find(x => /^\d\. /m.test(x)), falta = dice.find(x => /falta/i.test(x) && x.includes('¿'));
      muestra({ingreso: d.ingreso, items: d.items, consejos: pasos ? pasos.split('\n').filter(x => /^\d\. /.test(x)).map(quita) : [], aviso: pasos ? '' : falta || 'Agregue los gastos que falten para completar la recomendación.'});
    } catch (_) { dudo('No fue posible cargar el asistente. Revise su conexión e intente de nuevo.'); } finally { b.disabled = false; b.textContent = antes; }
  }
  const dudo = t => hoja.replaceChildren(crea('h2', {}, 'Falta un dato'), crea('div', {class: 'consejo'}, crea('p', {}, t)));
  $('.estado__frase').onsubmit = e => { e.preventDefault(); const t = frase.value.trim(); if (t) ordena(t); else frase.focus(); };
  const crece = () => { frase.style.height = 'auto'; frase.style.height = `${frase.scrollHeight + frase.offsetHeight - frase.clientHeight}px`; }; frase.addEventListener('input', crece); alAncho(frase, crece); document.fonts.ready.then(crece); // la casilla muestra la frase completa
  const prepara = () => window.Chat.carga('warren').catch(() => {}); frase.addEventListener('focus', prepara, {once: true}); addEventListener('load', () => setTimeout(prepara, 1500)); // el asistente queda listo antes de que lo usen
  frase.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('.estado__frase').requestSubmit(); } };

  /* ---------- Las deudas: el mismo plan que calcula en el chat ---------- */
  const DEUDAS = [['Tarjeta', 4e6, 28, 2e5], ['Préstamo', 6e6, 22, 32e4]], cuerpo = $('.saldos tbody'), extra = $('#adicional'), lienzo = $('.grafica__lienzo');
  const casilla = (v, rotulo, signo) => { const i = crea('input', {inputmode: 'numeric', autocomplete: 'off', 'aria-label': rotulo, value: signo ? v : limpio(v)}); i.oninput = () => { if (signo) i.value = i.value.replace(/[^\d,]/g, '').slice(0, 5); else enPesos(i); calcula(); }; return signo ? crea('span', {class: 'con-signo'}, i, crea('i', {}, '%')) : i; };
  DEUDAS.forEach(([n, s, t, c]) => cuerpo.append(crea('tr', {}, crea('td', {}, n), crea('td', {}, casilla(s, `Saldo: ${n}`)), crea('td', {}, casilla(t, `Tasa anual: ${n}`, true)), crea('td', {}, casilla(c, `Cuota: ${n}`)))));
  const lee = () => $$('tr', cuerpo).map(tr => { const [s, t, c] = $$('input', tr); return {saldo: num(s), mv: Q.mvDe((+t.value.replace(',', '.') || 0) / 100), cuota: num(c)}; }).filter(d => d.saldo);
  $('.saldos').onsubmit = e => e.preventDefault(); // las cuentas se hacen aquí mismo, al escribir
  function serie(deudas, mas, ordenado) { // el saldo total al final de cada mes
    const l = deudas.map(d => ({s: d.saldo, mv: d.mv, c: d.cuota})), S = [l.reduce((a, d) => a + d.s, 0)], tot = l.reduce((a, d) => a + d.c, 0) + mas;
    for (let m = 0; m < 240 && l.some(d => d.s > .5); m++) { let bolsa = tot; for (const d of l) d.s *= 1 + d.mv; for (const d of l) { const p = Math.min(d.s, d.c, ordenado ? bolsa : Infinity); d.s -= p; bolsa -= p; } if (ordenado) for (const d of [...l].sort((a, b) => b.mv - a.mv || a.s - b.s)) { const p = Math.min(d.s, bolsa); d.s -= p; bolsa -= p; } S.push(l.reduce((a, d) => a + d.s, 0)); }
    return S;
  }
  const plazo = m => { const a = Math.floor(m / 12), r = m % 12; return m < 24 ? `${m} ${m === 1 ? 'mes' : 'meses'}` : `${a} años${r ? ` y ${r} ${r === 1 ? 'mes' : 'meses'}` : ''}`; };
  function calcula() {
    const D = lee(), mas = +extra.value, cifras = $('.cifras'); $('#cuanto').textContent = pesos(mas); extra.setAttribute('aria-valuetext', pesos(mas));
    const ahogada = D.find(d => d.cuota <= d.saldo * d.mv); if (!D.length || ahogada) { lienzo.replaceChildren(); return cifras.replaceChildren(crea('p', {class: 'aviso'}, !D.length ? 'Escriba el saldo, la tasa y la cuota de sus deudas.' : 'Una de las cuotas no alcanza a cubrir los intereses del mes: así, esa deuda nunca termina. Suba la cuota para ver el plan.')); }
    const hoy = Q.plan(D, 0, 'nada'), con = Q.plan(D, mas, 'cara'), a = serie(D, 0, false), b = serie(D, mas, true); dibuja(a, b);
    cifras.replaceChildren(...[['Como va hoy', plazo(hoy.meses)], ['Con el plan', plazo(con.meses), 1], ['Intereses hoy', pesos(Math.round(hoy.intereses))], ['Intereses que ahorra', pesos(Math.max(0, Math.round(hoy.intereses - con.intereses))), 1]].map(([t, v, g]) => crea('p', g ? {class: 'gana'} : {}, crea('b', {}, junto(v)), t)));
  }
  let ultimo = null;
  function dibuja(a, b) {
    ultimo = [a, b]; const W = lienzo.clientWidth || 640, H = Math.max(280, Math.min(400, W * .6)), ml = 34, mr = 14, mt = 34, mb = 38, N = Math.max(a.length, b.length) - 1, techo = a[0] * 1.06, paso = [5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7].find(p => techo / p <= 6) || 1e8, x = m => ml + (W - ml - mr) * m / N, y = v => H - mb - (H - mt - mb) * v / techo;
    const g = []; for (let v = 0; v <= techo; v += paso) g.push(traza('line', {x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: v ? '#dfe5eb' : '#7d8b99'}), traza('text', {x: ml - 10, y: y(v) + 4.5, 'text-anchor': 'end', fill: '#53606e'}, String(v / 1e6).replace('.', ',')));
    const cada = N > 60 ? 24 : N > 30 ? 12 : 6; for (let m = 0; m <= N; m += cada) g.push(traza('text', {x: x(m), y: H - mb + 24, 'text-anchor': m ? 'middle' : 'start', fill: '#53606e'}, m ? `${m}` : 'hoy'));
    const ruta = s => s.map((v, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)} ${y(v).toFixed(1)}`).join(''), punta = (s, c) => traza('circle', {cx: x(s.length - 1), cy: y(0), r: 6, fill: c, stroke: '#fff', 'stroke-width': 2}), nombre = (s, c, t, lado) => { const m = Math.round((s.length - 1) * (lado > 0 ? .5 : .42)); return traza('text', {x: x(m) + lado * 14, y: y(s[m]) + (lado > 0 ? -8 : 16), 'text-anchor': lado > 0 ? 'start' : 'end', fill: c, 'font-weight': 700, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke'}, t); };
    lienzo.replaceChildren(traza('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Saldo de las deudas mes a mes: como va hoy termina en ${plazo(a.length - 1)}, y con el plan, en ${plazo(b.length - 1)}`}, traza('text', {x: 0, y: 10, fill: '#53606e'}, 'Lo que debe, en millones de pesos, según los meses'), ...g,
      traza('path', {d: `${ruta(a)}L${b.map((v, m) => [x(m).toFixed(1), y(v).toFixed(1)].join(' ')).reverse().join('L')}Z`, fill: '#dde8f3'}), traza('path', {d: ruta(a), fill: 'none', stroke: '#7d8b99', 'stroke-width': 2.5}), traza('path', {d: ruta(b), fill: 'none', stroke: '#17406d', 'stroke-width': 3.5}), punta(a, '#53606e'), punta(b, '#17406d'), nombre(a, '#53606e', 'Como va hoy', 1), nombre(b, '#17406d', 'Con el plan', -1)));
  }
  extra.oninput = calcula; alAncho(lienzo, () => ultimo && dibuja(...ultimo)); calcula();

  /* ---------- Las compras a cuotas, a la tasa máxima legal ---------- */
  const mv = Q.mvDe(cifra.usura), precio = $('#precio'), filas = $('.plazos tbody'), PLAZOS = [1, 6, 12, 24, 36, 48]; $('[data-mes-usura]').textContent = `${cifra.usuraMes}: ${pct(cifra.usura, 2)} anual`;
  function financia() {
    const v = num(precio), tope = Q.cuota(v, mv, 48) * 48; if (!v) { filas.replaceChildren(); $('.cuotas .conclusion').textContent = 'Escriba el valor de la compra.'; return; }
    filas.replaceChildren(...PLAZOS.map(m => { const c = m === 1 ? v : Q.cuota(v, mv, m), t = c * m, i = t - v; return crea('tr', {}, crea('th', {scope: 'row'}, m === 1 ? 'Una cuota' : junto(`${m} cuotas`)), crea('td', {}, pesos(Math.round(c))), crea('td', {class: i ? 'interes' : ''}, i ? pesos(Math.round(i)) : 'Sin intereses'), crea('td', {class: 'total'}, pesos(Math.round(t))), crea('td', {class: 'solo-ancho', 'aria-hidden': 'true'}, crea('span', {class: 'reparto'}, crea('i', {style: `width:${v / tope * 100}%`}), crea('i', {style: `width:${i / tope * 100}%`})))); }));
    const c36 = Q.cuota(v, mv, 36), i36 = c36 * 36 - v; $('.cuotas .conclusion').textContent = junto(`A 36 cuotas paga ${p0(i36 / v)} más de lo que vale. Si puede esperar y guarda esos mismos ${pesos(redondo(c36))} al mes, reúne el precio completo en ${Math.ceil(v / c36)} meses.`);
  }
  precio.oninput = () => { enPesos(precio); financia(); }; financia();

  /* ---------- Las ofertas: todo en tasa anual ---------- */
  const oferta = $('#oferta'), tasas = $('.tasas'), pc = x => `${String(x).replace('.', ',')} %`;
  function promete() {
    const x = +oferta.value, a = Q.eaDe(x / 100), tope = Math.max(a, cifra.usura) * 1.02, normal = a <= cifra.cdt * 1.15, l = [['Inflación', `DANE, ${cifra.inflacionMes}`, cifra.inflacion], ['CDT a un año', `Promedio, ${cifra.cdtMes}`, cifra.cdt], ['Tasa máxima legal de un crédito', `Superintendencia Financiera, ${cifra.usuraMes}`, cifra.usura], ['Lo que le ofrecen', `${pc(x)} mensual, llevado a un año`, a, normal ? 'normal' : 'le-ofrecen']];
    $('#ofrece').textContent = $('#ofrecen').textContent = junto(pc(x)); oferta.setAttribute('aria-valuetext', `${pc(x)} mensual, ${p0(a)} anual`);
    tasas.replaceChildren(...l.map(([n, s, v, c]) => crea('div', {class: c || ''}, crea('dt', {}, n, crea('small', {}, junto(s))), crea('dd', {}, crea('i', {style: `width:calc((100% - 5.2em) * ${(v / tope).toFixed(4)})`}), junto(v > 1 ? p0(v) : p1(v))))));
    $('.ofertas .conclusion').textContent = junto(normal ? `Un ${pc(x)} mensual equivale a ${p1(a)} al año, cerca de lo que paga hoy un CDT. Es una oferta normal. Aun así, compruebe que la entidad esté vigilada.` : a < cifra.usura ? `Un ${pc(x)} mensual equivale a ${p1(a)} al año. Una ganancia así existe, pero con riesgo de perder. Si se la garantizan, desconfíe.` : `Un ${pc(x)} mensual equivale a ${p0(a)} al año. La ley ni siquiera permite cobrar más de ${p1(cifra.usura)} por un crédito de consumo. Quien promete más suele pagar con el dinero de los que llegan después.`);
  }
  oferta.oninput = promete; promete();

  /* ---------- Las cifras oficiales, con su fecha ---------- */
  const A = cifra.ano, DECRETO = {2026: ['Vigente hasta el 31 de diciembre', 'Vigente hasta el 31 de diciembre', 'Resolución DIAN 000238 de 2025'], 2027: ['Decreto 1985 de 2026', 'Decreto 1986 de 2026', 'Resolución DIAN 000045 de 2026']}[A];
  $('.oficiales tbody').append(...[[`Salario mínimo ${A}`, pesos(cifra.smmlv), DECRETO[0]], [`Auxilio de transporte ${A}`, pesos(cifra.aux), DECRETO[1]], [`UVT ${A}`, pesos(cifra.uvt), DECRETO[2]], ['Tasa máxima de consumo', pct(cifra.usura, 2), `Superintendencia Financiera, ${cifra.usuraMes}`], ['Inflación anual', pct(cifra.inflacion, 2), `DANE, ${cifra.inflacionMes}`], ['CDT a un año, promedio', pct(cifra.cdt, 2), `Banco de la República, ${cifra.cdtMes}`], ['Tasa de intervención', pct(cifra.banrep, 2), `Banco de la República, ${cifra.cdtMes}`]].map(([n, v, f]) => crea('tr', {}, crea('th', {scope: 'row'}, n), crea('td', {}, junto(v)), crea('td', {}, junto(f)))));
})();
