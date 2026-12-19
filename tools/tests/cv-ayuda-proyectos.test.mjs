// tools/tests/cv-ayuda-proyectos.test.mjs — Ayudas de Proyectos por área y texto «individual / en equipo» del CV.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { AYUDA_AREAS, AREA_POR_DEFECTO, RES_INI, CIERRES, rotar } from '../../js/cv-ayuda-proyectos.js';
import { periodoProyecto } from '../../js/cv-documento.js';

test('hay 10 áreas y cada una trae frases, ejemplos y verbos con ideas', () => {
    const claves = Object.keys(AYUDA_AREAS);
    assert.equal(claves.length, 10);
    assert.ok(AYUDA_AREAS[AREA_POR_DEFECTO]);
    for (const k of claves) {
        const a = AYUDA_AREAS[k];
        assert.ok(a.n && a.ini.length >= 4 && a.ej.length >= 4, k);
        const verbos = Object.keys(a.v);
        assert.ok(verbos.length >= 6, k);
        for (const v of verbos) {
            assert.ok(a.v[v].length >= 3, k + ' ' + v);
            a.v[v].forEach((x) => assert.ok(x.endsWith('…'), k + ' ' + v + ': ' + x));
        }
    }
});
test('el resultado ofrece calidad, no cantidad de usuarios', () => {
    assert.ok(RES_INI.length >= 4);
    RES_INI.forEach((x) => assert.ok(!/lo usan/i.test(x)));
    assert.equal(CIERRES.length, 3);
});
test('rotar da tandas distintas y no se sale de la lista', () => {
    const l = ['a', 'b', 'c', 'd', 'e', 'f'];
    assert.equal(rotar(l, 0, 4).length, 4);
    assert.notDeepEqual(rotar(l, 0, 4), rotar(l, 1, 4));
    assert.equal(rotar([], 3, 4).length, 0);
});
test('el CV imprime individual, en equipo o equipo de N', () => {
    const base = { desde: 'marzo de 2025', hasta: 'julio de 2025' };
    assert.match(periodoProyecto({ ...base, modalidad: 'solo' }), /individual/);
    assert.match(periodoProyecto({ ...base, modalidad: 'equipo' }), /en equipo/);
    assert.match(periodoProyecto({ ...base, modalidad: 'equipo', personas: '4' }), /equipo de 4/);
    assert.doesNotMatch(periodoProyecto({ ...base }), /individual|equipo/);
});
