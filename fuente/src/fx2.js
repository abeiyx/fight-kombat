/* ================= Efectos dibujados: manchas de color plano, puntas afiladas y pocos fotogramas ================= */
import*as T from'three';import{LIGHT}from'./toon.js';
const R=Math.random,PI=Math.PI,V=T.Vector3,v0=new V,v1=new V,q0=new T.Quaternion,q1=new T.Quaternion,Z_=new V(0,0,1);
const G=`float h1(float n){return fract(sin(n*91.3458+1.7)*47453.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float bo(float d){return smoothstep(-.6,.6,d/max(1e-5,fwidth(d)));}
/* mancha con punta: arco que se afina hacia los extremos; devuelve distancia al borde (dentro +) */
float arco(float r,float a,float ce,float hs,float ra,float w){float d=abs(mod(a-ce+3.14159,6.28318)-3.14159)/hs;float q=w*pow(max(0.,1.-d*d),.8);float c=ra-.16*hs*d*d*ra*.35;return d<1.?min(r-c+q*.30,c+q-r):-min(.5,(d-1.)*hs*ra+abs(r-ra)*.6);}
/* corona de puntas: n puntas desiguales */
float pua(float a,float n,float s){float x=(a/6.28318+.5)*n,i=floor(x),f=x-i,h=h1(mod(i,n)+s);float t=f<.5+.22*(h1(mod(i,n)+s+9.)-.5)*2.?f/.5:(1.-f)/.5;return pow(clamp(t,0.,1.),1.5)*(.35+.65*h);}
`;
/* paleta de dibujo a partir de un color: borde, medio y sombra */
const HX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);const PL=new Map;
export function pal(c){const k=c.map(v=>Math.round(v*20)).join();let p=PL.get(k);if(p)return p;const mx=Math.max(...c),mn=Math.min(...c),d=mx-mn;let h=0;if(d>.001){h=mx===c[0]?((c[1]-c[2])/d+6)%6:mx===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;h*=60}const m=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),B=[0,0,0],W=[1,1,1];if(d/Math.max(mx,.01)<.18)p=['#aebdd4','#e9f0fa','#3a4458'].map(HX);else if(h<62)p=h<14?['#e0261b','#ff8a00','#5a0a14'].map(HX):['#ff7a00','#ffe600','#8a1410'].map(HX);else if(h<78)p=['#e8a800','#fff25a','#7a3a08'].map(HX);else if(h<165)p=['#0fae4a','#a6ff4a','#07401f'].map(HX);else if(h<255)p=['#1e3cff','#19e6ff','#0a1266'].map(HX);else{const s=m(c,B,.08);p=[s,m(c,W,.52),m(c,B,.72)]}p.push(W);if(PL.size>60)PL.clear();PL.set(k,p);return p}
/* bz: metros que se acerca a la cámara al decidir qué tapa a qué, para no cortarse con el suelo */const VS=`varying vec2 u;void main(){u=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;m.z+=min(bz,-m.z*.6);vec4 c=projectionMatrix*m;gl_Position.z=c.z/c.w*gl_Position.w;}`;
const U=o=>({k:{value:0},sd:{value:0},bg:{value:1},ce:{value:new T.Color()},cm:{value:new T.Color()},cd:{value:new T.Color()},bz:{value:.1},...o});
/* color ya multiplicado: con alfa 0 suma luz, con alfa 1 tapa */const MT=(f,o)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,uniforms:U(o),vertexShader:'uniform float bz;'+VS,fragmentShader:`varying vec2 u;uniform float k,sd,bg;uniform vec3 ce,cm,cd;${G}
void cap(inout vec4 o,vec3 c,float a){o=vec4(mix(o.rgb,c,a),o.a+(1.-o.a)*a);}
void main(){vec2 p=u;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);vec4 o=vec4(0.);${f}if(o.a<.004&&dot(o.rgb,vec3(1.))<.004)discard;gl_FragColor=o;}`});
/* golpe: arcos amarillos de borde naranja en círculo, estallido en punta y onda translúcida */
const HIT=()=>MT(`float R_=mix(.22,.97,1.-pow(1.-min(1.,k*1.3),3.)),n=ns(vec2(a*5.+sd,sd))*.6+ns(vec2(a*15.,sd+3.))*.4;
 if(bg>.5){float th=(.26*(1.-k)+.02)*(.35+n);cap(o,vec3(1.,.96,.94),bo(R_-r)*bo(r-R_+th)*.34*(1.-k));}
 float E=-1.,I=-1.;for(int i=0;i<8;i++){float f=float(i),a1=h1(f+sd),a2=h1(f*1.7+sd+3.),a3=h1(f*2.3+sd+7.),t0=h1(f*3.1+sd+1.)*.22;if(bg<.5&&i>3&&i<6)continue;float q=clamp((k-t0*.4)/(.92-t0*.4),0.,1.),ra=mix(.16,.42+.50*a1,1.-pow(1.-q,2.8)),hs=mix(.30,.85,a3)*(1.-.5*q),w=(.055+.075*a3)*(1.-q*q)*(i<6?1.:.42);float e=arco(r,a,a2*6.283,hs,ra,w)+(ns(p*9.+f)-.5)*.018;if(i<6)E=max(E,e);else I=max(I,e*1.2);}
 o.rgb+=ce*vec3(1.,.55,.5)*exp(min(0.,E)*26.)*.55*(1.-k);
 cap(o,ce,bo(E));cap(o,cm*1.12,bo(E-.0055));cap(o,mix(cm,vec3(1.2),.7),bo(E-.045));
 if(bg>.5)cap(o,vec3(.07,.05,.09),bo(I)*.92);
 /* estallido */float kb=k*2.1;if(kb<1.){float s=sd+floor(k*9.)*3.,L=(.13+.40*pua(a,9.,s)+.34*pow(pua(a+1.3,5.,s+7.),2.)+.12*pua(a,23.,s+3.))*(.55+.65*pow(kb,.4))*mix(.62,.80,bg)*(1.-kb*kb*.9),b=L-r;cap(o,ce,bo(b));cap(o,cm*1.1,bo(b-.018));cap(o,vec3(1.25),bo(b-.07-.12*kb));}`);
