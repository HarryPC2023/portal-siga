// js/cv-pantalla-formacion.js — «Formación académica» con varios estudios, diseño «Sobre la hoja».
//
// Cada estudio es una hoja blanca con borde de color (según su situación) donde la persona escribe directamente sobre el texto que saldrá en el CV.
// Los ejemplos son solo texto gris de ayuda (placeholder): no se guardan nunca y desaparecen en cuanto se escribe.
// Todo es opcional. Se guarda en cv:formacion como { estudios: [...], ordenManual } (ver js/cv-estudios.js, que también convierte lo guardado antes).
// Los datos del perfil de SIGA se ofrecen solo como sugerencia («Usar estos datos»): nunca se copian solos.
import { supabase } from './auth-siga.js?v=9';
import { CLAVE_FORMACION } from './desarrollo-estado.js?v=5';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=15';
import { leerDatosSiga } from './desarrollo-siga.js?v=1';
import { $, $$, D, el, flushTodo, toast } from './cv-base.js?v=5';
import { resolverCarrera } from './cv-secciones.js?v=5';
import { botonBorrarPaso } from './cv-borrado.js?v=9';
import { estudiosDe, ordenarEstudios, estudioVacio, estudioConDatos, avisosEstudio, SITUACIONES, MERITOS, ROMANOS, MAX_ESTUDIOS_OTROS } from './cv-estudios.js?v=1';

