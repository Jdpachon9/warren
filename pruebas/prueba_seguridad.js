/* node pruebas/prueba_seguridad.js — cada página tiene su política de seguridad y la cumple. Si una página empieza a usar algo que su
   política no permite, el navegador lo bloquea sin avisar: esta prueba lo dice antes de publicarla */
const fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '..'), lee = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
let bien = 0, mal = 0; const vale = (c, n, d) => { if (c) bien++; else { mal++; console.log(`✗ ${n}${d ? '\n    ' + d : ''}`); } };
const CARGA = {script: 'script-src', img: 'img-src', video: 'media-src', source: 'media-src', stylesheet: 'style-src', icon: 'img-src', preload: 'font-src'};
for (const p of ['index.html', 'probar/index.html', 'privacidad.html']) {
  const t = lee(p), m = t.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/) || ['', ''], pide = Object.fromEntries(m[1].split(';').map(x => x.trim().split(/\s+/)).map(([k, ...v]) => [k, v])), versiones = new Set();
  vale(m[0] && t.indexOf(m[0]) < t.search(/<(link|script|style)\b/), `${p}: la política va antes de todo lo que carga la página`);
  vale(String(pide['default-src']) === "'none'" && String(pide['script-src']) === "'self'" && String(pide['base-uri']) === "'none'", `${p}: solo corren los programas de este sitio`, m[1]);
  vale([...t.matchAll(/<script\b([^>]*)>/g)].every(x => /\ssrc="/.test(x[1])), `${p}: los programas van en archivos .js, no dentro del HTML`);
  vale(!/<[a-z][^<>]*\son[a-z]+\s*=/i.test(t) && !/javascript:/i.test(t), `${p}: sin órdenes dentro de las etiquetas (onclick, onsubmit)`);
  for (const [e, tag] of t.matchAll(/<(script|img|video|source|link)\b[^>]*>/g)) {
    const u = (e.match(/\s(?:src|href)="([^"]+)"/) || [])[1], tipo = CARGA[tag === 'link' ? (e.match(/\srel="([^"]+)"/) || [])[1] : tag]; if (!u || !tipo) continue;
    const fuera = u.match(/^(https?:\/\/[^/]+|data:|blob:)/), [f, v] = u.split('?v='); vale((pide[tipo] || pide['default-src'] || []).includes(fuera ? fuera[1] : "'self'"), `${p}: la política no permite cargar ${u.slice(0, 80)}`, `${tipo} ${pide[tipo]}`);
    if (!fuera) vale(fs.existsSync(path.join(RAIZ, path.dirname(p), f)), `${p}: no existe ${f}`); if (v) versiones.add(v);
  }
  vale(versiones.size <= 1, `${p}: todos los archivos llevan la misma versión`, [...versiones].join(', '));
}
console.log(`${mal ? '✗' : '✓'} Seguridad: ${bien} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
