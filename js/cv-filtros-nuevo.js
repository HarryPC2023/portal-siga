// js/cv-filtros-nuevo.js — VERSIÓN NUEVA (tres vistas: Aprende, Practica, Repasa; cv-filtros-nuevo.html?vista=...). Guía «¿Cómo superar los filtros digitales de selección?» (diseño C: lectura con índice).
//
// Todo el texto sale de cv-filtros-contenido.js; aquí solo se dibuja. Se ve UN aprendizaje a la vez, con índice, «Anterior / Siguiente»
// y enlace directo por ancla (#a-palabras). Nada se guarda: la lista final es temporal. El texto se pone siempre como texto (nunca como HTML).
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { crearEjercicio } from './cv-filtros-oferta-nuevo.js?v=1';
import { GUIA, LEYENDA_OFERTA, OFERTA, INFO_PALABRAS, APRENDIZAJES, CHECKLIST } from './cv-filtros-contenido-nuevo.js?v=1';

const $ = (s) => document.querySelector(s);

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'style') n.setAttribute('style', v);
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}

const cajaColor = (a) => `--c:${a.color};--f:${a.fondo}`;

function celda(c) {
    if (!Array.isArray(c)) return c;
    return c.map((p) => (typeof p === 'string' ? p : el('span', { class: 'ef-' + p.c, text: p.t })));
}

function pintarTabla(tb, extra) {
    return el('div', { class: 'ef-tabla' + (extra ? ' ' + extra : '') }, el('table', {},
        el('tr', {}, tb.cols.map((c) => el('th', { text: c }))),
        tb.filas.map((f) => el('tr', {}, f.map((c) => el('td', {}, celda(c)))))));
}

function ladoBA(l, clase) {
    return el('div', { class: clase },
        el('small', { text: l.titulo }),
        l.enc ? el('b', { text: l.enc }) : null,
        l.enc ? el('br') : null,
        l.lineas.flatMap((t, i) => (i ? [el('br'), t] : [t])),
        l.nota ? el('span', { class: 'ef-nota', text: l.nota }) : null);
}

function pintarCaso(b) {
    return el('div', { class: 'ef-caso' },
        el('span', { class: 'ef-tag', text: b.etiqueta }),
        b.intro ? el('p', { class: 'ef-sub', text: b.intro }) : null,
        b.tabla ? pintarTabla(b.tabla, 'ef-tcont') : null,
        b.antes ? el('div', { class: 'ef-ba' }, ladoBA(b.antes, 'ef-a'), ladoBA(b.despues, 'ef-d')) : null,
        (b.notas || []).map((n) => el('p', { class: 'ef-sub' }, n.negrita ? el('b', { text: n.negrita }) : null, n.texto)));
}

function pintarOferta() {
    const panel = el('div', { class: 'ef-resp', role: 'status', 'aria-live': 'polite', text: OFERTA.vacio });
    const marcas = [];
    const partes = OFERTA.partes.map((p) => {
        if (typeof p === 'string') return p;
        const k = el('button', { type: 'button', class: 'ef-k', 'data-tipo': p.tipo, 'aria-pressed': 'false', text: p.t });
        k.addEventListener('click', () => {
            marcas.forEach((x) => { x.classList.remove('ef-sel'); x.setAttribute('aria-pressed', 'false'); });
            k.classList.add('ef-sel'); k.setAttribute('aria-pressed', 'true');
            const i = INFO_PALABRAS[p.id];
            panel.replaceChildren(
                el('b', { text: p.t + ' · ' + i[0] }),
                el('div', { text: i[1] }),
                el('ul', { class: 'ef-x' }, i[2].map((x) => el('li', { text: (i[2].length === 1 ? 'Pregúntate: ' : '') + x }))));
        });
        marcas.push(k);
        return k;
    });
    return el('div', {},
        el('div', { class: 'ef-leyenda' }, LEYENDA_OFERTA.map((l) => el('span', { class: 'ef-l-' + l.tipo, text: l.texto }))),
        el('div', { class: 'ef-oferta' }, el('span', { class: 'ef-ofer-t', text: OFERTA.titulo }), partes),
        panel);
}

