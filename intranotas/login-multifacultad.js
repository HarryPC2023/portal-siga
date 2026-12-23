// login-multifacultad.js — Pantalla de sync de Intranotas (SIGA). Las notas
// las trae la extensión "SIGA Conector" (dic 2026) desde la sesión de INTRALU
// que el propio alumno abrió: SIGA ya no pide código ni contraseña.
import { supabase, obtenerSesion } from '../js/auth-siga.js?v=9';
import { FACULTADES } from './facultades-datos.js';
import { parsearAvanceCurricular } from './avance-curricular-parser.js';
import { guardarAvanceCurricular } from './avance-curricular-guardar.js';
import * as pdfjsLib from '../vendor-pdfjs/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
    new URL('../vendor-pdfjs/pdf.worker.min.mjs', import.meta.url).href;

// Interruptor para pausar la sincronización a todos: true muestra el aviso
// "Estamos mejorando la sincronización de notas".
const SYNC_EN_MANTENIMIENTO = false;

const URL_EXTENSION = 'https://chromewebstore.google.com/detail/blnabmpadgdikiljbfillnkkhljkhgna';

// Cuánto se espera sin ninguna señal de la extensión antes de rendirse.
const ESPERA_SIN_SENALES_MS = 3 * 60 * 1000;

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Sesión real de SIGA — gate.js (cargado en index.html) ya la
    // garantiza antes de mostrar esta página; si por algún motivo no
    // hubiera sesión, gate.js ya habrá redirigido al login general de
    // SIGA antes de que este código llegue a correr.
    const sesion = await obtenerSesion();
    if (!sesion) return;
    const user = sesion.user;

    // 1.5 Si ya tiene notas, va directo a "Mis notas", salvo que venga a
    // sincronizar a propósito (?sincronizar=1). El enlace a sus notas solo
    // aparece si de verdad tiene alguna.
    const { count } = await supabase
        .from('notas_curso')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id);
    if (count && count > 0) {
        if (!new URLSearchParams(window.location.search).has('sincronizar')) {
            window.location.href = 'notas.html';
            return;
        }
        document.getElementById('enlaceNotas').hidden = false;
    }

    if (SYNC_EN_MANTENIMIENTO) {
        document.getElementById('bloqueMantenimiento').classList.add('visible');
        return;
    }

    // 2. Periodo de ingreso: desde ahí se recorre el historial.
    const { data: perfil } = await supabase
        .from('perfiles_usuario')
        .select('periodo_ingreso, codigo_estudiante')
        .eq('user_id', user.id)
        .maybeSingle();

    if (perfil?.periodo_ingreso) {
        mostrarBloqueSync(user.id, perfil.periodo_ingreso);
    } else if (perfil?.codigo_estudiante) {
        const derivado = await derivarYGuardarPeriodoDesdeCodigo(user.id, perfil.codigo_estudiante);
        if (derivado) {
            mostrarBloqueSync(user.id, derivado);
        } else {
            mostrarBloquePeriodoIngreso(user.id);
        }
    } else {
        mostrarBloquePeriodoIngreso(user.id);
    }
});

/* El código UNI empieza con el año de ingreso (ej. "20231059E" -> 2023).
   Si ya está guardado, no hace falta preguntar el periodo de ingreso —
   se deriva y se guarda solo. Si el código no calza, devuelve null. */
async function derivarYGuardarPeriodoDesdeCodigo(userId, codigoEstudiante) {
    const anio = parseInt(String(codigoEstudiante).trim().slice(0, 4), 10);
    const anioValido = !Number.isNaN(anio) && anio >= 2000 && anio <= new Date().getFullYear();
    if (!anioValido) return null;

    const periodoDerivado = `${anio}-1`;
    await supabase.from('perfiles_usuario').upsert({
        user_id: userId,
        periodo_ingreso: periodoDerivado,
    }, { onConflict: 'user_id' });
    return periodoDerivado;
}

