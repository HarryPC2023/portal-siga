// js/notas.js — Visor de notas del sandbox multifacultad. Lee directo de
// notas_curso (por alumno, evaluaciones crudas en jsonb) y formulas_curso
// (compartida por curso/sección/periodo, incluye créditos). Las evaluaciones
// crudas se traducen a variables de fórmula (N1, EP, EF...) al vuelo con
// formula-mapper.js — nunca se guarda un catálogo por curso.
//
// Editar los campos en pantalla es solo simulación (no reescribe Supabase):
// sirve para calcular "qué necesito sacar". Mientras no se edita nada, la
// Nota Final que se muestra es la oficial de INTRALU (promedio_final,
// guardada tal cual la trae la sync) — en cuanto el alumno toca un campo,
// se pasa a mostrar el cálculo en vivo con el motor de fórmulas, porque ya
// deja de tener sentido mostrar la oficial sobre una hipótesis.
//
// "Guardar" conserva en este navegador (por usuario y periodo) las notas que
// el alumno escribió, para no volver a ponerlas cada vez. Lo oficial de
// INTRALU siempre gana: si INTRALU cambia una casilla, lo guardado de esa
// casilla se descarta solo (ver restaurarNotasGuardadas).
import { supabase, obtenerSesion } from '../js/auth-siga.js?v=9';
import { evaluarFormula, aplicarSustitutorio, truncarNota } from './formula-engine.js';
import { calcularNecesito, conPendientesEnCero } from './escenarios.js';
import { generarEscenariosMeta, TECHO_MAXIMO_EXAMEN } from './escenarios-meta.js';
import { montarProgresoCarrera, nombreLindo, soltarFocoDe } from './progreso-carrera-ui.js';
import { montarRutaCurso } from './ruta-curso-ui.js';
import { montarRutaAcademica } from './ruta-academica-ui.js';
import { montarCursosElectivos } from './cursos-electivos-ui.js';
import { montarAdn } from './adn-ui.js';
import { construirValoresFormula, notaComoNumero, clasificarExamen } from './formula-mapper.js';
import { FACULTADES } from './facultades-datos.js';
import { resolverFormulaPracticas, claseEvaluacion } from './formula-practicas.js';
import { esBeta } from './beta-siga.js';
import { analizarCurso, categoriaTermometro, claveResultado } from './radar-calculo.js';
import { normalizarNotaEntera, esTeclaNoEntera } from './nota-entera.js';
import { pintarTermometro } from './termometro-ui.js';
import { montarRadar } from './radar-ui.js';
import { siglaDeCurso } from './siglas-cursos.js';

const UMBRAL_APROBACION = 10;

let notasPorPeriodo = {};   // { "2023-2": [ {codigo_curso, seccion, nombre_curso, promedio_practicas, promedio_final, nota_asistencia, evaluaciones}, ... ] }
let formulasPorCurso = {};  // clave `${codigo_curso}|${seccion}|${periodo}` -> {formula_practicas, formula_nota_final, creditos}
let bancoFormulas = {};     // codigo_curso -> [filas de formulas_curso de TODOS los periodos/secciones] (banco compartido)
let periodoActivo = null;
let radarUI = null;         // el Radar (beta): se oculta en periodos cerrados
let valoresSimulados = {};  // clave `${codigo_curso}|${seccion}` -> { N1: 14, EP: 12, ... } (solo del periodo activo)
let usuarioActual = null;
let modoBeta = false;    // funciones nuevas de análisis: solo para quien esté en beta-siga.js
let claveAlmacenUsuario = null; // huella estable del alumno (por su código de estudiante) para lo guardado en el navegador
let perfilActual = null;        // fila de perfiles_usuario del alumno (facultad, carrera…); la llena pintarIdentidad

document.addEventListener('DOMContentLoaded', async () => {
    const sesion = await obtenerSesion();
    if (!sesion) { window.location.href = 'index.html'; return; }
    usuarioActual = sesion.user;
    modoBeta = esBeta(usuarioActual);
    document.body.classList.toggle('beta', modoBeta);

    await pintarIdentidad(sesion);
    fijarHerramientasEnMovil();
    inicializarAnalisisAcademico();

    await cargarDatos(usuarioActual.id);
    inicializarSelectorPeriodo();
    inicializarModalEliminarPeriodo();
    inicializarGuardarLimpiar();

    const periodos = Object.keys(notasPorPeriodo).sort().reverse();
    if (!periodos.length) {
        document.getElementById('estadoVacio').style.display = 'block';
        return;
    }
    seleccionarPeriodo(periodos[0]);
});

/* ============================================================
   PANEL DE IDENTIDAD — nombre/foto vienen de la sesión (Google, si
   algún día este sandbox deja de ser anónimo); código/facultad/
   carrera/periodo vienen de perfiles_usuario, nunca elegidos a mano
   (facultad/carrera los guarda login-multifacultad.js apenas se
   autodetectan del Avance Curricular).
   ============================================================ */
async function pintarIdentidad(sesion) {
    const meta = sesion.user?.user_metadata || {};
    const { data: perfil } = await supabase
        .from('perfiles_usuario')
        .select('codigo_estudiante, facultad, carrera, periodo_actual, nombre, foto_url')
        .eq('user_id', sesion.user.id)
        .maybeSingle();

    // Lo que el alumno guarda en este navegador se identifica por su código de
    // estudiante (no por el user_id, que cambia con cada sesión anónima).
    claveAlmacenUsuario = await claveDeAlmacenamiento(perfil?.codigo_estudiante);
    perfilActual = perfil;   // facultad y carrera del alumno: Cursos electivos las usa para los créditos y la carga horaria
    await migrarAlmacenAntiguo();

    // Nombre real de SIGA vive en perfiles_usuario (lo llena el resto de
    // la plataforma al iniciar sesión) — se usa primero; solo si faltara,
    // se cae a los metadatos de auth y luego al código de estudiante como
    // último respaldo, nunca un nombre inventado.
    const nombre = perfil?.nombre || meta.full_name || meta.name || perfil?.codigo_estudiante || 'Alumno';
    const facultad = FACULTADES.find((f) => f.sigla === perfil?.facultad);

    // El avatar del panel muestra el ícono de la facultad/carrera
    // (autodetectada del Avance Curricular), no la foto de perfil — esa
    // ya se ve en el menú de arriba, y repetirla aquí se veía redundante.
    const avatar = document.getElementById('identidadAvatar');
    if (facultad) {
        avatar.innerHTML = `<img src="${facultad.icono}" alt="Ícono de ${facultad.sigla}" style="width:100%;height:100%;object-fit:cover;transform:scale(1.25);">`;
    } else {
        avatar.textContent = nombre.trim().charAt(0).toUpperCase();
    }
    document.getElementById('identidadNombre').textContent = nombre;
    document.getElementById('identidadCodigo').textContent = perfil?.codigo_estudiante || '';

    if (facultad) {
        const chip = document.getElementById('chipFacultad');
        chip.style.display = 'flex';
        chip.style.borderLeftColor = facultad.color;
        const nombreCarrera = facultad.carreras.find((c) => c.id === perfil.carrera)?.nombre || perfil.carrera;
        document.getElementById('chipFacultadNombre').textContent = `${facultad.sigla} · ${nombreCarrera}`;
    }
}

/* En celular el panel de identidad va arriba de las notas. Para que Meta, Progreso y Ruta
   no se pierdan al hacer scroll, se deja el panel "pegado" (position: sticky en el CSS)
   pero con un `top` negativo: la parte de arriba (foto, nombre, facultad) sale de la
   pantalla y solo queda visible la fila de herramientas. Como el panel no cambia de
   tamaño, no hay saltos. En escritorio el CSS ya lo pega entero y no se toca nada. */
function fijarHerramientasEnMovil() {
    const panel = document.getElementById('panelIdentidad');
    const fila = panel?.querySelector('.fila-herramientas');
    if (!panel || !fila) return;

    const ajustar = () => {
        const esEscritorio = window.matchMedia ? window.matchMedia('(min-width: 900px)').matches : true;
        if (esEscritorio) { panel.style.top = ''; return; }
        panel.style.top = `-${Math.max(0, fila.offsetTop - 8)}px`;
    };

    ajustar();
    window.addEventListener('resize', ajustar);
    // El panel crece cuando llega la facultad o cargan las fuentes: se vuelve a calcular.
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(ajustar).observe(panel);
}

/* ============================================================
   ANÁLISIS ACADÉMICO — las tres herramientas ya funcionan:
   - Meta del curso: panel lateral (más abajo), calculada con las
     fórmulas de INTRALU.
   - Progreso de tu carrera: ventana con el mapa por ciclos
     (progreso-carrera.js y progreso-carrera-ui.js).
   - Ruta del Curso: panel con lo que necesitas y lo que se abre al
     aprobarlo (ruta-curso-ui.js).
   Las dos últimas salen del Avance Curricular del propio alumno, así
   que sirven para cualquier facultad y carrera.
   ============================================================ */
let progresoCarrera = null;
let rutaCurso = null;

/* Filas del Avance Curricular del alumno. La tabla está protegida por RLS:
   cada usuario solo ve las suyas. */
async function cargarFilasAvance() {
    // La política de lectura de la tabla deja a un administrador ver las filas de TODOS los alumnos: sin el
    // filtro por user_id, su Avance se mezclaría con el de los demás (cursos repetidos, notas ajenas).
    // Para un alumno normal no cambia nada: la política ya le entrega solo las suyas.
    let consulta = supabase
        .from('avance_curricular')
        .select('categoria, ciclo, codigo_curso, nombre_curso, creditos, prerequisitos, periodo_pdf, nota, veces_llevado, situacion');
    if (usuarioActual?.id) consulta = consulta.eq('user_id', usuarioActual.id);
    const { data, error } = await consulta;
    if (error) throw error;
    return data || [];
}

/* Créditos de electivos que pide el plan del alumno (los guarda la sincronización a partir del encabezado
   de su Avance). Se lee aparte de la identidad: si las columnas nuevas todavía no existen en la tabla,
   falla en silencio y nada más se ve afectado. */
async function cargarRequisitosDelPlan() {
    if (!usuarioActual?.id) return null;
    try {
        const { data, error } = await supabase
            .from('perfiles_usuario')
            .select('plan_estudio, creditos_electivos_min')
            .eq('user_id', usuarioActual.id)
            .maybeSingle();
        return error ? null : data;
    } catch {
        return null;
    }
}

/* Cursos que el alumno lleva AHORA: los de los periodos que todavía están abiertos. */
function codigosEnCursoAhora() {
    const codigos = [];
    Object.keys(notasPorPeriodo).forEach((periodo) => {
        if (!periodoEstaAbierto(periodo)) return;
        (notasPorPeriodo[periodo] || []).forEach((curso) => codigos.push(curso.codigo_curso));
    });
    return codigos;
}

