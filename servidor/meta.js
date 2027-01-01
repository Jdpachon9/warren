/* Todo lo que habla con Meta: entender los avisos que llegan de WhatsApp, Instagram y Messenger, y mandar las respuestas. */
'use strict';
const crypto = require('crypto');
const LARGO = {whatsapp: 4000, instagram: 900, messenger: 1900}; // cada canal corta en un punto distinto

const igual = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || '')); return y.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y); };
/* Cada aviso viene firmado con la clave secreta de la app. Sin firma válida no se lee */
const firmado = (cuerpo, firma, secreto) => !!secreto && igual(firma, 'sha256=' + crypto.createHmac('sha256', secreto).update(cuerpo).digest('hex'));

/* Los mensajes de los tres canales con una sola forma: {canal, id, de, tipo, texto, archivo, cita, cuando}
   tipo: texto, audio, foto (también PDF), otro, o equipo (alguien contestó desde la bandeja de Meta) */
function mensajes(p) {
  const l = [];
  for (const e of (p && p.entry) || []) {
    for (const c of e.changes || []) for (const m of (c.value && c.value.messages) || []) { // WhatsApp
      if (/^(reaction|system|unsupported|ephemeral)$/.test(m.type)) continue;
      const i = m.interactive || {}, boton = i.button_reply || i.list_reply || {}, d = m[m.type] || {}, base = {canal: 'whatsapp', id: m.id, de: m.from, cita: m.context && m.context.id, cuando: +m.timestamp * 1000 || null, texto: ''};
      const texto = (m.text && m.text.body) || boton.id || (m.button && m.button.text);
      if (texto) l.push({...base, tipo: 'texto', texto});
      else if (m.type === 'audio') l.push({...base, tipo: 'audio', archivo: {id: d.id, tipo: d.mime_type}});
      else if (m.type === 'image' || m.type === 'document' && /pdf|image/.test(d.mime_type || '')) l.push({...base, tipo: 'foto', texto: d.caption || '', archivo: {id: d.id, tipo: d.mime_type}});
      else if (m.type === 'location' || m.type === 'contacts' || m.type === 'sticker' || m.type === 'video' || m.type === 'document') l.push({...base, tipo: 'otro'});
    }
    const canal = p.object === 'instagram' ? 'instagram' : 'messenger';
    for (const x of e.messaging || []) {
      const m = x.message || {}, b = x.postback || {}, base = {canal, id: m.mid || b.mid || (x.timestamp && x.sender ? `${x.timestamp}-${x.sender.id}` : null), de: x.sender && x.sender.id, cita: m.reply_to && m.reply_to.mid, cuando: x.timestamp || null, texto: ''};
      if (m.is_echo) { l.push({...base, de: x.recipient && x.recipient.id, tipo: 'equipo', app: String(m.app_id || '')}); continue; }
      const texto = (m.quick_reply && m.quick_reply.payload) || m.text || b.payload || b.title, a = (m.attachments || [])[0];
      if (texto) l.push({...base, tipo: 'texto', texto}); else if (a && /^(audio|image|file)$/.test(a.type) && a.payload && a.payload.url) l.push({...base, tipo: a.type === 'audio' ? 'audio' : 'foto', archivo: {url: a.payload.url}}); else if (a) l.push({...base, tipo: 'otro'});
    }
  }
  return l.filter(m => m.id && m.de);
}

function parte(texto, largo) { // corta en un salto de línea o en un espacio, nunca en medio de una palabra
  const l = []; while (texto.length > largo) { let c = Math.max(texto.lastIndexOf('\n', largo), texto.lastIndexOf(' ', largo)); if (c < largo / 2) c = largo; l.push(texto.slice(0, c).trim()); texto = texto.slice(c).trim(); } if (texto) l.push(texto); return l;
}
const corto = (t, n) => t.length <= n ? t : t.slice(0, n - 1).trimEnd() + '…';

