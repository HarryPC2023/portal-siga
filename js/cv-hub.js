// js/cv-hub.js — Pantalla principal de CV Profesional («Mis secciones»): tarjetas por sección + hoja A4 esquemática tocable.
//
// Pieza NUEVA e independiente: no guarda nada y no conoce el constructor. Recibe el CV, calcula los estados con evaluarCV
// y avisa con dos funciones qué se tocó: alAbrir(id) y alPrevia(). El director (cv-profesional.js) decide a dónde ir.
//
// Estados de las tarjetas (evaluarCV solo da colores y no distingue «vacío» de «ya empecé», por eso se mira también si hay algo escrito):
//   listo = verde, o (Experiencia y Perfil) con algo escrito · curso = ámbar, o rojo con algo escrito · nuevo = vacío.
//   Una sección opcional vacía nunca sale «En curso».
// El sello de Revisión se enciende cuando lo recomendado está listo Y evaluarCV no marca rojo ni ámbar. Nunca bloquea nada: el PDF se saca siempre.
import { evaluarCV } from './desarrollo-reglas.js?v=6';
import { infoOrden } from './cv-orden.js?v=1';

const ICONOS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    badge: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
    bag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
    down: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>',
};

// Las 7 tarjetas con contenido, en el orden en que se muestran. req = recomendada.
// «Datos básicos» y «Formación académica» comparten una sola pantalla y una sola tarjeta (id 'datos'); la hoja A4 sigue mostrando
// la zona de Formación aparte (FORMACION_HOJA), porque en el CV impreso son dos partes distintas.
export const SECCIONES = [
    { id: 'datos', nombre: 'Datos básicos y Formación académica', corto: 'Datos y formación', etiqueta: '', req: true, color: '#0284C7', ic: 'user', lineas: 3 },
    { id: 'proyectos', nombre: 'Proyectos', etiqueta: 'Recomendado', req: true, color: '#7A1CFF', ic: 'folder', lineas: 4 },
    { id: 'habilidades', nombre: 'Habilidades', etiqueta: 'Recomendado', req: true, color: '#00A86B', ic: 'bolt', lineas: 2 },
    { id: 'perfil', nombre: 'Perfil profesional', etiqueta: 'Recomendado', req: true, color: '#C026D3', ic: 'star', lineas: 3 },
    { id: 'certificaciones', nombre: 'Certificaciones', etiqueta: 'Opcional', req: false, color: '#00A99D', ic: 'badge', lineas: 2 },
    { id: 'experiencia', nombre: 'Experiencia', etiqueta: 'Opcional', req: false, color: '#D97800', ic: 'bag', lineas: 3 },
];
const FORMACION_HOJA = { id: 'formacion', nombre: 'Formación académica', etiqueta: '', req: true, color: '#2F6BFF', ic: 'cap', lineas: 3 };
const REVISION = { id: 'revision', nombre: 'Revisión', color: '#14213D', ic: 'check' };
const DISENO = { id: 'diseno', nombre: 'Diseño y descarga', color: '#E11D74', ic: 'down' };
const FILTROS = { id: 'filtros', nombre: 'Filtros digitales', color: '#CA8A04', ic: 'filter' };
// Proyectos y Experiencia intercambian lugar (y etiqueta) según los meses de experiencia registrados en el CV; la persona nunca ve el motivo en esta pantalla.
const gruposDe = (o) => (o.experienciaPrimero
    ? [['Lo esencial', ['datos', 'experiencia', 'habilidades']], ['Para destacar', ['perfil', 'certificaciones', 'proyectos']], ['Al final', ['revision', 'diseno', 'filtros']]]
    : [['Lo esencial', ['datos', 'proyectos', 'habilidades']], ['Para destacar', ['perfil', 'certificaciones', 'experiencia']], ['Al final', ['revision', 'diseno', 'filtros']]]);
const porId = (id) => [...SECCIONES, FORMACION_HOJA, REVISION, DISENO, FILTROS].find((s) => s.id === id);

// ───────────── cálculo (sin DOM: se puede probar solo) ─────────────
const txt = (v) => (typeof v === 'string' ? v.trim() : '');
const algoEscrito = (o) => Object.values(o || {}).some((v) => typeof v === 'string' && txt(v));
const lista = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);

