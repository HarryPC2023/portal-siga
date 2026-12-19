// js/cv-borrado.js — Borrar todo en el CV Profesional: el botón de cada sección y la zona «Borrar todo mi CV» (con confirmación y «Deshacer»).

import { CLAVE_DATOS, CLAVE_FORMACION, CLAVE_AJUSTES, CLAVE_PERFIL } from './desarrollo-estado.js?v=5';
import { E } from './cv-estado.js?v=2';
import { $$, D, el, esVacio, flushTodo, toast } from './cv-base.js?v=5';
import { COLECCION } from './cv-listas.js?v=5';
import { leerFoto, ponerFoto } from './cv-hoja.js?v=13';

// ───────────── borrar todo: por paso y de todo el CV (con confirmación y «Deshacer») ─────────────
export const BORRABLE = {
    datos: { claves: [CLAVE_DATOS] }, formacion: { claves: [CLAVE_FORMACION] }, perfil: { claves: [CLAVE_PERFIL] },
    proyectos: { tipo: 'proyecto' }, habilidades: { tipo: 'habilidad' }, certificaciones: { tipo: 'certificacion' }, experiencia: { tipo: 'experiencia' },
};
// Formación no se borra del todo: queda vacía y marcada, para que SIGA no vuelva a prellenarla sola (el botón «Restablecer datos de SIGA» sigue ahí).
const FORMACION_VACIA = { estudios: [], ordenManual: false, sinSiga: true };

// Lo que hay guardado en esos pasos: [{ clave, valor }]
function guardadoDe(ids, conAjustes) {
    const todo = D.leerCV(), res = [];
    for (const id of ids) {
        const b = BORRABLE[id]; if (!b) continue;
        if (b.claves) b.claves.forEach((clave) => { const v = D.leerClave(clave); if (v !== undefined) res.push({ clave, valor: JSON.parse(JSON.stringify(v)) }); });
        else (todo[COLECCION[b.tipo]] || []).forEach(({ id: eid, ...valor }) => res.push({ clave: D.claveDe(b.tipo, eid), valor: JSON.parse(JSON.stringify(valor)) }));
    }
    if (conAjustes) { const v = D.leerClave(CLAVE_AJUSTES); if (v !== undefined) res.push({ clave: CLAVE_AJUSTES, valor: JSON.parse(JSON.stringify(v)) }); }
    return res;
}

// Limpieza de lo que queda fuera de los pasos cuando se borra TODO el CV:
//  · conflictos guardados en la nube (red de seguridad de 7 días): se vacían apenas el borrado llegó a la nube;
//  · si no hubo red, queda una marca en este dispositivo y se reintenta al abrir el CV (reintentarLimpieza).
//  · el recordatorio local de avisos («Está bien así») también se borra: no guarda texto, solo huellas, pero se va con el resto.
const MARCA_LIMPIEZA = 'siga:cv:limpiar-conflictos';
export function reintentarLimpieza() {
    let hay = false;
    try { hay = localStorage.getItem(MARCA_LIMPIEZA) === '1'; } catch (e) { return; }
    if (!hay) return;
    D.limpiarConflictos().then((ok) => { if (ok) { try { localStorage.removeItem(MARCA_LIMPIEZA); } catch (e) { /* ignorar */ } } });
}
function limpiezaTotal() {
    try { localStorage.removeItem('siga:cv:forma-ok'); localStorage.setItem(MARCA_LIMPIEZA, '1'); } catch (e) { /* ignorar */ }
    reintentarLimpieza();
}