/* explosión: racimo de bolas blancas y amarillas con borde naranja y rojo, y volutas oscuras */
const EXP=()=>MT(`float g=1.-pow(1.-min(1.,k*1.7),3.);float V_=-1.;for(int i=0;i<6;i++){float f=float(i),b1=h1(f*1.3+sd+20.),b2=h1(f*2.9+sd+21.),b3=h1(f*3.7+sd+22.);float q=clamp(k*1.15-b3*.12,0.,1.);V_=max(V_,arco(r,a+q*.5,b1*6.283,(.35+.45*b2)*(1.-.35*q),mix(.35,.70+.26*b3,1.-pow(1.-q,2.)),(.05+.10*b2)*(1.-q*.9))+(ns(p*7.+f)-.5)*.03);}
 cap(o,cd,bo(V_));cap(o,ce,bo(V_-.022)*step(k,.72));
 float D=-1.,H=0.,S=0.;vec2 P=vec2(0.);for(int i=0;i<20;i++){float f=float(i),b1=h1(f+sd),b2=h1(f*1.9+sd+5.),b3=h1(f*2.7+sd+11.);vec2 c=vec2(cos(b1*6.283),sin(b1*6.283))*sqrt(b2)*.66*g*(i>13?.50:1.)+vec2(0.,k*.12*b3);float q=(.085+.115*b3)*(i>13?1.45:1.)*(.35+.65*g)*(1.+.12*sin(f+k*9.)),d=q-length(p-c)+(ns((p-c)*8.+f*3.)-.5)*.035;if(d>0.){D=d/q;P=(p-c)/q;H=1.42-k*(1.30+.55*b1);S=b2;}}
 if(D>0.){float q=length(P+vec2(.10,-.16))+(ns(P*3.4+S*21.)-.5)*.42,n=ns(P*2.6+S*9.+k*2.);if(H<.42&&n<(.42-H)*1.75){}else{vec3 c=mix(cd,ce,bo(H-.30-(q-.5)*.35));c=mix(c,cm,bo(H-.34-q*.46));c=mix(c,vec3(1.12),bo(H-.50-q*.52));c=mix(c,mix(ce,cd,.45),bo(.085-D)*step(.18,H));cap(o,c,1.);}}
 o.rgb+=ce*exp(-r*3.2)*.8*max(0.,1.-k*2.4);`);
