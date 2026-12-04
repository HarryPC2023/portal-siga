// js/entrevista-investiga.js — «Investiga la oferta»: la guía «Investiga antes de postular» con menú lateral y un solo panel a la vez.
// Todo el texto sale de entrevista-antes-contenido.js (GUIA_INVESTIGA). Esta pantalla no guarda nada del alumno. El texto se pone siempre como texto.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { GUIA_INVESTIGA, textoGuiaInvestiga } from './entrevista-antes-contenido.js?v=2';
import { $, el, botonCopiar } from './entrevista-formatos.js?v=1';

// Una parte de un bloque de la guía, en el orden que trae el contenido.
function parte(p) {
    if (p.tipo === 'preguntas') {
        return el('div', { class: 'ee-parte' },
            p.titulo ? el('h4', { class: 'ee-sub', text: p.titulo }) : null,
            el('ul', { class: 'ee-lista-puntos' }, p.items.map((t) => el('li', { text: t }))));
    }
    if (p.tipo === 'nombres') {
        return el('div', { class: 'ee-caja ee-nombres' },
            el('h4', { class: 'ee-sub', text: p.titulo }),
            el('ul', { class: 'ee-lista-puntos' }, p.items.map((n) => el('li', {}, el('b', { text: n.nombre + ': ' }), n.texto))));
    }
    if (p.tipo === 'ejemplo') {
        return el('p', { class: 'ee-ejemplo' }, el('span', { class: 'ee-rotulo', text: 'Ejemplo ficticio' }), ' ' + p.texto.replace(/^Ejemplo ficticio:\s*/, ''));
    }
    return el('p', { class: 'ee-texto', text: p.texto });
}

function tarjeta(b, i) {
    return el('article', { class: 'ev-card ev-panel ev-c' + b.color, id: 'g-' + b.id },
        el('div', { class: 'ev-cab' }, el('span', { class: 'ev-num', text: String(i + 1) }), el('h2', { text: b.titulo })),
        b.partes.map(parte),
        b.donde ? el('p', { class: 'ee-texto' }, el('b', { text: 'Dónde mirar: ' }), b.donde) : null,
        b.nota ? el('p', { class: 'ee-nota', text: b.nota }) : null,
        b.irA ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.irA.href, text: b.irA.texto })) : null,
        b.sirve ? el('p', { class: 'ee-sirve' }, el('b', { text: 'Te sirve para responder: ' }), '«' + b.sirve + '»') : null,
        b.enlace ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.enlace.href, text: b.enlace.texto })) : null);
}

function menuLateral() {
    const bloques = GUIA_INVESTIGA.bloques;
    let actual = 0;
    const panel = el('div', { class: 'ev-panelcont', 'aria-live': 'polite' });
    const botones = bloques.map((b, i) => {
        const x = el('button', { type: 'button', class: 'ev-item ev-c' + b.color, 'aria-pressed': 'false' }, el('span', { class: 'ev-num', text: String(i + 1) }), el('span', { text: b.titulo }));
        x.addEventListener('click', () => { elegir(i); });
        return x;
    });
    const ant = el('button', { type: 'button', class: 'ee-btn', text: '← Anterior' });
    const sig = el('button', { type: 'button', class: 'ee-btn', text: 'Siguiente →' });
    ant.addEventListener('click', () => elegir(actual - 1));
    sig.addEventListener('click', () => elegir(actual + 1));
    function elegir(i, escribirHash = true) {
        actual = Math.max(0, Math.min(bloques.length - 1, i));
        botones.forEach((x, n) => { x.classList.toggle('ev-on', n === actual); x.setAttribute('aria-pressed', String(n === actual)); });
        panel.replaceChildren(tarjeta(bloques[actual], actual), el('div', { class: 'ev-pie' }, ant, sig));
        ant.disabled = actual === 0; sig.disabled = actual === bloques.length - 1;
        if (escribirHash) { try { history.replaceState(null, '', '#g-' + bloques[actual].id); } catch { /* sin historial: no pasa nada */ } }
    }
    const h = location.hash.slice(1);
    const ini = bloques.findIndex((b) => 'g-' + b.id === h);
    elegir(ini >= 0 ? ini : 0, false);
    return el('div', { class: 'ev-lateral' }, el('nav', { class: 'ev-menu', 'aria-label': 'Pasos de la guía' }, botones), panel);
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#evTitulo').textContent = GUIA_INVESTIGA.titulo;
    $('#evIntro').textContent = GUIA_INVESTIGA.intro;
    $('#evAcciones').replaceChildren(botonCopiar(textoGuiaInvestiga(), 'Copiar la guía', 'ee-btn ee-btn-lleno'));
    $('#evCarrusel').replaceChildren(menuLateral());
    $('#evRecuerda').replaceChildren(el('b', { text: 'Recuerda: ' }), GUIA_INVESTIGA.recuerda);
}

iniciar();
