// js/entrevista-antes-contenido.js — Contenido de «Antes, durante y después» (entrevista-antes.html).
//
// REGLA DE LA SECCIÓN (decisión del 30 nov): SIGA no verifica, interpreta ni mantiene información sobre leyes, derechos laborales, contratos ni montos.
// Aquí solo se enseña QUÉ PREGUNTAR, CÓMO y A QUIÉN, y DÓNDE LEER. La guía es NEUTRAL: sirve para una práctica y para un empleo.
// Las referencias a la guía del MTPE son solo para prácticas (el nombre de la sección, nunca un número de página porque la guía puede actualizarse).
// Para empleos solo se dirige a la lista de guías del MTPE: no se citan apartados de guías que no hemos leído completas.
// Sin cifras, sin derechos explicados. Para editar un texto, cámbialo aquí: no hace falta tocar nada más.
//
// Los enlaces deben ser https de gob.pe: los demás no se muestran (ver esEnlaceGobPe).

export const ETAPAS = [
    { id: 'antes', nombre: 'Antes' },
    { id: 'durante', nombre: 'Durante' },
    { id: 'despues', nombre: 'Después' },
];

// ───────── Antes: guía reutilizable «Investiga antes de postular» ─────────
// Es una GUÍA, no una ficha: no se guarda nada por organización. El estudiante la lee, la consulta cuando quiera y puede copiarla.
// Cada bloque tiene partes en orden: { tipo: 'preguntas', titulo?, items[] } | { tipo: 'nombres', items: [{ nombre, texto }] } | { tipo: 'ejemplo', texto } | { tipo: 'texto', texto }.
// El ejemplo es FICTICIO a propósito: SIGA no mantiene información de empresas reales, que puede quedar desactualizada.
export const GUIA_INVESTIGA = {
    id: 'investiga',
    titulo: 'Investiga antes de postular',
    intro: 'Conocer un poco a la organización te ayuda a decidir dónde quieres trabajar y qué te gustaría conocer. No necesitas investigar todo ni memorizar nada: usa estas preguntas como guía cada vez que explores una oportunidad.',
    bloques: [
        { id: 'comprende', color: 1, titulo: 'Comprende a la organización',
            partes: [
                { tipo: 'preguntas', titulo: 'Primero, ¿quién es?', items: [
                    '¿Con qué nombre o marca la conocen sus clientes?',
                    '¿Esa marca pertenece a una empresa o a un grupo que reúne varias marcas?',
                    '¿Qué entidad aparece como responsable de la convocatoria o de la contratación?',
                ] },
                { tipo: 'nombres', titulo: 'Tres nombres que conviene distinguir', items: [
                    { nombre: 'Marca comercial', texto: 'el nombre que reconoce el público.' },
                    { nombre: 'Organización o grupo', texto: 'la empresa o el conjunto empresarial al que pertenece la marca.' },
                    { nombre: 'Quien contrata', texto: 'la entidad responsable de la convocatoria o de la contratación, que puede tener otro nombre.' },
                ] },
                { tipo: 'ejemplo', texto: 'Ejemplo ficticio: «Aurora» es la marca que conoce el público. Pertenece al «Grupo Horizonte», y la oferta la publica «Horizonte Servicios S.A.C.». Si solo investigas Aurora, no conoces toda la organización.' },
                { tipo: 'preguntas', titulo: 'Después, ¿qué hace?', items: [
                    '¿A qué se dedica realmente?',
                    '¿Qué productos o servicios ofrece?',
                    '¿A quiénes atiende y qué necesidades busca resolver?',
                ] },
            ],
            donde: 'Su página oficial, la sección «Nosotros», su presentación institucional, sus publicaciones y el propio aviso de empleo. Si encuentras una marca conocida, averigua qué organización está detrás y no des por hecho que ambas se llaman igual.',
            nota: 'Para consultar los datos de la entidad que aparece en la convocatoria, puedes utilizar la consulta de RUC de SUNAT. Encontrarás esta herramienta en la sección «Cuando te ofrezcan la oportunidad».',
            irA: { href: 'entrevista-oportunidad.html#verificar', texto: 'Ir a «Verifica»' },
            sirve: '¿Qué sabes de nuestra organización?', enlace: { href: 'entrevista-aprende.html#conocimiento-organizacion', texto: 'Practicar esta pregunta' } },
        { id: 'interes', color: 2, titulo: 'Descubre qué te interesa',
            partes: [{ tipo: 'preguntas', items: [
                '¿Qué aspecto de su actividad te llama la atención?',
                '¿Hay algún proyecto, iniciativa o área que te gustaría conocer?',
                '¿Qué relación encuentras entre sus actividades y tus intereses o conocimientos?',
            ] }],
            nota: 'No tienes que encontrar una conexión perfecta: se trata de descubrir qué despierta tu curiosidad.',
            sirve: '¿Por qué te interesa esta oportunidad?', enlace: { href: 'entrevista-aprende.html#interes-oportunidad', texto: 'Practicar esta pregunta' } },
        { id: 'presenta', color: 3, titulo: 'Conoce cómo se presenta',
            partes: [{ tipo: 'preguntas', items: [
                '¿Qué valores, propósito o cultura comunica?',
                '¿Qué aspectos de su forma de trabajar destaca?',
                '¿Hay algo que te gustaría comprender mejor?',
            ] }],
            donde: 'Su sección institucional, sus publicaciones y sus comunicaciones profesionales.',
            nota: 'Recuerda que lo que una organización comunica no necesariamente refleja toda la experiencia interna.' },
        { id: 'conversar', color: 4, titulo: 'Prepárate para conversar',
            partes: [{ tipo: 'preguntas', items: [
                '¿Qué te gustaría saber sobre el puesto o el equipo?',
                '¿Qué te gustaría conocer sobre las actividades del día a día?',
                '¿Qué preguntas podrías hacer durante la entrevista?',
            ] }],
            nota: 'No tienes que conocer todas las respuestas: algunas puedes preguntarlas durante la entrevista.',
            sirve: '¿Tienes preguntas para nosotros?', enlace: { href: 'entrevista-aprende.html#preguntas-para-nosotros', texto: 'Practicar esta pregunta' } },
    ],
    recuerda: 'No necesitas conocerlo todo para presentarte a una entrevista. Una comprensión básica, interés genuino y algunas preguntas propias son un buen punto de partida.',
};