const c = CLAVE_FORMACION;
const COLOR = { curso: '#00A86B', egresado: '#2F6BFF', bachiller: '#D97800', titulado: '#7A1CFF', '': '#00A99D' };
const AYUDA_SITUACION = { curso: 'Sigues estudiando.', egresado: 'Terminaste los cursos, aún sin grado.', bachiller: 'Ya tienes el grado de bachiller.', titulado: 'Ya tienes el título profesional.' };
// Ejemplos en gris que se rotan por estudio. Solo orientan: nada de esto se guarda.
const EJEMPLOS = [
    { programa: 'Ingeniería de Sistemas', institucion: 'Universidad Nacional de Ingeniería (UNI)' },
    { programa: 'Técnico en Diseño Gráfico', institucion: 'Instituto de Educación Superior Tecnológico' },
    { programa: 'Maestría en Gestión Pública', institucion: 'Escuela de Posgrado' },
];
// Las dos hojas de muestra que se ven con la pantalla vacía: todo es texto gris (placeholder), nada se guarda hasta que la persona escribe.
const MUESTRAS = [
    { programa: 'Administración de Empresas', institucion: 'Universidad Andina Santa Rosa', situacion: 'curso', ciclo: 'VII', ini: '2022', fin: 'Término previsto · 2026',
        f: { meritoNivel: 'quinto', meritoHasta: 'VI ciclo', promedio: '15.2', recon: 'Primer puesto en el concurso de casos empresariales de la facultad', reconAnio: '2025', cursos: 'Contabilidad de Costos, Finanzas Corporativas, Marketing Estratégico' },
        abiertas: ['merito', 'promedio', 'recon', 'cursos'] },
    { programa: 'Educación secundaria', institucion: 'Institución Educativa Santa María', situacion: '', ciclo: '', ini: '2016', fin: '2020',
        f: { recon: 'Primer puesto de la promoción', reconAnio: '2020' }, abiertas: ['recon'] },
];
// Ejemplos de inspiración (texto fijo, sin relación con los diseños de impresión): muestran qué tipo de estudios van en Formación académica.
const INSPIRACION = [   // los detalles se escriben tal como salen en el CV (ver lineasEstudio en js/cv-estudios.js)
    // Becas e intercambios REALES (verificados el 19 dic 2026: Pronabec, Fundación Carolina, Alianza del Pacífico, Erasmus+). Los estudiantes y centros de estudio son inventados.
    { tipo: 'Instituto técnico, ya titulado', programa: 'Técnico en Diseño Gráfico', linea: 'Instituto Tecnológico Horizonte · Titulado (2025)', periodo: '2022 – 2025',
        detalles: ['Décimo superior (al egresar)', 'Promedio ponderado final: 16.20', 'Beca: Beca 18 (Pronabec), Perú', 'Reconocimiento académico: Mejor portafolio (2025)', 'Cursos relevantes: Diseño editorial, Ilustración digital, Tipografía'] },
    { tipo: 'Posgrado en curso', programa: 'Maestría en Gestión Pública', linea: 'Escuela de Posgrado Iberia · En curso · II ciclo', periodo: '2025 – 2027 (previsto)',
        detalles: ['Tercio superior (hasta 2026-1)', 'Promedio ponderado acumulado: 17.10 (hasta 2026-1)', 'Beca: Beca de posgrado Fundación Carolina, España', 'Tesis o proyecto de grado (en desarrollo): Gobierno digital local'] },
    { tipo: 'Bachiller con beca', programa: 'Derecho', linea: 'Universidad del Pacífico Sur · Bachiller (2024)', periodo: '2018 – 2023',
        detalles: ['Quinto superior (al egresar)', 'Promedio ponderado final: 14.80', 'Beca: Beca Alianza del Pacífico (Pronabec), Chile', 'Cursos relevantes: Derecho Civil, Derecho Laboral, Oratoria'] },
    { tipo: 'Egresado con intercambio y tesis', programa: 'Administración de Empresas', linea: 'Universidad Nacional del Sur · Egresado', periodo: '2020 – 2025',
        detalles: ['Promedio ponderado final: 15.80', 'Intercambio: Erasmus+ (movilidad internacional de créditos), España', 'Reconocimiento académico: Mejor tesis de la promoción (2025)', 'Tesis o proyecto de grado (sustentada): Mejora del flujo de caja en pymes locales', 'Cursos relevantes: Finanzas, Costos, Marketing'] },
];
const FICHAS = [
    { k: 'merito', t: 'Posición de mérito', color: '#00A86B' },
    { k: 'promedio', t: 'Promedio ponderado', color: '#2F6BFF' },
    { k: 'recon', t: 'Reconocimiento académico', color: '#D97800' },
    { k: 'beca', t: 'Beca o intercambio', color: '#C026D3' },
    { k: 'tesis', t: 'Tesis o proyecto de grado', color: '#7A1CFF' },
    { k: 'cursos', t: 'Cursos relevantes', color: '#B8860B' },
    { k: 'otro', t: 'Otro detalle', color: '#0284C7' },
];
const CAMPOS_DE = {
    merito: ['meritoNivel', 'meritoHasta'], promedio: ['promedio', 'promedioHasta'], recon: ['recon', 'reconAnio'],
    beca: ['beca', 'becaTipo', 'beca2', 'beca2Tipo'], tesis: ['tesis', 'tesisEstado'], cursos: ['cursos'], otro: ['otros'],
};
const tieneFicha = (e, k) => (k === 'otro' ? e.otros.some((o) => o.titulo || o.texto) : CAMPOS_DE[k].some((x) => !!e[x]));
// Qué se deja escribir en cada tipo de campo: lo demás se descarta al teclear y se avisa (no se cuela texto donde va un número).
const REGLAS = {
    anio:    { quita: /\D/g, max: 4, ok: (v) => /^\d{4}$/.test(v), solo: 'Aquí van solo números: el año con 4 cifras (por ejemplo 2023).', mal: 'Escribe solo el año, con 4 cifras (por ejemplo 2023), sin el semestre. Si todavía estudias, elige «En curso» en Situación y deja el término vacío o con el año previsto.' },
    periodo: { quita: /[^\d-]/g, max: 6, ok: (v) => /^\d{4}(-\d)?$/.test(v), solo: 'Aquí van solo números: el periodo se escribe como 2026-1.', mal: 'Escríbelo con el año completo y el semestre, por ejemplo 2026-1 (no 26-1).' },
    nota:    { quita: /[^\d.,]/g, max: 5, ok: (v) => /^\d{1,2}([.,]\d{1,2})?$/.test(v) && parseFloat(v.replace(',', '.')) <= 20, solo: 'Aquí van solo números, por ejemplo 15.40.', mal: 'El promedio ponderado va de 0 a 20, por ejemplo 15.40.' },
};
const validoTipo = (tipo, v) => { const t = String(v).trim(); return !t || !REGLAS[tipo] || REGLAS[tipo].ok(t); };

