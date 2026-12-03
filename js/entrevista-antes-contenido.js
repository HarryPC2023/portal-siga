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

// Lo que se agregará a la etapa «Antes» más adelante (según el plan de la sección).
export const ANTES_PRONTO = ['Revisa tu CV antes de postular (filtros digitales)'];

// ───────── Antes: investigar la organización y qué preparar ─────────
export const INVESTIGA = {
    titulo: 'Investiga la organización',
    intro: 'Conocer a la organización te ayuda a responder con más seguridad y a decidir si la oportunidad es para ti. No necesitas saberlo todo: con unos minutos de lectura basta.',
    buscar: ['A qué se dedica', 'A quién atiende o qué ofrece', 'Cómo se presenta', 'Qué área o puesto te corresponde', 'Una noticia reciente, si encuentras alguna (es opcional)'],
    donde: ['Su página oficial', 'Sus redes profesionales', 'La propia oferta'],
    nota: 'SIGA no mantiene información de organizaciones: te dice qué mirar y dónde. Lo que descubras, guárdalo con tus palabras en una ficha.',
};

// «Qué preparar»: tres momentos con casillas temporales (no se guardan). enlace = ficha de otra parte de la sección.
export const PREPARAR = {
    titulo: 'Qué preparar',
    intro: 'Una lista para no olvidar lo importante. Las casillas son temporales: sirven para esta visita y no se guardan como avance ni como historial.',
    momentos: [
        { id: 'dias', color: 2, titulo: 'Unos días antes', items: [
            { texto: 'Tu presentación breve', enlace: { href: 'entrevista-aprende.html#cuentame-sobre-ti', texto: 'Ir a «Cuéntame sobre ti»' } },
            { texto: 'Dos o tres historias tuyas para dar ejemplos', enlace: { href: 'entrevista-historias.html', texto: 'Ir a Mis historias' } },
            { texto: 'Tu CV a mano y revisado', enlace: { href: 'cv-profesional.html', texto: 'Ir a CV Profesional' } },
            { texto: 'Tus preguntas para el entrevistador', enlace: { href: 'entrevista-aprende.html#preguntas-para-nosotros', texto: 'Ir a «Preguntas para nosotros»' } },
        ] },
        { id: 'vispera', color: 3, titulo: 'El día anterior', items: [
            { texto: 'Fecha, hora y lugar o enlace de la reunión confirmados' },
            { texto: 'Quién te entrevistará, si te lo han indicado' },
            { texto: 'Cómo llegarás o dónde te conectarás, y cuánto tiempo necesitas' },
            { texto: 'Ropa y documentos listos' },
        ] },
        { id: 'dia', color: 4, titulo: 'El día de la entrevista', items: [
            { texto: 'Llega o conéctate unos minutos antes' },
            { texto: 'Ten a mano tu CV, tu ficha de la organización y algo para anotar' },
            { texto: 'Silencia las notificaciones' },
        ] },
    ],
};

// ───────── Durante ─────────
// Cada tarjeta: puntos[] (lista), texto (párrafo), frase (se puede copiar), nota (consejo), enlaces[].
export const DURANTE = [
    { id: 'empezar', color: 1, titulo: 'Al empezar',
        texto: 'Saluda y, si no lo sabes, identifica quién te entrevista y cuál es su función. Escucha cómo se desarrollará la reunión antes de empezar a hablar de ti.' },
    { id: 'responder', color: 2, titulo: 'Al responder',
        puntos: ['Haz una pausa breve antes de contestar: pensar un momento se percibe como seguridad.', 'Si no entendiste una pregunta, pide que la repitan o la aclaren.', 'Responde a lo que te preguntan y apóyate en un ejemplo concreto tuyo.', 'Si no sabes algo, dilo con honestidad y explica cómo lo averiguarías.'],
        nota: 'No memorices respuestas palabra por palabra: cuéntalas con tus experiencias.',
        enlaces: [{ href: 'entrevista-aprende.html', texto: 'Aprende a responder' }, { href: 'entrevista-simula.html', texto: 'Simula una entrevista' }] },
    { id: 'falla', color: 3, titulo: 'Si algo falla',
        texto: 'Una conexión que se corta o un audio que falla le pasa a cualquiera. Avisa con calma y retoma donde quedaron.',
        frase: 'Disculpe, parece que se interrumpió mi conexión. ¿Podemos retomar desde la última pregunta?',
        nota: 'Adáptala al problema concreto: si falló el audio, la cámara o la conexión, dilo tal cual. Si no se puede continuar, propón otra forma de seguir.' },
    { id: 'cerrar', color: 4, titulo: 'Al cerrar',
        puntos: ['Pregunta cuáles son los siguientes pasos y cuándo podrías recibir noticias.', 'Agradece el tiempo y la conversación.'] },
];

export const CHECKLIST_VIRTUAL = {
    titulo: 'Lista para una entrevista virtual',
    items: ['Cámara a la altura de los ojos', 'Luz de frente, no a tus espaldas', 'Conexión probada y un plan B por si falla', 'Audífonos y micrófono probados', 'Fondo ordenado y sin distracciones', 'Notificaciones silenciadas y pestañas innecesarias cerradas', 'Enlace de la reunión, CV y notas a mano', 'Entrar unos minutos antes'],
    nota: 'Las casillas son temporales: no se guardan como avance ni como historial.',
};

