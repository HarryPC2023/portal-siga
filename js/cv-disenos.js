// js/cv-disenos.js — Los diseños de la hoja del CV: Sencillo, Clásico (id interno «profesional»), Moderno y Creativo.
//
// Archivo PURO: recibe los datos del CV y unas opciones, devuelve texto HTML. No toca la pantalla ni la cuenta.
// Todo lo que escribe el alumno pasa por esc() antes de entrar al HTML. Los estilos viven en css/cv-disenos.css.
//
// Dos cosas a tener presentes:
//   · El orden del HTML es el orden de lectura (lo que leen los filtros automáticos): primero el nombre y el contacto,
//     después las secciones en el orden compartido (ORDEN_SECCIONES). Ningún diseño tiene texto en dos columnas.
//   · La foto es opcional. Sin foto, cada diseño muestra un adorno de color en su lugar (en pantalla y en el PDF: se ven igual).

import { esc, periodoFormacion, periodoDe, periodoProyecto, conEnlaces, lineasFormacion, TIPO_CERT, urlLegible, agruparPorOrganizacion } from './cv-documento.js?v=10';
import { detalleIdioma } from './desarrollo-redaccion.js?v=5';
import { esEnlaceWeb, proyectoEnCV } from './desarrollo-reglas.js?v=5';

// ───────────── catálogo: diseños y colores ─────────────
export const DISENOS = [
    {
        id: 'sencillo', nombre: 'Sencillo', colorBase: 'violeta', conFoto: false,
        descripcion: 'Solo texto y una línea de color en cada título. Sin foto ni iconos. Ocupa una hoja o dos, según tu contenido.',
        nota: 'Una sola columna, sin foto, sin iconos y sin formas de color. Superó nuestras pruebas de extracción de texto y de orden.',
    },
    {
        // El id sigue siendo «profesional»: así los CV ya guardados conservan su diseño. Solo cambió el nombre que se ve.
        id: 'profesional', nombre: 'Clásico', colorBase: 'violeta', conFoto: true,
        descripcion: 'Una columna, encabezado con corte y títulos con línea. Ocupa una hoja o dos, según tu contenido.',
        nota: 'Una sola columna, con un encabezado de color que se dibuja sin texto. Superó nuestras pruebas de extracción de texto y de orden.',
    },
    {
        id: 'moderno', nombre: 'Moderno', colorBase: 'petroleo', conFoto: true,
        descripcion: 'Cabecera de figuras de color con tu nombre y tus datos de contacto, tu foto a la derecha, títulos en píldoras y habilidades en etiquetas. Una sola columna. Ocupa una hoja o dos, según tu contenido.',
        nota: 'Usa figuras de color, iconos y etiquetas, que no se leen como texto. Superó nuestras pruebas de extracción de texto y de orden.',
    },
    {
        id: 'creativo', nombre: 'Creativo', colorBase: 'terracota', conFoto: true,
        descripcion: 'Tarjetas de color una debajo de otra, tu foto sobre un panel de color, y niveles con puntos y anillos. Ocupa una hoja o dos, según tu contenido.',
        nota: 'Usa tarjetas, iconos y círculos de nivel, que no se leen como texto; cada nivel también va escrito. Superó nuestras pruebas de extracción de texto y de orden.',
    },
];

// Textos de la pantalla de Revisión sobre foto y extensión.
const DISENO_POR_DEFECTO = 'profesional';
export const NOTA_FOTO = 'Tu foto se guarda solo en este dispositivo: no se sube a SIGA. Para verla en otro dispositivo, súbela allí también.';
export const NOTA_SIN_FOTO = 'Sin foto, tu CV lleva este adorno de color. Si subes una, ocupa su lugar.';
// Extensión: no es un error ni una advertencia. El CV ocupa las hojas que pida su contenido; la letra no se reduce para que quepa en una.
export const AVISO_HOJAS = 'Cada hoja mantiene letra y espacios cómodos de leer.';
export const CONSEJO_IMPRIMIR = 'Al imprimir o guardar en PDF: tamaño A4, escala 100 % y sin encabezados ni pies de página.';
export const AVISO_HOJA_VACIA = 'Tu última hoja tiene muy poco contenido. Si quieres, revisa los espacios o el contenido para aprovechar mejor la distribución.';
export const AVISO_FOTO_NO_GUARDADA = 'La foto se verá mientras tengas esta página abierta, pero tu navegador no permitió guardarla en este dispositivo.';
export const AVISO_FOTO_ERROR = 'No pudimos usar esa imagen. Prueba con otra foto (JPG, PNG o WebP).';

// ac/tint/line los usan los cuatro diseños. c2 y c3 son dos tonos de acompañamiento que usa solo el Creativo
// (c2: herramientas y puntos de nivel; c3: habilidades personales). Cada color los trae elegidos para que no choquen con su acento.
const C2 = { ac: '#E9B44C', bg: '#FBF0D3', tx: '#7A5612' };    // arena
const C3 = { ac: '#5E8C6A', bg: '#E3F0E6', tx: '#2F5A3B' };    // salvia
const C3_CORAL = { ac: '#D9775A', bg: '#FBE6DF', tx: '#8A3A24' };   // para el verde petróleo, donde la salvia quedaría apagada
export const COLORES = {
    violeta:   { nombre: 'Violeta',        ac: '#4C2A85', tint: '#ECE7F5', line: '#CFC4E6', c2: C2, c3: C3 },
    petroleo:  { nombre: 'Verde petróleo', ac: '#0F6B63', tint: '#E3F1EE', line: '#BFDCD6', c2: C2, c3: C3_CORAL },
    vino:      { nombre: 'Vino',           ac: '#8A2342', tint: '#F6E6EB', line: '#E4BFCB', c2: C2, c3: C3 },
    terracota: { nombre: 'Terracota',      ac: '#B4532A', tint: '#FAEBE2', line: '#EBC8B5', c2: C2, c3: C3 },
    azul:      { nombre: 'Azul',           ac: '#23395B', tint: '#E6ECF4', line: '#C5D1E2', c2: C2, c3: C3 },
};