/* Guarda facultad/carrera en perfiles_usuario usando el resultado YA
   calculado por guardarAvanceCurricular() (ver avance-curricular-
   guardar.js) — nunca una elección manual. Solo se llama cuando ese
   guardado salió bien (resultadoAvance.ok); si el PDF no calzó con
   ninguna de las 11 facultades conocidas, no hay nada que guardar acá
   y el perfil simplemente se queda sin facultad hasta la próxima sync. */
async function guardarPerfilAcademicoDesdeAvance(userId, resultadoAvance) {
    // En perfiles_usuario la carrera se guarda como id (ej. "sistemas"),
    // no como nombre: el nombre se saca de facultades-datos.js al mostrarla.
    const fac = FACULTADES.find((f) => f.sigla === resultadoAvance.facultad);
    const carreraId = fac?.carreras.find((c) => c.nombre === resultadoAvance.carrera)?.id
        || resultadoAvance.carrera;

    const { error } = await supabase.from('perfiles_usuario').upsert({
        user_id: userId,
        facultad: resultadoAvance.facultad,
        carrera: carreraId,
    }, { onConflict: 'user_id' });
    if (error) {
        console.error('Error guardando facultad/carrera en perfiles_usuario:', error);
    }
}

/* Pinta la insignia de facultad/carrera en la pantalla de éxito, con
   el ícono y el color REALES de esa facultad (mismos datos que usa el
   selector de index.html) — nunca un color genérico. */
function pintarInsigniaFacultad(siglaFacultad, nombreCarrera) {
    const cont = document.getElementById('insigniaFacultad');
    const facultad = FACULTADES.find((f) => f.sigla === siglaFacultad);
    if (!cont || !facultad) return;

    cont.style.borderColor = facultad.color;
    cont.innerHTML = `
        <img class="insignia-facultad__icono" src="${facultad.icono}" alt="Ícono de ${facultad.sigla}">
        <div>
            <div class="insignia-facultad__sigla" style="color:${facultad.color};">${facultad.sigla}</div>
            <div class="insignia-facultad__carrera">${nombreCarrera}</div>
        </div>
    `;
    cont.className = 'insignia-facultad';
    cont.style.display = 'inline-flex';
}

/* ============================================================
   BLOQUE — Periodo de ingreso (una sola vez por alumno)
   ============================================================ */
function mostrarBloquePeriodoIngreso(userId) {
    const bloque = document.getElementById('bloquePeriodoIngreso');
    bloque.classList.add('visible');

    const hoy = new Date();
    let anio = hoy.getFullYear();
    let periodo = hoy.getMonth() >= 7 ? 2 : 1;
    const opciones = [];
    for (let i = 0; i < 20; i++) {
        opciones.push({ value: `${anio}-${periodo}`, label: `${anio}-${periodo}` });
        if (periodo === 1) { periodo = 2; anio -= 1; } else { periodo = 1; }
    }

    inicializarSelectPersonalizado({
        triggerId: 'ingresoTrigger', textoId: 'ingresoTriggerTexto',
        listaId: 'ingresoLista', valorId: 'ingresoValor',
        opciones,
    });

    document.getElementById('btnContinuarIngreso').addEventListener('click', async () => {
        const elegido = document.getElementById('ingresoValor').value;
        if (!elegido) return;

        const btn = document.getElementById('btnContinuarIngreso');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        const { error } = await supabase.from('perfiles_usuario').upsert({
            user_id: userId,
            periodo_ingreso: elegido,
        }, { onConflict: 'user_id' });

        if (error) {
            btn.disabled = false;
            btn.textContent = 'Continuar';
            mostrarBanner('error', 'No se pudo guardar tu periodo de ingreso. Intenta de nuevo.');
            return;
        }

        bloque.classList.remove('visible');
        mostrarBloqueSync(userId, elegido);
    });
}

/* ============================================================
   BLOQUE — Sync con Intralú (vía backend propio, código+contraseña)
   ============================================================ */
let syncCancelada = false;

