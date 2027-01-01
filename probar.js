/* La página del chat. Usa el mismo motor y las mismas respuestas que el servidor de WhatsApp, y todo ocurre en el navegador. */
(() => {
  'use strict';
  const {$, $$, crea, junto, recoge} = window.Pagina, P = window.PRUEBA, A = window[P.asistente], YO = A.nombre;
  const chat = window.Chat({A, hilo: $('.hilo'), sugiere: $('.sugiere'), estado: x => { $('.quien p span').textContent = x; }, oficio: matchMedia('(max-width: 520px)').matches ? P.corto : P.oficio, otro: P.otro, alResponder: anota, alHablar: (voz, motivo) => chat.alHablar && chat.alHablar(voz, motivo)});

  /* Las notas al margen: lo que el asistente va entendiendo del caso */
  const deUsted = t => window.Usted.convierte(t), mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  function anota(estado) { const f = (estado ? A.ficha(estado) : []).map(x => estado.yo.trato === 'usted' ? deUsted(x) : x); $$('.notas ul').forEach(u => { u.replaceChildren(...f.map(x => { const i = x.indexOf(': '); return i > 0 ? crea('li', {}, crea('b', {}, x.slice(0, i)), junto(mayus(x.slice(i + 2)))) : crea('li', {}, junto(mayus(x))); })); }); $$('.notas .vacio').forEach(p => { p.hidden = !!f.length; }); }

  const panel = $('.panel'), ver = $('.ver'), pon = si => { panel.hidden = !si; ver.setAttribute('aria-expanded', String(si)); }, cerrar = () => pon(false);
  const casos = () => crea('ul', {}, ...P.casos.map(t => crea('li', {}, crea('button', {type: 'button', onclick: () => { cerrar(); chat.empezar(t); }}, junto(t)))));
  $$('.casos').forEach(d => d.append(casos())); anota(null);
  ver.onclick = () => pon(panel.hidden); addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  const forma = $('form'), campo = $('form input[type=text]');
  forma.onsubmit = e => { e.preventDefault(); const t = campo.value.trim(); campo.value = ''; cerrar(); chat.decir(t); };
  $$('.nueva').forEach(b => { b.onclick = () => { cerrar(); chat.empezar(); campo.focus(); }; });
  /* La consulta llega de la portada, o de un enlace que abre un caso: probar/#choque */
  const k = location.hash.slice(1), enlace = {}.hasOwnProperty.call(P.enlaces, k) ? P.enlaces[k] : null; if (enlace) history.replaceState(null, '', location.pathname);
  window.Prueba = chat; chat.empezar(recoge() || enlace);
})();
