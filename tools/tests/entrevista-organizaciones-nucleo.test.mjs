// tools/tests/entrevista-organizaciones-nucleo.test.mjs — Pruebas de las fichas de organización (sin pantalla ni Supabase).
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    MAX_ORGANIZACIONES, MAX_REGISTROS, MAX_NOMBRE, MAX_ETIQUETA, MAX_CAMPO_ORG, MAX_NOTA,
    limpiarOrganizacion, limpiarRegistro, organizacionVacia, registroVacio, ordenarOrganizaciones, estadoContador,
    puedeAgregarOrganizacion, puedeAgregarRegistro, idValido, idNuevo,
} from '../../js/entrevista-organizaciones-nucleo.js';
import { crearEntrevistaEstado } from '../../js/entrevista-estado.js';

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
const datosDe = (est) => { let t = 1000; return crearEntrevistaEstado(est, { almacen: null, uid: 'u', ahora: () => (t += 10), nuevoId: () => 'x' + (t += 1) }); };

test('una ficha sin nombre no se guarda; con solo el nombre sí (nada más es obligatorio)', () => {
    assert.equal(organizacionVacia({ nombre: '   ', dedica: 'algo' }), true);
    assert.equal(organizacionVacia({ nombre: 'Acme' }), false);
    const d = datosDe(estadoEnMemoria());
    const r = d.guardarOrganizacion({ id: 'a1', nombre: '  ', dedica: 'texto' });
    assert.equal(r.vacia, true);
    assert.equal(d.leerOrganizaciones().length, 0);
    assert.equal(d.guardarOrganizacion({ id: 'a1', nombre: 'Acme' }).ok, true);
    assert.equal(d.leerOrganizaciones()[0].nombre, 'Acme');
});

test('cada campo se recorta a su máximo y la ficha no lleva puesto ni otros datos', () => {
    const l = limpiarOrganizacion({ nombre: 'n'.repeat(500), dedica: 'a'.repeat(5000), interes: 'b'.repeat(5000), preguntaria: 'c'.repeat(5000), puesto: 'Analista', enlace: 'https://x.com' });
    assert.equal(l.nombre.length, MAX_NOMBRE);
    assert.equal(l.dedica.length, MAX_CAMPO_ORG);
    assert.equal(l.interes.length, MAX_CAMPO_ORG);
    assert.equal(l.preguntaria.length, MAX_CAMPO_ORG);
    assert.deepEqual(Object.keys(l).sort(), ['dedica', 'interes', 'nombre', 'preguntaria', 'registros']);
});

test('un registro: etiqueta y tres notas recortadas; uno en blanco no se guarda', () => {
    const r = limpiarRegistro({ id: 'r1', etiqueta: 'e'.repeat(300), preguntaron: 'p'.repeat(2000), bien: 'b'.repeat(2000), costo: 'c'.repeat(2000), extra: 'x' });
    assert.equal(r.etiqueta.length, MAX_ETIQUETA);
    assert.equal(r.preguntaron.length, MAX_NOTA); assert.equal(r.bien.length, MAX_NOTA); assert.equal(r.costo.length, MAX_NOTA);
    assert.equal('extra' in r, false);
    assert.equal(registroVacio({ id: 'r2', etiqueta: ' ', bien: '' }), true);
    assert.equal(limpiarOrganizacion({ nombre: 'A', registros: [{ id: 'r2' }, { id: 'r3', bien: 'algo' }] }).registros.length, 1);
});

test('máximo 5 registros: no se sobrescribe ninguno, simplemente no cabe el sexto', () => {
    const regs = Array.from({ length: 8 }, (_, i) => ({ id: 'r' + i, bien: 'nota ' + i }));
    const l = limpiarOrganizacion({ nombre: 'A', registros: regs });
    assert.equal(l.registros.length, MAX_REGISTROS);
    assert.deepEqual(l.registros.map((r) => r.id), ['r0', 'r1', 'r2', 'r3', 'r4']);   // se conservan los primeros, no se pisan
    assert.equal(puedeAgregarRegistro(4), true);
    assert.equal(puedeAgregarRegistro(5), false);
});

test('registros sin id o con id repetido reciben uno propio y distinto', () => {
    const l = limpiarOrganizacion({ nombre: 'A', registros: [{ bien: 'uno' }, { bien: 'dos' }, { id: 'r9', bien: 'tres' }, { id: 'r9', bien: 'cuatro' }] });
    const ids = l.registros.map((r) => r.id);
    assert.equal(new Set(ids).size, 4);
    assert.ok(ids.every(idValido));
});

test('tope de 10 organizaciones: la número 11 NO se guarda y devuelve el motivo; actualizar una existente sí se puede', () => {
    const d = datosDe(estadoEnMemoria());
    for (let i = 0; i < MAX_ORGANIZACIONES; i++) assert.equal(d.guardarOrganizacion({ id: 'o' + i, nombre: 'Org ' + i }).ok, true);
    assert.equal(d.leerOrganizaciones().length, MAX_ORGANIZACIONES);
    const r = d.guardarOrganizacion({ id: 'extra', nombre: 'Una más' });
    assert.equal(r.ok, false); assert.equal(r.motivo, 'tope');
    assert.equal(d.leerOrganizaciones().length, MAX_ORGANIZACIONES);
    assert.equal(d.guardarOrganizacion({ id: 'o3', nombre: 'Org 3 editada', dedica: 'ahora con texto' }).ok, true);
    assert.equal(d.leerOrganizaciones().find((o) => o.id === 'o3').dedica, 'ahora con texto');
    assert.equal(puedeAgregarOrganizacion(9), true); assert.equal(puedeAgregarOrganizacion(10), false);
});

