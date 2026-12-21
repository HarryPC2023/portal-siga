// js/admin.js — Panel privado de administración.
// Muestra sugerencias, propuestas de asesorías, cargas horarias, notificaciones y la vista de Intranotas.
// La seguridad real vive en las políticas RLS de Supabase (solo el UID
// de Harry puede leer/borrar todo) — esta verificación del lado del
// cliente es solo para no dejar la pantalla mostrando "Cargando..."
// eternamente a alguien más y redirigirlo de vuelta con claridad.
import { supabase, requerirSesion, montarNavUsuario } from './auth-siga.js?v=9';
import { iniciarDemandaAsesorias, avisarRespuestaIdea } from './admin-asesorias.js?v=10';
import { iniciarFaqAsesorias } from './admin-faq.js?v=2';
import { iniciarBandejaPreguntas } from './admin-bandeja.js?v=2';
import { iniciarProyectosAdmin } from './admin-proyectos.js?v=2';
import { iniciarEntrevistaAdmin } from './admin-entrevista.js?v=1';
import { iniciarMenuAdmin } from './admin-menu.js?v=3';
import { iniciarAvisoPersonal, decorarCorreos } from './admin-aviso-personal.js?v=4';
import { nombreCursoLegible } from './nombres-curso.js?v=1';
import { FACULTADES } from '../intranotas/facultades-datos.js';

const ADMIN_UID = 'f544dbae-fc6f-4fe6-9b86-fc72aef462a1';
const BUCKET_ASESORIAS = 'asesorias-adjuntos';
const BUCKET_CARGAS = 'cargas-horarias';

/* ── Globitos de novedades en las pestañas ──────────────────────
   Sugerencias, Asesorías propuestas y Cargas horarias enviadas: cuentan
   lo que llegó DESPUÉS de la última vez que abriste esa pestaña (fecha
   guardada en este navegador). Al abrirla, el globito se va. */
const LS_ADMIN_VISTO = 'siga_admin_visto_';

function pintarGlobito(tab, n) {
    const btn = document.querySelector(`.admin-tab[data-tab="${tab}"]`);
    if (!btn) return;
    let globito = btn.querySelector('.admin-tab-globito');
    if (!n) { if (globito) globito.remove(); return; }
    if (!globito) {
        globito = document.createElement('span');
        globito.className = 'admin-tab-globito';
        btn.appendChild(globito);
    }
    globito.textContent = n > 99 ? '99+' : String(n);
}

function contarNovedades(tab, fechas) {
    const visto = Date.parse(localStorage.getItem(LS_ADMIN_VISTO + tab) || '') || 0;
    pintarGlobito(tab, fechas.filter((f) => (Date.parse(f) || 0) > visto).length);
}

function marcarPestanaVista(tab) {
    if (!['sugerencias', 'asesorias', 'cargas'].includes(tab)) return;
    localStorage.setItem(LS_ADMIN_VISTO + tab, new Date().toISOString());
    pintarGlobito(tab, 0);
}

document.addEventListener('DOMContentLoaded', async () => {
    // Pinta el correo/avatar reales en el menú de cuenta del nav (mismo
    // patrón que gate.js usa en el resto de SIGA) — sin esto, el nav se
    // quedaba mostrando el placeholder "Nombre Apellido / correo@ejemplo.com"
    // indefinidamente, porque nada más lo reemplazaba en esta página.
    montarNavUsuario();

    const sesion = await requerirSesion('');
    if (!sesion) return;

    if (sesion.user.id !== ADMIN_UID) {
        window.location.href = 'dashboard.html';
        return;
    }

    document.getElementById('estadoAcceso').style.display = 'none';
    document.getElementById('contenidoAdmin').style.display = 'block';

    cargarSugerencias();
    cargarAsesorias();
    cargarCargasEnviadas();
    cargarNotificaciones();
    inicializarFormNotificacion();
    iniciarAvisoPersonal({ confirmarAccion, escapeHtml, formatearFecha });
    iniciarDemandaAsesorias({ confirmarAccion, escapeHtml, formatearFecha });
    iniciarFaqAsesorias({ confirmarAccion });
    iniciarBandejaPreguntas({ confirmarAccion, escapeHtml, formatearFecha });
    iniciarProyectosAdmin({ confirmarAccion });   // va la última: su pestaña se oculta sola al elegir cualquier otra
    iniciarEntrevistaAdmin({ confirmarAccion });
    iniciarMenuAdmin();   // va al final: arma el menú lateral con todas las pestañas ya creadas

    document.querySelectorAll('.admin-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab').forEach((b) => b.classList.remove('activo'));
            btn.classList.add('activo');
            const tab = btn.dataset.tab;
            marcarPestanaVista(tab);
            document.getElementById('panelSugerencias').style.display = tab === 'sugerencias' ? 'flex' : 'none';
            document.getElementById('panelAsesorias').style.display = tab === 'asesorias' ? 'flex' : 'none';
            document.getElementById('panelCargas').style.display = tab === 'cargas' ? 'flex' : 'none';
            document.getElementById('panelNotificaciones').style.display = tab === 'notificaciones' ? 'flex' : 'none';
            document.getElementById('panelVistaIntranotas').style.display = tab === 'vista-intranotas' ? 'flex' : 'none';
            if (tab === 'vista-intranotas' && !viListaCargada) cargarListaVistaIntranotas();
        });
    });

    document.querySelectorAll('.vi-modo').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.vi-modo').forEach((b) => b.classList.remove('activo'));
            btn.classList.add('activo');
            viModoRanking = btn.dataset.modo;
            pintarRankingVi();
        });
    });

    document.querySelectorAll('.vi-orden-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.vi-orden-btn').forEach((b) => b.classList.toggle('activo', b === btn));
            viOrden = btn.dataset.orden;
            pintarRankingVi();
        });
    });

    document.getElementById('viBuscarCurso').addEventListener('input', (e) => {
        viBuscarCursoTexto = e.target.value;
        pintarRankingVi();
    });

    document.getElementById('viFacultad').addEventListener('change', (e) => {
        viFacultad = e.target.value;
        refrescarVistaVi();
    });

    document.getElementById('viRanking').addEventListener('click', (e) => {
        if (!e.target.closest('.vi-ver-todos')) return;
        viVerTodos = !viVerTodos;
        pintarRankingVi();
    });

    conectarComboAlumnosVi();

    document.getElementById('viLimpiar').addEventListener('click', limpiarSeleccionVista);
});

