// tools/tests/entrevista-simula-nucleo.test.mjs — Pruebas de la lógica de Simula (sin pantalla ni Supabase).
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { disponibles, listaAprende, armarGrupo, armarSesionDeGrupo, armarSesion, TAM_GRUPO, TAM_SESION } from '../../js/entrevista-simula-nucleo.js';

// Azar repetible (mulberry32), para que una prueba falle siempre igual y no «a veces».
const semilla = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const generales = Array.from({ length: 15 }, (_, i) => ({ id: `g${i + 1}`, tipo: 'general', categoria: ['presentacion', 'motivacion', 'propuesta-de-valor', 'autoconocimiento', 'proyeccion-y-cierre'][i % 5], orden: i + 1 }));
const tecnicas = Array.from({ length: 8 }, (_, i) => ({ id: `t${i + 1}`, tipo: 'tecnica', capa: 'familia', familia: 'informatica', carreras: [], categoria: 'tecnica', orden: i + 1 }));
const otraTecnica = { id: 't-otra', tipo: 'tecnica', capa: 'familia', familia: 'salud', carreras: [], categoria: 'tecnica', orden: 1 };
const preguntas = [...generales, ...tecnicas, otraTecnica];
const catalogo = { familias: [{ id: 'informatica', nombre: 'Informática' }, { id: 'salud', nombre: 'Salud' }], carreras: [] };
const area = { familia: 'informatica', carrera: '' };

// Registro de práctica en memoria: lo mismo que devuelve datos.leerPractica(id).
function nuevoRegistro() {
    const m = new Map(); let reloj = 1000;
    const base = { contadorPracticas: 0, ultimaPractica: 0, quieroRepasarla: false };
    return {
        reg: (id) => m.get(id) || base,
        practicar: (id) => { const r = m.get(id) || base; m.set(id, { ...r, contadorPracticas: r.contadorPracticas + 1, ultimaPractica: reloj++ }); },
        marcar: (id) => { const r = m.get(id) || base; m.set(id, { ...r, quieroRepasarla: true }); },
    };
}

test('la primera ronda y la primera sesión no traen repasos', () => {
    const d = disponibles(preguntas, area, catalogo);
    const { reg } = nuevoRegistro();
    const g = armarGrupo(d, reg, { azar: semilla(1) });
    assert.equal(g.length, TAM_GRUPO);
    assert.ok(g.every((x) => !x.repaso));
    const s = armarSesionDeGrupo(g, { azar: semilla(2) });
    assert.equal(s.length, TAM_SESION);
    assert.equal(new Set(s.map((p) => p.id)).size, TAM_SESION, 'sin repetidas dentro de la sesión');
});

test('Sorpréndeme: desde la sesión 2 entra UNA de repaso y no se repite nada hasta que se acaban las nuevas', () => {
    const d = disponibles(preguntas, area, catalogo);   // 15 generales + 8 técnicas de tu área = 23
    assert.equal(d.generales.length + d.tecnicas.length, 23);
    const { reg, practicar } = nuevoRegistro();
    const nuevasVistas = new Set();
    const resumen = [];
    for (let k = 0; k < 6; k++) {
        const g = armarGrupo(d, reg, { azar: semilla(10 + k) });
        const s = armarSesionDeGrupo(g, { azar: semilla(50 + k) });
        const repasos = s.filter((p) => reg(p.id).contadorPracticas > 0);
        const nuevas = s.filter((p) => reg(p.id).contadorPracticas === 0);
        nuevas.forEach((p) => { assert.ok(!nuevasVistas.has(p.id), `${p.id} no debería repetirse como nueva`); nuevasVistas.add(p.id); });
        resumen.push([nuevas.length, repasos.length]);
        s.forEach((p) => practicar(p.id));
    }
    assert.deepEqual(resumen, [[5, 0], [4, 1], [4, 1], [4, 1], [4, 1], [2, 3]]);
});

test('el repaso prefiere las marcadas «Quiero repasarla» y luego la practicada hace más tiempo', () => {
    const d = disponibles(preguntas, area, catalogo);
    const r = nuevoRegistro();
    ['g1', 'g2', 'g3'].forEach((id) => r.practicar(id));   // g1 la más antigua
    r.marcar('g3');
    const g = armarGrupo(d, r.reg, { azar: semilla(3) });
    const repaso = g.filter((x) => x.repaso);
    assert.equal(repaso.length, 1);
    assert.equal(repaso[0].pregunta.id, 'g3', 'la marcada va primero');
    const r2 = nuevoRegistro();
    ['g1', 'g2', 'g3'].forEach((id) => r2.practicar(id));
    const g2 = armarGrupo(d, r2.reg, { azar: semilla(3) });
    assert.equal(g2.find((x) => x.repaso).pregunta.id, 'g1', 'sin marcas, la más antigua');
});

test('«Ver otras 8» recorre todas las preguntas antes de repetir alguna', () => {
    const d = disponibles(preguntas, area, catalogo);
    const { reg } = nuevoRegistro();
    const vistas = new Set();
    const rondas = [];
    for (let k = 0; k < 3; k++) {
        const g = armarGrupo(d, reg, { vistas, azar: semilla(100 + k) });
        rondas.push(g.map((x) => x.pregunta.id));
        g.forEach((x) => vistas.add(x.pregunta.id));
    }
    assert.equal(new Set(rondas.flat()).size, 23, 'tres rondas cubren las 23');
    assert.equal(new Set([...rondas[0], ...rondas[1]]).size, 16, 'las dos primeras rondas no se repiten entre sí');
    rondas.forEach((r) => assert.equal(r.length, TAM_GRUPO));
});

test('con pocas preguntas no se inventan ni se repiten', () => {
    const d = { generales: generales.slice(0, 3), tecnicas: [] };
    const { reg } = nuevoRegistro();
    const g = armarGrupo(d, reg, { azar: semilla(7) });
    assert.equal(g.length, 3);
    assert.equal(armarSesionDeGrupo(g, { azar: semilla(8) }).length, 3);
});

test('«Primera práctica» no cambia: una general por tema y siempre las mismas', () => {
    const d = disponibles(preguntas, area, catalogo);
    const a = armarSesion('primera', d).map((p) => p.id);
    const b = armarSesion('primera', d).map((p) => p.id);
    assert.deepEqual(a, b);
    assert.equal(a.length, 5);
    assert.ok(a.every((id) => id.startsWith('g')), 'solo generales');
});

test('cada nota de Simula lleva a una pregunta que Aprende puede abrir', () => {
    for (const a of [{ familia: '', carrera: '' }, area, { familia: 'salud', carrera: '' }]) {
        const d = disponibles(preguntas, a, catalogo);
        const { reg } = nuevoRegistro();
        const g = armarGrupo(d, reg, { azar: semilla(5) });
        const notas = [...d.generales, ...d.tecnicas.map((t) => t.pregunta), ...g.map((x) => x.pregunta)];
        const l = listaAprende(preguntas, a, catalogo);
        const abribles = new Set([...l.generales, ...l.tecnicas].map((p) => p.id));
        for (const n of notas) assert.ok(abribles.has(n.id), `la nota «${n.id}» no tendría a dónde llevar (área ${a.familia || 'ninguna'})`);
    }
});

test('un enlace a una técnica de otra área también se abre (no cae en otra pregunta)', () => {
    const l = listaAprende(preguntas, area, catalogo, 't-otra');
    assert.ok(l.tecnicas.some((p) => p.id === 't-otra'));
    const sin = listaAprende(preguntas, area, catalogo, 'no-existe');
    assert.ok(!sin.tecnicas.some((p) => p.id === 'no-existe'));
});
