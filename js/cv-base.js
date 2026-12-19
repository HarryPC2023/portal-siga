// js/cv-base.js — Piezas comunes del CV Profesional: acceso a datos (D), DOM ($, $$, el), autoguardado, campos de formulario, avisos y modal.

import { SigaEstado } from './sync-estado.js?v=1';
import { crearDesarrollo } from './desarrollo-estado.js?v=5';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { vigilarTexto } from './cv-forma-aviso.js?v=1';

export const D = crearDesarrollo(SigaEstado);
// ───────────── utilidades de DOM ─────────────
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}
// ───────────── autoguardado ─────────────
export const esVacio = (o) => Object.entries(o || {}).every(([k, v]) => k === 'orden' || k === 'origen' || k === 'desdeSiga' || v === '' || v === false || v == null || (Array.isArray(v) && !v.length));

export function recolectar(clave) {
    const inputs = $$('[data-clave]').filter((i) => i.dataset.clave === clave);
    if (!inputs.length) return null;
    const nuevo = {};
    for (const i of inputs) {
        if (i.type === 'checkbox') { nuevo[i.dataset.campo] = i.checked; continue; }
        nuevo[i.dataset.campo] = i.dataset.campo === 'cursos'
            ? i.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5)
            : i.value;
    }
    return { ...(D.leerClave(clave) || {}), ...nuevo };
}

export function limpiarSucios(clave) {
    for (const k of [...E.sucios]) if (k.startsWith(clave + '|')) E.sucios.delete(k);
}

// Indicador de la tarjeta («Guardando…» → «✓ Guardado»). Solo existe en las tarjetas de las listas.
export function marcarEstado(clave, estado) {
    const n = $(`.dp-tarjeta[data-clave="${clave}"] [data-guardado]`);
    if (!n) return;
    n.dataset.guardado = estado; n.hidden = false;
    n.textContent = C.GUARDADO[estado] || '';
}

export function flush(clave) {
    clearTimeout(E.temporizadores.get(clave)); E.temporizadores.delete(clave);
    const obj = recolectar(clave);
    limpiarSucios(clave);
    if (!obj) return;
    const actual = D.leerClave(clave);
    if (actual === undefined && esVacio(obj)) return;                       // no guardar filas vacías por solo pasar el cursor
    if (JSON.stringify(actual ?? null) === JSON.stringify(obj)) { if (($(`.dp-tarjeta[data-clave="${clave}"] [data-guardado]`) || {}).dataset?.guardado === 'guardando') marcarEstado(clave, 'guardado'); return; }     // nada nuevo
    D.guardarClave(clave, obj);
    marcarEstado(clave, 'guardado');
    E.alRefrescar();
}

function programar(clave) {
    marcarEstado(clave, 'guardando');
    clearTimeout(E.temporizadores.get(clave));
    E.temporizadores.set(clave, setTimeout(() => flush(clave), 400));
}