/* anillo en espiral alrededor de un rayo: medias lunas blancas, del color y negras */
const ANI=()=>MT(`float s=sd,q=1.-pow(1.-k,2.2);for(int i=0;i<4;i++){float f=float(i),b1=h1(f+s),b2=h1(f*1.7+s+3.),b3=h1(f*2.3+s+7.);float e=arco(r,a-k*1.6,b1*6.283,.45+.75*b2,mix(.34,.60+.36*b3,q),(.05+.075*b2)*(1.-k*k))+(ns(p*8.+f)-.5)*.014;vec3 c=i==0?vec3(.96,.98,1.):i==1?mix(vec3(1.),cm,.55):i==2?cm:vec3(.06,.05,.12);float al=(i==3?.85:i==2?.95:.72)*(1.-k*.5);cap(o,c,bo(e)*al);if(i==2)o.rgb+=ce*exp(min(0.,e)*24.)*.35*(1.-k);}`);
/* bola de energía de la que nace el rayo, y mancha en punta donde da */
const BOL=()=>MT(`float s=sd,n=pua(a,17.,s)*.30+pua(a+.4,9.,s+4.)*.24;float b=.44+n*bg-r;o.rgb+=ce*exp(min(0.,b)*7.)*.60;cap(o,ce,bo(b)*.96);cap(o,cm,bo(b-.055-.05*bg));float m=.34+.10*ns(vec2(a*2.2,s))+.05*bg*pua(a,11.,s+2.)-r;cap(o,vec3(1.),bo(m));float z=ns(p*5.+s)-.66;cap(o,cm,bo(z)*bo(m-.07)*.55);`);
class Cola{constructor(sc,n,mk,ro){const g=new T.PlaneGeometry(2,2);this.L=[...Array(n)].map(()=>{const m=new T.Mesh(g,mk());m.visible=false;m.frustumCulled=false;m.renderOrder=ro;sc.add(m);return{m,l:1,L:1}})}
 da(){let b=this.L[0];for(const e of this.L){if(e.l>=e.L)return e;if(e.l/e.L>b.l/b.L)b=e}return b}
 pon(p,s,L,pa,o={}){const e=this.da(),u=e.m.material.uniforms;e.l=0;e.L=L;e.s=s;e.s1=o.s1??s;e.v=o.v||null;e.n=o.n||null;e.a=o.a??R()*6.283;e.st=o.st||0;e.m.position.set(p.x,p.y,p.z);e.m.visible=true;u.k.value=0;u.sd.value=R()*97;u.bg.value=o.bg??1;u.ce.value.setRGB(...pa[0]);u.cm.value.setRGB(...pa[1]);u.cd.value.setRGB(...pa[2]);u.bz.value=o.bz??.1;return e}
 upd(dt,cam){for(const e of this.L){if(e.l>=e.L)continue;e.l+=dt;if(e.l>=e.L){e.m.visible=false;continue}const k=e.l/e.L,u=e.m.material.uniforms;/* a saltos, como dibujado a mano */u.k.value=e.st?Math.floor(k*e.st)/e.st:k;if(e.v)e.m.position.addScaledVector(e.v,dt);{let q=e.s+(e.s1-e.s)*k;/* muy cerca de la cámara no debe tapar la pantalla */if(this.tope)q=Math.min(q,this.tope*e.m.position.distanceTo(cam.position));e.m.scale.setScalar(q)}if(e.n)e.m.quaternion.setFromUnitVectors(Z_,e.n).multiply(q1.setFromAxisAngle(Z_,e.a));else e.m.quaternion.copy(cam.quaternion).multiply(q1.setFromAxisAngle(Z_,e.a))}}
 fuera(){for(const e of this.L){e.l=e.L=1;e.m.visible=false}}}
export class Dib{constructor(sc){this.h=new Cola(sc,9,HIT,22);this.e=new Cola(sc,8,EXP,16);this.r=new Cola(sc,22,ANI,19);this.b=new Cola(sc,8,BOL,23);this.T=[this.h,this.e,this.r,this.b];this.h.tope=.25;this.e.tope=.36;this.b.tope=.15}
 golpe(p,c,k,big){this.h.pon(p,(.78+.42*k)*(big?1.5:1),big?20:13,pal(c),{bg:big?1:0,st:big?10:7,bz:.7})}
 expl(p,c,s,L){this.e.pon(p,s*1.75,L*1.05,pal(c),{st:Math.max(9,L*.42|0),a:(R()-.5)*.8,bz:1+s*1.1})}
 anillo(p,n,c,s,L=17,v,cam){/* un poco girado hacia la cámara: de canto no se vería */const N=n.clone();if(cam){v0.copy(cam.position).sub(p).normalize();N.multiplyScalar(N.dot(v0)<0?-1:1).addScaledVector(v0,.75).normalize()}this.r.pon(p,s*.7,L,pal(c),{n:N,s1:s*1.35,v})}
 bola(p,c,s,L=3,bg=1){this.b.pon(p,s,L,pal(c),{bg,bz:.8})}
 upd(dt,cam){for(const q of this.T)q.upd(dt,cam)}
 clear(){for(const q of this.T)q.fuera()}}
