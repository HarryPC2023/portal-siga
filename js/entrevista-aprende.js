// js/entrevista-aprende.js — «Aprende a responder»: el reloj de una entrevista de 30 minutos (izquierda) y la ficha de la pregunta (derecha).
//
// Tocar un trozo del reloj abre directo la ficha de su primera pregunta; si el momento tiene varias, aparecen números para cambiar.
// Cambiar de pregunta NO cambia de pantalla ni llena el historial: se usa history.replaceState, así «atrás» te saca de la sección.
// El contenido llega SOLO por obtenerBanco() (Supabase, con copia local). Lo que escribe el alumno (ideas clave) va como texto a SigaEstado.
// Esta pantalla es independiente: no enlaza a otras secciones. No hay IA ni se inventa experiencia: los ejemplos son ficticios y orientativos.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, obtenerCatalogo, validarBanco } from './entrevista-contenido.js?v=1';
import { listaAprende, catalogoEfectivo, carrerasDeFamilia } from './entrevista-simula-nucleo.js?v=1';
import { MAX_IDEAS, MAX_TITULO } from './entrevista-estado.js?v=2';
import { abrirDatosEntrevista } from './entrevista-practica.js?v=1';

const NIVELES = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };
const esTec = (p) => !!p && p.tipo === 'tecnica';
const $ = (s) => document.querySelector(s);
const VACIO = '…';   // marca de un hueco que se dejó en blanco entre dos llenos: así cada idea conserva su lugar al volver

// Los 5 momentos de una entrevista de 30 minutos. Las preguntas que no estén aquí se ubican por su categoría (y las técnicas van en el 3).
const MOMENTOS = [
    { id: 1, nombre: 'Apertura', t: '0–3 min', min: 3, color: '#8B5CF6', ids: ['cuentame-sobre-ti'] },
    { id: 2, nombre: 'Por qué tú y por qué aquí', t: '3–10 min', min: 7, color: '#F97316', ids: ['interes-oportunidad', 'conocimiento-organizacion', 'por-que-elegirte'] },
    { id: 3, nombre: 'Lo que sabes hacer', t: '10–18 min', min: 8, color: '#2563EB', ids: ['fortalezas', 'debilidad-que-trabajas', 'organizar-pendientes', 'tarea-que-no-sabes'] },
    { id: 4, nombre: 'Tus experiencias', t: '18–26 min', min: 8, color: '#DC2626', ids: ['proyecto-orgulloso', 'trabajo-en-equipo', 'error-o-algo-que-fallo'] },
    { id: 5, nombre: 'Cierre', t: '26–30 min', min: 4, color: '#0891B2', ids: ['cinco-anos', 'preguntas-para-nosotros', 'disponibilidad', 'expectativas-salariales'] },
];
const MOMENTO_DE_CATEGORIA = { presentacion: 1, motivacion: 2, 'propuesta-de-valor': 2, autoconocimiento: 3, conductuales: 3, experiencias: 4, 'proyeccion-y-cierre': 5, condiciones: 5 };

