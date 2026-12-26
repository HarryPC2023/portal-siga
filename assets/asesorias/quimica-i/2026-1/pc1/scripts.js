/* Carpeta: prueba_local/ */
(function(){
"use strict";
/* ===== DATOS: tipos, teoría y formulario =====
   {{...}} = fórmula o ecuación química · $...$ = KaTeX */
const TIPOS=[
 {id:1,sim:'Mp',n:'Materia y propiedades',c:'#B5175F',b:'#FFE4F1',neon:'#EC4899',idea:'Intensiva o extensiva, fenómenos y justificaciones con una proporción.',pide:'Argumentar con criterio'},
 {id:2,sim:'Cf',n:'Composición y fórmulas',c:'#A34605',b:'#FFEBDD',neon:'#F97316',idea:'Pasa a moles y sigue a cada átomo.',pide:'Mol y % en masa'},
 {id:3,sim:'Rl',n:'Reactivo limitante y mezclas',c:'#7A5C00',b:'#FFF4C2',neon:'#EAB308',idea:'Compara moles entre coeficiente.',pide:'Balanceo y estequiometría'},
 {id:4,sim:'Te',n:'Termoquímica',c:'#0F7A4A',b:'#DDF7E9',neon:'#10B981',idea:'Escribe la ecuación meta antes de sumar.',pide:'Hess y entalpías de formación'},
 {id:5,sim:'Wu',n:'Trabajo, ΔU y ΔH',c:'#0B6577',b:'#DCF5F8',neon:'#06B6D4',idea:'Fija el proceso y la convención de signos.',pide:'Primera ley y gases'},
 {id:6,sim:'Rx',n:'Redox y titulación',c:'#7B2FD0',b:'#F0E5FF',neon:'#A855F7',idea:'Cada semirreacción cierra en átomos y en carga.',pide:'Ion-electrón y equivalentes'}
];

const TEORIA={
1:[
 ['Materia, sustancia y mezcla','<p><b>Materia</b> es todo lo que tiene masa y volumen. Se clasifica así:</p><ul><li><b>Sustancia pura</b>: composición fija. <b>Elemento</b> (un solo tipo de átomo: {{O2}}, Fe) o <b>compuesto</b> (átomos distintos en proporción fija: {{H2O}}, {{KClO3}}).</li><li><b>Mezcla</b>: composición variable. <b>Homogénea</b> (una fase: agua con alcohol) o <b>heterogénea</b> (dos o más fases: aceite con agua).</li></ul><p>La luz y el calor son formas de <b>energía</b>, no de materia.</p>'],
 ['Fenómeno físico y químico','<p>En un <b>fenómeno físico</b> las sustancias siguen siendo las mismas (fundir, evaporar, sublimar, disolver). En un <b>fenómeno químico</b> aparecen sustancias nuevas (oxidar, quemar, hornear, descomponer).</p><p>Fíjate en la pregunta: «al terminar, ¿tengo las mismas sustancias?».</p>'],
 ['Intensiva o extensiva','<p><b>Extensiva</b>: depende de la cantidad de materia (masa, volumen, moles, calor total). <b>Intensiva</b>: no depende (densidad, temperatura de fusión, color, tenacidad, ΔH por mol).</p><p>Criterio de la <b>muestra doble</b>: imagina el doble de sustancia. Si el valor se duplica, es extensiva; si no cambia, es intensiva.</p><p>El cociente de dos extensivas suele ser intensivo: $\\rho=\\dfrac{m}{V}$.</p>'],
 ['Cómo justificar en el examen','<ol><li>Nombra la propiedad como un <b>cociente</b> o una magnitud medible.</li><li>Duplica la muestra y di qué pasa con el numerador y el denominador.</li><li>Concluye: «el cociente no cambia, por eso es intensiva».</li></ol><p>Solo afirmar «es intensiva porque no depende de la masa» repite la definición y no demuestra nada.</p>']
],
2:[
 ['Mol y masa molar','<p>Un mol son $6.022\\times10^{23}$ partículas. $$n=\\frac{m}{M}$$ La masa molar $M$ se obtiene sumando las masas atómicas de la fórmula.</p>'],
 ['Porcentaje en masa','<p>$$\\%\\,E=\\frac{(\\text{átomos de }E)\\times A_E}{M}\\times100$$</p><p>Es intensivo. Para problemas con porcentajes, suele ayudar tomar <b>100 g</b> de muestra.</p>'],
 ['Fórmula a partir de datos','<ol><li>Masa de cada elemento (resta si falta uno).</li><li>Divide entre la masa atómica: salen moles.</li><li>Divide todos entre el menor.</li><li>Lleva a enteros (por ejemplo ×2 o ×3).</li></ol>'],
 ['Hidratos y combustión','<p>Al calentar un <b>hidrato</b> sale agua: $m_{agua}=m_{hidrato}-m_{anhidro}$ y $x=\\dfrac{n_{agua}}{n_{sal}}$.</p><p>En una <b>combustión</b>, todo el C de la muestra termina en {{CO2}} y todo el H en {{H2O}}.</p>']
],
3:[
 ['Balancear y leer la ecuación','<p>Los coeficientes son una relación en <b>moles</b>, no en gramos. Balancea y comprueba átomos antes de calcular.</p>'],
 ['Reactivo limitante','<p>Divide los moles de cada reactivo entre su coeficiente. El <b>menor cociente</b> es el limitante y con él se calcula el producto. Los demás sobran.</p>'],
 ['Mezclas con dos sólidos','<p>Si dos componentes dan el mismo producto: llama $x$ a la masa de uno, escribe la otra como $m_{total}-x$ y suma los aportes en moles.</p>'],
 ['Comprobar','<p>La masa total se conserva. Si los datos no la conservan, dilo y declara con qué criterio resuelves.</p>']
],
4:[
 ['ΔH y su signo','<p>$\\Delta H<0$: <b>exotérmica</b> (libera calor). $\\Delta H>0$: <b>endotérmica</b> (absorbe). El valor cambia con el <b>estado físico</b>: {{H2O(l)}} y {{H2O(g)}} no son iguales.</p>'],
 ['Formación y combustión','<p><b>Formación</b>: 1 mol del compuesto a partir de sus elementos en estado estándar. Los elementos tienen $\\Delta H_f=0$.</p><p><b>Combustión</b>: 1 mol de sustancia que reacciona con {{O2}} hasta {{CO2}}, {{H2O}} (y {{SO2}} si hay S).</p>$$\\Delta H=\\sum n\\Delta H_f^{prod}-\\sum n\\Delta H_f^{react}$$'],
 ['Ley de Hess','<p>El ΔH depende del inicio y del final, no del camino.</p><ul><li>Si inviertes una ecuación, cambia el signo de ΔH.</li><li>Si la multiplicas, multiplica ΔH por lo mismo.</li><li>Si sumas ecuaciones, suma los ΔH.</li></ul>'],
 ['Plan de ataque','<p>Escribe la <b>ecuación meta</b> con estados. Si te dan ecuaciones, acomódalas (Hess). Si te dan $\\Delta H_f$, usa productos menos reactivos.</p>']
],
5:[
 ['Sistema, entorno y signos','<p>En estas asesorías: $$\\Delta U=Q+W$$ $Q>0$ si el calor <b>entra</b> al sistema. $W>0$ si el trabajo se hace <b>sobre</b> el sistema (compresión).</p>'],
 ['Procesos','<ul><li><b>V constante</b>: $W=0$, así que $\\Delta U=Q_V$.</li><li><b>P constante</b>: $W=-P\\,\\Delta V$ y $\\Delta H=Q_P$.</li><li><b>T constante</b> (gas ideal): $\\Delta U=0$, $W=-nRT\\ln\\dfrac{V_2}{V_1}$.</li></ul>'],
 ['De ΔU a ΔH','<p>$$\\Delta H=\\Delta U+\\Delta n_{g}RT$$ $\\Delta n_g$ cuenta <b>solo gases</b>: moles gaseosos de productos menos de reactivos.</p>'],
 ['Unidades','<p>$R=8.314$ J/(mol·K) $=1.99$ cal/(mol·K) $=0.082$ atm·L/(mol·K). $T$ siempre en kelvin. $1$ atm·L $=101.3$ J.</p>']
],
6:[
 ['Estados de oxidación','<p>Elemento libre: 0. O casi siempre −2, H casi siempre +1. La suma es la carga de la especie.</p><p><b>Se oxida</b> quien pierde electrones (es el <b>reductor</b>). <b>Se reduce</b> quien los gana (es el <b>oxidante</b>).</p>'],
 ['Ion-electrón en medio ácido','<ol><li>Separa las dos semirreacciones.</li><li>Ajusta el átomo que cambia.</li><li>Ajusta O con {{H2O}} y H con {{H^+}}.</li><li>Ajusta la carga con electrones.</li><li>Iguala electrones y suma.</li></ol>'],
 ['Ion-electrón en medio básico','<p>Igual, pero el balance final se escribe con {{OH^-}} y {{H2O}}. Un camino: balancea como en ácido y agrega a ambos lados tantos {{OH^-}} como {{H^+}} haya.</p>'],
 ['Peso equivalente y titulación','<p>$$PE=\\frac{M}{e^-\\text{ transferidos por fórmula}}$$</p><p>En el punto de equivalencia los electrones entregados son los recibidos. Usa la relación de moles de la ecuación balanceada: $n=M\\cdot V$ (V en litros).</p>']
]
};

const FORMULAS={
1:[['Densidad','$\\rho=\\dfrac{m}{V}$','Para mostrar una intensiva como cociente.'],['Elasticidad (módulo)','$E=\\dfrac{F/A}{\\Delta L/L}$','Esfuerzo entre deformación unitaria.'],['Tenacidad','$\\dfrac{\\text{energía absorbida hasta romper}}{V}$','Unidades J/m³.'],['Color (luz monocromática)','$\\dfrac{E}{N}=\\dfrac{hc}{\\lambda}$','Energía por fotón: no depende del tamaño de la muestra.']],
2:[['Moles','$n=\\dfrac{m}{M}$','Siempre el primer paso.'],['Porcentaje en masa','$\\%E=\\dfrac{a\\cdot A_E}{M}\\times100$','a = átomos de E en la fórmula.'],['Hidrato','$x=\\dfrac{n_{H_2O}}{n_{sal}}$','x moles de agua por mol de sal anhidra.'],['C e H en la combustión','$m_C=\\dfrac{12}{44}m_{CO_2},\\quad m_H=\\dfrac{2}{18}m_{H_2O}$','Todo el C va al CO₂ y todo el H al agua.']],
3:[['Limitante','$\\min\\left(\\dfrac{n_i}{\\text{coef}_i}\\right)$','El menor cociente manda.'],['Producto','$n_P=\\dfrac{n_{lim}}{c_{lim}}\\,c_P$','Luego multiplica por la masa molar.'],['Mezcla de dos sólidos','$\\sum n_{P}(x,\\;m-x)=n_{P,total}$','Una incógnita, una ecuación.']],
4:[['Con formaciones','$\\Delta H=\\sum n\\Delta H_f^{prod}-\\sum n\\Delta H_f^{react}$','Elementos en estado estándar: 0.'],['Hess','$\\Delta H_{meta}=\\sum k_i\\,\\Delta H_i$','k negativo si inviertes la ecuación.'],['Con combustiones','$\\Delta H=\\sum n\\Delta H_c^{react}-\\sum n\\Delta H_c^{prod}$','Aquí el orden es al revés que con formaciones.']],
5:[['Primera ley','$\\Delta U=Q+W$','Signos vistos desde el sistema.'],['Isobárico','$W=-P\\,\\Delta V$','Expansión: W negativo.'],['Isotérmico reversible','$W=-nRT\\ln\\dfrac{V_2}{V_1}$','Gas ideal; ΔU = 0 y Q = −W.'],['Isócoro','$W=0,\\;\\Delta U=Q_V$','No es ΔU = 0.'],['Entalpía','$\\Delta H=\\Delta U+\\Delta n_g RT$','Solo gases en Δn.']],
6:[['Peso equivalente','$PE=\\dfrac{M}{\\#e^-}$','Electrones de una fórmula completa.'],['Titulación','$\\dfrac{n_A}{c_A}=\\dfrac{n_B}{c_B}$','c = coeficiente en la ecuación balanceada.'],['Normalidad','$N=M\\cdot\\#e^-,\\quad N_AV_A=N_BV_B$','Atajo válido en el punto de equivalencia.'],['MnO₄⁻ en ácido','{{MnO4^- + 8H^+ + 5e^- -> Mn^2+ + 4H2O}}','Gana 5 electrones.']]
};

const CALENT=[
 {q:'¿Cuál de estas propiedades es intensiva?',o:['Masa','Densidad','Volumen'],ok:1,m:'La densidad no cambia si duplicas la muestra; la masa y el volumen sí.'},
 {q:'¿Cuántos moles hay en 36 g de {{H2O}} (M = 18)?',o:['0.5 mol','2 mol','18 mol'],ok:1,m:'n = m/M = 36/18 = 2.'},
 {q:'Una reacción con ΔH < 0 …',o:['absorbe calor','libera calor','no intercambia calor'],ok:1,m:'Signo negativo: el sistema entrega calor al entorno.'},
 {q:'El agente oxidante es el que …',o:['pierde electrones','gana electrones','no cambia'],ok:1,m:'Oxida al otro porque le quita electrones: él se reduce.'}
];
const TIPS=[
 ['Estrategia','Escribe la ecuación antes de calcular','Balanceada o ecuación meta, con estados físicos. Los coeficientes y el signo salen de ahí, y un error temprano se arrastra a todo.',16,0,'#0F7A4A','#10B981'],
 ['Estrategia','En redox, cierra cada mitad','Revisa átomos y también carga en cada semirreacción antes de sumarlas.',26,1,'#0F7A4A','#10B981'],
 ['Error frecuente','Cambiar la ecuación y no su ΔH','Si la inviertes, cambia el signo. Si la multiplicas, multiplica ΔH.',16,1,'#9B1C1C','#EF4444'],
 ['Error frecuente','Peso equivalente a medias','Cuenta todos los átomos que cambian en la fórmula: {{Cr2(SO4)3}} transfiere 6 electrones, no 3.',26,5,'#9B1C1C','#EF4444'],
 ['Observación','Revisa los datos raros','Si falta un dato, sobra o no cuadra, resuelve y escribe tu supuesto. En varias PC pasadas ocurrió.',14,0,'#7A4B00','#F59E0B']
];
/* ===== Ejercicios: E(tipo, nivel, fuente, título, enunciado, pasos, resultado, comprobación, para llevarte)
   paso = S(título, qué, por qué, criterio, extra{id, err, res, rec}) */
const S=(t,que,por,crit,x)=>Object.assign({t,que,por,crit},x||{});
const EJ=[];
const E=(tipo,niv,src,tit,enun,pasos,res,comp,lleva,nota)=>EJ.push({tipo,niv,src,tit,enun,pasos,res,comp,lleva,nota});

/* --- Tipo 1 --- */
E(1,1,'PC1 23-3 · P2','Sublimación del yodo',
'En la sublimación de {{I2(s)}}, menciona propiedades intensivas y extensivas involucradas.',
[S('Separar con la muestra doble','Imaginamos sublimar 1 g y luego 2 g de yodo, en las mismas condiciones, y vemos qué valores cambian.','Es una prueba que se puede escribir, mejor que repetir la definición.','Si se duplica, es extensiva; si se mantiene, intensiva.',{id:'La pregunta pide clasificar: necesitas un criterio único para todas las propiedades.'}),
 S('Listar y justificar','Intensivas: temperatura de sublimación (a una presión dada), presión de vapor, densidad, color y ΔH de sublimación por mol. Extensivas: masa, volumen, moles y calor total absorbido.','Cada lista sale de aplicar la prueba anterior.','Un valor «por mol» o «por gramo» es intensivo; el total es extensivo.',{err:'Escribir «calor de sublimación» sin decir si es el total (extensivo) o por mol (intensivo).'})],
'Intensivas: T de sublimación, presión de vapor, densidad, color, ΔH por mol. Extensivas: masa, volumen, moles, calor total.',
'Con 2 g se duplican masa, moles y calor; la temperatura de sublimación y el color no cambian.',
'Di siempre si hablas del total o de «por mol».');
E(1,1,'PC1 25-2 · P1B','¿Cuál no es una propiedad?',
'Señala cuál no es una propiedad de la materia: a) viscosidad · b) radiactividad · c) capilaridad · d) elasticidad.',
[S('Revisar cada alternativa','Viscosidad, elasticidad y radiactividad se atribuyen a la sustancia misma. La capilaridad es un <b>fenómeno</b>: el líquido sube o baja según la tensión superficial, la adhesión y el diámetro del tubo.','Lo que depende también del recipiente describe una interacción, no solo a la sustancia.','Propiedad: caracteriza a la materia. Fenómeno: algo que ocurre bajo ciertas condiciones.',{err:'Elegir radiactividad por ser «nuclear»: sigue siendo una propiedad de ciertos núcleos.'})],
'c) capilaridad.',
'Si cambias el tubo, cambia la altura que sube el mismo líquido.',
'Justifica por qué las otras sí son propiedades.',
'El enunciado es discutible: en algunos textos la capilaridad aparece como propiedad de los líquidos. Escribe tu criterio junto a la respuesta.');
E(1,1,'PC1 25-2 · P4','Energías renovables',
'¿Cuál no es una fuente de energía limpia y renovable? a) árbol · b) estiércol · c) sol · d) petróleo · d) gas natural.',
[S('Preguntar en cuánto tiempo se repone','Petróleo y gas natural tardan millones de años en formarse. Árbol, estiércol y sol se reponen en escalas humanas.','«Renovable» habla de la velocidad de reposición.','Renovable: se repone al ritmo en que se usa. No significa que no emita {{CO2}}.',{err:'Marcar árbol o estiércol porque al quemarse emiten {{CO2}}.'})],
'Petróleo y gas natural.',
'Ambos son combustibles fósiles.',
'Separa dos ideas: renovable y limpio.',
'El enunciado repite la letra «d)» y admite dos respuestas. Indícalo en tu hoja.');
E(1,2,'PC1 25-2 · P3','Identificar las sustancias A a E',
'Una muestra A se calienta en un horno y produce un gas B y un sólido C de punto de fusión definido. B sirve para respirar y en la digestión de los alimentos. La electrólisis de C fundido produce D y E. Identifica A, B, C, D y E.',
[S('Empezar por las pistas más fuertes','B se usa para respirar: es {{O2}}. Un sólido que al electrolizarse fundido da dos sustancias es un compuesto iónico: probamos {{KCl}}.','Las pistas de uso y de electrólisis reducen las opciones.','La electrólisis descompone compuestos: C no puede ser un elemento.',{id:'En problemas de identificación, parte del dato que menos opciones deja.'}),
 S('Reconstruir las reacciones','{{2KClO3 -> 2KCl + 3O2}} y {{2KCl(l) -> 2K + Cl2}}. Entonces A = {{KClO3}}, B = {{O2}}, C = {{KCl}}, D = K, E = {{Cl2}}.','Las dos reacciones explican todas las pistas.','Las ecuaciones deben estar balanceadas.',{err:'Creer que «no se descompone al calentar» basta para decir que C es un elemento: CaO tampoco se descompone y es un compuesto.'})],
'A = {{KClO3}}, B = {{O2}}, C = {{KCl}}, D = K, E = {{Cl2}}.',
'K: 2 = 2; Cl: 2 = 2; O: 6 = 6 en la primera ecuación.',
'La identificación se sostiene con ecuaciones, no solo con nombres.',
'Hay más de un juego de sustancias posible; este es el ejemplo más usual y conviene mostrar las reacciones.');
E(1,2,'PC1 22-1 · P1','Elemento o compuesto',
'Un sólido blanco A se calienta y da un sólido blanco B y un gas C. B no se descompone. C tiene las mismas propiedades que el producto de quemar carbono en exceso de oxígeno. Clasifica A, B y C como elementos o compuestos.',
[S('Identificar C','El carbono quemado en exceso de {{O2}} da {{CO2}}. Si C tiene las mismas propiedades, se comporta como {{CO2}}: es un compuesto.','Una sustancia se reconoce por sus propiedades.','Mismas propiedades, misma sustancia.'),
 S('Analizar A y B','A se descompone en otras sustancias: es un compuesto. Según el enunciado, B no se descompone, así que el curso espera «elemento».','La descomposición prueba que A tiene más de un elemento.','Una descomposición prueba que es compuesto; no descomponerse no prueba que sea elemento.',{err:'Usar «no se descompone» como prueba definitiva.'})],
'A: compuesto. B: elemento (según el enunciado). C: compuesto.',
'Caso real parecido: {{CaCO3 -> CaO + CO2}}, donde B = CaO es un compuesto muy estable.',
'Responde lo que el enunciado permite concluir y anota el límite de ese criterio.',
'El enunciado induce «B es elemento», pero con sustancias reales B suele ser un óxido. Escríbelo como observación.');
E(1,2,'PC1 22-1 · P2','La luz no tiene masa',
'Propón un experimento que muestre que la luz no tiene masa, a nivel de la tropósfera.',
[S('Diseñar una comparación','Caja <b>cerrada</b> con una batería y un foco, sobre una balanza analítica. Se lee la masa con el foco apagado y luego encendido.','Al estar cerrada no entra ni sale materia: solo cambia que hay luz dentro.','Cambiar una sola cosa y medir.',{id:'«Propón un experimento» pide montaje, medición y conclusión.'}),
 S('Concluir con honestidad','La lectura no cambia de forma medible: la luz no se comporta como materia.','El resultado solo vale hasta la sensibilidad de la balanza.','Declara el límite del instrumento.',{err:'Usar una caja abierta: cambiarían otras cosas, como el aire caliente.'})],
'La masa medida no cambia al encender la luz.',
'Límite: que el fotón tiene masa en reposo nula es un resultado de la física moderna; una balanza solo muestra que no se detecta.',
'Montaje, variable, medición y alcance de la conclusión.');
E(1,3,'PC1 25-2 · P1A','Elasticidad como propiedad',
'Explica, con una relación matemática, por qué la elasticidad es una propiedad intensiva.',
[S('Elegir el cociente correcto','Usamos el módulo de Young: $E=\\dfrac{F/A}{\\Delta L/L}$ (esfuerzo entre deformación unitaria).','$F/A$ y $\\Delta L/L$ ya están «divididos» entre el tamaño de la pieza.','Buscar un cociente en el que el tamaño se cancele.'),
 S('Cambiar el tamaño de la pieza','Con doble área se necesita doble fuerza para la misma deformación; con doble longitud, el estiramiento se duplica. $E$ no cambia.','Así se demuestra que depende del material, no de la cantidad.','Comparar la misma sustancia con otra geometría.',{err:'Usar la constante de resorte $k=F/\\Delta L$: depende del área y la longitud.'})],
'$E$ depende solo del material (y de la temperatura): es intensiva.',
'$k=EA/L$ cambia con la pieza; $E$ no.',
'Divide entre el tamaño y muestra que se cancela.');
E(1,3,'PC1 23-3, 25-1 y 26-1','El color es intensivo',
'Demuestra que el color de una sustancia es una propiedad intensiva.',
[S('Traducir color a una magnitud','En luz monocromática, el color corresponde a la longitud de onda: $\\dfrac{E_{total}}{N}=\\dfrac{hc}{\\lambda}$, con $N$ fotones.','Para hablar de intensivo necesitamos algo medible.','Color → λ.',{id:'«Demuestra» pide una relación, no una frase.'}),
 S('Duplicar la superficie','Con el doble de área que emite o refleja, se duplican $E_{total}$ y $N$; el cociente queda igual y λ no cambia.','Es el cociente de dos extensivas.','Si numerador y denominador se duplican, el cociente no cambia.',{err:'Inventar «masa de color por superficie»: el color no es materia.'})],
'λ no depende de la cantidad de muestra: el color es intensivo.',
'Una gota y un balde de la misma disolución tienen el mismo color a igual espesor observado.',
'Color → energía por fotón → cociente.',
'La relación vale para el caso monocromático. Con capas muy gruesas cambia la intensidad que se ve.');
E(1,3,'PC1 22-1 · P3','Tenacidad de los metales',
'Explica por qué la tenacidad de los metales es una propiedad intensiva.',
[S('Definirla como cociente','Tenacidad = energía absorbida hasta la fractura / volumen (J/m³).','Una pieza grande absorbe más energía total; por eso se divide entre el volumen.','Energía total: extensiva. Energía por volumen: intensiva.'),
 S('Duplicar la pieza','Con doble volumen se necesita cerca del doble de energía para romperla: el cociente se mantiene.','La relación interna del material es la misma.','Mismas condiciones de temperatura y de ensayo.',{err:'Confundir tenacidad (absorber energía antes de romper) con dureza (resistir rayado).'})],
'La tenacidad es intensiva porque es energía por unidad de volumen.',
'Unidades: J/m³, que no crecen con la muestra.',
'Cociente, muestra doble y conclusión.');

/* --- Tipo 2 --- */
E(2,1,'PC1 25-1 · P2','De AB a A₃B₂',
'El compuesto AB tiene 40 % de A en masa. Halla el % de B en {{A3B2}}.',
[S('Sacar la relación de masas atómicas','En 100 g de AB hay 40 g de A y 60 g de B. Como hay un átomo de cada uno, las masas atómicas están en relación A : B = 2 : 3.','El porcentaje fija la relación, aunque no conozcamos los valores.','En AB, moles de A = moles de B.',{id:'Si solo hay porcentajes, trabaja con proporciones.'}),
 S('Aplicar a A₃B₂','Con A = 2 y B = 3: masa de A = 3×2 = 6; masa de B = 2×3 = 6. Entonces %B = 6/12 = 50 %.','La nueva fórmula cambia cuántos átomos de cada uno hay.','%B = masa de B / masa total.',{err:'Responder 60 %: es el % de B en AB, no en {{A3B2}}.'})],
'%B = 50 %.','Masa de A = masa de B, así que cada uno es la mitad.','Porcentaje → relación de masas → nueva fórmula.');
E(2,1,'PC1 25-1 · P3','Fórmula de un óxido de hierro',
'160 g de un óxido {{FexOy}} reaccionan con {{H2}} y dan 112 g de Fe. Halla la fórmula. (Fe = 56, O = 16)',
[S('Hallar el oxígeno por diferencia','O = 160 − 112 = 48 g.','El hierro que sale es el que había; el resto del óxido era oxígeno.','Conservación de cada elemento.',{id:'Si te dan el metal obtenido, sigue al metal.'}),
 S('Pasar a moles y simplificar','Fe: 112/56 = 2 mol. O: 48/16 = 3 mol. Fórmula {{Fe2O3}}.','Los subíndices son proporciones en moles, no en gramos.','Dividir entre la masa atómica.',{err:'Usar la relación de gramos 112 : 48 como subíndices.'})],
'{{Fe2O3}}.','M = 160; 1 mol de óxido da 112 g de Fe.','Resta, moles, proporción.');
E(2,2,'PC1 25-1 · P4','Agua de un hidrato',
'2.032 g de cloruro de magnesio hidratado dejan 0.952 g de sal anhidra. Halla la fórmula. (Mg = 24.3, Cl = 35.5)',
[S('Masa de agua','Agua = 2.032 − 0.952 = 1.080 g.','Al calentar solo sale el agua.','La sal anhidra no cambia.'),
 S('Moles de cada parte','Agua: 1.080/18 = 0.0600 mol. {{MgCl2}} (M = 95.3): 0.952/95.3 = 0.00999 mol.','La fórmula relaciona moles.','Cada masa con su propia masa molar.',{err:'Dividir los gramos de agua entre los de sal.'}),
 S('Relación agua/sal','x = 0.0600/0.00999 ≈ 6.','x es cuántos moles de agua hay por mol de sal.','Redondear solo si queda muy cerca de un entero.')],
'{{MgCl2·6H2O}}.','M del hidrato = 203.3; 2.032/203.3 = 0.00999 mol, igual que la sal.','Agua por diferencia y relación de moles.');
E(2,3,'PC1 23-3 y 25-2','Mezcla de hidrocarburos',
'10 g de una mezcla con 60 % de propano ({{C3H8}}) y 40 % de un hidrocarburo desconocido se queman y dan 29 g de {{CO2}} y 18.8 g de {{H2O}}. Identifica el hidrocarburo.',
[S('C e H totales','C = 29×12/44 = 7.909 g. H = 18.8×2/18 = 2.089 g.','Todo el C fue a {{CO2}} y todo el H a agua.','Se rastrea cada elemento.',{id:'Combustión de una mezcla: calcula el total y resta lo conocido.'}),
 S('Restar el propano','En 6 g de propano: C = 6×36/44 = 4.909 g, H = 1.091 g.','El propano es el componente conocido.','El % en masa del propano aplica a los 10 g.',{err:'Asignar todo el {{CO2}} al desconocido.'}),
 S('Fórmula del desconocido','C = 3.000 g → 0.250 mol. H = 0.998 g → 0.998 mol. Relación H/C ≈ 4: {{CH4}}.','Las proporciones en moles dan la fórmula.','Dividir entre el menor.')],
'El hidrocarburo es metano, {{CH4}}.','C + H = 3.998 g ≈ 4 g, el 40 % de la muestra.','Total menos conocido, y el resto a moles.');

/* --- Tipo 3 --- */
E(3,2,'PC1 23-3 · P4','¿Quién limita?',
'{{FeCl2 + 2NH3 + 2H2O -> Fe(OH)2 + 2NH4Cl}}. Hay 78.5 g de {{FeCl2}}, 25.0 g de {{NH3}} y 25.0 g de {{H2O}}. Halla el reactivo limitante y los gramos de {{NH4Cl}}. (Fe = 56, Cl = 35.5, N = 14)',
[S('Moles de cada reactivo','{{FeCl2}}: 78.5/127 = 0.618. {{NH3}}: 25/17 = 1.471. {{H2O}}: 25/18 = 1.389.','La ecuación compara moles.','Masa entre masa molar.'),
 S('Dividir entre el coeficiente','0.618/1 = 0.618; 1.471/2 = 0.735; 1.389/2 = 0.694. El menor es el del {{FeCl2}}.','Así se ve cuántas «veces» alcanza cada reactivo.','El menor cociente limita.',{err:'Elegir el de menor masa o menos moles sin dividir entre el coeficiente.',id:'Cuando hay cantidades de varios reactivos, siempre hay que buscar el limitante.'}),
 S('Calcular el producto','n({{NH4Cl}}) = 2×0.618; masa = 1.236×53.5 = 66.1 g.','Todo se calcula desde el limitante.','Usar la relación 1 : 2.')],
'Limitante {{FeCl2}}; 66.1 g de {{NH4Cl}}.','Masa que reacciona: 121.8 g = 55.6 g de {{Fe(OH)2}} + 66.1 g de {{NH4Cl}}.','Moles, dividir, producto desde el menor.');
E(3,3,'PC1 26-1 · P1','Mezcla de dos sólidos',
'{{A(s) + 2B(g) -> 2D(s) + C(g) + E(g)}} y {{F(s) + B -> D + C + E}}. 12.5 g de una mezcla de A y F producen 11 g de D. Halla el % de A. (A = 120, B = 36.5, D = 66, F = 84)',
[S('Plantear las incógnitas','x = gramos de A; 12.5 − x = gramos de F. Moles de D totales: 11/66 = 1/6.','Las dos reacciones aportan el mismo producto.','Una incógnita con la masa total.',{id:'Dos sólidos y un producto común: sistema de mezclas.'}),
 S('Sumar los aportes a D','$\\dfrac{2x}{120}+\\dfrac{12.5-x}{84}=\\dfrac16$','A da 2 mol de D por mol; F da 1.','Aporte = moles × relación.',{err:'Olvidar el 2 del aporte de A.'}),
 S('Resolver','x = 3.75 g, o sea 30 % de A.','Queda una ecuación lineal.','Comprobar sustituyendo.')],
'30 % de A.','0.0625 + 0.1042 = 0.1667 mol de D ✓','Moles entre coeficiente y sumar lo que va al mismo producto.',
'Los datos no conservan la masa (C + E da 61 en una reacción y 54.5 en la otra). Resolvemos con moles, que es lo que pide la pregunta; anótalo.');

/* --- Tipo 4 --- */
E(4,1,'PC1 26-1 · P4','ΔH con formaciones',
'Halla el ΔH de {{NH3(g) + HCl(g) -> NH4Cl(s)}}. Datos del examen (kJ/mol): {{NH3}} −92.3, {{HCl}} −46.1, {{NH4Cl}} −314.4.',
[S('Productos menos reactivos','ΔH = −314.4 − (−92.3 − 46.1) = −176.0 kJ.','Con entalpías de formación no hace falta acomodar ecuaciones.','Cada término con su coeficiente.',{id:'Si el dato es ΔHf de todas las sustancias, usa la fórmula directa.',err:'Restar al revés: sale +176.0.'})],
'ΔH = −176.0 kJ (exotérmica).','Signo negativo: se forma un sólido iónico a partir de dos gases.','Productos menos reactivos, con signos entre paréntesis.',
'El examen llama «calor de combustión» a una reacción que no es combustión y tiene intercambiados los ΔHf (NH₃ es −46.1 y HCl −92.3). El resultado no cambia.');
E(4,2,'PC1 25-1 · P6','Hess: formación del CS₂',
'Halla el ΔHf de {{CS2(l)}}. (1) {{C(s) + O2 -> CO2}}, −393.5 kJ · (2) {{S(s) + O2 -> SO2}}, −296.1 kJ · (3) {{CS2(l) + 3O2 -> CO2 + 2SO2}}, −1072 kJ.',
[S('Escribir la ecuación meta','{{C(s) + 2S(s) -> CS2(l)}}','La meta indica qué debe quedar a cada lado.','Elementos en estado estándar y 1 mol del compuesto.',{id:'Piden un ΔH que no está y dan otras reacciones: es Hess.'}),
 S('Acomodar cada ecuación','(1) queda igual: −393.5. (2) se multiplica por 2: −592.2. (3) se invierte: +1072.','La meta pide 1 C y 2 S a la izquierda, y {{CS2}} a la derecha.','Si multiplicas, multiplica ΔH; si inviertes, cambia el signo.',{err:'Girar la (3) y conservar −1072.'}),
 S('Sumar y cancelar','Se cancelan {{CO2}}, 2{{SO2}} y 3{{O2}}. ΔHf = −393.5 − 592.2 + 1072 = +86.3 kJ/mol.','Lo que aparece a ambos lados no forma parte del cambio.','Deben quedar solo las especies de la meta.')],
'ΔHf = +86.3 kJ/mol.','Por la combustión: −1072 = −393.5 + 2(−296.1) − x, de donde x = +86.3 ✓','Primero la meta; luego, para cada sustancia, decide si su ecuación se invierte o se multiplica.');
E(4,2,'PC1 25-1 · P7','Combustión del benceno',
'Halla el calor de combustión por mol de benceno líquido. ΔHf (kJ/mol): {{C6H6}} +49.04, {{H2O(l)}} −187.6, {{CO2}} −393.5.',
[S('Escribir la combustión de 1 mol','{{C6H6(l) + 15/2 O2 -> 6CO2 + 3H2O(l)}}','Los coeficientes entran en el cálculo.','1 mol de combustible; {{O2}} tiene ΔHf = 0.'),
 S('Productos menos reactivos','[6(−393.5) + 3(−187.6)] − 49.04 = −2972.8 kJ/mol.','Es la definición con formaciones.','Multiplica cada ΔHf por su coeficiente.',{err:'Sumar los ΔHf sin los coeficientes 6 y 3.'})],
'ΔHc = −2972.8 kJ/mol.','Es negativo y grande, como toda combustión.','Ecuación balanceada antes de usar datos.',
'El dato −187.6 para H₂O(l) no es el real (−285.8). Con el real saldría −3267.4 kJ/mol. En el examen usa el dato dado y anótalo.');
E(4,3,'PC1 22-1 · P9','Hess con cuatro ecuaciones',
'Halla el ΔH de {{H(g) + I(g) -> HI(g)}}. I: {{1/2 H2 + 1/2 I2(s) -> HI}}, +6.33 · II: {{1/2 H2 -> H}}, +52.1 · III: {{1/2 I2(g) -> I}}, +18.1 · IV: {{I2(s) -> I2(g)}}, +14.9 (kcal).',
[S('Ubicar cada especie de la meta','H(g) e I(g) van a la izquierda; HI a la derecha.','Guía qué ecuaciones se invierten.','Cada especie sale de una ecuación.'),
 S('Acomodar','I igual: +6.33. II invertida: −52.1. III invertida: −18.1. IV invertida y ×½: −7.45.','III deja {{I2(g)}} y I usa {{I2(s)}}: la IV los conecta.','Cancelar solo especies idénticas, con el mismo estado.',{err:'Cancelar {{I2(g)}} con {{I2(s)}}.'}),
 S('Sumar','ΔH = 6.33 − 52.1 − 18.1 − 7.45 = −71.32 kcal.','Suma de Hess.','Revisar que solo quede la meta.')],
'ΔH = −71.32 kcal.','Formar un enlace libera energía: el signo negativo es coherente.','Los estados físicos cuentan como especies distintas.');
E(4,3,'PC1 25-2 · P6','Sacarosa: combustión y descomposición',
'I: {{H2 + 1/2 O2 -> H2O(l)}}, −68.3 · II: {{C + O2 -> CO2}}, −94.1 · III: {{12C + 11H2 + 11/2 O2 -> C12H22O11}}, −535 (kcal). Halla el ΔH de a) la combustión de la sacarosa y b) su descomposición en C y agua.',
[S('Escribir las dos metas','a) {{C12H22O11 + 12O2 -> 12CO2 + 11H2O(l)}}. b) {{C12H22O11 -> 12C + 11H2O(l)}}.','Son reacciones distintas con los mismos datos.','Descomposición en C y agua: no aparece {{CO2}}.'),
 S('Combustión','ΔH = 12(−94.1) + 11(−68.3) − (−535) = −1345.5 kcal.','I, II y III son formaciones.','Productos menos reactivos.'),
 S('Descomposición','ΔH = 11(−68.3) − (−535) = −216.3 kcal.','El C es un elemento: su ΔHf es 0.','Solo el agua y la sacarosa aportan.',{err:'Producir {{CO2}} en la descomposición.'})],
'a) −1345.5 kcal · b) −216.3 kcal.','−216.3 + 12(−94.1) = −1345.5 ✓ (quemar el carbono que quedó).','Escribe la ecuación pedida con estados y recién decide el método.');

/* --- Tipo 5 --- */
E(5,1,'PC1 22-1 · P7','Trabajo de compresión',
'7 g de {{N2}} a 1 atm se comprimen de forma isotérmica y reversible hasta la mitad del volumen, a 27 °C. Halla el trabajo sobre el gas.',
[S('Identificar el proceso y los datos','n = 7/28 = 0.25 mol; T = 300 K; V₂/V₁ = 1/2.','«Isotérmica y reversible» fija la fórmula.','T en kelvin.',{id:'La forma del proceso decide la ecuación de trabajo.'}),
 S('Aplicar la fórmula','W = −nRT ln(V₂/V₁) = −0.25×8.314×300×ln 0.5 = +432 J.','La presión cambia durante la compresión: se integra.','Compresión: W positivo (entra al gas).',{err:'Usar 27 en lugar de 300 K, o W = −PΔV con P constante.'})],
'W = +432 J.','Positivo, como debe ser al comprimir. La presión inicial es un dato que no se usa.','Proceso, fórmula, signo.');
E(5,2,'PC1 22-1 · P8','De ΔE a ΔH',
'{{C6H6(l) + 15/2 O2 -> 3H2O(l) + 6CO2}}, ΔE = −780 kcal/mol a 25 °C. Halla ΔH. (R = 1.99 cal/K·mol)',
[S('Contar solo gases','Δn = 6 − 7.5 = −1.5.','Los líquidos casi no cambian de volumen.','Productos gaseosos menos reactivos gaseosos.',{err:'Contar el benceno o el agua líquida.'}),
 S('Aplicar la relación','ΔH = ΔE + ΔnRT = −780 + (−1.5)(1.99×10⁻³)(298) = −780.89 kcal/mol.','A presión constante se suma el trabajo de expansión.','R en kcal para que coincidan las unidades.',{err:'Sumar R en cal a un dato en kcal.'})],
'ΔH = −780.89 kcal/mol.','La corrección es pequeña (≈ 0.9 kcal) frente a 780.','Δn de gases y unidades coherentes.');
E(5,3,'PC1 26-1 · P3','Volumen constante y presión constante',
'Un gas en 25.00 L absorbe 1000 kJ. Halla ΔU a) a volumen constante y b) a presión constante, si el volumen final es 28.95 L.',
[S('Caso a: V constante','W = 0, así que ΔU = Q = +1000 kJ.','Sin cambio de volumen no hay trabajo de expansión.','Isócoro: ΔU = Q.',{err:'Escribir ΔU = 0.'}),
 S('Caso b: P constante','ΔV = 3.95 L. W = −PΔV = −3.95P atm·L = −0.400P kJ (P en atm).','El gas empuja al entorno y entrega energía.','1 atm·L = 101.3 J.'),
 S('Balance','ΔU = 1000 − 0.400P kJ. Con P = 1 atm: 999.6 kJ.','Primera ley.','ΔU = Q + W.')],
'a) 1000 kJ · b) (1000 − 0.400P) kJ; 999.6 kJ a 1 atm.','En b) ΔU es algo menor que Q porque parte se va en trabajo.','Si falta un dato, deja la respuesta en función de él y di qué supones.',
'El enunciado no da la presión de la parte b). Declara tu supuesto.');

/* --- Tipo 6 --- */
E(6,2,'PC1 25-2 · P2','Titulación con permanganato',
'{{MnO4^-}} pasa a {{Mn^2+}} y {{H2SO3}} a {{HSO4^-}}. ¿Cuántos mL de {{KMnO4}} 0.25 M oxidan 200 mL de {{H2SO3}} 0.115 M? Da también los pesos equivalentes. (K = 39, Mn = 55, S = 32)',
[S('Semirreacciones','{{MnO4^- + 8H^+ + 5e^- -> Mn^2+ + 4H2O}} y {{H2SO3 + H2O -> HSO4^- + 3H^+ + 2e^-}}.','Para titular se necesita la relación en moles, y sale del balance.','Átomos y carga en cada mitad.',{id:'Volumen y molaridad de uno, piden volumen del otro: titulación redox.'}),
 S('Sumar','×2 y ×5: {{2MnO4^- + 5H2SO3 + H^+ -> 2Mn^2+ + 5HSO4^- + 3H2O}}.','10 electrones entran y salen.','Electrones iguales.'),
 S('Relación molar y volumen','n({{H2SO3}}) = 0.200×0.115 = 0.023. n({{MnO4^-}}) = 0.023×2/5 = 0.0092. V = 0.0092/0.25 = 36.8 mL.','La ecuación da 2 : 5.','V = n/M.',{err:'Usar relación 1 : 1.'}),
 S('Pesos equivalentes','{{KMnO4}}: 158/5 = 31.6. {{H2SO3}}: 82/2 = 41.','Cada fórmula transfiere 5 y 2 electrones.','PE = M/e⁻.')],
'V = 36.8 mL; PE = 31.6 y 41 g/eq.','En normalidad: 0.25×5×36.8 = 0.115×2×200 = 46 ✓','Balancea, saca la relación y recién calcula.');
E(6,2,'PC1 23-3 · P7','Hierro en un mineral',
'1.362 g de mineral con {{Fe3O4}} se disuelven y el hierro se reduce a {{Fe^2+}}. Se gastan 39.42 mL de {{KMnO4}} 0.0281 M. Halla el % de {{Fe3O4}}. (Fe = 56, O = 16)',
[S('Ecuación de la titulación','{{MnO4^- + 5Fe^2+ + 8H^+ -> Mn^2+ + 5Fe^3+ + 4H2O}}','Define la relación 1 : 5.','Electrones: 5 ganados, 5 cedidos.'),
 S('Moles de hierro','n({{MnO4^-}}) = 0.03942×0.0281 = 1.108×10⁻³; Fe = ×5 = 5.539×10⁻³ mol.','El titulante mide cuánto Fe había.','Volumen en litros.'),
 S('Volver al óxido','Cada {{Fe3O4}} tiene 3 Fe: 1.846×10⁻³ mol → 0.428 g → 31.4 %.','Se reporta el compuesto, no el ion.','% = masa del óxido / masa de muestra.',{err:'Olvidar dividir entre 3.'})],
'31.4 % de {{Fe3O4}}.','0.428 g es menor que la muestra de 1.362 g, como debe ser.','Titulante → ion → compuesto → porcentaje.');
E(6,2,'PC1 26-1 · P2','Balanceo en medio básico: aluminio y nitrito',
'{{Al + KNO2 + 5KOH -> K3[Al(OH)6] + NH3}} (medio básico). Escribe la ecuación iónica, la molecular y los pesos equivalentes.',
[S('Quién cambia','Al: 0 → +3 (reductor). N: +3 → −3 (oxidante).','Define las dos mitades.','Estados de oxidación.',{id:'KOH y cambios de estado: redox en medio básico.'}),
 S('Semirreacciones','Oxidación: {{Al + 6OH^- -> [Al(OH)6]^3- + 3e^-}} (×2). Reducción: {{NO2^- + 5H2O + 6e^- -> NH3 + 7OH^-}}.','En medio básico se usa OH⁻ y agua.','Carga y átomos iguales.',{err:'Olvidar el agua.'}),
 S('Sumar y volver a molecular','Iónica: {{2Al + NO2^- + 5OH^- + 5H2O -> 2[Al(OH)6]^3- + NH3}}. Molecular: {{2Al + KNO2 + 5KOH + 5H2O -> 2K3[Al(OH)6] + NH3}}.','Se reponen los K⁺.','K = 6 y O = 12 a cada lado.'),
 S('Pesos equivalentes','{{KNO2}}: 85/6 = 14.17. Al: 27/3 = 9.','N gana 6 electrones; Al pierde 3.','PE = M/e⁻.')],
'Ver ecuaciones; PE: KNO₂ = 14.17, Al = 9.','El examen no da masas atómicas: usamos K = 39, N = 14, Al = 27.','El agua también se balancea: el enunciado puede traerla incompleta.');
E(6,3,'PC1 25-1 · P5','Cromo y clorato en medio básico',
'{{Cr2(SO4)3 + KClO3 + KOH -> K2CrO4 + KCl + K2SO4 + H2O}}. Balancea, suma los coeficientes de los reactantes y halla los pesos equivalentes del oxidante y del reductor. (Cr = 52, S = 32, O = 16, K = 39, Cl = 35.5)',
[S('Ubicar quién cambia','Cr pasa de +3 a +6 (se oxida) y Cl de +5 a −1 (se reduce). {{Cr2(SO4)3}} es el reductor y {{KClO3}} el oxidante.','K⁺ y {{SO4^2-}} no cambian: van al final.','La suma de estados de oxidación es la carga.',{id:'Cambios de estado y KOH: redox en medio básico.'}),
 S('Oxidación','{{Cr^3+ + 8OH^- -> CrO4^2- + 4H2O + 3e^-}}','En básico, O e H se ajustan con OH⁻ y agua.','Carga −5 a cada lado.',{err:'Usar H⁺ en medio básico.'}),
 S('Reducción','{{ClO3^- + 3H2O + 6e^- -> Cl^- + 6OH^-}}','El cloro baja 6 unidades: gana 6 electrones.','Carga −7 a cada lado.'),
 S('Igualar y sumar','Oxidación ×2, se suma y se cancela: {{2Cr^3+ + ClO3^- + 10OH^- -> 2CrO4^2- + Cl^- + 5H2O}}.','Electrones cedidos = recibidos.','Cancelar OH⁻ y agua repetidos.'),
 S('Forma molecular','{{Cr2(SO4)3 + KClO3 + 10KOH -> 2K2CrO4 + KCl + 3K2SO4 + 5H2O}}. Suma de reactantes = 12.','Se reponen los espectadores.','K = 11 y O = 25 en ambos lados.'),
 S('Pesos equivalentes','Reductor: 392/6 = 65.33. Oxidante: 122.5/6 = 20.42.','Una fórmula de sulfato tiene 2 Cr × 3 e⁻.','PE = M/e⁻ por fórmula.',{err:'Dividir 392 entre 3.'})],
'Coeficientes de reactantes: 12; PE = 65.33 (reductor) y 20.42 (oxidante) g/eq.','K: 1 + 10 = 4 + 1 + 6 = 11 ✓','Primero quién cambia, luego cada mitad con átomos y carga, y los espectadores al final.');
E(6,3,'PC1 23-3 · P6','Prueba de alcoholemia',
'En la prueba de alcohol, {{KMnO4}} en medio {{H2SO4}} pasa a Mn(II) y el etanol a ácido acético. Escribe la ecuación iónica y la molecular, la suma de coeficientes y los pesos equivalentes.',
[S('Semirreacciones','{{MnO4^- + 8H^+ + 5e^- -> Mn^2+ + 4H2O}} y {{C2H5OH + H2O -> CH3COOH + 4H^+ + 4e^-}}.','Medio ácido: H⁺ y agua.','Carga y átomos en cada una.'),
 S('Igualar 20 electrones','×4 y ×5: {{4MnO4^- + 5C2H5OH + 12H^+ -> 4Mn^2+ + 5CH3COOH + 11H2O}}.','mcm(5, 4) = 20.','Simplificar H⁺ y agua.'),
 S('Molecular','{{4KMnO4 + 5C2H5OH + 6H2SO4 -> 4MnSO4 + 5CH3COOH + 2K2SO4 + 11H2O}}. Suma = 37.','El sulfato acompaña a K⁺ y Mn²⁺.','Contar todos los coeficientes.',{err:'Olvidar el {{K2SO4}}.'}),
 S('Pesos equivalentes','{{KMnO4}}: 158/5 = 31.6. Etanol: 46/4 = 11.5.','Electrones por fórmula.','PE = M/e⁻.')],
'Suma = 37; PE = 31.6 y 11.5 g/eq.','S: 6 = 4 + 2 ✓','Balancea iónica primero y completa la molecular al final.');
E(6,3,'PC1 23-3 · P5','Dos casos con trampa',
'Balancea: a) {{Cu2S(s) + NO3^- -> Cu^2+ + S8 + NO2}} (ácido). b) {{BiO^+ + NO3^- + Al -> Bi + NH3 + AlO2^-}} (básico).',
[S('a) Dos elementos se oxidan a la vez','Cu (+1 → +2) y S (−2 → 0) van en la misma mitad: {{8Cu2S -> 16Cu^2+ + S8 + 32e^-}}.','Ambos están en el mismo compuesto.','Partir de la molécula S₈ obliga a tomar 8 {{Cu2S}}.',{id:'Si un compuesto cambia en dos átomos, no lo separes.'}),
 S('a) Sumar la reducción','{{8Cu2S + 32NO3^- + 64H^+ -> 16Cu^2+ + S8 + 32NO2 + 32H2O}}','{{NO3^- + 2H^+ + e^- -> NO2 + H2O}}, ×32.','Electrones iguales.'),
 S('b) Dos oxidantes','Reducciones juntas, 1 a 1: {{BiO^+ + NO3^- + 7H2O + 11e^- -> Bi + NH3 + 11OH^-}}. Oxidación: {{Al + 4OH^- -> AlO2^- + 2H2O + 3e^-}}.','Se necesita fijar la proporción entre los dos oxidantes.','La proporción 1:1 es una convención.',{err:'Creer que solo hay un balanceo posible.'}),
 S('b) Igualar electrones','×3 y ×11: {{3BiO^+ + 3NO3^- + 11Al + 11OH^- -> 3Bi + 3NH3 + 11AlO2^- + H2O}}.','mcm(11, 3) = 33.','La carga total es −11 a cada lado.')],
'Ver las dos ecuaciones balanceadas.','b) carga: +3 − 3 − 11 = −11 a la izquierda y −11 a la derecha ✓','Con dos oxidantes, declara la proporción que usas.',
'En b) hay infinitos balanceos; la proporción 1:1 entre BiO⁺ y NO₃⁻ es la convención usual.');
/* ===== Adicionales (tipos 7 y 8, sin práctica) ===== */
const ADIC=[
 {id:7,sim:'At',n:'Adicional: teoría atómica',c:'#1D4ED8',b:'#E3ECFF',neon:'#3B82F6'},
 {id:8,sim:'Qb',n:'Adicional: calor y balances',c:'#9A3412',b:'#FFEDE0',neon:'#FB7185'}
];
TEORIA[7]=[['Partículas y fotones','<p>Protones $=Z$, neutrones $=A-Z$, electrones $=Z-\\text{carga}$. Masa promedio $=\\sum(\\text{masa}\\times\\text{abundancia})$. Luz: $c=\\lambda\\nu$, $E=h\\nu$.</p>'],['Fotoelectricidad y espectros','<p>$\\dfrac{hc}{\\lambda}=\\Phi+E_c$, con $E_c=eV_f$. Hidrógeno: $\\dfrac1\\lambda=R\\left(\\dfrac1{n_f^2}-\\dfrac1{n_i^2}\\right)$, $R=1.097\\times10^7$ m⁻¹ (Balmer: $n_f=2$). De Broglie: $\\lambda=h/mv$. Heisenberg: $\\Delta x\\,\\Delta p\\ge h/4\\pi$.</p><p>Las constantes cambian entre exámenes: usa las que te den.</p>']];
TEORIA[8]=[['Calor y potencia','<p>$Q=m\\,c_e\\,\\Delta T$ y $P=Q/t$. En un gas ideal isotérmico, $\\Delta U=0$.</p>'],['Balances de materia','<p>Lo que entra es igual a lo que sale (total y por componente). Con reacción se conservan los <b>átomos</b>. El {{N2}} es inerte. Aire: 21 % {{O2}} y 79 % {{N2}} en moles.</p>']];
FORMULAS[7]=[['Fotón','$E=h\\nu=\\dfrac{hc}{\\lambda}$','λ en metros.'],['Efecto fotoeléctrico','$\\dfrac{hc}{\\lambda}=\\Phi+eV_f$',''],['Rydberg','$\\dfrac1\\lambda=R\\left(\\dfrac1{n_f^2}-\\dfrac1{n_i^2}\\right)$','Emisión: n_i > n_f.'],['De Broglie','$\\lambda=\\dfrac{h}{mv}$','']];
FORMULAS[8]=[['Calor sensible','$Q=m\\,c_e\\,\\Delta T$','Agua: 4180 J/(kg·K).'],['Potencia','$P=\\dfrac{Q}{t}$',''],['Balance','$\\text{entra}=\\text{sale}$','Elige una base de cálculo.']];

const A=(tipo,niv,src,tit,enun,pasos,res,comp,lleva,nota)=>EJ.push({tipo,niv,src,tit,enun,pasos,res,comp,lleva,nota});
A(7,1,'PC1 15-1','Completar la tabla de isótopos','Completa Z, A, protones, neutrones y electrones de: {{63Cu}}, {{40K}}, un átomo X con 29 protones y 36 neutrones, {{40Ca}} y un átomo Y con Z = 19 y 20 neutrones.',
[S('Usar las tres reglas','Protones = Z, neutrones = A − Z, electrones = Z en un átomo neutro.','Z identifica al elemento; A cuenta nucleones.','A = protones + neutrones.'),S('Llenar (Z, A, p, n, e)','{{63Cu}}: 29, 63, 29, 34, 29. {{40K}}: 19, 40, 19, 21, 19. X: 29, 65, 29, 36, 29 (es {{65Cu}}). {{40Ca}}: 20, 40, 20, 20, 20. Y: 19, 39, 19, 20, 19 (es {{39K}}).','Cada fila sale de las reglas.','El símbolo lo decide Z.',{err:'Confundir {{40K}} con {{40Ca}}: mismo A, distinto Z (isóbaros).'})],
'Tabla completa en el paso 2.','63 − 29 = 34 neutrones ✓','Z manda la identidad; A solo cuenta.');
A(7,1,'PC1 2018-2','Masa atómica del silicio','Halla la masa atómica del Si con: 27.976927 u (92.23 %), 28.976495 u (4.67 %) y 29.973770 u (3.10 %).',
[S('Promedio ponderado','Σ(masa × abundancia decimal) = 28.09 u.','Cada isótopo pesa según cuánto abunda.','Las abundancias suman 1.',{err:'Sumar las tres masas y dividir entre 3.'})],'28.09 u.','Queda cerca de 28, el isótopo mayoritario.','Ponderar, no promediar.');
A(7,2,'PC1 2021-I y otras','Conceptos: verdadero o falso','Decide: a) «más intensidad de luz da electrones más rápidos»; b) «si la intensidad es grande, siempre hay efecto fotoeléctrico»; c) menciona fenómenos que muestran cuantización o carácter corpuscular; d) sobre números cuánticos.',
[S('Fotoelectricidad','a) Falso: la intensidad cambia cuántos electrones salen. b) Falso: se necesita frecuencia mayor que la umbral.','La energía de cada fotón depende de la frecuencia.','Intensidad = número de fotones.'),S('Evidencias','c) Efecto fotoeléctrico, efecto Compton, radiación de cuerpo negro y espectros de líneas.','Solo se explican con energía en paquetes.','Nombra fenómeno y qué muestra.'),S('Números cuánticos','«m define la forma» es falso (la forma la da l). «Trayectoria definida» es falso. «(4,1,0,−½) es 4p⁵» es correcto (m desde −1, primero +½). «Fe tiene 3 orbitales llenos en el último nivel» es falso: en el nivel 4 solo está 4s.','Se aplican las reglas de llenado.','Sigue el convenio que use tu profesor.')],
'a) F · b) F · c) ver paso 2 · d) ver paso 3. El neutrón, a igual rapidez que el electrón, tiene λ más corta.','Revisado lógicamente.','Intensidad no es lo mismo que frecuencia.');
A(7,2,'PC1 22-1 · P6','¿Qué metal es?','Una llama emite a ν = 6.59×10¹⁴ Hz. Usa la tabla: Ag 328.1, Au 267.6, Ba 455.4, Ca 422.7, Cu 324.8, Fe 372.0, K 404.7, Mg 285.2, Na 589.6, Ni 341.5 nm.',
[S('Pasar a longitud de onda','λ = c/ν = 2.998×10⁸ / 6.59×10¹⁴ = 454.9 nm.','La tabla está en nm.','1 nm = 10⁻⁹ m.'),S('Comparar','El más cercano es Ba (455.4 nm).','Cada elemento tiene su línea.','El valor más próximo.')],'Bario.','La diferencia es de 0.5 nm.','Convierte antes de buscar en la tabla.');
A(7,2,'PC1 15-1','Fotones por minuto','Una fuente de 610 nm entrega 0.115 W. ¿Cuántos fotones emite en 1 minuto? (h = 6.62×10⁻³⁴, c = 3×10⁸)',
[S('Energía de un fotón','E = hc/λ = 3.26×10⁻¹⁹ J.','Cada fotón lleva esa energía.','λ en metros.'),S('Energía en un minuto y cociente','0.115×60 = 6.9 J. N = 6.9/3.26×10⁻¹⁹ = 2.12×10¹⁹.','W es J por segundo.','Unidades: J/J.',{err:'Olvidar el 60.'})],'2.12×10¹⁹ fotones.','Orden 10¹⁹, razonable para una fuente débil.','Potencia × tiempo = energía total.');
A(7,3,'PC1 15-1 y 2018-2','Saltos en el hidrógeno','a) Una línea de Balmer está en 410.2 nm: ¿desde qué nivel cae? b) Un electrón en n = 7 emite a 2170 nm: ¿a qué nivel llega?',
[S('a) Despejar n inicial','1/n² = 0.25 − 0.22227 → n = 6.','Balmer: llega a n = 2.','1/(λR) con λ en metros.'),S('b) Despejar n final','1/n_f² = 0.04201 + 0.02041 → n_f = 4.','Ahora la incógnita es el nivel de llegada.','Emisión: n_i > n_f.',{err:'Intercambiar n_i con n_f.'})],'a) n = 6 · b) n = 4.','410 nm es violeta (visible); 2170 nm es infrarrojo.','Identifica qué nivel es la incógnita antes de despejar.');
A(7,3,'PC1 15-1','Ondas de materia','a) Longitud de onda de un electrón acelerado con 104 V. b) ¿Tiene sentido para una persona de 70 kg a 1 m/s?',
[S('a) Velocidad y λ','v = √(2eV/m) = 6.05×10⁶ m/s; λ = h/mv = 1.20×10⁻¹⁰ m.','La energía eléctrica se vuelve cinética.','Unidades SI.'),S('b) Objeto macroscópico','λ ≈ 9.5×10⁻³⁶ m: no se puede observar.','h es diminuta frente a mv.','Comparar λ con el tamaño del objeto.')],'a) 1.20×10⁻¹⁰ m · b) no es observable.','El electrón tiene λ del tamaño de un átomo.','La onda importa cuando λ es comparable al sistema.');
A(7,3,'PC1 22-1 · P5','Potencial de frenado','Ag (Φ = 7.52×10⁻¹⁹ J) se ilumina con λ = 36 nm. Halla el potencial de frenado. (h = 6.626×10⁻³⁴)',
[S('Energía del fotón','E = hc/λ = 5.518×10⁻¹⁸ J.','Es lo que llega a cada electrón.','λ = 36×10⁻⁹ m.'),S('Energía cinética y potencial','E_c = E − Φ = 4.77×10⁻¹⁸ J; V_f = E_c/e = 29.75 V (29.8 con c = 3×10⁸).','El campo frena toda la energía cinética.','e·V_f = E_c.',{err:'Restar potencias de 10 distintas sin igualarlas.'})],'V_f ≈ 29.8 V.','E > Φ, así que sí hay emisión.','Fotón menos función trabajo, y dividir entre e.');

A(8,1,'PC1 15-1 y 2021-I','Clasificar propiedades y cambios','a) Color, densidad, oxidación, putrefacción: ¿físicas o químicas? b) ¿Cuál es intensiva: capacidad calorífica, inercia o entalpía molar de combustión del metano? c) ¿Quitar el sarro y hornear un bizcocho son cambios físicos o químicos?',
[S('Aplicar las dos preguntas','¿Cambia la sustancia? (química). ¿Depende de la cantidad? (extensiva).','Son criterios independientes.','Responder cada uno por separado.'),S('Responder','a) Color y densidad: físicas intensivas; oxidación y putrefacción: químicas intensivas. b) La entalpía molar. c) Ambos son cambios químicos.','Lo «por mol» no depende de la cantidad.','Capacidad calorífica depende de la masa.',{err:'Confundir capacidad calorífica con calor específico.'})],'Ver paso 2.','Revisado lógicamente.','Molar o específico implica intensivo.');
A(8,1,'PC1 15-1','Fases, componentes y separación','Para: agua con alcohol, {{KI}} + {{Pb(NO3)2}} en agua, acero, y etanol con parafina a 50 °C. Indica tipo de mezcla, fases y cómo separar.',
[S('Contar fases','Agua-alcohol: homogénea, 1 fase (destilación). KI + Pb(NO₃)₂: heterogénea, 2 fases por el precipitado amarillo {{PbI2}} (filtración). Acero: homogénea, 1 fase (cambios de fase controlados). Etanol-parafina: heterogénea, 2 fases (decantación).','La separación usa una diferencia de propiedad.','Fase: porción uniforme.')],'Ver paso 1.','El acero se trata como homogéneo a nivel de curso. La parafina se asume fundida a 50 °C; si no, se filtra.','Primero fases, luego método.');
A(8,2,'PC1 2021-I','Calentador solar','Un colector de 10 m² recibe 450 W/m². ¿En cuánto tiempo calienta 1 m³ de agua de 20 a 50 °C?',
[S('Calor necesario','Q = 1000 kg × 4180 × 30 = 1.254×10⁸ J.','Es calor sensible.','1 m³ de agua ≈ 1000 kg.'),S('Potencia y tiempo','P = 450×10 = 4500 W; t = Q/P = 27 867 s = 7.74 h.','El área multiplica la irradiancia.','W/m² × m² = W.',{err:'No multiplicar por el área.'})],'7.74 h.','Orden de un día de sol, razonable.','Energía entre potencia.');
A(8,2,'PC1 2022-1 y 2021-I','¿Calor o trabajo?','a) Un gas en un pistón pasa de 5 a 2 atm a T constante: ¿hay calor? b) «Una botella que baja de Chosica a Lima: el cambio es solo calor». ¿Correcto?',
[S('a) Isotérmico','Sí: ΔU = 0, así que Q = −W, y al expandirse el gas realiza trabajo.','Para mantener T debe entrar calor.','ΔU depende solo de T.'),S('b) Botella','No necesariamente: cambian presión y volumen, así que puede haber trabajo.','Calor y trabajo son dos formas de transferir energía.','Revisar qué variables cambian.')],'a) Sí, entra calor. b) No es correcto.','Revisado lógicamente.','Temperatura constante no significa «sin calor».');
A(8,2,'PC1 2022-1','Dos cambios de ecuación','a) Halla ΔH por mol de {{H2}} del objetivo formado con: (1) {{NH3 + HCl -> NH4Cl}}, −176.00; (2) {{3H2 + N2 -> 2NH3}}, −92.22; (3) {{1/2 N2 + 2H2 + 1/2 Cl2 -> NH4Cl}}, −314.43. Meta: {{H2 + Cl2 -> 2HCl}}. b) ΔU = −781.1 kcal/mol: halla ΔH.',
[S('a) Combinar','2×(3) − 2×(1) − (2) = −184.64 kJ por mol de {{H2}}.','Se cancelan NH₄Cl, NH₃ y N₂.','Regla de Hess.'),S('b) Sumar ΔnRT','ΔH = −781.1 + (−1.5)(1.99×10⁻³)(298) = −781.99 kcal/mol.','Misma relación que en combustiones.','Solo gases.')],'a) −184.64 kJ · b) −781.99 kcal/mol.','a) la meta queda exacta.','Verifica la ecuación dada antes de usarla.','El enunciado de b) escribe 13 H₂O donde deben ser 3.');
A(8,2,'PC1 2022-1','Mantequilla y salmuera','Una salmuera tiene 60 % sal y 40 % agua. La mantequilla final tiene 15.8 % agua y 1.4 % sal. ¿Qué % de agua tenía la mantequilla antes de salar?',
[S('Base de cálculo','100 kg de producto: 1.4 kg de sal.','La sal solo viene de la salmuera.','Componente clave: la sal.'),S('Balance','Salmuera = 1.4/0.60 = 2.333 kg; mantequilla = 97.667 kg; agua en ella = 15.8 − 0.933 = 14.867 kg → 15.22 %.','Restamos el agua que aportó la salmuera.','Entra = sale.')],'15.22 % de agua.','97.667 + 2.333 = 100 ✓','Busca el componente que entra por una sola corriente.');
A(8,3,'PC1 2022-1','Torre de destilación','Entran 10 000 kg/h con propano, butano y pentano en partes iguales. Cima 2800 (90/7/3 %), lateral 3500 (20/70/10 %). Halla el fondo.',
[S('Balance total','Fondo = 10 000 − 2800 − 3500 = 3700 kg/h.','Sin reacción, la masa se conserva.','Entra = sale.'),S('Balance por componente','Propano 113.3 (3.06 %), butano 687.3 (18.58 %), pentano 2899.3 (78.36 %).','A lo que entra (3333.3) se restan cima y lateral.','Las fracciones suman 100 %.')],'Fondo: 3700 kg/h con 3.06 / 18.58 / 78.36 %.','113.3 + 687.3 + 2899.3 ≈ 3700 ✓','Total primero, componentes después.');
A(8,3,'PC1 2022-1','Fórmula por gases de combustión','Gas seco de la combustión de un hidrocarburo con aire: {{CO2}} 10.3, CO 0.8, {{O2}} 2.0, {{N2}} 86.9 %. Halla H/C.',
[S('Oxígeno que entró','Base 100 mol de gas seco: {{O2}} = 86.9×21/79 = 23.10 mol.','El N₂ no reacciona: marca cuánto aire entró.','Aire 21/79.'),S('Oxígeno visible y en el agua','Visible: 10.3 + 0.4 + 2.0 = 12.70. En agua: 10.40 mol de O₂ → H = 41.60.','Cada mol de O₂ forma 2 H₂O con 4 H.','CO lleva medio O₂.',{err:'Olvidar que el CO cuenta medio {{O2}}.'}),S('Relación','C = 11.1; H/C = 41.60/11.1 = 3.75.','Todo C está en CO₂ y CO.','Cociente de moles.')],'H/C ≈ 3.75.','Está entre metano (4) y etano (3).','El nitrógeno es la llave del balance.');
A(8,3,'PC1 2021-I','Ácido sulfúrico desde ZnS','1000 kg de mineral con 60 % de ZnS se tuestan con 100 % de oxígeno en exceso. Luego SO₂ → SO₃ → H₂SO₄ (eficiencia 0.9). Halla los kg de ácido y la composición del gas.',
[S('Reacciones','{{2ZnS + 3O2 -> 2ZnO + 2SO2}}, {{2SO2 + O2 -> 2SO3}}, {{SO3 + H2O -> H2SO4}}. Global: {{ZnS + 2O2 -> ZnO + SO3}}.','Una sola relación 1 ZnS : 1 H₂SO₄.','El V₂O₅ cataliza SO₂ → SO₃.'),S('Moles','600 000 g / 97.44 = 6157 mol de ZnS.','Solo el 60 % es ZnS.','Masa útil entre M.'),S('Gas por mol de ZnS','Entran 4 {{O2}} y 15.05 {{N2}}. Salen SO₃ 1 (5.54 %), O₂ 2 (11.08 %), N₂ 15.05 (83.38 %).','100 % de exceso: el doble de lo necesario.','Composición en moles.'),S('Ácido','6157 × 98.08 × 0.9 = 543.5 kg.','La eficiencia reduce el producto.','Aplicar 0.9 al final.')],'543.5 kg de {{H2SO4}}; gas 5.54 / 11.08 / 83.38 %.','Si el exceso se define respecto al tueste, el gas sale 7.53 / 7.53 / 84.95 %.','Define respecto a qué reacción se mide el exceso.','Presión y temperatura son datos que no se usan. El enunciado menciona solo el oxígeno: suponemos que entra como aire (por eso aparece N₂). Con oxígeno puro, el gas sería 33.3 % SO₃ y 66.7 % O₂. Escribe tu supuesto.');
/* ===== PRÁCTICA: gemelos con semilla ===== */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const rint=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const barajar=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fx=(x,d)=>(x<0?'−':'')+Math.abs(x).toFixed(d);
/* bloque: título, pregunta, [correcta, explicación], [[opción, tipo de error, mensaje],×2], pista */
const B=(t,q,ok,m1,m2,pista)=>({t,q,ok:{h:ok[0],msg:ok[1]},bad:[m1,m2].map(x=>({h:x[0],tag:x[1],msg:x[2]})),pista});

const PL=[];
PL.push({id:'p1',tipo:1,n:'Intensiva o extensiva',d:'Clasifica y justifica con la muestra doble.',min:4,paso:[0,0],gen(r){
 const s=pick(r,['etanol','aluminio','glicerina','cobre','acetona','mercurio']);
 const g=pick(r,[20,30,40,50,80]);
 const ext=pick(r,['la masa','el volumen','el número de moles','el calor total para fundirla']);
 const int=barajar(r,['la densidad','el color','la temperatura de ebullición','el calor de fusión por mol','la viscosidad']).slice(0,3);
 const ops=barajar(r,[ext,...int]);
 return {
  st:`Tienes ${g} g de ${s} y luego juntas el doble de muestra, a la misma presión y temperatura.`,
  bl:[
   B('Criterio','¿Cómo decides si una propiedad es intensiva?',['Veo si cambia al duplicar la muestra','Es una comparación que puedes escribir en el examen.'],['Veo si se puede medir con un instrumento','Criterio sin relación','La masa y la densidad se miden y son de tipos distintos.'],['Veo si cambia al cambiar la temperatura','Variable equivocada','El criterio se refiere a la cantidad de materia.'],'Piensa en qué modificaste en el enunciado.'),
   B('Aplicación',`Al duplicar la muestra, ¿qué pasa con ${ext}?`,['Se duplica: es extensiva','Depende de cuánta materia hay.'],['No cambia: es intensiva','Extensiva tomada como intensiva','Hay el doble de materia, así que esta magnitud también crece.'],['Se reduce a la mitad','Proporción invertida','Más materia no puede dar menos.'],'Imagina dos muestras iguales una al lado de la otra.'),
   B('Justificación','¿Cuál justificación demuestra que la densidad es intensiva?',['$\\rho=m/V$: se duplican m y V y el cociente no cambia','Muestra qué pasa con numerador y denominador.'],['La densidad no depende de la masa','Repite la definición','Afirma lo que se pide demostrar.'],['$\\rho=m\\cdot V$: el producto no cambia','Relación equivocada','El producto se cuadruplicaría.'],'Busca un cociente de dos extensivas.')
  ],
  fin:{q:'¿Cuál de estas NO es intensiva?',ops,ok:ops.indexOf(ext)},
  sol:`Al duplicar la muestra, solo ${ext} cambia: es extensiva. Las otras (${int.join(', ')}) no dependen de la cantidad.`
 };}});

PL.push({id:'p2',tipo:2,n:'Fórmula de un hidrato',d:'Agua por diferencia y relación de moles.',min:6,paso:[11,2],gen(r){
 const [f,M,x]=pick(r,[['CuSO4',159.5,5],['MgCl2',95.3,6],['Na2CO3',106,10],['BaCl2',208.3,2],['CaSO4',136,2],['MgSO4',120.3,7],['FeSO4',152,7]]);
 const n=pick(r,[0.01,0.02,0.015,0.025,0.03]);
 const anh=n*M, hid=anh+n*x*18, agua=hid-anh;
 return {
  st:`Al calentar ${hid.toFixed(3)} g de {{${f}}} hidratado quedan ${anh.toFixed(3)} g de sal anhidra. Halla $x$ en {{${f}}}·$x${'$'}{{H2O}}. (M de {{${f}}} = ${M}; agua = 18)`,
  bl:[
   B('Primer dato',"¿Qué representa la diferencia de las dos masas?",[`El agua que salió: ${agua.toFixed(3)} g`,'Al calentar solo sale el agua.'],[`La sal anhidra: ${agua.toFixed(3)} g`,'Confunde las masas','La sal anhidra es lo que queda en el crisol.'],['El oxígeno que se desprende','Fenómeno equivocado','La sal no se descompone: solo pierde agua.'],'¿Qué se evapora al calentar un hidrato?'),
   B('Comparar',"¿Cómo comparas el agua con la sal?",['En moles: cada masa entre su propia masa molar','La fórmula es una relación de moles.'],['En gramos: agua entre sal','Usa gramos como subíndices','Los subíndices cuentan moléculas, no gramos.'],['Cada masa entre 18','Masa molar equivocada',`18 solo sirve para el agua; la sal usa ${M}.`],'x cuenta moléculas de agua por unidad de sal.'),
   B('Relación',"¿Qué cociente da x?",['n(agua) / n(sal)','Moles de agua por cada mol de sal.'],['n(sal) / n(agua)','Cociente invertido','Saldría un número menor que 1.'],['n(agua) × n(sal)','Operación equivocada','x es una razón, no un producto.'],'x es «cuántas aguas por cada sal».')
  ],
  fin:{num:x,tol:0.05,ph:'Valor de x'},
  sol:`Agua: ${agua.toFixed(3)} g → ${(agua/18).toFixed(4)} mol. Sal: ${anh.toFixed(3)}/${M} = ${n.toFixed(4)} mol. x = ${x}: {{${f}·${x}H2O}}.`
 };}});

PL.push({id:'p3',tipo:3,n:'Reactivo limitante',d:'Moles entre coeficiente, y de ahí al producto.',min:6,paso:[13,1],gen(r){
 const R=pick(r,[
  {eq:'N2 + 3H2 -> 2NH3',a:['N2',28,1],b:['H2',2,3],p:['NH3',17,2]},
  {eq:'2Al + 3Cl2 -> 2AlCl3',a:['Al',27,2],b:['Cl2',71,3],p:['AlCl3',133.5,2]},
  {eq:'CaCO3 + 2HCl -> CaCl2 + CO2 + H2O',a:['CaCO3',100,1],b:['HCl',36.5,2],p:['CaCl2',111,1]},
  {eq:'2H2 + O2 -> 2H2O',a:['H2',2,2],b:['O2',32,1],p:['H2O',18,2]},
  {eq:'2NaOH + H2SO4 -> Na2SO4 + 2H2O',a:['NaOH',40,2],b:['H2SO4',98,1],p:['Na2SO4',142,1]}]);
 const lim=pick(r,['a','b']), k=pick(r,[0.1,0.2,0.25,0.4,0.5]), ex=pick(r,[1.3,1.5,1.6,2]);
 const ka=lim==='a'?k:k*ex, kb=lim==='b'?k:k*ex;
 const ma=+(ka*R.a[2]*R.a[1]).toFixed(2), mb=+(kb*R.b[2]*R.b[1]).toFixed(2);
 const L=lim==='a'?R.a:R.b, O=lim==='a'?R.b:R.a, mp=k*R.p[2]*R.p[1];
 return {
  st:`{{${R.eq}}}. Se mezclan ${ma} g de {{${R.a[0]}}} (M = ${R.a[1]}) y ${mb} g de {{${R.b[0]}}} (M = ${R.b[1]}). Halla los gramos de {{${R.p[0]}}} (M = ${R.p[1]}).`,
  bl:[
   B('Unidades','¿Qué haces primero con las masas?',['Pasarlas a moles','La ecuación relaciona moles.'],['Sumarlas y repartir según coeficientes','Usa gramos como moles','Los coeficientes no son una relación de masas.'],['Comparar cuál pesa menos','Compara gramos','La menor masa no siempre limita.'],'Los coeficientes hablan de moles.'),
   B('Limitante','¿Cómo hallas el limitante?',['Divido los moles de cada uno entre su coeficiente y tomo el menor',`Limita {{${L[0]}}}.`],['Tomo el que tiene menos moles','Ignora los coeficientes','Falta dividir entre el coeficiente.'],['Tomo el de mayor coeficiente','Criterio sin datos','El coeficiente solo no dice cuánto tienes.'],'¿Cuántas «veces» de reacción alcanza cada reactivo?'),
   B('Producto','¿Desde qué reactivo calculas el producto?',[`Desde {{${L[0]}}}, con la relación ${L[2]} : ${R.p[2]}`,'El limitante fija cuánto se forma.'],[`Desde {{${O[0]}}}, el que sobra`,'Usa el exceso','Ese reactivo no se gasta por completo.'],['Desde la suma de los dos','Suma reactivos','Cada ecuación se lee con un solo reactivo de referencia.'],'El que se acaba primero detiene la reacción.')
  ],
  fin:{num:+mp.toFixed(2),tol:Math.max(0.1,mp*0.005),ph:'Gramos de producto'},
  sol:`Moles/coeficiente: {{${R.a[0]}}} ${ka.toFixed(3)}, {{${R.b[0]}}} ${kb.toFixed(3)}. Limita {{${L[0]}}}. Masa = ${k} × ${R.p[2]} × ${R.p[1]} = ${mp.toFixed(2)} g.`
 };}});

PL.push({id:'p4',tipo:4,n:'ΔHf desde la combustión',d:'Ecuación meta, datos y signo.',min:7,paso:[17,1],gen(r){
 const c=pick(r,[['CH4O',1,4,1,-239],['C2H6O',2,6,1,-278],['C3H8O',3,8,1,-303],['C6H12',6,12,0,-156],['C5H12',5,12,0,-173],['C7H8',7,8,0,12],['C8H18',8,18,0,-250]]);
 const [f,x,y,z]=c; const hf=c[4]+rint(r,-9,9);
 const w=y/2, o2=x+y/4-z/2;
 const hc=+(x*-393.5+w*-285.8-hf).toFixed(1);
 return {
  st:`La combustión de 1 mol de un líquido {{${f}}} (datos de práctica) tiene ΔH = ${fx(hc,1)} kJ. ΔHf: {{CO2}} = −393.5 y {{H2O(l)}} = −285.8 kJ/mol. Halla su ΔHf.`,
  bl:[
   B('Ecuación meta','¿Cuál es la combustión balanceada?',[`{{${f} + ${o2} O2 -> ${x}CO2 + ${w}H2O}}`,'1 mol de combustible y átomos balanceados.'],[`{{${f} + O2 -> CO2 + H2O}}`,'Sin balancear','Los coeficientes entran en el cálculo.'],[`{{${f} -> ${x}C + ${w}H2O}}`,'No es combustión','Una combustión consume O₂ y forma CO₂.'],'Cuenta primero C, luego H y al final O.'),
   B('Relación','¿Qué expresión usas con las formaciones?',['ΔHc = ΣΔHf(productos) − ΣΔHf(reactivos)','Productos menos reactivos.'],['ΔHc = ΣΔHf(reactivos) − ΣΔHf(productos)','Orden invertido','Ese orden corresponde a datos de combustión, no de formación.'],['ΔHc = ΣΔHf de todo','Suma sin signos','Los reactivos se restan.'],'Lo que se forma menos lo que había.'),
   B('Elementos','¿Qué ΔHf tiene el {{O2}}?',['Cero','Es un elemento en su estado estándar.'],['−393.5 kJ/mol','Dato de otra sustancia','Ese es el del CO₂.'],['El mismo del combustible','Confunde sustancias','Cada sustancia tiene el suyo.'],'¿Es un elemento o un compuesto?')
  ],
  fin:{num:hf,tol:0.6,ph:'ΔHf en kJ/mol'},
  sol:`ΔHf = ${x}(−393.5) + ${w}(−285.8) − (${fx(hc,1)}) = ${fx(hf,1)} kJ/mol.`
 };}});

PL.push({id:'p5',tipo:5,n:'De ΔU a ΔH',d:'Δn de gases y unidades que coincidan.',min:5,paso:[21,1],gen(r){
 const [f,x,y,z]=pick(r,[['C6H6',6,6,0],['C8H18',8,18,0],['C3H8O',3,8,1],['C7H8',7,8,0],['C5H12',5,12,0],['C6H12',6,12,0],['C10H8',10,8,0]]);
 const o2=x+y/4-z/2, dn=x-o2, du=-rint(r,480,1400), dh=du+dn*1.99e-3*298;
 return {
  st:`{{${f}(l) + ${o2} O2 -> ${x}CO2 + ${y/2}H2O(l)}} tiene ΔU = ${fx(du,0)} kcal/mol a 25 °C. Halla ΔH. (R = 1.99 cal/K·mol)`,
  bl:[
   B('Δn',"¿Cuánto vale Δn de gases?",[`${fx(dn,1)}`,'Solo CO₂ y O₂ son gases.'],[`${fx(x,1)}`,'Olvida el O₂','El O₂ es un gas de los reactivos: se resta.'],[`${fx(-dn,1)}`,'Orden invertido','Es productos menos reactivos.'],'Mira la letra entre paréntesis de cada especie.'),
   B('Relación',"¿Qué expresión usas?",['ΔH = ΔU + Δn·R·T','La entalpía suma el trabajo de expansión.'],['ΔH = ΔU − Δn·R·T','Signo cambiado','H = U + PV, así que se suma.'],['ΔH = ΔU + Δn·R','Falta T','Las unidades no cierran sin la temperatura.'],'Parte de H = U + PV.'),
   B('Unidades',"¿Qué valor de R·T usas, en kcal/mol?",['1.99×10⁻³ × 298','R en kcal y T en kelvin.'],['1.99 × 298','Mezcla cal y kcal','Saldría en cal y el ΔU está en kcal.'],['1.99×10⁻³ × 25','T en celsius','T siempre en kelvin.'],'ΔU está en kcal.')
  ],
  fin:{num:+dh.toFixed(2),tol:0.06,ph:'ΔH en kcal/mol (2 decimales)'},
  sol:`ΔH = ${fx(du,0)} + (${fx(dn,1)})(1.99×10⁻³)(298) = ${fx(dh,2)} kcal/mol.`
 };}});

PL.push({id:'p6',tipo:6,n:'Titulación con permanganato',d:'De la semirreacción al volumen.',min:7,paso:[23,2],gen(r){
 const V=pick(r,[100,150,200,250,300]), Ma=pick(r,[0.05,0.1,0.12,0.15,0.2]), Mb=pick(r,[0.1,0.2,0.25,0.4,0.5]);
 const na=V*Ma/1000, nb=na*2/5, mL=nb/Mb*1000;
 return {
  st:`{{MnO4^-}} pasa a {{Mn^2+}} y {{H2SO3}} a {{HSO4^-}}. ¿Cuántos mL de {{KMnO4}} ${Mb} M oxidan ${V} mL de {{H2SO3}} ${Ma} M?`,
  bl:[
   B('Electrones',"¿Cuántos electrones gana cada {{MnO4^-}}?",['5','Mn pasa de +7 a +2.'],['7','Usa el estado inicial','7 es el estado de oxidación, no el cambio.'],['3','Medio equivocado','3 corresponde a formar MnO₂.'],'Compara el estado de Mn antes y después.'),
   B('Relación',"¿Qué relación molar {{MnO4^-}} : {{H2SO3}} resulta?",['2 : 5','10 electrones de cada lado.'],['5 : 2','Relación invertida','Cada H₂SO₃ cede 2 y cada MnO₄⁻ recibe 5.'],['1 : 1','Sin igualar electrones','Los electrones no coinciden.'],'Iguala los electrones cedidos y recibidos.'),
   B('Volumen',"Con n({{MnO4^-}}), ¿cómo hallas el volumen?",['V = n / M','Molaridad = moles por litro.'],['V = n × M','Operación equivocada','Las unidades no dan litros.'],['V = n(H₂SO₃) / M','Usa los moles del otro','Primero aplica la relación molar.'],'M está en mol/L.')
  ],
  fin:{num:+mL.toFixed(2),tol:Math.max(0.1,mL*0.005),ph:'Volumen en mL'},
  sol:`n({{H2SO3}}) = ${na.toFixed(4)}; n({{MnO4^-}}) = ${na.toFixed(4)}×2/5 = ${nb.toFixed(4)}; V = ${mL.toFixed(2)} mL.`
 };}});

PL.push({id:'p7',tipo:6,n:'Balanceo en medio básico',d:'Las dos mitades, electrones y OH⁻.',min:8,paso:[26,1],gen(r){
 const R=pick(r,[
  {st:'Cr^3+ + ClO3^- -> CrO4^2- + Cl^-',red:'Cr^3+',ox:'ClO3^-',e1:3,e2:6,ion:'2Cr^3+ + ClO3^- + 10OH^- -> 2CrO4^2- + Cl^- + 5H2O',oh:10},
  {st:'Al + NO2^- -> [Al(OH)6]^3- + NH3',red:'Al',ox:'NO2^-',e1:3,e2:6,ion:'2Al + NO2^- + 5OH^- + 5H2O -> 2[Al(OH)6]^3- + NH3',oh:5},
  {st:'Cr^3+ + H2O2 -> CrO4^2- + H2O',red:'Cr^3+',ox:'H2O2',e1:3,e2:2,ion:'2Cr^3+ + 3H2O2 + 10OH^- -> 2CrO4^2- + 8H2O',oh:10},
  {st:'Zn + NO3^- -> [Zn(OH)4]^2- + NH3',red:'Zn',ox:'NO3^-',e1:2,e2:8,ion:'4Zn + NO3^- + 7OH^- + 6H2O -> 4[Zn(OH)4]^2- + NH3',oh:7},
  {st:'Cr^3+ + ClO^- -> CrO4^2- + Cl^-',red:'Cr^3+',ox:'ClO^-',e1:3,e2:2,ion:'2Cr^3+ + 3ClO^- + 10OH^- -> 2CrO4^2- + 3Cl^- + 5H2O',oh:10}]);
 return {
  st:`Balancea en medio básico: {{${R.st}}}. ¿Cuál es el coeficiente de {{OH^-}} en la ecuación iónica neta?`,
  bl:[
   B('Quién cambia',"¿Qué especie es el reductor?",[`{{${R.red}}}`,'Pierde electrones: se oxida.'],[`{{${R.ox}}}`,'Invierte los agentes','Esa es la que gana electrones.'],['{{OH^-}}','Toma el medio','El OH⁻ no cambia de estado de oxidación.'],'El reductor es el que se oxida.'),
   B('Electrones',`¿Cuántos electrones transfiere una unidad de cada una ({{${R.red}}} y {{${R.ox}}})?`,[`${R.e1} y ${R.e2}`,'Es el cambio de estado de oxidación de cada fórmula.'],[`${R.e2} y ${R.e1}`,'Cruzados','Asigna cada número a su especie.'],[`${R.e1+1} y ${R.e2}`,'Cambio mal calculado','Revisa el estado inicial y el final.'],'Calcula el estado de oxidación antes y después.'),
   B('Medio',"¿Con qué se balancean O y H en medio básico?",['{{OH^-}} y {{H2O}}','El medio tiene iones hidroxilo.'],['{{H^+}} y {{H2O}}','Medio ácido','En la ecuación final no puede quedar H⁺.'],['{{O2}} y {{H2}}','Especies ajenas','No participan en el medio.'],'Piensa qué iones abundan en una base.')
  ],
  fin:{num:R.oh,tol:0.01,ph:'Coeficiente de OH⁻'},
  sol:`{{${R.ion}}}. Coeficiente de {{OH^-}}: ${R.oh}.`
 };}});
/* ===== MOTOR ===== */
const RUTA_LIB='../../../../libs/', USE_HASH=true, PREF='siga_aw_quimica-i_pc1_2026-1_';
const root=document.querySelector('.asesoria-quimica-i');
const $=(s,c)=>(c||root).querySelector(s), $$=(s,c)=>[...(c||root).querySelectorAll(s)];
const store={get(k){try{return JSON.parse(localStorage.getItem(PREF+k))}catch(e){return null}},set(k,v){try{localStorage.setItem(PREF+k,JSON.stringify(v))}catch(e){}}};
const ALL=TIPOS.concat(ADIC), T=id=>ALL.find(t=>t.id===id), deTipo=id=>EJ.map((e,i)=>[e,i]).filter(x=>x[0].tipo===id);
let inIframe=false; try{inIframe=window.self!==window.top}catch(e){inIframe=true}

function chem(s){return s.replace(/->/g,'→').replace(/\^\{([^}]*)\}|\^(\d*[+\-]|\d+)/g,(m,a,b)=>'<sup>'+(a||b).replace('-','−')+'</sup>').replace(/([A-Za-z)\]])(\d+)/g,'$1<sub>$2</sub>')}
function tex(s,d){try{return window.katex?katex.renderToString(s,{displayMode:d,throwOnError:false}):s}catch(e){return s}}
function h(s){return String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p,i)=>i%2?(p.startsWith('$$')?tex(p.slice(2,-2).replace(/%/g,'\\%').replace(/\\\\%/g,'\\%'),true):tex(p.slice(1,-1).replace(/(^|[^\\])%/g,'$1\\%'),false)):p.replace(/\{\{([\s\S]+?)\}\}/g,(m,c)=>'<span class="q">'+chem(c)+'</span>')).join('')}

