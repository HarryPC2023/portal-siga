// Escribir de cero sobre una fila que la persona borró antes («Borrar todo») no debe perderse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearEstado } from '../../js/sync-estado-nucleo.js';

const memoria = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

// Nube de mentira con la regla del servidor: la fila ya existe (borrada) en la versión 5.
function nubeConBorrada() {
    const fila = { modulo: 'desarrollo', clave: 'cv:formacion', valor: null, borrado: true, version: 5, actualizado_en: '2026-12-18T00:00:00Z' };
    const guardados = [];
    return {
        guardados,
        async info() { return { ahora: '2026-12-19T10:00:00Z', purgado_hasta: '2020-01-01T00:00:00Z', solapamiento_segundos: 300 }; },
        async leerPagina() { return []; },                     // este dispositivo no conoce la fila (base 0)
        async leerUno() { return fila; },
        async guardar(a) {
            guardados.push({ base: a.versionBase, valor: a.valor });
            if (a.versionBase !== fila.version) return { estado: 'conflicto', motivo: 'version', version_nube: fila.version, valor_nube: null, borrado_nube: true };
            fila.valor = a.valor; fila.borrado = false; fila.version = 6;
            return { estado: 'aceptado', version: 6 };
        },
    };
}

test('lo escrito de cero sobre una fila borrada se reenvía y se conserva', async () => {
    const nube = nubeConBorrada();
    const est = crearEstado({ nube, almacen: memoria(), uid: 'u1' });
    est.guardar('desarrollo', 'cv:formacion', { estudios: [{ programa: 'Ingeniería de Sistemas' }] });
    for (let i = 0; i < 4; i++) await est.sincronizar();
    assert.deepEqual(est.leer('desarrollo', 'cv:formacion'), { estudios: [{ programa: 'Ingeniería de Sistemas' }] });
    assert.equal(est.pendientes().length, 0);
    assert.deepEqual(nube.guardados.map((g) => g.base), [0, 5]);   // primero rechazado, luego aceptado sobre la versión borrada
});

test('un dispositivo que conocía la fila (base > 0) sigue perdiendo contra el borrado', async () => {
    const guardados = [];
    const vieja = { modulo: 'desarrollo', clave: 'cv:formacion', valor: { a: 1 }, borrado: false, version: 5, actualizado_en: '2026-12-18T00:00:00Z' };
    const nube = {
        async info() { return { ahora: '2026-12-19T10:00:00Z', purgado_hasta: '2020-01-01T00:00:00Z', solapamiento_segundos: 300 }; },
        async leerPagina() { return [vieja]; },
        async leerUno() { return { ...vieja, valor: null, borrado: true, version: 7 }; },
        async guardar(a) { guardados.push(a.versionBase); return { estado: 'conflicto', motivo: 'version', version_nube: 7, valor_nube: null, borrado_nube: true }; },
    };
    const est = crearEstado({ nube, almacen: memoria(), uid: 'u2' });
    await est.sincronizar();
    est.guardar('desarrollo', 'cv:formacion', { a: 2 });
    for (let i = 0; i < 4; i++) await est.sincronizar();
    assert.deepEqual(guardados, [5]);                                 // un solo intento: no se reenvía
    assert.equal(est.leer('desarrollo', 'cv:formacion'), undefined);  // gana el borrado de la nube
    assert.equal(est.pendientes().length, 0);
});
