// js/entrevista-oportunidad.js — «Evalúa una oportunidad»: tres pasos con verbo — Verifica (la empresa), Detecta (señales de alerta) y Pregunta (las 7 preguntas).
// Todo el texto sale de entrevista-antes-contenido.js. Esta pantalla no guarda nada del alumno. El texto se pone siempre como texto;
// los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { GUIA_MTPE, GUIAS_EMPLEO, CONSULTA_RUC, SUNAFIL, PREGUNTAS, ALERTAS, VERIFICAR } from './entrevista-antes-contenido.js?v=2';
import { $, el, enlaceGobPe } from './entrevista-formatos.js?v=1';

const ICONO_ALERTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 22 20.5H2z" fill="#F97316" stroke="#C2410C" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#fff"/></svg>';
function iconoAlerta() { const t = document.createElement('template'); t.innerHTML = ICONO_ALERTA; return t.content.firstElementChild; }

// Los tres pasos. «id» es el ancla a la que baja cada tarjeta de arriba.
const PASOS = [
    { id: 'verificar', n: 1, verbo: 'Verifica', sub: '¿Quién es la empresa?', clase: 'evo-v' },
    { id: 'detecta', n: 2, verbo: 'Detecta', sub: 'Señales de alerta', clase: 'evo-d' },
    { id: 'pregunta', n: 3, verbo: 'Pregunta', sub: 'Las 7 preguntas antes de aceptar', clase: 'evo-p' },
];

function irA(id) {
    const n = document.getElementById(id);
    if (!n || !n.scrollIntoView) return;
    const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    n.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
}

function pintarPasos() {
    return el('div', { class: 'evo-pasos', role: 'group', 'aria-label': 'Los tres pasos' }, PASOS.map((p) => {
        const b = el('button', { type: 'button', class: 'evo-paso ' + p.clase },
            el('span', { class: 'evo-n', text: String(p.n) }),
            el('div', {}, el('b', { text: p.verbo }), el('span', { text: p.sub })));
        b.addEventListener('click', () => irA(p.id));
        return b;
    }));
}

function cabecera(n, titulo) {
    return el('div', { class: 'evo-cab' }, el('span', { class: 'evo-n', text: String(n) }), el('h2', { text: titulo }));
}

// 1 · Verifica
function pintarVerifica() {
    return el('article', { class: 'evo-caja evo-v', id: 'verificar' },
        cabecera(1, 'Verifica'),
        el('p', { text: VERIFICAR.texto }),
        enlaceGobPe(CONSULTA_RUC.url, CONSULTA_RUC.texto, 'ee-btn'),
        el('p', { class: 'evo-nota' }, el('b', { text: 'Importante: ' }), VERIFICAR.importante));
}

// 2 · Detecta: cada señal se abre sola, justo debajo, sin salir de la pantalla.
function pintarDetecta() {
    const lista = el('div', { class: 'evo-senales' });
    ALERTAS.forEach((a, i) => {
        const idRes = 'evoRes' + i;
        const flecha = el('i', { text: 'Ver qué hacer ↓' });
        const b = el('button', { type: 'button', class: 'evo-senal', 'aria-expanded': 'false', 'aria-controls': idRes },
            iconoAlerta(), el('b', { text: a.titulo }), flecha);
        const res = el('div', { class: 'evo-res', id: idRes, hidden: true }, el('b', { text: 'Qué hacer: ' }), a.texto);
        b.addEventListener('click', () => {
            const abierta = b.getAttribute('aria-expanded') === 'true';
            b.setAttribute('aria-expanded', String(!abierta));
            res.hidden = abierta;
            flecha.textContent = abierta ? 'Ver qué hacer ↓' : 'Cerrar ↑';
        });
        lista.append(b, res);
    });
    return el('article', { class: 'evo-caja evo-d', id: 'detecta' },
        cabecera(2, 'Detecta'),
        el('p', { text: 'Toca la señal que te esté pasando y te decimos qué hacer.' }),
        lista,
        el('div', { class: 'evo-ext' }, enlaceGobPe(SUNAFIL.url, SUNAFIL.texto, 'ee-btn')));
}

// 3 · Pregunta: a la izquierda las 7 preguntas como tarjetas de color; a la derecha la ficha de la elegida, en una sola columna.
function bloque(rotulo, ...contenido) {
    return el('div', { class: 'evo-blq' }, el('em', { text: rotulo }), ...contenido);
}

