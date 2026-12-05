// js/entrevista-semilla.js — Puente «punto de partida para una historia»: del CV Profesional a Mis historias.
//
// Solo lleva TEXTO. No guarda nada en el CV ni crea ninguna historia: Mis historias abre un formulario temporal con la «Situación»
// precargada y solo guarda cuando el alumno escribe o cambia algo. La semilla vive en sessionStorage (esta pestaña, una sola vez).
// Nunca se copian fechas, organización, contacto ni etiquetas: solo el nombre y lo que el alumno escribió en su descripción.
const CLAVE = 'siga:historia-semilla';
const MAX_TITULO = 100, MAX_TEXTO = 1500;   // mismos límites que Mis historias (entrevista-historias-nucleo.js)

const limpio = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();

// nombre = título de la experiencia o proyecto · descripcion = lo que el alumno escribió en «¿Qué hiciste?» / «Describe tu proyecto».
export function armarSemilla(nombre, descripcion) {
    const n = limpio(nombre);
    const d = String(descripcion == null ? '' : descripcion).replace(/\r\n?/g, '\n').trim();
    if (!n && !d) return null;
    const texto = d ? `${n ? n.replace(/[.\s]+$/, '') + '.\n\n' : ''}${d}` : n;   // sin descripción: solo el nombre; nada inventado
    return { titulo: n.slice(0, MAX_TITULO), texto: texto.slice(0, MAX_TEXTO) };
}

export function abrirEnHistorias(semilla) {
    if (!semilla) return false;
    try { sessionStorage.setItem(CLAVE, JSON.stringify(semilla)); } catch { /* sin almacenamiento: se abre Mis historias en blanco */ }
    location.href = 'entrevista-historias.html';
    return true;
}

// Se lee y se borra: recargar Mis historias no vuelve a abrir el formulario.
export function tomarSemilla() {
    let v = null;
    try { v = sessionStorage.getItem(CLAVE); sessionStorage.removeItem(CLAVE); } catch { return null; }
    if (!v) return null;
    try { const o = JSON.parse(v); return (o && typeof o.texto === 'string') ? { titulo: String(o.titulo || '').slice(0, MAX_TITULO), texto: o.texto.slice(0, MAX_TEXTO) } : null; } catch { return null; }
}