/* Datos que el Radar académico (beta) necesita de cada curso del periodo en pantalla. */
function cursosParaRadar() {
    return (notasPorPeriodo[periodoActivo] || []).map((curso, idx) => {
        const formula = formulaDeCurso(curso);
        return {
            id: idx,
            codigo: curso.codigo_curso,
            nombre: nombreCursoLindo(curso),
            creditos: formula?.creditos ?? null,
            evaluaciones: curso.evaluaciones,
            valores: valoresActualesDeCurso(curso),
            simulados: valoresSimulados[claveSimulacion(curso)] || {},
            formulaPP: formula?.formula_practicas ?? null,
            formulaFinal: formula?.formula_nota_final ?? null,
            necesito: necesitoDeCurso(curso),
            avisoFormula: htmlAvisoFormulaCorto(formula),
            haySimulacion: haySimulacionActiva(curso),
            fuentePP: formula?.fuentePP ?? null,
        };
    });
}

/* Lecturas del Radar de los cursos del periodo en pantalla, para la Ruta académica (beta):
   { [codigo]: { clave, texto } }. Solo cursos con lectura (sin "Esperando notas" ni "Sin fórmula
   aún") y solo en periodos abiertos, igual que el Radar. */
function lecturasParaRuta() {
    const lecturas = {};
    if (!periodoActivo || !periodoEstaAbierto(periodoActivo)) return lecturas;
    cursosParaRadar().forEach((curso) => {
        const estado = analizarCurso(curso).estado;
        if (estado.clave === 'esperando' || estado.clave === 'sinformula') return;
        lecturas[curso.codigo] = { clave: estado.clave, texto: estado.texto };
    });
    return lecturas;
}

/* Cursos del periodo que el alumno tiene en pantalla (selector de Ruta del Curso). */
function cursosDelPeriodoActivo() {
    return (notasPorPeriodo[periodoActivo] || []).map((curso) => ({
        codigo: curso.codigo_curso,
        nombre: nombreCursoLindo(curso),
    }));
}

function inicializarAnalisisAcademico() {
    progresoCarrera = montarProgresoCarrera({ cargarFilas: cargarFilasAvance, obtenerEnCurso: codigosEnCursoAhora });
    rutaCurso = montarRutaCurso({
        cargarFilas: cargarFilasAvance,
        obtenerCursosDelPeriodo: cursosDelPeriodoActivo,
        obtenerEnCurso: codigosEnCursoAhora,
    });

    const herramientas = {
        meta: abrirMetaCurso,
        progreso: () => progresoCarrera.abrir(),
        ruta: () => rutaCurso.abrir(),
    };
    document.querySelectorAll('.chip-herramienta').forEach((chip) => {
        chip.addEventListener('click', () => herramientas[chip.dataset.aa]?.());
    });
    inicializarMetaCurso();

    // Radar académico (beta): solo para quien esté en beta-siga.js.
    if (modoBeta) {
        const radar = montarRadar({
            cargarFilas: cargarFilasAvance,
            obtenerEnCurso: codigosEnCursoAhora,
            obtenerCursos: cursosParaRadar,
        });
        radar.insertarBoton();
        radarUI = radar;

        // Cursos electivos (beta): sección propia con los electivos de la malla por ciclo.
        const cursosElectivos = montarCursosElectivos({
            cargarFilas: cargarFilasAvance,
            obtenerEnCurso: codigosEnCursoAhora,
            obtenerPerfil: () => perfilActual,
            cargarRequisitos: cargarRequisitosDelPlan,
            cicloVigente: periodoEstaAbierto,
        });
        cursosElectivos.insertarBoton();
        // ADN académico (beta): ventana central con tu historia por periodo académico (perfil, lo que más destacó y qué hacer).
        const adn = montarAdn({
            cargarFilas: cargarFilasAvance,
            obtenerPeriodos: () => Object.keys(notasPorPeriodo).map((periodo) => ({
                periodo,
                abierto: periodoEstaAbierto(periodo),
                cursos: notasPorPeriodo[periodo].map((curso) => {
                    // Nota final OFICIAL de INTRALU; si todavía no hay, la calculada con las fórmulas (nunca una simulación del alumno).
                    const oficial = curso.promedio_final;
                    const hayOficial = oficial !== null && oficial !== undefined && oficial !== '' && Number.isFinite(Number(oficial));
                    return {
                        codigo: curso.codigo_curso,
                        nombre: nombreCursoLindo(curso),
                        creditos: formulaDeCurso(curso)?.creditos ?? null,
                        nota: hayOficial ? Number(oficial) : (haySimulacionActiva(curso) ? null : calcularCurso(curso).notaFinal),
                        evaluaciones: curso.evaluaciones,
                    };
                }),
            })),
        });
        adn.insertarBoton();
        // "Qué hacer" del ADN: las herramientas que se pueden abrir desde ahí. Siempre trabajan sobre el periodo en curso.
        const enPeriodoAbierto = (accion) => () => {
            const abierto = Object.keys(notasPorPeriodo).sort().reverse().find((p) => periodoEstaAbierto(p));
            if (abierto && periodoActivo !== abierto) seleccionarPeriodo(abierto);
            accion();
        };
        import('./adn-herramientas.js').then(({ conectarHerramientas }) => conectarHerramientas({
            'Radar académico': enPeriodoAbierto(() => radar.abrir()),
            'Meta del curso': enPeriodoAbierto(abrirMetaCurso),
        }));

        // Ruta académica (beta): reemplaza a la Ruta del curso. Invita a ver el Radar y los electivos.
        const rutaAcademica = montarRutaAcademica({
            cargarFilas: cargarFilasAvance,
            obtenerCursosDelPeriodo: cursosDelPeriodoActivo,
            obtenerEnCurso: codigosEnCursoAhora,
            obtenerLecturas: lecturasParaRuta,
            obtenerPeriodo: () => periodoActivo,
            abrirRadar: (codigo) => radar.abrirEn(codigo),
            abrirElectivos: (codigo) => cursosElectivos.abrir(codigo ? { seleccionar: codigo } : undefined),
        });
        rutaAcademica.reemplazarBoton();
        herramientas.ruta = () => rutaAcademica.abrir();
    }
}

async function cargarDatos(userId) {
    const { data: notas } = await supabase
        .from('notas_curso')
        .select('codigo_curso, seccion, periodo, nombre_curso, promedio_practicas, promedio_final, nota_asistencia, evaluaciones')
        .eq('user_id', userId);

    notasPorPeriodo = {};
    (notas || []).forEach((fila) => {
        const etiqueta = periodoConGuion(fila.periodo);
        if (!notasPorPeriodo[etiqueta]) notasPorPeriodo[etiqueta] = [];
        notasPorPeriodo[etiqueta].push(fila);
    });

    // Se piden las fórmulas por CURSO (no por periodo): así llegan de una vez
    // las de este alumno y las del banco compartido — las de ciclos ya
    // cerrados de ese mismo curso, que sirven de respaldo mientras INTRALU no
    // publica la fórmula de prácticas del ciclo actual (ver formula-practicas.js).
    const codigos = [...new Set((notas || []).map((f) => f.codigo_curso))];
    if (codigos.length) {
        const { data: formulas } = await supabase
            .from('formulas_curso')
            .select('codigo_curso, seccion, periodo, formula_practicas, formula_nota_final, creditos')
            .in('codigo_curso', codigos);

        (formulas || []).forEach((f) => {
            formulasPorCurso[`${f.codigo_curso}|${f.seccion || ''}|${f.periodo}`] = f;
            (bancoFormulas[f.codigo_curso] ||= []).push(f);
        });
    }
}

// "20232" -> "2023-2" (mismo criterio que usa el resto de SIGA)
function periodoConGuion(periodoRaw) {
    const p = String(periodoRaw);
    return p.length === 5 ? `${p.slice(0, 4)}-${p.slice(4)}` : p;
}

function inicializarSelectorPeriodo() {
    const periodos = Object.keys(notasPorPeriodo).sort().reverse();
    inicializarSelectPersonalizado({
        triggerId: 'selectorPeriodoTrigger', textoId: 'selectorPeriodoTexto',
        listaId: 'selectorPeriodoLista', valorId: 'selectorPeriodoValor',
        opciones: periodos.map((p) => ({ value: p, label: p })),
        alElegir: (valor) => seleccionarPeriodo(valor),
    });
}

function seleccionarPeriodo(periodo) {
    periodoActivo = periodo;
    valoresSimulados = {};
    restaurarNotasGuardadas(periodo);
    document.getElementById('selectorPeriodoTexto').textContent = periodo;
    document.getElementById('selectorPeriodoValor').value = periodo;
    renderizarCursos();
}

/* ============================================================
   META DEL CURSO — panel lateral (escritorio) / hoja inferior (celular),
   con el mismo diseño y textos que en SIGA producción.
   El cálculo vive en escenarios-meta.js (módulo puro, sobre las fórmulas
   de INTRALU); acá solo se arma el panel y se pinta el resultado. Usa lo
   que el alumno ve en pantalla: notas de INTRALU + las que escribió.
   ============================================================ */
let metaCursoClave = null;    // `codigo|seccion` del curso elegido en el panel
let metaValorTexto = '14';    // lo último que escribió el alumno (14 por defecto, como en SIGA)
let metaDisparador = null;    // botón que abrió el panel: recupera el foco al cerrarlo

/* Nombre legible del curso: INTRALU lo entrega en MAYÚSCULAS, sin tildes y con un guion
   al final ("ECONOMIA GENERAL-"); SIGA lo muestra como "Economía General". */
function nombreCursoLindo(curso) {
    const crudo = (curso.nombre_curso || '').replace(/-+\s*$/, '').trim();
    return crudo ? nombreLindo(crudo) : (curso.codigo_curso || '');
}

function nombreCursoMeta(curso) {
    return nombreCursoLindo(curso);
}

function inicializarMetaCurso() {
    document.getElementById('metaCerrar').addEventListener('click', cerrarMetaCurso);
    document.getElementById('metaOverlay').addEventListener('click', cerrarMetaCurso);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMetaCurso(); });
}

/* Meta del curso se cierra con DATOS, no con fecha: un curso sale de Meta cuando INTRALU ya publicó su
   promedio final oficial (no cuenta el que se calcula al simular notas). Cuando ya no queda ningún curso, el
   botón se esconde. Red de seguridad: si el periodo ya cerró por calendario tampoco hay Meta (un curso retirado
   nunca tendrá promedio final y el botón se quedaría visible para siempre). */
function tieneFinalOficial(curso) {
    return notaComoNumero(curso.promedio_final) !== null;
}

function actualizarBotonMeta() {
    const boton = document.querySelector('.chip-herramienta--meta');
    if (!boton) return;
    const cursos = periodoActivo ? (notasPorPeriodo[periodoActivo] || []) : [];
    const sinMeta = cursos.length > 0 && (!periodoEstaAbierto(periodoActivo) || cursos.every(tieneFinalOficial));
    boton.hidden = sinMeta;
    if (sinMeta && document.getElementById('metaPanel').classList.contains('abierto')) cerrarMetaCurso();
}

