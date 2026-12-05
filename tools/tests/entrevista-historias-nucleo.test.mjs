// tools/tests/entrevista-historias-nucleo.test.mjs — Pruebas de la lógica de «Mis historias» (sin pantalla ni Supabase).
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    COMPETENCIAS, SITUACIONES, CAMPOS, CATEGORIAS_CON_HISTORIA, MAX_TITULO, MAX_CAMPO, MAX_SUGERENCIAS,
    limpiarHistoria, estaVacia, elegirAlAzar, INICIOS, CONSEJO, historiaNueva, ordenarHistorias, sugerirPreguntas, nombreCompetencia, situacionPorId, historiasParaPregunta, preguntaAdmiteHistoria,
} from '../../js/entrevista-historias-nucleo.js';
import { crearEntrevistaEstado } from '../../js/entrevista-estado.js';

// Las 15 preguntas generales REALES: se leen del archivo de contenido, para que la prueba falle si alguien cambia sus etiquetas o categorías.
function generalesReales() {
    const src = readFileSync(new URL('../../js/entrevista-contenido.js', import.meta.url), 'utf8');
    const re = /id: '([^']+)',\s+tipo: 'general',\s+categoria: '([^']+)',\s+pregunta: '([^']+)',[\s\S]*?competencias: \[([^\]]*)\],[\s\S]*?orden: (\d+),/g;
    const out = [];
    for (const m of src.matchAll(re)) out.push({ id: m[1], tipo: 'general', categoria: m[2], pregunta: m[3], competencias: [...m[4].matchAll(/'([^']+)'/g)].map((x) => x[1]), orden: Number(m[5]) });
    return out;
}
const generales = generalesReales();
const tecnica = (id, competencias) => ({ id, tipo: 'tecnica', categoria: 'tecnica', pregunta: id, competencias, orden: 1 });

test('se leen las 15 preguntas generales reales', () => {
    assert.equal(generales.length, 15);
});

test('limpiarHistoria recorta, descarta competencias desconocidas o repetidas y no inventa campos', () => {
    const h = limpiarHistoria({
        titulo: '  ' + 'x'.repeat(300), situacion: 'y'.repeat(MAX_CAMPO + 50), participacion: '  hice esto  ',
        competencias: ['colaboracion', 'colaboracion', 'analisis', 'motivacion', 'logro', 5, null], origen: 'no-existe', extra: 'ignorado',
    });
    assert.equal(h.titulo.length, MAX_TITULO);
    assert.equal(h.situacion.length, MAX_CAMPO);
    assert.equal(h.participacion, 'hice esto');
    assert.equal(h.resultado, '');
    assert.deepEqual(h.competencias, ['colaboracion', 'logro']);
    assert.equal(h.origen, '');
    assert.equal('extra' in h, false);
    assert.deepEqual(limpiarHistoria(null).competencias, []);
});

test('todos los campos son opcionales: una historia con un solo campo no está vacía y una sin nada, sí', () => {
    assert.equal(estaVacia({}), true);
    assert.equal(estaVacia({ aprendizaje: 'algo' }), false);
    assert.equal(estaVacia({ competencias: ['logro'] }), false);
});

test('el título que viene de una situación no cuenta como contenido, pero uno cambiado por el alumno sí', () => {
    const h = historiaNueva('fallo');
    assert.equal(h.titulo, situacionPorId('fallo').titulo);
    assert.equal(estaVacia(h), true);
    assert.equal(estaVacia({ ...h, titulo: 'Mi propio título' }), false);
    assert.equal(historiaNueva('').titulo, '');
});

test('hay 13 situaciones y cada una trae guía en los 4 campos y un ejemplo ficticio completo', () => {
    assert.equal(SITUACIONES.length, 13);
    assert.equal(new Set(SITUACIONES.map((s) => s.id)).size, 13, 'ids repetidos');
    for (const s of SITUACIONES) {
        for (const c of CAMPOS) {
            assert.ok(s.guia[c.id] && s.guia[c.id].length > 10, `${s.id}: falta la guía de ${c.id}`);
            assert.ok(s.ejemplo[c.id] && s.ejemplo[c.id].length > 20, `${s.id}: falta el ejemplo de ${c.id}`);
        }
        assert.match(s.ejemplo.perfil, /ficticio/i, `${s.id}: el ejemplo debe decir que es ficticio`);
        assert.ok(s.ejemplo.porQue.length >= 2);
        assert.ok(s.ejemplo.competencias.every((c) => COMPETENCIAS.some((x) => x.id === c)), `${s.id}: el ejemplo usa una competencia que no es un chip`);
    }
    assert.ok(situacionPorId('desacuerdo').titulo.startsWith('Tuviste que ponerte de acuerdo con alguien que tenía una opinión diferente'));
});

test('cada competencia que el alumno puede marcar tiene alguna situación que la despierte', () => {
    for (const c of COMPETENCIAS) assert.ok(SITUACIONES.some((s) => s.ejemplo.competencias.includes(c.id)), `ninguna situación muestra «${c.nombre}»`);
});

test('cada chip lleva al menos a una pregunta general con historia (si no, prometería algo que no pasa)', () => {
    const elegibles = generales.filter((p) => CATEGORIAS_CON_HISTORIA.includes(p.categoria));
    for (const c of COMPETENCIAS) {
        assert.ok(elegibles.some((p) => p.competencias.includes(c.id)), `el chip «${c.nombre}» no lleva a ninguna pregunta`);
    }
});

test('solo 7 preguntas generales llevan sugerencias: las de experiencia, conducta y autoconocimiento', () => {
    const todas = COMPETENCIAS.map((c) => c.id);
    const ids = sugerirPreguntas({ competencias: todas }, generales, 99).map((r) => r.pregunta.id).sort();
    assert.deepEqual(ids, ['debilidad-que-trabajas', 'error-o-algo-que-fallo', 'fortalezas', 'organizar-pendientes', 'proyecto-orgulloso', 'tarea-que-no-sabes', 'trabajo-en-equipo']);
});

test('nunca se sugiere en preguntas técnicas, motivación, condiciones, proyección ni presentación', () => {
    const banco = [...generales, tecnica('t1', ['comunicacion', 'colaboracion', 'responsabilidad'])];
    const r = sugerirPreguntas({ competencias: COMPETENCIAS.map((c) => c.id) }, banco, 99);
    const excluidas = ['cuentame-sobre-ti', 'interes-oportunidad', 'por-que-elegirte', 'conocimiento-organizacion', 'cinco-anos', 'preguntas-para-nosotros', 'disponibilidad', 'expectativas-salariales', 't1'];
    for (const id of excluidas) assert.equal(r.some((x) => x.pregunta.id === id), false, `no debe sugerir ${id}`);
});

test('ordena por competencias compartidas y, en empate, por el orden del banco; muestra en qué coincide', () => {
    const r = sugerirPreguntas({ competencias: ['colaboracion', 'resolucion-de-conflictos', 'comunicacion'] }, generales);
    assert.equal(r[0].pregunta.id, 'trabajo-en-equipo');
    assert.deepEqual(r[0].coincide.sort(), ['colaboracion', 'comunicacion', 'resolucion-de-conflictos']);
    const resto = r.slice(1);
    assert.ok(resto.every((x) => x.coincide.length === 1 && x.coincide[0] === 'comunicacion'));
    const ordenes = resto.map((x) => x.pregunta.orden);
    assert.deepEqual(ordenes, [...ordenes].sort((a, b) => a - b), 'en empate debe seguir el orden del banco');
});

test('el resultado es estable: las mismas entradas dan siempre el mismo orden', () => {
    const h = { competencias: ['comunicacion', 'aprendizaje'] };
    const a = sugerirPreguntas(h, generales).map((x) => x.pregunta.id);
    const b = sugerirPreguntas(h, [...generales].reverse().sort((x, y) => x.orden - y.orden)).map((x) => x.pregunta.id);
    assert.deepEqual(a, b);
});

test('máximo cinco sugerencias; sin competencias marcadas no hay ninguna; un valor desconocido no cuenta', () => {
    assert.ok(sugerirPreguntas({ competencias: COMPETENCIAS.map((c) => c.id) }, generales).length <= MAX_SUGERENCIAS);
    assert.deepEqual(sugerirPreguntas({ competencias: [] }, generales), []);
    assert.deepEqual(sugerirPreguntas({ competencias: ['analisis'] }, generales), []);
    assert.deepEqual(sugerirPreguntas({ competencias: ['logro'] }, null), []);
});

test('si se corrige una etiqueta de la pregunta, la sugerencia cambia sin tocar la historia', () => {
    const h = { competencias: ['logro'] };
    const antes = sugerirPreguntas(h, generales).map((x) => x.pregunta.id);
    assert.deepEqual(antes, ['proyecto-orgulloso']);
    const cambiado = generales.map((p) => (p.id === 'fortalezas' ? { ...p, competencias: [...p.competencias, 'logro'] } : p));
    assert.deepEqual(sugerirPreguntas(h, cambiado).map((x) => x.pregunta.id).sort(), ['fortalezas', 'proyecto-orgulloso']);
});

test('ordenarHistorias pone primero la más reciente y es estable en empate', () => {
    const l = ordenarHistorias([{ id: 'b', actualizado: 5 }, { id: 'a', actualizado: 5 }, { id: 'c', actualizado: 9 }]);
    assert.deepEqual(l.map((x) => x.id), ['c', 'a', 'b']);
});

test('nombreCompetencia muestra el nombre bonito y no rompe con ids desconocidos', () => {
    assert.equal(nombreCompetencia('resolucion-de-conflictos'), 'Resolución de conflictos');
    assert.equal(nombreCompetencia('otra'), 'otra');
});

// ───────── almacenamiento (SigaEstado simulado en memoria) ─────────
function estadoEnMemoria() {
    const filas = new Map();
    return {
        filas,
        leer: (m, c) => (filas.has(c) ? filas.get(c) : null),
        guardar: (m, c, v) => { filas.set(c, JSON.parse(JSON.stringify(v))); },
        borrar: (m, c) => { filas.delete(c); },
        listar: (m, pref) => [...filas].filter(([c]) => c.startsWith(pref)).map(([clave, valor]) => ({ clave, valor })),
        alCambiar: () => () => {},
    };
}
const datosDe = (est) => { let t = 1000; return crearEntrevistaEstado(est, { almacen: null, uid: 'u', ahora: () => (t += 10), nuevoId: () => 'abc123' }); };

test('guardar crea una fila por historia y leer las devuelve, la más reciente primero', () => {
    const est = estadoEnMemoria(); const d = datosDe(est);
    const a = d.guardarHistoria({ id: 'aaa', titulo: 'Primera', competencias: ['logro'] });
    const b = d.guardarHistoria({ id: 'bbb', titulo: 'Segunda' });
    assert.ok(a.ok && b.ok);
    assert.deepEqual([...est.filas.keys()].sort(), ['entrevista:historia:aaa', 'entrevista:historia:bbb']);
    assert.deepEqual(d.leerHistorias().map((h) => h.titulo), ['Segunda', 'Primera']);
    d.guardarHistoria({ id: 'aaa', titulo: 'Primera editada' });
    assert.deepEqual(d.leerHistorias().map((h) => h.titulo), ['Primera editada', 'Segunda']);
});

test('una historia vacía no se guarda; si no trae id se le crea uno válido', () => {
    const est = estadoEnMemoria(); const d = datosDe(est);
    assert.equal(d.guardarHistoria({ id: 'zzz', titulo: '' }).vacia, true);
    assert.equal(est.filas.size, 0);
    const r = d.guardarHistoria({ titulo: 'Con título propio' });
    assert.ok(r.ok && /^[a-z0-9]{1,16}$/.test(r.id));
    assert.equal(est.filas.size, 1);
});

test('eliminar borra solo esa historia y no toca ideas clave ni práctica', () => {
    const est = estadoEnMemoria(); const d = datosDe(est);
    d.guardarIdeas('fortalezas', [{ t: 'Mi idea', d: '' }]);
    est.guardar('desarrollo', 'entrevista:practica:fortalezas', { contadorPracticas: 3 });
    d.guardarHistoria({ id: 'aaa', titulo: 'Una' });
    d.guardarHistoria({ id: 'bbb', titulo: 'Otra' });
    assert.ok(d.borrarHistoria('aaa').ok);
    assert.deepEqual(d.leerHistorias().map((h) => h.id), ['bbb']);
    assert.equal(d.leerIdeas('fortalezas').length, 1);
    assert.equal(est.leer('desarrollo', 'entrevista:practica:fortalezas').contadorPracticas, 3);
    assert.equal(d.borrarHistoria('../../x').ok, false);
});

test('al leer se ignoran filas dañadas y se limpian los valores viejos', () => {
    const est = estadoEnMemoria(); const d = datosDe(est);
    est.guardar('desarrollo', 'entrevista:historia:ok1', { titulo: 'Buena', competencias: ['logro', 'inventada'], actualizado: 50 });
    est.guardar('desarrollo', 'entrevista:historia:mal', 'no es un objeto');
    est.guardar('desarrollo', 'entrevista:historia:ID MALO', { titulo: 'x' });
    const l = d.leerHistorias();
    assert.equal(l.length, 1);
    assert.deepEqual(l[0].competencias, ['logro']);
});

// ───────── el camino de vuelta: de la pregunta a las historias del alumno ─────────
const porId = (id) => generales.find((p) => p.id === id);
const hist = (id, competencias, actualizado = 0, titulo = id) => ({ id, titulo, competencias, actualizado });

test('solo las 7 preguntas generales de experiencia, conducta y autoconocimiento admiten historia', () => {
    const admiten = generales.filter(preguntaAdmiteHistoria).map((p) => p.id).sort();
    assert.deepEqual(admiten, ['debilidad-que-trabajas', 'error-o-algo-que-fallo', 'fortalezas', 'organizar-pendientes', 'proyecto-orgulloso', 'tarea-que-no-sabes', 'trabajo-en-equipo']);
    assert.equal(preguntaAdmiteHistoria(tecnica('t1', ['comunicacion'])), false);
    assert.equal(preguntaAdmiteHistoria(null), false);
});

test('en una pregunta que no admite historia (técnica, salario, motivación) nunca aparece ninguna', () => {
    const todas = [hist('a', COMPETENCIAS.map((c) => c.id))];
    for (const id of ['expectativas-salariales', 'disponibilidad', 'interes-oportunidad', 'cinco-anos', 'cuentame-sobre-ti']) assert.deepEqual(historiasParaPregunta(porId(id), todas), [], id);
    assert.deepEqual(historiasParaPregunta(tecnica('t1', ['comunicacion']), todas), []);
});

test('en «Trabajo en equipo» salen primero las historias que más competencias comparten, con en qué coinciden', () => {
    const q = porId('trabajo-en-equipo');   // comunicacion, colaboracion, resolucion-de-conflictos
    const r = historiasParaPregunta(q, [hist('solo1', ['comunicacion'], 90), hist('tres', ['colaboracion', 'resolucion-de-conflictos', 'comunicacion'], 10), hist('otra', ['logro'], 99), hist('dos', ['colaboracion', 'comunicacion'], 50)]);
    assert.deepEqual(r.map((x) => x.historia.id), ['tres', 'dos', 'solo1']);
    assert.deepEqual(r[0].coincide.sort(), ['colaboracion', 'comunicacion', 'resolucion-de-conflictos']);
});

test('en empate gana la editada más recientemente; el tope es 3; sin competencias marcadas no aparece', () => {
    const q = porId('trabajo-en-equipo');
    const lista = [hist('vieja', ['comunicacion'], 1), hist('nueva', ['comunicacion'], 9), hist('media', ['comunicacion'], 5), hist('cuarta', ['comunicacion'], 3), hist('sin', [], 100)];
    assert.deepEqual(historiasParaPregunta(q, lista).map((x) => x.historia.id), ['nueva', 'media', 'cuarta']);
    assert.deepEqual(historiasParaPregunta(q, lista, 1).map((x) => x.historia.id), ['nueva']);
});

test('sin historias, o con datos raros, devuelve lista vacía sin romperse', () => {
    const q = porId('fortalezas');
    assert.deepEqual(historiasParaPregunta(q, []), []);
    assert.deepEqual(historiasParaPregunta(q, null), []);
    assert.deepEqual(historiasParaPregunta(q, [null, {}, { id: 5 }, { id: 'x', competencias: 'comunicacion' }]), []);
});

test('ida y vuelta coinciden: la historia sugiere la pregunta si y solo si la pregunta sugiere la historia', () => {
    for (const c of COMPETENCIAS) {
        const h = hist('h', [c.id]);
        const ida = new Set(sugerirPreguntas(h, generales, 99).map((r) => r.pregunta.id));
        const vuelta = new Set(generales.filter((p) => historiasParaPregunta(p, [h]).length).map((p) => p.id));
        assert.deepEqual([...vuelta].sort(), [...ida].sort(), `no coinciden para «${c.nombre}»`);
    }
});

test('cada situación tiene nombre corto y un ícono dibujado', async () => {
    const { ICONOS, EMOJIS } = await import('../../js/entrevista-historias-iconos.js');
    for (const s of SITUACIONES) {
        assert.ok(s.corto && s.corto.length > 3 && s.corto.length <= 22, `${s.id}: falta el nombre corto`);
        assert.ok((ICONOS[s.id] && ICONOS[s.id].includes('<')) || EMOJIS[s.id], `${s.id}: falta el ícono`);
    }
    assert.equal(Object.keys(ICONOS).length + Object.keys(EMOJIS).length, SITUACIONES.length, 'hay íconos sin situación');
    assert.deepEqual(Object.keys(ICONOS).sort(), ['ayudaste', 'grupo', 'liderar', 'logro']);
});

test('el editor tiene frases para empezar en cada campo y un consejo general', () => {
    for (const c of CAMPOS) assert.ok(Array.isArray(INICIOS[c.id]) && INICIOS[c.id].length >= 3, `${c.id}: faltan frases para empezar`);
    assert.ok(CONSEJO.length > 40 && !/examen|opcional/i.test(CONSEJO));
});

test('elegirAlAzar: nunca repite la anterior, prioriza las que no salieron y reinicia el ciclo', () => {
    const ids = ['a', 'b', 'c', 'd'];
    // nunca la misma dos veces seguidas, con cualquier valor del azar
    for (let k = 0; k < 20; k++) for (const u of ids) assert.notEqual(elegirAlAzar(ids, u, new Set(), () => k / 20).id, u);
    // prioridad a las que no han salido
    assert.equal(elegirAlAzar(ids, 'a', new Set(['b', 'c']), () => 0).id, 'd');
    // si ya salieron todas (menos la última), empieza un ciclo nuevo sin dejar de evitar la última
    const r = elegirAlAzar(ids, 'a', new Set(['a', 'b', 'c', 'd']), () => 0);
    assert.notEqual(r.id, 'a'); assert.ok(r.vistas.has(r.id));
    // no modifica el conjunto que recibe
    const v = new Set(['b']); elegirAlAzar(ids, '', v, () => 0.5); assert.equal(v.size, 1);
    // con una sola opción devuelve esa
    assert.equal(elegirAlAzar(['x'], 'x', new Set()).id, 'x');
    assert.equal(elegirAlAzar([], '', new Set()).id, '');
    // recorre todas antes de repetir
    let ult = '', vis = new Set(); const salieron = [];
    for (let k = 0; k < 4; k++) { const q = elegirAlAzar(ids, ult, vis, () => 0.99); salieron.push(q.id); ult = q.id; vis = q.vistas; }
    assert.equal(new Set(salieron).size, 4);
});
