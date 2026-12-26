// js/cv-filtros-contenido.js — Texto de la guía «¿Cómo superar los filtros digitales de selección?».
//
// Todo el contenido vive aquí; cv-filtros.js solo lo dibuja. Es contenido permanente de SIGA: no se guarda nada del alumno.
// Reglas de la sección: SIGA no mantiene información externa (sin leyes, cifras ni nombres de empresas), los ejemplos son «casos ficticios»
// y la guía no promete resultados. Los verbos de la tabla del aprendizaje 3 son tipos de participación, NO una escala.
//
// Formato de los bloques de cada aprendizaje (t = tipo):
//   sec (subtítulo) · p (párrafo; nota:true lo hace pequeño) · lista (items; ordenada:true) · leyenda · oferta + panel (aprendizaje 2)
//   tabla (cols, filas; cada celda es texto o una lista de partes; una parte puede ser {c:'si'|'med'|'no', t:'texto'}) · caso · err · cierre · pronto
export const GUIA = {
    id: 'filtros',
    titulo: ['¿Cómo superar los ', 'filtros digitales', ' de selección?'],
    volver: { texto: '← CV Profesional', href: 'cv-profesional.html' },
    intro: {
        titulo: '¿Por qué mi CV no avanza?',
        texto: 'Es una de las dudas más comunes al postular. No hay una sola causa ni una respuesta segura, pero estas son frecuentes y las puedes mejorar:',
        puntos: [
            'Tu CV no usa el mismo lenguaje que la oferta, aunque sí tengas la experiencia.',
            'Lo importante está escondido entre mucho texto.',
            'Usas el mismo CV para todas las ofertas.',
            'El formato dificulta la lectura.',
            'El portal interpretó mal los datos de tu CV al completar el formulario.',
        ],
        // A qué aprendizajes (posición 0 a 6) ayuda cada causa, en el mismo orden que «puntos».
        mapa: [[1, 2, 4], [0, 3, 4], [0, 4], [4, 5], [6]],
        nota: 'Los siete aprendizajes de esta guía te ayudarán a mejorar los aspectos de tu CV que sí están bajo tu control. Los requisitos del puesto y las decisiones de selección no dependen de ti, y ninguna guía garantiza avanzar: aquí aprendes a presentar información real de forma clara y legible.',
    },
};

export const LEYENDA_OFERTA = [
    { tipo: 'tarea', texto: 'Tareas: lo que harás' },
    { tipo: 'herr', texto: 'Herramientas: lo que usarás' },
    { tipo: 'hab', texto: 'Habilidades: cómo trabajas' },
];

// Oferta ficticia del aprendizaje 2: cada parte es texto suelto o una palabra tocable {id, tipo, t}.
export const OFERTA = {
    titulo: 'Asistente administrativo (oferta ficticia)',
    partes: [
        'Buscamos estudiante o egresado para apoyar al área comercial. Tus funciones serán el ',
        { id: 'datos', tipo: 'tarea', t: 'análisis de datos' }, ' de ventas, la ',
        { id: 'proy', tipo: 'tarea', t: 'gestión de proyectos' }, ' internos y la ',
        { id: 'aten', tipo: 'hab', t: 'atención al cliente' }, '. Requisitos: ',
        { id: 'excel', tipo: 'herr', t: 'trabajo con Excel (nivel intermedio)' }, ', ',
        { id: 'equipo', tipo: 'hab', t: 'trabajo en equipo' }, ' y ',
        { id: 'bi', tipo: 'herr', t: 'Power BI' }, ' deseable.',
    ],
    vacio: 'Toca una palabra marcada para ver qué te pide y qué preguntarte.',
};

export const INFO_PALABRAS = {
    datos: ['Tarea', 'Te piden analizar información para sacar conclusiones.', ['¿He ordenado, comparado o interpretado datos en un curso, proyecto o actividad?']],
    proy: ['Tarea', 'Te piden organizar trabajo con objetivos, tareas y fechas.', ['¿He coordinado un trabajo con otras personas? Descríbelo con su tamaño real.']],
    aten: ['Habilidad', 'Te piden tratar bien a quien necesita información o ayuda.', ['¿He atendido a visitantes, clientes o compañeros? ¿Qué atendía exactamente?']],
    excel: ['Herramienta · nivel intermedio', 'Piden una herramienta y también un nivel. El nivel no es una palabra que se copie: es algo que debes poder demostrar.', [
        'No basta con haber abierto o usado el programa una vez.',
        '¿Qué tareas puedo realizar por mi cuenta (ordenar datos, usar fórmulas, armar gráficos)?',
        '¿Puedo explicar o demostrar ese nivel?',
        '«Intermedio» puede significar cosas distintas en cada organización: no asumas una equivalencia universal.']],
    equipo: ['Habilidad', 'Te piden colaborar con otras personas.', ['¿Qué parte de un trabajo grupal me tocó y cómo ayudó al resultado?']],
    bi: ['Herramienta (deseable)', 'No es obligatoria, pero suma.', ['Si no la he usado ni estudiado, no la escribo. Ya sé qué podría aprender.']],
};

