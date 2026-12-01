// js/admin-entrevista.js — Pestaña «Entrevista» del Admin (control editorial de las fichas de «Prepárate para tu Entrevista»).
//
// Qué hace:
//   · Muestra el estado de revisión de cada ficha (Vigente · Sin revisar · Revisión vencida · No aplica), calculado por la base en hora de Lima.
//   · «Pendiente» es un filtro, no un estado: sin revisar, vencida o con revisión extraordinaria solicitada.
//   · «Marcar como revisada hoy»: pide el motivo y las fuentes, y registra la fecha. NO modifica la ficha.
//   · «Solicitar / Resolver revisión extraordinaria»: solo enciende o apaga el indicador. No cambia fechas ni fuentes.
//   · «Descargar respaldo»: copia de las dos tablas en un JSON.
// Editar el contenido de una ficha NO está aquí todavía (próximo paso).
//
// Se carga desde admin.js, igual que admin-proyectos.js:
//     import { iniciarEntrevistaAdmin } from './admin-entrevista.js?v=1';
//     iniciarEntrevistaAdmin({ confirmarAccion });
//
// La seguridad real está en la base (RLS, vista y funciones solo para el correo de Harry); esto es solo la pantalla.
import { supabase } from './auth-siga.js?v=9';
import { CATEGORIAS } from './entrevista-contenido.js?v=1';
import {
    MOTIVOS, ESTADOS, TEXTO_EXTRAORDINARIA,
    textoAFuentes, validarFuentes, motivoValido, textoMotivo, fechaCorta,
    filtrarFilas, contarFiltros, resumenAviso, esPendiente,
} from './entrevista-revision.js?v=1';

const $ = (id) => document.getElementById(id);

