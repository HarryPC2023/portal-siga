// js/cv-pantalla-certificaciones.js — Pantalla propia de «Certificaciones»: arriba la lista y el formulario; debajo, un fichero.
// El fichero son fichas sueltas (¿Cuál pongo? · ¿Cómo la escribo? · ¿Cómo la respaldo?) y cada una se abre en una ventana.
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

// ───────────── el interior de las fichas ─────────────
const parrafo = (text, clase) => el('p', { class: clase || null, text });
const puntos = (lista) => el('ul', { class: 'dcz-pts' }, lista.map((x) => el('li', { text: x })));
const tabla = (cabeza, filas) => el('table', { class: 'dcz-tabla' },
    el('thead', {}, el('tr', {}, cabeza.map((x) => el('th', { text: x })))),
    el('tbody', {}, filas.map((f) => el('tr', {}, f.map((x) => el('td', { text: x }))))));
// Fichas pequeñas que se voltean: «frente» y «dorso» son listas de nodos.
function volteable(frente, dorso, clases = ['', 'si']) {
    let vuelta = false;
    const b = el('button', { type: 'button' });
    const pinta = () => {
        b.className = ['dcz-flip', clases[vuelta ? 1 : 0]].join(' ').trim();
        b.replaceChildren(...(vuelta ? dorso() : frente()));
    };
    b.addEventListener('click', () => { vuelta = !vuelta; pinta(); });
    pinta();
    return b;
}
const volteables = (pares) => el('div', { class: 'dcz-tiles', 'aria-live': 'polite' }, pares.map(([a, b]) => volteable(
    () => [el('b', { text: a }), el('small', { text: 'Toca para voltear' })],
    () => [el('b', { text: a }), el('span', { text: b })])));
// Botones que cambian la explicación de abajo (el podio y el certificado de muestra).
function elegir(clase, rotulos, explicar) {
    const caja = el('div', { class: 'dcz-expl', 'aria-live': 'polite' });
    const botones = rotulos.map(([text, estilo], i) => el('button', { type: 'button', text, style: estilo, onclick: () => ver(i) }));
    function ver(n) {
        botones.forEach((b, i) => b.setAttribute('aria-pressed', i === n ? 'true' : 'false'));
        caja.replaceChildren(...explicar(n));
    }
    ver(0);
    return [el('div', { class: clase }, botones), caja];
}

