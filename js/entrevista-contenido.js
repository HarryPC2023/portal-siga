// js/entrevista-contenido.js — Banco de preguntas de «Prepárate para tu Entrevista».
//
// Las pantallas NUNCA leen este archivo directamente: piden el banco con obtenerBanco().
// obtenerBanco() lee las preguntas publicadas de Supabase (tabla entrevista_preguntas). Las 15 fichas generales de este archivo
// son la copia local: se usan solo si Supabase no responde, viene vacío o una ficha llega mal formada. Categorías y estructuras viven aquí.
//
// Forma de una pregunta (las columnas filtrables van arriba; lo narrativo va en `ficha`, que será el jsonb de Supabase):
//   id, tipo ('general' | 'tecnica'), categoria, pregunta, variantes[], competencias[], contexto, orden, estado
//   ficha: { intencion, informacion[], estructura, preguntasGuia[], ideasGuia[{ pregunta }], ejemplos[{ perfil, texto }],
//            repreguntas[], rubrica[], nota? (aclaración opcional que se muestra en Orientación),
//            busqueda? { intro?, ejemplos[] (búsquedas para copiar), pasos[] },
//            recursos? [{ texto, url (https de gob.pe), descripcion? }] }
//
// Las preguntas técnicas (tipo 'tecnica', capas familia y carrera) llevan una ficha LIGERA: { intencion (qué evalúa), puntos[] (buena respuesta), errores[] (error frecuente),
//   repreguntas[{ tipo: comprension|aplicacion|experiencia, texto }]?, ejemplo? { perfil, texto, aprendizaje[], alternativa? }, nivel? basico|intermedio|avanzado }.
// Se importan desde el Admin (js/admin-entrevista-importar.js) y se usarán en Simula; «Aprende a responder» solo muestra las generales.
//
// Regla de SIGA: lo que depende de información externa que SIGA no mantiene (leyes, sueldos) no se reproduce como propio:
// se enseña dónde consultarlo (recursos) y cómo buscarlo (busqueda). La única revisión editorial es comprobar que los enlaces abren.
//
// Reglas de contenido: ningún ejemplo es una respuesta para copiar (son ficticios, de carreras distintas y rotan),
// nada se escribe como si lo hubiera dicho el estudiante y «Cuéntame sobre ti» va sin signos de pregunta (es una indicación).

import { supabase } from './auth-siga.js?v=9';

export const MAX_IDEAS = 4;

// Las preguntas técnicas (tipo 'tecnica') usan esta categoría. NO está en CATEGORIAS a propósito: «Aprende a responder» muestra solo las generales.
export const CATEGORIA_TECNICA = 'tecnica';

// Una sola categoría principal por pregunta; las competencias van aparte, como etiquetas.
export const CATEGORIAS = [
    { id: 'presentacion', nombre: 'Presentación', color: '#8B5CF6', descripcion: 'Quién eres y cómo presentas tu perfil' },
    { id: 'motivacion', nombre: 'Motivación', color: '#F97316', descripcion: 'Por qué te interesa una oportunidad' },
    { id: 'propuesta-de-valor', nombre: 'Propuesta de valor', color: '#2563EB', descripcion: 'Qué puedes aportar' },
    { id: 'autoconocimiento', nombre: 'Autoconocimiento', color: '#10B981', descripcion: 'Cómo te ves y qué trabajas de ti' },
    { id: 'experiencias', nombre: 'Experiencias', color: '#DC2626', descripcion: 'Lo que has hecho y puedes contar' },
    { id: 'conductuales', nombre: 'Conductuales', color: '#D97706', descripcion: 'Cómo actúas ante situaciones concretas, vividas o hipotéticas' },
    { id: 'proyeccion-y-cierre', nombre: 'Proyección y cierre', color: '#0891B2', descripcion: 'Hacia dónde vas y cómo cierras la conversación' },
    { id: 'condiciones', nombre: 'Condiciones', color: '#4F46E5', descripcion: 'Disponibilidad y expectativas' },
];

// No todas las preguntas usan la misma estructura: STAR sirve para conductuales, no para «Cuéntame sobre ti».
export const ESTRUCTURAS = {
    'presente-pasado-futuro': {
        nombre: 'Presente → pasado → futuro',
        pasos: ['Presente: quién eres y qué haces hoy', 'Pasado: una experiencia o aprendizaje que explique lo que sabes hacer', 'Futuro: qué buscas y por qué esta oportunidad'],
    },
    'interes-conexion-aporte': {
        nombre: 'Interés → conexión → aporte',
        pasos: ['Interés: algo concreto que te atrae de la oportunidad', 'Conexión: cómo se relaciona con lo que sabes o quieres aprender', 'Aporte: qué podrías aportar y qué esperas aprender'],
    },
    'valor-evidencia-aporte': {
        nombre: 'Tu valor → evidencia → aporte',
        pasos: ['Tu valor: qué sabes hacer que sea útil aquí', 'Evidencia: dónde lo has aplicado', 'Aporte: qué harías con eso en esta oportunidad'],
    },
    'fortaleza-evidencia-uso': {
        nombre: 'Fortaleza → evidencia → uso',
        pasos: ['Fortaleza: una o dos cualidades que quieras destacar', 'Evidencia: una situación real donde se notó', 'Uso: cómo te serviría en esta oportunidad'],
    },
    'debilidad-accion-avance': {
        nombre: 'Debilidad → acción → avance',
        pasos: ['Debilidad: algo real que te cuesta y no es esencial para el puesto', 'Acción: qué haces para mejorarla', 'Avance: qué has notado que cambió'],
    },
    'star': {
        nombre: 'Situación → tarea → acción → resultado',
        pasos: ['Situación: el contexto en pocas frases', 'Tarea: qué te tocaba lograr o resolver', 'Acción: qué hiciste tú, en concreto', 'Resultado: qué pasó y qué aprendiste'],
    },
    'metodo-ejemplo-ajuste': {
        nombre: 'Tu método → un ejemplo → cómo lo ajustas',
        pasos: ['Método: cómo organizas y priorizas', 'Ejemplo: una situación real donde lo aplicaste', 'Ajuste: qué haces si algo se atrasa o cambia'],
    },
    'investigue-atrajo-conexion': {
        nombre: 'Lo que investigué → lo que me atrajo → conexión conmigo',
        pasos: ['Lo que investigué: qué encontraste de forma básica y confiable', 'Lo que me atrajo: un detalle concreto que te llamó la atención', 'Conexión: cómo se relaciona con lo que estudias o quieres aprender'],
    },
    'error-aprendizaje': {
        nombre: 'Situación → qué ocurrió y tu parte → cómo lo afrontaste → qué aprendiste o cambiaste',
        pasos: ['Situación: el contexto en pocas frases', 'Qué ocurrió y cuál fue tu parte', 'Cómo lo afrontaste', 'Qué aprendiste o cambiaste, aunque sea algo puntual'],
    },
    'reconocer-ayuda-avance': {
        nombre: 'Reconocer → buscar ayuda o aprender → avanzar y comunicar',
        pasos: ['Reconocer: decir con honestidad que aún no sabes hacerlo', 'Buscar ayuda o aprender: a quién o dónde acudirías primero', 'Avanzar y comunicar: mostrar avances y comprobar que lo entendiste bien'],
    },
    'corto-aprendizaje-direccion': {
        nombre: 'Corto plazo → aprendizaje → dirección',
        pasos: ['Corto plazo: qué quieres lograr o aprender primero', 'Aprendizaje: qué habilidades te gustaría desarrollar', 'Dirección: hacia qué área te gustaría crecer, sabiendo que puede ajustarse'],
    },
    'tipos-de-pregunta': {
        nombre: 'Tres tipos de preguntas (elige los que apliquen)',
        opciones: true,
        pasos: ['Equipo y trabajo diario: cómo se organiza el equipo y cuáles serían las responsabilidades', 'Aprendizaje y crecimiento: qué orientación recibirás y qué podrías aprender', 'Proceso y siguientes pasos: cómo continúa la selección y cuándo podrías recibir noticias'],
    },
    'criterio-disponibilidad': {
        nombre: 'Tu horario real → lo que puedes ofrecer → lo que conversarías',
        pasos: ['Tu horario real: clases, exámenes y compromisos actuales (y qué necesitas confirmar)', 'Lo que puedes ofrecer con claridad: horarios y fecha de inicio', 'Lo que conversarías: dónde podrías ajustar y dónde no'],
    },
    'criterio-expectativas': {
        nombre: 'Identifica el puesto → investiga → considera tu caso → comunica o pregunta',
        pasos: ['Identifica el puesto al que postulas, no te quedes solo con el nombre de tu carrera', 'Consulta referencias de puestos similares', 'Considera experiencia, responsabilidades, ubicación y condiciones', 'Comunica tu expectativa o pregunta qué rango de remuneración tiene previsto la organización'],
    },
};

