// js/cv-secciones.js — Pantalla de Datos básicos del CV Profesional y ayudas de carrera (Formación académica vive en cv-pantalla-union.js, junto con Datos básicos; Perfil profesional tiene su pantalla propia en cv-pantalla-perfil.js).

import { CLAVE_DATOS } from './desarrollo-estado.js?v=3';
import { FACULTADES } from '../intranotas/facultades-datos.js';
import { campo, el } from './cv-base.js?v=3';
import { APOYO_CORREO, avisoCorreo, avisoGithub, avisoLinkedin, avisoTelefono, normalizarEnlace, normalizarTelefono } from './cv-datos.js?v=1';
import { tarjetaContacto } from './cv-datos-tarjeta.js?v=1';

// El perfil de SIGA guarda la carrera por su id («sistemas»); aquí se convierte en su nombre completo («Ingeniería de Sistemas»).
// Todas las carreras de la UNI (nombre completo), con su facultad como descripción en la lista.
const CARRERAS = FACULTADES.flatMap((f) => f.carreras.map((c) => ({ nombre: c.nombre, facultad: f.nombre })));
export const listaCarreras = { catalogo: CARRERAS.map((c) => c.nombre), descripcion: (n) => (CARRERAS.find((c) => c.nombre === n) || {}).facultad || '' };
export const resolverCarrera = (id) => { for (const f of FACULTADES) { const c = f.carreras.find((x) => x.id === id); if (c) return c.nombre; } return ''; };
// ───────────── contenido de cada paso ─────────────
export function pasoDatos() {
    const c = CLAVE_DATOS;
    const ayudaLinkedin = el('details', { class: 'dpc-ayuda-enlace' },
        el('summary', { text: '¿Cómo copio mi enlace de LinkedIn?' }),
        el('ol', {},
            el('li', { text: 'Abre linkedin.com en el navegador (también sirve el del celular) e inicia sesión.' }),
            el('li', { text: 'Entra a tu perfil.' }),
            el('li', { text: 'Copia la dirección de la barra del navegador y pégala aquí: SIGA quita lo que sobra.' })));
    const campoLinkedin = campo({ clave: c, nombre: 'linkedin', etiqueta: 'LinkedIn', opcional: true, placeholder: 'linkedin.com/in/tu-usuario', ayuda: 'Si no tienes, déjalo vacío.', ayudaReemplazable: true, validar: avisoLinkedin, normalizar: normalizarEnlace, extra: { inputmode: 'url' } });
    campoLinkedin.append(ayudaLinkedin);
    const campos = el('div', { class: 'dpc-datos-campos' },
        campo({ clave: c, nombre: 'nombre', etiqueta: 'Nombre completo', placeholder: 'Nombre y apellidos', extra: { autocomplete: 'name' } }),
        campo({ clave: c, nombre: 'correo', etiqueta: 'Correo electrónico', placeholder: 'nombre.apellido@correo.com', tipo: 'email', extra: { autocomplete: 'email' }, ayuda: APOYO_CORREO, ayudaReemplazable: true, validar: avisoCorreo }),
        campo({ clave: c, nombre: 'telefono', etiqueta: 'Teléfono', placeholder: '987 654 321', tipo: 'tel', extra: { autocomplete: 'tel' }, validar: avisoTelefono, normalizar: normalizarTelefono }),
        campoLinkedin,
        campo({ clave: c, nombre: 'github', etiqueta: 'GitHub', opcional: true, placeholder: 'github.com/tu-usuario', ayuda: 'Si no tienes, déjalo vacío.', ayudaReemplazable: true, validar: avisoGithub, normalizar: normalizarEnlace, extra: { inputmode: 'url' } }),
        campo({ clave: c, nombre: 'distrito', etiqueta: 'Distrito', opcional: true, placeholder: 'Por ejemplo: Rímac' }));
    // Tarjeta de contacto en vivo: lee lo que hay en los campos (también cuando llega algo de otro dispositivo).
    const { raiz: tarjeta, pintar } = tarjetaContacto((k) => { const i = campos.querySelector(`[data-campo="${k}"]`); return i ? i.value : ''; });
    const caja = el('div', { class: 'dpc-datos', 'data-pinta': '' }, campos, tarjeta);
    caja._pintar = pintar;
    campos.addEventListener('input', pintar);
    pintar();
    return caja;
}
