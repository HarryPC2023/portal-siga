// js/cv-hoja.js — Hoja del CV Profesional: vista previa A4 (lateral y grande), foto, diseño y color, ajuste a una hoja e impresión.

import { CLAVE_AJUSTES } from './desarrollo-estado.js?v=4';
import { E } from './cv-estado.js?v=2';
import { htmlHoja, DISENOS, COLORES, disenoDe, colorDe, variablesHoja, NOTA_FOTO, NOTA_FOTO_SILUETA, NOTA_FOTO_MONOGRAMA, AVISO_HOJAS, AVISO_HOJA_VACIA, AVISO_FOTO_NO_GUARDADA, AVISO_FOTO_ERROR } from './cv-disenos.js?v=12';
import { ajustarAUnaHoja, repartirEnHojas, PARAMS_BASE } from './cv-ajuste.js?v=2';
import { ordenFinal } from './cv-orden.js?v=2';
import { $, $$, D, el, flushTodo, toast } from './cv-base.js?v=4';

// ───────────── foto del CV: solo en este dispositivo ─────────────
// La foto NO se sube a SIGA ni a la cuenta: se guarda en este navegador (localStorage), ya recortada y reducida.
// En otro dispositivo hay que subirla de nuevo. Sin foto, la vista previa muestra una silueta y el PDF sale sin ella.
const CLAVE_FOTO = 'siga:cv:foto';
let fotoMemoria = null;                                  // respaldo por si el navegador no deja guardar (modo privado, sin espacio)
const FOTO_VALIDA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export function leerFoto() {
    if (fotoMemoria) return fotoMemoria;
    try { const v = localStorage.getItem(CLAVE_FOTO); return FOTO_VALIDA.test(v || '') ? v : null; } catch (e) { return null; }
}
function guardarFoto(url) {
    fotoMemoria = url || null;
    try { if (url) localStorage.setItem(CLAVE_FOTO, url); else localStorage.removeItem(CLAVE_FOTO); return true; } catch (e) { return false; }
}

// Recorta al centro (cuadrada) y reduce a 400 px: se ve nítida en la hoja y pesa pocos KB.
function prepararFoto(archivo) {
    return new Promise((resolve, reject) => {
        if (!archivo || !/^image\//.test(archivo.type || '')) { reject(new Error('tipo')); return; }
        const url = URL.createObjectURL(archivo);
        const img = new Image();
        img.onload = () => {
            try {
                const lado = Math.min(img.naturalWidth, img.naturalHeight);
                if (!lado) throw new Error('vacia');
                const salida = Math.min(400, lado);
                const lienzo = document.createElement('canvas'); lienzo.width = salida; lienzo.height = salida;
                const ctx = lienzo.getContext('2d');
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, salida, salida);
                ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, salida, salida);
                resolve(lienzo.toDataURL('image/jpeg', 0.85));
            } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); }
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('lectura')); };
        img.src = url;
    });
}

let entradaFoto = null;
export function elegirFoto() {
    if (!entradaFoto) {
        entradaFoto = el('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-hidden': 'true', tabindex: '-1' });
        entradaFoto.addEventListener('change', async () => {
            const f = entradaFoto.files && entradaFoto.files[0];
            entradaFoto.value = '';
            if (!f) return;
            try {
                const url = await prepararFoto(f);
                if (!guardarFoto(url)) toast({ id: 'foto', texto: AVISO_FOTO_NO_GUARDADA });
            } catch (e) { toast({ id: 'foto', texto: AVISO_FOTO_ERROR }); return; }
            E.alRefrescar();
        });
        document.body.append(entradaFoto);
    }
    entradaFoto.click();
}
export function quitarFoto() { guardarFoto(null); E.alRefrescar(); }

// ───────────── diseño, color y foto elegidos ─────────────
export const ajustesCV = () => (E.cv && E.cv.ajustes) || {};
export function cambiarAjuste(cambios) { D.guardarClave(CLAVE_AJUSTES, { ...ajustesCV(), ...cambios }); E.alRefrescar(); }

// Opciones de la hoja. En pantalla, sin foto se muestra una silueta (conEjemplo); en el PDF no.
export function opcionesHoja(conEjemplo) {
    const dis = disenoDe(ajustesCV());
    const foto = leerFoto();
    // orden: el que la persona eligió (ajustes.orden) o, si no eligió, el sugerido según la experiencia registrada (js/cv-orden.js).
    // Los diseños solo lo leen: no deciden nada. El Sencillo nunca lleva foto.
    const conFoto = dis.conFoto !== false;
    return { diseno: dis.id, color: colorDe(ajustesCV(), dis), foto: conFoto ? foto : null, ejemplo: conFoto && conEjemplo && !foto, orden: ordenFinal(E.cv, ajustesCV()).orden };
}
function configurarHoja(a4, op, params) {
    a4.dataset.diseno = op.diseno;
    for (const [k, v] of Object.entries(variablesHoja(op.color, params))) a4.style.setProperty(k, v);
}

