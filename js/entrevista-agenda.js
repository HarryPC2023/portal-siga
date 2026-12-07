// js/entrevista-agenda.js — Agenda de espiral de «Lista para los días previos».
//
// Solo dibuja: todo el texto sale de AGENDA (entrevista-antes-contenido.js). SOLO LECTURA: no guarda nada, no tiene casillas ni enlaces.
// El texto se pone siempre como texto (nunca como HTML). Los fragmentos entre [[dobles corchetes]] se resaltan con marcador.
// Estructura: la portada y 4 hojas. Cada hoja tiene dos caras: al pasarla se ve a la izquierda el título del tema y a la derecha lo que se recomienda.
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

function caraIzquierda(t) {
    const iconos = t.iconos.length > 1
        ? el('div', { class: 'icos', 'aria-hidden': 'true' }, t.iconos.map((i) => el('div', { class: 'ico', text: i })))
        : el('div', { class: 'ico', 'aria-hidden': 'true', text: t.iconos[0] });
    const h3 = el('h3', {});
    t.titulo.forEach((l, i) => { if (i) h3.append(document.createElement('br')); h3.append(l); });
    return el('div', { class: 'cara atras papel izq', style: '--c:var(--' + t.color + ')' },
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

    const anillas = el('div', { class: 'anillas', 'aria-hidden': 'true' });
    for (let i = 0; i < 18; i++) anillas.append(document.createElement('i'));
    libro.append(anillas);

    const btnAnt = el('button', { type: 'button', class: 'ag-btn', text: '← Hoja anterior' });
    const cnt = el('span', { class: 'ag-cnt', 'aria-live': 'polite', text: 'Cerrada' });
    const btnSig = el('button', { type: 'button', class: 'ag-btn', text: 'Abrir →' });
    const raiz = el('div', { class: 'ag' }, el('div', { class: 'ag-escena' }, libro), el('div', { class: 'ag-ctl' }, btnAnt, cnt, btnSig));

    const hojas = [...libro.querySelectorAll('.hoja')];
    let s = 0;
    const pest = T.map((t, k) => {
        const b = el('button', { type: 'button', class: 'pest d', style: '--c:var(--' + t.color + ');top:' + (60 + k * 64) + 'px', 'aria-label': 'Ir a: ' + t.titulo.join(' '), title: t.titulo.join(' ') });
        b.addEventListener('click', () => ir(k + 1));
        libro.append(b);
        return b;
    });

    function z() { hojas.forEach((h, k) => { h.style.zIndex = h.classList.contains('pas') ? (k + 1) : (N - k); }); }
    function ir(n) {
        n = Math.max(0, Math.min(N, n));
        if (n === s) return;
        s = n;
        const giran = [];
        hojas.forEach((h, k) => {
            const debe = k < s;
            if (debe !== h.classList.contains('pas')) {
                giran.push(k);
                h.style.zIndex = 100; h.classList.add('mov');
                h.classList.toggle('pas', debe);
                setTimeout(() => { h.classList.remove('mov'); z(); }, 1000);
            }
        });
        pintar(giran);
    }
    // Una pestaña ocupa su borde (derecho o izquierdo) con la clase d/i. Mientras su hoja gira, sigue el borde libre de esa hoja fotograma a fotograma,
    // así van siempre juntas; al terminar, se queda en su borde con la clase que corresponde.
    function colocar(b, leida) {
        cancelAnimationFrame(b._raf);
        b.classList.toggle('i', leida); b.classList.toggle('d', !leida);
        b.style.left = ''; b.style.transition = '';
    }
    function seguir(b, h, leida) {
        cancelAnimationFrame(b._raf);
        b.style.transition = 'none';
        const t0 = performance.now();
        const paso = (ahora) => {
            const lr = libro.getBoundingClientRect(), hr = h.getBoundingClientRect();
            const borde = hr.left < lr.left + lr.width / 2 - 1 ? hr.left : hr.right;
            const x = borde - lr.left;
            const p = Math.max(0, Math.min(1, (lr.width - x) / lr.width));
            b.style.left = (x - 2 - 12 * p) + 'px';
            if (ahora - t0 < 1100) b._raf = requestAnimationFrame(paso); else colocar(b, leida);
        };
        b._raf = requestAnimationFrame(paso);
    }
    function pintar(giran = []) {
        libro.classList.toggle('cerrado', s === 0);
        pest.forEach((b, k) => b.setAttribute('aria-current', String(k + 1 === s)));
        // Las pestañas cruzan al otro borde a la vez que gira la hoja: mismo tiempo y misma curva que el giro (ver .hoja y .pest en el CSS).
        const movil = window.matchMedia('(max-width:760px)').matches;
        pest.forEach((b, k) => { const leida = (k + 1) <= s; if (giran.includes(k) && !movil) seguir(b, hojas[k], leida); else colocar(b, leida); });
        btnAnt.disabled = s === 0;
        btnSig.disabled = s === N;
        btnSig.textContent = s === 0 ? 'Abrir →' : 'Pasar hoja →';
        cnt.textContent = s === 0 ? 'Cerrada' : 'Hoja ' + s + ' de ' + N;
    }
    btnAnt.addEventListener('click', () => ir(s - 1));
    btnSig.addEventListener('click', () => ir(s + 1));
    // Tocar la hoja: la mitad derecha avanza y la izquierda retrocede (en celular, siempre avanza).
    libro.addEventListener('click', (e) => {
        if (e.target.closest('.pest')) return;
        const r = libro.getBoundingClientRect();
        if (window.matchMedia('(max-width:760px)').matches) { if (s < N) ir(s + 1); return; }
        if (s === 0) { ir(1); return; }
        if (e.clientX > r.left + r.width / 2) ir(s + 1); else ir(s - 1);
    });
    // Flechas del teclado: solo si el cursor no está escribiendo en otra parte.
    document.addEventListener('keydown', (e) => {
        if (!raiz.isConnected || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
        if (e.key === 'ArrowRight') ir(s + 1);
        if (e.key === 'ArrowLeft') ir(s - 1);
    });
    z(); pintar();
    return raiz;
}
