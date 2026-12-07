// js/entrevista-antes.js — «Antes, durante y después»: las tres etapas.
//
// Todo el texto sale de entrevista-antes-contenido.js. Aquí solo se dibuja. Esta pantalla NO guarda nada del alumno: las casillas de las listas son temporales
// y lo que se abre en «Después» vive solo en pantalla. «Investiga antes de postular» y «Evalúa una oportunidad» ahora tienen su propia pantalla.
// El texto se pone siempre como texto (nunca como HTML); los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { ETAPAS, PREPARAR, DURANTE, SITUACIONES, ANTES_DE_ENTRAR, ENCABEZADOS, DESPUES, etapaDeAncla } from './entrevista-antes-contenido.js?v=5';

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
        c.frase ? el('div', { class: 'ee-bloque' }, el('p', { class: 'ee-frase' }, '«' + c.frase + '»')) : null,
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

// Situaciones: todo a la vista. A la izquierda lo que te pasa; a la derecha qué hacer y qué decir.
function pintarSituaciones() {
    const filas = SITUACIONES.tarjetas.map((c) => el('div', { class: 'ee-fila ee-c' + c.color, id: 'e-' + c.id },
        el('h3', { class: 'ee-fila-q' }, el('span', { class: 'ee-fila-ic', 'aria-hidden': 'true', text: c.icono || '' }), el('span', { text: c.titulo })),
        el('div', { class: 'ee-fila-a' },
            c.texto ? el('p', { class: 'ee-texto', text: c.texto }) : null,
            c.puntos ? el('ul', { class: 'ee-lista-puntos' }, c.puntos.map((t) => el('li', { text: t }))) : null,
            c.frase ? el('div', { class: 'ee-globo' }, el('p', { class: 'ee-frase' }, '«' + c.frase + '»')) : null,
            c.nota ? el('p', { class: 'ee-nota ee-nota-fila', text: c.nota }) : null)));
    return seccion('eeSitT', SITUACIONES.titulo, SITUACIONES.intro, el('div', { class: 'ee-filas' }, filas));
}

// «Antes de entrar»: solo para leer (sin casillas), con selector presencial / virtual.
function pintarAntesDeEntrar() {
    const A = ANTES_DE_ENTRAR;
    const zona = el('div', { class: 'ee-rec', 'aria-live': 'polite' });
    const botones = A.modalidades.map((m) => {
        const b = el('button', { type: 'button', class: 'ee-tog-b', 'aria-pressed': 'false', text: m.nombre });
        b.addEventListener('click', () => mostrar(m.id));
        return b;
    });
    function mostrar(id) {
        const m = A.modalidades.find((x) => x.id === id) || A.modalidades[0];
        botones.forEach((b, i) => { const on = A.modalidades[i].id === m.id; b.classList.toggle('ee-on', on); b.setAttribute('aria-pressed', String(on)); });
        zona.replaceChildren(...m.items.map((r, i) => el('div', { class: 'ee-rc ee-c' + ((i % 5) + 1) },
            el('span', { class: 'ee-rc-ic', 'aria-hidden': 'true', text: r.icono }),
            el('div', {}, el('b', { text: r.titulo }), el('span', { text: r.texto })))));
    }
    mostrar(A.modalidades[0].id);
    return seccion('eeEntrarT', A.titulo, A.intro, el('div', { class: 'ee-tog', role: 'group', 'aria-label': 'Modalidad de la entrevista' }, botones), zona);
}

function pintarDurante() {
    return [
        seccion('eeDurT', 'Paso a paso', 'El orden natural de una entrevista.', el('div', { class: 'ee-lista' }, DURANTE.map((c, i) => tarjetaEtapa(c, i, i === 0)))),
        pintarSituaciones(),
        pintarAntesDeEntrar(),
    ];
}

// «Después»: tres sobres que se abren en cualquier orden. SOLO LECTURA: no guarda nada y no enlaza a otras secciones.
// Lo que se abre vive solo en pantalla. Los textos entre [corchetes] se resaltan como campos por completar.
function conCampos(texto) {
    return String(texto).split(/(\[[^\]]+\])/).filter((t) => t !== '').map((t) => (/^\[[^\]]+\]$/.test(t) ? el('span', { class: 'ee-hu', text: t }) : t));
}

function sobreBoton(s, k, abierto) {
    return el('button', { type: 'button', class: 'ee-sobre ee-c' + s.color + (abierto ? ' ee-sobre-abierto' : ''), 'data-sobre': String(k), 'aria-expanded': String(abierto), 'aria-label': s.titulo + ' · ' + s.sub },
        el('span', { class: 'ee-sobre-fondo' }),
        el('span', { class: 'ee-sobre-carta', 'aria-hidden': 'true', text: s.carta }),
        el('span', { class: 'ee-sobre-tapa' }),
        el('span', { class: 'ee-sobre-frente' }, el('b', { text: s.titulo })),
        el('span', { class: 'ee-sobre-sello', 'aria-hidden': 'true' }));
}