function formatearFecha(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('es-PE', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
}

// Evita que un título/descripción con < o > rompa el HTML de la lista.
function escapeHtml(valor) {
    const div = document.createElement('div');
    div.textContent = valor ?? '';
    return div.innerHTML;
}

/* ============================================================
   MODAL DE CONFIRMACIÓN (reemplaza al confirm() feo del navegador)
   Mismo look que el modal de "Eliminar tu cuenta" en Mi cuenta,
   para que todo el sitio se sienta consistente.
   ============================================================ */
function obtenerModalConfirmacion() {
    let modal = document.getElementById('modalConfirmarAdmin');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'modal-perfil';
    modal.id = 'modalConfirmarAdmin';
    modal.innerHTML = `
        <div class="modal-perfil-caja">
            <h2 id="modalConfirmarTitulo">¿Confirmar?</h2>
            <p class="intro" id="modalConfirmarTexto"></p>
                        <div style="display:flex; gap:10px; justify-content:center;">
                <button type="button" class="btn-secundario" id="modalConfirmarCancelar">Cancelar</button>
                <button type="button" class="btn-peligro" id="modalConfirmarAceptar">Sí, eliminar</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    return modal;
}

/** Reemplazo con el estilo de SIGA para window.confirm(). Devuelve una
 * Promesa<boolean>: true si el usuario aceptó, false si canceló. */
function confirmarAccion(mensaje, { titulo = '¿Eliminar esto?', textoBoton = 'Sí, eliminar' } = {}) {
    const modal = obtenerModalConfirmacion();
    modal.querySelector('#modalConfirmarTitulo').textContent = titulo;
    modal.querySelector('#modalConfirmarTexto').textContent = mensaje;

    const btnAceptar = modal.querySelector('#modalConfirmarAceptar');
    const btnCancelar = modal.querySelector('#modalConfirmarCancelar');
    btnAceptar.textContent = textoBoton;

    modal.classList.add('visible');

    return new Promise((resolve) => {
        function cerrar(resultado) {
            modal.classList.remove('visible');
            btnAceptar.removeEventListener('click', alAceptar);
            btnCancelar.removeEventListener('click', alCancelar);
            modal.removeEventListener('click', alClicFuera);
            resolve(resultado);
        }
        function alAceptar() { cerrar(true); }
        function alCancelar() { cerrar(false); }
        function alClicFuera(e) { if (e.target === modal) cerrar(false); }

        btnAceptar.addEventListener('click', alAceptar);
        btnCancelar.addEventListener('click', alCancelar);
        modal.addEventListener('click', alClicFuera);
    });
}

/* ============================================================
   SUGERENCIAS
   ============================================================ */
const CATEGORIAS_IDEA = {
    nueva_funcion: 'Nueva función',
    mejora_funcion: 'Mejora',
    contenido: 'Contenido',
    algo_falla: 'Algo falla',
    otro: 'Otro',
};
// "materiales" y "opiniones" se conservan solo para mostrar bien las ideas antiguas.
const MODULOS_IDEA = {
    asesorias: 'Asesorías', horarios: 'Horarios', intranotas: 'Intranotas', materiales: 'Materiales',
    opiniones: 'Opiniones', mi_cuenta: 'Mi cuenta', otro: 'Otro',
};
const ESTADOS_IDEA = {
    nueva: 'Recibida',
    en_revision: 'En revisión',
    implementada: '¡Hecha!',
    descartada: 'Por ahora no',
};
const MAX_RESPUESTA = 300;

async function cargarSugerencias() {
    const cont = document.getElementById('listaSugerencias');
    const { data, error } = await supabase
        .from('sugerencias')
        .select('id, user_id, categoria, modulo, titulo, descripcion, estado, respuesta, creado_en')
        .order('creado_en', { ascending: false });

    if (error) {
        cont.innerHTML = `<p class="admin-vacio">No se pudo cargar: ${escapeHtml(error.message)}</p>`;
        return;
    }
    contarNovedades('sugerencias', data.map((x) => x.creado_en));
    if (!data.length) {
        cont.innerHTML = '<p class="admin-vacio">No hay sugerencias todavía.</p>';
        return;
    }

    cont.innerHTML = data.map((s) => `
        <div class="admin-item" data-id="${s.id}">
            <div class="admin-item-cabecera">
                <span class="admin-item-titulo">${escapeHtml(s.titulo)}</span>
                <span class="admin-badge admin-badge-${escapeHtml(s.estado)}">${escapeHtml(ESTADOS_IDEA[s.estado] || s.estado)}</span>
            </div>
            <p class="admin-item-meta">${escapeHtml(CATEGORIAS_IDEA[s.categoria] || s.categoria)}${s.modulo ? ` · ${escapeHtml(MODULOS_IDEA[s.modulo] || s.modulo)}` : ''} · ${formatearFecha(s.creado_en)} · usuario ${escapeHtml((s.user_id || '').slice(0, 8))}…</p>
            <p class="admin-item-texto">${escapeHtml(s.descripcion)}</p>
            <div class="admin-idea-respuesta">
                <select class="admin-idea-estado" aria-label="Estado de la idea">
                    ${Object.entries(ESTADOS_IDEA).map(([valor, texto]) => `<option value="${valor}"${valor === s.estado ? ' selected' : ''}>${texto}</option>`).join('')}
                </select>
                <textarea class="admin-idea-texto" maxlength="${MAX_RESPUESTA}" rows="2"
                    placeholder="Tu respuesta breve (la verá quien envió la idea)"
                    aria-label="Respuesta breve">${escapeHtml(s.respuesta || '')}</textarea>
                <div class="admin-idea-pie">
                    <span class="admin-idea-estado-guardado" role="status"></span>
                    <span class="admin-idea-contador">${(s.respuesta || '').length} / ${MAX_RESPUESTA}</span>
                    <button type="button" class="admin-idea-guardar">Guardar</button>
                </div>
            </div>
            <button type="button" class="admin-btn-eliminar" data-id="${s.id}" aria-label="Eliminar sugerencia" title="Eliminar">🗑</button>
        </div>
    `).join('');

    cont.querySelectorAll('.admin-btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarSugerencia(btn.dataset.id, btn));
    });

    const originales = new Map(data.map((s) => [String(s.id), s]));
    cont.querySelectorAll('.admin-item').forEach((item) => {
        const texto = item.querySelector('.admin-idea-texto');
        const contador = item.querySelector('.admin-idea-contador');
        texto.addEventListener('input', () => { contador.textContent = `${texto.value.length} / ${MAX_RESPUESTA}`; });
        item.querySelector('.admin-idea-guardar').addEventListener('click', () => guardarRespuestaIdea(item, originales.get(item.dataset.id)));
    });
}

async function guardarRespuestaIdea(item, original) {
    const boton = item.querySelector('.admin-idea-guardar');
    const aviso = item.querySelector('.admin-idea-estado-guardado');
    const estado = item.querySelector('.admin-idea-estado').value;
    const respuesta = item.querySelector('.admin-idea-texto').value.trim();

    const cambios = { estado, respuesta: respuesta || null };
    // Solo se avisa a quien envió la idea cuando hay una respuesta NUEVA o distinta
    // (no si solo cambias el estado, ni si guardas dos veces lo mismo).
    const respuestaNueva = Boolean(respuesta) && respuesta !== (original.respuesta || '');
    // La fecha de respuesta solo cambia cuando cambia el texto de la respuesta.
    if (respuesta !== (original.respuesta || '')) {
        cambios.respondido_en = respuesta ? new Date().toISOString() : null;
    }

    boton.disabled = true;
    aviso.classList.remove('error');
    aviso.textContent = 'Guardando…';

    // .select() devuelve las filas realmente actualizadas: si una política RLS
    // bloquea el UPDATE, Supabase no da error, solo actualiza 0 filas.
    const { data, error } = await supabase.from('sugerencias').update(cambios).eq('id', original.id).select('id, estado, respuesta');

    boton.disabled = false;
    if (error || !data || data.length === 0) {
        console.error('Error guardando respuesta de idea:', error);
        aviso.classList.add('error');
        aviso.textContent = error
            ? `No se pudo guardar: ${error.message}`
            : 'No se pudo guardar: revisa la política de UPDATE de "sugerencias" en Supabase.';
        return;
    }

    original.estado = data[0].estado;
    original.respuesta = data[0].respuesta;
    const badge = item.querySelector('.admin-badge');
    badge.className = `admin-badge admin-badge-${estado}`;
    badge.textContent = ESTADOS_IDEA[estado] || estado;
    aviso.textContent = 'Guardado ✓';
    if (respuestaNueva) {
        // Notificación personal: "Respondieron tu idea" (le llega solo a quien la envió).
        const envio = await avisarRespuestaIdea({ idea: original, respuesta, respondidoEn: cambios.respondido_en });
        aviso.textContent = envio.ok ? 'Guardado ✓ · aviso enviado' : 'Guardado ✓ (no se pudo enviar el aviso)';
        if (!envio.ok) aviso.classList.add('error');
    }
    setTimeout(() => { aviso.textContent = ''; aviso.classList.remove('error'); }, 2200);
}

async function eliminarSugerencia(id, btn) {
    const ok = await confirmarAccion('Esta sugerencia se borrará de forma permanente y no podrás recuperarla.', {
        titulo: '¿Eliminar esta sugerencia?',
    });
    if (!ok) return;

    btn.disabled = true;

    // .select() al final hace que Supabase devuelva las filas realmente
    // borradas. Sin esto, si una política RLS bloquea el DELETE, Supabase
    // no da error — borra 0 filas en silencio y la UI se actualiza como si
    // hubiera funcionado, pero al recargar la fila sigue ahí. Revisando
    // data.length nos enteramos de inmediato si de verdad se borró algo.
    const { data, error } = await supabase.from('sugerencias').delete().eq('id', id).select();

    if (error) {
        btn.disabled = false;
        alert('No se pudo eliminar: ' + error.message);
        return;
    }

    if (!data || data.length === 0) {
        btn.disabled = false;
        alert('No se pudo eliminar: no tienes permiso para esta acción. Revisa las políticas RLS de la tabla "sugerencias" en Supabase.');
        return;
    }

    btn.closest('.admin-item').remove();
}

/* ============================================================
   ASESORÍAS PROPUESTAS
   ============================================================ */
async function cargarAsesorias() {
    const cont = document.getElementById('listaAsesorias');
    const { data, error } = await supabase
        .from('asesorias_propuestas')
        .select('id, titulo, curso, ciclo, tipo_recurso, url_recurso, descripcion, autor_email, estado, created_at')
        .order('created_at', { ascending: false });

    if (error) {
        cont.innerHTML = `<p class="admin-vacio">No se pudo cargar: ${escapeHtml(error.message)}</p>`;
        return;
    }
    contarNovedades('asesorias', data.map((x) => x.created_at));
    if (!data.length) {
        cont.innerHTML = '<p class="admin-vacio">No hay propuestas todavía.</p>';
        return;
    }

    cont.innerHTML = data.map((a) => `
        <div class="admin-item" data-id="${a.id}">
            <div class="admin-item-cabecera">
                <span class="admin-item-titulo">${escapeHtml(a.titulo)}</span>
                <span class="admin-badge admin-badge-${escapeHtml(a.estado)}">${escapeHtml(a.estado)}</span>
            </div>
            <p class="admin-item-meta">${escapeHtml(a.curso)} · Ciclo ${escapeHtml(String(a.ciclo ?? ''))} · ${escapeHtml(a.tipo_recurso)} · ${formatearFecha(a.created_at)}</p>
            <p class="admin-item-meta">Enviado por: ${escapeHtml(a.autor_email)}</p>
            ${a.descripcion ? `<p class="admin-item-texto" style="white-space:pre-line">${escapeHtml(a.descripcion)}</p>` : ''}
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
                ${rutasDe(a.url_recurso).map((r, i, todas) => `<button type="button" class="modulo-accion admin-btn-ver-archivo" data-ruta="${escapeHtml(r)}">${todas.length > 1 ? `Ver archivo ${i + 1} →` : 'Ver archivo →'}</button>`).join('')}
                <button type="button" class="admin-btn-eliminar" data-id="${a.id}" data-ruta="${escapeHtml(a.url_recurso || '')}" aria-label="Eliminar propuesta" title="Eliminar">🗑</button>
            </div>
        </div>
    `).join('');

    cont.querySelectorAll('.admin-btn-ver-archivo').forEach((btn) => {
        btn.addEventListener('click', () => abrirAdjuntoAsesoria(btn.dataset.ruta, btn));
    });
    cont.querySelectorAll('.admin-btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarAsesoria(btn.dataset.id, btn.dataset.ruta, btn));
    });
}

// Una evaluación puede traer varios archivos: sus rutas van una por línea en url_recurso.
function rutasDe(url) {
    return String(url || '').split('\n').map((x) => x.trim()).filter(Boolean);
}

// El bucket "asesorias-adjuntos" es privado: si `urlRecurso` es un link
// externo (Drive, YouTube, etc.) se abre tal cual. Si es un archivo
// propio subido a Storage, se pide una URL firmada temporal (5 min,
// suficiente para revisar/descargar) porque ya no existe una URL pública fija.
async function abrirAdjuntoAsesoria(urlRecurso, btn) {
    if (urlRecurso.startsWith('http')) {
        window.open(urlRecurso, '_blank', 'noopener');
        return;
    }

    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Abriendo…';

    const { data, error } = await supabase.storage.from(BUCKET_ASESORIAS).createSignedUrl(urlRecurso, 300);

    btn.disabled = false;
    btn.textContent = textoOriginal;

    if (error || !data) {
        alert('No se pudo abrir el archivo: ' + (error?.message || 'error desconocido'));
        return;
    }

    window.open(data.signedUrl, '_blank', 'noopener');
}

// Si la propuesta tenía un archivo propio (no un link externo), se borra
// también del Storage al eliminar la fila — para no dejar basura ahí.
// Recuerda: usa el botón "Ver archivo" para revisarlo/descargarlo ANTES
// de eliminar, porque esta acción no se puede deshacer.
async function eliminarAsesoria(id, urlRecurso, btn) {
    const rutasPropias = rutasDe(urlRecurso).filter((r) => !r.startsWith('http'));
    const tieneArchivoPropio = rutasPropias.length > 0;
    const mensaje = tieneArchivoPropio
        ? 'Se borrará esta propuesta junto con su archivo adjunto. Si no lo has descargado, ya no podrás recuperarlo.'
        : 'Esta propuesta se borrará de forma permanente y no podrás recuperarla.';

    const ok = await confirmarAccion(mensaje, { titulo: '¿Eliminar esta propuesta?' });
    if (!ok) return;

    btn.disabled = true;

    if (tieneArchivoPropio) {
        const { error: errStorage } = await supabase.storage.from(BUCKET_ASESORIAS).remove(rutasPropias);
        if (errStorage) {
            // No detenemos el borrado de la fila por esto — solo avisamos
            // en consola. Es mejor que quede un archivo huérfano a que la
            // propuesta rechazada se quede pegada en el panel para siempre.
            console.error('No se pudo borrar el archivo del Storage:', errStorage);
        }
    }

    const { error } = await supabase.from('asesorias_propuestas').delete().eq('id', id);

    if (error) {
        btn.disabled = false;
        alert('No se pudo eliminar: ' + error.message);
        return;
    }

    btn.closest('.admin-item').remove();
}

/* ============================================================
   CARGAS HORARIAS ENVIADAS (Horarios → "Envíanos la carga de tu facultad")
   Mismo patrón que Asesorías propuestas: bucket privado, URL firmada
   temporal para revisar el archivo y borrado de fila + archivo.
   Flujo: revisas el archivo, lo conviertes con
   scripts/generar_carga_horario.py (o un conversor para ese formato),
   lo publicas en horarios/static/data/cargas/ y lo sumas al
   CATALOGO_CARGAS de horarios/index.html.
   ============================================================ */
async function cargarCargasEnviadas() {
    const cont = document.getElementById('listaCargas');
    if (!cont) return;
    const { data, error } = await supabase
        .from('cargas_horarias_enviadas')
        .select('id, facultad, ciclo, ruta_archivo, nombre_archivo, comentario, autor_email, created_at')
        .order('created_at', { ascending: false });

    if (error) {
        cont.innerHTML = `<p class="admin-vacio">No se pudo cargar: ${escapeHtml(error.message)}</p>`;
        return;
    }
    contarNovedades('cargas', data.map((x) => x.created_at));
    if (!data.length) {
        cont.innerHTML = '<p class="admin-vacio">Nadie ha enviado una carga horaria todavía.</p>';
        return;
    }

    cont.innerHTML = data.map((c) => `
        <div class="admin-item" data-id="${c.id}">
            <div class="admin-item-cabecera">
                <span class="admin-item-titulo">${escapeHtml(c.facultad)} · ${escapeHtml(c.ciclo)}</span>
            </div>
            <p class="admin-item-meta">${escapeHtml(c.nombre_archivo || 'archivo')} · ${formatearFecha(c.created_at)}</p>
            <p class="admin-item-meta">Enviado por: ${escapeHtml(c.autor_email || '—')}</p>
            ${c.comentario ? `<p class="admin-item-texto">${escapeHtml(c.comentario)}</p>` : ''}
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
                <button type="button" class="modulo-accion admin-btn-ver-carga" data-ruta="${escapeHtml(c.ruta_archivo)}">Ver archivo →</button>
                <button type="button" class="admin-btn-eliminar admin-btn-eliminar-carga" data-id="${c.id}" data-ruta="${escapeHtml(c.ruta_archivo)}" aria-label="Eliminar envío" title="Eliminar">🗑</button>
            </div>
        </div>
    `).join('');

    cont.querySelectorAll('.admin-btn-ver-carga').forEach((btn) => {
        btn.addEventListener('click', () => abrirCargaEnviada(btn.dataset.ruta, btn));
    });
    cont.querySelectorAll('.admin-btn-eliminar-carga').forEach((btn) => {
        btn.addEventListener('click', () => eliminarCargaEnviada(btn.dataset.id, btn.dataset.ruta, btn));
    });
}

async function abrirCargaEnviada(ruta, btn) {
    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Abriendo…';
    const { data, error } = await supabase.storage.from(BUCKET_CARGAS).createSignedUrl(ruta, 300);
    btn.disabled = false;
    btn.textContent = textoOriginal;
    if (error || !data) {
        alert('No se pudo abrir el archivo: ' + (error?.message || 'error desconocido'));
        return;
    }
    window.open(data.signedUrl, '_blank', 'noopener');
}

async function eliminarCargaEnviada(id, ruta, btn) {
    const ok = await confirmarAccion(
        'Se borrará este envío junto con su archivo. Si no lo has descargado, ya no podrás recuperarlo.',
        { titulo: '¿Eliminar esta carga horaria?' }
    );
    if (!ok) return;

    btn.disabled = true;
    if (ruta) {
        const { error: errStorage } = await supabase.storage.from(BUCKET_CARGAS).remove([ruta]);
        if (errStorage) console.error('No se pudo borrar el archivo del Storage:', errStorage);
    }

    // .select() devuelve las filas realmente borradas: si RLS no dejara
    // borrar, vendría vacío en vez de fingir que se borró.
    const { data, error } = await supabase.from('cargas_horarias_enviadas').delete().eq('id', id).select('id');
    if (error || !data || !data.length) {
        btn.disabled = false;
        alert('No se pudo eliminar: ' + (error?.message || 'sin permiso para borrar'));
        return;
    }
    btn.closest('.admin-item').remove();
}

/* ============================================================
   NOTIFICACIONES
   Reemplaza el flujo manual por Table Editor: se crea y se borra
   directo desde este panel. El canal ('solo_web' / 'web_y_correo')
   nunca se escribe a mano — lo decide el switch de "Enviar también
   por correo" para que no dependa de acordarse del valor exacto.
   ============================================================ */
// Tipos de aviso (cada uno lo controla un interruptor de Perfil → Avisos).
const ETIQUETA_TIPO_AVISO = {
    novedades: 'Novedades de SIGA',
    asesorias: 'Nuevas asesorías',
    recordatorios: 'Recordatorios',
    respuestas: 'Respuestas',
};

async function cargarNotificaciones() {
    const cont = document.getElementById('listaNotificaciones');
    const [{ data, error }, { data: ocultas, error: errOcultas }] = await Promise.all([
        supabase
            .from('notificaciones')
            .select('id, titulo, mensaje, canal, tipo, creado_en')
            .is('destinatario', null) // las personales ("respondieron tu idea"…) no se listan aquí
            .order('creado_en', { ascending: false })
            .limit(20),
        // Reutiliza la misma tabla que usa la campanita de los alumnos
        // para "ocultar solo para mí" — acá con tu propio UID de admin,
        // en vez de crear una tabla o política nueva para esto.
        supabase.from('notificaciones_ocultas').select('notificacion_id').eq('user_id', ADMIN_UID),
    ]);

    if (error) {
        cont.innerHTML = `<p class="admin-vacio">No se pudo cargar: ${escapeHtml(error.message)}</p>`;
        return;
    }
    if (errOcultas) console.warn('No se pudo cargar tus notificaciones ocultas:', errOcultas);

    const idsOcultasParaMi = new Set((ocultas || []).map((o) => o.notificacion_id));
    const visibles = (data || []).filter((n) => !idsOcultasParaMi.has(n.id));

    if (!visibles.length) {
        cont.innerHTML = '<p class="admin-vacio">Todavía no has publicado ninguna notificación.</p>';
        return;
    }

    cont.innerHTML = visibles.map((n) => {
        const esCorreo = n.canal === 'web_y_correo';
        return `
        <div class="admin-item" data-id="${n.id}">
            <div class="admin-item-cabecera">
                <span class="admin-item-titulo">${escapeHtml(n.titulo)}</span>
                <span class="admin-badge admin-badge-${escapeHtml(n.canal)}">${esCorreo ? '📧 Web + correo' : '🌐 Solo web'}</span>
            </div>
            <p class="admin-item-meta">${formatearFecha(n.creado_en)} · ${escapeHtml(ETIQUETA_TIPO_AVISO[n.tipo] || 'Novedades de SIGA')}</p>
            <p class="admin-item-texto">${escapeHtml(n.mensaje)}</p>
            <button type="button" class="admin-btn-ocultar-notif" data-id="${n.id}" aria-label="Ocultar solo para mí" title="Ocultar solo para mí (sigue visible para los alumnos)">🙈</button>
            <button type="button" class="admin-btn-eliminar" data-id="${n.id}" aria-label="Eliminar para todos" title="Eliminar para todos">🗑</button>
        </div>`;
    }).join('');

    cont.querySelectorAll('.admin-btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarNotificacion(btn.dataset.id, btn));
    });
    cont.querySelectorAll('.admin-btn-ocultar-notif').forEach((btn) => {
        btn.addEventListener('click', () => ocultarNotificacionParaMi(btn.dataset.id, btn));
    });

    decorarCorreos(cont, { confirmarAccion }); // avance de correos + botón "Enviar a los que faltan"
}

async function eliminarNotificacion(id, btn) {
    const ok = await confirmarAccion('Esta notificación se borrará para TODOS los alumnos — incluso quienes aún no la habían visto — y no podrás recuperarla. Si solo quieres quitarla de tu panel sin afectar a nadie más, usa el botón 🙈 "Ocultar solo para mí" en su lugar.', {
        titulo: '¿Eliminar esta notificación para todos?',
    });
    if (!ok) return;

    btn.disabled = true;

    // .select() al final para detectar en el acto si la política RLS de
    // borrado bloqueó la operación (mismo patrón que en Sugerencias).
    const { data, error } = await supabase.from('notificaciones').delete().eq('id', id).select();

    if (error) {
        btn.disabled = false;
        alert('No se pudo eliminar: ' + error.message);
        return;
    }

    if (!data || data.length === 0) {
        btn.disabled = false;
        alert('No se pudo eliminar: no tienes permiso para esta acción. Revisa la política RLS de DELETE en "notificaciones".');
        return;
    }

    btn.closest('.admin-item').remove();
}

/* No borra nada de la tabla "notificaciones" — solo agrega tu UID a
   notificaciones_ocultas para esa notificación, igual que cuando un
   alumno borra una de su propia campanita. Sigue existiendo para
   todos los demás, tal cual. No hay (todavía) una pantalla para
   "deshacer" esto — si más adelante la necesitas, se puede agregar. */
async function ocultarNotificacionParaMi(id, btn) {
    btn.disabled = true;

    const { error } = await supabase
        .from('notificaciones_ocultas')
        .upsert({ user_id: ADMIN_UID, notificacion_id: id }, { onConflict: 'user_id,notificacion_id', ignoreDuplicates: true });

    if (error) {
        btn.disabled = false;
        alert('No se pudo ocultar: ' + error.message);
        return;
    }

    btn.closest('.admin-item').remove();
}

function inicializarFormNotificacion() {
    const form = document.getElementById('formNotificacion');
    if (!form) return;

    const inputTitulo = document.getElementById('notifTitulo');
    const inputMensaje = document.getElementById('notifMensaje');
    const inputCorreo = document.getElementById('notifPorCorreo');
    const btnPublicar = document.getElementById('btnPublicarNotif');
    const msg = document.getElementById('notifMsg');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const titulo = inputTitulo.value.trim();
        const mensaje = inputMensaje.value.trim();
        if (!titulo || !mensaje) return;

        const canal = inputCorreo.checked ? 'web_y_correo' : 'solo_web';
        const marcado = form.querySelector('input[name="notifTipo"]:checked');
        const tipo = marcado ? marcado.value : 'novedades';

        btnPublicar.disabled = true;
        btnPublicar.textContent = 'Publicando…';
        msg.textContent = '';
        msg.className = 'admin-msg';

        const { error } = await supabase.from('notificaciones').insert({ titulo, mensaje, canal, tipo });

        btnPublicar.disabled = false;
        btnPublicar.textContent = 'Publicar notificación';

        if (error) {
            msg.textContent = 'No se pudo publicar: ' + error.message;
            msg.className = 'admin-msg error';
            return;
        }

        msg.textContent = canal === 'web_y_correo'
            ? '✅ Publicada — se está enviando el correo a los alumnos activos.'
            : '✅ Publicada — visible en la campanita de SIGA.';
        msg.className = 'admin-msg exito';

        form.reset();
        cargarNotificaciones();
    });
}
/* ============================================================
   VISTA INTRANOTAS (solo lectura) — rehecha en sep 2026 para las
   tablas nuevas (notas_curso, avance_curricular, perfiles_usuario).

   Sirve para dos cosas:
     1) Soporte: elegir un alumno y ver exactamente qué tiene guardado.
     2) Planificar asesorías: ver qué cursos lleva la comunidad y en
        cuáles hay más alumnos en riesgo.

   Seguridad: todo es SELECT. Depende de 3 políticas RLS de solo
   lectura para ADMIN_UID (admin_lee_notas_curso,
   admin_lee_avance_curricular, admin_lee_perfiles_usuario). Nunca
   toca credenciales_intralu. Ya no usa iframe: así notas.js de
   producción no necesita ningún "modo vista previa".
   ============================================================ */
const UMBRAL_APROBACION_VI = 10; // mismo umbral que intranotas/notas.js
const TOP_RANKING_VI = 10;

let viListaCargada = false;
let viPerfiles = {};        // { user_id: perfil }
let viNotasResumen = [];    // filas livianas de notas_curso (sin evaluaciones)
let viAlumnos = [];         // lista del selector, ya ordenada
let viModoRanking = 'actual';
let viPeriodoActual = null; // periodo más reciente presente en notas_curso (ej. "20262")
let viAlumnoActual = null;  // { alumno, notas, avance }
const SIN_FACULTAD_VI = '__sin__';
let viOrden = 'todos';      // orden de la tabla de cursos: 'todos' | 'desaprobados' | 'promedio'
let viFacultad = '';        // '' = todas | nombre de la facultad | SIN_FACULTAD_VI = sin facultad aún
let viBuscarCursoTexto = '';
let viVerTodos = false;     // false = solo los primeros TOP_RANKING_VI cursos
let viPerfilesLista = [];   // perfiles completos (sin filtrar)
let viNotasFiltradas = [];  // notas de la facultad elegida (lo que alimenta tarjetas y tabla)

// Quita tildes y pasa a minúsculas para que la búsqueda no dependa
// de que el admin tipee los acentos exactos.
function normalizarTexto(v) {
    return (v ?? '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Nombres y cursos vienen de datos de usuarios: siempre se escapan
// antes de ir a innerHTML.
function escaparHtml(v) {
    return (v ?? '').toString()
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function periodoConGuionVi(p) {
    const s = String(p ?? '');
    return s.length === 5 ? `${s.slice(0, 4)}-${s.slice(4)}` : s;
}

function numeroONull(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function formatearNota(v) {
    const n = numeroONull(v);
    return n === null ? '—' : n.toFixed(1);
}

// Nota de referencia para medir riesgo: la final si ya existe; si el
// curso sigue en proceso, el promedio de prácticas.
function notaReferencia(fila) {
    const final = numeroONull(fila.promedio_final);
    return final !== null ? final : numeroONull(fila.promedio_practicas);
}

function haceCuanto(iso) {
    if (!iso) return '—';
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return 'justo ahora';
    if (min < 60) return `hace ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `hace ${h} h`;
    const d = Math.round(h / 24);
    return d === 1 ? 'hace 1 día' : `hace ${d} días`;
}

// Supabase devuelve como máximo 1000 filas por consulta: con 350+
// usuarios, notas_curso pasa ese límite rápido. Esto pide por páginas
// hasta traer todo.
async function traerTodo(crearConsulta) {
    const PAGINA = 1000;
    let desde = 0;
    const todas = [];
    for (; ;) {
        const { data, error } = await crearConsulta().range(desde, desde + PAGINA - 1);
        if (error) throw error;
        todas.push(...(data || []));
        if (!data || data.length < PAGINA) break;
        desde += PAGINA;
    }
    return todas;
}

async function cargarListaVistaIntranotas() {
    viListaCargada = true;
    const entradaAlumno = document.getElementById('viBuscar');

    let perfiles, notas;
    try {
        [perfiles, notas] = await Promise.all([
            traerTodo(() => supabase.from('perfiles_usuario')
                .select('user_id, nombre, codigo_estudiante, facultad, carrera, periodo_ingreso, periodo_actual, foto_url, creado_en')
                .order('user_id')),
            traerTodo(() => supabase.from('notas_curso')
                .select('user_id, periodo, codigo_curso, nombre_curso, seccion, promedio_practicas, promedio_final, actualizado_en')
                .order('id')),
        ]);
    } catch (error) {
        entradaAlumno.placeholder = 'Error al cargar';
        document.getElementById('viMetricas').innerHTML =
            `<p class="admin-vacio">No se pudo cargar: ${escaparHtml(error.message)}. Revisa las políticas RLS de admin.</p>`;
        return;
    }

    // Hay cuentas que ya entraron a SIGA pero aún no tienen fila en perfiles_usuario: se suman como
    // «perfiles» vacíos para que el total sea el real. Si falta correr el SQL admin_cuentas, se sigue como antes.
    try {
        const cuentas = await traerTodo(() => supabase.rpc('admin_cuentas'));
        const conPerfil = new Set(perfiles.map((p) => p.user_id));
        cuentas.filter((cta) => !conPerfil.has(cta.user_id)).forEach((cta) => {
            perfiles.push({
                user_id: cta.user_id,
                nombre: cta.nombre_cuenta || (cta.email ? cta.email.split('@')[0] : null),
                codigo_estudiante: null, facultad: null, carrera: null,
                periodo_ingreso: null, periodo_actual: null, foto_url: null,
                creado_en: cta.creado_en, sinPerfil: true,
            });
        });
    } catch (errorCuentas) {
        console.warn('No se pudo traer el total de cuentas (¿falta correr el SQL admin_cuentas?):', errorCuentas);
    }

    viPerfiles = {};
    perfiles.forEach((p) => { viPerfiles[p.user_id] = p; });
    viNotasResumen = notas;
    viPeriodoActual = notas.reduce((max, f) => (String(f.periodo) > (max || '') ? String(f.periodo) : max), null);

    viPerfilesLista = perfiles;
    prepararFiltroFacultadVi(perfiles);
    pintarFacultadesVi(perfiles);
    refrescarVistaVi();
    construirSelectorAlumnosVi(perfiles, notas);
}

function pintarMetricasVi(perfiles, notas) {
    const alumnosConNotas = new Set(notas.map((f) => f.user_id)).size;
    const periodos = new Set(notas.map((f) => `${f.user_id}|${f.periodo}`)).size;
    const ultima = notas.reduce((max, f) => (f.actualizado_en && f.actualizado_en > (max || '') ? f.actualizado_en : max), null);

    const tarjeta = (etiqueta, valor) =>
        `<div class="vi-metrica"><span>${etiqueta}</span><strong>${valor}</strong></div>`;

    // Semáforo: verde hasta 2 días, ámbar hasta 7, rojo si pasó más de una semana.
    const dias = ultima ? (Date.now() - new Date(ultima).getTime()) / 86400000 : null;
    const estadoSync = dias === null ? '' : (dias <= 2 ? 'vi-sync-ok' : (dias <= 7 ? 'vi-sync-ambar' : 'vi-sync-rojo'));
    const tarjetaSync = `<div class="vi-metrica ${estadoSync}" title="Verde: hasta 2 días · Ámbar: hasta 7 días · Rojo: más de 7 días"><span>Última sincronización</span><strong>${estadoSync ? '<i class="vi-punto"></i>' : ''}${haceCuanto(ultima)}</strong></div>`;

    document.getElementById('viMetricas').innerHTML =
        `<div class="vi-metrica" title="Cuentas creadas en SIGA, hayan completado su perfil o no"><span>Cuentas registradas</span><strong>${perfiles.length}</strong><small class="vi-metrica-nota">${perfiles.filter((p) => !p.sinPerfil).length} con perfil creado</small></div>` +
        tarjeta('Alumnos con notas', alumnosConNotas) +
        tarjeta('Periodos sincronizados', periodos) +
        tarjetaSync;
}

function pintarBarras(contenedorId, filas, textoVacio) {
    const cont = document.getElementById(contenedorId);
    if (!filas.length) {
        cont.innerHTML = `<p class="admin-vacio" style="padding:12px 0;">${textoVacio}</p>`;
        return;
    }
    const max = Math.max(...filas.map((f) => f.valor));
    cont.innerHTML = filas.map((f) => `
        <div class="vi-barra-fila${f.valor === 0 ? ' vi-barra-cero' : ''}">
            <span class="vi-barra-etiqueta" title="${escaparHtml(f.titulo || f.etiqueta)}">${escaparHtml(f.etiqueta)}</span>
            <div class="vi-barra-pista"><div class="vi-barra-relleno" style="width:${f.valor === 0 ? 0 : Math.max(4, Math.round((f.valor / max) * 100))}%"></div></div>
            <span class="vi-barra-detalle">${f.detalle}</span>
        </div>`).join('');
}

// Cuenta de perfiles por facultad. Siempre salen las 11 facultades de la UNI (intranotas/facultades-datos.js),
// aunque todavía no tengan a nadie, más «Sin facultad aún» y, si algún perfil trae una sigla que no está en
// la lista, también esa. Con usuarios primero (de mayor a menor) y las vacías después, de la A a la Z.
function conteoPorFacultadVi(perfiles) {
    const conteo = {};
    perfiles.forEach((p) => {
        const clave = p.facultad || SIN_FACULTAD_VI;
        conteo[clave] = (conteo[clave] || 0) + 1;
    });
    const conocidas = FACULTADES.map((f) => ({ sigla: f.sigla, nombre: f.nombre, n: conteo[f.sigla] || 0 }));
    const extrañas = Object.keys(conteo)
        .filter((k) => k !== SIN_FACULTAD_VI && !FACULTADES.some((f) => f.sigla === k))
        .map((k) => ({ sigla: k, nombre: k, n: conteo[k] }));
    const lista = [...conocidas, ...extrañas]
        .sort((a, b) => (b.n - a.n) || a.sigla.localeCompare(b.sigla, 'es', { sensitivity: 'base' }));
    if (conteo[SIN_FACULTAD_VI]) lista.push({ sigla: SIN_FACULTAD_VI, nombre: 'Sin facultad aún', n: conteo[SIN_FACULTAD_VI] });
    return lista;
}

function pintarFacultadesVi(perfiles) {
    const total = perfiles.length || 1;
    const filas = conteoPorFacultadVi(perfiles).map((f) => ({
        etiqueta: f.sigla === SIN_FACULTAD_VI ? 'Sin facultad aún' : f.sigla,
        titulo: f.nombre,
        valor: f.n,
        detalle: `${f.n} · ${Math.round((100 * f.n) / total)}%`,
    }));
    // Cada facultad es una tarjeta con su ícono y su color oficial (los de intranotas/facultades-datos.js).
    const cont = document.getElementById('viFacultades');
    if (!filas.length) {
        cont.innerHTML = '<p class="admin-vacio" style="padding:12px 0;">Todavía no hay perfiles.</p>';
        return;
    }
    const max = Math.max(...filas.map((f) => f.valor));
    cont.innerHTML = filas.map((f) => {
        const fac = FACULTADES.find((x) => x.sigla === f.etiqueta);
        const color = fac ? fac.color : '#8A8A8A';
        const icono = fac
            ? `<img class="vi-fac-icono" src="intranotas/${escaparHtml(fac.icono)}" alt="" loading="lazy">`
            : '<span class="vi-fac-icono vi-fac-sin" aria-hidden="true">?</span>';
        const ancho = f.valor === 0 ? 0 : Math.max(4, Math.round((f.valor / max) * 100));
        return `
        <div class="vi-fac${f.valor === 0 ? ' vi-fac-cero' : ''}" style="--fc:${color}" title="${escaparHtml(f.titulo || f.etiqueta)}">
            ${icono}
            <div class="vi-fac-cuerpo">
                <div class="vi-fac-fila"><span class="vi-fac-sigla">${escaparHtml(f.etiqueta)}</span><span class="vi-fac-n">${f.detalle}</span></div>
                <div class="vi-fac-pista"><div class="vi-fac-relleno" style="width:${ancho}%"></div></div>
            </div>
        </div>`;
    }).join('');
}

// ───────────── Filtro por facultad ─────────────

function facultadDeUsuarioVi(userId) {
    const p = viPerfiles[userId];
    return (p && p.facultad) || '';
}

// El selector lista las 11 facultades de la UNI con su sigla y cuántos perfiles tiene cada una, para que ya estén
// disponibles cuando lleguen alumnos de otras facultades. «Sin facultad aún» aparece si hay perfiles sin elegirla.
function prepararFiltroFacultadVi(perfiles) {
    const caja = document.getElementById('viFiltros');
    const sel = document.getElementById('viFacultad');
    const lista = conteoPorFacultadVi(perfiles);
    const opciones = [['', `Todas (${perfiles.length})`], ...lista.map((f) => [
        f.sigla,
        `${f.sigla === SIN_FACULTAD_VI ? 'Sin facultad aún' : f.sigla} (${f.n})`,
    ])];
    caja.hidden = false;
    sel.innerHTML = opciones.map(([v, t]) => `<option value="${escaparHtml(v)}">${escaparHtml(t)}</option>`).join('');
    sel.value = viFacultad;
}

// Recalcula tarjetas y tabla con la facultad elegida. «Usuarios por facultad» y «Ver un alumno» no se filtran.
function refrescarVistaVi() {
    const coincide = (userId) => !viFacultad
        || (viFacultad === SIN_FACULTAD_VI ? !facultadDeUsuarioVi(userId) : facultadDeUsuarioVi(userId) === viFacultad);
    const perfilesF = viPerfilesLista.filter((p) => coincide(p.user_id));
    viNotasFiltradas = viNotasResumen.filter((f) => coincide(f.user_id));
    viVerTodos = false;
    pintarMetricasVi(perfilesF, viNotasFiltradas);
    pintarRankingVi();
}

// Los nombres vienen de INTRALU en MAYÚSCULAS y sin tildes: se muestran como frase con tildes
// («Analítica de datos», «Química II»). La lógica vive en js/nombres-curso.js.
function nombreLegibleVi(txt) {
    return nombreCursoLegible(txt);
}

// Tabla de cursos. «Desaprobado» = nota menor a 10 (si el curso sigue en proceso, se usa el promedio de prácticas).
// «En riesgo» = alumno que desaprobó el MISMO curso 2 o más veces y todavía no lo aprueba; esa columna
// solo aparece cuando hay al menos un caso.
function pintarRankingVi() {
    const esActual = viModoRanking === 'actual';
    const todas = viNotasFiltradas;
    const filas = esActual ? todas.filter((f) => String(f.periodo) === viPeriodoActual) : todas;

    const historial = new Map();
    todas.forEach((f) => {
        const k = `${f.user_id}|${f.codigo_curso}`;
        if (!historial.has(k)) historial.set(k, []);
        historial.get(k).push({ periodo: String(f.periodo), ref: notaReferencia(f) });
    });
    const enRiesgo = (userId, codigo) => {
        const intentos = historial.get(`${userId}|${codigo}`) || [];
        const malos = intentos.filter((x) => x.ref !== null && x.ref < UMBRAL_APROBACION_VI);
        if (malos.length < 2) return false;
        const ultimoMalo = malos.reduce((m, x) => (x.periodo > m ? x.periodo : m), '');
        return !intentos.some((x) => x.ref !== null && x.ref >= UMBRAL_APROBACION_VI && x.periodo > ultimoMalo);
    };

    const porCurso = {};
    filas.forEach((f) => {
        const c = porCurso[f.codigo_curso] || (porCurso[f.codigo_curso] = {
            codigo: f.codigo_curso, nombre: '', alumnos: new Set(), conNota: new Set(),
            desaprobados: new Set(), riesgo: new Set(), notas: [],
        });
        if (!c.nombre && f.nombre_curso) c.nombre = f.nombre_curso;
        c.alumnos.add(f.user_id);
        const ref = notaReferencia(f);
        if (ref !== null) {
            c.conNota.add(f.user_id);
            c.notas.push(ref);
            if (ref < UMBRAL_APROBACION_VI) c.desaprobados.add(f.user_id);
        }
        if (enRiesgo(f.user_id, f.codigo_curso)) c.riesgo.add(f.user_id);
    });

    let cursos = Object.values(porCurso).map((c) => ({
        codigo: c.codigo,
        nombre: nombreLegibleVi(c.nombre),
        nAlumnos: c.alumnos.size,
        nConNota: c.conNota.size,
        bajo: c.desaprobados.size,
        riesgo: c.riesgo.size,
        promedio: c.notas.length ? c.notas.reduce((a, b) => a + b, 0) / c.notas.length : null,
    }));

    const q = normalizarTexto(viBuscarCursoTexto.trim());
    if (q) cursos = cursos.filter((c) => normalizarTexto(`${c.codigo} ${c.nombre}`).includes(q));

    const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    const tasa = (c) => (c.nConNota ? c.bajo / c.nConNota : 0);
    const criterios = {
        todos: (a, b) => (b.nAlumnos - a.nAlumnos) || (b.bajo - a.bajo) || porNombre(a, b),
        desaprobados: (a, b) => (b.bajo - a.bajo) || (tasa(b) - tasa(a)) || (b.nAlumnos - a.nAlumnos) || porNombre(a, b),
        promedio: (a, b) => ((a.promedio === null) - (b.promedio === null)) || (a.promedio - b.promedio) || porNombre(a, b),
    };
    cursos.sort(criterios[viOrden] || criterios.todos);

    document.getElementById('viRankingNota').textContent = esActual
        ? `Periodo ${periodoConGuionVi(viPeriodoActual) || '—'} · desaprobado = nota menor a ${UMBRAL_APROBACION_VI}; si el curso sigue en proceso se usa el promedio de prácticas.`
        : `Todos los periodos · desaprobado = nota menor a ${UMBRAL_APROBACION_VI}.`;

    const cont = document.getElementById('viRanking');
    if (!cursos.length) {
        cont.innerHTML = `<p class="admin-vacio" style="padding:12px 0;">${q ? 'Ningún curso coincide con esa búsqueda.' : (viFacultad ? 'Todavía no hay notas de esta facultad.' : 'Todavía no hay notas en este periodo.')}</p>`;
        return;
    }

    const hayRiesgo = cursos.some((c) => c.riesgo > 0);
    const max = Math.max(...cursos.map((c) => c.nAlumnos));
    const visibles = viVerTodos ? cursos : cursos.slice(0, TOP_RANKING_VI);
    const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : '—');

    const filasHtml = visibles.map((c) => `
        <tr>
            <td>
                <div class="vi-curso-nombre" title="${escaparHtml(c.codigo)} — ${escaparHtml(c.nombre)}">${escaparHtml(c.nombre) || '(sin nombre)'}${c.nAlumnos < 5 ? ' <span class="vi-tag" title="Con menos de 5 alumnos el promedio y los porcentajes no son representativos">muestra chica</span>' : ''}</div>
                <div class="vi-curso-cod">${escaparHtml(c.codigo)}</div>
                <div class="vi-barra-pista vi-barra-fina"><div class="vi-barra-relleno" style="width:${Math.max(4, Math.round((c.nAlumnos / max) * 100))}%"></div></div>
            </td>
            <td class="vi-num">${c.nAlumnos}</td>
            <td class="vi-num">${c.promedio === null ? '—' : c.promedio.toFixed(1)}</td>
            <td class="vi-num">${c.bajo ? `<span class="vi-riesgo">${c.bajo}</span> <span class="vi-pct">(${pct(c.bajo, c.nConNota)})</span>` : '<span class="vi-cero">0</span>'}</td>
            ${hayRiesgo ? `<td class="vi-num">${c.riesgo ? `<span class="vi-riesgo">${c.riesgo}</span>` : '<span class="vi-cero">0</span>'}</td>` : ''}
        </tr>`).join('');

    cont.innerHTML = `
        <div class="vi-tabla-scroll">
            <table class="vi-tabla vi-tabla-cursos">
                <thead><tr>
                    <th>Curso</th>
                    <th class="vi-num">Alumnos</th>
                    <th class="vi-num">Promedio</th>
                    <th class="vi-num">Desaprobados</th>
                    ${hayRiesgo ? '<th class="vi-num" title="Desaprobó este mismo curso 2 o más veces y aún no lo aprueba">En riesgo</th>' : ''}
                </tr></thead>
                <tbody>${filasHtml}</tbody>
            </table>
        </div>
        ${hayRiesgo ? '<p class="vi-nota" style="margin:8px 0 0">En riesgo: alumnos que desaprobaron este mismo curso 2 o más veces y todavía no lo aprueban.</p>' : ''}
        ${cursos.length > TOP_RANKING_VI ? `<button type="button" class="vi-ver-todos">${viVerTodos ? `Ver solo los primeros ${TOP_RANKING_VI}` : `Ver todos (${cursos.length} cursos)`}</button>` : ''}`;
}