/* Periodo "actual" aproximado según la fecha de hoy (mismo criterio que el
   backend): enero/febrero = verano (tipo 3 del año anterior, porque el
   verano se etiqueta con el año del ciclo 2 que le precede), marzo-julio =
   tipo 1, agosto-diciembre = tipo 2. */
function periodoActualAproximado() {
    const hoy = new Date();
    const mes = hoy.getMonth() + 1;
    const anio = hoy.getFullYear();
    if (mes <= 2) return { anio: anio - 1, tipo: 3 };
    if (mes <= 7) return { anio, tipo: 1 };
    return { anio, tipo: 2 };
}

/* Número de orden cronológico de un periodo. Dentro de un año: 1 -> 2 -> 3 (verano). */
function ordenPeriodo(anio, tipo) {
    return anio * 3 + (tipo - 1);
}

/* ¿El periodo ya terminó? Cualquiera ANTERIOR al actual está cerrado. */
function periodoCerrado(periodoRaw) {
    const anio = parseInt(String(periodoRaw).slice(0, 4), 10);
    const tipo = parseInt(String(periodoRaw).slice(4), 10);
    const actual = periodoActualAproximado();
    return ordenPeriodo(anio, tipo) < ordenPeriodo(actual.anio, actual.tipo);
}

/* Periodos cerrados que INTRALU ya dijo que no tienen cursos para este
   alumno (típicamente veranos que no llevó). Se recuerdan en el navegador
   para no volver a preguntarlos en cada sincronización. */
function claveVacios(userId) {
    return `siga_periodos_sin_cursos_${userId}`;
}
function leerPeriodosVacios(userId) {
    try { return JSON.parse(localStorage.getItem(claveVacios(userId))) || []; } catch { return []; }
}
function guardarPeriodosVacios(userId, periodos) {
    try { localStorage.setItem(claveVacios(userId), JSON.stringify([...new Set(periodos)])); } catch { /* sin espacio: no pasa nada */ }
}

/* Qué periodos NO hace falta volver a pedirle a INTRALU:
   - cerrados en los que TODOS sus cursos ya tienen nota final (quedaron
     completos: INTRALU ya no los va a cambiar), y
   - cerrados que ya se revisaron y no tenían cursos.
   Todo lo demás se pide: el periodo actual, los que faltan, y el que
   acaba de cerrar (recién ahí INTRALU publica la fórmula de prácticas y
   las notas finales — por eso se vuelve a traer hasta que queden). */
async function calcularPeriodosAOmitir(userId) {
    const { data } = await supabase
        .from('notas_curso')
        .select('periodo, promedio_final')
        .eq('user_id', userId);

    const porPeriodo = {};
    (data || []).forEach((fila) => {
        const p = String(fila.periodo);
        if (!porPeriodo[p]) porPeriodo[p] = { total: 0, conFinal: 0 };
        porPeriodo[p].total += 1;
        if (fila.promedio_final !== null && fila.promedio_final !== undefined) porPeriodo[p].conFinal += 1;
    });

    const completos = Object.entries(porPeriodo)
        .filter(([p, c]) => periodoCerrado(p) && c.total > 0 && c.conFinal === c.total)
        .map(([p]) => p);
    const vacios = leerPeriodosVacios(userId).filter((p) => periodoCerrado(p) && !porPeriodo[p]);
    return [...new Set([...completos, ...vacios])];
}

/* ============================================================
   BLOQUE — Extensión "SIGA Conector"
   ============================================================ */
/* Pregunta si la extensión está instalada y es una versión que sirve. */
function detectarExtension() {
    return new Promise((resolver) => {
        const terminar = (ok) => {
            window.removeEventListener('message', oir);
            clearInterval(repetir);
            clearTimeout(limite);
            resolver(ok);
        };
        const oir = (e) => {
            if (e.source !== window || e.data?.type !== 'SIGA_EXT_PONG') return;
            terminar(!!e.data.version && parseFloat(e.data.version) >= 1.3);
        };
        window.addEventListener('message', oir);
        const preguntar = () => window.postMessage({ type: 'SIGA_EXT_PING' }, window.location.origin);
        const repetir = setInterval(preguntar, 300);
        const limite = setTimeout(() => terminar(false), 1500);
        preguntar();
    });
}

