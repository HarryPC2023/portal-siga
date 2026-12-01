// js/admin-entrevista-importar.js — Importador de preguntas y catálogo, banco de preguntas y catálogo (pestaña «Entrevista» del Admin).
//
// Qué hace:
//   · Importar: pegas (o cargas) un lote JSON con las secciones «familias», «carreras» y/o «preguntas». Se valida EN EL SERVIDOR
//     (función entrevista_importar de Supabase, todo o nada), ves una vista previa y recién entonces se guarda COMO BORRADOR.
//   · Banco de preguntas: borradores, publicadas y archivadas. Publicar, despublicar, archivar y marcar como validada son acciones aparte.
//   · Catálogo: familias y carreras con cuántas preguntas tiene cada una.
//
// La seguridad real está en la base (RLS y la función solo para el correo de Harry). Aquí no se valida nada «de confianza»:
// la pantalla solo lee el JSON, lo manda a validar y muestra lo que la base responde.
//
// Se monta desde admin-entrevista.js:
//     import { iniciarBancoAdmin } from './admin-entrevista-importar.js?v=1';
//     iniciarBancoAdmin({ contenedor, cliente: supabase, confirmarAccion, alCambiar });

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// Ejemplo que se copia con «Copiar ejemplo»: una familia, una carrera y una pregunta técnica con ficha ligera.
export const EJEMPLO_LOTE = {
    lote: 'contabilidad-ola1',
    familias: [{ id: 'negocios-y-finanzas', nombre: 'Negocios y finanzas' }],
    carreras: [{ id: 'contabilidad', nombre: 'Contabilidad', alias: ['Contaduría'], familias: ['negocios-y-finanzas'] }],
    preguntas: [{
        id: 'tec-contabilidad-balance-general',
        capa: 'carrera',
        carreras: ['contabilidad'],
        categoria: 'tecnica',
        pregunta: '¿Qué es un balance general y qué información muestra?',
        modalidad: 'conocimiento',
        contexto: 'ambos',
        competencias: ['analisis'],
        ficha: {
            intencion: 'Comprueba si entiendes la base de la información financiera de una organización.',
            puntos: ['Es una foto de la situación a una fecha', 'Muestra activo, pasivo y patrimonio', 'Debe cumplirse la igualdad contable'],
            errores: ['Confundirlo con el estado de resultados, que mide un período'],
            nivel: 'basico',
            repreguntas: [
                { tipo: 'comprension', texto: '¿Qué diferencia hay entre activo corriente y no corriente?' },
                { tipo: 'experiencia', texto: '¿Has preparado o leído un balance alguna vez?' },
            ],
            ejemplo: {
                perfil: 'Estudiante ficticio de Contabilidad',
                texto: 'Un balance general muestra la situación de una empresa en una fecha: qué tiene, qué debe y cuánto le pertenece a sus dueños.',
                aprendizaje: ['Define con tus palabras', 'Nombra sus tres partes', 'Aclara que es una foto y no un período'],
            },
        },
        revision_especialista: 'pendiente',
    }],
};

// ───────────── Lectura del JSON ─────────────
// Devuelve { lote } o { error } con un mensaje que dice dónde está el problema cuando el navegador lo informa.
export function analizarTexto(texto) {
    const t = String(texto ?? '').trim();
    if (!t) return { error: 'Pega primero el JSON del lote o carga un archivo .json.' };
    try {
        return { lote: JSON.parse(t) };
    } catch (e) {
        const msg = String((e && e.message) || '');
        let donde = '';
        const pos = /position (\d+)/.exec(msg);
        const lc = /line (\d+) column (\d+)/.exec(msg);
        if (lc) donde = ` (línea ${lc[1]}, columna ${lc[2]})`;
        else if (pos) {
            const antes = t.slice(0, Number(pos[1]));
            donde = ` (línea ${antes.split('\n').length}, columna ${Number(pos[1]) - antes.lastIndexOf('\n')})`;
        }
        return { error: `El JSON no es válido${donde}. Suele ser una coma de más o de menos, o unas comillas sin cerrar.` };
    }
}

