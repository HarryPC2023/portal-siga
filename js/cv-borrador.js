// js/cv-borrador.js — Borrador de lo que se está escribiendo y todavía no se guardó (Experiencia y Certificaciones).
// Vive solo en este dispositivo, separado por cuenta: sirve para no perder el texto al usar «atrás», recargar o salir.
// No es parte del CV: nada se imprime ni se sincroniza hasta que la persona pulsa su botón de guardar o añadir.
import { SigaEstado } from './sync-estado.js?v=1';

const clave = (seccion) => `siga:cv:borrador:${(SigaEstado.uid && SigaEstado.uid()) || 'local'}:${seccion}`;

export function leerBorrador(seccion) {
    try { return JSON.parse(localStorage.getItem(clave(seccion)) || 'null'); } catch (e) { return null; }
}
export function guardarBorrador(seccion, valor) {
    try { localStorage.setItem(clave(seccion), JSON.stringify(valor)); } catch (e) { /* sin almacenamiento: no hay borrador */ }
}
export function quitarBorrador(seccion) {
    try { localStorage.removeItem(clave(seccion)); } catch (e) { /* ignorar */ }
}