/* Una extensión recién instalada o activada no entra en una página ya
   abierta. Si falta, al volver a esta pestaña o ventana se revisa y la
   página se recarga sola, sin importar cómo se haya instalado. */
let esperandoExtension = false;
function recargarAlVolver() {
    if (esperandoExtension) return;
    esperandoExtension = true;
    let salio = false;
    const alSalir = () => { salio = true; };
    const alVolver = async () => {
        if (document.visibilityState !== 'visible' || !salio) return;
        salio = false;
        if (await detectarExtension()) pintarEstadoExtension();
        else window.location.reload();
    };
    window.addEventListener('blur', alSalir);
    window.addEventListener('focus', alVolver);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') alSalir();
        else alVolver();
    });
}

async function pintarEstadoExtension({ anunciar = false } = {}) {
    const hay = await detectarExtension();
    const caja = document.getElementById('estadoExtension');
    // "Instalada" solo se anuncia un momento al entrar; "no encontrada" se queda.
    caja.className = `banner-estado ${hay ? 'exito' : 'advertencia'}${!hay || anunciar ? ' visible' : ''}`;
    if (hay && anunciar) setTimeout(() => caja.classList.remove('visible'), 3000);
    if (hay) {
        caja.textContent = '✓ Extensión instalada';
    } else {
        caja.innerHTML = `Para sincronizar necesitas la extensión SIGA Conector. Si ya la tienes, actívala.<br>
            <a class="btn-instalar" href="${URL_EXTENSION}" target="_blank" rel="noopener" data-instalar>Instalar extensión</a>`;
        recargarAlVolver();
    }
    return hay;
}

async function mostrarBloqueSync(userId, periodoIngreso) {
    document.getElementById('bloqueSync').classList.add('visible');
    const anioIngreso = parseInt(String(periodoIngreso).slice(0, 4), 10);
    document.getElementById('btnSync').addEventListener('click', () => manejarSync(userId, anioIngreso));
    document.getElementById('btnCancelarSync').addEventListener('click', cancelarSyncEnCurso);
    // En celular no hay extensiones: ni pasos ni botón, solo el aviso.
    if (esCelular()) {
        document.querySelector('.pasos-sync').hidden = true;
        document.querySelector('.fila-botones-sync').hidden = true;
        const caja = document.getElementById('estadoExtension');
        caja.className = 'banner-estado advertencia visible';
        caja.textContent = 'Para sincronizar tus notas, usa nuestra extensión de Chrome desde una PC o laptop. Luego, podrás consultarlas desde cualquier dispositivo con tu misma cuenta.';
        return;
    }

    await pintarEstadoExtension({ anunciar: true });
}

/* Teléfonos y tablets (el iPad se presenta como Mac, pero es táctil). */
function esCelular() {
    return /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)
        || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

/* "20241" -> "2024-1" */
function periodoLindo(periodoRaw) {
    const p = String(periodoRaw);
    return p.length === 5 ? `${p.slice(0, 4)}-${p.slice(4)}` : p;
}

/* ¿El periodo es POSTERIOR al actual? Es el "+1 de adelanto" que el
   backend revisa por si INTRALU ya abrió el siguiente (hoy, p. ej., el
   verano). El alumno no lo reconoce como suyo, así que no se muestra. */
function periodoFuturo(periodoRaw) {
    const anio = parseInt(String(periodoRaw).slice(0, 4), 10);
    const tipo = parseInt(String(periodoRaw).slice(4), 10);
    const actual = periodoActualAproximado();
    return ordenPeriodo(anio, tipo) > ordenPeriodo(actual.anio, actual.tipo);
}


/* Pide el historial completo a la extensión y va mostrando el avance.
   Nunca lanza: resuelve con { ok, motivo?, detalle?, ...datos }. */
