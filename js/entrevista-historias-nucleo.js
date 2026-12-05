// js/entrevista-historias-nucleo.js — Lógica pura de «Mis historias» (sin pantalla ni nube, para poder probarla).
//
// Una historia es una experiencia real del alumno que luego le sirve para responder varias preguntas. Se guarda como TEXTO en SigaEstado
// (módulo «desarrollo», una fila por historia: entrevista:historia:<id>). SIGA no escribe la historia por él: aquí solo hay guías y ejemplos ficticios.
//
// Reglas acordadas:
//  · Todos los campos son opcionales y no hay mínimo de palabras. No se obliga a que la historia haya terminado bien.
//  · Las competencias las marca el alumno; nunca se sugieren por las palabras escritas ni se cuentan como «demostradas».
//  · Las preguntas relacionadas NO se guardan: se calculan con las competencias actuales (si una etiqueta de la pregunta cambia, se actualiza sola).
//  · Las sugerencias salen solo de las preguntas generales donde contar una experiencia ayuda a responder; las técnicas no llevan sugerencias.

export const PREFIJO_HISTORIA = 'entrevista:historia:';
export const MAX_TITULO = 100;
export const MAX_CAMPO = 1500;
export const MAX_SUGERENCIAS = 5;

// Categorías de las preguntas generales donde una historia propia ayuda a responder.
// Quedan fuera presentación, motivación, propuesta de valor, proyección y cierre, y condiciones (disponibilidad, salario).
export const CATEGORIAS_CON_HISTORIA = ['experiencias', 'conductuales', 'autoconocimiento'];

// Etiquetas que el alumno puede marcar: solo las que hoy llevan a alguna pregunta. Los ids son los de `competencias[]` del banco.
export const COMPETENCIAS = [
    { id: 'comunicacion', nombre: 'Comunicación' },
    { id: 'colaboracion', nombre: 'Colaboración' },
    { id: 'responsabilidad', nombre: 'Responsabilidad' },
    { id: 'organizacion', nombre: 'Organización' },
    { id: 'iniciativa', nombre: 'Iniciativa' },
    { id: 'aprendizaje', nombre: 'Aprendizaje' },
    { id: 'resolucion-de-conflictos', nombre: 'Resolución de conflictos' },
    { id: 'gestion-del-tiempo', nombre: 'Gestión del tiempo' },
    { id: 'logro', nombre: 'Logro' },
];
const IDS_COMPETENCIA = COMPETENCIAS.map((c) => c.id);
export const nombreCompetencia = (id) => (COMPETENCIAS.find((c) => c.id === id) || { nombre: id }).nombre;

// Los cuatro campos que ve el alumno (los nombres internos son los del modelo de datos).
export const CAMPOS = [
    { id: 'situacion', etiqueta: '¿Qué pasó?' },
    { id: 'participacion', etiqueta: '¿Qué hiciste tú?' },
    { id: 'resultado', etiqueta: '¿Cómo terminó?' },
    { id: 'aprendizaje', etiqueta: '¿Qué aprendiste?' },
];

// Ayuda cuando no se eligió una situación.
export const GUIA_GENERAL = {
    situacion: 'Cuenta el contexto en una o dos frases: dónde fue, con quién y qué había que lograr.',
    participacion: 'Cuenta tus acciones, no las del grupo: qué propusiste, decidiste o resolviste tú.',
    resultado: 'Cuenta cómo terminó de verdad. No tiene que haber salido perfecto; también sirve lo que quedó pendiente.',
    aprendizaje: 'Di qué harías igual y qué cambiarías si volviera a pasar.',
};