// ───────── Antes: «Planifica tu preparación» (agenda de espiral) ─────────
// Solo lectura. Cada tema = una hoja: título a la izquierda y lo que se recomienda a la derecha. Los fragmentos entre [[corchetes dobles]] se resaltan.
// color: ver | azul | nar | vio (los de la agenda). iconos: uno o dos emojis, cada uno en su propio círculo. chico: letra más pequeña en la hoja.
// El cuarto tema solo apunta a «Durante», sin enlace. Para editar un texto, cámbialo aquí: no hace falta tocar nada más.
export const AGENDA = {
    titulo: 'Planifica tu preparación',
    portada: { pre: 'Cuando ya te citaron', titulo: ['Los días', 'previos'] },
    temas: [
        { num: 1, color: 'ver', titulo: ['Cuando', 'te citen'], frase: 'Apenas te avisen', iconos: ['📞'], marca: '#BBF7D0',
            parrafos: ['Confirma que asistirás y pregunta [[la modalidad]], [[la duración]], [[quién te entrevista]] y [[qué llevar]].', 'Con eso en mano, sabes cómo preparar todo lo demás.'] },
        { num: 2, color: 'azul', titulo: ['Unos días', 'antes'], frase: 'Con tiempo', iconos: ['🗂️'],
            puntos: ['Lo que investigaste de la organización.', 'Tu presentación breve.', 'Dos o tres historias tuyas para dar ejemplos.', 'Tu CV a mano y revisado.', 'Tus preguntas para el entrevistador.'] },
        { num: 3, color: 'nar', titulo: ['El día', 'anterior'], frase: 'La víspera', iconos: ['💼', '💻'], marca: '#A5F3FC', chico: true,
            puntos: ['Fecha, hora y lugar o enlace de la reunión confirmados.', 'Quién te entrevistará, si te lo han indicado.', 'Cómo llegarás o dónde te conectarás, y cuánto tiempo necesitas.', 'Ropa y documentos listos.'],
            aparte: { negrita: 'Si es virtual:', marcado: 'prueba tu cámara, tu micrófono y tu conexión.' } },
        { num: 4, color: 'vio', titulo: ['El día de la', 'entrevista'], frase: 'Durante', iconos: ['🤝'], marca: '#DDD6FE',
            parrafos: ['Lo que toca ese día está en [[Durante]].', 'Aquí termina lo que se prepara antes.'] },
    ],
};

// ───────── Durante ─────────
// Cada tarjeta: puntos[] (lista), texto (párrafo), frase (se puede copiar), nota (consejo), enlaces[].
export const DURANTE = [
    { id: 'empezar', color: 1, titulo: 'Al empezar',
        texto: 'Saluda y, si no lo sabes, identifica quién te entrevista y cuál es su función. Escucha cómo se desarrollará la reunión antes de empezar a hablar de ti.' },
    { id: 'responder', color: 2, titulo: 'Al responder',
        puntos: ['Haz una pausa breve antes de contestar: pensar un momento se percibe como seguridad.', 'Si no entendiste una pregunta, pide que la repitan o la aclaren.', 'Responde a lo que te preguntan y apóyate en un ejemplo concreto tuyo.', 'Si no sabes algo, dilo con honestidad y explica cómo lo averiguarías.'],
        nota: 'No memorices respuestas palabra por palabra: cuéntalas con tus experiencias.' },
    { id: 'cerrar', color: 4, titulo: 'Al cerrar',
        puntos: ['Pregunta cuáles son los siguientes pasos y cuándo podrías recibir noticias.', 'Agradece el tiempo y la conversación.'] },
];

