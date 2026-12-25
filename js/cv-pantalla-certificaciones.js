// js/cv-pantalla-certificaciones.js — Pantalla propia de «Certificaciones»: un periódico de cinco hojas con un índice arriba.
// Hoja 1 Qué incluir · Hoja 2 Tus avisos (la lista de la persona) · Hoja 3 Editorial y filtros · Hoja 4 Así no, así sí · Hoja 5 Respalda tus certificaciones.
// El director (cv-profesional.js) la dibuja en #dpPantalla. Los datos siguen siendo los elementos «certificacion» de siempre:
//   nombre · institucion · anio (puede ser «En curso») · enlace · tipo (opcional) + horas (opcional) y enCV (va o no al CV; sin la marca, va).
// Nada aquí evalúa ni puntúa las certificaciones de la persona, y SIGA no comprueba que un certificado sea auténtico.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { D, el, confirmarModal, toast } from './cv-base.js?v=5';
import { analizarEnlaceWeb, esEnlaceWeb } from './desarrollo-reglas.js?v=7';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { leerBorrador, guardarBorrador, quitarBorrador } from './cv-borrador.js?v=1';
import { limpiarEspacios } from './cv-forma.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const TIPOS = [['certificacion', 'Certificación'], ['curso', 'Curso'], ['diplomado', 'Diplomado'], ['programa', 'Programa']];
const NOMBRE_TIPO = Object.fromEntries(TIPOS);
const incluida = (c) => c.enCV !== false;
const horasTxt = (h) => { h = t(h); return /^\d+([.,]\d+)?$/.test(h) ? `${h} h` : h; };
const anioTxt = (v) => (/^\s*en\s+curso\s*$/i.test(v) ? 'En curso' : t(v));
const vacio = () => ({ tp: 'certificacion', n: '', q: '', a: '', hr: '', lk: '' });
const MAX_SUAVE = 6;   // aviso amable (no regla): con más, las más relevantes pueden perderse

