// js/cv-estudios.js — Formación académica con VARIOS estudios: modelo, migración, orden automático y texto que sale en el CV.
//
// Archivo PURO (sin pantalla): se puede probar solo (tools/tests/cv-estudios.test.mjs). La pantalla (cv-pantalla-formacion.js) y los tres diseños
// (cv-disenos.js) leen de aquí, así lo que se ve al escribir es lo que se imprime.
//
// Se guarda en la clave de siempre (cv:formacion): { estudios: [ {…} ], ordenManual: true|false }.
// Cada estudio es independiente y todos sus campos son opcionales:
//   id, programa, institucion, situacion ('' | 'curso' | 'egresado' | 'bachiller' | 'titulado'), ciclo (número romano), ini, fin, obt (año del grado/título), bach (año de bachiller, solo titulado),
//   meritoNivel ('tercio'|'quinto'|'decimo'), meritoHasta, promedio, promedioHasta, recon, reconAnio, becaTipo ('beca'|'intercambio'), beca, beca2Tipo, beca2,
//   tesis, tesisEstado ('desarrollo'|'sustentada'), cursos (texto separado por comas), otros: [{titulo, texto}]
// Lo guardado antes de este rediseño (un solo estudio con universidad, carrera, ingreso, egreso…) se convierte solo, sin pérdida, al leerlo.

const t = (v) => (typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : ''));
const esAnio = (v) => /^\d{4}$/.test(t(v));
const num = (v) => (esAnio(v) ? Number(t(v)) : 0);

export const SITUACIONES = {
    curso: 'En curso', egresado: 'Egresado', bachiller: 'Bachiller', titulado: 'Titulado',
};
export const MERITOS = { tercio: 'Tercio superior', quinto: 'Quinto superior', decimo: 'Décimo superior' };
export const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const MAX_ESTUDIOS_OTROS = 6;

// ───────────── migración ─────────────
// Devuelve la lista de estudios guardada o, si todavía es el formato de un solo estudio, ese estudio convertido (id estable «e1»).
export function estudiosDe(f) {
    const g = f && typeof f === 'object' ? f : {};
    if (Array.isArray(g.estudios)) return g.estudios.filter((e) => e && typeof e === 'object').map(normalizar);
    const hay = ['universidad', 'carrera', 'ingreso', 'egreso', 'promedio', 'beca', 'beca2', 'tesis'].some((k) => t(g[k]))
        || g.egresado === true || g.tercio === true || (Array.isArray(g.cursos) && g.cursos.length) || (Array.isArray(g.otros) && g.otros.some((o) => o && (t(o.titulo) || t(o.texto))));
    if (!hay) return [];
    return [normalizar({
        id: 'e1',
        programa: t(g.carrera), institucion: t(g.universidad),
        situacion: g.egresado === true ? 'egresado' : 'curso',
        ini: t(g.ingreso), fin: t(g.egreso),
        meritoNivel: g.tercio === true ? 'tercio' : '', meritoHasta: t(g.tercioHasta),
        promedio: t(g.promedio), promedioHasta: t(g.promedioHasta),
        becaTipo: t(g.becaTipo), beca: t(g.beca), beca2Tipo: t(g.beca2Tipo), beca2: t(g.beca2),
        tesis: t(g.tesis), tesisEstado: t(g.tesisEstado),
        cursos: Array.isArray(g.cursos) ? g.cursos.map(t).filter(Boolean).join(', ') : t(g.cursos),
        otros: Array.isArray(g.otros) ? g.otros : [],
    })];
}

const TEXTOS = ['programa', 'institucion', 'ciclo', 'ini', 'fin', 'obt', 'bach', 'meritoHasta', 'promedio', 'promedioHasta', 'recon', 'reconAnio', 'beca', 'beca2', 'tesis', 'cursos'];
export function normalizar(e) {
    const r = { id: t(e.id) || ('e' + Math.random().toString(36).slice(2, 8)) };
    TEXTOS.forEach((k) => { r[k] = t(e[k]); });
    r.situacion = SITUACIONES[e.situacion] ? e.situacion : '';
    r.meritoNivel = MERITOS[e.meritoNivel] ? e.meritoNivel : '';
    r.becaTipo = ['beca', 'intercambio'].includes(e.becaTipo) ? e.becaTipo : '';
    r.beca2Tipo = ['beca', 'intercambio'].includes(e.beca2Tipo) ? e.beca2Tipo : '';
    r.tesisEstado = ['desarrollo', 'sustentada'].includes(e.tesisEstado) ? e.tesisEstado : '';
    r.otros = (Array.isArray(e.otros) ? e.otros : []).slice(0, MAX_ESTUDIOS_OTROS).map((o) => ({ titulo: t(o && o.titulo), texto: t(o && o.texto) }));
    return r;
}

export const estudioVacio = (id) => normalizar({ id });

