// Borrar todo el CV: pide vaciar los conflictos de las claves del CV (y no los de Entrevista).
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearDesarrollo, MODULO } from '../../js/desarrollo-estado.js';

test('limpiarConflictos pide borrar solo los prefijos del CV', async () => {
    let pedido = null;
    const D = crearDesarrollo({ borrarConflictos: async (m, p) => { pedido = { m, p }; return true; } });
    assert.equal(await D.limpiarConflictos(), true);
    assert.equal(pedido.m, MODULO);
    for (const p of ['cv:', 'proyecto:', 'habilidad:', 'certificacion:', 'experiencia:']) assert.ok(pedido.p.includes(p), p);
    assert.ok(!pedido.p.some((p) => p.startsWith('entrevista')), 'no debe tocar Entrevista');
});

test('si el estado no sabe borrar conflictos, devuelve false sin romper', async () => {
    const D = crearDesarrollo({});
    assert.equal(await D.limpiarConflictos(), false);
});