function borrarPasos(ids, { nombre, mensaje, conAjustes, conFoto }) {
    flushTodo();
    const snap = guardadoDe(ids, conAjustes);
    const foto = conFoto ? leerFoto() : null;          // «Borrar todo mi CV» también quita la foto de este dispositivo (y «Deshacer» la devuelve)
    if (!foto && !snap.some((x) => !esVacio({ ...x.valor, sinSiga: false }))) { toast({ id: 'borrado', texto: `No hay nada escrito en ${nombre}.` }); return; }
    for (const { clave } of snap) {
        if (clave === CLAVE_FORMACION) D.guardarClave(clave, { ...FORMACION_VACIA });
        else D.borrarClave(clave);
    }
    if (foto) ponerFoto(null);
    if (conFoto) limpiezaTotal();                       // solo en «Borrar todo mi CV» (conFoto marca el borrado total)
    E.cv = D.leerCV(); E.alRefrescar(); E.alDibujarPaso();
    toast({ id: 'borrado', texto: mensaje || `Listo. Se borró lo de ${nombre}.`, boton: 'Deshacer', alBoton: () => {
        for (const { clave, valor } of snap) D.guardarClave(clave, valor);
        if (foto) ponerFoto(foto);
        E.cv = D.leerCV(); E.alRefrescar(); E.alDibujarPaso();
    } });
}

// Pide confirmar ahí mismo (sin ventana emergente), justo debajo de `ancla`.
function confirmarBorrado(ancla, { ids, nombre, titulo, texto, mensaje, conAjustes, conFoto }) {
    $$('.dpc-conf-borrar').forEach((n) => n.remove());
    const bNo = el('button', { type: 'button', class: 'dp-btn', text: 'Cancelar' });
    const bSi = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Sí, borrar' });
    const caja = el('div', { class: 'dpc-conf-borrar', role: 'alertdialog', 'aria-label': titulo },
        el('strong', { text: titulo }), el('p', { text: texto }), el('div', { class: 'dp-acciones' }, bSi, bNo));
    bNo.addEventListener('click', () => { caja.remove(); if (ancla.focus) ancla.focus(); });
    bSi.addEventListener('click', () => { caja.remove(); borrarPasos(ids, { nombre, mensaje, conAjustes, conFoto }); });
    ancla.after(caja);
    bNo.focus();
}

export function botonBorrarPaso(p, nav) {
    const lista = !!BORRABLE[p.id].tipo;
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo' });
    b.addEventListener('click', () => confirmarBorrado(nav, {
        ids: [p.id], nombre: p.titulo,
        titulo: `¿Borrar todo lo que escribiste en ${p.titulo}?`,
        texto: (lista ? 'Se quitan todos los elementos de esta lista en este CV.' : 'Se vacían estos campos en este CV.') + (p.id === 'formacion' ? ' Tu perfil de SIGA no se modifica.' : '') + ' Después tendrás unos segundos para deshacerlo.',
    }));
    return b;
}

// Lo que se borra al vaciar todo el CV y lo que dice la confirmación (la usan la zona de Revisión y el enlace de la pantalla principal).
const BORRAR_TODO = {
    ids: Object.keys(BORRABLE), nombre: 'tu CV', conAjustes: true, conFoto: true, mensaje: 'Listo. Se borró todo tu CV.',
    titulo: '¿Borrar todo tu CV?',
    texto: 'Se vacían todos los pasos y se quita tu foto. Lo escrito se borra de tu cuenta, así que desaparece también en tu celular y en tus otros dispositivos. La foto solo se guardaba en este dispositivo: si la subiste en otro, quítala allí. Tus archivos personales no se tocan. Después tendrás unos segundos para deshacerlo.',
};

// Enlace discreto para la pantalla principal: la confirmación aparece justo debajo y dice qué se borra.
export function enlaceBorrarTodo() {
    const b = el('button', { type: 'button', class: 'hub-borrar', text: 'Borrar todo mi CV' });
    const caja = el('div', { class: 'hub-borrar-caja' }, b);
    b.addEventListener('click', () => confirmarBorrado(b, BORRAR_TODO));
    return caja;
}

export function zonaBorrarTodo() {
    const b = el('button', { type: 'button', class: 'dp-btn dp-btn-borrar', text: 'Borrar todo mi CV' });
    b.addEventListener('click', () => confirmarBorrado(b, BORRAR_TODO));
    return el('div', { class: 'dpc-zona-borrar' },
        el('strong', { text: '¿Quieres empezar de cero?' }),
        el('p', { class: 'dp-suave', text: 'Borra todo lo escrito en todos los pasos (datos, formación, proyectos, habilidades, certificaciones, experiencia y perfil) y también tu foto.' }), b);
}


