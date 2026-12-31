/* Lo que comparten la página y el chat: atajos para armar el documento, la forma de escribir las cifras, los canales de contacto y
   la caja que lleva la primera consulta de la portada al chat. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const crea = (tag, atr = {}, ...hijos) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(atr)) k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v != null && e.setAttribute(k, v); e.append(...hijos.flat().filter(h => h != null)); return e; };
  const NS = 'http://www.w3.org/2000/svg', traza = (tag, atr = {}, ...hijos) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(atr)) if (v != null) e.setAttribute(k, v); e.append(...hijos.flat().filter(h => h != null)); return e; };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const junto = t => t.replace(/(\d) (%|mil|mill\S+|cc|meses|años|días|UVT|cuotas)/g, '$1\u00a0$2').replace(/\$ (?=\d)/g, '$\u00a0').replace(/\b(art[íi]culos?|decreto|ley|n\.º) (?=\d)/gi, '$1\u00a0'); // una cifra no se separa de su unidad
  function parrafos(texto) { // párrafos, listas con viñeta y listas numeradas
    return texto.split('\n\n').flatMap(bloque => { const p = []; for (const l of bloque.split('\n')) { const m = l.match(/^(•|\d+\.) (.*)/), u = p[p.length - 1]; if (m) { const n = m[1] !== '•', li = crea('li', {}, junto(m[2])); u && u.tagName === (n ? 'OL' : 'UL') ? u.append(li) : p.push(crea(n ? 'ol' : 'ul', {}, li)); } else if (u && u.tagName === 'P') u.append(crea('br'), junto(l)); else p.push(crea('p', {}, junto(l))); } return p; });
  }

  /* Grupos de opciones: una sola queda marcada */
  function opciones(donde, lista, alEscoger, primera) {
    const pon = k => { $$('button', donde).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); alEscoger(k); };
    donde.replaceChildren(...lista.map(([k, n]) => crea('button', {type: 'button', 'data-k': k, onclick: () => pon(k)}, n))); pon(primera || lista[0][0]); return pon;
  }

  /* Vuelve a dibujar cuando cambia el ancho, para que la letra de las gráficas conserve su tamaño */
  const alAncho = (e, f) => { let w = 0; new ResizeObserver(() => { if (e.clientWidth && e.clientWidth !== w) { w = e.clientWidth; f(w); } }).observe(e); };

  /* Copiar un texto. Si el navegador no lo permite, queda seleccionado */
  async function copiar(boton, texto, cuerpo) {
    const antes = boton.dataset.antes || (boton.dataset.antes = boton.textContent);
    try { await navigator.clipboard.writeText(texto); boton.textContent = 'Copiado'; }
    catch (_) { const r = document.createRange(); r.selectNodeContents(cuerpo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); boton.textContent = 'Texto seleccionado'; }
    setTimeout(() => { boton.textContent = antes; }, 2400);
  }

  /* La consulta de la portada: viaja al chat por la memoria de la pestaña, nunca en la dirección */
  const LLAVE = 'consulta';
  const guarda = t => { try { sessionStorage.setItem(LLAVE, t); return true; } catch (_) { return false; } };
  const recoge = () => { try { const t = sessionStorage.getItem(LLAVE); sessionStorage.removeItem(LLAVE); return t; } catch (_) { return null; } };
  function consultas() {
    const c = window.CONTACTO || {}, ir = t => { if (t) guarda(t); location.href = c.probar || 'probar/'; };
    $$('form[data-consulta]').forEach(f => { f.onsubmit = e => { e.preventDefault(); ir($('input', f).value.trim()); }; });
    $$('button[data-consulta]').forEach(b => { b.onclick = () => ir(b.dataset.consulta || b.textContent.trim()); });
  }

  /* Los canales: mientras no haya un número en contacto.js, todo lleva al chat de la página */
  function contacto() {
    const c = window.CONTACTO || {}, canal = !!(c.whatsapp || c.instagram || c.messenger);
    $$('[data-chat]').forEach(a => { a.href = c.probar || 'probar/'; });
    $$('[data-whatsapp]').forEach(a => { a.hidden = !c.whatsapp; if (c.whatsapp) { a.href = `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(a.dataset.whatsapp || 'Hola')}`; a.target = '_blank'; a.rel = 'noopener'; } });
    $$('[data-canal]').forEach(e => { e.hidden = !canal; }); $$('[data-sincanal]').forEach(e => { e.hidden = canal; }); // cada frase aparece solo cuando es cierta
    const o = $('[data-otros]'), l = [['instagram', 'Instagram'], ['messenger', 'Messenger']].filter(([k]) => c[k]); if (o && l.length) { o.hidden = false; o.append('También atiende por ', ...l.flatMap(([k, n], i) => [i ? ' y ' : '', crea('a', {href: c[k], target: '_blank', rel: 'noopener'}, n)]), '.'); }
  }

  /* En pantallas pequeñas el menú se pliega */
  function menu() { const b = $('.barra__menu'), n = $('.barra nav'); if (!b) return; const pon = si => { b.setAttribute('aria-expanded', String(si)); n.classList.toggle('abierto', si); }; b.onclick = () => pon(b.getAttribute('aria-expanded') !== 'true'); n.addEventListener('click', e => { if (e.target.closest('a')) pon(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') pon(false); }); }

  window.Pagina = {$, $$, crea, traza, quieto, junto, parrafos, opciones, alAncho, copiar, consultas, recoge, contacto, menu};
})();
