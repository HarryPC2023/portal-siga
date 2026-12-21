// tools/tests/cv-tipos-resultado.test.mjs — Los 16 tipos de «Resultado» de Proyectos y las frases que arman para el CV.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPOS_RES, TIPO_RES, nuevaLinea, fraseDeLinea, textoDeTipos, limpiarTipos, huecosDe } from '../../js/cv-tipos-resultado.js';

test('hay 16 tipos en 4 grupos, más «Otro resultado» aparte', () => {
    const [g1, g2, g3, g4, g5] = GRUPOS_RES;
    assert.deepEqual([g1.t.length, g2.t.length, g3.t.length, g4.t.length, g5.t.length], [4, 3, 4, 4, 1]);
    assert.equal(Object.keys(TIPO_RES).length, 16);
    assert.deepEqual(g1.t.map((x) => x.n), ['Se elaboró una propuesta', 'Se identificaron hallazgos', 'Recibió una calificación', 'Quedó operativo']);
    assert.equal(g2.n, 'Cómo se comprobó');
    assert.ok(!g2.t.some((x) => x.id === 'presentado'));      // presentar no comprueba calidad: va en «Alcance y reconocimiento»
    assert.equal(g4.n, 'Alcance y reconocimiento');
});
test('cada tipo es el inicio de su frase y su ejemplo coincide con lo que arma', () => {
    for (const T of Object.values(TIPO_RES)) {
        if (T.id === 'otro') continue;
        const modos = T.modos || [T];
        modos.forEach((M, m) => {
            const v = M.f.filter((x) => typeof x !== 'string').map(() => 'x');
            const frase = fraseDeLinea({ t: T.id, m, v });
            assert.ok(frase.startsWith(M.f[0].trim()), T.id + ' ' + m);
            assert.ok(M.ej.startsWith(M.f[0].trim()), T.id + ' ejemplo');
            assert.ok(/[.!?]$/.test(M.ej), T.id + ' termina en punto');
        });
    }
});
test('una línea con algún hueco vacío no pasa al CV', () => {
    assert.equal(fraseDeLinea(nuevaLinea('calificacion')), '');
    assert.equal(fraseDeLinea({ t: 'calificacion', m: 0, v: ['18', '  '] }), '');
    assert.equal(fraseDeLinea({ t: 'calificacion', m: 0, v: ['18', 'Algoritmia'] }), 'Recibió una calificación de 18 en Algoritmia.');
});
test('frases de los tipos nombrados por Harry', () => {
    assert.equal(fraseDeLinea({ t: 'hallazgos', m: 0, v: ['los factores del grupo'] }), 'Se identificaron hallazgos sobre los factores del grupo.');
    assert.equal(fraseDeLinea({ t: 'operativo', m: 0, v: ['un sistema de asistencia'] }), 'Quedó operativo un sistema de asistencia.');
    assert.equal(fraseDeLinea({ t: 'ahorro', m: 0, v: ['3 horas por semana'] }), 'Generó un ahorro de 3 horas por semana.');
    assert.equal(fraseDeLinea({ t: 'presentado', m: 0, v: ['un jurado'] }), 'Fue presentado ante un jurado.');
    assert.equal(fraseDeLinea({ t: 'reconocimiento', m: 0, v: ['el primer puesto', 'la feria'] }), 'Recibió el primer puesto en la feria.');
});
test('«Logró una mejora» con cifras y sin cifras', () => {
    assert.equal(huecosDe(TIPO_RES.mejora, 0), 3);
    assert.equal(huecosDe(TIPO_RES.mejora, 1), 1);
    assert.equal(fraseDeLinea({ t: 'mejora', m: 0, v: ['el tiempo de atención', '20 minutos', '12 minutos'] }), 'Logró una mejora en el tiempo de atención: de 20 minutos a 12 minutos.');
    assert.equal(fraseDeLinea({ t: 'mejora', m: 1, v: ['se observó mayor participación'] }), 'Logró una mejora: se observó mayor participación.');
    assert.equal(fraseDeLinea({ t: 'mejora', m: 0, v: ['el tiempo', '20', ''] }), '');
});
test('el punto final no se duplica y «Otro resultado» empieza con mayúscula', () => {
    assert.equal(fraseDeLinea({ t: 'utilizado', m: 0, v: ['120 estudiantes.'] }), 'Fue utilizado por 120 estudiantes.');
    assert.equal(fraseDeLinea({ t: 'otro', m: 0, v: ['quedó entre los diez mejores del ciclo'] }), 'Quedó entre los diez mejores del ciclo.');
});
test('varias líneas se unen en el orden elegido y se saltan las incompletas', () => {
    const lista = [
        { t: 'calificacion', m: 0, v: ['18', 'Algoritmia'] },
        { t: 'presentado', m: 0, v: [] },
        { t: 'validado', m: 0, v: ['el docente del curso'] },
    ];
    assert.equal(textoDeTipos(lista), 'Recibió una calificación de 18 en Algoritmia. Fue validado por el docente del curso.');
    assert.equal(textoDeTipos([]), '');
    assert.equal(textoDeTipos(undefined), '');
});
test('limpiarTipos quita tipos desconocidos y repetidos, y arregla modo y huecos', () => {
    const l = limpiarTipos([{ t: 'ahorro', m: 5, v: [3, null] }, { t: 'ahorro', m: 0, v: [] }, { t: 'no-existe' }, null, { t: 'mejora', m: 1, v: 'mal' }]);
    assert.deepEqual(l, [{ t: 'ahorro', m: 0, v: ['3', ''] }, { t: 'mejora', m: 1, v: [] }]);
    assert.deepEqual(limpiarTipos(undefined), []);
});
test('las notas de honestidad están en lo que afirma algo real', () => {
    ['utilizado', 'practica', 'operativo', 'adoptado', 'mejora'].forEach((id) => assert.ok(TIPO_RES[id].nota, id));
    assert.ok(/Fue utilizado/.test(TIPO_RES.adoptado.nota));
    assert.ok(/Se elaboró una propuesta/.test(TIPO_RES.operativo.nota));
});
