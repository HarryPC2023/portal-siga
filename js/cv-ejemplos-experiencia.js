// js/cv-ejemplos-experiencia.js — Ejemplos de redacción para «Experiencia»: 3 por cada una de las 34 carreras de la UNI (102), más 3 por cada una de 5 carreras de otras universidades e institutos (15) y 4 ejemplos neutrales.
// Cada ejemplo es [puesto, organización, texto]: un modelo de cómo contar una actividad real, en pasado, en primera persona y sin marcar género.
// Los puestos siguen los títulos que usan las ofertas (Asistente de…, Auxiliar de…, Practicante…). Son una guía: se pueden copiar a los campos con «Otro ejemplo»,
// pero un ejemplo sin cambios nunca se guarda en el CV. Los nombres de carrera de la UNI son los de intranotas/facultades-datos.js.

export const EJEMPLOS_EXPERIENCIA = [
    ['Facultad de Arquitectura, Urbanismo y Artes', [
        ['Arquitectura', [
            ['Asistente de dibujo', 'Estudio de arquitectura', 'Digitalicé planos hechos a mano y los ordené por proyecto para facilitar su consulta.'],
            ['Asistente de maquetas', 'Taller de mi facultad', 'Armé maquetas de ejemplo para las clases del taller.'],
            ['Organización de una muestra', 'Muestra de trabajos de mi facultad', 'Monté los paneles de la muestra y coordiné el orden de las presentaciones.']]],
        ['Urbanismo', [
            ['Asistente de levantamiento de campo', 'Proyecto vecinal de mi barrio', 'Tomé medidas y fotografías de viviendas de mi barrio, con autorización de sus dueños.'],
            ['Asistente de encuestas de campo', 'Proyecto de mi barrio', 'Apliqué encuestas a vecinos sobre el uso del parque y ordené las respuestas en una tabla.'],
            ['Asistente de mapeo urbano', 'Taller de urbanismo de mi facultad', 'Dibujé en un mapa las áreas verdes de un distrito y registré su estado.']]]]],
    ['Facultad de Ciencias', [
        ['Ingeniería Física', [
            ['Asistente de laboratorio', 'Laboratorio de física de mi facultad', 'Preparé los equipos y registré las mediciones de las sesiones de laboratorio, siguiendo el procedimiento indicado.'],
            ['Asistente de experimentación', 'Grupo de investigación de mi facultad', 'Calibré sensores siguiendo las instrucciones del grupo y anoté los datos de cada ensayo.'],
            ['Tutoría de física', 'Programa de tutorías de mi facultad', 'Expliqué ejercicios de mecánica a estudiantes de ciclos anteriores.']]],
        ['Física', [
            ['Asistente de investigación', 'Grupo de investigación de mi facultad', 'Ordené los datos de un experimento y los graficé para su análisis.'],
            ['Tutoría de física', 'Tutorías de física de mi facultad', 'Resolví dudas de cinemática y preparé guías de repaso.'],
            ['Divulgación científica', 'Feria de ciencias', 'Preparé la demostración de un experimento sencillo y la expliqué a estudiantes de colegio.']]],
        ['Química', [
            ['Asistente de laboratorio de química', 'Laboratorio de química de mi facultad', 'Preparé soluciones y registré los resultados de las sesiones de laboratorio, siguiendo el procedimiento indicado.'],
            ['Auxiliar de control de calidad', 'Laboratorio de análisis', 'Medí muestras y anoté los resultados en los formatos del laboratorio.'],
            ['Divulgación científica', 'Feria de ciencias', 'Presenté experimentos con reacciones sencillas a estudiantes de colegio.']]],
        ['Matemáticas', [
            ['Tutoría de matemática', 'Tutorías de matemática de mi facultad', 'Expliqué ejercicios de cálculo y preparé guías de repaso.'],
            ['Asistente de análisis de datos', 'Grupo de investigación en matemática', 'Limpié una base de datos y calculé estadísticas descriptivas con una hoja de cálculo.'],
            ['Organización de una olimpiada', 'Concurso de mi facultad', 'Preparé los problemas y coordiné la calificación.']]],
        ['Ciencia de la Computación', [
            ['Tutor de programación', 'Tutorías de programación de mi facultad', 'Resolví dudas de código de compañeros y revisé sus ejercicios.'],
            ['Desarrollo de una herramienta', 'Grupo de estudios de computación de mi facultad', 'Programé un script que ordenaba datos de un experimento y lo documenté.'],
            ['Participación en una maratón de programación', 'Equipo universitario', 'Resolví problemas de algoritmos en equipo y preparé las estrategias antes de cada concurso.']]]]],
    ['Facultad de Ingeniería Ambiental', [
        ['Ingeniería Sanitaria', [
            ['Auxiliar de toma de muestras', 'Laboratorio de aguas de mi facultad', 'Etiqueté muestras de agua y registré fecha y lugar de cada una.'],
            ['Charlas de higiene', 'Comunidad de mi distrito', 'Preparé y dicté charlas sobre el cuidado del agua en el hogar.'],
            ['Asistente de registro de campo', 'Proyecto de saneamiento de mi barrio', 'Registré el estado visible de las conexiones de agua de varias viviendas del barrio.']]],
        ['Ingeniería de Higiene y Seguridad Industrial', [
            ['Asistente de seguridad industrial', 'Taller del negocio familiar', 'Registré la ubicación y el estado visible de los extintores y la señalización del local.'],
            ['Charlas de seguridad', 'Comité de seguridad de mi facultad', 'Preparé y dicté charlas breves sobre el uso de equipos de protección.'],
            ['Asistente de planos de evacuación', 'Local de mi comunidad', 'Dibujé rutas de evacuación y las ubiqué en un plano del local.']]],
        ['Ingeniería Ambiental', [
            ['Campaña de reciclaje', 'Mi facultad', 'Organicé puntos de recojo de residuos y registré las cantidades por semana.'],
            ['Asistente de monitoreo ambiental', 'Grupo de investigación de mi facultad', 'Acompañé las mediciones de calidad del aire y ordené los datos en tablas.'],
            ['Voluntariado de limpieza', 'Playa de mi distrito', 'Coordiné a un grupo de voluntarios y registré los residuos recogidos.']]]]],
    ['Facultad de Ingeniería Civil', [
        ['Ingeniería Civil', [
            ['Auxiliar de obra', 'Obra de un familiar', 'Registré los avances semanales con fotografías y anoté los materiales usados.'],
            ['Asistente de laboratorio de suelos', 'Laboratorio de suelos de mi facultad', 'Preparé muestras de suelo y registré los resultados de los ensayos de laboratorio.'],
            ['Asistente de metrados', 'Estudio de ingeniería', 'Calculé cantidades de material a partir de un plano y las ordené en una hoja de cálculo.']]]]],
    ['Facultad de Ingeniería Eléctrica y Electrónica', [
        ['Ingeniería Eléctrica', [
            ['Auxiliar de instalaciones eléctricas', 'Taller de un familiar', 'Acompañé la revisión de tableros de un taller y anoté las observaciones que me indicaron.'],
            ['Asistente de laboratorio', 'Laboratorio de circuitos eléctricos de mi facultad', 'Armé circuitos para las sesiones de laboratorio y registré las mediciones.'],
            ['Asistente de planos eléctricos', 'Proyecto comunal de mi barrio', 'Dibujé el esquema de instalación de una vivienda con un programa de dibujo técnico.']]],
        ['Ingeniería Electrónica', [
            ['Integrante del equipo de diseño', 'Equipo estudiantil de robótica', 'Armé y probé el sistema de sensores del robot y documenté los ajustes de cada prueba.'],
            ['Auxiliar de reparación de equipos', 'Taller de electrónica', 'Anoté las fallas de cada equipo recibido y colaboré en su reparación.'],
            ['Asistente de laboratorio', 'Laboratorio de electrónica de mi facultad', 'Preparé los equipos de medición para las sesiones de laboratorio.']]],
        ['Ingeniería de Telecomunicaciones', [
            ['Asistente de redes', 'Centro de cómputo de mi facultad', 'Participé en la configuración de puntos de red autorizados por el centro y revisé la señal en distintas aulas.'],
            ['Instalación de una red', 'Negocio familiar', 'Instalé y probé una red de internet para un local y anoté su configuración.'],
            ['Asistente de mediciones de señal', 'Grupo de estudios de mi facultad', 'Medí la intensidad de señal en varios puntos y la registré en un mapa.']]],
        ['Ingeniería de Ciberseguridad', [
            ['Asistente de seguridad informática', 'Centro de cómputo de mi facultad', 'Orienté a estudiantes sobre buenas prácticas para proteger sus cuentas y reporté problemas de acceso.'],
            ['Participación en una competencia de ciberseguridad', 'Equipo universitario', 'Resolví retos de seguridad informática en equipo y documenté los procedimientos utilizados.'],
            ['Charlas de seguridad digital', 'Colegio de mi distrito', 'Preparé y dicté charlas sobre contraseñas seguras, correos falsos (phishing) y protección de cuentas.']]],
        ['Ingeniería Biomédica', [
            ['Asistente de laboratorio biomédico', 'Laboratorio de instrumentación de mi facultad', 'Preparé equipos de medición y registré los datos obtenidos durante las sesiones de laboratorio.'],
            ['Desarrollo de un prototipo', 'Grupo de prototipos de mi facultad', 'Armé un prototipo de laboratorio de un sensor de medición y registré los resultados de sus pruebas.'],
            ['Asistente de inventario de equipos médicos', 'Centro de salud de mi comunidad', 'Organicé los datos de identificación y ubicación de equipos médicos para actualizar el inventario.']]]]],
    ['Facultad de Ingeniería Económica, Estadística y Ciencias Sociales', [
        ['Ingeniería Económica', [
            ['Asistente contable', 'Negocio familiar', 'Registré las ventas y los gastos de cada semana en una hoja de cálculo.'],
            ['Tesorería de un grupo', 'Club de estudiantes de mi facultad', 'Llevé el registro de ingresos y gastos del grupo y presenté un resumen al final del ciclo.'],
            ['Análisis de costos', 'Emprendimiento familiar', 'Calculé el costo de cada producto y propuse un precio de venta.']]],
        ['Ingeniería Estadística', [
            ['Asistente de encuestas', 'Grupo de estudios estadísticos', 'Apliqué encuestas y tabulé las respuestas de un estudio del grupo.'],
            ['Asistente de análisis de datos', 'Grupo de investigación en estadística', 'Limpié una base de datos y calculé estadísticas descriptivas.'],
            ['Tutoría de estadística', 'Tutorías de estadística de mi facultad', 'Expliqué ejercicios de probabilidades a estudiantes de ciclos anteriores.']]]]],
    ['Facultad de Ingeniería Geológica, Minera y Metalúrgica', [
        ['Ingeniería de Minas', [
            ['Asistente de campo', 'Grupo de estudios de mi facultad', 'Anoté los datos de cada visita y los ordené en un informe del grupo.'],
            ['Auxiliar de topografía', 'Grupo de estudios de mi facultad', 'Tomé medidas con el equipo y las anoté en la libreta de campo.'],
            ['Charlas de seguridad', 'Sociedad de estudiantes de mi carrera', 'Preparé y dicté charlas breves sobre normas de seguridad en actividades de campo.']]],
        ['Ingeniería Geológica', [
            ['Integrante del grupo de campo', 'Sociedad de estudiantes', 'Registré observaciones de afloramientos durante las salidas del grupo.'],
            ['Asistente de cartografía geológica', 'Grupo de mi facultad', 'Dibujé en un mapa las unidades de roca de una zona.'],
            ['Asistente de laboratorio', 'Laboratorio de geología de mi facultad', 'Etiqueté y ordené muestras de roca para su análisis.']]],
        ['Ingeniería Metalúrgica', [
            ['Asistente de laboratorio metalúrgico', 'Laboratorio de metalurgia de mi facultad', 'Preparé muestras de mineral y registré los resultados de los ensayos de laboratorio.'],
            ['Auxiliar de control de calidad', 'Taller de fundición', 'Medí piezas y anoté las que no cumplían la medida.'],
            ['Charlas de seguridad', 'Asociación de estudiantes de mi facultad', 'Preparé una charla sobre el uso de equipos de protección.']]]]],
    ['Facultad de Ingeniería Industrial y de Sistemas', [
        ['Ingeniería Industrial', [
            ['Organización de almacén', 'Tienda familiar', 'Organicé los productos por tipo y definí una ubicación para cada uno.'],
            ['Auxiliar de inventarios', 'Tienda de mi distrito', 'Llevé el registro semanal de entradas y salidas de mercadería.'],
            ['Asistente de métodos y tiempos', 'Negocio familiar', 'Medí los tiempos de cada paso de un proceso y propuse una mejora.']]],
        ['Ingeniería de Sistemas', [
            ['Soporte técnico', 'Centro de cómputo de mi facultad', 'Atendí consultas sobre redes y cuentas y registré cada caso en una hoja de seguimiento.'],
            ['Desarrollo de una página web', 'Emprendimiento familiar', 'Desarrollé una página con los productos y los datos de contacto del negocio.'],
            ['Asistente de base de datos', 'Centro de estudiantes de mi facultad', 'Organicé los registros de integrantes y asistencias en una base de datos.']]],
        ['Ingeniería de Inteligencia Artificial', [
            ['Preparación de datos', 'Grupo de investigación en inteligencia artificial', 'Limpié y etiqueté un conjunto de datos para utilizarlo en el entrenamiento de un modelo de clasificación.'],
            ['Desarrollo de un modelo predictivo', 'Grupo de aprendizaje automático de mi facultad', 'Entrené un modelo de aprendizaje automático y comparé sus resultados con distintas configuraciones.'],
            ['Tutoría de programación', 'Tutorías de mi facultad', 'Expliqué ejercicios de Python y conceptos básicos de aprendizaje automático a estudiantes de ciclos anteriores.']]],
        ['Ingeniería de Software', [
            ['Desarrollo de una aplicación', 'Proyecto de desarrollo de mi facultad', 'Programé pantallas de una aplicación y realicé las pruebas de cada versión.'],
            ['Asistente de pruebas de software', 'Equipo de desarrollo de mi facultad', 'Probé funciones y anoté los errores para que el equipo los corrigiera.'],
            ['Soporte técnico', 'Centro de cómputo de mi facultad', 'Atendí consultas de estudiantes y registré cada caso.']]]]],
    ['Facultad de Ingeniería Mecánica', [
        ['Ingeniería Mecánica', [
            ['Auxiliar de mantenimiento', 'Taller del negocio familiar', 'Registré cada semana el estado visible de las máquinas y comuniqué las anomalías que noté.'],
            ['Asistente de laboratorio', 'Laboratorio de mecánica de mi facultad', 'Preparé equipos y registré las mediciones de las sesiones de laboratorio.'],
            ['Asistente de dibujo técnico', 'Taller de mi facultad', 'Dibujé piezas en un programa de diseño y ordené los planos por proyecto.']]],
        ['Ingeniería Mecánica y Eléctrica', [
            ['Auxiliar de mantenimiento electromecánico', 'Taller de mantenimiento de un familiar', 'Registré cada semana el estado visible de motores y conexiones y comuniqué lo que noté.'],
            ['Asistente de inspección de instalaciones', 'Obra de un familiar', 'Acompañé una visita a una instalación y anoté las observaciones que me indicó la persona a cargo.'],
            ['Asistente de laboratorio', 'Laboratorio de máquinas eléctricas de mi facultad', 'Armé circuitos y equipos para las sesiones de laboratorio.']]],
        ['Ingeniería Mecatrónica', [
            ['Integrante del equipo de diseño', 'Equipo estudiantil de robótica', 'Armé y probé el sistema de motores y sensores del robot y documenté los ajustes de cada prueba.'],
            ['Asistente de automatización', 'Taller de mi facultad', 'Programé un controlador sencillo y probé su funcionamiento.'],
            ['Desarrollo de un prototipo', 'Equipo estudiantil de robótica', 'Armé un prototipo con sensores y motores y registré los resultados de sus pruebas.']]],
        ['Ingeniería Naval', [
            ['Diseño de una embarcación', 'Equipo de diseño naval de mi facultad', 'Modelé el casco de una embarcación pequeña y preparé sus planos para el proyecto.'],
            ['Asistente de pruebas de flotabilidad', 'Equipo estudiantil de embarcaciones', 'Construí una maqueta de embarcación y registré su comportamiento durante las pruebas.'],
            ['Auxiliar de mantenimiento naval', 'Taller de embarcaciones', 'Registré el estado de los componentes visibles de una embarcación y organicé las observaciones para su revisión.']]],
        ['Ingeniería Aeroespacial', [
            ['Diseño de componentes', 'Equipo de diseño aeroespacial de mi facultad', 'Modelé una pieza de un prototipo aeronáutico y preparé los planos para su fabricación.'],
            ['Asistente de pruebas de prototipos', 'Equipo universitario', 'Registré las mediciones de un prototipo de vuelo y comparé los resultados con los valores esperados.'],
            ['Participación en un proyecto aeroespacial', 'Equipo estudiantil', 'Colaboré en el armado de un cohete a escala y documenté las pruebas realizadas por el equipo.']]]]],
    ['Facultad de Ingeniería de Petróleo, Gas Natural y Petroquímica', [
        ['Ingeniería de Petróleo y Gas Natural', [
            ['Organización de una visita técnica', 'Sociedad de estudiantes de mi carrera', 'Coordiné la inscripción y el transporte del grupo a una planta.'],
            ['Asistente de laboratorio de petróleo', 'Laboratorio de petróleo de mi facultad', 'Preparé muestras y registré los resultados de las sesiones de laboratorio.'],
            ['Charlas de seguridad', 'Comité de seguridad de mi facultad', 'Preparé y dicté charlas breves sobre normas de seguridad para visitas a instalaciones.']]],
        ['Ingeniería Petroquímica', [
            ['Asistente de laboratorio de petroquímica', 'Laboratorio de petroquímica de mi facultad', 'Preparé soluciones y registré los resultados de los ensayos realizados en el laboratorio.'],
            ['Organización de una charla técnica', 'Asociación de estudiantes de mi facultad', 'Coordiné la invitación de un ponente y la difusión de la charla.'],
            ['Auxiliar de control de calidad', 'Laboratorio de análisis', 'Organicé los resultados de pruebas de muestras y los comparé con los criterios del laboratorio.']]]]],
    ['Facultad de Ingeniería Química y Textil', [
        ['Ingeniería Química', [
            ['Asistente de laboratorio de procesos', 'Laboratorio de procesos químicos de mi facultad', 'Preparé soluciones y registré los resultados de los ensayos en el laboratorio.'],
            ['Auxiliar de producción', 'Negocio familiar', 'Medí ingredientes y anoté cada lote de producto.'],
            ['Tutoría de química', 'Tutorías de química de mi facultad', 'Expliqué ejercicios de balance de materia y preparé guías de repaso.']]],
        ['Ingeniería Textil', [
            ['Auxiliar de producción textil', 'Taller de confección', 'Revisé telas y piezas y anoté las que tenían fallas.'],
            ['Auxiliar de control de calidad textil', 'Taller de mi familia', 'Medí prendas y registré las diferencias respecto del patrón.'],
            ['Venta de prendas', 'Feria de emprendedores', 'Atendí un puesto de ropa y llevé el control de las ventas.']]]]],
    ['Otras universidades e institutos', [
        ['Contabilidad', [
            ['Practicante contable', 'Estudio contable', 'Registré comprobantes de compras y ventas, y organicé la documentación contable y tributaria de cada cliente por mes.'],
            ['Asistente contable', 'Negocio familiar', 'Elaboré el registro mensual de ingresos y gastos en Excel y preparé reportes para revisar el cierre del mes.'],
            ['Auxiliar contable', 'Empresa comercial', 'Concilié movimientos bancarios con los registros contables y archivé la documentación para revisiones tributarias.']]],
        ['Educación', [
            ['Auxiliar de educación', 'Colegio privado', 'Acompañé a la docente en la gestión del aula, preparé material de clase y llevé el control de asistencia de los estudiantes.'],
            ['Practicante de educación inicial', 'Institución educativa', 'Participé en las sesiones de aprendizaje y elaboré material didáctico para las actividades del aula.'],
            ['Docente de reforzamiento', 'Programa de refuerzo escolar', 'Dicté clases de reforzamiento de lectura y matemática y preparé el material de cada sesión.']]],
        ['Administración de empresas', [
            ['Practicante administrativo', 'Empresa comercial', 'Redacté comunicaciones internas, organicé la agenda de reuniones y mantuve ordenada la gestión documental del área.'],
            ['Asistente comercial', 'Negocio local', 'Atendí consultas de clientes por mensajes y correo, elaboré cotizaciones y registré los pedidos en una hoja de control.'],
            ['Coordinador de eventos', 'Centro de estudiantes', 'Coordiné la logística de un evento: lista de asistentes, cronograma y proveedores.']]],
        ['Marketing y publicidad', [
            ['Community manager', 'Emprendimiento', 'Programé y publiqué contenido en Instagram, TikTok y Facebook, y respondí los mensajes de los clientes.'],
            ['Diseñador de piezas gráficas', 'Centro de estudiantes', 'Diseñé flyers y piezas gráficas en Canva para difundir las actividades de la facultad en redes sociales.'],
            ['Practicante de marketing digital', 'Agencia o emprendimiento', 'Redacté publicaciones, preparé el calendario de contenidos del mes y revisé el alcance de cada publicación.']]],
        ['Derecho', [
            ['Practicante legal', 'Estudio jurídico', 'Revisé y organicé expedientes y documentos legales, y redacté borradores de escritos bajo supervisión.'],
            ['Asistente legal', 'Notaría o área legal de una empresa', 'Elaboré y revisé documentación legal, hice seguimiento a trámites y mantuve actualizado el archivo de contratos.'],
            ['Asistente de investigación jurídica', 'Centro de investigación de mi facultad', 'Busqué normas, resoluciones y jurisprudencia sobre un tema y elaboré resúmenes para el equipo.']]]]],
];

