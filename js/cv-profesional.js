// js/cv-profesional.js — Constructor del CV Profesional (siete pasos, semáforo, vista previa A4 e impresión).
//
// Principios:
//  • Los datos viven en SigaEstado (módulo «desarrollo»), vía js/desarrollo-estado.js. Aquí no hay tablas ni mecanismos propios.
//  • Autoguardado: se guarda mientras escribe. En cada tarjeta se ve «Guardando…» y «✓ Guardado»; los fallos y conflictos se avisan aparte.
//  • NUNCA se reconstruye el formulario cuando llega un cambio de otro dispositivo: solo se actualizan los campos
//    que el alumno no está escribiendo (ni tiene cambios sin guardar). Las listas se concilian elemento por elemento.
//  • El CV es una copia propia: el paso «Formación» copia datos de SIGA pero jamás escribe en el perfil académico.
import { SigaEstado } from './sync-estado.js?v=1';
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { CLAVE_DATOS, CLAVE_FORMACION, CLAVE_AJUSTES, CLAVE_PERFIL } from './desarrollo-estado.js?v=3';
import { evaluarCV } from './desarrollo-reglas.js?v=2';
import { crearHub, calcularHub } from './cv-hub.js?v=2';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=9';
import { disenoDe } from './cv-disenos.js?v=4';
import { $, $$, D, el, esVacio, flushTodo, quitarToast, sincronizarCampos, toast } from './cv-base.js?v=2';
import { COLECCION, pasoCertificaciones, pasoExperiencia, pasoLogros, pasoProyectos, reconciliarLista } from './cv-listas.js?v=1';
import { pasoHabilidades, pintarChips } from './cv-habilidades.js?v=1';
import { ajusteActual, ajustesCV, cambiarAjuste, escalar, imprimir, panelDiseno, pintarHojas } from './cv-hoja.js?v=1';
import { pasoDatos, pasoFormacion, pasoPerfil } from './cv-secciones.js?v=1';




// ───────────── estado de la pantalla ─────────────
const SECCION_DE_PASO = { datos: 'datos', formacion: 'formacion', proyectos: 'proyectos', habilidades: 'habilidades', certificaciones: 'certificaciones', logros: 'logros', experiencia: 'experiencia', perfil: 'perfil' };
const TIPO_DE_PASO = { proyectos: 'proyecto', certificaciones: 'certificacion', logros: 'logro', experiencia: 'experiencia' };




// ───────────── borrar todo: por paso y de todo el CV (con confirmación y «Deshacer») ─────────────
const BORRABLE = {
    datos: { claves: [CLAVE_DATOS] }, formacion: { claves: [CLAVE_FORMACION] }, perfil: { claves: [CLAVE_PERFIL] },
    proyectos: { tipo: 'proyecto' }, habilidades: { tipo: 'habilidad' }, certificaciones: { tipo: 'certificacion' }, logros: { tipo: 'logro' }, experiencia: { tipo: 'experiencia' },
};
// Formación no se borra del todo: queda vacía y marcada, para que SIGA no vuelva a prellenarla sola (el botón «Restablecer datos de SIGA» sigue ahí).
const FORMACION_VACIA = { universidad: '', carrera: '', ingreso: '', cursos: [], promedio: '', sinSiga: true };

// Lo que hay guardado en esos pasos: [{ clave, valor }]
function guardadoDe(ids, conAjustes) {
    const todo = D.leerCV(), res = [];
    for (const id of ids) {
        const b = BORRABLE[id]; if (!b) continue;
        if (b.claves) b.claves.forEach((clave) => { const v = D.leerClave(clave); if (v !== undefined) res.push({ clave, valor: JSON.parse(JSON.stringify(v)) }); });
        else (todo[COLECCION[b.tipo]] || []).forEach(({ id: eid, ...valor }) => res.push({ clave: D.claveDe(b.tipo, eid), valor: JSON.parse(JSON.stringify(valor)) }));
    }
    if (conAjustes) { const v = D.leerClave(CLAVE_AJUSTES); if (v !== undefined) res.push({ clave: CLAVE_AJUSTES, valor: JSON.parse(JSON.stringify(v)) }); }
    return res;
}

