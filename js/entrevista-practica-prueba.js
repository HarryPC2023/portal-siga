// js/entrevista-practica-prueba.js — PÁGINA TEMPORAL de prueba. Usa la MISMA pieza y los MISMOS datos que Aprende. Se borra al terminar.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';
import { SigaEstado } from './sync-estado.js?v=1';
import { obtenerBanco } from './entrevista-contenido.js?v=1';
import { crearPiezaPractica, abrirDatosEntrevista } from './entrevista-practica.js?v=1';

const $ = (s) => document.querySelector(s);
const piezas = new Map();
let banco; let datos; let sel;

function avisar(t) { const a = $('#eaAviso'); a.textContent = t; a.hidden = false; }

function mostrar() {
    const p = banco.preguntas.find((x) => x.id === sel);
    if (!p) return;
    let pieza = piezas.get(p.id);
    if (!pieza) {
        pieza = crearPiezaPractica({
            pregunta: p, ficha: p.ficha, color: '#7A1CFF', datos, contexto: 'individual',
            ideas: () => datos.leerIdeas(p.id),
            alVolver: () => { mostrar(); depurar(); },
        });
        piezas.set(p.id, pieza);
    }
    $('#eaFicha').replaceChildren(
        Object.assign(document.createElement('h2'), { className: 'ea-titulo', textContent: p.pregunta + (p.tipo === 'tecnica' ? '  (técnica)' : '  (general)') }),
        pieza.enCurso() ? (pieza.retomar(), pieza.nodo) : (() => {
            const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ea-btn ea-btn-lleno', textContent: 'Practicar esta pregunta' });
            b.addEventListener('click', () => { mostrar2(pieza); });
            return b;
        })());
}
function mostrar2(pieza) { pieza.iniciar(); $('#eaFicha').replaceChildren($('#eaFicha').firstChild, pieza.nodo); }

function depurar() {
    const p = sel;
    let pend = '(sin sesión)'; try { pend = JSON.stringify(SigaEstado.pendientes().map((o) => o.clave)); } catch { /* aún no */ }
    let cola = '[]'; try { cola = localStorage.getItem('siga_entrevista_intenciones_v1:' + SigaEstado.uid()) || '[]'; } catch { /* sin almacenamiento */ }
    $('#pDebug').textContent = 'Registro de la pregunta:\n' + JSON.stringify(datos.leerPractica(p), null, 1) + '\n\nEnvíos pendientes (SigaEstado): ' + pend + '\n\nCola local de intenciones: ' + cola;
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    await SigaEstado.listo;
    banco = await obtenerBanco();
    datos = abrirDatosEntrevista(SigaEstado, avisar);
    datos.alCambiar(depurar);
    const s = $('#pSel');
    banco.preguntas.forEach((p) => s.append(Object.assign(document.createElement('option'), { value: p.id, textContent: (p.tipo === 'tecnica' ? '[técnica] ' : '') + p.pregunta })));
    const gitId = banco.preguntas.find((p) => p.tipo === 'tecnica' && /git/i.test(p.id));
    sel = (gitId && gitId.id) || banco.preguntas[0].id; s.value = sel;
    s.addEventListener('change', () => { sel = s.value; mostrar(); depurar(); });
    $('#pRefrescar').addEventListener('click', depurar);
    mostrar(); depurar();
    setInterval(depurar, 1500);   // solo para la prueba: el panel se mantiene al día
}
iniciar();