function tarjetaSobre(color, titulo, ...contenido) {
    return el('article', { class: 'ee-sp-cd ee-c' + color }, el('h4', { text: titulo }), el('div', { class: 'ee-sp-cb' }, contenido));
}

function cajaFrase(texto) {
    return el('div', { class: 'ee-sp-frase' }, '«', conCampos(texto), '»');
}

function panelSobre(s) {
    const cab = el('div', { class: 'ee-sp-cab' }, el('h3', { text: s.titulo + ' · ' + s.sub }), el('p', { text: s.texto }));
    let medio;
    if (s.pausa) {
        const pausa = el('div', { class: 'ee-sp-pausa' },
            el('h3', { text: s.pausa.titulo }),
            el('p', { text: s.pausa.intro }),
            el('ul', {}, s.pausa.preguntas.map((t) => el('li', { text: t }))));
        medio = el('div', { class: 'ee-sp-dos' },
            el('div', {}, cab, pausa),
            el('div', { class: 'ee-sp-tarjetas ee-sp-pila' }, s.tarjetas.map((t) => tarjetaSobre(s.color, t.t, t.x))));
    } else if (s.casos) {
        medio = el('div', {}, cab,
            el('div', { class: 'ee-sp-tarjetas' }, s.casos.map((c) => tarjetaSobre(c.color, c.t,
                el('b', { text: c.p }),
                el('ul', {}, c.u.map((t) => el('li', { text: t }))),
                cajaFrase(c.frase)))));
    } else {
        medio = el('div', {}, cab,
            el('div', { class: 'ee-sp-tarjetas' }, s.tarjetas.map((t) => tarjetaSobre(s.color, t.t, t.x))),
            s.frase ? cajaFrase(s.frase) : null);
    }
    const chips = s.dudas.map((d, j) => el('button', { type: 'button', class: 'ee-sp-chip', 'data-duda': String(j), 'aria-pressed': 'false', text: d.q }));
    const respuesta = el('div', { class: 'ee-sp-resp-zona', 'aria-live': 'polite' },
        null);
    return el('div', { class: 'ee-sp-carta ee-c' + s.color }, medio,
        el('div', { class: 'ee-sp-dudas' }, el('h3', { text: 'Dudas frecuentes' }), el('div', { class: 'ee-sp-chips' }, chips), respuesta));
}

function pintarDespues() {
    const D = DESPUES;
    const cont = el('div', { class: 'ee-sp' });
    const sobres = el('div', { class: 'ee-sobres' }, D.sobres.map((s, k) => sobreBoton(s, k, false)));
    const zona = el('div', { class: 'ee-sp-zona' });
    cont.append(sobres, zona);
    let abierto = null;
    let duda = null;
    // Abrir o cerrar un sobre: solo cambian los sobres (así la tapa se anima) y el panel de abajo.
    function mostrarPanel() {
        sobres.querySelectorAll('.ee-sobre').forEach((b, k) => {
            b.classList.toggle('ee-sobre-abierto', abierto === k);
            b.setAttribute('aria-expanded', String(abierto === k));
        });
        zona.replaceChildren(abierto === null
            ? el('div', { class: 'ee-sp-vacio' }, el('b', { text: D.vacio.titulo }), el('br'), D.vacio.texto)
            : panelSobre(D.sobres[abierto]));
    }
    // Tocar una duda: NO se vuelve a dibujar el panel; solo se marca la pregunta y se cambia la respuesta.
    function mostrarDuda() {
        const s = D.sobres[abierto];
        zona.querySelectorAll('.ee-sp-chip').forEach((c, j) => c.setAttribute('aria-pressed', String(duda === j)));
        const r = zona.querySelector('.ee-sp-resp-zona');
        r.replaceChildren(...(duda != null ? [el('div', { class: 'ee-sp-resp' }, el('b', { text: s.dudas[duda].v }), ' ' + s.dudas[duda].d)] : []));
    }
    cont.addEventListener('click', (ev) => {
        const sob = ev.target.closest('[data-sobre]');
        const du = ev.target.closest('[data-duda]');
        if (sob) {
            const k = Number(sob.dataset.sobre);
            abierto = abierto === k ? null : k; duda = null;
            mostrarPanel();
        } else if (du) {
            const j = Number(du.dataset.duda);
            duda = duda === j ? null : j;
            mostrarDuda();
        }
    });
    mostrarPanel();
    return [el('section', { class: 'ee-seccion', 'aria-label': 'Después de la entrevista' }, cont)];
}

let etapaActual = null;

function elegir(id, escribirHash = true) {
    const etapa = ETAPAS.find((e) => e.id === id) || ETAPAS[0];
    const enc = ENCABEZADOS[etapa.id];
    $('#eePildora').textContent = enc.pildora; $('#eeTitulo').textContent = enc.titulo; $('#eeIntro').textContent = enc.intro;
    document.title = enc.titulo + ' - SIGA';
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
    window.addEventListener('hashchange', () => irAAncla(location.hash.slice(1)));
    irAAncla(location.hash.slice(1));
}

iniciar();
