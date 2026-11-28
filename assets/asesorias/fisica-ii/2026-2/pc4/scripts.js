/*
  Asesoría web interactiva — PLANTILLA BASE (contenido de ejemplo genérico).
  Sin variables globales: todo vive en esta función.
  Tres zonas:
    ZONA 1 · CONTENIDO DEL CURSO (cambia en cada asesoría): constantes SLUG/EVAL y bloque DATOS.
    ZONA 2 · PRÁCTICA DEL CURSO (cambia en cada asesoría): generadores y plantillas de ejercicios parecidos.
    ZONA 3 · MOTOR (no se toca salvo mejora general): utilidades, rutas, páginas, práctica, impresión.
  Cómo adaptarla: README.md.

  Carpeta final en SIGA: assets/asesorias/<slug>/<periodo>/<evaluacion>/  (minúsculas, sin tildes).
  Se entrega solo index.html, scripts.js, estilos.css (+ imagenes/ si hay); las librerías viven en assets/libs de SIGA.
*/
(function(){
'use strict';
/* >>>>>>>>>> ZONA 1 · CONTENIDO DEL CURSO (cambia en cada asesoría) <<<<<<<<<< */
const T=String.raw;
const SLUG='fisica-ii';
const EVAL='pc4';
const PERIODO='2026-2';
const PREFIJO='siga_aw_'+SLUG+'_'+EVAL+'_'+PERIODO+'_';   // única zona de localStorage que se lee o escribe
const RUTA_LIB='../../../../libs/';   // librerías compartidas de SIGA (assets/libs/)
const USE_HASH=true;                            // poner en false si SIGA maneja su propia URL
const TEST=(typeof window!=='undefined'&&window.__AW_TEST__)||null;

const DATOS = {};
DATOS.curso = {nombre:'Física II', titulo:'Inducción y circuitos', codigo:'FB401', evaluacion:'PC4', ciclo:'2026-2', etiqueta:'PC4 · 26-2', slug:'fisica-ii', fecha:'',
 variantes:'qt-contorno tema-contorno tj-contorno rw-contorno', rotulo:'Tipo', art:'el', letras:true, empezar:'el Tipo A', titGrid:'Los 9 tipos de problema de la PC4',
 pills:['PC4 · 26-2','9 tipos de problema','5 pruebas · 20-2 a 26-1']};
/* familias de Inicio: índice del primer tipo de cada grupo */
DATOS.familias = {0:'Fuerzas magnéticas', 3:'Inducción', 5:'Inductancia y circuitos', 8:'Conceptuales'};

DATOS.herramientas = [
 {id:1, nombre:'Fuerza magnética sobre un conductor', usa:[1,3,5],
  formula:T`\vec F=I\,\vec L\times\vec B\qquad F=I\,L\,B\,\sin\theta`,
  puntos:[T`$\vec L$ apunta en el sentido de la corriente y $\theta$ es el ángulo entre $\vec L$ y $\vec B$.`, T`Si $\vec L\parallel\vec B$, la fuerza es cero.`, T`El sentido sale de la regla de la mano derecha: de $\vec L$ hacia $\vec B$.`]},
 {id:2, nombre:'Efecto Hall', usa:[2],
  formula:T`V_H=\dfrac{I\,B}{n\,e\,t}\ \Rightarrow\ B=\dfrac{V_H\,n\,e\,t}{I}`,
  puntos:[T`$t$ es el espesor de la barra, medido a lo largo de $\vec B$.`, T`El ancho de la barra se cancela.`]},
 {id:3, nombre:'Carga en un campo magnético', usa:[3],
  formula:T`F=q\,v\,B\qquad r=\dfrac{m\,v}{q\,B}\qquad qV=\tfrac12 m v^2`,
  puntos:[T`Si $\vec v\perp\vec B$, la fuerza magnética es la fuerza centrípeta.`, T`Selector de velocidades: $qE=qvB$, así que $E=vB$.`]},
 {id:4, nombre:'Ley de Faraday y ley de Lenz', usa:[4,5],
  formula:T`\varepsilon=-\dfrac{d\Phi_B}{dt}\qquad \varepsilon_{mov}=B\,L\,v`,
  puntos:[T`Solo hay fem si el flujo cambia: por $B$, por el área o por el ángulo.`, T`Lenz: la corriente inducida se opone al cambio de flujo que la causa.`]},
 {id:5, nombre:'Inductancia propia y mutua', usa:[6],
  formula:T`L=\dfrac{N\,\Phi}{I}=\dfrac{\mu_0N^2A}{\ell}\qquad M=\dfrac{N_2\Phi_{21}}{I_1}\qquad \varepsilon_2=M\dfrac{dI_1}{dt}`,
  puntos:[T`Fíjate si el flujo dado es por vuelta o total: si es por vuelta, multiplica por $N$.`, T`Con $\mu_0=4\pi\times10^{-7}\ \text{T}\cdot\text{m/A}$.`]},
 {id:6, nombre:'Circuito LC y RLC sin fuente', usa:[7],
  formula:T`L\,q''+R\,q'+\dfrac{q}{C}=0\qquad \omega_0=\dfrac{1}{\sqrt{LC}}\qquad \alpha=\dfrac{R}{2L}`,
  puntos:[T`Subamortiguado si $R<2\sqrt{L/C}$; crítico si son iguales; sobreamortiguado si $R>2\sqrt{L/C}$.`, T`Subamortiguado: $\omega'=\sqrt{\omega_0^2-\alpha^2}$.`]},
 {id:7, nombre:'RLC en serie con fuente (CA)', usa:[8],
  formula:T`X=X_L-X_C,\ X_L=\omega L,\ X_C=\dfrac{1}{\omega C},\ Z=\sqrt{R^2+X^2},\ \tan\varphi=\dfrac{X}{R}`,
  puntos:[T`Sigue el orden: $\omega$, $X_L$, $X_C$, $X$, $Z$, $\varphi$.`, T`$I_{rms}=I_{m\acute{a}x}/\sqrt2$; un amperímetro de CA marca el valor eficaz.`]}
];

DATOS.ejercicios = [];

/* ============================== TIPO A · Fuerza en un lazo del cubo ============================== */
DATOS.ejercicios.push({
 id:1, puntos:0, origen:'20-2', herramientas:[1], figuraEnunciado:true,
 pistasFigura:['Ubica los ejes $x$, $y$, $z$ y la dirección de $\\vec B$.','Para cada segmento, mira si es paralelo a $\\vec B$.','Fíjate en qué segmentos son diagonales de una cara.'],
 titulo:'Fuerza magnética sobre un lazo cerrado',
 tema:'Fuerza sobre cada segmento de un lazo con corriente en un campo uniforme',
 enunciado:T`El cubo mide $40{,}0\ \text{cm}$ de lado. Cuatro segmentos de alambre ($ab$, $bc$, $cd$ y $da$) forman un lazo cerrado que conduce $I=5{,}0\ \text{A}$ en el sentido mostrado. Hay un campo $B=0{,}020\ \text{T}$ en la dirección $+y$. Determina (i) la fuerza magnética sobre cada segmento y (ii) la fuerza resultante sobre el lazo.`,
 reconocer:T`Hay un conductor con corriente en un campo uniforme y piden fuerzas por segmento: se aplica $\vec F=I\,\vec L\times\vec B$ a cada tramo, con $\vec L$ del punto inicial al final de ese tramo.`,
 pasos:[
  {t:'Escribir cada segmento como vector',
   que:T`Con el origen en el vértice trasero inferior, $L=0{,}40\ \text{m}$: $a=(L,L,0)$, $b=(L,0,0)$, $c=(L,0,L)$, $d=(0,L,L)$. Los vectores de cada tramo, en el sentido de la corriente, son $\vec L_{ab}=(0,-L,0)$, $\vec L_{bc}=(0,0,L)$, $\vec L_{cd}=(-L,L,0)$ y $\vec L_{da}=(L,0,-L)$.`,
   extra:T`<b>Plan:</b> vectores de cada segmento, fuerza en $ab$ y $bc$, fuerza en $cd$ y $da$, y la suma.`,
   por:T`La fuerza depende de la dirección de cada tramo respecto de $\vec B$, así que primero hay que tenerlos como vectores.`,
   crit:T`Cada vector va del punto inicial al final y sigue el sentido de la flecha de la corriente.`,
   err:T`Escribir el vector al revés (de $b$ a $a$): la fuerza cambia de sentido.`},
  {t:'Fuerza en ab y en bc',
   que:T`$\vec B=B\,\hat\jmath$. En $ab$, $\vec L_{ab}\parallel\vec B$, así que $\vec F_{ab}=\vec 0$. En $bc$: $\vec F_{bc}=I\,L\,B\,(\hat k\times\hat\jmath)=-I L B\,\hat\imath=-0{,}040\,\hat\imath\ \text{N}$.`,
   por:T`El producto vectorial de dos vectores paralelos es cero, y $\hat k\times\hat\jmath=-\hat\imath$.`,
   crit:T`Con $I\,L\,B=(5{,}0)(0{,}40)(0{,}020)=0{,}040\ \text{N}$ como unidad de fuerza del problema.`,
   err:T`Decir que $ab$ tiene la fuerza máxima por ser vertical: justo por ser paralelo a $\vec B$ su fuerza es cero.`},
  {t:'Fuerza en cd y en da',
   que:T`$cd$: $\vec L_{cd}=(-L,L,0)$; solo cuenta la componente perpendicular a $\vec B$, $-L\hat\imath$. $\vec F_{cd}=I B\,(-L)(\hat\imath\times\hat\jmath)=-0{,}040\,\hat k\ \text{N}$. $da$: $\vec L_{da}=(L,0,-L)$, $\vec F_{da}=I B\,[L(\hat\imath\times\hat\jmath)-L(\hat k\times\hat\jmath)]=0{,}040\,(\hat k+\hat\imath)\ \text{N}$.`,
   por:T`En un segmento diagonal, la parte paralela a $\vec B$ no aporta; solo la perpendicular.`,
   crit:T`Reparte el vector en componentes y multiplica solo las que no son paralelas a $\vec B$.`,
   err:T`Usar $I\,L_{diag}\,B$ con la longitud de la diagonal $(0{,}566\ \text{m})$ sin proyectar: la magnitud sale mal.`},
  {t:'Sumar las cuatro fuerzas',
   que:T`$\vec F=\vec F_{ab}+\vec F_{bc}+\vec F_{cd}+\vec F_{da}=0+(-0{,}040\,\hat\imath)+(-0{,}040\,\hat k)+0{,}040(\hat\imath+\hat k)=\vec 0$.`,
   por:T`Con campo uniforme, la fuerza sobre un lazo cerrado es $I\,(\oint d\vec L)\times\vec B$ y $\oint d\vec L=\vec 0$.`,
   crit:T`Si el lazo es cerrado y $\vec B$ es uniforme, la resultante debe ser cero: úsalo como comprobación.`}
 ],
 resultado:T`$\vec F_{ab}=0,\ \vec F_{bc}=-0{,}040\,\hat\imath\ \text{N},\ \vec F_{cd}=-0{,}040\,\hat k\ \text{N},\ \vec F_{da}=0{,}040(\hat\imath+\hat k)\ \text{N}$ y $\vec F_{lazo}=\vec 0$`,
 comprobacion:T`La suma de las cuatro fuerzas es cero, como exige un lazo cerrado en campo uniforme. Además $|\vec F_{da}|=0{,}040\sqrt2=0{,}0566\ \text{N}$ porque $da$ es perpendicular a $\vec B$ y se usa su longitud completa, $\sqrt2\,L$.`,
 llevarte:[T`Escribe cada segmento como vector, del inicio al final.`, T`Si un tramo es paralelo a $\vec B$, su fuerza es cero; en una diagonal solo cuenta la parte perpendicular.`, T`En un lazo cerrado con campo uniforme la resultante es cero.`],
 figura:{alt:'Cubo con el lazo abcd, la corriente en cada tramo y el campo B hacia +y.', nota:T`Lazo $abcd$ en el cubo; $\vec B$ apunta hacia $+y$.`,
  svg:'<svg viewBox="0 20 470 340" role="img" aria-label="Cubo con el lazo abcd, la corriente en cada tramo y el campo B hacia +y"><defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="context-stroke"/></marker></defs><g fill="none" stroke="currentColor" stroke-width="1.4" opacity=".75"><path d="M170 235L104 285" stroke-dasharray="5 5" opacity=".55"/><path d="M170 235L170 121" stroke-dasharray="5 5" opacity=".55"/><path d="M170 235L284 259" stroke-dasharray="5 5" opacity=".55"/><path d="M104 285L104 171"/><path d="M104 285L218 309"/><path d="M170 121L104 171"/><path d="M170 121L284 145"/><path d="M104 171L218 195"/><path d="M284 259L218 309"/><path d="M284 259L284 145"/><path d="M218 309L218 195"/><path d="M284 145L218 195"/></g><g fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6" marker-end="url(#fa)"><path d="M170 235L324 267" /><path d="M170 235L170 81"/><path d="M170 235L81 303"/></g><g fill="none" stroke-width="3.4" stroke-linecap="round" marker-end="url(#fa)"><path d="M284 149L284 253" stroke="#FF3DCB"/><path d="M281 261L223 306" stroke="#0B5FD8"/><path d="M215 306L108 176" stroke="#00A87E"/><path d="M108 171L278 146" stroke="#F26B00"/></g><g font-size="15" fill="currentColor" font-family="sans-serif"><text x="330" y="271">x</text><text x="166" y="73">y</text><text x="65" y="315">z</text><text x="290" y="139">a</text><text x="292" y="271">b</text><text x="214" y="327">c</text><text x="88" y="167">d</text></g><g><path d="M430 170V95" stroke="#0E2236" stroke-width="3" marker-end="url(#fa)"/><text x="440" y="120" font-size="17" font-weight="700">B</text></g></svg>'}
});

/* ============================== TIPO B · Efecto Hall ============================== */
DATOS.ejercicios.push({
 id:2, puntos:0, origen:'20-2', herramientas:[2], figuraEnunciado:false,
 titulo:'Efecto Hall: medir un campo magnético',
 tema:'Voltaje Hall y campo magnético a partir de n, I y el espesor',
 enunciado:T`Una barra de cobre de $0{,}50\ \text{cm}$ de espesor se coloca en dirección este-oeste. Una corriente de $8{,}0\ \text{A}$ produce un voltaje Hall de $5{,}1\times10^{-12}\ \text{V}$. ¿Cuál es el campo magnético terrestre? ($n=8{,}48\times10^{28}\ \text{electrones/m}^3$; la barra se gira hasta que su plano es perpendicular a $\vec B$.)`,
 reconocer:T`Si el problema menciona «voltaje Hall» y da $n$, $I$ y un espesor, la fórmula es $V_H=\dfrac{I\,B}{n\,e\,t}$. Fíjate en que el ancho de la barra no aparece.`,
 pasos:[
  {t:'Identificar qué longitud es la t del voltaje Hall',
   que:T`El «espesor» de $0{,}50\ \text{cm}$ es la dimensión de la barra paralela a $\vec B$, porque el plano de la barra es perpendicular a $\vec B$.`,
   extra:T`<b>Plan:</b> identificar $t$, despejar $B$ y calcular con las unidades convertidas.`,
   por:T`Los portadores se desvían dentro del plano de la barra y se acumulan en sus bordes; el voltaje depende de cuántos portadores hay por unidad de espesor.`,
   crit:T`La longitud que entra es la que está en la dirección de $\vec B$.`,
   err:T`Buscar el ancho de la barra: no hace falta y el enunciado no lo da.`},
  {t:'Plantear el equilibrio y despejar B',
   que:T`En equilibrio, la fuerza eléctrica iguala a la magnética: $eE_H=e\,v_d\,B$, con $V_H=E_H\,w$ y $v_d=\dfrac{I}{n\,e\,w\,t}$. El ancho $w$ se cancela y queda $V_H=\dfrac{I\,B}{n\,e\,t}$, es decir, $B=\dfrac{V_H\,n\,e\,t}{I}$.`,
   por:T`Así se ve que el ancho no importa y que $B$ se mide solo con $V_H$.`,
   crit:T`Despeja $B$ antes de reemplazar números.`,
   err:T`Despejar mal y dejar $t$ o $I$ en el lugar equivocado.`},
  {t:'Convertir unidades y calcular',
   que:T`$t=0{,}50\ \text{cm}=5{,}0\times10^{-3}\ \text{m}$ y $e=1{,}602\times10^{-19}\ \text{C}$: $B=\dfrac{(5{,}1\times10^{-12})(8{,}48\times10^{28})(1{,}602\times10^{-19})(5{,}0\times10^{-3})}{8{,}0}$.`,
   por:T`Todas las magnitudes deben estar en el SI para que $B$ salga en teslas.`,
   crit:T`Convierte cm a m antes de reemplazar.`,
   err:T`Usar $t=0{,}50$ sin convertir: sale 100 veces mayor $(4{,}3\ \text{mT})$, que ya no se parece al campo terrestre.`}
 ],
 resultado:T`$B\approx4{,}33\times10^{-5}\ \text{T}=\boxed{43\ \mu\text{T}}$`,
 comprobacion:T`Al sustituir $B$ en $V_H=\dfrac{I\,B}{n\,e\,t}$ se recupera $5{,}1\ \text{pV}$. Además, el campo terrestre mide entre $25$ y $65\ \mu\text{T}$, así que $43\ \mu\text{T}$ es razonable.`,
 llevarte:[T`En Hall, el espesor es la dimensión a lo largo de $\vec B$.`, T`Despeja $B$ primero y convierte cm a m antes de reemplazar.`],
 figura:null
});

/* ============================== TIPO C · Cargas y corrientes en un campo magnético ============================== */
DATOS.ejercicios.push({
 id:3, puntos:0, origen:'23-2', herramientas:[1,3], figuraEnunciado:false,
 titulo:'Cargas y corrientes en un campo magnético',
 tema:'Fuerza magnética sobre cargas y conductores: equilibrio, radio y selector de velocidades',
 enunciado:T`<b>C1.</b> Un conductor horizontal de $0{,}040\ \text{kg/m}$ está suspendido por dos alambres flexibles en un campo $B=3{,}6\ \text{T}$ hacia dentro de la página. ¿Qué corriente anula la tensión de los alambres y en qué sentido?<br><b>C2.</b> Un ion de una sola carga positiva y masa $3{,}20\times10^{-26}\ \text{kg}$, acelerado por $833\ \text{V}$, entra perpendicular a $B=0{,}920\ \text{T}$. Halla el radio de su trayectoria.<br><b>C3.</b> Con $B=1{,}00\times10^{-2}\ \text{T}$, ¿qué campo eléctrico deja pasar sin desviarse a electrones de $10{,}0\ \text{keV}$?<br><b>C4.</b> Un protón de $10^7\ \text{m/s}$ entra con $\theta=60^\circ$ (medido desde la normal a la frontera) en una región con $B=0{,}8\ \text{T}$ hacia dentro. Halla el ángulo $\varphi$ de salida y la distancia $d$ entre entrada y salida.`,
 reconocer:T`Los cuatro ejercicios usan $\vec F=q\,\vec v\times\vec B$ o $\vec F=I\,\vec L\times\vec B$. Primero decide qué fuerza equilibra a cuál: el peso, la fuerza centrípeta o la fuerza eléctrica.`,
 pasos:[
  {t:'C1 · Plantear el equilibrio del conductor',
   que:T`Con tensión nula solo quedan el peso y la fuerza magnética: $I\,L\,B=\lambda\,L\,g$.`,
   extra:T`<b>Plan:</b> C1 equilibrio, C2 energía y radio, C3 selector, C4 arco y simetría.`,
   por:T`La fuerza magnética debe apuntar hacia arriba para sostener al conductor.`,
   crit:T`Si no hay tensión, la fuerza magnética sostiene el peso.`},
  {t:'C1 · Despejar la corriente',
   que:T`La longitud $L$ se cancela: $I=\dfrac{\lambda g}{B}=\dfrac{(0{,}040)(9{,}8)}{3{,}6}=0{,}109\ \text{A}$.`,
   por:T`El enunciado no da $L$ porque no hace falta.`,
   crit:T`Usa $g=9{,}8\ \text{m/s}^2$ (con $9{,}81$ el resultado no cambia).`,
   err:T`Pedir la longitud del conductor: se cancela.`},
  {t:'C1 · Hallar el sentido de la corriente',
   que:T`Con $\vec B$ hacia dentro y la fuerza hacia arriba, la regla de la mano derecha en $\vec F=I\,\vec L\times\vec B$ da una corriente <b>hacia la derecha</b>.`,
   por:T`El sentido sale del producto vectorial, no de memoria.`,
   crit:T`Compruébalo con un dibujo: el sentido contrario daría una fuerza hacia abajo, que sumaría al peso.`},
  {t:'C2 · Velocidad por conservación de la energía',
   que:T`$qV=\tfrac12 m v^2$, así que $v=\sqrt{\dfrac{2qV}{m}}=9{,}13\times10^4\ \text{m/s}$.`,
   por:T`El potencial acelerador se convierte en energía cinética.`,
   crit:T`Incluye la carga $q$ al calcular $v$.`,
   err:T`Olvidar la carga $q$ al calcular $v$.`},
  {t:'C2 · Igualar la fuerza magnética a la centrípeta',
   que:T`$q\,v\,B=\dfrac{m v^2}{r}$, entonces $r=\dfrac{m v}{q B}$.`,
   por:T`La trayectoria es circular porque $\vec v\perp\vec B$ y la fuerza magnética no hace trabajo.`,
   crit:T`La fuerza magnética es la centrípeta.`},
  {t:'C2 · Calcular el radio',
   que:T`$r=\dfrac{(3{,}20\times10^{-26})(9{,}13\times10^4)}{(1{,}602\times10^{-19})(0{,}920)}=0{,}0198\ \text{m}=1{,}98\ \text{cm}$. Forma compacta: $r=\dfrac{\sqrt{2mV/q}}{B}$.`,
   por:T`Como $v\ll c$, el tratamiento no relativista es válido.`,
   crit:T`Convierte el radio a cm al final.`,
   err:T`Dejar el radio en metros sin convertir al pasar a cm.`},
  {t:'C3 · Condición de no desviación',
   que:T`Sin desviación las fuerzas son iguales: $qE=qvB$, es decir, $E=vB$.`,
   por:T`La carga $q$ se cancela; por eso el selector sirve para cualquier partícula.`,
   crit:T`Compara fuerza eléctrica con fuerza magnética.`},
  {t:'C3 · Velocidad del electrón',
   que:T`$K=10{,}0\ \text{keV}=1{,}602\times10^{-15}\ \text{J}$ y $v=\sqrt{\dfrac{2K}{m_e}}=5{,}93\times10^{7}\ \text{m/s}$.`,
   por:T`La energía cinética da la velocidad.`,
   crit:T`Pasa los keV a joules.`,
   err:T`Dejar los keV sin pasarlos a joules (cada keV son $1{,}602\times10^{-16}\ \text{J}$).`},
  {t:'C3 · Campo eléctrico',
   que:T`$E=vB=(5{,}93\times10^{7})(1{,}00\times10^{-2})=5{,}93\times10^{5}\ \text{V/m}$.`,
   por:T`Con el tratamiento relativista saldría $5{,}85\times10^{5}\ \text{V/m}$ ($-1{,}4\,\%$); se usa el no relativista, que es el nivel del curso.`,
   crit:T`Escribe el resultado con tres cifras significativas.`},
  {t:'C4 · Radio de la trayectoria',
   que:T`$r=\dfrac{m v}{q B}=\dfrac{(1{,}673\times10^{-27})(10^7)}{(1{,}602\times10^{-19})(0{,}8)}=0{,}1305\ \text{m}$.`,
   por:T`Dentro del campo la trayectoria es un arco de circunferencia.`,
   crit:T`El radio no depende del ángulo de entrada, solo de la rapidez y del campo.`},
  {t:'C4 · Ángulo de salida por simetría',
   que:T`Dentro del campo la rapidez no cambia y el arco es simétrico respecto de la cuerda sobre la frontera: sale con el mismo ángulo, $\varphi=\theta=60^\circ$ (respecto de la normal).`,
   por:T`Una circunferencia cortada por una recta es simétrica respecto de la perpendicular a esa cuerda.`,
   crit:T`Fíjate en la simetría de la circunferencia; no hace falta calcular nada más.`},
  {t:'C4 · Distancia entre entrada y salida',
   que:T`La distancia es la cuerda sobre la frontera: $d=2r\cos\theta=2(0{,}1305)(0{,}5)=0{,}130\ \text{m}$.`,
   por:T`Con $\theta=0^\circ$ (entrada perpendicular) da $d=2r$, la semicircunferencia completa; con $\theta=90^\circ$ (tangente) da $d=0$.`,
   crit:T`Verifica con los casos límite.`,
   err:T`Usar $2r\sin\theta$: esa fórmula corresponde a medir $\theta$ desde la frontera y no desde la normal.`}
 ],
 resultado:T`C1: $I=0{,}109\ \text{A}$ hacia la derecha · C2: $r=1{,}98\ \text{cm}$ · C3: $E=5{,}93\times10^5\ \text{V/m}$ · C4: $\varphi=60^\circ$, $d=0{,}130\ \text{m}$`,
 comprobacion:T`C4 se comprobó integrando la trayectoria numéricamente: sale con $60{,}0^\circ$ y $d=0{,}1305\ \text{m}$. En C2, $v\ll c$. En C1, el sentido contrario sumaría fuerza al peso.`,
 llevarte:[T`Identifica qué fuerza equilibra a cuál: peso, centrípeta o eléctrica.`, T`Si hay una aceleración por potencial, usa energía primero y radio después.`, T`Convierte keV, cm y pF antes de reemplazar.`],
 figura:null
});

/* ============================== TIPO D · Espira o bobina que se mueve en un campo ============================== */
DATOS.ejercicios.push({
 id:4, puntos:0, origen:'20-2 · 23-1 · 23-2', herramientas:[4], figuraEnunciado:false,
 pistasFigura:['Ubica el borde delantero de la espira y la frontera de la región de campo.','Pregúntate cuánta área de la espira está dentro del campo en cada instante.','Fíjate en la dirección de $\\vec B$ (hacia dentro de la página).'],
 titulo:'Espira o bobina que se mueve en un campo magnético',
 tema:'Flujo, fem y corriente inducidos cuando una espira entra a un campo o se desplaza en él',
 enunciado:T`<b>D1.</b> Una espira rectangular de $10\times5\ \text{cm}$ y $R=2{,}5\ \Omega$ entra con $v=2{,}4\ \text{m/s}$ a una región con $B=1{,}7\ \text{T}$ (hacia dentro); el borde delantero entra en $t=0$. Halla y grafica el flujo, la fem y la corriente en función del tiempo.<br><b>D2.</b> Una bobina de $100$ vueltas ($10{,}0\times20{,}0\ \text{cm}$, $R=30{,}0\ \Omega$) tiene la mitad dentro de un campo $B=0{,}50\ \text{T}$ hacia dentro. Halla la fem y la corriente (módulo, dirección y sentido) al moverla con $v=1{,}50\ \text{m/s}$ a la derecha, arriba, abajo y a la izquierda.`,
 reconocer:T`Cuando el problema pide algo «en función del tiempo», separa primero los tramos donde la situación cambia. Con un movimiento en un campo, la pregunta clave es: ¿cambia el flujo?`,
 pasos:[
  {t:'D1 · Separar las fases del movimiento',
   que:T`El lado de $5\ \text{cm}$ es el delantero y los $10\ \text{cm}$ van a lo largo del movimiento. La entrada completa dura $t_1=\dfrac{0{,}10}{2{,}4}=41{,}7\ \text{ms}$. Antes de $t_1$ la espira entra; después está toda dentro.`,
   extra:T`<b>Plan:</b> fases, flujo, fem, corriente y gráficas (D1); luego decidir en qué movimientos de D2 cambia el flujo.`,
   por:T`El flujo se calcula distinto en cada fase.`,
   crit:T`Supongo que la región de campo es más ancha que la espira (la figura lo muestra así); si saliera, habría una tercera fase.`},
  {t:'D1 · Calcular el flujo',
   que:T`El área dentro crece como $0{,}05\,(v\,t)$: $\Phi(t)=B\,(0{,}05)\,v\,t=0{,}204\,t\ \text{Wb}$ para $0\le t\le41{,}7\ \text{ms}$. Después, $\Phi=8{,}50\ \text{mWb}$ constante.`,
   por:T`$\Phi=B\,A_{dentro}$: solo la parte dentro del campo cuenta.`,
   crit:T`Es una recta creciente que se vuelve horizontal en $41{,}7\ \text{ms}$.`},
  {t:'D1 · Calcular la fem inducida',
   que:T`$\varepsilon=-\dfrac{d\Phi}{dt}$: durante la entrada $|\varepsilon|=0{,}204\ \text{V}$ (constante); adentro, $\varepsilon=0$. Por Lenz, con $\vec B$ hacia dentro y flujo creciente, la corriente es <b>antihoraria</b>.`,
   por:T`La corriente inducida crea un campo que sale de la página y se opone al aumento del flujo.`,
   crit:T`Lenz da el sentido y Faraday da el valor.`,
   err:T`Dar $\varepsilon\neq0$ cuando la espira ya está toda dentro: con campo uniforme el flujo ya no cambia.`},
  {t:'D1 · Corriente y gráficas',
   que:T`$i=\dfrac{\varepsilon}{R}=\dfrac{0{,}204}{2{,}5}=81{,}6\ \text{mA}$ durante la entrada y $0$ después. $\Phi$ es una recta que se aplana en $41{,}7\ \text{ms}$; $\varepsilon$ e $i$ son escalones que caen a cero en ese instante.`,
   por:T`La ley de Ohm relaciona fem y corriente.`,
   crit:T`Comprueba con la fem de movimiento: $B\,w\,v=1{,}7(0{,}05)(2{,}4)=0{,}204\ \text{V}$.`},
  {t:'D2 · Decidir en qué casos cambia el flujo',
   que:T`Derecha o izquierda: el ancho dentro del campo no cambia, $\Delta\Phi=0$, entonces $\varepsilon=0$ e $i=0$. Arriba o abajo: cambia el área dentro del campo.`,
   por:T`Solo se induce fem si cambia el flujo, aunque la bobina se mueva.`,
   crit:T`Pregúntate «¿cambia el flujo?» antes de calcular.`,
   err:T`Responder $7{,}5\ \text{V}$ al mover a la derecha o a la izquierda.`},
  {t:'D2 · Calcular fem y corriente donde sí cambia',
   que:T`$\varepsilon=N\,B\,w\,v=100(0{,}50)(0{,}100)(1{,}50)=7{,}5\ \text{V}$ e $i=\dfrac{\varepsilon}{R}=0{,}25\ \text{A}$.`,
   por:T`El lado de $10\ \text{cm}$ es el que cruza la frontera; los lados verticales no aportan.`,
   crit:T`Con 1 vuelta saldría $0{,}075\ \text{V}$.`},
  {t:'D2 · Sentido de la corriente con Lenz',
   que:T`<b>Arriba:</b> más área dentro, el flujo hacia dentro aumenta; la corriente es <b>antihoraria</b> y su campo inducido sale de la página. <b>Abajo:</b> el flujo disminuye; la corriente es <b>horaria</b> y su campo inducido entra a la página. Dibuja ⊙ o ⊗ dentro de la bobina.`,
   por:T`Lenz: lo inducido se opone al cambio.`,
   crit:T`Fíjate en si el flujo aumenta o disminuye antes de decidir el sentido.`}
 ],
 resultado:T`D1: $\Phi=0{,}204\,t\ \text{Wb}$ hasta $41{,}7\ \text{ms}$, $\varepsilon=0{,}204\ \text{V}$, $i=81{,}6\ \text{mA}$ (antihoraria) · D2: $\varepsilon=7{,}5\ \text{V}$, $i=0{,}25\ \text{A}$ al moverla arriba o abajo; $0$ a los lados`,
 comprobacion:T`$\varepsilon=B\,w\,v=0{,}204\ \text{V}$ coincide con $-d\Phi/dt$. En D2, $V/\Omega=\text{A}$ y con una vuelta la fem sería cien veces menor.`,
 llevarte:[T`Antes de calcular, pregúntate si cambia el flujo.`, T`Faraday da el valor y Lenz da el sentido.`, T`Si hay $N$ vueltas, multiplica la fem por $N$.`],
 figura:{alt:'Gráficas del flujo, la fem y la corriente de la espira en función del tiempo.', nota:T`Gráficas de D1: el flujo crece hasta $41{,}7\ \text{ms}$; la fem y la corriente son constantes y luego caen a cero.`,
  svg:'<svg viewBox="0 0 640 220" role="img" aria-label="Tres gráficas: flujo creciente que se aplana, fem y corriente en escalón"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M40 180H190M40 180V30M250 180H400M250 180V30M460 180H610M460 180V30"/></g><g fill="none" stroke-width="3.2" stroke-linecap="round"><path d="M40 180L120 50H190" stroke="#0B5FD8"/><path d="M250 70H330V180H400" stroke="#C2410C"/><path d="M460 90H540V180H610" stroke="#047857"/></g><g font-size="13" fill="currentColor" font-family="sans-serif"><text x="44" y="24">Φ (mWb)</text><text x="254" y="24">ε (V)</text><text x="464" y="24">i (mA)</text><text x="112" y="200">41,7 ms</text><text x="322" y="200">41,7 ms</text><text x="532" y="200">41,7 ms</text><text x="196" y="184">t</text><text x="406" y="184">t</text><text x="616" y="184">t</text><text x="130" y="44">8,50</text><text x="338" y="66">0,204</text><text x="548" y="86">81,6</text></g></svg>'}
});

/* ============================== TIPO E · Barra deslizante sobre rieles inclinados ============================== */
DATOS.ejercicios.push({
 id:5, puntos:0, origen:'23-1 · 26-1', herramientas:[1,4], figuraEnunciado:false,
 pistasFigura:['La figura es una vista desde arriba y $\\vec B$ es vertical.','Fíjate en la dirección de la corriente en la barra.','Piensa qué dirección tiene la fuerza magnética con $\\vec B$ vertical.'],
 titulo:'Barra sobre rieles inclinados con campo vertical',
 tema:'Equilibrio y movimiento de una barra con corriente: fuente de corriente frente a batería',
 enunciado:T`Rieles sin rozamiento inclinados un ángulo $\theta$ con la horizontal; la barra tiene masa $m$ y longitud $L$, y $\vec B$ es vertical.<br><b>E1 (fuente de corriente constante $I$).</b> a) ¿Qué $B$ evita que la barra resbale? b) ¿Qué aceleración tiene si $B$ es el doble? c) ¿Hay velocidad límite?<br><b>E2 (batería $\varepsilon$, barra de resistencia $R$).</b> i) ¿Qué $\varepsilon$ mantiene la barra en reposo? ii) Si $\varepsilon$ se duplica, ¿qué velocidad tiene?`,
 reconocer:T`Hay un plano inclinado y una fuerza magnética que no es paralela ni perpendicular a él. Usa ejes a lo largo y perpendicular al plano y proyecta. La diferencia entre E1 y E2 es la fuente: de corriente o de fem.`,
 pasos:[
  {t:'E1 · Dibujar las fuerzas en vista lateral',
   que:T`Dibuja el peso $mg$ (vertical), la normal $N$ (perpendicular al plano) y la fuerza magnética $\vec F=I\,\vec L\times\vec B$. Como $\vec B$ es vertical y la barra es horizontal, $\vec F$ es <b>horizontal</b>.`,
   extra:T`<b>Plan:</b> fuerzas, equilibrio (a), $B$ duplicado (b), velocidad límite (c); luego la batería en E2.`,
   por:T`$\vec F$ no apunta a lo largo del plano, así que solo su componente $F\cos\theta$ ayuda a sostener la barra.`,
   crit:T`Con $\vec B$ vertical, proyecta con $\cos\theta$ a lo largo del plano.`,
   err:T`Dibujar $\vec F$ paralela al plano: eso solo ocurre si $\vec B$ fuera perpendicular al plano.`},
  {t:'E1 · Equilibrio a lo largo del plano (parte a)',
   que:T`$I\,L\,B\cos\theta=m\,g\sin\theta$, entonces $B=\dfrac{m\,g\tan\theta}{I\,L}$.`,
   por:T`Reposo significa $a=0$ en cada eje.`,
   crit:T`Plantea una ecuación por eje.`,
   err:T`Escribir $I\,L\,B=m\,g\sin\theta$ por olvidar proyectar la fuerza magnética.`},
  {t:'E1 · Con B duplicado (parte b)',
   que:T`La fuerza a lo largo del plano pasa a ser $2\,m\,g\sin\theta$ y el peso aporta $m\,g\sin\theta$ en contra: $m\,a=2\,m\,g\sin\theta-m\,g\sin\theta$, así que $a=g\sin\theta$ hacia arriba del plano.`,
   por:T`No depende de $m$, $I$, $L$ ni $B$.`,
   crit:T`Compara con $B=0$: $a=-g\sin\theta$ y con $B=B_{eq}$: $a=0$.`},
  {t:'E1 · ¿Hay velocidad límite? (parte c)',
   que:T`<b>No la hay.</b> La fuente mantiene $I$ constante aunque la barra se mueva: $\vec F$ es constante y la aceleración también. La velocidad crece linealmente hasta que la barra sale del riel.`,
   por:T`La fem de movimiento $B\,L\,v\cos\theta$ aparece, pero la fuente la compensa y la corriente no cambia.`,
   crit:T`Compara con E2: una batería sí produce velocidad límite.`},
  {t:'E2 · Fem para el reposo (parte i)',
   que:T`En reposo no hay fem de movimiento, así que $i=\dfrac{\varepsilon}{R}$. El equilibrio es el de E1: $\dfrac{\varepsilon}{R}L\,B\cos\theta=m\,g\sin\theta$, entonces $\varepsilon_0=\dfrac{m\,g\,R\tan\theta}{B\,L}$.`,
   por:T`La fem de movimiento es proporcional a $v$, y $v=0$.`,
   crit:T`Confirma con tu dibujo hacia qué lado empuja la fuerza (corriente hacia abajo en la vista, $\vec B$ hacia dentro).`},
  {t:'E2 · La barra arranca y aparece una fem opuesta',
   que:T`Con $\varepsilon=2\varepsilon_0$ la barra se mueve con rapidez $v$ a lo largo del plano; solo $v\cos\theta$ cruza las líneas de $\vec B$. La fem de movimiento $B\,L\,v\cos\theta$ <b>se opone</b> a la batería: $i=\dfrac{2\varepsilon_0-B\,L\,v\cos\theta}{R}$.`,
   por:T`Lenz: lo inducido se opone a la causa.`,
   crit:T`La corriente depende de $v$: esa es la diferencia con E1.`},
  {t:'E2 · Ecuación de movimiento',
   que:T`$m\,a=i\,L\,B\cos\theta-m\,g\sin\theta$. Con $\dfrac{B\,L\cos\theta}{R}\varepsilon_0=m\,g\sin\theta$ queda $a=g\sin\theta-k\,v$, con $k=\dfrac{B^2L^2\cos^2\theta}{m\,R}$.`,
   por:T`La fuerza magnética neta crece con $\varepsilon$ y decrece con $v$ (frenado inducido).`,
   crit:T`En $t=0$, $a=g\sin\theta$, igual que en E1b.`},
  {t:'E2 · Resolver para v(t)',
   que:T`$\dfrac{dv}{g\sin\theta-k\,v}=dt$ con $v(0)=0$ da $v(t)=v_{lím}\left(1-e^{-k\,t}\right)$, con $v_{lím}=\dfrac{m\,g\,R\sin\theta}{B^2L^2\cos^2\theta}$ y $\tau=\dfrac{1}{k}$. El movimiento es hacia arriba del plano.`,
   por:T`Con $v_{lím}$ la corriente vuelve a ser la de equilibrio: $\varepsilon_m=\varepsilon_0$.`,
   crit:T`Comprueba con $v_{lím}=\dfrac{\varepsilon_0}{B\,L\cos\theta}$.`,
   err:T`Olvidar la fem opuesta y dar $v=a\,t$ con $a=g\sin\theta$ (aceleración constante).`}
 ],
 resultado:T`E1: $B=\dfrac{m g\tan\theta}{I L}$; con $2B$, $a=g\sin\theta$ hacia arriba; sin velocidad límite · E2: $\varepsilon_0=\dfrac{m g R\tan\theta}{B L}$ y $v(t)=v_{lím}(1-e^{-kt})$ con $v_{lím}=\dfrac{m g R\sin\theta}{B^2L^2\cos^2\theta}$`,
 comprobacion:T`Con $B=0$: $a=-g\sin\theta$; con $B_{eq}$: $a=0$; con $2B_{eq}$: $a=+g\sin\theta$. La solución de E2 se comprobó integrando numéricamente la ecuación (error relativo $\sim10^{-12}$).`,
 llevarte:[T`Con $\vec B$ vertical, la fuerza es horizontal y se proyecta con $\cos\theta$.`, T`Fuente de corriente: no hay velocidad límite. Batería: sí la hay.`, T`Una batería pierde corriente al moverse la barra por la fem opuesta.`],
 figura:{alt:'Barra sobre un riel inclinado con las fuerzas peso, normal y magnética horizontal.', nota:T`Vista lateral: la fuerza magnética es horizontal porque $\vec B$ es vertical.`,
  svg:'<svg viewBox="0 0 460 250" role="img" aria-label="Plano inclinado con peso, normal y fuerza magnética horizontal"><defs><marker id="fe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="context-stroke"/></marker></defs><path d="M30 210L420 210L420 80Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60 210A40 40 0 0 0 66 195" fill="none" stroke="currentColor"/><text x="72" y="204" font-size="14" fill="currentColor" font-family="sans-serif">θ</text><circle cx="220" cy="136" r="9" fill="#FFC400" stroke="currentColor"/><g fill="none" stroke-width="3" marker-end="url(#fe)" stroke-linecap="round"><path d="M220 136V206" stroke="#0B5FD8"/><path d="M220 136L186 116" stroke="#8DE000"/><path d="M220 136H300" stroke="#FF3DCB"/></g><g font-size="14" fill="currentColor" font-family="sans-serif"><text x="226" y="196">mg</text><text x="150" y="112">N</text><text x="304" y="140">F = I L B</text></g></svg>'}
});

/* ============================== TIPO F · Inductancia propia y mutua ============================== */
DATOS.ejercicios.push({
 id:6, puntos:0, origen:'23-1 · 26-1', herramientas:[5], figuraEnunciado:false,
 titulo:'Inductancia propia y mutua',
 tema:'L de un solenoide, fem mutua y M a partir del flujo',
 enunciado:T`<b>F1.</b> a) Deduce $L$ de un solenoide de $N$ espiras, longitud $\ell$ y área $A$. b) Calcula $L$ con $N=100$, $\ell=5{,}0\ \text{cm}$, $A=0{,}30\ \text{cm}^2$, aire.<br><b>F2.</b> $M=3{,}25\times10^{-4}\ \text{H}$ y la corriente $I_1$ de la primera bobina aumenta a $8{,}30\ \text{A/s}$. ¿Qué fem se induce en la segunda?<br><b>F3.</b> Una corriente $I_1=15{,}0\ \text{A}$ produce $0{,}10\ \text{Wb}$ por cada vuelta de una bobina adyacente de $60$ vueltas. ¿Cuánto vale $M$?`,
 reconocer:T`Las tres piden relacionar flujo, corriente y número de vueltas: $L=\dfrac{N\Phi}{I}$, $M=\dfrac{N_2\Phi_{21}}{I_1}$ y $\varepsilon=M\,\dfrac{dI}{dt}$.`,
 pasos:[
  {t:'F1 · Campo dentro del solenoide',
   que:T`Por la ley de Ampère con una espira rectangular que atraviesa el solenoide: $B=\dfrac{\mu_0\,N\,I}{\ell}$.`,
   extra:T`<b>Plan:</b> campo y flujo enlazado (F1), fem con $M$ (F2) y $M$ con el flujo (F3).`,
   por:T`Un solenoide largo tiene un campo uniforme dentro.`,
   crit:T`La corriente $I$ aparece en el campo y se cancelará en $L=\Phi_{total}/I$.`},
  {t:'F1 · Flujo enlazado y L',
   que:T`$\Phi_{total}=N\,B\,A$ y $L=\dfrac{\Phi_{total}}{I}$, entonces $L=\dfrac{\mu_0N^2A}{\ell}$.`,
   por:T`Cada una de las $N$ espiras enlaza el flujo $B\,A$.`,
   crit:T`Si $N$ se duplica, $L$ se cuadruplica.`},
  {t:'F1 · Calcular con los datos',
   que:T`$A=0{,}30\ \text{cm}^2=0{,}30\times10^{-4}\ \text{m}^2$ y $\ell=0{,}050\ \text{m}$: $L=\dfrac{(4\pi\times10^{-7})(100)^2(0{,}30\times10^{-4})}{0{,}050}=7{,}54\ \mu\text{H}$.`,
   por:T`Todo en el SI.`,
   crit:T`Verifica el factor de conversión de área.`,
   err:T`Convertir cm² con $10^{-2}$ en vez de $10^{-4}$.`},
  {t:'F2 · Fem inducida con M',
   que:T`$\varepsilon_2=M\,\dfrac{dI_1}{dt}=(3{,}25\times10^{-4})(8{,}30)=2{,}70\times10^{-3}\ \text{V}=2{,}70\ \text{mV}$.`,
   por:T`El flujo que crea la bobina 1 atraviesa la 2; al variar $I_1$ se induce fem.`,
   crit:T`Usa $M$ (inductancia mutua), no $L$.`,
   err:T`Usar $L$ en vez de $M$.`},
  {t:'F3 · M a partir del flujo por vuelta',
   que:T`$M=\dfrac{N_2\,\Phi_{21}}{I_1}=\dfrac{60\,(0{,}10)}{15{,}0}=0{,}40\ \text{H}$.`,
   por:T`El flujo dado es por vuelta: hay que multiplicar por $N_2$.`,
   crit:T`Revisa las unidades: $\text{Wb/A}=\text{H}$.`,
   err:T`Olvidar $N_2$: daría $6{,}7\ \text{mH}$, sesenta veces menor.`}
 ],
 resultado:T`F1: $L=\dfrac{\mu_0N^2A}{\ell}=7{,}54\ \mu\text{H}$ · F2: $\varepsilon_2=2{,}70\ \text{mV}$ · F3: $M=0{,}40\ \text{H}$`,
 comprobacion:T`Las unidades coinciden: $\text{Wb/A}=\text{H}$ y $\text{H}\cdot\text{A/s}=\text{V}$. Cada resultado se calculó por dos vías.`,
 llevarte:[T`$L=\dfrac{N\Phi}{I}$, $M=\dfrac{N_2\Phi_{21}}{I_1}$ y $\varepsilon=M\,\dfrac{dI}{dt}$.`, T`Fíjate siempre si el flujo es por vuelta o total.`],
 figura:null
});

/* ============================== TIPO G · Circuitos LC y RLC sin fuente ============================== */
DATOS.ejercicios.push({
 id:7, puntos:0, origen:'26-1', herramientas:[6], figuraEnunciado:false,
 titulo:'Circuitos LC y RLC sin fuente',
 tema:'Oscilaciones libres: q(t), energía, frecuencia y tipo de amortiguamiento',
 enunciado:T`<b>G1.</b> Deduce $q(t)$, $i(t)$, $U_E$ y $U_B$ en un circuito LC.<br><b>G2.</b> $\varepsilon=12\ \text{V}$, $L=2{,}81\ \text{mH}$ y $C=9{,}0\ \text{pF}$. Con el interruptor en $a$ un tiempo largo, el condensador se carga; luego se pasa a $b$. Halla a) la frecuencia, b) la carga máxima y c) la corriente máxima.<br><b>G3.</b> $V_0=250\ \text{V}$, $C=5\ \text{pF}$, $R=5\ \Omega$ y $L=9\ \text{mH}$. Halla $q(t)$, identifica el tipo de amortiguamiento y grafícala.`,
 reconocer:T`Si hay $L$ y $C$ sin fuente, la carga oscila como un oscilador armónico. Si además hay $R$, compara $R$ con $2\sqrt{L/C}$ para decidir el régimen.`,
 pasos:[
  {t:'G1 · Ecuación del circuito LC',
   que:T`Ley de las mallas: $L\,q''+\dfrac{q}{C}=0$, es decir, $q''+\omega_0^2\,q=0$ con $\omega_0=\dfrac{1}{\sqrt{LC}}$.`,
   extra:T`<b>Plan:</b> deducción del LC (G1), batería y oscilación (G2) y régimen RLC con su gráfica (G3).`,
   por:T`Es un oscilador armónico, igual que masa-resorte.`,
   crit:T`Compara con $m\,x''+k\,x=0$.`},
  {t:'G1 · Carga y corriente',
   que:T`Con $q(0)=Q$ e $i(0)=0$: $q(t)=Q\cos\omega_0t$ e $i(t)=-Q\omega_0\sin\omega_0t$.`,
   por:T`Las condiciones iniciales fijan la amplitud y la fase.`,
   crit:T`Cuando $q$ es máxima, $i=0$.`},
  {t:'G1 · Energías',
   que:T`$U_E=\dfrac{q^2}{2C}=\dfrac{Q^2}{2C}\cos^2\omega_0t$ y $U_B=\tfrac12L\,i^2=\dfrac{Q^2}{2C}\sin^2\omega_0t$, porque $\omega_0^2L=\dfrac{1}{C}$.`,
   por:T`Los dos términos tienen el mismo factor.`,
   crit:T`$U_E+U_B=\dfrac{Q^2}{2C}$ es constante: la energía oscila entre el condensador y la bobina.`},
  {t:'G2 · Entender las dos fases',
   que:T`En la posición $a$ la batería carga $C$ hasta $\varepsilon$, así que $Q=C\,\varepsilon$. En la posición $b$ el condensador se descarga sobre $L$ y el circuito oscila.`,
   por:T`La batería sale del circuito al pasar a $b$.`,
   crit:T`La carga inicial la fija la batería.`},
  {t:'G2 · Frecuencia',
   que:T`Con $L=2{,}81\times10^{-3}\ \text{H}$ y $C=9{,}0\times10^{-12}\ \text{F}$: $f=\dfrac{1}{2\pi\sqrt{LC}}=1{,}00\times10^{6}\ \text{Hz}$, es decir, $\omega_0=6{,}29\times10^{6}\ \text{rad/s}$.`,
   por:T`Convierte mH y pF antes de calcular.`,
   crit:T`pF es $10^{-12}$ y mH es $10^{-3}$.`,
   err:T`Tomar pF como $10^{-6}$ en lugar de $10^{-12}$.`},
  {t:'G2 · Carga máxima',
   que:T`$Q_{m\acute{a}x}=C\,\varepsilon=(9{,}0\times10^{-12})(12)=1{,}08\times10^{-10}\ \text{C}=108\ \text{pC}$.`,
   por:T`Es la carga con la que el condensador empieza a oscilar.`,
   crit:T`Revisa el prefijo: $10^{-10}\ \text{C}=100\ \text{pC}$.`},
  {t:'G2 · Corriente máxima',
   que:T`$I_{m\acute{a}x}=Q_{m\acute{a}x}\,\omega_0=6{,}79\times10^{-4}\ \text{A}\approx0{,}68\ \text{mA}$. Por energía: $\tfrac12L\,I^2=\tfrac12C\,\varepsilon^2$, así que $I=\varepsilon\sqrt{C/L}$, con el mismo resultado.`,
   por:T`La corriente es máxima cuando toda la energía está en la bobina.`,
   crit:T`Comprueba por dos caminos: energía y $Q\,\omega_0$.`},
  {t:'G3 · Plantear la ecuación y las condiciones iniciales',
   que:T`$L\,q''+R\,q'+\dfrac{q}{C}=0$ con $q(0)=Q_0=C\,V_0=1{,}25\ \text{nC}$ e $i(0)=0$.`,
   por:T`Asumo que el condensador está cargado a $V_0$ cuando el interruptor pasa a $a$.`,
   crit:T`$Q_0=C\,V_0=(5\times10^{-12})(250)$.`},
  {t:'G3 · Decidir el régimen con el discriminante',
   que:T`El discriminante de $r^2+\dfrac{R}{L}r+\dfrac{1}{LC}=0$ equivale a comparar $R$ con $2\sqrt{L/C}=84{,}9\ \text{k}\Omega$. Como $R=5\ \Omega\ll84{,}9\ \text{k}\Omega$, el discriminante es negativo y el movimiento es <b>subamortiguado</b>.`,
   por:T`El signo del discriminante decide entre oscilar o no oscilar.`,
   crit:T`Compara $R$ con $2\sqrt{L/C}$ antes de escribir la solución.`},
  {t:'G3 · Calcular α, ω₀ y ω′',
   que:T`$\alpha=\dfrac{R}{2L}=277{,}8\ \text{s}^{-1}$; $\omega_0=4{,}714\times10^{6}\ \text{rad/s}$; $\omega'=\sqrt{\omega_0^2-\alpha^2}\approx4{,}714\times10^{6}\ \text{rad/s}$ (iguales hasta 7 cifras).`,
   por:T`Con $R$ pequeña, $\omega'\approx\omega_0$.`,
   crit:T`Revisa que $\alpha\ll\omega_0$.`},
  {t:'G3 · Escribir q(t)',
   que:T`$q(t)=Q_0\,e^{-\alpha t}\left[\cos\omega't+\dfrac{\alpha}{\omega'}\sin\omega't\right]\approx1{,}25\ \text{nC}\;e^{-277{,}8\,t}\cos\left(4{,}714\times10^{6}\,t\right)$. El factor $\alpha/\omega'=5{,}9\times10^{-5}$ es despreciable.`,
   por:T`La envolvente decae como $e^{-\alpha t}$ y la oscilación va a $\omega'$.`,
   crit:T`Verifica $q(0)=Q_0$.`,
   err:T`Dibujar un decaimiento sin oscilar, como si fuera sobreamortiguado.`},
  {t:'G3 · Graficar q(t)',
   que:T`Una oscilación de periodo $T=1{,}33\ \mu\text{s}$ dentro de la envolvente $\pm Q_0e^{-\alpha t}$, con $\tau=\dfrac{1}{\alpha}=3{,}6\ \text{ms}$. Caben unas $2700$ oscilaciones por $\tau$: dibuja la envolvente y unas pocas oscilaciones al inicio, marcando «no a escala».`,
   por:T`No se pueden dibujar todas las oscilaciones; se muestra el comportamiento.`,
   crit:T`El factor de calidad $\omega_0/2\alpha\approx8{,}5\times10^{3}$ confirma un oscilador casi ideal.`}
 ],
 resultado:T`G1: $q=Q\cos\omega_0t$ y $U_E+U_B=\dfrac{Q^2}{2C}$ · G2: $f=1{,}00\ \text{MHz}$, $Q=108\ \text{pC}$, $I_{m\acute{a}x}=0{,}68\ \text{mA}$ · G3: subamortiguado, $q(t)\approx1{,}25\ \text{nC}\,e^{-277{,}8\,t}\cos(4{,}714\times10^6\,t)$`,
 comprobacion:T`Se integró numéricamente la ecuación de G3 y coincide con la fórmula (error relativo $\sim10^{-9}$). G2 se verificó por energía y por $Q\,\omega_0$. La energía total del LC se comprobó con sympy.`,
 llevarte:[T`Con $R$ pequeña, $\omega'\approx\omega_0$ y la envolvente decae como $e^{-Rt/2L}$.`, T`Compara $R$ con $2\sqrt{L/C}$ para decidir el régimen.`, T`La carga inicial la fija la batería; la corriente máxima es $Q\,\omega_0$.`],
 figura:{alt:'Oscilación de q(t) dentro de una envolvente que decae.', nota:T`Gráfica de G3 (no a escala): oscilación rápida dentro de la envolvente $\pm Q_0e^{-\alpha t}$.`,
  svg:'<svg viewBox="0 0 520 220" role="img" aria-label="Oscilación amortiguada de la carga con su envolvente"><g stroke="currentColor" stroke-width="1.4" fill="none"><path d="M30 110H500M30 20V200"/></g><path d="M30 40C150 52 270 92 490 106M30 180C150 168 270 128 490 114" fill="none" stroke="#FF3DCB" stroke-width="2" stroke-dasharray="6 5"/><path d="M30 40C34 40 38 180 42 180S50 40 54 40S62 178 66 178S74 42 78 42S86 176 90 176S98 44 102 44S110 172 114 172S122 48 126 48S134 168 138 168S146 52 150 52S158 164 162 164S170 56 174 56S182 160 186 160S194 62 198 62S206 154 210 154S218 66 222 66S230 148 234 148S242 72 246 72S254 142 258 142S266 78 270 78" fill="none" stroke="#0B5FD8" stroke-width="2.4"/><g font-size="13" fill="currentColor" font-family="sans-serif"><text x="36" y="16">q (nC)</text><text x="470" y="128">t</text><text x="10" y="44">Q₀</text><text x="300" y="60">envolvente ±Q₀e^(−αt)</text><text x="300" y="206">no está a escala</text></g></svg>'}
});

/* ============================== TIPO H · RLC en serie con fuente (CA) ============================== */
DATOS.ejercicios.push({
 id:8, puntos:0, origen:'26-1', herramientas:[7], figuraEnunciado:false,
 titulo:'Circuito RLC en serie con fuente de corriente alterna',
 tema:'Reactancias, impedancia, fase, corriente instantánea y valor eficaz',
 enunciado:T`<b>H1.</b> $R=5\ \Omega$, $L=40\ \text{mH}$, $C=265\ \mu\text{F}$, fuente de $220\ \text{V}$ y $60\ \text{Hz}$. a) Halla la corriente instantánea. b) ¿Qué registra un amperímetro?<br><b>H2.</b> ¿A qué frecuencia la reactancia de un condensador de $10{,}0\ \mu\text{F}$ es igual a la de una bobina de $1{,}0\ \text{mH}$?`,
 reconocer:T`R, L y C en serie con una fuente senoidal significa trabajar con impedancia. Sigue siempre este orden: $\omega$, $X_L$, $X_C$, $X$, $Z$ y $\varphi$.`,
 pasos:[
  {t:'H1 · Calcular las reactancias',
   que:T`$\omega=2\pi\,(60)=377\ \text{rad/s}$. Entonces $X_L=\omega L=15{,}08\ \Omega$, $X_C=\dfrac{1}{\omega C}=10{,}01\ \Omega$ y $X=X_L-X_C=5{,}07\ \Omega$ (el circuito es inductivo porque $X>0$).`,
   extra:T`<b>Plan:</b> reactancias, impedancia y fase, corriente instantánea y valor del amperímetro; luego la resonancia (H2).`,
   por:T`$X_L$ y $X_C$ se oponen porque sus voltajes están en oposición de fase.`,
   crit:T`Sigue el orden $\omega$, $X_L$, $X_C$, $X$.`,
   err:T`Sumar $X_L+X_C$.`},
  {t:'H1 · Impedancia y fase',
   que:T`$Z=\sqrt{R^2+X^2}=7{,}12\ \Omega$ y $\varphi=\arctan\dfrac{X}{R}=45{,}4^\circ$.`,
   por:T`$R$ y $X$ están a $90^\circ$ en el diagrama de fasores y se combinan en cuadratura.`,
   crit:T`Con $X>0$, la corriente se atrasa respecto de la fem.`,
   err:T`Escribir $Z=R+X$.`},
  {t:'H1 · Corriente instantánea (parte a)',
   que:T`Asumo que $220\ \text{V}$ es valor eficaz, como en una red de $220\ \text{V}/60\ \text{Hz}$: $\varepsilon_{m\acute{a}x}=220\sqrt2=311\ \text{V}$ e $I_{m\acute{a}x}=\dfrac{\varepsilon_{m\acute{a}x}}{Z}=43{,}7\ \text{A}$. Con $\varepsilon=311\,\sin(377\,t)\ \text{V}$: $i(t)=43{,}7\,\sin(377\,t-45{,}4^\circ)\ \text{A}$.`,
   por:T`Una red de $220\ \text{V}$ se designa por su valor eficaz.`,
   crit:T`Si tu profesor toma $220\ \text{V}$ como amplitud, $I_{m\acute{a}x}=30{,}9\ \text{A}$ y el amperímetro marcaría $21{,}8\ \text{A}$.`},
  {t:'H1 · Lo que marca el amperímetro (parte b)',
   que:T`Un amperímetro de CA mide el valor eficaz: $I_{rms}=\dfrac{V_{rms}}{Z}=30{,}9\ \text{A}$, que es $I_{m\acute{a}x}/\sqrt2$.`,
   por:T`El valor eficaz equivale a la corriente continua que disipa la misma potencia.`,
   crit:T`El amperímetro marca el eficaz, no la amplitud.`,
   err:T`Responder $43{,}7\ \text{A}$, que es la amplitud.`},
  {t:'H2 · Reactancias iguales y resonancia',
   que:T`Igualar $\dfrac{1}{\omega C}=\omega L$ da $\omega=\dfrac{1}{\sqrt{LC}}=10^{4}\ \text{rad/s}$ y $f=\dfrac{\omega}{2\pi}=1{,}59\ \text{kHz}$.`,
   por:T`Esa es la frecuencia de resonancia: $X=0$, $Z=R$ y la corriente es máxima.`,
   crit:T`Es la misma fórmula del LC sin fuente, $\omega_0=\dfrac{1}{\sqrt{LC}}$.`,
   err:T`Dejar $\omega=10^4$ sin dividir entre $2\pi$ cuando piden $f$.`}
 ],
 resultado:T`H1: $i(t)=43{,}7\sin(377t-45{,}4^\circ)\ \text{A}$ y el amperímetro marca $30{,}9\ \text{A}$ · H2: $f=1{,}59\ \text{kHz}$`,
 comprobacion:T`Los voltajes máximos son $V_R=218\ \text{V}$, $V_L=659\ \text{V}$ y $V_C=437\ \text{V}$, y $\sqrt{V_R^2+(V_L-V_C)^2}=311\ \text{V}$, igual que la fem máxima. El valor eficaz de $i(t)$ calculado numéricamente es $30{,}896\ \text{A}$.`,
 llevarte:[T`En RLC en serie, calcula en orden $X_L$, $X_C$, $X$, $Z$ y $\varphi$.`, T`La corriente máxima es $\varepsilon_{m\acute{a}x}/Z$ y el amperímetro marca el eficaz.`],
 figura:null
});

/* ============================== TIPO I · Preguntas conceptuales ============================== */
DATOS.ejercicios.push({
 id:9, puntos:0, origen:'todas las pruebas', herramientas:[4,5], figuraEnunciado:false,
 titulo:'Preguntas conceptuales',
 tema:'Inducción, inductancia, materiales y máquinas: respuestas modelo con ideas clave',
 enunciado:T`Las preguntas de «explique», «mencione» y «verdadero o falso» se repiten en todas las pruebas. Cada paso reúne una familia de ellas con una respuesta modelo: cortas, con ejemplos concretos, como piden los solucionarios de los exámenes finales.`,
 reconocer:T`En lo conceptual no basta copiar la definición: muestra dominio con un ejemplo, una evidencia o un esquema. Responde en 3 o 4 líneas con las ideas clave.`,
 pasos:[
  {t:'Inducción de Faraday y ley de Lenz',
   que:T`<ul><li><b>Dos experimentos con $B(t)$:</b> un imán que se acerca o se aleja de una espira; dos bobinas, donde al abrir o cerrar el interruptor del primario se induce fem en el secundario.</li><li><b>Dos experimentos donde cambia el área:</b> una barra que se desliza sobre rieles en $B$ constante; una espira que entra a una región de campo (es D1).</li><li><b>«Lo inducido se opone a la causa»:</b> una espira que entra a un campo tiene un $B$ inducido contrario al externo. Es la ley de Lenz y expresa la conservación de la energía.</li><li><b>¿$\vec v$ siempre es perpendicular a la varilla?</b> No. $\varepsilon=(\vec v\times\vec B)\cdot\vec L$ y solo cuenta la componente de $\vec v$ perpendicular a la varilla y a $\vec B$; si $\vec v\parallel\vec L$, $\varepsilon=0$.</li><li><b>¿La fem de movimiento es inducción?</b> Sí: es Faraday con el flujo cambiando por el área, $\varepsilon=B\,L\,v=-\dfrac{d\Phi}{dt}$.</li><li><b>Inducción y energía:</b> mover la barra exige un trabajo externo, que se convierte en energía eléctrica y se disipa como $I^2R$.</li><li><b>Dos aplicaciones:</b> generadores eléctricos y carga inalámbrica (o cocina de inducción y transformadores).</li><li><b>$\partial\vec B/\partial t\to\vec E$:</b> es correcto; se deduce de la ley de Faraday y el campo inducido es no conservativo. <b>$\partial\vec E/\partial t\to\vec B$:</b> es correcto; sale de la ley de Ampère-Maxwell (corriente de desplazamiento).</li><li><b>Dos simetrías entre inducción magnética y eléctrica:</b> $\vec B$ variable induce $\vec E$ y $\vec E$ variable induce $\vec B$; en ambos casos el campo inducido tiene líneas cerradas, sin cargas como fuente.</li><li><b>¿Por qué Faraday es simétrica?</b> La fem depende solo del cambio relativo del flujo: da igual mover el imán o mover la espira.</li></ul>`,
   extra:T`<b>Plan:</b> cuatro familias de respuestas modelo: Faraday y Lenz, inductancia y circuitos, materiales y máquinas, y verdadero o falso.`,
   por:T`Cada idea se apoya en un ejemplo, para mostrar dominio.`,
   crit:T`Revisado lógicamente, no por código.`},
  {t:'Inductancia y circuitos',
   que:T`<ul><li><b>Dos ecuaciones para $L$:</b> $L=\dfrac{N\Phi}{I}$ y $L=\dfrac{\mu_0N^2A}{\ell}$ (solenoide). También sirven $\varepsilon=-L\,\dfrac{dI}{dt}$ y $U=\tfrac12LI^2$.</li><li><b>De qué depende $L$:</b> de la geometría ($N^2$, área, longitud) y del medio (permeabilidad del núcleo); no de la corriente.</li><li><b>Inductor en CD y en CA:</b> en CD estacionaria $dI/dt=0$, no hay fem y la bobina es un cable; solo retrasa los cambios al conectar o desconectar. En CA ofrece reactancia $X_L=\omega L$, que crece con la frecuencia, y la corriente se atrasa $90^\circ$ respecto del voltaje.</li><li><b>Análogo mecánico del RLC sin fuente:</b> oscilador masa-resorte con amortiguamiento viscoso: $L\leftrightarrow m$, $R\leftrightarrow b$, $1/C\leftrightarrow k$, $q\leftrightarrow x$, $i\leftrightarrow v$. La secuencia es LC (MAS), RLC (movimiento amortiguado) y RLC con fem armónica (forzado).</li><li><b>Aplicaciones de los RLC:</b> sintonizadores de radio y TV (por resonancia), filtros pasa banda y osciladores; Hertz produjo ondas con un LC.</li></ul>`,
   por:T`Las equivalencias con el oscilador mecánico ayudan a recordar los regímenes.`,
   crit:T`Revisado lógicamente, no por código.`},
  {t:'Materiales, cargas y máquinas',
   que:T`<ul><li><b>Ciclo de histéresis:</b> $M_s$ es la magnetización de saturación (el máximo); $M_r$, la remanencia (lo que queda con $H=0$); $H_c$, la coercitividad (el campo inverso que lleva $M$ a cero). El área del lazo es la energía perdida por ciclo.</li><li><b>Utilidad de estudiar cargas en campos magnéticos:</b> espectrómetro de masas, selector de velocidades, ciclotrón, tubos de rayos catódicos y medición de $B$ con efecto Hall.</li><li><b>Generador:</b> una bobina gira en un $B$ uniforme impulsada por un agente externo; anillos y escobillas llevan la fem al exterior: $\varepsilon=N\,B\,A\,\omega\sin\omega t$.</li><li><b>Motor:</b> el mismo dispositivo con corriente aplicada; la fuerza magnética produce un par $\tau=N\,I\,A\,B\sin\theta$ que hace girar la bobina, y el conmutador mantiene el sentido del giro.</li></ul>`,
   por:T`Un esquema sencillo (bobina, imanes, anillos) acompaña bien la respuesta.`,
   crit:T`Revisado lógicamente, no por código.`},
  {t:'Verdadero o falso',
   que:T`<table class="vf"><thead><tr><th></th><th>Proposición (20-2 P1)</th><th>Respuesta</th><th>Idea clave</th></tr></thead><tbody><tr><td>a</td><td>La descripción sistemática de los $B$ fue antes que la de los $E$</td><td><b>Falso</b></td><td>Coulomb (1785) precede a Oersted y Ampère (1820)</td></tr><tr><td>b</td><td>Oersted es la respuesta simétrica de Faraday</td><td><b>Verdadero</b></td><td>$I\to B$ (1820) frente a $B$ variable $\to I$ (1831)</td></tr><tr><td>c</td><td>Ampère-Maxwell es la contraparte simétrica de la «LG»</td><td><b>Falso</b> (si LG es la ley de Gauss)</td><td>Su contraparte es Faraday-Lenz</td></tr><tr><td>d</td><td>$E$ y $B$ están «conectados» por el tiempo</td><td><b>Verdadero</b></td><td>$\partial B/\partial t$ y $\partial E/\partial t$</td></tr><tr><td>e</td><td>Los efectos de inducción se determinan por la proporcionalidad entre $B$ y la $I$ asociada</td><td><b>Verdadero</b></td><td>$\Phi=L\,I$ y $\Phi_{21}=M\,I_1$</td></tr></tbody></table>`,
   por:T`Las filas a, c y e dependen de la redacción de tu docente. En (a), si tu profesor cuenta el <i>De Magnete</i> de Gilbert (1600), la respuesta cambia; en (c), «LG» se leyó como ley de Gauss.`,
   crit:T`Revisado lógicamente, no por código.`}
 ],
 resultado:T`Respuestas modelo: ideas clave con un ejemplo concreto en cada una`,
 comprobacion:T`Estas respuestas se revisaron lógicamente, no por código, y se contrastaron con el estilo de los solucionarios de los exámenes finales (21-2, 23-1, 23-2 y 26-1).`,
 llevarte:[T`Responde en 3 o 4 líneas con las ideas clave y un ejemplo concreto.`, T`No copies la definición: muestra con un ejemplo que dominas la idea.`],
 figura:null
});

/* ------------------------------ Tips y estrategias ------------------------------ */
DATOS.tips = {
 estrategias:[
  T`Antes de calcular una fem, pregúntate: ¿cambia el flujo? Si el ancho dentro del campo no cambia (tipos D y E), no hay fem.`,
  T`En un RLC, sigue un orden fijo. Sin fuente, compara $R$ con $2\sqrt{L/C}$; con fuente, calcula $X_L$, $X_C$, $X$, $Z$ y $\varphi$ (tipos G y H).`
 ],
 errores:[
  T`Unidades sin convertir: cm a m, cm² a m², pF, μF y keV a J (tipos B, C, F y G).`,
  T`Amplitud en vez de valor eficaz: el amperímetro marca $I_{rms}$, no $I_{m\acute{a}x}$ (tipo H).`
 ],
 observaciones:[
  T`Batería o fuente de corriente: solo la batería produce velocidad límite en la barra, por la fem opuesta (tipo E).`
 ]
};
DATOS.corto=['Fuerza en un lazo','Efecto Hall','Cargas en un campo B','Espira en un campo','Barra en rieles','L y M','LC y RLC sin fuente','RLC con fuente (CA)','Conceptuales'];
DATOS.temas=['Fuerza magnética sobre los lados de un lazo con corriente','Voltaje Hall y campo magnético','Fuerza magnética sobre cargas y conductores','Flujo, fem y corriente inducidos al mover una espira','Barra con corriente sobre rieles inclinados','Inductancia propia y mutua','Oscilaciones libres en circuitos LC y RLC','Impedancia, fase y valor eficaz en un RLC','Explicaciones, ejemplos y verdadero o falso'];
/* clave 'pregunta-paso' -> herramientas que se recuerdan justo ahí */
DATOS.rec={'1-1':[1],'1-2':[1],'1-3':[1],'2-2':[2],'3-1':[1],'3-4':[3],'3-5':[3],'3-7':[3],'4-2':[4],'4-3':[4],'4-6':[4],'5-2':[1],'5-6':[4],'6-2':[5],'6-4':[5],'7-9':[6],'7-11':[6],'8-1':[7],'8-2':[7]};
DATOS.esencial={estrategia:[0,1],error:[0,1],observ:[0]};
/* ver = [tipo, paso] (paso desde 1) */
DATOS.tarjetas={
 estrategia:[{t:'¿Cambia el flujo?',ver:[4,5]},{t:'RLC en orden fijo',ver:[7,9]}],
 error:[{t:'Unidades sin convertir',ver:[2,3]},{t:'Amplitud o valor eficaz',ver:[8,4]}],
 observ:[{t:'Batería o fuente de corriente',ver:[5,4]}]
};
DATOS.ideas=[
 'Escribe cada segmento como vector: si es paralelo a B, su fuerza es cero.',
 'El espesor es la longitud a lo largo de B; el ancho se cancela.',
 'Identifica qué fuerza equilibra a cuál: peso, centrípeta o eléctrica.',
 'Pregúntate si cambia el flujo antes de calcular la fem.',
 'Con B vertical, la fuerza es horizontal: proyecta con cos θ.',
 'Fíjate si el flujo es por vuelta o total: multiplica por N.',
 'Compara R con 2√(L/C) para saber si oscila.',
 'Calcula X_L, X_C, X, Z y φ en ese orden; el amperímetro marca el eficaz.',
 'Responde con ideas clave y un ejemplo concreto.'
];
DATOS.res={
 '1-1':T`$\vec L_{ab}=(0,-L,0),\ \vec L_{bc}=(0,0,L),\ \vec L_{cd}=(-L,L,0),\ \vec L_{da}=(L,0,-L)$`,
 '1-2':T`$\vec F_{ab}=0$ y $\vec F_{bc}=-0{,}040\,\hat\imath\ \text{N}$`,
 '1-3':T`$\vec F_{cd}=-0{,}040\,\hat k\ \text{N}$ y $\vec F_{da}=0{,}040(\hat\imath+\hat k)\ \text{N}$`,
 '1-4':T`$\vec F_{lazo}=\vec 0$`,
 '2-1':T`$t=0{,}50\ \text{cm}$, paralelo a $\vec B$`,
 '2-2':T`$B=\dfrac{V_H\,n\,e\,t}{I}$`,
 '2-3':T`$B\approx4{,}33\times10^{-5}\ \text{T}=43\ \mu\text{T}$`,
 '3-1':T`$I\,L\,B=\lambda\,L\,g$`,
 '3-2':T`$I=0{,}109\ \text{A}$`,
 '3-3':T`Corriente hacia la derecha`,
 '3-4':T`$v=9{,}13\times10^4\ \text{m/s}$`,
 '3-5':T`$r=\dfrac{m v}{q B}$`,
 '3-6':T`$r=1{,}98\ \text{cm}$`,
 '3-7':T`$E=vB$`,
 '3-8':T`$v=5{,}93\times10^7\ \text{m/s}$`,
 '3-9':T`$E=5{,}93\times10^5\ \text{V/m}$`,
 '3-10':T`$r=0{,}1305\ \text{m}$`,
 '3-11':T`$\varphi=60^\circ$`,
 '3-12':T`$d=2r\cos\theta=0{,}130\ \text{m}$`,
 '4-1':T`$t_1=41{,}7\ \text{ms}$`,
 '4-2':T`$\Phi=0{,}204\,t\ \text{Wb}$; luego $8{,}50\ \text{mWb}$`,
 '4-3':T`$|\varepsilon|=0{,}204\ \text{V}$; $0$ al estar dentro`,
 '4-4':T`$i=81{,}6\ \text{mA}$; luego $0$`,
 '4-5':T`Derecha o izquierda: $\varepsilon=0$; arriba o abajo: cambia el flujo`,
 '4-6':T`$\varepsilon=7{,}5\ \text{V}$ e $i=0{,}25\ \text{A}$`,
 '4-7':T`Arriba: antihoraria; abajo: horaria`,
 '5-1':T`$\vec F$ horizontal`,
 '5-2':T`$B=\dfrac{m g\tan\theta}{I L}$`,
 '5-3':T`$a=g\sin\theta$ hacia arriba`,
 '5-4':T`Sin velocidad límite`,
 '5-5':T`$\varepsilon_0=\dfrac{m g R\tan\theta}{B L}$`,
 '5-6':T`$i=\dfrac{2\varepsilon_0-B L v\cos\theta}{R}$`,
 '5-7':T`$a=g\sin\theta-k\,v$`,
 '5-8':T`$v(t)=v_{lím}\left(1-e^{-kt}\right)$`,
 '6-1':T`$B=\dfrac{\mu_0 N I}{\ell}$`,
 '6-2':T`$L=\dfrac{\mu_0N^2A}{\ell}$`,
 '6-3':T`$L=7{,}54\ \mu\text{H}$`,
 '6-4':T`$\varepsilon_2=2{,}70\ \text{mV}$`,
 '6-5':T`$M=0{,}40\ \text{H}$`,
 '7-1':T`$q''+\omega_0^2q=0$`,
 '7-2':T`$q=Q\cos\omega_0t$`,
 '7-3':T`$U_E+U_B=\dfrac{Q^2}{2C}$`,
 '7-4':T`$Q=C\,\varepsilon$`,
 '7-5':T`$f=1{,}00\ \text{MHz}$`,
 '7-6':T`$Q_{m\acute{a}x}=108\ \text{pC}$`,
 '7-7':T`$I_{m\acute{a}x}=0{,}68\ \text{mA}$`,
 '7-8':T`$Q_0=1{,}25\ \text{nC}$`,
 '7-9':T`Subamortiguado`,
 '7-10':T`$\alpha=277{,}8\ \text{s}^{-1}$ y $\omega'\approx4{,}714\times10^6\ \text{rad/s}$`,
 '7-11':T`$q(t)\approx1{,}25\ \text{nC}\,e^{-277{,}8t}\cos(4{,}714\times10^6t)$`,
 '7-12':T`$T=1{,}33\ \mu\text{s}$ y $\tau=3{,}6\ \text{ms}$`,
 '8-1':T`$X_L=15{,}08\ \Omega,\ X_C=10{,}01\ \Omega,\ X=5{,}07\ \Omega$`,
 '8-2':T`$Z=7{,}12\ \Omega$ y $\varphi=45{,}4^\circ$`,
 '8-3':T`$i(t)=43{,}7\sin(377t-45{,}4^\circ)\ \text{A}$`,
 '8-4':T`$I_{rms}=30{,}9\ \text{A}$`,
 '8-5':T`$f=1{,}59\ \text{kHz}$`,
 '9-1':T`Ideas clave de inducción`,
 '9-2':T`Ideas clave de inductancia y circuitos`,
 '9-3':T`Ideas clave de materiales y máquinas`,
 '9-4':T`Verdadero o falso con su idea clave`
};
DATOS.calent=[
 {q:T`¿A cuántos faradios equivalen $9{,}0\ \text{pF}$?`,ops:['9,0×10⁻¹² F','9,0×10⁻⁶ F','9,0×10⁻⁹ F'],ok:0,
  msg:['pF significa pico: $10^{-12}$.','Eso es $\\mu\\text{F}$ ($10^{-6}$), no pF.','Eso es nF ($10^{-9}$), no pF.']},
 {q:T`$\vec B$ entra a la página y el flujo aumenta: ¿qué sentido tiene la corriente inducida?`,ops:['Antihorario','Horario','No hay corriente'],ok:0,
  msg:['Lenz: la corriente genera un campo que sale de la página y se opone al aumento.','Con flujo creciente hacia dentro, la corriente inducida produce un campo que sale; eso es antihorario.','Hay corriente porque el flujo cambia.']},
 {q:T`Si la frecuencia aumenta, ¿qué pasa con $X_C=\dfrac{1}{\omega C}$?`,ops:['Disminuye','Aumenta','No cambia'],ok:0,
  msg:['$\\omega$ está en el denominador: al subir la frecuencia, $X_C$ baja.','Es $X_L=\\omega L$ la que aumenta con la frecuencia.','Depende de $\\omega$, así que sí cambia.']},
 {q:T`En un solenoide, si $N$ se duplica, ¿cuántas veces crece $L$?`,ops:['4 veces','2 veces','No cambia'],ok:0,
  msg:['$L\\propto N^2$: al duplicar $N$, se cuadruplica.','Sería así si $L$ fuera proporcional a $N$, pero depende de $N^2$.','$L$ depende de $N$ y del área, así que sí cambia.']}
];


/* ------------- Formulario y teoría (página «Formulario», antes de la resolución) ------------- */
DATOS.formulario = {
 intro:T`Todo lo que necesitas para la PC4, ordenado por familia de problemas. Cada tarjeta trae la fórmula y cuándo usarla; los botones te llevan al tipo donde se aplica.`,
 secciones:[
  {t:'Fuerzas magnéticas', neon:'#00C8FF', usa:[1,2,3], idea:T`Un campo magnético solo actúa sobre cargas en movimiento. La fuerza es perpendicular a $\vec v$ y a $\vec B$, por eso no hace trabajo: cambia la dirección de la velocidad, no su rapidez.`,
   items:[
    {t:'Fuerza sobre una carga', f:T`\vec F=q\,\vec v\times\vec B\qquad F=q\,v\,B\sin\theta`, n:T`El sentido sale de la regla de la mano derecha (de $\vec v$ hacia $\vec B$). Con carga negativa, el sentido se invierte.`},
    {t:'Trayectoria circular', f:T`r=\dfrac{m\,v}{q\,B}\qquad \omega=\dfrac{q\,B}{m}\qquad T=\dfrac{2\pi m}{q\,B}`, n:T`Vale con $\vec v\perp\vec B$. El periodo no depende de la rapidez.`},
    {t:'Partícula acelerada por un potencial', f:T`q\,V=\tfrac12\,m\,v^2\ \Rightarrow\ v=\sqrt{\dfrac{2\,q\,V}{m}}`, n:T`Primero energía para hallar $v$ y luego el radio.`},
    {t:'Selector de velocidades', f:T`q\,E=q\,v\,B\ \Rightarrow\ v=\dfrac{E}{B}`, n:T`La carga se cancela: sirve para cualquier partícula.`},
    {t:'Fuerza sobre un conductor', f:T`\vec F=I\,\vec L\times\vec B\qquad F=I\,L\,B\sin\theta`, n:T`$\vec L$ apunta en el sentido de la corriente. Si $\vec L\parallel\vec B$, $F=0$. En un tramo oblicuo solo cuenta la componente perpendicular a $\vec B$.`},
    {t:'Lazo cerrado en campo uniforme', f:T`\vec F_{neta}=I\left(\oint d\vec L\right)\times\vec B=\vec 0`, n:T`Cada tramo sufre fuerza, pero la suma es cero. Úsalo para comprobar.`},
    {t:'Momento dipolar y torque de una espira', f:T`\vec\mu=N\,I\,\vec A\qquad \vec\tau=\vec\mu\times\vec B\qquad \tau=N\,I\,A\,B\sin\theta`, n:T`Es el principio del motor eléctrico.`},
    {t:'Efecto Hall', f:T`V_H=\dfrac{I\,B}{n\,e\,t}\ \Rightarrow\ B=\dfrac{V_H\,n\,e\,t}{I}`, n:T`$t$ es el espesor medido a lo largo de $\vec B$. El ancho se cancela. El signo de $V_H$ revela el signo de los portadores.`}
   ]},
  {t:'Inducción electromagnética', neon:'#8DE000', usa:[4,5,9], idea:T`Una fem se induce cuando cambia el flujo magnético a través de un circuito: por $B$, por el área o por el ángulo. Si el flujo es constante, no hay fem aunque la espira se mueva.`,
   items:[
    {t:'Flujo magnético', f:T`\Phi_B=\int\vec B\cdot d\vec A=B\,A\cos\theta`, n:T`Unidad: $1\ \text{Wb}=1\ \text{T}\cdot\text{m}^2$. Con campo uniforme, solo cuenta el área que está dentro del campo.`},
    {t:'Ley de Faraday', f:T`\varepsilon=-N\,\dfrac{d\Phi_B}{dt}`, n:T`$N$ es el número de vueltas. Da el valor de la fem.`},
    {t:'Ley de Lenz', f:T`\text{la corriente inducida se opone al cambio de flujo}`, n:T`Da el sentido. Flujo que aumenta: el campo inducido apunta contrario al externo. Flujo que disminuye: apunta igual.`},
    {t:'Fem de movimiento', f:T`\varepsilon=B\,L\,v\qquad \varepsilon=(\vec v\times\vec B)\cdot\vec L`, n:T`Barra de longitud $L$ que se mueve con $\vec v\perp\vec B$ y $\vec v\perp\vec L$. Si $\vec v$ es paralela a la barra, $\varepsilon=0$.`},
    {t:'Corriente, potencia y frenado', f:T`i=\dfrac{\varepsilon}{R}\qquad P=i^2R\qquad F=\dfrac{B^2L^2v}{R}`, n:T`La fuerza magnética sobre la barra se opone al movimiento. Con una batería, la barra alcanza una velocidad límite.`},
    {t:'Generador de CA', f:T`\varepsilon=N\,B\,A\,\omega\sin\omega t`, n:T`Una bobina que gira en un campo uniforme. El motor es el mismo dispositivo al revés.`},
    {t:'Campo eléctrico inducido', f:T`\oint\vec E\cdot d\vec l=-\dfrac{d\Phi_B}{dt}`, n:T`El campo inducido no es conservativo: sus líneas son cerradas.`}
   ]},
  {t:'Inductancia', neon:'#FFC400', usa:[6], idea:T`Una bobina se opone a los cambios de corriente. La inductancia $L$ mide cuánto flujo propio produce por cada amperio; la mutua $M$, cuánto flujo de una bobina atraviesa a otra.`,
   items:[
    {t:'Autoinductancia y fem', f:T`L=\dfrac{N\,\Phi_B}{I}\qquad \varepsilon=-L\,\dfrac{dI}{dt}`, n:T`Si te dan el flujo por vuelta, multiplica por $N$. Unidad: $1\ \text{H}=1\ \text{Wb/A}$.`},
    {t:'Solenoide largo', f:T`B=\mu_0\,\dfrac{N}{\ell}\,I\qquad L=\dfrac{\mu_0N^2A}{\ell}`, n:T`Con $\mu_0=4\pi\times10^{-7}\ \text{T}\cdot\text{m/A}$. $L\propto N^2$: al duplicar $N$, se cuadruplica.`},
    {t:'Inductancia mutua', f:T`M=\dfrac{N_2\,\Phi_{21}}{I_1}\qquad \varepsilon_2=-M\,\dfrac{dI_1}{dt}`, n:T`Es simétrica: $M_{12}=M_{21}$.`},
    {t:'Energía magnética', f:T`U_B=\tfrac12\,L\,I^2\qquad u_B=\dfrac{B^2}{2\mu_0}`, n:T`La energía vive en el campo magnético.`},
    {t:'Circuito RL', f:T`I(t)=\dfrac{\varepsilon}{R}\left(1-e^{-t/\tau}\right)\qquad \tau=\dfrac{L}{R}`, n:T`Al desconectar la fuente, $I(t)=I_0\,e^{-t/\tau}$.`},
    {t:'Inductor en CD y en CA', f:T`X_L=\omega L`, n:T`En CD estacionaria es un cable. En CA su oposición crece con la frecuencia.`}
   ]},
  {t:'Circuitos LC y RLC sin fuente', neon:'#FF3DCB', usa:[7], idea:T`La energía oscila entre el campo eléctrico del condensador y el campo magnético de la bobina. Con resistencia, parte se disipa y la oscilación se amortigua.`,
   items:[
    {t:'Circuito LC', f:T`q''+\omega_0^2\,q=0\qquad \omega_0=\dfrac{1}{\sqrt{LC}}\qquad f=\dfrac{\omega_0}{2\pi}`, n:T`Es un oscilador armónico, igual que masa-resorte.`},
    {t:'Carga, corriente y energía', f:T`q=Q\cos\omega_0t\qquad i=-Q\,\omega_0\sin\omega_0t\qquad U_E+U_B=\dfrac{Q^2}{2C}`, n:T`Cuando $q$ es máxima, $i=0$, y al revés. $I_{m\acute{a}x}=Q\,\omega_0$.`},
    {t:'Carga con batería', f:T`Q=C\,\varepsilon\qquad I_{m\acute{a}x}=\varepsilon\sqrt{\dfrac{C}{L}}`, n:T`La batería fija la carga inicial; luego se descarga sobre $L$.`},
    {t:'RLC sin fuente', f:T`L\,q''+R\,q'+\dfrac{q}{C}=0\qquad \alpha=\dfrac{R}{2L}`, n:T`Decide el régimen comparando $R$ con $2\sqrt{L/C}$.`},
    {t:'Subamortiguado (R pequeña)', f:T`q(t)=Q_0\,e^{-\alpha t}\cos(\omega' t+\phi)\qquad \omega'=\sqrt{\omega_0^2-\alpha^2}`, n:T`Oscila con amplitud decreciente. Constante de tiempo: $\tau=1/\alpha$.`},
    {t:'Crítico y sobreamortiguado', f:T`R=2\sqrt{L/C}\quad\text{(crítico)}\qquad R>2\sqrt{L/C}\quad\text{(sobre)}`, n:T`No oscilan: la carga decae sin cruzar el cero (el crítico, lo más rápido).`},
    {t:'Analogía con masa-resorte', f:T`L\leftrightarrow m\quad R\leftrightarrow b\quad \tfrac1C\leftrightarrow k\quad q\leftrightarrow x\quad i\leftrightarrow v`, n:T`LC es MAS; RLC es movimiento amortiguado; con fem armónica, forzado.`}
   ]},
  {t:'RLC en serie con fuente de CA', neon:'#FF8A00', usa:[8], idea:T`Con una fuente senoidal, la corriente va a la misma frecuencia pero desfasada. Los instrumentos de CA miden valores eficaces.`,
   items:[
    {t:'Reactancias e impedancia', f:T`X_L=\omega L\quad X_C=\dfrac{1}{\omega C}\quad X=X_L-X_C\quad Z=\sqrt{R^2+X^2}`, n:T`Con $\omega=2\pi f$. Sigue el orden: $\omega$, $X_L$, $X_C$, $X$, $Z$.`},
    {t:'Fase y corriente', f:T`\tan\varphi=\dfrac{X}{R}\qquad I_{m\acute{a}x}=\dfrac{\varepsilon_{m\acute{a}x}}{Z}\qquad i=I_{m\acute{a}x}\sin(\omega t-\varphi)`, n:T`$X>0$ (inductivo): la corriente se atrasa. $X<0$ (capacitivo): se adelanta.`},
    {t:'Valores eficaces', f:T`I_{rms}=\dfrac{I_{m\acute{a}x}}{\sqrt2}\qquad V_{rms}=\dfrac{V_{m\acute{a}x}}{\sqrt2}\qquad I_{rms}=\dfrac{V_{rms}}{Z}`, n:T`Una red de $220\ \text{V}$ se da en valor eficaz. El amperímetro marca $I_{rms}$.`},
    {t:'Potencia', f:T`P=I_{rms}\,V_{rms}\cos\varphi=I_{rms}^2\,R`, n:T`Solo la resistencia disipa potencia promedio.`},
    {t:'Resonancia', f:T`\omega_0=\dfrac{1}{\sqrt{LC}}\ \Rightarrow\ X=0,\ Z=R,\ I\ \text{máxima}`, n:T`Es la misma frecuencia del LC libre.`},
    {t:'Desfase en cada elemento', f:T`\text{R: en fase}\quad \text{L: } i\ \text{atrasa }90^\circ\quad \text{C: } i\ \text{adelanta }90^\circ`, n:T`Por eso $X_L$ y $X_C$ se restan.`}
   ]},
  {t:'Ideas para las preguntas conceptuales', neon:'#B05CFF', usa:[9], idea:T`Responde con la idea central y un ejemplo concreto; no copies la definición.`,
   items:[
    {t:'Ecuaciones de Maxwell (forma integral)', f:T`\oint\vec E\cdot d\vec A=\dfrac{q}{\varepsilon_0}\quad \oint\vec B\cdot d\vec A=0\quad \oint\vec E\cdot d\vec l=-\dfrac{d\Phi_B}{dt}\quad \oint\vec B\cdot d\vec l=\mu_0\left(I+\varepsilon_0\dfrac{d\Phi_E}{dt}\right)`, n:T`Gauss eléctrica, Gauss magnética, Faraday y Ampère-Maxwell. Un $B$ variable induce $E$ y un $E$ variable induce $B$.`},
    {t:'Ciclo de histéresis', f:T`M_s\ \text{(saturación)}\qquad M_r\ \text{(remanencia, }H=0)\qquad H_c\ \text{(coercitividad, }M=0)`, n:T`El área del lazo es la energía perdida por ciclo en cada recorrido.`},
    {t:'Generador y motor', f:T`\text{generador: }\varepsilon=NBA\omega\sin\omega t\qquad \text{motor: }\tau=NIAB\sin\theta`, n:T`Generador: un agente externo gira la bobina. Motor: la corriente produce el giro; el conmutador mantiene el sentido.`}
   ]},
  {t:'Constantes y unidades', neon:'#2B7BFF', usa:[],
   items:[
    {t:'Constantes', f:T`\begin{gathered}\mu_0=4\pi\times10^{-7}\ \tfrac{\text{T}\cdot\text{m}}{\text{A}}\quad e=1{,}602\times10^{-19}\ \text{C}\\ m_e=9{,}109\times10^{-31}\ \text{kg}\quad m_p=1{,}673\times10^{-27}\ \text{kg}\quad g=9{,}8\ \tfrac{\text{m}}{\text{s}^2}\end{gathered}`, n:T`Confirma con tu docente el valor de $g$ y los redondeos.`},
    {t:'Prefijos', f:T`\text{p}=10^{-12}\quad \text{n}=10^{-9}\quad \mu=10^{-6}\quad \text{m}=10^{-3}\quad \text{k}=10^{3}\quad \text{M}=10^{6}`, n:T`Convierte antes de reemplazar: cm a m, cm² a m² ($10^{-4}$), keV a J ($1{,}602\times10^{-16}$ por keV).`},
    {t:'Unidades equivalentes', f:T`1\ \text{T}=1\ \tfrac{\text{N}}{\text{A}\cdot\text{m}}\quad 1\ \text{Wb}=1\ \text{T}\cdot\text{m}^2\quad 1\ \text{H}=1\ \tfrac{\text{Wb}}{\text{A}}=1\ \tfrac{\text{V}\cdot\text{s}}{\text{A}}\quad 1\ \text{F}=1\ \tfrac{\text{C}}{\text{V}}`, n:T`Sirven para comprobar el resultado.`}
   ]}
 ]
};

/* <<<<<<<<<< FIN ZONA 1 <<<<<<<<<< */

/* >>>>>>>>>> ZONA 2 · PRÁCTICA DEL CURSO <<<<<<<<<< */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r){for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=arr[i];arr[i]=arr[j];arr[j]=t}return arr}
function pick(pool,seed){const r=mulberry32(seed);const idx=Math.floor(r()*pool.length);return {i:pool[idx],idx:idx,r:r}}
function armar(raw,r){
  return raw.map(function(b){
    const ops=shuffle(b.ops.map(function(o){return {ok:!!o.ok,html:o.html,err:o.err||'',msg:o.msg||'',ver:o.ver||null}}),r);
    const okO=b.ops.filter(function(o){return o.ok})[0];
    return {titulo:b.titulo,intro:b.intro,pista:b.pista,opciones:ops,okMsg:okO.okMsg,reveal:okO.reveal,okHtml:okO.html};
  });
}
function parseNum(s){s=String(s).trim().replace(/[−–—]/g,'-').replace(/\s+/g,'');if(!s)return NaN;
  if(/^[+-]?\d+([.,]\d+)?$/.test(s))return parseFloat(s.replace(',','.'));
  const m=s.match(/^([+-]?\d+(?:[.,]\d+)?)\/([+-]?\d+(?:[.,]\d+)?)$/);
  if(m){const dd=parseFloat(m[2].replace(',','.'));if(dd===0)return NaN;return parseFloat(m[1].replace(',','.'))/dd}
  return NaN}
