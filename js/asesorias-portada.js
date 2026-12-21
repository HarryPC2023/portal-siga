// js/asesorias-portada.js — Portada de Asesorías: saludo, buscador de cursos,
// "Continúa donde quedaste", "Comparte tu asesoría", filtros por ciclo y la
// cuadrícula de cursos (con pastillas PC1, PC2… tocables para pedir una evaluación
// concreta; los cursos sin material llevan a la lista de evaluaciones del curso).
import { supabase, obtenerSesion } from './auth-siga.js?v=9';
import {
    CURSOS, evaluacionesDe, NOMBRE_EVALUACION, tieneContenido, ciclosDisponibles, planDelCurso,
    estadoEvaluacion, recursosGenerales, cursoTieneNovedad, recursosNuevos,
    MONO, NOMBRE_MONO, ofreceMono, OTROS_CURSOS, rutaOtroCurso,
} from './asesorias-cursos.js?v=3';
import {
    esc, coincideCurso, estiloAttr, estiloCurso, botcitoSVG, cargarMisVotos, alternarVoto,
    claveVoto, leerUltimo, descartarUltimo, abrirFormCompartir, aviso,
} from './asesorias-comun.js?v=5';

const $ = (id) => document.getElementById(id);

let votos = new Set();
let cicloSel = 0;
let consulta = '';

// ───────────── Saludo ─────────────
async function saludar() {
    try {
        const sesion = await obtenerSesion();
        if (!sesion) return;
        const { data } = await supabase.from('perfiles_usuario').select('nombre').eq('user_id', sesion.user.id).maybeSingle();
        const nombre = data && data.nombre ? String(data.nombre).trim() : '';
        $('anSaludo').textContent = nombre ? `Hola, ${nombre} 👋` : 'Hola 👋';
    } catch (e) { /* se queda el saludo simple */ }
}

// ───────────── Fila superior: Sube una evaluación + Continúa ─────────────
// «Continúa donde quedaste» solo se ve si abriste algo en los últimos 7 días y no lo cerraste con la ✕.
// La ✕ lo oculta hasta que abras otra asesoría. Cuando no se ve, la invitación pasa a una franja delgada.
const DIAS_CONTINUAR = 7;

function pintarFila() {
    const ultimo = leerUltimo();
    const vigente = ultimo && !ultimo.oculto && (Date.now() - Number(ultimo.t || 0)) < DIAS_CONTINUAR * 24 * 3600 * 1000;
    const curso = vigente ? CURSOS.find((c) => c.slug === ultimo.slug) : null;
    const rec = curso ? curso.recursos.find((r) => r.id === ultimo.id && (r.estado || 'disponible') === 'disponible') : null;

    const continuar = (curso && rec) ? `
        <div class="an-card an-cont" style="${estiloAttr(curso)}">
            <button type="button" class="an-cont-x" id="anContX" aria-label="Quitar «Continúa donde quedaste»" title="Quitar">✕</button>
            <div class="an-ic">${esc(estiloCurso(curso).glifo)}</div>
            <div style="flex:1;min-width:0">
                <small>Continúa donde quedaste</small>
                <h3>${esc(curso.nombre)} · ${esc(rec.titulo.split(' — ')[0])}</h3>
                <small>${rec.tipo === 'pdf' ? 'PDF' : 'Página web'}</small>
            </div>
            <a class="an-btn" href="asesorias-curso.html?c=${encodeURIComponent(curso.slug)}&abrir=${encodeURIComponent(rec.id)}">Continuar</a>
        </div>` : '';

    const compartir = `
        <div class="an-card an-share">
            ${botcitoSVG()}
            <div style="flex:1;min-width:180px"><h3>¿Tienes una evaluación que quieres ver resuelta?</h3>
                <p>Súbela, aunque tu curso no esté en la lista, y revisaremos si podemos prepararla.</p></div>
            <button type="button" class="an-btn" id="anCompartir">Sube una evaluación</button>
        </div>`;

    const fila = $('anFila');
    fila.classList.toggle('an-dos', Boolean(continuar));
    fila.classList.toggle('an-sola', !continuar);
    fila.innerHTML = compartir + continuar;
    $('anCompartir').addEventListener('click', () => abrirFormCompartir({ tab: 'subir' }));
    const x = $('anContX');
    if (x) x.addEventListener('click', () => { descartarUltimo(); pintarFila(); });
}