export const infoOrdenActual = () => ordenFinal(E.cv, ajustesCV());

export function panelDiseno() {
    const dis = disenoDe(ajustesCV());
    const color = colorDe(ajustesCV(), dis);
    const foto = leerFoto();
    const muestra = (id, c) => {
        const b = el('button', { type: 'button', class: 'dpc-color', 'aria-label': c.nombre, 'aria-pressed': id === color ? 'true' : 'false', title: c.nombre, onclick: () => cambiarAjuste({ color: id }) });
        b.style.setProperty('--c', c.ac);
        return b;
    };
    return el('div', { class: 'dpc-diseno' },
        el('h3', { class: 'dpc-diseno-t', text: 'Diseño de tu CV' }),
        el('div', { class: 'dpc-disenos', role: 'group', 'aria-label': 'Diseño del CV' }, DISENOS.map((d) => el('button', {
            type: 'button', class: 'dpc-diseno-op', 'aria-pressed': d.id === dis.id ? 'true' : 'false', onclick: () => cambiarAjuste({ diseno: d.id }),
        }, el('strong', { text: d.nombre }), el('span', { text: d.descripcion })))),
        el('div', { class: 'dpc-fila-op' },
            el('span', { class: 'dpc-fila-et', text: 'Color' }),
            el('div', { class: 'dpc-colores', role: 'group', 'aria-label': 'Color de acento' }, Object.entries(COLORES).map(([id, c]) => muestra(id, c)))),
        el('div', { class: 'dpc-fila-op' },
            el('span', { class: 'dpc-fila-et', text: 'Foto' }),
            el('div', { class: 'dpc-foto-acc' },
                el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: foto ? 'Cambiar foto' : 'Subir foto', onclick: elegirFoto }),
                foto ? el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Quitar foto', onclick: quitarFoto }) : null)),
        el('p', { class: 'dp-suave', text: foto ? NOTA_FOTO : (dis.id === 'creativo' ? NOTA_FOTO_MONOGRAMA : NOTA_FOTO_SILUETA) }),
        el('p', { class: 'dp-suave', text: dis.nota }));
}

// ───────────── hoja A4: vista previa lateral, vista previa grande, medición e impresión ─────────────
export function pintarHojas() {
    medirAjuste();                                         // primero se mide: de ahí sale cuánto se compacta
    const op = opcionesHoja(true);
    const html = htmlHoja(E.cv, op);
    for (const a4 of $$('.dp-a4')) {
        if (a4.closest('#dpHojaImpresion') || a4.closest('#dpMedida')) continue;
        configurarHoja(a4, op, ajusteActual.params);
        $('.dp-a4-in', a4).innerHTML = html;
        // Si el CV pasa de una hoja, la vista previa crece y una línea punteada marca dónde empieza la hoja siguiente.
        a4.classList.toggle('dp-a4-varias', ajusteActual.hojas > 1);
        a4.style.setProperty('--cv-corte', `${ajusteActual.corteMm}mm`);
    }
    $$('[data-nota-diseno]').forEach((n) => { n.textContent = disenoDe(ajustesCV()).nota; });
    escalar();
}

export function escalar() {
    for (const wrap of $$('.dp-a4-wrap')) {
        const a4 = $('.dp-a4', wrap);
        if (!a4 || !wrap.clientWidth) continue;
        const s = wrap.clientWidth / a4.offsetWidth;
        a4.style.transform = `scale(${s})`;
        wrap.style.height = `${Math.ceil(a4.offsetHeight * s)}px`;
    }
}

