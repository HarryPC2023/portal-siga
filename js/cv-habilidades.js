// js/cv-habilidades.js — Pantalla de Habilidades del CV Profesional: técnicas, herramientas, idiomas y personales (chips con nivel), y las herramientas que vienen de los proyectos.

import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { detalleIdioma } from './desarrollo-redaccion.js?v=2';
import { $, $$, D, campoConLista, el } from './cv-base.js?v=3';


// Habilidades: cada una es un elemento independiente (chip). Cuatro categorías:
//   tecnica / herramienta → nombre + nivel OPCIONAL (sin nivel se ve y se guarda igual que siempre)
//   idioma               → nombre + nivel general + detalle opcional (au, le, or, es)
//   personal             → solo el nombre, hasta C.MAX_PERSONALES, sin nivel
// Lo ya guardado nunca se reescribe al abrir el paso: solo cambia lo que el alumno edita, y se conservan los campos que no conoce.
const CICLO_NIVEL = ['', ...C.NIVELES];

// Actualiza UN elemento sin tocar los demás y conservando todos sus campos.
function guardarHabilidad(id, cambios, quitar = []) {
    const actual = D.leerCV().habilidades.find((x) => x.id === id);
    if (!actual) return;
    const nuevo = { ...actual, ...cambios };
    quitar.forEach((k) => { delete nuevo[k]; });                   // un nivel vacío se quita del todo: el elemento vuelve a ser como era
    D.guardarElemento('habilidad', nuevo);
    E.alRefrescar(); pintarChips();
}

const yaExiste = (cat, nombre) => E.cv.habilidades.some((h) => h.categoria === cat && String(h.nombre || '').trim().toLowerCase() === nombre.toLowerCase());

function filaAgregar({ cat, info, conNivel }) {
    const chips = el('div', { class: 'dp-chips', 'data-chips': cat });
    const nivel = el('select', { 'aria-label': 'Nivel de dominio (opcional)' }, el('option', { value: '', text: 'Sin nivel' }), C.NIVELES.map((n) => el('option', { value: n, text: n })));
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const combo = conNivel ? campoConLista({ aria: `Agregar a ${info.titulo}`, catalogo: C.CATALOGO[cat === 'tecnica' ? 'tec' : 'her'],
        ocupado: (x) => yaExiste(cat, x), enviar: (v) => agregar(v, nivel.value), alIdea: (v) => agregar(v) }) : null;
    const entrada = combo ? combo.entrada : el('input', { type: 'text', placeholder: 'Escribe y pulsa Enter', 'aria-label': `Agregar a ${info.titulo}`, autocomplete: 'off', class: 'dp-entrada-chip' });
    const agregar = (texto, niv = '') => {
        const nombre = String(texto || '').trim();
        if (!nombre) { error.textContent = 'Escribe algo antes de agregarlo.'; error.hidden = false; return; }
        if (yaExiste(cat, nombre)) { error.textContent = 'Ya lo agregaste.'; error.hidden = false; return; }
        error.hidden = true;
        D.nuevoElemento('habilidad', { categoria: cat, nombre, ...(niv ? { nivel: niv } : {}) });
        entrada.value = ''; nivel.value = '';
        E.alRefrescar(); pintarChips();
    };
    entrada.addEventListener('input', () => { error.hidden = true; });
    if (!combo) entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(entrada.value, nivel.value); } });
    return el('div', { class: 'dp-grupo' },
        el('h3', { text: info.titulo }), el('small', { class: 'dp-ayuda', text: info.ayuda }), chips,
        el('div', { class: 'dp-agregar' }, combo ? combo.caja : entrada, conNivel ? nivel : null, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: () => agregar(entrada.value, nivel.value) })), error,
        combo ? el('p', { class: 'dpc-sug-tit', text: C.IDEAS.titulo }) : null, combo ? combo.ideas : null);
}

