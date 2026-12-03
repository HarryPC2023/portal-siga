// js/entrevista-estado.js — Lo que guarda «Prepárate para tu Entrevista» en la cuenta del alumno, sobre SigaEstado.
//
// No crea tablas: usa el módulo «desarrollo» de SigaEstado (una fila por elemento, sincronizada entre PC y celular).
// Se recibe `estado` (SigaEstado) por parámetro para poder probar este archivo sin la nube.
//
// Claves nuevas del módulo «desarrollo»:
//   entrevista:respuesta:<id de la pregunta> → { ideas: [{ t, d }], actualizado }
//       t = título breve de la idea (hasta 80 caracteres), d = detalle opcional (hasta 300); como máximo MAX_IDEAS ideas.
//   entrevista:area → { familia, carrera, actualizado }: el área elegida para Simula (carrera opcional; se cambia cuando quieras).
//   entrevista:historia:<id> → { titulo, situacion, participacion, resultado, aprendizaje, competencias[], origen, actualizado }: una historia del alumno (ver entrevista-historias-nucleo.js).
//   entrevista:org:<id> → { nombre, dedica, interes, preguntaria, registros[], actualizado }: ficha de una organización y sus registros de entrevista (ver entrevista-organizaciones-nucleo.js).
//   entrevista:practica:<id de la pregunta> → registro de práctica (solo contadores, fechas e identificadores; NUNCA la respuesta).
//       Ver «Registro de práctica» más abajo: se escribe por INTENCIONES (+1 práctica, repregunta saltada…), no por valores calculados.
//
// IMPORTANTE: aquí solo va TEXTO. Las grabaciones de la entrevista grabada NUNCA se guardan en SigaEstado
// (se sincroniza con la nube): viven en memoria durante la sesión y, si el alumno lo decide, en IndexedDB de su dispositivo.

import { PREFIJO_HISTORIA, limpiarHistoria, estaVacia, idHistoriaValido, ordenarHistorias } from './entrevista-historias-nucleo.js?v=1';
import { PREFIJO_ORG, MAX_ORGANIZACIONES, limpiarOrganizacion, organizacionVacia, idValido as idOrgValido, idNuevo as idOrgNuevo, ordenarOrganizaciones } from './entrevista-organizaciones-nucleo.js?v=1';

export const MODULO = 'desarrollo';
export const PREFIJO_RESPUESTA = 'entrevista:respuesta:';
export const CLAVE_AREA = 'entrevista:area';   // → { familia, carrera, actualizado } (la preferencia de área de Simula)
export const MAX_IDEAS = 4;
export const MAX_TITULO = 80;
export const MAX_DETALLE = 300;

const t = (v) => (typeof v === 'string' ? v.trim() : '');

// La misma limpieza que usa el núcleo de Simula (se repite aquí para que este archivo no dependa de la pantalla).
export function limpiarArea(a) {
    const id = (x) => (typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x.trim()) ? x.trim() : '');
    const familia = id(a && a.familia);
    return { familia, carrera: familia ? id(a && a.carrera) : '' };
}

// Deja solo ideas con contenido, recorta a los máximos y respeta el tope. No inventa ni completa nada.
export function limpiarIdeas(ideas, max = MAX_IDEAS) {
    return (Array.isArray(ideas) ? ideas : [])
        .map((i) => ({ t: t(i && i.t).slice(0, MAX_TITULO), d: t(i && i.d).slice(0, MAX_DETALLE) }))
        .filter((i) => i.t || i.d)
        .slice(0, max);
}

// ───────────── Registro de práctica ─────────────
export const PREFIJO_PRACTICA = 'entrevista:practica:';
export const MAX_ACTIVIDADES = 5;     // lo que se MUESTRA al alumno como «actividad reciente»
export const MAX_IDS = 20;            // lo que se RECUERDA para no contar dos veces una misma práctica
export const MAX_INTENTOS = 2;        // veces que se reaplica una intención que desapareció antes de avisar al alumno
export const MAX_COLA = 200;
export const TIPOS_INTENCION = ['practica', 'repregunta_respondida', 'repregunta_saltada', 'pregunta_sorpresa', 'autorrevision', 'repasar'];

const entero = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
const corto = (x, n) => (typeof x === 'string' ? x.slice(0, n) : undefined);

