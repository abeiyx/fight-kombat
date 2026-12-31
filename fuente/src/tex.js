/* ================= Texturas fotográficas (Poly Haven, CC0) para los modos realistas: una capa por material ================= */
import * as T from 'three';
/* 0 tablas 1 papel 2 azulejo 3 hormigón muro 4 hormigón suelo 5 ladrillo 6 chapa pintada 7 óxido 8 madera 9 damero 10 tierra y hierba 11 desconchado 12 tela 13 yeso manchado 14 chapa ondulada */
export const CAPAS=/*M*/[[0.117, 0.07, 0.04, 1.8, 0], [0.1864, 0.1479, 0.1119, 2.5, 0.7], [0.6082, 0.5698, 0.4823, 1.6, 0.6], [0.2069, 0.196, 0.1761, 2.4, 0.35], [0.0889, 0.09, 0.0847, 3.0, 0.4], [0.1182, 0.0442, 0.0154, 2.5, 0.25], [0.019, 0.0456, 0.071, 2.5, 1], [0.3567, 0.2481, 0.115, 1.4, 0], [0.0843, 0.0248, 0.0045, 0.9, 0.75], [0.1985, 0.1642, 0.1498, 2.6, 0.35], [0.1211, 0.0856, 0.03, 2.4, 0], [0.4961, 0.43, 0.3368, 2.6, 0.2], [0.2683, 0.1896, 0.1, 0.42, 1], [0.6222, 0.4897, 0.3505, 3.0, 0.45], [0.1381, 0.1661, 0.1651, 2.0, 0.7]];
const gris=(v)=>{const t=new T.DataArrayTexture(new Uint8Array(CAPAS.length*4).map((_,i)=>v[i%4]),1,1,CAPAS.length);t.needsUpdate=true;return t};
/* 1 = aspecto realista de Warfare también en cuerpos y armas */export const WAR={value:0};
export const TX={tD:{value:gris([111,111,111,255])},tN:{value:gris([128,128,190,255])},tM:{value:CAPAS.map(c=>new T.Vector4(c[0],c[1],c[2],1/c[3]))},tK:{value:CAPAS.map(c=>c[4])},ok:0};
let SRC=null,going=0;export const texFuente=s=>{SRC=s};
/* se descomprimen una a una para no parar el juego */
export function texCarga(chica){if(!SRC||going)return;going=1;const J=JSON.parse(SRC);SRC=null;const n=CAPAS.length,S=chica?512:1024,Q=chica?256:512,A=new Uint8Array(S*S*4*n),B=new Uint8Array(Q*Q*4*n);const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 const img=b=>new Promise((r,e)=>{const i=new Image();i.onload=()=>r(i);i.onerror=e;i.src='data:image/webp;base64,'+b});
 return(async()=>{for(let k=0;k<n;k++){let i=await img(J.d[k]);c.width=c.height=S;x.drawImage(i,0,0,S,S);A.set(x.getImageData(0,0,S,S).data,S*S*4*k);i=await img(J.n[k]);c.width=Q*3;c.height=Q;x.drawImage(i,0,0,Q*3,Q);const d=x.getImageData(0,0,Q*3,Q).data;let o=Q*Q*4*k;for(let y=0;y<Q;y++)for(let u=0;u<Q;u++){const p=(y*Q*3+u)*4;B[o++]=d[p];B[o++]=d[p+Q*4];B[o++]=d[p+Q*8];B[o++]=255}}
  const mk=(a,s)=>{const t=new T.DataArrayTexture(a,s,s,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null};return t};
  const a=TX.tD.value,b=TX.tN.value;TX.tD.value=mk(A,S);TX.tN.value=mk(B,Q);a.dispose();b.dispose();TX.ok=1})().catch(e=>console.warn('texturas',e))}
/* funciones comunes: luz física sencilla */
export const LUZ=`vec3 lin(vec3 c){return c*c*(c*.305+.695);}
float ggx(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d+1e-4);}
/* brillo de una luz que llega desde l */vec3 bri(vec3 N,vec3 V,vec3 l,float r,vec3 f0){vec3 h=normalize(l+V);float nl=max(dot(N,l),0.),nv=max(dot(N,V),.05),vh=max(dot(V,h),0.),k=(r+1.)*(r+1.)*.125;float g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return (f0+(1.-f0)*pow(max(1.-vh,0.),5.))*min(ggx(max(dot(N,h),0.),r)*g,14.)*nl;}
vec3 tono(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;

/* ---- roca, tierra y hierba de los escenarios de combate: 0 hierba, 1 tierra con piedras, 2 estratos rojos, 3 roca parda, 4 arenisca, 5 farallón ---- */
export const TE={tS:{value:null},tSn:{value:null},ok:0,on:null};{const t=v=>{const q=new T.DataArrayTexture(new Uint8Array(24).map((_,i)=>v[i%4]),1,1,6);q.needsUpdate=true;return q};TE.tS.value=t([111,111,111,255]);TE.tSn.value=t([128,128,255,255])}
let SR2=null;export const texFuente2=s=>{SR2=s};
export function texEscen(chica){if(!SR2)return;const J=JSON.parse(SR2);SR2=null;const n=6,S=chica?512:1024,Q=chica?256:512,A=new Uint8Array(S*S*4*n),B=new Uint8Array(Q*Q*4*n),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),img=b=>new Promise((r,e)=>{const i=new Image();i.onload=()=>r(i);i.onerror=e;i.src='data:image/webp;base64,'+b}),es=()=>new Promise(r=>setTimeout(r,30));
 return(async()=>{for(let k=0;k<n;k++){let i=await img(J.d[k]);c.width=c.height=S;x.drawImage(i,0,0,S,S);A.set(x.getImageData(0,0,S,S).data,S*S*4*k);await es();i=await img(J.n[k]);c.width=Q*3;c.height=Q;x.drawImage(i,0,0,Q*3,Q);const d=x.getImageData(0,0,Q*3,Q).data;let o=Q*Q*4*k;for(let y=0;y<Q;y++)for(let u=0;u<Q;u++){const p=(y*Q*3+u)*4;B[o++]=d[p];B[o++]=d[p+Q*4];B[o++]=d[p+Q*8];B[o++]=255}await es()}
  const mk=(a,s)=>{const t=new T.DataArrayTexture(a,s,s,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t},a=TE.tS.value,b=TE.tSn.value;TE.tS.value=mk(A,S);TE.tSn.value=mk(B,Q);a.dispose();b.dispose();TE.ok=1;TE.on&&TE.on()})().catch(e=>console.warn('texturas',e))}
