/* Los fondos de las dos páginas, dibujados con código en líneas finas, como la impresión de seguridad de los títulos valores.
   Violeta: una flor de cinco pétalos. Warren: el interés compuesto, donde cada línea es lo que gana un mismo ahorro en treinta años a una tasa distinta. */
(() => {
  'use strict';
  const T = 2 * Math.PI, {cos, abs, sin, min, max, round} = Math, quieto = matchMedia('(prefers-reduced-motion: reduce)');

  /* La flor: líneas que van y vienen entre dos envolventes. [envolvente de dentro, envolvente de fuera, vueltas, líneas] */
  const petalos = (r, hondo, p) => t => r * (1 - hondo + hondo * abs(cos(2.5 * t)) ** p), fuera = petalos(1, .36, .55), dentro = petalos(1, .3, .7);
  const CAPAS = [[t => .6 * fuera(t), fuera, 40, 10], [t => .36 * dentro(t), t => .66 * fuera(t), 25, 8], [() => .15, t => .4 * dentro(t), 15, 6]];
  function flor(z, W, H) {
    const R = min(W, H) / 2, e = R * .985;
    for (const [a, b, m, n] of CAPAS) for (let k = 0; k < n; k++) for (let i = 0, pasos = m * 24; i <= pasos; i++) { const t = T * i / pasos, x = a(t), r = e * (x + (b(t) - x) * (.5 + .5 * sin(m * t + T * k / n))); z[i ? 'lineTo' : 'moveTo'](R + r * sin(t), R - r * cos(t)); }
  }

  /* El interés compuesto: del 0,4 % al 17 % anual. data-desde dice en qué punto del fondo empiezan los años, en proporción al ancho y al alto */
  function interes(z, W, H, desde) {
    const [ox, oy] = desde, n = 74, x0 = W * ox, y0 = H * oy, ancho = W * 1.03 - x0, alto = H * oy * 1.42;
    for (let k = 0; k < n; k++) { const tasa = .004 + .166 * (k / (n - 1)) ** 1.25; z.moveTo(x0, y0); for (let i = 1; i <= 200; i++) { const y = y0 - alto * ((1 + tasa) ** (30 * i / 200) - 1) / 26; z.lineTo(x0 + ancho * i / 200, y); if (y < -20) break; } }
  }

  /* Cada figura aparece a su manera: la flor gira desde arriba y los años avanzan de izquierda a derecha */
  const FIGURAS = {
    violeta: {dibuja: flor, asoma: (x, W, H, a) => { x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, W, -T / 4, -T / 4 + T * a); x.closePath(); }},
    warren: {dibuja: interes, asoma: (x, W, H, a) => x.rect(0, 0, W * a, H)}
  };

  /* El lienzo dice qué figura lleva en data-grabado; el color y el grosor salen de sus estilos (color y --trazo) */
  function pone(c) {
    const {dibuja, asoma} = FIGURAS[c.dataset.grabado], desde = (c.dataset.desde || '0 1').split(' ').map(Number), x = c.getContext('2d'); let cuadro = 0, visto = '';
    function prepara(z) { const w = c.clientWidth, h = c.clientHeight, s = getComputedStyle(c), q = min(2, devicePixelRatio || 1, 3000 / max(w, h, 1)); if (!w || !h) return false; z.canvas.width = round(w * q); z.canvas.height = round(h * q); z.lineWidth = (parseFloat(s.getPropertyValue('--trazo')) || .7) * q; z.strokeStyle = s.color; z.lineJoin = 'round'; return true; }
    const traza = z => { if (!prepara(z)) return false; z.beginPath(); dibuja(z, z.canvas.width, z.canvas.height, desde); z.stroke(); return true; };
    const entero = () => { cancelAnimationFrame(cuadro); traza(x); };
    function graba() { // la figura completa se dibuja aparte, una sola vez, y aparece poco a poco
      const z = document.createElement('canvas').getContext('2d'); if (!traza(z)) return; const W = c.width = z.canvas.width, H = c.height = z.canvas.height, t0 = performance.now(), dura = +c.dataset.dura || 2200;
      const paso = t => { const a = max(0, min(1, (t - t0) / dura)); x.clearRect(0, 0, W, H); x.save(); if (a < 1) { x.beginPath(); asoma(x, W, H, 1 - (1 - a) ** 3); x.clip(); } x.drawImage(z.canvas, 0, 0); x.restore(); if (a < 1) cuadro = requestAnimationFrame(paso); };
      cuadro = requestAnimationFrame(paso);
    }
    const anima = c.hasAttribute('data-dura') && !quieto.matches;
    new ResizeObserver(() => { const ahora = `${c.clientWidth} ${c.clientHeight}`; if (ahora === visto) return; const primera = !visto; visto = ahora; if (!primera || !anima) entero(); }).observe(c);
    if (anima) { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); graba(); } }, {threshold: .1}); o.observe(c); }
  }
  document.querySelectorAll('canvas[data-grabado]').forEach(pone);
  window.Grabado = {pone};
})();
