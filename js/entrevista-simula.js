// js/entrevista-simula.js — «Simula una entrevista»: pantalla del alumno.
//
// Elegir tu área (familia y carrera opcional), ver qué preguntas te pueden salir y practicar una sesión de 5 preguntas
// (Sorpréndeme o Primera práctica) con la MISMA pieza de práctica que usa «Aprende a responder» (contexto «sesión»).
// Una sesión vive en pantalla: si recargas, se reinicia; lo que ya terminaste queda registrado en tu cuenta.
// Toda la lógica de «qué preguntas le tocan a quién» vive en entrevista-simula-nucleo.js (sin pantalla, probada aparte).
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, obtenerCatalogo } from './entrevista-contenido.js?v=1';
import { abrirDatosEntrevista, crearPiezaPractica } from './entrevista-practica.js?v=1';
import { disponibles, catalogoEfectivo, carrerasDeFamilia, limpiarArea, armarSesion, SESIONES, TAM_SESION } from './entrevista-simula-nucleo.js?v=1';

const $ = (s) => document.querySelector(s);
const ui = { banco: null, catalogo: null, datos: null, area: { familia: '', carrera: '' }, sinIdeas: false, sesion: null };
const NARANJA = '#EA580C';
const arriba = () => { const a = $('#siApp'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'start' }); };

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
const caja = (titulo, ...hijos) => el('section', { class: 'ea-caja' }, el('h3', { text: titulo }), ...hijos);
function avisar(texto) { const a = $('#eaAviso'); a.textContent = texto; a.hidden = false; }

const GIROS = ['-2.6deg', '1.8deg', '-1deg', '2.8deg', '-1.8deg', '1.1deg', '-3deg'];
const ANCHOS = ['250px', '300px', '270px', '330px'];
const DESNIVEL = ['0px', '14px', '4px', '20px', '8px'];
// Papelitos de colores (de arriba a abajo) y colores de chincheta/cinta
const PAPELES = [['#9AD7FF', '#6FBDF5'], ['#FFB8CC', '#FF93B3'], ['#FFF27F', '#FFE34F'], ['#BDF58F', '#92E866'], ['#D8BCFF', '#BC92FF'], ['#FFC785', '#FFA652'], ['#A2EDE2', '#74DED1']];
const SUJETA = ['#E53935', '#1E88E5', '#43A047', '#F9A825', '#8E24AA'];
// Tarjeta tipo nota adhesiva: enlaza a la ficha de «Aprende a responder» (esa pantalla abre directo en la pregunta).
function notaPregunta(p, i, etiqueta) {
    const papel = PAPELES[(i * 3 + 1) % PAPELES.length];
    const suj = (i % 3 === 1) ? 'cinta' : 'pin';
    return el('a', { class: 'si-nota', 'data-suj': suj, href: `entrevista-aprende.html#${encodeURIComponent(p.id)}`,
        style: `--p1:${papel[0]};--p2:${papel[1]};--pin:${SUJETA[(i * 2 + 1) % SUJETA.length]};--giro:${GIROS[i % GIROS.length]};--w:${ANCHOS[(i * 3 + 1) % ANCHOS.length]};--dy:${DESNIVEL[(i * 2) % DESNIVEL.length]}` },
        el('b', { text: p.pregunta }),
        etiqueta ? el('span', { class: 'si-etq', text: etiqueta }) : null,
        el('span', { class: 'si-ver', text: 'Ver cómo responderla ›' }));
}

