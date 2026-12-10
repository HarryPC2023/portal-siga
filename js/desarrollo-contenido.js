// js/desarrollo-contenido.js — Textos y guías de «Desarrollo profesional» (CV Profesional).
//
// Contenido estático: se edita aquí, sin tocar el constructor ni la base de datos.
// Para cambiar un consejo, un ejemplo o un mensaje de ayuda basta con editar este archivo.
//
// PRINCIPIO DE DISEÑO (regla de Harry): diseñar desde quien busca sus primeras prácticas preprofesionales.
// El constructor debe ayudar al estudiante a reconocer, organizar y comunicar sus conocimientos, proyectos y
// experiencias reales, incluso cuando inicialmente sienta que no tiene nada que incluir. No debe exigir
// trayectorias que todavía no ha tenido, pero tampoco limitarse a mostrar campos vacíos. Cada sección debe
// ofrecer orientación adecuada para que el estudiante descubra qué puede aportar.

export const LEMA = 'Crea experiencia → impulsa tu perfil → demuestra tu potencial';

export const PASOS = [
    {
        id: 'datos', titulo: 'Datos básicos',
        porQue: 'Solo lo que una empresa necesita para contactarte.',
        consejo: 'Puedes poner LinkedIn, GitHub, ambos o ninguno. No pongas DNI ni dirección exacta. La foto es opcional: se sube en Revisión y solo se guarda en este dispositivo; si no la subes, tu CV sale sin ella.',
    },
    {
        id: 'formacion', titulo: 'Formación académica',
        porQue: 'Este CV es tuyo: puedes cambiar lo que SIGA te prellena y tu perfil no se modifica.',
        consejo: 'Cuenta dónde estudias y suma solo los detalles que te favorezcan: todos son opcionales. Cada persona elige los suyos, sea cual sea su trayectoria.',
    },
    {
        id: 'proyectos', titulo: 'Proyectos', etiquetaPaso: 'Recomendado para tu primer CV',
        porQue: 'Aquí muestras lo que sabes hacer, aunque nunca hayas trabajado.',
        consejo: 'Empieza describiendo tu participación con un verbo. El resultado no tiene que ser un número: un repositorio, una presentación, una demostración o un documento también sirven.',
    },
    {
        id: 'habilidades', titulo: 'Habilidades', etiquetaPaso: 'Recomendado',
        porQue: 'Registra los conocimientos, herramientas, idiomas y habilidades personales que has desarrollado durante tu formación y otras experiencias.',
        consejo: 'Sé honesto al describir tus capacidades. Si lo deseas, indica tu nivel de dominio en conocimientos y herramientas. En idiomas, puedes indicar tu nivel general y detallar tus habilidades. Evita porcentajes como «Python 85 %»: dan una falsa sensación de precisión.',
    },
    {
        id: 'perfil', titulo: 'Perfil profesional', etiquetaPaso: 'Recomendado',
        porQue: 'Una breve presentación para explicar qué estudias, qué conocimientos o intereses quieres destacar y hacia dónde te gustaría orientar tu desarrollo profesional.',
        consejo: 'Escríbelo en primera persona y con tus palabras. Tu perfil se construye con lo que sí tienes hoy: tu formación, lo que estás aprendiendo y lo que te interesa.',
    },
    {
        id: 'certificaciones', titulo: 'Certificaciones', etiquetaPaso: 'Opcional',
        porQue: 'Lo que has aprendido fuera del aula también cuenta, incluso si fue un solo curso.',
        consejo: 'Prioriza lo que se relaciona con lo que buscas. Copia el nombre tal como aparece en tu constancia y conserva tú el documento: SIGA solo guarda el nombre y, si quieres, un enlace.',
    },
    {
        id: 'logros', titulo: 'Logros', etiquetaPaso: 'Opcional',
        porQue: 'Reconocimientos y resultados que vale la pena destacar.',
        consejo: 'Describe qué hiciste y qué resultado tuvo. No inventes cifras: un hecho real y verificable pesa más que un número dudoso.',
    },
    {
        id: 'experiencia', titulo: 'Experiencia', etiquetaPaso: 'Opcional',
        porQue: 'No se limita a empleos formales. También cuenta cualquier experiencia donde hayas asumido responsabilidades, colaborado con otras personas o aportado valor.',
        consejo: 'Lo que más aporta es lo que hiciste, más que el nombre del lugar. Si formas parte de un grupo o centro, cuenta qué responsabilidades asumiste o cómo colaboraste.',
    },
    {
        id: 'revision', titulo: 'Revisión',
        porQue: 'Mira qué le falta a tu CV. El semáforo orienta; tú decides qué hacer.',
        consejo: '',
    },
];

// Verbos para describir el trabajo, de varias disciplinas: [infinitivo, presente (1.ª persona), pasado (1.ª persona)].
// El borrador usa el presente si el proyecto sigue en desarrollo y el pasado si ya terminó.
export const VERBOS_TRABAJO = [
    ['Desarrollar', 'Desarrollo', 'Desarrollé'], ['Diseñar', 'Diseño', 'Diseñé'], ['Analizar', 'Analizo', 'Analicé'],
    ['Investigar', 'Investigo', 'Investigué'], ['Construir', 'Construyo', 'Construí'], ['Implementar', 'Implemento', 'Implementé'],
    ['Modelar', 'Modelo', 'Modelé'], ['Elaborar', 'Elaboro', 'Elaboré'], ['Experimentar', 'Experimento', 'Experimenté'],
    ['Evaluar', 'Evalúo', 'Evalué'], ['Calcular', 'Calculo', 'Calculé'], ['Automatizar', 'Automatizo', 'Automaticé'],
    ['Organizar', 'Organizo', 'Organicé'], ['Coordinar', 'Coordino', 'Coordiné'], ['Gestionar', 'Gestiono', 'Gestioné'],
];

// Cinco categorías según DÓNDE nació el proyecto (no según su tema ni su tecnología): sirven para cualquier facultad.
export const CATEGORIAS_PROYECTO = [
    { id: 'curso', nombre: 'Proyecto de curso', texto: 'Lo hiciste dentro de una asignatura: trabajos finales, laboratorios, diseños, informes o maquetas.' },
    { id: 'inv', nombre: 'Investigación', texto: 'Estudios, experimentos, análisis, semilleros o trabajos de investigación.' },
    { id: 'propia', nombre: 'Iniciativa propia', texto: 'Algo que creaste por tu cuenta, fuera de una actividad académica: una aplicación, un diseño, un prototipo, un estudio.' },
    { id: 'centro', nombre: 'Centro u organización estudiantil', texto: 'Proyectos dentro de centros, capítulos o grupos estudiantiles.' },
    { id: 'ext', nombre: 'Para un negocio, empresa o comunidad', texto: 'Trabajos por encargo, colaboraciones y aportes concretos para otras personas u organizaciones, con o sin pago.' },
];
// Habilidades: ayudas añadidas para quien busca sus primeras prácticas.
export const DESDE_PROYECTOS = {
    titulo: 'Herramientas que anotaste en tus proyectos',
    ayuda: 'Toca una para añadirla a tus herramientas. Puedes ponerle nivel después.',
};
export const AYUDA_CONSERVAR = 'Conserva tú los certificados o constancias de lo que sabes: SIGA no guarda documentos, pero te servirán cuando una empresa los pida.';

export const MODALIDADES_PROYECTO = [{ id: 'solo', nombre: 'Solo' }, { id: 'equipo', nombre: 'En equipo' }];

