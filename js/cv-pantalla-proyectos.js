// js/cv-pantalla-proyectos.js — Pantalla propia de «Proyectos»: una baraja de cartas y cuatro ranuras «Mi CV».
// El director (cv-profesional.js) la dibuja en #dpPantalla. Cada carta se voltea UNA sola vez al abrirla y se completa en 5 pasos:
// 1 Lo básico · 2 En qué consistió · 3 Tu aporte · 4 Con qué · 5 Resultado. Un menú de pasos a la izquierda dice cuál es obligatorio y cuál falta; las ayudas cambian según el área.
// Nada de esta pantalla lleva a otra sección. Los datos viven en los mismos elementos «proyecto» de siempre:
//   queHiciste (texto final que se imprime) · herramientas / herr · evidencia (resultado + enlace) · enCV (va o no al CV) + las respuestas de cada paso.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=5';
import { vigilarTexto } from './cv-forma-aviso.js?v=1';
import { gruposDesde, aplanarHerramientas } from './desarrollo-redaccion.js?v=5';
import { proyectoCompleto } from './desarrollo-reglas.js?v=7';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { CLAVE_AJUSTES } from './desarrollo-estado.js?v=5';
import { periodoProyecto } from './cv-documento.js?v=12';
import { AYUDA_AREAS, AREA_POR_DEFECTO, RES_INI, CIERRES, rotar } from './cv-ayuda-proyectos.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const GR = [
    ['sw', 'Software y tecnologías', ['AutoCAD', 'Excel', 'Python'], 'software'],
    ['eq', 'Equipos y materiales', ['Sonómetro', 'Cinta métrica', 'Impresora 3D'], 'equipos'],
    ['me', 'Métodos y técnicas', ['Encuestas', 'Muestreo', 'Diagrama de flujo'], 'metodos'],
];
const ESTADOS = ['Por empezar', 'A medias', 'Listo para tu CV'];
const PASOS_P = ['Lo básico', 'En qué consistió', 'Tu aporte', 'Con qué', 'Resultado'];

// El catálogo por áreas (el mismo de Habilidades) solo se descarga al entrar a Proyectos.
let catalogo = null;
async function cargarCatalogo() {
    if (!catalogo) catalogo = (await import('./cv-catalogo-areas.js?v=3')).CATALOGO_AREAS;
    return catalogo;
}
const minuscula = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const cuenta = (s) => t(s).split(/\s+/).filter(Boolean).length;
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
        enCV: x.enCV !== false,
        manual: typeof x.textoManual === 'string' ? x.textoManual : null,
    };
    // Proyecto guardado con el formulario anterior: su descripción queda como texto editado a mano, hasta que complete los pasos.
    if (m.manual === null && !m.que && !m.aporte && t(x.queHiciste)) m.manual = x.queHiciste;
    // Ese texto ya escrito pasa a la descripción del paso 2: así se ve y se corrige en un solo lugar.
    if (m.manual !== null && !m.que && !m.aporte) { m.que = m.manual; m.manual = null; }
    return m;
}
const textoAuto = (p) => [fin(cap(t(p.que))), fin(cap(t(p.aporte)))].filter(Boolean).join(' ');
const textoFinal = (p) => (p.manual !== null ? p.manual : textoAuto(p));
const herrTodas = (p) => [...p.herr.sw, ...p.herr.eq, ...p.herr.me];
const evidenciaDe = (p) => [t(p.res), t(p.enlace)].filter(Boolean).join(' · ');