/* respuesta numérica: acepta 5, −0,5, 0.5, 1/2 y «B = 5» (también con unidades al final: 43 μT, 43 mA) */
function parseUno(txt){const n=parseNum(String(txt).replace(/^\s*[A-Za-zμ_|]\w*\s*=\s*/,'').replace(/\s*(μT|mT|T|cm|mA|mH|μH|A|mN|N|pC|ms|Ω|V|kHz|MHz)\s*$/,''));return isNaN(n)?null:[n]}
const MSG_FORMATO='No pude leer eso como un número. Escríbelo así: 43,3 o 43.3 (sin unidades está bien). Este intento no cuenta.';
/* texto con coma decimal; en matemáticas, con {,} */
function c3(x,d){return String(+Number(x).toPrecision(d||3)).replace('.',',')}
function m3(x,d){return c3(x,d).replace(',','{,}')}
/* clasificador con tolerancia relativa: casos = [{x, err, msg}] */
function clasf(res,v,casos,parcial,tol){
  if(!v)return {tipo:'formato',msg:MSG_FORMATO};
  const x=v[0],t=tol||0.02;
  if(Math.abs(x-res)<=t*Math.abs(res))return {tipo:'ok'};
  for(let k=0;k<casos.length;k++){const y=casos[k].x;if(Math.abs(x-y)<=Math.max(t,0.02)*Math.abs(y))return {tipo:'cerca',err:casos[k].err,msg:casos[k].msg}}
  if(Math.abs(x-res)<=0.1*Math.abs(res))return {tipo:'cerca',err:'Redondeo',msg:'Vas cerca, revisa el redondeo o las cifras que usaste.'};
  return {tipo:'error',err:'Cálculo',msg:parcial};
}
function respU(ph,tex){return {placeholder:ph,parse:parseUno,tex:function(v){return tex.replace('#',m3(v[0],4))},msg:'Todavía no se lee como número.'}}

