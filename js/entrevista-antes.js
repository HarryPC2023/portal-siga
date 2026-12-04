// js/entrevista-antes.js — «Antes, durante y después»: las tres etapas.
//
// Todo el texto sale de entrevista-antes-contenido.js. Aquí solo se dibuja. Esta pantalla NO guarda nada del alumno: la guía «Investiga antes de postular»
// es contenido permanente de SIGA, las casillas de las listas son temporales y lo que se toca en «Después» vive solo en pantalla.
// El texto se pone siempre como texto (nunca como HTML); los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { ETAPAS, GUIA_INVESTIGA, PREPARAR, DURANTE, SITUACIONES, CHECKLIST_VIRTUAL, REFLEXION, DIFICULTADES, DESPUES_PASOS, GUIA_MTPE, GUIAS_EMPLEO, CONSULTA_RUC, PREGUNTAS, ALERTAS, VERIFICAR, esEnlaceGobPe, textoTodasLasPreguntas, textoGuiaInvestiga, etapaDeAncla } from './entrevista-antes-contenido.js?v=1';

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
        el('div', { class: 'ee-verificar', id: 'eeVerificar' },
            el('h3', { text: VERIFICAR.titulo }),
            el('p', { text: VERIFICAR.texto }),
            enlace(CONSULTA_RUC.url, CONSULTA_RUC.texto, 'ee-btn'),
            el('p', { class: 'ee-nota', style: 'margin-top:12px; --c:#2563EB' }, el('b', { text: 'Importante: ' }), VERIFICAR.importante)));
}

// Tarjeta plegable de color (mismo molde que las 7 preguntas) con una sola columna.
function tarjetaEtapa(c, i, abierta) {
    const cuerpo = el('div', { class: 'ee-cuerpo ee-cuerpo-uno' },
        c.texto ? el('p', { class: 'ee-texto', text: c.texto }) : null,
        c.puntos ? el('ul', { class: 'ee-lista-puntos' }, c.puntos.map((t) => el('li', { text: t }))) : null,
        c.enlaces && c.texto2 == null ? el('div', { class: 'ee-acciones' }, c.enlaces.map((l) => el('a', { class: 'ee-btn', href: l.href, text: l.texto }))) : null,
        c.texto2 ? [el('div', { class: 'ee-acciones' }, c.enlaces.map((l) => {
            const a = el('a', { class: 'ee-btn', href: l.href, text: l.texto });
            if (l.etapa) a.addEventListener('click', (ev) => { ev.preventDefault(); elegir(l.etapa); window.scrollTo({ top: 0, behavior: 'smooth' }); });
            return a;
        })), el('p', { class: 'ee-texto', text: c.texto2 })] : null,
        c.frase ? el('div', { class: 'ee-bloque' }, el('p', { class: 'ee-frase' }, '«' + c.frase + '»'), botonCopiar(c.frase, 'Copiar frase', 'ee-btn ee-copiar')) : null,
        c.nota ? el('p', { class: 'ee-nota', text: c.nota }) : null);
    const d = el('details', { class: 'ee-q ee-c' + c.color, id: 'e-' + c.id },
        el('summary', {}, el('span', { class: 'ee-num', text: String(i + 1) }), el('span', { text: c.titulo }), el('span', { class: 'ee-flecha', 'aria-hidden': 'true' })),
        cuerpo);
    d.open = !!abierta;
    return d;
}

// Casillas TEMPORALES: viven solo en pantalla, con «Desmarcar todo». No se guardan como avance ni como historial.
function listaTemporal(titulo, items, nota, color = 4) {
    const marcas = [];
    const filas = items.map((it, i) => {
        const texto = typeof it === 'string' ? it : it.texto;
        const id = `chk-${color}-${titulo.length}-${i}`;
        const cb = el('input', { type: 'checkbox', id });
        marcas.push(cb);
        return el('li', { class: 'ee-chk' }, cb, el('label', { for: id, text: texto }),
            it.enlace ? el('a', { class: 'ee-chk-ir', href: it.enlace.href, text: it.enlace.texto + ' →' }) : null);
    });
    const limpiar = el('button', { type: 'button', class: 'ee-btn', text: 'Desmarcar todo' });
    limpiar.addEventListener('click', () => marcas.forEach((m) => { m.checked = false; }));
    return el('section', { class: 'ee-lista-temp ee-c' + color },
        el('h3', { text: titulo }),
        el('ul', { class: 'ee-checks' }, filas),
        el('div', { class: 'ee-acciones' }, limpiar),
        nota ? el('p', { class: 'ee-nota', text: nota }) : null);
}

function seccion(id, titulo, intro, ...hijos) {
    return el('section', { class: 'ee-seccion', 'aria-labelledby': id },
        el('h2', { id, class: 'ee-h2', text: titulo }),
        intro ? el('p', { class: 'ee-intro-sec', text: intro }) : null,
        ...hijos);
}

