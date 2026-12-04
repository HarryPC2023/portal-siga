// tools/tests/entrevista-antes-contenido.test.mjs — Pruebas del contenido de «Antes, durante y después» (sin pantalla ni Supabase).
// Comprueban la guía «Investiga antes de postular», las situaciones de «Durante» y la reflexión de «Después»:
// que el texto tenga lo acordado, que no se guarde nada por organización y que todos los enlaces internos lleven a algún sitio que existe.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    ETAPAS, GUIA_INVESTIGA, PREPARAR, DURANTE, SITUACIONES, REFLEXION, DIFICULTADES, DESPUES_PASOS, VERIFICAR,
    textoGuiaInvestiga, etapaDeAncla,
} from '../../js/entrevista-antes-contenido.js';

const contenidoAprende = fs.readFileSync(new URL('../../js/entrevista-contenido.js', import.meta.url), 'utf8');
const todo = JSON.stringify({ GUIA_INVESTIGA, PREPARAR, DURANTE, SITUACIONES, REFLEXION, DIFICULTADES, DESPUES_PASOS });

test('la guía tiene cuatro bloques en el orden acordado', () => {
    assert.deepEqual(GUIA_INVESTIGA.bloques.map((b) => b.titulo), [
        'Comprende a la organización', 'Descubre qué te interesa', 'Conoce cómo se presenta', 'Prepárate para conversar']);
    for (const b of GUIA_INVESTIGA.bloques) {
        const preguntas = b.partes.filter((p) => p.tipo === 'preguntas').flatMap((p) => p.items);
        assert.ok(preguntas.length >= 3, 'cada bloque trae al menos tres preguntas: ' + b.titulo);
    }
});

test('el bloque 1 enseña a distinguir marca, grupo y quien contrata, con «quién es» antes de «qué hace»', () => {
    const b = GUIA_INVESTIGA.bloques[0];
    const tipos = b.partes.map((p) => p.tipo);
    assert.deepEqual(tipos, ['preguntas', 'nombres', 'ejemplo', 'preguntas']);
    assert.equal(b.partes[0].titulo, 'Primero, ¿quién es?');
    assert.equal(b.partes[3].titulo, 'Después, ¿qué hace?');
    assert.match(b.partes[0].items.join(' '), /responsable de la convocatoria o de la contratación/);
    assert.deepEqual(b.partes[1].items.map((n) => n.nombre), ['Marca comercial', 'Organización o grupo', 'Quien contrata']);
});

test('el ejemplo es ficticio, está rotulado y conserva la enseñanza central', () => {
    const ej = GUIA_INVESTIGA.bloques[0].partes.find((p) => p.tipo === 'ejemplo').texto;
    assert.match(ej, /^Ejemplo ficticio:/);
    assert.match(ej, /Aurora/);
    assert.match(ej, /Grupo Horizonte/);
    assert.match(ej, /Si solo investigas Aurora, no conoces toda la organización/);
});

test('SIGA no nombra empresas reales en la guía (se desactualizaría)', () => {
    assert.doesNotMatch(todo, /Falabella|Tottus|Sodimac|Saga |Ripley|Cencosud|Alicorp|Backus|Interbank|BCP/i);
});

test('la referencia al RUC sirve para consultar datos, no promete que la empresa sea confiable', () => {
    const nota = GUIA_INVESTIGA.bloques[0].nota;
    assert.match(nota, /consulta de RUC de SUNAT/);
    assert.match(nota, /Cuando te ofrezcan la oportunidad/);
    assert.doesNotMatch(nota, /confiable|legítim|garantiz|seguro/i);
    assert.match(VERIFICAR.importante, /no demuestra por sí solo/);
});

test('la advertencia sobre cultura está en el bloque 3', () => {
    assert.match(GUIA_INVESTIGA.bloques[2].nota, /no necesariamente refleja toda la experiencia interna/);
});

