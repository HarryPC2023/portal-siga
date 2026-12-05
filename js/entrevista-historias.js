// js/entrevista-historias.js — «Mis historias»: experiencias del alumno que le sirven para responder varias preguntas.
//
// Se guarda como texto en SigaEstado (una fila por historia) y se guarda sola mientras escribe. Las preguntas relacionadas se calculan
// con las competencias que el alumno marca; nunca se agregan solas a sus ideas clave. Eliminar una historia no toca nada más.
import { tomarSemilla } from './entrevista-semilla.js?v=1';
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco } from './entrevista-contenido.js?v=1';
import { crearEntrevistaEstado } from './entrevista-estado.js?v=1';
import {
    SITUACIONES, COMPETENCIAS, CAMPOS, GUIA_GENERAL, MAX_TITULO, MAX_CAMPO,
    situacionPorId, historiaNueva, nombreCompetencia, sugerirPreguntas,
} from './entrevista-historias-nucleo.js?v=1';

const LS_EJEMPLO = 'siga_entrevista_ocultar_ejemplo';   // '1' oculto · '0' visible · sin valor: visible en computador, plegado en celular
const ESPERA_GUARDAR = 700;
// Colores vivos para las situaciones (solo borde, sin sombra); una distinta cada una.
const COLORES_SITUACION = ['#7A1CFF', '#2F6BFF', '#00B386', '#F97316', '#E5239D', '#0EA5E9', '#D4A100', '#EF4444', '#65A30D'];
const $ = (s) => document.querySelector(s);

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}

// items = historias guardadas · nueva = la que se está empezando y aún no tiene nada escrito · abierta = id de la tarjeta desplegada
const ui = { datos: null, preguntas: [], items: [], nueva: null, abierta: null, pendiente: null, temporizador: null, confirmando: null };

const nuevoId = () => (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).slice(0, 16);
const todas = () => (ui.nueva ? [ui.nueva, ...ui.items] : ui.items);
const avisar = (t) => { const a = $('#ehAviso'); a.textContent = t; a.hidden = false; };

function ejemploOculto() {
    let v = null;
    try { v = localStorage.getItem(LS_EJEMPLO); } catch { /* sin almacenamiento */ }
    if (v === '1') return true;
    if (v === '0') return false;
    return !!(window.matchMedia && window.matchMedia('(max-width: 860px)').matches);
}
function guardarPreferenciaEjemplo(oculto) { try { localStorage.setItem(LS_EJEMPLO, oculto ? '1' : '0'); } catch { /* queda solo en pantalla */ } }

// ───────── guardado ─────────
function guardar(h) {
    clearTimeout(ui.temporizador); ui.temporizador = null;
    if (ui.pendiente === h) ui.pendiente = null;
    const r = ui.datos.guardarHistoria(h);
    const marca = document.querySelector(`[data-estado="${h.id}"]`);
    const decir = (t) => { if (marca) marca.textContent = t; };
    if (!r.ok) { decir('No se pudo guardar. Revisa tu conexión y sigue escribiendo: se intentará de nuevo.'); return false; }
    if (r.vacia) { decir('Escribe algo para que se guarde.'); return true; }
    h.actualizado = r.historia.actualizado;
    if (ui.nueva === h) { ui.nueva = null; ui.items.unshift(h); }
    decir('Guardado');
    actualizarCabecera(h);
    return true;
}
function programar(h) {
    ui.pendiente = h;
    clearTimeout(ui.temporizador);
    const marca = document.querySelector(`[data-estado="${h.id}"]`);
    if (marca) marca.textContent = 'Guardando…';
    ui.temporizador = setTimeout(() => guardar(h), ESPERA_GUARDAR);
}
function guardarPendiente() { if (ui.pendiente) guardar(ui.pendiente); }

function textoCompetencias(h) { return h.competencias.length ? `${h.competencias.length} ${h.competencias.length === 1 ? 'competencia' : 'competencias'}` : 'Sin competencias marcadas'; }
function actualizarCabecera(h) {
    const t = document.querySelector(`[data-titulo="${h.id}"]`); if (t) t.textContent = h.titulo || 'Historia sin título';
    const m = document.querySelector(`[data-meta="${h.id}"]`); if (m) m.textContent = textoCompetencias(h);
}

