// js/cv-engranajes-proyectos.js — Los engranajes encajados (uno por paso) que hacen de menú de pasos en la tarjeta de «Proyectos».
// Cada engranaje es un paso (nombre dentro, icono y estado debajo). Los dientes se entrelazan de verdad: los vecinos giran en sentidos opuestos.
// Respeta «reducir movimiento»: con esa opción activada los engranajes quedan quietos. Todo el texto del SVG sale de constantes, nunca de lo que escribe la persona.
const NS = 'http://www.w3.org/2000/svg';
const GT = 74, GR_ = 63, GN = 12, GST = (2 * Math.PI) / GN, GDY = 66, SEP = 4;       // radio de punta, de raíz, dientes, paso, desnivel y separación extra

function trazoDiente() {
    let d = '';
    for (let k = 0; k < GN; k++) {
        const a = k * GST;
        [[GR_, -0.30], [GT, -0.17], [GT, 0.17], [GR_, 0.30]].forEach(([r, o], j) => {
            const q = a + o * GST;
            d += (k === 0 && j === 0 ? 'M' : 'L') + (r * Math.cos(q)).toFixed(1) + ' ' + (r * Math.sin(q)).toFixed(1) + ' ';
        });
    }
    return d + 'Z';
}
const TRAZO = trazoDiente();

// Posición de cada engranaje (zigzag) y el ángulo base que hace que los dientes del vecino caigan en los huecos.
function geometria(n) {
    const d = GT + GR_ + 3 + SEP, dx = Math.sqrt(d * d - GDY * GDY), pad = GT + 10, Y0 = GT + 26;
    const pos = Array.from({ length: n }, (_, i) => i).map((i) => [pad + i * dx, Y0 + (i % 2 ? GDY : 0)]);
    const base = [0];
    for (let i = 0; i < n - 1; i++) {
        const al = Math.atan2(pos[i + 1][1] - pos[i][1], pos[i + 1][0] - pos[i][0]);
        base.push(2 * al + Math.PI - GST / 2 - base[i]);
    }
    return { pos, W: 2 * pad + (n - 1) * dx, H: Y0 + GDY + GT + 32, base };
}
const icono = (ic, x, y, s, color) => `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ic}</g>`;

// opts: { nombres, nom2, colores, tintes, iconos, estado(i) → [clase, texto], activo() → n, alElegir(i) }
export function crearEngranajes(opts) {
    const { nombres, nom2, colores, tintes, iconos, estado, activo, alElegir } = opts;
    const G = geometria(nombres.length);
    const viz = document.createElement('div');
    viz.className = 'dpr-viz';
    const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, ultimo = 0, th = 0, impulso = 0, huerfano = 0, firma = '';

    const aplicar = () => viz.querySelectorAll('.dpr-gz').forEach((g, i) => g.setAttribute('transform', 'rotate(' + (((G.base[i] + (i % 2 ? -1 : 1) * th) * 180) / Math.PI).toFixed(2) + ')'));
    function bucle(ts) {
        if (!viz.isConnected) {      // aún no está en la página (o ya se salió de ella): se espera un momento y, si no aparece, se detiene
            if (++huerfano > 120) { raf = 0; return; }
            raf = requestAnimationFrame(bucle); return;
        }
        huerfano = 0;
        const dt = Math.min(0.05, (ts - (ultimo || ts)) / 1000);
        ultimo = ts; th += dt * (0.28 + impulso); impulso *= Math.exp(-dt * 2.4);
        aplicar(); raf = requestAnimationFrame(bucle);
    }
    function pinta() {
        const a = activo();
        let g = '';
        G.pos.forEach(([x, y], i) => {
            const [clase, texto] = estado(i), listo = clase === 'hh', on = i === a;
            g += `<g class="dpr-gr${on ? ' on' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${nombres[i]}: ${texto}" aria-current="${on ? 'step' : 'false'}" transform="translate(${x.toFixed(1)} ${y})">
              <g class="dpr-gz"><path d="${TRAZO}" fill="${listo ? colores[i] : tintes[i]}" stroke="${colores[i]}" stroke-width="${on ? 5 : 3}" stroke-linejoin="round"/></g>
              <circle r="49" fill="#fff" stroke="${colores[i]}" stroke-width="${on ? 5 : 3}"/>
              ${icono(iconos[i], 0, -17, 24, colores[i])}
              ${nom2[i].map((w, k) => `<text x="0" y="${10 + k * 15 + (nom2[i].length === 1 ? 6 : 0)}" text-anchor="middle" font-size="13" font-weight="800" fill="#1c2540" class="dpr-nom">${w}</text>`).join('')}
            </g>
            <text x="${x.toFixed(1)}" y="${i % 2 ? y + GT + 22 : y - GT - 10}" text-anchor="middle" font-size="12.5" fill="${on ? colores[i] : '#566080'}" font-weight="${on ? 800 : 600}" class="dpr-nom">${texto}</text>`;
        });
        G.pos.forEach(([x, y], i) => {      // las marcas ✔ van al final para quedar por encima de los dientes
            if (estado(i)[0] === 'hh') g += `<g transform="translate(${(x + 44).toFixed(1)} ${y - 56})" pointer-events="none"><circle r="13" fill="#fff" stroke="${colores[i]}" stroke-width="3"/><path d="M-6 0l4 4 8-8" fill="none" stroke="${colores[i]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        });
        viz.querySelector('svg')?.remove();
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', `0 0 ${G.W.toFixed(0)} ${G.H}`);
        s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Pasos del proyecto');
        s.innerHTML = g;
        viz.prepend(s);
        s.querySelectorAll('.dpr-gr').forEach((nodo) => {
            const i = +nodo.dataset.i;
            nodo.addEventListener('click', () => alElegir(i));
            nodo.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alElegir(i); } });
        });
        aplicar();
        if (!raf && !quieto) raf = requestAnimationFrame(bucle);
    }
    // repintar(true) = cambió de paso (los engranajes dan un giro más rápido); repintar() = solo se repinta si cambió algún estado.
    function repintar(cambioPaso) {
        const f = nombres.map((_, i) => estado(i).join(':')).join('|') + '#' + activo();
        if (cambioPaso) impulso = 3;
        if (!cambioPaso && f === firma) return;
        firma = f; pinta();
    }
    repintar(true);
    return { nodo: viz, repintar, xPct: (i) => ((G.pos[i][0] / G.W) * 100).toFixed(1) + '%' };
}
