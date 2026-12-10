// js/cv-listas.js — Secciones con lista del CV Profesional: tarjetas (plegado, borrado, reconciliación con otros dispositivos) y las pantallas de Proyectos, Certificaciones, Logros y Experiencia.

import { armarSemilla, abrirEnHistorias } from './entrevista-semilla.js?v=1';
import { analizarEnlaceWeb } from './desarrollo-reglas.js?v=2';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { htmlItemPrevia } from './cv-documento.js?v=6';
import { $, $$, D, campo, el, flush, limpiarSucios, marcarEstado, recolectar, sinTildes, sincronizarCampos, toast } from './cv-base.js?v=3';
import { camposCertificacion, camposExperiencia, camposLogroTexto, camposProyecto, leerItem } from './cv-campos.js?v=2';

export const COLECCION = { proyecto: 'proyectos', certificacion: 'certificaciones', logro: 'logros', experiencia: 'experiencias', habilidad: 'habilidades' };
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

export function quitar(tipo, id, clave) {
    clearTimeout(E.temporizadores.get(clave)); E.temporizadores.delete(clave); limpiarSucios(clave);
    D.quitarElemento(tipo, id);
    const tarjeta = $(`.dp-tarjeta[data-id="${id}"]`);
    if (tarjeta) tarjeta.remove();                  // el alumno acaba de pedirlo: se quita aunque el foco esté dentro
    E.cv = D.leerCV();
    E.alConciliar();
    E.alRefrescar();
}

// Concilia una lista: crea las tarjetas que faltan, quita las que ya no existen y NO toca las que se están escribiendo.
export function reconciliarLista(tipo) {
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
            E.alRefrescar();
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
function pintarSugerenciaProyectos() {
    const caja = $('[data-sug-proy]');
    if (!caja) return;
    const S = C.SUGERENCIA_PROYECTOS_PRACTICOS;
    const hay = $$('.dp-tarjeta', $('[data-lista="proyecto"]') || document).length > 0;
    caja.replaceChildren(el('span', { class: 'dpc-sug-texto', text: hay ? S.textoCon : S.textoSin }), el('a', { class: 'dp-btn dp-btn-primario dpc-sug-boton', href: S.enlace, text: S.boton }));
}

export function pasoProyectos() {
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

export function pasoCertificaciones() {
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

export function pasoLogros() {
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

export function pasoExperiencia() {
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

