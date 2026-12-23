// tools/tests/cv-estudios.test.mjs — Pruebas de Formación académica con varios estudios (orden, periodos, situación, mérito, migración).
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { estudiosDe, ordenarEstudios, periodoEstudio, situacionEstudio, lineasEstudio, estudiosParaCV, subtituloEstudios, faltantesEstudios, hayEstudios, normalizar } from '../../js/cv-estudios.js';

const E = (x) => normalizar({ id: x.id || 'x', ...x });

test('lo guardado antes (un solo estudio) se convierte sin perder nada', () => {
    const [e] = estudiosDe({ universidad: 'UNI', carrera: 'Ingeniería de Sistemas', ingreso: '2023', egreso: '2028', tercio: true, tercioHasta: 'VI', promedio: '15', promedioHasta: '2026-2', cursos: ['A', 'B'], beca: 'Beca 18', becaTipo: 'beca', otros: [{ titulo: 'Delegado', texto: 'Aula' }] });
    assert.equal(e.programa, 'Ingeniería de Sistemas'); assert.equal(e.institucion, 'UNI'); assert.equal(e.situacion, 'curso');
    assert.equal(e.meritoNivel, 'tercio'); assert.equal(e.cursos, 'A, B'); assert.equal(e.otros[0].titulo, 'Delegado');
});
test('«Ya egresé» pasa a Egresado y un CV vacío no inventa estudios', () => {
    assert.equal(estudiosDe({ carrera: 'X', egresado: true })[0].situacion, 'egresado');
    assert.deepEqual(estudiosDe({}), []); assert.equal(hayEstudios({ universidad: '', cursos: [] }), false);
});
test('periodos: solo años, raya con espacios y «Actualidad» solo En curso', () => {
    const A = 2026;
    assert.equal(periodoEstudio(E({ situacion: 'curso', ini: '2023' }), A), '2023 – Actualidad');
    assert.equal(periodoEstudio(E({ situacion: 'curso', ini: '2023', fin: '2027' }), A), '2023 – 2027 (previsto)');
    assert.equal(periodoEstudio(E({ situacion: 'egresado', ini: '2018', fin: '2023' }), A), '2018 – 2023');
    assert.equal(periodoEstudio(E({ ini: '2023', fin: '2026' }), A), '2023 – 2026');
    assert.equal(periodoEstudio(E({ ini: '2023' }), A), 'Desde 2023');
    assert.equal(periodoEstudio(E({ fin: '2026' }), A), '2026');
});
test('situación: ciclo, bachiller y titulado; sin situación no sale nada', () => {
    assert.equal(situacionEstudio(E({ situacion: 'curso', ciclo: 'VII' })), 'En curso · VII ciclo');
    assert.equal(situacionEstudio(E({ situacion: 'bachiller', obt: '2025' })), 'Bachiller (2025)');
    assert.equal(situacionEstudio(E({ situacion: 'titulado', obt: '2026', bach: '2025' })), 'Titulado (2026) · Bachiller (2025)');
    assert.equal(situacionEstudio(E({})), '');
});
test('mérito y promedio cambian según la situación', () => {
    assert.deepEqual(lineasEstudio(E({ situacion: 'curso', meritoNivel: 'tercio', meritoHasta: 'VI ciclo', promedio: '15' })), ['Tercio superior (hasta VI ciclo)', 'Promedio ponderado acumulado: 15']);
    assert.deepEqual(lineasEstudio(E({ situacion: 'egresado', meritoNivel: 'quinto', promedio: '16' })), ['Quinto superior (al egresar)', 'Promedio ponderado final: 16']);
    assert.deepEqual(lineasEstudio(E({ recon: 'Primer puesto', reconAnio: '2024', cursos: 'a, b' })), ['Reconocimiento académico: Primer puesto (2024)', 'Cursos relevantes: a, b']);
});
test('orden automático: en curso primero, luego por año de término; empates por registro', () => {
    const f = { estudios: [E({ id: 'a', situacion: 'egresado', fin: '2018' }), E({ id: 'b', situacion: 'curso', ini: '2022' }), E({ id: 'c', situacion: 'titulado', obt: '2021' }), E({ id: 'd', situacion: 'curso', ini: '2025' }), E({ id: 'e', situacion: 'egresado', fin: '2018' })] };
    assert.deepEqual(ordenarEstudios(f).map((x) => x.id), ['d', 'b', 'c', 'a', 'e']);
    assert.deepEqual(ordenarEstudios({ ...f, ordenManual: true }).map((x) => x.id), ['a', 'b', 'c', 'd', 'e']);
});
test('lo que se imprime: programa, institución · situación, periodo y subtítulo', () => {
    const f = { estudios: [E({ programa: 'Ingeniería de Sistemas', institucion: 'UNI', situacion: 'curso', ciclo: 'VII', ini: '2023' })] };
    const [x] = estudiosParaCV(f, 2026);
    assert.equal(x.linea2, 'UNI · En curso · VII ciclo'); assert.equal(x.periodo, '2023 – Actualidad');
    assert.equal(subtituloEstudios(f), 'Estudiante de Ingeniería de Sistemas');
});
test('Revisión: pide institución y programa, nunca la situación', () => {
    assert.deepEqual(faltantesEstudios({ estudios: [E({ programa: 'X' })] }), ['tu institución']);
    assert.deepEqual(faltantesEstudios({ estudios: [E({ programa: 'X', institucion: 'Y' })] }), []);
});
test('frase bajo el nombre: el título obtenido pesa más que un posgrado en curso', () => {
    const titulo = E({ id: 'a', programa: 'Ingeniería de Sistemas', situacion: 'titulado', obt: '2020' });
    const maestria = E({ id: 'b', programa: 'Maestría en Gestión de Proyectos', situacion: 'curso', ini: '2025' });
    assert.equal(subtituloEstudios({ estudios: [titulo, maestria] }), 'Titulado en Ingeniería de Sistemas');
    assert.equal(subtituloEstudios({ estudios: [maestria, titulo], ordenManual: true }), 'Estudiante de Maestría en Gestión de Proyectos');
    const carrera = E({ id: 'c', programa: 'Ingeniería Industrial', situacion: 'curso', ini: '2023' });
    assert.equal(subtituloEstudios({ estudios: [titulo, carrera] }), 'Estudiante de Ingeniería Industrial');
});
