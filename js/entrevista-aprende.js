// js/entrevista-aprende.js — «Aprende a responder»: una sola pantalla con lista de preguntas (izquierda) y ficha en pestañas (derecha).
//
// Cambiar de pregunta NO cambia de pantalla ni llena el historial: se usa history.replaceState, así «atrás» te saca de la sección.
// El contenido llega SOLO por obtenerBanco() (hoy JS, luego Supabase). Lo que escribe el alumno (ideas clave) va como texto a SigaEstado.
// No hay IA ni se inventa experiencia: los ejemplos son ficticios y orientativos.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco, obtenerCatalogo, validarBanco } from './entrevista-contenido.js?v=1';
import { listaAprende, catalogoEfectivo } from './entrevista-simula-nucleo.js?v=1';
import { MAX_IDEAS, MAX_TITULO, MAX_DETALLE } from './entrevista-estado.js?v=1';
import { crearPiezaPractica, abrirDatosEntrevista, repreguntasDe } from './entrevista-practica.js?v=1';
import { historiasParaPregunta, preguntaAdmiteHistoria, nombreCompetencia } from './entrevista-historias-nucleo.js?v=1';

const LS_OCULTAR = 'siga_entrevista_ocultar_ideas';
const PESTANAS = ['Entender', 'Mis ideas', 'Practicar'];
// Las técnicas de tu área (las que ves en Simula) viven en un grupo propio arriba de la lista.
const CAT_TEC = { id: 'tecnica', nombre: 'De tu área', color: '#EA580C' };
const NIVELES = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };
const esTec = (p) => !!p && p.tipo === 'tecnica';
const $ = (s) => document.querySelector(s);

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

// sel = id de la pregunta abierta; abiertas = categorías desplegadas; borradores = ideas escritas sin guardar (por pregunta)
const ui = { piezas: new Map(), enPractica: new Set(), banco: null, tecnicas: [], todasTec: [], datos: null, sel: null, tab: 'Entender', vista: 'preguntas', q: '', abiertas: new Set(), borradores: new Map(), ejemplo: 0, listaAbierta: false };

function leerOcultar() { try { return localStorage.getItem(LS_OCULTAR) === '1'; } catch { return false; } }
function guardarOcultar(v) { try { localStorage.setItem(LS_OCULTAR, v ? '1' : '0'); } catch { /* sin almacenamiento: queda solo en pantalla */ } }
const categoria = (id) => ui.banco.categorias.find((c) => c.id === id) || { nombre: '', color: '#7A1CFF' };
const pregunta = (id) => ui.banco.preguntas.find((p) => p.id === id) || ui.tecnicas.find((p) => p.id === id);
const catDe = (p) => (esTec(p) ? CAT_TEC : categoria(p.categoria));
const categoriasVisibles = () => (ui.tecnicas.length ? [CAT_TEC, ...ui.banco.categorias] : ui.banco.categorias);
const enGrupo = (c) => (c.id === CAT_TEC.id ? ui.tecnicas : ui.banco.preguntas.filter((p) => p.categoria === c.id));
// Si llegas con el enlace de una técnica que no es de tu área, se agrega a la lista para que se abra esa y no otra.
function asegurar(id) {
    if (!pregunta(id)) { const t = ui.todasTec.find((x) => x.id === id); if (t) ui.tecnicas.push(t); }
    return pregunta(id);
}
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function avisar(texto) { const a = $('#eaAviso'); a.textContent = texto; a.hidden = false; }

// ───────── lista izquierda ─────────
function preguntasVisibles() {
    const q = norm(ui.q.trim());
    return [...ui.tecnicas, ...ui.banco.preguntas].filter((p) => !q || norm(p.pregunta + ' ' + (p.variantes || []).join(' ')).includes(q));
}