// ───────────── Filtros por ciclo ─────────────
function pintarFiltros() {
    const cont = $('anFiltros');
    const chips = [{ v: 0, t: 'Todos' }, ...ciclosDisponibles().map((c) => ({ v: c, t: `Ciclo ${c}` }))];
    cont.insertAdjacentHTML('beforeend', chips.map((c) =>
        `<button type="button" class="an-chip${c.v === 0 ? ' on' : ''}" data-ciclo="${c.v}">${c.t}</button>`).join(''));
    cont.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ciclo]');
        if (!b) return;
        cicloSel = Number(b.dataset.ciclo);
        cont.querySelectorAll('.an-chip').forEach((x) => x.classList.toggle('on', x === b));
        pintarCursos();
    });
}

// ───────────── Cuadrícula de cursos ─────────────
// Cada evaluación de la tarjeta es una pastilla:
//  - con material ('disponible'): enlace a la página del curso, abierta en esa evaluación.
//  - sin material ('falta'): botón para PEDIRLA. Al tocarla queda pedida (verde con ✓)
//    y al tocarla otra vez se quita. Es el mismo "Lo necesito" de la página del curso.
//  - en preparación: enlace si el curso ya tiene material; si no, solo vista previa.
function tira(curso) {
    const con = tieneContenido(curso);
    const base = `asesorias-curso.html?c=${encodeURIComponent(curso.slug)}`;
    const enlace = (ev, on, etiqueta, nombre) => `<a class="an-p${on ? ' on' : ''}" href="${base}&ev=${ev}" title="${esc(nombre)}" aria-label="${esc(nombre)} de ${esc(curso.nombre)}">${etiqueta}</a>`;
    const pills = evaluacionesDe(curso).map((ev) => {
        const estado = estadoEvaluacion(curso, ev);
        const nombre = NOMBRE_EVALUACION[ev];
        if (estado === 'disponible') return enlace(ev, true, ev, nombre);
        if (estado === 'falta') {
            return `<button type="button" class="an-p an-p-pedir" data-pv="${esc(curso.codigo)}|${ev}" aria-pressed="false" title="Pedir: ${esc(nombre)}" aria-label="Pedir ${esc(nombre)} de ${esc(curso.nombre)}">${ev}</button>`;
        }
        return con ? enlace(ev, false, ev, nombre) : `<span class="an-p">${ev}</span>`;
    }).join('');
    // Mono (monografía): enlace si ya está publicada; si no, botón para pedirla (solo en los cursos que la ofrecen).
    const hayMono = recursosGenerales(curso).some((r) => (r.estado || 'disponible') === 'disponible');
    if (hayMono) return pills + enlace('mono', true, 'Mono', 'Material del curso');
    if (!ofreceMono(curso)) return pills;
    if (estadoEvaluacion(curso, MONO) === 'preparacion') return `${pills}<span class="an-p">Mono</span>`;
    return `${pills}<button type="button" class="an-p an-p-pedir" data-pv="${esc(curso.codigo)}|${MONO}" aria-pressed="false" title="Pedir: ${NOMBRE_MONO}" aria-label="Pedir ${NOMBRE_MONO} de ${esc(curso.nombre)}">Mono</button>`;
}

function tarjeta(curso) {
    const con = tieneContenido(curso);
    const plan = curso.plan ? ` · ${esc(curso.plan.replace('Ingeniería Industrial', 'Ing. Industrial'))}` : '';
    const meta = `${curso.creditos} créditos${plan}${con ? '' : ' · <span class="an-sinmat">aún sin material</span>'}`;
    const accion = con
        ? `<a class="an-btn" href="asesorias-curso.html?c=${encodeURIComponent(curso.slug)}">Abrir curso →</a>`
        : `<a class="an-btn an-btn-ghost" href="asesorias-curso.html?c=${encodeURIComponent(curso.slug)}">Abrir curso →</a>`;
    return `
        <article class="an-curso" style="${estiloAttr(curso)}">
            <div class="an-c-top"><span class="an-glifo">${esc(estiloCurso(curso).glifo)}</span><span class="an-c-der">${cursoTieneNovedad(curso) ? '<span class="an-nuevo">Nuevo</span>' : ''}<span class="an-c-ciclo">Ciclo ${curso.ciclo}</span></span></div>
            <div class="an-c-body">
                <h3>${esc(curso.nombre)}</h3>
                <p class="an-c-meta">${meta}</p>
                <div class="an-tira">${tira(curso)}</div>
                ${accion}
            </div>
        </article>`;
}

// Pastilla de evaluación pedida: verde y con ✓ (como "Anotado ✓" de la página del curso).
function marcarPastilla(btn, activo) {
    const codigoEv = btn.dataset.pv.split('|')[1];
    const ev = codigoEv === MONO ? 'Mono' : codigoEv;
    btn.textContent = activo ? `${ev} ✓` : ev;
    btn.classList.toggle('an-pedida', activo);
    btn.setAttribute('aria-pressed', String(activo));
}