// ───────── sugerencias ─────────
// Colores vivos, uno distinto por sugerencia (solo borde, sin sombra).
const COLORES_SUGERENCIA = ['#7A1CFF', '#2F6BFF', '#00B386', '#F97316', '#E5239D'];
function pintarSugerencias(caja, h) {
    caja.replaceChildren();
    if (!h.competencias.length) { caja.append(el('p', { text: 'Marca las competencias que refleja esta historia y verás en qué preguntas de entrevista podrías reutilizarla.' })); return; }
    const sugs = sugerirPreguntas(h, ui.preguntas);
    if (!sugs.length) { caja.append(el('p', { text: 'Con las competencias marcadas no hay preguntas relacionadas por ahora. Prueba marcando otra que también refleje tu historia.' })); return; }
    caja.append(el('h4', { text: 'Úsala como ejemplo en estas preguntas de entrevista' }),
        el('p', { class: 'eh-sug-para', text: 'Una misma historia sirve para varias preguntas. Ábrelas y arma tus ideas clave con esta experiencia.' }));
    sugs.forEach((r, i) => caja.append(el('a', { class: 'eh-sug', style: `--c:${COLORES_SUGERENCIA[i % COLORES_SUGERENCIA.length]}`, href: 'entrevista-aprende.html#' + encodeURIComponent(r.pregunta.id) },
        el('span', { class: 'eh-sug-q', text: r.pregunta.pregunta }),
        el('span', { class: 'eh-co', text: 'Coincide en: ' + r.coincide.map(nombreCompetencia).join(', ') }),
        el('span', { class: 'eh-sug-ir', text: 'Abrir pregunta →' }))));
    caja.append(el('p', { class: 'eh-nota-sug', text: 'Son sugerencias: tu historia no se agrega sola a tus ideas clave.' }));
}

// ───────── ejemplo de referencia ─────────
function panelEjemplo(h, cuerpo) {
    const ej = (situacionPorId(h.origen) || situacionPorId('grupo')).ejemplo;
    const aside = el('aside', { class: 'eh-ejemplo', 'aria-label': 'Ejemplo de referencia' });
    const contenido = el('div', { class: 'eh-ej-contenido' },
        el('p', { class: 'eh-ej-perfil', text: ej.perfil }),
        el('p', { class: 'eh-ej-tit', text: ej.titulo }),
        CAMPOS.map((c) => el('p', { class: 'eh-ej-campo' }, el('b', { text: c.etiqueta }), ej[c.id])),
        el('p', { class: 'eh-ej-campo' }, el('b', { text: 'Competencias que muestra' }), ej.competencias.map(nombreCompetencia).join(', ')),
        el('div', { class: 'eh-ej-porque' }, el('b', { text: 'Por qué funciona' }), el('ul', {}, ej.porQue.map((t) => el('li', { text: t })))),
        el('p', { class: 'eh-ej-aviso', text: 'Es una referencia ficticia para orientarte. Tu historia debe ser la que viviste, con tus palabras.' }));
    const boton = el('button', { type: 'button', class: 'eh-ej-toggle' });
    const aplicar = (oculto) => {
        contenido.hidden = oculto;
        cuerpo.classList.toggle('eh-sin-ejemplo', oculto);
        boton.textContent = oculto ? 'Ver ejemplo' : 'Ocultar ejemplo';
        boton.setAttribute('aria-expanded', String(!oculto));
    };
    boton.addEventListener('click', () => { const oculto = !contenido.hidden; guardarPreferenciaEjemplo(oculto); aplicar(oculto); });
    aside.append(el('div', { class: 'eh-ej-cab' }, el('span', { class: 'eh-ej-sello', text: 'EJEMPLO FICTICIO' }), boton), contenido);
    aplicar(ejemploOculto());
    return aside;
}

