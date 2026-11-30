// js/entrevista-estado.js — Lo que guarda «Prepárate para tu Entrevista» en la cuenta del alumno, sobre SigaEstado.
//
// No crea tablas: usa el módulo «desarrollo» de SigaEstado (una fila por elemento, sincronizada entre PC y celular).
// Se recibe `estado` (SigaEstado) por parámetro para poder probar este archivo sin la nube.
//
// Claves nuevas del módulo «desarrollo»:
//   entrevista:respuesta:<id de la pregunta> → { ideas: [{ t, d }], actualizado }
//       t = título breve de la idea (hasta 80 caracteres), d = detalle opcional (hasta 300); como máximo MAX_IDEAS ideas.
//
// IMPORTANTE: aquí solo va TEXTO. Las grabaciones de la entrevista grabada NUNCA se guardan en SigaEstado
// (se sincroniza con la nube): viven en memoria durante la sesión y, si el alumno lo decide, en IndexedDB de su dispositivo.

export const MODULO = 'desarrollo';
export const PREFIJO_RESPUESTA = 'entrevista:respuesta:';
export const MAX_IDEAS = 4;
export const MAX_TITULO = 80;
export const MAX_DETALLE = 300;

const t = (v) => (typeof v === 'string' ? v.trim() : '');

// Deja solo ideas con contenido, recorta a los máximos y respeta el tope. No inventa ni completa nada.
export function limpiarIdeas(ideas, max = MAX_IDEAS) {
    return (Array.isArray(ideas) ? ideas : [])
        .map((i) => ({ t: t(i && i.t).slice(0, MAX_TITULO), d: t(i && i.d).slice(0, MAX_DETALLE) }))
        .filter((i) => i.t || i.d)
        .slice(0, max);
}

export function crearEntrevistaEstado(estado) {
    const clave = (id) => PREFIJO_RESPUESTA + id;

    function leerIdeas(id) {
        const v = estado.leer(MODULO, clave(id));
        return v && typeof v === 'object' ? limpiarIdeas(v.ideas) : [];
    }

    // Guarda las ideas de una pregunta. Si no queda ninguna con contenido, borra la fila (la pregunta vuelve a «Sin empezar»).
    function guardarIdeas(id, ideas) {
        const limpias = limpiarIdeas(ideas);
        try {
            if (limpias.length) estado.guardar(MODULO, clave(id), { ideas: limpias, actualizado: Date.now() });
            else estado.borrar(MODULO, clave(id));
            return { ok: true, ideas: limpias };
        } catch (e) {
            console.error('entrevista: no se pudo guardar', id, e);
            return { ok: false, ideas: limpias };
        }
    }

    // Cuántas ideas guardó el alumno por pregunta: Map(id → cantidad). Sirve para el estado de cada tarjeta.
    function resumen() {
        const m = new Map();
        for (const { clave: c, valor } of estado.listar(MODULO, PREFIJO_RESPUESTA)) {
            const n = valor && typeof valor === 'object' ? limpiarIdeas(valor.ideas).length : 0;
            if (n) m.set(c.slice(PREFIJO_RESPUESTA.length), n);
        }
        return m;
    }

    // Avisos de cambios que llegan de OTRO dispositivo u otra pestaña (los propios se ignoran).
    function alCambiar(fn) {
        return estado.alCambiar(MODULO, null, (ev) => {
            if (ev.origen !== 'local' && String(ev.clave || '').startsWith(PREFIJO_RESPUESTA)) fn(ev);
        });
    }

    return { leerIdeas, guardarIdeas, resumen, alCambiar };
}