function grupoIdiomas() {
    const cat = 'idioma', info = C.HABILIDADES.idioma;
    const chips = el('div', { class: 'dp-chips', 'data-chips': cat });
    const editor = el('div', { class: 'dpc-editor', 'data-editor-idioma': '', hidden: true });
    const entrada = el('input', { type: 'text', placeholder: 'Ejemplo: Inglés', 'aria-label': 'Agregar idioma', autocomplete: 'off', class: 'dp-entrada-chip' });
    const nivel = el('select', { 'aria-label': 'Nivel general' }, C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === 'Intermedio' })));
    const detalle = C.DETALLE_IDIOMA.map(([k, etiqueta]) => ({ k, sel: el('select', { id: `dpc-det-${k}`, 'aria-label': etiqueta }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES.map((n) => el('option', { value: n, text: n }))), etiqueta }));
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const agregar = () => {
        const nombre = entrada.value.trim();
        if (!nombre) { error.textContent = 'Escribe un idioma antes de agregarlo.'; error.hidden = false; return; }
        if (yaExiste(cat, nombre)) { error.textContent = 'Ya lo agregaste.'; error.hidden = false; return; }
        error.hidden = true;
        const det = {}; detalle.forEach(({ k, sel }) => { if (sel.value) det[k] = sel.value; });
        D.nuevoElemento('habilidad', { categoria: cat, nombre, nivel: nivel.value, ...(Object.keys(det).length ? { detalle: det } : {}) });
        entrada.value = ''; detalle.forEach(({ sel }) => { sel.value = ''; });
        const d = $('.dpc-det-nuevo'); if (d) d.open = false;
        E.alRefrescar(); pintarChips();
    };
    entrada.addEventListener('input', () => { error.hidden = true; });
    entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(); } });
    return el('div', { class: 'dp-grupo' },
        el('h3', { text: info.titulo }), el('small', { class: 'dp-ayuda', text: info.ayuda }), chips, editor,
        el('div', { class: 'dp-agregar' }, entrada, nivel, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: agregar })),
        el('details', { class: 'dpc-det dpc-det-nuevo' }, el('summary', { text: 'Detallar por habilidad (opcional)' }),
            el('div', { class: 'dpc-det4' }, detalle.map(({ etiqueta, sel }) => el('div', {}, el('label', { for: sel.id, text: etiqueta }), sel)))),
        error, el('small', { class: 'dp-ayuda', text: C.AVISO_IDIOMAS }));
}

const personalesElegidas = () => E.cv.habilidades.filter((h) => h.categoria === 'personal' && String(h.nombre || '').trim());
const personalesLlenas = () => personalesElegidas().length >= C.MAX_PERSONALES;

function grupoPersonales() {
    const info = C.HABILIDADES.personal;
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true, 'data-err-personal': '' });
    const combo = campoConLista({ aria: 'Agregar una habilidad personal', catalogo: C.CATALOGO.per, descripcion: (x) => C.DESCRIPCION_PERSONAL[x] || '',
        ocupado: (x) => yaExiste('personal', x), bloqueado: personalesLlenas, enviar: (v) => agregarPersonal(v, combo.entrada, error) });
    combo.entrada.addEventListener('input', () => { error.hidden = true; });
    return el('div', { class: 'dp-grupo' },
        el('h3', {}, info.titulo, el('span', { class: 'dp-opc', text: ' (opcional, sin niveles)' })), el('small', { class: 'dp-ayuda', text: info.ayuda }),
        el('div', { class: 'dp-chips', 'data-personales': '' }),
        el('div', { class: 'dp-agregar' }, combo.caja, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: () => agregarPersonal(combo.entrada.value, combo.entrada, error) }),
            el('span', { class: 'dp-ayuda', 'data-cuenta-personales': '' })), error,
        el('div', { 'data-ideas-personales': '' }, el('p', { class: 'dpc-sug-tit', text: C.IDEAS.titulo }), combo.ideas));
}