export function flushTodo() { [...E.temporizadores.keys()].forEach(flush); }
// ───────────── campos de formulario ─────────────
export function campo({ clave, nombre, etiqueta, placeholder = '', tipo = 'text', opcional = false, area = false, ayuda = '', extra = {}, validar = null, lista = null, normalizar = null, ayudaReemplazable = false, forma = null }) {
    const id = `f-${clave.replace(/\W/g, '_')}-${nombre}`;
    const valor = (D.leerClave(clave) || {})[nombre];
    // Con `lista`, el campo es un desplegable de opciones que además permite escribir cualquier otro texto.
    const combo = lista ? campoConLista({ aria: etiqueta, catalogo: lista.catalogo, descripcion: lista.descripcion, placeholder, ocupado: () => false,
        enviar: (v) => { combo.entrada.value = String(v || '').trim(); E.sucios.add(`${clave}|${nombre}`); flush(clave); } }) : null;
    const input = combo ? combo.entrada : area ? el('textarea', { id, rows: 3, placeholder }) : el('input', { id, type: tipo, placeholder, autocomplete: 'off', ...extra });
    if (combo) input.id = id;
    input.value = Array.isArray(valor) ? valor.join(', ') : (valor ?? '');
    input.dataset.clave = clave;
    input.dataset.campo = nombre;
    input.addEventListener('input', () => { E.sucios.add(`${clave}|${nombre}`); programar(clave); });
    input.addEventListener('blur', () => flush(clave));
    // Avisos de forma (js/cv-forma-aviso.js): espacios dobles en todo campo de texto; en las descripciones, además, el aviso de mayúsculas.
    // forma: null = solo espacios · 'descripcion' = + mayúsculas · 'descripcion-resp' = + «Responsable de» · false = nada.
    const zonaForma = (forma !== false && !combo && !normalizar && (tipo === 'text' || area))
        ? vigilarTexto(input, { id: `${clave}|${nombre}`, descripcion: forma === 'descripcion' || forma === 'descripcion-resp', responsable: forma === 'descripcion-resp' }) : null;
    // Validación opcional: solo AVISA junto al campo; nunca impide escribir ni guardar.
    // nivel 'aviso' y 'error' son los de siempre; 'suave' es un aviso amable de color ámbar (Datos básicos).
    const aviso = validar ? el('small', { role: 'status', hidden: true }) : null;
    const ayudaEl = ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null;
    const revisar = () => {
        if (!validar) return;
        const r = validar(input.value);
        aviso.hidden = !r;
        if (ayudaEl && ayudaReemplazable) ayudaEl.hidden = !!r;   // el aviso ocupa el lugar de la frase de apoyo
        if (r) { aviso.textContent = r.mensaje; aviso.className = r.nivel === 'aviso' ? 'dp-ayuda' : r.nivel === 'suave' ? 'dp-ayuda dp-aviso-suave' : 'dp-error'; }
    };
    if (validar) { input.addEventListener('input', revisar); revisar(); }
    // Normalización opcional: al pegar o al salir del campo reescribe el valor (p. ej. limpia un enlace) y dice qué cambió.
    // normalizar(valor) devuelve { valor, nota }. El cambio se anuncia como un «input» para que se guarde igual que si lo hubiera escrito la persona.
    const nota = normalizar ? el('small', { class: 'dp-nota-limpia', role: 'status', hidden: true }) : null;
    if (normalizar) {
        const aplicar = () => {
            const r = normalizar(input.value);
            if (!r) return;
            if (r.valor !== input.value) { input.value = r.valor; input.dispatchEvent(new Event('input', { bubbles: true })); }
            if (r.nota) { nota.textContent = r.nota; nota.hidden = false; }
        };
        input.addEventListener('change', aplicar);
        input.addEventListener('paste', () => setTimeout(aplicar, 0));
        input.addEventListener('input', (ev) => { if (ev.isTrusted) nota.hidden = true; });   // al seguir escribiendo, la nota ya no aplica
    }
    return el('div', { class: 'dp-campo' },
        el('label', { for: id }, etiqueta, opcional ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null),
        combo ? combo.caja : input,
        aviso,
        nota,
        ayudaEl,
        zonaForma);
}

function valorDe(clave, nombre) {
    const v = (D.leerClave(clave) || {})[nombre];
    return Array.isArray(v) ? v.join(', ') : (v ?? '');
}

// Actualiza SOLO los campos que el alumno no está escribiendo ni tiene pendientes.
export function sincronizarCampos(raiz) {
    for (const input of $$('[data-clave]', raiz)) {
        if (input.type === 'checkbox') { input.checked = !!(D.leerClave(input.dataset.clave) || {})[input.dataset.campo]; continue; }
        if (document.activeElement === input || E.sucios.has(`${input.dataset.clave}|${input.dataset.campo}`)) continue;
        const v = valorDe(input.dataset.clave, input.dataset.campo);
        if (input.value !== v) input.value = v;
    }
    // Lo que no es un campo de texto (opciones, periodo, herramientas) se repinta desde lo guardado.
    for (const n of $$('[data-pinta]', raiz)) if (n._pintar) n._pintar();
}
// ───────────── modal propio (no el confirm del navegador) ─────────────
export function confirmarModal({ titulo, texto, ok = 'Aceptar', cancelar = 'Cancelar' }) {
    return new Promise((resolver) => {
        const previo = document.activeElement;
        const cerrar = (r) => { fondo.remove(); document.removeEventListener('keydown', tecla); if (previo && previo.focus) previo.focus(); resolver(r); };
        const tecla = (e) => { if (e.key === 'Escape') cerrar(false); };
        const bCancel = el('button', { type: 'button', class: 'dp-btn', text: cancelar, onclick: () => cerrar(false) });
        const bOk = el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: ok, onclick: () => cerrar(true) });
        const fondo = el('div', { class: 'dp-modal-fondo', onclick: (e) => { if (e.target === fondo) cerrar(false); } },
            el('div', { class: 'dp-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
                el('h3', { text: titulo }), el('p', { text: texto }), el('div', { class: 'dp-modal-acciones' }, bCancel, bOk)));
        document.body.append(fondo);
        document.addEventListener('keydown', tecla);
        bCancel.focus();
    });
}

