// cv-tipos-resultado.js — Los 16 tipos de «Resultado» de un proyecto del CV, en 4 grupos más «Otro resultado».
// Sin DOM: solo datos y las funciones que arman la frase, para poder probarlas con `node --test`.
//
// Cada tipo es el INICIO de la frase que sale en el CV («Recibió una calificación de 18 en Algoritmia.»).
// Un hueco ({ p: 'ayuda' }) es un dato que la persona escribe; una línea solo aporta al CV cuando todos sus huecos están llenos.
// Lo que se guarda en el proyecto es una lista: [{ t: 'calificacion', m: 0, v: ['18', 'Algoritmia'] }]  (t = tipo, m = modo, v = huecos).

const H = (p) => ({ p });
const NOTA_REAL = 'Marca esta solo si de verdad ocurrió. Si solo la elaboraste, elige «Se elaboró una propuesta».';

export const GRUPOS_RES = [
    { id: 'g1', n: 'Qué se obtuvo', s: 'Lo que salió de tu trabajo', t: [
        { id: 'propuesta', ic: '📋', n: 'Se elaboró una propuesta', e: 'Ej. un plan de mejora',
            f: ['Se elaboró una propuesta de ', H('Ej. mejora del control interno para una pequeña empresa')],
            ej: 'Se elaboró una propuesta de mejora del control interno para una pequeña empresa.' },
        { id: 'hallazgos', ic: '🔍', n: 'Se identificaron hallazgos', e: 'Ej. causas encontradas',
            f: ['Se identificaron hallazgos sobre ', H('Ej. los factores asociados a las dificultades de aprendizaje del grupo')],
            ej: 'Se identificaron hallazgos sobre los factores asociados a las dificultades de aprendizaje del grupo.' },
        { id: 'calificacion', ic: '🎓', n: 'Recibió una calificación', e: 'Ej. 18 en un curso',
            f: ['Recibió una calificación de ', H('Ej. 18'), ' en ', H('Ej. el curso de Algoritmia')],
            ej: 'Recibió una calificación de 18 en el curso de Algoritmia.' },
        { id: 'operativo', ic: '⚙️', n: 'Quedó operativo', e: 'Ej. sistema o prototipo',
            f: ['Quedó operativo ', H('Ej. un sistema de control de asistencia en el laboratorio')],
            ej: 'Quedó operativo un sistema de control de asistencia en el laboratorio.',
            nota: 'Marca esta solo si quedó operativo. Si solo lo diseñaste, elige «Se elaboró una propuesta».' }] },
    { id: 'g2', n: 'Cómo se comprobó', s: 'Lo que lo respalda', t: [
        { id: 'pruebas', ic: '🧪', n: 'Se realizaron pruebas', e: 'Ej. de funcionamiento',
            f: ['Se realizaron pruebas de ', H('Ej. funcionamiento del prototipo desarrollado')],
            ej: 'Se realizaron pruebas de funcionamiento del prototipo desarrollado.' },
        { id: 'evaluacion', ic: '📊', n: 'Se realizó una evaluación', e: 'Ej. viabilidad económica',
            f: ['Se evaluó ', H('Ej. la viabilidad económica de un emprendimiento mediante un análisis financiero')],
            ej: 'Se evaluó la viabilidad económica de un emprendimiento mediante un análisis financiero.' },
        { id: 'validado', ic: '✅', n: 'Fue validado', e: 'Ej. por un docente',
            f: ['Fue validado por ', H('Ej. el docente del curso')],
            ej: 'Fue validado por el docente del curso.' }] },
    { id: 'g3', n: 'Qué cambió', s: 'Lo que provocó', t: [
        { id: 'mejora', ic: '📈', n: 'Logró una mejora', e: 'Ej. de 20 a 12 min',
            modos: [
                { n: 'Con cifras', f: ['Logró una mejora en ', H('Qué · ej. el tiempo de atención'), ': de ', H('Antes · ej. 20 minutos'), ' a ', H('Después · ej. 12 minutos')],
                    ej: 'Logró una mejora en el tiempo de atención: de 20 minutos a 12 minutos.' },
                { n: 'Sin cifras', f: ['Logró una mejora: ', H('Ej. se observó mayor participación de los estudiantes durante las actividades')],
                    ej: 'Logró una mejora: se observó mayor participación de los estudiantes durante las actividades.' }],
            nota: 'Con cifras, usa números reales. Sin cifras, escribe solo lo que observaste o registraste (observación, encuesta, informe).' },
        { id: 'ahorro', ic: '💰', n: 'Generó un ahorro', e: 'Ej. 3 h por semana',
            f: ['Generó un ahorro de ', H('Ej. 3 horas por semana')],
            ej: 'Generó un ahorro de 3 horas por semana.' },
        { id: 'utilizado', ic: '👥', n: 'Fue utilizado', e: 'Ej. 120 estudiantes',
            f: ['Fue utilizado por ', H('Ej. 120 estudiantes')],
            ej: 'Fue utilizado por 120 estudiantes.', nota: NOTA_REAL },
        { id: 'practica', ic: '🛠️', n: 'Se puso en práctica', e: 'Ej. en un caso real',
            f: ['Se puso en práctica ', H('Ej. una estrategia de organización de inventarios en una pequeña empresa')],
            ej: 'Se puso en práctica una estrategia de organización de inventarios en una pequeña empresa.', nota: NOTA_REAL }] },
    { id: 'g4', n: 'Alcance y reconocimiento', s: 'Hasta dónde llegó', t: [
        { id: 'presentado', ic: '🎤', n: 'Fue presentado', e: 'Ej. ante un jurado',
            f: ['Fue presentado ante ', H('Ej. un jurado de 3 docentes')],
            ej: 'Fue presentado ante un jurado de 3 docentes.' },
        { id: 'publicado', ic: '📰', n: 'Fue publicado', e: 'Ej. revista o repositorio',
            f: ['Fue publicado en ', H('Ej. la revista de la facultad')],
            ej: 'Fue publicado en la revista de la facultad.' },
        { id: 'adoptado', ic: '🤝', n: 'Fue adoptado', e: 'Ej. por una empresa',
            f: ['Fue adoptado por ', H('Ej. una empresa local')],
            ej: 'Fue adoptado por una empresa local.',
            nota: 'Adoptado significa que alguien decidió incorporarlo. Si solo lo probaron, elige «Fue utilizado».' },
        { id: 'reconocimiento', ic: '🏆', n: 'Recibió un reconocimiento', e: 'Ej. 1.er puesto',
            f: ['Recibió ', H('Ej. el primer puesto'), ' en ', H('Ej. la feria de proyectos')],
            ej: 'Recibió el primer puesto en la feria de proyectos.' }] },
    { id: 'g5', n: '¿Ninguno encaja?', s: 'Escríbelo tú', t: [
        { id: 'otro', ic: '✏️', n: 'Otro resultado', e: 'Lo escribes tú',
            f: [H('Escribe tu resultado con tus palabras')], ej: '' }] },
];

