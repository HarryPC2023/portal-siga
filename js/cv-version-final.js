// js/cv-version-final.js — Pantalla «Versión final» del CV Profesional: la hoja A4 a la izquierda y, a la derecha, el diseño, el color, la foto, el orden
// de las secciones y el botón para guardar el PDF. Pieza independiente: no escribe datos del CV; solo cambia los ajustes (diseño, color, orden) mediante
// cambiarAjuste y pide la foto con los ayudantes de cv-hoja.js. La hoja la pinta pintarHojas() (cv-hoja.js) en el .dp-a4 que esta pantalla trae.
import { E } from './cv-estado.js?v=2';
import { $, el } from './cv-base.js?v=5';
import * as C from './desarrollo-contenido.js?v=16';
import { DISENOS, COLORES, disenoDe, colorDe, NOTA_FOTO, NOTA_SIN_FOTO, CONSEJO_IMPRIMIR } from './cv-disenos.js?v=15';
import { ajustesCV, cambiarAjuste, elegirFoto, quitarFoto, leerFoto, imprimir, motivoNoImprimir, infoOrdenActual } from './cv-hoja.js?v=13';

const NOMBRE_SECCION = {
    perfil: 'Perfil profesional', formacion: 'Formación académica', proyectos: 'Proyectos', experiencia: 'Experiencia',
    certificaciones: 'Certificaciones', habilidades: 'Habilidades', idiomas: 'Idiomas',
};
// Estado de los desplegables: se conserva al repintar los controles (cada cambio de diseño o color los repinta).
const abiertos = new Set();

function desplegable(id, clase, titulo, ...contenido) {
    const d = el('details', { class: `dvf-det ${clase}`, open: abiertos.has(id) ? true : null }, el('summary', { text: titulo }), el('div', { class: 'dvf-det-c' }, ...contenido));
    d.addEventListener('toggle', () => { if (d.open) abiertos.add(id); else abiertos.delete(id); });
    return d;
}

function bloqueDiseno(dis) {
    return el('div', { class: 'dvf-bloque' },
        el('h3', { class: 'dvf-h3', text: 'Diseño' }),
        el('div', { class: 'dvf-disenos', role: 'group', 'aria-label': 'Diseño del CV' }, DISENOS.map((d) => el('button', {
            type: 'button', class: 'dvf-dis', 'aria-pressed': d.id === dis.id ? 'true' : 'false', text: d.nombre, onclick: () => cambiarAjuste({ diseno: d.id }),
        }))),
        el('p', { class: 'dvf-txt', text: dis.descripcion }),
        el('p', { class: 'dvf-txt dvf-suave', text: dis.nota }));
}

function bloqueColor(dis) {
    const color = colorDe(ajustesCV(), dis);
    return el('div', { class: 'dvf-bloque' },
        el('h3', { class: 'dvf-h3', text: 'Color' }),
        el('div', { class: 'dvf-colores', role: 'group', 'aria-label': 'Color de acento' }, Object.entries(COLORES).map(([id, c]) => {
            const b = el('button', { type: 'button', class: 'dvf-color', 'aria-label': c.nombre, title: c.nombre, 'aria-pressed': id === color ? 'true' : 'false', onclick: () => cambiarAjuste({ color: id }) });
            b.style.setProperty('--c', c.ac);
            return b;
        })));
}

function bloqueFoto(dis) {
    const foto = leerFoto();
    return el('div', { class: 'dvf-bloque' },
        el('h3', { class: 'dvf-h3', text: 'Foto' }),
        el('div', { class: 'dvf-fila' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: foto ? 'Cambiar foto' : 'Subir foto', onclick: elegirFoto }),
            foto ? el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Quitar foto', onclick: quitarFoto }) : null),
        el('p', { class: 'dvf-txt dvf-suave', text: foto ? NOTA_FOTO : dis.id === 'sencillo' ? C.VF_SIN_FOTO : NOTA_SIN_FOTO }));
}