const ICO={paso:'M5 12h14M13 6l6 6-6 6',err:'M12 3l10 18H2zM12 10v5M12 18v.5',tip:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1.5 2 1.5 3h5c0-1 .5-2 1.5-3a6 6 0 0 0-4-10z',res:'M4 12l5 5L20 6',llev:'M6 8h12l1 13H5zM9 8a3 3 0 0 1 6 0',frm:'M17 4H7l6 8-6 8h10'};
const ico=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const nivel=n=>`<span class="niv" title="Nivel ${n} de 3"><i class="on"></i><i class="${n>1?'on':''}"></i><i class="${n>2?'on':''}"></i><span class="sr">Nivel ${n} de 3</span></span>`;
const vars=t=>`style="--c:${t.c};--cb:${t.b};--n:${t.neon}"`;
const tile=(t,num)=>`<span class="el"><small>${num!=null?num:t.id}</small><b>${t.sim}</b></span>`;

/* ---------- piezas ---------- */
function pasoHTML(p,k,open,uid){
 const pan=(cl,tit,ic,txt)=>`<div class="pn ${cl}"><h4>${ic?ico(ic):''}${tit}</h4><div>${h(txt)}</div></div>`;
 return `<div class="paso${open?' op':''}"><h3><button type="button" class="ph" aria-expanded="${open}" aria-controls="${uid}" data-a="paso" data-k="${k}"><span class="num">${k+1}</span><span class="pt">${h(p.t)}</span><span class="chev" aria-hidden="true">▾</span></button></h3>
 <div class="pb" id="${uid}"${open?'':' hidden'}>${pan('que','Qué se hace','paso',p.que)}${p.id?pan('idn','Cómo identificar la estrategia','tip',p.id):''}
 <div class="dos">${pan('por','Por qué','',p.por)}${pan('cri','Criterio','',p.crit)}</div>
 ${p.err?`<div class="dos">${pan('err','Error típico','err',p.err)}</div>`:''}</div></div>`}
function ejHTML(i,open,pref){
 const e=EJ[i], t=T(e.tipo), pos=deTipo(e.tipo).findIndex(x=>x[1]===i)+1;
 return `<article class="ej" ${vars(t)}><header><h2 class="ej-t">${e.tipo<7?'Tipo '+e.tipo:'Adicional'} · ${pos}. ${h(e.tit)}</h2><p class="tags"><span class="tag">${e.src}</span>${nivel(e.niv)}<span class="tag">${e.tipo<7?t.n:(e.tipo===7?'Dato o ejercicio adicional':'Ejercicio adicional')}</span></p></header>
 <div class="enun"><h3 class="lab">Enunciado</h3><p>${h(e.enun)}</p></div>
 ${e.nota?`<p class="nota">${ico('err')}<span><b>Ojo con el enunciado.</b> ${h(e.nota)}</span></p>`:''}
 <h3 class="plan">Plan de la resolución</h3><p class="sub">Toca cada paso para abrirlo o cerrarlo.</p>
 <div class="pasos">${e.pasos.map((p,k)=>pasoHTML(p,k,open.includes(k),pref+i+'-'+k)).join('')}</div>
 <div class="cierre"><div class="pn res"><h4>${ico('res')}Resultado</h4><div>${h(e.res)}</div></div><div class="pn cri"><h4>Comprobación</h4><div>${h(e.comp)}</div></div></div>
 <div class="llev"><h4>${ico('llev')}Lo que debes llevarte</h4><p>${h(e.lleva)}</p></div></article>`}
const teoriaHTML=id=>`<section class="bloque-t" ${vars(T(id))}><h2 class="sec">${tile(T(id))}<span>${T(id).n}</span></h2><div class="tgrid">${TEORIA[id].map(x=>`<div class="tc"><h3>${x[0]}</h3>${h(x[1])}</div>`).join('')}</div></section>`;
const formHTML=id=>`<section class="bloque-t" ${vars(T(id))}><h2 class="sec">${tile(T(id))}<span>${T(id).n}</span></h2><div class="fgrid">${FORMULAS[id].map(f=>`<div class="fc"><h3>${h(f[0])}</h3><div class="ff">${h(f[1])}</div>${f[2]?`<p>${h(f[2])}</p>`:''}</div>`).join('')}</div>${id<7?`<p><a class="btn sec-b" href="#/resolucion/${deTipo(id)[0][1]+1}">Ver dónde se aplica</a></p>`:''}</section>`;
const tipsHTML=()=>`<div class="tips">${TIPS.map((t,k)=>`<article class="tipc" id="tip${k}" style="--c:${t[5]};--n:${t[6]}"><p class="lab">${ico(t[0]==='Error frecuente'?'err':'tip')}${t[0]}</p><h3>${h(t[1])}</h3><p>${h(t[2])}</p><a href="#/resolucion/${t[3]+1}" data-paso="${t[4]}" data-a="ir">Dónde lo verás →</a></article>`).join('')}</div>`;

/* ---------- páginas ---------- */
let abiertos={}, calN=0, selT=1;
const cabeza=(t,s)=>`<h1 class="pg-t">${t}</h1><p class="sub">${s}</p>`;
const selector=(act,base,incluyeAd)=>`<nav class="sel" aria-label="Tipos">${(incluyeAd?ALL:ALL).map(t=>`<a class="sel-i${t.id===act?' on':''}" ${vars(t)} href="#/${base}/${base==='resolucion'?deTipo(t.id)[0][1]+1:t.id}"${t.id===act?' aria-current="true"':''}>${tile(t)}<span>${t.n.replace('Adicional: ','Adicional · ')}</span></a>`).join('')}</nav>`;
const PAG={
 inicio(){const c=CALENT[calN];
  return `<section class="portada"><div><h1>Química I</h1><p class="tags"><span class="tag">PC1 · 26-1</span><span class="tag">6 tipos de problema</span><span class="tag">+ adicionales</span></p><p class="lead">De la materia a las redox, con la teoría primero.</p><p class="cta"><a class="btn go" href="#/teoria">Empezar por la teoría</a><a class="btn" href="#/resolucion">Ver la resolución</a><a class="btn" href="#/practica">Practicar</a></p></div>
  <div class="tabla" aria-label="Los 6 tipos">${TIPOS.map(t=>`<a ${vars(t)} href="#/resolucion/${deTipo(t.id)[0][1]+1}">${tile(t)}<span>${t.n}</span></a>`).join('')}</div></section>
  <h2 class="h-sec">¿Qué evalúa esta PC?</h2><div class="temas">${TIPOS.map(t=>`<article class="tema" ${vars(t)}><div class="tema-h">${tile(t)}<h3>${t.n}</h3></div><p class="lab">${t.pide}</p><p>${t.idea}</p><p class="acts"><a class="btn sec-b" href="#/resolucion/${deTipo(t.id)[0][1]+1}">Ver resolución</a><a class="btn sec-b" href="#/practica/p${t.id}">Practicar</a></p></article>`).join('')}</div>
  <p class="sub">Para ir más allá: <a href="#/resolucion/${deTipo(7)[0][1]+1}">teoría atómica</a> y <a href="#/resolucion/${deTipo(8)[0][1]+1}">calor y balances</a>. Salieron en PC1 de otros ciclos.</p>
  <div class="row2"><section class="caja warm"><h2>Calentamiento de 10 segundos</h2><p class="wq">${h(c.q)}</p><div class="ops">${c.o.map((o,k)=>`<button type="button" class="alt" data-a="cal" data-k="${k}">${h(o)}</button>`).join('')}</div><p class="wfb" role="status"></p><button type="button" class="btn sec-b" data-a="cal-otra">Otra pregunta</button></section>
  <section class="caja"><h2>Repaso rápido</h2><ul class="rapido">${TIPS.map((t,k)=>`<li><a href="#/tips" style="--n:${t[6]};--c:${t[5]}" data-a="tip" data-k="${k}"><span class="lab">${t[0]}</span><b>${h(t[1])}</b></a></li>`).join('')}</ul><a class="btn sec-b" href="#/tips">Ver todos los tips</a></section></div>`},
 teoria(a){const id=+a||1;return cabeza('Teoría','Lo necesario para cada tipo, antes de resolver.')+selector(id,'teoria',true)+teoriaHTML(id)+`<p class="cta"><a class="btn" href="#/formulario/${id}">Fórmulas de este tipo</a><a class="btn go" href="#/resolucion/${deTipo(id)[0][1]+1}">Ir a los ejercicios</a></p>`},
 formulario(a){const id=+a||1;return cabeza('Formulario','Fórmula y cuándo usarla.')+selector(id,'formulario',true)+formHTML(id)},
 resolucion(a){let i=(+a||1)-1;if(!EJ[i])i=0;const e=EJ[i],l=deTipo(e.tipo),pos=l.findIndex(x=>x[1]===i);
  return cabeza('Resolución','De lo más sencillo a lo más exigente dentro de cada tipo. Los puntos marcan el nivel.')+selector(e.tipo,'resolucion')+
  `<nav class="chips" ${vars(T(e.tipo))} aria-label="Ejercicios del tipo">${l.map((x,k)=>`<a class="chip${x[1]===i?' on':''}" href="#/resolucion/${x[1]+1}"${x[1]===i?' aria-current="page"':''}><b>${k+1}</b><span>${h(x[0].tit)}</span>${nivel(x[0].niv)}</a>`).join('')}</nav>`+
  ejHTML(i,abiertos[i]||[],'p')+`<p class="pie">${i?`<a class="btn" href="#/resolucion/${i}">← Anterior</a>`:'<span></span>'}<a class="btn sec-b" href="#/teoria/${e.tipo}">Repasar la teoría</a>${EJ[i+1]?`<a class="btn go" href="#/resolucion/${i+2}">Siguiente →</a>`:'<a class="btn go" href="#/practica">Ir a practicar →</a>'}</p>`},
 tips(){return cabeza('Tips','Cinco ideas que conviene tener presentes en la PC.')+tipsHTML()},
 practica(a){return `<div id="prac">${pracHTML(a)}</div>`}
};

/* ---------- práctica ---------- */
let P=null; /* {id,seed,i,fallos,listo[],fin,finFallos,pista} */
const reg=()=>store.get('reg')||{ok:0,ayuda:0,err:{}};
const nueva=(id,seed)=>({id,seed:seed||1+Math.floor(Math.random()*1e6),i:0,fallos:[],listo:[],fin:false,finF:0,pista:false,msg:''});
const gen=(id,seed)=>PL.find(p=>p.id===id).gen(mulberry32(seed));
const orden=(x,i)=>barajar(mulberry32(P.seed*31+i*7+1),[x.ok,...x.bad]);
function pracHTML(a){
 const pl=PL.find(p=>p.id===a);
 if(!pl){P=null;const r=reg(),errs=Object.entries(r.err).sort((x,y)=>y[1].n-x[1].n).slice(0,5);
  return cabeza('Practica y Refuerza','¿Qué quieres practicar? Sin nota: tú decides cuánto.')+`<div class="pmenu">${PL.map(p=>`<a class="pc" ${vars(T(p.tipo))} href="#/practica/${p.id}">${tile(T(p.tipo))}<h3>${p.n}</h3><p>${p.d}</p><p class="lab">≈ ${p.min} min · Empezar →</p></a>`).join('')}</div>
  <section class="caja"><h2>Tu registro (solo en este equipo)</h2><p>Decisiones al primer intento: <b>${r.ok}</b> · con ayuda: <b>${r.ayuda}</b></p>${errs.length?`<ul>${errs.map(([k,v])=>`<li>${k} (${v.n}) · <a href="#/resolucion/${v.p[0]+1}" data-a="ir" data-paso="${v.p[1]}">ver el paso</a></li>`).join('')}</ul>`:'<p class="sub">Aquí verás en qué conviene reforzar.</p>'}</section>`}
 if(!P||P.id!==a)P=nueva(a);
 const g=gen(a,P.seed), n=g.bl.length, done=P.i>=n;
 let out=`<div class="pbar" ${vars(T(pl.tipo))}><a class="btn sec-b" href="#/practica">← Menú</a><h1>${pl.n}</h1><ol class="dots">${g.bl.map((b,k)=>`<li class="${k<P.i?'d':k===P.i?'n':''}">${k<P.i?'✓':k+1}</li>`).join('')}<li class="${P.fin?'d':done?'n':''}">${P.fin?'✓':n+1}</li></ol></div>
 <div ${vars(T(pl.tipo))}><div class="enun"><h2 class="lab">Problema</h2><p>${h(g.st)}</p></div>`;
 out+=P.listo.map((l,k)=>`<details class="hecho"><summary>✓ ${g.bl[k].t}${l?' · con ayuda':''}</summary><p>${h(g.bl[k].ok.h)}. ${h(g.bl[k].ok.msg)}</p></details>`).join('');
 if(!done){const b=g.bl[P.i],ops=orden(b,P.i),acert=P.msg==='ok'||P.msg==='rev';
  out+=`<section class="bloque"><p class="lab">${b.t}</p><h2 class="qq">${h(b.q)}</h2><div class="ops">${ops.map((o,k)=>`<button type="button" class="opt o${k}${P.fallos.includes(k)?' bad':''}${acert&&o===b.ok?' good':''}" data-a="opt" data-k="${k}"${acert||P.fallos.includes(k)?' disabled':''}><span class="lt">${'ABC'[k]}</span><span>${h(o.h)}</span></button>`).join('')}</div><div role="status">`;
  if(acert)out+=`<div class="fb ${P.msg==='ok'?'bien':'mal'}"><b>${P.msg==='ok'?ico('res')+'Así es.':'Este es el paso:'}</b><p>${P.msg==='rev'?h(b.ok.h)+'. ':''}${h(b.ok.msg)}</p></div><button type="button" class="btn go" data-a="sig">Continuar</button>`;
  else if(P.fallos.length){const o=ops[P.fallos[P.fallos.length-1]];out+=`<div class="fb mal"><b>${ico('err')}No es la mejor opción…</b><p>${h(o.msg)}</p><p class="lab">${o.tag}</p></div>`}
  if(P.pista&&!acert)out+=`<div class="fb pista">${ico('tip')} ${h(b.pista)}</div>`;
  out+=`</div>${acert?'':'<button type="button" class="btn sec-b" data-a="pista">No sé cuál elegir</button>'}</section>`}
 else if(!P.fin){const f=g.fin;
  out+=`<section class="bloque"><p class="lab">Resultado final</p><h2 class="qq">${f.ops?h(f.q):'Escribe tu resultado'}</h2>`;
  if(f.ops)out+=`<div class="ops">${f.ops.map((o,k)=>`<button type="button" class="opt o${k%3}" data-a="fin-op" data-k="${k}"><span class="lt">${'ABCD'[k]}</span><span>${h(o)}</span></button>`).join('')}</div>`;
  else out+=`<label class="sr" for="resp">${f.ph}</label><div class="fin"><input id="resp" type="text" inputmode="text" autocomplete="off" placeholder="${f.ph}"><button type="button" class="btn go" data-a="comprobar">Comprobar</button></div><p class="prev" aria-live="polite"></p>`;
  out+=`<p class="ffb" role="status">${P.finF?'Todavía no coincide. Revisa signos, unidades y la relación molar; puedes intentarlo otra vez o ver la solución.':''}</p><button type="button" class="btn sec-b" data-a="rendir">Ver la solución</button></section>`}
 else out+=`<section class="bloque"><h2 class="qq">${P.fin==='ok'?'Correcto':'Solución'}</h2><div class="pn res"><h4>${ico('res')}Solución completa</h4><div>${h(g.sol)}</div></div><p><a href="#/resolucion/${pl.paso[0]+1}" data-a="ir" data-paso="${pl.paso[1]}">Ver el paso donde se explica →</a></p><p class="cta"><button type="button" class="btn go" data-a="otro">Otro parecido</button><button type="button" class="btn" data-a="repetir">Repetir este mismo</button><a class="btn" href="#/practica">Elegir otra pregunta</a><a class="btn" href="#/inicio">Terminar por hoy</a></p></section>`;
 return out+'</div>'}
function leer(s){s=String(s).trim().replace(/−/g,'-').replace(/,/g,'.').replace(/\s+/g,'');const m=s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(?:\/(\d+\.?\d*))?$/);if(!m)return null;const v=m[2]?m[1]/m[2]:+m[1];return isFinite(v)?v:null}
function repintar(foco){const box=$('#prac');if(!box)return;box.innerHTML=pracHTML(P&&P.id);if(foco){const e=$(foco,box);if(e)e.focus({preventScroll:true})}guardar()}
const anotar=(acerto,tag)=>{const r=reg(),pl=PL.find(p=>p.id===P.id);if(acerto===true)r.ok++;if(acerto===false)r.ayuda++;if(tag){r.err[tag]=r.err[tag]||{n:0,p:pl.paso};r.err[tag].n++}store.set('reg',r)};

