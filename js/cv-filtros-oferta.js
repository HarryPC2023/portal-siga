// js/cv-filtros-oferta.js — Ejercicio «Adapta tu CV a una oferta» (se abre dentro de la guía de filtros digitales).
//
// Principios:
//  • NO se guarda nada: ni la oferta ni el CV pegado ni las líneas escritas. Todo vive en la pantalla y se pierde al salir.
//  • Sin IA ni servicios externos: solo se marcan y resaltan palabras IGUALES (sin importar tildes ni mayúsculas). Quien decide si «lo hizo» es la persona.
//  • El CV Profesional solo se LEE (nunca se escribe desde aquí). Si no hay CV Profesional, se puede pegar el texto.
//  • Todo el texto se pone como texto (nunca como HTML).
import { SigaEstado } from './sync-estado.js?v=1';
import { crearDesarrollo } from './desarrollo-estado.js?v=3';
import { proyectoEnCV } from './desarrollo-reglas.js?v=4';

const D = crearDesarrollo(SigaEstado);

function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'style') n.setAttribute('style', v);
        else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
}

// ───────────── Texto del CV Profesional (solo lectura) ─────────────
const SALTAR = new Set(['id', 'orden', 'origen', 'desdeSiga']);

function textosDe(valor, salida) {
    if (typeof valor === 'string') { const t = valor.trim(); if (t) salida.push(t); }
    else if (Array.isArray(valor)) valor.forEach((v) => textosDe(v, salida));
    else if (valor && typeof valor === 'object') {
        for (const [k, v] of Object.entries(valor)) if (!SALTAR.has(k)) textosDe(v, salida);
    }
}

async function leerTextoCV() {
    try {
        const listo = await Promise.race([SigaEstado.listo.then(() => true), new Promise((r) => setTimeout(() => r(false), 8000))]);
        if (!listo) return '';
        const cv = D.leerCV();
        const lineas = [];
        // Los datos de contacto (correo, teléfono, enlaces) no se leen: no sirven para comparar con una oferta.
        ['perfil', 'formacion', 'proyectos', 'habilidades', 'certificaciones', 'logros', 'experiencias'].forEach((s) => {
            const v = s === 'proyectos' ? (cv[s] || []).filter(proyectoEnCV) : s === 'certificaciones' ? (cv[s] || []).filter((c) => c.enCV !== false) : cv[s];
            (Array.isArray(v) ? v : [v]).forEach((it) => { const t = []; textosDe(it, t); if (t.length) lineas.push(t.join(' · ')); });
        });
        return lineas.join('\n');
    } catch (e) { console.warn('filtros-oferta: no se pudo leer el CV', e); return ''; }
}

// ───────────── Comparar palabras (sin tildes ni mayúsculas, palabra completa) ─────────────
function normalizar(texto) {
    let norm = '';
    const mapa = []; // por cada carácter normalizado, su posición en el texto original
    [...texto].forEach((c, i) => {
        const n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        for (let k = 0; k < n.length; k += 1) { norm += n[k]; mapa.push(i); }
    });
    return { norm, mapa };
}
const esLetra = (c) => !!c && /[a-z0-9ñ]/i.test(c);

// Devuelve los tramos [inicio, fin) del texto ORIGINAL donde aparece la expresión, como palabra completa.
function buscar(texto, expresion) {
    const q = normalizar(expresion).norm.trim();
    if (!q) return [];
    const { norm, mapa } = normalizar(texto);
    const tramos = [];
    let desde = 0;
    for (;;) {
        const i = norm.indexOf(q, desde);
        if (i < 0) break;
        const f = i + q.length;
        if (!esLetra(norm[i - 1]) && !esLetra(norm[f])) tramos.push([mapa[i], mapa[f - 1] + 1]);
        desde = i + 1;
    }
    return tramos;
}

function conResaltes(texto, expresiones) {
    const tramos = expresiones.flatMap((e) => buscar(texto, e)).sort((a, b) => a[0] - b[0]);
    const nodos = [];
    let pos = 0;
    tramos.forEach(([a, b]) => {
        if (a < pos) return;
        if (a > pos) nodos.push(texto.slice(pos, a));
        nodos.push(el('mark', { text: texto.slice(a, b) }));
        pos = b;
    });
    if (pos < texto.length) nodos.push(texto.slice(pos));
    return nodos;
}

