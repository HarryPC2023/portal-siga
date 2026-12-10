// js/cv-pantalla-datos.js — Pantalla propia de «Datos básicos»: una pantalla completa y limpia, sin el contenedor del constructor ni la vista previa lateral.
// El director (cv-profesional.js) la dibuja en #dpPantalla en vez de #dpPanel. Aquí solo hay lo funcional de siempre
// («← Mis secciones», «Continuar con…», «Borrar todo», aviso de sección lista) con diseño nuevo; los campos vienen de pasoDatos().
import { el } from './cv-base.js?v=3';
import { pasoDatos } from './cv-secciones.js?v=2';
import { botonBorrarPaso } from './cv-borrado.js?v=1';

// p = paso de C.PASOS · alHub() vuelve a «Mis secciones» · alAbrir(id) abre la sección sugerida por «Continuar con…».
export function pantallaDatos(p, { alHub, alAbrir }) {
    const nav = el('div', { class: 'dpp-nav' },
        // «Continuar con…» es solo una sugerencia: su texto y destino los fija pintarContinuar() del director.
        el('button', { type: 'button', class: 'dpp-btn', 'data-continuar': '', onclick: (ev) => { const d = ev.currentTarget.dataset.destino; if (d) alAbrir(d); } }));
    nav.append(botonBorrarPaso(p, nav));
    return el('div', { class: 'dpp-datos' },
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: p.titulo }),
        el('p', { class: 'dpp-sub', text: p.porQue }),
        el('div', { class: 'dpp-listo', 'data-listo': '', hidden: true, role: 'status' }),
        pasoDatos(),
        el('div', { class: 'dpp-consejo' }, el('strong', { text: 'Consejo: ' }), p.consejo),
        nav);
}
