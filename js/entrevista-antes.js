// js/entrevista-antes.js — «Antes, durante y después»: las tres etapas.
//
// Todo el texto sale de entrevista-antes-contenido.js. Aquí solo se dibuja. Esta pantalla NO guarda nada del alumno: las casillas de las listas son temporales
// y lo que se abre en «Después» vive solo en pantalla. «Investiga antes de postular» y «Evalúa una oportunidad» ahora tienen su propia pantalla.
// El texto se pone siempre como texto (nunca como HTML); los enlaces externos se muestran solo si son https de gob.pe.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { ETAPAS, PREPARAR, DURANTE, SITUACIONES, ANTES_DE_ENTRAR, ENCABEZADOS, DESPUES, etapaDeAncla } from './entrevista-antes-contenido.js?v=8';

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

// Iconos de línea para las situaciones (más sobrios que un emoji). Si «icono» no está aquí, se muestra tal cual (emoji).
const ICONOS_SVG = {
    pulso: [['path', { d: 'M22 12h-4l-3 9L9 3l-3 9H2' }]],
    libro: [['path', { d: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z' }], ['path', { d: 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z' }]],
    maletin: [['rect', { x: 2, y: 7, width: 20, height: 14, rx: 2 }], ['path', { d: 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' }]],
    reloj: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
    wifi: [['path', { d: 'M5 12.55a11 11 0 0 1 14.08 0' }], ['path', { d: 'M1.42 9a16 16 0 0 1 21.16 0' }], ['path', { d: 'M8.53 16.11a6 6 0 0 1 6.95 0' }], ['path', { d: 'M12 20h.01' }]],
};
function iconoSit(nombre) {
    const partes = ICONOS_SVG[nombre];
    if (!partes) return document.createTextNode(nombre || '');
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
    partes.forEach(([tag, attrs]) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v))); svg.append(n); });
    return svg;
}

// Situaciones: lista corta a la izquierda; a la derecha se ve solo la situación elegida (qué hacer y qué decir).
function pintarSituaciones() {
    const T = SITUACIONES.tarjetas;
    const detalle = el('div', { class: 'ee-sit-det', 'aria-live': 'polite' });
    const botones = T.map((c, i) => {
        const b = el('button', { type: 'button', class: 'ee-sit-b ee-c' + c.color, id: 'e-' + c.id, 'data-sit': String(i), 'aria-pressed': 'false' },
            el('span', { class: 'ee-sit-ic', 'aria-hidden': 'true' }, iconoSit(c.icono)), el('span', { text: c.titulo }));
        b.addEventListener('click', () => mostrar(i));
        return b;
    });
    function mostrar(i) {
        const c = T[i];
        botones.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        detalle.className = 'ee-sit-det ee-c' + c.color;
        let copiar = null;
        if (c.frase) {
            copiar = el('button', { type: 'button', class: 'ee-btn', text: 'Copiar frase' });
            copiar.addEventListener('click', async () => {
                try { await navigator.clipboard.writeText(c.frase); copiar.textContent = '¡Copiada!'; } catch { copiar.textContent = 'No se pudo copiar'; }
                setTimeout(() => { copiar.textContent = 'Copiar frase'; }, 1400);
            });
        }
        detalle.replaceChildren(
            el('h3', { class: 'ee-sit-tit' }, el('span', { class: 'ee-sit-tic', 'aria-hidden': 'true' }, iconoSit(c.icono)), el('span', { text: c.titulo })),
            el('div', { class: 'ee-sit-cuerpo' },
                c.texto ? el('p', { class: 'ee-texto', text: c.texto }) : null,
                c.puntos ? el('ul', { class: 'ee-lista-puntos' }, c.puntos.map((t) => el('li', { text: t }))) : null,
                c.frase ? el('div', { class: 'ee-globo' }, el('p', { class: 'ee-frase' }, '«' + c.frase + '»')) : null,
                copiar ? el('div', { class: 'ee-acciones' }, copiar) : null,
                c.nota ? el('p', { class: 'ee-nota ee-nota-fila', text: c.nota }) : null));
    }
    mostrar(0);
    return seccion('eeSitT', SITUACIONES.titulo, SITUACIONES.intro,
        el('div', { class: 'ee-sit' }, el('div', { class: 'ee-sit-lista' }, botones), detalle));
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
            el('div', { class: 'ee-sp-pqs' }, s.pausa.preguntas.map((x, k) => el('button', { type: 'button', class: 'ee-sp-pq', 'data-pq': String(k), 'aria-pressed': 'false', text: x.q }))),
            el('div', { class: 'ee-sp-pq-resp', 'aria-live': 'polite' }));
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
    let pq = null;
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
        const dd = duda != null ? s.dudas[duda] : null;
        r.replaceChildren(...(dd ? [el('div', { class: 'ee-sp-resp' }, el('b', { text: dd.v }), ' ' + dd.d),
            ...(dd.e ? [el('div', { class: 'ee-sp-ej' }, el('span', { class: 'ee-sp-ej-r', text: dd.e.r }), el('p', {}, conCampos(dd.e.x)))] : [])] : []));
    }
    // Tocar una pregunta de la pausa: se marca y aparece una orientación corta (no se guarda nada).
    function mostrarPausa() {
        const s = D.sobres[abierto];
        zona.querySelectorAll('.ee-sp-pq').forEach((b, k) => b.setAttribute('aria-pressed', String(pq === k)));
        const r = zona.querySelector('.ee-sp-pq-resp');
        if (r) r.replaceChildren(...(pq != null ? [el('p', { text: s.pausa.preguntas[pq].r })] : []));
    }
    cont.addEventListener('click', (ev) => {
        const sob = ev.target.closest('[data-sobre]');
        const du = ev.target.closest('[data-duda]');
        const pa = ev.target.closest('[data-pq]');
        if (sob) {
            const k = Number(sob.dataset.sobre);
            abierto = abierto === k ? null : k; duda = null; pq = null;
            mostrarPanel();
        } else if (du) {
            const j = Number(du.dataset.duda);
            duda = duda === j ? null : j;
            mostrarDuda();
        } else if (pa) {
            const k = Number(pa.dataset.pq);
            pq = pq === k ? null : k;
            mostrarPausa();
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
            if (n.dataset && n.dataset.sit !== undefined) n.click();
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
