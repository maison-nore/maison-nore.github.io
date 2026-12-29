/* El reloj de la portada. Un lienzo WebGL2 dibuja el Aube Rosé a partir de sus dos fotos (reloj.mjs): frente, reverso,
   agujas y canto. Se ilumina con el cursor, se pone en hora con la corona, se da la vuelta y se le da cuerda.
   Al final el mismo reloj baja hasta el centro del dial de colecciones.
   Sin WebGL2 o con movimiento reducido, quedan las fotos quietas (ver estilo.css). */
{
const film=document.getElementById('film'),stage=document.getElementById('film-stage'),cv=document.getElementById('lienzo');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=[...film.querySelectorAll('.sc')];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
/* h: pausa, T: recorrido hasta el momento siguiente (en pantallas) */
const S=[{n:'luz',h:.45,T:.75},{n:'corona',h:.7,T:1.7},{n:'reverso',h:.8,T:2.3},{n:'horas',h:1}];
let y0=0;S.forEach((s,i)=>{s.i=i;s.p0=y0;s.p1=y0+=s.h;s.e=el[i];if(s.T)y0+=s.T});
const TOTAL=y0;

/* ---------- esfera de colecciones (funciona también sin lienzo) ---------- */
const dial=document.getElementById('dial'),opts=[...dial.querySelectorAll('[data-hour]')],hand=document.getElementById('hand'),disc=document.getElementById('disc'),sec=dial.closest('.sc');
const sky=[[0,'#180e11'],[4.5,'#2b1725'],[6,'#dcb09c'],[7.25,'#dccdc5'],[12,'#d1cdc8'],[16,'#d9c09c'],[18.5,'#5b2437'],[20,'#2f1728'],[24,'#180e11']].map(([h,c])=>[h,[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))]);
const skyAt=h=>{h=(h+24)%24;let i=0;while(sky[i+1][0]<h)i++;const[a,ca]=sky[i],[b,cb]=sky[i+1],t=(h-a)/(b-a);return ca.map((v,j)=>Math.round(mix(v,cb[j],t)))};
let hour=0,cur=null,dark=true;
/* al terminar el dial, el cielo llega al mediodía y la página sigue sobre esa misma luz, sin borde */
let dia=0;const tono=h=>{const c=skyAt(h);return dia?c.map((v,j)=>Math.round(mix(v,[209,205,200][j],dia))):c};
const setHour=(h,snap)=>{hour=(h+24)%24;const c=tono(hour);dark=(c[0]*.3+c[1]*.6+c[2]*.1)<120;sec.style.setProperty('--sky',`rgb(${c})`);sec.classList.toggle('lt',!dark);hand.style.setProperty('--a',hour*15+'deg');{const r=hour*Math.PI/12;sec.style.setProperty('--lx',Math.sin(r).toFixed(3));sec.style.setProperty('--ly',(-Math.cos(r)).toFixed(3))}
 const d=o=>{const x=Math.abs(+o.dataset.hour-hour);return Math.min(x,24-x)};const o=opts.reduce((a,b)=>d(b)<d(a)?b:a);
 if(o!==cur){cur=o;opts.forEach(x=>x.setAttribute('aria-pressed',x===o));document.getElementById('d-name').textContent=o.dataset.name;document.getElementById('d-line').textContent=o.dataset.line;document.getElementById('d-text').textContent=o.dataset.text;document.getElementById('d-time').textContent=o.dataset.time;const a=document.getElementById('d-go');a.href='colecciones.html#'+o.dataset.id;a.textContent=o.dataset.go;
  const im=new Image();im.alt='';im.src=o.dataset.img;im.decode().catch(()=>{}).then(()=>{if(cur!==o)return;for(const v of disc.children){v.classList.add('fuera');setTimeout(()=>v.remove(),380)}disc.append(im)})}
 if(snap){const from=hour,to=+cur.dataset.hour;let dl=to-from;if(dl>12)dl-=24;if(dl<-12)dl+=24;if(calm||Math.abs(dl)<.02){if(Math.abs(dl)>.02)setHour(to);return}const t0=performance.now();clearTimeout(setHour.t);const go=t=>{if(drag)return;const u=clamp((t-t0)/420);setHour(from+dl*(1-(1-u)**3));if(u<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
 if(active)paint()};
let drag=false,active=false,roce=[0,0];
/* la pieza y el aro se mueven un poco con el cursor, cada uno a su distancia */
if(!calm)sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;roce=[+(e.clientX/innerWidth*2-1).toFixed(3),+(e.clientY/innerHeight*2-1).toFixed(3)];sec.style.setProperty('--tx',roce[0]);sec.style.setProperty('--ty',roce[1])});
const toHour=e=>{const r=dial.getBoundingClientRect();return((Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))/Math.PI*12)+24)%24};
hand.addEventListener('pointerdown',e=>{drag=true;hand.setPointerCapture(e.pointerId);e.preventDefault()});
hand.addEventListener('pointermove',e=>{if(drag)setHour(toHour(e))});
for(const t of['pointerup','pointercancel'])hand.addEventListener(t,()=>{if(drag){drag=false;setHour(hour,true)}});
const turn=o=>{const from=hour;let dl=+o.dataset.hour-from;if(dl>12)dl-=24;if(dl<-12)dl+=24;if(calm){setHour(+o.dataset.hour);return}const t0=performance.now(),D=500+Math.abs(dl)*40;const go=t=>{if(drag)return;const u=clamp((t-t0)/D);setHour(from+dl*ease(u));if(u<1)requestAnimationFrame(go)};requestAnimationFrame(go)};
opts.forEach(o=>o.addEventListener('click',()=>turn(o)));

let paint=()=>{};const ALBA=opts.reduce((a,b)=>Math.abs(+b.dataset.hour-6)<Math.abs(+a.dataset.hour-6)?b:a);setHour(+ALBA.dataset.hour);

/* sin lienzo no hay gestos: fotos quietas y textos que solo describen lo que se ve */
const quieto=()=>{document.body.classList.add('quieto');setHour(+ALBA.dataset.hour);
 /* sin animación no hay gestos: menú oscuro y textos que solo describen la foto */
 film.dataset.tone=document.getElementById('top').dataset.tone='day';
 const pone=(q,t)=>{const n=film.querySelector(q);if(n)n.textContent=t};
 pone('.sc h1',window.T('Acérquese.'));pone('.sc-corona h2',window.T('La esfera.'));{const h=document.getElementById('hora');if(h)h.hidden=true}pone('.sc-corona .hora + p',window.T('Acero cepillado en vertical y un segundero que gira en su propio surco.'));
 pone('#wind-h',window.T('El movimiento.'));document.getElementById('wind-t').textContent=window.T('Un reloj mecánico no tiene pila. Lo mueve usted.');
 /* el reloj recortado, sin marco: de frente, de tres cuartos y por detrás */
 {const r=document.documentElement.dataset.raiz||'';['ficha-aube-rose','vuelta-05','ficha-fondo'].forEach((n,k)=>{const im=el[k].querySelector('img');if(im){im.removeAttribute('srcset');im.src=`${r}img/${n}.webp`}})}};
