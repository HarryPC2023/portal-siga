// js/entrevista-organizaciones-nucleo.js — Lógica pura de las fichas de organización de «Antes, durante y después» (sin pantalla ni nube).
//
// Una ficha es la investigación del alumno sobre UNA organización (nombre + tres campos) y, dentro, hasta 5 registros de entrevista
// (etiqueta opcional «Puesto o proceso» + tres notas). Se guarda como TEXTO en SigaEstado (módulo «desarrollo», una fila por organización:
// entrevista:org:<id>). La investigación puede servir para varias oportunidades, por eso la ficha NO lleva puesto: lo lleva cada registro.
//
// Reglas acordadas (3 dic 2026):
//  · Máximo 10 organizaciones por cuenta y 5 registros por organización. Al llegar al tope se explica; nunca se sobrescribe ni se corta en silencio.
//  · Solo texto: nada de enlaces, documentos, capturas ni datos de contacto. Ningún campo es obligatorio salvo el nombre de la organización.
//  · Cada campo tiene un máximo de caracteres; la pantalla muestra un contador al acercarse y avisa al llegar.
//  · No es un gestor de postulaciones: sin estados, fechas límite, etapas de selección ni seguimiento.
//  · La reflexión («¿qué haría igual?…») NO se guarda: es solo orientación de lectura.

export const PREFIJO_ORG = 'entrevista:org:';
export const MAX_ORGANIZACIONES = 10;
export const MAX_REGISTROS = 5;
export const MAX_NOMBRE = 80;
export const MAX_ETIQUETA = 60;
export const MAX_CAMPO_ORG = 600;
export const MAX_NOTA = 500;
export const UMBRAL_CONTADOR = 0.8;   // el contador aparece cuando se usa el 80 % del máximo

export const AVISO_PRIVACIDAD = 'Estas notas se guardan en tu cuenta. No escribas nombres de entrevistadores, datos personales de terceros ni información confidencial de la organización.';

// Los tres campos de investigación (ayuda = lo que se ve como pista dentro del cuadro).
export const CAMPOS_ORG = [
    { id: 'dedica', etiqueta: '¿A qué se dedica?', ayuda: 'Con tus palabras: qué hace, a quién atiende o qué ofrece.' },
    { id: 'interes', etiqueta: '¿Qué me interesa de ella?', ayuda: 'Lo que te llamó la atención: sus proyectos, su forma de trabajar, lo que podrías aprender.' },
    { id: 'preguntaria', etiqueta: '¿Qué preguntaría?', ayuda: 'Preguntas que te gustaría hacer en la entrevista sobre la organización o el puesto.' },
];

// Las tres notas de cada entrevista.
export const CAMPOS_REGISTRO = [
    { id: 'preguntaron', etiqueta: '¿Qué me preguntaron?', ayuda: 'Las preguntas que recuerdes, aunque sea en resumen.' },
    { id: 'bien', etiqueta: '¿Qué respondí bien?', ayuda: 'Lo que salió con claridad o con un buen ejemplo.' },
    { id: 'costo', etiqueta: '¿Qué me costó?', ayuda: 'Lo que dudaste o no supiste responder: ahí está lo que conviene practicar.' },
];

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const texto = (v, max) => t(v).slice(0, max);

export const idValido = (id) => typeof id === 'string' && /^[a-z0-9]{1,16}$/.test(id);
export const idNuevo = (aleatorio = () => Math.random().toString(36).slice(2, 10), reloj = () => Date.now()) =>
    ((aleatorio() + reloj().toString(36)).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16)) || 'o' + reloj().toString(36);

// Un registro sin etiqueta ni notas no se guarda (se puede abrir en blanco en pantalla).
export const registroVacio = (r) => !(r && (t(r.etiqueta) || CAMPOS_REGISTRO.some((c) => t(r[c.id]))));

export function limpiarRegistro(r) {
    const o = r && typeof r === 'object' ? r : {};
    return {
        id: idValido(o.id) ? o.id : '',
        etiqueta: texto(o.etiqueta, MAX_ETIQUETA),
        preguntaron: texto(o.preguntaron, MAX_NOTA),
        bien: texto(o.bien, MAX_NOTA),
        costo: texto(o.costo, MAX_NOTA),
        actualizado: Number.isFinite(o.actualizado) && o.actualizado > 0 ? Math.floor(o.actualizado) : 0,
    };
}

// Limpia una ficha: recorta a los máximos, descarta registros vacíos y repetidos y respeta el tope de registros.
// Un registro viejo sin id válido recibe uno (para poder eliminarlo y deshacer sin confundirlo con otro).
export function limpiarOrganizacion(o) {
    const x = o && typeof o === 'object' ? o : {};
    const vistos = new Set();
    const registros = [];
    for (const r of Array.isArray(x.registros) ? x.registros : []) {
        if (registroVacio(r)) continue;
        const l = limpiarRegistro(r);
        if (!l.id || vistos.has(l.id)) l.id = idNuevo(() => Math.random().toString(36).slice(2, 10), () => registros.length + vistos.size + 1);
        vistos.add(l.id);
        registros.push(l);
        if (registros.length >= MAX_REGISTROS) break;
    }
    return {
        nombre: texto(x.nombre, MAX_NOMBRE),
        dedica: texto(x.dedica, MAX_CAMPO_ORG),
        interes: texto(x.interes, MAX_CAMPO_ORG),
        preguntaria: texto(x.preguntaria, MAX_CAMPO_ORG),
        registros,
    };
}

// Sin nombre no se guarda: el nombre es lo único necesario para distinguir una ficha de otra.
export const organizacionVacia = (o) => !t(o && o.nombre);

export const organizacionNueva = (id) => ({ id, nombre: '', dedica: '', interes: '', preguntaria: '', registros: [], actualizado: 0 });
export const registroNuevo = (id) => ({ id, etiqueta: '', preguntaron: '', bien: '', costo: '', actualizado: 0 });

export const puedeAgregarOrganizacion = (cantidad) => cantidad < MAX_ORGANIZACIONES;
export const puedeAgregarRegistro = (cantidad) => cantidad < MAX_REGISTROS;

// Más recientes primero; a igualdad, por nombre y por id para que el orden sea estable.
export function ordenarOrganizaciones(lista) {
    return lista.slice().sort((a, b) => (b.actualizado || 0) - (a.actualizado || 0) || a.nombre.localeCompare(b.nombre, 'es') || a.id.localeCompare(b.id));
}

// Lo que debe decir el contador de un campo: '' = no se muestra todavía · 'cerca' · 'limite'.
export function estadoContador(largo, max) {
    if (largo >= max) return { nivel: 'limite', texto: `Llegaste al límite: ${max} caracteres.` };
    if (largo >= Math.floor(max * UMBRAL_CONTADOR)) return { nivel: 'cerca', texto: `${largo} de ${max} caracteres.` };
    return { nivel: '', texto: '' };
}

// Mensajes de tope (la pantalla los muestra tal cual).
export const MENSAJE_TOPE_ORGANIZACIONES = `Llegaste a ${MAX_ORGANIZACIONES} organizaciones. Elimina una ficha para poder añadir otra: no se sobrescribe ninguna sola.`;
export const MENSAJE_TOPE_REGISTROS = `Esta organización ya tiene ${MAX_REGISTROS} registros de entrevista. Elimina uno para poder añadir otro: no se sobrescribe ninguno solo.`;
