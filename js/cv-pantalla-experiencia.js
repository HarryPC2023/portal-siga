// js/cv-pantalla-experiencia.js — Pantalla propia de «Experiencia»: una línea de tiempo vertical, solo texto.
// Los datos siguen siendo los elementos «experiencia» de siempre: puesto · organizacion · desde · hasta · sigue · queHiciste (el «Texto para tu CV»),
// más dos campos opcionales nuevos: tipo (el tipo de actividad, solo ajusta las ayudas) y enCV (false = fuera del CV impreso; sin la marca, va).
// Varios cargos de una misma organización se ven juntos; el cargo actual lleva «Actual»; lo más antiguo se pliega; si el CV se alarga, un aviso suave.
// Nada aquí inventa ni puntúa: las ayudas y los ejemplos son modelos de redacción que la persona completa con lo que de verdad hizo.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=4';
import { normalizarFecha } from './desarrollo-redaccion.js?v=5';
import { periodoDe } from './cv-documento.js?v=9';
import { botonBorrarPaso } from './cv-borrado.js?v=5';
import { EJEMPLOS_EXPERIENCIA, buscarCarrera } from './cv-ejemplos-experiencia.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const incluida = (x) => x.enCV !== false;
const MAX_VISIBLES = 4;          // más antiguas que estas (y que no sean la actual) se pliegan
const AVISO_LARGO_ITEMS = 4;     // con más experiencias en el CV, aviso suave
const AVISO_LARGO_LETRAS = 1800; // o con tanto texto en total

