// js/cv-pantalla-perfil.js — Pantalla propia de «Perfil profesional»: una hoja con renglones donde se escribe, tres preguntas guía que se
// despliegan con una «v», una regla de 50 a 80 palabras y un ejemplo a la vez (con «Ver otro ejemplo»).
// El director (cv-profesional.js) la dibuja en #dpPantalla. Lo guardado sigue siendo UN solo texto en cv:perfil → { texto }: lo que se escribe en la hoja es lo que va al PDF.
// La pantalla no lee nada de otras secciones: ni formación, ni proyectos, ni habilidades.
// Las 50–80 palabras (3 a 5 líneas) son una recomendación de guías de CV, no una regla: pasarse solo muestra un aviso y nunca corta ni impide guardar.
import * as C from './desarrollo-contenido.js?v=14';
import { CLAVE_PERFIL } from './desarrollo-estado.js?v=4';
import { $, campo, el } from './cv-base.js?v=5';
import { botonBorrarPaso } from './cv-borrado.js?v=8';

const MIN = 50, MAX = 80;                       // palabras recomendadas
const KS = ['q', 's', 'b'];
const NOMBRE = { q: '¿Quién eres?', s: '¿Qué sabes hacer?', b: '¿Qué buscas o qué puedes aportar?' };
const CORTO = { q: '¿Quién eres?', s: '¿Qué sabes hacer?', b: '¿Qué buscas o aportas?' };
const DESC = { q: 'Tu carrera o cargo y en qué etapa estás.', s: 'Herramientas, métodos o áreas que manejas, y dónde las aplicaste.', b: 'Lo que quieres lograr o lo que puedes dar a quien te contrata.' };
const POR = {
    q: 'Dice quién eres y en qué etapa estás. Es lo primero que se lee, y con eso la persona sabe dónde ubicarte.',
    s: 'Nombra cosas concretas que alguien pueda buscar o comprobar: herramientas, métodos, áreas. Un dato concreto pesa más que un adjetivo.',
    b: 'Cierra con lo que buscas o con lo que aportas. Así quien lee sabe para qué puesto o práctica pensarte.',
};