// ───────────── Ejemplos (solo para probar) ─────────────
const OFERTA_EJEMPLO = 'Practicante de Administración. Buscamos estudiante de últimos ciclos para apoyar en gestión de proyectos, atención al cliente y análisis de datos. Valoramos manejo de Excel, trabajo en equipo y comunicación clara. Elaborarás reportes semanales y coordinarás reuniones con proveedores.';
const CV_EJEMPLO = 'Proyecto de curso: coordiné un proyecto con 4 compañeros y presenté informes de avance.\nAtendí a visitantes y expliqué los productos en una feria de emprendimiento escolar.\nUso Excel para organizar datos de trabajos del curso. Trabajo en equipo y comunicación.';

const PASOS = ['Oferta y CV', 'Marca lo importante', 'Reescribe lo que falta', 'Tus líneas listas'];

export function crearEjercicio() {
    const raiz = el('section', { class: 'efo', 'aria-labelledby': 'efoTitulo' });
    const e = { paso: 1, fuente: 'perfil', cvPerfil: null, oferta: '', cvPegado: '', tokens: [], marcadas: new Set(), frases: [], lineas: {} };

    const pintarPasos = () => el('ol', { class: 'efo-pasos' }, PASOS.map((t, i) => el('li', { class: 'efo-paso' + (i + 1 === e.paso ? ' efo-on' : (i + 1 < e.paso ? ' efo-ok' : '')), 'aria-current': i + 1 === e.paso ? 'step' : 'false' },
        el('b', { text: String(i + 1) }), t)));

    function ir(n) { e.paso = n; dibujar(); raiz.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function aviso(txt) { return el('span', { class: 'efo-aviso', role: 'alert', text: txt }); }

    // ── Paso 1 ──
    function paso1() {
        const err = el('span', { class: 'efo-aviso', role: 'alert' });
        const taO = el('textarea', { id: 'efoOferta', placeholder: 'Pega aquí la oferta…', 'aria-label': 'Texto de la oferta' }); taO.value = e.oferta;
        taO.addEventListener('input', () => { e.oferta = taO.value; });
        const ex1 = el('button', { type: 'button', class: 'efo-link', text: 'Usar una oferta de ejemplo' });
        ex1.addEventListener('click', () => { taO.value = OFERTA_EJEMPLO; e.oferta = OFERTA_EJEMPLO; });

        const taC = el('textarea', { id: 'efoCv', placeholder: 'Pega aquí el texto de tu CV…', 'aria-label': 'Texto de tu CV' }); taC.value = e.cvPegado;
        taC.addEventListener('input', () => { e.cvPegado = taC.value; });
        const ex2 = el('button', { type: 'button', class: 'efo-link', text: 'Usar un CV de ejemplo' });
        ex2.addEventListener('click', () => { taC.value = CV_EJEMPLO; e.cvPegado = CV_EJEMPLO; });

        const hayPerfil = !!(e.cvPerfil && e.cvPerfil.trim());
        const vPerfil = hayPerfil
            ? el('div', { class: 'efo-cvsi' }, '✓ Encontramos tu CV Profesional. Lo leemos tal como está.')
            : el('div', { class: 'efo-cvno' }, e.cvPerfil === null ? 'Buscando tu CV Profesional…' : 'Aún no armaste tu CV Profesional. Pega tu CV en la otra opción, o ',
                e.cvPerfil === null ? null : el('a', { href: 'cv-profesional.html', text: 'ármalo en unos minutos' }), e.cvPerfil === null ? null : '.');
        const vPegar = el('div', {}, taC, el('span', { class: 'efo-mini', text: 'Si lo copias desde un PDF, revisa que el texto no salga mezclado o con saltos raros antes de seguir.' }), ex2);

        const bPerfil = el('button', { type: 'button', class: 'efo-opt' + (e.fuente === 'perfil' ? ' efo-on' : ''), 'aria-pressed': String(e.fuente === 'perfil'), text: 'Usar mi CV Profesional' });
        const bPegar = el('button', { type: 'button', class: 'efo-opt' + (e.fuente === 'pegar' ? ' efo-on' : ''), 'aria-pressed': String(e.fuente === 'pegar'), text: 'Pegar mi CV' });
        bPerfil.addEventListener('click', () => { e.fuente = 'perfil'; dibujar(); });
        bPegar.addEventListener('click', () => { e.fuente = 'pegar'; dibujar(); });

        const sig = el('button', { type: 'button', class: 'efo-btn', text: 'Siguiente →' });
        sig.addEventListener('click', () => {
            if (!e.oferta.trim()) { err.textContent = 'Pega primero una oferta (o usa la de ejemplo).'; return; }
            if (!cvActual().trim()) { err.textContent = e.fuente === 'perfil' ? 'Aún no hay CV Profesional: usa «Pegar mi CV».' : 'Pega el texto de tu CV (o usa el de ejemplo).'; return; }
            e.marcadas = new Set(); e.lineas = {}; armarTokens(); ir(2);
        });
        return [
            el('div', { class: 'efo-dos' },
                el('div', { class: 'efo-card', style: '--c:#2563EB' }, el('h3', { text: 'La oferta' }), el('p', { class: 'efo-ay', text: 'Copia el aviso de práctica o empleo y pégalo.' }), taO, ex1),
                el('div', { class: 'efo-card', style: '--c:#7C3AED' }, el('h3', { text: 'Tu CV' }), el('p', { class: 'efo-ay', text: 'Elige de dónde lo tomamos.' }),
                    el('div', { class: 'efo-seg' }, bPerfil, bPegar), e.fuente === 'perfil' ? vPerfil : vPegar)),
            el('div', { class: 'efo-acc' }, sig, err)];
    }
    const cvActual = () => (e.fuente === 'perfil' ? (e.cvPerfil || '') : e.cvPegado);

    // ── Paso 2 ──
    function armarTokens() { e.tokens = e.oferta.trim().split(/(\s+)/); }
    function calcularFrases() {
        const idx = [...e.marcadas].sort((a, b) => a - b);
        const grupos = []; let cur = null; let prev = -2;
        idx.forEach((i) => {
            const anterior = e.tokens[prev] || '';
            if (cur && i === prev + 2 && !/[.,;:!?)]$/.test(anterior)) cur.push(i); else { cur = [i]; grupos.push(cur); }
            prev = i;
        });
        e.frases = grupos.map((g) => g.map((i) => e.tokens[i]).join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').replace(/[.,;:()«»"]/g, '').trim()).filter(Boolean);
    }
    function paso2() {
        calcularFrases();
        const caja = el('div', { class: 'efo-oferta' });
        e.tokens.forEach((t, i) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { caja.append(document.createTextNode(t)); return; }
            const b = el('button', { type: 'button', class: 'efo-w' + (e.marcadas.has(i) ? ' efo-m' : ''), 'aria-pressed': String(e.marcadas.has(i)), text: t });
            b.addEventListener('click', () => { if (e.marcadas.has(i)) e.marcadas.delete(i); else e.marcadas.add(i); dibujar(); });
            caja.append(b);
        });
        const err = el('span', { class: 'efo-aviso', role: 'alert' });
        const atras = el('button', { type: 'button', class: 'efo-btn efo-sec', text: '← Volver' }); atras.addEventListener('click', () => ir(1));
        const sig = el('button', { type: 'button', class: 'efo-btn', text: 'Ver mi CV frente a la oferta →' });
        sig.addEventListener('click', () => { if (!e.frases.length) { err.textContent = 'Marca al menos una palabra.'; return; } ir(3); });
        return [
            el('div', { class: 'efo-card', style: '--c:#CA8A04' }, el('h3', { text: 'Toca las palabras que la oferta pide' }),
                el('p', { class: 'efo-ay', text: 'Lo que pide hacer, saber o usar: tareas, herramientas, cualidades. Toca una palabra, o varias seguidas, para formar una expresión. Vuelve a tocar para quitarla.' }),
                caja,
                el('div', { class: 'efo-marcadas' }, e.frases.length ? e.frases.map((f) => el('span', { class: 'efo-mk', text: f })) : el('span', { class: 'efo-mini', text: 'Aún no marcaste nada.' })),
                el('span', { class: 'efo-mini', text: 'Sirve marcar entre 3 y 6. No hace falta marcar todo.' })),
            el('div', { class: 'efo-acc' }, atras, sig, err)];
    }

    // ── Paso 3 ──
    function tarjetaPalabra(f) {
        const esta = buscar(cvActual(), f).length > 0;
        const caja = el('div', { class: 'efo-pal ' + (esta ? 'efo-verde' : 'efo-naranja') },
            el('h4', {}, f + ' ', el('span', { class: 'efo-tag', text: esta ? '✓ Aparece en tu CV' : 'No la vemos escrita' })));
        if (esta) { caja.append(el('p', { text: 'Ya la cuentas con esas palabras. Revisa en tu CV que se entienda en qué situación la usaste.' })); return caja; }
        const zona = el('div', {});
        const si = el('button', { type: 'button', class: 'efo-btn efo-si', text: 'Sí, lo he hecho' });
        const no = el('button', { type: 'button', class: 'efo-btn efo-sec', text: 'No todavía' });
        no.addEventListener('click', () => { delete e.lineas[f]; zona.replaceChildren(el('p', { class: 'efo-mini', text: 'Perfecto: déjalo fuera. No hace falta cumplir todo para postular.' })); });
        si.addEventListener('click', () => zona.replaceChildren(guiaEscritura(f)));
        caja.append(el('p', { text: '¿Esto lo has hecho o lo sabes hacer, aunque no lo hayas escrito con estas palabras?' }), el('div', { class: 'efo-fila' }, si, no), zona);
        if (e.lineas[f] !== undefined) zona.replaceChildren(guiaEscritura(f));
        return caja;
    }
    function guiaEscritura(f) {
        const campo = (rotulo, ph) => { const i = el('input', { type: 'text', placeholder: ph, 'aria-label': rotulo }); return [el('label', { text: rotulo }, i), i]; };
        const [lA, iA] = campo('1. ¿Qué hiciste? (empieza con un verbo: organicé, expliqué, coordiné…)', 'Ej.: Expliqué los productos a visitantes de una feria');
        const [lB, iB] = campo('2. ¿Con qué, con quién o dónde?', 'Ej.: en una feria escolar, con un equipo de 4');
        const [lC, iC] = campo('3. ¿Qué lograste? (opcional; solo si es real)', 'Ej.: más de 50 personas atendidas');
        const ta = el('textarea', { class: 'efo-linea', 'aria-label': 'Tu línea para «' + f + '»', placeholder: 'Aquí se arma tu línea…' });
        let manual = e.lineas[f] !== undefined && e.lineas[f] !== '';
        ta.value = e.lineas[f] || '';
        const armar = () => {
            if (manual) return;
            const a = iA.value.trim(), b = iB.value.trim(), c = iC.value.trim();
            ta.value = (a || b || c) ? [a, b && (a ? ' ' + b : b), c && ((a || b) ? ', ' + c : c)].filter(Boolean).join('') + '.' : '';
            e.lineas[f] = ta.value;
        };
        [iA, iB, iC].forEach((i) => i.addEventListener('input', armar));
        ta.addEventListener('input', () => { manual = true; e.lineas[f] = ta.value; });
        if (e.lineas[f] === undefined) e.lineas[f] = '';
        return el('div', { class: 'efo-guiaq' }, lA, lB, lC,
            el('div', { class: 'efo-res' }, el('label', { text: 'Tu línea, con tus palabras y con «' + f + '». Edítala como quieras:' }), ta));
    }
    function paso3() {
        const atras = el('button', { type: 'button', class: 'efo-btn efo-sec', text: '← Cambiar lo marcado' }); atras.addEventListener('click', () => ir(2));
        const sig = el('button', { type: 'button', class: 'efo-btn', text: 'Ver mis líneas →' }); sig.addEventListener('click', () => ir(4));
        return [
            el('div', { class: 'efo-dos' },
                el('div', { class: 'efo-card efo-alto', style: '--c:#7C3AED' }, el('h3', { text: 'Tu CV' }), el('p', { class: 'efo-ay', text: 'En verde, lo que ya coincide con lo que marcaste.' }),
                    el('div', { class: 'efo-cvvis' }, conResaltes(cvActual(), e.frases))),
                el('div', {}, e.frases.map(tarjetaPalabra))),
            el('div', { class: 'efo-acc' }, atras, sig)];
    }

    // ── Paso 4 ──
    function paso4() {
        const hechas = Object.entries(e.lineas).filter(([, v]) => v && v.trim());
        const lista = el('ul', { class: 'efo-lista' }, hechas.map(([k, v]) => {
            const cp = el('button', { type: 'button', class: 'efo-link', text: 'Copiar' });
            cp.addEventListener('click', async () => {
                try { await navigator.clipboard.writeText(v); cp.textContent = '✓ Copiada'; } catch (x) { cp.textContent = 'Selecciona y copia el texto'; }
            });
            return el('li', {}, el('span', { class: 'efo-mini', text: 'Para «' + k + '»' }), el('span', { class: 'efo-txt', text: v }), cp);
        }));
        const atras = el('button', { type: 'button', class: 'efo-btn efo-sec', text: '← Volver' }); atras.addEventListener('click', () => ir(3));
        const otra = el('button', { type: 'button', class: 'efo-btn efo-sec', text: 'Probar con otra oferta' });
        otra.addEventListener('click', () => { e.oferta = ''; e.marcadas = new Set(); e.lineas = {}; ir(1); });
        return [
            el('div', { class: 'efo-card', style: '--c:#10B981' }, el('h3', { text: 'Líneas que escribiste para tu CV' }),
                el('p', { class: 'efo-ay', text: 'Cópialas y colócalas en la experiencia, proyecto o logro donde corresponda.' }),
                hechas.length ? lista : el('p', { class: 'efo-mini', text: 'No escribiste líneas nuevas. Si todo ya aparece en tu CV, está bien así.' })),
            el('div', { class: 'efo-nota' }, el('b', { text: 'Recuerda: ' }), 'adapta tu CV solo con lo que de verdad has hecho. Si una oferta pide algo que aún no tienes, igual puedes postular: ninguna oferta se cumple al 100 %. Y un filtro real de una empresa puede funcionar distinto; esto sirve para contar mejor lo que ya sabes, no para predecir un resultado.'),
            el('div', { class: 'efo-cta' }, el('span', { text: '¿Quieres guardar esas líneas en tu CV?' }), el('a', { class: 'efo-btn', href: 'cv-profesional.html', text: 'Abrir mi CV Profesional' })),
            el('div', { class: 'efo-acc' }, atras, otra)];
    }

    function dibujar() {
        const f = [paso1, paso2, paso3, paso4][e.paso - 1];
        raiz.replaceChildren(
            el('h3', { class: 'efo-titulo', id: 'efoTitulo', text: 'Adapta tu CV a una oferta' }),
            el('p', { class: 'efo-lead', text: 'Marca lo que la oferta pide, mira qué ya cuentas en tu CV y escribe, con tus propias palabras, lo que todavía no está dicho. Sin inventar nada.' }),
            el('span', { class: 'efo-priv', text: '🔒 No se guarda nada: ni la oferta ni tu CV pegado. Se queda en tu pantalla.' }),
            pintarPasos(), ...f());
    }

    dibujar();
    // Cuando llega el CV Profesional se vuelve a dibujar el paso 1; si la persona estaba escribiendo, se le devuelve el cursor donde estaba.
    leerTextoCV().then((t) => {
        e.cvPerfil = t;
        if (e.paso !== 1) return;
        const a = document.activeElement;
        const id = a && raiz.contains(a) ? a.id : '';
        const ini = id && a.selectionStart != null ? a.selectionStart : null;
        dibujar();
        const nuevo = id ? raiz.querySelector('#' + id) : null;
        if (nuevo) { nuevo.focus({ preventScroll: true }); if (ini != null) { try { nuevo.setSelectionRange(ini, ini); } catch (x) { /* sin cursor */ } } }
    });
    return raiz;
}
