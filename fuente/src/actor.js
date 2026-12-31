/* ================= Personajes de la aventura: moverse, trepar, pelear ================= */
import*as T from'three';import{Body,REST,B}from'./rig.js';import{P as PO,STANCE}from'./poses.js';import{MV,ST}from'./fighter.js';import{LARGO,DOSM}from'./piezas.js';import{rgb,TL}from'./fx.js';import{S}from'./audio.js';import{APARTE}from'./det.js';import{DM}from'./gfx.js';import{DEFS}from'./defs.js';
const V=T.Vector3,PI=Math.PI,R=Math.random;export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},wr=d=>((d+PI)%(2*PI)+2*PI)%(2*PI)-PI;
const KS=['hp','hr','sp','hd','lh','rh','le','re','lm','rm','ld','rd','lf','rf','lk','rk'],v0=new V,v1=new V,v2=new V,q0=new T.Quaternion,q1=new T.Quaternion,eu=new T.Euler,UP=new V(0,1,0);
const LB={lh:B.hL,rh:B.hR,le:B.fL,rf:B.oR,lf:B.oL,hd:B.head,rk:B.sR};
/* ---- ciclo de andar y correr: k = 0 quieto, 1 andando, 2 corriendo, 3 a tope ---- */
const anda=(ph,k,ar)=>{const a=ph*2*PI,s=Math.sin(a),c=Math.cos(a),r=ss(1.05,2,k),t=ss(2,3,k),w=Math.min(1,k),st=mix(.25,.44,r)+.08*t;const P={hp:[c*.014*(1-r),.918-.045*r+Math.abs(c)*(.014+.050*r)-.02*t,.01+.05*r],hr:[s*(7+7*r),3+11*r+7*t,c*2.5],sp:[-s*(11+13*r),2+9*r+5*t,-c*2],hd:[s*4,-3-13*r-8*t,0]};
 const pie=(q,sd)=>{const f=Math.sin(q),u=Math.max(0,Math.cos(q)),b=f<0?-f:0;const y=.085+u*(.055+.13*r)+u*b*(.05+.34*r)+Math.max(0,b-.55)*.10*r;return[sd*(.105-.03*r),y,(f*st-.02)*w,(u*b*74*r+(f>.4&&u<.6?-16*f:0)+(f<-.35?-f*30:0))*w,sd*(7-5*r)]};P.lf=pie(a,1);P.rf=pie(a+PI,-1);P.lk=[.10,.1,1];P.rk=[-.10,.1,1];
 if(ar){/* con arma en la mano, el brazo derecho se mueve menos */}const br=(q,sd,m=1)=>{const f=Math.sin(q)*m;return[sd*(.265-.05*r*Math.max(0,f)),mix(.90+.02*Math.abs(f),1.09+.13*f,r),mix(.05+f*.20,.12+f*.33,r)*1]};P.lh=br(a+PI,1);P.rh=br(a,-1,ar?.6:1);P.le=[.55,-.35,-1];P.re=[-.55,-.35,-1];P.lm=[-1,0,.15];P.rm=[1,0,.15];P.h=[0,0];return P};