// Frase con huecos de cada estructura: {} es un hueco y el arreglo trae lo que se sugiere poner en cada uno.
const FRASES = {
    'presente-pasado-futuro': ['Hoy {}. Antes, {}. Ahora busco {}.', ['qué estudias o haces', 'una experiencia relevante', 'qué buscas y por qué']],
    'interes-conexion-aporte': ['Me interesa {}. Se conecta con {}. Podría aportar {}.', ['algo concreto que te atrae', 'lo que sabes o quieres aprender', 'qué aportarías y aprenderías']],
    'valor-evidencia-aporte': ['Sé {}. Lo he aplicado en {}. Aquí lo usaría para {}.', ['lo que sabes hacer', 'dónde lo aplicaste', 'qué harías con eso']],
    'fortaleza-evidencia-uso': ['Una fortaleza mía es {}. Se notó cuando {}. Aquí me serviría para {}.', ['tu cualidad principal', 'una situación real', 'cómo te serviría']],
    'debilidad-accion-avance': ['Algo que me cuesta es {}. Para mejorarlo, {}. Ya noté que {}.', ['algo real que te cuesta', 'qué haces para mejorarlo', 'qué cambió']],
    star: ['La situación era {}. Me tocaba {}. Yo {}. Resultado: {}.', ['el contexto', 'lo que te tocaba', 'lo que hiciste tú', 'lo que pasó y aprendiste']],
    'metodo-ejemplo-ajuste': ['Organizo mis pendientes así: {}. Por ejemplo, cuando {}. Si algo cambia, {}.', ['cómo priorizas', 'una situación real', 'cómo ajustas']],
    'investigue-atrajo-conexion': ['Me enteré de que {}. Lo que más me llamó la atención fue {}. Eso se conecta con {}.', ['algo básico y confiable', 'un detalle que te llamó la atención', 'cómo se conecta contigo']],
    'error-aprendizaje': ['La situación era {}. Lo que ocurrió y mi parte fue {}. Lo afronté {}. Aprendí {}.', ['el contexto', 'qué pasó y tu parte', 'cómo lo afrontaste', 'qué aprendiste']],
    'reconocer-ayuda-avance': ['Diría con honestidad {}. Buscaría ayuda en {}. Iría avanzando y {}.', ['que aún no sabes hacerlo', 'a quién o dónde acudirías', 'cómo mostrarías avances']],
    'corto-aprendizaje-direccion': ['Primero quiero {}. Me gustaría desarrollar {}. Y crecer hacia {}.', ['qué lograr o aprender primero', 'qué habilidades desarrollar', 'hacia dónde crecer']],
    'tipos-de-pregunta': ['Me gustaría conocer {}. También {}. Y saber {}.', ['equipo y trabajo diario', 'aprendizaje y crecimiento', 'proceso y siguientes pasos']],
    'criterio-disponibilidad': ['Mi horario real es {}. Puedo ofrecer {}. Podría conversar {}.', ['tu horario real', 'lo que puedes ofrecer', 'lo que conversarías']],
    'criterio-expectativas': ['El puesto es {}. Me guié por {}. Considero {}. Comunicaría o preguntaría {}.', ['el puesto concreto', 'referencias que investigaste', 'tu caso y condiciones', 'tu expectativa o tu pregunta']],
};
// Para las preguntas técnicas (de tu área) y para cualquier estructura nueva que aún no tenga frase propia.
const FRASE_TECNICA = ['Primero haría {}. Usaría o pediría {}. Y comunicaría lo que no sé {}.', ['qué harías primero', 'qué datos usarías', 'cómo comunicas lo que no sabes']];
const FRASE_GENERICA = ['Mi primera idea es {}. También {}. Y {}.', ['lo más importante que quieres decir', 'algo real que lo respalda', 'cómo lo cierras']];

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'style') n.setAttribute('style', v);
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}

// m = momento abierto; sel = pregunta abierta; borradores = lo escrito sin guardar (por pregunta); lee = pregunta cuya frase «de corrido» se muestra
const ui = { banco: null, catalogo: null, tecnicas: [], todasTec: [], datos: null, m: 1, sel: null, tab: 'Entender', borradores: new Map(), ejemplo: 0, ayuda: false, msg: '', lee: null, panelArea: false, areaTmp: null };

const pregunta = (id) => ui.banco.preguntas.find((p) => p.id === id) || ui.tecnicas.find((p) => p.id === id);
const momento = (id) => MOMENTOS.find((m) => m.id === id);
function momentoDe(p) {
    if (esTec(p)) return 3;
    const fijo = MOMENTOS.find((m) => m.ids.includes(p.id));
    return fijo ? fijo.id : (MOMENTO_DE_CATEGORIA[p.categoria] || 3);
}
// Preguntas de un momento, en el orden del reloj; las que llegan nuevas del banco van al final de su momento y las técnicas, al final del 3.
function preguntasDe(mid) {
    const m = momento(mid);
    const todas = [...ui.banco.preguntas, ...ui.tecnicas];
    const fijas = m.ids.map((id) => todas.find((p) => p.id === id)).filter(Boolean);
    const extra = todas.filter((p) => momentoDe(p) === mid && !fijas.includes(p));
    return [...fijas, ...extra];
}
const norm = (t) => String(t || '').trim();
const titulo = (p) => String(p).split(':')[0];
const fraseDe = (p) => (esTec(p) ? FRASE_TECNICA : (FRASES[p.ficha.estructura] || FRASE_GENERICA));
function avisar(texto) { const a = $('#eaAviso'); a.textContent = texto; a.hidden = false; }

