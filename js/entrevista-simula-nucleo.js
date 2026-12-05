// js/entrevista-simula-nucleo.js — Lógica de «Practica con preguntas» (antes «Simula una entrevista») SIN pantalla: qué preguntas le tocan a cada alumno y cómo se arma una sesión.
//
// Son funciones puras (no leen Supabase ni el navegador): reciben el banco y el catálogo ya cargados, y así se pueden probar solas.
//
// Regla de cobertura (decidida el 2 dic 2026):
//   · Nada elegido            → solo las generales.
//   · Solo familia            → fichas de esa familia: primero las universales (sin carreras = todas), luego las acotadas más amplias.
//   · Familia + carrera       → fichas cuya lista de carreras incluye la carrera (capa carrera o familia acotada),
//                               más las universales de cualquier familia a la que pertenezca esa carrera.
// Una pregunta técnica es de capa 'carrera' (carreras: lista, sin familia) o de capa 'familia' (familia + carreras opcionales).

import { limpiarArea } from './entrevista-estado.js?v=1';

export const TAM_SESION = 5;
export const TAM_GRUPO = 8;   // preguntas que se muestran en «esta ronda»; Sorpréndeme elige TAM_SESION de ellas sin decir cuáles
export const SESIONES = {
    sorprendeme: { id: 'sorprendeme', nombre: 'Sorpréndeme', descripcion: 'Cinco de las ocho preguntas de esta ronda, sin saber cuáles te tocan.' },
    primera: { id: 'primera', nombre: 'Primera práctica', descripcion: 'Cinco preguntas generales muy habituales, para empezar con calma.' },
};
// «Primera práctica»: una pregunta de cada una de estas categorías, en este orden.
const CATEGORIAS_PRIMERA = ['presentacion', 'motivacion', 'propuesta-de-valor', 'autoconocimiento', 'proyeccion-y-cierre'];

const lista = (x) => (Array.isArray(x) ? x : []);
export const esTecnica = (p) => p && p.tipo === 'tecnica';
export const capaDe = (p) => (!esTecnica(p) ? 'general' : (p.capa === 'carrera' ? 'carrera' : 'familia'));

