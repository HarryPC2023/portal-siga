// tools/tests/cv-comprobaciones.test.mjs — Pruebas de lo que señala la pantalla «Revisión» (sin pantalla).
// Cómo correrlas (desde la carpeta siga):   node --test
// «Hoy» se pasa como parámetro: HOY = 15 de diciembre de 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarNombrePropio } from '../../js/cv-datos.js';
import { tipoEntreParentesis } from '../../js/cv-documento.js';
import { revisarCV, ORDEN_REVISION, ETIQUETAS } from '../../js/cv-comprobaciones.js';

const HOY = new Date(2026, 11, 15);
const DATOS = { nombre: 'Ana Pérez', correo: 'ana@correo.com', telefono: '987654321' };
const FORM = { universidad: 'UNI', carrera: 'Ingeniería de Sistemas', ingreso: '2023', egreso: '2027' };
const PERFIL = 'Estudiante de Ingeniería de Sistemas en la UNI con experiencia en proyectos de bases de datos con SQL Server y desarrollo web con JavaScript. Busco prácticas en análisis de datos.';
const cvBase = (extra = {}) => ({ datos: DATOS, formacion: FORM, ...extra });
const de = (cv, id) => revisarCV(cv, HOY).find((s) => s.id === id);
const exp = (extra = {}) => ({ puesto: 'Practicante', queHiciste: 'Apoyé en los reportes semanales del área de ventas.', desde: 'marzo de 2024', hasta: 'agosto de 2025', ...extra });

test('devuelve las siete secciones en el orden de la pantalla', () => {
    assert.deepEqual(revisarCV({}, HOY).map((s) => s.id), ORDEN_REVISION);
    assert.equal(ORDEN_REVISION.length, 7);
});
test('los cuatro estados tienen su texto', () => {
    assert.equal(ETIQUETAS.falta, 'Falta información básica');
    assert.equal(ETIQUETAS.detalle, 'Hay detalles por revisar');
    assert.equal(ETIQUETAS.ok, 'Sin observaciones');
    assert.equal(ETIQUETAS.opc, 'Opcional');
});
test('un CV vacío: solo Datos y Formación faltan; lo demás es opcional', () => {
    const r = revisarCV({}, HOY), e = Object.fromEntries(r.map((s) => [s.id, s.estado]));
    assert.equal(e.datos, 'falta'); assert.equal(e.formacion, 'falta');
    for (const id of ['perfil', 'proyectos', 'experiencia', 'certificaciones', 'habilidades']) assert.equal(e[id], 'opc', id);
    assert.match(de({}, 'datos').mensajes[0], /nombre completo, tu correo y un teléfono/);
});
test('datos y formación completos → sin observaciones', () => {
    assert.equal(de(cvBase(), 'datos').estado, 'ok');
    assert.equal(de(cvBase(), 'formacion').estado, 'ok');
});
test('un correo con formato raro es un detalle, no una falta', () => {
    assert.equal(de(cvBase({ datos: { ...DATOS, correo: 'ana@' } }), 'datos').estado, 'detalle');
});
test('el egreso anterior al ingreso es un detalle de Formación', () => {
    assert.equal(de(cvBase({ formacion: { ...FORM, ingreso: '2025', egreso: '2024' } }), 'formacion').estado, 'detalle');
});
test('el perfil escrito → sin observaciones; vacío → opcional', () => {
    assert.equal(de(cvBase({ perfil: { texto: PERFIL } }), 'perfil').estado, 'ok');
    assert.equal(de(cvBase(), 'perfil').estado, 'opc');
});
test('un proyecto sin herramientas es un detalle; completo → sin observaciones', () => {
    const p = { nombre: 'Matrícula', queHiciste: 'Hice un sistema para registrar la matrícula del colegio.', herramientas: '' };
    const r = de(cvBase({ proyectos: [p] }), 'proyectos');
    assert.equal(r.estado, 'detalle'); assert.match(r.mensajes[0], /Matrícula.*herramientas/);
    assert.equal(de(cvBase({ proyectos: [{ ...p, herramientas: 'Python' }] }), 'proyectos').estado, 'ok');
});
test('una certificación sin institución o sin año es un detalle', () => {
    const r = de(cvBase({ certificaciones: [{ nombre: 'Curso de Excel', institucion: '', anio: '2024' }] }), 'certificaciones');
    assert.equal(r.estado, 'detalle'); assert.match(r.mensajes[0], /institución/);
    assert.equal(de(cvBase({ certificaciones: [{ nombre: 'Curso de Excel', institucion: 'Coursera', anio: '2024' }] }), 'certificaciones').estado, 'ok');
});
test('experiencia completa → sin observaciones', () => {
    assert.equal(de(cvBase({ experiencias: [exp()] }), 'experiencia').estado, 'ok');
});
test('una fecha con solo el año se avisa y no se inventa el mes', () => {
    const r = de(cvBase({ experiencias: [exp({ desde: '2024' })] }), 'experiencia');
    assert.equal(r.estado, 'detalle'); assert.match(r.mensajes[0], /solo el año/);
});
test('el fin antes del inicio es un detalle', () => {
    const r = de(cvBase({ experiencias: [exp({ desde: 'agosto de 2025', hasta: 'marzo de 2024' })] }), 'experiencia');
    assert.equal(r.estado, 'detalle'); assert.ok(r.mensajes.some((m) => /anterior a la de inicio/.test(m)));
});
test('una fecha de fin futura sin «Actualmente aquí» se avisa; con la marca no', () => {
    const futura = exp({ hasta: 'marzo de 2027' });
    assert.ok(de(cvBase({ experiencias: [futura] }), 'experiencia').mensajes.some((m) => /fecha futura/.test(m)));
    assert.equal(de(cvBase({ experiencias: [{ ...futura, hasta: '', sigue: true }] }), 'experiencia').estado, 'ok');
});
test('un puesto sin lo que hiciste es un detalle', () => {
    const r = de(cvBase({ experiencias: [exp({ queHiciste: '' })] }), 'experiencia');
    assert.equal(r.estado, 'detalle'); assert.match(r.mensajes[0], /no lo que hiciste/);
});
test('lo recomendable nunca impide «sin observaciones» en lo demás', () => {
    const r = revisarCV(cvBase({ habilidades: [{ nombre: 'Python', categoria: 'herramienta' }] }), HOY);
    assert.equal(r.find((s) => s.id === 'datos').estado, 'ok');
    assert.ok(!r.some((s) => s.estado === 'falta'));
});
test('datos raros no rompen nada', () => {
    assert.doesNotThrow(() => revisarCV({ proyectos: null, experiencias: 'x', certificaciones: [null], habilidades: undefined, datos: null }, HOY));
});