// ───────────── textos (los de la maqueta aprobada) ─────────────
const GR = [
    { t: 'Destacan en tu CV', q: 'Credenciales que respaldan tu preparación profesional.', c: '#00846F',
      it: ['Certificaciones profesionales relacionadas con tu área.', 'Diplomados y programas de especialización relevantes.', 'Cursos especializados que acrediten conocimientos útiles.', 'Certificaciones de herramientas, tecnologías o competencias que dominas.'],
      ej: ['Redes y telecomunicaciones: una certificación de Cisco.', 'Educación: un diplomado en gestión educativa.', 'Contabilidad: un curso especializado en normas contables.', 'Salud: un curso de soporte vital básico.'] },
    { t: 'Complementan tu perfil', q: 'Formaciones que complementan tu perfil.', c: '#5B4BDB',
      it: ['Cursos de formación complementaria.', 'Talleres especializados.', 'Programas de extensión.', 'Bootcamps y programas prácticos.'],
      ej: ['Diseño o ingeniería: un taller de diseño asistido por computadora.', 'Arquitectura: un taller de modelado de información de construcción (BIM).'] },
    { t: 'Aportan poca información adicional', q: 'Documentos que aportan poca información adicional.', c: '#B87300',
      it: ['Constancias de asistencia a charlas breves.', 'Participaciones en webinars sin evaluación.', 'Certificados de actividades generales sin relación con tu preparación profesional.'],
      ej: ['Una constancia de asistencia a una charla introductoria que no aporta conocimientos relevantes para el perfil.'] },
];
const RECS = [
    ['Relevancia profesional', 'Prioriza las formaciones relacionadas con los conocimientos y actividades del ámbito profesional que te interesa.'],
    ['Quién lo emite y qué acredita', 'Considera la institución que lo otorga, los contenidos impartidos y si realmente acredita una competencia o solamente asistencia.'],
    ['Antigüedad y vigencia', 'Un certificado antiguo no pierde automáticamente su valor. Distingue el vencimiento, que fija la entidad, de la actualización, que tú revisas en los contenidos.'],
    ['Selección y prioridad', 'No necesitas incluir todos tus certificados. Coloca primero los más relacionados con tu perfil y evita repetir formaciones que aportan prácticamente lo mismo.'],
];
const FIL = [
    ['Escribe el nombre completo y su sigla', 'Por ejemplo, «Cisco Certified Network Associate (CCNA)». Quien filtra puede buscar de cualquiera de las dos formas.'],
    ['Todo como texto', 'Nombre, institución y año escritos, sin depender de sellos, insignias ni imágenes del certificado.'],
    ['Usa las palabras de la oferta, si son verdad', 'Si la oferta pide una herramienta y tu certificación la acredita, que el nombre la diga tal cual.'],
    ['Enlace visible', 'Si tienes enlace de verificación, escríbelo completo como texto: ayuda a leerlo y a comprobarlo.'],
    ['Pocas y relevantes', 'Una lista larga de cursos sin relación diluye las palabras que sí importan.'],
    ['Un título de sección claro', '«Certificaciones» se entiende en cualquier filtro; evita nombres creativos.'],
];
const TALLER = [
    ['Nombre de la certificación', 'CCNA', 'Cisco Certified Network Associate (CCNA)', 'Usa el nombre oficial completo. Si tiene una sigla, añádela entre paréntesis.'],
    ['Institución emisora', 'Universidad Nacional', 'Universidad Nacional de Ingeniería', 'Escribe el nombre de la institución que realmente emitió el documento, no una denominación genérica.'],
    ['Estado de la formación', 'Certificación en Gestión de Proyectos · 2026 (la formación todavía no ha terminado)', 'Curso de Gestión de Proyectos · En curso', 'No presentes como obtenida una credencial que todavía no has conseguido.'],
    ['Año de emisión', 'Certificación en Excel · Centro de Capacitación', 'Certificación en Excel · Centro de Capacitación · 2025', 'Indica el año de emisión cuando esté disponible. No inventes una fecha si el documento no la proporciona.'],
    ['Enlace de verificación', 'Ver certificado aquí', 'https://www.credly.com/users/ejemplo/badges', 'Si existe un enlace de verificación, utiliza la dirección proporcionada por la entidad emisora.'],
];
const NOINV = [
    ['Presentar asistencia como aprobación.', 'Indicar el tipo de documento recibido.'],
    ['Colocar un nivel avanzado sin respaldo.', 'Respetar el nivel acreditado.'],
    ['Atribuir una certificación a una institución que solo organizó el evento.', 'Identificar quién la emitió.'],
    ['Inventar horas de formación.', 'Indicar únicamente las horas documentadas.'],
    ['Presentar una formación en curso como finalizada.', 'Señalar «En curso».'],
];
const FORTALECE = [
    ['Relación profesional', 'Se vincula con conocimientos o actividades de tu área profesional.'],
    ['Emisor identificable', 'Permite conocer qué institución o entidad la expidió.'],
    ['Contenido claro', 'Especifica qué conocimientos, competencias o temas aborda.'],
    ['Evaluación y práctica', 'Indica si hubo una evaluación o actividad práctica y qué se evaluó.'],
    ['Duración documentada', 'Señala las horas de formación, cuando corresponde y están acreditadas.'],
    ['Vencimiento', 'Comprueba si la entidad establece una fecha de vencimiento o un proceso de renovación.'],
    ['Contenidos aplicables', 'Considera si los conocimientos y herramientas que aborda siguen siendo útiles o necesitan actualización.'],
    ['Verificación', 'Incluye un enlace, código o mecanismo de consulta, si el emisor lo ofrece.'],
];
const ANTES = [
    'Prioriza las certificaciones relacionadas con tu área profesional o el tipo de trabajo que te interesa.',
    'Evita acumular formaciones que repiten los mismos contenidos sin aportar información adicional.',
    'No presentes como competencia demostrada algo que el documento solo acredita como asistencia o participación.',
    'Si una habilidad ya aparece en otra parte del CV, incluye la certificación cuando aporte información adicional sobre tu formación o evaluación.',
    'No agregues datos que no puedas respaldar con el certificado o la información del emisor.',
];
const COMO = [
    ['Nombre', 'Utiliza el nombre oficial que figura en el certificado. Si tiene una sigla, puedes añadirla entre paréntesis.'],
    ['Quién la emitió', 'La institución que emitió el documento, con su nombre completo.'],
    ['Año', 'El de la emisión. Si todavía estás realizando la formación, indícala como «En curso» y no la presentes como obtenida.'],
    ['Horas y enlace', 'Opcionales. Solo las horas que consten en el documento, y el enlace de verificación si existe.'],
];
const COMO_EJ = [
    ['Educación: ', 'Diplomado en Gestión Educativa · Universidad Nacional (ejemplo) · 2024'],
    ['Contabilidad: ', 'Curso de Normas Internacionales de Información Financiera (NIIF) · Colegio de Contadores (ejemplo) · 2025'],
    ['Salud: ', 'Curso de Soporte Vital Básico (BLS) · Institución emisora (ejemplo) · 2025'],
    ['Arquitectura: ', 'Taller de modelado BIM · Institución emisora (ejemplo) · En curso'],
];

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarCertificaciones() { if (activa) activa.recargar(); }

