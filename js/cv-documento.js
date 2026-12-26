// js/cv-documento.js — Convierte los datos del CV en el HTML de la hoja (vista previa e impresión).
//
// Archivo PURO: recibe datos, devuelve texto HTML. Una sola columna, sin tablas, sin imágenes ni íconos,
// con títulos y listas normales, para que los filtros automáticos de las empresas lo lean bien.
// Todo lo que escribe el alumno pasa por esc() antes de entrar al HTML.

import { esEnlaceWeb } from './desarrollo-reglas.js?v=7';

export function esc(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const unir = (partes, sep = ' · ') => partes.filter(Boolean).join(sep);

// Meses abreviados del CV. «setiembre» y «septiembre» se escriben igual: «set.».
const MES_CV = { enero: 'ene.', febrero: 'feb.', marzo: 'mar.', abril: 'abr.', mayo: 'may.', junio: 'jun.', julio: 'jul.', agosto: 'ago.', setiembre: 'set.', septiembre: 'set.', octubre: 'oct.', noviembre: 'nov.', diciembre: 'dic.' };
const sinTildesCV = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Una sola forma de escribir las fechas en las tres hojas: «marzo de 2022» → «mar. 2022». Un año suelto queda como año (no se inventan meses);
// cualquier otro texto se conserva tal cual.
export function fechaCV(texto) {
    const f = t(texto);
    if (!f) return '';
    const r = sinTildesCV(f).match(/^([a-z]+)\s+(?:de\s+)?((?:19|20)\d{2})$/);
    return r && MES_CV[r[1]] ? `${MES_CV[r[1]]} ${r[2]}` : f;
}

// Agrupa las experiencias de una misma organización (sin importar mayúsculas ni espacios; sin comparar por parecido).
// Cada grupo ocupa el lugar de su primera aparición; dentro del grupo, el cargo vigente va primero y el resto como llegó (más reciente antes).
const claveOrg = (o) => sinTildesCV(o).replace(/\s+/g, '');
export function agruparPorOrganizacion(lista) {
    const grupos = [], porClave = new Map();
    (Array.isArray(lista) ? lista : []).forEach((e) => {
        const k = claveOrg(t(e.organizacion));
        if (!k) { grupos.push({ organizacion: '', cargos: [e] }); return; }
        if (!porClave.has(k)) { const g = { organizacion: t(e.organizacion), cargos: [] }; porClave.set(k, g); grupos.push(g); }
        porClave.get(k).cargos.push(e);
    });
    grupos.forEach((g) => { g.cargos = [...g.cargos.filter((c) => c.sigue), ...g.cargos.filter((c) => !c.sigue)]; });
    return grupos;
}

// «2024 – actualidad», «2025», «mar. 2025 – nov. 2025» o '' si no puso fechas.
export function periodoDe(p, sinFechaSigue = 'En desarrollo') {
    const d = fechaCV(p.desde), h = fechaCV(p.hasta);
    if (p.sigue) return d ? `${d} – actualidad` : sinFechaSigue;
    if (d && h) return d === h ? d : `${d} – ${h}`;
    return d || h;
}

// Periodo del proyecto y cómo se hizo, si lo indicó: «2025 – actualidad · Equipo de 4».
export function periodoProyecto(p) {
    const eq = p.modalidad === 'equipo' ? (t(p.personas) ? `Equipo de ${t(p.personas)}` : 'En equipo') : (p.modalidad === 'solo' ? 'Individual' : '');
    return unir([periodoDe(p, ''), eq]) || periodoDe(p);
}

// Lo que se imprime de un proyecto: un solo párrafo (descripción y, al final, resultados) y el enlace aparte.
// Un proyecto antiguo solo tiene «evidencia»: si era una dirección web pasa a «Enlace»; si no, se une al párrafo.
export function partesProyecto(p) {
    const nuevo = p.resultado !== undefined || p.enlace !== undefined;
    let res = t(nuevo ? p.resultado : p.evidencia), enlace = t(p.enlace);
    if (!nuevo && /^https?:\/\/\S+$/i.test(res)) { enlace = res; res = ''; }
    const desc = t(p.queHiciste);
    const conPunto = (x) => (/[.!?…:]$/.test(x) ? x : x + '.');
    let texto = desc;
    if (res) texto = !desc ? conPunto(res) : (desc.includes('\n') ? `${desc}\n${conPunto(res)}` : `${conPunto(desc)} ${conPunto(res)}`);
    return { texto, enlace };
}

// Texto libre del alumno → HTML seguro: todo se escapa y solo las direcciones http/https se vuelven enlaces
// (se muestra la dirección completa, para que también se vea al imprimir).
// Dirección que se ve: sin «https://» ni «www.» ni «/» final, y con puntos de corte tras cada «/» para que no se parta a media palabra.
// El enlace conserva su dirección completa (href).
export function urlLegible(url) {
    let v = String(url || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
    try { v = decodeURI(v); } catch { /* si no se puede decodificar, se muestra tal cual */ }   // «m%C3%A9ndez» → «méndez» solo para leerlo; el enlace (href) no cambia
    return esc(v);   // sin <wbr>: al copiar del PDF, cada corte posible salía como otra línea
}
export function conEnlaces(crudo) {
    const s = t(crudo);
    const re = /https?:\/\/[^\s<>"']+/gi;
    let salida = '', desde = 0, m;
    while ((m = re.exec(s))) {
        const url = m[0].replace(/[.,;:)\]]+$/, '');
        salida += esc(s.slice(desde, m.index));
        salida += esEnlaceWeb(url) ? `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${urlLegible(url)}</a>` : esc(url);
        desde = m.index + url.length;
        re.lastIndex = desde;
    }
    return salida + esc(s.slice(desde));
}

export const TIPO_CERT = { certificacion: 'certificación', curso: 'curso', diplomado: 'diplomado', programa: 'programa' };
// Si el nombre ya dice de qué tipo es (en español o inglés), no se repite entre paréntesis.
const YA_DICE = { certificacion: /certif/i, curso: /\b(curso|course)\b/i, diplomado: /\b(diplomado|diploma)\b/i, programa: /\b(programa|program)\b/i };
export function tipoEntreParentesis(nombre, tipo) {
    return TIPO_CERT[tipo] && !YA_DICE[tipo].test(String(nombre || '')) ? ` (${TIPO_CERT[tipo]})` : '';
}