// Trece ejemplos, en este orden: cinco de prácticas preprofesionales, cinco de egresados (universidad, instituto) y al final tres con experiencia. Sin institución: esa va en Formación.
// Son textos de muestra: cada parte (q, s, b) se pinta de su color. No se guardan ni se copian solos al perfil de nadie.
const EJEMPLOS = [
    { q: 'Estudiante de décimo ciclo de Ingeniería de Sistemas, con formación en bases de datos y desarrollo de software.',
      s: 'Conocimientos en Python, SQL y desarrollo web con JavaScript, aplicados en dos proyectos propios: una aplicación web de inventario y un tablero de análisis de datos.',
      b: 'Busco prácticas preprofesionales en análisis de datos, donde aplicar Python y SQL y aprender del trabajo en equipo.' },
    { q: 'Estudiante de noveno ciclo de Ingeniería Industrial, con formación en gestión de operaciones y control de calidad.',
      s: 'Conocimientos en Excel avanzado, AutoCAD y análisis de procesos, aplicados en un trabajo de mejora de la distribución de un taller.',
      b: 'Busco prácticas preprofesionales en producción o logística, donde aplicar herramientas de mejora continua y aprender del trabajo en planta.' },
    { q: 'Estudiante de octavo ciclo de Contabilidad, con formación en costos, tributación y estados financieros.',
      s: 'Conocimientos en Excel, nociones de SAP y elaboración de estados financieros, aplicados en trabajos universitarios con datos de empresas reales.',
      b: 'Busco prácticas preprofesionales en el área contable, donde aplicar lo aprendido y conocer de cerca el cierre mensual.' },
    { q: 'Estudiante de décimo ciclo de Ingeniería Civil, con formación en estructuras y gestión de obras.',
      s: 'Manejo de AutoCAD, Revit y S10 para metrados y presupuestos, aplicado en el diseño de una vivienda unifamiliar como proyecto de curso.',
      b: 'Busco prácticas preprofesionales en supervisión o residencia de obra, donde aplicar lo aprendido y aprender del trabajo en campo.' },
    { q: 'Cursando el octavo ciclo de Derecho, con formación en derecho civil, laboral y procesal.',
      s: 'Conocimientos en redacción de escritos y búsqueda de jurisprudencia, aplicados en simulacros de audiencias del curso de litigación.',
      b: 'Busco prácticas preprofesionales en un estudio jurídico, donde aplicar lo aprendido y conocer el trabajo diario con expedientes.' },
    { q: 'Bachiller en Ingeniería de Sistemas, recién egresado, con prácticas en el área de operaciones de una empresa de servicios.',
      s: 'Manejo de Python, SQL y Power BI, aplicados en la automatización de reportes semanales que antes se hacían a mano.',
      b: 'Busco mi primer puesto como analista de datos, donde aportar reportes claros y confiables a un equipo de análisis.' },
    { q: 'Egresada de Administración, con prácticas en atención al cliente y gestión de pedidos en una empresa comercial.',
      s: 'Manejo de Excel, Google Workspace y un CRM básico, aplicados en el seguimiento de una cartera de clientes y en el control de pedidos pendientes.',
      b: 'Busco mi primer puesto en ventas o servicio al cliente, donde aportar orden, buen trato y seguimiento constante.' },
    { q: 'Egresada de Educación Primaria, con prácticas docentes en aulas de segundo y tercer grado.',
      s: 'Manejo de planificación de sesiones, materiales didácticos y herramientas como Google Classroom, aplicados en la enseñanza de comprensión lectora.',
      b: 'Busco mi primer puesto como docente de primaria, donde aportar sesiones ordenadas y buena comunicación con las familias.' },
    { q: 'Técnico en Electrotecnia Industrial, con formación en instalaciones eléctricas, lectura de planos y seguridad en el trabajo.',
      s: 'Conocimientos en montaje de tableros y circuitos de control, aplicados en los talleres de la carrera.',
      b: 'Busco mi primer puesto como técnico electricista en una empresa industrial, donde aplicar lo aprendido y aprender del trabajo en planta.' },
    { q: 'Técnica en Enfermería titulada, con prácticas clínicas en un centro de salud de primer nivel.',
      s: 'Conocimientos de bioseguridad, toma de signos vitales y registro de atención, aplicados durante las prácticas.',
      b: 'Busco mi primer puesto en una clínica o centro de salud, donde aportar cuidado ordenado y trabajo en equipo.' },
    { q: 'Ingeniera industrial con 3 años de experiencia en logística y control de inventarios en empresas de distribución.',
      s: 'Manejo de Excel avanzado, Power BI y mejora de procesos, aplicados en la reducción de mermas y en la organización del almacén.',
      b: 'Busco un puesto en planeamiento de la cadena de suministro, donde aportar análisis de datos y orden en la operación.' },
    { q: 'Contador público con 6 años de experiencia en auditoría financiera y en el cierre contable mensual de empresas medianas.',
      s: 'Experiencia en NIIF, conciliaciones bancarias y SAP, y en coordinar equipos de dos o tres personas durante los cierres.',
      b: 'Aporto rigor y orden al análisis de costos, y me interesa un puesto en control de gestión donde usar mi experiencia en auditoría.' },
    { q: 'Diseñador gráfico con 2 años de experiencia en material para redes sociales y piezas impresas de pequeñas empresas.',
      s: 'Manejo de Photoshop, Illustrator y Canva, aplicados en la renovación de la imagen de una marca de alimentos.',
      b: 'Busco un puesto en un equipo de marketing, donde aportar piezas coherentes con la identidad de la marca.' },
];