const gl=!calm&&cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true,powerPreference:'high-performance'});
if(!gl)quieto();
if(gl){
const CONT=[[444,1892],[444,1860],[444,1828],[446,1796],[449,1764],[453,1732],[456,1700],[461,1668],[467,1636],[473,1604],[480,1572],[487,1540],[496,1508],[504,1476],[514,1444],[524,1412],[536,1380],[548,1348],[561,1316],[575,1284],[589,1252],[605,1220],[621,1188],[638,1156],[654,1124],[672,1092],[691,1060],[709,1028],[728,996],[746,964],[764,932],[781,900],[800,868],[817,836],[834,804],[848,772],[863,740],[877,708],[892,676],[905,644],[918,612],[932,580],[945,548],[957,516],[969,484],[981,452],[993,420],[1005,388],[1018,356],[1031,324],[1048,293],[1071,268],[1100,249],[1132,235],[1163,223],[1185,226],[1195,245],[1196,276],[1196,308],[1196,340],[1196,372],[1196,404],[1196,436],[1196,468],[1196,500],[1196,532],[1198,563],[1211,579],[1236,578],[1268,562],[1300,546],[1332,531],[1364,517],[1396,504],[1428,491],[1460,479],[1492,468],[1524,457],[1556,448],[1588,439],[1620,431],[1652,424],[1684,417],[1716,411],[1748,405],[1780,400],[1812,396],[1844,392],[1876,389],[1908,388],[1940,388],[1972,388],[2004,388],[2036,388],[2068,388],[2100,388],[2132,389],[2164,392],[2196,395],[2228,400],[2260,405],[2292,410],[2324,416],[2356,422],[2388,430],[2420,438],[2452,448],[2484,457],[2516,468],[2548,479],[2580,490],[2612,502],[2644,516],[2676,531],[2708,546],[2740,562],[2772,579],[2804,595],[2829,596],[2842,579],[2844,548],[2844,516],[2844,484],[2844,452],[2844,420],[2844,388],[2844,356],[2844,324],[2844,292],[2844,260],[2848,236],[2864,227],[2892,235],[2924,248],[2956,264],[2985,287],[3006,316],[3020,348],[3031,380],[3041,412],[3052,444],[3063,476],[3075,508],[3086,540],[3098,572],[3109,604],[3122,636],[3133,668],[3147,700],[3160,732],[3173,764],[3187,796],[3202,828],[3218,860],[3234,892],[3250,924],[3267,956],[3285,988],[3303,1020],[3320,1052],[3338,1084],[3355,1116],[3372,1148],[3389,1180],[3406,1212],[3422,1244],[3437,1276],[3451,1308],[3464,1340],[3477,1372],[3488,1404],[3499,1436],[3509,1468],[3518,1500],[3527,1532],[3534,1564],[3541,1596],[3548,1628],[3553,1660],[3558,1692],[3568,1715],[3590,1717],[3620,1707],[3652,1700],[3684,1700],[3715,1705],[3740,1721],[3758,1748],[3769,1780],[3776,1812],[3781,1844],[3784,1876],[3787,1908],[3787,1940],[3784,1972],[3781,2004],[3777,2036],[3771,2068],[3759,2100],[3740,2128],[3715,2144],[3684,2148],[3652,2148],[3620,2144],[3589,2136],[3567,2141],[3555,2164],[3549,2196],[3543,2228],[3536,2260],[3528,2292],[3520,2324],[3510,2356],[3500,2388],[3488,2420],[3476,2452],[3463,2484],[3449,2516],[3434,2548],[3418,2580],[3402,2612],[3386,2644],[3368,2676],[3350,2708],[3332,2740],[3313,2772],[3294,2804],[3276,2836],[3259,2868],[3241,2900],[3224,2932],[3206,2964],[3190,2996],[3175,3028],[3160,3060],[3147,3092],[3133,3124],[3121,3156],[3109,3188],[3097,3220],[3087,3252],[3076,3284],[3066,3316],[3056,3348],[3047,3380],[3037,3412],[3028,3444],[3019,3476],[3011,3508],[3003,3540],[2993,3572],[2982,3604],[2965,3635],[2939,3659],[2908,3676],[2877,3688],[2855,3686],[2845,3667],[2844,3636],[2844,3604],[2844,3572],[2844,3540],[2844,3508],[2844,3476],[2844,3444],[2844,3412],[2844,3380],[2844,3348],[2844,3316],[2844,3284],[2844,3252],[2844,3220],[2837,3194],[2818,3187],[2788,3197],[2756,3214],[2724,3230],[2692,3246],[2660,3261],[2628,3275],[2596,3288],[2564,3300],[2532,3311],[2500,3321],[2468,3331],[2436,3341],[2404,3349],[2372,3357],[2340,3365],[2308,3371],[2276,3376],[2244,3382],[2212,3386],[2180,3391],[2148,3394],[2116,3396],[2084,3396],[2052,3396],[2020,3396],[1988,3396],[1956,3396],[1924,3396],[1892,3396],[1860,3393],[1828,3390],[1796,3386],[1764,3382],[1732,3376],[1700,3371],[1668,3364],[1636,3357],[1604,3349],[1572,3341],[1540,3331],[1508,3321],[1476,3311],[1444,3299],[1412,3287],[1380,3274],[1348,3260],[1316,3245],[1284,3230],[1252,3213],[1222,3203],[1203,3211],[1196,3236],[1196,3268],[1196,3300],[1196,3332],[1196,3364],[1196,3396],[1196,3428],[1196,3460],[1196,3492],[1196,3524],[1196,3556],[1196,3588],[1196,3620],[1196,3652],[1192,3680],[1176,3691],[1148,3687],[1116,3675],[1084,3661],[1053,3643],[1030,3619],[1015,3588],[1004,3556],[994,3524],[985,3492],[976,3460],[968,3428],[958,3396],[949,3364],[939,3332],[929,3300],[920,3268],[910,3236],[900,3204],[888,3172],[876,3140],[863,3108],[851,3076],[837,3044],[822,3012],[806,2980],[790,2948],[774,2916],[758,2884],[741,2852],[723,2820],[704,2788],[687,2756],[669,2724],[651,2692],[634,2660],[618,2628],[602,2596],[586,2564],[571,2532],[557,2500],[545,2468],[533,2436],[521,2404],[511,2372],[501,2340],[493,2308],[485,2276],[477,2244],[471,2212],[465,2180],[461,2148],[456,2116],[453,2084],[451,2052],[448,2020],[445,1988],[444,1956],[444,1924]];
/* medidas en píxeles de la foto (4096). El origen es el centro de la caja */
const CX=2005,CY=1892,BX=2075,BY=1972,BK=.974,X0=1216-CX,X1=2826-CX;
const GLSL=`
float s1(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
/* altura de la caja (malla redonda) y de asas, corona y correa (malla cuadrada) */
float bisel(float r,float d){if(d<0.)return r<.79?196.:r<.82?mix(196.,212.,(r-.79)/.03):r<.965?mix(212.,206.,(r-.82)/.145):mix(206.,140.,pow((r-.965)/.035,1.6));
 if(r<.84)return 120.;if(r<.88)return mix(120.,222.,(r-.84)/.04);float u=(r-.88)/.12;return mix(222.,130.,pow(u,1.9));}
float alto(vec2 p,float d,float zona){float t=s1(1000.,1720.,abs(p.y));
 if(p.x>1555.&&abs(p.y-31.)<235.)return sqrt(max(0.,235.*235.-(p.y-31.)*(p.y-31.)))*.92;
 if(zona>.5)return d>0.?30.:130.;
 return d>0.?mix(130.,-170.,t):mix(140.,330.,t);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform vec4 V;uniform vec4 G;uniform vec2 R;uniform int modo;uniform float lado,dobla,sale;
out vec2 uv;out vec3 n,nv;out vec3 pv;out vec2 par;out float so;
${GLSL}
vec3 gira(vec3 p){p=vec3(p.x*G.x+p.z*G.y,p.y,-p.x*G.y+p.z*G.x);return vec3(p.x,p.y*G.z-p.z*G.w,p.y*G.w+p.z*G.z);}
void main(){vec3 p;uv=vec2(0.);n=vec3(0.,0.,1.);par=vec2(0.);so=1.;
 if(modo==0&&a.z>.5){vec2 q=a.xy,e=vec2(1560.,1508.);float r=length(q/e);p=vec3(q,lado*bisel(r,lado));float g=(bisel(min(r+.004,1.),lado)-bisel(r-.004,lado))/(min(r+.004,1.)-r+.004)/1534.;vec2 u=r>.001?normalize(q/e):vec2(0.);n=normalize(vec3(-u*g,1.));n.z*=lado;uv=q;par.y=1.;}
 else if(modo==0){vec2 q=a.xy;float zo=-a.z;p=vec3(q,lado*alto(q,lado,zo));float e=14.;vec2 g=vec2(alto(q+vec2(e,0.),lado,zo)-alto(q-vec2(e,0.),lado,zo),alto(q+vec2(0.,e),lado,zo)-alto(q-vec2(0.,e),lado,zo))/(2.*e);n=normalize(vec3(-g,1.));n.z*=lado;uv=a.xy;}
 else if(modo==1){p=a;n=normalize(b);uv=a.xy;so=length(b)-2.;}
 else if(modo==4){p=a;n=normalize(b);uv=vec2(a.y-31.,a.z)/216.;}
 else{/* correa: nace entre las asas, con grosor de cuero, y cae hacia la muñeca */
  float L=a.y,sg=a.z,k=dobla/1000.,A0=sale,A=A0+L*k,yy,zz;if(abs(k)<1e-5){yy=L*cos(A0);zz=-L*sin(A0);}else{yy=(sin(A)-sin(A0))/k;zz=-(cos(A0)-cos(A))/k;}
  float y0=sg<0.?-1590.:1470.,g=modo==3?b.z:lado,off=g>0.?30.*g:130.*g;vec3 N0=vec3(0.,sg*sin(A),cos(A));p=vec3(a.x,y0+sg*yy,zz)+N0*off;n=modo==3?vec3(sign(a.x),0.,0.):N0*lado;uv=vec2(a.x,L);par=vec2(sg,A);so=g;}
 vec3 q=gira(p);nv=gira(n);float w=1.-q.z*V.z*V.w;pv=q;vec2 s=(V.xy+q.xy*V.z/w);gl_Position=vec4(s.x*2.*R.y/R.x*w,-s.y*2.*w,-(q.z-(modo==1||modo==4?mix(45.,420.,s1(.72,.97,abs(G.x))):0.))/6000.*w,w);/* el canto queda siempre detrás de las caras */
}`;
const FS=`#version 300 es
precision highp float;precision highp int;in vec2 uv;in vec3 n,nv;in vec3 pv;in vec2 par;in float so;out vec4 O;
uniform sampler2D tf,tb,ta,tc;/* tc: relieve de la máquina */uniform int modo;uniform float lado,noche,pot,cor,giroF,rueda,luzK,golpe;uniform vec3 H;uniform vec2 L,ojo;uniform vec4 clip;uniform vec2 R;uniform vec4 V;uniform vec4 G;
const float PI=3.14159265;
float s1(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec2 baja,punta;float muro,sombraM;/* baja: cuánto se corre la foto por cada unidad de profundidad */
vec2 gx,gy;/* derivadas de la foto, tomadas antes de cualquier rama */
vec4 F(vec2 p){return textureGrad(tf,p/4096.,gx/4096.,gy/4096.);}
vec4 B(vec2 p){return textureGrad(tb,p/4096.,gx/4096.,gy/4096.);}
vec4 A(vec2 p){return textureGrad(ta,p/vec2(1024.,1400.),gx/vec2(1024.,1400.),gy/vec2(1024.,1400.));}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c+p.y*s,-p.x*s+p.y*c);}
vec4 aguja(vec2 p,vec2 c,float a,vec2 o,vec4 b){vec2 q=rot(p-c,a);if(q.x<b.x||q.x>b.y||q.y<b.z||q.y>b.w)return vec4(0.);return A(o+q);}
float sombra(vec2 p,vec2 c,float a,vec2 o,vec4 b,float l){vec2 q=rot(p-c,a);if(q.x<b.x-20.||q.x>b.y+20.||q.y<b.z-20.||q.y>b.w)return 0.;return textureLod(ta,(o+q)/vec2(1024.,1400.),l).a;}
const vec4 bh=vec4(-80.,80.,-810.,20.),bm=vec4(-80.,80.,-1240.,20.),bs=vec4(-40.,40.,-380.,20.);
/* acero de dos caras: el tono de cada cara depende de hacia dónde mira respecto a la luz */
vec3 acero(vec4 t,vec2 p,vec2 c,float a){vec2 d=vec2(sin(a),-cos(a)),pe=vec2(-d.y,d.x);float s=s1(-3.,3.,dot(p-c,pe))*2.-1.;float l=dot(pe*s,L);float g=dot(t.rgb,vec3(.333));float base=s*(c.x<0.?0.:1.);
 float tono=.55+.36*l+.16*pow(max(l,0.),4.)*luzK;float det=g/(s>0.?.60:.60);return vec3(tono)*mix(1.,det,.35)*vec3(1.,.985,.96);}
/* mundo que se refleja en el acero: dos ventanas de estudio, un tabique oscuro y un suelo claro */
float banda(float a,float b,float s,float x){return s1(a-s,a+s,x)*(1.-s1(b-s,b+s,x));}
vec3 mundo(vec3 R){R=normalize(R+vec3(L*.10,0.));float a=atan(R.x,R.z),y=R.y;float v=mix(.80,.60,s1(-.9,.9,y));
 v=mix(v,1.02,banda(-1.7,-.72,.13,a)*banda(-1.1,.34,.30,y));
 v=mix(v,.97,banda(.74,1.35,.13,a)*banda(-1.1,.55,.25,y));
 v=mix(v,.26,banda(1.50,1.95,.10,a));v=mix(v,.30,banda(-2.25,-1.90,.12,a));
 v=mix(v,.93,banda(-.95,.95,.2,a)*banda(-.80,-.40,.12,y));
 v=mix(v,.03,banda(-.66,.66,.05,a)*banda(-.27,.24+.05*a,.022,y));
 v*=1.-.45*s1(.80,1.,y);return v*mix(vec3(.985,.97,.955),vec3(1.,.992,.975),s1(.2,1.,v));}
vec3 reflejo(vec3 N){vec3 I=normalize(vec3(pv.xy,pv.z-1./max(V.z*V.w,1e-6)));return mundo(reflect(I,N));}
/* relieve: el rayo entra desde el cristal y avanza hasta tocar la primera pieza */
const float HM=190.,HI=46.;
float altM(vec2 p){return textureLod(tc,(p-vec2(750.,650.))/2650.,0.).r;}
/* cada índice, medido sobre la foto: desvío lateral, principio y fin */
const vec3 IX[12]=vec3[12](vec3(0.,864.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.),vec3(0.,890.,1206.));
float altI(vec2 p){vec2 d=(p-vec2(2008.,1898.))/vec2(1.,.9826);float r=length(d);if(r<840.||r>1230.)return 0.;int an=int(mod(floor(atan(d.x,-d.y)/(PI/6.)+.5),12.));if(an==6)return 0.;float a=float(an)*PI/6.;vec2 di=vec2(sin(a),-cos(a));vec3 q=IX[an];float u=dot(d,di),v=abs(dot(d,vec2(-di.y,di.x))-q.x);
 if(u<q.y||u>q.z)return 0.;float w=mix(mix(26.,31.5,(u-q.y)/316.),mix(36.,46.,(u-864.)/342.),an==0?1.:0.);w*=s1(-20.,34.,u-q.y);return v<w?1.-.45*v/w:0.;}
vec2 cava(vec2 p,bool maq){muro=0.;float D=maq?HM:HI,m=length(baja)*D;if(m<1.)return p;float n=clamp(m/7.,8.,46.),dt=1./n,t=0.,t0=0.;
 for(int i=0;i<48;i++){float h=maq?altM(p+baja*D*t):altI(p+baja*D*t);if(1.-h<=t)break;t0=t;t+=dt;if(t>=1.){t=1.;break;}}
 for(int i=0;i<6;i++){float c=(t+t0)*.5,h=maq?altM(p+baja*D*c):altI(p+baja*D*c);if(1.-h<=c)t=c;else t0=c;}
 vec2 q=p+baja*D*t,ad=normalize(baja)*(maq?5.:4.);float h1=maq?altM(q+ad):altI(q+ad);muro=max(0.,(t-(1.-h1))*D);punta=muro>5.?q+ad*1.6:q;return q;}
vec4 frente(vec2 p0){vec2 p=p0;float mu=0.;if(length((p0-vec2(2005.,1892.))/vec2(1335.,1300.))<.97){p=cava(p0,false);mu=muro;}
 vec2 c=vec2(2007.,1903.),d=p-c;float r=length(d);vec4 t;
 /* corona: el moleteado corre sobre un cilindro */
 if(p.x>3574.&&abs(p.y-1923.)<232.){float q=(p.y-1923.)/226.,a=asin(clamp(q,-.999,.999)),pe=.25,f=fract(cor/pe),k=1.-f;float a1=a-f*pe,a2=a+k*pe;float lim=1.42;vec4 u=F(vec2(p.x,1923.+226.*sin(clamp(a1,-lim,lim)))),v=F(vec2(p.x,1923.+226.*sin(clamp(a2,-lim,lim))));t=mix(u,v,s1(.35,.65,f));t.a=F(p).a;float w=s1(3574.,3610.,p.x);t.rgb=mix(F(p).rgb,t.rgb,w);t.rgb*=1.+.22*dot(vec2(0.,q),L)*luzK;return t;}
 t=F(p);vec3 k=t.rgb;float gr=dot(k,vec3(.333)),sat=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b));float rn=length((p-vec2(2005.,1892.))/vec2(1335.,1300.));
 vec2 q=p-vec2(2005.,2540.);float rs=length(q);float es=1.-s1(.985,1.,rn);
#define PA(h) (p0-baja*((h)-HI))
 if(es>0.){
  float met=1.-s1(.10,.19,sat);float tinta=1.-s1(.20,.36,gr);
  /* esfera cepillada en vertical: la luz se abre en una franja a lo ancho */
  vec2 lp=L*vec2(900.,900.);float fr=exp(-pow((d.y-lp.y)/430.,2.))*(.55+.45*exp(-pow((d.x-lp.x)/1100.,2.)));float ch=exp(-dot(d-lp,d-lp)/(2.*620.*620.));
  float bajo=dot(textureLod(tf,p/4096.,5.).rgb,vec3(.333));float pelo=(gr-bajo)*(1.-tinta);
  float esfera=.80+.24*fr+.17*ch;vec3 kd=k*mix(1.,esfera,luzK)+vec3(1.,.93,.88)*pelo*fr*1.3*luzK;
  /* segundero: surcos en círculo, la luz hace dos abanicos */
  if(rs<378.){vec2 nl=normalize(L+vec2(.0001));float an=abs(dot(q/max(rs,1.),nl));vec3 plano=k/(1.+.10*pow(abs(dot(q/max(rs,1.),vec2(.7071,-.7071))),10.));kd=mix(kd,plano*(.80+.34*pow(an,9.)+.12*ch+.05*fr),luzK*s1(378.,366.,rs));}
  /* índices: dos caras pulidas */
  vec2 di0=(p-vec2(2008.,1898.))/vec2(1.,.9826);float an=atan(di0.x,-di0.y),as=floor(an/(PI/6.)+.5)*PI/6.;vec2 di=vec2(sin(as),-cos(as)),pe=vec2(-di.y,di.x);float sd=dot(di0,pe);float ff=s1(-4.,4.,sd)*2.-1.;float l1=dot(pe*ff,L),l0=dot(pe*ff,vec2(-.25,-.85));
  float idx=met*(1.-tinta*.6)*step(845.,length(di0))*step(length(di0),1212.)*step(abs(sd),52.)*step(as,3.)*step(-3.,as);kd=mix(kd,k*clamp((1.+.55*l1)/(1.+.55*l0),.5,1.9)+vec3(.28)*pow(max(l1,0.),6.),idx*luzK);
  if(mu>1.)kd=mix(kd,vec3(.30+.45*max(0.,dot(normalize(baja+1e-5),-L)))*vec3(1.,.97,.93),s1(1.,6.,mu)*.9);
  /* sombras de las agujas: caen al lado contrario de la luz */
  vec2 o1=-L*26.+vec2(0.,8.),o2=-L*38.+vec2(0.,12.),o3=-L*14.;float sm=0.;
  sm=max(sm,.55*sombra(p-o1,c,H.x,vec2(120.,1000.),bh,3.6));sm=max(sm,.50*sombra(p-o2,c,H.y,vec2(360.,1300.),bm,4.));sm=max(sm,.5*(1.-s1(70.,120.,length(d-o1))));
  sm=max(sm,.45*sombra(p-o3,vec2(2005.,2539.),H.z,vec2(540.,500.),bs,2.6));sm=max(sm,.45*(1.-s1(36.,66.,length(p-o3-vec2(2005.,2539.)))));
  kd*=1.-sm*vec3(.75,.86,.92);
  /* agujas: van unas décimas sobre la esfera y se desplazan con el punto de vista */
  vec4 a=aguja(PA(16.),vec2(2005.,2539.),H.z,vec2(540.,500.),bs);kd=mix(kd,a.rgb*(.8+.35*max(0.,-L.y)),a.a);
  vec2 qq=PA(20.)-vec2(2005.,2539.);if(length(qq)<46.){a=A(vec2(760.,400.)+qq);kd=mix(kd,a.rgb*(1.+.2*dot(qq/46.,L)),a.a);}
  /* cada aguja tiene canto: varias láminas oscuras bajo la cara pulida */
  float ca=s1(.05,.4,length(baja));
  if(ca>0.)for(int j=0;j<4;j++){a=aguja(PA(54.+3.*float(j)),c,H.x,vec2(120.,1000.),bh);kd=mix(kd,vec3(.20,.19,.185)+.05*float(j),a.a*ca);}
  a=aguja(PA(66.),c,H.x,vec2(120.,1000.),bh);kd=mix(kd,acero(a,PA(66.),c,H.x),a.a);
  float s2=.5*sombra(PA(66.)+L*10.,c,H.y,vec2(360.,1300.),bm,2.6);kd=mix(kd,kd*(1.-s2),a.a);
  if(ca>0.)for(int j=0;j<4;j++){a=aguja(PA(78.+3.*float(j)),c,H.y,vec2(360.,1300.),bm);kd=mix(kd,vec3(.20,.19,.185)+.05*float(j),a.a*ca);}
  a=aguja(PA(90.),c,H.y,vec2(360.,1300.),bm);kd=mix(kd,acero(a,PA(90.),c,H.y),a.a);
  if(ca>0.)for(int j=0;j<5;j++){qq=PA(84.+6.*float(j))-c;kd=mix(kd,vec3(.24)+.04*float(j),(1.-s1(82.,88.,length(qq)))*ca);}
  qq=PA(114.)-c;if(length(qq)<94.){a=A(vec2(760.,200.)+qq);kd=mix(kd,a.rgb*(1.+.25*dot(qq/94.,L)*luzK),a.a);}
  k=mix(k,kd,es);
 }
 /* bisel, asas y correa: el pulido sube y baja con la luz */
 if(es<1.){vec2 u=normalize(p-vec2(2005.,1892.));float l=dot(u,L)-dot(u,vec2(-.25,-.85));k*=1.+(1.-es)*luzK*.20*l*(1.-s1(.2,.3,sat));}
 return vec4(k,t.a);}
/* rueda dentada: gira el dibujo, el brillo se queda quieto */
vec3 gira1(vec2 p,vec2 c,float r,float a,vec3 k){vec2 d=p-c;float l=length(d);if(l>r)return k;vec2 g=rot(d,a);vec3 hp=B(c+g).rgb;if(l>95.){vec3 m0=vec3(0.),m1=vec3(0.);for(int i=-4;i<=4;i++){float w=float(i)*.075;m0+=textureLod(tb,(c+rot(d,w))/4096.,3.5).rgb;m1+=textureLod(tb,(c+rot(g,w))/4096.,3.5).rgb;}hp*=clamp(m0/max(m1,vec3(.02)),.5,2.);}return mix(hp,k,s1(r-5.,r,l));}
float brazo(vec2 g,vec2 l,out float s){float b=-1e3,r=length(g);s=0.;for(int q=0;q<3;q++){float a=2.574+giroF+float(q)*2.0944;vec2 e=vec2(cos(a),sin(a)),f=vec2(-e.y,e.x);float u=dot(g,e),v=dot(g,f);if(u<0.)continue;float t=s1(250.,372.,u),w=17.+26.*t*t+10.*(1.-s1(150.,215.,u))-abs(v);if(w>b){b=w;s=sign(v)*dot(f,l);}}return b;}
vec4 reverso(vec2 p0){vec2 p=p0;float mu=0.,so1=0.,hq=1.;bool den=length(p0-vec2(2075.,1974.))<1178.;
 if(den){p=cava(p0,true);mu=muro;if(mu>5.)p=punta;hq=altM(p);
  /* sombra propia: lo alto tapa la luz de lo hondo */
  vec2 l2=normalize(L+1e-4);float ta=clamp(length(L),.25,1.);for(int i=1;i<=9;i++){float d=float(i)*13.;so1=max(so1,s1(4.,34.,(altM(p+l2*d)-hq)*HM-d*.75/ta)*(1.-float(i)*.06));}so1*=luzK;}
 vec4 t=B(p);vec3 k=t.rgb;
 k=gira1(p,vec2(1665.,1413.),452.,rueda,k);if(length(p-vec2(1665.,1413.))>444.)k=gira1(p,vec2(1293.,1998.),258.,-rueda*1.72,k);
 vec2 d=p-vec2(2765.,2205.);float r=length(d);
 /* volante: brazos macizos de latón y espiral de acero, siempre nítidos; r = sombra que cae encima, a = parte que queda a la vista */
 if(r<374.){vec4 hu=A(vec2(552.,920.)+d/2.+230.);if(hu.a>.004){float px=max(length(gx),length(gy))*.5+.5;vec2 l0=normalize(vec2(-.52,-.854)+L*luzK*.8);
  float s0=0.,w=brazo(d-vec2(7.,10.),l0,s0);vec3 h=k*(1.-.55*s1(-9.,7.,w));w=brazo(d,l0,s0);
  vec3 la=vec3(.80,.645,.385)*(1.+.10*luzK*dot(d/374.,L));la=mix(la,s0>0.?vec3(1.,.92,.71):vec3(.50,.353,.165),(1.-s1(4.,6.,w))*min(1.,abs(s0)*1.3));h=mix(h,la*hu.r,clamp(w/px+.5,0.,1.));
  if(r>158.&&r<285.){float an=atan(d.y,d.x),fa=(r-160.)/11.5-(an+giroF*(1.-(r-160.)/123.))/(2.*PI),e=abs(fract(fa)-.5)*11.5,lj=s1(4.,9.,px);float c=mix(clamp((2.1-e)/px+.5,0.,1.),.36,lj)*s1(158.,161.,r)*(1.-s1(281.,284.,r));h=mix(h,mix(vec3(.118,.133,.18),vec3(.59,.63,.71),.7*pow(abs(cos(an-1.02)),6.))*hu.r,c);}
  k=mix(k,h,hu.a);}}
 vec2 u=(p-vec2(2075.,1972.))/1565.;float ru=length(u);float l=dot(normalize(u+.0001),L)-dot(normalize(u+.0001),vec2(-.4,-.6));
 float fr=exp(-pow(dot(u-L*.55,vec2(.8,.6))/.30,2.));k*=1.+luzK*(ru<.80?-.12+.30*fr:.16*l);
 if(den){float g=1.-abs(nv.z);/* al girar, el cepillado se enciende y se apaga franja a franja */
  float met=1.-s1(.10,.24,max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)));float fa=fract((p.x-1090.)/184.);float gi=nv.x*3.2;k*=1.+met*luzK*s1(.02,.2,g)*.15*sin(fa*2.6-1.3+gi*2.)*s1(.55,.7,hq)*(1.-s1(.68,.75,hq));
  for(int q=0;q<2;q++){vec2 e=p-(q==0?vec2(1665.,1413.):vec2(1293.,1998.));float r2=length(e);if(r2<(q==0?392.:200.)&&r2>86.){float an=atan(e.y,e.x)-gi;k*=1.+luzK*s1(.02,.2,g)*(.30*pow(abs(cos(an)),9.)-.10);}}
  k*=1.-.16*s1(.05,.5,g);k*=1.-.52*so1;k*=mix(1.,mix(.62,1.,s1(.05,.62,hq)),s1(.02,.35,g));
  if(mu>5.){float al=s1(5.,120.,mu);k=mix(k*1.05,k*.30,al)*(.75+.5*max(0.,dot(normalize(baja+1e-5),-L)));}}
 return vec4(k,t.a);}
/* cristal: una ventana de luz que cruza el zafiro al girar */
float ventana(vec2 c,float rm){vec3 N=normalize(vec3(nv.xy+(c/rm)*.10,abs(nv.z)));vec2 rf=2.*N.z*N.xy;float x=rf.x+rf.y*.25;return s1(.34,.62,x)*s1(1.04,.80,x)+s1(-1.,-.80,x)*s1(-.52,-.70,x)*.7;}
void main(){vec4 t;float br=1.;gx=dFdx(uv);gy=dFdy(uv);
 {/* hacia dónde mira el ojo, en el sistema del reloj */vec3 E=normalize(vec3(-pv.xy,1./max(V.z*V.w,1e-6)-pv.z));if(V.w<1e-4)E=vec3(0.,0.,1.);float y=E.y*G.z+E.z*G.w,z=-E.y*G.w+E.z*G.z;vec3 o=vec3(E.x*G.x-z*G.y,y,E.x*G.y+z*G.x);baja=-o.xy/max(abs(o.z),.16);if(lado<0.)baja=vec2(-baja.x,baja.y/.974);baja*=min(1.,3.2/max(length(baja),.001));}
 if(modo==0){vec2 p=lado>0.?uv+vec2(2005.,1892.):vec2(-uv.x+2075.,uv.y/.974+1972.);
  if(par.y<.5&&length(uv/vec2(1560.,1508.))<.985)discard;/* la caja se solapa unos puntos con la correa para que no se abra una costura; junto a las asas se conserva la foto */
  float mg=lado>0.?mix(-3.,18.,max(s1(-1590.,-1655.,uv.y),s1(1580.,1790.,uv.y))):mix(-3.,18.,max(s1(-1780.,-1840.,uv.y),s1(1700.,1800.,uv.y)));bool en=uv.x>${X0}.-mg&&uv.x<${X1}.+mg;if(par.y<.5&&((en&&(uv.y<-1612.||uv.y>1492.))||uv.y>1812.||uv.y<(lado>0.?-1685.:-1862.)))discard;
  if(p.x<1.||p.y<1.||p.x>4095.||p.y>4095.)discard;
  t=lado>0.?frente(p):reverso(p);if(t.a<.02)discard;
  float r=length(uv/vec2(1335.,1300.));vec3 N=normalize(nv);float z=N.z,z0=abs(n.z);
  br=(.42+.58*max(z,0.))/(.42+.58*z0);br=mix(br,br*(.86+.4*s1(-.2,.8,-N.x*.7-N.y*.5+z*.4)),1.-s1(.9,1.,z));t.rgb*=br;
  /* de canto la foto ya no alcanza: el bisel y las asas reflejan el estudio */
  {float rr=length(uv/vec2(1560.,1508.)),sat=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));bool ac=par.y>.5?rr>(lado>0.?.872:.80):(uv.x<${X0}.-20.||uv.x>${X1}.+20.);if(ac){float q=s1(.62,.22,z)*(1.-s1(.14,.24,sat));if(par.y<.5&&uv.x>1555.)q*=.0;t.rgb=mix(t.rgb,reflejo(N),q*.92);}}
  if(lado>0.&&par.y>.5){float rr=length(uv/vec2(1560.,1508.)),w=banda(.846,.873,.004,rr)*s1(.03,.25,1.-abs(G.x));if(w>0.)t.rgb=mix(t.rgb,textureLod(tf,(vec2(2005.,1892.)+uv*(.80/rr))/4096.,5.).rgb*(.62+.5*s1(-.6,.8,dot(N,normalize(vec3(L,.6))))),w);}
  float ri=lado>0.?1.:.93;if(r<ri)t.rgb+=vec3(.95,.97,1.)*ventana(uv,1335.)*.20*s1(ri,ri-.02,r);
 }else if(modo==1){if(nv.z<-.03)discard;vec3 N=normalize(nv);
  /* pulido real: ondas mínimas y rayas finísimas a lo largo */
  float ra=sin(uv.y*.0061)*.0035;N=normalize(N+vec3(ra,ra*.6,0.));
  vec3 k=reflejo(N);float f=so;float ju=max(1.-s1(0.,.018,abs(f-.115)),1.-s1(0.,.016,abs(f-.885)));k*=1.-.62*ju;
  k*=mix(.80,1.,s1(0.,.05,f)*s1(1.,.95,f));if(length(uv/vec2(1560.,1508.))>1.012&&uv.x>${X0}.-40.&&uv.x<${X1}.+40.)k=mix(k*.34,k*.72,s1(1450.,1780.,abs(uv.y)))*(.72+.28*s1(.0,.6,f));t=vec4(k,1.);
 }else if(modo==4){if(nv.z<-.03)discard;/* tapa de la corona: satinado en círculos, un surco y el borde pulido */
  vec3 N=normalize(nv);float r=length(uv),an=atan(uv.y,uv.x);
  float lu=pow(abs(cos(an-.9)),7.)*.30+pow(abs(cos(an+.75)),16.)*.14;float gr=.5+.5*sin(r*260.);
  vec3 sat=vec3(.985,.985,1.)*(.50+lu*s1(.03,.3,r)+.10*dot(uv,vec2(-.7,.3)))*(.965+.035*gr)*mix(.55,1.12,s1(0.,.9,N.z));
  vec3 pu=reflejo(N);float bo=s1(.845,.86,r);t=vec4(mix(sat,pu*.95,bo),1.);t.rgb*=1.-.6*(s1(.815,.83,r)-s1(.845,.86,r));
 }else if(modo==3){if(abs(par.y)>1.7||nv.z<0.||(par.x>0.&&uv.y<-15.))discard;/* canto del cuero: dos capas cosidas y teñidas */
  float z=so>0.?so*.19:so*.81,h=z+.81;float g=texture(tf,vec2(fract(uv.y/900.)*.10+.36,.030+h*.012)).g;vec3 k=mix(vec3(.40,.28,.19),vec3(.13,.085,.07),s1(.22,.30,h));k*=.62+1.5*g;k*=1.-.45*(1.-s1(0.,.02,abs(h-.26)));k*=s1(-.04,.12,h)*s1(1.04,.86,h)*.55+.45;t=vec4(k*(.45+.65*nv.z),1.);
 }else{if(abs(par.y)>1.7||(par.x>0.&&uv.y<-15.)||(uv.y<0.&&abs(G.x)>.97))discard;float L0=uv.y,sg=par.x;float x=uv.x+2005.;float y;
  if(lado>0.){float h=sg<0.?302.:734.;float m=mod(L0-h,2.*150.);float e=L0<h?L0:(m<150.?h-m:h-300.+m);y=sg<0.?302.-e:3362.+e;t=F(vec2(clamp(x,1226.,2818.),y));}
  else{x=-uv.x+2075.;float h=sg<0.?338.:614.;float am=sg<0.?88.:200.;float m=mod(L0-h,2.*am);float e=L0<h?L0:(m<am?h-m:h-2.*am+m);y=sg<0.?339.-e:3481.+e;x=mix(x,2061.+(x-2059.)*.945,s1(0.,70.,L0));t=B(vec2(clamp(x,1290.,2832.),y));}
  t.rgb*=mix(1.,.06+.94*pow(max(cos(par.y),0.),1.1),s1(.75,1.35,abs(par.y)));/* al doblarse hacia la muñeca, el cuero se apaga */
  t.a=1.;float z=normalize(nv).z;if(z<0.&&abs(G.x)>.3)discard;t.rgb*=.10+.90*pow(max(z,0.),.85);float bx=min(uv.x-(${X0}.),${X1}.-uv.x);t.a=s1(0.,8.,bx);}
 t.rgb*=mix(vec3(1.),vec3(.60,.57,.70),noche);t.rgb=min(t.rgb,vec3(1.));
 vec2 fc=vec2(gl_FragCoord.x-R.x*.5,R.y*.5-gl_FragCoord.y)/R.y;t.a*=1.-s1(clip.z-.5/R.y,clip.z+.5/R.y,length(fc-clip.xy));
 O=vec4(t.rgb*t.a,t.a);}`;
/* sombra del reloj sobre el fondo */
const VQ=`#version 300 es
layout(location=0)in vec2 a;out vec2 p;uniform vec2 R;void main(){p=a*.5*vec2(R.x/R.y,-1.);gl_Position=vec4(a,0.,1.);}`;
const FQ=`#version 300 es
precision highp float;in vec2 p;out vec4 O;uniform vec4 V;uniform vec2 L;uniform float an,fu,noche;
float s1(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float caja(vec2 q,vec2 b,float s){vec2 d=abs(q)-b;return (1.-s1(-s,s,d.x))*(1.-s1(-s,s,d.y));}
void main(){vec2 q=(p-V.xy+(L*vec2(.045,.05)-vec2(0.,.03))*V.w)/V.z;q.x/=an;float a=1.-s1(.72,1.42,length(q)/1560.);a=max(a,caja(q,vec2(815.,2350.),420.)*.85);a*=fu*mix(.36,.55,noche);O=vec4(vec3(.08,.035,.05)*a,a);}`;

let vivo=true;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.error(gl.getShaderInfoLog(o));vivo=false}return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()){console.error(gl.getProgramInfoLog(p));vivo=false}const u={};for(let i=0;i<(gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const P=prog(VS,FS),Q=prog(VQ,FQ);
const malla=(v,ix)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);return{a,n:ix.length}};
const reja=(nx,ny,f)=>{const v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(...f(i/nx,j/ny),0,0,1);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}return malla(v,ix)};
/* tres paños separados (asas izquierda, correa, asas derecha) para que ningún triángulo cruce de una pieza a otra */
const caja=(()=>{const v=[],ix=[];for(const [a,b,z,nx] of[[-2030,X0,0,60],[X0,X1,-1,40],[X1,2100,0,70]]){const k=v.length/6,ny=200;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(mix(a,b,i/nx),mix(-1930,2240,j/ny),z,0,0,1);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=k+j*(nx+1)+i,q=p+nx+1;ix.push(p,q,p+1,p+1,q,q+1)}}return malla(v,ix)})();
const lados=(()=>{const v=[],ix=[];let k=0;for(const x of[X0,X1])for(const g of[-1,1]){for(let i=0;i<=150;i++)for(const o of[-1,1])v.push(x,i/150*5000-130,g,0,0,o);for(let i=0;i<150;i++){const a=k+i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}k+=302}return malla(v,ix)})();
const redonda=(()=>{const rs=[0,.2,.4,.6,.7,.76,.79,.80,.81,.82,.84,.855,.8625,.872,.88,.89,.90,.915,.93,.945,.955,.965,.972,.979,.986,.993,1],n=240,v=[],ix=[];rs.forEach(r=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;v.push(Math.cos(a)*r*1560,Math.sin(a)*r*1508,1,0,0,1)}});for(let j=0;j<rs.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}return malla(v,ix)})();
const LC=5000,arriba=reja(2,150,(u,v)=>[mix(X0,X1,u),v*LC-130,-1]),abajo=reja(2,150,(u,v)=>[mix(X0,X1,u),v*LC-130,1]);
/* canto: el contorno de la foto, suavizado, con perfil de caja de verdad: bisel, ranura, banda convexa, ranura y fondo.
   La longitud de la normal lleva la posición dentro del perfil. */
