// tools/tests/cv-orden.test.mjs — Pruebas del orden sugerido y del conteo de meses de experiencia del CV Profesional (sin pantalla).
// Cómo correrlas (desde la carpeta siga):   node --test
// La fecha de «hoy» se pasa como parámetro para que el resultado no cambie con el calendario: HOY = 15 de diciembre de 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesDeFecha, experienciaCuenta, intervaloDe, mesesAcumulados, nivelDe, ordenSugerido, infoOrden, ordenManualDe, ordenFinal, SECCIONES_ORDEN, MESES_EXPERIENCIA_ANTES, MESES_CERTIFICACIONES_ANTES } from '../../js/cv-orden.js';

const HOY = new Date(2026, 11, 15);
const exp = (desde, hasta, extra = {}) => ({ puesto: 'Practicante', queHiciste: 'Apoyé en reportes.', desde, hasta, ...extra });
const meses = (lista, hoy = HOY) => mesesAcumulados(lista, hoy).meses;

test('los umbrales son 12 y 36', () => {
    assert.equal(MESES_EXPERIENCIA_ANTES, 12);
    assert.equal(MESES_CERTIFICACIONES_ANTES, 36);
});

// ───── fechas ─────
test('mes y año completos se convierten en un número de mes', () => {
    assert.equal(mesDeFecha('marzo de 2024'), 2024 * 12 + 2);
    assert.equal(mesDeFecha('setiembre de 2024'), 2024 * 12 + 8);
    assert.equal(mesDeFecha('03/2024'), 2024 * 12 + 2);
});
test('un año suelto, un texto raro o vacío no se pueden medir', () => {
    assert.equal(mesDeFecha('2024'), null);
    assert.equal(mesDeFecha('hace tiempo'), null);
    assert.equal(mesDeFecha(''), null);
    assert.equal(mesDeFecha(undefined), null);
});
test('marzo 2024 – agosto 2025 son 18 meses', () => {
    assert.equal(meses([exp('marzo de 2024', 'agosto de 2025')]), 18);
});
test('2024 – 2025 (solo años) no suma meses, pero la experiencia sigue en el CV', () => {
    const r = mesesAcumulados([exp('2024', '2025')], HOY);
    assert.equal(r.meses, 0);
    assert.equal(r.sinMedir, 1);
});
test('falta el mes en una sola de las dos fechas: no suma', () => {
    assert.equal(meses([exp('marzo de 2024', '2025')]), 0);
    assert.equal(meses([exp('2024', 'agosto de 2025')]), 0);
});
test('«hasta» anterior a «desde» no suma', () => {
    assert.equal(meses([exp('agosto de 2025', 'marzo de 2024')]), 0);
});
test('inicio en el futuro no suma', () => {
    assert.equal(meses([exp('marzo de 2027', 'agosto de 2027')]), 0);
});
test('un solo mes cuenta como 1 y enero–diciembre cuentan como 12 (inclusivo)', () => {
    assert.equal(meses([exp('marzo de 2024', 'marzo de 2024')]), 1);
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024')]), 12);
});
test('una fecha de fin futura cuenta solo hasta hoy', () => {
    // hoy = diciembre 2026: de octubre 2026 a junio 2027 solo cuentan octubre, noviembre y diciembre
    assert.equal(meses([exp('octubre de 2026', 'junio de 2027')]), 3);
});

// ───── vigentes ─────
test('vigente con mes de inicio cuenta hasta hoy', () => {
    assert.equal(meses([exp('marzo de 2026', '', { sigue: true })]), 10);    // marzo..diciembre 2026
});
test('vigente con solo el año de inicio no suma', () => {
    assert.equal(meses([exp('2026', '', { sigue: true })]), 0);
});
test('vigente sin fecha de inicio no suma', () => {
    assert.equal(meses([exp('', '', { sigue: true })]), 0);
});

// ───── simultáneas ─────
test('experiencias que se solapan no duplican meses: 12 + 12 con 6 en común = 18', () => {
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024'), exp('julio de 2024', 'junio de 2025')]), 18);
});
test('una experiencia dentro de otra no suma nada extra', () => {
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024'), exp('abril de 2024', 'junio de 2024')]), 12);
});
test('dos experiencias seguidas, sin hueco, suman sus meses', () => {
    assert.equal(meses([exp('enero de 2024', 'junio de 2024'), exp('julio de 2024', 'diciembre de 2024')]), 12);
});
test('con un hueco entre ellas, el hueco no se cuenta', () => {
    assert.equal(meses([exp('enero de 2024', 'marzo de 2024'), exp('julio de 2024', 'septiembre de 2024')]), 6);
});
test('el orden en que están guardadas no importa', () => {
    const a = exp('julio de 2024', 'junio de 2025'), b = exp('enero de 2024', 'diciembre de 2024');
    assert.equal(meses([a, b]), meses([b, a]));
});

