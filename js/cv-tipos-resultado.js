// cv-tipos-resultado.js — Los 16 tipos de «Resultado» de un proyecto del CV, en 4 grupos más «Otro resultado».
// Sin DOM: solo datos y las funciones que arman las frases, para poder probarlas con `node --test`.
//
// Las frases impresas no dependen del género del proyecto («Se validó», «Quedó en funcionamiento»).
// · Los tipos con «frase» valen solos; el detalle es opcional y se une con su conector («Se utilizó entre 120 estudiantes.»).
// · «ops» son respuestas para tocar. Si lo escrito no empieza con su propio conector, se le pone el de la tarjeta.
// · Los tipos que piden dato tienen «campos»; si falta el obligatorio, no pasan al CV.
// Lo que se guarda en el proyecto es una lista: [{ t: 'calificacion', n: 2, v: ['18', 'Algoritmia'] }]  (t = tipo, n = formato, v = campos en orden).

const C = (et, ej, ob, ops) => ({ et, ej, ob: !!ob, ops: ops || null });
// frase: la que sale sin detalle · conFrase: cómo empieza cuando hay detalle (si es distinta).
const solo = (id, ic, n, e, frase, conector, pregunta, ej, ops, conFrase) =>
    ({ id, ic, n, e, frase, conFrase: conFrase || frase, conector, campos: [C(`${pregunta} (opcional)`, ej, false, ops)] });

export const GRUPOS_RES = [
    { id: 'g1', n: 'Qué se obtuvo', t: [
        solo('propuesta', '📋', 'Una propuesta o plan', 'Ej. un plan de mejora', 'Se elaboró una propuesta', 'de', '¿Qué se propuso?', 'mejora del control interno'),
        { id: 'hallazgos', ic: '🔍', n: 'Se identificaron hallazgos', e: 'Ej. causas encontradas',
            campos: [C('¿Qué se identificó?', 'las causas de los retrasos', true)], arma: ([a]) => `Se identificaron hallazgos sobre ${a.replace(/^sobre\s+/i, '')}` },
        { id: 'calificacion', ic: '🎓', n: 'Recibió una calificación', e: 'Ej. 18 en un curso',
            campos: [C('¿Qué calificación obtuvo?', '18', true), C('¿En qué? (opcional)', 'el curso de Ingeniería de Software')],
            arma: ([a, b]) => `Se obtuvo una calificación de ${a}` + (b ? ` en ${b.replace(/^en\s+/i, '')}` : '') },
        solo('operativo', '⚙️', 'En funcionamiento', 'Ej. web en línea o prototipo', 'Quedó en funcionamiento', 'en', '¿Dónde funciona?', 'en línea',
            ['en línea', 'en un laboratorio o taller', 'en una empresa o negocio', 'en una institución', 'en un espacio comunitario o de campo'])] },
    { id: 'g2', n: 'Cómo se evaluó o comprobó', t: [
        solo('pruebas', '🧪', 'Se realizaron pruebas', 'Ej. de funcionamiento', 'Se realizaron pruebas', 'de', '¿Qué se probó?', 'funcionamiento',
            ['de funcionamiento', 'de uso con personas', 'de laboratorio', 'de campo']),
        solo('evaluacion', '📊', 'Se realizó una evaluación', 'Ej. viabilidad económica', 'Se realizó una evaluación', 'de', '¿Qué se evaluó?', 'viabilidad económica',
            ['de viabilidad económica', 'de viabilidad técnica', 'de resultados']),
        solo('validado', '✅', 'Se validó', 'Ej. con un docente', 'Se validó', 'con', '¿Quién o qué lo validó?', 'con el docente del curso',
            ['con el docente del curso', 'con especialistas', 'con usuarios', 'mediante pruebas'])] },
    { id: 'g3', n: 'Qué cambió o para qué sirvió', t: [
        solo('utilizado', '👥', 'Personas lo utilizaron', 'Ej. estudiantes, clientes', 'Se utilizó', 'entre', '¿Quiénes lo utilizaron?', 'entre estudiantes de la UNI',
            ['entre estudiantes', 'entre docentes', 'en una empresa', 'en una comunidad']),
        solo('practica', '🔧', 'Se aplicó en la práctica', 'Ej. en un caso real', 'Se aplicó en la práctica', 'en', '¿Dónde o en qué situación se aplicó?', 'en una pequeña empresa',
            ['en una empresa', 'en una institución', 'en una comunidad', 'en un caso real'], 'Se aplicó'),
        solo('adoptado', '🤝', 'Una organización lo incorporó', 'Ej. a sus procesos', 'Se incorporó a una organización', 'en', '¿Quién lo incorporó?', 'en una empresa local',
            ['en una empresa', 'en una institución', 'en un negocio', 'en una comunidad'], 'Se incorporó'),
        { id: 'mejora', ic: '📈', n: 'Logró una mejora', e: 'Ej. de 20 a 12 min',
            campos: [C('¿Qué mejoró?', 'el tiempo de atención', true), C('Antes (opcional)', '20 minutos'), C('Después (opcional)', '12 minutos')],
            arma: ([a, b, c]) => `Se logró una mejora en ${a}` + (b && c ? `: de ${b} a ${c}` : ''),
            nota: 'Escribe solo lo que mediste u observaste. Las cifras de antes y después salen cuando completas las dos.' },
        { id: 'ahorro', ic: '💰', n: 'Generó un ahorro', e: 'Ej. tiempo o dinero',
            campos: [C('¿Qué se ahorró?', 'tiempo', true, ['tiempo', 'dinero', 'materiales', 'energía']), C('¿Cuánto? (opcional)', '3 horas por semana')],
            arma: ([a, b]) => `Se generó un ahorro de ${a}` + (b ? `: ${b}` : '') }] },
    { id: 'g5', n: 'Difusión y reconocimiento', t: [
        solo('presentado', '🎤', 'Se presentó', 'Ej. ante un jurado', 'Se presentó', 'ante', '¿Ante quién se presentó?', 'ante un jurado',
            ['ante docentes', 'ante compañeros', 'ante una organización', 'ante un jurado']),
        solo('publicado', '📰', 'Se publicó', 'Ej. revista o repositorio', 'Se publicó', 'en', '¿Dónde se publicó?', 'en la revista de la facultad',
            ['en una revista', 'en un repositorio académico', 'en un sitio web']),
        { id: 'reconocimiento', ic: '🏆', n: 'Recibió un reconocimiento', e: 'Ej. primer puesto',
            campos: [C('¿Qué reconocimiento recibió?', 'primer puesto en la feria de proyectos', true)], arma: ([a]) => `Se obtuvo un reconocimiento: ${a}` }] },
    { id: 'g6', n: '¿Ninguno encaja?', t: [
        { id: 'otro', ic: '✏️', n: 'Otro resultado', e: 'Lo escribes tú',
            campos: [C('¿Qué otro resultado tuvo?', 'quedó entre los diez mejores del ciclo', true)], arma: ([a]) => a.charAt(0).toUpperCase() + a.slice(1) }] },
];