export const APRENDIZAJES = [
    {
        id: 'adapta', color: '#7C3AED', fondo: '#F7F3FF', titulo: 'Adapta tu CV sin inventar', corto: 'Adapta tu CV',
        resumen: 'Elige y ordena lo que ya tienes según lo que pide cada oferta.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Un mismo CV para todas las ofertas obliga a quien lo lee a adivinar qué te sirve para ese puesto. Adaptarlo es elegir y ordenar lo que ya tienes según lo que pide cada oferta. No es cambiar la verdad.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Lee qué pide la oferta (lo practicas en el aprendizaje 2).',
                'Identifica tus estudios, proyectos, actividades y experiencias que podrían ser relevantes.',
                'Pon primero lo que más se relaciona con el puesto y deja lo demás más breve o fuera.',
                'Cambia el orden y el énfasis, nunca los hechos.'] },
            { t: 'caso', etiqueta: 'Caso ficticio · Ingeniería Civil',
              intro: 'Mateo postula a una práctica en una oficina técnica que pide «elaboración de reportes y apoyo en el control de avance».',
              antes: { titulo: 'Antes: orden general', lineas: ['1. Maqueta de un puente (curso de Estructuras)', '2. Torneo de fútbol de la facultad', '3. Informes de laboratorio de suelos', '4. Delegado de aula'] },
              despues: { titulo: 'Después: orden según la oferta', lineas: ['1. Informes de laboratorio de suelos: elaboré informes con los resultados de los ensayos.', '2. Delegado de aula: coordiné con compañeros y docentes las fechas de entrega de trabajos.', '3. Maqueta de un puente (curso de Estructuras)'] },
              notas: [{ negrita: 'Qué hizo Mateo: ', texto: 'puso primero los informes, que se relacionan con «elaboración de reportes». Dejó fuera el torneo de fútbol porque no se relaciona con esta oferta; en otra podría volver. Y describió la coordinación de fechas como lo que fue, sin presentarla como control de avance de obra.' }] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'cambiar un dato para que encaje, por ejemplo pasar de «ayudé en un informe» a «elaboré el informe».' },
            { t: 'cierre', texto: 'destaca lo que ya sabes hacer y es relevante para esa oportunidad; lo demás puede ir más breve.' },
        ],
    },
    {
        id: 'palabras', color: '#EA580C', fondo: '#FFF4EA', titulo: 'Reconoce las palabras clave', corto: 'Palabras clave',
        resumen: 'Aprende a leer lo que pide una oferta y a comprobar qué puedes respaldar.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Quien revisa postulaciones, sea una persona o un sistema, suele recibir muchos CV y busca primero lo que la oferta pide. Si tu experiencia está, pero escrita con otras palabras, puede pasar desapercibida. No se trata de repetir la oferta: se trata de que se note lo que ya sabes, usando el lenguaje del puesto cuando de verdad lo describe.' },
            { t: 'sec', texto: 'Cómo se hace · Paso 1: lee la oferta y marca lo que pide' },
            { t: 'p', texto: 'Las ofertas piden tres tipos de cosas:' },
            { t: 'oferta' },
            { t: 'sec', texto: 'Paso 2: contrasta cada término con tu experiencia' },
            { t: 'p', texto: 'Hazte una sola pregunta: ', negrita: '¿tengo conocimientos, formación o experiencia real que respalden este término y puedo explicarlo?' },
            { t: 'caso', etiqueta: 'Caso ficticio · Administración', intro: 'Lucía estudia Administración y no tiene experiencia laboral.',
              tabla: { cols: ['La oferta pide', 'Lo que Lucía hizo', 'Qué escribe'], filas: [
                ['Análisis de datos', 'Aplicó una encuesta en un curso y ordenó los resultados en tablas y gráficos.', [{ c: 'si', t: 'Lo escribe.' }, ' «Realicé el análisis de datos de una encuesta a clientes con tablas y gráficos (curso de Investigación de Mercados)».']],
                ['Gestión de proyectos', 'Coordinó un trabajo grupal.', [{ c: 'med', t: 'Lo escribe según su tamaño real.' }, ' «Coordiné las tareas y fechas de entrega de un trabajo grupal de cuatro integrantes». No dice «gestión de proyectos».']],
                ['Atención al cliente', 'Atendió visitantes en una feria de su colegio.', [{ c: 'med', t: 'Lo escribe como fue.' }, ' «Atendí a visitantes y expliqué los productos presentados en una feria de emprendimiento escolar». Esta actividad no se presenta automáticamente como atención al cliente: podría describirse así si también atendió consultas de posibles compradores.']],
                ['Excel (nivel intermedio)', 'Lo usó para ordenar los resultados de la encuesta y armar gráficos.', [{ c: 'med', t: 'Escribe lo que hizo con él.' }, ' No escribe «nivel intermedio» si no puede demostrarlo.']],
                ['Power BI', 'Nunca lo ha usado ni lo ha estudiado.', [{ c: 'no', t: 'No lo escribe' }, ' porque no lo ha utilizado ni estudiado.']],
            ] } },
            { t: 'p', nota: true, texto: 'Cuatro respuestas posibles: lo he hecho (experiencia); lo he estudiado (formación, sin decir que lo apliqué); lo hice con otro nombre (aprendizaje 3); o no lo tengo y no lo escribo.' },
            { t: 'sec', texto: 'Paso 3: colócalas donde se vean y con respaldo' },
            { t: 'caso', etiqueta: 'Caso ficticio · Administración',
              antes: { titulo: 'Antes: lista sin respaldo', enc: 'Habilidades', lineas: ['Excel · Power BI · Gestión de proyectos · Análisis de datos · Atención al cliente · Trabajo en equipo'], nota: 'Ejemplo de lo que no se hace: mezcla términos que Lucía no tiene con otros que ninguna experiencia respalda.' },
              despues: { titulo: 'Después: con respaldo', enc: 'Proyecto académico · Investigación de Mercados', lineas: ['• Realicé el análisis de datos de una encuesta a clientes mediante tablas y gráficos en Excel.', '• Coordiné las tareas y fechas de entrega de un trabajo grupal de cuatro integrantes.'] } },
            { t: 'p', texto: 'Escribe el nombre completo y su sigla: «Recursos Humanos (RR. HH.)». Así facilitas que tu CV coincida con cualquiera de las dos formas.' },
            { t: 'p', texto: 'Utiliza las palabras de la oferta cuando describan realmente tus conocimientos o experiencias. No las escondas, repitas artificialmente ni incluyas habilidades que no posees. Deben formar parte de tu contenido y ser comprensibles para quien revise tu CV.' },
            { t: 'err', etiqueta: 'Lo que no se hace:', texto: 'copiar la oferta completa, escribir términos que no podrías explicar en una entrevista y poner palabras invisibles o escondidas, que es engañoso y puede hacer que descarten tu postulación.' },
            { t: 'cierre', texto: 'usa las palabras de la oferta solo para contar lo que de verdad hiciste.' },
            { t: 'adapta', texto: 'Probar con mi propia oferta →', nota: 'Un ejercicio para cuando ya tengas una oferta: no se guarda nada.' },
        ],
    },
    {
        id: 'terminos', color: '#059669', fondo: '#ECFBF4', titulo: 'Usa términos profesionales', corto: 'Términos profesionales',
        resumen: 'Aprende a nombrar lo que ya hiciste, sin hacerlo más grande de lo que fue.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Las palabras clave salen de la oferta. Los términos profesionales salen de ti: son la forma de nombrar lo que ya hiciste. Muchas veces haces cosas valiosas pero las cuentas con palabras de todos los días, y no se nota.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Cuenta qué hiciste con tus propias palabras.',
                'Busca cómo se suele describir esa actividad en tu área. Puedes orientarte con ofertas, materiales de formación y términos que utilizan tus docentes.',
                'Elige el verbo que describe tu papel real.',
                'Comprueba que lo que escribes no haga la actividad más grande de lo que fue.'] },
            { t: 'tabla', cols: ['Verbo', 'Lo uso cuando…'], filas: [
                ['Participé', 'formé parte de una actividad o equipo, sin tener a cargo una tarea concreta.'],
                ['Apoyé', 'ayudé a quien tenía a cargo la tarea.'],
                ['Elaboré / Realicé', 'hice yo la tarea o el producto.'],
                ['Coordiné', 'organicé a otras personas o actividades para que se cumplieran.'],
                ['Dirigí', 'tuve a mi cargo la actividad y respondí por su resultado.'],
            ] },
            { t: 'p', nota: true, texto: 'No es una escala de menor a mayor: son tipos distintos de participación y responsabilidad. Elige el que describe tu papel.' },
            { t: 'caso', etiqueta: 'Caso ficticio · Educación', intro: 'Ana estudia Educación Primaria. Por las tardes ayuda con sus tareas de matemática y comunicación a dos niños de su vecindad, de forma voluntaria.',
              antes: { titulo: 'Lo que diría', lineas: ['Ayudaba a los hijos de mis vecinos con sus tareas.'] },
              despues: { titulo: 'Cómo lo escribe', lineas: ['Brindé apoyo de refuerzo escolar en matemática y comunicación a dos niños de primaria (actividad voluntaria).'] },
              notas: [{ negrita: 'Lo que no escribe: ', texto: '«Dicté clases particulares». Describiría una actividad más formal de la que fue.' }] },
            { t: 'p', nota: true, texto: 'Dos ejemplos cortos más:' },
            { t: 'tabla', cols: ['Área', 'Lo que diría', 'Cómo lo escribe', 'Contexto que debe ser cierto'], filas: [
                ['Ingeniería', 'Revisé por qué fallaba el programa.', 'Identifiqué y corregí errores durante las pruebas de un programa.', 'Proyecto de un curso de programación.'],
                ['Comunicación', 'Hice publicaciones para una actividad.', 'Elaboré publicaciones informativas para difundir una actividad.', 'Actividad de un club de la facultad.'],
            ] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'usar un término más grande que lo que hiciste, como «lideré un equipo» cuando ayudaste a organizar una reunión.' },
            { t: 'cierre', texto: 'describe con claridad lo que hiciste, con términos que representen tu experiencia real.' },
        ],
    },
    {
        id: 'claro', color: '#2563EB', fondo: '#EEF4FF', titulo: 'Sé claro y concreto', corto: 'Claro y concreto',
        resumen: 'Convierte frases generales en actividades concretas, una por línea.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Quien revisa un CV suele leer rápido. Si lo importante está escondido en un párrafo largo o dicho con frases generales, puede no verse.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Una idea por línea en la descripción de tus experiencias.',
                'Empieza con un verbo en pasado: qué hiciste.',
                'Di dónde o en qué contexto. Si tienes un dato real (cantidad, duración), úsalo; si no, describe con precisión. No inventes cifras ni pongas porcentajes de habilidad.',
                'Pon primero lo más relevante para la oferta.',
                'Las cualidades se muestran con hechos: en vez de «responsable», cuenta qué hiciste que lo demuestre.'] },
            { t: 'caso', etiqueta: 'Caso ficticio · Contabilidad', intro: 'Renzo estudia Contabilidad y describe su práctica.',
              antes: { titulo: 'Antes', lineas: ['Soy una persona ordenada y responsable. Realicé diversas actividades contables durante mi práctica.'] },
              despues: { titulo: 'Después', enc: 'Prácticas preprofesionales · área contable de una empresa comercial', lineas: ['• Ordené y clasifiqué comprobantes de compras y ventas para su registro, bajo supervisión del contador.', '• Apoyé en la preparación de conciliaciones bancarias mensuales.', '• Elaboré cuadros en Excel con los gastos del mes para la revisión de mi supervisor.'] },
              notas: [{ texto: 'Son actividades que Renzo sí realizó, con el nivel de supervisión que tuvo. Tú escribe solo las tuyas.' }] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'llenar el CV de adjetivos («ordenado», «proactivo») sin ningún hecho que los respalde.' },
            { t: 'cierre', texto: 'en la descripción de tus experiencias, una idea por línea, empezando con lo que hiciste.' },
        ],
    },
    {
        id: 'respaldo', color: '#0891B2', fondo: '#E9F9FD', titulo: 'Incluye solo lo que puedes respaldar', corto: 'Solo lo que respaldas',
        resumen: 'Distingue lo que estudiaste, lo que realizaste y lo que solo observaste.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Todo lo que incluyes en tu CV puede generar preguntas durante una entrevista. Por eso, es importante que puedas explicar qué sabes, cómo lo aprendiste y qué experiencia tienes. Aquí no eliges qué destacar (eso es el aprendizaje 1): revisas qué dejar fuera o cómo declarar el nivel real de lo que sí incluyes.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Para cada línea pregúntate: ¿puedo explicarlo y dar un ejemplo?',
                'Declara el nivel real con palabras: lo realicé, lo estudié, lo observé, tengo conocimientos básicos.',
                'Mantén la información coherente: revisa que fechas, cursos y cargos sean correctos y corrige diferencias desactualizadas si tienes otros perfiles públicos.'] },
            { t: 'caso', etiqueta: 'Caso ficticio · Ingeniería de Minas', intro: 'Rosa estudia Ingeniería de Minas y quiere mostrar su formación en campo y laboratorio.',
              antes: { titulo: 'Antes', enc: 'Conocimientos', lineas: ['Topografía minera · Muestreo de rocas · Geología estructural · Software de modelamiento geológico'] },
              despues: { titulo: 'Después', enc: 'Prácticas de campo y laboratorio · curso de Geología', lineas: ['• Realicé la descripción de muestras de roca en laboratorio, con guía del docente.', '• Observé un levantamiento topográfico durante una visita técnica.', '• Conocimientos teóricos de geología estructural (curso).'] },
              notas: [{ texto: 'Rosa distingue lo que realizó, lo que solo observó y lo que estudió. No escribe el software porque no lo ha utilizado.' }] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'convertir algo que viste una vez en algo que «dominas».' },
            { t: 'cierre', texto: 'lo que no puedas explicar en una entrevista, no lo escribas o declara su nivel real.' },
        ],
    },
    {
        id: 'formato', color: '#DC2626', fondo: '#FEF0F0', titulo: 'Elige un formato legible', corto: 'Formato legible',
        resumen: 'Simplifica la presentación para que la información se lea y se identifique.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Algunos sistemas pueden tener dificultades para interpretar diseños complejos. Una estructura sencilla facilita que la información se lea y se identifique. Ningún formato garantiza que todos los sistemas lo lean igual.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Usa texto real, no una imagen de tu CV.',
                'Pon títulos de sección claros: Formación académica, Experiencia, Habilidades.',
                'Prefiere una estructura simple, de arriba hacia abajo, y revisa que las columnas o tablas no complican la lectura.',
                'Elige una letra legible y no pongas información importante solo dentro de imágenes, íconos o encabezados.',
                'Si la oferta pide un formato (PDF o Word), usa ese.',
                'La foto es opcional. Si la convocatoria no la pide, puedes omitirla. Si la incluyes, tu nombre y tus datos de contacto deben estar escritos como texto, nunca dentro de la imagen.'] },
            { t: 'sec', texto: 'Qué hace un programa con tu CV' },
            { t: 'p', texto: 'Algunos portales leen tu archivo con un programa antes de que lo vea una persona. El programa saca el texto y lo ordena por secciones: nombre, estudios, experiencia… Si tu CV es una imagen, o si las columnas y tablas desordenan el texto, puede leerlo mal o no leerlo. Cada portal funciona distinto y no hay forma de saber cómo lee el tuyo.' },
            { t: 'sec', texto: 'Prueba rápida' },
            { t: 'p', texto: 'Abre tu PDF, selecciona todo el texto (Ctrl + A), cópialo y pégalo en el Bloc de notas. Si usas Word, pega con «Conservar solo texto»: el pegado normal puede juntar las líneas, aunque tu CV esté bien. Si sale en orden, vas bien. Si sale desordenado o vacío, conviene simplificar el diseño.' },
            { t: 'caso', etiqueta: 'Caso ficticio · Diseño Gráfico', intro: 'Diego quiere que su CV muestre su estilo.',
              antes: { titulo: 'Antes: diseño complejo', lineas: ['Dos columnas, íconos en lugar de títulos, barras de porcentaje en las habilidades («Photoshop 85 %») y letra decorativa sobre fondo de color.'] },
              despues: { titulo: 'Después: presentación simple', lineas: ['Una columna, títulos claros, habilidades escritas con palabras («Photoshop: uso en proyectos de curso») y un enlace a su portafolio, donde sí se ve su estilo.'] },
              notas: [{ texto: 'Una versión creativa puede ir como pieza adicional si la oferta valora el diseño, pero conviene tener también la versión simple. Las barras de porcentaje no dicen qué sabes hacer: ¿85 % de qué?' }] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'pensar que más diseño es mejor CV. El estilo se muestra en el portafolio; el CV está para leerse.' },
            { t: 'cierre', texto: 'una presentación simple y clara facilita que se lea tu información.' },
        ],
    },
    {
        id: 'enviar', color: '#DB2777', fondo: '#FDF2F8', titulo: 'Antes de enviar', corto: 'Antes de enviar',
        resumen: 'Aprende a revisar los datos que un portal completó automáticamente antes de enviar tu postulación.',
        bloques: [
            { t: 'sec', texto: 'Por qué importa' },
            { t: 'p', texto: 'Algunos portales de empleo leen tu CV y completan automáticamente campos como nombre, estudios y experiencia. A veces interpretan mal la información o la colocan en campos equivocados. Por eso, es importante revisar los datos del formulario antes de enviar tu postulación.' },
            { t: 'sec', texto: 'Cómo se hace' },
            { t: 'lista', ordenada: true, items: [
                'Después de subir tu CV, revisa uno por uno los campos que el portal completó automáticamente. Corrige los datos incorrectos o incompletos, como fechas, nombres de instituciones y cargos.',
                'Si tienes LinkedIn u otro perfil profesional público, comprueba que la información principal coincida con tu CV: cargos, fechas y estudios. Si alguno está desactualizado, actualízalo cuando corresponda.',
                'Responde con sinceridad las preguntas sobre requisitos mínimos. Marca «Sí» solo cuando realmente cumplas el requisito y puedas respaldar tu respuesta.',
                'Antes de enviar, confirma que adjuntaste la versión final de tu CV y no un borrador anterior.'] },
            { t: 'err', etiqueta: 'Error frecuente:', texto: 'marcar «Sí» en un requisito mínimo sin cumplirlo, con la esperanza de avanzar en el proceso. Si te piden demostrarlo o explicarlo, no podrás respaldar tu respuesta.' },
            { t: 'cierre', texto: 'antes de enviar, revisa lo que el portal escribió por ti.' },
        ],
    },
];

