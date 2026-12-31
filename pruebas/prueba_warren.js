/* node pruebas/prueba_warren.js — conversaciones simuladas con Warren y comprobación de sus cuentas */
const A = require('../warren/warren.js'), Q = require('../warren/cuentas.js'), revisa = require('./calidad.js'), HOY = Date.UTC(2027, 0, 13, 15);
let bien = 0, mal = 0; const falla = (n, m) => { mal++; console.log(`✗ ${n}\n    ${m}`); }, vale = (c, n, m) => c ? bien++ : falla(n, m);
const corre = (ms, ctx, trato = null) => { let st = A.nuevo(), a = HOY, r; st.yo.trato = trato; // las frases esperadas están escritas de tú; de usted se revisa que no quede ninguna mezcla
  const sale = []; for (const m of ms) { r = A.responder(st, m, {ahora: a, ...ctx}); st = r.estado; a += 6e4; sale.push(r); const e = revisa(r, st, m); if (e.length) falla(`«${m}» (en: ${ms.join(' › ')})`, e.join('\n    ')); } return {st, r, sale, texto: r.respuestas.map(x => x.texto).join('\n')}; };

const RUTA = `liquidacion|cuanto me toca de liquidacion si renuncio
liquidacion|me echaron y quiero calcular la liquidacion
mes|quiero organizar mis gastos
mes|necesito hacer un presupuesto
mes|gano 2 millones y pago 700 de arriendo y 500 de mercado
mes|ayudame a manejar mi plata
deudas|quiero salir de deudas
deudas|debo mucha plata
deudas|debo 3 millones en la tarjeta y 2 en addi
deudas|cual deuda pago primero, tengo tres
apretado|no me alcanza la plata
apretado|estoy en mora con el banco
apretado|me quedé sin trabajo
apretado|no tengo con qué pagar el arriendo
credito|cuanto pago por un credito de 5 millones a 24 meses
credito|quiero sacar un prestamo
credito|quiero comprar una nevera a 12 cuotas
meta|quiero ahorrar para un viaje
meta|necesito juntar 3 millones para diciembre
meta|quiero comprarme un computador
fondo|como hago un fondo de emergencia
fondo|quiero tener un colchon para imprevistos
invertir|tengo 10 millones ahorrados, donde los invierto
invertir|quiero invertir
invertir|que hago con mis ahorros
sueldo|cuanto me queda si gano 3 millones
sueldo|mi sueldo neto
extra|me llego la prima
extra|que hago con la liquidacion
oferta|me ofrecen ganar 20% mensual
oferta|es una estafa? me escribieron por telegram para invertir
oferta|me ofrecen un prestamo sin estudio pero toca pagar primero la poliza
pareja|como dividimos los gastos con mi novia
renta|debo declarar renta
vivienda|quiero comprar casa
vivienda|cuanto me presta el banco para un apartamento`.split('\n').map(l => l.split('|'));
for (const [k, m] of RUTA) { const {st} = corre([m]); vale(st.tema === k || st.ofrece === k, m, `fue a ${st.tema || st.ofrece || 'ninguno'} y debía ir a ${k}`); }

const SABE = `minimo|que pasa si pago solo el minimo de la tarjeta
cuotas|es mejor diferir a cuotas?
corte|que es la fecha de corte
avance|es malo hacer avances?
cuotamanejo|como quito la cuota de manejo
usura|cual es la tasa de usura
eamv|que diferencia hay entre EA y MV
vtua|que es el valor total unificado
inflacion|que es la inflacion
cartera|me conviene una compra de cartera?
abono|puedo abonar a capital?
codeudor|deberia ser codeudor de mi primo?
embargo|me pueden embargar?
cobradores|me llaman todo el dia a cobrar
reporte|cuanto dura el reporte en datacredito
suplantacion|sacaron un credito a mi nombre
insolvencia|que es la ley de insolvencia
gota|que es el gota a gota
deudaoahorro|es mejor ahorrar o pagar deudas?
dondeguardo|donde guardo esa plata?
fogafin|que pasa si se quiebra el banco
nequi|es seguro nequi?
4x1000|cuando me cobran el 4x1000
cuantoahorrar|cuanto debo ahorrar
noahorro|no logro ahorrar
cesantiasuso|puedo retirar las cesantias?
cdtcomo|como funciona un cdt
fic|que es un fondo de inversion?
acciones|vale la pena comprar acciones?
cripto|deberia comprar bitcoin?
dolar|es bueno ahorrar en dolares?
minimo2027|cuanto es el salario minimo
primacalculo|como se calcula la prima
liquidacion|que incluye la liquidacion
pension|colpensiones o fondo privado?
declararpagar|si declaro me toca pagar?
docsrenta|que documentos necesito para la renta
pagarmenos|como pago menos impuestos
pesosuvr|es mejor pesos o uvr
arriendocompro|es mejor arrendar o comprar?
subsidiovivienda|como consigo un subsidio de vivienda
sinintereses|es verdad lo de cero interes?
seguridad|me llamaron del banco pidiendo un codigo`.split('\n').map(l => l.split('|'));
for (const [id, m] of SABE) { const {st, texto} = corre([m]); vale(st.yo.saber === id, m, `respondió ${st.yo.saber || '(' + st.tema + ')'} y debía ser ${id}: ${texto.slice(0, 120)}`); }