export const TIPO_RES = {};
GRUPOS_RES.forEach((g) => g.t.forEach((x) => { x.g = g.id; TIPO_RES[x.id] = x; }));

// Una línea elegida, recién puesta: sin datos todavía.
export const nuevaLinea = (id) => ({ t: id, n: 2, v: [] });

const limpio = (x) => String(x == null ? '' : x).trim().replace(/[.]+$/, '');
const conPunto = (s) => (/[.!?…]$/.test(s) ? s : s + '.');
const valores = (e) => TIPO_RES[e.t].campos.map((_, i) => limpio((e.v || [])[i]));

// ¿Marcó una tarjeta que pide un dato y todavía no lo escribió?
export function faltaDato(e) {
    const T = e && TIPO_RES[e.t];
    if (!T) return false;
    const v = valores(e);
    return T.campos.some((c, i) => c.ob && !v[i]);
}

const CON_PROPIO = /^(a|ante|con|de|del|en|entre|mediante|para|por|como|sobre)\s/i;

// La frase de UNA línea, sin punto final. Si falta un dato obligatorio devuelve ''.
function base(e) {
    const T = e && TIPO_RES[e.t];
    if (!T || faltaDato(e)) return '';
    const v = valores(e);
    if (T.frase) return !v[0] ? T.frase : `${T.conFrase} ${CON_PROPIO.test(v[0]) ? v[0] : `${T.conector} ${v[0]}`}`;
    return T.arma(v);
}
export const fraseDeLinea = (e) => { const s = base(e); return s ? conPunto(s) : ''; };

// El texto del CV: las que no llevan detalle se juntan en una sola frase («Se realizaron pruebas, se validó y se utilizó.»);
// las que traen un dato van cada una en su frase, en el orden en que se eligieron.
export function textoDeTipos(lista) {
    const solas = [], conDato = [];
    (Array.isArray(lista) ? lista : []).forEach((e) => {
        const s = base(e);
        if (!s) return;
        (TIPO_RES[e.t].frase && !limpio((e.v || [])[0]) ? solas : conDato).push(s);
    });
    const j = solas.map((s, i) => (i ? s.charAt(0).toLowerCase() + s.slice(1) : s));
    const unidas = j.length > 1 ? j.slice(0, -1).join(', ') + ' y ' + j[j.length - 1] : (j[0] || '');
    return [unidas, ...conDato].filter(Boolean).map(conPunto).join(' ');
}

// Líneas guardadas con el formato anterior: se conservan los datos que siguen significando lo mismo.
function convertir(e) {
    const v = Array.isArray(e.v) ? e.v.map((x) => String(x == null ? '' : x)) : [];
    if (e.n === 2) return v;
    if (e.t === 'operativo' || e.t === 'practica') return [];              // antes el dato era «qué quedó», ahora es «dónde»
    if (e.t === 'ahorro') return v[0] ? ['', v[0]] : [];                   // antes solo «cuánto»
    if (e.t === 'mejora' && e.m === 1) return [];                          // antes una descripción libre
    if (e.t === 'reconocimiento') return [[v[0], v[1]].filter(Boolean).join(' en ')];
    return v;
}

// Deja solo lo que se puede leer: tipos que existen, sin repetidos y con sus datos como texto. Sirve al abrir un proyecto guardado.
export function limpiarTipos(lista) {
    if (!Array.isArray(lista)) return [];
    const vistos = new Set();
    return lista.filter((e) => e && TIPO_RES[e.t] && !vistos.has(e.t) && vistos.add(e.t)).map((e) => ({ t: e.t, n: 2, v: convertir(e) }));
}
