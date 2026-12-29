{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const base=document.documentElement.dataset.base||'';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const raiz=document.documentElement.dataset.raiz||'',moneda=document.documentElement.dataset.moneda,LENG=document.documentElement.lang==='en'?'en-GB':document.documentElement.lang;
const TX=$('#txt')?JSON.parse($('#txt').textContent):{},T=window.T=(k,n)=>(TX[k]??k).replace('{n}',n);
const chf=n=>{if(!n)return T('Precio en conversación');const g=s=>String(n).replace(/\B(?=(\d{3})+$)/g,s);return moneda==='EUR'?g('.')+' €':moneda+' '+g(',')};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};

/* ---- bandeja: se guarda en este navegador ---- */
const tray={get(){try{const v=JSON.parse(localStorage.getItem('nore-bandeja'));return Array.isArray(v)?v:[]}catch{return tray.mem||[]}},
 set(v){tray.mem=v;try{localStorage.setItem('nore-bandeja',JSON.stringify(v))}catch{}tray.show()},
 has:s=>tray.get().includes(s),add(s){if(!tray.has(s))tray.set([...tray.get(),s])},del(s){tray.set(tray.get().filter(x=>x!==s))},
 show(){const n=tray.get().length,c=$('#count');c.textContent=n||'';c.setAttribute('aria-label',n?n===1?T('1 pieza'):T('{n} piezas',n):T('vacía'))}};
tray.show();

/* ---- cabecera ---- */
const top_=$('#top'),toned=$$('[data-tone]').filter(e=>e!==top_);let lastY=scrollY;
const over=document.body.matches('.home,.over');
function head(){const y=scrollY;top_.classList.toggle('away',y>lastY&&y>200&&!top_.classList.contains('open'));if(Math.abs(y-lastY)>4)lastY=y;
 const t=toned.filter(e=>{const r=e.getBoundingClientRect();return r.top<=40&&r.bottom>40}).pop();if(t)top_.dataset.tone=t.dataset.tone;const pz=$('.piece,.hilo');if(pz){const r=pz.getBoundingClientRect();top_.classList.toggle('sobre',innerWidth>900&&r.top<=40&&r.bottom>76&&document.documentElement.dataset.luz==='day')}const fm=$('#film.live');top_.classList.toggle('clear',over&&(fm?fm.getBoundingClientRect().bottom>90:y<60));if(!fm)top_.classList.remove('ink')}
/* la luz de la página la marca la parte que se mira; al llegar al pie se hace de noche */
if(!$('.dia')){const R=document.documentElement,pie=$('.foot'),partes=$$('main [data-tone]').filter(e=>e.id!=='film');R.classList.add('marea');
 const marea=()=>{const h=innerHeight,y=scrollY,max=R.scrollHeight-h;let l=partes.length&&!$('#film')?partes[0].dataset.tone:'day';for(const s of partes)if(!s.hidden&&s.getBoundingClientRect().top<h*.6)l=s.dataset.tone;if(y>60&&(pie.getBoundingClientRect().top<h*.62||max-y<40))l='night';if(R.dataset.luz!==l)R.dataset.luz=l};
 addEventListener('scroll',marea,{passive:true});addEventListener('resize',marea);marea()}
