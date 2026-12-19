// js/cv-catalogo-areas.js — Catálogo de ideas de Habilidades por área profesional (CV Profesional).
// Lo usa la pantalla de Habilidades (js/cv-pantalla-habilidades.js), que lo carga solo al abrirse; el catálogo vive aparte del diseño.
//
// Reglas acordadas (se pueden variar):
//  1. No duplicar una sugerencia entre categorías cuando es exactamente lo mismo.
//  2. No quitar conceptos relacionados si son conocimientos o actividades distintas.
//  3. «Software y tecnologías» admite programas, lenguajes, frameworks, plataformas y sistemas operativos.
//  4. «Equipos» son dispositivos, instrumentos, máquinas o herramientas físicas; no materiales ni productos elaborados.
//  5. «Métodos y técnicas» admite metodologías, procedimientos, técnicas de análisis y modelos de trabajo.
//  6. Las habilidades personales son un catálogo compartido y no se repiten dentro de cada área.
//  7. Lo que suene a competencia que exige título o colegiatura se redacta como conocimiento.
//  8. Una herramienta o sistema entra solo si el estudiante tiene una oportunidad realista de conocerlo o usarlo durante su formación
//     (acceso público, o acceso restringido que se use en prácticas, internado o convenios). No entra lo reservado a funcionarios o entidades sin vía de familiarización.
// Son solo ideas: la persona puede escribir lo que quiera. El área elegida decide qué ideas se ofrecen, no qué puede registrar.