// Las trece situaciones que ayudan a recordar una experiencia. Cada una trae su propia guía por campo y un ejemplo ficticio.
// Los ejemplos son para orientarse, nunca para copiarse: son de carreras distintas y están marcados como ficticios.
export const SITUACIONES = [
    {
        id: 'grupo',
        corto: 'Trabajo en grupo',
        titulo: 'Trabajaste en un proyecto o curso en grupo',
        guia: {
            situacion: '¿Qué proyecto era, quiénes participaban y qué había que entregar?',
            participacion: 'Cuenta tu parte, no la del grupo: qué tarea tomaste, qué propusiste o a quién ayudaste.',
            resultado: '¿Qué se entregó y cómo salió? Puedes decir qué quedó pendiente.',
            aprendizaje: '¿Qué harías igual y qué cambiarías la próxima vez que trabajes en grupo?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Arquitectura',
            titulo: 'La maqueta que se quedó sin responsable de acabados',
            situacion: 'En un taller de diseño éramos cinco para entregar una maqueta en tres semanas. A mitad de camino nadie se había hecho cargo de los acabados y la fecha se acercaba.',
            participacion: 'Propuse repartir lo que faltaba en una lista con nombre y fecha para cada tarea. Yo tomé los acabados y avisé cuando necesité ayuda con la pintura.',
            resultado: 'Entregamos a tiempo. Los acabados no quedaron perfectos, pero la maqueta se entendió bien y la profesora destacó la presentación.',
            aprendizaje: 'Que una tarea sin nombre no la hace nadie. Ahora, al empezar un trabajo en grupo, pido que dividamos todo por escrito.',
            competencias: ['colaboracion', 'organizacion', 'responsabilidad'],
            porQue: ['Dice qué hizo la persona, no solo el grupo.', 'Reconoce que no quedó perfecto.', 'Termina con algo que ahora hace distinto.'],
        },
    },
    {
        id: 'fallo',
        corto: 'Algo salió mal',
        titulo: 'Algo no salió como esperabas',
        guia: {
            situacion: '¿Qué esperabas que pasara y qué pasó en realidad?',
            participacion: '¿Qué hiciste cuando te diste cuenta? ¿Avisaste, corregiste, pediste ayuda?',
            resultado: '¿Pudiste arreglarlo del todo, en parte o nada? Cuéntalo tal como fue.',
            aprendizaje: '¿Qué haces ahora para que no se repita?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Contabilidad',
            titulo: 'El informe que entregué con una cifra mal copiada',
            situacion: 'Entregué un trabajo de costos y, al recibir la nota, vi que había copiado mal una cifra y el resultado final cambiaba.',
            participacion: 'Escribí a la profesora ese mismo día, expliqué el error sin excusas y le adjunté el cálculo corregido.',
            resultado: 'La nota no cambió, pero la profesora valoró que lo reportara y el siguiente trabajo lo entregué sin errores.',
            aprendizaje: 'Ahora reviso cada cifra contra la fuente antes de entregar, y dejo una hora para eso.',
            competencias: ['responsabilidad', 'aprendizaje'],
            porQue: ['Reconoce el error sin culpar a nadie.', 'Muestra qué hizo al darse cuenta.', 'El resultado no fue perfecto y aun así la historia sirve.'],
        },
    },
    {
        id: 'aprender',
        corto: 'Aprender rápido',
        titulo: 'Tuviste que aprender algo nuevo con poco tiempo',
        guia: {
            situacion: '¿Qué tenías que aprender, para qué y de cuánto tiempo disponías?',
            participacion: '¿Cómo lo aprendiste? Di qué pasos seguiste, qué recursos usaste o a quién le pediste ayuda.',
            resultado: '¿Qué lograste con lo aprendido? Puedes decir qué quedó a medias.',
            aprendizaje: '¿Qué método te funcionó y usarías otra vez?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Psicología',
            titulo: 'Aprender un programa estadístico en cuatro días',
            situacion: 'Para un trabajo final debíamos analizar encuestas con un programa estadístico que nunca había usado, y quedaban cuatro días.',
            participacion: 'Separé una hora diaria, seguí un tutorial corto y practiqué con una base pequeña antes de usar la real. Pedí a un compañero que revisara mis resultados.',
            resultado: 'Presenté el análisis completo. La parte de gráficos me tomó más de lo previsto y la dejé más simple de lo que quería.',
            aprendizaje: 'Practicar primero con datos pequeños me ahorra errores. Ahora empiezo así con cualquier herramienta nueva.',
            competencias: ['aprendizaje', 'iniciativa', 'gestion-del-tiempo'],
            porQue: ['Muestra un método, no solo que «aprendió rápido».', 'Reconoce lo que quedó simple.', 'Deja un hábito que sigue usando.'],
        },
    },
    {
        id: 'desacuerdo',
        corto: 'Opiniones distintas',
        titulo: 'Tuviste que ponerte de acuerdo con alguien que tenía una opinión diferente',
        guia: {
            situacion: '¿Sobre qué no estaban de acuerdo y por qué importaba decidirlo?',
            participacion: '¿Qué hiciste tú para entender su postura y llegar a un acuerdo?',
            resultado: '¿Qué decidieron? No hace falta que hayas tenido la razón.',
            aprendizaje: '¿Qué harías hoy distinto en un desacuerdo parecido?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Educación',
            titulo: 'Dos formas de empezar la misma clase',
            situacion: 'Mi compañera y yo debíamos preparar una clase simulada. Ella quería empezar con una dinámica y yo con una explicación breve, y llevábamos dos días sin decidir.',
            participacion: 'Escuché sus razones antes de dar las mías y le propuse probar ambas en un ensayo corto, comparando cuál ayudaba más a quien escucha.',
            resultado: 'El ensayo mostró que funcionaba mejor una dinámica de dos minutos seguida de la explicación. Usamos esa mezcla y la clase salió bien.',
            aprendizaje: 'Comparar con un criterio común ayuda más que insistir en mi idea.',
            competencias: ['resolucion-de-conflictos', 'comunicacion', 'colaboracion'],
            porQue: ['Muestra que escuchó antes de proponer.', 'La solución nació de un criterio, no de ganar.', 'Admite que la idea final no fue solo suya.'],
        },
    },
    {
        id: 'organizar',
        corto: 'Organizar algo',
        titulo: 'Organizaste una actividad, un evento o una tarea',
        guia: {
            situacion: '¿Qué había que organizar, para quién y para cuándo?',
            participacion: '¿Qué decidiste y qué hiciste tú: calendario, reparto de tareas, avisos, reservas?',
            resultado: '¿Cómo resultó? Puedes decir cuántas personas participaron o qué falló.',
            aprendizaje: '¿Qué ajustarías si lo organizaras de nuevo?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Biología',
            titulo: 'Un repaso grupal antes de un examen difícil',
            situacion: 'Antes de un examen muy difícil, varios compañeros no sabíamos por dónde empezar a repasar.',
            participacion: 'Armé un calendario de tres sesiones, pedí a cada persona un tema para explicar, reservé un salón y envié un recordatorio el día anterior.',
            resultado: 'A la primera sesión llegaron ocho personas y a las otras dos, seis. Casi todos aprobamos; quienes no asistieron a ninguna no.',
            aprendizaje: 'Repartir los temas hizo que todos participaran. La próxima vez haría sesiones más cortas para que asista más gente.',
            competencias: ['organizacion', 'iniciativa', 'comunicacion'],
            porQue: ['Usa datos concretos sin exagerar.', 'Dice qué decidió él, no «se hizo».', 'Cierra con una mejora realista.'],
        },
    },
    {
        id: 'logro',
        corto: 'Un logro',
        titulo: 'Lograste algo de lo que te sientes orgulloso',
        guia: {
            situacion: '¿Qué querías lograr y qué lo hacía difícil?',
            participacion: '¿Qué decisiones tomaste y qué hiciste tú para conseguirlo?',
            resultado: '¿Qué lograste exactamente? Mejor un resultado concreto que una frase general.',
            aprendizaje: '¿Qué te dejó este logro que te sirve para otras cosas?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Ingeniería Ambiental',
            titulo: 'Completar mi primer muestreo de agua en campo',
            situacion: 'Debía recoger muestras de agua en tres puntos de un río para un curso. Era mi primera salida de campo y la lluvia casi la cancela.',
            participacion: 'Preparé el material la noche anterior, cambié la ruta cuando un punto se inundó y anoté cada muestra con hora y lugar para evitar dudas.',
            resultado: 'Recogí dos de los tres puntos previstos y expliqué en el informe por qué faltaba el tercero. La profesora valoró el registro ordenado.',
            aprendizaje: 'Ajustar el plan a tiempo vale más que insistir en cumplirlo tal cual.',
            competencias: ['logro', 'responsabilidad', 'organizacion'],
            porQue: ['El logro es concreto, no una frase general.', 'Cuenta lo que no pudo hacer.', 'Muestra una decisión suya ante un imprevisto.'],
        },
    },
    {
        id: 'iniciativa',
        corto: 'Iniciativa propia',
        titulo: 'Hiciste algo sin que nadie te lo pidiera',
        guia: {
            situacion: '¿Qué viste que faltaba o se podía mejorar, y por qué decidiste actuar?',
            participacion: '¿Qué hiciste tú, y cómo lo hiciste sin que te lo pidieran?',
            resultado: '¿Qué cambió gracias a eso? Puede ser pequeño; lo importante es que sea real.',
            aprendizaje: '¿Qué aprendiste sobre tomar la iniciativa?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Derecho',
            titulo: 'Un resumen de sentencias para todo el salón',
            situacion: 'Para un curso, cada quien buscaba por su cuenta las sentencias relevantes y se repetía mucho trabajo.',
            participacion: 'Armé un documento compartido con las sentencias ya encontradas, un resumen breve de cada una y una columna para indicar quién estaba revisando cuál. Lo envié al grupo sin que nadie lo pidiera.',
            resultado: 'Varios compañeros lo usaron y dejamos de repetir búsquedas. Algunos resúmenes quedaron incompletos y hubo que corregirlos.',
            aprendizaje: 'Que una herramienta simple y ordenada se usa más que una explicación larga. Ahora propongo un formato así desde el inicio de un curso.',
            competencias: ['iniciativa', 'organizacion', 'colaboracion'],
            porQue: ['Muestra que vio un problema y actuó.', 'No exagera el alcance de lo que logró.', 'Admite lo que quedó imperfecto.'],
        },
    },
    {
        id: 'entregas',
        corto: 'Muchas entregas',
        titulo: 'Tuviste varias entregas a la vez con poco tiempo',
        guia: {
            situacion: '¿Qué entregas coincidieron, para cuándo y qué las hacía difíciles?',
            participacion: '¿Cómo decidiste qué hacer primero? Cuenta cómo te organizaste y qué pediste o descartaste.',
            resultado: '¿Qué lograste entregar y cómo salió? Puedes decir qué quedó flojo.',
            aprendizaje: '¿Qué harías antes la próxima vez para llegar con menos presión?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Economía',
            titulo: 'Tres entregas en la misma semana',
            situacion: 'En la semana de parciales coincidieron un informe, una exposición y un problema de estadística, y me quedaban tres días libres.',
            participacion: 'Anoté cada entrega con su peso en la nota y el tiempo que necesitaba, empecé por la que más puntaje valía y pedí a mi grupo adelantar nuestra parte de la exposición.',
            resultado: 'Entregué las tres. El informe quedó más corto de lo que quería y perdí algunos puntos, pero la exposición y el problema salieron bien.',
            aprendizaje: 'Que ordenar por peso y por tiempo me evita decidir con ansiedad. Ahora reviso el calendario al inicio de cada semana para no enterarme tarde.',
            competencias: ['gestion-del-tiempo', 'responsabilidad', 'organizacion'],
            porQue: ['Explica cómo decidió, no solo que «se organizó».', 'Dice qué perdió.', 'Deja un hábito concreto.'],
        },
    },
    {
        id: 'ayudaste',
        corto: 'Ayudar a alguien',
        titulo: 'Ayudaste a alguien a entender un tema',
        guia: {
            situacion: '¿A quién ayudaste, con qué tema y por qué lo necesitaba?',
            participacion: '¿Cómo se lo explicaste? Cuenta qué hiciste para que lo entendiera: ejemplos, ejercicios, ir paso a paso.',
            resultado: '¿Cómo supiste que lo entendió? Puede ser una nota, un ejercicio que ya resolvía solo o su propia explicación.',
            aprendizaje: '¿Qué aprendiste tú al explicarlo?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Química',
            titulo: 'Explicar el balanceo de ecuaciones a un compañero',
            situacion: 'Un compañero iba a rendir un examen de química y no entendía cómo balancear ecuaciones; había faltado a dos clases.',
            participacion: 'Empecé con un ejemplo sencillo y fui subiendo la dificultad. Le pedí que resolviera él cada paso y yo solo lo corregía, en lugar de darle las respuestas.',
            resultado: 'Resolvió solo los tres últimos ejercicios y en el examen aprobó ese tema. Todavía le costaban las ecuaciones con muchos compuestos.',
            aprendizaje: 'Que explicar me obligó a entender mejor mis propios pasos, y que preguntar «¿qué sigue?» enseña más que dar la respuesta.',
            competencias: ['comunicacion', 'aprendizaje'],
            porQue: ['Dice cómo lo explicó, no solo que «ayudó».', 'Muestra cómo comprobó que entendió.', 'Reconoce lo que seguía difícil.'],
        },
    },
    {
        id: 'problema',
        corto: 'Problema difícil',
        titulo: 'Resolviste un problema difícil',
        guia: {
            situacion: '¿Cuál era el problema, por qué era difícil y qué estaba en juego?',
            participacion: '¿Qué probaste y cómo decidiste por dónde empezar? Cuenta tus pasos.',
            resultado: '¿Lo resolviste del todo, en parte o con ayuda? Cuéntalo tal como fue.',
            aprendizaje: '¿Qué harías primero la próxima vez que algo así se complique?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Ingeniería Civil',
            titulo: 'El cálculo que no cuadraba',
            situacion: 'En un trabajo de estructuras, mi resultado no coincidía con el del solucionario y faltaban dos días para entregar.',
            participacion: 'Revisé el cálculo paso a paso, comparé cada dato con el enunciado y encontré que había usado una unidad distinta en una carga. Se lo mostré a un compañero para confirmarlo.',
            resultado: 'Corregí el cálculo y entregué a tiempo con el resultado correcto. No alcancé a revisar con calma el último anexo.',
            aprendizaje: 'Cuando algo no cuadra, reviso primero las unidades y los datos de entrada antes de rehacer todo.',
            competencias: ['responsabilidad', 'iniciativa', 'aprendizaje'],
            porQue: ['Explica cómo buscó el error, no solo que lo resolvió.', 'Reconoce lo que quedó sin revisar.', 'Deja un criterio que sigue usando.'],
        },
    },
    {
        id: 'liderar',
        corto: 'Liderar a otros',
        titulo: 'Lideraste o coordinaste a otras personas',
        guia: {
            situacion: '¿Qué había que lograr, cuántas personas eran y por qué te tocó coordinar?',
            participacion: '¿Cómo organizaste al grupo? Cuenta reuniones, reparto de tareas o seguimiento.',
            resultado: '¿Cómo salió? Puedes contar qué no funcionó y cómo lo ajustaste.',
            aprendizaje: '¿Qué harías distinto la próxima vez que coordines a otras personas?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Marketing',
            titulo: 'Coordinar a seis personas para el stand de una feria',
            situacion: 'En el curso teníamos que armar un stand en una feria universitaria con seis personas y solo dos semanas.',
            participacion: 'Me ofrecí a coordinar: hice una reunión corta cada dos días, repartí tareas según lo que cada uno prefería y anoté los acuerdos en un chat común.',
            resultado: 'El stand se montó a tiempo y fue de los más visitados. Un compañero terminó con demasiada carga y tuvimos que redistribuir tareas.',
            aprendizaje: 'Preguntar la carga de cada uno desde el inicio evita sobrecargas. Ahora lo pregunto en la primera reunión.',
            competencias: ['colaboracion', 'organizacion', 'comunicacion'],
            porQue: ['Dice qué hizo como coordinador, no solo que lideró.', 'Reconoce un problema real y cómo lo ajustó.', 'Cierra con un cambio concreto.'],
        },
    },
    {
        id: 'cambio',
        corto: 'Cambio inesperado',
        titulo: 'Te adaptaste a un cambio inesperado',
        guia: {
            situacion: '¿Qué cambió, cuándo y qué tenías planeado antes?',
            participacion: '¿Qué hiciste tú al enterarte? ¿Qué decidiste, pediste o reorganizaste?',
            resultado: '¿Cómo salió? No hace falta que haya salido perfecto.',
            aprendizaje: '¿Qué haces ahora cuando algo cambia a último momento?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Ingeniería Industrial',
            titulo: 'El cambio de tema a una semana de exponer',
            situacion: 'Una semana antes de exponer, el profesor cambió el tema de nuestro proyecto porque otro grupo ya había elegido el original.',
            participacion: 'Reuní al equipo ese mismo día, separamos lo que se podía reutilizar y repartimos la nueva investigación. Yo me encargué de rehacer el análisis de datos.',
            resultado: 'Expusimos el nuevo tema a tiempo. Una parte quedó menos profunda de lo que queríamos, pero la nota fue buena.',
            aprendizaje: 'Ante un cambio, primero identifico qué se puede aprovechar en lugar de empezar de cero.',
            competencias: ['aprendizaje', 'responsabilidad', 'gestion-del-tiempo'],
            porQue: ['Muestra cómo reaccionó desde el primer momento.', 'Admite lo que quedó menos profundo.', 'Deja un criterio claro para cambios futuros.'],
        },
    },
    {
        id: 'presentar',
        corto: 'Presentar o exponer',
        titulo: 'Presentaste o expusiste ante un grupo',
        guia: {
            situacion: '¿Ante quién y sobre qué presentaste? ¿Qué lo hacía difícil?',
            participacion: '¿Cómo te preparaste y qué hiciste durante la presentación?',
            resultado: '¿Cómo salió? Puedes contar qué no salió perfecto.',
            aprendizaje: '¿Qué harías igual y qué cambiarías en tu siguiente exposición?',
        },
        ejemplo: {
            perfil: 'Estudiante ficticio de Derecho',
            titulo: 'Mi primera exposición ante todo el salón',
            situacion: 'En un curso teníamos que sustentar un caso frente a toda la clase y yo nunca había hablado ante tanta gente.',
            participacion: 'Preparé un esquema de tres ideas, ensayé en voz alta con un amigo dos veces y practiqué las preguntas que podían hacerme.',
            resultado: 'Hablé con claridad la mayor parte. Me trabé en una pregunta, pedí un momento y respondí con calma.',
            aprendizaje: 'Ensayar en voz alta y preparar preguntas me da seguridad. Ahora lo hago antes de cualquier exposición.',
            competencias: ['comunicacion', 'responsabilidad', 'aprendizaje'],
            porQue: ['Cuenta cómo se preparó, no solo que expuso.', 'Reconoce el momento en que se trabó.', 'Termina con un hábito.'],
        },
    },
];
export const situacionPorId = (id) => SITUACIONES.find((s) => s.id === id) || null;

