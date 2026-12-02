// js/entrevista-practica.js — Pieza de práctica REUTILIZABLE («Aprende a responder» hoy; Simula después).
//
// Una sola pieza, un solo flujo (opción B): respuesta → repreguntas (una a la vez) → autorrevisión → cierre.
// Reglas (acordadas):
//   · La práctica se registra SOLO al pulsar «Terminé mi respuesta». Abrir la pantalla o el cronómetro no cuenta.
//   · Cada repregunta se registra aparte: «La respondí» o «Saltar». Si se cierra la pantalla, NO se registra nada por esa repregunta.
//   · La autorrevisión es independiente: si no se guarda, la práctica cuenta pero no suma criterios de «Expresarte».
//   · Todo se registra con crearEntrevistaEstado(...).registrar(), con un id propio por acción (doble clic o reintento = sin duplicados).
//   · No se guarda ningún texto de la respuesta: solo contadores. La rúbrica por criterio vive en pantalla; solo se guarda cuántos marcaste.
//   · Se puede practicar HABLANDO o ESCRIBIENDO. Lo escrito vive solo en la memoria de esta pantalla: no se guarda, no se envía y desaparece al salir
//     (se puede copiar). Solo se recuerda, en este navegador, qué modo prefieres.
import { crearEntrevistaEstado } from './entrevista-estado.js?v=1';

export const OPCIONES_REVISION = ['Lo hice', 'Necesito mejorarlo', 'Quiero practicarlo'];
export const OPCION_NO_APLICA = 'No aplica en mi respuesta';
export const MAX_TEXTO = 3000;
const LS_MODO = 'siga_entrevista_modo';
let modoMemoria = null;
function leerModo() { if (modoMemoria) return modoMemoria; try { modoMemoria = localStorage.getItem(LS_MODO) === 'escrita' ? 'escrita' : 'voz'; } catch { modoMemoria = 'voz'; } return modoMemoria; }
function guardarModo(m) { modoMemoria = m; try { localStorage.setItem(LS_MODO, m); } catch { /* sin almacenamiento: queda solo en pantalla */ } }

export const AVISO_AGOTADA = 'Tu práctica quedó guardada en este dispositivo. Aún no se sincronizó con tu cuenta; no necesitas repetirla.';

const ETIQUETA_REPREGUNTA = {
    comprension: 'Para comprobar si lo entiendes',
    aplicacion: 'Para aplicarlo',
    experiencia: 'Sobre tu experiencia',
};

// Las generales traen las repreguntas como texto; las técnicas como { tipo, texto }. Aquí quedan iguales para la pantalla.
export function repreguntasDe(ficha) {
    const lista = ficha && Array.isArray(ficha.repreguntas) ? ficha.repreguntas : [];
    return lista.map((r) => (typeof r === 'string' ? { tipo: '', texto: r } : { tipo: String((r && r.tipo) || ''), texto: String((r && r.texto) || '') }))
        .filter((r) => r.texto.trim());
}

// Criterios de la autorrevisión: la rúbrica de las generales; en las técnicas (sin rúbrica) los puntos de una buena respuesta.
export function criteriosDe(ficha) {
    if (ficha && Array.isArray(ficha.rubrica) && ficha.rubrica.length) return ficha.rubrica.map(String);
    if (ficha && Array.isArray(ficha.puntos)) return ficha.puntos.map(String);
    return [];
}

// Abre los datos de entrevista con la cola local y deja la conciliación funcionando. Lo usan Aprende, Simula y la página de prueba.
export function abrirDatosEntrevista(estado, alAvisar) {
    const datos = crearEntrevistaEstado(estado, { almacen: window.localStorage, uid: estado.uid() });
    datos.iniciarConciliacion({ alAvisar: (lista) => { if (alAvisar) alAvisar(AVISO_AGOTADA, lista); } });
    return datos;
}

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
const caja = (titulo, ...hijos) => el('section', { class: 'ea-caja' }, el('h3', { text: titulo }), ...hijos);
const nuevoId = () => Math.random().toString(36).slice(2, 10);

