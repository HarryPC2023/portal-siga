// js/entrevista-simula.js — «Simula una entrevista»: pantalla del alumno.
//
// Paso 1 (este archivo, por ahora): elegir tu área (familia y carrera opcional) y ver qué preguntas te pueden salir.
// Las sesiones (Sorpréndeme, Primera práctica) y su recorrido con la pieza de práctica llegan en los siguientes pasos.
// Toda la lógica de «qué preguntas le tocan a quién» vive en entrevista-simula-nucleo.js (sin pantalla, probada aparte).
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, obtenerCatalogo } from './entrevista-contenido.js?v=1';
import { abrirDatosEntrevista } from './entrevista-practica.js?v=1';
import { disponibles, catalogoEfectivo, carrerasDeFamilia, limpiarArea } from './entrevista-simula-nucleo.js?v=1';

const $ = (s) => document.querySelector(s);
const ui = { banco: null, catalogo: null, datos: null, area: { familia: '', carrera: '' } };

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

function pintar() {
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
        pintar();
        const m = $('#siMsg'); if (m) m.textContent = r.ok ? 'Guardado en tu cuenta.' : 'No se pudo guardar. Inténtalo de nuevo.';
    };
    selFam.addEventListener('change', () => guardar({ familia: selFam.value, carrera: '' }));
    selCar.addEventListener('change', () => guardar({ familia: ui.area.familia, carrera: selCar.value }));
    msg.id = 'siMsg';

    const d = disponibles(ui.banco.preguntas, ui.area, cat);
    const lista = d.tecnicas.length
        ? el('ul', { class: 'si-lista' }, d.tecnicas.map((t) => el('li', {}, el('b', { text: t.pregunta.pregunta }), t.etiqueta ? el('span', { class: 'si-etq', text: t.etiqueta }) : null)))
        : el('p', { class: 'ea-nota', text: ui.area.familia ? 'Por ahora no hay preguntas técnicas publicadas para esta área. Seguirán saliendo las generales y se irán sumando más.' : 'Sin área elegida, practicas solo con las preguntas generales. Elige tu área para añadir preguntas técnicas.' });

    $('#siApp').replaceChildren(
        caja('Tu área',
            el('p', { text: 'Elige tu familia profesional y, si quieres, tu carrera. Puedes cambiarla cuando quieras: solo decide qué preguntas técnicas te pueden salir.' }),
            el('div', { class: 'ea-idea' }, el('label', { for: 'siFamilia', text: 'Familia profesional' }), selFam),
            el('div', { class: 'ea-idea' }, el('label', { for: 'siCarrera', text: 'Carrera (opcional)' }), selCar),
            msg),
        caja('Preguntas que te pueden salir',
            el('p', { text: `${d.generales.length} generales${ui.area.familia ? ` y ${d.tecnicas.length} técnicas de tu área` : ''}.` }),
            lista),
        caja('Sesiones', el('p', { class: 'ea-nota', text: 'Las sesiones de práctica (Sorpréndeme y Primera práctica) se activan en el siguiente paso.' })));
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
    pintar();
}
iniciar();
