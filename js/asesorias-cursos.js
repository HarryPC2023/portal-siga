// js/asesorias-cursos.js
//
// Catálogo de cursos de la sección Asesorías. Es la ÚNICA fuente de verdad
// de qué cursos aparecen y qué material tiene cada uno: la portada, la
// página de cada curso y (más adelante) el botcito leen de aquí.
//
// QUÉ CURSOS ENTRAN: solo los que Harry puede ofrecer con asesoría real
// (con su propio dominio o preparados junto con Claude en otro chat). No
// se listan todos los cursos de un ciclo: quien entra a un curso debe
// poder esperar que haya material, no que "algún día" lo haya.
//
// DE DÓNDE SALEN LOS DATOS: código, nombre, créditos y ciclo se verificaron
// contra el Avance Curricular de INTRALU de Harry (Ingeniería de Sistemas,
// malla 2018). Química II no está en ese plan; sus datos salen del plan de
// estudios oficial de Ingeniería Industrial (FB202, ciclo 2, 4 créditos) y
// por eso lleva su propia etiqueta de plan.
//
// Regla de crecimiento: un curso nuevo se agrega cuando Harry decide que
// puede ofrecerlo, y una carrera nueva solo cuando alguien la confirma
// (un alumno de esa carrera sincroniza su Avance Curricular, o se
// verifica con el plan de estudios oficial).
//
// ─── Cómo agregar material a un curso ───────────────────────────────
// 1) Busca el curso por su `codigo` y agrega un objeto en `recursos`.
// 2) `evaluacion`: una de EVALUACIONES ('PC1', 'PC2', 'EP', 'PC3', 'PC4',
//    'EF', 'ES') si el material es de esa evaluación; `null` si es un
//    material general del curso (monografía, teoría, guía).
// 3) `tipo`: 'web' (asesoría interactiva: carpeta con index.html). Las asesorías
//    nuevas SIEMPRE son web; 'pdf' sigue soportado por el visor pero ya no se usa.
// 4) `periodo`: ciclo en que se basa la asesoría ('2026-1'). Con él y la
//    `evaluacion` (o `carpeta`, si es material general) el catálogo calcula solo
//    la ruta:  assets/asesorias/<slug>/<periodo>/<evaluacion>/index.html
//    (minúsculas, sin tildes ni espacios; ej. assets/asesorias/dbd/2026-1/pc1/).
//    No escribas `src` salvo que el material viva en otra ruta.
//    Varias asesorías de una misma evaluación (PC1 de 2026-1 y de 2026-2) se
//    listan juntas, la más reciente primero. Crea un periodo nuevo solo cuando
//    el contenido cambia de verdad; la carpeta se crea al hacer la asesoría.
//    `id` debe ser único: '<evaluacion>-<curso>-<periodo>' (ej. 'pc1-dbd-2026-2').
// 5) `estado`: 'disponible' (por defecto) o 'preparacion' (ya se está
//    trabajando, aún no se publica).
// 6) `fecha`: NO la escribas, se calcula sola al desplegar: es el día en que
//    la carpeta de la asesoría entró al repositorio (ver scripts/fechas_de_
//    publicacion.py). Durante 14 días el curso y el recurso llevan la
//    etiqueta "Nuevo" y el botcito avisa una vez en cada navegador.
//    Solo si quieres forzarla: `fecha: null` (nunca "Nuevo") o
//    `fecha: 'AAAA-MM-DD'` (esa manda sobre la automática). Al probar en
//    local no hay fecha automática, porque solo se calcula en el despliegue.
// Con eso la tira de evaluaciones del curso se enciende sola; no hay
// que tocar HTML.

import { FECHAS } from './asesorias-fechas.js?v=1';

export const PLAN_DEFECTO = 'Sistemas · malla 2018';

// Orden oficial en que se muestran las evaluaciones de un curso.
export const EVALUACIONES = ['PC1', 'PC2', 'EP', 'PC3', 'PC4', 'EF', 'ES'];

export const NOMBRE_EVALUACION = {
    PC1: 'Práctica calificada 1',
    PC2: 'Práctica calificada 2',
    EP: 'Examen parcial',
    PC3: 'Práctica calificada 3',
    PC4: 'Práctica calificada 4',
    EF: 'Examen final',
    ES: 'Examen sustitutorio',
    PC5: 'Práctica calificada 5',
};