// Ayuda para descubrir proyectos (paso Proyectos): sirve a quien siente que «no tiene nada que incluir».
export const AYUDA_PROYECTOS = {
    resumen: '¿No sabes qué proyecto incluir?',
    intro: 'Un proyecto no tiene que ser un sistema informático ni estar terminado. Según dónde nació, puede ser:',
    parcial: 'Un trabajo parcial también cuenta: un avance de un curso, un prototipo, un laboratorio o algo que construiste solo en parte. Lo importante es que puedas explicar qué hiciste tú.',
    preguntasTitulo: 'Para recordar, piensa en:',
    preguntas: [
        'Algún trabajo final, laboratorio o informe del que te sientas orgulloso.',
        'Algo que armaste por tu cuenta para resolver un problema tuyo o de alguien más.',
        'Un trabajo en equipo en el que tuviste una parte clara.',
        'Una ayuda concreta que diste a un negocio, familiar, colegio o comunidad.',
    ],
};
// Sugerencia para quien aún no tiene proyectos: Proyectos Prácticos es la parte 1 de la portada de Desarrollo profesional.
export const SUGERENCIA_PROYECTOS_PRACTICOS = {
    textoSin: 'Si todavía no tienes proyectos, en Proyectos Prácticos descubres qué construir con lo que aprendes en tus cursos.',
    textoCon: '¿Quieres tener más proyectos para mostrar? En Proyectos Prácticos descubres qué construir con lo que aprendes en tus cursos.',
    boton: 'Ir a Proyectos Prácticos →',
    // Lleva directo a la página de Proyectos Prácticos (antes apuntaba a la portada de Desarrollo profesional).
    enlace: 'proyectos-practicos.html',
};

// Tres grupos de herramientas, con escritura libre: las sugerencias solo orientan.
export const GRUPOS_HERRAMIENTAS = [
    { id: 'sw', nombre: 'Software y tecnologías', texto: 'Programas, aplicaciones, lenguajes de programación, plataformas y tecnologías especializadas.' },
    { id: 'eq', nombre: 'Equipos y materiales', texto: 'Instrumentos, dispositivos, herramientas físicas y materiales.' },
    { id: 'me', nombre: 'Métodos y técnicas', texto: 'Metodologías de investigación, procedimientos, técnicas de análisis y métodos de trabajo.' },
];

// ═══ REGLAS DE LOS EJEMPLOS (Logros, Certificaciones, Proyectos, Experiencia) ═══
// 1. Enseñan a comunicar, no qué trayectoria tener: ayudan a reconocer posibilidades que el estudiante quizá no había considerado.
// 2. Neutrales y variados: distintas facultades, escalas (pequeños, medianos, elaborados) y tipos de trabajo; no siempre cifras ni resultados espectaculares.
// 3. Son modelos de redacción: el estudiante cambia los datos por los suyos y no inventa resultados (cantidades, puestos, promedios, concursos).
// 4. Rotación determinista: cada tarjeta nueva toma el PRIMER ejemplo de la lista que no esté en uso (si todos lo están, el menos usado). Nunca se guardan en el CV.
// 5. Los ejemplos del campo no repiten los de las ayudas ("¿Cómo puedes redactarlo?"). Revisarlos con estudiantes o docentes de cada facultad.

// Ejemplos de la tarjeta de Proyectos: UNA sola lista para todas las carreras (no hay ejemplos por carrera).
// Son entregables y actividades que de verdad se hacen dentro de los cursos y de la vida universitaria en varias facultades, sin recursos especiales.
// Cada tarjeta nueva toma el primero que no esté en uso: por eso van primero los más universales y al final los que dependen de participar en una organización o evento.
// Solo orientan (placeholders): el estudiante escribe lo suyo, y los resultados no llevan cifras ni premios inventados. Revisarlos con estudiantes de distintas facultades.
export const EJEMPLOS_PROYECTO = {
    desc: 'Describe qué hiciste, cuál fue tu aporte y qué recursos usaste.',
    variantes: [
        { nombre: 'Informe técnico de laboratorio', objeto: 'un informe técnico de laboratorio', meta: 'documentar un experimento del curso y sus resultados', hizo: 'realizar las mediciones, procesar los datos y redactar el informe', hice: 'realicé las mediciones, procesé los datos y redacté el informe', resultado: 'el informe fue evaluado por el docente' },
        { nombre: 'Investigación bibliográfica sobre un tema del curso', objeto: 'una investigación bibliográfica sobre un tema del curso', meta: 'reunir y comparar lo que dicen distintas fuentes', hizo: 'buscar fuentes confiables, resumirlas y contrastarlas', hice: 'busqué fuentes confiables, las resumí y las contrasté', resultado: 'un documento con las conclusiones y las referencias' },
        { nombre: 'Análisis de los datos de un trabajo del curso', objeto: 'un análisis de los datos de un trabajo del curso', meta: 'responder una pregunta planteada en el trabajo', hizo: 'ordenar los datos, calcular indicadores y representar los resultados', hice: 'ordené los datos, calculé indicadores y representé los resultados', resultado: 'un informe con las conclusiones del análisis' },
        { nombre: 'Banco de ejercicios resueltos para un curso', objeto: 'un banco de ejercicios resueltos de un curso', meta: 'ayudar a estudiantes de ciclos inferiores a practicar', hizo: 'resolver los ejercicios, explicar los pasos y ordenarlos por tema', hice: 'resolví los ejercicios, expliqué los pasos y los ordené por tema', resultado: 'el material se compartió con compañeros de ciclos inferiores' },
        { nombre: 'Diseño de un sistema o elemento para un curso', objeto: 'el diseño de un sistema o elemento para un curso', meta: 'cumplir los requisitos planteados en el curso', hizo: 'realizar los cálculos y elaborar los planos o esquemas', hice: 'realicé los cálculos y elaboré los planos o esquemas', resultado: 'una memoria de cálculo con los planos o esquemas' },
        { nombre: 'Propuesta de mejora de un servicio de la universidad', objeto: 'un diagnóstico y una propuesta de mejora de un servicio de la universidad', meta: 'reducir las dificultades que enfrentan sus usuarios', hizo: 'observar el servicio, recoger información y plantear alternativas', hice: 'observé el servicio, recogí información y planteé alternativas', resultado: 'la propuesta se presentó al docente del curso' },
        { nombre: 'Hoja de cálculo para un trabajo o una actividad', objeto: 'una hoja de cálculo para organizar la información de una actividad', meta: 'ahorrar tiempo y evitar errores en los cálculos o registros', hizo: 'diseñar las tablas y programar las fórmulas', hice: 'diseñé las tablas y programé las fórmulas', resultado: 'el grupo la usó para llevar sus registros' },
        { nombre: 'Prototipo o maqueta para un curso', objeto: 'un prototipo o una maqueta', meta: 'mostrar cómo funcionaría o se vería una solución', hizo: 'elegir los materiales o componentes y construir el modelo', hice: 'elegí los materiales o componentes y construí el modelo', resultado: 'el modelo se presentó y fue evaluado en el curso' },
        { nombre: 'Comparación de alternativas para un problema', objeto: 'una comparación de alternativas para resolver un problema', meta: 'elegir la opción más adecuada según criterios definidos', hizo: 'definir los criterios, evaluar cada alternativa y justificar la elección', hice: 'definí los criterios, evalué cada alternativa y justifiqué la elección', resultado: 'un informe con la recomendación final' },
        { nombre: 'Simulación de un proceso o sistema', objeto: 'un modelo de simulación de un proceso o sistema', meta: 'analizar su comportamiento en distintos escenarios', hizo: 'plantear el modelo, ejecutar la simulación y comparar los resultados', hice: 'planteé el modelo, ejecuté la simulación y comparé los resultados', resultado: 'un informe con los resultados de cada escenario' },
        { nombre: 'Encuesta sobre un tema académico o universitario', objeto: 'una encuesta sobre un tema académico o universitario', meta: 'conocer la opinión de los estudiantes', hizo: 'elaborar el cuestionario, aplicarlo y analizar las respuestas', hice: 'elaboré el cuestionario, lo apliqué y analicé las respuestas', resultado: 'un informe con los resultados y gráficos' },
        { nombre: 'Organización de un webinar, conversatorio o sesión de asesoría para estudiantes', objeto: 'un webinar, un conversatorio o una sesión de asesoría para estudiantes', meta: 'ofrecer a los estudiantes un espacio para aprender o resolver dudas', hizo: 'coordinar con los invitados o ponentes, preparar la convocatoria y organizar la sesión', hice: 'coordiné con los invitados o ponentes, preparé la convocatoria y organicé la sesión', resultado: 'la actividad se realizó con participación de estudiantes' },
        { nombre: 'Participación en un concurso o feria académica', objeto: 'la participación en un concurso o feria académica', meta: 'presentar una propuesta ante un jurado o el público', hizo: 'preparar la propuesta y presentarla', hice: 'preparé la propuesta y la presenté', resultado: 'la propuesta fue presentada en el evento' },
    ],
};

