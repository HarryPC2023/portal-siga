// js/entrevista-aprende.js — «Aprende a responder»: biblioteca de preguntas y ficha de cada una.
//
// El contenido llega SOLO por obtenerBanco() (hoy desde JS, luego desde Supabase). Lo que escribe el alumno (sus ideas clave)
// se guarda como texto en SigaEstado vía entrevista-estado.js. No hay IA ni se inventa experiencia: los ejemplos son ficticios y orientativos.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, validarBanco } from './entrevista-contenido.js?v=1';
import { crearEntrevistaEstado, MAX_IDEAS, MAX_TITULO, MAX_DETALLE } from './entrevista-estado.js?v=1';

const PAGINA = 6;
const LS_OCULTAR = 'siga_entrevista_ocultar_ideas';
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

const ui = { banco: null, datos: null, filtro: null, pagina: 1 };
let ejemploIdx = 0;

function leerOcultar() { try { return localStorage.getItem(LS_OCULTAR) === '1'; } catch { return false; } }
function guardarOcultar(v) { try { localStorage.setItem(LS_OCULTAR, v ? '1' : '0'); } catch { /* sin almacenamiento: queda solo en pantalla */ } }

function avisar(texto) {
    const a = $('#eaAviso');
    a.textContent = texto; a.hidden = false;
}

function categoria(id) { return ui.banco.categorias.find((c) => c.id === id); }

// ───────── biblioteca ─────────
function pintarChips() {
    const mk = (id, nombre, color) => {
        const b = el('button', { type: 'button', class: 'ea-chip', style: `--c:${color}`, 'aria-pressed': String(ui.filtro === id), text: nombre });
        b.addEventListener('click', () => { ui.filtro = id; ui.pagina = 1; pintarChips(); pintarBiblioteca(); });
        return b;
    };
    $('#eaChips').replaceChildren(mk(null, 'Todas', '#7A1CFF'), ...ui.banco.categorias.map((c) => mk(c.id, c.nombre, c.color)));
}

function pintarPaginador(total) {
    const nav = $('#eaPag');
    const paginas = Math.ceil(total / PAGINA);
    nav.hidden = paginas <= 1;
    if (nav.hidden) { nav.replaceChildren(); return; }
    const desde = (ui.pagina - 1) * PAGINA + 1, hasta = Math.min(total, ui.pagina * PAGINA);
    const b = (texto, p, { actual = false, apagado = false, etiqueta } = {}) => {
        const x = el('button', { type: 'button', 'aria-label': etiqueta || `Página ${p}`, text: texto });
        if (actual) x.setAttribute('aria-current', 'page');
        if (apagado) x.disabled = true; else x.addEventListener('click', () => { ui.pagina = p; pintarBiblioteca(); $('#eaChips').scrollIntoView({ block: 'start' }); });
        return x;
    };
    const nums = [];
    for (let p = 1; p <= paginas; p += 1) nums.push(b(String(p), p, { actual: p === ui.pagina }));
    nav.replaceChildren(
        el('p', { text: `Mostrando ${desde === hasta ? desde : `${desde}–${hasta}`} de ${total} · Página ${ui.pagina} de ${paginas}` }),
        el('div', {}, b('‹ Anterior', ui.pagina - 1, { apagado: ui.pagina === 1, etiqueta: 'Página anterior' }), ...nums,
            b('Siguiente ›', ui.pagina + 1, { apagado: ui.pagina === paginas, etiqueta: 'Página siguiente' })));
}

function pintarBiblioteca() {
    const res = ui.datos.resumen();
    const lista = ui.banco.preguntas.filter((p) => !ui.filtro || p.categoria === ui.filtro);
    ui.pagina = Math.min(ui.pagina, Math.max(1, Math.ceil(lista.length / PAGINA)));
    const visibles = lista.slice((ui.pagina - 1) * PAGINA, ui.pagina * PAGINA);
    const tarjetas = visibles.map((p) => {
        const c = categoria(p.categoria) || { nombre: '', color: '#7A1CFF' };
        const n = res.get(p.id) || 0;
        const card = el('button', { type: 'button', class: 'ea-card', style: `--c:${c.color}` },
            el('span', { class: 'ea-card-cat', text: c.nombre }),
            el('h3', { text: p.pregunta }),
            el('span', { class: `ea-estado${n ? ' ea-estado-ok' : ''}`, text: n ? `Ideas clave guardadas (${n})` : 'Sin empezar' }));
        card.addEventListener('click', () => { location.hash = p.id; });
        return card;
    });
    $('#eaGrid').replaceChildren(...(tarjetas.length ? tarjetas : [el('p', { text: 'Todavía no hay preguntas en esta categoría.' })]));
    pintarPaginador(lista.length);
}

