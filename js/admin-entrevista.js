// js/admin-entrevista.js — Pestaña «Entrevista» del Admin (control editorial de las fichas de «Prepárate para tu Entrevista»).
//
// Qué hace:
//   · Muestra el estado de revisión de cada ficha (Vigente · Sin revisar · Revisión vencida · No aplica), calculado por la base en hora de Lima.
//   · «Pendiente» no es un estado: es sin revisar, vencida o con revisión extraordinaria solicitada.
//   · Las fichas con control viven en la barra desplegable «Fichas con enlaces externos» (cerrada por defecto; se abre sola si hay pendientes).
//     Cada una muestra sus enlaces con «Abrir» y un solo botón, «Ya comprobé que abren»: registra la fecha de hoy.
//     El motivo y las fuentes se arman solos a partir de los recursos de la ficha. NO modifica la ficha.
//   · «Solicitar / Resolver revisión extraordinaria»: solo enciende o apaga el indicador. No cambia fechas ni fuentes.
//   · «Descargar respaldo»: copia de las dos tablas en un JSON.
// La lista de preguntas (pestañas Generales y Técnicas, cuadrícula y panel) vive en admin-entrevista-preguntas.js.
// Importar preguntas y catálogo (JSON) y el catálogo de carreras viven en admin-entrevista-importar.js.
// Editar el contenido de una ficha suelta NO está aquí todavía.
//
// Se carga desde admin.js, igual que admin-proyectos.js:
//     import { iniciarEntrevistaAdmin } from './admin-entrevista.js?v=1';
//     iniciarEntrevistaAdmin({ confirmarAccion });
//
// La seguridad real está en la base (RLS, vista y funciones solo para el correo de Harry); esto es solo la pantalla.
import { supabase } from './auth-siga.js?v=9';
import { CATEGORIAS, urlOficial } from './entrevista-contenido.js?v=1';
import { iniciarBancoAdmin } from './admin-entrevista-importar.js?v=1';
import { iniciarPreguntasAdmin } from './admin-entrevista-preguntas.js?v=1';
import {
    ESTADOS, TEXTO_EXTRAORDINARIA, fechaCorta,
    contarFiltros, resumenAviso, esPendiente,
} from './entrevista-revision.js?v=1';

const $ = (id) => document.getElementById(id);

let ayuda = { confirmarAccion: null };
let panel = null;
let tabBtn = null;
let filas = [];                 // filas de la vista entrevista_control_estado
let barraManual = false;        // true cuando Harry abrió o cerró la barra: ya no se abre sola
let preguntasApi = null;
let recursos = {};              // id de ficha → enlaces (recursos) que se comprueban
let cargado = false;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const categoria = (id) => CATEGORIAS.find((c) => c.id === id);

function msg(id, texto, tipo = 'exito') {
    const m = $(id);
    if (!m) return;
    m.textContent = texto;
    m.className = texto ? `admin-msg ${tipo}` : 'admin-msg';
}

function pintarGlobito(n) {
    if (!tabBtn) return;
    let g = tabBtn.querySelector('.admin-tab-globito');
    if (!n) { if (g) g.remove(); return; }
    if (!g) {
        g = document.createElement('span');
        g.className = 'admin-tab-globito';
        tabBtn.appendChild(g);
    }
    g.textContent = n > 99 ? '99+' : String(n);
}

// ───────────── Datos ─────────────
async function cargar() {
    const { data, error } = await supabase.from('entrevista_control_estado').select('*').order('orden', { ascending: true });
    if (error) {
        console.warn('Entrevista (Admin): no se pudo leer el estado de revisión', error);
        cargado = false;
        $('entResumen').textContent = 'No se pudo cargar el estado de revisión. Revisa tu conexión y vuelve a abrir la pestaña.';
        $('entBarraCuerpo').innerHTML = '';
        return;
    }
    filas = data || [];
    const ids = filas.filter((f) => f.tiene_control).map((f) => f.id);
    recursos = {};
    if (ids.length) {
        const r = await supabase.from('entrevista_preguntas').select('id, ficha').in('id', ids);
        if (r.error) console.warn('Entrevista (Admin): no se pudieron leer los enlaces de las fichas', r.error);
        else (r.data || []).forEach((x) => {
            const l = x.ficha && x.ficha.recursos;
            recursos[x.id] = Array.isArray(l) ? l.filter((q) => q && q.texto && urlOficial(q.url)) : [];
        });
    }
    cargado = true;
    pintar();
}

