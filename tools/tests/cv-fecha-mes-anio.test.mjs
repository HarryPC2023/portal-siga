// tools/tests/cv-fecha-mes-anio.test.mjs — Pruebas de las fechas con mes y año que comparten Experiencia y Proyectos.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { leerFecha, escribirFecha, MESES } from '../../js/cv-fecha-texto.js';

test('mes y año se leen y se escriben igual', () => {
    assert.deepEqual(leerFecha('marzo de 2025'), { m: '2', a: '2025', raw: '' });
    assert.equal(escribirFecha(leerFecha('marzo de 2025')), 'marzo de 2025');
    assert.equal(escribirFecha(leerFecha('Julio de 2025')), 'julio de 2025');
});
test('un año suelto se conserva sin mes', () => {
    assert.deepEqual(leerFecha('2023'), { m: '', a: '2023', raw: '' });
    assert.equal(escribirFecha(leerFecha('2023')), '2023');
});
test('formatos cortos y «setiembre» se convierten a mes y año', () => {
    assert.equal(escribirFecha(leerFecha('03/2025')), 'marzo de 2025');
    assert.equal(escribirFecha(leerFecha('Setiembre de 2024')), 'septiembre de 2024');
});
test('un texto antiguo que no es fecha no se pierde', () => {
    assert.deepEqual(leerFecha('verano 2025'), { m: '', a: '', raw: 'verano 2025' });
    assert.equal(escribirFecha(leerFecha('verano 2025')), 'verano 2025');
});
test('vacío queda vacío, y el mes sin año no se guarda', () => {
    assert.equal(escribirFecha(leerFecha('')), '');
    assert.equal(escribirFecha({ m: '2', a: '', raw: '' }), '');
});
test('hay doce meses', () => { assert.equal(MESES.length, 12); });