const PLANTILLAS=[];
const E_=1.602e-19, G_=9.8, MU0=4*Math.PI*1e-7;

/* ============ Tipo A: fuerza sobre un segmento de un lazo en el cubo ============ */
const A_POOL=[[4,0.30,0.010],[5,0.40,0.020],[6,0.30,0.020],[5,0.50,0.020],[8,0.40,0.010],[4,0.50,0.030],[6,0.40,0.025],[3,0.50,0.040]].map(function(a){const F=a[0]*a[1]*a[2]*1000;return {I:a[0],L:a[1],B:a[2],Lc:c3(a[1]*100),Lt:m3(a[1]*100),Bt:m3(a[2]),F:F,Fd:F*Math.SQRT2}});
PLANTILLAS.push({
 id:1, vn:'|F_cd|', nombre:'Fuerza sobre un tramo del lazo', min:8, ej:1, pool:A_POOL,
 respuesta:respU('|F| en mN …','|\\vec F_{cd}|=#\\ \\text{mN}'),
 resumen:'Fuerza magnética sobre un tramo diagonal de un lazo con corriente en un cubo.',
 enunciado:function(i){return T`Un lazo $abcd$ se apoya en un cubo de $${i.Lc}\ \text{cm}$ de lado, con $a=(L,L,0)$, $b=(L,0,0)$, $c=(L,0,L)$ y $d=(0,L,L)$. Circula $I=${i.I}\ \text{A}$ en el sentido $a\to b\to c\to d\to a$, en un campo $\vec B=${i.Bt}\ \hat\jmath\ \text{T}$. Halla el módulo de la fuerza sobre el tramo $cd$, en mN.`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿cómo escribes el tramo cd como vector?',intro:T`Recuerda que el vector va del punto inicial al final, en el sentido de la corriente.`,
    ops:[
     {ok:1,html:T`$\vec L_{cd}=(-L,\,L,\,0)$`,okMsg:'Es el punto final menos el inicial: $d-c=(0-L,\,L-0,\,L-L)$.',reveal:T`$d-c=(-L,\,L,\,0)$.`},
     {html:T`$\vec L_{cd}=(L,\,-L,\,0)$`,err:'Sentido invertido',msg:'Ese vector va de $d$ a $c$, contra la corriente.',ver:[1,1]},
     {html:T`$\vec L_{cd}=(-L,\,0,\,L)$`,err:'Coordenadas mal restadas',msg:'Revisa $c=(L,0,L)$ y $d=(0,L,L)$: la $y$ cambia y la $z$ no.',ver:[1,1]}],
    pista:'Resta las coordenadas de d y de c, una por una.'},
   {titulo:'Paso 2: ¿qué parte del tramo aporta a la fuerza?',intro:T`El tramo es diagonal respecto de $\vec B$, que apunta en $y$.`,
    ops:[
     {ok:1,html:T`Solo la componente perpendicular a $\vec B$: $-L\,\hat\imath$.`,okMsg:'La componente paralela a $\vec B$ no produce fuerza.',reveal:T`$\vec L_{cd}\times\vec B$ solo recibe aporte de $-L\,\hat\imath$.`},
     {html:T`Toda la diagonal, de longitud $\sqrt2\,L$.`,err:'Sin proyectar',msg:'Una parte del tramo es paralela a $\vec B$ y no cuenta.',ver:[1,3]},
     {html:T`La componente a lo largo de $y$, $L\,\hat\jmath$.`,err:'Componente paralela',msg:'Esa es justo la que es paralela a $\vec B$: su fuerza es cero.',ver:[1,3]}],
    pista:'Piensa en qué pasa con la parte de un cable que va paralela al campo.'},
   {titulo:'Paso 3: ¿cuánta fuerza hay sobre el tramo ab?',intro:T`El tramo $ab$ va de $(L,L,0)$ a $(L,0,0)$.`,
    ops:[
     {ok:1,html:T`Cero, porque $ab\parallel\vec B$.`,okMsg:'Con $\vec L\parallel\vec B$ el producto vectorial es cero.',reveal:T`$\vec F_{ab}=I\,\vec L_{ab}\times\vec B=\vec 0$.`},
     {html:T`$I\,L\,B$, la máxima posible.`,err:'Paralelo no es máximo',msg:'La fuerza es máxima cuando $\vec L\perp\vec B$, no cuando son paralelos.',ver:[1,2]},
     {html:T`$I\,L\,B\sin45^\circ$.`,err:'Ángulo inventado',msg:'El tramo está justo sobre la dirección de $\vec B$: el ángulo es $0^\circ$.',ver:[1,2]}],
    pista:'¿Hacia dónde apunta ab y hacia dónde apunta B?'},
   {titulo:'Paso 4: ¿qué esperas de la suma de las cuatro fuerzas?',intro:T`Antes de dar el módulo de $cd$, comprueba una propiedad del lazo completo.`,
    ops:[
     {ok:1,html:T`Cero, porque es un lazo cerrado en un campo uniforme.`,okMsg:'Es una buena comprobación al terminar.',reveal:T`$\vec F=I\,(\oint d\vec L)\times\vec B=\vec 0$.`},
     {html:T`La suma de los módulos de los cuatro tramos.`,err:'Sumar módulos',msg:'Las fuerzas son vectores: se suman con su dirección.',ver:[1,4]},
     {html:T`$4\,I\,L\,B$, porque hay cuatro lados.`,err:'Contar lados',msg:'No es el número de lados lo que decide: importan las direcciones.',ver:[1,4]}],
    pista:'Piensa en cuánto vale la suma de los vectores $d\vec L$ al dar la vuelta completa.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: módulo de la fuerza sobre $cd$, en mN (por ejemplo, $${m3(i.F*0.9)}$).`},
 ayuda:function(i){return T`Solo cuenta $-L\,\hat\imath$: $|\vec F_{cd}|=I\,L\,B$.`},
 clasifica:function(i,v){return clasf(i.F,v,[{x:i.Fd,err:'Sin proyectar',msg:'Vas cerca: usaste la diagonal completa. Solo cuenta la componente perpendicular a $\\vec B$.'},{x:0,err:'Paralelo no es máximo',msg:'Ese cero corresponde al tramo $ab$, no a $cd$.'}],'No coincide. Revisa cuál componente de $cd$ es perpendicular a $\\vec B$.')},
 resultado:function(i){return [i.F]},
 solucion:function(i){return [
  T`$\vec L_{cd}=(-L,L,0)$; solo $-L\,\hat\imath$ es perpendicular a $\vec B=B\,\hat\jmath$.`,
  T`$|\vec F_{cd}|=I\,L\,B=(${i.I})(${m3(i.L)})(${m3(i.B)})=${m3(i.F)}\ \text{mN}$.`,
  T`Comprobación: con la diagonal completa saldría $${m3(i.Fd)}\ \text{mN}$, un factor $\sqrt2$ mayor.`]}
});

/* ============ Tipo B: efecto Hall ============ */
const NE_=8.48e28*E_;
const B_POOL=[[5.1,0.50,8.0],[3.2,0.60,5.0],[4.0,0.40,5.0],[6.0,0.30,6.0],[7.5,0.40,10],[4.5,0.60,8.0],[3.0,0.50,4.0],[6.0,0.50,10]].map(function(a){const B=a[0]*1e-12*NE_*a[1]*1e-2/a[2]*1e6;return {V:a[0],t:a[1],I:a[2],B:B,Vt:m3(a[0]),tt:m3(a[1]),It:m3(a[2])}});
PLANTILLAS.push({
 id:2, vn:'B', nombre:'Efecto Hall', min:6, ej:2, pool:B_POOL,
 respuesta:respU('B en μT …','B=#\\ \\mu\\text{T}'),
 resumen:'Hallar un campo magnético a partir del voltaje Hall, la corriente y el espesor.',
 enunciado:function(i){return T`Una barra de cobre de $${i.tt}\ \text{cm}$ de espesor lleva $I=${i.It}\ \text{A}$ y, con su plano perpendicular a $\vec B$, produce un voltaje Hall de $${i.Vt}\ \text{pV}$. Con $n=8{,}48\times10^{28}\ \text{electrones/m}^3$, ¿cuánto vale $B$, en $\mu\text{T}$?`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿qué longitud es la $t$ del voltaje Hall?',intro:T`La barra tiene largo, ancho y espesor; el plano de la barra es perpendicular a $\vec B$.`,
    ops:[
     {ok:1,html:T`El espesor, que va a lo largo de $\vec B$.`,okMsg:'El ancho se cancela en la deducción; queda el espesor.',reveal:T`$t=${i.tt}\ \text{cm}$.`},
     {html:T`El ancho $w$ de la barra.`,err:'Ancho en vez de espesor',msg:'El ancho se cancela y además no lo dan.',ver:[2,1]},
     {html:T`El largo de la barra.`,err:'Largo en vez de espesor',msg:'El largo no interviene en el voltaje Hall.',ver:[2,1]}],
    pista:'¿Qué dimensión te dan en el enunciado?'},
   {titulo:'Paso 2: ¿cómo queda $B$ despejada?',intro:T`Partes de $V_H=\dfrac{I\,B}{n\,e\,t}$.`,
    ops:[
     {ok:1,html:T`$B=\dfrac{V_H\,n\,e\,t}{I}$`,okMsg:'Se pasan $n\,e\,t$ multiplicando y $I$ dividiendo.',reveal:T`$B=\dfrac{V_H\,n\,e\,t}{I}$.`},
     {html:T`$B=V_H\,n\,e\,t\,I$`,err:'Corriente al revés',msg:'En $V_H=\dfrac{I\,B}{n\,e\,t}$ la $I$ multiplica a $B$, así que al despejar pasa dividiendo.',ver:[2,2]},
     {html:T`$B=\dfrac{V_H\,n\,e}{I\,t}$`,err:'Espesor al revés',msg:'El espesor multiplica: $V_H=\dfrac{I\,B}{n\,e\,t}$ lo tiene en el denominador, así que pasa multiplicando.',ver:[2,2]}],
    pista:'Mira dónde está $B$ en la fórmula y pasa lo demás al otro lado.'},
   {titulo:'Paso 3: ¿qué haces con las unidades antes de calcular?',intro:T`Tienes $V_H$ en pV y $t$ en cm.`,
    ops:[
     {ok:1,html:T`Paso pV a V ($10^{-12}$) y cm a m ($10^{-2}$).`,okMsg:'Todo en el SI para que $B$ salga en teslas.',reveal:T`$V_H=${i.Vt}\times10^{-12}\ \text{V}$ y $t=${i.tt}\times10^{-2}\ \text{m}$.`},
     {html:T`Dejo $t$ en cm y solo convierto el voltaje.`,err:'Unidades sin convertir',msg:'Con $t$ en cm el resultado sale 100 veces mayor.',ver:[2,3]},
     {html:T`Paso cm a m con $10^{-3}$.`,err:'Prefijo equivocado',msg:'1 cm son $10^{-2}$ m, no $10^{-3}$.',ver:[2,3]}],
    pista:'Todo debe estar en V, A, m y T.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: $B$ en $\mu\text{T}$ (por ejemplo, $${m3(i.B*0.9)}$).`},
 ayuda:function(i){return T`$B=\dfrac{V_H\,n\,e\,t}{I}$ con $t$ en metros; el resultado queda en teslas y se pasa a $\mu\text{T}$.`},
 clasifica:function(i,v){return clasf(i.B,v,[{x:i.B*100,err:'Unidades sin convertir',msg:'Vas cerca: dejaste el espesor en cm. Conviértelo a metros.'},{x:i.B*i.I*i.I,err:'Corriente al revés',msg:'Vas cerca: la corriente está multiplicando en vez de dividir.'}],'No coincide. Revisa el despeje y las unidades.')},
 resultado:function(i){return [i.B]},
 solucion:function(i){return [
  T`Espesor $t=${i.tt}\ \text{cm}=${m3(i.t*1e-2)}\ \text{m}$; el ancho se cancela.`,
  T`$B=\dfrac{V_H\,n\,e\,t}{I}$.`,
  T`$B=${m3(i.B)}\ \mu\text{T}$ (equivale a $${m3(i.B*1e-6)}\ \text{T}$).`]}
});

/* ============ Tipo C: ion acelerado en un campo magnético (C2) ============ */
const C_POOL=[[2.0,500,0.50],[3.2,833,0.92],[4.0,1000,0.80],[5.0,600,1.20],[6.7,1000,0.50],[3.2,400,0.80],[4.0,600,0.92],[5.0,1000,1.20]].map(function(a){const m=a[0]*1e-26,V=a[1],B=a[2];const v=Math.sqrt(2*E_*V/m);const r=m*v/(E_*B)*100;return {m:a[0],V:V,B:B,v:v,r:r,mt:m3(a[0]),Bt:m3(a[2])}});
PLANTILLAS.push({
 id:3, vn:'r', nombre:'Ion acelerado en un campo B', min:8, ej:3, pool:C_POOL,
 respuesta:respU('r en cm …','r=#\\ \\text{cm}'),
 resumen:'Un ion se acelera con un potencial y describe una circunferencia en un campo magnético.',
 enunciado:function(i){return T`Un ion de una sola carga positiva y masa $${i.mt}\times10^{-26}\ \text{kg}$ se acelera desde el reposo con $${i.V}\ \text{V}$ y entra perpendicular a un campo $B=${i.Bt}\ \text{T}$. ¿Cuál es el radio de su trayectoria, en cm?`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿cómo obtienes la velocidad del ion?',intro:T`Parte del reposo y gana energía al atravesar el potencial.`,
    ops:[
     {ok:1,html:T`$q\,V=\tfrac12\,m\,v^2$`,okMsg:'La energía eléctrica se convierte en cinética.',reveal:T`$v=\sqrt{\dfrac{2\,q\,V}{m}}=${m3(i.v)}\ \text{m/s}$.`},
     {html:T`$q\,V=m\,v^2$`,err:'Falta el ½',msg:'La energía cinética es $\tfrac12\,m\,v^2$.',ver:[3,4]},
     {html:T`$v=\dfrac{V}{B}$`,err:'Confundir con el selector',msg:'Esa relación sale de equilibrar fuerzas en un selector de velocidades, que aquí no hay.',ver:[3,4]}],
    pista:'El potencial acelerador se convierte en energía cinética.'},
   {titulo:'Paso 2: ¿qué fuerza hace de centrípeta?',intro:T`El ion entra perpendicular a $\vec B$.`,
    ops:[
     {ok:1,html:T`$q\,v\,B=\dfrac{m\,v^2}{r}$`,okMsg:'La fuerza magnética apunta al centro y no hace trabajo.',reveal:T`$q\,v\,B=\dfrac{m\,v^2}{r}$.`},
     {html:T`$q\,E=q\,v\,B$`,err:'Selector, no hay E',msg:'Aquí no hay campo eléctrico dentro de la región: solo actúa la fuerza magnética.',ver:[3,5]},
     {html:T`$q\,v\,B=m\,g$`,err:'Equilibrio con el peso',msg:'El peso es despreciable y no es lo que curva la trayectoria.',ver:[3,5]}],
    pista:'Piensa en qué fuerza apunta al centro de la circunferencia.'},
   {titulo:'Paso 3: ¿qué fórmula da el radio?',intro:T`De la igualdad anterior, despeja $r$.`,
    ops:[
     {ok:1,html:T`$r=\dfrac{m\,v}{q\,B}$`,okMsg:'Mayor velocidad o masa dan una circunferencia más grande.',reveal:T`$r=\dfrac{m\,v}{q\,B}=${m3(i.r)}\ \text{cm}$.`},
     {html:T`$r=\dfrac{q\,B}{m\,v}$`,err:'Cociente invertido',msg:'Un ion más pesado describe un radio mayor, no menor.',ver:[3,5]},
     {html:T`$r=\dfrac{m\,v\,B}{q}$`,err:'B en el lugar equivocado',msg:'A más campo, la trayectoria se cierra: $B$ está dividiendo.',ver:[3,5]}],
    pista:'Si $B$ aumenta, ¿el radio crece o se achica?'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: radio en cm (por ejemplo, $${m3(i.r*0.9)}$). Usa $e=1{,}602\times10^{-19}\ \text{C}$.`},
 ayuda:function(i){return T`$v=\sqrt{2\,e\,V/m}$ y luego $r=m\,v/(e\,B)$.`},
 clasifica:function(i,v){return clasf(i.r,v,[{x:i.r/Math.SQRT2,err:'Falta el ½',msg:'Vas cerca: usaste $qV=mv^2$ sin el ½.'},{x:2*i.r,err:'Diámetro por radio',msg:'Vas cerca: ese valor es el diámetro de la circunferencia.'}],'No coincide. Revisa la velocidad y el radio paso a paso.')},
 resultado:function(i){return [i.r]},
 solucion:function(i){return [
  T`$v=\sqrt{\dfrac{2\,e\,V}{m}}=${m3(i.v)}\ \text{m/s}$.`,
  T`$r=\dfrac{m\,v}{e\,B}=${m3(i.r)}\ \text{cm}$.`,
  T`Comprobación: $v\ll c$, así que el tratamiento no relativista es válido.`]}
});

/* ============ Tipo D: espira que entra a un campo (D1) ============ */
const D_POOL=[[5,10,2.4,1.7,2.5],[6,10,2.0,1.5,3.0],[8,12,1.5,1.2,2.0],[5,8,3.0,2.0,4.0],[4,10,2.5,1.6,2.0],[6,9,2.4,2.0,3.0],[10,15,1.2,1.5,3.0],[5,12,2.0,2.5,5.0]].map(function(a){const w=a[0]*1e-2,v=a[2],B=a[3],R=a[4];const i=B*w*v/R*1000;return {w:a[0],l:a[1],v:v,B:B,R:R,I:i,eps:B*w*v,t1:a[1]*1e-2/v*1000,wt:m3(a[0]),lt:m3(a[1]),vt:m3(v),Bt:m3(B),Rt:m3(a[3-0===3?4:4])}});
PLANTILLAS.push({
 id:4, vn:'i', nombre:'Espira que entra a un campo', min:8, ej:4, pool:D_POOL,
 respuesta:respU('i en mA …','i=#\\ \\text{mA}'),
 resumen:'Flujo, fem y corriente cuando una espira rectangular entra con velocidad constante a un campo.',
 enunciado:function(i){return T`Una espira rectangular de $${i.wt}\times${i.lt}\ \text{cm}$ y resistencia $R=${i.Rt}\ \Omega$ entra con $v=${i.vt}\ \text{m/s}$ a una región con $B=${i.Bt}\ \text{T}$ (hacia dentro de la página). El lado de $${i.wt}\ \text{cm}$ es el borde delantero. ¿Qué corriente circula mientras entra, en mA?`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿cómo cambia el flujo mientras entra?',intro:T`Solo cuenta la parte de la espira que ya está dentro del campo.`,
    ops:[
     {ok:1,html:T`$\Phi=B\,w\,(v\,t)$: crece de forma lineal con el tiempo.`,okMsg:'El área dentro crece como $w\cdot v\,t$.',reveal:T`$\Phi=B\,w\,v\,t$ mientras entra.`},
     {html:T`$\Phi=B\,w\,l$ desde el inicio.`,err:'Área total desde t = 0',msg:'Al principio casi nada de la espira está dentro del campo.',ver:[4,2]},
     {html:T`$\Phi=0$ siempre, porque $\vec B$ es uniforme.`,err:'Campo uniforme no es flujo nulo',msg:'El flujo cambia porque cambia el área dentro del campo.',ver:[4,2]}],
    pista:'¿Qué parte del área de la espira está dentro del campo en un instante?'},
   {titulo:'Paso 2: ¿cuánto vale la fem inducida?',intro:T`Aplica la ley de Faraday al flujo del paso anterior.`,
    ops:[
     {ok:1,html:T`$\varepsilon=B\,w\,v$`,okMsg:'La derivada de $B\,w\,v\,t$ es constante.',reveal:T`$\varepsilon=B\,w\,v=${m3(i.eps)}\ \text{V}$.`},
     {html:T`$\varepsilon=B\,l\,v$, con el lado largo.`,err:'Lado equivocado',msg:'El lado que cruza la frontera es el delantero, de $w$.',ver:[4,3]},
     {html:T`$\varepsilon=B\,w\,l\,v$`,err:'Área en vez de longitud',msg:'La fem de movimiento usa una longitud, no un área.',ver:[4,3]}],
    pista:'Deriva $\Phi$ respecto del tiempo.'},
   {titulo:'Paso 3: ¿qué corriente hay?',intro:T`Ya tienes la fem y la resistencia de la espira.`,
    ops:[
     {ok:1,html:T`$i=\dfrac{\varepsilon}{R}$`,okMsg:'Es la ley de Ohm aplicada a la espira.',reveal:T`$i=\dfrac{${m3(i.eps)}}{${i.Rt}}=${m3(i.I)}\ \text{mA}$.`},
     {html:T`$i=\varepsilon\,R$`,err:'Ohm al revés',msg:'La corriente es fem entre resistencia.',ver:[4,4]},
     {html:T`$i=\dfrac{\varepsilon}{R}$ también cuando está toda dentro.`,err:'Fem con flujo constante',msg:'Con la espira toda dentro, el flujo ya no cambia y $i=0$.',ver:[4,3]}],
    pista:'Ley de Ohm.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: corriente mientras entra, en mA (por ejemplo, $${m3(i.I*0.9)}$).`},
 ayuda:function(i){return T`$\varepsilon=B\,w\,v$ con el lado delantero, e $i=\varepsilon/R$.`},
 clasifica:function(i,v){return clasf(i.I,v,[{x:i.I*i.l/i.w,err:'Lado equivocado',msg:'Vas cerca: usaste el lado largo, y la fem usa el lado que cruza la frontera.'},{x:i.eps*1000,err:'Faltó dividir entre R',msg:'Vas cerca: ese valor es la fem en mV; falta dividir entre $R$.'}],'No coincide. Revisa el lado que entra y la ley de Ohm.')},
 resultado:function(i){return [i.I]},
 solucion:function(i){return [
  T`$\Phi=B\,w\,v\,t$ hasta $t_1=\dfrac{l}{v}=${m3(i.t1)}\ \text{ms}$.`,
  T`$\varepsilon=B\,w\,v=${m3(i.eps)}\ \text{V}$ mientras entra; luego $0$.`,
  T`$i=\dfrac{\varepsilon}{R}=${m3(i.I)}\ \text{mA}$, en sentido antihorario por la ley de Lenz.`]}
});

/* ============ Tipo E: barra en reposo sobre rieles inclinados (E1a) ============ */
const E_POOL=[[10,25,4,30],[15,20,5,37],[10,40,2,53],[20,50,5,60],[12,30,3,37],[25,40,5,53],[8,20,2,30],[16,25,4,60]].map(function(a){const m=a[0]*1e-3,L=a[1]*1e-2,I=a[2],th=a[3];const tn=Math.tan(th*Math.PI/180),sn=Math.sin(th*Math.PI/180);const B=m*G_*tn/(I*L)*1000;return {mg:a[0],Lc:a[1],I:I,th:th,B:B,Bs:m*G_*sn/(I*L)*1000,Bn:m*G_/(I*L)*1000}});
PLANTILLAS.push({
 id:5, vn:'B', nombre:'Barra en reposo sobre rieles inclinados', min:8, ej:5, pool:E_POOL,
 respuesta:respU('B en mT …','B=#\\ \\text{mT}'),
 resumen:'Campo vertical que mantiene en reposo a una barra con corriente sobre un plano inclinado.',
 enunciado:function(i){return T`Una barra de $${i.mg}\ \text{g}$ y $${i.Lc}\ \text{cm}$ de largo, con una corriente constante de $${i.I}\ \text{A}$, está sobre rieles sin rozamiento inclinados $${i.th}^\circ$. El campo $\vec B$ es vertical. ¿Qué $B$ la mantiene en reposo, en mT? (Usa $g=9{,}8\ \text{m/s}^2$ y una tolerancia de 5 %.)`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿hacia dónde apunta la fuerza magnética?',intro:T`La barra es horizontal y $\vec B$ es vertical.`,
    ops:[
     {ok:1,html:T`Horizontal, perpendicular a la barra y a $\vec B$.`,okMsg:'$\vec L\times\vec B$ es perpendicular a ambos.',reveal:T`$\vec F$ es horizontal, no paralela al plano.`},
     {html:T`Paralela al plano inclinado.`,err:'Fuerza a lo largo del plano',msg:'Eso ocurriría solo si $\vec B$ fuera perpendicular al plano.',ver:[5,1]},
     {html:T`Vertical, hacia arriba.`,err:'Fuerza vertical',msg:'Es perpendicular a $\vec B$, que ya es vertical.',ver:[5,1]}],
    pista:'El producto vectorial es perpendicular a los dos vectores.'},
   {titulo:'Paso 2: ¿cómo planteas el equilibrio a lo largo del plano?',intro:T`Proyecta cada fuerza sobre el plano.`,
    ops:[
     {ok:1,html:T`$I\,L\,B\cos\theta=m\,g\sin\theta$`,okMsg:'La fuerza horizontal se proyecta con $\cos\theta$.',reveal:T`$I\,L\,B\cos\theta=m\,g\sin\theta$.`},
     {html:T`$I\,L\,B=m\,g\sin\theta$`,err:'Sin proyectar la fuerza magnética',msg:'La fuerza magnética es horizontal: solo $\cos\theta$ de ella va a lo largo del plano.',ver:[5,2]},
     {html:T`$I\,L\,B\sin\theta=m\,g\cos\theta$`,err:'Seno y coseno cambiados',msg:'A lo largo del plano el peso aporta $m\,g\sin\theta$.',ver:[5,2]}],
    pista:'Compara con el caso del campo perpendicular al plano.'},
   {titulo:'Paso 3: ¿qué expresión da $B$?',intro:T`Despeja de la igualdad del paso anterior.`,
    ops:[
     {ok:1,html:T`$B=\dfrac{m\,g\tan\theta}{I\,L}$`,okMsg:'Los senos y cosenos forman la tangente.',reveal:T`$B=\dfrac{m\,g\tan\theta}{I\,L}=${m3(i.B)}\ \text{mT}$.`},
     {html:T`$B=\dfrac{m\,g\sin\theta}{I\,L}$`,err:'Sin proyectar la fuerza magnética',msg:'Faltó dividir entre $\cos\theta$.',ver:[5,2]},
     {html:T`$B=\dfrac{m\,g}{I\,L}$`,err:'Sin ángulo',msg:'Con ese valor la barra se sostendría sin plano; el ángulo cuenta.',ver:[5,2]}],
    pista:'Divide ambos lados entre $I\,L\cos\theta$.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: $B$ en mT (por ejemplo, $${m3(i.B*0.9)}$).`},
 ayuda:function(i){return T`$B=\dfrac{m\,g\tan\theta}{I\,L}$; convierte g a kg y cm a m.`},
 clasifica:function(i,v){return clasf(i.B,v,[{x:i.Bs,err:'Sin proyectar la fuerza magnética',msg:'Vas cerca: faltó proyectar la fuerza magnética (dividir entre $\\cos\\theta$).'},{x:i.Bn,err:'Sin ángulo',msg:'Vas cerca: no incluiste el ángulo.'}],'No coincide. Revisa el equilibrio a lo largo del plano.',0.05)},
 resultado:function(i){return [i.B]},
 solucion:function(i){return [
  T`A lo largo del plano: $I\,L\,B\cos\theta=m\,g\sin\theta$.`,
  T`$B=\dfrac{m\,g\tan\theta}{I\,L}=${m3(i.B)}\ \text{mT}$.`,
  T`Comprobación: con $B=0$ la barra bajaría con $a=-g\sin\theta$; con este $B$, $a=0$.`]}
});

/* ============ Tipo F: inductancia de un solenoide (F1) ============ */
const F_POOL=[[100,5.0,0.30],[200,8.0,0.50],[50,4.0,0.20],[400,10,1.0],[100,8.0,0.50],[200,5.0,0.30],[300,10,0.60],[150,6.0,0.40]].map(function(a){const L=MU0*a[0]*a[0]*a[2]*1e-4/(a[1]*1e-2)*1e6;return {N:a[0],l:a[1],A:a[2],L:L,Ll:L*1e-2,Ln:L/a[0],lt:m3(a[1]),At:m3(a[2])}});
PLANTILLAS.push({
 id:6, vn:'L', nombre:'Inductancia de un solenoide', min:6, ej:6, pool:F_POOL,
 respuesta:respU('L en μH …','L=#\\ \\mu\\text{H}'),
 resumen:'Inductancia propia de un solenoide a partir de N, el área y la longitud.',
 enunciado:function(i){return T`Un solenoide de $N=${i.N}$ espiras, longitud $${i.lt}\ \text{cm}$ y área de sección $${i.At}\ \text{cm}^2$ tiene aire en su interior. ¿Cuánto vale su inductancia, en $\mu\text{H}$? ($\mu_0=4\pi\times10^{-7}\ \text{T}\cdot\text{m/A}$)`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿qué campo hay dentro del solenoide?',intro:T`Con la ley de Ampère se obtiene un campo uniforme.`,
    ops:[
     {ok:1,html:T`$B=\dfrac{\mu_0\,N\,I}{\ell}$`,okMsg:'$N/\ell$ son las espiras por unidad de longitud.',reveal:T`$B=\dfrac{\mu_0\,N\,I}{\ell}$.`},
     {html:T`$B=\mu_0\,N\,I$`,err:'Faltó dividir entre la longitud',msg:'Se necesitan las espiras por unidad de longitud, $N/\ell$.',ver:[6,1]},
     {html:T`$B=\dfrac{\mu_0\,I}{\ell}$`,err:'Faltó N',msg:'Cada espira aporta: el campo es proporcional a $N$.',ver:[6,1]}],
    pista:'Piensa en espiras por metro.'},
   {titulo:'Paso 2: ¿cuál es el flujo que enlaza la bobina?',intro:T`Cada una de las $N$ espiras enlaza el flujo $B\,A$.`,
    ops:[
     {ok:1,html:T`$\Phi_{total}=N\,B\,A$ y $L=\dfrac{\Phi_{total}}{I}$`,okMsg:'De ahí sale $L=\mu_0N^2A/\ell$.',reveal:T`$L=\dfrac{\mu_0\,N^2\,A}{\ell}$.`},
     {html:T`$\Phi=B\,A$ y $L=\dfrac{\Phi}{I}$`,err:'Faltó N en el flujo',msg:'El flujo total enlazado es $N\,B\,A$: queda $N^2$ en $L$.',ver:[6,2]},
     {html:T`$L=\dfrac{\mu_0\,N\,A}{\ell}$`,err:'N sin cuadrar',msg:'Una $N$ viene del campo y otra del flujo enlazado: $N^2$.',ver:[6,2]}],
    pista:'¿Cuántas veces cuenta el flujo $B\,A$?'},
   {titulo:'Paso 3: ¿qué conversión de áreas haces?',intro:T`El área está en cm² y la longitud en cm.`,
    ops:[
     {ok:1,html:T`$1\ \text{cm}^2=10^{-4}\ \text{m}^2$ y $1\ \text{cm}=10^{-2}\ \text{m}$.`,okMsg:'El factor del área es el cuadrado del de la longitud.',reveal:T`$A=${i.At}\times10^{-4}\ \text{m}^2$ y $\ell=${i.lt}\times10^{-2}\ \text{m}$.`},
     {html:T`$1\ \text{cm}^2=10^{-2}\ \text{m}^2$.`,err:'Área convertida como longitud',msg:'El área lleva el cuadrado del factor: $10^{-4}$.',ver:[6,3]},
     {html:T`No convierto nada: la fórmula acepta cm.`,err:'Unidades sin convertir',msg:'$\mu_0$ está en el SI: todo debe estar en metros.',ver:[6,3]}],
    pista:'$1\ \text{cm}=10^{-2}\ \text{m}$; para el área, elévalo al cuadrado.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: $L$ en $\mu\text{H}$ (por ejemplo, $${m3(i.L*0.9)}$).`},
 ayuda:function(i){return T`$L=\dfrac{\mu_0N^2A}{\ell}$ con $A$ en m² y $\ell$ en m.`},
 clasifica:function(i,v){return clasf(i.L,v,[{x:i.L*100,err:'Área convertida como longitud',msg:'Vas cerca: el área se convierte con $10^{-4}$, no con $10^{-2}$.'},{x:i.Ln,err:'N sin cuadrar',msg:'Vas cerca: $N$ va al cuadrado.'}],'No coincide. Revisa $N^2$ y las conversiones.')},
 resultado:function(i){return [i.L]},
 solucion:function(i){return [
  T`$L=\dfrac{N\,\Phi}{I}=\dfrac{\mu_0N^2A}{\ell}$.`,
  T`$L=\dfrac{(4\pi\times10^{-7})(${i.N})^2(${i.At}\times10^{-4})}{${i.lt}\times10^{-2}}=${m3(i.L)}\ \mu\text{H}$.`,
  T`Comprobación: si $N$ se duplica, $L$ se cuadruplica.`]}
});

/* ============ Tipo G: circuito LC con batería (G2) ============ */
const G_POOL=[[12,2.81,9.0],[6,1.0,4.0],[9,2.5,16],[15,4.0,25],[12,1.0,9.0],[9,4.0,4.0],[6,2.5,25],[15,2.81,16]].map(function(a){const e=a[0],L=a[1]*1e-3,C=a[2]*1e-12;const w=1/Math.sqrt(L*C);const Q=C*e;return {e:e,L:a[1],C:a[2],f:w/(2*Math.PI)/1e6,Q:Q*1e12,I:Q*w*1e3,If:Q*w/(2*Math.PI)*1e3,Lt:m3(a[1]),Ct:m3(a[2])}});
PLANTILLAS.push({
 id:7, vn:'I', nombre:'Circuito LC con batería', min:8, ej:7, pool:G_POOL,
 respuesta:respU('I máx en mA …','I_{m\\acute{a}x}=#\\ \\text{mA}'),
 resumen:'Un condensador cargado por una batería se descarga sobre una bobina: corriente máxima.',
 enunciado:function(i){return T`Un condensador de $${i.Ct}\ \text{pF}$ se carga con una batería de $${i.e}\ \text{V}$ (interruptor en $a$) y luego se conecta a una bobina de $${i.Lt}\ \text{mH}$ (interruptor en $b$). ¿Cuál es la corriente máxima en el circuito, en mA?`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿qué carga tiene el condensador al pasar a b?',intro:T`La batería lo cargó con el interruptor en $a$ un tiempo largo.`,
    ops:[
     {ok:1,html:T`$Q=C\,\varepsilon$`,okMsg:'Tras mucho tiempo, el condensador tiene el voltaje de la batería.',reveal:T`$Q=C\,\varepsilon=${m3(i.Q)}\ \text{pC}$.`},
     {html:T`$Q=\dfrac{\varepsilon}{C}$`,err:'Carga como cociente',msg:'$Q=C\,V$: la carga es capacidad por voltaje.',ver:[7,4]},
     {html:T`$Q=0$, porque se descarga.`,err:'Carga inicial nula',msg:'La descarga empieza con $Q=C\,\varepsilon$; es lo que alimenta la oscilación.',ver:[7,4]}],
    pista:'¿Qué voltaje tiene el condensador cuando termina de cargarse?'},
   {titulo:'Paso 2: ¿con qué frecuencia angular oscila?',intro:T`Una vez en $b$ no hay batería: es un LC.`,
    ops:[
     {ok:1,html:T`$\omega_0=\dfrac{1}{\sqrt{L\,C}}$`,okMsg:'Es un oscilador armónico: $L$ hace de masa y $1/C$ de resorte.',reveal:T`$\omega_0=\dfrac{1}{\sqrt{L\,C}}=${m3(1/Math.sqrt(i.L*1e-3*i.C*1e-12))}\ \text{rad/s}$.`},
     {html:T`$\omega_0=\sqrt{L\,C}$`,err:'Raíz sin invertir',msg:'$\omega_0$ crece cuando $L$ o $C$ se hacen más chicos: va dividiendo.',ver:[7,5]},
     {html:T`$\omega_0=\dfrac{1}{2\pi\sqrt{L\,C}}$`,err:'Frecuencia en vez de frecuencia angular',msg:'Esa es $f$, no $\omega_0$.',ver:[7,5]}],
    pista:'Compara con masa-resorte, $\omega=\sqrt{k/m}$.'},
   {titulo:'Paso 3: ¿cómo obtienes la corriente máxima?',intro:T`La corriente es máxima cuando $q=0$ y toda la energía está en la bobina.`,
    ops:[
     {ok:1,html:T`$I_{m\acute{a}x}=Q\,\omega_0$, o por energía, $\tfrac12LI^2=\tfrac12C\varepsilon^2$.`,okMsg:'Las dos vías dan lo mismo: $I=\varepsilon\sqrt{C/L}$.',reveal:T`$I_{m\acute{a}x}=Q\,\omega_0=${m3(i.I)}\ \text{mA}$.`},
     {html:T`$I_{m\acute{a}x}=Q\,f$`,err:'Frecuencia en vez de ω',msg:'La corriente es $dq/dt$: lleva $\omega_0=2\pi f$, no $f$.',ver:[7,7]},
     {html:T`$I_{m\acute{a}x}=\dfrac{\varepsilon}{\omega_0 L}$`,err:'Mezclar con la reactancia',msg:'Esa relación es de un circuito con fuente en CA, no de este LC libre.',ver:[7,7]}],
    pista:'Piensa en la derivada de $q=Q\cos\omega_0t$.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: corriente máxima en mA (por ejemplo, $${m3(i.I*0.9)}$).`},
 ayuda:function(i){return T`$I_{m\acute{a}x}=Q\,\omega_0=\varepsilon\sqrt{C/L}$, con $C$ en F y $L$ en H.`},
 clasifica:function(i,v){return clasf(i.I,v,[{x:i.If,err:'Frecuencia en vez de ω',msg:'Vas cerca: usaste $f$ en vez de $\\omega_0=2\\pi f$.'},{x:i.I*i.I*0+i.I/1000,err:'Unidades',msg:'Vas cerca: revisa que la corriente esté en mA, no en A.'}],'No coincide. Revisa $Q$, $\\omega_0$ y las conversiones de pF y mH.')},
 resultado:function(i){return [i.I]},
 solucion:function(i){return [
  T`$Q=C\,\varepsilon=${m3(i.Q)}\ \text{pC}$.`,
  T`$\omega_0=\dfrac{1}{\sqrt{LC}}$, es decir, $f=${m3(i.f)}\ \text{MHz}$.`,
  T`$I_{m\acute{a}x}=Q\,\omega_0=${m3(i.I)}\ \text{mA}$; por energía, $\varepsilon\sqrt{C/L}$ da lo mismo.`]}
});

/* ============ Tipo H: RLC en serie con fuente de CA (H1) ============ */
const H_POOL=[[5,40,265,220,60],[4,50,200,220,60],[6,40,100,110,60],[4,30,500,220,60],[8,60,150,127,60],[5,45,220,220,60],[10,100,80,220,60],[6,25,150,110,50]].map(function(a){const R=a[0],L=a[1]*1e-3,C=a[2]*1e-6,V=a[3],f=a[4];const w=2*Math.PI*f;const XL=w*L,XC=1/(w*C),X=XL-XC,Z=Math.hypot(R,X);const Ir=V/Z;return {R:R,Lm:a[1],Cu:a[2],V:V,f:f,w:w,XL:XL,XC:XC,X:X,Z:Z,Ir:Ir,Imax:Ir*Math.SQRT2,Zs:R+Math.abs(X),Xs:XL+XC,
  Irs:V/Math.hypot(R,XL+XC),IrZs:V/(R+Math.abs(X)),IrF:V/Math.hypot(R,f*L-1/(f*C))}});
PLANTILLAS.push({
 id:8, vn:'I', nombre:'RLC en serie con fuente de CA', min:9, ej:8, pool:H_POOL,
 respuesta:respU('I ef en A …','I_{rms}=#\\ \\text{A}'),
 resumen:'Reactancias, impedancia y corriente eficaz en un circuito RLC en serie con una fuente alterna.',
 enunciado:function(i){return T`Un circuito RLC en serie tiene $R=${i.R}\ \Omega$, $L=${i.Lm}\ \text{mH}$ y $C=${i.Cu}\ \mu\text{F}$, conectado a una fuente de $${i.V}\ \text{V}$ (valor eficaz) y $${i.f}\ \text{Hz}$. ¿Qué marca un amperímetro de CA, en A?`},
 bloques:function(i,r){
  const raw=[
   {titulo:'Paso 1: ¿qué frecuencia angular usas?',intro:T`Las reactancias dependen de $\omega$.`,
    ops:[
     {ok:1,html:T`$\omega=2\pi f=${m3(i.w)}\ \text{rad/s}$`,okMsg:'Siempre se pasa de $f$ a $\omega$.',reveal:T`$\omega=2\pi\,(${i.f})=${m3(i.w)}\ \text{rad/s}$.`},
     {html:T`$\omega=f=${i.f}\ \text{rad/s}$`,err:'f como ω',msg:'$\omega=2\pi f$; usar $f$ da reactancias $2\pi$ veces menores o mayores.',ver:[8,1]},
     {html:T`$\omega=\dfrac{f}{2\pi}$`,err:'Cociente invertido',msg:'La relación es $\omega=2\pi f$.',ver:[8,1]}],
    pista:'Un ciclo completo son $2\pi$ radianes.'},
   {titulo:'Paso 2: ¿cómo combinas las reactancias?',intro:T`Con $X_L=${m3(i.XL)}\ \Omega$ y $X_C=${m3(i.XC)}\ \Omega$.`,
    ops:[
     {ok:1,html:T`$X=X_L-X_C=${m3(i.X)}\ \Omega$`,okMsg:'Los voltajes del inductor y del condensador están en oposición de fase.',reveal:T`$X=${m3(i.XL)}-${m3(i.XC)}=${m3(i.X)}\ \Omega$.`},
     {html:T`$X=X_L+X_C=${m3(i.Xs)}\ \Omega$`,err:'Sumar reactancias',msg:'Se restan: sus voltajes se oponen.',ver:[8,1]},
     {html:T`$X=\sqrt{X_L^2+X_C^2}$`,err:'Cuadratura mal aplicada',msg:'La cuadratura es entre $R$ y $X$, no entre $X_L$ y $X_C$.',ver:[8,1]}],
    pista:'¿En qué sentido está el voltaje de la bobina frente al del condensador?'},
   {titulo:'Paso 3: ¿cuál es la impedancia?',intro:T`Combina $R$ con $X$.`,
    ops:[
     {ok:1,html:T`$Z=\sqrt{R^2+X^2}=${m3(i.Z)}\ \Omega$`,okMsg:'$R$ y $X$ están a $90^\circ$ en el diagrama de fasores.',reveal:T`$Z=\sqrt{${i.R}^2+(${m3(i.X)})^2}=${m3(i.Z)}\ \Omega$.`},
     {html:T`$Z=R+|X|=${m3(i.Zs)}\ \Omega$`,err:'Sumar R y X',msg:'$R$ y $X$ no se suman directamente.',ver:[8,2]},
     {html:T`$Z=R$`,err:'Ignorar la reactancia',msg:'$Z=R$ solo ocurre en resonancia, donde $X=0$.',ver:[8,2]}],
    pista:'Piensa en el teorema de Pitágoras con fasores.'},
   {titulo:'Paso 4: ¿qué corriente marca el amperímetro?',intro:T`La fuente se da con su valor eficaz.`,
    ops:[
     {ok:1,html:T`$I_{rms}=\dfrac{V_{rms}}{Z}$`,okMsg:'Un amperímetro de CA mide el valor eficaz.',reveal:T`$I_{rms}=\dfrac{${i.V}}{${m3(i.Z)}}=${m3(i.Ir)}\ \text{A}$.`},
     {html:T`$I=\dfrac{\sqrt2\,V_{rms}}{Z}$`,err:'Amplitud en vez de valor eficaz',msg:'Eso es la corriente máxima; el amperímetro marca el valor eficaz.',ver:[8,4]},
     {html:T`$I=\dfrac{V_{rms}}{R}$`,err:'Ohm solo con R',msg:'La oposición total es $Z$, no solo $R$.',ver:[8,2]}],
    pista:'El amperímetro de CA marca el valor eficaz.'}
  ];
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: corriente eficaz en A (por ejemplo, $${m3(i.Ir*0.9)}$).`},
 ayuda:function(i){return T`$\omega$, $X_L$, $X_C$, $X$, $Z$ y al final $I_{rms}=V_{rms}/Z$.`},
 clasifica:function(i,v){return clasf(i.Ir,v,[{x:i.Imax,err:'Amplitud en vez de valor eficaz',msg:'Vas cerca: ese valor es la corriente máxima; el amperímetro marca el eficaz.'},{x:i.IrZs,err:'Sumar R y X',msg:'Vas cerca: $Z$ no es $R+|X|$.'},{x:i.Irs,err:'Sumar reactancias',msg:'Vas cerca: $X_L$ y $X_C$ se restan.'}],'No coincide. Sigue el orden $\\omega$, $X_L$, $X_C$, $X$, $Z$.')},
 resultado:function(i){return [i.Ir]},
 solucion:function(i){return [
  T`$\omega=${m3(i.w)}\ \text{rad/s}$; $X_L=${m3(i.XL)}\ \Omega$ y $X_C=${m3(i.XC)}\ \Omega$.`,
  T`$X=${m3(i.X)}\ \Omega$ y $Z=\sqrt{R^2+X^2}=${m3(i.Z)}\ \Omega$.`,
  T`$I_{rms}=\dfrac{V_{rms}}{Z}=${m3(i.Ir)}\ \text{A}$ (la amplitud sería $${m3(i.Imax)}\ \text{A}$).`]}
});

/* ============ Tipo I: conceptual, con decisiones (cuántas afirmaciones son verdaderas) ============ */
const I_BANCO=[
 {s:'Si el flujo por una espira es constante, la fem inducida es cero, aunque el flujo sea muy grande.',v:true,ok:'Verdadero: la fem depende de $d\\Phi/dt$, no del valor del flujo.',mal:'Falso, porque un flujo grande siempre induce una fem grande.',err:'Flujo grande no es fem',msg:'La fem depende de cuánto cambia el flujo, no de su tamaño.'},
 {s:'Una espira que se traslada con velocidad constante dentro de un campo uniforme y extenso tiene una fem inducida distinta de cero.',v:false,ok:'Falso: el flujo no cambia, entonces $\\varepsilon=0$.',mal:'Verdadero, porque la espira se mueve en el campo.',err:'Movimiento no es cambio de flujo',msg:'Moverse en un campo uniforme y extenso no cambia el flujo.'},
 {s:'La corriente inducida crea un campo que siempre tiene el mismo sentido que el campo externo.',v:false,ok:'Falso: por Lenz, se opone al cambio de flujo (no siempre al campo).',mal:'Verdadero, porque la corriente inducida refuerza al campo.',err:'Lenz mal entendida',msg:'Lenz dice que lo inducido se opone al cambio de flujo.'},
 {s:'Un inductor con corriente continua estacionaria se comporta como un cable.',v:true,ok:'Verdadero: con $dI/dt=0$ no hay fem autoinducida.',mal:'Falso, porque un inductor siempre se opone a la corriente.',err:'Inductor en CD',msg:'Solo se opone a los cambios de corriente.'},
 {s:'Al duplicar el número de espiras de un solenoide (misma geometría), su inductancia se duplica.',v:false,ok:'Falso: $L\\propto N^2$, así que se cuadruplica.',mal:'Verdadero, porque $L$ es proporcional a $N$.',err:'N sin cuadrar',msg:'Una $N$ viene del campo y otra del flujo enlazado.'},
 {s:'En un circuito RLC en serie, un amperímetro de CA marca el valor eficaz de la corriente.',v:true,ok:'Verdadero: mide el valor eficaz, $I_{m\\acute{a}x}/\\sqrt2$.',mal:'Falso, porque marca la amplitud.',err:'Amplitud o valor eficaz',msg:'Los instrumentos de CA marcan el valor eficaz.'},
 {s:'En un RLC sin fuente con $R\\ll2\\sqrt{L/C}$, la carga oscila con amplitud decreciente.',v:true,ok:'Verdadero: es subamortiguado.',mal:'Falso, porque cualquier $R$ impide que oscile.',err:'Régimen mal decidido',msg:'Con $R$ pequeña frente a $2\\sqrt{L/C}$, oscila y se amortigua.'},
 {s:'La fuerza magnética sobre una carga que se mueve paralelamente al campo es máxima.',v:false,ok:'Falso: con $\\vec v\\parallel\\vec B$ la fuerza es cero.',mal:'Verdadero, porque la carga se mueve en el campo.',err:'Paralelo no es máximo',msg:'La fuerza es máxima con $\\vec v\\perp\\vec B$.'},
 {s:'Un lazo cerrado con corriente en un campo uniforme tiene una fuerza neta distinta de cero.',v:false,ok:'Falso: $\\oint d\\vec L=\\vec 0$, la fuerza neta es cero.',mal:'Verdadero, porque cada tramo sufre fuerza.',err:'Fuerzas por tramo no es fuerza neta',msg:'Las fuerzas por tramo se cancelan al sumarlas.'},
 {s:'En un circuito LC ideal la energía total permanece constante.',v:true,ok:'Verdadero: $U_E+U_B=Q^2/2C$.',mal:'Falso, porque la energía se pierde al oscilar.',err:'Energía en LC ideal',msg:'Sin $R$, la energía solo se intercambia.'}
];
const I_CASOS=[[0,1,2],[3,4,5],[6,7,8],[9,0,4],[1,5,7],[2,3,8],[6,9,5],[8,0,3]].map(function(ix){const s=ix.map(function(k){return I_BANCO[k]});return {s:s,n:s.filter(function(x){return x.v}).length}});
PLANTILLAS.push({
 id:9, vn:'n', nombre:'Verdadero o falso conceptual', min:5, ej:9, pool:I_CASOS,
 respuesta:{placeholder:'n.º de verdaderas …',parse:parseUno,tex:function(v){return 'n='+v[0]},msg:'Todavía no se lee como número.'},
 resumen:'Decide si cada afirmación es verdadera o falsa y cuenta cuántas son verdaderas.',
 enunciado:function(i){return 'Lee estas tres afirmaciones sobre inducción, inductancia y circuitos. Decide cada una y, al final, indica cuántas son verdaderas.<ol>'+i.s.map(function(q){return '<li>'+q.s+'</li>'}).join('')+'</ol>'},
 bloques:function(i,r){
  const raw=i.s.map(function(q,k){return {titulo:'Afirmación '+(k+1)+': '+q.s.replace(/\$[^$]*\$/g,'…'),intro:'«'+q.s+'»',
   ops:[
    {ok:1,html:q.ok,okMsg:q.v?'Es verdadera.':'Es falsa.',reveal:q.ok},
    {html:q.mal,err:q.err,msg:q.msg,ver:[9,k<2?1:2]},
    {html:'No se puede decidir sin conocer los valores numéricos.',err:'Evasión',msg:'Con la idea de fondo basta: no hace falta ningún número.',ver:[9,1]}],
   pista:'Piensa en la idea central, no en números.'}});
  return armar(raw,r);
 },
 finalEtq:function(i){return T`Resultado final: ¿cuántas de las tres afirmaciones son verdaderas? (escribe 0, 1, 2 o 3).`},
 ayuda:function(i){return T`Cuenta las que decidiste como verdaderas en los bloques anteriores.`},
 clasifica:function(i,v){if(!v)return {tipo:'formato',msg:MSG_FORMATO};if(v[0]===i.n)return {tipo:'ok'};return {tipo:'error',err:'Conteo',msg:'No coincide. Revisa cada decisión de los bloques anteriores.'}},
 resultado:function(i){return [i.n]},
 solucion:function(i){return i.s.map(function(q,k){return 'Afirmación '+(k+1)+': '+q.ok})}
});
/* <<<<<<<<<< FIN ZONA 2 <<<<<<<<<< */


/* >>>>>>>>>> ZONA 3 · MOTOR (no se toca salvo mejora general) <<<<<<<<<< */
/* rótulos configurables: DATOS.curso.rotulo ('Pregunta' o 'Tipo'), letras (A, B, C…) y art ('la' o 'el') */
function LT(n){n=+n;return DATOS.curso.letras?String.fromCharCode(64+n):String(n)}
function RO(n){return (DATOS.curso.rotulo||'Pregunta')+' '+LT(n)}
function ART(n){return (DATOS.curso.art||'la')+' '+RO(n)}
/* ======================= Código común del contenido (antes vivía en ZONA 1): formato de «qué se hace» y resultado de cada paso ======================= */
function formatearQue(h){
  const keep=[];
  h=h.replace(/<(ol|ul)>[\s\S]*?<\/\1>|<div class="eq">[\s\S]*?<\/div>/g,function(m){keep.push(m);return '§K'+(keep.length-1)+'§'});
  const mt=[];
  h=h.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g,function(m){mt.push(m);return '§M'+(mt.length-1)+'§'});
  h=h.replace(/(§M(\d+)§)\s+(?=[A-ZÁÉÍÓÚÑ«¿¡])/g,function(a,p,i){return mt[+i].indexOf('$$')===0?p+'\u0001':a});
  h=h.replace(/([.!?:])\s+(?=[A-ZÁÉÍÓÚÑ«¿¡]|§[MK])/g,'$1\u0001');
  const out=h.split('\u0001').map(function(s){
    s=s.trim();if(!s)return '';
    let m=s.match(/^§M(\d+)§([.,;]?)$/);
    if(m){const x=mt[+m[1]];const d=x.indexOf('$$')===0?x:'$$'+x.slice(1,-1)+'$$';return '<div class="dev">'+d+'</div>'}
    m=s.match(/^§K(\d+)§$/);if(m)return keep[+m[1]];
    return '<p>'+s+'</p>';
  }).join('');
  return out.replace(/§M(\d+)§/g,function(a,i){return mt[+i]}).replace(/§K(\d+)§/g,function(a,i){return keep[+i]});
}
DATOS.ejercicios.forEach(function(e){e.pasos.forEach(function(p,i){p.que=formatearQue(p.que);p.res=DATOS.res[e.id+'-'+(i+1)]||''})});

/* ============================ NÚCLEO: utilidades, KaTeX, estado ============================ */
const mem={};
function lsGet(k){try{const v=window.localStorage.getItem(PREFIJO+k);if(v!==null)return v}catch(e){}return (k in mem)?mem[k]:null}
function lsSet(k,v){mem[k]=v;try{window.localStorage.setItem(PREFIJO+k,v)}catch(e){}}
function jget(k,def){try{const v=lsGet(k);return v?JSON.parse(v):def}catch(e){return def}}
function jset(k,v){lsSet(k,JSON.stringify(v))}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function cargar(src,tipo){return new Promise(function(ok,err){
  if(tipo==='css'){const l=document.createElement('link');l.rel='stylesheet';l.href=src;l.onload=ok;l.onerror=err;document.head.appendChild(l)}
  else{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=err;document.head.appendChild(s)}})}
let katexP=null,jsxP=null;
function cargarKatex(){if(!katexP)katexP=Promise.all([cargar(RUTA_LIB+'katex/katex.min.css','css'),cargar(RUTA_LIB+'katex/katex.min.js')]);return katexP}
function cargarJSX(){if(!jsxP)jsxP=Promise.all([cargar(RUTA_LIB+'jsxgraph/jsxgraph.css','css'),cargar(RUTA_LIB+'jsxgraph/jsxgraphcore.js')]);return jsxP}
const MACROS={'\\V':'\\overrightarrow{#1}','\\Pe':'\\overrightarrow{#1}^{\\perp}'};
function tex(s,disp){try{return window.katex.renderToString(s,{throwOnError:false,displayMode:!!disp,macros:Object.assign({},MACROS)})}catch(e){return esc(s)}}
function M(s){if(!window.katex)return s;return String(s).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g,function(m,a,b){return a!==undefined?tex(a,true):tex(b,false)})}
function SYM(d){return '<symbol id="i-'+d[0]+'" viewBox="0 0 24 24">'+d[1]+'</symbol>'}
const ST='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const SPRITE='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+[
 ['error','<path d="M12 3 2.5 20h19L12 3z" '+ST+'/><path d="M12 10v4M12 17.2v.1" '+ST+'/>'],
 ['tip','<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z" '+ST+'/>'],
 ['formula','<text x="12" y="18" text-anchor="middle" font-size="19" font-style="italic" font-family="Georgia,serif" fill="currentColor">ƒ</text>'],
 ['ok','<circle cx="12" cy="12" r="9" '+ST+'/><path d="m8 12.5 3 3 5-6" '+ST+'/>'],
 ['llevarte','<path d="M7 3h10v18l-5-4-5 4V3z" '+ST+'/>'],
 ['fallo','<circle cx="12" cy="12" r="9" '+ST+'/><path d="m9 9 6 6M15 9l-6 6" '+ST+'/>'],
 ['menu','<path d="M4 7h16M4 12h16M4 17h16" '+ST+'/>'],
 ['print','<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" '+ST+'/>'],
 ['play','<path d="M8 5v14l11-7L8 5z" '+ST+'/>'],
 ['help','<circle cx="12" cy="12" r="9" '+ST+'/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17v.1" '+ST+'/>'],
 ['compass','<circle cx="12" cy="12" r="9" '+ST+'/><path d="m15.5 8.5-2 5-5 2 2-5 5-2z" '+ST+'/>'],
 ['target','<circle cx="12" cy="12" r="9" '+ST+'/><circle cx="12" cy="12" r="4.5" '+ST+'/><path d="M12 12v.1" '+ST+'/>'],
 ['eye','<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" '+ST+'/><circle cx="12" cy="12" r="2.8" '+ST+'/>'],
 ['route','<circle cx="6" cy="18" r="2.2" '+ST+'/><circle cx="18" cy="6" r="2.2" '+ST+'/><path d="M8.2 18h6.3a3 3 0 0 0 0-6H9.5a3 3 0 0 1 0-6h6.3" '+ST+'/>'],
 ['chev','<path d="m6 9 6 6 6-6" '+ST+'/>'],
 ['flame','<path d="M12 3c1 3.5 4.5 4.8 4.5 9a4.5 4.5 0 0 1-9 0c0-1.7.7-2.8 1.8-3.8.2 1.2.9 1.8 1.5 1.8C10.4 7.6 11.4 5.6 12 3z" '+ST+'/>'],
 ['bolt','<path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3z" '+ST+'/>'],
 ['link','<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" '+ST+'/>'],
 ['refresh','<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" '+ST+'/>'],
 ['palette','<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2.2-1.1 1.6-2.2-.6-1.1-.2-2.3 1.1-2.3H17a4 4 0 0 0 4-4c0-5-4.4-9.5-9-9.5z" '+ST+'/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="16" cy="10.5" r="1" fill="currentColor"/>'],
 ['drop','<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" '+ST+'/>'],
 ['arrow','<path d="M5 12h14M13 6l6 6-6 6" '+ST+'/>'],
 ['map','<path d="M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4zM9 4v13M15 7v13" '+ST+'/>']
].map(SYM).join('')+'</defs></svg>';
function ico(id){return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-'+id+'"/></svg>'}
const CAJA={error:['e2','error','Error típico'],tip:['e3','tip','Tip'],formula:['e4','formula','Fórmula'],ok:['e5','ok','Resultado'],llev:['e6','llevarte','Lo que debes llevarte']};
function caja(tipo,label,body){
  const c=CAJA[tipo];
  return '<div class="bx '+c[0]+'" data-print="show"><div class="bx-t">'+ico(c[1])+'<span>'+label+'</span></div><div class="bx-c">'+body+'</div></div>';
}

/* ============================ Rutas ============================ */
const PAGINAS=[
 {id:'inicio',titulo:'Inicio',ruta:'#/inicio'},
 {id:'formulario',titulo:'Formulario',ruta:'#/formulario'},
 {id:'resolucion',titulo:'Resolución',ruta:'#/resolucion/1'},
 {id:'estrategias',titulo:'Tips',ruta:'#/estrategias'},
 {id:'practica',titulo:'Practica y Refuerza',ruta:'#/practica'}
];
let actual='inicio',actualQ=1,raiz=null,vista=null;
function paginaPorId(id){return PAGINAS.filter(function(p){return p.id===id})[0]||PAGINAS[0]}
function parseHash(){
  const h=(window.location.hash||'').replace(/^#\/?/,'');if(!h)return {id:'inicio',q:1,paso:0};
  const partes=h.split('?');const seg=partes[0].split('/');const qs={};
  (partes[1]||'').split('&').forEach(function(x){const kv=x.split('=');if(kv[0])qs[kv[0]]=kv[1]});
  let id=seg[0],q=1;
  if(id==='ej'){id='resolucion';q=parseInt(seg[1]||'1',10)}
  else if(id==='resolucion'){q=parseInt(seg[1]||'1',10)}
  if(!PAGINAS.some(function(p){return p.id===id}))id='inicio';
  if(!(q>=1&&q<=DATOS.ejercicios.length))q=1;
  return {id:id,q:q,paso:qs.paso?parseInt(qs.paso,10):0,f:qs.f||'',c:qs.c?parseInt(qs.c,10):0,p:qs.p?parseInt(qs.p,10):0};
}
function rutaDe(id,opt){
  opt=opt||{};
  if(id==='resolucion')return '#/resolucion/'+(opt.q||1)+(opt.paso?'?paso='+opt.paso:'');
  if(id==='estrategias')return '#/estrategias'+(opt.c?'?c='+opt.c:(opt.f?'?f='+opt.f:''));
  if(id==='practica')return '#/practica'+(opt.p?'?p='+opt.p:'');
  return paginaPorId(id).ruta;
}
function ir(id,opt){
  const r=rutaDe(id,opt);
  if(USE_HASH){if(window.location.hash===r)mostrar(id,opt||{});else window.location.hash=r}
  else mostrar(id,opt||{});
}
function ligarIr(root){
  $$('[data-ir]',root).forEach(function(a){a.addEventListener('click',function(ev){if(!USE_HASH){ev.preventDefault();ir(a.getAttribute('data-ir'),{q:parseInt(a.getAttribute('data-q')||'1',10),p:parseInt(a.getAttribute('data-p')||'0',10),c:parseInt(a.getAttribute('data-c')||'0',10)})}})});
}

/* ============================ Arte ============================ */
const ARTE_PORTADA='<svg viewBox="0 0 380 300" role="img" aria-label="Onda seno amortiguada sobre una cuadrícula de osciloscopio"><g stroke="#0E2236" stroke-opacity=".14" stroke-width="1"><path d="M0 60H380M0 120H380M0 180H380M0 240H380M60 0V300M120 0V300M180 0V300M240 0V300M300 0V300"/></g><path d="M0 150H380" stroke="#0E2236" stroke-opacity=".5" stroke-width="1.5"/><path d="M0 150C12 150 18 40 30 40S48 260 60 260S78 62 90 62S108 238 120 238S138 82 150 82S168 218 180 218S198 100 210 100S228 200 240 200S258 114 270 114S288 188 300 188S318 124 330 124S348 178 360 178S372 134 380 134" fill="none" stroke="#0B5FD8" stroke-width="4" stroke-linecap="round"/><path d="M0 40C100 44 220 100 380 134M0 260C100 256 220 200 380 166" fill="none" stroke="#FF3DCB" stroke-width="2.5" stroke-dasharray="7 6"/><circle cx="30" cy="40" r="6" fill="#8DE000" stroke="#0E2236" stroke-width="1.5"/></svg>';
const FIG_HERR='<svg viewBox="0 0 680 350" role="img" aria-label="Proyección, componente, ortogonal y reflejo de un vector"><defs><marker id="arh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><line x1="180" y1="190" x2="340" y2="190" stroke="#2DB57A" stroke-width="7" stroke-linecap="round" opacity="0.35"/><line x1="180" y1="190" x2="418" y2="190" stroke="#44506E" stroke-width="2.5" marker-end="url(#arh)"/><line x1="180" y1="190" x2="338" y2="72" stroke="#F26B4F" stroke-width="2.5" marker-end="url(#arh)"/><line x1="180" y1="190" x2="338" y2="308" stroke="#8B5CF6" stroke-width="2.5" marker-end="url(#arh)"/><line x1="180" y1="190" x2="62" y2="32" stroke="#8B5CF6" stroke-width="2.5" marker-end="url(#arh)"/><line x1="340" y1="72" x2="340" y2="188" stroke="#44506E" stroke-dasharray="4 3"/><line x1="340" y1="192" x2="340" y2="308" stroke="#44506E" stroke-dasharray="4 3"/><g class="svgt"><text x="430" y="195">b = (6, 0)</text><text x="350" y="68">a = (4, 3)</text><text class="s" x="350" y="136">parte en b⊥ = (0, 3)</text><text class="s" x="350" y="216">proyección = (4, 0)</text><text class="s" x="350" y="316">reflejo: 2·proy − a = (4, −3)</text><text x="74" y="26">a⊥ = (−3, 4)</text></g></svg>';

/* ============================ INICIO ============================ */
function heroHTML(conBotones){
  const n=DATOS.ejercicios.length;
  return '<section class="portada" data-print="show"><div class="portada-txt"><h1>'+(DATOS.curso.titulo||DATOS.curso.nombre)+'</h1>'+
   '<div class="pills">'+(DATOS.curso.pills||[DATOS.curso.etiqueta,'Prueba del '+DATOS.curso.fecha,n+' preguntas · 5 pts c/u']).map(function(p){return '<span class="pill">'+esc(p)+'</span>'}).join('')+'</div><p class="sub">Vamos paso a paso: tú decides el ritmo.</p>'+
   (conBotones?'<div class="cta"><a class="btn go" href="#/resolucion/1" data-ir="resolucion" data-q="1">Empezar con '+(DATOS.curso.empezar||'la Pregunta 1')+' →</a><a class="btn" href="#/practica" data-ir="practica">Ir a Práctica</a></div>':'')+
   '</div><div class="portada-art">'+ARTE_PORTADA+'</div></section>';
}
function temasHTML(){
  return '<div class="temas">'+DATOS.temas.map(function(t,i){return '<article class="tema tm'+(i+1)+'"><span class="tema-n">'+RO(i+1)+'</span><h3>'+esc(t)+'</h3></article>'}).join('')+'</div>';
}
function pagInicio(){
  const tiles=DATOS.ejercicios.map(function(e,i){
    return (DATOS.familias&&DATOS.familias[i]?'<h3 class="fam-t">'+esc(DATOS.familias[i])+'</h3>':'')+'<article class="qt qt'+(i+1)+'"><div class="qt-top"><span class="qt-n">'+LT(e.id)+'</span><h3>'+esc(DATOS.corto[i])+'</h3><span class="qt-pts">'+(e.origen?'Viene de '+esc(e.origen):e.puntos+' pts')+'</span></div><p class="qt-idea"><b>Idea clave:</b> '+DATOS.ideas[i]+'</p><div class="qt-acts"><a class="qa1" href="#/resolucion/'+e.id+'" data-ir="resolucion" data-q="'+e.id+'">Ver resolución</a><a class="qa2" href="#/practica?p='+e.id+'" data-ir="practica" data-p="'+e.id+'">Practicar</a></div></article>';
  }).join('');
  return heroHTML(true)+
   '<h2 class="sec-t">'+(DATOS.curso.titGrid||'Las '+DATOS.ejercicios.length+' preguntas de esta PC')+'<small>Entra por donde necesites: ver cómo se resuelve o practicar directamente.</small></h2><div class="g3">'+tiles+'</div>'+
   '<div class="row2"><section class="warm" id="warm" data-noprint></section>'+
   '<aside class="tira" data-noprint><div class="tira-h"><span class="tira-ic">'+ico('tip')+'</span><h3>Repaso rápido</h3></div><p class="tira-p">Antes de resolver, echa un vistazo a los tips que más pesan en esta PC.</p><ul class="tira-l">'+listaTarjetas().map(function(x){return '<li><a class="tira-c '+x.cat.cl+'" href="#/estrategias?c='+x.n+'" data-ir="estrategias" data-c="'+x.n+'"><span class="tira-k">'+x.cat.nom+'</span><span class="tira-t">'+esc(x.t)+'</span></a></li>'}).join('')+'</ul><a class="tira-b" href="#/estrategias" data-ir="estrategias">Ver todos los tips '+ico('arrow')+'</a></aside></div>'+
   '<h2 class="sec-t">¿Qué evalúa esta PC?</h2>'+temasHTML();
}
let calIdx=-1,calResp=false;
function pintarCalent(){
  const w=$('#warm',vista);if(!w)return;
  const c=DATOS.calent[calIdx];calResp=false;
  w.innerHTML=M('<h3>'+ico('flame')+' Calentamiento de 10 segundos</h3><p class="wq">'+c.q+'</p><div class="warm-ops">'+c.ops.map(function(o,i){return '<button class="alt '+(i%2===0?'l':'w')+'" data-i="'+i+'"><b>'+'ABC'[i]+'</b><span>'+esc(o)+'</span></button>'}).join('')+'</div><div class="warm-fb" role="status" aria-live="polite"></div><button class="otra">'+ico('refresh')+' Otra pregunta</button>');
  $$('.alt',w).forEach(function(b){b.addEventListener('click',function(){
    if(calResp)return;calResp=true;const i=parseInt(b.getAttribute('data-i'),10);const fb=$('.warm-fb',w);
    $$('.alt',w).forEach(function(x){x.disabled=true});
    if(i===c.ok){b.classList.add('good');fb.innerHTML=ico('ok')+' <b class="okc">Correcto.</b> '+esc(c.msg[i])}
    else{b.classList.add('bad');$$('.alt',w)[c.ok].classList.add('good');fb.innerHTML=ico('fallo')+' <b class="bad">No es la mejor opción.</b> '+esc(c.msg[i])+' <span class="muted">La correcta era la '+'ABC'[c.ok]+'.</span>'}
  })});
  $('.otra',w).addEventListener('click',function(){calIdx=(calIdx+1)%DATOS.calent.length;pintarCalent()});
}
function postInicio(){
  if(calIdx<0)calIdx=Math.floor(Math.random()*DATOS.calent.length);
  pintarCalent();
}
function aplicarTinta(){raiz.classList.toggle('tinta',lsGet('tinta')==='1')}

/* ============================ RESOLUCIÓN ============================ */
function listaTarjetas(){
  let n=0;const out=[];
  CATS.forEach(function(c){DATOS.tips[c.tk].forEach(function(txt,i){if(DATOS.esencial[c.k].indexOf(i)<0)return;n++;out.push({cat:c,n:n,txt:txt,t:DATOS.tarjetas[c.k][i].t,ver:DATOS.tarjetas[c.k][i].ver})})});
  return out;
}
function tarjetaDePaso(q,paso){
  const l=listaTarjetas();const orden=['error','estrategia','observ'];
  for(let i=0;i<orden.length;i++){for(let j=0;j<l.length;j++){if(l[j].cat.k===orden[i]&&l[j].ver[0]===q&&l[j].ver[1]===paso)return l[j]}}
  return null;
}
function recHTML(q,i){
  const ids=DATOS.rec[q+'-'+(i+1)];if(!ids)return '';
  return '<details class="recd" data-print="show"><summary>'+ico('formula')+' Ver recordatorio</summary>'+ids.map(function(id){const h=DATOS.herramientas[id-1];
    return '<div class="rec-b"><div class="rec-t">'+ico('formula')+'<span>Recordatorio · '+esc(h.nombre)+'</span></div><div class="fm">$$'+h.formula+'$$</div></div>'}).join('')+'</details>';
}
function pruebaloHTML(q,i){
  if(q!==2||i!==5)return '';
  return '<details class="pruebalo" data-noprint><summary>'+ico('target')+' Pruébalo tú: proyección, reflejo y ortogonal</summary><p>Arrastra el vector <b>a</b> (o escribe sus coordenadas) y mira cómo se mueven la proyección, el reflejo y el ortogonal.</p><div id="jxg" class="jxg" role="img" aria-label="Plano con el vector a que se puede arrastrar"></div><div class="jxg-in"><label>a₁ <input type="number" id="ax" value="4" step="1" min="-3" max="9"></label><label>a₂ <input type="number" id="ay" value="3" step="1" min="-4" max="7"></label></div><p class="jxg-out" id="jxgOut" aria-live="polite"></p></details><div class="solo-print-b fig">'+FIG_HERR+'</div>';
}
function panel(cl,ic,tit,body){return '<section class="pn '+cl+'"><h4>'+ico(ic)+'<span>'+tit+'</span></h4><div class="pn-c">'+body+'</div></section>'}
function pagResolucion(n){
  const e=DATOS.ejercicios[n-1];
  const sel=DATOS.ejercicios.map(function(x,i){const on=(i+1===n);return '<a class="sel-i qa'+(i+1)+(on?' on':'')+'" href="#/resolucion/'+(i+1)+'" data-ir="resolucion" data-q="'+(i+1)+'"'+(on?' aria-current="page"':'')+'><span class="sel-n">'+LT(i+1)+'</span><span><b>'+RO(i+1)+'</b><br><small>'+esc(DATOS.corto[i])+'</small></span></a>'}).join('');
  const rows=e.pasos.map(function(p,i){
    const id='st'+n+'-'+(i+1);
    let top='';
    const ident=(i===0&&e.reconocer)?panel('p-id','tip','Cómo identificar la estrategia',e.reconocer):'';
    const rel=tarjetaDePaso(n,i+1);
    const apoyos=panel('p-por','help','Por qué se hace',p.por)+panel('p-cri','compass','Criterio',p.crit)+(p.res?panel('p-res','ok','Resultado','<div class="resv">'+p.res+'</div>'):'')+(p.err?panel('p-err','error','Error típico',p.err):'');
    const extra=p.extra?'<p class="nota">'+p.extra+'</p>':'';
    const lk=rel?'<div class="lk" data-noprint><details class="relc '+rel.cat.cl+'"><summary>'+ico('tip')+'<span>Tip relacionado: «'+esc(rel.t)+'»</span></summary><div class="relc-b"><p class="relc-k">'+rel.cat.nom+'</p><p>'+rel.txt+'</p></div></details></div>':'';
    return '<article class="rw" data-print="show" data-i="'+i+'"><h3 class="rw-h"><button class="rh" aria-expanded="false" aria-controls="'+id+'"><span class="num" aria-hidden="true">'+(i+1)+'</span><span class="rt">'+esc(p.t)+'</span>'+ico('chev')+'</button></h3>'+
     '<div class="rb" id="'+id+'" hidden>'+top+'<div class="pg">'+panel('p-que','play','Qué se hace','<div class="que">'+p.que+'</div>')+ident+'<div class="apoyos">'+apoyos+'</div></div>'+extra+recHTML(n,i)+pruebaloHTML(n,i)+lk+'</div></article>';
  }).join('');
  const idf='st'+n+'-fin';
  const finRow='<article class="rw rw-fin" data-print="show"><h3 class="rw-h"><button class="rh" aria-expanded="false" aria-controls="'+idf+'"><span class="num" aria-hidden="true">'+ico('ok')+'</span><span class="rt">Resultado final y comprobación</span>'+ico('chev')+'</button></h3><div class="rb" id="'+idf+'" hidden>'+
   caja('ok','Resultado y comprobación','<p class="res">'+e.resultado+'</p><p>'+e.comprobacion+'</p>')+caja('llev','Lo que debes llevarte','<ul class="lista-s">'+e.llevarte.map(function(l){return '<li>'+l+'</li>'}).join('')+'</ul>')+((e.figura&&!e.figuraEnunciado)?'<section class="card"><h2>Figura</h2><p>'+e.figura.nota+'</p><div class="fig" role="group" aria-label="'+esc(e.figura.alt)+'">'+e.figura.svg+'</div></section>':'')+'</div></article>';
  let pausa='';
  if(e.figuraEnunciado&&e.pistasFigura&&lsGet('pausa'+n)!=='1')pausa='<div class="pausa" data-noprint><p><b>Antes de ver la resolución, observa la figura.</b> Te sugerimos unos 60 segundos; puedes continuar cuando quieras.</p><ul>'+e.pistasFigura.map(function(p){return '<li>'+p+'</li>'}).join('')+'</ul><p class="muted">Tiempo sugerido: <span class="pt">60</span> s</p><button class="btn go pc">Continuar</button></div>';
  const sig=n<DATOS.ejercicios.length?'<a class="btn go" href="#/resolucion/'+(n+1)+'" data-ir="resolucion" data-q="'+(n+1)+'">Siguiente: '+RO(n+1)+' →</a>':'<a class="btn go" href="#/estrategias" data-ir="estrategias">Siguiente: Tips →</a>';
  return '<nav class="sel" aria-label="Preguntas de la '+DATOS.curso.etiqueta+'" data-noprint>'+sel+'</nav>'+
   '<header class="res-h"><h1>'+RO(e.id)+' · '+esc(e.titulo)+'</h1><p class="chips"><span class="chip c-wh">'+DATOS.curso.etiqueta+'</span><span class="chip c1">'+(e.origen?'Viene de '+esc(e.origen):e.puntos+' puntos')+'</span></p></header>'+
   '<section class="card enun" data-print="show"><h2>Enunciado</h2><p>'+e.enunciado+'</p>'+((e.figura&&e.figuraEnunciado)?'<div class="fig" role="group" aria-label="'+esc(e.figura.alt)+'">'+e.figura.svg+'</div><p class="muted">'+e.figura.nota+'</p>':'')+'</section>'+pausa+
   '<section class="plan'+(pausa?' oculto':'')+'" data-print="show"><h2>'+ico('map')+' Plan de la resolución</h2><p class="plan-s" data-noprint>Toca un paso para abrirlo; vuelve a tocarlo para cerrarlo.</p><div class="rows">'+rows+finRow+'</div></section>'+
   '<div class="nav-pie" data-noprint>'+sig+'</div>';
}
function tablero(){
  const out=$('#jxgOut',vista);
  cargarJSX().then(function(){
    const JXG=window.JXG;if(!JXG||!$('#jxg',vista))return;
    const brd=JXG.JSXGraph.initBoard('jxg',{boundingbox:[-3,8,10,-5],axis:true,grid:true,showCopyright:false,showNavigation:false,keepaspectratio:true});
    const O=brd.create('point',[0,0],{fixed:true,visible:false});
    const B=brd.create('point',[6,0],{name:'b',fixed:true,size:3,color:'#44506E',label:{color:'#1E2A4A'}});
    const A=brd.create('point',[4,3],{name:'a',snapToGrid:true,snapSizeX:1,snapSizeY:1,size:5,color:'#F26B4F',label:{color:'#1E2A4A'}});
    const P=brd.create('point',[function(){return A.X()},0],{name:'',size:3,color:'#2DB57A',fixed:true});
    const Q=brd.create('point',[function(){return -A.Y()},function(){return A.X()}],{name:'a⊥',size:3,color:'#8B5CF6',fixed:true,label:{color:'#1E2A4A'}});
    const R=brd.create('point',[function(){return A.X()},function(){return -A.Y()}],{name:'reflejo',size:3,color:'#E0558A',fixed:true,label:{color:'#1E2A4A'}});
    brd.create('arrow',[O,B],{strokeColor:'#44506E',strokeWidth:3,fixed:true});
    brd.create('arrow',[O,A],{strokeColor:'#F26B4F',strokeWidth:3});
    brd.create('arrow',[O,P],{strokeColor:'#2DB57A',strokeWidth:5,fixed:true});
    brd.create('arrow',[O,Q],{strokeColor:'#8B5CF6',strokeWidth:2,fixed:true});
    brd.create('arrow',[O,R],{strokeColor:'#E0558A',strokeWidth:2,fixed:true});
    brd.create('segment',[A,P],{strokeColor:'#44506E',dash:2,strokeWidth:1,fixed:true});
    const ax=$('#ax',vista),ay=$('#ay',vista);
    function leer(){const x=Math.round(A.X()),y=Math.round(A.Y());ax.value=x;ay.value=y;
      out.textContent='a = ('+x+', '+y+')   proy_b a = ('+x+', 0)   a⊥ = ('+(-y)+', '+x+')   2·proy − a = ('+x+', '+(-y)+')'}
    A.on('drag',leer);A.on('up',leer);
    function escribir(){const x=Math.max(-3,Math.min(9,Math.round(parseFloat(ax.value)||0))),y=Math.max(-4,Math.min(7,Math.round(parseFloat(ay.value)||0)));A.moveTo([x,y]);brd.update();leer()}
    ax.addEventListener('input',escribir);ay.addEventListener('input',escribir);leer();
  }).catch(function(){const o=$('#jxg',vista);if(o)o.textContent='No se pudo cargar el dibujo interactivo; mira la figura estática de la versión impresa.'});
}
function copiarTexto(txt,cb){
  function fallback(){try{const t=document.createElement('textarea');t.value=txt;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');document.body.removeChild(t);cb(ok)}catch(e){cb(false)}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){cb(true)},fallback)}else fallback()}catch(e){fallback()}
}
function postResolucion(n,opt){
  const rws=$$('.rw',vista);
  rws.forEach(function(r){const b=$('.rh',r),c=$('.rb',r);b.addEventListener('click',function(){const ab=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!ab);c.hidden=ab;r.classList.toggle('op',!ab)})});
  $$('[data-ir-c]',vista).forEach(function(a){a.addEventListener('click',function(ev){if(!USE_HASH){ev.preventDefault();ir('estrategias',{c:parseInt(a.getAttribute('data-ir-c'),10)})}})});
  const pc=$('.pc',vista),plan=$('.plan',vista);
  if(pc){pc.addEventListener('click',function(){lsSet('pausa'+n,'1');const p=$('.pausa',vista);if(p)p.hidden=true;plan.classList.remove('oculto')});
    const pt=$('.pt',vista);let seg=60;const iv=setInterval(function(){seg--;if(pt)pt.textContent=Math.max(seg,0);if(seg<=0)clearInterval(iv)},1000)}
  if(opt&&opt.paso&&rws[opt.paso-1]){const r=rws[opt.paso-1];$('.rh',r).click();if(pc)pc.click();try{r.scrollIntoView({block:'start'})}catch(e){}}
  const det=$('.pruebalo',vista);if(det){let hecho=false;det.addEventListener('toggle',function(){if(det.open&&!hecho){hecho=true;tablero()}})}
}

/* ============================ ESTRATEGIAS ============================ */
const CATS=[{k:'estrategia',tk:'estrategias',cl:'ct-a',nom:'Estrategia',ic:'target',leyenda:'Estrategias'},{k:'error',tk:'errores',cl:'ct-b',nom:'Error frecuente',ic:'error',leyenda:'Errores frecuentes'},{k:'observ',tk:'observaciones',cl:'ct-c',nom:'Observación',ic:'eye',leyenda:'Observaciones'}];
function pagEstrategias(){
  const tj=listaTarjetas();
  const leyenda='<div class="lg" role="group" aria-label="Filtrar por tipo" data-noprint><button class="fl on" data-f="todo" aria-pressed="true">Todas</button>'+CATS.map(function(c){return '<button class="fl '+c.cl+'" data-f="'+c.k+'" aria-pressed="false"><i></i>'+c.leyenda+'</button>'}).join('')+'</div>';
  const cards=tj.map(function(x){
    const id='tj'+x.n;const num=(x.n<10?'0':'')+x.n;
    return '<article class="tj '+x.cat.cl+'" id="card'+x.n+'" data-cat="'+x.cat.k+'" data-print="show"><button class="tj-b" aria-expanded="false" aria-controls="'+id+'"><span class="tj-n" aria-hidden="true">'+num+'</span><span class="tj-ic">'+ico(x.cat.ic)+'</span><span class="tj-t">'+esc(x.t)+'</span><span class="tj-c">'+x.cat.nom+'</span></button><div class="tj-d" id="'+id+'" hidden><p>'+x.txt+'</p><p class="tj-v">Dónde lo verás: <a href="#/resolucion/'+x.ver[0]+'?paso='+x.ver[1]+'" data-ir-ej="'+x.ver[0]+'" data-paso="'+x.ver[1]+'">'+RO(x.ver[0])+' · Paso '+x.ver[1]+'</a></p></div></article>';
  }).join('');
  return '<header class="res-h"><h1>Tips para esta PC</h1><p class="intro">Lo que más pesa al resolver esta evaluación: estrategias para abordar los problemas, errores frecuentes y observaciones. El color te dice de cuál se trata.</p></header>'+'<div class="gt" data-print="show">'+cards+'</div>'+
   '<div class="nav-pie" data-noprint><a class="btn" href="#/resolucion/'+DATOS.ejercicios.length+'" data-ir="resolucion" data-q="'+DATOS.ejercicios.length+'">← Resolución</a><a class="btn go" href="#/practica" data-ir="practica">Siguiente: Practica y Refuerza →</a></div>';
}
function postEstrategias(opt){
  const cards=$$('.tj',vista),fls=$$('.fl',vista);
  function abrir(c,si){const b=$('.tj-b',c),d=$('.tj-d',c);b.setAttribute('aria-expanded',si);d.hidden=!si;c.classList.toggle('abierta',si)}
  cards.forEach(function(c){abrir(c,true)});
  cards.forEach(function(c){const b=$('.tj-b',c);b.addEventListener('click',function(){abrir(c,b.getAttribute('aria-expanded')!=='true')})});
  function filtrar(k){fls.forEach(function(x){const on=x.getAttribute('data-f')===k;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});cards.forEach(function(c){c.hidden=!(k==='todo'||c.getAttribute('data-cat')===k)})}
  fls.forEach(function(f){f.addEventListener('click',function(){filtrar(f.getAttribute('data-f'))})});
  $$('[data-ir-ej]',vista).forEach(function(a){a.addEventListener('click',function(ev){if(!USE_HASH){ev.preventDefault();ir('resolucion',{q:parseInt(a.getAttribute('data-ir-ej'),10),paso:parseInt(a.getAttribute('data-paso'),10)})}})});
  if(opt&&opt.f&&fls.some(function(x){return x.getAttribute('data-f')===opt.f}))filtrar(opt.f);
  if(opt&&opt.c){const c=$('#card'+opt.c,vista);if(c){abrir(c,true);try{c.scrollIntoView({block:'center'})}catch(e){}}}
}

/* ============================ FORMULARIO Y TEORÍA ============================ */
function pagFormulario(){
  const F=DATOS.formulario;if(!F)return '';
  return '<header class="res-h"><h1>Formulario y teoría</h1><p class="sub">'+F.intro+'</p></header>'+F.secciones.map(function(s,k){
    const usa=(s.usa||[]).map(function(q){return '<a class="fm-u" href="#/resolucion/'+q+'" data-ir-ej="'+q+'" data-paso="0">'+RO(q)+'</a>'}).join('');
    return '<section class="fm-sec" style="--neon:'+s.neon+'" data-print="show"><h2 class="fm-h"><span class="fm-n" aria-hidden="true">'+(k+1)+'</span>'+esc(s.t)+'</h2>'+(s.idea?'<p class="fm-i">'+s.idea+'</p>':'')+(usa?'<p class="fm-us" data-noprint>Se aplica en: '+usa+'</p>':'')+
     '<div class="fm-g">'+s.items.map(function(it){return '<article class="fm'+(it.f.length>52?' fm-w':'')+'"><h3>'+it.t+'</h3><div class="fm-f">$$'+it.f+'$$</div><p>'+it.n+'</p></article>'}).join('')+'</div></section>';
  }).join('');
}
/* ============================ Montaje de cada página ============================ */
function mostrar(id,opt){
  opt=opt||{};actual=id;const p=paginaPorId(id);
  let html='';const q=opt.q||1;
  if(id==='resolucion'){actualQ=q;html=pagResolucion(q)}
  else if(id==='inicio')html=pagInicio();
  else if(id==='estrategias')html=pagEstrategias();
  else if(id==='formulario')html=pagFormulario();
  else if(id==='practica')html='<header class="res-h"><h1>Practica y Refuerza</h1></header><div id="prac"></div>';
  vista.innerHTML='';
  const art=el('article','pag'+(id==='resolucion'?' qa'+q:''),M(html));art.setAttribute('data-pag',id);vista.appendChild(art);
  ligarIr(vista);
  if(id==='inicio')postInicio();
  else if(id==='resolucion')postResolucion(q,opt);
  else if(id==='estrategias')postEstrategias(opt);
  else if(id==='practica'){practicaMenu($('#prac',vista));if(opt.p){const tpl=PLANTILLAS.filter(function(t){return t.id===opt.p})[0];if(tpl)iniciarPractica($('#prac',vista),tpl,semillaNueva(tpl,-1),null)}}
  $$('.menu a',raiz).forEach(function(l){const on=l.getAttribute('data-id')===id;l.classList.toggle('act',on);if(on){l.setAttribute('aria-current','page');const ul=l.parentNode&&l.parentNode.parentNode;if(ul&&ul.scrollWidth>ul.clientWidth)ul.scrollLeft=l.offsetLeft-(ul.clientWidth-l.offsetWidth)/2}else l.removeAttribute('aria-current')});
  posMenu();
  const menu=$('.menu',raiz);if(menu&&window.matchMedia&&!window.matchMedia('(min-width:900px)').matches){menu.hidden=true;$('.menu-b',raiz).setAttribute('aria-expanded','false')}
  cerrarPanelImp();
  document.title=(id==='resolucion'?RO(q)+' · ':p.titulo+' · ')+DATOS.curso.nombre+' '+DATOS.curso.etiqueta;
  const live=$('.live',raiz);if(live)live.textContent=document.title;
  if(!opt.sinFoco){try{vista.focus({preventScroll:true});if(!(opt.paso||opt.c))window.scrollTo(0,0)}catch(e){}}
}

/* ---------- Cabecera y panel «Imprimir / PDF» ---------- */
let soloPagina=true;
let posMenu=function(){};
function cerrarPanelImp(){const b=$('.imp-b',raiz),p=$('.imp-p',raiz);if(b&&p){b.setAttribute('aria-expanded','false');p.hidden=true}}
function marcarModoImp(){const t=lsGet('tinta')==='1';$$('.imp-op',raiz).forEach(function(o){o.classList.toggle('on',(o.getAttribute('data-m')==='tinta')===t)})}
function construirCascaron(){
  raiz.className='asesoria-'+SLUG+' aw'+(DATOS.curso.variantes?' '+DATOS.curso.variantes:'');
  try{soloPagina=(window.self===window.top)}catch(e){soloPagina=false}
  raiz.innerHTML=SPRITE+
   '<header class="cab" data-noprint><div class="cab-in"><button class="menu-b" aria-expanded="false" aria-controls="menu">'+ico('menu')+'<span>Menú</span></button>'+
   '<div class="marca"><span class="logo" aria-hidden="true">G</span><div class="marca-t"><strong>Asesoría '+DATOS.curso.evaluacion+' '+DATOS.curso.ciclo.replace(/^20/,'')+'</strong><span class="marca-s">'+DATOS.curso.nombre+'</span></div></div>'+
   '<nav class="menu" id="menu" aria-label="Secciones" hidden><ul>'+PAGINAS.map(function(p){return '<li><a href="'+p.ruta+'" data-id="'+p.id+'" data-ir="'+p.id+'" data-q="1">'+esc(p.titulo)+'</a></li>'}).join('')+'</ul></nav>'+
   '<div class="imp-w"><button class="btn imp-b" aria-expanded="false" aria-haspopup="true" aria-controls="impP">'+'<i class="imp-emo" aria-hidden="true">🖨️</i> <span>'+(soloPagina?'Imprimir / PDF':'Opciones de impresión')+'</span>'+ico('chev')+'</button>'+
   '<div class="imp-p" id="impP" hidden><h4>'+(soloPagina?'Imprimir / PDF':'Opciones de impresión')+'</h4><button class="imp-op" data-m="color">'+ico('palette')+'<span><b>Con colores</b><small>Recomendado para PDF</small></span></button><button class="imp-op" data-m="tinta">'+ico('drop')+'<span><b>Ahorro de tinta</b><small>Fondos blancos con borde de color</small></span></button>'+
   '<p class="imp-n">Se imprime todo: preguntas con los pasos abiertos y los tips de la PC. Para un PDF más limpio, desmarca «Encabezados y pies de página» en Más ajustes.'+(soloPagina?'':' Al elegir un modo se abre el cuadro de impresión.')+'</p><p class="imp-ok" role="status" aria-live="polite"></p></div></div></div></header>'+
   '<button class="subir" type="button" aria-label="Volver al inicio de la página" data-noprint hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
   '<main id="vista" tabindex="-1"></main><div class="live sr-only" role="status" aria-live="polite"></div><div id="print-root" class="solo-print" aria-hidden="true"></div>';
  vista=$('#vista',raiz);
  const mb=$('.menu-b',raiz),menu=$('.menu',raiz);
  mb.addEventListener('click',function(){const abierto=mb.getAttribute('aria-expanded')==='true';mb.setAttribute('aria-expanded',!abierto);menu.hidden=abierto});
  ligarIr(raiz);
  /* línea indicadora: acompaña a la sección activa y se mueve al pasar el cursor o el foco */
  const ul=$('.menu ul',raiz),ind=document.createElement('li');ind.className='menu-ind';ind.setAttribute('aria-hidden','true');ul.appendChild(ind);
  function activoMenu(){return $('.menu a.act',raiz)}
  function ponerInd(a){if(!a||!a.offsetWidth){ind.style.opacity='0';return}ind.style.opacity='1';const pl=Math.min(14,parseFloat(getComputedStyle(a).paddingLeft)||14);ind.style.width=(a.offsetWidth-2*pl)+'px';ind.style.transform='translateX('+(a.offsetLeft+pl)+'px)'}
  posMenu=function(){ponerInd(activoMenu())};
  ul.addEventListener('mouseover',function(ev){const a=ev.target.closest&&ev.target.closest('a');if(a)ponerInd(a)});
  ul.addEventListener('focusin',function(ev){const a=ev.target.closest&&ev.target.closest('a');if(a)ponerInd(a)});
  ul.addEventListener('mouseleave',posMenu);ul.addEventListener('focusout',posMenu);
  window.addEventListener('resize',posMenu);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(posMenu);
  /* menú que no cabe (escritorio): flechas visibles, rueda del mouse, degradado en los bordes y sección activa centrada */
  const fIzq=el('button','menu-flecha izq','‹'),fDer=el('button','menu-flecha der','›');
  [fIzq,fDer].forEach(function(f,i){f.type='button';f.hidden=true;f.setAttribute('aria-label',i?'Ver más secciones':'Ver secciones anteriores');f.setAttribute('data-noprint','')});
  menu.parentNode.insertBefore(fIzq,menu);menu.parentNode.insertBefore(fDer,menu.nextSibling);
  function esEscritorio(){return !!(window.matchMedia&&window.matchMedia('(min-width:900px)').matches)}
  function flechasMenu(){
    if(!esEscritorio()||!menu.offsetWidth){fIzq.hidden=fDer.hidden=true;menu.style.removeProperty('--fi');menu.style.removeProperty('--fd');return}
    fIzq.style.order=fDer.style.order=getComputedStyle(menu).order;
    const hay=menu.scrollWidth>menu.clientWidth+2; // sin sumar el ancho de las flechas: al mostrarlas el menú se achica y el cálculo oscilaba
    fIzq.hidden=fDer.hidden=!hay;
    if(!hay){menu.style.setProperty('--fi','0px');menu.style.setProperty('--fd','0px');return}
    const x=menu.scrollLeft,max=menu.scrollWidth-menu.clientWidth;
    fIzq.classList.toggle('off',x<2);fDer.classList.toggle('off',x>max-2);
    menu.style.setProperty('--fi',x<2?'0px':'22px');menu.style.setProperty('--fd',x>max-2?'0px':'22px')
  }
  function centrarMenu(){const a=activoMenu();if(!a||!esEscritorio()||menu.scrollWidth<=menu.clientWidth+2)return;
    try{menu.scrollTo({left:Math.max(0,a.offsetLeft-(menu.clientWidth-a.offsetWidth)/2),behavior:'smooth'})}catch(e){}}
  fIzq.addEventListener('click',function(){menu.scrollBy({left:-menu.clientWidth*0.7,behavior:'smooth'})});
  fDer.addEventListener('click',function(){menu.scrollBy({left:menu.clientWidth*0.7,behavior:'smooth'})});
  menu.addEventListener('scroll',flechasMenu,{passive:true});
  menu.addEventListener('wheel',function(e){if(esEscritorio()&&menu.scrollWidth>menu.clientWidth+2&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){menu.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  window.addEventListener('resize',flechasMenu);
  if(window.ResizeObserver)new ResizeObserver(flechasMenu).observe(menu);
  const posMenuBase=posMenu;posMenu=function(){posMenuBase();centrarMenu();flechasMenu()};
  flechasMenu();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){flechasMenu();centrarMenu()});
  /* flecha flotante para volver al inicio */
  const sb=$('.subir',raiz);
  function revisarSubir(){const y=window.pageYOffset||document.documentElement.scrollTop||0;sb.hidden=y<420}
  window.addEventListener('scroll',revisarSubir,{passive:true});
  sb.addEventListener('click',function(){let suave=true;try{suave=!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
    try{window.scrollTo({top:0,behavior:suave?'smooth':'auto'})}catch(e){window.scrollTo(0,0)}
    try{vista.focus({preventScroll:true})}catch(e){}});
  const ib=$('.imp-b',raiz),ip=$('.imp-p',raiz);
  ib.addEventListener('click',function(ev){ev.stopPropagation();const ab=ib.getAttribute('aria-expanded')==='true';ib.setAttribute('aria-expanded',!ab);ip.hidden=ab;marcarModoImp()});
  $$('.imp-op',raiz).forEach(function(o){o.addEventListener('click',function(){
    lsSet('tinta',o.getAttribute('data-m')==='tinta'?'1':'0');aplicarTinta();marcarModoImp();
    let btnVisor=null;if(!soloPagina){try{btnVisor=window.parent.document.querySelector('[data-accion="imprimir"]')}catch(e){}}
    if(btnVisor){cerrarPanelImp();btnVisor.click()}
    else if(soloPagina){cerrarPanelImp();setTimeout(function(){window.print()},60)}
    else{$('.imp-ok',raiz).textContent='Listo: modo «'+(o.getAttribute('data-m')==='tinta'?'ahorro de tinta':'con colores')+'». Ahora usa el botón de imprimir de SIGA.'}})});
  document.addEventListener('click',function(ev){if(!ev.target.closest||!ev.target.closest('.imp-w'))cerrarPanelImp()});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape')cerrarPanelImp()});
  aplicarTinta();marcarModoImp();
}

/* ============================ PRACTICA Y REFUERZA: interfaz ============================ */
const VNAME={};   // por compatibilidad: el nombre de la respuesta va en cada plantilla de ZONA 2 (campo vn)
let practicaS=null; // ejercicio de práctica en curso (para recordar la posición)
function registro(){const r=jget('registro',{});return (r&&typeof r==='object')?r:{}}
function guardarRegistro(tpl,log,intentosFinal){
  const r=registro();const t=r[tpl.id]||{n:0,primer:0,ayuda:0,errs:{}};
  t.n++;
  log.forEach(function(l){if(l.res==='primer intento')t.primer++;else t.ayuda++;
    l.errs.forEach(function(e){if(!e.err)return;const x=t.errs[e.err]||{n:0,ver:e.ver||null};x.n++;if(e.ver)x.ver=e.ver;t.errs[e.err]=x})});
  r[tpl.id]=t;jset('registro',r);
}
function registroHTML(){
  const r=registro();const ids=Object.keys(r);
  if(!ids.length)return '<p class="muted">Todavía no hay registro. Aparecerá aquí cuando practiques. Es privado y no compara con nadie.</p>';
  return ids.map(function(id){const t=r[id];const tpl=PLANTILLAS.filter(function(p){return String(p.id)===id})[0];if(!tpl)return '';
    const errs=Object.keys(t.errs).map(function(k){const x=t.errs[k];return '<li>'+x.n+' de «'+esc(k)+'»'+(x.ver?' — <a href="#/resolucion/'+x.ver[0]+'?paso='+x.ver[1]+'" data-ir-ej="'+x.ver[0]+'" data-paso="'+x.ver[1]+'">se explica en '+ART(x.ver[0])+', Paso '+x.ver[1]+'</a>':'')+'</li>'}).join('');
    return '<div class="reg-b"><h3>'+RO(tpl.id)+' · '+esc(tpl.nombre)+'</h3><p>'+t.n+' ejercicio'+(t.n===1?'':'s')+' · '+t.primer+' decisión'+(t.primer===1?'':'es')+' al primer intento · '+t.ayuda+' con ayuda</p>'+(errs?'<ul class="lista-s">'+errs+'</ul>':'')+'</div>'}).join('');
}
function semillaNueva(tpl,idxActual){let s,t=0;do{s=1000+Math.floor(Math.random()*9000);t++}while(pick(tpl.pool,s).idx===idxActual&&t<30);return s}
function practicaMenu(cont,mensaje){
  practicaS=null;
  cont.classList.remove('pr-on');Array.prototype.slice.call(cont.classList).forEach(function(c){if(/^pc\d+$/.test(c))cont.classList.remove(c)});
  cont.innerHTML=M('<p class="intro">¿Qué quieres practicar? Elige una pregunta; tú decides cuántos ejercicios hacer. Es práctica sin nota.</p>'+(mensaje?'<p class="aviso">'+mensaje+'</p>':'')+
   '<div class="prac-menu">'+PLANTILLAS.map(function(tpl){return '<button class="prac-c pc'+tpl.id+'" data-tpl="'+tpl.id+'"><span class="prac-n" aria-hidden="true">'+LT(tpl.id)+'</span><span class="prac-q">'+RO(tpl.id)+'</span><span class="prac-t">'+esc(tpl.nombre)+'</span><span class="prac-d">'+esc(tpl.resumen)+'</span><span class="prac-f"><span class="prac-m">≈ '+tpl.min+' min</span><span class="prac-go">Empezar →</span></span></button>'}).join('')+'</div>'+
   '<div class="prac-sec"><section class="card"><h2>Repaso mezclado (opcional)</h2><p>Una invitación corta: hasta 3 ejercicios, uno por pregunta, empezando por donde más te costó.</p><button class="btn" id="repaso">Empezar el repaso</button></section>'+
   '<section class="card" data-noprint><h2>Mi registro (privado)</h2>'+registroHTML()+'</section></div>');
  $$('.prac-c',cont).forEach(function(b){b.addEventListener('click',function(){const tpl=PLANTILLAS.filter(function(p){return String(p.id)===b.getAttribute('data-tpl')})[0];iniciarPractica(cont,tpl,semillaNueva(tpl,-1),null)})});
  $('#repaso',cont).addEventListener('click',function(){
    const r=registro();
    const orden=PLANTILLAS.slice().sort(function(a,b){const ra=r[a.id]?r[a.id].ayuda/(r[a.id].primer+r[a.id].ayuda||1):0.5,rb=r[b.id]?r[b.id].ayuda/(r[b.id].primer+r[b.id].ayuda||1):0.5;return rb-ra}).slice(0,3);
    iniciarPractica(cont,orden[0],semillaNueva(orden[0],-1),{repaso:{orden:orden,k:0}});
  });
  $$('[data-ir-ej]',cont).forEach(function(a){a.addEventListener('click',function(ev){if(!USE_HASH){ev.preventDefault();ir('resolucion',{q:parseInt(a.getAttribute('data-ir-ej'),10),paso:parseInt(a.getAttribute('data-paso'),10)})}})});
}
function pintarDots(S,k){$$('.pdots i',S.cont).forEach(function(d,i){d.className=i<k?'d':(i===k?'n':'')});const c=$('.pchip',S.cont);if(c)c.textContent='Decisión '+Math.min(k+1,S.bloques.length)+' de '+S.bloques.length}
function iniciarPractica(cont,tpl,seed,ctx){
  const k=pick(tpl.pool,seed);
  const S={cont:cont,tpl:tpl,seed:seed,inst:k.i,idx:k.idx,bloques:tpl.bloques(k.i,k.r),att:0,helpF:false,ctx:ctx||{},cerrado:false,solMostrada:false,errsF:[]};
  S.log=S.bloques.map(function(){return {fails:0,hint:false,done:false,res:'',errs:[]}});
  practicaS=S;
  Array.prototype.slice.call(cont.classList).forEach(function(c){if(/^pc\d+$/.test(c))cont.classList.remove(c)});cont.classList.add('pr-on','pc'+tpl.id);
  cont.innerHTML='';
  const top=el('div','top-p',M('<button class="btn volver">← Volver al menú</button><strong class="ptit">'+RO(tpl.id)+' · '+esc(tpl.nombre)+'</strong>'+(S.ctx.repaso?'<span class="chip c1">Repaso '+(S.ctx.repaso.k+1)+' de '+S.ctx.repaso.orden.length+'</span>':'')+'<span class="chip c1 pchip">Decisión 1 de '+S.bloques.length+'</span><span class="pdots" aria-hidden="true">'+S.bloques.map(function(){return '<i></i>'}).join('')+'</span>'));
  cont.appendChild(top);
  $('.volver',top).addEventListener('click',function(){practicaMenu(cont)});
  cont.appendChild(el('section','card enun',M('<h2>Problema</h2><div class="stmt">'+tpl.enunciado(S.inst)+'</div>')));
  pintarDots(S,0);
  agregarBloque(cont,S,0);
}
function pregunta(t){const s=String(t).replace(/^Paso \d+:\s*/,'');return s.charAt(0).toUpperCase()+s.slice(1)}
function agregarBloque(cont,S,k){
  const b=S.bloques[k],st=S.log[k];
  const card=el('section','card bloque');
  card.innerHTML='<div class="bsum" hidden></div>';
  const bc=el('div','bcont');
  bc.innerHTML=M('<p class="eyebrow">Decisión '+(k+1)+'</p><h2 class="qq">'+pregunta(b.titulo)+'</h2><p class="bi">'+b.intro+'</p>');
  const ops=el('div','opts');ops.setAttribute('role','group');ops.setAttribute('aria-label','Alternativas');
  const fb=el('div','fb');fb.setAttribute('role','status');fb.setAttribute('aria-live','polite');
  const row=el('div','row');
  const hintB=el('button','pista','No sé cuál elegir'),contB=el('button','btn go','Continuar →');contB.hidden=true;
  hintB.innerHTML=ico('tip')+' <span>No sé cuál elegir</span>';
  b.opciones.forEach(function(o,i){
    const btn=el('button','opt o-'+'ABC'[i],'<span class="lt">'+'ABC'[i]+'</span><span class="ot">'+M(o.html)+'</span><span class="st" aria-hidden="true"></span>');
    btn.type='button';o.btn=btn;ops.appendChild(btn);
    btn.addEventListener('click',function(){elegir(cont,S,k,i,fb,hintB,contB)});
  });
  hintB.addEventListener('click',function(){if(st.done)return;st.hint=true;fb.innerHTML='<div class="hint">'+ico('tip')+'<div><b>Pista.</b> '+M(b.pista)+'<div class="muted">Pedir una pista cuenta como ayuda en tu registro.</div></div></div>'});
  contB.addEventListener('click',function(){
    contB.disabled=true;
    const sum=$('.bsum',card);
    sum.innerHTML=ico('ok')+'<span class="bs-t">'+(k+1)+' · '+M(pregunta(b.titulo))+'</span><span class="tg '+(st.res==='primer intento'?'a':'b')+'">'+(st.res==='primer intento'?'Primer intento':'Con ayuda')+'</span>'+ico('chev');
    sum.hidden=false;bc.hidden=true;card.classList.add('plegado');
    sum.setAttribute('role','button');sum.tabIndex=0;
    function alternar(){const ab=bc.hidden;bc.hidden=!ab;card.classList.toggle('plegado',!ab)}
    sum.addEventListener('click',alternar);sum.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();alternar()}});
    pintarDots(S,k+1);
    if(k+1<S.bloques.length)agregarBloque(cont,S,k+1);else agregarFinal(cont,S);
  });
  row.appendChild(hintB);row.appendChild(contB);
  bc.appendChild(ops);bc.appendChild(fb);bc.appendChild(row);card.appendChild(bc);cont.appendChild(card);
  try{card.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}
}
function elegir(cont,S,k,i,fb,hintB,contB){
  const b=S.bloques[k],st=S.log[k],o=b.opciones[i];
  if(st.done)return;
  function terminar(){hintB.hidden=true;b.opciones.forEach(function(x){x.btn.disabled=true});contB.hidden=false;contB.focus()}
  function marca(btn,tipo){btn.classList.add(tipo);$('.st',btn).innerHTML=ico(tipo==='good'?'ok':'fallo')}
  if(o.ok){
    st.done=true;st.res=(st.fails===0&&!st.hint)?'primer intento':'con ayuda';
    marca(o.btn,'good');
    fb.innerHTML='<div class="fbk ok-f">'+ico('ok')+'<div><div class="ft">Correcto</div><p>'+esc(b.okMsg)+'</p><div class="rvl2">'+M(b.reveal)+'</div></div></div>';
    terminar();
  }else{
    st.fails++;st.errs.push({err:o.err,ver:o.ver});marca(o.btn,'bad');o.btn.disabled=true;
    const meta='<div class="meta"><span>Tipo de error: '+esc(o.err)+'</span>'+(o.ver?'<span>Se explica en '+ART(o.ver[0])+', Paso '+o.ver[1]+'</span>':'')+'</div>';
    if(st.fails===1){
      fb.innerHTML='<div class="fbk">'+ico('fallo')+'<div><div class="ft">No es la mejor opción</div><p>'+esc(o.msg)+'</p>'+meta+'<p class="muted">Puedes intentarlo otra vez.</p></div></div>';
    }else{
      st.done=true;st.res='con ayuda';
      b.opciones.forEach(function(x){if(x.ok){marca(x.btn,'good')}});
      fb.innerHTML='<div class="fbk">'+ico('fallo')+'<div><div class="ft">Tampoco</div><p>'+esc(o.msg)+'</p>'+meta+'<div class="rvl2"><b>Te muestro el paso:</b> '+M(b.okHtml)+'. '+esc(b.okMsg)+' '+M(b.reveal)+'</div><p class="muted">Este bloque queda anotado como «con ayuda».</p></div></div>';
      terminar();
    }
  }
}
function agregarFinal(cont,S){
  const tpl=S.tpl,vn=(tpl.vn!=null?tpl.vn:(VNAME[tpl.id]||''));
  // Tipo de respuesta: por defecto vector (a, b). Una plantilla puede traer respuesta:{placeholder, parse(texto), tex(valor,exacto), msg} para otros tipos (número, fracción, expresión).
  const rp=tpl.respuesta||{};
  const parseR=rp.parse||(typeof parseVec==='function'?parseVec:function(){return null});
  const texR=rp.tex||function(v,exacto){return '\\V{'+vn+'}='+vT(exacto?v[0]:+v[0].toFixed(4),exacto?v[1]:+v[1].toFixed(4))};
  const msgR=rp.msg||'Todavía no se lee como vector.';
  const card=el('section','card final');
  card.innerHTML=M('<p class="eyebrow">Resultado final</p><h2 class="qq">Ahora lo calculas tú</h2><p class="bi">'+tpl.finalEtq(S.inst)+'</p>');
  const lab=el('label','sr-only','Tu respuesta para '+vn);lab.setAttribute('for','resp');
  const inp=el('input','fin');inp.type='text';inp.id='resp';inp.placeholder=rp.placeholder||'(a, b)';inp.autocomplete='off';
  const und=el('div','muted und');und.setAttribute('aria-live','polite');
  const fb=el('div','fb');fb.setAttribute('role','status');fb.setAttribute('aria-live','polite');
  const row=el('div','row');
  const chk=el('button','btn go','Comprobar'),help=el('button','btn','Ayuda'),sol=el('button','btn','Ver la solución');
  row.appendChild(chk);row.appendChild(help);row.appendChild(sol);
  card.appendChild(lab);card.appendChild(inp);card.appendChild(und);card.appendChild(row);card.appendChild(fb);cont.appendChild(card);
  inp.addEventListener('input',function(){
    const v=parseR(inp.value);
    if(!inp.value.trim()){und.textContent='';return}
    und.innerHTML=v?M('Entendí: $'+texR(v,false)+'$'):msgR;
  });
  function comprobar(){
    const v=parseR(inp.value);const c=tpl.clasifica(S.inst,v);
    if(c.tipo==='formato'){fb.innerHTML='<span class="muted">'+esc(c.msg)+'</span>';return}
    S.att++;
    if(c.tipo==='ok'){
      fb.innerHTML='<div class="fbk ok-f">'+ico('ok')+'<div><div class="ft">Correcto</div><p>'+M('$'+texR(tpl.resultado(S.inst),true)+'$')+'. Compáralo con la solución completa.</p></div></div>';
      chk.disabled=true;inp.disabled=true;cerrar(cont,S,true);
    }else{
      if(c.err)S.errsF.push(c.err);
      fb.innerHTML='<div class="fbk">'+ico('fallo')+'<div><div class="ft">'+(c.tipo==='cerca'?'Vas cerca':'No coincide')+'</div><p>'+esc(c.msg)+'</p></div></div>';
    }
  }
  chk.addEventListener('click',comprobar);inp.addEventListener('keydown',function(e){if(e.key==='Enter')comprobar()});
  help.addEventListener('click',function(){S.helpF=true;fb.innerHTML='<div class="hint">'+ico('tip')+'<div><b>Ayuda.</b> '+M(tpl.ayuda(S.inst))+'</div></div>'});
  sol.addEventListener('click',function(){cerrar(cont,S,true)});
  inp.focus();
}
function mostrarSolucion(cont,S){
  if(S.solMostrada)return;S.solMostrada=true;
  const c=el('section','card sol-c');
  c.innerHTML=M('<h2>Solución completa (para comparar)</h2><ol class="lista sol">'+S.tpl.solucion(S.inst).map(function(t){return '<li>'+t+'</li>'}).join('')+'</ol>');
  cont.appendChild(c);
}
function cerrar(cont,S,conSol){
  if(S.cerrado)return;S.cerrado=true;
  if(conSol)mostrarSolucion(cont,S);
  guardarRegistro(S.tpl,S.log,S.att);
  const lineas=S.log.map(function(s,i){return '<li>Decisión '+(i+1)+': '+s.res+(s.errs.length?' · errores: '+s.errs.map(function(e){return esc(e.err)}).join(', '):'')+'</li>'}).join('');
  const reg=el('section','card reg-c',M('<h2>Tu registro de esta práctica <span class="muted">(privado, sin puntaje)</span></h2><ul class="reg">'+lineas+'</ul>'));
  cont.appendChild(reg);
  const ex=el('div','row');const note=el('p','muted');
  const rep=S.ctx.repaso;
  if(rep){
    if(rep.k+1<rep.orden.length){const n=el('button','btn go','Siguiente ejercicio del repaso ('+(rep.k+2)+' de '+rep.orden.length+')');ex.appendChild(n);
      n.addEventListener('click',function(){const t=rep.orden[rep.k+1];iniciarPractica(cont,t,semillaNueva(t,-1),{repaso:{orden:rep.orden,k:rep.k+1}})})}
    else{const f=el('button','btn go','Terminar el repaso');ex.appendChild(f);f.addEventListener('click',function(){practicaMenu(cont,'¡Repaso terminado! Puedes volver a practicar lo que quieras.')})}
    const s=el('button','btn','Salir del repaso');ex.appendChild(s);s.addEventListener('click',function(){practicaMenu(cont)});
  }else{
    const b1=el('button','btn go','Otro parecido'),b2=el('button','btn bt-rep','Repetir este mismo'),b3=el('button','btn bt-otra','Elegir otra pregunta'),b4=el('button','btn bt-fin','Terminar por hoy');
    b1.addEventListener('click',function(){iniciarPractica(cont,S.tpl,semillaNueva(S.tpl,S.idx),null)});
    b2.addEventListener('click',function(){iniciarPractica(cont,S.tpl,S.seed,null)});
    b3.addEventListener('click',function(){practicaMenu(cont)});
    b4.addEventListener('click',function(){practicaMenu(cont,'Buen trabajo por hoy. Tu registro queda guardado en este navegador, y puedes volver cuando quieras.')});
    [b1,b2,b3,b4].forEach(function(b){ex.appendChild(b)});
  }
  cont.appendChild(ex);cont.appendChild(note);
}

/* ============================ IMPRESIÓN Y PDF ============================ */
let impresionLista=false;
function estrategiasImpresion(){
  const tj=listaTarjetas();
  return '<h1>Tips para esta PC</h1>'+CATS.map(function(c){
    return '<h2>'+c.leyenda+'</h2><div class="gt-print">'+tj.filter(function(x){return x.cat===c}).map(function(x){
      return '<article class="tj '+c.cl+' abierta"><div class="tj-b"><span class="tj-ic">'+ico(c.ic)+'</span><span class="tj-t">'+esc(x.t)+'</span></div><div class="tj-d"><p>'+x.txt+'</p><p class="tj-v">Dónde lo verás: '+RO(x.ver[0])+' · Paso '+x.ver[1]+'</p></div></article>'}).join('')+'</div>'}).join('');
}
function construirImpresion(){
  const pr=$('#print-root',raiz);if(!pr)return;
  const partes=[heroHTML(false)+'<h2 class="sec-t">¿Qué evalúa esta PC?</h2>'+temasHTML()];
  partes.push(pagFormulario());
  DATOS.ejercicios.forEach(function(e,i){partes.push('<div class="qa'+(i+1)+'">'+pagResolucion(i+1)+'</div>')});
  partes.push(estrategiasImpresion());
  partes.push('<h1>Solucionario de Practica y Refuerza</h1>'+PLANTILLAS.map(function(tpl){
    const seed=100+tpl.id,k=pick(tpl.pool,seed);
    return '<div class="print-q"><h2>'+RO(tpl.id)+' · '+esc(tpl.nombre)+'</h2><p class="ref">Variante de referencia n.º '+seed+'</p><div class="stmt">'+tpl.enunciado(k.i)+'</div><ol class="lista sol">'+tpl.solucion(k.i).map(function(t){return '<li>'+t+'</li>'}).join('')+'</ol></div>';
  }).join(''));
  const cuerpo=partes.map(function(x){return '<section class="print-pag">'+x+'</section>'}).join('');
  pr.innerHTML=M('<table class="print-tabla"><thead><tr><td><div class="esp"></div></td></tr></thead><tbody><tr><td>'+cuerpo+'</td></tr></tbody><tfoot><tr><td><div class="esp"></div></td></tr></tfoot></table>');
  $$('[data-noprint],.nav-pie,.mas,.sel,button,.pausa,.dots,a.btn,.jxg,.jxg-in,.jxg-out,.pruebalo,.lk,.plan-s',pr).forEach(function(n){if(n.parentNode)n.parentNode.removeChild(n)});
  $$('[hidden]',pr).forEach(function(n){n.removeAttribute('hidden')});
  $$('details',pr).forEach(function(d){d.open=true});
  $$('.rw',pr).forEach(function(r){r.classList.add('op')});
  $$('.oculto',pr).forEach(function(n){n.classList.remove('oculto')});
  $$('[id]',pr).forEach(function(n){n.removeAttribute('id')});
  $$('.solo-print-b',pr).forEach(function(n){n.classList.add('ver')});
  impresionLista=true;
}
function prepararImpresion(){if(!impresionLista)construirImpresion();raiz.classList.add('imprimiendo')}
function terminarImpresion(){raiz.classList.remove('imprimiendo')}

  /* ============================ RECORDAR LA POSICIÓN ============================
     Al abrir la asesoría en una pestaña nueva o en pantalla completa, la página se vuelve a cargar y empezaría en
     el inicio. Se guarda en este navegador dónde estabas: la página y la pregunta, los pasos y tips abiertos, el
     filtro de Tips, el texto que veías arriba y, en Practica y Refuerza, el ejercicio (pregunta + semilla) con la
     decisión en que ibas. Si se abre de nuevo en los siguientes 20 s, vuelve a ese lugar; si pasó más tiempo,
     empieza en el inicio. El punto de la pantalla se guarda como «el texto que veías arriba», no como píxeles,
     porque el ancho cambia al ampliar. Con varias ventanas abiertas, solo guarda la que estás usando. */
  const POS_VENTANA = 20000, POS_LATIDO = 3000;
  let posActiva = false, posEspera = null, posMovio = false, posActividad = Date.now();
  const POS_SEL = 'h1,h2,h3,h4,p,li,summary,.eyebrow';
  function posTexto(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim() }
  function posVisible(e) { return e.offsetParent !== null && e.getBoundingClientRect().height > 0 }
  function posAncla() {
    if (window.pageYOffset < 40 || !vista) return null;
    const els = $$(POS_SEL, vista);
    for (let i = 0; i < els.length; i++) {
      const t = posTexto(els[i]); if (t.length < 8) continue;
      const r = els[i].getBoundingClientRect();
      if (r.top >= 0 && r.top < window.innerHeight && posVisible(els[i])) return { tag: els[i].tagName, txt: t.slice(0, 60), off: Math.round(r.top) };
    }
    return null;
  }
  function posBuscar(a) {
    if (!a || !vista) return null;
    return $$(a.tag.toLowerCase(), vista).filter(function (e) { return posTexto(e).slice(0, 60) === a.txt && posVisible(e) })[0] || null;
  }
  function posEstado() {
    const s = { t: Date.now(), ta: posActividad, page: actual, q: actualQ, y: Math.round(window.pageYOffset), a: posAncla() };
    if (!vista) return s;
    if (actual === 'resolucion') {
      s.pasos = []; $$('.rw', vista).forEach(function (r, i) { if ($('.rh', r).getAttribute('aria-expanded') === 'true') s.pasos.push(i) });
      s.rel = []; $$('.relc', vista).forEach(function (d, i) { if (d.open) s.rel.push(i) });
    }
    if (actual === 'estrategias') {
      const on = $('.fl.on', vista); s.f = on ? on.getAttribute('data-f') : 'todo';
      s.cerradas = []; $$('.tj', vista).forEach(function (c, i) { if ($('.tj-b', c).getAttribute('aria-expanded') !== 'true') s.cerradas.push(i) });
    }
    if (actual === 'practica' && practicaS && !practicaS.cerrado && !(practicaS.ctx && practicaS.ctx.repaso)) {
      const S = practicaS, k = S.log.findIndex(function (x) { return !x.done });
      s.pr = {
        tid: S.tpl.id, seed: S.seed, k: k < 0 ? S.bloques.length : k, att: S.att, helpF: S.helpF, errsF: S.errsF,
        log: S.log.map(function (x) { return { fails: x.fails, hint: x.hint, res: x.res, errs: x.errs } })
      };
    }
    return s;
  }
  function posGuardar() {
    if (!posActiva) return;
    const prev = jget('pos', null);
    if (prev && prev.ta && prev.ta > posActividad) return;   // otra ventana tuvo actividad más reciente
    jset('pos', posEstado());
  }
  function posLeer() {
    const p = jget('pos', null), dt = p && p.t ? Date.now() - p.t : -1;
    return dt >= 0 && dt <= POS_VENTANA ? p : null;
  }
  function posArrancar() {
    posActiva = true;
    ['scroll', 'wheel', 'touchstart', 'keydown', 'mousedown', 'mousemove'].forEach(function (ev) {
      window.addEventListener(ev, function () { posActividad = Date.now() }, { passive: true, capture: true });
    });
    posGuardar();
    window.addEventListener('scroll', function () {
      if (posEspera) return;
      posEspera = setTimeout(function () { posEspera = null; posGuardar() }, 500);
    }, { passive: true });
    setInterval(function () { if (document.visibilityState === 'visible') posGuardar() }, POS_LATIDO);
    document.addEventListener('visibilitychange', posGuardar);
    window.addEventListener('pagehide', posGuardar);
  }
  // Vuelve a armar el ejercicio (misma pregunta y misma semilla = mismos números) hasta la decisión en que ibas
  function posReanudarPractica(pr) {
    const tpl = PLANTILLAS.filter(function (t) { return t.id === pr.tid })[0], cont = $('#prac', vista);
    if (!tpl || !cont) return;
    iniciarPractica(cont, tpl, pr.seed, null);
    const S = practicaS;
    for (let j = 0; j < pr.k && j < S.bloques.length; j++) {
      const i = S.bloques[j].opciones.findIndex(function (o) { return o.ok });
      S.bloques[j].opciones[i].btn.click();                     // responde bien para llegar a la decisión en que ibas
      const g = pr.log[j] || {}, st = S.log[j];
      st.fails = g.fails || 0; st.hint = !!g.hint; st.res = g.res || st.res; st.errs = g.errs || [];   // conserva «con ayuda» y los errores
      const card = $$('.card.bloque', cont)[j], cb = card && $('.btn.go', card);
      if (cb) cb.click();
    }
    S.att = pr.att || 0; S.helpF = !!pr.helpF; S.errsF = pr.errsF || [];
  }
  function posRestaurar(p) {
    if (USE_HASH) { try { history.replaceState(null, '', rutaDe(p.page, { q: p.q })) } catch (e) { } }
    if (p.page === 'resolucion') {
      const pc = $('.pc', vista);
      if ((p.pasos || []).length && pc) pc.click();             // la pausa de la figura nunca es obligatoria
      (p.pasos || []).forEach(function (i) { const r = $$('.rw', vista)[i]; if (r && $('.rh', r).getAttribute('aria-expanded') !== 'true') $('.rh', r).click() });
      (p.rel || []).forEach(function (i) { const d = $$('.relc', vista)[i]; if (d) d.open = true });
    }
    if (p.page === 'estrategias') {
      if (p.f && p.f !== 'todo') { const b = $('.fl[data-f="' + p.f + '"]', vista); if (b) b.click() }
      (p.cerradas || []).forEach(function (i) { const c = $$('.tj', vista)[i]; if (c) $('.tj-b', c).click() });
    }
    if (p.page === 'practica' && p.pr) posReanudarPractica(p.pr);
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
      window.addEventListener(ev, function () { posMovio = true }, { passive: true, once: true });
    });
    function una() {
      if (posMovio) return;
      const el = posBuscar(p.a), y = el ? Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - p.a.off) : (p.y || 0);
      try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }) } catch (e) { window.scrollTo(0, y) }
    }
    una();
    window.addEventListener('load', una);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(una);   // imágenes, fuentes y fórmulas pueden cambiar la altura
    setTimeout(una, 500); setTimeout(una, 1200);
    setTimeout(posArrancar, 1300);
  }

/* ============================ Inicio ============================ */
function iniciarApp(){
  raiz=document.getElementById('asesoria');
  construirCascaron();
  vista.innerHTML='<p class="cargando">Cargando…</p>';
  function arrancar(){
    construirImpresion();
    const primera=parseHash();
    const pos=posLeer(); // dónde estabas, si abriste la asesoría hace instantes
    const sinHash=!(window.location.hash||'').replace(/^#\/?/,'');
    const recuperar=!!pos&&USE_HASH&&(sinHash||(primera.id===pos.page&&primera.q===pos.q)); // un enlace con otra página manda
    if(recuperar){mostrar(pos.page,{q:pos.q,sinFoco:true});posRestaurar(pos)}
    else{mostrar(USE_HASH?primera.id:'inicio',{q:primera.q,paso:primera.paso,f:primera.f,c:primera.c,p:primera.p,sinFoco:true});posArrancar()}
    if(USE_HASH)window.addEventListener('hashchange',function(){const h=parseHash();mostrar(h.id,{q:h.q,paso:h.paso,f:h.f,c:h.c,p:h.p})});
    const listo=[];
    if(document.fonts&&document.fonts.ready)listo.push(document.fonts.ready);
    listo.push(Promise.all($$('img',raiz).map(function(im){return im.complete?1:new Promise(function(r){im.onload=r;im.onerror=r})})));
    const tope=new Promise(function(r){setTimeout(r,2500)});
    Promise.race([Promise.all(listo),tope]).then(function(){raiz.setAttribute('data-listo','1')});
  }
  cargarKatex().then(arrancar,arrancar);
  window.addEventListener('beforeprint',prepararImpresion);
  window.addEventListener('afterprint',terminarImpresion);
  if(TEST){TEST.api={mostrar:mostrar,ir:ir,PLANTILLAS:PLANTILLAS,DATOS:DATOS,parseVec:(typeof parseVec==='function'?parseVec:null),clasificar:(typeof clasificar==='function'?clasificar:null),pick:pick,construirImpresion:construirImpresion,jget:jget,PREFIJO:PREFIJO,M:M,practicaMenu:practicaMenu,iniciarPractica:iniciarPractica,semillaNueva:semillaNueva,registro:registro,listaTarjetas:listaTarjetas}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarApp);else iniciarApp();

})();