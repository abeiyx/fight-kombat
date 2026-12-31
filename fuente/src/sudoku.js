/* ================= Sudoku: tableros con una sola solución, sin pistas ================= */
export const SNIV=['Fácil','Normal','Difícil','Experto'];const DADOS=[42,34,29,25];
const R=(n)=>Math.random()*n|0,sh=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const FI=Array.from({length:81},(_,i)=>i/9|0),CO=Array.from({length:81},(_,i)=>i%9),CA=FI.map((f,i)=>(f/3|0)*3+(CO[i]/3|0));
const bits=x=>{let n=0;while(x){x&=x-1;n++}return n};
/* cuenta soluciones hasta un máximo; si se pide, deja la primera en o */
function sol(g,mx,o,az){const f=new Uint16Array(9),c=new Uint16Array(9),b=new Uint16Array(9),v=[];for(let i=0;i<81;i++)if(g[i]){const m=1<<g[i];f[FI[i]]|=m;c[CO[i]]|=m;b[CA[i]]|=m}else v.push(i);const t=Uint8Array.from(g);let n=0,ps=0;const ir=k=>{if(++ps>60000)return true;if(k===v.length){n++;if(o&&n===1)o.set(t);return n>=mx}let bi=k,bn=10,bm=0;for(let j=k;j<v.length;j++){const i=v[j],m=1022&~(f[FI[i]]|c[CO[i]]|b[CA[i]]),q=bits(m);if(q<bn){bn=q;bi=j;bm=m;if(q<2)break}}if(!bn)return false;const i=v[bi];v[bi]=v[k];v[k]=i;let L=[];for(let d=1;d<10;d++)if(bm>>d&1)L.push(d);if(az)sh(L);for(const d of L){const m=1<<d;t[i]=d;f[FI[i]]|=m;c[CO[i]]|=m;b[CA[i]]|=m;if(ir(k+1))return true;t[i]=0;f[FI[i]]&=~m;c[CO[i]]&=~m;b[CA[i]]&=~m}v[k]=v[bi];v[bi]=i;return false};ir(0);return ps>60000?mx:n}
/* nivel 0-3 → {p: números puestos, s: solución} */
export function nuevoSudoku(niv){let best=null;for(let z=0;z<4;z++){const s=new Uint8Array(81);sol(new Uint8Array(81),1,s,1);const p=Uint8Array.from(s);let n=81;for(const i of sh([...Array(41).keys()])){const j=80-i,k=i===j?1:2;if(n-k<DADOS[niv])continue;const a=p[i],b=p[j];p[i]=p[j]=0;if(sol(p,2)===1)n-=k;else{p[i]=a;p[j]=b}}if(!best||n<best.n)best={p,s,n};if(best.n<=DADOS[niv]+2)break}return best}
export const resuelve=p=>{const s=new Uint8Array(81);sol(p,1,s);return s};
/* ¿está bien? Vale cualquier relleno que cumpla las reglas */
export function vale(g){for(const G of[FI,CO,CA]){const m=new Uint16Array(9);for(let i=0;i<81;i++){if(!g[i]||m[G[i]]>>g[i]&1)return false;m[G[i]]|=1<<g[i]}}return true}
