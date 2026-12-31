/* Grabado de seguridad: líneas finas que van y vienen entre dos envolventes, como en los billetes, los títulos y las pólizas.
   Violeta tiene cinco pétalos, como la flor; Warren, doce lóbulos dentro de un aro, uno por cada mes. */
(() => {
  'use strict';
  const T = 2 * Math.PI, {cos, abs, sin} = Math, fijo = r => () => r, lobulos = (r, hondo, p, n) => t => r * (1 - hondo + hondo * abs(cos(n / 2 * t)) ** p);
  /* [envolvente de dentro, envolvente de fuera, vueltas, líneas] */
  const cinco = lobulos(1, .36, .55, 5), dentro = lobulos(1, .3, .7, 5), FORMAS = {
    violeta: [[t => .6 * cinco(t), cinco, 40, 10], [t => .36 * dentro(t), t => .66 * cinco(t), 25, 8], [fijo(.15), t => .4 * dentro(t), 15, 6]],
    warren: [[fijo(.86), fijo(1), 72, 6], [lobulos(.5, .18, .8, 12), lobulos(.92, .12, .7, 12), 36, 10], [fijo(.2), lobulos(.58, .18, .8, 12), 12, 14]]
  };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  function lineas(forma) {
    return FORMAS[forma].flatMap(([a, b, m, n]) => { const pasos = m * 24; return Array.from({length: n}, (_, k) => { const P = new Float32Array(2 * pasos + 2); for (let i = 0; i <= pasos; i++) { const t = T * i / pasos, x = a(t), r = x + (b(t) - x) * (.5 + .5 * sin(m * t + T * k / n)); P[2 * i] = r * sin(t); P[2 * i + 1] = -r * cos(t); } return P; }); });
  }
  /* El lienzo dice qué forma lleva en data-grabado; el color y el grosor salen de sus estilos (color y --trazo) */
  function pone(c) {
    const L = lineas(c.dataset.grabado), x = c.getContext('2d'); let cuadro = 0;
    function prepara() { const q = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, s = getComputedStyle(c); if (!w) return 0; c.width = c.height = Math.min(2400, Math.round(w * q)); x.lineWidth = (parseFloat(s.getPropertyValue('--trazo')) || .7) * q; x.strokeStyle = s.color; x.lineJoin = 'round'; return c.width / 2; }
    function traza(z, R) { const e = R * .985; z.beginPath(); for (const P of L) { z.moveTo(R + e * P[0], R + e * P[1]); for (let i = 2; i < P.length; i += 2) z.lineTo(R + e * P[i], R + e * P[i + 1]); } z.stroke(); }
    const entero = () => { cancelAnimationFrame(cuadro); const R = prepara(); if (R) traza(x, R); };
    function graba() { // el grabado completo se dibuja aparte, una sola vez, y aparece girando desde arriba
      const R = prepara(); if (!R) return; const h = document.createElement('canvas'), z = h.getContext('2d'); h.width = h.height = c.width; z.lineWidth = x.lineWidth; z.strokeStyle = x.strokeStyle; z.lineJoin = 'round'; traza(z, R);
      const t0 = performance.now(), dura = +c.dataset.dura || 2200, paso = t => { const a = Math.max(0, Math.min(1, (t - t0) / dura)), va = 1 - (1 - a) ** 3; x.clearRect(0, 0, c.width, c.height); x.save(); if (a < 1) { x.beginPath(); x.moveTo(R, R); x.arc(R, R, R * 1.1, -T / 4, -T / 4 + T * va); x.closePath(); x.clip(); } x.drawImage(h, 0, 0); x.restore(); if (a < 1) cuadro = requestAnimationFrame(paso); };
      cuadro = requestAnimationFrame(paso);
    }
    let ancho = 0; new ResizeObserver(() => { if (c.clientWidth === ancho) return; const primera = !ancho; ancho = c.clientWidth; if (!primera || quieto.matches || !c.hasAttribute('data-dura')) entero(); }).observe(c);
    if (c.hasAttribute('data-dura') && !quieto.matches) { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); graba(); } }, {threshold: .1}); o.observe(c); }
  }
  document.querySelectorAll('canvas[data-grabado]').forEach(pone);
  window.Grabado = {pone};
})();
