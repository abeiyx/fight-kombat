/* ================= Salas abiertas, usuarios y amigos =================
   No hay servidor propio ni contraseñas. Cada usuario es un par de claves que vive en su navegador; su código de amigo sale de la clave pública,
   así que nadie puede hacerse pasar por otro. Los avisos viajan por buzones públicos, cifrados para quien los recibe y firmados por quien los envía.
   La lista de salas abiertas es lo único que se publica sin cifrar: código, juego, nombre y cuántos sois. */
import{NET}from'./net.js';
const te=new TextEncoder,td=new TextDecoder,AB='ABCDEFGHJKLMNPQRSTUVWXYZ',hx=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join(''),un=h=>Uint8Array.from(h.match(/../g)||[],q=>parseInt(q,16)),b64=b=>{let s='';for(const v of new Uint8Array(b))s+=String.fromCharCode(v);return btoa(s)},de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const LSU='mk-z-usr',RZ='fkom1/',SA=RZ+'salas/';
export const limpiaN=t=>String(t||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
export const RED={u:null,salas:new Map,es:new Map,inv:[],cb:null,al:null,va:0,mira:0,mio:null,puede:!!(window.crypto&&crypto.subtle&&window.WebSocket)};
const cb=()=>{RED.cb&&RED.cb()};
/* ---- un buzón público ---- */
class Mq{constructor(url,on){this.url=url;this.f=on;this.s=new Set;this.n=0;this.esp=2500;this.abre()}
 abre(){if(this.x)return;this.bf=new Uint8Array(0);let ws;try{ws=this.ws=new WebSocket(this.url,'mqtt')}catch(e){this.otra();return}ws.binaryType='arraybuffer';const to=setTimeout(()=>{try{ws.close()}catch(e){}},12000);ws.onopen=()=>this.pq(0x10,[0,4,77,81,84,84,4,2,0,60,...this.st('fk'+hx(crypto.getRandomValues(new Uint8Array(9))))]);ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(to);clearInterval(this.hb);const o=this.ok;this.ok=0;if(o)cb();this.otra()};ws.onmessage=e=>{const n=new Uint8Array(e.data),b=new Uint8Array(this.bf.length+n.length);b.set(this.bf);b.set(n,this.bf.length);this.bf=b;try{this.lee(to)}catch(q){try{ws.close()}catch(e){}}}}
 otra(){if(this.x)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.abre(),this.esp);this.esp=Math.min(60000,this.esp*1.8)}
 st(t){const b=te.encode(t);return[b.length>>8,b.length&255,...b]}
 pq(h,d){const n=[];let l=d.length;do{const v=l%128;l=l>>7;n.push(l?v|128:v)}while(l);const b=new Uint8Array(1+n.length+d.length);b[0]=h;b.set(n,1);b.set(d,1+n.length);if(this.ws&&this.ws.readyState===1)this.ws.send(b)}
 lee(to){for(;;){const b=this.bf;let i=1,l=0,m=1,v;if(b.length<2)return;do{if(i>=b.length)return;v=b[i++];l+=(v&127)*m;m*=128}while(v&128&&i<6);if(b.length<i+l)return;const d=b.slice(i,i+l),t=b[0]>>4;this.bf=b.slice(i+l);if(t===2){if(d[1])throw 0;clearTimeout(to);this.ok=1;this.esp=2500;this.hb=setInterval(()=>this.pq(0xC0,[]),30000);for(const q of this.s)this.sub_(q);this.alta&&this.alta();cb()}else if(t===3){const n=d[0]<<8|d[1],tp=td.decode(d.slice(2,2+n));this.f(tp,d.slice(2+n+(b[0]&6?2:0)),b[0]&1)}}}
 sub_(q){this.n=this.n%60000+1;this.pq(0x82,[this.n>>8,this.n&255,...this.st(q),0])}
 sub(q){if(this.s.has(q))return;this.s.add(q);this.ok&&this.sub_(q)}
 des(q){if(this.s.delete(q)&&this.ok){this.n=this.n%60000+1;this.pq(0xA2,[this.n>>8,this.n&255,...this.st(q)])}}
 pub(tp,p,ret){if(this.ok)this.pq(ret?0x31:0x30,[...this.st(tp),...p])}
 fin(){this.x=1;clearTimeout(this.rt);clearInterval(this.hb);try{this.ws&&this.ws.close()}catch(e){}}}
