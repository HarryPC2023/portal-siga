// js/cv-pantalla-experiencia.js — Pantalla propia de «Experiencia»: una postal que se edita en el sitio, con ayudas al costado.
// Los datos siguen siendo los elementos «experiencia» de siempre: puesto · organizacion · desde · hasta · sigue · queHiciste (el «Texto para tu CV»),
// más dos campos opcionales: tipo (el tipo de actividad, solo ajusta las ayudas) y enCV (false = fuera del CV impreso; sin la marca, va).
// La postal siempre muestra un ejemplo (de la carrera o general): «Otro ejemplo» lo copia a los campos para cambiarlo. Guardar siempre está disponible: lo que se guarda es responsabilidad de la persona.
// Nada aquí inventa ni puntúa: las ayudas y los ejemplos son modelos de redacción que la persona completa con lo que de verdad hizo.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=5';
import { vigilarTexto } from './cv-forma-aviso.js?v=1';
import { normalizarFecha } from './desarrollo-redaccion.js?v=5';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { EJEMPLOS_GENERALES, CARRERAS_EJEMPLOS, buscarCarrera } from './cv-ejemplos-experiencia.js?v=3';
import { estudiosDe } from './cv-estudios.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const incluida = (x) => x.enCV !== false;
const AVISO_LARGO_ITEMS = 4;     // con más experiencias en el CV, aviso suave
const AVISO_LARGO_LETRAS = 1800; // o con tanto texto en total
const CLAVE_CARRERA = 'siga.cv.experiencia.carrera';   // carrera elegida para ver ejemplos ('general' = «Otra carrera o instituto»)

// ───────────── textos ─────────────
const PERMANENTE = ['No inventes cifras ni exageres tu participación. Describe únicamente responsabilidades y resultados que puedas explicar.', 'Pertenecer a un grupo no es experiencia por sí solo; cuenta lo que hiciste allí.'];
const AVISO_ACADEMICA = 'Si fue una tarea de un curso, suele ir mejor en la sección Proyectos de este mismo CV.';
const AVISO_LARGO = 'En una página suelen caber 3 o 4 experiencias. Elige las que mejor ayuden a entender lo que puedes aportar; las demás puedes dejarlas fuera del CV.';
const VACIO = '¿Todavía no tienes experiencia? Está bien. Puedes comenzar destacando tu formación académica y los proyectos que has desarrollado. No necesitas inventar experiencias ni completar esta sección para tener un buen CV.';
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
      f: ['Procesé los datos de 120 encuestas para un grupo de investigación.', 'Ordené los resultados en tablas que el equipo usó en su informe.', 'Elaboré el material de apoyo de las sesiones de laboratorio.'] },
    { k: 'otra', n: 'Otra actividad', c: '#8A6D00', p: ['Realicé', 'Apoyé', 'Gestioné', 'Colaboré'], a: ['Realizo', 'Apoyo', 'Gestiono', 'Colaboro'],
      r: 'Piensa en las tareas que hacías y las personas con quienes trabajabas.', g: 'Algo que hiciste y que otra persona pudo aprovechar.',
      f: ['Realicé encargos pequeños y los entregué en el plazo acordado.', 'Ordené un archivo para que fuera fácil de consultar.', 'Apoyé en la preparación de materiales de un taller.'] },
];
const PALETA = ['#0A8FA8', '#D97800', '#6600CC', '#0E9F6E', '#3C7CF8', '#E5192E', '#8A6D00'];   // un color por experiencia en la lista
const ORDEN_TIPOS = ['trab', 'vol', 'tut', 'aca', 'rep', 'org', 'otra'];   // en la cuadrícula: de 2 en 2, y los tres largos al final
const LARGOS = ['rep', 'org', 'otra'];
const tipoDe = (k) => TIPOS.find((x) => x.k === k) || null;
// Tipo de actividad que mejor describe un ejemplo (solo ajusta las ayudas; la persona puede cambiarlo).
function tipoDeEjemplo(puesto, org) {
    const s = `${puesto} ${org}`.toLowerCase();
    if (/tutor|asesor|reforzamiento|repaso|docente|educaci[oó]n/.test(s)) return 'tut';
    if (/coordinador de|organiz|evento|feria|muestra|jornada|campa|debate/.test(s)) return 'org';
    if (/voluntar|divulg/.test(s)) return 'vol';
    if (/investig|laboratorio|an[aá]lisis de datos|mapeo|encuesta/.test(s)) return 'aca';
    return 'trab';
}

