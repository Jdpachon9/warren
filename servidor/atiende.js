/* Lo que pasa entre un mensaje que llega y la respuesta que sale: esperar a que la persona termine de escribir, entender audios y
   fotos, preguntarle al asistente, ponerle voz con IA y, si hace falta, pasarle el caso a alguien del equipo. */
'use strict';
const X = require('../motor/texto.js'), Tr = require('../motor/trato.js'), Voz = require('../motor/voz.js');
const BORRAR = /\b(borr|elimin|quit)\w* (todos )?(mis|los) datos\b/;
const HORA = 36e5, PAUSA = 12 * HORA, espera = ms => new Promise(ok => setTimeout(ok, ms));
const FIJOS = {
  solotexto: 'Por ahora aquí leo solo texto. Escríbemelo como te salga y te ayudo.', noOi: 'No alcancé a entender el audio. ¿Me lo escribes, o lo grabas de nuevo en un lugar con menos ruido?', otro: 'Ese archivo no lo puedo abrir. Mándame una foto, un PDF o escríbeme lo que dice.',
  limite: 'Por hoy llegamos al límite de mensajes. Mañana seguimos donde quedamos.', error: 'Se me cruzaron los cables y no pude responderte. ¿Me lo escribes otra vez?'
};

function crear({asistentes, meta, ia, memoria, E, reloj}) {
  const ahora = reloj || Date.now, V = new Map(asistentes.map(a => [a.nombre, Voz.crear(a)])), colas = new Map(), ESPERA = E.ESPERA_MS != null ? +E.ESPERA_MS : 1600, RITMO = E.RITMO_MS != null ? +E.RITMO_MS : 14;
  const equipo = String(E.EQUIPO_WHATSAPP || '').split(',').map(x => x.replace(/\D/g, '')).filter(Boolean), TOPE = +E.MENSAJES_POR_DIA || 150, TOPE_IA = +E.IA_POR_DIA || 800; let gasto = ['', 0];
  const dia = () => X.enBogota(ahora()).toISOString().slice(0, 10), hayIA = () => { if (!ia) return false; if (gasto[0] !== dia()) gasto = [dia(), 0]; return gasto[1] < TOPE_IA; };
  const anota = o => console.log(JSON.stringify(o)); // en el registro nunca van teléfonos ni textos

  /* ---------- La cola: los mensajes de una persona van en orden, los de personas distintas en paralelo ---------- */
  async function recibe(payload, lista) {
    const l = []; for (const m of lista(payload)) if (await memoria.primera(m.canal + m.id)) l.push(m); // Meta puede repetir un aviso
    return Promise.all(l.map(m => entra(m).catch(e => anota({que: 'error', canal: m.canal, error: String(e.message).slice(0, 120)}))));
  }
  function entra(m) {
    if (m.canal === 'whatsapp' && equipo.includes(m.de) && !(E.EQUIPO_PRUEBA && !m.cita && !/^[a-z]\d{3}\b|^listo\b|^pendientes$/i.test(m.texto))) return delEquipo(m);
    const k = memoria.huella(m.canal, m.de); let c = colas.get(k); if (!c) colas.set(k, c = {k, l: [], va: null});
    c.l.push(m); if (m.tipo !== 'equipo') meta.lee(m); if (!c.va) c.va = (async () => { try { while (c.l.length) { let n; do { n = c.l.length; await espera(ESPERA); } while (c.l.length !== n); await atiende(c.k, c.l.splice(0)); } } finally { colas.delete(k); } })(); return c.va;
  }

  async function manda(canal, de, textos, botones) { let id = null; const l = meta.cuerpos(canal, de, textos, botones); for (const [i, c] of l.entries()) { if (i && RITMO) await espera(Math.min(1800, 350 + JSON.stringify(c).length * RITMO / 10)); id = await meta.envia(canal, c); } return id; }

  /* ---------- Un turno ---------- */
  async function atiende(k, lote) {
    const t0 = ahora(), m = lote[lote.length - 1], {canal, de} = m, dato = (await memoria.lee(k)) || {con: null, st: {}, n: 0, dia: ''};
    if (lote.every(x => x.tipo === 'equipo')) { if (E.META_APP_ID && m.app !== String(E.META_APP_ID)) { dato.pausa = t0 + PAUSA; await memoria.guarda(k, dato); } return; } // alguien del equipo contestó desde la bandeja de Meta
    if (dato.dia !== dia()) { dato.dia = dia(); dato.n = 0; } dato.n += lote.length;
    if (dato.n > TOPE) { if (!dato.tope) { dato.tope = true; await memoria.guarda(k, dato); await manda(canal, de, [FIJOS.limite]); } return; } delete dato.tope;
    const {texto, dijo} = await enPalabras(lote.filter(x => x.tipo !== 'equipo'), dato);
    const ya = X.norm(texto), urgente = Tr.CRISIS.test(ya) || BORRAR.test(ya), abierto = dato.relevo && dato.relevo.hasta > t0;
    if (abierto && texto) await alEquipo(`${dato.relevo.codigo}: ${X.tapar(texto)}`, dato.relevo); // mientras nadie del equipo haya contestado, el asistente sigue; cuando contestan, no se mete
    if ((abierto && dato.relevo.tomo || dato.pausa > t0) && !urgente) { await memoria.guarda(k, dato); return; }
    if (!texto) { await manda(canal, de, [dijo || FIJOS.solotexto]); await memoria.guarda(k, dato); return; }

    const A = quien(texto, dato); if (!A) { dato.pregunto = texto; await memoria.guarda(k, dato); return manda(canal, de, [`Hola. Aquí te atienden ${X.lista(asistentes.map(a => `${a.nombre}, ${a.D.oficio}`))}. ¿Con quién quieres hablar?`], asistentes.map(a => a.nombre)); }
    const msg = dato.pregunto && asistentes.some(a => X.norm(a.nombre) === X.norm(texto)) ? dato.pregunto : texto; delete dato.pregunto;
    let usa = false, p = V.get(A.nombre).turno(dato.st[A.nombre] || null, msg, {ahora: t0, ia: hayIA(), fotos: !!ia, equipo: equipo.length > 0 || !!E.META_APP_ID && canal !== 'whatsapp'});
    while (!p.listo) { gasto[1]++; usa = true; p = V.get(A.nombre).seguir(p.paso, await ia.voz(p.llamada)); }
    const borro = p.acciones.some(a => a.a === 'borrar'), textos = p.respuestas.map(x => x.texto).filter(Boolean); let botones = p.chips; if (dato.n <= lote.length && !dato.aviso && E.URL_PRIVACIDAD) { dato.aviso = true; textos.splice(Math.max(0, textos.length - 1), 0, `Lo que me escribas lo uso solo para ayudarte. Puedes pedirme que lo borre cuando quieras. Los detalles: ${E.URL_PRIVACIDAD}`); }
    if (p.acciones.some(a => a.a === 'remite') && asistentes.length > 1) { const otro = asistentes.find(a => X.norm(a.nombre) === (p.acciones.find(x => x.a === 'remite').a_quien)); if (otro) botones = [`Hablar con ${otro.nombre}`].concat(botones).slice(0, 10); }
    if (borro) await memoria.borra(k); else { dato.con = A.nombre; dato.st[A.nombre] = p.estado; const pide = p.acciones.find(a => a.a === 'persona'); if (pide && equipo.length) await pasa(A, dato, k, canal, de, msg, pide.motivo); else if (pide && pide.motivo !== 'crisis') dato.pausa = t0 + PAUSA; await memoria.guarda(k, dato); }
    await manda(canal, de, textos, botones);
    anota({que: 'turno', con: A.nombre, canal, tema: p.estado && p.estado.tema, entendio: p.entendido, voz: usa ? p.voz : 'reglas', motivo: p.motivo, ms: ahora() - t0});
  }

  /* Audios y fotos pasan a texto. dijo: qué contestar si no se pudo leer nada */
  async function enPalabras(lote, dato) {
    const l = []; let dijo = ''; const A = asistentes.find(a => a.nombre === dato.con) || asistentes[0];
    for (const m of lote) {
      if (m.tipo === 'texto') { l.push(m.texto); continue; } if (m.tipo === 'otro') { dijo = ia ? FIJOS.otro : FIJOS.solotexto; continue; } if (!hayIA()) { dijo = FIJOS.solotexto; continue; }
      try { gasto[1]++; const a = await meta.baja(m), t = m.tipo === 'audio' ? await ia.oye(a) : await ia.mira(a, A.D.foto.lee); if (t) l.push(t); else dijo = m.tipo === 'audio' ? FIJOS.noOi : A.D.foto.noLeo; if (m.texto) l.push(m.texto); } catch (e) { anota({que: 'archivo', error: String(e.message).slice(0, 80)}); dijo = m.tipo === 'audio' ? FIJOS.noOi : A.D.foto.noLeo; }
    }
    return {texto: l.join('\n').trim().slice(0, 1500), dijo};
  }

  /* Si en esta línea atienden varios, se va con quien sepa del tema; si no se sabe, se pregunta */
  function quien(texto, dato) {
    if (asistentes.length === 1) return asistentes[0]; const t = X.norm(texto).replace(/[¿¡.!?]/g, '').trim(), por = asistentes.find(a => new RegExp(`\\b(hablar con|con|pasame a|quiero a)? ?${X.norm(a.nombre)}\\b`).test(t) && t.split(' ').length < 5);
    if (por) return por; const suyo = asistentes.find(a => a.nombre === dato.con); if (suyo) return suyo;
    const saben = asistentes.filter(a => a.ruta(X.jerga(t), a.nuevo()) || a.D.mio && a.D.mio(X.jerga(t)) || a.SABER.SABER.some(s => s.re.test(X.jerga(t)) && !(s.no && s.no.test(X.jerga(t))) && !(s.solo && !s.solo(a.nuevo())))); return saben.length === 1 ? saben[0] : null;
  }

  /* ---------- El relevo: la persona del equipo contesta desde su propio WhatsApp ---------- */
  async function pasa(A, dato, k, canal, de, msg, motivo) { // queda abierto doce horas desde el último mensaje del equipo
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ', codigo = dato.relevo && dato.relevo.hasta > ahora() ? dato.relevo.codigo : abc[parseInt(k.slice(3, 5), 16) % abc.length] + String(parseInt(k.slice(5, 11), 16) % 900 + 100);
    const seguia = dato.relevo && dato.relevo.hasta > ahora() && dato.relevo.tomo; dato.relevo = {codigo, hasta: ahora() + PAUSA, tomo: !!seguia}; const f = A.ficha(dato.st[A.nombre]);
    await memoria.guarda('relevo-' + codigo, {k, canal, de, hasta: dato.relevo.hasta}, 1); // el número solo se tiene mientras lo atienden
    await alEquipo([`${motivo === 'amenaza' || motivo === 'crisis' ? 'URGENTE. ' : ''}${A.nombre}: una persona pide hablar con el equipo por ${canal === 'whatsapp' ? 'WhatsApp' : canal === 'instagram' ? 'Instagram' : 'Messenger'}.`, f.length ? f.map(x => '• ' + x).join('\n') : '', `Lo último que escribió: «${X.tapar(msg).slice(0, 300)}»`, `Para contestarle, desliza este mensaje y responde, o empieza con ${codigo}. Cuando terminen, escribe «listo ${codigo}».`].filter(Boolean).join('\n\n'), dato.relevo);
  }
  async function alEquipo(texto, relevo) {
    for (const n of equipo) {
      let id = null; try { id = await manda('whatsapp', n, [texto]); }
      catch (e) { // pasadas 24 horas sin que esa persona le escriba al número, WhatsApp exige una plantilla aprobada
        if (e.codigo === 131047 && E.PLANTILLA_EQUIPO) id = await meta.envia('whatsapp', {messaging_product: 'whatsapp', to: n, type: 'template', template: {name: E.PLANTILLA_EQUIPO, language: {code: 'es_CO'}, components: [{type: 'body', parameters: [{type: 'text', text: relevo.codigo}]}]}}).catch(() => null); else anota({que: 'equipo', error: String(e.message).slice(0, 80)});
      }
      if (id) await memoria.guarda('aviso-' + id.slice(-40).replace(/[^\w-]/g, '_'), {codigo: relevo.codigo}, 1);
    }
  }
  async function delEquipo(m) {
    meta.lee(m); const t = (m.texto || '').trim(), di = x => manda('whatsapp', m.de, [x]); if (m.tipo !== 'texto') return di('Por aquí solo puedo pasarle texto a la persona.');
    const fin = t.match(/^listo\W*([a-z]\d{3})\b/i), pone = t.match(/^([a-z]\d{3})\b[\s:,.-]*([\s\S]*)$/i), cita = m.cita ? await memoria.lee('aviso-' + m.cita.slice(-40).replace(/[^\w-]/g, '_')) : null, codigo = (fin ? fin[1] : pone ? pone[1] : cita ? cita.codigo : '').toUpperCase();
    if (!codigo) return di('Para contestarle a alguien, desliza su aviso y responde, o empieza con el código. Por ejemplo: «A123 buenas tardes». Para devolverle la conversación al asistente: «listo A123».');
    const r = await memoria.lee('relevo-' + codigo); if (!r || r.hasta < ahora()) return di(`${codigo} ya no está abierto. Pasaron más de doce horas o ya se cerró.`);
    const dato = (await memoria.lee(r.k)) || {st: {}, n: 0, dia: ''};
    if (fin || /^listo\W*$/i.test(t)) { delete dato.relevo; delete dato.pausa; await memoria.guarda(r.k, dato); await memoria.borra('relevo-' + codigo); return di(`Listo. ${dato.con || 'El asistente'} vuelve a atender a ${codigo}.`); }
    const texto = pone ? pone[2].trim() : t; if (!texto) return di('Falta el mensaje después del código.');
    try { await manda(r.canal, r.de, [texto]); if (dato.relevo) { dato.relevo.tomo = true; dato.relevo.hasta = ahora() + PAUSA; await memoria.guarda(r.k, dato); await memoria.guarda('relevo-' + codigo, {...r, hasta: dato.relevo.hasta}, 1); } } catch (e) { return di(`No se pudo enviar a ${codigo}. Si pasaron más de 24 horas desde su último mensaje, WhatsApp no lo permite.`); }
  }
  return {recibe, FIJOS};
}
module.exports = {crear};