// Pinta en la cuadrícula las evaluaciones que este usuario ya pidió.
function marcarVotosEnGrid() {
    const grid = $('anGrid');
    grid.querySelectorAll('[data-pv]').forEach((b) => {
        const [codigo, ev] = b.dataset.pv.split('|');
        marcarPastilla(b, votos.has(claveVoto(codigo, ev)));
    });
}

function pintarCursos() {
    const lista = CURSOS.filter((c) => (!cicloSel || c.ciclo === cicloSel) && coincideCurso(c, consulta));

    let html = lista.map(tarjeta).join('');
    if (!lista.length) {
        html = `<div class="an-sin-resultados">No hay un curso con ese nombre en Asesorías.
            <button type="button" class="an-btn an-btn-ghost" data-pedir="${esc(consulta)}" style="margin-left:8px">Pedirlo</button></div>`;
    } else {
        html += `<article class="an-curso an-vacio"><h3>¿Tu curso no está?</h3>
            <p>Pídelo, o sube una evaluación para que la revisemos.</p>
            <button type="button" class="an-btn an-btn-ghost" data-pedir="">Pedir un curso</button>
            <button type="button" class="an-btn an-btn-ghost" data-subir>Sube una evaluación</button></article>`;
    }
    $('anGrid').innerHTML = html;
    marcarVotosEnGrid();
}

// ───────────── «Otros cursos» ─────────────
// Evaluaciones resueltas de asignaturas que todavía no tienen sección propia. Se ve siempre:
// invita a subir una evaluación aunque el curso no esté en el catálogo. Cada entrada de
// OTROS_CURSOS (asesorias-cursos.js) es una ficha suelta.
function pintarOtrosCursos() {
    const cont = $('anOtros');
    if (!cont) return;
    const fichas = OTROS_CURSOS.map((o) => `
        <a class="an-otro" href="${esc(rutaOtroCurso(o))}" target="_blank" rel="noopener">
            <b>${esc(o.evaluacion)} · ${esc(o.curso)}</b>
            <span>${esc([o.facultad, o.periodo].filter(Boolean).join(' · '))}</span>
        </a>`).join('');
    cont.innerHTML = `
        <h2>Otros cursos</h2>
        <p class="an-nota">Este espacio reúne evaluaciones resueltas de asignaturas que todavía no cuentan con una sección propia.</p>
        ${fichas ? `<div class="an-otros-lista">${fichas}</div>` : ''}
        <div class="an-otros-invita"><div><b>¿No encuentras tu curso?</b>
            <p>Comparte una evaluación y revisaremos si podemos resolverla.</p></div>
            <button type="button" class="an-btn" data-subir>📤 Sube una evaluación</button></div>`;
}

async function alternarPastilla(btn) {
    const [codigo, ev] = btn.dataset.pv.split('|');
    const k = claveVoto(codigo, ev);
    const activar = !votos.has(k);
    marcarPastilla(btn, activar);
    btn.disabled = true;
    const ok = await alternarVoto(codigo, ev, activar);
    btn.disabled = false;
    if (ok) { if (activar) votos.add(k); else votos.delete(k); }
    else { marcarPastilla(btn, !activar); aviso('No se pudo guardar. Intenta de nuevo en un momento.', 'error'); }
}

// ───────────── Botcito: bienvenida, novedades y consejos ─────────────
// - Primera visita: saludo de bienvenida.
// - Visitas siguientes: SOLO si hay material nuevo (publicado hace menos de 5 días
//   y que ese navegador aún no vio anunciado). Si no hay nada que contar, no sale nada.
// - Al tocar al botcito: un consejo distinto cada vez.
// Todos los globitos duran 5 segundos y se pueden cerrar con un toque.
const LS_BURBUJA = 'siga_asesorias_burbuja';          // ya vio la bienvenida
const LS_VISTAS = 'siga_asesorias_novedades_vistas';  // ids de recursos ya anunciados
const DURACION_MS = 5000;

const CONSEJOS = [
    'Toca una evaluación con color para ir directo a ella; si aún no tiene material, tócala para pedirla.',
    '¿No ves tu curso? Pídelo, o sube una evaluación de ese curso y revisaremos si podemos resolverla.',
    'Si te falta algo, toca «Lo necesito»: así sé qué preparar primero.',
    '¿Viste un error en una asesoría? Usa «Reportar un error».',
    '¿Tienes una evaluación que quieres ver resuelta? Súbela, aunque tu curso no esté en la lista.',
    'Lo último que abriste queda en «Continúa donde quedaste».',
];

let globito = null;
let temporizador = null;
let retrasoTimer = null;
let ultimoConsejo = -1;

