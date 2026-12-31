/* ================= Partida idéntica en todos los ordenadores =================
   Online, cada ordenador hace correr la misma partida con los mismos botones. Para que no se separen nunca:
   1) seno, coseno, potencias y demás se calculan aquí con sumas y multiplicaciones, porque cada navegador los redondea a su manera;
   2) el azar sale de una semilla común mientras corre un paso de la partida, y del azar normal fuera de ella;
   3) el reloj y los temporizadores de la partida cuentan pasos, no milisegundos. */
const M=Math,nat=M.random.bind(M);
export const DET={on:0,s:1,t:0,tm:[]};
/* azar */
const prng=()=>{let a=DET.s=DET.s+0x6D2B79F5|0;a=M.imul(a^a>>>15,1|a);a=a+M.imul(a^a>>>7,61|a)^a;return((a^a>>>14)>>>0)/4294967296};
M.random=()=>DET.on?prng():nat();export const NR=()=>nat();
/* decorados y texturas que se construyen una vez y se guardan: su azar no cuenta para la partida */
export const APARTE=f=>{const o=DET.on;DET.on=0;try{return f()}finally{DET.on=o}};
/* reloj: dentro de la partida, pasos de 1/60 */
export const AHORA=()=>DET.on?DET.t*(1000/60):performance.now();
export const TEMPO=(f,ms)=>{if(!DET.on)return setTimeout(f,ms);DET.tm.push([DET.t+M.max(1,M.round(ms*.06)),f]);return 0};
export const semilla=s=>{DET.s=s|0;DET.t=0;DET.tm=[]};
export const avanza=()=>{DET.t++;if(DET.tm.length){const L=DET.tm.filter(q=>q[0]<=DET.t);if(L.length){DET.tm=DET.tm.filter(q=>q[0]>DET.t);for(const q of L)q[1]()}}};
/* barajar igual en todas partes: ordenar con un comparador al azar depende del navegador */
export const baraja=L=>{for(let i=L.length-1;i>0;i--){const j=M.random()*(i+1)|0,t=L[i];L[i]=L[j];L[j]=t}return L};
/* ---- funciones ---- */
const F=new Float64Array(1),U=new Uint32Array(F.buffer),PI2=1.5707963267948966,A1=1.57079632673412561417,A2=6.07710050650619224932e-11,IP=.6366197723675814,sq=M.sqrt,fl=M.floor,ab=M.abs;
const ks=(x,y)=>{const z=x*x,r=.00833333333332248946+z*(-.000198412698298579493+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10))),v=z*x;return x-((z*(.5*y-v*r)-y)-v*-.166666666666666324348)};
const kc=(x,y)=>{const z=x*x,r=z*(.0416666666666666019037+z*(-.00138888888888741095749+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11))))),h=.5*z,w=1-h;return w+(((1-w)-h)+(z*r-x*y))};
let ry=0,rn=0;const red=x=>{const n=fl(x*IP+.5),r=x-n*A1,w=n*A2,y=r-w;ry=(r-y)-w;rn=((n%4)+4)%4;return y};
const sin=x=>{x=+x;if(ab(x)<=.7853981633974483)return x===0?x:ks(x,0);if(!(ab(x)<1e15))return NaN;const y=red(x);return rn===0?ks(y,ry):rn===1?kc(y,ry):rn===2?-ks(y,ry):-kc(y,ry)};
const cos=x=>{x=+x;if(ab(x)<=.7853981633974483)return kc(x,0);if(!(ab(x)<1e15))return NaN;const y=red(x);return rn===0?kc(y,ry):rn===1?-ks(y,ry):rn===2?-kc(y,ry):ks(y,ry)};
const AT=[.333333333333329318027,-.199999999998764832476,.142857142725034663711,-.111111104054623557880,.0909088713343650656196,-.0769187620504482999495,.0666107313738753120669,-.0583357013379057348645,.0497687799461593236017,-.0365315727442169155270,.0162858201153657823623],AH=[.463647609000806093515,.785398163397448278999,.982793723247329054082,1.57079632679489655800],AL=[2.26987774529616870924e-17,3.06161699786838301793e-17,1.39033110312309984516e-17,6.12323399573676603587e-17];
const atan=x=>{x=+x;if(x!==x)return NaN;const s=x<0;let a=ab(x),i=-1;if(a>7e16)return s?-PI2:PI2;if(a<.4375){if(a<1e-8)return x}else if(a<1.1875){if(a<.6875){i=0;a=(2*a-1)/(2+a)}else{i=1;a=(a-1)/(a+1)}}else if(a<2.4375){i=2;a=(a-1.5)/(1+1.5*a)}else{i=3;a=-1/a}const z=a*a,w=z*z,s1=z*(AT[0]+w*(AT[2]+w*(AT[4]+w*(AT[6]+w*(AT[8]+w*AT[10]))))),s2=w*(AT[1]+w*(AT[3]+w*(AT[5]+w*(AT[7]+w*AT[9])))),r=i<0?a-a*(s1+s2):AH[i]-((a*(s1+s2)-AL[i])-a);return s?-r:r};
const atan2=(y,x)=>{y=+y;x=+x;if(x!==x||y!==y)return NaN;if(y===0){const n=1/y<0;return x>0||x===0&&1/x>0?y:n?-M.PI:M.PI}if(x===0)return y>0?PI2:-PI2;if(!isFinite(x)){if(!isFinite(y))return x>0?(y>0?PI2/2:-PI2/2):(y>0?3*PI2/2:-3*PI2/2);return x>0?(y>0?0:-0):(y>0?M.PI:-M.PI)}if(!isFinite(y))return y>0?PI2:-PI2;const z=atan(ab(y/x));return x>0?(y>0?z:-z):y>0?M.PI-(z-1.2246467991473531772e-16):(z-1.2246467991473531772e-16)-M.PI};
const asin=x=>{x=+x;return ab(x)>1||x!==x?NaN:ab(x)===1?x*PI2:atan(x/sq((1-x)*(1+x)))},acos=x=>{x=+x;return ab(x)>1||x!==x?NaN:x===-1?M.PI:2*atan(sq((1-x)/(1+x)))};
const p2=k=>{/* 2 elevado a k */if(k>1023)return k>1024?Infinity:p2(1023)*2;if(k<-1022)return k<-1080?0:p2(k+60)*8.673617379884035e-19;U[0]=0;U[1]=(k+1023)<<20;return F[0]};
const L2H=6.93147180369123816490e-01,L2L=1.90821492927058770002e-10;
const exp=x=>{x=+x;if(x!==x)return NaN;if(x>709.79)return Infinity;if(x<-745.2)return 0;const k=fl(x*1.4426950408889634+.5),h=x-k*L2H,l=k*L2L,r=h-l,t=r*r,c=r-t*(.166666666666666019037+t*(-.00277777777770155933842+t*(6.61375632143793436117e-05+t*(-1.65339022054652515390e-06+t*4.13813679705723846039e-08)))),y=k===0&&l===0?1-((r*c)/(c-2)-r):1-((l-(r*c)/(2-c))-h);return k===0?y:y*p2(k)};
const log=x=>{x=+x;if(!(x>=0))return NaN;if(x===0)return-Infinity;if(x===Infinity)return x;let k=0;if(x<2.2250738585072014e-308){x*=18014398509481984;k=-54}F[0]=x;let h=U[1];k+=(h>>>20)-1023;h&=0xFFFFF;const i=h+0x95f64&0x100000;U[1]=h|i^0x3ff00000;k+=i>>>20;const f=F[0]-1,s=f/(2+f),z=s*s,w=z*z,R=w*(.3999999999940941908+w*(.2222219843214978396+w*.1531383769920937332))+z*(.6666666666666735130+w*(.2857142874366239149+w*(.1818357216161805012+w*.1479819860511658591))),q=.5*f*f;return k*L2H-((q-(s*(q+R)+k*L2L))-f)};
const pow=(x,y)=>{x=+x;y=+y;if(y===0)return 1;if(x!==x||y!==y)return NaN;if(y===1)return x;if(y===2)return x*x;if(y===.5&&x>=0)return sq(x);const e=y===fl(y)&&ab(y)<=64;if(e){let n=ab(y),b=x,r=1;while(n){if(n%2)r*=b;b*=b;n=fl(n/2)}return y<0?1/r:r}if(x===0)return y>0?0:Infinity;if(x===1)return 1;if(x<0){if(y!==fl(y))return NaN;const r=exp(y*log(-x));return y%2?-r:r}return exp(y*log(x))};
M.sin=sin;M.cos=cos;M.tan=x=>sin(x)/cos(x);M.atan=atan;M.atan2=atan2;M.asin=asin;M.acos=acos;M.exp=exp;M.log=log;M.pow=pow;M.log2=x=>log(x)*1.4426950408889634;M.log10=x=>log(x)*.4342944819032518;M.expm1=x=>exp(x)-1;M.log1p=x=>log(1+x);M.sinh=x=>(exp(x)-exp(-x))/2;M.cosh=x=>(exp(x)+exp(-x))/2;M.tanh=x=>{if(x>20)return 1;if(x<-20)return-1;const a=exp(2*x);return(a-1)/(a+1)};M.cbrt=x=>x<0?-pow(-x,1/3):pow(x,1/3);M.hypot=(...a)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*a[i];return sq(s)};
