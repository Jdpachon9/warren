/* La conversación en vivo. La usan el teléfono de la portada y la página de prueba: el mismo motor que atiende por WhatsApp, corriendo en el
   navegador. Sin IA nada sale de aquí. Si se le conecta una IA, el modelo pone la voz y las reglas deciden. */
(() => {
  'use strict';
  const {crea, parrafos, quieto} = window.Pagina;
  /* A: el asistente. hilo: donde van los mensajes. sugiere: la fila de botones. estado(txt): lo que dice bajo el nombre. pausa: ms que se espera a que la persona termine de escribir */
  window.Chat = function ({A, hilo, sugiere, estado: rotulo = () => {}, oficio, pausa = 1200, otro, alHablar = () => {}, alResponder = () => {}}) {
    const V = window.Voz.crear(A), RAPIDO = new URLSearchParams(location.search).has('rapido') || quieto.matches;
    const wa = (window.CONTACTO || {}).whatsapp; // aquí no hay nadie más atendiendo: quien pide una persona sigue por WhatsApp, si ya hay número
    let estado = null, cola = [], turno = 0, ocupada = false, reloj = 0, ia = null; // ia: (texto, mas) => Promise<string|null>
    const espera = ms => new Promise(ok => setTimeout(ok, RAPIDO ? 0 : ms));
    let alFinal = true; const abajo = n => { const largo = !!n && n.offsetHeight > hilo.clientHeight - 40; alFinal = !largo; hilo.scrollTo({top: largo ? n.offsetTop - 14 : hilo.scrollHeight, behavior: RAPIDO ? 'auto' : 'smooth'}); };
    const pon = e => { const p = hilo.querySelector('.puntea'); p ? p.before(e) : hilo.append(e); abajo(e); return e; };
    const escribiendo = si => { const p = hilo.querySelector('.puntea'); if (si && !p) { hilo.append(crea('div', {class: 'el puntea', 'aria-hidden': 'true'}, crea('i'), crea('i'), crea('i'))); abajo(); } else if (!si && p) p.remove(); rotulo(si ? 'escribiendo…' : oficio); };
    async function copia(b, texto, cuerpo) { try { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado'; } catch (_) { const r = document.createRange(); r.selectNodeContents(cuerpo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Seleccionado: cópialo'; } setTimeout(() => { b.textContent = 'Copiar'; }, 2600); }
    function globo(x) {
      const cuerpo = crea('div', {class: 'cuerpo'}, parrafos(x.texto)), g = crea('div', {class: 'el' + (x.literal ? ' carta' : '')}, cuerpo);
      if (x.copia) { const b = crea('button', {type: 'button', class: 'copia', onclick: () => copia(b, x.texto, cuerpo)}, 'Copiar'); g.append(b); } return g;
    }
    function chips(l) { if (!sugiere) return; sugiere.replaceChildren(...(l || []).map(t => crea('button', {type: 'button', onclick: () => { sugiere.replaceChildren(); decir(t, null, 0); }}, t))); sugiere.scrollLeft = 0; sugiere.hidden = !(l && l.length); if (alFinal && !sugiere.hidden) abajo(); } // los botones le quitan alto al hilo: el último mensaje no debe quedar tapado
    function decir(t, imagen, ms) {
      t = String(t || '').trim(); if (!t && !imagen) return; chips([]);
      pon(crea('div', {class: 'yo'}, imagen ? crea('img', {src: imagen, alt: 'Foto que mandaste'}) : t)); if (t) cola.push(t);
      clearTimeout(reloj); reloj = setTimeout(atender, RAPIDO ? 0 : ms == null ? pausa : ms); // la gente escribe por partes: se espera a que termine
    }
    const nota = (...h) => pon(crea('div', {class: 'nota'}, ...h));
    async function atender() {
      if (ocupada || !cola.length) return;
      ocupada = true; const mio = turno, texto = cola.join('\n'); cola = []; escribiendo(true);
      const saludo = !estado && texto === 'Hola'; // el saludo sale sin IA, para no pedir permiso antes de que la persona escriba
      let p = V.turno(estado, texto, {ia: !!ia && !saludo, fotos: !!(ia && ia.fotos), ahora: Date.now(), equipo: false}), larga = p.listo;
      while (!p.listo) { const dijo = await ia(p.llamada.sistema + '\n\n' + p.llamada.usuario); if (mio !== turno) return; p = V.seguir(p.paso, dijo); }
      if (ia && !saludo) alHablar(p.voz, p.motivo);
      const antes = estado; estado = p.acciones.some(a => a.a === 'borrar') ? null : p.estado; alResponder(estado);
      for (const [i, x] of p.respuestas.entries()) {
        if (i && cola.length && !x.fijo && !x.literal) continue; // si la persona ya escribió otra cosa, no se le insiste con lo anterior
        if (i || larga) { await espera(Math.min(1900, (i ? 380 : 450) + x.texto.length * 5)); if (mio !== turno) return; } pon(globo(x));
      }
      escribiendo(false);
      for (const a of p.acciones) {
        if (a.a === 'sola' && wa) nota(crea('p', {}, crea('a', {href: `https://wa.me/${wa}`, target: '_blank', rel: 'noopener'}, 'Escribir por WhatsApp')));
        if (a.a === 'remite' && otro) nota(crea('p', {}, otro.url ? crea('a', {href: otro.url, target: '_blank', rel: 'noopener'}, `Abrir el chat de ${otro.nombre}`) : `${otro.nombre} atiende en su propio chat.`));
      }
      if (!cola.length) chips(p.chips); ocupada = false; hilo.dataset.lista = String(+(hilo.dataset.lista || 0) + 1); if (cola.length) atender();
    }
    function empezar(primero) { turno++; clearTimeout(reloj); estado = null; cola = []; ocupada = false; hilo.textContent = ''; escribiendo(false); chips([]); decir(primero || 'Hola', null, 0); }
    function parar() { turno++; clearTimeout(reloj); cola = []; ocupada = false; escribiendo(false); chips([]); }
    async function foto(f, pide, noLeo) { // solo con IA: la lee y sigue la conversación con lo que diga
      const url = URL.createObjectURL(f); decir('', url); clearTimeout(reloj); escribiendo(true); const mio = turno, r = await ia(pide, {images: [f]}); if (mio !== turno) return;
      if (r && !/^\W*nada\W*$/i.test(r.trim())) { cola.push(r.trim()); return atender(); } escribiendo(false); pon(globo({texto: noLeo}));
    }
    return {decir, empezar, parar, foto, voz: f => { ia = f; }, get estado() { return estado; }};
  };

  /* Trae el motor solo cuando alguien va a conversar */
  window.Chat.carga = (q, base = '') => { const l = ['motor/texto', 'motor/fechas', 'motor/trato', 'motor/usted', 'motor/charla'].concat({violeta: ['cifras', 'saber', 'temas', 'temas2', 'siniestros', 'violeta'], warren: ['cifras', 'cuentas', 'saber', 'temas', 'temas2', 'libro', 'warren']}[q].map(x => `${q}/${x}`), 'motor/voz'), hay = new Set([...document.scripts].map(s => s.getAttribute('src'))); return l.map(x => `${base}${x}.js`).filter(x => !hay.has(x)).reduce((p, src) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve()); };
})();