const PZ={quieto:{hp:[.01,.925,0],hr:[4,2,0],sp:[-3,-1,0],hd:[0,-2,0],lh:[.275,.90,.07],rh:[-.275,.90,.08],le:[.5,-.3,-1],re:[-.5,-.3,-1],lf:[.12,.085,.04,0,10],rf:[-.13,.085,-.04,0,-14],h:[1,1]},
 sube:{hp:[0,.97,.02],hr:[0,-4,0],sp:[0,6,0],hd:[0,-10,0],lh:[.36,1.52,.26],rh:[-.34,1.30,.20],lf:[.10,.58,.26,16,0],rf:[-.12,.20,-.16,46,0],lk:[.1,.3,1],h:[0,0]},
 cae:{hp:[0,.95,0],hr:[0,8,0],sp:[0,4,0],hd:[0,10,0],lh:[.56,1.42,.04],rh:[-.54,1.50,.04],le:[.7,-.6,-.4],re:[-.7,-.6,-.4],lf:[.14,.26,.18,-6,0],rf:[-.13,.40,-.08,34,0],h:[1,1]},
 pisa:{hp:[0,.62,0],hr:[0,22,0],sp:[0,24,0],hd:[0,-18,0],lh:[.36,.62,.16],rh:[-.34,.60,.18],lf:[.16,.085,.12,0,8],rf:[-.17,.085,-.10,0,-14],h:[1,1]},
 cuelga:{hp:[0,.90,-.03],hr:[0,-3,0],sp:[0,-2,0],hd:[0,-22,0],lh:[.21,2.02,.27],rh:[-.21,2.02,.27],le:[1,-.5,-.1],re:[-1,-.5,-.1],lm:[0,-.3,1],rm:[0,-.3,1],ld:[0,1,.1],rd:[0,1,.1],lf:[.10,.12,.10,36,0],rf:[-.11,.24,.12,30,0],lk:[.2,0,1],rk:[-.2,0,1],h:[2,2]},
 trepa:{hp:[0,.84,.06],hr:[0,34,0],sp:[0,26,0],hd:[0,-22,0],lh:[.30,.98,.34],rh:[-.30,.98,.34],le:[1,.5,-.5],re:[-1,.5,-.5],lm:[0,-1,0],rm:[0,-1,0],lf:[.10,.12,-.10,40,0],rf:[-.14,.60,.24,0,0],rk:[-.4,.3,1],h:[1,1]},
 rueda:{hp:[0,.50,0],hr:[0,30,0],sp:[0,56,0],hd:[0,42,0],lh:[.17,.56,.32],rh:[-.17,.54,.32],le:[1,.1,0],re:[-1,.1,0],lf:[.12,.20,.14,20,0],rf:[-.12,.17,.08,24,0],lk:[.2,.6,1],rk:[-.2,.6,1],h:[0,0]},
 bebe:{hp:[0,.93,0],sp:[0,-10,0],hd:[0,-22,0],rh:[-.05,1.62,.18],lh:[.27,.90,.07],re:[-1,.1,.3],h:[1,2]},
 coge:{hp:[0,.60,.05],hr:[0,46,0],sp:[0,36,0],hd:[0,-6,0],lh:[.16,.26,.44],rh:[-.14,.20,.46],lf:[.16,.085,.18,0,6],rf:[-.16,.10,-.18,24,-10],h:[1,1]},
 habla:{hp:[0,.925,0],hr:[4,1,0],sp:[-4,0,0],hd:[2,-3,2],lh:[.24,1.14,.30],rh:[-.275,.92,.08],le:[.8,-.5,-.5],re:[-.5,-.3,-1],lm:[-.3,1,.2],ld:[0,.2,1],h:[1,1]},
 pide:{hp:[0,.925,0],hr:[0,4,0],sp:[0,4,0],hd:[-2,-4,-3],lh:[.24,1.10,.34],rh:[-.24,1.10,.34],le:[.8,-.5,-.5],re:[-.8,-.5,-.5],lm:[-.2,1,.2],rm:[.2,1,.2],ld:[0,.2,1],rd:[0,.2,1],h:[1,1]},
 llama:{hp:[0,.93,0],hr:[0,-3,0],sp:[4,-4,3],hd:[0,-8,0],lh:[.36,1.86,.10],rh:[-.26,.92,.08],le:[1,0,-.2],lm:[0,0,1],h:[1,1]},
 miedo:{hp:[0,.84,-.06],hr:[0,14,0],sp:[0,14,0],hd:[0,8,0],lh:[.13,1.42,.26],rh:[-.13,1.42,.26],le:[.9,-.7,.1],re:[-.9,-.7,.1],lm:[-.2,0,1],rm:[.2,0,1],lf:[.10,.085,.02,0,0],rf:[-.11,.085,-.06,0,-6],h:[1,1]},
 sienta:{hp:[0,.46,-.06],hr:[0,-6,0],sp:[0,10,0],hd:[0,-2,0],lh:[.17,.62,.30],rh:[-.17,.62,.30],lf:[.13,.085,.36,0,8],rf:[-.13,.085,.34,0,-8],lk:[.1,.4,1],rk:[-.1,.4,1],h:[1,1]},
 ko:{nl:1,hp:[0,.13,0],hr:[0,-86,0],sp:[0,-3,0],hd:[20,-80,0],lh:[.48,.10,-.30],rh:[-.52,.09,-.12],le:[1,.4,0],re:[-1,.4,0],lm:[0,-1,0],rm:[0,-1,0],lf:[.16,.12,.80,-60,20],rf:[-.18,.12,.76,-60,-26],lk:[.2,1,.2],rk:[-.2,1,.2],h:[1,1]}};