// ¿Hay algo escrito en este estudio? (un estudio vacío no sale en el CV ni cuenta como registrado)
export function estudioConDatos(e) {
    return TEXTOS.some((k) => t(e[k])) || !!e.meritoNivel || (e.otros || []).some((o) => t(o.titulo) || t(o.texto));
}

// ───────────── orden ─────────────
// Automático: en curso primero (el que empezó más tarde, antes); luego los demás por año de término (o de grado) del más reciente al más antiguo.
// Empates: se respeta el orden en que se registraron. Con orden manual se respeta la lista tal como la dejó la persona.
export function ordenarEstudios(f) {
    const lista = estudiosDe(f);
    if (f && f.ordenManual === true) return lista;
    const clave = (e) => (e.situacion === 'curso' ? { g: 0, y: num(e.ini) } : { g: 1, y: num(e.obt) || num(e.fin) || num(e.ini) });
    return lista.map((e, i) => ({ e, i, c: clave(e) }))
        .sort((a, b) => a.c.g - b.c.g || b.c.y - a.c.y || a.i - b.i)
        .map((x) => x.e);
}

// ───────────── texto que sale en el CV ─────────────
// Periodo: solo años, con raya «–» entre espacios.
//   En curso: «2023 – Actualidad» · «2023 – 2027 (previsto)» · «2027 (previsto)»
//   Otra situación o sin ella: «2018 – 2023» · «Desde 2023» · «2026»
export function periodoEstudio(e, anio = new Date().getFullYear()) {
    const ini = t(e.ini), fin = t(e.fin);
    if (e.situacion === 'curso') {
        const futuro = esAnio(fin) && Number(fin) >= anio;
        if (ini && fin) return `${ini} – ${fin}${futuro ? ' (previsto)' : ''}`;
        if (ini) return `${ini} – Actualidad`;
        return fin ? `${fin}${futuro ? ' (previsto)' : ''}` : '';
    }
    if (ini && fin) return `${ini} – ${fin}`;
    if (ini) return `Desde ${ini}`;
    return fin;
}

// «En curso · VII ciclo», «Egresado», «Bachiller (2025)», «Titulado (2026) · Bachiller (2025)». Sin situación: nada.
export function situacionEstudio(e) {
    if (!e.situacion) return '';
    const con = (nombre, a) => (a ? `${nombre} (${a})` : nombre);
    if (e.situacion === 'curso') return e.ciclo ? `En curso · ${t(e.ciclo)} ciclo` : 'En curso';
    if (e.situacion === 'bachiller') return con('Bachiller', t(e.obt));
    if (e.situacion === 'titulado') return [con('Titulado', t(e.obt)), t(e.bach) ? `Bachiller (${t(e.bach)})` : ''].filter(Boolean).join(' · ');
    return 'Egresado';
}

// Líneas de detalle, en este orden: mérito, promedio, reconocimiento, beca o intercambio, tesis, cursos relevantes, otros.
export function lineasEstudio(e) {
    const terminado = ['egresado', 'bachiller', 'titulado'].includes(e.situacion);
    const enCurso = e.situacion === 'curso';
    const lista = [];
    if (e.meritoNivel) lista.push(`${MERITOS[e.meritoNivel]}${terminado ? ' (al egresar)' : enCurso && t(e.meritoHasta) ? ` (hasta ${t(e.meritoHasta)})` : ''}`);
    if (t(e.promedio)) {
        const que = terminado ? 'final' : enCurso ? 'acumulado' : '';
        const hasta = enCurso && t(e.promedioHasta) ? ` (hasta ${t(e.promedioHasta)})` : '';
        const prom = `Promedio ponderado${que ? ' ' + que : ''}: ${t(e.promedio)}${hasta}`;
        // Mérito y promedio son datos cortos: van en una misma línea para no gastar hoja.
        if (e.meritoNivel) lista[0] += ` · ${prom}`; else lista.push(prom);
    }
    if (t(e.recon)) lista.push(`Reconocimiento académico: ${t(e.recon)}${t(e.reconAnio) ? ` (${t(e.reconAnio)})` : ''}`);
    const TIPO = { beca: 'Beca', intercambio: 'Intercambio' };
    [[e.beca, e.becaTipo], [e.beca2, e.beca2Tipo]].forEach(([x, tipo]) => { if (t(x)) lista.push(`${TIPO[tipo] || 'Beca o intercambio'}: ${t(x)}`); });
    if (t(e.tesis)) lista.push(`Tesis o proyecto de grado${e.tesisEstado === 'desarrollo' ? ' (en desarrollo)' : e.tesisEstado === 'sustentada' ? ' (sustentada)' : ''}: ${t(e.tesis)}`);
    const cursos = t(e.cursos).split(',').map(t).filter(Boolean).slice(0, 5);
    if (cursos.length) lista.push(`Cursos relevantes: ${cursos.join(', ')}`);
    (e.otros || []).forEach((o) => { const ti = t(o.titulo), tx = t(o.texto); if (ti || tx) lista.push(ti && tx ? `${ti}: ${tx}` : (ti || tx)); });
    return lista;
}