// Frases para empezar a escribir cada campo (el alumno las toca y las completa con sus palabras).
export const INICIOS = {
    situacion: ['Fue en…', 'Todo empezó cuando…', 'Teníamos que…'],
    participacion: ['Yo me encargué de…', 'Propuse…', 'Decidí…'],
    resultado: ['Al final…', 'Logramos…', 'Quedó pendiente…'],
    aprendizaje: ['Aprendí que…', 'La próxima vez…', 'Ahora hago…'],
};

export const CONSEJO = 'Cuenta una sola experiencia real, en primera persona y con hechos concretos (qué hiciste, cuánto, con quién). Con pocas frases claras alcanza. Evita nombres reales y datos confidenciales de organizaciones.';

// Elección al azar entre situaciones: nunca repite la anterior, da prioridad a las que aún no salieron y, cuando ya salieron todas, empieza otro ciclo.
// Función pura: `vistas` (Set) no se modifica; devuelve una copia nueva. `azar` es inyectable para poder probarla.
export function elegirAlAzar(ids, ultimo, vistas, azar = Math.random) {
    const lista = Array.isArray(ids) ? ids : [];
    const previas = vistas instanceof Set ? vistas : new Set();
    const candidatas = lista.filter((i) => i !== ultimo);
    if (!candidatas.length) return { id: lista[0] || '', vistas: new Set(previas) };
    const nuevas = new Set(previas);
    let sinVer = candidatas.filter((i) => !nuevas.has(i));
    if (!sinVer.length) { candidatas.forEach((i) => nuevas.delete(i)); sinVer = candidatas; }
    const id = sinVer[Math.min(sinVer.length - 1, Math.floor(azar() * sinVer.length))];
    nuevas.add(id);
    return { id, vistas: nuevas };
}
const IDS_SITUACION = SITUACIONES.map((s) => s.id);