// excluir (opcional): id de una sección que no se propone como destino (la que la persona está editando).
export function calcularHub(cv, excluir) {
    if (excluir === 'formacion') excluir = 'datos';      // las dos comparten tarjeta
    const c = cv || {};
    const r = evaluarCV(c);
    const col = Object.fromEntries(r.secciones.map((s) => [s.id, s.estado]));
    const poColor = (id, conAmbar) => (col[id] === 'verde' ? 'listo' : conAmbar && col[id] === 'ambar' ? 'curso' : 'nuevo');
    const parteD = col.datos === 'verde' ? 'listo' : (col.datos === 'ambar' || algoEscrito(c.datos)) ? 'curso' : 'nuevo';
    const parteF = col.formacion === 'verde' ? 'listo' : (col.formacion === 'ambar' || algoEscrito(c.formacion)) ? 'curso' : 'nuevo';
    const estados = {
        datos: parteD === 'listo' && parteF === 'listo' ? 'listo' : parteD === 'nuevo' && parteF === 'nuevo' ? 'nuevo' : 'curso',   // la tarjeta junta las dos
        formacion: parteF,                                                                                                          // solo para la zona de la hoja
        proyectos: poColor('proyectos', true),
        habilidades: poColor('habilidades', false),
        certificaciones: poColor('certificaciones', true),
        experiencia: lista(c.experiencias).some((e) => txt(e.puesto) || txt(e.queHiciste)) ? 'listo' : 'nuevo',
        perfil: txt((c.perfil || {}).texto) ? 'listo' : 'nuevo',
    };
    // Etiquetas y orden según la experiencia registrada (js/cv-orden.js). Una sección «Opcional» no cuenta como pendiente.
    const o = infoOrden(c);
    const etiquetas = Object.fromEntries(SECCIONES.map((s) => [s.id, o.etiquetas[s.id] || s.etiqueta]));
    const req = Object.fromEntries(SECCIONES.map((s) => [s.id, o.etiquetas[s.id] ? o.etiquetas[s.id] === 'Recomendado' : s.req]));
    const faltan = SECCIONES.filter((s) => req[s.id] && estados[s.id] !== 'listo');
    const base = faltan.length === 0 && r.listo;
    const enCurso = SECCIONES.find((s) => s.id !== excluir && estados[s.id] === 'curso');
    const destino = enCurso || faltan.find((s) => s.id !== excluir) || REVISION;
    // Al abrir la tarjeta unida se va a la hoja que falta: Formación si Datos ya está lista, y Datos en cualquier otro caso.
    const abrirDatos = parteD === 'listo' && parteF !== 'listo' ? 'formacion' : 'datos';
    const destinoAbrir = destino.id === 'datos' ? abrirDatos : destino.id;
    return { estados, listas: SECCIONES.filter((s) => estados[s.id] === 'listo').length, total: SECCIONES.length, faltan, base, destino, destinoAbrir, abrirDatos,
        etiquetas, req, grupos: gruposDe(o), ordenHoja: o.orden.filter((id) => id !== 'idiomas') };
}

// ───────────── dibujo ─────────────
function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'style') n.setAttribute('style', v);
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}
const icono = (k) => { const w = el('span', { class: 'hub-ic' }); w.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONOS[k] + '</svg>'; return w; };
const unir = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]);
const CHIP = { listo: ['hub-chip hub-ok', 'Listo'], curso: ['hub-chip hub-curso', 'En curso'], nuevo: ['hub-chip hub-nuevo', 'Por empezar'] };