/* Los cuerpos que pide cada API. Los botones van pegados al último mensaje */
function cuerpos(canal, para, textos, botones) {
  const l = textos.flatMap(t => parte(t, LARGO[canal])); botones = (botones || []).filter(Boolean);
  if (canal !== 'whatsapp') {
    const s = l.map(t => ({recipient: {id: para}, messaging_type: 'RESPONSE', message: {text: t}}));
    if (botones.length && s.length) s[s.length - 1].message.quick_replies = botones.slice(0, 11).map(b => ({content_type: 'text', title: corto(b, 20), payload: b.slice(0, 1000)})); return s;
  }
  const base = {messaging_product: 'whatsapp', recipient_type: 'individual', to: para}, s = l.map(t => ({...base, type: 'text', text: {body: t, preview_url: false}}));
  if (!botones.length || !l.length || l[l.length - 1].length > 1000) return s;
  const body = {text: s.pop().text.body}, chicos = botones.length <= 3 && botones.every(b => b.length <= 20);
  s.push({...base, type: 'interactive', interactive: chicos ? {type: 'button', body, action: {buttons: botones.map(b => ({type: 'reply', reply: {id: b, title: b}}))}} : {type: 'list', body, action: {button: 'Ver opciones', sections: [{rows: botones.slice(0, 10).map(b => ({id: b.slice(0, 200), title: corto(b, 24), ...(b.length > 24 ? {description: b.slice(0, 72)} : {})}))}]}}});
  return s;
}

/* Los archivos se bajan solo de direcciones públicas y con HTTPS: un aviso no puede hacer que el servidor consulte la red interna */
const publica = d => { try { const u = new URL(d); return u.protocol === 'https:' && /\.[a-z]{2,}$/.test(u.hostname) && !/\.(internal|local|localhost)$/.test(u.hostname); } catch (_) { return false; } };
const PESO = 15e6; // lo máximo que se baja, en bytes

/* E: las variables de entorno. pide: fetch, que en las pruebas se cambia por uno falso */
function crear(E, pide) {
  const api = E.META_API || 'https://graph.facebook.com/v25.0', rutas = {};
  if (E.WHATSAPP_TOKEN && E.WHATSAPP_PHONE_ID) rutas.whatsapp = [E.WHATSAPP_PHONE_ID, E.WHATSAPP_TOKEN];
  if (E.PAGE_TOKEN && E.PAGE_ID) rutas.instagram = rutas.messenger = [E.PAGE_ID, E.PAGE_TOKEN];
  async function envia(canal, cuerpo) {
    const [id, token] = rutas[canal] || []; if (!id) throw new Error(`el canal ${canal} no está configurado`);
    const r = await pide(`${api}/${id}/messages`, {method: 'POST', headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(15000)}), j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(`Meta respondió ${r.status}${j.error ? ` (${j.error.code})` : ''}`); e.codigo = j.error && j.error.code; throw e; } // nunca se registra el teléfono ni el texto
    return (j.messages && j.messages[0] && j.messages[0].id) || j.message_id || null;
  }
  /* Marca como leído y muestra «escribiendo…» */
  const lee = m => (m.canal === 'whatsapp' ? envia('whatsapp', {messaging_product: 'whatsapp', status: 'read', message_id: m.id, typing_indicator: {type: 'text'}}) : envia(m.canal, {recipient: {id: m.de}, sender_action: 'typing_on'})).catch(() => null);
  async function baja(m) { // el audio o la foto, en base64. Solo se tiene en memoria mientras se lee
    let {url, tipo} = m.archivo; const token = (rutas[m.canal] || [])[1], h = {Authorization: `Bearer ${token}`};
    if (!url) { const r = await pide(`${api}/${m.archivo.id}`, {headers: h, signal: AbortSignal.timeout(10000)}), j = await r.json(); url = j.url; tipo = j.mime_type || tipo; }
    if (!publica(url)) throw new Error('la dirección del archivo no es pública');
    const r = await pide(url, {headers: m.canal === 'whatsapp' ? h : {}, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error(`no se pudo bajar el archivo (${r.status})`);
    if (+r.headers.get('content-length') > PESO) { if (r.body) r.body.cancel().catch(() => {}); throw new Error('el archivo es muy pesado'); } // se mira antes de bajarlo: un PDF puede pesar 100 MB
    const b = Buffer.from(await r.arrayBuffer()); if (b.length > PESO) throw new Error('el archivo es muy pesado'); return {datos: b.toString('base64'), tipo: String(tipo || r.headers.get('content-type') || '').split(';')[0]};
  }
  return {rutas, envia, lee, baja, cuerpos};
}
module.exports = {mensajes, cuerpos, parte, firmado, igual, publica, crear};
