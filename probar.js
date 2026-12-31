/* La página para probar al asistente. Usa el mismo motor y las mismas respuestas que el servidor de WhatsApp, y todo ocurre en el navegador. */
(() => {
  'use strict';
  const {$, crea, junto} = window.Pagina, P = window.PRUEBA, A = window[P.asistente], YO = A.nombre;
  const chat = window.Chat({A, hilo: $('.hilo'), sugiere: $('.sugiere'), estado: x => { $('.tapa span').textContent = x; }, oficio: P.oficio, otro: P.otro, alResponder: anota, alHablar: (voz, motivo) => chat.alHablar && chat.alHablar(voz, motivo)});

  /* Lo que el asistente va entendiendo de la conversación */
  function anota(estado) { const f = estado ? A.ficha(estado) : []; document.querySelectorAll('.sabe ul').forEach(u => { u.replaceChildren(...(f.length ? f : ['Todavía nada. Aparece aquí a medida que conversan.']).map(x => { const i = x.indexOf(': '); return i > 0 ? crea('li', {}, crea('b', {}, x.slice(0, i)), ' ' + x.slice(i + 2)) : crea('li', {}, x); })); }); }

  const lado = () => [
    crea('div', {class: 'temas'}, crea('h2', {}, 'Casos para empezar'), crea('ul', {}, ...P.casos.map(t => crea('li', {}, crea('button', {type: 'button', onclick: () => { cerrar(); chat.empezar(t); }}, junto(t)))))),
    crea('div', {class: 'sabe'}, crea('h2', {}, `Lo que ${YO} va anotando`), crea('ul', {}))
  ];
  const panel = $('.panel'), ver = $('.ver'), cerrar = () => { panel.hidden = true; ver.setAttribute('aria-expanded', 'false'); };
  $('.guia .lado').append(...lado()); panel.append(...lado()); anota(null);
  ver.onclick = () => { panel.hidden = !panel.hidden; ver.setAttribute('aria-expanded', String(!panel.hidden)); };
  const forma = $('form'), campo = $('form input[type=text]');
  forma.onsubmit = e => { e.preventDefault(); const t = campo.value.trim(); campo.value = ''; cerrar(); chat.decir(t); };
  $('.nuevo').onclick = () => { cerrar(); chat.empezar(); campo.focus(); };
  window.Prueba = chat; chat.empezar();
})();