test('el texto copiado trae todas las preguntas, dónde mirar, advertencias y el ejemplo', () => {
    const t = textoGuiaInvestiga();
    for (const b of GUIA_INVESTIGA.bloques) {
        assert.ok(t.includes(b.titulo), b.titulo);
        for (const p of b.partes) {
            if (p.tipo === 'preguntas') for (const q of p.items) assert.ok(t.includes(q), q);
            if (p.tipo === 'nombres') for (const n of p.items) assert.ok(t.includes(n.nombre), n.nombre);
            if (p.tipo === 'ejemplo') assert.ok(t.includes(p.texto));
        }
        if (b.donde) assert.ok(t.includes(b.donde));
        if (b.nota) assert.ok(t.includes(b.nota));
    }
    assert.ok(t.includes(GUIA_INVESTIGA.recuerda));
    assert.ok(t.length < 5000, 'cabe cómodo en el portapapeles y en unas notas');
});

test('«Durante» suma las cinco situaciones, redactadas como algo común y no como una predicción', () => {
    assert.deepEqual(SITUACIONES.tarjetas.map((c) => c.id), ['sit-nervios', 'sit-pregunta', 'sit-respuesta', 'sit-experiencia', 'sit-blanco']);
    assert.doesNotMatch(JSON.stringify(SITUACIONES), /vas a sentir|sentirás|seguro que te/i);
    assert.match(SITUACIONES.intro, /No es lo que ocurrirá necesariamente/);
    const ids = [...DURANTE, ...SITUACIONES.tarjetas].map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, 'ids únicos en Durante');
});

test('«Después» no guarda ni pide escribir: reflexión para pensar y dificultades para tocar', () => {
    assert.equal(REFLEXION.con.preguntas.length, 4);
    assert.match(REFLEXION.intro, /nada de lo que marques o escribas aquí se guarda/);
    assert.match(REFLEXION.con.notaPista, /no se guarda/);
    assert.deepEqual(DIFICULTADES.map((d) => d.id), ['presentarme', 'conocimientos', 'experiencias', 'bloqueo', 'nervios', 'interes']);
    for (const d of DIFICULTADES) assert.ok(d.acciones.length >= 1, d.id);
    assert.doesNotMatch(JSON.stringify(DIFICULTADES), /\b(debilidad(es)?|tu problema|eres)\b/i, 'no se le atribuyen resultados al alumno');
});

test('ya no queda nada de las fichas de organización', () => {
    assert.doesNotMatch(todo, /Mis organizaciones|ficha de la organización|tu ficha|fichas/i);
});

test('todos los enlaces internos llevan a algo que existe', () => {
    const acciones = [
        ...DIFICULTADES.flatMap((d) => d.acciones),
        REFLEXION.sin.enlace,
        ...GUIA_INVESTIGA.bloques.map((b) => b.enlace).filter(Boolean),
        ...PREPARAR.momentos.flatMap((m) => m.items.map((i) => i.enlace).filter(Boolean)),
        ...[...DURANTE, ...SITUACIONES.tarjetas, ...DESPUES_PASOS].flatMap((c) => c.enlaces || []),
    ];
    assert.ok(acciones.length > 15);
    for (const a of acciones) {
        assert.ok(a.href && a.texto, 'enlace completo');
        if (a.href.startsWith('#')) {
            assert.ok(etapaDeAncla(a.href.slice(1)), 'ancla de esta página: ' + a.href);
        } else {
            const [pagina, frag] = a.href.split('#');
            assert.match(pagina, /^(entrevista(-[a-z]+)?|cv-profesional)\.html$/, a.href);
            assert.ok(fs.existsSync(new URL('../../' + pagina, import.meta.url)), 'existe la página ' + pagina);
            if (frag && pagina === 'entrevista-aprende.html') assert.ok(contenidoAprende.includes(`id: '${frag}'`), 'existe la pregunta de Aprende ' + frag);
        }
    }
});

test('etapaDeAncla reconoce etapas y tarjetas, y devuelve null con lo desconocido', () => {
    for (const e of ETAPAS) assert.equal(etapaDeAncla(e.id), e.id);
    assert.equal(etapaDeAncla('investiga'), 'antes');
    assert.equal(etapaDeAncla('eeVerificar'), 'antes');
    assert.equal(etapaDeAncla('q-documento'), 'antes');
    assert.equal(etapaDeAncla('e-sit-blanco'), 'durante');
    assert.equal(etapaDeAncla('e-empezar'), 'durante');
    assert.equal(etapaDeAncla('e-agradecer'), 'despues');
    assert.equal(etapaDeAncla('e-inventado'), null);
    assert.equal(etapaDeAncla(''), null);
    assert.equal(etapaDeAncla(undefined), null);
});