function construirSelectorAlumnosVi(perfiles, notas) {
    const resumen = {};
    notas.forEach((f) => {
        const r = resumen[f.user_id] || (resumen[f.user_id] = { periodos: new Set(), ultima: null });
        r.periodos.add(String(f.periodo));
        if (f.actualizado_en && f.actualizado_en > (r.ultima || '')) r.ultima = f.actualizado_en;
    });

    const ids = new Set([...perfiles.map((p) => p.user_id), ...Object.keys(resumen)]);
    viAlumnos = [...ids].map((userId) => ({
        userId,
        perfil: viPerfiles[userId] || {},
        nPeriodos: resumen[userId]?.periodos.size || 0,
        ultima: resumen[userId]?.ultima || null,
    }));
    // Primero quien sincronizó más recientemente; al final, quien nunca sincronizó.
    viAlumnos.sort((a, b) => (b.ultima || '').localeCompare(a.ultima || ''));

    viComboItems = viAlumnos.map((a, i) => {
        const codigo = a.perfil.codigo_estudiante || '(sin código)';
        const nombre = a.perfil.nombre || `Usuario ${a.userId.slice(0, 8)}…`;
        const extra = a.nPeriodos
            ? `${a.nPeriodos} periodo${a.nPeriodos === 1 ? '' : 's'} · ${haceCuanto(a.ultima)}`
            : 'sin notas';
        return { i, codigo, nombre, extra, norm: normalizarTexto(`${codigo} ${nombre}`) };
    });

    const entrada = document.getElementById('viBuscar');
    entrada.disabled = !viAlumnos.length;
    entrada.placeholder = viAlumnos.length ? 'Escribe un código o un nombre…' : 'Todavía no hay usuarios';
}