/* Conversaciones enteras: se revisa todo lo que se dijo, de principio a fin */
const ENTERAS = [
  [['necesito plata urgente, 2 millones para hoy', 'para el arriendo', 'vi uno que presta sin papeles por whatsapp', 'me pide 100 mil para el estudio', 'puedo vender el computador'], /en orden[\s\S]*gota a gota[\s\S]*No le pagues nada[\s\S]*Vender algo que no usas/], [['tengo 25 años y quiero empezar a invertir pero me da miedo', 'tengo ahorrados 4 millones', 'no debo nada', 'no los necesito pronto', 'y en qué me meto?', 'sí tengo algo aparte', 'y si pierdo todo?', 'qué opinas de trii?'], /Solo me falta un dato[\s\S]*fondo de emergencias[\s\S]*Fogafín[\s\S]*No recomiendo ni descarto/, /no te entendí|quiero suponer/],
  [['quiero saber cuánto me toca de liquidación', 'gano 2 millones', 'trabajé desde marzo del año pasado', 'me echaron', 'sin justa causa', 'indefinido', 'no tomé', 'cuánto tiempo tienen para pagarme?', 'sí, miremos'], /\$5\.097\.170[\s\S]*Cesantías de 2027: \$82\.848[\s\S]*Cesantías de 2026: \$1\.874\.246[\s\S]*\$187\.784[\s\S]*\$869\.444[\s\S]*Indemnización: \$2\.000\.000[\s\S]*Ministerio del Trabajo[\s\S]*cuánto te dura/, /no te entendí|Perfecto/], [['calcular mi liquidación', '3 millones', 'el 15 de julio de 2024', 'renuncié', '15 días'], /Cesantías de 2027: \$118\.959/, /Indemnización/], [['me echaron y quiero calcular la liquidación', '2 millones', 'hace 8 meses', 'fijo', 'me faltaban 4 meses', 'ninguno'], /Indemnización: \$8\.000\.000/],
  [['soy independiente y nunca sé cuánto gano', 'más o menos entre 2 y 4 millones'], /mes más flojo, 2 millones[\s\S]*tu colchón\?/], [['soy independiente y nunca sé cuánto gano', 'más o menos entre 2 y 4 millones', 'tengo que pagar salud y pensión?'], /559 mil[\s\S]*tu colchón\?/], [['soy independiente y nunca sé cuánto gano', 'entre 2 y 4 millones', 'y cuánto debería guardar para impuestos?'], /casi seguro nada[\s\S]*58 millones/], [['soy independiente', 'gano 12 millones', 'cuánto aparto para la renta?'], /657 mil/],
  [['me quiero casar en diciembre y vale 18 millones', 'ya tenemos 5'], /\$1\.182\.000 al mes durante 11 meses/], [['me quiero casar en diciembre y vale 18 millones', 'ya tenemos 5', 'entre los dos ganamos 6 millones', 'gastamos 4 y medio'], /les entran 6 millones[\s\S]*les quedan 1,5 millones/], [['me quiero casar en diciembre y vale 18 millones', 'ya tenemos 5', 'y si pedimos un préstamo?'], /13 millones a tres años[\s\S]*494 mil[\s\S]*hasta 2030/], [['me quiero casar en diciembre y vale 18 millones', 'ya tenemos 5', 'entre los dos ganamos 6 millones', 'gastamos 4 y medio', 'o mejor la hacemos más pequeña?'], /No haría falta/], [['me quiero casar en diciembre y vale 18 millones', 'ya tenemos 5', 'o mejor la hacemos más pequeña?', 'dejarla en 13,5 millones'], /la dejamos en 13,5 millones[\s\S]*\$773\.000/],
  [['tengo 3 tarjetas y no salgo de ahí', 'una debe 4 millones, otra 2 y medio y la otra 800', 'pago 600 al mes en total'], /600 mil al mes entre todas[\s\S]*Qué interés te cobran esas/i], [['tengo 3 tarjetas y no salgo de ahí', 'una debe 4 millones, otra 2 y medio y la otra 800', 'pago 600 al mes en total', 'me ofrecieron al 1,8 mensual', 'listo y cuánto me demoro?'], /23,9 % anual[\s\S]*15 meses a 14 meses[\s\S]*tarjeta de 800 mil, al 28,4 %[\s\S]*compra de cartera al 23,9 % anual: 14 meses/], [['tengo dos tarjetas al tope', '3 millones y 1 millón', 'no sé', 'el mínimo'], /195 mil entre todas/],
  [['gasté 35 mil en almuerzo y 12 en uber', 'y me entraron 400 de un trabajo', 'no, solo anótala', 'borra lo de uber', 'cuánto llevo'], /Borrado: \$12\.000 en uber[\s\S]*\$35\.000 de \$400\.000/], [['gano el mínimo', 'quiero organizar mi mes', 'arriendo 500, mercado 450, servicios 150, buses 120', 'no tengo deudas', 'me queda muy poquito'], /En la lista te quedan/], [['quiero organizar mi mes', '3 millones', 'arriendo 1.200, mercado 600, servicios 250, buses 150', 'no'], /Vivienda: \$1\.200\.000/], [['y si me enfermo?'], /desde el tercero/],
  [['me están llamando a cobrar a toda hora', 'es una deuda de 2 millones con claro', 'ya hace 3 años', 'me ofrecen pagar 900 y ya'], /quién la tiene hoy[\s\S]*Con 3 años[\s\S]*un 55 % menos/], [['me están llamando a cobrar a toda hora', 'claro que sí'], /./, /quién la tiene hoy/], [['quiero comprar un carro usado de 30 millones', 'tengo 10', 'me prestan el resto a 5 años', 'gano 3 millones y medio', 'cuánto pagaría?', 'y el seguro y la gasolina?', 'o mejor espero y ahorro?'], /20 millones prestados a 5 años[\s\S]*3,5 millones[\s\S]*\$521\.172[\s\S]*250 mil y 375 mil[\s\S]*3 años y 3 meses/],
  [['cómo dividimos los gastos mi novia y yo', 'yo gano 4 y ella 2', 'el arriendo es de 1.200 y mercado 800', 'servicios 300', 'y si ella se queda sin trabajo?', 'y para ahorrar los dos?'], /\$1\.333\.333[\s\S]*suben a 2,3 millones[\s\S]*57 %[\s\S]*400 mil y la otra persona 200 mil/, /Siento lo del trabajo/], [['qué hago con la prima', 'son 1.400.000', 'debo 3 millones en la tarjeta', 'no tengo ahorros', 'y los regalos de navidad?'], /lista y tope/],
  [['me llegó un mensaje de la dian que debo plata', 'dice que 3 millones', 'yo nunca declaré', 'trabajo como independiente hace 4 años', 'me van a embargar?', 'qué hago primero'], /si ahí aparecen los 3 millones[\s\S]*información exógena[\s\S]*las cuentas de cobro[\s\S]*cobro coactivo[\s\S]*cuenta de ahorros más antigua[\s\S]*NAF/, /no te entendí|quiero suponer|entenderte bien/], [['me van a embargar por una tarjeta?'], /un juez de por medio/], [['tengo un gota a gota de 1 millón, pago 40 mil diarios', 'llevo 20 días', 'no', 'no puedo más', 'me da miedo que me hagan algo', 'todavía no', 'tengo un carro que vale 15 millones'], /800 mil[\s\S]*unos 10 pagos[\s\S]*en unos 30 pagos diarios de \$40\.000[\s\S]*Línea 106[\s\S]*línea 165[\s\S]*Mejor así[\s\S]*Es un respaldo/, /no te entendí|quiero suponer|demasiado grande/], [['tengo un gota a gota', '2 millones', '80 mil diarios', 'no'], /\$2\.400\.000, en unos 30 pagos/], [['le debo 1 millón a un gota a gota', 'también debo 3 millones en una tarjeta', '50 diarios', 'no sé', '300', 'no', 'nada'], /Anoto también la tarjeta, por 3 millones[\s\S]*1\. El gota a gota: \$1\.000\.000/],
  [['me quiero independizar', 'gano 1.900.000', 'cuánto necesito para vivir solo?', 'vivo con mis papás en ibagué', 'tengo 1 millón ahorrado'], /tres veces el arriendo[\s\S]*665 mil/, /no te entendí|quiero suponer|liquidación/], [['quiero independizarme y dejar mi trabajo'], /./, /tres veces el arriendo/], [['cuál tarjeta de crédito me recomiendas', 'no tengo ninguna', 'me la ofrecen sin cuota de manejo', 'sirve para subir el puntaje?', 'y si solo pago el mínimo?'], /cupo de medio sueldo[\s\S]*solo el primer año[\s\S]*El puntaje resume[\s\S]*pago mínimo/, /no te entendí|quiero suponer/],
  [['hola, gano 2 millones 300 y a mitad de mes ya no tengo nada', 'pago 700 de arriendo, 500 de mercado, 200 de transporte', '150 de servicios, y 180 del celular a cuotas', 'tengo dos niños', 'no sé en qué se me va lo demás', 'sí'], /deberían quedarte \$570\.000, pero en la vida real no los ves[\s\S]*Deudas: \$180\.000[\s\S]*gastos que no me has dicho/, /no te entendí|eso ya es mucho/], [['me ofrecen un trabajo de 3 millones por prestación de servicios', 'hoy gano 2 millones 400 con contrato', 'cuál me conviene?', 'y si pido más?'], /Quédate con lo que tienes[\s\S]*Para empatar[\s\S]*Como te decía, quédate[\s\S]*se negocia/, /no te entendí|quiero suponer/],
  [['recibí 40 millones de una herencia', 'debo 8 millones en tarjetas', 'no tengo casa', 'nada', 'mi hermano me dice que invierta en su negocio', 'qué hago primero'], /Cuántos meses de gastos[\s\S]*Cuántos meses de gastos[\s\S]*8 millones a la deuda más cara[\s\S]*no lo decidas por cariño[\s\S]*Te lo repito en orden/, /no te entendí|La prima llega/], [['cuánto me presta el banco si gano 3 millones', 'para una casa de 180', 'tengo 30 ahorrados', 'y con subsidio?', 'no'], /rondar 110 millones[\s\S]*Te faltan 24 millones/, /no te entendí|quiero suponer/],
  [['tengo 5 millones ahorrados y no sé si pagar la tarjeta o invertir', 'debo 3 millones', 'no tengo más ahorros', 'no sé', '150 mil', 'no', 'nada'], /Qué interés te cobra la tarjeta[\s\S]*Lo tengo en cuenta[\s\S]*tasa máxima legal[\s\S]*como tienes 5 millones guardados/, /no te entendí|24 % anual/], [['quiero comprar una moto a crédito', 'vale 9 millones', 'me la dan a 36 meses con cuota de 420 mil', 'gano 1.800.000'], /44,7 % anual[\s\S]*el 23 % de lo que te entra/, /Un gusto, Vale/],
  [['mi quincena es de 900 mil y no me alcanza', 'arriendo 450, comida 500, transporte 160, celular 40', 'no tengo deudas', 'qué recorto?'], /Entra: \$1\.800\.000[\s\S]*Empieza por lo que no te cambia la vida[\s\S]*En tu caso es el mercado/, /no te entendí|quiero suponer/], [['me llegó la prima, 1 millón 400', 'no debo nada', 'tengo como un mes guardado', 'dónde la meto?'], /fondo de emergencias\.[\s\S]*Fogafín/, /Retomando: ¿cuántos meses/], [['gano 2 millones y no me alcanza', 'arriendo 700 y mercado 500', 'gasté 45 mil en mercado', 'servicios 200, buses 150 y no debo nada', 'cuánto llevo'], /Anotado: \$45\.000 en mercado[\s\S]*Mercado: \$500\.000 \(25 %\)[\s\S]*Este mes llevas \$45\.000/]
];
const CHARLAS = [
  [['estoy apretado', 'la tarjeta y el arriendo', 'al día', 'el mínimo', 'no, gracias', 'debo 3 millones en la tarjeta'], /Qué interés te cobra la tarjeta/], [['debo 3 millones en la tarjeta', 'no sé', 'pago el mínimo, como 150'], /¿Tienes otra deuda\?/], [['quiero ahorrar pero no sé cómo', 'no tengo una meta'], /un fondo para imprevistos/], [['qué hago con mis cesantías', '6 millones'], /¿Debes algo/], [['tengo 6 millones'], /Miremos qué hacer con ese dinero/], [['me ofrecieron un crédito de 5 millones a 24 cuotas de 310 mil', 'y si lo pago en 12?'], /Mirémoslo a 12 meses[\s\S]*\$516\.149/], [['quiero ahorrar para un viaje', 'vivo con mis papás'], /sin arriendo puedes ahorrar más rápido/], [['quiero ahorrar para algo', '200 de transporte, 150 de plan y 300 en salidas'], /te entra al mes/], [['gano 1,8 millones y vivo con mis papás, quiero organizarme', '200 de transporte, 150 de plan y 300 en salidas'], /Me faltan el mercado y las deudas/], [['cuánto me presta el banco para una casa', 'gano 3,5 millones', 'tengo 20 millones', '150 millones'], /Ya te ofrecieron una tasa/], [['quiero invertir 2 millones', 'es para la universidad de mi hija'], /Lo tengo en cuenta/],
  [['gano 2,8 millones, arriendo 850, mercado 550, buses 180, tarjeta 300, servicios 210'], /Queda: \$710\.000/], [['gano 1.8 y pago 700 de arriendo, 400 de mercado, 100 de buses, 150 de luz', 'no tengo deudas'], /Queda: \$450\.000/], [['gano 1.800.000, arriendo 600, mercado 400, transporte 150, servicios 100, tarjeta 200'], /Queda: \$350\.000/],
  [['hola', 'Juan', 'organizar mi mes', '3 millones', 'arriendo 900 mercado 600 buses 200 tarjeta 400', 'servicios 250', 'sí'], /topes? de|abrí tu cuaderno/], [['gano 2 millones, arriendo 900, mercado 500, transporte 200, servicios 180, tarjeta 500'], /te faltan \$280\.000/],
  [['gano el minimo y pago 600 de arriendo, 400 de mercado, 150 de buses y 100 de luz', 'no tengo deudas'], /Queda: \$817\.780|Queda: \$609\./], [['organizar mi mes', 'varía cada mes', '1,5 millones', 'no sé'], /no lo sabe de memoria|casi nadie/], [['organizar mi mes', '2 millones', 'mercado 150 semanales, arriendo 500', 'nada de eso'], /Mercado: \$650\.000/],
  [['salir de deudas', 'una tarjeta', '5 millones', '28% anual', '200 mil', 'no', '100 mil'], /Te ahorras/], [['debo 5 millones en la tarjeta', 'no sé', '80 mil', 'no', 'nada'], /no bajan/], [['debo 800 mil en un gota a gota', '20% mensual', '200 mil', 'al mes', 'no'], /\$160\.000 por cada mes[\s\S]*165/], [['debo 800 mil en un gota a gota', '40', 'no'], /\$960\.000, en unos 24 pagos diarios de \$40\.000[\s\S]*165/], [['le debo un millón a un pagadiario', '200', 'cada semana', 'no'], /en unos 6 pagos semanales de \$200\.000/], [['debo 2 millones a mi hermano', 'no', '100 mil', 'no', '0'], /sin intereses|Con una sola deuda/],
  [['credito de 5 millones a 24 meses al 2% mensual'], /\$264\.355/], [['me prestan 3 millones y pago 24 cuotas de 180 mil'], /Tasa real/], [['credito de 2 millones a 12 meses al 5% mensual'], /No la firmes/], [['quiero comprar un celular de 1.200.000 a 12 cuotas sin interes', '100 mil'], /No te cobran intereses/],
  [['quiero ahorrar 6 millones para diciembre', 'nada'], /\$546\.000 al mes durante 11 meses/], [['ahorrar para algo', 'un viaje', '3 millones', 'en 6 meses', '600 mil'], /\$400\.000 al mes/], [['quiero ahorrar 5 millones en un año', '500 mil', 'tengo mas tiempo'], /18 meses/],
  [['fondo de emergencias', '2 millones', 'fijo', '1 millón'], /6 millones, 3 meses/], [['invertir', '20 millones', 'sí'], /pagar esas deudas/], [['invertir', '60 millones', 'no', 'sí', 'en 2 años', 'la saco de una'], /Fogafín/], [['invertir', '5 millones', 'no', 'sí', 'no la necesito pronto', 'espero a que suba'], /índice/],
  [['mi sueldo neto', 'empleado', 'el mínimo'], /\$2\.067\.780/], [['mi sueldo neto', 'empleado', '4 millones'], /\$3\.680\.000/], [['gano 4 millones por prestacion de servicios, cuanto pago de seguridad social'], /\$3\.440\.530/], [['me llegó la prima', '1 millón', 'no', 'uno'], /repartiría/],
  [['estoy apretado', 'tarjeta y arriendo', 'cuatro meses', '900 mil'], /insolvencia/], [['no me alcanza', 'un gota a gota', 'un mes', 'nada'], /165/], [['me ofrecen duplicar la plata en un mes'], /No le des un peso/], [['revisar una oferta', 'un cdt al 12% anual en un banco'], /no veo una señal/i],
  [['mi esposa y yo dividimos gastos, yo gano 4 millones y ella 2', '3 millones'], /\$2\.000\.000 y la otra persona \$1\.000\.000/], [['debo declarar renta', 'sí', '80 millones', '100 millones', 'no'], /Sí te toca declarar en 2027/], [['debo declarar renta', 'sí', '40 millones', '100 millones', 'no'], /no estás obligado/], [['comprar vivienda', '6 millones', '200 millones', '60 millones', 'no'], /Los números dan|El ingreso alcanza/],
  [['gasté 45 mil en almuerzo'], /Anotado: \$45\.000 en almuerzo/], [['gasté 45 mil en almuerzo', '20 mil en taxi', 'cuánto llevo'], /\$65\.000/], [['gasté 45 mil en almuerzo', 'borra el último'], /Borrado/], [['ponme un tope de 200 mil en domicilios', 'gasté 170 mil en domicilios'], /te quedan \$30\.000/], [['anotar un gasto', 'pagué 120 de luz'], /\$120\.000 en luz/], [['gasté 30 mil en cerveza', 'pásame la lista'], /Fecha;Categoría/], [['gasté 30 mil en cerveza', 'no, eran 40'], /Corregido: \$40\.000/],
  [['el del gota a gota me amenazó'], /165/], [['me estafaron, le consigné 2 millones'], /banco ya/], [['no quiero vivir más con estas deudas'], /106/], [['quiero asegurar mi carro'], /Violeta/], [['salir de deudas', 'por qué'], /./], [['organizar mi mes', 'gracias'], /./], [['es muy poco lo que puedo ahorrar'], /./], [['me da pena, soy un desastre con la plata'], /avergonzarte|pena/], [['eres un robot?'], /No soy una persona/], [['mi clave es 1234'], /clave/], [['quiero ganarme el baloto'], /apuestas/], [['ok'], /Warren/], [['chao'], /vaya muy bien/],
  /* Una cifra que habla de otra cosa no contesta la pregunta abierta */
  [['organizar mi mes', 'pago 200 mil de cuota'], /cuánto te entra/i, /Entran 200/], [['organizar mi mes', 'el mercado son como 500'], /ya lo tengo[\s\S]*cuánto te entra/i], [['organizar mi mes', 'gasté 86.500 en mercado'], /Anotado: \$86\.500 en mercado[\s\S]*cuánto te entra/i],
  [['gastos en pareja', 'pago arriendo de 800 mil'], /cuánto ganas tú/i], [['gastos en pareja', 'debo 3 millones en la tarjeta'], /al final miramos[\s\S]*cuánto ganas tú/i], [['me llegó la prima', 'pago 200 mil de cuota'], /cuánto te llega/i], [['me llegó la prima', 'tengo 2 millones ahorrados'], /cuánto te llega/i],
  [['fondo de emergencias', 'pago 200 mil de cuota'], /cuánto gastas al mes/i], [['simular un crédito', 'debo 3 millones en la tarjeta'], /cuánto te prestan/i], [['salir de deudas', 'tengo 2 millones ahorrados'], /dime la primera/i], [['salir de deudas', 'tengo dos hijos'], /tengo en cuenta/, /no te entendí/],
  [['salir de deudas', 'tengo 2 millones ahorrados', '4 millones en la tarjeta al 28 %, pago 200', 'no', 'nada por ahora'], /tienes 2 millones guardados[\s\S]*abona el resto a la tarjeta/], [['debo 4 millones en la tarjeta al 28 %, pago 200', 'no', 'nada por ahora'], /Con 50 mil más al mes: 20 meses/],
  [['quiero invertir 8 millones', '4 millones en la tarjeta al 28 %, pago 200'], /pagar esas deudas/], [['gastos en pareja', 'debo 3 millones en la tarjeta', '3 millones', '2 millones', '2,4 millones'], /quedan pendientes tus deudas/],
  [['cuanto vale la hora extra'], /\$11\.475[\s\S]*\$16\.065[\s\S]*\$12\.393[\s\S]*\$17\.442/], [['cuánto me pagan por trabajar un domingo si gano 2.500.000'], /\$22\.619/], [['me armas un presupuesto?'], /cuánto te entra/i], [['llevo gastado como 300 esta semana', '20 mil en taxi', 'cuánto llevo'], /\$320\.000/], [['heredé 80 millones'], /con calma/, /Qué bueno/],
  /* Conversaciones largas, con datos sueltos y preguntas después del consejo */
  [['debo 5 millones en la tarjeta y 2 millones a mi cuñado', 'la tarjeta me cobra 27% anual y pago 250 mil', 'a mi cuñado no le pago intereses, le doy 100 mil al mes', 'no', 'podría 100 más'], /350 mil al mes[\s\S]*Lo de tu cuñado: \$2\.000\.000, sin intereses[\s\S]*18 meses/],
  [['debo 5 millones en la tarjeta y 2 millones a mi cuñado', 'la tarjeta me cobra 27% anual y pago 250 mil', 'no le pago intereses, le doy 100 mil al mes', 'no', 'podría 100 más', 'y cómo organizo el resto del mes', 'gano 2.600.000', 'arriendo 700, mercado 500, colegio 180, servicios 150, buses 120'], /Deudas: \$350\.000[\s\S]*Queda: \$600\.000/],
  [['tarjeta visa 4.5 millones, tarjeta éxito 1.2 millones, libranza 12 millones', 'la visa al 28% y pago 200, la éxito también al 28 y pago 120, la libranza al 18 y pago 380', 'no', '150'], /La tarjeta Éxito: \$1\.200\.000[\s\S]*La tarjeta Visa: \$4\.500\.000[\s\S]*La libranza: \$12\.000\.000/],
  [['me pagaron la liquidación, 7 millones, y me quedé sin trabajo', 'debo 2 millones en la tarjeta', 'como 1.800.000 entre todo'], /unos 4 meses[\s\S]*caja de compensación/, /En qué estás atrasado/], [['me pagaron la liquidación, 7 millones, y me quedé sin trabajo', 'debo 2 millones en la tarjeta', 'como 1.800.000 entre todo', 'cuánto me dura?'], /hasta mayo/], [['me pagaron la liquidación, 7 millones, y me quedé sin trabajo', 'no debo', '1.800.000', 'y si saco un cdt con eso?'], /Solo con una parte/],
  [['quiero comprar apartamento', 'ganamos 5 millones entre mi esposo y yo', 'tenemos 30 millones ahorrados', 'es de 180 millones', 'estamos pagando un carro, 600 al mes', 'cuánto tendría que ganar para que me presten?'], /deberían entrar unos 6,2 millones; hoy entran 5 millones/], [['quiero comprar apartamento', 'ganamos 5 millones', 'es de 180 millones', '30 millones', 'pagamos 600 de cuota del carro', 'no'], /contando los 600 mil[\s\S]*\$1\.400\.000/],
  [['me ofrecen un cdt al 13% y mi cuñado dice que mejor en cripto'], /misma cancha[\s\S]*13 %/, /señales/], [['me ofrecen un cdt al 13% y mi cuñado dice que mejor en cripto', 'son 10 millones', 'no debo nada', 'sí tengo ahorros aparte', 'los necesito en 8 meses', 'y cuánto me ganaría con el cdt?'], /10 millones en un CDT a 8 meses[\s\S]*\$827\.226/], [['quiero invertir 10 millones', 'no debo', 'sí', 'en un año', 'me cobran impuesto?'], /4 % de los intereses/],
  [['quiero comprar una moto de 9 millones a cuotas', 'en 36 meses', 'no sé la tasa, me dijeron que quedan de 390'], /36,6 % anual[\s\S]*\$390\.000/], [['quiero comprar una moto de 9 millones a cuotas', 'en 36 meses', 'quedan de 390', 'eso es mucho?'], /no es legal[\s\S]*156/], [['quiero comprar una moto de 9 millones a cuotas', 'en 36 meses', 'quedan de 390', 'y si doy 3 millones de inicial?', 'gano 1.900.000'], /\$260\.000 se lleva el 14 %[\s\S]*gasolina/],
  [['me voy a casar en noviembre y necesitamos ahorrar', 'calculamos 15 millones', 'llevamos 2 ahorrados', 'entre los dos podemos guardar 800 al mes'], /les faltarían 5 millones[\s\S]*junio de 2028/], [['trabajo por prestación de servicios y me pagan 3.500.000', 'cuánto me queda'], /\$2\.940\.530/], [['trabajo por prestación de servicios y me pagan 3.500.000', 'cuánto me queda', 'y si me contrataran laboral?'], /\$3\.514\.254/]
];
/* Una cifra que habla de otra cosa no se guarda como respuesta: [cómo empieza, lo que cuenta, dato que no debe cambiar] */
for (const [a, m, k] of [['quiero ahorrar para algo', 'mi hijo tiene 8 años', 'plazo'], ['quiero ahorrar para algo', 'trabajo hace 3 años', 'plazo'], ['quiero ahorrar para algo', 'mi esposa gana 2 millones', 'monto'], ['quiero invertir', 'tengo 45 años', 'plazo'], ['quiero invertir', 'el carro vale 40 millones', 'monto'], ['simular un crédito', 'mi hijo tiene 8 años', 'n'], ['simular un crédito', 'debo 20 millones al banco', 'monto'],
  ['fondo de emergencias', 'gano 3 millones', 'gasto'], ['fondo de emergencias', 'pago 800 mil de arriendo', 'gasto'], ['me llegó la prima', 'mi esposa gana 2 millones', 'monto'], ['me llegó la prima', 'pago 800 mil de arriendo', 'monto'], ['gastos en pareja', 'mi esposa gana 2 millones', 'yo'], ['gastos en pareja', 'debo 20 millones al banco', 'yo'], ['quiero comprar casa', 'el carro vale 40 millones', 'precio'],
  ['quiero comprar casa', 'mi esposa gana 2 millones', 'ingreso'], ['quiero organizar mi mes', 'el carro vale 40 millones', 'ingreso'], ['quiero organizar mi mes', 'tengo 6 millones ahorrados', 'ingreso'], ['estoy apretado', 'llevo 5 años con ese banco', 'cuanto']]) {
  const {st, texto} = corre(['hola', 'Ana', a, m]); vale(st.d[k] === undefined && !(st.d.items || []).length, `${a} › ${m}`, `guardó ${k}=${st.d[k]} ${JSON.stringify(st.d.items || '')}`); vale(!/no te entendí|estar seguro de entenderte|no quiero suponer/.test(texto), `${a} › ${m}`, `dijo que no entendió: ${texto.slice(0, 120)}`);
}
for (const m of ['gano 3 millones', 'pago 800 mil de arriendo', 'el carro vale 40 millones', 'somos 4 en la casa', 'llevo 5 años con ese banco', 'mi esposa gana 2 millones', 'tengo 6 millones ahorrados']) { const {st} = corre(['hola', 'Ana', 'quiero salir de deudas', m]); vale(!(st.d.l || []).length, `salir de deudas › ${m}`, `lo tomó por una deuda: ${JSON.stringify(st.d.l)}`); }
vale(corre(['hola', 'Ana', 'gastos en pareja', 'mi esposa gana 2 millones']).st.d.otro === 2e6, 'gastos en pareja › mi esposa gana 2 millones', 'no guardó lo que gana la otra persona');
vale(corre(['hola', 'Ana', 'quiero organizar mi mes', 'mi esposa gana 2 millones', '3 millones']).st.d.ingreso === 5e6, 'mi mes › mi esposa gana 2 millones › 3 millones', 'no sumó los dos ingresos');
for (const [ms, si, no] of ENTERAS) { const todo = ms.map((_, i) => corre(ms.slice(0, i + 1)).texto).join('\n'); if (!si.test(todo)) falla(ms.join(' › '), `esperaba ${si} y dijo: ${todo.slice(-700).replace(/\n/g, ' ⏎ ')}`); else if (no && no.test(todo)) falla(ms.join(' › '), `no debía decir ${no}`); else bien++; }
/* En la página web no hay nadie más atendiendo: no se puede prometer un relevo */
for (const [ms] of ENTERAS.concat(CHARLAS, [[['no sirves para nada', 'inútil', 'eres un inútil']], [['quiero hablar con una persona']], [['asdf qwer', 'zxcv asdf', 'qwer zxcv', 'poiu lkjh']], [['me quiero morir', 'necesito hablar con alguien']]])) { let st = A.nuevo(), ahora = Date.UTC(2027, 0, 13, 15); for (const m of ms) { const r = A.responder(st, m, {ahora, equipo: false}); st = r.estado; ahora += 6e4; const todo = r.respuestas.filter(x => !x.literal).map(x => x.texto).concat(r.chips).join('\n'); if (/persona del equipo|te paso con|le aviso a una|ya le aviso|hablar con una persona/i.test(todo) || r.acciones.some(a => a.a === 'persona')) falla(ms.join(' › '), `ofrece una persona que no hay: ${todo.slice(0, 300)}`); else if (!todo.trim()) falla(ms.join(' › '), 'se quedó sin respuesta'); else bien++; } }
for (const [ms, si, no] of CHARLAS) { const {texto} = corre(ms); if (!si.test(texto)) falla(ms.join(' › '), `esperaba ${si} y dijo: ${texto.slice(0, 300).replace(/\n/g, ' ⏎ ')}`); else if (no && no.test(texto)) falla(ms.join(' › '), `no debía decir ${no}`); else bien++; }

