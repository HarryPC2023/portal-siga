// js/cv-datos-tarjeta.js — Tarjeta «Así se verá tu contacto» de Datos básicos: se arma mientras la persona escribe.
// Solo muestra lo que hay en los campos; no guarda nada. Es decorativa (aria-hidden): los campos ya dicen lo mismo.
import { el } from './cv-base.js?v=3';

const ICONOS = {
    mail: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    linkedin: '<path d="M8 11v5"/><path d="M8 8v.01"/><path d="M12 16v-5"/><path d="M16 16v-3a2 2 0 1 0-4 0"/><path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    pin: '<path d="M9 11a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0"/>',
};
const FILAS = [
    { k: 'correo', icono: 'mail', color: '#0284C7', vacio: 'Tu correo' },
    { k: 'telefono', icono: 'phone', color: '#00A86B', vacio: 'Tu teléfono' },
    { k: 'linkedin', icono: 'linkedin', color: '#7A1CFF', vacio: 'LinkedIn (opcional)' },
    { k: 'github', icono: 'github', color: '#D97800', vacio: 'GitHub (opcional)' },
    { k: 'distrito', icono: 'pin', color: '#E5192E', vacio: 'Distrito (opcional)' },
];

function icono(f) {
    const s = el('span', { class: 'dpc-tc-ic', style: `background:${f.color}` });
    s.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[f.icono]}</svg>`;
    return s;
}

// leer(k) devuelve lo que hay escrito en el campo k. Devuelve { raiz, pintar }.
export function tarjetaContacto(leer) {
    const nombre = el('div', { class: 'dpc-tc-nombre' });
    const filas = FILAS.map((f) => { const t = el('span'); return { f, t, li: el('li', {}, icono(f), t) }; });
    const raiz = el('aside', { class: 'dpc-tc', 'aria-hidden': 'true' },
        el('div', { class: 'dpc-tc-cab' }, nombre, el('div', { class: 'dpc-tc-sub', text: 'Así se verá tu contacto' })),
        el('ul', { class: 'dpc-tc-lista' }, ...filas.map((x) => x.li)),
        el('p', { class: 'dpc-tc-pie', text: 'Lo que dejes vacío no aparece en tu CV.' }));
    const pintar = () => {
        const n = String(leer('nombre') || '').trim();
        nombre.textContent = n || 'Tu nombre';
        for (const { f, t, li } of filas) {
            const v = String(leer(f.k) || '').trim();
            t.textContent = v || f.vacio;
            li.classList.toggle('vacio', !v);
        }
    };
    return { raiz, pintar };
}