// Recuadro informativo de la pregunta (hoy solo «Documento y formalización»): rótulo en negrita + texto, y un botón a la fuente oficial.
function practica(d) {
    return el('div', { class: 'evo-prac' },
        el('b', { text: d.titulo }),
        el('ul', {}, d.puntos.map((pt) => el('li', {}, el('b', { text: pt.rotulo + ': ' }), pt.texto))),
        enlaceGobPe(d.enlace.href, d.enlace.texto, 'ee-btn'));
}

function detalle(p, i) {
    return el('article', { class: 'evo-det ev-c' + p.color, id: 'q-' + p.id },
        el('h3', {}, el('span', { class: 'evo-num', text: String(i + 1) }), p.titulo),
        bloque('Qué preguntar', el('p', { text: p.que })),
        bloque('Cómo preguntarlo', el('div', { class: 'evo-frase', text: '«' + p.como + '»' })),
        bloque('Cuándo y a quién', el('p', { text: p.cuando }),
            p.aparte ? el('small', {}, el('b', { text: 'Consulta aparte: ' }), p.aparte) : null),
        p.siEsPractica ? practica(p.siEsPractica) : null,
        el('div', { class: 'evo-pie' },
            el('b', { text: 'Si es una práctica, léelo en la guía del MTPE:' }),
            p.donde.map((d) => el('span', { class: 'evo-chip', text: '«' + d + '»' }))),
        p.nota ? el('p', { class: 'evo-nota', text: p.nota }) : null);
}

function pintarPregunta() {
    const lista = el('div', { class: 'evo-lista', role: 'group', 'aria-label': 'Las 7 preguntas' });
    const panel = el('div', { id: 'evoPanel', 'aria-live': 'polite' });
    const botones = PREGUNTAS.map((p, i) => {
        const b = el('button', { type: 'button', class: 'evo-qc ev-c' + p.color, 'aria-pressed': 'false' },
            el('span', { class: 'evo-n', text: String(i + 1) }), el('b', { text: p.titulo }));
        b.addEventListener('click', () => elegir(i));
        return b;
    });
    lista.append(...botones);
    function elegir(i) {
        botones.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        panel.replaceChildren(detalle(PREGUNTAS[i], i));
    }
    elegir(0);
    const seccion = el('section', { class: 'evo-pregunta', id: 'pregunta', 'aria-labelledby': 'evoPregT' },
        el('div', { class: 'evo-cab' }, el('span', { class: 'evo-n', text: '3' }), el('h2', { id: 'evoPregT', text: 'Pregunta' })),
        el('p', { class: 'evo-intro', text: 'Una oportunidad también se elige, sea una práctica o un empleo. Estas 7 preguntas te ayudan a conocer las condiciones antes de decir que sí. SIGA no verifica ni interpreta normas ni contratos: te dice qué preguntar, cómo hacerlo y dónde leer más.' }),
        el('div', { class: 'evo-tablero' }, lista, panel));
    return { nodo: seccion, elegir };
}

// Dónde leer más: material de consulta, al final y centrado.
function pintarMas() {
    return el('section', { class: 'evo-mas', 'aria-labelledby': 'evoMasT' },
        el('h2', { id: 'evoMasT', text: 'Dónde leer más' }),
        el('p', { text: 'Si es una práctica, las secciones que citamos son de la guía del MTPE «' + GUIA_MTPE.nombre + '» (' + GUIA_MTPE.fecha + '). Si es un empleo, el MTPE publica otras guías en su lista de materiales.' }),
        el('p', { class: 'evo-aclara', text: GUIA_MTPE.aclaracion }),
        el('div', { class: 'evo-mas-bt' },
            enlaceGobPe(GUIA_MTPE.pdf, 'Guía del MTPE para prácticas (PDF)', 'ee-btn'),
            enlaceGobPe(GUIA_MTPE.pagina, 'Página de la guía de prácticas', 'ee-btn'),
            enlaceGobPe(GUIAS_EMPLEO.url, GUIAS_EMPLEO.texto + ' (empleos)', 'ee-btn')));
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    const p = pintarPregunta();
    $('#evContenido').replaceChildren(
        pintarPasos(),
        el('div', { class: 'evo-fila' }, pintarVerifica(), pintarDetecta()),
        p.nodo,
        pintarMas());
    const h = location.hash.slice(1);
    const i = PREGUNTAS.findIndex((q) => 'q-' + q.id === h);
    if (i >= 0) { p.elegir(i); irA('pregunta'); }
    else if (h === 'verificar' || h === 'detecta' || h === 'pregunta') irA(h);
}

iniciar();