function abrirMetaCurso() {
    metaDisparador = document.activeElement;
    const cuerpo = document.getElementById('metaCuerpo');
    const cursos = [...(notasPorPeriodo[periodoActivo] || [])]
        .filter((c) => !tieneFinalOficial(c))
        .sort((a, b) => nombreCursoMeta(a).localeCompare(nombreCursoMeta(b), 'es'));

    if (!cursos.length) {
        cuerpo.innerHTML = '<p class="meta-vacio">Sincroniza un periodo para poder usar Meta del curso.</p>';
    } else {
        if (!cursos.some((c) => claveSimulacion(c) === metaCursoClave)) metaCursoClave = claveSimulacion(cursos[0]);
        // El cuerpo se rearma cada vez que se abre, así el selector se inicializa
        // sobre elementos nuevos (mismo criterio que producción).
        cuerpo.innerHTML = `
            <div class="meta-campo">
                <label for="metaCursoTrigger">Curso</label>
                <div class="campo-select-custom" style="width:100%;">
                    <button type="button" class="select-custom-trigger" id="metaCursoTrigger"
                        aria-haspopup="listbox" aria-expanded="false">
                        <span id="metaCursoTexto"></span>
                        <span class="select-custom-chevron" aria-hidden="true">▾</span>
                    </button>
                    <ul class="select-custom-lista" id="metaCursoLista" role="listbox" hidden></ul>
                    <input type="hidden" id="metaCursoValor">
                </div>
            </div>
            <div class="meta-campo">
                <label for="metaInput">¿Cuál es tu meta y cómo podrías alcanzarla?</label>
                <input type="number" id="metaInput" min="0" max="20" step="1" value="${escaparHtml(metaValorTexto)}">
            </div>
            <div id="metaResultado"></div>`;

        const cursoActual = cursos.find((c) => claveSimulacion(c) === metaCursoClave);
        inicializarSelectPersonalizado({
            triggerId: 'metaCursoTrigger', textoId: 'metaCursoTexto',
            listaId: 'metaCursoLista', valorId: 'metaCursoValor',
            opciones: cursos.map((c) => ({ value: claveSimulacion(c), label: escaparHtml(nombreCursoMeta(c)) })),
            alElegir: (valor) => { metaCursoClave = valor; refrescarMeta(); },
        })?.establecer(metaCursoClave, nombreCursoMeta(cursoActual));

        document.getElementById('metaInput').addEventListener('input', (e) => {
            metaValorTexto = e.target.value;
            refrescarMeta();
        });
        refrescarMeta();
    }

    document.getElementById('metaOverlay').classList.add('visible');
    const panel = document.getElementById('metaPanel');
    panel.classList.add('abierto');
    panel.removeAttribute('inert');
    panel.setAttribute('aria-hidden', 'false');
}

function cerrarMetaCurso() {
    document.getElementById('metaOverlay').classList.remove('visible');
    const panel = document.getElementById('metaPanel');
    panel.classList.remove('abierto');
    soltarFocoDe(panel, metaDisparador);
    panel.setAttribute('inert', '');
    panel.setAttribute('aria-hidden', 'true');
}

function refrescarMeta() {
    const cont = document.getElementById('metaResultado');
    if (!cont) return;

    const curso = (notasPorPeriodo[periodoActivo] || []).find((c) => claveSimulacion(c) === metaCursoClave);
    if (!curso) { cont.innerHTML = ''; return; }

    const meta = parseFloat(document.getElementById('metaInput').value);
    if (Number.isNaN(meta)) {
        cont.innerHTML = '<p class="meta-vacio">Escribe tu meta (por ejemplo 14) para ver cómo alcanzarla.</p>';
        return;
    }
    if (meta < 0 || meta > 20) {
        cont.innerHTML = '<div class="meta-inalcanzable">⚠️ Tu meta tiene que estar entre 0 y 20.</div>';
        return;
    }

    const formula = formulaDeCurso(curso);
    const grupos = {};
    const etiquetas = {};
    componentesVisibles(curso.evaluaciones).forEach((fila) => {
        grupos[fila.variable] = fila.grupo;
        etiquetas[fila.variable] = fila.label;
    });

    const resultado = generarEscenariosMeta({
        formulaPP: formula?.formula_practicas,
        formulaFinal: formula?.formula_nota_final,
        valores: valoresActualesDeCurso(curso),
        grupos,
        meta,
    });
    cont.innerHTML = htmlAvisoFormulaCorto(formula) + htmlResultadoMeta(resultado, etiquetas);
}

/* ---------- Render (mismos textos que producción) ---------- */

function etiquetaMeta(variable, etiquetas) {
    if (['EP', 'EF', 'ES'].includes(variable)) return variable;
    if (etiquetas[variable]) return escaparHtml(etiquetas[variable]);
    const numero = variable.match(/^N(\d+)$/);
    return numero ? `PC${numero[1]}` : escaparHtml(variable);
}

function htmlValoresMeta(entradas, proyectados, etiquetas) {
    const yaCargadas = (entradas || []).map(({ variable, valor }) => `
        <div class="meta-valor meta-valor--actual" title="Ya la tienes cargada"><span>${etiquetaMeta(variable, etiquetas)} ✓</span><strong>${valor}</strong></div>`).join('');
    const proyectadas = Object.entries(proyectados || {}).map(([variable, valor]) => `
        <div class="meta-valor"><span>${etiquetaMeta(variable, etiquetas)}</span><strong>${valor}</strong></div>`).join('');
    return `<div class="meta-valores">${yaCargadas}${proyectadas}</div>`;
}

/* Solo se aclara cuando hizo falta asumir que el resto rinde bien (~15):
   con la banda conservadora (10) es el caso normal y no hay que decir más. */
function htmlNotaBandaMeta(alternativa, nombreFoco) {
    if (!alternativa || !alternativa.bandaAsumida) return '';
    return `<p class="meta-nota-banda">📌 Esto asume que tus otras evaluaciones (fuera de ${nombreFoco}) también tienen buen desempeño — la meta no depende solo de ${nombreFoco}, sino del conjunto del curso.</p>`;
}

function htmlAlternativaMeta(titulo, alternativa, entradas, nombreFoco, etiquetas) {
    return `
        <div class="meta-alternativa">
            <div class="meta-alternativa__titulo">${titulo}</div>
            ${htmlNotaBandaMeta(alternativa, nombreFoco)}
            ${htmlValoresMeta(entradas, alternativa.valores, etiquetas)}
            <div class="meta-pf">PF resultante: <strong>${alternativa.notaFinal.toFixed(1)}</strong></div>
        </div>`;
}

function htmlSeccionTipoMeta(r, nombreFoco, etiquetas) {
    if (r.sinPendientes) {
        return `<div class="meta-sin-pendientes">Ya tienes todas tus notas de ${nombreFoco} cargadas ✅</div>`;
    }
    if (!r.alta && !r.mixta) {
        return `<div class="meta-inalcanzable">⚠️ Ni siquiera asumiendo que el resto de tu curso rinde bien, esta meta es alcanzable solo con ${nombreFoco} (necesitarías más de 20).</div>`;
    }
    let html = '';
    if (r.alta) html += htmlAlternativaMeta('Alternativa alta', r.alta, r.entradas, nombreFoco, etiquetas);
    if (r.mixta) html += htmlAlternativaMeta('Alternativa mixta', r.mixta, r.entradas, nombreFoco, etiquetas);
    return html;
}

function htmlSustiMeta(s) {
    const actual = s.notaActual !== null ? s.notaActual.toFixed(1) : '—';

    if (s.yaAlcanzaMeta) {
        const conVeinte = s.notaConVeinte !== null
            ? ` Si igual quieres tomarlo para subir tu promedio: con un 20 en el susti (reemplazando tu nota más baja entre EP y EF) tu PF subiría a <strong>${s.notaConVeinte.toFixed(1)}</strong>.`
            : '';
        return `
            <div class="meta-tarjeta">
                <div class="meta-tarjeta__nombre">${s.nombre}</div>
                <div class="meta-sin-pendientes">Ya alcanzas tu meta con ${actual}, no necesitas el susti para esto ✅</div>
                <p class="meta-desc">${conVeinte}</p>
            </div>`;
    }

    const cuerpo = !s.resultado
        ? '<div class="meta-inalcanzable">⚠️ Ni con un 20 en el sustitutorio alcanzarías esta meta.</div>'
        : `
            <div class="meta-valores"><div class="meta-valor"><span>Susti</span><strong>${s.resultado.es}</strong></div></div>
            <div class="meta-pf">PF resultante: <strong>${s.resultado.notaFinal.toFixed(1)}</strong></div>`;
    return `
        <div class="meta-tarjeta">
            <div class="meta-tarjeta__nombre">${s.nombre}</div>
            <p class="meta-desc">Tu nota actual es ${actual}. Si tu curso todavía permite el sustitutorio, esto es lo que necesitarías para llegar a tu meta — reemplaza tu nota más baja entre EP y EF.</p>
            ${cuerpo}
        </div>`;
}

function htmlExamenMeta(s) {
    const minimo = s.minimo
        ? `
            <div class="meta-alternativa">
                <div class="meta-alternativa__titulo">Mínimo asequible</div>
                <p class="meta-desc">Si tu PC, LAB, Monografías y tu otro examen rinden bien.</p>
                <div class="meta-valores"><div class="meta-valor"><span>${s.foco}</span><strong>${s.minimo.valores[s.foco]}</strong></div></div>
                <div class="meta-pf">PF resultante: <strong>${s.minimo.notaFinal.toFixed(1)}</strong></div>
            </div>`
        : `
            <div class="meta-alternativa">
                <div class="meta-alternativa__titulo">Mínimo asequible</div>
                <div class="meta-inalcanzable">⚠️ Ni siquiera con todo lo demás rindiendo muy bien alcanzarías esta meta.</div>
            </div>`;
    const maximo = s.maximo
        ? `
            <div class="meta-alternativa">
                <div class="meta-alternativa__titulo">Máximo que te podría tocar</div>
                <p class="meta-desc">Si el resto de tu curso se queda solo en lo mínimo para pasar.</p>
                <div class="meta-valores"><div class="meta-valor"><span>${s.foco}</span><strong>${s.maximo.valor}</strong></div></div>
                <div class="meta-pf">PF resultante: <strong>${s.maximo.notaFinal.toFixed(1)}</strong></div>
            </div>`
        : `
            <div class="meta-alternativa">
                <div class="meta-alternativa__titulo">Máximo que te podría tocar</div>
                <div class="meta-inalcanzable">⚠️ Si el resto de tu curso se queda solo en lo mínimo, no alcanzarías esta meta ni con ${TECHO_MAXIMO_EXAMEN} en tu ${s.foco} — tus PC/LAB/Monografías también van a necesitar mejorar.</div>
            </div>`;
    return `
        <div class="meta-tarjeta">
            <div class="meta-tarjeta__nombre">${s.nombre}</div>
            ${minimo}
            ${maximo}
        </div>`;
}

