/* ================= Torneo entre amigos: sorteo, liguilla, eliminatorias y clasificación (solo cuentas, sin pantalla) ================= */
export const RN={16:'Octavos de final',8:'Cuartos de final',4:'Semifinales',2:'Final'};
export const LIM={1:8,2:12,4:16};/* participantes como mucho según los grupos */
const mez=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* deja la configuración siempre posible */
export function ajusta(c){c.gr=c.gr||0;c.ko=c.ko??4;if(!c.gr&&!c.ko)c.ko=4;if(c.gr>1&&!c.ko)c.ko=2;if(c.gr){c.n=Math.max(Math.max(3,c.gr*2),Math.min(LIM[c.gr],c.n));while(c.ko>c.n)c.ko=c.ko>2?c.ko/2:0}else c.n=c.ko;if(c.ko<4)c.ter=0;return c}
/* todos contra todos por jornadas */
const liga=L=>{const a=[...L];if(a.length%2)a.push(-1);const n=a.length,J=[];for(let r=0;r<n-1;r++){const j=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x>=0&&y>=0)j.push(r%2?[y,x]:[x,y])}J.push(j);a.splice(1,0,a.pop())}return J};
export function crea(c,P){const hum=mez(P.map((p,i)=>i).filter(i=>P[i].h)),cpu=mez(P.map((p,i)=>i).filter(i=>!P[i].h)),o=c.sep?[...hum,...cpu]:mez([...hum,...cpu]);const Q={c:{...c},P,G:[],M:[],K:[],w:-1};if(c.gr){Q.G=Array.from({length:c.gr},()=>[]);o.forEach((p,i)=>Q.G[i%c.gr].push(p));const J=Q.G.map(liga),mx=Math.max(...J.map(j=>j.length));for(let r=0;r<mx;r++)J.forEach((j,g)=>(j[r]||[]).forEach(([a,b])=>Q.M.push({f:'g',g,a,b,w:-1})))}else llave(Q,o);return Q}
/* orden de cuadro: los primeros no se cruzan hasta el final */
const cuadro=n=>{let s=[0];while(s.length<n){const m=s.length*2;s=s.flatMap(x=>[x,m-1-x])}return s};
function llave(Q,o){const k=Q.c.ko,s=cuadro(k).map(i=>o[i]);let r=[];for(let i=0;i<k;i+=2)r.push([s[i],s[i+1]]);/* que no se repita un cruce de grupo en la primera ronda, si se puede */if(Q.G.length>1){const g=p=>Q.G.findIndex(G=>G.includes(p));for(let i=0;i<r.length;i++)if(g(r[i][0])===g(r[i][1])){const j=r.findIndex((q,j)=>j!==i&&g(q[0])!==g(r[i][1])&&g(r[i][0])!==g(q[1]));if(j>=0)[r[i][1],r[j][1]]=[r[j][1],r[i][1]]}}
 Q.K=[];for(let n=k;n>=2;n/=2){if(n===2&&Q.c.ter&&k>=4){Q.K.push({n:'Tercer puesto',ter:1,m:[{f:'k',a:-1,b:-1,w:-1}]})}Q.K.push({n:RN[n],s:n,m:n===k?r.map(([a,b])=>({f:'k',a,b,w:-1})):Array.from({length:n/2},()=>({f:'k',a:-1,b:-1,w:-1}))})}}
export function tabla(Q,g){const T=Q.G[g].map(p=>({p,pj:0,g:0,rf:0,rc:0}));for(const m of Q.M)if(m.g===g&&m.w>=0){const A=T.find(t=>t.p===m.a),B=T.find(t=>t.p===m.b);A.pj++;B.pj++;A.rf+=m.sa;A.rc+=m.sb;B.rf+=m.sb;B.rc+=m.sa;(m.w===m.a?A:B).g++}return T.sort((x,y)=>y.g-x.g||(y.rf-y.rc)-(x.rf-x.rc)||y.rf-x.rf||(dir(Q,g,x.p,y.p)===x.p?-1:dir(Q,g,x.p,y.p)===y.p?1:0)||x.p-y.p)}
const dir=(Q,g,a,b)=>{const m=Q.M.find(m=>m.g===g&&(m.a===a&&m.b===b||m.a===b&&m.b===a));return m?m.w:-1};
export const clasif=Q=>{if(!Q.c.ko)return[];const T=Q.G.map((_,g)=>tabla(Q,g)),R=[];for(let i=0;R.length<Q.c.n&&i<16;i++)R.push(...T.map(t=>t[i]).filter(Boolean).sort((x,y)=>y.g/y.pj-x.g/x.pj||(y.rf-y.rc)-(x.rf-x.rc)));return R.slice(0,Q.c.ko).map(t=>t.p)};
export function sig(Q){if(Q.w>=0)return null;const m=Q.M.find(m=>m.w<0);if(m)return{m,n:Q.G.length>1?'Fase de grupos · Grupo '+'ABCD'[m.g]:'Liguilla',i:Q.M.indexOf(m)+1,t:Q.M.length,k:'g'};for(const r of Q.K){const m=r.m.find(m=>m.w<0);if(m)return{m,n:r.n,i:r.m.indexOf(m)+1,t:r.m.length,k:r.s===2?'f':'k'}}return null}
export function pon(Q,m,w,sa,sb){m.w=w;m.sa=sa;m.sb=sb;const l=w===m.a?m.b:m.a;if(m.f==='g'){if(Q.M.every(m=>m.w>=0)){if(Q.c.ko)llave(Q,clasif(Q));else Q.w=tabla(Q,0)[0].p}return}
 const r=Q.K.findIndex(r=>r.m.includes(m)),R=Q.K[r],i=R.m.indexOf(m);if(R.ter)return;if(R.s===2){Q.w=w;return}const N=Q.K.find(q=>q.s===R.s/2),d=N.m[i>>1];d[i%2?'b':'a']=w;if(R.s===4){const t=Q.K.find(q=>q.ter);if(t)t.m[0][i%2?'b':'a']=l}}
/* puestos finales */
export function podio(Q){if(!Q.K.length)return tabla(Q,0).slice(0,3).map(t=>t.p);const F=Q.K.find(r=>r.s===2).m[0],o=[Q.w,Q.w===F.a?F.b:F.a],t=Q.K.find(r=>r.ter);if(t&&t.m[0].w>=0)o.push(t.m[0].w);return o}
