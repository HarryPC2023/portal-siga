// js/cv-forma-aviso.js — Avisos de forma al escribir en el CV Profesional (la pantalla; las reglas están en js/cv-forma.js).
// Se engancha a un campo ya creado y devuelve la «zona» donde aparecen los mensajes, que quien llama pone justo debajo del campo.
//   · Todo campo: al salir, los espacios dobles se corrigen solos y se dice con una nota («Quité espacios dobles.»).
//   · Descripciones: además, un aviso bajo el campo (mayúsculas o minúsculas inusuales, «Responsable de…») con «Entendido» y «Está bien así».
// Nunca reescribe palabras. «Está bien así» se recuerda en este dispositivo, por campo y ligado al texto: si el texto cambia, se revisa de nuevo.
import { limpiarEspacios, avisoForma, firmaTexto } from './cv-forma.js?v=1';

const CLAVE_LS = 'siga:cv:forma-ok';
const leerOk = () => { try { return JSON.parse(localStorage.getItem(CLAVE_LS) || '{}') || {}; } catch (e) { return {}; } };
const guardarOk = (o) => { try { localStorage.setItem(CLAVE_LS, JSON.stringify(o)); } catch (e) { /* sin almacenamiento: el aviso volverá a salir, nada más */ } };

function h(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (v == null) continue; if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
    hijos.forEach((x) => { if (x) n.append(x); });
    return n;
}
const boton = (texto, clase, alClick) => { const b = h('button', { type: 'button', class: clase, text: texto }); b.addEventListener('click', alClick); return b; };

export function vigilarTexto(input, { id, descripcion = false, responsable = false, activo = () => true } = {}) {
    const zona = h('div', { class: 'dpc-forma', role: 'status', 'aria-live': 'polite' });
    const vaciar = () => zona.replaceChildren();
    input.addEventListener('input', () => { if (zona.firstChild) vaciar(); });
    input.addEventListener('blur', () => {
        if (!activo()) return;
        if (!zona.isConnected && input.parentNode) input.after(zona);     // si quien llama no la colocó, va justo debajo del campo
        vaciar();
        const antes = input.value, despues = limpiarEspacios(antes);
        let nota = null;
        if (despues !== antes) {
            input.value = despues;
            input.dispatchEvent(new Event('input', { bubbles: true }));     // para que cada pantalla guarde el texto ya limpio
            nota = h('div', { class: 'dpc-forma-ok' }, h('span', { class: 'dpc-forma-ico', 'aria-hidden': 'true', text: '✓' }), h('p', { text: 'Quité espacios dobles.' }));
        }
        const r = descripcion ? avisoForma(despues, { responsable }) : null;
        const llave = `${id}|${r ? r.tipo : ''}`, firma = firmaTexto(despues);
        if (nota) zona.append(nota);
        if (!r || leerOk()[llave] === firma) return;
        const aviso = h('div', { class: 'dpc-aviso' }, h('span', { class: 'dpc-forma-ico', 'aria-hidden': 'true', text: '!' }),
            h('div', {}, h('p', { text: r.msg }),
                h('div', { class: 'dpc-aviso-acc' },
                    boton('Entendido', 'dpc-aviso-b', () => { aviso.remove(); }),
                    boton('Está bien así', 'dpc-aviso-b pri', () => {
                        const ok = leerOk(); ok[llave] = firma; guardarOk(ok);
                        aviso.replaceWith(h('div', { class: 'dpc-forma-ok' }, h('span', { class: 'dpc-forma-ico', 'aria-hidden': 'true', text: '✓' }), h('p', { text: 'Listo. No volveré a avisarte de esto en este texto.' })));
                    }))));
        zona.append(aviso);
    });
    return zona;
}
