// js/cv-pantalla-proyectos.js — Pantalla propia de «Proyectos»: una baraja de cartas y cuatro ranuras «Mi CV».
// El director (cv-profesional.js) la dibuja en #dpPantalla. Cada carta se voltea UNA sola vez al abrirla y se completa en 5 pasos:
// 1 Origen y equipo · 2 En qué consistió · 3 Tu aporte · 4 Con qué · 5 Resultado. El texto final se arma con las respuestas y se puede editar a mano.
// Nada de esta pantalla lleva a otra sección. Los datos viven en los mismos elementos «proyecto» de siempre:
//   queHiciste (texto final que se imprime) · herramientas / herr · evidencia (resultado + enlace) · enCV (va o no al CV) + las respuestas de cada paso.
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { D, el, confirmarModal, toast } from './cv-base.js?v=3';
import { gruposDesde, aplanarHerramientas } from './desarrollo-redaccion.js?v=2';
import { proyectoCompleto } from './desarrollo-reglas.js?v=3';
import { botonBorrarPaso } from './cv-borrado.js?v=1';

const t = (v) => (typeof v === 'string' ? v.trim() : '');
const CATS = [
    ['curso', 'Proyecto de curso', 'Un trabajo hecho para una asignatura, solo o con tu grupo.'],
    ['inv', 'Investigación', 'Un estudio o investigación con una pregunta propia.'],
    ['propia', 'Iniciativa propia', 'Lo empezaste tú, sin que nadie te lo pidiera.'],
    ['centro', 'Centro u organización estudiantil', 'Lo hiciste dentro de un grupo de tu facultad.'],
    ['ext', 'Para un negocio, empresa o comunidad', 'Incluye encargos, colaboraciones y aportes concretos, no solo trabajo pagado.'],
];
const GR = [
    ['sw', 'Software y tecnologías', ['AutoCAD', 'Excel', 'Python']],
    ['eq', 'Equipos y materiales', ['Sonómetro', 'Cinta métrica', 'Impresora 3D']],
    ['me', 'Métodos y técnicas', ['Encuestas', 'Muestreo', 'Diagrama de flujo']],
];
const VERBOS = ['Diseñé', 'Programé', 'Analicé', 'Coordiné', 'Construí', 'Investigué', 'Redacté', 'Medí'];
const INICIOS_RES = ['Lo usan ', 'Se presentó ante ', 'Obtuvo la nota ', 'Duró ', 'Participaron '];
const ESTADOS = ['Por empezar', 'A medias', 'Listo para tu CV'];
const PASOS_P = ['Origen y equipo', 'En qué consistió', 'Tu aporte', 'Con qué', 'Resultado'];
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
const hechas = (p) => [!!p.cat, !!t(p.que), !!t(p.aporte), herrTodas(p).length > 0, !!(t(p.res) || t(p.enlace))];
function estadoDe(p) {
    const g = aGuardado(p);
    if (!t(p.nombre) && !hechas(p).some(Boolean) && !t(p.manual)) return 0;
    return proyectoCompleto(g) ? 2 : 1;
}
const tituloDe = (p) => t(p.nombre) || 'Proyecto sin nombre';
function cabecera(p) {
    const per = t(p.desde) ? ` · ${t(p.desde)}${p.sigue ? ' – actualidad' : (t(p.hasta) ? ' – ' + t(p.hasta) : '')}` : '';
    const eq = p.mod === 'equipo' && t(p.pers) ? ` · equipo de ${t(p.pers)}` : '';
    return tituloDe(p) + eq + per;
}

// Pantalla abierta ahora mismo (para que el director la actualice cuando llega algo de otro dispositivo).
let activa = null;
export function conciliarProyectos() { if (activa) activa.recargar(); }