function htmlLabMonoMeta(s, etiquetas) {
    if (s.noDisponible) {
        return `
            <div class="meta-tarjeta">
                <div class="meta-tarjeta__nombre">${s.nombre}</div>
                <p class="meta-no-disponible">Este curso no maneja Laboratorios ni Monografías, así que esta sección no aplica acá.</p>
            </div>`;
    }
    let contenido = '';
    if (s.lab) {
        contenido += `<div class="meta-subtitulo">Laboratorios (LAB)</div>${htmlSeccionTipoMeta(s.lab, 'LAB', etiquetas)}`;
    }
    if (s.mono) {
        contenido += '<div class="meta-subtitulo">Monografías</div>';
        if (s.mono.sinPendientes) {
            contenido += '<div class="meta-sin-pendientes">Ya tienes tus Monografías cargadas ✅</div>';
        } else if (!s.mono.alta) {
            contenido += '<div class="meta-inalcanzable">⚠️ Ni siquiera asumiendo que el resto de tu curso rinde bien, esta meta es alcanzable solo con Monografías.</div>';
        } else {
            contenido += `
                <p class="meta-desc">Referencial — la nota real depende bastante del criterio del profesor y si es grupal o individual.</p>
                ${htmlNotaBandaMeta(s.mono.alta, 'Monografías')}
                ${htmlValoresMeta(s.mono.entradas, s.mono.alta.valores, etiquetas)}
                <div class="meta-pf">PF resultante: <strong>${s.mono.alta.notaFinal.toFixed(1)}</strong></div>`;
        }
    }
    return `
        <div class="meta-tarjeta">
            <div class="meta-tarjeta__nombre">${s.nombre}</div>
            ${contenido}
        </div>`;
}

function htmlResultadoMeta(r, etiquetas) {
    if (r.tipo === 'sin-formula') {
        return '<p class="meta-vacio">INTRALU todavía no publica la fórmula de este curso. En cuanto la publique y vuelvas a sincronizar, aquí aparece tu meta.</p>';
    }
    if (r.tipo === 'error') {
        return '<div class="meta-inalcanzable">⚠️ No se pudo interpretar la fórmula de este curso.</div>';
    }
    if (r.tipo === 'completo') {
        const bloque = r.notaFinal === null ? '' : `
            <div class="meta-completo ${r.alcanzaMeta ? 'ok' : 'no'}">
                Ya tienes todas tus notas: tu PF es <strong>${r.notaFinal.toFixed(1)}</strong>.
                ${r.alcanzaMeta ? ' ✅ ¡Alcanzaste tu meta!' : ' ❌ No llegaste a la meta con estas notas.'}
            </div>`;
        return bloque + (r.seccionSusti ? htmlSustiMeta(r.seccionSusti) : '');
    }

    return r.secciones.map((s) => {
        if (s.id === 'pc') {
            return `
                <div class="meta-tarjeta">
                    <div class="meta-tarjeta__nombre">${s.nombre}</div>
                    <p class="meta-desc">${s.descripcion}</p>
                    ${htmlSeccionTipoMeta(s, 'PC', etiquetas)}
                </div>`;
        }
        if (s.id === 'labmono') return htmlLabMonoMeta(s, etiquetas);
        if (s.id === 'examen-EP' || s.id === 'examen-EF') return htmlExamenMeta(s);
        if (s.id === 'susti') return htmlSustiMeta(s);
        return '';
    }).join('');
}

/* ============================================================
   GUARDAR / LIMPIAR TODO
   Lo que el alumno escribe en las casillas (sus notas probables) se
   guarda en ESTE navegador, separado por alumno y por periodo — varios
   alumnos comparten PC en la UNI. Cada alumno se identifica por la huella
   de su CÓDIGO DE ESTUDIANTE: es estable, a diferencia del user_id, que
   cambia cada vez que se inicia sesión (sesión anónima). La huella (SHA-256)
   evita dejar el código a la vista en el nombre de la clave.

   Regla de seguridad: LO OFICIAL SIEMPRE GANA. Cada casilla guardada
   recuerda qué decía INTRALU en ese momento (`base`). Si al volver
   INTRALU dice otra cosa (por ejemplo publicó la nota real), esa casilla
   guardada se descarta sola — nunca tapa una nota oficial nueva.
   ============================================================ */
const CLAVE_ALMACEN_NOTAS = 'siga_mf_notas_guardadas_v1';

function claveAlmacenNotas() {
    return `${CLAVE_ALMACEN_NOTAS}_${claveAlmacenUsuario || usuarioActual?.id || 'anonimo'}`;
}

/* Clave estable por alumno: huella de su código de estudiante. Sin código (perfil
   incompleto) devuelve null y se usa el user_id como antes. */
async function claveDeAlmacenamiento(codigo) {
    const limpio = String(codigo || '').trim().toUpperCase();
    if (!limpio) return null;
    try {
        const bytes = new TextEncoder().encode(`siga-mf|${limpio}`);
        const huella = await crypto.subtle.digest('SHA-256', bytes);
        const hex = [...new Uint8Array(huella)].map((b) => b.toString(16).padStart(2, '0')).join('');
        return `c_${hex.slice(0, 24)}`;
    } catch {
        return `c_${limpio}`; // navegador sin crypto.subtle: se usa el código tal cual
    }
}

/* Lo guardado antes de este cambio quedó bajo el user_id de esa sesión. Si la sesión
   actual todavía tiene datos ahí, se pasan a la clave estable (sin pisar lo que ya haya). */
let syncNotas = null; // sincronización con la cuenta (sync-notas.js); null = solo este navegador

async function migrarAlmacenAntiguo() {
    if (usuarioActual && claveAlmacenUsuario) {
        const claveVieja = `${CLAVE_ALMACEN_NOTAS}_${usuarioActual.id}`;
        try {
            const viejo = JSON.parse(localStorage.getItem(claveVieja));
            if (viejo) {
                const actual = leerAlmacenNotas();
                Object.keys(viejo).forEach((periodo) => { if (!actual[periodo]) actual[periodo] = viejo[periodo]; });
                if (escribirAlmacenNotas(actual)) localStorage.removeItem(claveVieja);
            }
        } catch { /* dato viejo dañado: se ignora */ }
    }

    // Notas guardadas y descartes también en la cuenta (hoy solo para quien esté en el interruptor de sync-notas.js).
    try {
        const { iniciarSyncNotas } = await import('./sync-notas.js?v=1');
        syncNotas = await iniciarSyncNotas({
            usuario: usuarioActual,
            clavesViejas: { notas: claveAlmacenNotas(), descartes: claveAlmacenDescartes() },
            alRemoto: () => {
                if (!periodoActivo) return;
                valoresSimulados = {};
                restaurarNotasGuardadas(periodoActivo);
                renderizarCursos();
            },
            avisar: mostrarToast,
        });
    } catch (e) {
        console.error('Sincronización de notas no disponible:', e);
        syncNotas = null;
    }
}

function leerAlmacenNotas() {
    if (syncNotas) return syncNotas.leerNotas();
    try {
        return JSON.parse(localStorage.getItem(claveAlmacenNotas())) || {};
    } catch {
        return {};
    }
}

/* Devuelve true si pudo escribir (puede fallar en modo privado o sin espacio). */
function escribirAlmacenNotas(almacen) {
    if (syncNotas) return syncNotas.escribirNotas(almacen);
    try {
        if (Object.keys(almacen).length) localStorage.setItem(claveAlmacenNotas(), JSON.stringify(almacen));
        else localStorage.removeItem(claveAlmacenNotas());
        return true;
    } catch {
        return false;
    }
}

/* Lo que INTRALU dice hoy de una casilla (null si todavía no hay dato). */
function valorOficial(curso, variable) {
    const valor = construirValoresFormula(curso.evaluaciones)[variable];
    return valor === undefined ? null : valor;
}

/* Pone en `valoresSimulados` lo guardado del periodo, descartando lo que
   INTRALU ya cambió. Llamar justo después de vaciar `valoresSimulados`. */
function restaurarNotasGuardadas(periodo) {
    const almacen = leerAlmacenNotas();
    const delPeriodo = almacen[periodo];
    if (!delPeriodo) return;

    const cursos = notasPorPeriodo[periodo] || [];
    let huboDescartes = false;

    Object.keys(delPeriodo).forEach((claveCurso) => {
        const curso = cursos.find((c) => claveSimulacion(c) === claveCurso);
        if (!curso) { delete delPeriodo[claveCurso]; huboDescartes = true; return; }

        const variables = delPeriodo[claveCurso];
        Object.keys(variables).forEach((variable) => {
            const guardado = variables[variable];
            // Lo guardado vacío tampoco tapa una nota oficial que ya existe
            // (limpia también lo que se haya guardado así antes de esta regla).
            if (guardado.v === null && valorOficial(curso, variable) !== null) {
                delete variables[variable];
                huboDescartes = true;
                return;
            }
            if (valorOficial(curso, variable) !== guardado.base) {
                delete variables[variable];
                huboDescartes = true;
                return;
            }
            if (!valoresSimulados[claveCurso]) valoresSimulados[claveCurso] = {};
            valoresSimulados[claveCurso][variable] = guardado.v === null ? null : normalizarNotaEntera(guardado.v);
        });
        if (!Object.keys(variables).length) delete delPeriodo[claveCurso];
    });

    if (!Object.keys(delPeriodo).length) delete almacen[periodo];
    if (huboDescartes) escribirAlmacenNotas(almacen);
}

function inicializarGuardarLimpiar() {
    document.getElementById('btnGuardarNotas').addEventListener('click', guardarNotas);
    document.getElementById('btnLimpiarTodo').addEventListener('click', abrirModalLimpiarTodo);
    document.getElementById('btnCancelarLimpiarTodo').addEventListener('click', cerrarModalLimpiarTodo);
    document.getElementById('btnConfirmarLimpiarTodo').addEventListener('click', limpiarTodo);
}

/* Lo que se guardaría hoy de ESTE curso (null si no hay nada que guardar).
   Mismas reglas para "Guardar notas" del curso y para "Guardar todo". */
function armarGuardadoDeCurso(curso) {
    const escritas = valoresSimulados[claveSimulacion(curso)];
    if (!escritas) return null;

    const guardadas = {};
    Object.keys(escritas).forEach((variable) => {
        const base = valorOficial(curso, variable);
        if (escritas[variable] === base) return; // igual a lo oficial: nada que guardar
        // Una casilla vacía nunca se guarda encima de una nota oficial de
        // INTRALU: taparía la nota real y el alumno creería que SIGA la perdió.
        if (escritas[variable] === null && base !== null) return;
        guardadas[variable] = { v: escritas[variable], base };
    });
    return Object.keys(guardadas).length ? guardadas : null;
}

/* Compara sin importar el orden de las casillas (la nube puede devolverlas en otro orden). */
function huellaGuardado(g) {
    return g ? JSON.stringify(Object.keys(g).sort().map((k) => [k, g[k].v, g[k].base])) : 'null';
}

function cursoSinCambiosPorGuardar(curso) {
    const guardado = leerAlmacenNotas()[periodoActivo]?.[claveSimulacion(curso)] || null;
    return huellaGuardado(armarGuardadoDeCurso(curso)) === huellaGuardado(guardado);
}

/* El botón "Guardar notas" del curso se ve apagado mientras no haya nada nuevo que guardar. */
function refrescarBotonGuardarCurso(cuerpo, curso) {
    const boton = cuerpo.querySelector('.btn-guardar-curso');
    if (boton) boton.classList.toggle('btn-guardar-curso--reposo', cursoSinCambiosPorGuardar(curso));
}