// ───────────── fechas ─────────────
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const sinTildes = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const anioActual = () => new Date().getFullYear();
// «marzo de 2024» → { m: '2', a: '2024' }. Un año suelto → { m: '', a }. Vacío → todo vacío. Cualquier otro texto se conserva en «raw» (no se pierde).
function leerFecha(texto) {
    const f = t(normalizarFecha(texto));
    if (!f) return { m: '', a: '', raw: '' };
    const s = sinTildes(f);
    let r = s.match(/^([a-z]+) de ((?:19|20)\d{2})$/);
    if (r) { const i = MESES.findIndex((n) => sinTildes(n) === r[1]); if (i >= 0) return { m: String(i), a: r[2], raw: '' }; if (r[1] === 'setiembre') return { m: '8', a: r[2], raw: '' }; }
    r = s.match(/^((?:19|20)\d{2})$/);
    if (r) return { m: '', a: r[1], raw: '' };
    return { m: '', a: '', raw: f };
}
const escribirFecha = (f) => (f.raw ? t(f.raw) : f.a ? (f.m !== '' ? `${MESES[Number(f.m)]} de ${f.a}` : String(f.a)) : '');
// «marzo de 2024» → 2024*12 + 2. Sin año reconocible → null (esa fecha no se puede ordenar).
function puntoDeFecha(texto) {
    const f = leerFecha(texto);
    return f.a ? Number(f.a) * 12 + (f.m !== '' ? Number(f.m) : 0) : null;
}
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

// ───────────── carrera para los ejemplos ─────────────
function guardadaCarrera() { try { return localStorage.getItem(CLAVE_CARRERA); } catch (e) { return null; } }
function elegirCarreraGuardada(v) { try { localStorage.setItem(CLAVE_CARRERA, v); } catch (e) { /* sin almacenamiento: solo vale en esta visita */ } }
function carreraInicial() {
    const g = guardadaCarrera();
    if (g === 'general') return '';
    if (g && CARRERAS_EJEMPLOS.some((c) => c.nombre === g)) return g;
    return (buscarCarrera((estudiosDe(D.leerCV().formacion).find((x) => x.programa) || {}).programa) || {}).nombre || '';
}

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarExperiencia() { if (activa) activa.recargar(); }

const vacioDatos = () => ({ puesto: '', organizacion: '', desde: { m: '', a: '', raw: '' }, hasta: { m: '', a: '', raw: '' }, sigue: false, queHiciste: '', tipo: '' });
const aDatos = (x) => ({ puesto: x.puesto || '', organizacion: x.organizacion || '', desde: leerFecha(x.desde), hasta: leerFecha(x.hasta), sigue: !!x.sigue, queHiciste: x.queHiciste || '', tipo: x.tipo || '' });
const instantanea = (d) => JSON.stringify([d.puesto, d.organizacion, d.desde, d.hasta, d.sigue, d.queHiciste, d.tipo]);

