// js/admin-entrevista-preguntas.js — Lista de preguntas del Admin de «Prepárate para tu Entrevista».
//
// Qué hace:
//   · Pestañas «Generales» y «Técnicas»: cada una con su propio control (revisión de enlaces vs. validación y revisión especializada).
//   · Buscador y filtros (categoría, familia, carrera, estado, «solo pendientes»).
//   · Cuadrícula de tarjetas pequeñas (o lista compacta) con paginación de 24 en 24.
//   · Al tocar una tarjeta se abre el detalle en un panel lateral, con la ficha completa y las acciones:
//     publicar, despublicar, archivar, pedir/marcar la revisión especializada y validar.
// Solo es pantalla: la seguridad real está en la base (RLS, triggers y función solo para el correo de Harry).
//
// Se carga desde admin-entrevista.js:
//     iniciarPreguntasAdmin({ contenedor, cliente: supabase, confirmarAccion, alCambiar });
import { CATEGORIAS } from './entrevista-contenido.js?v=1';
import { fichaResumen } from './admin-entrevista-importar.js?v=1';

export const POR_PAGINA = 24;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lista = (v) => (Array.isArray(v) ? v : []);
const normalizar = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const categoria = (id) => CATEGORIAS.find((c) => c.id === id);

const CAPAS = {
    general: { texto: 'General', clase: 'imp-capa-general' },
    familia: { texto: 'Familia', clase: 'imp-capa-familia' },
    carrera: { texto: 'Carrera', clase: 'imp-capa-carrera' },
};
const ESTADOS_PREGUNTA = { borrador: 'Borrador', publicada: 'Publicada', archivada: 'Archivada' };
const ESTADOS_REVISION = { vigente: 'Vigente', sin_revisar: 'Sin revisar', vencida: 'Revisión vencida' };

// ───────────── Filtros (puros, se prueban en Node) ─────────────
// filtros: { pestana, busca, categoria, familia, carrera, estado, pendientes }
// ctx: { control: { [id]: fila de entrevista_control_estado }, familias: [...], carreras: [...] }
export function filtrarPreguntas(preguntas, filtros, ctx = {}) {
    const control = ctx.control || {};
    const familias = lista(ctx.familias);
    const carreras = lista(ctx.carreras);
    const nombreFam = (id) => (familias.find((f) => f.id === id) || {}).nombre || id;
    const nombreCar = (id) => (carreras.find((c) => c.id === id) || {}).nombre || id;
    const tipo = filtros.pestana === 'tecnicas' ? 'tecnica' : 'general';
    const q = normalizar(filtros.busca);
    const carreraFiltro = filtros.carrera ? carreras.find((c) => c.id === filtros.carrera) : null;
    return preguntas.filter((p) => {
        if (p.tipo !== tipo) return false;
        if (filtros.estado && p.estado !== filtros.estado) return false;
        if (tipo === 'general' && filtros.categoria && p.categoria !== filtros.categoria) return false;
        if (tipo === 'tecnica') {
            if (filtros.familia) {
                const enFamilia = p.familia === filtros.familia
                    || lista(p.carreras).some((cid) => lista((carreras.find((c) => c.id === cid) || {}).familias).includes(filtros.familia));
                if (!enFamilia) return false;
            }
            if (filtros.carrera) {
                const propia = lista(p.carreras).includes(filtros.carrera);
                const heredada = p.capa === 'familia' && !!carreraFiltro && lista(carreraFiltro.familias).includes(p.familia)
                    && (lista(p.carreras).length === 0 || lista(p.carreras).includes(filtros.carrera));
                if (!propia && !heredada) return false;
            }
        }
        if (filtros.pendientes) {
            const pend = tipo === 'general' ? !!(control[p.id] && control[p.id].pendiente) : p.revision_especialista === 'pendiente';
            if (!pend) return false;
        }
        if (q) {
            const texto = normalizar([p.pregunta, p.familia ? nombreFam(p.familia) : '', lista(p.carreras).map(nombreCar).join(' ')].join(' '));
            if (!texto.includes(q)) return false;
        }
        return true;
    });
}

