/* Práctica: generadores. Cada uno recibe una semilla y devuelve {enun, bloques, final, sol}. ops: la primera es la correcta. */
(function(){
'use strict';
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function mezcla(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const neg=x=>x[0]==='~'?x.slice(1):'~'+x;
const bloque=(q,pista,ops)=>({q,pista,ops});
const op=(t,tag,msg)=>({t,tag,msg});
const G={};
/* A: contradicción y tautología */
G.A=function(s){const r=rnd(s),v=mezcla(r,['p','q','r']);const a=pick(r,[v[0],'~'+v[0]]),b=pick(r,[v[1],'~'+v[1]]),c=v[2];const inv=r()<.5;
 const Q=`(${a}→${b}) ∨ (${a}∧${neg(b)})`,P=`{~[(${a}→${b}) ∨ (${b}∧${c})] ∧ (${c}∨${neg(a)})} ∧ (${a}→${b})`;
 const pedido=inv?'P → Q':'Q → P',val=inv?'V':'F';
 return{enun:`Halle el valor de <b>${pedido}</b>.<br>Q ≡ ${Q}<br>P ≡ ${P}`,bloques:[
 bloque('¿Cuánto vale Q?','Compara los dos lados del ∨: ¿qué relación tienen?',[op('V, porque un lado es la negación del otro'),op('F, porque se contradicen','Confundir ∨ con ∧','Unidos con ∧ darían F; con ∨ dan V.'),op(`Depende de ${v[0]} y ${v[1]}`,'No reconocer el complemento',`${a}∧${neg(b)} es justamente ~(${a}→${b}).`)]),
 bloque(`¿Qué es ~[(${a}→${b}) ∨ (${b}∧${c})]?`,'De Morgan primero; después mira qué término sobra.',[op(`~(${a}→${b}) ∧ ~(${b}∧${c})`),op(`~(${a}→${b}) ∨ ~(${b}∧${c})`,'De Morgan mal aplicado','Al negar un ∨ queda un ∧.'),op(`(${a}→${b}) ∧ (${b}∧${c})`,'No negar','La negación afecta a todo el corchete.')]),
 bloque('¿Cuánto vale P?','Busca una proposición y su negación dentro de la cadena de ∧.',[op(`F, porque contiene ~(${a}→${b}) y (${a}→${b})`),op('V, porque los corchetes son compatibles','No ver la contradicción','Una proposición y su negación unidas con ∧ dan F.'),op(`Depende de ${c}`,'Operar de más','Con una contradicción dentro, las demás letras no influyen.')])],
 final:{q:`Entonces ${pedido} es…`,ops:[val,val==='V'?'F':'V',`Depende de ${v[0]}`,`Depende de ${c}`]},
 sol:[`Q tiene la forma X ∨ ~X, así que Q ≡ V.`,`P contiene ~(${a}→${b}) ∧ (${a}→${b}), así que P ≡ F.`,`${pedido} ≡ ${val}.`]}};
/* B: ciclo de condicionales */
G.B=function(s){const r=rnd(s),v=mezcla(r,['p','q','r']).map(x=>r()<.35?'~'+x:x),[a,b,c]=v;const todasF=r()<.55;
 const prem=todasF?`(${neg(a)}∨${neg(b)}∨${neg(c)})`:`(${a}∨${b}∨${c})`;const res=todasF?`${neg(a)} ∧ ${neg(b)} ∧ ${neg(c)}`:`${a} ∧ ${b} ∧ ${c}`;
 const ex=mezcla(r,[`(${neg(c)}∨${a})`,`(${neg(a)}∨${b})`,`(${neg(b)}∨${c})`]).join(' ∧ ');
 return{enun:`Si <b>${prem}</b> es V, simplifique ${ex}.`,bloques:[
 bloque('¿Qué forma tienen los tres factores?','~x∨y se puede escribir como una flecha.',[op(`Un ciclo: ${c}→${a}, ${a}→${b}, ${b}→${c}`),op(`${a}→${c}, ${b}→${a}, ${c}→${b}, sin relación entre sí`,'Invertir el condicional','~x∨y es x→y, no y→x.'),op('Tres conjunciones','Confundir conectores','Cada factor es un ∨: equivale a un condicional.')]),
 bloque('¿Qué significa ese ciclo?','Supón que una letra es V y sigue las flechas.',[op('Las tres tienen el mismo valor'),op('Las tres son V','Olvidar un caso','También se cumple cuando las tres son F.'),op('Al menos una es V','Lectura incorrecta','En el ciclo, si una es F, las otras también.')]),
 bloque('¿Qué aporta la condición?','Aplica De Morgan a la condición si te ayuda.',[op(todasF?'Descarta que las tres sean V':'Descarta que las tres sean F'),op(todasF?'Descarta que las tres sean F':'Descarta que las tres sean V','Negar al revés','Revisa con qué valores la condición sería F.'),op('No aporta nada','Ignorar el dato','La condición elimina uno de los dos casos del ciclo.')])],
 final:{q:'La expresión simplificada es…',ops:[res,todasF?`${a} ∧ ${b} ∧ ${c}`:`${neg(a)} ∧ ${neg(b)} ∧ ${neg(c)}`,`${neg(a)} ∨ ${neg(b)} ∨ ${neg(c)}`,`${a} ∨ ${b} ∨ ${c}`]},
 sol:[`Los factores forman el ciclo ${c}→${a}→${b}→${c}.`,'En un ciclo las tres valen lo mismo.',`La condición deja un solo caso: ${res}.`]}};
/* D: absorción y Δ */
G.D=function(s){const r=rnd(s),[X,Y,Z]=mezcla(r,['A','B','C']);const alReves=r()<.5,T=alReves?Y:X,res=alReves?X:Y;
 return{enun:`Simplifique N = {[(${X}′−${Y}′) ∪ (${Y}′−${X}′)] ∪ [(${Y}′∪${Z}) ∩ (${X}Δ${Y})]} Δ {${T} ∩ ((D−E)′ ∪ ${T})}`,bloques:[
 bloque(`¿Qué es (${X}′−${Y}′) ∪ (${Y}′−${X}′)?`,'Es la definición de una operación, aplicada a complementos.',[op(`${X}Δ${Y}`),op(`(${X}Δ${Y})′`,'Sacar el complemento de la Δ','Negar las dos entradas no cambia la Δ.'),op(`${X}′∩${Y}′`,'Confundir Δ con ∩','La forma (M−N)∪(N−M) es una Δ.')]),
 bloque(`¿Y (${X}Δ${Y}) ∪ [(${Y}′∪${Z}) ∩ (${X}Δ${Y})]?`,'Tiene la forma M∪(N∩M).',[op(`${X}Δ${Y}`),op(`${Y}′∪${Z}`,'Absorber al revés','Sobrevive el bloque que está solo.'),op(`(${X}Δ${Y}) ∪ ${Z}`,'Absorción incompleta','Todo el corchete está contenido en la Δ.')]),
 bloque(`¿Y ${T} ∩ ((D−E)′ ∪ ${T})?`,'Forma M∩(N∪M).',[op(T),op('(D−E)′','Absorber al revés','Sobrevive M.'),op(`${T} ∩ (D−E)′`,'Distribuir sin absorber',`(N∪M)∩M es M.`)])],
 final:{q:'Entonces N es…',ops:[res,T,`${X}∪${Y}`,`${X}∩${Y}`]},
 sol:[`Primera llave: ${X}Δ${Y} (absorción).`,`Segunda llave: ${T}.`,`(${X}Δ${Y})Δ${T} = ${res}.`]}};
/* E: condición mezclada */
G.E=function(s){const r=rnd(s),[X,Y,Z]=mezcla(r,['A','B','C']);const res=`${Z} − (${X}∩${Y})`;
 return{enun:`Si (${X}∩${Y}) ∩ [(${X}′∪${Z})′ ∩ (${Z}′∪${Y})] = ∅, simplifique [(${X}−${Y}′)∪${Z}] − {[${X}−(${Y}−${Z})] ∩ [${X}−(${Z}−${Y})]}`,bloques:[
 bloque('¿Qué dice la condición?','Primero (X′∪Z)′, luego absorción.',[op(`${X}∩${Y} ⊂ ${Z}`),op(`${X}∩${Y} = ∅`,'Ignorar una parte de la condición',`Falta considerar ${Z}′.`),op(`${Z} ⊂ ${X}∩${Y}`,'Invertir la inclusión','M∩Z′=∅ significa M⊂Z.')]),
 bloque(`¿Cuánto es (${X}−${Y}′)∪${Z}?`,'Convierte la diferencia en intersección.',[op(Z),op(`${X}∪${Z}`,'Diferencia mal desarrollada',`${X}−${Y}′ es ${X}∩${Y}.`),op(`${X}∩${Y}`,'Usar mal la condición','Si M⊂Z, entonces M∪Z = Z.')]),
 bloque('¿Qué es la llave?','M−(N−P) = M∩(N′∪P).',[op(`${X}∩(${Y}′∪${Z})∩(${Z}′∪${Y})`),op(`${X}∩(${Y}∪${Z}′)∩(${Z}∪${Y}′)′`,'De Morgan mal aplicado','Revisa el complemento de cada diferencia.'),op(`${X}−(${Y}∪${Z})`,'Simplificar antes de tiempo','Las dos diferencias no se juntan así.')])],
 final:{q:'El resultado es…',ops:[res,Z,`${Z} − ${X}`,`(${X}∩${Y}) − ${Z}`]},
 sol:[`Condición: ${X}∩${Y} ⊂ ${Z}.`,`Primer corchete: ${Z}.`,`Al restar la llave queda ${Z}∩(${X}′∪${Y}′) = ${res}.`]}};
/* H: dominio */
const HP=[];for(let m=-2;m<=3;m++)for(const [u,v,k] of [[2.5,1.5,2],[5,4,3],[5,3,4]])for(let c=2;c<=4;c++){const d=c*c-Math.round(c*c);for(let dd=1;dd<=14;dd++){const z=c*c-dd;if(!Number.isInteger(m-u)||!Number.isInteger(m-v))continue;if(z>m-v&&z<m+v&&-dd<=m-u)HP.push({m,u,v,k,c,d:dd,z})}}
const num=x=>x<0?'−'+(-x):String(x);
const lin=(x)=>x<0?'x−'+(-x):x>0?'x+'+x:'x';
const poli=(m,v)=>{const b=-2*m,c=m*m-v*v;let t='x²';if(b)t+=(b>0?'+':'−')+(Math.abs(b)===1?'':Math.abs(b))+'x';if(c)t+=(c>0?'+':'−')+Math.abs(c);return t};
G.H=function(s){const r=rnd(s),p=pick(r,HP),{m,u,v,k,c,d,z}=p;const P=poli(m,v);
 const I=(a,b)=>`[${num(a)}, ${num(b)}]`,res=`${I(-d,m-u)} ∪ ${I(m+v,m+u)}`;
 return{p,enun:`Halle el dominio de <span class="formula">f(x) = <span class="rz"><span class="fr"><span><span class="rz">${P}</span> − ${k}</span><span>${c} − <span class="rz">${lin(d)}</span></span></span></span></span>`,bloques:[
 bloque('¿Qué condiciones hay que plantear?','Una por cada raíz, una por el denominador y una por el radicando grande.',[op(`${P} ≥ 0, ${lin(d)} ≥ 0, denominador ≠ 0 y cociente ≥ 0`),op(`${P} ≥ 0 y ${lin(d)} ≥ 0`,'Olvidar condiciones','Falta el denominador y la raíz grande.'),op('Numerador ≥ 0 y denominador > 0 solamente','Olvidar el caso negativo','Dos negativos también dan cociente positivo.')]),
 bloque('¿Cuándo el numerador es ≥ 0?','Pasa el número al otro lado y eleva al cuadrado.',[op(`x ≤ ${num(m-u)} o x ≥ ${num(m+u)}`),op(`x ≤ ${num(m-v)} o x ≥ ${num(m+v)}`,'Usar solo la raíz',`Eso es donde existe la raíz; falta que sea ≥ ${k}.`),op(`${num(m-u)} ≤ x ≤ ${num(m+u)}`,'Invertir la desigualdad','Ese es el intervalo donde el numerador es ≤ 0.')]),
 bloque('¿Cuándo el denominador es > 0?','Aísla la raíz.',[op(`x < ${num(z)}`),op(`x > ${num(z)}`,'Invertir la desigualdad',`${c} > √(${lin(d)}) deja x menor.`),op(`x ≠ ${num(z)}`,'Confundir ≠ con signo','Eso solo evita dividir entre cero.')])],
 final:{q:'El dominio es…',ops:[res,I(-d,m-u),`${I(-d,m-u)} ∪ (${num(z)}, ${num(m+u)}]`,`(−∞, ${num(m-u)}] ∪ [${num(m+u)}, ∞)`]},
 sol:[`Numerador ≥ 0: x ≤ ${num(m-u)} o x ≥ ${num(m+u)}. Denominador > 0: x < ${num(z)}.`,`Caso (+)/(+): ${I(-d,m-u)}.`,`Caso (−)/(−), con la raíz interior definida: ${I(m+v,m+u)}.`,`Dominio: ${res}.`]}};
G.H.pool=HP;
/* C, F, G: ejercicio fijo */
const fijo=(o)=>{const f=()=>o;f.fijo=true;return f};
G.C=fijo({enun:'p: «hoy llueve», q: «hay clase». Simbolice, simplifique y niegue: «(~p → (p∧q)) es necesario y suficiente para (~q → (q∨p))».',bloques:[
 bloque('¿Qué conector indica «necesario y suficiente»?','Vale en los dos sentidos.',[op('↔'),op('→','Quedarse con un sentido','Son los dos sentidos a la vez.'),op('∧','Confundir conectores','«∧» solo une con «y».')]),
 bloque('¿A qué equivale ~p → (p∧q)?','Quita la flecha y usa absorción.',[op('p'),op('~p','Signo del condicional','a→b es ~a∨b: la negación de ~p es p.'),op('p∧q','Olvidar el antecedente','Queda p∨(p∧q).')]),
 bloque('¿Y p ↔ (p∨q)?','Escribe las dos flechas.',[op('p∨~q'),op('p∨q','Tomar un solo lado','Falta la flecha de regreso.'),op('V','Suponer que coinciden','Con p=F y q=V los lados difieren.')])],
 final:{q:'La negación es…',ops:['~p∧q','~p∨q','p∧~q','~p∧~q']},sol:['Primer lado: p. Segundo lado: p∨q.','p↔(p∨q) ≡ p∨~q.','Negación: ~p∧q.']});
G.F=fijo({enun:'Demuestre A−B ⊂ (A−C) ∪ (C−B). Decide cada movimiento.',bloques:[
 bloque('¿Cómo empiezas?','Se parte del conjunto de la izquierda.',[op('Sea x∈A−B: x∈A y x∉B'),op('Sea x∈(A−C)∪(C−B)','Partir del destino','Para probar ⊂ se parte de la izquierda.'),op('Tomo A={1,2}, B={2}','Probar con un ejemplo','Un ejemplo no demuestra.')]),
 bloque('C no aparece en el origen. ¿Qué haces?','Todo x está o no está en C.',[op('Abro los casos x∈C y x∉C'),op('Supongo x∈C','Olvidar un caso','Hay que cubrir también x∉C.'),op('Elimino C','Cambiar el enunciado','El destino depende de C.')]),
 bloque('Si x∈C, ¿dónde queda x?','Recuerda que x∉B.',[op('En C−B'),op('En A−C','Contradecir el caso','En este caso x sí está en C.'),op('En B∩C','Contradecir la hipótesis','x∉B.')])],
 final:{q:'La conclusión correcta es…',ops:['A−B ⊂ (A−C)∪(C−B)','A−B = (A−C)∪(C−B)','(A−C)∪(C−B) ⊂ A−B','A ⊂ C']},sol:['Sea x∈A−B.','Si x∈C: x∈C−B. Si x∉C: x∈A−C.','Por tanto A−B ⊂ (A−C)∪(C−B).']});
G.G=fijo({enun:'Demuestre A∩B′⊂C ⇒ A⊂B∪C. Decide cada movimiento.',bloques:[
 bloque('¿Qué supones y desde dónde partes?','La hipótesis es un dato.',[op('Uso A∩B′⊂C y tomo x∈A'),op('Tomo x∈B∪C','Partir del destino','Se parte del conjunto de la izquierda de ⊂.'),op('Primero demuestro A∩B′⊂C','Demostrar la hipótesis','La hipótesis se usa.')]),
 bloque('¿Qué casos conviene abrir?','Mira qué aparece en la hipótesis.',[op('x∈B y x∉B'),op('x∈A y x∉A','Repetir lo ya sabido','Ya sabemos que x∈A.'),op('Ninguno','No separar','La hipótesis necesita saber si x está en B′.')]),
 bloque('Si x∉B, ¿qué obtienes?','Junta lo que sabes de x.',[op('x∈A∩B′, y por hipótesis x∈C'),op('x∈∅','Usar otra hipótesis','No se dijo que A∩B′ sea vacío.'),op('x∈B, contradicción','Negar el caso','Estamos en x∉B.')])],
 final:{q:'En ambos casos se concluye…',ops:['x∈B∪C','x∈B∩C','x∈C siempre','x∈A−B']},sol:['Sea x∈A.','Si x∈B, x∈B∪C.','Si x∉B, x∈A∩B′ ⊂ C.','Luego A⊂B∪C.']});
window.AW.G=G;window.AW.rnd=rnd;window.AW.mezcla=mezcla;
})();