function pintarMenu() {
    const cat = ui.catalogo;
    const msg = el('span', { class: 'ea-msg', role: 'status' });
    const selFam = el('select', { id: 'siFamilia', class: 'ea-select' }, el('option', { value: '', text: 'Sin elegir (solo preguntas generales)' }),
        cat.familias.map((f) => el('option', { value: f.id, text: f.nombre })));
    selFam.value = ui.area.familia;
    const carreras = ui.area.familia ? carrerasDeFamilia(cat, ui.area.familia) : [];
    const selCar = el('select', { id: 'siCarrera', class: 'ea-select', disabled: !ui.area.familia || !carreras.length },
        el('option', { value: '', text: carreras.length || !ui.area.familia ? 'Sin elegir una carrera' : 'Esta familia aún no tiene carreras' }),
        carreras.map((c) => el('option', { value: c.id, text: c.nombre })));
    selCar.value = ui.area.carrera;

    const guardar = (area) => {
        const r = ui.datos.guardarArea(area);
        ui.area = r.area;
        pintarMenu();
        const m = $('#siMsg'); if (m) m.textContent = r.ok ? 'Guardado en tu cuenta.' : 'No se pudo guardar. Inténtalo de nuevo.';
    };
    selFam.addEventListener('change', () => guardar({ familia: selFam.value, carrera: '' }));
    selCar.addEventListener('change', () => guardar({ familia: ui.area.familia, carrera: selCar.value }));
    msg.id = 'siMsg';

    const d = disponibles(ui.banco.preguntas, ui.area, cat);
    const tecnicas = d.tecnicas.length
        ? el('div', { class: 'si-notas' }, d.tecnicas.map((t, i) => notaPregunta(t.pregunta, i, t.etiqueta)))
        : el('p', { class: 'ea-nota', text: ui.area.familia ? 'Por ahora no hay preguntas técnicas publicadas para esta área. Seguirán saliendo las generales y se irán sumando más.' : 'Sin área elegida, practicas solo con las preguntas generales. Elige tu área para añadir preguntas técnicas.' });
    const porCategoria = ui.banco.categorias.map((c) => ({ c, ps: d.generales.filter((p) => p.categoria === c.id) })).filter((g) => g.ps.length);
    const generales = el('details', { class: 'si-grupo' },
        el('summary', { text: `Preguntas generales (${d.generales.length})` }),
        porCategoria.map((g) => el('div', {}, el('p', { class: 'ea-sub', text: g.c.nombre }), el('div', { class: 'si-notas' }, g.ps.map((p, i) => notaPregunta(p, i, '', g.c.color))))));

    $('#siApp').replaceChildren(
        caja('Tu área',
            el('p', { text: 'Elige tu familia profesional y, si quieres, tu carrera. Puedes cambiarla cuando quieras: solo decide qué preguntas técnicas te pueden salir.' }),
            el('div', { class: 'ea-idea' }, el('label', { for: 'siFamilia', text: 'Familia profesional' }), selFam),
            el('div', { class: 'ea-idea' }, el('label', { for: 'siCarrera', text: 'Carrera (opcional)' }), selCar),
            msg),
        caja('Banco de preguntas de tu área',
            el('p', { text: `Tu sesión toma algunas de estas ${d.generales.length + d.tecnicas.length} preguntas (${d.generales.length} generales${ui.area.familia ? ` y ${d.tecnicas.length} técnicas` : ''}), así que quizá no salga la que más te interesa.` }),
            el('p', { class: 'ea-nota', text: 'Toca cualquiera para ver cómo responderla, con ejemplos, y practicarla sola cuando quieras.' }),
            d.tecnicas.length ? el('p', { class: 'ea-sub', text: 'De tu área' }) : null,
            tecnicas, generales),
        cajaSesiones(d));
}

const hayIdeas = () => ui.banco.preguntas.some((p) => ui.datos.leerIdeas(p.id).length > 0);