// ───────────── Cuadro único «Ver un alumno» ─────────────
// Un solo campo: al tocarlo o escribir se abre la lista, que se filtra por código o nombre (sin importar
// tildes ni mayúsculas). Flechas ↑ ↓ para moverse, Enter para elegir, Esc para cerrar.
let viComboItems = [];       // { i, codigo, nombre, extra, norm }; `i` = posición en viAlumnos
let viComboActivo = 0;       // posición resaltada dentro de la lista visible
let viComboFiltra = false;   // false = muestra todos; true = filtra por lo que escribiste
const MAX_OPCIONES_COMBO_VI = 60;

function pintarComboVi() {
    const lista = document.getElementById('viComboLista');
    const entrada = document.getElementById('viBuscar');
    const q = viComboFiltra ? normalizarTexto(entrada.value) : '';
    const coinciden = viComboItems.filter((it) => !q || it.norm.includes(q));
    const mostrados = coinciden.slice(0, MAX_OPCIONES_COMBO_VI);
    const elegido = document.getElementById('viUsuarioValor').value;
    viComboActivo = 0;

    lista.innerHTML = mostrados.length
        ? mostrados.map((it, n) => `<li role="option" id="viOp${it.i}" data-i="${it.i}" class="vi-op${n === 0 ? ' activa' : ''}${String(it.i) === elegido ? ' elegida' : ''}" aria-selected="${String(it.i) === elegido}"><b>${escaparHtml(it.codigo)}</b> — ${escaparHtml(it.nombre)} <span class="vi-op-extra">· ${escaparHtml(it.extra)}</span></li>`).join('')
        + (coinciden.length > mostrados.length ? `<li class="vi-op-aviso" aria-hidden="true">Mostrando ${mostrados.length} de ${coinciden.length}. Sigue escribiendo para acotar.</li>` : '')
        : '<li class="vi-op-aviso" aria-hidden="true">Nadie coincide con esa búsqueda.</li>';
    entrada.setAttribute('aria-activedescendant', mostrados.length ? `viOp${mostrados[0].i}` : '');
}

