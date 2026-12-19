// js/cv-pantalla-datos.js — «Datos básicos» como pantalla propia (antes compartía pantalla con Formación).
// Los campos vienen de pasoDatos() (cv-secciones.js), igual que siempre; lo guardado en cv:datos no cambia.
import * as C from './desarrollo-contenido.js?v=15';
import { el, flushTodo } from './cv-base.js?v=5';
import { pasoDatos } from './cv-secciones.js?v=5';
import { botonBorrarPaso } from './cv-borrado.js?v=7';

export function pantallaDatos(p, { alHub, alAbrir }) {
    const caja = pasoDatos();
    const lado = el('div', { class: 'dpp-lado' });
    lado.append(caja.querySelector('.dpc-tc'));
    lado.append(el('div', { class: 'dpp-consejo' },
        el('div', { class: 'dpp-consejo-cab' }, el('span', { class: 'dpp-consejo-ic', 'aria-hidden': 'true', text: '💡' }), el('strong', { text: 'Consejo' })),
        el('p', { text: p.consejo })));
    const ayuda = caja.querySelector('.dpc-ayuda-enlace');
    caja.append(lado);
    if (ayuda) caja.append(ayuda);
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === 'datos') + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => alAbrir(sig.id) }));
    nav.append(botonBorrarPaso(p, nav));
    return el('div', { class: 'dpp-pantalla' },
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => { flushTodo(); alHub(); } }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: p.titulo }),
        el('p', { class: 'dpp-sub', text: p.porQue }),
        el('div', { class: 'dpp-listo', 'data-listo': '', hidden: true, role: 'status' }),
        el('div', { class: 'dpp-datos' }, caja), nav);
}
