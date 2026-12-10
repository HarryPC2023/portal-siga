// js/cv-profesional.js — Constructor del CV Profesional (siete pasos, semáforo, vista previa A4 e impresión).
//
// Principios:
//  • Los datos viven en SigaEstado (módulo «desarrollo»), vía js/desarrollo-estado.js. Aquí no hay tablas ni mecanismos propios.
//  • Autoguardado: se guarda mientras escribe. En cada tarjeta se ve «Guardando…» y «✓ Guardado»; los fallos y conflictos se avisan aparte.
//  • NUNCA se reconstruye el formulario cuando llega un cambio de otro dispositivo: solo se actualizan los campos
//    que el alumno no está escribiendo (ni tiene cambios sin guardar). Las listas se concilian elemento por elemento.
//  • El CV es una copia propia: el paso «Formación» copia datos de SIGA pero jamás escribe en el perfil académico.
import { armarSemilla, abrirEnHistorias } from './entrevista-semilla.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { supabase } from './auth-siga.js?v=9';
import { CLAVE_DATOS, CLAVE_FORMACION, CLAVE_AJUSTES, CLAVE_PERFIL } from './desarrollo-estado.js?v=3';
import { evaluarCV, analizarEnlaceWeb } from './desarrollo-reglas.js?v=2';
import { crearHub, calcularHub } from './cv-hub.js?v=2';
import { E } from './cv-estado.js?v=1';
import * as C from './desarrollo-contenido.js?v=9';
import { htmlItemPrevia } from './cv-documento.js?v=4';
import { htmlHoja, DISENOS, COLORES, disenoDe, colorDe, variablesHoja, NOTA_FOTO, NOTA_FOTO_SILUETA, NOTA_FOTO_MONOGRAMA, AVISO_UNA_HOJA, AVISO_FOTO_NO_GUARDADA, AVISO_FOTO_ERROR } from './cv-disenos.js?v=4';
import { ajustarAUnaHoja, PARAMS_BASE } from './cv-ajuste.js?v=1';
import { armarBorradorPerfil, detalleIdioma } from './desarrollo-redaccion.js?v=2';
import { leerDatosSiga } from './desarrollo-siga.js?v=1';
import { FACULTADES } from '../intranotas/facultades-datos.js';
import { $, $$, D, ajustarCrecen, bloqueBorrador, botonCerrarGuia, campo, campoConLista, confirmarModal, el, entradaCrece, esVacio, flush, flushTodo, limpiarSucios, marcarEstado, ofertaAyuda, quitarToast, recolectar, sinTildes, sincronizarCampos, toast } from './cv-base.js?v=1';
import { camposCertificacion, camposExperiencia, camposLogroTexto, camposProyecto, leerItem } from './cv-campos.js?v=1';

// El perfil de SIGA guarda la carrera por su id («sistemas»); aquí se convierte en su nombre completo («Ingeniería de Sistemas»).
// Todas las carreras de la UNI (nombre completo), con su facultad como descripción en la lista.
const CARRERAS = FACULTADES.flatMap((f) => f.carreras.map((c) => ({ nombre: c.nombre, facultad: f.nombre })));
const listaCarreras = { catalogo: CARRERAS.map((c) => c.nombre), descripcion: (n) => (CARRERAS.find((c) => c.nombre === n) || {}).facultad || '' };
const resolverCarrera = (id) => { for (const f of FACULTADES) { const c = f.carreras.find((x) => x.id === id); if (c) return c.nombre; } return ''; };



// ───────────── estado de la pantalla ─────────────
const SECCION_DE_PASO = { datos: 'datos', formacion: 'formacion', proyectos: 'proyectos', habilidades: 'habilidades', certificaciones: 'certificaciones', logros: 'logros', experiencia: 'experiencia', perfil: 'perfil' };
const TIPO_DE_PASO = { proyectos: 'proyecto', certificaciones: 'certificacion', logros: 'logro', experiencia: 'experiencia' };
const COLECCION = { proyecto: 'proyectos', certificacion: 'certificaciones', logro: 'logros', experiencia: 'experiencias', habilidad: 'habilidades' };




// ───────────── borrar todo: por paso y de todo el CV (con confirmación y «Deshacer») ─────────────
const BORRABLE = {
    datos: { claves: [CLAVE_DATOS] }, formacion: { claves: [CLAVE_FORMACION] }, perfil: { claves: [CLAVE_PERFIL] },
    proyectos: { tipo: 'proyecto' }, habilidades: { tipo: 'habilidad' }, certificaciones: { tipo: 'certificacion' }, logros: { tipo: 'logro' }, experiencia: { tipo: 'experiencia' },
};
// Formación no se borra del todo: queda vacía y marcada, para que SIGA no vuelva a prellenarla sola (el botón «Restablecer datos de SIGA» sigue ahí).
const FORMACION_VACIA = { universidad: '', carrera: '', ingreso: '', cursos: [], promedio: '', sinSiga: true };

// Lo que hay guardado en esos pasos: [{ clave, valor }]
function guardadoDe(ids, conAjustes) {
    const todo = D.leerCV(), res = [];
    for (const id of ids) {
        const b = BORRABLE[id]; if (!b) continue;
        if (b.claves) b.claves.forEach((clave) => { const v = D.leerClave(clave); if (v !== undefined) res.push({ clave, valor: JSON.parse(JSON.stringify(v)) }); });
        else (todo[COLECCION[b.tipo]] || []).forEach(({ id: eid, ...valor }) => res.push({ clave: D.claveDe(b.tipo, eid), valor: JSON.parse(JSON.stringify(valor)) }));
    }
    if (conAjustes) { const v = D.leerClave(CLAVE_AJUSTES); if (v !== undefined) res.push({ clave: CLAVE_AJUSTES, valor: JSON.parse(JSON.stringify(v)) }); }
    return res;
}

function borrarPasos(ids, { nombre, mensaje, conAjustes }) {
    flushTodo();
    const snap = guardadoDe(ids, conAjustes);
    if (!snap.some((x) => !esVacio({ ...x.valor, sinSiga: false }))) { toast({ id: 'borrado', texto: `No hay nada escrito en ${nombre}.` }); return; }
    for (const { clave } of snap) {
        if (clave === CLAVE_FORMACION) D.guardarClave(clave, { ...FORMACION_VACIA });
        else D.borrarClave(clave);
    }
    E.cv = D.leerCV(); refrescarMemoria(); dibujarPaso();
    toast({ id: 'borrado', texto: mensaje || `Listo. Se borró lo de ${nombre}.`, boton: 'Deshacer', alBoton: () => {
        for (const { clave, valor } of snap) D.guardarClave(clave, valor);
        E.cv = D.leerCV(); refrescarMemoria(); dibujarPaso();
    } });
}

// Pide confirmar ahí mismo (sin ventana emergente), justo debajo de `ancla`.
function confirmarBorrado(ancla, { ids, nombre, titulo, texto, mensaje, conAjustes }) {
    $$('.dpc-conf-borrar').forEach((n) => n.remove());
    const bNo = el('button', { type: 'button', class: 'dp-btn', text: 'Cancelar' });
    const bSi = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Sí, borrar' });
    const caja = el('div', { class: 'dpc-conf-borrar', role: 'alertdialog', 'aria-label': titulo },
        el('strong', { text: titulo }), el('p', { text: texto }), el('div', { class: 'dp-acciones' }, bSi, bNo));
    bNo.addEventListener('click', () => { caja.remove(); if (ancla.focus) ancla.focus(); });
    bSi.addEventListener('click', () => { caja.remove(); borrarPasos(ids, { nombre, mensaje, conAjustes }); });
    ancla.after(caja);
    bNo.focus();
}

function botonBorrarPaso(p, nav) {
    const lista = !!BORRABLE[p.id].tipo;
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo' });
    b.addEventListener('click', () => confirmarBorrado(nav, {
        ids: [p.id], nombre: p.titulo,
        titulo: `¿Borrar todo lo que escribiste en ${p.titulo}?`,
        texto: (lista ? 'Se quitan todos los elementos de esta lista en este CV.' : 'Se vacían estos campos en este CV.') + (p.id === 'formacion' ? ' Tu perfil de SIGA no se modifica.' : '') + ' Después tendrás unos segundos para deshacerlo.',
    }));
    return b;
}

function zonaBorrarTodo() {
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo mi CV' });
    b.addEventListener('click', () => confirmarBorrado(b, {
        ids: Object.keys(BORRABLE), nombre: 'tu CV', conAjustes: true, mensaje: 'Listo. Se borró todo tu CV.',
        titulo: '¿Borrar todo tu CV?',
        texto: 'Se vacían todos los pasos. Como el CV se guarda en tu cuenta, también se borra en tu celular y en tus otros dispositivos. Tu foto y tu perfil de SIGA no se modifican. Después tendrás unos segundos para deshacerlo.',
    }));
    return el('div', { class: 'dpc-zona-borrar' },
        el('strong', { text: '¿Quieres empezar de cero?' }),
        el('p', { class: 'dp-suave', text: 'Borra todo lo escrito en todos los pasos: datos, formación, proyectos, habilidades, certificaciones, logros, experiencia y perfil.' }), b);
}

// ───────────── tarjetas de las colecciones (proyectos, logros, experiencia) ─────────────
// ───────────── proyecto: categoría, equipo, periodo, descripción guiada y herramientas ─────────────


// ───────────── ejemplos rotativos (solo vista: nunca se guardan en el CV) ─────────────

const CAMPOS_TARJETA = {
    proyecto: (clave) => camposProyecto(clave),
    certificacion: (clave) => camposCertificacion(clave),
    logro: (clave) => [
        ...camposLogroTexto(clave),
        el('div', { class: 'dpc-pistas' }, el('strong', { text: C.LOGROS.pistas.titulo + ':' }),
            el('div', {}, C.LOGROS.pistas.items.map((t) => el('span', { class: 'dpc-pista', text: t })))),
        campo({
            clave, nombre: 'respaldo', etiqueta: C.LOGROS.respaldo.etiqueta, opcional: true, placeholder: C.LOGROS.respaldo.placeholder, ayuda: C.LOGROS.respaldo.pista,
            validar: (v) => (/^\s*[a-z][a-z0-9+.-]*:/i.test(v) ? analizarEnlaceWeb(v) : null),
        }),
        el('p', { class: 'dpc-aviso-priv', text: C.LOGROS.respaldo.privacidad }),
    ],
    experiencia: (clave) => camposExperiencia(clave),
};
const ROTULO = { proyecto: 'Proyecto', certificacion: 'Certificación', logro: 'Logro', experiencia: 'Experiencia' };

const PRIMER_CAMPO = { proyecto: 'nombre', certificacion: 'nombre', logro: 'texto', experiencia: 'puesto' };
const SIN_TITULO = { proyecto: 'sin nombre todavía', certificacion: 'sin nombre todavía', logro: 'sin descripción todavía', experiencia: 'sin puesto todavía' };
const plegadas = new Set();        // ids de tarjetas plegadas (solo vista: no se guarda en la base)
const plegadoInicial = new Set();  // tipos de lista cuyo plegado de arranque ya se aplicó en esta carga de la página