function leerLista(clave) {
    try { const v = JSON.parse(localStorage.getItem(clave) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}

function guardarLista(clave, lista) {
    try { localStorage.setItem(clave, JSON.stringify(lista)); } catch (e) { /* sin almacenamiento */ }
}

function ocultarGlobito() {
    if (globito) globito.classList.remove('visible');
}

function mostrarGlobito({ texto, href = '', retraso = 0 }) {
    if (!globito) return;
    clearTimeout(retrasoTimer);
    clearTimeout(temporizador);
    retrasoTimer = setTimeout(() => {
        globito.textContent = texto;
        globito.dataset.href = href;
        globito.classList.add('visible');
        temporizador = setTimeout(ocultarGlobito, DURACION_MS);
    }, retraso);
}

async function anunciarNovedades(E) {
    const vistas = new Set(E.leerVistas());
    const nuevas = recursosNuevos().filter(({ recurso }) => !vistas.has(recurso.id));
    if (!nuevas.length) return;
    nuevas.forEach(({ recurso }) => vistas.add(recurso.id));
    E.guardarVistas([...vistas]);

    const slugs = [...new Set(nuevas.map(({ curso }) => curso.slug))];
    if (slugs.length === 1) {
        const { curso, recurso } = nuevas[0];
        const unico = nuevas.length === 1;
        const destino = `asesorias-curso.html?c=${encodeURIComponent(curso.slug)}${unico ? `&ev=${recurso.evaluacion || 'mono'}` : ''}`;
        mostrarGlobito({
            texto: unico ? `¡Hay material nuevo de ${curso.nombre}!` : `¡Hay ${nuevas.length} materiales nuevos de ${curso.nombre}!`,
            href: destino, retraso: 900,
        });
    } else {
        mostrarGlobito({ texto: `¡Hay ${nuevas.length} materiales nuevos en ${slugs.length} cursos! Busca la etiqueta «Nuevo».`, retraso: 900 });
    }
}

async function saludarOAnunciar() {
    // Lo que recuerda Asesorías (continúa, bienvenida, novedades) vive en la cuenta: se espera a que cargue.
    const E = await import('./asesorias-estado.js?v=2');
    await E.listoAsesorias;
    pintarFila(); // "Continúa donde quedaste", ya con lo de la cuenta

    if (!E.burbujaVista()) {
        E.marcarBurbuja();
        // Quien llega por primera vez ya verá las etiquetas "Nuevo": no se le anuncia lo mismo después.
        E.guardarVistas(recursosNuevos().map(({ recurso }) => recurso.id));
        mostrarGlobito({ texto: '¡Hola! Aquí encuentras asesorías hechas por estudiantes.', retraso: 700 });
    } else {
        anunciarNovedades(E);
    }
}

function consejoSiguiente() {
    let i;
    do { i = Math.floor(Math.random() * CONSEJOS.length); } while (CONSEJOS.length > 1 && i === ultimoConsejo);
    ultimoConsejo = i;
    mostrarGlobito({ texto: CONSEJOS[i] });
}

function iniciarBotcito() {
    globito = document.querySelector('.an-bubble');
    $('anBotHero').innerHTML = `<button type="button" class="an-botbtn" aria-label="Botcito: toca para un consejo">${botcitoSVG('an-bot')}</button>`;
    if (!globito) return;
    globito.addEventListener('click', () => {
        const destino = globito.dataset.href;
        ocultarGlobito();
        if (destino) location.href = destino;
    });
    document.querySelector('.an-botbtn').addEventListener('click', consejoSiguiente);
    saludarOAnunciar();
}

// ───────────── Arranque ─────────────
iniciarBotcito();
pintarFila();
pintarFiltros();
pintarCursos();
pintarOtrosCursos();
saludar();

$('anBuscar').addEventListener('input', (e) => { consulta = e.target.value; pintarCursos(); });
$('anBuscarBtn').addEventListener('click', () => { pintarCursos(); $('anGrid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
$('anGrid').addEventListener('click', (e) => {
    const pv = e.target.closest('[data-pv]');
    if (pv) { alternarPastilla(pv); return; }
    const pedir = e.target.closest('[data-pedir]');
    if (pedir) { abrirFormCompartir({ tab: 'pedir', texto: pedir.dataset.pedir || '' }); return; }
    if (e.target.closest('[data-subir]')) abrirFormCompartir({ tab: 'subir' });
});
$('anOtros').addEventListener('click', (e) => {
    if (e.target.closest('[data-subir]')) abrirFormCompartir({ tab: 'subir' });
});

cargarMisVotos().then((set) => {
    votos = set;
    marcarVotosEnGrid();
});