// Mezcla de dos colores #rrggbb: pct = cuánto del segundo color (0–1).
function mezcla(a, b, pct) {
    const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [n(a), n(b)];
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * pct).toString(16).padStart(2, '0')).join('');
}

// Diseño elegido (o el Clásico si no hay nada válido guardado: es el que ya veían quienes nunca eligieron) y color elegido (o el propio del diseño).
export function disenoDe(ajustes) {
    const id = (ajustes && ajustes.diseno) || '';
    return DISENOS.find((d) => d.id === id) || DISENOS.find((d) => d.id === DISENO_POR_DEFECTO);
}
export function colorDe(ajustes, diseno = disenoDe(ajustes)) {
    const id = (ajustes && ajustes.color) || '';
    return COLORES[id] ? id : diseno.colorBase;
}

// Variables CSS de la hoja: color de acento y espaciado (el espaciado lo recorta el ajuste automático a una página).
export function variablesHoja(colorId, params = {}) {
    const c = COLORES[colorId] || COLORES.violeta;
    const v = { '--ac': c.ac, '--tint': c.tint, '--line': c.line };
    // Solo los usa el Creativo: acento oscuro (para texto), fondo de las etiquetas y los dos tonos de acompañamiento.
    v['--ac-dk'] = mezcla(c.ac, '#000000', 0.3);
    v['--tint2'] = mezcla('#ffffff', c.ac, 0.2);
    v['--c2'] = c.c2.ac; v['--c2-bg'] = c.c2.bg; v['--c2-tx'] = c.c2.tx;
    v['--c3'] = c.c3.ac; v['--c3-bg'] = c.c3.bg; v['--c3-tx'] = c.c3.tx;
    if (params.fs) v['--cv-fs'] = `${params.fs}pt`;
    if (params.sec) v['--cv-sec'] = String(params.sec);
    if (params.lh) v['--cv-lh'] = String(params.lh);
    if (params.gp) v['--cv-gp'] = String(params.gp);
    return v;
}
export const estiloEnLinea = (vars) => Object.entries(vars).map(([k, x]) => `${k}:${x}`).join(';');

// ───────────── íconos (decorativos, nunca llevan texto) ─────────────
const ICONOS = {
    mail: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M9 11a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/>',
    linkedin: '<path d="M8 11v5"/><path d="M8 8v.01"/><path d="M12 16v-5"/><path d="M16 16v-3a2 2 0 1 0-4 0"/><path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    school: '<path d="M22 9L12 5 2 9l10 4 10-4v6"/><path d="M6 10.6V16a6 3 0 0 0 12 0v-5.4"/>',
    folder: '<path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"/>',
    briefcase: '<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13a20 20 0 0 0 18 0"/>',
    certificate: '<path d="M12 15m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/><path d="M10 7h4"/><path d="M10 18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"/><path d="M9 20l3-1.5 3 1.5"/>',
    user: '<path d="M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>',
    bolt: '<path d="M13 3v7h6l-8 11v-7H5z"/>',
    idioma: '<path d="M4 5h7"/><path d="M9 3v2c0 4.4-2.2 8-5 8"/><path d="M5 9c0 2.1 3 3.9 6.7 4"/><path d="M12 20l4-9 4 9"/><path d="M19.1 18h-6.2"/>',
};
const ico = (nombre) => `<svg class="cv-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONOS[nombre] || ''}</svg>`;

// ───────────── datos de la hoja (los mismos para los cuatro diseños) ─────────────
const t = (v) => (typeof v === 'string' ? v.trim() : '');
const lineas = (v) => t(v).split(/\n+/).map(t).filter(Boolean);
const esFotoValida = (v) => typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);