// Situaciones que pueden pasar en una entrevista. «icono» puede ser un emoji o el nombre de un icono de línea (pulso, libro, maletin, reloj, wifi) definido en entrevista-antes.js. Son ejemplos de situaciones COMUNES, no una predicción: cada entrevista es distinta.
// Se redactan con «es común que…», nunca con «vas a sentir…». Mismo molde que DURANTE.
export const SITUACIONES = {
    titulo: 'Situaciones que pueden pasar',
    intro: 'Estas son situaciones comunes, sobre todo en una primera entrevista. No es lo que ocurrirá necesariamente: sirven para que, si te pasa algo parecido, ya sepas que es normal y qué puedes hacer.',
    tarjetas: [
        { id: 'sit-nervios', icono: 'pulso', color: 1, titulo: 'Si estás nervioso',
            texto: 'Es común sentir tensión, hablar más rápido de lo normal o querer terminar pronto la respuesta. No significa que lo estés haciendo mal.',
            puntos: ['Respira y haz una pausa breve antes de responder.', 'Habla un poco más despacio de lo que te saldría de forma natural.', 'Si necesitas pensar, puedes decirlo con tranquilidad.'],
            frase: 'Permítame pensarlo un momento para responder con claridad.' },
        { id: 'sit-pregunta', icono: '🤔', color: 2, titulo: 'Si no entiendes una pregunta',
            texto: 'Es común que una pregunta sea muy amplia o que no se escuche bien. No tienes que adivinar lo que quisieron decir.',
            frase: '¿Podría repetirme la pregunta o explicármela de otra manera, por favor?' },
        { id: 'sit-respuesta', icono: 'libro', color: 3, titulo: 'Si no sabes una respuesta',
            texto: 'No necesitas fingir que conoces algo. Puedes explicar lo que sí sabes y cómo intentarías aprender el resto.',
            frase: 'Eso todavía no lo he trabajado a fondo. Lo que sí conozco es [algo real que sepas], y para aprender el resto empezaría por [cómo lo harías].',
            nota: 'Completa lo que está entre corchetes con algo real tuyo.' },
        { id: 'sit-experiencia', icono: 'maletin', color: 4, titulo: 'Si todavía no has trabajado',
            texto: 'Es común que, en una primera práctica, pregunten por tu experiencia. Una entrevista no exige una trayectoria laboral previa: puedes hablar de lo que sí has hecho.',
            puntos: ['Proyectos y trabajos de la universidad.', 'Trabajos en equipo.', 'Actividades personales o algo que organizaste.', 'Algo que aprendiste por tu cuenta.'],
            nota: 'Cuenta solo lo que sea real.',
            enlaces: [{ href: 'entrevista-historias.html', texto: 'Descubrir qué contar en Mis historias' }] },
        { id: 'sit-blanco', icono: 'reloj', color: 5, titulo: 'Si te quedas en blanco',
            texto: 'Le puede pasar a cualquiera. Unos segundos de silencio pueden sentirse más largos para ti que para quien escucha.',
            puntos: ['Respira y ordena tus ideas.', 'Retoma desde lo primero que recuerdes, aunque no sea lo perfecto.'],
            frase: 'Permítame un momento para ordenar mis ideas.' },
        { id: 'sit-conexion', icono: 'wifi', color: 1, titulo: 'Si se corta la conexión',
            texto: 'Una conexión que se corta o un audio que falla le pasa a cualquiera en una entrevista virtual. Avisa con calma y retoma donde quedaron.',
            frase: 'Disculpe, parece que se interrumpió mi conexión. ¿Podemos retomar desde la última pregunta?',
            nota: 'Adáptala al problema concreto: si falló el audio, la cámara o la conexión, dilo tal cual. Si no se puede continuar, propón otra forma de seguir.' },
        { id: 'sit-cierre', icono: '🤝', color: 6, titulo: 'Si la entrevista está por terminar',
            texto: 'Los últimos minutos también cuentan: cierra con calma y buena actitud.',
            puntos: ['Agradece el tiempo y la conversación.', 'Pregunta cuáles son los siguientes pasos: cuándo y por qué medio recibirás respuesta.', 'Despídete con calidez. En presencial, saluda con amabilidad y mira a los ojos; en virtual, espera a que ellos se despidan antes de salir de la llamada.'],
            frase: 'Muchas gracias por su tiempo y por la conversación. Me interesó conocer más sobre [algo concreto de lo conversado]. ¿Cuáles serían los siguientes pasos?',
            nota: 'Completa lo que está entre corchetes. Si no recuerdas un detalle concreto, mejor omite esa frase que inventarla.' },
        { id: 'sit-opinion', icono: '💬', color: 2, titulo: 'Si quieres pedir una opinión',
            texto: 'Preguntar cómo mejorar al final es válido, y también es normal que no puedan responderte. Hazlo una sola vez y con una pregunta concreta.',
            puntos: ['Pregúntalo al despedirte, cuando agradeces.', 'Pide algo pequeño y concreto, no una evaluación completa.', 'Si no pueden responder, agradece igual y no insistas.'],
            frase: 'Antes de irme, ¿hay algo en lo que pueda mejorar para una próxima oportunidad?',
            nota: 'Que no te den una respuesta larga, o ninguna, no dice nada malo de ti.' },
    ],
};