// ───────────── textos ─────────────
const PERMANENTE = 'No inventes cifras ni exageres tu participación. Describe únicamente responsabilidades y resultados que puedas explicar.';
const NOTA_GRUPO = 'Pertenecer a un grupo no es experiencia por sí solo; cuenta lo que hiciste allí.';
const AVISO_ACADEMICA = 'Si fue una tarea de un curso, suele ir mejor en la sección Proyectos de este mismo CV.';
const LINEA_OFERTA = 'Si postulas a una oferta, usa las mismas palabras que ella, solo donde de verdad lo hiciste. Por ejemplo, si dice «servicio al cliente», no escribas solo «atención a usuarios». La guía «Reconoce las palabras clave» te explica cómo leer una oferta.';
const AVISO_LARGO = 'En una página suelen caber 3 o 4 experiencias. Elige las que mejor ayuden a entender lo que puedes aportar; las demás puedes dejarlas fuera del CV.';
const VACIO = { titulo: '¿Todavía no tienes experiencia?', texto: 'Está bien. Puedes comenzar destacando tu formación académica y los proyectos que has desarrollado. No necesitas inventar experiencias ni completar esta sección para tener un buen CV.' };
const FORMAS = [
    ['Con cifras', 'si puedes contarlo en números', '#D97800'],
    ['Con un cambio', 'si algo quedó mejor o más fácil', '#6600CC'],
    ['Con una acción concreta', 'si hiciste algo que se puede nombrar', '#0E9F6E'],
];
const GENERICO = {
    n: 'Sin tipo', c: '#645F78',
    p: ['Realicé', 'Apoyé', 'Coordiné', 'Desarrollé'], a: ['Realizo', 'Apoyo', 'Coordino', 'Desarrollo'],
    r: 'Piensa en las tareas que hacías, las personas con las que trabajabas y las responsabilidades que asumiste.',
    g: 'Algo que organizaste, resolviste, mejoraste, desarrollaste o facilitaste.',
    f: ['Atendí a unos 30 clientes por día.', 'Organicé los registros para facilitar su consulta.', 'Implementé un nuevo procedimiento de atención.'],
};
// Tipos de actividad: solo adaptan los verbos (p = pasado, a = presente) y las ayudas. La escritura libre siempre está disponible.
const TIPOS = [
    { k: 'trab', n: 'Trabajo o empleo', c: '#D97800', p: ['Atendí', 'Organicé', 'Registré', 'Coordiné'], a: ['Atiendo', 'Organizo', 'Registro', 'Coordino'],
      r: 'Piensa en las tareas que hacías a diario, las personas a quienes atendías o lo que manejabas.', g: 'Algo que organizaste, resolviste o mejoraste. No hace falta que sea grande.',
      f: ['Atendí a unos 30 clientes por día en caja.', 'Ordené el inventario por categorías para encontrar productos más rápido.', 'Implementé una hoja de control de pedidos.'] },
    { k: 'rep', n: 'Representación o liderazgo', c: '#3C7CF8', p: ['Representé', 'Coordiné', 'Comuniqué', 'Gestioné'], a: ['Represento', 'Coordino', 'Comunico', 'Gestiono'],
      r: 'Piensa en ante quién representabas al grupo, qué decisiones o avisos manejabas y con quién coordinabas.', g: 'Qué cambió o qué se facilitó gracias a tu participación.',
      f: ['Representé a una sección de 35 estudiantes ante la facultad.', 'Centralicé los avisos en un solo canal para que nadie perdiera información.', 'Propuse y gestioné el horario de tutorías de la sección.'] },
    { k: 'tut', n: 'Tutorías y asesorías', c: '#6600CC', p: ['Expliqué', 'Preparé', 'Resolví', 'Acompañé'], a: ['Explico', 'Preparo', 'Resuelvo', 'Acompaño'],
      r: 'Piensa en qué curso o tema apoyabas, a quiénes y con qué materiales o ejercicios.', g: 'Qué pudieron hacer mejor las personas a quienes ayudaste.',
      f: ['Asesoré a 12 estudiantes durante un ciclo.', 'Preparé guías de ejercicios que usaron para repasar.', 'Diseñé un plan de repaso para el examen de un curso.'] },
    { k: 'vol', n: 'Voluntariado', c: '#0E9F6E', p: ['Colaboré', 'Clasifiqué', 'Entregué', 'Apoyé'], a: ['Colaboro', 'Clasifico', 'Entrego', 'Apoyo'],
      r: 'Piensa en qué hacías en cada jornada y con cuántas personas o grupos colaborabas.', g: 'A quiénes llegó tu apoyo o qué se pudo hacer mejor.',
      f: ['Entregué donaciones a unas 40 familias en dos jornadas.', 'Ordené la entrega para que las familias esperaran menos.', 'Organicé los turnos de otros voluntarios.'] },
    { k: 'org', n: 'Organización de actividades', c: '#E5192E', p: ['Organicé', 'Coordiné', 'Difundí', 'Gestioné'], a: ['Organizo', 'Coordino', 'Difundo', 'Gestiono'],
      r: 'Piensa en qué parte de la actividad te tocó preparar: lista de asistentes, difusión, logística, materiales.', g: 'Qué salió posible o más fluido gracias a tu parte.',
      f: ['Coordiné la logística de un evento para unas 60 personas.', 'Armé una lista de asistentes que agilizó el ingreso.', 'Elaboré el cronograma y los materiales del evento.'] },
    { k: 'aca', n: 'Actividad académica', c: '#0A8FA8', p: ['Recopilé', 'Analicé', 'Elaboré', 'Colaboré'], a: ['Recopilo', 'Analizo', 'Elaboro', 'Colaboro'],
      r: 'Piensa en qué datos, equipos o materiales usabas y qué parte del trabajo del grupo hacías tú.', g: 'Qué usó el grupo de lo que hiciste.',
      f: ['Procesé los datos de 120 encuestas para un grupo de investigación.', 'Ordené los resultados en tablas que el equipo usó en su informe.', 'Elaboré el material de apoyo de las prácticas de laboratorio.'] },
    { k: 'otra', n: 'Otra actividad', c: '#8A6D00', p: ['Realicé', 'Apoyé', 'Gestioné', 'Colaboré'], a: ['Realizo', 'Apoyo', 'Gestiono', 'Colaboro'],
      r: 'Piensa en las tareas que hacías y las personas con quienes trabajabas.', g: 'Algo que hiciste y que otra persona pudo aprovechar.',
      f: ['Realicé encargos pequeños y los entregué en el plazo acordado.', 'Ordené un archivo para que fuera fácil de consultar.', 'Apoyé en la preparación de materiales de un taller.'] },
];
const tipoDe = (k) => TIPOS.find((x) => x.k === k) || null;