function agregarPersonal(texto, entrada, error) {
    const nombre = String(texto || '').trim();
    const e = error || $('[data-err-personal]');
    const fallo = (t) => { if (e) { e.textContent = t; e.hidden = false; } };
    if (!nombre) return fallo('Escribe algo antes de agregarla.');
    if (yaExiste('personal', nombre)) return fallo('Ya la agregaste.');
    if (E.cv.habilidades.filter((h) => h.categoria === 'personal').length >= C.MAX_PERSONALES) return fallo(`Puedes elegir hasta ${C.MAX_PERSONALES}. Quita una para elegir otra.`);
    if (e) e.hidden = true;
    D.nuevoElemento('habilidad', { categoria: 'personal', nombre });
    if (entrada) entrada.value = '';
    E.alRefrescar(); pintarChips();
}

export function pasoHabilidades() {
    const ayudas = el('div', { class: 'dpc-ayudas' },
        el('details', { class: 'dpc-det' }, el('summary', { text: '¿No sabes qué habilidades incluir?' }), el('p', { class: 'dp-suave', text: C.AYUDA_QUE_INCLUIR })),
        el('details', { class: 'dpc-det' }, el('summary', { text: '¿Qué significa cada nivel?' }), el('p', { class: 'dp-suave', text: C.AYUDA_NIVELES })));
    const desdeProy = el('div', { class: 'dpc-desdeproy', 'data-desde-proyectos': '', hidden: true },
        el('p', { class: 'dpc-sug-tit', text: C.DESDE_PROYECTOS.titulo }),
        el('small', { class: 'dp-ayuda', text: C.DESDE_PROYECTOS.ayuda }),
        el('div', { class: 'dp-chips', 'data-desde-chips': '' }));
    queueMicrotask(pintarChips);
    return el('div', {}, ayudas, desdeProy,
        filaAgregar({ cat: 'tecnica', info: C.HABILIDADES.tecnica, conNivel: true }),
        filaAgregar({ cat: 'herramienta', info: C.HABILIDADES.herramienta, conNivel: true }),
        grupoIdiomas(), grupoPersonales(),
        el('p', { class: 'dp-suave dpc-conservar', text: C.AYUDA_CONSERVAR }));
}

function chipNivel(h) {
    return el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre,
        el('button', { type: 'button', class: 'dpc-nivel', title: 'Pulsa para cambiar el nivel (opcional)', text: h.nivel || 'sin nivel',
            onclick: () => { const sig = CICLO_NIVEL[(CICLO_NIVEL.indexOf(h.nivel || '') + 1) % CICLO_NIVEL.length]; guardarHabilidad(h.id, sig ? { nivel: sig } : {}, sig ? [] : ['nivel']); } }),
        botonQuitar(h));
}
const botonQuitar = (h) => el('button', { type: 'button', class: 'dp-chip-x', 'aria-label': `Quitar ${h.nombre}`, text: '×', onclick: () => { D.quitarElemento('habilidad', h.id); E.alRefrescar(); pintarChips(); } });

function chipIdioma(h) {
    const det = detalleIdioma(h);
    return el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre + (h.nivel ? ` · ${h.nivel}` : '') + (det ? ` (${det})` : ''),
        el('button', { type: 'button', class: 'dpc-nivel', text: 'editar', title: 'Cambiar el nivel o el detalle', onclick: () => abrirEditorIdioma(h.id) }),
        botonQuitar(h));
}

// Editor de un idioma ya guardado: cada cambio actualiza ese idioma al instante.
function abrirEditorIdioma(id) {
    const caja = $('[data-editor-idioma]'); if (!caja) return;
    const h = D.leerCV().habilidades.find((x) => x.id === id); if (!h) return;
    const det = (h.detalle && typeof h.detalle === 'object') ? h.detalle : {};
    const general = el('select', { id: 'dpc-ed-nivel', 'aria-label': 'Nivel general' }, C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === h.nivel })));
    general.addEventListener('change', () => guardarHabilidad(id, { nivel: general.value }));
    const campos = C.DETALLE_IDIOMA.map(([k, etiqueta]) => {
        const sel = el('select', { id: `dpc-ed-${k}` }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === det[k] })));
        sel.addEventListener('change', () => {
            const actual = D.leerCV().habilidades.find((x) => x.id === id); if (!actual) return;
            const nuevo = { ...((actual.detalle && typeof actual.detalle === 'object') ? actual.detalle : {}) };
            if (sel.value) nuevo[k] = sel.value; else delete nuevo[k];
            guardarHabilidad(id, Object.keys(nuevo).length ? { detalle: nuevo } : {}, Object.keys(nuevo).length ? [] : ['detalle']);
        });
        return el('div', {}, el('label', { for: sel.id, text: etiqueta }), sel);
    });
    caja.hidden = false;
    caja.dataset.id = id;
    caja.replaceChildren(el('strong', { text: `Editar ${h.nombre}` }),
        el('div', { class: 'dpc-det4' }, el('div', {}, el('label', { for: general.id, text: 'Nivel general' }), general), campos),
        el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Listo', onclick: () => { caja.hidden = true; caja.replaceChildren(); } }));
    general.focus();
}