export{PZ};
/* un niño: menos alto, cabeza grande y piernas cortas */
export const EDADES={5:{h:.63,cab:172,leg:.84,fis:{hom:76,bra:84,ant:88,cue:74,pec:80,esp:84,bar:104,cin:104,cad:92,glu:86,mus:86,gem:88,man:104,mm:60}},10:{h:.79,cab:136,leg:.97,fis:{hom:84,bra:80,ant:86,cue:80,pec:82,esp:86,bar:88,cin:92,cad:90,glu:86,mus:82,gem:86,man:102,mm:72}},15:{h:.92,cab:110,leg:1.07,fis:{hom:94,bra:86,ant:90,cue:88,pec:90,esp:92,cin:90,mus:88,gem:90,mm:88}},18:{h:1,cab:100,leg:1.10,fis:{}}};
export const aEdad=(d,e)=>{const E=EDADES[e];if(!E||e>=18)return d;const f={...(d.lk&&d.lk.fis||{})};for(const k in E.fis)f[k]=Math.round((f[k]??100)*E.fis[k]/100);f.cab=Math.round((f.cab??100)*E.cab/100);return{...d,h:(d.h||1)*E.h,leg:E.leg,lk:{...d.lk,fis:f,abd:'no',...(e<13?{beard:'no',oj:d.lk&&d.lk.oj||'gra'}:{})}}};
let UID=1;
export class Actor{
 constructor(A,def,o={}){this.A=A;this.id=o.id||def.id||'a'+UID;this.u=UID++;this.def=def;this.o=o;this.b=APARTE(()=>new Body(def));const b=this.b;b.root.matrixAutoUpdate=false;A.sc.add(b.root);this.h=(def.h||1)*(o.esc||1);this.nom=o.nom||def.name;this.p=new V(...(o.p||[0,0,0]));this.v=new V;this.a=o.a||0;this.pp=this.p.clone();this.cur={};for(const k of KS)this.cur[k]=[...(PZ.quieto[k]||REST[k])];this.ph=R();this.st='libre';this.t=0;this.k=0;this.rx=0;this.vis=1;this.ex='calm';this.blk=R()*2;this.sue=1;this.vy=0;this.inv=0;this.mx=this.hp=o.hp||100;this.dm=o.dm||10;this.vel=o.vel||4.6;this.S=ST[def.mon?def.id:def.base||def.model||def.id]||ST.esteban;this.arm=b.arma?def.lk&&def.lk.arm:null;this.lvl=0;this.au=0;this.col=rgb(def.lk&&def.lk.aura||def.ki||'#3f9bff');this.fl=0;this.n=0;this.poi=0;this.guarda=0;this.pose_=null;
  if(o.som&&A.gfx){this.sm=b.meshes.filter((m,i)=>i%2===0).map(m=>{const s=new T.SkinnedMesh(m.geometry,DM);s.bindMode='detached';s.bind(b.sk,new T.Matrix4());s.frustumCulled=false;s.matrixAutoUpdate=false;s.src=m;A.gfx.shS.add(s);return s})}else this.sm=[];
  this.sh=new T.Mesh(A.shG,A.shM);this.sh.matrixAutoUpdate=false;this.sh.renderOrder=1;A.sc.add(this.sh);b.setHands(1,1)}
 get lib(){return this.st==='libre'}get viv(){return this.hp>0}
 set(st){this.st=st;this.t=0}
 fwd(o=v0){return o.set(Math.sin(this.a),0,Math.cos(this.a))}
 bone(i,o=new V){return o.copy(this.b.p[i]).applyMatrix4(this.b.root.matrix)}
 mid(o=new V){return o.set(this.p.x,this.p.y+1.02*this.h,this.p.z)}
 dist(q){return Math.hypot(q.p.x-this.p.x,q.p.z-this.p.z)}
 hacia(q){return Math.atan2(q.x-this.p.x,q.z-this.p.z)}
 gira(a,k,dt){this.a=wr(this.a+wr(a-this.a)*(1-Math.exp(-k*dt)))}
 /* ---- física: suelo, saltos y paredes ---- */
 fisica(dt){const s=this.A.sol,p=this.p,h=this.h,r=.30*Math.min(1,.5+.5*h);if(s.o.mon&&this.sue){/* cuestas: lo muy empinado no se sube andando, se resbala de lado */const a=s.o.alt,y=a(p.x,p.z);if(y>p.y-.30){const e=.35,gx=(a(p.x+e,p.z)-a(p.x-e,p.z))/(2*e),gz=(a(p.x,p.z+e)-a(p.x,p.z-e))/(2*e),g=Math.hypot(gx,gz);if(g>1.05){const ux=gx/g,uz=gz/g,mx=p.x-this.pp.x,mz=p.z-this.pp.z,k=mx*ux+mz*uz;if(k>0){p.x-=ux*k;p.z-=uz*k}const q=Math.min(3.2,(g-1.05)*4)*dt;p.x-=ux*q;p.z-=uz*q}}}const ag=s.o.agua?s.o.agua(p.x,p.z):null;this.moj=ag!=null&&p.y<ag-.05?ag:null;if(this.moj!=null&&this.sue){const k=Math.exp(-3.2*dt*Math.min(1,(ag-p.y)*2.2));this.v.x*=k;this.v.z*=k;const l=Math.hypot(this.v.x,this.v.z);if(l>1&&(this.sal_=(this.sal_||0)-dt*l)<0){this.sal_=1.15;this.A.salpica&&this.A.salpica(this,ag,l)}}
  if(this.sue){const f=s.suelo(p.x,p.z,p.y+.5);if(f<p.y-.42){this.sue=0;this.vy=0;this.y0=p.y}else p.y+=(f-p.y)*(1-Math.exp(-22*dt))}
  if(!this.sue){this.vy-=17.5*dt;const y1=p.y+this.vy*dt;if(this.vy>0){const te=s.techo(p.x,p.z,p.y+h*1.5);if(y1+h*1.75>te){this.vy=0}}const f=s.suelo(p.x,p.z,p.y+.30);if(this.vy<=0&&y1<=f){p.y=f;this.sue=1;const c=(this.y0??f)-f;this.cai=c;if(this.alPisar)this.alPisar(c);else if(this.st==='aire')this.set('libre')}else p.y=y1;if(p.y>(this.y0??-9))this.y0=p.y}
  this.pared=s.empuja(p,r,h*1.7,this.sue?.46:.12)}
 salta(v=6.7){this.sue=0;this.vy=v*Math.sqrt(.45+.55*this.h);this.y0=this.p.y;this.set('aire');S.sw(1.2)}
 /* busca dónde agarrarse delante */
 agarra(fx,fz){const h=this.h,b=this.A.sol.borde(this.p,fx,fz,this.p.y+h*1.12,this.p.y+h*2.28);if(!b)return false;this.bo=b;this.set('cuelga');this.sue=0;this.vy=0;this.v.set(0,0,0);this.a=Math.atan2(-b.nx,-b.nz);this.cl0=this.p.clone();this.cl1=new V(b.x+b.nx*.29*h,b.y-2.0*h,b.z+b.nz*.29*h);if(b.ny!=null)void 0;S.sw(.7);return true}
 cabe(b){const s=this.A.sol,x=b.x-b.nx*.42,z=b.z-b.nz*.42,y=s.suelo(x,z,b.y+.5);if(y<b.y-.35)return null;if(s.dentro(x,y+this.h*.9,z,.05)||s.dentro(x,y+this.h*1.5,z,.05))return null;return[x,y,z]}
 sube(b,rap=1){const q=this.cabe(b);if(!q)return false;this.c0=this.p.clone();this.c1=new V(...q);this.crap=rap;this.set('trepa');this.v.set(0,0,0);this.vy=0;this.sue=0;this.a=Math.atan2(-b.nx,-b.nz);S.sw(1);return true}
 /* sale por arriba de una escalera aunque el alero sobresalga */
 corona(e){const s=this.A.sol,fx=Math.sin(this.a),fz=Math.cos(this.a);for(const d of[.75,1.1,.5]){const x=this.p.x+fx*d,z=this.p.z+fz*d,y=s.suelo(x,z,e.y1+1.7);if(y<e.y1-.5||s.dentro(x,y+this.h*.9,z,.05))continue;this.c0=this.p.clone();this.cm=new V(this.p.x-fx*.75,0,this.p.z-fz*.75);this.c1=new V(x,y,z);this.crap=.8;this.set('trepa');this.v.set(0,0,0);S.sw(1);return true}return false}
 /* ---- golpes ---- */
 ataca(k,o={}){const L=k==='K'?this.S.K:this.S.P,n=this.n%L.length,m=MV[L[Math.min(n,L.length-1)]]||MV.j;this.mv=m;this.mk=k;this.ao=o;this.set('atk');this.hi=0;this.tr=null;this.wu=(o.wu||m.s/60)*(k==='K'?1.5:1);this.re=m.r/60*(k==='K'?1.25:.9);this.im=0;this.n++;this.nt=.75;return m}
 paso_atk(dt){const m=this.mv,w=this.wu,o=this.ao;if(this.t<w){this.P(PO[m.a],22);if(o.dir!=null)this.gira(o.dir,9,dt)}else{if(!this.im){this.im=1;m.w||this.mk==='K'?S.swh():S.sw(this.S.sp||1);this.tr={b:LB[m.l],c:this.lvl||this.mk==='K'?this.col:[1,1,1],w:m.w?.12:.08};const f=this.fwd();const k=o.av??(this.mk==='K'?3.4:2.5);this.v.x=f.x*k;this.v.z=f.z*k;if(R()<.5)S.yell(this.def,.4,'a',this.mk==='K'?.55:.3)}this.P(PO[m.b],34);if(!this.hi&&this.t>w+.045){this.hi=1;this.A.golpea(this,m,this.mk,o)}if(this.t>w+.16)this.tr=null;if(this.t>w+this.re){this.set('libre');this.fin&&this.fin()}}}
 esquiva(a){this.set('rueda');this.a=a;this.inv=.42;this.v.set(Math.sin(a)*8.2,0,Math.cos(a)*8.2).multiplyScalar(.55+.45*this.h);S.dash?S.sw(.6):0}
 /* golpe recibido: k = reacción */
 recibe(dir,k,fu=1){if(k==='blow'||k==='launch'||k==='slam'){this.set('vuela');this.sue=0;this.p.y+=.05;this.y0=this.p.y;this.vy=k==='launch'?6.4:3.6;this.v.set(dir.x*6.5*fu,0,dir.z*6.5*fu);this.a=Math.atan2(-dir.x,-dir.z)}else{this.set('dolor');this.dl=k==='l'?.26:.38;this.hh=k==='gut'?'hb':R()<.5?'hh':'hh2';this.v.set(dir.x*3.4*fu,0,dir.z*3.4*fu)}this.tr=null;this.ex='hurt'}
 muere(dir){this.set('muere');this.hp=0;this.sue=0;this.p.y+=.05;this.vy=3.4;this.y0=this.p.y;this.v.set(dir.x*4.6,0,dir.z*4.6);this.a=Math.atan2(-dir.x,-dir.z);this.ex='hurt';this.tr=null}
 /* objetivo de postura */
 P(P,k=12){this.pose_=P;this.pk=k}
 /* paso común: devuelve true si puede decidir qué hacer */
 paso(dt){this.t+=dt;this.pp.copy(this.p);if(this.inv>0)this.inv-=dt;if(this.nt>0){this.nt-=dt;if(this.nt<=0)this.n=0}const s=this.st;this.rx=0;
  if(s==='atk')this.paso_atk(dt);
  else if(s==='rueda'){const T_=.52,u=this.t/T_;this.P(PZ.rueda,24);this.rx=ss(0,1,cl(u))*2*PI;this.v.multiplyScalar(Math.exp(-2.4*dt));if(u>=1){this.set('libre')}}
  else if(s==='dolor'){this.P(PO[this.hh],26);if(this.t>this.dl){this.set('libre');this.ex='calm'}}
  else if(s==='vuela'||s==='muere'){this.P(this.sue?PZ.ko:PO.bl,this.sue?12:16);if(this.sue){this.v.multiplyScalar(Math.exp(-7*dt));if(!this.gol){this.gol=1;S.bnc();this.A.fx.dust(this.p,6,.8*this.h)}if(s==='vuela'&&this.t>1.25){this.gol=0;this.set('levanta')}}else this.gol=0}
  else if(s==='levanta'){this.P(this.t<.3?PO.gt:PZ.pisa,10);if(this.t>.55){this.set('libre');this.ex='calm';this.inv=.35}}
  else if(s==='trepa'){const u=cl(this.t/(.50/this.crap)),a=ss(0,.62,u),b=ss(.45,1,u);if(this.cm){/* rodea el alero por fuera */const q=ss(0,.35,u);this.p.set(mix(mix(this.c0.x,this.cm.x,q),this.c1.x,b),mix(this.c0.y,this.c1.y,ss(.1,.7,u)),mix(mix(this.c0.z,this.cm.z,q),this.c1.z,b))}else this.p.set(mix(this.c0.x,this.c1.x,b),mix(this.c0.y,this.c1.y,a),mix(this.c0.z,this.c1.z,b));this.P(u<.62?PZ.trepa:PZ.pisa,18);if(u>=1){this.cm=null;this.sue=1;this.p.copy(this.c1);this.set('libre')}return false}
  else if(s==='cuelga'){const u=cl(this.t/.14);this.p.lerpVectors(this.cl0,this.cl1,u);const m=this.lat||0,c=PZ.cuelga;this.P(m?{...c,lh:[.21+.07*Math.sin(this.t*9),2.02,.27],rh:[-.21+.07*Math.sin(this.t*9+PI),2.02,.27],hp:[.03*Math.sin(this.t*9),.90,-.03]}:c,18);return true}
  else if(s==='esca'){this.P({...PZ.cuelga,...this.escP()},16);return true}
  if(!/cuelga|esca|trepa/.test(this.st)){this.p.x+=this.v.x*dt;this.p.z+=this.v.z*dt;if(s!=='libre'&&s!=='aire'&&s!=='rueda'&&s!=='vuela'&&s!=='muere')this.v.multiplyScalar(Math.exp(-9*dt));this.fisica(dt)}
  return this.st==='libre'||this.st==='aire'}
 escP(){const q=this.p.y*2.6/this.h,s=Math.sin(q*PI),c=Math.cos(q*PI);return{lh:[.17,1.62+.22*s,.24],rh:[-.17,1.62-.22*s,.24],lf:[.12,.42-.20*s,.20,10,0],rf:[-.12,.42+.20*s,.20,10,0],lk:[.4,.1,1],rk:[-.4,.1,1],hd:[0,-16,0]}}
 /* andar: vx, vz deseadas */
 mueve(vx,vz,dt,ac=11){const k=this.sue?ac:3.2;this.v.x+=(vx-this.v.x)*(1-Math.exp(-k*dt));this.v.z+=(vz-this.v.z)*(1-Math.exp(-k*dt))}
 /* postura según velocidad */
 marcha(dt,base=PZ.quieto){const h=this.h,v=Math.hypot(this.v.x,this.v.z)/Math.sqrt(h),k=v<.12?0:v<1.7?v/1.7:v<4.4?1+(v-1.7)/2.7:2+cl((v-4.4)/3.2);const f=v<.12?0:mix(.95,1.62,cl((v-1)/5))*(v<1?.7+.3*v:1)/Math.sqrt(h);this.ph=(this.ph+f*dt)%1;if(k<.02){this.P(base,8);this.pies=0;return}const W=anda(this.ph,k,this.arm);if(k<1){const o={};for(const q of KS){const a=base[q]||REST[q],b=W[q]||REST[q];o[q]=a.map((x,i)=>mix(x,b[i]??0,k))}o.h=W.h;this.P(o,16)}else this.P(W,this.pk_||24);/* pasos */const q=Math.floor(this.ph*2);if(q!==this.pq){this.pq=q;if(k>.5&&this.sue)this.A.pasoSuena&&this.A.pasoSuena(this,k)}}
 /* ---- dibujo ---- */
 dibuja(dt,al=1){const b=this.b,P=this.pose_||PZ.quieto,k=1-Math.exp(-(this.pk||12)*dt),C=this.cur;for(const n of KS){const a=C[n],p=P[n]||REST[n];for(let i=0;i<p.length;i++)a[i]=(a[i]??p[i])+(p[i]-(a[i]??p[i]))*k}
  const quie=this.st==='libre'&&this.sue&&Math.hypot(this.v.x,this.v.z)<.2,br=quie?Math.sin(this.A.t*1.9+this.u)*.006:0;const sv=[C.hp[1],C.lh[1],C.rh[1]];C.hp[1]+=br;C.lh[1]+=br*2;C.rh[1]+=br*2;const Q=this.cur;Q.nl=P.nl?1:0;if(P.h&&(P.h[0]!==this.h0||P.h[1]!==this.h1)){this.h0=P.h[0];this.h1=P.h[1];b.setHands(P.h[0],P.h[1])}this.deco&&this.deco(C,dt);b.pose(Q);C.hp[1]=sv[0];C.lh[1]=sv[1];C.rh[1]=sv[2];
  const g=b.root,h=this.h,p=this.p;q0.setFromAxisAngle(UP,this.a);if(this.rx||this.rz){eu.set(this.rx,0,this.rz||0);q0.multiply(q1.setFromEuler(eu));v0.set(0,.52*h,0);v1.copy(v0).applyQuaternion(q0);v2.copy(p).add(v0).sub(v1)}else v2.copy(p);g.matrix.compose(v2,q0,v1.set(h,h,h));g.matrixWorld.copy(g.matrix);const vis=!!this.vis&&!this.lejos;g.visible=vis;for(const m of b.meshes)m.matrixWorld.copy(g.matrix);
  this.blk-=dt;if(this.blk<-.1)this.blk=1.4+R()*3;const e=this.hab>0?(Math.sin(this.A.t*17+this.u)>.1?'shout':this.ex==='calm'?'calm':this.ex):this.ex;b.expr(e==='calm'&&this.blk<0?'blink':e);
  v1.copy(p).sub(this.pp);if(v1.length()>.6)v1.setScalar(0);v1.y-=.002;v1.x+=Math.sin(this.A.t*1.7+this.u)*.0016;b.hairStep(q0,1,v1.multiplyScalar(4.2));
  const u=b.u;this.au+=((this.auT||0)-this.au)*(1-Math.exp(-6*dt));u.rim.value.set(this.col[0],this.col[1],this.col[2],Math.max(this.au*.8,this.bri||0));this.fl*=Math.exp(-14*dt);u.flash.value=this.fl<.02?0:Math.min(1,this.fl);u.fl_.value+=((this.sue?0:1)-u.fl_.value)*.1;
  if(this.tr&&vis){const t=this.tr,q=this.bone(t.b),A=this.arm,L=A&&LARGO[A]&&(t.b===B.hR||DOSM[A]&&t.b===B.hL)?LARGO[A]*(this.def.lk.armT||1):0;if(L){const k=t.b===B.hR?-1:1;q.set(k*(.034+.42*L),-.079-.378*L,.825*L).applyMatrix4(b.bones[t.b].matrixWorld)}if(t.l)this.A.fx.trail(t.l,q,t.c,L?L*.34:t.w*1.5,L?12:8);t.l=q}
  for(const m of this.sm){m.visible=m.src.visible&&vis;m.matrixWorld.copy(g.matrix)}
  const s=this.sh;s.visible=vis&&!this.sm.length;if(s.visible){const y=this.sue?p.y:this.A.sol.suelo(p.x,p.z,p.y+.2);const e=.62*h*cl(1-(p.y-y)*.12,.4,1);s.matrix.makeScale(e,1,e).setPosition(p.x,y+.03,p.z);s.matrixWorld.copy(s.matrix)}}
 /* transformación: aspecto del nivel l */
 nivel(l){this.lvl=l;const b=this.b,dd=b.def,c=l&&dd.L?dd.L[l]:null;b.setHair(l?1:0,!!(c&&c.mane),l);b.look(l);const H=rgb(dd.hair||'#222222'),hc=c&&c.gold?rgb(c.gold):c&&c.hc?rgb(c.hc):H;b.u.colA.value[1].setRGB(...hc);b.u.colB.value[1].setRGB(...hc.map(x=>c&&c.gold?x+(1-x)*.22:x));b.u.pw.value=c&&c.gold?[0,1,1.4,1.9][l]:0;b.u.hg.value=c&&c.gold?[0,.03,.07,.11][l]:0;b.u.mus.value=Math.max(0,(b.mus0||0)+[0,.005,.010,.015][l]);this.col=rgb(c&&c.aura||this.def.lk&&this.def.lk.aura||this.def.ki||'#3f9bff');this.auT=l?.35+.15*l:0}
 quita(){this.b.root.removeFromParent();for(const m of this.sm)m.removeFromParent();this.sh.removeFromParent();this.b.dispose();this.fuera=1}}
void TL;void DEFS;void STANCE;
