// js/entrevista-simula.js — «Ensaya tus respuestas» (antes «Practica con preguntas»): pantalla del alumno. La página sigue llamándose entrevista-simula.html.
//
// Una sola sección: elegir cómo ensayar (Sorpréndeme, Primera práctica o Elijo yo), ensayar en orden libre y revisar tu respuesta. NADA te saca de aquí.
// Reglas (acordadas el 5 dic 2026):
//   · Se puede ensayar en cualquier orden: las notitas de arriba son botones. En «Sorpréndeme» muestran «?» hasta que las abres.
//   · La práctica se registra SOLO al pulsar «Terminé mi respuesta». La repregunta y la revisión se registran al salir de esa pregunta, y solo si las usaste.
//   · No se guarda ningún texto de la respuesta: lo escrito vive en la memoria de esta pantalla y desaparece al salir.
//   · No hay resumen final con análisis: SIGA no analiza lo que dices o escribes. Solo hay un cierre breve.
// Toda la lógica de «qué preguntas le tocan a quién» vive en entrevista-simula-nucleo.js (sin pantalla, probada aparte).
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, obtenerCatalogo } from './entrevista-contenido.js?v=1';
import { abrirDatosEntrevista, repreguntasDe, criteriosDe, MAX_TEXTO } from './entrevista-practica.js?v=1';
import { disponibles, catalogoEfectivo, carrerasDeFamilia, limpiarArea, armarSesion, armarGrupo, TAM_SESION } from './entrevista-simula-nucleo.js?v=1';