// Ejemplos para inspirarse (solo se muestran: no se guardan ni cuentan en tu CV). «Usar como base» crea una copia tuya para editar.
const EJEMPLOS = [
    { nombre: 'Mapa de ruido del campus', categoria: 'curso', modalidad: 'equipo', personas: '4', desde: 'marzo de 2025', hasta: 'julio de 2025',
      queConsistio: 'medimos y representamos en un plano los niveles de ruido de cinco zonas del campus', aporte: 'diseñé el plan de mediciones y procesé los datos en hojas de cálculo',
      herr: { sw: ['Excel'], eq: ['Sonómetro'], me: ['Muestreo por zonas'] }, resultado: 'Se presentó ante el centro de estudios de la facultad.' },
    { nombre: 'Puente de espagueti', categoria: 'propia', modalidad: 'solo',
      queConsistio: 'construí y probé una maqueta de puente hasta que cedió bajo carga', aporte: 'calculé dónde reforzar las uniones y registré el peso que soportó',
      herr: { sw: [], eq: ['Cinta métrica', 'Balanza'], me: ['Prueba de carga'] }, resultado: 'Soportó 3 kg antes de ceder.' },
    { nombre: 'Encuesta sobre horarios de estudio', categoria: 'inv', modalidad: 'equipo', personas: '3',
      queConsistio: 'aplicamos una encuesta a estudiantes de primeros ciclos sobre cuándo estudian mejor', aporte: 'redacté las preguntas y analicé las respuestas con gráficos',
      herr: { sw: ['Formularios de Google', 'Excel'], eq: [], me: ['Encuestas'] }, resultado: 'Participaron 60 estudiantes.' },
];
function tarjetaEjemplo(ex, alUsar) {
    const p = aModelo({ ...ex, id: 'ejemplo' });
    return el('div', { class: 'dpr-carta dpr-ej' },
        el('span', { class: 'dpr-sello e0', text: 'Ejemplo' }), el('h4', { text: cabecera(p) }),
        el('p', { class: 'dpr-cv dpr-cv-largo', text: textoFinal(p) }),
        el('p', { class: 'dpr-extra', text: `Herramientas: ${herrTodas(p).join(', ')}. Resultado: ${t(p.res)}` }),
        el('button', { type: 'button', class: 'dpr-btn', text: 'Usar como base', onclick: () => alUsar(ex) }));
}