// ───── datos mínimos ─────
test('sin puesto no cuenta', () => {
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024', { puesto: '  ' })]), 0);
});
test('sin descripción no cuenta', () => {
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024', { queHiciste: '' })]), 0);
});
test('sin organización sí cuenta (freelance, tutoría, voluntariado)', () => {
    assert.equal(meses([exp('enero de 2024', 'diciembre de 2024', { organizacion: '' })]), 12);
});
test('experienciaCuenta no se rompe con datos raros', () => {
    assert.equal(experienciaCuenta(null), false);
    assert.equal(experienciaCuenta({}), false);
    assert.equal(experienciaCuenta({ puesto: 5, queHiciste: 7 }), false);
    assert.equal(intervaloDe(undefined, HOY), null);
});

// ───── fuera del CV ─────
test('enCV en falso no suma y reactivarla sí', () => {
    const e = exp('enero de 2024', 'diciembre de 2024', { enCV: false });
    assert.equal(meses([e]), 0);
    assert.equal(meses([{ ...e, enCV: true }]), 12);
    assert.equal(meses([{ ...e, enCV: undefined }]), 12);       // lo guardado antes, sin la marca, va en el CV
});

// ───── umbrales y orden ─────
test('bordes: 11, 12, 35 y 36 meses', () => {
    assert.equal(nivelDe(0), 1);
    assert.equal(nivelDe(11), 1);
    assert.equal(nivelDe(12), 2);
    assert.equal(nivelDe(35), 2);
    assert.equal(nivelDe(36), 3);
});
test('el orden sugerido cambia en 12 y en 36', () => {
    assert.deepEqual(ordenSugerido(11), ['perfil', 'formacion', 'proyectos', 'experiencia', 'certificaciones', 'habilidades', 'idiomas']);
    assert.deepEqual(ordenSugerido(12), ['perfil', 'experiencia', 'formacion', 'proyectos', 'certificaciones', 'habilidades', 'idiomas']);
    assert.deepEqual(ordenSugerido(35), ordenSugerido(12));
    assert.deepEqual(ordenSugerido(36), ['perfil', 'experiencia', 'formacion', 'certificaciones', 'proyectos', 'habilidades', 'idiomas']);
});
test('ordenSugerido devuelve una copia: modificarla no cambia la siguiente', () => {
    const a = ordenSugerido(0); a.reverse();
    assert.equal(ordenSugerido(0)[0], 'perfil');
});
test('exactamente 12 meses ya pone Experiencia antes que Formación', () => {
    const i = infoOrden({ experiencias: [exp('enero de 2025', 'diciembre de 2025')] }, HOY);
    assert.equal(i.meses, 12);
    assert.ok(i.orden.indexOf('experiencia') < i.orden.indexOf('formacion'));
});

// ───── etiquetas ─────
test('etiquetas: con poca experiencia Proyectos es recomendado y Experiencia opcional; con 12 o más, al revés', () => {
    assert.deepEqual(infoOrden({ experiencias: [] }, HOY).etiquetas, { proyectos: 'Recomendado', experiencia: 'Opcional' });
    assert.deepEqual(infoOrden({ experiencias: [exp('enero de 2025', 'diciembre de 2025')] }, HOY).etiquetas, { proyectos: 'Opcional', experiencia: 'Recomendado' });
});

// ───── datos antiguos y casos ficticios ─────
test('datos guardados antes de este cambio (sin campos nuevos, vacíos o raros) no rompen nada', () => {
    for (const cv of [undefined, null, {}, { experiencias: null }, { experiencias: 'x' }, { experiencias: [null, {}, 3] }]) {
        const i = infoOrden(cv, HOY);
        assert.equal(i.meses, 0);
        assert.equal(i.nivel, 1);
        assert.equal(i.orden[1], 'formacion');
    }
});
test('CV ficticio 1 — vacío: orden inicial', () => {
    const i = infoOrden({}, HOY);
    assert.equal(i.nivel, 1);
    assert.equal(i.experienciaPrimero, false);
});
test('CV ficticio 2 — estudiante a mitad de carrera, una práctica de 4 meses: orden inicial', () => {
    const i = infoOrden({ experiencias: [exp('agosto de 2026', 'noviembre de 2026')] }, HOY);
    assert.equal(i.meses, 4);
    assert.equal(i.nivel, 1);
});
test('CV ficticio 3 — profesional con 5 años seguidos: Experiencia primero y Certificaciones antes que Proyectos', () => {
    const i = infoOrden({ experiencias: [exp('enero de 2022', '', { sigue: true, organizacion: 'Empresa Andina S.A.' })] }, HOY);
    assert.equal(i.meses, 60);
    assert.equal(i.nivel, 3);
    assert.ok(i.orden.indexOf('certificaciones') < i.orden.indexOf('proyectos'));
});
test('CV ficticio 4 — docente con tutorías sin organización y fechas completas: cuentan igual', () => {
    const i = infoOrden({ experiencias: [exp('marzo de 2023', 'diciembre de 2025', { puesto: 'Tutor particular', organizacion: '' })] }, HOY);
    assert.equal(i.meses, 34);
    assert.equal(i.nivel, 2);
});
test('sinMedir avisa cuántas experiencias del CV no se pudieron medir, sin contar las que van fuera del CV', () => {
    const r = mesesAcumulados([exp('2024', '2025'), exp('marzo de 2024', 'agosto de 2024'), exp('2020', '2021', { enCV: false })], HOY);
    assert.equal(r.meses, 6);
    assert.equal(r.sinMedir, 1);
});