const $ = (s) => document.querySelector(s);
const ui = { banco: null, catalogo: null, datos: null, area: { familia: '', carrera: '' }, editaArea: false, sinIdeas: false, tablero: false, cat: null, grupo: null, vistas: new Set(), ses: null };
const NARANJA = '#EA580C';
const LS_MODO = 'siga_entrevista_modo';   // misma preferencia que usaba «Aprende»: 'voz' | 'escrita'
let reloj = null;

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
const caja = (titulo, color, ...hijos) => el('section', { class: 'ens-caja', style: `--c:${color}` }, titulo ? el('h3', { text: titulo }) : null, ...hijos);
const nuevoId = () => Math.random().toString(36).slice(2, 10);
const arriba = () => { const a = $('#siApp'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'start' }); };
function avisar(texto) { const a = $('#eaAviso'); a.textContent = texto; a.hidden = false; }
const fmt = (sg) => String(Math.floor(sg / 60)).padStart(2, '0') + ':' + String(sg % 60).padStart(2, '0');
const parar = () => { if (reloj) { clearInterval(reloj); reloj = null; } };
function leerModo() { try { return localStorage.getItem(LS_MODO) === 'escrita' ? 'escrita' : 'voz'; } catch { return 'voz'; } }
function guardarModo(m) { try { localStorage.setItem(LS_MODO, m); } catch { /* sin almacenamiento: solo en pantalla */ } }
function leerEnVoz(texto) { try { const u = new SpeechSynthesisUtterance(texto); u.lang = 'es-PE'; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch { /* sin voz en este navegador */ } }
const lista = (xs) => (Array.isArray(xs) && xs.length ? el('ul', {}, xs.map((x) => el('li', { text: String(x) }))) : null);
const onda = () => el('div', { class: 'ens-onda', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'), el('i'), el('i'));

// ---------- Notas adhesivas: tamaño según el texto, colores fuertes y suaves, pin o cinta ----------
const SUAVES = [['#9AD7FF', '#6FBDF5'], ['#FFB8CC', '#FF93B3'], ['#FFF27F', '#FFE34F'], ['#BDF58F', '#92E866'], ['#D8BCFF', '#BC92FF'], ['#FFC785', '#FFA652'], ['#A2EDE2', '#74DED1']];
const FUERTES = [['#FF7AA8', '#FF4D88'], ['#4DA3FF', '#2F80ED'], ['#FFD43B', '#FFB800'], ['#5EDB6B', '#2FBF4A'], ['#B17CFF', '#8E4DFF'], ['#FF9A4D', '#FF7A1A'], ['#30D5C8', '#12B5A8']];
const PINES = ['#E53935', '#1E88E5', '#43A047', '#F9A825', '#8E24AA'];
const GIROS = [-2.6, 1.8, -1, 2.8, -1.8, 1.1, -3];
const DESNIVEL = [0, 12, 4, 18, 8];
const FORMAS = ['pin', 'cinta', 'pliegue', 'cintaclara', 'pin', 'pliegue'];
const RADIOS = ['3px 3px 3px 14px', '10px 3px 12px 3px', '2px 16px 2px 16px', '6px 6px 26px 6px'];
function notaPregunta(p, i, etiqueta) {
    const qi = Math.max(0, ui.banco.preguntas.findIndex((x) => x.id === p.id)) + i;
    const col = (qi % 2 === 0 ? FUERTES : SUAVES)[(qi * 3 + 2) % 7];
    const L = p.pregunta.length;
    const w = L < 36 ? 170 + (qi % 3) * 14 : L < 62 ? 215 + (qi % 4) * 12 : 270 + (qi % 3) * 14;
    const corta = L < 36;
    const b = el('button', { type: 'button', class: `ens-nota ens-f-${FORMAS[(qi * 5 + 3) % 6]}`,
        style: `--p1:${col[0]};--p2:${col[1]};--pin:${PINES[(qi * 2 + 1) % 5]};--g:${GIROS[qi % 7]}deg;--w:${w}px;--d:${DESNIVEL[(qi * 2) % 5]}px;--r:${RADIOS[qi % 4]};font-size:${corta ? 14 : 15}px` },
        p.pregunta, etiqueta ? el('small', { text: etiqueta }) : null, el('span', { class: 'ens-go', text: corta ? 'Ensayar ›' : 'Ensayar esta pregunta ›' }));
    b.addEventListener('click', () => empezar('Una pregunta', [p], false));
    return b;
}

// ---------- Inicio ----------
function nombreArea() {
    const fam = ui.catalogo.familias.find((f) => f.id === ui.area.familia);
    const car = ui.area.carrera ? ui.catalogo.carreras.find((c) => c.id === ui.area.carrera) : null;
    return car ? car.nombre : fam ? fam.nombre : 'solo preguntas generales';
}
function panelArea() {
    const msg = el('span', { class: 'ea-msg', role: 'status', id: 'siMsg' });
    const selFam = el('select', { id: 'siFamilia', class: 'ea-select' }, el('option', { value: '', text: 'Sin elegir (solo preguntas generales)' }), ui.catalogo.familias.map((f) => el('option', { value: f.id, text: f.nombre })));
    selFam.value = ui.area.familia;
    const carreras = ui.area.familia ? carrerasDeFamilia(ui.catalogo, ui.area.familia) : [];
    const selCar = el('select', { id: 'siCarrera', class: 'ea-select', disabled: !ui.area.familia || !carreras.length },
        el('option', { value: '', text: carreras.length || !ui.area.familia ? 'Sin elegir una carrera' : 'Aún no hay carreras en este campo' }), carreras.map((c) => el('option', { value: c.id, text: c.nombre })));
    selCar.value = ui.area.carrera;
    const guardar = (area) => {
        const r = ui.datos.guardarArea(area);
        ui.area = r.area; ui.grupo = null; ui.vistas.clear(); ui.cat = null;
        pintarInicio();
        const m = $('#siMsg'); if (m) m.textContent = r.ok ? 'Guardado en tu cuenta.' : 'No se pudo guardar. Inténtalo de nuevo.';
    };
    selFam.addEventListener('change', () => guardar({ familia: selFam.value, carrera: '' }));
    selCar.addEventListener('change', () => guardar({ familia: ui.area.familia, carrera: selCar.value }));
    const listo = el('button', { type: 'button', class: 'ens-btn', text: 'Listo' });
    listo.addEventListener('click', () => { ui.editaArea = false; pintarInicio(); });
    return el('div', { class: 'ens-areaedit' },
        el('p', { class: 'ens-peq', text: 'Tu campo profesional (y, si quieres, tu carrera) solo decide qué preguntas técnicas te pueden salir. Puedes cambiarlo cuando quieras.' }),
        el('div', { class: 'ea-idea' }, el('label', { for: 'siFamilia', text: 'Campo profesional' }), selFam),
        el('div', { class: 'ea-idea' }, el('label', { for: 'siCarrera', text: 'Carrera (opcional)' }), selCar), el('div', { class: 'ens-fila' }, listo, msg));
}
const hayIdeas = () => ui.banco.preguntas.some((p) => ui.datos.leerIdeas(p.id).length > 0);

// replaceChildren escribe «null» si recibe null: se filtran los huecos antes de montar la pantalla.
function montar(...nodos) { $('#siApp').replaceChildren(...nodos.filter((n) => n != null && n !== false)); }

function pintarInicio() {
    parar(); ui.ses = null;
    document.body.classList.remove('ens-en-sesion');
    const d = disponibles(ui.banco.preguntas, ui.area, ui.catalogo);
    if (!ui.grupo) ui.grupo = armarGrupo(d, (id) => ui.datos.leerPractica(id), { vistas: ui.vistas });
    const nSor = Math.min(TAM_SESION, ui.grupo.length), nPri = Math.min(TAM_SESION, d.generales.length);
    const area = el('button', { type: 'button', class: 'ens-area', 'aria-expanded': String(ui.editaArea) }, 'Tu área: ', el('b', { text: nombreArea() }), ' ✎');
    area.addEventListener('click', () => { ui.editaArea = !ui.editaArea; pintarInicio(); });
    const modo = (color, icono, titulo, texto, pie, onClick, off) => {
        const b = el('button', { type: 'button', class: 'ens-modo', style: `--c:${color}`, disabled: off },
            el('span', { class: 'ens-ic', 'aria-hidden': 'true', text: icono }), el('h3', { text: titulo }), el('p', { text: texto }), el('span', { class: 'ens-tag', text: pie }));
        b.addEventListener('click', onClick);
        return b;
    };
    const modos = el('div', { class: 'ens-modos' },
        modo('#EA580C', '🎲', 'Sorpréndeme', 'Cinco preguntas, sin saber cuáles te tocan. Entran primero las que aún no ensayaste.', `${nSor} ${nSor === 1 ? 'pregunta' : 'preguntas'} · Empezar →`, () => empezarSorpresa(d), nSor < 1),
        modo('#7A1CFF', '🌱', 'Primera práctica', 'Cinco preguntas muy habituales, una por tema, para empezar con calma.', `${nPri} ${nPri === 1 ? 'pregunta' : 'preguntas'} · Empezar →`, () => empezar('Primera práctica', armarSesion('primera', d), false), nPri < 1),
        modo('#2F63D6', '📌', 'Elijo yo', 'Mira todas las preguntas en el tablero y ensaya la que quieras.', ui.tablero ? 'Ocultar el tablero ↑' : 'Ver el tablero ↓', () => { ui.tablero = !ui.tablero; pintarInicio(); if (ui.tablero) { const t = $('#ensTablero'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, false));
    const sin = el('input', { type: 'checkbox', id: 'siSinIdeas' }); sin.checked = ui.sinIdeas;
    sin.addEventListener('change', () => { ui.sinIdeas = sin.checked; });
    montar(area, ui.editaArea ? panelArea() : null, modos,
        hayIdeas() ? el('div', { class: 'ens-sinideas' }, el('div', { class: 'ens-fila' }, sin, el('label', { for: 'siSinIdeas', text: 'Ensayar sin mirar mis ideas clave' })), el('p', { class: 'ens-peq', text: 'Tus ideas clave son las que guardas en «Aprende a responder». Si marcas esto, no se te muestran, como en una entrevista real.' })) : null,
        ui.tablero ? tablero(d) : null);
}

function tablero(d) {
    const grupos = [];
    if (d.tecnicas.length) grupos.push({ id: 'area', nombre: 'De tu área', color: NARANJA, notas: d.tecnicas.map((t) => ({ p: t.pregunta, etq: t.etiqueta })) });
    ui.banco.categorias.forEach((c) => { const ps = d.generales.filter((p) => p.categoria === c.id); if (ps.length) grupos.push({ id: c.id, nombre: c.nombre, color: c.color || NARANJA, notas: ps.map((p) => ({ p, etq: '' })) }); });
    if (!grupos.length) return null;
    if (!grupos.some((g) => g.id === ui.cat)) ui.cat = grupos[0].id;
    const actual = grupos.find((g) => g.id === ui.cat);
    const chips = grupos.map((g) => {
        const on = g.id === ui.cat;
        const b = el('button', { type: 'button', class: `ens-chip${on ? ' ens-on' : ''}`, style: `--c:${g.color}`, 'aria-pressed': String(on), text: g.nombre });
        b.addEventListener('click', () => { ui.cat = g.id; pintarInicio(); });
        return b;
    });
    return el('section', { class: 'ens-tablero', id: 'ensTablero' }, el('h2', { text: 'Elige una nota' }), el('div', { class: 'ens-chips' }, chips),
        el('div', { class: 'ens-corcho' }, actual.notas.map((n, i) => notaPregunta(n.p, i, n.etq))));
}

// ---------- Sesión ----------
function empezarSorpresa(d) {
    const preguntas = armarSesion('sorprendeme', d, { grupo: ui.grupo });
    if (!preguntas.length) return;
    ui.grupo.forEach((g) => ui.vistas.add(g.pregunta.id));   // lo ya mostrado pasa al final en la próxima ronda
    ui.grupo = null;
    empezar('Sorpréndeme', preguntas, true);
}
function empezar(nombre, preguntas, sorpresa) {
    if (!preguntas.length) return;
    ui.ses = { nombre, preguntas, sorpresa, i: 0, vis: new Set([0]), r: new Map() };
    document.body.classList.add('ens-en-sesion');
    pintarSesion();
}
function ronda(k) {
    const s = ui.ses;
    if (!s.r.has(k)) {
        const p = s.preguntas[k];
        s.r.set(k, { ids: { practica: nuevoId(), autorrev: nuevoId(), rep: nuevoId() }, paso: 'pre', t0: 0, seg: 0, modo: leerModo(), texto: '', practicada: false,
            rep: 'idle', repTxt: '', repReg: false, marcas: {}, autorReg: false, ejemplo: 0, ejemploAbierto: false, repetir: !!ui.datos.leerPractica(p.id).quieroRepasarla });
    }
    return s.r.get(k);
}
const hecha = (k) => ui.ses.r.has(k) && ui.ses.r.get(k).practicada;
const hechas = () => ui.ses.preguntas.filter((_, k) => hecha(k)).length;

function registrar(preguntaId, id, tipo, datos) {
    let r; try { r = ui.datos.registrar(preguntaId, { id, tipo, datos }); } catch (e) { console.error(e); r = { ok: false }; }
    return !!(r && r.ok);
}
// Al salir de una pregunta: la repregunta y la revisión se registran solo si las usaste (una sola vez cada una).
function cerrarPregunta(k) {
    const s = ui.ses; if (!s || !s.r.has(k)) return;
    const r = s.r.get(k), p = s.preguntas[k];
    if (!r.practicada) return;
    if (!r.repReg && (r.rep === 'listo' || r.rep === 'salt')) r.repReg = registrar(p.id, r.ids.rep, r.rep === 'listo' ? 'repregunta_respondida' : 'repregunta_saltada', {});
    const marcadas = Object.values(r.marcas).filter(Boolean).length;
    if (!r.autorReg && marcadas) r.autorReg = registrar(p.id, r.ids.autorrev, 'autorrevision', { criterios: marcadas });
}
function ir(k) {
    cerrarPregunta(ui.ses.i); parar();
    const r = ui.ses.r.get(ui.ses.i); if (r && r.paso === 'resp') { r.paso = 'pre'; r.texto = ''; }
    ui.ses.i = k; ui.ses.vis.add(k); pintarSesion(); arriba();
}

function barra() {
    const s = ui.ses, n = hechas();
    const minis = s.preguntas.map((p, k) => {
        const ok = hecha(k), oculta = s.sorpresa && !s.vis.has(k) && !ok;
        const col = SUAVES[(k * 3 + 1) % 7];
        const b = el('button', { type: 'button', class: `ens-mini${k === s.i ? ' ens-act' : ok ? ' ens-ok' : ''}`, style: `--p1:${col[0]};--g:${GIROS[k % 7]}deg`,
            title: oculta ? 'Pregunta sorpresa: toca para descubrirla' : p.pregunta, 'aria-label': oculta ? `Pregunta ${k + 1}, sorpresa` : `Pregunta ${k + 1}: ${p.pregunta}`, 'aria-current': k === s.i ? 'step' : null, text: ok ? '✓' : oculta ? '?' : String(k + 1) });
        b.addEventListener('click', () => { if (k !== s.i) ir(k); });
        return b;
    });
    const salir = el('button', { type: 'button', class: 'ens-btn', text: '✕ Salir del ensayo' });
    salir.addEventListener('click', () => { cerrarPregunta(s.i); pintarInicio(); arriba(); });
    const fin = n ? el('button', { type: 'button', class: 'ens-btn ens-ll', text: 'Terminar ensayo' }) : null;
    if (fin) fin.addEventListener('click', () => { cerrarPregunta(s.i); pintarCierre(); });
    return el('div', { class: 'ens-barra' }, salir, el('div', { class: 'ens-prog' }, minis),
        el('b', { class: 'ens-cuenta', text: `${s.nombre}${s.preguntas.length > 1 ? ` · ${n} de ${s.preguntas.length} ensayadas` : ''}` }), fin);
}

function pintarSesion() {
    parar();
    if (!ui.ses) { pintarInicio(); return; }
    if (ronda(ui.ses.i).paso === 'post') pintarDespues(); else pintarRespuesta();
}

function notaGrande(p) {
    const col = SUAVES[(ui.ses.i * 3 + 1) % 7];
    const cat = p.tipo === 'tecnica' ? 'Pregunta de tu área' : ((ui.banco.categorias.find((c) => c.id === p.categoria) || {}).nombre || '');
    return el('div', { class: 'ens-gran', style: `--p1:${col[0]};--p2:${col[1]};--pin:${PINES[(ui.ses.i * 2 + 1) % 5]}` }, el('h2', { text: p.pregunta }), el('div', { class: 'ens-et', text: cat }));
}
function panelIdeas(p) {
    if (ui.sinIdeas) return caja('Tus ideas clave', '#0F9D73', el('p', { text: 'Están ocultas para este ensayo, como pediste.' }));
    const ideas = ui.datos.leerIdeas(p.id);
    return caja('Tus ideas clave', '#0F9D73', ideas.length
        ? el('ul', {}, ideas.map((i) => el('li', {}, el('b', { text: i.t }), i.d ? ' — ' + i.d : '')))
        : el('p', { text: 'Aún no guardaste ideas clave para esta pregunta. Puedes ensayar igual.' }),
        ideas.length ? el('p', { class: 'ens-peq', text: 'Las guardaste en «Aprende a responder». Solo tú las ves.' }) : null);
}

function pintarRespuesta() {
    const s = ui.ses, p = s.preguntas[s.i], r = ronda(s.i), empezo = r.paso === 'resp';
    const escribe = r.modo === 'escrita';
    const aviso = el('div', { role: 'status' });
    const toggle = el('div', { class: 'ens-toggle', role: 'group', 'aria-label': 'Cómo quieres ensayar' });
    [['voz', '🎤 Hablando'], ['escrita', '✍️ Escribiendo']].forEach(([m, t]) => {
        const b = el('button', { type: 'button', class: r.modo === m ? 'ens-on' : '', 'aria-pressed': String(r.modo === m), text: t });
        b.addEventListener('click', () => { r.modo = m; guardarModo(m); pintarSesion(); });
        toggle.append(b);
    });
    let zona = null, mesa, pista = null;
    if (!empezo) {
        const emp = el('button', { type: 'button', class: 'ens-btn ens-ll', text: 'Empezar a responder' });
        emp.addEventListener('click', () => { r.paso = 'resp'; r.t0 = Date.now(); pintarSesion(); });
        const leer = 'speechSynthesis' in window ? el('button', { type: 'button', class: 'ens-btn', text: '🔊 Que me la lean' }) : null;
        if (leer) leer.addEventListener('click', () => leerEnVoz(p.pregunta));
        mesa = el('div', { class: 'ens-mesa' }, toggle, emp, leer);
        pista = el('p', { class: 'ens-peq', text: 'Léela con calma. Cuando estés listo, el cronómetro arranca al pulsar el botón.' });
    } else {
        const cron = el('p', { class: 'ens-cron', role: 'timer', 'aria-label': 'Tiempo de tu respuesta', text: fmt(Math.floor((Date.now() - r.t0) / 1000)) });
        reloj = setInterval(() => { if (!cron.isConnected) { parar(); return; } cron.textContent = fmt(Math.floor((Date.now() - r.t0) / 1000)); }, 1000);
        let entrada;
        if (escribe) {
            const ta = el('textarea', { id: 'ensTexto', class: 'ens-texto', rows: '8', maxlength: String(MAX_TEXTO), placeholder: 'Escribe tu respuesta como la dirías en la entrevista', 'aria-label': 'Tu respuesta' });
            ta.value = r.texto; ta.addEventListener('input', () => { r.texto = ta.value; });
            entrada = ta;
        } else entrada = el('div', { class: 'ens-voz' }, onda(), el('span', { text: 'Responde en voz alta. SIGA no te graba.' }));
        const fin = el('button', { type: 'button', class: 'ens-btn ens-ll', text: 'Terminé mi respuesta' });
        fin.addEventListener('click', () => {
            if (escribe && !r.texto.trim()) { aviso.replaceChildren(el('p', { class: 'ens-error', role: 'alert', text: 'Escribe tu respuesta antes de terminar, o cambia a «Hablando».' })); return; }
            fin.disabled = true;
            if (!r.practicada && !registrar(p.id, r.ids.practica, 'practica', { contexto: 'sesion' })) { fin.disabled = false; aviso.replaceChildren(el('p', { class: 'ens-error', role: 'alert', text: 'No se pudo registrar. Inténtalo de nuevo: no se duplicará.' })); return; }
            r.practicada = true; r.seg = Math.floor((Date.now() - r.t0) / 1000); r.paso = 'post'; pintarSesion(); arriba();
        });
        mesa = el('div', { class: 'ens-mesa' }, toggle, cron);
        zona = el('div', {}, entrada, el('div', { class: 'ens-fila' }, fin), aviso);
    }
    montar(barra(), el('div', { class: 'ens-escena' },
        el('div', {}, el('div', { class: 'ens-bloque' }, el('div', { class: 'ens-arriba' }, notaGrande(p), mesa), zona, el('div', { class: 'ens-pie' }, pista, el('p', { class: 'ens-peq', text: 'Es un ensayo: lo que digas o escribas no se guarda ni se envía a ningún lado.' })))),
        el('div', {}, panelIdeas(p), caja('Si te repreguntan…', '#7A1CFF', el('p', { text: repreguntasDe(p.ficha).length ? 'Después de responder te mostraré una repregunta para que practiques cómo adaptarte.' : 'Esta pregunta no trae repregunta; después podrás revisar tu respuesta.' })))));
}

function pintarDespues() {
    const s = ui.ses, p = s.preguntas[s.i], r = ronda(s.i), f = p.ficha || {};
    const rep = repreguntasDe(f)[0] || null;
    const repintar = () => pintarSesion();
    // Ejemplo orientativo (plegado)
    let ejemplo = null;
    const ej = Array.isArray(f.ejemplos) && f.ejemplos.length ? f.ejemplos[r.ejemplo % f.ejemplos.length] : (f.ejemplo && f.ejemplo.texto ? f.ejemplo : null);
    if (ej || lista(f.errores)) {
        const cuerpo = [];
        if (ej) {
            cuerpo.push(el('div', { class: 'ens-cita' }, el('b', { class: 'ens-pf', text: ej.perfil || 'Ejemplo' }), '«' + ej.texto + '»'));
            if (lista(ej.aprendizaje)) cuerpo.push(el('p', { class: 'ens-sub', text: 'Qué puedes rescatar' }), lista(ej.aprendizaje));
            if (typeof ej.alternativa === 'string' && ej.alternativa.trim()) cuerpo.push(el('p', { class: 'ens-sub', text: 'Otra forma de plantearlo' }), el('p', { text: ej.alternativa }));
            if (Array.isArray(f.ejemplos) && f.ejemplos.length > 1) { const otro = el('button', { type: 'button', class: 'ens-btn ens-sm', text: 'Ver otro ejemplo' }); otro.addEventListener('click', () => { r.ejemplo += 1; repintar(); }); cuerpo.push(otro); }
        }
        if (lista(f.errores)) cuerpo.push(el('p', { class: 'ens-sub', text: 'Errores frecuentes' }), lista(f.errores));
        const det = el('details', { open: r.ejemploAbierto || null }, el('summary', { text: 'Ver una respuesta orientativa (ficticia)' }), ...cuerpo);
        det.addEventListener('toggle', () => { r.ejemploAbierto = det.open; });
        ejemplo = caja('Compárala con un ejemplo', '#7A1CFF', el('p', { class: 'ens-peq', text: 'Los datos son inventados: sirve para ver la forma, no para copiarla.' }), det);
    }
    // Repregunta (de verdad: se responde aquí o se salta)
    let cajaRep = null;
    if (rep) {
        if (r.rep === 'salt') {
            const ret = el('button', { type: 'button', class: 'ens-btn ens-sm', text: 'Retomar' }); ret.addEventListener('click', () => { r.rep = 'idle'; repintar(); });
            cajaRep = el('div', { class: 'ens-linea' }, 'Repregunta saltada ', ret);
        } else if (r.rep === 'listo') cajaRep = caja('Repregunta respondida ✓', '#0F9D73', el('p', { text: 'Bien hecho: responder sobre la marcha es justo lo que pasa en una entrevista.' }));
        else if (r.rep === 'resp') {
            const escribe = r.modo === 'escrita', aviso = el('div', { role: 'status' });
            let entrada;
            if (escribe) { entrada = el('textarea', { class: 'ens-texto', rows: '4', maxlength: String(MAX_TEXTO), placeholder: 'Escribe tu respuesta a la repregunta', 'aria-label': 'Tu respuesta a la repregunta' }); entrada.value = r.repTxt; entrada.addEventListener('input', () => { r.repTxt = entrada.value; }); }
            else entrada = el('div', { class: 'ens-voz' }, onda(), el('span', { text: 'Respóndela en voz alta.' }));
            const fin = el('button', { type: 'button', class: 'ens-btn ens-ll ens-sm', text: 'Terminé la repregunta' });
            fin.addEventListener('click', () => { if (escribe && !r.repTxt.trim()) { aviso.replaceChildren(el('p', { class: 'ens-error', role: 'alert', text: 'Escribe tu respuesta, o pulsa «Mejor la salto».' })); return; } r.rep = 'listo'; r.repTxt = ''; repintar(); });
            const sal = el('button', { type: 'button', class: 'ens-btn ens-sm', text: 'Mejor la salto' }); sal.addEventListener('click', () => { r.rep = 'salt'; r.repTxt = ''; repintar(); });
            cajaRep = caja('Repregunta', NARANJA, el('p', { class: 'ens-pq', text: '«' + rep.texto + '»' }), entrada, el('div', { class: 'ens-fila' }, fin, sal), aviso);
        } else {
            const resp = el('button', { type: 'button', class: 'ens-btn ens-ll ens-sm', text: 'Responderla' }); resp.addEventListener('click', () => { r.rep = 'resp'; repintar(); });
            const sal = el('button', { type: 'button', class: 'ens-btn ens-sm', text: 'Saltar' }); sal.addEventListener('click', () => { r.rep = 'salt'; repintar(); });
            cajaRep = caja('Una repregunta para adaptarte', NARANJA, el('p', { class: 'ens-pq', text: '«' + rep.texto + '»' }), el('p', { class: 'ens-peq', text: 'En una entrevista real casi siempre te piden profundizar. ¿La intentas?' }), el('div', { class: 'ens-fila' }, resp, sal));
        }
    }
    // Revisa tu respuesta (los criterios de la ficha; dos opciones, sin notas)
    const criterios = criteriosDe(f);
    let revision = null;
    if (criterios.length) {
        const OPS = ['Lo hice', 'Quiero reforzarlo'];
        const filas = criterios.map((texto, k) => el('div', { class: 'ens-crit', role: 'group', 'aria-label': texto }, el('p', { text: texto }),
            el('div', { class: 'ens-ops' }, OPS.map((o) => {
                const b = el('button', { type: 'button', class: `ens-op${o === OPS[1] ? ' ens-ref' : ''}${r.marcas[k] === o ? ' ens-on' : ''}`, 'aria-pressed': String(r.marcas[k] === o), text: o });
                b.addEventListener('click', () => { r.marcas[k] = r.marcas[k] === o ? null : o; repintar(); });
                return b;
            }))));
        let pista = null;
        if (Object.values(r.marcas).includes('Quiero reforzarlo')) {
            const est = f.estructura && ui.banco.estructuras ? ui.banco.estructuras[f.estructura] : null;
            if (est && Array.isArray(est.pasos)) pista = el('div', { class: 'ens-tip' }, el('b', { text: '💡 Una estructura que ayuda' + (est.nombre ? ': ' + est.nombre : '') }), el('ul', {}, est.pasos.map((x) => el('li', { text: typeof x === 'string' ? x : (x.titulo || x.texto || '') }))));
            else if (lista(f.errores)) pista = el('div', { class: 'ens-tip' }, el('b', { text: '💡 Errores frecuentes que conviene evitar' }), lista(f.errores));
        }
        revision = caja('Revisa tu respuesta', '#2F63D6', el('p', { class: 'ens-peq', text: 'Marca solo lo que quieras. Es tu percepción: no hay notas, y una buena respuesta puede no incluir todos los puntos.' }), ...filas, pista);
    }
    const repasar = el('input', { type: 'checkbox', id: 'ensRepasar' }); repasar.checked = r.repetir;
    const avisoRep = el('p', { class: 'ens-peq', role: 'status' });
    repasar.addEventListener('change', () => {
        const ok = registrar(p.id, nuevoId(), 'repasar', { valor: repasar.checked });
        if (ok) { r.repetir = repasar.checked; avisoRep.textContent = repasar.checked ? 'Anotada: saldrá primero en tus próximas sesiones.' : 'Quitada de tu lista de repaso.'; }
        else { repasar.checked = !repasar.checked; avisoRep.textContent = 'No se pudo guardar este cambio.'; }
    });
    const faltan = s.preguntas.some((_, k) => k !== s.i && !hecha(k));
    const sig = el('button', { type: 'button', class: 'ens-btn ens-ll', text: faltan ? 'Siguiente pregunta ›' : 'Terminar ensayo ›' });
    sig.addEventListener('click', () => {
        if (!faltan) { cerrarPregunta(s.i); pintarCierre(); return; }
        let nx = s.preguntas.findIndex((_, k) => k > s.i && !hecha(k));
        if (nx < 0) nx = s.preguntas.findIndex((_, k) => !hecha(k));
        ir(nx);
    });
    const escrito = r.modo === 'escrita' && r.texto.trim() ? el('details', { class: 'ens-escrito' }, el('summary', { text: 'Tu respuesta escrita (solo está en esta pantalla)' }), el('div', { class: 'ens-texto-ver', text: r.texto })) : null;
    montar(barra(),
        el('div', { class: 'ens-hecho' }, el('div', { class: 'ens-ck', 'aria-hidden': 'true', text: '✓' }), el('div', {}, el('b', { text: '¡Respuesta lista!' }),
            el('div', { class: 'ens-peq', text: `Respondiste en ${fmt(r.seg)} ${r.modo === 'voz' ? 'hablando' : 'escribiendo'}. Quedó registrado que ensayaste; nada más.` }))),
        el('div', { class: 'ens-post' }, el('div', {}, ejemplo, cajaRep, escrito), el('div', {}, revision,
            el('div', { class: 'ens-fila' }, repasar, el('label', { for: 'ensRepasar', text: '⭐ Quiero repasarla otra vez' })), avisoRep)),
        el('div', { class: 'ens-fila ens-sigfila' }, sig));
}

function pintarCierre() {
    parar();
    const s = ui.ses, n = hechas(), faltan = s.preguntas.some((_, k) => !hecha(k));
    const seguir = faltan ? el('button', { type: 'button', class: 'ens-btn ens-ll', text: 'Seguir con las demás' }) : null;
    if (seguir) seguir.addEventListener('click', () => ir(s.preguntas.findIndex((_, k) => !hecha(k))));
    const otra = el('button', { type: 'button', class: `ens-btn${faltan ? '' : ' ens-ll'}`, text: 'Ensayar otra vez' });
    otra.addEventListener('click', () => { pintarInicio(); arriba(); });
    const fin = el('button', { type: 'button', class: 'ens-btn', text: 'Terminar' });
    fin.addEventListener('click', () => { pintarInicio(); arriba(); });
    montar(caja(null, '#0F9D73', el('h2', { class: 'ens-fin', text: n ? '¡Listo!' : 'Ensayo terminado' }),
        el('p', { class: 'ens-pq', text: n ? `Ensayaste ${n} ${n > 1 ? 'preguntas' : 'pregunta'}. Cada ensayo te acerca más a la entrevista real.` : 'No ensayaste ninguna pregunta esta vez. Cuando quieras, vuelve a intentarlo.' }),
        el('div', { class: 'ens-fila' }, seguir, otra, fin)));
    arriba();
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    const [banco, catalogo] = await Promise.all([obtenerBanco(), obtenerCatalogo()]);
    ui.banco = banco;
    ui.catalogo = catalogoEfectivo(banco.preguntas, catalogo);
    ui.datos = abrirDatosEntrevista(SigaEstado, avisar);
    ui.area = ui.datos.leerArea();
    // Un área guardada que ya no existe en el catálogo (familia o carrera retirada) se descarta en pantalla, sin borrar nada.
    if (ui.area.familia && !ui.catalogo.familias.some((f) => f.id === ui.area.familia)) ui.area = limpiarArea({});
    if (ui.area.carrera && !carrerasDeFamilia(ui.catalogo, ui.area.familia).some((c) => c.id === ui.area.carrera)) ui.area = { familia: ui.area.familia, carrera: '' };
    pintarInicio();
}
iniciar();