// Lo escrito en cada hueco: primero el borrador y, si no hay, lo guardado en tu cuenta.
function valores(p) {
    if (ui.borradores.has(p.id)) return ui.borradores.get(p.id);
    return ui.datos.leerIdeas(p.id).map((i) => (i.t === VACIO ? '' : i.t));
}
const llenos = (p) => ui.datos.leerIdeas(p.id).length;

// ───────── área profesional ─────────
function nombreArea() {
    const a = ui.datos.leerArea();
    const f = ui.catalogo.familias.find((x) => x.id === a.familia);
    const c = a.carrera ? ui.catalogo.carreras.find((x) => x.id === a.carrera) : null;
    return { hay: !!a.familia, texto: f ? (c ? `${f.nombre} · ${c.nombre}` : f.nombre) : a.familia };
}
function pintarArea() {
    const { hay, texto } = nombreArea();
    const cambiar = el('button', { type: 'button', text: hay ? 'Cambiar' : 'Elegir mi área' });
    cambiar.addEventListener('click', () => { ui.panelArea = !ui.panelArea; ui.areaTmp = { ...ui.datos.leerArea() }; pintarArea(); });
    const pastilla = el('span', { class: 'ea-area-pastilla', style: hay ? null : 'border-color:#1E2530' },
        'Mi área profesional: ', hay ? el('b', { text: texto }) : el('b', { text: 'sin elegir' }), hay ? null : ' · solo preguntas generales', cambiar);
    const partes = [pastilla];
    if (ui.panelArea) {
        const tmp = ui.areaTmp || { familia: '', carrera: '' };
        const selFam = el('select', { id: 'eaFam', class: 'ea-select' }, el('option', { value: '', text: 'Sin elegir (solo preguntas generales)' }),
            ui.catalogo.familias.map((f) => el('option', { value: f.id, text: f.nombre })));
        selFam.value = tmp.familia;
        const carreras = tmp.familia ? carrerasDeFamilia(ui.catalogo, tmp.familia) : [];
        const selCar = el('select', { id: 'eaCar', class: 'ea-select', disabled: !tmp.familia || !carreras.length },
            el('option', { value: '', text: carreras.length || !tmp.familia ? 'Sin elegir una carrera' : 'Aún no hay carreras en este campo' }),
            carreras.map((c) => el('option', { value: c.id, text: c.nombre })));
        selCar.value = tmp.carrera;
        selFam.addEventListener('change', () => { ui.areaTmp = { familia: selFam.value, carrera: '' }; pintarArea(); });
        selCar.addEventListener('change', () => { ui.areaTmp = { familia: tmp.familia, carrera: selCar.value }; });
        const ok = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: '--c:#EA580C', text: 'Guardar mi área' });
        ok.addEventListener('click', () => guardarArea({ familia: selFam.value, carrera: selCar.value }));
        const no = el('button', { type: 'button', class: 'ea-enlace', text: 'No encuentro mi carrera' });
        no.addEventListener('click', () => avisar('«No encuentro mi carrera» se está construyendo y estará lista pronto.'));
        partes.push(el('div', { class: 'ea-area-panel' },
            el('label', { for: 'eaFam', text: 'Campo profesional' }), selFam,
            el('label', { for: 'eaCar' }, 'Carrera ', el('span', { style: 'font-weight:400', text: '(opcional)' })), selCar,
            el('div', { class: 'ea-fila' }, ok, no)));
    }
    $('#eaArea').replaceChildren(...partes);
}
function guardarArea(area) {
    const r = ui.datos.guardarArea(area);
    if (!r.ok) { avisar('No se pudo guardar tu área. Inténtalo de nuevo.'); return; }
    ui.panelArea = false;
    ui.tecnicas = listaAprende([...ui.banco.preguntas, ...ui.todasTec], r.area, ui.catalogo).tecnicas;
    // Si estabas en una pregunta de tu área que ya no corresponde, vuelves a la primera de su momento.
    if (ui.sel && !pregunta(ui.sel)) { ui.sel = (preguntasDe(ui.m)[0] || {}).id; ui.tab = 'Entender'; }
    pintarArea(); pintarReloj(); pintarFicha();
}