// ───────────── la pantalla ─────────────
export function pantallaProyectos(paso, { alHub, alAbrir }) {
    let lista = D.leerCV().proyectos.map(aModelo);
    let abierta = null, nPaso = 0, animar = false;
    let pill = null, cajaPasos = null, syncTexto = null;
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
    const entrada = (p, clave, ph, area) => {
        const e = el(area ? 'textarea' : 'input', { class: 'dpr-in', placeholder: ph, 'aria-label': ph, rows: area ? 3 : null, type: area ? null : 'text' });
        e.value = p[clave] || '';
        e.addEventListener('input', () => { p[clave] = e.value; cambio(p); });
        return e;
    };
    function opciones(items, get, set) {
        const w = el('div', { class: 'dpr-ops', role: 'group' });
        const pintar = () => w.replaceChildren(...items.map(([id, n]) => el('button', { type: 'button', class: 'dpr-op' + (get() === id ? ' on' : ''), 'aria-pressed': get() === id ? 'true' : 'false', text: n,
            onclick: () => { set(get() === id ? '' : id); pintar(); } })));
        pintar();
        return w;
    }

    function pasoOrigen(p) {
        const pista = el('small', { class: 'dpr-ay' });
        const ver = () => { const c = CATS.find((x) => x[0] === p.cat); pista.textContent = c ? c[2] : 'Elige dónde empezó. Si dudas entre dos, quédate con la primera en la que lo trabajaste.'; };
        ver();
        const personas = el('label', { class: 'dpr-fila' }, el('span', { text: '¿Cuántas personas? (opcional)' }), entrada(p, 'pers', 'Ej. 4'));
        personas.hidden = p.mod !== 'equipo';
        const hasta = entrada(p, 'hasta', 'Hasta (ej. julio de 2025)'); hasta.disabled = p.sigue;
        const sigue = el('input', { type: 'checkbox' }); sigue.checked = p.sigue;
        sigue.addEventListener('change', () => { p.sigue = sigue.checked; hasta.disabled = p.sigue; cambio(p); });
        return el('div', { class: 'dpr-bl' },
            el('p', { class: 'dpr-lab', text: '¿Dónde nació este proyecto?' }),
            opciones(CATS.map((c) => [c[0], c[1]]), () => p.cat, (v) => { p.cat = v; ver(); cambio(p); }), pista,
            el('p', { class: 'dpr-lab', text: '¿Lo hiciste solo o en equipo?' }),
            opciones([['solo', 'Solo'], ['equipo', 'En equipo']], () => p.mod, (v) => { p.mod = v; personas.hidden = v !== 'equipo'; cambio(p); }), personas,
            el('p', { class: 'dpr-lab', text: 'Periodo (opcional)' }),
            el('div', { class: 'dpr-dos' }, entrada(p, 'desde', 'Desde (ej. marzo de 2025)'), hasta),
            el('label', { class: 'dpr-chk' }, sigue, ' Sigue en desarrollo'));
    }
    const pasoQue = (p) => el('div', { class: 'dpr-bl' },
        el('p', { class: 'dpr-lab', text: '¿En qué consistió tu proyecto?' }), entrada(p, 'que', 'Ej. Medimos y representamos en un plano los niveles de ruido de cinco zonas', true),
        el('small', { class: 'dpr-ay', text: 'Solo qué fue: una aplicación, un estudio, un trabajo académico. Tus tareas van en la siguiente parte.' }),
        el('p', { class: 'dpr-lab', text: '¿Qué necesidad o problema buscaba atender? (opcional)' }), entrada(p, 'nec', 'Ej. Saber en qué horarios se superaba el nivel recomendado', true),
        el('small', { class: 'dpr-ay', text: 'Te ayuda a ordenar tus ideas; no se imprime en el CV.' }));
    function pasoAporte(p) {
        const ta = entrada(p, 'aporte', 'Ej. Diseñé el plan de mediciones y procesé los datos', true);
        const verbos = el('div', { class: 'dpr-ops dpr-chicos' }, ...VERBOS.map((v) => el('button', { type: 'button', class: 'dpr-op dpr-ch', text: v + '…',
            onclick: () => { const x = t(ta.value); ta.value = x ? x + ' y ' + v.charAt(0).toLowerCase() + v.slice(1) + ' ' : v + ' '; p.aporte = ta.value; ta.focus(); cambio(p); } })));
        return el('div', { class: 'dpr-bl' }, el('p', { class: 'dpr-lab', text: '¿Qué hiciste tú para llevarlo a cabo?' }), ta,
            el('small', { class: 'dpr-ay', text: 'Tus tareas, decisiones y aportes concretos. Si fue grupal, céntrate en tu participación. Escríbelo en primera persona.' }),
            el('p', { class: 'dpr-lab dpr-sm', text: 'Empezar la frase con:' }), verbos);
    }
    function pasoCon(p) {
        const w = el('div', { class: 'dpr-bl' });
        GR.forEach(([id, nom, ideas]) => {
            const tags = el('div', { class: 'dpr-tags' }), sug = el('div', { class: 'dpr-ops dpr-chicos' });
            const ent = el('input', { class: 'dpr-in', type: 'text', placeholder: 'Escribe y añade', 'aria-label': 'Añadir a ' + nom });
            const poner = (v) => {
                v = t(v);
                if (!v || p.herr[id].some((x) => x.toLowerCase() === v.toLowerCase())) return;
                p.herr[id] = [...p.herr[id], v]; ent.value = ''; pintar(); cambio(p);
            };
            const pintar = () => {
                tags.replaceChildren(...p.herr[id].map((x, i) => el('span', { class: 'dpr-tag' }, x,
                    el('button', { type: 'button', 'aria-label': 'Quitar ' + x, text: '×', onclick: () => { p.herr[id] = p.herr[id].filter((_, j) => j !== i); pintar(); cambio(p); } }))));
                sug.replaceChildren(...ideas.filter((x) => !p.herr[id].includes(x)).map((x) => el('button', { type: 'button', class: 'dpr-op dpr-ch', text: '+ ' + x, onclick: () => poner(x) })));
            };
            ent.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); poner(ent.value); } });
            pintar();
            w.append(el('p', { class: 'dpr-lab', text: nom }), tags,
                el('div', { class: 'dpr-dos' }, ent, el('button', { type: 'button', class: 'dpr-btn', text: 'Añadir', onclick: () => poner(ent.value) })), sug);
        });
        w.append(el('small', { class: 'dpr-ay', text: 'No necesitas completar los tres grupos. Escribe lo que quieras; lo sugerido es solo un atajo.' }));
        return w;
    }
    function pasoRes(p) {
        const ta = entrada(p, 'res', 'Ej. Se presentó ante el centro de estudios de la facultad', true);
        const ini = el('div', { class: 'dpr-ops dpr-chicos' }, ...INICIOS_RES.map((s) => el('button', { type: 'button', class: 'dpr-op dpr-ch', text: s.trim() + '…',
            onclick: () => { ta.value = (t(ta.value) ? t(ta.value) + ' ' : '') + s; p.res = ta.value; ta.focus(); cambio(p); } })));
        return el('div', { class: 'dpr-bl' }, el('p', { class: 'dpr-lab', text: '¿Qué resultado obtuviste?' }), ta,
            el('div', { class: 'dpr-pista' }, el('b', { text: 'Si hay un dato real, inclúyelo. ' }),
                'Cuántas personas, cuánto tiempo, qué nota, cuántos usuarios. Si no hay un número, un enlace, una demostración o un documento también sirven. Nunca inventes cifras.'),
            el('p', { class: 'dpr-lab dpr-sm', text: 'Empezar la frase con:' }), ini,
            el('p', { class: 'dpr-lab', text: 'Enlace o demostración (opcional)' }), entrada(p, 'enlace', 'Repositorio, demo, informe…'));
    }
    const RENDER = [pasoOrigen, pasoQue, pasoAporte, pasoCon, pasoRes];

    // ── «Así sale en tu CV» ──
    function textoCV(p) {
        const cab = el('b'), ta = el('textarea', { class: 'dpr-in', rows: 5, 'aria-label': 'Texto de este proyecto en tu CV' });
        const nota = el('small', { class: 'dpr-ay' });
        const extra = el('p', { class: 'dpr-extra' });
        const volver = el('button', { type: 'button', class: 'dpr-btn', style: 'margin-top:8px', text: 'Volver al texto automático',
            onclick: () => { p.manual = null; ta.value = textoAuto(p); sync(); cambio(p); } });
        function sync() {
            cab.textContent = cabecera(p);
            if (document.activeElement !== ta) ta.value = p.manual === null ? textoAuto(p) : p.manual;
            nota.textContent = p.manual === null
                ? 'Se arma con tus respuestas. Puedes editarlo: si lo haces, deja de actualizarse solo.'
                : (textoAuto(p) ? 'Editaste este texto a mano, por eso ya no cambia con tus respuestas.' : 'Este es el texto que ya tenías guardado. Si quieres, completa los pasos 2 y 3.');
            volver.hidden = p.manual === null || !textoAuto(p);
            const l = [];
            if (herrTodas(p).length) l.push('Herramientas: ' + herrTodas(p).join(', ') + '.');
            if (evidenciaDe(p)) l.push('Resultado o evidencia: ' + evidenciaDe(p));
            extra.textContent = l.join('  ');
            extra.hidden = !l.length;
        }
        ta.addEventListener('input', () => { p.manual = ta.value; sync(); cambio(p); });
        syncTexto = () => { if (p.manual !== null && document.activeElement === ta) { cab.textContent = cabecera(p); return; } sync(); };
        sync();
        return el('div', { class: 'dpr-prev' }, el('small', { class: 'dpr-t', text: 'Así sale en tu CV' }), cab, ta, extra, nota, volver);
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
        const d = hechas(abierta);
        cajaPasos.replaceChildren(...PASOS_P.map((n, i) => el('button', { type: 'button', class: 'dpr-paso' + (i === nPaso ? ' act' : '') + (d[i] ? ' ok' : ''), text: `${i + 1} · ${n}`,
            'aria-current': i === nPaso ? 'step' : null, onclick: () => { nPaso = i; pintarMazo(); } })));
    }
    function refrescar() {
        pintarSlots();
        if (pill && abierta) { const e = estadoDe(abierta); pill.className = 'dpr-sello e' + e; pill.textContent = ESTADOS[e]; }
        if (syncTexto) syncTexto();
        pintarPasos();
    }

    // ── cartas ──
    function carta(p) {
        const e = estadoDe(p);
        if (p !== abierta) {
            return el('div', { class: 'dpr-carta' },
                el('span', { class: 'dpr-sello e' + e, text: ESTADOS[e] }), el('h4', { text: tituloDe(p) }),
                el('p', { class: 'dpr-cv', text: textoFinal(p) || 'Todavía no hay texto para el CV.' }),
                el('div', { class: 'dpr-ops' },
                    el('button', { type: 'button', class: 'dpr-op' + (p.enCV ? ' on' : ''), 'aria-pressed': p.enCV ? 'true' : 'false', text: p.enCV ? '✓ En mi CV' : 'Poner en mi CV',
                        onclick: () => { p.enCV = !p.enCV; guardarYa(p); pintarTodo(); } }),
                    el('button', { type: 'button', class: 'dpr-btn', text: 'Voltear y editar', onclick: () => { guardarTodo(); abierta = p; nPaso = 0; animar = true; pintarMazo(); } })));
        }
        const nom = el('input', { class: 'dpr-in', type: 'text', placeholder: 'Nombre del proyecto', 'aria-label': 'Nombre del proyecto' });
        nom.value = p.nombre; nom.addEventListener('input', () => { p.nombre = nom.value; cambio(p); });
        pill = el('span', { class: 'dpr-sello e' + e, text: ESTADOS[e] });
        cajaPasos = el('div', { class: 'dpr-pasos' });
        const sw = el('input', { type: 'checkbox' }); sw.checked = p.enCV;
        sw.addEventListener('change', () => { p.enCV = sw.checked; guardarYa(p); pintarSlots(); });
        const borrar = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar dpr-borrar', text: 'Borrar proyecto', onclick: () => quitar(p) });
        const caja = el('div', { class: 'dpr-carta abierta' + (animar ? ' gira' : '') },
            el('div', { class: 'dpr-ops' }, pill, el('label', { class: 'dpr-sw' }, sw, 'Va en mi CV')), nom, cajaPasos, RENDER[nPaso](p),
            el('div', { class: 'dpr-nav' },
                nPaso > 0 ? el('button', { type: 'button', class: 'dpr-btn', text: '‹ Atrás', onclick: () => { nPaso--; pintarMazo(); } }) : null,
                nPaso < PASOS_P.length - 1 ? el('button', { type: 'button', class: 'dpr-btn pri', text: 'Siguiente ›', onclick: () => { nPaso++; pintarMazo(); } }) : null,
                el('button', { type: 'button', class: 'dpr-btn', text: 'Guardar y volver a la baraja', onclick: () => { guardarYa(p); abierta = null; pintarMazo(); } })),
            textoCV(p), borrar);
        animar = false;
        return caja;
    }
    function pintarMazo() {
        pill = null; cajaPasos = null; syncTexto = null;
        deck.replaceChildren(...lista.map(carta),
            el('button', { type: 'button', class: 'dpr-carta nueva', text: '+ Nuevo proyecto', onclick: nuevo }));
        pintarPasos();
        if (abierta) { const a = deck.querySelector('.abierta'); if (a && !animar) a.scrollIntoView({ block: 'nearest' }); }
    }
    function pintarTodo() { pintarSlots(); pintarMazo(); }

    function nuevo() {
        guardarTodo();
        const base = D.nuevoElemento('proyecto', { origen: 'manual', enCV: false });
        const p = aModelo(base); p.enCV = false;
        lista.push(p); abierta = p; nPaso = 0; animar = true;
        E.cv = D.leerCV(); E.alRefrescar();
        pintarTodo();
        const a = deck.querySelector('.abierta'); if (a) a.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function usarEjemplo(ex) {
        guardarTodo();
        const { id, ...datos } = aGuardado(aModelo({ ...ex, id: 'ejemplo', enCV: false }));
        const base = D.nuevoElemento('proyecto', datos);
        const p = aModelo(base); p.enCV = false;
        lista.push(p); abierta = p; nPaso = 0; animar = true;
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

    // ── ejemplos para inspirarse ──
    const ejemplos = el('div', { class: 'dpr-ejemplos' },
        el('p', { class: 'dpr-rot', text: 'Ejemplos para inspirarte' }),
        el('small', { class: 'dpr-ay', text: 'Son inventados: no se guardan ni van a tu CV. Si alguno se parece a lo que hiciste, úsalo como base y cámbialo.' }),
        el('div', { class: 'dpr-deck' }, ...EJEMPLOS.map((ex) => tarjetaEjemplo(ex, usarEjemplo))));

    // ── armado ──
    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => { guardarTodo(); alHub(); } });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => { guardarTodo(); alAbrir(sig.id); } }));
    nav.append(botonBorrarPaso(paso, nav));
    const caja = el('section', { class: 'dpr-caja', 'aria-label': 'Mis proyectos' }, el('p', { class: 'dpr-rot', text: 'Mi CV' }), slots, aviso, deck, ejemplos);
    const raiz = el('div', { class: 'dpr-pantalla' }, volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }), el('p', { class: 'dpp-sub', text: paso.porQue }), caja, nav);
    activa = { recargar };
    pintarTodo();
    return raiz;
}