function datosHoja(cv) {
    const d = cv.datos || {}, f = cv.formacion || {};
    const { periodo, situacion } = periodoFormacion(f);
    const carrera = t(f.carrera);
    const hayFormacion = !!(t(f.universidad) || carrera || t(f.ingreso) || t(f.egreso) || f.egresado === true || lineasFormacion(f).length > 0);

    const hab = (cv.habilidades || []).filter((h) => t(h.nombre));
    const de = (cat) => hab.filter((h) => h.categoria === cat);
    const conNivel = (h) => t(h.nombre) + (t(h.nivel) ? ` (${t(h.nivel).toLowerCase()})` : '');

    const contacto = [
        ['mail', t(d.correo)], ['phone', t(d.telefono)], ['linkedin', t(d.linkedin)], ['github', t(d.github)], ['pin', t(d.distrito)],
    ].filter(([, x]) => x).map(([icono, texto]) => ({ icono, texto }));

    const r = {
        nombre: t(d.nombre) || 'Tu nombre',
        subtitulo: carrera ? (situacion ? `${situacion} de ${carrera}` : carrera) : '',
        contacto,
        perfil: lineas((cv.perfil || {}).texto),
        formacion: hayFormacion ? { universidad: t(f.universidad), carrera, situacion, periodo, detalles: lineasFormacion(f) } : null,
        proyectos: (cv.proyectos || []).filter(proyectoEnCV).filter((p) => t(p.nombre) || t(p.queHiciste) || t(p.herramientas) || t(p.evidencia))
            .map((p) => ({ nombre: t(p.nombre), fecha: periodoProyecto(p), queHiciste: t(p.queHiciste), evidencia: t(p.evidencia), herramientas: t(p.herramientas) })),
        grupos: agruparPorOrganizacion((cv.experiencias || []).filter((e) => e.enCV !== false && (t(e.puesto) || t(e.queHiciste))))
            .map((g) => ({ organizacion: g.organizacion, cargos: g.cargos.map((e) => ({ puesto: t(e.puesto), organizacion: t(e.organizacion), fecha: periodoDe(e, 'Actualidad'), queHiciste: t(e.queHiciste) })) })),
        certificaciones: (cv.certificaciones || []).filter((c) => c.enCV !== false && (t(c.nombre) || t(c.institucion))),
        habilidades: {
            tecnica: de('tecnica').map(conNivel),
            herramienta: de('herramienta').map(conNivel),
            personal: de('personal').map((h) => t(h.nombre)),
            idioma: de('idioma').map((h) => {
                const dentro = [t(h.nivel).toLowerCase(), detalleIdioma(h)].filter(Boolean).join('; ');
                return t(h.nombre) + (dentro ? ` (${dentro})` : '');
            }),
        },
    };
    r.experiencias = r.grupos.flatMap((g) => g.cargos.map((e) => ({ ...e, organizacion: g.organizacion || e.organizacion })));
    return r;
}

const claseNombre = (n) => (n.length <= 16 ? 'cv-n1' : n.length <= 22 ? 'cv-n2' : n.length <= 30 ? 'cv-n3' : 'cv-n4');

// Texto de una descripción: una línea → párrafo; varias → viñetas.
function queHiciste(texto) {
    const ls = lineas(texto);
    if (!ls.length) return '';
    if (ls.length === 1) return `<p class="cv-p">${esc(ls[0])}</p>`;
    return '<ul class="cv-ul">' + ls.map((l) => `<li>${esc(l)}</li>`).join('') + '</ul>';
}
const parrafos = (ls) => ls.map((l) => `<p class="cv-p">${esc(l)}</p>`).join('');
// Datos de contacto clicables en el PDF. El texto que se ve no cambia; solo se agrega el enlace cuando se puede armar uno seguro.
function hrefContacto(c) {
    const x = (c.texto || '').trim();
    if (!x || /\s/.test(x)) return '';
    if (c.icono === 'mail') return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(x) ? `mailto:${x}` : '';
    if (c.icono === 'linkedin' || c.icono === 'github') {
        if (esEnlaceWeb(x)) return x;
        return /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+\/\S+$/i.test(x) && esEnlaceWeb('https://' + x) ? 'https://' + x : '';
    }
    return '';
}
const textoContacto = (c) => {
    const h = hrefContacto(c);
    return h ? `<a href="${esc(h)}" rel="noopener noreferrer" target="_blank">${(c.icono === 'linkedin' || c.icono === 'github') ? urlLegible(c.texto) : esc(c.texto)}</a>` : esc(c.texto);
};
const sub = (txt) => (txt ? `<p class="cv-p cv-suave">${txt}</p>` : '');

function itemsCertificaciones(lista) {
    return '<ul class="cv-ul">' + lista.map((c) => {
        const nombre = esc(t(c.nombre)) + (TIPO_CERT[t(c.tipo)] ? ` (${TIPO_CERT[t(c.tipo)]})` : '');
        const horas = /^\d+([.,]\d+)?$/.test(t(c.horas)) ? `${t(c.horas)} horas` : t(c.horas);
        const resto = [esc(t(c.institucion)), esc(t(c.anio)), esc(horas)].filter(Boolean).join(' · ');
        const enlace = esEnlaceWeb(c.enlace) ? ` — <a href="${esc(t(c.enlace))}" rel="noopener noreferrer" target="_blank">${urlLegible(c.enlace)}</a>` : '';
        return `<li>${[nombre, resto].filter(Boolean).join(' · ')}${enlace}</li>`;
    }).join('') + '</ul>';
}

function htmlFoto(op, clase) {
    if (esFotoValida(op.foto)) return `<img class="cv-foto ${clase}" src="${op.foto}" alt="">`;
    return '';
}
const hayFoto = (op) => esFotoValida(op.foto);

const VACIO = '<p class="cv-p cv-suave">Tu CV aparecerá aquí a medida que completes los pasos.</p>';

// ───────────── orden de lectura compartido ─────────────
// Los cuatro diseños leen las secciones en esta misma secuencia (después del nombre y el contacto, que van siempre primero).
// Las secciones que no existen se omiten sin dejar títulos vacíos. El orden se puede cambiar con opciones.orden (lo usará el punto 2 del plan).
export const ORDEN_SECCIONES = ['perfil', 'formacion', 'proyectos', 'experiencia', 'certificaciones', 'habilidades', 'idiomas'];
const enOrden = (bloques, op) => {
    const orden = Array.isArray(op && op.orden) && op.orden.length ? op.orden : ORDEN_SECCIONES;
    return orden.map((k) => bloques[k] || '').filter(Boolean);
};