// Orden: el mensaje dice de dónde sale el orden actual (nunca muestra meses ni niveles). «Cambiar el orden» abre una lista con ↑ y ↓.
function bloqueOrden() {
    const info = infoOrdenActual();
    const mover = (i, d) => {
        const nuevo = info.orden.slice();
        const j = i + d;
        if (j < 0 || j >= nuevo.length) return;
        [nuevo[i], nuevo[j]] = [nuevo[j], nuevo[i]];
        cambiarAjuste({ orden: nuevo });
    };
    const msg = info.manual ? C.VF_ORDEN_MANUAL : info.nivel >= 3 ? (info.enCurso ? C.VF_ORDEN_CURSO_3 : C.VF_ORDEN_AUTO_3) : info.nivel >= 2 ? (info.enCurso ? C.VF_ORDEN_CURSO : C.VF_ORDEN_AUTO) : '';
    const lista = el('ol', { class: 'dvf-orden' }, info.orden.map((k, i) => el('li', {},
        el('span', { text: NOMBRE_SECCION[k] || k }),
        el('span', { class: 'dvf-mov' },
            el('button', { type: 'button', class: 'dvf-flecha', 'aria-label': `Subir ${NOMBRE_SECCION[k] || k}`, text: '↑', disabled: i === 0, onclick: () => mover(i, -1) }),
            el('button', { type: 'button', class: 'dvf-flecha', 'aria-label': `Bajar ${NOMBRE_SECCION[k] || k}`, text: '↓', disabled: i === info.orden.length - 1, onclick: () => mover(i, 1) })))));
    return el('div', { class: 'dvf-bloque' },
        el('h3', { class: 'dvf-h3', text: 'Orden de las secciones' }),
        msg ? el('p', { class: 'dvf-txt dvf-ok', text: msg }) : null,
        !info.manual && info.sinMedir > 0 ? el('p', { class: 'dvf-txt dvf-suave', text: C.VF_ORDEN_SIN_MEDIR }) : null,
        desplegable('orden', 'dvf-det-orden', 'Cambiar el orden', lista,
            info.manual ? el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Volver al sugerido', onclick: () => cambiarAjuste({ orden: null }) }) : null));
}

function bloqueAyudas() {
    return el('div', { class: 'dvf-ayudas' },
        desplegable('pdf', 'dvf-det-pdf', C.VF_AYUDA_PDF_TITULO,
            el('p', { class: 'dvf-txt', text: C.AYUDA_PDF_INTRO }),
            el('ol', { class: 'dvf-pasos' }, C.AYUDA_PDF_PASOS.map((t) => el('li', { text: t })))),
        desplegable('lector', 'dvf-det-lector', C.VF_COMPRUEBA_TITULO,
            el('ol', { class: 'dvf-pasos' }, C.VF_COMPRUEBA.map((t) => el('li', { text: t })))));
}

// Repinta solo la columna de controles; la hoja no se toca (la repinta pintarHojas).
export function pintarVersionFinal(raiz) {
    const col = raiz && $('[data-vf-controles]', raiz);
    if (!col) return;
    const dis = disenoDe(ajustesCV());
    const falta = motivoNoImprimir();
    const bImprimir = el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir });
    if (falta) { bImprimir.disabled = true; bImprimir.setAttribute('aria-describedby', 'dvfFalta'); }
    col.replaceChildren(
        bloqueDiseno(dis), bloqueColor(dis), bloqueFoto(dis), bloqueOrden(),
        el('p', { class: 'dvf-aviso', 'data-ajuste': '' }),                       // lo llena medirAjuste(): solo si el CV se pasa de una hoja
        el('div', { class: 'dvf-guia' },
            el('b', { text: 'Antes de enviar tu CV' }),
            el('p', { text: 'Lee la guía de filtros digitales, punto por punto. Tómate tu tiempo: es importante.' }),
            el('a', { href: 'cv-filtros.html', text: 'Leer la guía →' })),
        el('div', { class: 'dvf-acciones' },
            bImprimir,
            el('button', { type: 'button', class: 'dp-btn', text: 'Ver mi CV más grande', onclick: () => E.alAbrirPrevia() }),
            falta ? el('p', { class: 'dvf-txt dvf-falta', id: 'dvfFalta', text: falta }) : null),
        el('p', { class: 'dvf-txt dvf-suave', text: CONSEJO_IMPRIMIR }),
        bloqueAyudas());
}

export function pantallaVersionFinal({ alHub }) {
    const raiz = el('div', { class: 'dvf-pantalla', 'data-versionfinal': '' },
        el('button', { type: 'button', class: 'dpp-volver dvf-volver', text: '← Mis secciones', onclick: () => alHub() }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo dvf-titulo', text: C.VF_TITULO }),
        el('p', { class: 'dvf-sub', text: C.VF_SUB }),
        el('div', { class: 'dvf-mesa' },
            el('div', { class: 'dvf-hoja' }, el('div', { class: 'dp-a4-wrap' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' })))),
            el('div', { class: 'dvf-controles', 'data-vf-controles': '' })));
    pintarVersionFinal(raiz);
    return raiz;
}