let V=[],tk=0;const pub=(t,p,r)=>{for(const m of V)m.pub(t,p,r)},sub=q=>{for(const m of V)m.sub(q)},des=q=>{for(const m of V)m.des(q)};
export const conectado=()=>V.some(m=>m.ok);
const hace=()=>{if(V.length||!RED.puede)return;V=NET.mq.map(u=>{const m=new Mq(u,llega);m.alta=()=>{if(RED.mira)pub(SA+'pide',te.encode('1'));if(RED.u){estado(1);for(const e of RED.u.env)if(!e.s){e.s=1;guarda();manda(e.id,'pide',{},1)}}if(RED.mio)faro()};return m});if(!tk)tk=setInterval(late,1000)};
/* solo se está conectado mientras hace falta: con usuario creado, mirando las salas o con una sala abierta */
const sobra=()=>{if(!RED.u&&!RED.mira&&!RED.mio){for(const m of V)m.fin();V=[];clearInterval(tk);tk=0;RED.salas.clear()}};
/* ---- salas abiertas ---- */
export function miraSalas(on){RED.mira=on?1:0;if(on){hace();sub(SA+'v/+');pub(SA+'pide',te.encode('1'))}else{des(SA+'v/+');sobra()}}
/* q: {c,g,t,p,m,v,j} o null para quitarla */
export function anuncia(q){const a=RED.mio;if(!q){if(a){pub(SA+'v/'+a.c,te.encode(JSON.stringify({c:a.c,fin:1})));RED.mio=null;des(SA+'pide');sobra()}return}const k=JSON.stringify(q);if(a&&a.k===k)return;if(a&&a.c!==q.c)anuncia(null);RED.mio={...q,k};hace();sub(SA+'pide');faro()}
let tF=0;const faro=()=>{const a=RED.mio;if(!a)return;tF=performance.now();const{k,...q}=a;void k;pub(SA+'v/'+a.c,te.encode(JSON.stringify({...q,n:RED.u?RED.u.n:''})))};
const GJ_=/^(lucha|race|zom|tri|sud|box|f|b)$/;
/* ---- usuario ---- */
const EC={name:'ECDSA',namedCurve:'P-256'},FI={name:'ECDSA',hash:'SHA-256'};
const guarda=()=>{try{localStorage.setItem(LSU,JSON.stringify(RED.u))}catch(e){}};
const idDe=async(x,y)=>{const h=new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(x+'.'+y)));let s='';for(let i=0;i<8;i++)s+=AB[(h[i*2]<<8|h[i*2+1])%24];return s};
let kF=null;const vista=new Map,cru=new Map;
/* buzón y clave de cada usuario: salen de su código; se recuerdan porque calcularlos cuesta */
const buz=id=>{let p=cru.get(id);if(!p){p=(async()=>{const U=RED.u,C=U&&(U.bz=U.bz||{});let h=C&&C[id];if(!h){const k=await crypto.subtle.importKey('raw',te.encode(id),'PBKDF2',false,['deriveBits']);h=hx(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('fight-kombat-amigos'),iterations:200000},k,384)));if(C){C[id]=h;guarda()}}return{t:RZ+'u/'+h.slice(0,32),k:await crypto.subtle.importKey('raw',un(h.slice(32)),'AES-GCM',false,['encrypt','decrypt'])}})();cru.set(id,p)}return p};
export async function creaUsuario(n){const p=await crypto.subtle.generateKey(EC,true,['sign','verify']),j=await crypto.subtle.exportKey('jwk',p.privateKey);RED.u={n:limpiaN(n)||'Jugador',x:j.x,y:j.y,d:j.d,id:await idDe(j.x,j.y),am:[],env:[],pet:[],blo:[],bz:{}};guarda();await entra()}
export function ponNombre(n){RED.u.n=limpiaN(n)||RED.u.n;guarda();estado(0)}
async function entra(){const U=RED.u;kF=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:U.x,y:U.y,d:U.d},EC,false,['sign']);hace();const b=await buz(U.id);RED.yoT=b.t;sub(b.t+'/+/+');for(const a of U.am)await buz(a.id);estado(1);cb()}
export async function inicia(){if(!RED.puede)return;try{const u=JSON.parse(localStorage.getItem(LSU)||'null');if(u&&u.d&&u.id&&await idDe(u.x,u.y)===u.id){u.am=u.am||[];u.env=u.env||[];u.pet=u.pet||[];u.blo=u.blo||[];RED.u=u;await entra()}}catch(e){console.warn('usuario',e)}}
/* ---- sobres: firmados y cifrados ---- */
let ult=0;async function manda(id,tipo,o,ret){const U=RED.u;if(!U||!kF)return;const b=await buz(id),m={...o,k:tipo,de:U.id,n:U.n,x:U.x,y:U.y,a:id,t:ult=Math.max(Date.now(),ult+1)},s=JSON.stringify(m),f=b64(await crypto.subtle.sign(FI,kF,te.encode(s))),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},b.k,te.encode(JSON.stringify({s,f})))),p=new Uint8Array(12+c.length);p.set(iv);p.set(c,12);pub(b.t+'/'+(ret?'r':'p')+'/'+(await buz(U.id)).t.slice(-32),p,ret)}
async function abre(p){const b=await buz(RED.u.id),q=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},b.k,p.slice(12)))),m=JSON.parse(q.s);if(m.a!==RED.u.id||await idDe(m.x,m.y)!==m.de)return null;const k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:m.x,y:m.y},EC,false,['verify']);if(!await crypto.subtle.verify(FI,k,de64(q.f),te.encode(q.s)))return null;m.n=limpiaN(m.n)||'Jugador';return m}
/* ---- lo que llega ---- */
function llega(tp,p,ret){if(tp===SA+'pide'){if(RED.mio&&performance.now()-tF>900)faro();return}
 if(tp.startsWith(SA+'v/')){if(p.length>600)return;let m;try{m=JSON.parse(td.decode(p))}catch(e){return}const c=String(m.c||'');if(!/^[A-Z]{5}$/.test(c)||tp!==SA+'v/'+c)return;if(m.fin){if(RED.salas.delete(c))cb();return}if(!GJ_.test(m.g)||RED.salas.size>=60&&!RED.salas.has(c))return;const v=RED.salas.get(c),s={c,g:m.g,t:String(m.t||'').replace(/[<>&"'`]/g,'').slice(0,60),n:limpiaN(m.n),p:Math.max(1,Math.min(5,m.p|0)),m:Math.max(2,Math.min(5,m.m|0)),v:String(m.v||'').slice(0,40),j:m.j?1:0,al:performance.now(),o:v?v.o:++nS};const cam=!v||v.p!==s.p||v.j!==s.j||v.t!==s.t||v.g!==s.g||v.n!==s.n||v.m!==s.m;RED.salas.set(c,s);if(cam)cb();return}
 if(RED.u&&RED.yoT&&tp.startsWith(RED.yoT+'/')&&p.length>12&&p.length<4000)abre(p).then(m=>m&&recibe(m,tp,ret)).catch(()=>{})}
let nS=0;const borra=tp=>pub(tp,[],1);
function recibe(m,tp){const U=RED.u,ret=tp.includes('/r/');if(U.blo.includes(m.de)||m.de===U.id){if(ret)borra(tp);return}/* llega por las dos vías: la segunda copia no cuenta */const k=m.de+m.k;if((vista.get(k)||0)>=m.t)return;vista.set(k,m.t);let am=U.am.find(a=>a.id===m.de);/* si ya me manda su estado es que me aceptó, aunque aquel aviso se perdiera */if(!am&&m.k==='est'&&m.e!=='fuera'&&U.env.some(e=>e.id===m.de)){hazAmigo(m.de,m.n);am=U.am.find(a=>a.id===m.de)}
 if(m.k==='pide'){if(Date.now()-m.t>40*864e5){borra(tp);return}if(am){borra(tp);manda(m.de,'acepta',{},1);return}if(U.env.some(e=>e.id===m.de)){/* os habéis pedido a la vez */hazAmigo(m.de,m.n);borra(tp);manda(m.de,'acepta',{},1);return}if(U.pet.length>=20||U.pet.some(q=>q.id===m.de))return;U.pet.push({id:m.de,n:m.n,tp});guarda();RED.al&&RED.al('pide',m);cb()}
 else if(m.k==='acepta'){borra(tp);if(U.env.some(e=>e.id===m.de)){hazAmigo(m.de,m.n);RED.al&&RED.al('acepta',m);manda(m.de,'est',{...RED.est,q:1})}}
 else if(!am)return;
 else if(m.k==='est'){if(am.n!==m.n){am.n=m.n;guarda()}const v=RED.es.get(m.de),e={e:['menu','sala','juega','fuera'].includes(m.e)?m.e:'menu',c:/^[A-Z]{5}$/.test(m.c||'')?m.c:'',g:GJ_.test(m.g)?m.g:'',al:performance.now()};if(e.e==='fuera')RED.es.delete(m.de);else RED.es.set(m.de,e);if(!v&&e.e!=='fuera')RED.al&&RED.al('llega',m);if(m.q)manda(m.de,'est',{...RED.est});if(!v||v.e!==e.e||v.c!==e.c)cb()}
 else if(m.k==='ven'&&/^[A-Z]{5}$/.test(m.c||'')&&Date.now()-m.t<18e4){RED.inv=RED.inv.filter(i=>i.de!==m.de);const i={de:m.de,n:am.n,c:m.c,g:GJ_.test(m.g)?m.g:'',al:performance.now()};RED.inv.push(i);RED.al&&RED.al('ven',i);cb()}}
const hazAmigo=(id,n)=>{const U=RED.u;if(!U.am.some(a=>a.id===id))U.am.push({id,n});U.env=U.env.filter(e=>e.id!==id);U.pet=U.pet.filter(e=>e.id!==id);guarda();cb()};
/* ---- lo que se hace ---- */
export const codigo=t=>String(t||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,8);
export function pideAmigo(id){const U=RED.u;id=codigo(id);if(id.length<8)return'Son 8 letras';if(/[IO]/.test(id))return'Los códigos no llevan ni la I ni la O';if(id===U.id)return'Ese código es el tuyo';if(U.am.some(a=>a.id===id))return'Ya sois amigos';if(U.am.length>=50)return'La lista está llena';const p=U.pet.find(q=>q.id===id);if(p){acepta(id);return''}U.blo=U.blo.filter(b=>b!==id);U.env=U.env.filter(e=>e.id!==id);U.env.push({id,s:conectado()?1:0});guarda();manda(id,'pide',{},1);cb();return''}
export function acepta(id){const p=RED.u.pet.find(q=>q.id===id);if(!p)return;p.tp&&borra(p.tp);hazAmigo(id,p.n);manda(id,'acepta',{},1);setTimeout(()=>manda(id,'est',{...RED.est,q:1}),600)}
export function rechaza(id){const U=RED.u,p=U.pet.find(q=>q.id===id);p&&p.tp&&borra(p.tp);U.pet=U.pet.filter(q=>q.id!==id);guarda();cb()}
export function quita(id,blo){const U=RED.u;if(U.am.some(a=>a.id===id))manda(id,'est',{e:'fuera'});U.am=U.am.filter(a=>a.id!==id);U.env=U.env.filter(a=>a.id!==id);U.pet=U.pet.filter(a=>a.id!==id);if(blo&&!U.blo.includes(id))U.blo.push(id);RED.es.delete(id);guarda();cb()}
export const invita=(id,c,g)=>manda(id,'ven',{c,g});
/* mi estado, a cada amigo por separado: así, quitar a alguien lo quita de verdad */
RED.est={e:'menu'};let tE=0;function estado(q){tE=performance.now();if(!RED.u)return;for(const a of RED.u.am)manda(a.id,'est',{...RED.est,...(q?{q:1}:{})})}
export function ponEstado(o){const k=JSON.stringify(o);if(k===JSON.stringify(RED.est))return;RED.est=o;estado(0)}
function late(){const t=performance.now();let c=0;for(const[k,s]of RED.salas)if(t-s.al>34000){RED.salas.delete(k);c=1}for(const[k,s]of RED.es)if(t-s.al>80000){RED.es.delete(k);c=1}const n=RED.inv.length;RED.inv=RED.inv.filter(i=>t-i.al<18e4);if(RED.mio&&t-tF>12000)faro();if(RED.u&&t-tE>28000)estado(0);if(c||n!==RED.inv.length)cb()}
/* llevar el usuario a otro navegador */
export const llevar=()=>{const{x,y,d,n,am}=RED.u;return'FK1.'+b64(te.encode(JSON.stringify({x,y,d,n,am})))};
export async function traer(t){try{const m=/FK1\.([A-Za-z0-9+/=]+)/.exec(t),o=JSON.parse(td.decode(de64(m[1]))),id=await idDe(o.x,o.y);await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:o.x,y:o.y,d:o.d},EC,false,['sign']);if(RED.yoT)des(RED.yoT+'/+/+');RED.u={n:limpiaN(o.n)||'Jugador',x:o.x,y:o.y,d:o.d,id,am:(Array.isArray(o.am)?o.am:[]).filter(a=>a&&/^[A-Z]{8}$/.test(a.id)).slice(0,50).map(a=>({id:a.id,n:limpiaN(a.n)})),env:[],pet:[],blo:[],bz:{}};cru.clear();RED.es.clear();guarda();await entra();return 1}catch(e){return 0}}
addEventListener('pagehide',()=>{if(RED.mio)pub(SA+'v/'+RED.mio.c,te.encode(JSON.stringify({c:RED.mio.c,fin:1})));for(const m of V)m.x=1});