export function paginar(items, pagina, porPagina = POR_PAGINA) {
    const total = Math.max(1, Math.ceil(items.length / porPagina));
    const actual = Math.min(Math.max(1, pagina), total);
    return { items: items.slice((actual - 1) * porPagina, actual * porPagina), pagina: actual, total };
}

function textoErrorRed(error) {
    if (!error) return '';
    if (error.code === '42501') return 'No tienes permiso para esta acción.';
    if (error.code === '23514' || /revisión especializada/.test(String(error.message || ''))) return 'La base no dejó validar: la revisión especializada sigue pendiente.';
    return 'No se pudo completar la acción. Revisa tu conexión e inténtalo otra vez.';
}

// ───────────── Pantalla ─────────────
export function iniciarPreguntasAdmin({ contenedor, cliente, confirmarAccion, alCambiar = () => {} }) {
    if (!contenedor || !cliente) return null;

    contenedor.innerHTML = `
        <section class="admin-form-caja ep-caja" id="epCaja">
            <div class="ep-cab">
                <h2 class="admin-form-titulo">Preguntas <span class="ent-n" id="epBorradores" title="Borradores por revisar" style="display:none"></span></h2>
                <div class="ep-vista" role="group" aria-label="Forma de ver las preguntas">
                    <button type="button" class="da-btn ep-vista-btn activo" data-vista="cuadricula" aria-pressed="true">Cuadrícula</button>
                    <button type="button" class="da-btn ep-vista-btn" data-vista="lista" aria-pressed="false">Lista</button>
                </div>
            </div>
            <div class="ep-pestanas" role="tablist">
                <button type="button" role="tab" class="da-btn ep-pestana activo" data-pestana="generales" aria-selected="true">Generales <span class="ent-n">0</span></button>
                <button type="button" role="tab" class="da-btn ep-pestana" data-pestana="tecnicas" aria-selected="false">Técnicas <span class="ent-n">0</span></button>
            </div>
            <div class="ep-filtros">
                <input type="search" id="epBusca" class="ep-campo ep-busca" placeholder="Buscar una pregunta…" aria-label="Buscar una pregunta">
                <select id="epCategoria" class="ep-campo" aria-label="Categoría"></select>
                <select id="epFamilia" class="ep-campo" aria-label="Familia" hidden></select>
                <select id="epCarrera" class="ep-campo" aria-label="Carrera" hidden></select>
                <select id="epEstado" class="ep-campo" aria-label="Estado">
                    <option value="">Todos los estados</option><option value="borrador">Borradores</option>
                    <option value="publicada">Publicadas</option><option value="archivada">Archivadas</option>
                </select>
                <label class="ep-check"><input type="checkbox" id="epPend"> <span id="epPendTexto">Solo con revisión pendiente</span></label>
            </div>
            <p class="admin-msg" id="epMsg"></p>
            <p class="ent-meta" id="epCuenta"></p>
            <div id="epLista"><p class="admin-vacio">Cargando…</p></div>
            <div class="ep-paginas" id="epPaginas"></div>
        </section>
        <aside class="ep-panel" id="epPanel" hidden aria-label="Detalle de la pregunta"></aside>`;

    const raiz = contenedor;
    const $q = (sel) => raiz.querySelector(sel);
    const estado = {
        pestana: 'generales', vista: 'cuadricula', busca: '', categoria: '', familia: '', carrera: '', estado: '', pendientes: false,
        pagina: 1, abierta: null, preguntas: [], control: {}, familias: [], carreras: [],
    };
    const nombreFam = (id) => (estado.familias.find((f) => f.id === id) || {}).nombre || id;
    const nombreCar = (id) => (estado.carreras.find((c) => c.id === id) || {}).nombre || id;

    function mensaje(id, texto, tipo = 'exito') {
        const el = $q(id);
        if (!el) return;
        el.textContent = texto;
        el.className = texto ? `admin-msg ${tipo}` : 'admin-msg';
    }

    // ── Datos ──
    async function leer() {
        const [p, k, f, c] = await Promise.all([
            cliente.from('entrevista_preguntas').select('id,tipo,capa,familia,carreras,categoria,pregunta,estado,validacion,revision_especialista,paquete,orden,actualizado_en,ficha').order('orden', { ascending: true }).limit(2000),
            cliente.from('entrevista_control_estado').select('id,tiene_control,estado_revision,revision_extraordinaria,pendiente').limit(2000),
            cliente.from('entrevista_familias').select('id,nombre,orden').order('orden', { ascending: true }),
            cliente.from('entrevista_carreras').select('id,nombre,alias,familias,estado').order('nombre', { ascending: true }),
        ]);
        const error = p.error || f.error || c.error;
        if (error) { console.warn('Entrevista (Admin): leer las preguntas', error); return false; }
        if (k.error) console.warn('Entrevista (Admin): leer el estado de revisión', k.error);
        estado.preguntas = p.data || [];
        estado.control = {};
        (k.data || []).forEach((x) => { estado.control[x.id] = x; });
        estado.familias = f.data || [];
        estado.carreras = (c.data || []).filter((x) => x.estado !== 'archivada');
        return true;
    }

    // ── Filtros en pantalla ──
    function llenarSelects() {
        const guardar = (id, html, valor) => { const el = $q(id); el.innerHTML = html; el.value = valor; if (el.value !== valor) el.value = ''; };
        guardar('#epCategoria', '<option value="">Todas las categorías</option>' + CATEGORIAS.map((c) => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join(''), estado.categoria);
        guardar('#epFamilia', '<option value="">Todas las familias</option>' + estado.familias.map((f) => `<option value="${esc(f.id)}">${esc(f.nombre)}</option>`).join(''), estado.familia);
        guardar('#epCarrera', '<option value="">Todas las carreras</option>' + estado.carreras.map((c) => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join(''), estado.carrera);
    }

    function ajustarFiltros() {
        const tecnicas = estado.pestana === 'tecnicas';
        $q('#epCategoria').hidden = tecnicas;
        $q('#epFamilia').hidden = !tecnicas;
        $q('#epCarrera').hidden = !tecnicas;
        $q('#epPendTexto').textContent = tecnicas ? 'Solo con revisión especializada pendiente' : 'Solo con revisión de enlaces pendiente';
        raiz.querySelectorAll('.ep-pestana').forEach((b) => {
            const on = b.dataset.pestana === estado.pestana;
            b.classList.toggle('activo', on); b.setAttribute('aria-selected', String(on));
        });
        raiz.querySelectorAll('.ep-vista-btn').forEach((b) => {
            const on = b.dataset.vista === estado.vista;
            b.classList.toggle('activo', on); b.setAttribute('aria-pressed', String(on));
        });
    }

    // ── Tarjetas y filas ──
    function etiquetaPrincipal(p) {
        if (p.tipo === 'general') {
            const c = categoria(p.categoria);
            return { texto: c ? c.nombre : '', color: c ? c.color : '' };
        }
        if (p.familia) return { texto: nombreFam(p.familia), color: '' };
        const cs = lista(p.carreras);
        return { texto: cs.length ? nombreCar(cs[0]) + (cs.length > 1 ? ` +${cs.length - 1}` : '') : 'Técnica', color: '' };
    }

    function marcas(p) {
        const m = [];
        if (p.tipo === 'tecnica') {
            if (p.validacion === 'validada') m.push('<span class="ent-chip imp-validada">Validada</span>');
            if (p.revision_especialista === 'pendiente') m.push('<span class="ent-chip ent-extra">Revisión pendiente</span>');
            if (p.revision_especialista === 'hecha') m.push('<span class="ent-chip imp-validada">Revisión hecha</span>');
        } else {
            const k = estado.control[p.id];
            if (k && k.tiene_control) m.push(`<span class="ent-chip ${k.pendiente ? 'ent-sin' : 'ent-vigente'}">${esc(ESTADOS_REVISION[k.estado_revision] || 'Con control')}</span>`);
        }
        return m.join('');
    }

    function puntoEstado(p) {
        return `<span class="ep-estado"><span class="ep-punto ep-${esc(p.estado)}" aria-hidden="true"></span>${esc(ESTADOS_PREGUNTA[p.estado] || p.estado)}</span>`;
    }

    function tarjeta(p) {
        const e = etiquetaPrincipal(p);
        const estilo = e.color ? ` style="border-color:${esc(e.color)}"` : '';
        return `<div class="ep-card" role="button" tabindex="0" data-id="${esc(p.id)}" aria-label="Abrir: ${esc(p.pregunta)}">
            <span class="ent-chip ent-cat"${estilo}>${esc(e.texto)}</span>
            <h4 class="ep-titulo">${esc(p.pregunta)}</h4>
            <div class="ep-pie">${puntoEstado(p)}${marcas(p)}</div>
        </div>`;
    }

    function fila(p) {
        const e = etiquetaPrincipal(p);
        const capa = p.tipo === 'general' ? CAPAS.general : (CAPAS[p.capa] || CAPAS.carrera);
        return `<div class="ep-fila" role="button" tabindex="0" data-id="${esc(p.id)}" aria-label="Abrir: ${esc(p.pregunta)}">
            <span class="ent-chip ent-cat">${esc(e.texto)}</span>
            <span class="ep-fila-t">${esc(p.pregunta)}</span>
            <span class="imp-capa ${capa.clase}">${esc(capa.texto)}</span>
            ${puntoEstado(p)}
            <span class="ep-fila-marcas">${marcas(p)}</span>
        </div>`;
    }

    function pintar() {
        ajustarFiltros();
        const generales = estado.preguntas.filter((p) => p.tipo === 'general').length;
        const tecnicas = estado.preguntas.filter((p) => p.tipo === 'tecnica').length;
        const cuentaPestana = { generales, tecnicas };
        raiz.querySelectorAll('.ep-pestana').forEach((b) => { b.querySelector('.ent-n').textContent = String(cuentaPestana[b.dataset.pestana]); });
        const borr = estado.preguntas.filter((p) => p.estado === 'borrador').length;
        const g = $q('#epBorradores'); g.textContent = String(borr); g.style.display = borr ? '' : 'none';

        const visibles = filtrarPreguntas(estado.preguntas, estado, estado);
        const pag = paginar(visibles, estado.pagina);
        estado.pagina = pag.pagina;
        $q('#epCuenta').textContent = visibles.length === cuentaPestana[estado.pestana]
            ? `${visibles.length} ${visibles.length === 1 ? 'pregunta' : 'preguntas'}`
            : `${visibles.length} de ${cuentaPestana[estado.pestana]} preguntas`;
        $q('#epLista').innerHTML = visibles.length
            ? `<div class="${estado.vista === 'lista' ? 'ep-filas' : 'ep-grid'}">${pag.items.map(estado.vista === 'lista' ? fila : tarjeta).join('')}</div>`
            : `<p class="admin-vacio">${estado.preguntas.length ? 'Ninguna pregunta coincide con estos filtros.' : 'Todavía no hay preguntas.'}</p>`;
        $q('#epPaginas').innerHTML = pag.total > 1
            ? `<button type="button" class="da-btn" data-pag="-1" ${pag.pagina === 1 ? 'disabled' : ''}>Anterior</button>
               <span class="ent-meta">Página ${pag.pagina} de ${pag.total}</span>
               <button type="button" class="da-btn" data-pag="1" ${pag.pagina === pag.total ? 'disabled' : ''}>Siguiente</button>`
            : '';
        if (estado.abierta) pintarPanel();
    }

    // ── Panel de detalle ──
    function chipsDetalle(p) {
        const capa = p.tipo === 'general' ? CAPAS.general : (CAPAS[p.capa] || CAPAS.carrera);
        let h = `<span class="imp-capa ${capa.clase}">${esc(capa.texto)}</span>`;
        const c = p.tipo === 'general' ? categoria(p.categoria) : null;
        if (c) h += `<span class="ent-chip ent-cat" style="border-color:${esc(c.color)}">${esc(c.nombre)}</span>`;
        if (p.familia) h += `<span class="ent-chip ent-cat">${esc(nombreFam(p.familia))}</span>`;
        lista(p.carreras).forEach((x) => { h += `<span class="ent-chip ent-na">${esc(nombreCar(x))}</span>`; });
        if (p.tipo === 'tecnica' && p.validacion !== 'validada') h += '<span class="ent-chip ent-extra">Investigada · sin revisión técnica</span>';
        return h + marcas(p);
    }

    function botones(p) {
        const b = (accion, texto) => `<button type="button" class="da-btn" data-accion="${accion}">${texto}</button>`;
        const l = [];
        if (p.estado === 'borrador') l.push(b('publicar', 'Publicar'), b('archivar', 'Archivar'));
        else if (p.estado === 'publicada') l.push(b('borrador', 'Despublicar (volver a borrador)'), b('archivar', 'Archivar'));
        else l.push(b('borrador', 'Volver a borrador'));
        if (p.tipo === 'tecnica') {
            if (p.revision_especialista === 'pendiente') l.push(b('revision-hecha', 'Marcar revisión especializada como hecha'));
            else if (p.revision_especialista === 'hecha') l.push(b('revision-pendiente', 'Volver a pedir revisión'));
            else l.push(b('revision-pendiente', 'Pedir revisión especializada'));
            l.push(p.validacion === 'validada' ? b('invalidar', 'Quitar «validada»') : b('validar', 'Marcar como validada'));
        }
        return `<div class="ent-acciones">${l.join('')}</div>`;
    }

    function pintarPanel() {
        const p = estado.preguntas.find((x) => x.id === estado.abierta);
        const panel = $q('#epPanel');
        if (!p) { panel.hidden = true; panel.innerHTML = ''; estado.abierta = null; return; }
        const aviso = p.tipo === 'general' && estado.control[p.id] && estado.control[p.id].tiene_control
            ? '<p class="ent-meta">Esta ficha tiene enlaces externos: se comprueban en la barra «Fichas con enlaces externos», arriba.</p>' : '';
        panel.innerHTML = `
            <div class="ep-panel-cab"><span class="ent-meta">${esc(p.id)}${p.paquete ? ` · lote ${esc(p.paquete)}` : ''}</span>
                <button type="button" class="da-btn" data-cerrar aria-label="Cerrar el detalle">Cerrar</button></div>
            <div class="ent-chips">${chipsDetalle(p)}</div>
            <h4 class="ent-titulo">${esc(p.pregunta)}</h4>
            <div class="ep-ficha">${fichaResumen(p)}</div>
            ${aviso}
            ${botones(p)}
            <p class="admin-msg" id="epMsgPanel"></p>`;
        panel.hidden = false;
    }

    function abrir(id) {
        estado.abierta = id;
        pintarPanel();
        const cerrar = $q('#epPanel [data-cerrar]');
        if (cerrar) cerrar.focus();
    }
    function cerrar() {
        const id = estado.abierta;
        estado.abierta = null;
        $q('#epPanel').hidden = true; $q('#epPanel').innerHTML = '';
        const tarj = id && raiz.querySelector(`[data-id="${id}"]`);
        if (tarj) tarj.focus();
    }

    // ── Acciones ──
    $q('#epPanel').addEventListener('click', async (e) => {
        if (e.target.closest('[data-cerrar]')) { cerrar(); return; }
        const boton = e.target.closest('[data-accion]');
        if (!boton) return;
        const p = estado.preguntas.find((x) => x.id === estado.abierta);
        if (!p) return;
        const accion = boton.dataset.accion;
        const cambios = {
            publicar: { estado: 'publicada' }, archivar: { estado: 'archivada' }, borrador: { estado: 'borrador' },
            validar: { validacion: 'validada' }, invalidar: { validacion: 'investigada' },
            'revision-hecha': { revision_especialista: 'hecha' }, 'revision-pendiente': { revision_especialista: 'pendiente', validacion: 'investigada' },
        }[accion];
        if (!cambios) return;
        const decir = (t, tipo) => mensaje('#epMsgPanel', t, tipo);
        if (accion === 'publicar') {
            const aviso = p.tipo === 'tecnica' && p.validacion !== 'validada'
                ? 'Esta pregunta técnica todavía no está marcada como validada: nadie con conocimientos de la carrera la ha revisado. Los alumnos la verán igual.'
                : 'Los alumnos verán esta pregunta de inmediato.';
            if (!(await confirmarAccion(aviso, { titulo: '¿Publicar esta pregunta?', textoBoton: 'Sí, publicar' }))) return;
        }
        if (accion === 'validar' && p.revision_especialista === 'pendiente') {
            decir('Esta pregunta tiene la revisión especializada pendiente: márcala como hecha cuando alguien de la carrera la revise y luego valídala.', 'error'); return;
        }
        if (accion === 'revision-hecha') {
            if (!(await confirmarAccion('Márcala como hecha solo si alguien con conocimientos de esa carrera ya revisó el contenido.', { titulo: '¿La revisión ya se hizo?', textoBoton: 'Sí, ya se revisó' }))) return;
        }
        if (accion === 'validar') {
            if (!(await confirmarAccion('Márcala como validada solo si alguien con conocimientos de esa carrera ya la revisó.', { titulo: '¿Marcar como validada?', textoBoton: 'Sí, está validada' }))) return;
        }
        boton.disabled = true;
        const { error } = await cliente.from('entrevista_preguntas').update(cambios).eq('id', p.id);
        boton.disabled = false;
        if (error) { console.warn('Entrevista (Admin): cambiar pregunta', error); decir(textoErrorRed(error), 'error'); return; }
        Object.assign(p, cambios);
        pintar();
        mensaje('#epMsgPanel', `«${p.pregunta}» actualizada.`);
        alCambiar();
    });

    // ── Eventos de la lista y los filtros ──
    function alActivar(e) {
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        const el = e.target.closest('[data-id]');
        if (!el || !$q('#epLista').contains(el)) return;
        e.preventDefault();
        abrir(el.dataset.id);
    }
    $q('#epLista').addEventListener('click', alActivar);
    $q('#epLista').addEventListener('keydown', alActivar);
    raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape' && estado.abierta) cerrar(); });

    raiz.querySelectorAll('.ep-pestana').forEach((b) => b.addEventListener('click', () => {
        estado.pestana = b.dataset.pestana; estado.pagina = 1; estado.pendientes = false; $q('#epPend').checked = false;
        cerrar(); pintar();
    }));
    raiz.querySelectorAll('.ep-vista-btn').forEach((b) => b.addEventListener('click', () => { estado.vista = b.dataset.vista; pintar(); }));
    const enlazar = (sel, campo, evento = 'change') => $q(sel).addEventListener(evento, (e) => {
        estado[campo] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        estado.pagina = 1; pintar();
    });
    enlazar('#epBusca', 'busca', 'input'); enlazar('#epCategoria', 'categoria'); enlazar('#epFamilia', 'familia');
    enlazar('#epCarrera', 'carrera'); enlazar('#epEstado', 'estado'); enlazar('#epPend', 'pendientes');
    $q('#epPaginas').addEventListener('click', (e) => {
        const b = e.target.closest('[data-pag]');
        if (!b) return;
        estado.pagina += Number(b.dataset.pag); pintar();
        $q('#epCaja').scrollIntoView && $q('#epCaja').scrollIntoView({ block: 'start' });
    });

    async function recargar() {
        if (!(await leer())) { $q('#epLista').innerHTML = '<p class="admin-vacio">No se pudieron cargar las preguntas. Revisa tu conexión y vuelve a abrir la pestaña.</p>'; return false; }
        llenarSelects();
        pintar();
        return true;
    }
    recargar();
    return { recargar };
}