const texto = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const idValido = (x) => typeof x === 'string' && /^[a-z0-9]{1,16}$/.test(x);

// Deja la historia con la forma y los límites esperados. Ignora lo que no conoce y no inventa nada.
// `origen` guarda desde qué situación empezó (solo para mostrar su guía y su ejemplo al volver a abrirla).
export function limpiarHistoria(h) {
    const o = h && typeof h === 'object' ? h : {};
    const competencias = [];
    for (const c of Array.isArray(o.competencias) ? o.competencias : []) if (IDS_COMPETENCIA.includes(c) && !competencias.includes(c)) competencias.push(c);
    return {
        titulo: texto(o.titulo, MAX_TITULO),
        situacion: texto(o.situacion, MAX_CAMPO),
        participacion: texto(o.participacion, MAX_CAMPO),
        resultado: texto(o.resultado, MAX_CAMPO),
        aprendizaje: texto(o.aprendizaje, MAX_CAMPO),
        competencias,
        origen: IDS_SITUACION.includes(o.origen) ? o.origen : '',
    };
}

// Una historia sin nada escrito ni etiquetas no se guarda (el título que viene de una situación no cuenta como contenido).
export function estaVacia(h) {
    const l = limpiarHistoria(h);
    return !l.situacion && !l.participacion && !l.resultado && !l.aprendizaje && !l.competencias.length && (!l.titulo || l.titulo === tituloDe(l.origen));
}
function tituloDe(origen) { const s = situacionPorId(origen); return s ? s.titulo : ''; }

