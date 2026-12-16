// js/cv-estado.js — Estado compartido del CV Profesional (un solo objeto, para que todos los archivos lean y escriban lo mismo).
// Un `let` importado no se puede reasignar desde otro archivo; una propiedad de este objeto sí.
export const E = {
    cv: null,                      // copia en memoria de lo guardado (se relee tras cada cambio)
    paso: 0,                       // índice en C.PASOS
    modo: 'hub',                   // 'hub' (Mis secciones) | 'constructor' | 'previa'
    hub: null,                     // pantalla principal (js/cv-hub.js)
    empujado: false,               // true si entramos a una sección o a la vista previa con pushState (el botón «atrás» vuelve al hub)
    previaDesdeFinal: false,       // la vista previa se abrió desde «Versión final»
    previaDesdeHub: false,         // la vista previa se abrió desde «Mis secciones»
    sucios: new Set(),             // «clave|campo» con texto escrito que aún no se manda a guardar
    temporizadores: new Map(),     // clave → temporizador del autoguardado
    alDibujarPaso: null,           // gancho: redibujar la sección abierta
    alIrAPaso: null,               // gancho: abrir una sección (recibe su número)
    alAbrirPrevia: null,           // gancho: abrir la vista previa grande
    alConciliar: null,             // gancho: lo mismo para conciliar (llega algo de otro dispositivo)
    alRefrescar: null              // gancho: el director pone aquí refrescarMemoria para que otros archivos lo llamen sin importarlo (evita ciclos)
};
