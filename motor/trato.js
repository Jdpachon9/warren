/* El trato: cómo se llama la persona, si se le habla de tú o de usted, y cómo llega: con afán, con un problema, de duelo o de
   mal genio. Aquí no se recomienda nada: solo se escucha. */
(function (raiz) {
  'use strict';
  const X = raiz.Texto || (typeof require !== 'undefined' ? require('./texto.js') : null);
  const {norm} = X;

  /* ---------- El nombre ---------- */
  const NOMBRES = `María Ana Luisa Laura Carolina Marcela Claudia Sandra Patricia Diana Paola Andrea Adriana Mónica Natalia Catalina Camila Valentina Daniela Juliana Alejandra Angélica Ángela Angie
    Viviana Liliana Luz Gloria Martha Marta Olga Blanca Rosa Beatriz Cecilia Carmen Esperanza Teresa Yolanda Stella Estela Nelly Nubia Myriam Miriam Amparo Consuelo Elizabeth Isabel Isabella Sofía
    Sara Sarah Mariana Manuela Gabriela Paula Tatiana Johana Johanna Yohana Yesenia Jessica Yessica Vanessa Vanesa Lorena Milena Leidy Leydi Heidy Ingrid Karen Karina Katherine Catherine Katerin Kelly
    Erika Érica Fernanda Estefanía Stefanía Stephanie Nicol Nicole Salomé Antonia Emilia Elena Helena Eliana Lina Linda Lida Lucía Lucero Magda Magdalena Margarita Maritza Marisol Mercedes Nancy Nidia
    Nora Norma Pilar Rocío Ruth Silvia Sonia Susana Victoria Verónica Violeta Ximena Jimena Yamile Yaneth Janeth Zulma Zoraida Aura Alba Alicia Amanda Amalia Aída Bibiana Brenda Constanza Cristina
    Dayana Deisy Daisy Dora Edith Edna Elsa Elvira Esther Eugenia Eva Fabiola Flor Francy Geraldine Gina Graciela Inés Irene Irma Jazmín Yazmín Josefina Julia Julieta Karol Carol Leonor Ligia Luciana
    Marina Melissa Melisa Michelle Miryam Nathalia Nathaly Nataly Omaira Raquel Rebeca Regina Rosalba Rubiela Shirley Tania Valeria Wendy Zaira Ivonne Yvonne Dolly Mayra Maira Marleny Rosario Abril
    Alexandra Alison Allison Lizeth Lisbeth Liseth Jenny Yenny Yuli Yuliana Yurany Yudy Judy Judith Sindy Cindy Luna Celeste Martina Guadalupe Renata Ariana Samantha Juana Soledad Dolores Lili Lily
    Mafe Majo Caro Pao Lau Nata Cami Dani Juli Vale Andre
    Juan José Luis Carlos Jorge Andrés David Daniel Diego Camilo Felipe Santiago Sebastián Nicolás Alejandro Julián Mauricio Fernando Javier Jaime Jairo Jhon John Jon Jhonatan Jonathan Miguel Ángel Manuel
    Mario Óscar Pablo Pedro Ricardo Roberto Rodrigo Sergio Víctor William Wilson Wilmer Alberto Alfonso Alfredo Álvaro Antonio Armando Arturo Augusto César Cristian Christian Cristhian Édgar Eduardo Edwin
    Enrique Ernesto Esteban Eugenio Fabián Fabio Francisco Freddy Fredy Gabriel Germán Gerardo Giovanni Giovanny Gonzalo Guillermo Gustavo Harold Héctor Henry Hernán Hernando Hugo Humberto Iván Jesús
    Joaquín Joel Johan Yohan Julio Kevin Leonardo Leonel Marco Marcos Martín Mateo Matías Milton Nelson Néstor Omar Orlando Rafael Ramiro Ramón Raúl Rubén Samuel Saúl Simón Tomás Tobías Vicente Walter
    Yeison Jeison Jason Yesid Jhony Johnny Jerónimo Emiliano Emmanuel Emanuel Gilberto Heriberto Ignacio Isaac Ismael Jacobo Lucas Lorenzo Maximiliano Noel Norberto Reinaldo Reynaldo Rolando Salvador
    Robinson Brayan Bryan Stiven Steven Duván Ferney Arley Libardo Efraín Elkin Eder Dairo Darío Danilo Adolfo Abel Adrián Alexis Alex Alexánder Alexander Alan Aldo Benjamín Bernardo Boris Bruno Claudio
    Clemente Didier Dylan Elías Eliécer Emilio Federico Félix Gregorio Ian Jean Jordan Leandro León Marlon Maicol Michael Moisés Octavio Oswaldo Patricio René Richard Rigoberto Rogelio Román Samir
    Uriel Valentín Warren Wilfredo Yamid Thiago Leo Santi Sebas Nico Juanjo Juancho Pipe`.split(/\s+/);
  const POR_NORMA = Object.fromEntries(NOMBRES.map(n => [norm(n), n]));
  const COMPUESTOS = /^(maria|luz|ana|juan|jose|luis|carlos|jhon|john|miguel|marta|martha|rosa|gloria|blanca|claudia|diana|sandra|carmen|angela|laura|paula|andres|jorge|cristian|oscar|diego|victor|hector)$/;
  const esNombre = p => POR_NORMA[norm(p).replace(/[^a-z]/g, '')] || null;
  function deLista(palabras) { // «luz marina ortiz» → «Luz Marina»
    const a = esNombre(palabras[0] || ''), b = esNombre(palabras[1] || '');
    return a ? (b && COMPUESTOS.test(norm(a)) ? `${a} ${b}` : a) : null;
  }
  /* Un perfil de WhatsApp puede decir «Marcela Ruiz» o «Bendecida 🌸». Solo se usa si empieza por un nombre conocido. */
  const dePerfil = perfil => deLista(String(perfil || '').replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/));
  /* «Vale 9 millones», «luz 85 mil», «sol y playa»: palabras que también son nombres. Con una cifra o una palabra suelta detrás, no lo son */
  const DOBLE = /^(vale|caro|luz|sol|linda|blanca|alba|julio|abril|salvador|leon|angel|esperanza|consuelo|mercedes|soledad|dolores|celeste|luna|flor|rosa|clara|victoria|regina|nata|leo)$/, noEsNombre = (t, pal) => /\d/.test(t) && !/^[a-z]+(?: [a-z]+)?,? (?:tengo )?\d{2}(?: anos)?$/.test(t) || DOBLE.test(pal[0] || '') && (/\d/.test(t) || /^(la|el|los|las|lo|eso|esta|estan|muy|que|por|de|del|no|si|y|pero|listo|gracias|bien|ok|pues|entonces|mil|millones|carisim[oa]|much[oa]|un|una|como|casi|mas|menos|unos)$/.test(pal[1] || ''));
  function leerNombre(t, crudo, seLoPidio) {
    const limpio = String(crudo || '').replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/), pal = t.replace(/[^a-z ]/g, ' ').trim().split(/ +/);
    let m = t.match(/\b(?:me llamo|mi nombre es)(?: es)? ([a-z]{3,15})(?: ([a-z]{3,15}))?/);
    if (m) { const n = deLista([m[1], m[2] || '']); if (n) return n; const real = limpio.find(p => norm(p) === m[1]); return real ? X.mayus(real.toLowerCase()) : null; }
    m = t.match(/(?:^|[,.] ?|\b(?:hola|dias|tardes|noches),? )(?:yo )?(?:soy|habla|le habla|le escribe|te escribe|con) ([a-z]{3,15})(?: ([a-z]{3,15}))?/);
    if (m && deLista([m[1], m[2] || ''])) return deLista([m[1], m[2] || '']);
    if (seLoPidio === 'tarde') return pal.length <= 2 && deLista(pal) && !/^(luz|rosa|sol|linda|blanca|alba|esperanza|consuelo|mercedes|pilar|celeste|soledad|dolores|violeta|abril|julio|victoria|salvador|leon|angel|lili|lily|caro|vale)$/.test(pal[0]) ? deLista(pal) : null; // contestó el nombre unos mensajes después
    if (seLoPidio && noEsNombre(t, pal)) return null;
    if (seLoPidio) { const n = deLista(pal); if (n && (pal.length <= 4 || /^[^,]{3,24},/.test(crudo))) return n; }
    return null;
  }
  const sinNombre = (t, nombre) => { // lo que queda del mensaje cuando se quita la presentación, con apellido y todo
    const n = norm(nombre), m = t.match(new RegExp(`(?:^|\\b)(?:me llamo|mi nombre es|(?:yo )?soy|(?:le |te )?(?:habla|escribe)|con) ${n}\\b|^${n}\\b`));
    if (!m) return t;
    const antes = t.slice(0, m.index), cola = t.slice(m.index + m[0].length), ape = cola.match(/^ [a-z]+( [a-z]+)?(?=[,.]|$)/);
    const sigue = ape && !/\b(necesit|quier|busc|para|una?|el|la|me|mi|que|y|se|estoy|tengo)/.test(ape[0]) ? cola.slice(ape[0].length) : cola;
    return (antes.replace(/[, ]+$/, '') + ' ' + sigue.replace(/^[,. ]+|^ y /, '')).trim();
  };

  /* ---------- ¿De tú o de usted? Manda lo último que use la persona ---------- */
  const USTED = /\b(usted|sumerce|su merced|disculpe|perdone|digame|cuenteme|ayudeme|recomiendeme|expliqueme|aconsejeme|muestreme|mandeme|envieme|oiga|senorita|(me|nos) (cotiza|colabora|explica|asesora|indica|regala|muestra|aconseja|sugiere)|(me|nos) (puede|podria) (ayudar|cotizar|decir|explicar|recomendar|informar|colaborar|dar|enviar|mandar|pasar|orientar|asesorar|indicar|confirmar|regalar|mostrar|hacer|atender|contar|guiar|revisar|calcular|sacar|leer|escribir|aclarar|repetir|aconsejar|sugerir)|(?:(?<=^)|(?<=[,.;?!] ?)|(?<=\b(?:favor|porfa|porfavor|y|o|entonces|pues|tambien|gracias|dias|tardes|noches|buenas|hola|violeta|warren|lili|senor|senora|doctora|doctor|cual|cuales|que|cuanto|cuanta|como|quien|donde|cuando|si) ))(me|nos) ((?:puede|podria)(?! (?:llegar a |estar )?(?!hacer)[a-z]+(?:ar|er|ir)\b)|ayuda|recomienda|dice|informa|confirma)|(puede|podria) (ayudar|decir|recomendar|explicar|dar|colaborar|asesorar|orientar|mostrar)(me|nos)|(que|cual|cuales) (recomienda|aconseja|sugiere|ofrece|opina)|(escriba|mande|envie|muestre|explique|ayude|cuente|recomiende|aconseje|haga|busque|confirme|regale|colabore|avise|indique|oriente|compare|revise|pase|de|diga|repita|resuma|aclare|deje|quite|cambie|calcule|averigue)(me|nos|mel[oa]s?|nosl[oa]s?)|(quiero|necesito|quisiera|me gustaria) que (me|nos) (explique|muestre|ayude|recomiende|diga|oriente|asesore|aconseje|mande|envie|deje|cuente|compare|revise)|le (agradezco|pregunto|cuento|escribo|comento|agradeceria|digo))\b/;
  const TU = /\b((me|nos) (puedes|podrias|ayudas|recomiendas|dices|das|explicas|cotizas|muestras|aconsejas)|(puedes|podrias) [a-z]+(me|nos)|recomiendas|aconsejas|sugieres|dime|cuentame|ayudame|recomiendame|explicame|muestrame|mandame|oye|sabes|tienes|crees|opinas|eres|te (cuento|pregunto|escribo|agradezco|paso|mando|digo)|contigo|vos|podes|tenes|sos)\b/;
  function registro(t) {
    const m = t.match(USTED); // «mi hermana me dice que…» no es tratar de usted
    const antes = m ? t.slice(0, m.index) : '', pregunta = /(^|[,.;:] ?|\b(y|pero|entonces|bueno|listo|ok|se|pues|o|mejor|usted|cual|cuales|tal) )que $/.test(antes); // «no sé, ¿qué me recomienda?» sí es usted
    if (m && (pregunta || !(/^(me|nos) /.test(m[0]) && /\b(mi|la|el|un|una|su|que|quien|alguien) ([a-z]+ )?(no |ya |siempre |nunca |se |casi |tampoco )?$/.test(antes)))) return 'usted';
    return TU.test(t) ? 'tu' : null;
  }

  /* ---------- Cómo llega la persona ---------- */
  const GROSERIA = /\b(inutil(es)?|brut[oa]s?|estupid[oa]s?|idiotas?|imbecil(es)?|mierda|hijuep\w*|malparid\w*|gonorrea\w*|no joda|maldit[oa]s?|porqueria|basura)\b/;
  const MOLESTO = /\bno sirve[ns]? (para|de) nada\b|\bque (mal|mala|pesim[oa]|horrible) (servicio|atencion)\b|\bpesim[oa]\b|\bmal servicio\b|\bmala atencion\b|\bno (me )?(estas?|estan) (ayudando|entendiendo)\b|\bno (me )?(ayudas|ayudan|entiendes|entienden|resuelves|resuelven|respondes|contestas)\b|\bnada que (me )?(ayudan?|ayudas|respondes?|responden|resuelven?|entiendes?)\b|\bllevo (un rato|rato|media hora|una hora|horas|mucho( tiempo| rato)?)\b.{0,30}\b(escribi|esperando|aqui|hablando|preguntando|pidiendo)|\bperd(ida|iendo) (de |el |mi )?tiempo\b|\bque (rabia|fastidio|desespero)\b|\bestoy (furios|molest|brav|enojad|ofuscad|decepcionad)[oa]\b|\bme tienes? (aburrid|cansad|hart)[oa]\b|\bya (te|le|se) (lo )?dije\b|\botra vez (lo mismo|con lo mismo)\b|\b(lea|lee) bien\b|\beso no fue lo que (pregunte|pedi|dije)\b/;
  const molesto = t => GROSERIA.test(t) ? 2 : MOLESTO.test(t) ? 1 : 0;
  const ALLEGADO = '(?:mama|mamita|madre|papa|papito|padre|abuel[oa]|abuelit[oa]|herman[oa]|espos[oa]|marido|mujer|companer[oa]|pareja|hij[oa]|ti[oa]|prim[oa]|sobrin[oa]|niet[oa]|amig[oa]|suegr[oa]|cunad[oa]|novi[oa]|familiar|ser querido|perr[oa]|perrit[oa]|gat[oa]|gatic[oa]|mascota)';
  const DUELO = new RegExp(`\\b${ALLEGADO}\\b.{0,24}\\b(murio|muri[oe]ron|fallecio|falleci[oe]|fallecieron|se nos fue|(?<!se )(?<!me )partio(?= ayer| hoy| anoche| (?:a|de|al) (?:la|otro|mejor|cielo|este)|$))\\b|\\b(murio|fallecio|perdi a|perdimos a)\\b.{0,16}\\b${ALLEGADO}\\b|\\b(esta de |en |estoy de )(luto|duelo)\\b|\\bcondolencias\\b|\\bpesame\\b`);
  const AFAN = /\b(urgente|urge|de afan|con afan|lo antes posible|cuanto antes|lo mas (rapido|pronto) posible|hoy mismo|para (hoy|ya|manana)|no da espera)\b/;
  const ANGUSTIA = /\b(desesperad|angustiad|preocupad|agobiad|estresad|ahogad|asustad)[oa]s?\b|\bno se que hacer\b(?! con (ella|el dinero|eso|esa|esta|la (plata|prima|liquidacion)|mi (prima|plata|liquidacion)|mis (ahorros|cesantias)|l[oa]s (ahorros|cesantias)|un|unos|\d|\$))|\bauxilio\b(?! (de|funerario|por|para|economico))|\bno (puedo dormir|duermo)\b|\bme (quita|roba) el sueno\b|\bya no (se|puedo) (que|mas)\b/;
  /* Señales de que alguien puede estar en riesgo. Aquí no se vende ni se explica nada: se acompaña y se dan las líneas de ayuda */
  const CRISIS = /\b(suicid\w*|quitarme la vida|quitarse la vida|acabar con (mi vida|todo)|matarme|(quiero|queria|quisiera|ganas de|pienso en|mejor|deseo|prefiero) (morir(me)?|estar muert[oa]|no despertar|desaparecer)|me quiero (morir|matar|desaparecer)|no (quiero|vale la pena) (vivir|seguir viviendo)|(ya )?no (quiero|puedo) seguir (viviendo|con (mi|esta) vida)|estarian mejor sin mi|(valgo|sirvo) mas muert[oa]|hacerme dano)\b/;
  const AJUSTADO = /\b(no tengo (mucha|tanta) (plata|dinero)|poca plata|(muy )?cort[oa] de (plata|dinero)|plata (justa|contada)|sin trabajo|desemplead[oa]|no (me|nos) alcanza|presupuesto (bajo|corto|limitado|apretado)|no (quiero|quisiera|puedo|podemos) (pagar|gastar) (mucho|tanto|mucha plata)|estamos? (apretad|cortic|cort)[oa]s?|(algo|uno|una|bien|super|lo mas|que sea) (barat[oa]|baratic[oa]|economic[oa])|economic[oa]s?|baratic[oa]s?)\b/;
  const SIN_EMPLEO = /\b((me )?quede sin (trabajo|empleo|puesto)|sin (trabajo|empleo)|desemplead[oa]|me (echaron|despidieron|botaron|sacaron del trabajo)|perdi (el|mi) (trabajo|empleo|puesto)|se (me )?acabo (el|mi) contrato)\b/, EMPLEO = /\b(consegui (trabajo|empleo)|nuevo (trabajo|empleo)|trabajo nuevo|empece a trabajar|primer (trabajo|empleo|sueldo)|me ascendieron|me subieron el sueldo)\b/, SEPARADO = /\b(me (separe|divorcie|estoy (separando|divorciando))|nos (separamos|divorciamos)|mi divorcio|mi separacion)\b/;
  const MUDANZA = /\b(trasteo|trastear\w*|me (mudo|mude|pase de casa)|nos (mudamos|pasamos)|(apartamento|casa) nuev[oa]|estren\w* (casa|apartamento)|independizar\w*|me independi\w*|primer apartamento|(voy a|me fui a) vivir sol[oa]|compr(e|amos) (casa|apartamento|mi casa|un apartamento|una casa))\b/;
  const BODA = /\b(me caso|nos casamos|me voy a casar|nos vamos a casar)\b/, BEBE = /\b(embarazad[oa]|en embarazo|viene en camino|vamos a tener (un |una )?bebe|voy a ser (mama|papa)|voy a tener (un |una )?(hij[oa]|bebe)|recien nacid[oa])\b/;
  const CANSADO = /\bque (pereza|jartera|mamera|desgaste|enredo|complique|camello|estres|cansancio|agotador|encarte|cosa tan (complicada|enredada|larga)|vueltas?)\b|\b(estoy|ando|ya estoy) (muy |tan |super )?(cansad|agotad|saturad|abrumad|mamad)[oa]\b|\b(me )?da (pereza|jartera|mamera)\b|\b(esto|todo esto) (me )?(cansa|desgasta|agota|estresa)\b|\bqu[eé] (pesar|desorden)\b/;

  /* ---------- Variar: una persona no repite la misma frase ---------- */
  function varia(st, clave, opciones) {
    const d = st.yo.dicho, i = d[clave] == null ? (st.yo.s || 0) % opciones.length : (d[clave] + 1) % opciones.length;
    d[clave] = i;
    return opciones[i];
  }

  const CIUDADES = 'Bogotá Medellín Cali Barranquilla Cartagena Bucaramanga Pereira Manizales Armenia Ibagué Neiva Cúcuta Pasto Popayán Montería Valledupar Sincelejo Tunja Villavicencio Yopal Riohacha Quibdó Florencia Mocoa Arauca Leticia Soacha Bello Envigado Itagüí Sabaneta Rionegro Palmira Buenaventura Tuluá Buga Girardot Fusagasugá Chía Cajicá Zipaquirá Facatativá Mosquera Funza Madrid Soledad Malambo Dosquebradas Floridablanca Girón Piedecuesta Barrancabermeja Duitama Sogamoso Espinal Honda Melgar Garzón Pitalito Apartadó Ipiales Tumaco Jamundí Yumbo Cartago'.split(' ');
  const CIUDAD = Object.fromEntries(CIUDADES.map(c => [norm(c), c]).concat([['santa marta', 'Santa Marta'], ['san andres', 'San Andrés'], ['san gil', 'San Gil'], ['santander de quilichao', 'Santander de Quilichao']]));
  function ciudad(t) { // solo si dice que vive o está ahí: «Armenia» y «Madrid» también son otras cosas
    const m = t.match(new RegExp(`\\b(?:vivo|vivimos|estoy|estamos|soy|somos|queda|quedamos|entregu?en|envien|es|aca|aqui|ciudad)(?: aca| aqui)?,? (?:en|de|a|para)? ?(${Object.keys(CIUDAD).join('|')})\\b`));
    return m ? CIUDAD[m[1]] : null;
  }

  const Trato = {NOMBRES, dePerfil, leerNombre, sinNombre, registro, molesto, varia, ciudad, CRISIS, CANSADO, DUELO, AFAN, ANGUSTIA, AJUSTADO, MUDANZA, BODA, BEBE, SIN_EMPLEO, EMPLEO, SEPARADO};
  raiz.Trato = Trato;
  if (typeof module !== 'undefined' && module.exports) module.exports = Trato;
})(typeof globalThis !== 'undefined' ? globalThis : this);
