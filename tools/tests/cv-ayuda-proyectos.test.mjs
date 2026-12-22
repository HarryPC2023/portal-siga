// tools/tests/cv-ayuda-proyectos.test.mjs — Ayudas de Proyectos por área y texto «individual / en equipo» del CV.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { AYUDA_AREAS, AREA_POR_DEFECTO, VERBOS, CONECTORES, rotar } from '../../js/cv-ayuda-proyectos.js';
import { periodoProyecto, partesProyecto } from '../../js/cv-documento.js';

test('hay 10 áreas y cada una trae ideas de «¿Qué es?» y ejemplos', () => {
    const claves = Object.keys(AYUDA_AREAS);
    assert.equal(claves.length, 10);
    assert.ok(AYUDA_AREAS[AREA_POR_DEFECTO]);
    for (const k of claves) {
        const a = AYUDA_AREAS[k];
        assert.ok(a.n && a.cosas.length >= 6 && a.ej.length >= 4, k);
        for (const [art, nombre, con] of a.cosas) assert.ok(['un', 'una'].includes(art) && nombre && CONECTORES.includes(con), k + ' ' + nombre);
    }
    assert.equal(VERBOS.length, 6);
});
test('rotar da tandas distintas y no se sale de la lista', () => {
    const l = ['a', 'b', 'c', 'd', 'e', 'f'];
    assert.equal(rotar(l, 0, 4).length, 4);
    assert.notDeepEqual(rotar(l, 0, 4), rotar(l, 1, 4));
    assert.equal(rotar([], 3, 4).length, 0);
});
test('el CV imprime Individual, En equipo o Equipo de N', () => {
    const base = { desde: 'marzo de 2025', hasta: 'julio de 2025' };
    assert.match(periodoProyecto({ ...base, modalidad: 'solo' }), /Individual/);
    assert.match(periodoProyecto({ ...base, modalidad: 'equipo' }), /En equipo/);
    assert.match(periodoProyecto({ ...base, modalidad: 'equipo', personas: '4' }), /Equipo de 4/);
    assert.doesNotMatch(periodoProyecto({ ...base }), /individual|equipo/i);
});

test('el CV une descripción y resultados en un párrafo y deja el enlace aparte', () => {
    assert.deepEqual(partesProyecto({ queHiciste: 'Desarrollé una web', resultado: 'Se validó.', enlace: 'https://x.pe' }), { texto: 'Desarrollé una web. Se validó.', enlace: 'https://x.pe' });
    assert.deepEqual(partesProyecto({ queHiciste: 'Hice algo.', evidencia: 'https://x.pe/demo' }), { texto: 'Hice algo.', enlace: 'https://x.pe/demo' });
    assert.deepEqual(partesProyecto({ queHiciste: 'Hice algo.', evidencia: 'Obtuvo 18' }), { texto: 'Hice algo. Obtuvo 18.', enlace: '' });
    assert.deepEqual(partesProyecto({ queHiciste: '', resultado: '' }), { texto: '', enlace: '' });
});