const muroDe=(CONT,ell)=>{const n=CONT.length,su=(y)=>{const t=clamp((Math.abs(y)-1000)/720);return t*t*(3-2*t)};
 const med=(A,q)=>A.map((_,i)=>{let x=0,y=0,w=0;for(let d=-7;d<=7;d++){const g=Math.exp(-d*d/(2*q*q)),c=A[(i+d+n)%n];x+=c[0]*g;y+=c[1]*g;w+=g}return[x/w,y/w]});
 const C=med(CONT.map(([X,Y])=>[X-CX,Y-CY]),1.4),Nn=med(C.map((_,i)=>{const a=C[(i+n-1)%n],b=C[(i+1)%n],x=b[1]-a[1],y=a[0]-b[0],l=Math.hypot(x,y)||1;return[x/l,y/l]}),2.6);
 const g=Math.PI/180,Pf=[[-30,0,68],[-9,.035,48],[0,.085,14],[-7,.10,-20],[-9,.115,0],[-7,.13,22]];for(let j=0;j<=10;j++){const u=j/5-1;Pf.push([7*(1-u*u),.14+.72*j/10,-8*u])}Pf.push([-7,.87,-22],[-9,.885,0],[-7,.90,20],[0,.915,-14],[-9,.965,-48],[-30,1,-68]);
 const m=Pf.length,v=[],ix=[];C.forEach(([x,y],i)=>{let[nx,ny]=Nn[i];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const e=!ell&&Math.hypot(x/1560,y/1508)>1.01,t=e?su(y):0,co=!ell&&x>1572;const zf=co?0:mix(150,-170,t),zb=co?0:mix(-150,-330,t);
  for(const[o,f,a]of Pf){const c=Math.cos(a*g),s=Math.sin(a*g),q=2+f,k=mix(1,.6,t);v.push(x+nx*o*k,y+ny*o*k,mix(zf,zb,f),nx*c*q,ny*c*q,s*q)}
  const j=(i+1)%n;for(let r=0;r<m-1;r++){const a=i*m+r,b=j*m+r;ix.push(a,a+1,b,b,a+1,b+1)}});return malla(v,ix)};const pared=muroDe(CONT,false),cuerpo=muroDe([...Array(360)].map((_,i)=>{const a=i/180*Math.PI;return[CX+Math.cos(a)*1548,CY+Math.sin(a)*1497]}),true);