const PREGUNTAS = [
    {
        id: 'cuentame-sobre-ti',
        tipo: 'general',
        categoria: 'presentacion',
        pregunta: 'Cuéntame sobre ti',
        variantes: ['Preséntate', 'Háblame un poco de ti'],
        competencias: ['comunicacion', 'autoconocimiento'],
        contexto: 'ambos',
        orden: 1,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere conocerte en pocos minutos y ver cómo te presentas. No espera tu biografía: busca que expliques quién eres hoy, qué has hecho que sea relevante y qué buscas.',
            informacion: [
                'A qué te dedicas hoy: qué estudias o qué haces',
                'Un proyecto, curso, actividad o experiencia que te haya enseñado algo',
                'Qué te interesa de esta oportunidad',
            ],
            estructura: 'presente-pasado-futuro',
            preguntasGuia: [
                '¿Cómo te presentarías en una frase?',
                '¿Qué experiencia o aprendizaje explica mejor lo que sabes hacer?',
                '¿Qué te gustaría lograr con esta oportunidad?',
            ],
            ideasGuia: [
                { pregunta: '¿Quién eres y a qué te dedicas hoy?' },
                { pregunta: '¿Qué experiencia o aprendizaje destacarías?' },
                { pregunta: '¿Qué buscas y por qué esta oportunidad?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Contabilidad', texto: 'Soy estudiante de Contabilidad y actualmente estoy en el último año. Durante un curso de costos armé, junto con mi grupo, un análisis para una tienda pequeña y aprendí a ordenar la información antes de sacar conclusiones. Ahora busco unas prácticas donde pueda aplicar lo que sé y aprender cómo se trabaja en una empresa de verdad.' },
                { perfil: 'Estudiante ficticio de Educación', texto: 'Estudio Educación y me gusta explicar ideas complejas de forma sencilla. El año pasado preparé y dicté talleres de refuerzo para niños de primaria, y ahí descubrí que lo que más disfruto es ver cuándo algo se entiende. Me interesa esta oportunidad porque quiero aprender a planificar con un equipo y mejorar cómo comunico.' },
            ],
            repreguntas: [
                '¿Qué de lo que acabas de contar crees que más te servirá en este puesto?',
                '¿Qué aprendiste de esa experiencia?',
            ],
            rubrica: [
                'Presenté primero quién soy y qué hago',
                'Mencioné una experiencia relevante',
                'Conecté mi presentación con lo que busco',
                'Fui breve: alrededor de un minuto',
            ],
        },
    },
    {
        id: 'interes-oportunidad',
        tipo: 'general',
        categoria: 'motivacion',
        pregunta: '¿Por qué te interesa esta oportunidad?',
        variantes: ['¿Qué te atrajo de esta convocatoria?', '¿Por qué postulaste aquí?'],
        competencias: ['motivacion', 'investigacion'],
        contexto: 'ambos',
        orden: 2,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si elegiste esta oportunidad con criterio y si tu interés es genuino. Una respuesta genérica («es una buena empresa») no convence; una concreta sí.',
            informacion: [
                'Algo concreto de la organización, el puesto o el equipo que te llamó la atención',
                'Cómo se conecta con lo que has estudiado o quieres aprender',
                'Qué esperas aportar y qué esperas aprender',
            ],
            estructura: 'interes-conexion-aporte',
            preguntasGuia: [
                '¿Qué sabes de la organización o del puesto?',
                '¿Qué de eso se conecta con lo que has estudiado o hecho?',
                '¿Qué te gustaría aprender y qué podrías aportar?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué te atrae de la organización o del puesto?' },
                { pregunta: '¿Cómo se conecta con lo que sabes o quieres aprender?' },
                { pregunta: '¿Qué podrías aportar?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Biología', texto: 'Me llamó la atención que el equipo trabaja con proyectos de conservación en campo, porque en un curso hice un muestreo parecido y me gustó mucho. Quiero ver cómo se aplica en una operación real y aportar con orden y ganas de aprender.' },
                { perfil: 'Estudiante ficticio de Diseño', texto: 'Seguí el trabajo de la organización por sus campañas y me gusta que cuiden el mensaje además de la imagen. Eso encaja con lo que estoy aprendiendo y con lo que quiero mejorar: diseñar pensando en quién lo va a ver.' },
            ],
            repreguntas: [
                '¿Qué sabes de nuestra organización?',
                '¿Qué otras oportunidades estás considerando?',
            ],
            rubrica: [
                'Mencioné algo concreto de la organización o del puesto',
                'Lo conecté con lo que sé o quiero aprender',
                'Evité una respuesta genérica',
                'Cerré diciendo qué podría aportar',
            ],
        },
    },
    {
        id: 'por-que-elegirte',
        tipo: 'general',
        categoria: 'propuesta-de-valor',
        pregunta: '¿Por qué deberíamos elegirte?',
        variantes: ['¿Qué te diferencia de otros candidatos?', '¿Qué aportarías a nuestro equipo?'],
        competencias: ['propuesta-de-valor', 'comunicacion'],
        contexto: 'ambos',
        orden: 4,
        estado: 'publicada',
        ficha: {
            intencion: 'Entender qué valor concreto aportarías y si lo respaldas con algo real. No espera que te compares con otros, sino que expliques qué sabes hacer y cómo lo has aplicado.',
            informacion: [
                'Conocimientos de tu formación o de tus cursos',
                'Un proyecto o experiencia donde los aplicaste',
                'Tu actitud: disposición para aprender y asumir responsabilidades',
            ],
            estructura: 'valor-evidencia-aporte',
            preguntasGuia: [
                '¿Qué sabes hacer que podría ser útil para esta oportunidad?',
                '¿Dónde has aplicado esos conocimientos?',
                '¿Qué podrías aportar o qué te gustaría aprender?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué sabes hacer que podría ser útil para esta oportunidad?' },
                { pregunta: '¿Dónde has aplicado esos conocimientos?' },
                { pregunta: '¿Qué podrías aportar o qué te gustaría aprender?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticio de Ingeniería Industrial', texto: 'Puedo aportar orden y análisis: en mis cursos aprendí a medir tiempos y detectar dónde se pierde eficiencia. Lo apliqué en un trabajo donde mapeamos el proceso de atención de una cafetería y propusimos dos cambios simples. Me gustaría ayudar a su equipo a revisar procesos y aprender cómo se hace en la práctica.' },
                { perfil: 'Estudiante ficticia de Derecho', texto: 'Mi fortaleza es leer con detalle y explicar con claridad. En un trabajo de casos resumí una resolución extensa para mi grupo y eso nos ahorró tiempo para preparar la exposición. Quiero aportar esa precisión y seguir aprendiendo con un equipo que haga seguimiento real de casos.' },
            ],
            repreguntas: [
                '¿Puedes darme un ejemplo concreto de eso?',
                '¿Qué sería lo primero que harías en este puesto?',
            ],
            rubrica: [
                'Dije qué puedo aportar',
                'Lo respaldé con un ejemplo',
                'Fue relevante para la oportunidad',
                'Cerré con claridad, sin compararme con otros',
            ],
        },
    },
    {
        id: 'fortalezas',
        tipo: 'general',
        categoria: 'autoconocimiento',
        pregunta: '¿Cuáles son tus fortalezas?',
        variantes: ['¿En qué eres bueno?', '¿Qué es lo que mejor haces?'],
        competencias: ['autoconocimiento', 'comunicacion'],
        contexto: 'ambos',
        orden: 5,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si te conoces y si puedes respaldar lo que dices. Enumerar cualidades («soy responsable, proactivo») no convence; una fortaleza con una situación real que la muestre, sí.',
            informacion: [
                'Algo que otras personas te reconocen que haces bien, o que tú notas que haces con facilidad aunque nadie te lo haya dicho',
                'Una situación donde esa fortaleza se notó: un trabajo del curso, una actividad en tu comunidad, un voluntariado o algo del día a día. No hace falta haber trabajado',
                'Cómo podría ayudar en la oportunidad a la que postulas',
            ],
            estructura: 'fortaleza-evidencia-uso',
            preguntasGuia: [
                '¿En qué situaciones notas que puedes hacer algo con facilidad, o que otras personas suelen pedirte ayuda?',
                '¿Cuándo se notó esa fortaleza? ¿Qué pasó?',
                '¿Cómo te serviría en este puesto?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué fortaleza quieres destacar?' },
                { pregunta: '¿Qué situación la demuestra?' },
                { pregunta: '¿Cómo la usarías en esta oportunidad?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Psicología', texto: 'Una de mis fortalezas es escuchar con atención y coordinar. En un trabajo grupal cada uno entendía la tarea de una forma distinta. Escuché a cada compañero, anoté lo que entendía y armé un cronograma con las partes de cada uno. Entregamos a tiempo y el docente comentó que el trabajo estaba bien integrado. Creo que me serviría para entender lo que necesita un equipo antes de actuar.' },
                { perfil: 'Estudiante ficticio de Ingeniería Civil', texto: 'Soy ordenado con los detalles. Cuando ayudé a mi familia con la remodelación de una vivienda, llevé una lista con medidas, materiales y fechas, y evité que se compraran cosas de más. Me gustaría aplicar ese orden en tareas de seguimiento y control.' },
            ],
            repreguntas: [
                '¿Puedes contarme una situación concreta donde se notó?',
                '¿Y alguien más lo ha reconocido?',
            ],
            rubrica: [
                'Seleccioné una o dos fortalezas relevantes',
                'Conté una situación que la demuestra',
                'Expliqué cómo me serviría en esta oportunidad',
                'Hablé de lo que hago, no solo de cómo soy',
            ],
        },
    },
    {
        id: 'debilidad-que-trabajas',
        tipo: 'general',
        categoria: 'autoconocimiento',
        pregunta: '¿Cuál es una debilidad que estás trabajando?',
        variantes: ['¿Qué te cuesta más?', '¿Qué te gustaría mejorar de ti?'],
        competencias: ['autoconocimiento', 'aprendizaje'],
        contexto: 'ambos',
        orden: 6,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere ver si eres honesto contigo y si sabes mejorar. No busca que te descalifiques ni que uses una virtud disfrazada («soy muy perfeccionista»): busca una debilidad real, mostrada con una acción concreta para mejorarla.',
            informacion: [
                'Algo que realmente estés trabajando. Piensa cómo podría influir en el puesto: lo importante es que expliques qué haces para mejorar y qué responsabilidad asumes sobre ello',
                'Qué estás haciendo para mejorarlo, aunque sean pasos pequeños',
                'Algún avance que ya notes',
            ],
            estructura: 'debilidad-accion-avance',
            nota: 'No necesitas haberla superado por completo. Reconocer que todavía estás trabajando en ella, y explicar tus avances, es una respuesta honesta.',
            preguntasGuia: [
                '¿Qué situación te cuesta más y por qué?',
                '¿Qué has empezado a hacer para mejorarlo?',
                '¿Qué ha cambiado desde que lo trabajas?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué debilidad real quieres mencionar?' },
                { pregunta: '¿Qué haces para mejorarla?' },
                { pregunta: '¿Qué avance has notado?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticio de Arquitectura', texto: 'Me cuesta pedir ayuda cuando me atasco: antes me quedaba horas con un problema. Ahora me pongo un límite de tiempo y, si no avanzo, le pregunto a un compañero o a un docente. En mi último trabajo de curso eso me ahorró un día entero.' },
                { perfil: 'Estudiante ficticia de Comunicación', texto: 'Me ponía muy nerviosa al exponer. Empecé a ensayar frente a amigos y a grabarme para ver en qué fallaba. Todavía me tiemblan las manos al comienzo, pero ya presento sin quedarme en blanco y mis últimas exposiciones fueron mejor valoradas.' },
            ],
            repreguntas: [
                '¿Cómo te das cuenta de que mejoras?',
                '¿Esto te ha afectado alguna vez en un trabajo o proyecto?',
            ],
            rubrica: [
                'Elegí algo real que estoy trabajando, no una virtud disfrazada',
                'Expliqué qué hago para mejorar',
                'Mencioné algún avance, aunque sea pequeño',
                'Asumí mi parte sin culpar a otros',
            ],
        },
    },
    {
        id: 'proyecto-orgulloso',
        tipo: 'general',
        categoria: 'experiencias',
        pregunta: 'Cuéntame de un proyecto del que te sientas orgulloso',
        variantes: ['¿Qué proyecto o actividad te ha dejado más satisfecho?', 'Háblame de algo que hayas hecho y te haya dejado orgulloso'],
        competencias: ['logro', 'comunicacion'],
        contexto: 'ambos',
        orden: 7,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere ver cómo cuentas lo que has hecho: qué problema enfrentaste, qué hiciste tú y qué resultó. No necesita que haya sido un empleo ni algo grande; busca que se note tu participación y lo que aprendiste.',
            informacion: [
                'Un proyecto del curso, una actividad personal, una experiencia de voluntariado o algo que organizaste',
                'Cuál fue tu parte exacta, sobre todo si fue un trabajo en grupo',
                'Qué resultado lograste y qué aprendiste',
            ],
            estructura: 'star',
            preguntasGuia: [
                '¿Cuál era la situación o el objetivo?',
                '¿Qué te tocó hacer a ti?',
                '¿Qué resultó y qué aprendiste?',
                '¿Qué parte del resultado dependió directamente de tu trabajo?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué hiciste?' },
                { pregunta: '¿Cuál fue tu aporte?' },
                { pregunta: '¿Qué resultado obtuviste?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Turismo', texto: 'En un curso teníamos que diseñar una ruta turística para un distrito poco conocido. Yo me encargué de investigar el recorrido: visité cinco lugares, hablé con vecinos y ordené las paradas según el tiempo de caminata. El docente eligió nuestra ruta para mostrarla al resto del salón, y aprendí que ir al lugar cambia mucho lo que uno propone.' },
                { perfil: 'Estudiante ficticio de Ingeniería Ambiental', texto: 'En mi barrio vi muchas botellas tiradas y propuse una campaña de reciclaje. Yo coordiné con los vecinos, conseguí recipientes y llevé el conteo. En dos meses juntamos unos 40 kilos que entregamos a un recolector, y se sumaron doce familias. Aprendí que lo difícil es sostener la constancia, no empezar.' },
            ],
            repreguntas: [
                '¿Qué parte hiciste tú exactamente?',
                '¿Qué harías distinto si lo repitieras?',
            ],
            rubrica: [
                'Expliqué la situación en pocas frases',
                'Dejé claro qué hice yo',
                'Conté un resultado concreto',
                'Terminé con lo que aprendí',
            ],
        },
    },
    {
        id: 'organizar-pendientes',
        tipo: 'general',
        categoria: 'conductuales',
        pregunta: '¿Cómo organizas tus pendientes?',
        variantes: ['¿Cómo manejas varias tareas a la vez?', 'Cuéntame de una vez que tuviste muchas cosas al mismo tiempo'],
        competencias: ['organizacion', 'gestion-del-tiempo'],
        contexto: 'ambos',
        orden: 10,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si tienes un método para ordenar tu trabajo y si lo aplicas de verdad. Según cómo te pregunten, puede pedirte tu forma habitual de organizarte o una situación concreta en que tuviste varias cosas a la vez.',
            informacion: [
                'Cómo organizas hoy tus estudios, trabajos o actividades: agenda, lista, calendario, prioridades',
                'Una semana con muchas entregas o actividades y cómo la resolviste',
                'Qué haces cuando algo se atrasa o se cruza con otra cosa',
            ],
            estructura: 'metodo-ejemplo-ajuste',
            nota: 'Si te piden cómo te organizas, explica tu método. Si te piden una situación concreta, cuéntala con la estructura STAR (situación, tarea, acción, resultado): estas ideas te sirven para ambas.',
            preguntasGuia: [
                '¿Cómo decides qué tarea atender primero cuando tienes varias pendientes?',
                '¿Cuándo te funcionó ese método? ¿Qué pasó?',
                '¿Qué haces cuando algo se complica o se atrasa?',
            ],
            ideasGuia: [
                { pregunta: '¿Cómo priorizas?' },
                { pregunta: '¿Qué método utilizas?' },
                { pregunta: '¿Cómo respondes a los imprevistos?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Enfermería', texto: 'Cada domingo reviso mis exámenes y actividades prácticas de la semana y pongo en una lista lo urgente primero. En una semana con dos evaluaciones y una práctica, dividí el estudio por días y avisé a mi grupo qué parte podía asumir. Cuando algo se cruza, pregunto qué se puede mover y qué no.' },
                { perfil: 'Estudiante ficticio de Economía', texto: 'Uso un calendario con fechas de entrega y bloques de estudio. En una época tuve un trabajo final, un examen y a la vez ayudaba en el negocio familiar; ordené por fecha límite y dejé espacio para imprevistos. Entregué todo a tiempo y ahora siempre dejo un día libre por si algo se complica.' },
            ],
            repreguntas: [
                '¿Qué haces cuando dos tareas son igual de urgentes?',
                '¿Alguna vez no llegaste a tiempo? ¿Qué hiciste?',
            ],
            rubrica: [
                'Expliqué un método claro, no solo «soy ordenado»',
                'Lo respaldé con una situación real',
                '(Si corresponde) dije qué hago cuando algo se atrasa o cambia',
                'Mi respuesta se entiende en menos de dos minutos',
            ],
        },
    },
    {
        id: 'conocimiento-organizacion',
        tipo: 'general',
        categoria: 'motivacion',
        pregunta: '¿Qué sabes de nuestra organización y por qué te interesa?',
        variantes: ['¿Qué conoces de nosotros?', '¿Por qué quieres trabajar aquí?'],
        competencias: ['motivacion', 'investigacion'],
        contexto: 'ambos',
        orden: 3,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si te interesaste lo suficiente como para informarte y si hay una conexión real contigo. No espera que sepas todo ni que repitas la página web.',
            informacion: [
                'Qué encontraste en su página, redes o noticias. La investigación puede ser básica: basta con información confiable y relevante',
                'Algo que te llamó la atención de su trabajo',
                'Cómo se conecta con lo que has estudiado o quieres aprender. Si encontraste poco, di qué encontraste y qué te gustaría conocer mejor: no inventes conocimientos',
            ],
            estructura: 'investigue-atrajo-conexion',
            preguntasGuia: [
                '¿Qué hace la organización y a quién sirve?',
                '¿Qué detalle te llamó la atención?',
                '¿Qué relación tiene con lo que estudias o quieres hacer?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué sabes de ellos?' },
                { pregunta: '¿Qué te llamó la atención?' },
                { pregunta: '¿Cómo se conecta contigo?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Sociología', texto: 'Vi que la organización trabaja con programas de apoyo a familias de bajos recursos y que publica informes de lo que hace. Me llamó la atención que midan resultados, porque en mi carrera estudiamos cómo evaluar programas sociales. Me gustaría conocer cómo lo hacen en la práctica.' },
                { perfil: 'Estudiante ficticio de Ciencias del Deporte', texto: 'Sé que el club tiene escuelas para niños y jóvenes en varias disciplinas. Me interesa porque he apoyado como ayudante en entrenamientos de mi universidad y me gustó ver mejorar a los chicos. Quisiera aprender cómo planifican las categorías.' },
            ],
            repreguntas: [
                '¿Qué te gustaría saber de nosotros?',
                '¿Qué parte de lo que hacemos te interesa más?',
            ],
            rubrica: [
                'Mencioné algo concreto que investigué',
                '(Si corresponde) reconocí qué me falta saber',
                'Conecté lo que encontré con mi interés',
                'Expliqué con mis palabras qué me llamó la atención',
            ],
        },
    },
    {
        id: 'trabajo-en-equipo',
        tipo: 'general',
        categoria: 'conductuales',
        pregunta: 'Cuéntame de una vez que trabajaste en equipo',
        variantes: ['¿Cómo es tu forma de trabajar con otras personas?', 'Háblame de un trabajo grupal que recuerdes'],
        competencias: ['comunicacion', 'colaboracion', 'resolucion-de-conflictos'],
        contexto: 'ambos',
        orden: 8,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere ver cómo te comportas cuando dependes de otros: qué aportas, cómo te comunicas y qué haces si surge una dificultad. No espera que hayas sido el líder: busca que se note tu rol real.',
            informacion: [
                'Un trabajo grupal del curso, un equipo deportivo, un voluntariado o una actividad familiar o comunitaria',
                'Tu rol: puede haber sido coordinar, pero también apoyar, escuchar, cumplir tu parte o resolver una dificultad',
                'Una dificultad que hubo y cómo se resolvió',
            ],
            estructura: 'star',
            preguntasGuia: [
                '¿Qué buscaba lograr el equipo?',
                '¿Qué te tocó hacer a ti?',
                '¿Hubo algún desacuerdo o retraso, y qué hiciste?',
                '¿Qué logró el grupo?',
            ],
            ideasGuia: [
                { pregunta: '¿Cuál fue tu rol?' },
                { pregunta: '¿Qué hiciste para que el equipo avanzara?' },
                { pregunta: '¿Qué resultado tuvo el grupo?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Odontología', texto: 'En un curso preparamos entre cuatro una presentación sobre un tema de salud oral. Yo coordiné los horarios y armé la parte de bibliografía. Una compañera se atrasó con su parte, así que le ofrecí revisar juntas su material después de clase. Entregamos a tiempo y el docente destacó que la presentación estaba bien conectada entre sus partes.' },
                { perfil: 'Estudiante ficticio de Ingeniería Mecánica', texto: 'En un proyecto de curso diseñamos un mecanismo en un grupo de cinco. Yo hice los planos y propuse una reunión corta al inicio de cada semana para ver avances. Eso evitó que dos compañeros repitieran el mismo trabajo, y terminamos una semana antes de la entrega.' },
            ],
            repreguntas: [
                '¿Qué hiciste cuando alguien no cumplía con su parte?',
                '¿Cómo manejaron los desacuerdos?',
                '¿Qué aportaste tú que ayudó al equipo a conseguir ese resultado?',
            ],
            rubrica: [
                'Dejé claro mi rol',
                'Conté qué hice yo, no solo lo que hizo el grupo',
                '(Si corresponde) expliqué cómo manejé una dificultad',
                'Mencioné el resultado del equipo',
            ],
        },
    },
    {
        id: 'error-o-algo-que-fallo',
        tipo: 'general',
        categoria: 'conductuales',
        pregunta: 'Cuéntame de un error o algo que no salió como esperabas',
        variantes: ['¿Qué aprendiste de una equivocación?', 'Háblame de una vez que algo falló'],
        competencias: ['responsabilidad', 'aprendizaje'],
        contexto: 'ambos',
        orden: 9,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere ver si puedes hablar de un error con honestidad, asumir tu parte y mostrar qué aprendiste. No busca que no hayas fallado nunca.',
            informacion: [
                'Un error real: de tus estudios, de una actividad personal, de un voluntariado o de algo cotidiano',
                'Cuál fue tu parte en lo que pasó',
                'Qué hiciste al darte cuenta y qué aprendiste o cambiaste, aunque haya sido algo puntual',
            ],
            estructura: 'error-aprendizaje',
            nota: 'Elige un error real del que puedas contar qué ocurrió, cuál fue tu parte y qué aprendiste. Evita culpar a otros o decir que nunca te equivocas. Equivocarse no significa ser incapaz: lo importante es cómo respondes.',
            preguntasGuia: [
                '¿Qué pasó y cuál fue tu parte?',
                '¿Cómo lo notaste y qué hiciste?',
                '¿Qué haces diferente desde entonces, si es que cambiaste algo?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué error eliges y cuál fue tu parte?' },
                { pregunta: '¿Qué hiciste al darte cuenta?' },
                { pregunta: '¿Qué aprendiste o cambiaste?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Química', texto: 'En una práctica de laboratorio anoté mal una medida y mis resultados no coincidían con los del grupo. Al verlo, avisé a la docente, repetí la medición y expliqué en mi informe qué había fallado. Desde entonces reviso cada dato dos veces antes de seguir.' },
                { perfil: 'Estudiante ficticia de Educación Inicial', texto: 'En una actividad con niños de cuatro años preparé un juego demasiado largo y se aburrieron. Me di cuenta a la mitad, lo acorté y cambié a una canción. Después ensayo las actividades con un reloj y llevo una alternativa corta preparada.' },
            ],
            repreguntas: [
                '¿Qué harías distinto hoy?',
                '¿Cómo evitas que se repita?',
            ],
            rubrica: [
                'Elegí un error real',
                'Asumí mi parte sin culpar a otros',
                'Conté qué hice al darme cuenta',
                '(Si corresponde) expliqué qué cambió después',
            ],
        },
    },
    {
        id: 'tarea-que-no-sabes',
        tipo: 'general',
        categoria: 'conductuales',
        pregunta: '¿Qué harías si te asignan una tarea que no sabes realizar?',
        variantes: ['¿Cómo reaccionarías ante algo que nunca has hecho?', 'Cuéntame de una vez que tuviste que aprender algo sobre la marcha'],
        competencias: ['aprendizaje', 'iniciativa', 'comunicacion'],
        contexto: 'ambos',
        orden: 11,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere ver cómo reaccionas ante algo desconocido: si lo reconoces con honestidad, pides ayuda a tiempo y avisas de tus avances. No espera que sepas todo; espera que no finjas.',
            informacion: [
                'Una vez que tuviste que aprender algo nuevo para hacer una tarea: un programa, un trabajo del curso, un voluntariado',
                'Cómo sueles buscar información o ayuda: tutoriales, compañeros, docentes, documentación',
                'Cómo avisas o muestras avances cuando algo es nuevo para ti',
            ],
            estructura: 'reconocer-ayuda-avance',
            nota: 'Esta pregunta puede plantearse como algo hipotético o como una experiencia real. Si has vivido algo parecido, cuéntalo; si no, explica cómo actuarías.',
            preguntasGuia: [
                '¿Cómo dirías que aún no sabes hacerlo?',
                '¿A quién preguntarías y qué buscarías primero?',
                '¿Cómo mantendrías informado a quien te asignó la tarea?',
                '¿Cómo comprobarías que lo que aprendiste es suficiente para realizar la tarea correctamente?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué harías primero?' },
                { pregunta: '¿A quién o dónde buscarías ayuda?' },
                { pregunta: '¿Cómo comunicarías tu avance?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Periodismo', texto: 'Si me asignaran una nota con un programa de edición que no conozco, se lo diría a mi jefe desde el comienzo y le pediría una guía breve o un compañero que me oriente. Mientras aprendo, avanzaría con lo que sí sé hacer y le mostraría un borrador pronto para confirmar que voy bien. Antes de entregar, pediría que alguien lo revise.' },
                { perfil: 'Estudiante ficticio de Ingeniería Eléctrica', texto: 'En un curso tuve que usar un simulador que nunca había visto. Vi tutoriales, probé con un circuito simple y le pregunté a un compañero un detalle que no entendía. Comparé mis resultados con un ejemplo ya resuelto y en dos días armaba los circuitos del trabajo. Avisé al docente cómo iba.' },
            ],
            repreguntas: [
                '¿Qué harías si no hay nadie que te explique?',
                '¿Y si el plazo fuera muy corto?',
            ],
            rubrica: [
                'Reconocí que no lo sé sin sentirme menos',
                'Dije cómo buscaría ayuda o aprendería',
                '(Si corresponde) expliqué cómo comunicaría mis avances',
                'Mostré actitud de aprender, sin prometer lo que no puedo',
            ],
        },
    },
    {
        id: 'cinco-anos',
        tipo: 'general',
        categoria: 'proyeccion-y-cierre',
        pregunta: '¿Dónde te gustaría estar en cinco años?',
        variantes: ['¿Cómo te ves en el futuro?', '¿Qué metas profesionales tienes?'],
        competencias: ['proyeccion', 'motivacion', 'aprendizaje'],
        contexto: 'ambos',
        orden: 12,
        estado: 'publicada',
        ficha: {
            intencion: 'Comprender si tienes interés en crecer profesionalmente, qué dirección te gustaría explorar y cómo esta oportunidad podría contribuir a tu desarrollo. No espera un plan exacto ni que prometas quedarte para siempre.',
            informacion: [
                'Qué te gustaría aprender en los próximos años y qué habilidades quieres desarrollar',
                'Qué tipo de trabajo o áreas te interesa explorar',
                'Cómo podría ayudar esta oportunidad a tu desarrollo, sin que tengas que adaptar tus aspiraciones para agradar',
            ],
            estructura: 'corto-aprendizaje-direccion',
            nota: 'No necesitas tener todo definido. Puedes decir hacia qué área te gustaría crecer y qué quieres aprender, y reconocer que tus planes pueden ajustarse con la experiencia.',
            preguntasGuia: [
                '¿Qué quieres aprender en el primer año?',
                '¿Qué habilidades te gustaría tener dentro de unos años?',
                '¿Cómo se conecta esta oportunidad con eso?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué quieres aprender primero?' },
                { pregunta: '¿Hacia dónde te gustaría crecer?' },
                { pregunta: '¿Cómo ayuda esta oportunidad?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Veterinaria', texto: 'En los próximos meses quiero ganar práctica real con animales y aprender cómo se trabaja en una clínica. Con el tiempo me gustaría especializarme en medicina de animales pequeños. Esta oportunidad me permitiría empezar justo por ahí, y estoy abierta a que mis intereses cambien conforme conozca más.' },
                { perfil: 'Estudiante ficticio de Matemática', texto: 'Primero quiero aprender a aplicar lo que sé en problemas reales, como el análisis de datos. En unos años me gustaría ser alguien a quien recurran para resolver problemas complejos de forma clara. Aquí podría reforzar justo esa parte aplicada.' },
            ],
            repreguntas: [
                '¿Qué harías si tu interés cambiara?',
                '¿Qué estás haciendo ahora para acercarte a esa meta?',
            ],
            rubrica: [
                'Dije qué quiero aprender primero',
                'Mostré hacia dónde me gustaría crecer',
                '(Si corresponde) conecté mi meta con esta oportunidad',
                'Evité prometer lo que no sé si cumpliré',
            ],
        },
    },
    {
        id: 'preguntas-para-nosotros',
        tipo: 'general',
        categoria: 'proyeccion-y-cierre',
        pregunta: '¿Tienes preguntas para nosotros?',
        variantes: ['¿Hay algo que quieras saber?', '¿Quedó alguna duda?'],
        competencias: ['interes', 'comunicacion'],
        contexto: 'ambos',
        orden: 13,
        estado: 'publicada',
        ficha: {
            intencion: 'Es el momento de comprender mejor la oportunidad y, de paso, de mostrar tu interés. Quien entrevista suele notar si pensaste en lo que quieres saber, pero no busca preguntas artificiales.',
            informacion: [
                'Qué te gustaría saber del equipo y del trabajo diario',
                'Cómo se aprende o se recibe orientación al empezar',
                'Cómo continúa el proceso de selección',
            ],
            estructura: 'tipos-de-pregunta',
            nota: 'Tener preguntas preparadas demuestra interés y te ayuda a comprender mejor la oportunidad. Si durante la conversación ya respondieron todas tus dudas, puedes decirlo y agradecer la información. Elige solo las que sigan sin respuesta y evita preguntar lo que ya está en su página web.',
            preguntasGuia: [
                '¿Qué te gustaría saber sobre el trabajo diario?',
                '¿Cómo se acompaña a quien recién empieza?',
                '¿Qué sigue en el proceso?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué te gustaría saber sobre el equipo y el trabajo diario?' },
                { pregunta: '¿Qué te gustaría saber sobre el aprendizaje y el crecimiento?' },
                { pregunta: '¿Qué te gustaría saber sobre el proceso y los siguientes pasos?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Nutrición', texto: 'Una opción sería: «¿Cómo sería un día típico en este puesto?», «¿Cómo se acompaña a quien recién empieza?» y «¿Cuáles serían los siguientes pasos del proceso?». Si en la conversación ya hubieran explicado el día a día, me quedaría solo con las otras dos.' },
                { perfil: 'Estudiante ficticio de Ingeniería Química', texto: 'Podría preguntar: «¿Con qué equipo trabajaría más de cerca?» y «¿Qué tipo de proyectos podría apoyar al inicio?». Si ya me hubieran contado cuándo responderán, no lo preguntaría y les agradecería la información.' },
            ],
            repreguntas: [
                '¿Por qué te interesa saber eso?',
                '¿Qué esperas aprender en este puesto?',
            ],
            rubrica: [
                'Preparé algunas preguntas',
                'Elegí solo las que seguían sin respuesta',
                'Mostré interés en aprender y aportar',
                'Evité preguntar lo que ya está en su web',
            ],
        },
    },
    {
        id: 'disponibilidad',
        tipo: 'general',
        categoria: 'condiciones',
        pregunta: '¿Qué disponibilidad tienes?',
        variantes: ['¿Cuándo podrías empezar?', '¿Qué horarios puedes cubrir?'],
        competencias: ['organizacion', 'comunicacion'],
        contexto: 'ambos',
        orden: 14,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si tus tiempos encajan con lo que necesitan. Valora más la claridad que un «sí a todo».',
            informacion: [
                'Tu horario de clases, tus fechas de exámenes y el tiempo de traslado',
                'Desde cuándo podrías empezar y, si es una práctica, por cuánto tiempo',
                'Qué horarios sí puedes cubrir y cuáles no',
                'Si todavía no conoces tu horario del siguiente ciclo, identifica tus compromisos actuales y qué necesitarías confirmar antes de aceptar una propuesta',
            ],
            estructura: 'criterio-disponibilidad',
            nota: 'Di lo que realmente puedes cumplir. Es mejor decir con claridad qué horarios no puedes que aceptar y luego fallar. Las condiciones concretas de cada oferta compruébalas en cada proceso de selección. Si usas el generador de Horarios de SIGA, ahí puedes ver tus bloques libres del ciclo.',
            preguntasGuia: [
                '¿Cuáles son tus horarios de clases y exámenes?',
                '¿Desde cuándo podrías empezar?',
                '¿Qué podrías ajustar y qué no?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué horarios puedes cubrir?' },
                { pregunta: '¿Desde cuándo podrías empezar?' },
                { pregunta: '¿Qué podrías conversar o ajustar?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Derecho', texto: 'Tengo clases por las mañanas, así que podría trabajar por las tardes de lunes a viernes. Podría empezar desde la próxima semana. En épocas de exámenes necesitaría coordinar algún día con anticipación.' },
                { perfil: 'Estudiante ficticio de Ingeniería Industrial', texto: 'Estoy libre todo el día los martes y jueves, y por las tardes el resto de la semana. Podría empezar al terminar mi ciclo, y estoy dispuesto a conversar horarios si el equipo lo necesita en alguna semana.' },
            ],
            repreguntas: [
                '¿Podrías ajustar tu horario si fuera necesario?',
                '¿Qué pasa en tus semanas de exámenes?',
            ],
            rubrica: [
                'Dije con claridad mis horarios',
                'Mencioné desde cuándo podría empezar',
                '(Si corresponde) señalé qué podría conversar',
                'No prometí lo que no puedo cumplir',
            ],
        },
    },
    {
        id: 'expectativas-salariales',
        tipo: 'general',
        categoria: 'condiciones',
        pregunta: '¿Cuáles son tus expectativas salariales?',
        variantes: ['¿Cuánto esperas ganar?', '¿Qué compensación tienes en mente?'],
        competencias: ['negociacion', 'comunicacion'],
        contexto: 'ambos',
        orden: 15,
        estado: 'publicada',
        ficha: {
            intencion: 'Quiere saber si tus expectativas encajan con lo que pueden ofrecer y si las has pensado con criterio. No es un examen de cifras.',
            informacion: [
                'Para qué puesto concreto postulas: no te quedes solo con el nombre de tu carrera',
                'Qué referencias salariales encontraste de puestos parecidos',
                'Qué pesa además en la oferta: experiencia que piden, responsabilidades, ubicación y condiciones',
                'Qué necesitas para cubrir tus gastos y qué considerarías justo',
                'Si es una práctica: confirma por escrito qué subvención económica recibirás y qué incluye antes de aceptar',
            ],
            estructura: 'criterio-expectativas',
            nota: 'No necesitas inventar una cifra. Si todavía no tienes una referencia suficiente, puedes preguntar qué rango de remuneración tiene previsto la organización para el puesto. SIGA no publica sueldos ni interpreta normas: los montos cambian y dependen del puesto, la organización y la ciudad.',
            busqueda: {
                intro: 'Prueba con búsquedas como estas y adáptalas a tu puesto y a tu ciudad:',
                ejemplos: [
                    'practicante de desarrollo de software Lima sueldo',
                    'asistente de recursos humanos Lima salario',
                    'analista de datos junior Perú remuneración',
                    'ingeniero de sistemas sin experiencia sueldo',
                ],
                pasos: [
                    'Compara ofertas del mismo puesto o de puestos parecidos',
                    'Fíjate en la ubicación y en la experiencia que piden',
                    'Comprueba si la cifra es mensual y si es bruta o neta, cuando lo indiquen',
                    'No tomes una sola oferta como referencia definitiva',
                ],
            },
            recursos: [
                { texto: 'Mi Carrera (MTPE)', url: 'https://micarrera.trabajo.gob.pe/', descripcion: 'remuneración promedio por carrera, de trabajadores formales. Es una referencia general: no es el sueldo de un puesto ni de una práctica.' },
                { texto: 'Observatorio Laboral (MTPE)', url: 'https://www.gob.pe/institucion/mtpe/campa%C3%B1as/18520-observatorio-laboral', descripcion: 'evolución de salarios y demanda por ocupación.' },
                { texto: 'Empleos Perú (MTPE)', url: 'https://www.empleosperu.gob.pe/', descripcion: 'bolsa de trabajo oficial: compara las condiciones de ofertas vigentes.' },
                { texto: 'Guía del MTPE: derechos de los practicantes', url: 'https://www.gob.pe/institucion/mtpe/informes-publicaciones/4872339-derechos-de-los-practicantes-pre-y-profesionales-en-el-regimen-laboral-de-la-actividad-privada', descripcion: 'guía publicada el 21/11/2023 para prácticas del régimen laboral de la actividad privada; no se aplica automáticamente al sector público.' },
            ],
            preguntasGuia: [
                '¿Qué investigaste de puestos parecidos?',
                '¿Qué necesitas y qué considerarías justo?',
                '¿Qué más pesa en la oferta completa, además del monto?',
            ],
            ideasGuia: [
                { pregunta: '¿Qué investigaste?' },
                { pregunta: '¿Qué expectativa tienes y qué flexibilidad?' },
                { pregunta: '¿Comunicarías tu expectativa o preguntarías por el rango?' },
            ],
            ejemplos: [
                { perfil: 'Estudiante ficticia de Arquitectura', texto: 'Investigué lo que suelen ofrecer en puestos parecidos y tengo una expectativa en mente. Antes de decirla, me gustaría conocer las funciones y el rango que ustedes manejan para esta posición. Estoy abierta a conversarlo.' },
                { perfil: 'Estudiante ficticio de Comunicación (práctica)', texto: 'Entiendo que en las prácticas la compensación puede variar. Me gustaría saber cuál es la que contemplan y qué aprendizaje incluye, porque para mí también cuenta lo que voy a aprender.' },
                { perfil: 'Estudiante ficticio de Ingeniería de Sistemas', texto: 'Me gustaría conocer un poco más sobre las responsabilidades de la posición. ¿Podría comentarme qué rango de remuneración tienen previsto?' },
            ],
            repreguntas: [
                '¿Qué te parece el rango que ofrecemos?',
                '¿Qué harías si la oferta fuera menor a lo que esperabas?',
            ],
            rubrica: [
                'Investigué antes de responder',
                'Comuniqué mis expectativas o pedí información para comprender mejor la oferta',
                '(Si corresponde) consideré la oferta completa, no solo el monto',
                'No mencioné montos sin saber de dónde salen',
            ],
        },
    },
];