// ───────────── fechas: orden de la línea de tiempo ─────────────
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const sinTildes = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// «marzo de 2024» → 2024*12 + 2. Sin año reconocible → null (esa fecha no se puede ordenar).
function puntoDeFecha(texto) {
    const f = sinTildes(normalizarFecha(texto));
    const a = f.match(/(?:19|20)\d{2}/); if (!a) return null;
    let mes = 0;
    const palabra = (f.match(/[a-z]+/) || [''])[0];
    const i = MESES.findIndex((m) => sinTildes(m).slice(0, 3) === palabra.slice(0, 3));
    if (palabra.length >= 3 && i >= 0) mes = i; else if (/^set/.test(palabra)) mes = 8;
    return Number(a[0]) * 12 + mes;
}
const anioActual = () => new Date().getFullYear();
// Hasta dónde llega la experiencia: la actual cuenta como hoy; sin «Hasta», se toma «Desde».
function finDe(x) {
    if (x.sigue) return 99999 * 12;
    const h = puntoDeFecha(x.hasta); if (h !== null) return h;
    const d = puntoDeFecha(x.desde); return d !== null ? d : null;
}
const inicioDe = (x) => { const d = puntoDeFecha(x.desde); return d !== null ? d : -1; };
function ordenar(lista) {
    return [...lista].sort((a, b) => {
        const fa = finDe(a), fb = finDe(b);
        if ((fa === null) !== (fb === null)) return fa === null ? 1 : -1;            // sin fecha: al final
        if (fa !== fb && fa !== null) return fb - fa;
        if (inicioDe(a) !== inicioDe(b)) return inicioDe(b) - inicioDe(a);
        return (Number(a.orden) || 0) - (Number(b.orden) || 0);
    });
}
function rotuloAnio(x) {
    if (x.sigue) return 'Actualidad';
    const f = finDe(x); return f === null ? 'Sin fecha' : String(Math.floor(f / 12));
}
const claveOrg = (x) => sinTildes(t(x.organizacion)).replace(/\s+/g, ' ');
const PALETA = ['#E5192E', '#D97800', '#0A8FA8', '#6600CC', '#0E9F6E', '#3C7CF8', '#8A6D00'];
function colorDe(org) { let h = 0; for (const c of org) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETA[h % PALETA.length]; }

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarExperiencia() { if (activa) activa.recargar(); }

const base = () => ({ puesto: '', organizacion: '', desde: '', hasta: '', sigue: false, queHiciste: '', tipo: '' });

