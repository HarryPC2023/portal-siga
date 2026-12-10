// js/cv-campos.js — Formularios de las tarjetas del CV Profesional: Proyecto, Experiencia, Certificación y Logro (con sus guías de ayuda para redactar).

import { analizarEnlaceWeb } from './desarrollo-reglas.js?v=2';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=11';
import { armarBorrador, armarBorradorExperiencia, armarBorradorLogro, verbosConjugados, gruposDesde, aplanarHerramientas, todasLasHerramientas, textoPeriodo, normalizarFecha } from './desarrollo-redaccion.js?v=2';
import { $, $$, D, ajustarCrecen, bloqueBorrador, botonCerrarGuia, campo, campoConLista, conPrefijo, confirmarModal, el, entradaCrece, flush, marcarEstado, ofertaAyuda } from './cv-base.js?v=3';

export const leerItem = (clave) => D.leerClave(clave) || {};

function pintarSel(caja) {
    const v = leerItem(caja.dataset.claveSel)[caja.dataset.sel] || '';
    $$('[data-valor]', caja).forEach((b) => { const on = b.dataset.valor === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const hint = caja.parentElement ? $('[data-hint]', caja.parentElement) : null;
    if (hint) { const c = C.CATEGORIAS_PROYECTO.find((x) => x.id === v); hint.textContent = c ? c.texto : hint.dataset.vacio; }
}

function pintarPeriodo(det) {
    const chk = $('[data-campo="sigue"]', det), desde = $('[data-campo="desde"]', det), hasta = $('[data-campo="hasta"]', det);
    hasta.disabled = chk.checked;
    $('[data-resumen]', det).textContent = textoPeriodo({ desde: desde.value, hasta: hasta.value, sigue: chk.checked });
}

// Periodo opcional (Desde / Hasta / casilla «sigue»), común a Proyectos y Experiencia. La casilla desactiva «Hasta».
function crearPeriodo({ clave, base, textoSigue, alCambiar }) {
    const chk = el('input', { type: 'checkbox', id: `${base}-sigue` });
    chk.dataset.clave = clave; chk.dataset.campo = 'sigue';
    chk.checked = !!leerItem(clave).sigue;
    const desde = campo({ clave, nombre: 'desde', etiqueta: 'Desde', placeholder: 'Ej.: 2024 o marzo de 2024' });
    const hasta = campo({ clave, nombre: 'hasta', etiqueta: 'Hasta', placeholder: 'Ej.: 2025 o noviembre de 2025' });
    const resumen = el('span', { class: 'dpc-resumen', 'data-resumen': '' });
    const it0 = leerItem(clave);
    const det = el('details', { class: 'dpc-det dpc-periodo', 'data-pinta': '', open: (it0.desde || it0.hasta || it0.sigue) ? true : null },
        el('summary', {}, 'Periodo ', el('span', { class: 'dp-opc', text: '(opcional)' }), resumen),
        el('div', { class: 'dpc-fechas' }, desde, hasta),
        el('label', { class: 'dp-casilla', for: chk.id }, chk, ' ' + textoSigue),
        el('small', { class: 'dp-ayuda', text: `${C.PERIODO.ayuda} ${C.PERIODO.sinFechas}` }));
    // Al salir de «Desde» o «Hasta» se ordena la fecha («03/2024» → «marzo de 2024»). Lo que no se reconoce queda como lo escribió.
    // «change» ocurre antes que el blur que guarda, así que se guarda ya corregido.
    for (const input of $$('input[data-campo="desde"], input[data-campo="hasta"]', det)) {
        input.addEventListener('change', () => {
            const arreglado = normalizarFecha(input.value);
            if (arreglado !== input.value.trim() || input.value !== arreglado) { input.value = arreglado; pintarPeriodo(det); alCambiar(); }
        });
    }
    det._pintar = () => { pintarPeriodo(det); alCambiar(); };
    chk.addEventListener('change', () => {
        if (chk.checked) $('input[data-campo="hasta"]', det).value = '';
        flush(clave); pintarPeriodo(det); alCambiar();
    });
    det.addEventListener('input', () => pintarPeriodo(det));
    pintarPeriodo(det);
    return { det, chk };
}
// Cada tarjeta nueva toma el PRIMER ejemplo de la lista que no esté en uso (si todos lo están, el menos usado).
// Al borrar una tarjeta su ejemplo queda libre; las demás tarjetas no cambian. Al recargar se reasignan en orden.
const ejemplosAsignados = { proyecto: new Map(), certificacion: new Map(), logro: new Map(), experiencia: new Map() };
const LISTA_DE_TIPO = { proyecto: 'proyectos', certificacion: 'certificaciones', logro: 'logros', experiencia: 'experiencias' };
function indiceEjemplo(tipo, clave, total) {
    const mapa = ejemplosAsignados[tipo];
    const vivas = new Set(((E.cv && E.cv[LISTA_DE_TIPO[tipo]]) || []).map((e) => D.claveDe(tipo, e.id)));
    for (const k of [...mapa.keys()]) if (!vivas.has(k) && k !== clave) mapa.delete(k);
    if (mapa.has(clave)) return mapa.get(clave) % total;
    const usos = new Array(total).fill(0);
    for (const i of mapa.values()) usos[i % total] += 1;
    const minimo = Math.min(...usos);
    const idx = usos.indexOf(minimo);
    mapa.set(clave, idx);
    return idx;
}

export function camposProyecto(clave) {
    const grupoEj = C.EJEMPLOS_PROYECTO;                     // una sola lista de ejemplos, igual para todas las carreras
    const ej = { ...grupoEj, ...grupoEj.variantes[indiceEjemplo('proyecto', clave, grupoEj.variantes.length)] };
    const base = 'g-' + clave.replace(/\W/g, '_');
    let pintarBorrador = () => '';

    // Guarda lo que NO es un campo de texto sin pisar lo que el alumno está escribiendo.
    const guardarCampo = (cambios) => {
        flush(clave);
        D.guardarClave(clave, { ...leerItem(clave), ...cambios });
        marcarEstado(clave, 'guardado');
        E.alRefrescar();
    };

    // 1. Opciones de una sola respuesta (categoría y modalidad)
    const opciones = (campoNombre, lista, etiqueta, hint) => {
        const caja = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': etiqueta, 'data-pinta': '', 'data-sel': campoNombre, 'data-clave-sel': clave },
            ...lista.map((o) => el('button', {
                type: 'button', class: 'dpc-op', 'data-valor': o.id, 'aria-pressed': 'false', text: o.nombre,
                onclick: () => { guardarCampo({ [campoNombre]: leerItem(clave)[campoNombre] === o.id ? '' : o.id }); pintarSel(caja); pintarBorrador(); },
            })));
        caja._pintar = () => { pintarSel(caja); pintarBorrador(); };
        const bloque = el('div', { class: 'dp-campo' }, el('span', { class: 'dpc-lab', text: etiqueta }), caja, hint);
        pintarSel(caja);
        return bloque;
    };
    const hintCategoria = el('small', { class: 'dp-ayuda', 'data-hint': '', 'data-vacio': 'Elige donde empezó. Si dudas entre dos, quédate con la primera en la que lo trabajaste.', text: 'Elige donde empezó. Si dudas entre dos, quédate con la primera en la que lo trabajaste.' });
    const bloqueCategoria = opciones('categoria', C.CATEGORIAS_PROYECTO, '¿Dónde nació este proyecto?', hintCategoria);
    const bloqueModalidad = opciones('modalidad', C.MODALIDADES_PROYECTO, '¿Lo hiciste solo o en equipo?', null);
    pintarSel($('.dpc-opciones', bloqueCategoria));

    // 2. Periodo (opcional): una casilla «Sigue en desarrollo» desactiva «Hasta»
    const { det: detPeriodo, chk: chkSigue } = crearPeriodo({ clave, base, textoSigue: 'Sigue en desarrollo', alCambiar: () => pintarBorrador() });

    // 3. Descripción: escribir directo o recibir orientación (sin IA: una plantilla que se puede editar)
    const areaCampo = campo({ clave, nombre: 'queHiciste', etiqueta: 'Describe tu proyecto', area: true, placeholder: ej.desc,
        ayuda: 'Basta con 2 o 3 líneas: qué es, qué hiciste y con qué. El detalle largo va en tu portafolio o LinkedIn.' });
    const area = $('textarea', areaCampo);
    const verbo = el('select', { id: `${base}-v` }, C.VERBOS_TRABAJO.map((v, i) => el('option', { value: String(i), text: v[0] })));
    const gObj = entradaCrece({ id: `${base}-o`, autocomplete: 'off', placeholder: `Ej. ${ej.objeto}` });
    const gHizo = entradaCrece({ id: `${base}-h`, autocomplete: 'off', placeholder: `Ej. ${ej.hice.charAt(0).toUpperCase()}${ej.hice.slice(1)}` });
    const gMeta = entradaCrece({ id: `${base}-m`, autocomplete: 'off', placeholder: `Ej. ${ej.meta}` });
    const gRes = entradaCrece({ id: `${base}-r`, autocomplete: 'off', placeholder: `Ej. ${ej.resultado}` });
    const preObj = el('span', { class: 'dpc-prefijo-txt' }), preMeta = el('span', { class: 'dpc-prefijo-txt', text: 'Con el objetivo de' }), preRes = el('span', { class: 'dpc-prefijo-txt' });
    const borrador = el('div', { class: 'dpc-borrador', 'aria-live': 'polite' });
    const errGuia = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const pregunta = (id, etiqueta, entrada, ayuda, opc) => el('div', { class: 'dpc-pregunta' },
        el('label', { for: id }, etiqueta, opc ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null), entrada,
        ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null);
    pintarBorrador = () => {
        const it = leerItem(clave);
        const vb = C.VERBOS_TRABAJO[Number(verbo.value)] || C.VERBOS_TRABAJO[0];
        const abre = chkSigue.checked ? vb[1] : vb[2];
        preObj.textContent = it.modalidad === 'equipo' ? 'En equipo, ' + abre.charAt(0).toLowerCase() + abre.slice(1) : abre;
        preRes.textContent = chkSigue.checked ? 'Hasta ahora,' : 'Como resultado,';
        const t = armarBorrador({ verbo: Number(verbo.value), objeto: gObj.value, hizo: gHizo.value, meta: gMeta.value, resultado: gRes.value,
            equipo: it.modalidad === 'equipo', sigue: chkSigue.checked, herramientas: todasLasHerramientas(gruposDesde(it)) });
        borrador.textContent = t || 'Completa «en qué consistió» y «qué hiciste tú» y verás tu borrador aquí.';
        borrador.classList.toggle('vacio', !t);
        return t;
    };
    const guia = el('div', { class: 'dpc-guia', hidden: true },
        pregunta(`${base}-v`, '¿Qué tipo de trabajo realizaste?', verbo, 'Elige el verbo que mejor describe tu participación. Abrirá la frase del borrador: en tu respuesta, continúa sin repetirlo.'),
        pregunta(`${base}-o`, '¿En qué consistió tu proyecto?', conPrefijo(preObj, gObj), 'Cuéntanos qué desarrollaste, investigaste o analizaste: una aplicación, un estudio, un trabajo académico, una iniciativa propia… Solo qué fue; tus tareas van en la siguiente pregunta.'),
        pregunta(`${base}-h`, '¿Qué hiciste tú para llevarlo a cabo?', gHizo, 'Describe tus tareas, decisiones y aportes concretos. Si fue grupal, céntrate en tu participación. Escríbelo en primera persona: «Diseñé…, programé…».'),
        pregunta(`${base}-m`, '¿Qué necesidad o problema buscaba atender?', conPrefijo(preMeta, gMeta), 'Para qué servía o qué querías conseguir; empieza con un verbo en infinitivo: solucionar, mejorar, investigar… Si ya lo dijiste arriba, déjalo vacío.', true),
        pregunta(`${base}-r`, '¿Qué resultado obtuviste?', conPrefijo(preRes, gRes), 'Escríbelo como frase, sin inventar cifras: «la usan compañeros de varios ciclos».', true),
        bloqueBorrador(borrador, errGuia),
        el('div', { class: 'dpc-acciones-guia' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: C.OFERTA_AYUDA.revisar, onclick: async () => {
                const t = pintarBorrador();
                if (!t) { errGuia.textContent = 'Falta lo principal: en qué consistió tu proyecto y qué hiciste tú.'; errGuia.hidden = false; return; }
                if (area.value.trim() && !(await confirmarModal({ titulo: 'Reemplazar tu descripción', texto: 'Ya escribiste una descripción. Si usas el borrador, se reemplazará. Después podrás editarlo como quieras.', ok: 'Usar borrador' }))) return;
                area.value = t; area.dispatchEvent(new Event('input', { bubbles: true })); flush(clave);
                cerrarGuiaP(); area.focus();
            } }),
            el('span', { class: 'dp-ayuda', text: 'Después podrás cambiar lo que quieras: la última palabra es tuya.' })));
    [verbo, gObj, gHizo, gMeta, gRes].forEach((n) => n.addEventListener('input', () => { errGuia.hidden = true; pintarBorrador(); }));
    const { boton: botonGuia, enlace: enlaceP } = ofertaAyuda(C.OFERTA_AYUDA.describir, () => abrirGuiaP());
    const actualizarOfertaP = () => {
        const tiene = area.value.trim().length > 0, abierta = !guia.hidden;
        botonGuia.hidden = tiene || abierta; enlaceP.hidden = !tiene || abierta;
    };
    function abrirGuiaP() { guia.hidden = false; botonGuia.setAttribute('aria-expanded', 'true'); actualizarOfertaP(); pintarBorrador(); ajustarCrecen(guia); gObj.focus(); }
    function cerrarGuiaP() { guia.hidden = true; botonGuia.setAttribute('aria-expanded', 'false'); actualizarOfertaP(); }
    guia.append(botonCerrarGuia(cerrarGuiaP));
    area.addEventListener('input', actualizarOfertaP);
    const bloqueDescripcion = el('div', {}, areaCampo, el('div', { class: 'dpc-caminos' }, botonGuia, enlaceP), guia);
    actualizarOfertaP();

    // 4. Herramientas y recursos, en tres grupos con escritura libre
    const bloqueHerr = el('div', { class: 'dp-campo', 'data-pinta': '' },
        el('span', { class: 'dpc-lab', text: 'Herramientas y recursos utilizados' }),
        el('small', { class: 'dp-ayuda', text: 'No necesitas completar todos los grupos. Puedes escribir lo que quieras: lo sugerido es solo una guía.' }));
    const pintores = [];
    const cambiarHerr = (id, fn) => {
        const g = gruposDesde(leerItem(clave));
        g[id] = fn([...g[id]]);
        guardarCampo({ herr: g, herramientas: aplanarHerramientas(g) });
        pintores.forEach((p) => p()); pintarBorrador();
    };
    for (const grupo of C.GRUPOS_HERRAMIENTAS) {
        const etiquetas = el('div', { class: 'dp-chips' });
        const cuenta = el('span', { class: 'dpc-resumen' });
        const combo = campoConLista({ aria: `Añadir a ${grupo.nombre}`, catalogo: C.CATALOGO[grupo.id],
            ocupado: (x) => gruposDesde(leerItem(clave))[grupo.id].some((a) => a.toLowerCase() === x.toLowerCase()),
            enviar: (v) => anadir(v) });
        const entrada = combo.entrada;
        const error = el('small', { class: 'dp-error', role: 'alert', hidden: true });
        const anadir = (valor) => {
            const v = (valor || '').trim();
            if (!v) { error.textContent = 'Escribe algo antes de añadirlo.'; error.hidden = false; return; }
            if (gruposDesde(leerItem(clave))[grupo.id].some((x) => x.toLowerCase() === v.toLowerCase())) { error.textContent = 'Ya lo añadiste.'; error.hidden = false; return; }
            error.hidden = true; entrada.value = '';
            cambiarHerr(grupo.id, (l) => [...l, v]);
        };
        entrada.addEventListener('input', () => { error.hidden = true; });
        const pintar = () => {
            const actuales = gruposDesde(leerItem(clave))[grupo.id];
            cuenta.textContent = actuales.length ? ` · ${actuales.length}` : '';
            etiquetas.replaceChildren(...actuales.map((x, i) => el('span', { class: 'dp-chip dp-chip-hab' }, x,
                el('button', { type: 'button', class: 'dp-chip-x', 'aria-label': `Quitar ${x}`, text: '×', onclick: () => cambiarHerr(grupo.id, (l) => { l.splice(i, 1); return l; }) }))));
            combo.refrescar();
        };
        pintores.push(pintar);
        bloqueHerr.append(el('details', { class: 'dpc-det', open: (grupo.id === 'sw' || gruposDesde(leerItem(clave))[grupo.id].length) ? true : null },
            el('summary', {}, grupo.nombre, cuenta),
            el('small', { class: 'dp-ayuda', text: grupo.texto }), etiquetas,
            el('div', { class: 'dp-agregar' }, combo.caja, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Añadir', onclick: () => anadir(entrada.value) })), error,
            el('p', { class: 'dpc-sug-tit', text: C.IDEAS.titulo }), combo.ideas));
    }
    bloqueHerr._pintar = () => { pintores.forEach((p) => p()); pintarBorrador(); };
    pintores.forEach((p) => p());

    return [
        campo({ clave, nombre: 'nombre', etiqueta: 'Nombre del proyecto', placeholder: ej.nombre }),
        bloqueCategoria, bloqueModalidad, detPeriodo, bloqueDescripcion, bloqueHerr,
        bloqueEvidencia(clave),
    ];
}

// «Resultado o evidencia»: se pliega igual que los grupos de herramientas; se abre solo si ya tiene texto.
function bloqueEvidencia(clave) {
    const E = C.EVIDENCIA;
    const campoEv = campo({ clave, nombre: 'evidencia', etiqueta: E.resumen, opcional: true, placeholder: E.placeholder, area: true });
    $('label', campoEv).className = 'dp-solo-lector';                 // la etiqueta ya está en el resumen: se deja solo para lectores de pantalla
    const area = $('textarea', campoEv);
    const cuenta = el('span', { class: 'dpc-resumen' });
    const pintar = () => { cuenta.textContent = area.value.trim() ? E.cuenta : ''; };
    area.addEventListener('input', pintar);
    pintar();
    const det = el('details', { class: 'dpc-det dpc-evidencia', 'data-pinta': '', open: area.value.trim() ? true : null },
        el('summary', {}, E.resumen, el('span', { class: 'dp-opc', text: ' (opcional)' }), cuenta),
        el('small', { class: 'dp-ayuda', text: E.texto }), campoEv);
    det._pintar = pintar;
    return det;
}

// Experiencia: puesto, organización (opcional), periodo (opcional) y «¿Qué hiciste?» con ayuda guiada.
// El borrador no se escribe solo: el alumno completa cada frase tras un comienzo fijo (el verbo elegido, «La actividad consistía en»…),
// así la oración siempre concuerda y nunca se añade nada que no haya dicho.
export function camposExperiencia(clave) {
    const E = C.EXPERIENCIA, O = C.OFERTA_AYUDA;
    const ej = E.ejemplos[indiceEjemplo('experiencia', clave, E.ejemplos.length)];
    const base = 'x-' + clave.replace(/\W/g, '_');
    let pintarBorrador = () => '';

    const { det: detPeriodo, chk: chkSigue } = crearPeriodo({ clave, base, textoSigue: 'Sigo en esta actividad', alCambiar: () => pintarBorrador() });

    const areaCampo = campo({ clave, nombre: 'queHiciste', etiqueta: '¿Qué hiciste?', area: true, placeholder: 'Ej. ' + ej.hizo,
        ayuda: 'Empieza con un verbo y cuenta tu participación. Con 2 o 3 líneas basta.' });
    const area = $('textarea', areaCampo);

    // Pregunta 1: tipo de trabajo (hasta 3 verbos; solo vista, no se guarda)
    let verbos = [];
    const avisoVerbos = el('small', { class: 'dp-ayuda', text: `Puedes elegir hasta ${C.MAX_VERBOS_EXPERIENCIA}.` });
    const chips = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': 'Tipo de trabajo' });
    C.VERBOS_EXPERIENCIA.forEach((v, i) => {
        const b = el('button', { type: 'button', class: 'dpc-op', 'aria-pressed': 'false', text: v[0] });
        b.addEventListener('click', () => {
            if (verbos.includes(i)) verbos = verbos.filter((x) => x !== i);
            else if (verbos.length >= C.MAX_VERBOS_EXPERIENCIA) { avisoVerbos.textContent = `Elige hasta ${C.MAX_VERBOS_EXPERIENCIA}: con más, la frase se vuelve una lista.`; return; }
            else verbos = [...verbos, i];
            avisoVerbos.textContent = `Puedes elegir hasta ${C.MAX_VERBOS_EXPERIENCIA}.`;
            $$('.dpc-op', chips).forEach((x, j) => { const on = verbos.includes(j); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
            pintarBorrador();
        });
        chips.append(b);
    });

    // Preguntas 2 a 4: cada respuesta continúa un comienzo fijo, que cambia con el tiempo y los verbos elegidos
    const gCon = entradaCrece({ id: `${base}-c`, autocomplete: 'off', placeholder: 'Ej. ' + ej.contexto });
    const gHizo = entradaCrece({ id: `${base}-h`, autocomplete: 'off' });
    const gRes = entradaCrece({ id: `${base}-r`, autocomplete: 'off', placeholder: 'Ej. ' + ej.resultado });
    const preCon = el('span', { class: 'dpc-prefijo-txt' }), preHizo = el('span', { class: 'dpc-prefijo-txt' }), preRes = el('span', { class: 'dpc-prefijo-txt' });
    const borrador = el('div', { class: 'dpc-borrador', 'aria-live': 'polite' });
    const errGuia = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const pregunta = (id, etiqueta, entrada, ayuda, opc) => el('div', { class: 'dpc-pregunta' },
        el('label', { for: id }, etiqueta, opc ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null), entrada,
        ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null);
    const datos = () => ({ verbos, contexto: gCon.value, hizo: gHizo.value, resultado: gRes.value, sigue: chkSigue.checked });
    pintarBorrador = () => {
        const d = datos();
        preCon.textContent = d.sigue ? 'La actividad consiste en' : 'La actividad consistía en';
        const vs = verbosConjugados(verbos, d.sigue);
        preHizo.textContent = vs || (d.sigue ? 'Me encargo de' : 'Me encargué de');
        preRes.textContent = d.sigue ? 'Hasta ahora,' : 'Como resultado,';
        const v0 = verbos.length ? C.VERBOS_EXPERIENCIA[verbos[0]][3] : 'ordenar el material y registrar su uso en cada práctica';
        gHizo.placeholder = 'Ej. ' + v0;
        const t = armarBorradorExperiencia(d);
        borrador.textContent = t || 'Responde «en qué consistía» o «qué hiciste» y verás tu borrador aquí.';
        borrador.classList.toggle('vacio', !t);
        return t;
    };
    const guia = el('div', { class: 'dpc-guia', hidden: true },
        pregunta(`${base}-v`, '¿Qué tipo de trabajo hiciste?', el('div', {}, chips, avisoVerbos)),
        pregunta(`${base}-c`, '¿En qué consistía la actividad?', conPrefijo(preCon, gCon),
            'Contexto: qué era y para qué existía. Cuéntalo como si se lo explicaras a alguien que no estuvo ahí.'),
        pregunta(`${base}-h`, '¿Qué hiciste concretamente?', conPrefijo(preHizo, gHizo),
            'Tus acciones: lo que hiciste tú, no el grupo. Completa la frase de modo que encaje con el verbo que elegiste.'),
        pregunta(`${base}-r`, '¿Qué se logró?', conPrefijo(preRes, gRes),
            'Un resultado o aporte, si lo hubo. No hace falta una cifra; si no hubo un resultado claro, déjalo vacío.', true),
        bloqueBorrador(borrador, errGuia),
        el('div', { class: 'dpc-acciones-guia' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: C.OFERTA_AYUDA.revisar, onclick: async () => {
                const t = pintarBorrador();
                if (!t) { errGuia.textContent = 'Falta lo principal: en qué consistía la actividad o qué hiciste.'; errGuia.hidden = false; return; }
                if (area.value.trim() && !(await confirmarModal({ titulo: 'Reemplazar tu descripción', texto: 'Ya escribiste una descripción. Si usas el borrador, se reemplazará. Después podrás editarlo como quieras.', ok: 'Usar borrador' }))) return;
                area.value = t; area.dispatchEvent(new Event('input', { bubbles: true })); flush(clave);
                cerrarGuia(); area.focus();
            } }),
            el('span', { class: 'dp-ayuda', text: 'Después podrás cambiar lo que quieras: la última palabra es tuya.' })));
    [gCon, gHizo, gRes].forEach((n) => n.addEventListener('input', () => { errGuia.hidden = true; pintarBorrador(); }));

    // La oferta de ayuda se ve con el campo vacío; con texto queda un enlace pequeño
    const { boton: botonGuia, enlace } = ofertaAyuda(O.describir, () => abrirGuia());
    const actualizarOferta = () => {
        const tiene = area.value.trim().length > 0, abierta = !guia.hidden;
        botonGuia.hidden = tiene || abierta;
        enlace.hidden = !tiene || abierta;
    };
    function abrirGuia() { guia.hidden = false; botonGuia.setAttribute('aria-expanded', 'true'); actualizarOferta(); pintarBorrador(); ajustarCrecen(guia); gCon.focus(); }
    function cerrarGuia() { guia.hidden = true; botonGuia.setAttribute('aria-expanded', 'false'); actualizarOferta(); }
    guia.append(botonCerrarGuia(() => cerrarGuia()));
    area.addEventListener('input', actualizarOferta);
    const bloqueDescripcion = el('div', { 'data-pinta': '' }, areaCampo, el('div', { class: 'dpc-caminos' }, botonGuia, enlace), guia);
    bloqueDescripcion._pintar = actualizarOferta;
    pintarBorrador(); actualizarOferta();

    return [
        campo({ clave, nombre: 'puesto', etiqueta: 'Puesto o actividad', placeholder: 'Ej. ' + ej.puesto }),
        campo({ clave, nombre: 'organizacion', etiqueta: 'Organización o lugar', opcional: true, placeholder: 'Ej. ' + ej.org }),
        detPeriodo, bloqueDescripcion,
    ];
}

// Certificación o formación complementaria: nombre (tal como aparece en la constancia), institución, año, tipo y enlace, estos dos últimos opcionales.
export function camposCertificacion(clave) {
    const Cc = C.CERTIFICACIONES;
    const [ejNombre, ejInst] = Cc.ejemplos[indiceEjemplo('certificacion', clave, Cc.ejemplos.length)];
    const caja = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': 'Tipo (opcional)', 'data-pinta': '', 'data-sel': 'tipo', 'data-clave-sel': clave },
        ...C.TIPOS_CERTIFICACION.map((o) => el('button', {
            type: 'button', class: 'dpc-op', 'data-valor': o.id, 'aria-pressed': 'false', text: o.nombre, title: o.texto,
            onclick: () => {
                flush(clave);
                const actual = leerItem(clave);
                const nuevo = { ...actual }; if (actual.tipo === o.id) delete nuevo.tipo; else nuevo.tipo = o.id;     // sin tipo = no se guarda la clave
                D.guardarClave(clave, nuevo); E.alRefrescar(); pintarSel(caja);
            },
        })));
    caja._pintar = () => pintarSel(caja);
    pintarSel(caja);
    return [
        el('div', { class: 'dpc-fila-cert' },
            campo({ clave, nombre: 'nombre', etiqueta: 'Nombre', placeholder: 'Ej. ' + ejNombre }),
            campo({ clave, nombre: 'anio', etiqueta: 'Año', opcional: true, placeholder: '2025', extra: { inputmode: 'numeric', maxlength: '4' } })),
        campo({ clave, nombre: 'institucion', etiqueta: 'Quién lo dio', placeholder: 'Ej. ' + ejInst }),
        el('div', { class: 'dp-campo' }, el('span', { class: 'dpc-lab' }, 'Tipo', el('span', { class: 'dp-opc', text: ' (opcional)' })), caja,
            el('small', { class: 'dp-ayuda', text: Cc.tipos.cierre })),
        campo({ clave, nombre: 'enlace', etiqueta: 'Enlace de verificación', opcional: true, placeholder: 'https://…', ayuda: Cc.enlaceAyuda, validar: analizarEnlaceWeb, extra: { inputmode: 'url' } }),
        el('p', { class: 'dpc-aviso-priv', text: Cc.enlacePrivacidad }),
    ];
}

// Logro: campo → oferta de ayuda → pistas. El asistente guarda solo lo que se usa del borrador.
export function camposLogroTexto(clave) {
    const L = C.LOGROS, A = L.asistente, O = C.OFERTA_AYUDA;
    const base = 'l-' + clave.replace(/\W/g, '_');
    const areaCampo = campo({ clave, nombre: 'texto', etiqueta: 'Describe tu logro', area: true,
        placeholder: 'Ej. ' + L.ejemplos[indiceEjemplo('logro', clave, L.ejemplos.length)] });
    const area = $('textarea', areaCampo);

    let tipo = -1;       // solo vista, no se guarda; sin elegir se usa el primer tipo como base
    const chips = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': 'Tipo de logro' });
    const verbo = el('select', { id: `${base}-v`, 'aria-label': 'Verbo' });
    const gA = entradaCrece({ id: `${base}-a`, autocomplete: 'off' });
    const gB = entradaCrece({ id: `${base}-b`, autocomplete: 'off' });
    const preB = el('span', { class: 'dpc-prefijo-txt' });
    const borrador = el('div', { class: 'dpc-borrador', 'aria-live': 'polite' });
    const errGuia = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const T = () => A.tipos[tipo >= 0 ? tipo : 0];
    const pregunta = (id, etiqueta, entrada, ayuda, opc) => el('div', { class: 'dpc-pregunta' },
        el('label', { for: id }, etiqueta, opc ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null), entrada,
        ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null);
    const pintarTipo = () => {
        const t = T();
        verbo.replaceChildren(...t.verbos.map((v) => el('option', { value: v, text: v })));
        gA.placeholder = 'Ej. ' + t.a; gB.placeholder = 'Ej. ' + t.b; preB.textContent = t.conector;
    };
    const pintarBorrador = () => {
        const t = T();
        const x = armarBorradorLogro({ verbo: verbo.value, a: gA.value, conector: t.conector, b: gB.value });
        borrador.textContent = x || 'Completa «qué hiciste o conseguiste» y verás tu borrador aquí.';
        borrador.classList.toggle('vacio', !x);
        return x;
    };
    A.tipos.forEach((t, i) => {
        const b = el('button', { type: 'button', class: 'dpc-op', 'aria-pressed': 'false', text: t.nombre });
        b.addEventListener('click', () => {
            tipo = tipo === i ? -1 : i;
            $$('.dpc-op', chips).forEach((x, j) => { const on = j === tipo; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
            pintarTipo(); pintarBorrador();
        });
        chips.append(b);
    });
    const guia = el('div', { class: 'dpc-guia', hidden: true },
        pregunta(`${base}-t`, A.pregTipo, chips, A.ayudaTipo, true),
        pregunta(`${base}-v`, A.pregHice, el('div', { class: 'dpc-fila-verbo' }, verbo, gA), A.ayudaHice),
        pregunta(`${base}-b`, A.pregAlcance, conPrefijo(preB, gB), A.ayudaAlcance, true),
        bloqueBorrador(borrador, errGuia),
        el('p', { class: 'dp-suave dpc-parcial', text: A.cierre }),
        el('div', { class: 'dpc-acciones-guia' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: C.OFERTA_AYUDA.revisar, onclick: async () => {
                const x = pintarBorrador();
                if (!x) { errGuia.textContent = 'Falta lo principal: qué hiciste o conseguiste.'; errGuia.hidden = false; return; }
                if (area.value.trim() && !(await confirmarModal({ titulo: 'Reemplazar tu descripción', texto: 'Ya escribiste una descripción. Si usas el borrador, se reemplazará. Después podrás editarlo como quieras.', ok: 'Usar borrador' }))) return;
                area.value = x; area.dispatchEvent(new Event('input', { bubbles: true })); flush(clave);
                cerrar(); area.focus();
            } }),
            botonCerrarGuia(() => cerrar())));
    [verbo, gA, gB].forEach((n) => n.addEventListener('input', () => { errGuia.hidden = true; pintarBorrador(); }));

    const { boton, enlace } = ofertaAyuda(O.redactar, () => abrir());
    const actualizar = () => {
        const tiene = area.value.trim().length > 0, abierta = !guia.hidden;
        boton.hidden = tiene || abierta; enlace.hidden = !tiene || abierta;
    };
    function abrir() { guia.hidden = false; boton.setAttribute('aria-expanded', 'true'); actualizar(); pintarBorrador(); ajustarCrecen(guia); gA.focus(); }
    function cerrar() { guia.hidden = true; boton.setAttribute('aria-expanded', 'false'); actualizar(); }
    area.addEventListener('input', actualizar);
    pintarTipo(); pintarBorrador(); actualizar();
    const bloque = el('div', { 'data-pinta': '' }, areaCampo, el('div', { class: 'dpc-caminos' }, boton, enlace), guia);
    bloque._pintar = actualizar;
    return [bloque];
}