// Aviso suave de «empieza con lo que hiciste». Solo se enciende ante aperturas que claramente NO son un verbo (artículos, preposiciones,
// sustantivos como «Proyecto» o terminados en -ción / -miento / -idad): ante la duda no avisa, porque un aviso equivocado molesta más de lo que ayuda.
const DESC_VERBO = { proyecto: 'queHiciste', experiencia: 'queHiciste' };
const APERTURA_SIN_VERBO = new Set(('el la los las un una unos unas lo mi mis su sus este esta estos estas ese esa para por con sin en de del al a y o que como sobre segun '
    + 'durante mediante cuando donde tambien ademas actualmente parte soy estudiante miembro responsable encargado encargada '
    + 'proyecto informe sistema analisis prototipo encuesta propuesta plataforma aplicacion herramienta actividad curso tarea funcion rol responsabilidad').split(' '));
const avisoVerboCerrado = new Set();        // «clave|campo» donde el alumno ya pulsó «Entendido» (solo esta sesión)
function empiezaSinVerbo(texto) {
    const m = String(texto || '').trim().replace(/^[\s\-–—•*·"«¿¡(\d.)]+/u, '').match(/^\p{L}+/u);
    if (!m) return false;
    const w = sinTildes(m[0]);
    return APERTURA_SIN_VERBO.has(w) || /(cion|sion|miento|idad|ismo)$/.test(w);
}
function pintarPistaVerbo(tipo, area) {
    const cont = area.closest('.dp-campo'), llave = `${area.dataset.clave}|${area.dataset.campo}`;
    if (!cont) return;
    const hay = cont.querySelector('.dpc-pista-verbo');
    const debe = empiezaSinVerbo(area.value) && !avisoVerboCerrado.has(llave);
    if (!debe) { if (hay) hay.remove(); return; }
    if (hay) return;
    cont.append(el('div', { class: 'dpc-pista-verbo', role: 'status' },
        el('span', { text: '💡 ' + C.PISTA_VERBO.texto }),
        el('button', { type: 'button', class: 'dp-btn-texto', text: C.PISTA_VERBO.boton, onclick: () => { avisoVerboCerrado.add(llave); pintarPistaVerbo(tipo, area); } })));
}

function textoResumen(tipo, clave) {
    const v = String((D.leerClave(clave) || {})[PRIMER_CAMPO[tipo]] || '').trim().replace(/\s+/g, ' ');
    return v ? (v.length > 60 ? v.slice(0, 57) + '…' : v) : SIN_TITULO[tipo];
}

function aplicarPliegue(tarjeta, tipo, clave) {
    const plegada = plegadas.has(tarjeta.dataset.id);
    const cuerpo = $('.dp-tarjeta-cuerpo', tarjeta), boton = $('.dp-tarjeta-toggle', tarjeta);
    cuerpo.hidden = plegada;
    boton.setAttribute('aria-expanded', String(!plegada));
    $('.dp-tarjeta-flecha', tarjeta).textContent = plegada ? '▸' : '▾';
    const est = $('[data-guardado]', tarjeta);
    if (est && est.dataset.guardado === 'reposo') est.hidden = plegada;      // plegada y sin cambios: basta con el título
    const res = $('.dp-tarjeta-resumen', tarjeta);
    res.hidden = !plegada;
    if (plegada) res.textContent = '· ' + textoResumen(tipo, clave);
}

function crearTarjeta(tipo, item) {
    const clave = D.claveDe(tipo, item.id);
    const titulo = el('strong', { class: 'dp-tarjeta-num' });
    const accion = el('span', { class: 'dp-quitar' });
    const mostrarQuitar = () => {
        accion.replaceChildren(el('button', { type: 'button', class: 'dp-btn-texto', text: 'Quitar', onclick: preguntar }));
    };
    const preguntar = () => {
        accion.replaceChildren(
            el('span', { class: 'dp-quitar-q', text: '¿Quitar? ' }),
            el('button', { type: 'button', class: 'dp-btn-texto dp-peligro', text: 'Sí', onclick: () => quitar(tipo, item.id, clave) }),
            el('button', { type: 'button', class: 'dp-btn-texto', text: 'No', onclick: mostrarQuitar }));
    };
    mostrarQuitar();
    const G = C.GUARDADO[tipo];
    const estado = el('span', { class: 'dp-guardado', 'data-guardado': 'reposo', role: 'status', text: C.GUARDADO.reposo });
    const cierre = G ? el('div', { class: 'dpc-guardar' },
        el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: G.boton, onclick: () => guardarTarjeta(tipo, item.id, clave) }),
        el('small', { class: 'dp-ayuda', text: C.GUARDADO.nota }),
        el('small', { class: 'dp-error', role: 'alert', hidden: true, 'data-falta': '' })) : null;
    const previa = (tipo === 'proyecto' || tipo === 'experiencia') ? bloquePrevia(tipo, clave) : null;
    // «Usar como punto de partida para una historia»: solo lleva el nombre y la descripción como texto a Mis historias. No guarda nada.
    const aHistoria = (tipo === 'proyecto' || tipo === 'experiencia') ? el('div', { class: 'dpc-historia' },
        el('button', { type: 'button', class: 'dp-btn', text: 'Usar como punto de partida para una historia', onclick: () => {
            const v = recolectar(clave) || leerItem(clave);
            const sem = armarSemilla(v[PRIMER_CAMPO[tipo]], v[DESC_VERBO[tipo]]);
            if (!sem) { aviso.hidden = false; return; }
            abrirEnHistorias(sem);
        } }),
        el('small', { class: 'dp-ayuda', text: 'Se abre Mis historias con tu texto para que lo desarrolles. No se cambia nada de tu CV y no toda experiencia necesita ser una historia.' })) : null;
    const aviso = aHistoria ? el('small', { class: 'dp-error', role: 'alert', hidden: true, text: 'Escribe primero el nombre o la descripción para usarlos como punto de partida.' }) : null;
    if (aHistoria) aHistoria.append(aviso);
    const cuerpo = el('div', { class: 'dp-tarjeta-cuerpo', id: `dp-cuerpo-${item.id}` }, ...CAMPOS_TARJETA[tipo](clave), previa, cierre, aHistoria);
    if (previa) { cuerpo.addEventListener('input', previa._pintar); cuerpo.addEventListener('change', previa._pintar); }
    if (DESC_VERBO[tipo]) {      // el aviso se evalúa al salir del campo, no mientras escribe
        cuerpo.addEventListener('focusout', (e) => { if (e.target.matches && e.target.matches(`textarea[data-campo="${DESC_VERBO[tipo]}"]`)) pintarPistaVerbo(tipo, e.target); });
    }
    const boton = el('button', {
        type: 'button', class: 'dp-tarjeta-toggle', 'aria-controls': cuerpo.id, 'aria-expanded': 'true',
        title: 'Plegar o desplegar',
    }, el('span', { class: 'dp-tarjeta-flecha', 'aria-hidden': 'true', text: '▾' }), titulo, el('span', { class: 'dp-tarjeta-resumen', hidden: true }));
    const tarjeta = el('div', { class: 'dp-tarjeta', 'data-id': item.id, 'data-clave': clave }, el('div', { class: 'dp-tarjeta-cab' }, boton, estado, accion), cuerpo);
    boton.addEventListener('click', () => {
        if (plegadas.has(item.id)) plegadas.delete(item.id);
        else { plegadas.add(item.id); if (cuerpo.contains(document.activeElement)) boton.focus(); }
        aplicarPliegue(tarjeta, tipo, clave);
        pintarBarra(tipo);
    });
    aplicarPliegue(tarjeta, tipo, clave);
    return tarjeta;
}

// «Así se verá en tu CV»: el mismo HTML que se imprime, con lo que hay escrito ahora mismo (aunque aún no se haya guardado).
function bloquePrevia(tipo, clave) {
    const P = C.PREVIA, T = P[tipo];
    const cuerpo = el('div', { class: 'dpc-previa-cv' });
    const pintar = () => {
        const html = htmlItemPrevia(tipo, recolectar(clave) || leerItem(clave));
        if (html) cuerpo.innerHTML = html;                          // el HTML sale de htmlItemPrevia, que escapa todo lo escrito
        else cuerpo.replaceChildren(el('p', { class: 'dpc-previa-vacio', text: T.vacio }));
    };
    const caja = el('div', { class: 'dpc-previa', 'data-previa': '', 'data-pinta': '', role: 'group', 'aria-label': P.titulo },
        el('div', { class: 'dpc-previa-cab' }, el('strong', { text: P.titulo }), el('span', { text: P.vivo })),
        cuerpo, el('small', { class: 'dpc-previa-nota', text: T.nota }));
    caja._pintar = pintar;
    pintar();
    return caja;
}

// «Registrar proyecto / experiencia / logro»: los datos ya se guardan solos; este botón los registra, cierra la tarjeta y la deja en la lista.
function guardarTarjeta(tipo, id, clave) {
    const G = C.GUARDADO[tipo];
    const tarjeta = $(`.dp-tarjeta[data-id="${id}"]`);
    if (!tarjeta || !G) return;
    flush(clave);
    const falta = $('[data-falta]', tarjeta);
    if (!String((D.leerClave(clave) || {})[PRIMER_CAMPO[tipo]] || '').trim()) {
        falta.textContent = G.falta; falta.hidden = false;
        const campoPrimero = $(`[data-clave="${clave}"][data-campo="${PRIMER_CAMPO[tipo]}"]`, tarjeta);
        if (campoPrimero) { campoPrimero.focus(); campoPrimero.addEventListener('input', () => { falta.hidden = true; }, { once: true }); }
        return;
    }
    falta.hidden = true;
    marcarEstado(clave, 'guardado');
    plegadas.add(id);
    aplicarPliegue(tarjeta, tipo, clave);
    pintarBarra(tipo);
    tarjeta.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    toast({ id: 'guardado', texto: G.ok });
}

function quitar(tipo, id, clave) {
    clearTimeout(E.temporizadores.get(clave)); E.temporizadores.delete(clave); limpiarSucios(clave);
    D.quitarElemento(tipo, id);
    const tarjeta = $(`.dp-tarjeta[data-id="${id}"]`);
    if (tarjeta) tarjeta.remove();                  // el alumno acaba de pedirlo: se quita aunque el foco esté dentro
    E.cv = D.leerCV();
    conciliar();
    refrescarMemoria();
}

// Concilia una lista: crea las tarjetas que faltan, quita las que ya no existen y NO toca las que se están escribiendo.
function reconciliarLista(tipo) {
    const cont = $(`[data-lista="${tipo}"]`);
    if (!cont) return;
    const items = E.cv[COLECCION[tipo]];
    const existentes = new Map($$('.dp-tarjeta', cont).map((t) => [t.dataset.id, t]));
    const ids = new Set(items.map((i) => i.id));
    for (const [id, tarjeta] of existentes) if (!ids.has(id) && !tarjeta.contains(document.activeElement)) { tarjeta.remove(); existentes.delete(id); }
    items.forEach((item, i) => {
        if (!existentes.has(item.id)) {
            const t = crearTarjeta(tipo, item);
            cont.insertBefore(t, cont.querySelectorAll('.dp-tarjeta')[i] || null);
            existentes.set(item.id, t);
        }
    });
    $$('.dp-tarjeta', cont).forEach((t, i) => {
        $('.dp-tarjeta-num', t).textContent = `${ROTULO[tipo]} ${i + 1}`;
        if (plegadas.has(t.dataset.id)) aplicarPliegue(t, tipo, D.claveDe(tipo, t.dataset.id));
    });
    if (tipo === 'proyecto') pintarSugerenciaProyectos();
    const vacio = $(`[data-vacio="${tipo}"]`);
    if (vacio) vacio.hidden = cont.querySelectorAll('.dp-tarjeta').length > 0;
    pintarBarra(tipo);
    sincronizarCampos(cont);
}