// ───────────── Pantalla ─────────────
function pintarAviso() {
    const a = resumenAviso(filas);
    const caja = $('entAviso');
    caja.className = `ent-aviso ${a.tipo === 'amarillo' ? 'ent-aviso-amarillo' : 'ent-aviso-verde'}`;
    caja.textContent = a.texto;
}

function pintarCabecera() {
    const c = contarFiltros(filas);
    const conControl = filas.filter((f) => f.tiene_control).length;
    $('entResumen').textContent = filas.length
        ? `${filas.length} fichas · ${conControl} con control de revisión · ${c.pendiente} ${c.pendiente === 1 ? 'pendiente' : 'pendientes'}`
        : 'Todavía no hay fichas cargadas en Supabase.';
    pintarGlobito(c.pendiente);
}

function chips(f) {
    const cat = categoria(f.categoria);
    const e = ESTADOS[f.estado_revision] || ESTADOS.no_aplica;
    let h = `<span class="ent-chip ${e.clase}">${esc(e.texto)}</span>`;
    if (f.revision_extraordinaria) h += `<span class="ent-chip ent-extra">${esc(TEXTO_EXTRAORDINARIA)}</span>`;
    if (cat) h += `<span class="ent-chip ent-cat" style="border-color:${esc(cat.color)}">${esc(cat.nombre)}</span>`;
    if (f.estado_ficha && f.estado_ficha !== 'publicada') h += `<span class="ent-chip ent-na">Ficha: ${esc(f.estado_ficha)}</span>`;
    return h;
}

