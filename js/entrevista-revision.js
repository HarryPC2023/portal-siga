// js/entrevista-revision.js — Reglas puras del control editorial de «Prepárate para tu Entrevista».
//
// Sin acceso a Supabase ni al DOM: se pueden probar en Node. El ESTADO de cada ficha (vigente, sin revisar, vencida)
// lo calcula la base de datos (vista entrevista_control_estado) en hora de Lima; aquí solo hay lo que la pantalla necesita
// para validar lo que escribes antes de enviarlo, y para filtrar y contar lo que la base ya calculó.

export const MOTIVOS = [
    { id: 'vigente-verificado', texto: 'Verifiqué que sigue vigente' },
    { id: 'recomendaciones-actualizadas', texto: 'Actualicé las recomendaciones' },
    { id: 'informacion-corregida', texto: 'Corregí información' },
    { id: 'fuentes-revisadas', texto: 'Revisé las fuentes' },
];

export const ESTADOS = {
    vigente: { texto: 'Vigente', clase: 'ent-vigente' },
    sin_revisar: { texto: 'Sin revisar', clase: 'ent-sin' },
    vencida: { texto: 'Revisión vencida', clase: 'ent-vencida' },
    no_aplica: { texto: 'No aplica', clase: 'ent-na' },
};

export const TEXTO_EXTRAORDINARIA = 'Revisión extraordinaria solicitada';

// Mismas reglas que private.entrevista_fuentes_validas en la base: la base es la que manda,
// esto solo avisa antes y con palabras claras. No intenta reconocer fuentes buenas: evita las vagas y nada más.
const FUENTES_VAGAS = ['internet', 'google', 'web', 'wikipedia', 'chatgpt', 'ia', 'claude', 'buscador', 'pagina web', 'página web'];
export const FUENTE_MIN = 8;
export const FUENTE_MAX = 500;

export function textoAFuentes(texto) {
    return String(texto ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

export function validarFuentes(lista) {
    const fuentes = (Array.isArray(lista) ? lista : []).map((f) => String(f ?? '').trim());
    const errores = [];
    if (!fuentes.length) {
        errores.push('Escribe al menos una fuente identificable (una por línea).');
        return { ok: false, errores, fuentes };
    }
    for (const f of fuentes) {
        const corta = f.length > 40 ? f.slice(0, 40) + '…' : f;
        if (FUENTES_VAGAS.includes(f.toLowerCase())) {
            errores.push(`«${corta}» es demasiado vaga: indica el documento, la norma o la página, y cuándo la consultaste.`);
        } else if (f.length < FUENTE_MIN) {
            errores.push(`«${corta}» es muy corta: usa al menos ${FUENTE_MIN} caracteres para que se pueda identificar.`);
        } else if (f.length > FUENTE_MAX) {
            errores.push(`Una fuente pasa de ${FUENTE_MAX} caracteres: acórtala.`);
        }
    }
    return { ok: errores.length === 0, errores, fuentes };
}

export function motivoValido(id) {
    return MOTIVOS.some((m) => m.id === id);
}

export function textoMotivo(id) {
    const m = MOTIVOS.find((x) => x.id === id);
    return m ? m.texto : '';
}

// «2026-11-30» (columna date) → «30 nov 2026». Se arma a mano para que la zona horaria del navegador no mueva el día.
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export function fechaCorta(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
    if (!m) return '';
    return `${Number(m[3])} ${MESES[Number(m[2]) - 1]} ${m[1]}`;
}

// ── Lo que la pantalla hace con las filas de la vista ───────────────────────
export function esPendiente(f) {
    return !!f.pendiente;
}

export function filtrarFilas(filas, filtro) {
    if (filtro === 'pendiente') return filas.filter(esPendiente);
    if (filtro === 'vigente') return filas.filter((f) => f.estado_revision === 'vigente');
    return filas.slice();
}

export function contarFiltros(filas) {
    return {
        pendiente: filas.filter(esPendiente).length,
        vigente: filas.filter((f) => f.estado_revision === 'vigente').length,
        todas: filas.length,
    };
}

export function extraordinarias(filas) {
    return filas.filter((f) => f.revision_extraordinaria);
}

// Aviso de arriba: amarillo si hay algo que revisar, verde si todo está al día.
// Solo cuentan las fichas con control: las «No aplica» nunca están pendientes.
export function resumenAviso(filas) {
    const pend = filas.filter(esPendiente);
    if (!pend.length) {
        const conControl = filas.filter((f) => f.tiene_control).length;
        return { tipo: 'verde', texto: conControl ? 'Todo al día: ninguna ficha espera revisión.' : 'Ninguna ficha tiene control de revisión todavía.' };
    }
    const nombres = pend.map((f) => f.pregunta).join(' · ');
    const extra = extraordinarias(pend).length;
    const plural = pend.length === 1 ? 'ficha espera' : 'fichas esperan';
    const sufijo = extra ? ` (${extra} con revisión extraordinaria solicitada)` : '';
    return { tipo: 'amarillo', texto: `${pend.length} ${plural} revisión${sufijo}: ${nombres}.` };
}
