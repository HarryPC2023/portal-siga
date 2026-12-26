// js/cv-datos.js — Reglas de la pantalla Datos básicos del CV Profesional: avisos suaves, limpieza de enlaces y formato del teléfono peruano.
// Son funciones puras (sin DOM) para poder probarlas solas. Los avisos solo orientan: nunca impiden escribir ni guardar.
import { validarCorreo } from './desarrollo-reglas.js?v=7';
import { nombreCorregido } from './cv-comprobaciones.js?v=2';

const txt = (v) => (typeof v === 'string' ? v.trim() : '');
const soloDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const suave = (mensaje) => ({ nivel: 'suave', mensaje });

export const APOYO_CORREO = 'Un correo con tu nombre y apellido (nombre.apellido) suena más profesional que uno con apodos o números.';

// ───────────── correo ─────────────
export function avisoCorreo(v) {
    const x = txt(v);
    if (!x) return null;
    if (!x.includes('@')) return suave('Parece que falta la @. Revisa que el correo esté completo.');
    if (!validarCorreo(x)) return suave('Parece incompleto después de la @, por ejemplo «gmail.com».');
    return null;
}

// ───────────── teléfono (formato peruano: +51 987 654 321) ─────────────
const esOtroPais = (x) => x.startsWith('+') && !/^\+\s*51/.test(x);
// Dígitos nacionales: quita el 51 inicial solo cuando sobra (51 + 9 dígitos).
const nacional = (v) => { const d = soloDigitos(v); return d.startsWith('51') && d.length === 11 ? d.slice(2) : d; };

export function avisoTelefono(v) {
    const x = txt(v);
    if (!x || esOtroPais(x)) return null;                       // de otro país no opinamos
    const n = nacional(x);
    if (n.length === 9 && n[0] === '9') return null;
    if (n[0] === '9' && n.length < 9) return suave(`Llevas ${n.length} de 9 dígitos: un celular peruano tiene 9.`);
    return suave('Un celular peruano tiene 9 dígitos y empieza con 9. Si es fijo o de otro país, déjalo como está.');
}

// Devuelve { valor, nota }. Solo reformatea un celular peruano claro; cualquier otra cosa queda como la escribió la persona.
export function normalizarTelefono(v) {
    const x = String(v ?? '');
    const t = x.trim();
    if (!t || esOtroPais(t)) return { valor: x, nota: '' };
    const n = nacional(t);
    if (!(n.length === 9 && n[0] === '9')) return { valor: x, nota: '' };
    const f = `+51 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
    return { valor: f, nota: f === t ? '' : `Lo guardamos con formato peruano: ${f}` };
}

// ───────────── enlaces de LinkedIn y GitHub ─────────────
const PARECE_ENLACE = /^(https?:\/\/|www\.)|(^|\.)(linkedin\.com|github\.com)(\/|$)/i;

// Quita «https://», «www.», todo lo que sigue a «?» o «#», la «/» final y el subdominio de país de LinkedIn (pe.linkedin.com).
// Si lo escrito no parece un enlace (o tiene espacios), lo deja como está.
export function limpiarEnlace(v) {
    let t = txt(v);
    if (!t || /\s/.test(t) || !PARECE_ENLACE.test(t)) return t;
    t = t.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
    return t.replace(/^[a-z]{1,3}\.linkedin\.com\//i, 'linkedin.com/');
}

export function normalizarEnlace(v) {
    const x = txt(v), l = limpiarEnlace(x);
    return { valor: l, nota: x && l !== x ? `Limpié tu enlace: ahora es ${l}` : '' };
}

export function avisoLinkedin(v) {
    const x = txt(v);
    if (!x) return null;
    if (/^(https?:\/\/)?(www\.)?lnkd\.in\//i.test(x)) return suave('Ese es un enlace corto de la app y no muestra tu usuario. Abre LinkedIn en el navegador y copia la dirección de tu perfil.');
    if (!/linkedin\.com\/(in|pub)\/[^\s/]+/i.test(x)) return suave('No parece un enlace de LinkedIn. Debería verse como linkedin.com/in/tu-usuario.');
    return null;
}

export function avisoGithub(v) {
    const x = txt(v);
    if (!x) return null;
    if (!/github\.com\/[^\s/]+/i.test(x)) return suave('No parece un enlace de GitHub. Debería verse como github.com/tu-usuario.');
    return null;
}

// Nombre y distrito: al salir del campo se pone la inicial en mayúscula («harry huanca méndez» → «Harry Huanca Méndez»).
// «de», «del», «la»… quedan en minúscula en medio, y lo que ya tiene mayúsculas se respeta. No agrega tildes.
export function normalizarNombrePropio(v) {
    const texto = String(v ?? '');
    if (!texto.trim()) return null;
    const limpio = texto.trim().split(/\s+/).join(' '), valor = nombreCorregido(limpio);
    if (valor === texto) return null;
    return { valor, nota: valor === limpio ? '' : 'Puse las iniciales en mayúscula.' };
}