function datosRevision(f) {
    if (!f.tiene_control) {
        return '<p class="ent-meta">Esta ficha no tiene control de revisión: su contenido no depende de normas ni de cifras que cambien.</p>';
    }
    const partes = [`Se revisa cada ${esc(f.meses_revision)} ${f.meses_revision === 1 ? 'mes' : 'meses'}`];
    partes.push(f.revisado_en ? `Última revisión: ${esc(fechaCorta(f.revisado_en))}` : 'Todavía no se ha revisado');
    if (f.proxima_revision_en) partes.push(`Próxima: ${esc(fechaCorta(f.proxima_revision_en))}`);
    let h = `<p class="ent-meta">${partes.join(' · ')}</p>`;
    if (Array.isArray(f.fuentes) && f.fuentes.length) {
        h += `<p class="ent-etiqueta">Enlaces comprobados</p><ul class="ent-fuentes">${f.fuentes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    }
    return h;
}

function panelEnlaces(f) {
    const lista = recursos[f.id] || [];
    if (!lista.length) {
        return '<p class="ent-ayuda">No se pudieron cargar los enlaces de esta ficha. Cierra y vuelve a abrir la pestaña.</p>';
    }
    const items = lista.map((r) => `<li><span>${esc(r.texto)}</span><a class="da-btn ent-abrir" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir</a></li>`).join('');
    return `
        <div class="ent-enlaces">
            <p class="ent-etiqueta">Enlaces de esta ficha</p>
            <ul class="ent-lista-enlaces">${items}</ul>
            <p class="ent-ayuda">Abre cada enlace. Si todos cargan, pulsa el botón: SIGA guarda la fecha de hoy y la próxima revisión se calcula desde hoy (${esc(f.meses_revision)} ${f.meses_revision === 1 ? 'mes' : 'meses'}).</p>
            <div class="ent-acciones">
                <button type="button" class="admin-form-submit ent-confirmar" data-accion="confirmar">Ya comprobé que abren</button>
            </div>
            <p class="admin-msg" data-msg="${esc(f.id)}"></p>
        </div>`;
}

function itemHTML(f) {
    let enlaces = '';
    let acciones = '';
    if (f.tiene_control) {
        enlaces = panelEnlaces(f);
        acciones = `<div class="ent-acciones">
            <button type="button" class="da-btn" data-accion="${f.revision_extraordinaria ? 'resolver' : 'solicitar'}">${f.revision_extraordinaria ? 'Resolver revisión extraordinaria' : 'Solicitar revisión extraordinaria'}</button>
        </div>`;
    }
    return `
        <div class="admin-item ent-item" data-id="${esc(f.id)}">
            <div class="ent-chips">${chips(f)}</div>
            <h4 class="ent-titulo">${esc(f.pregunta)}</h4>
            ${datosRevision(f)}
            ${enlaces}
            ${acciones}
        </div>`;
}

function pintarBarra() {
    const conControl = filas.filter((f) => f.tiene_control);
    const pend = conControl.filter(esPendiente);
    const proxima = conControl.map((f) => f.proxima_revision_en).filter(Boolean).sort()[0];
    let resumen;
    if (!conControl.length) resumen = '<span class="ent-meta">Ninguna ficha tiene enlaces para comprobar.</span>';
    else if (pend.length) resumen = `<span class="ent-chip ent-sin">${pend.length} ${pend.length === 1 ? 'pendiente' : 'pendientes'}</span>`;
    else resumen = `<span class="ent-chip ent-vigente">Todo vigente</span>${proxima ? `<span class="ent-meta">Próxima revisión: ${esc(fechaCorta(proxima))}</span>` : ''}`;
    $('entBarraResumen').innerHTML = resumen;
    $('entBarraCuerpo').innerHTML = conControl.length
        ? conControl.map(itemHTML).join('')
        : '<p class="admin-vacio">Cuando una ficha dependa de enlaces externos, aparecerá aquí para comprobarlos una vez al año.</p>';
    // Se abre sola mientras haya algo pendiente, salvo que Harry ya la haya abierto o cerrado a mano.
    if (!barraManual) $('entBarra').open = pend.length > 0;
}

function pintar() {
    if (!panel) return;
    pintarAviso();
    pintarCabecera();
    pintarBarra();
}

// ───────────── Acciones ─────────────
async function llamar(nombre, args, errorTexto) {
    const { error } = await supabase.rpc(nombre, args);
    if (error) {
        console.warn(`Entrevista (Admin): ${nombre}`, error);
        const detalle = error.code === '42501' ? 'No tienes permiso para esta acción.'
            : error.code === '23514' ? 'La base rechazó las fuentes o el motivo: revisa que sean identificables.'
            : errorTexto;
        return detalle;
    }
    return null;
}

// Fecha de hoy en Lima como dd/mm/aaaa, sin depender de la zona horaria del navegador.
function hoyLima() {
    const [y, m, d] = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' }).split('-');
    return `${d}/${m}/${y}`;
}

async function confirmarRevision(f, caja) {
    const m = caja.querySelector(`[data-msg="${CSS.escape(f.id)}"]`);
    const decir = (t, tipo = 'error') => { m.textContent = t; m.className = t ? `admin-msg ${tipo}` : 'admin-msg'; };
    const lista = recursos[f.id] || [];
    if (!lista.length) { decir('Esta ficha no tiene enlaces cargados. Vuelve a abrir la pestaña.'); return; }
    const fecha = hoyLima();
    const fuentes = lista.map((r) => `${r.texto} — enlace comprobado el ${fecha}`.slice(0, 500));
    const boton = caja.querySelector('.ent-confirmar');
    boton.disabled = true; decir('Guardando…', 'exito');
    const fallo = await llamar('entrevista_marcar_revisada', { p_id: f.id, p_fuentes: fuentes, p_motivo: 'fuentes-revisadas' }, 'No se pudo guardar la revisión. Inténtalo otra vez.');
    boton.disabled = false;
    if (fallo) { decir(fallo); return; }
    await cargar();
    msg('entMsg', `«${f.pregunta}» quedó comprobada hoy.`);
}

async function cambiarExtraordinaria(f, solicitada) {
    msg('entMsg', 'Guardando…');
    const fallo = await llamar('entrevista_revision_extraordinaria', { p_id: f.id, p_solicitada: solicitada }, 'No se pudo cambiar el indicador. Inténtalo otra vez.');
    if (fallo) { msg('entMsg', fallo, 'error'); return; }
    await cargar();
    msg('entMsg', solicitada ? `Revisión extraordinaria solicitada para «${f.pregunta}».` : `Revisión extraordinaria resuelta para «${f.pregunta}».`);
}

async function alClicLista(e) {
    const boton = e.target.closest('[data-accion]');
    const item = e.target.closest('.ent-item');
    if (!item || !boton) return;
    const f = filas.find((x) => x.id === item.dataset.id);
    if (!f) return;
    const accion = boton.dataset.accion;
    if (accion === 'confirmar') { await confirmarRevision(f, item); return; }
    if (accion === 'solicitar') { await cambiarExtraordinaria(f, true); return; }
    if (accion === 'resolver') { await cambiarExtraordinaria(f, false); }
}

async function descargarRespaldo() {
    const boton = $('entRespaldo');
    boton.disabled = true; msg('entMsgRespaldo', 'Preparando el respaldo…');
    try {
        const [p, c] = await Promise.all([
            supabase.from('entrevista_preguntas').select('*').order('orden', { ascending: true }).limit(5000),
            supabase.from('entrevista_control').select('*').limit(5000),
        ]);
        if (p.error) throw p.error;
        if (c.error) throw c.error;
        const hoy = new Date().toISOString().slice(0, 10);
        const archivo = new Blob([JSON.stringify({ fecha: hoy, preguntas: p.data, control: c.data }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(archivo);
        const a = document.createElement('a');
        a.href = url; a.download = `entrevista_respaldo_${hoy}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        msg('entMsgRespaldo', `Listo: ${p.data.length} fichas y ${c.data.length} controles en ${a.download}.`);
    } catch (e) {
        console.warn('Entrevista (Admin): no se pudo hacer el respaldo', e);
        msg('entMsgRespaldo', 'No se pudo descargar el respaldo. Inténtalo otra vez.', 'error');
    } finally { boton.disabled = false; }
}

