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
    // Lado derecho: tarjeta de contacto, consejo y ayuda de LinkedIn juntos, para que la pantalla no quede tan larga.
    // Se reubican los nodos que ya arma pasoDatos() (conservan sus eventos); los campos quedan en pareja a la izquierda.
    const caja = pasoDatos();
    const lado = el('div', { class: 'dpp-lado' });
    lado.append(caja.querySelector('.dpc-tc'));
    // Ícono y título en la misma fila; el texto debajo, a todo el ancho de la tarjeta (sin hueco a la izquierda).
    lado.append(el('div', { class: 'dpp-consejo' },
        el('div', { class: 'dpp-consejo-cab' },
            el('span', { class: 'dpp-consejo-ic', 'aria-hidden': 'true', text: '💡' }),
            el('strong', { text: 'Consejo' })),
        el('p', { text: p.consejo })));
    // La ayuda de LinkedIn va debajo, en la columna derecha: así el panel de campos se alinea con el final del consejo.
    const ayuda = caja.querySelector('.dpc-ayuda-enlace');
    caja.append(lado);
    if (ayuda) caja.append(ayuda);
    return el('div', { class: 'dpp-datos' },
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: p.titulo }),
        el('p', { class: 'dpp-sub', text: p.porQue }),
        el('div', { class: 'dpp-listo', 'data-listo': '', hidden: true, role: 'status' }),
        caja,
        nav);
}
