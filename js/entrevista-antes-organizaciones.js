// js/entrevista-antes-organizaciones.js — «Mis organizaciones»: fichas de investigación y registros de entrevista (pantalla).
//
// Se usa en «Antes» (modo 'antes': se abre la preparación) y en «Después» (modo 'despues': se abren los registros). Es la MISMA lista.
// Se guarda sola mientras se escribe. Eliminar (ficha o registro) pide confirmar en la misma pantalla y deja «Deshacer», que restaura desde
// una copia en MEMORIA de esta visita: no depende de que la sincronización haya terminado. Nada se guarda por el alumno sin que lo escriba.
import {
    MAX_ORGANIZACIONES, MAX_REGISTROS, MAX_NOMBRE, MAX_ETIQUETA, MAX_CAMPO_ORG, MAX_NOTA, CAMPOS_ORG, CAMPOS_REGISTRO, AVISO_PRIVACIDAD,
    MENSAJE_TOPE_ORGANIZACIONES, MENSAJE_TOPE_REGISTROS, organizacionNueva, registroNuevo, idNuevo, estadoContador, puedeAgregarOrganizacion, puedeAgregarRegistro,
} from './entrevista-organizaciones-nucleo.js?v=1';

const ESPERA_GUARDAR = 700;
const MAX_PAPELERA = 10;

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}
const copiar = (x) => JSON.parse(JSON.stringify(x));

