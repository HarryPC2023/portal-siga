// js/admin-menu.js — Menú lateral del Admin: las pestañas agrupadas por módulo de SIGA, con «Pendientes» como inicio y un buscador (Ctrl K).
//
// Cómo funciona (y por qué es seguro):
//   · NO mueve ni cambia las pestañas de siempre. La barra .admin-tabs sigue existiendo (solo se oculta con CSS), con todos sus
//     botones, sus globitos y su orden alfabético. Cada pestaña nueva que nazca en cualquier archivo aparece sola en el menú.
//   · Cada botón del menú «pulsa» el botón real de su pestaña: así corren los mismos eventos de siempre y no hay lógica duplicada.
//   · Una pestaña que no esté en ningún grupo cae en «Otros»: nunca se pierde.
//
// Se carga desde admin.js, al final de la preparación de las pestañas:
//     import { iniciarMenuAdmin } from './admin-menu.js?v=1';
//     iniciarMenuAdmin();

// Cada grupo lista las pestañas por su texto (sin tildes ni mayúsculas). Para agregar una sección nueva, basta anotar su nombre aquí.
const GRUPOS = [
    { id: 'asesorias', nombre: 'Asesorías', color: '#534AB7', fondo: '#EEEDFE', texto: '#3C3489',
        pestanas: ['actividad de asesorias', 'asesorias propuestas', 'demanda de asesorias', 'preguntas frecuentes', 'preguntas de usuarios'] },
    { id: 'desarrollo', nombre: 'Desarrollo profesional', color: '#0F6E56', fondo: '#E1F5EE', texto: '#085041',
        pestanas: ['proyectos', 'entrevista'] },
    { id: 'horarios', nombre: 'Horarios', color: '#854F0B', fondo: '#FAEEDA', texto: '#633806',
        pestanas: ['cargas horarias enviadas'] },
    { id: 'comunicacion', nombre: 'Comunicación', color: '#993556', fondo: '#FBEAF0', texto: '#72243E',
        pestanas: ['notificaciones', 'sugerencias'] },
    { id: 'intranotas', nombre: 'Intranotas', color: '#185FA5', fondo: '#E6F1FB', texto: '#0C447C',
        pestanas: ['vista intranotas'] },
];
const OTROS = { id: 'otros', nombre: 'Otros', color: '#8A6D1D', fondo: '#F6F0DC', texto: '#4F3E0C', pestanas: [] };
const INICIO = { color: '#6600CC', fondo: '#F1E6FF', texto: '#4A0094' };

const LS_CERRADOS = 'siga_admin_grupos_cerrados';

const norm = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export function etiquetaPestana(boton) {
    const copia = boton.cloneNode(true);
    copia.querySelectorAll('.admin-tab-globito').forEach((g) => g.remove());
    return copia.textContent.trim();
}

export function contarGlobito(boton) {
    const g = boton.querySelector('.admin-tab-globito');
    if (!g) return 0;
    const n = parseInt(g.textContent, 10);
    return Number.isFinite(n) ? n : 0;
}

export function grupoDe(etiqueta) {
    const n = norm(etiqueta);
    return GRUPOS.find((g) => g.pestanas.includes(n)) || OTROS;
}

function leerCerrados() {
    try { return JSON.parse(localStorage.getItem(LS_CERRADOS) || '{}') || {}; } catch (e) { return {}; }
}
function guardarCerrados(o) {
    try { localStorage.setItem(LS_CERRADOS, JSON.stringify(o)); } catch (e) { /* sin almacenamiento: no pasa nada */ }
}

