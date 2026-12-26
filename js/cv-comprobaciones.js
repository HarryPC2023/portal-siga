// js/cv-comprobaciones.js — Lo que la pantalla «Revisión» le señala a la persona: información que falta y detalles que SIGA sí puede comprobar.
//
// Pieza PURA (sin pantalla, sin red): recibe el CV y la fecha de hoy y devuelve una entrada por sección con su estado y sus mensajes.
// No evalúa la calidad de nada, no cuenta ni califica y no modifica lo escrito. Solo comprueba cosas verificables:
//   · datos que faltan (contacto y formación) · formatos (correo, teléfono, enlaces) · fechas incoherentes entre sí · registros a medias.
// SIGA no puede saber si lo escrito es cierto: «Sin observaciones» significa solo que no encontró problemas en lo que puede comprobar.
//
// Estados (los textos que se ven están en ETIQUETAS):
//   falta   → falta información básica (solo Datos básicos y Formación académica)
//   detalle → hay detalles por revisar
//   ok      → sin observaciones
//   opc     → opcional (una recomendación nunca impide «Sin observaciones» en lo demás)
import { validarCorreo, validarTelefono, validarEnlace, esEnlaceWeb, proyectoEnCV, proyectoTieneContenido, proyectoCompleto, NOMBRES_SECCION } from './desarrollo-reglas.js?v=7';
import { mesDeFecha } from './cv-orden.js?v=2';
import { sugerirNombre, queEs } from './cv-nombres.js?v=1';
import { mismoNombre } from './cv-forma.js?v=1';
import { gruposDesde } from './desarrollo-redaccion.js?v=5';

export const ETIQUETAS = { falta: 'Falta información básica', detalle: 'Hay detalles por revisar', ok: 'Sin observaciones', opc: 'Opcional' };
// Orden de las piezas en pantalla.
export const ORDEN_REVISION = ['datos', 'perfil', 'formacion', 'proyectos', 'experiencia', 'certificaciones', 'habilidades'];

import { faltantesEstudios, incoherenciasEstudios, hayEstudios, estudiosDe } from './cv-estudios.js?v=1';
const t = (v) => (typeof v === 'string' ? v.trim() : '');
const lista = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);
const unir = (l) => (l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]);
const anioDe = (v) => { const m = String(v || '').match(/(?:19|20)\d{2}/); return m ? Number(m[0]) : null; };
const nombreDe = (txt, vacio) => (t(txt) ? `«${t(txt)}»` : vacio);

// ───────────── consejos (nunca bloquean; la persona puede responder «Está bien así») ─────────────
export const LIMITES = { perfilMin: 20, perfilMax: 60, descripcionMin: 8, promedioMin: 14 };
const palabras = (v) => t(v).split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p));
const sinTildes = (v) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Palabras que casi cualquiera podría escribir. Si el perfil casi no tiene otras, no dice nada propio.
const GENERICAS = new Set(('soy somos persona alguien estudiante profesional joven responsable proactivo proactiva puntual dinamico dinamica comprometido comprometida organizado organizada honesto honesta empatico empatica creativo creativa perseverante entusiasta adaptable comunicativo comunicativa trabajador trabajadora bueno buena buen excelente gran rapido rapida facilidad capacidad habilidad habilidades ganas aprender aprendizaje superarme crecer trabajo trabajar equipo bajo presion liderazgo comunicacion puntualidad responsabilidad proactividad ' +
    'de del la las los el en y e o con a al muy me mi mis un una para que por tengo poseo estoy considero tambien ademas siempre mucho mucha mas como lo se').split(' '));