// ───────────── avisos (toasts) ─────────────
export function toast({ id, texto, boton, alBoton, persistente = false }) {
    let caja = $('#dpToasts');
    if (!caja) { caja = el('div', { id: 'dpToasts', class: 'dp-toasts', role: 'status', 'aria-live': 'polite' }); document.body.append(caja); }
    if (id) { const viejo = $(`[data-toast="${id}"]`, caja); if (viejo) viejo.remove(); }
    const n = el('div', { class: 'dp-toast', 'data-toast': id || '' }, el('span', { text: texto }));
    const quitar = () => n.remove();
    if (boton) n.append(el('button', { type: 'button', class: 'dp-toast-btn', text: boton, onclick: () => { try { alBoton && alBoton(); } finally { quitar(); } } }));
    n.append(el('button', { type: 'button', class: 'dp-toast-x', 'aria-label': 'Cerrar aviso', text: '×', onclick: quitar }));
    caja.append(n);
    if (!persistente) setTimeout(quitar, 14000);
}
export const quitarToast = (id) => { const n = $(`[data-toast="${id}"]`); if (n) n.remove(); };
// ───────────── oferta de ayuda para redactar ─────────────
// Oferta de ayuda: botón con ✍️ (borde naranja) y, cuando el campo ya tiene texto, enlace pequeño «Rehacer con ayuda».
export function ofertaAyuda(textoBoton, alAbrir) {
    const O = C.OFERTA_AYUDA;
    const boton = el('button', { type: 'button', class: 'dpc-camino', 'aria-expanded': 'false', onclick: alAbrir },
        el('span', { class: 'dpc-ico', 'aria-hidden': 'true', text: O.icono }),
        el('span', { class: 'dpc-camino-txt' }, el('strong', { text: textoBoton }), el('span', { text: O.sub })));
    const enlace = el('button', { type: 'button', class: 'dp-btn-texto dpc-rehacer', text: O.rehacer, hidden: true, onclick: alAbrir });
    return { boton, enlace };
}
// Respuestas del asistente: caja que crece sola mientras se escribe (sin cortar el texto) y sin saltos de línea.
export function entradaCrece(attrs = {}) {
    const ta = el('textarea', { rows: 1, class: 'dpc-crece', ...attrs });
    const ajustar = () => { ta.style.height = 'auto'; if (ta.scrollHeight) ta.style.height = (ta.scrollHeight + 2) + 'px'; };
    ta.addEventListener('input', () => { if (/\n/.test(ta.value)) ta.value = ta.value.replace(/\s*\n+\s*/g, ' '); ajustar(); });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    ta._ajustar = ajustar;
    return ta;
}
// ───────────── campo «escribe o elige» ─────────────
// Un campo de texto con lista desplegable de ideas (catálogo único, igual para todas las carreras) y, debajo, 6 ideas que se renuevan al elegir.
// Escribir libre sigue siendo lo principal: Enter agrega lo que se escribió, esté o no en la lista. Las ideas ya agregadas no se vuelven a ofrecer.
let contadorLista = 0;
export const sinTildes = (v) => String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function campoConLista({ aria, catalogo, ocupado, enviar, alIdea, descripcion, bloqueado, placeholder }) {
    const I = C.IDEAS, id = `lista-ideas-${++contadorLista}`;
    const entrada = el('input', { type: 'text', autocomplete: 'off', placeholder: placeholder || I.placeholder, 'aria-label': aria, role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list' });
    const lista = el('div', { id, role: 'listbox', class: 'dpc-lista-ideas', hidden: true, 'aria-label': aria });
    const flecha = el('button', { type: 'button', class: 'dpc-flecha-lista', 'aria-label': I.verTodas, tabindex: '-1', text: '▾' });
    const ideas = el('div', { class: 'dp-chips dpc-sugerencias' });
    let visibles = [], activa = -1;
    const libres = () => catalogo.filter((x) => !ocupado(x));
    const descr = (x) => (descripcion ? descripcion(x) : '') || '';
    const marcar = (i) => {
        activa = i;
        const ops = $$('[role="option"]', lista);
        ops.forEach((o, k) => { o.classList.toggle('activa', k === i); o.setAttribute('aria-selected', String(k === i)); });
        if (i >= 0 && ops[i]) { entrada.setAttribute('aria-activedescendant', ops[i].id); if (ops[i].scrollIntoView) ops[i].scrollIntoView({ block: 'nearest' }); }
        else entrada.removeAttribute('aria-activedescendant');
    };
    function cerrar() { lista.hidden = true; entrada.setAttribute('aria-expanded', 'false'); entrada.removeAttribute('aria-activedescendant'); activa = -1; }
    function elegir(x) { cerrar(); enviar(x); }
    function abrir() {
        const q0 = sinTildes(entrada.value.trim());
        const q = catalogo.some((x) => sinTildes(x) === q0) ? '' : q0;     // si ya eligió una de la lista, al abrir se ve la lista completa para cambiarla
        if (bloqueado && bloqueado()) { cerrar(); return; }
        visibles = libres().filter((x) => !q || sinTildes(x).includes(q) || sinTildes(descr(x)).includes(q)).sort((a, b) => a.localeCompare(b, 'es'));
        if (!visibles.length) { cerrar(); return; }
        lista.replaceChildren(...visibles.map((x, i) => el('div', { id: `${id}-${i}`, role: 'option', class: 'dpc-op-idea', 'aria-selected': 'false',
            onmousedown: (e) => { e.preventDefault(); elegir(x); } }, el('span', { text: x }), descr(x) ? el('small', { class: 'dpc-op-desc', text: descr(x) }) : null)));
        lista.hidden = false; entrada.setAttribute('aria-expanded', 'true'); activa = -1; entrada.removeAttribute('aria-activedescendant');
    }
    entrada.addEventListener('click', abrir);
    entrada.addEventListener('input', abrir);
    entrada.addEventListener('blur', () => setTimeout(cerrar, 120));
    entrada.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (lista.hidden) abrir(); if (visibles.length) marcar(Math.min(activa + 1, visibles.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (visibles.length) marcar(Math.max(activa - 1, 0)); }
        else if (e.key === 'Escape') cerrar();
        else if (e.key === 'Enter') { e.preventDefault(); if (!lista.hidden && activa >= 0) elegir(visibles[activa]); else { cerrar(); enviar(entrada.value); } }
    });
    flecha.addEventListener('mousedown', (e) => e.preventDefault());
    flecha.addEventListener('click', () => { if (lista.hidden) { entrada.focus(); abrir(); } else cerrar(); });
    const pintarIdeas = () => ideas.replaceChildren(...((bloqueado && bloqueado()) ? [] : libres().slice(0, 6)).map((x) => el('button', { type: 'button', class: 'dp-chip dpc-sug', text: `+ ${x}`, title: descr(x) || null, onclick: () => (alIdea || enviar)(x) })));
    const caja = el('div', { class: 'dpc-combo', 'data-combo': '' }, entrada, flecha, lista);
    caja._refrescar = () => { pintarIdeas(); if (!lista.hidden) abrir(); };
    pintarIdeas();
    return { entrada, caja, ideas, refrescar: caja._refrescar };
}

export const ajustarCrecen = (raiz) => $$('textarea.dpc-crece', raiz).forEach((t) => t._ajustar && t._ajustar());
// Aviso «Tu borrador inicial» (informativo, no de error) y, debajo, «Así va quedando», que se queda a la vista mientras se responde (en pantallas grandes).
export const bloqueBorrador = (borrador, err, tipo = 'normal') => [
    el('div', { class: 'dpc-aviso-borrador' },
        el('strong', { text: C.OFERTA_AYUDA.borradorTitulo }),
        el('p', { text: tipo === 'perfil' ? C.OFERTA_AYUDA.borradorAvisoPerfil : C.OFERTA_AYUDA.borradorAviso })),
    el('div', { class: 'dpc-borrador-fijo' }, el('span', { class: 'dpc-lab', text: 'Así va quedando' }), borrador, err)];
export const conPrefijo = (pre, input) => el('div', { class: 'dpc-prefijo' }, pre, input);

export const botonCerrarGuia = (alCerrar) => el('button', { type: 'button', class: 'dp-btn-texto dpc-cerrar-guia', text: C.OFERTA_AYUDA.cerrar, onclick: alCerrar });