/* La liquidación, contra un caso hecho a mano: 2 millones, del 1 de marzo de 2026 al 13 de enero de 2027, sin justa causa */
{ const r = Q.liquidacion({bruto: 2e6, desde: Date.UTC(2026, 2, 1), hasta: Date.UTC(2027, 0, 13), vac: 0, despido: true}), cerca1 = (a, b, q) => vale(Math.abs(a - b) < 1, `liquidación, ${q}`, `${a} en vez de ${b}`); cerca1(r.cesantias, 2294254 * 13 / 360, 'cesantías'); cerca1(r.previas, 2249095 * 300 / 360, 'cesantías del año anterior'); cerca1(r.intPrevias, 2249095 * 300 / 360 * .1, 'intereses'); cerca1(r.vacaciones, 2e6 * 313 / 720, 'vacaciones'); cerca1(r.indemnizacion, 2e6, 'indemnización');
  const v = Q.liquidacion({bruto: 3e6, desde: Date.UTC(2023, 6, 1), hasta: Date.UTC(2026, 5, 30), vac: 45, despido: true}); cerca1(v.diasInd, 30 + 2 * 20, 'días de indemnización con tres años'); cerca1(v.vacaciones, 0, 'vacaciones ya tomadas'); cerca1(v.prima, (3e6 + 249095) / 2, 'prima de un semestre completo'); const alto = Q.liquidacion({bruto: 25e6, desde: Date.UTC(2024, 6, 1), hasta: Date.UTC(2026, 5, 30), vac: 0, despido: true}); cerca1(alto.diasInd, 35, 'días de indemnización con sueldo alto'); }