function borrarPasos(ids, { nombre, mensaje, conAjustes }) {
    flushTodo();
    const snap = guardadoDe(ids, conAjustes);
    if (!snap.some((x) => !esVacio({ ...x.valor, sinSiga: false }))) { toast({ id: 'borrado', texto: `No hay nada escrito en ${nombre}.` }); return; }
    for (const { clave } of snap) {
        if (clave === CLAVE_FORMACION) D.guardarClave(clave, { ...FORMACION_VACIA });
        else D.borrarClave(clave);
    }
    E.cv = D.leerCV(); refrescarMemoria(); dibujarPaso();
    toast({ id: 'borrado', texto: mensaje || `Listo. Se borró lo de ${nombre}.`, boton: 'Deshacer', alBoton: () => {
        for (const { clave, valor } of snap) D.guardarClave(clave, valor);
        E.cv = D.leerCV(); refrescarMemoria(); dibujarPaso();
    } });
}

// Pide confirmar ahí mismo (sin ventana emergente), justo debajo de `ancla`.
function confirmarBorrado(ancla, { ids, nombre, titulo, texto, mensaje, conAjustes }) {
    $$('.dpc-conf-borrar').forEach((n) => n.remove());
    const bNo = el('button', { type: 'button', class: 'dp-btn', text: 'Cancelar' });
    const bSi = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Sí, borrar' });
    const caja = el('div', { class: 'dpc-conf-borrar', role: 'alertdialog', 'aria-label': titulo },
        el('strong', { text: titulo }), el('p', { text: texto }), el('div', { class: 'dp-acciones' }, bSi, bNo));
    bNo.addEventListener('click', () => { caja.remove(); if (ancla.focus) ancla.focus(); });
    bSi.addEventListener('click', () => { caja.remove(); borrarPasos(ids, { nombre, mensaje, conAjustes }); });
    ancla.after(caja);
    bNo.focus();
}

function botonBorrarPaso(p, nav) {
    const lista = !!BORRABLE[p.id].tipo;
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo' });
    b.addEventListener('click', () => confirmarBorrado(nav, {
        ids: [p.id], nombre: p.titulo,
        titulo: `¿Borrar todo lo que escribiste en ${p.titulo}?`,
        texto: (lista ? 'Se quitan todos los elementos de esta lista en este CV.' : 'Se vacían estos campos en este CV.') + (p.id === 'formacion' ? ' Tu perfil de SIGA no se modifica.' : '') + ' Después tendrás unos segundos para deshacerlo.',
    }));
    return b;
}

function zonaBorrarTodo() {
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo mi CV' });
    b.addEventListener('click', () => confirmarBorrado(b, {
        ids: Object.keys(BORRABLE), nombre: 'tu CV', conAjustes: true, mensaje: 'Listo. Se borró todo tu CV.',
        titulo: '¿Borrar todo tu CV?',
        texto: 'Se vacían todos los pasos. Como el CV se guarda en tu cuenta, también se borra en tu celular y en tus otros dispositivos. Tu foto y tu perfil de SIGA no se modifican. Después tendrás unos segundos para deshacerlo.',
    }));
    return el('div', { class: 'dpc-zona-borrar' },
        el('strong', { text: '¿Quieres empezar de cero?' }),
        el('p', { class: 'dp-suave', text: 'Borra todo lo escrito en todos los pasos: datos, formación, proyectos, habilidades, certificaciones, logros, experiencia y perfil.' }), b);
}


// ───────────── revisión con semáforo ─────────────
const ROTULO_ESTADO = { rojo: 'Rojo', ambar: 'Ámbar', verde: 'Verde', gris: 'Gris' };
const PASO_DE_SECCION = Object.fromEntries(C.PASOS.map((p, i) => [p.id, i]));   // se calcula: reordenar o añadir pasos no rompe el «Ir al paso»