const soloGenerico = (v) => palabras(v).map((p) => sinTildes(p).replace(/[^a-z0-9ñ+#]/g, '')).filter((p) => p && !GENERICAS.has(p)).length < 4;
const consejo = (clave, etiqueta, msg) => ({ tipo: 'consejo', de: clave, etiqueta, msg });
const descripcionCorta = (texto) => !!t(texto) && palabras(texto).length < LIMITES.descripcionMin;
const consejoDescripcion = (id, nombre, texto) => consejo(`descripcion:${id || nombre}:${t(texto)}`, nombre,
    `En ${nombre}, lo que hiciste está muy breve: cuenta qué hiciste, con qué y qué resultó.`);

// Nombre: se acepta «Ana de la Cruz» o todo en mayúsculas. Se avisa si alguna palabra empieza en minúscula (salvo «de», «la»…).
const PARTICULAS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'da', 'do', 'dos', 'van', 'von', 'der', 'di']);
const enMinuscula = (p, i) => /^\p{Ll}/u.test(p) && !(i > 0 && PARTICULAS.has(p));
export function nombreCorregido(nombre) {
    return t(nombre).split(/\s+/).map((p, i) => (enMinuscula(p, i) ? p.replace(/(^|[-'’])(\p{Ll})/gu, (_, a, l) => a + l.toUpperCase()) : p)).join(' ');
}
const DIRECCION = /(^|[\s,.])(jr|jir[oó]n|av|avenida|calle|ca\.|psje|pasaje|mz|manzana|lt|lote|urb|dpto|block)(?=$|[\s,.0-9])|#\s*\d|\d{3,}/i;

function datos(d = {}) {
    const faltan = [];
    if (!t(d.nombre)) faltan.push('tu nombre completo');
    if (!t(d.correo)) faltan.push('tu correo');
    if (!t(d.telefono)) faltan.push('un teléfono');
    const sugerencias = [], nombre = t(d.nombre), dir = t(d.distrito);
    if (nombre && nombre.split(/\s+/).some(enMinuscula)) sugerencias.push({ tipo: 'nombre', fijo: true, de: nombre, a: nombreCorregido(nombre), msg: `Tu nombre tiene minúsculas donde van mayúsculas: «${nombreCorregido(nombre)}».` });
    if (dir && DIRECCION.test(dir)) sugerencias.push({ ...consejo(`direccion:${dir}`, 'tu dirección', 'En «Distrito» parece haber una dirección exacta: deja solo el distrito.'), fijo: true });
    if (faltan.length) return { estado: 'falta', mensajes: [`Faltan ${unir(faltan)}.`], sugerencias };
    const m = [];
    if (!validarCorreo(d.correo)) m.push('Tu correo no parece una dirección válida.');
    if (!validarTelefono(d.telefono)) m.push('Tu teléfono no parece tener el formato esperado.');
    if (!validarEnlace(d.linkedin, 'linkedin.com')) m.push('El enlace de LinkedIn no parece tener el formato esperado.');
    if (!validarEnlace(d.github, 'github.com')) m.push('El enlace de GitHub no parece tener el formato esperado.');
    return m.length || sugerencias.length ? { estado: 'detalle', mensajes: m, sugerencias } : { estado: 'ok', mensajes: ['Datos de contacto completos.'] };
}

function formacion(f = {}, hoy) {
    const faltan = faltantesEstudios(f);
    if (!hayEstudios(f)) return { estado: 'falta', mensajes: ['Faltan tu institución y tu programa o carrera.'] };
    if (faltan.length) return { estado: 'falta', mensajes: [`Faltan ${unir(faltan)}.`] };
    const raros = incoherenciasEstudios(f, hoy.getFullYear());
    // Promedio bajo sin mérito marcado: se puede omitir. Con tercio, quinto o décimo superior no se avisa.
    const sugerencias = estudiosDe(f).filter((e) => !e.meritoNivel).flatMap((e) => {
        const x = t(e.promedio).match(/^(\d{1,2}(?:[.,]\d+)?)(?:\s*\/\s*20)?$/), n = x ? Number(x[1].replace(',', '.')) : null;
        if (n === null || n <= 5 || n >= LIMITES.promedioMin) return [];      // hasta 5 puede ser otra escala
        return [consejo(`promedio:${e.id}:${t(e.promedio)}`, 'tu promedio', `Tu promedio (${t(e.promedio)}) es menor a ${LIMITES.promedioMin}: puedes omitirlo en el CV.`)];
    });
    if (raros.length || sugerencias.length) return { estado: 'detalle', mensajes: raros, sugerencias };
    return { estado: 'ok', mensajes: ['Formación académica registrada.'] };
}

// Programas y herramientas mal escritos: cada sugerencia dice qué elemento es, para poder corregirlo desde Revisión.
function sugerencia(tipo, id, de, donde = '') {
    const a = sugerirNombre(de);
    return a ? { tipo, id, de, a, msg: `${donde}«${de}»: ¿quisiste decir «${a}»?` } : null;
}

function proyectos(lis) {
    const conTexto = lis.filter(proyectoTieneContenido), reales = conTexto.filter(proyectoEnCV);
    if (conTexto.length && !reales.length) return { estado: 'detalle', mensajes: ['Tienes proyectos guardados, pero ninguno va en tu CV.'] };
    if (!reales.length) return { estado: 'opc', mensajes: ['Aún no tienes proyectos. Puedes empezar con un trabajo de un curso, aunque sea parcial.'] };
    const m = [];
    reales.filter((p) => !proyectoCompleto(p)).forEach((p) => {
        const f = [];
        if (!t(p.nombre)) f.push('el nombre');
        if (!t(p.queHiciste)) f.push('la descripción');
        if (!t(p.herramientas)) f.push('las herramientas o recursos que usaste');
        m.push(`En ${nombreDe(p.nombre, 'un proyecto sin nombre')} faltan ${unir(f)}.`);
    });
    const sugerencias = reales.flatMap((p) => gruposDesde(p).sw.map((h) => sugerencia('proyecto', p.id, h, `En ${nombreDe(p.nombre, 'un proyecto sin nombre')}, `))).filter(Boolean);
    reales.filter((p) => descripcionCorta(p.queHiciste)).forEach((p) => sugerencias.push(consejoDescripcion(p.id, nombreDe(p.nombre, 'un proyecto sin nombre'), p.queHiciste)));
    return m.length || sugerencias.length ? { estado: 'detalle', mensajes: m, sugerencias } : { estado: 'ok', mensajes: [reales.length === 1 ? 'Proyecto con nombre, descripción y herramientas.' : 'Proyectos con nombre, descripción y herramientas.'] };
}

// En «Software» se revisa cómo está escrito. En los demás grupos, si lo escrito es un programa o un idioma, que está en otro sitio.
const enSoftware = (h) => h.categoria === 'herramienta' && (h.grupo || 'software') === 'software';
function revisarHabilidad(h, lis) {
    const de = t(h.nombre), es = queEs(de), aqui = enSoftware(h);
    if (es && es.tipo === 'idioma') {
        const nivel = es.nivel || t(h.nivel);
        const base = { id: h.id, de, a: es.nombre, nivel };
        if (lis.some((y) => y.categoria === 'idioma' && mismoNombre(y.nombre, es.nombre))) return { ...base, tipo: 'mover', destino: 'idioma', repetida: true, msg: `«${de}» ya está en «Idiomas».` };
        // Sin nivel no se mueve solo: en el CV no se inventa un nivel.
        return nivel ? { ...base, tipo: 'mover', destino: 'idioma', msg: `«${de}» es un idioma: va en «Idiomas».` }
            : { ...base, tipo: 'aviso', msg: `«${de}» es un idioma: agrégalo en «Idiomas» con su nivel y quítalo de aquí.` };
    }
    if (aqui) return sugerencia('habilidad', h.id, de);
    if (!es) return null;
    const escrito = mismoNombre(de, es.nombre) && de === es.nombre;
    const base = { tipo: 'mover', destino: 'software', id: h.id, de, a: es.nombre, nivel: es.nivel || t(h.nivel) };
    if (lis.some((y) => y.id !== h.id && enSoftware(y) && mismoNombre(y.nombre, es.nombre))) return { ...base, repetida: true, msg: `«${de}» ya está en «Software y tecnologías».` };
    return { ...base, msg: `${escrito ? `«${de}»` : `«${de}» (se escribe «${es.nombre}»)`} es un programa: va mejor en «Software y tecnologías».` };
}

function habilidades(lis) {
    const sugerencias = lis.filter((h) => t(h.nombre) && h.categoria !== 'idioma').map((h) => revisarHabilidad(h, lis)).filter(Boolean);
    if (sugerencias.length) return { estado: 'detalle', mensajes: [], sugerencias };
    return lis.some((h) => t(h.nombre))
        ? { estado: 'ok', mensajes: ['Conocimientos y herramientas registrados.'] }
        : { estado: 'opc', mensajes: ['Puedes añadir conocimientos o herramientas concretas que hayas usado.'] };
}

function certificaciones(lis, hoy) {
    const todas = lis.filter((c) => t(c.nombre) || t(c.institucion) || t(c.anio) || t(c.enlace));
    const con = todas.filter((c) => c.enCV !== false);
    if (!con.length) return { estado: 'opc', mensajes: [todas.length ? 'Tienes certificaciones guardadas, pero ninguna va en tu CV por ahora.' : 'No necesitas acumular certificados: suma una formación relacionada con lo que buscas.'] };
    const m = [];
    con.forEach((c) => {
        const n = nombreDe(c.nombre, 'Una formación sin nombre');
        if (!t(c.nombre)) { m.push('Una formación no tiene nombre.'); return; }
        const f = [];
        if (!t(c.institucion)) f.push('la institución que la dio');
        if (!t(c.anio)) f.push('el año');
        if (f.length) m.push(`${n} no tiene ${unir(f)}.`);
        if (/^\d{4}$/.test(t(c.anio)) && Number(c.anio) > hoy.getFullYear()) m.push(`En ${n}, el año ${t(c.anio)} todavía no llega. Si aún la cursas, escribe «En curso».`);
        if (t(c.enlace) && !esEnlaceWeb(c.enlace)) m.push(`El enlace de ${n} debe empezar con http:// o https://.`);
    });
    return m.length ? { estado: 'detalle', mensajes: m } : { estado: 'ok', mensajes: ['Formación complementaria registrada.'] };
}

function experiencia(lis, hoy) {
    const con = lis.filter((e) => e.enCV !== false && (t(e.puesto) || t(e.queHiciste)));
    if (!con.length) return { estado: 'opc', mensajes: ['Si has participado en organizaciones, actividades o trabajos, puedes contarlo aquí.'] };
    const actual = hoy.getFullYear() * 12 + hoy.getMonth(), anioActual = hoy.getFullYear();
    const m = [];
    con.forEach((e) => {
        const n = nombreDe(e.puesto, 'Una experiencia sin puesto');
        if (!t(e.puesto)) m.push('Una experiencia tiene descripción, pero no puesto.');
        else if (!t(e.queHiciste)) m.push(`${n} tiene puesto, pero no lo que hiciste.`);
        const ini = mesDeFecha(e.desde), fin = e.sigue ? null : mesDeFecha(e.hasta);
        const ai = anioDe(e.desde), af = e.sigue ? null : anioDe(e.hasta);
        if (!t(e.desde)) m.push(`${n} no tiene fecha de inicio.`);
        else if (!e.sigue && !t(e.hasta)) m.push(`${n} no tiene fecha de fin. Si sigues ahí, marca «Actualmente aquí».`);
        else if ((ini === null) || (!e.sigue && fin === null)) m.push(`${n} tiene solo el año en alguna fecha: se imprime igual, pero SIGA no puede medir su duración.`);
        if (ini !== null && fin !== null ? fin < ini : (ai !== null && af !== null && af < ai)) m.push(`En ${n}, la fecha de fin es anterior a la de inicio.`);
        else if (!e.sigue && (fin !== null ? fin > actual : af !== null && af > anioActual)) m.push(`${n} termina en una fecha futura. Si aún continúas, marca «Actualmente aquí».`);
    });
    const sugerencias = con.filter((e) => descripcionCorta(e.queHiciste)).map((e) => consejoDescripcion(e.id, nombreDe(e.puesto, 'una experiencia sin puesto'), e.queHiciste));
    return m.length || sugerencias.length ? { estado: 'detalle', mensajes: m, sugerencias } : { estado: 'ok', mensajes: ['Experiencias con fechas completas y descripción.'] };
}

function perfil(p = {}) {
    const texto = t(p.texto);
    if (!texto) return { estado: 'opc', mensajes: ['Puedes añadir una presentación cuando quieras.'] };
    const n = palabras(texto).length;
    const msg = n < LIMITES.perfilMin ? 'Tu perfil es muy corto: di qué estudias, qué sabes hacer y qué buscas. Entre 30 y 50 palabras suele bastar.'
        : n > LIMITES.perfilMax ? 'Tu perfil es largo: quien lo lee va rápido. Entre 30 y 50 palabras suele bastar.'
            : soloGenerico(texto) ? 'Tu perfil usa frases que casi cualquiera podría escribir. Nombra algo tuyo: un curso, una herramienta o un proyecto.' : '';
    return msg ? { estado: 'detalle', mensajes: [], sugerencias: [consejo(`perfil:${texto}`, 'tu perfil', msg)] } : { estado: 'ok', mensajes: ['Perfil profesional registrado.'] };
}

// «Está bien así» vale solo para cómo se escribe un nombre (SIGA puede equivocarse). Un programa o idioma fuera de su grupo se avisa siempre.
const SIN_OBSERVACIONES = {
    datos: 'Datos de contacto completos.', perfil: 'Perfil profesional registrado.', formacion: 'Formación académica registrada.',
    experiencia: 'Experiencias con fechas completas y descripción.', proyectos: 'Proyectos con nombre, descripción y herramientas.',
    habilidades: 'Conocimientos y herramientas registrados.',
};
function descartar(r, aceptados) {
    Object.keys(SIN_OBSERVACIONES).forEach((id) => {
        const s = r[id];
        if (!s.sugerencias || !s.sugerencias.length) return;
        s.sugerencias = s.sugerencias.filter((x) => x.tipo === 'mover' || x.tipo === 'aviso' || x.fijo || !aceptados.includes(x.de));
        if (s.estado === 'detalle' && !s.sugerencias.length && !s.mensajes.length) r[id] = { estado: 'ok', mensajes: [SIN_OBSERVACIONES[id]] };
    });
}

// Devuelve las siete secciones en el orden de la pantalla: [{ id, nombre, estado, mensajes[] }].
export function revisarCV(cv, hoy = new Date()) {
    const c = cv || {};
    const r = {
        datos: datos(c.datos || {}), perfil: perfil(c.perfil || {}), formacion: formacion(c.formacion || {}, hoy),
        proyectos: proyectos(lista(c.proyectos)), experiencia: experiencia(lista(c.experiencias), hoy),
        certificaciones: certificaciones(lista(c.certificaciones), hoy), habilidades: habilidades(lista(c.habilidades)),
    };
    descartar(r, lista((c.ajustes || {}).nombresOk));
    return ORDEN_REVISION.map((id) => ({ id, nombre: NOMBRES_SECCION[id], ...r[id] }));
}
