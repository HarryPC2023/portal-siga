/* Carpeta: assets/asesorias/calculo-diferencial/2026-1/pc1/ · Contenido de la asesoría (editar aquí textos y ejercicios) */
(function(){
'use strict';
const tb=(f)=>'<div class="tw"><table class="leyes"><thead><tr><th>Expresión</th><th>Ley</th></tr></thead><tbody>'+f.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table></div>';
const tipos={
A:{n:'Proposiciones largas',idea:'Reduce por bloques y mira la estructura externa antes de operar.',de:'24-1 · 25-1 · 25-2',min:8},
B:{n:'Lógica con condición',idea:'Saca lo que la condición obliga y recién reduce.',de:'25-3 · 26-1',min:6},
C:{n:'Del texto a símbolos',idea:'Busca las ideas que se repiten, ponles letra y arma los conectores.',de:'26-1',min:7},
D:{n:'Simplificar conjuntos',idea:'Un bloque que se repite merece un nombre.',de:'25-1 · 25-2',min:6},
E:{n:'Conjuntos con condición',idea:'Traduce la condición antes de operar.',de:'24-1 · 25-1 · 25-2',min:8},
F:{n:'Demostrar por elementos',idea:'x genérico, letras p, q, r y leyes de lógica.',de:'24-1 · 25-2 · 25-3 · 26-1',min:8},
G:{n:'Implicaciones entre conjuntos',idea:'La hipótesis se usa; no se demuestra.',de:'25-1 · 26-1',min:5},
H:{n:'Extra: desigualdad y dominio',idea:'Busca un puente (n!) o exige cada condición por separado.',de:'25-3',min:9,extra:true}
};
const E=[];
const add=(id,src,titulo,enun,pasos,res,comp,llevar,o)=>E.push(Object.assign({id,t:id[0].toUpperCase(),src,titulo,enun,pasos,res,comp,llevar},o||{}));
const P=(t,que,o)=>Object.assign({t,que},o||{});

/* ---------- A ---------- */
add('a1','PC1 24-1 · P2','Tres bloques, un atajo',
`¿Es tautología <b>~[N → M] → R</b>?<br>M ≡ {[(p→q) ∧ ~(p→~r)] → ~(r→~q)} → {[(q→p) ∧ ~p ∧ ~s] → ~(q∨s)}<br>N ≡ {[p→(q∧~r)] ∧ [p∧(q→r)]} ∨ {[(p∧q)∧(p∨q)] ∨ [(p∧r)∧(~r∨q)]}<br>R ≡ (p↔~q) Δ {[~r→~(pΔ~q)] ∧ [r→~(pΔ~q)]}`,
[P('Elegir qué bloque reducir primero','Empezamos por <b>M</b> y lo partimos en M ≡ X → Y.',{como:'Hay tres bloques grandes. Fíjate en que M es el consecuente de N → M: si M resulta V, N ya no importa.',por:'Un condicional con consecuente verdadero es verdadero.',crit:'Antes de operar, busca qué bloque puede volver irrelevantes a los demás.',err:'Reducir N, M y R en orden y gastar tiempo que no hacía falta.',tip:0}),
P('Reducir X, el antecedente de M',tb([['[(~p∨q) ∧ ~(~p∨~r)] → ~(~r∨~q)','condicional'],['[(~p∨q) ∧ p ∧ r] → (r∧q)','De Morgan'],['(p∧q∧r) → (q∧r)','semiabsorción'],['~p ∨ ~(q∧r) ∨ (q∧r)','condicional y De Morgan'],['<b>V</b>','complemento: A ∨ ~A ≡ V']]),{por:'Se quitan los condicionales para poder usar absorción.',crit:'Primero «→», después las negaciones.',res:'X ≡ V',err:'~(p→~r) es <b>p ∧ r</b>, no p → r.',tip:2}),
P('Reducir Y, el consecuente de M',tb([['[(~q∨p) ∧ ~p ∧ ~s] → (~q∧~s)','condicional y De Morgan'],['(~p∧~q∧~s) → (~q∧~s)','semiabsorción'],['p ∨ q ∨ s ∨ (~q∧~s)','condicional y De Morgan'],['p ∨ q ∨ s ∨ ~s','semiabsorción'],['<b>V</b>','s ∨ ~s ≡ V']]),{por:'Si Y también es V, M queda resuelto.',crit:'Cuando aparezca x ∨ ~x, detente: todo el ∨ es V.',res:'Y ≡ V'}),
P('Armar la proposición','M ≡ V → V ≡ V. Entonces N → M ≡ V, su negación es F, y <b>F → R ≡ V</b>.',{por:'Un antecedente falso hace verdadero el condicional.',crit:'No hace falta reducir N ni R.',res:'Es una tautología.'})],
'<b>Es una tautología.</b>','Por separado, N ≡ p∧q y R ≡ F. Con cualquiera de sus valores el resultado no cambia.','Mira primero la estructura externa: un antecedente F o un consecuente V ahorran bloques enteros.');

add('a2','PC1 25-2 · P1','Reconocer bloques repetidos',
`¿Es tautología <b>P ∧ Q</b>?<br>P ≡ {[(p→q) ∧ ~(p→~r)] → ~(r→~q)} ∧ {[(q→p) ∧ ~p ∧ ~s] → ~(q∨s)}<br>Q ≡ {[(p→q) ∨ (q∧r)] ∨ ~[(q→r) ∧ (p∨(p∧m))]} ∨ ~{(p→q) ∧ (r→~p)}`,
[P('Reconocer bloques ya resueltos','P ≡ X ∧ Y, los mismos bloques X e Y del ejercicio A1. Como ambos son V, <b>P ≡ V</b>.',{como:'Compara los corchetes antes de operar.',por:'Basta revisar Q.',crit:'En el examen muestra las dos tablas de A1: solo se reutiliza dentro de la misma prueba.',res:'P ≡ V'}),
P('Limpiar los pedazos de Q',tb([['p ∨ (p∧m) ≡ p','absorción'],['(~p∨q) ∨ (q∧r) ≡ ~p∨q','absorción'],['~[(q→r) ∧ p] ≡ (q∧~r) ∨ ~p','De Morgan'],['~[(p→q) ∧ (r→~p)] ≡ (p∧~q) ∨ (r∧p)','De Morgan']]),{por:'Así desaparece m y todo queda en ~, ∧ y ∨.',crit:'La absorción va primero porque acorta sin crear términos.',err:'Al negar (r→~p), escribir r ∧ ~p. Es r ∧ p.',tip:2}),
P('Juntar y reducir',tb([['~p ∨ q ∨ (q∧~r) ∨ ~p ∨ (p∧~q) ∨ (p∧r)','unión de los pedazos'],['~p ∨ q ∨ (p∧~q) ∨ (p∧r)','idempotencia y absorción'],['~p ∨ ~q ∨ q ∨ (p∧r)','semiabsorción'],['<b>V</b>','q ∨ ~q ≡ V']]),{por:'Se busca un par de opuestos.',crit:'Semiabsorción: ~p ∨ (p∧~q) ≡ ~p ∨ ~q.',res:'Q ≡ V'})],
'<b>P ∧ Q ≡ V: es tautología.</b>','Con p = V y q = F: en Q queda el término p∧~q, que es V.','Limpia pedazo por pedazo y junta al final.');

add('a3','PC1 24-1 · P1','Cazar la contradicción',
`Determine el valor de <b>Q → P</b>.<br>Q ≡ [~(~p→~q) ↔ ~(p∨q)] ∨ [p → (~p∧q∧r)]<br>P ≡ {~[(p→q)∨(q∧r)] ∧ [(p→r) ∧ (~(p∧r)→p)]} ∧ {(p→q) ∧ (r→~p)}`,
[P('Reducir Q',tb([['~(~p→~q) ≡ ~p∧q','condicional y De Morgan'],['(~p∧q) ↔ (~p∧~q) ≡ p','bicondicional: (A∧B) ∨ (~A∧~B)'],['p → (~p∧q∧r) ≡ ~p','condicional y absorción'],['Q ≡ p ∨ ~p ≡ <b>V</b>','complemento']]),{por:'Q es corto: conviene tener su valor primero.',crit:'Reduce cada corchete por separado.',res:'Q ≡ V'}),
P('Buscar una contradicción en P','~[(p→q)∨(q∧r)] ≡ ~(p→q) por absorción. En la última llave está <b>p→q</b>. Entonces P contiene ~(p→q) ∧ (p→q) ≡ <b>F</b>.',{como:'P es una cadena de «∧». Busca una proposición y su negación.',por:'Un solo F anula toda la conjunción.',crit:'El corchete del medio no se toca.',res:'P ≡ F',err:'Reducir el corchete del medio antes de mirar los extremos.',tip:0}),
P('Armar el condicional','Q → P ≡ V → F ≡ <b>F</b>.',{por:'Es el único caso en que un condicional es falso.',crit:'Cuida el orden: piden Q → P, no P → Q.',res:'F'})],
'<b>Q → P ≡ F</b>','Si pidieran P → Q saldría V: por eso el orden importa.','En una cadena de ∧, busca un par X y ~X antes de desarrollar.');

add('a4','PC1 25-1 · P1a','Ponle nombre al bloque',
`¿Es tautología <b>(p→~q) → {(p→~q) ∨ [(p→r) ∨ ~(r→q)]}</b>?`,
[P('Nombrar y reducir','Llamamos <b>A = p→~q</b> y <b>B</b> al corchete. Queda A → (A∨B).'+tb([['~A ∨ (A∨B)','condicional'],['(~A∨A) ∨ B','asociativa'],['<b>V</b>','V ∨ B ≡ V']]),{como:'El mismo bloque aparece a los dos lados de la flecha.',por:'No hace falta saber qué es B.',crit:'Si un bloque se repite, nómbralo antes de expandirlo.',res:'Tautología.',err:'Expandir A y B con sus definiciones.',tip:0})],
'<b>Es tautología.</b>','Si A es F, el condicional es V. Si A es V, A∨B es V.','Si un bloque se repite, ponle un nombre antes de expandirlo.');

add('a5','PC1 25-1 · P1b','Cuidado con pΔ~q',
`¿Es tautología <b>(M↔N) ↔ T</b>?<br>M ≡ [(pΔ~q)→r] ∧ [r→~(pΔ~q)]<br>N ≡ ~{[~p→(~p∨r)] → (~p↔~q)}<br>T ≡ [~(~p→~q) ↔ ~(p∨q)] ∨ [p→(~p∧q∧r)]`,
[P('Reducir M','Sea <b>m = pΔ~q</b>.'+tb([['(~m∨r) ∧ (~r∨~m)','condicional'],['~m ∨ (r∧~r) ≡ ~m','distributiva'],['m ≡ p↔q, entonces ~m ≡ <b>pΔq</b>','negar una entrada cambia Δ por ↔']]),{por:'Con m se ve la forma (m→r) ∧ (r→~m).',crit:'Nombra lo repetido.',res:'M ≡ pΔq',err:'Creer que pΔ~q es pΔq.',tip:2}),
P('Reducir N','~p→(~p∨r) ≡ p∨~p∨r ≡ V. Luego N ≡ ~[V→(~p↔~q)] ≡ ~(p↔q) ≡ <b>pΔq</b>.',{por:'V → X es lo mismo que X.',crit:'~p↔~q equivale a p↔q.',res:'N ≡ pΔq'}),
P('Armar','M↔N ≡ V. T es la misma expresión que Q en A3, así que T ≡ V (en el examen, desarróllala).',{por:'Una proposición es equivalente a sí misma.',crit:'Compara antes de expandir.',res:'V ↔ V ≡ V'})],
'<b>Es tautología.</b>','Con p = V, q = F: M ≡ V, N ≡ V y T ≡ V.','Negar una sola entrada de Δ la convierte en ↔.');

add('a6','Reto propio','Reto A: equivalencias disfrazadas',
`Clasifique <b>E</b> ≡ ({[(pΔq) ↔ (~p↔q)] ∧ [(r→s) ∨ (s→p)]} → {[p∧(q∨~r)] ∨ ~p ∨ (q∧r)}) ↔ [r→(p→q)]`,
[P('Buscar equivalencias disfrazadas','~p↔q significa que p y q difieren, o sea <b>pΔq</b>. El primer corchete es (pΔq)↔(pΔq) ≡ <b>V</b>.',{como:'Cuando veas Δ junto a un ↔ con una negación, revisa si dicen lo mismo.',por:'Evita abrir dos Δ.',crit:'Primero reconocer, luego operar.',err:'Expandir las dos Δ con ∧ y ∨: sale, pero toma muchas líneas.',tip:0}),
P('Segundo corchete','(~r∨s) ∨ (~s∨p) ≡ <b>V</b>, porque contiene s ∨ ~s. El antecedente es V, y V → C ≡ C.',{por:'La asociativa permite juntar s con ~s.',crit:'En una cadena de ∨, busca opuestos.',res:'E ≡ C ↔ [r→(p→q)]'}),
P('Reducir C y comparar',tb([['[p∧(q∨~r)] ∨ ~p ∨ (q∧r)','punto de partida'],['~p ∨ q ∨ ~r ∨ (q∧r)','semiabsorción'],['~p ∨ q ∨ ~r','absorción']])+'Al otro lado, r→(p→q) ≡ ~r ∨ ~p ∨ q. Es lo mismo.',{por:'En un ↔ conviene reducir cada lado.',crit:'No abras el bicondicional si los lados pueden coincidir.',res:'C ↔ C ≡ V'})],
'<b>E ≡ V: es tautología.</b>','Con r = F ambos lados son V.','En un ↔, reduce cada lado y compáralos antes de abrirlo.',{reto:true});

/* ---------- B ---------- */
add('b1','PC1 25-3 · P1','Un dato que sobra',
`Si <b>P↔Q</b> es V, halle el valor de {(¬P→Q) ∧ (P∨(~Q→R))} ∨ {¬(P∨(P∧Q)) → ¬P}.`,
[P('Mirar el lado más corto','Por absorción, P∨(P∧Q) ≡ P, así que el segundo lado queda ¬P → ¬P ≡ <b>V</b>.',{como:'El «∨» principal se resuelve con un solo lado verdadero.',por:'En un ∨ basta un lado V.',crit:'Antes de usar la condición, mira si algo se resuelve solo.',res:'V. El dato P↔Q ni siquiera hace falta.',tip:0})],
'<b>V</b>','Con P y Q ambos F: ¬(F) → ¬F es V.','Antes de usar la condición, mira si alguna parte ya se resuelve sola.');
add('b2','PC1 26-1 · P1','El ciclo de condicionales',
`Si <b>(~p∨~q∨~r)</b> es V, simplifique (~r∨p) ∧ [(~p∨q) ∧ (~q∨r)].`,
[P('Reconocer el ciclo','La expresión es <b>(r→p) ∧ (p→q) ∧ (q→r)</b>.',{como:'Cada ~a∨b es un condicional a→b.',por:'Los tres forman un ciclo.',crit:'Reescribe en flechas si así se ve la estructura.'}),
P('Ver qué significa','Si p es V, q es V y por eso r es V. Si p es F, r es F (por r→p) y por eso q es F (por q→r). Equivale a <b>(p∧q∧r) ∨ (~p∧~q∧~r)</b>.',{por:'En un ciclo las tres valen lo mismo.',crit:'Analiza por casos sobre una sola letra.'}),
P('Usar la condición','~p∨~q∨~r ≡ ~(p∧q∧r). Como es V, <b>p∧q∧r ≡ F</b>. Queda ~p∧~q∧~r.',{por:'La condición descarta el caso «todas V».',crit:'Traduce la condición con De Morgan.',res:'~p ∧ ~q ∧ ~r ≡ ~(p∨q∨r)',err:'Responder solo «F»: ignora el caso en que las tres son falsas.',tip:4})],
'<b>~p ∧ ~q ∧ ~r</b>','Con las tres F la expresión original es V, y la condición se cumple.','Saca de la condición qué casos quedan permitidos y reduce dentro de ellos.');
add('b3','Reto propio','Reto B: condición que fija solo algunas',
`La proposición <b>(p∧q)→(q∧r)</b> es falsa. Simplifique E ≡ {[(p→r) ∨ (t∧q)] ↔ [~t→(r∨s)]} Δ [(s∨q)→t].`,
[P('Sacar los valores','Un condicional es F solo si p∧q es V y q∧r es F. Entonces <b>p = V, q = V, r = F</b>.',{por:'Hay un único caso falso.',crit:'Empieza siempre por la condición.',res:'p=V, q=V, r=F'}),
P('Reemplazar','El lado izquierdo da <b>t</b>, el derecho <b>t∨s</b> y (s∨q)→t da <b>t</b>.',{por:'Con valores fijos las expresiones se acortan.',crit:'Reemplaza corchete por corchete.'}),
P('Reducir','t↔(t∨s) ≡ s→t ≡ t∨~s. Queda E ≡ (t∨~s) Δ t.',{por:'El bicondicional con un bloque común se reduce a un condicional.',crit:'Comprueba con valores de s y t.'}),
P('Abrir por casos','Si t = V: V Δ V ≡ F. Si t = F: ~s Δ F ≡ ~s.',{por:'s y t siguen libres.',crit:'La condición puede fijar solo algunas variables.',res:'E ≡ ~s ∧ ~t'})],
'<b>E ≡ ~s ∧ ~t</b>','Con s = F y t = F: V Δ F ≡ V.','Las variables que la condición no fija siguen en la respuesta.',{reto:true});

/* ---------- C ---------- */
add('c1','PC1 26-1 · P2','Traducir, simplificar y negar',
`«Toda función real es impar y existen funciones reales trascendentes, si para alguna función real no es impar; es una condición necesaria y suficiente que haya alguna función real trascendente o cualquier función real es impar, si cada función real no es trascendente».<br><b>a)</b> Simbolice y simplifique. <b>b)</b> Niegue y enuncie.`,
[P('Definir las proposiciones','<b>p:</b> toda función real es impar. <b>q:</b> existe una función real trascendente. Entonces ~p: alguna no es impar; ~q: ninguna es trascendente.',{como:'Fíjate en las ideas que se repiten con «toda», «alguna» y «cada».',por:'Dos letras bastan para toda la frase.',crit:'Cada letra es una oración afirmativa completa.',err:'Negar «toda es impar» como «ninguna es impar».',tip:2}),
P('Armar los conectores','«X, <b>si</b> Y» es <b>Y → X</b>. «Necesaria y suficiente» es <b>↔</b>.<p class="formula">(~p → (p∧q)) ↔ (~q → (q∨p))</p>',{por:'El «si» va en medio: la condición es lo que viene después.',crit:'El «;» y «es una condición necesaria y suficiente» marcan el conector principal.',res:'(~p→(p∧q)) ↔ (~q→(q∨p))'}),
P('Simplificar',tb([['~p→(p∧q) ≡ p∨(p∧q) ≡ p','condicional y absorción'],['~q→(q∨p) ≡ q∨q∨p ≡ p∨q','condicional e idempotencia'],['p↔(p∨q) ≡ [~p∨p∨q] ∧ [~(p∨q)∨p]','bicondicional'],['(~p∧~q) ∨ p','el primer corchete es V'],['<b>p∨~q</b>','semiabsorción']]),{por:'Primero cada lado, después el ↔.',crit:'Reduce antes de abrir el bicondicional.',res:'p ∨ ~q'}),
P('Negar y enunciar','~(p∨~q) ≡ <b>~p∧q</b>: «Existe alguna función real que no es impar y existe alguna función real trascendente».',{por:'De Morgan y involución.',crit:'Vuelve a las palabras con los cuantificadores correctos.',res:'~p ∧ q'})],
'<b>p ∨ ~q</b>; negación: <b>~p ∧ q</b>.','Con p = F, q = V: el original es F y la negación V.','Se evalúa la forma lógica, no si la frase es cierta en matemática.');
add('c2','Reto propio','Reto C: necesario y suficiente encadenados',
`S es un conjunto de números naturales. Simbolice, simplifique y niegue: «Si ocurre que, cuando no todos los elementos de S son primos, ninguno es par, y además es necesario que todos sean primos para que alguno sea par, entonces basta que ninguno sea par para que todos sean primos».`,
[P('Letras y traducción','<b>p:</b> todos son primos. <b>q:</b> alguno es par.<p class="formula">[(~p→~q) ∧ (q→p)] → (~q→p)</p>',{como:'«p es necesario para q» es q→p. «Basta ~q para p» es ~q→p.',por:'«Necesario» señala el consecuente; «basta», el antecedente.',crit:'Traduce cada frase corta antes de unirlas.',err:'Invertir necesario y suficiente.'}),
P('Reducir','El antecedente es (p∨~q) ∧ (~q∨p) ≡ p∨~q. Entonces (p∨~q)→(q∨p) ≡ (~p∧q) ∨ q ∨ p ≡ <b>p∨q</b>.',{por:'Las dos frases del antecedente dicen lo mismo.',crit:'Idempotencia primero.',res:'p ∨ q'}),
P('Negar','~(p∨q) ≡ ~p∧~q: «algún elemento no es primo y ninguno es par».',{por:'De Morgan.',crit:'La negación de «todos» es «alguno no».',res:'~p ∧ ~q'})],
'<b>p ∨ q</b>: «todos los elementos de S son primos o alguno es par».','Con S = {4}: p es F y q es V, así que p∨q es V.','«Necesario» y «basta» apuntan en direcciones opuestas.',{reto:true});

/* ---------- D ---------- */
add('d1','PC1 25-1 · P2b','Absorber un bloque grande',
`Simplifique N = {[(A′−B′) ∪ (B′−A′)] ∪ [(B′∪C) ∩ (BΔA)]} Δ {A ∩ ((D−E)′ ∪ A)}`,
[P('Reducir la primera llave','(A′−B′)∪(B′−A′) = A′ΔB′ = <b>AΔB</b>. Queda (AΔB) ∪ [(B′∪C)∩(AΔB)] = <b>AΔB</b> por absorción.',{como:'AΔB aparece dentro y fuera: tiene la forma X∪(X∩Y).',por:'Complementar las dos entradas no cambia la Δ.',crit:'Busca el patrón X∪(X∩Y).',res:'AΔB',err:'Expandir B′∪C. Ese bloque desaparece completo.',tip:0}),
P('Reducir la segunda llave','A∩(Y∪A) = <b>A</b>, con Y = (D−E)′.',{por:'Absorción.',crit:'D y E no influyen.',res:'A'}),
P('Operar','(AΔB)ΔA = (AΔA)ΔB = ∅ΔB = <b>B</b>.',{por:'La Δ es conmutativa y asociativa.',crit:'XΔX = ∅ y ∅ΔX = X.',res:'B'})],
'<b>N = B</b>','En el diagrama, la expresión original y B sombrean las mismas zonas.','Nombra el bloque repetido; muchas veces todo lo demás se absorbe.',{venn:{f:(a,b,c)=>{const s=a!==b;return (s||((!b||c)&&s))!==a},g:(a,b,c)=>b,lg:'B'}});
add('d2','PC1 25-2 · P2b','El complemento escondido',
`Simplifique {[A′∪(B∩C′)] ∩ [A∩(B′∪C)]} ∪ {[(A∩B)∩(A∪B)] ∪ [C∩((C′∪B)∩A)]}`,
[P('Ver el complemento escondido','Sea X = B∩C′. Entonces B′∪C = <b>X′</b>. La primera llave es (A′∪X) ∩ A ∩ X′ = (A∩X) ∩ X′ = <b>∅</b>.',{como:'B′∪C es el complemento de B∩C′.',por:'Un conjunto y su complemento no comparten nada.',crit:'De Morgan al revés ayuda a reconocer.',res:'∅',tip:2}),
P('Reducir la segunda llave','(A∩B)∩(A∪B) = A∩B, porque A∩B ⊂ A∪B. C∩(C′∪B)∩A = C∩B∩A por semiabsorción. Su unión es <b>A∩B</b> por absorción.',{por:'El término más chico queda absorbido.',crit:'X∪(X∩Y) = X.',res:'A∩B'}),
P('Unir','∅ ∪ (A∩B) = <b>A∩B</b>.',{por:'∅ es neutro de la unión.',crit:'No olvides unir las dos llaves.',res:'A∩B'})],
'<b>A∩B</b>','El diagrama muestra solo la zona común de A y B.','Nombrar un bloque repetido (X) acorta toda la solución.',{venn:{f:(a,b,c)=>((!a||(b&&!c))&&(a&&(!b||c)))||(((a&&b)&&(a||b))||(c&&((!c||b)&&a))),g:(a,b,c)=>a&&b,lg:'A∩B'}});
add('d3','Reto propio','Reto D: varias Δ seguidas',
`Simplifique E = ({[(A−B)∪(A∩B)] Δ (A∪B)} ∪ [B∩(C∪A)∩(C′∪A)]) Δ [A∩(A′∪B)]`,
[P('Reducir por piezas','(A−B)∪(A∩B) = A.<br>AΔ(A∪B) = B−A.<br>B∩(C∪A)∩(C′∪A) = B∩[A∪(C∩C′)] = A∩B.',{como:'Cada corchete es una ley conocida.',por:'Se reduce de adentro hacia afuera.',crit:'Distributiva al revés para sacar A.',tip:0}),
P('Unir y aplicar la última Δ','(B−A)∪(A∩B) = B y A∩(A′∪B) = A∩B. Queda BΔ(A∩B) = <b>B−A</b>.',{por:'Si Y ⊂ X, entonces XΔY = X−Y.',crit:'Verifica la inclusión antes de usar ese atajo.',res:'B−A'})],
'<b>E = B−A</b>','El diagrama sombrea B fuera de A.','De adentro hacia afuera y una ley por línea.',{reto:true,venn:{f:(a,b,c)=>{const x=(a&&!b)||(a&&b),y=x!==(a||b),z=b&&(c||a)&&(!c||a);return (y||z)!==(a&&(!a||b))},g:(a,b,c)=>b&&!a,lg:'B−A'}});

/* ---------- E ---------- */
add('e1','PC1 24-1 · P3a','Dos condiciones',
`Si A⊂B y (A∪B)∩C = ∅, simplifique M = [A−(B∩C)]′ ∪ [(A∪C)−(A∩B)′]′`,
[P('Traducir las condiciones','Como A⊂B: <b>A∩B = A</b> y <b>A∪B = B</b>. La segunda queda <b>B∩C = ∅</b>.',{como:'Antes de tocar M, convierte las condiciones en igualdades.',por:'Esas igualdades son las que vas a sustituir.',crit:'Anota las consecuencias a un lado.',res:'A∩B=A, B∩C=∅',tip:4}),
P('Reducir cada corchete',tb([['[A−(B∩C)]′ = (A−∅)′ = A′','condición'],['(A∪C)−(A∩B)′ = (A∪C)∩(A∩B)','diferencia'],['= (A∪C)∩A = A','condición y absorción']]),{por:'X−Y′ = X∩Y.',crit:'El segundo corchete lleva complemento: da A′.',res:'M = A′∪A′ = A′',err:'Olvidar el complemento exterior y terminar con A′∪A = U.'})],
'<b>M = A′</b>','En el diagrama se sombrea todo lo que está fuera de A.','Traduce la condición primero; después opera.',{venn:{dom:(a,b,c)=>!(a&&!b)&&!((a||b)&&c),f:(a,b,c)=>!(a&&!(b&&c))||!((a||c)&&!(!(a&&b))),g:(a,b,c)=>!a,lg:'A′'}});
add('e2','PC1 25-1 · P2a','Condición mezclada',
`Si (A∩B) ∩ [(A′∪C)′ ∩ (C′∪B)] = ∅, simplifique [(A−B′)∪C] − {[A−(B−C)] ∩ [A−(C−B)]}`,
[P('Descifrar la condición','(A′∪C)′ = A∩C′. Por absorción, (A∩C′)∩(C′∪B) = A∩C′. Queda A∩B∩C′ = ∅, es decir, <b>A∩B ⊂ C</b>.',{como:'La condición viene disfrazada.',por:'X∩Y′ = ∅ significa X⊂Y.',crit:'Simplifica la condición como un ejercicio aparte.',res:'A∩B ⊂ C',err:'Leerla como «A∩B = ∅»: está mezclada con C.',tip:4}),
P('Primer corchete','(A−B′)∪C = (A∩B)∪C = <b>C</b>, por la condición.',{por:'Si X⊂C, entonces X∪C = C.',crit:'Usa la condición en cuanto aparezca su patrón.',res:'C'}),
P('La llave','[A∩(B′∪C)] ∩ [A∩(C′∪B)] = <b>A∩(B′∪C)∩(B∪C′)</b>.',{por:'X−(Y−Z) = X∩(Y′∪Z).',crit:'Todavía no conviene distribuir.'}),
P('Restar',tb([['C ∩ [A′ ∪ (B∩C′) ∪ (C∩B′)]','diferencia y De Morgan'],['(C∩A′) ∪ ∅ ∪ (C∩B′)','distributiva'],['C∩(A′∪B′)','distributiva inversa']]),{por:'Al cruzar con C, el término con C′ se anula.',crit:'Restar es intersecar con el complemento.',res:'C − (A∩B)'})],
'<b>C − (A∩B)</b>','El diagrama sombrea C sin la parte común de A y B.','La condición puede venir escondida: redúcela antes.',{venn:{dom:(a,b,c)=>!((a&&b)&&!c),f:(a,b,c)=>((a&&b)||c)&&!((a&&!(b&&!c))&&(a&&!(c&&!b))),g:(a,b,c)=>c&&!(a&&b),lg:'C−(A∩B)'}});
add('e3','PC1 25-2 · P2a','Una expresión enorme',
`Si A⊂B, simplifique {{A∩[[(B∩D)∪(D∩A)] ∪ [(B∪A)∩D′]]} ∩ (BΔC)} ∪ {(A∩C) ∩ ((A∩C)Δ(A′∪C′))}`,
[P('El corchete con D','(B∩D)∪(D∩A) = D∩B y (B∪A)∩D′ = B∩D′. La unión es B∩(D∪D′) = <b>B</b>. Luego A∩B = <b>A</b>.',{como:'D aparece junto a D′: va a desaparecer.',por:'A⊂B hace A∩B = A y B∪A = B.',crit:'Ataca primero la letra que solo aparece en un bloque.',res:'A',tip:0}),
P('Primera parte','A∩(BΔC): si x está en A, ya está en B. Así que x∈BΔC solo cuando x∉C. Queda <b>A−C</b>.',{por:'La condición fija una entrada de la Δ.',crit:'Razonar con x es válido y más corto.',res:'A−C'}),
P('Segunda parte','Sea X = A∩C. Entonces A′∪C′ = X′ y XΔX′ = U. Queda <b>A∩C</b>.',{por:'Un conjunto y su complemento difieren en todo.',crit:'XΔX′ = U.',res:'A∩C'}),
P('Unir','(A−C)∪(A∩C) = A∩(C′∪C) = <b>A</b>.',{por:'Distributiva inversa.',crit:'Saca el factor común.',res:'A'})],
'<b>A</b>','El diagrama sombrea A completo (dentro de B).','Una letra que aparece como D∪D′ desaparece.',{venn:{dom:(a,b,c)=>!(a&&!b),f:(a,b,c)=>(a&&b&&(b!==c))||((a&&c)&&((a&&c)!==(!a||!c))),g:(a,b,c)=>a,lg:'A'}});
add('e4','Reto propio','Reto E: la condición es una unión vacía',
`Si (A−B) ∪ (B∩C) = ∅, simplifique E = {[(A∪C)ΔC] ∪ (B−C)} − [(A∩B) ∪ (C∩B)]`,
[P('Partir la condición','Una unión vacía obliga a que ambas partes sean vacías: <b>A⊂B</b> y <b>B∩C = ∅</b>, y por eso A∩C = ∅.',{como:'X∪Y = ∅ solo si X = ∅ e Y = ∅.',por:'Ningún elemento puede estar en ninguna.',crit:'Escribe las tres consecuencias.',tip:4}),
P('Sustituir','(A∪C)ΔC = (A∪C)−C = A. B−C = B y A∪B = B. (A∩B)∪(C∩B) = A. Queda <b>B−A</b>.',{por:'Cada corchete usa una consecuencia.',crit:'Sustituye apenas veas el patrón.',res:'B−A'})],
'<b>E = B−A</b>','El diagrama sombrea B fuera de A.','Parte la condición en piezas pequeñas.',{reto:true,venn:{dom:(a,b,c)=>!(a&&!b)&&!(b&&c),f:(a,b,c)=>(((a||c)!==c)||(b&&!c))&&!((a&&b)||(c&&b)),g:(a,b,c)=>b&&!a,lg:'B−A'}});

/* ---------- F ---------- */
const notF='<p class="nota">Notación: x∈U genérico, <b>p:</b> x∈A, <b>q:</b> x∈B, <b>r:</b> x∈C, <b>s:</b> x∈D. Para probar ⊂ basta ⇒; para probar = cada paso debe ser ⇔.</p>';
add('f1','PC1 24-1 · P3b','Un bloque en común',
`Demuestre {[A∪(B′−C)] ∩ [B∪C]} ⊂ A∩(B∪C)`,
[P('Traducir y reducir',tb([['[p ∨ (~q∧~r)] ∧ (q∨r)','definiciones'],['[p ∨ ~(q∨r)] ∧ (q∨r)','De Morgan'],['p ∧ (q∨r)','semiabsorción'],['x ∈ A∩(B∪C)','definiciones']])+'∎',{como:'Al escribir ~q∧~r como ~(q∨r) aparece el bloque del otro corchete.',por:'Con lógica se usan leyes conocidas.',crit:'x genérico: un ejemplo numérico no demuestra.',res:'Se cumple ⊂ (incluso la igualdad).',tip:1})],
'<b>Demostrado.</b>','Con x en B y fuera de A: ambos lados dan F.','Traduce, reduce y vuelve a conjuntos.',{pre:notF});
add('f2','PC1 25-2 · P3b','Aparece un conjunto nuevo',
`Demuestre A−B ⊂ (A−C) ∪ (C−B)`,
[P('Ver qué falta','x∈A−B significa p∧~q. En el destino aparece <b>C</b>, que no está en el origen.',{como:'Si el otro lado menciona un conjunto nuevo, separa en x∈C y x∉C.',por:'p∧~q no dice nada sobre r.',crit:'Compara las letras de ambos lados.',tip:1}),
P('Casos','Si <b>x∈C</b>: como x∉B, x∈<b>C−B</b>. Si <b>x∉C</b>: como x∈A, x∈<b>A−C</b>. En ambos casos x∈(A−C)∪(C−B). ∎',{por:'r ∨ ~r es siempre V.',crit:'Los casos deben cubrir todo.',res:'Demostrado.',err:'Escribir ⇔. La vuelta es falsa: un x de C−B puede no estar en A.',tip:3})],
'<b>Demostrado.</b>','La inclusión es estricta: un x de C−B fuera de A lo muestra.','Si aparece una letra nueva, abre casos.',{pre:notF});
add('f3','PC1 26-1 · P3a','Igualdad: dos lados a una forma común',
`Demuestre (A∩B∩C) ∪ [(A−B)−(C−B)] = [A−(B−C)] ∩ [A−(C−B)]`,
[P('Lado izquierdo','(p∧~q)∧~(r∧~q) ≡ (p∧~q)∧(~r∨q) ≡ p∧~q∧~r. Entonces el lado izquierdo es <b>p ∧ [(q∧r) ∨ (~q∧~r)]</b>.',{como:'La igualdad no sale directo: reduce cada lado.',por:'Así se ve a qué forma llegar.',crit:'Saca p como factor común.',tip:1}),
P('Lado derecho',tb([['[p∧~(q∧~r)] ∧ [p∧~(r∧~q)]','diferencia'],['p ∧ (~q∨r) ∧ (~r∨q)','De Morgan e idempotencia'],['p ∧ [(q∧r) ∨ (~q∧~r)]','distributiva']])+'Ambos lados coinciden, con ⇔ en todo. ∎',{por:'Si ambos equivalen a lo mismo, son iguales.',crit:'Verifica que cada paso sea reversible.',res:'Demostrado.',err:'Probar un solo sentido.',tip:3})],
'<b>Demostrado.</b>','Con x en A, B y C: ambos lados son V.','En una igualdad difícil, lleva los dos lados a una forma común.',{pre:notF});
add('f4','PC1 25-2 · P3a','Inclusión, no igualdad',
`Demuestre {[(A′∪B)∩(A′∪C′)]′ ∪ [C′∪B′]′} ⊂ {[(B′∪A)∩(A′∩C′)]′ ∪ (B∪D)′}`,
[P('Reducir el origen','(A′∪B)∩(A′∪C′) = A′∪(B∩C′). Su complemento da p∧(~q∨r). Además [C′∪B′]′ da r∧q.<p class="formula">Origen: [p∧(~q∨r)] ∨ (q∧r)</p>',{como:'Primero cada lado por separado.',por:'Distributiva y De Morgan.',crit:'Complementa al final.',tip:2}),
P('Reducir el destino','(~q∨p)∧(~p∧~r) ≡ ~p∧~q∧~r por semiabsorción. Su complemento es p∨q∨r.<p class="formula">Destino: p∨q∨r∨(~q∧~s) ≡ p∨q∨r∨~s</p>',{por:'(B∪D)′ es ~q∧~s.',crit:'Usa semiabsorción para quitar ~q.'}),
P('Conectar','Si se cumple p∧(~q∨r), se cumple p. Si se cumple q∧r, se cumple q. En ambos casos vale p∨q∨r∨~s. ∎',{por:'Basta que el destino se cumpla cuando se cumple el origen.',crit:'En ⊂ no hace falta que las formas sean iguales.',res:'Demostrado.',err:'Forzar que ambos lados queden idénticos.'})],
'<b>Demostrado.</b>','Un x solo en D′ está en el destino y no en el origen.','Para ⊂, muestra que cada caso del origen cae en el destino.',{pre:notF});
add('f5','PC1 25-3 · P2','Conjuntos de fracciones',
`A = {a/b : a, b∈ℕ, al menos uno es 5} · B = {a/b : b ≥ a} · C = {a/b : a+b = 2k, k∈ℤ}<br>M = {(5−2k)/5 : k = 0,1,2} · N = {5/(5+2k) : k = 0,1,2,…}<br>Demuestre <b>A∩B∩C = M∪N</b>.<p class="nota">Se toma a/b como el par escrito (numerador, denominador), sin simplificar.</p><details class="mas"><summary>¿Y si a/b fuera un número?</summary><p>Entonces la igualdad sería falsa: 2/5 está en A y en B, y también en C por escribirse 4/10. Pero no está en M, y en N exigiría k = 15/4.</p></details>`,
[P('Fijar qué es un elemento','M = {5/5, 3/5, 1/5} y N = {5/5, 5/7, 5/9, …}.',{como:'Las condiciones hablan de a y b por separado.',por:'Eso cambia si se simplifica la fracción.',crit:'En el examen, escribe este supuesto en una línea.',err:'Simplificar 5/5 a 1, o 3/9 a 1/3.'}),
P('Juntar las tres condiciones','a = 5 ∨ b = 5; b ≥ a; a+b par. Por la paridad, a y b son ambos pares o ambos impares; como uno es 5, <b>los dos son impares</b>.',{por:'Antes de abrir casos conviene combinar condiciones.',crit:'Saca todo lo que las condiciones obligan juntas.',res:'a, b impares; uno es 5; b ≥ a'}),
P('Probar A∩B∩C ⊂ M∪N','<b>Caso b = 5:</b> a ≤ 5 e impar, así que a = 5−2k con k = 0,1,2: está en M.<br><b>Caso a = 5:</b> b ≥ 5 e impar, b = 5+2k: está en N.',{por:'«a = 5 ∨ b = 5» se analiza por casos.',crit:'Los casos pueden solaparse (5/5).',err:'Olvidar b ≥ a y aceptar 7/5.'}),
P('Probar M∪N ⊂ A∩B∩C','En M: b = 5 (A); 5 ≥ 5−2k (B); a+b = 2(5−k) (C). En N: a = 5 (A); 5+2k ≥ 5 (B); a+b = 2(5+k) (C). ∎',{por:'Una igualdad necesita las dos inclusiones.',crit:'Revisa también que a, b ∈ ℕ.',res:'A∩B∩C = M∪N',err:'Terminar en el paso anterior.',tip:3})],
'<b>A∩B∩C = M∪N</b>','3/5 cumple todo y está en M; 4/5 falla en C y no está en M∪N.','Combina condiciones, parte en casos y demuestra las dos inclusiones.');
add('f6','Reto propio','Reto F: distribuir sobre Δ',
`Demuestre (AΔB)∩C = (A∩C) Δ (B∩C)`,
[P('Partir del lado más complejo',tb([['[(p∧r)∧~(q∧r)] ∨ [(q∧r)∧~(p∧r)]','definición de Δ'],['[(p∧r)∧(~q∨~r)] ∨ [(q∧r)∧(~p∨~r)]','De Morgan'],['(p∧r∧~q) ∨ (q∧r∧~p)','semiabsorción'],['r ∧ (pΔq)','distributiva']])+'Es x∈(AΔB)∩C. ∎',{como:'Es más natural reducir el lado largo que expandir el corto.',por:'Cada paso es reversible.',crit:'Factoriza r al final.',res:'Demostrado.',tip:1})],
'<b>Demostrado.</b>','Con r = F ambos lados son F.','Empieza por el lado que tiene más para reducir.',{pre:notF,reto:true});

/* ---------- G ---------- */
add('g1','PC1 25-1 · P3a','Contrarrecíproca',
`Demuestre A⊂B ⇒ B′⊂A′`,
[P('Partir del conjunto de la izquierda',tb([['Sea x∈B′','punto de partida'],['x∉B','complemento'],['x∉A','contrarrecíproca de x∈A ⇒ x∈B'],['x∈A′','complemento']])+'Por tanto B′⊂A′. ∎',{como:'Para probar X⊂Y toma x∈X y llega a x∈Y.',por:'La hipótesis A⊂B se usa como regla.',crit:'La hipótesis no se demuestra.',res:'B′⊂A′',err:'Partir de x∈A′.',tip:4})],
'<b>Demostrado.</b>','Con A={1}, B={1,2}, U={1,2,3}: B′={3}, A′={2,3}.','Empieza por el conjunto de la izquierda de lo que quieres probar.');
add('g2','PC1 25-1 · P3b','Enunciado corregido: B′ΔC′ = BΔC',
`Demuestre por elementos <b>B′ΔC′ = BΔC</b>.<p class="nota">El original dice «B′ΔC′ ⇒ BΔC», pero «⇒» une proposiciones, no conjuntos. Demostrar la igualdad cubre también la inclusión.</p>`,
[P('Traducir','p: x∈B, q: x∈C. Entonces x∈B′ΔC′ ⇔ (~p) Δ (~q).',{como:'«Por elementos»: cada operación es un conector.',por:'Se usan leyes de lógica.',crit:'x genérico.',tip:1}),
P('Desarrollar y concluir',tb([['[~p ∧ ~(~q)] ∨ [~q ∧ ~(~p)]','definición de Δ'],['(~p∧q) ∨ (~q∧p)','involución'],['(p∧~q) ∨ (q∧~p)','conmutativa'],['p Δ q, o sea x∈BΔC','definición']])+'∎',{por:'Todos los pasos son ⇔: quedan probadas las dos inclusiones.',crit:'Quita la doble negación de inmediato.',res:'B′ΔC′ = BΔC',err:'Escribir (B′ΔC′) = (BΔC)′.',tip:3})],
'<b>B′ΔC′ = BΔC</b>','Con U={1,2,3,4}, B={1,2}, C={2,3}: ambos dan {1,3}.','Usa ⇔ solo si cada paso vale en ambos sentidos.');
add('g3','PC1 25-1 · P3c','Separar en casos',
`Demuestre A∩B′⊂C ⇒ A⊂B∪C`,
[P('Tomar x∈A y abrir casos','Si <b>x∈B</b>: x∈B∪C. Si <b>x∉B</b>: x∈A∩B′, y por hipótesis x∈C. En ambos casos A⊂B∪C. ∎',{como:'La hipótesis habla de B′: separa en x∈B y x∉B.',por:'La hipótesis solo actúa en el segundo caso.',crit:'Cada caso termina en lo pedido.',res:'Demostrado.',tip:4})],
'<b>Demostrado.</b>','Si A=∅ se cumple trivialmente la inclusión.','La forma de la hipótesis te dice qué casos abrir.');
add('g4','PC1 25-1 · P3d','Reducción al absurdo',
`Demuestre A∩B=∅ ⇒ A⊂B′`,
[P('Suponer lo contrario','Sea x∈A. Si x∈B, entonces x∈A∩B = ∅, imposible. Luego x∉B, o sea <b>x∈B′</b>. ∎',{como:'Con ∅ en la hipótesis, el absurdo suele ser el camino corto.',por:'Nada pertenece al vacío.',crit:'Di qué contradicción obtuviste.',res:'A⊂B′',tip:4})],
'<b>Demostrado.</b>','Con A={1}, B={2}: A⊂B′.','∅ en la hipótesis invita al absurdo.');
add('g5','PC1 26-1 · P3b','Un ⇔ son dos demostraciones',
`Demuestre A∩B′=∅ ⇔ A⊂B`,
[P('(⇒)','Suponemos A∩B′=∅. Sea x∈A. Si x∉B, x∈A∩B′=∅, un absurdo. Luego x∈B: A⊂B.',{como:'Un ⇔ pide dos sentidos.',por:'Cada sentido usa una hipótesis distinta.',crit:'Rotula (⇒) y (⇐).',tip:3}),
P('(⇐)','Suponemos A⊂B. Si existiera x∈A∩B′, tendríamos x∈A y x∉B; pero x∈A ⇒ x∈B, un absurdo. Luego A∩B′=∅. ∎',{por:'Para probar que algo es vacío, supón un elemento.',crit:'No repitas el primer sentido con otras palabras.',res:'Demostrado.',err:'Probar un solo sentido.',tip:3})],
'<b>Demostrado.</b>','Con A={1}, B={1,2}: A∩B′=∅ y A⊂B.','Un ⇔ se cierra con dos demostraciones.');
add('g6','Reto propio','Reto G: dos hipótesis a la vez',
`Demuestre [(A∪C ⊂ B∪C) ∧ (A∩C ⊂ B∩C)] ⇒ A⊂B`,
[P('Sea x∈A','No sabemos si está en C, así que separamos. Si <b>x∈C</b>: x∈A∩C, por la segunda hipótesis x∈B∩C, así que x∈B. Si <b>x∉C</b>: x∈A∪C, por la primera x∈B∪C; como x∉C, x∈B. ∎',{como:'Cada hipótesis sirve en un caso.',por:'C parte el universo en dos.',crit:'Comprueba que usaste las dos.',res:'A⊂B',err:'Usar solo la primera: con A=C={1} y B=∅ se cumple y A⊄B.',tip:4})],
'<b>Demostrado.</b>','El contraejemplo del error típico muestra que la segunda hipótesis es necesaria.','Con dos hipótesis, busca en qué caso actúa cada una.',{reto:true});

/* ---------- H ---------- */
add('h1','PC1 25-3 · P3','Desigualdad con n',
`Demuestre, para n∈ℤ⁺: <b>((n+1)/2)ⁿ ≥ n(n−1)</b>`,
[P('MA ≥ MG con 1, 2, …, n','(n+1)/2 ≥ ⁿ√(n!). Elevando a la n: <b>((n+1)/2)ⁿ ≥ n!</b>',{como:'(n+1)/2 es el promedio de 1, 2, …, n.',por:'La media aritmética no es menor que la geométrica.',crit:'Usa n! como puente entre los dos lados.',res:'((n+1)/2)ⁿ ≥ n!'}),
P('Comparar n! con n(n−1)','Si n ≥ 2: n! = n(n−1)·(n−2)! ≥ n(n−1). Si n = 1: queda 1 ≥ 0. ∎',{por:'(n−2)! ≥ 1.',crit:'El caso n = 1 va aparte.',res:'Vale para todo n∈ℤ⁺.',err:'Olvidar n = 1, donde (n−2)! no existe.'})],
'<b>Demostrado.</b>','n = 3: 8 ≥ 6.','Busca un intermedio que sea menor que un lado y mayor que el otro.',{pre:'<p class="nota">Tu profesor podría esperar inducción, que no está en la teoría del curso. Confírmalo con él.</p>'});
add('h2','PC1 25-3 · P4','Dominio con raíces anidadas',
`Halle el dominio de <span class="formula">f(x) = <span class="rz"><span class="fr"><span><span class="rz">x²−x−2</span> − 2</span><span>2 − <span class="rz">x+4</span></span></span></span></span>`,
[P('Plantear las condiciones','<div class="tw"><table class="leyes"><thead><tr><th>Condición</th><th>Resultado</th></tr></thead><tbody><tr><td>x²−x−2 ≥ 0</td><td>x ≤ −1 o x ≥ 2</td></tr><tr><td>x+4 ≥ 0</td><td>x ≥ −4</td></tr><tr><td>2−√(x+4) ≠ 0</td><td>x ≠ 0</td></tr><tr><td>numerador ≥ 0</td><td>x ≤ −2 o x ≥ 3</td></tr><tr><td>denominador &gt; 0</td><td>x &lt; 0</td></tr></tbody></table></div>',{como:'Raíces y fracción: cada una trae su condición.',por:'Todo debe existir a la vez.',crit:'Una condición por fila.'}),
P('Combinar los signos','<b>(+)/(+):</b> numerador ≥ 0 y denominador &gt; 0 da [−4, −2].<br><b>(−)/(−):</b> numerador ≤ 0, denominador &lt; 0 y la raíz definida da [2, 3].',{por:'El cociente es ≥ 0 si los signos coinciden.',crit:'Revisa los dos casos.',res:'[−4, −2] ∪ [2, 3]',err:'En (−)/(−), olvidar x²−x−2 ≥ 0 y quedarse con (0, 3].'})],
'<b>Dom f = [−4, −2] ∪ [2, 3]</b>','x = −3 da radicando positivo; x = 1 no existe la raíz interior.','Lista condiciones, resuelve cada una e interseca.');

const tips=[
{c:'est',k:'Estrategia',t:'Busca lo que se anula o se absorbe',x:'Antes de reducir, mira si hay X∨~X, X∧~X o X∨(X∧Y). Un bloque así puede borrar la mitad del ejercicio.',ver:'a3'},
{c:'est',k:'Estrategia',t:'En conjuntos, traduce a p, q, r',x:'Toma x genérico: unión es ∨, intersección es ∧, complemento es ~ y Δ es Δ.',ver:'f1'},
{c:'err',k:'Error frecuente',t:'Negar a medias',x:'~(p∧q) ≡ ~p∨~q y ~(p→q) ≡ p∧~q. Negar una sola entrada de Δ la convierte en ↔.',ver:'a5'},
{c:'err',k:'Error frecuente',t:'Probar un solo sentido',x:'Un ⇔ o una igualdad piden ida y vuelta (o una cadena donde todo sea ⇔).',ver:'g5'},
{c:'obs',k:'Observación',t:'La hipótesis se usa, no se demuestra',x:'A⊂B, A∩B=∅ o «(…) es V» son datos. Tradúcelos y úsalos.',ver:'e1'}];
const calent=[
{q:'¿Cuándo es falso p → q?',ops:['p verdadero y q falso','p falso y q verdadero','ambos falsos'],ok:0,why:'Es el único caso en que la promesa se rompe.'},
{q:'~(p ∧ q) equivale a…',ops:['~p ∨ ~q','~p ∧ ~q','p ∨ q'],ok:0,why:'De Morgan cambia ∧ por ∨ y niega cada parte.'},
{q:'p ∨ (p ∧ q) equivale a…',ops:['p','q','p ∧ q'],ok:0,why:'Absorción.'},
{q:'A − B es lo mismo que…',ops:['A ∩ B′','A′ ∩ B','A ∪ B′'],ok:0,why:'Estar en A y no estar en B.'}];
window.AW={tipos,E,tips,calent,tb};
})();