function pintarLista() {
    const res = ui.datos.resumen();
    const vis = preguntasVisibles();
    const buscando = !!ui.q.trim();
    const buscador = el('input', { type: 'search', class: 'ea-buscar', placeholder: 'Buscar pregunta', 'aria-label': 'Buscar pregunta', value: ui.q });
    buscador.addEventListener('input', () => { ui.q = buscador.value; pintarLista(); const b = $('.ea-buscar'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); });
    const grupos = categoriasVisibles().map((c) => {
        const qs = vis.filter((p) => enGrupo(c).includes(p));
        const total = enGrupo(c).length;
        if (buscando && !qs.length) return null;
        const abierta = buscando || ui.abiertas.has(c.id);
        const cab = el('button', { type: 'button', class: 'ea-cat-cab', style: `--c:${c.color}`, 'aria-expanded': String(abierta), disabled: !total },
            el('span', {}, el('i', { class: 'ea-flecha', text: abierta ? '▾' : '▸' }), c.nombre), el('span', { class: 'ea-cant', text: total ? String(total) : 'pronto' }));
        cab.addEventListener('click', () => { if (ui.abiertas.has(c.id)) ui.abiertas.delete(c.id); else ui.abiertas.add(c.id); pintarLista(); });
        const items = abierta ? qs.map((p) => {
            const b = el('button', { type: 'button', class: `ea-q${p.id === ui.sel ? ' ea-q-sel' : ''}`, style: `--c:${c.color}`, 'aria-current': p.id === ui.sel ? 'true' : null },
                el('span', { class: `ea-punto${res.get(p.id) ? ' ea-punto-ok' : ''}`, 'aria-hidden': 'true' }),
                el('span', { text: p.pregunta }),
                el('span', { class: 'ea-sr', text: res.get(p.id) ? ' (con ideas guardadas)' : ' (sin empezar)' }));
            b.addEventListener('click', () => abrir(p.id));
            return b;
        }) : [];
        return el('div', { class: 'ea-cat' }, cab, ...items);
    }).filter(Boolean);
    $('#eaLista').replaceChildren(buscador, ...(grupos.length ? grupos : [el('p', { class: 'ea-vacio', text: 'No hay preguntas con ese texto.' })]));
    const p = ui.sel && pregunta(ui.sel);
    $('#eaToggle').textContent = (p ? 'Pregunta: ' + p.pregunta : 'Elegir pregunta') + (ui.listaAbierta ? '  ▴' : '  ▾');
}

// ───────── ficha derecha ─────────
function pintarFicha() {
    const p = pregunta(ui.sel);
    if (!p) { $('#eaFicha').replaceChildren(el('p', { text: 'Elige una pregunta de la lista.' })); return; }
    const c = catDe(p);
    const f = p.ficha;
    const est = ui.banco.estructuras[f.estructura];
    const orden = esTec(p) ? ui.tecnicas : ui.banco.preguntas;
    const pos = orden.findIndex((x) => x.id === p.id);

    const tabs = el('div', { class: 'ea-tabs', role: 'tablist', 'aria-label': 'Secciones de la pregunta' }, PESTANAS.map((t) => {
        const b = el('button', { type: 'button', role: 'tab', class: `ea-tab${ui.tab === t ? ' ea-tab-on' : ''}`, 'aria-selected': String(ui.tab === t), text: t });
        b.addEventListener('click', () => { ui.tab = t; pintarFicha(); });
        return b;
    }));

    let cuerpo;
    if (ui.tab === 'Entender') cuerpo = esTec(p) ? cuerpoEntenderTecnico(p, c, f) : cuerpoEntender(p, c, f, est);
    else if (ui.tab === 'Mis ideas') cuerpo = cuerpoIdeas(p, c, f);
    else cuerpo = cuerpoPracticar(p, c, f);

    const ant = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: '‹ Anterior', disabled: pos === 0 });
    const sig = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Siguiente ›', disabled: pos === orden.length - 1 });
    ant.addEventListener('click', () => abrir(orden[pos - 1].id));
    sig.addEventListener('click', () => abrir(orden[pos + 1].id));

    $('#eaFicha').style.setProperty('--c', c.color);
    $('#eaFicha').replaceChildren(
        el('span', { class: 'ea-pildora', style: `color:${c.color};border-color:${c.color}`, text: c.nombre.toUpperCase() }),
        el('h2', { class: 'ea-titulo', text: p.pregunta }),
        (p.variantes || []).length ? el('p', { class: 'ea-vars', text: 'También pueden preguntarlo así: ' + p.variantes.join(' · ') }) : null,
        tabs, cuerpo,
        el('div', { class: 'ea-nav' }, ant, el('span', { class: 'ea-pos', text: `${pos + 1} de ${orden.length}` }), sig));
}

