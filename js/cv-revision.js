// js/cv-revision.js — Revisión del CV Profesional: semáforo por sección, descarga del PDF, diseño y zona de borrado.

import { evaluarCV } from './desarrollo-reglas.js?v=3';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { disenoDe } from './cv-disenos.js?v=5';
import { el } from './cv-base.js?v=3';
import { ajusteActual, ajustesCV, cambiarAjuste, imprimir, panelDiseno } from './cv-hoja.js?v=2';
import { zonaBorrarTodo } from './cv-borrado.js?v=2';

// ───────────── revisión con semáforo ─────────────
const ROTULO_ESTADO = { rojo: 'Rojo', ambar: 'Ámbar', verde: 'Verde', gris: 'Gris' };
const PASO_DE_SECCION = Object.fromEntries(C.PASOS.map((p, i) => [p.id, i]));   // se calcula: reordenar o añadir pasos no rompe el «Ir al paso»

export function pasoRevision() {
    const cont = el('div', { class: 'dp-revision', 'data-revision': '' });
    pintarRevision(cont);
    return cont;
}

// Qué desplegables de Ayuda están abiertos: la pantalla se repinta con cada cambio y no debe cerrarlos.
const ayudasAbiertas = new Set();
function desplegable(id, titulo, ...contenido) {
    const d = el('details', { class: 'dpc-det dpc-ayuda', open: ayudasAbiertas.has(id) ? true : null }, el('summary', { text: titulo }), ...contenido);
    d.addEventListener('toggle', () => { if (d.open) ayudasAbiertas.add(id); else ayudasAbiertas.delete(id); });
    return d;
}
export function ayudaPdf() {
    return desplegable('pdf', C.AYUDA_PDF_TITULO,
        el('p', { class: 'dp-suave', text: C.AYUDA_PDF_INTRO }),
        el('ol', { class: 'dpc-pasos-pdf' }, C.AYUDA_PDF_PASOS.map((t) => el('li', { text: t }))));
}

export function pintarRevision(cont) {
    const r = evaluarCV(E.cv);
    const resumen = C.resumenSemaforo(r.resumen || {});
    const noCabe = !ajusteActual.cabe && disenoDe(ajustesCV()).unaHoja;
    cont.replaceChildren(...[
        // 1 · Resultado
        el('div', { class: 'dp-leyenda' }, C.LEYENDA.map((l) => el('span', { class: 'dp-leyenda-item' }, el('span', { class: `dp-punto dp-${l.estado}` }), el('b', { text: l.nombre + ': ' }), l.texto))),
        ...r.secciones.map((s) => el('div', { class: `dp-fila dp-fila-${s.estado}` },
            el('span', { class: `dp-punto dp-${s.estado}`, 'aria-hidden': 'true' }),
            el('div', { class: 'dp-fila-texto' }, el('strong', {}, s.nombre, el('span', { class: 'dp-solo-lector', text: ` (${ROTULO_ESTADO[s.estado]})` })), el('span', { text: s.mensaje })),
            el('button', { type: 'button', class: 'dp-btn-texto', text: 'Ir al paso', onclick: () => E.alIrAPaso(PASO_DE_SECCION[s.id]) }))),
        resumen ? el('p', { class: 'dpc-resumen-sem', text: resumen }) : null,
        // 2 · Decisión
        panelDiseno(),
        noCabe ? el('div', { class: 'dp-ajuste dp-ajuste-largo dpc-no-cabe', role: 'status' },
            el('span', { text: C.AVISO_NO_CABE }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: C.CAMBIAR_A_PROFESIONAL, onclick: () => cambiarAjuste({ diseno: 'profesional' }) })) : null,
        el('div', { class: 'dp-acciones' },
            el('button', { type: 'button', class: 'dp-btn', text: 'Ver mi CV', onclick: () => E.alAbrirPrevia() }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
        // 3 · Tranquilidad
        el('p', { class: 'dp-suave dpc-tranquilo', text: C.NOTA_DESCARGA }),
        // 4 · Ayuda
        el('div', { class: 'dpc-ayudas' },
            desplegable('semaforo', C.SEMAFORO_TITULO, el('p', { class: 'dp-suave' }, el('strong', { text: C.AVISO_SEMAFORO_TITULO + '. ' }), C.AVISO_SEMAFORO)),
            ayudaPdf(),
            desplegable('paginas', C.PAGINAS_TITULO, el('p', { class: 'dp-suave', text: C.CONSEJO_PROFESIONAL }))),
        // 5 · Inspiración
        el('p', { class: 'dpc-portafolio', text: C.CONSEJO_PORTAFOLIO }),
        // 6 · Empezar de cero
        zonaBorrarTodo()].filter(Boolean));
}