// ───────────── HTML (funciones puras, fáciles de probar) ─────────────
const CAPAS = {
    general: { texto: 'General', clase: 'imp-capa-general' },
    familia: { texto: 'Familia', clase: 'imp-capa-familia' },
    carrera: { texto: 'Carrera', clase: 'imp-capa-carrera' },
};

const lista = (xs) => (Array.isArray(xs) ? xs : []);

function fichaResumen(p) {
    const f = (p && p.ficha) || {};
    if (p.capa === 'general' || p.tipo === 'general') {
        return `<p><strong>Qué busca:</strong> ${esc(f.intencion || '')}</p>
            <p class="imp-meta">Ficha completa · estructura ${esc(f.estructura || '—')} · ${lista(f.ideasGuia).length} ideas guía · ${lista(f.ejemplos).length} ejemplos</p>`;
    }
    const bloque = (titulo, xs) => (lista(xs).length
        ? `<p class="imp-sub">${esc(titulo)}</p><ul>${lista(xs).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    const TIPOS_REPREGUNTA = { comprension: 'comprensión', aplicacion: 'aplicación', experiencia: 'experiencia' };
    const reps = lista(f.repreguntas).map((r) => (r && typeof r === 'object' ? `<span class="imp-tipo">${esc(TIPOS_REPREGUNTA[r.tipo] || r.tipo || '?')}</span> ${esc(r.texto || '')}` : esc(r)));
    const ej = f.ejemplo && typeof f.ejemplo === 'object' ? f.ejemplo : null;
    const bloqueEjemplo = ej
        ? `<p class="imp-sub">Ejemplo de respuesta orientativa · ${esc(ej.perfil || '')}</p><p class="imp-ejemplo">${esc(ej.texto || '')}</p>
           ${bloque('Qué aprender del ejemplo', ej.aprendizaje)}${ej.alternativa ? `<p class="imp-meta"><strong>Otra posibilidad:</strong> ${esc(ej.alternativa)}</p>` : ''}`
        : '';
    return `<p><strong>Qué evalúa:</strong> ${esc(f.intencion || '')}${f.nivel ? ` <span class="imp-meta">· nivel ${esc(f.nivel)}</span>` : ''}</p>
        ${bloque('Una buena respuesta toca', f.puntos)}${bloque('Errores frecuentes', f.errores)}
        ${reps.length ? `<p class="imp-sub">Repreguntas posibles</p><ul>${reps.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${bloqueEjemplo}`;
}

export function htmlVistaPrevia(lote) {
    if (!lote || typeof lote !== 'object' || Array.isArray(lote)) return '';
    const fams = lista(lote.familias).filter((x) => x && typeof x === 'object');
    const cars = lista(lote.carreras).filter((x) => x && typeof x === 'object');
    const pregs = lista(lote.preguntas).filter((x) => x && typeof x === 'object');
    const nombreFam = (id) => (fams.find((f) => f.id === id) || {}).nombre || id;
    const nombreCar = (id) => (cars.find((c) => c.id === id) || {}).nombre || id;
    let h = '';
    if (fams.length) {
        h += `<h5 class="imp-h">Familias (${fams.length})</h5><div class="imp-chips">${fams.map((f) => `<span class="imp-chip">${esc(f.nombre || f.id)} <small>${esc(f.id)}</small></span>`).join('')}</div>`;
    }
    if (cars.length) {
        h += `<h5 class="imp-h">Carreras (${cars.length})</h5><ul class="imp-lista">${cars.map((c) => `<li><strong>${esc(c.nombre || c.id)}</strong>
            ${lista(c.alias).length ? ` <span class="imp-meta">también: ${lista(c.alias).map(esc).join(', ')}</span>` : ''}
            <span class="imp-meta">· familias: ${lista(c.familias).length ? lista(c.familias).map((x) => esc(nombreFam(x))).join(', ') : 'ninguna'}</span></li>`).join('')}</ul>`;
    }
    if (pregs.length) {
        h += `<h5 class="imp-h">Preguntas (${pregs.length})</h5>${pregs.map((p) => {
            const capa = CAPAS[p.capa] || { texto: String(p.capa || '¿capa?'), clase: 'imp-capa-general' };
            const para = [];
            if (p.familia) para.push(`familia ${esc(nombreFam(p.familia))}`);
            if (lista(p.carreras).length) para.push(`carreras: ${lista(p.carreras).map((x) => esc(nombreCar(x))).join(', ')}`);
            return `<details class="imp-pregunta"><summary><span class="imp-capa ${capa.clase}">${esc(capa.texto)}</span> ${esc(p.pregunta || '(sin texto)')}
                ${para.length ? `<span class="imp-meta"> · ${para.join(' · ')}</span>` : ''}</summary>${fichaResumen(p)}</details>`;
        }).join('')}`;
    }
    return h;
}

export function htmlInforme(res) {
    if (!res) return '';
    const errores = lista(res.errores);
    const adv = lista(res.advertencias);
    const item = (e) => `<li>${e.ref ? `<strong>${esc(e.ref)}</strong> — ` : ''}${esc(e.mensaje)}</li>`;
    let h = '';
    if (errores.length) {
        h += `<div class="imp-caja imp-rojo"><p><strong>No se guardó nada.</strong> Corrige ${errores.length === 1 ? 'este problema' : `estos ${errores.length} problemas`} y vuelve a validar:</p>
            <ul>${errores.map(item).join('')}</ul></div>`;
    } else {
        const r = res.resumen || {};
        const partes = [];
        if (r.familias) partes.push(`${r.familias} ${r.familias === 1 ? 'familia' : 'familias'}`);
        if (r.carreras) partes.push(`${r.carreras} ${r.carreras === 1 ? 'carrera' : 'carreras'}`);
        if (r.preguntas) partes.push(`${r.preguntas} ${r.preguntas === 1 ? 'pregunta' : 'preguntas'}`);
        h += res.guardado
            ? `<div class="imp-caja imp-verde"><p><strong>Guardado como borrador:</strong> ${esc(partes.join(', '))}. Revísalo en «Banco de preguntas» y publícalo cuando esté listo.</p></div>`
            : `<div class="imp-caja imp-verde"><p><strong>Todo en orden:</strong> ${esc(partes.join(', '))} listas para guardar como borrador. Nada se ha guardado todavía.</p></div>`;
    }
    if (adv.length) {
        h += `<div class="imp-caja imp-amarillo"><p><strong>${errores.length ? 'Además, ten en cuenta' : 'Antes de guardar, revisa'}:</strong></p><ul>${adv.map(item).join('')}</ul></div>`;
    }
    return h;
}

// ───────────── Pantalla ─────────────
const $q = (raiz, sel) => raiz.querySelector(sel);

function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto);
    return new Promise((ok, mal) => {
        const t = document.createElement('textarea');
        t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy') ? ok() : mal(new Error('copy')); } catch (e) { mal(e); } finally { t.remove(); }
    });
}

