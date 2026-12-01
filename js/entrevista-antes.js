// js/entrevista-antes.js — «Antes, durante y después»: tres etapas. Hoy solo «Antes» está lista (guía «qué preguntar» + señales de alerta).
//
// Todo el texto sale de entrevista-antes-contenido.js. Aquí solo se dibuja. No guarda nada del alumno ni usa la nube.
// El texto se pone siempre como texto (nunca como HTML); los enlaces se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { ETAPAS, ANTES_PRONTO, GUIA_MTPE, GUIAS_EMPLEO, CONSULTA_RUC, PREGUNTAS, ALERTAS, VERIFICAR, esEnlaceGobPe, textoTodasLasPreguntas } from './entrevista-antes-contenido.js?v=1';

const $ = (s) => document.querySelector(s);

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}

const ICONO_ALERTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 22 20.5H2z" fill="#F97316" stroke="#C2410C" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#fff"/></svg>';
function iconoAlerta() { const t = document.createElement('template'); t.innerHTML = ICONO_ALERTA; return t.content.firstElementChild; }

async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch { /* sigue con el método de respaldo */ }
    try {
        const t = document.createElement('textarea');
        t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        document.body.append(t); t.select();
        const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch { return false; }
}

function avisar(texto) { $('#eeMsg').textContent = texto; }

function botonCopiar(texto, etiqueta, clase) {
    const b = el('button', { type: 'button', class: clase, text: etiqueta });
    b.addEventListener('click', async () => {
        const ok = await copiar(texto);
        b.textContent = ok ? '¡Copiado!' : 'No se pudo copiar';
        avisar(ok ? 'Texto copiado.' : 'No se pudo copiar; selecciónalo y cópialo a mano.');
        clearTimeout(b._t);
        b._t = setTimeout(() => { b.textContent = etiqueta; avisar(''); }, 1800);
    });
    return b;
}

function enlace(url, texto, clase) {
    if (!esEnlaceGobPe(url)) return null;
    return el('a', { class: clase, href: url, target: '_blank', rel: 'noopener noreferrer', text: texto });
}

function pintarPregunta(p, i) {
    const izquierda = el('div', {},
        el('div', { class: 'ee-bloque' }, el('h3', { text: 'Qué preguntar' }), el('p', { text: p.que })),
        el('div', { class: 'ee-bloque', style: 'margin-top:16px' },
            el('h3', { text: 'Cómo preguntarlo' }),
            el('p', { class: 'ee-frase' }, '«' + p.como + '»'),
            botonCopiar(p.como, 'Copiar frase', 'ee-btn ee-copiar')));
    const derecha = el('div', {},
        el('div', { class: 'ee-bloque' }, el('h3', { text: 'Cuándo y a quién' }), el('p', { text: p.cuando })),
        p.aparte ? el('div', { class: 'ee-bloque', style: 'margin-top:16px' }, el('h3', { text: 'Consulta aparte' }), el('p', { text: p.aparte })) : null,
        el('div', { class: 'ee-bloque', style: 'margin-top:16px' },
            el('h3', { text: 'Si es una práctica: dónde leerlo en la guía del MTPE' }),
            el('ul', { class: 'ee-chips' }, p.donde.map((d) => el('li', { text: '«' + d + '»' })))));
    const d = el('details', { class: 'ee-q ee-c' + p.color, id: 'q-' + p.id },
        el('summary', {}, el('span', { class: 'ee-num', text: String(i + 1) }), el('span', { text: p.titulo }), el('span', { class: 'ee-flecha', 'aria-hidden': 'true' })),
        el('div', { class: 'ee-cuerpo' }, izquierda, derecha, p.nota ? el('p', { class: 'ee-nota', text: p.nota }) : null));
    if (i === 0) d.open = true;
    return d;
}