test('borrar solo borra esa ficha, y «Deshacer» la restaura con sus registros desde la copia en memoria', () => {
    const d = datosDe(estadoEnMemoria());
    d.guardarOrganizacion({ id: 'a', nombre: 'A', dedica: 'x', registros: [{ id: 'r1', etiqueta: 'Analista', bien: 'bien' }] });
    d.guardarOrganizacion({ id: 'b', nombre: 'B' });
    const copia = d.leerOrganizaciones().find((o) => o.id === 'a');                 // lo que la pantalla guarda antes de borrar
    assert.equal(d.borrarOrganizacion('a').ok, true);
    assert.deepEqual(d.leerOrganizaciones().map((o) => o.id), ['b']);
    assert.equal(d.guardarOrganizacion(copia).ok, true);                             // deshacer: sin sincronización de por medio
    const vuelta = d.leerOrganizaciones().find((o) => o.id === 'a');
    assert.equal(vuelta.dedica, 'x'); assert.equal(vuelta.registros[0].bien, 'bien'); assert.equal(vuelta.registros[0].etiqueta, 'Analista');
});

test('deshacer cuando entretanto se llenó el tope: no se pierde la copia, se avisa con motivo tope', () => {
    const d = datosDe(estadoEnMemoria());
    for (let i = 0; i < MAX_ORGANIZACIONES; i++) d.guardarOrganizacion({ id: 'o' + i, nombre: 'Org ' + i });
    const copia = d.leerOrganizaciones().find((o) => o.id === 'o0');
    d.borrarOrganizacion('o0');
    d.guardarOrganizacion({ id: 'nueva', nombre: 'Nueva' });                        // otra ocupa el lugar
    const r = d.guardarOrganizacion(copia);
    assert.equal(r.ok, false); assert.equal(r.motivo, 'tope');
});

test('lo escrito por otro dispositivo se lee limpio; filas dañadas o sin nombre se ignoran', () => {
    const est = estadoEnMemoria();
    est.filas.set('entrevista:org:malo', 'texto suelto');
    est.filas.set('entrevista:org:sinnombre', { nombre: '', dedica: 'x' });
    est.filas.set('entrevista:org:ok', { nombre: 'Buena', dedica: 'd'.repeat(9000), registros: 'no es lista', actualizado: 5 });
    const l = datosDe(est).leerOrganizaciones();
    assert.deepEqual(l.map((o) => o.id), ['ok']);
    assert.equal(l[0].dedica.length, MAX_CAMPO_ORG); assert.deepEqual(l[0].registros, []);
});

test('orden: más recientes primero, estable', () => {
    const l = ordenarOrganizaciones([{ id: 'a', nombre: 'A', actualizado: 1 }, { id: 'b', nombre: 'B', actualizado: 3 }, { id: 'c', nombre: 'C', actualizado: 3 }]);
    assert.deepEqual(l.map((o) => o.id), ['b', 'c', 'a']);
});

test('contador: no aparece al principio, avisa cerca del máximo y dice claramente cuándo se llegó', () => {
    assert.equal(estadoContador(100, 500).nivel, '');
    assert.equal(estadoContador(400, 500).nivel, 'cerca');
    assert.match(estadoContador(450, 500).texto, /450 de 500/);
    const l = estadoContador(500, 500);
    assert.equal(l.nivel, 'limite'); assert.match(l.texto, /límite/);
});

test('el tamaño máximo de una ficha llena cabe holgadamente en los 64 KB de SigaEstado', () => {
    const lleno = limpiarOrganizacion({
        nombre: 'ñ'.repeat(MAX_NOMBRE), dedica: 'ñ'.repeat(MAX_CAMPO_ORG), interes: 'ñ'.repeat(MAX_CAMPO_ORG), preguntaria: 'ñ'.repeat(MAX_CAMPO_ORG),
        registros: Array.from({ length: MAX_REGISTROS }, (_, i) => ({ id: 'r' + i, etiqueta: 'ñ'.repeat(MAX_ETIQUETA), preguntaron: 'ñ'.repeat(MAX_NOTA), bien: 'ñ'.repeat(MAX_NOTA), costo: 'ñ'.repeat(MAX_NOTA) })),
    });
    const bytes = new TextEncoder().encode(JSON.stringify({ ...lleno, actualizado: Date.now() })).length;
    assert.ok(bytes < 20000, `la ficha llena pesa ${bytes} bytes`);
});

test('idNuevo devuelve ids válidos', () => {
    assert.ok(idValido(idNuevo()));
    assert.ok(idValido(idNuevo(() => 'ABC-123', () => 1)));
});