// ───────── Después ─────────
export const DESPUES = [
    { id: 'anotar', color: 1, titulo: 'El mismo día: anota lo vivido',
        texto: 'Mientras lo recuerdas, escribe tres notas: qué te preguntaron, qué respondiste bien y qué te costó. Se guardan en la ficha de la organización, como un registro de esa entrevista (abajo, en «Mis organizaciones»).' },
    { id: 'agradecer', color: 2, titulo: 'Mensaje de agradecimiento (opcional)',
        texto: 'No en todos los procesos hace falta, pero un mensaje breve puede ser una buena forma de cerrar la conversación.',
        frase: 'Buenas tardes, [nombre]: gracias por la entrevista de hoy para [puesto o proceso]. Me interesó conocer más sobre [algo concreto de la conversación]. Quedo atento(a) a los siguientes pasos. Saludos, [tu nombre].',
        nota: 'Completa lo que está entre corchetes y ajústalo a cómo te comunicaste con la organización.' },
    { id: 'seguimiento', color: 3, titulo: 'Seguimiento',
        texto: 'Respeta primero el plazo que te comunicó la organización. Si ya pasó y no tuviste noticias, puedes consultar con cortesía.',
        frase: 'Buenas tardes, [nombre]: le escribo para saludarle y consultar cómo va el proceso para [puesto o proceso]. Quedo atento(a) a cualquier información. Gracias.',
        nota: 'SIGA no fija plazos: cada organización tiene su proceso. Si no te dieron uno, puedes preguntarlo al cerrar la entrevista.' },
    { id: 'reflexion', color: 4, titulo: 'Reflexiona, también si salió bien',
        texto: 'De cada entrevista hay algo que aprender. Piensa:',
        puntos: ['¿Qué haría igual?', '¿Qué haría distinto?', '¿Qué voy a practicar?'],
        nota: 'No hace falta registrarlo otra vez: tus notas de arriba ya guardan lo esencial. Usa esto para decidir qué practicar.',
        enlaces: [{ href: 'entrevista-simula.html', texto: 'Simula una entrevista' }, { href: 'entrevista-aprende.html', texto: 'Aprende a responder' }] },
    { id: 'resultado', color: 5, titulo: 'Según el resultado',
        texto: 'Si te ofrecen la oportunidad, antes de aceptar conviene conocer sus condiciones.',
        enlaces: [{ href: 'entrevista-antes.html#antes', texto: 'Antes de aceptar una oportunidad: qué preguntar', etapa: 'antes' }],
        texto2: 'Si no te seleccionan, puedes pedir retroalimentación con cortesía.',
        frase: 'Gracias por la oportunidad y por su tiempo. Si es posible, ¿podría compartirme alguna retroalimentación sobre mi entrevista? Me ayudaría a mejorar.',
        nota: 'La organización puede no dar retroalimentación. Si no responde, tus notas y tu reflexión siguen siendo útiles para la próxima.' },
];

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
        nota: 'Si es una práctica, el documento puede ser un convenio; si es un empleo, un contrato. Consulta cuál corresponde a tu caso.',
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
        nota: 'Si tienes clases, evaluaciones u otros compromisos, explícalos con claridad y pregunta si es posible coordinar. Antes de aceptar, compara el horario ofrecido con tus compromisos y asegúrate de que puedas cumplirlo.',
    },
    {
        id: 'economico', color: 5, titulo: 'Condiciones económicas',
        que: 'Qué compensación económica ofrece el puesto, de cuánto es y cómo se paga.',
        como: '¿Qué compensación económica ofrece el puesto, cuál sería el monto y cómo y cuándo se realizaría el pago?',
        cuando: 'Reclutador o Recursos Humanos.',
        donde: ['Monto de la subvención económica mensual'],
        nota: 'Según el tipo de oportunidad, se puede hablar de remuneración o de subvención económica. Preguntar por las condiciones económicas es razonable: no es una pregunta incómoda ni inapropiada.',
    },
    {
        id: 'seguro', color: 6, titulo: 'Seguro y ausencias',
        que: 'Qué cobertura de seguro contempla la oportunidad y cómo se solicitan permisos o ausencias.',
        como: '¿Qué cobertura de seguro contempla esta oportunidad y cómo se solicitan los permisos o ausencias?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa'],
        nota: 'SIGA no explica qué cobertura o permisos te corresponden: solo te dice qué consultar. Pide la respuesta por escrito.',
    },
    {
        id: 'continuidad', color: 7, titulo: 'Continuidad',
        que: 'Qué ocurre al finalizar la oportunidad, si podrías continuar y si se entrega un certificado o constancia.',
        como: '¿Qué ocurre al finalizar esta oportunidad? ¿Existe posibilidad de continuar y se entrega algún certificado o constancia?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa', 'Desnaturalización de las prácticas pre y profesionales'],
        nota: 'Si el puesto no tiene fecha de término, pregunta cómo sería la continuidad y qué documento se entrega si la relación termina. Si necesitas el certificado o la constancia para un trámite, por ejemplo de tu universidad o instituto, consulta allí si te sirve.',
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