function aGuardado(p) {
    const o = {
        ...p.raw, id: p.id,
        nombre: p.nombre, categoria: p.cat, modalidad: p.mod, personas: p.pers, desde: p.desde, hasta: p.hasta, sigue: p.sigue,
        queConsistio: p.que, necesidad: p.nec, aporte: p.aporte, herr: p.herr, herramientas: aplanarHerramientas(p.herr),
        resultado: p.res, enlace: p.enlace, evidencia: evidenciaDe(p), enCV: p.enCV, queHiciste: textoFinal(p), origen: 'manual',
    };
    if (p.manual !== null) o.textoManual = p.manual; else delete o.textoManual;
    return o;
}
const hechas = (p) => [!!(p.mod || t(p.desde) || t(p.pers)), !!t(p.que), !!t(p.aporte), herrTodas(p).length > 0, !!(t(p.res) || t(p.enlace))];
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
    if (i === 2) return t(p.aporte) ? listo : p.mod === 'equipo' ? ['rec', '★ Recomendado'] : p.mod === 'solo' ? ['op', 'No hace falta'] : ['op', 'Opcional'];
    return (t(p.res) || t(p.enlace)) ? listo : ['op', 'Opcional'];
}
const pasoInicial = (p) => (!textoFinal(p) ? 1 : !herrTodas(p).length ? 3 : 0);
// Una línea tal como sale en el CV: nombre · periodo · individual / en equipo / equipo de 4.
const cabecera = (p) => [tituloDe(p), periodoProyecto({ desde: p.desde, hasta: p.hasta, sigue: p.sigue, modalidad: p.mod, personas: p.pers })].filter(Boolean).join(' · ');

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarProyectos() { if (activa) activa.recargar(); }

