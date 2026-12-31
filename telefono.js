/* El teléfono de la portada. Reproduce conversaciones grabadas con las respuestas reales del asistente (datos/muestras.js) y, si alguien
   escribe en la caja, contesta el asistente de verdad (chat.js). En la escena se enciende el objeto del que se habla. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const crea = (tag, atr = {}, ...hijos) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(atr)) k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v != null && e.setAttribute(k, v); e.append(...hijos.flat().filter(h => h != null)); return e; };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const junto = t => t.replace(/(\d) (%|mil|mill\S+|cc|meses|años|días|UVT)/g, '$1\u00a0$2').replace(/\$ (?=\d)/g, '$\u00a0'); // una cifra no se separa de su unidad
  function parrafos(texto) { // párrafos, listas con viñeta y listas numeradas
    return texto.split('\n\n').flatMap(bloque => { const p = []; for (const l of bloque.split('\n')) { const m = l.match(/^(•|\d+\.) (.*)/), u = p[p.length - 1]; if (m) { const n = m[1] !== '•', li = crea('li', {}, junto(m[2])); u && u.tagName === (n ? 'OL' : 'UL') ? u.append(li) : p.push(crea(n ? 'ol' : 'ul', {}, li)); } else if (u && u.tagName === 'P') u.append(crea('br'), junto(l)); else p.push(crea('p', {}, junto(l))); } return p; });
  }
  const globo = x => crea('div', {class: 'el' + (x.carta ? ' carta' : '')}, parrafos(typeof x === 'string' ? x : x.fijo || x.carta));

  /* casos: [[clave, nombre, [izquierda, arriba, ancho, alto] del objeto], …]; recortes: dónde va la imagen de cada uno, en % */
  function montar({casos, recortes, charlas, primero, sizes, asistente, objeto}) {
    const lienzo = $('.lienzo'), base = $('.base', lienzo), todos = $('.todos', lienzo), lista = $('.casos'), hilo = $('.hilo'), escribe = $('.escribe'), saltar = $('.saltar'), tel = $('#telefono'), forma = $('form', tel), campo = $('input', forma), sugiere = $('.sugiere', tel), rotulo = $('.tapa span', tel), oficio = rotulo.textContent;
    let turno = 0, prisa = false, visible = true, actual = null, vivo = null;
    const img = k => $(`.luz[data-luz=${k}]`) || (() => { const [x, y, w, h] = recortes[k], i = crea('img', {class: 'luz', 'data-luz': k, alt: '', decoding: 'async', sizes: sizes(w), srcset: `imagenes/escena-${k}-1400.webp ${Math.round(14 * w)}w, imagenes/escena-${k}-2400.webp ${Math.round(24 * w)}w`, src: `imagenes/escena-${k}-1400.webp`, style: `left:${x}%;top:${y}%;width:${w}%;height:${h}%`}); lienzo.insertBefore(i, $('.punto', lienzo)); return i; })();
    const trae = i => i.decode ? i.decode().catch(() => {}) : Promise.resolve();
    const fondo = () => { if (!base.src) { base.sizes = todos.sizes; base.srcset = 'imagenes/escena-base-1400.webp 1400w, imagenes/escena-base-2400.webp 2400w'; base.src = 'imagenes/escena-base-1400.webp'; } return base; };
    function encender(k, escogio) { // al abrir se ve toda la escena; al escoger un caso, solo su objeto queda encendido
      if (escogio || lienzo.classList.contains('uno')) { const i = img(k); Promise.all([trae(i), trae(fondo())]).then(() => { if (actual === k) { $$('.luz', lienzo).forEach(x => x.classList.toggle('si', x === i)); lienzo.classList.add('uno'); } }); }
      const c = casos.find(x => x[0] === k)[2]; lienzo.style.setProperty('--ox', (c[0] + c[2] / 2) / 100); lienzo.style.setProperty('--or', (c[0] + c[2]) / 100);
    }
    const espera = (ms, mio) => new Promise(ok => { let queda = ms, antes = performance.now(); const paso = ahora => { if (mio !== turno || prisa) return ok(); if (visible && !document.hidden) queda -= Math.min(100, ahora - antes); antes = ahora; queda <= 0 ? ok() : requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
    function pon(n) { hilo.append(n); const alto = hilo.clientHeight, tope = n.offsetHeight > alto - 40 ? n.offsetTop - 14 : hilo.scrollHeight; hilo.scrollTo({top: tope, behavior: prisa || quieto.matches ? 'auto' : 'smooth'}); return n; } // un mensaje largo se lee desde el principio
    async function contar(k, deUna, escogio) {
      if (vivo) { vivo.parar(); vivo = null; } const mio = ++turno, sigue = () => mio === turno; actual = k; prisa = !!deUna || quieto.matches; hilo.textContent = ''; escribe.textContent = ''; saltar.textContent = 'Ver completa';
      $$('button', lista).forEach(b => b.setAttribute('aria-pressed', b.dataset.caso === k)); encender(k, escogio); const t = charlas[k]; await espera(650, mio);
      for (let i = 0; i < t.length && sigue(); i++) {
        for (let n = 1; n <= t[i].yo.length && sigue() && !prisa; n++) { escribe.textContent = t[i].yo.slice(0, n); await espera(t[i].yo.length > 45 ? 16 : 26, mio); }
        await espera(240, mio); if (!sigue()) return; escribe.textContent = ''; pon(crea('div', {class: 'yo'}, t[i].yo));
        for (const r of t[i].el) {
          const n = (typeof r === 'string' ? r : r.fijo || r.carta).length; await espera(300, mio); if (!sigue()) return;
          const p = prisa ? null : pon(crea('div', {class: 'el puntea', 'aria-hidden': 'true'}, crea('i'), crea('i'), crea('i'))); await espera(Math.min(1200, 480 + n * 2), mio); if (!sigue()) return;
          if (p) p.remove(); pon(globo(r)); await espera(Math.min(3000, 420 + n * 8), mio);
        }
      }
      if (sigue()) { saltar.textContent = 'Repetir'; if (prisa) hilo.scrollTo({top: hilo.scrollHeight}); }
    }
    for (const [k, nombre, [x, y, w, h]] of casos) {
      const ir = () => contar(k, false, true); lista.append(crea('button', {type: 'button', 'data-caso': k, 'aria-pressed': 'false', onclick: ir}, nombre));
      lienzo.append(crea('button', {type: 'button', class: 'punto', tabindex: '-1', style: `left:${x}%;top:${y}%;width:${w}%;height:${h}%`, 'aria-label': `Ver la conversación: ${nombre}`, onclick: ir}));
    }
    /* En vivo: al tocar la caja se detiene la muestra; al enviar, contesta el asistente */
    const detener = () => { if (vivo) return; turno++; escribe.textContent = ''; $$('.puntea', hilo).forEach(p => p.remove()); saltar.textContent = 'Repetir'; };
    const traer = () => window.Chat.carga(asistente);
    campo.addEventListener('focus', () => { detener(); traer().catch(() => {}); });
    async function escribir(t) {
      detener();
      if (!vivo) {
        const mio = turno; try { await traer(); } catch (_) { hilo.textContent = ''; pon(globo('No pude cargar el chat. Revisa tu conexión y vuelve a intentarlo.')); return; } if (mio !== turno) return;
        hilo.textContent = ''; $$('button', lista).forEach(b => b.setAttribute('aria-pressed', 'false')); saltar.textContent = 'Empezar de nuevo';
        vivo = window.Chat({A: window[asistente[0].toUpperCase() + asistente.slice(1)], hilo, sugiere, oficio, pausa: 700, estado: x => { rotulo.textContent = x; }, alResponder: st => { const k = st && objeto && objeto(st); if (k && k !== actual) { actual = k; encender(k, true); } }});
      }
      vivo.decir(t);
    }
    forma.onsubmit = e => { e.preventDefault(); const t = campo.value.trim(); if (!t) return campo.focus(); campo.value = ''; escribir(t); };
    saltar.onclick = () => { if (vivo) { hilo.textContent = ''; vivo.empezar(); campo.focus(); } else if (saltar.textContent === 'Repetir') contar(actual); else prisa = true; };
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }, {threshold: .15}).observe(tel);
    contar(primero, new URLSearchParams(location.search).has('fijo'));
    addEventListener('load', () => setTimeout(() => { fondo(); casos.forEach(c => img(c[0])); }, 1200)); // el resto de la escena se trae cuando ya no estorba
    return {contar, escribir};
  }

  /* Los botones de contacto: mientras no haya número, se ofrece el chat de la página */
  function contacto() {
    const c = window.CONTACTO || {}, wa = t => `https://wa.me/${c.whatsapp}${t ? `?text=${encodeURIComponent(t)}` : ''}`;
    $$('[data-accion]').forEach(a => { if (c.whatsapp) { a.href = wa(a.dataset.texto); a.textContent = a.dataset.wa || 'Escribir por WhatsApp'; a.target = '_blank'; a.rel = 'noopener'; } else if (c.probar) { a.href = c.probar; if (/^https?:/.test(c.probar)) { a.target = '_blank'; a.rel = 'noopener'; } } else a.hidden = true; });
    $$('[data-probar]').forEach(a => { if (!c.probar || !c.whatsapp) return a.hidden = true; a.href = c.probar; });
    const o = $('[data-otros]'); if (o) { const l = [['instagram', 'Instagram'], ['messenger', 'Messenger']].filter(([k]) => c[k]); if (l.length) { o.hidden = false; o.append('También en ', ...l.flatMap(([k, n], i) => [i ? ' y ' : '', crea('a', {href: c[k], target: '_blank', rel: 'noopener'}, n)])); } }
    $$('[data-pronto]').forEach(p => { p.hidden = !!c.whatsapp; });
    const canal = !!(c.whatsapp || c.instagram || c.messenger); $$('[data-equipo]').forEach(e => { e.hidden = !canal; }); // lo que solo es cierto cuando hay un canal abierto
  }
  window.Pagina = {$, $$, crea, quieto, junto, parrafos, globo, montar, contacto};
})();