// «Plegar todo» / «Desplegar todo»: solo se ve con 3 o más tarjetas. El pliegue es solo de vista (no se guarda).
function pintarBarra(tipo) {
    const barra = $(`[data-barra="${tipo}"]`), cont = $(`[data-lista="${tipo}"]`);
    if (!barra || !cont) return;
    const ts = $$('.dp-tarjeta', cont);
    barra.hidden = ts.length < 3;
    const todasPlegadas = ts.length > 0 && ts.every((t) => plegadas.has(t.dataset.id));
    const b = $('button', barra);
    b.textContent = todasPlegadas ? 'Desplegar todo' : 'Plegar todo';
    b.dataset.accion = todasPlegadas ? 'desplegar' : 'plegar';
}

function plegarTodas(tipo, plegar) {
    const cont = $(`[data-lista="${tipo}"]`);
    if (!cont) return;
    $$('.dp-tarjeta', cont).forEach((t) => {
        if (plegar) plegadas.add(t.dataset.id); else plegadas.delete(t.dataset.id);
        aplicarPliegue(t, tipo, D.claveDe(tipo, t.dataset.id));
    });
    pintarBarra(tipo);
}

function bloqueLista(tipo, { vacio, botonTexto, base }) {
    const cont = el('div', { class: 'dp-lista', 'data-lista': tipo });
    const aviso = el('p', { class: 'dp-vacio', 'data-vacio': tipo, text: vacio });
    const boton = el('button', {
        type: 'button', class: 'dp-btn dp-btn-agregar', text: botonTexto,
        onclick: () => {
            const previas = $$('.dp-tarjeta', cont).map((t) => t.dataset.id);
            const nuevo = D.nuevoElemento(tipo, base);
            refrescarMemoria();
            reconciliarLista(tipo);
            previas.forEach((id) => {                       // las anteriores se pliegan: queda abierta solo la nueva
                plegadas.add(id);
                const anterior = $(`.dp-tarjeta[data-id="${id}"]`, cont);
                if (anterior) aplicarPliegue(anterior, tipo, D.claveDe(tipo, id));
            });
            pintarBarra(tipo);
            const t = $(`.dp-tarjeta[data-id="${nuevo.id}"]`, cont);
            const primero = t && $('input, textarea', t);
            if (primero) primero.focus();
        },
    });
    const barra = el('div', { class: 'dp-lista-barra', 'data-barra': tipo, hidden: true },
        el('button', { type: 'button', class: 'dp-btn-texto', text: 'Plegar todo', onclick: (e) => plegarTodas(tipo, e.currentTarget.dataset.accion !== 'desplegar') }));
    const pie = el('div', { class: 'dp-lista-pie' }, boton, barra);      // «+ Añadir» a la izquierda y «Plegar todo» a la derecha, a la vista donde se trabaja
    const bloque = el('div', {}, aviso, cont, pie);
    queueMicrotask(() => {
        // Al abrir la página con 2 o más tarjetas guardadas, arrancan todas plegadas (una lista larga abierta cansa); solo la primera vez por lista.
        if (!plegadoInicial.has(tipo)) {
            plegadoInicial.add(tipo);
            const guardadas = E.cv[COLECCION[tipo]] || [];
            if (guardadas.length >= 2) guardadas.forEach((i) => plegadas.add(i.id));
        }
        reconciliarLista(tipo);
    });
    return bloque;
}

// ───────────── contenido de cada paso ─────────────
function pasoDatos() {
    const c = CLAVE_DATOS;
    return el('div', {},
        campo({ clave: c, nombre: 'nombre', etiqueta: 'Nombre completo', placeholder: 'Nombre y apellidos', extra: { autocomplete: 'name' } }),
        campo({ clave: c, nombre: 'correo', etiqueta: 'Correo electrónico', placeholder: 'nombre@correo.com', tipo: 'email', extra: { autocomplete: 'email' } }),
        campo({ clave: c, nombre: 'telefono', etiqueta: 'Teléfono', placeholder: '987 654 321', tipo: 'tel', extra: { autocomplete: 'tel' } }),
        campo({ clave: c, nombre: 'linkedin', etiqueta: 'LinkedIn', opcional: true, placeholder: 'linkedin.com/in/tu-usuario', ayuda: 'Si no tienes, déjalo vacío.' }),
        campo({ clave: c, nombre: 'github', etiqueta: 'GitHub', opcional: true, placeholder: 'github.com/tu-usuario', ayuda: 'Si no tienes, déjalo vacío.' }),
        campo({ clave: c, nombre: 'distrito', etiqueta: 'Distrito', opcional: true, placeholder: 'Por ejemplo: Rímac' }));
}

// Avisos junto a los años de Formación: solo orientan, nunca impiden escribir.
const avisoAnio = (v) => (String(v).trim() && !/^\d{4}$/.test(String(v).trim()) ? { nivel: 'aviso', mensaje: 'Escribe el año con 4 dígitos, por ejemplo 2027.' } : null);
const avisoOrden = (entradaIngreso, egreso) => {
    const i = String(entradaIngreso ? entradaIngreso.value : '').trim(), e = String(egreso).trim();
    return /^\d{4}$/.test(i) && /^\d{4}$/.test(e) && Number(e) < Number(i) ? { nivel: 'error', mensaje: 'El año de egreso es anterior al de ingreso.' } : null;
};
function casillaEgresado(c) {
    const chk = el('input', { type: 'checkbox', id: 'f-egresado' });
    chk.dataset.clave = c; chk.dataset.campo = 'egresado';
    chk.checked = !!(D.leerClave(c) || {}).egresado;
    chk.addEventListener('change', () => { E.sucios.add(`${c}|egresado`); flush(c); });
    return chk;
}