function abrirComboVi() {
    if (!viComboItems.length) return;
    pintarComboVi();
    document.getElementById('viComboLista').hidden = false;
    document.getElementById('viBuscar').setAttribute('aria-expanded', 'true');
}

function cerrarComboVi() {
    document.getElementById('viComboLista').hidden = true;
    const entrada = document.getElementById('viBuscar');
    entrada.setAttribute('aria-expanded', 'false');
    entrada.setAttribute('aria-activedescendant', '');
}

function elegirAlumnoComboVi(indice) {
    const it = viComboItems[Number(indice)];
    if (!it) return;
    document.getElementById('viUsuarioValor').value = String(it.i);
    document.getElementById('viBuscar').value = `${it.codigo} — ${it.nombre}`;
    viComboFiltra = false;
    cerrarComboVi();
    mostrarAlumnoVi(viAlumnos[it.i]);
}

function moverComboVi(paso) {
    const opciones = [...document.querySelectorAll('#viComboLista .vi-op')];
    if (!opciones.length) return;
    viComboActivo = (viComboActivo + paso + opciones.length) % opciones.length;
    opciones.forEach((li, n) => li.classList.toggle('activa', n === viComboActivo));
    opciones[viComboActivo].scrollIntoView({ block: 'nearest' });
    document.getElementById('viBuscar').setAttribute('aria-activedescendant', opciones[viComboActivo].id);
}