/* ---------- navegación ---------- */
let ruta={p:'inicio',a:''};
const NOMBRES={inicio:'Inicio',teoria:'Teoría',formulario:'Formulario',resolucion:'Resolución',tips:'Tips',practica:'Practica'};
function ir(hash,arriba){const m=String(hash).replace(/^#\/?/,'').split('/');ruta={p:PAG[m[0]]?m[0]:'inicio',a:m[1]||''};
 $('#vista').innerHTML=PAG[ruta.p](ruta.a);
 $$('.menu a').forEach(a=>{const on=a.dataset.p===ruta.p;a.classList.toggle('act',on);if(on){a.setAttribute('aria-current','page');const u=a.closest('.menu');u.scrollLeft=a.offsetLeft-(u.clientWidth-a.offsetWidth)/2}else a.removeAttribute('aria-current')});
 $$('.sel .on,.chips .on',$('#vista')).forEach(x=>{const u=x.parentNode;u.scrollLeft=x.offsetLeft-u.offsetLeft-(u.clientWidth-x.offsetWidth)/2});
 indicador();if(arriba!==false){const y=root.getBoundingClientRect().top+window.scrollY;if(window.scrollY>y+90)window.scrollTo(0,y)}}
function navegar(h2){if(USE_HASH&&location.hash!==h2){location.hash=h2}else{ir(h2);guardar()}}
function indicador(el){const i=$('.ind'),a=el||$('.menu a.act');if(i&&a){i.style.width=(a.offsetWidth-24)+'px';i.style.transform=`translateX(${a.offsetLeft+12}px)`}}
window.addEventListener('hashchange',()=>{if(USE_HASH){ir(location.hash);guardar()}});

/* ---------- recordar la posición (20 s) ---------- */
let listo=false;
const anclas=()=>$$('#vista h1,#vista h2,#vista h3,#vista p,#vista li');
function guardar(){if(!listo)return;const a=anclas().find(e=>e.getBoundingClientRect().top>=0&&e.offsetParent);
 store.set('pos',{t:Date.now(),h:'#/'+ruta.p+(ruta.a?'/'+ruta.a:''),abiertos,P,a:window.scrollY>40&&a?{x:a.textContent.slice(0,90),y:a.getBoundingClientRect().top}:null})}
let tg;window.addEventListener('scroll',()=>{clearTimeout(tg);tg=setTimeout(()=>{if(document.hasFocus())guardar()},200);$('.subir').hidden=window.scrollY<420},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&document.hasFocus())guardar()});