// «Antes de entrar»: recomendaciones SOLO PARA LEER (sin casillas). Una lista para entrevista presencial y otra para virtual.
export const ANTES_DE_ENTRAR = {
    titulo: 'Antes de entrar',
    intro: 'Recomendaciones para tener en cuenta. Elige cómo será tu entrevista.',
    modalidades: [
        { id: 'presencial', nombre: '🏢 Presencial', items: [
            { icono: '⏰', titulo: 'Llega con tiempo', texto: 'Unos minutos antes y sabiendo cómo llegar. Así entras con calma.' },
            { icono: '📄', titulo: 'Lleva tu CV impreso', texto: 'Y algo para anotar: tomar apuntes es normal.' },
            { icono: '👔', titulo: 'Ropa lista y cómoda', texto: 'Cuidar tu presentación te ayuda a sentirte más seguro.' },
            { icono: '🔕', titulo: 'Celular en silencio', texto: 'Guárdalo; mejor que no esté sobre la mesa.' },
            { icono: '🤝', titulo: 'Nombre y cargo de quien te recibe', texto: 'Saluda con firmeza y mira a los ojos.' },
            { icono: '📎', titulo: 'Documentos que te pidieron', texto: 'Revísalos antes de salir de casa.' },
        ] },
        { id: 'virtual', nombre: '💻 Virtual', items: [
            { icono: '🎥', titulo: 'Cámara a la altura de los ojos', texto: 'Evita verte desde muy arriba o muy abajo.' },
            { icono: '💡', titulo: 'Luz de frente', texto: 'No a tus espaldas: la luz detrás te deja en sombra.' },
            { icono: '📶', titulo: 'Conexión probada y un plan B', texto: 'Ten otra forma de conectarte por si falla.' },
            { icono: '🎧', titulo: 'Audífonos y micrófono', texto: 'Pruébalos antes de entrar.' },
            { icono: '🪴', titulo: 'Fondo ordenado', texto: 'Sin distracciones detrás de ti.' },
            { icono: '🔕', titulo: 'Notificaciones silenciadas', texto: 'Cierra las pestañas que no necesites.' },
            { icono: '🔗', titulo: 'Enlace, CV y notas a mano', texto: 'Todo abierto antes de que empiece.' },
            { icono: '⏰', titulo: 'Entra unos minutos antes', texto: 'Así resuelves cualquier detalle sin prisa.' },
        ] },
    ],
};

// Encabezado propio de cada etapa (la pantalla muestra una sola, según el # de la dirección).
export const ENCABEZADOS = {
    antes: { pildora: 'ANTES DE LA ENTREVISTA', titulo: 'Planifica tu preparación', intro: 'Tu agenda para cuando te citen: qué hacer apenas te avisen, unos días antes y el día anterior.' },
    durante: { pildora: 'DURANTE LA ENTREVISTA', titulo: 'Durante la entrevista', intro: 'Cómo actuar mientras la entrevista ocurre, en persona o virtual.' },
    despues: { pildora: 'DESPUÉS DE LA ENTREVISTA', titulo: 'Después de la entrevista', intro: 'Aprende de lo vivido, sea una entrevista real o una práctica.' },
};

