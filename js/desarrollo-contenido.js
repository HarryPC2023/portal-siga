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
        consejo: 'Puedes poner LinkedIn, GitHub, ambos o ninguno. No pongas DNI ni dirección exacta. La foto es opcional: se sube en Versión Final y solo se guarda en este dispositivo; si no la subes, tu CV sale sin ella.',
    },
    {
        id: 'formacion', titulo: 'Formación académica',
        porQue: 'Este CV es tuyo: lo que escribas aquí no modifica tu perfil de SIGA.',
        consejo: 'Cuenta dónde estudias y suma solo los detalles que te favorezcan: todos son opcionales. Cada persona elige los suyos, sea cual sea su trayectoria.',
    },
    {
        id: 'proyectos', titulo: 'Proyectos', etiquetaPaso: 'Recomendado',
        porQue: 'Aquí muestras lo que sabes hacer con trabajos concretos, vengan de un curso, de un proyecto personal o de un empleo.',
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
        id: 'experiencia', titulo: 'Experiencia', etiquetaPaso: 'Opcional',
        porQue: 'No se limita a empleos formales. También cuenta cualquier experiencia donde hayas asumido responsabilidades, colaborado con otras personas o aportado valor.',
        consejo: 'Lo que más aporta es lo que hiciste, más que el nombre del lugar. Si formas parte de un grupo o centro, cuenta qué responsabilidades asumiste o cómo colaboraste.',
    },
    {
        id: 'revision', titulo: 'Revisión',
        porQue: 'Mira qué información falta en tu CV y algunos detalles que SIGA puede comprobar.',
        consejo: '',
    },
];

// ═══ REGLAS DE LOS EJEMPLOS (Certificaciones, Proyectos, Experiencia) ═══
// 1. Enseñan a comunicar, no qué trayectoria tener: ayudan a reconocer posibilidades que el estudiante quizá no había considerado.
// 2. Neutrales y variados: distintas facultades, escalas (pequeños, medianos, elaborados) y tipos de trabajo; no siempre cifras ni resultados espectaculares.
// 3. Son modelos de redacción: el estudiante cambia los datos por los suyos y no inventa resultados (cantidades, puestos, promedios, concursos).
// 4. Rotación determinista: cada tarjeta nueva toma el PRIMER ejemplo de la lista que no esté en uso (si todos lo están, el menos usado). Nunca se guardan en el CV.
// 5. Los ejemplos del campo no repiten los de las ayudas ("¿Cómo puedes redactarlo?"). Revisarlos con estudiantes o docentes de cada facultad.

// ───────────── Experiencia (paso propio) ─────────────

// ───────────── Ayuda compartida «¿No sabes dónde incluir algo?» ─────────────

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
    avisoLargo: 'En un CV suelen bastar de tres a cinco líneas. Si puedes, acórtalo un poco.',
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
export const AVISO_IDIOMAS = 'Niveles declarados por ti, no una certificación oficial.';
// Ideas para elegir en Habilidades y en las herramientas de cada proyecto. UN SOLO catálogo para todos: no depende de la carrera.
// Mezclan varias facultades y escalas; el alumno puede escribir lo que quiera (son solo ideas). Se muestran 6 a la vez (las primeras que no haya elegido)
// y la lista completa, en orden alfabético, se abre desde el propio campo. Revisarlas con estudiantes o docentes de otras facultades antes de ampliarlas.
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
export const CATALOGO = { per: null, sw: IDEAS_SW, eq: IDEAS_EQ, me: IDEAS_ME };
export const IDEAS = {
    titulo: 'Ideas:',
    placeholder: 'Escribe o elige de la lista',
    verTodas: 'Ver todas las ideas',
    llenas: 'Quita una para agregar otra',
};
CATALOGO.per = HABILIDADES_PERSONALES;

export const NIVELES = ['Básico', 'Intermedio', 'Avanzado'];
export const NIVELES_IDIOMA = [...NIVELES, 'Nativo'];   // solo para idiomas: «Nativo» no aplica a un software

// ───────────── Revisión ─────────────
// Pantalla «Revisión» (js/cv-revision.js). No evalúa la calidad ni a la persona; señala lo que falta y detalles que SIGA puede comprobar.
export const REV_TITULO = 'Revisión';
export const REV_DESCRIPCION = 'Aquí SIGA te señala la información que falta y algunos detalles de tu CV que puede comprobar. No modifica lo que escribiste ni evalúa tu perfil.';
export const REV_PLEGABLE_TITULO = 'Qué revisa SIGA y qué no';
export const REV_PLEGABLE = 'SIGA comprueba que los datos de contacto y la formación estén completos, que las experiencias tengan mes y año, y que no haya incoherencias entre registros. También te aconseja cuando un texto es muy breve o muy genérico, o cuando un dato conviene ajustarlo; en los consejos que dependen de tu criterio puedes marcar «Está bien así». No puede saber si lo que escribiste es cierto ni juzgar si está bien redactado. «Sin observaciones» significa solo que SIGA no encontró problemas en lo que puede comprobar.';

// Ayuda contextual de «Proyectos» sobre el portafolio (antes era un consejo de Revisión).
export const PROY_PORTAFOLIO_TITULO = '¿Tienes trabajos que puedas mostrar?';
export const PROY_PORTAFOLIO = 'Si tus proyectos, investigaciones o creaciones permiten demostrar tus habilidades, puedes complementarlos con un portafolio. Comparte únicamente trabajos que tengas autorización para publicar.';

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
};

// ───────────── pantalla «Versión final» ─────────────
export const VF_TITULO = 'Versión Final';
export const VF_SUB = 'Elige cómo se ve tu CV y guárdalo en PDF. Lo que cambies aquí no modifica lo que escribiste.';
export const VF_ORDEN_AUTO = 'Por los meses de experiencia que registraste en tu CV, Experiencia aparece antes que Formación académica.';
export const VF_ORDEN_AUTO_3 = 'Por los meses de experiencia que registraste en tu CV, Experiencia aparece antes que Formación académica y Certificaciones antes que Proyectos.';
export const VF_ORDEN_CURSO = 'Como sigues estudiando, Formación académica va primero. Por los meses de experiencia que registraste, Experiencia aparece antes que Proyectos.';
export const VF_ORDEN_CURSO_3 = 'Como sigues estudiando, Formación académica va primero. Por los meses de experiencia que registraste, Experiencia y Certificaciones aparecen antes que Proyectos.';
export const VF_ORDEN_MANUAL = 'Estás usando un orden propio.';
export const VF_ORDEN_SIN_MEDIR = 'Algunas experiencias no se han considerado porque no tienen fechas que se puedan medir.';
export const VF_COMPRUEBA_TITULO = 'Comprueba cómo lo lee un programa';
export const VF_COMPRUEBA = [
    'Abre tu PDF, copia todo el texto y pégalo en un bloc de notas (en el celular, en una nota). Si usas Word, pega con «Conservar solo texto»: el pegado normal puede juntar las líneas, aunque tu CV esté bien.',
    'Debe salir completo y en orden: primero tu nombre y luego cada sección con su contenido. Revisa también la ortografía.',
    'Muchas empresas filtran los CV con programas que leen el texto del PDF. Si algo sale mezclado o falta, prueba con otro diseño.',
];
export const VF_AYUDA_PDF_TITULO = 'Antes de guardar';
export const VF_SIN_FOTO = 'Sin foto, tu CV queda solo con texto. Si subes una, aparece arriba a la derecha.';
