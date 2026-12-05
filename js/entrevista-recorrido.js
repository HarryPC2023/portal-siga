// js/entrevista-recorrido.js — Barra «Antes · paso X de 8» de las secciones del recorrido «Antes» de Prepárate para tu Entrevista.
//
// Una sola pieza para todas las pantallas: arriba muestra dónde estás y cómo volver a «Antes»; abajo, los botones «paso anterior / siguiente».
// Se pone sola según el nombre de la página (no hay que tocar el contenido de cada sección). Nada se guarda.
// Para sumar un paso nuevo (las dos simulaciones): ponle su página en PASOS (campo pagina) y listo.
// OJO: no usa <nav> a propósito: landing.css da estilo a cualquier <nav> y deformaría la barra.
const PASOS = [
    { n: 1, pagina: 'oportunidad', titulo: 'Evalúa una oportunidad', color: '#DC2626' },
    { n: 2, pagina: 'investiga', titulo: 'Investiga antes de postular', color: '#2563EB' },
    { n: 3, pagina: 'filtros', titulo: 'Tu CV y los filtros digitales', color: '#CA8A04' },
    { n: 4, pagina: 'historias', titulo: 'Mis historias', color: '#0891B2' },
    { n: 5, pagina: 'aprende', titulo: 'Aprende a responder', color: '#8B5CF6' },
    { n: 6, pagina: 'simula', titulo: 'Practica con preguntas', color: '#EA580C' },
    { n: 7, pagina: null, titulo: 'Simulación con entrevistador', color: '#DB2777' },   // aún no construida
    { n: 8, pagina: null, titulo: 'Simulación con IA', color: '#0D9488' },               // aún no construida
];
const VOLVER = 'entrevista.html#antes';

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

const paginaActual = () => { const m = location.pathname.match(/entrevista-([a-z]+)(?:\.html)?\/?$/); return m ? m[1] : ''; };
const href = (p) => 'entrevista-' + p.pagina + '.html';

function boton(p, flecha, atras) {
    return el('a', { class: 'er-paso', style: '--c:' + p.color, href: href(p) },
        el('small', { text: atras ? 'Paso anterior' : 'Paso siguiente' }), el('b', { text: (atras ? '← ' : '') + p.n + '. ' + p.titulo + (atras ? '' : ' →') }));
}

function iniciar() {
    const main = document.querySelector('main');
    const actual = PASOS.find((p) => p.pagina && p.pagina === paginaActual());
    if (!main || !actual) return;
    const i = PASOS.indexOf(actual);
    const ant = PASOS[i - 1] && PASOS[i - 1].pagina ? PASOS[i - 1] : null;
    const sig = PASOS[i + 1] && PASOS[i + 1].pagina ? PASOS[i + 1] : null;

    // El enlace «← Prepárate para tu Entrevista» de cada página queda sobrando: la barra ya trae «Volver a Antes».
    const viejo = main.querySelector('a[href="entrevista.html"]');
    if (viejo && main.contains(viejo) && viejo.parentElement === main) viejo.hidden = true;

    const segmentos = el('div', { class: 'er-pts', 'aria-hidden': 'true' }, PASOS.map((p) => el('span', { class: 'er-pt' + (p.n < actual.n ? ' er-ok' : '') + (p.n === actual.n ? ' er-hoy' : '') })));
    const barra = el('div', { class: 'er', role: 'navigation', 'aria-label': 'Recorrido de Antes' },
        el('div', { class: 'er-donde' }, el('span', {}, 'Antes · ', el('b', { text: 'paso ' + actual.n + ' de ' + PASOS.length }), ' — ' + actual.titulo), segmentos),
        el('a', { class: 'er-volver', href: VOLVER, text: '↑ Volver a Antes' }));
    main.prepend(barra);

    if (ant || sig) main.append(el('div', { class: 'er-pie' }, ant ? boton(ant, '←', true) : el('span'), sig ? boton(sig, '→', false) : el('span')));
}

iniciar();
