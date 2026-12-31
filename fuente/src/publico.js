import*as T from'three';
/* ================= Público dibujado: cada persona con su cara, su peinado, su ropa y su gesto ================= */
const PI=Math.PI,INK='#1a1220',SK=['#f3c9a6','#e4ad7e','#bd8052','#8a5836','#f7d8bd','#6b4229'],HR=['#2a1d24','#6b4423','#17131a','#d9b44e','#8a3f22','#b9b2b4','#4a2f20'],CL=['#e0453a','#3a7de0','#f2c230','#f4f4f0','#3fae62','#9a4fd0','#ff8a3a','#3b4058','#3cc4cc','#ff7fb0','#7a5a3a'];
const sh=(c,k)=>{const n=parseInt(c.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join()+')'};
export const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* x,y: centro del cuello; s: escala (1 = cabeza de 34 px) */
export function persona(g,x,y,s,r,o={}){const q=a=>a[r()*a.length|0],sk=o.sk||q(SK),cl=o.cl||q(CL),c2=q(CL),hr=q(HR),ge=o.ge??(r()*7|0),pe=o.pe??(r()*8|0),f=(r()-.5)*5,fem=pe===2||pe===3||pe===4;
 g.save();g.translate(x,y);g.scale(s,s);g.lineJoin=g.lineCap='round';
 const P=(fn,c,w=5)=>{g.beginPath();fn();if(w){g.strokeStyle=INK;g.lineWidth=w;g.stroke()}g.fillStyle=c;g.fill()},L=(p,w,c)=>{const d=()=>{g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](v[0],v[1]))};d();g.strokeStyle=INK;g.lineWidth=w+5;g.stroke();d();g.strokeStyle=c;g.lineWidth=w;g.stroke()},H=(a,b)=>P(()=>g.arc(a,b,6.2,0,7),sk,4.5);
 /* pelo largo por detrás */if(pe===2)P(()=>g.roundRect(-20,-34,40,50,18),hr);if(pe===3)P(()=>{g.ellipse(-20,-16,8,15,.3,0,7);g.ellipse(20,-16,8,15,-.3,0,7)},hr);
 /* cuerpo */P(()=>{g.moveTo(-33,110);g.bezierCurveTo(-36,40,-34,18,-17,12);g.lineTo(17,12);g.bezierCurveTo(34,18,36,40,33,110);g.closePath()},cl);
 g.save();g.beginPath();g.moveTo(-33,110);g.bezierCurveTo(-36,40,-34,18,-17,12);g.lineTo(17,12);g.bezierCurveTo(34,18,36,40,33,110);g.clip();const mo=r();if(mo<.22){g.fillStyle=c2;for(let i=0;i<5;i++)g.fillRect(-40,24+i*19,80,9)}else if(mo<.34){g.fillStyle=c2;g.fillRect(-6,10,12,100)}else if(mo<.48){g.fillStyle=c2;g.beginPath();g.arc(0,46,11,0,7);g.fill()}else if(mo<.60){g.fillStyle=sh(cl,.62);g.beginPath();g.moveTo(-14,10);g.lineTo(0,44);g.lineTo(14,10);g.fill();g.fillStyle='#f4f4f0';g.beginPath();g.moveTo(-9,10);g.lineTo(0,34);g.lineTo(9,10);g.fill()}g.fillStyle='rgba(20,8,40,.26)';g.beginPath();g.moveTo(10,8);g.quadraticCurveTo(16,60,8,112);g.lineTo(44,112);g.lineTo(44,8);g.fill();g.restore();
 /* cuello y cabeza */P(()=>g.roundRect(-7,-2,14,17,4),sh(sk,.82),4);
 P(()=>{g.ellipse(-17,-16,4,5.5,0,0,7);g.ellipse(17,-16,4,5.5,0,0,7)},sk,4);P(()=>{g.moveTo(-16.5,-20);g.bezierCurveTo(-17,-2,-9,5,0,5);g.bezierCurveTo(9,5,17,-2,16.5,-20);g.bezierCurveTo(16,-40,-16,-40,-16.5,-20)},sk);
 g.fillStyle='rgba(60,10,40,.20)';g.beginPath();g.moveTo(9,-34);g.bezierCurveTo(12,-10,10,0,3,5);g.bezierCurveTo(12,4,17,-4,16.5,-20);g.fill();
 /* cara */const ha=r()<.62;g.fillStyle=INK;for(const m of[-1,1]){g.beginPath();if(ha&&r()<.10){g.arc(m*6.5+f*.6,-15,3,PI*1.1,PI*1.9);g.lineWidth=2.2;g.strokeStyle=INK;g.stroke()}else{g.ellipse(m*6.5+f*.6,-15,1.9,2.9,0,0,7);g.fill()}g.lineWidth=2;g.strokeStyle=sh(hr,.7);g.beginPath();g.moveTo(m*3.6+f*.6,-21.5-(ha?1.5:0));g.lineTo(m*10+f*.6,-21-(ha?0:1.5));g.stroke()}
 if(ha){g.fillStyle='#7a1420';g.beginPath();g.moveTo(-6+f*.6,-6);g.quadraticCurveTo(f*.6,4.5,6+f*.6,-6);g.closePath();g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.fillStyle='#fff';g.fillRect(-4+f*.6,-6,8,2)}else{g.lineWidth=2.2;g.strokeStyle=INK;g.beginPath();g.moveTo(-4.5+f*.6,-4.5);g.quadraticCurveTo(f*.6,-1.5,4.5+f*.6,-4.5);g.stroke()}
 if(!fem&&r()<.22){g.fillStyle=hr;g.beginPath();g.moveTo(-15,-12);g.bezierCurveTo(-14,8,14,8,15,-12);g.quadraticCurveTo(9,-9,6+f*.6,-9);g.quadraticCurveTo(f*.6,-10,-6+f*.6,-9);g.quadraticCurveTo(-9,-9,-15,-12);g.fill();g.fillStyle='#a03038';g.fillRect(-3.5+f*.6,-5.5,7,2)}
 if(r()<.16){g.lineWidth=2.2;g.strokeStyle=INK;g.fillStyle=r()<.4?INK:'rgba(255,255,255,.35)';for(const m of[-1,1]){g.beginPath();g.roundRect(m*6.5+f*.6-5,-19.5,10,8.5,3);g.fill();g.stroke()}g.beginPath();g.moveTo(-2+f*.6,-16);g.lineTo(2+f*.6,-16);g.stroke()}
 /* pelo, gorros */const cap=()=>{g.moveTo(-18,-17);g.bezierCurveTo(-21,-44,21,-44,18,-17);g.quadraticCurveTo(14,-27,r()<.5?-2:6,-27);g.quadraticCurveTo(-12,-28,-18,-17)};
 if(pe<5&&pe!==1)P(cap,hr,4.5);if(pe===1){P(()=>{for(let i=0;i<9;i++){const a=PI*(1.02+i*.12);g.moveTo(Math.cos(a)*15+8,-20+Math.sin(a)*14);g.arc(Math.cos(a)*15,-20+Math.sin(a)*14,8,0,7)}},hr,4.5)}if(pe===4)P(()=>g.arc(0,-43,9,0,7),hr,4.5);
 if(pe===5){P(()=>{g.moveTo(-18,-20);g.bezierCurveTo(-19,-44,19,-44,18,-20);g.closePath()},c2,4.5);P(()=>g.roundRect(f>0?-4:-24,-23,28,6,3),sh(c2,.7),4)}if(pe===6){P(()=>{g.moveTo(-18,-20);g.bezierCurveTo(-19,-46,19,-46,18,-20);g.closePath()},c2,4.5);P(()=>g.roundRect(-20,-26,40,9,4),'#f4f4f0',4);P(()=>g.arc(0,-43,5.5,0,7),'#f4f4f0',4)}/* pe 7: sin pelo */
 /* brazos */const sl=sh(cl,.92);
 if(ge===0||ge===6){L([[-29,30],[-38,4],[-34,-26]],11,sl);L([[29,30],[38,4],[34,-26]],11,sl);H(-33,-34);H(33,-34)}
 else if(ge===1){L([[29,30],[40,8],[33,-24]],11,sl);H(31,-32);if(r()<.5){L([[31,-34],[31,-62]],3,'#caa46a');P(()=>g.rect(32,-64,27,17),c2,4)}}
 else if(ge===2){L([[-29,30],[-37,0],[-32,-30]],11,sl);L([[29,30],[37,0],[32,-30]],11,sl);P(()=>g.roundRect(-44,-56,88,15,4),c2,4.5);g.fillStyle='#f4f4f0';for(let i=0;i<4;i++)g.fillRect(-37+i*22,-54.5,9,12);H(-32,-40);H(32,-40)}
 else if(ge===3){L([[-29,34],[-30,56],[-7,38]],11,sl);L([[29,34],[30,56],[7,38]],11,sl);H(-4,34);H(5,36)}
 else if(ge===4){L([[29,34],[36,52],[21,22]],11,sl);H(19,14);P(()=>g.roundRect(12,-8,12,19,2),'#2b2f3f',4);g.fillStyle='#8fd8ff';g.fillRect(14,-5,8,12)}
 g.restore()}
/* tira de 16 casillas para carreras y deportes */
let AT=null;export const atlas=()=>{if(AT)return AT;const c=document.createElement('canvas');c.width=2048;c.height=128;const g=c.getContext('2d'),r=azar(23);for(let i=0;i<16;i++){g.save();g.beginPath();g.rect(i*128+1,0,126,128);g.clip();persona(g,i*128+64,74,1.02+r()*.08,r,{ge:[0,1,2,3,4,0,5,1,0,2,3,1,4,0,5,2][i],pe:i%8,cl:CL[i%CL.length]});g.restore()}const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;return AT=t};
/* fila continua para los escenarios de lucha */
export function fila(){const c=document.createElement('canvas');c.width=2048;c.height=256;const g=c.getContext('2d'),r=azar(7);for(let i=0;i<20;i++)persona(g,(i+.5)*2048/20+(r()-.5)*12,132+(r()-.5)*16,1.42+r()*.12,r,{cl:CL[(i*7+(i>9?3:0))%CL.length],pe:i*5%8,ge:[0,3,1,5,2,4,0,5,3,1,0,2,5,4,3,0,1,5,0,2][i]});return c}
const sh_=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