function pintarBloque(b, a) {
    switch (b.t) {
        case 'sec': return el('div', { class: 'ef-sec', text: b.texto });
        case 'p': return el('p', { class: b.nota ? 'ef-nota' : 'ef-p' }, b.texto, b.negrita ? el('b', { text: b.negrita }) : null);
        case 'lista': return el(b.ordenada ? 'ol' : 'ul', { class: 'ef-x' }, b.items.map((t) => el('li', { text: t })));
        case 'tabla': return pintarTabla(b.tabla || b);
        case 'caso': return pintarCaso(b);
        case 'oferta': return pintarOferta();
        case 'err': return el('div', { class: 'ef-err' }, el('b', { text: b.etiqueta + ' ' }), b.texto);
        case 'cierre': return el('div', { class: 'ef-cierre' }, el('b', { text: 'Si solo recuerdas una cosa… ' }), b.texto);
        case 'adapta': {
            // Botón que abre el ejercicio «Adapta tu CV a una oferta» justo debajo; se cierra con el mismo botón. Nada se guarda.
            const zona = el('div', { class: 'ef-adapta-zona' });
            const btn = el('button', { type: 'button', class: 'ef-btn', style: '--c:#7C3AED', 'aria-expanded': 'false', text: b.texto });
            btn.addEventListener('click', () => {
                const abierto = btn.getAttribute('aria-expanded') === 'true';
                if (abierto) { zona.replaceChildren(); btn.setAttribute('aria-expanded', 'false'); btn.textContent = b.texto; return; }
                zona.replaceChildren(crearEjercicio()); btn.setAttribute('aria-expanded', 'true'); btn.textContent = 'Cerrar el ejercicio ✕';
            });
            return el('div', { class: 'ef-adapta' }, el('p', { class: 'ef-pronto' }, btn, ' ', el('span', { class: 'ef-nota', text: b.nota })), zona);
        }
        case 'pronto': return el('p', { class: 'ef-pronto' }, el('span', { class: 'ef-btn ef-inactivo', 'aria-disabled': 'true', text: b.texto }), ' ', el('span', { class: 'ef-nota', text: b.nota }));
        default: return null;
    }
}

function pintarChecklist() {
    // Informativo y plegado arriba de las pestañas: sin casillas ni nada que guardar. Cada punto lleva el número y el color de su aprendizaje.
    const items = CHECKLIST.items.map((t, i) => {
        const n = CHECKLIST.aprendizaje[i];
        const a = APRENDIZAJES[n];
        return el('div', { class: 'ef-item', style: cajaColor(a) }, el('i', {}, el('b', { text: String(n + 1) }), a.corto), el('span', { text: t }));
    });
    return el('details', { class: 'ef-caja ef-repaso', id: 'checklist', style: '--c:#65A30D;--f:#F7FEE7' },
        el('summary', { class: 'ef-h3', text: CHECKLIST.titulo }),
        el('p', { class: 'ef-p', text: CHECKLIST.intro }),
        el('div', { class: 'ef-items' }, items));
}

const ANCHOS = new Set(['caso', 'tabla', 'oferta', 'adapta', 'pronto']);

// Reparte los bloques de un aprendizaje en bandas: dos columnas arriba («Por qué importa» y «Cómo se hace»), lo ancho a todo el ancho,
// y «Error frecuente» junto a «Si solo recuerdas una cosa». Todo el texto sigue saliendo de cv-filtros-contenido.js.
function bandas(bl, a) {
    const out = [];
    let i = 0;
    if (bl[0] && bl[0].t === 'sec') {
        const col = () => {
            const c = [pintarBloque(bl[i], a)];
            i++;
            while (i < bl.length && bl[i].t !== 'sec' && !ANCHOS.has(bl[i].t) && bl[i].t !== 'err' && bl[i].t !== 'cierre') { c.push(pintarBloque(bl[i], a)); i++; }
            return el('div', {}, c);
        };
        const izq = col();
        const der = (i < bl.length && bl[i].t === 'sec') ? col() : null;
        out.push(el('div', { class: 'ef-fila2' }, izq, der));
    }
    while (i < bl.length) {
        const b = bl[i];
        if (b.t === 'err' && bl[i + 1] && bl[i + 1].t === 'cierre') { out.push(el('div', { class: 'ef-par' }, pintarBloque(b, a), pintarBloque(bl[i + 1], a))); i += 2; continue; }
        out.push(el('div', { class: (ANCHOS.has(b.t) || b.t === 'err' || b.t === 'cierre') ? '' : 'ef-ancho' }, pintarBloque(b, a)));
        i++;
    }
    return out;
}