// Alto útil (mm) de la primera hoja y de las siguientes cuando el CV pasa de una hoja (cada hoja lleva su margen arriba y abajo).
const HOJAS_MM = { profesional: [283, 269], sencillo: [283, 269], moderno: [283, 269], creativo: [290, 283] };
export let ajusteActual = { pct: 0, cabe: true, params: { ...PARAMS_BASE }, diseno: 'profesional', hojas: 1, casiVacia: false, corteMm: 283 };
function medirAjuste() {
    const medida = $('#dpMedida'); const sonda = $('#dpSonda');
    if (!medida || !sonda) return;
    const op = opcionesHoja(true);
    const a4 = $('.dp-a4', medida); const dentro = $('.dp-a4-in', a4);
    configurarHoja(a4, op, PARAMS_BASE);
    dentro.innerHTML = htmlHoja(E.cv, op);
    // Alto útil para que entre en UNA hoja: Moderno usa la hoja entera (297 mm); Creativo, un milímetro menos (evita una segunda hoja en blanco);
    // Clásico y Sencillo dejan 14 mm de margen abajo.
    sonda.style.height = op.diseno === 'moderno' ? '297mm' : op.diseno === 'creativo' ? '296mm' : 'calc(297mm - 14mm)';
    const res = ajustarAUnaHoja({ a4, dentro, disponible: sonda.offsetHeight });
    // Si no entra en una hoja, se reparte en hojas (con el margen de cada una) para saber cuántas son y cuánto queda en la última.
    let reparto = { hojas: 1, lineasUltima: 0, casiVacia: false };
    const [mm1, mmN] = HOJAS_MM[op.diseno] || HOJAS_MM.profesional;
    if (!res.cabe) {
        sonda.style.height = '100mm';
        const pxMm = sonda.offsetHeight / 100;
        reparto = repartirEnHojas({ dentro, primera: mm1 * pxMm, siguiente: mmN * pxMm, resto: op.diseno === 'creativo' ? 5 * pxMm : 0 });
    }
    ajusteActual = { ...res, diseno: op.diseno, hojas: reparto.hojas, casiVacia: reparto.casiVacia, corteMm: mm1 };
    // Mientras cabe en una hoja no se muestra nada. Si ocupa más, se informa sin juzgar: no es un error. Y solo si la última hoja casi no
    // tiene texto se sugiere, sin cambiar nada solo, revisar la distribución.
    $$('[data-ajuste]').forEach((n) => {
        const hojas = ajusteActual.hojas;
        if (hojas <= 1) { n.className = ''; n.replaceChildren(); return; }
        n.className = 'dp-ajuste dp-ajuste-info';
        n.replaceChildren(
            el('strong', { text: `Tu CV ocupa ${hojas} hojas. ` }),
            ajusteActual.casiVacia ? AVISO_HOJA_VACIA : AVISO_HOJAS);
    });
}

// El navegador usa el título de la página como nombre del PDF. Se cambia solo mientras se imprime y luego se restaura.
let tituloOriginal = null;
function nombreArchivoCV(nombre) {
    const limpio = String(nombre || '')
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')      // caracteres que los sistemas de archivos no admiten
        .replace(/\s+/g, ' ').trim().slice(0, 60)
        .replace(/[. ]+$/, '');                           // Windows no admite puntos ni espacios al final
    return limpio ? `CV - ${limpio}` : 'CV';
}

export function imprimir() {
    flushTodo();
    E.cv = D.leerCV();
    medirAjuste();                                        // con los datos recién leídos
    if (tituloOriginal === null) tituloOriginal = document.title;
    document.title = nombreArchivoCV((E.cv.datos || {}).nombre);
    const op = opcionesHoja(false);                       // sin foto, la silueta NO sale en el PDF
    const interior = `<div class="dp-a4-in">${htmlHoja(E.cv, op)}</div>`;
    // Una tabla con cabecera y pie vacíos que se repiten en cada hoja = margen arriba y abajo también en la segunda hoja.
    // Clásico y Sencillo siempre la llevan. Moderno y Creativo, solo si pasan de una hoja: si caben en una, se imprimen como siempre (hoja entera).
    const variasHojas = !ajusteActual.cabe;
    const conMargenes = op.diseno === 'profesional' || op.diseno === 'sencillo' || variasHojas;
    const cuerpo = conMargenes
        ? `<table class="cv-tabla"><thead><tr><td><div class="cv-esp"></div></td></tr></thead><tbody><tr><td>${interior}</td></tr></tbody><tfoot><tr><td><div class="cv-esp"></div></td></tr></tfoot></table>`
        : interior;
    const hoja = el('div', { class: 'dp-a4 dp-impresion' });
    configurarHoja(hoja, op, ajusteActual.params);
    if (variasHojas) hoja.classList.add('dp-varias');
    hoja.innerHTML = cuerpo;
    $('#dpHojaImpresion').replaceChildren(hoja);
    window.print();
}
window.addEventListener('afterprint', () => {
    const h = $('#dpHojaImpresion'); if (h) h.innerHTML = '';
    if (tituloOriginal !== null) { document.title = tituloOriginal; tituloOriginal = null; }
});