function verIncluir() {
    return [...elegir('dcz-podio', GR.map((g, i) => [g.t, `--g:${g.c};min-height:${104 - i * 22}px`]), (n) => {
        const g = GR[n];
        return [el('b', { text: g.t }), parrafo(g.q, 'dcz-q'), puntos(g.it),
            parrafo(g.ej.length > 1 ? 'Ejemplos:' : 'Ejemplo:', 'dcz-nota'), ...g.ej.map((x) => parrafo(x))];
    }), parrafo('Es una orientación, no una regla: un taller con práctica evaluada puede aportar más que un curso largo que solo da constancia.', 'dcz-clave')];
}
function verComparar() {
    const filas = [['Duración', '40 horas', '10 horas'], ['Evaluación', 'Práctica evaluada', 'Sin evaluación'], ['Documento', 'Certificado de aprobación', 'Constancia de asistencia'], ['Qué acredita', 'Participación en una práctica evaluada', 'Asistencia a una formación']];
    return [parrafo('Por sus características, no por su nombre', 'dcz-q'), tabla(['Característica', 'Taller práctico', 'Curso introductorio'], filas),
        parrafo('El primero ofrece más información sobre la formación realizada y lo evaluado, aunque ambos se llamen «curso».', 'dcz-nota')];
}
const verCuatro = () => [volteables(RECS)];
function verFortalece() {
    return [volteables(FORTALECE),
        parrafo('No todos estos elementos tienen que estar presentes en cada credencial. Son características que aportan información para valorar qué estás presentando.', 'dcz-nota'),
        parrafo('El verdadero problema no suele ser cómo colocar una certificación, sino decidir cuáles merecen ocupar espacio dentro del CV.', 'dcz-clave')];
}
const verAntes = () => [el('ol', { class: 'dcz-sellos' }, ANTES.map((x) => el('li', { text: x })))];
function verEscribir() {
    const lineas = ['Cisco Certified Network Associate (CCNA)', 'Nombre de quien emite', '2025', 'Horas y enlace'];
    const [muestra, explicacion] = elegir('dcz-cert', lineas.map((x) => [x]), (n) => [el('b', { text: COMO[n][0] }), parrafo(COMO[n][1])]);
    muestra.prepend(el('b', { text: 'CERTIFICADO' }));
    return [parrafo('Toca una línea del certificado de muestra:', 'dcz-q'), muestra, explicacion,
        el('h3', { text: 'Ejemplos por carrera' }), ...COMO_EJ.map(([a, b]) => el('p', {}, el('b', { text: a }), b))];
}
function verAsi() {
    return [parrafo('Pequeños errores que pueden restarle claridad a tus certificaciones. Aprende a presentar cada credencial y evita información incompleta, confusa o que no puedas respaldar.', 'dcz-q'),
        el('div', { class: 'dcz-tiles', 'aria-live': 'polite' }, TALLER.map(([a, no, si, tip]) => volteable(
            () => [el('b', { text: a }), el('span', { text: '✗ Así no: ' + no }), el('small', { text: 'Toca para ver cómo sí' })],
            () => [el('b', { text: a }), el('span', { text: '✓ Así sí: ' + si }), el('small', { text: tip })], ['no', 'si']))),
        parrafo('Estos ejemplos son ilustrativos: no deben utilizarse como credenciales reales ni copiarse como si fueran documentos obtenidos.', 'dcz-nota')];
}
function verNoAtribuyas() {
    return [el('h3', { text: 'Lo que no debes inventar' }), parrafo('Toca cada error para ver lo correcto:', 'dcz-q'),
        el('div', { class: 'dcz-tiles', 'aria-live': 'polite' }, NOINV.map(([a, b]) => volteable(
            () => [el('b', { text: 'Evita' }), el('span', { text: a })],
            () => [el('b', { text: 'Lo correcto' }), el('span', { text: b })], ['no', 'si'])))];
}
const verOrientativos = () => [el('h3', { text: '¿Tu certificado no aparece?' }),
    parrafo('No necesitas que tu documento coincida con los ejemplos de esta guía. Utiliza el nombre oficial, identifica a la entidad emisora y registra únicamente la información que puedas respaldar. No es una lista cerrada de credenciales permitidas.')];
function verFiltros() {
    return [volteables(FIL),
        parrafo('Los sistemas de seguimiento de candidaturas (ATS) no funcionan todos de la misma manera. Algunos pueden tener dificultades para interpretar ciertos formatos, por lo que conviene utilizar una presentación sencilla, con texto claro y secciones bien identificadas. Ningún formato garantiza pasar un filtro.', 'dcz-nota')];
}
function verRespaldo() {
    return [parrafo('Algunas entidades permiten compartir o verificar sus credenciales mediante plataformas digitales o enlaces de consulta.', 'dcz-q'),
        el('div', { class: 'dcz-tiles' }, [['Cisco', 'Credly'], ['AWS', 'Credly'], ['Red Hat', 'Credly'], ['Coursera', 'URL de verificación']].map(([a, b]) => el('div', { class: 'dcz-plat' }, el('b', { text: a }), el('span', { text: b })))),
        parrafo('El mecanismo depende de la entidad y del tipo de credencial. Que una formación se emita en estas plataformas no significa que acredite lo mismo que una certificación profesional. Si tu certificación no tiene enlace de verificación, sigue siendo válida y puedes adjuntar el documento.', 'dcz-nota'),
        parrafo('SIGA no comprueba la autenticidad de los certificados. El enlace de verificación lo proporciona la entidad emisora.', 'dcz-nota')];
}