// ───────── Después ─────────
// Tres sobres (Al salir · Si pasó la fecha · La respuesta). SOLO LECTURA: no se escribe ni se guarda nada y no hay enlaces a otras secciones.
// SIGA no fija plazos ni interpreta leyes: cada organización tiene su proceso. En «dudas», la respuesta empieza por el veredicto (v) y luego el detalle (d).
// color: 1 violeta, 3 azul, 4 verde (mismas familias ee-c de la página). «carta» es la frase corta que asoma al abrir el sobre.
export const DESPUES = {
    vacio: { titulo: 'Elige un sobre para abrirlo.', texto: 'Puedes abrirlos en cualquier orden, según el momento en que estés.' },
    sobres: [
        { id: 'salir', color: 1, titulo: 'Al salir', sub: 'El mismo día', carta: 'Repasa lo esencial mientras todo está fresco.',
            texto: 'Antes de que se te olvide, repasa lo esencial.',
            pausa: { titulo: 'Antes, una pausa: ¿cómo sentiste que te fue?', intro: 'Piénsalo un momento, sin prisa.',
                preguntas: [
                    { q: '¿En qué momento te sentiste más seguro?', r: 'Identifica qué te ayudó a sentirte así. Puede ser una fortaleza que quieras aprovechar en tu próxima entrevista.' },
                    { q: '¿Qué pregunta te tomó por sorpresa?', r: 'Piensa cómo la responderías con calma. Puedes investigar lo que te faltó y ensayar una respuesta.' },
                    { q: '¿Hubo algo que no supiste explicar?', r: 'Identifica qué idea te costó transmitir y busca un ejemplo concreto que te ayude a explicarla mejor.' },
                    { q: '¿Qué te gustaría hacer mejor la próxima vez?', r: 'Elige una sola cosa, pequeña y concreta. Mejorar poco a poco es más fácil que intentar cambiarlo todo.' },
                ] },
            tarjetas: [
                { t: 'Lo que pasó', x: 'Qué te preguntaron y cómo respondiste.' },
                { t: 'Lo que mejorarías', x: 'Qué te faltó o qué harías distinto la próxima vez.' },
                { t: 'Lo que sigue', x: 'El plazo o medio de respuesta que te dieron.' },
            ],
            dudas: [
                { q: '¿Debo escribir después de la entrevista?', v: 'No necesariamente.', d: 'Si ya agradeciste al despedirte, no hace falta enviar otro mensaje solo por cortesía. Puedes escribir si necesitas aclarar una duda, enviar información que te solicitaron o consultar algo importante del proceso.', e: { r: 'Ejemplo', x: '«Buenas tardes, [nombre]: le envío [la información que me solicitó]. Quedo atento(a). Gracias.»' } },
                { q: '¿Y si siento que me fue mal?', v: 'Una sola entrevista no define el resultado.', d: 'Es común recordar solo lo que falló. Piensa qué mejorarías: lo que cuenta es lo que aprendes para la próxima.', e: { r: 'Cómo pensarlo', x: 'En vez de «me fue pésimo», piensa: «Me costó [pregunta difícil], pero respondí bien [algo que sí salió bien]. La próxima vez ensayaré [lo que mejorarías].»' } },
                { q: '¿Y si no me dieron fecha?', v: 'Es común.', d: 'No todos los procesos comunican una fecha. Espera unos días y, si no recibes noticias, puedes consultar con un mensaje breve.', e: { r: 'Qué hacer', x: '«No me dieron una fecha de respuesta. Dejaré pasar unos días hábiles y, si no recibo noticias, enviaré un mensaje breve para consultar.»' } },
                { q: '¿Qué hago con las preguntas que no supe responder?', v: 'Quédate con ellas como práctica.', d: 'Piensa qué información te faltó y cómo organizarías tu respuesta. Después, ensáyala en voz alta, sin memorizarla. Una pregunta difícil hoy puede ayudarte a prepararte mejor para la próxima.', e: { r: 'Cómo prepararlo', x: '«Me preguntaron sobre [tema]. Primero necesito comprender [concepto que me faltó]. Después puedo relacionarlo con [ejemplo o experiencia propia] y explicar cómo lo aplicaría.»' } },
                { q: '¿Y si olvidé decir algo importante?', v: 'Depende de lo que hayas olvidado.', d: 'Si era información importante para evaluar tu postulación, puedes aclararla con un mensaje breve. Si era un detalle que no cambia lo esencial, no te preocupes demasiado: quizá puedas retomarlo si hay otra etapa.', e: { r: 'Ejemplo', x: '«Buenas tardes, [nombre]: se me pasó mencionar en la entrevista que [dato relevante]. Se lo comento por si le sirve para evaluar mi postulación. Gracias.»' } },
            ] },
        { id: 'fecha', color: 3, titulo: 'Si pasó la fecha', sub: 'Sin respuesta', carta: 'Consultar con calma es normal y cortés.',
            texto: 'Si ya pasó el plazo, consultar es normal y cortés.',
            tarjetas: [
                { t: 'Primero, espera', x: 'Hasta la fecha que te dieron.' },
                { t: 'Si no hubo fecha', x: 'Deja pasar unos días antes de escribir.' },
                { t: 'Luego, escribe', x: 'Un mensaje breve y amable, como este:' },
            ],
            frase: 'Buenas tardes, [nombre]: le escribo para saludarle y consultar cómo va el proceso para [puesto o proceso]. Quedo atento(a) a cualquier información. Gracias.',
            dudas: [
                { q: '¿Cuánto espero antes de escribir?', v: 'Hasta la fecha que te dieron.', d: 'Si no te dieron ninguna, deja pasar unos días antes de consultar.', e: { r: 'Qué hacer', x: 'Si te dijeron «le respondemos el viernes», deja pasar ese día y consulta un día hábil después.' } },
                { q: '¿Y si no responden a mi mensaje?', v: 'Evita insistir repetidamente.', d: 'Si ya enviaste un mensaje de seguimiento, no insistas una y otra vez. Continúa con otras postulaciones; si recibes una respuesta más adelante, puedes retomar la comunicación.', e: { r: 'Qué hacer', x: '«Ya envié un mensaje para consultar y no recibí respuesta. Evitaré insistir repetidamente y continuaré con otras postulaciones.»' } },
                { q: '¿Es mala señal que tarden?', v: 'No necesariamente.', d: 'Los procesos pueden demorarse por distintas razones, como la evaluación de candidatos, cambios internos o aprobaciones pendientes.' },
                { q: '¿Por qué medio escribo?', v: 'Por el mismo medio por el que te contactaron.', d: 'Si fue por correo, responde por correo; si fue por una plataforma o mensaje, utiliza ese canal.', e: { r: 'Qué hacer', x: 'Si te escribieron por correo, responde en ese mismo correo. Si fue por una plataforma de empleo, usa su mensajería.' } },
                { q: '¿Puedo llamar en vez de escribir?', v: 'Mejor escribe primero.', d: 'Puedes llamar si te proporcionaron ese número para consultas o si te indicaron que podías comunicarte por teléfono.', e: { r: 'Ejemplo', x: '«Buenas tardes, soy [nombre]; participé en el proceso para [puesto]. Llamo para consultar cómo va. ¿Es un buen momento o prefiere que llame más tarde?»' } },
            ] },
        { id: 'respuesta', color: 4, titulo: 'La respuesta', sub: 'Sí, no o silencio', carta: 'Sea cual sea, responde con cortesía.',
            texto: 'Sea cual sea, tienes una forma tranquila de responder. Lee la que corresponda a tu caso.',
            casos: [
                { color: 4, t: 'Me ofrecieron', p: 'Alégrate, y tómate un momento antes de responder.',
                    u: ['Agradece de inmediato; la respuesta final puede venir después.', 'Pide por escrito lo conversado: documento, horario y condiciones.', 'Revisa con calma que coincida con lo que esperabas.'],
                    frase: 'Muchas gracias por la oportunidad. ¿Podría enviarme por escrito los detalles para revisarlos y responderle?' },
                { color: 3, t: 'No me seleccionaron', p: 'Duele un poco, y es parte del camino. Puedes cerrar bien y aprender.',
                    u: ['Agradece su tiempo y la oportunidad.', 'Cierra con cortesía: así dejas la puerta abierta para otra convocatoria.', 'Quédate con una cosa que reforzarás para la próxima.'],
                    frase: 'Gracias por la oportunidad y por el tiempo dedicado al proceso. Espero que podamos coincidir en otra ocasión.' },
                { color: 1, t: 'Sigo sin respuesta', p: 'Es más común de lo que parece: a veces los procesos se alargan o se cierran sin aviso.',
                    u: ['Si ya hiciste tu seguimiento, no insistas más.', 'Sigue postulando; no frenes tu búsqueda por una sola respuesta.', 'Si responden más adelante, retoma con cortesía.'],
                    frase: 'Gracias por la información. Quedo atento(a) por si el proceso continúa.' },
            ],
            dudas: [
                { q: '¿Puedo pedir tiempo para decidir?', v: 'Sí, es normal.', d: 'Agradece la propuesta y pregunta hasta cuándo puedes dar una respuesta. Es razonable que quieras revisar los detalles antes de comprometerte.', e: { r: 'Ejemplo', x: '«Muchas gracias por la propuesta. Me gustaría revisar los detalles antes de confirmar. ¿Podría indicarme hasta cuándo puedo darles una respuesta?»' } },
                { q: '¿Cómo me tomo un «no»?', v: 'Es parte del camino, no un juicio sobre ti.', d: 'La decisión responde a lo que buscaban en ese proceso y no determina todo lo que puedes aportar. Agradece la comunicación y piensa qué podrías reforzar para una próxima oportunidad.' },
                { q: '¿Qué hago si decido no continuar en el proceso?', v: 'Comunícalo con cortesía.', d: 'Agradece el tiempo que te dedicaron y explica brevemente que has decidido retirarte. Si ya habías confirmado tu participación en una entrevista o etapa, no dejes el proceso sin respuesta.', e: { r: 'Ejemplo', x: '«Muchas gracias por considerarme y por el tiempo dedicado al proceso. Quisiera comunicarles que he decidido retirarme de la selección. Agradezco mucho la oportunidad.»' } },
                { q: '¿Y si me ofrecen algo que no me convence?', v: 'No tienes que aceptar de inmediato.', d: 'Antes de decidir, revisa las funciones, el horario, el pago o compensación económica (si corresponde) y las condiciones de la propuesta. Si algo no te queda claro, pregunta antes de aceptar. También puedes pedir tiempo para pensarlo o rechazar la oferta con cortesía.', e: { r: 'Ejemplo', x: '«Gracias por la propuesta. Antes de confirmar, quisiera consultar si podrían detallarme el horario y las funciones principales del puesto.»' } },
                { q: '¿Puedo volver a postular más adelante?', v: 'Sí, puedes volver a postular.', d: 'Si se abre otra convocatoria y sigues interesado en la organización, puedes volver a postular. Si has desarrollado nuevas habilidades o adquirido experiencia desde entonces, podrás mostrar lo que has mejorado.', e: { r: 'Qué hacer', x: 'En una nueva postulación, podrías mencionar un proyecto que realizaste después de tu primera participación y explicar qué aprendiste o qué habilidad desarrollaste.' } },
            ] },
    ],
};

