(function () {
  'use strict';
  const SLUG = 'mcd', EVAL = 'es', PERIODO = '2026-1', USE_HASH = true;
  const CURSO = 'Modelado Conceptual de Datos';
  const ETQ_CAB = 'ES · susti';
  const ARTE = "<svg viewBox=\"0 0 200 200\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\"><rect x=\"20\" y=\"30\" width=\"70\" height=\"44\" rx=\"8\"/><rect x=\"110\" y=\"30\" width=\"70\" height=\"44\" rx=\"8\"/><rect x=\"65\" y=\"126\" width=\"70\" height=\"44\" rx=\"8\"/><path d=\"M55 74v26h90V74M100 100v26\"/></svg>";
  const DATOS = {
 "portada": {
  "titulo": "Asesoría del examen sustitutorio",
  "curso": "Modelado Conceptual de Datos",
  "lema": "Teoría resumida y las 9 preguntas del caso Sistema Académico, listas para practicar.",
  "chips": [
   "Susti 2026-1",
   "9 preguntas resueltas",
   "Ponte a prueba"
  ],
  "principal": {
   "texto": "Empezar por la teoría",
   "ir": [
    "teoria",
    null
   ]
  },
  "secundario": {
   "texto": "Ir a la práctica",
   "ir": [
    "practica",
    null
   ]
  }
 },
 "paginas": [
  {
   "id": "inicio",
   "nombre": "Inicio",
   "tipo": "inicio",
   "bloques": [
    {
     "t": "tarjetas",
     "titulo": "Qué hay aquí",
     "cols": 3,
     "v": "bv-contorno vc-ciclo",
     "items": [
      {
       "k": 1,
       "etq": "Resumen",
       "titulo": "Teoría",
       "html": "Todo el curso en 6 bloques compactos (EP y EF incluidos).",
       "ir": [
        "teoria",
        null
       ]
      },
      {
       "k": 2,
       "etq": "Práctica",
       "titulo": "Las 9 preguntas del susti",
       "html": "Cada respuesta corta, con su gráfico para mostrar u ocultar.",
       "ir": [
        "practica",
        null
       ]
      },
      {
       "k": 3,
       "etq": "Inferencia",
       "titulo": "Preguntas probables",
       "html": "8 preguntas posibles sobre el mismo caso.",
       "ir": [
        "probables",
        null
       ]
      },
      {
       "k": 4,
       "etq": "Cierre",
       "titulo": "Ponte a prueba",
       "html": "10 preguntas con 3 decisiones cada una.",
       "ir": [
        "defensa",
        null
       ]
      },
      {
       "k": 1,
       "etq": "Poco tiempo",
       "titulo": "Me quedan pocas horas",
       "html": "Ve a la plantilla de respuesta y a la 1.c, que vale 4 puntos.",
       "ir": [
        "practica",
        "plantilla"
       ]
      }
     ]
    },
    {
     "t": "aviso",
     "tipo": "tip",
     "titulo": "Cómo practicar",
     "html": "<p>Responde en papel con la plantilla, y recién entonces abre el gráfico para comparar.</p>"
    },
    {
     "t": "aviso",
     "tipo": "obs",
     "titulo": "Alcance",
     "html": "<p>El caso Sistema Académico casi no cambia; cambian las preguntas. Las respuestas son propuestas de solución, no validadas por el profesor.</p>"
    }
   ]
  },
  {
   "id": "teoria",
   "nombre": "Teoría",
   "tipo": "contenido",
   "titulo": "Teoría",
   "intro": "Todo lo que necesitas del curso, en 6 bloques.",
   "bloques": [
    {
     "t": "acordeon",
     "v": "bv-filo vc-ciclo",
     "items": [
      {
       "id": "t-modelo",
       "k": 1,
       "titulo": "1 · Modelo robusto, entidad y relación",
       "etq": "Base",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">Sistema y modelo robusto</span><p>Un sistema son datos más procesos, y los procesos son función de los datos: <b>Sistema = F(Datos)</b>. El <b>modelo robusto</b> (metamodelo) es el conjunto de entidades y relaciones que no cambia aunque el negocio cambie; lo que cambia son los valores de los parámetros.</p></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Entidad y relación</span><p><b>Entidad = semántica de sus atributos.</b> <b>Relación = semántica de sus entidades.</b> Principio semántico: los atributos de una entidad no pueden pertenecer a otra.</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Elemento</th><th scope=\"col\">Identificador único (IU)</th></tr></thead><tbody><tr><td>Entidad</td><td>Su propia llave (AKEY)</td></tr><tr><td>Relación</td><td>Concatenación de las IU de las entidades que relaciona</td></tr></tbody></table></div></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Atributos estáticos y dinámicos</span><p><b>Estático:</b> describe al objeto y no se recalcula (parque, parámetro, tipología). <b>Dinámico:</b> cambia por eventos: valor actual = valor anterior + valor del evento.</p></div><div class=\"v-punteado vc4\"><b>Error frecuente:</b> poner en una entidad un atributo que describe a otra, o guardar como atributo fijo algo que cambia con cada evento.</div>"
      },
      {
       "id": "t-catalogo",
       "k": 2,
       "titulo": "2 · Catálogo, parque, cuentas y eventos",
       "etq": "Base",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">Catálogo y parque</span><p>El <b>catálogo</b> tipifica (es la clase); el <b>parque</b> guarda los objetos y las transacciones consumadas (es la instancia). Relación catálogo–parque: 1 a n.</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\"></th><th scope=\"col\">Catálogo</th><th scope=\"col\">Parque</th></tr></thead><tbody><tr><td>Qué guarda</td><td>Tipos, reglas, parámetros</td><td>Objetos y hechos ya ocurridos</td></tr><tr><td>Cambia</td><td>Poco</td><td>Con cada evento</td></tr><tr><td>Ejemplo</td><td>CURSO, TIPO-PRUEBA</td><td>ALUMNO, DETALLE-MATRICULA</td></tr></tbody></table></div></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Cuenta</span><p>Acumula saldos: <b>Saldo-new = Saldo-old ± Monto-evento</b>. Tiene bloque identificador, controlador y sintetizador. Una <b>cuenta lote</b> agrupa existencias; un <b>ticket</b> es una cuenta individual por unidad.</p></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Evento</span><p>Hecho consumado. <b>Antes</b> valida condiciones; <b>después</b> ejecuta operaciones que actualizan cuentas (\"moldean\" las cuentas).</p></div><div class=\"v-ficha vc4\"><span class=\"v-pestana\">Ciclo de vida del producto</span><p>Definición → Programación (fabricar, genera tickets) → Venta (asigna ticket) → Entrega (protocolo de pasos). En la universidad: <b>una venta equivale a una matrícula</b>. El calendario (año, mes, día, feriado, laborable) fija las fechas válidas.</p></div><div class=\"v-ficha vc5\"><span class=\"v-pestana\">Tipología</span><p>Rangos Mín–Máx que clasifican (por ejemplo, rangos de promedio ponderado → créditos máximos). Si cambian los valores, cambia el negocio y el software sigue igual.</p></div>"
      },
      {
       "id": "t-reglas",
       "k": 3,
       "titulo": "3 · Reglas de negocio: condiciones, variables y acciones",
       "etq": "Reglas",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">Catálogo de condiciones</span><p>Cada condición compara variables con operador lógico y dice qué hacer si cumple o falla.</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">OPELOG</th><th scope=\"col\">PARAM</th><th scope=\"col\">ACCION-V</th><th scope=\"col\">ACCION-F</th></tr></thead><tbody><tr><td>COND01</td><td>¿VAR cumple la comparación?</td><td>GT, EQ, GE, LT, LE</td><td>Valor o variable</td><td>OK o CONDxx</td><td>NULL o CONDxx</td></tr></tbody></table></div><p><b>OK</b> = conforme; <b>NULL</b> = fallo, se corta; <b>CONDxx</b> = ir a otra condición. Se relaciona con variables por <b>VALIDA</b> (COD-COND, CODVAR, SC).</p></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Catálogo de variables</span><p>CODVAR, DESCRIPCION, CATEGORIA, VALOR.</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Categoría</th><th scope=\"col\">De dónde sale el valor</th></tr></thead><tbody><tr><td>PARQUE</td><td>Consulta al parque (SELECT … WHERE llave = instancia)</td></tr><tr><td>PARAMETRO</td><td>Valor fijo del catálogo</td></tr><tr><td>SALDO</td><td>Cuenta del objeto (por evento, TOT-EVENTO o método)</td></tr></tbody></table></div><p>El motor <b>VALIDAR-RN</b> repite las condiciones hasta que la respuesta sea OK o NULL. Modelo 1: variable contra parámetro. Modelo 2: variable contra variable (SC1 y SC2 ordenan los lados).</p></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Acciones y políticas</span><p>Una acción es un método, una operación, un evento o un cálculo con fórmula. Una <b>política</b> es una decisión ya tomada, modelada como relación selectiva (ejemplo: tipo de evento–canal de atención).</p></div>"
      },
      {
       "id": "t-transaccion",
       "k": 4,
       "titulo": "4 · Operaciones, métodos y transacciones",
       "etq": "Procesos",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">De la misión a los métodos</span><p>Misión → funciones → <b>operaciones de negocio</b> (unidad mínima) → <b>métodos</b> (crear, actualizar, eliminar, leer). Cada operación suele tener dos métodos: grabar la relación del evento con la entidad y actualizar la entidad.</p></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Transacción y macro-evento</span><p><b>Transacción</b> = operaciones en secuencia (TRAN, OPENEG, SEC). Un <b>macro-evento</b> contiene eventos hijos; la sesión de clase es un macro-evento (inicia, ubica aula, compensa).</p></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Cascada</span><p>Función → evento → operación → método → parque. Al explicar una operación, siempre baja hasta qué se lee y qué se actualiza.</p></div>"
      },
      {
       "id": "t-tipologias",
       "k": 5,
       "titulo": "5 · Tipologías y tipos de relación",
       "etq": "Modelo",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">Relación recursiva</span><p>La entidad se relaciona consigo misma. Ejemplo: CURSO–PRE-REQUISITO con CURSO y CURSO-P.</p></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Relación múltiple</span><p>Más de dos entidades en una sola relación. CLASE-ACADEMICA = CURSO × SECCION; es dependiente de ambas.</p></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Cuatro categorías de relación</span><p>1 conecta entidades catálogo o parque · 2 detalla · 3 historial · 4 catálogo–parque.</p></div>"
      },
      {
       "id": "t-academico",
       "k": 6,
       "titulo": "6 · El caso académico y las tablas del profesor",
       "etq": "Caso",
       "html": "<div class=\"v-ficha vc1\"><span class=\"v-pestana\">Qué se vende y qué se entrega</span><p>Producto = <b>clase</b> (curso × sección). Programarla es fabricarla; los cupos son las existencias; las sesiones son tickets individuales. Matrícula = venta de cupos. Evaluación = entrega.</p></div><div class=\"v-ficha vc2\"><span class=\"v-pestana\">Sílabo, prerrequisito, sección</span><p>El <b>sílabo</b> fija la secuencia de temas con tipo de aula y de docente. El <b>prerrequisito</b> es una relación recursiva de curso. La <b>sección</b> agrupa alumnos con un perfil y tiene cupo mínimo y máximo.</p></div><div class=\"v-ficha vc3\"><span class=\"v-pestana\">Matrícula y evaluación</span><p>La matrícula valida condiciones (prerrequisitos, cupos) y afecta cuentas. La evaluación sigue un protocolo: aplicación o entrega, calificación, reclamo, revisión y registro de nota.</p></div><div class=\"v-ficha vc4\"><span class=\"v-pestana\">Tabla TIPO-PRUEBA (profesor)</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">TIPO</th><th scope=\"col\">SUBTIPO</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">COBERTURA</th><th scope=\"col\">DURACION</th><th scope=\"col\">PLAZO-RESULT</th><th scope=\"col\">PLAZO-RECLAMO</th><th scope=\"col\">PLAZO-RSLT-RECL</th><th scope=\"col\">ELIMINA</th></tr></thead><tbody><tr><td>E01</td><td>1</td><td>EXAMEN PARCIAL</td><td>50%</td><td>90</td><td>72</td><td>48</td><td>24</td><td>0%</td></tr><tr><td>E01</td><td>2</td><td>EXAMEN FINAL</td><td>50%</td><td>90</td><td>72</td><td>48</td><td>24</td><td>0%</td></tr><tr><td>E01</td><td>3</td><td>SUSTITUTORIO</td><td>100%</td><td>90</td><td>48</td><td>48</td><td>24</td><td>0%</td></tr><tr><td>P01</td><td>1</td><td>PRACTICA DIRIGIDA</td><td>20%</td><td>180</td><td>72</td><td>48</td><td>24</td><td>25%</td></tr><tr><td>P01</td><td>2</td><td>PRACTICA CALIFICADA</td><td>20%</td><td>90</td><td>72</td><td>48</td><td>24</td><td>25%</td></tr><tr><td>P01</td><td>3</td><td>TALLER</td><td>20%</td><td>180</td><td>72</td><td>48</td><td>24</td><td>25%</td></tr><tr><td>P01</td><td>4</td><td>LABORATORIO</td><td>20%</td><td>180</td><td>72</td><td>48</td><td>24</td><td>25%</td></tr><tr><td>P01</td><td>5</td><td>MONOGRAFÍA</td><td>100%</td><td>—</td><td>72</td><td>48</td><td>24</td><td>0%</td></tr></tbody></table></div><p>Se eliminan las pruebas de más bajo calificativo; algunos tipos no se eliminan.</p></div><div class=\"v-ficha vc5\"><span class=\"v-pestana\">Tabla SUSTITUTORIO (profesor)</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">CODIGO CLASE</th><th scope=\"col\">CODIGO EXAMEN</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">PRUEBA COMODÍN SUSTITUYE AL PREVIO SUSTITUIBLE</th></tr></thead><tbody><tr><td>CLASE-01</td><td>3</td><td>SUSTITUTORIO</td><td>PARCIAL y FINAL</td></tr><tr><td>CLASE-02</td><td>3</td><td>SUSTITUTORIO</td><td>PARCIAL</td></tr><tr><td>CLASE-03</td><td>3</td><td>SUSTITUTORIO</td><td>FINAL</td></tr><tr><td>CLASE-05</td><td>3</td><td>SUSTITUTORIO</td><td>PARCIAL y FINAL</td></tr></tbody></table></div><p>Cada clase declara si tiene sustitutorio y qué prueba puede sustituir. Los valores se cambian sin tocar el software.</p></div><div class=\"v-punteado vc6\"><b>Inferencia:</b> el susti queda solo si mejora (la mayor de las dos notas) y se considera con PP ≥ 6. Lo primero se confirmó en la asesoría; el umbral 6 no está en el material del profesor.</div>"
      }
     ]
    }
   ]
  },
  {
   "id": "practica",
   "nombre": "Práctica",
   "tipo": "contenido",
   "titulo": "Práctica: las preguntas del susti",
   "intro": "Primero la plantilla; luego cada pregunta.",
   "bloques": [
    {
     "t": "texto",
     "id": "plantilla",
     "html": "<h2>Plantilla de respuesta</h2><div class=\"v-degradado vc3\"><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Si te piden…</th><th scope=\"col\">Responde en este orden</th></tr></thead><tbody><tr><td><b>Entidad</b></td><td>Nombre · atributos (el IU primero) · catálogo o parque · a qué cuenta afecta</td></tr><tr><td><b>Relación</b></td><td>Qué entidades relaciona · su IU (concatenación) · categoría de relación</td></tr><tr><td><b>Evento</b></td><td>Condiciones antes (COND, variables, parámetros) · operaciones después · cuentas que moldea</td></tr><tr><td><b>Operación</b></td><td>Condiciones y acciones · evento que la inicia · operación → métodos → parque</td></tr></tbody></table></div></div>"
    },
    {
     "t": "texto",
     "id": "p-1a",
     "html": "<h2>1.a Sílabo</h2><div class=\"v-enfasis vc2\"><b>1.a Defina las entidades y relaciones del sílabo de un curso.</b><span class=\"pts\">2 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Entidad (catálogo)</th><th scope=\"col\">Atributos</th></tr></thead><tbody><tr><td>CURSO</td><td>COD-CURSO, DESCRIPCION, ORIENTACION, HORAS-SEMANA, CREDITOS</td></tr><tr><td>TEMA</td><td>COD-TEMA, DESCRIPCION, MATERIA</td></tr><tr><td>TIPO-AULA</td><td>COD-TIPO-AULA, DESCRIPCION</td></tr><tr><td>TIPO-DOCENTE</td><td>COD-TIPO-DOCENTE, DESCRIPCION</td></tr></tbody></table></div><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Relación</th><th scope=\"col\">IU</th><th scope=\"col\">Qué dice</th></tr></thead><tbody><tr><td>SILABO</td><td>CURSO + SECUENCIA</td><td>Por cada secuencia del curso: un tema, un tipo de aula y un tipo de docente</td></tr></tbody></table></div><p>La cantidad de sesiones de la clase es la cantidad de SECUENCIA del curso.</p>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-1a",
       "k": 1,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"silabo.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"silabo.webp\" alt=\"Gráfico del sílabo: CURSO, TEMA, TIPO-AULA, TIPO-DOCENTE y la relación SILABO.\"></a><p>Entidades y relación del sílabo. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-1b",
     "html": "<h2>1.b Condición para dar el sustitutorio</h2><div class=\"v-enfasis vc2\"><b>1.b ¿Qué condición debe cumplirse para dar el examen sustitutorio?</b><span class=\"pts\">2 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><span class=\"rotulo\">Catálogo de condiciones</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">OPELOG</th><th scope=\"col\">PARAM</th><th scope=\"col\">ACCION-V</th><th scope=\"col\">ACCION-F</th></tr></thead><tbody><tr><td>COND03</td><td>¿La clase tiene sustitutorio habilitado para la prueba?</td><td>EQ</td><td>S</td><td>OK</td><td>NULL</td></tr><tr><td>COND01</td><td>¿PP ≥ UMBRAL-PP?</td><td>GE</td><td>UMBRAL-PP</td><td>OK</td><td>NULL</td></tr></tbody></table></div><span class=\"rotulo\">Catálogo de variables</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">CODVAR</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">CATEGORIA</th><th scope=\"col\">VALOR</th></tr></thead><tbody><tr><td>HAB-SUSTI</td><td>Existe fila en SUSTITUTORIO para la clase y la prueba</td><td>PARQUE</td><td>SELECT 'S' FROM SUSTITUTORIO WHERE CODIGO-CLASE = clase AND PRUEBA-SUSTITUIBLE = prueba</td></tr><tr><td>PP</td><td>Promedio ponderado del alumno en la clase</td><td>SALDO</td><td>Cuenta ALUMNO-CLASE</td></tr><tr><td>UMBRAL-PP</td><td>Nota mínima para considerar el susti</td><td>PARAMETRO</td><td>6</td></tr></tbody></table></div><span class=\"rotulo\">Relación VALIDA</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">CODVAR</th><th scope=\"col\">SC</th></tr></thead><tbody><tr><td>COND03</td><td>HAB-SUSTI</td><td>1</td></tr><tr><td>COND01</td><td>PP</td><td>1</td></tr><tr><td>COND01</td><td>UMBRAL-PP</td><td>2</td></tr></tbody></table></div><span class=\"rotulo\">Tabla del profesor</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">CODIGO CLASE</th><th scope=\"col\">CODIGO EXAMEN</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">PRUEBA SUSTITUIBLE</th></tr></thead><tbody><tr><td>CLASE-01</td><td>3</td><td>SUSTITUTORIO</td><td>PARCIAL y FINAL</td></tr><tr><td>CLASE-02</td><td>3</td><td>SUSTITUTORIO</td><td>PARCIAL</td></tr></tbody></table></div><div class=\"v-punteado vc4\"><b>Inferencia:</b> PP ≥ UMBRAL-PP con valor 6 (regla UNI que el profesor no ha confirmado). COND03 sí sale de su tabla SUSTITUTORIO.</div>"
    },
    {
     "t": "texto",
     "id": "p-1c",
     "html": "<h2>1.c Operación para calcular la nota final con o sin susti</h2><div class=\"v-enfasis vc2\"><b>1.c Defina la operación de negocio que calcula la nota final, con o sin sustitutorio.</b><span class=\"pts\">4 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><span class=\"rotulo\">Condiciones</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">OPELOG</th><th scope=\"col\">PARAM</th><th scope=\"col\">ACCION-V</th><th scope=\"col\">ACCION-F</th></tr></thead><tbody><tr><td>COND02</td><td>¿ASISTENCIA-PCT &gt; P-ASIST?</td><td>GT</td><td>P-ASIST</td><td>COND01</td><td>NULL (sin promedio final)</td></tr><tr><td>COND01</td><td>¿PP ≥ UMBRAL-PP?</td><td>GE</td><td>UMBRAL-PP</td><td>COND03</td><td>ACC04</td></tr><tr><td>COND03</td><td>¿La clase tiene susti habilitado y existe NOTA-SUSTI?</td><td>EQ</td><td>S</td><td>ACC03</td><td>ACC04</td></tr></tbody></table></div><span class=\"rotulo\">Acciones</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Acción</th><th scope=\"col\">Qué hace</th></tr></thead><tbody><tr><td>ACC01</td><td>PROM-TIPO por tipo de prueba, eliminando las más bajas si ELIMINABLE-S-N = S, sin bajar de NRO-MIN-PRUEBAS</td></tr><tr><td>ACC02</td><td>PP = Σ (PROM-TIPO × PESO)</td></tr><tr><td>ACC03</td><td>En la prueba sustituible queda la mayor entre su nota y NOTA-SUSTI; se recalcula PF = Σ (PROM-TIPO × PESO)</td></tr><tr><td>ACC04</td><td>PF = PP (inferencia)</td></tr></tbody></table></div><span class=\"rotulo\">Operación → métodos → parque</span><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Elemento</th><th scope=\"col\">Detalle</th></tr></thead><tbody><tr><td>EVT01</td><td>INICIA CIERRE DE NOTAS</td></tr><tr><td>OP01</td><td>CALCULAR PROMEDIO FINAL</td></tr><tr><td>MET01</td><td>asistencia-pct = COUNT(asistió) / COUNT(*) FROM ASISTENCIA</td></tr><tr><td>MET02</td><td>calcular PROM-TIPO</td></tr><tr><td>MET03</td><td>PP = SUMA(PROM-TIPO × PESO)</td></tr><tr><td>MET04</td><td>evaluar susti: mayor de las dos notas</td></tr><tr><td>MET05</td><td>asignar PROMEDIO-FINAL y CON-SUSTI-S-N en ALUMNO-CLASE</td></tr></tbody></table></div><div class=\"v-punteado vc4\"><b>Inferencias:</b> PP ≥ 6, ACC04 y el pseudo-SQL. «Queda la mayor de las dos notas» se confirmó en la asesoría; no figura en el material del profesor.</div>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-1c",
       "k": 3,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"flujo-promedio.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"flujo-promedio.webp\" alt=\"Flujo del cálculo del promedio final con o sin sustitutorio.\"></a><p>Flujo de decisión del promedio final. Toca la imagen para abrirla en grande.</p></div><div class=\"graf\"><a href=\"operacion-metodos.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"operacion-metodos.webp\" alt=\"Operación, métodos y parque del promedio final.\"></a><p>Operación → métodos → parque. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-1d",
     "html": "<h2>1.d Curso prerrequisito</h2><div class=\"v-enfasis vc2\"><b>1.d ¿Cómo modela el curso prerrequisito?</b><span class=\"pts\">1 pt</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Relación</th><th scope=\"col\">IU</th><th scope=\"col\">Tipo</th></tr></thead><tbody><tr><td>CURSO-PRE-REQUISITO (CURSO, CURSO-P)</td><td>CURSO + CURSO-P</td><td>Recursiva sobre CURSO</td></tr></tbody></table></div><p>«Aprobado» = nota ≥ NOTA-MIN-APROB de la facultad. Para eso: FACULTAD(COD-FACULTAD, DESCRIPCION, NOTA-MIN-APROB), ESPECIALIDAD(COD-ESPECIALIDAD, DESCRIPCION, COD-FACULTAD), PLAN-ESTUDIOS(ESPECIALIDAD, CURSO, CICLO).</p>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-1d",
       "k": 4,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"prerrequisito.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"prerrequisito.webp\" alt=\"Relación recursiva de prerrequisito.\"></a><p>Prerrequisito como relación recursiva. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-1e",
     "html": "<h2>1.e Peso de una prueba</h2><div class=\"v-enfasis vc2\"><b>1.e ¿Cómo se define el peso de una prueba en un sistema de evaluación?</b><span class=\"pts\">1 pt</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Entidad o relación</th><th scope=\"col\">Atributos</th></tr></thead><tbody><tr><td>SISTEMA-EVALUACION</td><td>COD-SIS, DESCRIPCION</td></tr><tr><td>TIPO-PRUEBA</td><td>CODIGO-EVAL, TIPO, SUB-TIPO, COBERTURA, DURACION, PLAZO-ENTREGA, PLAZO-RECLAMO, PLAZO-REVISION, NRO-MIN-PRUEBAS, ELIMINABLE-S-N, PORC-ELIMINAR</td></tr><tr><td>PONDERACION</td><td>COD-SIS + TIPO-PRUEBA → PESO</td></tr><tr><td>SISTEMA-CURSO</td><td>CURSO + COD-SIS</td></tr></tbody></table></div><p>El peso va en PONDERACION, no en TIPO-PRUEBA: el mismo tipo pesa distinto según el sistema.</p>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-1e",
       "k": 5,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"peso-prueba.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"peso-prueba.webp\" alt=\"Sistema de evaluación, tipo de prueba y ponderación.\"></a><p>Peso por sistema y tipo de prueba. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-2a",
     "html": "<h2>2.a Programación de clases y sesiones</h2><div class=\"v-enfasis vc2\"><b>2.a Modele la programación de clases y sesiones de clase.</b><span class=\"pts\">4 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Elemento</th><th scope=\"col\">Definición</th></tr></thead><tbody><tr><td>Catálogo</td><td>PERIODO-ACADEMICO, CRITERIO-SEGMENTACION, SECCION (cupo mín y máx), CLASE (curso × sección), AULA, DOCENTE</td></tr><tr><td>EVENTO-PROGRAMACION</td><td>NRO-EVENTO, FECHA, HORA, ESTADO; programa la clase y detalla las sesiones</td></tr><tr><td>CLASE-PROGRAMADA (cuenta lote)</td><td>NRO-CLASE-PROG, FECHA-INICIO, NRO-SESIONES, ESTADO-CTA</td></tr><tr><td>CUPOS (cuenta)</td><td>CUPOS-INICIO, CUPOS-MATRICULADOS, ESTADO-CTA</td></tr><tr><td>SESION-CLASE (ticket)</td><td>NRO-CLASE-PROG, NRO-SESION, FECHA, HORA-INI, HORA-FIN, COD-AULA</td></tr><tr><td>SESION-DOCENTE / SESION-TEMA</td><td>Docente y tema de cada sesión</td></tr><tr><td>CALENDARIO-RECURSO</td><td>Aula y docente comprometidos por fecha y hora</td></tr></tbody></table></div><p>Las sesiones salen de la secuencia del sílabo; el calendario evita choques de aula y docente.</p>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-2a",
       "k": 6,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"programacion.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"programacion.webp\" alt=\"Programación de clases y sesiones.\"></a><p>Clase programada, cupos y sesiones. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-3a",
     "html": "<h2>3.a Evento de matrícula</h2><div class=\"v-enfasis vc2\"><b>3.a Modele el evento de matrícula (Internet) y el retiro (en persona).</b><span class=\"pts\">3 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Elemento</th><th scope=\"col\">Definición</th></tr></thead><tbody><tr><td>EVENTO-MATRICULA</td><td>NRO-EVENTO, FECHA, HORA, ESTADO</td></tr><tr><td>DETALLE-MATRICULA</td><td>NRO-EVENTO, NRO-CLASE-PROG, COD-ALUMNO</td></tr><tr><td>ALUMNO-CLASE (cuenta)</td><td>COD-ALUMNO, NRO-CLASE-PROG, FECHA-MATRICULA, ESTADO, PP, NOTA-SUSTI, PROMEDIO-FINAL</td></tr><tr><td>POLITICA-CANAL</td><td>MATRICULA → INTERNET · RETIRO → PRESENCIAL</td></tr></tbody></table></div><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Condición</th><th scope=\"col\">Si cumple</th><th scope=\"col\">Si falla</th></tr></thead><tbody><tr><td>COND-M01 · prerrequisitos aprobados (nota ≥ NOTA-MIN-APROB)</td><td>Sigue</td><td>Rechaza</td></tr><tr><td>COND-M02 · cuenta de cupos abierta y cupos disponibles &gt; 0</td><td>Matricula y suma 1 a CUPOS-MATRICULADOS</td><td>Rechaza</td></tr></tbody></table></div>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-3a",
       "k": 7,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"matricula.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"matricula.webp\" alt=\"Evento de matrícula con sus cuentas y catálogos.\"></a><p>Rojo = cuentas, azul = catálogos, amarillo = evento. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-4a",
     "html": "<h2>4.a Evento de evaluación</h2><div class=\"v-enfasis vc2\"><b>4.a Modele el evento de evaluación.</b><span class=\"pts\">2 pts</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Elemento</th><th scope=\"col\">Definición</th></tr></thead><tbody><tr><td>EVENTO-EVALUACION</td><td>NRO-EVENTO, FECHA, HORA, ESTADO</td></tr><tr><td>DETALLE-EVALUACION</td><td>NRO-EVENTO, COD-ALUMNO, NRO-CLASE-PROG, CODIGO-EVAL, NOTA, FECHA-LIM-RECLAMO</td></tr><tr><td>ASISTENCIA</td><td>NRO-CLASE-PROG, NRO-SESION, COD-ALUMNO, ASISTIO-S-N</td></tr><tr><td>ALUMNO-CLASE</td><td>Recibe la nota y el PROMEDIO-FINAL</td></tr></tbody></table></div><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Paso</th><th scope=\"col\">Protocolo</th><th scope=\"col\">Dato que lo gobierna</th></tr></thead><tbody><tr><td>1</td><td>Aplicación o entrega</td><td>DURACION, PLAZO-ENTREGA</td></tr><tr><td>2</td><td>Calificación</td><td>NOTA</td></tr><tr><td>3</td><td>Reclamo</td><td>PLAZO-RECLAMO</td></tr><tr><td>4</td><td>Revisión</td><td>PLAZO-REVISION</td></tr><tr><td>5</td><td>Registro de la nota en la cuenta</td><td>ALUMNO-CLASE</td></tr></tbody></table></div>"
    },
    {
     "t": "acordeon",
     "v": "bv-filo",
     "items": [
      {
       "id": "g-p-4a",
       "k": 8,
       "titulo": "Ver el gráfico de la solución",
       "etq": "Gráfico",
       "html": "<div class=\"graf\"><a href=\"evaluacion.webp\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"evaluacion.webp\" alt=\"Evento de evaluación y su protocolo.\"></a><p>Evento de evaluación. Toca la imagen para abrirla en grande.</p></div>"
      }
     ]
    },
    {
     "t": "texto",
     "id": "p-5",
     "html": "<h2>5 · Semántica de Clase Académica <span class=\"pts\">1 pt</span></h2><div class=\"v-enfasis vc2\"><b>5 Defina la semántica de Clase Académica.</b><span class=\"pts\">1 pt</span></div><p class=\"muted\"><b>Propuesta de solución</b> (no validada por el profesor).</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Lado</th><th scope=\"col\">Semántica</th></tr></thead><tbody><tr><td>Técnico</td><td>Servicio de formación que sintetiza un curso, con su sílabo, en una sección de alumnos; se programa en un periodo académico y se desarrolla en las sesiones que fija el sílabo, cada una con tipo de aula y tipo de docente; se controla la asistencia y se evalúa según el sistema de evaluación del curso.</td></tr><tr><td>Comercial</td><td>Se ofrece como cupos de matrícula, con un mínimo de alumnos para abrirse y un máximo para cerrar la matrícula; se obtiene solo por Internet (los retiros, en persona), con los prerrequisitos aprobados, en las fechas del periodo programado y según disponibilidad de aulas y docentes.</td></tr></tbody></table></div>"
    }
   ]
  },
  {
   "id": "probables",
   "nombre": "Preguntas probables",
   "tipo": "contenido",
   "titulo": "Preguntas probables",
   "intro": "Mismas reglas, otras preguntas.",
   "bloques": [
    {
     "t": "aviso",
     "tipo": "obs",
     "titulo": "Son propuestas",
     "html": "<p>Estas 8 preguntas son mi inferencia sobre el mismo caso; no vienen del profesor. Practica el método, no memorices la respuesta.</p>"
    },
    {
     "t": "acordeon",
     "v": "bv-punteado vc-ciclo",
     "items": [
      {
       "id": "q1",
       "k": 1,
       "titulo": "1 · Límite de créditos en la matrícula",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc1\"><p><b>Pregunta:</b> ¿Cómo limita la matrícula la cantidad de créditos según el promedio ponderado?</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">OPELOG</th><th scope=\"col\">PARAM</th><th scope=\"col\">ACCION-V</th><th scope=\"col\">ACCION-F</th></tr></thead><tbody><tr><td>CONDIC-01</td><td>¿PROM-POND ≤ 10?</td><td>LE</td><td>10</td><td>MAXCRE = 16</td><td>CONDIC-02</td></tr><tr><td>CONDIC-02</td><td>¿PROM-POND ≤ 14?</td><td>LE</td><td>14</td><td>MAXCRE = 22</td><td>CONDIC-03</td></tr><tr><td>CONDIC-03</td><td>¿PROM-POND ≤ 16?</td><td>LE</td><td>16</td><td>MAXCRE = 26</td><td>CONDIC-04</td></tr><tr><td>CONDIC-04</td><td>¿PROM-POND ≤ 20?</td><td>LE</td><td>20</td><td>MAXCRE = 30</td><td>NULL</td></tr><tr><td>COND-MATR</td><td>¿TOT-CRED-MATR (SC1) ≤ MAXCRE (SC2)?</td><td>LE</td><td>—</td><td>OK</td><td>NULL</td></tr></tbody></table></div><p>PROM-POND y TOT-CRED-MATR son saldos de la cuenta del alumno; los rangos y valores son parámetros.</p></div>"
      },
      {
       "id": "q2",
       "k": 2,
       "titulo": "2 · Prerrequisito como condición de matrícula",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc2\"><p><b>Pregunta:</b> ¿Cómo se valida el prerrequisito al matricular?</p><p>COND-M01: todos los cursos de CURSO-PRE-REQUISITO del curso deben tener nota ≥ NOTA-MIN-APROB en ALUMNO-CLASE. Si falla, el evento se rechaza (NULL).</p></div>"
      },
      {
       "id": "q3",
       "k": 3,
       "titulo": "3 · Retiro de curso",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc3\"><p><b>Pregunta:</b> ¿Cómo se modela el retiro?</p><p>Es otro tipo de EVENTO-MATRICULA (RETIRO), con política de canal PRESENCIAL. Condición: el alumno tiene el curso matriculado. Efecto: cambia el ESTADO de ALUMNO-CLASE y resta 1 a CUPOS-MATRICULADOS.</p></div>"
      },
      {
       "id": "q4",
       "k": 4,
       "titulo": "4 · Sesión de clase y asistencia",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc4\"><p><b>Pregunta:</b> ¿Cómo modela la sesión y la asistencia?</p><p>La sesión es un macro-evento (INICIA-SESION, UBICA-AULA, COMPENSA) con hijos DICTA-DOCENTE, ASISTE-ALUMNO y TRATA-TEMA. ASISTENCIA guarda ASISTIO-S-N por alumno y sesión; las cuentas acumulan sesiones dictadas y asistidas.</p></div>"
      },
      {
       "id": "q5",
       "k": 5,
       "titulo": "5 · Condición para aprobar el curso",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc5\"><p><b>Pregunta:</b> ¿Qué condición define aprobar?</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">COD-COND</th><th scope=\"col\">DESCRIPCION</th><th scope=\"col\">OPELOG</th><th scope=\"col\">PARAM</th><th scope=\"col\">ACCION-V</th><th scope=\"col\">ACCION-F</th></tr></thead><tbody><tr><td>COND-APR</td><td>¿PROMEDIO-FINAL ≥ NOTA-MIN-APROB?</td><td>GE</td><td>NOTA-MIN-APROB</td><td>OK (aprobado)</td><td>NULL (desaprobado)</td></tr></tbody></table></div></div>"
      },
      {
       "id": "q6",
       "k": 6,
       "titulo": "6 · Tipos de prueba y pesos",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc6\"><p><b>Pregunta:</b> ¿Cómo se definen tipos de prueba, cobertura, plazos y eliminación?</p><p>TIPO-PRUEBA guarda cobertura, duración, plazos y PORC-ELIMINAR; PONDERACION asigna el PESO por sistema. Las pruebas de más bajo calificativo se eliminan según el porcentaje, sin bajar de NRO-MIN-PRUEBAS.</p></div>"
      },
      {
       "id": "q7",
       "k": 7,
       "titulo": "7 · Reclamo de nota",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc7\"><p><b>Pregunta:</b> ¿Cómo se controla un reclamo?</p><p>Evento de reclamo dentro de PLAZO-RECLAMO, contado desde FECHA-LIM-RECLAMO de DETALLE-EVALUACION. Condición: la fecha del evento ≤ fecha límite. Resultado: nueva nota revisada dentro de PLAZO-REVISION.</p></div>"
      },
      {
       "id": "q8",
       "k": 8,
       "titulo": "8 · Cuenta del alumno",
       "etq": "Inferencia",
       "html": "<div class=\"v-punteado vc8\"><p><b>Pregunta:</b> ¿Qué cuenta resume al alumno?</p><div class=\"tabla-wrap\"><table><thead><tr><th scope=\"col\">Saldo</th><th scope=\"col\">Para qué sirve</th></tr></thead><tbody><tr><td>TOT-CRED-MATR</td><td>Valida el límite de créditos</td></tr><tr><td>PROM-POND</td><td>Define el máximo de créditos</td></tr><tr><td>Total cursos aprobados/desaprobados</td><td>Estado y repitencia</td></tr><tr><td>Record de asistencia</td><td>Condición de asistencia</td></tr></tbody></table></div></div>"
      }
     ]
    }
   ]
  },
  {
   "id": "defensa",
   "nombre": "Ponte a prueba",
   "tipo": "cierre",
   "titulo": "Ponte a prueba"
  }
 ]
};
  const CIERRE = {
 "titulo": "Ponte a prueba",
 "intro": "Elige una pregunta y responde las 3 decisiones.",
 "nota": "Tu registro queda solo en este navegador.",
 "preguntas": [
  {
   "id": "q1",
   "titulo": "Catálogo, parque y cuentas",
   "desc": "Qué es catálogo, qué es parque y qué es cuenta",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "CLASE y CLASE-PROGRAMADA",
     "intro": "¿Dónde va cada una?",
     "pista": "Catálogo tipifica; parque guarda lo que ya existe.",
     "ops": [
      {
       "html": "CLASE (curso × sección) es catálogo; CLASE-PROGRAMADA es parque (cuenta lote)",
       "ok": 1,
       "explica": "El catálogo tipifica y el parque guarda lo programado."
      },
      {
       "html": "Las dos son catálogo",
       "err": "Confundir catálogo con parque",
       "msg": "La clase programada ya es un objeto con fechas y cupos: es parque.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      },
      {
       "html": "Las dos son parque",
       "err": "Confundir catálogo con parque",
       "msg": "CLASE solo tipifica qué se ofrece; no tiene fechas ni cupos.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      }
     ]
    },
    {
     "titulo": "Los cupos",
     "intro": "¿Cómo se guardan?",
     "pista": "¿El valor cambia con cada evento?",
     "ops": [
      {
       "html": "Cuenta CUPOS: saldo que cambia con cada matrícula",
       "ok": 1,
       "explica": "Saldo-new = Saldo-old + 1 por cada matrícula."
      },
      {
       "html": "Atributo fijo de CLASE",
       "err": "Saldo guardado como atributo estático",
       "msg": "Un valor que cambia con eventos es una cuenta, no un atributo fijo.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      },
      {
       "html": "Parámetro del sistema",
       "err": "Saldo guardado como atributo estático",
       "msg": "Un parámetro no cambia con los eventos.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      }
     ]
    },
    {
     "titulo": "Lote y ticket",
     "intro": "¿Qué es cada nivel?",
     "pista": "Programar es fabricar.",
     "ops": [
      {
       "html": "CLASE-PROGRAMADA es el lote; cada SESION-CLASE es un ticket individual",
       "ok": 1,
       "explica": "El lote agrupa y el ticket individualiza."
      },
      {
       "html": "La sesión es el lote",
       "err": "Cuenta lote y ticket al revés",
       "msg": "El lote es la clase programada; la sesión es la unidad individual.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      },
      {
       "html": "No hay tickets",
       "err": "Olvidar el ticket",
       "msg": "Programar la clase fabrica sus sesiones, que son tickets.",
       "ver": [
        "teoria",
        "t-catalogo"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>Catálogo: CLASE. Parque: CLASE-PROGRAMADA (lote), CUPOS (cuenta) y SESION-CLASE (tickets).</p>",
   "llevate": "Lo que cambia con eventos es cuenta o parque; lo que tipifica es catálogo."
  },
  {
   "id": "q2",
   "titulo": "Condiciones, variables y acciones",
   "desc": "Cómo se escribe una regla de negocio",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p><p>Regla: el promedio final es solo para alumnos con asistencia superior al P% de las sesiones.</p>",
   "bloques": [
    {
     "titulo": "Operador lógico",
     "intro": "¿Qué OPELOG usas para «superior a»?",
     "pista": "«Superior» no incluye el igual.",
     "ops": [
      {
       "html": "GT",
       "ok": 1,
       "explica": "«Superior» es estrictamente mayor."
      },
      {
       "html": "GE",
       "err": "Confundir GT con GE",
       "msg": "GE incluiría el valor igual a P%.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      },
      {
       "html": "LT",
       "err": "Operador invertido",
       "msg": "LT compara hacia abajo.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      }
     ]
    },
    {
     "titulo": "UMBRAL-PP",
     "intro": "¿Qué categoría de variable es?",
     "pista": "¿Cambia con los eventos?",
     "ops": [
      {
       "html": "PARAMETRO (valor fijo del catálogo)",
       "ok": 1,
       "explica": "Se cambia sin tocar el software."
      },
      {
       "html": "SALDO",
       "err": "Parámetro tratado como saldo",
       "msg": "No cambia con eventos.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      },
      {
       "html": "PARQUE",
       "err": "Parámetro tratado como parque",
       "msg": "No es un objeto del parque.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      }
     ]
    },
    {
     "titulo": "Condición que falla",
     "intro": "¿Qué devuelve?",
     "pista": "OK, NULL o CONDxx.",
     "ops": [
      {
       "html": "NULL: el motor VALIDAR-RN se corta",
       "ok": 1,
       "explica": "NULL es fallo; OK es conforme."
      },
      {
       "html": "OK y pasa a la siguiente",
       "err": "OK y NULL confundidos",
       "msg": "OK significa conforme.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      },
      {
       "html": "Reinicia desde COND01",
       "err": "Flujo del motor",
       "msg": "El motor termina con NULL.",
       "ver": [
        "teoria",
        "t-reglas"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>COND02 con OPELOG GT contra P-ASIST; si falla, NULL y no hay promedio final.</p>",
   "llevate": "Condición = variable + operador + parámetro + qué hacer."
  },
  {
   "id": "q3",
   "titulo": "Sílabo",
   "desc": "Entidades y relación del sílabo",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Entidades",
     "intro": "¿Cuáles son catálogo?",
     "pista": "Piensa en tipos, no en objetos.",
     "ops": [
      {
       "html": "CURSO, TEMA, TIPO-AULA, TIPO-DOCENTE",
       "ok": 1,
       "explica": "Tipifican el sílabo."
      },
      {
       "html": "SESION, AULA, DOCENTE",
       "err": "Parque en el catálogo",
       "msg": "Aula y docente reales son parque.",
       "ver": [
        "practica",
        "p-1a"
       ]
      },
      {
       "html": "CLASE, SECCION",
       "err": "Entidades de otra pregunta",
       "msg": "Pertenecen a la programación.",
       "ver": [
        "practica",
        "p-1a"
       ]
      }
     ]
    },
    {
     "titulo": "Relación SILABO",
     "intro": "¿Cuál es su IU?",
     "pista": "El sílabo ordena las sesiones.",
     "ops": [
      {
       "html": "CURSO + SECUENCIA (con TEMA, TIPO-AULA, TIPO-DOCENTE)",
       "ok": 1,
       "explica": "Cada secuencia del curso fija tema, aula y docente tipo."
      },
      {
       "html": "CURSO + TEMA",
       "err": "Falta la secuencia",
       "msg": "Sin SECUENCIA no hay orden.",
       "ver": [
        "practica",
        "p-1a"
       ]
      },
      {
       "html": "CURSO + AULA + DOCENTE",
       "err": "Parque en el sílabo",
       "msg": "Se usan los tipos.",
       "ver": [
        "practica",
        "p-1a"
       ]
      }
     ]
    },
    {
     "titulo": "Número de sesiones",
     "intro": "¿De dónde sale?",
     "pista": "Cuenta las secuencias.",
     "ops": [
      {
       "html": "De la cantidad de SECUENCIA del curso",
       "ok": 1,
       "explica": "Una sesión por secuencia."
      },
      {
       "html": "De HORAS-SEMANA",
       "err": "Dato equivocado",
       "msg": "Las horas no cuentan sesiones.",
       "ver": [
        "practica",
        "p-1a"
       ]
      },
      {
       "html": "De CREDITOS",
       "err": "Dato equivocado",
       "msg": "Los créditos no cuentan sesiones.",
       "ver": [
        "practica",
        "p-1a"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>CURSO, TEMA, TIPO-AULA y TIPO-DOCENTE; relación SILABO con IU CURSO + SECUENCIA.</p>",
   "llevate": "El sílabo define cuántas sesiones tiene la clase y cómo es cada una."
  },
  {
   "id": "q4",
   "titulo": "Condición para dar el sustitutorio",
   "desc": "Habilitación y umbral",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Habilitar el susti",
     "intro": "¿Dónde se declara?",
     "pista": "Mira la tabla del profesor.",
     "ops": [
      {
       "html": "En la tabla SUSTITUTORIO por clase y prueba sustituible",
       "ok": 1,
       "explica": "Es la tabla del profesor."
      },
      {
       "html": "Atributo de ALUMNO",
       "err": "Regla en la entidad equivocada",
       "msg": "Depende de la clase, no del alumno.",
       "ver": [
        "practica",
        "p-1b"
       ]
      },
      {
       "html": "En cada sesión",
       "err": "Regla en la entidad equivocada",
       "msg": "Depende de la clase.",
       "ver": [
        "practica",
        "p-1b"
       ]
      }
     ]
    },
    {
     "titulo": "PP ≥ 6",
     "intro": "¿Cómo se modela?",
     "pista": "Valor fijo del catálogo.",
     "ops": [
      {
       "html": "Condición con parámetro UMBRAL-PP = 6 (inferencia)",
       "ok": 1,
       "explica": "Se cambia sin tocar el software."
      },
      {
       "html": "Constante dentro del programa",
       "err": "Valor escrito dentro del proceso",
       "msg": "Un valor de negocio va como parámetro.",
       "ver": [
        "practica",
        "p-1b"
       ]
      },
      {
       "html": "Saldo de la cuenta",
       "err": "Parámetro tratado como saldo",
       "msg": "No cambia con eventos.",
       "ver": [
        "practica",
        "p-1b"
       ]
      }
     ]
    },
    {
     "titulo": "Si no está habilitado",
     "intro": "¿Qué ocurre?",
     "pista": "NULL = fallo.",
     "ops": [
      {
       "html": "COND03 devuelve NULL: no se considera la nota del susti",
       "ok": 1,
       "explica": "NULL corta la regla."
      },
      {
       "html": "Se considera igual",
       "err": "Condición ignorada",
       "msg": "NULL significa fallo.",
       "ver": [
        "practica",
        "p-1b"
       ]
      },
      {
       "html": "Se pide otra nota",
       "err": "Efecto inventado",
       "msg": "No hay otra acción.",
       "ver": [
        "practica",
        "p-1b"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>COND03 (clase con susti habilitado) y COND01 (PP ≥ UMBRAL-PP), con sus variables y la relación VALIDA.</p>",
   "llevate": "Habilitación por clase y umbral como parámetro."
  },
  {
   "id": "q5",
   "titulo": "Promedio final con o sin susti",
   "desc": "La operación de 4 puntos",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Primer filtro",
     "intro": "¿Qué se valida primero?",
     "pista": "La regla del caso empieza por la asistencia.",
     "ops": [
      {
       "html": "Asistencia &gt; P-ASIST; si falla, NULL",
       "ok": 1,
       "explica": "Sin asistencia no hay promedio."
      },
      {
       "html": "PP ≥ 6",
       "err": "Orden equivocado",
       "msg": "Primero la asistencia.",
       "ver": [
        "practica",
        "p-1c"
       ]
      },
      {
       "html": "Existe susti",
       "err": "Orden equivocado",
       "msg": "Es lo último.",
       "ver": [
        "practica",
        "p-1c"
       ]
      }
     ]
    },
    {
     "titulo": "Cálculo de PP",
     "intro": "¿Cómo se calcula?",
     "pista": "Por tipo, con pesos.",
     "ops": [
      {
       "html": "PROM-TIPO eliminando las más bajas si corresponde y Σ PROM-TIPO × PESO",
       "ok": 1,
       "explica": "Respeta NRO-MIN-PRUEBAS."
      },
      {
       "html": "Promedio simple",
       "err": "Ignorar pesos",
       "msg": "Cada tipo tiene PESO.",
       "ver": [
        "practica",
        "p-1c"
       ]
      },
      {
       "html": "Eliminar siempre",
       "err": "Ignorar ELIMINABLE-S-N",
       "msg": "Algunos tipos no se eliminan.",
       "ver": [
        "practica",
        "p-1c"
       ]
      }
     ]
    },
    {
     "titulo": "Con susti",
     "intro": "¿Qué nota queda?",
     "pista": "Gana la mayor.",
     "ops": [
      {
       "html": "La mayor entre la prueba sustituible y NOTA-SUSTI; luego PF = Σ PROM-TIPO × PESO",
       "ok": 1,
       "explica": "El susti solo ayuda si mejora."
      },
      {
       "html": "Siempre la del susti",
       "err": "Reemplazo sin comparar",
       "msg": "Si es menor, se mantiene la original.",
       "ver": [
        "practica",
        "p-1c"
       ]
      },
      {
       "html": "El promedio de ambas",
       "err": "Regla inventada",
       "msg": "No es el criterio.",
       "ver": [
        "practica",
        "p-1c"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>Condiciones COND02, COND01 y COND03; acciones ACC01 a ACC04; EVT01 → OP01 → MET01 a MET05 → ALUMNO-CLASE.</p>",
   "llevate": "Asistencia, PP, susti y PF en ese orden."
  },
  {
   "id": "q6",
   "titulo": "Prerrequisito y peso",
   "desc": "Dos puntos en una pregunta",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Prerrequisito",
     "intro": "¿Qué tipo de relación es?",
     "pista": "Curso con curso.",
     "ops": [
      {
       "html": "Recursiva: CURSO-PRE-REQUISITO (CURSO, CURSO-P)",
       "ok": 1,
       "explica": "Curso contra curso."
      },
      {
       "html": "Atributo CURSO-PRE en CURSO",
       "err": "Atributo en lugar de relación",
       "msg": "Un curso puede tener varios.",
       "ver": [
        "practica",
        "p-1d"
       ]
      },
      {
       "html": "Entidad nueva sin curso",
       "err": "Relación mal planteada",
       "msg": "Es CURSO con CURSO.",
       "ver": [
        "practica",
        "p-1d"
       ]
      }
     ]
    },
    {
     "titulo": "Aprobado",
     "intro": "¿Con qué nota?",
     "pista": "Parámetro por facultad.",
     "ops": [
      {
       "html": "nota ≥ NOTA-MIN-APROB de la facultad",
       "ok": 1,
       "explica": "Es un parámetro."
      },
      {
       "html": "≥ 10.5 fijo",
       "err": "Valor escrito en el modelo",
       "msg": "Depende de la facultad.",
       "ver": [
        "practica",
        "p-1d"
       ]
      },
      {
       "html": "≥ 6",
       "err": "Umbral de otra regla",
       "msg": "6 es para el susti.",
       "ver": [
        "practica",
        "p-1d"
       ]
      }
     ]
    },
    {
     "titulo": "Peso de una prueba",
     "intro": "¿Dónde va?",
     "pista": "Depende de sistema y tipo.",
     "ops": [
      {
       "html": "En PONDERACION (COD-SIS + TIPO-PRUEBA → PESO)",
       "ok": 1,
       "explica": "El peso depende del sistema."
      },
      {
       "html": "En TIPO-PRUEBA",
       "err": "Peso en la entidad equivocada",
       "msg": "Un tipo pesa distinto según sistema.",
       "ver": [
        "practica",
        "p-1d"
       ]
      },
      {
       "html": "En CURSO",
       "err": "Peso en la entidad equivocada",
       "msg": "Depende del sistema.",
       "ver": [
        "practica",
        "p-1d"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>CURSO-PRE-REQUISITO recursiva; PONDERACION con PESO.</p>",
   "llevate": "Recursiva para prerrequisito; el peso va en la relación."
  },
  {
   "id": "q7",
   "titulo": "Programación de clase y sesiones",
   "desc": "El de 4 puntos",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Producto",
     "intro": "¿Qué se programa?",
     "pista": "Producto = clase.",
     "ops": [
      {
       "html": "La clase (curso × sección) como cuenta lote",
       "ok": 1,
       "explica": "Programar es fabricar."
      },
      {
       "html": "Solo el curso",
       "err": "Falta la sección",
       "msg": "La clase incluye la sección.",
       "ver": [
        "practica",
        "p-2a"
       ]
      },
      {
       "html": "El alumno",
       "err": "Entidad equivocada",
       "msg": "El alumno se matricula después.",
       "ver": [
        "practica",
        "p-2a"
       ]
      }
     ]
    },
    {
     "titulo": "Sesiones",
     "intro": "¿Cómo se generan?",
     "pista": "Las fija el sílabo.",
     "ops": [
      {
       "html": "Tickets SESION-CLASE según la secuencia del sílabo",
       "ok": 1,
       "explica": "Una por secuencia."
      },
      {
       "html": "Una por semana fija",
       "err": "Regla inventada",
       "msg": "Las fija el sílabo.",
       "ver": [
        "practica",
        "p-2a"
       ]
      },
      {
       "html": "Se crean al matricular",
       "err": "Momento equivocado",
       "msg": "Se crean al programar.",
       "ver": [
        "practica",
        "p-2a"
       ]
      }
     ]
    },
    {
     "titulo": "Aula y docente",
     "intro": "¿Cómo se evitan choques?",
     "pista": "Compromete recursos.",
     "ops": [
      {
       "html": "CALENDARIO-RECURSO por fecha y hora",
       "ok": 1,
       "explica": "El recurso queda comprometido."
      },
      {
       "html": "Atributo libre",
       "err": "Sin control de choques",
       "msg": "No controla disponibilidad.",
       "ver": [
        "practica",
        "p-2a"
       ]
      },
      {
       "html": "Solo el aula",
       "err": "Falta el docente",
       "msg": "Docente y aula.",
       "ver": [
        "practica",
        "p-2a"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>Eventos de programación crean CLASE-PROGRAMADA, CUPOS y sesiones con aula, docente y tema.</p>",
   "llevate": "Clase programada = lote; sesión = ticket."
  },
  {
   "id": "q8",
   "titulo": "Matrícula",
   "desc": "Evento de 3 puntos",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Canal",
     "intro": "¿Dónde se declara?",
     "pista": "Tipo de evento y canal.",
     "ops": [
      {
       "html": "POLITICA-CANAL: MATRICULA → INTERNET, RETIRO → PRESENCIAL",
       "ok": 1,
       "explica": "Política = relación selectiva."
      },
      {
       "html": "Atributo del alumno",
       "err": "Política mal modelada",
       "msg": "Es del tipo de evento.",
       "ver": [
        "practica",
        "p-3a"
       ]
      },
      {
       "html": "Dentro del evento",
       "err": "Política mal modelada",
       "msg": "Es una decisión del negocio.",
       "ver": [
        "practica",
        "p-3a"
       ]
      }
     ]
    },
    {
     "titulo": "Condiciones",
     "intro": "¿Cuáles valida?",
     "pista": "Prerrequisito y cupos.",
     "ops": [
      {
       "html": "Prerrequisitos aprobados y cupos disponibles &gt; 0",
       "ok": 1,
       "explica": "Antes de matricular."
      },
      {
       "html": "Solo el pago",
       "err": "Condición inventada",
       "msg": "El caso no habla de pago.",
       "ver": [
        "practica",
        "p-3a"
       ]
      },
      {
       "html": "Solo cupos",
       "err": "Falta el prerrequisito",
       "msg": "Son dos condiciones.",
       "ver": [
        "practica",
        "p-3a"
       ]
      }
     ]
    },
    {
     "titulo": "Efectos",
     "intro": "¿Qué actualiza?",
     "pista": "Cuentas y detalle.",
     "ops": [
      {
       "html": "DETALLE-MATRICULA, ALUMNO-CLASE y CUPOS-MATRICULADOS + 1",
       "ok": 1,
       "explica": "Cuentas moldeadas."
      },
      {
       "html": "Solo el evento",
       "err": "Falta actualizar cuentas",
       "msg": "Las cuentas cambian.",
       "ver": [
        "practica",
        "p-3a"
       ]
      },
      {
       "html": "Solo CLASE",
       "err": "Entidad equivocada",
       "msg": "CLASE no se actualiza.",
       "ver": [
        "practica",
        "p-3a"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>Evento, detalle, cuenta ALUMNO-CLASE, cupos y política de canal.</p>",
   "llevate": "Valida, graba y actualiza cuentas."
  },
  {
   "id": "q9",
   "titulo": "Evaluación",
   "desc": "Evento de 2 puntos",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Protocolo",
     "intro": "¿Qué pasos tiene?",
     "pista": "Cinco pasos.",
     "ops": [
      {
       "html": "Aplicación, calificación, reclamo, revisión y registro",
       "ok": 1,
       "explica": "Cinco pasos en secuencia."
      },
      {
       "html": "Solo calificación",
       "err": "Protocolo incompleto",
       "msg": "Hay reclamo y revisión.",
       "ver": [
        "practica",
        "p-4a"
       ]
      },
      {
       "html": "Registro primero",
       "err": "Orden equivocado",
       "msg": "El registro es al final.",
       "ver": [
        "practica",
        "p-4a"
       ]
      }
     ]
    },
    {
     "titulo": "Plazos",
     "intro": "¿Dónde viven?",
     "pista": "Tipo de prueba.",
     "ops": [
      {
       "html": "En TIPO-PRUEBA; FECHA-LIM-RECLAMO en DETALLE-EVALUACION",
       "ok": 1,
       "explica": "Tipo fija plazos; detalle fija fecha."
      },
      {
       "html": "Todo en el alumno",
       "err": "Atributo en entidad equivocada",
       "msg": "Depende del tipo de prueba.",
       "ver": [
        "practica",
        "p-4a"
       ]
      },
      {
       "html": "Todo en el evento",
       "err": "Atributo en entidad equivocada",
       "msg": "El tipo de prueba los define.",
       "ver": [
        "practica",
        "p-4a"
       ]
      }
     ]
    },
    {
     "titulo": "La nota",
     "intro": "¿Dónde queda?",
     "pista": "Detalle y cuenta.",
     "ops": [
      {
       "html": "En DETALLE-EVALUACION y luego en ALUMNO-CLASE",
       "ok": 1,
       "explica": "Detalle y cuenta."
      },
      {
       "html": "Solo en CURSO",
       "err": "Entidad equivocada",
       "msg": "CURSO no guarda notas.",
       "ver": [
        "practica",
        "p-4a"
       ]
      },
      {
       "html": "Solo en el evento",
       "err": "Falta la cuenta",
       "msg": "La cuenta acumula.",
       "ver": [
        "practica",
        "p-4a"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>EVENTO-EVALUACION, DETALLE-EVALUACION, ASISTENCIA y ALUMNO-CLASE con el protocolo de 5 pasos.</p>",
   "llevate": "Cada paso lo gobierna un dato del tipo de prueba."
  },
  {
   "id": "q10",
   "titulo": "Semántica de Clase Académica",
   "desc": "Definición de 1 punto",
   "tiempo": "3 decisiones · 4 min",
   "enunciado": "<p>Caso: Sistema Académico. Una clase es un curso dictado a una sección en un periodo; se matricula por Internet y se evalúa con pruebas que tienen peso.</p>",
   "bloques": [
    {
     "titulo": "Qué es",
     "intro": "¿Cómo la defines?",
     "pista": "Qué es en la realidad.",
     "ops": [
      {
       "html": "Servicio de formación que sintetiza un curso y su sílabo en una sección de alumnos",
       "ok": 1,
       "explica": "Es lo que se vende."
      },
      {
       "html": "Una tabla con cursos y secciones",
       "err": "Describir la tabla, no el negocio",
       "msg": "La semántica explica qué es en la realidad.",
       "ver": [
        "practica",
        "p-5"
       ]
      },
      {
       "html": "Una lista de alumnos",
       "err": "Concepto equivocado",
       "msg": "Es el servicio.",
       "ver": [
        "practica",
        "p-5"
       ]
      }
     ]
    },
    {
     "titulo": "Lado comercial",
     "intro": "¿Qué incluyes?",
     "pista": "Cómo se obtiene.",
     "ops": [
      {
       "html": "Cupos con mínimo y máximo, matrícula solo por Internet y prerrequisitos aprobados",
       "ok": 1,
       "explica": "Cómo se obtiene."
      },
      {
       "html": "El costo del curso",
       "err": "Dato que no está en el caso",
       "msg": "El caso no da costos.",
       "ver": [
        "practica",
        "p-5"
       ]
      },
      {
       "html": "El nombre del docente",
       "err": "Dato de parque",
       "msg": "No es semántica.",
       "ver": [
        "practica",
        "p-5"
       ]
      }
     ]
    },
    {
     "titulo": "Qué evitar",
     "intro": "¿Qué NO escribes?",
     "pista": "Prosa, no tablas.",
     "ops": [
      {
       "html": "Nombres de campos y tablas",
       "ok": 1,
       "explica": "La semántica va en prosa."
      },
      {
       "html": "El periodo académico",
       "err": "Es parte de la semántica",
       "msg": "Sí va.",
       "ver": [
        "practica",
        "p-5"
       ]
      },
      {
       "html": "Las sesiones",
       "err": "Es parte de la semántica",
       "msg": "Sí van.",
       "ver": [
        "practica",
        "p-5"
       ]
      }
     ]
    }
   ],
   "solucion": "<p>Lado técnico: servicio con sílabo, sección, sesiones y evaluación. Lado comercial: cupos, canal y condiciones de matrícula.</p>",
   "llevate": "Describe lo que es en el negocio, no las tablas."
  }
 ]
};
  /* >>>>>>>>>> ZONA 3 · MOTOR (no se toca) >>>>>>>>>> */
  const root = document.querySelector('.asesoria-' + SLUG);
  if (!root) return;
  const PREF = 'siga_aw_' + SLUG + '_' + EVAL + '_' + PERIODO + '_';
  const $ = function (s, c) { return (c || root).querySelector(s); };
  const $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lsGet(k) { try { return localStorage.getItem(PREF + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(PREF + k, v); } catch (e) { } }
  function h(tag, cls, html, anc) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (anc) e.setAttribute('data-anc', anc);
    return e;
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const ICO = {
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>',
    obs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/></svg>'
  };

  /* ----- Armado ----- */
  const pags = {}; let actual = 'inicio'; let ex = null;
  root.innerHTML =
    '<header class="cab"><div class="cab-in">' +
    '<div class="marca"><span class="logo" aria-hidden="true">G</span><span class="marca-t"><b>Asesoría ' + esc(ETQ_CAB) + '</b><span>' + esc(CURSO) + '</span></span></div>' +
    '<button class="menu-flecha izq" type="button" aria-label="Ver secciones anteriores" hidden>‹</button>' +
    '<nav class="menu" aria-label="Secciones"><span class="menu-ind" aria-hidden="true"></span></nav>' +
    '<button class="menu-flecha der" type="button" aria-label="Ver más secciones" hidden>›</button>' +
    '<div class="imp"><button class="imp-btn" type="button" aria-expanded="false" aria-controls="imp-panel"><i class="imp-emo" aria-hidden="true">🖨️</i><span>Imprimir / PDF</span></button>' +
    '<div class="imp-panel" id="imp-panel" hidden><p class="imp-intro"><b>Se imprime TODO:</b> todas las páginas, con acordeones y pestañas abiertos y el solucionario de Ponte a prueba.</p>' +
    '<button class="imp-op" type="button" data-modo="color"><span class="imp-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14.5" cy="7" r="1"/></svg></span><span><b>Con colores</b><small>recomendado para PDF</small></span></button>' +
    '<button class="imp-op" type="button" data-modo="ahorro"><span class="imp-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/></svg></span><span><b>Ahorro de tinta</b><small>blanco y negro, fondos limpios</small></span></button>' +
    '<p class="nota imp-nota"></p><p class="nota">En el cuadro de impresión elige «Guardar como PDF». Si no salen los colores, activa «Gráficos de fondo».</p></div></div>' +
    '</div></header><main class="wrap" id="contenido" tabindex="-1"></main>' +
    '<div class="visor" hidden role="dialog" aria-modal="true" aria-label="Imagen ampliada"><button class="v-x" type="button" aria-label="Cerrar">×</button><button class="v-p" type="button" aria-label="Anterior">‹</button><img alt=""><button class="v-n" type="button" aria-label="Siguiente">›</button><div class="visor-cap"></div></div>' +
    '<button class="flecha" type="button" aria-label="Volver arriba"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>';
  const nav = $('.menu'), ind = $('.menu-ind'), main = $('#contenido');

  DATOS.paginas.forEach(function (p) {
    const b = h('button', null, esc(p.nombre)); b.type = 'button'; b.setAttribute('data-ir', p.id);
    b.addEventListener('click', function () { go(p.id); });
    ['mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { moveInd(b); }); });
    b.addEventListener('mouseleave', function () { moveInd(); });
    b.addEventListener('blur', function () { moveInd(); });
    nav.appendChild(b);
    const s = h('section', 'pagina'); s.setAttribute('data-pag', p.id); s.setAttribute('data-tipo', p.tipo);
    s.setAttribute('aria-label', p.nombre);
    pags[p.id] = s; main.appendChild(s);
    if (p.tipo === 'inicio') pintarInicio(s, p);
    else if (p.tipo === 'cierre') pintarCierre(s, p);
    else pintarContenido(s, p);
  });
  const solu = pintarSolucionario(); main.appendChild(solu);

  /* ----- Bloques ----- */
  function irBtn(ir) { return function () { go(ir[0], ir[1]); }; }
  function bloque(b) {
    let e;
    const tit = b.titulo ? '<h2>' + esc(b.titulo) + '</h2>' : '';
    switch (b.t) {
      case 'texto': e = h('div', 'bloque texto', b.html, b.id); break;
      case 'tarjetas':
        e = h('div', 'bloque', tit, b.id);
        const g = h('div', 'tarjetas'); g.style.setProperty('--cols', b.cols || 3);
        b.items.forEach(function (it) {
          const c = h('article', 'card k' + (it.k || 1), (it.etq ? '<span class="etq">' + esc(it.etq) + '</span>' : '') + '<h3>' + esc(it.titulo) + '</h3><p>' + it.html + '</p>', it.id);
          if (it.ir) { const m = h('button', 'mas no-print', 'Ver más'); m.type = 'button'; m.addEventListener('click', irBtn(it.ir)); c.appendChild(m); }
          g.appendChild(c);
        });
        e.appendChild(g); break;
      case 'acordeon':
        e = h('div', 'bloque', tit, b.id);
        const l = h('div', 'acc-lista');
        b.items.forEach(function (it, i) {
          const uid = 'acc-' + (b.id || 'x') + '-' + i;
          const w = h('div', 'acc-item k' + (it.k || 1), null, it.id);
          w.innerHTML = '<button class="acc-h" type="button" aria-expanded="false" aria-controls="' + uid + '"><span>' + esc(it.titulo) + '</span>' + (it.etq ? '<span class="etq">' + esc(it.etq) + '</span>' : '') + '<i class="chev" aria-hidden="true"></i></button><div class="acc-b" id="' + uid + '" hidden>' + it.html + '</div>';
          const hb = $('.acc-h', w);
          hb.addEventListener('click', function () { toggleAcc(w); });
          l.appendChild(w);
        });
        e.appendChild(l); break;
      case 'pestanas':
        e = h('div', 'bloque', tit, b.id);
        const bar = h('div', 'tabs-bar'); bar.setAttribute('role', 'tablist');
        const panels = [];
        b.items.forEach(function (it, i) {
          const tb = h('button', null, esc(it.titulo)); tb.type = 'button'; tb.setAttribute('role', 'tab');
          const pn = h('div', 'tab-panel', it.html, it.id); pn.setAttribute('role', 'tabpanel'); pn.setAttribute('data-t', it.titulo);
          tb.addEventListener('click', function () { selTab(bar, panels, i); });
          bar.appendChild(tb); panels.push(pn);
        });
        e.appendChild(bar); panels.forEach(function (p) { e.appendChild(p); });
        selTab(bar, panels, 0); break;
      case 'tabla':
        e = h('div', 'bloque', tit, b.id);
        e.appendChild(h('div', 'tabla-wrap', '<table><thead><tr>' + b.cabeceras.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.filas.map(function (f) { return '<tr>' + f.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'));
        break;
      case 'imagen':
        e = h('div', 'bloque', tit, b.id);
        const fg = h('figure', 'fig');
        fg.innerHTML = '<button class="zoom-b" type="button" aria-label="Ampliar imagen: ' + esc(b.alt) + '"><img loading="lazy" src="' + esc(b.src) + '" alt="' + esc(b.alt) + '"></button>' + (b.pie ? '<figcaption>' + esc(b.pie) + '</figcaption>' : '');
        $('.zoom-b', fg).addEventListener('click', function () { abrirVisor(fg); });
        e.appendChild(fg); break;
      case 'aviso':
        e = h('div', 'bloque', null, b.id);
        e.appendChild(h('div', 'aviso ' + (b.tipo || 'obs'), (ICO[b.tipo] || ICO.obs) + '<div>' + (b.titulo ? '<b>' + esc(b.titulo) + '</b>' : '') + b.html + '</div>'));
        break;
      default: e = h('div', 'bloque');
    }
    if (b.v) b.v.split(' ').forEach(function (c) { if (c) e.classList.add(c); });   // variante opcional del bloque (catálogo, GUIA_BASE 4c)
    return e;
  }
  function toggleAcc(w, abrir) {
    const hb = $('.acc-h', w), bd = $('.acc-b', w);
    const open = abrir != null ? abrir : hb.getAttribute('aria-expanded') !== 'true';
    hb.setAttribute('aria-expanded', open ? 'true' : 'false'); bd.hidden = !open;
  }
  function selTab(bar, panels, i) {
    $$('button', bar).forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    panels.forEach(function (p, j) { p.hidden = j !== i; });
  }
  function pintarInicio(s, p) {
    const d = DATOS.portada;
    const por = h('div', 'portada');
    por.innerHTML = '<div class="arte" aria-hidden="true">' + ARTE + '</div><div class="portada-in"><h1>' + esc(d.titulo) + '<span>' + esc(d.curso) + '</span></h1><p class="lema">' + esc(d.lema) + '</p><ul class="chips">' +
      d.chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul><div class="acc"></div></div>';
    const acc = $('.acc', por);
    [['go', d.principal], ['sec', d.secundario]].forEach(function (x) {
      if (!x[1]) return; const b = h('button', 'btn ' + x[0], esc(x[1].texto)); b.type = 'button'; b.addEventListener('click', irBtn(x[1].ir)); acc.appendChild(b);
    });
    s.appendChild(por);
    (p.bloques || []).forEach(function (b) { s.appendChild(bloque(b)); });
  }
  function pintarContenido(s, p) {
    s.appendChild(h('h1', 'sec-t', esc(p.titulo || p.nombre)));
    if (p.intro) s.appendChild(h('p', 'sec-intro', p.intro));
    (p.bloques || []).forEach(function (b) { s.appendChild(bloque(b)); });
  }

  /* ----- Menú que no cabe: flechas visibles, rueda del mouse y degradado en los bordes ----- */
  const fIzq = $('.menu-flecha.izq'), fDer = $('.menu-flecha.der');
  function flechas() {
    const hay = nav.scrollWidth > nav.clientWidth + 2;   // sin sumar el ancho de las flechas: al mostrarlas el menú se achica y el cálculo oscilaba
    fIzq.hidden = fDer.hidden = !hay;
    if (!hay) { nav.style.setProperty('--fi', '0px'); nav.style.setProperty('--fd', '0px'); return; }
    const x = nav.scrollLeft, max = nav.scrollWidth - nav.clientWidth;
    fIzq.classList.toggle('off', x < 2); fDer.classList.toggle('off', x > max - 2);
    nav.style.setProperty('--fi', x < 2 ? '0px' : '22px'); nav.style.setProperty('--fd', x > max - 2 ? '0px' : '22px');
  }
  fIzq.addEventListener('click', function () { nav.scrollBy({ left: -nav.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' }); });
  fDer.addEventListener('click', function () { nav.scrollBy({ left: nav.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' }); });
  nav.addEventListener('scroll', flechas, { passive: true });
  nav.addEventListener('wheel', function (e) {
    if (nav.scrollWidth > nav.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { nav.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(flechas).observe(nav);

  /* ----- Visor de imágenes (ampliar, anterior/siguiente, Esc) ----- */
  const visor = $('.visor'); let vi = 0, vlist = [];
  function abrirVisor(fg) {
    vlist = $$('.fig'); vi = vlist.indexOf(fg); mostrarVisor(); visor.hidden = false; $('.v-x', visor).focus();
  }
  function mostrarVisor() {
    const im = $('img', vlist[vi]); const v = $('img', visor);
    v.src = im.src; v.alt = im.alt; const cp = $('figcaption', vlist[vi]); $('.visor-cap', visor).textContent = (cp ? cp.textContent + ' · ' : '') + (vi + 1) + ' de ' + vlist.length;
    $('.v-p', visor).hidden = $('.v-n', visor).hidden = vlist.length < 2;
  }
  $('.v-x', visor).addEventListener('click', function () { visor.hidden = true; });
  $('.v-p', visor).addEventListener('click', function () { vi = (vi + vlist.length - 1) % vlist.length; mostrarVisor(); });
  $('.v-n', visor).addEventListener('click', function () { vi = (vi + 1) % vlist.length; mostrarVisor(); });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.hidden = true; });
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') visor.hidden = true;
    if (e.key === 'ArrowLeft') $('.v-p', visor).click();
    if (e.key === 'ArrowRight') $('.v-n', visor).click();
  });

  /* ----- Navegación ----- */
  function moveInd(btn) {
    const b = btn || $('.menu button[aria-current="page"]'); if (!b) return;
    ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px';
  }
  function abrirAncestros(t) {
    let n = t;
    while (n && n !== main) {
      if (n.classList && n.classList.contains('acc-item')) toggleAcc(n, true);
      if (n.classList && n.classList.contains('tab-panel')) { const bar = n.parentNode.querySelector('.tabs-bar'); const ps = $$('.tab-panel', n.parentNode); selTab(bar, ps, ps.indexOf(n)); }
      n = n.parentNode;
    }
  }
  function go(id, anc) {
    if (!pags[id]) id = DATOS.paginas[0].id;
    actual = id;
    $$('.pagina').forEach(function (s) { s.classList.toggle('activa', s.getAttribute('data-pag') === id); });
    $$('.menu button').forEach(function (b) {
      if (b.getAttribute('data-ir') === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (USE_HASH) { try { history.replaceState(null, '', '#' + id); } catch (e) { } }
    const act = $('.menu button[aria-current="page"]');
    if (act) { try { nav.scrollTo({ left: act.offsetLeft - (nav.clientWidth - act.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { } }
    moveInd();
    const t = anc ? $('[data-anc="' + anc + '"]', pags[id]) : null;
    if (t) {
      abrirAncestros(t);
      t.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
    } else { window.scrollTo(0, 0); }
  }

  /* ----- Ponte a prueba (cierre evaluativo) ----- */
  function regGet() { try { return JSON.parse(lsGet('reg') || '{}'); } catch (e) { return {}; } }
  function regSet(r) { lsSet('reg', JSON.stringify(r)); }
  function regUpd(qid, fn) { const r = regGet(); r[qid] = r[qid] || { b: 0, p: 0, a: 0, e: {} }; fn(r[qid]); regSet(r); }

  function pintarCierre(s, p) {
    s.appendChild(h('h1', 'sec-t', esc(CIERRE.titulo)));
    s.appendChild(h('p', 'sec-intro', esc(CIERRE.intro) + (CIERRE.nota ? ' <b>' + esc(CIERRE.nota) + '</b>' : '')));
    s.appendChild(h('div', 'cierre-ui no-print'));
    menu();
  }
  function ui() { return $('.cierre-ui'); }
  function menu() {
    ex = null; const u = ui(); u.innerHTML = '';
    u.appendChild(h('h2', null, '¿Qué quieres practicar?')); u.firstChild.style.margin = '0 0 18px';
    const g = h('div', 'pq-grid');
    CIERRE.preguntas.forEach(function (q, i) {
      const b = h('button', 'pq k' + (i % 4 + 1), '<span class="n">' + (i + 1) + '</span><h3>' + esc(q.titulo) + '</h3><p class="muted">' + esc(q.desc) + '</p><p class="muted">' + esc(q.tiempo) + '</p><span class="go-t">Empezar →</span>');
      b.type = 'button'; b.addEventListener('click', function () { empezar(i); }); g.appendChild(b);
    });
    u.appendChild(g); u.appendChild(registro());
  }
  function registro() {
    const r = regGet(); const w = h('div', 'reg'); w.appendChild(h('h3', null, 'Tu registro privado'));
    let any = false;
    CIERRE.preguntas.forEach(function (q) {
      const x = r[q.id]; if (!x || !x.b) return; any = true;
      const errs = Object.keys(x.e || {});
      const bloque = h('div', null, '<p><b>' + esc(q.titulo) + '</b> · ' + x.b + ' decisiones · ' + x.p + ' al primer intento · ' + x.a + ' con ayuda</p>');
      if (errs.length) {
        const ul = h('ul'); errs.forEach(function (k) {
          const li = h('li', null, esc(k) + ' (' + x.e[k].n + ') '); const v = x.e[k].ver;
          if (v) { const bt = h('button', 'ver', 'Ver dónde se explicó'); bt.type = 'button'; bt.addEventListener('click', function () { go(v[0], v[1]); }); li.appendChild(bt); }
          ul.appendChild(li);
        }); bloque.appendChild(ul);
      }
      w.appendChild(bloque);
    });
    w.appendChild(h('p', 'muted', any ? 'Sin puntajes ni comparaciones: solo para que sepas dónde reforzar.' : 'Aún no hay práctica registrada. Elige una pregunta cuando quieras.'));
    if (any) { const bt = h('button', 'borrar', 'Borrar mi registro'); bt.type = 'button'; bt.addEventListener('click', function () { regSet({}); menu(); }); w.appendChild(bt); }
    return w;
  }
  function empezar(qi) { ex = { qi: qi, i: 0, res: [] }; bloqueVista(); window.scrollTo(0, 0); }
  function barra(q) {
    const k = ex.qi % 4 + 1;
    const b = h('div', 'pbar k' + k);
    const v = h('button', 'volver', '← Elegir otra pregunta'); v.type = 'button'; v.addEventListener('click', menu);
    b.appendChild(v); b.appendChild(h('h3', null, esc(q.titulo)));
    const d = h('div', 'dots'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Decisión ' + (Math.min(ex.i, q.bloques.length - 1) + 1) + ' de ' + q.bloques.length);
    q.bloques.forEach(function (_, i) { d.appendChild(h('span', 'dot ' + (ex.res[i] === 'primer' ? 'hecho' : ex.res[i] === 'ayuda' ? 'ayuda' : i === ex.i ? 'act' : ''), String(i + 1))); });
    b.appendChild(d); return b;
  }
  function problema(q) { return h('div', 'prob', '<span class="etq">Problema</span>' + q.enunciado); }
  function bloqueVista() {
    const q = CIERRE.preguntas[ex.qi]; const u = ui(); u.innerHTML = '';
    if (ex.i >= q.bloques.length) return final(q);
    const b = q.bloques[ex.i];
    u.appendChild(barra(q)); u.appendChild(problema(q));
    const w = h('div', 'dec'); w.innerHTML = '<h3>' + esc(b.titulo) + '</h3>' + (b.intro ? '<p class="intro">' + b.intro + '</p>' : '');
    const alts = h('div', 'alts'); const ops = shuffle(b.ops.slice());
    const st = { fails: 0, hint: false, done: false };
    const fb = h('div', 'fb'); fb.setAttribute('aria-live', 'polite');
    const cont = h('button', 'btn go fb-continuar', 'Continuar →'); cont.type = 'button'; cont.hidden = true;
    const ac = h('div', 'acciones'); const hb = h('button', 'pista', 'No sé cuál elegir'); hb.type = 'button'; ac.appendChild(hb);
    const btns = ops.map(function (o, i) {
      const bt = h('button', 'alt ' + 'ABC'[i], '<span class="L">' + 'ABC'[i] + '</span><span>' + o.html + '</span>'); bt.type = 'button';
      bt.addEventListener('click', function () { elegir(o, bt); }); alts.appendChild(bt); return bt;
    });
    function fin(res) {
      st.done = true; ex.res[ex.i] = res; hb.hidden = true; btns.forEach(function (x) { x.disabled = true; }); cont.hidden = false; cont.focus();
      regUpd(q.id, function (r) { r.b++; if (res === 'primer') r.p++; else r.a++; });
    }
    function elegir(o, bt) {
      if (st.done) return;
      const ok = ops.filter(function (x) { return x.ok; })[0];
      if (o.ok) {
        bt.classList.add('good'); const res = (st.fails === 0 && !st.hint) ? 'primer' : 'ayuda';
        fb.className = 'fb ok'; fb.innerHTML = '<b class="t">Correcto</b><p>' + (o.explica || '') + '</p>' + (res === 'ayuda' ? '<p>Este bloque queda anotado como «con ayuda».</p>' : '');
        fin(res); return;
      }
      st.fails++; bt.classList.add('bad'); bt.disabled = true;
      regUpd(q.id, function (r) { const e = r.e[o.err] = r.e[o.err] || { n: 0, ver: o.ver || null }; e.n++; });
      const et = o.err ? '<span class="etq">' + esc(o.err) + '</span>' : '';
      const ver = o.ver ? ' <button class="ver" type="button">Ver dónde se explicó</button>' : '';
      if (st.fails === 1) {
        fb.className = 'fb bad'; fb.innerHTML = '<b class="t">No es la mejor opción</b>' + et + '<p>' + o.msg + ver + '</p><p>Puedes intentarlo otra vez.</p>';
        bt.classList.add('dim');
      } else {
        const idx = ops.indexOf(ok); btns[idx].classList.add('good');
        fb.className = 'fb bad'; fb.innerHTML = '<b class="t">Tampoco</b>' + et + '<p>' + o.msg + ver + '</p><p><b>Te muestro la opción correcta:</b> ' + (ok.explica || '') + '</p><p>Este bloque queda anotado como «con ayuda».</p>';
        fin('ayuda');
      }
      const vb = $('.ver', fb); if (vb) vb.addEventListener('click', function () { go(o.ver[0], o.ver[1]); });
    }
    let nivel = 0;
    hb.addEventListener('click', function () {
      if (st.done) return; st.hint = true; nivel++;
      if (nivel === 1) {
        fb.className = 'fb hint'; fb.innerHTML = '<b class="t">Pista</b><p>' + esc(b.pista || 'Piensa qué criterio debe cumplir la decisión.') + '</p><p>Pedir una pista cuenta como ayuda en tu registro.</p>';
        hb.textContent = 'Otra pista'; return;
      }
      /* Pista 2: descarta una alternativa incorrecta y ofrece ir a la explicación */
      const malas = btns.filter(function (x, i) { return !x.disabled && !ops[i].ok; });
      if (malas.length > 1) { malas[0].classList.add('dim'); malas[0].disabled = true; }
      const dest = b.ver || (ops.filter(function (o) { return o.ver; })[0] || {}).ver;
      fb.className = 'fb hint';
      fb.innerHTML = '<b class="t">Descarté una alternativa</b><p>' + (malas.length > 1 ? 'Quedan dos.' : 'Ya solo quedan dos alternativas.') + ' Si lo prefieres, repasa la explicación.</p>' +
        (dest ? '<p><button class="ver" type="button">Ver dónde se explicó</button></p>' : '');
      const vb2 = $('.ver', fb); if (vb2) vb2.addEventListener('click', function () { go(dest[0], dest[1]); });
      hb.hidden = true;
    });
    cont.addEventListener('click', function () { ex.i++; bloqueVista(); window.scrollTo(0, 0); });
    w.appendChild(alts); w.appendChild(ac); w.appendChild(fb); w.appendChild(cont); u.appendChild(w);
  }
  function final(q) {
    const u = ui(); u.innerHTML = ''; u.appendChild(barra(q)); u.appendChild(problema(q));
    u.appendChild(h('div', 'sol', '<h3>Solución completa</h3>' + q.solucion + (q.llevate ? '<h3 style="margin-top:16px">Lo que debes llevarte</h3><p>' + q.llevate + '</p>' : '')));
    const ac = h('div', 'acciones');
    [['btn sec', 'Repetir este mismo', function () { empezar(ex.qi); }], ['btn sec', 'Elegir otra pregunta', menu], ['btn go', 'Terminar por hoy', function () { go(DATOS.paginas[0].id); }]].forEach(function (x) {
      const b = h('button', x[0], x[1]); b.type = 'button'; b.addEventListener('click', x[2]); ac.appendChild(b);
    });
    u.appendChild(ac);
  }
  function pintarSolucionario() {
    const s = h('section', 'solucionario'); s.appendChild(h('h2', null, 'Solucionario de Ponte a prueba'));
    CIERRE.preguntas.forEach(function (q, i) {
      const w = h('div', 'sol-q'); w.innerHTML = '<h3>' + (i + 1) + '. ' + esc(q.titulo) + '</h3>' + q.enunciado;
      q.bloques.forEach(function (b) {
        const ok = b.ops.filter(function (o) { return o.ok; })[0];
        w.appendChild(h('div', 'sol-b', '<p><b>' + esc(b.titulo) + '</b><br>' + ok.html + ' — ' + (ok.explica || '') + '</p>'));
      });
      w.appendChild(h('div', 'sol', q.solucion + (q.llevate ? '<p><b>Lo que debes llevarte:</b> ' + q.llevate + '</p>' : '')));
      s.appendChild(w);
    });
    return s;
  }

  /* ----- Impresión (beforeprint/afterprint; contenido listo desde la carga) ----- */
  let enIframe = false; try { enIframe = window.self !== window.top; } catch (e) { enIframe = true; }
  const ib = $('.imp-btn'), ip = $('.imp-panel'), ops = $$('.imp-op');
  let modoActual = lsGet('modo') === 'ahorro' ? 'ahorro' : 'color';
  function aplicarModo() {
    root.classList.toggle('ahorro', modoActual === 'ahorro');
    ops.forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-modo') === modoActual ? 'true' : 'false'); });
  }
  aplicarModo();
  const nota = $('.imp-nota');
  function imprimir() { try { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { window.print(); }); } catch (e) { window.print(); } }
  ib.addEventListener('click', function () { const o = ip.hidden; ip.hidden = !o; ib.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  ops.forEach(function (o) {
    o.addEventListener('click', function () {
      modoActual = o.getAttribute('data-modo'); lsSet('modo', modoActual); aplicarModo();
      if (enIframe) {
        // Dentro del visor de SIGA (iframe) window.print() no sirve: se pulsa el botón de imprimir del visor (mismo origen).
        let btnVisor = null;
        try { btnVisor = window.parent.document.querySelector('[data-accion="imprimir"]'); } catch (e) { /* otro origen: se usa el aviso */ }
        if (btnVisor) { ip.hidden = true; ib.setAttribute('aria-expanded', 'false'); btnVisor.click(); return; }
        nota.textContent = 'Modo guardado. Estás dentro del visor: imprime con el botón de imprimir del visor.'; return;
      }
      ip.hidden = true; ib.setAttribute('aria-expanded', 'false'); imprimir();
    });
  });
  window.addEventListener('beforeprint', function () { root.classList.add('imprimiendo'); aplicarModo(); });
  window.addEventListener('afterprint', function () { root.classList.remove('imprimiendo'); });

  /* ----- Recordar la posición -----
     Al abrir la asesoría en una pestaña nueva o en pantalla completa, la página se vuelve a cargar y
     empezaría en el inicio. Se guarda en este navegador dónde estabas (página, acordeones y pestañas
     abiertos, el texto que veías arriba y, en Ponte a prueba, la pregunta y la decisión). Si se abre de
     nuevo en los siguientes 20 s, vuelve a ese lugar; si pasó más tiempo, empieza en el inicio.
     El punto de la pantalla se guarda como «el texto que veías arriba», no como píxeles, porque el
     ancho cambia al ampliar y los píxeles ya no coincidirían. */
  const POS_VENTANA = 20000, POS_LATIDO = 3000;
  let posActiva = false, posEspera = null, posMovio = false;
  // Si hay varias ventanas de la asesoría abiertas, solo guarda la que tuviste en uso más recientemente:
  // una ventana quieta que dejaste abierta no puede pisar a la que estás usando.
  let posActividad = Date.now();
  const posVisible = function (e) { return e.offsetParent !== null && e.getBoundingClientRect().height > 0; };
  function posTexto(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function posAncla() {
    if (window.pageYOffset < 40) return null;
    const els = $$('h1,h2,h3,h4,p,li,figcaption', pags[actual]);
    for (let i = 0; i < els.length; i++) {
      const t = posTexto(els[i]);
      if (t.length < 8) continue;
      const r = els[i].getBoundingClientRect();
      if (r.top >= 0 && r.top < window.innerHeight && posVisible(els[i])) return { tag: els[i].tagName, txt: t.slice(0, 60), off: Math.round(r.top) };
    }
    return null;
  }
  function posBuscar(a) {
    if (!a) return null;
    return $$(a.tag.toLowerCase(), pags[actual]).filter(function (e) { return posTexto(e).slice(0, 60) === a.txt && posVisible(e); })[0] || null;
  }
  function posGuardar() {
    if (!posActiva) return;
    const acc = []; $$('.acc-item').forEach(function (w, i) { if ($('.acc-h', w).getAttribute('aria-expanded') === 'true') acc.push(i); });
    const tabs = $$('.tabs-bar').map(function (bar) { return $$('button', bar).findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; }); });
    let previo = null; try { previo = JSON.parse(lsGet('pos') || 'null'); } catch (e) { }
    if (previo && previo.ta && previo.ta > posActividad) return;   // otra ventana tuvo actividad más reciente
    lsSet('pos', JSON.stringify({ t: Date.now(), ta: posActividad, page: actual, y: Math.round(window.pageYOffset), a: posAncla(), acc: acc, tabs: tabs, pp: ex ? { qi: ex.qi, i: ex.i } : null }));
  }
  function posLeer() {
    try {
      const p = JSON.parse(lsGet('pos') || 'null'), dt = p && p.t ? Date.now() - p.t : -1;
      return dt >= 0 && dt <= POS_VENTANA ? p : null;
    } catch (e) { return null; }
  }
  function posArrancar() {
    posActiva = true;
    ['scroll', 'wheel', 'touchstart', 'keydown', 'mousedown', 'mousemove'].forEach(function (ev) {
      window.addEventListener(ev, function () { posActividad = Date.now(); }, { passive: true, capture: true });
    });
    posGuardar();
    window.addEventListener('scroll', function () {
      if (posEspera) return;
      posEspera = setTimeout(function () { posEspera = null; posGuardar(); }, 500);
    }, { passive: true });
    setInterval(function () { if (document.visibilityState === 'visible') posGuardar(); }, POS_LATIDO);
    document.addEventListener('visibilitychange', posGuardar);
    window.addEventListener('pagehide', posGuardar);
  }
  function posRestaurar(p) {
    $$('.acc-item').forEach(function (w, i) { if ((p.acc || []).indexOf(i) !== -1) toggleAcc(w, true); });
    $$('.tabs-bar').forEach(function (bar, i) {
      const n = (p.tabs || [])[i];
      if (n >= 0) selTab(bar, $$('.tab-panel', bar.parentNode), n);
    });
    if (p.pp && CIERRE.preguntas[p.pp.qi]) { ex = { qi: p.pp.qi, i: p.pp.i, res: [] }; bloqueVista(); }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
      window.addEventListener(ev, function () { posMovio = true; }, { passive: true, once: true });
    });
    function una() {
      if (posMovio) return;
      const el = posBuscar(p.a);
      const y = el ? Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - p.a.off) : (p.y || 0);
      try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); }
    }
    una();
    window.addEventListener('load', una);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(una);   // imágenes y fuentes pueden cambiar la altura
    setTimeout(una, 500); setTimeout(una, 1200);
    setTimeout(posArrancar, 1300);
  }

  /* ----- Flecha, hash y arranque ----- */
  const fl = $('.flecha');
  window.addEventListener('scroll', function () { fl.classList.toggle('ver', window.scrollY > 420); }, { passive: true });
  fl.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  window.addEventListener('resize', function () { moveInd(); flechas(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveInd(); flechas(); });
  let ini = DATOS.paginas[0].id, conHash = false;
  if (USE_HASH) { try { const hs = decodeURIComponent(location.hash.slice(1)); if (pags[hs]) { ini = hs; conHash = true; } } catch (e) { } }
  const pos = posLeer();                                   // dónde estabas, si abriste la asesoría hace instantes
  const recuperar = !!pos && !!pags[pos.page] && (!conHash || pos.page === ini);   // un enlace con #página distinta manda
  if (recuperar) ini = pos.page;
  go(ini);
  window.scrollTo(0, 0);
  if (recuperar) posRestaurar(pos); else posArrancar();
  /* <<<<<<<<<< FIN ZONA 3 <<<<<<<<<< */
})();