// js/cv-revision.js — Pantalla «Revisión» del CV Profesional: un rompecabezas de siete piezas, una por sección.
// La pantalla le señala a la persona la información que falta y algunos detalles que SIGA puede comprobar (js/cv-comprobaciones.js).
// No modifica lo escrito, no califica el CV ni a la persona y no tiene contadores. El estado se lee en el texto de cada pieza.
// Piezas de punta semicircular, con una rendija mínima, relleno suave y borde delgado de color; la pieza elegida solo cambia de relleno.
// El director (cv-profesional.js) la dibuja en #dpPantalla; el PDF, el diseño y el borrado viven en «Versión final» y en «Mis secciones».
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=15';
import { D, el } from './cv-base.js?v=5';
import { CLAVE_AJUSTES, CLAVE_DATOS } from './desarrollo-estado.js?v=5';
import { gruposDesde, aplanarHerramientas } from './desarrollo-redaccion.js?v=5';
import { revisarCV, ETIQUETAS } from './cv-comprobaciones.js?v=2';

const NEON = { datos: '#FF9500', perfil: '#00B8FF', formacion: '#00D95F', proyectos: '#B14DFF', experiencia: '#FF4F7B', certificaciones: '#F5C400', habilidades: '#00C9B7' };
const CORTO = { datos: 'Datos básicos', perfil: 'Perfil', formacion: 'Formación', proyectos: 'Proyectos', experiencia: 'Experiencia', certificaciones: 'Certificaciones', habilidades: 'Habilidades' };
const TEXTO = { falta: 'Falta información', detalle: 'Hay detalles', ok: 'Sin observaciones', opc: 'Opcional' };
const ICONO = { falta: '!', detalle: '···', ok: '✓', opc: '+' };
const S = 170, M = 34, GAP = 5, SVG_NS = 'http://www.w3.org/2000/svg';

let seleccion = null;           // sección elegida (se conserva al repintar)
let alVolver = () => {};
let alIr = () => {};
let abierto = false;            // desplegable «Qué revisa SIGA y qué no»

// ───────────── forma de las piezas ─────────────
const columnas = () => (window.matchMedia && window.matchMedia('(max-width:640px)').matches ? 2 : 4);
const mezcla = (h, w) => { const n = parseInt(h.slice(1), 16), k = (s) => Math.round(((n >> s) & 255) * (1 - w) + 255 * w); return '#' + [16, 8, 0].map((s) => k(s).toString(16).padStart(2, '0')).join(''); };
const sV = (r, c) => ((r * 2 + c * 3 + 1) % 2 === 0 ? 1 : -1);   // borde derecho de la pieza (r, c): 1 = punta, -1 = hueco
const sH = (r, c) => ((r * 3 + c * 2) % 2 === 0 ? 1 : -1);       // borde inferior

// Un lado del contorno, de P a P + u·S. n = hacia afuera; sg = 1 punta semicircular, -1 hueco, 0 liso.
function lado(P, u, nv, sg) {
    const q = (a, w) => [P[0] + u[0] * a * S + nv[0] * w * S * sg, P[1] + u[1] * a * S + nv[1] * w * S * sg].map((v) => v.toFixed(1)).join(' ');
    const fin = [P[0] + u[0] * S, P[1] + u[1] * S].map((v) => v.toFixed(1)).join(' ');
    if (!sg) return `L${fin} `;
    const rr = 0.13, R = (rr * S).toFixed(1);
    return `L${q(0.5 - rr, 0)} A${R} ${R} 0 0 ${sg > 0 ? 1 : 0} ${q(0.5 + rr, 0)} L${fin} `;
}
function contorno(r, c, C_, n) {
    const k = r * C_ + c, x = M + c * S, y = M + r * S;
    const der = c < C_ - 1 && k + 1 < n ? sV(r, c) : 0, aba = k + C_ < n ? sH(r, c) : 0, izq = c > 0 ? -sV(r, c - 1) : 0, arr = r > 0 ? -sH(r - 1, c) : 0;
    return `M${x} ${y} ` + lado([x, y], [1, 0], [0, -1], arr) + lado([x + S, y], [0, 1], [1, 0], der) + lado([x + S, y + S], [-1, 0], [0, 1], aba) + lado([x, y + S], [0, -1], [-1, 0], izq) + 'Z';
}
function nodo(tag, attrs = {}, texto) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
    if (texto != null) n.textContent = texto;
    return n;
}

