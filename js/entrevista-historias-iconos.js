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
    fallo: `<g ${G}><polygon points="32,7 59,55 5,55" fill="#FBBF24"/><line x1="32" y1="24" x2="32" y2="39" stroke-width="4.5"/><circle cx="32" cy="47" r="2.4" fill="#222"/></g>`,
    aprender: `<g ${G}><path d="M32 14 Q20 8 6 11 V50 Q20 47 32 54Z" fill="#4F8FDB"/><path d="M32 14 Q44 8 58 11 V50 Q44 47 32 54Z" fill="#FBCB2D"/><path d="M12 21 Q20 19 26 22 M12 29 Q20 27 26 30 M38 22 Q44 19 52 21 M38 30 Q44 27 52 29" fill="none" stroke-width="2.2"/></g>`,
    desacuerdo: `<g ${G}><path d="M6 8 H34 Q38 8 38 12 V28 Q38 32 34 32 H20 L12 40 V32 H6 Q2 32 2 28 V12 Q2 8 6 8Z" fill="#4F8FDB"/><path d="M30 26 H58 Q62 26 62 30 V46 Q62 50 58 50 H52 V58 L44 50 H30 Q26 50 26 46 V30 Q26 26 30 26Z" fill="#F9A11B"/></g>`,
    organizar: `<g ${G}><rect x="7" y="12" width="50" height="45" rx="6" fill="#fff"/><path d="M7 18 a6 6 0 0 1 6 -6 H51 a6 6 0 0 1 6 6 V26 H7Z" fill="#EF4B3A"/><line x1="19" y1="6" x2="19" y2="16"/><line x1="45" y1="6" x2="45" y2="16"/><path d="M19 41 L28 49 L45 33" fill="none" stroke="#0F9D73" stroke-width="5"/></g>`,
    logro: `<g ${G}><polygon points="19,38 13,59 23,54 28,60 31,40" fill="#F472B6"/><polygon points="45,38 51,59 41,54 36,60 33,40" fill="#F472B6"/><circle cx="32" cy="26" r="19" fill="#FBBF24"/><circle cx="32" cy="26" r="12.5" fill="#F59E0B" stroke-width="2.5"/><polygon points="${estrella(32, 26, 8.5, 3.6)}" fill="#FDE68A" stroke-width="2"/></g>`,
    iniciativa: `<g ${G}><path d="M20 34 L9 47 L22 44Z" fill="#EF4B3A"/><path d="M44 34 L55 47 L42 44Z" fill="#EF4B3A"/><path d="M32 4 Q47 16 44 38 L40 46 H24 L20 38 Q17 16 32 4Z" fill="#fff"/><circle cx="32" cy="24" r="6" fill="#4F8FDB"/><path d="M26 50 Q32 62 38 50Z" fill="#FBBF24"/></g>`,
    entregas: `<g ${G}><rect x="8" y="6" width="38" height="46" rx="4" fill="#4F8FDB"/><rect x="14" y="11" width="38" height="46" rx="4" fill="#FBCB2D"/><rect x="21" y="16" width="38" height="44" rx="4" fill="#fff"/><path d="M28 29 H52 M28 38 H52 M28 47 H44" fill="none" stroke-width="2.5"/></g>`,
    ayudaste: `<g ${G}><path d="M14 25 L26 22 Q32 21 38 25 L50 26 L50 42 L46 44 Q40 53 33 48 Q28 52 22 46 L14 42Z" fill="#FFD0A6"/><rect x="2" y="20" width="12" height="26" rx="3" fill="#4F8FDB"/><rect x="50" y="20" width="12" height="26" rx="3" fill="#F9A11B"/><path d="M24 31 Q31 38 41 30" fill="none" stroke-width="2.5"/><path d="M27 45 q2 3 5 1 M33 48 q3 2 6 -1 M39 44 q2 2 5 0" fill="none" stroke-width="2.5"/></g>`,
    problema: `<g ${G}><path d="M32 5 C19 5 12 15 12 24 C12 32 18 36 21 41 V47 H43 V41 C46 36 52 32 52 24 C52 15 45 5 32 5Z" fill="#FBCB2D"/><rect x="22" y="47" width="20" height="9" rx="3" fill="#B9B9B9"/><path d="M26 33 L32 25 L38 33" fill="none" stroke-width="2.5"/></g>`,
    liderar: `<g><circle cx="12" cy="24" r="6.5" fill="#B9B9B9"/><path d="M1 48 q0-15 11-15 q11 0 11 15z" fill="#B9B9B9"/><circle cx="52" cy="24" r="6.5" fill="#B9B9B9"/><path d="M41 48 q0-15 11-15 q11 0 11 15z" fill="#B9B9B9"/><circle cx="32" cy="17" r="9" fill="#3A3A3A"/><path d="M13 60 q0-24 19-24 q19 0 19 24z" fill="#3A3A3A"/><polygon points="25,36 32,46 39,36" fill="#fff"/><polygon points="32,41 29,44 32,56 35,44" fill="#E53935"/></g>`,
    cambio: `<g ${G}><path d="M11 32 A21 21 0 0 1 47 18" fill="none" stroke-width="9"/><path d="M53 32 A21 21 0 0 1 17 46" fill="none" stroke-width="9"/><path d="M11 32 A21 21 0 0 1 47 18" fill="none" stroke="#4F8FDB" stroke-width="4"/><path d="M53 32 A21 21 0 0 1 17 46" fill="none" stroke="#F9A11B" stroke-width="4"/><polygon points="56,8 54,28 37,17" fill="#4F8FDB"/><polygon points="8,56 10,36 27,47" fill="#F9A11B"/></g>`,
    presentar: `<g ${G}><rect x="5" y="7" width="54" height="36" rx="4" fill="#fff"/><rect x="14" y="27" width="7" height="11" fill="#4F8FDB" stroke-width="2"/><rect x="26" y="19" width="7" height="19" fill="#F9A11B" stroke-width="2"/><rect x="38" y="13" width="7" height="25" fill="#0F9D73" stroke-width="2"/><path d="M32 43 V53 M22 59 L32 53 L42 59" fill="none"/></g>`,
};

// Devuelve un <span> con el ícono de la situación a `px` de lado (vacío si no existe). Es decorativo: el nombre ya está en el texto vecino.
export function iconoSituacion(id, px = 32) {
    const sp = document.createElement('span');
    sp.className = 'eh-ico';
    sp.setAttribute('aria-hidden', 'true');
    const dibujo = ICONOS[id];
    if (dibujo) sp.innerHTML = `<svg width="${px}" height="${px}" viewBox="0 0 64 64" focusable="false">${dibujo}</svg>`;
    return sp;
}