const FIN=Math.max(...CONT.map(c=>c[0]))-CX;
const tapa=(()=>{const rs=[0,.3,.6,.80,.83,.86,.90,.94,.97,1],al=[14,13.5,12.4,11,8,10.5,9,5,0,-9],n=96,v=[],ix=[];rs.forEach((r,j)=>{const a=Math.max(0,j-1),b=Math.min(rs.length-1,j+1),g=j<5?-.03*r:(al[b]-al[a])/((rs[b]-rs[a])*216);for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);v.push(FIN+4+al[j],31+c*r*216,s*r*216,1,-g*c,-g*s)}});for(let j=0;j<rs.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}return malla(v,ix)})();
const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

const ani=gl.getExtension('EXT_texture_filter_anisotropic'),MT=gl.getParameter(gl.MAX_TEXTURE_SIZE);
const tex=(url,u)=>fetch(url).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none'})).then(im=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8);im.close()});

/* ---------- estado ---------- */
let W=1,H=1,dpr=1,fino=1,lento=16,nf=0,baja_=1,clava=false,movil=false;const size=()=>{W=stage.clientWidth;H=stage.clientHeight;movil=W<760||W/H<1;dpr=Math.min(devicePixelRatio||1,2)*fino;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);medir()};
const T0=10+9.1/60;/* la hora de la foto */
const LF=[-.25,-.85];/* la luz de la foto: al posarse en el dial, el reloj llega siempre a esta */
let reloj=10+7/60,vel=0,tl=[-.25,-.85],lz=[-.25,-.85],tp=[0,0],pt=[0,0],yawU=0,yawV=0,agarra=null,cor=0,pot=0,cuerda=false,anda=false,rueda=0,vr=0,fase=0,seg=.625,hayRaton=false,listo=0,frenteOk=false;
/* cabecera: cada letra se aclara justo donde pisa la correa */
const barra=document.getElementById('top'),piezasB=[...barra.querySelectorAll('.mark,.acts>*,#menu-btn,nav a')];let cajas=[],cajasT=0;
const limpia=n=>{if(n._g){n._g='';n.style.removeProperty('background');n.style.removeProperty('-webkit-background-clip');n.style.removeProperty('background-clip');n.style.removeProperty('-webkit-text-fill-color')}};
function tine(si,x,y,s,co){
 if(barra.classList.contains('open')||!barra.classList.contains('clear')||barra.dataset.tone==='day')si=false;
 if(!si){piezasB.forEach(limpia);return}
 if(performance.now()-cajasT>400){cajasT=performance.now();cajas=piezasB.map(n=>{const r=n.getBoundingClientRect();return{n,a:r.left,b:r.right,w:r.width,y:r.top+r.height/2,v:!n.closest('nav')||W>900}})}
 const p=(x+X0*s*co)*H+W/2,q=(x+X1*s*co)*H+W/2,a=Math.min(p,q)-10*s*H,b=Math.max(p,q)+46*s*H;
 for(const c of cajas){const v=(38-H/2)/H,en=c.v&&c.w&&c.b>a&&c.a<b&&v<y-Math.sqrt(Math.max(0,1.8e6-Math.pow(((c.a+c.b)/2-W/2)/H/s-x/s,2)))*s&&(v>y-2400*s||Math.abs(co)<.97);
  if(!en){limpia(c.n);continue}
  const g=`linear-gradient(90deg,currentColor ${(a-c.a).toFixed(1)}px,#efe6e1 ${(a-c.a).toFixed(1)}px ${(b-c.a).toFixed(1)}px,currentColor ${(b-c.a).toFixed(1)}px)`;
  if(g!==c.n._g){c.n._g=g;c.n.style.background=g;c.n.style.webkitBackgroundClip=c.n.style.backgroundClip='text';c.n.style.webkitTextFillColor='transparent'}}
}
const asa=document.getElementById('corona'),hora=document.getElementById('hora'),wind=document.getElementById('wind'),wt=document.getElementById('wind-t');
/* postura fija para sacar los fotogramas del giro de la ficha: nore.pon({fijo:{yaw,dobla,sale}}). nore.pon({fijo:{dial:1}}) es la pieza posada en el dial y {fijo:{cartel:l,k}} la imagen que se ve mientras carga la portada (posado.mjs) */
let fijo=null;
let DL={x:0,y:0,r:.2,R:.3};
const medir=()=>{const dw=dial.parentElement,sal=dw.style.getPropertyValue('--sal');dw.style.setProperty('--sal',1);const st=stage.getBoundingClientRect(),b=disc.getBoundingClientRect(),z=dial.getBoundingClientRect();DL={x:(b.left+b.width/2-st.left-W/2)/H,y:(b.top+b.height/2-st.top-H/2)/H,r:b.width/2/H,R:z.width*.545/H};dw.style.setProperty('--sal',sal||1)};
const poses=()=>{const ar=W/H;if(movil){const l=Math.min(1.24*ar,.62),l2=Math.min(1.08*ar,.56),y=-.5+Math.min(.315,(64/H)+l*.52);return[{x:0,y,l},{x:-.02*ar,y,l:l2},{x:.03*ar,y,l:l2}]}
 const l=Math.min(1.36,.86*ar);return[{x:.205*ar,y:.02,l},{x:.11*ar,y:.01,l:l*.86},{x:.19*ar,y:.01,l:l*.84}]};
