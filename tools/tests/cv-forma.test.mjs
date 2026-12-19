// tools/tests/cv-forma.test.mjs — Pruebas de las reglas de forma del texto del CV (sin pantalla).
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { limpiarEspacios, avisoForma, mismoNombre, sinTildes, firmaTexto } from '../../js/cv-forma.js';

test('limpiarEspacios junta espacios dobles y recorta los bordes de cada línea', () => {
    assert.equal(limpiarEspacios('Desarrollé  una app  para   inventarios.'), 'Desarrollé una app para inventarios.');
    assert.equal(limpiarEspacios('  hola  \n  mundo  '), 'hola\nmundo');
});
test('limpiarEspacios no toca los saltos de línea ni un texto ya limpio', () => {
    assert.equal(limpiarEspacios('uno\n\ndos'), 'uno\n\ndos');
    assert.equal(limpiarEspacios('Texto normal.'), 'Texto normal.');
    assert.equal(limpiarEspacios(null), '');
});
test('avisa cuando una descripción está toda en mayúsculas', () => {
    assert.equal(avisoForma('DESARROLLO DE UNA APLICACION MOVIL PARA INVENTARIOS').tipo, 'mayus');
    assert.equal(avisoForma('TODO BIEN HECHO EN LA EMPRESA DE LOGISTICA').tipo, 'mayus');
});
test('avisa cuando no hay ninguna mayúscula', () => {
    assert.equal(avisoForma('desarrollé una aplicación móvil para controlar inventarios').tipo, 'minus');
});
test('no avisa en textos normales, cortos ni con siglas', () => {
    assert.equal(avisoForma('Desarrollé una aplicación móvil para controlar inventarios.'), null);
    assert.equal(avisoForma('SQL UNI FIIS API'), null);
    assert.equal(avisoForma('Usé SQL y Python en reportes.'), null);
    assert.equal(avisoForma('Hola mundo'), null);
    assert.equal(avisoForma(''), null);
});
test('una sola palabra en mayúsculas dentro de una frase no avisa', () => {
    assert.equal(avisoForma('Coordiné el equipo de IMPORTANTES clientes del área comercial.'), null);
});
test('las palabras con números o símbolos no cuentan, pero el resto en mayúsculas sí avisa', () => {
    assert.equal(avisoForma('DESARROLLO EN C++ Y SQL2019 PARA ALMACENES').tipo, 'mayus');
    assert.equal(avisoForma('Migré datos a SQL2019 y C++ en el área de sistemas.'), null);
});
test('«Responsable de» y «Funciones:» solo avisan al inicio y si se pide', () => {
    assert.equal(avisoForma('Responsable de la atención al cliente.', { responsable: true }).tipo, 'resp');
    assert.equal(avisoForma('Funciones: atención al cliente.', { responsable: true }).tipo, 'resp');
    assert.equal(avisoForma('Responsable de la atención al cliente.'), null);
    assert.equal(avisoForma('Fui el responsable de la atención al cliente.', { responsable: true }), null);
});
test('mismoNombre ignora tildes y mayúsculas, pero Java no es JavaScript', () => {
    assert.ok(mismoNombre('Análisis de datos', 'analisis de DATOS '));
    assert.ok(mismoNombre('Python', 'python'));
    assert.ok(!mismoNombre('Java', 'JavaScript'));
    assert.ok(!mismoNombre('', ''));
    assert.equal(sinTildes('Ñandú Éxito'), 'nandu exito');
});
test('firmaTexto cambia si cambia el texto y no si es el mismo', () => {
    assert.equal(firmaTexto('abc'), firmaTexto('abc'));
    assert.notEqual(firmaTexto('abc'), firmaTexto('abd'));
});