// ───────────── Pestaña ─────────────
function construirPestana() {
    const primera = document.querySelector('.admin-tab');
    const ultimoPanel = $('panelVistaIntranotas') || document.querySelector('.admin-panel:last-of-type');
    if (!primera || !ultimoPanel) return false;

    tabBtn = document.createElement('button');
    tabBtn.type = 'button';
    tabBtn.className = 'admin-tab';
    tabBtn.dataset.tab = 'entrevista';
    tabBtn.textContent = 'Entrevista';
    primera.parentElement.appendChild(tabBtn);

    panel = document.createElement('div');
    panel.id = 'panelEntrevista';
    panel.className = 'admin-panel';
    panel.style.display = 'none';
    panel.innerHTML = `
        <div class="da-cab">
            <div><h3>Prepárate para tu Entrevista: revisión de fichas</h3><p class="da-resumen" id="entResumen">Cargando…</p></div>
        </div>

        <div class="ent-aviso ent-aviso-verde" id="entAviso" role="status">Cargando…</div>
        <p class="admin-msg" id="entMsg"></p>

        <details class="ent-barra" id="entBarra">
            <summary class="ent-barra-sum" id="entBarraSum">
                <span class="ent-barra-tit">Fichas con enlaces externos</span>
                <span class="ent-barra-res" id="entBarraResumen"></span>
                <span class="ent-barra-ver">Revisar</span>
            </summary>
            <div class="ent-barra-cuerpo" id="entBarraCuerpo"><p class="admin-vacio">Cargando…</p></div>
        </details>

        <div id="entPreguntas"></div>

        <div id="entBanco"></div>

        <div class="admin-form-caja">
            <h2 class="admin-form-titulo">Respaldo de las fichas</h2>
            <p class="ent-ayuda">Descarga las fichas y su control de revisión en un archivo JSON. Guárdalo en tu computadora: es tu copia por si algo se daña en Supabase.</p>
            <div class="ent-acciones"><button type="button" class="da-btn" id="entRespaldo">Descargar respaldo (JSON)</button></div>
            <p class="admin-msg" id="entMsgRespaldo"></p>
        </div>`;
    ultimoPanel.parentElement.appendChild(panel);

    // Mostrar este panel al tocar la pestaña (mismo patrón que Proyectos).
    tabBtn.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach((b) => b.classList.toggle('activo', b === tabBtn));
        document.querySelectorAll('.admin-panel').forEach((p) => { p.style.display = p === panel ? 'flex' : 'none'; });
        if (!cargado) cargar();
    });
    // Ocultarlo al elegir cualquier otra pestaña, también las que se creen después de esta.
    document.addEventListener('click', (e) => {
        const b = e.target.closest('.admin-tab');
        if (b && b !== tabBtn) panel.style.display = 'none';
    });
    return true;
}

function conectar() {
    $('entRespaldo').addEventListener('click', descargarRespaldo);
    $('entBarraSum').addEventListener('click', () => { barraManual = true; });
    $('entBarraCuerpo').addEventListener('click', alClicLista);
    // Lista de preguntas (cuadrícula, filtros y panel de detalle) y, aparte, el importador con el catálogo.
    // Al publicar, validar o importar se refresca también el estado de revisión de arriba.
    preguntasApi = iniciarPreguntasAdmin({ contenedor: $('entPreguntas'), cliente: supabase, confirmarAccion: ayuda.confirmarAccion, alCambiar: () => cargar() });
    iniciarBancoAdmin({
        contenedor: $('entBanco'), cliente: supabase, confirmarAccion: ayuda.confirmarAccion,
        alCambiar: () => { cargar(); if (preguntasApi) preguntasApi.recargar(); },
    });
}

// ───────────── Punto de entrada ─────────────
export function iniciarEntrevistaAdmin(ayudantes = {}) {
    ayuda = { ...ayuda, ...ayudantes };
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/admin-entrevista.css?v=1';
    document.head.appendChild(css);
    if (!construirPestana()) return;
    conectar();
    cargar();   // al abrir Admin, para que el globito muestre cuántas fichas esperan revisión
}