// ───────────── la pantalla ─────────────
export function pantallaExperiencia(paso, { alHub, alAbrir }) {
    const leer = () => D.leerCV().experiencias.map((x) => ({ ...x }));
    // Experiencias totalmente en blanco (las dejaba la pantalla anterior) no son experiencias: se descartan.
    const enBlanco = (x) => !(t(x.puesto) || t(x.organizacion) || t(x.desde) || t(x.hasta) || t(x.queHiciste) || x.sigue);
    leer().filter(enBlanco).forEach((x) => D.quitarElemento('experiencia', x.id));
    let items = ordenar(leer());
    let abierto = null;                 // null | { tipo: 'nuevo', despuesDe: id|null, datos } | { tipo: 'editar', id, datos }
    let plegadasAbiertas = false;
    let carrera = (buscarCarrera((D.leerCV().formacion || {}).carrera) || {}).nombre || '';
    let par = 0;                        // qué pareja de ejemplos se ve

    const refrescarEstado = () => { E.cv = D.leerCV(); E.alRefrescar(); };
    const limpio = (x) => { const o = { ...x }; if (!o.tipo) delete o.tipo; return o; };
    function guardar(x) { D.guardarElemento('experiencia', limpio(x)); }
    // El CV impreso usa el campo «orden»: se deja igual al de la línea de tiempo (de lo más reciente a lo más antiguo).
    function renumerar() {
        items = ordenar(items);
        items.forEach((x, n) => { if (Number(x.orden) !== n + 1) { x.orden = n + 1; guardar(x); } });
    }
    renumerar();

    const raiz = el('div', { class: 'dxp-pantalla' });
    const zona = el('div', { class: 'dxp-zona' });

    // ── acciones sobre la lista ──
    async function quitar(x) {
        const nombre = t(x.puesto) || 'esta experiencia';
        const ok = await confirmarModal({ titulo: '¿Quitar esta experiencia?', texto: `Se borra «${nombre}» de tu lista y de tu CV. Tendrás unos segundos para deshacer.`, ok: 'Sí, borrar' });
        if (!ok) return;
        const copia = limpio(x);
        D.quitarElemento('experiencia', x.id);
        items = items.filter((y) => y.id !== x.id);
        if (abierto && abierto.id === x.id) abierto = null;
        renumerar(); refrescarEstado(); dibujar();
        toast({ id: 'borrado', texto: `Listo. Se quitó «${nombre}».`, boton: 'Deshacer', alBoton: () => {
            D.guardarElemento('experiencia', copia); items = ordenar(leer()); renumerar(); refrescarEstado(); dibujar();
        } });
    }
    function alternarCV(x) { x.enCV = !incluida(x); guardar(x); refrescarEstado(); dibujar(); }

    function abrirEditor(cfg) { abierto = cfg; dibujar(); const n = raiz.querySelector('.dxp-ed input'); if (n) n.focus({ preventScroll: false }); }
    function nuevoEn(despuesDe, org) { const d = base(); d.organizacion = org || ''; abrirEditor({ tipo: 'nuevo', despuesDe, datos: d }); }
    function editar(x) {
        abrirEditor({ tipo: 'editar', id: x.id, datos: { puesto: x.puesto || '', organizacion: x.organizacion || '', desde: x.desde || '', hasta: x.hasta || '', sigue: !!x.sigue, queHiciste: x.queHiciste || '', tipo: x.tipo || '' } });
    }
    const cerrar = () => { abierto = null; dibujar(); };
    function sucio(d) { return !!(t(d.puesto) || t(d.organizacion) || t(d.desde) || t(d.hasta) || t(d.queHiciste)); }
    async function salirA(destino) {
        if (abierto && sucio(abierto.datos)) {
            const ok = await confirmarModal({ titulo: '¿Salir sin guardar?', texto: 'Lo que escribiste en esta experiencia todavía no está guardado. Si sales, se pierde.', ok: 'Salir' });
            if (!ok) return;
        }
        destino();
    }
    function guardarDatos(cfg, msg) {
        const d = cfg.datos;
        if (!t(d.puesto) && !t(d.queHiciste)) { msg('Escribe el puesto o el texto para tu CV.'); return; }
        const valor = { puesto: t(d.puesto), organizacion: t(d.organizacion), desde: t(d.desde), hasta: d.sigue ? '' : t(d.hasta), sigue: !!d.sigue, queHiciste: t(d.queHiciste), tipo: d.tipo || '' };
        if (cfg.tipo === 'nuevo') { const it = D.nuevoElemento('experiencia', limpio({ ...valor, enCV: true })); items.push({ ...it }); }
        else { const x = items.find((y) => y.id === cfg.id); if (!x) return; Object.assign(x, valor); guardar(x); }
        abierto = null; renumerar(); refrescarEstado(); dibujar();
    }

    // ── editor ──
    function editor(cfg) {
        const d = cfg.datos;
        const T = () => tipoDe(d.tipo) || GENERICO;
        const msg = el('p', { class: 'dxp-msg', hidden: true, role: 'alert' });
        const mostrarMsg = (s) => { msg.hidden = !s; msg.textContent = s || ''; };
        const caja = el('div', { class: 'dxp-ed' });

        const campo = (k, etiqueta, ph, extra = {}) => {
            const inp = el('input', { type: 'text', placeholder: ph, autocomplete: 'off', ...extra });
            inp.value = d[k] || '';
            inp.addEventListener('input', () => { d[k] = inp.value; mostrarMsg(''); });
            return { inp, nodo: el('div', {}, el('label', {}, etiqueta), inp) };
        };
        const cPuesto = campo('puesto', 'Puesto o rol', 'Ej. Coordinación de eventos');
        const orgs = [...new Set(items.map((x) => t(x.organizacion)).filter(Boolean))];
        const lista = el('datalist', { id: 'dxpOrgs' }, orgs.map((o) => el('option', { value: o })));
        const cOrg = campo('organizacion', 'Organización o lugar (opcional)', 'Ej. Centro de estudios de mi facultad', { list: 'dxpOrgs' });
        const cDesde = campo('desde', 'Desde (mes y año)', 'Marzo de 2024');
        const cHasta = campo('hasta', 'Hasta', 'Febrero de 2025');
        for (const c of [cDesde, cHasta]) c.inp.addEventListener('change', () => { const f = normalizarFecha(c.inp.value); c.inp.value = f; });
        for (const [c, k] of [[cDesde, 'desde'], [cHasta, 'hasta']]) c.inp.addEventListener('change', () => { d[k] = c.inp.value; });
        const chk = el('input', { type: 'checkbox', id: 'dxpSigue' });
        chk.checked = !!d.sigue;

        // chips de tipo
        const chips = el('div', { class: 'dxp-chips', role: 'group', 'aria-label': 'Tipo de actividad (opcional)' });
        // bloques que dependen del tipo y del «actualmente»
        const ayuda = el('div', { class: 'dxp-ayuda' });
        const formas = el('details', { class: 'dxp-det' });
        const avisoAca = el('p', { class: 'dxp-nota dxp-aca', hidden: true });
        const area = el('textarea', { class: 'dxp-tx', placeholder: 'Aquí armas el texto que aparecerá en tu CV', rows: '5', 'aria-label': 'Texto para tu CV' });
        area.value = d.queHiciste || '';
        area.addEventListener('input', () => { d.queHiciste = area.value; mostrarMsg(''); crece(); });
        function crece() { area.style.height = 'auto'; area.style.height = Math.max(110, area.scrollHeight + 2) + 'px'; }
        function insertar(verbo) {
            const v = area.value; const pre = v && !/\s$/.test(v) ? v + ' ' : v;
            area.value = (pre ? pre : '') + verbo + ' '; d.queHiciste = area.value; area.focus(); area.setSelectionRange(area.value.length, area.value.length); crece();
        }
        function pintarTipo() {
            const T0 = T();
            chips.replaceChildren(...TIPOS.map((x) => {
                const on = d.tipo === x.k;
                return el('button', { type: 'button', class: 'dxp-chip' + (on ? ' on' : ''), style: `--c:${x.c}`, 'aria-pressed': on ? 'true' : 'false', text: x.n,
                    onclick: () => { d.tipo = on ? '' : x.k; pintarTipo(); } });
            }));
            const verbos = d.sigue ? T0.a : T0.p;
            ayuda.replaceChildren(
                el('h4', { text: '¿Qué funciones o responsabilidades tuviste? ¿Qué aportaste?' }),
                el('p', { text: `${T0.r} ${T0.g}` }),
                el('div', { class: 'dxp-verbos', role: 'group', 'aria-label': 'Maneras de empezar una frase' }, verbos.map((v) => el('button', { type: 'button', text: `${v}…`, onclick: () => insertar(v) }))));
            formas.replaceChildren(
                el('summary', { text: 'Ver formas de contar tu aporte' }),
                el('div', { class: 'dxp-formas' }, el('h4', { text: 'Formas de contar tu aporte' }),
                    el('div', { class: 'dxp-fg' }, FORMAS.map(([a, b, c], i) => el('div', { class: 'dxp-fc', style: `--c:${c}` }, el('b', { text: a }), el('small', { text: b }), el('p', { text: `«${T0.f[i]}»` })))),
                    el('p', { class: 'dxp-peq', text: 'No necesitas usar las tres formas ni completar todas las ayudas.' })));
            const aca = d.tipo === 'aca';
            avisoAca.hidden = !aca;
            avisoAca.textContent = aca ? AVISO_ACADEMICA : '';
        }
        chk.addEventListener('change', () => { d.sigue = chk.checked; if (d.sigue) { d.hasta = ''; cHasta.inp.value = ''; } cHasta.inp.disabled = d.sigue; cHasta.inp.placeholder = d.sigue ? 'Actualidad' : 'Febrero de 2025'; pintarTipo(); });
        cHasta.inp.disabled = !!d.sigue; if (d.sigue) cHasta.inp.placeholder = 'Actualidad';

        // ejemplos por carrera
        const bloqueEj = el('div', { class: 'dxp-ejs' });
        function pintarEjemplos() {
            const sel = el('select', { 'aria-label': 'Carrera para ver ejemplos' },
                el('option', { value: '', text: 'Elige tu carrera', ...(carrera ? {} : { selected: true }) }),
                EJEMPLOS_EXPERIENCIA.map(([fac, cs]) => el('optgroup', { label: fac }, cs.map(([n]) => el('option', { value: n, text: n, ...(n === carrera ? { selected: true } : {}) })))));
            sel.addEventListener('change', () => { carrera = sel.value; par = 0; pintarEjemplos(); });
            const c = EJEMPLOS_EXPERIENCIA.flatMap(([, cs]) => cs).find(([n]) => n === carrera);
            let cuerpo;
            if (!c) cuerpo = [el('p', { class: 'dxp-peq', text: 'Elige una carrera para ver modelos de cómo contar una actividad.' })];
            else {
                const ej = c[1], n = ej.length, i = (par * 2) % n, ver = [ej[i], ej[(i + 1) % n]];
                cuerpo = [...ver.map(([puesto, org, txt]) => el('div', { class: 'dxp-e' }, el('b', { text: puesto }), el('small', { text: org }), el('p', { text: txt }))),
                    el('button', { type: 'button', class: 'dxp-sec', text: 'Ver otros ejemplos', onclick: () => { par++; pintarEjemplos(); } })];
            }
            bloqueEj.replaceChildren(el('h4', { text: 'Ejemplos de cómo contarlo' }), el('div', { class: 'dxp-sel' }, el('span', { text: 'Carrera:' }), sel), ...cuerpo,
                el('p', { class: 'dxp-peq', text: 'Son modelos de redacción: cuenta lo que tú hiciste, con tus palabras.' }));
        }

        const enviar = () => guardarDatos(cfg, mostrarMsg);
        const botones = el('div', { class: 'dxp-acc' },
            el('button', { type: 'button', class: 'dxp-b', text: cfg.tipo === 'nuevo' ? 'Añadir experiencia' : 'Guardar cambios', onclick: enviar }),
            el('button', { type: 'button', class: 'dxp-sec', text: 'Cancelar', onclick: cerrar }));
        const oferta = el('p', { class: 'dxp-nota dxp-oferta', text: LINEA_OFERTA });

        caja.append(
            el('h3', { text: cfg.tipo === 'nuevo' ? 'Nueva experiencia' : 'Editar experiencia' }),
            el('p', { class: 'dxp-peq' }, '¿Qué fue? ', el('b', { text: '(opcional: solo ajusta las ayudas)' })),
            chips,
            el('div', { class: 'dxp-f2' }, cPuesto.nodo, cOrg.nodo, lista),
            el('div', { class: 'dxp-f3' }, cDesde.nodo, cHasta.nodo, el('label', { class: 'dxp-chk', for: 'dxpSigue' }, chk, ' Actualmente aquí')),
            el('label', { class: 'dxp-lbl' }, 'Texto para tu CV ', el('small', { text: '(un solo texto; el aporte es opcional)' })),
            ayuda, area, avisoAca, formas, bloqueEj, oferta,
            el('p', { class: 'dxp-perm', text: PERMANENTE }), el('p', { class: 'dxp-nota', text: NOTA_GRUPO }),
            msg, botones);
        caja.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(); });
        pintarTipo(); pintarEjemplos();
        setTimeout(crece, 0);
        return caja;
    }

    // ── tarjeta de un cargo ──
    function tarjeta(x, color, mismo) {
        const fecha = periodoDe(x, 'Actualidad');
        const fuera = !incluida(x);
        const tp = tipoDe(x.tipo);
        const nodo = el('div', { class: 'dxp-n', style: `--c:${color}` },
            el('div', { class: 'dxp-c' + (fuera ? ' fuera' : '') },
                el('div', { class: 'dxp-h' },
                    el('b', {}, t(x.puesto) || 'Sin puesto todavía', x.sigue ? el('span', { class: 'dxp-actual', text: 'Actual' }) : null, fuera ? el('span', { class: 'dxp-fuera', text: 'Fuera de tu CV' }) : null),
                    fecha ? el('span', { class: 'dxp-f', text: fecha }) : null),
                (t(x.organizacion) || tp) ? el('small', { class: 'dxp-o', text: [t(x.organizacion) ? t(x.organizacion) + (mismo ? ' · mismo grupo que el cargo de arriba' : '') : '', tp ? tp.n : ''].filter(Boolean).join(' · ') }) : null,
                t(x.queHiciste) ? el('p', { class: 'dxp-tt', text: t(x.queHiciste) }) : null,
                el('div', { class: 'dxp-ac' },
                    el('button', { type: 'button', text: 'Editar', 'aria-label': 'Editar ' + (t(x.puesto) || 'experiencia'), onclick: () => editar(x) }),
                    el('button', { type: 'button', text: fuera ? 'Volver a incluir en mi CV' : 'Dejar fuera de mi CV', onclick: () => alternarCV(x) }),
                    el('button', { type: 'button', class: 'dxp-quita', text: 'Quitar', 'aria-label': 'Quitar ' + (t(x.puesto) || 'experiencia'), onclick: () => quitar(x) }))));
        return nodo;
    }

    // ── línea de tiempo ──
    function linea(lista) {
        const hijos = [];
        let anio = null, previo = null;
        lista.forEach((x) => {
            const r = rotuloAnio(x);
            if (r !== anio) { anio = r; hijos.push(el('div', { class: 'dxp-y', text: r })); }
            const org = claveOrg(x);
            const mismo = !!(previo && org && claveOrg(previo) === org);
            if (abierto && abierto.tipo === 'editar' && abierto.id === x.id) hijos.push(el('div', { class: 'dxp-n', style: `--c:${colorDe(org || x.id)}` }, editor(abierto)));
            else hijos.push(tarjeta(x, colorDe(org || x.id), mismo));
            if (t(x.organizacion)) hijos.push(el('button', { type: 'button', class: 'dxp-add dxp-add-peq', text: `Añadir otro cargo en ${t(x.organizacion)}`, onclick: () => nuevoEn(x.id, t(x.organizacion)) }));
            if (abierto && abierto.tipo === 'nuevo' && abierto.despuesDe === x.id) hijos.push(el('div', { class: 'dxp-n', style: '--c:#0A8FA8' }, editor(abierto)));
            previo = x;
        });
        return hijos;
    }

    // Sin experiencias: la línea de tiempo muestra tarjetas de EJEMPLO de la carrera, con la misma forma que las reales
    // (años, «Actual», fechas de muestra, «Añadir aquí»). Son solo vista: no se guardan hasta que la persona las edite y las añada.
    const selectorCarrera = () => {
        const sel = el('select', { 'aria-label': 'Carrera para ver ejemplos' },
            el('option', { value: '', text: 'Elige tu carrera', ...(carrera ? {} : { selected: true }) }),
            EJEMPLOS_EXPERIENCIA.map(([fac, cs]) => el('optgroup', { label: fac }, cs.map(([n]) => el('option', { value: n, text: n, ...(n === carrera ? { selected: true } : {}) })))));
        sel.addEventListener('change', () => { carrera = sel.value; par = 0; dibujar(); });
        return sel;
    };
    function ejemploHijos() {
        const c = EJEMPLOS_EXPERIENCIA.flatMap(([, cs]) => cs).find(([n]) => n === carrera);
        if (!c) return [];
        const colores = ['#E5192E', '#D97800', '#0A8FA8'], y = anioActual();
        const fechas = [`Mar ${y} – Actualidad`, `Sep ${y - 1} – Feb ${y}`, `Mar ${y - 1} – Ago ${y - 1}`];
        const rotulos = ['Actualidad', String(y), String(y - 1)];
        const hijos = [];
        c[1].forEach(([puesto, org, txt], i) => {
            hijos.push(el('div', { class: 'dxp-y', text: rotulos[i] }));
            hijos.push(el('div', { class: 'dxp-n', style: `--c:${colores[i % 3]}` },
                el('div', { class: 'dxp-c' },
                    el('div', { class: 'dxp-h' }, el('b', {}, puesto, i === 0 ? el('span', { class: 'dxp-actual', text: 'Actual' }) : null, el('span', { class: 'dxp-fuera', text: 'Ejemplo' })), el('span', { class: 'dxp-f', text: fechas[i] })),
                    el('small', { class: 'dxp-o', text: org }),
                    el('p', { class: 'dxp-tt', text: txt }),
                    el('div', { class: 'dxp-ac' }, el('button', { type: 'button', text: 'Editar y usar', onclick: () => {
                        const d = base(); d.puesto = puesto; d.organizacion = org; d.queHiciste = txt; d.desde = fechas[i].split(' – ')[0].replace(/^(\w+) /, (m, mes) => ({ Mar: 'marzo', Sep: 'septiembre' }[mes] || mes) + ' de '); abrirEditor({ tipo: 'nuevo', despuesDe: null, datos: d });
                    } })))));
            hijos.push(el('button', { type: 'button', class: 'dxp-add dxp-add-peq', text: `Añadir aquí (otro cargo en ${org})`, onclick: () => nuevoEn(null, org) }));
        });
        return hijos;
    }
    function vacio() {
        return el('div', { class: 'dxp-vacio' }, el('h3', { text: VACIO.titulo }), el('p', { text: VACIO.texto }),
            el('div', { class: 'dxp-sel' }, el('span', { text: 'Ejemplos de la carrera:' }), selectorCarrera()),
            el('p', { class: 'dxp-peq', text: 'Las tarjetas «Ejemplo» llevan fechas de muestra y no se guardan. Son modelos de redacción: cuenta lo que tú hiciste, con tus palabras.' }));
    }

    function dibujar() {
        const recientes = [], antiguas = [];
        items.forEach((x, i) => { (x.sigue || i < MAX_VISIBLES ? recientes : antiguas).push(x); });
        const enCV = items.filter(incluida);
        const letras = enCV.reduce((n, x) => n + t(x.queHiciste).length, 0);
        const largo = enCV.length > AVISO_LARGO_ITEMS || letras > AVISO_LARGO_LETRAS;

        const arriba = el('button', { type: 'button', class: 'dxp-add', text: items.length ? 'Añadir una experiencia' : 'Añadir mi primera experiencia', onclick: () => nuevoEn(null, '') });
        const tl = el('div', { class: 'dxp-tl' }, arriba);
        if (abierto && abierto.tipo === 'nuevo' && abierto.despuesDe === null) tl.append(el('div', { class: 'dxp-n', style: '--c:#0A8FA8' }, editor(abierto)));
        tl.append(...linea(recientes));
        if (!items.length && !abierto) tl.append(...ejemploHijos());

        const partes = [tl];
        if (!items.length) partes.push(vacio());
        if (antiguas.length) {
            const det = el('details', { class: 'dxp-ant', ...(plegadasAbiertas || antiguas.some((x) => abierto && abierto.id === x.id) ? { open: true } : {}) },
                el('summary', { text: `Experiencias anteriores (${antiguas.length})` }),
                el('p', { class: 'dxp-peq', text: 'Siguen guardadas. Puedes dejarlas fuera de tu CV con «Dejar fuera de mi CV».' }),
                el('div', { class: 'dxp-tl' }, ...linea(antiguas)));
            det.addEventListener('toggle', () => { plegadasAbiertas = det.open; });
            partes.push(det);
        }
        if (largo) partes.push(el('p', { class: 'dxp-largo', role: 'status', text: AVISO_LARGO }));
        zona.replaceChildren(...partes);
    }

    // Llega un cambio de otro dispositivo: se actualiza la lista sin tocar lo que se está escribiendo.
    function recargar() {
        if (abierto) return;
        items = ordenar(leer()); dibujar();
    }

    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => salirA(() => alHub()) });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => salirA(() => alAbrir(sig.id)) }));
    nav.append(botonBorrarPaso(paso, nav));
    raiz.append(volver,
        el('header', { class: 'dxp-cab' }, el('h1', { class: 'dxp-tit', text: 'Experiencia' }),
            el('p', { class: 'dxp-sub', text: 'Empleos, tutorías, voluntariados, organizaciones… Lo valioso es lo que hiciste allí.' })),
        zona, nav);
    activa = { recargar };
    dibujar();
    return raiz;
}
