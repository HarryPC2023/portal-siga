// js/cv-profesional.js — Director del CV Profesional: arranque, navegación (Mis secciones, sección, vista previa), conciliación con otros dispositivos y cabecera.
// Cada parte vive en su archivo: cv-estado (estado compartido), cv-base (datos, DOM, autoguardado, campos, avisos), cv-campos (formularios de las tarjetas),
// cv-listas (tarjetas y pantallas con lista), cv-pantalla-habilidades, cv-secciones (Datos, Formación, Perfil), cv-revision, cv-borrado y cv-hoja (hoja A4, foto, impresión).
//
// Principios:
//  • Los datos viven en SigaEstado (módulo «desarrollo»), vía js/desarrollo-estado.js. Aquí no hay tablas ni mecanismos propios.
//  • Autoguardado: se guarda mientras escribe. En cada tarjeta se ve «Guardando…» y «✓ Guardado»; los fallos y conflictos se avisan aparte.
//  • NUNCA se reconstruye el formulario cuando llega un cambio de otro dispositivo: solo se actualizan los campos
//    que el alumno no está escribiendo (ni tiene cambios sin guardar). Las listas se concilian elemento por elemento.
//  • El CV es una copia propia: el paso «Formación» copia datos de SIGA pero jamás escribe en el perfil académico.
import { SigaEstado } from './sync-estado.js?v=1';
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { evaluarCV } from './desarrollo-reglas.js?v=7';
import { crearHub, calcularHub } from './cv-hub.js?v=13';
import { infoOrden } from './cv-orden.js?v=2';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=15';
import { $, $$, D, el, flushTodo, quitarToast, sincronizarCampos, toast } from './cv-base.js?v=5';
import { pasoProyectos, reconciliarLista } from './cv-listas.js?v=5';
import { escalar, imprimir, pintarHojas } from './cv-hoja.js?v=13';
import { pantallaVersionFinal, pintarVersionFinal } from './cv-version-final.js?v=5';
import { pasoDatos } from './cv-secciones.js?v=5';
import { BORRABLE, botonBorrarPaso, enlaceBorrarTodo, reintentarLimpieza } from './cv-borrado.js?v=9';
import { pantallaDatos } from './cv-pantalla-datos.js?v=2';
import { pantallaFormacion } from './cv-pantalla-formacion.js?v=19';
import { pantallaProyectos, conciliarProyectos } from './cv-pantalla-proyectos.js?v=16';
import { pantallaCertificaciones, conciliarCertificaciones } from './cv-pantalla-certificaciones.js?v=3';
import { pantallaExperiencia, conciliarExperiencia } from './cv-pantalla-experiencia.js?v=14';
import { pantallaHabilidades, conciliarHabilidades } from './cv-pantalla-habilidades.js?v=18';
import { pantallaPerfil } from './cv-pantalla-perfil.js?v=6';
import { pantallaRevision, pintarRevision } from './cv-revision.js?v=10';
import { ayudaPdf } from './cv-ayuda-pdf.js?v=1';

// ───────────── estado de la pantalla ─────────────
const SECCION_DE_PASO = { datos: 'datos', formacion: 'formacion', proyectos: 'proyectos', habilidades: 'habilidades', certificaciones: 'certificaciones', experiencia: 'experiencia', perfil: 'perfil' };
// Secciones con pantalla propia (completa y limpia, sin el contenedor del constructor ni la vista previa lateral). Las demás siguen en el constructor hasta que se rediseñen.
const PANTALLAS = { datos: pantallaDatos, formacion: pantallaFormacion, proyectos: pantallaProyectos, certificaciones: pantallaCertificaciones, experiencia: pantallaExperiencia, habilidades: pantallaHabilidades, perfil: pantallaPerfil, revision: pantallaRevision };   // Datos básicos y Formación comparten una sola pantalla con dos hojas (js/cv-pantalla-union.js)
// Proyectos y Experiencia cambian de etiqueta según la experiencia registrada (js/cv-orden.js); las demás usan la de C.PASOS.
const etiquetaDePaso = (p) => infoOrden(E.cv).etiquetas[p.id] || p.etiquetaPaso;
const tienePantalla = () => E.modo === 'constructor' && !!PANTALLAS[C.PASOS[E.paso].id];
const raizPaso = () => (tienePantalla() ? $('#dpPantalla') : $('#dpPanel'));
const TIPO_DE_PASO = {};

