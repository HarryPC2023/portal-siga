// js/entrevista-oportunidad.js — «Evalúa una oportunidad»: las 7 preguntas como chips con su detalle, las señales de alerta como detector y cómo verificar una empresa.
// Todo el texto sale de entrevista-antes-contenido.js. Esta pantalla no guarda nada del alumno. El texto se pone siempre como texto;
// los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { GUIA_MTPE, GUIAS_EMPLEO, CONSULTA_RUC, PREGUNTAS, ALERTAS, VERIFICAR, textoTodasLasPreguntas } from './entrevista-antes-contenido.js?v=2';
import { $, el, botonCopiar, enlaceGobPe } from './entrevista-formatos.js?v=1';

const ICONO_ALERTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 22 20.5H2z" fill="#F97316" stroke="#C2410C" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#fff"/></svg>';
function iconoAlerta() { const t = document.createElement('template'); t.innerHTML = ICONO_ALERTA; return t.content.firstElementChild; }

let actual = 0;

function detalle(p, i) {
    return el('article', { class: 'ev-detalle ev-c' + p.color, id: 'q-' + p.id },
        el('h2', {}, el('span', { class: 'ev-num', text: String(i + 1) }), p.titulo),
        el('div', {},
            el('div', { class: 'ee-bloque' }, el('h3', { text: 'Qué preguntar' }), el('p', { text: p.que })),
            el('div', { class: 'ee-bloque', style: 'margin-top:16px' },
                el('h3', { text: 'Cómo preguntarlo' }),
                el('p', { class: 'ee-frase' }, '«' + p.como + '»'),
                botonCopiar(p.como, 'Copiar frase', 'ee-btn ee-copiar'))),
        el('div', {},
            el('div', { class: 'ee-bloque' }, el('h3', { text: 'Cuándo y a quién' }), el('p', { text: p.cuando })),
            p.aparte ? el('div', { class: 'ee-bloque', style: 'margin-top:16px' }, el('h3', { text: 'Consulta aparte' }), el('p', { text: p.aparte })) : null,
            el('div', { class: 'ee-bloque', style: 'margin-top:16px' },
                el('h3', { text: 'Si es una práctica: dónde leerlo en la guía del MTPE' }),
                el('ul', { class: 'ee-chips' }, p.donde.map((d) => el('li', { text: '«' + d + '»' }))))),
        p.nota ? el('p', { class: 'ee-nota', text: p.nota }) : null);
}

function pintarPreguntas() {
    const chips = el('div', { class: 'ev-chips', role: 'group', 'aria-label': 'Las 7 preguntas' });
    const panel = el('div', { id: 'evPanelPregunta' });
    const botones = PREGUNTAS.map((p, i) => {
        const b = el('button', { type: 'button', class: 'ev-chip ev-c' + p.color, 'aria-pressed': 'false', text: (i + 1) + ' · ' + p.titulo });
        b.addEventListener('click', () => elegir(i));
        return b;
    });
    chips.append(...botones);
    function elegir(i) {
        actual = i;
        botones.forEach((b, n) => { b.classList.toggle('ev-on', n === i); b.setAttribute('aria-pressed', String(n === i)); });
        panel.replaceChildren(detalle(PREGUNTAS[i], i));
    }
    const acciones = el('div', { class: 'ee-acciones' },
        botonCopiar(textoTodasLasPreguntas(), 'Copiar mis 7 preguntas', 'ee-btn ee-btn-lleno'),
        enlaceGobPe(GUIA_MTPE.pdf, 'Guía del MTPE para prácticas (PDF)', 'ee-btn'),
        enlaceGobPe(GUIA_MTPE.pagina, 'Página de la guía de prácticas', 'ee-btn'),
        enlaceGobPe(GUIAS_EMPLEO.url, GUIAS_EMPLEO.texto + ' (empleos)', 'ee-btn'));
    const seccion = el('section', { class: 'ee-guia', 'aria-labelledby': 'evPregT' },
        el('h2', { id: 'evPregT', text: 'Antes de aceptar una oportunidad: qué preguntar' }),
        el('p', { text: 'Una oportunidad también se elige, sea una práctica o un empleo. Estas 7 preguntas te ayudan a conocer las condiciones antes de decir que sí. SIGA no verifica ni interpreta normas ni contratos: te dice qué preguntar, cómo hacerlo y dónde leer más.' }),
        el('p', { text: 'Si es una práctica, las secciones que citamos son de la guía del MTPE «' + GUIA_MTPE.nombre + '» (' + GUIA_MTPE.fecha + '). Si es un empleo, el MTPE publica otras guías en su lista de materiales.' }),
        el('p', { class: 'ee-aclara', text: GUIA_MTPE.aclaracion }),
        acciones);
    elegir(0);
    return { nodo: el('div', {}, seccion, el('div', { class: 'ev-bloque' }, chips, panel)), elegir };
}

function pintarSenales() {
    let abierta = -1;
    const resp = el('div', { 'aria-live': 'polite' });
    const botones = ALERTAS.map((a, i) => {
        const b = el('button', { type: 'button', class: 'ev-senal', 'aria-pressed': 'false' }, el('b', {}, iconoAlerta(), el('span', { text: a.titulo, style: 'color:inherit;font-size:inherit;font-weight:inherit' })), el('span', { text: '¿Te está pasando esto?' }));
        b.addEventListener('click', () => {
            abierta = abierta === i ? -1 : i;
            botones.forEach((x, n) => { x.classList.toggle('ev-on', n === abierta); x.setAttribute('aria-pressed', String(n === abierta)); });
            resp.replaceChildren(abierta >= 0 ? el('div', { class: 'ev-resp' }, el('h3', { text: 'Qué hacer' }), el('p', { class: 'ee-texto', text: ALERTAS[abierta].texto })) : '');
        });
        return b;
    });
    return el('section', { class: 'ee-alerta ev-bloque', 'aria-labelledby': 'evAlertaT' },
        el('h2', { id: 'evAlertaT', text: 'Antes de continuar, presta atención a estas señales' }),
        el('p', { class: 'ee-intro-sec', text: 'Toca la señal que te esté pasando y te decimos qué hacer.' }),
        el('div', { class: 'ev-detector' }, botones), resp);
}

function pintarVerificar() {
    return el('section', { class: 'ee-verificar ev-bloque', id: 'verificar', 'aria-labelledby': 'evVerT' },
        el('h3', { id: 'evVerT', text: VERIFICAR.titulo }),
        el('p', { text: VERIFICAR.texto }),
        enlaceGobPe(CONSULTA_RUC.url, CONSULTA_RUC.texto, 'ee-btn'),
        el('p', { class: 'ee-nota', style: 'margin-top:12px; --c:#2563EB' }, el('b', { text: 'Importante: ' }), VERIFICAR.importante));
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    const p = pintarPreguntas();
    $('#evContenido').replaceChildren(p.nodo, pintarSenales(), pintarVerificar());
    const h = location.hash.slice(1);
    const i = PREGUNTAS.findIndex((q) => 'q-' + q.id === h);
    if (i >= 0) p.elegir(i);
    if (h === 'verificar') { const n = document.getElementById('verificar'); if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

iniciar();