/* La Maison: el reloj acompaña la lectura y se da la vuelta cuando el texto habla del reverso */
{const P=$('#pasa');if(P){const ps=[['.rev',180],['.end',360]].map(([q,a])=>[$(q),a]);const vuelta=()=>{let a=0;for(const[e,g]of ps)if(e.getBoundingClientRect().top<innerHeight*.6)a=g;P.style.setProperty('--giro',a+'deg')};addEventListener('scroll',vuelta,{passive:true});addEventListener('resize',vuelta);vuelta()}}
/* idioma y moneda: se cierra al salir; conserva el punto de la página */
{const r=$('.region');if(r){addEventListener('pointerdown',e=>{if(!r.contains(e.target))r.open=false});r.addEventListener('focusout',e=>{if(e.relatedTarget&&!r.contains(e.relatedTarget))r.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&r.open){r.open=false;$('summary',r).focus()}})}
 $$('.region-l a,.region-f a').forEach(a=>a.addEventListener('click',()=>{a.href=a.href.split(/[?#]/)[0]+location.search+location.hash}))}
const mb=$('#menu-btn');
const menu=o=>{top_.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?T('Cerrar'):T('Menú');document.body.style.overflow=o?'hidden':''};
mb.onclick=()=>menu(mb.getAttribute('aria-expanded')!=='true');
addEventListener('keydown',e=>{if(e.key==='Escape'&&top_.classList.contains('open')){menu(false);mb.focus()}});
matchMedia('(min-width:901px)').addEventListener('change',()=>menu(false));

let q=0;const run=()=>{q=0;head()};const ask=()=>{q||=requestAnimationFrame(run)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);run();

const DATA=$('#data')?JSON.parse($('#data').textContent):[];
/* ---- si una foto no llega, se vuelve a pedir ---- */
{const otra=im=>{const n=+(im.dataset.n||0);if(n>3||!im.currentSrc&&!im.src)return;im.dataset.n=n+1;setTimeout(()=>{const a=im.getAttribute('src'),b=im.getAttribute('srcset');im.removeAttribute('srcset');im.src='';if(b)im.setAttribute('srcset',b);im.src=a},400*2**n)};
 document.addEventListener('error',e=>{if(e.target.tagName==='IMG')otra(e.target)},true);$$('img').forEach(im=>{if(im.complete&&!im.naturalWidth&&im.loading!=='lazy')otra(im)})}

/* ---- opciones propias: el subrayado se abre y muestra las demás ---- */
const opciones=(sel,name,cambio)=>{const L=[...sel.options],id=sel.id+'-l',b=el('button',{type:'button',className:'op-b'}),t=el('span',{className:'op-t'}),ul=el('ul',{id,className:'op-l',role:'listbox',hidden:true}),box=el('span',{className:'op'});let on=-1;
 b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-controls',id);ul.setAttribute('aria-label',name);ul.tabIndex=-1;b.append(t);
 const li=L.map((o,i)=>{const x=el('li',{id:id+i,role:'option'},el('span',{textContent:o.textContent}));x.onclick=()=>elegir(i);x.onpointermove=()=>marca(i);return x});ul.append(...li);box.append(b,ul);
 const pinta=()=>{t.textContent=L[sel.selectedIndex].textContent;b.setAttribute('aria-label',name+': '+t.textContent);li.forEach((x,i)=>x.setAttribute('aria-selected',i===sel.selectedIndex))};
 const marca=i=>{on=i;li.forEach((x,j)=>x.classList.toggle('on',i===j));if(i>=0){ul.setAttribute('aria-activedescendant',id+i);li[i].scrollIntoView({block:'nearest'})}};
 const cierra=f=>{if(ul.hidden)return;b.setAttribute('aria-expanded','false');removeEventListener('pointerdown',fuera,true);if(f)b.focus({preventScroll:true});ul.hidden=true};
 const fuera=e=>{if(!box.contains(e.target))cierra()};
 const abre=()=>{ul.hidden=false;ul.style.left='0px';ul.classList.remove('sube');const r=ul.getBoundingClientRect(),m=16,B=b.getBoundingClientRect();if(r.right>innerWidth-m)ul.style.left=Math.max(m-B.left,innerWidth-m-r.right)+'px';if(r.bottom>innerHeight-8&&B.top>r.height+80)ul.classList.add('sube');b.setAttribute('aria-expanded','true');marca(sel.selectedIndex);ul.focus({preventScroll:true});addEventListener('pointerdown',fuera,true);
  if(!calm&&ul.animate){const up=ul.classList.contains('sube');ul.animate([{clipPath:up?'inset(100% -40px 0 -40px)':'inset(0 -40px 100% -40px)'},{clipPath:'inset(-40px)'}],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)'})}};
 const elegir=i=>{cierra(true);if(i===sel.selectedIndex)return;const f=()=>{sel.selectedIndex=i;pinta()};cambio?cambio(f,t):f();sel.dispatchEvent(new Event('change',{bubbles:true}))};
 b.onclick=()=>ul.hidden?abre():cierra(true);b.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();abre()}};
 ul.onkeydown=e=>{const n=li.length,k=e.key;if(k==='ArrowDown')marca((on+1)%n);else if(k==='ArrowUp')marca((on-1+n)%n);else if(k==='Home')marca(0);else if(k==='End')marca(n-1);else if(k==='Enter'||k===' ')elegir(on);else if(k==='Escape')cierra(true);else if(k==='Tab'){cierra();return}else if(k.length===1){const j=L.findIndex((o,i)=>i>on&&o.textContent.toLowerCase().startsWith(k.toLowerCase())),q=j<0?L.findIndex(o=>o.textContent.toLowerCase().startsWith(k.toLowerCase())):j;if(q>=0)marca(q)}else return;e.preventDefault()};
 sel.hidden=true;sel.tabIndex=-1;pinta();return box};

/* ---- la frase que elige tres ---- */
const finder=$('#finder');
if(finder){const night=['crepuscule','rosee','vepres','meridienne'],day=['aube','ombre','meridienne','rosee'];
 const go=()=>{const k=$('#f-kind').value,w=$('#f-who').value,u=$('#f-use').value,m=+$('#f-max').value,pref=u==='noche'?night:day;
  const l=DATA.filter(p=>p.p&&p.p<=m&&(!k||p.t===k)).map(p=>({p,v:(pref.includes(p.c)?8-pref.indexOf(p.c):0)+(w==='otra'&&p.o?3:0)+(w==='mi'&&!p.o?1:0)+p.p/m*2})).sort((a,b)=>b.v-a.v).map(x=>x.p);
  const out=[];for(const p of l){if(out.length<3&&(out.filter(o=>o.c===p.c).length<(k?2:1)))out.push(p)}for(const p of l)if(out.length<3&&!out.includes(p))out.push(p);
  const ul=$('#three'),li=out.map((p,i)=>el('li',{},el('a',{href:`piezas/${p.s}.html`},el('span',{className:'foto',style:`--d:${[18,30,22][i]}`},el('img',{src:`${raiz}img/b-${p.s}.webp`,alt:'',width:1024,height:1024})),el('span',{className:'cap'},el('b',{textContent:p.n}),el('span',{textContent:chf(p.p)})))));
  /* las que estaban salen deslizándose por el cajón y entran las nuevas; la que se repite no se mueve */
  const old=[...ul.children],key=x=>x.querySelector('a').getAttribute('href');if(!old.length||calm||!ul.animate){ul.replaceChildren(...li);return}
  const same=li.map((n,i)=>old[i]&&key(old[i])===key(n)),n=++vez;Promise.all([...li.map(x=>$('img',x).decode().catch(()=>{})),...old.map((x,i)=>same[i]?0:mueve(x,[{transform:'none'},{transform:`translateX(${-innerWidth}px) rotate(-7deg)`}],{duration:620,delay:i*70,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'}))]).then(()=>{if(n!==vez)return;ul.replaceChildren(...li);li.forEach((x,i)=>same[i]||mueve(x,[{transform:`translateX(${innerWidth}px) rotate(8deg)`},{transform:'none'}],{duration:950,delay:i*90,easing:'cubic-bezier(.12,.75,.15,1)',fill:'backwards'}))})};let vez=0;
 /* se mueven la foto y su nombre, no la fila: así la foto sigue fundida con el fondo del cajón */
 const mueve=(x,k,o)=>Promise.all([$('img',x),$('.cap',x)].map((e,i)=>e.animate(i?k.map(f=>({transform:f.transform.replace(/ rotate.*/,'')})):k,o).finished));
 /* se abre con el scroll; la luz sigue al cursor */
 const sec=finder.closest('.finder'),ul=$('#three');if(!calm){const ab=()=>{const r=ul.getBoundingClientRect(),h=innerHeight,o=clamp((h*.98-r.top)/(h*.52),0,1);sec.style.setProperty('--o',(1-(1-o)**2).toFixed(4))};addEventListener('scroll',ab,{passive:true});addEventListener('resize',ab);ab();
  sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;sec.style.setProperty('--lx',(e.clientX/innerWidth-.5).toFixed(3));sec.style.setProperty('--ly',(e.clientY/innerHeight-.3).toFixed(3))})}
 /* la frase se compone palabra por palabra: al cambiar una opción, las demás se deslizan a su nuevo lugar */
 {const say=$('.say',finder),U=[],frase=(f,t)=>{if(calm||!say.animate){f();return}const o={duration:640,easing:'cubic-bezier(.3,.7,.15,1)'},A=U.map(u=>u.getBoundingClientRect()),s0=say.getBoundingClientRect(),h0=s0.height;say.getAnimations().forEach(a=>a.cancel());U.forEach(u=>u.getAnimations().forEach(a=>a.cancel()));f();const s1=say.getBoundingClientRect();
   U.forEach((u,i)=>{const b=u.getBoundingClientRect(),x=A[i].left-s0.left-(b.left-s1.left),y=A[i].top-s0.top-(b.top-s1.top);if(x||y)u.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],o)});
   if(Math.abs(h0-s1.height)>1)say.animate([{height:h0+'px'},{height:s1.height+'px'}],o);t.animate([{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% 0 -10% 0)'}],o)};
  const out=[];for(const n of [...say.childNodes]){if(n.nodeType===3){let first=true;for(const p of n.textContent.split(/(\s+)/)){if(!p)continue;if(/^\s+$/.test(p)){out.push(' ');first=false;continue}if(first&&/^[,.]/.test(p)&&U.length)U[U.length-1].append(p);else{const w=el('span',{className:'w',textContent:p});U.push(w);out.push(w)}first=false}}
   else{const sel=$('select',n),w=el('span',{className:'w'},opciones(sel,$('.vh',n).textContent,frase),sel);U.push(w);out.push(w)}}
  say.replaceChildren(...out)}
 finder.addEventListener('change',go);finder.addEventListener('submit',e=>e.preventDefault());go()}

/* ---- filtros ---- */
const filters=$('#filters');
if(filters){const on=$('#only-online'),metal=$('#metal');{const l=metal.closest('label'),d=el('span',{className:'sel'},T('Metal '));l.replaceWith(d);d.append(opciones(metal,T('Metal')),metal)}if(location.hash==='#online')on.checked=true;
 const go=()=>{const k=$('[name=kind]:checked').value;let n=0;$$('.coll').forEach(s=>{let c=0;$$('.card',s).forEach(x=>{const y=(!k||x.dataset.kind===k)&&(!metal.value||x.dataset.metal===metal.value)&&(!on.checked||x.dataset.online==='1');x.hidden=!y;c+=y});s.hidden=!c;n+=c});$('#shown').textContent=n===1?T('1 pieza'):T('{n} piezas',n);$('#empty').hidden=n>0};
 const soft=()=>document.startViewTransition&&!calm?document.startViewTransition(go):go();
 filters.addEventListener('change',soft);filters.addEventListener('submit',e=>e.preventDefault());$('#reset').onclick=()=>{filters.reset();on.checked=false;soft()};go()}
$$('.card a').forEach(a=>a.addEventListener('click',()=>{const s=$('#shot');if(s)s.style.viewTransitionName='none';const i=$('img',a);i.style.viewTransitionName='pieza';const r=i.getBoundingClientRect();try{sessionStorage.setItem('nore-abre',JSON.stringify([Date.now(),[innerWidth-r.right,innerHeight-r.bottom,r.left].map(v=>Math.max(0,Math.round(v))+'px')]))}catch{}}));
/* la foto de la ficha empieza a llegar en cuanto el cursor o el dedo toca la tarjeta */
$$('.card a').forEach(a=>{for(const t of['pointerenter','touchstart','focus'])a.addEventListener(t,()=>{new Image().src=raiz+'img/ficha-'+a.dataset.slug+'.webp'},{once:true,passive:true})});
addEventListener('pageshow',e=>{if(e.persisted)$$('.card img').forEach(i=>i.style.viewTransitionName='')});

/* ---- visor: zoom, giro y tamaño real ---- */
const V=$('#viewer');
if(V){const stage=$('#stage'),shot=$('#shot'),zi=$('#z-in'),zo=$('#z-out'),spinB=$('#spin-btn'),sizeB=$('#size-btn'),angle=$('#angle');
 const corre=stage.className.replace('stage','');let cvs=null,z=1,x=0,y=0,mode='foto',d=null,moved=0,tope=1,G=V.dataset.grande;const G0=G,conG=()=>!!$('.vw.on:not(#spin-btn,#size-btn)',V);
 /* se acerca solo hasta donde la foto tiene detalle de verdad */
 const mide=()=>{const w=(G&&mode==='foto'&&conG()?4096:shot.naturalWidth)||1,css=Math.min(stage.clientWidth,stage.clientHeight)||1;tope=clamp(w/(css*Math.min(devicePixelRatio||1,2)),1,4);if(tope<1.3||mode!=='foto')tope=1;$('.zoomers',V).hidden=tope===1;stage.classList.toggle('puede',tope>1)};shot.addEventListener('load',()=>{mide();put()});addEventListener('resize',mide);
 const fina=()=>{if(!G||fina.ok||!conG())return;fina.ok=1;const i=new Image();i.src=G;i.decode().then(()=>{if(mode==='foto'&&conG())shot.src=G}).catch(()=>{fina.ok=0})};
 const put=()=>{const mx=stage.clientWidth*(z-1)/2,my=stage.clientHeight*(z-1)/2;x=clamp(x,-mx,mx);y=clamp(y,-my,my);shot.style.transform=z>1?`translate(${x}px,${y}px) scale(${z})`:'';stage.classList.toggle('z',z>1);zo.disabled=z<=1||mode!=='foto';zi.disabled=z>=tope||mode!=='foto'};
 const zoom=(n,px=0,py=0)=>{n=clamp(n,1,tope);if(n>1)fina();const k=n/z;x=px-(px-x)*k;y=py-(py-y)*k;z=n;if(z===1){x=y=0;const c=$('[data-cerca].on',V);if(c){const a=$('.vw',V);for(const[v,o]of[[c,false],[a,true]]){v.classList.toggle('on',o);v.setAttribute('aria-pressed',o)}}}put()};
 zi.onclick=()=>zoom(z*1.6);zo.onclick=()=>zoom(z/1.6<1.1?1:z/1.6);
 const set=(m,b)=>{mode=m;z=1;x=y=0;shot.style.width='';stage.className='stage'+corre+(m==='giro'?' spin':'');$$('.vw',V).forEach(v=>{const o=v===b;v.classList.toggle('on',o);v.setAttribute('aria-pressed',o)});$('#spin-ctl').hidden=m!=='giro';if(cvs)cvs.hidden=m!=='giro';mide();put()};
 $$('[data-src]',V).forEach(b=>b.onclick=()=>{const u=b.dataset.src;G=b.dataset.grande||G0;if(!(shot.src.includes('ficha4k')&&G===G0&&u.includes('ficha-aube')))shot.src=u;fina.ok=0;set('foto',b);if('cerca'in b.dataset){mide();zoom(Math.min(tope,2.4))}});mide();
 const N=+V.dataset.spin;let fr=[],pos=0,vel=0,raf=0;
 const names=i=>{const g=(i%N)*360/N;return T(g<10||g>350?'De frente':g<75?'Tres cuartos':g<105?'De perfil':g<170?'Hacia el fondo':g<190?'El fondo':g<255?'Desde el fondo':g<285?'Lado de la corona':'Tres cuartos')};
 const paint=()=>{const i=((Math.round(pos)%N)+N)%N;const im=fr[i];if(im){const c=cvs.getContext('2d');c.clearRect(0,0,1600,1600);c.drawImage(im,0,0)};angle.value=i;angle.setAttribute('aria-valuetext',names(i))};
 const glide=()=>{raf=0;if(d)return;pos+=vel;vel*=.93;paint();if(Math.abs(vel)>.02)raf=requestAnimationFrame(glide)};
 if(spinB)spinB.onclick=async()=>{if(!cvs){cvs=el('canvas',{width:1600,height:1600});cvs.setAttribute('role','img');cvs.setAttribute('aria-label',T('Vista giratoria de la pieza'));stage.append(cvs);cvs.hidden=true;let n=0;spinB.disabled=true;
   try{fr=await Promise.all(Array.from({length:N},async(_,i)=>{const im=new Image();im.src=`${raiz}img/vuelta-${String(i).padStart(2,'0')}.webp`;await im.decode();spinB.textContent=`${T('Preparando')} ${Math.round(++n/N*100)} %`;return im}))}
   catch{spinB.textContent=T('No se pudo cargar. Reintentar');spinB.disabled=false;cvs.remove();cvs=null;return}
   spinB.textContent=T('Girar 360°');spinB.disabled=false}
  set('giro',spinB);pos=0;paint();if(!calm){const t0=performance.now();let suelto=true;angle.addEventListener('input',()=>{suelto=false},{once:true});const intro=t=>{if(!suelto||d||mode!=='giro')return;const u=clamp((t-t0)/2600,0,1);pos=N*(u*u*(3-2*u));paint();if(u<1)requestAnimationFrame(intro);else pos=0};requestAnimationFrame(intro)}};
 if(angle)angle.oninput=()=>{pos=+angle.value;vel=0;paint()};
 /* tamaño real: una ventana dentro de la página. El reloj sale de su sitio, encoge hasta su medida y la tarjeta entra a su lado; al cerrar, vuelve */
 if(sizeB){const D=$('#medida'),P=$('#pano'),ob=$('.bulto',P),lado=$('.lado',P),bc=$('#bankcard'),cal=$('#cal'),tir=$('#tirador'),MM=parseFloat(P.style.getPropertyValue('--mm'));
  const estrecho=()=>innerWidth<960;let val=0;try{val=+localStorage.getItem('nore-tarjeta')}catch{}val=clamp(val||(innerWidth<600?514:324),180,560);
  let px=0,L={},R=0,rx=0,ry=0,tx=0,ty=0,t0=0,suelto=true,g=null,abierto=false,vuelo=null;
  const mide3=()=>{const w=P.clientWidth,h=P.clientHeight,col=estrecho();P.classList.toggle('col',col);
   if(col){const m=Math.min(560/85.6,(w-56)/53.98,h*.5/MM);L={col,m,x:w/2,izq:(w-53.98*m)/2,top:52}}
   else{const an=MM+5+85.6,m=Math.min(560/85.6,(w-140)/an,(h-190)/MM);/* la junta entre los dos no se mueve: uno crece a la izquierda y la otra a la derecha */L={col,m,izq:(w-an*m)/2+(MM+5)*m,y:h/2-14}}};
  const meta=()=>Math.min(val/85.6,L.m);
  const pon=()=>{const s=MM*px,cx=L.col?L.x:L.izq-5*px-s/2,cy=L.col?L.top+MM*L.m/2:L.y;ob.style.setProperty('--px',px+'px');lado.style.setProperty('--px',px+'px');ob.style.transform=`translate(${cx-s/2}px,${cy-s/2}px)`;
   lado.style.transform=L.col?`translate(${L.izq}px,${cy+s/2+px*4+124}px)`:`translate(${L.izq}px,${L.y-53.98*px/2}px)`;return{cx,cy,s}};
  const vive=t=>{if(!D.open){R=0;return}const libre=abierto&&!vuelo;if(!libre)tx=ty=0;else if(suelto&&!calm){const u=Math.min(1,(t-t0)/1600);tx=-Math.sin((t-t0)/2600)*30;ty=u*(8+Math.cos((t-t0)/3100)*9)}
   rx+=(tx-rx)*(libre?.09:.22);ry+=(ty-ry)*(libre?.09:.22);ob.style.setProperty('--rx',rx.toFixed(2));ob.style.setProperty('--ry',ry.toFixed(2));
   const d=meta()-px;if(Math.abs(d)>.0005){px+=Math.abs(d)<.004||calm?d:d*.24;pon()}R=requestAnimationFrame(vive)};
  const guarda=()=>{cal.value=Math.round(val);try{localStorage.setItem('nore-tarjeta',Math.round(val))}catch{}};
  /* el mismo reloj de la foto, con su nitidez, hace el viaje; el de tres dimensiones lo espera en su sitio */
  const viaja=async ida=>{const f=el('img',{src:$('[data-src]',V).dataset.src,alt:'',className:'vuelo'});try{await f.decode()}catch{}
   /* marco: qué parte de la foto ocupa el recorte (en el reloj principal la foto muestra más correa) */
   const a=shot.getBoundingClientRect(),p=P.getBoundingClientRect(),w=shot.offsetWidth,h=shot.offsetHeight,lad=getComputedStyle(shot).objectFit==='cover'?Math.max(w,h):Math.min(w,h),q=pon(),[k,ox,oy]=(P.dataset.marco||'1,0,0').split(',').map(Number),e=q.s/(k*lad);
   const ax=a.left+a.width/2-lad/2,ay=a.top+a.height/2-lad/2,A=`translate(${ax}px,${ay}px) scale(1)`,B=`translate(${p.left+q.cx-q.s/2-ox*lad*e}px,${p.top+q.cy-q.s/2-oy*lad*e}px) scale(${e})`;
   /* la sombra de la foto se apaga hacia los bordes; el reloj queda entero */
   f.style.webkitMaskImage=f.style.maskImage=(k<1?'linear-gradient(90deg,#0000 32%,#000 32% 67%,#0000 67%)':`url("${new URL(P.dataset.r,location.href)}")`)+`,radial-gradient(closest-side,#000 72%,#0000 98%)`;
   f.style.width=f.style.height=lad+'px';f.style.transform=ida?A:B;D.append(f);
   const cp=x=>parseFloat(P.style.getPropertyValue(x))/100,r=cp('--cr')*k*lad*.5,X=ax+(ox+cp('--cx')*k)*lad-p.left,Y=ay+(oy+cp('--cy')*k)*lad-p.top,m=v=>Math.max(0,v);
   /* la ventana nace detrás de la caja y se abre desde ahí */
   const c0=`inset(${m(Y-r)}px ${m(P.clientWidth-X-r)}px ${m(P.clientHeight-Y-r)}px ${m(X-r)}px)`,o={duration:calm?1:ida?1100:950,easing:ida?'cubic-bezier(.62,.02,.18,1)':'cubic-bezier(.82,0,.38,.98)',fill:'both',direction:ida?'normal':'reverse'},fuera=L.col?`0 ${P.clientHeight}px`:`${P.clientWidth-L.izq+60}px 0`;
   vuelo=[f.animate({transform:[A,B],clipPath:['inset(0 0 0 0)',`inset(${oy*100}% 0 ${(1-oy-k)*100}% 0)`]},o),P.animate({clipPath:[c0,'inset(0 0 0 0)']},o),lado.animate({translate:[fuera,'0px 0px']},o),$('#cierra').animate({opacity:[0,0,1]},o)];
   D.classList.toggle('velo',ida);ob.style.visibility='hidden';shot.style.visibility='hidden';await Promise.all(vuelo.map(a=>a.finished));f.style.transform=B;f.style.clipPath=`inset(${oy*100}% 0 ${(1-oy-k)*100}% 0)`;return f};
  const abre=async()=>{if(D.open||vuelo)return;vuelo=[];const uno=$('[data-src]',V);if(mode!=='foto'||z>1||!uno.classList.contains('on'))uno.click();
   D.showModal();ob.style.visibility=lado.style.visibility='hidden';P.style.clipPath='inset(0 100% 100% 0)';mide3();px=meta();guarda();await Promise.all($$('.obj img',ob).slice(0,1).map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));lado.style.visibility='';
   const f=await viaja(true);P.style.clipPath='';ob.style.visibility='';rx=ry=0;abierto=true;t0=performance.now();suelto=true;vuelo.forEach(a=>a.cancel());D.classList.add('listo');
   await f.animate({opacity:[1,0]},{duration:calm?1:260,easing:'ease-out',fill:'both'}).finished;f.remove();vuelo=null;t0=performance.now();R||=requestAnimationFrame(vive)};
  const cierra=async()=>{if(!abierto||vuelo)return;vuelo=[];abierto=false;D.classList.remove('listo');for(let i=0;i<40&&Math.abs(rx)+Math.abs(ry)>.4&&!calm;i++)await new Promise(requestAnimationFrame);px=meta();
   const f=await viaja(false);shot.style.visibility='';D.close();vuelo.forEach(a=>a.cancel());f.remove();ob.style.visibility='';vuelo=null;sizeB.focus({preventScroll:true})};
  sizeB.onclick=abre;$('#cierra').onclick=cierra;D.addEventListener('cancel',e=>{e.preventDefault();cierra()});D.addEventListener('click',e=>{if(e.target===D)cierra()});
  addEventListener('resize',()=>{if(D.open&&!vuelo){mide3();px=meta();pon()}});
  cal.oninput=()=>{val=Math.min(+cal.value,L.m*85.6);guarda()};
  P.addEventListener('pointermove',e=>{if(!abierto||g)return;const b=ob.getBoundingClientRect();if(e.pointerType==='mouse'||e.buttons){suelto=false;tx=clamp((e.clientX-b.left-b.width/2)/b.width*46,-42,42);ty=clamp(-(e.clientY-b.top-b.height/2)/b.height*34,-28,28)}});P.addEventListener('pointerleave',()=>{suelto=true;t0=performance.now()});
  tir.addEventListener('pointerdown',e=>{const r=bc.getBoundingClientRect();g={x:r.left,o:e.clientX-r.right};tir.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()});
  tir.addEventListener('pointermove',e=>{if(!g)return;val=clamp((e.clientX-g.o-g.x)/(L.col?53.98:85.6)*85.6,180,Math.min(560,L.m*85.6));guarda()});for(const n of['pointerup','pointercancel'])tir.addEventListener(n,()=>g=null)}
 stage.addEventListener('pointerdown',e=>{if(e.button)return;d={x:e.clientX,y:e.clientY};moved=0;if(mode==='giro'||z>1){stage.setPointerCapture(e.pointerId);stage.classList.add('drag')}});
 stage.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;moved+=Math.abs(dx)+Math.abs(dy);d={x:e.clientX,y:e.clientY};if(mode==='giro'){vel=dx/stage.clientWidth*N*1.1;pos+=vel;paint()}else if(z>1){x+=dx;y+=dy;put()}});
 const up=e=>{if(!d)return;d=null;stage.classList.remove('drag');if(mode==='giro'){if(!calm)raf||=requestAnimationFrame(glide)}else if(mode==='foto'&&e.type==='pointerup'&&moved<8){const b=stage.getBoundingClientRect();z>1?zoom(1):zoom(tope,-(e.clientX-b.left-b.width/2)*0+(e.clientX-b.left-b.width/2),e.clientY-b.top-b.height/2)}};
 stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 const add=$('#add'),said=$('#said'),s=add.dataset.slug;const st=()=>{if(tray.has(s)){add.textContent=T('Ver mi bandeja')}};const first=add.textContent;st();
 add.onclick=()=>{if(tray.has(s)){location.href=base+'bandeja.html';return}tray.add(s);st();said.textContent=T('Apartada. Puede seguir mirando.')};
 addEventListener('pageshow',()=>{tray.show();if(!tray.has(s))add.textContent=first})}

/* ---- formularios ---- */
const err=(id,m)=>{const e=$('#e-'+id),i=$('#'+id);if(e)e.textContent=m;if(i){i.toggleAttribute('aria-invalid',false);if(m){i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby','e-'+id)}}return !m};
const must=(id,m)=>{const v=$('#'+id).value.trim();return err(id,v?($('#'+id).type==='email'&&!/^\S+@\S+\.\S+$/.test(v)?T('Falta algo en este correo. Revíselo, por favor.'):''):m)};
$$('.f input').forEach(i=>i.addEventListener('input',()=>{if(i.getAttribute('aria-invalid')==='true')err(i.id,'')}));

const cita=$('#cita');
if(cita){const par=new URLSearchParams(location.search);const pz=par.get('pieza');if(pz&&/^[a-z0-9-]+$/.test(pz))tray.add(pz);if(par.get('boutique')){const r=document.getElementById('h-'+par.get('boutique'));if(r)r.checked=true}
 const nice=s=>s.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');let names={};
 const list=()=>{const l=tray.get(),u=$('#on-table');u.replaceChildren(...(l.length?l.map(s=>el('li',{},el('img',{src:`${raiz}img/${s}-s.webp`,alt:'',width:92,height:92}),el('span',{textContent:names[s]||nice(s)}),el('button',{type:'button',textContent:'×',onclick:()=>{tray.del(s);list()}})) ):[el('li',{style:'display:block',textContent:T('Nada todavía. Puede venir sin haber elegido, o apartar antes las que le llamen.')}),el('li',{style:'display:block'},el('a',{className:'link',href:'colecciones.html',textContent:T('Ver las cuarenta')}))]));$$('#on-table button').forEach(b=>b.setAttribute('aria-label',T('Quitar')+' '+b.previousSibling.textContent))};
 fetch(raiz+'piezas.json').then(r=>r.json()).then(j=>{names=j;const l=tray.get().filter(s=>j[s]);if(l.length!==tray.get().length)tray.set(l);list()}).catch(()=>{});list();
 const today=new Date();today.setHours(0,0,0,0);const min=new Date(today);min.setDate(min.getDate()+2);let view=new Date(min.getFullYear(),min.getMonth(),1),day=null;const last=new Date(today.getFullYear(),today.getMonth()+4,1);
 const long=d=>d.toLocaleDateString(LENG,{weekday:'long',day:'numeric',month:'long'}).replace(',','');
 const sum=()=>{const h=$('[name=house]:checked'),t=$('[name=time]:checked');$('#sum').textContent=[h?.value,day&&long(day),t?.value].filter(Boolean).join(', ')};
 const cal=()=>{$('#month').textContent=view.toLocaleDateString(LENG,{month:'long',year:'numeric'});$('#prev').disabled=view<=min;$('#next').disabled=view>=last;const g=$('#cal-grid');g.replaceChildren(...Array.from({length:7},(_,i)=>new Date(2024,0,1+i).toLocaleDateString(LENG,{weekday:'short'}).slice(0,2)).map(t=>el('span',{textContent:t})));for(let i=0;i<(view.getDay()+6)%7;i++)g.append(el('span'));
  for(let d=new Date(view);d.getMonth()===view.getMonth();d.setDate(d.getDate()+1)){const me=new Date(d),b=el('button',{type:'button',textContent:d.getDate(),disabled:me<min||me.getDay()===0});b.setAttribute('aria-label',long(me));b.setAttribute('aria-pressed',+me===+day);b.onclick=()=>{day=me;cal();$('#slots').hidden=false;$('#e-day').textContent='';sum();$(`#cal-grid [aria-pressed=true]`).focus()};g.append(b)}};
 $('#prev').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);cal()};$('#next').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);cal()};cal();sum();
 cita.addEventListener('change',()=>{sum();if($('[name=house]:checked'))$('#e-house').textContent='';if($('[name=time]:checked'))$('#e-day').textContent=''});
 cita.addEventListener('submit',e=>{e.preventDefault();const h=$('[name=house]:checked'),t=$('[name=time]:checked');$('#e-house').textContent=h?'':T('Elija una ciudad.');$('#e-day').textContent=!day?T('Elija un día.'):!t?T('Elija una hora.'):'';
  const a=must('nombre',T('¿Cómo se llama?')),b=must('correo',T('Necesitamos un correo para confirmarle.'));
  if(!h||!day||!t||!a||!b){(!h?$('#h-ginebra'):!day?$('#cal-grid button:not(:disabled)'):!t?$('#slots input'):!a?$('#nombre'):$('#correo')).focus();return}
  const n=tray.get().length;cita.hidden=true;const D=$('#done');D.hidden=false;$('#done-t').textContent=`${h.value}, ${long(day)}, ${t.value}.`;
  $('#done-p').textContent=(n?(n===1?T('Su pieza estará sobre la mesa. '):T('Sus {n} piezas estarán sobre la mesa. ',n)):T('Le enseñaremos la casa entera. '))+($('#secreto').checked?T('Y no diremos una palabra. '):'')+T('(Versión de presentación: la solicitud aún no se envía a la boutique.)');
  const [H,M]=t.value.split(':'),p=v=>String(v).padStart(2,'0'),f=(hh)=>`${day.getFullYear()}${p(day.getMonth()+1)}${p(day.getDate())}T${p(hh)}${M}00`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Maison Nore//Cita//ES','BEGIN:VEVENT','UID:'+Date.now()+'@maisonnore','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+f(+H),'DTEND:'+f(+H+1),'SUMMARY:'+($('#secreto').checked?T('Cita'):'Maison Noré'),'LOCATION:'+h.value,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  $('#ics').href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));scrollTo(0,0);D.focus();dispatchEvent(new Event('resize'))})}

const full=$('#tray-full');
if(full){const pay=$('#pay');const li=p=>{const b=el('button',{type:'button',textContent:T('Quitar'),onclick:()=>{tray.del(p.s);draw()}});b.setAttribute('aria-label',T('Quitar')+' '+p.n);return el('li',{},el('a',{href:`piezas/${p.s}.html`},el('img',{src:`${raiz}img/${p.s}-s.webp`,alt:p.n,width:110,height:110})),el('div',{},p.n,el('span',{textContent:chf(p.p)})),b)};
 const draw=()=>{const l=tray.get().map(s=>DATA.find(p=>p.s===s)).filter(Boolean),b=l.filter(p=>p.o),v=l.filter(p=>!p.o);full.hidden=!l.length;$('#tray-empty').hidden=!!l.length;$('#t-buy').hidden=!b.length;$('#t-see').hidden=!v.length;$('#l-buy').replaceChildren(...b.map(li));$('#l-see').replaceChildren(...v.map(li));$('#total').textContent=chf(b.reduce((a,p)=>a+p.p,0));if(!b.length)pay.hidden=true};
 draw();addEventListener('pageshow',draw);
 $('#go-pay').onclick=()=>{pay.hidden=false;pay.scrollIntoView({behavior:calm?'auto':'smooth'});$('#p-nombre').focus({preventScroll:true})};
 $('#regalo').onchange=e=>$('#carta-l').hidden=!e.target.checked;
 pay.addEventListener('submit',e=>{e.preventDefault();const r=[must('p-nombre',T('¿A nombre de quién?')),must('p-correo',T('Necesitamos un correo para acordar el día.')),must('p-dir',T('¿Dónde la llevamos?')),must('p-cp',T('Falta el código.')),must('p-ciudad',T('Falta la ciudad.'))];const i=r.indexOf(false);if(i>=0){$('#'+['p-nombre','p-correo','p-dir','p-cp','p-ciudad'][i]).focus();return}$('#pay-said').textContent=T('Todo listo. Versión de presentación: aquí se abre la pasarela de pago de la Maison. No se ha cobrado nada.')})}

/* ---- colecciones: la luz de la página es la hora de lo que se mira ---- */
if($('.dia')){const L={aube:'#dfbcab',rosee:'#dccdc5',meridienne:'#d1cdc8',ombre:'#d9c5a8',crepuscule:'#5b2437',vepres:'#2f1728',minuit:'#180e11'},R=document.documentElement;let was;
 const luz=()=>{const y=innerHeight*.55;let id=null;for(const s of $$('.coll:not([hidden])'))if(s.getBoundingClientRect().top<y)id=s.id;if($('.foot').getBoundingClientRect().top<innerHeight*.6)id='minuit';if(id===was)return;was=id;R.classList.add('luz');R.style.setProperty('--luz',id?L[id]:'#d1cdc8');R.classList.toggle('noche',/crep|vep|min/.test(id||''))};
 addEventListener('scroll',luz,{passive:true});addEventListener('resize',luz);$('#filters').addEventListener('change',()=>requestAnimationFrame(luz));luz()}
}