// ───────── reloj ─────────
function arco(a0, a1, r) {
    const pt = (a) => [170 + r * Math.cos(a * Math.PI / 180), 170 + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = pt(a0); const [x1, y1] = pt(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${(a1 - a0) > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
// El nombre del momento va en el centro, en hasta 2 renglones.
function centro(m) {
    const L = [''];
    m.nombre.split(' ').forEach((t) => { if ((L[L.length - 1] + ' ' + t).trim().length > 17 && L[L.length - 1]) L.push(t); else L[L.length - 1] = (L[L.length - 1] + ' ' + t).trim(); });
    return L.slice(0, 2).map((t, i) => `<text x="170" y="${204 + i * 15}" text-anchor="middle" font-size="12" fill="${m.color}" font-weight="600">${t}</text>`).join('');
}
// Todo lo que entra al SVG son constantes de este archivo (nombres, números, colores): nada que venga de la persona.
function relojSvg() {
    let ang = -90; let seg = ''; let lab = '';
    MOMENTOS.forEach((m) => {
        const d = 360 * m.min / 30; const a0 = ang + 1.2; const a1 = ang + d - 1.2; const mid = ang + d / 2; const on = m.id === ui.m;
        seg += `<path class="seg${on ? ' sel' : ''}" data-m="${m.id}" tabindex="0" role="button" aria-label="${m.nombre}, ${m.t}" d="${arco(a0, a1, 118)}" stroke="${m.color}" stroke-width="${on ? 68 : 52}"/>`;
        const bx = 170 + 118 * Math.cos(mid * Math.PI / 180); const by = 170 + 118 * Math.sin(mid * Math.PI / 180);
        lab += `<g pointer-events="none"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="13" fill="#fff"/><text x="${bx.toFixed(1)}" y="${(by + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="${m.color}">${m.id}</text></g>`;
        const sa = ang * Math.PI / 180;
        lab += `<text pointer-events="none" x="${(170 + 158 * Math.cos(sa)).toFixed(1)}" y="${(170 + 158 * Math.sin(sa) + 4).toFixed(1)}" text-anchor="middle" font-size="11" fill="#2F3A4D">${m.t.split('–')[0]}</text>`;
        ang += d;
    });
    return `<svg viewBox="0 0 340 340" role="group" aria-label="Reloj de la entrevista">${seg}${lab}
        <text x="170" y="152" text-anchor="middle" font-size="13" fill="#2F3A4D">Entrevista de</text><text x="170" y="182" text-anchor="middle" font-size="30" font-weight="700" fill="#1E2530">30 min</text>${centro(momento(ui.m))}</svg>`;
}
function pintarReloj() {
    $('#eaReloj').innerHTML = relojSvg() + '<p class="ea-reloj-nota">Toca un trozo del reloj</p>';
}
function abrirMomento(mid) {
    const p = preguntasDe(mid)[0];
    if (p) abrir(p.id);
}

// ───────── ficha ─────────
const caja = (titulo2, ...hijos) => el('section', { class: 'ea-caja' }, el('h3', { text: titulo2 }), ...hijos);

function chips(m, qs) {
    if (qs.length < 2) return null;
    return el('div', { class: 'ea-chips', id: 'eaChips', style: `--c:${m.color}` }, el('span', { text: 'Preguntas de este momento:' }), qs.map((q, n) => {
        const b = el('button', { type: 'button', class: 'ea-chip', style: `--c:${m.color}`, 'aria-pressed': String(q.id === ui.sel), title: q.pregunta, text: `${n + 1}${llenos(q) ? ' ✓' : ''}` });
        b.addEventListener('click', () => abrir(q.id));
        return b;
    }));
}
function pintarChips() {
    const viejo = $('#eaChips');
    if (!viejo || !pregunta(ui.sel)) return;
    const nuevo = chips(momento(ui.m), preguntasDe(ui.m));
    if (nuevo) viejo.replaceWith(nuevo);
}

function pintarFicha() {
    const p = pregunta(ui.sel);
    const cont = $('#eaFicha');
    if (!p) { cont.replaceChildren(el('p', { text: 'Toca un momento del reloj para ver sus preguntas.' })); return; }
    const m = momento(ui.m);
    const f = p.ficha;
    const tabs = el('div', { class: 'ea-tabs', role: 'tablist', 'aria-label': 'Secciones de la pregunta' }, ['Entender', 'Mis ideas'].map((t) => {
        const b = el('button', { type: 'button', role: 'tab', class: 'ea-tab', 'aria-selected': String(ui.tab === t), text: t });
        b.addEventListener('click', () => { ui.tab = t; ui.ayuda = false; ui.msg = ''; ui.lee = null; pintarFicha(); });
        return b;
    }));
    const cuerpo = ui.tab === 'Entender' ? (esTec(p) ? cuerpoEntenderTecnico(f) : cuerpoEntender(p, m, f)) : cuerpoIdeas(p, m, f);
    cont.replaceChildren(el('div', { class: 'ea-mom', style: `--c:${m.color}` },
        el('span', { class: 'ea-mom-pild', text: `${m.nombre.toUpperCase()} · ${m.t.toUpperCase()}` }),
        chips(m, preguntasDe(ui.m)),
        el('h2', { class: 'ea-titulo', text: p.pregunta }),
        (p.variantes || []).length ? el('p', { class: 'ea-vars', text: 'También pueden preguntarlo así: ' + p.variantes.join(' · ') }) : null,
        tabs, el('div', { class: 'ea-cuerpo', role: 'tabpanel' }, cuerpo)));
}

function cuerpoEntender(p, m, f) {
    const est = ui.banco.estructuras[f.estructura] || { nombre: 'Orientación', pasos: [] };
    return el('div', {},
        caja('¿Qué busca quien entrevista?', el('p', { text: f.intencion })),
        (f.informacion || []).length ? caja('Tu información',
            el('p', { text: 'Antes de armar tu respuesta, piensa qué datos reales tuyos podrías usar:' }),
            el('ul', {}, f.informacion.map((i) => el('li', { text: i })))) : null,
        el('div', { class: 'ea-dos' },
            caja('Orientación: ' + est.nombre, el('ol', {}, (est.pasos || []).map((s) => el('li', { text: s }))), f.nota ? el('p', { class: 'ea-nota', style: '--c:#0B9A6A', text: f.nota }) : null),
            caja('Preguntas para pensar', el('ul', {}, (f.preguntasGuia || []).map((g) => el('li', { text: g }))))),
        f.busqueda ? cajaBusqueda(m, f.busqueda) : null,
        f.recursos && f.recursos.length ? cajaRecursos(f.recursos) : null);
}

// Ficha de una pregunta técnica (ficha ligera): qué evalúa, qué incluye una buena respuesta y el error más frecuente.
// Son orientaciones para ordenar tus ideas, no un guion ni requisitos: así lo dice la propia pantalla.
function cuerpoEntenderTecnico(f) {
    const errores = Array.isArray(f.errores) ? f.errores : [];
    return el('div', {},
        NIVELES[f.nivel] ? el('p', { class: 'ea-nota', style: '--c:#0B9A6A', text: 'Nivel: ' + NIVELES[f.nivel] }) : null,
        caja('¿Qué evalúa quien entrevista?', el('p', { text: f.intencion })),
        caja('Una buena respuesta incluye',
            el('ul', {}, (f.puntos || []).map((x) => el('li', { text: x }))),
            el('p', { class: 'ea-nota', style: '--c:#0B9A6A', text: 'No tiene que incluirlo todo ni decirse con estas palabras: son puntos para ordenar tus ideas, no un guion.' })),
        errores.length ? caja(errores.length > 1 ? 'Errores frecuentes' : 'Error frecuente', el('ul', {}, errores.map((x) => el('li', { text: x })))) : null);
}

// Búsquedas listas para copiar. SIGA no da el resultado: enseña cómo conseguirlo.
function cajaBusqueda(m, b) {
    const lista = el('ul', { class: 'ea-busq' }, (b.ejemplos || []).map((q) => {
        const btn = el('button', { type: 'button', class: 'ea-btn ea-copiar', style: `--c:${m.color}`, text: 'Copiar' });
        btn.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(q); btn.textContent = 'Copiado'; }
            catch { btn.textContent = 'Selecciónala y cópiala'; }
            setTimeout(() => { btn.textContent = 'Copiar'; }, 1800);
        });
        return el('li', {}, el('code', { text: q }), btn);
    }));
    return caja('Cómo buscar una referencia',
        el('p', { text: b.intro || 'Prueba con búsquedas como estas y adáptalas a tu puesto:' }),
        lista,
        (b.pasos || []).length ? el('p', { class: 'ea-sub', text: 'Después' }) : null,
        (b.pasos || []).length ? el('ol', {}, b.pasos.map((s) => el('li', { text: s }))) : null);
}

// Enlaces oficiales (validados como https de gob.pe en entrevista-contenido.js). Se abren en pestaña nueva.
function cajaRecursos(lista) {
    return caja('Dónde consultarlo',
        el('ul', {}, lista.map((r) => el('li', {},
            el('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', text: r.texto }),
            r.descripcion ? ' — ' + r.descripcion : null))),
        el('p', { class: 'ea-nota', style: '--c:#0B9A6A', text: 'SIGA no mantiene ni interpreta esta información: consúltala directamente en cada fuente.' }));
}