// Evaluaciones EXTRA que solo tienen algunos cursos. Se activan con `extras: ['PC5']` en el
// curso del catálogo y se ubican después de la PC4. Para sumar otra, agrégala aquí con su
// posición («despues») y su nombre en NOMBRE_EVALUACION.
export const EXTRAS = { PC5: { despues: 'PC4' } };

// Evaluaciones de UN curso, en orden: las comunes más sus extras (ej. Física II lleva PC5).
export function evaluacionesDe(curso) {
    const lista = [...EVALUACIONES];
    (curso && curso.extras || []).forEach((ex) => {
        const regla = EXTRAS[ex];
        if (!regla || lista.includes(ex)) return;
        lista.splice(lista.indexOf(regla.despues) + 1, 0, ex);
    });
    return lista;
}

// Monografía: es el material general del curso (no una evaluación, por eso no está en
// EVALUACIONES), pero se puede pedir con «Lo necesito» igual que ellas, con este código.
// Un curso la ofrece si tiene `monografia: true` en el catálogo o si ya publicó material general.
export const MONO = 'MONO';
export const NOMBRE_MONO = 'Monografía';

// Todo lo que se puede pedir con «Lo necesito», en el orden en que se muestra (primero el material del curso).
export const PEDIBLES = [MONO, ...EVALUACIONES.flatMap((e) => [e, ...Object.keys(EXTRAS).filter((x) => EXTRAS[x].despues === e)])];

export const CURSOS = [
    // ───────────── Ciclo 1 ─────────────
    {
        codigo: 'FB101', slug: 'geometria-analitica', nombre: 'Geometría Analítica', ciclo: 1, creditos: 3,
        recursos: [
            {
                id: 'pc1-geometria-2026-1',
                tipo: 'web',
                evaluacion: 'PC1',
                titulo: 'PC1 - Geometría Analítica',
                periodo: '2026-1',
            },
        ],
    },
    {
        codigo: 'BMA01', slug: 'calculo-diferencial', nombre: 'Cálculo Diferencial', ciclo: 1, creditos: 5,
        recursos: [
            {
                id: 'pc1-calculo-diferencial-2026-1',
                tipo: 'web',
                evaluacion: 'PC1',
                titulo: 'PC1 — Cálculo Diferencial',
                periodo: '2026-1',
            },
        ],
    },
    {
        codigo: 'BQU01', slug: 'quimica-i', nombre: 'Química I', ciclo: 1, creditos: 5,
        recursos: [
            {
                id: 'pc1-quimica-i-2026-1',
                tipo: 'web',
                evaluacion: 'PC1',
                titulo: 'PC1 — Química I',
                periodo: '2026-1',
            },
        ],
    },

    // ───────────── Ciclo 2 ─────────────
    { codigo: 'BMA02', slug: 'calculo-integral', nombre: 'Cálculo Integral', ciclo: 2, creditos: 5, recursos: [] },
    { codigo: 'BMA03', slug: 'algebra-lineal', nombre: 'Álgebra Lineal', ciclo: 2, creditos: 4, recursos: [] },
    { codigo: 'SI205', slug: 'algoritmia-estructura-datos', nombre: 'Algoritmia y Estructura de Datos', ciclo: 2, creditos: 3, recursos: [] },
    // Química II no es del plan de Sistemas: viene del plan de Ing. Industrial.
    { codigo: 'FB202', slug: 'quimica-ii', nombre: 'Química II', ciclo: 2, creditos: 4, plan: 'Ingeniería Industrial', recursos: [] },

    // ───────────── Ciclo 3 ─────────────
    { codigo: 'BFI01', slug: 'fisica-i', nombre: 'Física I', ciclo: 3, creditos: 5, extras: ['PC5'], recursos: [] },
    { codigo: 'FB305', slug: 'estadistica-probabilidades', nombre: 'Estadística y Probabilidades', ciclo: 3, creditos: 3, recursos: [] },

    // ───────────── Ciclo 4 ─────────────
    {
        codigo: 'FB401', slug: 'fisica-ii', nombre: 'Física II', ciclo: 4, creditos: 5, extras: ['PC5'],
        recursos: [
            {
                id: 'pc4-fisica-ii-2026-2',
                tipo: 'web',
                evaluacion: 'PC4',
                titulo: 'PC4 — Física II',
                periodo: '2026-2',
            },
        ],
    },
    { codigo: 'FB402', slug: 'calculo-numerico', nombre: 'Cálculo Numérico', ciclo: 4, creditos: 3, recursos: [] },
    { codigo: 'FB403', slug: 'ecuaciones-diferenciales', nombre: 'Ecuaciones Diferenciales', ciclo: 4, creditos: 5, recursos: [] },
    { codigo: 'FB405', slug: 'estadistica-aplicada', nombre: 'Estadística Aplicada', ciclo: 4, creditos: 3, recursos: [] },
    {
        codigo: 'SI405', slug: 'mcd', nombre: 'Modelado Conceptual de Datos', ciclo: 4, creditos: 3, monografia: true,
        recursos: [
            {
                id: 'pc3-mcd-2026-2',
                tipo: 'web',
                evaluacion: 'PC3',
                titulo: 'PC3 — Modelado Conceptual de Datos',
                periodo: '2026-2',
            },
            {
                id: 'es-mcd-2026-1',
                tipo: 'web',
                evaluacion: 'ES',
                titulo: 'ES — Modelado Conceptual de Datos',
                periodo: '2026-1',
            },
            {
                id: 'mono-mcd-2026-2',
                tipo: 'web',
                evaluacion: null,
                carpeta: 'mono',
                titulo: 'Monografía — Modelado Conceptual de Datos',
                periodo: '2026-2',
            },
        ],
    },

    // ───────────── Ciclo 5 ─────────────
    { codigo: 'SI501', slug: 'investigacion-operaciones-i', nombre: 'Investigación de Operaciones I', ciclo: 5, creditos: 3, recursos: [] },
    {
        codigo: 'SI505', slug: 'dbd', nombre: 'Diseño de Base de Datos', ciclo: 5, creditos: 3, monografia: true,
        recursos: [
            {
                id: 'pc1-dbd',
                tipo: 'web',
                evaluacion: 'PC1',
                titulo: 'PC1 - Diseño de Base de Datos',
                periodo: '2026-1',
            },
            {
                id: 'mono-dbd-2026-2',
                tipo: 'web',
                evaluacion: null,
                carpeta: 'mono',
                titulo: 'Monografía — Diseño de Base de Datos',
                periodo: '2026-2',
            },
        ],
    },

    // ───────────── Ciclo 6 ─────────────
    { codigo: 'SI601', slug: 'investigacion-operaciones-ii', nombre: 'Investigación de Operaciones II', ciclo: 6, creditos: 3, recursos: [] },
];

