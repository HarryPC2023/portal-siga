// js/cv-orden.js — Orden sugerido del CV y etiquetas según los meses de experiencia que la persona registró en su CV.
//
// Pieza PURA (sin pantalla): recibe los datos del CV y la fecha de hoy y devuelve el orden de las secciones del CV impreso y las etiquetas
// de Proyectos y Experiencia. Nunca clasifica a la persona: son reglas de presentación y ninguna pantalla muestra los meses ni los rangos.
//
// Reglas de conteo (decididas con Harry el 16 dic 2026):
//   · Cuenta una experiencia que va en el CV (enCV distinto de false), con puesto, descripción («qué hiciste») y fechas con mes y año.
//     La organización es opcional. No se intenta saber si la experiencia «se relaciona» con la carrera: eso lo decide la persona al incluirla.
//   · Si falta el mes en alguna fecha, la experiencia se imprime igual pero no suma meses (SIGA no puede medir su duración con certeza).
//   · Una experiencia vigente («Actualmente aquí») cuenta hasta el mes actual. Una fecha de fin futura cuenta solo hasta hoy.
//   · Los meses se cuentan una sola vez aunque dos experiencias se solapen (se cuentan los meses de calendario cubiertos).
//   · Los meses son inclusivos: enero–diciembre de un mismo año son 12; un solo mes es 1.
//
// Orden del CV impreso (los tres diseños lo aceptan en opciones.orden):
//   menos de 12 meses → Formación antes de Experiencia · desde 12 → Experiencia antes de Formación · desde 36 → Certificaciones antes de Proyectos.
//   Excepción (25 dic 2026): con un estudio «En curso», Formación va primero; desde 12 meses, Experiencia sube encima de Proyectos.
import { normalizarFecha } from './desarrollo-redaccion.js?v=5';
import { estudiosDe } from './cv-estudios.js?v=1';

// Los dos umbrales viven aquí: cambiarlos es cambiar una línea.
export const MESES_EXPERIENCIA_ANTES = 12;          // desde aquí Experiencia va antes que Formación
export const MESES_CERTIFICACIONES_ANTES = 36;      // desde aquí Certificaciones va antes que Proyectos

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const t = (v) => (typeof v === 'string' ? v.trim() : '');
const sinTildes = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// «marzo de 2024» → 2024*12 + 2. Un año suelto, un texto raro o vacío → null (no se puede medir).
export function mesDeFecha(texto) {
    const f = sinTildes(normalizarFecha(texto)).trim();
    const r = f.match(/^([a-z]+) de ((?:19|20)\d{2})$/);
    if (!r) return null;
    const i = r[1] === 'setiembre' ? 8 : MESES.findIndex((n) => sinTildes(n) === r[1]);
    return i >= 0 ? Number(r[2]) * 12 + i : null;
}

// ¿Esta experiencia tiene los datos mínimos y va en el CV? (Sin esto ni siquiera se intenta medir.)
export const experienciaCuenta = (e) => !!e && e.enCV !== false && !!t(e.puesto) && !!t(e.queHiciste);

// Meses de calendario que cubre una experiencia: [primero, último] (inclusivos) o null si no se puede medir.
export function intervaloDe(e, hoy = new Date()) {
    if (!experienciaCuenta(e)) return null;
    const actual = hoy.getFullYear() * 12 + hoy.getMonth();
    const ini = mesDeFecha(e.desde);
    if (ini === null || ini > actual) return null;
    let fin;
    if (e.sigue) fin = actual;
    else {
        fin = mesDeFecha(e.hasta);
        if (fin === null || fin < ini) return null;
        if (fin > actual) fin = actual;
    }
    return [ini, fin];
}

// Meses acumulados sin duplicar, y cuántas experiencias del CV no se pudieron medir (para un aviso suave, nunca obligatorio).
export function mesesAcumulados(experiencias, hoy = new Date()) {
    const lista = (Array.isArray(experiencias) ? experiencias : []).filter(experienciaCuenta);
    const tramos = lista.map((e) => intervaloDe(e, hoy)).filter(Boolean).sort((a, b) => a[0] - b[0]);
    let meses = 0, ini = null, fin = null;
    for (const [a, b] of tramos) {
        if (ini === null) { ini = a; fin = b; continue; }
        if (a <= fin) { fin = Math.max(fin, b); continue; }      // se solapa: se une al tramo actual
        meses += fin - ini + 1; ini = a; fin = b;
    }
    if (ini !== null) meses += fin - ini + 1;
    return { meses, sinMedir: lista.length - tramos.length };
}

const ORDEN_BASE = ['perfil', 'formacion', 'proyectos', 'experiencia', 'certificaciones', 'habilidades', 'idiomas'];
const ORDEN_CON_EXPERIENCIA = ['perfil', 'experiencia', 'formacion', 'proyectos', 'certificaciones', 'habilidades', 'idiomas'];
const ORDEN_LARGO = ['perfil', 'experiencia', 'formacion', 'certificaciones', 'proyectos', 'habilidades', 'idiomas'];

// 1, 2 o 3: solo es una pieza interna de cálculo; nada lo muestra ni lo guarda.
export const nivelDe = (meses) => (meses >= MESES_CERTIFICACIONES_ANTES ? 3 : meses >= MESES_EXPERIENCIA_ANTES ? 2 : 1);
export function ordenSugerido(meses, enCurso = false) {
    const orden = (nivelDe(meses) === 3 ? ORDEN_LARGO : nivelDe(meses) === 2 ? ORDEN_CON_EXPERIENCIA : ORDEN_BASE).slice();
    if (!enCurso || nivelDe(meses) === 1) return orden;
    const resto = orden.filter((k) => k !== 'formacion');
    resto.splice(resto.indexOf('experiencia'), 0, 'formacion');
    return resto;
}

// Todo lo que las pantallas necesitan saber, de una vez. cv = el CV guardado (usa cv.experiencias).
export function infoOrden(cv, hoy = new Date()) {
    const { meses, sinMedir } = mesesAcumulados((cv || {}).experiencias, hoy);
    const conExperiencia = nivelDe(meses) >= 2;
    const enCurso = estudiosDe((cv || {}).formacion).some((e) => e.situacion === 'curso');
    return {
        meses, sinMedir, enCurso, nivel: nivelDe(meses),
        orden: ordenSugerido(meses, enCurso),
        etiquetas: { proyectos: conExperiencia ? 'Opcional' : 'Recomendado', experiencia: conExperiencia ? 'Recomendado' : 'Opcional' },
        experienciaPrimero: conExperiencia,
    };
}

// ───────────── orden elegido por la persona ─────────────
// El orden manual se guarda en los ajustes del CV (ajustes.orden) y manda sobre el sugerido. Solo vale si trae las siete secciones, cada una una vez:
// cualquier otra cosa (lista incompleta, repetida o con claves ajenas) se ignora y se vuelve al orden sugerido.
export const SECCIONES_ORDEN = ORDEN_BASE.slice();
export function ordenManualDe(ajustes) {
    const o = ajustes && ajustes.orden;
    const valido = Array.isArray(o) && o.length === ORDEN_BASE.length && ORDEN_BASE.every((k) => o.includes(k));
    return valido ? o.slice() : null;
}

// Lo que la hoja imprime: el orden manual si lo hay; si no, el sugerido. «sugerido» siempre se recalcula con los datos de hoy.
export function ordenFinal(cv, ajustes, hoy = new Date()) {
    const info = infoOrden(cv, hoy);
    const manual = ordenManualDe(ajustes);
    return { ...info, sugerido: info.orden, orden: manual || info.orden, manual: !!manual };
}
