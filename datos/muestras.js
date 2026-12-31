/* Conversaciones grabadas con las respuestas reales de Warren. Se regeneran con web/graba.js */
window.MUESTRAS = {
 "mes": [
  {
   "yo": "Gano 2,8 millones y no sé en qué se me va",
   "el": [
    "Entran 2,8 millones. Ahora dime en qué se te va, así como salga. Por ejemplo: «arriendo 900, mercado 600, buses 200, tarjeta 300»."
   ]
  },
  {
   "yo": "Arriendo 850, mercado 550, buses 180, tarjeta 300, salidas y domicilios 480",
   "el": [
    "Perfecto, ya se empieza a ver.",
    "Me faltan los servicios. ¿Cuánto, más o menos?"
   ]
  },
  {
   "yo": "Servicios 210",
   "el": [
    "El mes cierra, con $230.000 libres.",
    {
     "fijo": "Tu mes, ordenado:\nEntra: $2.800.000\n• Vivienda: $850.000 (30 %)\n• Mercado: $550.000 (20 %)\n• Gustos: $480.000 (17 %)\n• Deudas: $300.000 (11 %)\n• Servicios: $210.000 (8 %)\n• Transporte: $180.000 (6 %)\nSale: $2.570.000\nQueda: $230.000"
    },
    {
     "fijo": "Lo que haría este mes:\n1. Baja los gustos de 480 mil a 430 mil. Son 50 mil al mes, 600 mil al año.\n2. Separa 190 mil el mismo día que te pagan, en una cuenta aparte. En un año son 2,28 millones.\n3. Entre mercado y gustos tienes 225 mil por semana. Es más fácil cuidar una semana que un mes entero."
    },
    "Lo que casi nadie cuenta: los gastos que llegan una vez al año, como el SOAT, los útiles o diciembre. Súmalos, divídelos en doce y guarda esa parte cada mes.",
    "¿Te ayudo a seguirle la pista? Me vas contando lo que gastas y te aviso cuánto queda."
   ]
  }
 ],
 "casa": [
  {
   "yo": "Queremos comprar un apartamento de 230 millones",
   "el": [
    "Es la cuenta más grande de la vida, así que hagámosla bien. ¿Cuánto entra al mes entre quienes van a comprar?"
   ]
  },
  {
   "yo": "Entre los dos ganamos 6 millones",
   "el": [
    "¿Con cuánto cuentas para la cuota inicial? Suma ahorros, cesantías y subsidio, si tienes."
   ]
  },
  {
   "yo": "Tenemos 45 millones",
   "el": [
    "¿Ya te ofrecieron una tasa? Si no, hago la cuenta con 13 % anual y después la ajustas."
   ]
  },
  {
   "yo": "No, todavía no",
   "el": [
    "Está al límite. Se puede, pero sin espacio para imprevistos. Para una cuota cómoda, el precio debería rondar 206 millones.",
    {
     "fijo": "La cuenta:\n• Cuota que puedes pagar (30 %): $1.800.000\n• Crédito que sostiene esa cuota, a 20 años y 13 %: 161 millones\n• Para este necesitas 185 millones, con cuota de $2.073.784: el 35 % de lo que entra\n• Cuota inicial del 30 %: 69 millones. Te faltan 24 millones"
    },
    {
     "fijo": "Antes de firmar:\n• Guarda además un 3 % del precio para escritura, registro e impuestos.\n• Suma administración, predial y servicios. No aparecen en la cuota, pero llegan cada mes.\n• Compara tasas en al menos tres entidades. En 20 años, un punto de más son varios millones.\n• No entregues separación sin leer cuándo te la devuelven si el banco no aprueba."
    },
    "Lo que casi nadie hace: abonar a capital los primeros años. Es cuando casi toda la cuota son intereses, y ahí cada peso rinde más.",
    "¿Armamos el plan para la cuota inicial?"
   ]
  }
 ],
 "deudas": [
  {
   "yo": "Debo 4 millones en la tarjeta al 28 % y pago 200 mil, y 6 millones al banco al 22 % con cuota de 320 mil",
   "el": [
    "¿Tienes otra deuda?"
   ]
  },
  {
   "yo": "No, es todo",
   "el": [
    "Son 2 deudas por 10 millones. ¿Cuánto más podrías poner al mes, aparte de esas cuotas? Aunque sea poco, cambia mucho."
   ]
  },
  {
   "yo": "Podría poner 150 mil más",
   "el": [
    "Una a la vez, empezando por la más cara. En las demás paga la cuota normal. Cuando termines una, su cuota completa pasa a la siguiente: tú pagas lo mismo cada mes, pero cada deuda cae más rápido.",
    {
     "fijo": "El orden:\n1. La tarjeta: $4.000.000 al 28 % anual. Aquí va todo lo que puedas: 350 mil al mes\n2. El préstamo: $6.000.000 al 22 % anual"
    },
    {
     "fijo": "Así cambia el final:\n• Como vas hoy: 2 años y 3 meses y $2.482.764 de intereses\n• Con 150 mil más al mes, en este orden: 18 meses y $1.749.147\n• Te ahorras $733.617 y 9 meses"
    },
    "Mientras la pagas, no uses la tarjeta. Cada compra nueva borra parte de lo que avanzaste.",
    "Lo que casi nadie hace: decirle a la entidad, por escrito, que el abono extra es a capital y para reducir el plazo. Si no lo dices, lo pueden tomar como cuotas adelantadas.",
    "¿Te dejo escrita la carta para que tus abonos vayan a capital?"
   ]
  }
 ],
 "invertir": [
  {
   "yo": "Tengo 8 millones ahorrados, ¿dónde los pongo?",
   "el": [
    "Vamos con calma. En inversiones, las preguntas importan más que el producto. ¿Tienes deudas con intereses, como tarjeta o crédito de consumo?"
   ]
  },
  {
   "yo": "No debo nada",
   "el": [
    "Aparte de esa plata, ¿tienes guardado lo de unos tres meses de gastos?"
   ]
  },
  {
   "yo": "Sí, tengo otro ahorro para emergencias",
   "el": [
    "Listo. ¿Cuándo vas a necesitar esa plata?"
   ]
  },
  {
   "yo": "Los necesito en un año",
   "el": [
    "Para ese plazo, lo natural es un CDT o un fondo conservador. Sabes cuánto vas a ganar o casi, y no te quita el sueño.",
    {
     "fijo": "En este orden:\n• CDT al plazo que necesitas. Compara la tasa efectiva anual: en diciembre de 2026 el promedio a un año era 12,7 %.\n• Una escalera: repartes la plata en tres CDT que vencen en fechas distintas. Así cada tanto recibes una parte y no quedas amarrado.\n• Fondo de inversión colectiva de renta fija: se puede sacar en pocos días, pero su valor se mueve un poco."
    },
    {
     "fijo": "Un ejemplo con 8 millones en un CDT a 12 meses, al 12,7 % anual:\n• Rinde $1.014.400\n• Le retienen $40.576 de impuesto\n• Recibes $8.973.824\n• Descontando una inflación de 6,6 %, ganas de verdad $416.642"
    },
    "Si alguien te ofrece mucho más que esto y «garantizado», desconfía. Me lo puedes contar y lo revisamos.",
    "Te explico tipos de inversión, no productos. Antes de decidir, compara tres entidades vigiladas por la Superintendencia Financiera."
   ]
  }
 ],
 "meta": [
  {
   "yo": "Quiero ahorrar 6 millones para un viaje en diciembre",
   "el": [
    "Qué bueno. Una meta con fecha deja de ser un sueño y se vuelve una cuota. ¿Ya tienes algo guardado para eso?"
   ]
  },
  {
   "yo": "Tengo 800 mil",
   "el": [
    "Son $473.000 al mes durante 11 meses. Te faltan 5,2 millones, y así llegas en diciembre de 2027. Por quincena serían $236.500.",
    {
     "fijo": "Para que se cumpla:\n• Si te aprieta, en 22 meses serían $237.000. Es mejor una cuota que sostengas que una que abandones a los dos meses.\n• Guárdala aparte y pásala a un CDT cuando junte una suma redonda, con vencimiento antes de la fecha. Con los rendimientos, la cuota podría bajar a unos 449 mil.\n• Ponla en automático para el día que te pagan. Si esperas a ver qué sobra, casi nunca sobra."
    },
    "Lo que casi nadie suma: los gastos de allá. Agrega comida, transporte y un colchón del 15 % para imprevistos.",
    "¿Te explico dónde conviene guardarla?"
   ]
  },
  {
   "yo": "¿Dónde los guardo?",
   "el": [
    "Busca una cuenta de ahorros aparte de la del sueldo que cumpla cuatro cosas: vigilada por la Superintendencia Financiera, cubierta por Fogafín, sin cuota de manejo y con un interés que valga la pena. Las digitales suelen pagar mejor que las tradicionales.",
    "Pregunta si esa tasa aplica desde el primer peso o solo hasta cierto saldo, y si te la mantienen o es una promoción. Y ponle nombre: «emergencias», «viaje»."
   ]
  }
 ],
 "estafa": [
  {
   "yo": "Me invitaron a un grupo de WhatsApp: pones 500 mil y te devuelven 2 millones en un mes, y ganas más si llevas gente",
   "el": [
    "No le des un peso. Tiene las señales de una estafa.",
    {
     "fijo": "Lo que veo:\n• Promete convertir 500 mil en 2 millones en 1 mes. Eso equivale a multiplicar la plata por más de cien en un año. Un CDT paga cerca del 13 %.\n• Ganas por traer a más gente. Así funcionan las pirámides: pagan con la plata del que entra después.\n• Llegó por redes o por un chat, sin una oficina ni un contrato claro."
    },
    "Si ya les diste datos, cambia tus claves. Y si te invitó alguien cercano, seguramente también lo engañaron: muéstrale esto con cariño."
   ]
  },
  {
   "yo": "¿Y cómo sé cuáles son de verdad?",
   "el": [
    "Tres comprobaciones. Que el nombre exacto aparezca en la lista de entidades vigiladas de la Superintendencia Financiera; el registro en la Cámara de Comercio no basta. Que el contrato diga qué hacen con tu plata y cómo la sacas. Y que lo que prometen sea parecido a lo que paga el mercado.",
    "Si te afanan, te piden traer gente o te garantizan ganancias, ahí se acaba el análisis."
   ]
  }
 ]
};