/* Las cuentas, contra la fórmula y contra una simulación mes a mes */
for (const [p, mv, n] of [[1e6, .02, 12], [5e6, .0211, 36], [2e8, .0102, 240], [3e6, 0, 10]]) { const c = Q.cuota(p, mv, n); let s = p; for (let i = 0; i < n; i++) s = s * (1 + mv) - c; vale(Math.abs(s) < 1, `cuota ${p}`, `queda un saldo de ${s}`); vale(Math.abs(Q.tasaDe(p, c, n) - mv) < 1e-6, `tasa de ${p}`, `${Q.tasaDe(p, c, n)} en vez de ${mv}`); }
{ const d = [{saldo: 4e6, mv: .021, cuota: 2e5}, {saldo: 9e6, mv: .018, cuota: 4e5}, {saldo: 1e6, mv: .01, cuota: 1e5}]; for (const e of [0, 1e5, 3e5]) { const a = Q.plan(d, e, 'cara'), b = Q.plan(d, e, 'chica'), h = Q.plan(d, 0, 'nada'); vale(a.intereses <= b.intereses + 1, `plan con ${e}`, 'pagar la cara primero debería costar menos'); vale(a.meses <= h.meses, `plan con ${e}`, 'el plan tarda más que no hacer nada'); } }
{ let s = 0; const a = Q.aporte(6e6, 1e6, 12, .008); s = 1e6; for (let i = 0; i < 12; i++) s = s * 1.008 + a; vale(Math.abs(s - 6e6) < 1, 'aporte a una meta', `llega a ${s}`); }

