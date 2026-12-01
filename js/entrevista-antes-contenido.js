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
    { id: 'antes', nombre: 'Antes', lista: true },
    { id: 'durante', nombre: 'Durante', lista: false, pronto: ['Cómo actuar en la entrevista', 'Checklist de entrevista virtual'] },
    { id: 'despues', nombre: 'Después', lista: false, pronto: ['Seguimiento posterior a la entrevista'] },
];

// Lo que se agregará a la etapa «Antes» más adelante (según el plan de la sección).
export const ANTES_PRONTO = ['Investigar la organización', 'Qué preparar', 'Revisa tu CV antes de postular (filtros digitales)'];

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
