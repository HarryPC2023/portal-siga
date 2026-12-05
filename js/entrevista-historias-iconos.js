// js/entrevista-historias-iconos.js — Íconos dibujados de las 13 situaciones de «Mis historias» (contorno oscuro y colores planos).
// Son SVG fijos escritos aquí (no vienen de ningún texto del alumno). La clave es el id de la situación.
const G = 'stroke="#222" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
function estrella(cx, cy, R, r) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const q = i % 2 ? r : R; p.push(`${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`); }
    return p.join(' ');
}

export const ICONOS = {
    grupo: `<g ${G}><rect x="6" y="6" width="26" height="26" fill="#EF4B3A"/><rect x="32" y="6" width="26" height="26" fill="#F9A11B"/><rect x="6" y="32" width="26" height="26" fill="#4F8FDB"/><rect x="32" y="32" width="26" height="26" fill="#FBCB2D"/><circle cx="37" cy="19" r="5" fill="#EF4B3A"/><circle cx="19" cy="27" r="5" fill="#4F8FDB"/><circle cx="45" cy="37" r="5" fill="#F9A11B"/><circle cx="27" cy="45" r="5" fill="#FBCB2D"/></g><g stroke="none"><rect x="30" y="15" width="3.6" height="8" fill="#EF4B3A"/><rect x="15" y="30.4" width="8" height="3.6" fill="#4F8FDB"/><rect x="41" y="30.4" width="8" height="3.6" fill="#F9A11B"/><rect x="30.4" y="41" width="3.6" height="8" fill="#FBCB2D"/></g>`,
    logro: `<g ${G}><polygon points="19,38 13,59 23,54 28,60 31,40" fill="#F472B6"/><polygon points="45,38 51,59 41,54 36,60 33,40" fill="#F472B6"/><circle cx="32" cy="26" r="19" fill="#FBBF24"/><circle cx="32" cy="26" r="12.5" fill="#F59E0B" stroke-width="2.5"/><polygon points="${estrella(32, 26, 8.5, 3.6)}" fill="#FDE68A" stroke-width="2"/></g>`,
    ayudaste: `<g ${G}><path d="M14 25 L26 22 Q32 21 38 25 L50 26 L50 42 L46 44 Q40 53 33 48 Q28 52 22 46 L14 42Z" fill="#FFD0A6"/><rect x="2" y="20" width="12" height="26" rx="3" fill="#4F8FDB"/><rect x="50" y="20" width="12" height="26" rx="3" fill="#F9A11B"/><path d="M24 31 Q31 38 41 30" fill="none" stroke-width="2.5"/><path d="M27 45 q2 3 5 1 M33 48 q3 2 6 -1 M39 44 q2 2 5 0" fill="none" stroke-width="2.5"/></g>`,
    liderar: `<g><circle cx="12" cy="24" r="6.5" fill="#B9B9B9"/><path d="M1 48 q0-15 11-15 q11 0 11 15z" fill="#B9B9B9"/><circle cx="52" cy="24" r="6.5" fill="#B9B9B9"/><path d="M41 48 q0-15 11-15 q11 0 11 15z" fill="#B9B9B9"/><circle cx="32" cy="17" r="9" fill="#3A3A3A"/><path d="M13 60 q0-24 19-24 q19 0 19 24z" fill="#3A3A3A"/><polygon points="25,36 32,46 39,36" fill="#fff"/><polygon points="32,41 29,44 32,56 35,44" fill="#E53935"/></g>`,
};

// Las situaciones sin dibujo propio usan un emoji sobrio.
export const EMOJIS = { fallo: '🛠️', aprender: '📖', desacuerdo: '💬', organizar: '🗓️', iniciativa: '🙋', entregas: '🗂️', problema: '🧩', cambio: '🔄', presentar: '🎤' };

// Devuelve un <span> con el ícono de la situación a `px` de lado (vacío si no existe). Es decorativo: el nombre ya está en el texto vecino.
export function iconoSituacion(id, px = 32) {
    const sp = document.createElement('span');
    sp.className = 'eh-ico';
    sp.setAttribute('aria-hidden', 'true');
    const dibujo = ICONOS[id];
    if (dibujo) sp.innerHTML = `<svg width="${px}" height="${px}" viewBox="0 0 64 64" focusable="false">${dibujo}</svg>`;
    else if (EMOJIS[id]) { sp.textContent = EMOJIS[id]; sp.style.fontSize = `${Math.round(px * 0.8)}px`; sp.style.lineHeight = '1'; sp.style.width = `${px}px`; sp.style.justifyContent = 'center'; }
    return sp;
}