const VISTAS = { aprende: 'Aprende', practica: 'Practica', repasa: 'Repasa' };

let actual = 0;
const zona = () => $('#efArriba');
const indice = [];

// abrir: en celular, la lista de tarjetas se reemplaza por el aprendizaje elegido (con botón para volver a los siete). En computador no cambia nada.
function mostrar(i, bajar = true, abrir = true) {
    actual = Math.max(0, Math.min(APRENDIZAJES.length - 1, i));
    const a = APRENDIZAJES[actual];
    zona().classList.toggle('ef-abierto', abrir);
    indice.forEach((b, n) => { b.classList.toggle('ef-on', n === actual); b.setAttribute('aria-pressed', String(n === actual)); });
    $('#efContenido').replaceChildren(
        el('article', { class: 'ef-caja ef-apr', id: 'a-' + a.id, style: cajaColor(a), 'aria-labelledby': 'efTit' },
            el('div', { class: 'ef-cab' }, el('span', { class: 'ef-num', text: String(actual + 1) }), el('h2', { class: 'ef-h3', id: 'efTit', text: a.titulo })),
            el('p', { class: 'ef-resumen', text: a.resumen }),
            bandas(a.bloques, a)));
    try { history.replaceState(null, '', '#a-' + a.id); } catch { /* sin historial: no pasa nada */ }
    if (bajar) { const n = $('#efArriba'); if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

function desdeHash() {
    const h = location.hash.slice(1);
    if (h === 'checklist') {
        mostrar(0, false, false);
        const n = $('#checklist'); if (n) { n.open = true; n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        return;
    }
    const i = APRENDIZAJES.findIndex((a) => 'a-' + a.id === h);
    mostrar(i < 0 ? 0 : i, i >= 0, i >= 0);
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#efTitulo').replaceChildren(GUIA.titulo[0], el('em', { text: GUIA.titulo[1] }), GUIA.titulo[2]);
    const v = $('#efVolver'); v.textContent = GUIA.volver.texto; v.href = GUIA.volver.href;
    const pedida = new URLSearchParams(location.search).get('vista');
    const vista = VISTAS[pedida] ? pedida : 'aprende';
    $('#efVista').textContent = 'Filtros digitales (nuevo) · ' + VISTAS[vista];
    document.title = VISTAS[vista] + ' · Filtros digitales (nuevo) - SIGA';
    // Cada vista muestra solo lo suyo y termina ahí: lo que no usa se quita de la página.
    if (vista !== 'aprende') {
        $('#efIntro').remove(); $('#efArriba').remove();
        if (vista === 'practica') { $('#efChecklist').replaceChildren(crearEjercicio()); return; }
        const repaso = pintarChecklist(); repaso.open = true;
        $('#efChecklist').replaceChildren(repaso);
        return;
    }
    const I = GUIA.intro;
    const chip = (n) => {
        const a = APRENDIZAJES[n];
        const b = el('button', { type: 'button', class: 'ef-chip', style: cajaColor(a), text: (n + 1) + ' · ' + a.corto });
        b.addEventListener('click', () => mostrar(n, true));
        return b;
    };
    $('#efIntro').replaceChildren(
        el('summary', { class: 'ef-h3', text: I.titulo }), el('p', { class: 'ef-p', text: I.texto }),
        el('div', { class: 'ef-causas' }, I.puntos.map((t, k) => el('div', { class: 'ef-causa' }, el('span', { text: t }), el('div', { class: 'ef-mira' }, I.mapa[k].map(chip))))),
        el('div', { class: 'ef-pie-intro' }, el('p', { class: 'ef-nota', text: I.nota })));
    APRENDIZAJES.forEach((a, n) => {
        const b = el('button', { type: 'button', class: 'ef-pes', style: cajaColor(a) }, el('span', { class: 'ef-num', text: String(n + 1) }), el('span', { class: 'ef-ind-t' }, el('b', { text: a.corto }), el('small', { class: 'ef-ind-r', text: a.resumen })));
        b.addEventListener('click', () => mostrar(n, window.matchMedia('(max-width: 1100px)').matches));
        indice.push(b);
    });
    $('#efIndice').replaceChildren(...indice);
    const atras = $('#efAtras'); atras.textContent = '‹ Los siete aprendizajes';
    atras.addEventListener('click', () => { zona().classList.remove('ef-abierto'); zona().scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    window.addEventListener('hashchange', desdeHash);
    desdeHash();
}

iniciar();
