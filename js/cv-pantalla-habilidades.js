// js/cv-pantalla-habilidades.js — Pantalla propia de «Habilidades»: un carrusel de seis grupos de colores
// (Conocimientos, Software y tecnologías, Equipos, Métodos y técnicas, Habilidades personales, Idiomas).
// El director (cv-profesional.js) la dibuja en #dpPantalla. Cada grupo tiene un campo «escribe o elige» con su ▼, ideas con botón ↻ para ver otras
// y, debajo, lo que elegiste con su nivel opcional. El área de las ideas se guarda en cv:ajustes (areaIdeas) y solo cambia lo que se ofrece:
// escribir libre sigue permitido en cualquier grupo. Nada de esta pantalla lleva a otra sección.
// Lo guardado sigue siendo el elemento «habilidad» de siempre: Conocimientos y Métodos → categoria 'tecnica'; Software y Equipos → 'herramienta'.
// Para saber en qué grupo va cada uno se añade el campo opcional «grupo»; lo que se guardó antes sin él se muestra en Conocimientos (técnicas) o Software (herramientas).
import { E } from './cv-estado.js?v=2';
import * as C from './desarrollo-contenido.js?v=17';
import { CLAVE_AJUSTES } from './desarrollo-estado.js?v=5';
import { D, el, sinTildes } from './cv-base.js?v=5';
import { mismoNombre, limpiarEspacios } from './cv-forma.js?v=1';
import { botonBorrarPaso } from './cv-borrado.js?v=9';

const GRUPOS = [
    { k: 'c', cat: 'tecnica', grupo: 'conocimientos', areaKey: 'conocimientos', nombre: 'Conocimientos', sub: 'Lo que sabes de tu carrera o área, aunque no uses una herramienta', col: '#3C7CF8' },
    { k: 's', cat: 'herramienta', grupo: 'software', areaKey: 'software', nombre: 'Software y tecnologías', sub: 'Programas, lenguajes y plataformas', col: '#12A66B' },
    { k: 'e', cat: 'herramienta', grupo: 'equipos', areaKey: 'equipos', nombre: 'Equipos', sub: 'Instrumentos y máquinas', col: '#0AA5C2' },
    { k: 'm', cat: 'tecnica', grupo: 'metodos', areaKey: 'metodos', nombre: 'Métodos y técnicas', sub: 'Cómo trabajas y analizas', col: '#D98A00' },
    { k: 'p', cat: 'personal', nombre: 'Habilidades personales', sub: 'Hasta 5, sin niveles', col: '#6600CC' },
    { k: 'i', cat: 'idioma', nombre: 'Idiomas', sub: 'Con su nivel', col: '#D62839' },
];
const GRUPO_ANTIGUO = { tecnica: 'conocimientos', herramienta: 'software' };   // lo guardado antes de que existiera «grupo»
const AREA_POR_DEFECTO = 'ingenieria';
const MAX_LETRAS = 80;   // nombre de una habilidad o idioma (el más largo del catálogo tiene 57)
const MAX_VISIBLES = 8;
const PAD_CARRUSEL = 28;     // debe coincidir con el relleno lateral de .dph-car en css/cv-habilidades.css
const IDIOMAS = ['Inglés', 'Portugués', 'Francés', 'Alemán', 'Italiano', 'Chino mandarín', 'Japonés', 'Coreano', 'Ruso', 'Árabe', 'Quechua', 'Aimara', 'Neerlandés', 'Catalán', 'Hindi', 'Turco', 'Polaco', 'Sueco', 'Lengua de señas'];
const LEYENDA = [['Básico', 'conozco los fundamentos'], ['Intermedio', 'lo he aplicado en trabajos o proyectos'], ['Avanzado', 'lo uso con soltura en situaciones complejas']];   // «Nativo» (solo idiomas) no necesita explicación
const ACCESO = 'Marcar una herramienta o equipo significa que la conoces o la has usado. No implica certificación, autorización ni habilitación profesional para utilizarla en cualquier contexto.';
const AVISO_PCT = 'Evita porcentajes como «85 %»: dan una falsa sensación de precisión. Elige un nivel o déjalo sin nivel.';
const PLACEHOLDER = 'Busca, elige de la lista o escribe la tuya';