function pasoFormacion() {
    const c = CLAVE_FORMACION;
    const marca = el('span', { class: 'dp-etiqueta-siga', 'data-marca-siga': '' });
    const actualizarMarca = () => { marca.hidden = !(D.leerClave(c) || {}).desdeSiga; marca.textContent = 'Prellenado desde SIGA · editable'; };
    actualizarMarca();
    const restablecer = el('button', {
        type: 'button', class: 'dp-btn dp-btn-chico', text: 'Restablecer datos de SIGA',
        onclick: async () => {
            const s = await leerDatosSiga(supabase, { resolverCarrera });
            const nombres = [s.universidad && 'universidad', s.carrera && 'carrera', s.ingreso && 'año de ingreso'].filter(Boolean);
            const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
            const si = await confirmarModal({
                titulo: 'Restablecer datos de SIGA',
                texto: `Volveremos a copiar de tu perfil de SIGA: ${lista}. Lo que hayas editado en esos campos se reemplazará. Tus cursos y tu promedio no cambian, y tu perfil de SIGA tampoco.`,
                ok: 'Restablecer',
            });
            if (!si) return;
            flush(c);
            const actual = D.leerClave(c) || {};
            const nuevo = { ...actual, universidad: s.universidad || actual.universidad || '', carrera: s.carrera || actual.carrera || '', ingreso: s.ingreso || actual.ingreso || '', desdeSiga: true, sinSiga: false };
            limpiarSucios(c);
            D.guardarClave(c, nuevo);
            refrescarMemoria();
            sincronizarCampos($('#dpPanel'));
            actualizarMarca();
        },
    });
    // Primera vez: copiar lo que SIGA ya sabe. No pisa nada que el alumno haya escrito mientras tanto.
    // También se completa si la carrera quedó vacía (por ejemplo, un CV iniciado antes de que SIGA la leyera); nunca pisa lo escrito.
    const previo = D.leerClave(c);
    if (previo === undefined || (!String(previo.carrera || '').trim() && !previo.sinSiga)) {
        leerDatosSiga(supabase, { resolverCarrera }).then((s) => {
            const actual = D.leerClave(c);
            if (actual === undefined) {
                D.guardarClave(c, { universidad: s.universidad, carrera: s.carrera, ingreso: s.ingreso, cursos: [], promedio: '', desdeSiga: true });
            } else {
                const mezcla = { ...actual };
                let cambio = false;
                for (const k of ['universidad', 'carrera', 'ingreso']) if (!mezcla[k] && s[k]) { mezcla[k] = s[k]; cambio = true; }
                if (cambio) D.guardarClave(c, mezcla);
            }
            refrescarMemoria();
            if ($('#dpPanel') && $('[data-clave="cv:formacion"]')) { sincronizarCampos($('#dpPanel')); actualizarMarca(); }
        });
    }
    return el('div', {},
        el('div', { class: 'dp-fila-siga' }, marca, restablecer),
        campo({ clave: c, nombre: 'universidad', etiqueta: 'Universidad', placeholder: 'Universidad Nacional de Ingeniería' }),
        campo({ clave: c, nombre: 'carrera', etiqueta: 'Carrera', placeholder: C.FORMACION.carrera, lista: listaCarreras, ayuda: 'Elige de la lista o escribe la tuya.' }),
        el('div', { class: 'dpc-fechas' },
            campo({ clave: c, nombre: 'ingreso', etiqueta: 'Año de ingreso', placeholder: '2023', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' }, validar: (v) => avisoAnio(v) }),
            campo({ clave: c, nombre: 'egreso', etiqueta: 'Año de egreso', placeholder: '2027', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' },
                validar: (v) => avisoAnio(v) || avisoOrden($('input[data-campo="ingreso"]', $('#dpPanel') || document), v) })),
        el('label', { class: 'dp-casilla', for: 'f-egresado' }, casillaEgresado(c), ' Ya egresé'),
        el('small', { class: 'dp-ayuda', text: C.FORMACION.ayudaPeriodo }),
        campo({ clave: c, nombre: 'cursos', etiqueta: 'Cursos relevantes', opcional: true, placeholder: C.FORMACION.cursos[sumaTexto((D.leerClave(c) || {}).carrera) % C.FORMACION.cursos.length], ayuda: 'Separa con comas. Hasta 5, relacionados con el puesto al que postulas.' }),
        campo({ clave: c, nombre: 'promedio', etiqueta: 'Promedio académico', opcional: true, placeholder: 'Déjalo vacío si no deseas incluirlo' }));
}

function pintarSugerenciaProyectos() {
    const caja = $('[data-sug-proy]');
    if (!caja) return;
    const S = C.SUGERENCIA_PROYECTOS_PRACTICOS;
    const hay = $$('.dp-tarjeta', $('[data-lista="proyecto"]') || document).length > 0;
    caja.replaceChildren(el('span', { class: 'dpc-sug-texto', text: hay ? S.textoCon : S.textoSin }), el('a', { class: 'dp-btn dp-btn-primario dpc-sug-boton', href: S.enlace, text: S.boton }));
}

function pasoProyectos() {
    const A = C.AYUDA_PROYECTOS;
    const sinProyectos = D.leerCV().proyectos.length === 0;
    const ideas = el('div', { class: 'dpc-ayudas' },
        el('details', { class: 'dpc-det', open: sinProyectos ? true : null },
            el('summary', { text: A.resumen }),
            el('p', { class: 'dp-suave', text: A.intro }),
            el('ul', { class: 'dp-lista-ejemplos' }, C.CATEGORIAS_PROYECTO.map((c) => el('li', {}, el('strong', { text: c.nombre + ': ' }), c.texto))),
            el('p', { class: 'dp-suave dpc-parcial', text: A.parcial }),
            el('p', { class: 'dp-suave', text: A.preguntasTitulo }),
            el('ul', { class: 'dp-lista-ejemplos' }, A.preguntas.map((q) => el('li', { text: q })))),
        ayudaDonde());
    const sugerencia = el('div', { class: 'dpc-sugerencia', 'data-sug-proy': '' });
    queueMicrotask(pintarSugerenciaProyectos);
    return el('div', {}, ideas, bloqueLista('proyecto', {
        vacio: 'Todavía no agregaste ningún proyecto. Un trabajo final de un curso es un buen comienzo.',
        botonTexto: '+ Añadir proyecto',
        base: { nombre: '', queHiciste: '', herramientas: '', evidencia: '', categoria: '', modalidad: '', desde: '', hasta: '', sigue: false, origen: 'manual' },
    }), sugerencia);
}

function listaAyuda(resumen, ...cuerpo) {
    return el('details', { class: 'dpc-det', open: null }, el('summary', { text: resumen }), ...cuerpo);
}
// «¿No sabes dónde incluir algo?»: plegada, igual en Proyectos y en Logros.
const ayudaDonde = () => listaAyuda(C.DONDE_INCLUIR.resumen,
    el('ul', { class: 'dp-lista-ejemplos' }, C.DONDE_INCLUIR.items.map(([n, t]) => el('li', {}, el('strong', { text: n + ': ' }), t))),
    el('p', { class: 'dp-suave dpc-parcial', text: C.DONDE_INCLUIR.cierre }));
const itemsUl = (items) => el('ul', { class: 'dp-lista-ejemplos' }, items.map((x) => el('li', { text: x })));

function pasoCertificaciones() {
    const Cc = C.CERTIFICACIONES;
    const sinNinguna = D.leerCV().certificaciones.length === 0;
    const descubrir = el('details', { class: 'dpc-det', open: sinNinguna ? true : null },
        el('summary', { text: Cc.descubrir.resumen }),
        el('p', { class: 'dp-suave', text: Cc.descubrir.intro }), itemsUl(Cc.descubrir.items),
        el('p', { class: 'dp-suave dpc-parcial', text: Cc.descubrir.cierre }));
    const ayudas = el('div', { class: 'dpc-ayudas' },
        descubrir,
        listaAyuda(Cc.cuales.resumen, itemsUl(Cc.cuales.items), el('p', { class: 'dp-suave dpc-parcial', text: Cc.cuales.cierre })),
        listaAyuda(Cc.donde.resumen, itemsUl(Cc.donde.items), el('p', { class: 'dp-suave dpc-parcial', text: Cc.donde.cierre })),
        listaAyuda(Cc.como.resumen, el('p', { class: 'dp-suave', text: Cc.como.texto }), el('p', { class: 'dpc-ejemplo', text: Cc.como.ejemplo })),
        listaAyuda(Cc.tipos.resumen, el('ul', { class: 'dp-lista-ejemplos' }, C.TIPOS_CERTIFICACION.map((o) => el('li', {}, el('strong', { text: o.nombre + ': ' }), o.texto)))));
    return el('div', {}, el('p', { class: 'dp-suave', text: Cc.intro }), ayudas,
        bloqueLista('certificacion', { vacio: Cc.vacio, botonTexto: '+ Añadir certificación', base: { nombre: '', institucion: '', anio: '', enlace: '' } }),
        el('p', { class: 'dp-suave dpc-conservar', text: Cc.conservar }));
}

function pasoLogros() {
    const L = C.LOGROS;
    const sinLogros = D.leerCV().logros.length === 0;
    const ayudas = el('div', { class: 'dpc-ayudas' },
        el('details', { class: 'dpc-det', open: sinLogros ? true : null },
            el('summary', { text: L.reconocer.resumen }),
            el('p', { class: 'dp-suave', text: L.reconocer.texto }),
            itemsUl(L.reconocer.items)),
        listaAyuda(L.descubrir.resumen, el('p', { class: 'dp-suave', text: L.descubrir.texto })),
        ayudaDonde());
    return el('div', {}, ayudas,
        bloqueLista('logro', { vacio: L.vacio, botonTexto: '+ Añadir logro', base: { texto: '', respaldo: '' } }));
}

function pasoExperiencia() {
    const E = C.EXPERIENCIA;
    const sinExperiencias = D.leerCV().experiencias.length === 0;
    const ayudas = el('div', { class: 'dpc-ayudas' },
        el('details', { class: 'dpc-det', open: sinExperiencias ? true : null },
            el('summary', { text: E.resumen }),
            el('p', { class: 'dp-suave', text: E.texto }),
            itemsUl(E.items),
            el('p', { class: 'dp-suave dpc-parcial', text: E.cierre })));
    return el('div', {}, ayudas,
        bloqueLista('experiencia', { vacio: E.vacio, botonTexto: '+ Añadir experiencia', base: { puesto: '', organizacion: '', desde: '', hasta: '', sigue: false, queHiciste: '' } }));
}

// ───────────── Perfil profesional ─────────────
// La presentación es UN texto: lo que el alumno deja en el campo es lo que se guarda. El asistente solo propone un borrador.
const sumaTexto = (v) => [...String(v || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
let avisoGenericaVisto = false;    // el aviso de palabras genéricas sale una sola vez por visita

function pasoPerfil() {
    const P = C.PERFIL, A = P.asistente, O = C.OFERTA_AYUDA, clave = CLAVE_PERFIL;
    const base = 'p-perfil';
    const semilla = sumaTexto((E.cv.formacion || {}).carrera);                  // el ejemplo cambia según la carrera, no se guarda
    const ejB = P.ejemplosBusca[semilla % P.ejemplosBusca.length];
    const nD = P.ejemplosDestacar.length;
    const ejD = [P.ejemplosDestacar[semilla % nD], P.ejemplosDestacar[(semilla + 1) % nD]].join(', ');

    const bienvenida = el('div', { class: 'dpc-bienvenida' }, el('strong', { text: P.bienvenida }), el('p', { text: P.bienvenidaTexto }));
    const areaCampo = campo({ clave, nombre: 'texto', etiqueta: P.etiqueta, area: true, placeholder: P.placeholder });
    const area = $('textarea', areaCampo); area.rows = 5;
    const avisoGen = el('small', { class: 'dp-ayuda', text: P.avisoGenerica, hidden: true });
    const avisoLargo = el('small', { class: 'dp-ayuda', hidden: true });

    // preguntas del asistente (solo vista; no se guardan)
    const gEst = entradaCrece({ id: `${base}-e`, autocomplete: 'off', placeholder: A.placeEstudia });
    let estTocado = false; gEst.addEventListener('input', () => { estTocado = true; });
    let seleccion = [];
    const chips = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': 'Elementos para destacar' });
    const ayudaDest = el('small', { class: 'dp-ayuda', text: A.ayudaDestacar });
    const avisoMax = el('small', { class: 'dp-ayuda', text: A.avisoMax, hidden: true });
    const gLibre = entradaCrece({ id: `${base}-l`, autocomplete: 'off', placeholder: 'Ej. ' + ejD });
    const gBusca = entradaCrece({ id: `${base}-b`, autocomplete: 'off', placeholder: 'Ej. ' + ejB });
    const borrador = el('div', { class: 'dpc-borrador', 'aria-live': 'polite' });
    const errGuia = el('small', { class: 'dp-error', role: 'alert', hidden: true });

    const pregunta = (id, etiqueta, entrada, ayuda, opc) => el('div', { class: 'dpc-pregunta' },
        el('label', { for: id }, etiqueta, opc ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null), entrada,
        ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null);

    const nombresPropios = () => {
        const vistos = new Set(), lista = [];
        [...(E.cv.proyectos || []), ...(E.cv.habilidades || [])].forEach((x) => {
            const n = String(x.nombre || '').trim(), k = n.toLowerCase();
            if (n && !vistos.has(k)) { vistos.add(k); lista.push(n); }
        });
        return lista.slice(0, 12);
    };
    const elementos = () => {
        const libres = gLibre.value.split(',').map((x) => x.trim()).filter(Boolean);
        const vistos = new Set(), todos = [];
        [...seleccion, ...libres].forEach((n) => { const k = n.toLowerCase(); if (!vistos.has(k)) { vistos.add(k); todos.push(n); } });
        return todos;
    };
    const pintarBorrador = () => {
        const todos = elementos();
        avisoMax.hidden = todos.length <= 3;
        const x = armarBorradorPerfil({ estudia: gEst.value, destacar: todos.slice(0, 3), busca: gBusca.value });
        borrador.textContent = x || 'Responde alguna pregunta y verás tu borrador aquí.';
        borrador.classList.toggle('vacio', !x);
        return x;
    };
    const pintarChips = () => {
        const propios = nombresPropios();
        seleccion = seleccion.filter((n) => propios.includes(n));
        chips.hidden = !propios.length;
        ayudaDest.textContent = propios.length ? A.ayudaDestacar : 'Aún no registraste proyectos ni habilidades. Escribe aquí lo que quieras destacar.';
        chips.replaceChildren(...propios.map((n) => {
            const b = el('button', { type: 'button', class: 'dpc-op' + (seleccion.includes(n) ? ' on' : ''), 'aria-pressed': seleccion.includes(n) ? 'true' : 'false', text: n });
            b.addEventListener('click', () => {
                seleccion = seleccion.includes(n) ? seleccion.filter((x) => x !== n) : [...seleccion, n];
                pintarChips(); pintarBorrador();
            });
            return b;
        }));
    };

    const guia = el('div', { class: 'dpc-guia', hidden: true },
        pregunta(`${base}-e`, A.pregEstudia, gEst, A.ayudaEstudia, true),
        pregunta(`${base}-l`, A.pregDestacar, el('div', {}, chips, ayudaDest, gLibre, avisoMax), A.ayudaLibre, true),
        pregunta(`${base}-b`, A.pregBusca, gBusca, A.ayudaBusca, true),
        bloqueBorrador(borrador, errGuia, 'perfil'),
        el('div', { class: 'dpc-acciones-guia' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: C.OFERTA_AYUDA.revisar, onclick: async () => {
                const x = pintarBorrador();
                if (!x) { errGuia.textContent = 'Responde al menos una pregunta para armar un borrador.'; errGuia.hidden = false; return; }
                if (area.value.trim() && !(await confirmarModal({ titulo: 'Reemplazar tu perfil', texto: 'Ya escribiste un perfil. Si usas el borrador, se reemplazará. Después podrás editarlo como quieras.', ok: 'Usar borrador' }))) return;
                area.value = x; area.dispatchEvent(new Event('input', { bubbles: true })); flush(clave);
                cerrar(); area.focus();
            } }),
            botonCerrarGuia(() => cerrar())));
    [gEst, gLibre, gBusca].forEach((n) => n.addEventListener('input', () => { errGuia.hidden = true; pintarBorrador(); }));

    const { boton, enlace } = ofertaAyuda(O.redactar, () => abrir());
    const revisarTexto = () => {
        const v = area.value, tiene = v.trim().length > 0, abierta = !guia.hidden;
        bienvenida.hidden = tiene;
        boton.hidden = tiene || abierta; enlace.hidden = !tiene || abierta;
        const hay = P.genericas.some((w) => new RegExp(`(^|[^a-záéíóúñ])${w}($|[^a-záéíóúñ])`, 'i').test(v));
        if (hay && !avisoGenericaVisto) { avisoGenericaVisto = true; avisoGen.hidden = false; } else if (!hay) avisoGen.hidden = true;
        const largo = v.trim().length > P.maxCaracteres;
        avisoLargo.hidden = !largo;
        if (largo) avisoLargo.textContent = `${v.trim().length} caracteres. ${P.avisoLargo}`;
    };
    function abrir() {
        const f = E.cv.formacion || {}, car = String(f.carrera || '').trim(), uni = String(f.universidad || '').trim();
        if (!estTocado) gEst.value = car ? (uni ? `${car} en ${uni}` : car) : '';
        pintarChips();
        guia.hidden = false; boton.setAttribute('aria-expanded', 'true'); revisarTexto(); pintarBorrador(); ajustarCrecen(guia); (gEst.value ? gLibre : gEst).focus();
    }
    function cerrar() { guia.hidden = true; boton.setAttribute('aria-expanded', 'false'); revisarTexto(); }
    area.addEventListener('input', revisarTexto);
    pintarChips(); pintarBorrador(); revisarTexto();
    const bloque = el('div', { 'data-pinta': '' }, bienvenida, areaCampo, avisoGen, avisoLargo, el('div', { class: 'dpc-caminos' }, boton, enlace), guia);
    bloque._pintar = revisarTexto;
    return bloque;
}

// Habilidades: cada una es un elemento independiente (chip). Cuatro categorías:
//   tecnica / herramienta → nombre + nivel OPCIONAL (sin nivel se ve y se guarda igual que siempre)
//   idioma               → nombre + nivel general + detalle opcional (au, le, or, es)
//   personal             → solo el nombre, hasta C.MAX_PERSONALES, sin nivel
// Lo ya guardado nunca se reescribe al abrir el paso: solo cambia lo que el alumno edita, y se conservan los campos que no conoce.
const CICLO_NIVEL = ['', ...C.NIVELES];

// Actualiza UN elemento sin tocar los demás y conservando todos sus campos.
function guardarHabilidad(id, cambios, quitar = []) {
    const actual = D.leerCV().habilidades.find((x) => x.id === id);
    if (!actual) return;
    const nuevo = { ...actual, ...cambios };
    quitar.forEach((k) => { delete nuevo[k]; });                   // un nivel vacío se quita del todo: el elemento vuelve a ser como era
    D.guardarElemento('habilidad', nuevo);
    refrescarMemoria(); pintarChips();
}

const yaExiste = (cat, nombre) => E.cv.habilidades.some((h) => h.categoria === cat && String(h.nombre || '').trim().toLowerCase() === nombre.toLowerCase());

function filaAgregar({ cat, info, conNivel }) {
    const chips = el('div', { class: 'dp-chips', 'data-chips': cat });
    const nivel = el('select', { 'aria-label': 'Nivel de dominio (opcional)' }, el('option', { value: '', text: 'Sin nivel' }), C.NIVELES.map((n) => el('option', { value: n, text: n })));
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const combo = conNivel ? campoConLista({ aria: `Agregar a ${info.titulo}`, catalogo: C.CATALOGO[cat === 'tecnica' ? 'tec' : 'her'],
        ocupado: (x) => yaExiste(cat, x), enviar: (v) => agregar(v, nivel.value), alIdea: (v) => agregar(v) }) : null;
    const entrada = combo ? combo.entrada : el('input', { type: 'text', placeholder: 'Escribe y pulsa Enter', 'aria-label': `Agregar a ${info.titulo}`, autocomplete: 'off', class: 'dp-entrada-chip' });
    const agregar = (texto, niv = '') => {
        const nombre = String(texto || '').trim();
        if (!nombre) { error.textContent = 'Escribe algo antes de agregarlo.'; error.hidden = false; return; }
        if (yaExiste(cat, nombre)) { error.textContent = 'Ya lo agregaste.'; error.hidden = false; return; }
        error.hidden = true;
        D.nuevoElemento('habilidad', { categoria: cat, nombre, ...(niv ? { nivel: niv } : {}) });
        entrada.value = ''; nivel.value = '';
        refrescarMemoria(); pintarChips();
    };
    entrada.addEventListener('input', () => { error.hidden = true; });
    if (!combo) entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(entrada.value, nivel.value); } });
    return el('div', { class: 'dp-grupo' },
        el('h3', { text: info.titulo }), el('small', { class: 'dp-ayuda', text: info.ayuda }), chips,
        el('div', { class: 'dp-agregar' }, combo ? combo.caja : entrada, conNivel ? nivel : null, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: () => agregar(entrada.value, nivel.value) })), error,
        combo ? el('p', { class: 'dpc-sug-tit', text: C.IDEAS.titulo }) : null, combo ? combo.ideas : null);
}