export function crearHub({ alAbrir, alPrevia, pie }) {
    const raiz = el('div', { class: 'hub-pantalla' });
    let ultimo = null;

    function tarjeta(s, h) {
        let chips;
        if (s.id === 'revision') chips = [el('span', { class: h.base ? 'hub-chip hub-ok' : 'hub-chip hub-tinta', text: h.base ? 'Lista para revisar' : 'Al final' })];
        else if (s.id === 'diseno') chips = [el('span', { class: 'hub-chip hub-tinta', text: 'Tu PDF' })];
        else if (s.id === 'filtros') chips = [el('span', { class: 'hub-chip hub-nuevo', text: 'Guía' })];
        else { const c = CHIP[h.estados[s.id]]; chips = [el('span', { class: c[0], text: c[1] }), h.etiquetas[s.id] ? el('span', { class: 'hub-tag', text: h.etiquetas[s.id] }) : null]; }
        return el('button', { type: 'button', class: 'hub-mini' + (s.id === 'filtros' ? ' hub-guia' : ''), 'data-id': s.id, style: '--c:' + s.color, onclick: () => (s.id === 'diseno' ? alPrevia() : alAbrir(s.id === 'datos' ? h.abrirDatos : s.id)) },
            icono(s.ic), el('span', { class: 'hub-tx' }, el('span', { class: 'hub-cn', text: s.nombre }), el('span', { class: 'hub-ch' }, chips)));
    }

    function zona(s, h) {
        const e = h.estados[s.id], vacia = e === 'nuevo';
        const t = e === 'listo' ? 'Listo' : e === 'curso' ? 'En curso' : ((h.req[s.id] !== undefined ? h.req[s.id] : s.req) ? 'Por empezar' : 'Opcional');
        return el('button', { type: 'button', class: 'hub-zona' + (vacia ? ' hub-vacia' : ''), 'data-id': s.id, style: '--c:' + s.color, 'aria-label': s.nombre + ': ' + t, onclick: () => alAbrir(s.id) },
            el('span', { class: 'hub-zl' }, s.nombre, el('i', { text: t })),
            ...Array.from({ length: s.lineas }, () => el('span', { class: 'hub-ln' })));
    }

    function hoja(h) {
        const d = porId('datos'), vd = h.estados.datos === 'nuevo';
        const cab = el('button', { type: 'button', class: 'hub-zona hub-cabh' + (vd ? ' hub-vacia' : ''), 'data-id': 'datos', style: '--c:' + d.color, 'aria-label': 'Datos básicos: ' + (h.estados.datos === 'listo' ? 'Listo' : h.estados.datos === 'curso' ? 'En curso' : 'Por empezar'), onclick: () => alAbrir('datos') },
            el('span', { class: 'hub-foto' }), el('span', { class: 'hub-cabtx' }, el('span', { class: 'hub-ln hub-g' }), el('span', { class: 'hub-ln' }), el('span', { class: 'hub-ln' })));
        const sello = el('button', { type: 'button', class: 'hub-sello ' + (h.base ? 'hub-si' : 'hub-off'), 'data-id': 'revision', onclick: () => alAbrir('revision') },
            el('b', { text: 'REVISIÓN' }), el('span', { text: h.base ? 'Lista para revisar' : 'Aún no' }));
        return el('div', { class: 'hub-hw' }, el('div', { class: 'hub-a4' }, cab, ...h.ordenHoja.map((id) => zona(porId(id), h))), sello);
    }

    function pintar(cv) {
        const h = calcularHub(cv);
        ultimo = h;
        const faltan = h.faltan.length
            ? [`Te faltan ${h.faltan.length} recomendadas: `, el('b', { text: unir(h.faltan.map((x) => x.corto || x.nombre)) }), '.']
            : ['Lo recomendado ya está listo. Ya puedes revisar tu CV.'];
        const izq = el('div', { class: 'hub-izq' },
            ...h.grupos.map(([titulo, ids]) => el('div', { class: 'hub-grupo' }, el('h3', { text: titulo }), el('div', { class: 'hub-gc' }, ...ids.map((id) => tarjeta(porId(id), h))))));
        const cuerpo = el('div', { class: 'hub-dividido' }, izq, el('div', { class: 'hub-der' }, hoja(h)));
        // Al pasar el mouse por una tarjeta se ilumina su zona en la hoja (solo PC: en el celular no existe «pasar el mouse»).
        const zonas = () => [...cuerpo.querySelectorAll('.hub-der .hub-zona')];
        cuerpo.querySelectorAll('.hub-izq .hub-mini').forEach((b) => {
            const on = () => zonas().forEach((z) => z.classList.toggle('hub-on', z.dataset.id === b.dataset.id || (b.dataset.id === 'datos' && z.dataset.id === 'formacion')));
            const off = () => zonas().forEach((z) => z.classList.remove('hub-on'));
            b.addEventListener('mouseenter', on); b.addEventListener('focus', on); b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
        });
        raiz.replaceChildren(
            el('div', { class: 'hub-barra' },
                el('p', { class: 'hub-cuenta' }, el('b', { text: String(h.listas) }), ` de ${h.total} secciones listas`)),
            el('p', { class: 'hub-faltan' }, ...faltan),
            cuerpo,
            pie || null);
    }

    return { el: raiz, actualizar: pintar, estado: () => ultimo };
}
