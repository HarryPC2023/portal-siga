// js/entrevista-historias.js — «Mis historias»: experiencias del alumno que le sirven para responder varias preguntas.
//
// Se guarda como texto en SigaEstado (una fila por historia) y se guarda sola mientras escribe. Las preguntas relacionadas se calculan
// con las competencias que el alumno marca; nunca se agregan solas a sus ideas clave. Eliminar una historia no toca nada más.
// La situación se elige con un rodillo (entrevista-historias-rodillo.js); el editor muestra UNA pregunta a la vez, con su ejemplo al lado.
import { tomarSemilla } from './entrevista-semilla.js?v=1';
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco } from './entrevista-contenido.js?v=1';
import { crearEntrevistaEstado } from './entrevista-estado.js?v=2';
import {
    SITUACIONES, COMPETENCIAS, CAMPOS, GUIA_GENERAL, INICIOS, CONSEJO, MAX_TITULO, MAX_CAMPO,
    situacionPorId, historiaNueva, nombreCompetencia, sugerirPreguntas,
} from './entrevista-historias-nucleo.js?v=3';
import { crearSelector } from './entrevista-historias-rodillo.js?v=1';

const LS_EJEMPLO = 'siga_entrevista_ocultar_ejemplo';   // '1' oculto · '0' visible · sin valor: visible en computador, plegado en celular
const ESPERA_GUARDAR = 700;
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
// paso = pregunta que se muestra en la tarjeta abierta (0-3 los cuatro campos, 4 las competencias)
const ui = { datos: null, preguntas: [], items: [], nueva: null, abierta: null, paso: 0, pendiente: null, temporizador: null, confirmando: null };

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

// ───────── ejemplo de referencia (muestra solo lo que corresponde a la pregunta que se está contestando) ─────────
function panelEjemplo(h, cuerpo) {
    const ej = (situacionPorId(h.origen) || situacionPorId('grupo')).ejemplo;
    const aside = el('aside', { class: 'eh-ejemplo', 'aria-label': 'Ejemplo de referencia' });
    const contenido = el('div', { class: 'eh-ej-contenido' });
    const boton = el('button', { type: 'button', class: 'eh-ej-toggle' });
    const pintar = () => {
        contenido.replaceChildren(
            el('p', { class: 'eh-ej-perfil', text: ej.perfil }),
            el('p', { class: 'eh-ej-tit', text: ej.titulo }));
        if (ui.paso < CAMPOS.length) {
            const c = CAMPOS[ui.paso];
            contenido.append(el('p', { class: 'eh-ej-campo' }, el('b', { text: c.etiqueta }), ej[c.id]));
        } else {
            contenido.append(el('p', { class: 'eh-ej-campo' }, el('b', { text: 'Competencias que muestra' }), ej.competencias.map(nombreCompetencia).join(', ')),
                el('div', { class: 'eh-ej-porque' }, el('b', { text: 'Por qué funciona' }), el('ul', {}, ej.porQue.map((t) => el('li', { text: t })))));
        }
        contenido.append(el('p', { class: 'eh-ej-aviso', text: 'Es una referencia ficticia para orientarte. Tu historia debe ser la que viviste, con tus palabras.' }));
    };
    const aplicar = (oculto) => {
        contenido.hidden = oculto;
        cuerpo.classList.toggle('eh-sin-ejemplo', oculto);
        boton.textContent = oculto ? 'Ver ejemplo' : 'Ocultar ejemplo';
        boton.setAttribute('aria-expanded', String(!oculto));
    };
    boton.addEventListener('click', () => { const oculto = !contenido.hidden; guardarPreferenciaEjemplo(oculto); aplicar(oculto); });
    aside.append(el('div', { class: 'eh-ej-cab' }, el('span', { class: 'eh-ej-sello', text: 'EJEMPLO FICTICIO' }), boton), contenido);
    aplicar(ejemploOculto());
    pintar();
    return { nodo: aside, pintar };
}