export const EJEMPLO_PROYECTO = {
    nombre: 'Sistema de gestión de inventario',
    queHiciste: 'Desarrollé un sistema para registrar productos, controlar existencias y consultar movimientos de inventario.',
    herramientas: 'Python, SQLite y Git',
    evidencia: 'Permitió centralizar el registro de productos y reducir el trabajo manual de control.',
};

// ───────────── Certificaciones y formación complementaria (paso propio) ─────────────
export const TIPOS_CERTIFICACION = [
    { id: 'certificacion', nombre: 'Certificación', texto: 'Acreditación otorgada por una entidad que reconoce determinados conocimientos o competencias.' },
    { id: 'curso', nombre: 'Curso', texto: 'Actividad formativa sobre un tema específico, que puede entregar una constancia al completarse.' },
    { id: 'diplomado', nombre: 'Diplomado', texto: 'Programa de formación especializado que aborda un área con mayor profundidad.' },
    { id: 'programa', nombre: 'Programa', texto: 'Trayecto formativo estructurado, como un bootcamp, programa intensivo o ruta de aprendizaje.' },
];
export const CERTIFICACIONES = {
    // [nombre, quién lo dio]: un ejemplo distinto por tarjeta; mezclan curso, taller, programa y certificación.
    ejemplos: [
        ['Excel intermedio', 'Centro de capacitación'],
        ['Curso de inglés intermedio', 'Centro de idiomas'],
        ['Curso de primeros auxilios', 'Institución de salud o voluntariado'],
        ['Taller de seguridad en laboratorio', 'Facultad'],
        ['AutoCAD básico', 'Academia o instituto'],
        ['Taller de redacción académica', 'Universidad'],
        ['Programa de liderazgo estudiantil', 'Organización estudiantil'],
        ['Gestión del tiempo y productividad', 'Plataforma en línea'],
    ],
    intro: 'Cursos, talleres y certificaciones que has completado, dentro o fuera de la universidad. Deben ser actividades formativas finalizadas, no cursos de tu carrera que todavía estás llevando. Si todavía no tienes ninguna, puedes saltar este paso.',
    vacio: 'No necesitas acumular certificados. Una formación relacionada con lo que buscas puede aportar valor a tu CV.',
    descubrir: {
        resumen: '¿Has realizado alguna formación que podrías incluir?',
        intro: 'Quizá tienes más de lo que crees. Revisa si alguna de estas situaciones te suena:',
        items: [
            'Un curso o taller que hiciste en tu facultad, en un centro estudiantil o en extensión universitaria.',
            'Un curso de idiomas, aunque haya sido hace un tiempo.',
            'Un curso corto en línea, gratuito o de pago, que terminaste.',
            'Una capacitación en una herramienta que usas (Excel, Python, AutoCAD…).',
            'Un programa formativo de una empresa, una institución o un voluntariado (no cualquier actividad realizada allí).',
            'Una constancia de un curso, taller o capacitación que completaste.',
        ],
        cierre: 'Un buen CV no necesita muchos certificados. Basta con lo que de verdad hiciste y se relaciona con lo que buscas.',
    },
    cuales: {
        resumen: '¿Cuáles incluir?',
        items: [
            'Los que se relacionan con lo que buscas.',
            'No hace falta poner todo lo que hiciste.',
            'Si hiciste varios cursos cortos del mismo tema, agrúpalos en uno: «Excel: básico e intermedio».',
            'Un curso puede incluirse aunque no te hayan dado un certificado formal, siempre que lo hayas completado y puedas decir qué formación fue y quién la dio.',
            'Los cursos de tu malla curricular, incluidos los electivos, van en Formación, no aquí.',
        ],
        cierre: 'Para un primer CV, puedes comenzar con 3 a 5 elementos relevantes. Es preferible incluir pocos y relacionados con tu objetivo que llenar la sección con cursos que aportan poco.',
    },
    donde: {
        resumen: '¿Dónde encuentro los míos?',
        items: [
            'Correos electrónicos y cuentas de plataformas educativas.',
            'Centros de idiomas.',
            'Cursos de extensión universitaria.',
            'Talleres y actividades de centros estudiantiles.',
            'Plataformas de fabricantes de software y tecnología.',
            'Programas de capacitación y formación profesional.',
        ],
        cierre: 'No todo taller o actividad entrega un certificado, y eso no le quita valor. Pero esta sección es para formación que se pueda identificar con claridad.',
    },
    como: {
        resumen: '¿Cómo lo escribo?',
        texto: 'Nombre exacto, quién lo dio y el año. Copia el nombre tal como aparece en el certificado o la constancia: SIGA no lo cambia.',
        ejemplo: 'Fundamentos de bases de datos · Centro de extensión · 2025',
    },
    tipos: {
        resumen: '¿Qué es cada tipo?',
        cierre: 'Si no sabes qué tipo elegir, puedes dejarlo sin especificar. Lo importante es registrar el nombre real de la formación.',
    },
    conservar: 'Conserva tú los certificados y constancias: SIGA no guarda documentos, pero los necesitarás si una empresa los pide.',
    enlaceAyuda: 'Si hay un enlace donde se pueda verificar, añádelo. Es opcional.',
    enlacePrivacidad: 'No pegues enlaces que muestren tu DNI, dirección o teléfono.',
};

// ───────────── Experiencia (paso propio) ─────────────
// Verbos para describir lo hecho: [infinitivo, presente (1.ª persona), pasado (1.ª persona), ejemplo de lo que sigue al verbo].
// Son verbos neutros: no hay «Liderar» ni «Dirigir» a propósito. El borrador nunca convierte un verbo en otro más fuerte.
export const VERBOS_EXPERIENCIA = [
    ['Coordinar', 'Coordino', 'Coordiné', 'las tareas de un equipo de cinco personas'],
    ['Apoyar', 'Apoyo', 'Apoyé', 'a mis compañeros durante las prácticas'],
    ['Organizar', 'Organizo', 'Organicé', 'la lista de asistentes y los materiales'],
    ['Enseñar', 'Enseño', 'Enseñé', 'a compañeros de ciclos anteriores a resolver ejercicios'],
    ['Atender', 'Atiendo', 'Atendí', 'las consultas de los clientes y el registro de pedidos'],
    ['Colaborar', 'Colaboro', 'Colaboré', 'con el equipo en la preparación de los materiales'],
    ['Representar', 'Represento', 'Representé', 'a mi sección ante los docentes'],
    ['Investigar', 'Investigo', 'Investigué', 'el tema y reuní datos para el informe'],
];
export const MAX_VERBOS_EXPERIENCIA = 3;