function conectarComboAlumnosVi() {
    const entrada = document.getElementById('viBuscar');
    const lista = document.getElementById('viComboLista');

    entrada.addEventListener('focus', () => { viComboFiltra = false; entrada.select(); abrirComboVi(); });
    entrada.addEventListener('click', () => { if (lista.hidden) abrirComboVi(); });
    entrada.addEventListener('input', () => { viComboFiltra = true; abrirComboVi(); });
    entrada.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (lista.hidden) abrirComboVi(); else moverComboVi(e.key === 'ArrowDown' ? 1 : -1);
        } else if (e.key === 'Enter') {
            const activa = lista.hidden ? null : lista.querySelectorAll('.vi-op')[viComboActivo];
            if (activa) { e.preventDefault(); elegirAlumnoComboVi(activa.dataset.i); }
        } else if (e.key === 'Escape') {
            cerrarComboVi();
        }
    });
    // mousedown (y no click) para elegir antes de que el campo pierda el foco
    lista.addEventListener('mousedown', (e) => {
        const li = e.target.closest('.vi-op');
        if (!li) return;
        e.preventDefault();
        elegirAlumnoComboVi(li.dataset.i);
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#viCombo')) cerrarComboVi();
    });
}

async function mostrarAlumnoVi(alumno) {
    const detalle = document.getElementById('viDetalle');
    document.getElementById('viVacio').style.display = 'none';
    detalle.style.display = 'block';

    const p = alumno.perfil;
    const nombre = p.nombre || '(sin nombre)';
    const iniciales = nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    const avatar = p.foto_url
        ? `<img src="${escaparHtml(p.foto_url)}" alt="" class="vi-avatar">`
        : `<div class="vi-avatar">${escaparHtml(iniciales)}</div>`;
    const datos = [
        p.codigo_estudiante,
        [p.facultad, p.carrera].filter(Boolean).join(' · '),
        p.periodo_ingreso ? `ingreso ${periodoConGuionVi(p.periodo_ingreso)}` : null,
        p.periodo_actual ? `actual ${periodoConGuionVi(p.periodo_actual)}` : null,
    ].filter(Boolean).join(' · ');

    document.getElementById('viFicha').innerHTML = `${avatar}
        <div><p class="vi-ficha-nombre">${escaparHtml(nombre)}</p>
        <p class="vi-ficha-datos">${escaparHtml(datos || 'Sin datos de perfil')}</p></div>`;
    document.getElementById('viPeriodos').innerHTML = '';
    document.getElementById('viAvance').textContent = '';
    document.getElementById('viTabla').innerHTML = '<p class="admin-vacio" style="padding:16px 0;">Cargando…</p>';
    document.getElementById('viJsonSalida').textContent = 'Cargando…';

    const [notasRes, avanceRes] = await Promise.all([
        supabase.from('notas_curso')
            .select('periodo, codigo_curso, nombre_curso, seccion, promedio_practicas, promedio_final, nota_asistencia, evaluaciones, actualizado_en')
            .eq('user_id', alumno.userId),
        supabase.from('avance_curricular')
            .select('facultad, carrera, categoria, ciclo, codigo_curso, nombre_curso, creditos, nota, veces_llevado, situacion, periodo_normalizado, actualizado_en')
            .eq('user_id', alumno.userId),
    ]);

    // Si el admin ya eligió a otro alumno mientras esto cargaba, no pisar su vista.
    if (document.getElementById('viUsuarioValor').value !== String(viAlumnos.indexOf(alumno))) return;

    if (notasRes.error || avanceRes.error) {
        const msg = (notasRes.error || avanceRes.error).message;
        document.getElementById('viTabla').innerHTML = `<p class="admin-vacio">Error: ${escaparHtml(msg)}</p>`;
        document.getElementById('viJsonSalida').textContent = msg;
        return;
    }

    const notas = notasRes.data || [];
    const avance = avanceRes.data || [];
    viAlumnoActual = { alumno, notas, avance };

    if (avance.length) {
        const aprobados = avance.filter((c) => /aprob/i.test(c.situacion || '')
            || (numeroONull(c.nota) !== null && numeroONull(c.nota) >= UMBRAL_APROBACION_VI));
        const creditos = aprobados.reduce((s, c) => s + (Number(c.creditos) || 0), 0);
        document.getElementById('viAvance').textContent =
            `Avance: ${aprobados.length} de ${avance.length} cursos · ${creditos} créditos aprobados`;
    } else {
        document.getElementById('viAvance').textContent = 'Sin avance curricular guardado';
    }

    const periodos = [...new Set(notas.map((f) => String(f.periodo)))].sort().reverse();
    document.getElementById('viPeriodos').innerHTML = periodos.map((per, i) =>
        `<button type="button" class="vi-chip${i === 0 ? ' activo' : ''}" data-periodo="${escaparHtml(per)}">${escaparHtml(periodoConGuionVi(per))}</button>`
    ).join('');
    document.querySelectorAll('#viPeriodos .vi-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('#viPeriodos .vi-chip').forEach((c) => c.classList.remove('activo'));
            chip.classList.add('activo');
            pintarTablaPeriodoVi(chip.dataset.periodo);
        });
    });

    if (periodos.length) {
        pintarTablaPeriodoVi(periodos[0]);
    } else {
        document.getElementById('viTabla').innerHTML =
            '<p class="admin-vacio" style="padding:16px 0;">Este alumno todavía no sincronizó ningún periodo.</p>';
    }

    document.getElementById('viJsonSalida').textContent = JSON.stringify({
        perfil: p, notas_curso: notas, avance_curricular: avance,
    }, null, 2);
}

