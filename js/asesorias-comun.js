// js/asesorias-comun.js — Piezas compartidas de la sección Asesorías
// (portada y página de curso): estilo de cada curso, "Lo necesito",
// pedidos, reportes de error, último recurso abierto y el formulario
// "Sube una evaluación".
//
// Tablas de Supabase que usa:
//   - asesorias_propuestas  (ya existía: lo que la gente comparte)
//   - asesorias_demanda     (nueva: "Lo necesito", pedidos de curso y
//                            reportes de error; ver SQL de instalación)
import { supabase, obtenerSesion } from './auth-siga.js?v=9';
import { CURSOS, evaluacionesDe, NOMBRE_EVALUACION } from './asesorias-cursos.js?v=3';
import './asesorias-avance.js?v=1';

// Página de la portada de Asesorías (desde el corte del 1 oct 2026 es asesorias.html).
export const PORTADA = 'asesorias.html';

const BUCKET_ASESORIAS = 'asesorias-adjuntos';
const TAMANO_MAXIMO_MB = 20;
const LS_ULTIMO = 'siga_asesorias_ultimo';

// ───────────── Utilidades ─────────────
export function normalizar(texto) {
    return (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function esc(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

const $ = (id) => document.getElementById(id);

// ───────────── Estilo visual de cada curso ─────────────
const GRUPOS = {
    mat: ['#C9F4F7', '#CFF5E3', '#0B5C64'],
    est: ['#E4CAF6', '#F5C7E6', '#5E2A8C'],
    fis: ['#F9EEB8', '#FBD9C4', '#7A5200'],
    qui: ['#C9F4F7', '#CFE0FF', '#1F4FA0'],
    comp: ['#CFE0FF', '#E4CAF6', '#2B3A8C'],
    mcd: ['#F5C7E6', '#E4CAF6', '#7A1F5C'],
    dbd: ['#E4CAF6', '#C9F4F7', '#4B2390'],
};

const ESTILOS = {
    FB101: ['∠', 'mat'], BMA01: ['dx', 'mat'], BQU01: ['Q', 'qui'],
    BMA02: ['∫', 'mat'], BMA03: ['[ ]', 'mat'], SI205: ['{ }', 'comp'], FB202: ['Q²', 'qui'],
    BFI01: ['F', 'fis'], FB305: ['σ', 'est'],
    FB401: ['Φ', 'fis'], FB402: ['Δ', 'mat'], FB403: ['y′', 'mat'], FB405: ['μ', 'est'], SI405: ['MCD', 'mcd'],
    SI501: ['IO', 'comp'], SI505: ['DBD', 'dbd'], SI601: ['IO²', 'comp'],
};

// Nombres con los que los alumnos conocen y buscan los cursos (además del nombre completo y el código).
// Se escriben en minúsculas y sin tildes: la búsqueda tampoco distingue mayúsculas ni tildes.
const ALIAS_CURSO = {
    SI405: ['mcd'],
    SI505: ['dbd'],
    SI501: ['io i', 'io 1', 'io1'],
    SI601: ['io ii', 'io 2', 'io2'],
};

/** ¿La búsqueda coincide con el curso? Mira el nombre, el código y sus nombres cortos (MCD, DBD, IO I, IO II…). */
export function coincideCurso(curso, consulta) {
    const q = normalizar(consulta);
    if (!q) return true;
    const alias = (ALIAS_CURSO[curso.codigo] || []).join(' ');
    return normalizar(`${curso.nombre} ${curso.codigo} ${alias}`).includes(q);
}

export function estiloCurso(curso) {
    const [glifo, grupo] = ESTILOS[curso.codigo] || [curso.nombre.slice(0, 2), 'est'];
    const [g1, g2, ink] = GRUPOS[grupo];
    return { glifo, g1, g2, ink };
}

export function estiloAttr(curso) {
    const e = estiloCurso(curso);
    return `--g1:${e.g1};--g2:${e.g2};--ink2:${e.ink}`;
}

// ───────────── Botcito (dibujo vectorial, sin imagen) ─────────────
export function botcitoSVG(clase = '') {
    return `<svg class="${clase}" viewBox="0 0 120 130" role="img" aria-label="Botcito de SIGA">
        <line x1="60" y1="6" x2="60" y2="24" stroke="#7B3FC4" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="6" r="5" fill="#F5C7E6" stroke="#C13F94" stroke-width="2"/>
        <rect x="20" y="34" width="80" height="60" rx="26" fill="#fff" stroke="#7B3FC4" stroke-width="3"/>
        <rect x="31" y="45" width="58" height="38" rx="18" fill="#2B2260"/>
        <ellipse class="an-ojo" cx="47" cy="63" rx="5.5" ry="6.5" fill="#7FF0F5"/>
        <ellipse class="an-ojo" cx="73" cy="63" rx="5.5" ry="6.5" fill="#7FF0F5"/>
        <path d="M52 74 Q60 80 68 74" fill="none" stroke="#7FF0F5" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="22,32 60,16 98,32 60,47" fill="#3B2F8A"/>
        <path d="M40 38 v10 q20 8 40 0 v-10" fill="#2B2260"/>
        <line x1="98" y1="32" x2="104" y2="48" stroke="#F9C74F" stroke-width="2.5"/>
        <circle cx="104" cy="50" r="3.5" fill="#F9C74F"/>
        <rect x="34" y="96" width="52" height="26" rx="13" fill="#E4CAF6" stroke="#7B3FC4" stroke-width="3"/>
        <circle cx="24" cy="106" r="7" fill="#C9F4F7" stroke="#0E7C86" stroke-width="2.5"/>
        <circle cx="96" cy="106" r="7" fill="#C9F4F7" stroke="#0E7C86" stroke-width="2.5"/>
        <circle cx="60" cy="109" r="4.5" fill="#F5C7E6"/>
    </svg>`;
}

// ───────────── Aviso flotante breve ─────────────
export function aviso(texto, tipo = 'ok') {
    let el = $('anToast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'anToast';
        el.className = 'an-toast';
        el.setAttribute('role', 'status');
        document.body.appendChild(el);
    }
    el.textContent = texto;
    el.dataset.tipo = tipo;
    el.classList.add('visible');
    clearTimeout(aviso._t);
    aviso._t = setTimeout(() => el.classList.remove('visible'), 3600);
}

// ───────────── Último recurso abierto ("Continúa donde quedaste") ─────────────
export { recordarUltimo, leerUltimo, descartarUltimo } from './asesorias-estado.js?v=2';

// ───────────── "Lo necesito", pedidos y reportes (tabla asesorias_demanda) ─────────────
const clave = (codigo, evaluacion) => `${codigo}|${evaluacion || ''}`;
export { clave as claveVoto };

export async function cargarMisVotos() {
    try {
        const sesion = await obtenerSesion();
        if (!sesion) return new Set();
        const { data, error } = await supabase
            .from('asesorias_demanda')
            .select('codigo_curso, evaluacion')
            .eq('tipo', 'lo_necesito')
            .eq('user_id', sesion.user.id);
        if (error) { console.warn('No se pudieron leer tus "Lo necesito":', error); return new Set(); }
        return new Set((data || []).map((r) => clave(r.codigo_curso, r.evaluacion)));
    } catch (e) {
        console.warn('Lectura de "Lo necesito" falló:', e);
        return new Set();
    }
}

/** Marca (activar=true) o quita (false) el "Lo necesito". Devuelve true si quedó guardado. */
export async function alternarVoto(codigo, evaluacion, activar) {
    const sesion = await obtenerSesion();
    if (!sesion) { aviso('Tu sesión expiró. Vuelve a iniciar sesión.', 'error'); return false; }
    if (activar) {
        const { error } = await supabase.from('asesorias_demanda').insert({
            user_id: sesion.user.id, tipo: 'lo_necesito', codigo_curso: codigo, evaluacion: evaluacion || null,
        });
        if (error && error.code !== '23505') { console.error('Lo necesito:', error); return false; }
        return true;
    }
    let consulta = supabase.from('asesorias_demanda').delete()
        .eq('tipo', 'lo_necesito').eq('user_id', sesion.user.id).eq('codigo_curso', codigo);
    consulta = evaluacion ? consulta.eq('evaluacion', evaluacion) : consulta.is('evaluacion', null);
    const { error } = await consulta;
    if (error) { console.error('Quitar Lo necesito:', error); return false; }
    return true;
}

async function insertarDemanda(fila) {
    const sesion = await obtenerSesion();
    if (!sesion) return { ok: false, motivo: 'sesion' };
    const { error } = await supabase.from('asesorias_demanda').insert({ user_id: sesion.user.id, ...fila });
    if (error) { console.error('asesorias_demanda:', error); return { ok: false, motivo: 'error' }; }
    return { ok: true };
}

export function enviarPedido(texto) {
    return insertarDemanda({ tipo: 'pedido', texto });
}

export function enviarReporte({ codigo_curso, recurso_id, texto }) {
    return insertarDemanda({ tipo: 'reporte', codigo_curso, recurso_id, texto });
}

// ───────────── Ventana: reportar un error de un recurso ─────────────
export function abrirReporte({ codigo_curso, recurso_id, titulo }) {
    cerrarVentana();
    const ov = crearVentana(`
        <div class="an-mdl-h"><h2>Reportar un error</h2><button type="button" class="an-x" data-cerrar aria-label="Cerrar">✕</button></div>
        <p class="an-mdl-sub">${esc(titulo)}</p>
        <div class="an-fld"><label for="anRepTxt">¿Qué encontraste? Por ejemplo, un signo mal puesto o un paso que no se entiende.</label>
            <textarea id="anRepTxt" rows="3" maxlength="300" placeholder="Cuéntalo en pocas líneas"></textarea></div>
        <div class="an-er" id="anRepEr"></div>
        <button type="button" class="an-btn" id="anRepEnv" style="width:100%">Enviar reporte</button>
    `);
    const txt = $('anRepTxt');
    txt.focus();
    $('anRepEnv').addEventListener('click', async () => {
        const t = txt.value.trim();
        if (t.length < 3) { $('anRepEr').textContent = 'Escribe qué encontraste antes de enviarlo.'; return; }
        $('anRepEnv').disabled = true;
        const r = await enviarReporte({ codigo_curso, recurso_id, texto: t });
        if (r.ok) { cerrarVentana(); aviso('Gracias, lo reviso. Tu reporte quedó registrado.'); }
        else { $('anRepEnv').disabled = false; $('anRepEr').textContent = 'No se pudo enviar. Intenta de nuevo en un momento.'; }
    });
}

// ───────────── Ventanas (base común) ─────────────
let ventana = null;

export function crearVentana(html) {
    ventana = document.createElement('div');
    ventana.className = 'an-ov';
    ventana.innerHTML = `<div class="an-mdl" role="dialog" aria-modal="true">${html}</div>`;
    ventana.addEventListener('click', (e) => {
        if (e.target === ventana || e.target.closest('[data-cerrar]')) cerrarVentana();
    });
    document.body.appendChild(ventana);
    document.body.classList.add('an-sin-scroll');
    return ventana;
}

export function cerrarVentana() {
    if (ventana) { ventana.remove(); ventana = null; }
    document.body.classList.remove('an-sin-scroll');
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarVentana(); });

// ───────────── Formulario "Sube una evaluación" ─────────────
// Lo que llega aquí es MATERIAL DE TRABAJO para Harry (preguntas de una evaluación), no una asesoría
// ya hecha. Se guarda en asesorias_propuestas y se ve en Admin → Asesorías propuestas.
const MAX_ARCHIVOS = 6;
const MAX_ENVIOS_SEMANA = 3;
const TIPO_APORTE_EVALUACION = 'Evaluación para resolver';
const EXT_ARCHIVO = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp', 'heic'];

export function abrirFormCompartir({ tab = 'subir', texto = '' } = {}) {
    cerrarVentana();
    const opcionesCurso = [...CURSOS.map((c) => ({ value: c.codigo, label: c.nombre })).sort((a, b) => a.label.localeCompare(b.label, 'es')), { value: 'otro', label: 'Otro curso…' }];

    crearVentana(`
        <div class="an-mdl-h"><h2>Sube una evaluación</h2><button type="button" class="an-x" data-cerrar aria-label="Cerrar">✕</button></div>
        <div class="an-tabs">
            <button type="button" class="an-tab" data-tab="subir">Sube una evaluación</button>
            <button type="button" class="an-tab" data-tab="pedir">Pedir un curso</button>
        </div>

        <div id="anPanCompartir">
            <div class="an-nota-previa">
                <b>Antes de subir tu evaluación</b>
                <p>Puedes compartir evaluaciones de cualquier curso, incluso si todavía no aparece en Asesorías.</p>
                <p>Revisaremos cada evaluación considerando la información disponible, la metodología del profesor (si se conoce) y si es posible desarrollar una resolución adecuada.</p>
                <p>El envío no garantiza su resolución ni su publicación.</p>
            </div>
            <div class="an-fld"><span class="an-lb">Curso</span>
                <div class="campo-select-custom">
                    <button type="button" class="select-custom-trigger" id="anFcTrigger" aria-haspopup="listbox" aria-expanded="false">
                        <span id="anFcTexto">Elige el curso</span>
                        <svg class="select-custom-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <ul class="select-custom-lista" id="anFcLista" role="listbox" hidden></ul>
                    <input type="hidden" id="anFcValor" value="">
                </div>
            </div>
            <div id="anOtroBox" hidden>
                <div class="an-fld"><label for="anFcOtro">Nombre del curso</label><input id="anFcOtro" type="text" maxlength="80" placeholder="Ej. Ingeniería de Software"></div>
                <div class="an-fld"><label for="anFcFac">Facultad (opcional)</label><input id="anFcFac" type="text" maxlength="60" placeholder="Ej. FIIS"></div>
            </div>
            <div class="an-fld"><span class="an-lb">Evaluación</span>
                <div class="an-chs" id="anEvals"></div>
            </div>
            <div class="an-fld"><label for="anFcPer">Ciclo académico (opcional)</label><input id="anFcPer" type="text" maxlength="12" placeholder="Ej. 2026-2"></div>
            <div class="an-fld"><label for="anFcProf">Profesor (recomendado)</label><input id="anFcProf" type="text" maxlength="80" placeholder="Ej. Ing. Pérez"></div>
            <div class="an-fld"><label for="anFcMet">¿Cómo lo resuelve tu profesor? (opcional)</label>
                <textarea id="anFcMet" rows="3" maxlength="500" placeholder="Métodos, notación, libro que sigue o criterios que exige, si los conoces"></textarea></div>
            <div class="an-fld"><span class="an-lb">Tu evaluación</span>
                <label class="an-drop" id="anDrop" for="anFcArch"><b>Arrastra tus archivos aquí o toca para elegirlos</b><small>PDF, Word o fotos · hasta ${MAX_ARCHIVOS} archivos · máx. ${TAMANO_MAXIMO_MB} MB cada uno</small><span id="anFcNom"></span></label>
                <input type="file" id="anFcArch" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.heic,image/*" multiple hidden>
                <ul class="an-consejos">
                    <li>Si envías fotografías, asegúrate de que todas las preguntas se vean completas y sean legibles.</li>
                    <li>Si la evaluación tiene varias páginas, adjúntalas todas y en orden.</li>
                    <li>Evita imágenes borrosas, oscuras o con partes cortadas.</li>
                    <li>No hace falta tu nombre ni tu código: puedes taparlos.</li>
                    <li>No resolvemos laboratorios ni informes.</li>
                </ul>
            </div>
            <label class="an-chk"><input type="checkbox" id="anFcOk"><span>Autorizo a SIGA a usar este archivo solo para preparar la asesoría.</span></label>
            <div class="an-er" id="anFcEr"></div>
            <button type="button" class="an-btn" id="anFcEnv" style="width:100%">Enviar evaluación</button>
        </div>

        <div id="anPanPedir" hidden>
            <div class="an-fld"><label for="anPedCurso">Curso que quieres ver en Asesorías</label><input id="anPedCurso" type="text" maxlength="80" placeholder="Ej. Física III"></div>
            <div class="an-fld"><label for="anPedNota">¿Algo más? (opcional)</label><input id="anPedNota" type="text" maxlength="120" placeholder="Ej. Me toca el próximo ciclo"></div>
            <div class="an-er" id="anPedEr"></div>
            <button type="button" class="an-btn" id="anPedEnv" style="width:100%">Pedir curso</button>
            <p class="an-nota">Cada pedido ayuda a decidir qué curso preparar primero.</p>
        </div>

        <div id="anFinal" hidden>
            <div class="an-aviso-ok" id="anFinalTxt"></div>
            <button type="button" class="an-btn an-btn-ghost" data-cerrar style="width:100%;margin-top:14px">Listo</button>
        </div>
    `);

    // Pestañas (acepta el nombre antiguo 'compartir' por si algún enlace aún lo usa)
    const pestanas = ventana.querySelectorAll('.an-tab');
    const cambiarTab = (t) => {
        const quiere = t === 'compartir' ? 'subir' : t;
        pestanas.forEach((b) => b.classList.toggle('on', b.dataset.tab === quiere));
        $('anPanCompartir').hidden = quiere !== 'subir';
        $('anPanPedir').hidden = quiere !== 'pedir';
    };
    pestanas.forEach((b) => b.addEventListener('click', () => cambiarTab(b.dataset.tab)));
    cambiarTab(tab);
    if (texto) $('anPedCurso').value = texto;

    // Evaluaciones: las del curso elegido (Física II lleva PC5); sin curso o con "otro", todas.
    const pintarEvals = () => {
        const previa = $('anEvals').querySelector('.an-chip.on')?.dataset.ev;
        const cat = CURSOS.find((c) => c.codigo === $('anFcValor').value);
        const lista = cat ? evaluacionesDe(cat) : [...evaluacionesDe({ extras: ['PC5'] })];
        $('anEvals').innerHTML = [...lista, 'Otra'].map((e) =>
            `<button type="button" class="an-chip" data-ev="${esc(e)}" title="${esc(NOMBRE_EVALUACION[e] || 'Otra evaluación')}">${esc(e)}</button>`).join('');
        // Conserva la evaluación ya elegida si el curso nuevo también la tiene
        if (previa) $('anEvals').querySelector(`.an-chip[data-ev="${previa}"]`)?.classList.add('on');
    };
    $('anEvals').addEventListener('click', (e) => {
        const b = e.target.closest('.an-chip'); if (!b) return;
        const ya = b.classList.contains('on');
        $('anEvals').querySelectorAll('.an-chip').forEach((x) => x.classList.remove('on'));
        if (!ya) b.classList.add('on');
    });
    pintarEvals();

    // Selector de curso (componente compartido de SIGA, nunca un <select> nativo)
    if (typeof window.inicializarSelectPersonalizado === 'function') {
        window.inicializarSelectPersonalizado({
            triggerId: 'anFcTrigger', textoId: 'anFcTexto', listaId: 'anFcLista', valorId: 'anFcValor',
            opciones: opcionesCurso,
            alElegir: () => { $('anOtroBox').hidden = $('anFcValor').value !== 'otro'; pintarEvals(); },
        });
    }

    // Zona de archivos (hasta 6)
    const arch = $('anFcArch'); const drop = $('anDrop');
    let elegidos = [];
    const mostrarNombres = () => {
        $('anFcNom').innerHTML = elegidos.length
            ? elegidos.map((f, i) => `<span class="an-arch">${esc(f.name)} <button type="button" data-quitar="${i}" aria-label="Quitar ${esc(f.name)}">✕</button></span>`).join('')
            : '';
    };
    const agregar = (lista) => {
        const er = $('anFcEr'); er.textContent = '';
        for (const f of lista) {
            const ext = (f.name.split('.').pop() || '').toLowerCase();
            if (!EXT_ARCHIVO.includes(ext) && !f.type.startsWith('image/')) { er.textContent = 'Solo se aceptan PDF, Word o fotos.'; continue; }
            if (elegidos.length >= MAX_ARCHIVOS) { er.textContent = `Máximo ${MAX_ARCHIVOS} archivos por evaluación.`; break; }
            elegidos.push(f);
        }
        mostrarNombres();
    };
    ventana.__archivos = () => elegidos;
    arch.addEventListener('change', () => { agregar([...arch.files]); arch.value = ''; });
    $('anFcNom').addEventListener('click', (e) => {
        const q = e.target.closest('[data-quitar]'); if (!q) return;
        e.preventDefault(); elegidos.splice(Number(q.dataset.quitar), 1); mostrarNombres();
    });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('sobre'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('sobre'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('sobre'); agregar([...e.dataTransfer.files]); });

    $('anFcEnv').addEventListener('click', enviarCompartir);
    $('anPedEnv').addEventListener('click', enviarPedidoCurso);
}

function mostrarFinal(texto) {
    $('anPanCompartir').hidden = true; $('anPanPedir').hidden = true;
    ventana.querySelector('.an-tabs').hidden = true;
    $('anFinalTxt').textContent = texto; $('anFinal').hidden = false;
}

async function enviarPedidoCurso() {
    const er = $('anPedEr'); er.textContent = '';
    const curso = $('anPedCurso').value.trim(); const nota = $('anPedNota').value.trim();
    if (curso.length < 2) { er.textContent = 'Escribe el nombre del curso.'; return; }
    $('anPedEnv').disabled = true;
    const r = await enviarPedido(nota ? `${curso} — ${nota}` : curso);
    if (r.ok) mostrarFinal('Anotado. Cada pedido ayuda a decidir qué curso preparar primero.');
    else { $('anPedEnv').disabled = false; er.textContent = r.motivo === 'sesion' ? 'Tu sesión expiró. Vuelve a iniciar sesión.' : 'No se pudo enviar. Intenta de nuevo en un momento.'; }
}

async function subirArchivo(file, userId) {
    const limpio = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const ruta = `${userId}/${Date.now()}-${limpio}`;
    const { error } = await supabase.storage.from(BUCKET_ASESORIAS).upload(ruta, file);
    if (error) throw error;
    return ruta;
}

async function enviarCompartir() {
    const er = $('anFcEr'); er.textContent = '';
    const codigo = $('anFcValor').value;
    const otro = codigo === 'otro';
    const cat = CURSOS.find((c) => c.codigo === codigo);
    const nombreCurso = otro ? $('anFcOtro').value.trim() : (cat ? cat.nombre : '');
    const chipEv = ventana.querySelector('#anEvals .an-chip.on');
    const evaluacion = chipEv ? chipEv.dataset.ev : '';
    const archivos = ventana.__archivos ? ventana.__archivos() : [];

    if (!nombreCurso) { er.textContent = otro ? 'Escribe el nombre del curso.' : 'Elige el curso.'; return; }
    if (!evaluacion) { er.textContent = 'Elige qué evaluación es.'; return; }
    if (!archivos.length) { er.textContent = 'Sube al menos un archivo.'; return; }
    const grande = archivos.find((f) => f.size > TAMANO_MAXIMO_MB * 1024 * 1024);
    if (grande) { er.textContent = `«${grande.name}» pesa más de ${TAMANO_MAXIMO_MB} MB. Sube una versión más liviana.`; return; }
    if (!$('anFcOk').checked) { er.textContent = 'Marca la autorización para poder enviarla.'; return; }

    const sesion = await obtenerSesion();
    if (!sesion) { er.textContent = 'Tu sesión expiró. Vuelve a iniciar sesión e inténtalo de nuevo.'; return; }

    // Límite semanal por persona (3 envíos cada 7 días). Si no se puede consultar, se deja pasar.
    try {
        const desde = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
        const { count } = await supabase.from('asesorias_propuestas')
            .select('id', { count: 'exact', head: true })
            .eq('autor_id', sesion.user.id).eq('tipo_aporte', TIPO_APORTE_EVALUACION).gte('created_at', desde);
        if (typeof count === 'number' && count >= MAX_ENVIOS_SEMANA) {
            er.textContent = `Ya enviaste ${MAX_ENVIOS_SEMANA} evaluaciones esta semana. Vuelve a intentarlo en unos días.`; return;
        }
    } catch (_) { /* sin límite si la consulta falla */ }

    const btn = $('anFcEnv'); btn.disabled = true;
    const rutas = [];
    try {
        for (let i = 0; i < archivos.length; i += 1) {
            btn.textContent = `Subiendo archivo ${i + 1} de ${archivos.length}…`;
            rutas.push(await subirArchivo(archivos[i], sesion.user.id));
        }
    } catch (err) {
        console.error('Error al subir archivo:', err);
        // Se limpian los que ya subieron para no dejar archivos sueltos
        if (rutas.length) supabase.storage.from(BUCKET_ASESORIAS).remove(rutas).catch(() => {});
        btn.disabled = false; btn.textContent = 'Enviar evaluación';
        er.textContent = 'No se pudo subir un archivo. Revisa que sea PDF, Word o foto, e intenta de nuevo.'; return;
    }

    const periodo = $('anFcPer').value.trim();
    const profesor = $('anFcProf').value.trim();
    const metodologia = $('anFcMet').value.trim();
    const facultad = otro ? $('anFcFac').value.trim() : '';
    const descripcion = [
        `Evaluación: ${evaluacion}`,
        periodo && `Ciclo académico: ${periodo}`,
        profesor && `Profesor: ${profesor}`,
        facultad && `Facultad: ${facultad}`,
        otro && 'Curso fuera del catálogo',
        metodologia && `Metodología: ${metodologia}`,
    ].filter(Boolean).join('\n');

    btn.textContent = 'Enviando…';
    const { error } = await supabase.from('asesorias_propuestas').insert({
        titulo: `${evaluacion} · ${nombreCurso}`, curso: nombreCurso,
        ciclo: cat ? cat.ciclo : null,
        tipo_recurso: 'pdf',
        url_recurso: rutas.join('\n'),   // varias rutas, una por línea
        descripcion,
        autor_id: sesion.user.id, autor_email: sesion.user.email,
        tipo_aporte: TIPO_APORTE_EVALUACION, mostrar_nombre: false, autoriza_publicar: true,
    });
    btn.disabled = false; btn.textContent = 'Enviar evaluación';
    if (error) {
        console.error('Error al enviar evaluación:', error);
        supabase.storage.from(BUCKET_ASESORIAS).remove(rutas).catch(() => {});
        er.textContent = 'No se pudo enviar. Intenta de nuevo en un momento.'; return;
    }
    // Un curso fuera del catálogo también cuenta como demanda (sale en Admin → Demanda).
    if (otro) enviarPedido(`${nombreCurso} — evaluación ${evaluacion}`).catch?.(() => {});
    mostrarFinal('¡Gracias por compartir tu evaluación! La recibimos correctamente. Revisaremos si es posible resolverla y publicarla, y te avisaremos si se publica.');
}