// ───────────── Utilidades (solo lectura del catálogo) ─────────────

export function cursoPorSlug(slug) {
    return CURSOS.find((c) => c.slug === slug) || null;
}

export function cursoPorCodigo(codigo) {
    const k = String(codigo || '').toUpperCase().replace(/[-\s]/g, '');
    return CURSOS.find((c) => c.codigo === k) || null;
}

// 'disponible' | 'preparacion' | 'falta' para una evaluación de un curso.
// También sirve para 'MONO' (la monografía): mira el material general del curso.
export function estadoEvaluacion(curso, evaluacion) {
    const rs = evaluacion === MONO
        ? curso.recursos.filter((r) => r.evaluacion === null)
        : curso.recursos.filter((r) => r.evaluacion === evaluacion);
    if (rs.some((r) => (r.estado || 'disponible') === 'disponible')) return 'disponible';
    if (rs.some((r) => r.estado === 'preparacion')) return 'preparacion';
    return 'falta';
}

// Materiales generales del curso (monografías, teoría, guías).
export function recursosGenerales(curso) {
    return curso.recursos.filter((r) => r.evaluacion === null);
}

// ¿El curso muestra la opción «Mono» (monografía)? Sí si está marcado `monografia: true`
// o si ya tiene material general publicado.
export function ofreceMono(curso) {
    return curso.monografia === true || recursosGenerales(curso).length > 0;
}

// Ruta de la asesoría web: se calcula con curso + periodo + evaluación (o
// `carpeta` en el material general). Un `src` explícito tiene prioridad.
export function rutaRecurso(curso, recurso) {
    if (recurso.src) return recurso.src;
    const sub = String(recurso.evaluacion || recurso.carpeta || '').toLowerCase();
    return `assets/asesorias/${curso.slug}/${recurso.periodo}/${sub}/index.html`;
}

// Recursos disponibles de una evaluación (o del material general si `evaluacion`
// es null), con el periodo más reciente primero. Sin periodo van al final.
export function recursosOrdenados(curso, evaluacion) {
    return curso.recursos
        .filter((r) => r.evaluacion === evaluacion && (r.estado || 'disponible') === 'disponible')
        .sort((a, b) => String(b.periodo || '').localeCompare(String(a.periodo || '')));
}

