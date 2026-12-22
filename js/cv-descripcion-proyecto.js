// js/cv-descripcion-proyecto.js — Arma la descripción de un proyecto con las respuestas del paso «Tu proyecto». Sin DOM, para probarlo con `node --test`.
// Solo une lo que la persona eligió o escribió: no corrige ni inventa nada.
// guia = { verbo, otro, art, cosa, quien, con, que, parte }
const t = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
const sinFinal = (s) => t(s).replace(/[.]+$/, '');
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// Baja la primera letra («Diseñé…» → «diseñé…») sin tocar siglas («SQL…»).
const bajar = (s) => (s && !/^\p{Lu}{2}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const fin = (s) => (s ? (/[.!?…]$/.test(s) ? s : s + '.') : '');

// El verbo es una sola palabra: «Desarrolle una plataforma» → «Desarrolle».
export const unaPalabra = (v) => String(v || '').trim().split(/\s+/)[0];

// Si la persona escribe «para…», «que…» o «sobre…» al empezar el cuadro, ese pasa a ser el conector
// y no se repite. «para que…» y «sobre todo…» se quedan como están.
export function separarConector(con, que) {
    const texto = String(que || '');
    const m = texto.match(/^\s*(para|que|sobre)\s+/i);
    const nuevo = m ? m[1].toLowerCase() : '';
    if (!m || (con === 'para' && nuevo === 'que') || /^\s*sobre\s+todo\b/i.test(texto)) return { con, que: texto };
    return { con: nuevo, que: texto.slice(m[0].length) };
}

// Solo:      «Desarrollé una plataforma web para estudiantes que reúne notas.»
// En equipo: «Plan de negocio de una cafetería. En el equipo, elaboré el estudio de mercado.»
export function armaDescripcion(guia, modalidad) {
    const g = guia || {};
    const equipo = modalidad === 'equipo';
    const sep = separarConector(t(g.con) || 'que', t(g.que));
    const con = sep.con;
    const cosa = sinFinal(g.cosa);
    const quien = sinFinal(g.quien).replace(/^para\s+/i, '');
    const que = sinFinal(sep.que).replace(new RegExp('^' + con + '\\s+', 'i'), '');
    const cuerpo = [cosa && !equipo && t(g.art) ? `${t(g.art)} ${cosa}` : cosa, quien ? 'para ' + quien : '', que ? `${con} ${que}` : ''].filter(Boolean).join(' ');
    const verbo = equipo ? '' : (unaPalabra(g.otro) || t(g.verbo));
    let texto = cuerpo ? fin(cap([verbo, cuerpo].filter(Boolean).join(' '))) : '';
    const parte = t(g.parte);
    if (equipo && parte) texto = [texto, fin('En el equipo, ' + bajar(parte))].filter(Boolean).join(' ');
    return texto;
}

// «un manual» → { art: 'un', cosa: 'manual' }; «maqueta» → { art: '', cosa: 'maqueta' }.
export function separarArticulo(valor) {
    const m = String(valor || '').match(/^\s*(un|una|el|la)\s+(.*)$/i);
    return m ? { art: m[1].toLowerCase(), cosa: m[2] } : { art: '', cosa: String(valor || '') };
}
