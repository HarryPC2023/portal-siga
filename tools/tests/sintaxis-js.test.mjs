// tools/tests/sintaxis-js.test.mjs — Revisa la sintaxis de todos los .js de la carpeta js/.
// Un error así (por ejemplo, un import repetido) impide que cargue la sección entera, aunque las demás pruebas pasen.
// Cómo correrlas (desde la carpeta siga):   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const carpeta = new URL('../../js/', import.meta.url);
const archivos = readdirSync(fileURLToPath(carpeta), { recursive: true }).filter((f) => f.endsWith('.js'));

test('hay archivos que revisar', () => assert.ok(archivos.length > 0));

for (const f of archivos) {
    test(`sintaxis de js/${f}`, () => {
        const codigo = readFileSync(new URL(f.replaceAll('\\', '/'), carpeta), 'utf8');
        // Con import o export es un módulo; si no, un script normal.
        const tipo = /^\s*(import|export)[\s{*]/m.test(codigo) ? 'module' : 'commonjs';
        const r = spawnSync(process.execPath, ['--check', `--input-type=${tipo}`], { input: codigo, encoding: 'utf8' });
        assert.equal(r.status, 0, r.stderr);
    });
}