function rompecabezas(secciones) {
    const C_ = columnas(), n = secciones.length, filas = Math.ceil((n + 1) / C_), W = C_ * S + 2 * M, H = filas * S + 2 * M, f = C_ === 2 ? 1.12 : 1;
    const svg = nodo('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Secciones de tu CV' });
    const defs = nodo('defs'); svg.append(defs);
    // Fondo blanco del hueco de la cuadrícula donde va la pista, igual que el blanco del rompecabezas, para que no pase desapercibida.
    svg.append(nodo('rect', { x: M + (n % C_) * S, y: M + Math.floor(n / C_) * S, width: S, height: S, fill: '#fff' }));
    secciones.forEach((s, k) => {
        const r = Math.floor(k / C_), c = k % C_, d = contorno(r, c, C_, n), neon = NEON[s.id], elegida = seleccion === s.id;
        const cp = nodo('clipPath', { id: `drv-cp${k}` }, null); cp.append(nodo('path', { d })); defs.append(cp);
        if (s.estado === 'falta') {
            const pat = nodo('pattern', { id: `drv-ht${k}`, width: 14, height: 14, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
            pat.append(nodo('rect', { width: 5, height: 14, fill: neon, opacity: '.28' })); defs.append(pat);
        }
        const base = mezcla(neon, s.estado === 'opc' ? (elegida ? 0.74 : 0.9) : (elegida ? 0.58 : 0.82));
        const g = nodo('g', { class: 'drv-pz', role: 'button', tabindex: '0', 'data-sec': s.id, 'aria-pressed': String(elegida), 'aria-label': `${s.nombre}: ${ETIQUETAS[s.estado]}` });
        g.append(nodo('path', { d, fill: base }));
        if (s.estado === 'falta') g.append(nodo('path', { d, fill: `url(#drv-ht${k})` }));
        g.append(nodo('path', { d, fill: 'none', stroke: neon, 'stroke-width': GAP + 6, 'stroke-dasharray': s.estado === 'falta' || s.estado === 'opc' ? '9 6' : null, 'clip-path': `url(#drv-cp${k})` }));
        g.append(nodo('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': GAP, 'stroke-linejoin': 'round' }));
        const cx = M + c * S + S / 2, y0 = M + r * S;
        g.append(nodo('text', { class: 'drv-pn', x: cx, y: y0 + S * 0.43, 'text-anchor': 'middle', style: `font-size:${14.5 * f}px` }, CORTO[s.id]));
        g.append(nodo('text', { class: 'drv-pe', x: cx, y: y0 + S * 0.43 + 19 * f, 'text-anchor': 'middle', style: `font-size:${12 * f}px` }, TEXTO[s.estado]));
        const elegir = () => { seleccion = s.id; repintar(); const nueva = document.querySelector(`.drv-pz[data-sec="${s.id}"]`); if (nueva) nueva.focus(); };
        g.addEventListener('click', elegir);
        g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(); } });
        svg.append(g);
    });
    // El hueco que sobra de la cuadrícula lleva la pista (no es una pieza que falte).
    const r = Math.floor(n / C_), c = n % C_, cx = M + c * S + S / 2, cy = M + r * S + S / 2;
    svg.append(nodo('text', { class: 'drv-pista', x: cx, y: cy - 6, 'text-anchor': 'middle', style: `font-size:${13.5 * f}px` }, 'Toca una pieza'));
    svg.append(nodo('text', { class: 'drv-pista', x: cx, y: cy + 14 * f + 2, 'text-anchor': 'middle', style: `font-size:${13.5 * f}px` }, 'para ver qué vio SIGA'));
    return svg;
}