// Los tres tramos de «Aprende» (línea de metro). «ids» son posiciones 0 a 6 de APRENDIZAJES.
export const GRUPOS = [
    { nombre: 'Qué pongo', pregunta: '¿Qué información debo destacar?', color: '#7C3AED', fondo: '#F7F3FF', ids: [0, 1] },
    { nombre: 'Cómo lo escribo', pregunta: '¿Cómo lo expreso bien?', color: '#059669', fondo: '#ECFBF4', ids: [2, 3, 4] },
    { nombre: 'Cómo lo envío', pregunta: '¿Cómo preparo y compruebo mi CV?', color: '#DC2626', fondo: '#FEF2F2', ids: [5, 6] },
];

export const CHECKLIST = {
    titulo: 'Antes de postular, repasa esto',
    intro: 'Un repaso rápido, no una evaluación: no hay nada que marcar ni se guarda nada. Puedes usarlo sin haber leído los siete aprendizajes; el número te dice dónde profundizar.',
    items: [
        'Leí la oferta y sé qué pide.',
        'Puse primero lo más relacionado con ese puesto.',
        'Usé las palabras de la oferta solo donde describen algo que hice o estudié.',
        'Elegí verbos y términos que corresponden a mi papel real.',
        'Las descripciones de mis experiencias son claras y empiezan con lo que hice.',
        'Puedo explicar cada línea en una entrevista.',
        'Las fechas, cursos y cargos son correctos. Si tengo otros perfiles públicos, la información es coherente.',
        'El documento es simple, con texto real y títulos claros.',
        'Si postulé en un portal de empleo, revisé los datos que se llenaron automáticamente al subir mi CV.',
        'Postulé a ofertas cuyos requisitos mínimos cumplía y respondí con sinceridad las preguntas sobre ellos.',
    ],
    // A qué aprendizaje (posición 0 a 6) pertenece cada punto, en el mismo orden que «items».
    aprendizaje: [1, 0, 1, 2, 3, 4, 4, 5, 6, 6],
};