export const EXPERIENCIA = {
    resumen: '¿Qué puede considerarse experiencia?',
    texto: 'No se limita a empleos formales ni a prácticas. Cuenta cualquier actividad donde hayas asumido responsabilidades, colaborado con otras personas o puesto tus conocimientos en práctica. Por ejemplo:',
    items: [
        'Ser delegado o representante de tu aula o sección.',
        'Dar tutorías o apoyar a compañeros en un curso.',
        'Participar como voluntario en una campaña o iniciativa.',
        'Ayudar en un negocio familiar o en un emprendimiento.',
        'Apoyar en un laboratorio, taller o grupo de investigación.',
        'Organizar o colaborar en un evento académico.',
        'Formar parte de centros de estudios, capítulos o grupos de tu facultad, destacando lo que hiciste allí.',
        'Realizar trabajos independientes o temporales.',
    ],
    cierre: 'Pertenecer a una organización no es experiencia por sí solo: lo valioso es lo que hiciste allí.',
    vacio: 'Todavía no agregaste ninguna experiencia. Si no tienes una que quieras registrar por ahora, puedes continuar con el siguiente paso.',
    // Un ejemplo distinto por tarjeta (ver REGLAS DE LOS EJEMPLOS). Son modelos de redacción: no se guardan.
    ejemplos: [
        { puesto: 'Delegado de aula', hizo: 'Representé a mi sección ante los docentes y organicé la comunicación del grupo.', org: 'Mi sección de la facultad', contexto: 'ser el nexo entre los compañeros y los docentes de la sección', resultado: 'los avisos llegaban a todos a tiempo' },
        { puesto: 'Tutor de un curso de ciclos iniciales', hizo: 'Resolví dudas y preparé ejercicios para compañeros de ciclos anteriores.', org: 'Tutorías de mi facultad', contexto: 'apoyar a compañeros de ciclos iniciales en un curso', resultado: 'varios compañeros resolvieron sus dudas antes de los exámenes' },
        { puesto: 'Voluntario en una campaña de apoyo', hizo: 'Ayudé a clasificar y entregar donaciones durante la campaña.', org: 'Organización de voluntariado', contexto: 'recolectar y repartir donaciones para familias de mi distrito', resultado: 'las donaciones se entregaron en la fecha prevista' },
        { puesto: 'Apoyo en el negocio familiar', hizo: 'Atendí a clientes y llevé el registro de ventas de cada semana.', org: 'Negocio familiar', contexto: 'ayudar en la atención y el control de ventas de un negocio de mi familia', resultado: 'el registro de ventas quedó al día cada semana' },
        { puesto: 'Asistente en un laboratorio o taller', hizo: 'Ordené el material y apoyé a mis compañeros durante las prácticas.', org: 'Laboratorio de mi facultad', contexto: 'mantener ordenado el material y apoyar durante las prácticas', resultado: 'las prácticas empezaban a tiempo y con el material completo' },
        { puesto: 'Organizador de un evento académico', hizo: 'Coordiné la lista de invitados y la logística del auditorio.', org: 'Jornada académica de mi facultad', contexto: 'preparar una jornada académica para estudiantes de la facultad', resultado: 'la jornada se realizó según lo programado' },
        { puesto: 'Actividad independiente', hizo: 'Realicé encargos pequeños para personas de mi entorno y los entregué en el plazo acordado.', org: 'Por cuenta propia', contexto: 'resolver encargos pequeños para personas de mi entorno', resultado: 'los encargos se entregaron en el plazo acordado' },
        { puesto: 'Integrante de un centro o capítulo estudiantil', hizo: 'Preparé materiales y participé en la organización de las reuniones.', org: 'Centro de estudios de mi facultad', contexto: 'colaborar en las actividades de un grupo estudiantil', resultado: 'las reuniones contaron con el material preparado' },
        { puesto: 'Trabajo temporal', hizo: 'Atendí caja y ordené el inventario durante una campaña de verano.', org: 'Tienda de mi distrito', contexto: 'reforzar la atención de una tienda durante una campaña de verano', resultado: 'el inventario quedó ordenado al terminar la campaña' },
        { puesto: 'Asistente de investigación', hizo: 'Recopilé datos y ayudé a organizar los resultados de un estudio.', org: 'Grupo de investigación de mi facultad', contexto: 'apoyar un estudio con la recopilación y el orden de datos', resultado: 'los datos quedaron listos para el análisis del equipo' },
    ],
};

// Oferta de ayuda para redactar (la web la ofrece; el estudiante no tiene que pedirla).
export const OFERTA_AYUDA = {
    describir: 'Te ayudamos a describirlo',
    redactar: 'Te ayudamos a redactarlo',
    sub: 'Responde unas preguntas y revisa un borrador que puedes editar.',
    rehacer: 'Rehacer con ayuda',
    cerrar: 'Cerrar',
    icono: '✍️',
    // El resultado de un asistente es un punto de partida, no un texto terminado: se dice con claridad y sin tono de error.
    borradorTitulo: 'Tu borrador inicial',
    borradorAviso: 'Hemos organizado tus respuestas en un primer texto. Revísalo y ajusta las frases para que se conecten, no repitan ideas y reflejen tu participación real. Puedes editarlo libremente.',
    borradorAvisoPerfil: 'Hemos organizado tus respuestas en un primer texto. Revísalo y ajusta las frases para que se conecten y no repitan ideas. Puedes editarlo libremente.',
    revisar: 'Revisar redacción',
};

// ───────────── Logros y reconocimientos (paso propio) ─────────────
// Ayuda «¿No sabes dónde incluir algo?»: la misma en Proyectos y en Logros, para que nunca digan cosas distintas.
export const DONDE_INCLUIR = {
    resumen: '¿No sabes dónde incluir algo?',
    items: [
        ['Proyectos', 'lo que hiciste o desarrollaste.'],
        ['Logros', 'lo que conseguiste o el impacto que generaste.'],
        ['Experiencia', 'las responsabilidades y funciones que desempeñaste, aunque hayan sido temporales.'],
    ],
    cierre: 'Una misma experiencia puede dar información a más de una sección, pero no repitas la misma descripción.',
};