function grupoIdiomas() {
    const cat = 'idioma', info = C.HABILIDADES.idioma;
    const chips = el('div', { class: 'dp-chips', 'data-chips': cat });
    const editor = el('div', { class: 'dpc-editor', 'data-editor-idioma': '', hidden: true });
    const entrada = el('input', { type: 'text', placeholder: 'Ejemplo: Inglés', 'aria-label': 'Agregar idioma', autocomplete: 'off', class: 'dp-entrada-chip' });
    const nivel = el('select', { 'aria-label': 'Nivel general' }, C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === 'Intermedio' })));
    const detalle = C.DETALLE_IDIOMA.map(([k, etiqueta]) => ({ k, sel: el('select', { id: `dpc-det-${k}`, 'aria-label': etiqueta }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES.map((n) => el('option', { value: n, text: n }))), etiqueta }));
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true });
    const agregar = () => {
        const nombre = entrada.value.trim();
        if (!nombre) { error.textContent = 'Escribe un idioma antes de agregarlo.'; error.hidden = false; return; }
        if (yaExiste(cat, nombre)) { error.textContent = 'Ya lo agregaste.'; error.hidden = false; return; }
        error.hidden = true;
        const det = {}; detalle.forEach(({ k, sel }) => { if (sel.value) det[k] = sel.value; });
        D.nuevoElemento('habilidad', { categoria: cat, nombre, nivel: nivel.value, ...(Object.keys(det).length ? { detalle: det } : {}) });
        entrada.value = ''; detalle.forEach(({ sel }) => { sel.value = ''; });
        const d = $('.dpc-det-nuevo'); if (d) d.open = false;
        refrescarMemoria(); pintarChips();
    };
    entrada.addEventListener('input', () => { error.hidden = true; });
    entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(); } });
    return el('div', { class: 'dp-grupo' },
        el('h3', { text: info.titulo }), el('small', { class: 'dp-ayuda', text: info.ayuda }), chips, editor,
        el('div', { class: 'dp-agregar' }, entrada, nivel, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: agregar })),
        el('details', { class: 'dpc-det dpc-det-nuevo' }, el('summary', { text: 'Detallar por habilidad (opcional)' }),
            el('div', { class: 'dpc-det4' }, detalle.map(({ etiqueta, sel }) => el('div', {}, el('label', { for: sel.id, text: etiqueta }), sel)))),
        error, el('small', { class: 'dp-ayuda', text: C.AVISO_IDIOMAS }));
}

const personalesElegidas = () => E.cv.habilidades.filter((h) => h.categoria === 'personal' && String(h.nombre || '').trim());
const personalesLlenas = () => personalesElegidas().length >= C.MAX_PERSONALES;

function grupoPersonales() {
    const info = C.HABILIDADES.personal;
    const error = el('small', { class: 'dp-error', role: 'alert', hidden: true, 'data-err-personal': '' });
    const combo = campoConLista({ aria: 'Agregar una habilidad personal', catalogo: C.CATALOGO.per, descripcion: (x) => C.DESCRIPCION_PERSONAL[x] || '',
        ocupado: (x) => yaExiste('personal', x), bloqueado: personalesLlenas, enviar: (v) => agregarPersonal(v, combo.entrada, error) });
    combo.entrada.addEventListener('input', () => { error.hidden = true; });
    return el('div', { class: 'dp-grupo' },
        el('h3', {}, info.titulo, el('span', { class: 'dp-opc', text: ' (opcional, sin niveles)' })), el('small', { class: 'dp-ayuda', text: info.ayuda }),
        el('div', { class: 'dp-chips', 'data-personales': '' }),
        el('div', { class: 'dp-agregar' }, combo.caja, el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Agregar', onclick: () => agregarPersonal(combo.entrada.value, combo.entrada, error) }),
            el('span', { class: 'dp-ayuda', 'data-cuenta-personales': '' })), error,
        el('div', { 'data-ideas-personales': '' }, el('p', { class: 'dpc-sug-tit', text: C.IDEAS.titulo }), combo.ideas));
}

function agregarPersonal(texto, entrada, error) {
    const nombre = String(texto || '').trim();
    const e = error || $('[data-err-personal]');
    const fallo = (t) => { if (e) { e.textContent = t; e.hidden = false; } };
    if (!nombre) return fallo('Escribe algo antes de agregarla.');
    if (yaExiste('personal', nombre)) return fallo('Ya la agregaste.');
    if (E.cv.habilidades.filter((h) => h.categoria === 'personal').length >= C.MAX_PERSONALES) return fallo(`Puedes elegir hasta ${C.MAX_PERSONALES}. Quita una para elegir otra.`);
    if (e) e.hidden = true;
    D.nuevoElemento('habilidad', { categoria: 'personal', nombre });
    if (entrada) entrada.value = '';
    refrescarMemoria(); pintarChips();
}

function pasoHabilidades() {
    const ayudas = el('div', { class: 'dpc-ayudas' },
        el('details', { class: 'dpc-det' }, el('summary', { text: '¿No sabes qué habilidades incluir?' }), el('p', { class: 'dp-suave', text: C.AYUDA_QUE_INCLUIR })),
        el('details', { class: 'dpc-det' }, el('summary', { text: '¿Qué significa cada nivel?' }), el('p', { class: 'dp-suave', text: C.AYUDA_NIVELES })));
    const desdeProy = el('div', { class: 'dpc-desdeproy', 'data-desde-proyectos': '', hidden: true },
        el('p', { class: 'dpc-sug-tit', text: C.DESDE_PROYECTOS.titulo }),
        el('small', { class: 'dp-ayuda', text: C.DESDE_PROYECTOS.ayuda }),
        el('div', { class: 'dp-chips', 'data-desde-chips': '' }));
    queueMicrotask(pintarChips);
    return el('div', {}, ayudas, desdeProy,
        filaAgregar({ cat: 'tecnica', info: C.HABILIDADES.tecnica, conNivel: true }),
        filaAgregar({ cat: 'herramienta', info: C.HABILIDADES.herramienta, conNivel: true }),
        grupoIdiomas(), grupoPersonales(),
        el('p', { class: 'dp-suave dpc-conservar', text: C.AYUDA_CONSERVAR }));
}

function chipNivel(h) {
    return el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre,
        el('button', { type: 'button', class: 'dpc-nivel', title: 'Pulsa para cambiar el nivel (opcional)', text: h.nivel || 'sin nivel',
            onclick: () => { const sig = CICLO_NIVEL[(CICLO_NIVEL.indexOf(h.nivel || '') + 1) % CICLO_NIVEL.length]; guardarHabilidad(h.id, sig ? { nivel: sig } : {}, sig ? [] : ['nivel']); } }),
        botonQuitar(h));
}
const botonQuitar = (h) => el('button', { type: 'button', class: 'dp-chip-x', 'aria-label': `Quitar ${h.nombre}`, text: '×', onclick: () => { D.quitarElemento('habilidad', h.id); refrescarMemoria(); pintarChips(); } });

function chipIdioma(h) {
    const det = detalleIdioma(h);
    return el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre + (h.nivel ? ` · ${h.nivel}` : '') + (det ? ` (${det})` : ''),
        el('button', { type: 'button', class: 'dpc-nivel', text: 'editar', title: 'Cambiar el nivel o el detalle', onclick: () => abrirEditorIdioma(h.id) }),
        botonQuitar(h));
}

