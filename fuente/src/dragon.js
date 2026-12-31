/* ================= Dragones largos y trono de ojos: figuras articuladas propias =================
   El dragón es una sola malla que se dobla en la tarjeta gráfica siguiendo una curva de 40 puntos; la cabeza va rígida, abre la boca y mira donde se le diga */
import*as T from'three';import{LIGHT}from'./toon.js';import{APARTE}from'./det.js';
const V=T.Vector3,PI=Math.PI,N=40,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const FR=`uniform vec3 co[8];uniform float br,time,al;varying vec3 vN,vV;varying vec4 vC;varying vec3 vP;uniform vec3 dir,sh,hi;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float s_(float x){return clamp(x/max(fwidth(x),1e-4)+.5,0.,1.);}
void main(){int k=int(vC.x+.5);vec3 n=normalize(vN),v=normalize(vV);vec3 c=co[k];
 if(k==0){vec2 q=vec2(vC.y*3.8,vC.z);q.x+=.5*mod(floor(q.y),2.);vec2 w=fract(q)-vec2(.5,0.);float r=length(w*vec2(1.,.85));c=mix(c*.55,mix(c,vec3(1.),.10*hh(floor(q))),s_(.58-r));c=mix(c,mix(co[0],co[2],.55),s_(.58-r)*s_(r-.47));}
 if(k==1){float b=fract(vC.z*.9);c=mix(c*.70,c,s_(b-.10));}
 if(k==7){/* ojo: blanco, iris y pupila que parpadean */vec2 e=vC.yz;float t=time*.5+vC.w*37.;float bl=smoothstep(.0,.10,abs(fract(t*.16)-.5)*2.);float a=length(e*vec2(1.,1./max(.05,bl)));float m=length(e-.16*vec2(sin(t*1.3),cos(t*.9)*.6));c=mix(co[0]*.45,vec3(1.,.98,.92),s_(.86-a));float on=s_(.86-a);c=mix(c,co[5],on*s_(.50-m));c=mix(c,co[5]*.4,on*s_(.50-m)*s_(m-.40));c=mix(c,vec3(.03,.01,.05),on*s_(.24-m));c=mix(c,vec3(1.),on*s_(.09-length(e-vec2(-.14,.18))));}
 float d=dot(n,normalize(dir));float l=s_(d-.02),h=s_(d-.62);vec3 o=c*mix(sh*.92,vec3(1.),l);o=mix(o,min(vec3(1.),c*1.16+.05),h*(k==2?.9:.6));float f=1.-abs(dot(n,v));o=mix(o,co[6],s_(f-.80)*l*.55);
 if(k==4)o=mix(co[4],vec3(.04,.01,.03),s_(.30-abs(vC.y)))*mix(1.,1.0,l);if(k==5)o=mix(o,c*1.25,.6);o=mix(o,co[6],br);gl_FragColor=vec4(o,al);}`;
const VC=`uniform vec3 C[40],Y[40];uniform vec3 mira;uniform float K,boca,gr;attribute vec4 aD;attribute vec2 aS;varying vec3 vN,vV;varying vec4 vC;varying vec3 vP;
void fr(float s,out vec3 o,out vec3 x,out vec3 y,out vec3 t){float u=clamp(s,0.,1.)*39.;int i=int(min(floor(u),38.));float f=u-float(i);o=mix(C[i],C[i+1],f);vec3 a=i>0?C[i-1]:C[i],b=i<38?C[i+2]:C[i+1];t=normalize(mix(a-C[i+1],C[i]-b,f)+1e-5);y=normalize(mix(Y[i],Y[i+1],f));x=normalize(cross(y,t));y=cross(t,x);}
void main(){vec3 o,x,y,t;fr(aS.x,o,x,y,t);vec3 q=position,n=normal;if(aS.x<.0005){t=normalize(mira);x=normalize(cross(vec3(0.,1.,0.),t)+1e-5);y=cross(t,x);if(aS.y>.5){/* mandíbula */float a=boca,c=cos(a),s=sin(a);vec2 p=q.yz-vec2(-.03,.10);q.yz=vec2(p.x*c-p.y*s,p.y*c+p.x*s)+vec2(-.03,.10);n.yz=vec2(n.y*c-n.z*s,n.z*c+n.y*s);}}
 vec3 w=o+(x*q.x+y*q.y+t*q.z)*K,m=normalize(x*n.x+y*n.y+t*n.z);`;