// ───────────── diseño Clásico (id «profesional»): una columna ─────────────
function htmlProfesional(cv, op) {
    const h = datosHoja(cv);
    const conFoto = hayFoto(op);
    const bloques = {};
    const sec = (clave, titulo, contenido) => { bloques[clave] = `<section class="pf-sec"><h2 class="pf-h2">${esc(titulo)}</h2>${contenido}</section>`; };
    // Cada fila se lee en este orden: título, segunda línea, fecha, detalle. La fecha va a la derecha por la rejilla del CSS, no por su lugar en el HTML.
    const fila = (titulo, segunda, fecha, detalle) => `<div class="pf-item"><div class="pf-fila">${titulo ? `<div class="pf-t">${titulo}</div>` : ''}${segunda ? `<div class="pf-o">${segunda}</div>` : ''}${fecha ? `<p class="pf-fecha">${esc(fecha)}</p>` : ''}${detalle ? `<div class="pf-d">${detalle}</div>` : ''}</div></div>`;
    const lista = (titulo, items) => `<div class="pf-hab-g"><p class="cv-p"><strong>${esc(titulo)}:</strong> ${items.map(esc).join(' · ')}</p></div>`;

    if (h.perfil.length) sec('perfil', 'Perfil profesional', parrafos(h.perfil));
    if (h.formacion) {
        const f = h.formacion;
        const l2 = [f.carrera, f.situacion].filter(Boolean).join(' · ');
        sec('formacion', 'Formación académica', fila(f.universidad ? `<p class="cv-p"><strong>${esc(f.universidad)}</strong></p>` : '', sub(esc(l2)), f.periodo,
            f.detalles.map((x) => sub(esc(x))).join('')));
    }
    if (h.proyectos.length) {
        sec('proyectos', 'Proyectos', h.proyectos.map((p) => fila(p.nombre ? `<p class="cv-p"><strong>${esc(p.nombre)}</strong></p>` : '', '', p.fecha,
            queHiciste(p.queHiciste)
            + (p.evidencia ? sub(`Resultado o evidencia: ${conEnlaces(p.evidencia)}`) : '')
            + (p.herramientas ? sub(`<strong>Herramientas:</strong> ${esc(p.herramientas)}`) : ''))).join(''));
    }
    if (h.grupos.length) {
        sec('experiencia', 'Experiencia', h.grupos.map((gr) => {
            if (gr.cargos.length === 1) {
                const e = gr.cargos[0];
                return fila(e.puesto ? `<p class="cv-p"><strong>${esc(e.puesto)}</strong></p>` : '', e.organizacion ? sub(esc(e.organizacion)) : '', e.fecha, queHiciste(e.queHiciste));
            }
            // Varios cargos en una misma organización: primero la organización y debajo cada cargo con su periodo y su texto.
            return `<div class="pf-item pf-grupo"><p class="cv-p pf-org"><strong>${esc(gr.organizacion)}</strong></p>`
                + gr.cargos.map((e) => fila(e.puesto ? `<p class="cv-p"><strong>${esc(e.puesto)}</strong></p>` : '', '', e.fecha, queHiciste(e.queHiciste))).join('') + '</div>';
        }).join(''));
    }
    if (h.certificaciones.length) sec('certificaciones', 'Certificaciones', itemsCertificaciones(h.certificaciones));
    const g = h.habilidades;
    const grupos = [['Conocimientos', g.tecnica], ['Herramientas', g.herramienta], ['Habilidades personales', g.personal]].filter(([, l]) => l.length);
    if (grupos.length) sec('habilidades', 'Habilidades', '<div class="pf-hab">' + grupos.map(([titulo, l]) => lista(titulo, l)).join('') + '</div>');
    if (g.idioma.length) sec('idiomas', 'Idiomas', '<div class="pf-hab">' + g.idioma.map((x) => `<p class="cv-p">${esc(x)}</p>`).join('') + '</div>');
    const cuerpo = enOrden(bloques, op);
    if (!cuerpo.length) cuerpo.push(VACIO);

    const contacto = h.contacto.map((c) => `<span class="pf-c">${ico(c.icono)}<span>${textoContacto(c)}</span></span>`).join('');
    // Con foto: círculo blanco y el arco de color. Sin foto: el mismo arco (mismo tamaño) con anillos finos y más suaves en su lugar.
    const arco = (r) => `M 176.25 ${(28.3 - r).toFixed(2)} A ${r} ${r} 0 1 1 ${(176.25 - r).toFixed(2)} 28.3`;
    const decor = '<svg class="pf-deco" viewBox="0 0 210 60" aria-hidden="true" focusable="false">'
        + (conFoto
            ? `<circle cx="176.25" cy="28.3" r="18.75" fill="#fff"/><path d="${arco(23.25)}" style="fill:none;stroke:var(--ac);stroke-width:.95;stroke-linecap:round"/>`
            : `<g fill="none" stroke-linecap="round"><path d="${arco(23.25)}" stroke="var(--ac)" stroke-width=".95"/><path d="${arco(17.5)}" stroke="var(--ac)" stroke-width=".55"/><path d="${arco(12)}" stroke="var(--ac)" stroke-width=".4"/>`
              + '<circle cx="176.25" cy="28.3" r="17.5" stroke="#fff" stroke-width=".55" opacity=".55"/><circle cx="176.25" cy="28.3" r="12" stroke="#fff" stroke-width=".45" opacity=".55"/></g><circle cx="176.25" cy="28.3" r="3.2" fill="var(--ac)"/>')
        + '</svg>';
    // El nombre, el subtítulo y el contacto van en el flujo normal (no posicionados): así el nombre sale primero en el texto del PDF.
    // Solo lo decorativo (círculo y foto) se posiciona.
    return '<div class="pf pf-con-foto">'
        + '<header class="pf-cab"><div class="pf-banda"></div>'
        + `<div class="pf-tit"><h1 class="pf-nombre ${claseNombre(h.nombre)}">${esc(h.nombre)}</h1>${h.subtitulo ? `<p class="pf-sub">${esc(h.subtitulo)}</p>` : ''}</div>`
        + (contacto ? `<p class="pf-contacto">${contacto}</p>` : '')
        + decor + htmlFoto(op, 'pf-foto')
        + '</header>'
        + `<div class="pf-cuerpo">${cuerpo.join('')}</div></div>`;
}

