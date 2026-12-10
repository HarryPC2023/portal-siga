// js/cv-secciones.js — Pantallas de Datos básicos y Perfil profesional del CV Profesional (Formación académica vive en cv-pantalla-union.js, junto con Datos básicos).

import { CLAVE_DATOS, CLAVE_PERFIL } from './desarrollo-estado.js?v=3';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { armarBorradorPerfil } from './desarrollo-redaccion.js?v=2';
import { FACULTADES } from '../intranotas/facultades-datos.js';
import { $, ajustarCrecen, bloqueBorrador, botonCerrarGuia, campo, confirmarModal, el, entradaCrece, flush, ofertaAyuda } from './cv-base.js?v=3';
import { pintarChips } from './cv-habilidades.js?v=1';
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

// ───────────── Perfil profesional ─────────────
// La presentación es UN texto: lo que el alumno deja en el campo es lo que se guarda. El asistente solo propone un borrador.
const sumaTexto = (v) => [...String(v || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
let avisoGenericaVisto = false;    // el aviso de palabras genéricas sale una sola vez por visita

export function pasoPerfil() {
    const P = C.PERFIL, A = P.asistente, O = C.OFERTA_AYUDA, clave = CLAVE_PERFIL;
    const base = 'p-perfil';
    const semilla = sumaTexto((E.cv.formacion || {}).carrera);                  // el ejemplo cambia según la carrera, no se guarda
    const ejB = P.ejemplosBusca[semilla % P.ejemplosBusca.length];
    const nD = P.ejemplosDestacar.length;
    const ejD = [P.ejemplosDestacar[semilla % nD], P.ejemplosDestacar[(semilla + 1) % nD]].join(', ');

    const bienvenida = el('div', { class: 'dpc-bienvenida' }, el('strong', { text: P.bienvenida }), el('p', { text: P.bienvenidaTexto }));
    const areaCampo = campo({ clave, nombre: 'texto', etiqueta: P.etiqueta, area: true, placeholder: P.placeholder });
    const area = $('textarea', areaCampo); area.rows = 5;
    const avisoGen = el('small', { class: 'dp-ayuda', text: P.avisoGenerica, hidden: true });
    const avisoLargo = el('small', { class: 'dp-ayuda', hidden: true });

    // preguntas del asistente (solo vista; no se guardan)
    const gEst = entradaCrece({ id: `${base}-e`, autocomplete: 'off', placeholder: A.placeEstudia });
    let estTocado = false; gEst.addEventListener('input', () => { estTocado = true; });
    let seleccion = [];
    const chips = el('div', { class: 'dpc-opciones', role: 'group', 'aria-label': 'Elementos para destacar' });
    const ayudaDest = el('small', { class: 'dp-ayuda', text: A.ayudaDestacar });
    const avisoMax = el('small', { class: 'dp-ayuda', text: A.avisoMax, hidden: true });
    const gLibre = entradaCrece({ id: `${base}-l`, autocomplete: 'off', placeholder: 'Ej. ' + ejD });
    const gBusca = entradaCrece({ id: `${base}-b`, autocomplete: 'off', placeholder: 'Ej. ' + ejB });
    const borrador = el('div', { class: 'dpc-borrador', 'aria-live': 'polite' });
    const errGuia = el('small', { class: 'dp-error', role: 'alert', hidden: true });

    const pregunta = (id, etiqueta, entrada, ayuda, opc) => el('div', { class: 'dpc-pregunta' },
        el('label', { for: id }, etiqueta, opc ? el('span', { class: 'dp-opc', text: ' (opcional)' }) : null), entrada,
        ayuda ? el('small', { class: 'dp-ayuda', text: ayuda }) : null);

    const nombresPropios = () => {
        const vistos = new Set(), lista = [];
        [...(E.cv.proyectos || []), ...(E.cv.habilidades || [])].forEach((x) => {
            const n = String(x.nombre || '').trim(), k = n.toLowerCase();
            if (n && !vistos.has(k)) { vistos.add(k); lista.push(n); }
        });
        return lista.slice(0, 12);
    };
    const elementos = () => {
        const libres = gLibre.value.split(',').map((x) => x.trim()).filter(Boolean);
        const vistos = new Set(), todos = [];
        [...seleccion, ...libres].forEach((n) => { const k = n.toLowerCase(); if (!vistos.has(k)) { vistos.add(k); todos.push(n); } });
        return todos;
    };
    const pintarBorrador = () => {
        const todos = elementos();
        avisoMax.hidden = todos.length <= 3;
        const x = armarBorradorPerfil({ estudia: gEst.value, destacar: todos.slice(0, 3), busca: gBusca.value });
        borrador.textContent = x || 'Responde alguna pregunta y verás tu borrador aquí.';
        borrador.classList.toggle('vacio', !x);
        return x;
    };
    const pintarChips = () => {
        const propios = nombresPropios();
        seleccion = seleccion.filter((n) => propios.includes(n));
        chips.hidden = !propios.length;
        ayudaDest.textContent = propios.length ? A.ayudaDestacar : 'Aún no registraste proyectos ni habilidades. Escribe aquí lo que quieras destacar.';
        chips.replaceChildren(...propios.map((n) => {
            const b = el('button', { type: 'button', class: 'dpc-op' + (seleccion.includes(n) ? ' on' : ''), 'aria-pressed': seleccion.includes(n) ? 'true' : 'false', text: n });
            b.addEventListener('click', () => {
                seleccion = seleccion.includes(n) ? seleccion.filter((x) => x !== n) : [...seleccion, n];
                pintarChips(); pintarBorrador();
            });
            return b;
        }));
    };

    const guia = el('div', { class: 'dpc-guia', hidden: true },
        pregunta(`${base}-e`, A.pregEstudia, gEst, A.ayudaEstudia, true),
        pregunta(`${base}-l`, A.pregDestacar, el('div', {}, chips, ayudaDest, gLibre, avisoMax), A.ayudaLibre, true),
        pregunta(`${base}-b`, A.pregBusca, gBusca, A.ayudaBusca, true),
        bloqueBorrador(borrador, errGuia, 'perfil'),
        el('div', { class: 'dpc-acciones-guia' },
            el('button', { type: 'button', class: 'dp-btn dp-btn-primario', text: C.OFERTA_AYUDA.revisar, onclick: async () => {
                const x = pintarBorrador();
                if (!x) { errGuia.textContent = 'Responde al menos una pregunta para armar un borrador.'; errGuia.hidden = false; return; }
                if (area.value.trim() && !(await confirmarModal({ titulo: 'Reemplazar tu perfil', texto: 'Ya escribiste un perfil. Si usas el borrador, se reemplazará. Después podrás editarlo como quieras.', ok: 'Usar borrador' }))) return;
                area.value = x; area.dispatchEvent(new Event('input', { bubbles: true })); flush(clave);
                cerrar(); area.focus();
            } }),
            botonCerrarGuia(() => cerrar())));
    [gEst, gLibre, gBusca].forEach((n) => n.addEventListener('input', () => { errGuia.hidden = true; pintarBorrador(); }));

    const { boton, enlace } = ofertaAyuda(O.redactar, () => abrir());
    const revisarTexto = () => {
        const v = area.value, tiene = v.trim().length > 0, abierta = !guia.hidden;
        bienvenida.hidden = tiene;
        boton.hidden = tiene || abierta; enlace.hidden = !tiene || abierta;
        const hay = P.genericas.some((w) => new RegExp(`(^|[^a-záéíóúñ])${w}($|[^a-záéíóúñ])`, 'i').test(v));
        if (hay && !avisoGenericaVisto) { avisoGenericaVisto = true; avisoGen.hidden = false; } else if (!hay) avisoGen.hidden = true;
        const largo = v.trim().length > P.maxCaracteres;
        avisoLargo.hidden = !largo;
        if (largo) avisoLargo.textContent = `${v.trim().length} caracteres. ${P.avisoLargo}`;
    };
    function abrir() {
        const f = E.cv.formacion || {}, car = String(f.carrera || '').trim(), uni = String(f.universidad || '').trim();
        if (!estTocado) gEst.value = car ? (uni ? `${car} en ${uni}` : car) : '';
        pintarChips();
        guia.hidden = false; boton.setAttribute('aria-expanded', 'true'); revisarTexto(); pintarBorrador(); ajustarCrecen(guia); (gEst.value ? gLibre : gEst).focus();
    }
    function cerrar() { guia.hidden = true; boton.setAttribute('aria-expanded', 'false'); revisarTexto(); }
    area.addEventListener('input', revisarTexto);
    pintarChips(); pintarBorrador(); revisarTexto();
    const bloque = el('div', { 'data-pinta': '' }, bienvenida, areaCampo, avisoGen, avisoLargo, el('div', { class: 'dpc-caminos' }, boton, enlace), guia);
    bloque._pintar = revisarTexto;
    return bloque;
}