// datos = crearEntrevistaEstado(...). modo = 'antes' | 'despues'.
export function crearOrganizaciones({ datos, modo }) {
    const ui = { items: datos.leerOrganizaciones(), nueva: null, abierta: null, confirmando: null, papelera: [], pendiente: null, temporizador: null, partes: new Set(), mensaje: '' };
    const raiz = el('section', { class: 'eo' });
    const todas = () => (ui.nueva ? [ui.nueva, ...ui.items] : ui.items);
    const esDespues = modo === 'despues';

    // ───────── guardado ─────────
    function estadoDe(id) { return raiz.querySelector(`[data-estado="${id}"]`); }
    function decir(id, t) { const m = estadoDe(id); if (m) m.textContent = t; }
    function guardar(f) {
        clearTimeout(ui.temporizador); ui.temporizador = null;
        if (ui.pendiente === f) ui.pendiente = null;
        const r = datos.guardarOrganizacion(f);
        if (!r.ok) {
            decir(f.id, r.motivo === 'tope' ? MENSAJE_TOPE_ORGANIZACIONES : 'No se pudo guardar. Revisa tu conexión y sigue escribiendo: se intentará de nuevo.');
            return false;
        }
        if (r.vacia) { decir(f.id, 'Escribe el nombre de la organización para que se guarde.'); return true; }
        f.actualizado = r.organizacion.actualizado;
        if (ui.nueva === f) { ui.nueva = null; ui.items.unshift(f); }
        decir(f.id, 'Guardado');
        const t = raiz.querySelector(`[data-titulo="${f.id}"]`); if (t) t.textContent = f.nombre || 'Organización sin nombre';
        return true;
    }
    function programar(f) {
        ui.pendiente = f;
        clearTimeout(ui.temporizador);
        decir(f.id, 'Guardando…');
        ui.temporizador = setTimeout(() => guardar(f), ESPERA_GUARDAR);
    }
    const guardarPendiente = () => { if (ui.pendiente) guardar(ui.pendiente); };

    // ───────── piezas ─────────
    // Cuadro de texto con contador: aparece al acercarse al máximo y dice claro cuándo se llegó. El navegador impide escribir más (maxlength).
    function campo({ id, etiqueta, ayuda, max, valor, linea = false, alCambiar }) {
        const cont = el('span', { class: 'eo-cont', 'aria-live': 'polite' });
        const mostrar = (v) => { const e = estadoContador(v.length, max); cont.textContent = e.texto; cont.className = 'eo-cont' + (e.nivel ? ' eo-cont-' + e.nivel : ''); };
        const ctl = linea
            ? el('input', { type: 'text', id, maxlength: String(max), value: valor, placeholder: ayuda || '', autocomplete: 'off' })
            : el('textarea', { id, maxlength: String(max), placeholder: ayuda || '' });
        if (!linea) ctl.value = valor;
        ctl.addEventListener('input', () => { mostrar(ctl.value); alCambiar(ctl.value); });
        mostrar(valor);
        return el('div', { class: 'eo-campo' }, el('label', { for: id, text: etiqueta }), ctl, cont);
    }
    const parte = (clave, titulo, abiertaPorDefecto, ...hijos) => {
        const d = el('details', { class: 'eo-parte' }, el('summary', { text: titulo }), ...hijos);
        d.open = ui.partes.has(clave) || (!ui.partes.has('visto:' + clave) && abiertaPorDefecto);
        d.addEventListener('toggle', () => { ui.partes.add('visto:' + clave); if (d.open) ui.partes.add(clave); else ui.partes.delete(clave); });
        return d;
    };
    const confirmacion = (texto, etiquetaSi, alSi, alNo) => {
        const si = el('button', { type: 'button', class: 'eo-btn eo-btn-rojo', text: etiquetaSi });
        const no = el('button', { type: 'button', class: 'eo-btn', text: 'Cancelar' });
        si.addEventListener('click', alSi); no.addEventListener('click', alNo);
        return el('div', { class: 'eo-confirma', role: 'alertdialog', 'aria-label': 'Confirmar eliminación' }, el('p', { text: texto }), el('div', { class: 'eo-fila' }, si, no));
    };

    // ───────── registros de entrevista ─────────
    function bloqueRegistro(f, r, i) {
        const caja = el('article', { class: 'eo-registro' },
            el('h4', { text: `Entrevista ${i + 1}${r.etiqueta ? ' · ' + r.etiqueta : ''}` }));
        caja.append(campo({ id: `eo-${f.id}-${r.id}-e`, etiqueta: 'Puesto o proceso (opcional)', ayuda: 'Para distinguir esta entrevista de otra de la misma organización', max: MAX_ETIQUETA, valor: r.etiqueta, linea: true,
            alCambiar: (v) => { r.etiqueta = v; const h = caja.querySelector('h4'); h.textContent = `Entrevista ${i + 1}${v.trim() ? ' · ' + v.trim() : ''}`; programar(f); } }));
        CAMPOS_REGISTRO.forEach((c) => caja.append(campo({ id: `eo-${f.id}-${r.id}-${c.id}`, etiqueta: c.etiqueta, ayuda: c.ayuda, max: MAX_NOTA, valor: r[c.id], alCambiar: (v) => { r[c.id] = v; programar(f); } })));
        if (ui.confirmando && ui.confirmando.tipo === 'reg' && ui.confirmando.regId === r.id) {
            caja.append(confirmacion('Se elimina solo este registro de entrevista. Podrás deshacerlo mientras sigas en esta página.', 'Sí, eliminar este registro',
                () => eliminarRegistro(f, r), () => { ui.confirmando = null; pintar(); }));
        } else {
            const b = el('button', { type: 'button', class: 'eo-btn eo-btn-borrar', text: 'Eliminar registro' });
            b.addEventListener('click', () => { guardarPendiente(); ui.confirmando = { tipo: 'reg', id: f.id, regId: r.id }; pintar(); });
            caja.append(el('div', { class: 'eo-fila' }, b));
        }
        return caja;
    }
    function bloqueRegistros(f) {
        const lleno = !puedeAgregarRegistro(f.registros.length);
        const nuevo = el('button', { type: 'button', class: 'eo-btn', text: 'Añadir registro de entrevista', disabled: lleno });
        nuevo.addEventListener('click', () => {
            if (lleno) return;
            if (f === ui.nueva && !f.nombre.trim()) { decir(f.id, 'Escribe primero el nombre de la organización.'); return; }
            const r = registroNuevo(idNuevo());
            f.registros.push(r); ui.partes.add(f.id + ':reg'); pintar();
            const c = raiz.querySelector(`#eo-${f.id}-${r.id}-e`); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.focus({ preventScroll: true }); }
        });
        return parte(f.id + ':reg', `Después de la entrevista (${f.registros.length} de ${MAX_REGISTROS})`, esDespues,
            el('p', { class: 'eo-privacidad', text: AVISO_PRIVACIDAD }),
            f.registros.length ? f.registros.map((r, i) => bloqueRegistro(f, r, i)) : el('p', { class: 'eo-ayuda', text: 'Aún no registras ninguna entrevista con esta organización.' }),
            lleno ? el('p', { class: 'eo-tope', role: 'status', text: MENSAJE_TOPE_REGISTROS }) : null,
            el('div', { class: 'eo-fila' }, nuevo));
    }

    // ───────── ficha ─────────
    function tarjeta(f) {
        const abierta = ui.abierta === f.id;
        const cab = el('button', { type: 'button', class: 'eo-card-cab', 'aria-expanded': String(abierta) },
            el('span', {}, el('i', { class: 'eo-flecha', text: abierta ? '▾' : '▸' }), el('span', { 'data-titulo': f.id, text: f.nombre || 'Organización sin nombre' })),
            el('span', { class: 'eo-meta', text: f.registros.length ? `${f.registros.length} ${f.registros.length === 1 ? 'entrevista' : 'entrevistas'}` : 'Sin entrevistas registradas' }));
        cab.addEventListener('click', () => { guardarPendiente(); ui.confirmando = null; ui.abierta = abierta ? null : f.id; pintar(); });
        const card = el('article', { class: 'eo-card' + (abierta ? ' eo-card-abierta' : ''), id: 'org-' + f.id }, cab);
        if (!abierta) return card;

        const cuerpo = el('div', { class: 'eo-cuerpo' });
        cuerpo.append(campo({ id: `eo-${f.id}-n`, etiqueta: 'Nombre de la organización', ayuda: 'Solo el nombre: es lo único necesario para guardar la ficha', max: MAX_NOMBRE, valor: f.nombre, linea: true,
            alCambiar: (v) => { f.nombre = v; programar(f); } }));
        cuerpo.append(parte(f.id + ':prep', 'Lo que investigué', !esDespues,
            CAMPOS_ORG.map((c) => campo({ id: `eo-${f.id}-${c.id}`, etiqueta: c.etiqueta, ayuda: c.ayuda, max: MAX_CAMPO_ORG, valor: f[c.id], alCambiar: (v) => { f[c.id] = v; programar(f); } }))));
        cuerpo.append(bloqueRegistros(f));

        const estado = el('span', { class: 'eo-estado', 'data-estado': f.id, role: 'status', text: f.nombre.trim() ? 'Todo es opcional salvo el nombre. Se guarda solo.' : 'Escribe el nombre de la organización para que se guarde.' });
        const pie = el('div', { class: 'eo-pie' }, estado);
        if (ui.confirmando && ui.confirmando.tipo === 'org' && ui.confirmando.id === f.id) {
            const n = f.registros.length;
            pie.append(confirmacion(`Se elimina esta ficha${n ? ' y sus ' + n + (n === 1 ? ' registro' : ' registros') + ' de entrevista' : ''}. Podrás deshacerlo mientras sigas en esta página.`, 'Sí, eliminar esta organización',
                () => eliminarOrganizacion(f), () => { ui.confirmando = null; pintar(); }));
        } else {
            const b = el('button', { type: 'button', class: 'eo-btn eo-btn-borrar', text: 'Eliminar organización' });
            b.addEventListener('click', () => {
                if (ui.nueva === f && !ui.items.includes(f)) { ui.nueva = null; ui.abierta = null; pintar(); return; }   // nunca se guardó: no hay nada que confirmar
                guardarPendiente(); ui.confirmando = { tipo: 'org', id: f.id }; pintar();
            });
            pie.append(b);
        }
        cuerpo.append(pie);
        card.append(cuerpo);
        return card;
    }

    // ───────── eliminar y deshacer ─────────
    function guardarPapelera(entrada) { ui.papelera.push(entrada); if (ui.papelera.length > MAX_PAPELERA) ui.papelera.shift(); }
    function eliminarOrganizacion(f) {
        clearTimeout(ui.temporizador); ui.temporizador = null; if (ui.pendiente === f) ui.pendiente = null;
        const copia = copiar(f);                                                     // se conserva en memoria ANTES de borrar
        const r = datos.borrarOrganizacion(f.id);
        ui.confirmando = null;
        if (!r.ok) { ui.mensaje = 'No se pudo eliminar la organización. Inténtalo de nuevo.'; pintar(); return; }
        ui.items = ui.items.filter((x) => x.id !== f.id); ui.abierta = null;
        guardarPapelera({ tipo: 'org', nombre: f.nombre, ficha: copia });
        ui.mensaje = ''; pintar();
    }
    function eliminarRegistro(f, r) {
        const i = f.registros.findIndex((x) => x.id === r.id);
        ui.confirmando = null;
        if (i < 0) { pintar(); return; }
        const copia = copiar(r);
        f.registros.splice(i, 1);
        guardarPapelera({ tipo: 'reg', orgId: f.id, nombre: f.nombre, registro: copia, indice: i });
        if (!guardar(f)) { f.registros.splice(i, 0, r); ui.papelera.pop(); ui.mensaje = 'No se pudo eliminar el registro. Inténtalo de nuevo.'; }
        else ui.mensaje = '';
        pintar();
    }
    function deshacer() {
        const e = ui.papelera[ui.papelera.length - 1];
        if (!e) return;
        if (e.tipo === 'org') {
            const r = datos.guardarOrganizacion(e.ficha);
            if (!r.ok) { ui.mensaje = r.motivo === 'tope' ? MENSAJE_TOPE_ORGANIZACIONES + ' Tu ficha eliminada sigue en esta página: elimina otra y vuelve a pulsar «Deshacer».' : 'No se pudo restaurar la organización. Inténtalo de nuevo.'; pintar(); return; }
            ui.papelera.pop(); ui.items = datos.leerOrganizaciones(); ui.abierta = e.ficha.id; ui.mensaje = '';
        } else {
            const f = ui.items.find((x) => x.id === e.orgId);
            if (!f) { ui.papelera.pop(); ui.mensaje = 'No se puede restaurar el registro porque esa organización ya no existe.'; pintar(); return; }
            if (!puedeAgregarRegistro(f.registros.length)) { ui.mensaje = MENSAJE_TOPE_REGISTROS + ' Tu registro eliminado sigue en esta página: elimina otro y vuelve a pulsar «Deshacer».'; pintar(); return; }
            f.registros.splice(Math.min(e.indice, f.registros.length), 0, e.registro);
            if (!guardar(f)) { f.registros = f.registros.filter((x) => x.id !== e.registro.id); ui.mensaje = 'No se pudo restaurar el registro. Inténtalo de nuevo.'; pintar(); return; }
            ui.papelera.pop(); ui.abierta = f.id; ui.partes.add(f.id + ':reg'); ui.mensaje = '';
        }
        pintar();
    }

    // ───────── pantalla ─────────
    function pintar() {
        const lista = todas();
        const tope = !puedeAgregarOrganizacion(ui.items.length);
        const nueva = el('button', { type: 'button', class: 'eo-btn eo-btn-lleno', text: 'Añadir organización', disabled: tope && !ui.nueva });
        nueva.addEventListener('click', () => {
            if (!puedeAgregarOrganizacion(ui.items.length)) return;
            guardarPendiente();
            ui.nueva = organizacionNueva(idNuevo()); ui.abierta = ui.nueva.id; ui.confirmando = null; pintar();
            const c = raiz.querySelector(`#eo-${ui.nueva.id}-n`); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.focus({ preventScroll: true }); }
        });
        const e = ui.papelera[ui.papelera.length - 1];
        let aviso = null;
        if (e || ui.mensaje) {
            const texto = ui.mensaje || (e.tipo === 'org' ? `Se eliminó «${e.nombre || 'la organización'}».` : 'Se eliminó el registro de entrevista.');
            aviso = el('div', { class: 'eo-aviso', role: 'status' }, el('span', { text: texto }));
            if (e) { const d = el('button', { type: 'button', class: 'eo-btn', text: 'Deshacer' }); d.addEventListener('click', deshacer); aviso.append(d); }
        }
        const partes = [
            el('div', { class: 'eo-cab' },
                el('h3', { text: 'Mis organizaciones' }),
                el('span', { class: 'eo-cuenta', text: `${ui.items.length} de ${MAX_ORGANIZACIONES}` })),
            el('p', { class: 'eo-ayuda', text: esDespues
                ? 'Elige la organización de tu entrevista y anota lo vivido en «Después de la entrevista». Si no tienes su ficha, añádela: basta con el nombre.'
                : 'Una ficha por organización, con tus palabras. La puedes reutilizar para distintas oportunidades y aparece como apoyo en las preguntas sobre la organización de «Aprende a responder».' }),
            aviso,
            lista.length ? lista.map(tarjeta) : el('p', { class: 'eo-vacio', text: 'Todavía no tienes ninguna organización. Añade la primera: solo necesitas el nombre.' }),
            tope ? el('p', { class: 'eo-tope', role: 'status', text: MENSAJE_TOPE_ORGANIZACIONES }) : null,
            el('div', { class: 'eo-fila' }, nueva),
        ];
        raiz.replaceChildren(...partes.flat().filter(Boolean));
    }

    // Cambios que llegan de otro dispositivo: si se está escribiendo, no se pisa lo que hay en pantalla.
    datos.alCambiarOrganizaciones(() => {
        const escribiendo = ui.pendiente || (document.activeElement && document.activeElement.closest && document.activeElement.closest('.eo-cuerpo'));
        if (escribiendo) { ui.mensaje = 'Una ficha cambió desde otro dispositivo. Cuando termines de escribir, vuelve a abrir la página para verla.'; const a = raiz.querySelector('.eo-aviso'); if (a) a.firstChild.textContent = ui.mensaje; else pintar(); return; }
        ui.items = datos.leerOrganizaciones(); if (ui.abierta && !todas().some((x) => x.id === ui.abierta)) ui.abierta = null; pintar();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPendiente(); });
    window.addEventListener('pagehide', guardarPendiente);
    pintar();
    return { nodo: raiz, guardarPendiente };
}
