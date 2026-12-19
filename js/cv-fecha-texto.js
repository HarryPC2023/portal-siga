// js/cv-fecha-texto.js — Leer y escribir fechas con mes y año («marzo de 2025» o solo «2025»). Sin pantalla: se puede probar con node (tools/tests/cv-fecha-mes-anio.test.mjs).
import { normalizarFecha } from './desarrollo-redaccion.js?v=5';

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const t = (v) => (typeof v === 'string' ? v.trim() : '');
const sinTildes = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// «marzo de 2024» → { m: '2', a: '2024' }. Un año suelto → { m: '', a }. Vacío → todo vacío. Cualquier otro texto se conserva en «raw» (no se pierde).
export function leerFecha(texto) {
    const f = t(normalizarFecha(texto));
    if (!f) return { m: '', a: '', raw: '' };
    const s = sinTildes(f);
    let r = s.match(/^([a-z]+) de ((?:19|20)\d{2})$/);
    if (r) { const i = MESES.findIndex((n) => sinTildes(n) === r[1]); if (i >= 0) return { m: String(i), a: r[2], raw: '' }; if (r[1] === 'setiembre') return { m: '8', a: r[2], raw: '' }; }
    r = s.match(/^((?:19|20)\d{2})$/);
    if (r) return { m: '', a: r[1], raw: '' };
    return { m: '', a: '', raw: f };
}
export const escribirFecha = (f) => (f.raw ? t(f.raw) : f.a ? (f.m !== '' ? `${MESES[Number(f.m)]} de ${f.a}` : String(f.a)) : '');
