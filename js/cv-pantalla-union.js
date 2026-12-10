// js/cv-pantalla-union.js — Pantalla única de «Datos básicos» y «Formación académica»: dos hojas que se deslizan con un selector arriba.
// El director (cv-profesional.js) la dibuja en #dpPantalla para las dos secciones; la hoja inicial sale del paso que se abrió (#datos o #formacion).
// Los datos viven en las mismas claves de siempre (cv:datos y cv:formacion): lo ya guardado se conserva. Cada detalle de Formación es una ficha
// independiente: no se conecta con otras secciones ni trae nada de Intranotas. Los detalles nuevos (periodo, tipo de beca, estado de la tesis)
// se guardan junto a lo anterior y cv-documento.js los convierte en las líneas del CV.
import { supabase } from './auth-siga.js?v=9';
import { CLAVE_FORMACION } from './desarrollo-estado.js?v=3';
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=12';
import { leerDatosSiga } from './desarrollo-siga.js?v=1';
import { $, D, campo, confirmarModal, el, flush, flushTodo, sincronizarCampos } from './cv-base.js?v=3';
import { listaCarreras, pasoDatos, resolverCarrera } from './cv-secciones.js?v=3';
import { periodoFormacion } from './cv-documento.js?v=6';
import { botonBorrarPaso } from './cv-borrado.js?v=1';

const c = CLAVE_FORMACION;
const F = C.FORMACION, FI = F.fichas;
const COLOR = { datos: '#0284C7', formacion: '#00A86B' };
const HOJAS = ['datos', 'formacion'];
const MAX_OTROS = 6;
const sumaTexto = (v) => [...String(v || '')].reduce((a, ch) => a + ch.charCodeAt(0), 0);
const DE_PERFIL = ['universidad', 'carrera', 'ingreso'];
// Campos que se vacían al quitar cada ficha.
const CAMPOS_DE = { promedio: ['promedio', 'promedioHasta'], tercio: ['tercio', 'tercioHasta'], beca: ['beca', 'becaTipo', 'beca2', 'beca2Tipo'], tesis: ['tesis', 'tesisEstado'], cursos: ['cursos'] };
const FICHAS = [
    { k: 'promedio', t: 'Promedio', color: '#2F6BFF' },
    { k: 'tercio', t: 'Tercio superior', color: '#00A86B' },
    { k: 'beca', t: 'Beca o intercambio', color: '#D97800' },
    { k: 'tesis', t: 'Tesis o proyecto de grado', color: '#7A1CFF' },
    { k: 'cursos', t: 'Cursos relevantes', color: '#B8860B' },
];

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

// ───────────── hoja 1: Datos básicos (los campos vienen de pasoDatos(), igual que antes) ─────────────
function hojaDatos(p) {
    const caja = pasoDatos();
    const lado = el('div', { class: 'dpp-lado' });
    lado.append(caja.querySelector('.dpc-tc'));
    lado.append(el('div', { class: 'dpp-consejo' },
        el('div', { class: 'dpp-consejo-cab' }, el('span', { class: 'dpp-consejo-ic', 'aria-hidden': 'true', text: '💡' }), el('strong', { text: 'Consejo' })),
        el('p', { text: p.consejo })));
    const ayuda = caja.querySelector('.dpc-ayuda-enlace');
    caja.append(lado);
    if (ayuda) caja.append(ayuda);
    return el('div', { class: 'dpp-datos' }, caja);
}