// Una parte de un bloque de la guía, en el orden que trae el contenido.
function parteGuia(p) {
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

// Un bloque de la guía «Investiga antes de postular»: plegable, el primero abierto. No guarda nada.
function tarjetaGuia(b, i) {
    const irA = b.irA ? el('button', { type: 'button', class: 'ee-btn', text: b.irA.texto }) : null;
    if (irA) irA.addEventListener('click', () => { const n = document.getElementById(b.irA.id); if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    const cuerpo = el('div', { class: 'ee-cuerpo ee-cuerpo-uno' },
        b.partes.map(parteGuia),
        b.donde ? el('p', { class: 'ee-texto' }, el('b', { text: 'Dónde mirar: ' }), b.donde) : null,
        b.nota ? el('p', { class: 'ee-nota', text: b.nota }) : null,
        irA ? el('div', { class: 'ee-acciones' }, irA) : null,
        b.sirve ? el('p', { class: 'ee-sirve' }, el('b', { text: 'Te sirve para responder: ' }), '«' + b.sirve + '»') : null,
        b.enlace ? el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: b.enlace.href, text: b.enlace.texto })) : null);
    const d = el('details', { class: 'ee-q ee-c' + b.color, id: 'g-' + b.id },
        el('summary', {}, el('span', { class: 'ee-num', text: String(i + 1) }), el('span', { text: b.titulo }), el('span', { class: 'ee-flecha', 'aria-hidden': 'true' })),
        cuerpo);
    d.open = i === 0;
    return d;
}

function pintarInvestiga() {
    return el('section', { class: 'ee-seccion', id: GUIA_INVESTIGA.id, 'aria-labelledby': 'eeInvT' },
        el('h2', { id: 'eeInvT', class: 'ee-h2', text: GUIA_INVESTIGA.titulo }),
        el('p', { class: 'ee-intro-sec', text: GUIA_INVESTIGA.intro }),
        el('div', { class: 'ee-acciones' }, botonCopiar(textoGuiaInvestiga(), 'Copiar la guía', 'ee-btn ee-btn-lleno')),
        el('div', { class: 'ee-lista' }, GUIA_INVESTIGA.bloques.map(tarjetaGuia)),
        el('p', { class: 'ee-nota ee-c1' }, el('b', { text: 'Recuerda: ' }), GUIA_INVESTIGA.recuerda));
}

function pintarPreparar() {
    return seccion('eePrepT', PREPARAR.titulo, PREPARAR.intro,
        el('div', { class: 'ee-tres' }, PREPARAR.momentos.map((m) => listaTemporal(m.titulo, m.items, null, m.color))));
}

function pintarSituaciones() {
    return seccion('eeSitT', SITUACIONES.titulo, SITUACIONES.intro,
        el('div', { class: 'ee-lista' }, SITUACIONES.tarjetas.map((c, i) => tarjetaEtapa(c, i, false))));
}

function pintarDurante() {
    return [
        seccion('eeDurT', 'Durante la entrevista', 'Cómo actuar mientras la entrevista ocurre, en persona o virtual.', el('div', { class: 'ee-lista' }, DURANTE.map((c, i) => tarjetaEtapa(c, i, i === 0)))),
        pintarSituaciones(),
        seccion('eeVirT', CHECKLIST_VIRTUAL.titulo, 'Si la entrevista es por videollamada, revisa esto antes de entrar.', listaTemporal(CHECKLIST_VIRTUAL.titulo, CHECKLIST_VIRTUAL.items, CHECKLIST_VIRTUAL.nota, 6)),
    ];
}