function mensaje(el, texto, tipo = 'exito') {
    if (!el) return;
    el.textContent = texto;
    el.className = texto ? `admin-msg ${tipo}` : 'admin-msg';
}

function textoErrorRed(error) {
    if (!error) return '';
    if (error.code === '42501') return 'No tienes permiso para esta acción.';
    return 'No se pudo completar la acción. Revisa tu conexión e inténtalo otra vez.';
}

export function iniciarBancoAdmin({ contenedor, cliente, confirmarAccion, alCambiar = () => {} }) {
    if (!contenedor || !cliente) return null;

    contenedor.innerHTML = `
        <details class="admin-form-caja imp-bloque" id="impDetImportar">
            <summary class="imp-resumen">Importar preguntas y catálogo</summary>
            <p class="ent-ayuda">Pega un lote en JSON con las secciones que necesites: <code>familias</code>, <code>carreras</code> y/o <code>preguntas</code>.
                Primero se valida y ves una vista previa; <strong>nada se guarda</strong> hasta que pulses «Guardar como borrador».
                Si hay un solo error, no se guarda nada. Lo importado nunca se publica solo.</p>
            <label class="imp-etiqueta" for="impModo">Qué hago con lo que pegues</label>
            <select id="impModo" class="imp-modo">
                <option value="crear">Crear contenido nuevo (falla si el id ya existe)</option>
                <option value="actualizar">Actualizar contenido existente (falla si el id no existe)</option>
            </select>
            <label class="imp-etiqueta" for="impTexto">Lote JSON</label>
            <textarea id="impTexto" class="imp-texto" rows="14" spellcheck="false" placeholder='{ "lote": "contabilidad-ola1", "familias": [], "carreras": [], "preguntas": [] }'></textarea>
            <div class="ent-acciones">
                <button type="button" class="admin-form-submit ent-confirmar" id="impValidar">Validar y ver vista previa</button>
                <button type="button" class="admin-form-submit ent-confirmar" id="impGuardar" disabled>Guardar como borrador</button>
                <button type="button" class="da-btn" id="impEjemplo">Copiar ejemplo</button>
                <label class="da-btn imp-archivo">Cargar archivo .json<input type="file" id="impArchivo" accept=".json,application/json" hidden></label>
                <button type="button" class="da-btn" id="impLimpiar">Limpiar</button>
            </div>
            <p class="admin-msg" id="impMsg"></p>
            <div id="impInforme"></div>
            <div id="impPrevia"></div>
        </details>

        <details class="admin-form-caja imp-bloque" id="impDetBanco">
            <summary class="imp-resumen">Banco de preguntas <span class="ent-n" id="impNBorradores" title="Borradores por revisar"></span></summary>
            <p class="ent-ayuda">Aquí decides qué ven los alumnos. «Publicar» muestra la pregunta; «Validada» solo se marca cuando alguien con conocimientos de esa carrera la revisó.</p>
            <div class="da-filtros ent-filtros">
                <button type="button" class="da-btn imp-estado activo" data-estado="borrador">Borradores <span class="ent-n">0</span></button>
                <button type="button" class="da-btn imp-estado" data-estado="publicada">Publicadas <span class="ent-n">0</span></button>
                <button type="button" class="da-btn imp-estado" data-estado="archivada">Archivadas <span class="ent-n">0</span></button>
            </div>
            <p class="admin-msg" id="impMsgBanco"></p>
            <div id="impBanco"><p class="admin-vacio">Se carga al abrir esta sección.</p></div>
        </details>

        <details class="admin-form-caja imp-bloque" id="impDetCatalogo">
            <summary class="imp-resumen">Catálogo de carreras y familias</summary>
            <p class="ent-ayuda">Catálogo común, independiente de la universidad. Una carrera puede estar en varias familias y hereda las preguntas de todas.</p>
            <div id="impCatalogo"><p class="admin-vacio">Se carga al abrir esta sección.</p></div>
        </details>`;

    const raiz = contenedor;
    const estado = { validado: null, modo: 'crear', filtro: 'borrador', preguntas: [], familias: [], carreras: [], bancoCargado: false, catalogoCargado: false };

    // ── Importar ──
    const txt = $q(raiz, '#impTexto');
    const btnGuardar = $q(raiz, '#impGuardar');
    const modoSel = $q(raiz, '#impModo');

    function invalidar() {
        estado.validado = null;
        btnGuardar.disabled = true;
    }
    txt.addEventListener('input', () => { invalidar(); mensaje($q(raiz, '#impMsg'), ''); });
    modoSel.addEventListener('change', () => { invalidar(); $q(raiz, '#impInforme').innerHTML = ''; $q(raiz, '#impPrevia').innerHTML = ''; });

    async function llamarImportar(lote, modo, soloValidar) {
        const { data, error } = await cliente.rpc('entrevista_importar', { p_lote: lote, p_modo: modo, p_solo_validar: soloValidar });
        if (error) { console.warn('Entrevista (Admin): importar', error); return { fallo: textoErrorRed(error) }; }
        return { res: data };
    }

    $q(raiz, '#impValidar').addEventListener('click', async () => {
        const msg = $q(raiz, '#impMsg');
        invalidar();
        $q(raiz, '#impInforme').innerHTML = ''; $q(raiz, '#impPrevia').innerHTML = '';
        const a = analizarTexto(txt.value);
        if (a.error) { mensaje(msg, a.error, 'error'); return; }
        mensaje(msg, 'Validando…');
        const boton = $q(raiz, '#impValidar'); boton.disabled = true;
        const modo = modoSel.value;
        const { res, fallo } = await llamarImportar(a.lote, modo, true);
        boton.disabled = false;
        if (fallo) { mensaje(msg, fallo, 'error'); return; }
        mensaje(msg, '');
        $q(raiz, '#impInforme').innerHTML = htmlInforme(res);
        $q(raiz, '#impPrevia').innerHTML = htmlVistaPrevia(a.lote);
        if (res.ok) {
            estado.validado = { texto: txt.value, modo };
            btnGuardar.disabled = false;
        }
    });

    btnGuardar.addEventListener('click', async () => {
        const msg = $q(raiz, '#impMsg');
        if (!estado.validado || estado.validado.texto !== txt.value || estado.validado.modo !== modoSel.value) {
            invalidar(); mensaje(msg, 'El texto cambió después de validar. Vuelve a validar antes de guardar.', 'error'); return;
        }
        const a = analizarTexto(txt.value);
        if (a.error) { mensaje(msg, a.error, 'error'); return; }
        if (estado.validado.modo === 'actualizar') {
            const si = await confirmarAccion('Vas a cambiar contenido que ya existe. Si alguna pregunta está publicada, los alumnos verán el cambio de inmediato.', { titulo: '¿Guardar los cambios?', textoBoton: 'Sí, guardar cambios' });
            if (!si) return;
        }
        btnGuardar.disabled = true; mensaje(msg, 'Guardando…');
        const { res, fallo } = await llamarImportar(a.lote, estado.validado.modo, false);
        if (fallo) { btnGuardar.disabled = false; mensaje(msg, fallo, 'error'); return; }
        $q(raiz, '#impInforme').innerHTML = htmlInforme(res);
        if (!res.ok) { mensaje(msg, 'La base encontró problemas y no guardó nada.', 'error'); invalidar(); return; }
        mensaje(msg, '');
        $q(raiz, '#impPrevia').innerHTML = '';
        estado.validado = null; txt.value = '';
        estado.bancoCargado = false; estado.catalogoCargado = false;
        if ($q(raiz, '#impDetBanco').open) cargarBanco();
        if ($q(raiz, '#impDetCatalogo').open) cargarCatalogo();
        cargarContadorBorradores();
        alCambiar();
    });

    $q(raiz, '#impEjemplo').addEventListener('click', async () => {
        const msg = $q(raiz, '#impMsg');
        try { await copiarTexto(JSON.stringify(EJEMPLO_LOTE, null, 2)); mensaje(msg, 'Ejemplo copiado. Pégalo en el cuadro y cámbialo por tu contenido.'); }
        catch { mensaje(msg, 'No se pudo copiar. Selecciona el texto y cópialo a mano.', 'error'); }
    });

    $q(raiz, '#impArchivo').addEventListener('change', async (e) => {
        const archivo = e.target.files && e.target.files[0];
        if (!archivo) return;
        const msg = $q(raiz, '#impMsg');
        if (archivo.size > 1024 * 1024) { mensaje(msg, 'El archivo pesa más de 1 MB: divide el lote en partes.', 'error'); e.target.value = ''; return; }
        txt.value = await archivo.text();
        e.target.value = '';
        invalidar();
        mensaje(msg, `Se cargó «${archivo.name}». Ahora pulsa «Validar y ver vista previa».`);
    });

    $q(raiz, '#impLimpiar').addEventListener('click', () => {
        txt.value = ''; invalidar();
        $q(raiz, '#impInforme').innerHTML = ''; $q(raiz, '#impPrevia').innerHTML = ''; mensaje($q(raiz, '#impMsg'), '');
    });

    // ── Datos compartidos (banco y catálogo) ──
    async function leerTodo() {
        const [p, f, c] = await Promise.all([
            cliente.from('entrevista_preguntas').select('id,tipo,capa,familia,carreras,categoria,pregunta,estado,validacion,revision_especialista,paquete,orden,actualizado_en,ficha').order('actualizado_en', { ascending: false }).limit(2000),
            cliente.from('entrevista_familias').select('id,nombre,orden').order('orden', { ascending: true }),
            cliente.from('entrevista_carreras').select('id,nombre,alias,familias,estado').order('nombre', { ascending: true }),
        ]);
        const error = p.error || f.error || c.error;
        if (error) { console.warn('Entrevista (Admin): leer el banco', error); return false; }
        estado.preguntas = p.data || []; estado.familias = f.data || []; estado.carreras = c.data || [];
        return true;
    }
    const nombreFam = (id) => (estado.familias.find((x) => x.id === id) || {}).nombre || id;
    const nombreCar = (id) => (estado.carreras.find((x) => x.id === id) || {}).nombre || id;

    async function cargarContadorBorradores() {
        const { count, error } = await cliente.from('entrevista_preguntas').select('id', { count: 'exact', head: true }).eq('estado', 'borrador');
        const g = $q(raiz, '#impNBorradores');
        if (error || !g) return;
        g.textContent = count ? String(count) : '';
        g.style.display = count ? '' : 'none';
    }

    // ── Banco ──
    function chipsPregunta(p) {
        const capa = p.tipo === 'general' ? CAPAS.general : (CAPAS[p.capa] || CAPAS.carrera);
        let h = `<span class="imp-capa ${capa.clase}">${capa.texto}</span>`;
        if (p.familia) h += `<span class="ent-chip ent-cat">${esc(nombreFam(p.familia))}</span>`;
        lista(p.carreras).forEach((c) => { h += `<span class="ent-chip ent-na">${esc(nombreCar(c))}</span>`; });
        if (p.tipo === 'tecnica') h += p.validacion === 'validada'
            ? '<span class="ent-chip imp-validada">Validada</span>'
            : '<span class="ent-chip ent-extra">Investigada · sin revisión técnica</span>';
        if (p.tipo === 'tecnica' && p.revision_especialista === 'pendiente') h += '<span class="ent-chip ent-extra">Revisión especializada pendiente</span>';
        if (p.tipo === 'tecnica' && p.revision_especialista === 'hecha') h += '<span class="ent-chip imp-validada">Revisión especializada hecha</span>';
        if (p.paquete) h += `<span class="ent-chip ent-na">lote ${esc(p.paquete)}</span>`;
        return h;
    }

    function botonesPregunta(p) {
        const b = (accion, texto) => `<button type="button" class="da-btn" data-accion="${accion}">${texto}</button>`;
        const lista2 = [];
        if (p.estado === 'borrador') lista2.push(b('publicar', 'Publicar'), b('archivar', 'Archivar'));
        else if (p.estado === 'publicada') lista2.push(b('borrador', 'Despublicar (volver a borrador)'), b('archivar', 'Archivar'));
        else lista2.push(b('borrador', 'Volver a borrador'));
        if (p.tipo === 'tecnica') {
            if (p.revision_especialista === 'pendiente') lista2.push(b('revision-hecha', 'Marcar revisión especializada como hecha'));
            else if (p.revision_especialista === 'hecha') lista2.push(b('revision-pendiente', 'Volver a pedir revisión'));
            else lista2.push(b('revision-pendiente', 'Pedir revisión especializada'));
            lista2.push(p.validacion === 'validada' ? b('invalidar', 'Quitar «validada»') : b('validar', 'Marcar como validada'));
        }
        return `<div class="ent-acciones">${lista2.join('')}</div>`;
    }

    function pintarBanco() {
        const cuentas = { borrador: 0, publicada: 0, archivada: 0 };
        estado.preguntas.forEach((p) => { cuentas[p.estado] = (cuentas[p.estado] || 0) + 1; });
        raiz.querySelectorAll('.imp-estado').forEach((b) => {
            b.classList.toggle('activo', b.dataset.estado === estado.filtro);
            b.querySelector('.ent-n').textContent = String(cuentas[b.dataset.estado] || 0);
        });
        const visibles = estado.preguntas.filter((p) => p.estado === estado.filtro);
        $q(raiz, '#impBanco').innerHTML = visibles.length
            ? visibles.map((p) => `<div class="admin-item ent-item" data-id="${esc(p.id)}">
                    <div class="ent-chips">${chipsPregunta(p)}</div>
                    <h4 class="ent-titulo">${esc(p.pregunta)}</h4>
                    <details class="imp-pregunta"><summary>Ver ficha</summary>${fichaResumen(p)}</details>
                    ${botonesPregunta(p)}
                </div>`).join('')
            : `<p class="admin-vacio">${estado.filtro === 'borrador' ? 'No hay borradores por revisar.' : 'No hay preguntas en esta vista.'}</p>`;
    }

    async function cargarBanco() {
        $q(raiz, '#impBanco').innerHTML = '<p class="admin-vacio">Cargando…</p>';
        if (!(await leerTodo())) { $q(raiz, '#impBanco').innerHTML = '<p class="admin-vacio">No se pudo cargar el banco. Revisa tu conexión y vuelve a abrir la sección.</p>'; return; }
        estado.bancoCargado = true;
        pintarBanco();
    }

    raiz.querySelectorAll('.imp-estado').forEach((b) => b.addEventListener('click', () => { estado.filtro = b.dataset.estado; pintarBanco(); }));

    $q(raiz, '#impBanco').addEventListener('click', async (e) => {
        const boton = e.target.closest('[data-accion]');
        const item = e.target.closest('.ent-item');
        if (!boton || !item) return;
        const p = estado.preguntas.find((x) => x.id === item.dataset.id);
        if (!p) return;
        const cambios = {
            publicar: { estado: 'publicada' }, archivar: { estado: 'archivada' }, borrador: { estado: 'borrador' },
            validar: { validacion: 'validada' }, invalidar: { validacion: 'investigada' },
            'revision-hecha': { revision_especialista: 'hecha' }, 'revision-pendiente': { revision_especialista: 'pendiente', validacion: 'investigada' },
        }[boton.dataset.accion];
        if (!cambios) return;
        const msg = $q(raiz, '#impMsgBanco');
        if (boton.dataset.accion === 'publicar') {
            const aviso = p.tipo === 'tecnica' && p.validacion !== 'validada'
                ? 'Esta pregunta técnica todavía no está marcada como validada: nadie con conocimientos de la carrera la ha revisado. Los alumnos la verán igual.'
                : 'Los alumnos verán esta pregunta de inmediato.';
            if (!(await confirmarAccion(aviso, { titulo: '¿Publicar esta pregunta?', textoBoton: 'Sí, publicar' }))) return;
        }
        if (boton.dataset.accion === 'validar' && p.revision_especialista === 'pendiente') {
            mensaje(msg, 'Esta pregunta tiene la revisión especializada pendiente: márcala como hecha cuando alguien de la carrera la revise y luego valídala.', 'error'); return;
        }
        if (boton.dataset.accion === 'revision-hecha') {
            if (!(await confirmarAccion('Márcala como hecha solo si alguien con conocimientos de esa carrera ya revisó el contenido.', { titulo: '¿La revisión ya se hizo?', textoBoton: 'Sí, ya se revisó' }))) return;
        }
        if (boton.dataset.accion === 'validar') {
            if (!(await confirmarAccion('Márcala como validada solo si alguien con conocimientos de esa carrera ya la revisó.', { titulo: '¿Marcar como validada?', textoBoton: 'Sí, está validada' }))) return;
        }
        boton.disabled = true;
        const { error } = await cliente.from('entrevista_preguntas').update(cambios).eq('id', p.id);
        boton.disabled = false;
        if (error) { console.warn('Entrevista (Admin): cambiar pregunta', error); mensaje(msg, textoErrorRed(error), 'error'); return; }
        Object.assign(p, cambios);
        mensaje(msg, `«${p.pregunta}» actualizada.`);
        pintarBanco(); cargarContadorBorradores(); alCambiar();
    });

    // ── Catálogo ──
    function pintarCatalogo() {
        const activas = estado.carreras.filter((c) => c.estado !== 'archivada');
        const cuenta = (fn) => estado.preguntas.filter(fn).length;
        const publicadas = (fn) => estado.preguntas.filter((p) => p.estado === 'publicada' && fn(p)).length;
        if (!estado.familias.length && !activas.length) {
            $q(raiz, '#impCatalogo').innerHTML = '<p class="admin-vacio">Todavía no hay familias ni carreras. Impórtalas con un lote JSON.</p>'; return;
        }
        const filaCarrera = (c) => {
            const propias = (p) => lista(p.carreras).includes(c.id);
            const heredadas = (p) => p.capa === 'familia' && lista(c.familias).includes(p.familia) && (lista(p.carreras).length === 0 || lista(p.carreras).includes(c.id));
            return `<li><strong>${esc(c.nombre)}</strong>${lista(c.alias).length ? ` <span class="imp-meta">también: ${lista(c.alias).map(esc).join(', ')}</span>` : ''}
                <span class="imp-meta">· ${cuenta((p) => p.capa === 'carrera' && propias(p))} propias · ${cuenta(heredadas)} de su familia · ${publicadas((p) => (p.capa === 'carrera' && propias(p)) || heredadas(p))} publicadas</span></li>`;
        };
        let h = estado.familias.map((f) => {
            const dentro = activas.filter((c) => lista(c.familias).includes(f.id));
            return `<div class="imp-fam"><h5 class="imp-h">${esc(f.nombre)} <small>${esc(f.id)} · ${cuenta((p) => p.capa === 'familia' && p.familia === f.id)} preguntas de familia</small></h5>
                ${dentro.length ? `<ul class="imp-lista">${dentro.map(filaCarrera).join('')}</ul>` : '<p class="imp-meta">Todavía sin carreras.</p>'}</div>`;
        }).join('');
        const sueltas = activas.filter((c) => !lista(c.familias).length);
        if (sueltas.length) h += `<div class="imp-fam"><h5 class="imp-h">Sin familia <small>solo ven las preguntas generales</small></h5><ul class="imp-lista">${sueltas.map(filaCarrera).join('')}</ul></div>`;
        $q(raiz, '#impCatalogo').innerHTML = h;
    }

    async function cargarCatalogo() {
        $q(raiz, '#impCatalogo').innerHTML = '<p class="admin-vacio">Cargando…</p>';
        if (!(await leerTodo())) { $q(raiz, '#impCatalogo').innerHTML = '<p class="admin-vacio">No se pudo cargar el catálogo. Vuelve a abrir la sección.</p>'; return; }
        estado.catalogoCargado = true;
        pintarCatalogo();
    }

    $q(raiz, '#impDetBanco').addEventListener('toggle', (e) => { if (e.target.open && !estado.bancoCargado) cargarBanco(); });
    $q(raiz, '#impDetCatalogo').addEventListener('toggle', (e) => { if (e.target.open && !estado.catalogoCargado) cargarCatalogo(); });

    cargarContadorBorradores();
    return { cargarBanco, cargarCatalogo };
}