// ───────────── la pantalla ─────────────
export function pantallaExperiencia(paso, { alHub, alAbrir }) {
    const leer = () => D.leerCV().experiencias.map((x) => ({ ...x }));
    // Experiencias totalmente en blanco (las dejaba la pantalla anterior) no son experiencias: se descartan.
    const enBlanco = (x) => !(t(x.puesto) || t(x.organizacion) || t(x.desde) || t(x.hasta) || t(x.queHiciste) || x.sigue);
    leer().filter(enBlanco).forEach((x) => D.quitarElemento('experiencia', x.id));
    let items = ordenar(leer());
    let carrera = carreraInicial();
    let nEj = Math.floor(Math.random() * 4);   // qué ejemplo toca (empieza en uno al azar para no ver siempre el mismo)
    let cur = null;      // { id: string|null, datos, base: instantánea guardada, ej: {p,o,t}|null (ejemplo copiado sin tocar) }

    const refrescarEstado = () => { E.cv = D.leerCV(); E.alRefrescar(); };
    const limpio = (x) => { const o = { ...x }; if (!o.tipo) delete o.tipo; return o; };
    function guardar(x) { D.guardarElemento('experiencia', limpio(x)); }
    // El CV impreso usa el campo «orden»: se deja igual al orden de lo más reciente a lo más antiguo.
    function renumerar() {
        items = ordenar(items);
        items.forEach((x, n) => { if (Number(x.orden) !== n + 1) { x.orden = n + 1; guardar(x); } });
    }
    renumerar();

    const raiz = el('div', { class: 'dxp-pantalla' });
    const zona = el('div', { class: 'dxp-zona' });

    // ── ejemplos ──
    const listaEj = () => { const c = carrera && CARRERAS_EJEMPLOS.find((x) => x.nombre === carrera); return c ? c.ejemplos.map((e) => [e.puesto, e.organizacion, e.texto]) : EJEMPLOS_GENERALES; };
    const ejemploActual = () => { const l = listaEj(); const e = l[((nEj % l.length) + l.length) % l.length]; return { p: e[0], o: e[1], t: e[2] }; };
    function copiarEjemplo() {
        const e = ejemploActual();
        cur.datos.puesto = e.p; cur.datos.organizacion = e.o; cur.datos.queHiciste = e.t; cur.datos.tipo = tipoDeEjemplo(e.p, e.o);
        cur.ej = { ...e };
    }
    const igualEjemplo = () => !!cur.ej && cur.datos.puesto === cur.ej.p && cur.datos.organizacion === cur.ej.o && cur.datos.queHiciste === cur.ej.t;
    const sinContenido = () => !(t(cur.datos.puesto) || t(cur.datos.organizacion) || t(cur.datos.queHiciste));
    const puedeGuardar = () => !!(t(cur.datos.puesto) || t(cur.datos.queHiciste));
    const puedeEjemplo = () => sinContenido() || igualEjemplo();
    const modificado = () => instantanea(cur.datos) !== cur.base;
    function mensajeEstado() {
        if (!(t(cur.datos.puesto) || t(cur.datos.queHiciste))) return 'Escribe el puesto o el texto para poder guardar.';
        return '';
    }

    // ── abrir una experiencia o una nueva ──
    function abrirGuardada(x) { cur = { id: x.id, datos: aDatos(x), base: '', ej: null }; cur.base = instantanea(cur.datos); dibujar(); }
    function abrirNueva(conEjemplo = false) {   // en blanco (la persona escribe lo suyo) o, la primera vez, con un ejemplo para ver cómo se llena
        cur = { id: null, datos: vacioDatos(), base: '', ej: null, conEjemplo };
        if (conEjemplo) copiarEjemplo();
        cur.base = instantanea(cur.datos); dibujar();
    }
    function abrirInicial() { if (items.length) abrirGuardada(items[0]); else abrirNueva(true); }
    async function sinPerder() {   // true si se puede dejar lo que se está editando
        if (cur && modificado() && !igualEjemplo() && !sinContenido()) {
            return confirmarModal({ titulo: '¿Salir sin guardar?', texto: 'Lo que cambiaste en esta experiencia todavía no está guardado. Si sales, se pierde.', ok: 'Salir' });
        }
        return true;
    }
    async function ir(accion) { if (await sinPerder()) accion(); }

    // ── acciones ──
    function compuesta() {
        const d = cur.datos;
        return { puesto: t(d.puesto), organizacion: t(d.organizacion), desde: escribirFecha(d.desde), hasta: d.sigue ? '' : escribirFecha(d.hasta), sigue: !!d.sigue, queHiciste: t(d.queHiciste), tipo: d.tipo || '' };
    }
    function problemaFechas() {
        const d = cur.datos;
        for (const [f, n] of [[d.desde, 'inicio'], [d.hasta, 'fin']]) if (!f.raw && f.m !== '' && !f.a) return `Elige también el año de ${n}.`;
        const a = puntoDeFecha(escribirFecha(d.desde)), b = d.sigue ? null : puntoDeFecha(escribirFecha(d.hasta));
        if (a !== null && b !== null && b < a) return 'La fecha de fin es anterior a la de inicio.';
        return '';
    }
    async function guardarActual() {
        if (!puedeGuardar()) { aviso(mensajeEstado()); return; }
        const p = problemaFechas(); if (p) { aviso(p); return; }
        if (igualEjemplo()) {   // solo en este caso: el texto es el de un ejemplo, sin tocar
            const ok = await confirmarModal({ titulo: '¿Guardar el ejemplo tal cual?', texto: 'Este texto es un ejemplo y no cuenta lo que tú hiciste. Si lo guardas, saldrá en tu CV. ¿Quieres guardarlo igual?', ok: 'Sí, guardarlo', cancelar: 'No, lo cambio' });
            if (!ok) { const a = zona.querySelector('#dxp-puesto'); if (a) a.focus(); return; }
        }
        const valor = compuesta();
        let x;
        if (cur.id === null) { x = D.nuevoElemento('experiencia', limpio({ ...valor, enCV: true })); items.push({ ...x }); }
        else { x = items.find((y) => y.id === cur.id); if (!x) return; Object.assign(x, valor); guardar(x); }
        renumerar(); refrescarEstado();
        const g = items.find((y) => y.id === x.id) || x;
        cur = { id: g.id, datos: aDatos(g), base: '', ej: null }; cur.base = instantanea(cur.datos);
        dibujar();
        aviso('Guardado en tu CV.');
    }
    function deshacer() {
        if (cur.id === null) { cur.datos = vacioDatos(); cur.ej = null; if (cur.conEjemplo) copiarEjemplo(); }
        else { const x = items.find((y) => y.id === cur.id); cur.datos = aDatos(x); cur.ej = null; }
        cur.base = instantanea(cur.datos); dibujar();
    }
    function alternarCV() { const x = items.find((y) => y.id === cur.id); if (!x) return; x.enCV = !incluida(x); guardar(x); refrescarEstado(); dibujar(); }
    async function quitar(x = items.find((y) => y.id === (cur && cur.id))) {
        if (!x) return;
        const nombre = t(x.puesto) || 'esta experiencia';
        const ok = await confirmarModal({ titulo: '¿Quitar esta experiencia?', texto: `Se borra «${nombre}» de tu lista y de tu CV. Tendrás unos segundos para deshacer.`, ok: 'Sí, borrar' });
        if (!ok) return;
        const copia = limpio(x);
        D.quitarElemento('experiencia', x.id);
        items = items.filter((y) => y.id !== x.id);
        renumerar(); refrescarEstado();
        if (cur && cur.id === x.id) abrirInicial(); else dibujar();
        toast({ id: 'borrado', texto: `Listo. Se quitó «${nombre}».`, boton: 'Deshacer', alBoton: () => {
            D.guardarElemento('experiencia', copia); items = ordenar(leer()); renumerar(); refrescarEstado(); abrirGuardada(items.find((y) => y.id === copia.id) || items[0]);
        } });
    }
    function otroEjemplo() { if (cur.ej) nEj++; copiarEjemplo(); dibujar(); }

    // ── piezas de pantalla ──
    let nodoMsg = null, bGuardar = null, bOtro = null, bDeshacer = null, estampa = null;
    function aviso(s) { if (nodoMsg) nodoMsg.textContent = s || ''; }
    function refrescarBotones() {
        if (bGuardar) bGuardar.disabled = !puedeGuardar();
        if (bOtro) bOtro.disabled = !puedeEjemplo();
        if (bDeshacer) bDeshacer.disabled = !modificado();
        aviso(mensajeEstado());
    }
    const textoEstampa = () => (cur.datos.sigue ? 'ACTUALIDAD' : (cur.datos.desde.a || 'AÑO'));

    function campoTexto(clave, etiqueta, ejemplo, clase = '') {
        const inp = el('input', { type: 'text', autocomplete: 'off', placeholder: ejemplo, class: clase, id: 'dxp-' + clave });
        inp.value = cur.datos[clave];
        inp.addEventListener('input', () => { cur.datos[clave] = inp.value; refrescarBotones(); });
        return el('div', { class: 'dxp-cp' }, el('label', { class: 'dxp-ml', for: 'dxp-' + clave, text: etiqueta }), inp, vigilarTexto(inp, { id: 'experiencia.' + clave }));
    }
    // Mes y año (desplegables). El año va del actual a 1980; «Otro año…» permite escribir cualquier año entre 1900 y 2099.
    function campoFecha(clave, etiqueta, apagado) {
        const f = cur.datos[clave];
        const caja = el('div', { class: 'dxp-cp' }, el('span', { class: 'dxp-ml', text: etiqueta }));
        if (f.raw) {   // un texto antiguo que no es mes y año: se conserva y se puede cambiar
            const inp = el('input', { type: 'text', autocomplete: 'off', 'aria-label': etiqueta, value: f.raw, disabled: apagado });
            inp.addEventListener('change', () => { Object.assign(f, leerFecha(inp.value)); dibujar(); });
            caja.append(el('div', { class: 'dxp-fl' }, inp, el('button', { type: 'button', class: 'dxp-mini', text: 'Elegir mes y año', onclick: () => { Object.assign(f, { m: '', a: '', raw: '' }); dibujar(); } })));
            return caja;
        }
        const mes = el('select', { class: 'dxp-sm', 'aria-label': 'Mes de ' + etiqueta.toLowerCase(), disabled: apagado },
            el('option', { value: '', text: 'Mes' }), MESES.map((m, i) => el('option', { value: String(i), text: m[0].toUpperCase() + m.slice(1) })));
        mes.value = f.m;
        mes.addEventListener('change', () => { f.m = mes.value; refrescarBotones(); });
        const dentro = (v) => Number(v) >= 1980 && Number(v) <= anioActual();
        const anio = el('select', { class: 'dxp-sm', 'aria-label': 'Año de ' + etiqueta.toLowerCase(), disabled: apagado }, el('option', { value: '', text: 'Año' }));
        if (f.a && !dentro(f.a)) anio.append(el('option', { value: f.a, text: f.a }));
        for (let a = anioActual(); a >= 1980; a--) anio.append(el('option', { value: String(a), text: String(a) }));
        anio.append(el('option', { value: '__otro', text: 'Otro año…' }));
        anio.value = f.a || '';
        const actualizarEstampa = () => { if (estampa) estampa.textContent = textoEstampa(); };
        anio.addEventListener('change', () => {
            if (anio.value === '__otro') {
                const n = el('input', { type: 'number', class: 'dxp-sm dxp-anio', min: '1900', max: '2099', step: '1', inputmode: 'numeric', placeholder: '1900–2099', 'aria-label': 'Año de ' + etiqueta.toLowerCase() });
                n.addEventListener('change', () => { const v = Number(n.value); if (v >= 1900 && v <= 2099 && Number.isInteger(v)) { f.a = String(v); actualizarEstampa(); refrescarBotones(); } else { n.value = ''; f.a = ''; aviso('Escribe un año entre 1900 y 2099.'); } });
                anio.replaceWith(n); n.focus(); return;
            }
            f.a = anio.value; actualizarEstampa(); refrescarBotones();
        });
        caja.append(el('div', { class: 'dxp-fl' }, mes, anio));
        return caja;
    }

    function postal() {
        const d = cur.datos;
        estampa = el('div', { class: 'dxp-estampa', 'aria-hidden': 'true', text: textoEstampa() });
        const sigue = el('input', { type: 'checkbox', id: 'dxp-sigue' }); sigue.checked = !!d.sigue;
        sigue.addEventListener('change', () => { d.sigue = sigue.checked; if (d.sigue) d.hasta = { m: '', a: '', raw: '' }; dibujar(); });
        const area = el('textarea', { class: 'dxp-tx', id: 'dxp-texto', rows: '6', placeholder: 'Aquí armas el texto que aparecerá en tu CV', 'aria-label': 'Texto para tu CV' });
        area.value = d.queHiciste;
        area.addEventListener('input', () => { d.queHiciste = area.value; refrescarBotones(); });
        const zonaTexto = vigilarTexto(area, { id: 'experiencia.queHiciste', descripcion: true, responsable: true });
        const tipo = tipoDe(d.tipo) || GENERICO;
        return el('div', { class: 'dxp-postal' },
            el('div', { class: 'dxp-pcab' }, estampa,
                el('div', { class: 'dxp-dir' },
                    campoTexto('puesto', 'Puesto o rol', 'Escribe tu puesto o rol', 'dxp-grande'),
                    campoTexto('organizacion', 'Organización o lugar', 'Escribe dónde fue (opcional)'),
                    el('div', { class: 'dxp-fechas' }, campoFecha('desde', 'Desde', false), campoFecha('hasta', 'Hasta', !!d.sigue)),
                    el('label', { class: 'dxp-chk', for: 'dxp-sigue' }, sigue, ' Actualmente aquí'),
                    el('div', { class: 'dxp-tipo-n', text: tipo.n }))),
            el('div', { class: 'dxp-pcuerpo' }, el('label', { class: 'dxp-ml', for: 'dxp-texto', text: 'Texto para tu CV' }), area, zonaTexto));
    }

    function insertarVerbo(v) {
        const a = zona.querySelector('#dxp-texto'); if (!a) return;
        const pre = a.value && !/\s$/.test(a.value) ? a.value + ' ' : a.value;
        a.value = pre + v + ' '; cur.datos.queHiciste = a.value; a.focus(); a.setSelectionRange(a.value.length, a.value.length); refrescarBotones();
    }
    function panel() {
        const d = cur.datos, T = tipoDe(d.tipo) || GENERICO, verbos = d.sigue ? T.a : T.p;
        const chips = el('div', { class: 'dxp-chips', role: 'group', 'aria-label': 'Tipo de actividad (opcional)' },
            ORDEN_TIPOS.map((k) => tipoDe(k)).map((x) => {
                const on = d.tipo === x.k;
                return el('button', { type: 'button', class: 'dxp-chip' + (LARGOS.includes(x.k) ? ' larga' : '') + (on ? ' on' : ''), style: `--c:${x.c}`, 'aria-pressed': on ? 'true' : 'false', text: x.n,
                    onclick: () => { d.tipo = on ? '' : x.k; dibujar(); } });
            }));
        return el('aside', { class: 'dxp-der', 'aria-label': 'Tipo de actividad y ayudas para escribir' },
            el('h3', { text: 'Tipo de actividad y ayudas para escribir' }), chips,
            el('div', { class: 'dxp-ayuda' }, el('h4', { text: '¿Qué funciones o responsabilidades tuviste? ¿Qué aportaste?' }), el('p', { text: `${T.r} ${T.g}` }),
                el('div', { class: 'dxp-verbos', role: 'group', 'aria-label': 'Maneras de empezar una frase' }, verbos.map((v) => el('button', { type: 'button', text: `${v}…`, onclick: () => insertarVerbo(v) })))),
            d.tipo === 'aca' ? el('p', { class: 'dxp-nota', text: AVISO_ACADEMICA }) : null);
    }

    // «Ver ejemplos de tu carrera»: arriba de todo, una sola lista de carreras en orden alfabético (sin separarlas por facultad: cada universidad las agrupa distinto).
    function selectorCarrera() {
        const nombres = CARRERAS_EJEMPLOS.map((c) => c.nombre).sort((a, b) => a.localeCompare(b, 'es'));
        const sel = el('select', { class: 'dxp-sm dxp-carrera', id: 'dxp-carrera', 'aria-label': 'Ver ejemplos de tu carrera' },
            el('option', { value: 'general', text: 'Otra carrera (ejemplos generales)' }),
            nombres.map((n) => el('option', { value: n, text: n })));
        sel.value = carrera || 'general';
        sel.addEventListener('change', () => {
            carrera = sel.value === 'general' ? '' : sel.value; elegirCarreraGuardada(sel.value); nEj = 0;
            if (cur && puedeEjemplo()) copiarEjemplo();    // si solo hay un ejemplo, se cambia por uno de la carrera elegida
            dibujar();
        });
        return el('div', { class: 'dxp-selc' }, el('label', { for: 'dxp-carrera', text: 'Ver ejemplos de tu carrera' }), sel,
            el('span', { class: 'dxp-nota', text: 'Solo cambia los ejemplos de redacción. No se guarda nada en tu CV.' }));
    }

    const periodoItem = (x) => { const d = t(x.desde), h = t(x.hasta); return x.sigue ? (d ? `${d} – Actualidad` : 'Actualidad') : (d && h ? `${d} – ${h}` : d || h); };
    function irAPostal() { const a = zona.querySelector('#dxp-puesto'); if (a) { a.scrollIntoView({ behavior: 'smooth', block: 'center' }); a.focus({ preventScroll: true }); } }
    function lista() {
        if (!items.length) return null;
        const tarjetas = items.map((x, i) => {
            const on = cur.id === x.id, color = PALETA[i % PALETA.length];
            const per = periodoItem(x);
            return el('div', { class: 'dxp-item' + (on ? ' on' : '') + (incluida(x) ? '' : ' fuera'), style: `--c:${color}` },
                el('button', { type: 'button', class: 'dxp-pill', 'aria-label': `Editar ${t(x.puesto) || 'experiencia'}`, 'aria-pressed': on ? 'true' : 'false',
                    onclick: () => { if (on) irAPostal(); else ir(() => { abrirGuardada(x); irAPostal(); }); } },
                    el('b', { text: `${i + 1}. ${t(x.puesto) || 'Sin puesto'}` }),
                    el('small', { text: [t(x.organizacion), per, incluida(x) ? '' : 'Fuera del CV', on ? 'Editando' : 'Toca para editar'].filter(Boolean).join(' · ') })),
                el('button', { type: 'button', class: 'dxp-x', 'aria-label': `Quitar ${t(x.puesto) || 'experiencia'}`, title: 'Quitar', text: '×', onclick: () => quitar(x) }));
        });
        return el('div', { class: 'dxp-lista dxp-tarjeta', role: 'group', 'aria-label': 'Tus experiencias' }, el('span', { class: 'dxp-ml', text: 'Tus experiencias' }), tarjetas);
    }

    function botones() {
        const x = cur.id ? items.find((y) => y.id === cur.id) : null;
        bGuardar = el('button', { type: 'button', class: 'dxp-b dxp-bp', text: x ? 'Guardar cambios' : 'Añadir experiencia', onclick: guardarActual });
        bDeshacer = el('button', { type: 'button', class: 'dxp-b', text: 'Deshacer cambios', onclick: deshacer });
        bOtro = el('button', { type: 'button', class: 'dxp-b', text: 'Otro ejemplo', onclick: otroEjemplo });
        const nueva = el('button', { type: 'button', class: 'dxp-b', text: '+ Nueva experiencia', onclick: () => ir(() => abrirNueva(false)) });   // siempre visible: abre la postal en blanco
        nodoMsg = el('p', { class: 'dxp-estado', role: 'status' });
        return el('div', { class: 'dxp-barra dxp-tarjeta' },
            el('div', { class: 'dxp-acc' }, bGuardar, bDeshacer,
                x ? el('button', { type: 'button', class: 'dxp-b', text: incluida(x) ? 'Dejar fuera del CV' : 'Volver a ponerla en el CV', onclick: alternarCV }) : null,
                x ? el('button', { type: 'button', class: 'dxp-b dxp-quita', text: 'Quitar', onclick: () => quitar(x) }) : null,
                bOtro, nueva),
            nodoMsg);
    }

    function pie() {
        const T = tipoDe(cur.datos.tipo) || GENERICO;
        const enCV = items.filter(incluida);
        const letras = enCV.reduce((n, x) => n + t(x.queHiciste).length, 0);
        const largo = enCV.length > AVISO_LARGO_ITEMS || letras > AVISO_LARGO_LETRAS;
        return el('div', { class: 'dxp-pie' },
            el('div', { class: 'dxp-tarjeta' }, el('h4', { text: 'Formas de contar tu aporte' }),
                el('div', { class: 'dxp-fg' }, FORMAS.map(([a, b, c], i) => el('div', { class: 'dxp-fc', style: `--c:${c}` }, el('b', { text: a }), el('small', { text: b }), el('p', { text: `«${T.f[i]}»` })))),
                el('p', { class: 'dxp-peq', text: 'No necesitas usar las tres formas ni completar todas las ayudas.' })),
            largo ? el('p', { class: 'dxp-largo', role: 'status', text: AVISO_LARGO }) : null,
            !items.length ? el('p', { class: 'dxp-vacio', text: VACIO }) : null,
            el('div', { class: 'dxp-perm' }, PERMANENTE.map((s) => el('p', { text: s }))));
    }

    function dibujar() {
        zona.replaceChildren(
            el('div', { class: 'dxp-lay' },
                el('div', { class: 'dxp-izq' }, lista(), postal(), botones()),
                panel()),
            pie());
        refrescarBotones();
    }

    // Llega un cambio de otro dispositivo: se actualiza la lista sin tocar lo que se está escribiendo.
    function recargar() {
        if (cur && modificado() && !igualEjemplo()) return;
        items = ordenar(leer());
        if (cur && cur.id && !items.some((y) => y.id === cur.id)) { abrirInicial(); return; }
        if (cur && cur.id) { const x = items.find((y) => y.id === cur.id); cur.datos = aDatos(x); cur.base = instantanea(cur.datos); dibujar(); } else dibujar();
    }

    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => ir(() => alHub()) });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => ir(() => alAbrir(sig.id)) }));
    nav.append(botonBorrarPaso(paso, nav));
    raiz.append(volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }),
        el('p', { class: 'dpp-sub', text: 'Empleos, tutorías, voluntariados, organizaciones… Lo valioso es lo que hiciste allí.' }),
        selectorCarrera(), zona, nav);
    activa = { recargar };
    abrirInicial();
    return raiz;
}
