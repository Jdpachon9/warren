/* Los asistentes escriben de tú. Si la persona los trata de usted, el texto se pasa a usted aquí, justo antes de salir.

   Los verbos se conjugan solos a partir de la lista de abajo. Cuando una palabra puede ser verbo u otra cosa («las cuentas»,
   «si cuentas»; «la póliza paga», «paga a tiempo»), en el texto se marca con ^ la que sí es verbo dirigido a la persona:
   «^Paga a tiempo». La marca nunca sale: se quita al hablar de tú y se convierte al hablar de usted.
   Lo que va entre « » no se toca: son palabras que la persona copia. */
(function (raiz) {
  'use strict';
  /* infinitivo : raíz del presente : raíz del subjuntivo : raíz de «él» en pasado (y = pasado irregular, sin tilde) */
  const VERBOS = `abrir aceptar acercar acomodar acompañar acordar:acuerd actualizar adjuntar adelantar administrar afiliar agregar aguantar ahorrar ajustar alcanzar alquilar amarrar amortizar anotar anticipar apagar apartar aplicar aprovechar apuntar armar arreglar arrendar:arriend arriesgar asegurar aumentar averiguar avisar ayudar
    bajar bloquear borrar buscar calcular callar cambiar cancelar cargar cerrar:cierr citar cobrar comer comparar completar comprar comprobar:comprueb compartir confiar:confí confirmar conocer::conozc conseguir:consigu:consig:consigui conservar considerar consignar consultar contar:cuent contratar contestar convenir:convien:conveng:convinY convertir:conviert:conviert:convirti copiar corregir:corrig:corrij:corrigi correr cotizar creer crecer::crezc cubrir cuidar cumplir
    dañar deber declarar decidir dejar demorar demostrar:demuestr denunciar depender depositar descartar descontar:descuent descubrir descuidar desconfiar:desconfí despedir:despid:despid:despidi destinar detallar devolver:devuelv dividir dudar durar
    elegir:elig:elij:eligi empezar:empiez encontrar:encuentr endosar endeudar entender:entiend entrar entregar enviar:enví equivocar escoger::escoj escribir esperar estirar estimar estudiar evaluar:evalú evitar exagerar exigir::exij explicar
    fallar faltar fiar:fí fijar financiar firmar frenar funcionar ganar gastar girar grabar guardar hablar heredar imprimir inscribir insistir intentar invertir:inviert:inviert:invirti investigar jugar:jueg juntar justificar lavar leer levantar liberar liquidar llamar llegar llenar llevar lograr manejar mandar marcar medir:mid:mid:midi mejorar mencionar meter mirar mostrar:muestr mover:muev mudar
    necesitar negar:nieg negociar notar notificar ocultar ofrecer::ofrezc olvidar omitir optar ordenar organizar pagar parar parecer::parezc partir pasar pedir:pid:pid:pidi pegar pelear pensar:piens perder:pierd permitir pertenecer::pertenezc pintar planear poner::pong:pusY preferir:prefier:prefier:prefiri preguntar preocupar preparar presentar prestar probar:prueb prometer proponer::propong:propusY proteger::protej quedar quejar quemar querer:quier:quier:quisY quitar
    radicar reajustar rebajar recargar recibir reclamar recoger::recoj recomendar:recomiend recordar:recuerd recortar recuperar reducir::reduzc:redujY deducir::deduzc:dedujY reemplazar referir:refier:refier:refiri refinanciar registrar regalar regresar rehusar rechazar renegociar renovar:renuev renunciar reparar repartir repasar repetir:repit:repit:repiti reponer::repong:repusY reportar resolver:resuelv respirar responder restar resumir retirar retomar retrasar reunir:reún:reún:reuni revisar revocar rodar:rued romper
    sacar separar seguir:sigu:sig:sigui sentir:sient:sient:sinti separar servir:sirv:sirv:sirvi simular solicitar solucionar soltar:suelt soñar:sueñ sostener:sostien:sosteng:sostuvY subir sumar suponer::supong:supusY suscribir suspender terminar tocar tolerar tomar trabajar traer::traig:trajY transferir:transfier:transfier:transfiri tratar unir usar utilizar vender verificar viajar vigilar visitar vivir volver:vuelv votar
    tener:tien:teng:tuvY decir:dic:dig:dijY hacer::hag:hizY saber::sep:supY poder:pued:pued:pudY salir::salg venir:vien:veng:vinY valer::valg caber::quep:cupY caer::caig oír:oy:oig:oy dormir:duerm:duerm:durmi morir:muer:muer:muri mantener:mantien:manteng:mantuvY obtener:obtien:obteng:obtuvY detener:detien:deteng:detuvY contener:contien:conteng:contuvY deshacer::deshag:deshizY disponer::dispong:dispusY exponer::expong:expusY incluir:incluy:incluy:incluy disminuir:disminuy:disminuy:disminuy construir:construy:construy:construy reconstruir:reconstruy:reconstruy:reconstruy huir:huy:huy:huy casar abandonar acabar asistir circular conducir::conduzc:condujY disculpar avanzar castigar causar chocar controlar dedicar identificar ignorar instalar multiplicar ofertar participar soñar acostumbrar acumular alertar aliviar anular aportar aprender aprobar:aprueb asumir atrasar autorizar cocinar mercar descansar desembolsar desistir diversificar enojar enterar estar entrenar ensayar facturar figurar guiar:guí igualar imaginar incumplir informar iniciar limitar limpiar llorar madurar montar nombrar obligar observar ocupar operar pactar perdonar planificar precisar preguntar prevenir:previen:preveng:previnY priorizar programar quebrar:quiebr recomponer::recompong:recompusY redondear reintegrar rendir:rind:rind:rindi reservar respetar retener:retien:reteng:retuvY reubicar rezar saldar sobrar sospechar sustentar tardar trasladar vincular`.trim().split(/\s+/);
  const FUTURO = {tener: 'tendr', decir: 'dir', hacer: 'har', saber: 'sabr', poder: 'podr', poner: 'pondr', salir: 'saldr', venir: 'vendr', valer: 'valdr', querer: 'querr', caber: 'cabr', mantener: 'mantendr', obtener: 'obtendr', detener: 'detendr', contener: 'contendr', sostener: 'sostendr', retener: 'retendr', convenir: 'convendr', prevenir: 'prevendr', reponer: 'repondr', proponer: 'propondr', suponer: 'supondr', disponer: 'dispondr', exponer: 'expondr', recomponer: 'recompondr', deshacer: 'deshar'};
  const CORTA = {tener: 'ten', decir: 'di', hacer: 'haz', poner: 'pon', salir: 'sal', venir: 'ven', mantener: 'mantén', obtener: 'obtén', detener: 'detén', sostener: 'sostén', retener: 'retén', reponer: 'repón', proponer: 'propón', suponer: 'supón', disponer: 'dispón', recomponer: 'recompón', deshacer: 'deshaz', prevenir: 'prevén'};
  const TILDE = {a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú'}, SIN = {á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u'};
  const acento = r => { // tilde en la última vocal fuerte de la raíz: guard → guárd, cuent → cuént
    if (/[áéíóú]/.test(r)) return r;
    for (let i = r.length - 1; i >= 0; i--) if (TILDE[r[i]]) { if (r[i] === 'u' && /[gq]/.test(r[i - 1] || '') && /[eiy]?$/.test(r.slice(i + 1)) && i === r.length - 1) continue; if ((r[i] === 'i' || r[i] === 'u') && /[aeo]/.test(r[i - 1] || '')) return r.slice(0, i - 1) + TILDE[r[i - 1]] + r.slice(i); if ((r[i] === 'i' || r[i] === 'u') && i === r.length - 1 && /[aeiou]/.test(r.slice(0, i))) continue; return r.slice(0, i) + TILDE[r[i]] + r.slice(i + 1); }
    return r;
  };
  const suave = r => r.replace(/gu$/, 'gü').replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c'); // busc → busqu, pag → pagu, organiz → organic
  const VERBO = {}, ORDEN = {}, PEGADA = {}, NO_PEGA = {};
  const REFLEXIVO = /^(acordar|acercar|acostumbrar|afiliar|arrepentir|asegurar|atrasar|caer|callar|casar|confiar|demorar|descuidar|endeudar|enojar|enterar|equivocar|fiar|fijar|ganar|gastar|imaginar|inscribir|ir|levantar|llevar|mudar|olvidar|pasar|preocupar|quedar|quejar|quemar|retirar|sentir|sentar|vincular|volver|jugar|despedir|enfermar|separar|proteger|organizar|guiar|limitar|arriesgar|informar|preparar|dormir|rendir|morir|perder|registrar|suscribir|comprometer|ahorrar|poner|comer|tomar|anticipar|apoyar|sentar|mantener|exponer|unir|adelantar|meter|salir|oponer|tardar|amarrar|negar)$/;
  function pon(m, a, b) { if (a !== b && !(a in m)) m[a] = b; }
  for (const linea of VERBOS) {
    const [inf, p0, s0, o0] = linea.split(':'), fin = inf.slice(-2).replace('í', 'i'), r = inf.slice(0, -2), ar = fin === 'ar', p = p0 || r, irreg = o0 && o0.endsWith('Y');
    const s = s0 || (ar ? suave(p) : p), o = (o0 || r).replace(/Y$/, '');
    pon(VERBO, p + (ar ? 'as' : 'es'), p + (ar ? 'a' : 'e')); // cuentas, tienes
    pon(VERBO, s + (ar ? 'es' : 'as'), s + (ar ? 'e' : 'a')); // cuentes, tengas
    if (irreg) { const i = o.replace(/^hiz$/, 'hic').replace(/deshiz$/, 'deshic'); pon(VERBO, i + 'iste', o + 'o'); pon(VERBO, i + (/j$/.test(i) ? 'eras' : 'ieras'), i + (/j$/.test(i) ? 'era' : 'iera')); }
    else if (ar) { pon(VERBO, r + 'aste', r + 'ó'); pon(VERBO, r + 'aras', r + 'ara'); }
    else { const y = /y$/.test(o), v = /[aeo]$/.test(r); pon(VERBO, r + (v ? 'íste' : 'iste'), y || v ? o.replace(/y$/, '') + 'yó' : o.replace(/i$/, '') + 'ió'); pon(VERBO, (y || v ? o.replace(/y$/, '') + 'y' : o.replace(/i$/, '') + 'i') + 'eras', (y || v ? o.replace(/y$/, '') + 'y' : o.replace(/i$/, '') + 'i') + 'era'); }
    pon(VERBO, r + (ar ? 'abas' : 'ías'), r + (ar ? 'aba' : 'ía'));
    const f = FUTURO[inf] || inf.replace('í', 'i'); pon(VERBO, f + 'ás', f + 'á'); pon(VERBO, f + 'ías', f + 'ía');
    const da = p + (ar ? 'a' : 'e'), de = s + (ar ? 'e' : 'a'); pon(ORDEN, CORTA[inf] || da, de);
    // órdenes con pronombre pegado: guárdala, pídeles, cuéntame, fíjate
    const tu = CORTA[inf] ? CORTA[inf].replace(/[áéíóú]/, x => SIN[x]) : null, base = tu || acento(p) + (ar ? 'a' : 'e'), con = acento(s) + (ar ? 'e' : 'a');
    for (const q of ['me', 'lo', 'la', 'los', 'las', 'le', 'les', 'nos']) pon(PEGADA, base + q, con + q);
    for (const q of ['lo', 'la', 'los', 'las']) { pon(PEGADA, (tu ? acento(tu) : base) + 'me' + q, con + 'me' + q); pon(PEGADA, (tu ? acento(tu) : base) + 'se' + q, con + 'se' + q); pon(PEGADA, (tu ? acento(tu) : base) + 'te' + q, con + 'se' + q); }
    pon(PEGADA, base + 'te', con + 'se');
    // infinitivos y gerundios: ayudarte, quedarte, ayudándote
    const se = REFLEXIVO.test(inf) ? 'se' : 'le', g = ar ? r + 'ándo' : /[aeo]$/.test(r) ? r + 'yéndo' : o.replace(/i$|Y$/, '') + 'iéndo'; pon(PEGADA, inf + 'te', inf + se);
    pon(PEGADA, (irreg ? r : g.slice(0, -5)) + (ar ? 'ándo' : /[aeo]$/.test(r) ? 'yéndo' : 'iéndo') + 'te', (irreg ? r : g.slice(0, -5)) + (ar ? 'ándo' : /[aeo]$/.test(r) ? 'yéndo' : 'iéndo') + se);
    const ac = r + (ar ? 'ár' : fin === 'er' ? 'ér' : 'ír'); for (const q of ['lo', 'la', 'los', 'las']) pon(PEGADA, ac + 'te' + q, ac + 'se' + q);
  }
  Object.assign(VERBO, {eres: 'es', estás: 'está', estés: 'esté', estabas: 'estaba', estuviste: 'estuvo', has: 'ha', hayas: 'haya', habías: 'había', habrías: 'habría', vas: 'va', vayas: 'vaya', ibas: 'iba', irás: 'irá', irías: 'iría', das: 'da', des: 'dé', diste: 'dio', darás: 'dará', darías: 'daría', dabas: 'daba', ves: 've', veas: 'vea', viste: 'vio', verás: 'verá', verías: 'vería', seas: 'sea', serás: 'será', serías: 'sería', fuiste: 'fue', fueras: 'fuera', tuvieras: 'tuviera', sabes: 'sabe', oyes: 'oye', prevés: 'prevé', hubieras: 'hubiera', debiste: 'debió', arrepientas: 'arrepienta', arrepientes: 'arrepiente', crees: 'cree', lees: 'lee', creíste: 'creyó', leíste: 'leyó'});
  delete VERBO.hizo; delete VERBO.estas; delete VERBO.estes; // «estas deudas» no es «estás»
  Object.assign(ORDEN, {ve: 'vaya', sé: 'sea', da: 'dé', ten: 'tenga', oye: 'oiga', lee: 'lea', anda: 'ande'});
  Object.assign(PEGADA, {dame: 'deme', dale: 'dele', dales: 'deles', dámelo: 'démelo', vete: 'váyase', irte: 'irse', yéndote: 'yéndose', darte: 'darle', dándote: 'dándole', dártelo: 'dárselo', dártela: 'dársela', serte: 'serle', verte: 'verlo', haberte: 'haberle', arrepentirte: 'arrepentirse', sentarte: 'sentarse', siéntate: 'siéntese', acuérdate: 'acuérdese', léelo: 'léalo', léela: 'léala', léelos: 'léalos', dímelo: 'dígamelo', dímela: 'dígamela', dímelos: 'dígamelos', dile: 'dígale', diles: 'dígales', dilo: 'dígalo', hazte: 'hágase', ponte: 'póngase', tente: 'téngase', velo: 'véalo', decírtelo: 'decírselo', decírtela: 'decírsela', haciéndote: 'haciéndole', pidiéndote: 'pidiéndole', diciéndote: 'diciéndole'});
  /* También son sustantivos o adjetivos: solo cambian con ^ o después de «te», «lo», «si no»… */
  const AMBIGUA = new Set('disculpas iguales mejores mejoras nombres sueltas cuentas cuenta compras cargas ayudas dudas sumas metas firmas pruebas demandas partes reservas entregas faltas notas marcas muestras multas rentas facturas casas citas quejas paras fallas llamas copias copies cobras tardes reformas obras cortes corres bajas altas usas ganas notes dañes sobras prendas fijas montas causas ofertas bases tasas mandas limites limpias completas juntas separas apuestas fías rías ríes venias planes apartes prestas cambies ordenes órdenes títulos letras plantas formas operas pactes pintas ahorres cumples importes costas costes límites detalles informes ajustes aportes contratos recortes cortas anticipes anticipas reportes avances cierres retiros saldos saldas toques trates traspasos cuotas unas controles choques avances causes preguntas consultas viajes visitas peleas paradas tomas buscas quemas adelantas mejoras autorizas tocas vigilas tardas dure duras heredas'.split(' '));
  const L = 'A-Za-zÁÉÍÓÚÑÜáéíóúñü', RE = new RegExp(`(\\^?)([${L}]+)`, 'g');
  const como = (a, b) => /^[A-ZÁÉÍÓÚÑ]{2,}$/.test(a) ? b.toUpperCase() : /^[A-ZÁÉÍÓÚÑ]/.test(a) ? b[0].toUpperCase() + b.slice(1) : b;
  const ANTES_VERBO = /(^|[^a-záéíóúñü])(te|si|no|que|cuando|cuánto|cuánta|cuándo|dónde|cómo|ya|nunca|siempre|donde|como|lo que|cuanto|también|aunque|mientras|apenas|tú|solo|usted|ni|después|luego|me|le|les|nos|lo|la|donde|quien)(\s(lo|la|me|le|les|nos|los|las))?\s$/i;
  function convierte(texto) { return String(texto).replace(/\^{2,}/g, '^').split(/(«[^»]*»)/).map(p => p[0] === '«' ? p.replace(/\^/g, '') : trozo(p)).join(''); }
  function trozo(t) {
    t = t.replace(/\b(P|p)ara ti(?![a-záéíóúñü])/g, '$1ara usted').replace(new RegExp(`(^|[^${L}])(contigo)(?![${L}])`, 'gi'), (_, a, b) => a + como(b, 'con usted')).replace(new RegExp(`(^|[^${L}])(ti|tú)(?![${L}])`, 'g'), '$1usted').replace(new RegExp(`(^|[^${L}])Tú(?![${L}])`, 'g'), '$1Usted');
    let te = null; const s = [], p = t.split(/(\^?[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+)/);
    for (let i = 0; i < p.length; i++) {
      let w = p[i]; if (i % 2 === 0) { s.push(w); continue; }
      const marca = w[0] === '^'; if (marca) w = w.slice(1);
      const k = w.toLowerCase(), antes = s.slice(-5).join('');
      if (k === 'te') { // «te digo» → «le digo»; «te quedas» → «se queda»; «te lo digo» → «se lo digo»
        let j = i + 2, sig = (p[j] || '').replace('^', '').toLowerCase(), hay = false; if (/^(lo|la|los|las)$/.test(sig)) { hay = true; j += 2; sig = (p[j] || '').replace('^', '').toLowerCase(); }
        s.push(como(w, hay || VERBO[sig] || (p[j] || '')[0] === '^' ? 'se' : 'le')); continue;
      }
      if (k === 'tu') { s.push(como(w, 'su')); continue; }
      if (k === 'tus') { s.push(como(w, 'sus')); continue; }
      if (/^tuy[oa]s?$/.test(k)) { s.push(como(w, 'su' + k.slice(2))); continue; }
      if (marca) { s.push(como(w, ORDEN[k] && !(VERBO[k] && /s$/.test(k)) ? ORDEN[k] : VERBO[k] || PEGADA[k] || w)); continue; }
      if (PEGADA[k]) { s.push(como(w, PEGADA[k])); continue; }
      if (VERBO[k] && (!AMBIGUA.has(k) || ANTES_VERBO.test(antes))) { s.push(como(w, VERBO[k])); continue; }
      s.push(w);
    }
    return s.join('');
  }
  const deTu = t => String(t).replace(/\^/g, '');
  /* Para las pruebas: palabras de «tú» que quedaron en un texto que ya debía estar de usted */
  const quedan = t => (String(t).replace(/«[^»]*»/g, ' ').match(new RegExp(`[${L}]+`, 'g')) || []).filter(w => { const k = w.toLowerCase(); return /^(tú|ti|tu|tus|te|contigo|tuy[oa]s?)$/.test(k) || PEGADA[k] || VERBO[k] && !AMBIGUA.has(k); });
  const Usted = {convierte, deTu, quedan, VERBO, ORDEN, PEGADA, AMBIGUA};
  raiz.Usted = Usted;
  if (typeof module !== 'undefined' && module.exports) module.exports = Usted;
})(typeof globalThis !== 'undefined' ? globalThis : this);