let ayuda = { confirmarAccion: null };
let panel = null;
let tabBtn = null;
let filas = [];                 // filas de la vista entrevista_control_estado
let filtro = 'pendiente';       // 'pendiente' | 'vigente' | 'todas'
let abierta = null;             // id de la ficha cuyo formulario de revisión está abierto
let motivoElegido = '';         // motivo marcado en el formulario abierto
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
        $('entLista').innerHTML = '';
        return;
    }
    filas = data || [];
    // La primera vez, si no hay nada pendiente, se abre en «Todas» para no mostrar una lista vacía.
    if (!cargado && !filas.some(esPendiente)) filtro = 'todas';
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
    panel.querySelectorAll('.ent-filtro').forEach((b) => {
        const f = b.dataset.filtro;
        b.classList.toggle('activo', f === filtro);
        b.querySelector('.ent-n').textContent = String(c[f]);
    });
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
    if (f.motivo_ultima_revision) h += `<p class="ent-meta">Motivo de la última revisión: ${esc(textoMotivo(f.motivo_ultima_revision))}</p>`;
    if (Array.isArray(f.fuentes) && f.fuentes.length) {
        h += `<p class="ent-etiqueta">Fuentes consultadas</p><ul class="ent-fuentes">${f.fuentes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    }
    return h;
}

function formularioRevision(f) {
    const motivos = MOTIVOS.map((m) => `<button type="button" class="ent-motivo${motivoElegido === m.id ? ' activo' : ''}" data-motivo="${esc(m.id)}" aria-pressed="${motivoElegido === m.id}">${esc(m.texto)}</button>`).join('');
    return `
        <div class="ent-form" data-form="${esc(f.id)}">
            <p class="ent-ayuda">Esto registra que comprobaste los recursos externos de la ficha: que cada enlace abre y lleva a la fuente que dice. <b>No se revisa contenido legal ni salarios, y no modifica la ficha.</b> La próxima revisión se calcula desde hoy (${esc(f.meses_revision)} ${f.meses_revision === 1 ? 'mes' : 'meses'}).</p>
            <p class="ent-etiqueta">Motivo de esta revisión</p>
            <div class="ent-motivos">${motivos}</div>
            <p class="ent-etiqueta">Fuentes consultadas (una por línea)</p>
            <textarea class="ent-fuentes-txt" rows="4" spellcheck="false" placeholder="Ej.: Guía del MTPE sobre derechos de los practicantes (gob.pe) — enlace comprobado el 01/12/2026"></textarea>
            <p class="ent-ayuda">Cada fuente debe poder identificarse: nombre del recurso y cuándo comprobaste el enlace. «Internet» o «Google» no valen.</p>
            <div class="ent-acciones">
                <button type="button" class="admin-form-submit ent-confirmar" data-accion="confirmar">Confirmar revisión de hoy</button>
                <button type="button" class="da-btn" data-accion="cancelar">Cancelar</button>
            </div>
            <p class="admin-msg" data-msg="${esc(f.id)}"></p>
        </div>`;
}

function itemHTML(f) {
    let acciones = '';
    if (f.tiene_control) {
        acciones = `<div class="ent-acciones">
            <button type="button" class="da-btn" data-accion="revisar">${abierta === f.id ? 'Cerrar formulario' : 'Marcar como revisada hoy'}</button>
            <button type="button" class="da-btn" data-accion="${f.revision_extraordinaria ? 'resolver' : 'solicitar'}">${f.revision_extraordinaria ? 'Resolver revisión extraordinaria' : 'Solicitar revisión extraordinaria'}</button>
        </div>`;
    }
    return `
        <div class="admin-item ent-item" data-id="${esc(f.id)}">
            <div class="ent-chips">${chips(f)}</div>
            <h4 class="ent-titulo">${esc(f.pregunta)}</h4>
            ${datosRevision(f)}
            ${acciones}
            ${abierta === f.id ? formularioRevision(f) : ''}
        </div>`;
}

function pintar() {
    if (!panel) return;
    pintarAviso();
    pintarCabecera();
    const visibles = filtrarFilas(filas, filtro);
    $('entLista').innerHTML = visibles.length
        ? visibles.map(itemHTML).join('')
        : `<p class="admin-vacio">${filtro === 'pendiente' ? 'No hay fichas pendientes de revisión.' : 'No hay fichas en esta vista.'}</p>`;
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

async function confirmarRevision(f, caja) {
    const m = caja.querySelector(`[data-msg="${CSS.escape(f.id)}"]`);
    const decir = (t, tipo = 'error') => { m.textContent = t; m.className = t ? `admin-msg ${tipo}` : 'admin-msg'; };
    if (!motivoValido(motivoElegido)) { decir('Elige el motivo de esta revisión.'); return; }
    const v = validarFuentes(textoAFuentes(caja.querySelector('.ent-fuentes-txt').value));
    if (!v.ok) { decir(v.errores.join(' ')); return; }
    const boton = caja.querySelector('.ent-confirmar');
    boton.disabled = true; decir('Guardando…', 'exito');
    const fallo = await llamar('entrevista_marcar_revisada', { p_id: f.id, p_fuentes: v.fuentes, p_motivo: motivoElegido }, 'No se pudo guardar la revisión. Inténtalo otra vez.');
    boton.disabled = false;
    if (fallo) { decir(fallo); return; }
    abierta = null; motivoElegido = '';
    await cargar();
    msg('entMsg', `«${f.pregunta}» quedó revisada hoy.`);
}

async function cambiarExtraordinaria(f, solicitada) {
    msg('entMsg', 'Guardando…');
    const fallo = await llamar('entrevista_revision_extraordinaria', { p_id: f.id, p_solicitada: solicitada }, 'No se pudo cambiar el indicador. Inténtalo otra vez.');
    if (fallo) { msg('entMsg', fallo, 'error'); return; }
    await cargar();
    msg('entMsg', solicitada ? `Revisión extraordinaria solicitada para «${f.pregunta}».` : `Revisión extraordinaria resuelta para «${f.pregunta}».`);
}

async function alClicLista(e) {
    const motivo = e.target.closest('.ent-motivo');
    const boton = e.target.closest('[data-accion]');
    const item = e.target.closest('.ent-item');
    if (!item) return;
    const f = filas.find((x) => x.id === item.dataset.id);
    if (!f) return;

    if (motivo) {
        motivoElegido = motivo.dataset.motivo;
        item.querySelectorAll('.ent-motivo').forEach((b) => {
            const on = b.dataset.motivo === motivoElegido;
            b.classList.toggle('activo', on);
            b.setAttribute('aria-pressed', String(on));
        });
        return;
    }
    if (!boton) return;
    const accion = boton.dataset.accion;
    if (accion === 'revisar') { abierta = abierta === f.id ? null : f.id; motivoElegido = ''; msg('entMsg', ''); pintar(); return; }
    if (accion === 'cancelar') { abierta = null; motivoElegido = ''; pintar(); return; }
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

        <div class="da-filtros ent-filtros">
            <button type="button" class="da-btn ent-filtro activo" data-filtro="pendiente">Pendiente <span class="ent-n">0</span></button>
            <button type="button" class="da-btn ent-filtro" data-filtro="vigente">Vigentes <span class="ent-n">0</span></button>
            <button type="button" class="da-btn ent-filtro" data-filtro="todas">Todas <span class="ent-n">0</span></button>
        </div>

        <div id="entLista"><p class="admin-vacio">Cargando…</p></div>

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
    panel.querySelectorAll('.ent-filtro').forEach((b) => b.addEventListener('click', () => {
        filtro = b.dataset.filtro;
        abierta = null; motivoElegido = '';
        pintar();
    }));
    $('entLista').addEventListener('click', alClicLista);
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