export const GUIA_MTPE = {
    nombre: 'Derechos de los practicantes pre y profesionales en el régimen laboral de la actividad privada',
    pdf: 'https://cdn.www.gob.pe/uploads/document/file/5458164/4872339-19_guia_derechos_practicantes_pre-y-profesionales-1.pdf',
    pagina: 'https://www.gob.pe/institucion/mtpe/informes-publicaciones/4872339-derechos-de-los-practicantes-pre-y-profesionales-en-el-regimen-laboral-de-la-actividad-privada',
    fecha: '21/11/2023',
    aclaracion: 'La guía del MTPE sobre prácticas es para el régimen laboral de la actividad privada; no se aplica automáticamente al sector público.',
};

// Para empleos: solo la lista de materiales del MTPE (no se citan secciones de guías que no hemos leído).
export const GUIAS_EMPLEO = {
    texto: 'Guías del MTPE sobre derechos laborales',
    url: 'https://www2.trabajo.gob.pe/el-ministerio-2/sector-trabajo/dir-gen-de-insp-del-trab/materiales-de-difusion/',
};

export const CONSULTA_RUC = { texto: 'Consultar RUC (SUNAT en gob.pe)', url: 'https://www.gob.pe/565-consultar-ruc' };
export const SUNAFIL = { texto: 'Sunafil: consultas y denuncias laborales (gob.pe)', url: 'https://www.gob.pe/sunafil' };
export const LEY_31396 = { texto: 'Texto de la Ley 31396 (Congreso)', url: 'https://leyes.congreso.gob.pe/Documentos/2021_2026/ADLP/Texto_Consolidado/31396-TXM.pdf' };