function pintarPersonales() {
    const cont = $('[data-personales]'); if (!cont) return;
    const sel = personalesElegidas();
    const llena = sel.length >= C.MAX_PERSONALES;
    const cuenta = $('[data-cuenta-personales]');
    if (cuenta) cuenta.textContent = `${sel.length} de ${C.MAX_PERSONALES} seleccionadas`;
    const entrada = $('input[role="combobox"]', cont.parentElement);
    if (entrada) entrada.placeholder = llena ? C.IDEAS.llenas : C.IDEAS.placeholder;
    const ideas = $('[data-ideas-personales]', cont.parentElement);
    if (ideas) ideas.hidden = llena;
    const firma = sel.map((h) => `${h.id}|${h.nombre}`).join('~');
    if (cont.dataset.firma === firma) return;
    cont.dataset.firma = firma;
    cont.replaceChildren(...sel.map((h) => el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre,
        el('button', { type: 'button', class: 'dp-chip-x', 'aria-label': `Quitar ${h.nombre}`, text: '×',
            onclick: () => { D.quitarElemento('habilidad', h.id); E.alRefrescar(); pintarChips(); const e = $('[data-err-personal]'); if (e) e.hidden = true; } }))));
}

export function pintarChips() {
    for (const cont of $$('[data-chips]')) {
        const cat = cont.dataset.chips;
        const lista = E.cv.habilidades.filter((h) => h.categoria === cat);
        const firma = lista.map((h) => `${h.id}|${h.nombre}|${h.nivel || ''}|${JSON.stringify(h.detalle || '')}`).join('~');
        if (cont.dataset.firma === firma) continue;
        cont.dataset.firma = firma;
        cont.replaceChildren(...lista.map((h) => (cat === 'idioma' ? chipIdioma(h) : chipNivel(h))));
    }
    $$('[data-combo]').forEach((n) => n._refrescar && n._refrescar());        // las ideas ofrecidas se renuevan al agregar una
    pintarPersonales();
    pintarDesdeProyectos();
}

// Herramientas que el alumno ya escribió en sus proyectos y todavía no están en Habilidades (solo el nombre, sin nivel).
function herramientasDeProyectos() {
    const vistos = new Set(), salida = [];
    for (const p of E.cv.proyectos || []) {
        for (const parte of String(p.herramientas || '').split(/[,;\n]+/)) {
            const nombre = parte.trim();
            const clave = nombre.toLowerCase();
            if (nombre.length < 2 || nombre.length > 40 || vistos.has(clave)) continue;
            vistos.add(clave);
            if (yaExiste('herramienta', nombre) || yaExiste('tecnica', nombre)) continue;
            salida.push(nombre);
        }
    }
    return salida.slice(0, 8);
}

function pintarDesdeProyectos() {
    const caja = $('[data-desde-proyectos]');
    if (!caja) return;
    const lista = herramientasDeProyectos();
    const firma = lista.join('|');
    const chips = $('[data-desde-chips]', caja);
    if (caja.dataset.firma !== firma) {
        caja.dataset.firma = firma;
        chips.replaceChildren(...lista.map((x) => el('button', {
            type: 'button', class: 'dp-chip dpc-sug', text: `+ ${x}`,
            onclick: () => { D.nuevoElemento('habilidad', { categoria: 'herramienta', nombre: x }); E.alRefrescar(); pintarChips(); },
        })));
    }
    caja.hidden = lista.length === 0;
}