// ───────────── diseño Moderno: cabecera de figuras de color y una sola columna ─────────────
function nombreEnDos(nombre) {
    const p = nombre.split(/\s+/).filter(Boolean);
    if (p.length <= 1) return { a: nombre, b: '' };
    const k = p.length >= 4 ? 2 : 1;
    return { a: p.slice(0, k).join(' '), b: p.slice(k).join(' ') };
}

// Figuras de la cabecera del Moderno (decorativas: van al final de la cabecera, así el nombre sigue siendo lo primero que se lee).
// Los tonos oscuros quedan a la izquierda, bajo el texto blanco; la figura clara solo está a la derecha, donde no hay texto.
const FONDO_MODERNO = '<svg class="md-fondo" viewBox="0 0 210 54" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
    + '<defs><filter id="mdSombra" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="1.1"/></filter></defs>'
    + '<polygon points="0,26 210,4.7 210,51.2 168.7,38.4 0,51" fill="var(--ac)"/>'
    + '<polygon points="0,0 210,0 210,4.7 0,26" fill="var(--ac)"/><polygon points="0,0 210,0 210,4.7 0,26" fill="var(--ac-dk)" opacity=".6"/>'
    + '<polygon points="110.5,14.8 168.7,38.4 0,51" fill="var(--ac-dk)" opacity=".2"/>'
    + '<polygon points="168.7,39.6 210,52.4 207,54 167.4,41" fill="#000" opacity=".26" filter="url(#mdSombra)"/>'
    + '<polygon points="110.5,14.8 210,4.7 210,51.2" fill="var(--ac)"/><polygon points="110.5,14.8 210,4.7 210,51.2" fill="#fff" opacity=".62"/>'
    + '<g fill="none" stroke="#fff" stroke-width=".45" opacity=".5"><path d="M 110.5 14.8 L 168.7 38.4"/><path d="M 110.5 14.8 L 210 51.2"/></g></svg>';