// Siete preguntas. «como» es la frase que la persona puede decir tal cual (sin «»; se muestran y se copian solas).
// color: 1..7, mismas familias de color de la portada. nota: consejo opcional. aparte: algo que se consulta por separado (no a Recursos Humanos).
// donde: secciones de la guía del MTPE de PRÁCTICAS (solo se muestran como «Si es una práctica…»).
export const PREGUNTAS = [
    {
        id: 'documento', color: 1, titulo: 'Documento y formalización',
        que: 'Qué documento formaliza la oportunidad y si puedes revisarlo antes de firmar.',
        como: '¿Qué documento formaliza esta oportunidad y podría revisarlo antes de firmar?',
        cuando: 'Recursos Humanos, al conversar la propuesta.',
        aparte: 'Si estudias, consulta en tu universidad o instituto si necesitas algún trámite para formalizarla.',
        donde: ['Prácticas preprofesionales', 'Prácticas profesionales', 'Contenido de los convenios'],
        nota: 'En una práctica normalmente se firma un convenio; en un empleo, un contrato. Pregunta cuál corresponde a lo que te ofrecen.',
        // Recuadro «Si es una práctica en una empresa privada» (Ley 28518 y Ley 31396). Solo informa; no evalúa ningún caso.
        siEsPractica: {
            titulo: 'Si es una práctica en una empresa privada',
            puntos: [
                { rotulo: 'Prácticas preprofesionales', texto: 'el convenio lo firman tres partes: la empresa, tú como estudiante y tu universidad o instituto.' },
                { rotulo: 'Prácticas profesionales (egresados)', texto: 'el convenio lo firman la empresa y tú. Tu universidad o instituto te presenta ante la empresa y lleva el registro correspondiente.' },
                { rotulo: 'Ley 31396', texto: 'reconoce las prácticas preprofesionales y profesionales como experiencia laboral. En las preprofesionales, contempla un periodo no menor de tres meses o hasta que adquieras la condición de egresado. Conserva tu convenio y los documentos que acrediten tus prácticas.' },
            ],
            enlace: { href: LEY_31396.url, texto: LEY_31396.texto },
        },
    },
    {
        id: 'actividades', color: 2, titulo: 'Actividades y aprendizaje',
        que: 'Qué tareas harías y cómo se relacionan con tu formación o experiencia.',
        como: '¿Cuáles serían las principales actividades que realizaría y cómo se relacionan con mi formación o experiencia?',
        cuando: 'Responsable del área o supervisor, durante la entrevista.',
        donde: ['Adecuación formativo laboral'],
        nota: 'Es una de las preguntas más importantes: te ayuda a ver si lo que harás se relaciona con lo que quieres aprender o aportar.',
    },
    {
        id: 'supervision', color: 3, titulo: 'Supervisión y retroalimentación',
        que: 'Quién supervisaría tu trabajo y cómo se haría el seguimiento.',
        como: '¿Quién sería mi supervisor o responsable directo y cómo se haría el seguimiento de mi trabajo?',
        cuando: 'Responsable del área o supervisor.',
        donde: ['Obligaciones de la empresa'],
    },
    {
        id: 'horario', color: 4, titulo: 'Horario y modalidad',
        que: 'Cuál sería tu horario, cuánto duraría y si es presencial, remoto o híbrido.',
        como: '¿Cuál sería el horario, la duración y la modalidad (presencial, remota o híbrida)?',
        cuando: 'Reclutador o Recursos Humanos.',
        donde: ['Duración de la jornada formativa'],
        nota: 'Si tienes clases, evaluaciones u otros compromisos, comunícalos desde el inicio y pregunta si se pueden coordinar los horarios. Compara la jornada propuesta con tus compromisos antes de aceptar.',
    },
    {
        id: 'economico', color: 5, titulo: 'Condiciones económicas',
        que: 'Qué compensación económica ofrece el puesto, de cuánto es y cómo se paga.',
        como: '¿Qué compensación económica ofrece el puesto, cuál sería el monto y cómo y cuándo se realizaría el pago?',
        cuando: 'Reclutador o Recursos Humanos.',
        donde: ['Monto de la subvención económica mensual'],
        nota: 'Según la modalidad, se habla de remuneración o de subvención económica. Preguntar por el pago es normal durante el proceso.',
    },
    {
        id: 'seguro', color: 6, titulo: 'Seguro y ausencias',
        que: 'Qué cobertura de seguro contempla la oportunidad y cómo se solicitan permisos o ausencias.',
        como: '¿Qué cobertura de seguro contempla esta oportunidad y cómo se solicitan los permisos o ausencias?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa'],
        nota: 'Solicita que te confirmen por escrito las condiciones de cobertura y cómo debes comunicar o justificar una ausencia.',
    },
    {
        id: 'continuidad', color: 7, titulo: 'Continuidad',
        que: 'Qué ocurre al finalizar la oportunidad, si podrías continuar y si se entrega un certificado o constancia.',
        como: '¿Qué ocurre al finalizar esta oportunidad? ¿Existe posibilidad de continuar y se entrega algún certificado o constancia?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa', 'Desnaturalización de las prácticas pre y profesionales'],
        nota: 'Si no te han indicado cuánto durará la oportunidad, pregunta cómo sería la continuidad y qué documento recibirías al finalizarla. Si necesitas un certificado o constancia para un trámite en tu universidad o instituto, consulta allí qué documento te solicitan.',
    },
];

