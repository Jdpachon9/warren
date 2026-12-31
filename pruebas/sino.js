/* Las preguntas de sí o no, contestadas como contesta la gente. node pruebas/sino.js
   Un «no» leído como «sí» cambia el consejo por completo, así que cada pregunta tiene su lista. */
const X = require('../motor/texto.js'), norm = X.norm;
const SI = ['sí', 'si', 'sí señora', 'claro', 'sii', 'claro que sí', 'sí, así es', 'correcto', 'aja', 'pues sí', 'la verdad sí', 'lamentablemente sí', 'sí, por desgracia', 'creo que sí'];
const NO = ['no', 'no señora', 'nop', 'noo', 'para nada', 'no, gracias a Dios', 'gracias a Dios no', 'por fortuna no', 'afortunadamente no', 'que yo sepa no', 'pues no', 'la verdad no', 'creo que no', 'por suerte no', 'todavía no', 'no, ninguno', 'no, nada'];
const NADIE = ['nadie', 'no, nadie', 'ninguno', 'a nadie'];
const LISTA = {
  violeta: {
    'siniestro.heridos': {d: {caso: 'choque'}, si: ['hay un herido', 'sí, un herido', 'el del otro carro está herido', 'mi hijo se golpeó y le duele el cuello', 'me duele la espalda', 'hay dos lesionados', 'se partió el brazo', 'está en el hospital', 'no estoy bien, me duele la cabeza', 'no hay heridos en mi carro, pero en el otro sí hay un herido', 'uno está sangrando', 'el motociclista quedó lastimado', 'no, bueno, hay un lesionado leve'],
      no: [...NADIE, 'no hay heridos', 'no hubo heridos', 'no hay ningún herido', 'nadie salió herido', 'no se lastimó nadie', 'no hay nadie herido', 'sin heridos', 'solo daños', 'solo latas', 'solamente daños materiales', 'todos estamos bien', 'estamos bien', 'salimos ilesos', 'no pasó nada grave', 'no hay lesionados', 'no hay heridos gracias a Dios', 'ningún herido', 'solo el susto', 'ninguna persona herida', 'todos bien', 'no tenemos heridos', 'no, solo daños', 'no hay muertos ni heridos', 'no hubo necesidad de ambulancia'], duda: ['no sé', 'no sé si hay heridos', 'no estoy seguro']},
    'auto.credito': {si: ['sí, con el banco', 'lo estoy pagando', 'tiene prenda', 'todavía debo del carro', 'me faltan 12 cuotas', 'es a crédito'], no: ['no tiene crédito', 'no lo estoy pagando', 'ya es mío', 'ya lo pagué', 'es mío', 'no debo nada', 'sin prenda', 'no tiene prenda', 'no, de contado', 'está pago']},
    'moto.familia': {si: ['tengo dos hijos', 'mi mamá depende de mí', 'sí, mis hijos'], no: [...NADIE, 'vivo solo', 'nadie depende de mí', 'no tengo hijos', 'no, soy solo']},
    'soat.viejo': {si: ['tiene más de 10 años', 'sí, es vieja', 'es del 2012'], no: ['es nuevo', 'menos de diez', 'no es viejo', 'no tiene más de 10', 'es del 2024']},
    'hogar.hipoteca': {si: ['tenemos hipoteca', 'la estamos pagando', 'sí, con el Fondo Nacional', 'es leasing'], no: ['no tiene hipoteca', 'ya es mía', 'ya la pagué', 'no la estoy pagando', 'sin hipoteca', 'no tengo crédito de vivienda', 'es propia', 'está paga']},
    'hogar.zona': {si: ['hay una quebrada cerca', 'sí, se inundó hace dos años', 'queda en una ladera', 'cerca al río'], no: ['no queda cerca de ningún río', 'no se ha inundado', 'no hay quebradas', 'ninguna de esas', 'no, nada de eso', 'nunca se ha inundado', 'está lejos del río']},
    'salud.pre': {si: ['mi mamá es diabética', 'mi papá es hipertenso', 'estoy en tratamiento', 'tengo una cirugía pendiente', 'sí, uno'], no: [...NADIE, 'todos sanos', 'nadie está en tratamiento', 'no tenemos enfermedades', 'no hay nadie enfermo', 'ninguno está enfermo', 'no tengo ninguna enfermedad', 'todos estamos bien', 'estamos sanos']},
    'exequias.ya': {si: ['ya tengo uno', 'me lo descuentan', 'sí, en el recibo de la luz', 'lo pago en la cooperativa'], no: [...NADIE, 'no tengo', 'no pago ninguno', 'no me descuentan nada', 'no, todavía no', 'ninguno tiene']},
    'exequias.mayores': {si: ['mi mamá tiene 70', 'mis papás', 'mi abuela', 'sí, mi papá de 68 años'], no: [...NADIE, 'todos somos jóvenes', 'no hay mayores de 65', 'nadie pasa de 60', 'no, ninguno es mayor de 65']},
    'viaje.condicion': {si: ['mi esposa está embarazada', 'vamos a bucear', 'viaja mi abuela', 'sí, mi mamá de 70'], no: [...NADIE, 'nada de eso', 'nadie está en embarazo', 'no hay embarazadas', 'ninguno está enfermo', 'no, todos sanos', 'sin enfermedades', 'no vamos a hacer deportes']},
    'renueva.reclamo': {si: ['sí reclamé', 'tuve un choque', 'hice un reclamo en marzo', 'lo usé una vez'], no: ['no reclamé', 'nunca lo usé', 'ninguno', 'no hice ningún reclamo', 'no tuve choques', 'no lo usé', 'cero reclamos', 'no he reclamado nada']}
  },
  warren: {
    'invertir.deudas': {si: ['tengo una tarjeta', 'debo la tarjeta de crédito', 'sí, la tarjeta', 'estoy pagando un préstamo', 'tengo deudas'], no: ['no tengo deudas', 'no debo nada', 'sin deudas', 'cero deudas', 'ninguna', 'no debo la tarjeta', 'nada', 'no tengo ninguna deuda', 'no tengo tarjetas ni créditos', 'estoy al día y sin deudas']},
    'invertir.fondo': {si: ['tengo mi fondo', 'sí, tengo otro ahorro', 'ya lo tengo', 'tengo un colchón'], no: ['no tengo fondo', 'no tengo ahorros', 'eso es todo lo que tengo', 'es lo único que tengo', 'no, solo eso', 'nada más', 'no tengo nada más']},
    'renta.movio': {si: ['sí, más', 'claro, mucho más'], no: ['no creo', 'mucho menos', 'no llego a eso', 'ni de lejos', 'jamás', 'no tanto']}
  }
};
let bien = 0; const mal = [];
const HAY = Object.keys(LISTA).filter(q => require('fs').existsSync(`${__dirname}/../${q}/${q}.js`));
for (const q of HAY) { const A = require(`../${q}/${q}.js`);
  for (const [clave, l] of Object.entries(LISTA[q])) { const [k, id] = clave.split('.'), p = A.D.temas[k].preguntas.find(x => x.id === id);
    const lee = f => { const t = X.jerga ? X.jerga(norm(f)) : norm(f); const v = p.lee(t, true, f, {...(l.d || {})}, A.nuevo(), {ahora: Date.UTC(2027, 0, 13, 15)}); return v && typeof v === 'object' && v.set ? v.set[id] : v; };
    for (const [espera, frases] of [[true, SI.concat(l.si)], [false, NO.concat(l.no)], [undefined, l.duda || []]]) for (const f of frases) { const v = lee(f); v === espera ? bien++ : mal.push(`${q} ${clave}: «${f}» → ${v}, se esperaba ${espera}`); } } }
if (require.main === module) { console.log(mal.join('\n')); console.log(`${mal.length ? '✗' : '✓'} Sí y no: ${bien} bien, ${mal.length} mal`); process.exit(mal.length ? 1 : 0); }
module.exports = {bien, mal};