// ───────── formulario ─────────
function formulario(h) {
    const guia = (situacionPorId(h.origen) || { guia: GUIA_GENERAL }).guia;
    const form = el('div', { class: 'eh-form' });

    const idT = `eh-t-${h.id}`;
    const tit = el('input', { type: 'text', id: idT, maxlength: String(MAX_TITULO), value: h.titulo, placeholder: 'Un título corto que te ayude a reconocerla', autocomplete: 'off' });
    tit.addEventListener('input', () => { h.titulo = tit.value; actualizarCabecera(h); programar(h); });
    form.append(el('div', { class: 'eh-campo' }, el('label', { for: idT, text: 'Título' }), tit));

    CAMPOS.forEach((c) => {
        const id = `eh-${c.id}-${h.id}`;
        const ta = el('textarea', { id, maxlength: String(MAX_CAMPO), placeholder: guia[c.id] || GUIA_GENERAL[c.id] });
        ta.value = h[c.id];
        ta.addEventListener('input', () => { h[c.id] = ta.value; programar(h); });
        form.append(el('div', { class: 'eh-campo' }, el('label', { for: id, text: c.etiqueta }), ta));
    });

    const caja = el('div', { class: 'eh-sugs', 'aria-live': 'polite' });
    const chips = el('div', { class: 'eh-chips', role: 'group', 'aria-labelledby': `eh-c-${h.id}` });
    COMPETENCIAS.forEach((c) => {
        const b = el('button', { type: 'button', class: 'eh-chip', 'aria-pressed': String(h.competencias.includes(c.id)), text: c.nombre });
        b.addEventListener('click', () => {
            const i = h.competencias.indexOf(c.id);
            if (i > -1) h.competencias.splice(i, 1); else h.competencias.push(c.id);
            b.setAttribute('aria-pressed', String(i === -1));
            pintarSugerencias(caja, h); actualizarCabecera(h); programar(h);
        });
        chips.append(b);
    });
    form.append(el('div', { class: 'eh-campo' }, el('span', { class: 'eh-comp-tit', id: `eh-c-${h.id}`, text: 'Competencias que refleja esta historia' }), chips));
    pintarSugerencias(caja, h);
    form.append(caja);

    const estado = el('span', { class: 'eh-estado', 'data-estado': h.id, role: 'status', text: 'Todos los campos son opcionales. Se guarda solo.' });
    const borrar = el('button', { type: 'button', class: 'eh-btn eh-btn-borrar', text: 'Eliminar historia' });
    const pie = el('div', { class: 'eh-pie' }, estado, borrar);
    borrar.addEventListener('click', () => {
        if (ui.nueva === h && !ui.items.includes(h)) { descartar(h); return; }   // nunca se guardó: no hay nada que confirmar
        ui.confirmando = h.id; pintarLista();
    });
    if (ui.confirmando === h.id) {
        borrar.hidden = true;
        const si = el('button', { type: 'button', class: 'eh-btn eh-btn-rojo', text: 'Sí, eliminar esta historia' });
        const no = el('button', { type: 'button', class: 'eh-btn', text: 'Cancelar' });
        si.addEventListener('click', () => eliminar(h));
        no.addEventListener('click', () => { ui.confirmando = null; pintarLista(); });
        pie.append(el('div', { class: 'eh-confirma', role: 'alertdialog', 'aria-label': 'Confirmar eliminación' },
            el('p', { text: 'Se elimina solo esta historia. Tus preguntas, tus ideas clave y tu práctica no cambian, y no se puede deshacer.' }),
            el('div', { class: 'eh-fila' }, si, no)));
    }
    form.append(pie);
    return form;
}

function eliminar(h) {
    clearTimeout(ui.temporizador); ui.temporizador = null; if (ui.pendiente === h) ui.pendiente = null;
    const r = ui.datos.borrarHistoria(h.id);
    if (!r.ok) { avisar('No se pudo eliminar la historia. Inténtalo de nuevo.'); ui.confirmando = null; pintarLista(); return; }
    ui.items = ui.items.filter((x) => x.id !== h.id);
    ui.abierta = null; ui.confirmando = null; pintarLista();
}
function descartar(h) { if (ui.nueva === h) ui.nueva = null; ui.abierta = null; pintarLista(); }