function pasoRevision() {
    const cont = el('div', { class: 'dp-revision', 'data-revision': '' });
    pintarRevision(cont);
    return cont;
}

// Qué desplegables de Ayuda están abiertos: la pantalla se repinta con cada cambio y no debe cerrarlos.
const ayudasAbiertas = new Set();
function desplegable(id, titulo, ...contenido) {
    const d = el('details', { class: 'dpc-det dpc-ayuda', open: ayudasAbiertas.has(id) ? true : null }, el('summary', { text: titulo }), ...contenido);
    d.addEventListener('toggle', () => { if (d.open) ayudasAbiertas.add(id); else ayudasAbiertas.delete(id); });
    return d;
}
function ayudaPdf() {
    return desplegable('pdf', C.AYUDA_PDF_TITULO,
        el('p', { class: 'dp-suave', text: C.AYUDA_PDF_INTRO }),
        el('ol', { class: 'dpc-pasos-pdf' }, C.AYUDA_PDF_PASOS.map((t) => el('li', { text: t }))));
}

function pintarRevision(cont) {
    const r = evaluarCV(E.cv);
    const resumen = C.resumenSemaforo(r.resumen || {});
    const noCabe = !ajusteActual.cabe && disenoDe(ajustesCV()).unaHoja;
    cont.replaceChildren(...[
        // 1 · Resultado
        el('div', { class: 'dp-leyenda' }, C.LEYENDA.map((l) => el('span', { class: 'dp-leyenda-item' }, el('span', { class: `dp-punto dp-${l.estado}` }), el('b', { text: l.nombre + ': ' }), l.texto))),
        ...r.secciones.map((s) => el('div', { class: `dp-fila dp-fila-${s.estado}` },
            el('span', { class: `dp-punto dp-${s.estado}`, 'aria-hidden': 'true' }),
            el('div', { class: 'dp-fila-texto' }, el('strong', {}, s.nombre, el('span', { class: 'dp-solo-lector', text: ` (${ROTULO_ESTADO[s.estado]})` })), el('span', { text: s.mensaje })),
            el('button', { type: 'button', class: 'dp-btn-texto', text: 'Ir al paso', onclick: () => irAPaso(PASO_DE_SECCION[s.id]) }))),
        resumen ? el('p', { class: 'dpc-resumen-sem', text: resumen }) : null,
        // 2 · Decisión
        panelDiseno(),
        noCabe ? el('div', { class: 'dp-ajuste dp-ajuste-largo dpc-no-cabe', role: 'status' },
            el('span', { text: C.AVISO_NO_CABE }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: C.CAMBIAR_A_PROFESIONAL, onclick: () => cambiarAjuste({ diseno: 'profesional' }) })) : null,
        el('div', { class: 'dp-acciones' },
            el('button', { type: 'button', class: 'dp-btn', text: 'Ver mi CV', onclick: () => abrirPrevia() }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
        // 3 · Tranquilidad
        el('p', { class: 'dp-suave dpc-tranquilo', text: C.NOTA_DESCARGA }),
        // 4 · Ayuda
        el('div', { class: 'dpc-ayudas' },
            desplegable('semaforo', C.SEMAFORO_TITULO, el('p', { class: 'dp-suave' }, el('strong', { text: C.AVISO_SEMAFORO_TITULO + '. ' }), C.AVISO_SEMAFORO)),
            ayudaPdf(),
            desplegable('paginas', C.PAGINAS_TITULO, el('p', { class: 'dp-suave', text: C.CONSEJO_PROFESIONAL }))),
        // 5 · Inspiración
        el('p', { class: 'dpc-portafolio', text: C.CONSEJO_PORTAFOLIO }),
        // 6 · Empezar de cero
        zonaBorrarTodo()].filter(Boolean));
}

// ───────────── pasos, estructura y navegación ─────────────
// Hoja de CV de la cabecera: tres hojas fijas (recién empiezas → a la mitad → CV completo) que muestran el camino del CV. Son ilustración: no dependen del semáforo.
const HOJA_CINTAS = [
    { n: 'Formación', c: '#2F6BFF' }, { n: 'Habilidades', c: '#00A86B' }, { n: 'Certificaciones', c: '#00A99D' },
    { n: 'Proyectos', c: '#7A1CFF' }, { n: 'Experiencia', c: '#D97800' }, { n: 'Logros', c: '#E5192E' },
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
    const cont = $('#dpHoja'); if (!cont || cont.dataset.listo) return;
    cont.dataset.listo = '1';
    const etapas = [[0, 'Recién empiezas'], [3, 'A la mitad'], [6, 'CV completo']];
    cont.innerHTML = '<div class="dpc-tres">' + etapas.map(([n, t], i) =>
        (i ? '<span class="dpc-fl">→</span>' : '') + `<div class="dpc-h">${svgHoja(n, n === 6)}<small>${t}</small></div>`).join('') + '</div>';
}

// Aviso de «sección lista» del panel: el mensaje de "completado" aparece solo si es verdad.
function pintarAvance(estado) {
    const idActual = C.PASOS[E.paso].id;
    const listo = $('[data-listo]');
    if (!listo) return;
    const msg = SECCION_DE_PASO[idActual] && estado[SECCION_DE_PASO[idActual]] === 'verde' ? C.COMPLETADO[idActual] : '';
    listo.hidden = !msg;
    listo.textContent = msg ? `✓ ${msg}` : '';
}

function dibujarPaso() {
    const p = C.PASOS[E.paso];
    const cuerpo = { datos: pasoDatos, formacion: pasoFormacion, proyectos: pasoProyectos, habilidades: pasoHabilidades, certificaciones: pasoCertificaciones, logros: pasoLogros, experiencia: pasoExperiencia, perfil: pasoPerfil, revision: pasoRevision }[p.id]();
    const nav = el('div', { class: 'dp-nav' },
        el('button', { type: 'button', class: 'dp-btn', text: '← Mis secciones', onclick: () => irAHub() }),
        // «Continuar con…» es solo una sugerencia: su texto y destino los fija pintarContinuar() según el estado del CV.
        p.id === 'revision' ? null : el('button', { type: 'button', class: 'dp-btn dp-btn-primario', 'data-continuar': '', onclick: (ev) => { const d = ev.currentTarget.dataset.destino; if (d) abrirDesdeHub(d); } }),
        el('button', { type: 'button', class: p.id === 'revision' ? 'dp-btn' : 'dp-btn dp-solo-cel', text: p.id === 'revision' ? 'Ver mi CV / Descargar PDF' : 'Ver vista previa', onclick: () => abrirPrevia() }));
    if (BORRABLE[p.id]) nav.append(botonBorrarPaso(p, nav));
    $('#dpPanel').replaceChildren(
        el('button', { type: 'button', class: 'hub-volver', text: '← Mis secciones', onclick: () => irAHub() }),
        el('div', { class: 'dpc-avance' },
            el('span', { text: `Sección ${E.paso + 1} de ${C.PASOS.length}` })),
        el('h2', { class: 'dp-paso-titulo' }, p.titulo),
        // replaceChildren es del navegador (no de el()): un null se escribiría como el texto «null», por eso se usa ...[].
        ...(p.etiquetaPaso ? [el('span', { class: 'dpc-recomendado', text: p.etiquetaPaso })] : []),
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
    const h = $('#dpPanel .dp-paso-titulo'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function abrirPrevia() {
    flushTodo(); E.cv = D.leerCV();
    E.previaDesdeHub = E.modo === 'hub';
    if (E.previaDesdeHub) { history.pushState(null, '', '#previa'); E.empujado = true; }
    else history.replaceState(null, '', '#previa');
    E.modo = 'previa';
    const volver = $('#dpVolverPrevia'); if (volver) volver.textContent = E.previaDesdeHub ? '← Mis secciones' : '← Volver al constructor';
    mostrarModo(); pintarHojas();
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function mostrarModo() {
    $('#dpHub').hidden = E.modo !== 'hub';
    $('#dpConstructor').hidden = E.modo !== 'constructor';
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
    const d = calcularHub(E.cv, C.PASOS[E.paso].id).destino;
    b.dataset.destino = d.id;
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
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

// Botón «atrás» (o «adelante») del navegador: se muestra lo que diga la dirección actual.
function alNavegar() {
    flushTodo(); E.cv = D.leerCV(); E.empujado = false;
    leerHash(); mostrarModo();
    if (E.modo === 'hub') actualizarHub();
    else if (E.modo === 'previa') { E.previaDesdeHub = false; pintarHojas(); }
    else dibujarPaso();
}

// ───────────── cambios de datos: propios y de otros dispositivos ─────────────
function refrescarMemoria() {
    E.cv = D.leerCV();
    clearTimeout(refrescarMemoria.t);
    refrescarMemoria.t = setTimeout(() => { $$('[data-previa]').forEach((n) => n._pintar && n._pintar()); refrescarEstado(); pintarHojas(); const r = $('[data-revision]'); if (r) pintarRevision(r); }, 120);
}
E.alRefrescar = refrescarMemoria;   // gancho para los archivos que se separen del director (sin importar este archivo)

// Llega algo de otro dispositivo: se actualiza lo que se ve SIN reconstruir el formulario.
function conciliar() {
    const id = C.PASOS[E.paso].id;
    if (id === 'datos' || id === 'formacion' || id === 'perfil') sincronizarCampos($('#dpPanel'));
    else if (TIPO_DE_PASO[id]) { reconciliarLista(TIPO_DE_PASO[id]); if (id === 'experiencia') sincronizarCampos($('#dpPanel')); }
    else if (id === 'habilidades') pintarChips();
    else if (id === 'revision') { const r = $('[data-revision]'); if (r) pintarRevision(r); }
}
E.alConciliar = conciliar;   // gancho para los archivos que se separen del director

// ───────────── arranque ─────────────
function armar() {
    $('#dpApp').replaceChildren(
        el('div', { id: 'dpHub', class: 'hub', hidden: true }),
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
                el('button', { type: 'button', id: 'dpVolverPrevia', class: 'dp-btn', text: '← Volver al constructor', onclick: () => (E.previaDesdeHub ? irAHub() : irAPaso(E.paso)) }),
                el('span', { 'data-ajuste': '' }),
                el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
            el('div', { class: 'dp-a4-wrap dp-a4-grande' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' }))),
            ayudaPdf(),
            el('p', { class: 'dp-suave', 'data-nota-diseno': '' })),
        // Medición de la página (fuera de pantalla): cuánto ocupa el CV frente al alto útil de un A4.
        el('div', { id: 'dpMedida', class: 'dp-medida', 'aria-hidden': 'true' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' })), el('div', { id: 'dpSonda', class: 'dp-sonda' })));
    E.hub = crearHub({ alAbrir: abrirDesdeHub, alPrevia: () => abrirPrevia() });
    $('#dpHub').append(E.hub.el);
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => escalar()); $$('.dp-a4-wrap').forEach((w) => ro.observe(w)); }
    window.addEventListener('resize', escalar);
}

function leerHash() {
    const h = location.hash.replace('#', '');
    if (h === 'previa') { E.modo = 'previa'; return; }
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
    armar(); pintarHoja(); leerHash(); mostrarModo(); dibujarPaso();
    if (E.modo === 'previa') abrirPrevia();

    window.addEventListener('popstate', alNavegar);
    D.alCambiar(() => { E.cv = D.leerCV(); conciliar(); refrescarEstado(); pintarHojas(); });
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