// ───────────── hoja 2: Formación académica ─────────────
function hojaFormacion() {
    let caja = null;                                              // raíz de la hoja; se asigna al final
    const leer = (k) => { const i = caja && $(`[data-campo="${k}"]`, caja); return i ? i.value : ''; };
    const abiertas = new Set(), plegadas = new Set();
    let mostrarBeca2 = false;

    // ───────────── prellenado desde SIGA (solo copia, nunca pisa lo escrito; sin botón de restablecer) ─────────────
    const previo = D.leerClave(c);
    const guardarSiga = (s, base) => ({ ...base, sigaVals: { universidad: s.universidad || '', carrera: s.carrera || '', ingreso: s.ingreso || '' } });
    if (previo === undefined || (!String(previo.carrera || '').trim() && !previo.sinSiga)) {
        leerDatosSiga(supabase, { resolverCarrera }).then((s) => {
            const actual = D.leerClave(c);
            if (actual === undefined) {
                D.guardarClave(c, guardarSiga(s, { universidad: s.universidad, carrera: s.carrera, ingreso: s.ingreso, cursos: [], promedio: '', desdeSiga: true }));
            } else {
                const mezcla = { ...actual };
                let cambio = false;
                for (const k of DE_PERFIL) if (!mezcla[k] && s[k]) { mezcla[k] = s[k]; cambio = true; }
                if (cambio) D.guardarClave(c, guardarSiga(s, { ...mezcla, desdeSiga: true }));
            }
            E.alRefrescar();
            if ($('#dpPantalla') && $('[data-clave="cv:formacion"]')) sincronizarCampos($('#dpPantalla'));
        });
    } else if (previo.desdeSiga && !previo.sigaVals) {
        // Lo prellenado antes no guardó qué venía del perfil: se anota ahora para poder mostrar la etiqueta «de tu perfil».
        leerDatosSiga(supabase, { resolverCarrera }).then((s) => {
            const actual = D.leerClave(c);
            if (actual && !actual.sigaVals) { D.guardarClave(c, guardarSiga(s, actual)); if (caja && caja._pintar) caja._pintar(); }
        });
    }

    // ───────────── campos ocultos y casillas (se guardan con el resto de campos) ─────────────
    const oculto = (nombre) => {
        const i = el('input', { type: 'hidden' });
        i.dataset.clave = c; i.dataset.campo = nombre;
        i.value = String((D.leerClave(c) || {})[nombre] || '');
        return i;
    };
    const casilla = (nombre, id) => {
        const chk = el('input', { type: 'checkbox', id });
        chk.dataset.clave = c; chk.dataset.campo = nombre;
        chk.checked = !!(D.leerClave(c) || {})[nombre];
        chk.addEventListener('change', () => { E.sucios.add(`${c}|${nombre}`); flush(c); pintarFichas(); });
        return chk;
    };
    const chkEgresado = casilla('egresado', 'f-egresado');
    const chkTercio = casilla('tercio', 'f-tercio'); chkTercio.hidden = true;
    const esEgresado = () => periodoFormacion({ ingreso: leer('ingreso'), egreso: leer('egreso'), egresado: chkEgresado.checked }).situacion === 'Egresado';

    // ───────────── datos de siempre, con la etiqueta «de tu perfil» hasta que se editen ─────────────
    const cUniversidad = campo({ clave: c, nombre: 'universidad', etiqueta: 'Universidad', placeholder: 'Universidad Nacional de Ingeniería' });
    const cCarrera = campo({ clave: c, nombre: 'carrera', etiqueta: 'Carrera', placeholder: C.FORMACION.carrera, lista: listaCarreras, ayuda: 'Elige de la lista o escribe la tuya.' });
    const cIngreso = campo({ clave: c, nombre: 'ingreso', etiqueta: 'Año de ingreso', placeholder: '', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' }, validar: (v) => avisoAnio(v) });
    const cEgreso = campo({ clave: c, nombre: 'egreso', etiqueta: 'Año de egreso', placeholder: '', opcional: true, extra: { inputmode: 'numeric', maxlength: '4' },
        validar: (v) => avisoAnio(v) || avisoOrden($('input[data-campo="ingreso"]', caja || document), v) });
    const etiquetas = {};
    [['universidad', cUniversidad], ['carrera', cCarrera], ['ingreso', cIngreso]].forEach(([k, nodo]) => {
        const lab = $('label', nodo);
        etiquetas[k] = el('span', { class: 'dpu-tag', text: F.deTuPerfil, hidden: true });
        if (lab) lab.append(etiquetas[k]);
    });
    function pintarEtiquetas() {
        const d = D.leerClave(c) || {};
        for (const k of DE_PERFIL) etiquetas[k].hidden = !(d.desdeSiga && d.sigaVals && String(d[k] || '').trim() && String(d[k]).trim() === String(d.sigaVals[k] || '').trim());
    }
    const cEgresadoSwitch = el('label', { class: 'dp-casilla', for: 'f-egresado' }, chkEgresado, ' Ya egresé');

    // ───────────── fichas de detalles ─────────────
    const fichas = {};
    const nuevaFicha = (def, ...contenido) => {
        const notaCerrada = el('span', { class: 'dpu-nota' }), notaAbierta = el('span', { class: 'dpu-nota' });
        const mas = el('span', { class: 'dpu-mas', 'aria-hidden': 'true', text: '+' });
        const btn = el('button', { type: 'button', class: 'dpu-ficha-btn', 'aria-expanded': 'false', onclick: () => abrir(def.k) },
            mas, el('b', { text: def.t }), notaCerrada);
        const cuerpo = el('div', { class: 'dpu-ficha-cuerpo', hidden: true },
            el('div', { class: 'dpu-cab' }, el('b', { text: def.t }), el('div', { class: 'dpu-cab-btns' },
                el('button', { type: 'button', class: 'dpu-plegar', 'aria-label': `Replegar ${def.t}`, text: 'Replegar ▲', onclick: () => plegar(def.k) }),
                el('button', { type: 'button', class: 'dpu-quitar', text: 'Quitar', onclick: () => quitar(def.k) }))),
            notaAbierta, ...contenido);
        const raiz = el('div', { class: 'dpu-ficha', style: `--k:${def.color}`, 'data-ficha': def.k }, btn, cuerpo);
        fichas[def.k] = { raiz, btn, cuerpo, notaCerrada, notaAbierta, mas };
        return raiz;
    };
    const ayuda = (texto) => el('small', { class: 'dp-ayuda', text: texto });
    const sinEtiqueta = (nodo) => nodo;

    // Promedio
    const cProm = campo({ clave: c, nombre: 'promedio', etiqueta: 'Promedio ponderado', placeholder: FI.promedio.ph, extra: { inputmode: 'decimal' } });
    const cPromHasta = campo({ clave: c, nombre: 'promedioHasta', etiqueta: 'Periodo del promedio', placeholder: FI.promedio.phPeriodo, extra: { maxlength: '20' } });
    const ayudaProm = ayuda(FI.promedio.ayuda);
    const fPromedio = nuevaFicha(FICHAS[0], el('div', { class: 'dpu-par' }, cProm, cPromHasta), ayudaProm);

    // Tercio superior
    const cTercioHasta = campo({ clave: c, nombre: 'tercioHasta', etiqueta: 'Periodo del tercio superior', placeholder: FI.tercio.phPeriodo, extra: { maxlength: '20' } });
    const ayudaTercio = ayuda(FI.tercio.ayuda);
    const fTercio = nuevaFicha(FICHAS[1], chkTercio, cTercioHasta, ayudaTercio);

    // Beca o intercambio (hasta 2 líneas; cada una con su tipo)
    const lineaBeca = (nombre, nombreTipo, conQuitar) => {
        const tipo = oculto(nombreTipo);
        const chips = Object.entries(FI.beca.tipos).map(([v, t]) => el('button', { type: 'button', class: 'dpu-tipo', 'data-v': v, 'aria-pressed': 'false', text: t,
            onclick: () => { tipo.value = tipo.value === v ? '' : v; E.sucios.add(`${c}|${nombreTipo}`); flush(c); pintarFichas(); } }));
        const texto = campo({ clave: c, nombre, etiqueta: 'Beca o intercambio', placeholder: FI.beca.ph });
        const caja2 = el('div', { class: 'dpu-linea' }, tipo, el('div', { class: 'dpu-tipos', role: 'group', 'aria-label': 'Tipo' }, ...chips), texto,
            conQuitar ? el('button', { type: 'button', class: 'dpu-quitar', style: 'justify-self:start', text: 'Quitar esta', onclick: () => { vaciarCampos([nombre, nombreTipo]); mostrarBeca2 = false; pintarFichas(); } }) : null);
        return { caja: caja2, tipo, chips, texto, nombre };
    };
    const b1 = lineaBeca('beca', 'becaTipo', false), b2 = lineaBeca('beca2', 'beca2Tipo', true);
    const botonOtra = el('button', { type: 'button', class: 'dpu-mas-linea', text: FI.beca.otra, onclick: () => { mostrarBeca2 = true; pintarFichas(); const i = $('input[type="text"]', b2.caja); if (i) i.focus(); } });
    const fBeca = nuevaFicha(FICHAS[2], b1.caja, b2.caja, botonOtra, ayuda(FI.beca.ayuda));

    // Tesis o proyecto de grado
    const tesisEstado = oculto('tesisEstado');
    const chipsTesis = Object.entries(FI.tesis.estados).map(([v, t]) => el('button', { type: 'button', class: 'dpu-tipo', 'data-v': v, 'aria-pressed': 'false', text: t,
        onclick: () => { tesisEstado.value = tesisEstado.value === v ? '' : v; E.sucios.add(`${c}|tesisEstado`); flush(c); pintarFichas(); } }));
    const cTesis = campo({ clave: c, nombre: 'tesis', etiqueta: 'Título de tu tesis o proyecto de grado', placeholder: FI.tesis.ph });
    const fTesis = nuevaFicha(FICHAS[3], tesisEstado, cTesis, el('div', { class: 'dpu-tipos', role: 'group', 'aria-label': 'Estado' }, ...chipsTesis), ayuda(FI.tesis.ayuda));

    // Cursos relevantes
    const cCursos = campo({ clave: c, nombre: 'cursos', etiqueta: 'Cursos relevantes', placeholder: F.cursos[sumaTexto((D.leerClave(c) || {}).carrera) % F.cursos.length] });
    const avisoCursos = el('small', { class: 'dp-ayuda', text: FI.cursos.aviso, hidden: true });
    const fCursos = nuevaFicha(FICHAS[4], cCursos, avisoCursos, ayuda(FI.cursos.ayuda),
        el('details', { class: 'dpu-cursos-ayuda' }, el('summary', { text: F.queCursos }), el('p', { class: 'dp-ayuda', text: F.queCursosTexto })));

    // Detalles que se guardaron antes como «Otro detalle»: se conservan y se pueden editar o quitar (ya no se crean nuevos).
    let otros = otrosGuardados();
    const cajaOtros = el('div', { class: 'dpu-otros', style: 'display:contents' });
    let temporizador;
    const guardarOtros = () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => { D.guardarClave(c, { ...(D.leerClave(c) || {}), otros: otros.filter(noVacio) }); E.alRefrescar(); }, 400);
    };
    function pintarOtros() {
        cajaOtros.replaceChildren(...otros.map((o, i) => {
            const t = el('input', { type: 'text', 'aria-label': 'Título del detalle', maxlength: '60', value: o.titulo });
            const x = el('input', { type: 'text', 'aria-label': 'Texto del detalle', maxlength: '140', value: o.texto });
            t.addEventListener('input', () => { o.titulo = t.value; guardarOtros(); });
            x.addEventListener('input', () => { o.texto = x.value; guardarOtros(); });
            return el('div', { class: 'dpu-ficha abierta', style: '--k:#0284C7' }, el('div', { class: 'dpu-ficha-cuerpo' },
                el('div', { class: 'dpu-cab' }, el('b', { text: 'Otro detalle' }), el('button', { type: 'button', class: 'dpu-quitar', text: 'Quitar', onclick: () => { otros.splice(i, 1); pintarOtros(); guardarOtros(); } })),
                el('div', { class: 'dpu-par' }, t, x)));
        }));
    }

    // ───────────── comportamiento de las fichas ─────────────
    const tiene = (k) => {
        if (k === 'tercio') return chkTercio.checked;
        if (k === 'beca') return !!(leer('beca').trim() || leer('beca2').trim());
        return !!leer(k).trim();
    };
    function vaciarCampos(nombres) {
        for (const n of nombres) {
            const i = $(`[data-campo="${n}"]`, caja); if (!i) continue;
            if (i.type === 'checkbox') i.checked = false; else i.value = '';
            E.sucios.add(`${c}|${n}`);
        }
        flush(c);
    }
    function abrir(k) {
        abiertas.add(k); plegadas.delete(k);
        if (k === 'tercio') { chkTercio.checked = true; E.sucios.add(`${c}|tercio`); flush(c); }
        pintarFichas();
        const i = $('input[type="text"]', fichas[k].cuerpo); if (i) i.focus();
    }
    function plegar(k) {
        abiertas.delete(k); plegadas.add(k);
        pintarFichas();
        fichas[k].btn.focus();
    }
    // Resumen corto de lo escrito, para la ficha replegada.
    const resumen = (k) => {
        const t = (n) => leer(n).trim();
        if (k === 'promedio') return [t('promedio'), t('promedioHasta') && !esEgresado() ? `hasta ${t('promedioHasta')}` : ''].filter(Boolean).join(' · ');
        if (k === 'tercio') return esEgresado() ? 'Al egresar' : (t('tercioHasta') ? `Hasta ${t('tercioHasta')}` : 'Incluido en tu CV');
        if (k === 'beca') return [t('beca'), t('beca2')].filter(Boolean).join(' · ');
        return t(k);
    };
    async function quitar(k) {
        if (k !== 'tercio' && tiene(k) && !(await confirmarModal({ titulo: 'Quitar este detalle', texto: 'Se borrará lo que escribiste en este detalle de tu CV.', ok: 'Quitar' }))) return;
        vaciarCampos(CAMPOS_DE[k]); abiertas.delete(k); plegadas.delete(k); if (k === 'beca') mostrarBeca2 = false;
        pintarFichas();
        fichas[k].btn.focus();
    }
    function pintarTipos(chips, valor) { chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === valor ? 'true' : 'false')); }
    function pintarFichas() {
        if (!caja) return;
        const egr = esEgresado();
        const abierta = (k) => abiertas.has(k) || (tiene(k) && !plegadas.has(k));
        for (const d of FICHAS) {
            const f = fichas[d.k], on = abierta(d.k);
            f.raiz.classList.toggle('abierta', on);
            f.btn.hidden = on; f.cuerpo.hidden = !on;
            f.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
        }
        // notas según sea estudiante o egresado
        const nota = (k, t) => { fichas[k].notaCerrada.textContent = t; fichas[k].notaAbierta.textContent = t; };
        nota('promedio', egr ? FI.promedio.notaEgresado : FI.promedio.nota);
        nota('tercio', FI.tercio.nota); nota('beca', FI.beca.nota); nota('tesis', FI.tesis.nota); nota('cursos', FI.cursos.nota);
        // ficha replegada con contenido: muestra lo escrito en vez de la nota
        for (const d of FICHAS) {
            const f = fichas[d.k], guardada = !abierta(d.k) && tiene(d.k);
            f.mas.textContent = guardada ? '✓' : '+';
            f.raiz.classList.toggle('guardada', guardada);
            if (guardada) f.notaCerrada.textContent = resumen(d.k);
            f.btn.setAttribute('aria-label', guardada ? `Abrir ${d.t}: ${resumen(d.k)}` : `Abrir ${d.t}`);
        }
        cPromHasta.hidden = egr; ayudaProm.hidden = egr;
        cTercioHasta.hidden = egr; ayudaTercio.textContent = egr ? FI.tercio.ayudaEgresado : FI.tercio.ayuda;
        // beca: segunda línea y tipo
        const hay2 = mostrarBeca2 || !!leer('beca2').trim();
        b2.caja.hidden = !hay2;
        botonOtra.hidden = hay2 || !leer('beca').trim();
        [b1, b2].forEach((b) => {
            pintarTipos(b.chips, b.tipo.value);
            const i = $('input[type="text"]', b.texto); if (i) i.placeholder = b.tipo.value === 'intercambio' ? FI.beca.phIntercambio : FI.beca.ph;
        });
        pintarTipos(chipsTesis, tesisEstado.value);
        avisoCursos.hidden = leer('cursos').split(',').map((x) => x.trim()).filter(Boolean).length <= 4;
    }

    // ───────────── armado ─────────────
    const fichasGrid = el('div', { class: 'dpu-fichas' }, ...[fPromedio, fTercio, fBeca, fTesis, fCursos], cajaOtros);
    caja = el('div', { class: 'dpu-formacion', 'data-pinta': '' },
        el('section', { class: 'dpu-caja' },
            el('div', { class: 'dpu-f4' }, cUniversidad, cCarrera, cIngreso, cEgreso),
            el('div', {}, cEgresadoSwitch),
            el('small', { class: 'dp-ayuda', text: F.ayudaPeriodo }),
            el('div', { class: 'dpu-zona' },
                el('h3', { text: F.detallesTitulo }),
                el('small', { class: 'dp-ayuda', text: F.detallesSub }),
                fichasGrid)));
    caja._pintar = () => {
        if (!cajaOtros.contains(document.activeElement)) {
            const guardados = otrosGuardados();
            if (JSON.stringify(guardados) !== JSON.stringify(otros.filter(noVacio))) { otros = guardados; pintarOtros(); }
        }
        pintarFichas(); pintarEtiquetas();
    };
    caja.addEventListener('input', () => { pintarFichas(); pintarEtiquetas(); });
    caja.addEventListener('click', () => pintarEtiquetas());
    caja.addEventListener('focusout', () => pintarEtiquetas());
    pintarOtros(); pintarFichas(); pintarEtiquetas();
    return caja;
}