function pintarTablaPeriodoVi(periodo) {
    const filas = (viAlumnoActual?.notas || [])
        .filter((f) => String(f.periodo) === periodo)
        .sort((a, b) => (a.codigo_curso || '').localeCompare(b.codigo_curso || ''));

    const claseNota = (v) => {
        const n = numeroONull(v);
        return n !== null && n < UMBRAL_APROBACION_VI ? ' class="vi-riesgo"' : '';
    };

    document.getElementById('viTabla').innerHTML = `
        <div class="vi-tabla-scroll"><table class="vi-tabla">
            <thead><tr><th>Código</th><th>Curso</th><th>Secc.</th><th>Prácticas</th><th>Final</th><th>Asist.</th></tr></thead>
            <tbody>${filas.map((f) => `<tr>
                <td>${escaparHtml(f.codigo_curso)}</td>
                <td>${escaparHtml(nombreLegibleVi(f.nombre_curso))}</td>
                <td>${escaparHtml(f.seccion || '—')}</td>
                <td${claseNota(f.promedio_practicas)}>${formatearNota(f.promedio_practicas)}</td>
                <td${claseNota(f.promedio_final)}>${formatearNota(f.promedio_final)}</td>
                <td>${formatearNota(f.nota_asistencia)}</td>
            </tr>`).join('')}</tbody>
        </table></div>`;
}