const txt=h=>{const m=Math.round(h*60)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const cielo=h=>{const c=tono(h),r=h*Math.PI/12;dark=(c[0]*.3+c[1]*.6+c[2]*.1)<120;sec.style.setProperty('--sky',`rgb(${c})`);sec.classList.toggle('lt',!dark);sec.style.setProperty('--lx',Math.sin(r).toFixed(3));sec.style.setProperty('--ly',(-Math.cos(r)).toFixed(3));return 1-clamp(((c[0]*.3+c[1]*.6+c[2]*.1)-30)/140)};
const corto=(a,b,n)=>{let d=(b-a)%n;if(d>n/2)d-=n;if(d<-n/2)d+=n;return a+d*1};
let ultT='',ultH=-1,fin=false;

function draw(now,dt){
 const p=clamp((scrollY-film.offsetTop)/H,0,TOTAL);let i=0;while(i<S.length-1&&p>=S[i+1].p0)i++;const t=i<S.length-1?clamp((p-S[i].p1)/S[i].T):0;
 {const q=ss(TOTAL-.05,TOTAL+.42,(scrollY-film.offsetTop)/H);if(q!==dia){dia=q;stage.classList.toggle('sale',q>0);sec.style.setProperty('--dia',q.toFixed(4));setHour(hour)}}
 const Z=poses(),D={x:DL.x,y:DL.y},k=dt/16.7,sua=(a)=>1-Math.pow(1-a,k);
 /* tramo final: 0-.6 vuelve de frente y se coloca, .6-1 baja al dial */
 let x,y,l,yaw,cae=0,pre=0;const a=Z[Math.min(i,2)];
 if(i===0){const u=ease(t),b=Z[1];x=mix(a.x,b.x,u);y=mix(a.y,b.y,u);l=mix(a.l,b.l,u);yaw=0}
 else if(i===1){const u=ss(0,1,t),b=Z[2];x=mix(a.x,b.x,u);y=mix(a.y,b.y,u);l=mix(a.l,b.l,u);yaw=Math.PI*ss(.05,.95,t)}
 else if(i===2){const u=ss(0,.58,t);pre=u;cae=ease(clamp((t-.62)/.37));const g=Math.max(a.l,DL.R/.372);x=mix(a.x,D.x+43/4096*mix(g,DL.r*2,cae)*-1,u);y=mix(a.y,D.y-156/4096*mix(g,DL.r*2,cae),u);l=mix(mix(a.l,g,u),DL.r*2,cae);yaw=Math.PI*(1-ss(.03,.56,t))}
 else{l=DL.r*2;x=D.x-43/4096*l;y=D.y-156/4096*l;yaw=0;cae=1}
 /* la pieza del dial se mueve unos puntos con el cursor (ver estilo.css): el reloj llega ya con ese mismo desvío */
 x+=roce[0]*7/H*cae;y+=roce[1]*7/H*cae;
 if(fijo?.dial){l=1/1.2;x=-43/4096*l;y=-156/4096*l;yaw=0;cae=1}
 if(fijo?.cartel){l=fijo.cartel;x=y=yaw=0}
 const suelto=fijo&&!fijo.dial&&!fijo.cartel;
 const libre=1-ss(0,.35,i===2?t:i===3?1:0),luzK=1-cae;

 /* corona e inercia */
 if(!agarra||agarra.q!=='corona'){reloj+=vel*k;vel*=Math.pow(.93,k);if(Math.abs(vel)<1e-5)vel=0}
 reloj=(reloj+24)%24;
 /* de espaldas, las agujas vuelven a la hora de la foto para coincidir con el dial */
 const hv=i===2?ss(0,.36,t):i===3?1:0;let hr=mix(reloj,corto(reloj,T0,24),hv);hr=(hr+24)%24;
 const amb=i===2?mix(reloj,corto(reloj,+ALBA.dataset.hour,24),ss(.05,.6,t)):reloj;
 let noche=0;if(i<3)noche=cielo((amb+24)%24);
 /* cuerda */
 if(cuerda){pot=Math.min(1,pot+dt/2300);vr+=(.05-vr)*sua(.12);if(pot>.2)anda=true}else vr*=Math.pow(.9,k);
 rueda+=vr*k;
 const amp=Math.min(1,pot*1.4)*1.7,f0=fase;if(anda){fase+=dt/1000*Math.PI*2*.8;seg+=dt/60000}
 const g1=Math.sin(f0)*amp,g2=Math.sin(fase)*amp;
 const sg=mix(seg%1,corto(seg%1,.625,1),i===2?ss(.05,.36,t):i===3?1:0);
 /* luz y punto de vista */
 const auto=hayRaton?tl:[mix(-.65,.55,clamp(p/(S[1].p1))),mix(-.75,-.25,clamp(p/(S[1].p1)))];
 for(const j of[0,1]){lz[j]+=(auto[j]-lz[j])*sua(.085);pt[j]+=(tp[j]*libre-pt[j])*sua(.07)}
 if(!agarra||agarra.q!=='giro'){yawV+=(-yawU*.030-yawV*.16)*k;yawU+=yawV*k}
 yaw+=(yawU+pt[0]*.13)*libre;if(suelto)yaw=fijo.yaw;const pit=-pt[1]*.09*libre;
 const s=l/4096,persp=mix(1/3,0,cae)/(fijo?.cartel?fijo.k:1);
 const V=[x,y,s,persp],G=[Math.cos(yaw),Math.sin(yaw),Math.cos(pit),Math.sin(pit)];
 const Lz=[0,1].map(j=>mix(lz[j],LF[j],ss(0,.85,cae)));
 /* ya posado, el lienzo se retira sobre la misma imagen del dial: misma luz, misma hora, mismo sitio */
 const velo=i===3&&!fijo?(cur===ALBA?1-ss(0,.12,p-S[3].p0):0):1;if(draw.velo!==velo){draw.velo=velo;cv.style.opacity=velo}
 if(velo<=0){if(!fin){fin=true;cv.style.visibility='hidden'}}else{if(fin){fin=false;cv.style.visibility=''}
 /* para el primer momento basta con el frente; el reverso llega mientras tanto */
 const hay=listo>=4||(frenteOk&&(i===0||(i===1&&t<.3)));
 if(hay){
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const vista=x+W/H/2;
  gl.disable(gl.DEPTH_TEST);gl.useProgram(Q.p);const q=Q.u;gl.uniform2f(q.R,cv.width,cv.height);gl.uniform4f(q.V,x,y,s,fijo?.cartel?fijo.k:1);gl.uniform2fv(q.L,Lz);gl.uniform1f(q.an,Math.max(.2,Math.abs(G[0])));gl.uniform1f(q.fu,1-ss(0,.4,cae));gl.uniform1f(q.noche,noche);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(P.p);const u=P.u;
  gl.uniform1i(u.tf,0);gl.uniform1i(u.tb,1);gl.uniform1i(u.ta,2);gl.uniform1i(u.tc,3);
  gl.uniform2f(u.R,cv.width,cv.height);gl.uniform4fv(u.V,V);gl.uniform4fv(u.G,G);gl.uniform1f(u.noche,noche);gl.uniform1f(u.pot,pot);gl.uniform1f(u.cor,cor-Math.floor(cor/.25)*.25);gl.uniform1f(u.giroF,g1);gl.uniform1f(u.golpe,g2);gl.uniform1f(u.rueda,rueda);gl.uniform1f(u.luzK,luzK);
  gl.uniform3f(u.H,hr%12/12*Math.PI*2,hr%1*Math.PI*2,sg*Math.PI*2);gl.uniform2fv(u.L,Lz);gl.uniform2f(u.ojo,Math.sin(yaw)*(1-cae),-Math.sin(pit)*(1-cae));
  gl.uniform4f(u.clip,D.x,D.y,fijo?.dial?9:i===3||(i===2&&cae>0)?mix(1.6,DL.r,ss(.35,1,cae)):9,0);
  const c=G[0],dib=(m,modo,lado)=>{gl.uniform1i(u.modo,modo);gl.uniform1f(u.lado,lado);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
  gl.uniform1f(u.dobla,suelto?fijo.dobla:(c>=0?.5+.5*Math.pow(c,4):mix(.5,-1,ss(0,1,-c)))*(1-cae));gl.uniform1f(u.sale,suelto?fijo.sale:.42*(1-cae)*ss(-.75,-.1,c)*(1-ss(.72,.995,c)));const f=c>=0?1:-1;
  const cara=lado=>{dib(arriba,2,lado);dib(abajo,2,lado);dib(caja,0,lado);dib(redonda,0,lado)};
  if(Math.abs(c)<.6)cara(-f);if(Math.abs(c)<.9995){dib(lados,3,1);dib(cuerpo,1,1);dib(pared,1,1);dib(tapa,4,1)}cara(f);
 }}
 /* textos: el de cada momento entra cuando el reloj ya está en su sitio */
 /* el dial sale de detrás de la caja: empieza tapado del todo y crece con el scroll, con su sombra */
 {const q=i===3?1:i===2?ss(.60,.90,t):0;if(draw.q!==q){draw.q=q;const w=dial.parentElement.style;w.setProperty('--sal',(.82+.18*q).toFixed(4));w.setProperty('--hon',ss(.05,1,q).toFixed(4))}}
 S.forEach((m,j)=>{let o=0,z=0;if(j===3){const vis=i===3||(i===2&&t>=.6);sec.classList.toggle('puesto',vis);sec.classList.toggle('llega',i===3||(i===2&&t>.9));return}
  if(j===i){o=t>0?1-ss(0,.16,t):1;z=t*-20}else if(j===i+1){o=ss(.8,.98,t);z=(1-t)*14}
  if(m._o!==o){m._o=o;m.e.style.opacity=o;m.e.style.visibility=o>.01?'visible':'hidden';m.e.style.pointerEvents=o>.6?'auto':'none';m.e.firstElementChild.style.transform=`translateY(${z}vh)`}});
 const ink=!dark;if(stage._k!==ink){stage._k=ink;stage.classList.toggle('ink',ink);document.getElementById('top').classList.toggle('ink',ink)}
 /* la cabecera se aclara solo en el tramo que cae sobre la correa */
 {const T=document.getElementById('top'),hy=(38-H/2)/H,X=W/2+x*H,m=810*s*H*Math.abs(Math.cos(yaw)),q=(y-hy-10/H)/(1508*s),e=q>=1?0:Math.sqrt(1-q*q)*1560*s*H*Math.abs(Math.cos(yaw)),v=i<3&&cae<.3&&q>0&&m>e+4?[X-m,X-e,X+e,X+m]:[-9,-9,-9,-9],c=v.map(n=>Math.round(n)).join();if(T._c!==c){T._c=c;v.forEach((n,k)=>T.style.setProperty('--c'+k,Math.round(n)+'px'))}}
 /* mando de la corona, encima de la corona dibujada */
 const ca=(i===0&&t>.7)||(i===1&&t<.08)||(i===2&&t<.05)||(i===1&&t>.96),es=i===2||(i===1&&t>.5)?-1:1;
 asa.style.visibility=ca?'visible':'hidden';/* las flechas quedan fuera de la corona, a la misma distancia arriba y abajo */
 {const e=es>0?{x:1711,y:40,h:452}:{x:1752,y:15,h:460},hx=e.x*es*Math.abs(Math.cos(yaw));asa.style.transform=`translate(${W/2+(x+hx*s)*H}px,${H/2+(y+e.y*s)*H}px)`;asa.style.setProperty('--d',Math.max(56,e.h*s*H+40)+'px')}
 const tt=txt(reloj);if(tt!==ultT){ultT=tt;hora.textContent=tt;asa.setAttribute('aria-valuetext',tt);asa.setAttribute('aria-valuenow',Math.round(reloj*60)%1440)}
 tine(i<3&&cae<.3,x,y,s,Math.cos(yaw));
 const act=i<3&&t>.55?i+1:i;if(ultH!==act){ultH=act;stage.classList.toggle('inicio',act===0);rail.forEach((a,j)=>j===act?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
 /* al volver hacia arriba, el dial regresa a la pieza que se va a levantar */
 if(i===2&&t>0&&cur!==ALBA)setHour(+ALBA.dataset.hour);
 if(i===2)hand.style.setProperty('--a',+ALBA.dataset.hour*15+'deg');
 else if(i===3){if(draw.i!==3)setHour(+ALBA.dataset.hour);if(p<S[3].p0+.3&&p<draw.p&&cur!==ALBA&&!drag&&!draw.v){draw.v=1;turn(ALBA);setTimeout(()=>draw.v=0,1500)}}
 draw.i=i;draw.p=p;draw.e={x,y,s,yaw,i,t,cae};
 return listo>=4||(frenteOk&&i===0)}

/* ---------- manos ---------- */
const loc=e=>{const r=stage.getBoundingClientRect();return[(e.clientX-r.left-W/2)/H,(e.clientY-r.top-H/2)/H]};
stage.addEventListener('pointermove',e=>{const q=loc(e),d=draw.e;if(!d)return;if(e.pointerType==='mouse'||agarra){hayRaton=true;let a=(q[0]-d.x)/(d.s*1500),b=(q[1]-d.y)/(d.s*1500);const m=Math.hypot(a,b);if(m>1){a/=m;b/=m}tl=[a,b]}
 if(e.pointerType==='mouse')tp=[clamp((q[0]-d.x)*1.2,-1,1),clamp((q[1]-d.y)*1.4,-1,1)]});
/* girar el reloj con la mano: solo en horizontal, así el gesto vertical sigue siendo el del scroll */
stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button,[role=slider],.dial-w'))return;const d=draw.e;if(!d||d.i===3||(d.i===2&&d.t>.05))return;const q=loc(e);if(Math.hypot(q[0]-d.x,q[1]-d.y)>1900*d.s)return;agarra={q:'giro',x:e.clientX,y0:yawU,id:e.pointerId};stage.setPointerCapture(e.pointerId);stage.classList.add('toma');if(e.pointerType==='mouse')e.preventDefault()});
stage.addEventListener('pointermove',e=>{if(agarra?.q==='giro'){const w=agarra.y0-(e.clientX-agarra.x)/H*2.6;yawU=1.35*Math.tanh(w/1.35);yawV=0}});
for(const n of['pointerup','pointercancel'])stage.addEventListener(n,()=>{if(agarra?.q==='giro'){agarra=null;stage.classList.remove('toma')}});
const late=()=>{document.getElementById('wind-h').textContent=window.T('Ya late.');wt.textContent=window.T('El segundero acaba de arrancar al otro lado. Siga bajando y véalo.')};
const cuerdaOn=v=>{if(v===cuerda)return;cuerda=v;wind.classList.toggle('on',v);if(!v&&anda)late()};
asa.addEventListener('pointerdown',e=>{asa.setPointerCapture(e.pointerId);agarra={q:'corona',y:e.clientY,t:e.timeStamp};vel=0;e.preventDefault();e.stopPropagation()});
asa.addEventListener('pointermove',e=>{if(agarra?.q!=='corona')return;const dy=e.clientY-agarra.y,R=226*draw.e.s*H,a=-dy/R;agarra.y=e.clientY;if(draw.e.i===2||draw.e.yaw>1.6){rueda+=a*.22;cor=(cor+a)%1e3;if(Math.abs(dy)>0){pot=Math.min(1,pot+Math.abs(dy)/520);if(pot>.2&&!anda){anda=true;late()}}return}
 cor=(cor-a)%1e3;const h=a*.42;reloj+=h;const dt=Math.max(8,e.timeStamp-agarra.t);agarra.t=e.timeStamp;vel=clamp(mix(vel,h*16.7/dt,.5),-.12,.12)});
for(const n of['pointerup','pointercancel'])asa.addEventListener(n,e=>{if(agarra?.q==='corona'){if(e.timeStamp-agarra.t>90)vel=0;agarra=null}});
asa.addEventListener('keydown',e=>{const v={ArrowUp:1/12,ArrowRight:1/12,ArrowDown:-1/12,ArrowLeft:-1/12,PageUp:1,PageDown:-1}[e.key];if(!v)return;e.preventDefault();if(draw.e.i===2){pot=Math.min(1,pot+.12);rueda+=.14;if(pot>.2&&!anda){anda=true;late()}return}reloj+=v;cor+=-v*2.4});
wind.addEventListener('pointerdown',e=>{wind.setPointerCapture(e.pointerId);cuerdaOn(true)});for(const n of['pointerup','pointercancel','lostpointercapture'])wind.addEventListener(n,()=>cuerdaOn(false));wind.addEventListener('contextmenu',e=>e.preventDefault());
wind.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();cuerdaOn(true)}});wind.addEventListener('keyup',()=>cuerdaOn(false));wind.addEventListener('blur',()=>cuerdaOn(false));
/* clic sin puntero (lectores de pantalla): da la cuerda completa */
wind.addEventListener('click',e=>{if(e.detail===0&&!cuerda){cuerdaOn(true);setTimeout(()=>cuerdaOn(false),2600)}});

const go=i=>scrollTo({top:film.offsetTop+(S[i].p0+(i?Math.min(.2,S[i].h*.4):0))*H,behavior:'auto'});
const rail=[...document.querySelectorAll('#rail a')];rail.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();go(i)}));
el.forEach((e,i)=>e.addEventListener('focusin',()=>{const v=i===3?sec.classList.contains('llega'):+e.style.opacity>=.6;if(!v&&e.matches(':has(:focus-visible)'))go(i)}));

