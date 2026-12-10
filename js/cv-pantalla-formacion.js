// js/cv-pantalla-formacion.js — Pantalla propia de «Formación académica»: credencial en vivo, detalles opcionales que suman
// (promedio, tercio superior, beca o mención, tesis o proyecto de grado, cursos relevantes y «Otro detalle») y dos vistas:
// «Así sale en tu CV» y «Así lo lee un programa». Los datos viven en la misma clave de siempre (cv:formacion): lo ya guardado
// se conserva y los datos nuevos (tercio, beca, tesis, otros) se guardan junto a ellos. La credencial es solo de pantalla: no sale en el CV.
// El director (cv-profesional.js) la dibuja en #dpPantalla, igual que «Datos básicos».
import { supabase } from './auth-siga.js?v=9';
import { CLAVE_FORMACION } from './desarrollo-estado.js?v=3';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { leerDatosSiga } from './desarrollo-siga.js?v=1';
import { $, D, campo, confirmarModal, el, flush, limpiarSucios, sincronizarCampos } from './cv-base.js?v=3';
import { listaCarreras, resolverCarrera } from './cv-secciones.js?v=3';
import { periodoFormacion, lineasFormacion } from './cv-documento.js?v=6';
import { botonBorrarPaso } from './cv-borrado.js?v=1';

const c = CLAVE_FORMACION;
const F = C.FORMACION;
const MAX_OTROS = 6;
const DETALLES = [
    { k: 'promedio', t: 'Promedio', color: '#2F6BFF' },
    { k: 'tercio', t: 'Tercio superior', color: '#00A86B' },
    { k: 'beca', t: 'Beca o mención', color: '#D97800' },
    { k: 'tesis', t: 'Tesis o proyecto de grado', color: '#7A1CFF' },
    { k: 'cursos', t: 'Cursos relevantes', color: '#B8860B' },
];
const sumaTexto = (v) => [...String(v || '')].reduce((a, ch) => a + ch.charCodeAt(0), 0);

// Avisos junto a los años: solo orientan, nunca impiden escribir.
const avisoAnio = (v) => (String(v).trim() && !/^\d{4}$/.test(String(v).trim()) ? { nivel: 'aviso', mensaje: 'Escribe el año con 4 dígitos, por ejemplo 2027.' } : null);
const avisoOrden = (entradaIngreso, egreso) => {
    const i = String(entradaIngreso ? entradaIngreso.value : '').trim(), e = String(egreso).trim();
    return /^\d{4}$/.test(i) && /^\d{4}$/.test(e) && Number(e) < Number(i) ? { nivel: 'error', mensaje: 'El año de egreso es anterior al de ingreso.' } : null;
};
const otrosGuardados = () => {
    const l = (D.leerClave(c) || {}).otros;
    return (Array.isArray(l) ? l : []).slice(0, MAX_OTROS).map((o) => ({ titulo: String((o && o.titulo) || ''), texto: String((o && o.texto) || '') }));
};
const noVacio = (o) => o.titulo.trim() || o.texto.trim();

