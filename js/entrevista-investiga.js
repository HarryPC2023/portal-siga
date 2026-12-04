// js/entrevista-investiga.js — «Investiga la oferta»: la guía «Investiga antes de postular» como carrusel (una tarjeta grande a la vez).
// Todo el texto sale de entrevista-antes-contenido.js (GUIA_INVESTIGA). Esta pantalla no guarda nada del alumno. El texto se pone siempre como texto.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { GUIA_INVESTIGA, textoGuiaInvestiga } from './entrevista-antes-contenido.js?v=2';
import { $, el, botonCopiar, carrusel } from './entrevista-formatos.js?v=1';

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
    return el('article', { class: 'ev-card ev-c' + b.color, id: 'g-' + b.id },
        el('div', { class: 'ev-cab' }, el('span', { class: 'ev-num', text: String(i + 1) }), el('h2', { text: b.titulo })),
        b.partes.map(parte),
        b.donde ? el('p', { class: 'ee-texto' }, el('b', { text: 'Dónde mirar: ' }), b.donde) : null,
        b.nota ? el('p', { class: 'ee-nota', text: b.nota }) : null,
        b.irA ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.irA.href, text: b.irA.texto })) : null,
        b.sirve ? el('p', { class: 'ee-sirve' }, el('b', { text: 'Te sirve para responder: ' }), '«' + b.sirve + '»') : null,
        b.enlace ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.enlace.href, text: b.enlace.texto })) : null);
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#evTitulo').textContent = GUIA_INVESTIGA.titulo;
    $('#evIntro').textContent = GUIA_INVESTIGA.intro;
    $('#evAcciones').replaceChildren(botonCopiar(textoGuiaInvestiga(), 'Copiar la guía', 'ee-btn ee-btn-lleno'));
    $('#evCarrusel').replaceChildren(carrusel(GUIA_INVESTIGA.bloques.map(tarjeta), 'Pasos de la guía'));
    $('#evRecuerda').replaceChildren(el('b', { text: 'Recuerda: ' }), GUIA_INVESTIGA.recuerda);
}

iniciar();