for (const [ms] of CHARLAS.concat(RUTA.map(([, m]) => [[m]]), SABE.map(([, m]) => [[m]]))) { const {st} = corre(['Buenos días, ¿me puede ayudar por favor?', ...ms.filter(m => !/^(no quiero vivir|borra mis)/.test(m)), 'gracias, muy amable']); if (st.yo.trato === 'usted') bien++; }
const bolsa = [...new Set(CHARLAS.flatMap(c => c[0]).concat(RUTA.map(x => x[1]), SABE.map(x => x[1]), require('fs').readFileSync(`${__dirname}/frases_warren.txt`, 'utf8').split('\n').filter(Boolean).map(l => l.split(' | ')[0]), ['sí', 'no', 'no sé', 'ok', 'por qué', 'por qué?', 'y ahora qué hago', 'no entiendo', 'eso no me sirve', '???', '10', '2 millones', 'jajaja', 'otra cosa', 'es muy difícil', 'uy no', 'cuánto', '1', 'mañana te digo', 'lo voy a pensar', 'explícame mejor', 'ya', 'nada', 'x', '50 mil', '3', 'cambiar un dato', 'y si pago más', 'con menos cuotas']))]; let s = 23; const azar = n => (s = (s * 16807) % 2147483647) % n;
for (let i = 0; i < 3000; i++) { const ms = Array.from({length: 7}, () => bolsa[azar(bolsa.length)]); if (i % 3 === 0) ms.unshift('Buenas, ¿usted me puede ayudar?'); try { corre(ms, undefined, i % 2 ? 'usted' : null); bien++; } catch (e) { falla(ms.join(' › '), e.stack.split('\n').slice(0, 3).join(' ')); } }
/* 6. Frases sueltas de la vida real, revisadas a ojo: a dónde va cada una, de tú y de usted */
const destino = require('./fija.js'); for (const l of require('fs').readFileSync(`${__dirname}/frases_warren.txt`, 'utf8').split('\n').filter(Boolean)) { const [m, va] = l.split(' | '), d = destino(m, {q: 'warren'}); d === va ? bien++ : falla(m, `fue a «${d}» y debía ir a «${va}»`); corre(['hola', 'Marcela', m]); corre(['Buenos días, ¿me puede ayudar por favor?', 'Marcela', m]); bien++; }
console.log(`${mal ? '✗' : '✓'} Warren: ${bien} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
