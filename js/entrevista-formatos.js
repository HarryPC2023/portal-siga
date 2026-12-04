// js/entrevista-formatos.js — Piezas comunes de las pantallas «Investiga antes de postular» y «Evalúa una oportunidad».
// El texto se pone siempre como texto (nunca como HTML). Aquí vive el carrusel y los ayudantes de copiar y de enlaces.
import { esEnlaceGobPe } from './entrevista-antes-contenido.js?v=2';

export const $ = (s) => document.querySelector(s);

export function el(tag, props = {}, ...hijos) {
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

export async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch { /* sigue con el método de respaldo */ }
    try {
        const t = document.createElement('textarea');
        t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        document.body.append(t); t.select();
        const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch { return false; }
}

export function avisar(texto) { const m = $('#eeMsg'); if (m) m.textContent = texto; }

export function botonCopiar(texto, etiqueta, clase) {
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

// Solo se muestran enlaces https de gob.pe.
export function enlaceGobPe(url, texto, clase) {
    if (!esEnlaceGobPe(url)) return null;
    return el('a', { class: clase, href: url, target: '_blank', rel: 'noopener noreferrer', text: texto });
}

// Carrusel: una tarjeta grande a la vez. Se maneja con los botones, los puntos, las flechas del teclado o deslizando.
export function carrusel(tarjetas, nombre) {
    let actual = 0;
    const pista = el('div', { class: 'ev-pista', tabindex: '0', role: 'region', 'aria-label': nombre });
    tarjetas.forEach((t) => pista.append(t));
    const puntos = el('div', { class: 'ev-puntos' });
    const ant = el('button', { type: 'button', class: 'ee-btn', text: '← Anterior' });
    const sig = el('button', { type: 'button', class: 'ee-btn', text: 'Siguiente →' });
    const marcar = () => {
        [...puntos.children].forEach((p, i) => { p.classList.toggle('ev-on', i === actual); p.setAttribute('aria-current', i === actual ? 'true' : 'false'); });
        ant.disabled = actual === 0; sig.disabled = actual === tarjetas.length - 1;
    };
    const ir = (i) => {
        actual = Math.max(0, Math.min(tarjetas.length - 1, i));
        const t = pista.children[actual];
        pista.scrollTo({ left: t.offsetLeft - pista.offsetLeft - (pista.clientWidth - t.clientWidth) / 2, behavior: 'smooth' });
        marcar();
    };
    tarjetas.forEach((_, i) => {
        const p = el('button', { type: 'button', class: 'ev-punto', 'aria-label': 'Tarjeta ' + (i + 1) });
        p.addEventListener('click', () => ir(i));
        puntos.append(p);
    });
    ant.addEventListener('click', () => ir(actual - 1));
    sig.addEventListener('click', () => ir(actual + 1));
    pista.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') ir(actual + 1); if (e.key === 'ArrowLeft') ir(actual - 1); });
    let espera;
    pista.addEventListener('scroll', () => {
        clearTimeout(espera);
        espera = setTimeout(() => {
            const medio = pista.scrollLeft + pista.clientWidth / 2;
            let mejor = 0, dist = Infinity;
            [...pista.children].forEach((t, i) => { const d = Math.abs(t.offsetLeft - pista.offsetLeft + t.clientWidth / 2 - medio); if (d < dist) { dist = d; mejor = i; } });
            actual = mejor; marcar();
        }, 90);
    });
    marcar();
    return el('div', { class: 'ev-carrusel' }, pista, el('div', { class: 'ev-ctrl' }, ant, puntos, sig));
}
