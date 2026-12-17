// js/cv-ayuda-pdf.js — Desplegable «Cómo guardar tu CV en PDF» de la vista previa. Antes vivía en cv-revision.js.
// Recuerda si está abierto: la vista previa se repinta con cada cambio y no debe cerrarlo.
import * as C from './desarrollo-contenido.js?v=15';
import { el } from './cv-base.js?v=4';

let abierta = false;
export function ayudaPdf() {
    const d = el('details', { class: 'dpc-det dpc-ayuda', open: abierta ? true : null }, el('summary', { text: C.AYUDA_PDF_TITULO }),
        el('p', { class: 'dp-suave', text: C.AYUDA_PDF_INTRO }),
        el('ol', { class: 'dpc-pasos-pdf' }, C.AYUDA_PDF_PASOS.map((t) => el('li', { text: t }))));
    d.addEventListener('toggle', () => { abierta = d.open; });
    return d;
}
