// js/entrevista-simula-nucleo.js — Lógica de «Simula una entrevista» SIN pantalla: qué preguntas le tocan a cada alumno y cómo se arma una sesión.
//
// Son funciones puras (no leen Supabase ni el navegador): reciben el banco y el catálogo ya cargados, y así se pueden probar solas.
//
// Regla de cobertura (decidida el 2 dic 2026):
//   · Nada elegido            → solo las generales.
//   · Solo familia            → fichas de esa familia: primero las universales (sin carreras = todas), luego las acotadas más amplias.
//   · Familia + carrera       → fichas cuya lista de carreras incluye la carrera (capa carrera o familia acotada),
//                               más las universales de cualquier familia a la que pertenezca esa carrera.
// Una pregunta técnica es de capa 'carrera' (carreras: lista, sin familia) o de capa 'familia' (familia + carreras opcionales).

export const TAM_SESION = 5;
export const SESIONES = {
    sorprendeme: { id: 'sorprendeme', nombre: 'Sorpréndeme', descripcion: 'Cinco preguntas al azar entre todas las que te pueden salir.' },
    primera: { id: 'primera', nombre: 'Primera práctica', descripcion: 'Cinco preguntas generales muy habituales, para empezar con calma.' },
};
// «Primera práctica»: una pregunta de cada una de estas categorías, en este orden.
const CATEGORIAS_PRIMERA = ['presentacion', 'motivacion', 'propuesta-de-valor', 'autoconocimiento', 'proyeccion-y-cierre'];

const lista = (x) => (Array.isArray(x) ? x : []);
export const esTecnica = (p) => p && p.tipo === 'tecnica';
export const capaDe = (p) => (!esTecnica(p) ? 'general' : (p.capa === 'carrera' ? 'carrera' : 'familia'));

// Limpia lo que se guarda como «mi área»: ids en minúscula; la carrera solo vale si hay familia.
export function limpiarArea(a) {
    const id = (x) => (typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x.trim()) ? x.trim() : '');
    const familia = id(a && a.familia);
    return { familia, carrera: familia ? id(a && a.carrera) : '' };
}

// Carreras activas de una familia (las que la tienen en su lista de familias).
export const carrerasDeFamilia = (catalogo, familiaId) => lista(catalogo && catalogo.carreras).filter((c) => c.estado !== 'archivada' && lista(c.familias).includes(familiaId));

// Si el catálogo todavía está vacío, las familias se deducen de las propias preguntas (con el id como nombre) para que la pantalla funcione igual.
export function catalogoEfectivo(preguntas, catalogo) {
    const fams = lista(catalogo && catalogo.familias);
    const cars = lista(catalogo && catalogo.carreras);
    if (fams.length || cars.length) return { familias: fams, carreras: cars };
    const ids = [...new Set(preguntas.filter((p) => esTecnica(p) && p.familia).map((p) => p.familia))].sort();
    return { familias: ids.map((id, i) => ({ id, nombre: id, orden: i })), carreras: [] };
}

// Devuelve { generales, tecnicas: [{ pregunta, alcance, etiqueta }], area }.
//   alcance: 'carrera' | 'familia-acotada' | 'universal'
export function disponibles(preguntas, areaCruda, catalogoCrudo) {
    const area = limpiarArea(areaCruda);
    const catalogo = catalogoEfectivo(preguntas, catalogoCrudo);
    const generales = preguntas.filter((p) => !esTecnica(p));
    const tecnicas = [];
    if (area.familia) {
        const carrera = area.carrera ? lista(catalogo.carreras).find((c) => c.id === area.carrera) : null;
        const familiasDeCarrera = carrera ? lista(carrera.familias) : [];
        const enFamilia = carrerasDeFamilia(catalogo, area.familia).length;
        for (const p of preguntas.filter(esTecnica)) {
            const cars = lista(p.carreras);
            if (carrera) {
                if (capaDe(p) === 'carrera' && cars.includes(carrera.id)) tecnicas.push({ pregunta: p, alcance: 'carrera', etiqueta: 'De tu carrera' });
                else if (capaDe(p) === 'familia' && cars.length && cars.includes(carrera.id)) tecnicas.push({ pregunta: p, alcance: 'familia-acotada', etiqueta: 'De tu familia, incluye tu carrera' });
                else if (capaDe(p) === 'familia' && !cars.length && familiasDeCarrera.includes(p.familia)) tecnicas.push({ pregunta: p, alcance: 'universal', etiqueta: 'De tu familia, aplica a todas sus carreras' });
            } else if (capaDe(p) === 'familia' && p.familia === area.familia) {
                if (!cars.length) tecnicas.push({ pregunta: p, alcance: 'universal', etiqueta: 'Aplica a todas las carreras de esta familia' });
                else tecnicas.push({ pregunta: p, alcance: 'familia-acotada', etiqueta: enFamilia ? `Aplica a ${Math.min(cars.length, enFamilia)} de las ${enFamilia} carreras de esta familia` : 'Aplica a algunas carreras de esta familia', _peso: cars.length });
            }
        }
        const orden = { carrera: 0, 'familia-acotada': 1, universal: 2 };
        if (carrera) tecnicas.sort((a, b) => orden[a.alcance] - orden[b.alcance] || a.pregunta.orden - b.pregunta.orden || a.pregunta.id.localeCompare(b.pregunta.id));
        else tecnicas.sort((a, b) => (a.alcance === 'universal' ? 0 : 1) - (b.alcance === 'universal' ? 0 : 1) || (b._peso || 0) - (a._peso || 0) || a.pregunta.orden - b.pregunta.orden || a.pregunta.id.localeCompare(b.pregunta.id));
        tecnicas.forEach((t) => { delete t._peso; });
    }
    return { generales, tecnicas, area };
}

// Mezcla (Fisher–Yates) con una fuente de azar inyectable para poder probarla.
export function barajar(xs, azar = Math.random) {
    const a = xs.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}

// Arma una sesión: lista de preguntas SIN repetir (hasta n). Si no hay suficientes, devuelve las que haya.
export function armarSesion(tipo, disp, { n = TAM_SESION, azar = Math.random } = {}) {
    if (tipo === 'primera') {
        const porOrden = disp.generales.slice().sort((a, b) => a.orden - b.orden);
        const elegidas = [];
        for (const cat of CATEGORIAS_PRIMERA) { const p = porOrden.find((x) => x.categoria === cat && !elegidas.includes(x)); if (p) elegidas.push(p); }
        for (const p of porOrden) { if (elegidas.length >= n) break; if (!elegidas.includes(p)) elegidas.push(p); }
        return elegidas.slice(0, n);
    }
    if (tipo === 'sorprendeme') {
        const pool = [...disp.generales, ...disp.tecnicas.map((t) => t.pregunta)];
        return barajar(pool, azar).slice(0, n);
    }
    throw new Error('Simula: sesión desconocida: ' + tipo);
}
