<p><a href="https://juandavidpachonmoya.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="marca/jd-linea-claro.svg"><img src="marca/jd-linea.svg" alt="Juan David Pachón Moya" height="32"></picture></a></p>

# Warren

Warren es un asesor virtual de finanzas personales para Colombia. Organiza los ingresos y los gastos del mes, lleva el registro de lo que se gasta, arma el plan para salir de deudas, calcula créditos, metas de ahorro y la liquidación de un contrato laboral, explica los tipos de inversión y advierte cuándo una oferta tiene señales de estafa.

- [Visitar la página](https://jdpachon9.github.io/warren/)
- [Probar el chat](https://jdpachon9.github.io/warren/probar/)
- [Política de datos](https://jdpachon9.github.io/warren/privacidad.html)

[![Portada de Warren: el estado de un mes, con los gastos ordenados y lo que queda](imagenes/compartir.jpg)](https://jdpachon9.github.io/warren/)

## El problema

En diciembre de 2025 los hogares colombianos ahorraban el 7,2 % de su ingreso disponible ([Banco de la República](https://repositorio.banrep.gov.co/bitstreams/3f9ac784-cb15-4a6f-add4-b71666aa85eb/download)). Las aplicaciones de presupuesto piden clasificar cada gasto o conectar la cuenta del banco, y la mayoría se abandona antes de que muestre algo útil.

Warren parte de un canal que la gente ya usa. La persona escribe «gasté 45 en mercado y 12 en taxi» y el registro queda hecho; pregunta «¿cuánto llevo?» y recibe el total por categoría y lo que le queda.

## Cómo funciona

```mermaid
flowchart TD
  A[Mensaje de la persona: texto, audio o foto] --> B[Las reglas identifican el tema y las cifras]
  B --> C{¿Falta un dato?}
  C -- Sí --> D[Una sola pregunta]
  C -- No --> E[Cuenta, plan o advertencia]
  D --> F[La IA redacta con naturalidad]
  E --> F
  F --> G{¿Agregó una cifra, una marca o una promesa?}
  G -- Sí --> H[Se envía el texto de las reglas]
  G -- No --> I[Se envía el texto de la IA]
```

- **Las cuentas las hace el código.** Cuotas, tasas equivalentes, orden de pago de las deudas, sueldo neto, liquidación laboral y rendimiento de un CDT salen de fórmulas que se pueden revisar en [`warren/cuentas.js`](warren/cuentas.js).
- **La IA pone la voz.** Un filtro compara lo que redactó con lo que calcularon las reglas y descarta la respuesta si aparece un número nuevo.
- **Entiende cómo se habla de dinero en Colombia.** «Dos palos y medio», «el mínimo», «200 lucas» o «850» cuando se trata de un arriendo.
- **Sigue el hilo.** Una frase corta se interpreta con lo que se venía hablando: después de «me escribió la DIAN», «dice que son 3 millones» no necesita más explicación.
- **Trata de usted.** Cambia al tuteo solo si la persona lo pide.
- **Protege a la persona.** Reconoce esquemas piramidales, créditos que cobran por adelantado y amenazas de prestamistas, y remite a la línea del Gaula cuando hay extorsión.

Warren no recibe ni mueve dinero, no se conecta a cuentas bancarias y no pide claves.

## Fuentes de las cifras

| Dato | Fuente |
|---|---|
| Salario mínimo y auxilio de transporte 2027 | Decretos 1985 y 1986 de 2026 |
| UVT 2027 | Resolución DIAN 000045 de 2026 |
| Retención, aportes a salud y tope para declarar renta | Ley 2646 de 2026 |
| Horas extras y recargos | Código Sustantivo del Trabajo y leyes 2101 de 2021 y 2466 de 2025 |
| Liquidación e indemnización por despido | Código Sustantivo del Trabajo, artículos 64, 65, 186, 249 y 306 |
| Tasa máxima legal | Certificación mensual de la Superintendencia Financiera |
| Inflación | DANE |
| Tasa de intervención y CDT | Banco de la República |
| Insolvencia, cobranza y prepago | Leyes 2445 de 2025, 2300 de 2023 y 1555 de 2012 |
| Cobro coactivo de impuestos | Estatuto Tributario, artículos 814, 828, 830 y 837-1 |

Todas están en un solo archivo, [`warren/cifras.js`](warren/cifras.js). Las del año se actualizan en enero; la tasa máxima, la inflación y el CDT, cada mes.

## Canales

La página funciona en GitHub Pages y no envía datos a ningún servidor: el asistente corre en el navegador. Para WhatsApp, Instagram y Messenger, el mismo asistente se publica con [`servidor/`](servidor/servidor.js), escrito en Node sin dependencias. Además de conversar, el servidor:

- espera a que la persona termine de escribir y responde una sola vez;
- transcribe audios y lee fotos de recibos y extractos;
- entrega el caso resumido a una persona del equipo, que contesta desde su propio WhatsApp;
- guarda las conversaciones cifradas, sin el número de teléfono, y las borra cuando se lo piden.

Los números y enlaces de cada canal se escriben en [`contacto.js`](contacto.js). Mientras estén vacíos, la página invita a probar el chat y el asistente aclara que atiende solo, sin ofrecer un relevo que no existe.

## Ejecución

```bash
python3 -m http.server 8000     # la página, en http://localhost:8000
npm test                        # todas las pruebas
node pruebas/habla.js warren "gano 2,8 millones y no me alcanza"
npm start                       # el servidor; pide las variables descritas en servidor/servidor.js
```

En Cloud Run, con las claves en Secret Manager y Firestore como memoria:

```bash
gcloud run deploy warren --source . --region us-central1 --allow-unauthenticated --max-instances 3 \
  --set-env-vars MEMORIA=firestore,WHATSAPP_PHONE_ID=…,URL_PRIVACIDAD=https://jdpachon9.github.io/warren/privacidad.html \
  --set-secrets META_VERIFY_TOKEN=…,META_APP_SECRET=…,WHATSAPP_TOKEN=…,GEMINI_API_KEY=…,SECRETO=…
```

En Firestore conviene crear una política de TTL sobre el campo `vence` de las colecciones `charlas` y `vistos`, para que lo vencido se elimine solo.

## Pruebas

Las pruebas cubren 550 frases escritas como escribe la gente, 37 conversaciones largas revisadas de principio a fin, 127 respuestas de sí o no, 119 respuestas a preguntas de escoger, tres mil conversaciones al azar, las fórmulas financieras contra valores conocidos, el filtro de la IA y el servidor completo con Meta, Gemini y Firestore simulados. El servidor aún no está conectado a cuentas reales de Meta.

## Alcance

Warren educa y hace cuentas. Explica qué tipo de inversión sirve para cada plazo, pero no recomienda un producto ni una entidad: esa recomendación profesional está reservada a asesores autorizados (Decreto 661 de 2018). La política de WhatsApp para empresas prohíbe además ofrecer préstamos de corto plazo y cobranza por ese canal, y el asistente no hace ninguna de las dos.

## Estructura

| Carpeta | Contenido |
|---|---|
| `warren/` | El oficio: temas, preguntas, respuestas, cuaderno de gastos, fórmulas y cifras |
| `motor/` | La conversación, compartida con [Violeta](https://github.com/Jdpachon9/violeta), asesora de seguros |
| `servidor/` | WhatsApp, Instagram y Messenger |
| `probar/` | El chat, con los casos frecuentes y las notas que toma el asesor |
| `index.html`, `estilo.css`, `pagina.js` | La página: el estado del mes, el plan de deudas, las compras a cuotas y las ofertas de inversión |
| `grabado.js` | El fondo de la portada: cada línea es lo que gana un mismo ahorro en treinta años a una tasa distinta |
| `pruebas/` | Las pruebas |

La tipografía Archivo se usa bajo la licencia SIL Open Font; el texto está en `fuentes/`.

La idea del producto es mía: un asesor de finanzas personales por chat que ayuda a organizar ingresos, gastos e inversiones. Se desarrolló con asistencia de inteligencia artificial, que abarcó el código, las respuestas y el diseño de la página.

[LinkedIn](https://www.linkedin.com/in/juan-david-pachon-moya-00554417b/)