// Ejemplos neutrales (sirven a cualquier carrera): se muestran mientras la persona no haya elegido carrera o si elige «Otra carrera o instituto».
export const EJEMPLOS_GENERALES = [
    ['Asistente administrativo', 'Empresa o negocio', 'Redacté correos y comunicaciones internas, y organicé la documentación del área en carpetas digitales.'],
    ['Asistente de atención al cliente', 'Negocio o empresa de servicios', 'Atendí consultas de clientes por WhatsApp, correo y llamadas, y registré sus solicitudes en una hoja de control.'],
    ['Coordinador de actividades', 'Centro de estudiantes', 'Coordiné la lista de participantes, el cronograma y los materiales de una actividad estudiantil.'],
    ['Tutor académico', 'Programa de tutorías de mi institución', 'Dicté asesorías de un curso a estudiantes de ciclos anteriores y elaboré material de repaso.'],
];

const sinTildes = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

// Lista plana: [{ nombre, facultad, ejemplos: [{ puesto, organizacion, texto }] }]
export const CARRERAS_EJEMPLOS = EJEMPLOS_EXPERIENCIA.flatMap(([facultad, carreras]) => carreras.map(([nombre, ej]) => ({
    nombre, facultad, ejemplos: ej.map(([puesto, organizacion, texto]) => ({ puesto, organizacion, texto })),
})));

// La carrera escrita en Formación (puede venir con otras mayúsculas o sin tildes) → su entrada del catálogo, o null.
export function buscarCarrera(texto) {
    const t = sinTildes(texto);
    return t ? (CARRERAS_EJEMPLOS.find((c) => sinTildes(c.nombre) === t) || null) : null;
}