// Editor de un idioma ya guardado: cada cambio actualiza ese idioma al instante.
function abrirEditorIdioma(id) {
    const caja = $('[data-editor-idioma]'); if (!caja) return;
    const h = D.leerCV().habilidades.find((x) => x.id === id); if (!h) return;
    const det = (h.detalle && typeof h.detalle === 'object') ? h.detalle : {};
    const general = el('select', { id: 'dpc-ed-nivel', 'aria-label': 'Nivel general' }, C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === h.nivel })));
    general.addEventListener('change', () => guardarHabilidad(id, { nivel: general.value }));
    const campos = C.DETALLE_IDIOMA.map(([k, etiqueta]) => {
        const sel = el('select', { id: `dpc-ed-${k}` }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES.map((n) => el('option', { value: n, text: n, selected: n === det[k] })));
        sel.addEventListener('change', () => {
            const actual = D.leerCV().habilidades.find((x) => x.id === id); if (!actual) return;
            const nuevo = { ...((actual.detalle && typeof actual.detalle === 'object') ? actual.detalle : {}) };
            if (sel.value) nuevo[k] = sel.value; else delete nuevo[k];
            guardarHabilidad(id, Object.keys(nuevo).length ? { detalle: nuevo } : {}, Object.keys(nuevo).length ? [] : ['detalle']);
        });
        return el('div', {}, el('label', { for: sel.id, text: etiqueta }), sel);
    });
    caja.hidden = false;
    caja.dataset.id = id;
    caja.replaceChildren(el('strong', { text: `Editar ${h.nombre}` }),
        el('div', { class: 'dpc-det4' }, el('div', {}, el('label', { for: general.id, text: 'Nivel general' }), general), campos),
        el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Listo', onclick: () => { caja.hidden = true; caja.replaceChildren(); } }));
    general.focus();
}

function pintarPersonales() {
    const cont = $('[data-personales]'); if (!cont) return;
    const sel = personalesElegidas();
    const llena = sel.length >= C.MAX_PERSONALES;
    const cuenta = $('[data-cuenta-personales]');
    if (cuenta) cuenta.textContent = `${sel.length} de ${C.MAX_PERSONALES} seleccionadas`;
    const entrada = $('input[role="combobox"]', cont.parentElement);
    if (entrada) entrada.placeholder = llena ? C.IDEAS.llenas : C.IDEAS.placeholder;
    const ideas = $('[data-ideas-personales]', cont.parentElement);
    if (ideas) ideas.hidden = llena;
    const firma = sel.map((h) => `${h.id}|${h.nombre}`).join('~');
    if (cont.dataset.firma === firma) return;
    cont.dataset.firma = firma;
    cont.replaceChildren(...sel.map((h) => el('span', { class: 'dp-chip dp-chip-hab' }, h.nombre,
        el('button', { type: 'button', class: 'dp-chip-x', 'aria-label': `Quitar ${h.nombre}`, text: '×',
            onclick: () => { D.quitarElemento('habilidad', h.id); refrescarMemoria(); pintarChips(); const e = $('[data-err-personal]'); if (e) e.hidden = true; } }))));
}

function pintarChips() {
    for (const cont of $$('[data-chips]')) {
        const cat = cont.dataset.chips;
        const lista = E.cv.habilidades.filter((h) => h.categoria === cat);
        const firma = lista.map((h) => `${h.id}|${h.nombre}|${h.nivel || ''}|${JSON.stringify(h.detalle || '')}`).join('~');
        if (cont.dataset.firma === firma) continue;
        cont.dataset.firma = firma;
        cont.replaceChildren(...lista.map((h) => (cat === 'idioma' ? chipIdioma(h) : chipNivel(h))));
    }
    $$('[data-combo]').forEach((n) => n._refrescar && n._refrescar());        // las ideas ofrecidas se renuevan al agregar una
    pintarPersonales();
    pintarDesdeProyectos();
}

// Herramientas que el alumno ya escribió en sus proyectos y todavía no están en Habilidades (solo el nombre, sin nivel).
function herramientasDeProyectos() {
    const vistos = new Set(), salida = [];
    for (const p of E.cv.proyectos || []) {
        for (const parte of String(p.herramientas || '').split(/[,;\n]+/)) {
            const nombre = parte.trim();
            const clave = nombre.toLowerCase();
            if (nombre.length < 2 || nombre.length > 40 || vistos.has(clave)) continue;
            vistos.add(clave);
            if (yaExiste('herramienta', nombre) || yaExiste('tecnica', nombre)) continue;
            salida.push(nombre);
        }
    }
    return salida.slice(0, 8);
}

function pintarDesdeProyectos() {
    const caja = $('[data-desde-proyectos]');
    if (!caja) return;
    const lista = herramientasDeProyectos();
    const firma = lista.join('|');
    const chips = $('[data-desde-chips]', caja);
    if (caja.dataset.firma !== firma) {
        caja.dataset.firma = firma;
        chips.replaceChildren(...lista.map((x) => el('button', {
            type: 'button', class: 'dp-chip dpc-sug', text: `+ ${x}`,
            onclick: () => { D.nuevoElemento('habilidad', { categoria: 'herramienta', nombre: x }); refrescarMemoria(); pintarChips(); },
        })));
    }
    caja.hidden = lista.length === 0;
}

// ───────────── revisión con semáforo ─────────────
const ROTULO_ESTADO = { rojo: 'Rojo', ambar: 'Ámbar', verde: 'Verde', gris: 'Gris' };
const PASO_DE_SECCION = Object.fromEntries(C.PASOS.map((p, i) => [p.id, i]));   // se calcula: reordenar o añadir pasos no rompe el «Ir al paso»

function pasoRevision() {
    const cont = el('div', { class: 'dp-revision', 'data-revision': '' });
    pintarRevision(cont);
    return cont;
}

// Qué desplegables de Ayuda están abiertos: la pantalla se repinta con cada cambio y no debe cerrarlos.
const ayudasAbiertas = new Set();
function desplegable(id, titulo, ...contenido) {
    const d = el('details', { class: 'dpc-det dpc-ayuda', open: ayudasAbiertas.has(id) ? true : null }, el('summary', { text: titulo }), ...contenido);
    d.addEventListener('toggle', () => { if (d.open) ayudasAbiertas.add(id); else ayudasAbiertas.delete(id); });
    return d;
}
function ayudaPdf() {
    return desplegable('pdf', C.AYUDA_PDF_TITULO,
        el('p', { class: 'dp-suave', text: C.AYUDA_PDF_INTRO }),
        el('ol', { class: 'dpc-pasos-pdf' }, C.AYUDA_PDF_PASOS.map((t) => el('li', { text: t }))));
}

function pintarRevision(cont) {
    const r = evaluarCV(E.cv);
    const resumen = C.resumenSemaforo(r.resumen || {});
    const noCabe = !ajusteActual.cabe && disenoDe(ajustesCV()).unaHoja;
    cont.replaceChildren(...[
        // 1 · Resultado
        el('div', { class: 'dp-leyenda' }, C.LEYENDA.map((l) => el('span', { class: 'dp-leyenda-item' }, el('span', { class: `dp-punto dp-${l.estado}` }), el('b', { text: l.nombre + ': ' }), l.texto))),
        ...r.secciones.map((s) => el('div', { class: `dp-fila dp-fila-${s.estado}` },
            el('span', { class: `dp-punto dp-${s.estado}`, 'aria-hidden': 'true' }),
            el('div', { class: 'dp-fila-texto' }, el('strong', {}, s.nombre, el('span', { class: 'dp-solo-lector', text: ` (${ROTULO_ESTADO[s.estado]})` })), el('span', { text: s.mensaje })),
            el('button', { type: 'button', class: 'dp-btn-texto', text: 'Ir al paso', onclick: () => irAPaso(PASO_DE_SECCION[s.id]) }))),
        resumen ? el('p', { class: 'dpc-resumen-sem', text: resumen }) : null,
        // 2 · Decisión
        panelDiseno(),
        noCabe ? el('div', { class: 'dp-ajuste dp-ajuste-largo dpc-no-cabe', role: 'status' },
            el('span', { text: C.AVISO_NO_CABE }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: C.CAMBIAR_A_PROFESIONAL, onclick: () => cambiarAjuste({ diseno: 'profesional' }) })) : null,
        el('div', { class: 'dp-acciones' },
            el('button', { type: 'button', class: 'dp-btn', text: 'Ver mi CV', onclick: () => abrirPrevia() }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
        // 3 · Tranquilidad
        el('p', { class: 'dp-suave dpc-tranquilo', text: C.NOTA_DESCARGA }),
        // 4 · Ayuda
        el('div', { class: 'dpc-ayudas' },
            desplegable('semaforo', C.SEMAFORO_TITULO, el('p', { class: 'dp-suave' }, el('strong', { text: C.AVISO_SEMAFORO_TITULO + '. ' }), C.AVISO_SEMAFORO)),
            ayudaPdf(),
            desplegable('paginas', C.PAGINAS_TITULO, el('p', { class: 'dp-suave', text: C.CONSEJO_PROFESIONAL }))),
        // 5 · Inspiración
        el('p', { class: 'dpc-portafolio', text: C.CONSEJO_PORTAFOLIO }),
        // 6 · Empezar de cero
        zonaBorrarTodo()].filter(Boolean));
}

// ───────────── foto del CV: solo en este dispositivo ─────────────
// La foto NO se sube a SIGA ni a la cuenta: se guarda en este navegador (localStorage), ya recortada y reducida.
// En otro dispositivo hay que subirla de nuevo. Sin foto, la vista previa muestra una silueta y el PDF sale sin ella.
const CLAVE_FOTO = 'siga:cv:foto';
let fotoMemoria = null;                                  // respaldo por si el navegador no deja guardar (modo privado, sin espacio)
const FOTO_VALIDA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function leerFoto() {
    if (fotoMemoria) return fotoMemoria;
    try { const v = localStorage.getItem(CLAVE_FOTO); return FOTO_VALIDA.test(v || '') ? v : null; } catch (e) { return null; }
}
function guardarFoto(url) {
    fotoMemoria = url || null;
    try { if (url) localStorage.setItem(CLAVE_FOTO, url); else localStorage.removeItem(CLAVE_FOTO); return true; } catch (e) { return false; }
}

// Recorta al centro (cuadrada) y reduce a 400 px: se ve nítida en la hoja y pesa pocos KB.
function prepararFoto(archivo) {
    return new Promise((resolve, reject) => {
        if (!archivo || !/^image\//.test(archivo.type || '')) { reject(new Error('tipo')); return; }
        const url = URL.createObjectURL(archivo);
        const img = new Image();
        img.onload = () => {
            try {
                const lado = Math.min(img.naturalWidth, img.naturalHeight);
                if (!lado) throw new Error('vacia');
                const salida = Math.min(400, lado);
                const lienzo = document.createElement('canvas'); lienzo.width = salida; lienzo.height = salida;
                const ctx = lienzo.getContext('2d');
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, salida, salida);
                ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, salida, salida);
                resolve(lienzo.toDataURL('image/jpeg', 0.85));
            } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); }
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('lectura')); };
        img.src = url;
    });
}