// ───────────── pantalla ─────────────
function botonArreglo(x) {
    if (x.tipo === 'aviso' || x.tipo === 'consejo') return null;
    if (x.tipo !== 'mover') return el('button', { type: 'button', class: 'drv-corregir', text: 'Corregir', 'aria-label': `Corregir: cambiar «${x.de}» por «${x.a}»`, onclick: () => corregir(x) });
    const texto = x.repetida ? 'Quitar de aquí' : 'Mover';
    return el('button', { type: 'button', class: 'drv-corregir', text: texto, 'aria-label': `${texto}: «${x.de}»`, onclick: () => mover(x) });
}
// «Corregir»: cambia solo ese nombre, en ese elemento. Lo decide la persona con el botón.
function corregir(x) {
    const cv = D.leerCV();
    if (x.tipo === 'nombre') {
        D.guardarClave(CLAVE_DATOS, { ...cv.datos, nombre: x.a });
    } else if (x.tipo === 'habilidad') {
        const h = cv.habilidades.find((y) => y.id === x.id); if (!h) return;
        D.guardarElemento('habilidad', { ...h, nombre: x.a });
    } else {
        const p = cv.proyectos.find((y) => y.id === x.id); if (!p) return;
        const herr = gruposDesde(p);
        herr.sw = herr.sw.map((n) => (n === x.de ? x.a : n));
        D.guardarElemento('proyecto', { ...p, herr, herramientas: aplanarHerramientas(herr) });
    }
    E.alRefrescar();
}
// «Mover»: pasa la habilidad a su grupo, con su nombre bien escrito y su nivel. Si allí ya está, solo se quita la repetida.
function mover(x) {
    const h = D.leerCV().habilidades.find((y) => y.id === x.id); if (!h) return;
    if (x.repetida) D.quitarElemento('habilidad', h.id);
    else {
        const nuevo = { ...h, nombre: x.a, categoria: x.destino === 'idioma' ? 'idioma' : 'herramienta', grupo: 'software' };
        if (x.destino === 'idioma') delete nuevo.grupo;
        if (x.nivel) nuevo.nivel = x.nivel;
        D.guardarElemento('habilidad', nuevo);
    }
    E.alRefrescar();
}
// «Está bien así»: se recuerda ese texto exacto y deja de sugerirse.
function aceptar(x) {
    const aj = D.leerCV().ajustes || {};
    D.guardarClave(CLAVE_AJUSTES, { ...aj, nombresOk: [...new Set([...(Array.isArray(aj.nombresOk) ? aj.nombresOk : []), x.de])] });
    E.alRefrescar();
}
// «Siguiente pendiente»: la siguiente pieza con algo por revisar, dando la vuelta. Si no hay otra, no se muestra.
function botonSiguiente(secciones, actual) {
    const i = secciones.findIndex((x) => x.id === actual);
    const sig = [...secciones.slice(i + 1), ...secciones.slice(0, i)].find((x) => x.estado === 'falta' || x.estado === 'detalle');
    if (!sig) return null;
    return el('button', { type: 'button', class: 'drv-ir drv-sig', text: 'Siguiente pendiente →', 'aria-label': `Siguiente pendiente: ${sig.nombre}`,
        onclick: () => { seleccion = sig.id; repintar(); const n = document.querySelector('.drv-sig') || document.querySelector(`.drv-pz[data-sec="${sig.id}"]`); if (n) n.focus(); } });
}
function detalle(s, secciones) {
    return el('div', { class: `drv-det drv-e-${s.estado}`, style: `--drv-neon:${NEON[s.id]}`, role: 'status' },
        el('span', { class: 'drv-chip' }, el('i', { 'aria-hidden': 'true', text: ICONO[s.estado] }), ETIQUETAS[s.estado]),
        el('h3', { class: 'drv-det-t', text: s.nombre }),
        el('ul', { class: 'drv-det-l' }, s.mensajes.map((m) => el('li', { text: m })),
            (s.sugerencias || []).map((x) => el('li', {}, el('span', { text: x.msg }), ' ', botonArreglo(x), ' ', x.tipo === 'mover' || x.tipo === 'aviso' || x.fijo ? null : el('button', { type: 'button', class: 'drv-vale', text: 'Está bien así', 'aria-label': `Está bien así: no volver a sugerir cambios en ${x.etiqueta || `«${x.de}»`}`, onclick: () => aceptar(x) })))),
        el('div', { class: 'drv-acciones' },
            s.estado === 'ok' ? null : el('button', { type: 'button', class: 'drv-ir', text: `Ir a ${s.nombre}`, onclick: () => alIr(s.id) }),
            botonSiguiente(secciones, s.id)));
}

export function pintarRevision(cont) {
    const secciones = revisarCV(E.cv);
    if (!seleccion || !secciones.some((s) => s.id === seleccion)) {
        const primera = secciones.find((s) => s.estado === 'falta') || secciones.find((s) => s.estado === 'detalle') || secciones.find((s) => s.estado === 'opc') || secciones[0];
        seleccion = primera.id;
    }
    const elegida = secciones.find((s) => s.id === seleccion);
    const det = el('details', { class: 'drv-plegable', open: abierto ? true : null }, el('summary', { text: C.REV_PLEGABLE_TITULO }), el('p', { text: C.REV_PLEGABLE }));
    det.addEventListener('toggle', () => { abierto = det.open; });
    cont.replaceChildren(
        el('button', { type: 'button', class: 'dpp-volver drv-volver', text: '← Mis secciones', onclick: () => alVolver() }),
        el('h2', { class: 'dp-paso-titulo dpp-titulo drv-titulo', text: C.REV_TITULO }),
        el('p', { class: 'drv-sub', text: C.REV_DESCRIPCION }),
        el('div', { class: 'drv-lienzo' }, rompecabezas(secciones)),
        detalle(elegida, secciones),
        det);
}
const repintar = () => { const r = document.querySelector('[data-revision]'); if (r) pintarRevision(r); };

export function pantallaRevision(paso, { alHub, alAbrir }) {
    alVolver = alHub; alIr = alAbrir;
    const raiz = el('div', { class: 'drv-pantalla', 'data-revision': '' });
    pintarRevision(raiz);
    return raiz;
}
