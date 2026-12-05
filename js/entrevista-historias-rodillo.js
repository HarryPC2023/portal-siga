// js/entrevista-historias-rodillo.js — Selector de situación de «Mis historias»: un rodillo que el alumno mueve a mano (arrastrar, flechas,
// ▲▼ o tocar una fila) o deja al azar con «Girar» y «Parar». A la derecha queda la situación elegida; nada se crea hasta pulsar «Empezar».
// «Parar» frena al instante en la fila marcada. Con el azar nunca sale dos veces seguida la misma y tienen prioridad las que aún no salieron.
import { elegirAlAzar } from './entrevista-historias-nucleo.js?v=2';
import { iconoSituacion } from './entrevista-historias-iconos.js?v=1';

const ALTO = 56;          // alto de cada fila del rodillo (px)
const GIRO_MAX_MS = 6000; // si nadie pulsa «Parar», frena solo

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

// situaciones = [{ id, corto, titulo }] · alEmpezar(id) · alBlanco()
export function crearSelector(raiz, { situaciones, alEmpezar, alBlanco }) {
    const N = situaciones.length;
    const TOTAL = N * ALTO;
    const ids = situaciones.map((s) => s.id);
    let pos = 0, girando = false, raf = null, vistas = new Set(), ultimo = '', elegido = '';
    let arrastre = null, esperaRueda = null;

    // ── rodillo ──
    const pista = el('div', { class: 'eh-rl-in', 'aria-hidden': 'true' });
    for (let c = 0; c < 3; c++) situaciones.forEach((s) => pista.append(el('div', { class: 'eh-rl-it' }, iconoSituacion(s.id, 34), el('span', { text: s.corto }))));
    const ventana = el('div', { class: 'eh-rl', tabindex: '0', role: 'group', 'aria-label': 'Rodillo de situaciones. Usa las flechas arriba y abajo para moverlo.' }, el('div', { class: 'eh-rl-marca' }), pista);

    const bArriba = el('button', { type: 'button', class: 'eh-btn eh-btn-mini', 'aria-label': 'Situación anterior', text: '▲' });
    const bAbajo = el('button', { type: 'button', class: 'eh-btn eh-btn-mini', 'aria-label': 'Situación siguiente', text: '▼' });
    const bParar = el('button', { type: 'button', class: 'eh-btn', text: 'Parar', disabled: true });
    const bGirar = el('button', { type: 'button', class: 'eh-btn eh-btn-azul', text: 'Girar al azar' });
    const barra = el('div', { class: 'eh-sel-barra' }, el('span', { class: 'eh-sel-tip', text: 'Muévelo, toca una fila o pulsa «Girar al azar».' }), el('span', { class: 'eh-sel-btns' }, bArriba, bAbajo, bParar, bGirar));
    const izq = el('div', { class: 'eh-sel-izq' }, ventana, barra);

    // ── situación elegida ──
    const tarjeta = el('div', { class: 'eh-elegida', 'aria-live': 'polite' });
    const bBlanco = el('button', { type: 'button', class: 'eh-btn', id: 'ehNueva', text: '+ Empezar en blanco' });
    const der = el('div', { class: 'eh-sel-der' }, tarjeta, bBlanco);
    raiz.replaceChildren(el('div', { class: 'eh-sel' }, izq, der));

    const pintarTarjeta = () => {
        tarjeta.replaceChildren();
        const s = situaciones.find((x) => x.id === elegido);
        if (!s) { tarjeta.append(el('p', { class: 'eh-el-vacio', text: 'Aquí aparecerá la situación que elijas.' })); return; }
        const b = el('button', { type: 'button', class: 'eh-btn eh-btn-azul', text: 'Empezar con esta ›' });
        b.addEventListener('click', () => alEmpezar(s.id));
        tarjeta.append(iconoSituacion(s.id, 46), el('span', { class: 'eh-el-k', text: 'Situación elegida' }), el('h3', { class: 'eh-el-t', text: s.titulo }), b);
    };

    // ── movimiento ──
    const poner = () => { pos = ((pos % TOTAL) + TOTAL) % TOTAL; pista.style.transform = `translateY(${-pos}px)`; };
    const bajoMarca = () => (Math.round(pos / ALTO) + 1) % N;
    const botones = () => { bParar.disabled = !girando; bGirar.disabled = girando; };
    const elegirManual = (i) => { elegido = ids[i]; ultimo = elegido; vistas.add(elegido); pintarTarjeta(); };

    // Lleva el rodillo hasta la fila `i`. Sin `vueltas`: por el camino más corto. Con `vueltas`: hacia adelante, frenando suave.
    function irA(i, dur, vueltas, alTerminar) {
        cancelAnimationFrame(raf); girando = true; botones();
        const meta = ((i - 1 + N) % N) * ALTO;
        const d = vueltas ? ((meta - pos) % TOTAL + TOTAL) % TOTAL + vueltas * TOTAL : ((meta - pos + TOTAL / 2) % TOTAL + TOTAL) % TOTAL - TOTAL / 2;
        const p0 = pos, t0 = performance.now();
        const paso = (ahora) => {
            const k = dur <= 0 ? 1 : Math.min(1, (ahora - t0) / dur);
            pos = p0 + d * (vueltas ? 1 - Math.pow(1 - k, 3) : k * (2 - k));
            poner();
            if (k < 1) { raf = requestAnimationFrame(paso); return; }
            girando = false; botones(); alTerminar(i);
        };
        raf = requestAnimationFrame(paso);
    }
    const irManual = (i) => { if (!girando) irA(i, 200, 0, elegirManual); };

    bArriba.addEventListener('click', () => irManual((bajoMarca() - 1 + N) % N));
    bAbajo.addEventListener('click', () => irManual((bajoMarca() + 1) % N));

    bGirar.addEventListener('click', () => {
        if (girando) return;
        const reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const r = elegirAlAzar(ids, ultimo, vistas);
        const alTerminar = (i) => { vistas = r.vistas; elegido = ids[i]; ultimo = elegido; pintarTarjeta(); };
        if (reducir) { irA(ids.indexOf(r.id), 0, 0, alTerminar); return; }
        girando = true; botones();
        const t0 = performance.now();
        const vuelta = (ahora) => {
            pos += 17; poner();
            if (ahora - t0 > GIRO_MAX_MS) { irA(ids.indexOf(r.id), 1500, 1, alTerminar); return; }
            raf = requestAnimationFrame(vuelta);
        };
        raf = requestAnimationFrame(vuelta);
    });
    bParar.addEventListener('click', () => {
        if (!girando) return;
        cancelAnimationFrame(raf);
        let i = bajoMarca(); if (ids[i] === ultimo) i = (i + 1) % N;   // nunca la misma dos veces seguidas
        irA(i, 170, 0, (j) => { vistas.add(ids[j]); elegirManual(j); });
    });

    // Arrastrar o tocar una fila (un toque corto elige la fila tocada)
    ventana.addEventListener('pointerdown', (e) => {
        if (girando && !bParar.disabled) return;
        cancelAnimationFrame(raf); girando = false; botones();
        arrastre = { y: e.clientY, p: pos, mov: 0 };
        ventana.setPointerCapture(e.pointerId); ventana.classList.add('eh-rl-agarra');
    });
    ventana.addEventListener('pointermove', (e) => {
        if (!arrastre) return;
        const d = e.clientY - arrastre.y; arrastre.mov = Math.max(arrastre.mov, Math.abs(d)); pos = arrastre.p - d; poner();
    });
    const soltar = (e) => {
        if (!arrastre) return;
        ventana.classList.remove('eh-rl-agarra');
        const mov = arrastre.mov; arrastre = null;
        if (mov < 6) {
            const fila = Math.max(0, Math.min(2, Math.floor((e.clientY - ventana.getBoundingClientRect().top - 4) / ALTO)));
            irManual((Math.round(pos / ALTO) + fila) % N);
        } else irManual(bajoMarca());
    };
    ventana.addEventListener('pointerup', soltar);
    ventana.addEventListener('pointercancel', () => { arrastre = null; ventana.classList.remove('eh-rl-agarra'); });

    // La rueda solo mueve el rodillo cuando ya tiene el foco: así no se traba el desplazamiento normal de la página.
    ventana.addEventListener('wheel', (e) => {
        if (document.activeElement !== ventana || girando) return;
        e.preventDefault(); pos += e.deltaY * 0.6; poner();
        clearTimeout(esperaRueda); esperaRueda = setTimeout(() => irManual(bajoMarca()), 180);
    }, { passive: false });
    ventana.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') { e.preventDefault(); irManual((bajoMarca() - 1 + N) % N); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); irManual((bajoMarca() + 1) % N); }
    });

    bBlanco.addEventListener('click', () => alBlanco());
    poner(); botones(); pintarTarjeta();
}
