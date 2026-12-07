// js/entrevista-agenda.js — Agenda de espiral de «Lista para los días previos».
//
// Solo dibuja: todo el texto sale de AGENDA (entrevista-antes-contenido.js). SOLO LECTURA: no guarda nada, no tiene casillas ni enlaces.
// El texto se pone siempre como texto (nunca como HTML). Los fragmentos entre [[dobles corchetes]] se resaltan con marcador.
// Estructura: la portada y 4 hojas. Cada hoja tiene dos caras: al pasarla se ve a la izquierda el título del tema y a la derecha lo que se recomienda.
// En celular solo cabe una página a la vez: cada tema se pasa en DOS caras (primero el título, el número y el ícono; luego lo que se recomienda).
import { AGENDA } from './entrevista-antes-contenido.js?v=10';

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

// «Confirma [[la modalidad]] y…» → texto con partes marcadas.
function conMarcas(texto, marca) {
    return String(texto).split(/(\[\[[^\]]+\]\])/).filter((t) => t !== '').map((t) => (/^\[\[[^\]]+\]\]$/.test(t)
        ? el('span', { class: 'mk', style: '--m:' + marca, text: t.slice(2, -2) })
        : t));
}

const CLIP = '<svg class="clip" viewBox="0 0 34 84" fill="none" stroke="#6B7FB0" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M24 8v52a9 9 0 0 1-18 0V14a6 6 0 0 1 12 0v44"/></svg>';

function conClip() {
    const t = document.createElement('template');
    t.innerHTML = CLIP;
    return t.content.firstChild;
}

// Lo que se recomienda en una hoja (cara derecha).
function textoDerecha(t) {
    const hijos = [];
    if (t.parrafos) t.parrafos.forEach((p) => hijos.push(el('p', {}, conMarcas(p, t.marca))));
    if (t.puntos) hijos.push(el('ul', {}, t.puntos.map((x) => el('li', { text: x }))));
    if (t.aparte) hijos.push(el('p', { class: 'aparte' }, el('b', { text: t.aparte.negrita + ' ' }), el('span', { class: 'mk', style: '--m:' + t.marca, text: t.aparte.marcado })));
    if (t.cierre) t.cierre.forEach((p) => hijos.push(el('p', {}, conMarcas(p, t.marca))));
    return el('div', { class: 'tx' + (t.chico ? ' chico' : '') }, el('div', { class: 't-m', text: t.titulo.join(' ') }), hijos);
}

function caraDerecha(t, extra = '') {
    return el('div', { class: 'cara papel der frente' + extra, style: '--c:var(--' + t.color + ')' }, textoDerecha(t));
}

function caraIzquierda(t, clases = 'cara atras papel izq') {
    const iconos = t.iconos.length > 1
        ? el('div', { class: 'icos', 'aria-hidden': 'true' }, t.iconos.map((i) => el('div', { class: 'ico', text: i })))
        : el('div', { class: 'ico', 'aria-hidden': 'true', text: t.iconos[0] });
    const h3 = el('h3', {});
    t.titulo.forEach((l, i) => { if (i) h3.append(document.createElement('br')); h3.append(l); });
    return el('div', { class: clases, style: '--c:var(--' + t.color + ')' },
        el('div', { class: 'cinta' }),
        el('div', { class: 'tit' }, el('div', { class: 'fila' }, el('div', { class: 'num', text: String(t.num) }), h3), el('span', { text: t.frase }), iconos));
}