// ───────── detalle ─────────
function paso(n, titulo, color, ...hijos) {
    return el('section', { class: 'ea-paso', style: `--c:${color}` }, el('h2', {}, el('b', { text: String(n) }), titulo), ...hijos);
}

function pintarDetalle(p) {
    const c = categoria(p.categoria) || { nombre: '', color: '#7A1CFF' };
    const f = p.ficha;
    const est = ui.banco.estructuras[f.estructura];
    const volver = el('button', { type: 'button', class: 'ea-volver' }, '← Todas las preguntas');
    volver.addEventListener('click', () => { location.hash = ''; });

    // Ideas en edición (copia local; solo se guarda con «Guardar»).
    let ideas = ui.datos.leerIdeas(p.id);
    let guardadas = ideas.length;
    const campos = el('div');
    const msg = el('span', { class: 'ea-msg', role: 'status' });
    const btnMas = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: '+ Agregar idea' });
    const contEjemplo = el('div');

    function sincronizarIdeasDesdeCampos() {
        ideas = [...campos.querySelectorAll('.ea-idea')].map((d) => ({ t: d.querySelector('input').value, d: d.querySelector('textarea').value }));
    }
    function pintarCampos() {
        const total = Math.max(ideas.length, Math.min(f.ideasGuia.length, MAX_IDEAS), 1);
        while (ideas.length < total) ideas.push({ t: '', d: '' });
        campos.replaceChildren(...ideas.map((i, k) => {
            const guia = f.ideasGuia[k] ? f.ideasGuia[k].pregunta : 'Otra idea que quieras recordar';
            const idIn = `ea-t-${k}`;
            const inp = el('input', { id: idIn, type: 'text', maxlength: MAX_TITULO, placeholder: 'Idea breve (no un párrafo)' });
            inp.value = i.t;
            const ta = el('textarea', { maxlength: MAX_DETALLE, 'aria-label': `Detalle opcional de la idea ${k + 1}`, placeholder: 'Detalle opcional' });
            ta.value = i.d;
            return el('div', { class: 'ea-idea' }, el('label', { for: idIn, text: guia }), inp, ta);
        }));
        btnMas.hidden = ideas.length >= MAX_IDEAS;
    }
    btnMas.addEventListener('click', () => { sincronizarIdeasDesdeCampos(); if (ideas.length < MAX_IDEAS) ideas.push({ t: '', d: '' }); pintarCampos(); });

    function pintarEjemplo() {
        if (!guardadas) {
            contEjemplo.replaceChildren(el('div', { class: 'ea-bloqueo', text: 'Guarda al menos una idea clave y se desbloquea un ejemplo orientativo. Así lo usas para comparar, no para copiar.' }));
            return;
        }
        const e = f.ejemplos[ejemploIdx % f.ejemplos.length];
        const otro = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Ver otro ejemplo' });
        otro.hidden = f.ejemplos.length < 2;
        otro.addEventListener('click', () => { ejemploIdx += 1; pintarEjemplo(); });
        contEjemplo.replaceChildren(
            el('p', { class: 'ea-nota', text: 'Ejemplo ficticio de otra carrera. Sirve para ver la forma, no el contenido: tu respuesta debe salir de tu experiencia real.' }),
            el('div', { class: 'ea-ejemplo' }, el('b', { text: e.perfil }), el('span', { text: e.texto })),
            otro);
    }

    const btnGuardar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${c.color}`, text: 'Guardar' });
    btnGuardar.addEventListener('click', () => {
        sincronizarIdeasDesdeCampos();
        const r = ui.datos.guardarIdeas(p.id, ideas);
        if (!r.ok) { msg.textContent = 'No se pudo guardar. Inténtalo de nuevo.'; return; }
        ideas = r.ideas; guardadas = r.ideas.length;
        pintarCampos(); pintarEjemplo();
        msg.textContent = guardadas ? 'Guardado.' : 'No hay ideas con contenido: la pregunta vuelve a «Sin empezar».';
    });

    const ocultar = el('input', { type: 'checkbox', id: 'eaOcultar' });
    ocultar.checked = leerOcultar();
    ocultar.addEventListener('change', () => guardarOcultar(ocultar.checked));

    const aviso = el('p', { class: 'ea-msg', role: 'status' });
    const btnPracticar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${c.color}`, text: 'Practicar esta pregunta' });
    const btnSesion = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Añadir a una sesión' });
    [btnPracticar, btnSesion].forEach((b) => b.addEventListener('click', () => { aviso.textContent = '«' + b.textContent + '» se está construyendo y estará lista pronto.'; }));
    const reprev = el('div', { hidden: true }, el('ul', {}, f.repreguntas.map((r) => el('li', { text: r }))));
    const btnRep = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Ver repregunta posible' });
    btnRep.addEventListener('click', () => { reprev.hidden = !reprev.hidden; });

    const verHistoria = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Ver historia' });
    const avisoHist = el('p', { class: 'ea-msg', role: 'status' });
    verHistoria.addEventListener('click', () => { avisoHist.textContent = '«Mis historias» se está construyendo y estará lista pronto.'; });

    pintarCampos(); pintarEjemplo();

    $('#eaDetalle').replaceChildren(
        volver,
        el('div', { class: 'ea-det-cab' },
            el('span', { class: 'ea-pildora', style: `color:${c.color};border-color:${c.color}`, text: c.nombre.toUpperCase() }),
            el('h1', { text: p.pregunta }),
            p.variantes.length ? el('p', { class: 'ea-vars', text: 'También pueden preguntarlo así: ' + p.variantes.join(' · ') }) : null),
        paso(1, '¿Qué busca quien entrevista?', c.color, el('p', { text: f.intencion })),
        paso(2, 'Tu información', c.color,
            el('p', { text: 'Antes de armar tu respuesta, piensa qué datos reales tuyos podrías usar:' }),
            el('ul', {}, f.informacion.map((i) => el('li', { text: i }))),
            el('p', { class: 'ea-nota', text: 'Si ya tienes una historia que encaja, puedes revisarla. Es solo una sugerencia: no se agrega sola a tus ideas.' }),
            el('div', { class: 'ea-fila' }, verHistoria, avisoHist)),
        paso(3, 'Orientación', c.color,
            el('p', { class: 'ea-sub', text: 'Estructura sugerida: ' + est.nombre }),
            el('ol', {}, est.pasos.map((s) => el('li', { text: s }))),
            el('p', { class: 'ea-sub', text: 'Preguntas para pensar' }),
            el('ul', {}, f.preguntasGuia.map((g) => el('li', { text: g })))),
        paso(4, 'Mis ideas clave', c.color,
            el('p', { text: `Anota hasta ${MAX_IDEAS} ideas breves. No escribas la respuesta completa: son recordatorios para hablar con naturalidad.` }),
            campos,
            el('div', { class: 'ea-fila' }, btnMas, btnGuardar, msg),
            el('div', { class: 'ea-fila ea-ocultas' }, ocultar, el('label', { for: 'eaOcultar', text: 'Ocultar mis ideas al practicar' }))),
        paso(5, 'Ejemplo orientativo', c.color, contEjemplo),
        paso(6, 'Practicar', c.color,
            el('div', { class: 'ea-fila' }, btnPracticar, btnSesion, btnRep), aviso, reprev));
}

// ───────── navegación (el hash es el id de la pregunta: sirve el botón «atrás») ─────────
function mostrar() {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    const p = id && ui.banco.preguntas.find((x) => x.id === id);
    $('#eaBiblioteca').hidden = !!p;
    $('#eaDetalle').hidden = !p;
    if (p) { ejemploIdx = 0; pintarDetalle(p); } else pintarBiblioteca();
    window.scrollTo({ top: 0 });
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    ui.banco = await obtenerBanco();
    const problemas = validarBanco(ui.banco);
    if (problemas.length) console.warn('Banco de entrevista con problemas:', problemas);
    ui.datos = crearEntrevistaEstado(SigaEstado);
    ui.datos.alCambiar(() => { if (!$('#eaBiblioteca').hidden) pintarBiblioteca(); });
    document.querySelectorAll('[data-pronto]').forEach((b) => b.addEventListener('click', () => avisar('«' + b.dataset.pronto + '» se está construyendo y estará lista pronto.')));
    pintarChips();
    window.addEventListener('hashchange', mostrar);
    mostrar();
}

iniciar();