// El «check» de cada pregunta es una pista por palabras clave: puede equivocarse, por eso solo marca y nunca bloquea nada.
const RE_S = /conocimient|experienci|manej|dominio|herramient|especializ|desarroll|años|aplicad/i;
const RE_B = /busc|interés|interes|objetivo|aport|orient|quier|aspir|apunt/i;
const palabras = (v) => String(v || '').trim().split(/\s+/).filter(Boolean).length;
function leer(v) {
    const txt = String(v || '').trim();
    const frases = txt ? (txt.match(/[^.!?]+[.!?]*/g) || []).map((x) => x.trim()).filter(Boolean) : [];     // sin «lookbehind»: lo entienden todos los navegadores
    const r = { q: false, s: false, b: false };
    frases.forEach((f, i) => { if (i === 0 && f.length > 12) r.q = true; if (RE_S.test(f)) r.s = true; if (RE_B.test(f)) r.b = true; });
    const generica = (C.PERFIL.genericas || []).find((w) => new RegExp(`(^|[^a-záéíóúñ])${w}($|[^a-záéíóúñ])`, 'i').test(txt));
    r.gen = generica || '';
    return r;
}

export function pantallaPerfil(paso, { alHub, alAbrir }) {
    // ── la hoja: el campo guardado es el de siempre (cv:perfil → texto); se reutiliza el autoguardado de campo() ──
    const envoltorio = campo({ clave: CLAVE_PERFIL, nombre: 'texto', etiqueta: 'Tu presentación', area: true, forma: 'descripcion', placeholder: 'Empieza a escribir aquí…' });
    const area = $('textarea', envoltorio);
    area.classList.add('dpf-papel'); area.rows = 5; area.setAttribute('aria-label', 'Tu perfil profesional'); area.removeAttribute('id');

    // ── preguntas guía: una descripción abierta a la vez ──
    const desc = el('div', { class: 'dpf-desc', id: 'dpf-desc', hidden: true });
    const pills = KS.map((k) => el('button', { type: 'button', class: `dpf-pill ${k}`, 'data-k': k, 'aria-expanded': 'false', 'aria-controls': 'dpf-desc' },
        el('span', { class: 'dpf-pt', text: CORTO[k] }), el('i', { class: 'dpf-chev', 'aria-hidden': 'true' })));
    pills.forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.k, abierto = b.getAttribute('aria-expanded') === 'true';
        pills.forEach((x) => x.setAttribute('aria-expanded', 'false'));
        if (abierto) { desc.hidden = true; return; }
        b.setAttribute('aria-expanded', 'true'); desc.hidden = false; desc.className = `dpf-desc ${k}`;
        desc.replaceChildren(el('b', { text: NOMBRE[k] }), DESC[k]);
    }));

    // ── regla de palabras, contador y pista de palabras genéricas ──
    const marca = el('i', { style: 'left:0%' });
    const regla = el('div', { class: 'dpf-regla', 'aria-hidden': 'true' }, marca);
    const marcas = el('div', { class: 'dpf-marcas', 'aria-hidden': 'true' },
        ...[0, 50, 80, 100].map((n) => el('span', { style: `left:${n}%`, text: String(n) })));
    const leyenda = el('div', { class: 'dpf-leyenda' }, el('span', { class: 'g', text: `Lo recomendable: de ${MIN} a ${MAX} palabras (3 a 5 líneas)` }), el('span', { class: 'o', text: 'Va largo' }));
    const cuenta = el('div', { class: 'dpf-cuenta', 'aria-live': 'polite' });
    const lectura = el('div', { class: 'dpf-lectura', 'aria-live': 'polite' });

    const ajustar = () => { area.style.height = 'auto'; area.style.height = Math.max(140, area.scrollHeight) + 'px'; };
    function pintar() {
        const n = palabras(area.value), r = leer(area.value);
        marca.style.left = Math.min(n, 100) + '%';
        pills.forEach((p) => p.classList.toggle('ok', !!r[p.dataset.k]));
        if (!n) { cuenta.className = 'dpf-cuenta'; cuenta.textContent = ''; }
        else if (n > MAX) { cuenta.className = 'dpf-cuenta largo'; cuenta.textContent = `${n} palabras. Va largo: conviene acortarlo para que se lea de un vistazo.`; }
        else if (n >= MIN) { cuenta.className = 'dpf-cuenta ok'; cuenta.textContent = `${n} palabras · dentro de lo recomendable`; }
        else { cuenta.className = 'dpf-cuenta'; cuenta.textContent = `${n} palabras`; }
        lectura.replaceChildren(...(r.gen ? [el('span', { class: 'dpf-pista', text: `«${r.gen}»: ¿qué hiciste que lo demuestre?` })] : []));
    }
    area.addEventListener('input', () => { ajustar(); pintar(); });

    const hoja = el('div', { class: 'dpf-hoja' },
        el('div', { class: 'dpf-cab', 'aria-hidden': 'true' }, el('span', { class: 'l' }), el('span', { class: 's' })),
        el('div', { class: 'dpf-et', text: 'Perfil profesional' }), area);

    // ── ejemplo: uno a la vez, en el orden de EJEMPLOS ──
    let idx = 0;
    const cajaEj = el('div', {});
    function pintarEjemplo() {
        const e = EJEMPLOS[idx];
        const por = el('p', { class: 'dpf-por', hidden: true });
        const tip = el('p', { class: 'dpf-ayuda', text: 'Toca cada color para ver por qué esa parte está ahí.' });
        const segs = KS.map((k) => el('button', { type: 'button', class: `dpf-seg h-${k}`, 'data-k': k, 'aria-pressed': 'false', text: e[k] }));
        segs.forEach((sg) => sg.addEventListener('click', () => {
            const k = sg.dataset.k, ya = sg.getAttribute('aria-pressed') === 'true';
            segs.forEach((x) => x.setAttribute('aria-pressed', 'false'));
            if (ya) { por.hidden = true; tip.hidden = false; return; }
            sg.setAttribute('aria-pressed', 'true'); por.hidden = false; por.className = `dpf-por ${k}`; por.textContent = `${NOMBRE[k]} ${POR[k]}`; tip.hidden = true;
        }));
        const otro = el('button', { type: 'button', class: 'dpf-btn', text: 'Ver otro ejemplo', onclick: () => { idx = (idx + 1) % EJEMPLOS.length; pintarEjemplo(); $('.dpf-btn', cajaEj).focus({ preventScroll: true }); } });
        cajaEj.replaceChildren(
            el('div', { class: 'dpf-ejlineas' }, ...segs),
            el('p', { class: 'dpf-ayuda dpf-npal', text: `${palabras(KS.map((k) => e[k]).join(' '))} palabras` }),
            por, tip,
            el('div', { class: 'dpf-acc' }, otro, el('span', { class: 'dpf-cont', 'aria-label': `Ejemplo ${idx + 1} de ${EJEMPLOS.length}`, text: `${idx + 1} de ${EJEMPLOS.length}` })));
    }
    pintarEjemplo();
    const hojaEj = el('div', { class: 'dpf-hoja dpf-hoja-ej' },
        el('div', { class: 'dpf-cab', 'aria-hidden': 'true' }, el('span', { class: 'l' }), el('span', { class: 's' })),
        el('div', { class: 'dpf-et', text: 'Perfil profesional' }), cajaEj);

    // ── armado ──
    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => alAbrir(sig.id) }));
    nav.append(botonBorrarPaso(paso, nav));
    const izquierda = el('div', {}, el('div', { class: 'dpf-pills' }, ...pills), desc, hoja, regla, marcas, leyenda, cuenta, lectura,
        el('small', { class: 'dpf-ayuda', text: 'Las líneas cambian con el ancho de la hoja del PDF: guíate por las palabras.' }));
    const derecha = el('div', {}, el('h3', { class: 'dpf-h3', text: 'Ejemplo' }), hojaEj,
        el('p', { class: 'dpf-aviso', text: 'Es un ejemplo de cómo se reparten las partes, no una plantilla: escribe con tus palabras. Si postulas a una oferta, usa también sus palabras, siempre que sean ciertas.' }));
    const raiz = el('div', { class: 'dpf-pantalla', 'data-pinta': '' }, volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }),
        el('p', { class: 'dpp-sub', text: 'Es lo primero que lee quien recluta. Contesta estas tres preguntas en tres o cuatro líneas, con tus palabras.' }),
        el('div', { class: 'dpf-dos' }, izquierda, derecha), nav);
    raiz._pintar = () => { ajustar(); pintar(); };       // lo llama sincronizarCampos cuando llega un cambio de otro dispositivo
    pintar();
    requestAnimationFrame(ajustar);                       // ya con la pantalla en la página, para medir la altura del texto
    addEventListener('resize', ajustar);
    return raiz;
}
