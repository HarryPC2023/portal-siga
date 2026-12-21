// js/cv-fecha-mes-anio.js — Fecha con mes y año en desplegables, compartida por Experiencia y Proyectos (un solo lugar para arreglarla).
// Lo guardado sigue siendo texto: «marzo de 2025» o solo «2025». Un texto antiguo que no sea mes y año se conserva en «raw» y se puede reemplazar.
// Cada pantalla pone sus propias clases de estilo y decide qué hacer cuando la fecha cambia; aquí no hay nada visual propio.
import { leerFecha, MESES } from './cv-fecha-texto.js?v=1';
import { el } from './cv-base.js?v=5';

export { MESES, leerFecha, escribirFecha } from './cv-fecha-texto.js?v=1';
const anioActual = () => new Date().getFullYear();

// Los controles de una fecha: [mes, año] o, si el texto es antiguo, [campo de texto, «Elegir mes y año»]. «f» es { m, a, raw } y se modifica aquí mismo.
// opciones: etiqueta · apagado · claseMes · claseAnio · claseNumero · claseRaw · claseBoton · alCambiar() cada vez que cambia · alRepintar() cuando hay que redibujar la pantalla · avisar(texto)
// El año va del actual a 1980; «Otro año…» permite escribir cualquier año entre 1900 y 2099.
export function selectoresFecha(f, { etiqueta, apagado, claseMes, claseAnio, claseNumero, claseRaw, claseBoton, alCambiar, alRepintar, avisar }) {
    if (f.raw) {
        const inp = el('input', { type: 'text', class: claseRaw, autocomplete: 'off', 'aria-label': etiqueta, disabled: apagado });
        inp.value = f.raw;
        inp.addEventListener('change', () => { Object.assign(f, leerFecha(inp.value)); alCambiar(); alRepintar(); });
        const boton = el('button', { type: 'button', class: claseBoton, text: 'Elegir mes y año', disabled: apagado, onclick: () => { Object.assign(f, { m: '', a: '', raw: '' }); alCambiar(); alRepintar(); } });
        return [inp, boton];
    }
    const mes = el('select', { class: claseMes, 'aria-label': 'Mes de ' + etiqueta.toLowerCase(), disabled: apagado },
        el('option', { value: '', text: 'Mes' }), ...MESES.map((m, i) => el('option', { value: String(i), text: m[0].toUpperCase() + m.slice(1) })));
    mes.value = f.m;
    mes.addEventListener('change', () => { f.m = mes.value; alCambiar(); });
    const dentro = (v) => Number(v) >= 1980 && Number(v) <= anioActual();
    const anio = el('select', { class: claseAnio, 'aria-label': 'Año de ' + etiqueta.toLowerCase(), disabled: apagado }, el('option', { value: '', text: 'Año' }));
    if (f.a && !dentro(f.a)) anio.append(el('option', { value: f.a, text: f.a }));
    for (let a = anioActual(); a >= 1980; a--) anio.append(el('option', { value: String(a), text: String(a) }));
    anio.append(el('option', { value: '__otro', text: 'Otro año…' }));
    anio.value = f.a || '';
    anio.addEventListener('change', () => {
        if (anio.value !== '__otro') { f.a = anio.value; alCambiar(); return; }
        const n = el('input', { type: 'number', class: claseNumero, min: '1900', max: '2099', step: '1', inputmode: 'numeric', placeholder: '1900–2099', 'aria-label': 'Año de ' + etiqueta.toLowerCase() });
        n.addEventListener('change', () => {
            const v = Number(n.value);
            if (v >= 1900 && v <= 2099 && Number.isInteger(v)) f.a = String(v); else { n.value = ''; f.a = ''; avisar('Escribe un año entre 1900 y 2099.'); }
            alCambiar();
        });
        anio.replaceWith(n); n.focus();
    });
    return [mes, anio];
}