export function pantallaFormacion(p, { alHub, alAbrir }) {
    const raiz = el('div', { class: 'dpp-pantalla dfh-pantalla' });
    // Copia de trabajo: lo guardado (con la migración de siempre) + lo que se va escribiendo.
    const leerGuardado = () => { const f = D.leerClave(c) || {}; return { estudios: estudiosDe(f), ordenManual: f.ordenManual === true }; };
    let S = leerGuardado();
    const crudo = () => JSON.stringify(D.leerClave(c) || {});
    let ultimoVisto = crudo();            // lo último guardado que esta pantalla ya conoce (lo leído o lo que ella misma escribió)
    const abiertas = new Map();           // id → Set de fichas abiertas sin contenido (solo pantalla)
    let temporizador = null;
    let sugerencia = null;                // datos del perfil de SIGA (solo si no se usaron)
    let sugerenciaUsada = false;
    let borradores = [];                  // hojas de muestra de la pantalla vacía; solo se guardan si la persona escribe algo en ellas

    const guardarYa = () => {
        clearTimeout(temporizador); temporizador = null;
        const conDatos = borradores.filter((b) => estudioConDatos(b) && !S.estudios.includes(b));
        if (conDatos.length) S.estudios = [...S.estudios, ...conDatos];
        const actual = D.leerClave(c) || {};
        const nuevo = { estudios: S.estudios, ordenManual: S.ordenManual };
        if (JSON.stringify({ estudios: actual.estudios, ordenManual: actual.ordenManual === true }) === JSON.stringify({ estudios: nuevo.estudios, ordenManual: nuevo.ordenManual })) return;
        D.guardarClave(c, nuevo);
        ultimoVisto = crudo();
        E.alRefrescar();
    };
    const guardarPronto = () => { clearTimeout(temporizador); temporizador = setTimeout(guardarYa, 350); };
    const pendiente = () => temporizador !== null;
    window.addEventListener('pagehide', guardarYa);

    const visibles = () => ordenarEstudios({ estudios: S.estudios, ordenManual: S.ordenManual });
    const porId = (id) => S.estudios.find((e) => e.id === id);
    const nuevoId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const abiertasDe = (id) => { if (!abiertas.has(id)) abiertas.set(id, new Set()); return abiertas.get(id); };

    // ───────────── piezas ─────────────
    // Fechas que no cuadran: el aviso sale bajo su fila y se marcan los campos implicados (se actualiza mientras se escribe).
    function pintarAvisos(art, e) {
        if (!art) return;
        const avisos = avisosEstudio(e);
        $$('[data-aviso]', art).forEach((caja) => {
            const msgs = avisos.filter((a) => a.grupo === caja.dataset.aviso).map((a) => a.msg);
            caja.hidden = !msgs.length;
            const texto = msgs.length ? '⚠ ' + msgs.join(' ') : '';
            if (caja.textContent !== texto) caja.textContent = texto;
        });
        const marcados = new Set(avisos.flatMap((a) => a.campos));
        $$('input[data-k]', art).forEach((i) => i.classList.toggle('dfh-cruce', marcados.has(i.dataset.k)));
    }
    const cajaAviso = (grupo) => el('div', { class: 'dfh-aviso-f', 'data-aviso': grupo, role: 'status', hidden: true });
    const entrada = (e, k, { ph = '', cls = '', maxlength, inputmode, aria, anio = false, tipo = anio ? 'anio' : '', mayus = false } = {}) => {
        const i = el('input', { type: 'text', class: 'dfh-in ' + cls, placeholder: ph, autocomplete: 'off', 'aria-label': aria || ph || k });
        if (maxlength) i.maxLength = maxlength;
        if (inputmode) i.setAttribute('inputmode', inputmode);
        const regla = REGLAS[tipo];
        i.value = e[k] || '';
        i.dataset.k = k;
        i.addEventListener('input', () => {
            if (regla) {
                let crudo = i.value;
                if (tipo === 'periodo') crudo = crudo.replace(/(?<=\d)[./\s](?=\d)/g, '-');         // «23.1», «23/1» o «23 1» → «23-1»
                const limpio = crudo.replace(regla.quita, '');
                if (limpio !== crudo) toast({ id: 'dfh-aviso', texto: regla.solo });             // se quitó algo que no era número
                i.value = limpio.slice(0, regla.max);
                if (tipo === 'periodo' && /^\d{2}-\d$/.test(i.value) && Number(i.value.slice(0, 2)) <= 60) {   // «23-1» → «2023-1» al instante
                    i.value = '20' + i.value;
                    toast({ id: 'dfh-aviso', texto: `Lo completé con el año entero: ${i.value}. Así todo tu CV queda con el mismo formato.` });
                }
            }
            e[k] = i.value;
            if (regla) i.classList.toggle('dfh-mal', !validoTipo(tipo, i.value));
            guardarPronto();
            pintarAvisos(i.closest('.dfh-hoja'), e);
        });
        i.addEventListener('blur', () => {
            if (mayus) {                                                              // nombres y títulos: sin espacios de más y con mayúscula inicial
                const huboEspacios = /\s{2,}/.test(i.value);
                const sin = i.value.replace(/\s{2,}/g, ' ').trim();
                const marca = /^[a-zñáéíóúü][A-Z]/.test(sin);                          // «iPhone», «eBay»: se respetan
                const ini = !marca && sin ? sin.charAt(0).toLocaleUpperCase('es') + sin.slice(1) : sin;
                if (ini !== i.value) { i.value = ini; e[k] = ini; if (huboEspacios) toast({ id: 'dfh-aviso', texto: 'Quité espacios de más.' }); }
            }
            if (tipo === 'anio' && /^\d{2}$/.test(i.value.trim()) && Number(i.value) <= 60) {          // «23» → «2023»
                i.value = '20' + i.value.trim(); e[k] = i.value; i.classList.remove('dfh-mal');
                toast({ id: 'dfh-aviso', texto: `Lo completé con el año entero: ${i.value}.` });
            }
            if (tipo === 'periodo' && /^\d{2}-\d$/.test(i.value.trim())) {          // «24-1» → «2024-1»: mismo formato en todo el CV
                i.value = '20' + i.value.trim(); e[k] = i.value; i.classList.remove('dfh-mal');
                toast({ id: 'dfh-aviso', texto: `Lo completé con el año entero: ${i.value}. Así todo tu CV queda con el mismo formato.` });
            }
            if (regla && !validoTipo(tipo, i.value)) toast({ id: 'dfh-aviso', texto: regla.mal });
            guardarYa();
            pintarAvisos(i.closest('.dfh-hoja'), e);
        });
        return i;
    };
    const selector = (e, k, opciones, { vacio = '', aria = '', alCambiar = null, gris = false } = {}) => {
        const s = el('select', { class: 'dfh-sel' + (!e[k] ? ' dfh-ph' : ''), 'aria-label': aria || k },
            el('option', { value: '', text: vacio }), ...Object.entries(opciones).map(([v, t]) => el('option', { value: v, text: t })));
        s.value = e[k] || '';
        s.addEventListener('change', () => { e[k] = s.value; s.classList.remove('dfh-ph'); guardarYa(); if (alCambiar) alCambiar(); });
        return s;
    };
    const roman = (e, ej) => selector(e, 'ciclo', Object.fromEntries(ROMANOS.map((r) => [r, r])), { vacio: ej && ej.ciclo ? ej.ciclo + ' ciclo' : 'Ciclo', aria: 'Ciclo actual', gris: !!(ej && ej.ciclo) });

    function detalle(e, f, quitar, ...contenido) {
        return el('div', { class: 'dfh-dl', style: `--k:${f.color}`, 'data-ficha': f.k },
            el('span', { class: 'dfh-dl-t', text: f.t }), ...contenido,
            el('button', { type: 'button', class: 'dfh-x', 'aria-label': `Quitar ${f.t}`, text: '×', onclick: () => { quitar(); guardarYa(); dibujar(); } }));
    }
    const limpiar = (e, k) => CAMPOS_DE[k].forEach((x) => { e[x] = x === 'otros' ? [] : ''; });

    function lineaDetalle(e, f, ej) {
        const cursando = e.situacion === 'curso' || (!e.situacion && !!(ej && ej.situacion === 'curso'));
        const X = (k, def) => (ej && ej.f && ej.f[k]) || def;
        const q = () => { limpiar(e, f.k); abiertasDe(e.id).delete(f.k); };
        if (f.k === 'merito') return detalle(e, f, q, selector(e, 'meritoNivel', MERITOS, { vacio: ej && ej.f && ej.f.meritoNivel ? MERITOS[ej.f.meritoNivel] : 'Elige…', aria: 'Posición de mérito', gris: !!(ej && ej.f && ej.f.meritoNivel) }),
            cursando ? entrada(e, 'meritoHasta', { ph: 'Hasta: ej. 2026-1', cls: 'dfh-medio', inputmode: 'numeric', tipo: 'periodo', aria: 'Hasta qué periodo' }) : null,
            el('small', { class: 'dfh-nota', text: cursando ? 'Es tu lugar según el ranking de promedio ponderado de tu promoción: tercio es el 33 % con mejor promedio, quinto el 20 % y décimo el 10 %. Ponlo solo si figura en tu constancia o en tu intranet; si no, no lo pongas. Escribe hasta qué periodo (por ejemplo 2026-1).' : 'Es tu lugar según el ranking de promedio ponderado de tu promoción: tercio es el 33 % con mejor promedio, quinto el 20 % y décimo el 10 %. Ponlo solo si figura en tu constancia o en tu intranet; si no, no lo pongas. Saldrá «(al egresar)».' }));
        if (f.k === 'promedio') return detalle(e, f, q, entrada(e, 'promedio', { ph: X('promedio', 'Ej.: 15.40'), cls: 'dfh-corto', inputmode: 'decimal', tipo: 'nota', aria: 'Promedio ponderado' }),
            cursando ? entrada(e, 'promedioHasta', { ph: 'Hasta: ej. 2026-1', cls: 'dfh-medio', inputmode: 'numeric', tipo: 'periodo', aria: 'Hasta qué periodo' }) : null,
            el('small', { class: 'dfh-nota', text: cursando ? 'Ponderado acumulado hasta el último periodo que ya cerraste (por ejemplo 2026-1).' : 'Tu promedio ponderado final.' }));
        if (f.k === 'recon') return detalle(e, f, q, entrada(e, 'recon', { mayus: true, ph: X('recon', 'Ej.: Primer puesto de la promoción'), cls: 'dfh-largo', aria: 'Reconocimiento académico' }),
            entrada(e, 'reconAnio', { ph: X('reconAnio', 'Año'), cls: 'dfh-anio', inputmode: 'numeric', tipo: 'anio', aria: 'Año del reconocimiento' }));
        if (f.k === 'beca') {
            // El ejemplo gris cambia según el tipo: primero el nombre y luego el país.
            const EJ = { beca: ['Ej.: Beca 18 (Pronabec), Perú', 'Ej.: Beca de posgrado Fundación Carolina, España'], intercambio: ['Ej.: Erasmus+ (movilidad de créditos), España', 'Ej.: Alianza del Pacífico, México'] };
            const fila = (kt, kx, n) => {
                const ejemplo = (tipo) => (EJ[tipo] || EJ.beca)[n];
                const caja = entrada(e, kx, { mayus: true, ph: ejemplo(e[kt]), cls: 'dfh-largo', aria: 'Beca o intercambio' });
                const tipo = selector(e, kt, { beca: 'Beca', intercambio: 'Intercambio' }, { vacio: 'Tipo', aria: 'Tipo', alCambiar: () => { caja.placeholder = ejemplo(e[kt]); } });
                return el('span', { class: 'dfh-fila' }, tipo, caja);
            };
            const dos = !!(e.beca2 || e.beca2Tipo || abiertasDe(e.id).has('beca2'));
            return detalle(e, f, q, fila('becaTipo', 'beca', 0),
                dos ? fila('beca2Tipo', 'beca2', 1)
                    : el('button', { type: 'button', class: 'dfh-link', text: '+ Añadir otra', onclick: () => { abiertasDe(e.id).add('beca2'); dibujar(); } }));
        }
        if (f.k === 'tesis') return detalle(e, f, q, entrada(e, 'tesis', { mayus: true, ph: 'Título de tu tesis o proyecto de grado', cls: 'dfh-largo', aria: 'Tesis o proyecto de grado' }),
            selector(e, 'tesisEstado', { desarrollo: 'En desarrollo', sustentada: 'Sustentada' }, { vacio: 'Estado', aria: 'Estado de la tesis' }));
        if (f.k === 'cursos') return detalle(e, f, q, entrada(e, 'cursos', { mayus: true, ph: X('cursos', 'Ej.: Estadística, Gestión de proyectos, Costos'), cls: 'dfh-largo', aria: 'Cursos relevantes' }),
            el('small', { class: 'dfh-nota', text: 'Solo cursos de tu carrera, separados por comas (3 o 4 se leen mejor). Un curso suelto va en Certificaciones.' }));
        // otro detalle: una fila por detalle
        const filas = e.otros.length ? e.otros : [{ titulo: '', texto: '' }];
        if (!e.otros.length) e.otros = filas;
        return detalle(e, f, q, ...filas.map((o, i) => el('span', { class: 'dfh-fila' },
            (() => { const t = el('input', { type: 'text', class: 'dfh-in dfh-medio', placeholder: 'Título, ej.: Delegado de aula', 'aria-label': 'Título del detalle' }); t.value = o.titulo; t.addEventListener('input', () => { o.titulo = t.value; guardarPronto(); }); t.addEventListener('blur', guardarYa); return t; })(),
            (() => { const x = el('input', { type: 'text', class: 'dfh-in dfh-largo', placeholder: 'Texto del detalle', 'aria-label': 'Texto del detalle' }); x.value = o.texto; x.addEventListener('input', () => { o.texto = x.value; guardarPronto(); }); x.addEventListener('blur', guardarYa); return x; })(),
            filas.length > 1 ? el('button', { type: 'button', class: 'dfh-x', 'aria-label': 'Quitar este detalle', text: '×', onclick: () => { e.otros.splice(i, 1); guardarYa(); dibujar(); } }) : null)));
    }

    function hoja(e, i, lista, muestra) {
        const ej = muestra || EJEMPLOS[i % EJEMPLOS.length];
        const cambioSituacion = () => { dibujar(); };
        const enAbiertas = abiertasDe(e.id);
        if (muestra && !enAbiertas._m) { muestra.abiertas.forEach((k) => enAbiertas.add(k)); enAbiertas._m = true; }
        const mostradas = FICHAS.filter((f) => tieneFicha(e, f.k) || enAbiertas.has(f.k));
        const faltan = FICHAS.filter((f) => !mostradas.includes(f));
        const confirmar = el('span', { class: 'dfh-conf', hidden: true },
            '¿Seguro? ', el('button', { type: 'button', class: 'dfh-link', text: 'Sí', onclick: () => { S.estudios = S.estudios.filter((x) => x.id !== e.id); guardarYa(); dibujar(); } }),
            el('button', { type: 'button', class: 'dfh-link', text: 'No', onclick: () => { confirmar.hidden = true; quitarBtn.hidden = false; } }));
        const quitarBtn = el('button', { type: 'button', class: 'dfh-link dfh-quitar', text: 'Quitar este estudio', onclick: () => {
            if (!estudioConDatos(e)) { S.estudios = S.estudios.filter((x) => x.id !== e.id); guardarYa(); dibujar(); return; }
            quitarBtn.hidden = true; confirmar.hidden = false;
        } });
        const mover = (d) => {
            const orden = lista.slice(); const j = i + d;
            if (j < 0 || j >= orden.length) return;
            [orden[i], orden[j]] = [orden[j], orden[i]];
            S.estudios = orden; S.ordenManual = true; guardarYa(); dibujar();
        };
        const sit = e.situacion || (muestra && !estudioConDatos(e) ? muestra.situacion : '');
        const extraSituacion = sit === 'curso' ? [roman(e, muestra && !e.situacion ? muestra : null)]
            : sit === 'bachiller' ? [entrada(e, 'obt', { ph: 'Año del grado', cls: 'dfh-anio', inputmode: 'numeric', tipo: 'anio', aria: 'Año del grado de bachiller' })]
                : sit === 'titulado' ? [entrada(e, 'obt', { ph: 'Año del título', cls: 'dfh-anio', inputmode: 'numeric', tipo: 'anio', aria: 'Año del título' }),
                    entrada(e, 'bach', { ph: 'Año de bachiller (opcional)', cls: 'dfh-medio', inputmode: 'numeric', tipo: 'anio', aria: 'Año de bachiller' })] : [];
        const art = el('article', { class: 'dfh-hoja', style: `--k:${COLOR[sit] || COLOR['']}`, 'data-id': e.id },
            el('div', { class: 'dfh-cab' },
                el('span', { class: 'dfh-izq' }, sit ? el('span', { class: 'dfh-pill', text: SITUACIONES[sit] }) : null, el('span', { class: 'dfh-flechas' },
                    el('button', { type: 'button', class: 'dfh-fl', 'aria-label': 'Subir este estudio', text: '↑', disabled: i === 0, onclick: () => mover(-1) }),
                    el('button', { type: 'button', class: 'dfh-fl', 'aria-label': 'Bajar este estudio', text: '↓', disabled: i === lista.length - 1, onclick: () => mover(1) }))),
                el('span', { class: 'dfh-der' }, quitarBtn, confirmar)),
            entrada(e, 'programa', { mayus: true, ph: muestra ? muestra.programa : `Programa o carrera · ${ej.programa}`, cls: 'dfh-programa', aria: 'Programa o carrera' }),
            el('div', { class: 'dfh-fila dfh-fila-inst' },
                (() => { const t = entrada(e, 'institucion', { mayus: true, ph: muestra ? muestra.institucion : `Institución · ${ej.institucion}`, cls: 'dfh-inst', aria: 'Institución' }); return t; })(),
                selector(e, 'situacion', SITUACIONES, { vacio: muestra && muestra.situacion ? SITUACIONES[muestra.situacion] : 'Situación (opcional)', aria: 'Situación', alCambiar: cambioSituacion, gris: !!(muestra && muestra.situacion) }), ...extraSituacion),
            sit ? el('small', { class: 'dfh-nota', text: AYUDA_SITUACION[sit] }) : null,
            el('div', { class: 'dfh-fila' },
                entrada(e, 'ini', { ph: muestra && muestra.ini ? muestra.ini : 'Año de inicio', cls: 'dfh-anio', inputmode: 'numeric', tipo: 'anio', aria: 'Año de inicio' }),
                el('span', { class: 'dfh-raya', 'aria-hidden': 'true', text: '–' }),
                entrada(e, 'fin', { ph: muestra && muestra.fin ? muestra.fin : (sit === 'curso' ? 'Término previsto' : 'Año de término'), cls: 'dfh-anio dfh-anio-fin', inputmode: 'numeric', tipo: 'anio', aria: sit === 'curso' ? 'Año de término previsto' : 'Año de término' })),
            cajaAviso('anios'),
            ...mostradas.flatMap((f) => [lineaDetalle(e, f, muestra), f.k === 'merito' || f.k === 'promedio' ? cajaAviso(f.k) : null]),
            faltan.length ? el('div', { class: 'dfh-chips' }, el('span', { class: 'dfh-chips-t', text: 'Añadir detalle:' }),
                ...faltan.map((f) => el('button', { type: 'button', class: 'dfh-chip', style: `--k:${f.color}`, text: '+ ' + f.t,
                    onclick: () => {
                        if (f.k === 'otro' && e.otros.length >= MAX_ESTUDIOS_OTROS) return;
                        enAbiertas.add(f.k);
                        if (f.k === 'otro' && !e.otros.length) e.otros = [{ titulo: '', texto: '' }];
                        dibujar();
                        const nodo = $(`[data-id="${e.id}"] [data-ficha="${f.k}"] input, [data-id="${e.id}"] [data-ficha="${f.k}"] select`, raiz); if (nodo) nodo.focus();
                    } }))) : null);
        pintarAvisos(art, e);
        return art;
    }

    // Tres ejemplos fijos al final: contenido distinto entre sí y ajeno a los diseños de impresión; solo inspiran, no se guardan.
    function inspiracion() {
        return el('section', { class: 'dfh-insp', 'aria-label': 'Ejemplos' },
            el('h3', { text: 'Ejemplos' }),
            el('p', { class: 'dfh-insp-sub', text: 'Así se ven estudios de distintos tipos. Son solo para que te hagas una idea: no se guardan y no cambian tu CV.' }),
            el('div', { class: 'dfh-insp-g' }, ...INSPIRACION.map((x, i) => el('article', { class: 'dfh-insp-c', style: `--k:${['#7A1CFF', '#00A86B', '#D97800', '#D6246E'][i % 4]}` },
                el('span', { class: 'dfh-insp-tipo', text: x.tipo }), el('strong', { text: x.programa }), el('span', { text: x.linea }), el('span', { text: x.periodo }),
                ...x.detalles.map((d) => el('span', { class: 'dfh-insp-d', text: d }))))));
    }

    // ───────────── pantalla ─────────────
    const cuerpo = el('div', { class: 'dfh-cuerpo', 'data-pinta': '' });
    function dibujar() {
        const foco = document.activeElement && cuerpo.contains(document.activeElement) ? document.activeElement : null;
        if (S.estudios.length) borradores = []; else if (!borradores.length) borradores = MUESTRAS.map(() => estudioVacio(nuevoId()));
        const lista = S.estudios.length ? visibles() : borradores;
        const base = S.estudios.length ? (S.ordenManual ? lista : S.estudios) : [];
        const hojas = lista.map((e, i) => hoja(S.estudios.length ? (porId(e.id) || e) : e, i, lista, S.estudios.length ? null : MUESTRAS[i]));
        const nuevo = el('button', { type: 'button', class: 'dfh-nuevo', text: '+ Añadir estudio', onclick: () => {
            const e = estudioVacio(nuevoId());
            S.estudios = [...base, e];
            guardarYa(); dibujar();
            const n = $(`[data-id="${e.id}"] .dfh-programa`, raiz); if (n) n.focus();
        } });
        const barra = lista.length > 1 ? el('div', { class: 'dfh-orden' },
            el('span', { text: S.ordenManual ? 'Orden manual: respetamos el orden que elegiste.' : 'Orden automático: en curso primero, luego del más reciente al más antiguo.' }),
            S.ordenManual ? el('button', { type: 'button', class: 'dfh-link', text: 'Volver al orden automático', onclick: () => { S.ordenManual = false; guardarYa(); dibujar(); } }) : null) : null;
        const sug = sugerencia && !sugerenciaUsada && !lista.some((e) => e.programa.toLowerCase() === sugerencia.carrera.toLowerCase()) ? el('div', { class: 'dfh-sug' },
            el('span', { text: 'Tu perfil de SIGA tiene datos: ' + [sugerencia.universidad, sugerencia.carrera, sugerencia.ingreso].filter(Boolean).join(' · ') }),
            el('button', { type: 'button', class: 'dfh-link', text: 'Usar estos datos', onclick: () => {
                sugerenciaUsada = true;
                const e = estudioVacio(nuevoId()); e.institucion = sugerencia.universidad; e.programa = sugerencia.carrera; e.ini = sugerencia.ingreso;
                S.estudios = [...base, e]; guardarYa(); dibujar();
            } })) : null;
        cuerpo.replaceChildren(...[sug, barra, ...hojas, nuevo, inspiracion()].filter(Boolean));
        if (foco && foco.dataset && foco.dataset.id) { /* el foco se pierde al repintar; las acciones enfocan lo que corresponde */ }
    }
    cuerpo._pintar = () => {
        // Llegó algo de otro dispositivo: se repinta solo si la persona no está escribiendo aquí.
        if (pendiente() || (document.activeElement && cuerpo.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName))) return;
        // Si lo guardado es lo mismo que ya conocíamos, no hay nada nuevo de fuera: jamás se pisa lo que está en pantalla.
        const ahora = crudo();
        if (ahora === ultimoVisto) return;
        ultimoVisto = ahora;
        const g = leerGuardado();
        if (JSON.stringify(g) !== JSON.stringify(S)) { S = g; dibujar(); }
    };

    // Sugerencia del perfil de SIGA (solo lectura; si el perfil está vacío no se muestra).
    leerDatosSiga(supabase, { resolverCarrera }).then((s) => {
        if (s && (s.carrera || s.ingreso)) { sugerencia = s; dibujar(); }
    }).catch(() => {});

    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === 'formacion') + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => { guardarYa(); alAbrir(sig.id); } }));
    nav.append(botonBorrarPaso(p, nav));

    raiz.append(
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => { guardarYa(); flushTodo(); alHub(); } }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: p.titulo }),
        el('p', { class: 'dpp-sub', text: p.porQue }),
        el('div', { class: 'dpp-listo', 'data-listo': '', hidden: true, role: 'status' }),
        el('p', { class: 'dfh-intro', text: 'Escribe directamente sobre la hoja. Cada estudio es independiente y todo es opcional; lo gris es solo un ejemplo y no se guarda.' }),
        cuerpo, nav);
    dibujar();
    return raiz;
}