// ───────── lista ─────────
function tarjeta(h) {
    const abierta = ui.abierta === h.id;
    const cab = el('button', { type: 'button', class: 'eh-card-cab', 'aria-expanded': String(abierta), 'aria-controls': `eh-cuerpo-${h.id}` },
        el('span', {}, el('i', { class: 'eh-flecha', text: abierta ? '▾' : '▸' }), el('span', { 'data-titulo': h.id, text: h.titulo || 'Historia sin título' })),
        el('span', { class: 'eh-card-meta', 'data-meta': h.id, text: textoCompetencias(h) }));
    cab.addEventListener('click', () => { guardarPendiente(); ui.confirmando = null; ui.abierta = abierta ? null : h.id; pintarLista(); });
    const card = el('article', { class: `eh-card${abierta ? ' eh-card-abierta' : ''}`, id: 'historia-' + h.id }, cab);
    if (abierta) {
        const cuerpo = el('div', { class: 'eh-cuerpo', id: `eh-cuerpo-${h.id}` });
        cuerpo.append(formulario(h));
        cuerpo.append(panelEjemplo(h, cuerpo));
        card.append(cuerpo);
    }
    return card;
}

function pintarLista() {
    const cont = $('#ehLista'); cont.replaceChildren();
    const lista = todas();
    if (!lista.length) cont.append(el('p', { class: 'eh-vacio', text: 'Todavía no guardas ninguna historia. Toca una situación de arriba o empieza una en blanco.' }));
    lista.forEach((h) => cont.append(tarjeta(h)));
}

function empezar(origen) {
    guardarPendiente();
    if (ui.nueva) ui.nueva = null;   // la anterior estaba vacía: se descarta
    ui.nueva = { id: nuevoId(), ...historiaNueva(origen), actualizado: 0 };
    ui.abierta = ui.nueva.id; ui.confirmando = null;
    pintarLista();
    const campo = document.getElementById(`eh-situacion-${ui.nueva.id}`);
    if (campo) { campo.scrollIntoView({ block: 'center', behavior: 'smooth' }); campo.focus({ preventScroll: true }); }
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    ui.datos = crearEntrevistaEstado(SigaEstado, { almacen: window.localStorage, uid: SigaEstado.uid() });
    try { ui.preguntas = (await obtenerBanco()).preguntas; } catch (e) { console.warn('Mis historias: no se cargaron las preguntas', e); ui.preguntas = []; }
    ui.items = ui.datos.leerHistorias();

    const sit = $('#ehSituaciones');
    SITUACIONES.forEach((s, i) => { const b = el('button', { type: 'button', class: 'eh-sit', style: `--c:${COLORES_SITUACION[i % COLORES_SITUACION.length]}`, text: s.titulo }); b.addEventListener('click', () => empezar(s.id)); sit.append(b); });
    $('#ehNueva').addEventListener('click', () => empezar(''));

    ui.datos.alCambiarHistorias(() => {
        const escribiendo = ui.pendiente || (document.activeElement && document.activeElement.closest && document.activeElement.closest('.eh-form'));
        if (escribiendo) { avisar('Una historia cambió desde otro dispositivo. Cuando termines de escribir, vuelve a abrir la página para verla.'); return; }
        ui.items = ui.datos.leerHistorias(); if (ui.abierta && !todas().some((h) => h.id === ui.abierta)) ui.abierta = null; pintarLista();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPendiente(); });
    window.addEventListener('pagehide', guardarPendiente);
    // Llegar con un enlace de Aprende (#id) abre esa historia.
    const deEnlace = decodeURIComponent(location.hash.slice(1));
    if (ui.items.some((h) => h.id === deEnlace)) ui.abierta = deEnlace;
    // Llegar desde el CV con «Usar como punto de partida»: formulario temporal con la situación precargada. Asignar el valor no dispara
    // «input», así que NADA se guarda hasta que el alumno escriba o cambie algo; si solo mira y se va, no queda ninguna historia.
    const semilla = tomarSemilla();
    if (semilla) {
        ui.nueva = { id: nuevoId(), ...historiaNueva(''), titulo: semilla.titulo, situacion: semilla.texto, actualizado: 0 };
        ui.abierta = ui.nueva.id;
    }
    pintarLista();
    if (semilla) { const campo = document.getElementById(`eh-situacion-${ui.nueva.id}`); if (campo) { campo.scrollIntoView({ block: 'center' }); campo.focus({ preventScroll: true }); } }
    else if (ui.abierta) { const t = document.getElementById('historia-' + ui.abierta); if (t) t.scrollIntoView({ block: 'start' }); }
}

iniciar();