// «Mi área» se limpia con la misma función que la guarda (vive en entrevista-estado.js).
export { limpiarArea };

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
//   alcance: 'carrera' | 'familia-acotada' | 'universal'. etiqueta: texto corto solo cuando aporta algo ('' = sin etiqueta).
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
                if (capaDe(p) === 'carrera' && cars.includes(carrera.id)) tecnicas.push({ pregunta: p, alcance: 'carrera', etiqueta: 'Específica de tu carrera' });
                else if (capaDe(p) === 'familia' && cars.length && cars.includes(carrera.id)) tecnicas.push({ pregunta: p, alcance: 'familia-acotada', etiqueta: '' });
                else if (capaDe(p) === 'familia' && !cars.length && familiasDeCarrera.includes(p.familia)) tecnicas.push({ pregunta: p, alcance: 'universal', etiqueta: '' });
            } else if (capaDe(p) === 'familia' && p.familia === area.familia) {
                if (!cars.length) tecnicas.push({ pregunta: p, alcance: 'universal', etiqueta: '' });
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

// Qué preguntas puede abrir «Aprende a responder»: todas las generales y las técnicas de tu área.
// Si llegas con el enlace de una técnica que no es de tu área (idExtra), también se abre, para que ningún enlace lleve a otra pregunta.
// Simula y Aprende usan ESTA función: así cada nota de Simula lleva a una pregunta que existe.
export function listaAprende(preguntas, areaCruda, catalogoCrudo, idExtra = '') {
    const d = disponibles(preguntas, areaCruda, catalogoCrudo);
    const tecnicas = d.tecnicas.map((t) => t.pregunta);
    const extra = idExtra && !tecnicas.some((p) => p.id === idExtra) ? preguntas.find((p) => esTecnica(p) && p.id === idExtra) : null;
    return { generales: d.generales, tecnicas: extra ? [...tecnicas, extra] : tecnicas };
}

// Mezcla (Fisher–Yates) con una fuente de azar inyectable para poder probarla.
export function barajar(xs, azar = Math.random) {
    const a = xs.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}

// «Esta ronda»: hasta TAM_GRUPO preguntas del banco para mostrar (y de las que Sorpréndeme elige).
//   · Prioriza las que nunca practicaste (practicada = la terminaste; «Pasar sin practicar» no cuenta).
//   · Desde que ya practicaste alguna, entra UNA de repaso: primero las marcadas «Quiero repasarla», luego la practicada hace más tiempo.
//   · Si no quedan suficientes nuevas, se completa con más repasos (las más antiguas); solo se repite lo justo.
//   · `vistas` (ids que ya se mostraron en esta visita) pasan al final, así «Ver otras» recorre todo antes de repetir.
// reg(id) devuelve { contadorPracticas, ultimaPractica, quieroRepasarla }. Devuelve [{ pregunta, repaso, rango }] mezclado.
export function armarGrupo(disp, reg, { vistas = new Set(), n = TAM_GRUPO, azar = Math.random } = {}) {
    const todas = [...disp.generales, ...disp.tecnicas.map((t) => t.pregunta)];
    const leer = (p) => (reg && reg(p.id)) || {};
    const nuevas = todas.filter((p) => !leer(p).contadorPracticas);
    const hechas = todas.filter((p) => leer(p).contadorPracticas);
    const vista = (p) => (vistas.has(p.id) ? 1 : 0);
    const barajadas = barajar(nuevas, azar);
    const nuevasOrden = [...barajadas.filter((p) => !vista(p)), ...barajadas.filter((p) => vista(p))];
    const repasoOrden = hechas.slice().sort((a, b) => vista(a) - vista(b)
        || (leer(b).quieroRepasarla ? 1 : 0) - (leer(a).quieroRepasarla ? 1 : 0)
        || (leer(a).ultimaPractica || 0) - (leer(b).ultimaPractica || 0)
        || a.id.localeCompare(b.id));
    const total = Math.min(n, todas.length);
    const nRepaso = hechas.length ? Math.min(hechas.length, Math.max(1, total - nuevas.length)) : 0;
    const nNuevas = Math.min(nuevas.length, total - nRepaso);
    return barajar([
        ...nuevasOrden.slice(0, nNuevas).map((pregunta) => ({ pregunta, repaso: false, rango: 0 })),
        ...repasoOrden.slice(0, nRepaso).map((pregunta, i) => ({ pregunta, repaso: true, rango: i })),
    ], azar);
}

// Sorpréndeme: de la ronda que se ve, elige n sin decir cuáles. Si hay repaso, siempre entra el de mayor prioridad (más si faltan nuevas).
export function armarSesionDeGrupo(grupo, { n = TAM_SESION, azar = Math.random } = {}) {
    const nuevas = grupo.filter((g) => !g.repaso).map((g) => g.pregunta);
    const repasos = grupo.filter((g) => g.repaso).sort((a, b) => a.rango - b.rango).map((g) => g.pregunta);
    const nRepaso = repasos.length ? Math.min(repasos.length, Math.max(1, n - nuevas.length)) : 0;
    const nNuevas = Math.min(nuevas.length, n - nRepaso);
    return barajar([...barajar(nuevas, azar).slice(0, nNuevas), ...repasos.slice(0, nRepaso)], azar);
}

// Arma una sesión: lista de preguntas SIN repetir (hasta n). Si no hay suficientes, devuelve las que haya.
// Sorpréndeme usa la ronda que se está mostrando (opciones.grupo); sin ella, arma una ronda sin historial.
export function armarSesion(tipo, disp, { n = TAM_SESION, azar = Math.random, grupo = null } = {}) {
    if (tipo === 'primera') {
        const porOrden = disp.generales.slice().sort((a, b) => a.orden - b.orden);
        const elegidas = [];
        for (const cat of CATEGORIAS_PRIMERA) { const p = porOrden.find((x) => x.categoria === cat && !elegidas.includes(x)); if (p) elegidas.push(p); }
        for (const p of porOrden) { if (elegidas.length >= n) break; if (!elegidas.includes(p)) elegidas.push(p); }
        return elegidas.slice(0, n);
    }
    if (tipo === 'sorprendeme') {
        return armarSesionDeGrupo(grupo || armarGrupo(disp, () => ({}), { azar }), { n, azar });
    }
    throw new Error('Simula: sesión desconocida: ' + tipo);
}
