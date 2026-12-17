// tools/tests/cv-comprobaciones.test.mjs — Pruebas de lo que señala la pantalla «Revisión» (sin pantalla).
// Cómo correrlas (desde la carpeta siga):   node --test
// «Hoy» se pasa como parámetro: HOY = 15 de diciembre de 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { revisarCV, ORDEN_REVISION, ETIQUETAS } from '../../js/cv-comprobaciones.js';

const HOY = new Date(2026, 11, 15);
const DATOS = { nombre: 'Ana Pérez', correo: 'ana@correo.com', telefono: '987654321' };
const FORM = { universidad: 'UNI', carrera: 'Ingeniería de Sistemas', ingreso: '2023', egreso: '2027' };
const cvBase = (extra = {}) => ({ datos: DATOS, formacion: FORM, ...extra });
const de = (cv, id) => revisarCV(cv, HOY).find((s) => s.id === id);
const exp = (extra = {}) => ({ puesto: 'Practicante', queHiciste: 'Apoyé en reportes.', desde: 'marzo de 2024', hasta: 'agosto de 2025', ...extra });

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
    assert.equal(de(cvBase({ perfil: { texto: 'Estudiante de sistemas.' } }), 'perfil').estado, 'ok');
    assert.equal(de(cvBase(), 'perfil').estado, 'opc');
});
test('un proyecto sin herramientas es un detalle; completo → sin observaciones', () => {
    const p = { nombre: 'Matrícula', queHiciste: 'Hice un sistema.', herramientas: '' };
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
