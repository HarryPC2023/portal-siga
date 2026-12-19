// js/cv-forma.js — Reglas de FORMA del texto del CV Profesional (puras, sin pantalla ni red, para poder probarlas solas).
// Son avisos y limpiezas de presentación: nunca reescriben las palabras de la persona ni juzgan si lo escrito es cierto o bueno.
//   · limpiarEspacios: espacios dobles y espacios sobrantes al borde de cada línea (no toca los saltos de línea).
//   · avisoForma: «todo en mayúsculas», «sin ninguna mayúscula» y «Responsable de / Funciones:» al inicio. Solo para descripciones.
//   · mismoNombre / firmaTexto: comparar habilidades sin tildes ni mayúsculas y recordar «Está bien así» ligado al texto.

// Siglas y términos técnicos que no cuentan al medir las mayúsculas (ampliable).
const SIGLAS = new Set(['SQL', 'UNI', 'FIIS', 'HTML', 'CSS', 'API', 'SAP', 'ERP', 'CRM', 'PDF', 'IA', 'TI', 'TIC', 'AWS', 'UML', 'BPMN', 'ISO', 'PHP', 'XML', 'JSON', 'CAD', 'BIM', 'PMI', 'MBA', 'GPS', 'IoT', 'BI', 'ETL', 'UX', 'UI']);

export const limpiarEspacios = (t) => String(t ?? '').replace(/[^\S\n]{2,}/g, ' ').replace(/^[^\S\n]+|[^\S\n]+$/gm, '');

export const sinTildes = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export const mismoNombre = (a, b) => sinTildes(a) !== '' && sinTildes(a) === sinTildes(b);

// Huella corta del texto: sirve para recordar «Está bien así» solo mientras el texto sea el mismo.
export function firmaTexto(t) {
    let h = 5381; const s = String(t ?? '');
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return String(h >>> 0);
}

const MAYUS = { tipo: 'mayus', corto: 'Todo en mayúsculas', msg: 'Todo el texto está en mayúsculas. Suele leerse mejor con mayúscula solo al inicio de cada frase y en los nombres propios.' };
const MINUS = { tipo: 'minus', corto: 'Sin ninguna mayúscula', msg: 'El texto no tiene ninguna mayúscula. Suele leerse mejor con mayúscula al inicio de cada frase.' };
const RESP = { tipo: 'resp', corto: 'Empieza con «Responsable de»', msg: 'Empezar con una acción concreta, como «Desarrollé…» o «Coordiné…», cuenta mejor lo que hiciste que «Responsable de» o «Funciones:».' };

// Devuelve null (nada que avisar) o { tipo, corto, msg }. `responsable` activa el aviso de «Responsable de» (Proyectos y Experiencia).
export function avisoForma(texto, { responsable = false } = {}) {
    const t = String(texto ?? '');
    if (responsable && /^\s*(responsable\s+de|funciones\s*:)/i.test(t)) return RESP;
    const cuentan = t.split(/\s+/).filter(Boolean).filter((p) => !/[\d+#@/\\]/.test(p) && !SIGLAS.has(p.replace(/[^\p{L}]/gu, '')));
    const L = (cuentan.join(' ').match(/\p{L}/gu) || []);
    if (cuentan.length < 4 || L.length < 15) return null;
    const may = L.filter((c) => c !== c.toLowerCase()).length;
    if (may / L.length >= 0.8) return MAYUS;
    if (may === 0) return MINUS;
    return null;
}