export const LOGROS = {
    vacio: 'Todavía no agregaste ningún logro. Si algo de las ayudas te suena, empieza por ahí.',
    // Un ejemplo distinto por tarjeta (ver REGLAS DE LOS EJEMPLOS). Son modelos de redacción: no se guardan.
    ejemplos: [
        'Coordiné la distribución de tareas de un equipo de cinco estudiantes para completar un trabajo académico dentro del plazo establecido.',
        'Obtuve el primer puesto en un concurso interno de mi facultad.',
        'Participé en una campaña de reciclaje de mi facultad que logró recolectar una cantidad importante de papel.',
        'Completé un curso de verano con la nota más alta de mi grupo.',
        'Redacté el manual de uso de un equipo de laboratorio, que hoy consultan los estudiantes del curso.',
        'Integré un equipo finalista en un concurso de proyectos universitarios.',
        'Mantuve un promedio ponderado superior a 15 durante tres ciclos consecutivos.',
        'Fui elegido para representar a mi sección en una reunión con las autoridades de la facultad.',
    ],
    reconocer: {
        resumen: '¿Qué puede considerarse un logro?',
        texto: 'No necesitas haber ganado un concurso ni recibido un premio. También cuentan lo que organizaste, las responsabilidades que asumiste, las personas a las que ayudaste y los resultados que conseguiste. Piensa si alguna vez has:',
        items: [
            'Obtenido un reconocimiento académico o una distinción.',
            'Asumido un cargo de representación o liderazgo.',
            'Organizado una actividad, evento o iniciativa.',
            'Presentado un proyecto, investigación o ponencia.',
            'Creado algo que otras personas llegaron a utilizar.',
            'Ayudado a otros estudiantes mediante asesorías o tutorías.',
        ],
    },
    descubrir: {
        resumen: '¿No sabes qué resultado destacar?',
        texto: 'Una experiencia se vuelve logro cuando identificas qué conseguiste con ella. Al añadir un logro, debajo de su campo verás pistas cortas para encontrarlo. No necesitas responderlas todas.',
    },
    pistas: {
        titulo: 'Pistas para destacar el resultado',
        items: ['¿Qué conseguiste?', '¿A quiénes ayudaste?', '¿Qué responsabilidad asumiste?', '¿Qué mejoró o llegó a realizarse?', '¿Te reconocieron o te seleccionaron?'],
    },
    // Asistente «Te ayudamos a redactarlo»: tipo (opcional, solo vista) → verbo + complemento → borrador editable.
    // Cada tipo: verbos [forma], ejemplo del complemento, y una segunda parte opcional con conector fijo (sin género ni número).
    asistente: {
        pregTipo: '¿Qué tipo de logro es?',
        ayudaTipo: 'Elige el que más se parezca; si ninguno encaja, sáltate esta pregunta.',
        pregHice: '¿Qué hiciste o conseguiste?',
        ayudaHice: 'Elige el verbo y completa la frase con tus palabras, sin repetirlo.',
        pregAlcance: '¿Quieres añadir un detalle?',
        ayudaAlcance: 'Dónde, con quién, durante cuánto tiempo o a quién benefició. Si no lo tienes claro, déjalo vacío.',
        cierre: 'No todos los logros necesitan cifras. Si no conoces una cantidad exacta, no la inventes. Los ejemplos son modelos de redacción: sustituye los datos por los tuyos.',
        tipos: [
            { nombre: 'Reconocimiento', verbos: ['Obtuve', 'Recibí', 'Gané'], a: 'una beca por rendimiento académico', conector: 'de parte de', b: 'la universidad' },
            { nombre: 'Liderazgo', verbos: ['Asumí', 'Ejercí'], a: 'la coordinación de un grupo de estudio', conector: 'durante', b: 'un ciclo académico' },
            { nombre: 'Organización', verbos: ['Organicé', 'Coordiné', 'Colaboré en la organización de'], a: 'una jornada académica', conector: 'con', b: 'la participación de estudiantes de mi facultad' },
            { nombre: 'Impacto', verbos: ['Elaboré', 'Creé', 'Diseñé', 'Desarrollé'], a: 'una guía de estudio', conector: 'que', b: 'otros compañeros de mi sección utilizaron' },
            { nombre: 'Presentación académica', verbos: ['Presenté', 'Expuse'], a: 'los resultados de un trabajo de laboratorio', conector: 'en', b: 'una exposición del curso' },
        ],
    },
    donde: DONDE_INCLUIR,
    respaldo: {
        etiqueta: 'Con qué lo respaldas',
        pista: 'Puedes añadir un dato o referencia para dar más contexto y credibilidad a tu logro.',
        placeholder: 'Una cantidad, un puesto obtenido, el nombre del evento o un enlace',
        privacidad: 'Si pones un enlace, que no muestre tu DNI, dirección ni teléfono.',
    },
};

// ───────────── Perfil profesional (paso propio) ─────────────
// Los ejemplos son modelos de redacción de distintas áreas (ver REGLAS DE LOS EJEMPLOS); no se guardan y no se atribuyen al estudiante.
// Guardado visible: el sistema guarda solo; estos textos se lo hacen saber al alumno y cierran cada tarjeta.
export const GUARDADO = {
    reposo: 'Se guarda automáticamente',
    guardando: 'Guardando…',
    guardado: '✓ Guardado',
    nota: 'Todo lo que escribes se guarda solo. Este botón registra el elemento en tu lista y cierra la tarjeta.',
    proyecto: { boton: 'Registrar proyecto', ok: 'Proyecto registrado en tu lista de proyectos.', falta: 'Escribe el nombre del proyecto para poder registrarlo.' },
    experiencia: { boton: 'Registrar experiencia', ok: 'Experiencia registrada en tu lista de experiencias.', falta: 'Escribe el puesto o la actividad para poder registrarla.' },
    logro: { boton: 'Registrar logro', ok: 'Logro registrado en tu lista de logros.', falta: 'Describe tu logro para poder registrarlo.' },
};

// Ayuda permanente bajo «Desde» y «Hasta».
export const PERIODO = {
    ayuda: 'Escribe el mes y el año (marzo de 2024) o solo el año (2024). Si escribes 03/2024, lo dejamos como «marzo de 2024».',
    sinFechas: 'Sin fechas, tu CV no muestra periodo.',
};

// Vista previa dentro de la tarjeta: el mismo texto que saldrá en el CV, siempre al día.
export const PREVIA = {
    titulo: 'Así se verá en tu CV',
    vivo: 'Se actualiza mientras completas',
    proyecto: { vacio: 'Aquí aparecerá tu proyecto a medida que lo completes.', nota: 'Las herramientas y los métodos salen en la primera línea. No hace falta repetirlos en la descripción.' },
    experiencia: { vacio: 'Aquí aparecerá tu experiencia a medida que la completes.', nota: 'Lo que escribas en «¿Qué hiciste?» aparece debajo del puesto.' },
};

// Campo plegable «Resultado o evidencia» del proyecto (se pliega igual que los grupos de herramientas).
export const EVIDENCIA = {
    resumen: 'Resultado o evidencia',
    cuenta: ' · completado',
    texto: 'Lo que respalda tu proyecto: un repositorio, una presentación, una demostración, un documento o un resultado.',
    placeholder: 'Un repositorio, una presentación, una demostración, un documento o un resultado',
};