const copia = (x) => JSON.parse(JSON.stringify(x));

// Copia local: las 15 fichas generales de este archivo. Es la red de seguridad si Supabase no responde o devuelve algo roto.
function bancoLocal() {
    return { categorias: copia(CATEGORIAS), estructuras: copia(ESTRUCTURAS), preguntas: copia(PREGUNTAS).sort((a, b) => a.orden - b.orden) };
}

const COLUMNAS = 'id,tipo,capa,familia,carreras,categoria,campo,paquete,pregunta,modalidad,contexto,competencias,variantes,orden,estado,ficha';

// Lee las preguntas publicadas de Supabase y las deja con la misma forma que las locales.
export async function bancoDesdeSupabase(cliente) {
    const { data, error } = await cliente.from('entrevista_preguntas').select(COLUMNAS)
        .eq('estado', 'publicada').order('orden', { ascending: true }).order('id', { ascending: true });
    if (error) throw error;
    if (!data || !data.length) throw new Error('banco vacío');
    const preguntas = data.map(({ campo, paquete, modalidad, capa, familia, carreras, ...p }) => ({
        ...p,
        ...(campo ? { campo } : {}), ...(paquete ? { paquete } : {}), ...(modalidad ? { modalidad } : {}),
        ...(capa ? { capa } : {}), ...(familia ? { familia } : {}), ...(Array.isArray(carreras) && carreras.length ? { carreras } : {}),
    }));
    return { categorias: copia(CATEGORIAS), estructuras: copia(ESTRUCTURAS), preguntas };
}