export function pintarAgenda() {
    const T = AGENDA.temas;
    const N = T.length;
    const libro = el('div', { class: 'libro cerrado', role: 'group', 'aria-roledescription': 'agenda', 'aria-label': AGENDA.titulo });
    libro.append(el('div', { class: 'sombra' }));

    // Última página de la derecha (la del último tema): no se pasa.
    libro.append(el('div', { class: 'mitad base' }, caraDerecha(T[N - 1])));

    // Hojas: la 0 lleva la portada por delante; las demás, lo del tema anterior.
    T.forEach((t, k) => {
        const frente = k === 0
            ? el('div', { class: 'cara frente portada' }, el('div', {}, el('small', { text: AGENDA.portada.pre }), el('div', { class: 't' }, AGENDA.portada.titulo.flatMap((l, i) => (i ? [document.createElement('br'), l] : [l]))), el('span', { class: 'abrir', text: 'Abrir ›' })))
            : caraDerecha(T[k - 1]);
        if (k > 0) frente.prepend(conClip());
        libro.append(el('div', { class: 'hoja', 'data-k': String(k) }, frente, caraIzquierda(t)));
    });

    // Solo para celular: una hoja extra por tema con su cara de título (en pantalla grande va oculta).
    T.forEach((t, j) => libro.append(el('div', { class: 'hoja mob', 'data-m': String(j) }, caraIzquierda(t, 'cara frente papel izq'))));

    const anillas = el('div', { class: 'anillas', 'aria-hidden': 'true' });
    for (let i = 0; i < 18; i++) anillas.append(document.createElement('i'));
    libro.append(anillas);

    const btnAnt = el('button', { type: 'button', class: 'ag-btn', text: '← Hoja anterior' });
    const cnt = el('span', { class: 'ag-cnt', 'aria-live': 'polite', text: 'Cerrada' });
    const btnSig = el('button', { type: 'button', class: 'ag-btn', text: 'Abrir →' });
    const raiz = el('div', { class: 'ag' }, el('div', { class: 'ag-escena' }, libro), el('div', { class: 'ag-ctl' }, btnAnt, cnt, btnSig));

    const hojas = [...libro.querySelectorAll('.hoja:not(.mob)')];
    const hm = [];                       // orden en celular: portada, título 1, texto 1, título 2, texto 2…
    hojas.forEach((h, k) => { hm.push(h); const m = libro.querySelector('.hoja.mob[data-m="' + k + '"]'); if (m) hm.push(m); });
    const todas = [...hojas, ...libro.querySelectorAll('.hoja.mob')];
    let s = 0;
    const pest = T.map((t, k) => {
        const b = el('button', { type: 'button', class: 'pest d', style: '--c:var(--' + t.color + ');top:' + (60 + k * 64) + 'px', 'aria-label': 'Ir a: ' + t.titulo.join(' '), title: t.titulo.join(' ') });
        b.addEventListener('click', () => ir(movil() ? 2 * k + 1 : k + 1));
        libro.append(b);
        return b;
    });

    const movil = () => window.matchMedia('(max-width:760px)').matches;
    const act = () => (movil() ? hm : hojas);          // hojas que se pasan según la pantalla
    const total = () => act().length;                  // pasos: 4 en pantalla grande, 8 en celular (2 caras por tema)
    function z() { const L = act(); L.forEach((h, k) => { h.style.zIndex = h.classList.contains('pas') ? (k + 1) : (L.length - k); }); }

    // Curva del giro (la misma que usaba el CSS: cubic-bezier(.45,.05,.25,1)).
    function curva(t) {
        const x1 = .45, y1 = .05, x2 = .25, y2 = 1;
        const ejeX = (u) => 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
        const ejeY = (u) => 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
        let lo = 0, hi = 1, u = t;
        for (let i = 0; i < 24; i++) { u = (lo + hi) / 2; if (ejeX(u) < t) lo = u; else hi = u; }
        return ejeY(u);
    }

    // Una pestaña ocupa su borde (derecho = d, izquierdo = i). Al terminar el giro queda en su borde con la clase que le toca.
    function colocar(b, leida) {
        b.classList.toggle('i', leida); b.classList.toggle('d', !leida);
        b.style.left = ''; b.style.transition = ''; b.style.borderRadius = '';
    }

    // En pantallas grandes la hoja y su pestaña se mueven con la MISMA cuenta en cada fotograma: el código calcula el ángulo de la hoja y, con ese mismo ángulo,
    // dónde queda su borde libre (con la perspectiva del libro). Así la pestaña va siempre pegada a la hoja, sin leer nada de la pantalla.
    function girar(k, destino) {
        const h = hojas[k], b = pest[k];
        cancelAnimationFrame(h._raf);
        const a0 = h._ang != null ? h._ang : (h.classList.contains('pas') ? 180 : 0);
        h.style.transition = 'none'; b.style.transition = 'none';
        const t0 = performance.now(), DUR = 1000, P = 2600;
        const paso = (ahora) => {
            const u = Math.min(1, (ahora - t0) / DUR);
            const ang = a0 + (destino - a0) * curva(u);
            h._ang = ang;
            h.style.transform = 'rotateY(' + (-ang) + 'deg)';
            const W = libro.offsetWidth, w = W / 2, th = ang * Math.PI / 180;
            const xr = w + (w * Math.cos(th)) * P / (P - w * Math.sin(th));
            const p = Math.max(0, Math.min(1, (W - xr) / W));
            b.style.left = (xr - 2 - 12 * p) + 'px';
            const izq = (8 * p).toFixed(1) + 'px', der = (8 * (1 - p)).toFixed(1) + 'px';
            b.style.borderRadius = izq + ' ' + der + ' ' + der + ' ' + izq;
            if (u < 1) { h._raf = requestAnimationFrame(paso); return; }
            h._ang = null;
            h.classList.toggle('pas', destino === 180);
            h.style.transform = '';
            colocar(b, (k + 1) <= s);
            h.classList.remove('mov'); z();
            requestAnimationFrame(() => { h.style.transition = ''; });
        };
        h._raf = requestAnimationFrame(paso);
    }

    function ir(n) {
        n = Math.max(0, Math.min(total(), n));
        if (n === s) return;
        s = n;
        const giran = [];
        act().forEach((h, k) => {
            const debe = k < s;
            const destino = debe ? 180 : 0;
            const actual = h._ang != null ? h._ang : (h.classList.contains('pas') ? 180 : 0);
            if (actual !== destino) {
                giran.push(k);
                h.style.zIndex = 100; h.classList.add('mov');
                if (movil()) {
                    h.classList.toggle('pas', debe);
                    setTimeout(() => { h.classList.remove('mov'); z(); }, 1000);
                } else {
                    girar(k, destino);
                }
            }
        });
        pintar(giran);
    }
    function pintar(giran = []) {
        libro.classList.toggle('cerrado', s === 0);
        const m = movil();
        pest.forEach((b, k) => b.setAttribute('aria-current', String(m ? (s === 2 * k + 1 || s === 2 * k + 2) : (k + 1 === s))));
        // Las pestañas de las hojas que giran en pantalla grande las mueve girar(); las demás se colocan al instante.
        pest.forEach((b, k) => { if (!(giran.includes(k) && !m)) colocar(b, m ? s >= 2 * k + 1 : (k + 1) <= s); });
        btnAnt.disabled = s === 0;
        btnSig.disabled = s === total();
        btnSig.textContent = s === 0 ? 'Abrir →' : (m ? 'Pasar página →' : 'Pasar hoja →');
        btnAnt.textContent = m ? '← Página anterior' : '← Hoja anterior';
        cnt.textContent = s === 0 ? 'Cerrada' : (m ? 'Tema ' + Math.ceil(s / 2) + ' de ' + N + (s % 2 ? ' · título' : ' · qué hacer') : 'Hoja ' + s + ' de ' + N);
    }
    btnAnt.addEventListener('click', () => ir(s - 1));
    btnSig.addEventListener('click', () => ir(s + 1));
    // Tocar la hoja: la mitad derecha avanza y la izquierda retrocede (en celular, siempre avanza).
    libro.addEventListener('click', (e) => {
        if (e.target.closest('.pest')) return;
        const r = libro.getBoundingClientRect();
        if (movil()) { if (s < total()) ir(s + 1); return; }
        if (s === 0) { ir(1); return; }
        if (e.clientX > r.left + r.width / 2) ir(s + 1); else ir(s - 1);
    });
    // Flechas del teclado: solo si el cursor no está escribiendo en otra parte.
    document.addEventListener('keydown', (e) => {
        if (!raiz.isConnected || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
        if (e.key === 'ArrowRight') ir(s + 1);
        if (e.key === 'ArrowLeft') ir(s - 1);
    });
    // Si la pantalla cambia de tamaño (girar el celular, por ejemplo) la agenda vuelve a la portada para no quedar a medias.
    window.matchMedia('(max-width:760px)').addEventListener('change', () => {
        if (!raiz.isConnected) return;
        s = 0;
        todas.forEach((h) => { cancelAnimationFrame(h._raf); h._ang = null; h.classList.remove('pas', 'mov'); h.style.transform = ''; h.style.transition = ''; });
        z(); pintar();
    });
    z(); pintar();
    return raiz;
}