function htmlModerno(cv, op) {
    const h = datosHoja(cv);
    const conFoto = hayFoto(op);
    const { a, b } = nombreEnDos(h.nombre);
    const g = h.habilidades;

    const bloques = {};
    const pastilla = (icono, titulo) => `<h2 class="md-h2"><span class="md-pil">${ico(icono)}<span>${esc(titulo)}</span></span></h2>`;
    const sec = (clave, icono, titulo, contenido) => { bloques[clave] = `<section class="md-sec">${pastilla(icono, titulo)}${contenido}</section>`; };
    // Orden de lectura de cada ítem: título, segunda línea, fecha, detalle.
    const item = (titulo, segunda, fecha, detalle) => `<div class="md-item">${titulo}${segunda}${fecha ? `<span class="md-fecha">${esc(fecha)}</span>` : ''}${detalle}</div>`;
    const negrita = (x) => (x ? `<p class="cv-p"><strong>${esc(x)}</strong></p>` : '');

    if (h.perfil.length) sec('perfil', 'user', 'Perfil profesional', `<div class="md-perfil">${parrafos(h.perfil)}</div>`);
    if (h.formacion) {
        const f = h.formacion;
        const l2 = [f.carrera, f.situacion].filter(Boolean).join(' · ');
        sec('formacion', 'school', 'Formación académica', item(negrita(f.universidad), sub(esc(l2)), f.periodo, f.detalles.map((x) => sub(esc(x))).join('')));
    }
    if (h.proyectos.length) {
        sec('proyectos', 'folder', 'Proyectos', h.proyectos.map((p) => item(negrita(p.nombre), '', p.fecha,
            queHiciste(p.queHiciste)
            + (p.evidencia ? sub(`Resultado o evidencia: ${conEnlaces(p.evidencia)}`) : '')
            + (p.herramientas ? sub(`<strong>Herramientas:</strong> ${esc(p.herramientas)}`) : ''))).join(''));
    }
    if (h.grupos.length) {
        sec('experiencia', 'briefcase', 'Experiencia', h.grupos.map((gr) => {
            if (gr.cargos.length === 1) {
                const e = gr.cargos[0];
                return item(negrita(e.puesto), e.organizacion ? sub(esc(e.organizacion)) : '', e.fecha, queHiciste(e.queHiciste));
            }
            // Varios cargos en una misma organización: la organización una vez y debajo cada cargo con su periodo y su texto.
            return `<div class="md-grupo">${negrita(gr.organizacion)}`
                + gr.cargos.map((e) => item(negrita(e.puesto), '', e.fecha, queHiciste(e.queHiciste))).join('') + '</div>';
        }).join(''));
    }
    if (h.certificaciones.length) sec('certificaciones', 'certificate', 'Certificaciones', itemsCertificaciones(h.certificaciones));

    const chips = (l) => l.map((x) => `<span class="md-chip">${esc(x)}</span>`).join('<span class="md-sep">·</span> ');   // con un «·» visible entre etiquetas: en el texto del PDF cada habilidad queda separada de la siguiente
    const grupo = (titulo, l) => (l.length ? `<p class="md-chips"><span class="md-sh">${esc(titulo)}:</span> ${chips(l)}</p>` : '');
    const habil = grupo('Conocimientos', g.tecnica) + grupo('Herramientas', g.herramienta) + grupo('Personales', g.personal);
    if (habil) sec('habilidades', 'bolt', 'Habilidades', habil);
    if (g.idioma.length) sec('idiomas', 'idioma', 'Idiomas', `<p class="md-chips">${chips(g.idioma)}</p>`);

    const principal = enOrden(bloques, op);
    if (!principal.length) principal.push(VACIO);
    const contacto = h.contacto.length ? `<p class="md-contacto">${h.contacto.map((c) => `<span class="md-c">${ico(c.icono)}<span>${textoContacto(c)}</span></span>`).join('')}</p>` : '';

    // Una sola columna de lectura: encabezado (nombre, subtítulo, contacto) y luego las secciones en el orden compartido.
    // Lo único posicionado es la foto, que es decorativa. La franja de color de la izquierda es el fondo de la hoja.
    return `<div class="md${conFoto ? ' md-con-foto' : ''}">`
        + `<header class="md-cab"><h1 class="md-nombre ${claseNombre(h.nombre)}"><span class="md-a">${esc(a)}</span>${b ? ` <span class="md-b">${esc(b)}</span>` : ''}</h1>${h.subtitulo ? `<p class="md-sub">${esc(h.subtitulo)}</p>` : ''}${contacto}${FONDO_MODERNO}</header>`
        + `<main class="md-pri">${principal.join('')}</main>`
        + htmlFoto(op, 'md-foto')
        + '</div>';
}

// ───────────── diseño Creativo: cabecera con panel curvo y foto + tarjetas una debajo de otra ─────────────
const NIVEL_N = { 'básico': 1, 'intermedio': 2, 'avanzado': 3 };
const nivelN = (h) => NIVEL_N[t(h.nivel).toLowerCase()] || 0;