// p = paso de C.PASOS · alHub() vuelve a «Mis secciones» · alAbrir(id) abre la sección sugerida por «Continuar con…».
export function pantallaFormacion(p, { alHub, alAbrir }) {
    let caja = null;                                              // raíz de los campos; se asigna al final
    const leer = (k) => { const i = caja && $(`[data-campo="${k}"]`, caja); return i ? i.value : ''; };

    // ───────────── prellenado desde SIGA (igual que antes: solo copia, nunca pisa lo escrito) ─────────────
    const marca = el('span', { class: 'dp-etiqueta-siga', 'data-marca-siga': '' });
    const actualizarMarca = () => { marca.hidden = !(D.leerClave(c) || {}).desdeSiga; marca.textContent = 'Prellenado desde SIGA · editable'; };
    actualizarMarca();
    const restablecer = el('button', {
        type: 'button', class: 'dp-btn dp-btn-chico', text: 'Restablecer datos de SIGA',
        onclick: async () => {
            const s = await leerDatosSiga(supabase, { resolverCarrera });
            const nombres = [s.universidad && 'universidad', s.carrera && 'carrera', s.ingreso && 'año de ingreso'].filter(Boolean);
            const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
            const si = await confirmarModal({
                titulo: 'Restablecer datos de SIGA',
                texto: `Volveremos a copiar de tu perfil de SIGA: ${lista}. Lo que hayas editado en esos campos se reemplazará. Tus detalles y tus cursos no cambian, y tu perfil de SIGA tampoco.`,
                ok: 'Restablecer',
            });
            if (!si) return;
            flush(c);
            const actual = D.leerClave(c) || {};
            const nuevo = { ...actual, universidad: s.universidad || actual.universidad || '', carrera: s.carrera || actual.carrera || '', ingreso: s.ingreso || actual.ingreso || '', desdeSiga: true, sinSiga: false };
            limpiarSucios(c);
            D.guardarClave(c, nuevo);
            E.alRefrescar();
            sincronizarCampos($('#dpPantalla'));
            actualizarMarca();
        },
    });
    const previo = D.leerClave(c);
    if (previo === undefined || (!String(previo.carrera || '').trim() && !previo.sinSiga)) {
        leerDatosSiga(supabase, { resolverCarrera }).then((s) => {
            const actual = D.leerClave(c);
            if (actual === undefined) {
                D.guardarClave(c, { universidad: s.universidad, carrera: s.carrera, ingreso: s.ingreso, cursos: [], promedio: '', desdeSiga: true });
            } else {
                const mezcla = { ...actual };
                let cambio = false;
                for (const k of ['universidad', 'carrera', 'ingreso']) if (!mezcla[k] && s[k]) { mezcla[k] = s[k]; cambio = true; }
                if (cambio) D.guardarClave(c, mezcla);
            }
            E.alRefrescar();
            if ($('#dpPantalla') && $('[data-clave="cv:formacion"]')) { sincronizarCampos($('#dpPantalla')); actualizarMarca(); }
        });
    }

    // ───────────── casillas (se guardan con el resto de campos) ─────────────
    const casilla = (nombre, id) => {
        const chk = el('input', { type: 'checkbox', id });
        chk.dataset.clave = c; chk.dataset.campo = nombre;
        chk.checked = !!(D.leerClave(c) || {})[nombre];
        chk.addEventListener('change', () => { E.sucios.add(`${c}|${nombre}`); flush(c); pintar(); });
        return chk;
    };
    const chkEgresado = casilla('egresado', 'f-egresado');
    const chkTercio = casilla('tercio', 'f-tercio'); chkTercio.hidden = true;

    // ───────────── campos de siempre ─────────────
    const cUniversidad = campo({ clave: c, nombre: 'universidad', etiqueta: 'Universidad', placeholder: 'Universidad Nacional de Ingeniería' });
    const cCarrera = campo({ clave: c, nombre: 'carrera', etiqueta: 'Carrera', placeholder: C.FORMACION.carrera, lista: listaCarreras, ayuda: 'Elige de la lista o escribe la tuya.' });
    const cFechas = el('div', { class: 'dpc-fechas' },
        campo({ clave: c, nombre: 'ingreso', etiqueta: 'Año de ingreso', placeholder: '2023', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' }, validar: (v) => avisoAnio(v) }),
        campo({ clave: c, nombre: 'egreso', etiqueta: 'Año de egreso', placeholder: '2027', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' },
            validar: (v) => avisoAnio(v) || avisoOrden($('input[data-campo="ingreso"]', caja || document), v) }));
    const cEgresado = el('label', { class: 'dp-casilla', for: 'f-egresado' }, chkEgresado, ' Ya egresé');

    // ───────────── detalles que suman ─────────────
    const cPromedio = campo({ clave: c, nombre: 'promedio', etiqueta: 'Promedio ponderado acumulado', placeholder: 'Ej. 14.2', ayuda: F.promedioAyuda });
    const cBeca = campo({ clave: c, nombre: 'beca', etiqueta: 'Beca o reconocimiento', placeholder: 'Ej. Beca de excelencia académica' });
    const cTesis = campo({ clave: c, nombre: 'tesis', etiqueta: 'Título de tu tesis o proyecto de grado', placeholder: 'Ej. Sistema de gestión académica' });
    const cCursos = campo({ clave: c, nombre: 'cursos', etiqueta: 'Cursos relevantes',
        placeholder: F.cursos[sumaTexto((D.leerClave(c) || {}).carrera) % F.cursos.length], ayuda: 'Sepáralos con comas. Hasta 5.' });
    const sugerido = el('span', { class: 'dpf-sug', text: F.sugerido });
    $('label', cCursos).append(sugerido);
    const cursosAyuda = el('div', { class: 'dpf-cursos-ayuda' },
        el('p', { class: 'dp-ayuda', text: F.cursosConsejo }),
        el('details', {}, el('summary', { text: F.queCursos }), el('p', { class: 'dp-ayuda', text: F.queCursosTexto })));
    cCursos.append(cursosAyuda);
    const bloqueDe = { promedio: cPromedio, beca: cBeca, tesis: cTesis, cursos: cCursos };
    const cajasDetalle = {};
    for (const d of DETALLES) {
        if (d.k === 'tercio') continue;
        cajasDetalle[d.k] = el('div', { class: 'dpf-det', style: `--c:${d.color}` }, bloqueDe[d.k]);
    }
    cajasDetalle.tercio = el('div', { class: 'dpf-det', style: `--c:${DETALLES[1].color}` }, chkTercio, el('p', { class: 'dp-ayuda', text: F.tercioAyuda }));

    const tiene = (k) => (k === 'tercio' ? chkTercio.checked : !!leer(k).trim());
    const activos = new Set();
    const chips = el('div', { class: 'dpf-chips', role: 'group', 'aria-label': F.detallesTitulo });
    const botones = {};
    for (const d of DETALLES) {
        botones[d.k] = el('button', { type: 'button', class: 'dpf-chip', style: `--c:${d.color}`, onclick: () => alternar(d.k) });
    }
    const botonOtro = el('button', { type: 'button', class: 'dpf-chip dpf-chip-otro', style: '--c:#0284C7', text: '+ Otro detalle', onclick: () => {
        if (otros.length >= MAX_OTROS) return;
        otros.push({ titulo: '', texto: '' }); pintarOtros(); pintar();
        const ult = $$filas().pop(); if (ult) ult.focus();
    } });
    chips.append(...DETALLES.map((d) => botones[d.k]), botonOtro);

    function vaciar(k) {
        if (k === 'tercio') chkTercio.checked = false;
        else { const i = $(`[data-campo="${k}"]`, caja); if (i) i.value = ''; }
        E.sucios.add(`${c}|${k}`); flush(c);
    }
    async function alternar(k) {
        if (activos.has(k)) {
            if (k !== 'tercio' && tiene(k) && !(await confirmarModal({ titulo: 'Quitar este detalle', texto: 'Se borrará lo que escribiste en este detalle de tu CV.', ok: 'Quitar' }))) return;
            vaciar(k); activos.delete(k);
        } else {
            activos.add(k);
            if (k === 'tercio') { chkTercio.checked = true; E.sucios.add(`${c}|tercio`); flush(c); }
        }
        pintarChips(); pintar();
        if (activos.has(k) && k !== 'tercio') { const i = $(`[data-campo="${k}"]`, caja); if (i) i.focus(); }
    }
    function pintarChips() {
        const hayContenido = !((E.cv || {}).experiencias || []).length && !((E.cv || {}).proyectos || []).length;
        for (const d of DETALLES) {
            const on = activos.has(d.k);
            botones[d.k].classList.toggle('on', on);
            botones[d.k].setAttribute('aria-pressed', on ? 'true' : 'false');
            botones[d.k].textContent = (on ? '✓ ' : '+ ') + d.t;
            cajasDetalle[d.k].hidden = !on;
        }
        sugerido.hidden = !(hayContenido && !activos.has('cursos'));
        botones.cursos.classList.toggle('dpf-sugerido', hayContenido && !activos.has('cursos'));
    }

    // ───────────── «Otro detalle»: título y texto libres, hasta 6 ─────────────
    let otros = otrosGuardados();
    const cajaOtros = el('div', { class: 'dpf-otros' });
    let temporizador;
    const guardarOtros = () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => {
            const actual = D.leerClave(c) || {};
            D.guardarClave(c, { ...actual, otros: otros.filter(noVacio) });
            E.alRefrescar();
        }, 400);
    };
    const $$filas = () => [...cajaOtros.querySelectorAll('input')];
    function pintarOtros() {
        cajaOtros.replaceChildren(...otros.map((o, i) => {
            const t = el('input', { type: 'text', placeholder: 'Ej. Intercambio', 'aria-label': 'Título del detalle', maxlength: '60', value: o.titulo });
            const x = el('input', { type: 'text', placeholder: 'Ej. Semestre académico en Chile', 'aria-label': 'Texto del detalle', maxlength: '140', value: o.texto });
            t.addEventListener('input', () => { o.titulo = t.value; guardarOtros(); pintar(); });
            x.addEventListener('input', () => { o.texto = x.value; guardarOtros(); pintar(); });
            return el('div', { class: 'dpf-det dpf-otro', style: '--c:#0284C7' },
                el('div', { class: 'dpf-otro-par' }, el('div', { class: 'dp-campo' }, el('label', { text: 'Título' }), t), el('div', { class: 'dp-campo' }, el('label', { text: 'Texto' }), x)),
                el('button', { type: 'button', class: 'dpf-quitar', text: 'Quitar', onclick: () => { otros.splice(i, 1); pintarOtros(); guardarOtros(); pintar(); } }));
        }));
        botonOtro.disabled = otros.length >= MAX_OTROS;
    }

    // ───────────── vistas ─────────────
    const credU = el('div', { class: 'dpf-cred-u' }), credC = el('div', { class: 'dpf-cred-c' }), credP = el('span', { class: 'dpf-cred-p' });
    const cred = el('div', { class: 'dpf-cred', 'aria-hidden': 'true' }, el('span', { class: 'dpf-solo', text: F.notaPantalla }), credU, credC, credP);
    const papel = el('div', { class: 'dpf-papel clasico' });
    const ats = el('pre', { class: 'dpf-ats' });
    const estilos = ['clasico', 'moderno', 'creativo'];
    const pestanas = el('div', { class: 'dpf-pestanas', role: 'group', 'aria-label': 'Diseño de la vista' }, ...estilos.map((e, i) =>
        el('button', { type: 'button', class: i ? '' : 'on', text: ['Clásico', 'Moderno', 'Creativo'][i], onclick: (ev) => {
            papel.className = 'dpf-papel ' + e;
            [...ev.currentTarget.parentNode.children].forEach((b) => b.classList.toggle('on', b === ev.currentTarget));
        } })));

    const estado = () => ({
        universidad: leer('universidad'), carrera: leer('carrera'), ingreso: leer('ingreso'), egreso: leer('egreso'), egresado: chkEgresado.checked,
        promedio: leer('promedio'), tercio: chkTercio.checked, beca: leer('beca'), tesis: leer('tesis'),
        cursos: leer('cursos').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5), otros: otros.filter(noVacio),
    });
    function pintar() {
        if (!caja) return;
        const f = estado(), { periodo, situacion } = periodoFormacion(f), detalles = lineasFormacion(f);
        const uni = f.universidad.trim(), car = f.carrera.trim(), l2 = [car, situacion].filter(Boolean).join(' · ');
        credU.textContent = uni || 'Tu universidad';
        credC.textContent = car || 'Tu carrera';
        credP.textContent = [periodo, situacion].filter(Boolean).join(' · ') || 'Tu periodo';
        const lblProm = $('label', cPromedio); if (lblProm && lblProm.firstChild) lblProm.firstChild.textContent = situacion === 'Egresado' ? 'Promedio ponderado final' : 'Promedio ponderado acumulado';
        const lineas = [el('h4', { text: 'FORMACIÓN ACADÉMICA' })];
        if (uni) lineas.push(el('div', { class: 'dpf-papel-u', text: uni }));
        if (l2) lineas.push(el('div', { text: l2 }));
        if (periodo) lineas.push(el('div', { class: 'dpf-papel-p', text: periodo }));
        if (detalles.length) lineas.push(el('ul', {}, ...detalles.map((x) => el('li', { text: x }))));
        if (lineas.length === 1) lineas.push(el('div', { class: 'dpf-papel-vacio', text: 'Aquí aparecerá tu formación.' }));
        papel.replaceChildren(...lineas);
        ats.textContent = ['FORMACIÓN ACADÉMICA', uni, l2, periodo, ...detalles.map((x) => '- ' + x)].filter(Boolean).join('\n');
    }

    // ───────────── armado ─────────────
    const fila = (...hijos) => el('div', { class: 'dpf-fila' }, ...hijos);
    // Cada parte va en su propio contenedor (borde de color y brillo), sin un cuadro grande que lo envuelva todo.
    const tarjeta = el('div', { class: 'dpf-tarjeta' },
        cred,
        el('section', { class: 'dpf-caja dpf-caja-datos' },
            el('div', { class: 'dp-fila-siga' }, marca, restablecer),
            fila(cUniversidad, cCarrera), cFechas, cEgresado,
            el('small', { class: 'dp-ayuda', text: F.ayudaPeriodo })),
        el('section', { class: 'dpf-caja dpf-caja-detalles' },
            el('h3', { class: 'dpf-h3', text: F.detallesTitulo }), chips,
            ...DETALLES.map((d) => cajasDetalle[d.k]), cajaOtros),
        el('div', { class: 'dpf-dos' },
            el('section', { class: 'dpf-caja dpf-caja-cv' }, el('p', { class: 'dpf-cap', text: F.vistaCv }), pestanas, papel),
            el('section', { class: 'dpf-caja dpf-caja-ats' }, el('p', { class: 'dpf-cap', text: F.vistaAts }), ats)));
    caja = el('div', { class: 'dpf', 'data-pinta': '' }, tarjeta);
    caja._pintar = () => {
        for (const d of DETALLES) if (tiene(d.k)) activos.add(d.k);
        const guardados = otrosGuardados();
        if (!cajaOtros.contains(document.activeElement) && JSON.stringify(guardados) !== JSON.stringify(otros.filter(noVacio))) { otros = guardados; pintarOtros(); }
        pintarChips(); pintar();
    };
    caja.addEventListener('input', pintar);
    for (const d of DETALLES) if (tiene(d.k)) activos.add(d.k);
    pintarOtros(); pintarChips(); pintar();

    const nav = el('div', { class: 'dpp-nav' },
        el('button', { type: 'button', class: 'dpp-btn', 'data-continuar': '', onclick: (ev) => { const d = ev.currentTarget.dataset.destino; if (d) alAbrir(d); } }));
    nav.append(botonBorrarPaso(p, nav));
    return el('div', { class: 'dpp-formacion' },
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() }),
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: p.titulo }),
        el('p', { class: 'dpp-sub', text: p.porQue }),
        el('div', { class: 'dpp-listo', 'data-listo': '', hidden: true, role: 'status' }),
        caja, nav);
}