// Lo que reciben los tres diseños: una entrada por estudio, ya en el orden de impresión.
//   { programa, institucion, linea2 «Institución · Situación · ciclo», periodo, detalles[] }
export function estudiosParaCV(f, anio = new Date().getFullYear()) {
    return ordenarEstudios(f).filter(estudioConDatos).map((e) => ({
        programa: t(e.programa), institucion: t(e.institucion), situacion: situacionEstudio(e),
        linea2: [t(e.institucion), situacionEstudio(e)].filter(Boolean).join(' · '),
        periodo: periodoEstudio(e, anio), detalles: lineasEstudio(e),
    }));
}

// Frase bajo el nombre: «Estudiante de Ingeniería de Sistemas». Sale del estudio que se imprime primero y tiene programa.
// Excepción: si ese estudio es un posgrado en curso, pesa más el título (o el bachiller) ya obtenido. Con orden manual manda la persona.
const POSGRADO = /maestr|doctorad|m[aá]ster|posgrado|postgrado|diplomad|segunda especialidad|\bMBA\b/i;
export function subtituloEstudios(f) {
    const lista = ordenarEstudios(f).filter((x) => t(x.programa));
    let e = lista[0];
    if (!e) return '';
    if (!(f && f.ordenManual === true) && e.situacion === 'curso' && POSGRADO.test(e.programa)) {
        e = lista.find((x) => x.situacion === 'titulado') || lista.find((x) => x.situacion === 'bachiller') || e;
    }
    const p = t(e.programa);
    return { curso: `Estudiante de ${p}`, egresado: `Egresado de ${p}`, bachiller: `Bachiller en ${p}`, titulado: `Titulado en ${p}` }[e.situacion] || p;
}

// ───────────── comprobaciones ─────────────
// Faltantes para Revisión: cada estudio con algo escrito debe tener institución y programa. Nunca se avisa por la situación vacía.
export function faltantesEstudios(f) {
    const falta = [];
    estudiosDe(f).filter(estudioConDatos).forEach((e) => {
        if (!t(e.institucion)) falta.push('tu institución');
        if (!t(e.programa)) falta.push('tu programa o carrera');
    });
    return [...new Set(falta)];
}
// Fechas de UN estudio que no pueden ser ciertas a la vez. Solo avisa: no impide guardar ni imprimir.
// Cada aviso: { grupo: 'anios' | 'merito' | 'promedio' (dónde se muestra), campos: [los que se marcan], msg }.
export function avisosEstudio(e, anio = new Date().getFullYear()) {
    const r = [];
    const aviso = (grupo, campos, msg) => r.push({ grupo, campos, msg });
    const ini = num(e.ini), fin = num(e.fin);
    if (ini && fin && fin < ini) aviso('anios', ['ini', 'fin'], 'El año de término es anterior al de inicio.');
    const grado = e.situacion === 'bachiller' || e.situacion === 'titulado';
    const obt = grado ? num(e.obt) : 0, bach = e.situacion === 'titulado' ? num(e.bach) : 0;
    const nombre = e.situacion === 'titulado' ? 'título' : 'grado';
    if (ini && obt && obt < ini) aviso('anios', ['ini', 'obt'], `El año del ${nombre} (${obt}) es anterior al de inicio (${ini}).`);
    if (ini && bach && bach < ini) aviso('anios', ['ini', 'bach'], `El año de bachiller (${bach}) es anterior al de inicio (${ini}).`);
    if (obt && bach && bach > obt) aviso('anios', ['bach', 'obt'], `El bachiller (${bach}) figura después del título (${obt}).`);
    // «Hasta qué periodo» solo se imprime con el estudio en curso; en las demás situaciones no se revisa.
    if (e.situacion === 'curso') {
        [['merito', !!e.meritoNivel, 'meritoHasta', 'mérito'], ['promedio', !!t(e.promedio), 'promedioHasta', 'promedio']].forEach(([grupo, hay, campo, que]) => {
            const m = t(e[campo]).match(/^(\d{4})(-\d)?$/);
            if (!hay || !m) return;
            const a = Number(m[1]);
            if (ini && a < ini) aviso(grupo, [campo, 'ini'], `El ${que} llega hasta ${m[0]}, pero este estudio empezó en ${ini}.`);
            else if (a > anio) aviso(grupo, [campo], `El periodo del ${que} (${m[0]}) todavía no llega.`);
        });
    }
    return r;
}
export function incoherenciasEstudios(f, anio = new Date().getFullYear()) {
    return estudiosDe(f).flatMap((e) => avisosEstudio(e, anio).map((a) =>
        (t(e.programa) ? `En «${t(e.programa)}», ${a.msg.charAt(0).toLowerCase()}${a.msg.slice(1)}` : a.msg)));
}
export const hayEstudios = (f) => estudiosDe(f).some(estudioConDatos);