// Punto de partida de una historia nueva: con el título de la situación elegida (el alumno puede cambiarlo).
export function historiaNueva(origen = '') {
    return limpiarHistoria({ titulo: tituloDe(origen), origen });
}

export const idHistoriaValido = idValido;

// Más recientes primero. `lista` = [{ id, ...historia, actualizado }].
export function ordenarHistorias(lista) {
    return [...lista].sort((a, b) => (b.actualizado || 0) - (a.actualizado || 0) || String(a.id).localeCompare(String(b.id)));
}

// ¿Esta pregunta admite una historia propia como ejemplo? (generales de experiencia, conducta y autoconocimiento; nunca las técnicas)
export function preguntaAdmiteHistoria(p) {
    return !!p && p.tipo !== 'tecnica' && CATEGORIAS_CON_HISTORIA.includes(p.categoria);
}

// El camino de vuelta: las historias del alumno que podrían servirle en ESTA pregunta (se muestra en «Mis ideas» de Aprende).
//  · Solo si la pregunta admite historia; si no, devuelve []. Más coincidencias primero; en empate, la editada más recientemente.
//  · Devuelve las competencias en que coinciden, sin puntajes. Tope `max`.
export function historiasParaPregunta(pregunta, historias, max = 3) {
    if (!preguntaAdmiteHistoria(pregunta) || !Array.isArray(historias)) return [];
    const deLaPregunta = new Set(Array.isArray(pregunta.competencias) ? pregunta.competencias : []);
    const res = [];
    for (const h of historias) {
        if (!h || typeof h.id !== 'string') continue;
        const limpia = limpiarHistoria(h);
        const coincide = limpia.competencias.filter((c) => deLaPregunta.has(c));
        if (coincide.length) res.push({ historia: { id: h.id, ...limpia, actualizado: Number.isFinite(h.actualizado) ? h.actualizado : 0 }, coincide });
    }
    res.sort((a, b) => b.coincide.length - a.coincide.length || b.historia.actualizado - a.historia.actualizado || String(a.historia.id).localeCompare(String(b.historia.id)));
    return res.slice(0, max);
}

// Preguntas en las que la historia puede servir, según las competencias compartidas. Función pura sobre el banco publicado.
//  · Solo preguntas generales de las categorías CATEGORIAS_CON_HISTORIA.
//  · Más coincidencias primero; en empate, el orden del banco (estable). Tope MAX_SUGERENCIAS.
//  · Devuelve las competencias en que coinciden, sin puntajes. Sin competencias marcadas no hay sugerencias.
export function sugerirPreguntas(historia, preguntas, max = MAX_SUGERENCIAS) {
    const marcadas = new Set(limpiarHistoria(historia).competencias);
    if (!marcadas.size || !Array.isArray(preguntas)) return [];
    const res = [];
    preguntas.forEach((p, i) => {
        if (!preguntaAdmiteHistoria(p)) return;
        const coincide = (Array.isArray(p.competencias) ? p.competencias : []).filter((c) => marcadas.has(c));
        if (coincide.length) res.push({ pregunta: p, coincide, orden: Number.isFinite(p.orden) ? p.orden : i, i });
    });
    res.sort((a, b) => b.coincide.length - a.coincide.length || a.orden - b.orden || a.i - b.i);
    return res.slice(0, max).map(({ pregunta, coincide }) => ({ pregunta, coincide }));
}