root.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-a],a[href^="#/"]');if(!b)return;const a=b.dataset.a,k=+b.dataset.k;
 if(a==='paso'){const i=(+ruta.a||1)-1,s=new Set(abiertos[i]||[]),op=b.getAttribute('aria-expanded')!=='true';op?s.add(k):s.delete(k);abiertos[i]=[...s];b.setAttribute('aria-expanded',op);document.getElementById(b.getAttribute('aria-controls')).hidden=!op;b.closest('.paso').classList.toggle('op',op)}
 else if(a==='cal'){const c=CALENT[calN];$$('.warm .alt').forEach((x,j)=>{x.disabled=true;if(j===c.ok)x.classList.add('good');else if(j===k)x.classList.add('bad')});$('.wfb').innerHTML=(k===c.ok?'<b>Así es.</b> ':'<b>Era la otra.</b> ')+h(c.m)}
 else if(a==='cal-otra'){calN=(calN+1)%CALENT.length;ir('#/inicio',false)}
 else if(a==='opt'){const bl=gen(P.id,P.seed).bl[P.i],o=orden(bl,P.i)[k];
   if(o===bl.ok){if(!P.fallos.length&&!P.pista)anotar(true);else anotar(false);P.msg='ok'}
   else{P.fallos.push(k);anotar(null,o.tag);if(P.fallos.length>1){P.msg='rev';anotar(false)}}
   repintar(P.msg?'[data-a=sig]':'.opt:not(:disabled)')}
 else if(a==='sig'){P.listo.push(P.fallos.length>0||P.pista||P.msg==='rev');P.i++;P.fallos=[];P.pista=false;P.msg='';repintar('.opt,#resp')}
 else if(a==='pista'){P.pista=true;repintar('[data-a=pista]')}
 else if(a==='fin-op'){if(k===gen(P.id,P.seed).fin.ok){P.fin='ok';repintar('[data-a=otro]')}else{P.finF++;b.disabled=true;b.classList.add('bad');$('.ffb').textContent='No es esa. Aplica la prueba de la muestra doble.'}}
 else if(a==='comprobar'){const f=gen(P.id,P.seed).fin,v=leer($('#resp').value),out=$('.ffb');
   if(v===null){out.textContent='No pude leer eso. Escribe solo el número, por ejemplo 36.8 o 184/5.';return}
   if(Math.abs(v-f.num)<=f.tol){P.fin='ok';repintar('[data-a=otro]')}else{P.finF++;out.textContent=Math.abs(v-f.num)<=Math.max(Math.abs(f.num)*0.03,f.tol*3)?'Estás muy cerca: revisa el redondeo.':(Math.abs(v+f.num)<=f.tol?'El valor coincide, pero revisa el signo.':'Todavía no coincide. Revisa unidades y la relación molar.')}}
 else if(a==='rendir'){P.fin='ver';repintar('[data-a=otro]')}
 else if(a==='otro'){P=nueva(P.id);repintar('.opt')}
 else if(a==='repetir'){P=nueva(P.id,P.seed);repintar('.opt')}
 else if(a==='tip'){ev.preventDefault();navegar('#/tips');setTimeout(()=>{const x=$('#tip'+k);x&&x.scrollIntoView({block:'center'})},60)}
 else if(a==='ir'){const i=+b.getAttribute('href').split('/')[2]-1,s=+b.dataset.paso;abiertos[i]=[...new Set([...(abiertos[i]||[]),s])];ev.preventDefault();navegar(b.getAttribute('href'))}
 else if(a==='subir'){window.scrollTo({top:0,behavior:'smooth'})}
 else if(a==='imp'){const p=$('.imp-p');p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)}
 else if(a==='modo'){const m=b.dataset.m;store.set('modo',m);modo(m);let btnVisor=null;if(inIframe){try{btnVisor=window.parent.document.querySelector('[data-accion="imprimir"]')}catch(e){}}
   if(btnVisor){$('.imp-p').hidden=true;btnVisor.click()}else if(!inIframe){$('.imp-p').hidden=true;window.print()}else{$('.imp-ok').textContent='Modo guardado. Ahora usa el botón de imprimir de SIGA.'}}
 else if(!USE_HASH&&b.matches('a[href^="#/"]')){ev.preventDefault();navegar(b.getAttribute('href'))}
 else if(b.matches('a[href^="#/"]')&&b.getAttribute('href')===location.hash){ir(location.hash)}
 guardar()});