let GD=null,GT=null;
/* constructor de piezas en coordenadas del dragón: x lado, y arriba, z hacia delante, s punto de la curva (0 cabeza, 1 cola), j mandíbula */
class M_{constructor(){this.p=[];this.n=[];this.d=[];this.s=[];this.i=[]}
 v(p,n,d,s,j=0){this.p.push(...p);const l=Math.hypot(...n)||1;this.n.push(n[0]/l,n[1]/l,n[2]/l);this.d.push(...d);this.s.push(s,j);return this.p.length/3-1}
 /* tubo por una lista [centro, radioX, radioY]: se orienta solo */
 t(L,col,s,j=0,n=7){const o=this.p.length/3;for(let q=0;q<L.length;q++){const a=L[Math.max(0,q-1)][0],b=L[Math.min(L.length-1,q+1)][0],D=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),U=Math.abs(D.y)>.9?new V(0,0,1):new V(0,1,0),X=new V().crossVectors(U,D).normalize(),W=new V().crossVectors(D,X),[c,rx,ry=rx]=L[q];for(let k=0;k<n;k++){const e=k/n*2*PI,x=Math.cos(e),y=Math.sin(e);this.v([0,1,2].map(i=>c[i]+X.getComponent(i)*rx*x+W.getComponent(i)*ry*y),[0,1,2].map(i=>X.getComponent(i)*x/Math.max(.2,rx*9)+W.getComponent(i)*y/Math.max(.2,ry*9)),[typeof col==='function'?col(q,k):col,e*1.2,q*1.4,0],s,j)}}
  for(let q=0;q<L.length-1;q++)for(let k=0;k<n;k++){const a=o+q*n+k,b=o+q*n+(k+1)%n;this.i.push(a,b,a+n,b,b+n,a+n)}for(const[q,z]of[[0,1],[L.length-1,0]])for(let k=1;k<n-1;k++)z?this.i.push(o+q*n,o+q*n+k+1,o+q*n+k):this.i.push(o+q*n,o+q*n+k,o+q*n+k+1)}
 geo(){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k));f('position',this.p,3);f('normal',this.n,3);f('aD',this.d,4);f('aS',this.s,2);g.setIndex(this.i);return g}}