// ÚNICA puerta de entrada al banco. Supabase primero; si falla, está vacío o una ficha llega mal formada, se usa la copia local.
// Una ficha rota no tumba a las demás: se cambia por su copia local (si existe) o se omite, y se avisa en la consola.
export async function obtenerBanco({ cliente = supabase } = {}) {
    const local = bancoLocal();
    let remoto;
    try { remoto = await bancoDesdeSupabase(cliente); }
    catch (e) { console.warn('Entrevista: se usa la copia local (Supabase no respondió)', e); return local; }

    const preguntas = [];
    for (const p of remoto.preguntas) {
        const problemas = validarBanco({ categorias: remoto.categorias, estructuras: remoto.estructuras, preguntas: [p] });
        if (!problemas.length) { preguntas.push(p); continue; }
        console.warn(`Entrevista: la ficha «${p.id}» de Supabase tiene problemas y no se usa`, problemas);
        const respaldo = local.preguntas.find((x) => x.id === p.id);
        if (respaldo) preguntas.push(respaldo);
    }
    if (!preguntas.length) return local;
    preguntas.sort((a, b) => a.orden - b.orden);
    return { categorias: remoto.categorias, estructuras: remoto.estructuras, preguntas };
}

// Catálogo común de familias y carreras (lo leen los alumnos para elegir su área). Si no responde, se devuelve vacío:
// Simula deduce entonces las familias de las propias preguntas y sigue funcionando.
export async function obtenerCatalogo({ cliente = supabase } = {}) {
    try {
        const [f, c] = await Promise.all([
            cliente.from('entrevista_familias').select('id,nombre,orden').order('orden', { ascending: true }),
            cliente.from('entrevista_carreras').select('id,nombre,alias,familias,estado').eq('estado', 'activa').order('nombre', { ascending: true }),
        ]);
        if (f.error || c.error) throw (f.error || c.error);
        return { familias: f.data || [], carreras: c.data || [] };
    } catch (e) { console.warn('Entrevista: no se pudo leer el catálogo de familias y carreras', e); return { familias: [], carreras: [] }; }
}