test('fechas que se contradicen se avisan; las que cuadran no', () => {
    const hoy = new Date(2026, 11, 25);
    const base = { programa: 'Sistemas', institucion: 'UNI', situacion: 'curso', ini: '2026', promedio: '12.7' };
    const ver = (e) => revisarCV({ formacion: { estudios: [e] } }, hoy).find((s) => s.id === 'formacion').mensajes.join(' ');
    assert.match(ver({ ...base, promedioHasta: '2023-2' }), /promedio llega hasta 2023-2/);
    assert.match(ver({ ...base, promedioHasta: '2028-1' }), /todavía no llega/);
    assert.match(ver({ ...base, ini: '2023', meritoNivel: 'quinto', meritoHasta: '2022-1' }), /mérito llega hasta 2022-1/);
    assert.doesNotMatch(ver({ ...base, ini: '2023', promedioHasta: '2026-1' }), /llega/);
    assert.match(ver({ ...base, situacion: 'titulado', ini: '2021', obt: '2019' }), /título \(2019\) es anterior/);
    assert.match(ver({ ...base, situacion: 'titulado', ini: '2018', obt: '2026', bach: '2027' }), /figura después del título/);
});

test('una certificación con año futuro se avisa; una pasada o «En curso» no', () => {
    const hoy = new Date(2026, 11, 25);
    const ver = (anio) => revisarCV({ certificaciones: [{ nombre: 'CCNA', institucion: 'Cisco', anio }] }, hoy).find((s) => s.id === 'certificaciones').mensajes.join(' ');
    assert.match(ver('2027'), /todavía no llega/);
    assert.doesNotMatch(ver('2022'), /todavía no llega/);
    assert.doesNotMatch(ver('En curso'), /todavía no llega/);
});

const textos = (cv, id) => (de(cv, id).sugerencias || []).map((x) => x.msg).join(' ');

