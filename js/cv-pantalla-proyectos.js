// js/cv-pantalla-proyectos.js — Pantalla propia de «Proyectos»: la lista de proyectos (bloques con círculo, solo el nombre) y, al abrir uno, su tarjeta con cinco engranajes.
// El director (cv-profesional.js) la dibuja en #dpPantalla. Cada proyecto se completa en 5 pasos, uno por engranaje:
// 1 Lo básico · 2 En qué consistió · 3 Tu aporte · 4 Con qué · 5 Resultado. Los engranajes dicen cuál es obligatorio y cuál falta; las ayudas cambian según el área.
// La vista previa «Así sale en tu CV» solo aparece en el último paso (y, plegada, debajo de la tarjeta).
// Nada de esta pantalla lleva a otra sección. Los datos viven en los mismos elementos «proyecto» de siempre:
//   queHiciste (texto final que se imprime) · herramientas / herr · evidencia (resultado + enlace) · enCV (va o no al CV) + las respuestas de cada paso.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=5';
import { vigilarTexto } from './cv-forma-aviso.js?v=1';
import { gruposDesde, aplanarHerramientas } from './desarrollo-redaccion.js?v=5';
import { leerFecha, escribirFecha, selectoresFecha } from './cv-fecha-mes-anio.js?v=2';
import { proyectoCompleto } from './desarrollo-reglas.js?v=7';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { CLAVE_AJUSTES } from './desarrollo-estado.js?v=5';
import { periodoProyecto } from './cv-documento.js?v=12';
import { crearEngranajes } from './cv-engranajes-proyectos.js?v=1';
import { AYUDA_AREAS, AREA_POR_DEFECTO, CIERRES, rotar } from './cv-ayuda-proyectos.js?v=1';
import { GRUPOS_RES, TIPO_RES, plantillaDe, ejemploDe, nuevaLinea, textoDeTipos, limpiarTipos } from './cv-tipos-resultado.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const GR = [
    ['sw', 'Software y tecnologías', ['AutoCAD', 'Excel', 'Python'], 'software'],
    ['eq', 'Equipos y materiales', ['Sonómetro', 'Cinta métrica', 'Impresora 3D'], 'equipos'],
    ['me', 'Métodos y técnicas', ['Encuestas', 'Muestreo', 'Diagrama de flujo'], 'metodos'],
];
const ESTADOS = ['Por empezar', 'A medias', 'Listo para tu CV'];
const PASOS_P = ['Lo básico', 'En qué consistió', 'Tu aporte', 'Con qué', 'Resultado'];
const NOM2 = [['Lo básico'], ['En qué', 'consistió'], ['Tu aporte'], ['Con qué'], ['Resultado']];
const SUB = ['Solo o en equipo, y el periodo', 'Qué fue el proyecto', 'Lo que hiciste tú', 'Con qué lo hiciste', 'Cómo salió y dónde verlo'];
const COL = ['#3C7CF8', '#00A86B', '#7A1CFF', '#E89200', '#E5192E'];
const TINT = ['#EAF1FF', '#E3F7EC', '#F1E8FF', '#FFF3DC', '#FFEDEF'];
const PAL = ['#12A3A8', '#6B4CE6', '#E8A300', '#1FAA3C', '#E03C9C', '#E8512B'];     // colores de los bloques de la lista
const IC = [
    '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M8 12h8M8 16h5"/>',
    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'];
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
const minuscula = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const cuenta = (s) => t(s).split(/\s+/).filter(Boolean).length;
// Los «…» que dejan los chips de «Tu aporte» sirven para completar la frase; si quedan sin completar, no pasan al CV (la frase queda como se escribió).
const sinPuntos = (s) => (typeof s === 'string' ? s.replace(/[ \t]*…[ \t]*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim() : '');
const RECOMENDADO = 4;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const fin = (s) => { s = t(s); return s ? (/[.!?]$/.test(s) ? s : s + '.') : ''; };

// ───────────── modelo: de lo guardado a la carta, y de la carta a lo guardado ─────────────
function aModelo(x) {
    const herr = gruposDesde(x);
    const m = {
        id: x.id, raw: x,
        nombre: x.nombre || '', cat: x.categoria || '', mod: x.modalidad || '', pers: x.personas || '',
        desde: x.desde || '', hasta: x.hasta || '', sigue: !!x.sigue,
        que: x.queConsistio || '', nec: x.necesidad || '', aporte: x.aporte || '', herr,
        res: x.resultado !== undefined ? x.resultado : (x.evidencia || ''), enlace: x.enlace || '',
        resTipos: limpiarTipos(x.resTipos), resAuto: typeof x.resAuto === 'string' ? x.resAuto : '',
        enCV: x.enCV !== false,
        manual: typeof x.textoManual === 'string' ? x.textoManual : null,
    };
    // Proyecto guardado con el formulario anterior: su descripción queda como texto editado a mano, hasta que complete los pasos.
    if (m.manual === null && !m.que && !m.aporte && t(x.queHiciste)) m.manual = x.queHiciste;
    // Ese texto ya escrito pasa a la descripción del paso 2: así se ve y se corrige en un solo lugar.
    if (m.manual !== null && !m.que && !m.aporte) { m.que = m.manual; m.manual = null; }
    return m;
}
const textoAuto = (p) => [fin(cap(t(p.que))), fin(cap(t(sinPuntos(p.aporte))))].filter(Boolean).join(' ');
const textoFinal = (p) => (p.manual !== null ? p.manual : textoAuto(p));
const herrTodas = (p) => [...p.herr.sw, ...p.herr.eq, ...p.herr.me];
const evidenciaDe = (p) => [t(p.res), t(p.enlace)].filter(Boolean).join(' · ');

function aGuardado(p) {
    const o = {
        ...p.raw, id: p.id,
        nombre: p.nombre, categoria: p.cat, modalidad: p.mod, personas: p.pers, desde: p.desde, hasta: p.hasta, sigue: p.sigue,
        queConsistio: p.que, necesidad: p.nec, aporte: sinPuntos(p.aporte), herr: p.herr, herramientas: aplanarHerramientas(p.herr),
        resultado: p.res, resTipos: p.resTipos.map((e) => ({ t: e.t, m: e.m, v: [...(e.v || [])] })), resAuto: p.resAuto, enlace: p.enlace, evidencia: evidenciaDe(p), enCV: p.enCV, queHiciste: textoFinal(p), origen: 'manual',
    };
    if (p.manual !== null) o.textoManual = p.manual; else delete o.textoManual;
    return o;
}
const hechas = (p) => [!!(p.mod || t(p.desde) || t(p.pers)), !!t(p.que), !!t(sinPuntos(p.aporte)), herrTodas(p).length > 0, !!(t(p.res) || t(p.enlace))];
function estadoDe(p) {
    const g = aGuardado(p);
    if (!t(p.nombre) && !hechas(p).some(Boolean) && !t(p.manual)) return 0;
    return proyectoCompleto(g) ? 2 : 1;
}
const tituloDe = (p) => t(p.nombre) || 'Proyecto sin nombre';
const faltan = (p) => [!t(p.nombre) && 'nombre', !textoFinal(p) && 'descripción', !herrTodas(p).length && 'herramientas'].filter(Boolean);
const etiquetaEstado = (p, e) => (e === 1 && faltan(p).length ? 'A medias · falta: ' + faltan(p).join(', ') : ESTADOS[e]);
// Estado de cada paso del menú: [clase, texto]. Obligatorios: descripción (paso 2) y herramientas (paso 4), además del nombre.
function estadoPaso(p, i) {
    const listo = ['hh', '✔ Listo'], obligatorio = ['ob', '● Obligatorio'];
    if (i === 1) return textoFinal(p) ? listo : obligatorio;
    if (i === 3) return herrTodas(p).length ? listo : obligatorio;
    if (i === 0) return (p.mod || t(p.desde)) ? listo : ['op', 'Opcional'];
    if (i === 2) return t(sinPuntos(p.aporte)) ? listo : p.mod === 'equipo' ? ['rec', '★ Recomendado'] : p.mod === 'solo' ? ['op', 'No hace falta'] : ['op', 'Opcional'];
    return (t(p.res) || t(p.enlace)) ? listo : ['op', 'Opcional'];
}
const pasoInicial = (p) => (!textoFinal(p) ? 1 : !herrTodas(p).length ? 3 : 0);
// Una línea tal como sale en el CV: nombre · periodo · individual / en equipo / equipo de 4.
const cabecera = (p) => [tituloDe(p), periodoProyecto({ desde: p.desde, hasta: p.hasta, sigue: p.sigue, modalidad: p.mod, personas: p.pers })].filter(Boolean).join(' · ');

// Ejemplos que se ven SOLO mientras la persona no tiene proyectos propios, para que sepa cómo se verá el suyo. Viven en el código: nunca se guardan,
// no se sincronizan, no cuentan para el CV y desaparecen al crear el primer proyecto. Son de carreras distintas y de estados distintos (completo, listo sin resultado, con algo por completar).
const EJEMPLOS = [
    { id: 'ejemplo-1', nombre: 'Plan de negocio de una cafetería universitaria', modalidad: 'equipo', personas: '4', desde: 'marzo de 2025', hasta: 'julio de 2025',
        queConsistio: 'Plan de negocio de una cafetería universitaria, con estudio de mercado y proyección financiera a 12 meses.',
        aporte: 'Elaboré el estudio de mercado y la proyección de ingresos y costos en hojas de cálculo.',
        herr: { sw: ['Excel'], eq: [], me: ['Encuestas', 'Análisis financiero'] }, resultado: 'Obtuvo la nota 18 y se presentó ante el jurado del curso.', enlace: '' },
    { id: 'ejemplo-2', nombre: 'Control de costos de un pequeño taller', modalidad: 'solo', desde: 'abril de 2025', hasta: 'junio de 2025',
        queConsistio: 'Control de costos de un pequeño taller, con hoja de cálculo para registrar compras, ventas y margen por producto.',
        aporte: '', herr: { sw: ['Excel'], eq: [], me: ['Análisis de costos'] }, resultado: '', enlace: '' },
    { id: 'ejemplo-3', nombre: 'Taller de manejo del estrés para estudiantes de primer ciclo', modalidad: 'equipo', personas: '3', desde: 'mayo de 2025', hasta: 'junio de 2025',
        queConsistio: 'Taller grupal de cuatro sesiones para que estudiantes de primer ciclo aprendan técnicas de manejo del estrés.',
        aporte: 'Diseñé las dinámicas de las sesiones y conduje dos de ellas.',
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
    let pill = null, pan = null, gear = null, chips5 = null, marcaPaso = null;
    let syncsP = [], syncsD = [];      // funciones que repintan «Así sale en tu CV» (la del último paso y la plegable)
    let foco = null, lote = 0, verbo = null;        // foco: campo que recupera el cursor al repintar · lote: tanda de ideas («↻ Otras ideas»)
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
            area = sel.value; lote = 0; verbo = null;
            const aj = D.leerClave(CLAVE_AJUSTES);
            D.guardarClave(CLAVE_AJUSTES, { ...((aj && typeof aj === 'object') ? aj : {}), areaIdeas: area });
            E.alRefrescar(); pintarPanel();
        });
        return el('div', { class: 'dpr-areabar' }, el('label', { text: 'Ideas de:' }), sel, sinOtras ? null : otras());
    }
    const chicos = (...hijos) => el('div', { class: 'dpr-ops dpr-chicos' }, ...hijos);
    const ideaBtn = (texto, onclick, extra) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s' + (extra || ''), text: texto, onclick });
    const escribir = (p, clave, valor, campo) => { p[clave] = valor; foco = campo || clave; cambio(p); pintarPanel(); };

    // ── los cinco pasos (dos columnas para que la tarjeta no se alargue) ──
    function pasoBasico(p) {
        const personas = el('label', { class: 'dpr-pers' + (p.mod === 'equipo' ? '' : ' oculta') }, el('span', { text: '¿Cuántas personas? (opcional) — sale como «equipo de 4»' }), entrada(p, 'pers', 'Ej. 4'));
        const sigue = el('input', { type: 'checkbox' }); sigue.checked = p.sigue;
        sigue.addEventListener('change', () => { p.sigue = sigue.checked; cambio(p); pintarPanel(); });
        const btns = {};
        const pintar = () => {
            Object.entries(btns).forEach(([id, b]) => { b.classList.toggle('on', p.mod === id); b.setAttribute('aria-pressed', p.mod === id ? 'true' : 'false'); });
            personas.classList.toggle('oculta', p.mod !== 'equipo');
        };
        [['solo', 'Solo', 'En tu CV: «individual»'], ['equipo', 'En equipo', 'En tu CV: «equipo de 4»']].forEach(([id, n, sub]) => {
            btns[id] = el('button', { type: 'button', class: 'dpr-big', 'aria-pressed': 'false', onclick: () => { p.mod = p.mod === id ? '' : id; pintar(); cambio(p); } }, n, el('small', { text: sub }));
        });
        pintar();
        // El orden importa: la cuadrícula llena primero la columna izquierda (5 filas) y luego la derecha, de modo que cada píldora queda a la altura de su pareja.
        return el('div', { class: 'dpr-bl dpr-basico' },
            el('p', { class: 'dpr-lab' }, '¿Lo hiciste solo o en equipo? ', marca()),
            el('small', { class: 'dpr-ay', text: 'Si fue en equipo, tu aporte (paso 3) pasa a ser lo más importante.' }),
            btns.solo, btns.equipo, personas,
            el('p', { class: 'dpr-lab' }, 'Periodo ', marca(), opcional()),
            el('small', { class: 'dpr-ay', text: 'Elige el mes y el año. Si solo recuerdas el año, deja el mes sin elegir.' }),
            campoFecha(p, 'desde', 'Desde', false),
            campoFecha(p, 'hasta', 'Hasta', p.sigue, el('label', { class: 'dpr-chk dpr-sigue' }, sigue, ' Sigue en desarrollo')));
    }
    function pasoQue(p) {
        const ay = AYUDA_AREAS[area];
        const ta = entrada(p, 'que', 'Ej. ' + minuscula(ay.ej[0]), true, { descripcion: true, responsable: true });
        const frases = rotar(ay.ini, lote, 4).map((f) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s', text: f, disabled: !!t(p.que),
            onclick: () => { if (!t(p.que)) escribir(p, 'que', f.replace(/…/g, ' ').replace(/\s+/g, ' '), 'que'); } }));
        ta.addEventListener('input', () => frases.forEach((b) => { b.disabled = !!t(p.que); }));
        const ejemplos = rotar(ay.ej, lote, 3).map((x) => el('div', { class: 'dpr-ej' }, el('span', { text: x }),
            el('button', { type: 'button', class: 'dpr-btn dpr-xs', text: 'Usar como base', onclick: () => escribir(p, 'que', x, 'que') })));
        // Tres preguntas a todo lo ancho, el cuadro de escribir como protagonista (borde del color del paso), frases en cuadrícula pareja y ejemplos con franja de color. Sin relleno amarillo.
        const PREGUNTAS = [['¿Qué es?', 'Di en una frase qué fue: una aplicación, un estudio, un taller, un plan.', '#00A86B'], ['¿Para quién es?', 'Quién lo usa o a quién ayuda: estudiantes, una empresa, un colegio.', '#3C7CF8'], ['¿Qué hace?', 'Qué resuelve o qué permite hacer, en pocas palabras.', '#E89200']];
        return el('div', { class: 'dpr-bl dpr-que' },
            el('div', { class: 'dpr-qhead' },
                el('p', { class: 'dpr-lab' }, '¿En qué consistió tu proyecto? ', marca('Sale en tu CV · es la descripción')),
                el('small', { class: 'dpr-ay', text: 'Piensa en tres cosas antes de escribir:' })),
            el('div', { class: 'dpr-q3' }, ...PREGUNTAS.map(([titulo, texto, color]) => el('div', { class: 'dpr-q', style: `--c:${color}` }, el('b', { text: titulo }), el('span', { text: texto })))),
            el('div', { class: 'dpr-cols2' },
                el('div', { class: 'dpr-colb' }, ta, el('small', { class: 'dpr-ay', text: 'Solo qué fue el proyecto. Lo que hiciste tú va en «Tu aporte».' })),
                el('div', { class: 'dpr-qcaja' },
                    el('p', { class: 'dpr-lab dpr-sm', text: 'Toca una frase para empezar' + (t(p.que) ? ' (disponible cuando el cuadro está vacío):' : ':') }),
                    barraArea(),
                    el('div', { class: 'dpr-qfrases' }, ...frases))),
            el('p', { class: 'dpr-lab' }, 'Ejemplos completos para inspirarte'),
            el('div', { class: 'dpr-ejg' }, ...ejemplos));
    }
    // «Tu aporte»: tres renglones (Cómo empezar · Qué parte · Cómo cerrar). Cada chip deja un «…» seleccionado para escribir encima; el verbo se reconoce también si lo escribes a mano.
    function pasoAporte(p) {
        const V = AYUDA_AREAS[area].v, claves = Object.keys(V);
        const verboDe = (txt) => { let r = null; String(txt || '').replace(/…/g, ' ').split(/[\s,.;:]+/).forEach((w) => { if (V[w]) r = w; }); return r; };
        verbo = verboDe(p.aporte);
        const ta = entrada(p, 'aporte', 'Ej. ' + claves[0] + ' ' + V[claves[0]][0], true, { descripcion: true, responsable: true });
        const av = el('div', { class: 'dpr-aviso', hidden: true });
        const cA = el('div', { class: 'dpr-ops dpr-chicos' }), cB = el('div', { class: 'dpr-ops dpr-chicos' }), cC = el('div', { class: 'dpr-ops dpr-chicos' });
        const verAviso = () => {
            const v = p.aporte || '', n = cuenta(v.replace(/…/g, ' '));
            if (v.includes('…')) av.textContent = '💡 Los puntos suspensivos («…») indican dónde debes completar la frase con tu propia información. Reemplázalos escribiendo lo que corresponda. Si no lo haces, los puntos suspensivos se eliminarán de tu CV y la frase podría quedar incompleta.';
            else if (n > 0 && n < 4) av.textContent = 'Cuenta qué parte hiciste: añade el «qué» (por ejemplo «el módulo de…») y, si puedes, «con qué» o «para qué».';
            else { av.hidden = true; return; }
            av.hidden = false;
        };
        const quitaPendiente = () => (p.aporte || '').replace(/\s*…\s*$/, '').trim();
        const poner = (valor) => {
            ta.value = valor; p.aporte = valor; cambio(p); actualizar();
            ta.focus({ preventScroll: true });
            try { ta.setSelectionRange(valor.length - 1, valor.length); } catch (e) { /* campo sin cursor */ }
        };
        const ponerVerbo = (x) => { const a = quitaPendiente(); poner(a ? a.replace(/[.]$/, '') + ' y ' + minuscula(x) + ' …' : x + ' …'); };
        const ponerIdea = (x) => { const a = quitaPendiente(); poner((a ? a + ' ' : '') + x.replace(/…$/, '').trim() + ' …'); };
        function actualizar() {
            verbo = verboDe(p.aporte);
            cA.replaceChildren(...claves.map((x) => ideaBtn(x, () => ponerVerbo(x), verbo === x ? ' on' : '')));
            cB.replaceChildren(...(verbo ? V[verbo].map((x) => ideaBtn(x, () => ponerIdea(x))) : [el('span', { class: 'dpr-ay dpr-vacio', text: 'Elige primero un verbo y aquí aparecen ideas para completar tu frase.' })]));
            cC.replaceChildren(...CIERRES.map((x) => ideaBtn(x, () => ponerIdea(x))));
            verAviso();
        }
        ta.addEventListener('input', actualizar);
        actualizar();
        const fila = (nombre, ayuda, color, cuerpo) => el('div', { class: 'dpr-ren', style: `--c:${color}` },
            el('div', { class: 'dpr-ren-et' }, el('i'), el('div', {}, el('b', { text: nombre }), el('small', { text: ayuda }))), cuerpo);
        return el('div', { class: 'dpr-bl dpr-aporte' },
            el('p', { class: 'dpr-lab' }, '¿Qué hiciste tú en el proyecto? ', marca()),
            el('small', { class: 'dpr-ay', text: p.mod === 'equipo'
                ? 'En un proyecto de equipo, aquí muestras tu parte. Fórmula: verbo + qué parte + con qué o para qué.'
                : (p.mod === 'solo' ? 'Como lo hiciste solo, no hace falta: todo fue tuyo. Si quieres, puedes destacar una parte especial.' : 'Si fue en equipo, aquí muestras tu parte. Fórmula: verbo + qué parte + con qué o para qué.') }),
            el('div', { class: 'dpr-rens' },
                el('div', { class: 'dpr-rhead' }, barraArea(true)),
                fila('Cómo empezar', 'Elige un verbo', '#7A1CFF', cA),
                fila('Qué parte', 'Elige una idea', '#3C7CF8', cB),
                fila('Cómo cerrar', 'Elige un cierre', '#E89200', cC)),
            el('div', { class: 'dpr-colb' }, ta, av));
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
            el('p', { class: 'dpr-lab' }, '¿Con qué lo hiciste? ', marca()),
            el('small', { class: 'dpr-ay', text: 'Toca las que usaste. Es lo que más miran los reclutadores para saber qué sabes usar.' }),
            el('div', { class: 'dpr-areaw' }, barraArea()),
            tarjetas,
            el('small', { class: 'dpr-ay', text: 'No necesitas completar los tres grupos. Escribe lo que quieras; lo sugerido es solo un atajo.' }));
    }
    // «Resultado»: tarjetas de tipo en 4 grupos de color (más «Otro resultado»). Cada tarjeta elegida abre una línea con huecos para escribir los datos;
    // la frase del CV se arma sola y se escribe en el cuadro «Tu resultado», que se puede corregir a mano. Una línea con algún hueco vacío no pasa al CV.
    function pasoRes(p) {
        const ta = entrada(p, 'res', 'Ej. Recibió una calificación de 18 en Algoritmia', true);
        const armado = () => textoDeTipos(p.resTipos);
        const aviso = el('small', { class: 'dpr-ay', text: 'Editaste este texto a mano, por eso no cambia al usar las tarjetas.' });
        const usar = el('button', { type: 'button', class: 'dpr-btn dpr-xs', text: 'Usar el texto armado con mis tarjetas',
            onclick: () => { p.res = p.resAuto = armado(); ta.value = p.res; pie(); cambio(p); } });
        const pie = () => { aviso.hidden = usar.hidden = !(armado() && p.res !== armado()); };
        ta.addEventListener('input', pie);
        const rejilla = el('div', { class: 'dpr-rgrid' }), lineas = el('div', { class: 'dpr-rlins' });

        // Tras tocar una tarjeta o escribir un dato: el texto armado reemplaza al del cuadro solo si la persona no lo editó a mano.
        const aplicar = () => {
            const nuevo = armado();
            if (!t(p.res) || p.res === p.resAuto) { p.res = nuevo; ta.value = nuevo; }
            p.resAuto = nuevo; pie(); cambio(p);
        };
        const pintarTarjetas = () => rejilla.replaceChildren(...GRUPOS_RES.map((g) => el('div', { class: 'dpr-rg dpr-rg-' + g.id },
            el('p', { class: 'dpr-rgh' }, el('i'), g.n, el('small', { text: '· ' + g.s })),
            el('div', { class: 'dpr-tps' }, ...g.t.map((T) => {
                const on = p.resTipos.some((x) => x.t === T.id);
                return el('button', { type: 'button', class: 'dpr-tq' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => alternar(T) },
                    el('span', { class: 'dpr-tqi', text: T.ic, 'aria-hidden': 'true' }), el('span', { class: 'dpr-tqt' }, T.n, el('small', { text: T.e })));
            })))));
        const alternar = (T) => {
            const hay = p.resTipos.some((x) => x.t === T.id);
            p.resTipos = hay ? p.resTipos.filter((x) => x.t !== T.id) : [...p.resTipos, nuevaLinea(T.id)];
            pintarTarjetas(); pintarLineas(); aplicar();
        };
        const lineaEl = (e) => {
            const T = TIPO_RES[e.t];
            const r = el('div', { class: 'dpr-rl dpr-rg-' + T.g });
            const cont = el('div', { class: 'dpr-rcont' }), ej = el('span', { class: 'dpr-rej' });
            const arma = () => {
                const f = plantillaDe(T, e.m); let k = 0;
                cont.replaceChildren(...f.map((x) => {
                    if (typeof x === 'string') return el('span', { text: x });
                    const i = k++;
                    const inp = el('input', { class: 'dpr-in dpr-rin' + (f.length === 1 ? ' solo' : ''), type: 'text', placeholder: x.p, 'aria-label': x.p });
                    inp.value = e.v[i] || '';
                    inp.addEventListener('input', () => { e.v[i] = inp.value; aplicar(); });
                    return inp;
                }));
                ej.textContent = 'Ej.: ' + ejemploDe(T, e.m);
            };
            if (T.modos) r.append(el('div', { class: 'dpr-rmodo' }, ...T.modos.map((M, k) => el('button', { type: 'button', class: k === e.m ? 'on' : '', 'aria-pressed': k === e.m ? 'true' : 'false', text: M.n,
                onclick: () => { e.m = k; e.v = []; pintarLineas(); aplicar(); } }))));
            r.append(cont, el('button', { type: 'button', class: 'dpr-rx', 'aria-label': 'Quitar: ' + T.n, title: 'Quitar', text: '×', onclick: () => alternar(T) }), ej);
            if (T.nota) r.append(el('span', { class: 'dpr-rnota', text: '💡 ' + T.nota }));
            arma();
            return r;
        };
        const pintarLineas = () => lineas.replaceChildren(...p.resTipos.map(lineaEl));
        pintarTarjetas(); pintarLineas(); pie();

        return el('div', { class: 'dpr-bl dpr-res' },
            el('p', { class: 'dpr-lab' }, '¿Qué resultados tuvo tu proyecto? ', marca(), opcional()),
            el('small', { class: 'dpr-ay', text: 'Selecciona uno o varios resultados que describan lo que ocurrió con tu proyecto. Si ninguno encaja, puedes escribir otro.' }),
            rejilla, lineas,
            el('div', { class: 'dpr-cols2' },
                el('div', { class: 'dpr-colb' }, el('p', { class: 'dpr-lab dpr-sm', text: 'Tu resultado (puedes cambiarlo a mano)' }), ta,
                    el('small', { class: 'dpr-ay', text: 'Escribe solo datos reales. Nunca inventes cifras.' }), aviso, usar),
                el('div', { class: 'dpr-colb' }, el('p', { class: 'dpr-lab dpr-sm' }, 'Enlace o demostración ', marca(), opcional()), entrada(p, 'enlace', 'Repositorio, demo, informe…'))));
    }
    const RENDER = [pasoBasico, pasoQue, pasoAporte, pasoCon, pasoRes];

    // ── «Así sale en tu CV» ── solo se mira: el texto se escribe y se corrige en los pasos 2 y 3. Aparece en el último paso y, plegada, debajo de la tarjeta.
    function textoCV(p, registro) {
        const cab = el('b'), cuerpo = el('p', { class: 'dpr-cvtxt' }), extra = el('p', { class: 'dpr-extra' });
        const nota = el('small', { class: 'dpr-ay', text: 'Este texto lo editaste a mano antes, por eso no cambia con tus respuestas.' });
        const auto = el('button', { type: 'button', class: 'dpr-btn', style: 'margin-top:8px', text: 'Usar el texto armado con mis respuestas',
            onclick: () => { p.manual = null; cambio(p); } });
        function sync() {
            cab.textContent = cabecera(p);
            const txt = textoFinal(p);
            cuerpo.textContent = txt || 'Aún no hay descripción. Escríbela en el paso 2.';
            cuerpo.classList.toggle('vacio', !txt);
            const l = [];
            if (herrTodas(p).length) l.push('Herramientas: ' + herrTodas(p).join(', ') + '.');
            if (evidenciaDe(p)) l.push('Resultado o evidencia: ' + evidenciaDe(p));
            extra.textContent = l.join('  ');
            extra.hidden = !l.length;
            nota.hidden = auto.hidden = !(p.manual !== null && textoAuto(p));
        }
        registro.push(sync);
        sync();
        return el('div', { class: 'dpr-prev' }, el('small', { class: 'dpr-t', text: 'Así sale en tu CV' }), cab, cuerpo, extra, nota, auto);
    }

    // ── cabecera del paso, navegación y panel ──
    function cabPaso(p, i) {
        const [c, x] = estadoPaso(p, i);
        marcaPaso = el('span', { class: 'dpr-marca ' + c, text: x });
        const b = el('span', { class: 'dpr-ph-b' }); b.append(svgIcono(IC[i], '#fff', 26, 1.8));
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
        syncsP = [];
        pan.replaceChildren(...[cabPaso(p, nPaso), RENDER[nPaso](p), nPaso === PASOS_P.length - 1 ? textoCV(p, syncsP) : null, navPasos(p)].filter(Boolean));
        if (p.ejemplo) pan.querySelectorAll('input, textarea, select, button').forEach((b) => { if (!b.closest('.dpr-nav2')) b.disabled = true; });      // el ejemplo solo se mira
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
        nPaso = Math.max(0, Math.min(PASOS_P.length - 1, i)); lote = 0;
        if (gear) gear.repintar(true);
        pintarPanel(true); pintarChips();
    }
    function refrescar() {
        if (!abierta) return;
        if (pill) { const e = estadoDe(abierta); pill.className = 'dpr-sello e' + e; pill.textContent = etiquetaEstado(abierta, e); }
        syncsP.forEach((f) => f()); syncsD.forEach((f) => f());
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
        const nom = el('input', { class: 'dpr-in dpr-nom-in', type: 'text', placeholder: 'Nombre del proyecto', 'aria-label': 'Nombre del proyecto' });
        nom.value = p.nombre; nom.disabled = ej; nom.addEventListener('input', () => { p.nombre = nom.value; cambio(p); });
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
        const ver = el('details', { class: 'dpr-vercv' }, el('summary', { text: 'Ver cómo sale en tu CV' }), textoCV(p, syncsD));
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
        if (!abierta) { pill = pan = gear = chips5 = marcaPaso = null; syncsP = []; syncsD = []; return; }
        pintarPanel(false); pintarChips();
        requestAnimationFrame(flecha);
    }
    function abrir(p) {
        guardarTodo(); abierta = p; nPaso = p.ejemplo ? 0 : pasoInicial(p); lote = 0; verbo = null;
        pintarTodo();
        deck.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    // Cerrar la tarjeta: todo ya se guardó solo. Si quedó totalmente vacía (alguien que solo entró a mirar), se descarta para no dejar proyectos en blanco.
    function cerrar(p) {
        if (p.ejemplo) { abierta = null; pintarTodo(); return; }
        const vacio = !t(p.nombre) && !hechas(p).some(Boolean) && !t(p.manual);
        if (vacio) {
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
        lista.push(p); abierta = p; nPaso = 0; lote = 0; verbo = null;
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