/* ---- aura: corona de puntas que sube, blanca por dentro y de color por fuera ---- */
export class Aura{constructor(sc){this.u={ce:{value:new T.Color()},cm:{value:new T.Color()},co:{value:new T.Color(1.22,1.22,1.22)},k:{value:0},kk:{value:0},t:LIGHT.t,sd:{value:R()*20},sp:{value:1},wh:{value:new T.Vector2(1,1)}};const g=new T.PlaneGeometry(2,1,1,1);g.translate(0,.5,0);const mk=fr=>new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:this.u,vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform vec3 ce,cm,co;uniform float k,kk,t,sd,sp;uniform vec2 wh;${G}
void cap(inout vec4 o,vec3 c,float a){o=vec4(mix(o.rgb,c,a),o.a+(1.-o.a)*a);}
/* lenguas que recorren el contorno hacia arriba: x va de la punta (0) a los pies (1) */
float len(float x,float s,float n,float v){float q=x*n+t*sp*v,i=floor(q),f=q-i,h=h1(i*1.31+s);float c=.34+.2*h1(i+s+4.);float w=f<c?f/c:(1.-f)/(1.-c);return pow(clamp(w,0.,1.),1.7)*(.30+.70*h);}
void main(){float H=wh.y,W=wh.x;vec2 p=vec2(u.x*W,u.y*H);float yc=H*.36;vec2 q=vec2(p.x/(W*.50),p.y>yc?(p.y-yc)/(H*.375):(p.y-yc)/(H*.335));float r=length(q),th=abs(atan(q.x,q.y)),s=(q.x<0.?31.:0.)+floor(sd);
 th=clamp(th+(r-1.)*.62*sin(th),0.,3.1416);float x=th/3.1416,A=mix(.78,.17,smoothstep(.0,.80,x));
 float a=len(x,s,8.,2.6),b=len(x,s+50.,17.,4.2),c=len(x,s+90.,31.,6.0);float bd=.86+.05*sin(t*sp*9.+sd)+A*(a*.70+b*.34+c*.14);
 /* con poca energía solo queda el contorno de llamas */float lo=1.-smoothstep(.35,.85,kk);float E=bd-r,E2=.80-lo*.6+A*(a*.44+b*.22)-r,I=r-(.60+lo*.20+.13*len(x+.03,s+20.,11.,3.4)+.05*b);vec4 o=vec4(0.);
 ${fr?`if(E<0.||I<-.04||x<.42)discard;cap(o,ce,bo(E)*.30);cap(o,mix(cm,co,.5),bo(E2)*bo(I)*.34);o*=k*smoothstep(.42,.75,x);`:`
 o.rgb+=ce*exp(min(0.,E)*6.5)*.42;cap(o,ce,bo(E)*.96);cap(o,cm,bo(E-.055-.05*a));cap(o,co,bo(E2-.03));
 /* por dentro se ve el fondo, teñido y con vetas que suben */float v=len(fract(p.x*.23+.5)+floor(p.y)*.0,s+7.,9.,0.),z=ns(vec2(p.x*5.2+sd,p.y*1.15-t*sp*5.4))*.62+ns(vec2(p.x*12.,p.y*2.4-t*sp*8.))*.38;float in_=1.-bo(I);vec4 d=vec4(cm*.20+ce*.08,.16)*(1.-lo*.7);cap(d,mix(cm,co,.35),bo(z-.66)*.62);d.rgb*=1.;o=mix(o,d,in_);o*=k;`}
 if(o.a<.004&&dot(o.rgb,vec3(1.))<.004)discard;gl_FragColor=o;}`}));this.g=new T.Group();this.a=mk(0);this.b=mk(1);this.a.renderOrder=8;this.b.renderOrder=17;this.g.add(this.a,this.b);this.g.visible=false;sc.add(this.g);this.k=0}
 set(c1,c2){const p=pal(c1);if(c2&&c2[0]+c2[1]+c2[2]<.6){/* energía negra: contorno negro, llama roja y corazón granate */this.u.ce.value.setRGB(.045,.0,.015);this.u.cm.value.setRGB(c1[0]*.95,c1[1]*.5,c1[2]*.8);this.u.co.value.setRGB(.24,.0,.05);return}if(c2&&c2[1]<.93&&c2[0]>.98)this.u.co.value.setRGB(1.16,1.0,1.08);else this.u.co.value.setRGB(1.22,1.22,1.22);this.u.ce.value.setRGB(...p[0]);this.u.cm.value.setRGB(...p[1])}
 upd(cam,p,h,w,tg,dt,tilt=0){this.k+=(tg-this.k)*Math.min(1,.22*dt);this.g.visible=this.k>.04;if(!this.g.visible)return;this.u.k.value=Math.min(1,this.k*1.8);this.u.kk.value=Math.min(1,this.k);const W=w*1.42,H=h*1.12*(.82+.18*Math.min(1,this.k));this.u.wh.value.set(W,H);const dx=cam.position.x-p.x,dz=cam.position.z-p.z,a=Math.atan2(dx,dz),l=Math.hypot(dx,dz)||1;for(const[m,o]of[[this.a,-.42],[this.b,.44]]){m.position.set(p.x+dx/l*o,p.y-.16,p.z+dz/l*o);m.rotation.set(0,a,tilt,'YXZ');m.scale.set(W,H,1)}}
 dispose(){this.g.removeFromParent();for(const m of[this.a,this.b]){m.geometry.dispose();m.material.dispose()}}}