function pintarGuia() {
    const toggle = el('button', { type: 'button', class: 'ee-btn', text: 'Abrir todas' });
    toggle.addEventListener('click', () => {
        const items = [...document.querySelectorAll('.ee-q')];
        const abrir = items.some((d) => !d.open);
        items.forEach((d) => { d.open = abrir; });
        toggle.textContent = abrir ? 'Cerrar todas' : 'Abrir todas';
    });
    const acciones = el('div', { class: 'ee-acciones' },
        botonCopiar(textoTodasLasPreguntas(), 'Copiar mis 7 preguntas', 'ee-btn ee-btn-lleno'),
        enlace(GUIA_MTPE.pdf, 'Guía del MTPE para prácticas (PDF)', 'ee-btn'),
        enlace(GUIA_MTPE.pagina, 'Página de la guía de prácticas', 'ee-btn'),
        enlace(GUIAS_EMPLEO.url, GUIAS_EMPLEO.texto + ' (empleos)', 'ee-btn'),
        toggle);
    return el('section', { class: 'ee-guia', 'aria-labelledby': 'eeGuiaT' },
        el('h2', { id: 'eeGuiaT', text: 'Antes de aceptar una oportunidad: qué preguntar' }),
        el('p', { text: 'Una oportunidad también se elige, sea una práctica o un empleo. Estas 7 preguntas te ayudan a conocer las condiciones antes de decir que sí. SIGA no verifica ni interpreta normas ni contratos: te dice qué preguntar, cómo hacerlo y dónde leer más.' }),
        el('p', { text: 'Si es una práctica, las secciones que citamos son de la guía del MTPE «' + GUIA_MTPE.nombre + '» (' + GUIA_MTPE.fecha + '). Si es un empleo, el MTPE publica otras guías en su lista de materiales.' }),
        el('p', { class: 'ee-aclara', text: GUIA_MTPE.aclaracion }),
        acciones);
}

function pintarAlertas() {
    return el('section', { class: 'ee-alerta', 'aria-labelledby': 'eeAlertaT' },
        el('h2', { id: 'eeAlertaT', text: 'Antes de continuar, presta atención a estas señales' }),
        el('div', { class: 'ee-senales' }, ALERTAS.map((a) => el('article', { class: 'ee-senal' }, el('h3', {}, iconoAlerta(), el('span', { text: a.titulo })), el('p', { text: a.texto })))),
        el('div', { class: 'ee-verificar' },
            el('h3', { text: VERIFICAR.titulo }),
            el('p', { text: VERIFICAR.texto }),
            enlace(CONSULTA_RUC.url, CONSULTA_RUC.texto, 'ee-btn'),
            el('p', { class: 'ee-nota', style: 'margin-top:12px; --c:#2563EB' }, el('b', { text: 'Importante: ' }), VERIFICAR.importante)));
}

function pintarPronto(etapa) {
    const irAntes = el('button', { type: 'button', class: 'ee-btn', text: 'Ir a «Antes»' });
    irAntes.addEventListener('click', () => elegir('antes'));
    return el('section', { class: 'ee-pronto' },
        el('h2', { text: 'Esta etapa se está construyendo' }),
        el('p', { text: 'Aquí encontrarás:' }),
        el('ul', { class: 'ee-chips' }, etapa.pronto.map((t) => el('li', { text: t }))),
        el('p', { style: 'margin-top:14px', text: 'Mientras tanto, la etapa «Antes» ya está lista.' }),
        irAntes);
}

function pintarProximo() {
    return el('section', { class: 'ee-pronto ee-proximo' },
        el('p', { text: 'Próximamente en «Antes»:' }),
        el('ul', { class: 'ee-chips' }, ANTES_PRONTO.map((t) => el('li', { text: t }))));
}

function elegir(id, escribirHash = true) {
    const etapa = ETAPAS.find((e) => e.id === id) || ETAPAS[0];
    document.querySelectorAll('.ee-etapa').forEach((b) => {
        const on = b.dataset.etapa === etapa.id;
        b.classList.toggle('ee-etapa-on', on);
        b.setAttribute('aria-pressed', String(on));
    });
    const panel = $('#eePanel');
    if (etapa.lista) {
        panel.replaceChildren(pintarGuia(), el('div', { class: 'ee-lista' }, PREGUNTAS.map(pintarPregunta)), pintarAlertas(), pintarProximo());
    } else {
        panel.replaceChildren(pintarPronto(etapa));
    }
    if (escribirHash) { try { history.replaceState(null, '', '#' + etapa.id); } catch { /* sin historial: no pasa nada */ } }
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#eeEtapas').replaceChildren(...ETAPAS.map((e) => {
        const b = el('button', { type: 'button', class: 'ee-etapa', 'data-etapa': e.id, 'aria-pressed': 'false' }, e.nombre, e.lista ? null : el('i', { text: 'pronto' }));
        b.addEventListener('click', () => elegir(e.id));
        return b;
    }));
    window.addEventListener('hashchange', () => elegir(location.hash.slice(1), false));
    elegir(location.hash.slice(1), false);
}

iniciar();
