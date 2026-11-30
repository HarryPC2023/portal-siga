// js/entrevista-contenido.js — Banco de preguntas de «Prepárate para tu Entrevista».
//
// Las pantallas NUNCA leen este archivo directamente: piden el banco con obtenerBanco().
// Hoy los datos vienen de aquí (3 preguntas provisionales con la forma FINAL de la ficha).
// Cuando el banco pase a Supabase (tabla entrevista_preguntas) solo cambia obtenerBanco(); las pantallas no se tocan.
//
// Forma de una pregunta (las columnas filtrables van arriba; lo narrativo va en `ficha`, que será el jsonb de Supabase):
//   id, tipo ('general' | 'tecnica'), categoria, pregunta, variantes[], competencias[], contexto, orden, estado
//   ficha: { intencion, informacion[], estructura, preguntasGuia[], ideasGuia[{ pregunta }], ejemplos[{ perfil, texto }],
//            repreguntas[], rubrica[] }
//
// Reglas de contenido: ningún ejemplo es una respuesta para copiar (son ficticios, de carreras distintas y rotan),
// nada se escribe como si lo hubiera dicho el estudiante y «Cuéntame sobre ti» va sin signos de pregunta (es una indicación).

export const MAX_IDEAS = 4;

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
                { perfil: 'Estudiante ficticia de Administración', texto: 'Me llamó la atención que el equipo trabaja con proyectos de mejora de procesos, porque en mi universidad hice un trabajo parecido y me gustó mucho. Quiero ver cómo se aplica en una operación real y aportar con orden y ganas de aprender.' },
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
        orden: 3,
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
];

const copia = (x) => JSON.parse(JSON.stringify(x));

// ÚNICA puerta de entrada al banco. Hoy lee este archivo; después leerá Supabase y devolverá la misma forma.
export async function obtenerBanco() {
    return { categorias: copia(CATEGORIAS), estructuras: copia(ESTRUCTURAS), preguntas: copia(PREGUNTAS).sort((a, b) => a.orden - b.orden) };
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
        if (!cats.has(p.categoria)) problemas.push(`${p.id}: categoría inexistente (${p.categoria})`);
        const f = p.ficha || {};
        if (!f.intencion) problemas.push(`${p.id}: falta intención`);
        if (!(f.estructura in banco.estructuras)) problemas.push(`${p.id}: estructura inexistente (${f.estructura})`);
        if (!Array.isArray(f.ideasGuia) || f.ideasGuia.length < 1 || f.ideasGuia.length > MAX_IDEAS) problemas.push(`${p.id}: ideasGuia debe tener entre 1 y ${MAX_IDEAS}`);
        if (!Array.isArray(f.ejemplos) || !f.ejemplos.length) problemas.push(`${p.id}: falta al menos un ejemplo`);
    }
    return problemas;
}