// ───────── formulario: una pregunta a la vez ─────────
function construirForm(h, zona, ejemplo) {
    const guia = (situacionPorId(h.origen) || { guia: GUIA_GENERAL }).guia;
    const total = CAMPOS.length;
    const ir = (i) => { guardarPendiente(); ui.paso = i; construirForm(h, zona, ejemplo); };
    zona.replaceChildren();

    const idT = `eh-t-${h.id}`;
    const tit = el('input', { type: 'text', id: idT, maxlength: String(MAX_TITULO), value: h.titulo, placeholder: 'Un título corto que te ayude a reconocerla', autocomplete: 'off' });
    tit.addEventListener('input', () => { h.titulo = tit.value; actualizarCabecera(h); programar(h); });
    zona.append(el('div', { class: 'eh-campo' }, el('label', { for: idT, text: 'Título' }), tit));
    zona.append(el('p', { class: 'eh-consejo' }, el('b', { text: '💡 Consejo: ' }), CONSEJO));

    // pasos
    const nav = el('div', { class: 'eh-pasos', role: 'group', 'aria-label': 'Preguntas de la historia' });
    [...CAMPOS.map((c) => c.etiqueta), 'Competencias'].forEach((nombre, i) => {
        const hecho = i < total ? !!h[CAMPOS[i].id].trim() : h.competencias.length > 0;
        const b = el('button', { type: 'button', class: `eh-paso${i === ui.paso ? ' eh-paso-act' : ''}${hecho ? ' eh-paso-ok' : ''}`, 'aria-current': i === ui.paso ? 'step' : null },
            el('i', { text: hecho ? '✓' : String(i + 1) }), el('span', { text: nombre }));
        b.addEventListener('click', () => ir(i));
        nav.append(b);
    });
    zona.append(nav);

    if (ui.paso < total) {
        const c = CAMPOS[ui.paso];
        const id = `eh-${c.id}-${h.id}`;
        const ta = el('textarea', { id, maxlength: String(MAX_CAMPO), placeholder: guia[c.id] || GUIA_GENERAL[c.id] });
        ta.value = h[c.id];
        ta.addEventListener('input', () => { h[c.id] = ta.value; programar(h); });
        const inicios = el('div', { class: 'eh-inicios' }, el('span', { text: 'Para empezar:' }));
        INICIOS[c.id].forEach((t) => {
            const b = el('button', { type: 'button', class: 'eh-inicio', text: t });
            b.addEventListener('click', () => {
                const actual = ta.value.replace(/\s+$/, '');
                ta.value = (actual ? actual + ' ' + t : t).slice(0, MAX_CAMPO);
                h[c.id] = ta.value; programar(h);
                ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
            });
            inicios.append(b);
        });
        zona.append(el('div', { class: 'eh-campo' }, el('span', { class: 'eh-paso-n', text: `Pregunta ${ui.paso + 1} de ${total}` }), el('label', { for: id, text: c.etiqueta }), ta, inicios));
    } else {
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
        zona.append(el('div', { class: 'eh-campo' }, el('span', { class: 'eh-paso-n', text: 'Último paso' }), el('span', { class: 'eh-comp-tit', id: `eh-c-${h.id}`, text: 'Competencias que refleja esta historia' }), chips));
        pintarSugerencias(caja, h);
        zona.append(caja);
    }

    const anterior = el('button', { type: 'button', class: 'eh-btn', text: '‹ Anterior', disabled: ui.paso === 0 });
    anterior.addEventListener('click', () => ir(ui.paso - 1));
    const filaNav = el('div', { class: 'eh-nav' }, anterior);
    if (ui.paso < total) {
        const sig = el('button', { type: 'button', class: 'eh-btn eh-btn-azul', text: ui.paso === total - 1 ? 'Siguiente: competencias ›' : 'Siguiente ›' });
        sig.addEventListener('click', () => ir(ui.paso + 1));
        filaNav.append(sig);
    }
    zona.append(filaNav);
    zona.append(el('div', { class: 'eh-pie' }, el('span', { class: 'eh-estado', 'data-estado': h.id, role: 'status', text: 'Se guarda solo mientras escribes.' })));
    ejemplo.pintar();
}

function eliminar(h) {
    clearTimeout(ui.temporizador); ui.temporizador = null; if (ui.pendiente === h) ui.pendiente = null;
    const r = ui.datos.borrarHistoria(h.id);
    if (!r.ok) { avisar('No se pudo eliminar la historia. Inténtalo de nuevo.'); ui.confirmando = null; pintarLista(); return; }
    ui.items = ui.items.filter((x) => x.id !== h.id);
    if (ui.abierta === h.id) ui.abierta = null;
    ui.confirmando = null; pintarLista();
}
function descartar(h) { if (ui.nueva === h) ui.nueva = null; if (ui.abierta === h.id) ui.abierta = null; pintarLista(); }