const caja = (titulo, ...hijos) => el('section', { class: 'ea-caja' }, el('h3', { text: titulo }), ...hijos);

function cuerpoEntender(p, c, f, est) {
    return el('div', {},
        caja('¿Qué busca quien entrevista?', el('p', { text: f.intencion })),
        caja('Tu información',
            el('p', { text: 'Antes de armar tu respuesta, piensa qué datos reales tuyos podrías usar:' }),
            el('ul', {}, f.informacion.map((i) => el('li', { text: i })))),
        caja('Orientación: ' + est.nombre,
            el('ol', {}, est.pasos.map((s) => el('li', { text: s }))),
            f.nota ? el('p', { class: 'ea-nota', text: f.nota }) : null,
            el('p', { class: 'ea-sub', text: 'Preguntas para pensar' }),
            el('ul', {}, f.preguntasGuia.map((g) => el('li', { text: g })))),
        f.busqueda ? cajaBusqueda(c, f.busqueda) : null,
        f.recursos && f.recursos.length ? cajaRecursos(f.recursos) : null);
}

// Ficha de una pregunta técnica (ficha ligera): qué evalúa, qué incluye una buena respuesta y el error más frecuente.
// Son orientaciones para ordenar tus ideas, no un guion ni requisitos: así lo dice la propia pantalla.
function cuerpoEntenderTecnico(p, c, f) {
    const errores = Array.isArray(f.errores) ? f.errores : [];
    return el('div', {},
        NIVELES[f.nivel] ? el('p', { class: 'ea-nota', text: 'Nivel: ' + NIVELES[f.nivel] }) : null,
        caja('¿Qué evalúa quien entrevista?', el('p', { text: f.intencion })),
        caja('Una buena respuesta incluye',
            el('ul', {}, (f.puntos || []).map((x) => el('li', { text: x }))),
            el('p', { class: 'ea-nota', text: 'No tiene que incluirlo todo ni decirse con estas palabras: son puntos para ordenar tus ideas, no un guion.' })),
        errores.length ? caja(errores.length > 1 ? 'Errores frecuentes' : 'Error frecuente', el('ul', {}, errores.map((x) => el('li', { text: x })))) : null);
}

