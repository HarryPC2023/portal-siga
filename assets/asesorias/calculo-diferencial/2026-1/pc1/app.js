/* Asesoría web · Cálculo Diferencial PC1. Sin dependencias ni variables globales. */
(function(){
'use strict';
const {tipos,E,tips,calent,tb,G,rnd,mezcla}=window.AW;
const PRE='siga_aw_calculo-diferencial_pc1_2026-1_';
const ls={get(k){try{return JSON.parse(localStorage.getItem(PRE+k))}catch(e){return null}},set(k,v){try{localStorage.setItem(PRE+k,JSON.stringify(v))}catch(e){}}};
const root=document.getElementById('asesoria');
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.innerHTML=x;return e};
const q=(s,r)=>(r||root).querySelector(s), qa=(s,r)=>Array.from((r||root).querySelectorAll(s));
const letras=Object.keys(tipos), byId=id=>E.find(e=>e.id===id);
const nom=e=>e.t+' · '+(E.filter(x=>x.t===e.t).indexOf(e)+1);
const ico={paso:'<path d="M5 12h14M13 6l6 6-6 6"/>',tip:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z"/>',err:'<path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.5"/>',res:'<path d="m5 12 5 5 9-10"/>',llev:'<path d="M6 3h12v18l-6-4-6 4z"/>',por:'<path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.5"/>',cri:'<path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',como:'<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/>'};
const I=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ico[k]+'</svg>';
const panel=(c,k,t,x)=>x?`<section class="pn ${c}"><h4>${I(k)}<span>${t}</span></h4><div>${x}</div></section>`:'';

/* Venn: se pinta región por región en un lienzo */
function venn(fn,dom,titulo){
  const W=300,H=230,cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const x=cv.getContext('2d'),img=x.createImageData(W*2,H*2);
  const cs=[[112,95],[188,95],[150,148]],R=64,col=getComputedStyle(root).getPropertyValue('--p3').trim()||'#0F9D8A';
  const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
  for(let j=0;j<H*2;j++)for(let i=0;i<W*2;i++){const [a,b,c]=cs.map(([cx,cy])=>(i/2-cx)**2+(j/2-cy)**2<R*R);
    let p=[255,255,255];if(dom&&!dom(a,b,c))p=((i+j)%14<3)?[150,150,160]:[236,236,240];else if(fn(a,b,c))p=rgb;
    const k=(j*W*2+i)*4;img.data.set([p[0],p[1],p[2],255],k)}
  x.putImageData(img,0,0);x.scale(2,2);x.strokeStyle='#2A2140';x.lineWidth=1.6;cs.forEach(([cx,cy])=>{x.beginPath();x.arc(cx,cy,R,0,7);x.stroke()});
  x.strokeRect(1,1,W-2,H-2);x.fillStyle='#2A2140';x.font='700 17px sans-serif';[['A',50,45],['B',238,45],['C',144,226],['U',12,22]].forEach(t=>x.fillText(t[0],t[1],t[2]));
  return `<figure><img src="${cv.toDataURL()}" alt="Diagrama de Venn: ${titulo}" width="300" height="230"><figcaption>${titulo}</figcaption></figure>`;
}
function vennHTML(v){return `<div class="venn"><h4>Comprobación con diagrama de Venn</h4><div>${venn(v.f,v.dom,'Expresión original')}${venn(v.g,v.dom,'Resultado: '+v.lg)}</div>${v.dom?'<p class="muted">Las zonas rayadas quedan vacías por la condición.</p>':''}</div>`}

/* ---------- Páginas ---------- */
function inicio(){
  const cards=letras.map((l,i)=>{const t=tipos[l];return `<article class="qt c${i+1}${t.extra?' extra':''}"><header><b class="num">${l}</b><h3>${t.n}</h3></header><p>${t.idea}</p><small>Viene de ${t.de}</small><div class="acts"><a class="btn go" href="#/resolucion/${E.find(e=>e.t===l).id}">Ver resolución</a><a class="btn" href="#/practica/${l}">Practicar</a></div></article>`}).join('');
  return `<section class="portada"><div><h1>Cálculo Diferencial</h1><p class="pills"><span>PC1 · 26-1</span><span>Lógica y conjuntos</span><span>Tipos A–G + extra</span></p><p class="sub">Vamos paso a paso: tú decides el ritmo.</p><p class="acts"><a class="btn go" href="#/formulario">Empezar por la teoría</a><a class="btn" href="#/practica">Ir a Practica</a></p></div>
<svg class="arte" viewBox="0 0 300 220" role="img" aria-label="Conjuntos y conectores lógicos"><g fill-opacity=".45" stroke="#2A2140" stroke-width="2"><circle cx="115" cy="90" r="70" fill="var(--p1)"/><circle cx="190" cy="90" r="70" fill="var(--p2)"/><circle cx="152" cy="145" r="62" fill="var(--p3)"/></g><g font-size="34" font-weight="700" fill="#2A2140" text-anchor="middle"><text x="75" y="85">∧</text><text x="232" y="85">∨</text><text x="152" y="180">~</text><text x="152" y="115">⇔</text></g></svg></section>
<h2>Tipos de problema<small>Entra por donde necesites.</small></h2><div class="grid">${cards}</div>
<div class="fila noprint"><section class="caja warm" id="warm"></section><section class="caja repaso"><h3>Repaso rápido</h3>${tips.map((t,i)=>`<a class="rp ${t.c}" href="#/tips/${i}"><small>${t.k}</small>${t.t}</a>`).join('')}<a class="btn" href="#/tips">Ver todos los tips</a></section></div>`;
}
let ci=0;
function calentar(){const w=q('#warm');if(!w)return;const c=calent[ci],ops=mezcla(rnd(Date.now()%9999),c.ops.map((t,i)=>({t,ok:i===c.ok})));
  w.innerHTML=`<h3>Calentamiento de 10 segundos</h3><p><b>${c.q}</b></p>${ops.map(o=>`<button class="alt" data-ok="${o.ok?1:0}">${o.t}</button>`).join('')}<p class="fb" aria-live="polite"></p><button class="btn otra">Otra pregunta</button>`;
  qa('.alt',w).forEach(b=>b.onclick=()=>{qa('.alt',w).forEach(x=>{x.disabled=true;if(x.dataset.ok==='1')x.classList.add('ok')});if(b.dataset.ok!=='1')b.classList.add('no');q('.fb',w).textContent=(b.dataset.ok==='1'?'Correcto. ':'No es la mejor opción. ')+c.why});
  q('.otra',w).onclick=()=>{ci=(ci+1)%calent.length;calentar()};
}
function formulario(){
  const card=(t,x,n)=>`<article class="fx c${n}"><h3>${t}</h3>${x}</article>`;
  const L=[['Involución','~(~p) ≡ p'],['Idempotencia','p∨p ≡ p · p∧p ≡ p'],['Conmutativa','p∨q ≡ q∨p'],['Asociativa','(p∨q)∨r ≡ p∨(q∨r)'],['Distributiva','p∧(q∨r) ≡ (p∧q)∨(p∧r)<br>p∨(q∧r) ≡ (p∨q)∧(p∨r)'],['De Morgan','~(p∨q) ≡ ~p∧~q<br>~(p∧q) ≡ ~p∨~q'],['Absorción','p∨(p∧q) ≡ p · p∧(p∨q) ≡ p'],['Semiabsorción','p∨(~p∧q) ≡ p∨q<br>p∧(~p∨q) ≡ p∧q'],['Condicional','p→q ≡ ~p∨q'],['Bicondicional','p↔q ≡ (p∧q)∨(~p∧~q)'],['Diferencia simétrica','pΔq ≡ (p∧~q)∨(q∧~p) ≡ ~(p↔q)'],['Complemento y neutros','p∨~p ≡ V · p∧~p ≡ F<br>p∨F ≡ p · p∧V ≡ p']];
  return `<h1>Formulario y teoría</h1><p class="sub">Lo necesario para esta evaluación, antes de los ejercicios.</p>
<h2>¿Por dónde empiezo?</h2><div class="tw"><table class="leyes"><thead><tr><th>Si el enunciado…</th><th>Prueba primero</th><th>Tipo</th></tr></thead><tbody>${[['tiene corchetes repetidos o «→» largos','nombrar bloques y mirar la estructura externa','a1','A'],['da una condición que es V o F','sacar qué valores quedan permitidos','b2','B'],['está en palabras','subrayar las ideas que se repiten','c1','C'],['pide simplificar conjuntos','buscar X∪(X∩Y) y complementos escondidos','d1','D'],['empieza con «Si A⊂B…» o «= ∅»','traducir la condición','e2','E'],['dice «demuestre» ⊂ o =','x genérico y letras p, q, r','f1','F'],['tiene «⇒» o «⇔» entre conjuntos','suponer la hipótesis y seguir a x','g1','G'],['pide dominio o una desigualdad con n','listar condiciones o buscar un puente','h2','H']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td><a href="#/resolucion/${r[2]}">${r[3]}</a></td></tr>`).join('')}</tbody></table></div>
<h2>Conectores</h2><div class="tw"><table class="leyes centro"><thead><tr><th>p</th><th>q</th><th>~p</th><th>p∧q</th><th>p∨q</th><th>p→q</th><th>p↔q</th><th>pΔq</th></tr></thead><tbody><tr><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td><td>V</td><td>F</td></tr><tr><td>V</td><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td><td>V</td></tr><tr><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td></tr><tr><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td></tr></tbody></table></div>
<h2>Leyes del álgebra proposicional</h2><div class="grid chica">${L.map((l,i)=>card(l[0],'<p class="formula">'+l[1]+'</p>',i%8+1)).join('')}</div>
<h2>Cuantificadores y conjuntos</h2><div class="grid">${card('Negar cuantificadores','<p class="formula">~(∀x: P) ≡ ∃x: ~P<br>~(∃x: P) ≡ ∀x: ~P</p><p>«Necesario q para p»: p→q. «Basta p para q»: p→q.</p>',1)}${card('Operaciones como lógica','<p class="formula">x∈A∪B ⇔ p∨q<br>x∈A∩B ⇔ p∧q<br>x∈A′ ⇔ ~p<br>x∈A−B ⇔ p∧~q<br>x∈AΔB ⇔ pΔq</p>',2)}${card('Relaciones útiles','<p class="formula">A−B = A∩B′<br>A⊂B ⇔ A∩B = A ⇔ A∪B = B ⇔ A−B = ∅<br>X∪Y = ∅ ⇔ X = ∅ y Y = ∅</p>',3)}${card('Esquema de demostración','<p>⊂: sea x en la izquierda y llega a la derecha.<br>=: dos inclusiones o una cadena de ⇔.<br>⇔: dos demostraciones.</p>',4)}${card('Extra: dominio','<p class="formula">√u existe si u ≥ 0<br>a/b existe si b ≠ 0<br>a/b ≥ 0: mismos signos (o a = 0)</p>',5)}${card('Extra: medias','<p class="formula">(a₁+…+aₙ)/n ≥ ⁿ√(a₁·…·aₙ), con aᵢ ≥ 0</p>',6)}</div>`;
}
function pasoHTML(e,p,i,open){
  const t=p.tip!==undefined?tips[p.tip]:null;
  return `<article class="paso${open?' op':''}"><h3><button aria-expanded="${!!open}"><b class="num">${i+1}</b><span>${p.t}</span><i aria-hidden="true">▾</i></button></h3><div class="cuerpo"${open?'':' hidden'}>${panel('que','paso','Qué se hace',p.que)}${panel('como','como','Cómo identificar la estrategia',p.como)}<div class="duo">${panel('por','por','Por qué se hace',p.por)}${panel('cri','cri','Criterio',p.crit)}${panel('res','res','Resultado',p.res)}${panel('err','err','Error típico',p.err)}</div>${t?`<details class="rel ${t.c}"><summary>${I('tip')} Tip relacionado: «${t.t}»</summary><p>${t.x}</p></details>`:''}</div></article>`;
}
function cuerpoEj(e,open){
  return `<header class="res-h"><h2>${tipos[e.t].extra?'<span class="tag">Extra</span> ':''}${e.titulo}</h2><p class="pills"><span>${nom(e)}</span><span>${e.src}</span></p></header><section class="caja enun"><h4>Enunciado</h4><div>${e.enun}</div></section>${e.pre||''}<h3 class="plan">Plan de la resolución</h3>${e.pasos.map((p,i)=>pasoHTML(e,p,i,open)).join('')}<section class="caja cierre"><h3>${I('res')} Resultado y comprobación</h3><p class="final">${e.res}</p><p>${e.comp}</p>${e.venn?vennHTML(e.venn):''}<h3>${I('llev')} Lo que debes llevarte</h3><p>${e.llevar}</p></section>`;
}
function resolucion(id){
  const e=byId(id)||E[0],i=E.indexOf(e),sig=E[i+1];
  return `<nav class="sel" aria-label="Tipos">${letras.map((l,k)=>`<a class="c${k+1}${l===e.t?' on':''}" href="#/resolucion/${E.find(x=>x.t===l).id}"><b class="num">${l}</b><small>${tipos[l].n}</small></a>`).join('')}</nav><nav class="sub-sel" aria-label="Ejercicios del tipo">${E.filter(x=>x.t===e.t).map(x=>`<a class="${x===e?'on':''}${x.reto?' reto':''}" href="#/resolucion/${x.id}">${x.reto?'★ Reto':x.src.replace('PC1 ','')}</a>`).join('')}</nav>${cuerpoEj(e,false)}<p class="acts nav">${sig?`<a class="btn go" href="#/resolucion/${sig.id}">Siguiente →</a>`:'<a class="btn go" href="#/tips">Ir a Tips →</a>'}<a class="btn" href="#/practica/${e.t}">Practicar este tipo</a></p>`;
}
function pagTips(){return `<h1>Tips</h1><div class="grid tipsg">${tips.map((t,i)=>`<article class="tj ${t.c}" id="tip${i}"><small>${t.k}</small><h3>${t.t}</h3><p>${t.x}</p><a href="#/resolucion/${t.ver}">Dónde lo verás →</a></article>`).join('')}</div>`}

/* ---------- Practica y Refuerza ---------- */
const PR=['A','B','C','D','E','F','G','H'];
function menu(){
  const reg=ls.get('reg')||{};
  return `<h1>Practica y Refuerza</h1><p class="sub">¿Qué quieres practicar? Sin nota: tú decides cuánto.</p><div class="grid">${PR.map((l,i)=>`<a class="qt c${i+1}" href="#/practica/${l}"><header><b class="num">${l}</b><h3>${tipos[l].n}</h3></header><p>${G[l].fijo?'Un ejercicio para decidir cada movimiento.':'Ejercicios con datos nuevos cada vez.'}</p><small>≈ ${tipos[l].min} min</small><span class="btn go">Empezar →</span></a>`).join('')}</div>${Object.keys(reg).length?`<section class="caja"><h3>Tu registro (privado)</h3><ul>${Object.entries(reg).map(([k,v])=>`<li><a href="#/resolucion/${E.find(e=>e.t===k).id}">Tipo ${k}</a>: ${v.ok} decisiones al primer intento, ${v.ay} con ayuda. ${Object.entries(v.err||{}).map(([n,c])=>n+' ('+c+')').join(', ')}</li>`).join('')}</ul></section>`:''}`;
}
const nueva=()=>1+Math.floor(Math.random()*99999);
function practica(l,seed,cont){
  const x=G[l](seed),r=rnd(seed+7);let k=0;
  const log={ok:0,ay:0,err:{}};
  cont.innerHTML=`<p class="acts"><a class="btn" href="#/practica">← Volver al menú</a></p><h1>Tipo ${l} · ${tipos[l].n}</h1><p class="prog">${x.bloques.map((b,i)=>`<b>${i+1}</b>`).join('<i></i>')}<i></i><b>✓</b></p><section class="caja enun"><h4>Problema</h4><div>${x.enun}</div></section><div class="zona"></div>`;
  const zona=q('.zona',cont),dots=qa('.prog b',cont);
  function bloque(){
    if(k>=x.bloques.length)return final();
    dots[k].classList.add('act');
    const b=x.bloques[k],c=h('section','caja bloque');let fallos=0,ayuda=false,hecho=false;
    c.innerHTML=`<p class="eyebrow">Decisión ${k+1} de ${x.bloques.length}</p><h2>${b.q}</h2><div class="ops"></div><div class="fb" aria-live="polite"></div><p class="acts"><button class="btn pista">No sé cuál elegir</button></p>`;
    const ops=q('.ops',c),fb=q('.fb',c);
    function seguir(){hecho=true;if(fallos||ayuda)log.ay++;else log.ok++;dots[k].classList.add('done');qa('.alt',c).forEach(a=>a.disabled=true);q('.pista',c).remove();
      const s=h('button','btn go','Continuar');s.onclick=()=>{s.remove();k++;bloque()};c.appendChild(s)}
    mezcla(r,b.ops.map((o,i)=>({o,i}))).forEach(({o,i},n)=>{const bt=h('button','alt o'+n,`<b>${'ABC'[n]}</b><span>${o.t}</span>`);bt.dataset.ok=i===0?1:0;
      bt.onclick=()=>{if(hecho)return;if(i===0){bt.classList.add('ok');fb.innerHTML=`<p class="bien">✓ Correcto. ${b.pista}</p>`;seguir()}
        else{fallos++;log.err[o.tag]=(log.err[o.tag]||0)+1;bt.classList.add('no');bt.disabled=true;
          if(fallos<2)fb.innerHTML=`<p class="mal"><b>No es la mejor opción…</b> ${o.msg} <span class="tag">${o.tag}</span></p>`;
          else{const good=q('.alt[data-ok="1"]',c);good.classList.add('ok');fb.innerHTML=`<p class="mal">${o.msg} La que corresponde es: <b>${b.ops[0].t}</b>.</p>`;seguir()}}};
      ops.appendChild(bt)});
    q('.pista',c).onclick=()=>{ayuda=true;fb.innerHTML=`<p class="hint">Pista: ${b.pista}</p>`};
    zona.appendChild(c);if(k)c.scrollIntoView({block:'nearest'});
  }
  function final(){
    dots[dots.length-1].classList.add('act');
    const c=h('section','caja bloque');c.innerHTML=`<p class="eyebrow">Resultado final</p><h2>${x.final.q}</h2><div class="ops"></div><div class="fb" aria-live="polite"></div>`;
    mezcla(r,x.final.ops.map((t,i)=>({t,i}))).forEach(({t,i},n)=>{const bt=h('button','alt o'+n%3,`<b>${'ABCD'[n]}</b><span>${t}</span>`);
      bt.onclick=()=>{qa('.alt',c).forEach(a=>{a.disabled=true});if(i===0){bt.classList.add('ok');q('.fb',c).innerHTML='<p class="bien">✓ Correcto.</p>'}else{bt.classList.add('no');q('.fb',c).innerHTML=`<p class="mal">No es. El resultado es <b>${x.final.ops[0]}</b>. Compara con la solución.</p>`}solucion()};
      q('.ops',c).appendChild(bt)});
    zona.appendChild(c);c.scrollIntoView({block:'nearest'});
  }
  function solucion(){
    dots[dots.length-1].classList.add('done');
    const reg=ls.get('reg')||{},v=reg[l]||{ok:0,ay:0,err:{}};v.ok+=log.ok;v.ay+=log.ay;for(const e in log.err)v.err[e]=(v.err[e]||0)+log.err[e];reg[l]=v;ls.set('reg',reg);
    const c=h('section','caja cierre',`<h3>Solución completa</h3><ol>${x.sol.map(s=>'<li>'+s+'</li>').join('')}</ol><p class="acts">${G[l].fijo?'':'<button class="btn go otro">Otro parecido</button>'}<button class="btn rep">Repetir este mismo</button><a class="btn" href="#/practica">Elegir otra pregunta</a><a class="btn" href="#/inicio">Terminar por hoy</a></p>`);
    zona.appendChild(c);
    if(q('.otro',c))q('.otro',c).onclick=()=>{let s=nueva(),n=0;while(G[l](s).enun===x.enun&&n++<30)s=nueva();practica(l,s,cont);window.scrollTo(0,0)};
    q('.rep',c).onclick=()=>{practica(l,seed,cont);window.scrollTo(0,0)};
  }
  bloque();
}

/* ---------- Impresión: todo abierto, generado desde la carga ---------- */
function impresion(){
  const pr=q('#print-root');
  const sol=PR.map(l=>{const x=G[l](101);return `<article class="caja"><h3>Tipo ${l} · ${tipos[l].n}</h3><p class="muted">Variante de referencia 101</p><div>${x.enun}</div><ol>${x.sol.map(s=>'<li>'+s+'</li>').join('')}</ol></article>`}).join('');
  pr.innerHTML=(inicio()+formulario()+'<h1>Resolución</h1>'+E.map(e=>cuerpoEj(e,true)).join('')+pagTips()+'<h1>Solucionario de Practica y Refuerza</h1>'+sol).replace(/ id="[^"]*"/g,'');
  qa('.rel',pr).forEach(n=>n.remove());/* los tips ya salen juntos en su sección */qa('details',pr).forEach(d=>d.open=true);qa('.noprint',pr).forEach(n=>n.remove());
}

/* ---------- Armazón y rutas ---------- */
const PAG=[['inicio','Inicio'],['formulario','Formulario'],['resolucion','Resolución'],['tips','Tips'],['practica','Practica y Refuerza']];
root.innerHTML=`<header class="cab noprint"><a class="marca" href="#/inicio"><b class="logo">CD</b><span><strong>Asesoría PC1 26-1</strong><small>Cálculo Diferencial</small></span></a><nav aria-label="Secciones">${PAG.map(p=>`<a data-p="${p[0]}" href="#/${p[0]}">${p[1]}</a>`).join('')}</nav><div class="imp"><button class="btn imp-b" aria-expanded="false"><i aria-hidden="true">🖨️</i><span> Imprimir / PDF</span></button><div class="imp-p" hidden><button class="btn" data-m="color">Con colores</button><button class="btn" data-m="tinta">Ahorro de tinta</button><p>Para un PDF más limpio, desmarca «Encabezados y pies de página» en Más ajustes.</p><p class="aviso" aria-live="polite"></p></div></div></header><main id="vista" tabindex="-1"></main><button class="subir noprint" aria-label="Volver arriba" hidden>↑</button><div id="print-root" aria-hidden="true"></div>`;
const vista=q('#vista');
function ruta(){
  const [p0,a]=location.hash.replace(/^#\/?/,'').split('/');const p=PAG.some(x=>x[0]===p0)?p0:'inicio';
  if(p==='inicio'){vista.innerHTML=inicio();calentar()}
  else if(p==='formulario')vista.innerHTML=formulario();
  else if(p==='resolucion')vista.innerHTML=resolucion(a);
  else if(p==='tips'){vista.innerHTML=pagTips()}
  else if(G[a]){vista.innerHTML='<div></div>';practica(a,nueva(),vista.firstChild)}
  else vista.innerHTML=menu();
  qa('.cab nav a').forEach(x=>{const on=x.dataset.p===p;x.classList.toggle('act',on);if(on){x.setAttribute('aria-current','page');x.parentNode.scrollLeft=x.offsetLeft-x.parentNode.offsetLeft-30}else x.removeAttribute('aria-current')});
  qa('.sel .on',vista).forEach(x=>x.parentNode.scrollLeft=x.offsetLeft-x.parentNode.offsetLeft-30);
  window.scrollTo(0,0);if(p==='tips'&&a){const t=q('#tip'+a,vista);if(t)t.scrollIntoView()}
}
vista.addEventListener('click',ev=>{const b=ev.target.closest('.paso>h3 button');if(!b)return;const o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o);b.closest('.paso').classList.toggle('op',!o);b.parentNode.nextElementSibling.hidden=o});
const ib=q('.imp-b'),ip=q('.imp-p');
ib.onclick=()=>{ip.hidden=!ip.hidden;ib.setAttribute('aria-expanded',!ip.hidden)};
let marco=false;try{marco=window.self!==window.top}catch(e){marco=true}
const tinta=t=>root.classList.toggle('tinta',t);tinta(ls.get('tinta')===true);
qa('[data-m]').forEach(b=>b.onclick=()=>{const t=b.dataset.m==='tinta';ls.set('tinta',t);tinta(t);let visor=null;if(marco){try{visor=window.parent.document.querySelector('[data-accion="imprimir"]')}catch(e){}}if(visor){ip.hidden=true;visor.click()}else if(marco)q('.aviso').textContent='Modo guardado. Usa el botón de imprimir del visor.';else{ip.hidden=true;window.print()}});
const sb=q('.subir');window.addEventListener('scroll',()=>{sb.hidden=window.scrollY<420},{passive:true});sb.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
/* Recordar dónde estabas (20 s), p. ej. al abrir en pestaña nueva */
const guardar=()=>ls.set('pos',{t:Date.now(),h:location.hash,y:window.scrollY,a:qa('.paso',vista).map(x=>x.classList.contains('op'))});
const pos=ls.get('pos');
window.addEventListener('hashchange',ruta);
if(!location.hash&&pos&&Date.now()-pos.t<20000){history.replaceState(null,'',pos.h||'#/inicio');ruta();qa('.paso>h3 button',vista).forEach((b,i)=>{if(pos.a[i])b.click()});window.scrollTo(0,pos.y)}else ruta();
setInterval(()=>{if(document.visibilityState==='visible')guardar()},2000);window.addEventListener('pagehide',guardar);
impresion();
})();