function htmlCreativo(cv, op) {
    const h = datosHoja(cv);
    const { a, b } = nombreEnDos(h.nombre);
    const hab = (cv.habilidades || []).filter((x) => t(x.nombre));
    const de = (cat) => hab.filter((x) => x.categoria === cat);
    const g = h.habilidades;

    const tarjeta = (clase, icono, titulo, contenido) => `<section class="cr-card ${clase}"><h2 class="cr-ti"><span class="cr-md">${ico(icono)}</span>${esc(titulo)}</h2>${contenido}</section>`;
    const chips = (l, k) => l.map((x) => `<span class="cr-chip ${k}">${esc(x)}</span>`).join('<span class="cr-sep">·</span> ');   // el «·» visible separa cada habilidad en el texto del PDF
    const rotulo = (txt) => `<span class="cr-sh">${esc(txt)}:</span> `;
    const lleno = (lista) => lista.length > 0;

    const idiomas = de('idioma');

    // Cabecera.
    // Sin foto: anillos finos y puntos en blanco sobre el panel de color (decoración, va al final de la cabecera). Con foto: la foto ocupa su lugar.
    const foto = esFotoValida(op.foto) ? `<img class="cv-foto cr-foto" src="${op.foto}" alt="">` : '';
    const adorno = foto ? '' : '<svg class="cr-adorno" viewBox="133 0 60 44" aria-hidden="true" focusable="false"><g fill="none" stroke="#fff" stroke-width=".5">'
        + '<circle cx="193" cy="22" r="12" opacity=".55"/><circle cx="193" cy="22" r="22" opacity=".42"/><circle cx="193" cy="22" r="32" opacity=".3"/><circle cx="193" cy="22" r="42" opacity=".2"/></g>'
        + '<circle cx="193" cy="22" r="6" fill="#fff" opacity=".35"/><g fill="#fff"><circle cx="171" cy="22" r="1.1" opacity=".7"/><circle cx="165" cy="12" r=".9" opacity=".55"/><circle cx="165" cy="32" r=".9" opacity=".55"/></g></svg>';
    const contacto = h.contacto.map((c) => `<span class="cr-c">${ico(c.icono)}<span>${textoContacto(c)}</span></span>`).join('');
    const cabecera = '<header class="cr-cab">'
        + `<div class="cr-tit"><h1 class="cr-nombre ${claseNombre(h.nombre)}"><span class="cr-a">${esc(a)}</span>${b ? ` <span class="cr-b">${esc(b)}</span>` : ''}</h1>${h.subtitulo ? `<p class="cr-sub">${esc(h.subtitulo)}</p>` : ''}</div>`
        + (contacto ? `<p class="cr-contacto">${contacto}</p>` : '')
        + adorno + '</header>';

    // Fila de arriba: perfil + formación.
    const f = h.formacion;
    const bloqueFormacion = f ? tarjeta('cr-o', 'school', 'Formación académica',
        (f.universidad ? `<p class="cv-p"><strong>${esc(f.universidad)}</strong></p>` : '')
        + sub(esc([f.carrera, f.situacion].filter(Boolean).join(' · ')))
        + (f.periodo ? `<span class="cr-yr">${esc(f.periodo)}</span>` : '')
        + f.detalles.map((x) => sub(esc(x))).join('')) : '';
    const bloquePerfil = h.perfil.length ? tarjeta('cr-t', 'user', 'Perfil profesional', parrafos(h.perfil)) : '';
    const envolver = (x) => (x ? `<div class="cr-s6">${x}</div>` : '');

    // Proyectos: tarjetas con franja de color arriba, una debajo de otra.
    const proyectos = h.proyectos.length
        ? `<div class="cr-s6"><h2 class="cr-ti cr-ti-s"><span class="cr-md">${ico('folder')}</span>Proyectos</h2><div class="cr-proys">`
        + h.proyectos.map((p, i) => '<article class="cr-pj"><div class="cr-bar' + (i % 2 ? ' cr-bar2' : '') + '"></div><div class="cr-in">'
            + `<div class="cr-tt">${p.nombre ? `<strong>${esc(p.nombre)}</strong>` : '<span></span>'}${p.fecha ? `<span class="cr-f">${esc(p.fecha)}</span>` : ''}</div>`
            + queHiciste(p.queHiciste)
            + (p.evidencia ? sub(`Resultado o evidencia: ${conEnlaces(p.evidencia)}`) : '')
            + (p.herramientas ? `<div class="cr-chips"><span class="cr-hl">Herramientas:</span> ${chips(p.herramientas.split(/\s*[,;·]\s*/).filter(Boolean), 'cr-k2')}</div>` : '')
            + '</div></article>').join('')
        + '</div></div>' : '';

    // Columna izquierda: experiencia, idiomas. Columna derecha: habilidades, certificaciones.
    const bl = {};
    if (h.grupos.length) {
        const rol = (e) => `<div class="cr-rol">${e.puesto ? `<p class="cv-p"><strong>${esc(e.puesto)}</strong></p>` : ''}${e.fecha ? sub(esc(e.fecha)) : ''}${queHiciste(e.queHiciste)}</div>`;
        bl.experiencia = (tarjeta('cr-o', 'briefcase', 'Experiencia', h.grupos.map((gr) => {
            if (gr.cargos.length === 1) {
                const e = gr.cargos[0];
                return '<div class="cr-tl">' + (e.puesto ? `<p class="cv-p"><strong>${esc(e.puesto)}</strong></p>` : '')
                    + sub(esc([e.organizacion, e.fecha].filter(Boolean).join(' · '))) + queHiciste(e.queHiciste) + '</div>';
            }
            // Varios cargos en una misma organización: la organización una vez y debajo cada cargo con su periodo y su texto.
            return `<div class="cr-tl"><p class="cv-p"><strong>${esc(gr.organizacion)}</strong></p>${gr.cargos.map(rol).join('')}</div>`;
        }).join('')));
    }
    if (idiomas.length) {
        bl.idiomas = (tarjeta('cr-o', 'idioma', 'Idiomas', '<div class="cr-idiomas">' + idiomas.map((x) => {
            const n = nivelN(x);
            const detalle = detalleIdioma(x);
            const anillo = n ? `<svg class="cr-anillo" viewBox="0 0 42 42" aria-hidden="true" focusable="false"><circle cx="21" cy="21" r="16" class="cr-pista"/><circle cx="21" cy="21" r="16" class="cr-arco" stroke-dasharray="${(100.5 * n / 3).toFixed(1)} 100.5" transform="rotate(-90 21 21)"/></svg>` : '';
            return `<div class="cr-idi">${anillo}<span><strong>${esc(t(x.nombre))}</strong>${t(x.nivel) ? ` <span class="cv-suave">(${esc(t(x.nivel).toLowerCase())})</span>` : ''}${detalle ? ` · <span class="cv-suave cr-det">${esc(detalle)}</span>` : ''}</span></div>`;
        }).join('') + '</div>'));
    }
    const herr = de('herramienta');
    if (lleno(g.tecnica) || lleno(herr) || lleno(g.personal)) {
        bl.habilidades = (tarjeta('cr-t', 'bolt', 'Habilidades',
            (lleno(g.tecnica) ? `<div class="cr-chips">${rotulo('Conocimientos')}${chips(g.tecnica, 'cr-k1')}</div>` : '')
            + (lleno(herr) ? `<p class="cr-sh">Herramientas:</p>` + herr.map((x) => {
                const n = nivelN(x);
                const nivel = n ? t(x.nivel).toLowerCase() : '';
                const pts = n ? `<span class="cr-pts" aria-hidden="true">${[1, 2, 3].map((k) => `<u${k > n ? ' class="of"' : ''}></u>`).join('')}</span>` : '';
                // El nivel va escrito igual que en los otros diseños («Excel (avanzado)»); los puntos lo repiten, pero ya no son lo único que lo dice.
                return `<div class="cr-hr"><span>${esc(t(x.nombre))}${nivel ? ` (${esc(nivel)})` : ''}</span>${pts}</div>`;
            }).join('') : '')
            + (lleno(g.personal) ? `<div class="cr-chips">${rotulo('Personales')}${chips(g.personal, 'cr-k3')}</div>` : '')));
    }
    if (h.certificaciones.length) bl.certificaciones = (tarjeta('cr-o', 'certificate', 'Certificaciones', itemsCertificaciones(h.certificaciones)));
    // Las tarjetas van una debajo de otra, en el orden compartido: así hay una sola secuencia de lectura.
    const cuerpo = enOrden({ perfil: envolver(bloquePerfil), formacion: envolver(bloqueFormacion), proyectos, experiencia: envolver(bl.experiencia),
        certificaciones: envolver(bl.certificaciones), habilidades: envolver(bl.habilidades), idiomas: envolver(bl.idiomas) }, op).join('');
    return `<div class="cr">${cabecera}<div class="cr-g">${cuerpo || `<div class="cr-s6">${VACIO}</div>`}</div>${foto}</div>`;
}