function limpiarSeleccionVista() {
    document.getElementById('viUsuarioValor').value = '';
    document.getElementById('viBuscar').value = '';
    viComboFiltra = false;
    cerrarComboVi();
    document.getElementById('viDetalle').style.display = 'none';
    document.getElementById('viVacio').style.display = 'block';
    viAlumnoActual = null;
}

// ───────────── Pestañas en orden alfabético ─────────────
// Las pestañas nacen de varios archivos (admin.html, admin-asesorias.js, admin-faq.js, admin-bandeja.js)
// y llegan en momentos distintos, así que se vigila la barra y se reordena sola cada vez que aparece
// una nueva. El orden se calcula con el texto de la pestaña SIN el globito de novedades, y con el
// criterio del español (las tildes no cambian el orden). Reordenar no cambia cuál pestaña está activa.
(function ordenarPestanasAlfabeticamente() {
    const barra = document.querySelector('.admin-tabs');
    if (!barra) return;

    const etiqueta = (pestana) => {
        const copia = pestana.cloneNode(true);
        copia.querySelectorAll('.admin-tab-globito').forEach((g) => g.remove());
        return copia.textContent.trim();
    };

    let pendiente = false;
    function reordenar() {
        pendiente = false;
        const actuales = [...barra.querySelectorAll(':scope > .admin-tab')];
        const ordenadas = [...actuales].sort((a, b) => etiqueta(a).localeCompare(etiqueta(b), 'es', { sensitivity: 'base' }));
        if (ordenadas.every((t, i) => t === actuales[i])) return; // ya están en orden: no se toca nada
        ordenadas.forEach((t) => barra.appendChild(t));
    }

    new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(reordenar);
    }).observe(barra, { childList: true });

    reordenar();
})();

// ───────────── Botón «subir» ─────────────
// Aparece al bajar la página y lleva de vuelta al inicio (útil en las listas largas de Admin).
(function botonSubirAdmin() {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'admin-subir';
    boton.setAttribute('aria-label', 'Subir al inicio');
    boton.title = 'Subir al inicio';
    boton.textContent = '↑';
    boton.hidden = true;
    document.body.appendChild(boton);

    const actualizar = () => { boton.hidden = window.scrollY < 400; };
    window.addEventListener('scroll', actualizar, { passive: true });
    boton.addEventListener('click', () => {
        const reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' });
    });
    actualizar();
})();