const kick = (txt, c) => el('span', { class: 'dcz-kick', style: `color:${c};border-color:${c}`, text: txt });
const puntos = (g) => el('ul', { class: 'dcz-pts' }, g.it.map((x) => el('li', { text: x })));
const ejem = (g) => el('div', { class: 'dcz-ej', style: 'border-color:' + g.c },
    g.ej.map((x, i) => el('p', {}, i === 0 ? el('b', { text: g.ej.length > 1 ? 'Ejemplos: ' : 'Ejemplo: ' }) : null, x)));

// ───────────── la pantalla ─────────────
export function pantallaCertificaciones(paso, { alHub, alAbrir }) {
    const leer = () => D.leerCV().certificaciones.map((x) => ({ ...x }));
    let items = leer();
    let hoja = items.length ? 2 : 1;           // quien ya tiene certificaciones abre directo en su lista
    let editando = null, borrador = null, pintarLista = null;
    const nuevo = vacio();

    // ── borrador: lo escrito y sin añadir (o sin guardar al editar) sobrevive a salir, «atrás» y recargar ──
    const conTexto = (d) => ['n', 'q', 'a', 'hr', 'lk'].some((k) => t(d[k]));
    const comoCampos = (x) => ({ tp: x.tipo || '', n: x.nombre || '', q: x.institucion || '', a: x.anio || '', hr: x.horas || '', lk: x.enlace || '' });
    function anotar() {
        const x = editando ? items.find((y) => y.id === editando) : null;
        const cambiada = !!x && JSON.stringify(borrador) !== JSON.stringify(comoCampos(x));
        if (conTexto(nuevo) || cambiada) guardarBorrador('certificaciones', { nuevo, editando: cambiada ? editando : null, borrador: cambiada ? borrador : null });
        else quitarBorrador('certificaciones');
    }
    const guardado = leerBorrador('certificaciones');
    if (guardado) {
        Object.assign(nuevo, guardado.nuevo);
        if (guardado.editando && items.some((x) => x.id === guardado.editando)) { editando = guardado.editando; borrador = guardado.borrador; }
        if (conTexto(nuevo) || editando) {
            hoja = 2;
            toast({ id: 'borrador', texto: `Recuperamos lo que estabas escribiendo. Para que entre a tu CV, pulsa «${editando ? 'Guardar cambios' : '+ Añadir'}».` });
        }
    }

    // ── guardado: cada acción se guarda al instante ──
    function limpio(x) { const o = { ...x }; if (!t(o.horas)) delete o.horas; if (!o.tipo) delete o.tipo; return o; }
    function refrescarEstado() { E.cv = D.leerCV(); E.alRefrescar(); }
    function guardar(x) { D.guardarElemento('certificacion', limpio(x)); refrescarEstado(); }
    function mover(i, d) {
        const j = i + d; if (j < 0 || j >= items.length) return;
        [items[i], items[j]] = [items[j], items[i]];
        items.forEach((x, n) => { if (Number(x.orden) !== n + 1) { x.orden = n + 1; D.guardarElemento('certificacion', limpio(x)); } });
        refrescarEstado(); pintarLista && pintarLista();
    }
    function alternar(x) { x.enCV = !incluida(x); guardar(x); pintarLista && pintarLista(); }
    async function quitar(x) {
        const nombre = t(x.nombre) || 'esta certificación';
        const ok = await confirmarModal({ titulo: '¿Quitar esta certificación?', texto: `Se borra «${nombre}» de tu lista y de tu CV. Tendrás unos segundos para deshacer.`, ok: 'Sí, borrar' });
        if (!ok) return;
        const copia = limpio(x);
        D.quitarElemento('certificacion', x.id);
        items = items.filter((y) => y.id !== x.id); if (editando === x.id) { editando = null; borrador = null; }
        anotar(); refrescarEstado(); pintarLista && pintarLista();
        toast({ id: 'borrado', texto: `Listo. Se quitó «${nombre}».`, boton: 'Deshacer', alBoton: () => {
            D.guardarElemento('certificacion', copia); items = leer(); refrescarEstado(); pintarLista && pintarLista();
        } });
    }

    // ── formulario (sirve para añadir y para editar) ──
    function formulario(datos, { boton, alEnviar, alCancelar }) {
        const msg = el('p', { class: 'dcz-msg', hidden: true });
        const campos = {};
        const opciones = [...(datos.tp === '' ? [['', 'Sin tipo']] : []), ...TIPOS];
        const sel = el('select', { 'aria-label': 'Tipo' }, opciones.map(([v, n]) => el('option', { value: v, text: n })));
        sel.value = datos.tp; sel.addEventListener('change', () => { datos.tp = sel.value; anotar(); });
        const mostrar = (texto, suave) => { msg.hidden = !texto; msg.textContent = texto || ''; msg.className = 'dcz-msg' + (suave ? ' suave' : ''); };
        const revisarEnlace = () => { const r = analizarEnlaceWeb(datos.lk); mostrar(r ? r.mensaje : '', r && r.nivel === 'aviso'); };
        const enviar = () => {
            if (!t(datos.n)) { mostrar('Escribe el nombre de la certificación.'); campos.n.focus(); return; }
            alEnviar(datos);
        };
        const entrada = (k, ph, label, clase) => {
            const i = el('input', { type: 'text', placeholder: ph, 'aria-label': label, autocomplete: 'off', class: clase || null });
            i.value = datos[k] || '';
            i.addEventListener('input', () => { datos[k] = i.value; anotar(); if (k === 'lk') revisarEnlace(); else if (k === 'n') mostrar(''); });
            i.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter') { ev.preventDefault(); enviar(); }
                else if (ev.key === 'Escape' && alCancelar) alCancelar();
            });
            // Avisos de forma: espacios dobles se corrigen solos; el año se revisa al salir del campo (sin tocar lo que escribiste).
            i.addEventListener('blur', () => {
                if (k === 'n' || k === 'q') {
                    const l = limpiarEspacios(i.value);
                    if (l !== i.value) { i.value = l; datos[k] = l; anotar(); mostrar('Quité espacios dobles.'); }
                } else if (k === 'a') {
                    const v = t(i.value);
                    const futuro = /^\d{4}$/.test(v) && +v > new Date().getFullYear();
                    const ok = !v || /^en\s+curso$/i.test(v) || (/^\d{4}$/.test(v) && +v >= 1980 && !futuro);
                    mostrar(ok ? '' : futuro ? `El año ${v} todavía no llega. Si aún la cursas, escribe «En curso».` : 'Escribe el año con 4 cifras (por ejemplo 2025) o «En curso». Si no lo recuerdas, déjalo vacío.', !ok);
                }
            });
            campos[k] = i; return i;
        };
        const forma = el('div', { class: 'dcz-add' }, sel,
            entrada('n', 'Nombre oficial, como figura en el certificado', 'Nombre'),
            entrada('q', 'Quién la emitió', 'Institución'),
            entrada('a', 'Año o En curso', 'Año'),
            entrada('hr', 'Horas, si constan', 'Horas'),
            entrada('lk', 'Enlace de verificación, si existe (opcional)', 'Enlace', 'dcz-w2'),
            el('button', { type: 'button', class: 'dcz-b', text: boton, onclick: enviar }));
        if (alCancelar) forma.append(el('button', { type: 'button', class: 'dcz-sec', text: 'Cancelar', onclick: alCancelar }));
        revisarEnlace();
        return el('div', {}, forma, msg);
    }
    function aCampos(datos, x) {
        x.nombre = t(datos.n); x.institucion = t(datos.q); x.anio = anioTxt(datos.a); x.enlace = t(datos.lk);
        x.tipo = datos.tp; x.horas = t(datos.hr);
        return x;
    }
    function agregar(datos) {
        const base = { nombre: t(datos.n), institucion: t(datos.q), anio: anioTxt(datos.a), enlace: t(datos.lk), tipo: datos.tp, enCV: true };
        if (t(datos.hr)) base.horas = t(datos.hr);
        const it = D.nuevoElemento('certificacion', base);
        items.push({ ...it });
        Object.assign(nuevo, vacio());
        anotar();
        refrescarEstado();
        ranuraForm.replaceChildren(formulario(nuevo, { boton: '+ Añadir', alEnviar: agregar }));
        pintarLista && pintarLista();
        const n = ranuraForm.querySelector('input'); if (n) n.focus({ preventScroll: true });
    }
    function empezarEdicion(x) {
        editando = x.id;
        borrador = comoCampos(x);
        anotar(); pintarLista();
    }
    const cancelarEdicion = () => { editando = null; borrador = null; anotar(); pintarLista(); };
    function guardarEdicion(datos) {
        const x = items.find((y) => y.id === editando);
        if (x) { aCampos(datos, x); guardar(x); }
        editando = null; borrador = null; anotar(); pintarLista();
    }

    // ── hoja 2: la lista ──
    let ranuraForm = null;
    function fila(x, i, k) {
        const on = incluida(x);
        const tp = [NOMBRE_TIPO[x.tipo], horasTxt(x.horas)].filter(Boolean).join(' · ');
        const sub = [t(x.institucion), t(x.anio)].filter(Boolean).join(' · ');
        const url = t(x.enlace);
        return el('div', { class: 'dcz-aviso' + (on ? '' : ' off') },
            el('span', { class: 'dcz-nr', text: on ? String(k) : '–' }),
            el('div', { class: 'dcz-nm' },
                tp ? el('span', { class: 'dcz-tp', text: tp }) : null,
                el('b', { text: t(x.nombre) || 'Sin nombre todavía' }),
                sub ? el('small', { text: sub }) : null,
                url ? el('small', { class: 'dcz-lk' }, esEnlaceWeb(url) ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: url }) : url) : null,
                el('div', { class: 'dcz-acc' },
                    el('button', { type: 'button', text: 'Editar', 'aria-label': 'Editar ' + (t(x.nombre) || 'certificación'), onclick: () => empezarEdicion(x) }),
                    el('button', { type: 'button', class: 'dcz-quita', text: 'Quitar', 'aria-label': 'Quitar ' + (t(x.nombre) || 'certificación'), onclick: () => quitar(x) }))),
            el('button', { type: 'button', class: 'dcz-sw', role: 'switch', 'aria-checked': on ? 'true' : 'false', onclick: () => alternar(x) }, el('i'), on ? 'Va en mi CV' : 'Fuera'),
            el('div', { class: 'dcz-mv' },
                el('button', { type: 'button', 'aria-label': 'Subir', disabled: i === 0 ? true : null, onclick: () => mover(i, -1), text: '↑' }),
                el('button', { type: 'button', 'aria-label': 'Bajar', disabled: i === items.length - 1 ? true : null, onclick: () => mover(i, 1), text: '↓' })));
    }
    function hoja2() {
        const cuenta = el('p', { class: 'dcz-cuenta' });
        const cuerpo = el('div');
        const aviso = el('p', { class: 'dcz-av', hidden: true });
        ranuraForm = el('div', {}, formulario(nuevo, { boton: '+ Añadir', alEnviar: agregar }));
        pintarLista = () => {
            let k = 0; const on = items.filter(incluida).length;
            cuenta.textContent = items.length
                ? `En tu CV: ${on} de ${items.length}. Las del interruptor encendido se imprimen, en este orden. Si tienes varias relevantes, coloca primero las más relacionadas con el área profesional que buscas.`
                : 'Todavía no has añadido ninguna. Es opcional: añade solo las que respalden lo que buscas.';
            aviso.hidden = on <= MAX_SUAVE;
            aviso.textContent = `Con ${on} en el CV, las más relevantes pueden perderse. Revisa si alguna repite lo que otra ya dice.`;
            cuerpo.replaceChildren(...items.map((x, i) => {
                if (incluida(x)) k++;
                return editando === x.id
                    ? el('div', { class: 'dcz-edita' }, el('h3', { text: 'Editar certificación' }), formulario(borrador, { boton: 'Guardar cambios', alEnviar: guardarEdicion, alCancelar: cancelarEdicion }))
                    : fila(x, i, k);
            }));
        };
        pintarLista();
        const caja = el('section', { class: 'dcz-clas' }, el('h2', { text: 'Avisos clasificados: tus certificaciones' }), cuenta, cuerpo, aviso, ranuraForm);
        return el('div', {}, caja,
            el('section', { class: 'dcz-como' }, el('h2', { text: 'Cómo escribirla' }),
                el('div', { class: 'dcz-g' }, COMO.map(([a, b]) => el('div', {}, el('b', { text: a }), el('span', { text: b })))),
                el('div', { class: 'dcz-ex2' }, COMO_EJ.map(([a, b]) => el('p', {}, el('b', { text: a }), b)))));
    }

    // ── el resto de las hojas ──
    function hoja1() {
        const [r, c, p] = GR;
        const filas = [['Duración', '40 horas', '10 horas'], ['Evaluación', 'Práctica evaluada', 'Sin evaluación'], ['Documento', 'Certificado de aprobación', 'Constancia de asistencia'], ['Qué acredita', 'Participación en una práctica evaluada', 'Asistencia a una formación']];
        return el('div', {},
            el('div', { class: 'dcz-cols' },
                el('div', { class: 'dcz-main' }, kick('Lo primero', r.c), el('h3', { class: 'dcz-big', text: r.t }), el('p', { class: 'dcz-q', text: r.q }), puntos(r), ejem(r),
                    el('div', { style: 'margin-top:20px;border-top:1px solid var(--ink);padding-top:12px' }, kick('Compara', '#1B1A17'), el('h3', { class: 'dcz-mid', text: 'Por sus características, no por su nombre' }),
                        el('table', { class: 'dcz-cmp' },
                            el('thead', {}, el('tr', {}, el('th', { text: 'Característica' }), el('th', { text: 'Taller práctico' }), el('th', { text: 'Curso introductorio' }))),
                            el('tbody', {}, filas.map((f) => el('tr', {}, f.map((x) => el('td', { text: x })))))),
                        el('p', { class: 'dcz-nota', text: 'El primero ofrece más información sobre la formación realizada y lo evaluado, aunque ambos se llamen «curso».' }))),
                el('div', { class: 'dcz-side' },
                    el('article', {}, kick('También suman', c.c), el('h3', { class: 'dcz-mid', text: c.t }), el('p', { class: 'dcz-q', text: c.q }), puntos(c), ejem(c)),
                    el('article', {}, kick('Para pensarlo', p.c), el('h3', { class: 'dcz-mid', text: p.t }), el('p', { class: 'dcz-q', text: p.q }), puntos(p), ejem(p)))),
            el('p', { class: 'dcz-clave', text: 'Es una orientación, no una regla: un taller con práctica evaluada puede aportar más que un curso largo que solo da constancia.' }));
    }
    function hoja3() {
        return el('div', {},
            el('section', {}, kick('Editorial', '#B3261E'), el('h3', { class: 'dcz-big', text: 'Cuatro cosas que tener presentes' }),
                el('div', { class: 'dcz-edit', style: 'margin-top:10px' }, RECS.map(([a, b], i) => el('article', {}, el('span', { class: 'dcz-n', text: '0' + (i + 1) }), el('h4', { text: a }), el('p', { text: b }))))),
            el('section', {}, kick('Última hora', '#1F2A44'), el('h3', { class: 'dcz-big', text: 'Para que los filtros no descarten tu CV' }),
                el('div', { class: 'dcz-fil2' }, FIL.map(([a, b]) => el('div', {}, el('b', { text: a }), b))),
                el('p', { class: 'dcz-aviso-ats', text: 'Los sistemas de seguimiento de candidaturas (ATS) no funcionan todos de la misma manera. Algunos pueden tener dificultades para interpretar ciertos formatos, por lo que conviene utilizar una presentación sencilla, con texto claro y secciones bien identificadas. Ningún formato garantiza pasar un filtro.' })));
    }
    function hoja4() {
        return el('div', {},
            el('section', {}, kick('Taller editorial', '#B3261E'), el('h3', { class: 'dcz-big', text: 'Así no, así sí' }),
                el('p', { class: 'dcz-q', text: 'Pequeños errores que pueden restarle claridad a tus certificaciones. Aprende a presentar cada credencial y evita información incompleta, confusa o que no puedas respaldar.' }),
                el('div', { class: 'dcz-tall' }, TALLER.map(([a, no, si, tip], i) => el('div', { class: 'dcz-it' }, el('span', { class: 'dcz-no', text: '0' + (i + 1) }), el('h4', { text: a }),
                    el('div', { class: 'dcz-c dcz-n1', style: 'border-color:#B3261E' }, el('small', { style: 'color:#B3261E', text: 'Así no' }), el('p', { text: no })),
                    el('div', { class: 'dcz-c dcz-n2', style: 'border-color:#00846F' }, el('small', { style: 'color:#00846F', text: 'Así sí' }), el('p', { text: si })),
                    el('p', { class: 'dcz-tip', text: tip })))),
                el('p', { class: 'dcz-nota', text: 'Estos ejemplos son ilustrativos: no deben utilizarse como credenciales reales ni copiarse como si fueran documentos obtenidos.' })),
            el('section', { style: 'margin-top:18px' }, kick('Lo que no debes inventar', '#1F2A44'), el('h3', { class: 'dcz-mid', text: 'No atribuyas a tu certificado algo que no acredita' }),
                el('table', { class: 'dcz-nope' }, el('thead', {}, el('tr', {}, el('th', { text: 'Evita' }), el('th', { text: 'Lo correcto' }))),
                    el('tbody', {}, NOINV.map(([a, b]) => el('tr', {}, el('td', { text: a }), el('td', { text: b })))))),
            el('div', { class: 'dcz-pie' },
                el('section', {}, kick('¿Tu certificado no aparece?', '#5B4BDB'), el('h3', { class: 'dcz-mid', text: 'Los ejemplos son orientativos' }),
                    el('p', { style: 'margin-top:6px', text: 'No necesitas que tu documento coincida con los ejemplos de esta guía. Utiliza el nombre oficial, identifica a la entidad emisora y registra únicamente la información que puedas respaldar. No es una lista cerrada de credenciales permitidas.' }))));
    }
    function hoja5() {
        return el('div', {},
            el('section', {}, kick('Lo que fortalece', '#00846F'), el('h3', { class: 'dcz-big', text: 'Lo que fortalece una certificación' }),
                el('div', { class: 'dcz-fort' }, FORTALECE.map(([a, b]) => el('div', {}, el('b', { text: a }), b))),
                el('p', { class: 'dcz-nota', text: 'No todos estos elementos tienen que estar presentes en cada credencial. Son características que aportan información para valorar qué estás presentando.' })),
            el('section', { style: 'margin-top:20px' }, kick('Antes de agregarla', '#B87300'), el('h3', { class: 'dcz-big', text: 'Antes de agregarla' }),
                el('ul', { class: 'dcz-pts', style: 'margin-top:8px' }, ANTES.map((x) => el('li', { text: x })))),
            el('section', { style: 'margin-top:20px' }, kick('Verifica y respalda', '#5B4BDB'), el('h3', { class: 'dcz-big', text: 'Verifica y respalda' }),
                el('p', { class: 'dcz-q', text: 'Algunas entidades permiten compartir o verificar sus credenciales mediante plataformas digitales o enlaces de consulta.' }),
                el('div', { class: 'dcz-plat' }, [['Cisco', 'Credly'], ['AWS', 'Credly'], ['Red Hat', 'Credly'], ['Coursera', 'URL de verificación']].map(([a, b]) => el('div', {}, el('b', { text: a }), el('span', { text: b })))),
                el('p', { class: 'dcz-nota', text: 'El mecanismo depende de la entidad y del tipo de credencial. Que una formación se emita en estas plataformas no significa que acredite lo mismo que una certificación profesional. Si tu certificación no tiene enlace de verificación, sigue siendo válida y puedes adjuntar el documento.' }),
                el('p', { class: 'dcz-nota', text: 'SIGA no comprueba la autenticidad de los certificados. El enlace de verificación lo proporciona la entidad emisora.' })),
            el('p', { class: 'dcz-clave', text: 'El verdadero problema no suele ser cómo colocar una certificación, sino decidir cuáles merecen ocupar espacio dentro del CV.' }));
    }
    const HOJAS = [['Qué incluir', hoja1], ['Tus avisos', hoja2], ['Editorial y filtros', hoja3], ['Así no, así sí', hoja4], ['Respalda tus certificaciones', hoja5]];

    // ── armado ──
    const papel = el('div', { class: 'dcz-page', id: 'dczPapel' });
    function dibujar() {
        pintarLista = null;
        papel.replaceChildren(
            el('div', { class: 'dcz-flag' }, el('span', { text: 'SIGA · Desarrollo profesional' }), el('span', { text: `Hoja ${hoja} de 5` })),
            el('header', { class: 'dcz-mast' }, el('h1', {}, el('span', { class: 'dcz-k', text: '¿Qué certificaciones' }), ' ', el('span', { class: 'dcz-r', text: 'incluir en tu CV?' })),
                el('p', { text: 'Qué mostrar, qué dejar fuera y qué considerar antes de decidir' })),
            el('nav', { class: 'dcz-idx', 'aria-label': 'Hojas' }, HOJAS.map(([nombre], i) => el('button', { type: 'button', 'aria-current': hoja === i + 1 ? 'page' : null,
                onclick: () => ir(i + 1) }, el('b', { text: 'Hoja ' + (i + 1) }), el('span', { text: nombre })))),
            HOJAS[hoja - 1][1]());
    }
    function ir(n) { if (n === hoja) return; hoja = n; dibujar(); papel.scrollIntoView({ block: 'start' }); }

    // Llega un cambio de otro dispositivo: se actualiza la lista sin tocar lo que se está escribiendo.
    function recargar() {
        items = leer();
        if (editando && !items.some((x) => x.id === editando)) { editando = null; borrador = null; anotar(); }
        if (pintarLista && !editando) pintarLista();
    }

    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => alAbrir(sig.id) }));
    nav.append(botonBorrarPaso(paso, nav));
    activa = { recargar };
    dibujar();
    return el('div', { class: 'dcz-pantalla' }, volver, papel, nav);
}