export const CATALOGO_AREAS = {
    ingenieria: {
        nombre: 'Ingeniería y tecnología',
        conocimientos: [
            'Análisis de datos', 'Investigación', 'Programación', 'Dibujo técnico', 'Modelado 3D', 'Estadística', 'Gestión de proyectos', 'Presupuestos',
            'Análisis estructural', 'Topografía', 'Análisis químico', 'Control de calidad', 'Optimización', 'Simulación de procesos', 'Bases de datos', 'Diseño de planos',
            'Redacción técnica', 'Mecánica de materiales', 'Circuitos eléctricos', 'Termodinámica', 'Seguridad industrial', 'Análisis financiero', 'Gestión de inventarios',
            'Mediciones y calibración', 'Experimentación', 'Investigación de operaciones', 'Diseño de producto', 'Contabilidad de costos', 'Cálculo numérico',
            // nuevos
            'Algoritmos y estructuras de datos', 'Desarrollo web', 'Ingeniería de software', 'Redes de computadoras', 'Ciberseguridad', 'Aprendizaje automático',
            'Control automático', 'Programación de PLC', 'Mecánica de fluidos', 'Electrónica analógica y digital', 'Sistemas embebidos', 'Procesamiento de señales',
            'Gestión de mantenimiento', 'Gestión ambiental', 'Mecánica de suelos', 'Hidráulica',
        ],
        software: [
            'Excel', 'AutoCAD', 'Python', 'Canva', 'SolidWorks', 'Power BI', 'MATLAB', 'Word', 'PowerPoint', 'Google Workspace', 'SQL', 'Git', 'Revit', 'SPSS', 'Photoshop',
            'Notion', 'Trello', 'Minitab', 'LabVIEW', 'Primavera P6', 'ArcGIS', 'Figma', 'Visio', 'SAP2000', 'ETABS', 'Arena', 'ProModel', 'R', 'JavaScript', 'Java', 'ANSYS',
            'Aspen HYSYS', 'SketchUp', 'MS Project', 'Tableau', 'Google Colab', 'Overleaf', 'Lumion',
            // nuevos
            'C++', 'Docker', 'Linux', 'PostgreSQL', 'MySQL', 'GitHub', 'Visual Studio Code', 'Postman', 'Jira', 'React', 'Node.js', 'Django', 'Simulink', 'Autodesk Inventor',
            'Fusion 360', 'Civil 3D', 'Cisco Packet Tracer', 'Wireshark', 'Unity',
            // 19 dic 2026: lo que faltaba para quien programa
            'HTML', 'CSS', 'Supabase', 'TypeScript', 'MongoDB', 'SQL Server', 'Bootstrap',
        ],
        equipos: [
            'Multímetro', 'Impresora 3D', 'Estación total', 'Microscopio', 'Cámara fotográfica', 'Arduino', 'Raspberry Pi', 'Osciloscopio', 'Balanza analítica', 'Nivel óptico',
            'Cortadora láser', 'Dron', 'Torno', 'Fresadora', 'Soldadora', 'Protoboard', 'Sensores', 'Cinta métrica', 'Probetas y pipetas', 'Equipo de protección personal',
            'Vernier', 'Mufla', 'Tableta gráfica', 'Proyector',
            // nuevos
            'Pinza amperimétrica', 'Fuente de alimentación regulable', 'Generador de funciones', 'PLC (controlador lógico programable)', 'Router', 'Switch de red',
            'Escáner 3D', 'Teodolito', 'Máquina universal de ensayos',
        ],
        metodos: [
            'Encuestas', 'Entrevistas', 'Revisión bibliográfica', 'Observación en campo', 'Estudio de casos', 'Prototipado', 'Ensayos de laboratorio', 'Análisis estadístico',
            'Scrum', 'Diseño de experimentos', 'Diagrama de flujo', 'Diagrama de Pareto', 'Simulación', 'Análisis FODA', 'Modelado matemático', 'Muestreo', 'Benchmarking',
            'Lluvia de ideas', 'Mapa de procesos', 'Cálculo de costos', 'Metodología Lean', 'Design Thinking', 'Pruebas con usuarios', 'Levantamiento topográfico',
            'Construcción de maquetas',
            // nuevos
            'Kanban', 'Six Sigma', 'Ciclo PDCA', 'Diagrama de Ishikawa', 'Diagrama de Gantt', 'Metodología BIM (Modelado de información de construcción)', 'Modelado UML',
            'Pruebas de software', 'Revisión de código', 'Estudio de métodos y tiempos', 'AMEF (análisis de modos y efectos de falla)', '5S',
        ],
    },
    arquitectura: {
        nombre: 'Arquitectura y urbanismo',
        conocimientos: [
            'Diseño arquitectónico', 'Dibujo arquitectónico', 'Modelado 3D', 'Renderizado', 'Planificación urbana', 'Diseño urbano', 'Normativa de edificación (RNE)',
            'Zonificación y parámetros urbanísticos', 'Expediente técnico', 'Metrados y presupuestos de obra', 'Seguimiento de obra', 'Topografía', 'Estructuras básicas',
            'Instalaciones sanitarias y eléctricas', 'Diseño bioclimático', 'Accesibilidad universal', 'Conservación y restauración del patrimonio', 'Diseño de interiores',
            'Diseño de mobiliario', 'Paisajismo', 'Iluminación arquitectónica', 'Sostenibilidad en edificación', 'Materiales y procesos constructivos',
            'Historia y teoría de la arquitectura', 'Geometría descriptiva', 'Gestión de obras', 'Gestión del riesgo de desastres',
        ],
        software: [
            'AutoCAD', 'Revit', 'SketchUp', 'ArchiCAD', 'Rhinoceros', 'Grasshopper', '3ds Max', 'Blender', 'Lumion', 'Enscape', 'Twinmotion', 'D5 Render', 'V-Ray',
            'Photoshop', 'Illustrator', 'InDesign', 'Canva', 'QGIS', 'ArcGIS', 'Civil 3D', 'Navisworks', 'MS Project', 'S10 ERP (Presupuestos)', 'Delphin Express',
            'Google Earth', 'Excel',
        ],
        equipos: [
            'Estación total', 'Teodolito', 'Nivel óptico', 'Distanciómetro láser', 'GPS topográfico', 'Dron', 'Escáner láser 3D', 'Impresora 3D', 'Cortadora láser', 'Plóter',
            'Tableta gráfica', 'Cinta métrica (wincha)', 'Cámara fotográfica', 'Luxómetro', 'Termohigrómetro',
        ],
        metodos: [
            'Estudio de sitio', 'Levantamiento arquitectónico', 'Programa arquitectónico', 'Análisis de usuarios', 'Entrevistas', 'Encuestas', 'Observación en campo',
            'Estudio de asoleamiento y vientos', 'Mapeo urbano', 'Diagnóstico participativo', 'Metodología BIM (Modelado de información de construcción)',
            'Construcción de maquetas', 'Bocetos y croquis a mano alzada', 'Moodboard', 'Design Thinking', 'Análisis FODA', 'Benchmarking', 'Lluvia de ideas',
            'Diagramas de relaciones y zonificación', 'Análisis de casos análogos', 'Cálculo de costos', 'Diagrama de Gantt', 'Elaboración de láminas y presentación de proyectos',
        ],
    },
    negocios: {
        nombre: 'Negocios, economía y contabilidad',
        conocimientos: [
            'Contabilidad financiera', 'Contabilidad de costos', 'Análisis financiero', 'Estados financieros', 'Presupuestos', 'Flujo de caja', 'Tributación',
            'Planillas y remuneraciones', 'Fundamentos de auditoría', 'Control interno', 'Finanzas corporativas', 'Evaluación de proyectos de inversión',
            'Matemática financiera', 'Microeconomía', 'Macroeconomía', 'Econometría', 'Estadística', 'Gestión comercial y ventas', 'Atención al cliente',
            'Gestión del talento humano', 'Reclutamiento y selección', 'Gestión de proyectos', 'Planeamiento estratégico', 'Gestión de operaciones',
            'Logística y cadena de suministro', 'Gestión de inventarios', 'Gestión de compras', 'Comercio exterior', 'Gestión de riesgos',
            'Emprendimiento y modelos de negocio', 'Fundamentos de marketing', 'Cobranzas',
        ],
        software: [
            'Excel', 'Google Sheets', 'Power BI', 'Tableau', 'SAP ERP', 'SAP Business One', 'Odoo', 'Microsoft Dynamics 365', 'QuickBooks', 'CONCAR', 'Contasis',
            'Starsoft', 'SUNAT Operaciones en Línea (SOL)', 'SIRE (SUNAT)', 'Programa de Libros Electrónicos (PLE)', 'PDT Planilla Electrónica (PLAME)', 'SPSS',
            'Stata', 'EViews', 'R', 'Python', 'SQL', 'HubSpot', 'Salesforce', 'MS Project', 'Trello', 'Word', 'PowerPoint', 'Canva',
        ],
        equipos: [
            'Calculadora financiera', 'Terminal punto de venta (POS)', 'Lector de código de barras', 'Impresora de tickets y comprobantes', 'Caja registradora', 'Balanza comercial',
        ],
        metodos: [
            'Análisis de ratios financieros', 'Análisis horizontal y vertical', 'Punto de equilibrio', 'Cálculo de VAN y TIR', 'Análisis de sensibilidad',
            'Proyecciones financieras', 'Costeo ABC', 'Clasificación ABC de inventarios', 'Conciliación bancaria', 'Arqueo de caja', 'Análisis FODA', 'Análisis PESTEL',
            'Cinco fuerzas de Porter', 'Business Model Canvas', 'Balanced Scorecard', 'Análisis de mercado', 'Encuestas', 'Entrevistas', 'Grupo focal (focus group)',
            'Benchmarking', 'Mapa de procesos', 'Metodología Lean', 'Scrum', 'Diagrama de Pareto', 'Análisis y descripción de puestos', 'Evaluación del desempeño',
            'Elaboración de informes ejecutivos',
        ],
    },
    ciencias: {
        nombre: 'Ciencias naturales y exactas',
        conocimientos: [
            'Matemática aplicada', 'Cálculo diferencial e integral', 'Álgebra lineal', 'Ecuaciones diferenciales', 'Métodos numéricos', 'Probabilidad y estadística',
            'Modelamiento matemático', 'Física general', 'Mecánica clásica', 'Termodinámica', 'Electromagnetismo', 'Óptica', 'Fundamentos de mecánica cuántica',
            'Astronomía', 'Química general', 'Química orgánica', 'Química inorgánica', 'Química analítica', 'Fisicoquímica', 'Bioquímica',
            'Biología celular y molecular', 'Genética', 'Microbiología', 'Biotecnología', 'Ecología', 'Biodiversidad y taxonomía', 'Geología general', 'Hidrología',
            'Ciencias ambientales', 'Cambio climático', 'Estándares de calidad ambiental (ECA)', 'Límites máximos permisibles (LMP)', 'Fundamentos de evaluación de impacto ambiental', 'Bioseguridad en laboratorio',
            'Gestión de calidad en laboratorios (ISO/IEC 17025)',
        ],
        software: [
            'Excel', 'Google Sheets', 'Python', 'R', 'MATLAB', 'GNU Octave', 'Mathematica', 'Maple', 'GeoGebra', 'LaTeX', 'Jupyter Notebook', 'Origin', 'GraphPad Prism',
            'Minitab', 'SPSS', 'Stata', 'ImageJ', 'QGIS', 'ArcGIS', 'ChemDraw', 'Gaussian (química computacional)', 'LabVIEW', 'COMSOL Multiphysics', 'BLAST', 'Zotero',
            'Mendeley', 'Word', 'PowerPoint',
        ],
        equipos: [
            'Microscopio óptico', 'Microscopio estereoscópico', 'Balanza analítica', 'Balanza de precisión', 'Espectrofotómetro UV-Visible',
            'Espectrómetro de absorción atómica (AAS)', 'Cromatógrafo de gases', 'Cromatógrafo líquido de alta resolución (HPLC)', 'pH-metro', 'Conductímetro',
            'Refractómetro', 'Centrífuga', 'Estufa de secado', 'Mufla', 'Autoclave', 'Incubadora', 'Baño termostático', 'Agitador magnético',
            'Campana de extracción de gases', 'Cabina de flujo laminar', 'Micropipetas', 'Termociclador (PCR)', 'Equipo de electroforesis', 'Osciloscopio', 'Multímetro',
            'Generador de funciones', 'Telescopio', 'Estación meteorológica',
        ],
        metodos: [
            'Preparación de soluciones y diluciones', 'Titulación (volumetría)', 'Espectrofotometría', 'Cromatografía', 'Destilación', 'Extracción y filtración',
            'Microscopía', 'Siembra y recuento microbiológico', 'Tinción de Gram', 'Reacción en cadena de la polimerasa (PCR)', 'Electroforesis', 'Muestreo de suelos y aguas',
            'Trabajo de campo', 'Medición y registro de variables ambientales', 'Calibración de instrumentos', 'Análisis de incertidumbre y error', 'Diseño de experimentos',
            'Análisis estadístico de datos', 'Regresión lineal', 'Análisis de varianza (ANOVA)', 'Pruebas de hipótesis', 'Modelamiento y simulación numérica',
            'Análisis geoespacial', 'Método científico', 'Revisión de literatura científica', 'Elaboración de informes de laboratorio', 'Redacción de artículos científicos',
            'Elaboración de protocolos de laboratorio',
        ],
    },
    salud: {
        nombre: 'Salud',
        conocimientos: [
            'Anatomía humana', 'Fisiología', 'Fisiopatología', 'Patología', 'Farmacología', 'Microbiología y parasitología', 'Inmunología', 'Bioquímica clínica',
            'Salud pública', 'Epidemiología', 'Bioestadística', 'Promoción de la salud', 'Prevención de enfermedades', 'Atención primaria de salud',
            'Salud materno-infantil', 'Salud del adulto mayor', 'Salud ocupacional', 'Salud mental comunitaria', 'Salud bucal', 'Nutrición y dietética',
            'Fundamentos de rehabilitación y fisioterapia', 'Fundamentos de cuidados de enfermería', 'Fundamentos de primeros auxilios',
            'Fundamentos de soporte vital básico', 'Seguridad del paciente', 'Control de infecciones', 'Bioseguridad', 'Bioética', 'Terminología médica',
            'Documentación clínica', 'Gestión de servicios de salud', 'Calidad en salud', 'Salud intercultural', 'Investigación en salud',
            'Fundamentos de atención en emergencias y desastres',
        ],
        software: [
            'Excel', 'Google Sheets', 'SPSS', 'Stata', 'R', 'EpiData', 'REDCap', 'PubMed', 'Zotero', 'Mendeley', 'Historia clínica electrónica (HCE)', 'SIHCE (MINSA)',
            'HISMINSA', 'NetLab', 'Plataformas de telesalud', 'WHO Anthro', 'WHO AnthroPlus', 'RadiAnt DICOM Viewer', 'Google Forms', 'Word', 'PowerPoint', 'Canva',
        ],
        equipos: [
            'Estetoscopio', 'Tensiómetro', 'Pulsioxímetro', 'Termómetro clínico', 'Glucómetro', 'Balanza clínica', 'Tallímetro', 'Cinta antropométrica', 'Infantómetro',
            'Monitor de signos vitales', 'Electrocardiógrafo', 'Desfibrilador externo automático (DEA)', 'Resucitador manual (Ambú)', 'Nebulizador', 'Otoscopio',
            'Oftalmoscopio', 'Martillo de reflejos', 'Bomba de infusión', 'Autoclave', 'Microscopio óptico', 'Centrífuga', 'Analizador hematológico', 'Ecógrafo',
            'Equipo de rayos X', 'Unidad dental', 'Lámpara de fotocurado', 'Equipo de electroterapia', 'Ultrasonido terapéutico',
        ],
        metodos: [
            'Toma de signos vitales', 'Antropometría', 'Valoración nutricional', 'Cálculo de requerimientos nutricionales', 'Anamnesis y entrevista clínica',
            'Fundamentos de triaje', 'Técnicas de asepsia y antisepsia', 'Esterilización y desinfección', 'Manejo de residuos biocontaminados', 'Higiene de manos',
            'Procesamiento de muestras de laboratorio', 'Observación microscópica', 'Consejería en salud', 'Educación para la salud', 'Entrevista motivacional',
            'Visita domiciliaria', 'Campañas de salud', 'Vigilancia epidemiológica', 'Análisis de situación de salud (ASIS)', 'Encuestas de salud',
            'Diseño de estudios epidemiológicos', 'Medicina basada en evidencia', 'Revisión sistemática de literatura', 'Análisis estadístico en salud',
            'Elaboración de materiales educativos', 'Atención centrada en la persona', 'Elaboración de informes y registros de atención',
        ],
    },
    educacion: {
        nombre: 'Educación',
        conocimientos: [
            'Pedagogía', 'Didáctica general', 'Psicología del aprendizaje', 'Desarrollo infantil y adolescente', 'Currículo Nacional de la Educación Básica',
            'Planificación curricular', 'Evaluación de aprendizajes', 'Didáctica de la matemática', 'Didáctica de la comunicación y la lectoescritura',
            'Didáctica de las ciencias', 'Didáctica de las ciencias sociales', 'Educación inicial', 'Educación primaria', 'Educación secundaria', 'Educación superior',
            'Educación inclusiva', 'Atención a la diversidad', 'Convivencia escolar', 'Tutoría y orientación educativa', 'Fundamentos de orientación vocacional',
            'Gestión educativa', 'Liderazgo pedagógico', 'Investigación educativa', 'Educación intercultural bilingüe', 'Educación ambiental', 'Educación emocional',
            'Tecnología educativa', 'Educación virtual', 'Psicomotricidad', 'Estimulación temprana', 'Educación artística', 'Educación física', 'Normativa educativa',
            'Educación para el trabajo',
        ],
        software: [
            'Google Classroom', 'Moodle', 'Canvas LMS', 'Microsoft Teams', 'Zoom', 'Google Meet', 'Google Forms', 'Microsoft Forms', 'Canva', 'Genially', 'Kahoot',
            'Mentimeter', 'Padlet', 'Wordwall', 'Educaplay', 'Liveworksheets', 'Edpuzzle', 'Nearpod', 'H5P', 'ClassDojo', 'Scratch', 'Miro', 'SIAGIE', 'PerúEduca',
            'Word', 'Excel', 'PowerPoint', 'OBS Studio',
        ],
        equipos: [
            'Pizarra interactiva', 'Proyector multimedia', 'Tablet educativa', 'Cámara web', 'Micrófono', 'Cámara de documentos', 'Kit de robótica educativa',
            'Impresora 3D', 'Lentes de realidad virtual', 'Equipo de sonido',
        ],
        metodos: [
            'Planificación de sesiones de aprendizaje', 'Elaboración de unidades didácticas', 'Elaboración de programación curricular',
            'Diseño de rúbricas e instrumentos de evaluación', 'Evaluación formativa y retroalimentación', 'Aprendizaje basado en proyectos',
            'Aprendizaje basado en problemas', 'Aprendizaje cooperativo', 'Aula invertida', 'Gamificación', 'Estudio de casos', 'Aprendizaje-servicio',
            'Diseño universal para el aprendizaje (DUA)', 'Enseñanza diferenciada', 'Estrategias de comprensión lectora', 'Elaboración de materiales didácticos',
            'Diseño de cursos virtuales', 'Diseño instruccional (ADDIE)', 'Aplicación de la taxonomía de Bloom', 'Gestión del aula', 'Observación de aula',
            'Monitoreo y acompañamiento pedagógico', 'Tutoría grupal e individual', 'Mediación de conflictos escolares', 'Escuelas para familias',
            'Investigación-acción', 'Diagnóstico pedagógico', 'Análisis de resultados de evaluación',
        ],
    },
    derecho: {
        nombre: 'Derecho y ciencia política',
        conocimientos: [
            'Derecho constitucional', 'Derecho civil', 'Derecho penal', 'Derecho procesal civil', 'Derecho procesal penal', 'Derecho laboral',
            'Derecho administrativo', 'Derecho comercial y societario', 'Derecho tributario', 'Derecho de familia', 'Derecho ambiental', 'Derecho del consumidor',
            'Derecho internacional', 'Derecho comparado', 'Derecho notarial y registral', 'Contratación pública', 'Propiedad intelectual', 'Protección de datos personales',
            'Derechos humanos', 'Argumentación jurídica', 'Fundamentos de conciliación y arbitraje', 'Ciencia política', 'Teoría política', 'Sistemas electorales',
            'Políticas públicas', 'Gestión pública', 'Presupuesto público', 'Control gubernamental', 'Gobernabilidad y descentralización', 'Transparencia y gobierno abierto',
            'Ética pública', 'Relaciones internacionales', 'Diplomacia y política exterior', 'Comunicación política', 'Metodología de la investigación',
        ],
        software: [
            'SPIJ', 'Consulta de Expedientes Judiciales (CEJ)', 'SINOE', 'Mesa de Partes Electrónica del Poder Judicial', 'Servicio de Publicidad Registral en Línea (SPRL)', 'SEACE',
            'PLADICOP', 'SIAF-SP', 'vLex', 'LP Pasión por el Derecho', 'Firma Perú (DNIe)', 'Plataforma Digital Única del Estado Peruano (gob.pe)',
            'Adobe Acrobat', 'Word', 'Excel', 'PowerPoint', 'Zotero', 'Mendeley',
            'SPSS', 'Stata', 'R',
        ],
        equipos: [
            'Escáner de documentos', 'Lector de DNI electrónico', 'Grabadora de audio', 'Micrófono', 'Equipo de videoconferencia',
        ],
        metodos: [
            'Redacción jurídica', 'Elaboración de contratos', 'Elaboración de informes legales', 'Investigación jurídica', 'Análisis de jurisprudencia', 'Interpretación jurídica',
            'Estudio de casos legales', 'Revisión de expedientes', 'Debida diligencia legal', 'Cumplimiento normativo', 'Técnicas de negociación', 'Oratoria y debate',
            'Análisis de políticas públicas', 'Mapeo de actores', 'Marco lógico', 'Método comparado', 'Técnica legislativa', 'Encuestas de opinión',
            'Análisis estadístico de datos', 'Revisión de literatura', 'Elaboración de informes de investigación',
        ],
    },
    psicologia: {
        nombre: 'Psicología, trabajo social y ciencias sociales',
        conocimientos: [
            'Psicología general', 'Psicología del desarrollo', 'Psicología social', 'Psicología comunitaria', 'Psicología educativa', 'Psicología organizacional',
            'Psicología clínica', 'Psicometría', 'Fundamentos de psicopatología', 'Fundamentos de evaluación psicológica', 'Fundamentos de intervención en crisis', 'Fundamentos de neuropsicología',
            'Salud mental comunitaria', 'Ética profesional', 'Trabajo social', 'Intervención social y comunitaria', 'Programas sociales', 'Políticas sociales',
            'Sistema de Focalización de Hogares (SISFOH)', 'Trabajo con familias', 'Desarrollo comunitario', 'Género e igualdad', 'Interculturalidad', 'Derechos de niñas, niños y adolescentes',
            'Inclusión social', 'Sociología', 'Antropología', 'Teoría social', 'Desigualdad y pobreza', 'Demografía',
            'Metodología de la investigación social', 'Estadística aplicada a las ciencias sociales',
        ],
        software: [
            'SPSS', 'Stata', 'R', 'JASP', 'jamovi', 'NVivo',
            'ATLAS.ti', 'MAXQDA', 'Excel', 'Google Forms', 'Zotero', 'Mendeley',
            'Word', 'PowerPoint', 'Canva', 'PsychoPy', 'KoboToolbox',
        ],
        equipos: [
            'Grabadora de audio', 'Cámara de video', 'Cámara fotográfica', 'Micrófono', 'Tablet para trabajo de campo', 'Equipo de videoconferencia',
        ],
        metodos: [
            'Entrevista semiestructurada', 'Observación participante', 'Historia de vida', 'Grupo focal', 'Encuestas', 'Diseño de cuestionarios',
            'Etnografía', 'Estudio de casos', 'Análisis cualitativo', 'Análisis documental', 'Análisis estadístico de datos', 'Diagnóstico social',
            'Elaboración de fichas e informes sociales', 'Visita domiciliaria', 'Dinámicas grupales', 'Diseño de talleres psicoeducativos', 'Entrevista motivacional', 'Mapeo de actores',
            'Elaboración de proyectos sociales', 'Marco lógico', 'Sistematización de experiencias', 'Diseño de investigación', 'Revisión de literatura', 'Elaboración de informes de investigación',
        ],
    },
    comunicacion: {
        nombre: 'Comunicación, marketing y diseño',
        conocimientos: [
            'Teoría de la comunicación', 'Comunicación social', 'Semiótica', 'Periodismo', 'Periodismo de datos', 'Ética de la comunicación',
            'Comunicación corporativa', 'Comunicación interna', 'Relaciones públicas', 'Comunicación de crisis', 'Comunicación para el desarrollo', 'Comunicación política',
            'Lenguaje audiovisual', 'Narrativa transmedia', 'Marketing', 'Marketing digital', 'Marketing de contenidos', 'Comportamiento del consumidor',
            'Investigación de mercados', 'Branding', 'Publicidad', 'Publicidad digital', 'Analítica web', 'Posicionamiento en buscadores (SEO)',
            'Derechos de autor', 'Diseño gráfico', 'Teoría del color', 'Tipografía', 'Composición visual', 'Diseño editorial',
            'Experiencia de usuario (UX)', 'Diseño de interfaces (UI)', 'Accesibilidad digital', 'Fotografía', 'Animación', 'Ilustración',
            'Dirección de arte', 'Diseño de envases y empaques', 'Diseño industrial', 'Diseño de moda', 'Diseño textil', 'Historia del arte y del diseño',
        ],
        software: [
            'Adobe Photoshop', 'Adobe Illustrator', 'Adobe InDesign', 'Adobe Premiere Pro', 'Adobe After Effects', 'Adobe Lightroom',
            'Adobe Audition', 'DaVinci Resolve', 'CapCut', 'Audacity', 'Figma', 'Canva',
            'Affinity', 'Blender', 'SolidWorks', 'Fusion 360', 'Rhinoceros', 'Procreate',
            'WordPress', 'HTML', 'CSS', 'Google Analytics', 'Google Search Console', 'Google Ads', 'Meta Business Suite', 'Meta Ads Manager',
            'Metricool', 'Mailchimp', 'Looker Studio', 'Google Trends', 'Excel', 'PowerPoint',
        ],
        equipos: [
            'Cámara fotográfica', 'Cámara de video', 'Trípode', 'Estabilizador (gimbal)', 'Micrófono', 'Grabadora de audio',
            'Audífonos de monitoreo', 'Mezcladora de audio', 'Kit de iluminación', 'Teleprompter', 'Tableta gráfica', 'Dron',
            'Equipo de transmisión en vivo', 'Impresora de gran formato', 'Impresora 3D', 'Máquina de coser',
        ],
        metodos: [
            'Redacción periodística', 'Redacción publicitaria', 'Redacción para web', 'Entrevista periodística', 'Investigación periodística', 'Verificación de datos',
            'Elaboración de notas de prensa', 'Elaboración de planes de comunicación', 'Elaboración de planes de marketing', 'Estrategia de contenidos', 'Calendario editorial', 'Gestión de redes sociales',
            'Storytelling', 'Guion audiovisual', 'Storyboard', 'Producción de podcast', 'Edición de video', 'Edición de audio',
            'Edición fotográfica', 'Segmentación y buyer persona', 'Diseño de campañas publicitarias', 'Email marketing', 'Marketing de influencers', 'Pruebas A/B',
            'Design thinking', 'Investigación de usuarios', 'Wireframing y prototipado', 'Pruebas de usabilidad', 'Arquitectura de información', 'Diseño de identidad visual',
            'Elaboración de manuales de marca', 'Mapa del recorrido del cliente', 'Brief creativo', 'Patronaje',
        ],
    },
    agropecuaria: {
        nombre: 'Agropecuaria, forestal, pesquera y veterinaria',
        conocimientos: [
            'Agronomía', 'Fisiología vegetal', 'Edafología', 'Fertilidad y nutrición de cultivos', 'Fitopatología', 'Entomología agrícola',
            'Manejo integrado de plagas', 'Riego y drenaje', 'Producción de cultivos', 'Fruticultura', 'Horticultura', 'Cultivos andinos',
            'Agroecología', 'Agricultura orgánica', 'Agricultura de precisión', 'Mejoramiento genético de plantas', 'Manejo poscosecha', 'Zootecnia',
            'Nutrición animal', 'Producción animal', 'Mejoramiento genético animal', 'Reproducción animal', 'Pastos y forrajes', 'Anatomía y fisiología animal',
            'Sanidad animal', 'Parasitología veterinaria', 'Epidemiología veterinaria', 'Fundamentos de patología veterinaria', 'Fundamentos de farmacología veterinaria', 'Fundamentos de clínica y cirugía veterinaria',
            'Salud pública veterinaria', 'Inocuidad de los alimentos', 'Bienestar animal', 'Silvicultura', 'Dasometría y medición forestal', 'Manejo forestal',
            'Fauna silvestre', 'Agroforestería', 'Conservación de bosques', 'Legislación forestal y de fauna silvestre', 'Prevención y control de incendios forestales', 'Servicios ecosistémicos',
            'Economía agraria', 'Extensión agraria', 'Gestión de empresas agropecuarias', 'Cambio climático y agricultura', 'Acuicultura', 'Biología de organismos acuáticos',
            'Ecología acuática', 'Recursos hidrobiológicos', 'Pesca y gestión pesquera',
        ],
        software: [
            'QGIS', 'ArcGIS', 'Google Earth Pro', 'Google Earth Engine', 'AutoCAD', 'R',
            'Python', 'InfoStat', 'CROPWAT', 'AquaCrop', 'SNIFFS', 'SINIA',
            'SIGIA (SENASA)', 'KoboToolbox', 'Excel', 'Word', 'PowerPoint',
        ],
        equipos: [
            'Microscopio', 'Estereomicroscopio', 'Balanza analítica', 'Medidor de pH', 'Conductivímetro', 'Refractómetro',
            'Medidor de humedad del suelo', 'Medidor de oxígeno disuelto', 'Barreno de suelos', 'Estación meteorológica', 'Pluviómetro', 'Receptor GPS',
            'Clinómetro', 'Hipsómetro', 'Cinta diamétrica', 'Brújula', 'Equipo de riego por goteo', 'Autoclave',
            'Incubadora', 'Ecógrafo veterinario', 'Dron', 'Tractor agrícola', 'Motosierra',
        ],
        metodos: [
            'Muestreo de suelos', 'Análisis de suelos', 'Propagación e injertación de plantas', 'Identificación de plagas y enfermedades', 'Control biológico', 'Elaboración de compost',
            'Diseño de sistemas de riego', 'Cálculo de balance hídrico', 'Diseño de ensayos de campo', 'Análisis estadístico de datos', 'Formulación de raciones', 'Evaluación de pasturas',
            'Manejo reproductivo', 'Registros productivos', 'Elaboración de planes de bioseguridad', 'Planificación de programas de vacunación y sanidad animal', 'Necropsia', 'Inspección sanitaria de alimentos',
            'Evaluación del bienestar animal', 'Inventario forestal', 'Cubicación de madera', 'Elaboración de planes de manejo forestal', 'Teledetección y análisis con SIG', 'Georreferenciación con GPS',
            'Cartografía de predios', 'Cálculo de costos de producción', 'Elaboración de proyectos agropecuarios', 'Diagnóstico rural participativo', 'Facilitación de escuelas de campo', 'Monitoreo de la calidad del agua',
            'Revisión de literatura', 'Elaboración de informes técnicos',
        ],
    },
};