function sincronizarConExtension(anioIngreso, omitir) {
    return new Promise((resolver) => {
        let limite = null;
        const terminar = (resultado) => {
            window.removeEventListener('message', oir);
            clearTimeout(limite);
            resolver(resultado);
        };
        const reiniciarEspera = () => {
            clearTimeout(limite);
            limite = setTimeout(() => terminar({
                ok: false,
                detalle: 'La extensión dejó de responder. Recarga esta página y la de INTRALU, e intenta de nuevo.',
            }), ESPERA_SIN_SENALES_MS);
        };
        const oir = (e) => {
            if (e.source !== window || !e.data) return;
            if (e.data.type === 'SIGA_EXT_PROGRESO') {
                reiniciarEspera();
                if (!syncCancelada) mostrarProgreso('Cargando tus notas...');
            } else if (e.data.type === 'SIGA_EXT_HISTORIAL_RESULT') {
                terminar(e.data);
            }
        };
        window.addEventListener('message', oir);
        reiniciarEspera();
        window.postMessage({ type: 'SIGA_EXT_REQUEST_HISTORIAL', anioIngreso, omitir }, window.location.origin);
    });
}

function mostrarBanner(tipo, texto) {
    const banner = document.getElementById('bannerSync');
    banner.className = `banner-estado visible ${tipo}`;
    banner.textContent = texto;
}
function ocultarBanner() {
    document.getElementById('bannerSync').className = 'banner-estado';
}
function mostrarProgreso(texto) {
    document.getElementById('progresoSync').classList.add('visible');
    document.getElementById('progresoSyncTexto').textContent = texto;
}
function ocultarProgreso() {
    document.getElementById('progresoSync').classList.remove('visible');
}

function numeroOMulo(valor) {
    if (valor === null || valor === undefined || valor === '') return null;
    const n = parseFloat(valor);
    return Number.isNaN(n) ? null : n;
}

/* Guarda notas + fórmulas en las 2 tablas nuevas: formulas_curso
   (compartida por sección, no por alumno) y notas_curso (con las
   evaluaciones crudas en jsonb, sin mapear a N1/EP/etc. — eso lo hace
   formula-mapper.js al vuelo, cuando se necesita calcular algo, nunca
   al guardar). */
async function guardarResultadoSync(userId, periodo, cursos) {
    if (!cursos.length) return;

    // Primero las notas del alumno y DESPUÉS las fórmulas: la política de seguridad
    // de formulas_curso solo deja escribir la fórmula de un curso que el alumno ya
    // tiene guardado en notas_curso, así que las notas tienen que ir antes.
    const filasNotas = cursos.map((c) => ({
        user_id: userId,
        periodo,
        codigo_curso: c.codigo,
        seccion: c.seccion,
        nombre_curso: c.nombre,
        promedio_practicas: numeroOMulo(c.promedio_practicas),
        promedio_final: numeroOMulo(c.promedio_final),
        nota_asistencia: numeroOMulo(c.nota_asistencia),
        evaluaciones: c.evaluaciones,
    }));
    const { error: errorNotas } = await supabase
        .from('notas_curso')
        .upsert(filasNotas, { onConflict: 'user_id,periodo,codigo_curso' });
    if (errorNotas) throw errorNotas;

    const filasFormulas = cursos.map((c) => ({
        codigo_curso: c.codigo,
        seccion: c.seccion,
        periodo,
        formula_practicas: c.formula_practicas,
        formula_nota_final: c.formula_nota_final,
        creditos: c.creditos,
    }));
    const { error: errorFormulas } = await supabase
        .from('formulas_curso')
        .upsert(filasFormulas, { onConflict: 'codigo_curso,seccion,periodo' });
    if (errorFormulas) throw errorFormulas;
}

/* Extrae el texto del PDF (pdf.js) y lo pasa por el parser + guardado
   ya validados, dentro del flujo real de sincronización. */
function base64AArrayBuffer(base64) {
    const binario = atob(base64);
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
    return bytes;
}

