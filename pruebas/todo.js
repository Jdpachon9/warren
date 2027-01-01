/* node pruebas/todo.js — corre todas las pruebas */
const {spawnSync} = require('child_process'), fs = require('fs'), l = ['prueba_violeta', 'prueba_warren', 'sino', 'elige', 'ofertas', 'prueba_voz', 'prueba_servidor', 'prueba_seguridad'].filter(f => fs.existsSync(`${__dirname}/${f}.js`)); let mal = 0;
for (const f of l) { const r = spawnSync(process.execPath, [`${__dirname}/${f}.js`], {encoding: 'utf8'}); process.stdout.write(r.stdout.trim().split('\n').slice(r.status ? 0 : -1).join('\n') + '\n'); if (r.status) { mal++; process.stdout.write(r.stderr.slice(0, 800)); } }
process.exit(mal ? 1 : 0);
