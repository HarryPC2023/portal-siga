// tools/tests/cv-tipos-resultado.test.mjs — Los 16 tipos de «Resultado» de Proyectos y las frases que arman para el CV.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPOS_RES, TIPO_RES, nuevaLinea, faltaDato, fraseDeLinea, textoDeTipos, limpiarTipos } from '../../js/cv-tipos-resultado.js';

const f = (t, ...v) => fraseDeLinea({ t, n: 2, v });

test('hay 16 tipos en 4 grupos, más «Otro resultado» aparte', () => {
    assert.deepEqual(GRUPOS_RES.map((g) => g.t.length), [4, 3, 5, 3, 1]);
    assert.equal(Object.keys(TIPO_RES).length, 16);
    assert.deepEqual(GRUPOS_RES[0].t.map((x) => x.n), ['Una propuesta o plan', 'Se identificaron hallazgos', 'Recibió una calificación', 'En funcionamiento']);
});
test('las frases solas no dependen del género del proyecto', () => {
    assert.equal(f('validado'), 'Se validó.');
    assert.equal(f('operativo'), 'Quedó en funcionamiento.');
    assert.equal(f('utilizado', '120 estudiantes.'), 'Se utilizó entre 120 estudiantes.');
    assert.equal(f('presentado', 'un jurado'), 'Se presentó ante un jurado.');
});
test('sin el dato obligatorio no pasa al CV', () => {
    for (const id of ['hallazgos', 'calificacion', 'mejora', 'ahorro', 'reconocimiento', 'otro']) {
        assert.ok(faltaDato(nuevaLinea(id)), id);
        assert.equal(fraseDeLinea(nuevaLinea(id)), '', id);
    }
});
test('frases de los que piden dato', () => {
    assert.equal(f('calificacion', '18'), 'Se obtuvo una calificación de 18.');
    assert.equal(f('calificacion', '18', 'Algoritmia'), 'Se obtuvo una calificación de 18 en Algoritmia.');
    assert.equal(f('mejora', 'el tiempo de atención', '20 minutos', '12 minutos'), 'Se logró una mejora en el tiempo de atención: de 20 minutos a 12 minutos.');
    assert.equal(f('mejora', 'el orden', '20', ''), 'Se logró una mejora en el orden.');
    assert.equal(f('ahorro', 'tiempo', '3 horas por semana'), 'Se generó un ahorro de tiempo: 3 horas por semana.');
    assert.equal(f('reconocimiento', 'primer puesto'), 'Se obtuvo un reconocimiento: primer puesto.');
    assert.equal(f('otro', 'quedó entre los diez mejores'), 'Quedó entre los diez mejores.');
});
test('las que no llevan detalle se juntan en una sola frase', () => {
    const l = ['pruebas', 'validado', 'utilizado'].map(nuevaLinea);
    assert.equal(textoDeTipos(l), 'Se realizaron pruebas, se validó y se utilizó.');
    assert.equal(textoDeTipos([...l, { t: 'calificacion', n: 2, v: ['18'] }, nuevaLinea('mejora')]), 'Se realizaron pruebas, se validó y se utilizó. Se obtuvo una calificación de 18.');
    assert.equal(textoDeTipos(undefined), '');
});
test('lo guardado con el formato anterior se conserva cuando significa lo mismo', () => {
    const l = limpiarTipos([{ t: 'calificacion', m: 0, v: ['18', 'Algoritmia'] }, { t: 'ahorro', m: 0, v: ['3 horas'] }, { t: 'operativo', m: 0, v: ['un sistema'] },
        { t: 'reconocimiento', m: 0, v: ['el primer puesto', 'la feria'] }, { t: 'ahorro' }, { t: 'no-existe' }, null]);
    assert.deepEqual(l.map((e) => e.v), [['18', 'Algoritmia'], ['', '3 horas'], [], ['el primer puesto en la feria']]);
    assert.deepEqual(limpiarTipos(l), l);
    assert.deepEqual(limpiarTipos(undefined), []);
});

test('las respuestas para tocar ya traen su conector y no se repite', () => {
    assert.equal(f('operativo', 'en línea'), 'Quedó en funcionamiento en línea.');
    assert.equal(f('operativo', 'un laboratorio'), 'Quedó en funcionamiento en un laboratorio.');
    assert.equal(f('validado', 'mediante pruebas'), 'Se validó mediante pruebas.');
    assert.equal(f('practica'), 'Se aplicó en la práctica.');
    assert.equal(f('practica', 'en una empresa'), 'Se aplicó en una empresa.');
    assert.equal(f('adoptado'), 'Se incorporó a una organización.');
    for (const x of Object.values(TIPO_RES)) for (const o of (x.campos[0].ops || [])) assert.ok(!/(^| )(\S+) \2 /.test(f(x.id, o)), f(x.id, o));
});
