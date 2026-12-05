// js/entrevista-investiga.js — La guía «Investiga antes de postular» como tablero: los 4 pasos a la vista, sin menú ni clics.
// Todo el texto sale de entrevista-antes-contenido.js (GUIA_INVESTIGA). Esta pantalla no guarda nada del alumno. El texto se pone siempre como texto.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { GUIA_INVESTIGA } from './entrevista-antes-contenido.js?v=2';
import { $, el } from './entrevista-formatos.js?v=1';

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

// Una tarjeta del tablero. La primera es ancha: las preguntas a la izquierda y lo que ayuda a distinguir (nombres y ejemplo) a la derecha.
function tarjeta(b, i, ancha) {
    const cuerpo = ancha
        ? el('div', { class: 'ev-tdos' },
            el('div', {}, b.partes.filter((p) => p.tipo === 'preguntas').map(parte)),
            el('div', {}, b.partes.filter((p) => p.tipo !== 'preguntas').map(parte)))
        : b.partes.map(parte);
    return el('article', { class: 'ev-tcard ev-c' + b.color + (ancha ? ' ev-tancha' : ''), id: 'g-' + b.id },
        el('div', { class: 'ev-cab' }, el('span', { class: 'ev-num', text: String(i + 1) }), el('h2', { text: b.titulo })),
        cuerpo,
        b.donde ? el('p', { class: 'ee-texto' }, el('b', { text: 'Dónde mirar: ' }), b.donde) : null,
        b.nota ? el('p', { class: 'ee-nota', text: b.nota }) : null,
        b.irA ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.irA.href, text: b.irA.texto })) : null,
        b.sirve ? el('p', { class: 'ee-sirve' }, el('b', { text: 'Te sirve para responder: ' }), '«' + b.sirve + '»') : null,
        b.enlace ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.enlace.href, text: b.enlace.texto })) : null);
}

// Tablero: todo a la vista, sin menú ni clics. El paso 1 (el más largo) arriba, a todo el ancho; los otros tres lado a lado.
function tablero() {
    const bloques = GUIA_INVESTIGA.bloques;
    return el('div', { class: 'ev-tablero' },
        tarjeta(bloques[0], 0, true),
        el('div', { class: 'ev-ttres' }, bloques.slice(1).map((b, i) => tarjeta(b, i + 1, false))));
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#evTitulo').textContent = GUIA_INVESTIGA.titulo;
    $('#evIntro').textContent = GUIA_INVESTIGA.intro;
    $('#evCarrusel').replaceChildren(tablero());
    $('#evRecuerda').replaceChildren(el('b', { text: 'Recuerda: ' }), GUIA_INVESTIGA.recuerda);
}

iniciar();