const t = (v) => String(v == null ? '' : v).trim();
const igual = (a, b) => mismoNombre(a, b);      // sin tildes ni mayúsculas: «Análisis» y «analisis» son la misma habilidad
const todas = () => D.leerCV().habilidades.filter((h) => t(h.nombre));
const delGrupo = (g) => todas().filter((h) => h.categoria === g.cat && (!g.grupo || (h.grupo || GRUPO_ANTIGUO[h.categoria]) === g.grupo));
const yaExiste = (cat, nombre) => todas().some((h) => h.categoria === cat && igual(h.nombre, nombre));
// Repetida: la misma habilidad ya aparece antes en tu lista (por ejemplo, en otro grupo). La primera nunca se marca.
const esRepetida = (h) => { const prim = todas().find((x) => mismoNombre(x.nombre, h.nombre)); return !!prim && prim.id !== h.id; };
const firmaDe = (lista) => lista.map((h) => `${h.id}|${h.nombre}|${h.nivel || ''}|${JSON.stringify(h.detalle || '')}`).join('~');

let catalogo = null;
async function cargarCatalogo() {
    if (!catalogo) catalogo = (await import('./cv-catalogo-areas.js?v=3')).CATALOGO_AREAS;      // solo se descarga al entrar a Habilidades
    return catalogo;
}
const areaGuardada = () => { const a = (D.leerCV().ajustes || {}).areaIdeas; return catalogo && catalogo[a] ? a : AREA_POR_DEFECTO; };

// Cambia UN elemento sin tocar los demás y conserva todos sus campos (un nivel vacío se quita del todo).
function actualizar(id, cambios, quitar = []) {
    const actual = D.leerCV().habilidades.find((x) => x.id === id);
    if (!actual) return;
    const nuevo = { ...actual, ...cambios };
    quitar.forEach((k) => { delete nuevo[k]; });
    D.guardarElemento('habilidad', nuevo);
    E.alRefrescar();
}

let activa = null;
export function conciliarHabilidades() { if (activa) activa.repintar(); }

