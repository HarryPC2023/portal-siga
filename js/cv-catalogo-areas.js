// js/cv-catalogo-areas.js — Catálogo de ideas de Habilidades por área profesional (CV Profesional).
// Aún no lo usa ninguna pantalla: el catálogo vive aparte del diseño y se conectará al construir Habilidades.
//
// Reglas acordadas (se pueden variar):
//  1. No duplicar una sugerencia entre categorías cuando es exactamente lo mismo.
//  2. No quitar conceptos relacionados si son conocimientos o actividades distintas.
//  3. «Software y tecnologías» admite programas, lenguajes, frameworks, plataformas y sistemas operativos.
//  4. «Equipos» son dispositivos, instrumentos, máquinas o herramientas físicas; no materiales ni productos elaborados.
//  5. «Métodos y técnicas» admite metodologías, procedimientos, técnicas de análisis y modelos de trabajo.
//  6. Las habilidades personales son un catálogo compartido y no se repiten dentro de cada área.
//  7. Lo que suene a competencia que exige título o colegiatura se redacta como conocimiento.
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
    // Pendientes de revisión con Harry (se agregan al cerrar cada una):
    // salud (Salud),
    // educacion (Educación), derecho (Derecho y ciencias sociales, incluye Psicología y Trabajo social), comunicacion (Comunicación, marketing y diseño).
};