export function registroVacio() {
    return {
        contadorPracticas: 0, ultimaPractica: 0,
        repreguntasRespondidas: 0, repreguntasSaltadas: 0, preguntasSorpresa: 0,
        autorrevisiones: 0,            // cuántas autorrevisiones tuvieron al menos un criterio marcado (Expresarte)
        criteriosMarcados: 0,          // cuántos criterios marcó en la última autorrevisión (no cuáles)
        quieroRepasarla: false,
        actividades: [],               // [{ i: id, tipo, f: fecha, r?: resultado mínimo }] más recientes primero, máx. MAX_ACTIVIDADES
        ids: [],                       // [[id, fecha]] de lo ya contado, más recientes primero, máx. MAX_IDS
    };
}

// Lee un valor (posiblemente viejo o dañado) y devuelve siempre un registro completo y acotado.
export function normalizarRegistro(v) {
    const b = registroVacio();
    if (!v || typeof v !== 'object') return b;
    return {
        contadorPracticas: entero(v.contadorPracticas), ultimaPractica: entero(v.ultimaPractica),
        repreguntasRespondidas: entero(v.repreguntasRespondidas), repreguntasSaltadas: entero(v.repreguntasSaltadas),
        preguntasSorpresa: entero(v.preguntasSorpresa), autorrevisiones: entero(v.autorrevisiones), criteriosMarcados: entero(v.criteriosMarcados),
        quieroRepasarla: v.quieroRepasarla === true,
        actividades: (Array.isArray(v.actividades) ? v.actividades : [])
            .filter((a) => a && typeof a.i === 'string' && typeof a.tipo === 'string')
            .slice(0, MAX_ACTIVIDADES)
            .map((a) => { const o = { i: a.i.slice(0, 16), tipo: a.tipo.slice(0, 30), f: entero(a.f) }; const r = corto(a.r, 40); if (r) o.r = r; return o; }),
        ids: (Array.isArray(v.ids) ? v.ids : [])
            .filter((x) => Array.isArray(x) && typeof x[0] === 'string')
            .slice(0, MAX_IDS)
            .map((x) => [x[0].slice(0, 16), entero(x[1])]),
    };
}

// Datos mínimos que acepta cada tipo de intención; todo lo demás se descarta.
function limpiarDatos(tipo, d) {
    d = d && typeof d === 'object' ? d : {};
    if (tipo === 'practica') return { contexto: d.contexto === 'sesion' ? 'sesion' : 'individual' };
    if (tipo === 'autorrevision') return { criterios: Math.min(entero(d.criterios), 50) };
    if (tipo === 'repasar') return { valor: d.valor === true };
    return {};
}

// ¿Esta intención ya está reflejada en el registro?
function yaAplicada(reg, it) {
    if (it.tipo === 'repasar') return reg.quieroRepasarla === !!(it.datos && it.datos.valor);
    return reg.ids.some((x) => x[0] === it.id);
}
// Lista llena y su entrada más antigua es POSTERIOR a la intención: pudo haberse aplicado y salido de la lista.
// No se puede saber; se prefiere no contar dos veces (perder un conteo en un caso casi imposible).
function posiblementeDesalojada(reg, it) {
    return it.tipo !== 'repasar' && reg.ids.length >= MAX_IDS && reg.ids[reg.ids.length - 1][1] > it.t;
}

// Aplica UNA intención sobre un registro. Función pura: no toca SigaEstado.
export function aplicarIntencion(reg, it) {
    const r = normalizarRegistro(reg);
    switch (it.tipo) {
        case 'practica': r.contadorPracticas += 1; r.ultimaPractica = Math.max(r.ultimaPractica, it.t); break;
        case 'repregunta_respondida': r.repreguntasRespondidas += 1; break;
        case 'repregunta_saltada': r.repreguntasSaltadas += 1; break;
        case 'pregunta_sorpresa': r.preguntasSorpresa += 1; break;
        case 'autorrevision': r.criteriosMarcados = it.datos.criterios; if (it.datos.criterios >= 1) r.autorrevisiones += 1; break;
        case 'repasar': r.quieroRepasarla = !!it.datos.valor; return r;      // preferencia explícita: no cuenta ni entra en actividades
        default: return r;
    }
    const res = it.tipo === 'practica' ? it.datos.contexto : (it.tipo === 'autorrevision' ? String(it.datos.criterios) + ' criterios' : undefined);
    const act = { i: it.id, tipo: it.tipo, f: it.t }; if (res) act.r = res;
    r.actividades = [act, ...r.actividades.filter((a) => a.i !== it.id)].sort((a, b) => b.f - a.f).slice(0, MAX_ACTIVIDADES);
    r.ids = [[it.id, it.t], ...r.ids.filter((x) => x[0] !== it.id)].slice(0, MAX_IDS);
    return r;
}