// «¿Qué me llevo de esta experiencia?»: NO guarda nada. Lo que se toca o se escribe vive solo en pantalla y desaparece al salir.
function pintarReflexion() {
    const R = REFLEXION;
    const salida = el('div', { class: 'ee-acc-lista', 'aria-live': 'polite' });
    const ops = DIFICULTADES.map((d) => {
        const b = el('button', { type: 'button', class: 'ee-op', 'aria-pressed': 'false', text: d.texto });
        b.addEventListener('click', () => {
            b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
            pintarAcciones();
        });
        return { d, b };
    });
    function pintarAcciones() {
        const elegidas = ops.filter(({ b }) => b.getAttribute('aria-pressed') === 'true');
        salida.replaceChildren(...elegidas.map(({ d }) => el('div', { class: 'ee-acc' },
            el('p', { class: 'ee-acc-t', text: d.texto }),
            el('div', { class: 'ee-acciones' }, d.acciones.map((a) => el('a', { class: 'ee-btn', href: a.href, text: a.texto }))))));
    }
    const con = el('section', { class: 'ee-caja ee-camino ee-c2', 'aria-labelledby': 'eeConT' },
        el('h3', { id: 'eeConT', text: R.con.titulo }),
        el('p', { class: 'ee-texto', text: R.con.pensar }),
        el('ul', { class: 'ee-lista-puntos' }, R.con.preguntas.map((t) => el('li', { text: t }))),
        el('p', { class: 'ee-texto', text: R.con.reconoce }),
        el('div', { class: 'ee-ops' }, ops.map(({ b }) => b)),
        salida,
        el('p', { class: 'ee-nota', text: R.con.sinSeleccion }),
        el('details', { class: 'ee-notalibre' },
            el('summary', { text: R.con.notaLibre }),
            el('p', { class: 'ee-texto', text: R.con.notaPista }),
            el('textarea', { rows: '3', maxlength: '600', 'aria-label': R.con.notaLibre })));
    const sin = el('section', { class: 'ee-caja ee-camino ee-c3', 'aria-labelledby': 'eeSinT' },
        el('h3', { id: 'eeSinT', text: R.sin.titulo }),
        el('p', { class: 'ee-texto', text: R.sin.intro }),
        el('p', { class: 'ee-texto' }, el('b', { text: R.sin.situacion })),
        el('p', { class: 'ee-frase' }, '«' + R.sin.pregunta + '»'),
        el('p', { class: 'ee-texto', text: R.sin.reflexiona }),
        el('p', { class: 'ee-nota', text: R.sin.apoyo }),
        el('p', { class: 'ee-texto', text: R.sin.primera }),
        el('p', { class: 'ee-texto', text: R.sin.duda }),
        el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn ee-btn-lleno', href: R.sin.enlace.href, text: R.sin.enlace.texto })));
    return seccion('eeRefT', R.titulo, R.intro, el('div', { class: 'ee-caminos' }, con, sin));
}

function pintarDespues() {
    return [
        pintarReflexion(),
        seccion('eePasosT', 'Si fue una entrevista real: pasos que pueden ayudarte', 'Cerrar bien una entrevista también es parte de prepararte para la siguiente.',
            el('div', { class: 'ee-lista' }, DESPUES_PASOS.map((c, i) => tarjetaEtapa(c, i, false)))),
    ];
}

function pintarFiltros() {
    return el('section', { class: 'ee-guia ee-filtros', 'aria-labelledby': 'eeFilT' },
        el('h2', { id: 'eeFilT', text: '¿Cómo superar los filtros digitales de selección?' }),
        el('p', { text: 'Aprende a presentar tu CV de forma clara y legible, con tus propias experiencias, sin inventar nada. Seis aprendizajes con ejemplos y una lista para revisar tu CV antes de postular.' }),
        el('div', { class: 'ee-acciones' }, el('a', { class: 'ee-btn', href: 'entrevista-filtros.html', text: 'Abrir la guía' })));
}

let etapaActual = null;

function elegir(id, escribirHash = true) {
    const etapa = ETAPAS.find((e) => e.id === id) || ETAPAS[0];
    document.querySelectorAll('.ee-etapa').forEach((b) => {
        const on = b.dataset.etapa === etapa.id;
        b.classList.toggle('ee-etapa-on', on);
        b.setAttribute('aria-pressed', String(on));
    });
    const panel = $('#eePanel');
    if (etapa.id === 'antes') {
        panel.replaceChildren(pintarInvestiga(), pintarPreparar(), pintarFiltros(), el('h2', { class: 'ee-h2 ee-h2-aparte', text: 'Cuando te ofrezcan la oportunidad' }), pintarGuia(), el('div', { class: 'ee-lista' }, PREGUNTAS.map(pintarPregunta)), pintarAlertas());
    } else if (etapa.id === 'durante') {
        panel.replaceChildren(...pintarDurante());
    } else {
        panel.replaceChildren(...pintarDespues());
    }
    etapaActual = etapa.id;
    if (escribirHash) { try { history.replaceState(null, '', '#' + etapa.id); } catch { /* sin historial: no pasa nada */ } }
}

// Un ancla puede ser una etapa («#durante») o una tarjeta dentro de una etapa («#investiga», «#e-sit-blanco»). Si ya estás en esa etapa,
// solo se baja hasta la tarjeta: así no se vuelve a dibujar la página ni se pierden las casillas temporales.
function irAAncla(h) {
    const etapa = etapaDeAncla(h);
    if (!etapa || etapa === h || etapa !== etapaActual) elegir(etapa || 'antes', false);
    if (etapa && etapa !== h) {
        const n = document.getElementById(h);
        if (n) {
            if (n.tagName === 'DETAILS') n.open = true;
            if (n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    $('#eeEtapas').replaceChildren(...ETAPAS.map((e) => {
        const b = el('button', { type: 'button', class: 'ee-etapa', 'data-etapa': e.id, 'aria-pressed': 'false' }, e.nombre);
        b.addEventListener('click', () => elegir(e.id));
        return b;
    }));
    window.addEventListener('hashchange', () => irAAncla(location.hash.slice(1)));
    irAAncla(location.hash.slice(1));
}

iniciar();
