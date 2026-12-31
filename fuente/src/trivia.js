/* ================= Trivia: la primera respuesta es siempre la buena; se barajan al salir ================= */
export const CATS={mix:'De todo',gen:'Cultura general',cie:'Ciencia y naturaleza',geo:'Geografía',his:'Historia',dep:'Deportes',cin:'Cine, series y juegos',mus:'Música y arte',lit:'Literatura',fil:'Filosofía',psi:'Psicología y DSM-5',mit:'Mitología griega y romana',cer:'Cerámica',let:'Con la letra…',mia:'Mis preguntas'};
/* banco de preguntas: texto dentro del propio HTML, una por línea: tema|nivel 1-4|pregunta|buena|mala|mala|mala */
export const LEVS={0:'Todos',s:'Subiendo poco a poco',1:'Fácil',2:'Normal',3:'Difícil',4:'Experto'};
let Q=[];export function loadQ(t){const z=new Set;Q=t.trim().split('\n').map(l=>{const[c,n,q,...a]=l.trim().split('|');return{c,n:+n,q,a}}).filter(q=>CATS[q.c]&&q.n>=1&&q.n<=4&&q.a.length===4&&q.a.every(Boolean)&&!z.has(q.q)&&z.add(q.q))}
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* saca n preguntas sin repetir las últimas que ya han salido */
export function draw(cat,n,seen,mine,lev=0){const My=mine.map(q=>({c:'mia',n:0,q:q.q,a:q.a})),S=new Set(seen);const all=(cat==='mia'?My:cat==='mix'?[...Q,...My]:Q.filter(q=>q.c===cat));
 /* primero las que no han salido; si faltan, las que hace más que salieron */const take=(L,k,got)=>{const F=L.filter(q=>!got.has(q.q)),nw=sh(F.filter(q=>!S.has(q.q))),old=F.filter(q=>S.has(q.q)).sort((a,b)=>seen.indexOf(b.q)-seen.indexOf(a.q));const r=[...nw,...old].slice(0,k);r.forEach(q=>got.add(q.q));return r};const got=new Set;let p=[];
 if(cat==='mia'||!lev)p=take(all,n,got);else if(lev==='s'){for(let i=1;i<=4;i++)p.push(...take(all.filter(q=>q.n===i),Math.floor(n*i/4)-Math.floor(n*(i-1)/4),got))}else p=take(all.filter(q=>q.n===+lev),n,got);
 if(cat==='let'){/* de la A a la Z: una pregunta por letra en cada vuelta, sin repetir las últimas */const F=all.filter(q=>!+lev||q.n===+lev),nw=sh((F.length?F:all).filter(q=>!S.has(q.q))),old=(F.length?F:all).filter(q=>S.has(q.q)).sort((a,b)=>seen.indexOf(b.q)-seen.indexOf(a.q)),V=[];for(const q of[...nw,...old]){let v=V.find(v=>!v.has(letra(q.q)));if(!v)V.push(v=new Map);v.set(letra(q.q),q)}p=[];for(const v of V){let L=[...v.values()];if(p.length+L.length>n)L=sh(L).slice(0,n-p.length);p.push(...L.sort((a,b)=>letra(a.q).localeCompare(letra(b.q),'es')));if(p.length>=n)break}}
 if(p.length<n)p.push(...take(all,n-p.length,got));return p.map(q=>{const o=sh([0,1,2,3]);return{c:q.c,n:q.n,q:q.q,o:o.map(i=>q.a[i]),k:o.indexOf(0)}})}
/* letra de una pregunta de «Con la letra…» */export const letra=q=>q.startsWith('Con la ')?q[7]:'Ñ';
export const count=(cat,lev)=>Q.filter(q=>(cat==='mix'||q.c===cat)&&(!lev||lev==='s'||q.n===+lev)).length;
export const total=()=>Q.length;