// ───────── mis ideas: frase con huecos ─────────
function ajusta(inp) { inp.style.width = Math.max(14, (inp.value || inp.placeholder).length + 2) + 'ch'; }
function leerFrase(p, cajaFrase) {
    const v = [...cajaFrase.querySelectorAll('input')].map((i) => i.value);
    ui.borradores.set(p.id, v);
    return v;
}
function armarFrase(p, m) {
    const [tpl, ph] = fraseDe(p);
    const partes = tpl.split('{}');
    const v = valores(p);
    const pasos = esTec(p) ? [] : ((ui.banco.estructuras[p.ficha.estructura] || {}).pasos || []);
    const cajaFrase = el('div', { class: 'ea-frase', style: `--c:${m.color}` });
    partes.forEach((t, k) => {
        cajaFrase.append(document.createTextNode(t));
        if (k < partes.length - 1) {
            const inp = el('input', { type: 'text', maxlength: MAX_TITULO, placeholder: ph[k] || '', 'aria-label': pasos[k] ? titulo(pasos[k]) : `Hueco ${k + 1}` });
            inp.value = v[k] || '';
            ajusta(inp);
            inp.addEventListener('input', () => { leerFrase(p, cajaFrase); ajusta(inp); ui.msg = ''; const mm = $('#eaMsg'); if (mm) mm.textContent = 'Sin guardar.'; });
            cajaFrase.append(el('span', { class: 'ea-nh', text: String(k + 1) }), inp);
        }
    });
    return cajaFrase;
}
function textoCorrido(p) {
    const partes = fraseDe(p)[0].split('{}');
    const v = valores(p);
    return partes.map((t, k) => t + (k < partes.length - 1 ? (norm(v[k]) || '…') : '')).join('');
}