export const PERFIL = {
    bienvenida: 'No necesitas experiencia para tener un perfil profesional',
    bienvenidaTexto: 'Tu formación, tus conocimientos y tus intereses también cuentan.',
    etiqueta: 'Tu presentación en pocas líneas',
    placeholder: 'Cuenta qué estudias, qué quieres destacar y qué te interesa. Dos o tres frases bastan.',
    asistente: {
        pregEstudia: '¿Qué estudias?',
        ayudaEstudia: 'Lo tomamos de tu paso Formación. Cámbialo si quieres.',
        placeEstudia: 'Ej. tu carrera y tu universidad',
        pregDestacar: '¿Qué conocimientos, herramientas o experiencias quieres destacar?',
        ayudaDestacar: 'Puedes elegir hasta 3 elementos de tus proyectos y habilidades. Solo utilizaremos sus nombres.',
        ayudaLibre: 'O escribe otros, separados por comas.',
        avisoMax: 'Elige hasta 3: con más, la frase se vuelve una lista.',
        pregBusca: '¿Qué te interesa o qué buscas?',
        ayudaBusca: 'Escribe tu propia frase, con tu verbo: lo que quieres aprender, a qué área te orientas o qué tipo de oportunidad buscas.',
    },
    ejemplosDestacar: ['Excel', 'AutoCAD', 'Python', 'Estadística', 'Gestión de proyectos', 'Diseño estructural', 'Investigación', 'Organización de actividades', 'Trabajo en equipo', 'Participación en laboratorio'],
    ejemplosBusca: [
        'Busco una práctica preprofesional en el área de estructuras',
        'Me interesa el análisis de datos aplicado a la gestión empresarial',
        'Quiero aprender más sobre gestión y supervisión de obras',
        'Me interesa participar en proyectos de investigación ambiental',
    ],
    genericas: ['proactivo', 'proactiva', 'responsable', 'dinámico', 'dinámica', 'apasionado', 'apasionada', 'comprometido', 'comprometida'],
    avisoGenerica: 'Si usas palabras como «proactivo» o «responsable», pregúntate qué hiciste que lo demuestre.',
    maxCaracteres: 450,
    avisoLargo: 'Para un primer CV suelen bastar de tres a cinco líneas. Si puedes, acórtalo un poco.',
};

export const TIPOS_EXPERIENCIA = [
    'Voluntariados', 'Tutorías o asesorías', 'Organizaciones estudiantiles (IEEE, ACIA, LeadUNI…)', 'Delegado de aula o representación',
    'Organización de eventos', 'Freelance o actividades independientes', 'Apoyo en negocios familiares', 'Trabajos temporales',
];

// Cuatro categorías de habilidades. Las dos primeras admiten un nivel OPCIONAL; idiomas lleva nivel general (y detalle opcional); las personales no llevan nivel.
export const HABILIDADES = {
    tecnica: { titulo: 'Conocimientos técnicos', ayuda: 'Lo que sabes hacer y aplicar. Escribe lo tuyo o elige de la lista. Nivel de dominio opcional.' },
    herramienta: { titulo: 'Herramientas y tecnologías', ayuda: 'Programas, aplicaciones, equipos y recursos que sabes utilizar. Aquí van las que sabes usar, no solo las de un proyecto concreto. Nivel de dominio opcional.' },
    idioma: { titulo: 'Idiomas', ayuda: 'Indica tu nivel general y, si lo deseas, detalla tus niveles de comprensión auditiva, comprensión lectora, expresión oral y expresión escrita.' },
    personal: { titulo: 'Habilidades personales', ayuda: 'Selecciona hasta 5 que realmente te representen. Piensa en situaciones en las que las hayas demostrado: trabajos grupales, proyectos, actividades universitarias, voluntariado u otras experiencias. Por ejemplo, coordinar un equipo puede reflejar liderazgo.' },
};
// Habilidades personales: ideas para elegir (hasta MAX_PERSONALES). Son de uso general; cada una lleva una explicación corta que se ve en la lista.
// El CV solo guarda el nombre. El orden mezcla temas para que las 6 primeras ideas sean variadas.
export const DESCRIPCION_PERSONAL = {
    'Trabajo en equipo': 'Colaborar con otros para lograr un objetivo común.',
    'Gestión del tiempo': 'Priorizar tareas y cumplir plazos.',
    'Comunicación asertiva': 'Expresar tus ideas con claridad y respeto.',
    'Resolución de problemas': 'Encontrar soluciones cuando algo no sale como esperabas.',
    'Adaptabilidad': 'Ajustar tus planes ante cambios inesperados sin perder el rumbo.',
    'Pensamiento crítico': 'Analizar la información antes de aceptarla o de decidir.',
    'Responsabilidad': 'Cumplir tus compromisos y asumir sus consecuencias.',
    'Liderazgo': 'Guiar y motivar a un grupo hacia un objetivo.',
    'Escucha activa': 'Prestar atención real para entender a los demás.',
    'Iniciativa': 'Actuar y proponer mejoras sin esperar a que te lo pidan.',
    'Creatividad': 'Proponer ideas nuevas o formas distintas de hacer las cosas.',
    'Empatía': 'Ponerte en el lugar de otra persona y comprender sus emociones.',
    'Organización': 'Ordenar tu trabajo, tus materiales y tus tareas.',
    'Aprendizaje continuo': 'Seguir aprendiendo por tu cuenta y mejorar con la práctica.',
    'Resolución de conflictos': 'Mediar en desacuerdos y buscar acuerdos.',
    'Perseverancia': 'Seguir adelante aunque el trabajo sea largo o difícil.',
    'Autonomía': 'Trabajar por tu cuenta sin necesitar supervisión constante.',
    'Atención al detalle': 'Revisar tu trabajo y detectar errores pequeños.',
    'Toma de decisiones': 'Elegir una opción con la información que tienes.',
    'Resiliencia': 'Recuperarte de un error o un tropiezo y volver a intentarlo.',
    'Expresión oral': 'Explicar tus ideas con claridad cuando hablas ante otros.',
    'Curiosidad': 'Preguntar, investigar y querer entender cómo funcionan las cosas.',
    'Compromiso': 'Involucrarte de verdad con lo que haces y con tu equipo.',
    'Manejo del estrés': 'Mantener la calma y rendir bien bajo presión.',
    'Redacción clara': 'Escribir de forma ordenada y fácil de entender.',
    'Ética profesional': 'Actuar con honestidad y respeto en tu trabajo.',
    'Disciplina': 'Mantener constancia en tus hábitos y tareas.',
    'Pensamiento analítico': 'Dividir un problema en partes para entenderlo mejor.',
    'Negociación': 'Llegar a acuerdos que convengan a las partes.',
    'Puntualidad': 'Llegar y entregar a tiempo.',
    'Orientación a resultados': 'Enfocarte en terminar lo que se propone y en que funcione.',
    'Apertura a la retroalimentación': 'Recibir comentarios y usarlos para mejorar.',
    'Capacidad de síntesis': 'Resumir lo importante sin perder el sentido.',
    'Responsabilidad social': 'Tener en cuenta cómo tu trabajo afecta a las personas y al entorno.',
};
export const HABILIDADES_PERSONALES = Object.keys(DESCRIPCION_PERSONAL);
export const MAX_PERSONALES = 5;
export const DETALLE_IDIOMA = [   // [clave guardada, etiqueta del formulario, cómo se escribe en el CV]
    ['au', 'Comprensión auditiva', 'comprensión auditiva'], ['le', 'Comprensión lectora', 'lectura'],
    ['or', 'Expresión oral', 'expresión oral'], ['es', 'Expresión escrita', 'expresión escrita'],
];
export const AYUDA_QUE_INCLUIR = 'Piensa en los conocimientos que has adquirido en tus cursos, proyectos, investigaciones, actividades o experiencias. Incluye aquello que sabes aplicar y que puede aportar valor a tu perfil profesional. Cuentan los conocimientos de la universidad, no solo los de cursos externos o certificaciones, siempre que seas honesto con tu nivel.';
export const AYUDA_NIVELES = 'Básico: conozco los fundamentos. Intermedio: lo he aplicado en trabajos o proyectos. Avanzado: lo uso con soltura en situaciones complejas. Es tu propia valoración y puedes dejarlo vacío.';
export const AVISO_IDIOMAS = 'Niveles declarados por ti, no una certificación oficial.';
// Ideas para elegir en Habilidades y en las herramientas de cada proyecto. UN SOLO catálogo para todos: no depende de la carrera.
// Mezclan varias facultades y escalas; el alumno puede escribir lo que quiera (son solo ideas). Se muestran 6 a la vez (las primeras que no haya elegido)
// y la lista completa, en orden alfabético, se abre desde el propio campo. Revisarlas con estudiantes o docentes de otras facultades antes de ampliarlas.
const intercalar = (a, b, cada = 3) => { const s = []; let j = 0; a.forEach((x, i) => { s.push(x); if ((i + 1) % cada === 0 && j < b.length) s.push(b[j++]); }); while (j < b.length) s.push(b[j++]); return s; };
const IDEAS_SW = ['Excel', 'AutoCAD', 'Python', 'Canva', 'SolidWorks', 'Power BI', 'MATLAB', 'Word', 'PowerPoint', 'Google Workspace', 'SQL', 'Git', 'Revit', 'SPSS', 'Photoshop',
    'Notion', 'Trello', 'Minitab', 'LabVIEW', 'Primavera P6', 'ArcGIS', 'Figma', 'Visio', 'SAP2000', 'ETABS', 'Arena', 'ProModel', 'R', 'JavaScript', 'Java', 'ANSYS',
    'Aspen HYSYS', 'SketchUp', 'MS Project', 'Tableau', 'Google Colab', 'Overleaf', 'Lumion'];