// El dibujo aprobado del fichero: dos fichas detrás, la hoja blanca con su franja, el frente y su rótulo.
const FICHERO = '<svg viewBox="250 54 180 126">'
    + '<rect x="262" y="90" width="156" height="60" rx="4" style="fill:var(--claro);stroke:var(--osc)"/><rect x="272" y="75" width="60" height="16" style="fill:var(--medio)"/>'
    + '<rect x="262" y="105" width="156" height="55" rx="4" style="fill:var(--medio);stroke:var(--c)"/><rect x="318" y="90" width="60" height="16" style="fill:var(--claro)"/>'
    + '<rect x="274" y="56" width="132" height="90" rx="4" style="fill:#FFFFFF;stroke:var(--c)"/><rect x="274" y="56" width="132" height="10" style="fill:var(--c)"/>'
    + '<rect x="252" y="130" width="176" height="48" rx="6" style="fill:var(--osc)"/><rect x="315" y="146" width="50" height="14" rx="3" style="fill:var(--claro)"/></svg>';

// Una familia de color por pregunta y un tono distinto en cada ficha: [franja, frente, claro, medio].
const TONOS = {
    'dcz-verde': [['#0F766E', '#115E59', '#E6FAF6', '#A7E8DC'], ['#059669', '#065F46', '#E7F8EF', '#B4EBCD'], ['#0891B2', '#155E75', '#E4F7FB', '#AEE6F2'], ['#0D9488', '#134E4A', '#E3F8F5', '#9FE3D9'], ['#16A34A', '#166534', '#EBF9EC', '#BDEBC2']],
    'dcz-morado': [['#4F46E5', '#3730A3', '#ECEDFE', '#C7CAFB'], ['#7C3AED', '#5B21B6', '#F2ECFE', '#D8C8FB'], ['#9333EA', '#6B21A8', '#F7ECFD', '#E6C6F8'], ['#6366F1', '#312E81', '#EEF0FF', '#C9CEFC'], ['#A21CAF', '#701A75', '#FBEAFB', '#F0C2EF']],
    'dcz-ambar': [['#D97706', '#92400E', '#FFF4DC', '#FBDB93']],
};
const estiloTono = (clase, i) => { const [c, osc, claro, medio] = TONOS[clase][i % TONOS[clase].length]; return `--c:${c};--osc:${osc};--claro:${claro};--medio:${medio}`; };

const CAJONES = [
    { t: '¿Cuál pongo?', clase: 'dcz-verde', fichas: [['Qué incluir en tu CV', verIncluir], ['Compara dos formaciones', verComparar], ['Cuatro cosas que tener presentes', verCuatro], ['Lo que fortalece una certificación', verFortalece], ['Antes de agregarla', verAntes]] },
    { t: '¿Cómo la escribo?', clase: 'dcz-morado', fichas: [['Cómo escribirla', verEscribir], ['Así no, así sí', verAsi], ['No atribuyas a tu certificado algo que no acredita', verNoAtribuyas], ['Los ejemplos son orientativos', verOrientativos], ['Para que los filtros no descarten tu CV', verFiltros]] },
    { t: '¿Cómo la respaldo?', clase: 'dcz-ambar', fichas: [['Verifica y respalda', verRespaldo]] },
];