export const ALERTAS = [
    {
        titulo: 'Te piden dinero para postular o asegurar una vacante',
        texto: 'Tómalo como una señal de precaución: no realices pagos sin verificar con cuidado el motivo y quién los solicita. Si es una práctica, revisa en la guía del MTPE la sección «Obligaciones de la empresa».',
    },
    {
        titulo: 'No puedes identificar a la empresa o a la persona que te contacta',
        texto: 'Si solo tienes un número de WhatsApp y no hay información verificable de la organización, detente antes de compartir tus datos. Escribir por WhatsApp no es una señal de fraude por sí sola: muchas empresas usan ese canal. La alerta es no poder identificar ni verificar a la organización o al reclutador.',
    },
    {
        titulo: 'Te ofrecen condiciones importantes, pero evitan dejarlas por escrito',
        texto: 'Pide la información de la propuesta y de las condiciones antes de comprometerte. Si es una práctica, revisa en la guía del MTPE la sección «Contenido de los convenios».',
    },
];

export const VERIFICAR = {
    titulo: '¿Cómo verificar una empresa?',
    texto: 'Puedes consultar en SUNAT si una empresa está registrada y cuál es el estado de su RUC.',
    importante: 'Que una empresa tenga RUC no demuestra por sí solo que la oferta sea legítima. Verifica también que el contacto y la propuesta correspondan realmente a esa organización.',
};

// Solo https y dominios gob.pe (incluye subdominios como cdn.www.gob.pe). Cualquier otro enlace no se muestra.
export function esEnlaceGobPe(url) {
    try {
        const u = new URL(url);
        return u.protocol === 'https:' && (u.hostname === 'gob.pe' || u.hostname.endsWith('.gob.pe'));
    } catch { return false; }
}

// Texto para copiar todas las preguntas juntas.
export function textoTodasLasPreguntas() {
    return 'Preguntas para hacer antes de aceptar una oportunidad\n\n'
        + PREGUNTAS.map((p, i) => (i + 1) + '. ' + p.titulo + '\n' + p.como).join('\n\n');
}

// A qué etapa pertenece un ancla (#...) de esta página. Devuelve null si no es de ninguna (así un ancla desconocida no cambia nada).
export function etapaDeAncla(h) {
    if (!h) return null;
    if (ETAPAS.some((e) => e.id === h)) return h;
        if (h.startsWith('e-')) {
        const id = h.slice(2);
        if (DURANTE.some((c) => c.id === id) || SITUACIONES.tarjetas.some((c) => c.id === id)) return 'durante';
    }
    return null;
}

// Texto para copiar la guía «Investiga antes de postular»: preguntas, dónde mirar, advertencias y el ejemplo ficticio.
export function textoGuiaInvestiga() {
    const g = GUIA_INVESTIGA;
    const out = [g.titulo, '', g.intro];
    g.bloques.forEach((b, i) => {
        out.push('', (i + 1) + '. ' + b.titulo);
        b.partes.forEach((p) => {
            if (p.tipo === 'preguntas') {
                if (p.titulo) out.push('', p.titulo);
                p.items.forEach((t) => out.push('- ' + t));
            } else if (p.tipo === 'nombres') {
                out.push('', p.titulo + ':');
                p.items.forEach((n) => out.push('- ' + n.nombre + ': ' + n.texto));
            } else if (p.texto) {
                out.push('', p.texto);
            }
        });
        if (b.donde) out.push('', 'Dónde mirar: ' + b.donde);
        if (b.nota) out.push('', b.nota);
        if (b.sirve) out.push('', 'Te sirve para responder: «' + b.sirve + '»');
    });
    out.push('', 'Recuerda: ' + g.recuerda);
    return out.join('\n');
}