// ───────────── la pantalla ─────────────
export function pantallaProyectos(paso, { alHub, alAbrir }) {
    let lista = D.leerCV().proyectos.map(aModelo);
    let abierta = null, nPaso = 0, animar = false;
    let pill = null, cajaPasos = null, syncTexto = null, marcaPaso = null;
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
    const otras = () => el('button', { type: 'button', class: 'dpr-otras', text: '↻ Otras ideas', onclick: () => { lote++; pintarMazo(); } });
    // «Ideas de:» — el área se guarda en cv:ajustes (areaIdeas), igual que en Habilidades, y solo cambia lo que se ofrece.
    function barraArea() {
        const sel = el('select', { class: 'dpr-in dpr-area', 'aria-label': 'Área de las ideas' },
            ...Object.entries(AYUDA_AREAS).sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')).map(([k, a]) => el('option', { value: k, text: a.n })));
        sel.value = area;
        sel.addEventListener('change', () => {
            area = sel.value; lote = 0; verbo = null;
            const aj = D.leerClave(CLAVE_AJUSTES);
            D.guardarClave(CLAVE_AJUSTES, { ...((aj && typeof aj === 'object') ? aj : {}), areaIdeas: area });
            E.alRefrescar(); pintarMazo();
        });
        return el('div', { class: 'dpr-areabar' }, el('label', { text: 'Ideas de:' }), sel, otras());
    }
    const chicos = (...hijos) => el('div', { class: 'dpr-ops dpr-chicos' }, ...hijos);
    const ideaBtn = (texto, onclick, extra) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s' + (extra || ''), text: texto, onclick });
    const escribir = (p, clave, valor, campo) => { p[clave] = valor; foco = campo || clave; cambio(p); pintarMazo(); };
    function opciones(items, get, set) {
        const w = el('div', { class: 'dpr-ops', role: 'group' });
        const pintar = () => w.replaceChildren(...items.map(([id, n]) => el('button', { type: 'button', class: 'dpr-op' + (get() === id ? ' on' : ''), 'aria-pressed': get() === id ? 'true' : 'false', text: n,
            onclick: () => { set(get() === id ? '' : id); pintar(); } })));
        pintar();
        return w;
    }

    function pasoBasico(p) {
        const personas = el('label', { class: 'dpr-fila' }, el('span', { text: '¿Cuántas personas? (opcional) — sale como «equipo de 4»' }), entrada(p, 'pers', 'Ej. 4'));
        personas.hidden = p.mod !== 'equipo';
        const hasta = entrada(p, 'hasta', 'Hasta (ej. julio de 2025)'); hasta.disabled = p.sigue;
        const sigue = el('input', { type: 'checkbox' }); sigue.checked = p.sigue;
        sigue.addEventListener('change', () => { p.sigue = sigue.checked; hasta.disabled = p.sigue; cambio(p); });
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab' }, '¿Lo hiciste solo o en equipo? ', marca('Sale en tu CV: «individual» o «equipo de 4»')),
            el('small', { class: 'dpr-ay', text: 'Si fue en equipo, tu aporte (paso 3) pasa a ser lo más importante.' }),
            opciones([['solo', 'Solo'], ['equipo', 'En equipo']], () => p.mod, (v) => { p.mod = v; personas.hidden = v !== 'equipo'; cambio(p); }), personas,
            el('p', { class: 'dpr-lab' }, 'Periodo ', marca(), opcional()),
            el('div', { class: 'dpr-dos' }, entrada(p, 'desde', 'Desde (ej. marzo de 2025)'), hasta),
            el('label', { class: 'dpr-chk' }, sigue, ' Sigue en desarrollo'));
    }
    function pasoQue(p) {
        const ay = AYUDA_AREAS[area];
        const ta = entrada(p, 'que', 'Ej. ' + minuscula(ay.ej[0]), true, { descripcion: true, responsable: true });
        const frases = rotar(ay.ini, lote, 4).map((f) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s', text: f, disabled: !!t(p.que),
            onclick: () => { if (!t(p.que)) escribir(p, 'que', f.replace(/…/g, ' ').replace(/\s+/g, ' '), 'que'); } }));
        ta.addEventListener('input', () => frases.forEach((b) => { b.disabled = !!t(p.que); }));
        const ejemplos = rotar(ay.ej, lote, 2).map((x) => el('div', { class: 'dpr-ej' }, el('span', { text: x }),
            el('button', { type: 'button', class: 'dpr-btn dpr-s', text: 'Usar como base', onclick: () => escribir(p, 'que', x, 'que') })));
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab' }, '¿En qué consistió tu proyecto? ', marca('Sale en tu CV · es la descripción')),
            el('div', { class: 'dpr-ayuda' },
                el('h5', { text: 'Cómo empezar: piensa en tres cosas' }),
                el('div', { class: 'dpr-tres' }, el('span', {}, el('b', { text: '1' }), '¿Qué es?'), el('span', {}, el('b', { text: '2' }), '¿Para quién es?'), el('span', {}, el('b', { text: '3' }), '¿Qué hace?')),
                barraArea(),
                el('small', { class: 'dpr-ay', text: 'Toca una frase para empezar' + (t(p.que) ? ' (disponible cuando el cuadro está vacío):' : ':') }),
                chicos(...frases),
                el('p', { class: 'dpr-ay dpr-ejt' }, el('b', { text: 'Ejemplos completos' }), ' para inspirarte:'),
                el('div', { class: 'dpr-ejg' }, ...ejemplos)),
            ta, el('small', { class: 'dpr-ay', text: 'Solo qué fue el proyecto. Lo que hiciste tú va en «Tu aporte».' }));
    }
    function pasoAporte(p) {
        const V = AYUDA_AREAS[area].v, claves = Object.keys(V);
        const ta = entrada(p, 'aporte', 'Ej. ' + claves[0] + ' ' + V[claves[0]][0], true, { descripcion: true, responsable: true });
        const av = el('div', { class: 'dpr-aviso', hidden: true, text: 'Cuenta qué parte hiciste: añade el «qué» (por ejemplo «el módulo de…») y, si puedes, «con qué» o «para qué».' });
        const ver = () => { const n = cuenta(p.aporte); av.hidden = !(n > 0 && n < 4); };
        ver(); ta.addEventListener('input', ver);
        const verbos = claves.map((x) => ideaBtn(x, () => {
            const a = t(p.aporte);
            verbo = x; escribir(p, 'aporte', a ? a.replace(/[.]$/, '') + ' y ' + minuscula(x) + ' ' : x + ' ', 'aporte');
        }, verbo === x ? ' on' : ''));
        const ideas = verbo && V[verbo] ? V[verbo].map((x) => ideaBtn(x, () => escribir(p, 'aporte', p.aporte.replace(/\s*$/, ' ') + x.replace('…', ' '), 'aporte'))) : [];
        const cierres = verbo ? CIERRES.map((x) => ideaBtn(x, () => escribir(p, 'aporte', p.aporte.replace(/\s*$/, ' ') + x.replace('…', ' '), 'aporte'))) : [];
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab' }, '¿Qué hiciste tú en el proyecto? ', marca()),
            el('small', { class: 'dpr-ay', text: p.mod === 'equipo'
                ? 'En un proyecto de equipo, aquí muestras tu parte. Fórmula: verbo + qué parte + con qué o para qué.'
                : (p.mod === 'solo' ? 'Como lo hiciste solo, no hace falta: todo fue tuyo. Si quieres, puedes destacar una parte especial.' : 'Si fue en equipo, aquí muestras tu parte. Fórmula: verbo + qué parte + con qué o para qué.') }),
            el('div', { class: 'dpr-ayuda' }, barraArea(),
                el('h5', { text: '1 · Elige cómo empezar tu frase' }), chicos(...verbos),
                ...(verbo ? [el('h5', { text: `2 · Completa con «${verbo}»…` }), chicos(...ideas), el('h5', { text: '3 · Cierra con…' }), chicos(...cierres)] : [])),
            ta, av);
    }
    function pasoCon(p) {
        const w = el('div', { class: 'dpr-bl' });
        w.append(el('p', { class: 'dpr-lab' }, '¿Con qué lo hiciste? ', marca()),
            el('small', { class: 'dpr-ay', text: 'Toca las que usaste. Es lo que más miran los reclutadores para saber qué sabes usar.' }),
            el('div', { class: 'dpr-ayuda' }, barraArea()));
        GR.forEach(([id, nom, ideas, clave]) => {
            const tags = el('div', { class: 'dpr-tags' }), sug = el('div', { class: 'dpr-ops dpr-chicos' });
            const ent = el('input', { class: 'dpr-in', type: 'text', placeholder: 'Escribe y añade', 'aria-label': 'Añadir a ' + nom });
            const fuente = () => ((catalogo && catalogo[area] && catalogo[area][clave]) || ideas);
            const poner = (v) => {
                v = t(v);
                if (!v || p.herr[id].some((x) => x.toLowerCase() === v.toLowerCase())) return;
                p.herr[id] = [...p.herr[id], v]; ent.value = ''; pintar(); cambio(p);
            };
            const pintar = () => {
                tags.replaceChildren(...p.herr[id].map((x, i) => el('span', { class: 'dpr-tag' }, x,
                    el('button', { type: 'button', 'aria-label': 'Quitar ' + x, text: '×', onclick: () => { p.herr[id] = p.herr[id].filter((_, j) => j !== i); pintar(); cambio(p); } }))));
                sug.replaceChildren(...rotar(fuente().filter((x) => !p.herr[id].some((y) => y.toLowerCase() === x.toLowerCase())), lote, 8)
                    .map((x) => el('button', { type: 'button', class: 'dpr-op dpr-ch dpr-s', text: '+ ' + x, onclick: () => poner(x) })));
            };
            ent.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); poner(ent.value); } });
            pintar();
            w.append(el('p', { class: 'dpr-lab dpr-sm', text: nom }), tags,
                el('div', { class: 'dpr-dos' }, ent, el('button', { type: 'button', class: 'dpr-btn', text: 'Añadir', onclick: () => poner(ent.value) })), sug);
        });
        w.append(el('small', { class: 'dpr-ay', text: 'No necesitas completar los tres grupos. Escribe lo que quieras; lo sugerido es solo un atajo.' }));
        return w;
    }
    function pasoRes(p) {
        const ta = entrada(p, 'res', 'Ej. Obtuvo la nota 18 y se presentó ante el jurado del curso', true);
        const ini = rotar(RES_INI, lote, 4).map((x) => ideaBtn(x, () => escribir(p, 'res', (t(p.res) ? t(p.res) + ' ' : '') + x.replace(/…/g, ' ').replace(/\s+/g, ' '), 'res')));
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab' }, '¿Qué resultado tuvo? ', marca(), opcional()),
            el('div', { class: 'dpr-ayuda' }, el('h5', { text: 'Cuenta qué tan bien salió, no solo cuántos lo usan' }),
                el('small', { class: 'dpr-ay', text: 'Sirven una nota, una mejora medida (antes y después), que alguien lo validó, un reconocimiento o que quedó funcionando. Nunca inventes cifras. Toca para empezar:' }),
                chicos(...ini, otras())),
            ta,
            el('p', { class: 'dpr-lab' }, 'Enlace o demostración ', marca(), opcional()), entrada(p, 'enlace', 'Repositorio, demo, informe…'));
    }
    const RENDER = [pasoBasico, pasoQue, pasoAporte, pasoCon, pasoRes];

    // ── «Así sale en tu CV» ── solo se mira: el texto se escribe y se corrige en los pasos 2 y 3.
    function textoCV(p) {
        const cab = el('b'), cuerpo = el('p', { class: 'dpr-cvtxt' }), extra = el('p', { class: 'dpr-extra' });
        const nota = el('small', { class: 'dpr-ay', text: 'Este texto lo editaste a mano antes, por eso no cambia con tus respuestas.' });
        const auto = el('button', { type: 'button', class: 'dpr-btn', style: 'margin-top:8px', text: 'Usar el texto armado con mis respuestas',
            onclick: () => { p.manual = null; sync(); cambio(p); } });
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
        syncTexto = sync;
        sync();
        return el('div', { class: 'dpr-prev', id: 'dpr-prev' }, el('small', { class: 'dpr-t', text: 'Así sale en tu CV' }), cab, cuerpo, extra, nota, auto);
    }

    // ── ranuras «Mi CV» ──
    const slots = el('div', { class: 'dpr-slots' }), deck = el('div', { class: 'dpr-deck' }), aviso = el('p', { class: 'dpr-msg' });
    const conExperiencia = () => (D.leerCV().experiencias || []).some((e) => t(e.puesto) || t(e.queHiciste));
    function pintarSlots() {
        const en = lista.filter((p) => p.enCV), exp = conExperiencia();
        const libres = exp ? 1 : Math.max(0, RECOMENDADO - en.length), n = en.length + libres;
        slots.replaceChildren(...Array.from({ length: n }, (_, i) => {
            const p = en[i];
            return el('div', { class: 'dpr-slot' + (p ? ' lleno' : '') + (i >= RECOMENDADO ? ' extra' : '') },
                el('small', { text: exp ? 'En tu CV' : 'Ranura ' + (i + 1) }),
                p ? el('b', { text: tituloDe(p) }) : el('span', { class: 'dpr-vacia', text: 'Libre' }),
                p ? el('button', { type: 'button', class: 'dpr-x', 'aria-label': 'Quitar de mi CV: ' + tituloDe(p), text: '×', onclick: () => { p.enCV = false; guardarYa(p); pintarTodo(); } }) : null);
        }));
        aviso.textContent = exp
            ? 'Ya tienes experiencia en tu CV, así que no hay un número fijo de proyectos: elige los que respalden el puesto al que postulas.'
            : (en.length > RECOMENDADO
                ? 'Con más de 4 proyectos el CV se alarga. Tú decides cuáles quedan.'
                : `Para tus primeras prácticas o al egresar, 3 o 4 proyectos bastan: mejor pocos y que respalden lo que buscas. Hoy muestras ${en.length}. Los demás quedan guardados.`);
    }
    function pintarPasos() {
        if (!cajaPasos || !abierta) return;
        cajaPasos.replaceChildren(...PASOS_P.map((n, i) => {
            const [c, x] = estadoPaso(abierta, i);
            return el('button', { type: 'button', class: 'dpr-paso' + (i === nPaso ? ' act' : ''), 'aria-current': i === nPaso ? 'step' : null,
                onclick: () => { nPaso = i; lote = 0; pintarMazo(); } }, `${i + 1} · ${n}`, el('small', { class: c, text: x }));
        }));
        if (marcaPaso) { const [c, x] = estadoPaso(abierta, nPaso); marcaPaso.className = 'dpr-marca ' + c; marcaPaso.textContent = x; }
    }
    function refrescar() {
        pintarSlots();
        if (pill && abierta) { const e = estadoDe(abierta); pill.className = 'dpr-sello e' + e; pill.textContent = etiquetaEstado(abierta, e); }
        if (syncTexto) syncTexto();
        pintarPasos();
    }

    // ── cartas ──
    function carta(p) {
        const e = estadoDe(p);
        if (p !== abierta) {
            return el('div', { class: 'dpr-carta' },
                el('span', { class: 'dpr-sello e' + e, text: etiquetaEstado(p, e) }), el('h4', { text: tituloDe(p) }),
                el('p', { class: 'dpr-cv', text: textoFinal(p) || 'Todavía no hay texto para el CV.' }),
                el('div', { class: 'dpr-ops' },
                    el('button', { type: 'button', class: 'dpr-op' + (p.enCV ? ' on' : ''), 'aria-pressed': p.enCV ? 'true' : 'false', text: p.enCV ? '✓ En mi CV' : 'Poner en mi CV',
                        onclick: () => { p.enCV = !p.enCV; guardarYa(p); pintarTodo(); } }),
                    el('button', { type: 'button', class: 'dpr-btn', text: 'Voltear y editar', onclick: () => { guardarTodo(); abierta = p; nPaso = pasoInicial(p); lote = 0; verbo = null; animar = true; pintarMazo(); } })));
        }
        const nom = el('input', { class: 'dpr-in', type: 'text', placeholder: 'Nombre del proyecto', 'aria-label': 'Nombre del proyecto' });
        nom.value = p.nombre; nom.addEventListener('input', () => { p.nombre = nom.value; cambio(p); });
        vigilarTexto(nom, { id: 'proyecto.nombre' });      // el nombre es como un cargo: se limpian espacios dobles; sin aviso de mayúsculas (los nombres llevan las suyas)
        pill = el('span', { class: 'dpr-sello e' + e, text: etiquetaEstado(p, e) });
        cajaPasos = el('div', { class: 'dpr-pasos', role: 'group', 'aria-label': 'Pasos del proyecto' });
        marcaPaso = el('span', { class: 'dpr-marca' });
        const sw = el('input', { type: 'checkbox' }); sw.checked = p.enCV;
        sw.addEventListener('change', () => { p.enCV = sw.checked; guardarYa(p); pintarSlots(); });
        const borrar = el('button', { type: 'button', class: 'dpr-borrar', text: 'Borrar proyecto', onclick: () => quitar(p) });
        const volverAbajo = el('button', { type: 'button', class: 'dpr-btn dpr-fin', text: 'Volver a mis proyectos', onclick: () => cerrar(p) });
        const ir = (n) => () => { nPaso = n; lote = 0; pintarMazo(); };
        const navegar = el('div', { class: 'dpr-nav' },
            nPaso > 0 ? el('button', { type: 'button', class: 'dpr-btn', text: '‹ Atrás: ' + PASOS_P[nPaso - 1], onclick: ir(nPaso - 1) }) : null,
            nPaso < PASOS_P.length - 1
                ? el('button', { type: 'button', class: 'dpr-btn pri', text: 'Siguiente: ' + PASOS_P[nPaso + 1] + ' ›', onclick: ir(nPaso + 1) })
                : el('small', { class: 'dpr-ay', text: 'Es el último paso. Ya puedes volver a tus proyectos: todo se guardó.' }));
        const caja = el('div', { class: 'dpr-carta abierta' + (animar ? ' gira' : '') },
            el('div', { class: 'dpr-ops' }, el('button', { type: 'button', class: 'dpr-btn', text: '← Volver a mis proyectos', onclick: () => cerrar(p) }), pill, el('label', { class: 'dpr-sw' }, sw, 'Va en mi CV')),
            el('small', { class: 'dpr-ay', text: 'Todo se guarda solo mientras escribes.' }), nom,
            el('div', { class: 'dpr-cols' }, cajaPasos,
                el('div', { class: 'dpr-cont' }, el('div', { class: 'dpr-cab-paso' }, `Paso ${nPaso + 1} de ${PASOS_P.length} `, marcaPaso), RENDER[nPaso](p), navegar, textoCV(p))),
            el('div', { class: 'dpr-pie' }, volverAbajo, borrar));
        animar = false;
        return caja;
    }
    // Cerrar la carta: todo ya se guardó solo. Si quedó totalmente vacía (alguien que solo entró a mirar), se descarta para no dejar cartas en blanco.
    function cerrar(p) {
        const vacio = !t(p.nombre) && !hechas(p).some(Boolean) && !t(p.manual);
        if (vacio) {
            clearTimeout(pendientes.get(p.id)); pendientes.delete(p.id);
            D.quitarElemento('proyecto', p.id); lista = lista.filter((x) => x !== p);
            E.cv = D.leerCV(); E.alRefrescar();
        } else guardarYa(p);
        abierta = null; pintarTodo();
    }
    function pintarMazo() {
        pill = null; cajaPasos = null; syncTexto = null;
        deck.replaceChildren(...lista.map(carta),
            el('button', { type: 'button', class: 'dpr-carta nueva', text: '+ Nuevo proyecto', onclick: nuevo }));
        pintarPasos();
        if (abierta) { const a = deck.querySelector('.abierta'); if (a && !animar) a.scrollIntoView({ block: 'nearest' }); }
        if (foco) {
            const x = deck.querySelector(`[data-foco="${foco}"]`); foco = null;
            if (x) { x.focus({ preventScroll: true }); try { const n = x.value.length; x.setSelectionRange(n, n); } catch (e) { /* campo sin cursor */ } }
        }
    }
    function pintarTodo() { pintarSlots(); pintarMazo(); }

    function nuevo() {
        guardarTodo();
        const base = D.nuevoElemento('proyecto', { origen: 'manual', enCV: false });
        const p = aModelo(base); p.enCV = false;
        lista.push(p); abierta = p; nPaso = 0; lote = 0; verbo = null; animar = true;
        E.cv = D.leerCV(); E.alRefrescar();
        pintarTodo();
        const a = deck.querySelector('.abierta'); if (a) a.scrollIntoView({ block: 'start', behavior: 'smooth' });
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
        if (abierta && !lista.includes(abierta)) abierta = null;
        if (abierta) pintarSlots(); else pintarTodo();
    }

    // ── armado ──
    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => { guardarTodo(); alHub(); } });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => { guardarTodo(); alAbrir(sig.id); } }));
    nav.append(botonBorrarPaso(paso, nav));
    const caja = el('section', { class: 'dpr-caja', 'aria-label': 'Mis proyectos' }, el('p', { class: 'dpr-rot', text: 'Mi CV' }), slots, aviso, deck);
    const portafolio = el('details', { class: 'dpc-det dpr-portafolio' }, el('summary', { text: C.PROY_PORTAFOLIO_TITULO }), el('p', { class: 'dp-suave', text: C.PROY_PORTAFOLIO }));
    const raiz = el('div', { class: 'dpr-pantalla' }, volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }), el('p', { class: 'dpp-sub', text: paso.porQue }), caja, portafolio, nav);
    activa = { recargar };
    cargarCatalogo().then(() => { if (abierta && nPaso === 3) pintarMazo(); }).catch(() => { /* sin catálogo se usan las ideas básicas */ });
    pintarTodo();
    return raiz;
}
