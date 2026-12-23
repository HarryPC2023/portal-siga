// js/cv-pantalla-proyectos.js — Pantalla propia de «Proyectos»: la lista de proyectos (bloques con círculo, solo el nombre) y, al abrir uno, su tarjeta con cuatro engranajes.
// El director (cv-profesional.js) la dibuja en #dpPantalla. Cada proyecto se completa en 4 pasos, uno por engranaje:
// 1 Lo básico · 2 Tu proyecto · 3 Resultado · 4 Con qué. Los engranajes dicen cuál es obligatorio y cuál falta; las ideas cambian según el área.
// «Ver cómo sale en tu CV» va plegado debajo de la tarjeta y se abre solo en el último paso.
// Nada de esta pantalla lleva a otra sección. Los datos viven en los mismos elementos «proyecto» de siempre:
//   queHiciste (descripción) · resultado · enlace · herramientas / herr · evidencia (resultado + enlace) · enCV (va o no al CV) + las respuestas (guia, resTipos).
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=5';
import { vigilarTexto } from './cv-forma-aviso.js?v=1';
import { gruposDesde, aplanarHerramientas } from './desarrollo-redaccion.js?v=5';
import { leerFecha, escribirFecha, selectoresFecha } from './cv-fecha-mes-anio.js?v=2';
import { proyectoCompleto } from './desarrollo-reglas.js?v=7';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { CLAVE_AJUSTES } from './desarrollo-estado.js?v=5';
import { periodoProyecto, partesProyecto } from './cv-documento.js?v=12';
import { crearEngranajes } from './cv-engranajes-proyectos.js?v=1';
import { AYUDA_AREAS, AREA_POR_DEFECTO, VERBOS, CONECTORES, rotar } from './cv-ayuda-proyectos.js?v=1';
import { armaDescripcion, separarArticulo, unaPalabra, separarConector } from './cv-descripcion-proyecto.js?v=1';
import { GRUPOS_RES, TIPO_RES, nuevaLinea, faltaDato, fraseDeLinea, textoDeTipos, limpiarTipos } from './cv-tipos-resultado.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const GR = [
    ['sw', 'Software y tecnologías', ['AutoCAD', 'Excel', 'Python'], 'software'],
    ['eq', 'Equipos y materiales', ['Sonómetro', 'Cinta métrica', 'Impresora 3D'], 'equipos'],
    ['me', 'Métodos y técnicas', ['Encuestas', 'Muestreo', 'Diagrama de flujo'], 'metodos'],
];
const ESTADOS = ['Por empezar', 'A medias', 'Listo para tu CV'];
const PASOS_P = ['Lo básico', 'Tu proyecto', 'Resultado', 'Con qué'];
const NOM2 = [['Lo básico'], ['Tu proyecto'], ['Resultado'], ['Con qué']];
const SUB = ['Solo o en equipo, y el periodo', 'Qué fue y qué hiciste', 'Qué pasó con tu proyecto', 'Herramientas, tecnologías o recursos'];
const COL = ['#3C7CF8', '#00A86B', '#E89200', '#7A1CFF'];
const TINT = ['#EAF1FF', '#E3F7EC', '#FFF3DC', '#F1E8FF'];
const ULTIMO = PASOS_P.length - 1;
// Ejemplo del cuadro «¿Qué hace o qué busca?» según el conector elegido.
const EJ_CON = { que: 'reúne notas, horarios y asesorías en una sola cuenta', para: 'mejorar la atención en horas punta', sobre: 'el estrés académico en primer año', de: 'un centro comunal de dos niveles' };
const PAL = ['#12A3A8', '#6B4CE6', '#E8A300', '#1FAA3C', '#E03C9C', '#E8512B'];     // colores de los bloques de la lista
const IC = ['📋', '🧩', '🚩', '🛠️'];       // icono de cada paso
const IC_ESTADO = ['<path d="M12 5v14M5 12h14"/>', '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'];     // por empezar · a medias (lápiz) · listo (✔)
// Icono de SVG para la lista y la cabecera del paso: el marcado sale de constantes, nunca de lo que escribe la persona.
const svgIcono = (marcado, color, s, ancho) => { const n = document.createElement('span'); n.className = 'dpr-ic'; n.innerHTML = `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${marcado}</svg>`; return n; };
const inicial = (s) => ((t(s).split(/\s+/).find((w) => w.length > 2) || t(s) || '?')[0] || '?').toUpperCase();