export function crearEntrevistaEstado(estado, { almacen = (typeof localStorage !== 'undefined' ? localStorage : null), uid = '', ahora = () => Date.now(), nuevoId = () => Math.random().toString(36).slice(2, 10) } = {}) {
    const clave = (id) => PREFIJO_RESPUESTA + id;
    const clavePractica = (id) => PREFIJO_PRACTICA + id;
    const K_COLA = 'siga_entrevista_intenciones_v1:' + uid;

    function leerIdeas(id) {
        const v = estado.leer(MODULO, clave(id));
        return v && typeof v === 'object' ? limpiarIdeas(v.ideas) : [];
    }

    // «Mi área» (familia y carrera opcional) para Simula: una sola fila por persona; es una preferencia, gana lo último que se guardó.
    function leerArea() { return limpiarArea(estado.leer(MODULO, CLAVE_AREA)); }
    function guardarArea(a) {
        const l = limpiarArea(a);
        try {
            if (l.familia) estado.guardar(MODULO, CLAVE_AREA, { ...l, actualizado: ahora() });
            else estado.borrar(MODULO, CLAVE_AREA);
            return { ok: true, area: l };
        } catch (e) { console.error('entrevista: no se pudo guardar el área', e); return { ok: false, area: l }; }
    }

    // Guarda las ideas de una pregunta. Si no queda ninguna con contenido, borra la fila (la pregunta vuelve a «Sin empezar»).
    function guardarIdeas(id, ideas) {
        const limpias = limpiarIdeas(ideas);
        try {
            if (limpias.length) estado.guardar(MODULO, clave(id), { ideas: limpias, actualizado: Date.now() });
            else estado.borrar(MODULO, clave(id));
            return { ok: true, ideas: limpias };
        } catch (e) {
            console.error('entrevista: no se pudo guardar', id, e);
            return { ok: false, ideas: limpias };
        }
    }

    // Cuántas ideas guardó el alumno por pregunta: Map(id → cantidad). Sirve para el estado de cada tarjeta.
    function resumen() {
        const m = new Map();
        for (const { clave: c, valor } of estado.listar(MODULO, PREFIJO_RESPUESTA)) {
            const n = valor && typeof valor === 'object' ? limpiarIdeas(valor.ideas).length : 0;
            if (n) m.set(c.slice(PREFIJO_RESPUESTA.length), n);
        }
        return m;
    }

    // ───────────── Mis historias ─────────────
    // Una fila por historia. Con `id` se actualiza esa; sin `id` se crea una nueva. Una historia sin nada escrito no se guarda.
    function leerHistorias() {
        const lista = [];
        for (const { clave: c, valor } of estado.listar(MODULO, PREFIJO_HISTORIA)) {
            const id = c.slice(PREFIJO_HISTORIA.length);
            if (!idHistoriaValido(id) || !valor || typeof valor !== 'object') continue;
            lista.push({ id, ...limpiarHistoria(valor), actualizado: Number.isFinite(valor.actualizado) ? valor.actualizado : 0 });
        }
        return ordenarHistorias(lista);
    }
    function guardarHistoria(h) {
        const limpia = limpiarHistoria(h);
        const id = idHistoriaValido(h && h.id) ? h.id : nuevoId().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'h' + ahora().toString(36);
        if (estaVacia(limpia)) return { ok: true, id, vacia: true };
        try {
            const actualizado = ahora();
            estado.guardar(MODULO, PREFIJO_HISTORIA + id, { ...limpia, actualizado });
            return { ok: true, id, historia: { id, ...limpia, actualizado } };
        } catch (e) { console.error('entrevista: no se pudo guardar la historia', id, e); return { ok: false, id }; }
    }
    // Borra SOLO esa historia: no toca preguntas, ideas clave ni prácticas.
    function borrarHistoria(id) {
        if (!idHistoriaValido(id)) return { ok: false };
        try { estado.borrar(MODULO, PREFIJO_HISTORIA + id); return { ok: true }; }
        catch (e) { console.error('entrevista: no se pudo borrar la historia', id, e); return { ok: false }; }
    }
    function alCambiarHistorias(fn) {
        return estado.alCambiar(MODULO, null, (ev) => {
            if (ev.origen !== 'local' && String(ev.clave || '').startsWith(PREFIJO_HISTORIA)) fn(ev);
        });
    }

    // ───────────── Fichas de organización ─────────────
    // Una fila por organización (con sus registros de entrevista dentro). Sin nombre no se guarda. Tope de MAX_ORGANIZACIONES filas:
    // al intentar crear una más NO se guarda y se devuelve { ok:false, motivo:'tope' } para que la pantalla lo explique.
    function leerOrganizaciones() {
        const lista = [];
        for (const { clave: c, valor } of estado.listar(MODULO, PREFIJO_ORG)) {
            const id = c.slice(PREFIJO_ORG.length);
            if (!idOrgValido(id) || !valor || typeof valor !== 'object') continue;
            const l = limpiarOrganizacion(valor);
            if (organizacionVacia(l)) continue;
            lista.push({ id, ...l, actualizado: Number.isFinite(valor.actualizado) ? valor.actualizado : 0 });
        }
        return ordenarOrganizaciones(lista);
    }
    function guardarOrganizacion(o) {
        const limpia = limpiarOrganizacion(o);
        const id = idOrgValido(o && o.id) ? o.id : idOrgNuevo(nuevoId, ahora);
        if (organizacionVacia(limpia)) return { ok: true, id, vacia: true };
        try {
            const existe = estado.listar(MODULO, PREFIJO_ORG).some((f) => f.clave === PREFIJO_ORG + id);
            if (!existe && estado.listar(MODULO, PREFIJO_ORG).length >= MAX_ORGANIZACIONES) return { ok: false, id, motivo: 'tope' };
            const actualizado = ahora();
            estado.guardar(MODULO, PREFIJO_ORG + id, { ...limpia, actualizado });
            return { ok: true, id, organizacion: { id, ...limpia, actualizado } };
        } catch (e) { console.error('entrevista: no se pudo guardar la organización', id, e); return { ok: false, id, motivo: 'error' }; }
    }
    // Borra SOLO esa ficha (con sus registros). «Deshacer» la vuelve a guardar desde la copia que la pantalla conserva en memoria.
    function borrarOrganizacion(id) {
        if (!idOrgValido(id)) return { ok: false };
        try { estado.borrar(MODULO, PREFIJO_ORG + id); return { ok: true }; }
        catch (e) { console.error('entrevista: no se pudo borrar la organización', id, e); return { ok: false }; }
    }
    function alCambiarOrganizaciones(fn) {
        return estado.alCambiar(MODULO, null, (ev) => {
            if (ev.origen !== 'local' && String(ev.clave || '').startsWith(PREFIJO_ORG)) fn(ev);
        });
    }

    // Avisos de cambios que llegan de OTRO dispositivo u otra pestaña (los propios se ignoran).
    function alCambiar(fn) {
        return estado.alCambiar(MODULO, null, (ev) => {
            if (ev.origen !== 'local' && String(ev.clave || '').startsWith(PREFIJO_RESPUESTA)) fn(ev);
        });
    }

    // ───────────── Registro de práctica ─────────────
    // La cola de intenciones vive en el MISMO almacén que la cola de SigaEstado (misma durabilidad) y por usuario.
    function leerCola() {
        try { const raw = almacen && almacen.getItem(K_COLA); const a = raw ? JSON.parse(raw) : []; return Array.isArray(a) ? a : []; } catch { return []; }
    }
    function guardarCola(cola) {
        try { almacen && almacen.setItem(K_COLA, JSON.stringify(cola.slice(-MAX_COLA))); } catch (e) { console.error('entrevista: no se pudo guardar la cola', e); }
    }

    function leerPractica(preguntaId) { return normalizarRegistro(estado.leer(MODULO, clavePractica(preguntaId))); }

    // Aplica la intención sobre el valor ACTUAL (lectura y escritura seguidas, sin esperas: nadie se interpone).
    // Comprueba ANTES de contar: si el identificador ya está, no suma nada.
    function aplicar(it) {
        try {
            const reg = leerPractica(it.preguntaId);
            if (yaAplicada(reg, it)) return { ok: true, estado: 'ya_aplicada' };
            estado.guardar(MODULO, clavePractica(it.preguntaId), aplicarIntencion(reg, it));
            return { ok: true, estado: 'aplicada' };
        } catch (e) {
            console.error('entrevista: no se pudo registrar', it.preguntaId, e);
            return { ok: false, estado: 'error' };
        }
    }

    // Registra una intención. `id` lo da quien llama (una práctica = un id): si se pulsa dos veces, no cuenta dos veces.
    // Primero la guarda en la cola (por si se cierra la página) y luego la aplica.
    function registrar(preguntaId, { id, tipo, datos } = {}) {
        if (!TIPOS_INTENCION.includes(tipo)) throw new Error('entrevista: tipo de intención desconocido: ' + tipo);
        if (!preguntaId) throw new Error('entrevista: falta la pregunta');
        const idFinal = String(id || nuevoId()).slice(0, 16);
        let cola = leerCola();
        let it = cola.find((x) => x.id === idFinal && x.preguntaId === preguntaId && x.tipo === tipo);
        if (!it) {
            it = { id: idFinal, preguntaId, tipo, datos: limpiarDatos(tipo, datos), t: ahora(), intentos: 0 };
            if (tipo === 'repasar') cola = cola.filter((x) => !(x.preguntaId === preguntaId && x.tipo === 'repasar'));   // solo vale la última decisión
            cola.push(it);
            guardarCola(cola);
        }
        const r = aplicar(it);
        return { ...r, id: idFinal };
    }

    // Revisa la cola y repara lo que se perdió por un conflicto o una descarga completa. Se puede llamar cuantas veces haga falta.
    //   · aparece en la vista y no hay envío pendiente de esa clave → confirmada: sale de la cola
    //   · aparece en la vista pero hay envío pendiente              → enviada: se espera
    //   · no aparece                                                → se reaplica (máx. MAX_INTENTOS); si se agota, se conserva y se avisa
    function conciliar() {
        const cola = leerCola();
        if (!cola.length) return { pendientes: 0, agotadas: [] };
        let enCola = [];
        try { enCola = typeof estado.pendientes === 'function' ? estado.pendientes() : []; } catch { enCola = []; }
        const hayEnvio = (c) => enCola.some((o) => o.modulo === MODULO && o.clave === c);
        const resto = []; const agotadas = [];
        for (const it of cola) {
            let reg;
            try { reg = leerPractica(it.preguntaId); } catch { resto.push(it); continue; }        // aún sin sesión: se queda en la cola
            const c = clavePractica(it.preguntaId);
            if (yaAplicada(reg, it)) { if (hayEnvio(c)) resto.push(it); continue; }
            if (posiblementeDesalojada(reg, it)) continue;
            if (it.intentos >= MAX_INTENTOS) { it.agotada = true; resto.push(it); agotadas.push({ id: it.id, preguntaId: it.preguntaId, tipo: it.tipo }); continue; }
            it.intentos += 1;
            aplicar(it);
            resto.push(it);
        }
        guardarCola(resto);
        return { pendientes: resto.length, agotadas };
    }

    // Vuelve a dar intentos a las intenciones agotadas (botón «Reintentar sincronizar»).
    function reintentar() {
        guardarCola(leerCola().map((it) => ({ ...it, intentos: 0, agotada: false })));
        return conciliar();
    }

    // Deja la conciliación funcionando: al abrir, al llegar cambios de otro dispositivo, tras un conflicto y cada minuto.
    // `alAvisar(lista)` se llama cuando hay intenciones agotadas (para mostrar el mensaje al alumno).
    function iniciarConciliacion({ alAvisar = null, cadaMs = 60000 } = {}) {
        let pendienteCorrer = null;
        const correr = () => { pendienteCorrer = null; const r = conciliar(); if (r.agotadas.length && alAvisar) { try { alAvisar(r.agotadas); } catch (e) { console.error(e); } } };
        const programar = () => { if (pendienteCorrer === null) pendienteCorrer = setTimeout(correr, 0); };
        const quitar = [];
        if (typeof estado.alCambiar === 'function') quitar.push(estado.alCambiar(MODULO, null, (ev) => { if (ev && ev.origen !== 'local' && String(ev.clave || '').startsWith(PREFIJO_PRACTICA)) programar(); }));
        if (typeof estado.alConflicto === 'function') quitar.push(estado.alConflicto((c) => { if (c && c.modulo === MODULO && String(c.clave || '').startsWith(PREFIJO_PRACTICA)) programar(); }));
        const reloj = cadaMs > 0 ? setInterval(programar, cadaMs) : null;
        correr();
        return () => { quitar.forEach((f) => { try { f && f(); } catch { /* ignorar */ } }); if (reloj) clearInterval(reloj); if (pendienteCorrer !== null) clearTimeout(pendienteCorrer); };
    }

    return { leerArea, guardarArea, leerIdeas, guardarIdeas, resumen, alCambiar, leerHistorias, guardarHistoria, borrarHistoria, alCambiarHistorias, leerOrganizaciones, guardarOrganizacion, borrarOrganizacion, alCambiarOrganizaciones, leerPractica, registrar, conciliar, reintentar, iniciarConciliacion };
}
