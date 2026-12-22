// tools/tests/cv-descripcion-proyecto.test.mjs — La descripción que arman las preguntas de «Tu proyecto».
import test from 'node:test';
import assert from 'node:assert/strict';
import { armaDescripcion, separarArticulo } from '../../js/cv-descripcion-proyecto.js';

test('solo: verbo, qué es, para quién y qué hace', () => {
    assert.equal(armaDescripcion({ verbo: 'Desarrollé', art: 'una', cosa: 'plataforma web', quien: 'estudiantes de la UNI', con: 'que', que: 'reúne notas y horarios' }, 'solo'),
        'Desarrollé una plataforma web para estudiantes de la UNI que reúne notas y horarios.');
});
test('no repite «para» ni el conector si la persona los escribió', () => {
    assert.equal(armaDescripcion({ art: 'un', cosa: 'taller', quien: 'para docentes', con: 'sobre', que: 'Sobre evaluación.', otro: 'Organicé' }, 'solo'),
        'Organicé un taller para docentes sobre evaluación.');
});
test('en equipo: primero el proyecto y después tu parte', () => {
    assert.equal(armaDescripcion({ verbo: 'Diseñé', art: 'un', cosa: 'plan de negocio', con: 'de', que: 'una cafetería', parte: 'Elaboré el estudio de mercado' }, 'equipo'),
        'Plan de negocio de una cafetería. En el equipo, elaboré el estudio de mercado.');
});
test('con solo el verbo todavía no hay descripción', () => {
    assert.equal(armaDescripcion({ verbo: 'Desarrollé' }, 'solo'), '');
    assert.equal(armaDescripcion(undefined, ''), '');
});
test('separar el artículo de lo que se escribe', () => {
    assert.deepEqual(separarArticulo('un manual'), { art: 'un', cosa: 'manual' });
    assert.deepEqual(separarArticulo('maqueta'), { art: '', cosa: 'maqueta' });
});