const IDEAS_EQ = ['Multímetro', 'Impresora 3D', 'Estación total', 'Microscopio', 'Cámara fotográfica', 'Arduino', 'Raspberry Pi', 'Osciloscopio', 'Balanza analítica', 'Nivel óptico',
    'Cortadora láser', 'Maqueta en cartón pluma', 'Dron', 'Torno', 'Fresadora', 'Soldadora', 'Protoboard', 'Sensores', 'Cinta métrica', 'Probetas y pipetas',
    'Equipo de protección personal', 'Vernier', 'Mufla', 'Tableta gráfica', 'Proyector'];
const IDEAS_ME = ['Encuestas', 'Entrevistas', 'Revisión bibliográfica', 'Observación en campo', 'Estudio de casos', 'Prototipado', 'Ensayos de laboratorio', 'Análisis estadístico',
    'Scrum', 'Diseño de experimentos', 'Diagrama de flujo', 'Diagrama de Pareto', 'Simulación', 'Análisis FODA', 'Trabajo colaborativo', 'Modelado matemático', 'Muestreo',
    'Benchmarking', 'Lluvia de ideas', 'Mapa de procesos', 'Cálculo de costos', 'Metodología Lean', 'Design Thinking', 'Análisis de datos', 'Gestión de proyectos',
    'Pruebas con usuarios', 'Levantamiento topográfico'];
const IDEAS_TEC = ['Análisis de datos', 'Investigación', 'Planificación', 'Programación', 'Dibujo técnico', 'Modelado 3D', 'Estadística', 'Gestión de proyectos', 'Presupuestos',
    'Análisis estructural', 'Topografía', 'Análisis químico', 'Control de calidad', 'Optimización', 'Simulación de procesos', 'Bases de datos', 'Diseño de planos',
    'Redacción técnica', 'Mecánica de materiales', 'Circuitos eléctricos', 'Termodinámica', 'Seguridad industrial', 'Análisis financiero', 'Gestión de inventarios',
    'Mediciones y calibración', 'Experimentación', 'Investigación de operaciones', 'Diseño de producto', 'Contabilidad de costos', 'Cálculo numérico'];
export const CATALOGO = { per: null, sw: IDEAS_SW, eq: IDEAS_EQ, me: IDEAS_ME, tec: IDEAS_TEC, her: intercalar(IDEAS_SW, IDEAS_EQ) };
export const IDEAS = {
    titulo: 'Ideas:',
    placeholder: 'Escribe o elige de la lista',
    verTodas: 'Ver todas las ideas',
    llenas: 'Quita una para agregar otra',
};
CATALOGO.per = HABILIDADES_PERSONALES;

// Formación: ejemplos neutros (no dependen de la carrera). Los cursos rotan entre facultades y solo se ven como ejemplo, nunca se guardan.
export const FORMACION = {
    carrera: 'Nombre de tu carrera',
    ayudaPeriodo: 'Basta con el año. Si sigues estudiando, pon el año en que esperas terminar (saldrá «previsto»); si no lo sabes, déjalo vacío y saldrá «actualidad». Marca «Ya egresé» solo si ya terminaste tus cursos.',
    cursos: ['Estadística, Programación, Gestión de proyectos', 'Mecánica de materiales, Dibujo técnico, Física', 'Costos, Contabilidad, Investigación de operaciones',
        'Química orgánica, Laboratorio, Estadística', 'Diseño de planos, Topografía, Presupuestos', 'Circuitos eléctricos, Control, Matemática'],
    detallesTitulo: 'Detalles que suman',
    detallesSub: 'Todos son opcionales. Lo que dejes vacío no aparece en tu CV.',
    promedioAyuda: 'Usa tu promedio ponderado acumulado; si ya egresaste, el final. Inclúyelo solo si te favorece.',
    tercioAyuda: 'Saldrá como «Tercio superior» en tu CV.',
    // Notas cortas de cada ficha de detalle (nota = siempre visible; ayuda = al abrirla).
    fichas: {
        promedio: { nota: 'Ponderado acumulado hasta tu último periodo cerrado.', notaEgresado: 'Tu promedio ponderado final.', ayuda: 'Indica el periodo al que corresponde.', ph: 'Tu promedio ponderado', phPeriodo: 'Último periodo cerrado' },
        tercio: { nota: 'Solo si tienes constancia de orden de mérito.', ayuda: 'Indica hasta qué periodo: tu último ciclo cerrado o, si ya egresaste, al egresar. Debe coincidir con tu constancia.', ayudaEgresado: 'Saldrá como «Tercio superior (al egresar)». Debe coincidir con tu constancia.', phPeriodo: 'Último periodo cerrado' },
        beca: { nota: 'Solo lo que puedas respaldar con un documento.', ayuda: 'Máximo 2.', ph: 'Nombre de la beca', phIntercambio: 'Universidad y país', otra: '+ Añadir otra', tipos: { beca: 'Beca', intercambio: 'Intercambio' } },
        tesis: { nota: 'Indica si está en desarrollo o sustentada.', ayuda: 'Si aún no tienes tema, déjalo vacío.', ph: 'Título de tu tesis o proyecto de grado', estados: { desarrollo: 'En desarrollo', sustentada: 'Sustentada' } },
        cursos: { nota: '3 o 4 que puedas explicar y sean relevantes para el puesto.', ayuda: 'Sepáralos con comas. Si tienes experiencia profesional, puedes dejarlo vacío.', aviso: 'Con 3 o 4 cursos se lee mejor.' },
    },
    deTuPerfil: 'de tu perfil',
    siguienteDatos: 'Continuar con Formación académica →',
    volverDatos: '← Volver a Datos básicos',
    cursosConsejo: 'Incluye un curso cuando lo que aprendiste sea relevante para el puesto y puedas explicarlo o mostrar algo que hiciste con eso. No basta con haberlo aprobado.',
    queCursos: '¿Qué cursos incluir?',
    queCursosTexto: 'No importa si lo aprendiste en clase, por tu cuenta, haciendo proyectos o después de desaprobarlo: el origen no le quita valor a lo que sabes. Lo que cuenta es lo que dominas hoy, si es relevante para el puesto y si puedes respaldarlo. Si lo que sabes no corresponde a ningún curso de tu malla, agrégalo en Habilidades, Proyectos o Certificaciones.',
    sugerido: 'Sugerido para tu CV actual',
    notaPantalla: 'Solo en pantalla · no sale en tu CV',
    vistaCv: 'Así sale en tu CV',
    vistaAts: 'Así lo lee un programa (ATS)',
};
export const NIVELES = ['Básico', 'Intermedio', 'Avanzado'];