// ¿El curso ya tiene algo publicado?
export function tieneContenido(curso) {
    return curso.recursos.some((r) => (r.estado || 'disponible') === 'disponible');
}

// "Ciclo 4" — un solo ciclo por curso, el del plan indicado.
export function etiquetaCiclo(curso) {
    return `Ciclo ${curso.ciclo}`;
}

// Plan al que corresponden el ciclo y los créditos del curso.
export function planDelCurso(curso) {
    return curso.plan || PLAN_DEFECTO;
}

// Ciclos que realmente tienen cursos (para armar los filtros de la portada).
export function ciclosDisponibles() {
    return [...new Set(CURSOS.map((c) => c.ciclo))].sort((a, b) => a - b);
}

// ───────────── Novedades ("Nuevo") ─────────────

// Cuántos días un recurso publicado se considera nuevo.
export const NOVEDAD_DIAS = 5;

const MS_DIA = 24 * 60 * 60 * 1000;

// ¿Este recurso se publicó hace poco (y ya está disponible)?
export function esNuevo(recurso, hoy = new Date()) {
    if (!recurso || !recurso.fecha || (recurso.estado || 'disponible') !== 'disponible') return false;
    const publicado = new Date(`${recurso.fecha}T00:00:00`);
    if (Number.isNaN(publicado.getTime())) return false;
    const dias = Math.floor((hoy.getTime() - publicado.getTime()) / MS_DIA);
    return dias >= 0 && dias < NOVEDAD_DIAS;
}

export function cursoTieneNovedad(curso, hoy = new Date()) {
    return curso.recursos.some((r) => esNuevo(r, hoy));
}

// Todos los recursos nuevos, con su curso: [{ curso, recurso }].
export function recursosNuevos(hoy = new Date()) {
    const lista = [];
    CURSOS.forEach((curso) => curso.recursos.forEach((recurso) => { if (esNuevo(recurso, hoy)) lista.push({ curso, recurso }); }));
    return lista;
}

// ───────────── Fecha de publicación automática ─────────────
// Un recurso sin `fecha` toma la que calculó el despliegue para su carpeta.
//   sin `fecha`            -> automática
//   `fecha: null`          -> nunca se marca "Nuevo"
//   `fecha: 'AAAA-MM-DD'`  -> manda sobre la automática
function claveCarpeta(curso, recurso) {
    if (recurso.tipo !== 'web' || !recurso.periodo) return null;
    return rutaRecurso(curso, recurso)
        .replace(/^assets\/asesorias\//, '')
        .replace(/\/index\.html$/, '');
}

CURSOS.forEach((curso) => curso.recursos.forEach((r) => {
    if (r.fecha !== undefined) return;
    const clave = claveCarpeta(curso, r);
    r.fecha = (clave && FECHAS[clave]) || null;
}));

// ───────────── Otros cursos ─────────────
// Fichas sueltas de evaluaciones resueltas de cursos que todavía no tienen sección propia.
// Para añadir una: crea la asesoría en  assets/asesorias/otros/<slug-del-curso>/<periodo>/<evaluacion>/index.html
// y agrega aquí una línea, por ejemplo:
//   { curso: 'Ingeniería de Software', slug: 'ingenieria-de-software', evaluacion: 'EF', periodo: '2026-2', facultad: 'FIIS' },
// (`facultad` es opcional.) Si un curso junta varias evaluaciones y demanda, pásalo al catálogo (CURSOS).
export const OTROS_CURSOS = [];

export function rutaOtroCurso(o) {
    return `assets/asesorias/otros/${o.slug}/${o.periodo}/${String(o.evaluacion).toLowerCase()}/index.html`;
}

// ───────────── Revisión del catálogo ─────────────
// Solo avisa en la consola del navegador (F12); nunca rompe la página.
(function validarCatalogo() {
    const vistos = new Set();
    CURSOS.forEach((c) => c.recursos.forEach((r) => {
        if (vistos.has(r.id)) console.warn(`[Asesorías] id repetido: "${r.id}" (cada recurso necesita un id único)`);
        vistos.add(r.id);
        if (r.tipo === 'web' && !r.src && !(r.periodo && (r.evaluacion || r.carpeta))) {
            console.warn(`[Asesorías] "${r.id}": falta periodo (y evaluacion o carpeta) para calcular su ruta`);
        }
    }));
})();