// Solo se aceptan enlaces https de gob.pe (o subdominios): los recursos vienen de Supabase y se muestran como enlaces.
export function urlOficial(url) {
    try { const u = new URL(String(url)); return u.protocol === 'https:' && (u.hostname === 'gob.pe' || u.hostname.endsWith('.gob.pe')); }
    catch { return false; }
}

// Revisión de coherencia del banco: devuelve una lista de problemas (vacía = todo en orden).
// Sirve hoy como prueba y mañana para avisar si una pregunta cargada de Supabase llega mal formada.
export function validarBanco(banco) {
    const problemas = [];
    const cats = new Set(banco.categorias.map((c) => c.id));
    const ids = new Set();
    for (const p of banco.preguntas) {
        if (!p.id || !/^[a-z0-9-]+$/.test(p.id) || p.id.length > 80) problemas.push(`id inválido: ${p.id}`);
        if (ids.has(p.id)) problemas.push(`id repetido: ${p.id}`);
        ids.add(p.id);
        const f = p.ficha || {};
        if (p.tipo === 'tecnica') {
            // Ficha ligera: intencion, puntos, errores y repreguntas (opcional). Sin estructura, ideas guía ni ejemplos.
            const textos = (xs, min, max) => Array.isArray(xs) && xs.length >= min && xs.length <= max && xs.every((x) => typeof x === 'string' && x.trim());
            if (p.categoria !== CATEGORIA_TECNICA) problemas.push(`${p.id}: la categoría de una técnica debe ser ${CATEGORIA_TECNICA}`);
            if (!f.intencion) problemas.push(`${p.id}: falta intención`);
            if (!textos(f.puntos, 2, 6)) problemas.push(`${p.id}: puntos debe tener entre 2 y 6 textos`);
            if (!textos(f.errores, 1, 4)) problemas.push(`${p.id}: errores debe tener entre 1 y 4 textos`);
            const TIPOS = ['comprension', 'aplicacion', 'experiencia'];
            if (f.repreguntas != null && !(Array.isArray(f.repreguntas) && f.repreguntas.length <= 4
                && f.repreguntas.every((r) => r && TIPOS.includes(r.tipo) && typeof r.texto === 'string' && r.texto.trim()))) problemas.push(`${p.id}: repreguntas inválidas (cada una lleva tipo y texto)`);
            if (f.nivel != null && !['basico', 'intermedio', 'avanzado'].includes(f.nivel)) problemas.push(`${p.id}: nivel inválido`);
            if (f.ejemplo != null) {
                const e = f.ejemplo;
                if (!e || typeof e !== 'object' || !e.perfil || !e.texto || !textos(e.aprendizaje, 2, 5)) problemas.push(`${p.id}: ejemplo incompleto (perfil, texto y aprendizaje)`);
            }
            continue;
        }
        if (!cats.has(p.categoria)) problemas.push(`${p.id}: categoría inexistente (${p.categoria})`);
        if (!f.intencion) problemas.push(`${p.id}: falta intención`);
        if (!(f.estructura in banco.estructuras)) problemas.push(`${p.id}: estructura inexistente (${f.estructura})`);
        if (!Array.isArray(f.ideasGuia) || f.ideasGuia.length < 1 || f.ideasGuia.length > MAX_IDEAS) problemas.push(`${p.id}: ideasGuia debe tener entre 1 y ${MAX_IDEAS}`);
        if (!Array.isArray(f.ejemplos) || !f.ejemplos.length) problemas.push(`${p.id}: falta al menos un ejemplo`);
        if (f.busqueda != null) {
            const b = f.busqueda;
            if (!b || !Array.isArray(b.ejemplos) || !b.ejemplos.length || !b.ejemplos.every((x) => typeof x === 'string' && x.trim())) problemas.push(`${p.id}: busqueda.ejemplos inválidos`);
            if (!b || (b.pasos != null && !(Array.isArray(b.pasos) && b.pasos.every((x) => typeof x === 'string' && x.trim())))) problemas.push(`${p.id}: busqueda.pasos inválidos`);
        }
        if (f.recursos != null) {
            if (!Array.isArray(f.recursos)) problemas.push(`${p.id}: recursos debe ser una lista`);
            else f.recursos.forEach((r, i) => { if (!r || !r.texto || !urlOficial(r.url)) problemas.push(`${p.id}: recurso ${i + 1} sin texto o con enlace que no es https de gob.pe`); });
        }
    }
    return problemas;
}