function cuerpoIdeas(p, m, f) {
    const ejemplos = f.ejemplos || (f.ejemplo ? [f.ejemplo] : []);   // las generales traen varios; las técnicas, uno (opcional)
    const guia = (f.ideasGuia || []).map((g) => g.pregunta).filter(Boolean);
    const est = ui.banco.estructuras[f.estructura];
    const frase = armarFrase(p, m);
    const msg = el('span', { class: 'ea-msg', id: 'eaMsg', role: 'status', text: ui.msg });
    const contLee = el('div');
    const contEjemplo = el('div');
    const contAyuda = el('div');

    function pintarAyuda() {
        if (!ui.ayuda) { contAyuda.replaceChildren(); return; }
        const pasos = est ? est.pasos : [];
        const gs = f.preguntasGuia || [];
        const ph = fraseDe(p)[1];
        contAyuda.replaceChildren(el('div', { class: 'ea-ayuda' }, el('b', { text: 'Qué va en cada hueco' }),
            el('ol', {}, ph.map((s, k) => el('li', {}, el('b', { text: (pasos[k] ? titulo(pasos[k]) : `Hueco ${k + 1}`) + ': ' }), gs[k] || s)))));
    }
    function pintarLee() {
        if (ui.lee !== p.id) { contLee.replaceChildren(); return; }
        contLee.replaceChildren(el('div', { class: 'ea-lee', style: `--c:${m.color}` }, el('b', { text: 'ASÍ SUENA TU RESPUESTA DE CORRIDO' }), textoCorrido(p), el('br'),
            el('small', { text: 'Léela en voz alta una vez. Si algo suena raro, cámbialo hasta que suene a ti.' })));
    }
    function pintarEjemplo() {
        if (!ejemplos.length) return;
        if (!llenos(p)) {
            contEjemplo.replaceChildren(el('div', { class: 'ea-bloqueo', text: 'Guarda al menos una idea clave y se desbloquea un ejemplo orientativo. Así lo usas para comparar, no para copiar.' }));
            return;
        }
        const e = ejemplos[ui.ejemplo % ejemplos.length];
        const otro = el('button', { type: 'button', class: 'ea-enlace', text: 'Ver otro ejemplo' });
        otro.addEventListener('click', () => { ui.ejemplo += 1; pintarEjemplo(); });
        contEjemplo.replaceChildren(el('div', { class: 'ea-ejemplo' },
            el('b', { text: 'EJEMPLO ORIENTATIVO · ' + String(e.perfil || '').toUpperCase() }),
            el('p', { text: e.texto }),
            el('small', { text: 'Ejemplo ficticio de otra carrera: los datos y resultados son inventados y no son metas ni resultados esperables. Sirve para ver la forma, no el contenido: tu respuesta debe salir de tu experiencia real.' }),
            Array.isArray(e.aprendizaje) && e.aprendizaje.length ? el('div', {}, el('p', { class: 'ea-sub', text: 'Qué aprender de este ejemplo' }), el('ul', {}, e.aprendizaje.map((x) => el('li', { text: x })))) : null,
            typeof e.alternativa === 'string' && e.alternativa.trim() ? el('div', {}, el('p', { class: 'ea-sub', text: 'Otra forma de plantearlo' }), el('p', { text: e.alternativa })) : null,
            ejemplos.length > 1 ? el('div', { class: 'ea-fila' }, otro) : null));
    }

    const ayudaBtn = el('button', { type: 'button', class: 'ea-enlace', text: 'No sé qué poner' });
    ayudaBtn.addEventListener('click', () => { ui.ayuda = !ui.ayuda; pintarAyuda(); });
    const guardar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${m.color}`, text: 'Guardar mis ideas' });
    guardar.addEventListener('click', () => {
        const v = leerFrase(p, frase).map(norm);
        const ultimo = v.reduce((u, t, k) => (t ? k : u), -1);
        if (ultimo < 0) { msg.textContent = 'Escribe al menos una idea.'; ui.lee = null; pintarLee(); return; }
        const ideas = v.slice(0, Math.min(ultimo + 1, MAX_IDEAS)).map((t) => ({ t: t || VACIO, d: '' }));
        const r = ui.datos.guardarIdeas(p.id, ideas);
        if (!r.ok) { msg.textContent = 'No se pudo guardar. Inténtalo de nuevo.'; return; }
        ui.borradores.delete(p.id);
        ui.lee = p.id; msg.textContent = 'Guardado.'; ui.msg = 'Guardado.';
        pintarLee(); pintarEjemplo(); pintarChips();
    });

    pintarAyuda(); pintarLee(); pintarEjemplo();
    return el('div', {},
        el('div', { class: 'ea-caja', style: 'margin-bottom:10px' },
            el('h3', { text: 'Arma tu frase' }),
            el('p', { style: 'font-size:14px', text: 'Completa cada hueco con tus palabras, breve. Es tu idea clave, no un guion para leer.' }),
            guia.length ? el('div', { class: 'ea-consejo' }, el('b', { text: '💡 Consejo:' }), ' antes de completar los huecos, respóndete estas preguntas:', el('ul', {}, guia.map((g) => el('li', { text: g })))) : null,
            frase,
            el('div', { class: 'ea-fila', style: 'margin-top:8px' }, ayudaBtn),
            contAyuda,
            el('div', { class: 'ea-fila' }, guardar, msg)),
        contLee,
        ejemplos.length ? contEjemplo : null);
}

// ───────── navegación ─────────
// Cambiar de pregunta: no cambia de pantalla y no añade historial (replaceState).
function abrir(id, tab) {
    const p = pregunta(id);
    if (!p) return;
    ui.sel = id; ui.m = momentoDe(p); ui.tab = tab || 'Entender'; ui.ejemplo = 0; ui.ayuda = false; ui.msg = ''; ui.lee = null;
    history.replaceState(null, '', '#' + id);
    pintarReloj(); pintarFicha();
}

function activarReloj() {
    const r = $('#eaReloj');
    r.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-m]'); if (t) abrirMomento(+t.dataset.m); });
    r.addEventListener('keydown', (e) => {
        const t = e.target;
        if ((e.key === 'Enter' || e.key === ' ') && t && t.dataset && t.dataset.m) {
            e.preventDefault(); abrirMomento(+t.dataset.m);
            const otra = document.querySelector(`#eaReloj [data-m="${t.dataset.m}"]`); if (otra) otra.focus();
        }
    });
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    const [banco, catalogoCrudo] = await Promise.all([obtenerBanco(), obtenerCatalogo()]);
    ui.banco = banco;
    const todas = banco.preguntas;
    ui.todasTec = todas.filter(esTec);
    ui.banco.preguntas = todas.filter((p) => !esTec(p));
    const problemas = validarBanco(ui.banco);
    if (problemas.length) console.warn('Banco de entrevista con problemas:', problemas);
    ui.catalogo = catalogoEfectivo(todas, catalogoCrudo);
    ui.datos = abrirDatosEntrevista(SigaEstado, avisar);   // con cola local y conciliación: la práctica no se pierde ni se duplica
    // Técnicas de tu área (la que elegiste) y, si llegas con el enlace de otra, también esa: ningún enlace lleva a otra pregunta.
    ui.tecnicas = listaAprende(todas, ui.datos.leerArea(), ui.catalogo, decodeURIComponent(location.hash.slice(1))).tecnicas;
    ui.datos.alCambiar(() => pintarChips());
    activarReloj();
    window.addEventListener('hashchange', () => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (id === ui.sel) return;
        if (!pregunta(id)) { const t = ui.todasTec.find((x) => x.id === id); if (t) ui.tecnicas.push(t); }
        if (pregunta(id)) abrir(id);
    });
    pintarArea();
    const inicial = decodeURIComponent(location.hash.slice(1));
    abrir(pregunta(inicial) ? inicial : (preguntasDe(1)[0] || ui.banco.preguntas[0]).id);
}

iniciar();
