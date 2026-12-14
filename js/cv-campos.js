// js/cv-campos.js — Formularios de las tarjetas del CV Profesional: Proyecto (con sus guías de ayuda para redactar).

import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=14';
import { armarBorrador, gruposDesde, aplanarHerramientas, todasLasHerramientas, textoPeriodo, normalizarFecha } from './desarrollo-redaccion.js?v=5';
import { $, $$, D, ajustarCrecen, bloqueBorrador, botonCerrarGuia, campo, campoConLista, conPrefijo, confirmarModal, el, entradaCrece, flush, marcarEstado, ofertaAyuda } from './cv-base.js?v=4';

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
const ejemplosAsignados = { proyecto: new Map(), experiencia: new Map() };
const LISTA_DE_TIPO = { proyecto: 'proyectos', experiencia: 'experiencias' };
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

