// js/entrevista-antes-contenido.js — Contenido de «Antes, durante y después» (entrevista-antes.html).
//
// REGLA DE LA SECCIÓN (decisión del 30 nov): SIGA no verifica, interpreta ni mantiene información sobre leyes, derechos laborales ni montos.
// Aquí solo se enseña QUÉ PREGUNTAR, CÓMO y A QUIÉN, y DÓNDE LEER (el nombre de la sección de la guía del MTPE, nunca un número de página
// porque la guía puede actualizarse). Sin cifras, sin derechos explicados. Para editar un texto, cámbialo aquí: no hace falta tocar nada más.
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
    nombre: 'Guía del MTPE: Derechos de los practicantes pre y profesionales en el régimen laboral de la actividad privada',
    pdf: 'https://cdn.www.gob.pe/uploads/document/file/5458164/4872339-19_guia_derechos_practicantes_pre-y-profesionales-1.pdf',
    pagina: 'https://www.gob.pe/institucion/mtpe/informes-publicaciones/4872339-derechos-de-los-practicantes-pre-y-profesionales-en-el-regimen-laboral-de-la-actividad-privada',
    fecha: '21/11/2023',
    aclaracion: 'Esta guía es para el régimen laboral de la actividad privada; no se aplica automáticamente al sector público.',
};

export const CONSULTA_RUC = { texto: 'Consultar RUC (SUNAT en gob.pe)', url: 'https://www.gob.pe/565-consultar-ruc' };

// Siete preguntas. «como» es la frase que la persona puede decir tal cual (sin «»; se muestran y se copian solas).
// color: 1..7, mismas familias de color de la portada. nota: consejo opcional.
export const PREGUNTAS = [
    {
        id: 'modalidad', color: 1, titulo: 'Modalidad y documento',
        que: 'Con qué modalidad te vincularán y qué documento se firmará.',
        como: '¿La práctica será preprofesional o profesional? ¿Qué documento debemos firmar y podrían enviármelo antes de empezar?',
        cuando: 'Recursos Humanos y tu institución educativa. Consulta también qué trámite necesitas hacer en tu institución.',
        donde: ['Prácticas preprofesionales', 'Contenido de los convenios'],
    },
    {
        id: 'actividades', color: 2, titulo: 'Actividades y aprendizaje',
        que: 'Qué tareas harás y qué podrás aprender.',
        como: '¿Podrían darme algunos ejemplos de las tareas que realizaré durante las primeras semanas?',
        cuando: 'Responsable del área o supervisor, durante la entrevista.',
        donde: ['Adecuación formativo laboral'],
        nota: 'Es una de las preguntas más importantes: te ayuda a ver si lo que harás se relaciona con lo que quieres aprender.',
    },
    {
        id: 'supervision', color: 3, titulo: 'Supervisión y orientación',
        que: 'Quién te acompañará y cómo recibirás orientación.',
        como: '¿Quién será la persona que me acompañe durante la práctica? ¿Con qué frecuencia recibiré retroalimentación?',
        cuando: 'Responsable del área o supervisor.',
        donde: ['Obligaciones de la empresa'],
    },
    {
        id: 'horario', color: 4, titulo: 'Horario y modalidad de trabajo',
        que: 'Cuál sería tu horario, cuánto duraría la práctica y si es presencial, remota o híbrida.',
        como: '¿Cuál sería el horario, cuánto duraría la práctica y sería presencial, remota o híbrida?',
        cuando: 'Reclutador o Recursos Humanos.',
        donde: ['Duración de la jornada formativa'],
        nota: 'Si tienes clases o evaluaciones, explícalo con claridad y pregunta si es posible coordinar. Antes de aceptar, compara el horario ofrecido con tus clases, evaluaciones y otros compromisos, y asegúrate de que puedas cumplirlo.',
    },
    {
        id: 'economico', color: 5, titulo: 'Condiciones económicas',
        que: 'Si hay subvención económica, de cuánto es y cómo se paga.',
        como: '¿La práctica contempla una subvención económica? ¿Cuál sería el monto y cómo se realizaría el pago?',
        cuando: 'Reclutador o Recursos Humanos.',
        donde: ['Monto de la subvención económica mensual'],
        nota: 'No es una pregunta incómoda ni inapropiada: es razonable querer conocer las condiciones de la propuesta.',
    },
    {
        id: 'seguro', color: 6, titulo: 'Seguro y permisos',
        que: 'Qué cobertura de seguro contempla la práctica y cómo se coordinan los permisos.',
        como: '¿Qué cobertura de seguro contempla la práctica? ¿Cómo se coordinan los permisos cuando tengo exámenes u otros compromisos académicos?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa'],
        nota: 'SIGA no explica qué cobertura o permisos te corresponden: solo te dice qué consultar. La guía del MTPE no trata los permisos por estudios, así que pregúntalo directamente y pide la respuesta por escrito.',
    },
    {
        id: 'termino', color: 7, titulo: 'Qué sucede al terminar',
        que: 'Si podrías continuar o ampliar la práctica y si te entregan un certificado al finalizar.',
        como: '¿Existe posibilidad de continuar o ampliar la práctica? ¿Se entrega un certificado al finalizar? ¿Qué requisitos debo cumplir?',
        cuando: 'Recursos Humanos.',
        donde: ['Obligaciones de la empresa', 'Desnaturalización de las prácticas pre y profesionales'],
        nota: 'Pregunta también cuánto tarda la entrega del certificado y cómo se formalizaría una ampliación. Consulta en tu institución si el documento sirve para el trámite que necesitas.',
    },
];

export const ALERTAS = [
    {
        titulo: 'Te piden dinero para postular o asegurar una vacante',
        texto: 'No realices pagos sin verificar con cuidado el motivo y quién los solicita. En la guía del MTPE, revisa la sección «Obligaciones de la empresa».',
    },
    {
        titulo: 'No puedes identificar a la empresa o a la persona que te contacta',
        texto: 'Si solo tienes un número de WhatsApp y no hay información verificable de la organización, detente antes de compartir tus datos. Escribir por WhatsApp no es una señal de fraude por sí sola: muchas empresas usan ese canal. La alerta es no poder identificar ni verificar a la organización o al reclutador.',
    },
    {
        titulo: 'Te ofrecen condiciones importantes, pero evitan dejarlas por escrito',
        texto: 'Pide la información de la propuesta y de las condiciones antes de comprometerte. En la guía del MTPE, revisa «Contenido de los convenios».',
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
    return 'Preguntas para hacer antes de aceptar una práctica\n\n'
        + PREGUNTAS.map((p, i) => (i + 1) + '. ' + p.titulo + '\n' + p.como).join('\n\n');
}