// ───────────── orden elegido por la persona (ajustes.orden) ─────────────
const MANUAL = ['perfil', 'idiomas', 'habilidades', 'certificaciones', 'experiencia', 'proyectos', 'formacion'];
test('orden manual válido: es una lista con las siete secciones, cada una una vez', () => {
    assert.deepEqual(ordenManualDe({ orden: MANUAL }), MANUAL);
    assert.notEqual(ordenManualDe({ orden: MANUAL }), MANUAL);          // devuelve una copia
    assert.equal(SECCIONES_ORDEN.length, 7);
});
test('orden manual inválido se ignora: incompleto, repetido, con claves ajenas, o no es lista', () => {
    assert.equal(ordenManualDe({ orden: MANUAL.slice(1) }), null);
    assert.equal(ordenManualDe({ orden: ['perfil', 'perfil', 'habilidades', 'certificaciones', 'experiencia', 'proyectos', 'formacion'] }), null);   // siete elementos, pero «idiomas» no está y «perfil» se repite
    assert.equal(ordenManualDe({ orden: [...MANUAL.slice(1), 'otra'] }), null);
    assert.equal(ordenManualDe({ orden: 'perfil' }), null);
    assert.equal(ordenManualDe({ orden: null }), null);
    assert.equal(ordenManualDe({}), null);
    assert.equal(ordenManualDe(undefined), null);
});
test('el orden manual manda sobre el sugerido y «Volver al sugerido» (orden: null) lo recupera', () => {
    const cv = { experiencias: [exp('enero de 2022', '', { sigue: true })] };
    const auto = ordenFinal(cv, {}, HOY);
    assert.equal(auto.manual, false);
    assert.deepEqual(auto.orden, auto.sugerido);
    const propio = ordenFinal(cv, { orden: MANUAL }, HOY);
    assert.equal(propio.manual, true);
    assert.deepEqual(propio.orden, MANUAL);
    assert.deepEqual(propio.sugerido, auto.sugerido);                   // el sugerido sigue calculándose aparte
    const vuelta = ordenFinal(cv, { orden: null }, HOY);
    assert.equal(vuelta.manual, false);
    assert.deepEqual(vuelta.orden, auto.sugerido);
});
test('con orden manual, el sugerido se actualiza si cambian los datos, pero el orden impreso no se mueve', () => {
    const poca = ordenFinal({ experiencias: [exp('agosto de 2026', 'noviembre de 2026')] }, { orden: MANUAL }, HOY);
    const mucha = ordenFinal({ experiencias: [exp('enero de 2022', '', { sigue: true })] }, { orden: MANUAL }, HOY);
    assert.deepEqual(poca.orden, mucha.orden);
    assert.notDeepEqual(poca.sugerido, mucha.sugerido);
});

test('con un estudio «En curso», Formación va primero y Experiencia sube encima de Proyectos', () => {
    const formacion = { estudios: [{ programa: 'Sistemas', institucion: 'UNI', situacion: 'curso' }] };
    const i = infoOrden({ formacion, experiencias: [exp('enero de 2025', 'diciembre de 2025')] }, HOY);
    assert.deepEqual(i.orden, ['perfil', 'formacion', 'experiencia', 'proyectos', 'certificaciones', 'habilidades', 'idiomas']);
    assert.deepEqual(ordenSugerido(36, true), ['perfil', 'formacion', 'experiencia', 'certificaciones', 'proyectos', 'habilidades', 'idiomas']);
    assert.deepEqual(ordenSugerido(4, true), ordenSugerido(4));
    const egresado = { estudios: [{ programa: 'Sistemas', institucion: 'UNI', situacion: 'egresado' }] };
    assert.equal(infoOrden({ formacion: egresado, experiencias: [exp('enero de 2025', 'diciembre de 2025')] }, HOY).orden[1], 'experiencia');
});