function guardarNotasDeCurso(cuerpo, curso) {
    if (!periodoActivo) return;
    if (cursoSinCambiosPorGuardar(curso)) {
        mostrarToast('ℹ️ No hay cambios por guardar en este curso');
        return;
    }

    const clave = claveSimulacion(curso);
    const guardadas = armarGuardadoDeCurso(curso);
    const almacen = leerAlmacenNotas();
    const delPeriodo = almacen[periodoActivo] || {};
    if (guardadas) delPeriodo[clave] = guardadas;
    else delete delPeriodo[clave];
    if (Object.keys(delPeriodo).length) almacen[periodoActivo] = delPeriodo;
    else delete almacen[periodoActivo];

    const ok = escribirAlmacenNotas(almacen);
    mostrarToast(ok ? '✅ Notas del curso guardadas' : '⚠️ No se pudo guardar en este navegador');
    refrescarBotonGuardarCurso(cuerpo, curso);
}

function guardarNotas() {
    if (!periodoActivo) return;

    const delPeriodo = {};
    (notasPorPeriodo[periodoActivo] || []).forEach((curso) => {
        const guardadas = armarGuardadoDeCurso(curso);
        if (guardadas) delPeriodo[claveSimulacion(curso)] = guardadas;
    });

    const almacen = leerAlmacenNotas();
    if (Object.keys(delPeriodo).length) almacen[periodoActivo] = delPeriodo;
    else delete almacen[periodoActivo];

    const ok = escribirAlmacenNotas(almacen);
    mostrarToast(ok ? '✅ Notas guardadas correctamente' : '⚠️ No se pudo guardar en este navegador');
    document.querySelectorAll('.curso-card__cuerpo').forEach((c) => c._refrescarGuardar?.());
}

function abrirModalLimpiarTodo() {
    if (!periodoActivo) return;
    document.getElementById('modalLimpiarTodo').classList.add('visible');
}

function cerrarModalLimpiarTodo() {
    document.getElementById('modalLimpiarTodo').classList.remove('visible');
}

function limpiarTodo() {
    cerrarModalLimpiarTodo();
    if (!periodoActivo) return;

    valoresSimulados = {};
    const almacen = leerAlmacenNotas();
    delete almacen[periodoActivo];
    escribirAlmacenNotas(almacen);

    renderizarCursos();
    mostrarToast('🗑️ Notas borradas');
}

let temporizadorToast = null;
function mostrarToast(texto) {
    const toast = document.getElementById('toastNotas');
    toast.textContent = texto;
    toast.classList.add('visible');
    clearTimeout(temporizadorToast);
    temporizadorToast = setTimeout(() => toast.classList.remove('visible'), 2500);
}

/* ============================================================
   ELIMINAR EL PERIODO ACTIVO
   Borra solo lo de notas_curso para este alumno + este periodo.
   formulas_curso NO se toca — es compartida con otros alumnos que
   cursaron el mismo curso/sección, no le pertenece a este alumno.
   ============================================================ */
function inicializarModalEliminarPeriodo() {
    document.getElementById('btnEliminarPeriodo').addEventListener('click', abrirModalEliminarPeriodo);
    document.getElementById('btnCancelarEliminarPeriodo').addEventListener('click', cerrarModalEliminarPeriodo);
    document.getElementById('btnConfirmarEliminarPeriodo').addEventListener('click', confirmarEliminarPeriodo);
}

function abrirModalEliminarPeriodo() {
    if (!periodoActivo) return;
    document.getElementById('modalEliminarPeriodoTexto').textContent =
        `Se eliminará por completo el periodo ${periodoActivo}, con todos sus cursos y notas. No se puede deshacer.`;
    document.getElementById('modalEliminarPeriodo').classList.add('visible');
}

function cerrarModalEliminarPeriodo() {
    document.getElementById('modalEliminarPeriodo').classList.remove('visible');
}

async function confirmarEliminarPeriodo() {
    cerrarModalEliminarPeriodo();
    if (!periodoActivo || !usuarioActual) return;

    const periodoEliminado = periodoActivo;
    const periodoNormalizado = periodoEliminado.replace('-', '');

    const { error } = await supabase
        .from('notas_curso')
        .delete()
        .eq('user_id', usuarioActual.id)
        .eq('periodo', periodoNormalizado);

    if (error) {
        document.getElementById('modalEliminarPeriodoTexto').textContent =
            'No se pudo eliminar el periodo. Intenta de nuevo.';
        console.error('Error eliminando periodo:', error);
        return;
    }

    delete notasPorPeriodo[periodoEliminado];
    delete formulasPorCurso[periodoEliminado]; // no aplica (clave distinta), no-op seguro

    inicializarSelectorPeriodo();
    const periodosRestantes = Object.keys(notasPorPeriodo).sort().reverse();

    if (periodosRestantes.length) {
        seleccionarPeriodo(periodosRestantes[0]);
    } else {
        periodoActivo = null;
        actualizarTermometro(); // sin periodo: oculta "Cómo te fue"
        document.getElementById('listaCursos').innerHTML = '';
        document.getElementById('accionesLista').style.display = 'none';
        document.getElementById('promedioPonderado').textContent = '--';
        document.getElementById('bannerRiesgo').classList.remove('visible');
        document.getElementById('selectorPeriodoTexto').textContent = 'Elige un periodo';
        document.getElementById('estadoVacio').style.display = 'block';
    }
}

function claveSimulacion(curso) {
    return `${curso.codigo_curso}|${curso.seccion || ''}`;
}

/* Fórmulas del curso con la de prácticas YA RESUELTA en 3 niveles (oficial,
   de un ciclo anterior o estimada — ver formula-practicas.js). Todo lo que
   calcula (tarjeta, "¿Qué nota necesito?", Meta del curso) pasa por acá, así
   que nadie más tiene que saber de dónde salió la fórmula. Además de los
   campos de siempre trae `fuentePP`, `origenPP` y `estimacionPP` para pintar
   el aviso. Sin fila oficial (no hay fórmula de nota final) devuelve null. */
function formulaDeCurso(curso) {
    const periodoNormalizado = periodoActivo.replace('-', '');
    const oficial = formulasPorCurso[`${curso.codigo_curso}|${curso.seccion || ''}|${periodoNormalizado}`] || null;
    if (!oficial) return null;

    const resuelta = resolverFormulaPracticas({
        oficial,
        banco: bancoFormulas[curso.codigo_curso] || [],
        seccion: curso.seccion,
        periodo: periodoNormalizado,
        evaluaciones: curso.evaluaciones,
        opciones: leerDescartes(curso),
    });
    return {
        ...oficial,
        formula_practicas: resuelta.formula,
        fuentePP: resuelta.fuente,
        origenPP: resuelta.origen,
        estimacionPP: resuelta.estimacion,
    };
}

/* ---------- Cuadritos "Eliminar la PC más baja" / "Eliminar LAB" ----------
   Solo aplican a la fórmula ESTIMADA. Lo que elige el alumno se recuerda en
   este navegador por curso/sección/periodo (mismo espíritu que "Guardar"). */
const CLAVE_ALMACEN_DESCARTES = 'siga_descartes_pp';

function claveAlmacenDescartes() {
    return `${CLAVE_ALMACEN_DESCARTES}_${claveAlmacenUsuario || usuarioActual?.id || 'anonimo'}`;
}

function claveDescartesCurso(curso) {
    return `${claveSimulacion(curso)}|${periodoActivo}`;
}

function leerDescartes(curso) {
    if (syncNotas) return syncNotas.leerDescartes(claveDescartesCurso(curso));
    try {
        const todo = JSON.parse(localStorage.getItem(claveAlmacenDescartes())) || {};
        return todo[claveDescartesCurso(curso)] || {};
    } catch {
        return {};
    }
}

function guardarDescarte(curso, campo, valor) {
    if (syncNotas) { syncNotas.guardarDescarte(claveDescartesCurso(curso), campo, valor); return; }
    try {
        const todo = JSON.parse(localStorage.getItem(claveAlmacenDescartes())) || {};
        const clave = claveDescartesCurso(curso);
        todo[clave] = { ...(todo[clave] || {}), [campo]: valor };
        localStorage.setItem(claveAlmacenDescartes(), JSON.stringify(todo));
    } catch { /* modo privado o sin espacio: igual funciona en esta visita */ }
}

/* "N1 + N2 - MIN(N1, N2)" -> "PC1 + PC2 − la menor de (PC1, PC2)", con los
   nombres que el alumno ve en su tarjeta. */
