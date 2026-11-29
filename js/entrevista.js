// js/entrevista.js — Portada de «Prepárate para tu Entrevista».
//
// Por ahora la sección es SOLO para el dueño (mismo candado que Desarrollo profesional: js/desarrollo-acceso.js).
// Las cuatro partes todavía no tienen su pantalla: sus botones avisan que se están construyendo.
// Cuando una parte esté lista, cambia su enlace href="#" por el de su página y quita su data-pronto.
import { accesoPermitido } from './desarrollo-acceso.js?v=1';

const $ = (s) => document.querySelector(s);

function conectarAvisos() {
    const aviso = $('#enAviso');
    document.querySelectorAll('[data-pronto]').forEach((a) => {
        a.addEventListener('click', (e) => {
            e.preventDefault();
            aviso.textContent = '«' + a.dataset.pronto + '» se está construyendo y estará lista pronto.';
            aviso.hidden = false;
            aviso.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
    });
}

async function iniciar() {
    if (!(await accesoPermitido())) return;
    conectarAvisos();
}

iniciar();