// ───────────── pasos, estructura y navegación ─────────────
// Hoja de CV de la cabecera: tres hojas fijas (recién empiezas → a la mitad → CV completo) que muestran el camino del CV. Son ilustración: no dependen del semáforo.
const HOJA_CINTAS = [
    { n: 'Formación académica', c: '#2F6BFF' }, { n: 'Habilidades', c: '#00A86B' }, { n: 'Certificaciones', c: '#00A99D' },
    { n: 'Proyectos', c: '#7A1CFF' }, { n: 'Experiencia', c: '#D97800' },
];
function svgHoja(hechas, sello) {
    const tinte = (c) => `color-mix(in srgb,${c} 16%,#fff)`, INK = '#14213D';
    let s = '<svg viewBox="0 0 230 290" aria-hidden="true"><g transform="rotate(-4 115 150)">';
    s += `<rect x="22" y="14" width="186" height="262" rx="8" fill="#000" opacity=".1" transform="translate(5 6)"/><rect x="22" y="14" width="186" height="262" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<circle cx="62" cy="55" r="26" fill="#E3ECFB" stroke="${INK}" stroke-width="2"/><g transform="translate(62 60) scale(.85)"><circle cx="0" cy="-8" r="9" fill="#6E86C9"/><path d="M-17 18c0-12 8-18 17-18s17 6 17 18z" fill="#6E86C9"/></g>`;
    s += `<rect x="98" y="38" width="86" height="9" rx="4" fill="${INK}"/><rect x="98" y="54" width="62" height="6" rx="3" fill="#9FB1D9"/><rect x="98" y="66" width="72" height="6" rx="3" fill="#9FB1D9"/>`;
    HOJA_CINTAS.forEach((x, i) => {
        const on = i < hechas, y = 96 + i * 28;
        s += `<rect x="34" y="${y}" width="162" height="22" rx="11" fill="${on ? x.c : tinte(x.c)}" stroke="${on ? INK : x.c}" stroke-width="2"${on ? '' : ' stroke-dasharray="5 4"'}/>`;
        s += `<text x="48" y="${y + 15}" font-size="10.5" font-weight="700" fill="${on ? '#fff' : INK}">${x.n}</text>`;
        if (on) s += `<path d="M176 ${y + 11}l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    s += '</g>';
    if (sello) s += '<g transform="rotate(8 175 270)"><rect x="128" y="256" width="92" height="28" rx="6" fill="#fff" stroke="#E5192E" stroke-width="3"/><text x="174" y="275" text-anchor="middle" font-size="13" font-weight="700" fill="#E5192E">¡LISTO!</text></g>';
    return s + '</svg>';
}
function pintarHoja() {
    const cont = $('#dpHoja'); if (!cont || cont.dataset.pintada) return;      // marca propia: «data-listo» es del aviso de sección lista y lo borraría
    cont.dataset.pintada = '1';
    const etapas = [[0, 'Recién empiezas'], [3, 'A la mitad'], [HOJA_CINTAS.length, 'CV completo']];
    cont.innerHTML = '<div class="dpc-tres">' + etapas.map(([n, t], i) =>
        (i ? '<span class="dpc-fl">→</span>' : '') + `<div class="dpc-h">${svgHoja(n, n === HOJA_CINTAS.length)}<small>${t}</small></div>`).join('') + '</div>';
}

// Aviso de «sección lista» del panel: el mensaje de "completado" aparece solo si es verdad.
function pintarAvance(estado) {
    const idActual = C.PASOS[E.paso].id;
    const listo = $('#dpApp [data-listo]');                  // solo dentro de la sección, nunca en la cabecera
    if (!listo) return;
    const msg = SECCION_DE_PASO[idActual] && estado[SECCION_DE_PASO[idActual]] === 'verde' ? C.COMPLETADO[idActual] : '';
    listo.hidden = !msg;
    listo.textContent = msg ? `✓ ${msg}` : '';
}

function dibujarPaso() {
    const p = C.PASOS[E.paso];
    if (PANTALLAS[p.id]) {
        $('#dpPanel').replaceChildren();                       // nada del constructor viejo se queda escondido
        $('#dpPantalla').replaceChildren(PANTALLAS[p.id](p, { alHub: () => irAHub(), alAbrir: abrirDesdeHub }));
        refrescarEstado();
        return;
    }
    $('#dpPantalla').replaceChildren();
    const cuerpo = { datos: pasoDatos, proyectos: pasoProyectos }[p.id]();
    const nav = el('div', { class: 'dp-nav' },
        el('button', { type: 'button', class: 'dp-btn', text: '← Mis secciones', onclick: () => irAHub() }),
        // «Continuar con…» es solo una sugerencia: su texto y destino los fija pintarContinuar() según el estado del CV.
        el('button', { type: 'button', class: 'dp-btn dp-btn-primario', 'data-continuar': '', onclick: (ev) => { const d = ev.currentTarget.dataset.destino; if (d) abrirDesdeHub(d); } }),
        el('button', { type: 'button', class: 'dp-btn dp-solo-cel', text: 'Ver vista previa', onclick: () => abrirPrevia() }));
    if (BORRABLE[p.id]) nav.append(botonBorrarPaso(p, nav));
    $('#dpPanel').replaceChildren(
        el('button', { type: 'button', class: 'hub-volver', text: '← Mis secciones', onclick: () => irAHub() }),
        el('div', { class: 'dpc-avance' },
            el('span', { text: `Sección ${E.paso + 1} de ${C.PASOS.length}` })),
        el('h2', { class: 'dp-paso-titulo' }, p.titulo),
        // replaceChildren es del navegador (no de el()): un null se escribiría como el texto «null», por eso se usa ...[].
        ...(etiquetaDePaso(p) ? [el('span', { class: 'dpc-recomendado', text: etiquetaDePaso(p) })] : []),
        el('p', { class: 'dp-suave', text: p.porQue }),
        el('div', { class: 'dpc-listo', 'data-listo': '', hidden: true, role: 'status' }),
        cuerpo,
        ...(p.consejo ? [el('div', { class: 'dp-consejo' }, el('strong', { text: 'Consejo: ' }), p.consejo)] : []),
        nav);
    refrescarEstado();
    pintarHojas();
}

function irAPaso(i) {
    flushTodo();
    const venia = E.modo;
    E.paso = Math.max(0, Math.min(C.PASOS.length - 1, i));
    E.modo = 'constructor';
    if (venia === 'hub') { history.pushState(null, '', '#' + C.PASOS[E.paso].id); E.empujado = true; }   // «atrás» vuelve a las tarjetas
    else history.replaceState(null, '', '#' + C.PASOS[E.paso].id);
    mostrarModo();
    dibujarPaso();
    const h = $(tienePantalla() ? '#dpPantalla .dp-paso-titulo' : '#dpPanel .dp-paso-titulo'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

// «Versión final»: pantalla propia (diseño, color, foto, orden y PDF). Se entra desde la tarjeta del hub o con #version-final.
function dibujarFinal() {
    $('#dpPanel').replaceChildren();
    $('#dpPantalla').replaceChildren(pantallaVersionFinal({ alHub: () => irAHub() }));
    pintarHojas();
}
function abrirVersionFinal() {
    flushTodo(); E.cv = D.leerCV();
    if (E.modo === 'hub') { history.pushState(null, '', '#version-final'); E.empujado = true; }
    else history.replaceState(null, '', '#version-final');
    E.modo = 'final';
    mostrarModo(); dibujarFinal();
    const h = $('#dpPantalla .dp-paso-titulo'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function abrirPrevia() {
    flushTodo(); E.cv = D.leerCV();
    E.previaDesdeFinal = E.modo === 'final';
    E.previaDesdeHub = E.modo === 'hub';
    if (E.previaDesdeHub) { history.pushState(null, '', '#previa'); E.empujado = true; }
    else history.replaceState(null, '', '#previa');
    E.modo = 'previa';
    const volver = $('#dpVolverPrevia'); if (volver) volver.textContent = E.previaDesdeFinal ? '← Versión Final' : E.previaDesdeHub ? '← Mis secciones' : '← Volver al constructor';
    mostrarModo(); pintarHojas();
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function mostrarModo() {
    const propia = tienePantalla() || E.modo === 'final';
    $('#dpHub').hidden = E.modo !== 'hub';
    $('#dpConstructor').hidden = E.modo !== 'constructor' || propia;
    $('#dpPantalla').hidden = !propia;
    $('#dpMain').classList.toggle('dpc-pantalla', propia);   // en una pantalla propia se quita también la cabecera de la página
    $('#dpPrevia').hidden = E.modo !== 'previa';
    escalar();
}

// ───────────── pantalla principal «Mis secciones» (js/cv-hub.js) ─────────────
function actualizarHub() { if (E.hub) E.hub.actualizar(E.cv); }

// Refresca lo que depende del estado del CV: el aviso de «sección lista» del panel y la pantalla principal (tarjetas, estados y conteo).
function refrescarEstado() {
    const r = evaluarCV(E.cv);
    pintarAvance(Object.fromEntries(r.secciones.map((s) => [s.id, s.estado])));
    pintarContinuar();
    actualizarHub();
}

// Botón «Continuar con [sección]» del pie de cada sección: sugiere la siguiente según el estado del CV (la regla del hub, sin la sección actual).
function pintarContinuar() {
    const b = $('[data-continuar]'); if (!b) return;
    const h = calcularHub(E.cv, C.PASOS[E.paso].id), d = h.destino;
    b.dataset.destino = h.destinoAbrir;
    b.textContent = d.id === 'revision' ? 'Revisar mi CV' : `Continuar con ${d.nombre}`;
}

function abrirDesdeHub(id) {
    if (id === 'filtros') { flushTodo(); location.href = 'cv-filtros.html'; return; }
    const i = C.PASOS.findIndex((p) => p.id === id);
    if (i >= 0) irAPaso(i);
}

function irAHub() {
    flushTodo(); E.cv = D.leerCV();
    if (E.empujado) { E.empujado = false; history.back(); return; }                 // deshace el pushState: el manejador de «atrás» muestra el hub
    E.modo = 'hub'; history.replaceState(null, '', location.pathname + location.search);
    mostrarModo(); actualizarHub();
    window.scrollTo({ top: 0, behavior: 'smooth' });                                  // la pantalla principal se abre desde arriba: se ven la cabecera y las tres hojas
}

// Botón «atrás» (o «adelante») del navegador: se muestra lo que diga la dirección actual.
function alNavegar() {
    flushTodo(); E.cv = D.leerCV(); E.empujado = false;
    leerHash(); mostrarModo();
    if (E.modo === 'hub') { actualizarHub(); window.scrollTo({ top: 0 }); }
    else if (E.modo === 'previa') { E.previaDesdeHub = false; E.previaDesdeFinal = false; pintarHojas(); }
    else if (E.modo === 'final') dibujarFinal();
    else dibujarPaso();
}

// ───────────── cambios de datos: propios y de otros dispositivos ─────────────
function refrescarMemoria() {
    E.cv = D.leerCV();
    clearTimeout(refrescarMemoria.t);
    refrescarMemoria.t = setTimeout(() => {
        $$('[data-previa]').forEach((n) => n._pintar && n._pintar()); refrescarEstado();
        const f = $('[data-versionfinal]'); if (f) pintarVersionFinal(f);          // los controles primero: pintarHojas() llena después el aviso de extensión
        pintarHojas(); const r = $('[data-revision]'); if (r) pintarRevision(r);
    }, 120);
}
E.alRefrescar = refrescarMemoria;   // gancho para los archivos que se separen del director (sin importar este archivo)

// Llega algo de otro dispositivo: se actualiza lo que se ve SIN reconstruir el formulario.
function conciliar() {
    if (E.modo === 'final') { const f = $('[data-versionfinal]'); if (f) pintarVersionFinal(f); return; }
    const id = C.PASOS[E.paso].id;
    if (id === 'datos' || id === 'formacion' || id === 'perfil') sincronizarCampos(raizPaso());
    else if (id === 'proyectos') conciliarProyectos();
    else if (id === 'certificaciones') conciliarCertificaciones();
    else if (id === 'experiencia') conciliarExperiencia();
    else if (TIPO_DE_PASO[id]) reconciliarLista(TIPO_DE_PASO[id]);
    else if (id === 'habilidades') conciliarHabilidades();
    else if (id === 'revision') { const r = $('[data-revision]'); if (r) pintarRevision(r); }   // la pantalla nueva se repinta entera
}
E.alConciliar = conciliar;
E.alDibujarPaso = dibujarPaso;
E.alIrAPaso = irAPaso;
E.alAbrirPrevia = abrirPrevia;
E.alAbrirVersionFinal = abrirVersionFinal;   // gancho para los archivos que se separen del director

// ───────────── arranque ─────────────
function armar() {
    $('#dpApp').replaceChildren(
        el('div', { id: 'dpHub', class: 'hub', hidden: true }),
        el('div', { id: 'dpPantalla', class: 'dpp', hidden: true }),
        el('div', { id: 'dpConstructor', class: 'dp-constructor' },
            el('section', { id: 'dpPanel', class: 'dp-panel' }),
            el('aside', { class: 'dp-lateral', 'aria-label': 'Vista previa de tu CV' },
                el('div', { class: 'dpc-pega', 'aria-hidden': 'true', text: 'TU PERFIL, LISTO PARA MOSTRAR' }),
                el('div', { class: 'dp-lateral-cab' }, el('strong', { text: 'Vista previa' }), el('span', { class: 'dp-suave', text: ' · hoja A4' })),
                el('div', { class: 'dp-a4-wrap' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' }))),
                el('p', { 'data-ajuste': '' }),
                el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Ver más grande', onclick: () => abrirPrevia() }))),
        el('div', { id: 'dpPrevia', class: 'dp-previa', hidden: true },
            el('div', { class: 'dp-previa-barra' },
                el('button', { type: 'button', id: 'dpVolverPrevia', class: 'dp-btn', text: '← Volver al constructor', onclick: () => (E.previaDesdeFinal ? abrirVersionFinal() : E.previaDesdeHub ? irAHub() : irAPaso(E.paso)) }),
                el('span', { 'data-ajuste': '' }),
                el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
            el('div', { class: 'dp-a4-wrap dp-a4-grande' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' }))),
            ayudaPdf(),
            el('p', { class: 'dp-suave', 'data-nota-diseno': '' })),
        // Medición de la página (fuera de pantalla): cuánto ocupa el CV frente al alto útil de un A4.
        el('div', { id: 'dpMedida', class: 'dp-medida', 'aria-hidden': 'true' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' })), el('div', { id: 'dpSonda', class: 'dp-sonda' })));
    E.hub = crearHub({ alAbrir: abrirDesdeHub, alPrevia: () => abrirVersionFinal(), pie: enlaceBorrarTodo() });
    $('#dpHub').append(E.hub.el);
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => escalar()); $$('.dp-a4-wrap').forEach((w) => ro.observe(w)); }
    window.addEventListener('resize', escalar);
}

function leerHash() {
    const h = location.hash.replace('#', '');
    if (h === 'previa') { E.modo = 'previa'; return; }
    if (h === 'version-final') { E.modo = 'final'; return; }
    const i = C.PASOS.findIndex((p) => p.id === h);
    if (i >= 0) { E.paso = i; E.modo = 'constructor'; } else E.modo = 'hub';   // sin enlace a una sección, se abre «Mis secciones»
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    const app = $('#dpApp');
    app.replaceChildren(el('p', { class: 'dp-cargando', text: 'Cargando tu CV…' }));
    const listo = await Promise.race([SigaEstado.listo.then(() => true), new Promise((r) => setTimeout(() => r(false), 10000))]);
    if (!listo) {
        app.replaceChildren(el('div', { class: 'dp-panel' }, el('p', { text: 'No pudimos cargar tu cuenta. Revisa tu conexión e inténtalo de nuevo.' }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Reintentar', onclick: () => location.reload() })));
        return;
    }
    E.cv = D.leerCV();
    armar(); pintarHoja(); leerHash(); mostrarModo();
    if (E.modo === 'final') dibujarFinal(); else dibujarPaso();
    if (E.modo === 'previa') abrirPrevia();

    window.addEventListener('popstate', alNavegar);
    D.alCambiar(() => { E.cv = D.leerCV(); conciliar(); refrescarEstado(); pintarHojas(); });
    reintentarLimpieza();           // si un «Borrar todo» anterior no pudo limpiar los conflictos de la nube (sin red), se completa ahora
    D.alConflicto((ev) => {
        toast({
            id: 'conflicto', texto: C.AVISO_CONFLICTO,
            boton: ev.tieneMia ? 'Recuperar la mía' : null,
            alBoton: () => { D.recuperarMia(ev.clave); refrescarMemoria(); conciliar(); },
        });
    });

    // Si guardar falla de forma sostenida, se avisa; si todo va bien, nunca se muestra nada.
    let fallos = 0;
    setInterval(() => {
        if (D.estadoSync() === 'error') { fallos += 1; if (fallos >= 2) toast({ id: 'error', texto: C.AVISO_ERROR_GUARDADO, persistente: true }); }
        else { fallos = 0; quitarToast('error'); }
    }, 5000);

    const subir = () => { flushTodo(); D.sincronizar(); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') subir(); });
    window.addEventListener('pagehide', subir);
}

iniciar();