// ───────────── semáforo ─────────────
export const LEYENDA = [
    { estado: 'rojo', nombre: 'Rojo', texto: 'Falta información importante' },
    { estado: 'ambar', nombre: 'Ámbar', texto: 'Hay información, pero faltan campos de respaldo' },
    { estado: 'verde', nombre: 'Verde', texto: 'Los campos requeridos están completos' },
    { estado: 'gris', nombre: 'Gris', texto: 'Información opcional' },
];

export const AVISO_SEMAFORO_TITULO = 'Sobre la evaluación de tu CV';
export const AVISO_SEMAFORO =
    'El semáforo utiliza reglas automáticas fijas para comprobar que hayas completado los campos y proporcionado información de respaldo. ' +
    'No verifica si tus logros o evidencias son reales, no evalúa la calidad de tu redacción ni determina tu preparación profesional ' +
    'ni garantiza que una empresa te seleccione.';
export const NOTA_DESCARGA = 'Puedes descargar tu CV aunque queden pasos en ámbar o rojo: el semáforo orienta, tú decides.';

// ───────────── impresión ─────────────
export const AYUDA_PDF_TITULO = '¿Cómo guardar mi CV en PDF?';
export const AYUDA_PDF_INTRO = 'La ventana de impresión cambia un poco según el navegador. En general:';
export const AYUDA_PDF_PASOS = [
    'Pulsa «Imprimir o guardar PDF».',
    'En «Destino», elige «Guardar como PDF».',
    'Selecciona papel A4.',
    'Si aparece la opción «Encabezados y pies de página», desactívala (suele estar en «Más ajustes»).',
    'Guarda el documento.',
];
export const SEMAFORO_TITULO = '¿Cómo funciona el semáforo?';
export const PAGINAS_TITULO = '¿Cuántas páginas debe tener mi CV?';
export const CONSEJO_PORTAFOLIO = '💡 Consejo: Si tienes proyectos, investigaciones o trabajos destacados, puedes complementarlos con un portafolio web.';
export const CAMBIAR_A_PROFESIONAL = 'Cambiar a Profesional';
export const AVISO_NO_CABE = 'Este diseño está pensado para una sola página y tu contenido supera ese espacio. Puedes elegir el diseño Profesional para continuar con un formato que admite más contenido.';
export const resumenSemaforo = (r) => {
    const n = (k, color) => (r[k] ? `${r[k]} ${r[k] === 1 ? 'sección' : 'secciones'} en ${color}` : '');
    const partes = [n('verde', 'verde'), n('ambar', 'ámbar'), n('rojo', 'rojo')].filter(Boolean);
    if (!partes.length) return '';
    const ult = partes.pop();
    return 'Resumen: ' + (partes.length ? partes.join(', ') + ' y ' + ult : ult) + '.';
};

// ───────────── avisos ─────────────
export const AVISO_CONFLICTO = 'Este dato se cambió desde otro dispositivo al mismo tiempo. Mostramos la versión más reciente.';
export const AVISO_ERROR_GUARDADO = 'No se pudo guardar tu último cambio. Seguimos intentando.';

// ───────────── hub ─────────────
export const PARTES_HUB = [
    {
        id: 'proyectos', etiqueta: 'Crea experiencia', titulo: 'Proyectos Prácticos', subtitulo: 'Aprendizaje aplicado y generación de proyectos',
        texto: 'Descubre qué puedes construir con lo que aprendes en tus cursos, aunque aún no tengas experiencia que mostrar.',
        disponible: true, enlace: 'proyectos-practicos.html', boton: 'Explorar ideas →',
    },
    {
        id: 'cv', etiqueta: 'Impulsa tu perfil', titulo: 'CV Profesional', subtitulo: 'Presentación profesional',
        texto: 'Reconoce tus fortalezas, organiza tus experiencias y presenta tus capacidades de forma profesional.',
        disponible: true, enlace: 'cv-profesional.html',
    },
    {
        id: 'entrevista', etiqueta: 'Demuestra tu potencial', titulo: 'Prepárate para tu Entrevista', subtitulo: 'Preparación y comunicación profesional',
        texto: 'Aprende a explicar lo que has hecho, responder preguntas y desenvolverte en una entrevista.',
        disponible: true, enlace: 'entrevista.html', boton: 'Prepararme →',
    },
];
export const NOTA_PRIVACIDAD = 'Lo que escribes aquí es privado: solo tú lo ves. Nada se publica.';

// Mensajes de avance de cada paso del constructor del CV (cv-profesional.js). Solo texto: ninguna regla depende de ellos.
export const ETAPAS = {
    datos: 'Empiezas por lo más fácil: tus datos de contacto',
    formacion: 'Ya tienes lo básico: ahora cuenta dónde estudias',
    proyectos: 'Aquí está lo que más pesa: lo que ya has construido',
    habilidades: 'Lo que sabes hacer, con las palabras que buscan las empresas',
    certificaciones: 'Lo que aprendiste fuera del aula también cuenta',
    logros: 'Lo que te distingue: lo que conseguiste',
    experiencia: 'También cuenta lo que no fue un empleo formal',
    perfil: 'Te presentas con tus propias palabras',
    revision: 'Último paso: revisa tu perfil y descárgalo',
};
// Se muestran SOLO cuando el semáforo de ese paso está en verde (así lo que dicen es cierto).
export const COMPLETADO = {
    datos: 'Datos básicos completados · Información suficiente para contactarte',
    formacion: 'Formación registrada · Tu CV ya muestra dónde estudias',
    proyectos: 'Proyectos completos · Tu CV ya muestra lo que sabes hacer',
    habilidades: 'Habilidades registradas · Tu CV ya muestra lo que sabes usar',
    certificaciones: 'Formación complementaria registrada · Tu CV ya muestra lo que estudiaste además de tu carrera',
    logros: 'Logro registrado · Es lo que te distingue',
};

// Consejo sobre la extensión del CV: se muestra solo en el paso de Revisión.
export const CONSEJO_PROFESIONAL = 'Para estudiantes y recién egresados, una página suele ser suficiente para mostrar la formación académica, los proyectos, las habilidades y los logros más importantes. Un CV no destaca por tener más páginas, sino por presentar la información más relevante de forma clara y concisa. Si tienes más experiencia o contenido relevante, puedes pasar de una página, siempre que cada sección aporte valor. Antes que añadir información por llenar espacio, prioriza aquello que mejor represente tu perfil profesional.';

// Aviso suave bajo la descripción de un proyecto o una experiencia cuando empieza con un sustantivo («Proyecto de…», «Participación en…»).
// Solo orienta: se descarta con un clic, no impide guardar y el sistema nunca cambia el texto del estudiante.
export const PISTA_VERBO = {
    texto: 'Una descripción suele quedar más clara si empieza con lo que hiciste, por ejemplo «Elaboré…», «Analicé…» u «Organicé…». Puedes revisarla o dejarla como está.',
    boton: 'Entendido',
};