test('perfil: corto, largo o solo frases genéricas se aconseja; uno concreto no', () => {
    const ver = (texto) => textos(cvBase({ perfil: { texto } }), 'perfil');
    assert.match(ver('Soy responsable y proactivo.'), /muy corto/);
    assert.match(ver(`${PERFIL} ${PERFIL} ${PERFIL}`), /es largo/);
    assert.match(ver('Soy una persona muy responsable, proactiva y puntual, con ganas de aprender y facilidad para trabajar en equipo y bajo presión, siempre comprometida.'), /casi cualquiera/);
    assert.equal(ver(PERFIL), '');
});
test('descripción de menos de 8 palabras se aconseja en Experiencia y Proyectos', () => {
    assert.match(textos(cvBase({ experiencias: [exp({ queHiciste: 'ayude' })] }), 'experiencia'), /muy breve/);
    assert.match(textos(cvBase({ proyectos: [{ nombre: 'Matrícula', queHiciste: 'Hice un sistema.', herramientas: 'Python' }] }), 'proyectos'), /muy breve/);
});
test('promedio: menor a 14 se aconseja omitir, salvo con mérito u otra escala', () => {
    const ver = (promedio, meritoNivel = '') => textos({ formacion: { estudios: [{ programa: 'Sistemas', institucion: 'UNI', promedio, meritoNivel }] } }, 'formacion');
    assert.match(ver('10.2'), /omitirlo/);
    assert.match(ver('13,9'), /omitirlo/);
    for (const p of ['14', '16.5', '3.6', '3.6/4']) assert.equal(ver(p), '', p);
    assert.equal(ver('13', 'quinto'), '');
});
test('nombre: con minúsculas se ofrece corregir; en mayúsculas iniciales o completas no', () => {
    const ver = (nombre) => (de(cvBase({ datos: { ...DATOS, nombre } }), 'datos').sugerencias || []).find((x) => x.tipo === 'nombre');
    assert.equal(ver('ana maría de la cruz').a, 'Ana María de la Cruz');
    assert.equal(ver('Ana pérez').a, 'Ana Pérez');
    for (const n of ['Ana Pérez', 'ANA PÉREZ', 'Juan de los Ríos']) assert.equal(ver(n), undefined, n);
});
test('dirección exacta en «Distrito» se aconseja; un distrito no', () => {
    const ver = (distrito) => textos(cvBase({ datos: { ...DATOS, distrito } }), 'datos');
    for (const d of ['Jr. Los Pinos 345, Rímac', 'Av. Perú 1200', 'Mz B Lote 4']) assert.match(ver(d), /dirección exacta/, d);
    for (const d of ['Rímac', 'San Martín de Porres', 'Villa El Salvador', 'La Victoria, Lima']) assert.equal(ver(d), '', d);
});
test('«Está bien así» quita el consejo y deja la sección sin observaciones', () => {
    const cv = cvBase({ perfil: { texto: 'Estudiante de sistemas.' } });
    const [x] = de(cv, 'perfil').sugerencias;
    assert.equal(de({ ...cv, ajustes: { nombresOk: [x.de] } }, 'perfil').estado, 'ok');
});

test('nombre y dirección exacta no se pueden dar por buenos', () => {
    const cv = cvBase({ datos: { ...DATOS, nombre: 'ana pérez', distrito: 'Av. Perú 1200' } });
    const claves = de(cv, 'datos').sugerencias.map((x) => x.de);
    assert.equal(de({ ...cv, ajustes: { nombresOk: claves } }, 'datos').sugerencias.length, 2);
});

test('nombre y distrito: al salir del campo quedan con iniciales en mayúscula', () => {
    const ver = (v) => normalizarNombrePropio(v)?.valor ?? v;
    assert.equal(ver('harry huanca méndez'), 'Harry Huanca Méndez');
    assert.equal(ver('  maría  de la cruz '), 'María de la Cruz');
    assert.equal(ver('san juan de lurigancho'), 'San Juan de Lurigancho');
    assert.equal(ver('villa el salvador'), 'Villa El Salvador');
    for (const v of ['HARRY HUANCA MÉNDEZ', 'Juan De la Cruz', '']) assert.equal(normalizarNombrePropio(v), null, v);
});

test('certificaciones: el tipo no se repite si el nombre ya lo dice', () => {
    assert.equal(tipoEntreParentesis('Scrum Fundamentals Certified', 'certificacion'), '');
    assert.equal(tipoEntreParentesis('Curso de Excel', 'curso'), '');
    assert.equal(tipoEntreParentesis('AWS Cloud Practitioner', 'certificacion'), ' (certificación)');
    assert.equal(tipoEntreParentesis('Programación en Python', 'programa'), ' (programa)');
});