/* radio del cuerpo a lo largo: cuello fino, pecho, y cola que se afila */
const RAD=s=>.155*Math.min(1,.70+s*2.2)*(s<.55?1:Math.pow(1-(s-.55)/.45,.75)+.02);
function geoD(){const m=new M_,n=12,Q=96;/* cuerpo: arriba escamas, abajo placas claras */
 {const o=0;for(let q=0;q<=Q;q++){const s=.001+q/Q*.999,r=RAD(s);for(let k=0;k<=n;k++){const e=k/n*2*PI-PI/2,x=Math.cos(e),y=Math.sin(e),b=k<2||k>n-2;m.v([x*r,y*r*1.08,0],[x,y,0],[b?1:0,e*1.0,s*92,0],s)}}for(let q=0;q<Q;q++)for(let k=0;k<n;k++){const a=o+q*(n+1)+k;m.i.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
 /* cresta de llamas por el lomo */
 for(let q=0;q<46;q++){const s=.012+q/46*.955,r=RAD(s),h=(.15+.05*(q%2))*(1-.45*s)*(s<.1?1.25:1);m.t([[[0,r*.9,.03],.020,.050*(1-s*.5)],[[0,r+h*.5,-.07],.014,.034*(1-s*.5)],[[0,r+h,-.20],.001,.002]],2,s,0,4)}
 /* penacho de la cola */
 for(let i=0;i<7;i++){const a=(i-3)*.34;m.t([[[0,0,.05],.028,.028],[[Math.sin(a)*.13,Math.cos(a)*.05*(i%2?1:-1),-.20],.034,.020],[[Math.sin(a)*.26,Math.cos(a)*.06*(i%2?1:-1),-.50+Math.abs(a)*.14],.001,.001]],2,.992,0,5)}
 /* patas con garras */
 for(const s of[.17,.52])for(const q of[-1,1]){const r=RAD(s),A=[q*r*.75,-r*.45,0],B=[q*(r+.17),-r-.10,-.10],C=[q*(r+.20),-r-.25,.09];m.t([[A,.075,.075],[[(A[0]+B[0])/2,(A[1]+B[1])/2,-.04],.066,.066],[B,.046,.046],[C,.036,.036],[[C[0],C[1]-.03,C[2]+.05],.045,.030]],0,s,0,7);m.t([[[B[0],B[1]+.01,B[2]],.030,.030],[[B[0]+q*.03,B[1]+.05,B[2]-.16],.001,.001]],2,s,0,4);for(let i=0;i<4;i++){const a=i===3?PI:(i-1)*.55,x=C[0]+Math.sin(a)*.03,z=C[2]+.05;m.t([[[x,C[1]-.03,z],.017,.017],[[x+Math.sin(a)*.05,C[1]-.035,z+Math.cos(a)*.065],.015,.015],[[x+Math.sin(a)*.075,C[1]-.085,z+Math.cos(a)*.115],.001,.001]],(q_)=>q_?3:0,s,0,5)}}
 /* cabeza: cráneo y hocico largo; z hacia delante */
 m.t([[[0,.00,-.16],.125,.135],[[0,.03,-.02],.165,.165],[[0,.045,.12],.158,.140],[[0,.035,.24],.112,.092],[[0,.030,.38],.092,.066],[[0,.032,.50],.092,.062],[[0,.022,.585],.066,.046],[[0,.012,.62],.020,.016]],0,0,0,12);
 for(const q of[-1,1]){/* nariz, cejas, ojos, cuernos ramificados, orejas, bigotes y colmillos */
  m.t([[[q*.045,.075,.46],.030,.026],[[q*.050,.092,.53],.030,.026],[[q*.046,.080,.585],.010,.010]],0,0,0,6);m.t([[[q*.085,.150,.04],.020,.020],[[q*.108,.155,.13],.036,.026],[[q*.082,.118,.245],.018,.014]],2,0,0,6);
  {const c=[q*.113,.098,.150],o=m.p.length/3;m.v([c[0]+q*.026,c[1],c[2]+.012],[q,.25,.35],[4,0,0,0],0);for(let k=0;k<8;k++){const a=k/8*2*PI;m.v([c[0]+q*.004,c[1]+Math.sin(a)*.026,c[2]+Math.cos(a)*.044],[q,.25,.35],[4,Math.cos(a),Math.sin(a),0],0)}for(let k=0;k<8;k++)m.i.push(o,o+1+k,o+1+(k+1)%8)}
  const H=[[q*.075,.150,-.02],[q*.13,.28,-.14],[q*.17,.37,-.32],[q*.16,.43,-.52],[q*.20,.52,-.68]];m.t(H.map((c,i)=>[c,[.032,.027,.021,.014,.001][i]]),3,0,0,6);m.t([[H[1],.020],[[q*.23,.36,-.12],.014],[[q*.26,.46,-.16],.001]],3,0,0,5);m.t([[H[2],.016],[[q*.27,.44,-.36],.011],[[q*.30,.53,-.42],.001]],3,0,0,5);
  m.t([[[q*.14,.09,-.06],.034,.016],[[q*.24,.12,-.16],.040,.014],[[q*.33,.11,-.28],.001,.001]],0,0,0,5);
  const W=[];for(let i=0;i<=14;i++){const t=i/14;W.push([[q*(.075+.34*t+.06*Math.sin(t*7)),.035+.13*Math.sin(t*5.2)-.10*t,.52+.10*Math.sin(t*2.6)-.72*t*t],.0125*(1-t)+.0015])}m.t(W,2,0,0,5);
  m.t([[[q*.070,-.005,.50],.014],[[q*.074,-.060,.515],.009],[[q*.070,-.100,.500],.001]],3,0,0,5);for(let i=0;i<4;i++)m.t([[[q*.080,-.005,.24+i*.06],.010],[[q*.082,-.042,.245+i*.06],.001]],3,0,0,4);
  for(let i=0;i<4;i++)m.t([[[q*.072,-.035,.26+i*.055],.009],[[q*.074,.005,.265+i*.055],.001]],3,0,1,4)}
 /* mandíbula, lengua y barba */
 m.t([[[0,-.055,.04],.105,.050],[[0,-.070,.18],.092,.036],[[0,-.066,.34],.074,.028],[[0,-.060,.48],.056,.022],[[0,-.054,.53],.012,.008]],1,0,1,8);m.t([[[0,-.036,.12],.040,.010],[[0,-.030,.32],.036,.010],[[0,-.012,.47],.022,.008],[[0,.004,.53],.004,.004]],5,0,1,6);m.t([[[0,-.012,.08],.080,.010],[[0,-.006,.45],.066,.008]],5,0,0,6);
 for(let i=0;i<5;i++){const a=(i-2)*.45;m.t([[[Math.sin(a)*.05,-.085,.36-Math.abs(a)*.12],.020],[[Math.sin(a)*.08,-.17,.36-Math.abs(a)*.16],.015],[[Math.sin(a)*.10,-.30+Math.abs(a)*.05,.28-Math.abs(a)*.16],.001]],2,0,1,5)}
 /* melena de llamas alrededor del cuello */
 for(let r=0;r<3;r++)for(let i=0;i<11;i++){const a=(i+(r%2)*.5)/11*2*PI,x=Math.sin(a),y=Math.cos(a);if(y<-.75)continue;const R0=.125,L=.30+.07*((i*7+r*3)%3)-.05*r;m.t([[[x*R0,y*R0+.02,-.03-r*.075],.040,.024],[[x*(R0+.09),y*(R0+.09)+.03,-.10-r*.075-L*.35],.034,.020],[[x*(R0+.11),y*(R0+.10)+.06,-.10-r*.075-L],.001,.001]],2,0,0,5)}
 return m.geo()}
const U0=c=>({co:{value:c.map(q=>new T.Color(q))},br:{value:0},al:{value:1},time:LIGHT.t||{value:0},dir:LIGHT.dir,sh:LIGHT.sh,hi:LIGHT.hi});
const HU=`uniform vec3 ink;uniform float al;void main(){gl_FragColor=vec4(ink,al);}`;
/* paletas: escamas, vientre, crin, cuerno, ojo, boca, brillo, - */
export const DRAGONES={jade:['#1f8a5a','#e8d89a','#e6b53a','#f0e0b8','#ff3a2a','#c8283a','#d8ffe0','#000000'],brasa:['#b0241c','#f0c070','#ffa22a','#2e1c20','#fff07a','#ff7b1a','#ffd8a0','#000000'],tormenta:['#2a4aa8','#c8e4ff','#e8f4ff','#ffe27a','#fff6a0','#7a35c9','#b8f0ff','#000000'],noche:['#241c30','#8a7a9a','#a24cff','#d8d0e0','#ff4ae0','#c000a8','#d8a0ff','#000000'],oro:['#d8961f','#fff0c0','#c9242f','#fff6d8','#35d8f0','#a01a2a','#ffffff','#000000']};
export class Sierpe{constructor(sc,pal,K=1){APARTE(()=>{GD=GD||geoD()});const C=[],Y=[];for(let i=0;i<N;i++){C.push(new V(0,-50,-i*.1));Y.push(new V(0,1,0))}const w={C:{value:C},Y:{value:Y},mira:{value:new V(0,0,1)},K:{value:K},boca:{value:.05},gr:{value:.012}},u=this.u={...U0(DRAGONES[pal]||pal),...w};
  this.m=new T.Mesh(GD,new T.ShaderMaterial({uniforms:u,vertexShader:VC+`vN=m;vV=cameraPosition-w;vC=vec4(aD.xyz,aD.w);vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:FR,side:T.DoubleSide}));
  this.h=new T.Mesh(GD,new T.ShaderMaterial({uniforms:{...w,ink:{value:new T.Color('#120c18')},al:{value:1}},vertexShader:VC+`vec4 e=viewMatrix*vec4(w,1.);w+=m*(.0030*max(1.,-e.z)*.55+.004*K);vN=m;vV=w;vC=aD;vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:HU,side:T.BackSide}));for(const q of[this.m,this.h]){q.frustumCulled=false;sc.add(q)}this.C=C;this.Y=Y;this.t=0}
 /* f(i, k): posición de cada punto; k de 0 (cabeza) a 1 (cola) */
 pon(f,mira,boca=.05){const C=this.C,Y=this.Y;for(let i=0;i<N;i++)f(C[i],i/(N-1),i);const t=new V,x=new V,y=new V(0,1,0);/* el lomo mira siempre lo más arriba posible, sin retorcerse de golpe */for(let i=0;i<N;i++){t.subVectors(C[Math.max(0,i-1)],C[Math.min(N-1,i+1)]).normalize();y.set(0,1,0).addScaledVector(i?Y[i-1]:y,.9);x.crossVectors(y,t);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();Y[i].crossVectors(t,x)}if(mira)this.u.mira.value.copy(mira).normalize();else this.u.mira.value.subVectors(C[0],C[1]).normalize();this.u.boca.value=-boca}
 set visible(v){this.m.visible=this.h.visible=v}
 free(){for(const q of[this.m,this.h]){q.removeFromParent();q.material.dispose()}}}
/* ---- trono: tres ruedas de oro cruzadas, cubiertas de ojos ---- */
function geoT(){const m=new M_,put=(R,w)=>{const n=56,o=m.p.length/3,P=[[-.5,-1],[.5,-1],[1,-.45],[1,.45],[.5,1],[-.5,1],[-1,.45],[-1,-.45]];for(let i=0;i<=n;i++){const a=i/n*2*PI,x=Math.cos(a),y=Math.sin(a);for(const[p,q]of P)m.v([x*(R+p*.030),y*(R+p*.030),q*w],[x*p,y*p,q*.8],[Math.abs(q)<.5?2:0,a*6,q*2,0],0)}for(let i=0;i<n;i++)for(let k=0;k<8;k++){const a=o+i*8+k,b=o+i*8+(k+1)%8;m.i.push(a,a+8,b,b,a+8,b+8)}
  const E=Math.round(R*20);for(let i=0;i<E;i++){const a=(i+.5)/E*2*PI,D=[Math.cos(a),Math.sin(a),0],S=[-D[1],D[0],0];for(const[N_,off]of[[D,R+.031],[[0,0,1],R],[[0,0,-1],R]]){if(N_[2]&&i%2)continue;const c=N_[2]?[D[0]*R,D[1]*R,N_[2]*w]:[D[0]*off,D[1]*off,0],U=N_[2]?D:[0,0,1],b=m.p.length/3,r=N_[2]?.030:w*.80,rs=N_[2]?.052:.052;m.v(c.map((q,j)=>q+N_[j]*.030),N_,[7,0,0,(i*.37+R)%1],0);for(let k=0;k<10;k++){const e=k/10*2*PI;m.v(c.map((q,j)=>q+S[j]*Math.cos(e)*rs+U[j]*Math.sin(e)*r+N_[j]*.004),N_.map((q,j)=>q+S[j]*Math.cos(e)*.6+U[j]*Math.sin(e)*.6),[7,Math.cos(e),Math.sin(e),(i*.37+R)%1],0)}for(let k=0;k<10;k++)N_[2]>0?m.i.push(b,b+1+(k+1)%10,b+1+k):m.i.push(b,b+1+k,b+1+(k+1)%10)}}};put(1,.075);return m.geo()}
const VT=`attribute vec4 aD;varying vec3 vN,vV;varying vec4 vC;varying vec3 vP;uniform float gr;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 m=normalize(mat3(modelMatrix)*normal);w.xyz+=m*gr;vN=m;vV=cameraPosition-w.xyz;vC=aD;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export class Trono{constructor(sc,c1='#e0a92c',c2='#fff0c0',iris='#2a7ae0'){APARTE(()=>{GT=GT||geoT()});const u={...U0([c1,c2,c2,c2,c2,iris,'#ffffff','#000000']),gr:{value:0}};this.u=u;this.g=new T.Group();this.M=new T.ShaderMaterial({uniforms:u,vertexShader:VT,fragmentShader:FR,side:T.DoubleSide});this.H=new T.ShaderMaterial({uniforms:{ink:{value:new T.Color('#1c1018')},gr:{value:.013},al:{value:1}},vertexShader:VT,fragmentShader:HU,side:T.BackSide});this.R=[1,.80,.62].map(s=>{const o=new T.Group();for(const M of[this.M,this.H]){const q=new T.Mesh(GT,M);q.frustumCulled=false;o.add(q)}o.scale.setScalar(s);this.g.add(o);return o});sc.add(this.g);this.t=0}
 set visible(v){this.g.visible=v}
 free(){this.g.removeFromParent();this.M.dispose();this.H.dispose()}}
/* ---- compañeros que acompañan a una transformación ---- */
const q0=new V,q1=new V;
export class Comp{constructor(sc,k,l){this.k=k;this.l=l;this.t=0;if(k==='trono'){this.o=new Trono(sc)}else this.o=new Sierpe(sc,k,l>2?.50:.36)}
 upd(f,dt){const t=this.t+=dt,o=this.o,p=f.rp,s=f.h*(f.scl||1),y0=f.body.root.position.y;if(!(o.visible_=f.vis&&f.body.root.visible!==false)){o.visible=false;return}o.visible=true;const a=f.a;
  if(this.k==='trono'){const g=o.g;q0.set(-Math.sin(a),0,-Math.cos(a));g.position.set(p.x+q0.x*.50*s,p.y+1.22*s+.04*Math.sin(t*.04),p.z+q0.z*.50*s);g.rotation.set(0,a,0);const z=s*(this.l>2?1.12:.86);g.scale.setScalar(z);const[A,B,C]=o.R;A.rotation.set(.12*Math.sin(t*.013),0,t*.010);B.rotation.set(.62*Math.sin(t*.016),.62*Math.cos(t*.016),-t*.012,'YXZ');C.rotation.set(-.75*Math.cos(t*.021),.75*Math.sin(t*.021),t*.015,'YXZ');C.visible=this.l>1;B.visible=true;return}
  /* el dragón sube enroscado y asoma la cabeza por encima del hombro */
  const G=this.l>2,L=G?1:.72,fx=Math.sin(a),fz=Math.cos(a),rx=fz,rz=-fx,w=t*.045;o.pon((P,k)=>{/* por detrás hace eses; la cola da una vuelta a los pies */let lx,ly,lz;const m=cl((k-.62)/.38);if(k<.12){const e=k/.12,E=e*e*(3-2*e);lx=.62-.10*E;ly=1.98+.26*Math.sin(e*2.6);lz=.40-1.02*E}else{const u=(k-.12)/.5;lx=.52*L*Math.cos(Math.min(1,u)*7.6)+(1-Math.min(1,u*4))*0;ly=1.98+.26*Math.sin(2.6)-1.88*Math.min(1,u);lz=-.62-.16*Math.sin(u*5.)}
   if(m>0){const an=2.6+m*5.4,r=.74*L*(1-.25*m),q=cl(m*5);lx+=(Math.sin(an)*r-lx)*q;lz+=(Math.cos(an)*r-lz)*q;ly=.24+(.20*(1-m)-.16*m)*.8}
   lx+=.07*Math.sin(w-k*11)*(k>.05?1:.4);ly+=.05*Math.sin(w*1.3-k*9);P.set(p.x+(rx*lx+fx*lz)*s,p.y+Math.max(.09,ly*(G?1:.94))*s,p.z+(rz*lx+fz*lz)*s)},q1.set(fx+rx*.16*Math.sin(t*.03),-.10+.08*Math.sin(t*.05),fz+rz*.16*Math.sin(t*.03)),.16+.12*Math.max(0,Math.sin(t*.031)))}
 free(){this.o.free()}}
/* ---- superataque: el dragón baja de las nubes, ruge y barre al rival con su aliento ---- */
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export class Camino{constructor(P){this.P=P;const L=this.L=[],n=(P.length-3)*16;let q=null,s=0;for(let i=0;i<=n;i++){const p=this.at(i/16);if(q)s+=p.distanceTo(q);L.push(s);q=p}this.len=s}
 at(u,o=new V){const P=this.P,i=Math.max(0,Math.min(P.length-4,Math.floor(u))),t=u-i;return o.set(...[0,1,2].map(j=>cr(P[i][j],P[i+1][j],P[i+2][j],P[i+3][j],t)))}
 /* punto a la distancia d desde el principio */
 en(d,o){const L=this.L;if(d<=0){this.at(0,o);o.y+=d;return o}let a=0,b=L.length-1;if(d>=L[b])return this.at(b/16,o);while(b-a>1){const m=(a+b)>>1;L[m]<=d?a=m:b=m}return this.at((a+(d-L[a])/Math.max(1e-6,L[b]-L[a]))/16,o)}}