function cajaSesiones(d) {
    const sin = el('input', { type: 'checkbox', id: 'siSinIdeas' });
    sin.checked = ui.sinIdeas;
    sin.addEventListener('change', () => { ui.sinIdeas = sin.checked; });
    const tarjeta = (def) => {
        const n = def.id === 'primera' ? Math.min(TAM_SESION, d.generales.length) : Math.min(TAM_SESION, d.generales.length + d.tecnicas.length);
        const b = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${NARANJA}`, text: 'Empezar', disabled: n < 1 });
        b.addEventListener('click', () => empezar(def.id, d));
        return el('div', { class: 'si-sesion' }, el('div', {}, el('b', { text: def.nombre }), el('p', { text: def.descripcion }), el('span', { class: 'si-etq', text: def.id === 'primera' ? `${n} ${n === 1 ? 'pregunta' : 'preguntas'}: una por tema, de las ${d.generales.length} generales` : `${n} ${n === 1 ? 'pregunta' : 'preguntas'} al azar de las ${d.generales.length + d.tecnicas.length} de tu banco` })), b);
    };
    return caja('Elige una sesión',
        el('p', { text: `Cada sesión toma hasta ${TAM_SESION} preguntas de tu banco, sin repetir. En cada una respondes (hablando o escribiendo), practicas las repreguntas y revisas cómo te sentiste.` }),
        Object.values(SESIONES).map(tarjeta),
        hayIdeas() ? el('div', {}, el('div', { class: 'ea-fila ea-ocultas' }, sin, el('label', { for: 'siSinIdeas', text: 'Practicar sin mirar mis ideas clave' })), el('p', { class: 'ea-nota', text: 'Tus ideas clave son las que guardas en «Aprende a responder». Si marcas esto, no se te muestran durante la sesión, como en una entrevista real.' })) : null);
}

function empezar(tipo, d) {
    const preguntas = armarSesion(tipo, d);
    if (!preguntas.length) return;
    ui.sesion = { tipo, preguntas, i: 0, resultados: new Map() };
    pintarSesion();
}

const colorDe = (p) => ((ui.banco.categorias.find((c) => c.id === p.categoria)) || { color: NARANJA }).color;

function pintarSesion() {
    const s = ui.sesion;
    if (!s) { pintarMenu(); return; }
    if (s.i >= s.preguntas.length) { pintarResultado(); return; }
    const p = s.preguntas[s.i];
    const ultima = s.i === s.preguntas.length - 1;
    const pieza = crearPiezaPractica({
        pregunta: p, ficha: p.ficha, color: colorDe(p), datos: ui.datos, contexto: 'sesion',
        ideas: () => (ui.sinIdeas ? null : ui.datos.leerIdeas(p.id)),
        etiquetaSalir: 'Salir de la sesión',
        alVolver: () => { ui.sesion = null; pintarMenu(); arriba(); },
        alTerminar: (r) => { s.resultados.set(p.id, r); },
        siguiente: { texto: ultima ? 'Ver resultado' : 'Siguiente pregunta', alSiguiente: () => { s.i += 1; pintarSesion(); arriba(); } },
    });
    const pasar = el('button', { type: 'button', class: 'ea-btn', text: ultima ? 'Terminar sin practicar esta' : 'Pasar a la siguiente sin practicar' });
    pasar.addEventListener('click', () => { s.i += 1; pintarSesion(); arriba(); });
    pieza.iniciar();
    $('#siApp').replaceChildren(
        el('p', { class: 'si-progreso', text: `${SESIONES[s.tipo].nombre} · pregunta ${s.i + 1} de ${s.preguntas.length}` }),
        pieza.nodo,
        el('div', { class: 'ea-fila' }, pasar),
        el('p', { class: 'ea-nota', text: 'Si recargas la página, la sesión se reinicia. Lo que ya terminaste queda guardado en tu cuenta.' }));
}

function pintarResultado() {
    const s = ui.sesion;
    const hechas = s.preguntas.filter((p) => s.resultados.has(p.id));
    const filas = s.preguntas.map((p) => {
        const r = s.resultados.get(p.id);
        let detalle = 'No la practicaste en esta sesión.';
        if (r) {
            const partes = ['Practicada'];
            if (r.respondidas || r.saltadas) partes.push(`repreguntas: ${r.respondidas} respondida(s), ${r.saltadas} saltada(s)`);
            partes.push(r.criterios != null ? `autorrevisión: ${r.criterios} punto(s) marcados` : 'sin autorrevisión');
            detalle = partes.join(' · ');
        }
        return el('li', {}, el('b', { text: p.pregunta }), el('span', { class: 'si-etq', text: detalle }));
    });
    const repasar = s.preguntas.filter((p) => ui.datos.leerPractica(p.id).quieroRepasarla);
    const otra = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${NARANJA}`, text: 'Elegir otra sesión' });
    otra.addEventListener('click', () => { ui.sesion = null; pintarMenu(); arriba(); });
    const aprende = el('a', { class: 'ea-btn', href: 'entrevista-aprende.html', text: 'Ir a Aprende a responder' });
    $('#siApp').replaceChildren(
        caja(hechas.length ? 'Terminaste la sesión' : 'Sesión terminada',
            el('p', { text: hechas.length ? `Practicaste ${hechas.length} de ${s.preguntas.length} preguntas.` : 'No practicaste ninguna pregunta esta vez. Cuando quieras, vuelve a intentarlo.' }),
            el('ul', { class: 'si-lista' }, filas),
            el('p', { class: 'ea-nota', text: 'Esto es solo tu percepción: no hay notas ni respuestas correctas.' })),
        repasar.length ? caja('Para repasar', el('ul', {}, repasar.map((p) => el('li', { text: p.pregunta })))) : null,
        el('div', { class: 'ea-fila' }, otra, aprende));
    arriba();
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    const [banco, catalogo] = await Promise.all([obtenerBanco(), obtenerCatalogo()]);
    ui.banco = banco;
    ui.catalogo = catalogoEfectivo(banco.preguntas, catalogo);
    ui.datos = abrirDatosEntrevista(SigaEstado, avisar);
    ui.area = ui.datos.leerArea();
    // Un área guardada que ya no existe en el catálogo (familia o carrera retirada) se descarta en pantalla, sin borrar nada.
    if (ui.area.familia && !ui.catalogo.familias.some((f) => f.id === ui.area.familia)) ui.area = limpiarArea({});
    if (ui.area.carrera && !carrerasDeFamilia(ui.catalogo, ui.area.familia).some((c) => c.id === ui.area.carrera)) ui.area = { familia: ui.area.familia, carrera: '' };
    pintarMenu();
}
iniciar();
