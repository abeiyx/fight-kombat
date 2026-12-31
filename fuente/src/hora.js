/* ================= Las horas: amanecer, día, atardecer y noche =================
   Cada escenario tiene su luz de serie; con una hora puesta, esa luz se recalcula: dónde está el sol, qué color dan sol y sombra, el cielo y la niebla. */
import*as T from'three';
const H=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]},mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),lu=c=>c[0]*.3+c[1]*.59+c[2]*.11,cl=(v,a,b)=>v<a?a:v>b?b:v;
export const HORAS=[[null,'La del lugar'],['cambia','Va cambiando'],['alba','Amanecer'],['dia','Día'],['tarde','Atardecer'],['noche','Noche']];
/* lugares sin cielo de verdad, o que son de otro mundo: su luz no se toca */
const FIJA=new Set(['ring','dojang','jaula','planeta','averno','empireo','fantasma','z_cuna','z_tuneles','z_alba','z_penumbra']);
export const conHora=S=>!FIJA.has(S.id)&&!S.fijaH&&!/^(nerva|n_)/.test(S.id);
/* horas clave. h: hora · az, el: dónde está el sol · a b c: cielo de arriba al horizonte · cl cs: nubes · sc: sol · mm: cuánto manda sobre los colores propios */
const K=[
 {h:0,az:-.6,el:.95,a:'#040922',b:'#0e1c4c',c:'#24336e',cl:'#313d74',cs:'#10163c',sc:'#e6eeff',sh:[.24,.28,.58],hi:[.45,.56,.90],e:-.075,y:.27,fog:'#15204c',st:1,no:1,ssz:.042,mm:.92},
 {h:5,az:-.9,el:.70,a:'#081034',b:'#20306e',c:'#5a5a9c',cl:'#4a4a86',cs:'#1a1f4c',sc:'#e6eeff',sh:[.28,.31,.60],hi:[.50,.58,.88],e:-.09,y:.22,fog:'#2a3468',st:.8,no:1,ssz:.042,mm:.90},
 {h:6.4,az:1.12,el:.22,a:'#5488cc',b:'#dcaec6',c:'#ffd2a4',cl:'#ffd8cc',cs:'#a880b4',sc:'#fff0c4',sh:[.56,.50,.78],hi:[1.18,.97,.82],e:.115,y:.075,fog:'#f2cabc',st:.12,no:.45,ssz:.060,mm:.86},
 {h:8.2,az:.95,el:.50,a:'#3a86dc',b:'#8cc4f0',c:'#ffe8cc',cl:'#fffaf2',cs:'#c8cce8',sc:'#fff6d8',sh:[.58,.55,.80],hi:[1.14,1.05,.94],e:.13,y:.34,fog:'#d8e0ea',st:0,no:0,ssz:.055,mm:.62},
 {h:12.5,az:.45,el:.92,a:'#1f74dc',b:'#58b0f2',c:'#cfeef8',cl:'#ffffff',cs:'#b4cdea',sc:'#fffbe4',sh:[.56,.56,.80],hi:[1.11,1.08,1.0],e:.06,y:.62,fog:'#c4dff0',st:0,no:0,ssz:.045,mm:.55},
 {h:17.4,az:-.55,el:.62,a:'#2f78d4',b:'#8cb8ea',c:'#ffe6c0',cl:'#fff6e6',cs:'#c4c0dc',sc:'#fff2c8',sh:[.58,.52,.78],hi:[1.16,1.04,.90],e:-.14,y:.36,fog:'#dcd8dc',st:0,no:0,ssz:.055,mm:.62},
 {h:19.6,az:-1.05,el:.24,a:'#40489e',b:'#ee7a6a',c:'#ffb85a',cl:'#ffc494',cs:'#9a4a84',sc:'#ffe49a',sh:[.60,.46,.68],hi:[1.26,.88,.62],e:-.105,y:.085,fog:'#f2a478',st:.10,no:.62,ssz:.066,mm:.88},
 {h:21,az:-1.0,el:.34,a:'#0e1444',b:'#3a2f7e',c:'#a85a8c',cl:'#6a4a8e',cs:'#221f56',sc:'#f2dcff',sh:[.32,.29,.62],hi:[.62,.58,.88],e:-.06,y:.16,fog:'#4a3a78',st:.7,no:1,ssz:.05,mm:.92},
 {h:24,az:-.6,el:.95,a:'#040922',b:'#0e1c4c',c:'#24336e',cl:'#313d74',cs:'#10163c',sc:'#e6eeff',sh:[.24,.28,.58],hi:[.45,.56,.90],e:-.075,y:.27,fog:'#15204c',st:1,no:1,ssz:.042,mm:.92}];
export const HR={alba:6.5,dia:12.5,tarde:19.6,noche:23.6};
const DIA_={a:'#2f7edc',b:'#7cbcf0',c:'#dff0f6'};
/* luz completa de un escenario a una hora; h null = la suya */
export function luzDe(S,h){const s=S.sky,o={L:S.L,sh:S.sh,hi:S.hi,fog:H(S.fog),fd:S.fd,sky:{sun:s.sun,cov:s.cov,st:s.st||0,ssz:s.ssz,mo:s.mo||0}},pro=s.st>0||lu(H(s.a))<.18&&lu(H(s.b))<.3;for(const k of['a','b','c','cl','cs','sc'])o.sky[k]=H(s[k]);o.no=s.st>0?1:0;o.nt=1;if(h==null||!conHora(S))return o;
 h=((h%24)+24)%24;let i=0;while(i<K.length-2&&K[i+1].h<=h)i++;const A=K[i],B=K[i+1],t=cl((h-A.h)/(B.h-A.h),0,1),k=t*t*(3-2*t),m=n=>A[n]+(B[n]-A[n])*k,c=n=>mx(H(A[n]),H(B[n]),k);/* lo propio del lugar: si es de noche de serie, para el día vale un azul corriente */
 const mm=m('mm'),P={a:pro?H(DIA_.a):H(s.a),b:pro?H(DIA_.b):H(s.b),c:pro?H(DIA_.c):H(s.c),cl:pro?[1,1,1]:H(s.cl),cs:pro?[.72,.80,.92]:H(s.cs),sc:pro?[1,.98,.88]:H(s.sc)};for(const n in P)o.sky[n]=mx(P[n],c(n),mm);
 o.sky.st=m('st');o.sky.ssz=m('ssz');o.no=m('no');o.nt=o.no;const fp=pro?[.77,.87,.94]:H(S.fog);o.fog=mx(fp,c('fog'),Math.min(1,mm+.06));/* el tono de la luz conserva algo del lugar */const nh=pro?[1.1,1.08,1]:S.hi,ns=pro?[.56,.56,.8]:S.sh,v=n=>A[n].map((q,j)=>q+(B[n][j]-q)*k);o.hi=mx(nh,v('hi'),Math.min(1,mm+.08));o.sh=mx(ns,v('sh'),Math.min(1,mm+.08));
 /* sol o luna: de noche la luna sale por el otro lado, y en los cambios la luz pasa suave de uno a otra */const az=m('az'),el=m('el'),L=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)*.8).normalize();o.L=[L.x,L.y,L.z];o.sky.sun=[(1-m('e')+1)%1,m('y')];o.fd=S.fd*(1+.25*o.no);return o}
export const horaDe=(o,r=Math.random)=>{const L=['alba','dia','tarde','noche'];return o==='cambia'?L[r()*4|0]:o||null};
/* nombre del momento, para el marcador */
export const momento=h=>h<5.4?'noche':h<7.6?'amanecer':h<12?'mañana':h<18?'tarde':h<20.6?'atardecer':'noche';
