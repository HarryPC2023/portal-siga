// js/entrevista-filtros.js — Guía «¿Cómo superar los filtros digitales de selección?» (diseño C: lectura con índice).
//
// Todo el texto sale de entrevista-filtros-contenido.js; aquí solo se dibuja. Se ve UN aprendizaje a la vez, con índice, «Anterior / Siguiente»
// y enlace directo por ancla (#a-palabras). Nada se guarda: la lista final es temporal. El texto se pone siempre como texto (nunca como HTML).
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { crearEjercicio } from './entrevista-filtros-oferta.js?v=1';
import { GUIA, LEYENDA_OFERTA, OFERTA, INFO_PALABRAS, APRENDIZAJES, CHECKLIST } from './entrevista-filtros-contenido.js?v=1';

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
    const panel = el('div', { class: 'ef-panel', role: 'status', 'aria-live': 'polite', text: OFERTA.vacio });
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
    const ids = CHECKLIST.items.map((t, i) => {
        const inp = el('input', { type: 'checkbox', id: 'efCk' + i });
        return el('label', { for: 'efCk' + i }, inp, t);
    });
    const desm = el('button', { type: 'button', class: 'ef-btn', style: '--c:#DC2626', text: 'Desmarcar todo' });
    desm.addEventListener('click', () => document.querySelectorAll('.ef-lista input').forEach((i) => { i.checked = false; }));
    return el('section', { class: 'ef-caja ef-lista', id: 'checklist', style: '--c:#8B5CF6;--f:#FAF7FF', 'aria-labelledby': 'efCkT' },
        el('h2', { class: 'ef-h3', id: 'efCkT', text: CHECKLIST.titulo }),
        el('p', { class: 'ef-p', text: CHECKLIST.intro }),
        ids,
        el('div', { class: 'ef-fila' }, el('span', { class: 'ef-nota', text: CHECKLIST.nota }), desm));
}

let actual = 0;
const indice = [];

function mostrar(i, bajar = true) {
    actual = Math.max(0, Math.min(APRENDIZAJES.length - 1, i));
    const a = APRENDIZAJES[actual];
    indice.forEach((b, n) => { b.classList.toggle('ef-on', n === actual); b.setAttribute('aria-current', n === actual ? 'step' : 'false'); });
    const ant = APRENDIZAJES[actual - 1], sig = APRENDIZAJES[actual + 1];
    const btnAnt = ant ? el('button', { type: 'button', class: 'ef-btn', style: '--c:' + ant.color, text: '← ' + ant.corto }) : el('span');
    const btnSig = sig ? el('button', { type: 'button', class: 'ef-btn', style: '--c:' + sig.color, text: sig.corto + ' →' }) : el('span');
    if (ant) btnAnt.addEventListener('click', () => mostrar(actual - 1));
    if (sig) btnSig.addEventListener('click', () => mostrar(actual + 1));
    $('#efContenido').replaceChildren(
        el('article', { class: 'ef-caja ef-apr', id: 'a-' + a.id, style: cajaColor(a), 'aria-labelledby': 'efTit' },
            el('div', { class: 'ef-cab' }, el('span', { class: 'ef-num', text: String(actual + 1) }), el('h2', { class: 'ef-h3', id: 'efTit', text: a.titulo })),
            el('p', { class: 'ef-resumen', text: a.resumen }),
            a.bloques.map((b) => pintarBloque(b, a))),
        el('div', { class: 'ef-pasos' }, btnAnt, btnSig));
    try { history.replaceState(null, '', '#a-' + a.id); } catch { /* sin historial: no pasa nada */ }
    if (bajar) { const n = $('#efArriba'); if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

function desdeHash() {
    const h = location.hash.slice(1);
    if (h === 'checklist') { const n = $('#checklist'); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const i = APRENDIZAJES.findIndex((a) => 'a-' + a.id === h);
    mostrar(i < 0 ? 0 : i, i >= 0);
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#efTitulo').replaceChildren(GUIA.titulo[0], el('em', { text: GUIA.titulo[1] }), GUIA.titulo[2]);
    $('#efPildora').textContent = GUIA.pildora;
    const v = $('#efVolver'); v.textContent = GUIA.volver.texto; v.href = GUIA.volver.href;
    const I = GUIA.intro;
    $('#efIntro').replaceChildren(
        el('h2', { class: 'ef-h3', text: I.titulo }), el('p', { class: 'ef-p', text: I.texto }),
        el('ul', { class: 'ef-x' }, I.puntos.map((t) => el('li', { text: t }))), el('p', { class: 'ef-nota', text: I.nota }));
    APRENDIZAJES.forEach((a, n) => {
        const b = el('button', { type: 'button', class: 'ef-ind', style: cajaColor(a) }, el('span', { class: 'ef-num', text: String(n + 1) }), el('span', { class: 'ef-ind-t', text: a.corto }));
        b.addEventListener('click', () => mostrar(n));
        indice.push(b);
    });
    $('#efIndice').replaceChildren(...indice);
    $('#efChecklist').replaceChildren(pintarChecklist());
    window.addEventListener('hashchange', desdeHash);
    desdeHash();
}

iniciar();