let entradaFoto = null;
function elegirFoto() {
    if (!entradaFoto) {
        entradaFoto = el('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-hidden': 'true', tabindex: '-1' });
        entradaFoto.addEventListener('change', async () => {
            const f = entradaFoto.files && entradaFoto.files[0];
            entradaFoto.value = '';
            if (!f) return;
            try {
                const url = await prepararFoto(f);
                if (!guardarFoto(url)) toast({ id: 'foto', texto: AVISO_FOTO_NO_GUARDADA });
            } catch (e) { toast({ id: 'foto', texto: AVISO_FOTO_ERROR }); return; }
            refrescarMemoria();
        });
        document.body.append(entradaFoto);
    }
    entradaFoto.click();
}
function quitarFoto() { guardarFoto(null); refrescarMemoria(); }

// ───────────── diseño, color y foto elegidos ─────────────
const ajustesCV = () => (E.cv && E.cv.ajustes) || {};
function cambiarAjuste(cambios) { D.guardarClave(CLAVE_AJUSTES, { ...ajustesCV(), ...cambios }); refrescarMemoria(); }

// Opciones de la hoja. En pantalla, sin foto se muestra una silueta (conEjemplo); en el PDF no.
function opcionesHoja(conEjemplo) {
    const dis = disenoDe(ajustesCV());
    const foto = leerFoto();
    return { diseno: dis.id, color: colorDe(ajustesCV(), dis), foto, ejemplo: conEjemplo && !foto };
}
function configurarHoja(a4, op, params) {
    a4.dataset.diseno = op.diseno;
    for (const [k, v] of Object.entries(variablesHoja(op.color, params))) a4.style.setProperty(k, v);
}

function panelDiseno() {
    const dis = disenoDe(ajustesCV());
    const color = colorDe(ajustesCV(), dis);
    const foto = leerFoto();
    const muestra = (id, c) => {
        const b = el('button', { type: 'button', class: 'dpc-color', 'aria-label': c.nombre, 'aria-pressed': id === color ? 'true' : 'false', title: c.nombre, onclick: () => cambiarAjuste({ color: id }) });
        b.style.setProperty('--c', c.ac);
        return b;
    };
    return el('div', { class: 'dpc-diseno' },
        el('h3', { class: 'dpc-diseno-t', text: 'Diseño de tu CV' }),
        el('div', { class: 'dpc-disenos', role: 'group', 'aria-label': 'Diseño del CV' }, DISENOS.map((d) => el('button', {
            type: 'button', class: 'dpc-diseno-op', 'aria-pressed': d.id === dis.id ? 'true' : 'false', onclick: () => cambiarAjuste({ diseno: d.id }),
        }, el('strong', { text: d.nombre }), el('span', { text: d.descripcion })))),
        el('div', { class: 'dpc-fila-op' },
            el('span', { class: 'dpc-fila-et', text: 'Color' }),
            el('div', { class: 'dpc-colores', role: 'group', 'aria-label': 'Color de acento' }, Object.entries(COLORES).map(([id, c]) => muestra(id, c)))),
        el('div', { class: 'dpc-fila-op' },
            el('span', { class: 'dpc-fila-et', text: 'Foto' }),
            el('div', { class: 'dpc-foto-acc' },
                el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: foto ? 'Cambiar foto' : 'Subir foto', onclick: elegirFoto }),
                foto ? el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Quitar foto', onclick: quitarFoto }) : null)),
        el('p', { class: 'dp-suave', text: foto ? NOTA_FOTO : (dis.id === 'creativo' ? NOTA_FOTO_MONOGRAMA : NOTA_FOTO_SILUETA) }),
        el('p', { class: 'dp-suave', text: dis.nota }));
}

// ───────────── hoja A4: vista previa lateral, vista previa grande, medición e impresión ─────────────
function pintarHojas() {
    medirAjuste();                                         // primero se mide: de ahí sale cuánto se compacta
    const op = opcionesHoja(true);
    const html = htmlHoja(E.cv, op);
    for (const a4 of $$('.dp-a4')) {
        if (a4.closest('#dpHojaImpresion') || a4.closest('#dpMedida')) continue;
        configurarHoja(a4, op, ajusteActual.params);
        $('.dp-a4-in', a4).innerHTML = html;
    }
    $$('[data-nota-diseno]').forEach((n) => { n.textContent = disenoDe(ajustesCV()).nota; });
    escalar();
}

function escalar() {
    for (const wrap of $$('.dp-a4-wrap')) {
        const a4 = $('.dp-a4', wrap);
        if (!a4 || !wrap.clientWidth) continue;
        const s = wrap.clientWidth / a4.offsetWidth;
        a4.style.transform = `scale(${s})`;
        wrap.style.height = `${Math.ceil(a4.offsetHeight * s)}px`;
    }
}

let ajusteActual = { pct: 0, cabe: true, params: { ...PARAMS_BASE }, diseno: 'profesional' };
function medirAjuste() {
    const medida = $('#dpMedida'); const sonda = $('#dpSonda');
    if (!medida || !sonda) return;
    const op = opcionesHoja(true);
    const a4 = $('.dp-a4', medida); const dentro = $('.dp-a4-in', a4);
    configurarHoja(a4, op, PARAMS_BASE);
    dentro.innerHTML = htmlHoja(E.cv, op);
    // Alto útil: Moderno usa la hoja entera (297 mm); Creativo, un milímetro menos (evita una segunda hoja en blanco); Profesional deja 14 mm de margen abajo.
    sonda.style.height = op.diseno === 'moderno' ? '297mm' : op.diseno === 'creativo' ? '296mm' : 'calc(297mm - 14mm)';
    ajusteActual = { ...ajustarAUnaHoja({ a4, dentro, disponible: sonda.offsetHeight }), diseno: op.diseno };
    // Mientras cabe en una hoja no se muestra nada (un % bajo desanima a quien recién empieza); solo se avisa si se pasa.
    const aviso = disenoDe(ajustesCV()).unaHoja ? AVISO_UNA_HOJA
        : 'Tu CV supera una página. Revisa si puedes resumir algunas descripciones o eliminar información secundaria. Recuerda que dos páginas también son aceptables si el contenido lo justifica.';
    $$('[data-ajuste]').forEach((n) => {
        n.className = ajusteActual.cabe ? '' : 'dp-ajuste dp-ajuste-largo';
        n.replaceChildren(...(ajusteActual.cabe ? [] : [el('strong', { text: '💡 Revisa la extensión: ' }), aviso]));
    });
}

// El navegador usa el título de la página como nombre del PDF. Se cambia solo mientras se imprime y luego se restaura.
let tituloOriginal = null;
function nombreArchivoCV(nombre) {
    const limpio = String(nombre || '')
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')      // caracteres que los sistemas de archivos no admiten
        .replace(/\s+/g, ' ').trim().slice(0, 60)
        .replace(/[. ]+$/, '');                           // Windows no admite puntos ni espacios al final
    return limpio ? `CV - ${limpio}` : 'CV';
}

function imprimir() {
    flushTodo();
    E.cv = D.leerCV();
    medirAjuste();                                        // con los datos recién leídos
    if (tituloOriginal === null) tituloOriginal = document.title;
    document.title = nombreArchivoCV((E.cv.datos || {}).nombre);
    const op = opcionesHoja(false);                       // sin foto, la silueta NO sale en el PDF
    const interior = `<div class="dp-a4-in">${htmlHoja(E.cv, op)}</div>`;
    // Profesional: una tabla con cabecera y pie vacíos que se repiten en cada hoja = margen arriba y abajo también en la segunda hoja.
    const cuerpo = op.diseno === 'profesional'
        ? `<table class="cv-tabla"><thead><tr><td><div class="cv-esp"></div></td></tr></thead><tbody><tr><td>${interior}</td></tr></tbody><tfoot><tr><td><div class="cv-esp"></div></td></tr></tfoot></table>`
        : interior;
    const hoja = el('div', { class: 'dp-a4 dp-impresion' });
    configurarHoja(hoja, op, ajusteActual.params);
    hoja.innerHTML = cuerpo;
    $('#dpHojaImpresion').replaceChildren(hoja);
    window.print();
}
window.addEventListener('afterprint', () => {
    const h = $('#dpHojaImpresion'); if (h) h.innerHTML = '';
    if (tituloOriginal !== null) { document.title = tituloOriginal; tituloOriginal = null; }
});