// Búsquedas listas para copiar. SIGA no da el resultado: enseña cómo conseguirlo.
function cajaBusqueda(c, b) {
    const lista = el('ul', { class: 'ea-busq' }, (b.ejemplos || []).map((q) => {
        const btn = el('button', { type: 'button', class: 'ea-btn ea-copiar', style: `--c:${c.color}`, text: 'Copiar' });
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
        el('p', { class: 'ea-nota', text: 'SIGA no mantiene ni interpreta esta información: consúltala directamente en cada fuente.' }));
}

// El camino de vuelta de «Mis historias»: en las preguntas donde una historia propia sirve de ejemplo, muestra cuáles tienes.
const COLORES_HISTORIA = ['#7A1CFF', '#2F6BFF', '#00B386'];
function cajaHistorias(p) {
    if (!preguntaAdmiteHistoria(p)) return null;
    const todas = ui.datos.leerHistorias();
    const sugeridas = historiasParaPregunta(p, todas);
    const ir = el('a', { class: 'ea-hist-ir', href: 'entrevista-historias.html', text: 'Ir a Mis historias →' });
    if (!sugeridas.length) {
        return caja('Historias tuyas que podrían servirte aquí',
            el('p', { text: todas.length ? 'Ninguna de tus historias marca competencias que coincidan con esta pregunta.' : 'Aún no tienes una historia para esta pregunta. Un ejemplo real tuyo te ayuda a responder con detalles.' }), ir);
    }
    return caja('Historias tuyas que podrían servirte aquí',
        el('p', { text: 'Úsalas como ejemplo al armar tus ideas clave.' }),
        sugeridas.map((r, i) => el('a', { class: 'ea-hist', style: `--c:${COLORES_HISTORIA[i % COLORES_HISTORIA.length]}`, href: 'entrevista-historias.html#' + encodeURIComponent(r.historia.id) },
            el('span', { class: 'ea-hist-t', text: r.historia.titulo || 'Historia sin título' }),
            el('span', { class: 'ea-hist-co', text: 'Coincide en: ' + r.coincide.map(nombreCompetencia).join(', ') }))),
        ir);
}

// Las dos preguntas sobre la organización muestran tus fichas de «Antes, durante y después» como MATERIAL DE APOYO (solo lectura).
// Nada se copia solo a tus ideas clave: tú decides qué usar y cómo decirlo.
const PREGUNTAS_ORGANIZACION = ['interes-oportunidad', 'conocimiento-organizacion'];
function cajaOrganizaciones(p) {
    if (!PREGUNTAS_ORGANIZACION.includes(p.id)) return null;
    const fichas = ui.datos.leerOrganizaciones();
    const ir = el('a', { class: 'ea-hist-ir', href: 'entrevista-antes.html#antes', text: 'Ir a mis organizaciones →' });
    if (!fichas.length) {
        return caja('Tus fichas de organizaciones',
            el('p', { text: 'Aún no tienes fichas. Si investigas la organización antes de tu entrevista y la guardas, la verás aquí como apoyo para responder.' }), ir);
    }
    const CAMPOS = [['dedica', '¿A qué se dedica?'], ['interes', '¿Qué me interesa de ella?'], ['preguntaria', '¿Qué preguntaría?']];
    return caja('Tus fichas de organizaciones',
        el('p', { text: 'Es material de apoyo: tú decides qué usar y cómo decirlo con tus palabras. No se agrega a tus ideas clave.' }),
        fichas.map((f, i) => el('details', { class: 'ea-hist ea-org', style: `--c:${COLORES_HISTORIA[i % COLORES_HISTORIA.length]}` },
            el('summary', { class: 'ea-hist-t', text: f.nombre }),
            CAMPOS.map(([id, etiqueta]) => (f[id] ? el('p', { class: 'ea-org-campo' }, el('b', { text: etiqueta + ' ' }), f[id]) : null)),
            !CAMPOS.some(([id]) => f[id]) ? el('p', { text: 'Esta ficha aún no tiene lo que investigaste: complétala en «Antes, durante y después».' }) : null)),
        ir);
}

function cuerpoIdeas(p, c, f) {
    const guardadas = ui.datos.leerIdeas(p.id);
    const ejemplos = f.ejemplos || (f.ejemplo ? [f.ejemplo] : []);   // las generales traen varios; las técnicas, uno (opcional)
    let ideas = ui.borradores.get(p.id) || guardadas.map((i) => ({ ...i }));
    const campos = el('div');
    const msg = el('span', { class: 'ea-msg', role: 'status' });
    const contEjemplo = el('div');
    const btnMas = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: '+ Agregar idea' });

    const leerCampos = () => { ideas = [...campos.querySelectorAll('.ea-idea')].map((d) => ({ t: d.querySelector('input').value, d: d.querySelector('textarea').value })); ui.borradores.set(p.id, ideas); };
    function pintarCampos() {
        const total = Math.max(ideas.length, Math.min((f.ideasGuia || []).length, MAX_IDEAS), 1);
        while (ideas.length < total) ideas.push({ t: '', d: '' });
        campos.replaceChildren(...ideas.map((i, k) => {
            const guia = (f.ideasGuia || [])[k] ? f.ideasGuia[k].pregunta : (k === 0 && !(f.ideasGuia || []).length ? 'Una idea que quieras recordar' : 'Otra idea que quieras recordar');
            const inp = el('input', { id: `ea-t-${k}`, type: 'text', maxlength: MAX_TITULO, placeholder: 'Idea breve (no un párrafo)' });
            inp.value = i.t;
            const ta = el('textarea', { maxlength: MAX_DETALLE, 'aria-label': `Detalle opcional de la idea ${k + 1}`, placeholder: 'Detalle opcional' });
            ta.value = i.d;
            [inp, ta].forEach((x) => x.addEventListener('input', () => { leerCampos(); msg.textContent = 'Sin guardar.'; }));
            return el('div', { class: 'ea-idea' }, el('label', { for: `ea-t-${k}`, text: guia }), inp, ta);
        }));
        btnMas.hidden = ideas.length >= MAX_IDEAS;
    }
    btnMas.addEventListener('click', () => { leerCampos(); if (ideas.length < MAX_IDEAS) ideas.push({ t: '', d: '' }); pintarCampos(); });

    function pintarEjemplo() {
        if (!ejemplos.length) return;
        if (!ui.datos.leerIdeas(p.id).length) {
            contEjemplo.replaceChildren(el('div', { class: 'ea-bloqueo', text: 'Guarda al menos una idea clave y se desbloquea un ejemplo orientativo. Así lo usas para comparar, no para copiar.' }));
            return;
        }
        const e = ejemplos[ui.ejemplo % ejemplos.length];
        const otro = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Ver otro ejemplo', hidden: ejemplos.length < 2 });
        otro.addEventListener('click', () => { ui.ejemplo += 1; pintarEjemplo(); });
        contEjemplo.replaceChildren(
            el('p', { class: 'ea-nota', text: 'Ejemplo ficticio de otra carrera: los datos y resultados son inventados y no son metas ni resultados esperables. Sirve para ver la forma, no el contenido: tu respuesta debe salir de tu experiencia real.' }),
            el('div', { class: 'ea-ejemplo' }, el('b', { text: e.perfil }), el('span', { text: e.texto })),
            Array.isArray(e.aprendizaje) && e.aprendizaje.length ? el('div', {}, el('p', { class: 'ea-sub', text: 'Qué aprender de este ejemplo' }), el('ul', {}, e.aprendizaje.map((x) => el('li', { text: x })))) : null,
            typeof e.alternativa === 'string' && e.alternativa.trim() ? el('div', {}, el('p', { class: 'ea-sub', text: 'Otra forma de plantearlo' }), el('p', { text: e.alternativa })) : null,
            otro);
    }

    const guardar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${c.color}`, text: 'Guardar' });
    guardar.addEventListener('click', () => {
        leerCampos();
        const r = ui.datos.guardarIdeas(p.id, ideas);
        if (!r.ok) { msg.textContent = 'No se pudo guardar. Inténtalo de nuevo.'; return; }
        ideas = r.ideas; ui.borradores.delete(p.id);
        pintarCampos(); pintarEjemplo(); pintarLista();
        msg.textContent = r.ideas.length ? 'Guardado.' : 'No hay ideas con contenido: la pregunta vuelve a «Sin empezar».';
    });

    const ocultar = el('input', { type: 'checkbox', id: 'eaOcultar' });
    ocultar.checked = leerOcultar();
    ocultar.addEventListener('change', () => guardarOcultar(ocultar.checked));

    pintarCampos(); pintarEjemplo();
    return el('div', {},
        cajaOrganizaciones(p),
        cajaHistorias(p),
        caja('Mis ideas clave',
            el('p', { text: `Anota hasta ${MAX_IDEAS} ideas breves. No escribas la respuesta completa: son recordatorios para hablar con naturalidad.` }),
            campos, el('div', { class: 'ea-fila' }, btnMas, guardar, msg),
            el('div', { class: 'ea-fila ea-ocultas' }, ocultar, el('label', { for: 'eaOcultar', text: 'Ocultar mis ideas al practicar' }))),
        ejemplos.length ? caja('Ejemplo orientativo', contEjemplo) : null);
}

function cuerpoPracticar(p, c, f) {
    // La práctica vive en una pieza reutilizable (js/entrevista-practica.js). Aquí solo se muestra la ficha de partida o la pieza en curso.
    let pieza = ui.piezas.get(p.id);
    if (!pieza) {
        pieza = crearPiezaPractica({
            pregunta: p, ficha: f, color: c.color, datos: ui.datos, contexto: 'individual',
            ideas: () => (leerOcultar() ? null : ui.datos.leerIdeas(p.id)),
            alVolver: () => { ui.enPractica.delete(p.id); pintarFicha(); },
        });
        ui.piezas.set(p.id, pieza);
    }
    if (ui.enPractica.has(p.id)) { pieza.retomar(); return pieza.nodo; }

    const veces = ui.datos.leerPractica(p.id).contadorPracticas;
    const aviso = el('p', { class: 'ea-msg', role: 'status' });
    const practicar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: `--c:${c.color}`, text: 'Practicar esta pregunta' });
    practicar.addEventListener('click', () => { ui.enPractica.add(p.id); pintarFicha(); });
    const reps = repreguntasDe(f);
    const rep = el('div', { hidden: true }, el('p', { class: 'ea-sub', text: reps.length > 1 ? 'Repreguntas posibles:' : 'Una repregunta posible:' }), el('ul', {}, reps.map((r) => el('li', { text: r.texto }))));
    const btnRep = el('button', { type: 'button', class: 'ea-btn', style: `--c:${c.color}`, text: 'Ver repregunta posible', hidden: !reps.length });
    btnRep.addEventListener('click', () => { rep.hidden = !rep.hidden; });
    return el('div', {},
        caja('Practicar',
            el('p', { text: 'Es un ensayo: respondes en voz alta o escribiendo, con tus ideas clave a la vista. No se graba ni se guarda lo que digas o escribas. Al terminar podrás practicar repreguntas, revisar cómo sientes tu respuesta y compararla con una guía orientativa.' }),
            veces ? el('p', { class: 'ea-nota', text: `Has practicado esta pregunta ${veces} ${veces === 1 ? 'vez' : 'veces'}.` }) : null,
            el('div', { class: 'ea-fila' }, practicar, btnRep), aviso, rep));
}

// ───────── repaso: todas las ideas en una vista ─────────
function pintarRepaso() {
    const imprimir = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', style: '--c:#7A1CFF', text: 'Imprimir hoja de repaso' });
    imprimir.addEventListener('click', () => window.print());
    const bloques = categoriasVisibles().map((c) => {
        const qs = enGrupo(c);
        if (!qs.length) return null;
        return el('section', { class: 'ea-rep-cat', style: `--c:${c.color}` }, el('h3', { text: c.nombre }),
            qs.map((p) => {
                const ideas = ui.datos.leerIdeas(p.id);
                const ir = el('button', { type: 'button', class: 'ea-rep-q', text: p.pregunta });
                ir.addEventListener('click', () => { cambiarVista('preguntas'); abrir(p.id, 'Mis ideas'); });
                return el('div', { class: 'ea-rep-item' }, ir,
                    ideas.length ? el('ul', {}, ideas.map((i) => el('li', {}, el('b', { text: i.t }), i.d ? ' — ' + i.d : ''))) : el('p', { class: 'ea-rep-vacio', text: 'Sin ideas guardadas todavía.' }));
            }));
    }).filter(Boolean);
    $('#eaRepaso').replaceChildren(
        el('p', { class: 'ea-intro', text: 'Tu hoja de repaso: todas las preguntas con las ideas que guardaste, en un solo lugar. Toca una pregunta para editarla.' }),
        el('div', { class: 'ea-fila' }, imprimir), ...bloques);
}

// ───────── navegación ─────────
function cambiarVista(v) {
    ui.vista = v;
    $('#eaApp').hidden = v !== 'preguntas';
    $('#eaRepaso').hidden = v !== 'repaso';
    document.querySelectorAll('[data-vista]').forEach((b) => {
        const on = b.dataset.vista === v;
        b.classList.toggle('ea-acceso-activo', on); b.setAttribute('aria-pressed', String(on));
    });
    if (v === 'repaso') pintarRepaso();
}

// Cambiar de pregunta: no cambia de pantalla y no añade historial (replaceState).
let primera = true;
function abrir(id, tab) {
    const p = pregunta(id);
    if (!p) return;
    ui.sel = id; ui.tab = tab || 'Entender'; ui.ejemplo = 0; ui.listaAbierta = false;
    ui.abiertas.add(esTec(p) ? CAT_TEC.id : p.categoria);
    $('#eaApp').classList.remove('ea-lista-abierta');
    history.replaceState(null, '', '#' + id);
    pintarLista(); pintarFicha();
    if (!primera && window.matchMedia && window.matchMedia('(max-width: 860px)').matches) $('#eaToggle').scrollIntoView({ block: 'start' });
    primera = false;
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    const [banco, catalogoCrudo] = await Promise.all([obtenerBanco(), obtenerCatalogo()]);
    ui.banco = banco;
    const todas = banco.preguntas;
    ui.todasTec = todas.filter(esTec);
    ui.banco.preguntas = todas.filter((p) => !esTec(p));   // la lista de siempre; las técnicas de tu área van en su propio grupo arriba
    const problemas = validarBanco(ui.banco);
    if (problemas.length) console.warn('Banco de entrevista con problemas:', problemas);
    ui.datos = abrirDatosEntrevista(SigaEstado, avisar);   // con cola local y conciliación: la práctica no se pierde ni se duplica
    // Técnicas de tu área (la que elegiste en Simula) y, si llegas con el enlace de otra, también esa: ninguna nota de Simula lleva a otra pregunta.
    ui.tecnicas = listaAprende(todas, ui.datos.leerArea(), catalogoEfectivo(todas, catalogoCrudo), decodeURIComponent(location.hash.slice(1))).tecnicas;
    ui.datos.alCambiar(() => { pintarLista(); if (ui.vista === 'repaso') pintarRepaso(); });
    document.querySelectorAll('[data-pronto]').forEach((b) => b.addEventListener('click', () => avisar('«' + b.dataset.pronto + '» se está construyendo y estará lista pronto.')));
    document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => cambiarVista(b.dataset.vista)));
    $('#eaToggle').addEventListener('click', () => {
        ui.listaAbierta = !ui.listaAbierta;
        $('#eaApp').classList.toggle('ea-lista-abierta', ui.listaAbierta);
        $('#eaToggle').setAttribute('aria-expanded', String(ui.listaAbierta));
        pintarLista();
    });
    window.addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (asegurar(id) && id !== ui.sel) abrir(id); });
    ui.banco.categorias.forEach((c) => { if (ui.banco.preguntas.some((p) => p.categoria === c.id)) ui.abiertas.add(c.id); });
    if (ui.tecnicas.length) ui.abiertas.add(CAT_TEC.id);   // al entrar se ve todo el banco; la persona pliega lo que no quiera
    const inicial = decodeURIComponent(location.hash.slice(1));
    abrir(pregunta(inicial) ? inicial : ui.banco.preguntas[0].id);
}

iniciar();