root.addEventListener('input',ev=>{if(ev.target.id==='resp'){const v=leer(ev.target.value),p=$('.prev');p.textContent=ev.target.value?(v===null?'Todavía no se lee como número.':'Entendí: '+Number(v.toPrecision(6))):''}});
root.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.id==='resp')$('[data-a=comprobar]').click();if(ev.key==='Escape')$('.imp-p').hidden=true});
$$('.menu a').forEach(a=>{['mouseenter','focus'].forEach(e=>a.addEventListener(e,()=>indicador(a)));['mouseleave','blur'].forEach(e=>a.addEventListener(e,()=>indicador()))});
window.addEventListener('resize',()=>indicador());

/* ---------- impresión ---------- */
function modo(m){root.classList.toggle('tinta',m==='tinta');$$('[data-a=modo]').forEach(b=>b.classList.toggle('on',b.dataset.m===m))}
function construirImpresion(){
 const sol=PL.map((p,k)=>{const g=gen(p.id,101+k);return `<div class="pr-q" ${vars(T(p.tipo))}><h3>${k+1}. ${p.n} <small>(variante ${101+k})</small></h3><p>${h(g.st)}</p>${g.fin.ops?`<p>${h(g.fin.q)} ${g.fin.ops.map(o=>h(o)).join(' · ')}</p>`:''}<p><b>Solución.</b> ${h(g.sol)}</p></div>`}).join('');
 $('#print').innerHTML=`<section><h1>Química I</h1><p>PC1 · 26-1 · Asesoría</p><h2>¿Qué evalúa esta PC?</h2><div class="temas">${TIPOS.map(t=>`<article class="tema" ${vars(t)}><div class="tema-h">${tile(t)}<h3>${t.n}</h3></div><p>${t.idea}</p></article>`).join('')}</div></section>
 <section class="salto"><h1>Teoría</h1>${ALL.map(t=>teoriaHTML(t.id)).join('')}</section><section class="salto"><h1>Formulario</h1>${ALL.map(t=>formHTML(t.id)).join('')}</section>
 <section class="salto"><h1>Resolución</h1>${EJ.map((e,i)=>ejHTML(i,e.pasos.map((x,k)=>k),'im')).join('')}</section><section class="salto"><h1>Tips</h1>${tipsHTML()}</section><section class="salto"><h1>Solucionario de Practica y Refuerza</h1>${sol}</section>`;
 $$('#print [id]').forEach(x=>x.removeAttribute('id'));
}

/* ---------- arranque ---------- */
function iniciar(){
 construirImpresion();modo(store.get('modo')||'color');
 const s=store.get('pos'),rec=s&&Date.now()-s.t<20000&&(!location.hash||location.hash===s.h);
 if(rec){abiertos=s.abiertos||{};P=s.P;if(USE_HASH&&!location.hash)history.replaceState(null,'',s.h)}
 ir(rec?s.h:location.hash,false);
 const fin=()=>{if(rec&&s.a){const e=anclas().find(x=>x.textContent.slice(0,90)===s.a.x);if(e)window.scrollTo(0,window.scrollY+e.getBoundingClientRect().top-s.a.y)}listo=true;indicador()};
 (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(fin,30));
}
if(window.katex)iniciar();else{const s=document.createElement('script');s.src=RUTA_LIB+'katex/katex.min.js';s.onload=iniciar;s.onerror=iniciar;const l=document.createElement('link');l.rel='stylesheet';l.href=RUTA_LIB+'katex/katex.min.css';document.head.appendChild(l);document.head.appendChild(s)}

})();