// ───────────── pasos, estructura y navegación ─────────────
// Hoja de CV de la cabecera: tres hojas fijas (recién empiezas → a la mitad → CV completo) que muestran el camino del CV. Son ilustración: no dependen del semáforo.
const HOJA_CINTAS = [
    { n: 'Formación', c: '#2F6BFF' }, { n: 'Habilidades', c: '#00A86B' }, { n: 'Certificaciones', c: '#00A99D' },
    { n: 'Proyectos', c: '#7A1CFF' }, { n: 'Experiencia', c: '#D97800' }, { n: 'Logros', c: '#E5192E' },
];
function svgHoja(hechas, sello) {
    const tinte = (c) => `color-mix(in srgb,${c} 16%,#fff)`, INK = '#14213D';
    let s = '<svg viewBox="0 0 230 290" aria-hidden="true"><g transform="rotate(-4 115 150)">';
    s += `<rect x="22" y="14" width="186" height="262" rx="8" fill="#000" opacity=".1" transform="translate(5 6)"/><rect x="22" y="14" width="186" height="262" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<circle cx="62" cy="55" r="26" fill="#E3ECFB" stroke="${INK}" stroke-width="2"/><g transform="translate(62 60) scale(.85)"><circle cx="0" cy="-8" r="9" fill="#6E86C9"/><path d="M-17 18c0-12 8-18 17-18s17 6 17 18z" fill="#6E86C9"/></g>`;
    s += `<rect x="98" y="38" width="86" height="9" rx="4" fill="${INK}"/><rect x="98" y="54" width="62" height="6" rx="3" fill="#9FB1D9"/><rect x="98" y="66" width="72" height="6" rx="3" fill="#9FB1D9"/>`;
    HOJA_CINTAS.forEach((x, i) => {
        const on = i < hechas, y = 96 + i * 28;
        s += `<rect x="34" y="${y}" width="162" height="22" rx="11" fill="${on ? x.c : tinte(x.c)}" stroke="${on ? INK : x.c}" stroke-width="2"${on ? '' : ' stroke-dasharray="5 4"'}/>`;
        s += `<text x="48" y="${y + 15}" font-size="10.5" font-weight="700" fill="${on ? '#fff' : INK}">${x.n}</text>`;
        if (on) s += `<path d="M176 ${y + 11}l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    s += '</g>';
    if (sello) s += '<g transform="rotate(8 175 270)"><rect x="128" y="256" width="92" height="28" rx="6" fill="#fff" stroke="#E5192E" stroke-width="3"/><text x="174" y="275" text-anchor="middle" font-size="13" font-weight="700" fill="#E5192E">¡LISTO!</text></g>';
    return s + '</svg>';
}
function pintarHoja() {
    const cont = $('#dpHoja'); if (!cont || cont.dataset.listo) return;
    cont.dataset.listo = '1';
    const etapas = [[0, 'Recién empiezas'], [3, 'A la mitad'], [6, 'CV completo']];
    cont.innerHTML = '<div class="dpc-tres">' + etapas.map(([n, t], i) =>
        (i ? '<span class="dpc-fl">→</span>' : '') + `<div class="dpc-h">${svgHoja(n, n === 6)}<small>${t}</small></div>`).join('') + '</div>';
}

// Aviso de «sección lista» del panel: el mensaje de "completado" aparece solo si es verdad.
function pintarAvance(estado) {
    const idActual = C.PASOS[E.paso].id;
    const listo = $('[data-listo]');
    if (!listo) return;
    const msg = SECCION_DE_PASO[idActual] && estado[SECCION_DE_PASO[idActual]] === 'verde' ? C.COMPLETADO[idActual] : '';
    listo.hidden = !msg;
    listo.textContent = msg ? `✓ ${msg}` : '';
}

function dibujarPaso() {
    const p = C.PASOS[E.paso];
    const cuerpo = { datos: pasoDatos, formacion: pasoFormacion, proyectos: pasoProyectos, habilidades: pasoHabilidades, certificaciones: pasoCertificaciones, logros: pasoLogros, experiencia: pasoExperiencia, perfil: pasoPerfil, revision: pasoRevision }[p.id]();
    const nav = el('div', { class: 'dp-nav' },
        el('button', { type: 'button', class: 'dp-btn', text: '← Mis secciones', onclick: () => irAHub() }),
        // «Continuar con…» es solo una sugerencia: su texto y destino los fija pintarContinuar() según el estado del CV.
        p.id === 'revision' ? null : el('button', { type: 'button', class: 'dp-btn dp-btn-primario', 'data-continuar': '', onclick: (ev) => { const d = ev.currentTarget.dataset.destino; if (d) abrirDesdeHub(d); } }),
        el('button', { type: 'button', class: p.id === 'revision' ? 'dp-btn' : 'dp-btn dp-solo-cel', text: p.id === 'revision' ? 'Ver mi CV / Descargar PDF' : 'Ver vista previa', onclick: () => abrirPrevia() }));
    if (BORRABLE[p.id]) nav.append(botonBorrarPaso(p, nav));
    $('#dpPanel').replaceChildren(
        el('button', { type: 'button', class: 'hub-volver', text: '← Mis secciones', onclick: () => irAHub() }),
        el('div', { class: 'dpc-avance' },
            el('span', { text: `Sección ${E.paso + 1} de ${C.PASOS.length}` })),
        el('h2', { class: 'dp-paso-titulo' }, p.titulo),
        // replaceChildren es del navegador (no de el()): un null se escribiría como el texto «null», por eso se usa ...[].
        ...(p.etiquetaPaso ? [el('span', { class: 'dpc-recomendado', text: p.etiquetaPaso })] : []),
        el('p', { class: 'dp-suave', text: p.porQue }),
        el('div', { class: 'dpc-listo', 'data-listo': '', hidden: true, role: 'status' }),
        cuerpo,
        ...(p.consejo ? [el('div', { class: 'dp-consejo' }, el('strong', { text: 'Consejo: ' }), p.consejo)] : []),
        nav);
    refrescarEstado();
    pintarHojas();
}

function irAPaso(i) {
    flushTodo();
    const venia = E.modo;
    E.paso = Math.max(0, Math.min(C.PASOS.length - 1, i));
    E.modo = 'constructor';
    if (venia === 'hub') { history.pushState(null, '', '#' + C.PASOS[E.paso].id); E.empujado = true; }   // «atrás» vuelve a las tarjetas
    else history.replaceState(null, '', '#' + C.PASOS[E.paso].id);
    mostrarModo();
    dibujarPaso();
    const h = $('#dpPanel .dp-paso-titulo'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function abrirPrevia() {
    flushTodo(); E.cv = D.leerCV();
    E.previaDesdeHub = E.modo === 'hub';
    if (E.previaDesdeHub) { history.pushState(null, '', '#previa'); E.empujado = true; }
    else history.replaceState(null, '', '#previa');
    E.modo = 'previa';
    const volver = $('#dpVolverPrevia'); if (volver) volver.textContent = E.previaDesdeHub ? '← Mis secciones' : '← Volver al constructor';
    mostrarModo(); pintarHojas();
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

function mostrarModo() {
    $('#dpHub').hidden = E.modo !== 'hub';
    $('#dpConstructor').hidden = E.modo !== 'constructor';
    $('#dpPrevia').hidden = E.modo !== 'previa';
    escalar();
}

// ───────────── pantalla principal «Mis secciones» (js/cv-hub.js) ─────────────
function actualizarHub() { if (E.hub) E.hub.actualizar(E.cv); }

// Refresca lo que depende del estado del CV: el aviso de «sección lista» del panel y la pantalla principal (tarjetas, estados y conteo).
function refrescarEstado() {
    const r = evaluarCV(E.cv);
    pintarAvance(Object.fromEntries(r.secciones.map((s) => [s.id, s.estado])));
    pintarContinuar();
    actualizarHub();
}

// Botón «Continuar con [sección]» del pie de cada sección: sugiere la siguiente según el estado del CV (la regla del hub, sin la sección actual).
function pintarContinuar() {
    const b = $('[data-continuar]'); if (!b) return;
    const d = calcularHub(E.cv, C.PASOS[E.paso].id).destino;
    b.dataset.destino = d.id;
    b.textContent = d.id === 'revision' ? 'Revisar mi CV' : `Continuar con ${d.nombre}`;
}

function abrirDesdeHub(id) {
    if (id === 'filtros') { flushTodo(); location.href = 'cv-filtros.html'; return; }
    const i = C.PASOS.findIndex((p) => p.id === id);
    if (i >= 0) irAPaso(i);
}

function irAHub() {
    flushTodo(); E.cv = D.leerCV();
    if (E.empujado) { E.empujado = false; history.back(); return; }                 // deshace el pushState: el manejador de «atrás» muestra el hub
    E.modo = 'hub'; history.replaceState(null, '', location.pathname + location.search);
    mostrarModo(); actualizarHub();
    window.scrollTo({ top: $('#dpApp').offsetTop - 80, behavior: 'smooth' });
}

// Botón «atrás» (o «adelante») del navegador: se muestra lo que diga la dirección actual.
function alNavegar() {
    flushTodo(); E.cv = D.leerCV(); E.empujado = false;
    leerHash(); mostrarModo();
    if (E.modo === 'hub') actualizarHub();
    else if (E.modo === 'previa') { E.previaDesdeHub = false; pintarHojas(); }
    else dibujarPaso();
}

// ───────────── cambios de datos: propios y de otros dispositivos ─────────────
function refrescarMemoria() {
    E.cv = D.leerCV();
    clearTimeout(refrescarMemoria.t);
    refrescarMemoria.t = setTimeout(() => { $$('[data-previa]').forEach((n) => n._pintar && n._pintar()); refrescarEstado(); pintarHojas(); const r = $('[data-revision]'); if (r) pintarRevision(r); }, 120);
}
E.alRefrescar = refrescarMemoria;   // gancho para los archivos que se separen del director (sin importar este archivo)

// Llega algo de otro dispositivo: se actualiza lo que se ve SIN reconstruir el formulario.
function conciliar() {
    const id = C.PASOS[E.paso].id;
    if (id === 'datos' || id === 'formacion' || id === 'perfil') sincronizarCampos($('#dpPanel'));
    else if (TIPO_DE_PASO[id]) { reconciliarLista(TIPO_DE_PASO[id]); if (id === 'experiencia') sincronizarCampos($('#dpPanel')); }
    else if (id === 'habilidades') pintarChips();
    else if (id === 'revision') { const r = $('[data-revision]'); if (r) pintarRevision(r); }
}

// ───────────── arranque ─────────────
function armar() {
    $('#dpApp').replaceChildren(
        el('div', { id: 'dpHub', class: 'hub', hidden: true }),
        el('div', { id: 'dpConstructor', class: 'dp-constructor' },
            el('section', { id: 'dpPanel', class: 'dp-panel' }),
            el('aside', { class: 'dp-lateral', 'aria-label': 'Vista previa de tu CV' },
                el('div', { class: 'dpc-pega', 'aria-hidden': 'true', text: 'TU PERFIL, LISTO PARA MOSTRAR' }),
                el('div', { class: 'dp-lateral-cab' }, el('strong', { text: 'Vista previa' }), el('span', { class: 'dp-suave', text: ' · hoja A4' })),
                el('div', { class: 'dp-a4-wrap' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' }))),
                el('p', { 'data-ajuste': '' }),
                el('button', { type: 'button', class: 'dp-btn dp-btn-chico', text: 'Ver más grande', onclick: () => abrirPrevia() }))),
        el('div', { id: 'dpPrevia', class: 'dp-previa', hidden: true },
            el('div', { class: 'dp-previa-barra' },
                el('button', { type: 'button', id: 'dpVolverPrevia', class: 'dp-btn', text: '← Volver al constructor', onclick: () => (E.previaDesdeHub ? irAHub() : irAPaso(E.paso)) }),
                el('span', { 'data-ajuste': '' }),
                el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Imprimir o guardar PDF', onclick: imprimir })),
            el('div', { class: 'dp-a4-wrap dp-a4-grande' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' }))),
            ayudaPdf(),
            el('p', { class: 'dp-suave', 'data-nota-diseno': '' })),
        // Medición de la página (fuera de pantalla): cuánto ocupa el CV frente al alto útil de un A4.
        el('div', { id: 'dpMedida', class: 'dp-medida', 'aria-hidden': 'true' }, el('div', { class: 'dp-a4' }, el('div', { class: 'dp-a4-in' })), el('div', { id: 'dpSonda', class: 'dp-sonda' })));
    E.hub = crearHub({ alAbrir: abrirDesdeHub, alPrevia: () => abrirPrevia() });
    $('#dpHub').append(E.hub.el);
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => escalar()); $$('.dp-a4-wrap').forEach((w) => ro.observe(w)); }
    window.addEventListener('resize', escalar);
}

function leerHash() {
    const h = location.hash.replace('#', '');
    if (h === 'previa') { E.modo = 'previa'; return; }
    const i = C.PASOS.findIndex((p) => p.id === h);
    if (i >= 0) { E.paso = i; E.modo = 'constructor'; } else E.modo = 'hub';   // sin enlace a una sección, se abre «Mis secciones»
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    const app = $('#dpApp');
    app.replaceChildren(el('p', { class: 'dp-cargando', text: 'Cargando tu CV…' }));
    const listo = await Promise.race([SigaEstado.listo.then(() => true), new Promise((r) => setTimeout(() => r(false), 10000))]);
    if (!listo) {
        app.replaceChildren(el('div', { class: 'dp-panel' }, el('p', { text: 'No pudimos cargar tu cuenta. Revisa tu conexión e inténtalo de nuevo.' }),
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: 'Reintentar', onclick: () => location.reload() })));
        return;
    }
    E.cv = D.leerCV();
    armar(); pintarHoja(); leerHash(); mostrarModo(); dibujarPaso();
    if (E.modo === 'previa') abrirPrevia();

    window.addEventListener('popstate', alNavegar);
    D.alCambiar(() => { E.cv = D.leerCV(); conciliar(); refrescarEstado(); pintarHojas(); });
    D.alConflicto((ev) => {
        toast({
            id: 'conflicto', texto: C.AVISO_CONFLICTO,
            boton: ev.tieneMia ? 'Recuperar la mía' : null,
            alBoton: () => { D.recuperarMia(ev.clave); refrescarMemoria(); conciliar(); },
        });
    });

    // Si guardar falla de forma sostenida, se avisa; si todo va bien, nunca se muestra nada.
    let fallos = 0;
    setInterval(() => {
        if (D.estadoSync() === 'error') { fallos += 1; if (fallos >= 2) toast({ id: 'error', texto: C.AVISO_ERROR_GUARDADO, persistente: true }); }
        else { fallos = 0; quitarToast('error'); }
    }, 5000);

    const subir = () => { flushTodo(); D.sincronizar(); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') subir(); });
    window.addEventListener('pagehide', subir);
}

iniciar();