async function extraerTextoPdf(bytes) {
    const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
    let textoCompleto = '';
    for (let numPagina = 1; numPagina <= doc.numPages; numPagina++) {
        const pagina = await doc.getPage(numPagina);
        const contenido = await pagina.getTextContent();
        const lineaPagina = contenido.items.map((item) => item.str).join(' ');
        textoCompleto += `\n\n===== PÁGINA ${numPagina} =====\n\n${lineaPagina}`;
    }
    return textoCompleto;
}

async function guardarAvanceCurricularDesdeBase64(userId, base64) {
    const bytes = base64AArrayBuffer(base64);
    const texto = await extraerTextoPdf(bytes);
    const estructurado = parsearAvanceCurricular(texto);
    return guardarAvanceCurricular(userId, estructurado);
}

/* Plan de estudios y créditos que pide la carrera (del encabezado del Avance). Va en un módulo APARTE que se
   carga recién cuando el Avance ya se guardó. Se ESPERA un máximo de 6 segundos (suele tardar 1 o 2) para que
   el alumno no pueda salir de la pantalla —con "Ver mis notas"— antes de que termine de guardarse y se corte
   a medio camino. Nunca lanza: si ese archivo faltara, fallara o tardara más, solo hay un aviso en la consola y
   la sincronización sigue como si nada. */
const ESPERA_MAXIMA_CREDITOS_MS = 6000;

async function guardarCreditosDeLaCarreraDesdePdf(userId, base64) {
    const trabajo = import('./avance-creditos-carrera.js')
        .then(async (modulo) => modulo.guardarCreditosDeLaCarrera(supabase, userId, await extraerTextoPdf(base64AArrayBuffer(base64))))
        .catch((error) => console.warn('[INTRANOTAS] Créditos de la carrera: se omitió:', error));
    await Promise.race([trabajo, new Promise((resolver) => setTimeout(resolver, ESPERA_MAXIMA_CREDITOS_MS))]);
}

function reiniciarBoton() {
    const btnSync = document.getElementById('btnSync');
    btnSync.disabled = false;
    btnSync.textContent = 'Sincronizar mis notas';
    document.getElementById('btnCancelarSync').style.display = 'none';
}

function cancelarSyncEnCurso() {
    syncCancelada = true;
    window.postMessage({ type: 'SIGA_EXT_REQUEST_CANCELAR_SYNC' }, window.location.origin);
    ocultarProgreso();
    mostrarBanner('advertencia', 'Sincronización cancelada.');
    reiniciarBoton();
}