// ───────────── la pantalla: selector + hojas que se deslizan ─────────────
// p = paso abierto (datos o formacion) · alHub() vuelve a «Mis secciones».
export function pantallaUnion(p, { alHub }) {
    let activa = p.id === 'formacion' ? 'formacion' : 'datos';
    const pasos = Object.fromEntries(C.PASOS.map((x) => [x.id, x]));
    const nav = (id) => {
        const otra = id === 'datos' ? 'formacion' : 'datos';
        const n = el('div', { class: 'dpp-nav' },
            el('button', { type: 'button', class: 'dpp-btn', style: `border-color:${COLOR[otra]};box-shadow:0 0 14px color-mix(in srgb, ${COLOR[otra]} 35%, transparent)`, text: id === 'datos' ? F.siguienteDatos : F.volverDatos, onclick: () => ir(otra) }));
        n.append(botonBorrarPaso(pasos[id], n));
        return n;
    };
    // El selector ya dice en qué hoja estás, así que el título solo queda para lectores de pantalla (y para enfocar al cambiar de hoja);
    // la frase de la hoja va como primera línea de su tarjeta, y la tarjeta queda justo debajo del selector.
    const pagina = (id, contenido) => {
        const marco = contenido.querySelector('.dpc-datos-campos') || contenido.querySelector('.dpu-caja');
        marco.prepend(el('p', { class: 'dpp-sub', text: pasos[id].porQue }));
        return el('section', { class: 'dpu-pagina', 'data-hoja': id, 'aria-label': pasos[id].titulo },
            el('h2', { class: 'dpp-titulo', text: pasos[id].titulo }),
            el('div', { class: 'dpp-listo', hidden: true, role: 'status' }),
            contenido, nav(id));
    };
    const pDatos = pagina('datos', hojaDatos(pasos.datos)), pForm = pagina('formacion', hojaFormacion());
    const paginas = { datos: pDatos, formacion: pForm };

    const ind = el('i');
    const botones = HOJAS.map((h) => el('button', { type: 'button', role: 'tab', text: pasos[h].titulo, onclick: () => ir(h),
        onkeydown: (ev) => { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); const o = HOJAS[(HOJAS.indexOf(h) + 1) % 2]; ir(o); botones[HOJAS.indexOf(o)].focus(); } } }));
    const seg = el('div', { class: 'dpu-seg', role: 'tablist', 'aria-label': 'Datos básicos y Formación académica' }, ind, ...botones);
    const pista = el('div', { class: 'dpu-pista' }, pDatos, pForm);
    const vista = el('div', { class: 'dpu-vista' }, pista);
    const raiz = el('div', { class: 'dpu-pantalla' },
        el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() }), seg, vista);

    const medir = () => { const alto = paginas[activa].offsetHeight; if (alto) vista.style.height = alto + 'px'; };
    function pintarSel() {
        const pos = HOJAS.indexOf(activa);
        seg.style.setProperty('--sc', COLOR[activa]);
        ind.style.transform = `translateX(${pos * 100}%)`;
        pista.style.transform = `translateX(-${pos * 50}%)`;
        botones.forEach((b, i) => { b.setAttribute('aria-selected', i === pos ? 'true' : 'false'); b.tabIndex = i === pos ? 0 : -1; });
        for (const h of HOJAS) {
            const pg = paginas[h], on = h === activa;
            if (on) pg.removeAttribute('inert'); else pg.setAttribute('inert', '');
            pg.setAttribute('aria-hidden', on ? 'false' : 'true');
            $('.dpp-titulo', pg).classList.toggle('dp-paso-titulo', on);       // el director enfoca el título de la hoja activa
            const listo = $('.dpp-listo', pg);
            if (on) listo.setAttribute('data-listo', ''); else { listo.removeAttribute('data-listo'); listo.hidden = true; }
        }
        medir();
    }
    function ir(h) {
        if (h === activa) return;
        flushTodo();
        activa = h;
        E.paso = Math.max(0, C.PASOS.findIndex((x) => x.id === h));
        history.replaceState(null, '', '#' + h);
        pintarSel();
        E.alRefrescar();
        const t = $('.dp-paso-titulo', raiz); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
        const app = $('#dpApp'); if (app) window.scrollTo({ top: Math.max(0, app.offsetTop - 80), behavior: 'smooth' });
    }
    pintarSel();
    requestAnimationFrame(medir);
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(medir); ro.observe(pDatos); ro.observe(pForm); }
    return raiz;
}