/* ---------- arranque ---------- */
let dead=false,vis=true,last=0;const loop=now=>{if(!vis||dead)return;requestAnimationFrame(loop);const dt=Math.min(60,now-last);last=now;
/* si el equipo no llega, baja un poco la resolución del lienzo */
if(listo>=4&&dt<60){lento=lento*.96+dt*.04;nf++;/* si el equipo va cargado baja un punto la nitidez, nunca de .6, y la recupera en cuanto puede */if(!clava){if(nf>70&&lento>25&&fino>.7){fino-=.2;nf=0;lento=16;baja_++;size()}else if(nf>240*baja_&&lento<18&&fino<.95){fino+=.2;nf=0;size()}}}
if(draw(now,dt)&&!film.classList.contains('ready'))film.classList.add('ready')};
function stop(){dead=true;film.classList.remove('live','ready');film.style.height='';el.forEach(x=>x.removeAttribute('style'));sec.classList.remove('puesto','llega');stage.classList.remove('ink');document.getElementById('top').classList.remove('ink');piezasB.forEach(limpia);quieto()}
if(!vivo)stop();else{
film.classList.add('live');film.style.height=`calc(${(TOTAL+1.5)*100}svh)`;size();
const g=MT>=4096&&Math.min(W,H)*(devicePixelRatio||1)>1100?'':'-m',c=(n,u)=>tex(`${document.documentElement.dataset.raiz||''}img/reloj/${n}.webp`,u).then(()=>listo++);
/* primero la imagen de portada, entera; las texturas empiezan después para no quitarle sitio */
const cartel=film.querySelector('.portada'),puesta=cartel.decode().then(()=>cartel.classList.add('ya')).catch(()=>{});
Promise.race([puesta,new Promise(r=>setTimeout(r,2500))]).then(()=>Promise.all([Promise.all([c('frente'+g,0),c('agujas',2),c('altura',3)]).then(()=>{frenteOk=true}),c('reverso'+g,1)])).catch(stop);
new IntersectionObserver(([e])=>{const v=e.isIntersecting;if(v&&!vis){vis=true;last=performance.now();requestAnimationFrame(loop)}vis=v}).observe(film);
requestAnimationFrame(loop);let rz;addEventListener('resize',()=>{if(stage.clientWidth===W&&Math.abs(stage.clientHeight-H)<2)return;clearTimeout(rz);rz=setTimeout(size,80)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()});
window.nore={S,TOTAL,go,e:()=>draw.e,pon:o=>{if('fino'in o){fino=o.fino;clava=true;size()}if('fijo'in o)fijo=o.fijo;if('reloj'in o)reloj=o.reloj;if('pot'in o){pot=o.pot;anda=pot>.2}if('L'in o){hayRaton=true;tl=o.L;lz=[...o.L]}if('giro'in o){yawU=o.giro;yawV=0}},est:()=>({reloj,pot,cor,rueda,yawU,seg})};
}}
}