export function iniciarMenuAdmin() {
    const contenedor = document.getElementById('contenidoAdmin');
    const barra = document.querySelector('.admin-tabs');
    if (!contenedor || !barra || contenedor.querySelector('.am-menu')) return;

    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/admin-menu.css?v=3';
    document.head.appendChild(css);

    let entradas = [];            // [{ real, etiqueta, grupo, n }]
    let enPendientes = true;
    let cerrados = leerCerrados();

    // ── Estructura ──
    const menu = document.createElement('nav');
    menu.className = 'am-menu';
    menu.setAttribute('aria-label', 'Secciones del Admin');
    menu.innerHTML = `
        <button type="button" class="am-movil" aria-expanded="false"><span class="am-movil-ic" aria-hidden="true">☰</span><span class="am-movil-col"><small>Secciones del Admin</small><span class="am-movil-txt">Secciones</span></span><span class="am-movil-flecha" aria-hidden="true">▾</span></button>
        <div class="am-caja">
            <div class="am-buscar"><input type="search" class="am-input" placeholder="Buscar sección" aria-label="Buscar sección" autocomplete="off"><kbd class="am-kbd">Ctrl K</kbd></div>
            <div class="am-lista"></div>
        </div>`;
    contenedor.insertBefore(menu, contenedor.firstChild);
    contenedor.classList.add('am-activo');
    document.body.classList.add('am-ancho');   // quita el límite de 1160 px del encabezado y del contenido (ver css)

    const panel = document.createElement('div');
    panel.id = 'panelPendientes';
    panel.className = 'admin-panel am-pendientes';
    panel.innerHTML = '<h2 class="am-titulo">Pendientes</h2><p class="am-sub">Lo que espera tu revisión. Toca una tarjeta para ir directo.</p><div class="am-cards"></div>';
    contenedor.appendChild(panel);

    const lista = menu.querySelector('.am-lista');
    const input = menu.querySelector('.am-input');
    const boton = menu.querySelector('.am-movil');
    const cards = panel.querySelector('.am-cards');

    // ── Datos: se leen siempre de las pestañas reales ──
    function leer() {
        entradas = [...barra.querySelectorAll(':scope > .admin-tab')].map((real) => {
            const etiqueta = etiquetaPestana(real);
            return { real, etiqueta, grupo: grupoDe(etiqueta), n: contarGlobito(real) };
        });
    }

    const badge = (n) => (n ? `<span class="am-n">${n > 99 ? '99+' : n}</span>` : '');
    const estilo = (g) => `style="--c:${g.color};--cf:${g.fondo};--ct:${g.texto}"`;

    function pintarLista() {
        const q = norm(input.value);
        let html = `<button type="button" class="am-it am-inicio${enPendientes ? ' on' : ''}" data-i="inicio" ${estilo(INICIO)}${enPendientes ? ' aria-current="page"' : ''}>Pendientes${badge(entradas.reduce((s, e) => s + e.n, 0))}</button>`;
        const grupos = [...GRUPOS, OTROS];
        for (const g of grupos) {
            const miembros = entradas
                .map((e, i) => ({ e, i }))
                .filter(({ e }) => e.grupo === g && (!q || norm(e.etiqueta).includes(q)))
                .sort((a, b) => a.e.etiqueta.localeCompare(b.e.etiqueta, 'es', { sensitivity: 'base' }));
            if (!miembros.length) continue;
            const cerrado = !q && cerrados[g.id];
            const suma = miembros.reduce((s, { e }) => s + e.n, 0);
            html += `<div class="am-grupo" ${estilo(g)}>
                <button type="button" class="am-gh" data-g="${g.id}" aria-expanded="${!cerrado}"><span class="am-dot"></span><span class="am-gn">${esc(g.nombre)}</span>${badge(suma)}<span class="am-ch" aria-hidden="true">${cerrado ? '▸' : '▾'}</span></button>`;
            if (!cerrado) {
                for (const { e, i } of miembros) {
                    const activa = !enPendientes && e.real.classList.contains('activo');
                    html += `<button type="button" class="am-it${activa ? ' on' : ''}" data-i="${i}"${activa ? ' aria-current="page"' : ''}>${esc(e.etiqueta)}${badge(e.n)}</button>`;
                }
            }
            html += '</div>';
        }
        if (q && !/data-i="\d/.test(html)) html += '<p class="am-vacio">Ninguna sección coincide.</p>';
        lista.innerHTML = html;
        const actual = enPendientes ? 'Pendientes' : (entradas.find((e) => e.real.classList.contains('activo')) || {}).etiqueta || 'Secciones';
        menu.querySelector('.am-movil-txt').textContent = actual;
    }

    function pintarPendientes() {
        const con = entradas.map((e, i) => ({ e, i })).filter(({ e }) => e.n > 0);
        if (!con.length) {
            cards.innerHTML = '<div class="am-card am-ok"><div><b>Todo al día</b><span>Ninguna sección tiene novedades ni fichas por revisar.</span></div></div>';
            return;
        }
        cards.innerHTML = con.map(({ e, i }) => `
            <button type="button" class="am-card" data-i="${i}" ${estilo(e.grupo)}>
                <div><b>${esc(e.etiqueta)}</b><span>${esc(e.grupo.nombre)}</span></div>
                <strong class="am-card-n">${e.n > 99 ? '99+' : e.n} ${e.n === 1 ? 'pendiente' : 'pendientes'}</strong>
            </button>`).join('');
    }

    // El menú se queda fijo al bajar solo si cabe entero en la pantalla; si no, se desplaza con la página y nunca se corta.
    function ajustarPegajoso() {
        menu.classList.toggle('am-pegajoso', menu.offsetHeight + 110 <= window.innerHeight);
    }
    window.addEventListener('resize', ajustarPegajoso);

    function refrescar() {
        leer();
        pintarLista();
        if (enPendientes) pintarPendientes();
        ajustarPegajoso();
    }

    // ── Acciones ──
    function mostrarPendientes() {
        enPendientes = true;
        barra.querySelectorAll('.admin-tab').forEach((b) => b.classList.remove('activo'));
        contenedor.querySelectorAll('.admin-panel').forEach((p) => { p.style.display = p === panel ? 'flex' : 'none'; });
        refrescar();
    }

    function cerrarMovil() {
        menu.classList.remove('am-abierto');
        boton.setAttribute('aria-expanded', 'false');
    }

    function ir(i) {
        if (i === 'inicio') { mostrarPendientes(); cerrarMovil(); return; }
        const e = entradas[Number(i)];
        if (!e) return;
        e.real.click();          // los eventos de siempre: ellos cambian el panel; abajo se actualiza el menú
        cerrarMovil();
        window.scrollTo({ top: Math.max(0, contenedor.getBoundingClientRect().top + window.scrollY - 90), behavior: 'auto' });
    }

    menu.addEventListener('click', (ev) => {
        const it = ev.target.closest('.am-it');
        if (it) { ir(it.dataset.i); return; }
        const gh = ev.target.closest('.am-gh');
        if (gh) {
            cerrados = { ...cerrados, [gh.dataset.g]: !cerrados[gh.dataset.g] };
            guardarCerrados(cerrados);
            pintarLista();
            return;
        }
        if (ev.target.closest('.am-movil')) {
            const abierto = menu.classList.toggle('am-abierto');
            boton.setAttribute('aria-expanded', String(abierto));
        }
    });

    panel.addEventListener('click', (ev) => {
        const c = ev.target.closest('.am-card[data-i]');
        if (c) ir(c.dataset.i);
    });

    // Cuando alguien toca una pestaña real (por el menú o por código), el inicio «Pendientes» se esconde.
    barra.addEventListener('click', (ev) => {
        if (!ev.target.closest('.admin-tab')) return;
        enPendientes = false;
        panel.style.display = 'none';
    });

    // Buscador: filtra mientras escribes; Enter abre la primera coincidencia; Escape limpia.
    input.addEventListener('input', pintarLista);
    input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
            const primera = lista.querySelector('.am-it[data-i]:not(.am-inicio)') || lista.querySelector('.am-it');
            if (primera) { ev.preventDefault(); ir(primera.dataset.i); input.value = ''; pintarLista(); }
        } else if (ev.key === 'Escape') {
            input.value = ''; pintarLista(); input.blur();
        }
    });
    document.addEventListener('keydown', (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === 'k') {
            ev.preventDefault();
            menu.classList.add('am-abierto');
            boton.setAttribute('aria-expanded', 'true');
            input.focus();
            input.select();
        }
    });

    // Las pestañas nacen en varios archivos y en momentos distintos; los globitos cambian solos: se vigila la barra.
    let espera = false;
    new MutationObserver(() => {
        if (espera) return;
        espera = true;
        requestAnimationFrame(() => { espera = false; refrescar(); });
    }).observe(barra, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'], characterData: true });

    mostrarPendientes();

    // En el celular el menú no cabe al lado: arriba, y abierto al entrar para que se vea de entrada qué secciones hay.
    // Al elegir una sección se cierra solo (ver ir()) y queda el botón con el nombre de la sección donde estás.
    if (window.matchMedia && window.matchMedia('(max-width: 860px)').matches) {
        menu.classList.add('am-abierto');
        boton.setAttribute('aria-expanded', 'true');
    }
}