// ───────────── diseño Sencillo: solo texto y líneas, sin foto ni iconos ─────────────
function htmlSencillo(cv, op) {
    const h = datosHoja(cv);
    const bloques = {};
    const sec = (clave, titulo, contenido) => { bloques[clave] = `<section class="sn-sec"><h2 class="sn-h2">${esc(titulo)}</h2>${contenido}</section>`; };
    const negrita = (x) => (x ? `<strong>${esc(x)}</strong>` : '');
    const linea = (...partes) => { const x = partes.filter(Boolean).join(' · '); return x ? `<p class="cv-p">${x}</p>` : ''; };
    const item = (...partes) => `<div class="sn-item">${partes.filter(Boolean).join('')}</div>`;

    if (h.perfil.length) sec('perfil', 'Perfil profesional', parrafos(h.perfil));
    if (h.formacion) {
        const f = h.formacion;
        sec('formacion', 'Formación académica', item(
            linea(negrita(f.universidad), esc([f.carrera, f.situacion].filter(Boolean).join(' · '))),
            sub(esc(f.periodo || '')), f.detalles.map((x) => sub(esc(x))).join('')));
    }
    if (h.proyectos.length) {
        sec('proyectos', 'Proyectos', h.proyectos.map((p) => item(
            linea(negrita(p.nombre)), sub(esc(p.fecha || '')), queHiciste(p.queHiciste),
            p.evidencia ? sub(`Resultado o evidencia: ${conEnlaces(p.evidencia)}`) : '',
            p.herramientas ? sub(`<strong>Herramientas:</strong> ${esc(p.herramientas)}`) : '')).join(''));
    }
    if (h.grupos.length) {
        sec('experiencia', 'Experiencia', h.grupos.map((gr) => {
            if (gr.cargos.length === 1) {
                const e = gr.cargos[0];
                return item(linea(negrita(e.puesto), esc(e.organizacion || '')), sub(esc(e.fecha || '')), queHiciste(e.queHiciste));
            }
            // Varios cargos en una misma organización: la organización una vez y debajo cada cargo con su periodo y su texto.
            return `<div class="sn-item sn-grupo">${linea(negrita(gr.organizacion))}`
                + gr.cargos.map((e) => item(linea(negrita(e.puesto)), sub(esc(e.fecha || '')), queHiciste(e.queHiciste))).join('') + '</div>';
        }).join(''));
    }
    if (h.certificaciones.length) sec('certificaciones', 'Certificaciones', itemsCertificaciones(h.certificaciones));
    const g = h.habilidades;
    const grupo = (titulo, l) => (l.length ? `<p class="cv-p"><strong>${esc(titulo)}:</strong> ${l.map(esc).join(' · ')}</p>` : '');
    const habil = grupo('Conocimientos', g.tecnica) + grupo('Herramientas', g.herramienta) + grupo('Personales', g.personal);
    if (habil) sec('habilidades', 'Habilidades', habil);
    if (g.idioma.length) sec('idiomas', 'Idiomas', `<p class="cv-p">${g.idioma.map(esc).join(' · ')}</p>`);
    const cuerpo = enOrden(bloques, op);
    if (!cuerpo.length) cuerpo.push(VACIO);

    // Todo en el flujo normal: nombre, subtítulo y contacto primero, y luego las secciones en el orden compartido. Nunca lleva foto.
    const contacto = h.contacto.map((c) => textoContacto(c)).join(' · ');
    return '<div class="sn">'
        + `<header class="sn-cab"><h1 class="sn-nombre ${claseNombre(h.nombre)}">${esc(h.nombre)}</h1>${h.subtitulo ? `<p class="sn-sub">${esc(h.subtitulo)}</p>` : ''}${contacto ? `<p class="sn-contacto">${contacto}</p>` : ''}</header>`
        + `<div class="sn-cuerpo">${cuerpo.join('')}</div></div>`;
}

// ───────────── entrada principal ─────────────
// opciones: { diseno: 'sencillo' | 'profesional' (Clásico) | 'moderno' | 'creativo', foto: 'data:image/jpeg;base64,…' | null }
export function htmlHoja(cv = {}, opciones = {}) {
    if (opciones.diseno === 'moderno') return htmlModerno(cv, opciones);
    if (opciones.diseno === 'creativo') return htmlCreativo(cv, opciones);
    if (opciones.diseno === 'sencillo') return htmlSencillo(cv, opciones);
    return htmlProfesional(cv, opciones);
}