// El catálogo por áreas (el mismo de Habilidades) solo se descarga al entrar a Proyectos.
let catalogo = null;
async function cargarCatalogo() {
    if (!catalogo) catalogo = (await import('./cv-catalogo-areas.js?v=3')).CATALOGO_AREAS;
    return catalogo;
}
// Proyectos antiguos: los «…» que quedaron sin completar no pasan al texto.
const sinPuntos = (s) => (typeof s === 'string' ? s.replace(/[ \t]*…[ \t]*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim() : '');
const RECOMENDADO = 4;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const fin = (s) => { s = t(s); return s ? (/[.!?]$/.test(s) ? s : s + '.') : ''; };
const GUIA = ['verbo', 'otro', 'art', 'cosa', 'quien', 'con', 'que', 'parte'];
const leerGuia = (g) => Object.fromEntries(GUIA.map((k) => [k, g && typeof g[k] === 'string' ? g[k] : '']));

// ───────────── modelo: de lo guardado a la carta, y de la carta a lo guardado ─────────────
function aModelo(x) {
    const herr = gruposDesde(x);
    const m = {
        id: x.id, raw: x,
        nombre: x.nombre || '', cat: x.categoria || '', mod: x.modalidad || '', pers: x.personas || '',
        desde: x.desde || '', hasta: x.hasta || '', sigue: !!x.sigue,
        guia: leerGuia(x.guia), libre: !!x.libre, herr,
        res: x.resultado !== undefined ? x.resultado : (x.evidencia || ''), enlace: x.enlace || '',
        resTipos: limpiarTipos(x.resTipos), resAuto: typeof x.resAuto === 'string' ? x.resAuto : '',
        enCV: x.enCV !== false,
        manual: typeof x.textoManual === 'string' ? x.textoManual : null,
    };
    // Proyecto guardado antes de las preguntas guiadas: su descripción se conserva tal cual, como texto propio.
    if (!x.guia && m.manual === null) {
        const previo = t(x.queHiciste) ? x.queHiciste : [fin(cap(t(x.queConsistio))), fin(cap(sinPuntos(x.aporte)))].filter(Boolean).join(' ');
        if (previo) { m.manual = previo; m.libre = true; }
    }
    return m;
}
const textoAuto = (p) => armaDescripcion(p.guia, p.mod);
const textoFinal = (p) => (p.manual !== null ? t(p.manual) : textoAuto(p));
const herrTodas = (p) => [...p.herr.sw, ...p.herr.eq, ...p.herr.me];
const evidenciaDe = (p) => [t(p.res), t(p.enlace)].filter(Boolean).join(' · ');

function aGuardado(p) {
    const texto = textoFinal(p);
    const o = {
        ...p.raw, id: p.id,
        nombre: p.nombre, categoria: p.cat, modalidad: p.mod, personas: p.pers, desde: p.desde, hasta: p.hasta, sigue: p.sigue,
        guia: { ...p.guia }, libre: p.libre, queConsistio: texto, aporte: p.mod === 'equipo' ? p.guia.parte : '', herr: p.herr, herramientas: aplanarHerramientas(p.herr),
        resultado: p.res, resTipos: p.resTipos.map((e) => ({ t: e.t, n: 2, v: [...(e.v || [])] })), resAuto: p.resAuto, enlace: p.enlace, evidencia: evidenciaDe(p), enCV: p.enCV, queHiciste: texto, origen: 'manual',
    };
    if (p.manual !== null) o.textoManual = p.manual; else delete o.textoManual;
    return o;
}
const hechas = (p) => [!!p.mod, !!textoFinal(p), !!(t(p.res) || t(p.enlace)), herrTodas(p).length > 0];
const vacia = (p) => !t(p.nombre) && !hechas(p).some(Boolean) && !t(p.pers) && !t(p.desde) && !GUIA.some((k) => t(p.guia[k])) && !p.resTipos.length;
function estadoDe(p) {
    if (vacia(p)) return 0;
    return proyectoCompleto(aGuardado(p)) ? 2 : 1;
}
const tituloDe = (p) => t(p.nombre) || 'Proyecto sin nombre';
const faltan = (p) => [!t(p.nombre) && 'nombre', !textoFinal(p) && 'descripción', !herrTodas(p).length && 'herramientas'].filter(Boolean);
const etiquetaEstado = (p, e) => (e === 1 && faltan(p).length ? 'A medias · falta: ' + faltan(p).join(', ') : ESTADOS[e]);
// Estado de cada paso del menú: [clase, texto]. Obligatorios: solo o en equipo, la descripción y las herramientas, además del nombre.
function estadoPaso(p, i) {
    const listo = ['hh', '✔ Listo'], obligatorio = ['ob', '● Obligatorio'];
    if (i === 0) return p.mod ? listo : obligatorio;
    if (i === 1) return textoFinal(p) ? listo : obligatorio;
    if (i === 3) return herrTodas(p).length ? listo : obligatorio;
    if (p.resTipos.some(faltaDato)) return ['fa', '⚠ Falta un dato'];
    return (t(p.res) || t(p.enlace)) ? listo : ['op', 'Opcional'];
}
const pasoInicial = (p) => (!textoFinal(p) ? (p.mod ? 1 : 0) : !herrTodas(p).length ? ULTIMO : 0);
// Periodo y modalidad tal como salen en el CV.
const periodoCV = (p) => periodoProyecto({ desde: p.desde, hasta: p.hasta, sigue: p.sigue, modalidad: p.mod, personas: p.pers });

// Ejemplos que se ven SOLO mientras la persona no tiene proyectos propios, para que sepa cómo se verá el suyo. Viven en el código: nunca se guardan,
// no se sincronizan, no cuentan para el CV y desaparecen al crear el primer proyecto. Son de carreras distintas y de estados distintos (completo, listo sin resultado, con algo por completar).
const EJEMPLOS = [
    { id: 'ejemplo-1', nombre: 'Plan de negocio de una cafetería universitaria', modalidad: 'equipo', personas: '4', desde: 'marzo de 2025', hasta: 'julio de 2025',
        guia: { art: 'un', cosa: 'plan de negocio', con: 'de', que: 'una cafetería universitaria, con estudio de mercado y proyección financiera', parte: 'Elaboré el estudio de mercado y la proyección de ingresos y costos.' },
        herr: { sw: ['Excel'], eq: [], me: ['Encuestas', 'Análisis financiero'] }, resultado: 'Se obtuvo una calificación de 18. Se presentó ante el jurado del curso.', enlace: '' },
    { id: 'ejemplo-2', nombre: 'Control de costos de un pequeño taller', modalidad: 'solo', desde: 'abril de 2025', hasta: 'junio de 2025',
        guia: { verbo: 'Elaboré', art: 'un', cosa: 'control de costos', quien: 'un pequeño taller', con: 'que', que: 'registra compras, ventas y margen por producto' },
        herr: { sw: ['Excel'], eq: [], me: ['Análisis de costos'] }, resultado: '', enlace: '' },
    { id: 'ejemplo-3', nombre: 'Taller de manejo del estrés para estudiantes de primer ciclo', modalidad: 'equipo', personas: '3', desde: 'mayo de 2025', hasta: 'junio de 2025',
        guia: { art: 'un', cosa: 'taller', quien: 'estudiantes de primer ciclo', con: 'sobre', que: 'técnicas de manejo del estrés', parte: 'Diseñé las dinámicas de las sesiones y conduje dos de ellas.' },
        herr: { sw: [], eq: [], me: [] }, resultado: '', enlace: '' },
];
const modelosEjemplo = () => EJEMPLOS.map((x) => Object.assign(aModelo({ ...x, enCV: false }), { ejemplo: true }));

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarProyectos() { if (activa) activa.recargar(); }

// ───────────── la pantalla ─────────────
export function pantallaProyectos(paso, { alHub, alAbrir }) {
    let lista = D.leerCV().proyectos.map(aModelo);
    let abierta = null, nPaso = 0;
    let pill = null, pan = null, gear = null, chips5 = null, marcaPaso = null, vercv = null;
    let syncsD = [];      // funciones que repintan «Ver cómo sale en tu CV»
    let foco = null, lote = 0, avisoModo = false, otroDe = null;
    const abiertos = new Set(['g1', 'g3', 'g6']);        // grupos de «Resultado» desplegados
    // otroDe: proyecto con «Escribir otro verbo» abierto · foco: campo que recupera el cursor al repintar · lote: tanda de ideas («↻ Otras ideas»)
    let area = (() => { const a = (D.leerCV().ajustes || {}).areaIdeas; return AYUDA_AREAS[a] ? a : AREA_POR_DEFECTO; })();     // la misma área que en Habilidades
    const pendientes = new Map();      // id → temporizador de guardado

    // ── guardado: se guarda mientras escribe (con una pequeña espera) ──
    function guardarYa(p) {
        clearTimeout(pendientes.get(p.id)); pendientes.delete(p.id);
        if (!lista.includes(p)) return;
        const o = aGuardado(p); p.raw = o;
        D.guardarElemento('proyecto', o);
        E.cv = D.leerCV(); E.alRefrescar();
    }
    function guardar(p) {
        clearTimeout(pendientes.get(p.id));
        pendientes.set(p.id, setTimeout(() => guardarYa(p), 350));
    }
    const guardarTodo = () => lista.filter((p) => pendientes.has(p.id)).forEach(guardarYa);
    const alSalir = () => guardarTodo();
    addEventListener('pagehide', alSalir);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') alSalir(); });

    const cambio = (p) => { guardar(p); refrescar(); };

    // ── piezas ──
    const entrada = (p, clave, ph, largo, aviso) => {
        const e = el(largo ? 'textarea' : 'input', { class: 'dpr-in', placeholder: ph, 'aria-label': ph, rows: largo ? 4 : null, type: largo ? null : 'text', 'data-foco': clave });
        e.value = p[clave] || '';
        e.addEventListener('input', () => { p[clave] = e.value; cambio(p); });
        if (largo) vigilarTexto(e, { id: 'proyecto.' + clave, ...(aviso || {}) });      // solo en los cuadros de texto largo; la zona se coloca sola bajo el campo
        return e;
    };
    const marca = (texto, clase) => el('span', { class: 'dpr-marca ' + (clase || 'cv'), text: texto || 'Sale en tu CV' });
    const opcional = () => marca('Opcional', 'op');
    // Mes y año en desplegables (de cv-fecha-mes-anio.js, los mismos que usa Experiencia). Un texto antiguo que no sea mes y año se conserva y se puede reemplazar.
    function campoFecha(p, clave, etiqueta, apagado, extra) {
        const f = leerFecha(p[clave]);
        const alCambiar = () => { p[clave] = escribirFecha(f); cambio(p); };
        const fila = el('div', { class: 'dpr-fecha' }, el('b', { text: etiqueta }),
            ...selectoresFecha(f, { etiqueta, apagado, claseMes: 'dpr-sel', claseAnio: 'dpr-sel anio', claseNumero: 'dpr-sel anio', claseRaw: 'dpr-in dpr-fecha-raw', claseBoton: 'dpr-btn dpr-xs', alCambiar, alRepintar: pintarPanel, avisar: (texto) => toast({ id: 'anio-proyecto', texto }) }));
        if (extra) fila.append(extra);
        return fila;
    }
    const otras = () => el('button', { type: 'button', class: 'dpr-otras', text: '↻ Otras ideas', onclick: () => { lote++; pintarPanel(); } });
    // «Ideas de:» — el área se guarda en cv:ajustes (areaIdeas), igual que en Habilidades, y solo cambia lo que se ofrece.
    function barraArea(sinOtras) {
        const sel = el('select', { class: 'dpr-in dpr-area', 'aria-label': 'Área de las ideas' },
            ...Object.entries(AYUDA_AREAS).sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')).map(([k, a]) => el('option', { value: k, text: a.n })));
        sel.value = area;
        sel.addEventListener('change', () => {
            area = sel.value; lote = 0;
            const aj = D.leerClave(CLAVE_AJUSTES);
            D.guardarClave(CLAVE_AJUSTES, { ...((aj && typeof aj === 'object') ? aj : {}), areaIdeas: area });
            E.alRefrescar(); pintarPanel();
        });
        return el('div', { class: 'dpr-areabar' }, el('label', { text: 'Ideas de:' }), sel, sinOtras ? null : otras());
    }
    // ── los cuatro pasos ──
    function botonesModo(p, alCambiar) {
        const btns = {};
        const pintar = () => Object.entries(btns).forEach(([id, b]) => { b.classList.toggle('on', p.mod === id); b.setAttribute('aria-pressed', p.mod === id ? 'true' : 'false'); });
        [['solo', 'Solo', 'Contarás lo que hiciste'], ['equipo', 'En equipo', 'Además te preguntaremos tu parte']].forEach(([id, n, sub]) => {
            btns[id] = el('button', { type: 'button', class: 'dpr-big', onclick: () => { p.mod = id; avisoModo = false; pintar(); cambio(p); alCambiar(); } }, n, el('small', { text: sub }));
        });
        pintar();
        return btns;
    }
    function pasoBasico(p) {
        const personas = el('label', { class: 'dpr-pers' + (p.mod === 'equipo' ? '' : ' oculta') }, el('span', { text: '¿Cuántas personas? (opcional)' }), entrada(p, 'pers', 'Ej. 4'));
        const sigue = el('input', { type: 'checkbox' }); sigue.checked = p.sigue;
        sigue.addEventListener('change', () => { p.sigue = sigue.checked; cambio(p); pintarPanel(); });
        const aviso = el('div', { class: 'dpr-aviso', hidden: !(avisoModo && !p.mod), text: 'Elige «Solo» o «En equipo» para continuar.' });
        const btns = botonesModo(p, () => { personas.classList.toggle('oculta', p.mod !== 'equipo'); aviso.hidden = true; });
        // El orden importa: la cuadrícula llena primero la columna izquierda (5 filas) y luego la derecha, de modo que cada píldora queda a la altura de su pareja.
        return el('div', { class: 'dpr-bl' }, aviso, el('div', { class: 'dpr-basico' },
            el('p', { class: 'dpr-lab' }, '¿Lo hiciste solo o en equipo? ', marca()),
            el('small', { class: 'dpr-ay', text: 'Según lo que elijas, te haremos las preguntas correctas.' }),
            btns.solo, btns.equipo, personas,
            el('p', { class: 'dpr-lab' }, 'Periodo ', marca(), opcional()),
            el('small', { class: 'dpr-ay', text: 'Elige el mes y el año. Si solo recuerdas el año, deja el mes sin elegir.' }),
            campoFecha(p, 'desde', 'Desde', false),
            campoFecha(p, 'hasta', 'Hasta', p.sigue, el('label', { class: 'dpr-chk dpr-sigue' }, sigue, ' Sigue en desarrollo'))));
    }
    // «Tu proyecto»: preguntas cortas que arman la descripción, o el cuadro solo. Lo que la persona corrige a mano siempre se respeta.
    function pasoProyecto(p) {
        if (!p.mod && !t(p.manual)) {
            const b = botonesModo(p, () => pintarPanel());
            return el('div', { class: 'dpr-bl' }, el('div', { class: 'dpr-aviso', text: 'Primero dinos cómo lo hiciste, para hacerte las preguntas correctas.' }), el('div', { class: 'dpr-modos' }, b.solo, b.equipo));
        }
        const equipo = p.mod === 'equipo', ay = AYUDA_AREAS[area], g = p.guia;
        const crecer = (e) => { e.style.height = 'auto'; e.style.height = (e.scrollHeight + e.offsetHeight - e.clientHeight) + 'px'; };
        // La altura depende del ancho: se ajusta al aparecer en pantalla y cada vez que el cuadro cambia de ancho.
        const seguirAncho = (e) => { let ancho = 0; new ResizeObserver(() => { if (e.clientWidth !== ancho) { ancho = e.clientWidth; crecer(e); } }).observe(e); };
        const ta = el('textarea', { class: 'dpr-in', rows: 4, 'data-foco': 'desc', 'aria-label': 'Tu descripción', placeholder: equipo ? 'Describe el proyecto y después la parte que estuvo a tu cargo.' : 'Cuenta qué hiciste, para quién y para qué.' });
        ta.value = p.manual !== null ? p.manual : textoAuto(p);
        seguirAncho(ta);
        const nota = el('div', { class: 'dpr-aviso' }, el('span', { text: 'Tú cambiaste este texto, así que se respeta tal como está. ' }),
            el('button', { type: 'button', class: 'dpr-btn dpr-xs', text: 'Usar el texto armado con mis respuestas', onclick: () => { p.manual = null; cambio(p); pintarPanel(); } }));
        const verNota = () => { nota.hidden = p.libre || p.manual === null || !textoAuto(p) || t(p.manual) === textoAuto(p); };
        ta.addEventListener('input', () => { crecer(ta); p.manual = ta.value === textoAuto(p) ? null : ta.value; verNota(); cambio(p); });
        ta.addEventListener('blur', () => { if (!p.libre && p.manual !== null && !t(p.manual)) { p.manual = null; ta.value = textoAuto(p); crecer(ta); verNota(); cambio(p); } });
        vigilarTexto(ta, { id: 'proyecto.queHiciste', descripcion: true, responsable: true });
        const alResponder = () => { if (p.manual === null) { ta.value = textoAuto(p); crecer(ta); } verNota(); cambio(p); };

        // Cuadros de varias líneas que crecen con el texto, para no tener que desplazarse de lado.
        const caja = (clave, ph, filas = 1) => {
            const e = el('textarea', { class: 'dpr-in dpr-crece', placeholder: ph, 'aria-label': ph, rows: filas, 'data-foco': clave });
            e.value = g[clave];
            e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.preventDefault(); });
            e.addEventListener('input', () => { g[clave] = e.value; crecer(e); alResponder(); });
            seguirAncho(e);
            return e;
        };
        const elegir = (texto, on, onclick) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', text: texto, onclick });
        const tocar = (cambios) => { Object.assign(g, cambios); cambio(p); pintarPanel(); };
        const pregunta = (titulo, color, ...hijos) => el('div', { class: 'dpr-q', style: `--c:${color}` }, el('b', { text: titulo }), ...hijos);
        const modo = el('div', { class: 'dpr-ops' },
            elegir('Con ayuda', !p.libre, () => { p.libre = false; cambio(p); pintarPanel(); }),
            elegir('Escribir mi descripción', p.libre, () => { p.libre = true; cambio(p); pintarPanel(); }));

        const guia = [];
        if (!p.libre) {
            if (!equipo) {
                const abierto = !!t(g.otro) || otroDe === p;
                const verbos = VERBOS.map((v) => elegir(v, !abierto && g.verbo === v, () => { otroDe = null; tocar({ verbo: g.verbo === v && !abierto ? '' : v, otro: '' }); }));
                const bOtro = elegir('✏️ Escribir otro verbo', abierto, () => {
                    otroDe = abierto ? null : p;
                    if (!abierto) foco = 'otro';
                    tocar({ verbo: '', otro: '' });
                });
                let otro = null, solo = null;
                if (abierto) {
                    otro = el('input', { class: 'dpr-in dpr-verbo', type: 'text', maxlength: 20, placeholder: 'Ej. Modelé', 'aria-label': 'Otro verbo, una sola palabra', 'data-foco': 'otro' });
                    otro.value = unaPalabra(g.otro);
                    solo = el('small', { class: 'dpr-ay', text: 'Solo una palabra.' });
                    solo.hidden = true;
                    let cerrada = false;      // tras un espacio no entra nada más, para que no se peguen las palabras
                    otro.addEventListener('beforeinput', (ev) => {
                        const entra = ev.inputType.startsWith('insert'), todo = otro.selectionEnd > otro.selectionStart;
                        if (!entra || todo) { cerrada = false; solo.hidden = true; return; }
                        if (cerrada || (ev.data === ' ' && otro.value)) { ev.preventDefault(); cerrada = true; solo.hidden = false; }
                    });
                    otro.addEventListener('input', () => {
                        const una = unaPalabra(otro.value);      // lo pegado: se queda la primera palabra
                        if (otro.value !== una) otro.value = una;
                        g.otro = una; alResponder();
                    });
                }
                guia.push(pregunta('¿Cómo empieza?', '#7A1CFF', el('div', { class: 'dpr-ops' }, ...verbos, bOtro, otro, solo)));
            }
            const cosa = el('input', { class: 'dpr-in', type: 'text', placeholder: 'O escríbelo: un manual, una maqueta…', 'aria-label': 'Qué es tu proyecto', 'data-foco': 'cosa' });
            cosa.value = equipo ? g.cosa : [g.art, g.cosa].filter(Boolean).join(' ');
            cosa.addEventListener('input', () => { Object.assign(g, separarArticulo(cosa.value)); alResponder(); });
            guia.push(pregunta(equipo ? '¿Qué es el proyecto?' : '¿Qué es?', '#00A86B', barraArea(true),
                el('div', { class: 'dpr-ops' }, ...ay.cosas.map(([art, n, con]) => elegir(equipo ? cap(n) : `${art} ${n}`, g.cosa === n, () => tocar({ art, cosa: n, con })))), cosa));
            guia.push(pregunta('¿Para quién? (opcional)', '#3C7CF8', caja('quien', 'Ej. estudiantes universitarios, una bodega del barrio')));
            // La palabra elegida queda fija al inicio del cuadro.
            const sep = separarConector(g.con || 'que', g.que);
            if (sep.que !== g.que) Object.assign(g, sep);
            const pref = el('span', { class: 'dpr-pref-t' });
            const chips = CONECTORES.map((x) => elegir(x + '…', false, () => { foco = 'que'; tocar({ con: x }); }));
            const marcar = () => {
                const con = g.con || 'que';
                pref.textContent = con;
                chips.forEach((b, i) => { const on = CONECTORES[i] === con; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
                que.placeholder = `Ej. ${EJ_CON[con] || ''}`;
                que.setAttribute('aria-label', `Qué hace o qué busca. Empieza con «${con}»`);
            };
            const que = caja('que', '');
            que.addEventListener('input', () => {
                const s = separarConector(g.con || 'que', que.value);
                if (s.que === que.value) return;
                que.value = s.que; Object.assign(g, s); marcar(); crecer(que); alResponder();
            });
            marcar();
            guia.push(pregunta('¿Qué hace o qué busca?', '#E89200', el('div', { class: 'dpr-ops' }, ...chips), el('label', { class: 'dpr-pref' }, pref, que)));
            if (equipo) guia.push(pregunta('¿Qué parte del proyecto estuvo a tu cargo?', '#7A1CFF', caja('parte', 'Ej. Diseñé la interfaz y desarrollé el módulo de registro.', 3)));
        } else {
            const usar = (x) => { p.manual = x; cambio(p); pintarPanel(); };
            guia.push(el('p', { class: 'dpr-lab dpr-sm', text: 'Ejemplos completos para inspirarte' }), el('div', { class: 'dpr-areaw' }, barraArea()),
                el('div', { class: 'dpr-ejg' }, ...rotar(ay.ej, lote, 3).map((x) => el('div', { class: 'dpr-ej' }, el('span', { text: x }),
                    el('button', { type: 'button', class: 'dpr-btn dpr-xs', text: 'Usar como base', disabled: !!textoFinal(p), title: textoFinal(p) ? 'Disponible cuando el cuadro está vacío' : null, onclick: () => usar(x) })))));
        }
        verNota();
        const final = el('div', { class: 'dpr-colb dpr-desc' }, el('p', { class: 'dpr-lab' }, p.libre ? 'Tu descripción ' : 'Tu descripción va quedando así (puedes corregirla) ', marca()), ta, nota);
        const mods = p.mod ? null : botonesModo(p, () => pintarPanel());
        return el('div', { class: 'dpr-bl dpr-proy' },
            mods ? el('div', { class: 'dpr-modos' }, mods.solo, mods.equipo) : null,
            modo, ...(p.libre ? [final, ...guia]
                : [el('div', { class: 'dpr-par' }, el('div', { class: 'dpr-bl' }, ...guia), final)]));      // en PC: preguntas a la izquierda, descripción a la par
    }
    // «Con qué»: tres tarjetas, una por grupo (franja de color, título, aclaración, 6 ideas, su propio cuadro para escribir y lo elegido dentro de la misma tarjeta).
    const AYUDA_GRUPO = { sw: 'Programas, lenguajes y plataformas', eq: 'Instrumentos, máquinas y materiales', me: 'Formas de trabajar, investigar o resolver' };
    function pasoCon(p) {
        const tarjetas = el('div', { class: 'dpr-tarj' });
        GR.forEach(([id, nom, ideas, clave]) => {
            const sug = el('div', { class: 'dpr-sug' }), tags = el('div', { class: 'dpr-tags' });
            const ent = el('input', { class: 'dpr-in', type: 'text', placeholder: 'Escribe y añade', 'aria-label': 'Añadir a ' + nom });
            const fuente = () => ((catalogo && catalogo[area] && catalogo[area][clave]) || ideas);
            const poner = (v) => {
                v = t(v);
                if (!v || p.herr[id].some((x) => x.toLowerCase() === v.toLowerCase())) return;
                p.herr[id] = [...p.herr[id], v]; ent.value = ''; pintar(); cambio(p);
            };
            const pintar = () => {
                tags.replaceChildren(...(p.herr[id].length
                    ? p.herr[id].map((x, i) => el('span', { class: 'dpr-tag' }, x,
                        el('button', { type: 'button', 'aria-label': 'Quitar ' + x, text: '×', onclick: () => { p.herr[id] = p.herr[id].filter((_, j) => j !== i); pintar(); cambio(p); } })))
                    : [el('span', { class: 'dpr-vacio', text: 'Lo que elijas aparece aquí.' })]));
                sug.replaceChildren(...rotar(fuente().filter((x) => !p.herr[id].some((y) => y.toLowerCase() === x.toLowerCase())), lote, 6)
                    .map((x) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s', title: x, text: '+ ' + x, onclick: () => poner(x) })));
            };
            ent.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); poner(ent.value); } });
            pintar();
            tarjetas.append(el('div', { class: 'dpr-tc dpr-g-' + id },
                el('p', { class: 'dpr-lab dpr-sm', text: nom }),
                el('p', { class: 'dpr-ayg', text: AYUDA_GRUPO[id] }),
                sug,
                el('hr', { class: 'dpr-hr' }),
                el('div', { class: 'dpr-dos' }, ent, el('button', { type: 'button', class: 'dpr-btn', text: 'Añadir', onclick: () => poner(ent.value) })),
                tags));
        });
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab' }, '¿Qué herramientas, tecnologías o recursos utilizaste? ', marca()),
            el('small', { class: 'dpr-ay', text: 'Toca las que usaste. Es lo que más miran los reclutadores para saber qué sabes usar.' }),
            el('div', { class: 'dpr-areaw' }, barraArea()),
            tarjetas,
            el('small', { class: 'dpr-ay', text: 'No necesitas completar los tres grupos. Escribe lo que quieras; lo sugerido es solo un atajo.' }));
    }
    // «Resultado»: tarjetas en grupos de color. Cada tarjeta elegida abre sus datos; la frase se arma sola y todas se juntan en un cuadro que se puede corregir.
    function pasoRes(p) {
        const ta = entrada(p, 'res', 'Aquí se arma el texto de tus resultados.', true);
        const armado = () => textoDeTipos(p.resTipos);
        const aviso = el('small', { class: 'dpr-ay', text: 'Editaste este texto a mano, por eso no cambia al usar las tarjetas.' });
        const usar = el('button', { type: 'button', class: 'dpr-btn dpr-xs', text: 'Usar el texto armado con mis tarjetas',
            onclick: () => { p.res = p.resAuto = armado(); ta.value = p.res; pie(); cambio(p); } });
        const juntos = el('div', { class: 'dpr-colb' }, el('p', { class: 'dpr-lab dpr-sm', text: 'Así quedará en tu CV (puedes corregirlo)' }), ta,
            el('small', { class: 'dpr-ay', text: 'Escribe solo datos reales. Nunca inventes cifras.' }), aviso, usar);
        const pie = () => {
            aviso.hidden = usar.hidden = !(armado() && p.res !== armado());
            juntos.hidden = !(p.resTipos.length || t(p.res) || document.activeElement === ta);
        };
        ta.addEventListener('input', pie);
        const rejilla = el('div', { class: 'dpr-rgrid' });
        let lado = null;      // columna de la derecha (en celular, debajo de las tarjetas)

        // Tras tocar una tarjeta o escribir un dato: el texto armado reemplaza al del cuadro solo si la persona no lo editó a mano.
        const aplicar = () => {
            const nuevo = armado();
            if (!t(p.res) || p.res === p.resAuto) { p.res = nuevo; ta.value = nuevo; }
            p.resAuto = nuevo; pie(); cambio(p);
        };
        // En PC las preguntas van a la derecha, sobre el texto armado; en pantallas angostas, debajo de su grupo.
        const ancho = window.matchMedia('(min-width: 900px)');
        const panel = el('div', { class: 'dpr-rlins' });
        let ultima = (p.resTipos[p.resTipos.length - 1] || {}).t;   // única pregunta abierta en el panel derecho
        const grupoEl = (g) => {
            const abierto = abiertos.has(g.id), fijo = g.id === 'g6';
            const cab = el(fijo ? 'p' : 'button', { type: fijo ? null : 'button', class: 'dpr-rgh', 'aria-expanded': fijo ? null : String(abierto),
                onclick: fijo ? null : () => { if (abierto) abiertos.delete(g.id); else abiertos.add(g.id); pintarGrupos(); } },
                el('i'), g.n, fijo ? null : el('span', { class: 'dpr-rgf', text: abierto ? '▾' : '▸', 'aria-hidden': 'true' }), abierto ? null : el('small', { text: g.t.map((T) => T.n).join(' · ') }));
            const tps = el('div', { class: 'dpr-tps' }, ...g.t.map((T) => {
                const on = p.resTipos.some((x) => x.t === T.id);
                return el('button', { type: 'button', class: 'dpr-tq' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => alternar(T) },
                    el('span', { class: 'dpr-tqi', text: T.ic, 'aria-hidden': 'true' }), el('span', { class: 'dpr-tqt' }, T.n, el('small', { text: T.e })));
            }));
            const elegidas = p.resTipos.filter((x) => TIPO_RES[x.t].g === g.id);
            return el('div', { class: 'dpr-rg dpr-rg-' + g.id }, cab, abierto ? tps : null, !ancho.matches && abierto && elegidas.length ? el('div', { class: 'dpr-rlins' }, ...elegidas.map(lineaEl)) : null);
        };
        // Las que no están abiertas quedan en una línea: nombre, primer dato y si falta algo.
        const resumenEl = (e) => {
            const T = TIPO_RES[e.t];
            return el('button', { type: 'button', class: 'dpr-rmin dpr-rg-' + T.g, onclick: () => { ultima = e.t; pintarGrupos(); } },
                el('span', { text: `${T.ic} ${T.n}` + (t(e.v[0]) ? ' · ' + e.v[0] : '') + (faltaDato(e) ? ' · falta un dato' : '') }),
                el('span', { text: '✎', 'aria-hidden': 'true' }));
        };
        const pintarGrupos = () => {
            rejilla.replaceChildren(...GRUPOS_RES.map(grupoEl));
            panel.replaceChildren(...(ancho.matches ? p.resTipos.map((e) => (e.t === ultima ? lineaEl(e) : resumenEl(e))) : []));
            // En el celular, «Así quedará en tu CV» va pegado a la pregunta de la última tarjeta tocada.
            const linea = !ancho.matches && TIPO_RES[ultima] && rejilla.querySelector(`.dpr-rg-${TIPO_RES[ultima].g} > .dpr-rlins`);
            if (linea) linea.after(juntos); else lado.append(juntos);
        };
        ancho.onchange = pintarGrupos;
        const alternar = (T) => {
            const hay = p.resTipos.some((x) => x.t === T.id);
            p.resTipos = hay ? p.resTipos.filter((x) => x.t !== T.id) : [...p.resTipos, nuevaLinea(T.id)];
            ultima = hay ? (p.resTipos[p.resTipos.length - 1] || {}).t : T.id;
            pintarGrupos(); aplicar();
        };
        const lineaEl = (e) => {
            const T = TIPO_RES[e.t];
            const falta = el('div', { class: 'dpr-aviso' }, el('b', { text: 'Falta un dato para que salga en tu CV. ' }), 'Completa la información adicional para incluir este resultado en la descripción de tu proyecto.');
            const sale = el('div', { class: 'dpr-sale' });
            const ver = () => { falta.hidden = !faltaDato(e); const f = fraseDeLinea(e); sale.replaceChildren(...(f ? ['Sale así: ', el('b', { text: f })] : [])); };
            const campos = T.campos.map((c, i) => {
                const inp = el('input', { class: 'dpr-in', type: 'text', placeholder: (c.ops ? 'O escríbelo. ' : '') + 'Ej. ' + c.ej, 'aria-label': c.et });
                inp.value = e.v[i] || '';
                let chips = [];
                const marcar = () => chips.forEach((b) => { const on = b.textContent === inp.value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
                const poner = (v) => { inp.value = e.v[i] = v; marcar(); ver(); aplicar(); };
                chips = (c.ops || []).map((o) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s', text: o, onclick: () => poner(inp.value === o ? '' : o) }));
                marcar();
                inp.addEventListener('input', () => { e.v[i] = inp.value; marcar(); ver(); aplicar(); });
                return el('div', { class: 'dpr-campo' }, el('span', { text: c.et }), c.ops ? el('div', { class: 'dpr-ops' }, ...chips) : null, inp);
            });
            ver();
            return el('div', { class: 'dpr-rl dpr-rg-' + T.g },
                el('div', { class: 'dpr-rlh' }, el('span', { text: `${T.ic} ${T.n}` }),
                    el('button', { type: 'button', class: 'dpr-rx', 'aria-label': 'Quitar: ' + T.n, title: 'Quitar', text: '×', onclick: () => alternar(T) })),
                ...campos, falta, sale, T.nota ? el('span', { class: 'dpr-rnota', text: '💡 ' + T.nota }) : null);
        };
        p.resTipos.forEach((x) => abiertos.add(TIPO_RES[x.t].g));
        lado = el('div', { class: 'dpr-rder' }, panel, juntos);
        pintarGrupos(); pie();

        return el('div', { class: 'dpr-bl dpr-res' },
            el('p', { class: 'dpr-lab' }, '¿Qué resultados o avances tuvo tu proyecto? ', marca(), opcional()),
            el('small', { class: 'dpr-ay', text: 'Selecciona uno o varios resultados que describan lo que ocurrió con tu proyecto. Si ninguno encaja, puedes escribir otro.' }),
            el('div', { class: 'dpr-par dpr-par-res' }, rejilla, lado),
            el('div', { class: 'dpr-colb dpr-enl' }, el('p', { class: 'dpr-lab dpr-sm' }, 'Enlace o demostración ', marca(), opcional()),
                el('small', { class: 'dpr-ay', text: 'Agrega un enlace para consultar el proyecto, ver una demostración o acceder a una publicación. Ejemplo: repositorio, sitio web, prototipo o presentación pública.' }),
                entrada(p, 'enlace', 'Pega aquí el enlace')));
    }
    const RENDER = [pasoBasico, pasoProyecto, pasoRes, pasoCon];

    // ── «Ver cómo sale en tu CV» ── solo se mira: todo se escribe y se corrige en los pasos.
    function textoCV(p, registro) {
        const cab = el('b'), per = el('small', { class: 'dpr-per' }), cuerpo = el('p', { class: 'dpr-cvtxt' }), herr = el('p'), enl = el('p', { class: 'dpr-enlcv' });
        function sync() {
            cab.textContent = tituloDe(p);
            per.textContent = periodoCV(p); per.hidden = !per.textContent;
            const { texto, enlace } = partesProyecto({ queHiciste: textoFinal(p), resultado: p.res, enlace: p.enlace });
            cuerpo.textContent = texto || 'Aquí aparecerá tu descripción.';
            cuerpo.classList.toggle('vacio', !texto);
            const h = herrTodas(p);
            herr.replaceChildren(el('b', { text: 'Herramientas: ' }), h.join(', ') + '.'); herr.hidden = !h.length;
            enl.replaceChildren(el('b', { text: 'Enlace: ' }), enlace); enl.hidden = !enlace;
        }
        registro.push(sync);
        sync();
        return el('div', { class: 'dpr-prev' }, cab, per, cuerpo, herr, enl);
    }
    function ajustarVista() {      // abierta en el último paso; plegada en los demás
        if (!vercv) return;
        vercv.open = nPaso === ULTIMO;
        vercv.querySelector('summary').textContent = nPaso === ULTIMO ? '👀 Así sale en tu CV' : '👀 Ver cómo sale en tu CV';
    }

    // ── cabecera del paso, navegación y panel ──
    function cabPaso(p, i) {
        const [c, x] = estadoPaso(p, i);
        marcaPaso = el('span', { class: 'dpr-marca ' + c, text: x });
        const b = el('span', { class: 'dpr-ph-b' }); b.textContent = IC[i];
        return el('div', { class: 'dpr-ph' }, b, el('div', { class: 'dpr-ph-t' }, el('h3', { text: PASOS_P[i] }), el('p', { text: SUB[i] })), el('span', { class: 'dpr-ph-m' }, marcaPaso));
    }
    function navPasos(p) {
        return el('div', { class: 'dpr-nav2' },
            el('button', { type: 'button', class: 'dpr-btn', text: '‹ Paso anterior', disabled: nPaso === 0, onclick: () => irPaso(nPaso - 1) }),
            nPaso < PASOS_P.length - 1
                ? el('button', { type: 'button', class: 'dpr-btn pri', text: 'Siguiente paso ›', onclick: () => irPaso(nPaso + 1) })
                : el('button', { type: 'button', class: 'dpr-btn pri', text: 'Terminar ✔', onclick: () => cerrar(p) }));
    }
    // La punta del panel apunta al engranaje del paso actual.
    function flecha() {
        if (!pan || !gear || !pan.isConnected || !gear.nodo.isConnected) return;
        const r = gear.nodo.getBoundingClientRect(), q = pan.getBoundingClientRect();
        if (!r.width || !q.width) return;
        const x = r.left + (parseFloat(gear.xPct(nPaso)) / 100) * r.width - q.left;
        pan.style.setProperty('--nx', Math.max(30, Math.min(q.width - 30, x)).toFixed(0) + 'px');
    }
    addEventListener('resize', flecha);
    function pintarPanel(anim) {
        if (!pan || !abierta) return;
        const p = abierta, k = COL[nPaso];
        pan.style.setProperty('--k', k); pan.style.setProperty('--g', k + '33'); pan.style.setProperty('--tint', TINT[nPaso]);
        pan.replaceChildren(cabPaso(p, nPaso), RENDER[nPaso](p), navPasos(p));
        if (p.ejemplo) pan.querySelectorAll('input, textarea, select, button').forEach((b) => { if (!b.closest('.dpr-nav2') && !b.classList.contains('dpr-rgh')) b.disabled = true; });      // el ejemplo solo se mira
        if (anim) { pan.classList.remove('nuevo'); void pan.offsetWidth; pan.classList.add('nuevo'); }
        flecha();
        if (foco) {
            const x = pan.querySelector(`[data-foco="${foco}"]`); foco = null;
            if (x) { x.focus({ preventScroll: true }); try { const n = x.value.length; x.setSelectionRange(n, n); } catch (e) { /* campo sin cursor */ } }
        }
    }
    function pintarChips() {      // en el celular los nombres no caben dentro de los engranajes: salen como fichas
        if (!chips5 || !abierta) return;
        chips5.replaceChildren(...PASOS_P.map((n, i) => {
            const [c] = estadoPaso(abierta, i);
            return el('button', { type: 'button', class: (i === nPaso ? 'on ' : '') + (c === 'hh' ? 'hh' : ''), style: `--k:${COL[i]}`, text: n, 'aria-current': i === nPaso ? 'step' : null, onclick: () => irPaso(i) });
        }));
    }
    function irPaso(i) {
        const destino = Math.max(0, Math.min(ULTIMO, i));
        // De «Lo básico» no se avanza sin decir si fue solo o en equipo (los ejemplos solo se miran).
        if (nPaso === 0 && destino > 0 && abierta && !abierta.mod && !abierta.ejemplo) { avisoModo = true; pintarPanel(); return; }
        avisoModo = false; nPaso = destino; lote = 0;
        if (gear) gear.repintar(true);
        pintarPanel(true); pintarChips(); ajustarVista();
    }
    function refrescar() {
        if (!abierta) return;
        if (pill) { const e = estadoDe(abierta); pill.className = 'dpr-sello e' + e; pill.textContent = etiquetaEstado(abierta, e); }
        syncsD.forEach((f) => f());
        if (marcaPaso) { const [c, x] = estadoPaso(abierta, nPaso); marcaPaso.className = 'dpr-marca ' + c; marcaPaso.textContent = x; }
        if (gear) gear.repintar();
        pintarChips();
    }

    // ── la lista de proyectos: bloque con círculo, solo el nombre ──
    const conExperiencia = () => (D.leerCV().experiencias || []).some((e) => t(e.puesto) || t(e.queHiciste));
    function textoAviso() {
        const n = lista.filter((p) => p.enCV).length;
        return conExperiencia()
            ? 'Ya tienes experiencia en tu CV, así que no hay un número fijo de proyectos: elige los que respalden el puesto al que postulas.'
            : (n > RECOMENDADO
                ? 'Con más de 4 proyectos el CV se alarga. Tú decides cuáles quedan.'
                : `Para tus primeras prácticas o al egresar, 3 o 4 proyectos bastan: mejor pocos y que respalden lo que buscas. Hoy muestras ${n}. Los demás quedan guardados.`);
    }
    const ejemplos = modelosEjemplo();
    function vistaLista() {
        const verEjemplos = lista.length === 0;
        const items = (verEjemplos ? ejemplos : lista).map((p, i) => {
            const e = estadoDe(p);
            const ic = el('span', { class: 'dpr-bk-ic' }); ic.append(svgIcono(IC_ESTADO[e], '#fff', 24, 2.2));
            const tarjeta = el('button', { type: 'button', class: 'dpr-bk' + (p.ejemplo ? ' ej' : ''), style: `--c:${PAL[i % PAL.length]}`, 'aria-label': `${p.ejemplo ? 'Ejemplo: ' : ''}${tituloDe(p)}. ${ESTADOS[e]}. Abrir`, onclick: () => abrir(p) },
                el('div', { class: 'dpr-bk-blk' }, el('b', { text: inicial(tituloDe(p)) })), ic,
                el('div', { class: 'dpr-bk-card' }, p.ejemplo ? el('span', { class: 'dpr-bk-ej', text: 'Ejemplo' }) : null, el('h4', { text: tituloDe(p) }),
                    // «Falta: …» solo sale cuando algo obligatorio falta; si el proyecto está completo la línea queda vacía pero conserva su espacio, para que título y puntos queden alineados entre tarjetas. Los puntos siguen el color de cada paso: llenos si lo completó, vacíos si no.
                    e === 1 && faltan(p).length ? el('small', { class: 'dpr-bk-falta', text: 'Falta: ' + faltan(p).join(', ') }) : el('small', { class: 'dpr-bk-falta', 'aria-hidden': 'true' }),
                    el('span', { class: 'dpr-pts', role: 'img', 'aria-label': 'Pasos completos: ' + PASOS_P.filter((_, k) => hechas(p)[k]).join(', ') || 'ninguno' },
                        ...hechas(p).map((ok, k) => el('i', { class: ok ? 'on' : '', style: `--k:${COL[k]}`, title: PASOS_P[k] })))));
            // Los proyectos propios llevan una X chica para borrarlos sin abrirlos (pide confirmar y deja deshacer); los ejemplos no.
            if (p.ejemplo) return tarjeta;
            return el('div', { class: 'dpr-bkw' }, tarjeta, el('button', { type: 'button', class: 'dpr-bk-x', 'aria-label': `Borrar proyecto: ${tituloDe(p)}`, title: 'Borrar proyecto', text: '×', onclick: () => quitar(p) }));
        });
        return el('div', { class: 'dpr-lista' },
            verEjemplos ? el('p', { class: 'dpr-msg dpr-ejintro', text: 'Así se verán tus proyectos. Estos tres son ejemplos para mirar: desaparecen cuando crees el tuyo.' }) : null,
            el('div', { class: 'dpr-gB' }, ...items, el('button', { type: 'button', class: 'dpr-bk-new', text: '+ Nuevo proyecto', onclick: nuevo })),
            verEjemplos ? null : el('p', { class: 'dpr-msg', text: textoAviso() }));
    }

    // ── la tarjeta abierta: cabecera, engranajes, panel del paso, «Ver cómo sale en tu CV» y pie ──
    function vistaEditor(p) {
        const e = estadoDe(p), ej = !!p.ejemplo;
        const nom = el('textarea', { class: 'dpr-in dpr-nom-in', rows: 1, placeholder: 'Nombre del proyecto', 'aria-label': 'Nombre del proyecto' });
        nom.value = p.nombre; nom.disabled = ej;
        // Baja de línea cuando es largo: crece en alto y no admite saltos de línea.
        const altoNom = () => { nom.style.height = 'auto'; nom.style.height = `${nom.scrollHeight + nom.offsetHeight - nom.clientHeight}px`; };
        let anchoNom = 0;
        new ResizeObserver(() => { if (nom.clientWidth !== anchoNom) { anchoNom = nom.clientWidth; altoNom(); } }).observe(nom);
        nom.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.preventDefault(); });
        nom.addEventListener('input', () => {
            if (/[\r\n]/.test(nom.value)) nom.value = nom.value.replace(/[\r\n]+/g, ' ');
            p.nombre = nom.value; altoNom(); cambio(p);
        });
        vigilarTexto(nom, { id: 'proyecto.nombre' });      // el nombre es como un cargo: se limpian espacios dobles; sin aviso de mayúsculas (los nombres llevan las suyas)
        pill = el('span', { class: 'dpr-sello e' + e, text: etiquetaEstado(p, e) });
        const sw = el('input', { type: 'checkbox' }); sw.checked = p.enCV;
        sw.addEventListener('change', () => { p.enCV = sw.checked; guardarYa(p); });
        const volverArriba = el('button', { type: 'button', class: 'dpr-btn dpr-sm', text: '‹ Volver a mis proyectos', onclick: () => cerrar(p) });
        const volverAbajo = el('button', { type: 'button', class: 'dpr-btn dpr-fin', text: 'Volver a mis proyectos', onclick: () => cerrar(p) });
        const borrar = el('button', { type: 'button', class: 'dpr-borrar', text: 'Borrar proyecto', onclick: () => quitar(p) });
        gear = crearEngranajes({ nombres: PASOS_P, nom2: NOM2, colores: COL, tintes: TINT, iconos: IC, estado: (i) => estadoPaso(abierta, i), activo: () => nPaso, alElegir: irPaso });
        chips5 = el('div', { class: 'dpr-chips5' });
        pan = el('div', { class: 'dpr-pn' });
        syncsD = [];
        const ver = el('details', { class: 'dpr-vercv' }, el('summary'), textoCV(p, syncsD));
        vercv = ver;
        const aviso = ej ? el('div', { class: 'dpr-banner' }, el('span', { text: 'Esto es un ejemplo, solo para mirar: así se ve un proyecto ya armado. No se guarda ni sale en tu CV.' }),
            el('button', { type: 'button', class: 'dpr-btn pri dpr-sm', text: 'Crear mi propio proyecto', onclick: nuevo })) : null;
        return el('div', { class: 'dpr-ed' + (ej ? ' ej' : '') }, aviso,
            el('div', { class: 'dpr-ed-head' }, el('div', {}, volverArriba), nom,
                el('div', { class: 'dpr-ed-info' }, pill, ...(ej ? [] : [el('label', { class: 'dpr-sw' }, sw, 'Va en mi CV'), el('small', { class: 'dpr-ay', text: 'Todo se guarda solo mientras escribes.' })]))),
            gear.nodo, chips5, pan, ver, el('div', { class: 'dpr-pie' }, volverAbajo, ej ? null : borrar));
    }

    const deck = el('div', { class: 'dpr-deck' });
    function pintarTodo() {
        deck.replaceChildren(abierta ? vistaEditor(abierta) : vistaLista());
        if (!abierta) { pill = pan = gear = chips5 = marcaPaso = vercv = null; syncsD = []; return; }
        pintarPanel(false); pintarChips(); ajustarVista();
        requestAnimationFrame(flecha);
    }
    function abrir(p) {
        guardarTodo(); abierta = p; nPaso = p.ejemplo ? 0 : pasoInicial(p); lote = 0; avisoModo = false;
        pintarTodo();
        deck.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    // Cerrar la tarjeta: todo ya se guardó solo. Si quedó totalmente vacía (alguien que solo entró a mirar), se descarta para no dejar proyectos en blanco.
    function cerrar(p) {
        if (p.ejemplo) { abierta = null; pintarTodo(); return; }
        if (vacia(p)) {
            clearTimeout(pendientes.get(p.id)); pendientes.delete(p.id);
            D.quitarElemento('proyecto', p.id); lista = lista.filter((x) => x !== p);
            E.cv = D.leerCV(); E.alRefrescar();
        } else guardarYa(p);
        abierta = null; pintarTodo();
    }
    function nuevo() {
        guardarTodo();
        const base = D.nuevoElemento('proyecto', { origen: 'manual', enCV: false });
        const p = aModelo(base); p.enCV = false;
        lista.push(p); abierta = p; nPaso = 0; lote = 0; avisoModo = false;
        E.cv = D.leerCV(); E.alRefrescar();
        pintarTodo();
        deck.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    async function quitar(p) {
        const ok = await confirmarModal({ titulo: '¿Borrar este proyecto?', texto: `Se quita «${tituloDe(p)}» de tu lista y de tu CV. Tendrás unos segundos para deshacer.`, ok: 'Sí, borrar' });
        if (!ok) return;
        clearTimeout(pendientes.get(p.id)); pendientes.delete(p.id);
        const copia = aGuardado(p);
        D.quitarElemento('proyecto', p.id);
        lista = lista.filter((x) => x !== p); abierta = null;
        E.cv = D.leerCV(); E.alRefrescar();
        pintarTodo();
        toast({ id: 'borrado', texto: `Listo. Se borró «${tituloDe(p)}».`, boton: 'Deshacer', alBoton: () => {
            D.guardarElemento('proyecto', copia);
            lista = D.leerCV().proyectos.map(aModelo);
            E.cv = D.leerCV(); E.alRefrescar(); pintarTodo();
        } });
    }

    // Llega un cambio de otro dispositivo: se actualiza lo que no se está escribiendo.
    function recargar() {
        const remoto = D.leerCV().proyectos;
        const editando = (id) => (abierta && abierta.id === id) || pendientes.has(id);
        const locales = new Map(lista.map((p) => [p.id, p]));
        const nueva = [];
        for (const x of remoto) { const l = locales.get(x.id); nueva.push(l && editando(x.id) ? l : aModelo(x)); }
        for (const p of lista) if (editando(p.id) && !remoto.some((x) => x.id === p.id) && p === abierta) nueva.push(p);
        lista = nueva;
        if (abierta && (abierta.ejemplo ? lista.length > 0 : !lista.includes(abierta))) abierta = null;
        if (abierta) refrescar(); else pintarTodo();
    }

    // ── armado ──
    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => { guardarTodo(); alHub(); } });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => { guardarTodo(); alAbrir(sig.id); } }));
    nav.append(botonBorrarPaso(paso, nav));
    const caja = el('section', { class: 'dpr-caja', 'aria-label': 'Mis proyectos' }, deck);
    const portafolio = el('details', { class: 'dpc-det dpr-portafolio' }, el('summary', { text: C.PROY_PORTAFOLIO_TITULO }), el('p', { class: 'dp-suave', text: C.PROY_PORTAFOLIO }));
    const raiz = el('div', { class: 'dpr-pantalla' }, volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }), el('p', { class: 'dpp-sub', text: paso.porQue }), caja, portafolio, nav);
    activa = { recargar };
    cargarCatalogo().then(() => { if (abierta && nPaso === 3) pintarPanel(); }).catch(() => { /* sin catálogo se usan las ideas básicas */ });
    pintarTodo();
    return raiz;
}