// ───────────── la pantalla ─────────────
export function pantallaCertificaciones(paso, { alHub, alAbrir }) {
    const leer = () => D.leerCV().certificaciones.map((x) => ({ ...x }));
    let items = leer();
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
        const base = { nombre: t(datos.n), institucion: t(datos.q), anio: anioTxt(datos.a), enlace: t(datos.lk), tipo: datos.tp, enCV: true, color: colorLibre() };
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

    // ── la lista ──
    let ranuraForm = null;
    // Cada certificación tiene su color y lo conserva aunque cambie de lugar: [línea, fondo].
    const COLORES = [['#00846F', '#F0FBF8'], ['#4F46E5', '#F1F1FE'], ['#D97706', '#FFF7E8'], ['#C0267E', '#FDF0F7'], ['#0E86B8', '#EDF8FD'], ['#7C3AED', '#F5F0FE'], ['#C2410C', '#FEF1EA'], ['#4D7C0F', '#F4FAE9']];
    function colorLibre() {
        const usos = COLORES.map((_, n) => items.filter((y) => y.color === n).length);
        return usos.indexOf(Math.min(...usos));
    }
    // Las que se añadieron antes de tener color reciben uno aquí y se guarda con su siguiente cambio.
    const colorear = () => items.forEach((x) => { if (!COLORES[x.color]) x.color = colorLibre(); });
    function fila(x, i) {
        const on = incluida(x);
        const sub = [t(x.institucion), t(x.anio), NOMBRE_TIPO[x.tipo], horasTxt(x.horas)].filter(Boolean).join(' · ');
        const [linea, fondo] = COLORES[x.color];
        const url = t(x.enlace);
        return el('div', { class: 'dcz-aviso' + (on ? '' : ' off'), style: `--c:${linea};--claro:${fondo}` },
            el('div', { class: 'dcz-nm' },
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
    function lista() {
        const cuenta = el('p', { class: 'dcz-cuenta' });
        const cuerpo = el('div');
        const aviso = el('p', { class: 'dcz-av', hidden: true });
        ranuraForm = el('div', {}, formulario(nuevo, { boton: '+ Añadir', alEnviar: agregar }));
        pintarLista = () => {
            colorear();
            const on = items.filter(incluida).length;
            cuenta.textContent = items.length
                ? `En tu CV: ${on} de ${items.length}. Las del interruptor encendido se imprimen, en este orden. Si tienes varias relevantes, coloca primero las más relacionadas con el área profesional que buscas.`
                : 'Todavía no has añadido ninguna. Es opcional: añade solo las que respalden lo que buscas.';
            aviso.hidden = on <= MAX_SUAVE;
            aviso.textContent = `Con ${on} en el CV, las más relevantes pueden perderse. Revisa si alguna repite lo que otra ya dice.`;
            cuerpo.replaceChildren(...items.map((x, i) => {
                return editando === x.id
                    ? el('div', { class: 'dcz-edita' }, el('h3', { text: 'Editar certificación' }), formulario(borrador, { boton: 'Guardar cambios', alEnviar: guardarEdicion, alCancelar: cancelarEdicion }))
                    : fila(x, i);
            }));
        };
        pintarLista();
        return el('section', { class: 'dcz-caja' }, el('h2', { text: 'Tus certificaciones' }), cuerpo, ranuraForm, cuenta, aviso);
    }

    // ── el fichero ──
    const tituloVentana = el('h2', { id: 'dczTitulo' });
    const interior = el('div', { class: 'dcz-in' });
    const ventana = el('dialog', { class: 'dcz-ventana', 'aria-labelledby': 'dczTitulo' },
        el('div', { class: 'dcz-top' }, tituloVentana, el('button', { type: 'button', text: 'Cerrar', onclick: () => ventana.close() })),
        interior);
    ventana.addEventListener('click', (ev) => { if (ev.target === ventana) ventana.close(); });   // clic fuera de la ficha
    function abrir(cajon, titulo, ver, tono) {
        ventana.className = 'dcz-ventana ' + cajon.clase;
        ventana.setAttribute('style', tono);   // la ventana toma el tono de su ficha
        tituloVentana.textContent = titulo;
        interior.replaceChildren(...ver());
        ventana.showModal();
        ventana.scrollTop = 0;
    }
    // Cada ficha es un fichero suelto, agrupado solo por el título de su pregunta.
    function ficha(cajon, titulo, ver, i) {
        const tono = estiloTono(cajon.clase, i);
        const dibujo = el('span', { class: 'dcz-dibujo', 'aria-hidden': 'true' });
        dibujo.innerHTML = FICHERO;
        return el('button', { type: 'button', class: 'dcz-ficha', 'aria-haspopup': 'dialog', style: tono, onclick: () => abrir(cajon, titulo, ver, tono) },
            dibujo, el('span', { class: 'dcz-hoja', text: titulo }));
    }
    const fichero = () => el('div', {}, CAJONES.map((c) => el('section', { class: 'dcz-grupo ' + c.clase },
        el('h2', { text: c.t }),
        el('div', { class: 'dcz-fichero' }, c.fichas.map(([titulo, ver], i) => ficha(c, titulo, ver, i))))));

    // ── armado ──
    const papel = el('div', { class: 'dcz-page' });
    function dibujar() {
        papel.replaceChildren(
            el('header', { class: 'dcz-cab' }, el('h1', { text: 'Certificaciones' }),
                el('p', { text: 'Añade las certificaciones, cursos y diplomados que respalden el trabajo que buscas' })),
            lista(), fichero(), ventana);
    }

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
