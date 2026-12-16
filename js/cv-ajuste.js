// js/cv-ajuste.js — Ajuste automático de la hoja y reparto en hojas.
//
// La letra NUNCA se reduce para que algo quepa: el cuerpo se queda en 11 pt (ningún texto informativo baja de 10 pt).
// Si el CV no cabe en una hoja A4, solo se compactan los espacios, poco a poco y con mínimos legibles: primero el espacio entre secciones,
// luego el interlineado y por último el espacio entre elementos. El aire bajo los títulos de sección NO se toca nunca.
// Si aun así no cabe, el CV sigue en otra hoja con sus espacios normales (no se aprieta por gusto).
// No toca la cuenta ni guarda nada: solo mide y devuelve los valores que usan los estilos (variables CSS de la hoja).

export const PARAMS_BASE = { fs: 11, sec: 2, lh: 1.6, gp: 1 };
const MIN = { sec: 1.3, lh: 1.45, gp: 0.6 };

export function aplicarParams(a4, p) {
    a4.style.setProperty('--cv-fs', `${p.fs}pt`);
    a4.style.setProperty('--cv-sec', String(p.sec));
    a4.style.setProperty('--cv-lh', String(p.lh));
    a4.style.setProperty('--cv-gp', String(p.gp));
}

const redondear = (n) => Math.round(n * 100) / 100;

// a4: la hoja de medición (ya con su diseño y su HTML); dentro: el contenido que se mide; disponible: alto útil en píxeles.
// «cabe» dice si entra en UNA hoja. Si no entra ni con los espacios al mínimo, se devuelven los espacios normales.
export function ajustarAUnaHoja({ a4, dentro, disponible }) {
    let p = { ...PARAMS_BASE };
    aplicarParams(a4, p);
    let vueltas = 0;
    while (dentro.offsetHeight > disponible && vueltas < 120) {
        vueltas += 1;
        if (p.sec > MIN.sec) p.sec = redondear(p.sec - 0.1);
        else if (p.lh > MIN.lh) p.lh = redondear(p.lh - 0.02);
        else if (p.gp > MIN.gp) p.gp = redondear(p.gp - 0.05);
        else break;
        aplicarParams(a4, p);
    }
    let cabe = dentro.offsetHeight <= disponible;
    if (!cabe) { p = { ...PARAMS_BASE }; aplicarParams(a4, p); }     // pasa a otra hoja: espacios normales
    const usado = dentro.offsetHeight;
    const pct = disponible ? Math.round((usado / disponible) * 100) : 0;
    return { params: p, usado, pct, cabe, compactado: cabe && vueltas > 0 };
}

// Bloques que el navegador no parte entre dos hojas al imprimir (los mismos de @media print en cv-disenos.css).
const BLOQUES = '.pf-item, .md-item, .cr-card, .cr-pj, .sn-item';
const TITULOS = '.pf-h2, .md-h2, .sn-h2, .cr-ti-s';

// Reparte el contenido ya medido en hojas, imitando cómo cortará el navegador: un bloque que no cabe pasa entero a la hoja siguiente
// (con su título de sección). Devuelve cuántas hojas ocupa y cuántas líneas de texto quedan en la última.
// primera / siguiente: alto útil de la primera hoja y de las demás (px); resto: alto del relleno inferior que no se imprime (px).
export function repartirEnHojas({ dentro, primera, siguiente, resto = 0 }) {
    const base = dentro.getBoundingClientRect().top;
    const total = Math.max(0, dentro.offsetHeight - resto);
    const bloques = [...dentro.querySelectorAll(BLOQUES)].map((n) => {
        const r = n.getBoundingClientRect();
        return { n, top: r.top - base, bottom: r.bottom - base };
    });
    let inicio = 0; let cap = primera; let hojas = 1;
    while (total > inicio + cap + 0.5 && hojas < 8) {
        const limite = inicio + cap;
        let cruza = null;                                              // el bloque más interno que queda partido por el borde de la hoja
        for (const b of bloques) {
            if (b.top > inicio + 0.5 && b.top < limite - 0.5 && b.bottom > limite + 0.5 && (!cruza || b.top > cruza.top)) cruza = b;
        }
        let corte = limite;
        if (cruza) {
            corte = cruza.top;
            // el título de la sección viaja con su primer bloque (en Creativo, el título de Proyectos es hermano del contenedor de las tarjetas)
            const ant = cruza.n.previousElementSibling || (cruza.n.parentElement && cruza.n.parentElement.previousElementSibling);
            if (ant && ant.matches(TITULOS)) corte = Math.min(corte, ant.getBoundingClientRect().top - base);
        }
        if (corte <= inicio + 1) corte = limite;
        inicio = corte; cap = siguiente; hojas += 1;
    }
    const ultima = Math.max(0, total - inicio);                        // alto del contenido que cae en la última hoja
    const lh = parseFloat(getComputedStyle(dentro).lineHeight) || 21;
    const lineas = Math.round((ultima / lh) * 10) / 10;
    return { hojas, lineasUltima: lineas, casiVacia: hojas > 1 && lineas < 3 };
}