async function manejarSync(userId, anioIngreso) {
    ocultarBanner();
    document.getElementById('resumenFinal').classList.remove('visible');
    syncCancelada = false;

    const btnSync = document.getElementById('btnSync');
    const btnCancelar = document.getElementById('btnCancelarSync');
    btnSync.disabled = true;
    if (!(await pintarEstadoExtension())) {
        reiniciarBoton();
        return;
    }
    btnSync.textContent = 'Sincronizando...';
    btnCancelar.style.display = 'block';
    mostrarProgreso('Cargando tus notas...');

    let omitir = [];
    try {
        omitir = await calcularPeriodosAOmitir(userId);
    } catch (err) {
        console.warn('No se pudo calcular qué periodos omitir; se pedirá todo:', err);
    }

    const resultado = await sincronizarConExtension(anioIngreso, omitir);
    ocultarProgreso();
    btnCancelar.style.display = 'none';

    if (syncCancelada) return; // ya canceló y reseteó la pantalla

    if (!resultado.ok) {
        mostrarBanner('error', resultado.detalle || 'No pudimos leer tus notas de INTRALU. Intenta de nuevo.');
        reiniciarBoton();
        return;
    }

    const periodosConCursos = Object.keys(resultado.periodos).sort();
    if (!periodosConCursos.length && !omitir.length) {
        mostrarBanner('error', 'No se encontró ningún curso matriculado en INTRALU.');
        reiniciarBoton();
        return;
    }

    // Paso 3: PRIMERO el Avance Curricular (única fuente de verdad de facultad/carrera). Es obligatorio y va antes
    // que las notas: si no llegó o no se pudo guardar, no se guarda nada más (todo o nada) y el alumno vuelve a intentar.
    try {
        mostrarProgreso('Terminando de cargar...');
        if (!resultado.avancePdfBase64) throw new Error('la extensión no entregó el Avance Curricular');
        const resultadoAvance = await guardarAvanceCurricularDesdeBase64(userId, resultado.avancePdfBase64);
        if (!resultadoAvance.ok) throw new Error(`${resultadoAvance.motivo}: ${resultadoAvance.detalle}`);
        await guardarPerfilAcademicoDesdeAvance(userId, resultadoAvance);
        console.log(`Avance Curricular actualizado: ${resultadoAvance.cursosGuardados} curso(s).`);
        try {
            pintarInsigniaFacultad(resultadoAvance.facultad, resultadoAvance.carrera);
            await guardarCreditosDeLaCarreraDesdePdf(userId, resultado.avancePdfBase64);   // en silencio: el alumno no ve nada
        } catch (errExtra) {
            console.warn('Detalle secundario del Avance sin guardar (no detiene la sincronización):', errExtra);
        }
    } catch (errAvance) {
        ocultarProgreso();
        mostrarBanner('error', 'No pudimos completar la sincronización. Intenta de nuevo en unos minutos.');
        console.error('Error con el Avance Curricular (la sincronización se detiene):', errAvance);
        reiniciarBoton();
        return;
    }

    // Paso 4: guardar periodo por periodo (notas + fórmulas).
    try {
        let totalCursos = 0;
        let totalErrores = 0;
        for (let i = 0; i < periodosConCursos.length; i++) {
            const periodo = periodosConCursos[i];
            const datos = resultado.periodos[periodo];
            mostrarProgreso('Terminando de cargar...');
            await guardarResultadoSync(userId, periodo, datos.cursos || []);
            totalCursos += (datos.cursos || []).length;
            totalErrores += (datos.errores || []).length;
        }

        // Recordar los periodos cerrados revisados que no tenían cursos.
        const vaciosNuevos = resultado.revisados.filter((p) => !resultado.periodos[p] && periodoCerrado(p));
        if (vaciosNuevos.length) guardarPeriodosVacios(userId, [...leerPeriodosVacios(userId), ...vaciosNuevos]);

        if (periodosConCursos.length) {
            await supabase.from('perfiles_usuario').upsert({
                user_id: userId,
                periodo_actual: periodosConCursos[periodosConCursos.length - 1],
            }, { onConflict: 'user_id' });
        }

        ocultarProgreso();

        let texto;
        if (periodosConCursos.length === 0) {
            texto = 'Tus notas ya estaban al día: no había nada nuevo en INTRALU.';
        } else if (periodosConCursos.length === 1) {
            texto = `Periodo ${periodoLindo(periodosConCursos[0])} actualizado.`;
        } else {
            texto = `${periodosConCursos.length} periodos cargados (${periodoLindo(periodosConCursos[0])} a ${periodoLindo(periodosConCursos[periodosConCursos.length - 1])}).`;
        }
        if (totalErrores) {
            texto += ` (${totalErrores} curso(s) no se pudieron traer; vuelve a sincronizar más tarde.)`;
        }

        const dudosos = (resultado.dudosos || []).filter((p) => !periodoFuturo(p));
        if (dudosos.length) {
            texto += ` (No pudimos confirmar ${dudosos.map(periodoLindo).join(', ')}; vuelve a sincronizar.)`;
        }

        document.getElementById('resumenFinalTexto').textContent = texto;
        document.getElementById('enlaceNotas').hidden = false;
        document.getElementById('resumenFinal').classList.add('visible');
    } catch (err) {
        ocultarProgreso();
        mostrarBanner('error', 'Se sincronizó con INTRALU pero no se pudo guardar en Supabase. Intenta de nuevo.');
        console.error('Error guardando sync en Supabase:', err);
    } finally {
        reiniciarBoton();
    }
}