export function pantallaHabilidades(paso, { alHub, alAbrir }) {
    let areaClave = AREA_POR_DEFECTO;
    const vistas = new Map();               // k → { slide, tab, pintar, cerrarLista }
    let actual = 'c';

    // ── piezas comunes ──
    const selectNivel = (valor, { vacio, etiqueta, alCambiar, idioma = false }) => {
        const s = el('select', { 'aria-label': etiqueta },
            vacio ? el('option', { value: '', text: 'Sin nivel' }) : null,
            (idioma ? C.NIVELES_IDIOMA : C.NIVELES).map((n) => el('option', { value: n, text: n })));
        s.value = valor || '';
        s.addEventListener('change', () => alCambiar(s.value));
        return s;
    };
    const botonQuitar = (h, g) => el('button', { type: 'button', class: 'dph-x', 'aria-label': `Quitar ${h.nombre}`, text: '×',
        onclick: () => { D.quitarElemento('habilidad', h.id); E.alRefrescar(); repintar(); } });
    const leyenda = (g) => el('p', { class: 'dph-ley', style: `--c:${g.col}` },
        LEYENDA.flatMap(([a, b], i) => [i ? ' · ' : '', el('b', { text: `${a}: ` }), b]), '. El nivel es opcional.');
    const nota = (g, texto) => el('p', { class: 'dph-nota', style: `--c:${g.col}`, text: texto });
    const contador = (g, n) => {
        if (g.k === 'p') return ['Elegidas ', el('span', { class: 'dph-cnt', text: `· ${n} de ${C.MAX_PERSONALES}` })];
        const base = g.k === 'i' ? 'Idiomas elegidos' : 'Lo que elegiste';
        return n ? [`${base} `, el('span', { class: 'dph-cnt', text: `· ${n}` })] : [base];
    };

    // «css» → «CSS», «excel» → «Excel»: si lo escrito coincide con un nombre del catálogo (de cualquier área) se guarda con la forma del catálogo;
    // si no, solo se pone la mayúscula inicial (sin tocar «iPhone», «eBay»…). Nada más se cambia solo.
    function nombreCanonico(g, nombre) {
        const clave = sinTildes(nombre.toLowerCase());
        const lista = g.k === 'p' ? C.CATALOGO.per : g.k === 'i' ? IDIOMAS
            : (catalogo ? Object.values(catalogo).flatMap((a) => (a && a[g.areaKey]) || []) : []);
        const igual = lista.find((x) => sinTildes(x.toLowerCase()) === clave);
        if (igual) return igual;
        return /^[a-zñáéíóúü]/.test(nombre) && !/^[a-zñáéíóúü][A-Z]/.test(nombre) ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : nombre;
    }
    function agregar(g, texto, msg, extra = {}) {
        const nombre = nombreCanonico(g, limpiarEspacios(t(texto)));
        const fallo = (m) => { msg.textContent = m; return false; };
        if (!nombre) return fallo(g.k === 'i' ? 'Escribe un idioma antes de agregarlo.' : 'Escribe algo antes de agregarlo.');
        if (yaExiste(g.cat, nombre)) return fallo(g.k === 'p' ? 'Ya la agregaste.' : 'Ya lo agregaste.');
        if (g.k === 'p' && delGrupo(g).length >= C.MAX_PERSONALES) return fallo(`Puedes elegir hasta ${C.MAX_PERSONALES}. Quita una para elegir otra.`);
        msg.textContent = '';
        D.nuevoElemento('habilidad', { categoria: g.cat, ...(g.grupo ? { grupo: g.grupo } : {}), nombre, ...extra });
        E.alRefrescar();
        return true;
    }

    // ── un grupo ──
    function armarGrupo(g) {
        const esIdioma = g.k === 'i', esPersonal = g.k === 'p';
        const slide = el('section', { class: 'dph-slide', id: `dph-sl-${g.k}`, style: `--c:${g.col}`, 'aria-label': g.nombre });
        const msg = el('p', { class: 'dph-msg', role: 'status' });
        const chosen = el('div', { class: 'dph-chosen' + (esIdioma ? ' col' : '') });
        const lab = el('p', { class: 'dph-lab' });
        let extraNuevo = () => ({}), limpiarNuevo = () => {}, ideasBox = null, entrada = null, lista = null, pct = null, q = '', abierta = false, activaIdx = -1, visibles = [], labIdeas = null, lote = [], loteArea = null, btnOtras = null;
        const vistos = new Set();

        // ideas ofrecidas (catálogo del área, o el general de personales) sin las ya elegidas
        const catalogoDe = () => (esPersonal ? C.CATALOGO.per : esIdioma ? IDIOMAS : ((catalogo && catalogo[areaClave] && catalogo[areaClave][g.areaKey]) || []));
        const libres = () => catalogoDe().filter((x) => !yaExiste(g.cat, x));
        const llena = () => esPersonal && delGrupo(g).length >= C.MAX_PERSONALES;
        const descr = (x) => (esPersonal ? C.DESCRIPCION_PERSONAL[x] : '') || '';

        function cerrarLista() { abierta = false; activaIdx = -1; if (lista) lista.hidden = true; if (entrada) entrada.setAttribute('aria-expanded', 'false'); }
        function pintarLista() {
            if (!lista) return;
            lista.hidden = !abierta;
            entrada.setAttribute('aria-expanded', String(abierta));
            if (!abierta) return;
            const qn = sinTildes(q.trim());
            visibles = llena() ? [] : libres().filter((x) => !qn || sinTildes(x).includes(qn) || sinTildes(descr(x)).includes(qn)).sort((a, b) => a.localeCompare(b, 'es'));
            lista.replaceChildren(...(visibles.length
                ? visibles.map((x, i) => el('div', { class: 'dph-op' + (i === activaIdx ? ' act' : ''), role: 'option', 'aria-selected': String(i === activaIdx),
                    onmousedown: (e) => e.preventDefault(), onclick: () => elegirIdea(x) }, el('span', { text: x }), descr(x) ? el('small', { text: descr(x) }) : null))
                : [el('div', { class: 'dph-op nada', text: llena() ? 'Ya elegiste el máximo.' : 'Sin coincidencias: pulsa Enter para agregar lo que escribiste.' })]));
        }
        function elegirIdea(x) {
            if (agregar(g, x, msg, extraNuevo())) { q = ''; entrada.value = ''; pct.hidden = true; cerrarLista(); limpiarNuevo(); repintarGrupo(g); entrada.focus(); } else repintarGrupo(g);
        }
        function enviarLibre() {
            if (agregar(g, entrada.value, msg, extraNuevo())) { q = ''; entrada.value = ''; pct.hidden = true; cerrarLista(); limpiarNuevo(); repintarGrupo(g); } else { cerrarLista(); }
        }

        // las ideas de abajo NO cambian solas al elegir una: solo desaparece la elegida; el botón ↻ trae otro grupo hasta recorrerlas todas
        function siguienteLote() {
            const l = libres();
            let pool = l.filter((x) => !vistos.has(x));
            if (!pool.length) { vistos.clear(); pool = l; }
            lote = pool.slice(0, MAX_VISIBLES);
            lote.forEach((x) => vistos.add(x));
        }
        function pintarIdeas() {
            if (!ideasBox) return;
            const qn = sinTildes(q.trim());
            const todasLibres = libres();
            if (loteArea !== areaClave) { vistos.clear(); lote = []; loteArea = areaClave; }
            lote = lote.filter((x) => todasLibres.includes(x));
            if (!lote.length && todasLibres.length) siguienteLote();
            if (btnOtras) btnOtras.hidden = todasLibres.length <= MAX_VISIBLES;
            const lis = qn ? todasLibres.filter((x) => sinTildes(x).includes(qn)).slice(0, 24) : [...lote].sort((a, b) => a.localeCompare(b, 'es'));
            const sinCat = !catalogo && !esPersonal && !esIdioma;
            labIdeas.hidden = llena();
            ideasBox.hidden = llena();
            ideasBox.replaceChildren(...(lis.length
                ? lis.map((x) => el('button', { type: 'button', class: 'dph-idea', text: `+ ${x}`, title: descr(x) || null, onclick: () => { if (agregar(g, x, msg, extraNuevo())) { q = ''; entrada.value = ''; pct.hidden = true; limpiarNuevo(); } repintarGrupo(g); } }))
                : [el('span', { class: 'dph-vacio', text: sinCat ? 'Cargando ideas…' : (qn ? 'Sin coincidencias: pulsa Enter para agregar lo que escribiste.' : 'Ya elegiste todas las ideas de este grupo.') })]));
        }

        function pintarElegidas() {
            const items = delGrupo(g);
            lab.replaceChildren(...contador(g, items.length));
            const firma = firmaDe(items) + '#' + items.map((x) => (esRepetida(x) ? 1 : 0)).join('');
            if (chosen.dataset.firma === firma) return;
            chosen.dataset.firma = firma;
            if (!items.length) { chosen.replaceChildren(el('p', { class: 'dph-vacio', text: 'Aún no elegiste nada aquí.' })); return; }
            chosen.replaceChildren(...items.map((h) => (esIdioma ? chipIdioma(h) : chipNormal(h))));
        }
        const refirmar = () => { chosen.dataset.firma = firmaDe(delGrupo(g)); };      // un cambio propio de nivel no reconstruye los chips

        function chipNormal(h) {
            return el('span', { class: 'dph-chip', title: descr(h.nombre) || null },
                el('b', { text: h.nombre }),
                esRepetida(h) ? el('small', { class: 'dph-rep', text: 'repetida' }) : null,
                esPersonal ? null : selectNivel(h.nivel, { vacio: true, etiqueta: `Nivel de ${h.nombre}`,
                    alCambiar: (v) => { actualizar(h.id, v ? { nivel: v } : {}, v ? [] : ['nivel']); refirmar(); } }),
                botonQuitar(h, g));
        }
        function chipIdioma(h) {
            const det = (h.detalle && typeof h.detalle === 'object') ? h.detalle : {};
            const guardarDet = (k, v) => {
                const cur = D.leerCV().habilidades.find((x) => x.id === h.id); if (!cur) return;
                const nuevo = { ...((cur.detalle && typeof cur.detalle === 'object') ? cur.detalle : {}) };
                if (v) nuevo[k] = v; else delete nuevo[k];
                const hay = Object.keys(nuevo).length;
                actualizar(h.id, hay ? { detalle: nuevo } : {}, hay ? [] : ['detalle']); refirmar();
            };
            const campos = C.DETALLE_IDIOMA.map(([k, etiqueta]) => {
                const s = el('select', { id: `dph-det-${h.id}-${k}` }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES_IDIOMA.map((n) => el('option', { value: n, text: n })));
                s.value = det[k] || '';
                s.addEventListener('change', () => guardarDet(k, s.value));
                return el('label', { for: s.id }, el('span', { text: etiqueta }), s);
            });
            return el('div', { class: 'dph-chipi' },
                el('span', { class: 'dph-chip' }, el('b', { text: h.nombre }),
                    selectNivel(h.nivel || 'Intermedio', { idioma: true, vacio: false, etiqueta: `Nivel general de ${h.nombre}`, alCambiar: (v) => { actualizar(h.id, { nivel: v }); refirmar(); } }),
                    botonQuitar(h, g)),
                el('details', { class: 'dph-det', open: Object.keys(det).length ? true : null }, el('summary', { text: 'Detallar por habilidad (opcional)' }), el('div', { class: 'dph-det4' }, campos)));
        }

        // ── encabezado y cuerpo ──
        const body = el('div', { class: 'dph-sbody' });
        slide.append(el('header', { class: 'dph-sh' }, el('div', {}, el('h2', { text: g.nombre }), el('p', { text: g.sub }))), body);

        {
            entrada = el('input', { type: 'text', class: 'dph-in', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': `dph-lista-${g.k}`, 'aria-autocomplete': 'list',
                'aria-label': esIdioma ? 'Buscar o agregar un idioma' : `Buscar o agregar a ${g.nombre}`, placeholder: esIdioma ? 'Busca, elige o escribe un idioma' : PLACEHOLDER, autocomplete: 'off', maxlength: MAX_LETRAS });
            lista = el('div', { class: 'dph-lista', id: `dph-lista-${g.k}`, role: 'listbox', 'aria-label': g.nombre, hidden: true });
            const flecha = el('button', { type: 'button', class: 'dph-flecha', 'aria-label': `Ver todas las ideas de ${g.nombre}`, tabindex: '-1', text: '▼' });
            pct = el('p', { class: 'dph-pct', hidden: true, text: AVISO_PCT });
            labIdeas = el('p', { class: 'dph-lab dph-lab-ideas' });
            btnOtras = el('button', { type: 'button', class: 'dph-otras', title: 'Ver otras ideas', 'aria-label': 'Ver otras ideas', onclick: () => { siguienteLote(); pintarIdeas(); } }, el('span', { class: 'dph-otras-ic', 'aria-hidden': 'true', text: '↻' }), ' Otras ideas');
            ideasBox = el('div', { class: 'dph-ideas' });
            let nivNuevo = null, detNuevo = null;
            if (esIdioma) {
                nivNuevo = selectNivel('Intermedio', { idioma: true, vacio: false, etiqueta: 'Nivel general del idioma que vas a agregar', alCambiar: () => {} });
                const dets = C.DETALLE_IDIOMA.map(([k, etiqueta]) => { const sl = el('select', { id: `dph-nuevo-${k}` }, el('option', { value: '', text: 'Igual que el general' }), C.NIVELES_IDIOMA.map((n) => el('option', { value: n, text: n }))); return { k, sl, etiqueta }; });
                detNuevo = el('details', { class: 'dph-det' }, el('summary', { text: 'Detallar por habilidad (opcional)' }),
                    el('div', { class: 'dph-det4' }, dets.map(({ sl, etiqueta }) => el('label', { for: sl.id }, el('span', { text: etiqueta }), sl))));
                extraNuevo = () => { const d = {}; dets.forEach(({ k, sl }) => { if (sl.value) d[k] = sl.value; }); return { nivel: nivNuevo.value, ...(Object.keys(d).length ? { detalle: d } : {}) }; };
                limpiarNuevo = () => { dets.forEach(({ sl }) => { sl.value = ''; }); detNuevo.open = false; };
            }
            entrada.addEventListener('input', () => {
                q = entrada.value; msg.textContent = q.length >= MAX_LETRAS ? `Llegaste al máximo de ${MAX_LETRAS} letras: resume el nombre.` : ''; pct.hidden = !/%/.test(q);
                abierta = true; activaIdx = -1; pintarLista(); pintarIdeas();
            });
            entrada.addEventListener('click', () => { if (!abierta) { abierta = true; pintarLista(); } });
            entrada.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== entrada) cerrarLista(); }, 150));
            entrada.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (!abierta) { abierta = true; pintarLista(); }
                    if (visibles.length) {
                        activaIdx = e.key === 'ArrowDown' ? Math.min(activaIdx + 1, visibles.length - 1) : Math.max(activaIdx - 1, 0);
                        [...lista.querySelectorAll('.dph-op')].forEach((o, i) => { o.classList.toggle('act', i === activaIdx); o.setAttribute('aria-selected', String(i === activaIdx)); if (i === activaIdx && o.scrollIntoView) o.scrollIntoView({ block: 'nearest' }); });
                    }
                } else if (e.key === 'Escape') cerrarLista();
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (abierta && activaIdx >= 0 && visibles[activaIdx]) elegirIdea(visibles[activaIdx]); else enviarLibre();
                }
            });
            flecha.addEventListener('mousedown', (e) => e.preventDefault());
            flecha.addEventListener('click', () => { if (abierta) cerrarLista(); else { entrada.focus(); abierta = true; activaIdx = -1; pintarLista(); } });
            // append() del navegador escribiría «null» si alguna pieza falta: aquí solo se añaden las que existen
            [el('div', { class: 'dph-addrow' },
                el('div', { class: 'dph-combo' }, el('div', { class: 'dph-cin' }, entrada, flecha), lista),
                nivNuevo, el('button', { type: 'button', class: 'dph-btn', text: 'Agregar', onclick: enviarLibre })),
                detNuevo, pct, msg, labIdeas, ideasBox, lab, (esPersonal || esIdioma) ? null : leyenda(g), esIdioma ? leyenda(g) : null, chosen,
                (g.k === 's' || g.k === 'e') ? nota(g, ACCESO) : null, esIdioma ? nota(g, C.AVISO_IDIOMAS) : null,
            ].filter(Boolean).forEach((x) => body.append(x));
        }

        const pintar = () => {
            if (labIdeas) labIdeas.replaceChildren(esIdioma ? 'Idiomas frecuentes ' : esPersonal ? 'Ideas para todas las carreras' : `Ideas de ${(catalogo && catalogo[areaClave] && catalogo[areaClave].nombre) || '…'} `, btnOtras);
            if (entrada) entrada.placeholder = llena() ? C.IDEAS.llenas : PLACEHOLDER;
            pintarIdeas(); pintarElegidas();
            if (abierta) pintarLista();
        };
        return { slide, pintar, cerrarLista };
    }

    // ── pestañas, carrusel y área ──
    const tabs = el('div', { class: 'dph-tabs', role: 'group', 'aria-label': 'Grupos de habilidades' });   // las flechas ‹ › del carrusel se arman más abajo
    const car = el('div', { class: 'dph-car', tabindex: '-1' });
    const cuentaTab = new Map();
    GRUPOS.forEach((g) => {
        const v = armarGrupo(g);
        const punto = el('i', { class: 'dph-pt', title: 'Ya tienes elegidas', hidden: true });
        const aviso = el('span', { class: 'dph-sr', text: ' (con elecciones)', hidden: true });
        const tab = el('button', { type: 'button', class: 'dph-tab', style: `--c:${g.col}`, 'aria-pressed': 'false', onclick: () => ir(g.k) }, g.nombre, punto, aviso);
        vistas.set(g.k, { ...v, tab, punto, aviso }); cuentaTab.set(g.k, 0);
        tabs.append(tab); car.append(v.slide);
    });
    const orden = GRUPOS.map((g) => g.k);
    const flechaIzq = el('button', { type: 'button', class: 'dph-nav dph-nav-izq', 'aria-label': 'Grupo anterior', text: '‹', onclick: () => mover(-1) });
    const flechaDer = el('button', { type: 'button', class: 'dph-nav dph-nav-der', 'aria-label': 'Grupo siguiente', text: '›', onclick: () => mover(1) });
    function marcarTab() {
        GRUPOS.forEach((g) => vistas.get(g.k).tab.setAttribute('aria-pressed', String(g.k === actual)));
        const i = orden.indexOf(actual);
        flechaIzq.hidden = i <= 0; flechaDer.hidden = i >= orden.length - 1;      // en los extremos no hay a dónde ir
        centrarFlechas();
    }
    // las flechas van a la mitad de la altura de la tarjeta activa (cada grupo tiene su propia altura)
    function centrarFlechas() {
        const sl = vistas.get(actual) && vistas.get(actual).slide; if (!sl) return;
        // a la mitad de la tarjeta MÁS ALTA y siempre ahí: la flecha no cambia de lugar al pasar de una tarjeta a otra
        const alta = Math.max(...[...vistas.values()].map((v) => v.slide.offsetHeight || 0), sl.offsetHeight);
        const y = (sl.offsetTop + alta / 2) + 'px';
        flechaIzq.style.top = y; flechaDer.style.top = y;
        // si hay espacio libre a los lados del carrusel, las flechas se van ahí (fuera de la tarjeta); si no, se quedan sobre el borde
        if (!marco.isConnected) return;
        const r = marco.getBoundingClientRect();
        const libreIzq = r.left, libreDer = document.documentElement.clientWidth - r.right;
        const afuera = (libre) => (libre >= 56 ? -Math.round(Math.min(Math.max(libre * 0.4, 48), 90)) : -8);
        flechaIzq.style.left = afuera(libreIzq) + 'px'; flechaDer.style.right = afuera(libreDer) + 'px';
    }
    addEventListener('resize', centrarFlechas);
    // Mientras el carrusel va hacia un destino, la pestaña marcada es solo el destino: no se enciende cada tarjeta que pasa por el camino.
    let destino = null, temporizadorDestino = 0;
    const llegado = () => { destino = null; clearTimeout(temporizadorDestino); };
    function ir(k) {
        const lejos = Math.abs(orden.indexOf(k) - orden.indexOf(actual)) > 1;       // un salto largo va directo, sin recorrer las tarjetas del medio
        actual = k; marcarTab();
        const sl = vistas.get(k).slide;
        const left = sl.offsetLeft - PAD_CARRUSEL;
        const suave = !lejos && !matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (suave) { destino = left; clearTimeout(temporizadorDestino); temporizadorDestino = setTimeout(llegado, 900); }
        else llegado();
        car.scrollTo({ left, behavior: suave ? 'smooth' : 'auto' });
    }
    function mover(d) { const i = Math.max(0, Math.min(orden.length - 1, orden.indexOf(actual) + d)); vistas.forEach((v) => v.cerrarLista()); ir(orden[i]); }
    let ticking = false;
    car.addEventListener('scroll', () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => {
            ticking = false;
            if (destino !== null) { if (Math.abs(car.scrollLeft - destino) < 3) llegado(); return; }      // en camino: no se cambia la pestaña
            let mejor = actual, dist = Infinity;
            GRUPOS.forEach((g) => { const d = Math.abs(vistas.get(g.k).slide.offsetLeft - PAD_CARRUSEL - car.scrollLeft); if (d < dist) { dist = d; mejor = g.k; } });
            if (mejor !== actual) { actual = mejor; marcarTab(); }
        });
    });

    function repintarGrupo(g) {
        vistas.get(g.k).pintar();
        const n = delGrupo(g).length, v = vistas.get(g.k);
        v.punto.hidden = !n; v.aviso.hidden = !n;
        centrarFlechas();
    }
    function repintar() { GRUPOS.forEach(repintarGrupo); }

    const selArea = el('select', { id: 'dph-area', 'aria-label': 'Área de las ideas' });
    const areaNota = el('small', { text: 'El área solo cambia las ideas que te ofrecemos. Puedes escribir lo que quieras, de cualquier área.' });
    selArea.addEventListener('change', () => {
        areaClave = selArea.value;
        const actualAj = D.leerClave(CLAVE_AJUSTES);
        D.guardarClave(CLAVE_AJUSTES, { ...((actualAj && typeof actualAj === 'object') ? actualAj : {}), areaIdeas: areaClave });
        E.alRefrescar();
        vistas.forEach((v) => v.cerrarLista()); repintar();
    });
    const barra = el('div', { class: 'dph-area' }, el('label', { for: 'dph-area', text: 'Ideas de:' }), selArea, areaNota);

    cargarCatalogo().then((cat) => {
        areaClave = areaGuardada();
        selArea.replaceChildren(...Object.entries(cat).sort((x, y) => x[1].nombre.localeCompare(y[1].nombre, 'es')).map(([k, a]) => el('option', { value: k, text: a.nombre })));
        selArea.value = areaClave;
        repintar();
    }).catch(() => { areaNota.textContent = 'No se pudieron cargar las ideas por área. Aun así puedes escribir tus habilidades.'; });

    // ── armado ──
    const volver = el('button', { type: 'button', class: 'dpp-volver', text: '← Mis secciones', onclick: () => alHub() });
    const nav = el('div', { class: 'dpp-nav' });
    const sig = C.PASOS[C.PASOS.findIndex((x) => x.id === paso.id) + 1];
    if (sig && alAbrir) nav.append(el('button', { type: 'button', class: 'dpp-btn', text: `Siguiente: ${sig.titulo} →`, onclick: () => alAbrir(sig.id) }));
    nav.append(botonBorrarPaso(paso, nav));
    const marco = el('div', { class: 'dph-marco' }, flechaIzq, car, flechaDer);
    const raiz = el('div', { class: 'dph-pantalla' }, volver,
        el('h2', { class: 'dpp-titulo dp-paso-titulo', text: paso.titulo }),
        el('p', { class: 'dpp-sub', text: 'Pon solo lo que puedas explicar o mostrar con algo que hiciste. Cuenta lo que aprendiste en la universidad, por tu cuenta o en proyectos.' }),
        barra, tabs, marco, nav);
    activa = { repintar };
    marcarTab(); repintar();
    requestAnimationFrame(centrarFlechas);      // ya con la pantalla en la página, para medir el espacio libre
    return raiz;
}