function formulaLegible(formula, etiquetas) {
    return String(formula)
        .replace(/K(\d+)MIN\s*\(/g, 'las $1 menores de (')
        .replace(/\bMIN\s*\(/g, 'la menor de (')
        .replace(/\bN(\d+)\b/g, (m) => etiquetas[m] || m)
        .replace(/\s*-\s*/g, ' − ')
        .replace(/\s*\+\s*/g, ' + ')
        .replace(/\s*\/\s*/g, ' / ')
        .replace(/\(\s*/g, '(')
        .replace(/\s*\)/g, ')')
        .replace(/\s*,\s*/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();
}

function nombrePeriodo(periodoRaw) {
    return periodoConGuion(periodoRaw);
}

/* Aviso de la tarjeta: nada si la fórmula es oficial; azul si viene de un
   ciclo anterior; ámbar (con cuadritos) si es estimada. */
function htmlAvisoFormula(formula, etiquetas) {
    if (!formula || !formula.fuentePP || formula.fuentePP === 'oficial') return '';

    if (formula.fuentePP === 'anterior') {
        const seccion = formula.origenPP.mismaSeccion ? ' (misma sección)' : ' (otra sección)';
        return `
            <div class="aviso-formula aviso-formula--anterior">
                <p class="aviso-formula__titulo">📚 Fórmula de prácticas del ciclo ${nombrePeriodo(formula.origenPP.periodo)}${seccion}</p>
                <p class="aviso-formula__texto">Referencial: INTRALU publica la de este ciclo recién al cerrarlo.</p>
                <p class="aviso-formula__formula">PP = ${escaparHtml(formulaLegible(formula.formula_practicas, etiquetas))}</p>
            </div>`;
    }

    const e = formula.estimacionPP;
    const cuadritoPC = e.puedeEliminarPC
        ? `<label class="aviso-formula__opcion"><input type="checkbox" data-descarte="eliminarPC" ${e.eliminarPC ? 'checked' : ''}> Eliminar la PC más baja</label>`
        : '';
    const cuadritoLab = e.puedeEliminarLab
        ? `<label class="aviso-formula__opcion"><input type="checkbox" data-descarte="eliminarLab" ${e.eliminarLab ? 'checked' : ''}> ${e.cantidadLab === 2 ? 'Eliminar los 2 LAB más bajos' : 'Eliminar el LAB más bajo'}</label>`
        : '';
    return `
        <div class="aviso-formula aviso-formula--estimada">
            <p class="aviso-formula__titulo">⚠️ Fórmula de prácticas estimada</p>
            <p class="aviso-formula__texto">INTRALU la publica recién al cerrar el ciclo. Mientras tanto se usa la regla general de la UNI.</p>
            <p class="aviso-formula__formula">PP = ${escaparHtml(formulaLegible(formula.formula_practicas, etiquetas))}</p>
            ${cuadritoPC}${cuadritoLab}
        </div>`;
}

/* Versión de una línea para el panel de Meta del curso. */
function htmlAvisoFormulaCorto(formula) {
    if (!formula || !formula.fuentePP || formula.fuentePP === 'oficial') return '';
    const texto = formula.fuentePP === 'anterior'
        ? `📚 Usando la fórmula de prácticas del ciclo ${nombrePeriodo(formula.origenPP.periodo)} (referencial).`
        : '⚠️ Usando una fórmula de prácticas estimada: INTRALU la publica al cerrar el ciclo.';
    return `<p class="aviso-formula-corto aviso-formula-corto--${formula.fuentePP}">${texto}</p>`;
}

function haySimulacionActiva(curso) {
    const simulado = valoresSimulados[claveSimulacion(curso)];
    return !!simulado && Object.keys(simulado).length > 0;
}

/* Arma { N1: 14, N2: 12, EP: 10, EF: null, ... } para un curso, tomando
   primero lo simulado en pantalla y si no, lo sincronizado de Intralú
   (traducido desde las evaluaciones crudas por formula-mapper.js). */
function valoresActualesDeCurso(curso) {
    const clave = claveSimulacion(curso);
    const simulado = valoresSimulados[clave] || {};
    const base = construirValoresFormula(curso.evaluaciones);
    return { ...base, ...simulado };
}

/* Lo MISMO que calcula la caja "¿Qué nota necesito para aprobar?" de la tarjeta, con lo que hay
   en pantalla. El Termómetro y el Radar se guían por este veredicto (null si aún no hay fórmula). */
function necesitoDeCurso(curso) {
    const formula = formulaDeCurso(curso);
    if (!formula || !formula.formula_nota_final) return null;
    return calcularNecesito({
        formulaPP: formula.formula_practicas,
        formulaFinal: formula.formula_nota_final,
        valores: valoresActualesDeCurso(curso),
        umbral: UMBRAL_APROBACION,
    });
}

function calcularCurso(curso) {
    const formula = formulaDeCurso(curso);
    const valores = valoresActualesDeCurso(curso);
    if (!formula) return { pp: null, notaFinal: null, formula: null, valores };

    // Si ya rindió EP y EF el curso terminó: lo que no tiene nota cuenta 0 (igual
    // que SIGA) y la nota final ya se puede mostrar, aunque falte alguna PC.
    // Mientras falte un examen no se completa nada: no hay nota final todavía.
    const { valores: paraCalcular } = conPendientesEnCero(formula.formula_practicas, formula.formula_nota_final, valores);

    let pp = null;
    try {
        pp = formula.formula_practicas ? evaluarFormula(formula.formula_practicas, paraCalcular) : null;
    } catch { pp = null; }

    let notaFinal = null;
    try {
        if (formula.formula_nota_final) {
            const conSustituto = aplicarSustitutorio({ ...paraCalcular, PP: pp });
            const notaFinalCruda = evaluarFormula(formula.formula_nota_final, conSustituto);
            notaFinal = truncarNota(notaFinalCruda);
        }
    } catch { notaFinal = null; }

    return { pp, notaFinal, formula, valores };
}

/* La Nota Final que se muestra: mientras no hay simulación, la oficial de
   INTRALU (promedio_final, tal cual la trajo la sync); en cuanto el alumno
   edita algo, pasa a ser el cálculo en vivo con el motor de fórmulas. */
function notaFinalMostrada(curso, notaFinalCalculada) {
    if (haySimulacionActiva(curso)) return notaFinalCalculada;
    return curso.promedio_final ?? notaFinalCalculada;
}

/* Un periodo cerrado sí puede quedar con notas a medias: hay profesores
   que no publican todo (o publican el EF tarde). Eso NO es un error del
   alumno ni una alarma; se muestra como "En proceso" (ver estadoCurso).
   Reglas de cierre real de UNI: el periodo 1 (marzo-julio) cierra fin de
   julio; el periodo 2 (agosto-diciembre) cierra fin de diciembre. */
function periodoEstaAbierto(periodoConGuion) {
    const [anioStr, tipoStr] = periodoConGuion.split('-');
    const anio = parseInt(anioStr, 10);
    const tipo = parseInt(tipoStr, 10);
    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth() + 1; // 1-12

    if (anio > anioActual) return true; // no debería pasar, pero no lo tratamos como "vencido"
    if (anio < anioActual) return false;

    if (tipo === 1) return mesActual <= 7;   // marzo-julio
    if (tipo === 2) return mesActual >= 8;   // agosto-diciembre
    return true; // verano (tipo 3): caso borde, no lo bloqueamos por ahora
}

/* ¿El curso ya tiene al menos una nota? (de INTRALU o escrita por el alumno) */
function hayAlgunaNota(curso) {
    const valores = valoresActualesDeCurso(curso);
    if (Object.values(valores).some((v) => v !== null && v !== undefined)) return true;
    return notaComoNumero(curso.promedio_practicas) !== null;
}

/* Sin nota final todavía (`notaFinal === null`) NUNCA es rojo ni "Sin datos":
     - con alguna nota ya publicada → "En proceso" (azul suave)
     - sin ninguna nota → "Pendiente" (amarillo): espera a que el profesor publique
   El rojo queda solo para desaprobado / crítico. */
function estadoCurso(notaFinal, periodoConGuion, hayNotas = false) {
    if (notaFinal === null) {
        return hayNotas
            ? { texto: 'En proceso', clase: 'badge-proceso' }
            : { texto: 'Pendiente', clase: 'badge-pendiente' };
    }

    // Ciclo ya cerrado: la respuesta es definitiva, no hay "en riesgo"
    // ni "crítico" — o pasó o no pasó.
    if (!periodoEstaAbierto(periodoConGuion)) {
        return notaFinal >= UMBRAL_APROBACION
            ? { texto: 'Aprobado', clase: 'badge-aprobado' }
            : { texto: 'Desaprobado', clase: 'badge-critico' };
    }
    if (notaFinal >= UMBRAL_APROBACION) return { texto: 'Aprobado', clase: 'badge-aprobado' };
    if (notaFinal >= 7) return { texto: 'En riesgo', clase: 'badge-riesgo' };
    return { texto: 'Crítico', clase: 'badge-critico' };
}

function renderizarCursos() {
    const cursos = notasPorPeriodo[periodoActivo] || [];
    const contenedor = document.getElementById('listaCursos');
    contenedor.innerHTML = '';

    cursos.forEach((curso, idx) => {
        const { notaFinal: notaFinalCalculada } = calcularCurso(curso);
        const notaFinal = notaFinalMostrada(curso, notaFinalCalculada);
        const estado = estadoCurso(notaFinal, periodoActivo, hayAlgunaNota(curso));
        const creditos = formulaDeCurso(curso)?.creditos ?? null;

        const card = document.createElement('div');
        card.className = 'curso-card';
        card.id = `curso-card-${idx}`;
        card.innerHTML = `
            <div class="curso-card__promedio">
                <p class="curso-card__promedio-etiqueta">PROMEDIO</p>
                <p class="curso-card__promedio-valor">${notaFinal ?? '--'}</p>
            </div>
            <div class="curso-card__cuerpo-principal">
                <p class="curso-card__nombre">${escaparHtml(nombreCursoLindo(curso))}</p>
                <div class="curso-card__meta-fila">
                    <span class="curso-card__codigo">${curso.codigo_curso}</span>
                    ${creditos ? `<span class="badge badge-creditos">${creditos} créditos</span>` : ''}
                    <span class="badge ${estado.clase}">${estado.texto}</span>
                </div>
                <button type="button" class="btn-ingresar-notas" data-toggle="${idx}">Ingresar notas</button>
                <div class="curso-card__cuerpo" id="cuerpo-${idx}"></div>
            </div>
        `;
        card.querySelector('.btn-ingresar-notas').addEventListener('click', () => toggleCurso(idx, curso));
        contenedor.appendChild(card);
    });

    actualizarResumenPeriodo();
    document.getElementById('accionesLista').style.display = cursos.length ? 'flex' : 'none';
    actualizarBotonMeta();
}

/* Trunca (no redondea) a N decimales, como INTRALU y SIGA. El 1e-9 evita que un
   error de coma flotante (12.671 → 12.6709999…) le quite una milésima. */
function truncarDecimales(valor, decimales) {
    const f = 10 ** decimales;
    return Math.trunc(valor * f + 1e-9) / f;
}

/* Promedio ponderado del periodo (3 decimales, TRUNCADO igual que INTRALU y SIGA)
   y aviso de cursos en riesgo. Se recalcula al pintar la lista y también EN VIVO
   cada vez que el alumno escribe una nota. */
function actualizarResumenPeriodo() {
    const cursos = notasPorPeriodo[periodoActivo] || [];
    let sumaPonderada = 0, sumaCreditos = 0;
    const enRiesgo = [];

    cursos.forEach((curso) => {
        const { notaFinal: notaFinalCalculada } = calcularCurso(curso);
        const notaFinal = notaFinalMostrada(curso, notaFinalCalculada);
        const estado = estadoCurso(notaFinal, periodoActivo, hayAlgunaNota(curso));
        const creditos = formulaDeCurso(curso)?.creditos ?? null;

        if (notaFinal !== null && creditos) {
            sumaPonderada += notaFinal * creditos;
            sumaCreditos += creditos;
        }
        if (notaFinal !== null && (estado.clase === 'badge-riesgo' || estado.clase === 'badge-critico')) {
            enRiesgo.push(`${escaparHtml(nombreCursoLindo(curso))} — ${notaFinal}`);
        }
    });

    document.getElementById('promedioPonderado').textContent =
        sumaCreditos ? truncarDecimales(sumaPonderada / sumaCreditos, 3).toFixed(3) : '--';

    const banner = document.getElementById('bannerRiesgo');
    if (enRiesgo.length) {
        banner.classList.add('visible');
        document.querySelector('.banner-riesgo__titulo').textContent =
            periodoEstaAbierto(periodoActivo) ? '⚠ Cursos en riesgo' : '❌ Cursos desaprobados';
        document.getElementById('bannerRiesgoLista').innerHTML =
            enRiesgo.map((t) => `<p class="banner-riesgo__item">${t}</p>`).join('');
    } else {
        banner.classList.remove('visible');
    }

    actualizarTermometro();
}

/* ---------- TERMÓMETRO (beta) — franja "Cómo van tus cursos" ----------
   Se vuelve a pintar con cada cambio de notas (esta función corre después
   de cada edición). Solo se ve si modoBeta es verdadero. */
/* Análisis de un curso con lo que hay en pantalla (notas de INTRALU + lo que escribió el alumno).
   El veredicto de "¿Qué nota necesito para aprobar?" manda; el Radar solo completa donde la caja no dice un número. */
function analisisDeCurso(curso) {
    const formula = formulaDeCurso(curso);
    return analizarCurso({
        formulaPP: formula?.formula_practicas ?? null,
        formulaFinal: formula?.formula_nota_final ?? null,
        valores: valoresActualesDeCurso(curso),
        evaluaciones: curso.evaluaciones,
        simulados: valoresSimulados[claveSimulacion(curso)] || {},
        necesito: necesitoDeCurso(curso),
    });
}

/* Termómetro (beta). Responde según el periodo:
     · periodo ABIERTO → "¿Cómo voy?"    situación de cada curso (y el resultado de los que ya terminaron)
     · periodo CERRADO → "¿Cómo me fue?" resultado final de cada curso
   El Radar tampoco tiene sentido en un periodo cerrado: ya no hay nada que necesitar. */
function actualizarTermometro() {
    const contenedor = document.getElementById('termometroCursos');
    if (!contenedor) return;
    if (!modoBeta || !periodoActivo) { contenedor.hidden = true; return; }

    const abierto = periodoEstaAbierto(periodoActivo);
    const botonRadar = document.querySelector('.chip-herramienta--radar');
    if (botonRadar) botonRadar.hidden = !abierto;
    if (!abierto && radarUI) radarUI.cerrar();

    const cursos = notasPorPeriodo[periodoActivo] || [];
    let items;
    if (abierto) {
        items = cursos.map((curso, idx) => {
            const formula = formulaDeCurso(curso);
            const analisis = analisisDeCurso(curso);
            let categoria = categoriaTermometro(analisis);
            let ayuda = analisis.ayuda;
            // INTRALU ya publicó la nota final de este curso (y no hay nada simulado): el curso terminó.
            const publicada = haySimulacionActiva(curso) ? null : notaComoNumero(curso.promedio_final);
            if (publicada !== null) {
                categoria = claveResultado(publicada);
                ayuda = `Terminaste con ${publicada.toFixed(1)}`;
            }
            return {
                id: idx,
                nombre: nombreCursoLindo(curso),
                sigla: siglaDeCurso(curso.codigo_curso),
                categoria,
                ayuda,
                simulado: haySimulacionActiva(curso),
                estimado: formula?.fuentePP === 'estimada',
            };
        });
        pintarTermometro(contenedor, items, (id) => resaltarTarjeta(`curso-card-${id}`));
        return;
    }

    items = cursos.map((curso, idx) => {
        const { notaFinal: calculada } = calcularCurso(curso);
        const nf = notaComoNumero(notaFinalMostrada(curso, calculada));
        return {
            id: idx,
            nombre: nombreCursoLindo(curso),
            sigla: siglaDeCurso(curso.codigo_curso),
            categoria: claveResultado(nf),
            ayuda: nf === null ? 'No se publicó la nota final de este curso' : `Terminaste con ${nf.toFixed(1)}`,
            simulado: haySimulacionActiva(curso),
        };
    });
    pintarTermometro(contenedor, items, (id) => resaltarTarjeta(`curso-card-${id}`), { titulo: 'Cómo te fue', avisoSiTodoEspera: false });
}

function toggleCurso(idx, curso) {
    const cuerpo = document.getElementById(`cuerpo-${idx}`);
    const yaAbierto = cuerpo.classList.contains('visible');
    if (yaAbierto) { cuerpo.classList.remove('visible'); return; }
    cuerpo.classList.add('visible');
    if (!cuerpo.dataset.armado) {
        armarCuerpoCurso(cuerpo, curso, idx);
        cuerpo.dataset.armado = '1';
    }
}

/* Al tocar un curso en la franja del Termómetro (pintarTermometro la llama con el id de su tarjeta, "curso-card-N"):
   se ABRE el contenedor de ese curso (si estaba cerrado; si ya estaba abierto se deja así, nunca se cierra) y la vista
   baja hasta él, con un resaltado breve, para que se vea cuál era. Reemplaza a la que antes se importaba de
   termometro-ui.js, que solo bajaba. En celular la fila de herramientas queda pegada arriba: la tarjeta se deja
   justo debajo de ella. */
function resaltarTarjeta(idTarjeta) {
    const id = String(idTarjeta).replace('curso-card-', '');
    const curso = (notasPorPeriodo[periodoActivo] || [])[id];
    const tarjeta = document.getElementById(idTarjeta);
    const cuerpo = document.getElementById(`cuerpo-${id}`);
    if (!curso || !tarjeta || !cuerpo) return;
    if (!cuerpo.classList.contains('visible')) toggleCurso(Number(id), curso);

    const fijo = document.querySelector('.panel-identidad');
    const tapa = window.matchMedia('(max-width: 899px)').matches && fijo ? Math.max(0, fijo.getBoundingClientRect().bottom) : 0;
    tarjeta.style.scrollMarginTop = `${tapa + 12}px`;
    tarjeta.scrollIntoView({ behavior: 'smooth', block: 'start' });
    tarjeta.classList.add('curso-card--resaltada');
    setTimeout(() => tarjeta.classList.remove('curso-card--resaltada'), 1800);
}

/* claseEvaluacion(descripcion) ahora vive en formula-practicas.js (la usa
   también la fórmula estimada) y se importa arriba. */

/* Etiqueta visible para una evaluación NO examen: PC1/PC2 para prácticas
   calificadas, LAB1/LAB2 para laboratorios (así las conocen los alumnos),
   y la descripción tal cual de INTRALU para monografías (sin renombrar). */
function etiquetaNoExamen(ev) {
    const clase = claseEvaluacion(ev.descripcion);
    if (clase === 'MONOGRAFIA') return (ev.descripcion || 'Monografía').trim();
    if (clase === 'LAB') return `LAB${ev.camnot ?? ''}`;
    return `PC${ev.camnot ?? ''}`;
}

const ETIQUETA_EXAMEN = { EP: 'EP', EF: 'EF', ES: 'ES' };
const ORDEN_EXAMEN = { EP: 1, EF: 2, ES: 3 };

/* Traduce el arreglo crudo de evaluaciones a filas listas para pintar:
   { variable, label, nota }, en el mismo orden en que INTRALU las muestra
   (prácticas/labs por camnot, luego EP, EF, ES). Evaluaciones que
   formula-mapper.js no sabe clasificar (examen de tipo no reconocido) se
   omiten — no se inventa una variable para ellas. */
function componentesVisibles(evaluaciones) {
    const filas = [];
    for (const ev of evaluaciones || []) {
        // OJO: no se usa ev.es_examen — ver la nota en formula-mapper.js.
        // clasificarExamen(descripcion) es la única fuente confiable.
        const variableExamen = clasificarExamen(ev.descripcion);
        if (variableExamen) {
            filas.push({ variable: variableExamen, label: ETIQUETA_EXAMEN[variableExamen] || variableExamen, nota: notaComoNumero(ev.nota), camnot: null, grupo: 'EXAMEN' });
            continue;
        }
        if (ev.camnot === null || ev.camnot === undefined) continue;
        filas.push({ variable: `N${ev.camnot}`, label: etiquetaNoExamen(ev), nota: notaComoNumero(ev.nota), camnot: ev.camnot, grupo: claseEvaluacion(ev.descripcion) });
    }
    filas.sort((a, b) => {
        const oa = ORDEN_EXAMEN[a.variable] ?? 0, ob = ORDEN_EXAMEN[b.variable] ?? 0;
        if (oa !== ob) return oa - ob;
        return (a.camnot ?? 0) - (b.camnot ?? 0);
    });
    return filas;
}

function armarCuerpoCurso(cuerpo, curso, idx) {
    const filas = componentesVisibles(curso.evaluaciones);

    // "Limpiar notas" de ESTE curso, arriba a la derecha, igual que en SIGA.
    const acciones = document.createElement('div');
    acciones.className = 'curso-card__acciones';
    acciones.innerHTML = '<button type="button" class="btn-limpiar-curso">🗑️ Limpiar notas</button>'
        + '<button type="button" class="btn-guardar-curso">💾 Guardar notas</button>';
    acciones.querySelector('.btn-limpiar-curso').addEventListener('click', (e) => {
        e.stopPropagation();
        limpiarNotasDeCurso(cuerpo, curso, idx);
    });
    acciones.querySelector('.btn-guardar-curso').addEventListener('click', (e) => {
        e.stopPropagation();
        guardarNotasDeCurso(cuerpo, curso);
    });
    cuerpo._refrescarGuardar = () => refrescarBotonGuardarCurso(cuerpo, curso);
    cuerpo.appendChild(acciones);

    // Aviso de la fórmula de prácticas (solo si NO es la oficial). Se repinta
    // en actualizarCuerpoCurso; los cuadritos se escuchan una sola vez acá.
    const aviso = document.createElement('div');
    aviso.className = 'aviso-formula-contenedor';
    aviso.addEventListener('change', (e) => {
        const campo = e.target?.dataset?.descarte;
        if (!campo) return;
        guardarDescarte(curso, campo, e.target.checked);
        actualizarCuerpoCurso(cuerpo, curso, idx);
        if (metaCursoClave === claveSimulacion(curso)) refrescarMeta();
    });
    cuerpo.appendChild(aviso);

    // Mismo orden y columnas que SIGA producción: cada grupo en su propia
    // fila (o filas) — PC y LAB de a 4, monografías de a 2 y los exámenes
    // aparte — para que las etiquetas y casilleros queden alineados.
    const GRUPOS_COMPONENTES = [
        { id: 'PC', columnas: 4 },
        { id: 'LAB', columnas: 4 },
        { id: 'MONOGRAFIA', columnas: 2 },
        { id: 'EXAMEN', columnas: 4 },
    ];
    GRUPOS_COMPONENTES.forEach(({ id, columnas }) => {
        const filasGrupo = filas.filter((fila) => fila.grupo === id);
        if (!filasGrupo.length) return;

        const grid = document.createElement('div');
        grid.className = `grid-componentes grid-componentes--${columnas}`;
        filasGrupo.forEach((fila) => {
            const campo = document.createElement('div');
            campo.className = 'componente';
            // Si el alumno escribió (o restauramos) un valor para esta casilla,
            // manda ese; si no, la nota oficial de INTRALU.
            const simulado = valoresSimulados[claveSimulacion(curso)] || {};
            const valorInicial = fila.variable in simulado ? simulado[fila.variable] : fila.nota;
            campo.innerHTML = `
                <label>${fila.label}</label>
                <input type="number" inputmode="numeric" step="1" min="0" max="20" value="${valorInicial ?? ''}" placeholder="--">
            `;
            const entrada = campo.querySelector('input');
            // Las evaluaciones de INTRALU son siempre enteras: sin punto, coma ni signos.
            entrada.addEventListener('keydown', (e) => { if (esTeclaNoEntera(e.key)) e.preventDefault(); });
            entrada.addEventListener('input', (e) => {
                const clave = claveSimulacion(curso);
                if (!valoresSimulados[clave]) valoresSimulados[clave] = {};
                const v = normalizarNotaEntera(e.target.value);     // pegar "16.8" o escribir "25" queda en 17 / 20
                if (v !== null && String(v) !== e.target.value.trim()) e.target.value = String(v);
                valoresSimulados[clave][fila.variable] = v;
                actualizarCuerpoCurso(cuerpo, curso, idx);
            });
            grid.appendChild(campo);
        });
        cuerpo.appendChild(grid);
    });

    const promPC = document.createElement('p');
    promPC.className = 'prom-pc';
    cuerpo.appendChild(promPC);

    const cajaNecesito = document.createElement('div');
    cajaNecesito.className = 'caja-necesito';
    cuerpo.appendChild(cajaNecesito);

    actualizarCuerpoCurso(cuerpo, curso, idx);
}

/* Igual que en SIGA: sin confirmación, borra al instante lo que el alumno escribió en
   ESTE curso (también lo que tenía guardado de este curso) y avisa con un mensaje.
   Las notas oficiales de INTRALU no se tocan: al limpiar, vuelven a verse ellas. */
function limpiarNotasDeCurso(cuerpo, curso, idx) {
    const clave = claveSimulacion(curso);
    const habiaEscritas = !!valoresSimulados[clave] && Object.keys(valoresSimulados[clave]).length > 0;
    delete valoresSimulados[clave];

    let habiaGuardadas = false;
    const almacen = leerAlmacenNotas();
    const delPeriodo = almacen[periodoActivo];
    if (delPeriodo && delPeriodo[clave]) {
        habiaGuardadas = true;
        delete delPeriodo[clave];
        if (!Object.keys(delPeriodo).length) delete almacen[periodoActivo];
        escribirAlmacenNotas(almacen);
    }

    // Se vuelve a armar el cuerpo con lo oficial de INTRALU (casilleros, promedio y caja).
    cuerpo.innerHTML = '';
    armarCuerpoCurso(cuerpo, curso, idx);

    mostrarToast(habiaEscritas || habiaGuardadas
        ? '🗑️ Notas del curso borradas'
        : 'ℹ️ Notas cargadas de INTRALU. Para probar otra nota, escribe sobre ella');
}

function actualizarCuerpoCurso(cuerpo, curso, idx) {
    const { pp, notaFinal: notaFinalCalculada, formula, valores } = calcularCurso(curso);
    const notaFinal = notaFinalMostrada(curso, notaFinalCalculada);

    cuerpo.querySelector('.prom-pc').innerHTML = pp !== null
        ? `Prom. PC: <strong>${truncarDecimales(pp, 3).toFixed(3)}</strong>`
        : '';

    // Actualiza también la cabecera de la card sin re-renderizar toda la lista
    const tarjeta = cuerpo.closest('.curso-card');
    const valorHeader = tarjeta?.querySelector('.curso-card__promedio-valor');
    if (valorHeader) valorHeader.textContent = notaFinal ?? '--';
    const badge = tarjeta?.querySelector('.curso-card__meta-fila .badge:last-child');
    if (badge) {
        const estado = estadoCurso(notaFinal, periodoActivo, hayAlgunaNota(curso));
        badge.textContent = estado.texto;
        badge.className = `badge ${estado.clase}`;
    }
    actualizarResumenPeriodo();
    refrescarBotonGuardarCurso(cuerpo, curso);

    const etiquetasCurso = Object.fromEntries(componentesVisibles(curso.evaluaciones).map((f) => [f.variable, f.label]));
    const contenedorAviso = cuerpo.querySelector('.aviso-formula-contenedor');
    if (contenedorAviso) contenedorAviso.innerHTML = htmlAvisoFormula(formula, etiquetasCurso);

    const caja = cuerpo.querySelector('.caja-necesito');
    if (!formula || !formula.formula_nota_final) {
        caja.innerHTML = periodoEstaAbierto(periodoActivo)
            ? `<p class="aviso-sin-formula">INTRALU todavía no publica la fórmula de este curso. En cuanto la publique y vuelvas a sincronizar, aparece acá el cálculo de "qué nota necesito".</p>`
            : `<p class="aviso-sin-formula">Este periodo ya cerró pero no se guardó la fórmula de este curso. Vuelve a sincronizar este periodo — si sigue igual, avísale a Harry.</p>`;
        return;
    }

    const necesito = calcularNecesito({
        formulaPP: formula.formula_practicas,
        formulaFinal: formula.formula_nota_final,
        valores,
        umbral: UMBRAL_APROBACION,
    });
    // Beta: en un curso SIN exámenes que aún no aprueba, la caja dice cuánto necesitas (un entero, hacia arriba)
    // en vez de mostrar solo un promedio con decimales que no se puede "sacar".
    const extra = modoBeta && necesito.tipo === 'completo' && !necesito.aprueba && !necesito.conES
        ? { analisis: analisisDeCurso(curso) } : null;
    caja.innerHTML = htmlCajaNecesito(necesito, etiquetasCurso, extra);
}

/* ---------- Caja "¿Qué nota necesito para aprobar?" ----------
   El cálculo vive en escenarios.js (módulo puro). Acá solo se pinta. */

function escaparHtml(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Los exámenes en la UNI se califican con ENTEROS, así que el mínimo
   siempre se sube al siguiente entero, nunca se baja: si hacen falta
   14.125, con un 14 la nota final queda en 9.9 (desaprobado, porque la
   UNI no redondea), así que la respuesta honesta es 15. */
function formatearMinimo(valor) {
    return String(Math.ceil(valor - 1e-9));
}

function etiquetaCorta(variable, etiquetas) {
    return ['EP', 'EF', 'ES'].includes(variable) ? variable : escaparHtml(etiquetas[variable] || variable);
}

function filaCaja(etiqueta, valor) {
    return `<div class="caja-necesito__fila"><span class="caja-necesito__etiqueta">${etiqueta}</span><span class="caja-necesito__valor">${valor}</span></div>`;
}

/* Mismos estados y textos que la caja de SIGA producción:
   - EP y EF vacíos → sugerencias "Si sacas EP = 08: EF mínimo = X" (las 3 primeras viables)
   - solo un examen pendiente → "Para aprobar necesitas en EF mínimo: X"
   - EP y EF rendidos: aprueba → "¡Ya aprobaste con X!" (sin obligar a dar el ES);
     no llega → "Nota actual" + "Con ES necesitas mínimo: Y"
   - con el ES ya rendido → "¡Aprobaste con X!" o "Curso desaprobado con X" */
function htmlCajaNecesito(r, etiquetas, extra = null) {
    const titulo = '<div class="caja-necesito__titulo">🎯 ¿QUÉ NOTA NECESITO PARA APROBAR?</div>';
    const nota = (x) => Number(x).toFixed(1);
    const alerta = (texto) => `<div class="caja-necesito__alerta">${texto}</div>`;
    let cuerpo = '';
    let pie = '';       // si se llena, reemplaza la línea "Lo que aún no tiene nota cuenta como 0"

    switch (r.tipo) {
        case 'hipotesis':
            cuerpo = r.filas.length
                ? r.filas.map((f) => filaCaja(
                    `Si sacas ${f.dado.variable} = ${String(f.dado.valor).padStart(2, '0')}:`,
                    `${r.incognita} mínimo = ${formatearMinimo(f.minimo)}`)).join('')
                : alerta('Necesitas mejorar tu Prom. PC para poder aprobar');
            break;

        case 'unico':
            if (r.estado === 'ok') cuerpo = filaCaja(`Para aprobar necesitas en ${r.incognita} mínimo:`, formatearMinimo(r.minimo));
            else if (r.estado === 'seguro') cuerpo = filaCaja(`¡Con cualquier nota en ${r.incognita} apruebas!`, '0+');
            else if (r.estado === 'imposible') cuerpo = alerta('Necesitarás el sustitutorio para aprobar');
            else cuerpo = '<p class="aviso-sin-formula">Aún faltan otros datos para calcularlo.</p>';
            break;

        case 'sustitutorio':
            cuerpo = `<div class="caja-necesito__aviso">⚠️ Nota actual: ${nota(r.notaFinal)} (desaprobado)</div>`;
            if (r.estado === 'ok') cuerpo += filaCaja('Con ES necesitas mínimo:', formatearMinimo(r.minimo));
            else if (r.estado === 'seguro') cuerpo += filaCaja('¡Con cualquier nota en ES apruebas!', '0+');
            else cuerpo += alerta('No es posible aprobar con sustitutorio');
            break;

        case 'completo':
            if (r.aprueba) {
                cuerpo = `<div class="caja-necesito__ok">✅ ¡${r.conES ? 'Aprobaste' : 'Ya aprobaste'} con ${nota(r.notaFinal)}!</div>`;
            } else if (r.conES) {
                cuerpo = `<div class="caja-necesito__mal">❌ Curso desaprobado con ${nota(r.notaFinal)}</div>`;
            } else if (extra && extra.analisis && ['examen', 'normal', 'casi', 'fuera'].includes(extra.analisis.tipo)) {
                const an = extra.analisis;
                const nombres = (r.supuestos || []).map((v) => etiquetaCorta(v, etiquetas));
                const lista = nombres.length <= 1 ? (nombres[0] || '') : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
                if (an.tipo === 'examen') {
                    cuerpo = filaCaja(`Para aprobar necesitas en ${etiquetaCorta(an.variable, etiquetas)} mínimo:`, String(an.necesita));
                    pie = `Tu promedio hoy es ${nota(r.notaFinal)}, contando ${lista} como 0.`;
                } else if (an.tipo === 'fuera') {
                    cuerpo = alerta(`Ni con 20 en ${lista} llegas a 10`);
                    pie = `Tu promedio hoy es ${nota(r.notaFinal)}, contándolas como 0.`;
                } else {
                    cuerpo = filaCaja('Con este mínimo en cada una apruebas:', String(an.necesita));
                    pie = `En ${lista}. Tu promedio hoy es ${nota(r.notaFinal)}, contándolas como 0.`;
                }
            } else {
                cuerpo = `<div class="caja-necesito__aviso">⚠️ Nota actual: ${nota(r.notaFinal)} (desaprobado)</div>`;
            }
            break;

        case 'faltan-datos':
            cuerpo = '<p class="aviso-sin-formula">Aún faltan otros datos para calcularlo.</p>';
            break;

        // Antes caía en el mismo texto que 'faltan-datos' y escondía el error
        // (así pasó con "En proceso..." en el 2026-2). Ahora se dice la verdad.
        case 'error':
            cuerpo = '<p class="aviso-sin-formula">No se pudo calcular con la fórmula de este curso. Vuelve a sincronizar; si sigue igual, avísale a Harry.</p>';
            break;

        default:
            return '';
    }

    // Se rotula lo que no tenía nota y hubo que contar: 10 si es una proyección,
    // 0 si el curso ya terminó (EP y EF rendidos).
    let supuestos = pie ? `<p class="caja-necesito__supuesto">${escaparHtml(pie)}</p>` : '';
    if (!pie && r.supuestos && r.supuestos.length) {
        const nombres = r.supuestos.map((v) => etiquetaCorta(v, etiquetas)).join(', ');
        supuestos = r.relleno === 0
            ? `<p class="caja-necesito__supuesto">Lo que aún no tiene nota cuenta como 0: ${nombres}.</p>`
            : `<p class="caja-necesito__supuesto">Asumiendo en ${r.relleno} tus notas pendientes: ${nombres}.</p>`;
    }

    return titulo + cuerpo + supuestos;
}