/* Dónde quedan las conversaciones. Se guardan cifradas y con una huella en lugar del teléfono, y se borran solas.
     MEMORIA=firestore         para Cloud Run: usa la cuenta de servicio y el plan gratuito de Firestore. La base se crea en modo de
                               producción, que la deja cerrada a todo el mundo: solo entra este servidor con su cuenta
     MEMORIA=archivo:datos.json  para un servidor propio
     (vacía)                   en memoria: se pierde al reiniciar. Sirve para probar */
'use strict';
const crypto = require('crypto'), fs = require('fs'), DIA = 864e5;

function crear(E, pide, reloj) {
  const secreto = E.SECRETO || E.META_APP_SECRET || 'solo-para-pruebas', llave = crypto.createHash('sha256').update('memoria|' + secreto).digest(), dias = +E.DIAS_DE_MEMORIA || 60, ahora = reloj || Date.now;
  const huella = (canal, de) => canal.slice(0, 2) + '-' + crypto.createHmac('sha256', llave).update(canal + '|' + de).digest('hex').slice(0, 24);
  const sella = o => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', llave, iv), b = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString('base64'); };
  const abre = s => { try { const b = Buffer.from(s, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', llave, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')); } catch (_) { return null; } }; // si cambió el secreto, se empieza de cero
  const M = String(E.MEMORIA || '');
  const base = M === 'firestore' ? firestore() : local(M.startsWith('archivo:') ? M.slice(8) : null);

  function local(ruta) {
    let d = {c: {}, v: {}}; if (ruta && fs.existsSync(ruta)) try { d = JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch (_) { /* archivo dañado: se empieza de cero */ }
    let pend = null; const anota = () => { if (!ruta || pend) return; pend = setTimeout(() => { pend = null; fs.writeFileSync(ruta + '.nuevo', JSON.stringify(d), {mode: 0o600}); fs.renameSync(ruta + '.nuevo', ruta); }, 150); if (pend.unref) pend.unref(); };
    const limpia = () => { const t = ahora(); for (const k of ['c', 'v']) for (const x in d[k]) if ((d[k][x].h || d[k][x]) < t) delete d[k][x]; };
    return {lee: async k => { const x = d.c[k]; return x && x.h > ahora() ? x.d : null; }, guarda: async (k, s, n) => { d.c[k] = {d: s, h: ahora() + n * DIA}; anota(); }, borra: async k => { delete d.c[k]; anota(); }, primera: async id => { if (Object.keys(d.v).length > 4000) limpia(); if (d.v[id]) return false; d.v[id] = ahora() + 2 * DIA; anota(); return true; }, crudo: () => JSON.stringify(d)};
  }
  function firestore() {
    let ficha = null, proyecto = E.GOOGLE_CLOUD_PROJECT || null; const META = E.METADATA_API || 'http://metadata.google.internal/computeMetadata/v1', FS = E.FIRESTORE_API || 'https://firestore.googleapis.com/v1', h = {'Metadata-Flavor': 'Google'};
    async function token() { if (ficha && ficha.vence > ahora() + 6e4) return ficha.t; if (!proyecto) proyecto = await (await pide(`${META}/project/project-id`, {headers: h})).text(); const j = await (await pide(`${META}/instance/service-accounts/default/token`, {headers: h})).json(); ficha = {t: j.access_token, vence: ahora() + j.expires_in * 1e3}; return ficha.t; }
    async function va(metodo, ruta, cuerpo) { const t = await token(), r = await pide(`${FS}/projects/${proyecto}/databases/(default)/documents/${ruta}`, {method: metodo, headers: {Authorization: `Bearer ${t}`, 'Content-Type': 'application/json'}, body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: AbortSignal.timeout(8000)}); if (r.status === 404 || r.status === 409 || r.status === 412) return {no: r.status}; if (!r.ok) throw new Error(`Firestore respondió ${r.status}`); return r.json(); }
    const vence = d => ({timestampValue: new Date(ahora() + d * DIA).toISOString()}); // con una política de TTL sobre «vence», Firestore borra solo
    return {lee: async k => { const r = await va('GET', `charlas/${k}`); return r.fields && Date.parse(r.fields.vence.timestampValue) > ahora() ? r.fields.d.stringValue : null; }, guarda: (k, s, n) => va('PATCH', `charlas/${k}`, {fields: {d: {stringValue: s}, vence: vence(n)}}), borra: k => va('DELETE', `charlas/${k}`), primera: async id => !(await va('POST', `vistos?documentId=${encodeURIComponent(id)}`, {fields: {vence: vence(2)}})).no};
  }
  return {huella, lee: async k => { const s = await base.lee(k); return s ? abre(s) : null; }, guarda: (k, o, n) => base.guarda(k, sella(o), n || dias), borra: k => base.borra(k), primera: id => base.primera(crypto.createHash('sha256').update(id).digest('hex').slice(0, 40)), crudo: base.crudo};
}
module.exports = {crear};