// opciones:
//   pregunta {id, pregunta}, ficha, color, datos (crearEntrevistaEstado), contexto ('individual' | 'sesion'),
//   ideas() → array de ideas o null si están ocultas, alVolver() → regresa a la ficha (o sale de la sesión), alTerminar?(resumen) → aviso para una sesión,
//   etiquetaSalir → texto del botón de salida, siguiente?: { texto, alSiguiente } → en una sesión, el cierre ofrece pasar a la siguiente pregunta en vez de «Practicar de nuevo».
// Devuelve { nodo, iniciar(), estado() }. Mientras no se pulse «Terminé mi respuesta» no hay nada registrado.
export function crearPiezaPractica({ pregunta, ficha, color = '#7A1CFF', datos, contexto = 'individual', ideas = () => [], alVolver = () => {}, alTerminar = null, etiquetaSalir = 'Volver a la ficha', siguiente = null }) {
    const repreguntas = repreguntasDe(ficha);
    const criterios = criteriosDe(ficha);
    const nodo = el('div', { class: 'ea-pr', style: `--c:${color}` });
    let ronda = null;   // { ids, paso, rep, marcas, resultado, t0 }
    let reloj = null;
    let avisada = false;

    function nuevaRonda() {
        return { ids: { practica: nuevoId(), autorrev: nuevoId(), rep: repreguntas.map(() => nuevoId()) }, paso: 'respuesta', rep: 0, marcas: {}, texto: '', practicada: false, respondidas: 0, saltadas: 0, autorrevision: null, t0: Date.now() };
    }
    const parar = () => { if (reloj) { clearInterval(reloj); reloj = null; } };
    const mostrar = (...hijos) => { parar(); nodo.replaceChildren(...hijos); };
    const botonSalir = () => { const b = el('button', { type: 'button', class: 'ea-btn', text: etiquetaSalir }); b.addEventListener('click', () => { parar(); ronda = null; alVolver(); }); return b; };
    const msgError = () => el('p', { class: 'ea-msg', role: 'alert', text: 'No se pudo registrar. Inténtalo de nuevo: no se duplicará.' });

    function registrar(tipo, id, extra, alExito, alFallo) {
        let r;
        try { r = datos.registrar(pregunta.id, { id, tipo, datos: extra }); } catch (e) { console.error(e); r = { ok: false }; }
        if (r.ok) alExito(); else alFallo();
    }

    // Copiar lo escrito (sirve para guardarlo donde la persona quiera: SIGA no lo conserva)
    function botonCopiar() {
        const b = el('button', { type: 'button', class: 'ea-btn', text: 'Copiar mi respuesta' });
        b.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(ronda.texto); b.textContent = 'Copiada'; } catch { b.textContent = 'Selecciónala y cópiala'; }
            setTimeout(() => { b.textContent = 'Copiar mi respuesta'; }, 1800);
        });
        return b;
    }
    const cajaTextoEscrito = () => (ronda.texto.trim()
        ? el('details', { class: 'ea-pr-escrito', open: true }, el('summary', { text: 'Tu respuesta escrita (solo está en esta pantalla)' }), el('div', { class: 'ea-pr-texto-ver', text: ronda.texto }), el('div', { class: 'ea-fila' }, botonCopiar()))
        : null);

    // Paso 2: respuesta principal (con cronómetro; hablando o escribiendo)
    function pasoRespuesta() {
        const lista = ideas();
        const cron = el('p', { class: 'ea-pr-cron', role: 'timer', 'aria-label': 'Tiempo de tu respuesta', text: '00:00' });
        const aviso = el('div');
        const terminar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', text: 'Terminé mi respuesta' });
        const salir = el('button', { type: 'button', class: 'ea-btn', text: etiquetaSalir });
        salir.addEventListener('click', () => { parar(); ronda = null; alVolver(); });

        const privacidad = el('p', { class: 'ea-nota' });
        const zona = el('div');
        const bVoz = el('button', { type: 'button', class: 'ea-op', text: 'Hablando' });
        const bEscrita = el('button', { type: 'button', class: 'ea-op', text: 'Escribiendo' });
        const pintarModo = () => {
            const escribe = leerModo() === 'escrita';
            [[bVoz, !escribe], [bEscrita, escribe]].forEach(([b, on]) => { b.classList.toggle('ea-op-on', on); b.setAttribute('aria-pressed', String(on)); });
            privacidad.textContent = escribe
                ? 'Lo que escribas no se guarda ni se envía a ningún lado, y nadie más lo ve: se queda solo en esta pantalla y desaparece al salir. Si quieres conservarlo, cópialo.'
                : 'Contesta en voz alta, como en la entrevista. No se graba nada ni se guarda lo que digas: solo se registra que practicaste.';
            if (!escribe) { zona.replaceChildren(); return; }
            const ta = el('textarea', { id: 'eaPrTexto-' + pregunta.id, class: 'ea-pr-texto', rows: '8', maxlength: String(MAX_TEXTO), placeholder: 'Escribe tu respuesta como la dirías en la entrevista' });
            ta.value = ronda.texto;
            const cuenta = el('span', { class: 'ea-msg', text: `${ronda.texto.length} / ${MAX_TEXTO}` });
            ta.addEventListener('input', () => { ronda.texto = ta.value; cuenta.textContent = `${ta.value.length} / ${MAX_TEXTO}`; });
            zona.replaceChildren(el('label', { class: 'ea-pr-etq', for: ta.id, text: 'Tu respuesta' }), ta, cuenta);
        };
        bVoz.addEventListener('click', () => { guardarModo('voz'); pintarModo(); });
        bEscrita.addEventListener('click', () => { guardarModo('escrita'); pintarModo(); });
        pintarModo();

        terminar.addEventListener('click', () => {
            if (leerModo() === 'escrita' && !ronda.texto.trim()) { aviso.replaceChildren(el('p', { class: 'ea-msg', role: 'alert', text: 'Escribe tu respuesta antes de terminar, o cambia a «Hablando».' })); return; }
            terminar.disabled = true;
            registrar('practica', ronda.ids.practica, { contexto },
                () => { ronda.practicada = true; siguienteTrasRespuesta(); },
                () => { terminar.disabled = false; aviso.replaceChildren(msgError()); });
        });
        mostrar(
            caja('Responde la pregunta',
                el('p', { class: 'ea-pr-pregunta', text: pregunta.pregunta }),
                el('div', { class: 'ea-fila', role: 'group', 'aria-label': 'Cómo quieres practicar' }, el('span', { class: 'ea-msg', text: 'Quiero practicar:' }), bVoz, bEscrita),
                privacidad,
                cron,
                lista === null ? el('p', { class: 'ea-msg', text: 'Tus ideas están ocultas para esta práctica.' })
                    : lista.length ? el('div', {}, el('p', { class: 'ea-sub', text: 'Tus ideas clave' }), el('ul', {}, lista.map((i) => el('li', {}, el('b', { text: i.t }), i.d ? ' — ' + i.d : ''))))
                        : el('p', { class: 'ea-msg', text: 'Aún no guardaste ideas clave para esta pregunta. Puedes practicar igual.' }),
                zona,
                el('div', { class: 'ea-fila' }, terminar, salir), aviso));
        const pintar = () => {
            if (!nodo.isConnected && reloj) { parar(); return; }
            const sg = Math.floor((Date.now() - ronda.t0) / 1000);
            cron.textContent = String(Math.floor(sg / 60)).padStart(2, '0') + ':' + String(sg % 60).padStart(2, '0');
        };
        reloj = setInterval(pintar, 1000);
    }

    function siguienteTrasRespuesta() { if (repreguntas.length) { ronda.paso = 'repregunta'; ronda.rep = 0; pasoRepregunta(); } else pasoAutorrevision(); }

    // Paso 3: una repregunta a la vez; «Saltar» siempre visible
    function pasoRepregunta() {
        const k = ronda.rep;
        const r = repreguntas[k];
        const aviso = el('div');
        const respondi = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', text: 'La respondí' });
        const saltar = el('button', { type: 'button', class: 'ea-btn', text: 'Saltar' });
        const avanzar = () => { ronda.rep += 1; if (ronda.rep < repreguntas.length) pasoRepregunta(); else pasoAutorrevision(); };
        const accion = (tipo, ok) => () => {
            respondi.disabled = saltar.disabled = true;
            registrar(tipo, ronda.ids.rep[k], {}, () => { ok(); avanzar(); }, () => { respondi.disabled = saltar.disabled = false; aviso.replaceChildren(msgError()); });
        };
        respondi.addEventListener('click', accion('repregunta_respondida', () => { ronda.respondidas += 1; }));
        saltar.addEventListener('click', accion('repregunta_saltada', () => { ronda.saltadas += 1; }));
        mostrar(caja(`Repregunta ${k + 1} de ${repreguntas.length}`,
            r.tipo && ETIQUETA_REPREGUNTA[r.tipo] ? el('p', { class: 'ea-sub', text: ETIQUETA_REPREGUNTA[r.tipo] }) : null,
            el('p', { class: 'ea-pr-pregunta', text: r.texto }),
            el('p', { class: 'ea-nota', text: 'Un entrevistador puede profundizar así. Respóndela en voz alta; si prefieres no hacerlo ahora, salta.' }),
            el('div', { class: 'ea-fila' }, respondi, saltar, botonSalir()), aviso));
    }

    // Paso 4: autorrevisión (solo tu percepción, sin notas)
    function pasoAutorrevision() {
        ronda.paso = 'autorrevision';
        if (!criterios.length) { pasoCierre(); return; }
        const aviso = el('div');
        const guardar = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', text: 'Guardar autorrevisión' });
        const omitir = el('button', { type: 'button', class: 'ea-btn', text: 'Terminar sin autorrevisión' });
        const filas = criterios.map((texto, k) => {
            const fila = el('div', { class: 'ea-crit', role: 'group', 'aria-label': texto }, el('p', { class: 'ea-crit-t', text: texto }));
            const botones = [...OPCIONES_REVISION, OPCION_NO_APLICA].map((o) => {
                const b = el('button', { type: 'button', class: `ea-op${o === OPCION_NO_APLICA ? ' ea-op-na' : ''}${ronda.marcas[k] === o ? ' ea-op-on' : ''}`, 'aria-pressed': String(ronda.marcas[k] === o), text: o });
                b.addEventListener('click', () => { ronda.marcas[k] = ronda.marcas[k] === o ? null : o; botones.forEach((x) => { const on = x.textContent === ronda.marcas[k]; x.classList.toggle('ea-op-on', on); x.setAttribute('aria-pressed', String(on)); }); });
                return b;
            });
            fila.append(el('div', { class: 'ea-fila' }, botones));
            return fila;
        });
        guardar.addEventListener('click', () => {
            const efectivos = Object.values(ronda.marcas).filter((m) => m && m !== OPCION_NO_APLICA).length;
            guardar.disabled = omitir.disabled = true;
            registrar('autorrevision', ronda.ids.autorrev, { criterios: efectivos },
                () => { ronda.autorrevision = efectivos; pasoCierre(); },
                () => { guardar.disabled = omitir.disabled = false; aviso.replaceChildren(msgError()); });
        });
        omitir.addEventListener('click', () => pasoCierre());
        mostrar(caja('Revisa tu práctica',
            el('p', { text: 'Marca cómo sientes cada punto. Es tu propia percepción: no hay notas ni respuestas correctas.' }),
            el('p', { class: 'ea-nota', text: 'No todos los puntos aplican a toda respuesta: una buena respuesta puede no incluirlos todos.' }),
            cajaTextoEscrito(),
            ...filas, el('div', { class: 'ea-fila' }, guardar, omitir, botonSalir()), aviso));
    }

    // Paso 5: cierre
    function pasoCierre() {
        ronda.paso = 'cierre';
        const reg = datos.leerPractica(pregunta.id);
        const repasar = el('input', { type: 'checkbox', id: 'eaPrRepasar-' + pregunta.id });
        repasar.checked = !!reg.quieroRepasarla;
        const aviso = el('p', { class: 'ea-msg', role: 'status' });
        repasar.addEventListener('change', () => {
            registrar('repasar', nuevoId(), { valor: repasar.checked }, () => { aviso.textContent = repasar.checked ? 'Anotada para repasar.' : 'Quitada de tu lista de repaso.'; }, () => { aviso.textContent = 'No se pudo guardar este cambio.'; });
        });
        const otra = el('button', { type: 'button', class: 'ea-btn ea-btn-lleno', text: siguiente ? siguiente.texto : 'Practicar de nuevo' });
        const volver = el('button', { type: 'button', class: 'ea-btn', text: etiquetaSalir });
        otra.addEventListener('click', () => { if (siguiente) { ronda = null; siguiente.alSiguiente(); } else iniciar(); });
        volver.addEventListener('click', () => { ronda = null; alVolver(); });
        if (alTerminar && !avisada) { avisada = true; try { alTerminar({ preguntaId: pregunta.id, respondidas: ronda.respondidas, saltadas: ronda.saltadas, criterios: ronda.autorrevision }); } catch (e) { console.error(e); } }
        const linea = [
            'Práctica registrada.',
            repreguntas.length ? `Repreguntas: ${ronda.respondidas} respondida(s), ${ronda.saltadas} saltada(s).` : null,
            ronda.autorrevision != null ? `Autorrevisión guardada (${ronda.autorrevision} punto(s) marcados).` : (criterios.length ? 'Sin autorrevisión esta vez.' : null),
        ].filter(Boolean).join(' ');
        mostrar(caja('Muy bien: terminaste',
            el('p', { text: linea }),
            ronda.texto.trim() ? el('div', {}, el('p', { class: 'ea-nota', text: 'Tu respuesta escrita no se guardó. Si quieres conservarla, cópiala ahora: desaparecerá al salir o practicar de nuevo.' }), el('div', { class: 'ea-fila' }, botonCopiar())) : null,
            el('p', { class: 'ea-nota', text: `Llevas ${reg.contadorPracticas} práctica(s) de esta pregunta.` }),
            el('div', { class: 'ea-fila' }, repasar, el('label', { for: repasar.id, text: 'Quiero repasarla' })), aviso,
            el('div', { class: 'ea-fila' }, otra, volver)));
    }

    function iniciar() { ronda = nuevaRonda(); pasoRespuesta(); }
    // Si la persona sale de la pantalla a mitad y vuelve, retoma donde iba (sin registrar nada nuevo).
    function retomar() {
        if (!ronda) return iniciar();
        if (ronda.paso === 'respuesta') pasoRespuesta();
        else if (ronda.paso === 'repregunta') pasoRepregunta();
        else if (ronda.paso === 'autorrevision') pasoAutorrevision();
        else pasoCierre();
    }
    return { nodo, iniciar, retomar, enCurso: () => !!ronda };
}
