// Pruebas de las sugerencias de nombres de programas.   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { sugerirNombre } from '../../js/cv-nombres.js';
import { revisarCV } from '../../js/cv-comprobaciones.js';

test('corrige una letra, mayúsculas, espacios y nombres dentro de una frase', () => {
    const casos = { 'Power BY': 'Power BI', Exel: 'Excel', 'Visual Studio Core': 'Visual Studio Code', github: 'GitHub', 'Power point': 'PowerPoint',
        'excel avanzado': 'Excel avanzado', 'Exel avanzado': 'Excel avanzado', 'solid works': 'SolidWorks', 'microsoft teams': 'Microsoft Teams',
        'adobe photoshop': 'Adobe Photoshop', promodel: 'ProModel', bisagi: 'Bizagi', 'intellij idea': 'IntelliJ IDEA', nodejs: 'Node.js' };
    for (const [de, a] of Object.entries(casos)) assert.equal(sugerirNombre(de), a, de);
});
test('no toca lo bien escrito ni lo que es otra cosa', () => {
    for (const x of ['Excel', 'Power BI', 'Canvas', 'Canvas LMS', 'Firma digital', 'Redes', 'R', 'C++', 'Programa propio de la empresa', ''])
        assert.equal(sugerirNombre(x), null, x);
});
test('Revisión sugiere en Habilidades y en las herramientas de un proyecto', () => {
    const r = revisarCV({
        habilidades: [{ id: 'h1', categoria: 'herramienta', nombre: 'Power BY' }],
        proyectos: [{ id: 'p1', nombre: 'Inventario', queHiciste: 'Hice el modelo.', herramientas: 'exel', herr: { sw: ['exel'], eq: [], me: [] } }],
    });
    const de = (id) => r.find((s) => s.id === id);
    assert.equal(de('habilidades').estado, 'detalle');
    assert.equal(de('habilidades').sugerencias[0].a, 'Power BI');
    assert.equal(de('proyectos').sugerencias[0].a, 'Excel');
});
test('«Está bien así» deja de sugerir ese texto, y solo ese', () => {
    const habilidades = [{ id: 'h1', categoria: 'herramienta', nombre: 'Power By' }];
    const sec = (ok, lis = habilidades) => revisarCV({ habilidades: lis, ajustes: { nombresOk: ok } }).find((s) => s.id === 'habilidades');
    assert.equal(sec(['Power By']).estado, 'ok');
    assert.equal(sec(['Power By'], [...habilidades, { id: 'h2', categoria: 'herramienta', nombre: 'Exel' }]).sugerencias.length, 1);
});
test('avisa de programas e idiomas puestos en otro grupo', () => {
    const hab = (id, nombre, extra = {}) => ({ id, nombre, categoria: 'tecnica', grupo: 'conocimientos', ...extra });
    const s = revisarCV({ habilidades: [hab('1', 'Power By'), hab('2', 'Inglés básico'), hab('3', 'Alemán'), hab('4', 'Modelado 3D'), hab('5', 'Gestión de proyectos'),
        hab('6', 'arena', { categoria: 'herramienta', grupo: 'equipos' })] }).find((x) => x.id === 'habilidades').sugerencias;
    assert.deepEqual(s.map((x) => [x.id, x.tipo, x.a, x.nivel]), [['1', 'mover', 'Power BI', ''], ['2', 'mover', 'Inglés', 'Básico'], ['3', 'aviso', 'Alemán', '']]);
});
test('si ya está en su grupo, lo dice', () => {
    const s = revisarCV({ habilidades: [{ id: '1', nombre: 'Excel', categoria: 'tecnica' }, { id: '2', nombre: 'Excel', categoria: 'herramienta', grupo: 'software' }] }).find((x) => x.id === 'habilidades').sugerencias;
    assert.equal(s.length, 1); assert.equal(s[0].repetida, true);
});
test('«Está bien así» no silencia un programa puesto en otro grupo', () => {
    const s = revisarCV({ habilidades: [{ id: '1', nombre: 'Power BI', categoria: 'tecnica' }], ajustes: { nombresOk: ['Power BI'] } }).find((x) => x.id === 'habilidades');
    assert.equal(s.sugerencias[0].tipo, 'mover');
});