// ───────── lista ─────────
// El borrado se hace desde la propia lista, con confirmación en la misma fila (sin tener que abrir la historia).
function controlBorrar(h) {
    if (ui.confirmando === h.id) {
        const si = el('button', { type: 'button', class: 'eh-btn eh-btn-rojo eh-btn-mini', text: 'Sí' });
        const no = el('button', { type: 'button', class: 'eh-btn eh-btn-mini', text: 'No' });
        si.addEventListener('click', () => eliminar(h));
        no.addEventListener('click', () => { ui.confirmando = null; pintarLista(); });
        return el('div', { class: 'eh-confirma', role: 'alertdialog', 'aria-label': 'Confirmar eliminación' }, el('span', { text: '¿Eliminar esta historia? No se puede deshacer.' }), si, no);
    }
    const b = el('button', { type: 'button', class: 'eh-btn eh-btn-borrar eh-btn-mini', text: 'Eliminar', 'aria-label': `Eliminar la historia ${h.titulo || 'sin título'}` });
    b.addEventListener('click', () => {
        if (ui.nueva === h) { descartar(h); return; }   // nunca se guardó: no hay nada que confirmar
        ui.confirmando = h.id; pintarLista();
    });
    return b;
}

function tarjeta(h) {
    const abierta = ui.abierta === h.id;
    const cab = el('button', { type: 'button', class: 'eh-card-cab', 'aria-expanded': String(abierta), 'aria-controls': `eh-cuerpo-${h.id}` },
        el('span', {}, el('i', { class: 'eh-flecha', text: abierta ? '▾' : '▸' }), el('span', { 'data-titulo': h.id, text: h.titulo || 'Historia sin título' })),
        el('span', { class: 'eh-card-meta', 'data-meta': h.id, text: textoCompetencias(h) }));
    cab.addEventListener('click', () => { guardarPendiente(); ui.confirmando = null; ui.paso = 0; ui.abierta = abierta ? null : h.id; pintarLista(); });
    const card = el('article', { class: `eh-card${abierta ? ' eh-card-abierta' : ''}`, id: 'historia-' + h.id }, el('div', { class: 'eh-card-fila' }, cab, controlBorrar(h)));
    if (abierta) {
        const cuerpo = el('div', { class: 'eh-cuerpo', id: `eh-cuerpo-${h.id}` });
        const zona = el('div', { class: 'eh-form' });
        const ejemplo = panelEjemplo(h, cuerpo);
        cuerpo.append(zona, ejemplo.nodo);
        construirForm(h, zona, ejemplo);
        card.append(cuerpo);
    }
    return card;
}

function pintarLista() {
    const cont = $('#ehLista'); cont.replaceChildren();
    const lista = todas();
    if (!lista.length) cont.append(el('p', { class: 'eh-vacio', text: 'Todavía no guardas ninguna historia. Elige una situación arriba o empieza una en blanco.' }));
    lista.forEach((h) => cont.append(tarjeta(h)));
}

function empezar(origen) {
    guardarPendiente();
    if (ui.nueva) ui.nueva = null;   // la anterior estaba vacía: se descarta
    ui.nueva = { id: nuevoId(), ...historiaNueva(origen), actualizado: 0 };
    ui.abierta = ui.nueva.id; ui.confirmando = null; ui.paso = 0;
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

    crearSelector($('#ehSelector'), {
        situaciones: SITUACIONES.map((s) => ({ id: s.id, corto: s.corto, titulo: s.titulo })),
        alEmpezar: (id) => empezar(id),
        alBlanco: () => empezar(''),
    });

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
        ui.abierta = ui.nueva.id; ui.paso = 0;
    }
    pintarLista();
    if (semilla) { const campo = document.getElementById(`eh-situacion-${ui.nueva.id}`); if (campo) { campo.scrollIntoView({ block: 'center' }); campo.focus({ preventScroll: true }); } }
    else if (ui.abierta) { const t = document.getElementById('historia-' + ui.abierta); if (t) t.scrollIntoView({ block: 'start' }); }
}

iniciar();
