// js/entrevista-antes.js — «Antes, durante y después»: las tres etapas.
//
// Todo el texto sale de entrevista-antes-contenido.js. Aquí solo se dibuja. Esta pantalla NO guarda nada del alumno: las casillas de las listas son temporales
// y lo que se toca en «Después» vive solo en pantalla. «Investiga antes de postular» y «Evalúa una oportunidad» ahora tienen su propia pantalla.
// El texto se pone siempre como texto (nunca como HTML); los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { ETAPAS, PREPARAR, DURANTE, SITUACIONES, CHECKLIST_VIRTUAL, REFLEXION, DIFICULTADES, DESPUES_PASOS, etapaDeAncla } from './entrevista-antes-contenido.js?v=2';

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
        panel.replaceChildren(pintarPreparar());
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