export const TIPO_RES = {};
GRUPOS_RES.forEach((g) => g.t.forEach((x) => { x.g = g.id; TIPO_RES[x.id] = x; }));

// Plantilla de la línea según su modo (los tipos sin modos usan siempre su «f»).
export const plantillaDe = (tipo, modo) => (tipo.modos ? (tipo.modos[modo] || tipo.modos[0]).f : tipo.f);
export const ejemploDe = (tipo, modo) => (tipo.modos ? (tipo.modos[modo] || tipo.modos[0]).ej : tipo.ej);
export const huecosDe = (tipo, modo) => plantillaDe(tipo, modo).filter((x) => typeof x !== 'string').length;

// Una línea elegida, recién puesta: sin datos todavía.
export const nuevaLinea = (id) => ({ t: id, m: 0, v: [] });

// La frase de UNA línea. Si falta cualquier hueco devuelve '' (no pasa al CV a medias).
export function fraseDeLinea(e) {
    const T = e && TIPO_RES[e.t];
    if (!T) return '';
    const f = plantillaDe(T, e.m | 0);
    const n = f.filter((x) => typeof x !== 'string').length;
    const v = Array.from({ length: n }, (_, i) => String((e.v || [])[i] == null ? '' : e.v[i]).trim());
    if (v.some((x) => !x)) return '';
    let k = 0;
    let s = f.map((x) => (typeof x === 'string' ? x : v[k++])).join('').replace(/\s+/g, ' ').trim();
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return /[.!?…]$/.test(s) ? s : s + '.';
}

// El texto del CV a partir de todas las líneas elegidas, en el orden en que se eligieron.
export const textoDeTipos = (lista) => (Array.isArray(lista) ? lista : []).map(fraseDeLinea).filter(Boolean).join(' ');

// Deja solo lo que se puede leer: tipos que existen, modo válido y huecos como texto. Sirve al abrir un proyecto guardado.
export function limpiarTipos(lista) {
    if (!Array.isArray(lista)) return [];
    const vistos = new Set();
    return lista.filter((e) => e && TIPO_RES[e.t] && !vistos.has(e.t) && vistos.add(e.t)).map((e) => {
        const T = TIPO_RES[e.t];
        const m = T.modos && Number.isInteger(e.m) && T.modos[e.m] ? e.m : 0;
        return { t: e.t, m, v: Array.isArray(e.v) ? e.v.map((x) => String(x == null ? '' : x)) : [] };
    });
}
